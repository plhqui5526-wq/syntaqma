import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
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
    // 1. Kiểm tra email.

    await this.assertEmailAvailable(input.email);

    const pool = this.databaseService.getPool();

    // 2. Tìm vai trò NguoiHoc.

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

    // 3. Băm mật khẩu.

    const passwordHash = await this.passwordHasher.hash(input.password);

    // 4. Chuẩn bị ID và thời gian.

    const accountId = randomUUID();
    const profileId = randomUUID();
    const assignmentId = randomUUID();
    const now = new Date();

    let duringAccountInsert = false;

    // 5. Xử lý lỗi MySQL.

    try {
      const connection = await pool.getConnection();
      let shouldRelease = true;

      try {
        await connection.beginTransaction();

        // 6. Tạo tài khoản ở trạng thái chờ xác minh.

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
          [accountId, input.email, passwordHash, 'ChoXacMinhEmail', now, null],
        );

        duringAccountInsert = false;

        // 7. Tạo hồ sơ người dùng.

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

        // 8. Lưu những chủ đề đã chọn.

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

        // 9. Phân công vai trò NguoiHoc.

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

        // 10. Xác nhận transaction.

        await connection.commit();
      } catch (error) {
        try {
          await connection.rollback();
        } catch (rollbackError) {
          shouldRelease = false;

          console.error('Rollback thất bại:', rollbackError);

          connection.destroy();
        }

        throw error;
      } finally {
        if (shouldRelease) {
          connection.release();
        }
      }
    } catch (error) {
      // Xử lý email trùng trong trường hợp
      // nhiều request đăng ký đồng thời.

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

    // Chưa tạo session.
    // Tài khoản vẫn cần được xác minh email.

    return accountId;
  }
}
