import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { Test } from '@nestjs/testing';
import { AppModule } from '../dist/app.module.js';
import { SessionService } from '../dist/auth/session.service.js';
import {
  databaseUrl,
  openTestDatabase,
  quoteIdentifier,
} from './connection.mjs';
import { databaseTables, readMigrations } from './schema.mjs';
import { runMigrations } from './migrate.mjs';
import { seedAccess } from './seed.mjs';
import { readUnitPackage, importUnit } from './import-unit.mjs';

let connection;
let app;
let owned = false;
let locked = false;
let passed = 0;
function check(label) {
  console.log(`PASS ${++passed}: ${label}`);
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
  const content = await readUnitPackage();
  assert.equal((await importUnit(connection, content)).imported, true);
  assert.equal((await importUnit(connection, content)).imported, false);
  const modified = structuredClone(content);
  modified.lessons[0].title = 'Changed';
  await assert.rejects(() => importUnit(connection, modified), /phiên bản mới/);
  const [[counts]] =
    await connection.query(`SELECT (SELECT COUNT(*) FROM BaiHoc) AS lessons,
    (SELECT COUNT(*) FROM HoatDongBaiHoc) AS activities, (SELECT COUNT(*) FROM ChinhSachChamDiemHoatDong) AS policies,
    (SELECT COUNT(*) FROM NguLieuHocPhan) AS texts, (SELECT COUNT(*) FROM DeBaiViet) AS tasks`);
  assert.deepEqual(
    { ...counts },
    { lessons: 7, activities: 77, policies: 56, texts: 1, tasks: 1 },
  );
  const [[task]] = await connection.query(
    'SELECT soTuToiThieu, soTuToiDa, soCauToiThieu, soCauToiDa, boTieuChiDanhGiaId FROM DeBaiViet',
  );
  assert.equal(task.soTuToiThieu, null);
  assert.equal(task.boTieuChiDanhGiaId, null);
  assert.equal(task.soCauToiThieu, 5);
  check(
    'imports seven real lessons with private answers; repeated import is safe and changed content is refused',
  );

  process.env.DATABASE_URL = testUrl;
  process.env.WEB_ORIGIN = 'http://localhost:5173';
  const fixture = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  app = fixture.createNestApplication({ logger: false });
  await app.listen(0, '127.0.0.1');
  const origin = await app.getUrl();
  async function user(role = 'NguoiHoc') {
    const id = randomUUID();
    await connection.execute(
      `INSERT INTO TaiKhoan (maTaiKhoan, email, matKhauBam, trangThai, thoiDiemXacMinhEmail, thoiDiemCapNhat)
      VALUES (?, ?, 'test-not-a-password', 'DangHoatDong', NOW(3), NOW(3))`,
      [id, `${id}@example.test`],
    );
    await connection.execute(
      'INSERT INTO HoSoNguoiDung (maHoSoNguoiDung, taiKhoanId, tenHienThi, thoiDiemCapNhat) VALUES (?, ?, ?, NOW(3))',
      [randomUUID(), id, 'Learning test'],
    );
    const [[assigned]] = await connection.execute(
      'SELECT maVaiTro FROM VaiTro WHERE tenVaiTro = ?',
      [role],
    );
    await connection.execute(
      'INSERT INTO PhanCongVaiTro (maPhanCong, taiKhoanId, vaiTroId, khoaDangHieuLuc) VALUES (?, ?, ?, ?)',
      [randomUUID(), id, assigned.maVaiTro, `${id}:${assigned.maVaiTro}`],
    );
    const session = await app.get(SessionService).create(id, {});
    return { id, cookie: `syntaqma_session=${session.token}` };
  }
  const learner = await user();
  const other = await user();
  const teacher = await user('GiaoVien');
  async function call(
    path,
    body,
    cookie = learner.cookie,
    customHeader = true,
  ) {
    const response = await fetch(origin + '/api/learning' + path, {
      method: body === undefined ? 'GET' : 'POST',
      headers: {
        ...(cookie ? { Cookie: cookie } : {}),
        ...(body === undefined
          ? {}
          : {
              'Content-Type': 'application/json',
              Origin: process.env.WEB_ORIGIN,
              ...(customHeader ? { 'X-Syntaqma-Request': '1' } : {}),
            }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: response.status, data: await response.json() };
  }
  const path = `/lessons/${content.lessons[0].id}`;
  assert.equal((await call('/catalog', undefined, '')).status, 401);
  assert.equal((await call('/catalog', undefined, teacher.cookie)).status, 403);
  assert.equal(
    (await call(path + '/open', {}, learner.cookie, false)).status,
    403,
  );
  assert.equal((await call('/lessons/missing/open', {})).status, 404);
  const catalog = await call('/catalog');
  assert.equal(catalog.data.courses[0].units[0].lessons.length, 7);
  assert.equal(catalog.data.courses[0].units[0].writingTask.maxSentences, 6);
  const publicLesson = await call(path);
  assert.equal(publicLesson.data.activities.length, 11);
  assert.equal(publicLesson.data.centralText.sentences.length, 12);
  assert.equal(JSON.stringify(publicLesson.data).includes('accepted'), false);
  assert.equal(
    JSON.stringify(publicLesson.data).includes('answerSourceBlock'),
    false,
  );
  check(
    'real HTTP enforces session, current permission and origin; public content contains no answer policy',
  );

  let state = (await call(path + '/open', {})).data;
  assert.equal(state.revision, 0);
  const publicActivities = publicLesson.data.activities;
  async function change(lessonPath, current, action, activityId, extra = {}) {
    const response = await call(lessonPath + '/progress', {
      revision: current.revision,
      requestId: randomUUID(),
      action,
      activityId,
      ...extra,
    });
    assert.equal(response.status, 200, JSON.stringify(response.data));
    return response.data;
  }
  assert.equal(
    (
      await call(path + '/progress', {
        revision: state.revision,
        requestId: randomUUID(),
        action: 'answer',
        activityId: 'question-1',
        value: 'A',
      })
    ).status,
    400,
  );
  while (
    publicActivities.find((a) => a.id === state.currentActivityId).kind ===
    'reading'
  ) {
    const current = publicActivities.find(
      (a) => a.id === state.currentActivityId,
    );
    while (
      (state.readingPositions[current.id] ?? 0) <
      current.pages.length - 1
    ) {
      state = await change(path, state, 'reading-part', current.id, {
        readingPart: state.readingPositions[current.id] + 1,
      });
      assert.deepEqual((await call(path + '/open', {})).data, state);
    }
    state = await change(path, state, 'continue', current.id);
  }
  const beforeWrong = state.revision;
  const wrong = {
    revision: state.revision,
    requestId: randomUUID(),
    action: 'answer',
    activityId: 'question-1',
    value: 'B',
  };
  const first = await call(path + '/progress', wrong);
  assert.equal(first.status, 200);
  assert.equal(first.data.answers['question-1'].correct, false);
  const replay = await call(path + '/progress', wrong);
  assert.equal(replay.status, 200);
  assert.equal(replay.data.answers['question-1'].attempts, 1);
  assert.equal(replay.data.revision, beforeWrong + 1);
  assert.equal(
    (await call(path + '/progress', { ...wrong, value: 'C' })).status,
    409,
  );
  assert.equal(
    (
      await call(path + '/progress', {
        ...wrong,
        requestId: randomUUID(),
        value: 'A',
      })
    ).status,
    409,
  );
  state = replay.data;
  const invalid = await call(path + '/progress', {
    ...wrong,
    revision: state.revision,
    requestId: randomUUID(),
    value: 'Z',
  });
  assert.equal(invalid.status, 400);
  assert.equal((await call(path + '/open', {})).data.revision, beforeWrong + 1);
  check(
    'wrong answers persist; a lost-response retry does not consume attempts; stale or changed retries cannot overwrite progress',
  );

  assert.equal(state.queueOrder.at(-1), 'question-1');
  assert.equal(state.currentActivityId, 'question-1');
  assert.equal(state.awaitingContinue, true);
  state = await change(path, state, 'continue', 'question-1');
  assert.equal(state.currentActivityId, 'question-2');
  assert.equal(
    (
      await call(path + '/progress', {
        revision: state.revision,
        requestId: randomUUID(),
        action: 'answer',
        activityId: 'question-1',
        value: 'A',
      })
    ).status,
    400,
  );
  const concurrent = await Promise.all(
    [1, 2].map(() =>
      call(path + '/progress', {
        revision: state.revision,
        requestId: randomUUID(),
        action: 'answer',
        activityId: 'question-2',
        value: 'B',
      }),
    ),
  );
  assert.deepEqual(concurrent.map((r) => r.status).sort(), [200, 409]);
  assert.equal((await call(path + '/open', {}, other.cookie)).data.revision, 0);
  check(
    'concurrent tabs serialize one save; another account has independent progress',
  );

  const legacy = {
    revision: 8,
    contentVersion: content.version,
    currentActivityId: 'question-3',
    completedActivityIds: ['reading-1', 'reading-2', 'reading-3', 'question-2'],
    answers: {
      'question-1': { value: 'B', correct: false, attempts: 2 },
      'question-2': { value: 'B', correct: true, attempts: 1 },
    },
    completed: false,
  };
  await connection.execute(
    `UPDATE TienDoBaiHoc t JOIN HanhTrinhHocTap j ON j.maHanhTrinh = t.hanhTrinhId
    SET t.duLieuPhien = ?, t.phienBanChinhSua = 8 WHERE j.taiKhoanId = ?`,
    [JSON.stringify(legacy), other.id],
  );
  const recovered = (await call(path + '/open', {}, other.cookie)).data;
  assert.equal(recovered.revision, 8);
  assert.deepEqual(recovered.answers, legacy.answers);
  assert.deepEqual(recovered.completedActivityIds, legacy.completedActivityIds);
  assert.equal(recovered.currentActivityId, legacy.currentActivityId);
  assert.equal(recovered.queueOrder.at(-1), 'question-1');
  check(
    'older saved progress opens with a retry queue while preserving answers, attempts and completed activities',
  );

  for (const lesson of content.lessons) {
    const lessonPath = `/lessons/${lesson.id}`;
    state = (await call(lessonPath + '/open', {})).data;
    const publicData = (await call(lessonPath)).data;
    let turns = 0;
    while (!state.completed || state.awaitingContinue) {
      assert.ok(++turns < 200, 'Lesson did not terminate');
      const activity = lesson.activities.find(
        (item) => item.id === state.currentActivityId,
      );
      const display = publicData.activities.find(
        (item) => item.id === activity.id,
      );
      if (state.awaitingContinue)
        state = await change(lessonPath, state, 'continue', activity.id);
      else if (activity.kind === 'reading') {
        const part = state.readingPositions[activity.id] ?? 0;
        state = await change(
          lessonPath,
          state,
          part < display.pages.length - 1 ? 'reading-part' : 'continue',
          activity.id,
          part < display.pages.length - 1 ? { readingPart: part + 1 } : {},
        );
      } else {
        state = await change(lessonPath, state, 'answer', activity.id, {
          value:
            activity.kind === 'order'
              ? activity.answer.accepted
              : activity.answer.accepted[0],
        });
      }
    }
    if (lesson.id === content.lessons[0].id)
      assert.equal(state.answers['question-1'].attempts, 2);
    assert.equal(state.completed, true);
    assert.equal(state.completedActivityIds.length, 11);
    assert.deepEqual((await call(lessonPath + '/open', {})).data, state);
  }
  const finishedCatalog = await call('/catalog');
  assert.equal(
    finishedCatalog.data.courses[0].units[0].lessons.every(
      (lesson) => lesson.status === 'completed',
    ),
    true,
  );
  const [[journey]] = await connection.execute(
    'SELECT trangThai FROM HanhTrinhHocTap WHERE taiKhoanId = ?',
    [learner.id],
  );
  assert.equal(journey.trangThai, 'DangHoc');
  check(
    'all five exercise types and 21 reading activities complete and reload across all seven lessons',
  );

  await connection.execute(
    "UPDATE PhanCongVaiTro SET trangThai = 'DaKetThuc', ngayKetThuc = NOW(3), khoaDangHieuLuc = NULL WHERE taiKhoanId = ?",
    [learner.id],
  );
  assert.equal((await call('/catalog')).status, 403);
  check('revoking the learner role takes effect on an existing session');
} catch (error) {
  console.error(
    error.sqlMessage
      ? `FAIL MySQL: ${error.code} (${error.message.split(':')[0]})`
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
    `Finished: ${passed} learning checks. ${owned ? 'Test tables removed.' : 'Existing data left untouched.'}`,
  );
}
