import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { Test } from '@nestjs/testing';
import { AppModule } from '../dist/app.module.js';
import { SessionService } from '../dist/auth/session.service.js';
import { createTestSession } from './test-session.mjs';
import { AdministrationService } from '../dist/administration/administration.service.js';
import { bootstrapAdministrator } from './bootstrap-admin.mjs';
import {
  databaseUrl,
  openTestDatabase,
  quoteIdentifier,
} from './connection.mjs';
import { databaseTables, readMigrations } from './schema.mjs';
import { runMigrations } from './migrate.mjs';
import { seedAccess } from './seed.mjs';

let connection, app;
let owned = false,
  locked = false,
  passed = 0;
const check = (label) => console.log(`PASS ${++passed}: ${label}`);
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
  async function user(name, status = 'DangHoatDong', verified = true) {
    const id = randomUUID(),
      email = `${name}@example.test`;
    await connection.execute(
      `INSERT INTO TaiKhoan (maTaiKhoan, email, matKhauBam, trangThai, thoiDiemXacMinhEmail, thoiDiemCapNhat)
      VALUES (?, ?, 'integration-not-a-password', ?, ?, NOW(3))`,
      [id, email, status, verified ? new Date() : null],
    );
    await connection.execute(
      'INSERT INTO HoSoNguoiDung (maHoSoNguoiDung, taiKhoanId, tenHienThi, thoiDiemCapNhat) VALUES (?, ?, ?, NOW(3))',
      [randomUUID(), id, name],
    );
    const [[role]] = await connection.query(
      "SELECT maVaiTro FROM VaiTro WHERE tenVaiTro = 'NguoiHoc'",
    );
    await connection.execute(
      'INSERT INTO PhanCongVaiTro (maPhanCong, taiKhoanId, vaiTroId, khoaDangHieuLuc) VALUES (?, ?, ?, ?)',
      [randomUUID(), id, role.maVaiTro, `${id}:${role.maVaiTro}`],
    );
    return { id, email };
  }
  const first = await user('admin-first'),
    second = await user('admin-other');
  const learner = await user('learner'),
    other = await user('other');
  const pending = await user('pending', 'ChoXacMinhEmail', false),
    blocked = await user('locked', 'BiKhoa');
  const literal = await user('with_underscore');
  const reason = 'Khởi tạo Quản trị viên trong database kiểm thử.';
  const preview = await bootstrapAdministrator(connection, first.email, reason);
  assert.equal(preview.preview, true);
  assert.equal(
    (
      await connection.query(
        'SELECT COUNT(*) AS count FROM NhatKyQuanTriVaiTro',
      )
    )[0][0].count,
    0,
  );
  await assert.rejects(
    () => bootstrapAdministrator(connection, pending.email, reason, true),
    /xác minh/,
  );
  await assert.rejects(
    () =>
      bootstrapAdministrator(connection, 'missing@example.test', reason, true),
    /Không tìm thấy/,
  );
  check(
    'bootstrap preview does not write and rejects missing or unverified accounts',
  );

  const concurrentConnection = await openTestDatabase();
  let bootstrapResults;
  try {
    bootstrapResults = await Promise.allSettled([
      bootstrapAdministrator(connection, first.email, reason, true),
      bootstrapAdministrator(concurrentConnection, second.email, reason, true),
    ]);
  } finally {
    await concurrentConnection.end();
  }
  assert.equal(
    bootstrapResults.filter((result) => result.status === 'fulfilled').length,
    1,
  );
  const admin = bootstrapResults[0].status === 'fulfilled' ? first : second;
  const notAdmin = admin === first ? second : first;
  assert.equal(
    (await bootstrapAdministrator(connection, admin.email, reason, true))
      .alreadyAdministrator,
    true,
  );
  await assert.rejects(
    () => bootstrapAdministrator(connection, notAdmin.email, reason, true),
    /đã từng có/,
  );
  assert.equal(
    (
      await connection.query(
        'SELECT COUNT(*) AS count FROM NhatKyQuanTriVaiTro',
      )
    )[0][0].count,
    1,
  );
  check(
    'concurrent bootstrap creates one administrator and one audit; repeated or second-account bootstrap does not grant extra access',
  );

  process.env.DATABASE_URL = testUrl;
  process.env.WEB_ORIGIN = 'http://localhost:5173';
  let origin;
  async function startApp() {
    if (app) await app.close();
    const fixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = fixture.createNestApplication({ logger: false });
    await app.listen(0, '127.0.0.1');
    origin = await app.getUrl();
  }
  await startApp();
  async function cookie(account) {
    return `syntaqma_session=${(await createTestSession(app, app.get(SessionService), account.id)).token}`;
  }
  const adminCookie = await cookie(admin),
    learnerCookie = await cookie(learner),
    otherCookie = await cookie(other);
  async function call(path, body, token = adminCookie, validOrigin = true) {
    const response = await fetch(origin + '/api/administration' + path, {
      method: body === undefined ? 'GET' : 'POST',
      headers: {
        ...(token ? { Cookie: token } : {}),
        ...(body === undefined
          ? {}
          : {
              'Content-Type': 'application/json',
              Origin: validOrigin
                ? process.env.WEB_ORIGIN
                : 'https://foreign.example',
              ...(validOrigin ? { 'X-Syntaqma-Request': '1' } : {}),
            }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return {
      status: response.status,
      data: await response.json(),
      cache: response.headers.get('cache-control'),
    };
  }
  const targetPath = `/accounts/${learner.id}/role-assignments`;
  const grant = {
    roleName: 'GiaoVien',
    reason: 'Phân công giảng dạy khóa Writing 1.',
  };
  for (const path of [
    '/accounts',
    '/role-events',
    '/roles',
    '/accounts/' + learner.id,
  ]) {
    assert.equal((await call(path, undefined, '')).status, 401);
    assert.equal((await call(path, undefined, learnerCookie)).status, 403);
  }
  assert.equal((await call(targetPath, grant, '')).status, 401);
  assert.equal(
    (await call(targetPath, { ...grant, actorId: admin.id }, learnerCookie))
      .status,
    403,
  );
  assert.equal((await call(targetPath, grant, adminCookie, false)).status, 403);
  assert.equal((await call('/accounts')).cache, 'no-store');
  check(
    'HTTP denies anonymous/non-admin reads and forged-actor/foreign-origin writes; private responses are not cached',
  );

  const search = await call('/accounts?q=learner');
  assert.deepEqual(
    search.data.accounts.map((item) => item.id),
    [learner.id],
  );
  assert.equal(JSON.stringify(search.data).includes('matKhauBam'), false);
  assert.equal(
    JSON.stringify(search.data).includes('integration-not-a-password'),
    false,
  );
  assert.deepEqual(
    (await call('/accounts?q=_')).data.accounts.map((item) => item.id),
    [literal.id],
  );
  assert.equal((await call('/accounts?q=%25')).data.accounts.length, 0);
  assert.equal(
    (await call('/accounts?q=' + encodeURIComponent("' OR 1=1 --"))).data
      .accounts.length,
    0,
  );
  assert.equal((await call('/accounts?q=a&q=b')).status, 400);
  check(
    'search is bounded, treats wildcard characters literally and never returns password hashes',
  );

  for (const payload of [
    { roleName: 'SuperAdmin', reason: grant.reason },
    { roleName: [], reason: grant.reason },
    { roleName: 'GiaoVien', reason: 'short' },
  ])
    assert.equal(
      (await call(`/accounts/${randomUUID()}/role-assignments`, payload))
        .status,
      400,
    );
  assert.equal(
    (await call(`/accounts/${pending.id}/role-assignments`, grant)).status,
    409,
  );
  assert.equal(
    (await call(`/accounts/${blocked.id}/role-assignments`, grant)).status,
    409,
  );
  assert.equal(
    (await call(`/accounts/${randomUUID()}/role-assignments`, grant)).status,
    404,
  );
  assert.equal((await call('/role-events')).data.events.length, 1);
  check(
    'invalid roles, short reasons and inactive/unverified/missing targets cannot create assignments or audits',
  );

  // Start a fresh HTTP window for the successful assignment cases.
  await startApp();
  const results = await Promise.all([
    call(targetPath, grant),
    call(targetPath, grant),
  ]);
  assert.deepEqual(results.map((result) => result.status).sort(), [200, 409]);
  const added = results.find((result) => result.status === 200).data;
  assert.equal(added.roleName, 'GiaoVien');
  assert.ok(!Number.isNaN(Date.parse(added.assignedAt)));
  assert.equal((await call(targetPath, grant)).status, 409);
  const session = await app
    .get(SessionService)
    .get(learnerCookie.split('=')[1]);
  assert.ok(session.user.roles.includes('NguoiHoc'));
  assert.ok(session.user.roles.includes('GiaoVien'));
  assert.ok(session.user.permissions.includes('DANH_GIA_BAI_VIET'));
  assert.equal(
    (
      await app.get(SessionService).get(otherCookie.split('=')[1])
    ).user.roles.includes('GiaoVien'),
    false,
  );
  const logs = (await call('/role-events')).data.events;
  assert.equal(logs.length, 2);
  assert.ok(
    logs.some(
      (event) =>
        event.reason === grant.reason &&
        event.targetEmail === learner.email &&
        event.action === 'GanVaiTro',
    ),
  );
  check(
    'concurrent/retried assignment creates one grant and audit; the existing target session gains permission without affecting another account',
  );

  const different = await Promise.all([
    call(`/accounts/${other.id}/role-assignments`, grant),
    call(`/accounts/${other.id}/role-assignments`, {
      ...grant,
      roleName: 'BienTapVien',
    }),
  ]);
  assert.deepEqual(
    different.map((result) => result.status),
    [200, 200],
  );
  const updatedOther = (await call('/accounts?q=other')).data.accounts.find(
    (account) => account.id === other.id,
  );
  assert.ok(
    updatedOther.activeRoles.some((role) => role.roleName === 'GiaoVien'),
  );
  assert.ok(
    updatedOther.activeRoles.some((role) => role.roleName === 'BienTapVien'),
  );
  check(
    'two distinct roles can be assigned while preserving existing roles and their separate audit records',
  );

  // Only in the owned disposable database: force the audit insert to fail.
  const rollbackTarget = await user('rollback');
  const auditFailureReason = 'Forcing audit failure for transaction test';
  await connection.query(
    `ALTER TABLE NhatKyQuanTriVaiTro ADD CONSTRAINT syntaqma_test_audit_failure CHECK (lyDo <> 'Forcing audit failure for transaction test')`,
  );
  try {
    const response = await call(
      `/accounts/${rollbackTarget.id}/role-assignments`,
      { ...grant, reason: auditFailureReason },
    );
    assert.equal(response.status, 500);
    const [[count]] = await connection.execute(
      `SELECT COUNT(*) AS count FROM PhanCongVaiTro p JOIN VaiTro v ON v.maVaiTro = p.vaiTroId WHERE p.taiKhoanId = ? AND v.tenVaiTro = 'GiaoVien'`,
      [rollbackTarget.id],
    );
    assert.equal(count.count, 0);
  } finally {
    await connection.query(
      'ALTER TABLE NhatKyQuanTriVaiTro DROP CHECK syntaqma_test_audit_failure',
    );
  }
  check(
    'a failed audit insert rolls back the privilege grant in the same real MySQL transaction',
  );

  const catalog = (await call('/roles')).data.roles;
  assert.deepEqual(
    catalog.map((r) => r.name),
    ['NguoiHoc', 'GiaoVien', 'BienTapVien', 'QuanTriVien'],
  );
  assert.deepEqual(
    catalog
      .find((r) => r.name === 'GiaoVien')
      .permissions.map((p) => p.name)
      .sort(),
    ['BIEN_SOAN_NOI_DUNG', 'DANH_GIA_BAI_VIET', 'HOC_KHOA_HOC'],
  );
  const detail = (await call('/accounts/' + learner.id)).data;
  assert.equal(detail.account.id, learner.id);
  assert.ok(detail.permissions.some((p) => p.name === 'DANH_GIA_BAI_VIET'));
  assert.equal(detail.assignments.length, 2);
  assert.equal((await call('/accounts/' + randomUUID())).status, 404);
  assert.equal((await call('/roles')).cache, 'no-store');
  const filtered = (await call('/role-events?accountId=' + learner.id)).data
    .events;
  assert.ok(filtered.every((e) => e.targetId === learner.id));
  assert.ok(filtered.some((e) => e.assignmentId === added.assignmentId));
  assert.equal(
    (await call('/role-events?accountId=a&accountId=b')).status,
    400,
  );
  check(
    'role catalog, exact account permissions/history and account-scoped audit are read-only and protected',
  );

  async function feature(path, token) {
    return fetch(origin + path, { headers: { Cookie: token } });
  }
  const endPath = targetPath + '/' + added.assignmentId + '/end';
  const endReason = {
    reason: 'Kết thúc phân công sau học kỳ thử nghiệm.',
    actorId: other.id,
  };
  assert.equal(
    (await feature('/api/authoring/lessons', learnerCookie)).status,
    200,
  );
  assert.equal((await call(endPath, endReason, '')).status, 401);
  assert.equal((await call(endPath, endReason, learnerCookie)).status, 403);
  assert.equal(
    (await call(endPath, endReason, adminCookie, false)).status,
    403,
  );
  assert.equal((await call(endPath, { reason: 'short' })).status, 400);
  assert.equal(
    (
      await call(
        `/accounts/${other.id}/role-assignments/${added.assignmentId}/end`,
        endReason,
      )
    ).status,
    404,
  );
  assert.equal(
    (await call(targetPath + '/' + randomUUID() + '/end', endReason)).status,
    404,
  );
  const endFailure = 'Forcing end audit failure for transaction test';
  await connection.query(
    `ALTER TABLE NhatKyQuanTriVaiTro ADD CONSTRAINT syntaqma_test_end_audit_failure CHECK (lyDo <> 'Forcing end audit failure for transaction test')`,
  );
  try {
    assert.equal((await call(endPath, { reason: endFailure })).status, 500);
    assert.ok(
      (await call('/accounts/' + learner.id)).data.account.activeRoles.some(
        (r) => r.assignmentId === added.assignmentId,
      ),
    );
    assert.equal(
      (await feature('/api/authoring/lessons', learnerCookie)).status,
      200,
    );
  } finally {
    await connection.query(
      'ALTER TABLE NhatKyQuanTriVaiTro DROP CHECK syntaqma_test_end_audit_failure',
    );
  }
  check(
    'end-role checks session, origin, reason and exact owner; an audit failure rolls back revocation',
  );

  const concurrentEnds = await Promise.all([
    call(endPath, endReason),
    call(endPath, endReason),
  ]);
  assert.deepEqual(concurrentEnds.map((r) => r.status).sort(), [200, 409]);
  const ended = concurrentEnds.find((r) => r.status === 200).data;
  assert.ok(Number.isFinite(Date.parse(ended.endedAt)));
  const afterEnd = (await call('/accounts/' + learner.id)).data;
  assert.ok(
    afterEnd.account.activeRoles.some((r) => r.roleName === 'NguoiHoc'),
  );
  assert.ok(
    !afterEnd.account.activeRoles.some((r) => r.roleName === 'GiaoVien'),
  );
  assert.equal(
    afterEnd.assignments.find((r) => r.assignmentId === added.assignmentId)
      .status,
    'DaKetThuc',
  );
  assert.equal(
    (await feature('/api/authoring/lessons', learnerCookie)).status,
    403,
  );
  assert.equal(
    (await feature('/api/authoring/lessons', otherCookie)).status,
    200,
  );
  const currentSession = await app
    .get(SessionService)
    .get(learnerCookie.split('=')[1]);
  assert.equal(currentSession.status, 'authenticated');
  assert.ok(currentSession.user.permissions.includes('HOC_KHOA_HOC'));
  assert.ok(!currentSession.user.permissions.includes('DANH_GIA_BAI_VIET'));
  const endEvents = (
    await call('/role-events?accountId=' + learner.id)
  ).data.events.filter((e) => e.action === 'KetThucVaiTro');
  assert.equal(endEvents.length, 1);
  assert.equal(
    endEvents[0].actorName,
    admin === first ? 'admin-first' : 'admin-other',
  );
  check(
    'concurrent end creates one audit; existing session immediately loses teacher access while learner and other-account access survive',
  );

  const regrant = (await call(targetPath, grant)).data;
  assert.notEqual(regrant.assignmentId, added.assignmentId);
  assert.equal((await call(endPath, endReason)).status, 409);
  assert.ok(
    (await call('/accounts/' + learner.id)).data.account.activeRoles.some(
      (r) => r.assignmentId === regrant.assignmentId,
    ),
  );
  assert.equal(
    (await feature('/api/authoring/lessons', learnerCookie)).status,
    200,
  );
  const restored = (await call('/accounts/' + learner.id)).data;
  assert.equal(
    restored.assignments.filter((r) => r.roleName === 'GiaoVien').length,
    2,
  );
  // Ending an expired legacy assignment frees its uniqueness key, while preserving its record.
  await connection.execute(
    'UPDATE PhanCongVaiTro SET ngayKetThuc=TIMESTAMPADD(DAY,-1,NOW(3)) WHERE maPhanCong=?',
    [regrant.assignmentId],
  );
  assert.ok(
    !(await call('/accounts/' + learner.id)).data.account.activeRoles.some(
      (r) => r.roleName === 'GiaoVien',
    ),
  );
  assert.equal(
    (await call(targetPath + '/' + regrant.assignmentId + '/end', endReason))
      .status,
    200,
  );
  assert.equal((await call(targetPath, grant)).status, 200);
  check(
    'regrant creates a distinct assignment; stale end cannot revoke it; expired assignments can be closed without deleting history',
  );

  // The prior cases exercise multiple revocations within the same minute.
  await startApp();
  const adminDetail = (await call('/accounts/' + admin.id)).data;
  const adminAssignment = adminDetail.account.activeRoles.find(
    (r) => r.roleName === 'QuanTriVien',
  );
  const adminEndPath = `/accounts/${admin.id}/role-assignments/${adminAssignment.assignmentId}/end`;
  assert.equal((await call(adminEndPath, endReason)).status, 403);
  // In this disposable fixture only, permit a non-admin operator to exercise the last-admin guard.
  const [[teacherRole]] = await connection.query(
    "SELECT maVaiTro FROM VaiTro WHERE tenVaiTro='GiaoVien'",
  );
  const [[operationPermission]] = await connection.query(
    "SELECT maQuyen FROM QuyenHan WHERE tenQuyen='VAN_HANH_HE_THONG'",
  );
  await connection.execute(
    'INSERT INTO VaiTroQuyenHan (vaiTroId,quyenHanId) VALUES (?,?)',
    [teacherRole.maVaiTro, operationPermission.maQuyen],
  );
  try {
    assert.equal(
      (await call(adminEndPath, endReason, await cookie(other))).status,
      409,
    );
  } finally {
    await connection.execute(
      'DELETE FROM VaiTroQuyenHan WHERE vaiTroId=? AND quyenHanId=?',
      [teacherRole.maVaiTro, operationPermission.maQuyen],
    );
  }
  assert.ok(
    (await call('/accounts/' + admin.id)).data.account.activeRoles.some(
      (r) => r.assignmentId === adminAssignment.assignmentId,
    ),
  );
  check(
    'self-removal and removing the last verified active administrator are blocked without changing assignments',
  );

  const prePromotionCookie = await cookie(notAdmin);
  assert.equal((await call('/roles', undefined, prePromotionCookie)).status, 403);
  const additional = await call(`/accounts/${notAdmin.id}/role-assignments`, {
    roleName: 'QuanTriVien',
    reason: 'Phân công quản trị viên dự phòng trong kiểm thử.',
  });
  assert.equal(additional.status, 200);
  assert.equal((await call('/roles', undefined, prePromotionCookie)).status, 401);
  const newAdminCookie = await cookie(notAdmin);
  assert.equal((await call('/roles', undefined, newAdminCookie)).status, 200);
  const newAdminEndPath = `/accounts/${notAdmin.id}/role-assignments/${additional.data.assignmentId}/end`;
  const crossing = await Promise.all([
    call(newAdminEndPath, endReason),
    call(adminEndPath, endReason, newAdminCookie),
  ]);
  assert.deepEqual(crossing.map((r) => r.status).sort(), [200, 403]);
  const [[adminCount]] = await connection.query(
    `SELECT COUNT(*) AS count FROM PhanCongVaiTro p JOIN VaiTro v ON v.maVaiTro=p.vaiTroId JOIN TaiKhoan a ON a.maTaiKhoan=p.taiKhoanId WHERE v.tenVaiTro='QuanTriVien' AND p.trangThai='DangHieuLuc' AND p.ngayBatDau<=NOW(3) AND (p.ngayKetThuc IS NULL OR p.ngayKetThuc>NOW(3)) AND a.trangThai='DangHoatDong' AND a.thoiDiemXacMinhEmail IS NOT NULL`,
  );
  assert.equal(adminCount.count, 1);
  const revoked = crossing[0].status === 200 ? notAdmin : admin;
  const revokedCookie = revoked === admin ? adminCookie : newAdminCookie;
  const survivor = revoked === admin ? notAdmin : admin;
  assert.equal(
    (await bootstrapAdministrator(connection, survivor.email, reason, true))
      .alreadyAdministrator,
    true,
  );

  assert.equal((await call('/roles', undefined, revokedCookie)).status, 403);
  await assert.rejects(
    () =>
      app
        .get(AdministrationService)
        .end(revoked.id, learner.id, regrant.assignmentId, endReason.reason),
    /không còn quyền/,
  );
  check(
    'admin promotion requires a new MFA session; crossing revocations serialize, deny the revoked operator, and leave one admin',
  );

  await connection.execute(
    `UPDATE PhanCongVaiTro p JOIN VaiTro v ON v.maVaiTro = p.vaiTroId
    SET p.trangThai = 'DaKetThuc', p.ngayKetThuc = NOW(3), p.khoaDangHieuLuc = NULL WHERE p.taiKhoanId = ? AND v.tenVaiTro = 'QuanTriVien'`,
    [admin.id],
  );
  assert.equal((await call('/accounts')).status, 403);
  assert.equal(
    (
      await call(`/accounts/${learner.id}/role-assignments`, {
        ...grant,
        roleName: 'BienTapVien',
      })
    ).status,
    403,
  );
  await assert.rejects(
    () =>
      app
        .get(AdministrationService)
        .assign(admin.id, learner.id, { ...grant, roleName: 'BienTapVien' }),
    /không còn quyền/,
  );
  await assert.rejects(
    () => bootstrapAdministrator(connection, revoked.email, reason, true),
    /đã từng có/,
  );
  check(
    'revoked administrator access is denied on the next request and cannot be restored through first-admin bootstrap',
  );
} catch (error) {
  console.error(
    error.sqlMessage
      ? `FAIL MySQL: ${error.code}`
      : (error.stack ?? error.message),
  );
  process.exitCode = 1;
} finally {
  if (app) await app.close();
  if (connection) {
    if (owned) {
      const names = (await readMigrations()).flatMap(({ sql }) =>
        [...sql.matchAll(/CREATE TABLE `([^`]+)`/g)].map((m) => m[1]),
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
    `Finished: ${passed} administration checks. ${owned ? 'Test tables removed.' : 'Existing data left untouched.'}`,
  );
}
