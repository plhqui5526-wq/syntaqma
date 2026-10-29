import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  ServiceUnavailableException,
} from '@nestjs/common';

import { randomUUID } from 'node:crypto';
import type { RowDataPacket } from 'mysql2';

import { DatabaseService } from '../database/database.service.js';
import type { RegisterInput } from './auth.contracts.js';
import { PasswordHasherService } from './password-hasher.service.js';

interface AccountRow extends RowDataPacket {
  maTaiKhoan: string;
}

interface RoleRow extends RowDataPacket {
  maVaiTro: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly passwordHasher: PasswordHasherService,
  ) {}

  async assertEmailAvailable(email: string): Promise<void> {
    const pool = this.databaseService.getPool();

    const [rows] = await pool.execute<AccountRow[]>(
      'SELECT maTaiKhoan FROM TaiKhoan WHERE email = ? LIMIT 1',
      [email],
    );

    if (rows.length > 0) {
      throw new ConflictException('Email này đã được sử dụng.');
    }
  }

  async register(input: RegisterInput): Promise<string> {
    // 1. Kiểm tra chính sách xác minh email.

    if (
      process.env.NODE_ENV === 'production' ||
      process.env.REQUIRE_EMAIL_VERIFICATION === 'true'
    ) {
      throw new ServiceUnavailableException(
        'Đăng ký cần dịch vụ xác minh email trước khi được bật.',
      );
    }

    // 2. Kiểm tra email.

    await this.assertEmailAvailable(input.email);

    // 3. Tìm vai trò NguoiHoc.

    const pool = this.databaseService.getPool();

    const [rows] = await pool.execute<RoleRow[]>(
      'SELECT maVaiTro FROM VaiTro WHERE tenVaiTro = ?',
      ['NguoiHoc'],
    );

    const role = rows[0];

    if (!role) {
      throw new InternalServerErrorException(
        'Dữ liệu vai trò nền chưa được seed.',
      );
    }

    // 4. Băm mật khẩu.

    const passwordHash = await this.passwordHasher.hash(input.password);

    // 5. Chuẩn bị ID và thời gian.

    const accountId = randomUUID();
    const profileId = randomUUID();
    const assignmentId = randomUUID();
    const now = new Date();

    // 6. Quản lý lỗi MySQL ngoài transaction.

    try {
      const connection = await pool.getConnection();
      let shouldRelease = true;

      // 7. Transaction.

      try {
        await connection.beginTransaction();

        // Tạo tài khoản.

        await connection.execute(
          `INSERT INTO TaiKhoan (
            maTaiKhoan,
            email,
            matKhauBam,
            trangThai,
            thoiDiemCapNhat,
            thoiDiemXacMinhEmail
          ) VALUES (?, ?, ?, ?, ?, ?)`,
          [accountId, input.email, passwordHash, 'DangHoatDong', now, now],
        );

        // Tạo hồ sơ.

        await connection.execute(
          `INSERT INTO HoSoNguoiDung (
            maHoSoNguoiDung,
            taiKhoanId,
            tenHienThi,
            mucTieuHocTap,
            mucDoTuTin,
            thoiLuongHocTuan,
            thoiDiemCapNhat
          ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            profileId,
            accountId,
            input.displayName,
            input.survey?.purpose ?? null,
            input.survey?.confidence ?? null,
            input.survey?.studyTime ?? null,
            now,
          ],
        );

        // Lưu các chủ đề khảo sát.

        if (input.survey) {
          for (const topic of input.survey.topics) {
            await connection.execute(
              `INSERT INTO LuaChonChuDeNguoiDung (
                hoSoNguoiDungId,
                chuDe
              ) VALUES (?, ?)`,
              [profileId, topic],
            );
          }
        }

        // Gán vai trò NguoiHoc.

        await connection.execute(
          `INSERT INTO PhanCongVaiTro (
            maPhanCong,
            taiKhoanId,
            vaiTroId,
            khoaDangHieuLuc
          ) VALUES (?, ?, ?, ?)`,
          [
            assignmentId,
            accountId,
            role.maVaiTro,
            `${accountId}:${role.maVaiTro}`,
          ],
        );

        // Xác nhận transaction.

        await connection.commit();
      } catch (error) {
        // Xử lý lỗi transaction.

        try {
          await connection.rollback();
        } catch (rollbackError) {
          shouldRelease = false;

          console.error('Rollback thất bại:', rollbackError);

          connection.destroy();
        }

        throw error;
      } finally {
        // Chỉ trả lại connection còn có thể sử dụng.

        if (shouldRelease) {
          connection.release();
        }
      }
    } catch (error) {
      // Connection đã được giải phóng hoặc hủy
      // trước khi đi đến khối catch này.

      if (
        error instanceof Error &&
        'code' in error &&
        error.code === 'ER_DUP_ENTRY'
      ) {
        // Kiểm tra xem lỗi trùng khóa
        // thực sự có liên quan đến email không.

        await this.assertEmailAvailable(input.email);
      }

      // Không phải email trùng:
      // giữ nguyên nguyên nhân lỗi.

      throw error;
    }

    return accountId;
  }
}
