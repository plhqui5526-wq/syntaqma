import { mapProgressIdentity, mapActivityId } from './content-identity.js';
import { recordLearningActivity } from './learning-activity.js';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { OnModuleInit } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { PoolConnection, RowDataPacket } from 'mysql2/promise';
import { DatabaseService } from '../database/database.service.js';
import { CatalogService } from './catalog.service.js';
import { answerExplanation, jsonValue } from './learning.contracts.js';
import type {
  HeartStatus,
  Lesson,
  LessonProgress,
  LessonProgressResponse,
  ProgressInput,
} from './learning.contracts.js';
import type { LearningSpace } from './learning-space.js';
import { gradeAnswer } from './grading.js';
import { recoverHearts, spendHeart } from './hearts.js';
import {
  restoreFlow,
  firstPending,
  requireCurrentTurn,
  markRead,
  revealReadingBlock,
  requirePageRevealed,
  deferQuestion,
  continueFlow,
} from './lesson-flow.js';

@Injectable()
export class ProgressService implements OnModuleInit {
  private readonly heartsEnabled = process.env.LEARNING_HEARTS_ENABLED === 'true';

  constructor(
    private readonly database: DatabaseService,
    private readonly catalog: CatalogService,
  ) {}

  async onModuleInit() {
    if (this.heartsEnabled) {
      await this.database.getPool().query('SELECT taiKhoanId, soHeart, hoiTiepLuc FROM TrangThaiTraiTim LIMIT 0');
    }
  }

  async hearts(accountId: string, connection?: PoolConnection): Promise<HeartStatus | undefined> {
    if (!this.heartsEnabled) return;
    const [[stored]] = await (connection ?? this.database.getPool())
      .execute<(RowDataPacket & { soHeart: number; hoiTiepLuc: Date | null })[]>(
        'SELECT soHeart, hoiTiepLuc FROM TrangThaiTraiTim WHERE taiKhoanId = ?',
        [accountId],
      );
    return recoverHearts(stored);
  }

  private async lockAccount(
    connection: PoolConnection,
    accountId: string,
    answering: boolean,
  ) {
    if (!this.heartsEnabled) return;
    // Lock the existing parent row first, so a missing heart row needs no gap lock.
    await connection.execute(
      'SELECT maTaiKhoan FROM TaiKhoan WHERE maTaiKhoan = ? ' + (answering ? 'FOR UPDATE' : 'FOR SHARE'),
      [accountId],
    );
  }

  private async response(
    connection: PoolConnection,
    lesson: Lesson,
    state: LessonProgress,
    hearts?: HeartStatus,
  ): Promise<LessonProgressResponse> {
    return { ...(await this.withAnswerFeedback(connection, lesson, state)), ...(hearts && { hearts }) };
  }

  private normalize(state: LessonProgress, lesson: Lesson): LessonProgress {
    try {
      return mapProgressIdentity(state, lesson.identity!);
    } catch {
      throw new ConflictException({
        code: 'PROGRESS_ID_MAPPING_REQUIRED',
        message:
          'Tiến độ chứa mã hoặc phiên bản chưa ánh xạ được. Dữ liệu gốc được giữ nguyên.',
      });
    }
  }

  private async lockProgress(
    connection: PoolConnection,
    accountId: string,
    lesson: Lesson,
  ) {
    const [[record]] = await connection.execute<RowDataPacket[]>(
      `SELECT b.maBaiHoc, h.phienBanKhoaHocId
      FROM BaiHoc b JOIN HocPhan h ON h.maHocPhan = b.hocPhanId WHERE b.maBaiHoc = ?`,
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
        lesson.identity!.legacyVersion,
        JSON.stringify(restoreFlow(lesson, {})),
      ],
    );
    const [[progress]] = await connection.execute<RowDataPacket[]>(
      'SELECT * FROM TienDoBaiHoc WHERE hanhTrinhId = ? AND baiHocId = ? FOR UPDATE',
      [journey.maHanhTrinh, record.maBaiHoc],
    );
    if (progress.phienBanNoiDung !== lesson.identity!.legacyVersion)
      throw new ConflictException(
        'Phiên bản nội dung đã khác tiến độ đang lưu.',
      );
    return {
      row: progress,
      state: restoreFlow(
        lesson,
        this.normalize(jsonValue<LessonProgress>(progress.duLieuPhien), lesson),
      ),
      journeyId: journey.maHanhTrinh as string,
    };
  }

  // Phản hồi của lượt chấm chỉ có trong response, không lưu cùng tiến độ.
  private async withAnswerFeedback(
    connection: PoolConnection,
    lesson: Lesson,
    state: LessonProgress,
  ): Promise<LessonProgress> {
    const activity = lesson.activities.find((item) => item.id === state.currentActivityId);
    const answer = activity && state.answers[activity.id];
    if (!activity || !answer || !state.awaitingContinue) return state;

    const [[policy]] = await connection.execute<RowDataPacket[]>(
      'SELECT dapAn,phanHoi FROM ChinhSachChamDiemHoatDong WHERE hoatDongId = ?',
      [activity.id],
    );
    if (!policy) return state;
    const explanation = answerExplanation(policy.phanHoi);
    if (answer.correct && !explanation) return state;
    const { accepted } = jsonValue<{ accepted: string[] }>(policy.dapAn);
    let acceptedAnswers = answer.correct ? undefined : accepted;
    if (acceptedAnswers && activity.kind === 'choice') {
      acceptedAnswers = accepted.map((id) =>
        activity.options?.find((option) => option.id === id)?.text ?? id,
      );
    } else if (acceptedAnswers && activity.kind === 'order') {
      acceptedAnswers = [
        accepted.map((id) =>
          activity.groups?.find((group) => group.id === id)?.text ?? id,
        ).join(' → '),
      ];
    }
    return {
      ...state,
      answers: {
        ...state.answers,
        [activity.id]: {
          ...answer,
          ...(acceptedAnswers ? { acceptedAnswers } : {}),
          ...(explanation ? { explanation } : {}),
        },
      },
    };
  }

  async open(
    accountId: string,
    lessonId: string,
    space: LearningSpace = 'study',
  ) {
    const lesson = await this.catalog.accessibleLesson(
      accountId,
      lessonId,
      space,
    );
    return this.database.transaction(async (connection) => {
      await this.lockAccount(connection, accountId, false);
      const progress = await this.lockProgress(connection, accountId, lesson);
      await recordLearningActivity(connection, accountId, space, 'lesson');
      return this.response(connection, lesson, progress.state, await this.hearts(accountId, connection));
    });
  }

  async save(
    accountId: string,
    lessonId: string,
    input: ProgressInput,
    space: LearningSpace = 'study',
  ) {
    const lesson = await this.catalog.accessibleLesson(
      accountId,
      lessonId,
      space,
    );
    try {
      input = {
        ...input,
        activityId: mapActivityId(
          input.activityId,
          lesson.identity!.activities,
        ),
      };
    } catch {
      throw new BadRequestException(
        'Hoạt động không có ánh xạ duy nhất trong bài học.',
      );
    }
    const activity = lesson.activities.find(
      (item) => item.id === input.activityId,
    );
    if (!activity)
      throw new BadRequestException('Hoạt động không thuộc bài học.');
    return this.database.transaction(async (connection) => {
      await this.lockAccount(connection, accountId, input.action === 'answer');
      const { row, state, journeyId } = await this.lockProgress(
        connection,
        accountId,
        lesson,
      );
      const [[storedActivity]] = await connection.execute<RowDataPacket[]>(
        'SELECT maHoatDong FROM HoatDongBaiHoc WHERE baiHocId = ? AND maHoatDong = ?',
        [row.baiHocId, activity.id],
      );
      const activityId = storedActivity.maHoatDong as string;
      const revealing = input.action === 'reading-reveal';
      const [previous] = revealing ? [[]] : await connection.execute<RowDataPacket[]>(
        'SELECT cauTraLoi FROM LanTraLoiHoatDong WHERE tienDoBaiHocId = ? AND hoatDongId = ? AND mucCham = ? AND khoaLanGui = ?',
        [row.maTienDoBaiHoc, activityId, input.action, input.requestId],
      );
      const submitted = {
        action: input.action,
        value: input.value ?? null,
        revision: input.revision,
        readingPart: input.readingPart ?? null,
      };
      if (previous[0]) {
        const saved = jsonValue<typeof submitted>(previous[0].cauTraLoi);
        if (
          saved.action !== submitted.action ||
          saved.revision !== submitted.revision ||
          (saved.readingPart ?? null) !== submitted.readingPart ||
          JSON.stringify(saved.value) !== JSON.stringify(submitted.value)
        )
          throw new ConflictException(
            'Mã lần gửi đã được dùng với nội dung khác.',
          );
        return this.response(connection, lesson, state, await this.hearts(accountId, connection));
      }
      if (input.revision !== state.revision)
        throw new ConflictException({
          message:
            'Tiến độ đã thay đổi ở tab khác. Hãy tải lại tiến độ trước khi lưu; câu trả lời đang nhập vẫn được giữ.',
          code: 'STALE_PROGRESS',
        });
      let correct: boolean | null = null;
      let hearts: HeartStatus | undefined;
      if (revealing) {
        revealReadingBlock(state, activity);
      } else if (input.action === 'read') {
        requireCurrentTurn(state, activity);
        markRead(state, activity);
        state.awaitingContinue = true;
      } else if (input.action === 'answer') {
        requireCurrentTurn(state, activity);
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
        hearts = await this.hearts(accountId, connection);
        if (hearts?.remaining === 0) {
          throw new ConflictException({
            code: 'HEARTS_EMPTY',
            message: 'Bạn có thể trả lời tiếp khi hồi một trái tim.',
            details: hearts,
          });
        }
        const answer = jsonValue<{ accepted: string[] }>(policy.dapAn);
        correct = gradeAnswer(activity, input.value, answer.accepted);
        if (!correct && hearts) {
          const spent = spendHeart(hearts);
          const recovery = new Date(spent.nextRecoveryAt);
          await connection.execute(
            'INSERT INTO TrangThaiTraiTim (taiKhoanId, soHeart, hoiTiepLuc) VALUES (?, ?, ?) ' +
              'ON DUPLICATE KEY UPDATE soHeart = ?, hoiTiepLuc = ?',
            [accountId, spent.remaining, recovery, spent.remaining, recovery],
          );
          hearts = spent;
        }
        state.answers[activity.id] = {
          value: input.value!,
          correct,
          attempts: (state.answers[activity.id]?.attempts ?? 0) + 1,
        };
        if (correct && !state.completedActivityIds.includes(activity.id))
          state.completedActivityIds.push(activity.id);
        if (!correct) deferQuestion(state, activity.id);
        state.awaitingContinue = true;
      } else if (input.action === 'continue') {
        continueFlow(state, activity);
      } else if (input.action === 'reading-part') {
        if (
          state.currentActivityId !== activity.id ||
          activity.kind !== 'reading' ||
          state.awaitingContinue
        )
          throw new BadRequestException('Không thể đổi phần đọc ở vị trí này.');
        const position = state.readingPositions[activity.id] ?? 0;
        if (
          input.readingPart === undefined ||
          Math.abs(input.readingPart - position) !== 1 ||
          input.readingPart < 0 ||
          input.readingPart >= (activity.pages?.length ?? 1)
        )
          throw new BadRequestException('Vị trí phần đọc chưa hợp lệ.');
        if (input.readingPart > position) requirePageRevealed(state, activity);
        state.readingPositions[activity.id] = input.readingPart;
      } else if (input.action === 'back') {
        if (state.currentActivityId !== activity.id || state.awaitingContinue)
          throw new BadRequestException(
            'Hãy hoàn tất lượt hiện tại trước khi quay lại.',
          );
        const previousId = state.navigationHistory.pop();
        if (previousId) state.currentActivityId = previousId;
      } else if (input.action === 'visit') {
        if (
          !state.completedActivityIds.includes(activity.id) &&
          firstPending(state) !== activity.id
        )
          throw new BadRequestException('Hoạt động chưa đến lượt thực hiện.');
        if (state.awaitingContinue)
          throw new BadRequestException(
            'Hãy hoàn tất lượt hiện tại trước khi chuyển hoạt động.',
          );
        state.currentActivityId = activity.id;
      }
      state.completed = lesson.activities.every((item) =>
        state.completedActivityIds.includes(item.id),
      );
      state.revision++;
      if (!revealing) {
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
      }
      const questions = lesson.activities.filter(
        (item) => item.kind !== 'reading',
      );
      const result = {
        totalQuestions: questions.length,
        correctQuestions: Object.values(state.answers).filter(
          (answer) => answer.correct,
        ).length,
      };
      const [[cursor]] = await connection.execute<RowDataPacket[]>(
        'SELECT maHoatDong FROM HoatDongBaiHoc WHERE baiHocId = ? AND maHoatDong = ?',
        [row.baiHocId, state.currentActivityId],
      );
      await connection.execute(
        `UPDATE TienDoBaiHoc SET hoatDongHienTaiId = ?, duLieuPhien = ?, phienBanChinhSua = ?, trangThai = ?,
        ketQuaThongThao = ?, thoiDiemCapNhat = NOW(3), thoiDiemHoanThanh = IF(?, COALESCE(thoiDiemHoanThanh, NOW(3)), NULL)
        WHERE maTienDoBaiHoc = ?`,
        [
          cursor.maHoatDong,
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
      await recordLearningActivity(connection, accountId, space, 'lesson');
      // A completed lesson does not complete the course's separate writing tasks.
      return this.response(connection, lesson, state, hearts ?? await this.hearts(accountId, connection));
    });
  }
}
