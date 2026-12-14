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
  finishJob,
} from '../assignments/job-flow.js';
import { randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import type { PoolConnection, RowDataPacket } from 'mysql2/promise';
import { DatabaseService } from '../database/database.service.js';
import { AuthoringService } from '../authoring/authoring.service.js';
import { jsonValue } from '../learning/learning.contracts.js';
import { taskReadiness } from './contracts.js';
import type { TaskDraft } from './contracts.js';
import { readTask } from './task-content.js';
import type { TaskSource } from './task-content.js';
import { publishTask } from './task-publication.js';
@Injectable()
export class WritingAuthoringService {
  constructor(
    private readonly db: DatabaseService,
    private readonly authoring: AuthoringService,
  ) {}
  contexts() {
    return this.authoring.contexts();
  }
  async list(actor: string, editor = false) {
    const [rows] = await this.db.getPool().execute<RowDataPacket[]>(
      `SELECT b.maBanNhapDeBai AS id,
          ${editor ? "JSON_UNQUOTE(JSON_EXTRACT(s.banChup,'$.data.title'))" : 'b.tieuDe'} AS title,
          b.trangThai AS status,b.thoiDiemCapNhat AS updatedAt,j.hanXuLy AS dueAt,j.thoiDiemGiao AS assignedAt,
          b.thoiDiemCongBo AS publishedAt,
          k.khongGian AS space,k.tenKhoaHoc AS course,h.thuTu AS unitNumber,h.tenHocPhan AS unitTitle
        FROM BanNhapDeBaiViet b
        LEFT JOIN LanGuiDuyetDeBaiViet s ON s.maLanGuiDuyet=(
          SELECT latest.maLanGuiDuyet FROM LanGuiDuyetDeBaiViet latest
          WHERE latest.banNhapDeBaiId=b.maBanNhapDeBai ORDER BY latest.soLanGui DESC LIMIT 1
        )
        LEFT JOIN CongViec j ON j.lanGuiDeBaiId=s.maLanGuiDuyet
        LEFT JOIN HocPhan h ON h.maHocPhan=b.hocPhanDuKienId
        LEFT JOIN PhienBanKhoaHoc p ON p.maPhienBanKhoaHoc=h.phienBanKhoaHocId
        LEFT JOIN KhoaHoc k ON k.maKhoaHoc=p.khoaHocId
        WHERE ${editor ? 'EXISTS (SELECT 1 FROM CongViec j WHERE j.lanGuiDeBaiId=s.maLanGuiDuyet AND j.nguoiPhuTrachId=?)' : 'b.nguoiTaoId=?'}
        ORDER BY ${editor ? "CASE WHEN b.trangThai='ChoDuyet' THEN 0 WHEN b.trangThai='DaPheDuyet' THEN 1 ELSE 2 END," : ''}
          b.thoiDiemCapNhat DESC,b.maBanNhapDeBai LIMIT 100`,
      [actor],
    );
    return { drafts: rows };
  }
  async create(actor: string, unitId: string, key: string, inherit: boolean) {
    if (typeof key !== 'string' || !/^[-a-zA-Z0-9]{16,64}$/.test(key))
      throw new BadRequestException('Mã tạo chưa hợp lệ.');
    if (!(await this.contexts()).units.some((x) => x.id === unitId))
      throw new BadRequestException('Chọn Unit hiện hành.');
    const id = `task-draft:${key}`;
    await this.db.transaction(async (c) => {
      await c.execute(
        'SELECT maHocPhan FROM HocPhan WHERE maHocPhan=? FOR UPDATE',
        [unitId],
      );
      const [existing] = await c.execute<RowDataPacket[]>(
        'SELECT * FROM BanNhapDeBaiViet WHERE maBanNhapDeBai=? FOR UPDATE',
        [id],
      );
      if (existing[0]) {
        if (
          existing[0].nguoiTaoId !== actor ||
          existing[0].hocPhanDuKienId !== unitId ||
          Boolean(existing[0].keThuaNguon) !== inherit
        )
          throw new ConflictException('Mã tạo đã dùng.');
        return;
      }
      const source = await readTask(c, unitId);
      const data: TaskDraft =
        inherit && source
          ? source.data
          : {
              title: '',
              prompt: '',
              instructions: '',
              requirements: [],
              minSentences: null,
              maxSentences: null,
              minWords: null,
              maxWords: null,
              rubric: null,
            };
      await c.execute(
        `INSERT INTO BanNhapDeBaiViet (maBanNhapDeBai,nguoiTaoId,deBaiNguonId,hocPhanDuKienId,maCongKhaiDuKien,tieuDe,deBai,huongDan,soTuToiThieu,soTuToiDa,tieuDeBoTieuChi,moTaBoTieuChi,cauTrucBoTieuChi,soCauToiThieu,soCauToiDa,yeuCau,anhChupNguon,soPhienBanDuKien,keThuaNguon,phienBanCotDe,phienBanChinhSua,thoiDiemCapNhat) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1,1,NOW(3))`,
        [
          id,
          actor,
          source?.taskId ?? null,
          unitId,
          `draft-${randomUUID()}`,
          data.title,
          data.prompt,
          data.instructions,
          data.minWords,
          data.maxWords,
          data.rubric?.title ?? '',
          data.rubric?.description ?? null,
          JSON.stringify(data.rubric?.criteria ?? []),
          data.minSentences,
          data.maxSentences,
          JSON.stringify(data.requirements),
          JSON.stringify(source),
          (source?.version ?? 0) + 1,
          inherit,
        ],
      );
    });
    return this.get(actor, id);
  }
  private async row(
    c: PoolConnection,
    actor: string,
    id: string,
    editor = false,
    lock = false,
  ) {
    const [rows] = await c.execute<RowDataPacket[]>(
      `SELECT * FROM BanNhapDeBaiViet WHERE maBanNhapDeBai=?${editor ? '' : ' AND nguoiTaoId=?'}${lock ? ' FOR UPDATE' : ''}`,
      editor ? [id] : [id, actor],
    );
    if (!rows[0])
      throw new NotFoundException('Không tìm thấy bản nháp đề viết.');
    if (editor) {
      const [[latest]] = await c.execute<RowDataPacket[]>(
        'SELECT maLanGuiDuyet FROM LanGuiDuyetDeBaiViet WHERE banNhapDeBaiId=? ORDER BY soLanGui DESC LIMIT 1',
        [id],
      );
      if (!latest) throw new NotFoundException('Nội dung chưa được gửi duyệt.');
      await requireAssigned(c, 'task', latest.maLanGuiDuyet, actor);
    }
    return rows[0];
  }
  private async view(c: PoolConnection, row: RowDataPacket, editor = false) {
    const [history] = await c.execute<RowDataPacket[]>(
      `SELECT s.*,q.loaiQuyetDinh,q.ghiChu FROM LanGuiDuyetDeBaiViet s LEFT JOIN QuyetDinhDuyetDeBaiViet q ON q.lanGuiDuyetId=s.maLanGuiDuyet WHERE s.banNhapDeBaiId=? ORDER BY s.soLanGui DESC`,
      [row.maBanNhapDeBai],
    );
    if (editor && !history.length)
      throw new NotFoundException('Đề chưa gửi duyệt.');
    const data = editor
      ? jsonValue<{ data: TaskDraft }>(history[0].banChup).data
      : this.draftData(row);
    if (!data) throw new ConflictException('Bản nháp cũ cần chuyển đổi.');
    const [units] = await c.execute<RowDataPacket[]>(
      `SELECT h.tenHocPhan AS title,h.thuTu AS number,k.khongGian AS space,k.tenKhoaHoc AS course
       FROM HocPhan h JOIN PhienBanKhoaHoc p ON p.maPhienBanKhoaHoc=h.phienBanKhoaHocId
       JOIN KhoaHoc k ON k.maKhoaHoc=p.khoaHocId WHERE h.maHocPhan=?`,
      [row.hocPhanDuKienId],
    );
    const [published] = row.deBaiDaCongBoId
      ? await c.execute<RowDataPacket[]>(
          'SELECT maDeBai AS publicId,soPhienBan AS version FROM DeBaiViet WHERE maDeBai=?',
          [row.deBaiDaCongBoId],
        )
      : [[]];
    const source = jsonValue<TaskSource | null>(row.anhChupNguon);
    const root = source?.rootId ?? row.deBaiDaCongBoId;
    const [editions] = root
      ? await c.execute<RowDataPacket[]>(
          'SELECT soPhienBan,tieuDe FROM DeBaiViet WHERE maDeBai=? OR maDeBaiGocId=? ORDER BY soPhienBan LIMIT 100',
          [root, root],
        )
      : [[]];
    return {
      id: String(row.maBanNhapDeBai),
      revision: Number(row.phienBanChinhSua),
      status: String(row.trangThai),
      unitId: String(row.hocPhanDuKienId),
      unit: units[0] ?? null,
      target: units[0] ?? null,
      sourceVersion: source?.version ?? null,
      data,
      issues: taskReadiness(data),
      lineage: editions.map((e) => ({
        version: Number(e.soPhienBan),
        title: String(e.tieuDe),
      })),
      published: published[0]
        ? { ...published[0], at: row.thoiDiemCongBo, submissionId: row.lanGuiCanCuId ?? null }
        : null,
      history: history.map((s) => ({
        id: String(s.maLanGuiDuyet),
        attempt: Number(s.soLanGui),
        decision: s.loaiQuyetDinh as string | null,
        note: s.ghiChu as string | null,
        submittedAt: s.thoiDiemGui as Date,
        data: jsonValue<{ data: TaskDraft }>(s.banChup).data,
      })),
    };
  }
  async get(actor: string, id: string, editor = false) {
    return this.db.transaction(async (c) =>
      this.view(c, await this.row(c, actor, id, editor), editor),
    );
  }
  private draftData(row: RowDataPacket): TaskDraft | null {
    const stored = jsonValue<TaskDraft | null>(row.noiDungBienSoan);
    // The row revision also changes on workflow decisions. New column-only forms
    // remain valid across those decisions; older forms retain their JSON fallback.
    if (row.phienBanCotDe == null || (stored && row.phienBanCotDe !== row.phienBanChinhSua))
      return stored;
    const hasRubric = stored ? stored.rubric !== null : row.moTaBoTieuChi !== null;
    return {
      title: row.tieuDe,
      prompt: row.deBai,
      instructions: row.huongDan ?? '',
      requirements: jsonValue<string[] | null>(row.yeuCau) ?? [],
      minWords: row.soTuToiThieu,
      maxWords: row.soTuToiDa,
      minSentences: row.soCauToiThieu,
      maxSentences: row.soCauToiDa,
      rubric: hasRubric ? {
        title: row.tieuDeBoTieuChi,
        description: row.moTaBoTieuChi ?? '',
        criteria: jsonValue(row.cauTrucBoTieuChi),
      } : null,
    };
  }
  async save(
    actor: string,
    id: string,
    input: { revision: number; key: string; data: TaskDraft },
  ) {
    return this.db.transaction(async (c) => {
      const row = await this.row(c, actor, id, false, true);
      if (row.khoaLanLuu === input.key) {
        if (
          row.phienBanChinhSua === input.revision + 1 &&
          isDeepStrictEqual(this.draftData(row), input.data)
        )
          return this.view(c, row);
        throw new ConflictException('Mã lưu đã dùng cho nội dung khác.');
      }
      if (
        !['BanNhap', 'CanChinhSua'].includes(row.trangThai) ||
        row.phienBanChinhSua !== input.revision
      )
        throw new ConflictException(
          'Bản nháp đã đổi hoặc đang khóa. Nội dung bạn nhập vẫn được giữ.',
        );
      const d = input.data;
      await c.execute(
        'UPDATE BanNhapDeBaiViet SET tieuDe=?,deBai=?,huongDan=?,soTuToiThieu=?,soTuToiDa=?,soCauToiThieu=?,soCauToiDa=?,yeuCau=?,tieuDeBoTieuChi=?,moTaBoTieuChi=?,cauTrucBoTieuChi=?,noiDungBienSoan=NULL,khoaLanLuu=?,phienBanChinhSua=phienBanChinhSua+1,phienBanCotDe=phienBanChinhSua,thoiDiemCapNhat=NOW(3) WHERE maBanNhapDeBai=?',
        [
          d.title,
          d.prompt,
          d.instructions,
          d.minWords,
          d.maxWords,
          d.minSentences,
          d.maxSentences,
          JSON.stringify(d.requirements),
          d.rubric?.title ?? '',
          d.rubric?.description ?? null,
          JSON.stringify(d.rubric?.criteria ?? []),
          input.key,
          id,
        ],
      );
      return this.view(c, await this.row(c, actor, id));
    });
  }
  async submit(actor: string, id: string, revision: number) {
    return this.db.transaction(async (c) => {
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
      const submissionId = randomUUID();
      await c.execute(
        'INSERT INTO LanGuiDuyetDeBaiViet (maLanGuiDuyet,banNhapDeBaiId,nguoiGuiId,soLanGui,phienBanChinhSua,banChup) VALUES (?,?,?,?,?,?)',
        [
          submissionId,
          id,
          actor,
          state.history.length + 1,
          revision,
          JSON.stringify({ data: state.data }),
        ],
      );
      await enqueueJob(c, 'task', submissionId);
      await c.execute(
        "UPDATE BanNhapDeBaiViet SET trangThai='ChoDuyet',phienBanChinhSua=phienBanChinhSua+1,thoiDiemCapNhat=NOW(3) WHERE maBanNhapDeBai=?",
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
      if (row.nguoiTaoId === actor)
        throw new ForbiddenException('Không thể tự duyệt đề của mình.');
      const state = await this.view(c, row, true),
        last = state.history[0],
        kind = decision === 'approve' ? 'PheDuyet' : 'YeuCauChinhSua';
      if (last.decision) {
        if (
          last.decision === kind &&
          last.note === note &&
          state.revision === revision + 1
        )
          return state;
        throw new ConflictException('Lần gửi đã có quyết định.');
      }
      if (row.trangThai !== 'ChoDuyet' || state.revision !== revision)
        throw new ConflictException('Trạng thái hoặc phiên bản đã đổi.');
      await c.execute(
        'INSERT INTO QuyetDinhDuyetDeBaiViet (maQuyetDinh,lanGuiDuyetId,nguoiDuyetId,loaiQuyetDinh,ghiChu) VALUES (?,?,?,?,?)',
        [randomUUID(), last.id, actor, kind, note],
      );
      await c.execute(
        'UPDATE BanNhapDeBaiViet SET trangThai=?,phienBanChinhSua=phienBanChinhSua+1,thoiDiemCapNhat=NOW(3) WHERE maBanNhapDeBai=?',
        [decision === 'approve' ? 'DaPheDuyet' : 'CanChinhSua', id],
      );
      await finishJob(
        c,
        'task',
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
      if (row.nguoiTaoId === actor)
        throw new ForbiddenException('Không thể tự xuất bản đề của mình.');
      const state = await this.view(c, row, true);
      if (state.published) return state;
      if (
        row.trangThai !== 'DaPheDuyet' ||
        state.revision !== revision ||
        state.history[0].decision !== 'PheDuyet'
      )
        throw new ConflictException('Cần phê duyệt đúng phiên bản.');
      const result = await publishTask(
        c,
        row.hocPhanDuKienId,
        state.history[0].data,
        jsonValue<TaskSource | null>(row.anhChupNguon),
      );
      await c.execute(
        "UPDATE BanNhapDeBaiViet SET deBaiDaCongBoId=?,lanGuiCanCuId=?,soPhienBanDuKien=?,nguoiXuatBanId=?,trangThai='DaCongBo',thoiDiemCongBo=NOW(3),thoiDiemCapNhat=NOW(3),phienBanChinhSua=phienBanChinhSua+1 WHERE maBanNhapDeBai=?",
        [result.id, state.history[0].id, result.version, actor, id],
      );
      await finishJob(c, 'task', state.history[0].id, actor, 'published');
      return this.view(c, await this.row(c, actor, id, true), true);
    });
  }
  async successor(actor: string, id: string, key: string) {
    const state = await this.get(actor, id);
    if (state.status !== 'DaCongBo')
      throw new ConflictException('Chỉ tạo kế thừa từ bản đã công bố.');
    const [units] = await this.db
      .getPool()
      .execute<RowDataPacket[]>(
        `SELECT h2.maHocPhan AS id FROM HocPhan h JOIN PhienBanKhoaHoc p ON p.maPhienBanKhoaHoc=h.phienBanKhoaHocId JOIN PhienBanKhoaHoc p2 ON p2.khoaHocId=p.khoaHocId AND p2.trangThai='DaXuatBan' JOIN HocPhan h2 ON h2.phienBanKhoaHocId=p2.maPhienBanKhoaHoc AND h2.maCongKhai=h.maCongKhai WHERE h.maHocPhan=? ORDER BY p2.thoiDiemXuatBan DESC,p2.maPhienBanKhoaHoc DESC LIMIT 1`,
        [state.unitId],
      );
    if (!units[0]) throw new ConflictException('Unit không còn hiện hành.');
    return this.create(actor, units[0].id, key, true);
  }
}
