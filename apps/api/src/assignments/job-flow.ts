import { ForbiddenException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { PoolConnection, RowDataPacket } from 'mysql2/promise';

export const sourceColumns = {
  writing: 'baiNopId',
  lesson: 'lanGuiBaiHocId',
  task: 'lanGuiDeBaiId',
} as const;
export type JobKind = keyof typeof sourceColumns;

export async function requireWorkPermission(
  c: PoolConnection,
  actor: string,
  permission: string,
) {
  const [rows] = await c.execute<RowDataPacket[]>(
    `SELECT a.maTaiKhoan FROM TaiKhoan a
     JOIN PhanCongVaiTro p ON p.taiKhoanId=a.maTaiKhoan
     JOIN VaiTroQuyenHan v ON v.vaiTroId=p.vaiTroId
     JOIN QuyenHan q ON q.maQuyen=v.quyenHanId
     WHERE a.maTaiKhoan=? AND a.trangThai='DangHoatDong' AND a.thoiDiemXacMinhEmail IS NOT NULL
       AND p.trangThai='DangHieuLuc' AND p.ngayBatDau<=NOW(3)
       AND (p.ngayKetThuc IS NULL OR p.ngayKetThuc>NOW(3))
       AND q.tenQuyen=? LIMIT 1 FOR SHARE`,
    [actor, permission],
  );
  if (!rows.length)
    throw new ForbiddenException(
      'Tài khoản chưa có quyền xử lý công việc này.',
    );
}

export async function requireAssigned(
  c: PoolConnection,
  kind: JobKind,
  source: string,
  actor: string,
) {
  await requireWorkPermission(
    c,
    actor,
    kind === 'writing' ? 'DANH_GIA_BAI_VIET' : 'KIEM_DUYET_NOI_DUNG',
  );
  const [rows] = await c.execute<RowDataPacket[]>(
    `SELECT * FROM CongViec WHERE ${sourceColumns[kind]}=? FOR UPDATE`,
    [source],
  );
  const job = rows[0];
  if (!job || job.nguoiPhuTrachId !== actor)
    throw new ForbiddenException(
      'Công việc cần được quản trị viên phân công cho bạn.',
    );
  return job;
}

export async function enqueueJob(
  c: PoolConnection,
  kind: JobKind,
  source: string,
) {
  await c.execute(
    `INSERT INTO CongViec (maCongViec,loai,${sourceColumns[kind]})
     VALUES (?,?,?) ON DUPLICATE KEY UPDATE maCongViec=maCongViec`,
    [
      randomUUID(),
      kind,
      source,
    ],
  );
}

export async function finishJob(
  c: PoolConnection,
  kind: JobKind,
  source: string,
  actor: string,
  result: 'approved' | 'completed' | 'published',
) {
  const job = await requireAssigned(c, kind, source, actor);
  const status = result === 'approved' ? 'reviewed' : 'completed';
  await c.execute(
    `UPDATE CongViec SET trangThai=?,phienBan=phienBan+1,
     thoiDiemHoanThanh=COALESCE(thoiDiemHoanThanh,NOW(3)),
     thoiDiemXuatBan=IF(?,NOW(3),thoiDiemXuatBan) WHERE maCongViec=?`,
    [status, result === 'published', job.maCongViec],
  );
  await c.execute(
    `INSERT INTO NhatKyPhanCongCongViec (maNhatKy,congViecId,nguoiThucHienId,hanhDong,duLieu)
     VALUES (?,?,?,?,?)`,
    [
      randomUUID(),
      job.maCongViec,
      actor,
      result,
      JSON.stringify({
        ownerId: actor,
        assignedAt: job.thoiDiemGiao,
        dueAt: job.hanXuLy,
        revision: job.phienBan + 1,
      }),
    ],
  );
}
