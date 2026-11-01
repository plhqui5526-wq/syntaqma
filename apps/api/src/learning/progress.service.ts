import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { PoolConnection, RowDataPacket } from 'mysql2/promise';
import { DatabaseService } from '../database/database.service.js';
import { CatalogService } from './catalog.service.js';
import { jsonValue } from './learning.contracts.js';
import type {
  Lesson,
  LessonProgress,
  ProgressInput,
} from './learning.contracts.js';
import { gradeAnswer } from './grading.js';

@Injectable()
export class ProgressService {
  constructor(
    private readonly database: DatabaseService,
    private readonly catalog: CatalogService,
  ) {}

  private initial(lesson: Lesson): LessonProgress {
    return {
      revision: 0,
      contentVersion: lesson.contentVersion,
      currentActivityId: lesson.activities[0].id,
      completedActivityIds: [],
      answers: {},
      completed: false,
    };
  }

  private async lockProgress(
    connection: PoolConnection,
    accountId: string,
    lesson: Lesson,
  ) {
    const [[record]] = await connection.execute<RowDataPacket[]>(
      `SELECT b.maBaiHoc, h.phienBanKhoaHocId
      FROM BaiHoc b JOIN HocPhan h ON h.maHocPhan = b.hocPhanId WHERE b.maCongKhai = ?`,
      [lesson.id],
    );
    if (!record) throw new NotFoundException('Không tìm thấy bài học.');
    await connection.execute(
      `INSERT INTO HanhTrinhHocTap (maHanhTrinh, taiKhoanId, phienBanKhoaHocId)
      VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE maHanhTrinh = maHanhTrinh`,
      [randomUUID(), accountId, record.phienBanKhoaHocId],
    );
    const [[journey]] = await connection.execute<RowDataPacket[]>(
      'SELECT maHanhTrinh FROM HanhTrinhHocTap WHERE taiKhoanId = ? AND phienBanKhoaHocId = ? FOR UPDATE',
      [accountId, record.phienBanKhoaHocId],
    );
    await connection.execute(
      `INSERT INTO TienDoBaiHoc (maTienDoBaiHoc, hanhTrinhId, baiHocId, phienBanNoiDung, duLieuPhien, thoiDiemCapNhat)
      VALUES (?, ?, ?, ?, ?, NOW(3)) ON DUPLICATE KEY UPDATE maTienDoBaiHoc = maTienDoBaiHoc`,
      [
        randomUUID(),
        journey.maHanhTrinh,
        record.maBaiHoc,
        lesson.contentVersion,
        JSON.stringify(this.initial(lesson)),
      ],
    );
    const [[progress]] = await connection.execute<RowDataPacket[]>(
      'SELECT * FROM TienDoBaiHoc WHERE hanhTrinhId = ? AND baiHocId = ? FOR UPDATE',
      [journey.maHanhTrinh, record.maBaiHoc],
    );
    if (progress.phienBanNoiDung !== lesson.contentVersion)
      throw new ConflictException(
        'Phiên bản nội dung đã khác tiến độ đang lưu.',
      );
    return {
      row: progress,
      state: jsonValue<LessonProgress>(progress.duLieuPhien),
      journeyId: journey.maHanhTrinh as string,
    };
  }

  async open(accountId: string, lessonId: string) {
    const lesson = await this.catalog.lesson(lessonId);
    return this.database.transaction(
      async (connection) =>
        (await this.lockProgress(connection, accountId, lesson)).state,
    );
  }

  async save(accountId: string, lessonId: string, input: ProgressInput) {
    const lesson = await this.catalog.lesson(lessonId);
    const activity = lesson.activities.find(
      (item) => item.id === input.activityId,
    );
    if (!activity)
      throw new BadRequestException('Hoạt động không thuộc bài học.');
    return this.database.transaction(async (connection) => {
      const { row, state, journeyId } = await this.lockProgress(
        connection,
        accountId,
        lesson,
      );
      const [[storedActivity]] = await connection.execute<RowDataPacket[]>(
        'SELECT maHoatDong FROM HoatDongBaiHoc WHERE baiHocId = ? AND maCongKhai = ?',
        [row.baiHocId, activity.id],
      );
      const activityId = storedActivity.maHoatDong as string;
      const [previous] = await connection.execute<RowDataPacket[]>(
        'SELECT cauTraLoi FROM LanTraLoiHoatDong WHERE tienDoBaiHocId = ? AND hoatDongId = ? AND mucCham = ? AND khoaLanGui = ?',
        [row.maTienDoBaiHoc, activityId, input.action, input.requestId],
      );
      const submitted = {
        action: input.action,
        value: input.value ?? null,
        revision: input.revision,
      };
      if (previous[0]) {
        const saved = jsonValue<typeof submitted>(previous[0].cauTraLoi);
        if (
          saved.action !== submitted.action ||
          saved.revision !== submitted.revision ||
          JSON.stringify(saved.value) !== JSON.stringify(submitted.value)
        )
          throw new ConflictException(
            'Mã lần gửi đã được dùng với nội dung khác.',
          );
        return state;
      }
      if (input.revision !== state.revision)
        throw new ConflictException({
          message:
            'Tiến độ đã thay đổi ở tab khác. Hãy tải lại tiến độ trước khi lưu; câu trả lời đang nhập vẫn được giữ.',
          code: 'STALE_PROGRESS',
        });
      let correct: boolean | null = null;
      if (input.action === 'read') {
        if (activity.kind !== 'reading')
          throw new BadRequestException('Câu hỏi cần được trả lời.');
        if (!state.completedActivityIds.includes(activity.id))
          state.completedActivityIds.push(activity.id);
      } else if (input.action === 'answer') {
        if (activity.kind === 'reading')
          throw new BadRequestException('Hoạt động đọc không có đáp án chấm.');
        if (state.answers[activity.id]?.correct)
          throw new ConflictException('Câu hỏi này đã được trả lời đúng.');
        const [[policy]] = await connection.execute<RowDataPacket[]>(
          'SELECT dapAn FROM ChinhSachChamDiemHoatDong WHERE hoatDongId = ?',
          [activityId],
        );
        if (!policy)
          throw new BadRequestException('Câu hỏi chưa được chuẩn bị đáp án.');
        const answer = jsonValue<{ accepted: string[] }>(policy.dapAn);
        correct = gradeAnswer(activity, input.value, answer.accepted);
        state.answers[activity.id] = {
          value: input.value!,
          correct,
          attempts: (state.answers[activity.id]?.attempts ?? 0) + 1,
        };
        if (correct && !state.completedActivityIds.includes(activity.id))
          state.completedActivityIds.push(activity.id);
      }
      state.currentActivityId = activity.id;
      state.completed = lesson.activities.every((item) =>
        state.completedActivityIds.includes(item.id),
      );
      state.revision++;
      const [[attempt]] = await connection.execute<RowDataPacket[]>(
        'SELECT COALESCE(MAX(soLanThu), 0) + 1 AS nextAttempt FROM LanTraLoiHoatDong WHERE tienDoBaiHocId = ? AND hoatDongId = ? AND mucCham = ?',
        [row.maTienDoBaiHoc, activityId, input.action],
      );
      await connection.execute(
        `INSERT INTO LanTraLoiHoatDong (maLanTraLoi, tienDoBaiHocId, hoatDongId, mucCham, khoaLanGui, soLanThu, cauTraLoi, ketQua)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          randomUUID(),
          row.maTienDoBaiHoc,
          activityId,
          input.action,
          input.requestId,
          attempt.nextAttempt,
          JSON.stringify(submitted),
          correct === null ? null : correct ? 'Dung' : 'Sai',
        ],
      );
      const questions = lesson.activities.filter(
        (item) => item.kind !== 'reading',
      );
      const result = {
        totalQuestions: questions.length,
        correctQuestions: Object.values(state.answers).filter(
          (answer) => answer.correct,
        ).length,
      };
      await connection.execute(
        `UPDATE TienDoBaiHoc SET hoatDongHienTaiId = ?, duLieuPhien = ?, phienBanChinhSua = ?, trangThai = ?,
        ketQuaThongThao = ?, thoiDiemCapNhat = NOW(3), thoiDiemHoanThanh = IF(?, COALESCE(thoiDiemHoanThanh, NOW(3)), NULL)
        WHERE maTienDoBaiHoc = ?`,
        [
          activityId,
          JSON.stringify(state),
          state.revision,
          state.completed ? 'DaHoanThanh' : 'DangHoc',
          JSON.stringify(result),
          state.completed,
          row.maTienDoBaiHoc,
        ],
      );
      await connection.execute(
        `UPDATE HanhTrinhHocTap SET thoiDiemHoatDongGanNhat = NOW(3) WHERE maHanhTrinh = ?`,
        [journeyId],
      );
      // A completed lesson does not complete the course's separate writing tasks.
      return state;
    });
  }
}
