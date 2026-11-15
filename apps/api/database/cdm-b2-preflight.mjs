import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { openDatabase } from './connection.mjs';
import { migrationStatus } from './migrate.mjs';
import { schemaDescription, schemaHash } from './schema.mjs';
import { checkReference } from './cdm-b0/reference.mjs';
import { contentMappings } from './cdm-content-backfill.mjs';
import { mapProgressIdentity } from '../src/learning/content-identity.ts';
let c;
try {
  const { lock, migrations } = await checkReference();
  const pinned = JSON.parse(
    await readFile(
      new URL('./cdm-b2/reference-012.json', import.meta.url),
      'utf8',
    ),
  );
  const baseline = JSON.parse(
    await readFile(new URL('./schema-baseline.json', import.meta.url), 'utf8'),
  );
  if (
    JSON.stringify(
      migrations.slice(0, 12).map(({ name, checksum }) => ({ name, checksum })),
    ) !== JSON.stringify(pinned.migrations)
  )
    throw new Error('Pinned 001-012 checksum mismatch');
  c = await openDatabase();
  const status = await migrationStatus(c);
  if (JSON.stringify(status.migrations.map(({ name, checksum }) => ({ name, checksum }))) !== JSON.stringify(baseline.migrations))
    throw new Error('Danh sách hoặc checksum migration đích khác bản đã kiểm thử.');
  await c.query('SET TRANSACTION READ ONLY');
  await c.beginTransaction();
  const hash = schemaHash(await schemaDescription(c, status.database));
  const mapping = await contentMappings(c);
  const [rows] = await c.query(
    `SELECT t.maTienDoBaiHoc AS id,t.duLieuPhien,b.maBaiHoc AS lessonId,b.maCongKhai AS legacyId,b.phienBanNoiDung AS legacyVersion,h.phienBanKhoaHocId AS lessonVersion,j.phienBanKhoaHocId AS journeyVersion FROM TienDoBaiHoc t JOIN BaiHoc b ON b.maBaiHoc=t.baiHocId JOIN HocPhan h ON h.maHocPhan=b.hocPhanId JOIN HanhTrinhHocTap j ON j.maHanhTrinh=t.hanhTrinhId`,
  );
  const failures = [];
  const [[wrongContext]] = await c.query(`
    SELECT
      (SELECT COUNT(*) FROM TienDoBaiHoc p JOIN HoatDongBaiHoc a
       ON a.maHoatDong=p.hoatDongHienTaiId WHERE a.baiHocId<>p.baiHocId) AS cursors,
      (SELECT COUNT(*) FROM LanTraLoiHoatDong l JOIN TienDoBaiHoc p
       ON p.maTienDoBaiHoc=l.tienDoBaiHocId JOIN HoatDongBaiHoc a
       ON a.maHoatDong=l.hoatDongId WHERE a.baiHocId<>p.baiHocId) AS answers
  `);
  if (Number(wrongContext.cursors) || Number(wrongContext.answers))
    throw new Error('Tiến độ có con trỏ hoặc lượt trả lời khác bài. Cần đối chiếu trước khi chuyển.');
  const [[integrity]] = await c.query(`
    SELECT
      (SELECT COUNT(*) FROM BaiNopViet n JOIN PhienBanBaiViet p
       ON p.maPhienBan=n.phienBanBaiVietId WHERE p.hoSoBaiVietId<>n.hoSoBaiVietId) AS wrongWorkspace,
      (SELECT COUNT(*) FROM KetQuaTieuChi k JOIN MucDanhGia m
       ON m.maMucDanhGia=k.mucDanhGiaId WHERE m.tieuChiId<>k.tieuChiId) AS wrongLevel,
      (SELECT COUNT(*) FROM LanGoiYAI r JOIN CongViec j
       ON j.maCongViec=r.congViecId WHERE j.loai<>'writing' OR NOT(j.baiNopId <=> r.baiNopId)) AS wrongAiSource,
      (SELECT COUNT(*) FROM HanMucGoiYAI q LEFT JOIN LanGoiYAI r
       ON r.maLanGoi=q.lanDangXuLy WHERE q.lanDangXuLy IS NOT NULL AND r.maLanGoi IS NULL) AS orphanQuota
  `);
  let pendingConversion = 0;
  for (const row of rows) {
    try {
      if (row.lessonVersion !== row.journeyVersion)
        throw new Error('JOURNEY_VERSION_MISMATCH');
      const state =
        typeof row.duLieuPhien === 'string'
          ? JSON.parse(row.duLieuPhien)
          : row.duLieuPhien;
      const next = mapProgressIdentity(state, {
        format: 'pk',
        lesson: { id: row.lessonId, legacyId: row.legacyId },
        course: { id: 'unused', legacyId: 'unused' },
        legacyVersion: row.legacyVersion,
        activities: mapping.activity.filter((a) => a.scope === row.lessonId),
      });
      if (JSON.stringify(next) !== JSON.stringify(state)) pendingConversion++;
    } catch (e) {
      failures.push({ progressId: row.id, reason: e.message });
    }
  }
  const [[missing]] = await c.query(
    'SELECT COUNT(*) AS n FROM KhoaHoc k WHERE NOT EXISTS(SELECT 1 FROM PhienBanKhoaHoc p WHERE p.khoaHocId=k.maKhoaHoc)',
  );
  const pending = status.pending.map((m) => m.name);
  const result = {
    readOnly: true,
    applicationMigrationApproved: false,
    cdmSha256: lock.sha256,
    applied: status.history.map((m) => m.name),
    pending,
    schemaHash: hash,
    pinned012Matches:
      status.history.length === 12 && hash === pinned.schemaHash,
    targetSchemaMatches:
      status.history.length === baseline.migrations.length && hash === baseline.schemaHash,
    mappingCounts: Object.fromEntries(
      Object.entries(mapping).map(([k, v]) => [k, v.length]),
    ),
    progressRows: rows.length,
    progressRowsPendingConversion: pendingConversion,
    unmappedProgressCount: failures.length,
    coursesWithoutVersion: Number(missing.n),
    integrity,
    eligibleForSeparateApplicationApproval:
      status.history.length === 12 &&
      hash === pinned.schemaHash &&
      JSON.stringify(pending) === JSON.stringify(baseline.migrations.slice(12).map((m) => m.name)) &&
      failures.length === 0 &&
      Object.values(integrity).every((count) => Number(count) === 0),
    postApplyChecksPass:
      status.history.length === baseline.migrations.length &&
      hash === baseline.schemaHash &&
      pending.length === 0 &&
      failures.length === 0 &&
      Object.values(integrity).every((count) => Number(count) === 0) &&
      pendingConversion === 0 &&
      Number(missing.n) === 0,
  };
  await c.rollback();
  const dir = new URL(
    `../../../artifacts/verification/cdm-b2/preflight-${Date.now()}/`,
    import.meta.url,
  );
  await mkdir(dir, { recursive: true });
  await writeFile(
    new URL('result.json', dir),
    JSON.stringify({ ...result, failures }, null, 2),
  );
  console.log(
    JSON.stringify({
      ...result,
      report: fileURLToPath(new URL('result.json', dir)),
    }),
  );
  if (
    !result.eligibleForSeparateApplicationApproval &&
    !result.postApplyChecksPass
  )
    process.exitCode = 1;
} catch (e) {
  console.error(
    e.code ? 'B2 read-only preflight stopped: ' + e.code : e.message,
  );
  process.exitCode = 1;
} finally {
  if (c) await c.end();
}
