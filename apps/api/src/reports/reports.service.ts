import { jobSourceJoins, jobSpace } from '../assignments/job-source.js';
import { Injectable, NotFoundException } from '@nestjs/common';
import type { PoolConnection, RowDataPacket } from 'mysql2/promise';
import { DatabaseService } from '../database/database.service.js';
import { eligibleOwner } from '../assignments/assignment.service.js';
import { reportFacts, measures, numbers, staffActivityFacts } from './reports.queries.js';
import { rolePermissions } from './reports.validation.js';
import type { ActivityQuery, ReportQuery, ReportRole } from './reports.validation.js';

function permissionSql(role: ReportRole, current: boolean) {
  const permissions = rolePermissions[role].map((p) => `'${p}'`).join(',');
  return `EXISTS (SELECT 1 FROM PhanCongVaiTro p JOIN VaiTroQuyenHan v ON v.vaiTroId=p.vaiTroId
 JOIN QuyenHan q ON q.maQuyen=v.quyenHanId WHERE p.taiKhoanId=a.maTaiKhoan AND q.tenQuyen IN (${permissions})
 ${current ? "AND a.trangThai='DangHoatDong' AND a.thoiDiemXacMinhEmail IS NOT NULL AND p.trangThai='DangHieuLuc' AND p.ngayBatDau<=NOW(3) AND (p.ngayKetThuc IS NULL OR p.ngayKetThuc>NOW(3))" : ''})`;
}
function period(q: ReportQuery) {
  return {
    month: q.month,
    start: q.start,
    end: q.end,
    timeZone: 'Asia/Ho_Chi_Minh',
  };
}
function conditions(q: ReportQuery, person?: string) {
  return {
    sql:
      'f.at>=? AND f.at<?' +
      (q.space ? ' AND f.space=?' : '') +
      (person ? ' AND f.actorId=?' : ''),
    values: [
      q.start,
      q.end,
      ...(q.space ? [q.space] : []),
      ...(person ? [person] : []),
    ],
  };
}
function kind(role: ReportRole) {
  return role === 'teacher'
    ? "j.loai='writing'"
    : role === 'editor'
      ? "j.loai IN ('lesson','task')"
      : 'true';
}

@Injectable()
export class ReportsService {
  constructor(private readonly db: DatabaseService) {}
  private async load(c: PoolConnection, q: ReportQuery, person?: string) {
    const [[row]] = await c.execute<RowDataPacket[]>(
      `SELECT
   COALESCE(SUM(j.trangThai='waiting'),0) AS waiting,
   COALESCE(SUM(j.trangThai IN ('assigned','reviewed')),0) AS open,
   COALESCE(SUM(j.trangThai='assigned' AND j.hanXuLy<NOW(3)),0) AS overdue,
   COALESCE(SUM(j.trangThai='reviewed'),0) AS awaitingPublication,
   COALESCE(SUM(j.trangThai IN ('assigned','reviewed') AND NOT ${eligibleOwner}),0) AS needsAttention,
   MAX(IF(j.loai='writing' AND j.trangThai IN ('waiting','assigned'),TIMESTAMPDIFF(SECOND,sourceWriting.thoiDiemNop,NOW(3))/3600,NULL)) AS longestWaitHours
   FROM CongViec j ${jobSourceJoins} WHERE ${kind(q.role)} ${q.space ? `AND ${jobSpace}=?` : ''}
   ${person && q.role !== 'admin' ? 'AND j.nguoiPhuTrachId=?' : ''}`,
      [
        ...(q.space ? [q.space] : []),
        ...(person && q.role !== 'admin' ? [person] : []),
      ],
    );
    return Object.fromEntries(
      Object.entries(row).map(([k, v]) => [k, v == null ? null : Number(v)]),
    );
  }
  private async summary(c: PoolConnection, q: ReportQuery, person?: string) {
    const where = conditions(q, person);
    const [[row]] = await c.execute<RowDataPacket[]>(
      `WITH facts AS (${reportFacts(q.role)})
   SELECT ${measures} FROM facts f WHERE ${where.sql}`,
      where.values,
    );
    return numbers(row);
  }
  async person(q: ReportQuery, id: string) {
    return this.db.transaction(async (c) => {
      const [[person]] = await c.execute<RowDataPacket[]>(
        `SELECT a.maTaiKhoan AS id,u.tenHienThi AS name,
    ${permissionSql(q.role, true)} AS activeRole FROM TaiKhoan a LEFT JOIN HoSoNguoiDung u ON u.taiKhoanId=a.maTaiKhoan WHERE a.maTaiKhoan=?`,
        [id],
      );
      if (!person) throw new NotFoundException('Không tìm thấy nhân sự.');
      const where = conditions(q, id);
      if (q.action) {
        where.sql += ' AND f.action=?';
        where.values.push(q.action);
      }
      const [[count]] = await c.execute<RowDataPacket[]>(
        `WITH facts AS (${reportFacts(q.role)}) SELECT COUNT(*) AS total FROM facts f WHERE ${where.sql}`,
        where.values,
      );
      const [events] = await c.execute<RowDataPacket[]>(
        `WITH facts AS (${reportFacts(q.role)})
    SELECT f.eventId,f.jobId,f.type,f.action,f.at,f.title,f.space,f.course,f.unitNumber,f.attempt,
    u.tenHienThi AS subject,f.assignedAt,f.dueAt,
    IF(f.dueAt IS NULL,NULL,f.at>f.dueAt) AS late,
    IF(f.at>=f.assignedAt,TIMESTAMPDIFF(SECOND,f.assignedAt,f.at)/3600,NULL) AS handlingHours,
    IF(f.action='graded' AND f.at>=f.submittedAt,TIMESTAMPDIFF(SECOND,f.submittedAt,f.at)/3600,NULL) AS waitingHours
    FROM facts f LEFT JOIN HoSoNguoiDung u ON u.taiKhoanId=f.subjectId WHERE ${where.sql}
    ORDER BY f.at DESC,f.eventId DESC LIMIT 20 OFFSET ${(q.page - 1) * 20}`,
        where.values,
      );
      return {
        period: period(q),
        asOf: new Date(),
        person: { ...person, activeRole: Boolean(person.activeRole) },
        summary: await this.summary(c, q, id),
        load: await this.load(c, q, id),
        events,
        total: Number(count.total),
        page: q.page,
        pageSize: 20,
      };
    });
  }
  async team(q: ReportQuery) {
    return this.db.transaction(async (c) => {
      const where = conditions(q);
      const withAi = q.role === 'teacher';
      const aiStats = `, ai AS (
        SELECT r.nguoiYeuCauId AS actorId,COUNT(*) AS requested,
          SUM(r.trangThai='succeeded') AS succeeded,SUM(r.trangThai='failed') AS failed,
          SUM(r.trangThai='cancelled') AS cancelled,SUM(r.trangThai='processing') AS processing
        FROM LanGoiYAI r JOIN CongViec j ON j.maCongViec=r.congViecId
        ${jobSourceJoins}
        WHERE r.thoiDiemTao>=? AND r.thoiDiemTao<? ${q.space ? `AND ${jobSpace}=?` : ''}
        GROUP BY r.nguoiYeuCauId
      )`;
      const population = `(${permissionSql(q.role, false)} OR EXISTS (SELECT 1 FROM stats s WHERE s.actorId=a.maTaiKhoan)
    OR EXISTS (SELECT 1 FROM loads l WHERE l.actorId=a.maTaiKhoan)
    ${withAi ? 'OR EXISTS (SELECT 1 FROM ai WHERE actorId=a.maTaiKhoan)' : ''})
    AND (LOCATE(?,COALESCE(u.tenHienThi,''))>0 OR LOCATE(?,a.email)>0)`;
      const cte = `WITH facts AS (${reportFacts(q.role)}),stats AS (SELECT f.actorId,${measures} FROM facts f WHERE ${where.sql} GROUP BY f.actorId),
    loads AS (SELECT j.nguoiPhuTrachId AS actorId,COUNT(*) AS open,SUM(j.trangThai='assigned' AND j.hanXuLy<NOW(3)) AS overdue
    FROM CongViec j ${jobSourceJoins} WHERE j.trangThai IN ('assigned','reviewed') AND ${kind(q.role)} ${q.space ? `AND ${jobSpace}=?` : ''} GROUP BY j.nguoiPhuTrachId)
    ${withAi ? aiStats : ''}`;
      const values = [...where.values, ...(q.space ? [q.space] : []),
        ...(withAi ? where.values : []), q.q, q.q];
      const [[count]] = await c.execute<RowDataPacket[]>(
        `${cte} SELECT COUNT(*) AS total FROM TaiKhoan a LEFT JOIN HoSoNguoiDung u ON u.taiKhoanId=a.maTaiKhoan WHERE ${population}`,
        values,
      );
      const [rows] = await c.execute<RowDataPacket[]>(
        `${cte} SELECT a.maTaiKhoan AS id,u.tenHienThi AS name,a.email,
    ${permissionSql(q.role, true)} AS activeRole,s.*,COALESCE(l.open,0) AS open,COALESCE(l.overdue,0) AS overdue
    ${withAi ? ', ai.requested,ai.succeeded,ai.failed,ai.cancelled,ai.processing' : ''}
    FROM TaiKhoan a LEFT JOIN HoSoNguoiDung u ON u.taiKhoanId=a.maTaiKhoan
    LEFT JOIN stats s ON s.actorId=a.maTaiKhoan LEFT JOIN loads l ON l.actorId=a.maTaiKhoan
    ${withAi ? 'LEFT JOIN ai ON ai.actorId=a.maTaiKhoan' : ''}
    WHERE ${population} ORDER BY COALESCE(s.completed,0) DESC,COALESCE(s.actions,0) DESC,a.maTaiKhoan
    LIMIT 20 OFFSET ${(q.page - 1) * 20}`,
        values,
      );
      return {
        period: period(q),
        asOf: new Date(),
        summary: await this.summary(c, q),
        load: await this.load(c, q),
        people: rows.map((r) => ({
          id: r.id,
          name: r.name,
          email: r.email,
          activeRole: Boolean(r.activeRole),
          ...numbers(r),
          open: Number(r.open),
          overdue: Number(r.overdue),
          ...(withAi ? {
            ai: {
              requested: Number(r.requested ?? 0),
              // Each persisted reservation counts once, regardless of its outcome.
              charged: Number(r.requested ?? 0),
              succeeded: Number(r.succeeded ?? 0),
              failed: Number(r.failed ?? 0),
              cancelled: Number(r.cancelled ?? 0),
              processing: Number(r.processing ?? 0),
            },
          } : {}),
        })),
        total: Number(count.total),
        page: q.page,
        pageSize: 20,
      };
    });
  }
  async activity(q: ActivityQuery) {
    return this.db.transaction(async (c) => {
      const from = `FROM events e LEFT JOIN TaiKhoan a ON a.maTaiKhoan=e.actorId
        LEFT JOIN HoSoNguoiDung u ON u.taiKhoanId=e.actorId
        WHERE e.at>=? AND e.at<?
        ${q.role ? 'AND e.role=?' : ''}
        ${q.action ? 'AND e.action=?' : ''}
        ${q.actorId ? 'AND e.actorId=?' : ''}
        ${q.q ? "AND (LOCATE(?,COALESCE(u.tenHienThi,''))>0 OR LOCATE(?,a.email)>0)" : ''}`;
      const values = [q.start, q.end, ...(q.role ? [q.role] : []), ...(q.action ? [q.action] : []),
        ...(q.actorId ? [q.actorId] : []), ...(q.q ? [q.q, q.q] : [])];
      const cte = `WITH events AS (${staffActivityFacts})`;
      const [[count]] = await c.execute<RowDataPacket[]>(`${cte} SELECT COUNT(*) AS total ${from}`, values);
      const [events] = await c.execute<RowDataPacket[]>(
        `${cte} SELECT e.eventId,e.actorId,u.tenHienThi AS actor,e.role,e.action,e.type,e.at,e.status
         ${from}
         ORDER BY e.at DESC,e.role,e.action,e.type,e.eventId DESC LIMIT 20 OFFSET ?`,
        [...values, (q.page - 1) * 20],
      );
      return { asOf: new Date(), events, total: Number(count!.total), page: q.page, pageSize: 20 };
    });
  }
  async learners(q: ReportQuery, days: number) {
    return this.db.transaction(async (c) => {
      const cte = `WITH learners AS (
    SELECT a.maTaiKhoan AS id,u.tenHienThi AS name,a.email,a.ngayLapTaiKhoan AS registeredAt,
    h.lastLearningAt,h.studyAt,h.practiceAt,
    GREATEST(0,TIMESTAMPDIFF(DAY,COALESCE(h.lastLearningAt,a.ngayLapTaiKhoan),NOW(3))) AS inactiveDays,
    (SELECT MAX(s.thoiDiemTao) FROM PhienDangNhap s WHERE s.taiKhoanId=a.maTaiKhoan) AS lastLoginAt,
    (SELECT COUNT(*) FROM HoSoBaiViet w WHERE w.nguoiHocId=a.maTaiKhoan AND w.trangThai='ChoPhanHoi') AS waitingWriting,
    (SELECT COUNT(*) FROM TienDoBaiHoc p JOIN HanhTrinhHocTap j ON j.maHanhTrinh=p.hanhTrinhId WHERE j.taiKhoanId=a.maTaiKhoan AND p.trangThai='DaHoanThanh') AS completedLessons
    FROM TaiKhoan a LEFT JOIN HoSoNguoiDung u ON u.taiKhoanId=a.maTaiKhoan
    LEFT JOIN (SELECT taiKhoanId,MAX(thoiDiem) AS lastLearningAt,MAX(IF(khongGian='study',thoiDiem,NULL)) AS studyAt,
     MAX(IF(khongGian='practice',thoiDiem,NULL)) AS practiceAt FROM HoatDongHocGanNhat GROUP BY taiKhoanId) h ON h.taiKhoanId=a.maTaiKhoan
    WHERE a.trangThai='DangHoatDong' AND a.thoiDiemXacMinhEmail IS NOT NULL
    AND EXISTS(SELECT 1 FROM PhanCongVaiTro p JOIN VaiTro v ON v.maVaiTro=p.vaiTroId WHERE p.taiKhoanId=a.maTaiKhoan AND v.tenVaiTro='NguoiHoc'
     AND p.trangThai='DangHieuLuc' AND p.ngayBatDau<=NOW(3) AND (p.ngayKetThuc IS NULL OR p.ngayKetThuc>NOW(3)))
    AND (LOCATE(?,COALESCE(u.tenHienThi,''))>0 OR LOCATE(?,a.email)>0)
   )`;
      const [[summary]] = await c.execute<RowDataPacket[]>(
        `${cte} SELECT COUNT(*) AS total,
    COALESCE(SUM(lastLearningAt IS NULL),0) AS unrecorded,COALESCE(SUM(inactiveDays>=7),0) AS inactive7,
    COALESCE(SUM(inactiveDays>=14),0) AS inactive14,COALESCE(SUM(inactiveDays>=30),0) AS inactive30 FROM learners`,
        [q.q, q.q],
      );
      const [[count]] = await c.execute<RowDataPacket[]>(
        `${cte} SELECT COUNT(*) AS total FROM learners WHERE inactiveDays>=?`,
        [q.q, q.q, days],
      );
      const [learners] = await c.execute<RowDataPacket[]>(
        `${cte} SELECT * FROM learners WHERE inactiveDays>=?
    ORDER BY inactiveDays DESC,id LIMIT 20 OFFSET ${(q.page - 1) * 20}`,
        [q.q, q.q, days],
      );
      return {
        asOf: new Date(),
        summary: Object.fromEntries(
          Object.entries(summary).map(([k, v]) => [k, Number(v)]),
        ),
        learners,
        total: Number(count.total),
        page: q.page,
        pageSize: 20,
        days,
      };
    });
  }
}
