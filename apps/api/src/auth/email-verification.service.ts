import { BadRequestException, Injectable } from '@nestjs/common';
import {
  createHash,
  randomBytes,
  randomUUID,
  timingSafeEqual,
} from 'node:crypto';
import type { PoolConnection, RowDataPacket } from 'mysql2/promise';
import { DatabaseService } from '../database/database.service.js';
import { MailService } from './mail.service.js';
import { VERIFICATION_TTL_MS } from './auth.config.js';

interface VerificationRow extends RowDataPacket {
  taiKhoanId: string;
  giaTriBam: string;
  thoiDiemHetHan: Date;
  thoiDiemSuDung: Date | null;
  trangThai: string;
}
interface PendingAccount extends RowDataPacket {
  maTaiKhoan: string;
  trangThai: string;
}

@Injectable()
export class EmailVerificationService {
  constructor(
    private readonly database: DatabaseService,
    private readonly mail: MailService,
  ) {}

  async issue(connection: PoolConnection, accountId: string) {
    const id = randomUUID();
    const token = randomBytes(32).toString('base64url');
    await connection.execute(
      `UPDATE MaXacMinh SET thoiDiemSuDung = NOW(3)
      WHERE taiKhoanId = ? AND mucDich = 'XacMinhEmail' AND thoiDiemSuDung IS NULL`,
      [accountId],
    );
    await connection.execute(
      `INSERT INTO MaXacMinh
      (maXacMinh, taiKhoanId, mucDich, giaTriBam, thoiDiemHetHan) VALUES (?, ?, 'XacMinhEmail', ?, ?)`,
      [
        id,
        accountId,
        createHash('sha256').update(token).digest('hex'),
        new Date(Date.now() + VERIFICATION_TTL_MS),
      ],
    );
    return { id, token };
  }

  async deliver(
    email: string,
    verification: { id: string; token: string },
  ): Promise<boolean> {
    try {
      await this.mail.sendVerification(
        email,
        verification.id,
        verification.token,
      );
      return true;
    } catch {
      return false;
    }
  }

  async resend(email: string): Promise<void> {
    this.mail.assertConfigured();
    const verification = await this.database.transaction(async (connection) => {
      const [accounts] = await connection.execute<PendingAccount[]>(
        'SELECT maTaiKhoan, trangThai FROM TaiKhoan WHERE email = ? FOR UPDATE',
        [email],
      );
      const account = accounts[0];
      if (!account || account.trangThai !== 'ChoXacMinhEmail') return null;
      const [recent] = await connection.execute<RowDataPacket[]>(
        `SELECT maXacMinh FROM MaXacMinh
        WHERE taiKhoanId = ? AND mucDich = 'XacMinhEmail' AND thoiDiemTao > DATE_SUB(NOW(3), INTERVAL 60 SECOND) LIMIT 1`,
        [account.maTaiKhoan],
      );
      if (recent.length) return null;
      return this.issue(connection, account.maTaiKhoan);
    });
    // Same response for unknown, verified, throttled and pending addresses.
    if (verification)
      await this.mail.sendVerification(
        email,
        verification.id,
        verification.token,
      );
  }

  async confirm(id: string, token: string): Promise<void> {
    if (!/^[a-f0-9-]{36}$/i.test(id) || !/^[A-Za-z0-9_-]{43}$/.test(token))
      throw new BadRequestException(
        'Liên kết xác minh không hợp lệ hoặc đã hết hạn.',
      );
    await this.database.transaction(async (connection) => {
      // Same lock order as resend: account first, then its verification records.
      const [accounts] = await connection.execute<PendingAccount[]>(
        `SELECT maTaiKhoan, trangThai FROM TaiKhoan
        WHERE maTaiKhoan = (SELECT taiKhoanId FROM MaXacMinh WHERE maXacMinh = ? AND mucDich = 'XacMinhEmail') FOR UPDATE`,
        [id],
      );
      const [rows] = await connection.execute<VerificationRow[]>(
        `SELECT m.taiKhoanId, m.giaTriBam, m.thoiDiemHetHan, m.thoiDiemSuDung, t.trangThai
        FROM MaXacMinh m JOIN TaiKhoan t ON t.maTaiKhoan = m.taiKhoanId
        WHERE m.maXacMinh = ? AND m.mucDich = 'XacMinhEmail' FOR UPDATE`,
        [id],
      );
      const row = rows[0];
      const expected = row
        ? Buffer.from(row.giaTriBam, 'hex')
        : Buffer.alloc(32);
      const received = createHash('sha256').update(token).digest();
      const matches =
        expected.length === 32 && timingSafeEqual(expected, received);
      if (
        !accounts[0] ||
        !row ||
        !matches ||
        row.thoiDiemSuDung ||
        row.thoiDiemHetHan.getTime() <= Date.now() ||
        row.trangThai !== 'ChoXacMinhEmail'
      ) {
        throw new BadRequestException(
          'Liên kết xác minh không hợp lệ, đã dùng hoặc đã hết hạn.',
        );
      }
      await connection.execute(
        'UPDATE MaXacMinh SET thoiDiemSuDung = NOW(3) WHERE maXacMinh = ?',
        [id],
      );
      await connection.execute(
        `UPDATE TaiKhoan SET trangThai = 'DangHoatDong', thoiDiemXacMinhEmail = NOW(3), thoiDiemCapNhat = NOW(3)
        WHERE maTaiKhoan = ? AND trangThai = 'ChoXacMinhEmail'`,
        [row.taiKhoanId],
      );
    });
  }
}
