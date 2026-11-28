import { Injectable, UnauthorizedException } from '@nestjs/common';
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { DatabaseService } from '../database/database.service.js';
import type { LoginInput, RegisterInput } from './auth.contracts.js';
import { PasswordHasherService } from './password-hasher.service.js';
import { EmailVerificationService } from './email-verification.service.js';
import { SessionService } from './session.service.js';
import { readTopicCatalogue } from './topic-catalog.js';
import { mailbox } from './auth.validation.js';
import { MfaService } from './mfa.service.js';

interface LoginRow extends RowDataPacket {
  maTaiKhoan: string;
  matKhauBam: string;
  trangThai: string;
  thoiDiemXacMinhEmail: Date | null;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly database: DatabaseService,
    private readonly passwords: PasswordHasherService,
    private readonly verification: EmailVerificationService,
    private readonly sessions: SessionService,
    private readonly mfa: MfaService,
  ) {}

  async topics() {
    return { topics: await readTopicCatalogue(this.database.getPool()) };
  }

  async register(input: RegisterInput) {
    await this.verification.register(input.email);
    return { status: 'verification-required' as const };
  }

  async login(input: LoginInput) {
    const pool = this.database.getPool();
    const [[account]] = await pool.execute<LoginRow[]>(
      `SELECT maTaiKhoan, matKhauBam, trangThai, thoiDiemXacMinhEmail
       FROM TaiKhoan WHERE email IN (?, ?) ORDER BY email = ? DESC LIMIT 1`,
      [input.email, mailbox(input.email) ?? input.email, input.email],
    );
    const active = account?.trangThai === 'DangHoatDong' && account.thoiDiemXacMinhEmail;
    const valid = await this.passwords.verify(
      input.password,
      active ? account.matKhauBam : undefined,
    );
    const failure = () => new UnauthorizedException('Email hoặc mật khẩu chưa đúng. Nếu chưa xác minh, hãy kiểm tra email.');
    if (!active || !valid) throw failure();

    let hash = account.matKhauBam;
    if (this.passwords.needsUpgrade(hash)) {
      const upgraded = await this.passwords.hash(input.password);
      const [updated] = await pool.execute<ResultSetHeader>(
        `UPDATE TaiKhoan SET matKhauBam = ?
         WHERE maTaiKhoan = ? AND BINARY matKhauBam = ?
         AND trangThai = 'DangHoatDong' AND thoiDiemXacMinhEmail IS NOT NULL`,
        [upgraded, account.maTaiKhoan, hash],
      );
      if (updated.affectedRows !== 1) throw failure();
      hash = upgraded;
    }
    const challenge = await this.mfa.forLogin(account.maTaiKhoan, hash);
    if (challenge) return { challenge, response: { status: challenge.status } };
    return this.sessions.create(account.maTaiKhoan, undefined, hash);
  }

  async changePassword(accountId: string, current: string, password: string, currentToken?: string) {
    await this.verification.changePassword(accountId, current, password, currentToken);
  }
}
