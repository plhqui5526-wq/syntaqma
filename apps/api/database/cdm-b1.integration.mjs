import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { databaseUrl, quoteIdentifier } from './connection.mjs';
import { runMigrations } from './migrate.mjs';
import { seedAccess } from './seed.mjs';
import { schemaDescription, schemaHash } from './schema.mjs';
import { checkReference } from './cdm-b0/reference.mjs';
import {
  createScratch,
  closeScratch,
  allowCreatedTables,
} from './cdm-b0/safety.mjs';
import {
  capture,
  restore,
  readBackup,
  dataSummary,
  assertForeignKeys,
} from './cdm-b0/snapshot.mjs';
import { rehearseUpgrade } from './cdm-b0/upgrade.mjs';
import { verifyRestoredApi } from './cdm-b0/restored-api.mjs';
import { extendLegacy, legacyEvents } from './cdm-b1/legacy-extension.mjs';
import { testContext } from './cdm-b1/context.mjs';
import { accountCases } from './cdm-b1/account-cases.mjs';

const application = databaseUrl();
const reportDir = new URL(
  `../../../artifacts/verification/cdm-b1/${Date.now()}/`,
  import.meta.url,
);
await mkdir(reportDir, { recursive: true });
const report = {
  scope: 'B1 test databases only',
  applicationMigrationApplied: false,
  checks: [],
  regression: [],
};
const check = (label) => {
  report.checks.push(label);
  console.log('PASS ' + label);
};
const targets = [];
let ctx;
async function target(delegated = false) {
  const t = await createScratch(application, delegated);
  targets.push(t);
  return t;
}
async function retire(t) {
  await closeScratch(t);
  targets.splice(targets.indexOf(t), 1);
}
const tableNames = (migrations) => [
  ...migrations.flatMap((m) =>
    [...m.sql.matchAll(/CREATE TABLE `([^`]+)`/g)].map((x) => x[1]),
  ),
  '_SyntaqmaMigration',
];
function preserved(before, after) {
  const a = dataSummary(before).filter(
    (t) => !t.name.toLowerCase().startsWith('_syntaqma'),
  );
  const b = dataSummary(after).filter(
    (t) =>
      t.name.toLowerCase() !== 'chude' &&
      !t.name.toLowerCase().startsWith('_syntaqma'),
  );
  assert.deepEqual(
    b,
    a,
    'Every legacy table value, including choices/timestamps/audits/submissions, must remain unchanged',
  );
}
try {
  const { lock, migrations } = await checkReference();
  assert.equal(migrations.length, 12);
  assert.equal(migrations.at(-1).name, '012_cdm_topics.sql');
  const old = await readBackup(
    new URL('./cdm-b0/fixtures/legacy-011.backup.json', import.meta.url),
  );
  const meta = JSON.parse(
    await readFile(
      new URL('./cdm-b0/fixtures/legacy-011.meta.json', import.meta.url),
      'utf8',
    ),
  );
  const cases = JSON.parse(
    await readFile(
      new URL('./cdm-b0/fixtures/legacy-011.api.json', import.meta.url),
      'utf8',
    ),
  );
  const source = await target();
  await restore(source, old);
  await extendLegacy(source.connection, meta);
  const expectedEvents = await legacyEvents(source.connection);
  ctx = await testContext(source);
  const legacyCookie = await ctx.cookie(meta.users.learner.id);
  const legacySession = await ctx.call(
    '/api/auth/session',
    undefined,
    legacyCookie,
  );
  assert.deepEqual(legacySession.data.user.survey.topics, [
    'CuocSongHangNgay',
    'HocTap',
    'CongViec',
  ]);
  await ctx.close();
  ctx = null;
  check(
    'B1-account-api: the pre-approval 011 schema remains readable without silently applying a migration',
  );
  const populated = await capture(source.connection);
  await retire(source);

  const upgraded = await target();
  const result = await rehearseUpgrade(
    upgraded,
    populated,
    lock.legacyMigrations,
    [migrations.at(-1)],
    ({ before, after }) => {
      preserved(before, after);
      return { allLegacyRowsPreserved: true };
    },
  );
  report.targetSchemaHash = result.after.schemaHash;
  report.upgradeLegacyTables = dataSummary(populated);
  assert.equal((await runMigrations(upgraded.connection)).applied, 0);
  const [catalogue] = await upgraded.connection.query(
    'SELECT maChuDe,tenChuDe FROM ChuDe ORDER BY maChuDe',
  );
  const { topicCatalogue } = await import('../dist/auth/topics.js');
  assert.deepEqual(
    catalogue,
    topicCatalogue
      .map((t) => ({ maChuDe: t.code, tenChuDe: t.name }))
      .sort((a, b) => a.maChuDe.localeCompare(b.maChuDe)),
  );
  assert.equal(
    (
      await upgraded.connection.query(
        'SELECT COUNT(*) AS n FROM LuaChonChuDeNguoiDung',
      )
    )[0][0].n,
    8,
  );
  assert.equal(await assertForeignKeys(upgraded.connection), 81);
  check(
    'B1-topics: populated 011→012 preserves all rows and timestamps, creates exactly eight catalogue entries, adds FK and reruns without duplicates',
  );
  await verifyRestoredApi(upgraded, meta, cases);
  check(
    'B1-account-api: eight frozen legacy responses and three unfinished lesson resumes remain compatible after B1',
  );
  ctx = await testContext(upgraded);
  const { AdministrationService } =
    await import('../dist/administration/administration.service.js');
  const admin = ctx.app.get(AdministrationService);
  assert.deepEqual((await admin.events()).events, expectedEvents);
  assert.ok(
    (await admin.events(meta.users.draft.id)).events.every(
      (e) => e.targetId === meta.users.draft.id,
    ),
  );
  // Deliberately wrong but valid legacy FK copies must not become the reader's
  // source of truth. This changes only synthetic test rows and is restored below.
  const c = upgraded.connection;
  await c.execute(
    "UPDATE NhatKyQuanTriVaiTro SET taiKhoanDoiTuongId=?,vaiTroId=(SELECT maVaiTro FROM VaiTro WHERE tenVaiTro='NguoiHoc')",
    [meta.users.writer.id],
  );
  assert.deepEqual((await admin.events()).events, expectedEvents);
  const { reportFacts } = await import('../dist/reports/reports.queries.js');
  const [facts] = await c.query(reportFacts('administrator'));
  for (const expected of expectedEvents.filter(
    (e) => e.actorName !== 'Khởi tạo cục bộ',
  )) {
    const fact = facts.find((f) => f.eventId === expected.id);
    assert.ok(fact);
    assert.equal(fact.subjectId, expected.targetId);
    assert.ok(
      fact.title.includes(
        expected.roleName === 'GiaoVien' ? 'Giáo viên' : 'Quản trị viên',
      ),
    );
  }
  await c.query(
    'UPDATE NhatKyQuanTriVaiTro n JOIN PhanCongVaiTro p ON p.maPhanCong=n.phanCongVaiTroId SET n.taiKhoanDoiTuongId=p.taiKhoanId,n.vaiTroId=p.vaiTroId',
  );
  assert.deepEqual((await admin.events()).events, expectedEvents);
  check(
    'B1-role-history: ended assignments, null actors, target filters and administrator reports read assignment relations, not stale legacy copies',
  );
  const samples = await accountCases(ctx, c, check);
  const [[profile]] = await c.execute(
    'SELECT maHoSoNguoiDung AS id FROM HoSoNguoiDung WHERE taiKhoanId=?',
    [samples.authenticated.user.id],
  );
  await assert.rejects(
    () =>
      c.execute(
        'INSERT INTO LuaChonChuDeNguoiDung (hoSoNguoiDungId,chuDe) VALUES (?,?)',
        [profile.id, 'not-in-catalogue'],
      ),
    { code: 'ER_NO_REFERENCED_ROW_2' },
  );
  await assert.rejects(
    () =>
      c.execute(
        'INSERT INTO LuaChonChuDeNguoiDung (hoSoNguoiDungId,chuDe) VALUES (?,?)',
        [profile.id, 'HocTap'],
      ),
    { code: 'ER_DUP_ENTRY' },
  );
  check(
    'B1-topics: database rejects an unknown topic and a duplicate profile/topic pair',
  );
  const oldHashes = dataSummary(result.after).find(
    (t) => t.name === 'phienbanbaiviet',
  );
  assert.deepEqual(
    dataSummary(await capture(c)).find((t) => t.name === 'phienbanbaiviet'),
    oldHashes,
  );
  check(
    'B1-role-history: registration and session changes do not alter submitted writing history',
  );
  await writeFile(
    new URL('./cdm-b1/browser-contracts.json', import.meta.url),
    JSON.stringify({ ...samples, catalogue, syntheticOnly: true }, null, 2) +
      '\n',
  );
  await ctx.close();
  ctx = null;
  await retire(upgraded);

  const fresh = await target();
  await allowCreatedTables(fresh, tableNames(migrations));
  await runMigrations(fresh.connection);
  assert.equal(
    schemaHash(await schemaDescription(fresh.connection, fresh.name)),
    report.targetSchemaHash,
  );
  await seedAccess(fresh.connection);
  ctx = await testContext(fresh);
  const [[missing]] = await fresh.connection.query(
    "SELECT * FROM ChuDe WHERE maChuDe='CongDong'",
  );
  await fresh.connection.query("DELETE FROM ChuDe WHERE maChuDe='CongDong'");
  try {
    const response = await ctx.call(
      '/api/auth/register',
      {
        displayName: 'Synthetic',
        email: 'b1-missing-topic@example.test',
        password: 'B1 test password!',
        survey: {
          purpose: null,
          confidence: null,
          studyTime: null,
          topics: ['CongDong'],
        },
      },
      null,
      { client: '192.0.2.50' },
    );
    assert.equal(response.status, 400);
    assert.equal(
      (await fresh.connection.query('SELECT COUNT(*) AS n FROM TaiKhoan'))[0][0]
        .n,
      0,
    );
  } finally {
    await fresh.connection.execute(
      'INSERT INTO ChuDe (maChuDe,tenChuDe) VALUES (?,?)',
      [missing.maChuDe, missing.tenChuDe],
    );
  }
  check(
    'B1-topics: catalogue is authoritative; a known API code absent from the database is rejected atomically',
  );
  await accountCases(ctx, fresh.connection, check);
  await ctx.close();
  ctx = null;
  await writeFile(
    new URL('./schema-baseline.json', import.meta.url),
    JSON.stringify(
      {
        migrations: migrations.map(({ name, checksum }) => ({
          name,
          checksum,
        })),
        schemaHash: report.targetSchemaHash,
      },
      null,
      2,
    ) + '\n',
  );
  check(
    'B1-topics: fresh install and populated upgrade have identical schema; baseline generated from the successful fresh test',
  );
  const preflight = spawn(
    process.execPath,
    [fileURLToPath(new URL('./cdm-b1-preflight.mjs', import.meta.url))],
    {
      cwd: fileURLToPath(new URL('../', import.meta.url)),
      env: { ...process.env, DATABASE_URL: fresh.url.toString() },
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  );
  let preflightOutput = '';
  preflight.stdout.on('data', (b) => {
    preflightOutput += b;
  });
  preflight.stderr.on('data', (b) => {
    preflightOutput += b;
  });
  const preflightExit = await new Promise((resolve, reject) => {
    preflight.on('error', reject);
    preflight.on('exit', resolve);
  });
  await writeFile(new URL('target-preflight.log', reportDir), preflightOutput);
  assert.equal(preflightExit, 0, 'B1 target post-apply preflight');
  assert.equal(JSON.parse(preflightOutput.trim()).postApplyChecksPass, true);
  check(
    'B1-topics: the actual read-only post-apply preflight validates the migrated schema and all catalogue labels on the test target',
  );
  await retire(fresh);

  for (const script of [
    'auth.integration.mjs',
    'administration.integration.mjs',
    'reports.integration.mjs',
  ]) {
    const t = await target(true);
    await allowCreatedTables(t, tableNames(migrations));
    const child = spawn(
      process.execPath,
      [fileURLToPath(new URL('./' + script, import.meta.url))],
      {
        cwd: fileURLToPath(new URL('../', import.meta.url)),
        env: {
          ...process.env,
          DATABASE_URL: application.toString(),
          TEST_DATABASE_URL: t.url.toString(),
          AI_FEEDBACK_ENABLED: 'false',
        },
        stdio: ['ignore', 'pipe', 'pipe'],
      },
    );
    let log = '';
    child.stdout.on('data', (b) => {
      log += b;
    });
    child.stderr.on('data', (b) => {
      log += b;
    });
    const exit = await new Promise((resolve, reject) => {
      child.on('exit', resolve);
      child.on('error', reject);
    });
    await writeFile(new URL(script + '.log', reportDir), log);
    assert.equal(exit, 0, script + ' failed; inspect test log');
    report.regression.push({
      script,
      passed: (log.match(/PASS /g) ?? []).length,
    });
    await retire(t);
    check(
      'B1-security: existing ' +
        script +
        ' passes on a safe fresh test database',
    );
  }
  report.gatesVerified = [
    'B1-topics',
    'B1-account-api',
    'B1-role-history',
    'B1-security',
  ];
} catch (error) {
  report.failure = error.code ?? error.message;
  await writeFile(
    new URL('failure.log', reportDir),
    error.stack ?? String(error),
  );
  console.error('B1 test failed; see local failure.log');
  process.exitCode = 1;
} finally {
  if (ctx) await ctx.close();
  report.cleanup = [];
  for (const t of targets.reverse()) {
    try {
      await closeScratch(t);
      report.cleanup.push(t.name);
    } catch (e) {
      report.cleanupFailure = e.message;
      process.exitCode = 1;
    }
  }
  await writeFile(
    new URL('result.json', reportDir),
    JSON.stringify(report, null, 2),
  );
  console.log(
    JSON.stringify({
      report: fileURLToPath(new URL('result.json', reportDir)),
      passed: report.checks.length,
      failed: !!report.failure || !!report.cleanupFailure,
    }),
  );
}
