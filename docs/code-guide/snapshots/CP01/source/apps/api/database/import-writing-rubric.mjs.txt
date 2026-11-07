import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { openDatabase } from './connection.mjs';
import { migrationStatus } from './migrate.mjs';

export const readWritingRubric = async () =>
  JSON.parse(
    await readFile(
      new URL('./content/paragraph-writing-v1.json', import.meta.url),
      'utf8',
    ),
  );

// Import the existing rubric verbatim. Never rewrite an existing version or the Word task.
export async function importWritingRubric(connection, source) {
  source ??= await readWritingRubric();
  await connection.beginTransaction();
  try {
    const [existing] = await connection.execute(
      'SELECT * FROM BoTieuChiDanhGia WHERE maCongKhai = ? FOR UPDATE',
      [source.publicId],
    );
    let id = existing[0]?.maBoTieuChi;
    if (id) {
      const [criteria] = await connection.execute(
        'SELECT * FROM TieuChiDanhGia WHERE boTieuChiId = ? ORDER BY thuTu',
        [id],
      );
      if (
        existing[0].tieuDe !== source.title ||
        existing[0].moTa !== source.description ||
        existing[0].soPhienBan !== source.version ||
        criteria.length !== source.criteria.length
      )
        throw new Error('Bộ tiêu chí đã khác nguồn. Cần một phiên bản mới.');
      for (const [index, criterion] of criteria.entries()) {
        const expected = source.criteria[index];
        if (
          criterion.maCongKhai !== expected.code ||
          criterion.tieuDe !== expected.title ||
          criterion.moTa !== expected.description ||
          criterion.thuTu !== expected.order
        )
          throw new Error('Tiêu chí đã khác nguồn. Cần một phiên bản mới.');
        const [levels] = await connection.execute(
          'SELECT maCongKhai AS code, nhan AS label, moTa AS description, diem AS score, thuTu AS `order` FROM MucDanhGia WHERE tieuChiId = ? ORDER BY thuTu',
          [criterion.maTieuChi],
        );
        if (JSON.stringify(levels) !== JSON.stringify(source.levels))
          throw new Error('Mức đánh giá đã khác nguồn. Cần một phiên bản mới.');
      }
    } else {
      id = randomUUID();
      await connection.execute(
        'INSERT INTO BoTieuChiDanhGia (maBoTieuChi, maCongKhai, soPhienBan, tieuDe, moTa) VALUES (?, ?, ?, ?, ?)',
        [id, source.publicId, source.version, source.title, source.description],
      );
      for (const criterion of source.criteria) {
        const criterionId = randomUUID();
        await connection.execute(
          'INSERT INTO TieuChiDanhGia (maTieuChi, boTieuChiId, maCongKhai, tieuDe, moTa, thuTu) VALUES (?, ?, ?, ?, ?, ?)',
          [
            criterionId,
            id,
            criterion.code,
            criterion.title,
            criterion.description,
            criterion.order,
          ],
        );
        for (const level of source.levels)
          await connection.execute(
            'INSERT INTO MucDanhGia (maMucDanhGia, tieuChiId, maCongKhai, nhan, moTa, diem, thuTu) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [
              randomUUID(),
              criterionId,
              level.code,
              level.label,
              level.description,
              level.score,
              level.order,
            ],
          );
      }
    }
    // Link only the imported Unit 1 self-introduction task, before anyone starts writing.
    const [tasks] = await connection.query(
      "SELECT * FROM DeBaiViet WHERE maCongKhai = 'writing-1-unit-1-docx-v4-writing' FOR UPDATE",
    );
    const task = tasks[0];
    if (!task) throw new Error('Cần nhập Writing 1 Unit 1 trước.');
    if (task.boTieuChiDanhGiaId && task.boTieuChiDanhGiaId !== id)
      throw new Error('Đề đã dùng một bộ tiêu chí khác.');
    if (!task.boTieuChiDanhGiaId) {
      const [[{ count }]] = await connection.execute(
        'SELECT COUNT(*) AS count FROM HoSoBaiViet WHERE deBaiId = ?',
        [task.maDeBai],
      );
      if (count)
        throw new Error(
          'Đã có người mở bài viết. Cần tạo phiên bản đề mới để gắn tiêu chí.',
        );
      await connection.execute(
        'UPDATE DeBaiViet SET boTieuChiDanhGiaId = ? WHERE maDeBai = ?',
        [id, task.maDeBai],
      );
    }
    await connection.commit();
    return {
      rubric: source.publicId,
      criteria: source.criteria.length,
      levels: source.criteria.length * source.levels.length,
      taskLinked: true,
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  }
}

if (
  process.argv[1]?.replaceAll('\\', '/').endsWith('/import-writing-rubric.mjs')
) {
  let connection;
  try {
    connection = await openDatabase();
    const state = await migrationStatus(connection);
    if (!state.managed || state.pending.length)
      throw new Error('Cần áp dụng migration trước.');
    console.log(JSON.stringify(await importWritingRubric(connection)));
  } catch (error) {
    console.error(
      error.sqlMessage
        ? `MySQL: ${error.code}. Không nhập tiêu chí.`
        : error.message,
    );
    process.exitCode = 1;
  } finally {
    if (connection) await connection.end();
  }
}
