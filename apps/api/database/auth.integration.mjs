import assert from 'node:assert/strict';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import { Secret, TOTP } from 'otpauth';
import { Test } from '@nestjs/testing';
import { Controller, Get, UseGuards } from '@nestjs/common';
import { AppModule } from '../dist/app.module.js';
import { AuthModule } from '../dist/auth/auth.module.js';
import { MailService } from '../dist/auth/mail.service.js';
import { MFA_COOKIE, SESSION_COOKIE } from '../dist/auth/session-cookie.js';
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
  async sendRecovery(email, id, token) {
    if (this.fail) throw new Error('test-SMTP-failure');
    this.sent.push({ email, id, token, purpose: 'recovery' });
  },
};
let connection;
let app;
let origin;
let owned = false;
let locked = false;
let passed = 0;
function check(label) {
  passed++;
  console.log(`PASS ${passed}: ${label}`);
}
async function startApp() {
  const fixture = await Test.createTestingModule({
    imports: [AppModule, AuthModule],
    controllers: [AccessProbe],
  })
    .overrideProvider(MailService)
    .useValue(mail)
    .compile();
  app = fixture.createNestApplication({ logger: false });
  await app.listen(0, '127.0.0.1');
  origin = await app.getUrl();
}

function fixtureCookie(response, name) {
  const value = response.cookies.find((cookie) => cookie.startsWith(`${name}=`));
  assert.ok(value, `Missing fixture cookie ${name}`);
  return value.split(';', 1)[0];
}

async function allowTimeInWindow(windowMs, minimumMs) {
  const remaining = windowMs - (Date.now() % windowMs);
  if (remaining < minimumMs) await delay(remaining + 100);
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
  process.env.MFA_ENCRYPTION_KEY = randomBytes(32).toString('base64url');
  process.env.AI_FEEDBACK_ENABLED = 'false';
  await startApp();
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
      cookies: response.headers.getSetCookie(),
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
  assert.equal(registration.status, 202);
  assert.deepEqual(registration.data, {
    status: 'verification-required',
  });
  assert.equal(registration.cookie, null);
  const [[stored]] = await connection.execute(
    'SELECT maTaiKhoan, matKhauBam, trangThai, thoiDiemXacMinhEmail FROM TaiKhoan WHERE email = ?',
    [account.email],
  );
  assert.equal(stored.matKhauBam, '!pending-verification');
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
    'registration creates a pending account and hashed token without a usable password',
  );

  assert.equal(
    (
      await call('/api/auth/register', {
        ...account,
        email: ' LEARNER@EXAMPLE.TEST ',
      })
    ).status,
    202,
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
  assert.equal(pendingLogin.status, 401);
  check('duplicate registration and unverified login have generic responses');

  const verify = (link) => call('/api/auth/verify-email', { ...account, ...link });
  assert.equal((await call('/api/auth/verify-email', mail.sent[0])).status, 400);

  assert.equal(
    (
      await verify({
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
  assert.equal((await verify(first)).status, 400);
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
  assert.equal((await verify(latest)).status, 400);
  await connection.execute(
    'UPDATE MaXacMinh SET thoiDiemHetHan = DATE_ADD(NOW(3), INTERVAL 30 MINUTE) WHERE maXacMinh = ?',
    [latest.id],
  );
  const confirmations = await Promise.all([
    verify(latest),
    verify(latest),
  ]);
  assert.deepEqual(
    confirmations.map((result) => result.status).sort(),
    [200, 400],
  );
  assert.equal((await verify(latest)).status, 400);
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
  assert.deepEqual(login.data.user.survey.topics.toSorted(), account.survey.topics.toSorted());
  assert.equal(login.data.user.survey.purpose, account.survey.purpose);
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
  assert.equal((await call('/api/auth/me', undefined, cookie)).status, 401);
  check(
    'role revocation and account locking take effect immediately in an existing session',
  );

  const freshLogin = await call('/api/auth/login', { email: account.email, password: account.password });
  const freshCookie = freshLogin.cookie.split(';')[0];
  assert.equal(
    (
      await call('/api/auth/logout', {}, freshCookie, {
        Origin: 'https://foreign.example',
      })
    ).status,
    403,
  );
  assert.equal(
    (await call('/api/auth/logout', {}, freshCookie, { 'X-Syntaqma-Request': '' }))
      .status,
    403,
  );
  assert.equal(
    (await call('/api/auth/session', undefined, freshCookie)).data.status,
    'authenticated',
  );
  assert.equal((await call('/api/auth/logout', {}, freshCookie)).status, 204);
  assert.equal(
    (await call('/api/auth/session', undefined, freshCookie)).data.status,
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

  const activeLogin = await call('/api/auth/login', { email: account.email, password: account.password });
  const activeCookie = activeLogin.cookie.split(';')[0];
  const resetRequest = await call('/api/auth/forgot-password', { email: account.email });
  assert.equal(resetRequest.status, 202);
  assert.deepEqual(resetRequest.data, (await call('/api/auth/forgot-password', { email: 'unknown@example.test' })).data);
  const recovery = mail.sent.at(-1);
  assert.equal(recovery.purpose, 'recovery');
  const newPassword = 'a long trail across two hills';
  assert.equal((await verify({ ...recovery, password: newPassword })).status, 400);
  assert.equal((await call('/api/auth/reset-password', { ...latest, password: newPassword })).status, 400);
  const resetInput = { ...recovery, password: newPassword };
  assert.equal((await call('/api/auth/reset-password', resetInput)).status, 204);
  assert.equal((await call('/api/auth/reset-password', resetInput)).status, 400);
  assert.equal((await call('/api/auth/me', undefined, activeCookie)).status, 401);
  assert.equal((await call('/api/auth/login', { email: account.email, password: newPassword })).status, 200);
  check('recovery tokens are purpose-bound, single-use, and reset revokes existing sessions');

  await connection.query('DELETE FROM HanMucBaoMat');
  const loginAfterReset = () => call('/api/auth/login', { email: account.email, password: newPassword });
  const currentSession = fixtureCookie(await loginAfterReset(), SESSION_COOKIE);
  const otherSession = fixtureCookie(await loginAfterReset(), SESSION_COOKIE);
  const changedPassword = 'a light comes through the valley';
  const change = (currentPassword) => call('/api/auth/change-password', {
    currentPassword, password: changedPassword,
  }, currentSession);
  assert.equal((await change('wrong current password')).status, 401);
  assert.equal((await change(newPassword)).status, 204);
  assert.equal((await call('/api/auth/me', undefined, currentSession)).status, 200);
  assert.equal((await call('/api/auth/me', undefined, otherSession)).status, 401);
  assert.equal((await loginAfterReset()).status, 401);
  assert.equal((await call('/api/auth/login', { email: account.email, password: changedPassword })).status, 200);
  check('changing an Argon2id password keeps the current session and revokes the others');

  mail.fail = true;
  const failedDelivery = await call('/api/auth/register', {
    ...account,
    email: 'delivery-failure@example.test',
  });
  assert.equal(failedDelivery.status, 202);
  assert.deepEqual(failedDelivery.data, registration.data);
  const [[failedAccount]] = await connection.query(
    "SELECT trangThai FROM TaiKhoan WHERE email = 'delivery-failure@example.test'",
  );
  assert.equal(failedAccount.trangThai, 'ChoXacMinhEmail');
  mail.fail = false;
  check(
    'SMTP failure keeps the account pending and returns the standard acknowledgement',
  );

  const concurrent = await Promise.all([
    call('/api/auth/register', { ...account, email: 'race@example.test' }),
    call('/api/auth/register', { ...account, email: 'race@example.test' }),
  ]);
  assert.deepEqual(
    concurrent.map((result) => result.status).sort(),
    [202, 202],
  );
  const [[{ profiles }]] = await connection.query(
    "SELECT COUNT(*) AS profiles FROM HoSoNguoiDung h JOIN TaiKhoan t ON t.maTaiKhoan = h.taiKhoanId WHERE t.email = 'race@example.test'",
  );
  assert.equal(Number(profiles), 0);
  check(
    'concurrent registration does not create a profile before email verification',
  );

  // A separate synthetic account keeps the MFA cases independent of the learner's history.
  await connection.query('DELETE FROM HanMucBaoMat');
  const promotedId = randomUUID();
  const promotedEmail = 'promoted@example.test';
  await connection.execute(
    `INSERT INTO TaiKhoan (maTaiKhoan, email, matKhauBam, trangThai,
     thoiDiemXacMinhEmail, thoiDiemCapNhat)
     SELECT ?, ?, matKhauBam, 'DangHoatDong', NOW(3), NOW(3)
     FROM TaiKhoan WHERE maTaiKhoan = ?`,
    [promotedId, promotedEmail, stored.maTaiKhoan],
  );
  await connection.execute(
    `INSERT INTO HoSoNguoiDung (maHoSoNguoiDung, taiKhoanId, tenHienThi, thoiDiemCapNhat)
     VALUES (?, ?, ?, NOW(3))`,
    [randomUUID(), promotedId, 'MFA fixture'],
  );
  const loginPromoted = () => call('/api/auth/login', { email: promotedEmail, password: changedPassword });
  const ordinaryLogin = await loginPromoted();
  assert.equal(ordinaryLogin.status, 200);
  const ordinarySession = fixtureCookie(ordinaryLogin, SESSION_COOKIE);
  assert.equal((await call('/api/auth/me', undefined, ordinarySession)).status, 200);
  await connection.execute(
    `INSERT INTO PhanCongVaiTro (maPhanCong, taiKhoanId, vaiTroId, khoaDangHieuLuc)
     SELECT ?, ?, maVaiTro, CONCAT(?, ':', maVaiTro) FROM VaiTro WHERE tenVaiTro = 'QuanTriVien'`,
    [randomUUID(), promotedId, promotedId],
  );
  assert.equal((await call('/test-access/admin', undefined, ordinarySession)).status, 401);
  const enroll = await loginPromoted();
  assert.equal(enroll.data.status, 'mfa-setup');
  const enrollCookie = fixtureCookie(enroll, MFA_COOKIE);
  const setup = await call('/api/auth/mfa/setup', undefined, enrollCookie);
  assert.equal(setup.status, 200);
  const totp = new TOTP({ secret: Secret.fromBase32(setup.data.secret), digits: 6, algorithm: 'SHA1', period: 30 });
  const finish = (code, challenge) => call('/api/auth/mfa/finish', { code }, challenge);
  await allowTimeInWindow(30_000, 3_000);
  const enrollmentCode = totp.generate({ timestamp: Date.now() - 30_000 });
  const enrolled = await finish(enrollmentCode, enrollCookie);
  assert.equal(enrolled.status, 200);
  assert.equal(enrolled.data.recoveryCodes.length, 8);
  const adminSession = fixtureCookie(enrolled, SESSION_COOKIE);
  assert.equal((await call('/test-access/admin', undefined, adminSession)).status, 200);
  check('promotion invalidates a password-only session and enrollment enables administrator access');

  const totpLogin = await loginPromoted();
  assert.equal(totpLogin.data.status, 'mfa-required');
  const totpChallenge = fixtureCookie(totpLogin, MFA_COOKIE);
  assert.equal((await finish(enrollmentCode, totpChallenge)).status, 401);
  const authenticated = await finish(totp.generate(), totpChallenge);
  assert.equal(authenticated.status, 200);
  assert.equal((await call('/test-access/admin', undefined, fixtureCookie(authenticated, SESSION_COOKIE))).status, 200);
  const recoveryLogin = await loginPromoted();
  const recovered = await finish(enrolled.data.recoveryCodes[0], fixtureCookie(recoveryLogin, MFA_COOKIE));
  assert.equal(recovered.status, 200);
  const nextRecoveryLogin = await loginPromoted();
  assert.equal((await finish(enrolled.data.recoveryCodes[0], fixtureCookie(nextRecoveryLogin, MFA_COOKIE))).status, 401);
  check('TOTP login rejects a previously accepted code and one recovery code is consumed only once');

  await connection.query('DELETE FROM HanMucBaoMat');
  await allowTimeInWindow(60_000, 12_000);
  const resendFixture = () => call('/api/auth/resend-verification', { email: 'threshold@example.test' });
  const limited = await Promise.all(Array.from({ length: 4 }, resendFixture));
  assert.deepEqual(limited.map(({ status }) => status).sort(), [202, 202, 202, 429]);
  await app.close();
  app = undefined;
  await startApp();
  assert.equal((await resendFixture()).status, 429);
  check('concurrent requests share a persisted rate window across application restarts');
} catch (error) {
  const location = error.stack?.match(/auth\.integration\.mjs:(\d+)/)?.[1];
  console.error(error.sqlMessage ? `FAIL MySQL: ${error.code}` : error.message);
  if (location) console.error(`Fixture line: ${location}`);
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
