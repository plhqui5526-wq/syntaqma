import assert from 'node:assert/strict';
import { setTimeout as sleep } from 'node:timers/promises';

export async function accountCases(ctx, c, check) {
  const [[initialAudit]] = await c.query(
    'SELECT COUNT(*) AS n FROM NhatKyQuanTriVaiTro',
  );
  const base = {
    displayName: 'B1 synthetic learner',
    email: 'b1-new@example.test',
    password: 'B1 synthetic password!',
    survey: {
      purpose: 'HocTap',
      confidence: 'HoiTuTin',
      studyTime: 'Tu1Den2Gio',
      topics: ['CongNghe', 'HocTap'],
    },
  };
  const invalid = [
    ['unknown'],
    ['HocTap', 'HocTap'],
    ['HocTap', 'CongNghe', 'DuLich', 'CongDong'],
    [1],
    null,
    'HocTap',
    ['HocTap '],
  ];
  let client = 10;
  for (const topics of invalid) {
    const reply = await ctx.call(
      '/api/auth/register',
      { ...base, survey: { ...base.survey, topics } },
      null,
      { client: '192.0.2.' + client++ },
    );
    assert.equal(reply.status, 400);
  }
  const [[none]] = await c.query(
    "SELECT COUNT(*) AS total FROM TaiKhoan WHERE email='b1-new@example.test'",
  );
  assert.equal(Number(none.total), 0);
  check(
    'B1-account-api: invalid, duplicated, excessive and malformed topics are rejected without partial registration',
  );

  const registration = await ctx.call('/api/auth/register', base, null, {
    client: '192.0.2.30',
  });
  assert.equal(registration.status, 201);
  assert.equal(registration.cookie, null);
  assert.deepEqual(registration.data, {
    status: 'verification-required',
    emailSent: true,
  });
  const pending = await ctx.call(
    '/api/auth/login',
    { email: base.email, password: base.password },
    null,
    { client: '192.0.2.31' },
  );
  assert.equal(pending.status, 403);
  assert.equal(pending.data.code, 'EMAIL_UNVERIFIED');
  const token = ctx.mail.sent.find((m) => m.email === base.email);
  assert.equal(
    (
      await ctx.call(
        '/api/auth/verify-email',
        { id: token.id, token: token.token },
        null,
        { client: '192.0.2.32' },
      )
    ).status,
    200,
  );
  assert.equal(
    (
      await ctx.call(
        '/api/auth/verify-email',
        { id: token.id, token: token.token },
        null,
        { client: '192.0.2.33' },
      )
    ).status,
    400,
  );
  const login = await ctx.call(
    '/api/auth/login',
    { email: base.email, password: base.password },
    null,
    { client: '192.0.2.34' },
  );
  assert.equal(login.status, 200);
  assert.ok(login.cookie);
  assert.deepEqual(login.data.user.survey, {
    ...base.survey,
    topics: ['HocTap', 'CongNghe'],
  });
  const [[stored]] = await c.execute(
    'SELECT matKhauBam FROM TaiKhoan WHERE email=?',
    [base.email],
  );
  assert.match(stored.matKhauBam, /^\$argon2id\$/);
  for (const secret of [base.password, token.token, stored.matKhauBam])
    assert.ok(!JSON.stringify(login.data).includes(secret));
  check(
    'B1-account-api: registration, verification, login and exact legacy topic ordering work without leaking credentials',
  );

  const [[session]] = await c.execute(
    'SELECT * FROM PhienDangNhap WHERE taiKhoanId=?',
    [login.data.user.id],
  );
  assert.equal(session.userAgent, null);
  assert.equal(session.diaChiIpBam, null);
  await c.execute(
    "UPDATE PhienDangNhap SET lanCuoiSuDung='2026-01-01',userAgent='B1 retained historical agent',diaChiIpBam=REPEAT('1',64) WHERE maPhienDangNhap=?",
    [session.maPhienDangNhap],
  );
  const [before] = await c.execute(
    'SELECT * FROM PhienDangNhap WHERE maPhienDangNhap=?',
    [session.maPhienDangNhap],
  );
  for (let i = 0; i < 2; i++)
    assert.equal(
      (await ctx.call('/api/auth/session', undefined, login.cookie)).status,
      200,
    );
  const [after] = await c.execute(
    'SELECT * FROM PhienDangNhap WHERE maPhienDangNhap=?',
    [session.maPhienDangNhap],
  );
  assert.deepEqual(after, before);
  assert.equal(
    (
      await ctx.call('/api/auth/logout', {}, login.cookie, {
        client: '192.0.2.35',
      })
    ).status,
    204,
  );
  assert.equal(
    (await ctx.call('/api/auth/session', undefined, login.cookie)).data.status,
    'anonymous',
  );
  const [[revoked]] = await c.execute(
    'SELECT thoiDiemThuHoi FROM PhienDangNhap WHERE maPhienDangNhap=?',
    [session.maPhienDangNhap],
  );
  assert.ok(revoked.thoiDiemThuHoi);
  check(
    'B1-security: session hash/TTL/revocation remain; reads retain historical metadata and no longer update last-used time',
  );

  const db = ctx.database,
    original = db.transaction.bind(db);
  const counts = async () => {
    const result = {};
    for (const table of [
      'TaiKhoan',
      'HoSoNguoiDung',
      'LuaChonChuDeNguoiDung',
      'PhanCongVaiTro',
    ])
      result[table] = (
        await c.query('SELECT COUNT(*) AS n FROM ' + table)
      )[0][0].n;
    return result;
  };
  const beforeLoss = await counts();
  let fault = true,
    links = 0;
  db.transaction = (work) =>
    original(async (connection) => {
      const execute = connection.execute.bind(connection);
      connection.execute = (sql, ...args) => {
        if (
          fault &&
          typeof sql === 'string' &&
          sql.startsWith('INSERT INTO LuaChonChuDeNguoiDung') &&
          ++links === 2
        ) {
          fault = false;
          connection.destroy();
        }
        return execute(sql, ...args);
      };
      try {
        return await work(connection);
      } finally {
        connection.execute = execute;
      }
    });
  const lost = { ...base, email: 'b1-db-disconnect@example.test' };
  try {
    assert.equal(
      (
        await ctx.call('/api/auth/register', lost, null, {
          client: '192.0.2.36',
        })
      ).status,
      500,
    );
  } finally {
    db.transaction = original;
  }
  for (let i = 0; i < 20; i++) {
    const [[row]] = await c.execute(
      'SELECT COUNT(*) AS total FROM TaiKhoan WHERE email=?',
      [lost.email],
    );
    if (!Number(row.total)) break;
    await sleep(25);
  }
  const [[rolledBack]] = await c.execute(
    'SELECT COUNT(*) AS total FROM TaiKhoan WHERE email=?',
    [lost.email],
  );
  assert.equal(Number(rolledBack.total), 0);
  assert.equal(
    ctx.mail.sent.some((m) => m.email === lost.email),
    false,
  );
  assert.deepEqual(await counts(), beforeLoss);
  check(
    'B1-account-api: a real test SQL connection lost during the second topic insert rolls back account/profile/topics/role',
  );

  const held = ctx.mail.holdNext(),
    abort = new AbortController();
  const committed = { ...base, email: 'b1-response-lost@example.test' };
  const request = ctx.call('/api/auth/register', committed, null, {
    client: '192.0.2.37',
    signal: abort.signal,
  });
  await held.started;
  abort.abort();
  held.release();
  await assert.rejects(request, (e) => e.name === 'AbortError');
  assert.equal(
    (
      await ctx.call('/api/auth/register', committed, null, {
        client: '192.0.2.38',
      })
    ).status,
    409,
  );
  const [[once]] = await c.execute(
    'SELECT COUNT(*) AS total FROM TaiKhoan WHERE email=?',
    [committed.email],
  );
  assert.equal(Number(once.total), 1);
  const first = ctx.mail.sent.find((m) => m.email === committed.email);
  await c.execute(
    'UPDATE MaXacMinh SET thoiDiemTao=DATE_SUB(NOW(3),INTERVAL 2 MINUTE) WHERE maXacMinh=?',
    [first.id],
  );
  assert.equal(
    (
      await ctx.call(
        '/api/auth/resend-verification',
        { email: committed.email },
        null,
        { client: '192.0.2.39' },
      )
    ).status,
    202,
  );
  assert.equal(
    ctx.mail.sent.filter((m) => m.email === committed.email).length,
    2,
  );
  check(
    'B1-account-api: HTTP abort after commit and retry keep one pending account, recoverable by resend',
  );

  const optional = {
    displayName: base.displayName,
    email: 'b1-no-survey@example.test',
    password: base.password,
  };
  assert.equal(
    (
      await ctx.call('/api/auth/register', optional, null, {
        client: '192.0.2.40',
      })
    ).status,
    201,
  );
  const [topics] = await c.execute(
    'SELECT l.* FROM LuaChonChuDeNguoiDung l JOIN HoSoNguoiDung p ON p.maHoSoNguoiDung=l.hoSoNguoiDungId JOIN TaiKhoan a ON a.maTaiKhoan=p.taiKhoanId WHERE a.email=?',
    [optional.email],
  );
  assert.equal(topics.length, 0);
  assert.equal(
    (await c.query('SELECT COUNT(*) AS n FROM NhatKyQuanTriVaiTro'))[0][0].n,
    initialAudit.n,
  );
  check(
    'B1-account-api: optional survey remains optional and automatic learner assignment creates no administrative role event',
  );
  return {
    registration: registration.data,
    authenticated: login.data,
    loggedOut: { status: 'anonymous', user: null },
  };
}
