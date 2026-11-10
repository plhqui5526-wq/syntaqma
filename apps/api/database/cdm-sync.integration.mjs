import assert from 'node:assert/strict';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import { databaseUrl } from './connection.mjs';
import { runMigrations, validateHistory } from './migrate.mjs';
import { checkReference } from './cdm-b0/reference.mjs';
import {
  createScratch,
  closeScratch,
  allowCreatedTables,
} from './cdm-b0/safety.mjs';
import {
  capture,
  writeBackup,
  readBackup,
  restore,
  assertSameData,
  dataSummary,
} from './cdm-b0/snapshot.mjs';
import { rehearseUpgrade } from './cdm-b0/upgrade.mjs';
import { populateLegacyFixture, contractCases } from './cdm-b0/fixture.mjs';
import { verifyRestoredApi } from './cdm-b0/restored-api.mjs';

const record = process.argv.includes('--record-legacy-fixture');
if (process.argv.slice(2).some((f) => f !== '--record-legacy-fixture'))
  throw new Error('Unsupported B0 option.');
const base = new URL('./cdm-b0/fixtures/', import.meta.url);
const reportDir = new URL(
  `../../../artifacts/verification/cdm-b0/rehearsal-${Date.now()}-${randomBytes(4).toString('hex')}/`,
  import.meta.url,
);
const owned = [];
const originalUrl = databaseUrl();
const originalTest = process.env.TEST_DATABASE_URL;
const report = {
  scope: 'B0 only',
  applicationMutations: false,
  targetB1toB8MigrationsExecuted: false,
  checks: [],
  cleanedScratch: [],
};
const pass = (label) => {
  report.checks.push(label);
  console.log('PASS B0: ' + label);
};
let ctx;
async function scratch(delegated = false) {
  const t = await createScratch(originalUrl, delegated);
  owned.push(t);
  return t;
}
async function retire(target) {
  await closeScratch(target);
  report.cleanedScratch.push(target.name);
  owned.splice(owned.indexOf(target), 1);
}
try {
  const { lock, migrations } = await checkReference();
  if (migrations.length !== lock.legacyMigrations.length)
    throw new Error(
      'This B0 baseline runner does not execute pending B1-B8 migrations. Use an approved step test with rehearseUpgrade.',
    );
  await mkdir(reportDir, { recursive: true });
  let snapshot, meta, cases;
  if (record) {
    // Never overwrite an established legacy fixture. Recording is a B0 setup
    // action, not part of each future test run.
    try {
      await readFile(new URL('legacy-011.backup.json', base));
      throw new Error('Legacy fixture already exists; refusing overwrite.');
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    const source = await scratch(true);
    await allowCreatedTables(source, [
      ...migrations.flatMap((m) =>
        [...m.sql.matchAll(/CREATE TABLE `([^`]+)`/g)].map((x) => x[1]),
      ),
      '_SyntaqmaMigration',
    ]);
    process.env.TEST_DATABASE_URL = source.url.toString();
    process.env.AI_FEEDBACK_ENABLED = 'false';
    const { acceptanceContext } = await import('./acceptance-context.mjs');
    ctx = await acceptanceContext();
    meta = await populateLegacyFixture(ctx);
    cases = await contractCases(ctx, meta);
    snapshot = await capture(ctx.c);
    await mkdir(base, { recursive: true });
    await writeBackup(new URL('legacy-011.backup.json', base), snapshot);
    await writeFile(
      new URL('legacy-011.meta.json', base),
      JSON.stringify(meta, null, 2),
      { flag: 'wx' },
    );
    await writeFile(
      new URL('legacy-011.api.json', base),
      JSON.stringify(cases, null, 2),
      { flag: 'wx' },
    );
    await ctx.close();
    ctx = null;
    await retire(source);
    pass(
      'existing end-to-end workflows produce a synthetic populated legacy fixture',
    );
  }
  process.env.TEST_DATABASE_URL =
    originalTest ?? process.env.SHADOW_DATABASE_URL;
  snapshot = await readBackup(new URL('legacy-011.backup.json', base));
  meta = JSON.parse(
    await readFile(new URL('legacy-011.meta.json', base), 'utf8'),
  );
  cases = JSON.parse(
    await readFile(new URL('legacy-011.api.json', base), 'utf8'),
  );
  assert.equal(meta.containsRealUserData, false);
  assert.equal(snapshot.schemaHash, lock.legacySchemaHash);
  const restored = await scratch();
  const result = await rehearseUpgrade(
    restored,
    snapshot,
    lock.legacyMigrations,
    [],
    ({ after }) => {
      assertSameData(snapshot, after);
      return { exactLegacyRowsAndSchema: true };
    },
  );
  assertSameData(snapshot, result.after);
  pass(
    'backup read from disk restores every row/value and schema, including private feedback and submitted history',
  );
  await assert.rejects(() => restore(restored, snapshot), /must be empty/);
  assertSameData(snapshot, await capture(restored.connection));
  pass('restore refuses an occupied test target without changing its rows');
  assert.equal((await runMigrations(restored.connection)).applied, 0);
  assertSameData(snapshot, await capture(restored.connection));
  pass(
    'migration runner is a no-op on a populated 001-011 database; no row or migration history changes',
  );
  const apiVerification = await verifyRestoredApi(restored, meta, cases);
  report.apiCases = apiVerification.cases;
  report.resumedLessons = apiVerification.resumedLessons;
  pass(
    'eight current API responses and three unfinished lesson resumes match after restore (observation durations excluded)',
  );
  await retire(restored);
  const fresh = await scratch();
  await allowCreatedTables(fresh, [
    ...migrations.flatMap((m) =>
      [...m.sql.matchAll(/CREATE TABLE `([^`]+)`/g)].map((x) => x[1]),
    ),
    '_SyntaqmaMigration',
  ]);
  await runMigrations(fresh.connection);
  assert.equal(
    (await capture(fresh.connection)).schemaHash,
    snapshot.schemaHash,
  );
  pass(
    'empty install and restored populated legacy install have the same schema',
  );
  await retire(fresh);
  const broken = await scratch();
  const corrupt = structuredClone(snapshot);
  const profile = corrupt.tables.find(
    (t) => t.name.toLowerCase() === 'hosonguoidung',
  );
  profile.rows[0][profile.columns.indexOf('taiKhoanId')] = 'b0-missing-account';
  await assert.rejects(() => restore(broken, corrupt), /Foreign-key orphan/);
  pass(
    'restore validates all foreign keys after bulk load and rejects an orphan, even after FOREIGN_KEY_CHECKS is re-enabled',
  );
  await retire(broken);
  const interrupted = await scratch();
  await allowCreatedTables(interrupted, ['_B0RecoveryProbe']);
  const probe = {
    name: '999_b0_failure_probe.sql',
    checksum: '0'.repeat(64),
    sql: 'CREATE TABLE `_B0RecoveryProbe` (id INT PRIMARY KEY); B0_INTENTIONAL_INVALID_SQL',
  };
  await assert.rejects(
    () =>
      rehearseUpgrade(
        interrupted,
        snapshot,
        lock.legacyMigrations,
        [probe],
        () => ({}),
      ),
    (e) => !!e.code,
  );
  const [probeTables] = await interrupted.connection.query(
    "SHOW TABLES LIKE '_b0recoveryprobe'",
  );
  assert.equal(probeTables.length, 1);
  const [history] = await interrupted.connection.query(
    'SELECT name,checksum,appliedAt FROM `_SyntaqmaMigration` ORDER BY name',
  );
  assert.equal(history.at(-1).appliedAt, null);
  assert.throws(
    () => validateHistory([...lock.legacyMigrations, probe], history),
    /gián đoạn/,
  );
  pass(
    'synthetic interrupted DDL keeps its failure marker; no false rollback or automatic baseline is claimed',
  );
  await retire(interrupted);
  const historical = await scratch(true);
  await allowCreatedTables(
    historical,
    migrations.flatMap((m) =>
      [...m.sql.matchAll(/CREATE TABLE `([^`]+)`/g)].map((x) => x[1]),
    ),
  );
  const child = spawn(
    process.execPath,
    [
      fileURLToPath(
        new URL('./assignments-migration.integration.mjs', import.meta.url),
      ),
    ],
    {
      cwd: fileURLToPath(new URL('../', import.meta.url)),
      env: {
        ...process.env,
        DATABASE_URL: originalUrl.toString(),
        TEST_DATABASE_URL: historical.url.toString(),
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
    child.on('error', reject);
    child.on('exit', resolve);
  });
  await writeFile(new URL('historical-upgrade.log', reportDir), log);
  assert.equal(
    exit,
    0,
    'Historical populated upgrade failed; see local test log.',
  );
  pass(
    'actual historical 007→008→009 migrations preserve populated writing/review/approval data and backfill jobs/activity',
  );
  await retire(historical);
  report.syntheticTables = dataSummary(snapshot);
  report.partialLessonScenarios = meta.partials.map(({ mode }) => mode);
  report.legacyFixtureBoundary = meta.schemaThrough;
  report.targetMigrationVerification =
    'Not run: B1-B8 code and migrations are not approved or implemented.';
} catch (error) {
  if (error.code === 'ERR_ASSERTION')
    await writeFile(
      new URL('assertion-details.log', reportDir),
      error.stack ?? error.message,
    );
  report.failure = error.code ? `B0 test error ${error.code}` : error.message;
  console.error(report.failure);
  process.exitCode = 1;
} finally {
  if (ctx) await ctx.close();
  process.env.DATABASE_URL = originalUrl.toString();
  if (originalTest === undefined) delete process.env.TEST_DATABASE_URL;
  else process.env.TEST_DATABASE_URL = originalTest;
  for (const target of owned.reverse()) {
    try {
      await closeScratch(target);
      report.cleanedScratch.push(target.name);
    } catch (error) {
      report.cleanupFailure = error.message;
      process.exitCode = 1;
    }
  }
  await mkdir(reportDir, { recursive: true });
  await writeFile(
    new URL('rehearsal.json', reportDir),
    JSON.stringify(report, null, 2),
  );
  console.log(
    JSON.stringify({
      report: fileURLToPath(new URL('rehearsal.json', reportDir)),
      passed: report.checks.length,
      failed: !!report.failure || !!report.cleanupFailure,
    }),
  );
}
