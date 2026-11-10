import assert from 'node:assert/strict';
import test from 'node:test';
import { checkReference } from './reference.mjs';
import {
  assertDifferent,
  requireOwned,
  assertCleanupTables,
} from './safety.mjs';
import {
  mapProgress,
  mapLocalDraft,
  mapPending,
  mapLessonUrl,
  idMap,
} from './id-mapping.mjs';
import { assertSameData, digest } from './snapshot.mjs';
import { readBackup, writeBackup } from './snapshot.mjs';
import { mkdtemp, readFile, writeFile, unlink, rmdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const entries = [
  ['read', 'db:reading'],
  ['choice', 'db:question'],
  ['order', 'db:order'],
];
const state = {
  revision: 7,
  contentVersion: 'legacy-v1',
  currentActivityId: 'choice',
  completedActivityIds: ['read'],
  completed: false,
  queueOrder: ['choice', 'order'],
  readingPositions: { read: 1 },
  navigationHistory: ['read', 'choice'],
  awaitingContinue: true,
  answers: {
    choice: { value: 'option-A', correct: false, attempts: 2 },
    order: { value: ['group-2', 'group-1'], correct: false, attempts: 1 },
  },
};

test('pinned CDM bytes/structure and append-only legacy SQL match', async () => {
  const { lock } = await checkReference();
  assert.equal(lock.entities, 42);
  assert.equal(lock.previousChecksumEvidence.exactOldHashRecovered, true);
});
test('restore refuses application identity including case differences and fabricated ownership', async () => {
  assert.throws(
    () =>
      assertDifferent(
        { server: 's', name: 'Syntaqma' },
        { server: 's', name: 'syntaqma' },
      ),
    /application/,
  );
  await assert.rejects(
    () =>
      requireOwned({
        name: 'syntaqma_b0_00000000000000000000',
        connection: {},
      }),
    /created by this process/,
  );
});
test('cleanup refuses unknown tables and never sweeps tables left by a delegated legacy runner', () => {
  const allowed = new Set(['test_table']);
  assert.doesNotThrow(() => assertCleanupTables(['test_table'], allowed));
  assert.throws(
    () => assertCleanupTables(['unknown_table'], allowed),
    /Unexpected/,
  );
  assert.throws(
    () => assertCleanupTables(['test_table'], allowed, true),
    /Delegated/,
  );
  assert.doesNotThrow(() => assertCleanupTables([], allowed, true));
});
test('partial retry progress round-trips without losing answers, attempts, reading positions or revision', () => {
  const migrated = mapProgress(state, entries);
  assert.deepEqual(
    mapProgress(
      migrated,
      entries.map(([a, b]) => [b, a]),
    ),
    state,
  );
  assert.deepEqual(mapProgress(migrated, entries), migrated);
  assert.equal(migrated.answers['db:question'].value, 'option-A');
  assert.deepEqual(migrated.answers['db:order'].value, ['group-2', 'group-1']);
  assert.equal(migrated.awaitingContinue, true);
  assert.equal(migrated.revision, 7);
});
test('unmapped IDs and ambiguous mapping fail closed rather than filter away learner progress', () => {
  assert.throws(
    () => mapProgress({ ...state, queueOrder: ['missing'] }, entries),
    /Unmapped/,
  );
  assert.throws(
    () =>
      idMap([
        ['a', 'x'],
        ['a', 'y'],
      ]),
    /Ambiguous/,
  );
  assert.throws(
    () =>
      idMap([
        ['a', 'x'],
        ['b', 'x'],
      ]),
    /Ambiguous/,
  );
  assert.equal(state.queueOrder[0], 'choice');
});
test('pending request retains idempotency key, revision and option IDs', () => {
  const old = {
    activityId: 'choice',
    requestId: 'same-request-id',
    revision: 7,
    action: 'answer',
    value: 'option-A',
  };
  assert.deepEqual(mapPending(old, entries), {
    ...old,
    activityId: 'db:question',
  });
});
test('old/new URL supports both spaces and query/hash without guessing unknown IDs', () => {
  for (const space of ['learn', 'practice']) {
    const expected = `/${space}/lessons/content%3Alesson?course=old#activity`;
    assert.equal(
      mapLessonUrl(`/${space}/lessons/lesson-1?course=old#activity`, [
        ['lesson-1', 'content:lesson'],
      ]),
      expected,
    );
    assert.equal(
      mapLessonUrl(expected, [['lesson-1', 'content:lesson']]),
      expected,
    );
  }
  assert.throws(
    () =>
      mapLessonUrl('/learn/lessons/missing', [['lesson-1', 'content:lesson']]),
    /Unmapped/,
  );
});
test('stale unsent draft is preserved for comparison, not blindly converted', () => {
  const d = { version: 'old-edition', drafts: { choice: 'option-A' } };
  assert.throws(() => mapLocalDraft(d, entries, 'new-edition'), /Stale/);
  assert.equal(d.drafts.choice, 'option-A');
});
test('mixed old/new answer keys never silently overwrite a conflicting answer', () => {
  const mixed = structuredClone(state);
  mixed.answers['db:question'] = { value: 'other', correct: true, attempts: 9 };
  assert.throws(() => mapProgress(mixed, entries), /collide/);
  assert.equal(mixed.answers.choice.value, 'option-A');
  assert.equal(mixed.answers['db:question'].value, 'other');
});
test('data comparison catches equal row counts with changed historical content', () => {
  const a = {
    schemaHash: 'same',
    tables: [{ name: 'history', rows: [['one', 'immutable text']] }],
  };
  const b = structuredClone(a);
  b.tables[0].rows[0][1] = 'changed';
  assert.notEqual(digest(a), digest(b));
  assert.throws(() => assertSameData(a, b), /stored values/);
});
test('backup rejects corrupted content and refuses overwriting an existing archive', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'syntaqma-b0-backup-')),
    path = join(dir, 'test.json');
  try {
    const sample = { format: 'syntaqma-b0-logical-v1', tables: [] };
    await writeBackup(path, sample);
    assert.deepEqual(await readBackup(path), sample);
    await assert.rejects(() => writeBackup(path, sample), { code: 'EEXIST' });
    const edited = JSON.parse(await readFile(path, 'utf8'));
    edited.snapshot.tables = [{ name: 'altered' }];
    await writeFile(path, JSON.stringify(edited));
    await assert.rejects(() => readBackup(path), /checksum/);
  } finally {
    await unlink(path);
    await rmdir(dir);
  }
});
