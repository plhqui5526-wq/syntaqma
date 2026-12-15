import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { openTestDatabase, quoteIdentifier } from './connection.mjs';
import { migrationStatus, runMigrations } from './migrate.mjs';
import { seedAccess } from './seed.mjs';
import {
  databaseTables,
  readMigrations,
  schemaDescription,
  schemaHash,
  applySql,
  currentBaselineFile,
  sqlStatements,
} from './schema.mjs';

// Refuse to touch a database containing even one existing table.
let connection;
let owned = false;
let locked = false;
let passed = 0;
function check(label) {
  passed++;
  console.log(`PASS ${passed}: ${label}`);
}
try {
  connection = await openTestDatabase();
  const [[{ name }]] = await connection.query('SELECT DATABASE() AS name');
  const [[{ acquired }]] = await connection.execute(
    'SELECT GET_LOCK(?, 0) AS acquired',
    ['syntaqma:foundation-test'],
  );
  if (Number(acquired) !== 1)
    throw new Error('Database kiểm thử đang được dùng.');
  locked = true;
  if ((await databaseTables(connection, name)).length)
    throw new Error(
      'Database kiểm thử có bảng: từ chối chạy để giữ nguyên dữ liệu.',
    );
  owned = true;
  assert.equal((await migrationStatus(connection)).tables.length, 0);
  const expectedMigrations = await readMigrations();
  const expectedTables = new Set();
  for (const { sql } of expectedMigrations) {
    for (const statement of sqlStatements(sql)) {
      const match = /^(CREATE|DROP) TABLE `?([\w]+)`?\s*(?:\(|$)/i.exec(statement);
      if (!match) continue;
      if (match[1].toUpperCase() === 'CREATE') expectedTables.add(match[2].toLowerCase());
      else expectedTables.delete(match[2].toLowerCase());
    }
  }
  assert.equal(
    (await runMigrations(connection)).applied,
    expectedMigrations.length,
  );
  assert.deepEqual((await migrationStatus(connection)).tables.toSorted(), [...expectedTables].sort());
  assert.equal((await runMigrations(connection)).applied, 0);
  check(
    `create all ${expectedTables.size} tables; a second migration run makes no changes`,
  );

  if (process.argv.includes('--write-baseline')) {
    const migrations = expectedMigrations.map(({ name, checksum }) => ({ name, checksum }));
    const previous = JSON.parse(await readFile(currentBaselineFile, 'utf8'));
    const schemaHashes = JSON.stringify(previous.migrations) === JSON.stringify(migrations)
      ? previous.schemaHashes
      : {};
    const [[{ tableNameMode }]] = await connection.query('SELECT @@lower_case_table_names AS tableNameMode');
    schemaHashes[tableNameMode] = schemaHash(await schemaDescription(connection, name));
    await writeFile(currentBaselineFile, JSON.stringify({ migrations, schemaHashes }, null, 2) + '\n');
  }

  await seedAccess(connection);
  const [beforeRoles] = await connection.query(
    'SELECT * FROM VaiTro ORDER BY tenVaiTro',
  );
  const [beforePermissions] = await connection.query(
    'SELECT * FROM QuyenHan ORDER BY tenQuyen',
  );
  await seedAccess(connection);
  const [afterRoles] = await connection.query(
    'SELECT * FROM VaiTro ORDER BY tenVaiTro',
  );
  const [afterPermissions] = await connection.query(
    'SELECT * FROM QuyenHan ORDER BY tenQuyen',
  );
  const [[{ total }]] = await connection.query(
    'SELECT COUNT(*) AS total FROM VaiTroQuyenHan',
  );
  assert.deepEqual(afterRoles, beforeRoles);
  assert.deepEqual(afterPermissions, beforePermissions);
  assert.equal(afterRoles.length, 4);
  assert.equal(afterPermissions.length, 5);
  assert.equal(Number(total), 8);
  check(
    'seed twice preserves IDs and creates exactly four roles, five permissions, eight links',
  );

  // Simulate an existing installation with the original staff permission links.
  await connection.query(`DELETE vq FROM VaiTroQuyenHan vq
    JOIN VaiTro v ON v.maVaiTro=vq.vaiTroId JOIN QuyenHan q ON q.maQuyen=vq.quyenHanId
    WHERE q.tenQuyen='HOC_KHOA_HOC' AND v.tenVaiTro IN ('QuanTriVien','GiaoVien','BienTapVien')`);
  // Replay this idempotent data upgrade without removing an earlier entry from
  // the append-only migration history when newer migrations also exist.
  await applySql(
    connection,
    expectedMigrations.find((m) => m.name === '010_staff_learning_access.sql')
      .sql,
  );
  const [[upgraded]] = await connection.query(
    'SELECT COUNT(*) AS total FROM VaiTroQuyenHan',
  );
  assert.equal(Number(upgraded.total), 8);
  assert.equal((await runMigrations(connection)).applied, 0);
  check(
    'migration upgrades existing staff permissions and repeated migration makes no changes',
  );

  await assert.rejects(
    () =>
      connection.execute(
        `INSERT INTO HoSoNguoiDung
    (maHoSoNguoiDung, taiKhoanId, tenHienThi, thoiDiemCapNhat) VALUES (?, ?, ?, NOW(3))`,
        [randomUUID(), 'missing-account', 'Invalid profile'],
      ),
    { code: 'ER_NO_REFERENCED_ROW_2' },
  );
  check('foreign keys reject a profile without an account');

  const accountId = randomUUID();
  await connection.execute(
    `INSERT INTO TaiKhoan (maTaiKhoan, email, matKhauBam, thoiDiemCapNhat)
    VALUES (?, ?, ?, NOW(3))`,
    [accountId, 'foundation-check@example.test', 'test-only-not-a-login-hash'],
  );
  await connection.query('DROP TABLE `_SyntaqmaMigration`');
  await assert.rejects(() => runMigrations(connection), /db:baseline/);
  const [[{ countBefore }]] = await connection.execute(
    'SELECT COUNT(*) AS countBefore FROM TaiKhoan WHERE maTaiKhoan = ?',
    [accountId],
  );
  assert.equal(Number(countBefore), 1);
  check(
    'normal migration refuses an existing unmanaged database and leaves its data intact',
  );

  await connection.query(
    'ALTER TABLE TaiKhoan ADD COLUMN foundationUnexpected INT NULL',
  );
  await assert.rejects(
    () => runMigrations(connection, true),
    /Cấu trúc hiện có khác SQL/,
  );
  assert.equal((await migrationStatus(connection)).managed, false);
  await connection.query(
    'ALTER TABLE TaiKhoan DROP COLUMN foundationUnexpected',
  );
  check(
    'baseline refuses a schema mismatch without recording a successful migration',
  );

  assert.equal(
    (await runMigrations(connection, true)).baselined,
    expectedMigrations.length,
  );
  const [[{ countAfter }]] = await connection.execute(
    'SELECT COUNT(*) AS countAfter FROM TaiKhoan WHERE maTaiKhoan = ?',
    [accountId],
  );
  assert.equal(Number(countAfter), 1);
  const [rolesAfterBaseline] = await connection.query(
    'SELECT * FROM VaiTro ORDER BY tenVaiTro',
  );
  assert.deepEqual(rolesAfterBaseline, beforeRoles);
  check('verified baseline keeps accounts and role IDs unchanged');

  await connection.query(
    "UPDATE `_SyntaqmaMigration` SET checksum = REPEAT('0', 64)",
  );
  await assert.rejects(() => runMigrations(connection), /bị sửa/);
  check('checksum drift stops migration');
} catch (error) {
  console.error(error.sqlMessage ? `FAIL MySQL: ${error.code}` : error.message);
  process.exitCode = 1;
} finally {
  if (connection) {
    if (owned) {
      // Only these known tables were created after the empty-database check above.
      const migrations = await readMigrations();
      const names = migrations.flatMap(({ sql }) =>
        [...sql.matchAll(/CREATE TABLE `([^`]+)`/g)].map((match) => match[1]),
      );
      await connection.query('SET FOREIGN_KEY_CHECKS = 0');
      try {
        for (const table of [...names, '_SyntaqmaMigration'])
          await connection.query(
            `DROP TABLE IF EXISTS ${quoteIdentifier(table)}`,
          );
      } finally {
        await connection.query('SET FOREIGN_KEY_CHECKS = 1');
      }
    }
    if (locked)
      await connection.execute('SELECT RELEASE_LOCK(?)', [
        'syntaqma:foundation-test',
      ]);
    await connection.end();
  }
  console.log(
    `Finished: ${passed} checks. ${owned ? 'Test tables removed.' : 'Existing database left untouched.'}`,
  );
}
