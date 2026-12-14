import { ConflictException } from '@nestjs/common';
import { isDeepStrictEqual } from 'node:util';
import { jsonValue } from '../learning/learning.contracts.js';
import { randomUUID } from 'node:crypto';
import type { PoolConnection, RowDataPacket } from 'mysql2/promise';
import type { DraftActivity, LessonDraft } from './authoring.validation.js';
import { readLessonSource } from './lesson-source.js';
import type { LessonSource } from './lesson-source.js';

type LoadedLesson = NonNullable<Awaited<ReturnType<typeof readLessonSource>>>;
const sourceChanged = () => new ConflictException({
  code: 'LESSON_SOURCE_CHANGED',
  message: 'Bài học hoặc ngữ liệu nguồn đã đổi. Hãy mở bài đang xuất bản để tạo bản nháp mới và đối chiếu.',
});

// Only table names supplied by this module are used. Copy immutable content, never journeys/progress.
async function copyRow(
  c: PoolConnection,
  table: string,
  row: RowDataPacket,
  changes: Record<string, unknown>,
) {
  const values = { ...row, ...changes };
  const columns = Object.keys(values);
  await c.execute(
    `INSERT INTO \`${table}\` (${columns.map((x) => '`' + x + '`').join(',')}) VALUES (${columns.map(() => '?').join(',')})`,
    columns.map((key) => {
      const value = values[key];
      return value !== null &&
        typeof value === 'object' &&
        !(value instanceof Date) &&
        !Buffer.isBuffer(value)
        ? JSON.stringify(value)
        : value;
    }),
  );
}
export async function cloneCourse(
  c: PoolConnection,
  targetUnitId: string,
  replacement?: { source: LessonSource; data: LessonDraft },
) {
  const [targets] = await c.execute<RowDataPacket[]>(
    'SELECT h.maCongKhai,h.phienBanKhoaHocId,p.khoaHocId FROM HocPhan h JOIN PhienBanKhoaHoc p ON p.maPhienBanKhoaHoc=h.phienBanKhoaHocId WHERE h.maHocPhan=?',
    [targetUnitId],
  );
  if (!targets[0]) throw new ConflictException('Unit đích không còn tồn tại.');
  const target = targets[0];
  await c.execute(
    'SELECT maKhoaHoc FROM KhoaHoc WHERE maKhoaHoc=? FOR UPDATE',
    [target.khoaHocId],
  );
  const [versions] = await c.execute<RowDataPacket[]>(
    "SELECT * FROM PhienBanKhoaHoc WHERE khoaHocId=? AND trangThai='DaXuatBan' ORDER BY thoiDiemXuatBan DESC,maPhienBanKhoaHoc DESC LIMIT 1 FOR UPDATE",
    [target.khoaHocId],
  );
  const source = versions[0];
  if (!source)
    throw new ConflictException('Khóa học chưa có phiên bản xuất bản.');
  let currentLesson: LoadedLesson | null = null;
  if (replacement) {
    const [[unit]] = await c.execute<RowDataPacket[]>(
      'SELECT maHocPhan FROM HocPhan WHERE phienBanKhoaHocId=? AND maCongKhai=? FOR SHARE',
      [source.maPhienBanKhoaHoc, target.maCongKhai],
    );
    if (unit) currentLesson = await readLessonSource(c, unit.maHocPhan, replacement.source);
    if (!currentLesson || currentLesson.source.fingerprint !== replacement.source.fingerprint)
      throw sourceChanged();
  }
  const versionId = randomUUID();
  const version = versionId; // retained compatibility marker, not another identifier
  // Make ordering deterministic even when two publications share one millisecond.
  await c.execute(
    "INSERT INTO PhienBanKhoaHoc (maPhienBanKhoaHoc,khoaHocId,soPhienBan,trangThai,thoiDiemXuatBan) VALUES (?,?,?,'DaXuatBan',GREATEST(NOW(3),TIMESTAMPADD(MICROSECOND,1000,?)))",
    [versionId, target.khoaHocId, version, source.thoiDiemXuatBan],
  );
  const [units] = await c.execute<RowDataPacket[]>(
    'SELECT * FROM HocPhan WHERE phienBanKhoaHocId=? ORDER BY thuTu FOR SHARE',
    [source.maPhienBanKhoaHoc],
  );
  let newTarget = '';
  let replacedLessonId: string | undefined;
  let nextOrder = 1;
  let unitNumber = 1;
  for (const unit of units) {
    const newUnit = randomUUID();
    await copyRow(c, 'HocPhan', unit, {
      maHocPhan: newUnit,
      phienBanKhoaHocId: versionId,
    });
    if (unit.maCongKhai === target.maCongKhai) {
      newTarget = newUnit;
      unitNumber = unit.thuTu;
    }
    const [texts] = await c.execute<RowDataPacket[]>(
      'SELECT * FROM NguLieuHocPhan WHERE hocPhanId=? FOR SHARE',
      [unit.maHocPhan],
    );
    for (const row of texts)
      await copyRow(c, 'NguLieuHocPhan', row, {
        maNguLieu: randomUUID(),
        hocPhanId: newUnit,
        phienBanNoiDung: version,
      });
    const [lessons] = await c.execute<RowDataPacket[]>(
      'SELECT * FROM BaiHoc WHERE hocPhanId=? ORDER BY thuTu FOR SHARE',
      [unit.maHocPhan],
    );
    const lessonMap = new Map<string, string>();
    for (const lesson of lessons) {
      const newLesson = randomUUID();
      lessonMap.set(lesson.maBaiHoc, newLesson);
      const edit = currentLesson?.source.lessonId === lesson.maBaiHoc ? replacement : undefined;
      await copyRow(c, 'BaiHoc', lesson, {
        maBaiHoc: newLesson,
        hocPhanId: newUnit,
        maCongKhai: newLesson,
        duongDan: newLesson,
        phienBanNoiDung: version,
        ...(edit ? {
          tieuDe: edit.data.title,
          moTa: lessonDescription(edit.data, currentLesson!),
          thoiLuongDuKienPhut: edit.data.minutes,
        } : {}),
      });
      if (newTarget === newUnit)
        nextOrder = Math.max(nextOrder, lesson.thuTu + 1);
      if (edit) {
        await writeActivities(c, newLesson, edit.data.activities, currentLesson!);
        replacedLessonId = newLesson;
      } else {
        const [activities] = await c.execute<RowDataPacket[]>(
          'SELECT * FROM HoatDongBaiHoc WHERE baiHocId=? ORDER BY thuTu FOR SHARE',
          [lesson.maBaiHoc],
        );
        for (const activity of activities) {
          const activityId = randomUUID();
          await copyRow(c, 'HoatDongBaiHoc', activity, {
            maHoatDong: activityId,
            baiHocId: newLesson,
            maCongKhai: activityId,
          });
          const [policies] = await c.execute<RowDataPacket[]>(
            'SELECT * FROM ChinhSachChamDiemHoatDong WHERE hoatDongId=? FOR SHARE',
            [activity.maHoatDong],
          );
          for (const row of policies)
            await copyRow(c, 'ChinhSachChamDiemHoatDong', row, {
              hoatDongId: activityId,
            });
        }
      }
      const [mastery] = await c.execute<RowDataPacket[]>(
        'SELECT * FROM ChinhSachThongThaoBaiHoc WHERE baiHocId=? FOR SHARE',
        [lesson.maBaiHoc],
      );
      for (const row of mastery)
        await copyRow(c, 'ChinhSachThongThaoBaiHoc', row, {
          baiHocId: newLesson,
        });
    }
    const [tasks] = await c.execute<RowDataPacket[]>(
      'SELECT * FROM DeBaiViet WHERE hocPhanId=? FOR SHARE',
      [unit.maHocPhan],
    );
    for (const task of tasks) {
      const taskId = randomUUID();
      await copyRow(c, 'DeBaiViet', task, {
        maDeBai: taskId,
        hocPhanId: newUnit,
        baiHocId: task.baiHocId ? (lessonMap.get(task.baiHocId) ?? null) : null,
        maCongKhai: taskId,
        maDeBaiGocId: null,
        noiDungGocId: task.noiDungGocId ?? task.maDeBaiGocId ?? task.maDeBai,
      });
    }
  }
  if (!newTarget)
    throw new ConflictException(
      'Unit đích không có trong phiên bản khóa học mới nhất.',
    );
  return {
    newTarget,
    replacedLessonId,
    unitNumber,
    nextOrder,
    versionId,
    version,
    courseId: target.khoaHocId as string,
  };
}

export async function publishLesson(
  c: PoolConnection,
  targetUnitId: string,
  data: LessonDraft,
  approvedText?: { title: string; sentences: unknown[] },
  source?: LessonSource,
) {
  const { newTarget, replacedLessonId, unitNumber, nextOrder, version } = await cloneCourse(
    c,
    targetUnitId,
    source ? { source, data } : undefined,
  );
  if (source) {
    if (!replacedLessonId) throw sourceChanged();
    return { lessonId: replacedLessonId, publicId: replacedLessonId, version };
  }
  if (approvedText && !data.centralText) {
    const [[text]] = await c.execute<RowDataPacket[]>(
      'SELECT tieuDe AS title,cacCau AS sentences FROM NguLieuHocPhan WHERE hocPhanId=?',
      [newTarget],
    );
    if (!text || text.title !== approvedText.title ||
      !isDeepStrictEqual(jsonValue(text.sentences), approvedText.sentences))
      throw new ConflictException('Ngữ liệu đích đã đổi so với lần gửi được duyệt. Cần gửi lại để duyệt đúng nội dung.');
  }
  if (data.centralText) {
    const [[current]] = await c.execute<RowDataPacket[]>(
      'SELECT tieuDe,cacCau,thongTinBoSung FROM NguLieuHocPhan WHERE hocPhanId=? FOR UPDATE',
      [newTarget],
    );
    if (!current)
      throw new ConflictException('Unit chưa có cấu trúc ngữ liệu.');
    const previous = {
      title: String(current.tieuDe),
      sentences: jsonValue<{ number: number; text: string }[]>(current.cacCau),
      notes: jsonValue<string[]>(current.thongTinBoSung),
    };
    if (
      previous.sentences.length &&
      !isDeepStrictEqual(previous, data.centralText)
    )
      throw new ConflictException(
        'Ngữ liệu Unit đã được công bố khác bản đang duyệt. Hãy tạo bản nháp từ Unit hiện hành.',
      );
    await c.execute(
      'UPDATE NguLieuHocPhan SET tieuDe=?,cacCau=?,thongTinBoSung=? WHERE hocPhanId=?',
      [
        data.centralText.title,
        JSON.stringify(data.centralText.sentences),
        JSON.stringify(data.centralText.notes),
        newTarget,
      ],
    );
  }
  const lessonId = randomUUID();
  const publicId = lessonId;
  await c.execute(
    `INSERT INTO BaiHoc (maBaiHoc,hocPhanId,maCongKhai,duongDan,soBaiHoc,tieuDe,moTa,thoiLuongDuKienPhut,phienBanNoiDung,trangThai,thuTu) VALUES (?,?,?,?,?,?,?,?,?,'SanSang',?)`,
    [
      lessonId,
      newTarget,
      publicId,
      publicId,
      `${unitNumber}.${nextOrder}`,
      data.title,
      lessonDescription(data),
      data.minutes,
      version,
      nextOrder,
    ],
  );
  await writeActivities(c, lessonId, data.activities);
  return { lessonId, publicId, version };
}

function lessonDescription(data: LessonDraft, previous?: LoadedLesson) {
  if (previous && previous.data.description === data.description && previous.data.objective === data.objective)
    return previous.description;
  return [data.description, data.objective ? `Mục tiêu: ${data.objective}` : ''].filter(Boolean).join('\n');
}

const activityKinds = {
  reading: 'Doc',
  choice: 'LuaChon',
  identify: 'NhanDien',
  fill: 'DienChoTrong',
  correct: 'SuaLoi',
  order: 'SapXep',
};

async function writeActivities(c: PoolConnection, lessonId: string, activities: DraftActivity[], previous?: LoadedLesson) {
  const fromSource = new Map(previous?.data.activities.map((data, index) => [data.id, { data, row: previous.activities[index] }]));
  for (const [index, activity] of activities.entries()) {
    const old = fromSource.get(activity.id);
    const base = old?.data.kind === activity.kind ? old : undefined;
    const id = randomUUID();
    let content = jsonValue<Record<string, unknown>>(base?.row.noiDungCongKhai) ?? {};
    if (!base || !isDeepStrictEqual(activity, base.data)) {
      content = {
        ...content,
        kind: activity.kind,
        prompt: activity.prompt,
        paragraphs: activity.paragraphs,
        markupVersion: activity.markupVersion,
        options: activity.options,
        groups: activity.groups,
        references: activity.references,
      };
      if (!isDeepStrictEqual(activity.paragraphs, base?.data.paragraphs)) delete content.pages;
    }
    await c.execute(
      'INSERT INTO HoatDongBaiHoc (maHoatDong,baiHocId,maCongKhai,loaiHoatDong,tieuDe,huongDan,goiY,noiDungCongKhai,thuTu) VALUES (?,?,?,?,?,?,?,?,?)',
      [id, lessonId, id, activityKinds[activity.kind], activity.title,
        base && base.data.prompt === activity.prompt ? base.row.huongDan : activity.prompt,
        base?.row.goiY ?? null, JSON.stringify(content), index + 1],
    );
    if (activity.kind === 'reading') continue;
    const sameAnswer = base && isDeepStrictEqual(base.data.accepted, activity.accepted)
      && isDeepStrictEqual(base.data.options, activity.options) && isDeepStrictEqual(base.data.groups, activity.groups);
    const answer = sameAnswer && base.row.dapAn != null ? jsonValue(base.row.dapAn) : { accepted: activity.accepted };
    const feedback = base && base.data.explanation === activity.explanation
      ? base.row.phanHoi
      : activity.explanation?.trim() ? { explanation: activity.explanation } : null;
    await c.execute(
      'INSERT INTO ChinhSachChamDiemHoatDong (hoatDongId,dapAn,phanHoi,soLanThuToiDa) VALUES (?,?,?,?)',
      [id, JSON.stringify(answer), feedback == null ? null : JSON.stringify(feedback), base?.row.soLanThuToiDa ?? 0],
    );
  }
}
