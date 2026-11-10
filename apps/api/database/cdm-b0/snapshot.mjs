import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { quoteIdentifier } from '../connection.mjs';
import { schemaDescription, schemaHash } from '../schema.mjs';
import { identity, requireOwned, allowCreatedTables } from './safety.mjs';

export const digest = (value) =>
  createHash('sha256').update(JSON.stringify(value)).digest('hex');
const sortRows = (rows) =>
  rows.sort((a, b) => {
    const x = JSON.stringify(a),
      y = JSON.stringify(b);
    return x < y ? -1 : x > y ? 1 : 0;
  });
export function dataSummary(snapshot) {
  return snapshot.tables.map((table) => ({
    name: table.name,
    rows: table.rows.length,
    hash: digest(table.rows),
  }));
}

// Logical InnoDB backup for this project's tables. JSON/date/decimal values are
// selected as text so JS cannot round JSON numbers or shift stored timestamps.
export async function capture(connection) {
  await connection.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
  await connection.query('SET TRANSACTION READ ONLY');
  await connection.beginTransaction();
  try {
    const database = await identity(connection);
    const [unsupported] = await connection.execute(
      `
      SELECT 'trigger' AS kind FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA=?
      UNION ALL SELECT 'routine' FROM information_schema.ROUTINES WHERE ROUTINE_SCHEMA=?
      UNION ALL SELECT 'view' FROM information_schema.VIEWS WHERE TABLE_SCHEMA=?
      UNION ALL SELECT 'event' FROM information_schema.EVENTS WHERE EVENT_SCHEMA=?`,
      [database.name, database.name, database.name, database.name],
    );
    if (unsupported.length)
      throw new Error(
        'Logical backup does not support views/triggers/routines/events; use a reviewed native backup.',
      );
    const [metadata] = await connection.execute(
      `SELECT TABLE_NAME,ENGINE FROM information_schema.TABLES
      WHERE TABLE_SCHEMA=? AND TABLE_TYPE='BASE TABLE' ORDER BY TABLE_NAME`,
      [database.name],
    );
    if (metadata.some((t) => t.ENGINE !== 'InnoDB'))
      throw new Error('Consistent snapshot requires InnoDB tables.');
    const description = await schemaDescription(connection, database.name);
    const tables = [];
    for (const meta of metadata) {
      const name = meta.TABLE_NAME;
      const [columns] = await connection.execute(
        `SELECT COLUMN_NAME,DATA_TYPE,EXTRA FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA=? AND TABLE_NAME=? ORDER BY ORDINAL_POSITION`,
        [database.name, name],
      );
      if (columns.some((c) => /(?:VIRTUAL|STORED) GENERATED/.test(c.EXTRA)))
        throw new Error('Generated columns need a reviewed backup mapper.');
      const [[ddl]] = await connection.query(
        'SHOW CREATE TABLE ' + quoteIdentifier(name),
      );
      const projection = columns
        .map((c) => {
          const col = quoteIdentifier(c.COLUMN_NAME);
          return [
            'json',
            'datetime',
            'timestamp',
            'date',
            'time',
            'decimal',
            'bigint',
          ].includes(c.DATA_TYPE)
            ? `CAST(${col} AS CHAR CHARACTER SET utf8mb4) AS ${col}`
            : col;
        })
        .join(',');
      const [rows] = await connection.query(
        'SELECT ' + projection + ' FROM ' + quoteIdentifier(name),
      );
      if (rows.some((row) => Object.values(row).some(Buffer.isBuffer)))
        throw new Error('Binary columns need a reviewed backup mapper.');
      tables.push({
        name,
        ddl: ddl['Create Table'],
        columns: columns.map((c) => c.COLUMN_NAME),
        rows: sortRows(rows.map((r) => columns.map((c) => r[c.COLUMN_NAME]))),
      });
    }
    if (
      schemaHash(await schemaDescription(connection, database.name)) !==
      schemaHash(description)
    )
      throw new Error(
        'Schema changed during backup; no usable backup produced.',
      );
    await connection.rollback();
    const snapshot = {
      format: 'syntaqma-b0-logical-v1',
      database,
      capturedAt: new Date().toISOString(),
      schemaHash: schemaHash(description),
      tables,
    };
    return snapshot;
  } catch (error) {
    await connection.rollback();
    throw error;
  }
}

export async function writeBackup(path, snapshot) {
  await writeFile(
    path,
    JSON.stringify({ checksum: digest(snapshot), snapshot }),
    { flag: 'wx', mode: 0o600 },
  );
}
export async function readBackup(path) {
  const envelope = JSON.parse(await readFile(path, 'utf8'));
  if (
    !envelope.snapshot ||
    envelope.snapshot.format !== 'syntaqma-b0-logical-v1' ||
    digest(envelope.snapshot) !== envelope.checksum
  )
    throw new Error('Backup checksum/format mismatch.');
  return envelope.snapshot;
}

// There is deliberately no restore-to-DATABASE_URL option. The opaque scratch
// capability cannot be reconstructed by passing a connection/name from the CLI.
export async function restore(capability, snapshot) {
  await requireOwned(capability, true);
  await allowCreatedTables(
    capability,
    snapshot.tables.map((t) => t.name),
  );
  const c = capability.connection;
  await c.query('SET FOREIGN_KEY_CHECKS=0');
  try {
    for (const t of snapshot.tables) {
      if (
        !t.ddl.startsWith('CREATE TABLE ' + quoteIdentifier(t.name) + ' (') ||
        /\b(?:USE|DROP\s+DATABASE|CREATE\s+DATABASE)\b/i.test(t.ddl)
      )
        throw new Error('Unexpected backup DDL.');
      await c.query(t.ddl);
    }
    await c.beginTransaction();
    try {
      for (const t of snapshot.tables) {
        const sql = `INSERT INTO ${quoteIdentifier(t.name)} (${t.columns.map(quoteIdentifier).join(',')}) VALUES (${t.columns.map(() => '?').join(',')})`;
        for (const row of t.rows) await c.execute(sql, row);
      }
      await c.commit();
    } catch (error) {
      await c.rollback();
      throw error;
    }
  } finally {
    await c.query('SET FOREIGN_KEY_CHECKS=1');
  }
  // Re-enabling FK checks does not validate restored rows retroactively.
  await assertForeignKeys(c);
}

export async function assertForeignKeys(connection) {
  const { name } = await identity(connection);
  const [keys] = await connection.execute(
    `SELECT TABLE_NAME,CONSTRAINT_NAME,COLUMN_NAME,
    REFERENCED_TABLE_NAME,REFERENCED_COLUMN_NAME,ORDINAL_POSITION
    FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA=? AND REFERENCED_TABLE_NAME IS NOT NULL
    ORDER BY TABLE_NAME,CONSTRAINT_NAME,ORDINAL_POSITION`,
    [name],
  );
  const groups = new Map();
  for (const k of keys) {
    const id = k.TABLE_NAME + ':' + k.CONSTRAINT_NAME;
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(k);
  }
  for (const parts of groups.values()) {
    const first = parts[0];
    const on = parts
      .map(
        (p) =>
          `c.${quoteIdentifier(p.COLUMN_NAME)}=p.${quoteIdentifier(p.REFERENCED_COLUMN_NAME)}`,
      )
      .join(' AND ');
    const notNull = parts
      .map((p) => `c.${quoteIdentifier(p.COLUMN_NAME)} IS NOT NULL`)
      .join(' AND ');
    const [[row]] =
      await connection.query(`SELECT COUNT(*) AS total FROM ${quoteIdentifier(first.TABLE_NAME)} c
      LEFT JOIN ${quoteIdentifier(first.REFERENCED_TABLE_NAME)} p ON ${on}
      WHERE ${notNull} AND p.${quoteIdentifier(first.REFERENCED_COLUMN_NAME)} IS NULL`);
    if (Number(row.total))
      throw new Error('Foreign-key orphan found: ' + first.CONSTRAINT_NAME);
  }
  return groups.size;
}

export function assertSameData(before, after) {
  if (
    JSON.stringify(dataSummary(before)) !==
      JSON.stringify(dataSummary(after)) ||
    before.schemaHash !== after.schemaHash
  )
    throw new Error('Restore changed schema, row count, or stored values.');
}
