import {
  databaseTables,
  readMigrations,
  applySql,
  verifyExistingSchema,
} from './schema.mjs';
import { createHash } from 'node:crypto';

const historyTable = '_syntaqmamigration';

export function validateHistory(migrations, history) {
  for (let index = 0; index < history.length; index++) {
    const applied = history[index];
    const migration = migrations[index];
    if (!migration || applied.name !== migration.name)
      throw new Error('Lịch sử migration khác các tệp SQL hiện tại.');
    if (applied.checksum !== migration.checksum)
      throw new Error(
        `SQL đã áp dụng bị sửa: ${applied.name}. Hãy tạo migration mới.`,
      );
    if (!applied.appliedAt)
      throw new Error(
        `Migration bị gián đoạn: ${applied.name}. Kiểm tra cấu trúc trước khi sửa lịch sử.`,
      );
  }
}

async function readHistory(connection, tables) {
  if (!tables.includes(historyTable)) return [];
  const [rows] = await connection.query(
    'SELECT name, checksum, appliedAt FROM `_SyntaqmaMigration` ORDER BY name',
  );
  return rows;
}

async function createHistory(connection) {
  await connection.query(`CREATE TABLE IF NOT EXISTS \`_SyntaqmaMigration\` (
    name VARCHAR(191) NOT NULL PRIMARY KEY,
    checksum CHAR(64) NOT NULL,
    startedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    appliedAt DATETIME(3) NULL
  ) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
}

export async function migrationStatus(connection) {
  const [[{ database }]] = await connection.query(
    'SELECT DATABASE() AS `database`',
  );
  const tables = await databaseTables(connection, database);
  const migrations = await readMigrations();
  const history = await readHistory(connection, tables);
  validateHistory(migrations, history);
  return {
    database,
    tables: tables.filter(
      (name) => !['_prisma_migrations', historyTable].includes(name),
    ),
    managed: tables.includes(historyTable),
    migrations,
    history,
    pending: migrations.slice(history.length),
  };
}

export async function runMigrations(connection, baseline = false) {
  const [[{ database }]] = await connection.query(
    'SELECT DATABASE() AS `database`',
  );
  const lockName =
    'syntaqma:' +
    createHash('sha256').update(database).digest('hex').slice(0, 48);
  const [[{ acquired }]] = await connection.execute(
    'SELECT GET_LOCK(?, 5) AS acquired',
    [lockName],
  );
  if (Number(acquired) !== 1)
    throw new Error(
      'Một tiến trình khác đang quản lý cấu trúc dữ liệu. Hãy thử lại.',
    );
  try {
    const state = await migrationStatus(connection);
    if (baseline) {
      if (state.history.length)
        throw new Error('Đã có lịch sử SQL; không cần baseline lại.');
      if (!state.tables.length)
        throw new Error('Database trống. Hãy dùng db:migrate.');
      await verifyExistingSchema(connection, database, state.migrations);
      await createHistory(connection);
      await connection.beginTransaction();
      try {
        for (const migration of state.migrations) {
          await connection.execute(
            'INSERT INTO `_SyntaqmaMigration` (name, checksum, appliedAt) VALUES (?, ?, NOW(3))',
            [migration.name, migration.checksum],
          );
        }
        await connection.commit();
      } catch (error) {
        await connection.rollback();
        throw error;
      }
      return { applied: 0, baselined: state.migrations.length };
    }
    if (!state.history.length && state.tables.length) {
      throw new Error(
        'Database đã có bảng: db:migrate không tự sửa. Dùng db:baseline để đối chiếu toàn bộ cấu trúc trước.',
      );
    }
    await createHistory(connection);
    for (const migration of state.pending) {
      // MySQL DDL cannot be rolled back. Keep an unfinished marker on failure.
      await connection.execute(
        'INSERT INTO `_SyntaqmaMigration` (name, checksum) VALUES (?, ?)',
        [migration.name, migration.checksum],
      );
      await applySql(connection, migration.sql);
      await connection.execute(
        'UPDATE `_SyntaqmaMigration` SET appliedAt = NOW(3) WHERE name = ?',
        [migration.name],
      );
    }
    return { applied: state.pending.length, baselined: 0 };
  } finally {
    await connection.execute('SELECT RELEASE_LOCK(?)', [lockName]);
  }
}
