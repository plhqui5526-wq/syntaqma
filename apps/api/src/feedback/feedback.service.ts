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
import type { Feedback, FeedbackDraft } from './feedback.validation.js';
import { aiInputHash, type AiTask } from '../ai-feedback/ai-contract.js';
import { readFeedback } from './feedback-content.js';

type FrozenLevel = { id?: string; score: number; label: string; description: string };
type FrozenTask = {
  rubric: null | {
    id: string;
    criteria: { id: string; levels: FrozenLevel[] }[];
  };
};

function orderedFeedback(feedback: Feedback): Feedback {
  return {
    ...feedback,
    criteria: [...feedback.criteria].sort((a, b) => a.criterionId.localeCompare(b.criterionId)),
  };
}

function matchesFrozenLevel(frozen: FrozenLevel, candidate: FrozenLevel) {
  return frozen.score === candidate.score &&
    (frozen.id ? frozen.id === candidate.id
      : frozen.label === candidate.label && frozen.description === candidate.description);
}

@Injectable()
export class FeedbackService {
  constructor(private readonly database: DatabaseService) {}
  async list(teacher: string) {
    const [rows] = await this.database.getPool().execute<RowDataPacket[]>(
      `SELECT n.maBaiNop AS id, JSON_UNQUOTE(JSON_EXTRACT(h.anhChupDeBai,'$.title')) AS title,
      u.tenHienThi AS learner, n.soLanNop AS attempt, n.trangThai AS status, n.thoiDiemNop AS submittedAt,j.hanXuLy AS dueAt,j.thoiDiemGiao AS assignedAt,course.khongGian AS space
      FROM BaiNopViet n JOIN HoSoBaiViet h ON h.maHoSoBaiViet=n.hoSoBaiVietId
      JOIN DeBaiViet task ON task.maDeBai=h.deBaiId
      JOIN KhoaHoc course ON course.maKhoaHoc=task.khoaHocId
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
      return this.present(c, row, review);
    });
  }
  private async taskWithLevelIds(c: PoolConnection, task: FrozenTask) {
    const rubric = task.rubric;
    if (!rubric || rubric.criteria.every((criterion) => criterion.levels.every((level) => level.id))) {
      return task;
    }
    const [levels] = await c.execute<(RowDataPacket & FrozenLevel & { criterionId: string })[]>(
      `SELECT m.maMucDanhGia AS id, m.tieuChiId AS criterionId, m.diem AS score,
              m.nhan AS label, m.moTa AS description
       FROM MucDanhGia m JOIN TieuChiDanhGia t ON t.maTieuChi=m.tieuChiId
       WHERE t.boTieuChiId=?`,
      [rubric.id],
    );
    return {
      ...task,
      rubric: {
        ...rubric,
        criteria: rubric.criteria.map((criterion) => ({
          ...criterion,
          levels: criterion.levels.map((level) => {
            if (level.id) return level;
            const candidates = levels.filter((candidate) => candidate.criterionId === criterion.id &&
              matchesFrozenLevel(level, candidate));
            return candidates.length === 1 ? { ...level, id: candidates[0].id } : level;
          }),
        })),
      },
    };
  }

  private async present(c: PoolConnection, row: RowDataPacket, review?: RowDataPacket) {
    return {
      id: row.maBaiNop,
      content: row.content,
      outline: row.outline ?? '',
      task: await this.taskWithLevelIds(c, jsonValue<FrozenTask>(row.anhChupDeBai)),
      attempt: row.soLanNop,
      review: review
        ? {
            revision: review.phienBanChinhSua,
            status: review.trangThai,
            conclusion: review.ketLuan,
            feedback: await readFeedback(c, review, row.content, true),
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
      feedback: FeedbackDraft;
      aiRunId?: string | null;
    },
  ) {
    return this.database.transaction(async (c) => {
      const { row, review, assignment } = await this.load(c, teacher, id, true);
      const task = jsonValue<FrozenTask>(row.anhChupDeBai);
      const ids = new Set<string>();
      const criteria: Feedback['criteria'] = [];
      const results: { criterionId: string; levelId: string; comment: string }[] = [];
      for (const item of input.feedback.criteria) {
        const criterion = task.rubric?.criteria.find((x) => x.id === item.criterionId);
        const levelKey = item.levelId ?? item.score;
        if (!task.rubric || !criterion || ids.has(item.criterionId) || levelKey === undefined)
          throw new BadRequestException('Mức đánh giá không thuộc bộ tiêu chí của bài nộp.');
        const [levels] = await c.execute<(RowDataPacket & FrozenLevel & { id: string })[]>(
          `SELECT m.maMucDanhGia AS id, m.diem AS score, m.nhan AS label, m.moTa AS description
           FROM MucDanhGia m JOIN TieuChiDanhGia t ON t.maTieuChi=m.tieuChiId
           WHERE m.tieuChiId=? AND t.boTieuChiId=?
             AND ${item.levelId ? 'm.maMucDanhGia' : 'm.diem'}=?`,
          [item.criterionId, task.rubric.id, levelKey],
        );
        const level = levels[0];
        const frozenMatch = level && criterion.levels.some((frozen) =>
          item.levelId ? matchesFrozenLevel(frozen, level) : frozen.score === level.score);
        if (!frozenMatch || !level || (item.score !== undefined && level.score !== item.score))
          throw new BadRequestException('Mức đánh giá không thuộc bộ tiêu chí của bài nộp.');
        if (levels.length !== 1)
          throw new ConflictException('Không xác định được duy nhất mức đánh giá của bộ tiêu chí đã lưu.');
        ids.add(item.criterionId);
        results.push({ criterionId: item.criterionId, levelId: level.id, comment: item.comment });
        criteria.push({
          criterionId: item.criterionId,
          levelId: level.id,
          score: level.score,
          comment: item.comment,
        });
      }
      const canonical = { ...input.feedback, criteria };
      const aiRunId =
        input.aiRunId === undefined
          ? (review?.goiYAIId ?? null)
          : input.aiRunId;
      if (review?.khoaLanLuu === input.key) {
        if (review.phienBanChinhSua === input.revision + 1 &&
            (review.goiYAIId ?? null) === aiRunId) {
          const saved = await readFeedback(c, review, row.content, true);
          const comparable = review.phienBanChiTiet === review.phienBanChinhSua
            ? canonical
            : {
                ...canonical,
                criteria: canonical.criteria.map(({ levelId, ...item }) =>
                  input.feedback.criteria.find((criterion) => criterion.criterionId === item.criterionId)?.levelId
                    ? { ...item, levelId } : item),
              };
          if (isDeepStrictEqual(orderedFeedback(saved), orderedFeedback(comparable)))
            return this.present(c, row, review);
        }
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
          "SELECT r.* FROM LanGoiYAI r JOIN CongViec j ON j.maCongViec=r.congViecId WHERE r.maLanGoi=? AND j.baiNopId=? AND r.nguoiYeuCauId=? AND r.trangThai='succeeded'",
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
      for (const item of input.feedback.inline)
        if (
          row.content.slice(item.start, item.end) !== item.quote ||
          item.end > row.content.length
        )
          throw new BadRequestException('Đoạn nhận xét không khớp bài đã nộp.');
      const reviewId = review?.maDanhGia ?? randomUUID();
      if (review)
        await c.execute(
          `UPDATE DanhGiaBaiViet SET noiDungPhanHoi=NULL,khoaLanLuu=?,goiYAIId=?,phienBanChinhSua=phienBanChinhSua+1,thoiDiemCapNhat=NOW(3) WHERE maDanhGia=?`,
          [input.key, aiRunId, review.maDanhGia],
        );
      else
        await c.execute(
          `INSERT INTO DanhGiaBaiViet (maDanhGia,baiNopVietId,nguoiDanhGiaId,khoaLanLuu,goiYAIId,thoiDiemCapNhat) VALUES (?,?,?,?,?,NOW(3))`,
          [reviewId, id, teacher, input.key, aiRunId],
        );
      await c.execute(
        'UPDATE DanhGiaBaiViet SET diemManh=?,uuTienChinhSua=?,nhanXetTongQuan=?,phienBanChiTiet=phienBanChinhSua WHERE maDanhGia=?',
        [input.feedback.strengths, input.feedback.priorities, input.feedback.overall, reviewId],
      );
      const [priorCriteria] = await c.execute<RowDataPacket[]>(
        'SELECT tieuChiId FROM KetQuaTieuChi WHERE danhGiaId=?',
        [reviewId],
      );
      for (const prior of priorCriteria)
        if (!ids.has(prior.tieuChiId))
          await c.execute('DELETE FROM KetQuaTieuChi WHERE danhGiaId=? AND tieuChiId=?', [reviewId, prior.tieuChiId]);
      for (const result of results)
        await c.execute(
          `INSERT INTO KetQuaTieuChi (danhGiaId,tieuChiId,mucDanhGiaId,nhanXet) VALUES (?,?,?,?)
           ON DUPLICATE KEY UPDATE mucDanhGiaId=?,nhanXet=?`,
          [reviewId, result.criterionId, result.levelId, result.comment, result.levelId, result.comment],
        );
      const [priorNotes] = await c.execute<RowDataPacket[]>(
        'SELECT maNhanXet,viTriBatDau,viTriKetThuc,noiDung FROM NhanXetNoiTuyenBaiViet WHERE danhGiaId=? ORDER BY thuTu,maNhanXet',
        [reviewId],
      );
      const usedNotes = new Set<string>();
      for (const [index, note] of input.feedback.inline.entries()) {
        const prior = priorNotes.find((item) =>
          !usedNotes.has(item.maNhanXet) && item.viTriBatDau === note.start &&
          item.viTriKetThuc === note.end && item.noiDung === note.comment);
        if (prior) {
          usedNotes.add(prior.maNhanXet);
          await c.execute('UPDATE NhanXetNoiTuyenBaiViet SET thuTu=? WHERE maNhanXet=?', [index, prior.maNhanXet]);
        }
        else
          await c.execute(
            'INSERT INTO NhanXetNoiTuyenBaiViet (maNhanXet,danhGiaId,viTriBatDau,viTriKetThuc,noiDung,thuTu) VALUES (?,?,?,?,?,?)',
            [randomUUID(), reviewId, note.start, note.end, note.comment, index],
          );
      }
      for (const prior of priorNotes)
        if (!usedNotes.has(prior.maNhanXet))
          await c.execute('DELETE FROM NhanXetNoiTuyenBaiViet WHERE maNhanXet=? AND danhGiaId=?', [prior.maNhanXet, reviewId]);
      await c.execute(
        "UPDATE BaiNopViet SET trangThai='DangDanhGia' WHERE maBaiNop=?",
        [id],
      );
      const next = await this.load(c, teacher, id);
      return this.present(c, next.row, next.review);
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
      const feedback = await readFeedback(c, review, row.content);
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
        "UPDATE DanhGiaBaiViet SET trangThai='DaCongBo',ketLuan=?,phienBanChiTiet=IF(phienBanChiTiet=phienBanChinhSua,phienBanChiTiet+1,phienBanChiTiet),phienBanChinhSua=phienBanChinhSua+1,thoiDiemCongBo=NOW(3),thoiDiemCapNhat=NOW(3) WHERE maDanhGia=?",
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
