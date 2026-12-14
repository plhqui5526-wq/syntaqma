import {
  ConflictException,
  HttpException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { PoolConnection, RowDataPacket } from 'mysql2/promise';
import { DatabaseService } from '../database/database.service.js';
import { FeedbackService } from '../feedback/feedback.service.js';
import { jsonValue } from '../learning/learning.contracts.js';
import {
  aiInputHash,
  vietnamDay,
  type AiInput,
  type AiRequest,
  type AiTask,
} from './ai-contract.js';
import { aiModel, aiPromptVersion, aiSchemaVersion } from './ai-prompt.js';
import {
  AiProviderError,
  GroqFeedbackProvider,
} from './groq-feedback.provider.js';

const teacherDailyLimit = 10;
const submissionLimit = 2;
const systemDailyLimit = 20;
const tokensPerRun = 8000;
const systemDailyTokenLimit = 160000;

const quotaMessage = {
  submission: `Mỗi Giáo viên được tạo tối đa ${submissionLimit} gợi ý cho một lần nộp. Bạn vẫn có thể chấm thủ công.`,
  system_daily: 'Đã đạt giới hạn AI toàn hệ thống trong ngày. Bạn vẫn có thể chấm thủ công.',
  teacher_daily: 'Bạn đã hết lượt AI trong ngày. Bạn vẫn có thể chấm thủ công.',
  cooldown: 'AI đang bận hoặc cần chờ quota. Không gửi lại tự động.',
};

@Injectable()
export class AiFeedbackService {
  constructor(
    private readonly database: DatabaseService,
    private readonly feedback: FeedbackService,
    private readonly provider: GroqFeedbackProvider,
  ) {}

  // Lock order for AI operations: quota -> submission/assignment -> AI run.
  // No transaction remains open while waiting for the external provider.
  private async quota(c: PoolConnection) {
    const [[quota]] = await c.execute<RowDataPacket[]>(
      'SELECT * FROM HanMucGoiYAI WHERE maHanMuc=1 FOR UPDATE',
    );
    const [[clock]] = await c.query<RowDataPacket[]>(
      'SELECT UTC_TIMESTAMP(3) AS now',
    );
    const now = clock!.now as Date;
    await c.execute(
      "UPDATE LanGoiYAI SET trangThai='failed',maLoi='INTERRUPTED',thoiDiemKetThuc=? WHERE trangThai='processing' AND hetHanXuLy<=?",
      [now, now],
    );
    if (quota!.lanDangXuLy) {
      const [[active]] = await c.execute<RowDataPacket[]>(
        'SELECT trangThai FROM LanGoiYAI WHERE maLanGoi=?',
        [quota!.lanDangXuLy],
      );
      if (!active || active.trangThai !== 'processing') {
        await c.execute(
          'UPDATE HanMucGoiYAI SET lanDangXuLy=NULL WHERE maHanMuc=1',
        );
        quota!.lanDangXuLy = null;
      }
    }
    return { quota: quota!, now };
  }
  private async usage(
    c: PoolConnection,
    quota: RowDataPacket,
    now: Date,
    teacher: string,
    submission: string,
  ) {
    const { day, start } = vietnamDay(now);
    const daily = quota.ngayVietNam === day ? Number(quota.soLanNgay) : 0;
    const reservedTokens =
      quota.ngayVietNam === day ? Number(quota.tokenDuPhongNgay) : 0;
    const [[counts]] = await c.execute<RowDataPacket[]>(
      `SELECT COALESCE(SUM(j.baiNopId=?),0) AS submissionRuns,
        COALESCE(SUM(r.thoiDiemTao>=?),0) AS todayRuns FROM LanGoiYAI r
        JOIN CongViec j ON j.maCongViec=r.congViecId WHERE r.nguoiYeuCauId=?`,
      [submission, start, teacher],
    );
    const remaining = Math.max(0, teacherDailyLimit - Number(counts!.todayRuns));
    const nextAllowed = (quota.choPhepSau as Date | null)?.getTime();
    const retryAfterSeconds =
      quota.lanDangXuLy || (nextAllowed ?? 0) > now.getTime()
        ? Math.max(1, Math.ceil(((nextAllowed ?? now.getTime() + 60000) - now.getTime()) / 1000))
        : null;
    let blockReason: keyof typeof quotaMessage | null = null;
    if (Number(counts!.submissionRuns) >= submissionLimit) blockReason = 'submission';
    else if (daily >= systemDailyLimit || reservedTokens + tokensPerRun > systemDailyTokenLimit)
      blockReason = 'system_daily';
    else if (remaining === 0) blockReason = 'teacher_daily';
    else if (retryAfterSeconds !== null) blockReason = 'cooldown';

    const secondsUntilNextDay = Math.ceil((start.getTime() + 86400000 - now.getTime()) / 1000);
    return {
      day,
      daily,
      reservedTokens,
      retryAfterSeconds,
      availability: {
        limit: teacherDailyLimit,
        remaining,
        blockReason,
        refreshAfterSeconds:
          blockReason === 'cooldown' && retryAfterSeconds !== null
            ? Math.min(secondsUntilNextDay, retryAfterSeconds)
            : secondsUntilNextDay,
      },
    };
  }
  private input(row: RowDataPacket): AiInput {
    return {
      content: row.content as string,
      task: jsonValue<AiTask>(row.anhChupDeBai),
    };
  }
  private async historyStart(c: PoolConnection, jobId: string) {
    // Deadline extensions and completion increment the revision without
    // changing assignment ownership. Only handoffs start a new history scope.
    const [[row]] = await c.execute<RowDataPacket[]>(
      `SELECT COALESCE(MAX(CAST(duLieu->>'$.after.revision' AS UNSIGNED)),0) AS revision
       FROM NhatKyPhanCongCongViec
       WHERE congViecId=? AND hanhDong IN ('assign','reassign','unassign')`,
      [jobId],
    );
    return Number(row!.revision);
  }
  private present(
    run: RowDataPacket,
    row: RowDataPacket,
    assignment: RowDataPacket,
  ) {
    return {
      id: run.maLanGoi,
      submissionId: row.maBaiNop,
      status: run.trangThai,
      provider: run.nhaCungCap,
      model: run.model,
      promptVersion: run.phienBanPrompt,
      schemaVersion: run.phienBanCauTruc,
      createdAt: run.thoiDiemTao,
      finishedAt: run.thoiDiemKetThuc,
      errorCode: run.maLoi,
      feedback: run.trangThai === 'succeeded' ? jsonValue(run.ketQua) : null,
      usage: {
        input: run.tokenDauVao,
        output: run.tokenDauRa,
        total: run.tongToken,
      },
      canApply:
        run.trangThai === 'succeeded' &&
        row.trangThai !== 'DaDanhGia' &&
        run.phienBanPhanCong === assignment.phienBan,
      requiresTeacherReview: true,
    };
  }
  async list(teacher: string, submission: string) {
    return this.database.transaction(async (c) => {
      const { quota, now } = await this.quota(c);
      const { row, assignment } = await this.feedback.load(
        c,
        teacher,
        submission,
        true,
      );
      const [runs] = await c.execute<RowDataPacket[]>(
        `SELECT r.* FROM LanGoiYAI r JOIN CongViec j ON j.maCongViec=r.congViecId
         WHERE j.baiNopId=? AND r.congViecId=? AND r.nguoiYeuCauId=?
         AND r.phienBanPhanCong BETWEEN ? AND ? ORDER BY r.thoiDiemTao DESC,r.maLanGoi DESC`,
        [submission, assignment.maCongViec, teacher, await this.historyStart(c, assignment.maCongViec), assignment.phienBan],
      );
      return {
        enabled: this.provider.isEnabled(),
        suggestions: runs.map((run) => this.present(run, row, assignment)),
        quota: (await this.usage(c, quota, now, teacher, submission)).availability,
      };
    });
  }
  async get(teacher: string, submission: string, id: string) {
    return this.database.transaction(async (c) => {
      await this.quota(c);
      const { row, assignment } = await this.feedback.load(
        c,
        teacher,
        submission,
        true,
      );
      const [[run]] = await c.execute<RowDataPacket[]>(
        `SELECT r.* FROM LanGoiYAI r JOIN CongViec j ON j.maCongViec=r.congViecId
         WHERE r.maLanGoi=? AND j.baiNopId=? AND r.congViecId=? AND r.nguoiYeuCauId=?
         AND r.phienBanPhanCong BETWEEN ? AND ?`,
        [id, submission, assignment.maCongViec, teacher, await this.historyStart(c, assignment.maCongViec), assignment.phienBan],
      );
      if (!run) throw new NotFoundException('Không tìm thấy gợi ý AI của bạn.');
      return this.present(run, row, assignment);
    });
  }
  async create(teacher: string, submission: string, request: AiRequest) {
    const reserved = await this.database.transaction(async (c) => {
      const { quota, now } = await this.quota(c);
      const { row, assignment } = await this.feedback.load(
        c,
        teacher,
        submission,
        true,
      );
      const [[duplicate]] = await c.execute<RowDataPacket[]>(
        'SELECT r.*, j.baiNopId AS baiNopId FROM LanGoiYAI r JOIN CongViec j ON j.maCongViec=r.congViecId WHERE r.nguoiYeuCauId=? AND r.khoaYeuCau=?',
        [teacher, request.key],
      );
      if (duplicate) {
        if (
          duplicate.baiNopId !== submission ||
          duplicate.congViecId !== assignment.maCongViec ||
          Boolean(duplicate.taoLai) !== request.regenerate ||
          duplicate.phienBanPhanCong > assignment.phienBan ||
          duplicate.phienBanPhanCong < await this.historyStart(c, assignment.maCongViec)
        )
          throw new ConflictException(
            'Mã yêu cầu AI đã dùng cho thao tác khác.',
          );
        return { existing: this.present(duplicate, row, assignment) };
      }
      if (row.trangThai === 'DaDanhGia')
        throw new ConflictException(
          'Phản hồi đã công bố; không tạo gợi ý mới trên lần nộp này.',
        );
      const input = this.input(row),
        hash = aiInputHash(input);
      const [[cached]] = await c.execute<RowDataPacket[]>(
        'SELECT r.*, j.baiNopId AS baiNopId FROM LanGoiYAI r JOIN CongViec j ON j.maCongViec=r.congViecId WHERE j.baiNopId=? AND r.nguoiYeuCauId=? AND r.dauVaoHash=? AND r.phienBanPhanCong=? ORDER BY r.thoiDiemTao DESC,r.maLanGoi DESC LIMIT 1',
        [submission, teacher, hash, assignment.phienBan],
      );
      if (cached && !request.regenerate)
        return { existing: this.present(cached, row, assignment) };
      if (cached?.trangThai === 'processing')
        throw new ConflictException(
          'Một gợi ý đang được tạo. Không tạo lại hoặc gửi lại tự động.',
        );
      this.provider.assertConfigured();
      const { day, daily, reservedTokens, retryAfterSeconds, availability } =
        await this.usage(c, quota, now, teacher, submission);
      if (availability.blockReason) {
        const message = quotaMessage[availability.blockReason];
        throw new HttpException(
          availability.blockReason === 'cooldown'
            ? { message, retryAfterSeconds }
            : message,
          429,
        );
      }
      const id = randomUUID();
      await c.execute(
        `INSERT INTO LanGoiYAI (maLanGoi,baiNopId,nguoiYeuCauId,congViecId,phienBanPhanCong,khoaYeuCau,dauVaoHash,taoLai,nhaCungCap,model,phienBanPrompt,phienBanCauTruc,trangThai,thoiDiemTao,hetHanXuLy)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?, 'processing',?,?)`,
        [
          id,
          submission,
          teacher,
          assignment.maCongViec,
          assignment.phienBan,
          request.key,
          hash,
          request.regenerate,
          'groq',
          aiModel,
          aiPromptVersion,
          aiSchemaVersion,
          now,
          new Date(now.getTime() + 90000),
        ],
      );
      await c.execute(
        'UPDATE HanMucGoiYAI SET ngayVietNam=?,soLanNgay=?,tokenDuPhongNgay=?,lanDangXuLy=?,choPhepSau=? WHERE maHanMuc=1',
        [
          day,
          daily + 1,
          reservedTokens + tokensPerRun,
          id,
          new Date(now.getTime() + 60000),
        ],
      );
      return { id, input, assignmentVersion: assignment.phienBan as number };
    });
    if (reserved.existing) return reserved.existing;
    let result:
      Awaited<ReturnType<GroqFeedbackProvider['generate']>> | undefined;
    let failure: AiProviderError | undefined;
    try {
      result = await this.provider.generate(reserved.input!);
    } catch (error) {
      failure =
        error instanceof AiProviderError
          ? error
          : new AiProviderError('PROVIDER_UNAVAILABLE');
    }
    await this.database.transaction(async (c) => {
      const { now } = await this.quota(c);
      const [[run]] = await c.execute<RowDataPacket[]>(
        'SELECT * FROM LanGoiYAI WHERE maLanGoi=?',
        [reserved.id!],
      );
      if (!run || run.trangThai !== 'processing') return;
      let cancelled: string | null = null;
      try {
        const { row, assignment } = await this.feedback.load(
          c,
          teacher,
          submission,
          true,
        );
        if (row.trangThai === 'DaDanhGia') cancelled = 'ALREADY_PUBLISHED';
        else if (assignment.phienBan !== reserved.assignmentVersion)
          cancelled = 'ASSIGNMENT_CHANGED';
      } catch (error) {
        if (
          error instanceof HttpException &&
          [403, 404].includes(error.getStatus())
        )
          cancelled = 'ACCESS_CHANGED';
        else throw error;
      }
      const status = cancelled ? 'cancelled' : failure ? 'failed' : 'succeeded';
      await c.execute(
        'UPDATE LanGoiYAI SET trangThai=?,ketQua=?,maLoi=?,tokenDauVao=?,tokenDauRa=?,tongToken=?,thoiDiemKetThuc=? WHERE maLanGoi=?',
        [
          status,
          status === 'succeeded' ? JSON.stringify(result!.feedback) : null,
          cancelled ?? failure?.code ?? null,
          result?.usage.input ?? null,
          result?.usage.output ?? null,
          result?.usage.total ?? null,
          now,
          reserved.id!,
        ],
      );
      await c.execute(
        'UPDATE HanMucGoiYAI SET lanDangXuLy=NULL WHERE maHanMuc=1 AND lanDangXuLy=?',
        [reserved.id!],
      );
      if (failure?.retryAfterSeconds)
        await c.execute(
          'UPDATE HanMucGoiYAI SET choPhepSau=GREATEST(choPhepSau,?) WHERE maHanMuc=1',
          [new Date(now.getTime() + failure.retryAfterSeconds * 1000)],
        );
    });
    return this.get(teacher, submission, reserved.id!);
  }
}
