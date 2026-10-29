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

    const verificationSetting = process.env.REQUIRE_EMAIL_VERIFICATION?.trim();

    if (
      verificationSetting &&
      verificationSetting !== 'true' &&
      verificationSetting !== 'false'
    ) {
      throw new InternalServerErrorException(
        'Cấu hình REQUIRE_EMAIL_VERIFICATION không hợp lệ.',
      );
    }

    const requiresVerification =
      verificationSetting === 'true' ||
      (!verificationSetting && process.env.NODE_ENV === 'production');

    if (requiresVerification) {
      throw new ServiceUnavailableException(
        'Đăng ký cần dịch vụ xác minh email trước khi được bật.',
      );
    }

    // 2. Kiểm tra email.

    await this.assertEmailAvailable(input.email);

    const pool = this.databaseService.getPool();

    // 3. Tìm vai trò người học.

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

    // 4. Băm mật khẩu trước transaction.

    const passwordHash = await this.passwordHasher.hash(input.password);

    // 5. Tạo ID và thời gian.

    const accountId = randomUUID();
    const profileId = randomUUID();
    const assignmentId = randomUUID();
    const now = new Date();

    let duringAccountInsert = false;

    // 6. Quản lý lỗi ngoài transaction.

    try {
      const connection = await pool.getConnection();
      let shouldRelease = true;

      try {
        // 7. Bắt đầu transaction.

        await connection.beginTransaction();

        // 8. Tạo tài khoản.

        duringAccountInsert = true;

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

        duringAccountInsert = false;

        // 9. Tạo hồ sơ.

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

        // 10. Lưu chủ đề khảo sát.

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

        // 11. Phân công vai trò NguoiHoc.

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

        // 12. Xác nhận transaction.

        await connection.commit();
      } catch (error) {
        // 13. Nếu lỗi, rollback trước khi release.

        try {
          await connection.rollback();
        } catch (rollbackError) {
          shouldRelease = false;

          console.error('Rollback thất bại:', rollbackError);

          connection.destroy();
        }

        throw error;
      } finally {
        // 14. Trả connection có thể tái sử dụng về pool.

        if (shouldRelease) {
          connection.release();
        }
      }
    } catch (error) {
      // 15. Connection đã được xử lý trước khi tới đây.

      if (
        duringAccountInsert &&
        error instanceof Error &&
        'code' in error &&
        error.code === 'ER_DUP_ENTRY'
      ) {
        await this.assertEmailAvailable(input.email);
      }

      throw error;
    }

    // 16. Chỉ trả ID sau khi commit thành công.

    return accountId;
  }
}
