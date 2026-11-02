import { Injectable, NotFoundException } from '@nestjs/common';
import type { RowDataPacket } from 'mysql2/promise';
import { DatabaseService } from '../database/database.service.js';
import { jsonValue } from './learning.contracts.js';
import type { Activity, Lesson } from './learning.contracts.js';
import { readingPages } from './lesson-flow.js';

@Injectable()
export class CatalogService {
  constructor(private readonly database: DatabaseService) {}

  async catalog(accountId: string) {
    const [rows] = await this.database.getPool().execute<RowDataPacket[]>(
      `SELECT
      k.maCongKhai AS courseId, k.tenKhoaHoc AS courseTitle,
      h.maCongKhai AS unitId, h.tenHocPhan AS unitTitle, h.thuTu AS unitNumber,
      b.maCongKhai AS lessonId, b.soBaiHoc AS lessonNumber, b.tieuDe AS lessonTitle,
      b.thoiLuongDuKienPhut AS estimatedMinutes, t.trangThai AS progressStatus,
      n.tieuDe AS textTitle, n.cacCau AS sentences, n.thongTinBoSung AS textNotes,
      d.deBai AS writingPrompt, d.yeuCau AS requirements, d.soCauToiThieu AS minSentences, d.soCauToiDa AS maxSentences
      FROM KhoaHoc k JOIN PhienBanKhoaHoc p ON p.khoaHocId = k.maKhoaHoc
      JOIN HocPhan h ON h.phienBanKhoaHocId = p.maPhienBanKhoaHoc
      JOIN BaiHoc b ON b.hocPhanId = h.maHocPhan
      JOIN NguLieuHocPhan n ON n.hocPhanId = h.maHocPhan
      LEFT JOIN DeBaiViet d ON d.hocPhanId = h.maHocPhan AND d.hienThi = true
      LEFT JOIN HanhTrinhHocTap j ON j.phienBanKhoaHocId = p.maPhienBanKhoaHoc AND j.taiKhoanId = ?
      LEFT JOIN TienDoBaiHoc t ON t.hanhTrinhId = j.maHanhTrinh AND t.baiHocId = b.maBaiHoc
      WHERE k.hienThi = true AND p.trangThai = 'DaXuatBan' AND b.trangThai = 'SanSang'
        AND p.maPhienBanKhoaHoc = COALESCE(
          (SELECT j2.phienBanKhoaHocId FROM HanhTrinhHocTap j2 JOIN PhienBanKhoaHoc p2 ON p2.maPhienBanKhoaHoc = j2.phienBanKhoaHocId
            WHERE j2.taiKhoanId = ? AND p2.khoaHocId = k.maKhoaHoc AND p2.trangThai = 'DaXuatBan' ORDER BY j2.thoiDiemBatDau DESC, j2.maHanhTrinh DESC LIMIT 1),
          (SELECT p3.maPhienBanKhoaHoc FROM PhienBanKhoaHoc p3 WHERE p3.khoaHocId = k.maKhoaHoc AND p3.trangThai = 'DaXuatBan'
            ORDER BY p3.thoiDiemXuatBan DESC, p3.maPhienBanKhoaHoc DESC LIMIT 1))
      ORDER BY k.thuTu, h.thuTu, b.thuTu`,
      [accountId, accountId],
    );
    type Unit = {
      id: string;
      title: string;
      number: number;
      centralText: Lesson['centralText'];
      writingTask: {
        prompt: string;
        requirements: string[];
        minSentences: number;
        maxSentences: number;
      } | null;
      lessons: {
        id: string;
        number: string;
        title: string;
        estimatedMinutes: number;
        status: string;
      }[];
    };
    const courses: { id: string; title: string; units: Unit[] }[] = [];
    for (const row of rows) {
      let course = courses.find((item) => item.id === row.courseId);
      if (!course) {
        course = { id: row.courseId, title: row.courseTitle, units: [] };
        courses.push(course);
      }
      let unit = course.units.find((item) => item.id === row.unitId);
      if (!unit) {
        unit = {
          id: row.unitId,
          title: row.unitTitle,
          number: row.unitNumber,
          centralText: {
            title: row.textTitle,
            sentences: jsonValue(row.sentences),
            notes: jsonValue(row.textNotes),
          },
          writingTask: row.writingPrompt
            ? {
                prompt: row.writingPrompt,
                requirements: jsonValue(row.requirements),
                minSentences: row.minSentences,
                maxSentences: row.maxSentences,
              }
            : null,
          lessons: [],
        };
        course.units.push(unit);
      }
      unit.lessons.push({
        id: row.lessonId,
        number: row.lessonNumber,
        title: row.lessonTitle,
        estimatedMinutes: row.estimatedMinutes,
        status:
          row.progressStatus === 'DaHoanThanh'
            ? 'completed'
            : row.progressStatus
              ? 'started'
              : 'new',
      });
    }
    return { courses };
  }

  async lesson(id: string): Promise<Lesson> {
    const [rows] = await this.database.getPool().execute<RowDataPacket[]>(
      `SELECT b.*, h.maCongKhai AS unitPublicId,
      k.maCongKhai AS coursePublicId, k.tenKhoaHoc AS courseTitle, h.tenHocPhan AS unitTitle, h.thuTu AS unitNumber,
      n.tieuDe AS textTitle, n.cacCau AS sentences, n.thongTinBoSung AS textNotes
      FROM BaiHoc b JOIN HocPhan h ON h.maHocPhan = b.hocPhanId
      JOIN PhienBanKhoaHoc p ON p.maPhienBanKhoaHoc = h.phienBanKhoaHocId
      JOIN KhoaHoc k ON k.maKhoaHoc = p.khoaHocId JOIN NguLieuHocPhan n ON n.hocPhanId = h.maHocPhan
      WHERE b.maCongKhai = ? AND b.trangThai = 'SanSang' AND k.hienThi = true AND p.trangThai = 'DaXuatBan'`,
      [id],
    );
    const row = rows[0];
    if (!row)
      throw new NotFoundException(
        'Bài học chưa được công bố hoặc không còn khả dụng.',
      );
    const [activities] = await this.database
      .getPool()
      .execute<RowDataPacket[]>(
        'SELECT maCongKhai, tieuDe, noiDungCongKhai FROM HoatDongBaiHoc WHERE baiHocId = ? ORDER BY thuTu',
        [row.maBaiHoc],
      );
    return {
      id,
      unitId: row.unitPublicId,
      courseId: row.coursePublicId,
      number: row.soBaiHoc,
      courseTitle: row.courseTitle,
      unitTitle: row.unitTitle,
      unitNumber: row.unitNumber,
      title: row.tieuDe,
      contentVersion: row.phienBanNoiDung,
      notes: row.moTa ?? '',
      centralText: {
        title: row.textTitle,
        sentences: jsonValue(row.sentences),
        notes: jsonValue(row.textNotes),
      },
      activities: activities.map((activity) => {
        const content = jsonValue<Activity>(activity.noiDungCongKhai);
        return {
          id: activity.maCongKhai,
          title: activity.tieuDe,
          kind: content.kind,
          prompt: content.prompt,
          paragraphs: content.paragraphs,
          pages:
            content.kind === 'reading'
              ? readingPages(content.paragraphs)
              : undefined,
          references: content.references,
          options: content.options,
          groups: content.groups,
        };
      }),
    };
  }
}
