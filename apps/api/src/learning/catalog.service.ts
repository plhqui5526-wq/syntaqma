import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { RowDataPacket } from 'mysql2/promise';
import { DatabaseService } from '../database/database.service.js';
import { jsonValue } from './learning.contracts.js';
import type { Activity, Lesson } from './learning.contracts.js';
import type { LearningSpace } from './learning-space.js';
import { readingPages } from './lesson-flow.js';
import { ContentIdentifiers } from './content-identifiers.js';
import { mapProgressIdentity } from './content-identity.js';
import type { LessonProgressResponse } from './learning.contracts.js';

@Injectable()
export class CatalogService {
  constructor(
    private readonly database: DatabaseService,
    private readonly ids: ContentIdentifiers,
  ) {}

  async responseCatalog(
    accountId: string,
    space: LearningSpace,
    canonical: boolean,
  ) {
    const result = await this.catalog(accountId, space);
    if (canonical) return result;
    return {
      space,
      courses: result.courses.map(({ legacyId, ...course }) => ({
        ...course,
        id: legacyId,
        units: course.units.map((unit) => ({
          ...unit,
          writingTask: unit.writingTask
            ? (({ legacyId, ...task }) => ({ ...task, id: legacyId }))(
                unit.writingTask,
              )
            : null,
          lessons: unit.lessons.map(({ legacyId, ...lesson }) => ({
            ...lesson,
            id: legacyId,
          })),
        })),
      })),
    };
  }
  responseLesson(lesson: Lesson, canonical: boolean) {
    if (canonical) return lesson;
    const { identity, ...result } = lesson;
    return {
      ...result,
      id: identity!.lesson.legacyId,
      courseId: identity!.course.legacyId,
      contentVersion: identity!.legacyVersion,
      activities: lesson.activities.map((a) => ({
        ...a,
        id: identity!.activities.find((x) => x.id === a.id)!.legacyId,
      })),
    };
  }
  async responseProgress(
    id: string,
    state: LessonProgressResponse,
    canonical: boolean,
  ) {
    return canonical
      ? state
      : mapProgressIdentity(state, await this.ids.lesson(id), true);
  }
  async responseTask(
    accountId: string,
    id: string,
    space: LearningSpace,
    canonical: boolean,
  ) {
    const task = await this.writingTask(accountId, id, space);
    if (canonical) return task;
    const { legacyId, ...rest } = task;
    return {
      ...rest,
      id: legacyId,
      courseId: await this.ids.legacyId('course', task.courseId),
    };
  }

  async catalog(accountId: string, space: LearningSpace = 'study') {
    const [staffAssignments] = await this.database
      .getPool()
      .execute<RowDataPacket[]>(
        `SELECT p.maPhanCong FROM PhanCongVaiTro p
        JOIN VaiTro v ON v.maVaiTro = p.vaiTroId
        WHERE p.taiKhoanId = ? AND v.tenVaiTro IN ('QuanTriVien', 'GiaoVien', 'BienTapVien')
          AND p.trangThai = 'DangHieuLuc' AND p.ngayBatDau <= NOW(3)
          AND (p.ngayKetThuc IS NULL OR p.ngayKetThuc > NOW(3)) LIMIT 1`,
        [accountId],
      );
    const canLearnOutOfOrder = staffAssignments.length > 0;
    const [rows] = await this.database.getPool().execute<RowDataPacket[]>(
      `SELECT
      k.maKhoaHoc AS courseId, k.maCongKhai AS courseLegacyId, k.tenKhoaHoc AS courseTitle,
      h.maCongKhai AS unitId, h.tenHocPhan AS unitTitle, h.thuTu AS unitNumber,
      b.maBaiHoc AS lessonId, b.maCongKhai AS lessonLegacyId, b.soBaiHoc AS lessonNumber, b.tieuDe AS lessonTitle,
      b.thoiLuongDuKienPhut AS estimatedMinutes, b.trangThai AS lessonState, t.trangThai AS progressStatus,
      n.tieuDe AS textTitle, n.cacCau AS sentences, n.thongTinBoSung AS textNotes,
      d.maDeBai AS writingId, d.maCongKhai AS writingLegacyId, d.tieuDe AS writingTitle, w.trangThai AS writingStatus,
      d.deBai AS writingPrompt, d.huongDan AS writingInstructions, d.yeuCau AS requirements, d.soCauToiThieu AS minSentences, d.soCauToiDa AS maxSentences
      FROM KhoaHoc k JOIN PhienBanKhoaHoc p ON p.khoaHocId = k.maKhoaHoc
      JOIN HocPhan h ON h.phienBanKhoaHocId = p.maPhienBanKhoaHoc
      LEFT JOIN BaiHoc b ON b.hocPhanId = h.maHocPhan
      JOIN NguLieuHocPhan n ON n.hocPhanId = h.maHocPhan
      LEFT JOIN DeBaiViet d ON d.hocPhanId = h.maHocPhan AND d.hienThi = true
      LEFT JOIN HoSoBaiViet w ON w.deBaiId = d.maDeBai AND w.nguoiHocId = ?
      LEFT JOIN HanhTrinhHocTap j ON j.phienBanKhoaHocId = p.maPhienBanKhoaHoc AND j.taiKhoanId = ?
      LEFT JOIN TienDoBaiHoc t ON t.hanhTrinhId = j.maHanhTrinh AND t.baiHocId = b.maBaiHoc
      WHERE k.hienThi = true AND k.khongGian = ? AND p.trangThai = 'DaXuatBan'
        AND p.maPhienBanKhoaHoc = COALESCE(
          (SELECT j2.phienBanKhoaHocId FROM HanhTrinhHocTap j2 JOIN PhienBanKhoaHoc p2 ON p2.maPhienBanKhoaHoc = j2.phienBanKhoaHocId
            WHERE j2.taiKhoanId = ? AND p2.khoaHocId = k.maKhoaHoc AND p2.trangThai = 'DaXuatBan' ORDER BY j2.thoiDiemBatDau DESC, j2.maHanhTrinh DESC LIMIT 1),
          (SELECT p3.maPhienBanKhoaHoc FROM PhienBanKhoaHoc p3 WHERE p3.khoaHocId = k.maKhoaHoc AND p3.trangThai = 'DaXuatBan'
            ORDER BY p3.thoiDiemXuatBan DESC, p3.maPhienBanKhoaHoc DESC LIMIT 1))
      ORDER BY k.thuTu, h.thuTu, b.thuTu`,
      [accountId, accountId, space, accountId],
    );
    type Unit = {
      id: string;
      title: string;
      number: number;
      centralText: Lesson['centralText'];
      writingTask: {
        id: string;
        legacyId: string;
        title: string;
        access: 'locked' | 'available';
        status: string | null;
        prompt: string;
        instructions: string;
        requirements: string[];
        minSentences: number | null;
        maxSentences: number | null;
      } | null;
      lessons: {
        id: string;
        legacyId: string;
        number: string;
        title: string;
        estimatedMinutes: number;
        status: string;
        access: 'locked' | 'available' | 'completed';
      }[];
    };
    const [courseRows] = await this.database
      .getPool()
      .execute<RowDataPacket[]>(
        'SELECT maKhoaHoc AS id, maCongKhai AS legacyId, tenKhoaHoc AS title FROM KhoaHoc WHERE hienThi = true AND khongGian = ? ORDER BY thuTu, maCongKhai',
        [space],
      );
    const courses: {
      id: string;
      legacyId: string;
      title: string;
      availability: 'available' | 'coming-soon';
      units: Unit[];
    }[] = courseRows.map((course) => ({
      id: course.id,
      legacyId: course.legacyId,
      title: course.title,
      availability: 'coming-soon',
      units: [],
    }));
    const completedBefore = new Map<string, boolean>();
    const openUnits = new Set(
      rows
        .filter(
          (row) =>
            row.lessonState === 'SanSang' &&
            jsonValue<{ text: string }[]>(row.sentences).some((sentence) =>
              typeof sentence?.text === 'string' && sentence.text.trim(),
            ) &&
            (space === 'practice' || Boolean(row.writingPrompt?.trim())),
        )
        .map((row) => JSON.stringify([row.courseId, row.unitId])),
    );
    for (const row of rows) {
      let course = courses.find((item) => item.id === row.courseId);
      if (!course) {
        course = {
          id: row.courseId,
          legacyId: row.courseLegacyId,
          title: row.courseTitle,
          availability: 'coming-soon',
          units: [],
        };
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
                id: row.writingId,
                legacyId: row.writingLegacyId,
                title: row.writingTitle,
                access: 'locked',
                status: row.writingStatus,
                prompt: row.writingPrompt,
                instructions: row.writingInstructions ?? '',
                requirements: jsonValue(row.requirements),
                minSentences: row.minSentences,
                maxSentences: row.maxSentences,
              }
            : null,
          lessons: [],
        };
        course.units.push(unit);
      }
      const unitOpen = openUnits.has(JSON.stringify([row.courseId, row.unitId]));
      if (!unitOpen) unit.writingTask = null;
      if (!row.lessonId) continue;
      const ready = unitOpen && row.lessonState === 'SanSang';
      if (ready) course.availability = 'available';
      const completed = row.progressStatus === 'DaHoanThanh';
      const previousComplete = completedBefore.get(course.id) ?? true;
      unit.lessons.push({
        id: row.lessonId,
        legacyId: row.lessonLegacyId,
        number: row.lessonNumber,
        title: row.lessonTitle,
        estimatedMinutes: row.estimatedMinutes,
        access: !ready
          ? 'locked'
          : completed
            ? 'completed'
            : canLearnOutOfOrder || previousComplete
              ? 'available'
              : 'locked',
        status:
          row.progressStatus === 'DaHoanThanh'
            ? 'completed'
            : row.progressStatus
              ? 'started'
              : 'new',
      });
      completedBefore.set(course.id, previousComplete && ready && completed);
    }
    for (const course of courses) {
      for (const unit of course.units) {
        if (unit.writingTask)
          unit.writingTask.access =
            canLearnOutOfOrder ||
            (unit.lessons.length > 0 &&
              unit.lessons.every((lesson) => lesson.access === 'completed'))
              ? 'available'
              : 'locked';
      }
    }
    return {
      space,
      courses,
      identity: {
        format: 'pk' as const,
        courses: courses.map((c) => ({ id: c.id, legacyId: c.legacyId })),
      },
    };
  }

  async writingTask(
    accountId: string,
    id: string,
    space: LearningSpace = 'study',
  ) {
    id = (await this.ids.resolve('task', id)).id;
    const { courses } = await this.catalog(accountId, space);
    for (const course of courses) {
      for (const unit of course.units) {
        if (unit.writingTask?.id !== id) continue;
        if (unit.writingTask.access === 'locked')
          throw new ForbiddenException(
            'Hoàn thành các bài học trong Unit để mở nhiệm vụ viết.',
          );
        return {
          ...unit.writingTask,
          space,
          courseId: course.id,
          courseTitle: course.title,
          unitTitle: unit.title,
          unitNumber: unit.number,
          centralText: unit.centralText,
        };
      }
    }
    throw new NotFoundException('Không tìm thấy nhiệm vụ viết.');
  }

  async accessibleLesson(
    accountId: string,
    id: string,
    space: LearningSpace = 'study',
  ): Promise<Lesson> {
    id = (await this.ids.resolve('lesson', id)).id;
    const catalog = await this.catalog(accountId, space);
    const item = catalog.courses
      .flatMap((course) => course.units)
      .flatMap((unit) => unit.lessons)
      .find((lesson) => lesson.id === id);
    if (!item)
      throw new NotFoundException(
        'Không tìm thấy bài học trong khóa học hiện tại.',
      );
    if (item.access === 'locked')
      throw new ForbiddenException({
        code: 'LESSON_LOCKED',
        message:
          'Bài học chưa được mở. Hãy hoàn thành các bài trước trên lộ trình.',
      });
    return this.lesson(id);
  }

  async lesson(id: string): Promise<Lesson> {
    const identity = await this.ids.lesson(id);
    id = identity.lesson.id;
    const [rows] = await this.database.getPool().execute<RowDataPacket[]>(
      `SELECT b.*, h.maCongKhai AS unitPublicId,
      k.khongGian AS space, k.maKhoaHoc AS coursePublicId, k.tenKhoaHoc AS courseTitle, h.tenHocPhan AS unitTitle, h.thuTu AS unitNumber,
      n.tieuDe AS textTitle, n.cacCau AS sentences, n.thongTinBoSung AS textNotes
      FROM BaiHoc b JOIN HocPhan h ON h.maHocPhan = b.hocPhanId
      JOIN PhienBanKhoaHoc p ON p.maPhienBanKhoaHoc = h.phienBanKhoaHocId
      JOIN KhoaHoc k ON k.maKhoaHoc = p.khoaHocId JOIN NguLieuHocPhan n ON n.hocPhanId = h.maHocPhan
      WHERE b.maBaiHoc = ? AND b.trangThai = 'SanSang' AND k.hienThi = true AND p.trangThai = 'DaXuatBan'`,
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
        'SELECT maHoatDong, maCongKhai, tieuDe, noiDungCongKhai FROM HoatDongBaiHoc WHERE baiHocId = ? ORDER BY thuTu',
        [row.maBaiHoc],
      );
    return {
      id,
      unitId: row.unitPublicId,
      space: row.space,
      courseId: row.coursePublicId,
      number: row.soBaiHoc,
      courseTitle: row.courseTitle,
      unitTitle: row.unitTitle,
      unitNumber: row.unitNumber,
      title: row.tieuDe,
      contentVersion: id,
      identity,
      notes: row.moTa ?? '',
      centralText: {
        title: row.textTitle,
        sentences: jsonValue(row.sentences),
        notes: jsonValue(row.textNotes),
      },
      activities: activities.map((activity) => {
        const content = jsonValue<Activity>(activity.noiDungCongKhai);
        return {
          id: activity.maHoatDong,
          title: activity.tieuDe,
          kind: content.kind,
          prompt: content.prompt,
          paragraphs: content.paragraphs,
          markupVersion: content.markupVersion === 1 ? 1 as const : undefined,
          pages:
            content.kind === 'reading'
              ? readingPages(content.paragraphs, content.markupVersion)
              : undefined,
          references: content.references,
          options: content.options,
          groups: content.groups,
        };
      }),
    };
  }
}
