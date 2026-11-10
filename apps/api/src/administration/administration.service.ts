import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { PoolConnection, RowDataPacket } from 'mysql2/promise';
import { DatabaseService } from '../database/database.service.js';
import { roleNames } from '../auth/auth.contracts.js';
import type { AssignRoleInput } from './administration.validation.js';

@Injectable()
export class AdministrationService {
  constructor(private readonly database: DatabaseService) {}

  async accounts(query: string, accountId?: string) {
    const pattern = `%${query.replace(/[!%_]/g, '!$&')}%`;
    const [rows] = await this.database.getPool().execute<RowDataPacket[]>(
      `SELECT a.maTaiKhoan AS id, a.email, a.trangThai AS status,
        a.thoiDiemXacMinhEmail AS verifiedAt, COALESCE(h.tenHienThi, a.email) AS displayName
      FROM TaiKhoan a LEFT JOIN HoSoNguoiDung h ON h.taiKhoanId = a.maTaiKhoan
      WHERE ${accountId ? 'a.maTaiKhoan = ?' : "a.email LIKE ? ESCAPE '!' OR h.tenHienThi LIKE ? ESCAPE '!'"}
      ORDER BY a.ngayLapTaiKhoan DESC, a.maTaiKhoan LIMIT 30`,
      accountId ? [accountId] : [pattern, pattern],
    );
    if (!rows.length) return { accounts: [] };
    const [assignments] = await this.database
      .getPool()
      .execute<RowDataPacket[]>(
        `SELECT p.taiKhoanId, p.maPhanCong AS assignmentId, v.tenVaiTro AS roleName, p.ngayBatDau AS assignedAt
      FROM PhanCongVaiTro p JOIN VaiTro v ON v.maVaiTro = p.vaiTroId
      WHERE p.taiKhoanId IN (${rows.map(() => '?').join(',')})
        AND p.trangThai = 'DangHieuLuc' AND p.ngayBatDau <= NOW(3)
        AND (p.ngayKetThuc IS NULL OR p.ngayKetThuc > NOW(3)) ORDER BY p.ngayBatDau`,
        rows.map((row) => row.id),
      );
    return {
      accounts: rows.map((row) => ({
        id: row.id,
        email: row.email,
        displayName: row.displayName,
        status: row.status,
        verified: row.verifiedAt !== null,
        activeRoles: assignments
          .filter((item) => item.taiKhoanId === row.id)
          .map((item) => ({
            assignmentId: item.assignmentId,
            roleName: item.roleName,
            assignedAt: new Date(item.assignedAt).toISOString(),
          })),
      })),
    };
  }

  async events(accountId?: string) {
    const [rows] = await this.database.getPool().execute<RowDataPacket[]>(
      `SELECT n.maNhatKy AS id, n.hanhDong AS action, n.lyDo AS reason, n.thoiDiem AS occurredAt,
      COALESCE(ah.tenHienThi, a.email, 'Khởi tạo cục bộ') AS actorName,
      n.phanCongVaiTroId AS assignmentId,t.maTaiKhoan AS targetId,t.email AS targetEmail, COALESCE(th.tenHienThi, t.email) AS targetName, v.tenVaiTro AS roleName
      FROM NhatKyQuanTriVaiTro n JOIN PhanCongVaiTro p ON p.maPhanCong=n.phanCongVaiTroId
      JOIN TaiKhoan t ON t.maTaiKhoan = p.taiKhoanId
      LEFT JOIN HoSoNguoiDung th ON th.taiKhoanId = t.maTaiKhoan
      LEFT JOIN TaiKhoan a ON a.maTaiKhoan = n.nguoiThucHienId
      LEFT JOIN HoSoNguoiDung ah ON ah.taiKhoanId = a.maTaiKhoan
      JOIN VaiTro v ON v.maVaiTro = p.vaiTroId ${accountId ? 'WHERE p.taiKhoanId=?' : ''} ORDER BY n.thoiDiem DESC, n.maNhatKy DESC LIMIT ${accountId ? 50 : 20}`,
      accountId ? [accountId] : [],
    );
    return {
      events: rows.map((row) => ({
        ...row,
        occurredAt: new Date(row.occurredAt).toISOString(),
      })),
    };
  }

  async roles() {
    const [rows] = await this.database.getPool().execute<RowDataPacket[]>(
      `SELECT v.maVaiTro AS id,v.tenVaiTro AS name,v.moTa AS description,
        q.tenQuyen AS permission,q.moTa AS permissionDescription
       FROM VaiTro v LEFT JOIN VaiTroQuyenHan vq ON vq.vaiTroId=v.maVaiTro
       LEFT JOIN QuyenHan q ON q.maQuyen=vq.quyenHanId ORDER BY q.tenQuyen`,
    );
    return {
      roles: roleNames.flatMap((name) => {
        const group = rows.filter((r) => r.name === name);
        return group.length
          ? [
              {
                id: group[0].id,
                name,
                description: group[0].description,
                permissions: group
                  .filter((r) => r.permission)
                  .map((r) => ({
                    name: r.permission,
                    description: r.permissionDescription,
                  })),
              },
            ]
          : [];
      }),
    };
  }

  async account(accountId: string) {
    const { accounts } = await this.accounts('', accountId);
    if (!accounts[0])
      throw new NotFoundException('Không tìm thấy tài khoản cần quản lý.');
    const [assignments] = await this.database
      .getPool()
      .execute<RowDataPacket[]>(
        `SELECT p.maPhanCong AS assignmentId,v.tenVaiTro AS roleName,
         p.ngayBatDau AS assignedAt,p.ngayKetThuc AS endedAt,p.trangThai AS status,
         (p.trangThai='DangHieuLuc' AND p.ngayBatDau<=NOW(3) AND (p.ngayKetThuc IS NULL OR p.ngayKetThuc>NOW(3))) AS effective
       FROM PhanCongVaiTro p JOIN VaiTro v ON v.maVaiTro=p.vaiTroId
       WHERE p.taiKhoanId=?
       ORDER BY (p.trangThai='DangHieuLuc') DESC,p.ngayBatDau DESC,p.maPhanCong LIMIT 100`,
        [accountId],
      );
    const [permissions] = await this.database
      .getPool()
      .execute<RowDataPacket[]>(
        `SELECT DISTINCT q.tenQuyen AS name,q.moTa AS description FROM TaiKhoan a
       JOIN PhanCongVaiTro p ON p.taiKhoanId=a.maTaiKhoan
       JOIN VaiTroQuyenHan vq ON vq.vaiTroId=p.vaiTroId JOIN QuyenHan q ON q.maQuyen=vq.quyenHanId
       WHERE a.maTaiKhoan=? AND a.trangThai='DangHoatDong' AND a.thoiDiemXacMinhEmail IS NOT NULL
         AND p.trangThai='DangHieuLuc' AND p.ngayBatDau<=NOW(3) AND (p.ngayKetThuc IS NULL OR p.ngayKetThuc>NOW(3))
       ORDER BY q.tenQuyen`,
        [accountId],
      );
    return {
      account: accounts[0],
      permissions,
      assignments: assignments.map((p) => ({
        ...p,
        effective: Boolean(p.effective),
        assignedAt: new Date(p.assignedAt).toISOString(),
        endedAt: p.endedAt ? new Date(p.endedAt).toISOString() : null,
      })),
    };
  }

  async end(
    actorId: string,
    targetId: string,
    assignmentId: string,
    reason: string,
  ) {
    return this.database.transaction(async (connection) => {
      await this.requireOperator(connection, actorId);
      const [[assignment]] = await connection.execute<RowDataPacket[]>(
        `SELECT p.*,v.tenVaiTro FROM PhanCongVaiTro p JOIN VaiTro v ON v.maVaiTro=p.vaiTroId
         WHERE p.maPhanCong=? AND p.taiKhoanId=? FOR UPDATE`,
        [assignmentId, targetId],
      );
      if (!assignment)
        throw new NotFoundException(
          'Không tìm thấy phân công của tài khoản này.',
        );
      if (assignment.trangThai !== 'DangHieuLuc')
        throw new ConflictException(
          'Phân công đã kết thúc. Hãy tải lại tài khoản để kiểm tra.',
        );
      if (assignment.tenVaiTro === 'QuanTriVien') {
        if (actorId === targetId)
          throw new ForbiddenException(
            'Bạn không thể tự kết thúc vai trò Quản trị viên của mình.',
          );
        const [remaining] = await connection.execute<RowDataPacket[]>(
          `SELECT p.maPhanCong FROM PhanCongVaiTro p JOIN VaiTro v ON v.maVaiTro=p.vaiTroId
           JOIN TaiKhoan a ON a.maTaiKhoan=p.taiKhoanId
           WHERE p.maPhanCong<>? AND v.tenVaiTro='QuanTriVien' AND p.trangThai='DangHieuLuc'
             AND p.ngayBatDau<=NOW(3) AND (p.ngayKetThuc IS NULL OR p.ngayKetThuc>NOW(3))
             AND a.trangThai='DangHoatDong' AND a.thoiDiemXacMinhEmail IS NOT NULL FOR SHARE`,
          [assignmentId],
        );
        if (!remaining.length)
          throw new ConflictException(
            'Hệ thống phải còn ít nhất một Quản trị viên đang hoạt động và đã xác minh email.',
          );
      }
      await connection.execute(
        "UPDATE PhanCongVaiTro SET trangThai='DaKetThuc',ngayKetThuc=NOW(3),khoaDangHieuLuc=NULL WHERE maPhanCong=?",
        [assignmentId],
      );
      await this.recordEvent(
        connection,
        actorId,
        assignmentId,
        'KetThucVaiTro',
        reason,
      );
      const [[saved]] = await connection.execute<RowDataPacket[]>(
        'SELECT ngayKetThuc FROM PhanCongVaiTro WHERE maPhanCong=?',
        [assignmentId],
      );
      return {
        assignmentId,
        roleName: assignment.tenVaiTro,
        endedAt: new Date(saved.ngayKetThuc).toISOString(),
      };
    });
  }

  private async requireOperator(connection: PoolConnection, actorId: string) {
    // All administrative role writes use this row lock, including bootstrap.
    const [[managementRole]] = await connection.execute<RowDataPacket[]>(
      "SELECT maVaiTro FROM VaiTro WHERE tenVaiTro = 'QuanTriVien' FOR UPDATE",
    );
    if (!managementRole)
      throw new ConflictException('Vai trò Quản trị viên chưa được chuẩn bị.');
    const [[actor]] = await connection.execute<RowDataPacket[]>(
      `SELECT a.maTaiKhoan FROM TaiKhoan a JOIN PhanCongVaiTro p ON p.taiKhoanId = a.maTaiKhoan
        JOIN VaiTroQuyenHan vq ON vq.vaiTroId = p.vaiTroId JOIN QuyenHan q ON q.maQuyen = vq.quyenHanId
        WHERE a.maTaiKhoan = ? AND a.trangThai = 'DangHoatDong' AND a.thoiDiemXacMinhEmail IS NOT NULL
        AND p.trangThai = 'DangHieuLuc' AND p.ngayBatDau <= NOW(3)
        AND (p.ngayKetThuc IS NULL OR p.ngayKetThuc > NOW(3)) AND q.tenQuyen = 'VAN_HANH_HE_THONG' LIMIT 1 FOR SHARE`,
      [actorId],
    );
    if (!actor)
      throw new ForbiddenException(
        'Bạn không còn quyền quản trị. Hãy kiểm tra lại phiên đăng nhập.',
      );
  }

  async assign(actorId: string, targetId: string, input: AssignRoleInput) {
    return this.database.transaction(async (connection) => {
      await this.requireOperator(connection, actorId);
      const [[target]] = await connection.execute<RowDataPacket[]>(
        'SELECT trangThai, thoiDiemXacMinhEmail FROM TaiKhoan WHERE maTaiKhoan = ? FOR UPDATE',
        [targetId],
      );
      if (!target)
        throw new NotFoundException('Không tìm thấy tài khoản cần quản lý.');
      if (target.trangThai !== 'DangHoatDong' || !target.thoiDiemXacMinhEmail)
        throw new ConflictException(
          'Chỉ gán vai trò cho tài khoản đang hoạt động và đã xác minh email.',
        );
      const [[role]] = await connection.execute<RowDataPacket[]>(
        'SELECT maVaiTro FROM VaiTro WHERE tenVaiTro = ?',
        [input.roleName],
      );
      if (!role)
        throw new NotFoundException(
          'Vai trò chưa được chuẩn bị trong hệ thống.',
        );
      const key = `${targetId}:${role.maVaiTro}`;
      const [[existing]] = await connection.execute<RowDataPacket[]>(
        'SELECT maPhanCong FROM PhanCongVaiTro WHERE khoaDangHieuLuc = ?',
        [key],
      );
      if (existing)
        throw new ConflictException(
          'Tài khoản đã có phân công vai trò này. Hãy tải lại kết quả.',
        );
      const assignmentId = randomUUID();
      await connection.execute(
        'INSERT INTO PhanCongVaiTro (maPhanCong, taiKhoanId, vaiTroId, khoaDangHieuLuc) VALUES (?, ?, ?, ?)',
        [assignmentId, targetId, role.maVaiTro, key],
      );
      await this.recordEvent(
        connection,
        actorId,
        assignmentId,
        'GanVaiTro',
        input.reason,
      );
      const [[saved]] = await connection.execute<RowDataPacket[]>(
        'SELECT ngayBatDau FROM PhanCongVaiTro WHERE maPhanCong = ?',
        [assignmentId],
      );
      return {
        assignmentId,
        roleName: input.roleName,
        assignedAt: new Date(saved.ngayBatDau).toISOString(),
      };
    });
  }

  private async recordEvent(
    connection: PoolConnection,
    actorId: string,
    assignmentId: string,
    action: 'GanVaiTro' | 'KetThucVaiTro',
    reason: string,
  ) {
    // Legacy NOT NULL columns remain for compatibility. Derive both from the
    // assignment in the same transaction; readers use the assignment relation.
    await connection.execute(
      `INSERT INTO NhatKyQuanTriVaiTro (maNhatKy,nguoiThucHienId,taiKhoanDoiTuongId,vaiTroId,phanCongVaiTroId,hanhDong,lyDo)
       SELECT ?,?,p.taiKhoanId,p.vaiTroId,p.maPhanCong,?,? FROM PhanCongVaiTro p WHERE p.maPhanCong=?`,
      [randomUUID(), actorId, action, reason, assignmentId],
    );
  }
}
