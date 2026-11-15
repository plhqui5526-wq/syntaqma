import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import type { RowDataPacket } from 'mysql2/promise';
import { DatabaseService } from '../database/database.service.js';
import { jsonValue } from '../learning/learning.contracts.js';
import { requireWorkPermission } from './job-flow.js';
import type { AssignmentInput } from './assignment.validation.js';

export const eligibleOwner = `EXISTS (
 SELECT 1 FROM TaiKhoan a JOIN PhanCongVaiTro p ON p.taiKhoanId=a.maTaiKhoan
 JOIN VaiTroQuyenHan v ON v.vaiTroId=p.vaiTroId JOIN QuyenHan q ON q.maQuyen=v.quyenHanId
 WHERE a.maTaiKhoan=j.nguoiPhuTrachId AND a.trangThai='DangHoatDong'
 AND a.thoiDiemXacMinhEmail IS NOT NULL AND p.trangThai='DangHieuLuc'
 AND p.ngayBatDau<=NOW(3) AND (p.ngayKetThuc IS NULL OR p.ngayKetThuc>NOW(3))
 AND q.tenQuyen=IF(j.loai='writing','DANH_GIA_BAI_VIET','KIEM_DUYET_NOI_DUNG'))`;
const senderId = 'COALESCE(w.nguoiHocId, sl.nguoiGuiId, st.nguoiGuiId)';
const sourceJoins = `LEFT JOIN BaiNopViet n ON n.maBaiNop=j.baiNopId
 LEFT JOIN HoSoBaiViet w ON w.maHoSoBaiViet=n.hoSoBaiVietId
 LEFT JOIN LanGuiDuyetBaiHoc sl ON sl.maLanGuiDuyet=j.lanGuiBaiHocId
 LEFT JOIN LanGuiDuyetDeBaiViet st ON st.maLanGuiDuyet=j.lanGuiDeBaiId`;
const fields = `j.maCongViec AS id,j.loai AS type,j.tieuDe AS title,
 j.khongGian AS space,j.khoaHoc AS course,j.soUnit AS unitNumber,j.lanGui AS attempt,
 ${senderId} AS senderId,s.tenHienThi AS sender,j.thoiDiemGui AS submittedAt,
 j.nguoiPhuTrachId AS ownerId,o.tenHienThi AS owner,j.thoiDiemGiao AS assignedAt,
 j.hanXuLy AS dueAt,j.trangThai AS status,j.thoiDiemHoanThanh AS completedAt,
 j.thoiDiemXuatBan AS publishedAt,j.phienBan AS revision,j.duLieuCu AS legacy,
 (j.trangThai='assigned' AND j.hanXuLy<NOW(3)) AS overdue,
 (j.trangThai IN ('assigned','reviewed') AND NOT ${eligibleOwner}) AS needsAttention`;
const peopleJoin = `${sourceJoins} LEFT JOIN HoSoNguoiDung s ON s.taiKhoanId=${senderId}
 LEFT JOIN HoSoNguoiDung o ON o.taiKhoanId=j.nguoiPhuTrachId`;

@Injectable()
export class AssignmentService {
  constructor(private readonly db: DatabaseService) {}

  async list(query: Record<string, unknown>) {
    const page = Number(query.page ?? 1);
    if (!Number.isSafeInteger(page) || page < 1 || page > 100000)
      throw new BadRequestException('Trang danh sách chưa hợp lệ.');
    const where: string[] = [];
    const values: (string | number)[] = [];
    const filters = [
      ['queue', ['writing', 'content'], ''],
      ['space', ['study', 'practice'], 'j.khongGian'],
      [
        'status',
        [
          'waiting',
          'assigned',
          'reviewed',
          'completed',
          'attention',
          'overdue',
        ],
        'j.trangThai',
      ],
    ] as const;
    for (const [key, allowed, column] of filters) {
      const value = query[key];
      if (value === undefined || value === '') continue;
      if (
        typeof value !== 'string' ||
        !(allowed as readonly string[]).includes(value)
      )
        throw new BadRequestException('Bộ lọc công việc chưa hợp lệ.');
      if (key === 'queue')
        where.push(
          value === 'writing'
            ? "j.loai='writing'"
            : "j.loai IN ('lesson','task')",
        );
      else if (value === 'attention')
        where.push(
          `j.trangThai IN ('assigned','reviewed') AND NOT ${eligibleOwner}`,
        );
      else if (value === 'overdue')
        where.push("j.trangThai='assigned' AND j.hanXuLy<NOW(3)");
      else {
        where.push(`${column}=?`);
        values.push(value);
      }
    }
    if (query.ownerId) {
      if (typeof query.ownerId !== 'string' || query.ownerId.length > 191)
        throw new BadRequestException('Người phụ trách chưa hợp lệ.');
      where.push('j.nguoiPhuTrachId=?');
      values.push(query.ownerId);
    }
    if (query.q) {
      if (typeof query.q !== 'string' || query.q.length > 100)
        throw new BadRequestException('Nội dung tìm kiếm quá dài.');
      where.push(
        '(LOCATE(?,j.maCongViec)>0 OR LOCATE(?,j.tieuDe)>0 OR LOCATE(?,s.tenHienThi)>0)',
      );
      values.push(query.q, query.q, query.q);
    }
    const condition = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const [[count]] = await this.db
      .getPool()
      .execute<RowDataPacket[]>(
        `SELECT COUNT(*) AS total FROM CongViec j ${peopleJoin} ${condition}`,
        values,
      );
    const [jobs] = await this.db.getPool().execute<RowDataPacket[]>(
      `SELECT ${fields} FROM CongViec j ${peopleJoin} ${condition}
    ORDER BY j.trangThai='completed',j.trangThai='reviewed',j.thoiDiemGui,j.maCongViec
    LIMIT 20 OFFSET ${(page - 1) * 20}`,
      values,
    );
    return { jobs, total: Number(count.total), page, pageSize: 20 };
  }

  async detail(id: string) {
    const [rows] = await this.db
      .getPool()
      .execute<RowDataPacket[]>(
        `SELECT ${fields} FROM CongViec j ${peopleJoin} WHERE j.maCongViec=?`,
        [id],
      );
    if (!rows[0]) throw new NotFoundException('Không tìm thấy công việc.');
    const [events] = await this.db.getPool().execute<RowDataPacket[]>(
      `SELECT n.maNhatKy AS id,n.hanhDong AS action,n.lyDo AS reason,
    n.thoiDiem AS at,u.tenHienThi AS actor,n.duLieu AS data,
    o.tenHienThi AS newOwner,NULLIF(JSON_UNQUOTE(JSON_EXTRACT(n.duLieu,'$.after.dueAt')),'null') AS dueAt
    FROM NhatKyPhanCongCongViec n LEFT JOIN HoSoNguoiDung u ON u.taiKhoanId=n.nguoiThucHienId
    LEFT JOIN HoSoNguoiDung o ON o.taiKhoanId=JSON_UNQUOTE(JSON_EXTRACT(n.duLieu,'$.after.ownerId'))
    WHERE n.congViecId=? ORDER BY n.thoiDiem,n.maNhatKy`,
      [id],
    );
    return {
      job: rows[0],
      events: events.map((event) => ({
        ...event,
        data: jsonValue(event.data),
      })),
    };
  }

  async candidates(id: string, query: unknown = '') {
    if (typeof query !== 'string' || query.length > 100)
      throw new BadRequestException(
        'Tìm nhân sự bằng tên hoặc email, tối đa 100 ký tự.',
      );
    const { job } = await this.detail(id);
    const permission =
      job.type === 'writing' ? 'DANH_GIA_BAI_VIET' : 'KIEM_DUYET_NOI_DUNG';
    const [people] = await this.db.getPool().execute<RowDataPacket[]>(
      `SELECT a.maTaiKhoan AS id,u.tenHienThi AS name,a.email,
    (SELECT COUNT(*) FROM CongViec j WHERE j.nguoiPhuTrachId=a.maTaiKhoan AND j.trangThai IN ('assigned','reviewed')) AS remaining,
    (SELECT COUNT(*) FROM CongViec j WHERE j.nguoiPhuTrachId=a.maTaiKhoan AND j.trangThai='assigned' AND j.hanXuLy<NOW(3)) AS overdue
    FROM TaiKhoan a JOIN HoSoNguoiDung u ON u.taiKhoanId=a.maTaiKhoan
    WHERE a.trangThai='DangHoatDong' AND a.thoiDiemXacMinhEmail IS NOT NULL AND a.maTaiKhoan<>?
     AND (LOCATE(?,u.tenHienThi)>0 OR LOCATE(?,a.email)>0)
     AND EXISTS (SELECT 1 FROM PhanCongVaiTro p JOIN VaiTroQuyenHan v ON v.vaiTroId=p.vaiTroId
      JOIN QuyenHan q ON q.maQuyen=v.quyenHanId WHERE p.taiKhoanId=a.maTaiKhoan
      AND p.trangThai='DangHieuLuc' AND p.ngayBatDau<=NOW(3)
      AND (p.ngayKetThuc IS NULL OR p.ngayKetThuc>NOW(3)) AND q.tenQuyen=?)
    ORDER BY remaining,u.tenHienThi,a.maTaiKhoan LIMIT 50`,
      [job.senderId, query, query, permission],
    );
    return { people };
  }

  async change(actor: string, id: string, input: AssignmentInput) {
    await this.db.transaction(async (c) => {
      await requireWorkPermission(c, actor, 'VAN_HANH_HE_THONG');
      const [[row]] = await c.execute<RowDataPacket[]>(
        `SELECT j.*, ${senderId} AS nguoiGuiNguonId FROM CongViec j
         ${sourceJoins} WHERE j.maCongViec=? FOR UPDATE`,
        [id],
      );
      if (!row) throw new NotFoundException('Không tìm thấy công việc.');
      const [[retry]] = await c.execute<RowDataPacket[]>(
        'SELECT nguoiThucHienId,yeuCau FROM NhatKyPhanCongCongViec WHERE congViecId=? AND khoaYeuCau=?',
        [id, input.key],
      );
      if (retry) {
        if (
          retry.nguoiThucHienId === actor &&
          isDeepStrictEqual(jsonValue(retry.yeuCau), input)
        )
          return;
        throw new ConflictException(
          'Mã yêu cầu đã được dùng cho thao tác khác.',
        );
      }
      if (input.action === 'assign')
        await requireWorkPermission(
          c,
          input.assigneeId!,
          row.loai === 'writing' ? 'DANH_GIA_BAI_VIET' : 'KIEM_DUYET_NOI_DUNG',
        );
      if (row.phienBan !== input.revision)
        throw new ConflictException(
          'Công việc vừa thay đổi. Hãy tải lại trước khi phân công.',
        );
      if (row.trangThai === 'completed')
        throw new ConflictException('Công việc đã hoàn tất.');
      if (!row.nguoiGuiNguonId)
        throw new ConflictException('Không xác định được người gửi từ công việc gốc.');
      if (input.action === 'assign' && input.assigneeId === row.nguoiGuiNguonId)
        throw new ForbiddenException(
          'Người gửi không thể tự chấm hoặc duyệt công việc của mình.',
        );
      if (input.action !== 'assign' && !row.nguoiPhuTrachId)
        throw new ConflictException('Công việc chưa có người phụ trách.');
      if (input.action === 'extend' && row.trangThai === 'reviewed')
        throw new ConflictException(
          'Lượt duyệt đã kết thúc; hạn duyệt được giữ trong lịch sử.',
        );
      if (
        row.trangThai !== 'reviewed' &&
        input.action !== 'unassign' &&
        !input.dueAt
      )
        throw new BadRequestException('Chọn hạn xử lý khi giao việc.');
      const dueAt =
        input.action === 'unassign' || row.trangThai === 'reviewed'
          ? row.hanXuLy
          : new Date(input.dueAt!);
      if (
        input.action !== 'unassign' &&
        row.trangThai !== 'reviewed' &&
        !row.thoiDiemGiao &&
        dueAt.getTime() <= Date.now()
      )
        throw new BadRequestException(
          'Hạn xử lý khi giao lần đầu cần ở tương lai.',
        );
      if (
        input.action === 'extend' &&
        row.hanXuLy &&
        dueAt.getTime() <= new Date(row.hanXuLy).getTime()
      )
        throw new BadRequestException('Hạn gia hạn cần sau hạn hiện tại.');
      const ownerId =
        input.action === 'assign'
          ? input.assigneeId
          : input.action === 'unassign'
            ? null
            : row.nguoiPhuTrachId;
      if (input.action === 'assign' && ownerId === row.nguoiPhuTrachId)
        throw new BadRequestException(
          'Người này đang phụ trách. Dùng Gia hạn khi cần đổi hạn.',
        );
      const status =
        row.trangThai === 'reviewed'
          ? 'reviewed'
          : ownerId
            ? 'assigned'
            : 'waiting';
      await c.execute(
        `UPDATE CongViec SET nguoiPhuTrachId=?,hanXuLy=?,trangThai=?,phienBan=phienBan+1,
    thoiDiemGiao=IF(?,NOW(3),thoiDiemGiao) WHERE maCongViec=?`,
        [ownerId, dueAt, status, input.action === 'assign', id],
      );
      const [[assigned]] = await c.execute<RowDataPacket[]>(
        'SELECT thoiDiemGiao FROM CongViec WHERE maCongViec=?',
        [id],
      );
      await c.execute(
        `INSERT INTO NhatKyPhanCongCongViec
    (maNhatKy,congViecId,nguoiThucHienId,hanhDong,khoaYeuCau,yeuCau,lyDo,duLieu) VALUES (?,?,?,?,?,?,?,?)`,
        [
          randomUUID(),
          id,
          actor,
          input.action === 'assign' && row.nguoiPhuTrachId
            ? 'reassign'
            : input.action,
          input.key,
          JSON.stringify(input),
          input.reason,
          JSON.stringify({
            before: {
              ownerId: row.nguoiPhuTrachId,
              dueAt: row.hanXuLy,
              assignedAt: row.thoiDiemGiao,
            },
            after: {
              ownerId,
              dueAt,
              assignedAt: assigned.thoiDiemGiao,
              revision: row.phienBan + 1,
            },
          }),
        ],
      );
    });
    return this.detail(id);
  }
}
