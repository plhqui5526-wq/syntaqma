import {
  ConflictException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { RowDataPacket } from 'mysql2/promise';
import { DatabaseService } from '../database/database.service.js';
import type { LoginInput, RegisterInput } from './auth.contracts.js';
import { PasswordHasherService } from './password-hasher.service.js';
import { EmailVerificationService } from './email-verification.service.js';
import { MailService } from './mail.service.js';
import { SessionService } from './session.service.js';
import { readTopicCatalogue, validateTopicCatalogue } from './topic-catalog.js';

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
    private readonly mail: MailService,
    private readonly sessions: SessionService,
  ) {}

  async topics() {
    return { topics: await readTopicCatalogue(this.database.getPool()) };
  }

  async register(input: RegisterInput) {
    this.mail.assertConfigured();
    const passwordHash = await this.passwords.hash(input.password);
    const survey = input.survey;
    const topics = survey?.topics ?? [];
    const accountId = randomUUID();
    const profileId = randomUUID();
    const verification = await this.database.transaction(async (connection) => {
      await validateTopicCatalogue(connection, topics);
      const [roles] = await connection.execute<RowDataPacket[]>(
        'SELECT maVaiTro FROM VaiTro WHERE tenVaiTro = ?',
        ['NguoiHoc'],
      );
      const learnerRole = roles[0];
      if (!learnerRole) {
        throw new InternalServerErrorException(
          'Dữ liệu vai trò nền chưa được chuẩn bị.',
        );
      }
      const learnerRoleId = learnerRole.maVaiTro;
      try {
        await connection.execute(
          `INSERT INTO TaiKhoan
          (maTaiKhoan, email, matKhauBam, trangThai, thoiDiemCapNhat)
          VALUES (?, ?, ?, 'ChoXacMinhEmail', NOW(3))`,
          [accountId, input.email, passwordHash],
        );
      } catch (error) {
        if (
          error instanceof Error &&
          'code' in error &&
          error.code === 'ER_DUP_ENTRY'
        ) {
          throw new ConflictException(
            'Email này đã được sử dụng. Nếu chưa xác minh, hãy yêu cầu gửi lại thư.',
          );
        }
        throw error;
      }
      await connection.execute(
        `INSERT INTO HoSoNguoiDung
        (maHoSoNguoiDung, taiKhoanId, tenHienThi, mucTieuHocTap, mucDoTuTin, thoiLuongHocTuan, thoiDiemCapNhat)
        VALUES (?, ?, ?, ?, ?, ?, NOW(3))`,
        [
          profileId,
          accountId,
          input.displayName,
          survey?.purpose ?? null,
          survey?.confidence ?? null,
          survey?.studyTime ?? null,
        ],
      );
      for (const topic of topics) {
        await connection.execute(
          'INSERT INTO LuaChonChuDeNguoiDung (hoSoNguoiDungId, chuDe) VALUES (?, ?)',
          [profileId, topic],
        );
      }
      await connection.execute(
        `INSERT INTO PhanCongVaiTro (maPhanCong, taiKhoanId, vaiTroId, khoaDangHieuLuc)
        VALUES (?, ?, ?, ?)`,
        [
          randomUUID(),
          accountId,
          learnerRoleId,
          `${accountId}:${learnerRoleId}`,
        ],
      );
      return this.verification.issue(connection, accountId);
    });
    // SMTP runs after commit. A delivery failure keeps the pending account recoverable by resend.
    return {
      status: 'verification-required' as const,
      emailSent: await this.verification.deliver(input.email, verification),
    };
  }

  async login(input: LoginInput) {
    const pool = this.database.getPool();
    const [rows] = await pool.execute<LoginRow[]>(
      `SELECT maTaiKhoan, matKhauBam, trangThai, thoiDiemXacMinhEmail
      FROM TaiKhoan WHERE email = ? LIMIT 1`,
      [input.email],
    );
    const account = rows[0];
    const valid = await this.passwords.verify(
      input.password,
      account?.matKhauBam,
    );
    if (!account || !valid)
      throw new UnauthorizedException('Email hoặc mật khẩu chưa đúng.');
    if (account.trangThai === 'ChoXacMinhEmail')
      throw new ForbiddenException({
        message: 'Bạn cần xác minh email trước khi đăng nhập.',
        code: 'EMAIL_UNVERIFIED',
      });
    if (account.trangThai !== 'DangHoatDong' || !account.thoiDiemXacMinhEmail)
      throw new ForbiddenException('Tài khoản hiện chưa thể đăng nhập.');
    if (this.passwords.needsUpgrade(account.matKhauBam)) {
      await pool.execute(
        'UPDATE TaiKhoan SET matKhauBam = ?, thoiDiemCapNhat = NOW(3) WHERE maTaiKhoan = ? AND matKhauBam = ?',
        [
          await this.passwords.hash(input.password),
          account.maTaiKhoan,
          account.matKhauBam,
        ],
      );
    }
    return this.sessions.create(account.maTaiKhoan);
  }
}
