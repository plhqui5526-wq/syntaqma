import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { createRequire } from 'node:module';
import { Secret, TOTP } from 'otpauth';
import type { PoolConnection, RowDataPacket } from 'mysql2/promise';
import { DatabaseService } from '../database/database.service.js';
import { PasswordHasherService } from './password-hasher.service.js';
import { SessionService } from './session.service.js';

const issuer = 'Syntaqma';
const challengeTtl = 5 * 60 * 1000;
const tokenFormat = /^[A-Za-z0-9_-]{43}$/;
const recoveryFormat = /^[0-9a-f]{32}$/;
const hash = (value: string) => createHash('sha256').update(value).digest();
const denied = () => new UnauthorizedException('Mã xác thực chưa đúng hoặc yêu cầu đã hết hạn.');

const QR = createRequire(import.meta.url)('qrcode-svg') as new (
  options: { content: string; padding: number; ecl: string; join: boolean },
) => { svg(): string };

export function mfaEncryptionKey(): Buffer {
  const value = process.env.MFA_ENCRYPTION_KEY ?? '';
  if (!/^[A-Za-z0-9_-]{43}$/.test(value)) {
    throw new Error('MFA_ENCRYPTION_KEY cần 32 byte ở dạng base64url.');
  }
  return Buffer.from(value, 'base64url');
}

function encrypt(secret: string, accountId: string): Buffer {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', mfaEncryptionKey(), iv);
  cipher.setAAD(Buffer.from(accountId));
  return Buffer.concat([iv, cipher.update(secret, 'utf8'), cipher.final(), cipher.getAuthTag()]);
}

function decrypt(value: Buffer, accountId: string): string {
  const decipher = createDecipheriv('aes-256-gcm', mfaEncryptionKey(), value.subarray(0, 12));
  decipher.setAAD(Buffer.from(accountId));
  decipher.setAuthTag(value.subarray(-16));
  return Buffer.concat([decipher.update(value.subarray(12, -16)), decipher.final()]).toString('utf8');
}

function authenticator(secret: string) {
  return new TOTP({ issuer, label: issuer, secret: Secret.fromBase32(secret), digits: 6, algorithm: 'SHA1', period: 30 });
}

function acceptedStep(secret: string, code: string, now: number, previous: number | null): number | null {
  if (!/^\d{6}$/.test(code)) return null;
  const delta = authenticator(secret).validate({ token: code, window: 1, timestamp: now });
  if (delta === null) return null;
  const step = Math.floor(now / 30000) + delta;
  return previous !== null && step <= Number(previous) ? null : step;
}

function recoveryCodes() {
  return Array.from({ length: 8 }, () => randomBytes(16).toString('hex').match(/.{4}/g)!.join('-'));
}

const normalizeCode = (value: string) => value.toLowerCase().replace(/[\s-]/g, '');

interface Account extends RowDataPacket {
  id: string;
  passwordHash: string;
  changedAt: Date;
  now: Date;
}
interface Factor extends RowDataPacket {
  secret: Buffer | null;
  lastStep: number | null;
  codes: unknown;
}
interface Challenge extends RowDataPacket {
  accountId: string;
  mode: 'challenge' | 'enroll';
  secret: Buffer | null;
  expiresAt: Date;
}

@Injectable()
export class MfaService {
  constructor(
    private readonly database: DatabaseService,
    private readonly passwords: PasswordHasherService,
    private readonly sessions: SessionService,
  ) {}

  async forLogin(accountId: string, expectedHash: string) {
    const user = await this.sessions.loadUser(accountId);
    if (!user) throw denied();
    return this.database.transaction(async (connection) => {
      const account = await this.lockAccount(connection, accountId, expectedHash);
      const factor = await this.readFactor(connection, accountId);
      if (factor?.secret) return this.issue(connection, account, 'challenge');
      if (user.permissions.includes('VAN_HANH_HE_THONG')) return this.issue(connection, account, 'enroll');
      return null;
    });
  }

  async setup(token?: string) {
    const challenge = await this.findChallenge(token);
    if (challenge.mode !== 'enroll' || !challenge.secret) throw denied();
    const secret = decrypt(challenge.secret, challenge.accountId);
    const qr = new QR({ content: authenticator(secret).toString(), ecl: 'M', padding: 4, join: true }).svg();
    return { secret, image: 'data:image/svg+xml;base64,' + Buffer.from(qr).toString('base64') };
  }

  async finish(token: string | undefined, submittedCode: string) {
    const prior = await this.findChallenge(token);
    const result = await this.database.transaction(async (connection) => {
      const account = await this.lockAccount(connection, prior.accountId);
      const [[challenge]] = await connection.execute<Challenge[]>(
        `SELECT taiKhoanId AS accountId, loai AS mode, biMatMaHoa AS secret, thoiDiemHetHan AS expiresAt
         FROM XacThucTam WHERE taiKhoanId = ? AND giaTriBam = ? AND thoiDiemTaiKhoan = ?
         AND thoiDiemHetHan > NOW(3) FOR UPDATE`,
        [account.id, hash(token!), account.changedAt],
      );
      if (!challenge) throw denied();
      let codes: string[] | undefined;
      if (challenge.mode === 'enroll') {
        if (!challenge.secret) throw denied();
        const step = acceptedStep(decrypt(challenge.secret, account.id), normalizeCode(submittedCode), account.now.getTime(), null);
        if (step === null) throw denied();
        codes = recoveryCodes();
        await connection.execute(
          `INSERT INTO TaiKhoanMfa (taiKhoanId, biMatMaHoa, buocTotpCuoi, maKhoiPhucBam, thoiDiemCapNhat)
           VALUES (?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE biMatMaHoa = ?, buocTotpCuoi = ?, maKhoiPhucBam = ?, thoiDiemCapNhat = ?`,
          [account.id, challenge.secret, step, this.codeHashes(codes), account.now,
            challenge.secret, step, this.codeHashes(codes), account.now],
        );
        await this.revokeSessions(connection, account.id);
      } else {
        await this.consumeFactor(connection, account, submittedCode);
      }
      await connection.execute('DELETE FROM XacThucTam WHERE taiKhoanId = ?', [account.id]);
      return { account, codes };
    });
    return {
      session: await this.sessions.create(result.account.id, undefined, result.account.passwordHash, result.account.now),
      codes: result.codes,
    };
  }

  async begin(accountId: string, password: string, code: string | undefined) {
    const expectedHash = await this.checkedPassword(accountId, password);
    return this.database.transaction(async (connection) => {
      const account = await this.lockAccount(connection, accountId, expectedHash);
      const factor = await this.readFactor(connection, accountId);
      if (factor?.secret) await this.consumeFactor(connection, account, code ?? '', factor);
      return this.issue(connection, account, 'enroll');
    });
  }

  async manage(accountId: string, password: string, code: string, action: 'rotate' | 'disable') {
    const expectedHash = await this.checkedPassword(accountId, password);
    const user = await this.sessions.loadUser(accountId);
    if (!user) throw denied();
    if (action === 'disable' && user.permissions.includes('VAN_HANH_HE_THONG')) {
      throw new BadRequestException('Tài khoản vận hành cần duy trì xác thực hai bước.');
    }
    const result = await this.database.transaction(async (connection) => {
      const account = await this.lockAccount(connection, accountId, expectedHash);
      await this.consumeFactor(connection, account, code);
      const codes = action === 'rotate' ? recoveryCodes() : [];
      if (action === 'rotate') {
        await connection.execute(
          'UPDATE TaiKhoanMfa SET maKhoiPhucBam = ?, thoiDiemCapNhat = ? WHERE taiKhoanId = ?',
          [this.codeHashes(codes), account.now, account.id],
        );
      } else {
        await connection.execute(
          'UPDATE TaiKhoanMfa SET biMatMaHoa = NULL, buocTotpCuoi = NULL, maKhoiPhucBam = JSON_ARRAY(), thoiDiemCapNhat = ? WHERE taiKhoanId = ?',
          [account.now, account.id],
        );
      }
      await connection.execute('DELETE FROM XacThucTam WHERE taiKhoanId = ?', [account.id]);
      await this.revokeSessions(connection, account.id);
      return { account, codes };
    });
    return {
      session: await this.sessions.create(accountId, undefined, expectedHash, action === 'rotate' ? result.account.now : undefined),
      codes: action === 'rotate' ? result.codes : undefined,
    };
  }

  async cancel(token?: string): Promise<void> {
    if (token && tokenFormat.test(token)) {
      await this.database.getPool().execute('DELETE FROM XacThucTam WHERE giaTriBam = ?', [hash(token)]);
    }
  }

  private async checkedPassword(accountId: string, password: string): Promise<string> {
    const [[account]] = await this.database.getPool().execute<Account[]>(
      `SELECT matKhauBam AS passwordHash FROM TaiKhoan
       WHERE maTaiKhoan = ? AND trangThai = 'DangHoatDong' AND thoiDiemXacMinhEmail IS NOT NULL`,
      [accountId],
    );
    if (!await this.passwords.verify(password, account?.passwordHash) || !account) throw denied();
    return account.passwordHash;
  }

  private async lockAccount(connection: PoolConnection, accountId: string, expectedHash?: string) {
    const [[account]] = await connection.execute<Account[]>(
      `SELECT maTaiKhoan AS id, matKhauBam AS passwordHash, thoiDiemCapNhat AS changedAt, NOW(3) AS now
       FROM TaiKhoan WHERE maTaiKhoan = ? AND trangThai = 'DangHoatDong'
       AND thoiDiemXacMinhEmail IS NOT NULL FOR UPDATE`,
      [accountId],
    );
    if (!account || (expectedHash !== undefined && account.passwordHash !== expectedHash)) throw denied();
    return account;
  }

  private async readFactor(connection: PoolConnection, accountId: string) {
    const [[factor]] = await connection.execute<Factor[]>(
      `SELECT biMatMaHoa AS secret, buocTotpCuoi AS lastStep, maKhoiPhucBam AS codes
       FROM TaiKhoanMfa WHERE taiKhoanId = ? FOR UPDATE`,
      [accountId],
    );
    return factor;
  }

  private async issue(connection: PoolConnection, account: Account, mode: Challenge['mode']) {
    const token = randomBytes(32).toString('base64url');
    const secret = mode === 'enroll' ? encrypt(new Secret({ size: 20 }).base32, account.id) : null;
    const expiresAt = new Date(account.now.getTime() + challengeTtl);
    await connection.execute(
      `INSERT INTO XacThucTam (taiKhoanId, giaTriBam, loai, biMatMaHoa, thoiDiemTaiKhoan, thoiDiemHetHan)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE giaTriBam = ?, loai = ?, biMatMaHoa = ?, thoiDiemTaiKhoan = ?, thoiDiemHetHan = ?`,
      [account.id, hash(token), mode, secret, account.changedAt, expiresAt,
        hash(token), mode, secret, account.changedAt, expiresAt],
    );
    return { token, expiresAt, status: mode === 'enroll' ? 'mfa-setup' as const : 'mfa-required' as const };
  }

  private async findChallenge(token?: string): Promise<Challenge> {
    if (!token || !tokenFormat.test(token)) throw denied();
    const [[challenge]] = await this.database.getPool().execute<Challenge[]>(
      `SELECT x.taiKhoanId AS accountId, x.loai AS mode, x.biMatMaHoa AS secret, x.thoiDiemHetHan AS expiresAt
       FROM XacThucTam x JOIN TaiKhoan t ON t.maTaiKhoan = x.taiKhoanId
       WHERE x.giaTriBam = ? AND x.thoiDiemHetHan > NOW(3) AND x.thoiDiemTaiKhoan = t.thoiDiemCapNhat
       AND t.trangThai = 'DangHoatDong' AND t.thoiDiemXacMinhEmail IS NOT NULL`,
      [hash(token)],
    );
    if (!challenge) throw denied();
    return challenge;
  }

  private async consumeFactor(connection: PoolConnection, account: Account, rawCode: string, known?: Factor) {
    const factor = known ?? await this.readFactor(connection, account.id);
    if (!factor?.secret) throw denied();
    const code = normalizeCode(rawCode);
    if (recoveryFormat.test(code)) {
      const codes: unknown = typeof factor.codes === 'string' ? JSON.parse(factor.codes) : factor.codes;
      const digest = hash(code).toString('hex');
      if (!Array.isArray(codes) || !codes.includes(digest)) throw denied();
      await connection.execute('UPDATE TaiKhoanMfa SET maKhoiPhucBam = ? WHERE taiKhoanId = ?',
        [JSON.stringify(codes.filter((entry) => entry !== digest)), account.id]);
      return;
    }
    const step = acceptedStep(decrypt(factor.secret, account.id), code, account.now.getTime(), factor.lastStep);
    if (step === null) throw denied();
    await connection.execute('UPDATE TaiKhoanMfa SET buocTotpCuoi = ? WHERE taiKhoanId = ?', [step, account.id]);
  }

  private codeHashes(codes: string[]): string {
    return JSON.stringify(codes.map((code) => hash(normalizeCode(code)).toString('hex')));
  }

  private async revokeSessions(connection: PoolConnection, accountId: string) {
    await connection.execute(
      'UPDATE PhienDangNhap SET thoiDiemThuHoi = NOW(3) WHERE taiKhoanId = ? AND thoiDiemThuHoi IS NULL',
      [accountId],
    );
  }
}
