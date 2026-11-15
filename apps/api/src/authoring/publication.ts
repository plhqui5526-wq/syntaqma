import { ConflictException } from '@nestjs/common';
import { isDeepStrictEqual } from 'node:util';
import { jsonValue } from '../learning/learning.contracts.js';
import { randomUUID } from 'node:crypto';
import type { PoolConnection, RowDataPacket } from 'mysql2/promise';
import type { LessonDraft } from './authoring.validation.js';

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
export async function cloneCourse(c: PoolConnection, targetUnitId: string) {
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
      const publicId = newLesson;
      lessonMap.set(lesson.maBaiHoc, newLesson);
      await copyRow(c, 'BaiHoc', lesson, {
        maBaiHoc: newLesson,
        hocPhanId: newUnit,
        maCongKhai: publicId,
        duongDan: publicId,
        phienBanNoiDung: version,
      });
      if (newTarget === newUnit)
        nextOrder = Math.max(nextOrder, lesson.thuTu + 1);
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
) {
  const { newTarget, unitNumber, nextOrder, version } = await cloneCourse(
    c,
    targetUnitId,
  );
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
      [data.description, `Mục tiêu: ${data.objective}`]
        .filter(Boolean)
        .join('\n'),
      data.minutes,
      version,
      nextOrder,
    ],
  );
  const kinds = {
    reading: 'Doc',
    choice: 'LuaChon',
    identify: 'NhanDien',
    fill: 'DienChoTrong',
    correct: 'SuaLoi',
    order: 'SapXep',
  };
  for (const [index, a] of data.activities.entries()) {
    const id = randomUUID();
    const content = {
      kind: a.kind,
      prompt: a.prompt,
      paragraphs: a.paragraphs,
      options: a.options,
      groups: a.groups,
      references: a.references,
    };
    await c.execute(
      'INSERT INTO HoatDongBaiHoc (maHoatDong,baiHocId,maCongKhai,loaiHoatDong,tieuDe,huongDan,noiDungCongKhai,thuTu) VALUES (?,?,?,?,?,?,?,?)',
      [
        id,
        lessonId,
        id,
        kinds[a.kind],
        a.title,
        a.prompt,
        JSON.stringify(content),
        index + 1,
      ],
    );
    if (a.kind !== 'reading')
      await c.execute(
        'INSERT INTO ChinhSachChamDiemHoatDong (hoatDongId,dapAn,soLanThuToiDa) VALUES (?,?,0)',
        [id, JSON.stringify({ accepted: a.accepted })],
      );
  }
  return { lessonId, publicId, version };
}
