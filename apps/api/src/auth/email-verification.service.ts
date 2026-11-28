import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { setTimeout as delay } from 'node:timers/promises';
import { createHash, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import type { PoolConnection, RowDataPacket } from 'mysql2/promise';
import { DatabaseService } from '../database/database.service.js';
import type { SurveyInput } from './auth.contracts.js';
import { MailService } from './mail.service.js';
import { PasswordHasherService } from './password-hasher.service.js';
import { VERIFICATION_TTL_MS } from './auth.config.js';
import { validateTopicCatalogue } from './topic-catalog.js';

type Purpose = 'XacMinhEmail' | 'DatLaiMatKhau';
type Link = { id: string; token: string };
type Verification = Link & { password: string; displayName: string; survey?: SurveyInput };

interface Account extends RowDataPacket {
  maTaiKhoan: string;
  trangThai: string;
  matKhauBam: string;
  thoiDiemXacMinhEmail: Date | null;
}
interface StoredCode extends RowDataPacket {
  giaTriBam: string;
  thoiDiemHetHan: Date;
  thoiDiemSuDung: Date | null;
}

const digest = (value: string) => createHash('sha256').update(value).digest();
const invalidLink = () =>
  new BadRequestException('Liên kết đã hết hạn, đã dùng hoặc không hợp lệ. Hãy yêu cầu liên kết mới.');

@Injectable()
export class EmailVerificationService {
  constructor(
    private readonly database: DatabaseService,
    private readonly mail: MailService,
    private readonly passwords: PasswordHasherService,
  ) {}

  private async issue(connection: PoolConnection, accountId: string, purpose: Purpose) {
    const id = randomUUID();
    const token = randomBytes(32).toString('base64url');
    await connection.execute(
      `UPDATE MaXacMinh SET thoiDiemSuDung = NOW(3)
       WHERE taiKhoanId = ? AND mucDich = ? AND thoiDiemSuDung IS NULL`,
      [accountId, purpose],
    );
    await connection.execute(
      `INSERT INTO MaXacMinh
       (maXacMinh, taiKhoanId, mucDich, giaTriBam, thoiDiemHetHan) VALUES (?, ?, ?, ?, ?)`,
      [id, accountId, purpose, digest(token).toString('hex'), new Date(Date.now() + VERIFICATION_TTL_MS)],
    );
    return { id, token };
  }

  private async deliver(email: string, link: Link | null, purpose: Purpose, started: number) {
    try {
      if (link) {
        if (purpose === 'XacMinhEmail') {
          await this.mail.sendVerification(email, link.id, link.token);
        } else {
          await this.mail.sendRecovery(email, link.id, link.token);
        }
      }
    } catch {
      // The response is identical on delivery failure. A new message can be requested after cooldown.
    }
    const remaining = 1000 - (performance.now() - started);
    if (remaining > 0 && process.env.NODE_ENV !== 'test') await delay(remaining);
  }

  async register(email: string): Promise<void> {
    this.mail.assertConfigured();
    const started = performance.now();
    const link = await this.database.transaction(async (connection) => {
      const accountId = randomUUID();
      try {
        await connection.execute(
          `INSERT INTO TaiKhoan (maTaiKhoan, email, matKhauBam, trangThai, thoiDiemCapNhat)
           VALUES (?, ?, ?, 'ChoXacMinhEmail', NOW(3))`,
          [accountId, email, '!pending-verification'],
        );
      } catch (error) {
        if (error instanceof Error && 'code' in error && error.code === 'ER_DUP_ENTRY') return null;
        throw error;
      }
      return this.issue(connection, accountId, 'XacMinhEmail');
    });
    await this.deliver(email, link, 'XacMinhEmail', started);
  }

  async resend(email: string, purpose: Purpose = 'XacMinhEmail'): Promise<void> {
    this.mail.assertConfigured();
    const started = performance.now();
    const link = await this.database.transaction(async (connection) => {
      const [[account]] = await connection.execute<Account[]>(
        `SELECT maTaiKhoan, trangThai, thoiDiemXacMinhEmail
         FROM TaiKhoan WHERE email = ? FOR UPDATE`,
        [email],
      );
      if (!account || !this.eligible(account, purpose)) return null;
      const [recent] = await connection.execute<RowDataPacket[]>(
        `SELECT maXacMinh FROM MaXacMinh
         WHERE taiKhoanId = ? AND mucDich = ?
         AND thoiDiemTao > DATE_SUB(NOW(3), INTERVAL 60 SECOND) LIMIT 1`,
        [account.maTaiKhoan, purpose],
      );
      if (recent.length) return null;
      return this.issue(connection, account.maTaiKhoan, purpose);
    });
    await this.deliver(email, link, purpose, started);
  }

  private eligible(account: Account, purpose: Purpose): boolean {
    return purpose === 'XacMinhEmail'
      ? account.trangThai === 'ChoXacMinhEmail' && !account.thoiDiemXacMinhEmail
      : account.trangThai === 'DangHoatDong' && !!account.thoiDiemXacMinhEmail;
  }

  private async useLink(
    link: Link,
    purpose: Purpose,
    password: string,
    apply: (connection: PoolConnection, accountId: string, hash: string) => Promise<void>,
  ) {
    if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(link.id) ||
        !/^[A-Za-z0-9_-]{43}$/.test(link.token)) throw invalidLink();

    const received = digest(link.token);
    const pool = this.database.getPool();
    const [[candidate]] = await pool.execute<StoredCode[]>(
      `SELECT giaTriBam, thoiDiemHetHan, thoiDiemSuDung FROM MaXacMinh
       WHERE maXacMinh = ? AND mucDich = ?`,
      [link.id, purpose],
    );
    if (!this.matches(candidate, received)) throw invalidLink();

    // Hash before acquiring row locks; recheck token and account inside the transaction.
    const hash = await this.passwords.hash(password);
    await this.database.transaction(async (connection) => {
      const [[account]] = await connection.execute<Account[]>(
        `SELECT maTaiKhoan, trangThai, thoiDiemXacMinhEmail FROM TaiKhoan
         WHERE maTaiKhoan = (SELECT taiKhoanId FROM MaXacMinh
                             WHERE maXacMinh = ? AND mucDich = ?) FOR UPDATE`,
        [link.id, purpose],
      );
      const [[code]] = await connection.execute<StoredCode[]>(
        `SELECT giaTriBam, thoiDiemHetHan, thoiDiemSuDung FROM MaXacMinh
         WHERE maXacMinh = ? AND mucDich = ? FOR UPDATE`,
        [link.id, purpose],
      );
      if (!account || !this.eligible(account, purpose) || !this.matches(code, received)) throw invalidLink();
      await apply(connection, account.maTaiKhoan, hash);
      await connection.execute(
        `UPDATE MaXacMinh SET thoiDiemSuDung = NOW(3)
         WHERE taiKhoanId = ? AND mucDich = ? AND thoiDiemSuDung IS NULL`,
        [account.maTaiKhoan, purpose],
      );
    });
  }

  private matches(code: StoredCode | undefined, received: Buffer): boolean {
    const expected = Buffer.from(code?.giaTriBam ?? '', 'hex');
    return !!code && !code.thoiDiemSuDung && code.thoiDiemHetHan.getTime() > Date.now() &&
      expected.length === received.length && timingSafeEqual(expected, received);
  }

  async confirm(input: Verification): Promise<void> {
    await this.useLink(input, 'XacMinhEmail', input.password, async (connection, accountId, hash) => {
      const { displayName, survey } = input;
      const topics = survey?.topics ?? [];
      await validateTopicCatalogue(connection, topics);
      const [[learnerRole]] = await connection.execute<RowDataPacket[]>(
        "SELECT maVaiTro FROM VaiTro WHERE tenVaiTro = 'NguoiHoc'",
      );
      if (!learnerRole) throw new Error('Chưa cấu hình vai trò học viên.');
      const [staffRoles] = await connection.execute<RowDataPacket[]>(
        `SELECT maPhanCong FROM PhanCongVaiTro WHERE taiKhoanId = ?
         AND vaiTroId <> ? AND trangThai = 'DangHieuLuc' LIMIT 1 FOR UPDATE`,
        [accountId, learnerRole.maVaiTro],
      );
      if (staffRoles.length) throw invalidLink();

      // Pending accounts from older releases already have a profile. Only keep
      // data submitted now by the holder of the email link.
      const [[profile]] = await connection.execute<RowDataPacket[]>(
        'SELECT maHoSoNguoiDung FROM HoSoNguoiDung WHERE taiKhoanId = ? FOR UPDATE',
        [accountId],
      );
      const profileId = profile?.maHoSoNguoiDung ?? randomUUID();
      const values = [displayName, survey?.purpose ?? null, survey?.confidence ?? null, survey?.studyTime ?? null];
      if (profile) {
        await connection.execute(
          `UPDATE HoSoNguoiDung SET tenHienThi = ?, mucTieuHocTap = ?, mucDoTuTin = ?,
           thoiLuongHocTuan = ?, thoiDiemCapNhat = NOW(3) WHERE maHoSoNguoiDung = ?`,
          [...values, profileId],
        );
        await connection.execute('DELETE FROM LuaChonChuDeNguoiDung WHERE hoSoNguoiDungId = ?', [profileId]);
      } else {
        await connection.execute(
          `INSERT INTO HoSoNguoiDung (maHoSoNguoiDung, taiKhoanId, tenHienThi,
          mucTieuHocTap, mucDoTuTin, thoiLuongHocTuan, thoiDiemCapNhat)
           VALUES (?, ?, ?, ?, ?, ?, NOW(3))`,
          [profileId, accountId, ...values],
        );
      }
      for (const topic of topics) {
        await connection.execute(
          'INSERT INTO LuaChonChuDeNguoiDung (hoSoNguoiDungId, chuDe) VALUES (?, ?)',
          [profileId, topic],
        );
      }
      const [[learnerAssignment]] = await connection.execute<RowDataPacket[]>(
        'SELECT maPhanCong FROM PhanCongVaiTro WHERE khoaDangHieuLuc = ? LIMIT 1',
        [`${accountId}:${learnerRole.maVaiTro}`],
      );
      if (!learnerAssignment) {
        await connection.execute(
          `INSERT INTO PhanCongVaiTro (maPhanCong, taiKhoanId, vaiTroId, khoaDangHieuLuc)
           VALUES (?, ?, ?, ?)`,
          [randomUUID(), accountId, learnerRole.maVaiTro, `${accountId}:${learnerRole.maVaiTro}`],
        );
      }
      await connection.execute(
        `UPDATE TaiKhoan SET matKhauBam = ?, trangThai = 'DangHoatDong',
         thoiDiemXacMinhEmail = NOW(3), thoiDiemCapNhat = NOW(3) WHERE maTaiKhoan = ?`,
        [hash, accountId],
      );
      await this.revokeSessions(connection, accountId);
    });
  }

  async resetPassword(link: Link, password: string): Promise<void> {
    await this.useLink(link, 'DatLaiMatKhau', password, async (connection, accountId, hash) => {
      await this.updatePassword(connection, accountId, hash);
      await this.revokeSessions(connection, accountId);
      await connection.execute('DELETE FROM XacThucTam WHERE taiKhoanId = ?', [accountId]);
    });
  }

  async changePassword(accountId: string, current: string, password: string, currentToken?: string) {
    const denied = () => new UnauthorizedException('Mật khẩu hiện tại chưa đúng hoặc phiên đã hết hạn.');
    if (!currentToken || !/^[A-Za-z0-9_-]{43}$/.test(currentToken)) throw denied();
    const tokenHash = digest(currentToken).toString('hex');
    const [[candidate]] = await this.database.getPool().execute<Account[]>(
      `SELECT matKhauBam FROM TaiKhoan WHERE maTaiKhoan = ?
       AND trangThai = 'DangHoatDong' AND thoiDiemXacMinhEmail IS NOT NULL`,
      [accountId],
    );
    if (!await this.passwords.verify(current, candidate?.matKhauBam)) throw denied();
    const hash = await this.passwords.hash(password);
    await this.database.transaction(async (connection) => {
      const [[account]] = await connection.execute<Account[]>(
        'SELECT matKhauBam, trangThai, thoiDiemXacMinhEmail FROM TaiKhoan WHERE maTaiKhoan = ? FOR UPDATE',
        [accountId],
      );
      if (!account || !this.eligible(account, 'DatLaiMatKhau') || account.matKhauBam !== candidate?.matKhauBam) throw denied();
      const [[session]] = await connection.execute<RowDataPacket[]>(
        `SELECT maPhienDangNhap FROM PhienDangNhap WHERE taiKhoanId = ? AND giaTriBam = ?
         AND thoiDiemThuHoi IS NULL AND thoiDiemHetHan > NOW(3) FOR UPDATE`,
        [accountId, tokenHash],
      );
      if (!session) throw denied();
      await this.updatePassword(connection, accountId, hash);
      await connection.execute('DELETE FROM XacThucTam WHERE taiKhoanId = ?', [accountId]);
      await connection.execute(
        `UPDATE MaXacMinh SET thoiDiemSuDung = NOW(3) WHERE taiKhoanId = ?
         AND mucDich = 'DatLaiMatKhau' AND thoiDiemSuDung IS NULL`,
        [accountId],
      );
      await connection.execute(
        `UPDATE PhienDangNhap SET thoiDiemThuHoi = NOW(3) WHERE taiKhoanId = ?
         AND giaTriBam <> ? AND thoiDiemThuHoi IS NULL`,
        [accountId, tokenHash],
      );
      // Mark the retained session as reauthenticated without rewriting its creation time.
      await connection.execute(
        `UPDATE PhienDangNhap p JOIN TaiKhoan t ON t.maTaiKhoan = p.taiKhoanId
         SET p.lanCuoiSuDung = t.thoiDiemCapNhat WHERE p.maPhienDangNhap = ?`,
        [session.maPhienDangNhap],
      );
    });
  }

  private async updatePassword(connection: PoolConnection, accountId: string, hash: string) {
    await connection.execute(
      'UPDATE TaiKhoan SET matKhauBam = ?, thoiDiemCapNhat = NOW(3) WHERE maTaiKhoan = ?',
      [hash, accountId],
    );
  }

  private async revokeSessions(connection: PoolConnection, accountId: string) {
    await connection.execute(
      'UPDATE PhienDangNhap SET thoiDiemThuHoi = NOW(3) WHERE taiKhoanId = ? AND thoiDiemThuHoi IS NULL',
      [accountId],
    );
  }
}
