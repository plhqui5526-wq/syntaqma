import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import { databaseUrl, openDatabase } from './connection.mjs';
import { migrationStatus } from './migrate.mjs';
import { checkReference } from './cdm-b0/reference.mjs';
import { createScratch, closeScratch } from './cdm-b0/safety.mjs';
import {
  capture,
  dataSummary,
  writeBackup,
  readBackup,
  restore,
  assertSameData,
  assertForeignKeys,
} from './cdm-b0/snapshot.mjs';

// Default is read-only. --verify-restore writes only to a newly allocated scratch
// schema, never the configured application or existing test schema.
const flags = process.argv.slice(2);
if (
  flags.some((f) => !['--backup', '--verify-restore'].includes(f)) ||
  (flags.includes('--verify-restore') && !flags.includes('--backup'))
)
  throw new Error(
    'Use --backup [--verify-restore]; no arbitrary restore target is accepted.',
  );
let c, scratch;
const report = {
  scope: 'CDM preflight/backup; application connection remains read-only',
  applicationDdlOrDmlExecuted: false,
};
try {
  const { lock } = await checkReference();
  const applicationUrl = databaseUrl();
  c = await openDatabase(applicationUrl);
  const status = await migrationStatus(c);
  const baseline = JSON.parse(
    await readFile(new URL('./schema-baseline.json', import.meta.url), 'utf8'),
  );
  const pinnedB1 = JSON.parse(
    await readFile(
      new URL('./cdm-b2/reference-012.json', import.meta.url),
      'utf8',
    ),
  );
  const history = status.history.map(({ name, checksum }) => ({
    name,
    checksum,
  }));
  const legacyHistory =
    JSON.stringify(history) === JSON.stringify(lock.legacyMigrations);
  const b1History =
    JSON.stringify(history) === JSON.stringify(pinnedB1.migrations);
  const currentHistory =
    JSON.stringify(history) === JSON.stringify(baseline.migrations);
  if (!status.managed || (!legacyHistory && !currentHistory && !b1History))
    throw new Error(
      'Expected the pinned legacy or verified current migration history. No migration will be applied.',
    );
  const before = await capture(c);
  report.cdmSha256 = lock.sha256;
  report.migrations = status.history.map(({ name, checksum }) => ({
    name,
    checksum,
  }));
  report.schemaMatchesPinnedLegacy =
    before.schemaHash === lock.legacySchemaHash;
  report.schemaMatchesPinnedB1 = before.schemaHash === pinnedB1.schemaHash;
  report.schemaMatchesVerifiedCurrent =
    before.schemaHash === baseline.schemaHash;
  report.pending = status.pending.map((m) => m.name);
  if (
    !(legacyHistory && report.schemaMatchesPinnedLegacy) &&
    !(currentHistory && report.schemaMatchesVerifiedCurrent) &&
    !(b1History && report.schemaMatchesPinnedB1)
  )
    throw new Error(
      'Live schema differs from its pinned/verified migration boundary; stop for review.',
    );
  report.before = dataSummary(before);
  report.foreignKeysValidated = await assertForeignKeys(c);
  const directory = new URL(
    `../../../artifacts/verification/cdm-b0/${Date.now()}-${randomBytes(4).toString('hex')}/`,
    import.meta.url,
  );
  await mkdir(directory, { recursive: true });
  if (flags.includes('--backup')) {
    const backup = new URL('backup.private.json', directory);
    await writeBackup(backup, before);
    report.privateBackup = fileURLToPath(backup);
    const verified = await readBackup(backup);
    report.backupChecksumVerified = true;
    if (flags.includes('--verify-restore')) {
      scratch = await createScratch(applicationUrl);
      await restore(scratch, verified);
      const restored = await capture(scratch.connection);
      assertSameData(before, restored);
      report.restore = {
        target: scratch.name,
        exactSchemaAndAllStoredRowsMatch: true,
        foreignKeysValidated: await assertForeignKeys(scratch.connection),
      };
      report.restore.existingTestSchemaPreserved =
        !scratch.name.startsWith('syntaqma_b0_');
      await closeScratch(scratch);
      scratch = null;
      report.restore.testTablesCleaned = true;
    }
  }
  const after = await capture(c);
  report.applicationBeforeAfterMatch =
    JSON.stringify(dataSummary(before)) ===
      JSON.stringify(dataSummary(after)) &&
    before.schemaHash === after.schemaHash;
  report.after = dataSummary(after);
  report.observedChanges = report.applicationBeforeAfterMatch
    ? []
    : report.before
        .filter((t, i) => JSON.stringify(t) !== JSON.stringify(report.after[i]))
        .map((t) => t.name);
  report.concurrentActivityNote = report.applicationBeforeAfterMatch
    ? null
    : 'Source changed during the observation window. This tool issued no application DML; investigate concurrent activity before claiming an unchanged baseline.';
  await writeFile(
    new URL('preflight.json', directory),
    JSON.stringify(report, null, 2),
    { flag: 'wx' },
  );
  console.log(
    JSON.stringify({
      report: fileURLToPath(new URL('preflight.json', directory)),
      backupCreated: !!report.privateBackup,
      restoreVerified: !!report.restore?.exactSchemaAndAllStoredRowsMatch,
      applicationBeforeAfterMatch: report.applicationBeforeAfterMatch,
    }),
  );
} catch (error) {
  // Never print SQL values, URLs, credentials or raw database exceptions.
  console.error(
    error.code
      ? `B0 preflight stopped: ${error.code}. No application migration was executed.`
      : error.message,
  );
  process.exitCode = 1;
} finally {
  if (scratch) await closeScratch(scratch);
  if (c) await c.end();
}
