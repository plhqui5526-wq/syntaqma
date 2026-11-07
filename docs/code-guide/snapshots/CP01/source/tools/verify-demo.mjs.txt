import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, relative } from 'node:path';
import { openTestDatabase } from '../apps/api/database/connection.mjs';
import { databaseTables } from '../apps/api/database/schema.mjs';
const root = fileURLToPath(new URL('../', import.meta.url));
const output = resolve(root, 'artifacts/verification');
const api = resolve(root, 'apps/api'),
  web = resolve(root, 'apps/web');
const bun = process.platform === 'win32' ? 'bun.exe' : 'bun';
const report = {
  startedAt: new Date().toISOString(),
  status: 'running',
  sourceFingerprint: '',
  checks: [],
};
async function fingerprint() {
  const files = [];
  async function walk(path) {
    for (const entry of await readdir(path, { withFileTypes: true })) {
      const child = resolve(path, entry.name);
      if (entry.isDirectory()) await walk(child);
      else if (entry.isFile()) files.push(child);
    }
  }
  for (const dir of [
    'apps/api/src',
    'apps/api/test',
    'apps/api/database',
    'apps/web/src',
    'apps/web/public',
    'tools',
  ])
    await walk(resolve(root, dir));
  files.push(
    ...[
      'package.json',
      'apps/api/package.json',
      'apps/web/package.json',
      'apps/web/vite.config.ts',
      'apps/web/index.html',
      'apps/api/tsconfig.json',
      'bun.lock',
    ].map((p) => resolve(root, p)),
  );
  const hash = createHash('sha256');
  for (const path of files.sort()) {
    hash.update(relative(root, path).replaceAll('\\', '/'));
    hash.update(await readFile(path));
  }
  return hash.digest('hex');
}
async function emptyTestDatabase() {
  const c = await openTestDatabase();
  try {
    const [[{ database }]] = await c.query('SELECT DATABASE() AS `database`');
    const [[{ acquired }]] = await c.execute(
      'SELECT GET_LOCK(?,0) AS acquired',
      ['syntaqma:foundation-test'],
    );
    if (Number(acquired) !== 1)
      throw new Error(
        'Database thử đang được dùng; đóng bản demo/kiểm thử khác trước.',
      );
    try {
      const tables = await databaseTables(c, database);
      if (tables.length)
        throw new Error(
          'Database thử có dữ liệu: giữ nguyên, không chạy kiểm tra.',
        );
    } finally {
      await c.execute('SELECT RELEASE_LOCK(?)', ['syntaqma:foundation-test']);
    }
  } finally {
    await c.end();
  }
}
const steps = [
  ['build-api', 'Build API', api, bun, ['run', 'build']],
  ['build-web', 'Build giao diện', web, bun, ['run', 'build']],
  ['lint-api', 'Kiểm tra mã API', api, bun, ['run', 'lint']],
  ['lint-web', 'Kiểm tra mã giao diện', web, bun, ['run', 'lint']],
  ['unit-api', 'Kiểm thử API', api, bun, ['run', 'test']],
  ['unit-web', 'Kiểm thử giao diện', web, bun, ['run', 'test']],
  [
    'ai-tools',
    'Công cụ AI ngoại tuyến',
    api,
    process.execPath,
    ['--test', 'database/ai-check.test.mjs', 'database/ai-evaluate.test.mjs'],
  ],
  ['http-smoke', 'Kiểm thử HTTP nền', api, bun, ['run', 'test:e2e']],
  [
    'sql-contract',
    'Kiểm tra hợp đồng SQL',
    api,
    process.execPath,
    ['--test', 'database/foundation.test.mjs'],
  ],
  [
    'content',
    'Kiểm tra gói nội dung thật Unit 1',
    api,
    process.execPath,
    ['database/import-unit.mjs'],
  ],
  ...[
    ['sql', 'Nền SQL', 'integration.mjs'],
    ['auth', 'Tài khoản/xác minh email', 'auth.integration.mjs'],
    ['roles', 'Quản trị vai trò', 'administration.integration.mjs'],
    ['learning', 'Học và tiến độ', 'learning.integration.mjs'],
    ['writing', 'Viết và nộp bài', 'writing.integration.mjs'],
    ['feedback', 'Phân công và phản hồi', 'feedback.integration.mjs'],
    [
      'ai-feedback',
      'Gợi ý AI: quyền, lưu và quota (không gọi thật)',
      'ai-feedback.integration.mjs',
    ],
    [
      'authoring',
      'Soạn/duyệt/xuất bản bài học và Practice',
      'authoring.integration.mjs',
    ],
    [
      'tasks',
      'Soạn/duyệt/xuất bản đề viết',
      'writing-authoring.integration.mjs',
    ],
    ['migration', 'Chuyển dữ liệu cũ', 'assignments-migration.integration.mjs'],
    ['reports', 'Báo cáo với hơn 100 dòng', 'reports.integration.mjs'],
    [
      'acceptance',
      'Chuỗi xuyên suốt nhiều vai trò',
      'acceptance.integration.mjs',
    ],
  ].map(([id, label, file]) => [
    id,
    label,
    api,
    process.execPath,
    ['database/' + file],
  ]),
];
async function run([id, label, cwd, command, args]) {
  console.log('Đang kiểm tra: ' + label);
  const start = Date.now();
  let log = '';
  const exitCode = await new Promise((done, reject) => {
    const child = spawn(command, args, {
      cwd,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    child.stdout.on('data', (d) => {
      log += d.toString();
    });
    child.stderr.on('data', (d) => {
      log += d.toString();
    });
    child.on('error', reject);
    child.on('close', (code) => done(code ?? 1));
  });
  await writeFile(resolve(output, id + '.log'), log, 'utf8');
  report.checks.push({
    id,
    label,
    status: exitCode === 0 ? 'passed' : 'failed',
    exitCode,
    durationMs: Date.now() - start,
    log: id + '.log',
  });
  await writeFile(
    resolve(output, 'latest.json'),
    JSON.stringify(report, null, 2),
  );
  if (exitCode !== 0) {
    console.error(log.slice(-5000));
    throw new Error(
      label + ' chưa đạt; xem artifacts/verification/' + id + '.log',
    );
  }
  console.log('Đạt: ' + label);
}
try {
  await mkdir(output, { recursive: true });
  await emptyTestDatabase();
  report.sourceFingerprint = await fingerprint();
  for (const step of steps) await run(step);
  await emptyTestDatabase();
  if ((await fingerprint()) !== report.sourceFingerprint)
    throw new Error(
      'Mã thay đổi trong lúc kiểm tra; chạy lại trước khi chốt kết quả.',
    );
  report.status = 'passed';
} catch (error) {
  report.status = 'failed';
  report.error = error.message;
  process.exitCode = 1;
  console.error(error.message);
} finally {
  report.finishedAt = new Date().toISOString();
  try {
    await emptyTestDatabase();
    report.testDatabaseEmpty = true;
  } catch (error) {
    report.testDatabaseEmpty = false;
    report.cleanupNote = error.message;
    report.status = 'failed';
    process.exitCode = 1;
  }
  await mkdir(output, { recursive: true });
  await writeFile(
    resolve(output, 'latest.json'),
    JSON.stringify(report, null, 2),
  );
  console.log('Báo cáo: artifacts/verification/latest.json · ' + report.status);
}
