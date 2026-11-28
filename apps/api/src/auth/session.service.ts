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
} from './auth.contracts.js';
import { selectedTopics } from './topic-catalog.js';

interface UserRow extends RowDataPacket {
  id: string;
  profileId: string;
  email: string;
  displayName: string;
  purpose: SurveyInput['purpose'];
  confidence: SurveyInput['confidence'];
  studyTime: SurveyInput['studyTime'];
  mfaEnabled: number;
}
interface AccessRow extends RowDataPacket {
  role: string;
  permission: string | null;
}
interface SessionRow extends RowDataPacket {
  taiKhoanId: string;
  mfaAt: Date | null;
  factorChangedAt: Date | null;
}
const adminMfaMaxAge = 8 * 60 * 60 * 1000;
/**
 * Dùng SHA-256 để tra token phiên; đây không phải thuật toán băm mật khẩu người dùng.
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
      h.mucDoTuTin AS confidence, h.thoiLuongHocTuan AS studyTime,
      m.biMatMaHoa IS NOT NULL AS mfaEnabled
      FROM TaiKhoan t JOIN HoSoNguoiDung h ON h.taiKhoanId = t.maTaiKhoan
      LEFT JOIN TaiKhoanMfa m ON m.taiKhoanId = t.maTaiKhoan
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
    const topics = await selectedTopics(pool, profile.profileId);
    return {
      id: profile.id,
      email: profile.email,
      displayName: profile.displayName,
      mfaEnabled: Boolean(profile.mfaEnabled),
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
        ...topics,
      },
    };
  }

  /**
   * Tạo token ngẫu nhiên và thời hạn sau khi loadUser xác nhận tài khoản hợp lệ.
   * Ghi hash token và hạn vào phiên; token gốc chỉ trả cho controller để đặt cookie.
   */
  async create(accountId: string, _metadata?: SessionMetadata, expectedHash?: string, mfaAt?: Date) {
    const user = await this.loadUser(accountId);
    const admin = user?.permissions.includes('VAN_HANH_HE_THONG');
    if (!user || (admin && !user.mfaEnabled) || (user.mfaEnabled && !mfaAt))
      throw new UnauthorizedException('Tài khoản hiện chưa thể đăng nhập.');
    const token = randomBytes(32).toString('base64url');
    const ttl = admin ? Math.min(sessionTtlMs(), adminMfaMaxAge) : sessionTtlMs();
    const expiresAt = new Date(Date.now() + ttl);
    const [result] = await this.database.getPool().execute<ResultSetHeader>(
      `INSERT INTO PhienDangNhap
      (maPhienDangNhap, taiKhoanId, giaTriBam, thoiDiemHetHan, thoiDiemXacThucMfa)
      SELECT ?, t.maTaiKhoan, ?, ?, ? FROM TaiKhoan t
        LEFT JOIN TaiKhoanMfa m ON m.taiKhoanId = t.maTaiKhoan
        WHERE t.maTaiKhoan = ? AND t.trangThai = 'DangHoatDong'
        AND t.thoiDiemXacMinhEmail IS NOT NULL AND (? IS NULL OR BINARY t.matKhauBam = ?)
        AND (m.biMatMaHoa IS NULL OR m.thoiDiemCapNhat <= ?)`,
      [randomUUID(), tokenHash(token), expiresAt, mfaAt ?? null, accountId,
        expectedHash ?? null, expectedHash ?? null, mfaAt ?? null],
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
   * Phiên còn hợp lệ phải nạp lại tài khoản/quyền; không dùng mốc sử dụng cuối để tính hạn phiên.
   */
  async get(token?: string): Promise<SessionResponse> {
    if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token))
      return anonymousSessionResponse;
    const [rows] = await this.database.getPool().execute<SessionRow[]>(
      `SELECT p.taiKhoanId, p.thoiDiemXacThucMfa AS mfaAt,
        IF(m.biMatMaHoa IS NULL, NULL, m.thoiDiemCapNhat) AS factorChangedAt
      FROM PhienDangNhap p
      JOIN TaiKhoan t ON t.maTaiKhoan = p.taiKhoanId
      LEFT JOIN TaiKhoanMfa m ON m.taiKhoanId = t.maTaiKhoan
      WHERE p.giaTriBam = ? AND p.thoiDiemThuHoi IS NULL AND p.thoiDiemHetHan > NOW(3)
        AND t.trangThai = 'DangHoatDong'
        AND COALESCE(p.lanCuoiSuDung, p.thoiDiemTao) >= t.thoiDiemCapNhat`,
      [tokenHash(token)],
    );
    const session = rows[0];
    if (!session) return anonymousSessionResponse;
    // Reload assignments on every request, including an already-existing session.
    const user = await this.loadUser(session.taiKhoanId);
    const admin = user?.permissions.includes('VAN_HANH_HE_THONG');
    if ((admin || user?.mfaEnabled) &&
        (!session.mfaAt ||
          (session.factorChangedAt && session.mfaAt < session.factorChangedAt) ||
          (admin && (!user?.mfaEnabled || Date.now() - session.mfaAt.getTime() >= adminMfaMaxAge)))) {
      return anonymousSessionResponse;
    }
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
