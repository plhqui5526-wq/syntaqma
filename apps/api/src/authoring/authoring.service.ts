import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  enqueueJob,
  requireAssigned,
  requireWorkPermission,
  finishJob,
} from '../assignments/job-flow.js';
import { randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import type { PoolConnection, RowDataPacket } from 'mysql2/promise';
import { DatabaseService } from '../database/database.service.js';
import { jsonValue } from '../learning/learning.contracts.js';
import { kinds, readiness } from './authoring.validation.js';
import type { LessonDraft } from './authoring.validation.js';
import { publishLesson } from './publication.js';
import { readLessonSource } from './lesson-source.js';
import type { LessonSource } from './lesson-source.js';

type StoredLessonDraft = LessonDraft & { source?: LessonSource };
const draftSource = (row: RowDataPacket) => jsonValue<StoredLessonDraft | null>(row.noiDungBienSoan)?.source;

@Injectable()
export class AuthoringService {
  constructor(private readonly db: DatabaseService) {}
  async contexts() {
    const [rows] = await this.db
      .getPool()
      .execute<RowDataPacket[]>(
        `SELECT h.maHocPhan AS id,k.khongGian AS space,k.tenKhoaHoc AS course,h.tenHocPhan AS title,h.thuTu AS number FROM HocPhan h JOIN PhienBanKhoaHoc p ON p.maPhienBanKhoaHoc=h.phienBanKhoaHocId JOIN KhoaHoc k ON k.maKhoaHoc=p.khoaHocId WHERE k.hienThi=true AND p.trangThai='DaXuatBan' AND p.maPhienBanKhoaHoc=(SELECT p2.maPhienBanKhoaHoc FROM PhienBanKhoaHoc p2 WHERE p2.khoaHocId=k.maKhoaHoc AND p2.trangThai='DaXuatBan' ORDER BY p2.thoiDiemXuatBan DESC,p2.maPhienBanKhoaHoc DESC LIMIT 1) ORDER BY (k.khongGian='study') DESC,k.thuTu,h.thuTu`,
      );
    return { units: rows };
  }
  async list(actor: string, editor = false) {
    const [rows] = await this.db.getPool().execute<RowDataPacket[]>(
      `SELECT b.maBanNhap AS id,
          ${editor ? "JSON_UNQUOTE(JSON_EXTRACT(s.banChup,'$.data.title'))" : 'b.tieuDe'} AS title,
          b.trangThai AS status,b.thoiDiemCapNhat AS updatedAt,j.hanXuLy AS dueAt,j.thoiDiemGiao AS assignedAt,
          x.thoiDiemXuatBan AS publishedAt,
          k.khongGian AS space,k.tenKhoaHoc AS course,h.thuTu AS unitNumber,h.tenHocPhan AS unitTitle
        FROM BanNhapBaiHoc b
        LEFT JOIN LanGuiDuyetBaiHoc s ON s.maLanGuiDuyet=(
          SELECT latest.maLanGuiDuyet FROM LanGuiDuyetBaiHoc latest
          WHERE latest.banNhapBaiHocId=b.maBanNhap ORDER BY latest.soLanGui DESC LIMIT 1
        )
        LEFT JOIN XuatBanBaiHoc x ON x.lanGuiDuyetId=s.maLanGuiDuyet
        LEFT JOIN CongViec j ON j.lanGuiBaiHocId=s.maLanGuiDuyet
        LEFT JOIN HocPhan h ON h.maHocPhan=b.hocPhanDichId
        LEFT JOIN PhienBanKhoaHoc p ON p.maPhienBanKhoaHoc=h.phienBanKhoaHocId
        LEFT JOIN KhoaHoc k ON k.maKhoaHoc=p.khoaHocId
        WHERE ${editor ? 'EXISTS (SELECT 1 FROM CongViec j WHERE j.lanGuiBaiHocId=s.maLanGuiDuyet AND j.nguoiPhuTrachId=?)' : 'b.nguoiSoanId=?'}
        ORDER BY ${editor ? "CASE WHEN b.trangThai='ChoDuyet' THEN 0 WHEN b.trangThai='DaPheDuyet' AND x.maXuatBan IS NULL THEN 1 ELSE 2 END," : ''}
          b.thoiDiemCapNhat DESC,b.maBanNhap LIMIT 100`,
      [actor],
    );
    return { drafts: rows };
  }
  async publishedLessons(unitId: string) {
    const [rows] = await this.db.getPool().execute<RowDataPacket[]>(
      `SELECT b.maBaiHoc AS id,b.soBaiHoc AS number,b.tieuDe AS title,p.soPhienBan AS version
       FROM HocPhan h JOIN PhienBanKhoaHoc p ON p.maPhienBanKhoaHoc=h.phienBanKhoaHocId
       JOIN KhoaHoc k ON k.maKhoaHoc=p.khoaHocId
       LEFT JOIN BaiHoc b ON b.hocPhanId=h.maHocPhan AND b.trangThai='SanSang'
       WHERE h.maHocPhan=? AND k.hienThi=true AND p.maPhienBanKhoaHoc=(
         SELECT maPhienBanKhoaHoc FROM PhienBanKhoaHoc WHERE khoaHocId=k.maKhoaHoc AND trangThai='DaXuatBan'
         ORDER BY thoiDiemXuatBan DESC,maPhienBanKhoaHoc DESC LIMIT 1)
       ORDER BY b.thuTu,b.maBaiHoc`, [unitId],
    );
    if (!rows.length) throw new NotFoundException('Unit không còn trong phiên bản hiện hành.');
    return { lessons: rows.filter(({ id }) => id !== null) };
  }
  async create(actor: string, unitId: string, key: string, lessonId?: string) {
    if (typeof key !== 'string' || !/^[-a-zA-Z0-9]{16,64}$/.test(key))
      throw new BadRequestException('Mã tạo bản nháp chưa hợp lệ.');
    const [[unit]] = await this.db.getPool().execute<RowDataPacket[]>(
      `SELECT h.maCongKhai AS code,h.phienBanKhoaHocId AS versionId,p.khoaHocId
       FROM HocPhan h JOIN PhienBanKhoaHoc p ON p.maPhienBanKhoaHoc=h.phienBanKhoaHocId WHERE h.maHocPhan=?`,
      [unitId],
    );
    if (!unit) throw new BadRequestException('Chọn Unit trong phiên bản hiện hành.');
    const id = `draft:${key}`;
    const draftId = await this.db.transaction(async (c) => {
      await requireWorkPermission(c, actor, 'BIEN_SOAN_NOI_DUNG');
      // Lock the course before taking a consistent read of any drafts.
      const [[course]] = await c.execute<RowDataPacket[]>(
        'SELECT hienThi AS visible FROM KhoaHoc WHERE maKhoaHoc=? FOR UPDATE', [unit.khoaHocId],
      );
      if (!course?.visible) throw new BadRequestException('Chọn Unit trong phiên bản hiện hành.');
      const [[existing]] = await c.execute<RowDataPacket[]>(
        'SELECT * FROM BanNhapBaiHoc WHERE maBanNhap=?', [id],
      );
      if (existing) {
        if (existing.nguoiSoanId !== actor || existing.hocPhanDichId !== unitId ||
            draftSource(existing)?.lessonId !== lessonId)
          throw new ConflictException('Mã tạo đã được dùng.');
        return id;
      }
      const [[latest]] = await c.execute<RowDataPacket[]>(
        `SELECT maPhienBanKhoaHoc AS id FROM PhienBanKhoaHoc WHERE khoaHocId=? AND trangThai='DaXuatBan'
         ORDER BY thoiDiemXuatBan DESC,maPhienBanKhoaHoc DESC LIMIT 1 FOR SHARE`, [unit.khoaHocId],
      );
      if (latest?.id !== unit.versionId)
        throw new ConflictException('Phiên bản khóa học đã đổi. Tải lại danh sách bài học.');
      const published = lessonId ? await readLessonSource(c, unitId, { id: lessonId }) : null;
      if (lessonId && !published)
        throw new NotFoundException('Bài học nguồn không thuộc Unit hiện hành.');
      if (published) {
        const [[ongoing]] = await c.execute<RowDataPacket[]>(
          `SELECT b.maBanNhap AS id FROM BanNhapBaiHoc b
           JOIN HocPhan h ON h.maHocPhan=b.hocPhanDichId
           JOIN PhienBanKhoaHoc p ON p.maPhienBanKhoaHoc=h.phienBanKhoaHocId
           WHERE b.nguoiSoanId=? AND p.khoaHocId=? AND h.maCongKhai=?
             AND b.trangThai IN ('BanNhap','CanChinhSua','ChoDuyet','DaPheDuyet')
             AND JSON_UNQUOTE(JSON_EXTRACT(b.noiDungBienSoan,'$.source.fingerprint'))=?
             AND NOT EXISTS (SELECT 1 FROM LanGuiDuyetBaiHoc s JOIN XuatBanBaiHoc x ON x.lanGuiDuyetId=s.maLanGuiDuyet
               WHERE s.banNhapBaiHocId=b.maBanNhap)
           ORDER BY b.thoiDiemCapNhat DESC,b.maBanNhap LIMIT 1`,
          [actor, unit.khoaHocId, unit.code, published.source.fingerprint],
        );
        if (ongoing) return ongoing.id as string;
      }
      const data: StoredLessonDraft = published
        ? { ...published.data, source: published.source }
        : { title: '', objective: '', description: '', minutes: 10, activities: [] };
      await c.execute(
        `INSERT INTO BanNhapBaiHoc (maBanNhap,nguoiSoanId,tieuDe,moTa,mucTieuBaiHoc,thoiLuongDuKienPhut,hocPhanDichId,noiDungBienSoan,thoiDiemCapNhat)
         VALUES (?,?,?,?,?,?,?,?,NOW(3))`,
        [id, actor, data.title, data.description, data.objective, data.minutes, unitId, JSON.stringify(data)],
      );
      return id;
    });
    return this.get(actor, draftId);
  }
  private async row(
    c: PoolConnection,
    actor: string,
    id: string,
    editor = false,
    lock = false,
  ) {
    const [rows] = await c.execute<RowDataPacket[]>(
      `SELECT * FROM BanNhapBaiHoc WHERE maBanNhap=?${editor ? '' : ' AND nguoiSoanId=?'}${lock ? ' FOR UPDATE' : ''}`,
      editor ? [id] : [id, actor],
    );
    if (!rows[0]) throw new NotFoundException('Không tìm thấy bản nháp.');
    if (editor) {
      const [[latest]] = await c.execute<RowDataPacket[]>(
        'SELECT maLanGuiDuyet FROM LanGuiDuyetBaiHoc WHERE banNhapBaiHocId=? ORDER BY soLanGui DESC LIMIT 1',
        [id],
      );
      if (!latest) throw new NotFoundException('Nội dung chưa được gửi duyệt.');
      await requireAssigned(c, 'lesson', latest.maLanGuiDuyet, actor);
    }
    return rows[0];
  }
  private async view(c: PoolConnection, row: RowDataPacket, editor = false) {
    const [history] = await c.execute<RowDataPacket[]>(
      `SELECT s.maLanGuiDuyet AS id,s.soLanGui AS attempt,s.banChup AS snapshot,s.thoiDiemGui AS submittedAt,q.loaiQuyetDinh AS decision,q.ghiChu AS note,x.thoiDiemXuatBan AS publishedAt,b.maBaiHoc AS lessonId FROM LanGuiDuyetBaiHoc s LEFT JOIN QuyetDinhDuyetBaiHoc q ON q.lanGuiDuyetId=s.maLanGuiDuyet LEFT JOIN XuatBanBaiHoc x ON x.lanGuiDuyetId=s.maLanGuiDuyet LEFT JOIN BaiHoc b ON b.maBaiHoc=x.baiHocId WHERE s.banNhapBaiHocId=? ORDER BY s.soLanGui DESC`,
      [row.maBanNhap],
    );
    if (editor && !history.length)
      throw new NotFoundException('Bài chưa được gửi duyệt.');
    const [texts] = await c.execute<RowDataPacket[]>(
      'SELECT tieuDe AS title,cacCau AS sentences FROM NguLieuHocPhan WHERE hocPhanId=?',
      [row.hocPhanDichId],
    );
    const submitted = editor
      ? jsonValue<{
          data: LessonDraft;
          source?: LessonSource;
          centralText?: {
            title: string;
            sentences: { number: number; text: string }[];
          };
        }>(history[0].snapshot)
      : null;
    const sourceText =
      submitted?.centralText ??
      (texts[0]
        ? {
            title: texts[0].title,
            sentences: jsonValue<{ number: number; text: string }[]>(
              texts[0].sentences,
            ),
          }
        : { title: '', sentences: [] });
    const data = editor
      ? submitted!.data
      : await this.draftData(c, row);
    if (!data)
      throw new ConflictException(
        'Bản nháp cũ cần chuyển đổi trước khi biên soạn.',
      );
    const source = editor ? submitted!.source : draftSource(row);
    const centralText = data.centralText ?? sourceText;
    const [targets] = await c.execute<RowDataPacket[]>(
      `SELECT k.khongGian AS space,k.tenKhoaHoc AS course,h.thuTu AS number,h.tenHocPhan AS title
       FROM HocPhan h JOIN PhienBanKhoaHoc p ON p.maPhienBanKhoaHoc=h.phienBanKhoaHocId
       JOIN KhoaHoc k ON k.maKhoaHoc=p.khoaHocId WHERE h.maHocPhan=?`,
      [row.hocPhanDichId],
    );
    return {
      id: row.maBanNhap,
      revision: row.phienBanChinhSua,
      status: row.trangThai,
      unitId: row.hocPhanDichId,
      target: targets[0] ?? null,
      data,
      centralText,
      source: source ?? null,
      canSetCentralText:
        !source && targets[0]?.space === 'practice' && !sourceText.sentences.length,
      issues: readiness(data, centralText.sentences.length, !source?.objectiveWasMissing),
      history: history.map((item) => ({
        id: String(item.id),
        attempt: Number(item.attempt),
        decision: item.decision as string | null,
        note: item.note as string | null,
        publishedAt: item.publishedAt as Date | null,
        lessonId: item.lessonId as string | null,
        submittedAt: item.submittedAt as Date,
        data: jsonValue<{ data: LessonDraft }>(item.snapshot).data,
      })),
    };
  }
  async get(actor: string, id: string, editor = false) {
    return this.db.transaction(async (c) =>
      this.view(c, await this.row(c, actor, id, editor), editor),
    );
  }
  private async draftData(c: PoolConnection, row: RowDataPacket): Promise<LessonDraft | null> {
    const stored = jsonValue<StoredLessonDraft | null>(row.noiDungBienSoan);
    if (!stored) return null;
    // Older releases and newly opened drafts keep their form in JSON.
    if (row.phienBanChiTiet == null || row.phienBanChiTiet !== row.phienBanHoatDong) {
      const { source: _source, ...data } = stored;
      return data;
    }
    const [activities] = await c.execute<RowDataPacket[]>(
      'SELECT noiDung FROM HoatDongBanNhapBaiHoc WHERE banNhapBaiHocId=? ORDER BY thuTu',
      [row.maBanNhap],
    );
    return {
      ...(stored?.centralText ? { centralText: stored.centralText } : {}),
      title: row.tieuDe,
      description: row.moTa ?? '',
      objective: row.mucTieuBaiHoc,
      minutes: row.thoiLuongDuKienPhut,
      activities: activities.map((item) => jsonValue(item.noiDung)),
    };
  }
  async save(
    actor: string,
    id: string,
    input: { revision: number; key: string; data: LessonDraft },
  ) {
    return this.db.transaction(async (c) => {
      await requireWorkPermission(c, actor, 'BIEN_SOAN_NOI_DUNG');
      const row = await this.row(c, actor, id, false, true);
      const source = draftSource(row);
      if (input.data.centralText) {
        const current = await this.view(c, row);
        if (!current.canSetCentralText)
          throw new BadRequestException(
            'Ngữ liệu đã được cố định cho Unit này.',
          );
      }
      if (row.khoaLanLuu === input.key) {
        if (
          row.phienBanChinhSua === input.revision + 1 &&
          isDeepStrictEqual(await this.draftData(c, row), input.data)
        )
          return this.view(c, row);
        throw new ConflictException('Mã lưu đã được dùng cho nội dung khác.');
      }
      if (
        !['BanNhap', 'CanChinhSua'].includes(row.trangThai) ||
        row.phienBanChinhSua !== input.revision
      )
        throw new ConflictException(
          'Bản nháp đã đổi hoặc đang khóa. Nội dung bạn nhập vẫn được giữ.',
        );
      await c.execute(
        'UPDATE BanNhapBaiHoc SET tieuDe=?,moTa=?,mucTieuBaiHoc=?,thoiLuongDuKienPhut=?,noiDungBienSoan=?,khoaLanLuu=?,phienBanChinhSua=phienBanChinhSua+1,phienBanHoatDong=phienBanHoatDong+1,phienBanChiTiet=phienBanHoatDong,thoiDiemCapNhat=NOW(3) WHERE maBanNhap=?',
        [
          input.data.title,
          input.data.description,
          input.data.objective,
          input.data.minutes,
          JSON.stringify({
            ...(source ? { source } : {}),
            ...(input.data.centralText ? { centralText: input.data.centralText } : {}),
          }),
          input.key,
          id,
        ],
      );
      await c.execute(
        'UPDATE HoatDongBanNhapBaiHoc SET thuTu=-thuTu WHERE banNhapBaiHocId=?',
        [id],
      );
      const labels = ['Doc', 'LuaChon', 'NhanDien', 'DienChoTrong', 'SuaLoi', 'SapXep'];
      for (const [i, activity] of input.data.activities.entries()) {
        const kind = labels[kinds.indexOf(activity.kind)];
        const content = JSON.stringify(activity);
        await c.execute(
          `INSERT INTO HoatDongBanNhapBaiHoc
           (maHoatDongBanNhap,banNhapBaiHocId,maKhoi,loaiHoatDong,tieuDe,huongDan,noiDung,thuTu,thoiDiemCapNhat)
           VALUES (?,?,?,?,?,?,?,?,NOW(3))
           ON DUPLICATE KEY UPDATE loaiHoatDong=?,tieuDe=?,huongDan=?,noiDung=?,thuTu=?,thoiDiemCapNhat=NOW(3)`,
          [randomUUID(), id, activity.id, kind, activity.title, activity.prompt, content, i + 1,
           kind, activity.title, activity.prompt, content, i + 1],
        );
      }
      await c.execute(
        'DELETE FROM HoatDongBanNhapBaiHoc WHERE banNhapBaiHocId=? AND thuTu<0',
        [id],
      );
      return this.view(c, await this.row(c, actor, id));
    });
  }
  async submit(actor: string, id: string, revision: number) {
    return this.db.transaction(async (c) => {
      await requireWorkPermission(c, actor, 'BIEN_SOAN_NOI_DUNG');
      const row = await this.row(c, actor, id, false, true);
      const state = await this.view(c, row);
      if (row.trangThai === 'ChoDuyet' && row.phienBanChinhSua === revision + 1)
        return state;
      if (
        !['BanNhap', 'CanChinhSua'].includes(row.trangThai) ||
        row.phienBanChinhSua !== revision
      )
        throw new ConflictException('Bản nháp đã đổi hoặc đã gửi duyệt.');
      if (state.issues.length) throw new BadRequestException(state.issues);
      if (
        state.target?.space === 'practice' &&
        !state.centralText.sentences.length
      )
        throw new BadRequestException(
          'Cần nhập ngữ liệu trung tâm cho Unit Practice.',
        );
      const submissionId = randomUUID();
      await c.execute(
        'INSERT INTO LanGuiDuyetBaiHoc (maLanGuiDuyet,banNhapBaiHocId,nguoiGuiId,soLanGui,phienBanChinhSua,phienBanHoatDong,banChup) VALUES (?,?,?,?,?,?,?)',
        [
          submissionId,
          id,
          actor,
          state.history.length + 1,
          row.phienBanChinhSua,
          row.phienBanHoatDong,
          JSON.stringify({ data: state.data, centralText: state.centralText, source: state.source ?? undefined }),
        ],
      );
      await enqueueJob(c, 'lesson', submissionId);
      await c.execute(
        "UPDATE BanNhapBaiHoc SET trangThai='ChoDuyet',phienBanChinhSua=phienBanChinhSua+1,thoiDiemCapNhat=NOW(3) WHERE maBanNhap=?",
        [id],
      );
      return this.view(c, await this.row(c, actor, id));
    });
  }
  async decide(
    actor: string,
    id: string,
    revision: number,
    decision: 'approve' | 'revise',
    note: string,
  ) {
    return this.db.transaction(async (c) => {
      const row = await this.row(c, actor, id, true, true);
      if (row.nguoiSoanId === actor)
        throw new ForbiddenException('Không thể tự duyệt bài của mình.');
      const state = await this.view(c, row, true);
      const last = state.history[0];
      const kind = decision === 'approve' ? 'PheDuyet' : 'YeuCauChinhSua';
      if (last.decision) {
        if (
          last.decision === kind &&
          last.note === note &&
          state.revision === revision + 1
        )
          return state;
        throw new ConflictException('Lần gửi này đã được quyết định.');
      }
      if (row.trangThai !== 'ChoDuyet' || row.phienBanChinhSua !== revision)
        throw new ConflictException('Trạng thái hoặc phiên bản đã đổi.');
      await c.execute(
        'INSERT INTO QuyetDinhDuyetBaiHoc (maQuyetDinh,lanGuiDuyetId,nguoiDuyetId,loaiQuyetDinh,ghiChu) VALUES (?,?,?,?,?)',
        [randomUUID(), last.id, actor, kind, note],
      );
      await c.execute(
        'UPDATE BanNhapBaiHoc SET trangThai=?,phienBanChinhSua=phienBanChinhSua+1,thoiDiemCapNhat=NOW(3) WHERE maBanNhap=?',
        [decision === 'approve' ? 'DaPheDuyet' : 'CanChinhSua', id],
      );
      await finishJob(
        c,
        'lesson',
        last.id,
        actor,
        decision === 'approve' ? 'approved' : 'completed',
      );
      return this.view(c, await this.row(c, actor, id, true), true);
    });
  }
  async publish(actor: string, id: string, revision: number) {
    return this.db.transaction(async (c) => {
      const row = await this.row(c, actor, id, true, true);
      if (row.nguoiSoanId === actor)
        throw new ForbiddenException('Không thể tự xuất bản bài của mình.');
      const state = await this.view(c, row, true);
      const last = state.history[0];
      if (last.publishedAt && row.phienBanChinhSua === revision) return state;
      if (
        row.trangThai !== 'DaPheDuyet' ||
        row.phienBanChinhSua !== revision ||
        last.decision !== 'PheDuyet'
      )
        throw new ConflictException(
          'Cần duyệt đúng phiên bản trước khi xuất bản.',
        );
      if (!isDeepStrictEqual(state.source, draftSource(row) ?? null))
        throw new ConflictException('Nguồn bài học không khớp bản đã duyệt.');
      const result = await publishLesson(c, row.hocPhanDichId, last.data, state.centralText, state.source ?? undefined);
      await c.execute(
        'INSERT INTO XuatBanBaiHoc (maXuatBan,lanGuiDuyetId,baiHocId,nguoiXuatBanId) VALUES (?,?,?,?)',
        [randomUUID(), last.id, result.lessonId, actor],
      );
      await finishJob(c, 'lesson', last.id, actor, 'published');
      return this.view(c, row, true);
    });
  }
}
