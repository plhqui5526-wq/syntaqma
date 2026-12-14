import { ContentIdentifiers } from '../learning/content-identifiers.js';
import { recordLearningActivity } from '../learning/learning-activity.js';
import {
  ConflictException,
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { enqueueJob } from '../assignments/job-flow.js';
import { randomUUID } from 'node:crypto';
import type { PoolConnection, RowDataPacket } from 'mysql2/promise';
import { DatabaseService } from '../database/database.service.js';
import { CatalogService } from '../learning/catalog.service.js';
import { jsonValue } from '../learning/learning.contracts.js';
import type { LearningSpace } from '../learning/learning-space.js';
import { wordCount } from './writing.validation.js';
import { readFeedback } from '../feedback/feedback-content.js';

type Save = { revision: number; key: string; content: string; outline: string };
type Submit = Pick<Save, 'revision' | 'key'>;

@Injectable()
export class WritingService {
  constructor(
    private readonly database: DatabaseService,
    private readonly catalog: CatalogService,
    private readonly ids: ContentIdentifiers,
  ) {}

  async responseWorkspace(
    value: Awaited<ReturnType<WritingService['get']>>,
    canonical: boolean,
  ) {
    if (canonical) return value;
    return {
      ...value,
      task: {
        ...value.task,
        id: await this.ids.legacyId('task', value.task.id),
        courseId: await this.ids.legacyId('course', value.task.courseId),
      },
    };
  }
  async responseList(accountId: string, canonical: boolean) {
    const value = await this.list(accountId);
    if (canonical) return value;
    return {
      workspaces: await Promise.all(
        value.workspaces.map(async (w) => ({
          ...w,
          taskId: await this.ids.legacyId('task', String(w.taskId)),
        })),
      ),
    };
  }

  async list(accountId: string) {
    const [rows] = await this.database.getPool().execute<RowDataPacket[]>(
      `SELECT h.maHoSoBaiViet AS id, d.maDeBai AS taskId,
      COALESCE(JSON_UNQUOTE(JSON_EXTRACT(h.anhChupDeBai, '$.title')), d.tieuDe) AS title,
      k.khongGian AS space, h.trangThai AS status, h.thoiDiemCapNhat AS updatedAt
      FROM HoSoBaiViet h JOIN DeBaiViet d ON d.maDeBai = h.deBaiId
      LEFT JOIN HocPhan u ON u.maHocPhan=d.hocPhanId LEFT JOIN PhienBanKhoaHoc v ON v.maPhienBanKhoaHoc=u.phienBanKhoaHocId
      JOIN KhoaHoc k ON k.maKhoaHoc=CASE WHEN d.hocPhanId IS NULL THEN d.khoaHocId ELSE v.khoaHocId END
      WHERE h.nguoiHocId = ? ORDER BY h.thoiDiemCapNhat DESC, h.maHoSoBaiViet`,
      [accountId],
    );
    return { workspaces: rows };
  }

  async open(
    accountId: string,
    publicId: string,
    space: LearningSpace = 'study',
  ) {
    publicId = (await this.ids.resolve('task', publicId)).id;
    const [existing] = await this.database.getPool().execute<RowDataPacket[]>(
      `SELECT h.maHoSoBaiViet AS id FROM HoSoBaiViet h JOIN DeBaiViet d ON d.maDeBai = h.deBaiId
      LEFT JOIN HocPhan u ON u.maHocPhan=d.hocPhanId LEFT JOIN PhienBanKhoaHoc v ON v.maPhienBanKhoaHoc=u.phienBanKhoaHocId
      JOIN KhoaHoc k ON k.maKhoaHoc=CASE WHEN d.hocPhanId IS NULL THEN d.khoaHocId ELSE v.khoaHocId END
      WHERE h.nguoiHocId = ? AND d.maDeBai = ? AND k.khongGian = ?`,
      [accountId, publicId, space],
    );
    if (existing[0]) {
      return this.database.transaction(async (connection) => {
        const row = await this.owned(connection, accountId, existing[0].id);
        const result = await this.present(connection, row);
        await recordLearningActivity(connection, accountId, space, 'writing');
        return result;
      });
    }
    // The existing workspace remains readable even if a later course version hides its task.
    const task = await this.catalog.writingTask(accountId, publicId, space);
    const id = await this.database.transaction(async (connection) => {
      const [tasks] = await connection.execute<RowDataPacket[]>(
        'SELECT * FROM DeBaiViet WHERE maDeBai = ? AND hienThi = true FOR UPDATE',
        [publicId],
      );
      const row = tasks[0];
      if (!row) throw new NotFoundException('Không tìm thấy nhiệm vụ viết.');
      const rubric = await this.rubric(connection, row.boTieuChiDanhGiaId);
      const snapshot = {
        ...task,
        version: row.soPhienBan,
        rubric,
        minWords: row.soTuToiThieu,
        maxWords: row.soTuToiDa,
      };
      const nextId = randomUUID();
      await connection.execute(
        `INSERT INTO HoSoBaiViet (maHoSoBaiViet, nguoiHocId, deBaiId, noiDungBanNhap, danY, anhChupDeBai, thoiDiemCapNhat)
        VALUES (?, ?, ?, '', '', ?, NOW(3)) ON DUPLICATE KEY UPDATE maHoSoBaiViet = maHoSoBaiViet`,
        [nextId, accountId, row.maDeBai, JSON.stringify(snapshot)],
      );
      const [saved] = await connection.execute<RowDataPacket[]>(
        'SELECT maHoSoBaiViet AS id FROM HoSoBaiViet WHERE nguoiHocId = ? AND deBaiId = ?',
        [accountId, row.maDeBai],
      );
      await recordLearningActivity(connection, accountId, space, 'writing');
      return String(saved[0].id);
    });
    return this.get(accountId, id);
  }

  private async activity(
    connection: PoolConnection,
    accountId: string,
    taskId: string,
  ) {
    const [[task]] = await connection.execute<RowDataPacket[]>(
      `SELECT k.khongGian FROM DeBaiViet d
       LEFT JOIN HocPhan u ON u.maHocPhan=d.hocPhanId
       LEFT JOIN PhienBanKhoaHoc v ON v.maPhienBanKhoaHoc=u.phienBanKhoaHocId
       JOIN KhoaHoc k ON k.maKhoaHoc=CASE WHEN d.hocPhanId IS NULL THEN d.khoaHocId ELSE v.khoaHocId END
       WHERE d.maDeBai=?`,
      [taskId],
    );
    if (!task) throw new ConflictException('Hồ sơ viết chưa xác định được không gian học.');
    await recordLearningActivity(
      connection,
      accountId,
      task.khongGian as LearningSpace,
      'writing',
    );
  }

  private async rubric(connection: PoolConnection, id: string | null) {
    if (!id) return null;
    const [rubrics] = await connection.execute<RowDataPacket[]>(
      'SELECT maBoTieuChi AS id, tieuDe AS title, moTa AS description, soPhienBan AS version FROM BoTieuChiDanhGia WHERE maBoTieuChi = ?',
      [id],
    );
    if (!rubrics[0])
      throw new ConflictException('Bộ tiêu chí không còn khả dụng.');
    const [criteria] = await connection.execute<RowDataPacket[]>(
      'SELECT maTieuChi AS id, tieuDe AS title, moTa AS description FROM TieuChiDanhGia WHERE boTieuChiId = ? ORDER BY thuTu',
      [id],
    );
    const result = [];
    for (const criterion of criteria) {
      const [levels] = await connection.execute<RowDataPacket[]>(
        'SELECT maMucDanhGia AS id, nhan AS label, moTa AS description, diem AS score FROM MucDanhGia WHERE tieuChiId = ? ORDER BY thuTu',
        [criterion.id],
      );
      result.push({ ...criterion, levels });
    }
    return { ...rubrics[0], criteria: result };
  }

  private async owned(
    connection: PoolConnection,
    accountId: string,
    id: string,
    lock = false,
  ) {
    const [rows] = await connection.execute<RowDataPacket[]>(
      `SELECT * FROM HoSoBaiViet WHERE maHoSoBaiViet = ? AND nguoiHocId = ?${lock ? ' FOR UPDATE' : ''}`,
      [id, accountId],
    );
    if (!rows[0])
      throw new NotFoundException('Không tìm thấy bài viết của bạn.');
    return rows[0];
  }

  async get(accountId: string, id: string) {
    return this.database.transaction(async (connection) => {
      const row = await this.owned(connection, accountId, id);
      return this.present(connection, row);
    });
  }

  private async present(connection: PoolConnection, row: RowDataPacket) {
    const id = row.maHoSoBaiViet as string;
    if (!row.anhChupDeBai)
      throw new ConflictException(
        'Bản nháp cũ chưa có bản chụp đề. Cần chuyển đổi dữ liệu trước khi sửa.',
      );
    const [[context]] = await connection.execute<RowDataPacket[]>(
      `SELECT CASE WHEN d.hocPhanId IS NULL THEN d.khoaHocId ELSE p.khoaHocId END AS courseId
       FROM DeBaiViet d LEFT JOIN HocPhan u ON u.maHocPhan=d.hocPhanId
       LEFT JOIN PhienBanKhoaHoc p ON p.maPhienBanKhoaHoc=u.phienBanKhoaHocId WHERE d.maDeBai=?`,
      [row.deBaiId],
    );
    if (!context?.courseId)
      throw new ConflictException(
        'Đề viết thiếu liên kết Unit/phiên bản khóa học.',
      );
    const [history] = await connection.execute<RowDataPacket[]>(
      `SELECT p.maPhienBan AS id, n.soLanNop AS version, p.noiDung AS content, p.danY AS outline,
        p.soTu AS words, n.trangThai AS status, n.thoiDiemNop AS submittedAt,
        d.maDanhGia,d.noiDungPhanHoi,d.phienBanChiTiet,d.phienBanChinhSua,d.diemManh,d.uuTienChinhSua,d.nhanXetTongQuan,
        d.ketLuan AS conclusion, d.thoiDiemCongBo AS publishedAt,
        (d.goiYAIId IS NOT NULL) AS assistedByAi,j.trangThai AS assignmentStatus
        FROM BaiNopViet n JOIN PhienBanBaiViet p ON p.maPhienBan = n.phienBanBaiVietId
        LEFT JOIN DanhGiaBaiViet d ON d.baiNopVietId=n.maBaiNop AND d.trangThai='DaCongBo'
        LEFT JOIN CongViec j ON j.baiNopId=n.maBaiNop
        WHERE n.hoSoBaiVietId = ? ORDER BY n.soLanNop DESC`,
      [id],
    );
    const { centralText, ...task } = jsonValue<Record<string, unknown> & {
      centralText?: { title: string; sentences: { number: number; text: string }[]; notes?: string[] };
    }>(row.anhChupDeBai);
    const oldPassage = centralText?.sentences.length ? [
      centralText.title,
      ...centralText.sentences.map(({ number, text }) => `${number}. ${text}`),
      ...(centralText.notes ?? []),
    ].filter(Boolean).join('\n') : null;
    return {
      id,
      revision: row.phienBanChinhSua,
      status: row.trangThai,
      content: row.noiDungBanNhap ?? '',
      outline: row.danY ?? '',
      updatedAt: row.thoiDiemCapNhat,
      task: {
        ...task,
        readingContext: task.readingContext ?? oldPassage,
        id: row.deBaiId as string,
        courseId: context.courseId as string,
      },
      history: await Promise.all(history.map(async ({ maDanhGia, noiDungPhanHoi, phienBanChiTiet, phienBanChinhSua, diemManh, uuTienChinhSua, nhanXetTongQuan, ...item }) => ({
        ...item,
        feedback: maDanhGia ? await readFeedback(connection, { maDanhGia, noiDungPhanHoi, phienBanChiTiet, phienBanChinhSua, diemManh, uuTienChinhSua, nhanXetTongQuan } as RowDataPacket, item.content) : null,
        assistedByAi: Boolean(item.assistedByAi),
      }))),
    };
  }

  async save(accountId: string, id: string, input: Save) {
    return this.database.transaction(async (connection) => {
      const row = await this.owned(connection, accountId, id, true);
      if (row.khoaLanLuu === input.key) {
        if (
          row.noiDungBanNhap === input.content &&
          row.danY === input.outline &&
          row.phienBanChinhSua === input.revision + 1
        )
          return this.present(connection, row);
        throw new ConflictException('Mã lưu đã được dùng cho nội dung khác.');
      }
      this.editable(row, input.revision);
      await connection.execute(
        `UPDATE HoSoBaiViet SET noiDungBanNhap = ?, danY = ?, khoaLanLuu = ?,
        phienBanChinhSua = phienBanChinhSua + 1, thoiDiemCapNhat = NOW(3) WHERE maHoSoBaiViet = ?`,
        [input.content, input.outline, input.key, id],
      );
      await this.activity(connection, accountId, row.deBaiId);
      return this.present(
        connection,
        await this.owned(connection, accountId, id),
      );
    });
  }

  private editable(row: RowDataPacket, revision: number) {
    if (!['BanNhap', 'CanChinhSua'].includes(row.trangThai))
      throw new ConflictException(
        'Bài đã nộp đang chờ phản hồi, hiện không thể sửa.',
      );
    if (row.phienBanChinhSua !== revision)
      throw new ConflictException(
        'Bài viết đã thay đổi ở cửa sổ khác. Bản bạn đang nhập vẫn được giữ để đối chiếu.',
      );
  }

  async submit(accountId: string, id: string, input: Submit) {
    return this.database.transaction(async (connection) => {
      const row = await this.owned(connection, accountId, id, true);
      const [previous] = await connection.execute<RowDataPacket[]>(
        'SELECT hoSoBaiVietId, phienBanChinhSuaKhiNop FROM BaiNopViet WHERE khoaLanGui = ?',
        [input.key],
      );
      if (previous[0]) {
        if (
          previous[0].hoSoBaiVietId === id &&
          previous[0].phienBanChinhSuaKhiNop === input.revision
        )
          return this.present(connection, row);
        throw new ConflictException('Mã nộp bài đã được dùng.');
      }
      this.editable(row, input.revision);
      const content = String(row.noiDungBanNhap ?? '');
      if (!content.trim())
        throw new BadRequestException('Hãy viết nội dung trước khi nộp.');
      const task = jsonValue<{
        rubric: { id: string } | null;
        minWords: number | null;
        maxWords: number | null;
      }>(row.anhChupDeBai);
      // Bài nộp giữ bộ tiêu chí đã chụp khi người học mở hồ sơ.
      const rubricId = task.rubric?.id ?? null;
      const words = wordCount(content);
      if (
        (task.minWords != null && words < task.minWords) ||
        (task.maxWords != null && words > task.maxWords)
      )
        throw new BadRequestException('Số từ chưa đáp ứng yêu cầu trong đề.');
      // Sentence limits remain visible for learners/teachers; punctuation is not a reliable grader.
      const [[count]] = await connection.execute<RowDataPacket[]>(
      'SELECT COALESCE(MAX(soLanNop), 0) + 1 AS version FROM BaiNopViet WHERE hoSoBaiVietId = ?',
        [id],
      );
      const submissionId = randomUUID();
      const versionId = randomUUID();
      await connection.execute(
        `INSERT INTO PhienBanBaiViet (maPhienBan, hoSoBaiVietId, soPhienBan, noiDung, danY, soTu) VALUES (?, ?, ?, ?, ?, ?)`,
        [versionId, id, count.version, content, row.danY, words],
      );
      await connection.execute(
        `INSERT INTO BaiNopViet (maBaiNop, hoSoBaiVietId, phienBanBaiVietId, boTieuChiDanhGiaId, soLanNop, khoaLanGui, phienBanChinhSuaKhiNop)
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          submissionId,
          id,
          versionId,
          rubricId,
          count.version,
          input.key,
          input.revision,
        ],
      );
      await enqueueJob(connection, 'writing', submissionId);
      await connection.execute(
        `UPDATE HoSoBaiViet SET trangThai = 'ChoPhanHoi', phienBanChinhSua = phienBanChinhSua + 1, thoiDiemCapNhat = NOW(3) WHERE maHoSoBaiViet = ?`,
        [id],
      );
      await this.activity(connection, accountId, row.deBaiId);
      return this.present(
        connection,
        await this.owned(connection, accountId, id),
      );
    });
  }
}
