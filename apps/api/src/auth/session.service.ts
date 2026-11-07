/**
 * Dịch vụ phiên: token ngẫu nhiên ở cookie, chỉ lưu/so hash trong CSDL và nạp lại quyền.
 */
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { DatabaseService } from '../database/database.service.js';
import { sessionTtlMs } from './auth.config.js';
import {
  anonymousSessionResponse,
  permissionNames,
  roleNames,
} from './auth.contracts.js';
import type {
  AccountUserResponse,
  PermissionName,
  RoleName,
  SessionMetadata,
  SessionResponse,
  SurveyInput,
  SurveyTopic,
} from './auth.contracts.js';

interface UserRow extends RowDataPacket {
  id: string;
  profileId: string;
  email: string;
  displayName: string;
  purpose: SurveyInput['purpose'];
  confidence: SurveyInput['confidence'];
  studyTime: SurveyInput['studyTime'];
}
interface AccessRow extends RowDataPacket {
  role: string;
  permission: string | null;
}
interface SessionRow extends RowDataPacket {
  taiKhoanId: string;
}
/**
 * Dùng SHA-256 để tra token phiên/IP đã băm; đây không phải thuật toán băm mật khẩu người dùng.
 */
const tokenHash = (token: string) =>
  createHash('sha256').update(token).digest('hex');

@Injectable()
export class SessionService {
  constructor(private readonly database: DatabaseService) {}

  /**
   * Chỉ nạp tài khoản hoạt động và email đã xác minh; đọc hồ sơ, khảo sát và phân công còn hiệu lực.
   * Lọc/khử trùng vai trò/quyền theo danh mục trước khi trả cho UI hoặc guard.
   */
  async loadUser(accountId: string): Promise<AccountUserResponse | null> {
    const pool = this.database.getPool();
    // execute trả [các dòng, mô tả cột]; destructuring chỉ lấy các dòng. <UserRow[]> mô tả kiểu, không tự kiểm tra dữ liệu SQL.
    // Dấu ? trong SQL nhận giá trị từ mảng phía sau, tách dữ liệu ra khỏi câu lệnh thay vì nối chuỗi người dùng nhập.
    const [profiles] = await pool.execute<UserRow[]>(
      `SELECT t.maTaiKhoan AS id, t.email,
      h.maHoSoNguoiDung AS profileId, h.tenHienThi AS displayName, h.mucTieuHocTap AS purpose,
      h.mucDoTuTin AS confidence, h.thoiLuongHocTuan AS studyTime
      FROM TaiKhoan t JOIN HoSoNguoiDung h ON h.taiKhoanId = t.maTaiKhoan
      WHERE t.maTaiKhoan = ? AND t.trangThai = 'DangHoatDong' AND t.thoiDiemXacMinhEmail IS NOT NULL`,
      [accountId],
    );
    const profile = profiles[0];
    if (!profile) return null;
    // JOIN ghép các bảng theo khóa liên quan; LEFT JOIN vẫn giữ vai trò ngay cả khi chưa tìm được quyền đi kèm.
    const [access] = await pool.execute<AccessRow[]>(
      `SELECT v.tenVaiTro AS role, q.tenQuyen AS permission
      FROM PhanCongVaiTro p JOIN VaiTro v ON v.maVaiTro = p.vaiTroId
      LEFT JOIN VaiTroQuyenHan vq ON vq.vaiTroId = v.maVaiTro LEFT JOIN QuyenHan q ON q.maQuyen = vq.quyenHanId
      WHERE p.taiKhoanId = ? AND p.trangThai = 'DangHieuLuc' AND p.ngayBatDau <= NOW(3)
      AND (p.ngayKetThuc IS NULL OR p.ngayKetThuc > NOW(3))`,
      [accountId],
    );
    const [topics] = await pool.execute<RowDataPacket[]>(
      'SELECT chuDe FROM LuaChonChuDeNguoiDung WHERE hoSoNguoiDungId = ? ORDER BY chuDe',
      [profile.profileId],
    );
    return {
      id: profile.id,
      email: profile.email,
      displayName: profile.displayName,
      roles: [
        ...new Set(
          access
            .map((row) => row.role)
            .filter((name): name is RoleName =>
              roleNames.includes(name as RoleName),
            ),
        ),
      ],
      permissions: [
        ...new Set(
          access
            .map((row) => row.permission)
            .filter((name): name is PermissionName =>
              permissionNames.includes(name as PermissionName),
            ),
        ),
      ],
      survey: {
        purpose: profile.purpose,
        confidence: profile.confidence,
        studyTime: profile.studyTime,
        topics: topics.map((row) => row.chuDe as SurveyTopic),
      },
    };
  }

  /**
   * Tạo token ngẫu nhiên và thời hạn sau khi loadUser xác nhận tài khoản hợp lệ.
   * Ghi hash token/metadata vào phiên; token gốc chỉ trả cho controller để đặt cookie.
   */
  async create(accountId: string, metadata: SessionMetadata) {
    const user = await this.loadUser(accountId);
    if (!user)
      throw new UnauthorizedException('Tài khoản hiện chưa thể đăng nhập.');
    const token = randomBytes(32).toString('base64url');
    const expiresAt = new Date(Date.now() + sessionTtlMs());
    const [result] = await this.database.getPool().execute<ResultSetHeader>(
      `INSERT INTO PhienDangNhap
      (maPhienDangNhap, taiKhoanId, giaTriBam, thoiDiemHetHan, userAgent, diaChiIpBam)
      SELECT ?, maTaiKhoan, ?, ?, ?, ? FROM TaiKhoan WHERE maTaiKhoan = ?
        AND trangThai = 'DangHoatDong' AND thoiDiemXacMinhEmail IS NOT NULL`,
      [
        randomUUID(),
        tokenHash(token),
        expiresAt,
        metadata.userAgent?.slice(0, 512) ?? null,
        metadata.ipAddress ? tokenHash(metadata.ipAddress) : null,
        accountId,
      ],
    );
    if (result.affectedRows !== 1)
      throw new UnauthorizedException('Tài khoản hiện chưa thể đăng nhập.');
    return {
      token,
      expiresAt,
      response: { status: 'authenticated' as const, user },
    };
  }

  /**
   * Thiếu/sai định dạng/hết hạn/thu hồi thì trả anonymous, không biến thành lỗi mạng.
   * Phiên còn hợp lệ phải nạp lại tài khoản/quyền; có user mới cập nhật lanCuoiSuDung.
   */
  async get(token?: string): Promise<SessionResponse> {
    if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token))
      return anonymousSessionResponse;
    const [rows] = await this.database.getPool().execute<SessionRow[]>(
      `SELECT taiKhoanId FROM PhienDangNhap
      WHERE giaTriBam = ? AND thoiDiemThuHoi IS NULL AND thoiDiemHetHan > NOW(3)`,
      [tokenHash(token)],
    );
    if (!rows[0]) return anonymousSessionResponse;
    // Reload assignments on every request, including an already-existing session.
    const user = await this.loadUser(rows[0].taiKhoanId);
    if (user)
      await this.database
        .getPool()
        .execute(
          'UPDATE PhienDangNhap SET lanCuoiSuDung = NOW(3) WHERE giaTriBam = ?',
          [tokenHash(token)],
        );
    // Phiên còn hạn vẫn phải có tài khoản hợp lệ; object này là dữ liệu được accountApi.session kiểm tra bằng Zod ở giao diện.
    return user ? { status: 'authenticated', user } : anonymousSessionResponse;
  }

  /**
   * Đánh dấu thu hồi phiên theo hash nếu token đúng định dạng.
   * Giữ lịch sử phiên; không xóa tài khoản hoặc nội dung học.
   */
  async revoke(token?: string): Promise<void> {
    if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return;
    await this.database.getPool().execute(
      `UPDATE PhienDangNhap SET thoiDiemThuHoi = NOW(3)
      WHERE giaTriBam = ? AND thoiDiemThuHoi IS NULL`,
      [tokenHash(token)],
    );
  }
}
