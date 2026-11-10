import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { openDatabase } from './connection.mjs';
import { migrationStatus } from './migrate.mjs';
import { schemaDescription, schemaHash } from './schema.mjs';
import { checkReference } from './cdm-b0/reference.mjs';
import { topicCatalogue } from '../dist/auth/topics.js';

// Read-only deployment preflight. There is intentionally no --apply option.
let c;
try {
  const { lock } = await checkReference();
  c = await openDatabase();
  const status = await migrationStatus(c);
  await c.query('SET TRANSACTION READ ONLY');
  await c.beginTransaction();
  const liveHash = schemaHash(await schemaDescription(c, status.database));
  const [codes] = await c.query(
    'SELECT DISTINCT chuDe AS code FROM LuaChonChuDeNguoiDung',
  );
  const allowed = new Set(topicCatalogue.map((t) => t.code));
  const unknown = codes.filter((r) => !allowed.has(r.code));
  const [[mismatch]] =
    await c.query(`SELECT COUNT(*) AS total FROM NhatKyQuanTriVaiTro n
    LEFT JOIN PhanCongVaiTro p ON p.maPhanCong=n.phanCongVaiTroId
    WHERE p.maPhanCong IS NULL OR NOT(n.taiKhoanDoiTuongId<=>p.taiKhoanId) OR NOT(n.vaiTroId<=>p.vaiTroId)`);
  const [[count]] = await c.query(
    'SELECT COUNT(*) AS choices FROM LuaChonChuDeNguoiDung',
  );
  const baseline = JSON.parse(
    await readFile(new URL('./schema-baseline.json', import.meta.url), 'utf8'),
  );
  const legacy =
    status.history.length === 11 && liveHash === lock.legacySchemaHash;
  const current =
    status.history.length === 12 && liveHash === baseline.schemaHash;
  const pending = status.pending.map((m) => m.name);
  const clean = unknown.length === 0 && Number(mismatch.total) === 0;
  let catalogueMatches = null;
  if (current) {
    const [rows] = await c.query(
      'SELECT maChuDe,tenChuDe FROM ChuDe ORDER BY maChuDe',
    );
    const expected = topicCatalogue
      .map((t) => ({ maChuDe: t.code, tenChuDe: t.name }))
      .sort((a, b) => a.maChuDe.localeCompare(b.maChuDe));
    catalogueMatches = JSON.stringify(rows) === JSON.stringify(expected);
  }
  const report = {
    readOnly: true,
    applicationExecutionAuthorized: false,
    cdmSha256: lock.sha256,
    applied: status.history.map((m) => m.name),
    pending,
    legacySchemaMatches: legacy,
    b1SchemaMatches: current,
    existingChoices: Number(count.choices),
    unknownTopicCodeCount: unknown.length,
    roleHistoryMismatchCount: Number(mismatch.total),
    catalogueMatches,
    technicallyReadyForSeparateApproval:
      legacy &&
      pending.length === 1 &&
      pending[0] === '012_cdm_topics.sql' &&
      clean,
    postApplyChecksPass:
      current && pending.length === 0 && clean && catalogueMatches === true,
  };
  await c.rollback();
  const dir = new URL(
    `../../../artifacts/verification/cdm-b1/preflight-${Date.now()}/`,
    import.meta.url,
  );
  await mkdir(dir, { recursive: true });
  await writeFile(new URL('result.json', dir), JSON.stringify(report, null, 2));
  console.log(
    JSON.stringify({
      ...report,
      report: fileURLToPath(new URL('result.json', dir)),
    }),
  );
  if (
    !report.technicallyReadyForSeparateApproval &&
    !report.postApplyChecksPass
  )
    process.exitCode = 1;
} catch (error) {
  console.error(
    error.code ? 'B1 preflight stopped: ' + error.code : error.message,
  );
  process.exitCode = 1;
} finally {
  if (c) await c.end();
}
