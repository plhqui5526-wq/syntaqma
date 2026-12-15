import { createHash } from 'node:crypto';

const accountSecurityBaselineFile = new URL('./schema-account-security-baseline.json', import.meta.url);
export const currentBaselineFile = new URL('./schema-content-cleanup-baseline.json', import.meta.url);
import { readFile, readdir } from 'node:fs/promises';

export async function readMigrations(
  directory = new URL('./migrations/', import.meta.url),
) {
  const files = (await readdir(directory))
    .filter((name) => /^\d+_[\w-]+\.sql$/.test(name))
    .sort();
  const migrations = [];
  for (const name of files) {
    // Normalize CRLF so the same SQL has the same checksum on Windows and Linux.
    const sql = (await readFile(new URL(name, directory), 'utf8'))
      .replace(/^\uFEFF/, '')
      .replaceAll('\r\n', '\n');
    migrations.push({
      name,
      sql,
      checksum: createHash('sha256').update(sql).digest('hex'),
    });
  }
  if (!migrations.length) throw new Error('Không tìm thấy migration SQL.');
  return migrations;
}

export function sqlStatements(sql) {
  // These migrations contain table/index/constraint DDL only, not procedures or literal semicolons.
  return sql
    .replace(/^\s*--[^\n]*/gm, '')
    .split(';')
    .map((statement) => statement.trim())
    .filter(Boolean);
}

export async function applySql(connection, sql) {
  for (const statement of sqlStatements(sql)) await connection.query(statement);
}

export async function databaseTables(connection, database) {
  const [rows] = await connection.execute(
    'SELECT TABLE_NAME AS name FROM information_schema.TABLES WHERE TABLE_SCHEMA = ? AND TABLE_TYPE = ? ORDER BY TABLE_NAME',
    [database, 'BASE TABLE'],
  );
  return rows.map((row) => row.name.toLowerCase());
}

export async function schemaDescription(connection, database) {
  const ignored = ['_prisma_migrations', '_syntaqmamigration'];
  const queries = [
    `SELECT TABLE_NAME, ENGINE, TABLE_COLLATION FROM information_schema.TABLES
      WHERE TABLE_SCHEMA = ? AND TABLE_TYPE = 'BASE TABLE' ORDER BY TABLE_NAME`,
    `SELECT TABLE_NAME, COLUMN_NAME, ORDINAL_POSITION, COLUMN_TYPE, IS_NULLABLE, COLUMN_DEFAULT,
      EXTRA, CHARACTER_SET_NAME, COLLATION_NAME, GENERATION_EXPRESSION
      FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? ORDER BY TABLE_NAME, ORDINAL_POSITION`,
    `SELECT TABLE_NAME, INDEX_NAME, NON_UNIQUE, SEQ_IN_INDEX, COLUMN_NAME, SUB_PART, COLLATION, INDEX_TYPE
      FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = ? ORDER BY TABLE_NAME, INDEX_NAME, SEQ_IN_INDEX`,
    `SELECT k.TABLE_NAME, k.CONSTRAINT_NAME, k.COLUMN_NAME, k.ORDINAL_POSITION,
      k.REFERENCED_TABLE_NAME, k.REFERENCED_COLUMN_NAME, r.UPDATE_RULE, r.DELETE_RULE
      FROM information_schema.KEY_COLUMN_USAGE k
      JOIN information_schema.REFERENTIAL_CONSTRAINTS r ON r.CONSTRAINT_SCHEMA = k.CONSTRAINT_SCHEMA
        AND r.TABLE_NAME = k.TABLE_NAME AND r.CONSTRAINT_NAME = k.CONSTRAINT_NAME
      WHERE k.CONSTRAINT_SCHEMA = ? ORDER BY k.TABLE_NAME, k.CONSTRAINT_NAME, k.ORDINAL_POSITION`,
  ];
  const description = [];
  for (const query of queries) {
    const [rows] = await connection.execute(query, [database]);
    description.push(
      rows.filter((row) => !ignored.includes(row.TABLE_NAME.toLowerCase())),
    );
  }
  return description;
}

export async function verifyExistingSchema(connection, database, migrations) {
  // Generated only after applying the SQL to an empty test database.
  let baselineFile = new URL('./schema-baseline.json', import.meta.url);
  if (migrations.length === 15) baselineFile = accountSecurityBaselineFile;
  if (migrations.length > 15) baselineFile = currentBaselineFile;
  const reference = JSON.parse(await readFile(baselineFile, 'utf8'));
  if (JSON.stringify(reference.migrations) !==
      JSON.stringify(migrations.map(({ name, checksum }) => ({ name, checksum })))) {
    throw new Error(
      'Mốc cấu trúc không khớp các tệp SQL. Cần tạo lại bằng database kiểm thử trống.',
    );
  }
  const [[{ tableNameMode }]] = await connection.query('SELECT @@lower_case_table_names AS tableNameMode');
  const expectedHash = reference.schemaHashes?.[tableNameMode] ?? reference.schemaHash;
  const actual = await schemaDescription(connection, database);
  if (schemaHash(actual) !== expectedHash) {
    throw new Error(
      'Cấu trúc hiện có khác SQL: giữ nguyên dữ liệu, chưa ghi baseline. Cần đối chiếu cột/chỉ mục/khóa ngoại.',
    );
  }
}

export function schemaHash(description) {
  return createHash('sha256').update(JSON.stringify(description)).digest('hex');
}
