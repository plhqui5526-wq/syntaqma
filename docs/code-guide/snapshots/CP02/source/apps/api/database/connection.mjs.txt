import { config } from 'dotenv';
import mysql from 'mysql2/promise';
import { fileURLToPath } from 'node:url';

export function databaseUrl() {
  config({
    path: fileURLToPath(new URL('../.env', import.meta.url)),
    quiet: true,
  });
  if (!process.env.DATABASE_URL)
    throw new Error('Thiếu DATABASE_URL trong apps/api/.env.');
  const url = new URL(process.env.DATABASE_URL);
  if (url.protocol !== 'mysql:' || !url.pathname.slice(1)) {
    throw new Error('DATABASE_URL phải là địa chỉ MySQL có tên cơ sở dữ liệu.');
  }
  return url;
}

export async function openDatabase(url = databaseUrl()) {
  const connection = await mysql.createConnection({
    uri: url.toString(),
    timezone: 'Z',
    connectTimeout: 5000,
    multipleStatements: false,
  });
  await connection.query("SET time_zone = '+00:00'");
  return connection;
}

export async function openTestDatabase() {
  const application = databaseUrl();
  // SHADOW_DATABASE_URL is accepted for the existing local setup, without Prisma.
  const value =
    process.env.TEST_DATABASE_URL ?? process.env.SHADOW_DATABASE_URL;
  if (!value)
    throw new Error(
      'Thiếu TEST_DATABASE_URL: cần một database kiểm thử riêng và trống.',
    );
  const test = new URL(value);
  if (
    decodeURIComponent(test.pathname) ===
    decodeURIComponent(application.pathname)
  ) {
    throw new Error('Database kiểm thử phải khác database ứng dụng.');
  }
  return openDatabase(test);
}

// Tên bảng không truyền được bằng dấu ?. Chỉ dùng cho identifier do ứng dụng kiểm soát.
export function quoteIdentifier(name) {
  return '`' + name.replaceAll('`', '``') + '`';
}
