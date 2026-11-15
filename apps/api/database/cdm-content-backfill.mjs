import { requireOwned } from './cdm-b0/safety.mjs';
import { readFile } from 'node:fs/promises';
import { isDeepStrictEqual } from 'node:util';
import { readBackup, capture } from './cdm-b0/snapshot.mjs';
import { identity } from './cdm-b0/safety.mjs';
import { migrationStatus } from './migrate.mjs';
import {
  mapProgressIdentity,
  identityMap,
} from '../src/learning/content-identity.ts';

// The test entry point requires an owned scratch DB. The application entry point
// requires separate approval plus a fresh checksum-verified backup of that DB.
export async function contentMappings(c) {
  const tables = [
    ['course', 'KhoaHoc', 'maKhoaHoc'],
    ['lesson', 'BaiHoc', 'maBaiHoc'],
    ['task', 'DeBaiViet', 'maDeBai'],
    ['rubric', 'BoTieuChiDanhGia', 'maBoTieuChi'],
    ['criterion', 'TieuChiDanhGia', 'maTieuChi'],
    ['level', 'MucDanhGia', 'maMucDanhGia'],
  ];
  const result = {};
  for (const [kind, table, pk] of tables) {
    const scope =
      kind === 'criterion'
        ? 'boTieuChiId'
        : kind === 'level'
          ? 'tieuChiId'
          : null;
    const [rows] = await c.query(
      `SELECT ${pk} AS id,maCongKhai AS legacyId${scope ? ',' + scope + ' AS scope' : ''} FROM ${table} ORDER BY ${pk}`,
    );
    // Use the DB's collation too: JS exact-string uniqueness alone misses a
    // PK/alias collision differing only in case or accents under MySQL collation.
    const [[collision]] = await c.query(
      `SELECT COUNT(*) AS n FROM ${table} a JOIN ${table} b ON a.${pk}=b.maCongKhai${scope ? ` AND a.${scope}=b.${scope}` : ''} WHERE a.${pk}<>b.${pk}`,
    );
    if (Number(collision.n)) throw new Error('AMBIGUOUS_CONTENT_ID');
    for (const group of scope
      ? Object.values(Object.groupBy(rows, (r) => r.scope))
      : [rows])
      identityMap(group);
    result[kind] = rows;
  }
  const [activities] = await c.query(
    'SELECT maHoatDong AS id,maCongKhai AS legacyId,baiHocId AS scope FROM HoatDongBaiHoc ORDER BY maHoatDong',
  );
  const [[activityCollision]] = await c.query(
    'SELECT COUNT(*) AS n FROM HoatDongBaiHoc a JOIN HoatDongBaiHoc b ON a.maHoatDong=b.maCongKhai AND a.baiHocId=b.baiHocId WHERE a.maHoatDong<>b.maHoatDong',
  );
  if (Number(activityCollision.n)) throw new Error('AMBIGUOUS_CONTENT_ID');
  for (const group of Object.values(Object.groupBy(activities, (r) => r.scope)))
    identityMap(group);
  result.activity = activities;
  const [[pathCollision]] = await c.query(
    'SELECT COUNT(*) AS n FROM BaiHoc a JOIN BaiHoc b ON a.maBaiHoc=b.duongDan OR a.maCongKhai=b.duongDan WHERE a.maBaiHoc<>b.maBaiHoc',
  );
  if (Number(pathCollision.n)) throw new Error('AMBIGUOUS_LEGACY_PATH');
  return result;
}
export async function backfillContent(target, { dryRun = false } = {}) {
  await requireOwned(target);
  return convertContent(target.connection, { dryRun });
}
export async function applyApprovedContentBackfill(
  c,
  { approved = false, backupFile } = {},
) {
  if (!approved || !backupFile)
    throw new Error(
      'APPLICATION_BACKFILL_REQUIRES_SEPARATE_APPROVAL_AND_BACKUP',
    );
  const backup = await readBackup(backupFile),
    actual = await identity(c);
  if (
    actual.server !== backup.database.server ||
    actual.name !== backup.database.name
  )
    throw new Error('BACKUP_DATABASE_IDENTITY_MISMATCH');
  if (Date.now() - Date.parse(backup.capturedAt) > 15 * 60 * 1000)
    throw new Error('BACKUP_NOT_FRESH');
  const status = await migrationStatus(c);
  const expected = JSON.parse(
    await readFile(new URL('./schema-baseline.json', import.meta.url), 'utf8'),
  );
  if (status.history.length !== expected.migrations.length || status.pending.length)
    throw new Error('EXPECTED_COMPLETED_TARGET_MIGRATIONS');
  const current = await capture(c);
  if (current.schemaHash !== expected.schemaHash)
    throw new Error('TARGET_SCHEMA_MISMATCH');
  const old = backup.tables.find(
      (t) => t.name.toLowerCase() === 'tiendobaihoc',
    ),
    now = current.tables.find((t) => t.name.toLowerCase() === 'tiendobaihoc');
  if (
    !isDeepStrictEqual(old.columns, now.columns) ||
    old.rows.length !== now.rows.length
  )
    throw new Error('PROGRESS_CHANGED_SINCE_BACKUP');
  const pk = old.columns.indexOf('maTienDoBaiHoc'),
    json = old.columns.indexOf('duLieuPhien'),
    lesson = old.columns.indexOf('baiHocId');
  const byId = new Map(now.rows.map((row) => [row[pk], row]));
  const mappings = await contentMappings(c);
  for (const row of old.rows) {
    const present = byId.get(row[pk]);
    if (
      !present ||
      !isDeepStrictEqual(
        row.filter((_, i) => i !== json),
        present.filter((_, i) => i !== json),
      )
    )
      throw new Error('PROGRESS_CHANGED_SINCE_BACKUP');
    const [[b]] = await c.execute(
      'SELECT maCongKhai AS legacyId,phienBanNoiDung AS legacyVersion FROM BaiHoc WHERE maBaiHoc=?',
      [row[lesson]],
    );
    const context = {
      format: 'pk',
      lesson: { id: row[lesson], legacyId: b.legacyId },
      course: { id: 'unused', legacyId: 'unused' },
      legacyVersion: b.legacyVersion,
      activities: mappings.activity.filter((a) => a.scope === row[lesson]),
    };
    if (
      !isDeepStrictEqual(
        mapProgressIdentity(JSON.parse(row[json]), context),
        mapProgressIdentity(JSON.parse(present[json]), context),
      )
    )
      throw new Error('PROGRESS_CHANGED_SINCE_BACKUP');
  }
  // Caller must keep application writers paused throughout this operation.
  return convertContent(c);
}
async function convertContent(c, { dryRun = false } = {}) {
  await c.beginTransaction();
  try {
    const mappings = await contentMappings(c);
    const [rows] =
      await c.query(`SELECT t.maTienDoBaiHoc AS id,t.baiHocId,t.duLieuPhien,b.phienBanNoiDung AS legacyVersion,k.maKhoaHoc AS courseId,k.maCongKhai AS courseLegacyId,b.maCongKhai AS lessonLegacyId,
      h.phienBanKhoaHocId AS lessonVersion,j.phienBanKhoaHocId AS journeyVersion
      FROM TienDoBaiHoc t JOIN BaiHoc b ON b.maBaiHoc=t.baiHocId JOIN HocPhan h ON h.maHocPhan=b.hocPhanId JOIN HanhTrinhHocTap j ON j.maHanhTrinh=t.hanhTrinhId
      JOIN PhienBanKhoaHoc p ON p.maPhienBanKhoaHoc=h.phienBanKhoaHocId JOIN KhoaHoc k ON k.maKhoaHoc=p.khoaHocId ORDER BY t.maTienDoBaiHoc FOR UPDATE`);
    const changes = [],
      failures = [];
    for (const row of rows) {
      try {
        if (row.lessonVersion !== row.journeyVersion)
          throw new Error('JOURNEY_VERSION_MISMATCH');
        const before =
          typeof row.duLieuPhien === 'string'
            ? JSON.parse(row.duLieuPhien)
            : row.duLieuPhien;
        const identity = {
          format: 'pk',
          lesson: { id: row.baiHocId, legacyId: row.lessonLegacyId },
          course: { id: row.courseId, legacyId: row.courseLegacyId },
          legacyVersion: row.legacyVersion,
          activities: mappings.activity.filter((a) => a.scope === row.baiHocId),
        };
        const after = mapProgressIdentity(before, identity);
        changes.push({ id: row.id, before, after, identity });
      } catch (e) {
        failures.push({ progressId: row.id, reason: e.message });
      }
    }
    if (failures.length) {
      const error = new Error('B2_BACKFILL_MAPPING_FAILED');
      error.failures = failures;
      throw error;
    }
    // Validate the entire batch before the first UPDATE. Leave revision, cursor
    // FK, answers history, timestamps and request keys exactly as stored.
    for (const item of changes)
      if (!dryRun && JSON.stringify(item.before) !== JSON.stringify(item.after))
        await c.execute(
          'UPDATE TienDoBaiHoc SET duLieuPhien=? WHERE maTienDoBaiHoc=?',
          [JSON.stringify(item.after), item.id],
        );
    if (dryRun) await c.rollback();
    else await c.commit();
    return {
      rows: changes.length,
      changed: changes.filter(
        (x) => JSON.stringify(x.before) !== JSON.stringify(x.after),
      ).length,
      dryRun,
      changes,
      mappings,
    };
  } catch (e) {
    await c.rollback();
    throw e;
  }
}
