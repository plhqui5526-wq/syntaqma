import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { openDatabase } from './connection.mjs';
import { migrationStatus } from './migrate.mjs';
import { importWritingRubric } from './import-writing-rubric.mjs';

const kinds = {
  reading: 'Doc',
  choice: 'LuaChon',
  identify: 'NhanDien',
  fill: 'DienChoTrong',
  correct: 'SuaLoi',
  order: 'SapXep',
};

export async function readUnitPackage(
  file = new URL('./content/writing-1-unit-1.json', import.meta.url),
) {
  const content = JSON.parse(await readFile(file, 'utf8'));
  if (
    content.schemaVersion !== 1 ||
    !content.course?.id ||
    !content.version ||
    !content.unit?.id ||
    !content.lessons?.length
  ) {
    throw new Error('Gói nội dung thiếu cấu trúc khóa học/Unit/bài học.');
  }
  const ids = new Set();
  const sentences = content.unit.centralText.sentences;
  if (
    !sentences?.length ||
    sentences.some((s, i) => s.number !== i + 1 || !s.text)
  )
    throw new Error('Số câu của ngữ liệu chưa hợp lệ.');
  for (const lesson of content.lessons) {
    if (ids.has(lesson.id) || !lesson.activities?.length)
      throw new Error('Mã bài bị trùng hoặc thiếu hoạt động.');
    ids.add(lesson.id);
    const activityIds = new Set();
    for (const activity of lesson.activities) {
      if (!kinds[activity.kind] || activityIds.has(activity.id))
        throw new Error('Loại hoặc mã hoạt động không hợp lệ.');
      activityIds.add(activity.id);
      if (activity.kind !== 'reading' && !activity.answer?.accepted?.length)
        throw new Error('Câu hỏi thiếu đáp án nguồn.');
      if (
        activity.kind === 'choice' &&
        !activity.options.some((o) => o.id === activity.answer.accepted[0])
      )
        throw new Error('Đáp án không nằm trong lựa chọn.');
      if (
        activity.kind === 'order' &&
        JSON.stringify([...activity.answer.accepted].sort()) !==
          JSON.stringify(activity.groups.map((g) => g.id).sort())
      )
        throw new Error('Đáp án sắp xếp không khớp nhóm từ.');
      if (
        (activity.references ?? []).some(
          (n) => !sentences.some((s) => s.number === n),
        )
      )
        throw new Error('Dẫn chiếu câu không tồn tại.');
    }
  }
  return content;
}

export async function importUnit(connection, content, { rubricId = null } = {}) {
  const checksum = createHash('sha256')
    .update(JSON.stringify(content))
    .digest('hex');
  const courseId = `content:${content.course.id}`;
  const versionId = `${courseId}:${content.version}`;
  const unitId = `${versionId}:${content.unit.id}`;
  await connection.beginTransaction();
  try {
    await connection.execute(
      `INSERT INTO KhoaHoc (maKhoaHoc, maCongKhai, tenKhoaHoc, thuTu)
      VALUES (?, ?, ?, 1) ON DUPLICATE KEY UPDATE maKhoaHoc = maKhoaHoc`,
      [courseId, content.course.id, content.course.title],
    );
    const [[course]] = await connection.execute(
      'SELECT maKhoaHoc FROM KhoaHoc WHERE maKhoaHoc = ? FOR UPDATE',
      [courseId],
    );
    if (course.maKhoaHoc !== courseId)
      throw new Error('Mã khóa học đang thuộc dữ liệu khác; không tự ghi đè.');
    const [existing] = await connection.execute(
      'SELECT nguonNhap FROM HocPhan WHERE maHocPhan = ?',
      [unitId],
    );
    if (existing.length) {
      const source =
        typeof existing[0].nguonNhap === 'string'
          ? JSON.parse(existing[0].nguonNhap)
          : existing[0].nguonNhap;
      if (source?.packageChecksum !== checksum)
        throw new Error(
          'Nội dung đã nhập khác gói hiện tại. Hãy tạo phiên bản mới để giữ tiến độ.',
        );
      await connection.commit();
      return { imported: false, lessons: content.lessons.length, checksum };
    }
    await connection.execute(
      `INSERT INTO PhienBanKhoaHoc (maPhienBanKhoaHoc, khoaHocId, soPhienBan, trangThai, thoiDiemXuatBan)
      VALUES (?, ?, ?, 'DaXuatBan', NOW(3)) ON DUPLICATE KEY UPDATE maPhienBanKhoaHoc = maPhienBanKhoaHoc`,
      [versionId, courseId, content.version],
    );
    await connection.execute(
      `INSERT INTO HocPhan (maHocPhan, phienBanKhoaHocId, maCongKhai, tenHocPhan, thuTu, nguonNhap) VALUES (?, ?, ?, ?, ?, ?)`,
      [
        unitId,
        versionId,
        content.unit.id,
        content.unit.title,
        content.unit.number,
        JSON.stringify({ ...content.source, packageChecksum: checksum }),
      ],
    );
    const { title, sentences } = content.unit.centralText;
    const readingContext = [title, ...sentences.map(({ number, text }) => `${number}. ${text}`), ...content.unit.notes]
      .filter(Boolean).join('\n');
    const task = content.unit.writingTask;
    await connection.execute(
      `INSERT INTO DeBaiViet (maDeBai, khoaHocId, hocPhanId, maCongKhai, tieuDe, deBai, huongDan, soCauToiThieu, soCauToiDa, yeuCau, boTieuChiDanhGiaId, doanThamKhao, thoiDiemCapNhat)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(3))`,
      [
        `${unitId}:writing`,
        courseId,
        unitId,
        `${content.course.id}-${content.unit.id}-${content.version}-writing`,
        task.title,
        task.prompt,
        task.requirements.join('\n'),
        task.minSentences,
        task.maxSentences,
        JSON.stringify(task.requirements),
        rubricId,
        readingContext,
      ],
    );
    for (const [index, lesson] of content.lessons.entries()) {
      const lessonId = `${unitId}:${lesson.id}`;
      await connection.execute(
        `INSERT INTO BaiHoc (maBaiHoc, hocPhanId, maCongKhai, duongDan, soBaiHoc, tieuDe, moTa, thoiLuongDuKienPhut, phienBanNoiDung, trangThai, thuTu)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'SanSang', ?)`,
        [
          lessonId,
          unitId,
          lesson.id,
          lesson.id,
          lesson.number,
          lesson.title,
          lesson.notes.join('\n'),
          lesson.estimatedMinutes,
          content.version,
          index + 1,
        ],
      );
      for (const [position, activity] of lesson.activities.entries()) {
        const activityId = `${lessonId}:${activity.id}`;
        // Never put answer keys in the public JSON column.
        const { answer, references, ...publicContent } = activity;
        publicContent.readingContext = references?.length
          ? `${readingContext}\nCác câu đang được khai thác: ${references.join(', ')}.`
          : readingContext;
        await connection.execute(
          `INSERT INTO HoatDongBaiHoc (maHoatDong, baiHocId, maCongKhai, loaiHoatDong, tieuDe, huongDan, noiDungCongKhai, thuTu)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            activityId,
            lessonId,
            activity.id,
            kinds[activity.kind],
            activity.title,
            activity.prompt ?? 'Đọc và đối chiếu với ngữ liệu trung tâm.',
            JSON.stringify(publicContent),
            position + 1,
          ],
        );
        if (answer)
          await connection.execute(
            `INSERT INTO ChinhSachChamDiemHoatDong (hoatDongId, dapAn, soLanThuToiDa) VALUES (?, ?, 0)`,
            [activityId, JSON.stringify(answer)],
          );
      }
    }
    await connection.commit();
    return { imported: true, lessons: content.lessons.length, checksum };
  } catch (error) {
    await connection.rollback();
    throw error;
  }
}

if (process.argv[1]?.replaceAll('\\', '/').endsWith('/import-unit.mjs')) {
  let connection;
  try {
    const content = await readUnitPackage();
    if (!process.argv.includes('--apply')) {
      console.log(
        JSON.stringify({
          valid: true,
          mode: 'check',
          lessons: content.lessons.length,
          activities: content.lessons.reduce(
            (n, l) => n + l.activities.length,
            0,
          ),
        }),
      );
    } else {
      connection = await openDatabase();
      const state = await migrationStatus(connection);
      if (!state.managed || state.pending.length)
        throw new Error('Cần áp dụng các migration trước khi nhập nội dung.');
      const options = process.argv.includes('--with-rubric')
        ? await importWritingRubric(connection)
        : {};
      console.log(JSON.stringify(await importUnit(connection, content, options)));
    }
  } catch (error) {
    console.error(
      error.sqlMessage
        ? `MySQL: ${error.code}. Không nhập nội dung.`
        : error.message,
    );
    process.exitCode = 1;
  } finally {
    if (connection) await connection.end();
  }
}
