import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { Test } from '@nestjs/testing';
import { AppModule } from '../dist/app.module.js';
import { SessionService } from '../dist/auth/session.service.js';
import { createTestSession } from './test-session.mjs';
import { checkLearningHearts } from './learning-hearts.integration.mjs';
import {
  databaseUrl,
  openTestDatabase,
  quoteIdentifier,
} from './connection.mjs';
import { databaseTables, readMigrations } from './schema.mjs';
import { runMigrations } from './migrate.mjs';
import { seedAccess, seedCourses } from './seed.mjs';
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
  await seedCourses(connection);
  await seedCourses(connection);
  const [[courseCount]] = await connection.query(
    "SELECT COUNT(*) AS count FROM KhoaHoc WHERE khongGian='study'",
  );
  assert.equal(courseCount.count, 3, 'Course seeding must be idempotent');
  const content = await readUnitPackage();
  assert.equal((await importUnit(connection, content)).imported, true);
  assert.equal((await importUnit(connection, content)).imported, false);
  const modified = structuredClone(content);
  modified.lessons[0].title = 'Changed';
  await assert.rejects(() => importUnit(connection, modified), /phiên bản mới/);
  const [[counts]] =
    await connection.query(`SELECT (SELECT COUNT(*) FROM BaiHoc) AS lessons,
    (SELECT COUNT(*) FROM HoatDongBaiHoc) AS activities, (SELECT COUNT(*) FROM ChinhSachChamDiemHoatDong) AS policies,
    (SELECT COUNT(*) FROM DeBaiViet) AS tasks`);
  assert.deepEqual(
    { ...counts },
    { lessons: 7, activities: 77, policies: 56, tasks: 1 },
  );
  const [[task]] = await connection.query(
    'SELECT maDeBai, soTuToiThieu, soTuToiDa, soCauToiThieu, soCauToiDa, boTieuChiDanhGiaId FROM DeBaiViet',
  );
  assert.equal(task.soTuToiThieu, null);
  assert.equal(task.boTieuChiDanhGiaId, null);
  assert.equal(task.soCauToiThieu, 5);
  check(
    'imports seven real lessons with private answers; repeated import is safe and changed content is refused',
  );

  process.env.LEARNING_HEARTS_ENABLED = 'false';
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
    const session = await createTestSession(app, app.get(SessionService), id);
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
    const endpoint = path.startsWith('/api/') ? path : '/api/learning' + path;
    const response = await fetch(origin + endpoint, {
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
  const unitId = `content:${content.course.id}:${content.version}:${content.unit.id}`;
  for (const lesson of content.lessons) {
    lesson.id = `${unitId}:${lesson.id}`;
    for (const activity of lesson.activities) activity.id = `${lesson.id}:${activity.id}`;
  }
  const firstActivity = (id) => `${content.lessons[0].id}:${id}`;
  const path = `/lessons/${content.lessons[0].id}`;
  await connection.execute('UPDATE DeBaiViet SET hienThi=false WHERE maDeBai=?', [task.maDeBai]);
  assert.equal((await call(path, undefined, learner.cookie)).status, 403);
  assert.equal((await call(path, undefined, teacher.cookie)).status, 403);
  await connection.execute('UPDATE DeBaiViet SET hienThi=true WHERE maDeBai=?', [task.maDeBai]);
  assert.equal((await call('/catalog', undefined, '')).status, 401);
  assert.equal((await call('/catalog', undefined, teacher.cookie)).status, 200);
  assert.equal(
    (await call(path + '/open', {}, learner.cookie, false)).status,
    403,
  );
  assert.equal((await call('/lessons/missing/open', {})).status, 404);
  const catalog = await call('/catalog');
  assert.deepEqual(
    catalog.data.courses.map((course) => [course.title, course.availability]),
    [
      ['Writing 1', 'available'],
      ['Writing 2', 'coming-soon'],
      ['Writing 3', 'coming-soon'],
    ],
  );
  const writingId = catalog.data.courses[0].units[0].writingTask.id;
  const writingPath = `/writing-tasks/${writingId}`;
  assert.equal((await call(writingPath)).status, 403);
  assert.equal((await call(writingPath, undefined, '')).status, 401);
  assert.equal((await call('/writing-tasks/missing')).status, 404);
  assert.equal(catalog.data.courses[0].units[0].lessons.length, 7);
  assert.deepEqual(
    catalog.data.courses[0].units[0].lessons.map((lesson) => lesson.access),
    ['available', ...Array(6).fill('locked')],
  );
  const nextPath = `/lessons/${content.lessons[1].id}`;
  assert.equal((await call(nextPath)).status, 403);
  assert.equal((await call(nextPath + '/open', {})).status, 403);
  assert.equal(
    (
      await call(nextPath + '/progress', {
        revision: 0,
        requestId: randomUUID(),
        action: 'continue',
        activityId: firstActivity('reading-1'),
      })
    ).status,
    403,
  );
  const [[beforeOpen]] = await connection.query(
    'SELECT COUNT(*) AS count FROM TienDoBaiHoc',
  );
  assert.equal(beforeOpen.count, 0, 'Locked lesson must not create progress');
  await connection.execute(
    "UPDATE BaiHoc SET trangThai = 'BiKhoa' WHERE maBaiHoc = ?",
    [content.lessons[0].id],
  );
  assert.equal(
    (await call('/catalog')).data.courses[0].units[0].lessons[0].access,
    'locked',
  );
  assert.equal((await call(path)).status, 403);
  await connection.execute(
    "UPDATE BaiHoc SET trangThai = 'SanSang' WHERE maBaiHoc = ?",
    [content.lessons[0].id],
  );
  check(
    'sequential access blocks direct content, open and save requests without creating progress; unpublished lessons stay visible and locked',
  );
  assert.equal(catalog.data.courses[0].units[0].writingTask.maxSentences, 6);
  const publicLesson = await call(path);
  assert.equal(publicLesson.data.activities.length, 11);
  assert.equal(publicLesson.data.activities[0].readingContext.match(/^\d+\. /gm).length, 12);
  assert.equal(JSON.stringify(publicLesson.data).includes('accepted'), false);
  assert.equal(
    JSON.stringify(publicLesson.data).includes('answerSourceBlock'),
    false,
  );
  check(
    'real HTTP enforces session, current permission and origin; public content contains no answer policy',
  );

  const lastPath = `/lessons/${content.lessons.at(-1).id}`;
  const staff = [teacher, await user('BienTapVien'), await user('QuanTriVien')];
  for (const person of staff) {
    const staffCatalog = await call('/catalog', undefined, person.cookie);
    assert.equal(staffCatalog.status, 200);
    assert.deepEqual(
      staffCatalog.data.courses[0].units[0].lessons.map((lesson) => [
        lesson.access,
        lesson.status,
      ]),
      Array.from({ length: 7 }, () => ['available', 'new']),
    );
    assert.equal(
      (await call(writingPath, undefined, person.cookie)).status,
      200,
    );
    assert.equal(
      staffCatalog.data.courses[0].units[0].writingTask.access,
      'available',
    );
    const workspace = await call(
      '/api/writing/tasks/' + writingId + '/open',
      {},
      person.cookie,
    );
    assert.equal(workspace.status, 200);
    const draftPath = '/api/writing/workspaces/' + workspace.data.id;
    const draft = await call(
      draftPath + '/draft',
      {
        revision: workspace.data.revision,
        key: randomUUID(),
        content: 'My name is Mai. I enjoy learning English.',
        outline: 'Introduce myself.',
      },
      person.cookie,
    );
    assert.equal(draft.status, 200);
    assert.equal(
      draft.data.content,
      'My name is Mai. I enjoy learning English.',
    );
    assert.equal((await call(draftPath, undefined, other.cookie)).status, 404);
    const last = await call(lastPath, undefined, person.cookie);
    assert.equal(last.status, 200);
    assert.equal(JSON.stringify(last.data).includes('accepted'), false);
    const opened = await call(lastPath + '/open', {}, person.cookie);
    assert.equal(opened.status, 200);
    const action = {
      revision: opened.data.revision,
      requestId: randomUUID(),
      action: 'visit',
      activityId: opened.data.currentActivityId,
    };
    const saved = await call(lastPath + '/progress', action, person.cookie);
    assert.equal(saved.status, 200);
    assert.equal(saved.data.completed, false);
    assert.deepEqual(saved.data.completedActivityIds, []);

    // The same session must return to sequential access when staff access expires.
    await connection.execute(
      `INSERT INTO PhanCongVaiTro (maPhanCong,taiKhoanId,vaiTroId,khoaDangHieuLuc)
       SELECT ?,?,maVaiTro,CONCAT(?,':',maVaiTro) FROM VaiTro WHERE tenVaiTro='NguoiHoc'`,
      [randomUUID(), person.id, person.id],
    );
    const staffWhere = `taiKhoanId = ? AND vaiTroId IN
      (SELECT maVaiTro FROM VaiTro WHERE tenVaiTro IN ('GiaoVien','BienTapVien','QuanTriVien'))`;
    await connection.execute(
      `UPDATE PhanCongVaiTro SET ngayBatDau = DATE_ADD(NOW(3), INTERVAL 1 DAY) WHERE ${staffWhere}`,
      [person.id],
    );
    assert.equal((await call(lastPath, undefined, person.cookie)).status, 403);
    assert.equal(
      (await call(writingPath, undefined, person.cookie)).status,
      403,
    );
    await connection.execute(
      `UPDATE PhanCongVaiTro SET ngayBatDau = DATE_SUB(NOW(3), INTERVAL 1 DAY),
       ngayKetThuc = DATE_SUB(NOW(3), INTERVAL 1 SECOND) WHERE ${staffWhere}`,
      [person.id],
    );
    assert.equal(
      (await call(lastPath + '/open', {}, person.cookie)).status,
      403,
    );
    assert.equal(
      (await call(writingPath, undefined, person.cookie)).status,
      403,
    );
    await connection.execute(
      `UPDATE PhanCongVaiTro SET ngayKetThuc = NULL, trangThai = 'DaKetThuc' WHERE ${staffWhere}`,
      [person.id],
    );
    assert.equal(
      (
        await call(
          lastPath + '/progress',
          { ...action, revision: saved.data.revision, requestId: randomUUID() },
          person.cookie,
        )
      ).status,
      403,
    );
    const revokedCatalog = await call('/catalog', undefined, person.cookie);
    assert.equal(
      revokedCatalog.data.courses[0].units[0].writingTask.access,
      'locked',
    );
    assert.equal(
      (await call(writingPath, undefined, person.cookie)).status,
      403,
    );
    // Keep existing private work readable, as when a published task is later hidden.
    assert.equal(
      (await call(draftPath, undefined, person.cookie)).data.content,
      draft.data.content,
    );
    assert.equal(
      revokedCatalog.data.courses[0].units[0].lessons.at(-1).access,
      'locked',
    );
    assert.equal(
      revokedCatalog.data.courses[0].units[0].lessons.at(-1).status,
      'started',
    );
    await connection.execute(
      `UPDATE PhanCongVaiTro SET trangThai = 'DangHieuLuc' WHERE ${staffWhere}`,
      [person.id],
    );
    assert.equal(
      (await call(lastPath + '/open', {}, person.cookie)).data.revision,
      saved.data.revision,
    );
    await connection.execute(
      "UPDATE BaiHoc SET trangThai='BiKhoa' WHERE maBaiHoc=?",
      [content.lessons.at(-1).id],
    );
    assert.equal((await call(lastPath, undefined, person.cookie)).status, 403);
    await connection.execute(
      "UPDATE BaiHoc SET trangThai='SanSang' WHERE maBaiHoc=?",
      [content.lessons.at(-1).id],
    );
  }
  assert.deepEqual((await call('/catalog')).data, catalog.data);
  assert.equal((await call(lastPath, undefined, other.cookie)).status, 403);
  check(
    'all three staff roles can open lessons and create/save own writing without prerequisites; ineffective staff assignments restore prerequisite checks and retain private work',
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
        activityId: firstActivity('question-1'),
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
    activityId: firstActivity('question-1'),
    value: 'B',
  };
  const first = await call(path + '/progress', wrong);
  assert.equal(first.status, 200);
  assert.equal(first.data.answers[firstActivity('question-1')].correct, false);
  const replay = await call(path + '/progress', wrong);
  assert.equal(replay.status, 200);
  assert.equal(replay.data.answers[firstActivity('question-1')].attempts, 1);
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

  assert.equal(state.queueOrder.at(-1), firstActivity('question-1'));
  assert.equal(state.currentActivityId, firstActivity('question-1'));
  assert.equal(state.awaitingContinue, true);
  state = await change(path, state, 'continue', firstActivity('question-1'));
  assert.equal(state.currentActivityId, firstActivity('question-2'));
  assert.equal(
    (
      await call(path + '/progress', {
        revision: state.revision,
        requestId: randomUUID(),
        action: 'answer',
        activityId: firstActivity('question-1'),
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
        activityId: firstActivity('question-2'),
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
    contentVersion: content.lessons[0].id,
    currentActivityId: firstActivity('question-3'),
    completedActivityIds: [firstActivity('reading-1'), firstActivity('reading-2'), firstActivity('reading-3'), firstActivity('question-2')],
    answers: {
      [firstActivity('question-1')]: { value: 'B', correct: false, attempts: 2 },
      [firstActivity('question-2')]: { value: 'B', correct: true, attempts: 1 },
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
  assert.equal(recovered.queueOrder.at(-1), firstActivity('question-1'));
  check(
    'older saved progress opens with a retry queue while preserving answers, attempts and completed activities',
  );

  // This fixture completes a whole Unit in seconds. Use two app lifecycles
  // while verifying that the same learner's session and progress survive.
  await startApp();
  for (const [index, lesson] of content.lessons.entries()) {
    if (index === Math.floor(content.lessons.length / 2)) await startApp();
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
      assert.equal(state.answers[firstActivity('question-1')].attempts, 2);
    assert.equal(state.completed, true);
    assert.equal(state.completedActivityIds.length, 11);
    assert.deepEqual((await call(lessonPath + '/open', {})).data, state);
    const access = (await call('/catalog')).data.courses[0].units[0].lessons;
    const completedCount =
      content.lessons.findIndex((item) => item.id === lesson.id) + 1;
    assert.deepEqual(
      access.map((item) => item.access),
      access.map((_, index) =>
        index < completedCount
          ? 'completed'
          : index === completedCount
            ? 'available'
            : 'locked',
      ),
    );
    assert.equal(
      (await call(path)).status,
      200,
      'Completed lessons remain reviewable',
    );
    assert.equal(
      (await call(nextPath, undefined, other.cookie)).status,
      403,
      'One learner cannot unlock lessons for another',
    );
  }
  const finishedCatalog = await call('/catalog');
  assert.equal(
    finishedCatalog.data.courses[0].units[0].writingTask.access,
    'available',
  );
  const writingBrief = await call(writingPath);
  assert.equal(writingBrief.status, 200);
  assert.equal(writingBrief.data.prompt, content.unit.writingTask.prompt);
  assert.deepEqual(
    writingBrief.data.requirements,
    content.unit.writingTask.requirements,
  );
  assert.equal(writingBrief.data.readingContext.match(/^\d+\. /gm).length, 12);
  assert.equal((await call(writingPath, undefined, other.cookie)).status, 403);
  check(
    'three real course entries remain visible; the Unit writing brief unlocks after all lessons and stays isolated by account',
  );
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

  await checkLearningHearts({
    connection, call, user, startApp, check, studyLesson: content.lessons[0], writer: learner, writingId,
  });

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
        for (const table of ['TrangThaiTraiTim', ...names, '_SyntaqmaMigration'])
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
