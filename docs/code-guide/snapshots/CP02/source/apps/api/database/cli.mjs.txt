import { openDatabase } from './connection.mjs';
import { migrationStatus, runMigrations } from './migrate.mjs';
import { seedAccess, seedCourses } from './seed.mjs';

const command = process.argv[2];
let connection;
try {
  if (!['status', 'migrate', 'baseline', 'seed'].includes(command))
    throw new Error('Dùng status, migrate, baseline hoặc seed.');
  connection = await openDatabase();
  if (command === 'status') {
    const state = await migrationStatus(connection);
    console.log(
      JSON.stringify(
        {
          database: state.database,
          applicationTables: state.tables.length,
          managedBySql: state.managed,
          applied: state.history.map((row) => row.name),
          pending: state.pending.map((row) => row.name),
        },
        null,
        2,
      ),
    );
  } else if (command === 'seed') {
    const state = await migrationStatus(connection);
    if (!state.managed || state.pending.length)
      throw new Error('Cần db:migrate hoặc db:baseline trước db:seed.');
    console.log('Đã chuẩn bị dữ liệu nền:', {
      ...(await seedAccess(connection)),
      ...(await seedCourses(connection)),
    });
  } else {
    console.log(
      'SQL:',
      await runMigrations(connection, command === 'baseline'),
    );
  }
} catch (error) {
  // Do not print credentials, SQL values, or the connection URL.
  console.error(
    error.sqlMessage
      ? `MySQL: ${error.code}. Kiểm tra cấu hình hoặc cấu trúc dữ liệu.`
      : error.message,
  );
  process.exitCode = 1;
} finally {
  if (connection) await connection.end();
}
