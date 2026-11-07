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
const tokenHash = (token: string) =>
  createHash('sha256').update(token).digest('hex');

@Injectable()
export class SessionService {
  constructor(private readonly database: DatabaseService) {}

  async loadUser(accountId: string): Promise<AccountUserResponse | null> {
    const pool = this.database.getPool();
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
    return user ? { status: 'authenticated', user } : anonymousSessionResponse;
  }

  async revoke(token?: string): Promise<void> {
    if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return;
    await this.database.getPool().execute(
      `UPDATE PhienDangNhap SET thoiDiemThuHoi = NOW(3)
      WHERE giaTriBam = ? AND thoiDiemThuHoi IS NULL`,
      [tokenHash(token)],
    );
  }
}
