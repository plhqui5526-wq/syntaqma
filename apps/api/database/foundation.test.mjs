import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readMigrations, sqlStatements } from './schema.mjs';
import { validateHistory } from './migrate.mjs';

test('SQL checksum is independent of Windows or Linux newlines', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'syntaqma-sql-'));
  try {
    const url = pathToFileURL(directory + '/');
    await writeFile(
      join(directory, '001_test.sql'),
      'CREATE TABLE test (id INT);\r\n',
    );
    const windows = await readMigrations(url);
    await writeFile(
      join(directory, '001_test.sql'),
      'CREATE TABLE test (id INT);\n',
    );
    const linux = await readMigrations(url);
    assert.equal(windows[0].checksum, linux[0].checksum);
    await writeFile(
      join(directory, '001_test.sql'),
      'CREATE TABLE test (id BIGINT);\n',
    );
    assert.notEqual((await readMigrations(url))[0].checksum, linux[0].checksum);
  } finally {
    await rm(directory, { recursive: true });
  }
});

test('rejects modified, missing, or unfinished applied migrations', () => {
  const migrations = [{ name: '001_initial.sql', checksum: 'original' }];
  const history = [
    { name: '001_initial.sql', checksum: 'original', appliedAt: new Date() },
  ];
  assert.doesNotThrow(() => validateHistory(migrations, history));
  assert.throws(
    () => validateHistory(migrations, [{ ...history[0], checksum: 'changed' }]),
    /bị sửa/,
  );
  assert.throws(() => validateHistory([], history), /Lịch sử/);
  assert.throws(
    () => validateHistory(migrations, [{ ...history[0], appliedAt: null }]),
    /gián đoạn/,
  );
});

test('initial migration retains the 38 application tables and their foreign keys', async () => {
  const [initial] = await readMigrations();
  assert.equal([...initial.sql.matchAll(/CREATE TABLE `/g)].length, 38);
  assert.ok(sqlStatements(initial.sql).length > 38);
  assert.ok(
    sqlStatements(initial.sql).some((sql) =>
      sql.startsWith('ALTER TABLE `HoSoNguoiDung`'),
    ),
  );
  assert.ok(!sqlStatements(initial.sql).some((sql) => /^DROP\b/i.test(sql)));
});
