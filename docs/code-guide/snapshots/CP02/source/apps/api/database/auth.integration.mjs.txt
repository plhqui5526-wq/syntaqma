import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { Test } from '@nestjs/testing';
import { Controller, Get, UseGuards } from '@nestjs/common';
import { AppModule } from '../dist/app.module.js';
import { AuthModule } from '../dist/auth/auth.module.js';
import { MailService } from '../dist/auth/mail.service.js';
import {
  SessionAuthGuard,
  PermissionGuard,
  RequirePermissions,
} from '../dist/auth/access.guard.js';
import {
  databaseUrl,
  openTestDatabase,
  quoteIdentifier,
} from './connection.mjs';
import { databaseTables, readMigrations } from './schema.mjs';
import { runMigrations } from './migrate.mjs';
import { seedAccess } from './seed.mjs';

// Only the mail adapter is replaced. HTTP, SQL, hashing, verification and sessions are real.
class AccessProbe {
  learner() {
    return { allowed: true };
  }
  admin() {
    return { allowed: true };
  }
}
Controller('test-access')(AccessProbe);
UseGuards(SessionAuthGuard, PermissionGuard)(AccessProbe);
for (const [method, permission] of [
  ['learner', 'HOC_KHOA_HOC'],
  ['admin', 'VAN_HANH_HE_THONG'],
]) {
  const descriptor = Object.getOwnPropertyDescriptor(
    AccessProbe.prototype,
    method,
  );
  Get(method)(AccessProbe.prototype, method, descriptor);
  RequirePermissions(permission)(AccessProbe.prototype, method, descriptor);
}
const mail = {
  sent: [],
  fail: false,
  configured: true,
  assertConfigured() {
    if (!this.configured) throw new Error('test-config-missing');
  },
  async sendVerification(email, id, token) {
    if (this.fail) throw new Error('test-SMTP-failure');
    this.sent.push({ email, id, token });
  },
};
let connection;
let app;
let owned = false;
let locked = false;
let passed = 0;
function check(label) {
  passed++;
  console.log(`PASS ${passed}: ${label}`);
}
try {
  databaseUrl();
  const testUrl =
    process.env.TEST_DATABASE_URL ?? process.env.SHADOW_DATABASE_URL;
  connection = await openTestDatabase();
  const [[{ database }]] = await connection.query(
    'SELECT DATABASE() AS `database`',
  );
  const [[{ acquired }]] = await connection.execute(
    'SELECT GET_LOCK(?, 0) AS acquired',
    ['syntaqma:foundation-test'],
  );
  assert.equal(Number(acquired), 1, 'Test database is in use');
  locked = true;
  assert.equal(
    (await databaseTables(connection, database)).length,
    0,
    'Test database must be empty',
  );
  owned = true;
  await runMigrations(connection);
  await seedAccess(connection);
  process.env.DATABASE_URL = testUrl;
  process.env.WEB_ORIGIN = 'http://localhost:5173';
  const fixture = await Test.createTestingModule({
    imports: [AppModule, AuthModule],
    controllers: [AccessProbe],
  })
    .overrideProvider(MailService)
    .useValue(mail)
    .compile();
  app = fixture.createNestApplication({ logger: false });
  await app.listen(0, '127.0.0.1');
  const origin = await app.getUrl();
  async function call(path, body, cookie, extra = {}) {
    const response = await fetch(origin + path, {
      method: body === undefined ? 'GET' : 'POST',
      headers: {
        ...(body === undefined
          ? {}
          : {
              'Content-Type': 'application/json',
              'X-Syntaqma-Request': '1',
              Origin: process.env.WEB_ORIGIN,
            }),
        ...(cookie ? { Cookie: cookie } : {}),
        ...extra,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = response.status === 204 ? null : await response.json();
    return {
      status: response.status,
      data,
      cookie: response.headers.get('set-cookie'),
      headers: response.headers,
    };
  }
  const account = {
    displayName: 'Người học thử',
    email: 'learner@example.test',
    password: 'Correct Horse 123!',
    survey: {
      purpose: 'HocTap',
      confidence: 'ChuaTuTin',
      studyTime: 'Tu30Den60Phut',
      topics: ['HocTap', 'CongNghe'],
    },
  };
  const registration = await call('/api/auth/register', account);
  assert.equal(registration.status, 201);
  assert.deepEqual(registration.data, {
    status: 'verification-required',
    emailSent: true,
  });
  assert.equal(registration.cookie, null);
  const [[stored]] = await connection.execute(
    'SELECT maTaiKhoan, matKhauBam, trangThai, thoiDiemXacMinhEmail FROM TaiKhoan WHERE email = ?',
    [account.email],
  );
  assert.match(stored.matKhauBam, /^\$argon2id\$/);
  assert.equal(stored.trangThai, 'ChoXacMinhEmail');
  assert.equal(stored.thoiDiemXacMinhEmail, null);
  const [[verification]] = await connection.execute(
    'SELECT giaTriBam FROM MaXacMinh WHERE maXacMinh = ?',
    [mail.sent[0].id],
  );
  assert.equal(
    verification.giaTriBam,
    createHash('sha256').update(mail.sent[0].token).digest('hex'),
  );
  assert.ok(!JSON.stringify(registration.data).includes(mail.sent[0].token));
  check(
    'registration stores Argon2id, pending state, survey and hashed verification token; no session or raw token is returned',
  );

  assert.equal(
    (
      await call('/api/auth/register', {
        ...account,
        email: ' LEARNER@EXAMPLE.TEST ',
      })
    ).status,
    409,
  );
  assert.equal(
    (
      await call('/api/auth/login', {
        email: account.email,
        password: 'wrong password',
      })
    ).status,
    401,
  );
  assert.equal(
    (
      await call('/api/auth/login', {
        email: 'unknown@example.test',
        password: account.password,
      })
    ).status,
    401,
  );
  const pendingLogin = await call('/api/auth/login', {
    email: account.email,
    password: account.password,
  });
  assert.equal(pendingLogin.status, 403);
  assert.equal(pendingLogin.data.code, 'EMAIL_UNVERIFIED');
  check('duplicate email, wrong credentials and unverified login are rejected');

  assert.equal(
    (
      await call('/api/auth/verify-email', {
        id: mail.sent[0].id,
        token: 'x'.repeat(43),
      })
    ).status,
    400,
  );
  await connection.execute(
    'UPDATE MaXacMinh SET thoiDiemTao = DATE_SUB(NOW(3), INTERVAL 2 MINUTE) WHERE maXacMinh = ?',
    [mail.sent[0].id],
  );
  const first = mail.sent[0];
  assert.equal(
    (await call('/api/auth/resend-verification', { email: account.email }))
      .status,
    202,
  );
  const latest = mail.sent.at(-1);
  assert.notEqual(latest.id, first.id);
  assert.equal((await call('/api/auth/verify-email', first)).status, 400);
  const sentCount = mail.sent.length;
  assert.equal(
    (await call('/api/auth/resend-verification', { email: account.email }))
      .status,
    202,
  );
  assert.equal(mail.sent.length, sentCount);
  check(
    'wrong token is rejected; resend revokes the previous link and is throttled for 60 seconds',
  );

  await connection.execute(
    'UPDATE MaXacMinh SET thoiDiemHetHan = DATE_SUB(NOW(3), INTERVAL 1 MINUTE) WHERE maXacMinh = ?',
    [latest.id],
  );
  assert.equal((await call('/api/auth/verify-email', latest)).status, 400);
  await connection.execute(
    'UPDATE MaXacMinh SET thoiDiemHetHan = DATE_ADD(NOW(3), INTERVAL 30 MINUTE) WHERE maXacMinh = ?',
    [latest.id],
  );
  const confirmations = await Promise.all([
    call('/api/auth/verify-email', latest),
    call('/api/auth/verify-email', latest),
  ]);
  assert.deepEqual(
    confirmations.map((result) => result.status).sort(),
    [200, 400],
  );
  assert.equal((await call('/api/auth/verify-email', latest)).status, 400);
  check(
    'expired links fail; concurrent verification succeeds once and replay is rejected',
  );

  const login = await call('/api/auth/login', {
    email: account.email,
    password: account.password,
  });
  assert.equal(login.status, 200);
  assert.match(login.cookie, /HttpOnly/i);
  assert.match(login.cookie, /SameSite=Lax/i);
  const cookie = login.cookie.split(';')[0];
  assert.deepEqual(login.data.user.survey, account.survey);
  assert.deepEqual(login.data.user.roles, ['NguoiHoc']);
  assert.deepEqual(login.data.user.permissions, ['HOC_KHOA_HOC']);
  const rawToken = decodeURIComponent(cookie.split('=')[1]);
  const [[storedSession]] = await connection.execute(
    'SELECT giaTriBam FROM PhienDangNhap WHERE taiKhoanId = ?',
    [stored.maTaiKhoan],
  );
  assert.equal(
    storedSession.giaTriBam,
    createHash('sha256').update(rawToken).digest('hex'),
  );
  assert.equal(
    (await call('/api/auth/session', undefined, cookie)).data.status,
    'authenticated',
  );
  assert.equal((await call('/api/auth/me', undefined, cookie)).status, 200);
  assert.equal((await call('/api/auth/me')).status, 401);
  assert.equal(
    (await call('/test-access/learner', undefined, cookie)).status,
    200,
  );
  assert.equal(
    (await call('/test-access/admin', undefined, cookie)).status,
    403,
  );
  check(
    'verified login persists through cookie reload; session tokens are hashed; server guards distinguish 401 and 403',
  );

  await connection.execute(
    "UPDATE PhanCongVaiTro SET trangThai = 'DaKetThuc', khoaDangHieuLuc = NULL, ngayKetThuc = NOW(3) WHERE taiKhoanId = ?",
    [stored.maTaiKhoan],
  );
  assert.equal(
    (await call('/test-access/learner', undefined, cookie)).status,
    403,
  );
  assert.deepEqual(
    (await call('/api/auth/session', undefined, cookie)).data.user.permissions,
    [],
  );
  await connection.execute(
    "UPDATE TaiKhoan SET trangThai = 'BiKhoa', thoiDiemCapNhat = NOW(3) WHERE maTaiKhoan = ?",
    [stored.maTaiKhoan],
  );
  assert.equal((await call('/api/auth/me', undefined, cookie)).status, 401);
  await connection.execute(
    "UPDATE TaiKhoan SET trangThai = 'DangHoatDong', thoiDiemCapNhat = NOW(3) WHERE maTaiKhoan = ?",
    [stored.maTaiKhoan],
  );
  check(
    'role revocation and account locking take effect immediately in an existing session',
  );

  assert.equal(
    (
      await call('/api/auth/logout', {}, cookie, {
        Origin: 'https://foreign.example',
      })
    ).status,
    403,
  );
  assert.equal(
    (await call('/api/auth/logout', {}, cookie, { 'X-Syntaqma-Request': '' }))
      .status,
    403,
  );
  assert.equal(
    (await call('/api/auth/session', undefined, cookie)).data.status,
    'authenticated',
  );
  assert.equal((await call('/api/auth/logout', {}, cookie)).status, 204);
  assert.equal(
    (await call('/api/auth/session', undefined, cookie)).data.status,
    'anonymous',
  );
  check(
    'foreign-origin/simple requests cannot log out a user; successful logout revokes the old cookie',
  );

  const secondLogin = await call('/api/auth/login', {
    email: account.email,
    password: account.password,
  });
  const secondCookie = secondLogin.cookie.split(';')[0];
  await connection.execute(
    'UPDATE PhienDangNhap SET thoiDiemHetHan = DATE_SUB(NOW(3), INTERVAL 1 MINUTE) WHERE taiKhoanId = ?',
    [stored.maTaiKhoan],
  );
  assert.equal(
    (await call('/api/auth/session', undefined, secondCookie)).data.status,
    'anonymous',
  );
  check('expired sessions cannot be reused');

  mail.fail = true;
  const failedDelivery = await call('/api/auth/register', {
    ...account,
    email: 'delivery-failure@example.test',
  });
  assert.equal(failedDelivery.status, 201);
  assert.equal(failedDelivery.data.emailSent, false);
  const [[failedAccount]] = await connection.query(
    "SELECT trangThai FROM TaiKhoan WHERE email = 'delivery-failure@example.test'",
  );
  assert.equal(failedAccount.trangThai, 'ChoXacMinhEmail');
  mail.fail = false;
  check(
    'SMTP delivery failure keeps the account pending and reports delivery failure honestly',
  );

  const concurrent = await Promise.all([
    call('/api/auth/register', { ...account, email: 'race@example.test' }),
    call('/api/auth/register', { ...account, email: 'race@example.test' }),
  ]);
  assert.deepEqual(
    concurrent.map((result) => result.status).sort(),
    [201, 409],
  );
  const [[{ profiles }]] = await connection.query(
    "SELECT COUNT(*) AS profiles FROM HoSoNguoiDung h JOIN TaiKhoan t ON t.maTaiKhoan = h.taiKhoanId WHERE t.email = 'race@example.test'",
  );
  assert.equal(Number(profiles), 1);
  check(
    'concurrent registration creates exactly one account/profile and rolls back the loser',
  );

  let limited = false;
  for (let attempt = 0; attempt < 6; attempt++) {
    if (
      (
        await call('/api/auth/resend-verification', {
          email: 'unknown@example.test',
        })
      ).status === 429
    ) {
      limited = true;
      break;
    }
  }
  assert.equal(limited, true);
  check('repeated verification requests are rate-limited');
} catch (error) {
  console.error(error.sqlMessage ? `FAIL MySQL: ${error.code}` : error.message);
  process.exitCode = 1;
} finally {
  if (app) await app.close();
  if (connection) {
    if (owned) {
      const migrations = await readMigrations();
      const names = migrations.flatMap(({ sql }) =>
        [...sql.matchAll(/CREATE TABLE `([^`]+)`/g)].map((match) => match[1]),
      );
      await connection.query('SET FOREIGN_KEY_CHECKS = 0');
      try {
        for (const name of [...names, '_SyntaqmaMigration'])
          await connection.query(
            `DROP TABLE IF EXISTS ${quoteIdentifier(name)}`,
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
    `Finished: ${passed} auth checks. ${owned ? 'Test tables removed.' : 'Existing data left untouched.'}`,
  );
}
