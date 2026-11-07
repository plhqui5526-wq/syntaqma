import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { requireAssigned, finishJob } from '../assignments/job-flow.js';
import { randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import type { PoolConnection, RowDataPacket } from 'mysql2/promise';
import { DatabaseService } from '../database/database.service.js';
import { jsonValue } from '../learning/learning.contracts.js';
import type { Feedback } from './feedback.validation.js';
import { aiInputHash, type AiTask } from '../ai-feedback/ai-contract.js';

@Injectable()
export class FeedbackService {
  constructor(private readonly database: DatabaseService) {}
  async list(teacher: string) {
    const [rows] = await this.database.getPool().execute<RowDataPacket[]>(
      `SELECT n.maBaiNop AS id, JSON_UNQUOTE(JSON_EXTRACT(h.anhChupDeBai,'$.title')) AS title,
      u.tenHienThi AS learner, n.soLanNop AS attempt, n.trangThai AS status, n.thoiDiemNop AS submittedAt,j.hanXuLy AS dueAt,j.thoiDiemGiao AS assignedAt,j.khongGian AS space
      FROM BaiNopViet n JOIN HoSoBaiViet h ON h.maHoSoBaiViet=n.hoSoBaiVietId
      JOIN CongViec j ON j.baiNopId=n.maBaiNop
      JOIN HoSoNguoiDung u ON u.taiKhoanId=h.nguoiHocId LEFT JOIN DanhGiaBaiViet d ON d.baiNopVietId=n.maBaiNop AND d.nguoiDanhGiaId=j.nguoiPhuTrachId
      WHERE h.nguoiHocId<>? AND j.nguoiPhuTrachId=?
      ORDER BY n.trangThai='DaDanhGia', n.thoiDiemNop, n.maBaiNop LIMIT 100`,
      [teacher, teacher],
    );
    return { submissions: rows };
  }
  // Shared only inside short server transactions; still checks ownership/assignment.
  async load(c: PoolConnection, teacher: string, id: string, lock = false) {
    const [rows] = await c.execute<RowDataPacket[]>(
      `SELECT n.*, h.nguoiHocId, h.anhChupDeBai, p.noiDung AS content, p.danY AS outline
      FROM BaiNopViet n JOIN HoSoBaiViet h ON h.maHoSoBaiViet=n.hoSoBaiVietId
      JOIN PhienBanBaiViet p ON p.maPhienBan=n.phienBanBaiVietId WHERE n.maBaiNop=?${lock ? ' FOR UPDATE' : ''}`,
      [id],
    );
    const row = rows[0];
    if (!row) throw new NotFoundException('Không tìm thấy bài nộp.');
    if (row.nguoiHocId === teacher)
      throw new ForbiddenException('Không thể đánh giá bài của chính mình.');
    const assignment = await requireAssigned(c, 'writing', id, teacher);
    const [reviews] = await c.execute<RowDataPacket[]>(
      'SELECT * FROM DanhGiaBaiViet WHERE baiNopVietId=? AND nguoiDanhGiaId=?',
      [id, teacher],
    );
    const review = reviews[0];
    if (review && review.nguoiDanhGiaId !== teacher)
      throw new ForbiddenException(
        'Một giáo viên khác đang phụ trách bài này.',
      );
    return { row, review, assignment };
  }
  async get(teacher: string, id: string) {
    return this.database.transaction(async (c) => {
      const { row, review } = await this.load(c, teacher, id);
      return this.present(row, review);
    });
  }
  private present(row: RowDataPacket, review?: RowDataPacket) {
    return {
      id: row.maBaiNop,
      content: row.content,
      outline: row.outline ?? '',
      task: jsonValue(row.anhChupDeBai),
      attempt: row.soLanNop,
      review: review
        ? {
            revision: review.phienBanChinhSua,
            status: review.trangThai,
            conclusion: review.ketLuan,
            feedback: jsonValue(review.noiDungPhanHoi),
            aiRunId: review.goiYAIId ?? null,
          }
        : null,
    };
  }
  async save(
    teacher: string,
    id: string,
    input: {
      revision: number;
      key: string;
      feedback: Feedback;
      aiRunId?: string | null;
    },
  ) {
    return this.database.transaction(async (c) => {
      const { row, review, assignment } = await this.load(c, teacher, id, true);
      const serialized = JSON.stringify(input.feedback);
      const aiRunId =
        input.aiRunId === undefined
          ? (review?.goiYAIId ?? null)
          : input.aiRunId;
      if (review?.khoaLanLuu === input.key) {
        if (
          review.phienBanChinhSua === input.revision + 1 &&
          isDeepStrictEqual(jsonValue(review.noiDungPhanHoi), input.feedback) &&
          (review.goiYAIId ?? null) === aiRunId
        )
          return this.present(row, review);
        throw new ConflictException('Mã lưu đã được dùng cho nội dung khác.');
      }
      if (row.trangThai === 'DaDanhGia')
        throw new ConflictException('Phản hồi đã công bố, không thể sửa.');
      if ((review?.phienBanChinhSua ?? 0) !== input.revision)
        throw new ConflictException(
          'Phản hồi đã thay đổi ở tab khác. Nội dung đang nhập vẫn được giữ.',
        );
      // Only a deliberate adoption supplies this field. Later manual edits preserve
      // provenance without requiring an old AI run to match a changed assignment.
      if (input.aiRunId) {
        const [[source]] = await c.execute<RowDataPacket[]>(
          "SELECT * FROM LanGoiYAI WHERE maLanGoi=? AND baiNopId=? AND nguoiYeuCauId=? AND trangThai='succeeded'",
          [input.aiRunId, id, teacher],
        );
        if (
          !source ||
          source.phienBanPhanCong !== assignment.phienBan ||
          source.dauVaoHash !==
            aiInputHash({
              content: row.content,
              task: jsonValue<AiTask>(row.anhChupDeBai),
            })
        )
          throw new BadRequestException(
            'Gợi ý AI không thuộc bài nộp, phân công hoặc phiên bản hiện tại của bạn.',
          );
      }
      const task = jsonValue<{
        rubric: null | {
          criteria: { id: string; levels: { score: number }[] }[];
        };
      }>(row.anhChupDeBai);
      const ids = new Set<string>();
      for (const item of input.feedback.criteria) {
        const criterion = task.rubric?.criteria.find(
          (x) => x.id === item.criterionId,
        );
        if (
          ids.has(item.criterionId) ||
          !criterion?.levels.some((x) => x.score === item.score)
        )
          throw new BadRequestException(
            'Mức đánh giá không thuộc bộ tiêu chí của bài nộp.',
          );
        ids.add(item.criterionId);
      }
      for (const item of input.feedback.inline)
        if (
          row.content.slice(item.start, item.end) !== item.quote ||
          item.end > row.content.length
        )
          throw new BadRequestException('Đoạn nhận xét không khớp bài đã nộp.');
      if (review)
        await c.execute(
          `UPDATE DanhGiaBaiViet SET noiDungPhanHoi=?,khoaLanLuu=?,goiYAIId=?,phienBanChinhSua=phienBanChinhSua+1,thoiDiemCapNhat=NOW(3) WHERE maDanhGia=?`,
          [serialized, input.key, aiRunId, review.maDanhGia],
        );
      else
        await c.execute(
          `INSERT INTO DanhGiaBaiViet (maDanhGia,baiNopVietId,nguoiDanhGiaId,noiDungPhanHoi,khoaLanLuu,goiYAIId,thoiDiemCapNhat) VALUES (?,?,?,?,?,?,NOW(3))`,
          [randomUUID(), id, teacher, serialized, input.key, aiRunId],
        );
      await c.execute(
        "UPDATE BaiNopViet SET trangThai='DangDanhGia' WHERE maBaiNop=?",
        [id],
      );
      const next = await this.load(c, teacher, id);
      return this.present(next.row, next.review);
    });
  }
  async publish(
    teacher: string,
    id: string,
    revision: number,
    conclusion: 'revise' | 'complete',
  ) {
    await this.database.transaction(async (c) => {
      const { row, review } = await this.load(c, teacher, id, true);
      if (!review)
        throw new BadRequestException('Lưu nháp phản hồi trước khi công bố.');
      if (review.trangThai === 'DaCongBo') {
        if (
          review.ketLuan === conclusion &&
          review.phienBanChinhSua === revision + 1
        )
          return;
        throw new ConflictException('Phản hồi đã công bố.');
      }
      if (review.phienBanChinhSua !== revision)
        throw new ConflictException('Phản hồi đã thay đổi, hãy mở lại.');
      const feedback = jsonValue<Feedback>(review.noiDungPhanHoi);
      const task = jsonValue<{ rubric: null | { criteria: { id: string }[] } }>(
        row.anhChupDeBai,
      );
      if (
        !feedback.overall.trim() ||
        (conclusion === 'revise' && !feedback.priorities.trim())
      )
        throw new BadRequestException(
          'Cần nhận xét tổng quan; yêu cầu sửa cần nêu ưu tiên chỉnh sửa.',
        );
      if (
        task.rubric?.criteria.some(
          (x) => !feedback.criteria.some((y) => y.criterionId === x.id),
        )
      )
        throw new BadRequestException(
          'Hãy đánh giá đủ các tiêu chí trước khi công bố.',
        );
      await c.execute(
        "UPDATE DanhGiaBaiViet SET trangThai='DaCongBo',ketLuan=?,phienBanChinhSua=phienBanChinhSua+1,thoiDiemCongBo=NOW(3),thoiDiemCapNhat=NOW(3) WHERE maDanhGia=?",
        [conclusion, review.maDanhGia],
      );
      await c.execute(
        "UPDATE BaiNopViet SET trangThai='DaDanhGia' WHERE maBaiNop=?",
        [id],
      );
      await finishJob(c, 'writing', id, teacher, 'completed');
      await c.execute(
        'UPDATE HoSoBaiViet SET trangThai=?,phienBanChinhSua=phienBanChinhSua+1,thoiDiemCapNhat=NOW(3) WHERE maHoSoBaiViet=?',
        [
          conclusion === 'revise' ? 'CanChinhSua' : 'HoanThanh',
          row.hoSoBaiVietId,
        ],
      );
    });
    return this.get(teacher, id);
  }
}
