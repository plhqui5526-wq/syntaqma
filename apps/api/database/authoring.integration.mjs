import { AssignmentService } from '../dist/assignments/assignment.service.js';
import { createOperator, assignSource } from './assignment-fixture.mjs';
import assert from 'node:assert/strict';
import { SessionService } from '../dist/auth/session.service.js';
import { importWritingRubric } from './import-writing-rubric.mjs';
import { createRequire } from 'node:module';
import { randomUUID } from 'node:crypto';
import { AppModule } from '../dist/app.module.js';
import { ProgressService } from '../dist/learning/progress.service.js';
import { CatalogService } from '../dist/learning/catalog.service.js';
import { readingDisclosure } from '../dist/learning/activity-presentation.js';
import {
  databaseUrl,
  openTestDatabase,
  quoteIdentifier,
} from './connection.mjs';
import { databaseTables, readMigrations } from './schema.mjs';
import { runMigrations } from './migrate.mjs';
import { seedAccess, seedCourses } from './seed.mjs';
import { importUnit, readUnitPackage, unitPackageId } from './import-unit.mjs';
const require = createRequire(new URL('../package.json', import.meta.url));
const { Test } = require('@nestjs/testing');
const argon2 = require('argon2');
let passed = 0;
const check = (label) => console.log('PASS ' + ++passed + ': ' + label);
let connection;
let app;
let origin;
let owned = false;
let locked = false;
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
  if (Number(acquired) !== 1) throw new Error('Test database is in use');
  locked = true;
  if ((await databaseTables(connection, database)).length)
    throw new Error('Refusing a nonempty test database');
  owned = true;
  await runMigrations(connection);
  await seedAccess(connection);
  await seedCourses(connection);
  const { rubricId } = await importWritingRubric(connection);
  await importUnit(connection, await readUnitPackage(), { rubricId });
  const id = randomUUID();
  await connection.execute(
    `INSERT INTO TaiKhoan (maTaiKhoan, email, matKhauBam, trangThai, thoiDiemXacMinhEmail, thoiDiemCapNhat)
    VALUES (?, ?, ?, 'DangHoatDong', NOW(3), NOW(3))`,
    [
      id,
      'learning-qa@example.test',
      await argon2.hash('Learning-QA-Only-2026!'),
    ],
  );
  await connection.execute(
    'INSERT INTO HoSoNguoiDung (maHoSoNguoiDung, taiKhoanId, tenHienThi, thoiDiemCapNhat) VALUES (?, ?, ?, NOW(3))',
    [randomUUID(), id, 'Người học thử'],
  );
  const [[role]] = await connection.query(
    "SELECT maVaiTro FROM VaiTro WHERE tenVaiTro = 'NguoiHoc'",
  );
  await connection.execute(
    'INSERT INTO PhanCongVaiTro (maPhanCong, taiKhoanId, vaiTroId, khoaDangHieuLuc) VALUES (?, ?, ?, ?)',
    [randomUUID(), id, role.maVaiTro, `${id}:${role.maVaiTro}`],
  );
  process.env.DATABASE_URL = testUrl;
  process.env.WEB_ORIGIN = 'http://127.0.0.1:5174';
  async function startApp() {
    if (app) await app.close();
    const fixture = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = fixture.createNestApplication({ logger: false });
    await app.listen(0, '127.0.0.1');
    origin = await app.getUrl();
  }
  await startApp();
  // Complete one real lesson through the same service used by HTTP, only in the owned QA database.
  const studySource = await readUnitPackage();
  for (const sourceLesson of studySource.lessons) {
    const lesson = await app
      .get(CatalogService)
      .accessibleLesson(id, `${unitPackageId(studySource)}:${sourceLesson.id}`);
    const progress = app.get(ProgressService);
    let state = await progress.open(id, lesson.id);
    let turns = 0;
    while (!state.completed || state.awaitingContinue) {
      if (++turns > 100) throw new Error('QA completion did not terminate');
      const current = lesson.activities.find(
        (activity) => activity.id === state.currentActivityId,
      );
      const sourceActivity = sourceLesson.activities.find(
        (activity) =>
          activity.id ===
          (lesson.identity?.activities.find((a) => a.id === current.id)
            ?.legacyId ?? current.id),
      );
      const part = state.readingPositions[current.id] ?? 0;
      const disclosure = readingDisclosure(current.pages?.[part], current.markupVersion, state.readingReveals?.[current.id]?.[part]);
      let action = 'continue';
      if (!state.awaitingContinue) {
        if (current.kind !== 'reading') action = 'answer';
        else if (disclosure.next !== null) action = 'reading-reveal';
        else if (part < current.pages.length - 1) action = 'reading-part';
      }
      state = await progress.save(id, lesson.id, {
        revision: state.revision,
        requestId: randomUUID(),
        action,
        activityId: current.id,
        ...(action === 'reading-part' ? { readingPart: part + 1 } : {}),
        ...(action === 'answer'
          ? {
              value:
                current.kind === 'order'
                  ? sourceActivity.answer.accepted
                  : sourceActivity.answer.accepted[0],
            }
          : {}),
      });
    }
  }

  async function account(roleName) {
    const userId = randomUUID();
    await connection.execute(
      "INSERT INTO TaiKhoan (maTaiKhoan,email,matKhauBam,trangThai,thoiDiemXacMinhEmail,thoiDiemCapNhat) VALUES (?,?,'test','DangHoatDong',NOW(3),NOW(3))",
      [userId, userId + '@example.test'],
    );
    await connection.execute(
      'INSERT INTO HoSoNguoiDung (maHoSoNguoiDung,taiKhoanId,tenHienThi,thoiDiemCapNhat) VALUES (?,?,?,NOW(3))',
      [randomUUID(), userId, roleName],
    );
    const [[role]] = await connection.execute(
      'SELECT maVaiTro FROM VaiTro WHERE tenVaiTro=?',
      [roleName],
    );
    await connection.execute(
      'INSERT INTO PhanCongVaiTro (maPhanCong,taiKhoanId,vaiTroId,khoaDangHieuLuc) VALUES (?,?,?,?)',
      [randomUUID(), userId, role.maVaiTro, userId + ':' + role.maVaiTro],
    );
    return {
      id: userId,
      cookie:
        'syntaqma_session=' +
        (await app.get(SessionService).create(userId, {})).token,
    };
  }
  const teacher = await account('GiaoVien'),
    editor = await account('BienTapVien'),
    other = await account('GiaoVien'),
    newLearner = await account('NguoiHoc');
  const learner = {
    id,
    cookie:
      'syntaqma_session=' +
      (await app.get(SessionService).create(id, {})).token,
  };
  const operator = await createOperator(connection, app);
  async function call(path, body, auth = teacher.cookie, header = true) {
    // Existing regression scenarios explicitly dispatch their review work first.
    if (auth === editor.cookie) {
      const match = path.match(
        /^\/api\/(editorial\/lessons|writing-editorial\/drafts)\/([^/]+)/,
      );
      if (match) {
        const table =
          match[1] === 'editorial/lessons'
            ? 'LanGuiDuyetBaiHoc'
            : 'LanGuiDuyetDeBaiViet';
        const field =
          match[1] === 'editorial/lessons'
            ? 'banNhapBaiHocId'
            : 'banNhapDeBaiId';
        const [[send]] = await connection.execute(
          `SELECT maLanGuiDuyet FROM ${table} WHERE ${field}=? ORDER BY soLanGui DESC LIMIT 1`,
          [decodeURIComponent(match[2])],
        );
        if (send)
          await assignSource(
            connection,
            app,
            operator,
            match[1] === 'editorial/lessons' ? 'lesson' : 'task',
            send.maLanGuiDuyet,
            editor.id,
          );
      }
    }

    const r = await fetch(origin + path, {
      method: body === undefined ? 'GET' : 'POST',
      headers: {
        ...(auth ? { Cookie: auth } : {}),
        ...(body === undefined
          ? {}
          : {
              'Content-Type': 'application/json',
              Origin: process.env.WEB_ORIGIN,
              ...(header ? { 'X-Syntaqma-Request': '1' } : {}),
            }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: r.status, data: await r.json() };
  }
  const author = '/api/authoring/lessons',
    review = '/api/editorial/lessons';
  assert.equal((await call(author, undefined, '')).status, 401);
  assert.equal((await call(author, undefined, learner.cookie)).status, 403);
  assert.equal((await call(review, undefined, teacher.cookie)).status, 403);
  assert.equal((await call(author, {}, teacher.cookie, false)).status, 403);
  check(
    'session, separate author/editor permissions and mutation-origin protection',
  );
  const contexts = (await call(author + '/contexts')).data.units;
  const unitId = contexts[0].id;
  const create = { unitId, key: randomUUID() };
  const creates = await Promise.all([
    call(author, create),
    call(author, create),
  ]);
  assert.deepEqual(
    creates.map((x) => x.status),
    [200, 200],
  );
  let state = creates[0].data;
  assert.equal(state.id, creates[1].data.id);
  const path = author + '/' + state.id,
    editorPath = review + '/' + state.id;
  assert.equal((await call(path, undefined, other.cookie)).status, 404);
  assert.equal((await call(editorPath, undefined, editor.cookie)).status, 404);
  assert.equal(
    (await call(path + '/submit', { revision: 1, key: randomUUID() })).status,
    400,
  );
  check(
    'idempotent concurrent creation, ownership, and incomplete draft rejection',
  );
  const base = {
    title: '',
    prompt: '',
    paragraphs: [],
    options: [],
    groups: [],
    accepted: [],
    readingContext: '1. I am a student.',
  };
  const activities = [
    {
      ...base,
      id: 'read',
      kind: 'reading',
      title: 'Theory',
      markupVersion: 1,
      paragraphs: ['**A sentence**\n---\n[It has a subject and a verb.]', 'A second page.'],
    },
    {
      ...base,
      id: 'choice',
      kind: 'choice',
      title: 'Choose',
      prompt: 'Choose **am**.',
      markupVersion: 1,
      options: [
        { id: 'A', text: '**am**' },
        { id: 'B', text: 'is' },
      ],
      accepted: ['A'],
    },
    {
      ...base,
      id: 'identify',
      kind: 'identify',
      title: 'Identify',
      prompt: 'Identify the subject.',
      accepted: ['I'],
    },
    {
      ...base,
      id: 'fill',
      kind: 'fill',
      title: 'Fill',
      prompt: 'I ___ a student.',
      accepted: ['am'],
    },
    {
      ...base,
      id: 'correct',
      kind: 'correct',
      title: 'Correct',
      prompt: 'I is a student.',
      accepted: ['I am a student.'],
    },
    {
      ...base,
      id: 'order',
      kind: 'order',
      title: 'Order',
      prompt: 'Make a sentence.',
      groups: [
        { id: 'B', text: 'am a student.' },
        { id: 'A', text: 'I' },
      ],
      accepted: ['A', 'B'],
    },
  ];
  const data = {
    title: 'Extra sentence practice',
    objective: 'Build complete sentences.',
    description: 'Six activity types.',
    minutes: 12,
    activities,
  };
  const save = { revision: 1, key: randomUUID(), data };
  state = (await call(path + '/save', save)).data;
  assert.equal(state.revision, 2);
  const [[form]] = await connection.execute(
    "SELECT COALESCE(JSON_CONTAINS_PATH(anhChupNguon, 'one', '$.activities'),0) AS duplicated FROM BanNhapBaiHoc WHERE maBanNhap=?",
    [state.id],
  );
  assert.equal(form.duplicated, 0);
  assert.deepEqual(state.data.activities, data.activities);
  assert.equal((await call(path + '/save', save)).data.revision, 2);
  assert.equal(
    (
      await call(path + '/save', {
        ...save,
        data: { ...data, title: 'Changed' },
      })
    ).status,
    409,
  );
  assert.equal(
    (await call(path + '/save', { ...save, key: randomUUID() })).status,
    409,
  );
  assert.equal(state.issues.length, 0);
  check('six activity types, readiness, exact retry and stale-save protection');
  const send = { revision: 2, key: randomUUID() };
  state = (await call(path + '/submit', send)).data;
  assert.equal(state.status, 'ChoDuyet');
  assert.equal((await call(path + '/submit', send)).data.history.length, 1);
  assert.equal(
    (await call(path + '/save', { revision: 3, key: randomUUID(), data }))
      .status,
    409,
  );
  const [[editorRole]] = await connection.query(
    "SELECT maVaiTro FROM VaiTro WHERE tenVaiTro='BienTapVien'",
  );
  await connection.execute(
    'INSERT INTO PhanCongVaiTro (maPhanCong,taiKhoanId,vaiTroId,khoaDangHieuLuc) VALUES (?,?,?,?)',
    [
      randomUUID(),
      teacher.id,
      editorRole.maVaiTro,
      teacher.id + ':' + editorRole.maVaiTro,
    ],
  );
  assert.equal(
    (
      await call(
        editorPath + '/decision',
        { revision: 3, key: randomUUID(), decision: 'approve', note: 'Self' },
        teacher.cookie,
      )
    ).status,
    403,
  );
  assert.equal(
    (
      await call(
        editorPath + '/publish',
        { revision: 3, key: randomUUID() },
        editor.cookie,
      )
    ).status,
    409,
  );
  const revise = {
    revision: 3,
    key: randomUUID(),
    decision: 'revise',
    note: 'Clarify the objective.',
  };
  state = (await call(editorPath + '/decision', revise, editor.cookie)).data;
  assert.equal(state.status, 'CanChinhSua');
  assert.equal(
    (await call(editorPath + '/decision', revise, editor.cookie)).data.history
      .length,
    1,
  );
  const changed = {
    ...data,
    title: 'Private title until resubmission',
    objective: 'Identify subjects and use am correctly.',
  };
  state = (
    await call(path + '/save', {
      revision: 4,
      key: randomUUID(),
      data: changed,
    })
  ).data;
  const frozen = (await call(editorPath, undefined, editor.cookie)).data;
  assert.equal(frozen.data.objective, data.objective);
  assert.equal(frozen.history[0].data.objective, data.objective);
  const reviewedRow = (
    await call(review, undefined, editor.cookie)
  ).data.drafts.find((d) => d.id === state.id);
  assert.equal(reviewedRow.title, data.title);
  assert.equal(
    (await call(author)).data.drafts.find((d) => d.id === state.id).title,
    changed.title,
  );
  assert.equal(reviewedRow.course, 'Writing 1');
  assert.equal(reviewedRow.unitNumber, 1);
  assert.equal(frozen.target.course, 'Writing 1');
  assert.deepEqual(frozen.data.activities, data.activities);
  check(
    'fixed submission, no self-approval, no premature publication, and rejected drafts stay private while editing',
  );
  state = (await call(path + '/submit', { revision: 5, key: randomUUID() }))
    .data;
  assert.equal(state.history.length, 2);
  state = (
    await call(
      editorPath + '/decision',
      {
        revision: 6,
        key: randomUUID(),
        decision: 'approve',
        note: 'Ready to publish.',
      },
      editor.cookie,
    )
  ).data;
  assert.equal(state.status, 'DaPheDuyet');
  const alternateEditor = await account('BienTapVien');
  const jobs = app.get(AssignmentService);
  const [[approvedJob]] = await connection.execute(
    'SELECT maCongViec AS id FROM CongViec WHERE lanGuiBaiHocId=?',
    [state.history[0].id],
  );
  const approvedWork = await jobs.detail(approvedJob.id);
  let transferred = await jobs.change(operator.id, approvedJob.id, {
    action: 'assign',
    revision: approvedWork.job.revision,
    key: randomUUID(),
    assigneeId: alternateEditor.id,
    dueAt: null,
    reason: 'QA transfer publication responsibility',
  });
  assert.equal(transferred.job.status, 'reviewed');
  assert.deepEqual(transferred.job.completedAt, approvedWork.job.completedAt);
  assert.deepEqual(transferred.job.dueAt, approvedWork.job.dueAt);
  assert.equal((await call(editorPath, undefined, editor.cookie)).status, 403);
  assert.equal(
    (
      await call(
        editorPath + '/publish',
        { revision: 7, key: randomUUID() },
        editor.cookie,
      )
    ).status,
    403,
  );
  assert.equal(
    (await call(editorPath, undefined, alternateEditor.cookie)).status,
    200,
  );
  transferred = await jobs.change(operator.id, approvedJob.id, {
    action: 'assign',
    revision: transferred.job.revision,
    key: randomUUID(),
    assigneeId: editor.id,
    dueAt: null,
    reason: 'QA restore publication responsibility',
  });
  assert.equal(transferred.job.status, 'reviewed');
  check(
    'only the assigned editor can publish an approved version; hand-off preserves the original decision time and deadline',
  );

  const [oldProgress] = await connection.query(
    'SELECT t.* FROM TienDoBaiHoc t JOIN HanhTrinhHocTap j ON j.maHanhTrinh=t.hanhTrinhId WHERE j.taiKhoanId=?',
    [id],
  );
  const oldCatalog = (
    await call('/api/learning/catalog', undefined, learner.cookie)
  ).data;
  const [[beforeCounts]] = await connection.query(
    'SELECT COUNT(*) AS versions FROM PhienBanKhoaHoc',
  );
  await connection.query(
    "ALTER TABLE XuatBanBaiHoc ADD CONSTRAINT qa_publish_failure CHECK (thoiDiemXuatBan < '2000-01-01')",
  );
  try {
    assert.equal(
      (
        await call(
          editorPath + '/publish',
          { revision: 7, key: randomUUID() },
          editor.cookie,
        )
      ).status,
      500,
    );
  } finally {
    await connection.query(
      'ALTER TABLE XuatBanBaiHoc DROP CHECK qa_publish_failure',
    );
  }
  assert.equal(
    (
      await connection.query('SELECT COUNT(*) AS versions FROM PhienBanKhoaHoc')
    )[0][0].versions,
    beforeCounts.versions,
  );
  assert.equal(
    (await call(editorPath, undefined, editor.cookie)).data.history[0]
      .publishedAt,
    null,
  );
  check(
    'publication failure rolls back all cloned course content and audit together',
  );
  const pub = { revision: 7, key: randomUUID() };
  const publications = await Promise.all([
    call(editorPath + '/publish', pub, editor.cookie),
    call(editorPath + '/publish', pub, editor.cookie),
  ]);
  assert.deepEqual(
    publications.map((x) => x.status),
    [200, 200],
  );
  state = publications[0].data;
  assert.ok(state.history[0].publishedAt);
  const publishedRow = (
    await call(review, undefined, editor.cookie)
  ).data.drafts.find((d) => d.id === state.id);
  assert.ok(publishedRow.publishedAt);
  assert.equal(publishedRow.title, changed.title);
  assert.equal(
    (
      await connection.query('SELECT COUNT(*) AS count FROM XuatBanBaiHoc')
    )[0][0].count,
    1,
  );
  assert.equal(
    (
      await connection.query('SELECT COUNT(*) AS versions FROM PhienBanKhoaHoc')
    )[0][0].versions,
    beforeCounts.versions + 1,
  );
  const newCatalog = (
    await call('/api/learning/catalog', undefined, newLearner.cookie)
  ).data;
  assert.equal(newCatalog.courses[0].units[0].lessons.length, 8);
  assert.deepEqual(
    (await call('/api/learning/catalog', undefined, learner.cookie)).data,
    oldCatalog,
  );
  assert.deepEqual(
    (
      await connection.query(
        'SELECT t.* FROM TienDoBaiHoc t JOIN HanhTrinhHocTap j ON j.maHanhTrinh=t.hanhTrinhId WHERE j.taiKhoanId=?',
        [id],
      )
    )[0],
    oldProgress,
  );
  check(
    'duplicate publication creates one version; existing learners keep identical catalog/progress and new learners see eight lessons',
  );
  const catalogService = app.get(CatalogService),
    progressService = app.get(ProgressService);
  for (const item of newCatalog.courses[0].units[0].lessons) {
    const lesson = await catalogService.accessibleLesson(
      newLearner.id,
      item.id,
    );
    let progress = await progressService.open(newLearner.id, item.id);
    let turns = 0;
    while (!progress.completed || progress.awaitingContinue) {
      assert.ok(++turns < 150);
      const activity = lesson.activities.find(
        (a) => a.id === progress.currentActivityId,
      );
      const part = progress.readingPositions[activity.id] ?? 0;
      const disclosure = readingDisclosure(activity.pages?.[part], activity.markupVersion, progress.readingReveals?.[activity.id]?.[part]);
      let action = 'continue';
      if (!progress.awaitingContinue) {
        if (activity.kind !== 'reading') action = 'answer';
        else if (disclosure.next !== null) action = 'reading-reveal';
        else if (part < activity.pages.length - 1) action = 'reading-part';
      }
      let value;
      if (action === 'answer') {
        const [[answer]] = await connection.execute(
          'SELECT p.dapAn FROM ChinhSachChamDiemHoatDong p JOIN HoatDongBaiHoc a ON a.maHoatDong=p.hoatDongId JOIN BaiHoc b ON b.maBaiHoc=a.baiHocId WHERE b.maBaiHoc=? AND a.maHoatDong=?',
          [item.id, activity.id],
        );
        const policy =
          typeof answer.dapAn === 'string'
            ? JSON.parse(answer.dapAn)
            : answer.dapAn;
        value =
          activity.kind === 'order' ? policy.accepted : policy.accepted[0];
      }
      progress = await progressService.save(newLearner.id, item.id, {
        revision: progress.revision,
        requestId: randomUUID(),
        action,
        activityId: activity.id,
        ...(action === 'reading-part' ? { readingPart: part + 1 } : {}),
        ...(action === 'answer' ? { value } : {}),
      });
    }
  }
  const lessonId = state.history[0].lessonId;
  const publicLesson = (
    await call(
      '/api/learning/lessons/' + lessonId,
      undefined,
      newLearner.cookie,
    )
  ).data;
  assert.equal(publicLesson.activities.length, 6);
  assert.equal(state.history[0].data.activities[0].markupVersion, 1);
  assert.deepEqual(state.history[0].data.activities[0].paragraphs, activities[0].paragraphs);
  assert.equal(publicLesson.activities[0].markupVersion, 1);
  assert.deepEqual(publicLesson.activities[0].pages, activities[0].paragraphs);
  assert.equal(publicLesson.activities[1].options[0].text, '**am**');
  assert.equal(publicLesson.activities[2].markupVersion, undefined);
  assert.equal(JSON.stringify(publicLesson).includes('accepted'), false);
  assert.equal(
    (
      await call('/api/learning/catalog', undefined, newLearner.cookie)
    ).data.courses[0].units[0].lessons.every((x) => x.access === 'completed'),
    true,
  );
  check(
    'all cloned and new activities grade correctly; public lesson content contains no answer keys',
  );
  const pubPaths = [];
  for (const title of ['Concurrent A', 'Concurrent B']) {
    const unit = (await call(author + '/contexts')).data.units[0].id;
    let d = (await call(author, { unitId: unit, key: randomUUID() })).data;
    d = (
      await call(author + '/' + d.id + '/save', {
        revision: 1,
        key: randomUUID(),
        data: { ...data, title },
      })
    ).data;
    d = (
      await call(author + '/' + d.id + '/submit', {
        revision: d.revision,
        key: randomUUID(),
      })
    ).data;
    d = (
      await call(
        review + '/' + d.id + '/decision',
        {
          revision: d.revision,
          key: randomUUID(),
          decision: 'approve',
          note: 'Ready.',
        },
        editor.cookie,
      )
    ).data;
    pubPaths.push({
      path: review + '/' + d.id + '/publish',
      revision: d.revision,
      key: randomUUID(),
    });
  }
  const both = await Promise.all(
    pubPaths.map((p) =>
      call(p.path, { revision: p.revision, key: p.key }, editor.cookie),
    ),
  );
  assert.deepEqual(
    both.map((x) => x.status),
    [200, 200],
  );
  const third = await account('NguoiHoc');
  assert.equal(
    (await call('/api/learning/catalog', undefined, third.cookie)).data
      .courses[0].units[0].lessons.length,
    10,
  );
  check(
    'two different concurrent publications both survive in the newest course version',
  );
  const studyBefore = (
    await call('/api/learning/catalog', undefined, learner.cookie)
  ).data;
  const practiceBefore = await call(
    '/api/learning/catalog?space=practice',
    undefined,
    learner.cookie,
  );
  assert.equal(practiceBefore.status, 200);
  assert.equal(practiceBefore.data.courses.length, 3);
  assert.equal(practiceBefore.data.courses[0].units.length, 9);
  assert.ok(
    practiceBefore.data.courses.every((course) =>
      course.units.every((unit) => !unit.lessons.length),
    ),
  );
  assert.equal(
    (await call('/api/learning/catalog?space=wrong', undefined, learner.cookie))
      .status,
    400,
  );
  const target = contexts.find(
    (unit) =>
      unit.space === 'practice' &&
      unit.course === 'Writing 1' &&
      unit.number === 1,
  );
  assert.ok(target);
  let practiceDraft = (
    await call(author, { unitId: target.id, key: randomUUID() })
  ).data;
  let competing = (await call(author, { unitId: target.id, key: randomUUID() }))
    .data;
  const practiceData = {
    title: 'QA practice lesson',
    objective: 'Read the Practice text.',
    description: '',
    minutes: 5,
    activities: [
      {
        ...base,
        id: 'practice-read',
        kind: 'reading',
        title: 'Read',
        paragraphs: ['Read the passage.'],
        readingContext: 'QA practice text\n1. I study in Can Tho.',
      },
    ],
  };
  async function publishPractice(draft, data, legacy = false) {
    const authorPath = author + '/' + draft.id;
    const reviewPath = review + '/' + draft.id;
    let response = await call(authorPath + '/save', {
      revision: draft.revision,
      key: randomUUID(),
      data,
    });
    assert.equal(response.status, 200, JSON.stringify(response.data));
    response = await call(authorPath + '/submit', {
      revision: response.data.revision,
      key: randomUUID(),
    });
    assert.equal(response.status, 200, JSON.stringify(response.data));
    let snapshotBefore;
    const submission = response.data.history[0].id;
    if (legacy) {
      const sentences = Array.from({ length: 12 }, (_, i) => ({ number: i + 1, text: `Sentence ${i + 1}.` }));
      const activities = data.activities.map(({ readingContext: _passage, ...activity }) => ({ ...activity, references: [1, 12] }));
      await connection.execute('UPDATE LanGuiDuyetBaiHoc SET banChup=? WHERE maLanGuiDuyet=?',
        [JSON.stringify({ data: { ...data, activities }, centralText: { title: 'Legacy approved context', sentences } }), submission]);
      [[snapshotBefore]] = await connection.execute('SELECT SHA2(CAST(banChup AS CHAR),256) AS digest FROM LanGuiDuyetBaiHoc WHERE maLanGuiDuyet=?', [submission]);
      const waiting = await call(reviewPath, undefined, editor.cookie);
      assert.equal(waiting.data.status, 'ChoDuyet');
      assert.equal(waiting.data.data.activities[0].readingContext.match(/^\d+\. /gm).length, 12);
      assert.match(waiting.data.data.activities[0].readingContext, /1, 12/);
    }
    response = await call(
      reviewPath + '/decision',
      {
        revision: response.data.revision,
        key: randomUUID(),
        decision: 'approve',
        note: 'QA approved.',
      },
      editor.cookie,
    );
    assert.equal(response.status, 200, JSON.stringify(response.data));
    const published = await call(
      reviewPath + '/publish',
      { revision: response.data.revision, key: randomUUID() },
      editor.cookie,
    );
    if (legacy) {
      const [[snapshotAfter]] = await connection.execute('SELECT SHA2(CAST(banChup AS CHAR),256) AS digest FROM LanGuiDuyetBaiHoc WHERE maLanGuiDuyet=?', [submission]);
      assert.equal(snapshotAfter.digest, snapshotBefore.digest);
      assert.match(published.data.history[0].data.activities[0].readingContext, /12\. Sentence 12/);
    }
    return published;
  }
  const practicePublished = await publishPractice(practiceDraft, practiceData);
  assert.equal(
    practicePublished.status,
    200,
    JSON.stringify(practicePublished.data),
  );
  const practiceWithoutTask = (
    await call('/api/learning/catalog?space=practice', undefined, learner.cookie)
  ).data.courses[0].units[0];
  assert.equal(practiceWithoutTask.writingTask, null);
  assert.equal(practiceWithoutTask.lessons[0].access, 'available');
  const collision = await publishPractice(competing, {
    ...practiceData,
    activities: [{ ...practiceData.activities[0], readingContext: 'Independent passage' }],
  }, true);
  assert.equal(collision.status, 200);
  const currentContexts = (await call(author + '/contexts')).data.units;
  const currentUnit = currentContexts.find(
    (unit) =>
      unit.space === 'practice' &&
      unit.course === 'Writing 1' &&
      unit.number === 1,
  );
  const taskBase = '/api/writing-authoring/drafts';
  const taskReviewBase = '/api/writing-editorial/drafts';
  let taskResponse = await call(taskBase, {
    unitId: currentUnit.id,
    key: randomUUID(),
    inherit: false,
  });
  assert.equal(taskResponse.status, 200);
  const taskPath = taskBase + '/' + taskResponse.data.id;
  const taskReviewPath = taskReviewBase + '/' + taskResponse.data.id;
  taskResponse = await call(taskPath + '/save', {
    revision: taskResponse.data.revision,
    key: randomUUID(),
    data: {
      ...taskResponse.data.data,
      title: 'QA Practice writing',
      prompt: 'Write about your city.',
      requirements: ['Use full sentences.'],
    },
  });
  assert.equal(taskResponse.status, 200, JSON.stringify(taskResponse.data));
  taskResponse = await call(taskPath + '/submit', {
    revision: taskResponse.data.revision,
    key: randomUUID(),
  });
  assert.equal(taskResponse.status, 200);
  taskResponse = await call(
    taskReviewPath + '/decision',
    {
      revision: taskResponse.data.revision,
      key: randomUUID(),
      decision: 'approve',
      note: 'QA approved.',
    },
    editor.cookie,
  );
  assert.equal(taskResponse.status, 200);
  taskResponse = await call(
    taskReviewPath + '/publish',
    { revision: taskResponse.data.revision, key: randomUUID() },
    editor.cookie,
  );
  assert.equal(taskResponse.status, 200, JSON.stringify(taskResponse.data));
  check(
    'Practice structure, independent reviewed passages and task publication',
  );

  const practiceLearner = await account('NguoiHoc');
  const livePractice = (
    await call(
      '/api/learning/catalog?space=practice',
      undefined,
      practiceLearner.cookie,
    )
  ).data;
  const liveUnit = livePractice.courses[0].units[0];
  const practiceLessonId = liveUnit.lessons[0].id;
  const practiceLesson = '/api/learning/lessons/' + practiceLessonId;
  assert.equal(
    (await call(practiceLesson, undefined, practiceLearner.cookie)).status,
    404,
  );
  assert.equal(
    (
      await call(
        practiceLesson + '?space=practice',
        undefined,
        practiceLearner.cookie,
      )
    ).status,
    200,
  );
  const publishedPractice = await call(practiceLesson + '?space=practice', undefined, practiceLearner.cookie);
  assert.equal(publishedPractice.data.activities[0].readingContext, practiceData.activities[0].readingContext);
  assert.equal(liveUnit.writingTask.access, 'locked');
  for (const { id } of liveUnit.lessons) {
    const practicePath = '/api/learning/lessons/' + id;
    let practiceProgress = (
      await call(
        practicePath + '/open?space=practice',
        {},
        practiceLearner.cookie,
      )
    ).data;
    const liveLesson = (
      await call(
        practicePath + '?space=practice',
        undefined,
        practiceLearner.cookie,
      )
    ).data;
    for (const action of ['read', 'continue']) {
      const response = await call(
        practicePath + '/progress?space=practice',
        {
          revision: practiceProgress.revision,
          requestId: randomUUID(),
          action,
          activityId: liveLesson.activities[0].id,
        },
        practiceLearner.cookie,
      );
      assert.equal(response.status, 200, JSON.stringify(response.data));
      practiceProgress = response.data;
    }
    assert.equal(practiceProgress.completed, true);
  }
  const taskId = liveUnit.writingTask.id;
  assert.equal(
    (
      await call(
        '/api/writing/tasks/' + taskId + '/open',
        {},
        practiceLearner.cookie,
      )
    ).status,
    404,
  );
  const practiceWriting = await call(
    '/api/writing/tasks/' + taskId + '/open?space=practice',
    {},
    practiceLearner.cookie,
  );
  assert.equal(
    practiceWriting.status,
    200,
    JSON.stringify(practiceWriting.data),
  );
  assert.equal(practiceWriting.data.task.space, 'practice');
  assert.equal(practiceWriting.data.task.readingContext, null);
  assert.deepEqual(
    (await call('/api/learning/catalog', undefined, learner.cookie)).data,
    studyBefore,
  );
  assert.ok(
    (
      await call('/api/learning/catalog', undefined, practiceLearner.cookie)
    ).data.courses[0].units[0].lessons.every(
      (lesson) => lesson.access !== 'completed',
    ),
  );
  check(
    'Practice progress and writing stay separate from Study, including wrong-space URL rejection',
  );

  {
    await startApp();
    const latestContext = (await call(author + '/contexts')).data.units.find(
      ({ space, course, number }) => space === 'study' && course === 'Writing 1' && number === 1,
    );
    const sourcePath = `${author}/contexts/${latestContext.id}/lessons`;
    assert.equal((await call(sourcePath, undefined, '')).status, 401);
    assert.equal((await call(sourcePath, undefined, learner.cookie)).status, 403);
    const listed = await call(sourcePath);
    assert.equal(listed.status, 200);
    const baseA = listed.data.lessons.find(({ number }) => number === '1.1');
    const baseB = listed.data.lessons.find(({ number }) => number === '1.2');
    assert.ok(baseA && baseB);
    assert.ok(listed.data.lessons.every((lesson) => !('activities' in lesson)));
    const start = (source, actor = teacher) => call(author, {
      unitId: latestContext.id, lessonId: source.id, key: randomUUID(),
    }, actor.cookie);
    assert.equal((await call(author, { unitId: latestContext.id, lessonId: randomUUID(), key: randomUUID() })).status, 404);
    const [openedA, resumedA] = await Promise.all([start(baseA), start(baseA)]);
    assert.equal(openedA.status, 200, JSON.stringify(openedA.data));
    assert.equal(resumedA.status, 200, JSON.stringify(resumedA.data));
    let editA = openedA.data;
    assert.equal(resumedA.data.id, editA.id);
    assert.equal(editA.source.lessonId, baseA.id);
    assert.equal(editA.source.version, baseA.version);
    assert.equal(editA.data.title, baseA.title);
    assert.equal(editA.data.activities.length, 11);
    assert.ok(editA.data.activities.some(({ accepted }) => accepted.length > 0));
    assert.deepEqual(editA.issues, []);
    const draftRoute = (base, draft) => `${base}/${encodeURIComponent(draft.id)}`;
    assert.equal((await call(draftRoute(author, editA), undefined, other.cookie)).status, 404);
    const staleCreated = await start(baseA, other);
    const secondCreated = await start(baseB);
    assert.equal(staleCreated.status, 200);
    assert.equal(secondCreated.status, 200);
    assert.notEqual(staleCreated.data.id, editA.id);
    let staleEdit = staleCreated.data;
    let editB = secondCreated.data;

    const oldCatalog = (await call('/api/learning/catalog', undefined, learner.cookie)).data;
    const oldId = oldCatalog.courses[0].units[0].lessons[0].id;
    const originalLesson = await call('/api/learning/lessons/' + oldId, undefined, learner.cookie);
    assert.equal(originalLesson.status, 200, JSON.stringify(originalLesson.data));
    const oldLesson = originalLesson.data;
    const progressSql = `SELECT t.* FROM TienDoBaiHoc t JOIN HanhTrinhHocTap j ON j.maHanhTrinh=t.hanhTrinhId
      WHERE j.taiKhoanId=? ORDER BY t.maTienDoBaiHoc`;
    const answersSql = `SELECT l.* FROM LanTraLoiHoatDong l JOIN TienDoBaiHoc t ON t.maTienDoBaiHoc=l.tienDoBaiHocId
      JOIN HanhTrinhHocTap j ON j.maHanhTrinh=t.hanhTrinhId WHERE j.taiKhoanId=? ORDER BY l.maLanTraLoi`;
    const [oldProgress] = await connection.execute(progressSql, [learner.id]);
    const [oldAnswers] = await connection.execute(answersSql, [learner.id]);
    assert.ok(oldProgress.length && oldAnswers.length, `Fixture progress ${oldProgress.length}, attempts ${oldAnswers.length}`);
    const taskIdBeforeEdit = oldCatalog.courses[0].units[0].writingTask.id;
    const writing = await call(`/api/writing/tasks/${taskIdBeforeEdit}/open`, {}, learner.cookie);
    assert.equal(writing.status, 200, JSON.stringify(writing.data));
    const workPath = `/api/writing/workspaces/${writing.data.id}`;
    const written = await call(workPath + '/draft', {
      revision: writing.data.revision, key: randomUUID(), outline: 'Name and goal',
      content: 'My name is Bao. I study English. I live nearby. I read every night. I want to write well.',
    }, learner.cookie);
    assert.equal(written.status, 200, JSON.stringify(written.data));
    const submittedWriting = await call(workPath + '/submissions', {
      revision: written.data.revision, key: randomUUID(),
    }, learner.cookie);
    assert.equal(submittedWriting.status, 200, JSON.stringify(submittedWriting.data));
    const [[writingSubmission]] = await connection.execute('SELECT maBaiNop AS id FROM BaiNopViet WHERE hoSoBaiVietId=?', [writing.data.id]);
    await assignSource(connection, app, operator, 'writing', writingSubmission.id, teacher.id);
    const feedbackPath = `/api/feedback/submissions/${writingSubmission.id}`;
    const rubric = written.data.task.rubric;
    const feedback = await call(feedbackPath + '/draft', { revision: 0, key: randomUUID(), feedback: {
      strengths: 'Clear introduction.', priorities: 'Keep practicing.', overall: 'This feedback belongs to the prior course version.',
      criteria: rubric.criteria.map((criterion) => ({ criterionId: criterion.id, score: criterion.levels[2].score, comment: 'Fixture criterion.' })),
      inline: [],
    } });
    assert.equal(feedback.status, 200, JSON.stringify(feedback.data));
    assert.equal((await call(feedbackPath + '/publish', { revision: 1, conclusion: 'revise' })).status, 200);
    const oldWriting = (await call(workPath, undefined, learner.cookie)).data;
    assert.equal(oldWriting.history[0].feedback.overall, 'This feedback belongs to the prior course version.');
    const catalogBeforePublication = (await call('/api/learning/catalog', undefined, learner.cookie)).data;
    const draftSave = (draft, data, actor = teacher, key = randomUUID()) => call(draftRoute(author, draft) + '/save', {
      revision: draft.revision, key, data,
    }, actor.cookie);
    const write = async (draft, data, actor = teacher) => {
      const result = await draftSave(draft, data, actor);
      assert.equal(result.status, 200, JSON.stringify(result.data));
      return result.data;
    };
    const submitEdit = async (draft, actor = teacher) => {
      const result = await call(draftRoute(author, draft) + '/submit', { revision: draft.revision, key: randomUUID() }, actor.cookie);
      assert.equal(result.status, 200, JSON.stringify(result.data));
      return result.data;
    };
    const decideEdit = async (draft, decision) => {
      const result = await call(draftRoute(review, draft) + '/decision', {
        revision: draft.revision, key: randomUUID(), decision, note: 'Fixture review.',
      }, editor.cookie);
      assert.equal(result.status, 200, JSON.stringify(result.data));
      return result.data;
    };
    const publishEdit = (draft, revision = draft.revision) => call(draftRoute(review, draft) + '/publish', {
      revision, key: randomUUID(),
    }, editor.cookie);

    const explanation = 'Lời giải dạng văn bản <b>dùng am</b>.';
    const addedActivity = {
      id: 'fixture-added', kind: 'fill', title: 'Điền động từ', prompt: 'I ___ here.', explanation,
      paragraphs: [], options: [], groups: [], accepted: ['am'],
    };
    const beforeActivities = editA.data.activities;
    const changedA = {
      ...editA.data, title: 'Bản sửa <b>dạng chữ</b>',
      activities: [addedActivity, beforeActivities[1], beforeActivities[0], ...beforeActivities.slice(2, -1)],
    };
    const savedKey = randomUUID();
    const competingSaves = await Promise.all([
      draftSave(editA, changedA, teacher, savedKey),
      draftSave(editA, { ...changedA, description: 'Ghi chú đồng thời.' }),
    ]);
    assert.deepEqual(competingSaves.map(({ status }) => status).sort(), [200, 409]);
    const winning = competingSaves.find(({ status }) => status === 200);
    if (competingSaves[0].status === 200) assert.equal((await draftSave(editA, changedA, teacher, savedKey)).status, 200);
    editA = winning.data;
    assert.deepEqual((await call(draftRoute(author, editA))).data.data, editA.data);
    assert.equal((await call(draftRoute(author, editA) + '/save', {
      revision: editA.revision, key: randomUUID(), data: { ...editA.data, minutes: 0 },
    })).status, 400);
    check('published-source draft resumes idempotently and keeps answers private, ownership, validation and optimistic revisions');

    const submittedA = await submitEdit(editA);
    assert.equal((await call(draftRoute(review, submittedA), undefined, alternateEditor.cookie)).status, 403);
    assert.equal((await publishEdit(submittedA)).status, 409);
    assert.equal((await draftSave(submittedA, changedA)).status, 409);
    const requestedChanges = await decideEdit(submittedA, 'revise');
    editA = await write(requestedChanges, { ...requestedChanges.data, title: 'Bản sửa duyệt lại <b>dạng chữ</b>' });
    editA = await submitEdit(editA);
    editA = await decideEdit(editA, 'approve');
    assert.equal(editA.history.length, 2);
    assert.equal(editA.history[1].data.title, submittedA.data.title);
    assert.equal(editA.history[0].data.title, editA.data.title);
    assert.equal(editA.source.lessonId, baseA.id);

    staleEdit = await write(staleEdit, { ...staleEdit.data, title: 'Bản sửa cùng nguồn của tác giả khác' }, other);
    staleEdit = await decideEdit(await submitEdit(staleEdit, other), 'approve');
    editB = await write(editB, { ...editB.data, title: 'Chỉnh bài thứ hai cùng khóa' });
    editB = await decideEdit(await submitEdit(editB), 'approve');
    const [[beforeVersions]] = await connection.execute(`SELECT COUNT(*) AS total FROM PhienBanKhoaHoc
      WHERE khoaHocId=(SELECT khoaHocId FROM PhienBanKhoaHoc WHERE maPhienBanKhoaHoc=?)`, [editA.source.versionId]);
    await connection.query("ALTER TABLE HoatDongBaiHoc ADD CONSTRAINT qa_edit_activity_rollback CHECK (tieuDe <> 'Điền động từ')");
    try {
      assert.equal((await publishEdit(editA)).status, 500);
      const [[rolledBack]] = await connection.execute(`SELECT COUNT(*) AS total FROM PhienBanKhoaHoc
        WHERE khoaHocId=(SELECT khoaHocId FROM PhienBanKhoaHoc WHERE maPhienBanKhoaHoc=?)`, [editA.source.versionId]);
      assert.equal(rolledBack.total, beforeVersions.total);
    } finally {
      await connection.query('ALTER TABLE HoatDongBaiHoc DROP CHECK qa_edit_activity_rollback');
    }
    const firstPublishes = await Promise.all([publishEdit(editA), publishEdit(editA)]);
    assert.deepEqual(firstPublishes.map(({ status }) => status), [200, 200]);
    assert.equal(firstPublishes[0].data.history[0].lessonId, firstPublishes[1].data.history[0].lessonId);
    assert.notEqual(firstPublishes[0].data.history[0].lessonId, baseA.id);
    assert.equal((await publishEdit(editA, editA.revision - 1)).status, 409);
    const conflicting = await publishEdit(staleEdit);
    assert.equal(conflicting.status, 409);
    assert.equal(conflicting.data.code, 'LESSON_SOURCE_CHANGED');
    const [[afterConflict]] = await connection.execute(`SELECT COUNT(*) AS total FROM PhienBanKhoaHoc
      WHERE khoaHocId=(SELECT khoaHocId FROM PhienBanKhoaHoc WHERE maPhienBanKhoaHoc=?)`, [editA.source.versionId]);
    assert.equal(Number(afterConflict.total), Number(beforeVersions.total) + 1);
    assert.equal((await publishEdit(editB)).status, 200);
    check('requests for revision keep immutable snapshots; duplicate publish reuses one version; a stale same-lesson edit conflicts and an independent edit succeeds');

    assert.deepEqual((await call('/api/learning/catalog', undefined, learner.cookie)).data, catalogBeforePublication);
    assert.deepEqual((await call('/api/learning/lessons/' + oldId, undefined, learner.cookie)).data, oldLesson);
    assert.deepEqual((await connection.execute(progressSql, [learner.id]))[0], oldProgress);
    assert.deepEqual((await connection.execute(answersSql, [learner.id]))[0], oldAnswers);
    assert.deepEqual((await call(workPath, undefined, learner.cookie)).data, oldWriting);
    const [[sourceRow]] = await connection.execute('SELECT tieuDe FROM BaiHoc WHERE maBaiHoc=?', [baseA.id]);
    assert.equal(sourceRow.tieuDe, baseA.title);

    const latestLearner = await account('NguoiHoc');
    const currentCatalog = (await call('/api/learning/catalog', undefined, latestLearner.cookie)).data;
    const latest = currentCatalog.courses[0].units[0];
    assert.equal(latest.lessons.length, listed.data.lessons.length);
    assert.deepEqual(latest.lessons.slice(0, 2).map(({ title }) => title), [editA.data.title, editB.data.title]);
    const latestPath = '/api/learning/lessons/' + latest.lessons[0].id;
    const latestLesson = await call(latestPath, undefined, latestLearner.cookie);
    assert.equal(latestLesson.status, 200);
    assert.deepEqual(latestLesson.data.activities.map(({ title }) => title), editA.data.activities.map(({ title }) => title));
    assert.equal(JSON.stringify(latestLesson.data).includes(explanation), false);
    const progress = (await call(latestPath + '/open', {}, latestLearner.cookie)).data;
    const activityId = latestLesson.data.activities[0].id;
    const graded = await call(latestPath + '/progress', {
      revision: progress.revision, requestId: randomUUID(), action: 'answer', activityId, value: 'am',
    }, latestLearner.cookie);
    assert.equal(graded.status, 200, JSON.stringify(graded.data));
    assert.equal(graded.data.answers[activityId].correct, true);
    assert.equal(graded.data.answers[activityId].explanation, explanation);
    const [[progressRow]] = await connection.execute('SELECT duLieuPhien FROM TienDoBaiHoc WHERE baiHocId=?', [latest.lessons[0].id]);
    assert.equal(JSON.stringify(progressRow.duLieuPhien).includes(explanation), false);
    check('progress, answers, submission, rubric and published feedback are unchanged for old learners; new learners see both replacements');

    await connection.execute('DELETE FROM PhanCongVaiTro WHERE taiKhoanId=?', [other.id]);
    assert.equal((await call(sourcePath, undefined, other.cookie)).status, 403);
    assert.equal((await call(draftRoute(author, staleEdit), undefined, other.cookie)).status, 403);
    check('revoked authoring role is effective for an existing session and draft');
  }

  await connection.execute('DELETE FROM PhanCongVaiTro WHERE taiKhoanId=?', [
    editor.id,
  ]);
  assert.equal((await call(review, undefined, editor.cookie)).status, 403);
  check('revoking editorial permission takes effect on an existing session');
  console.log('Finished: ' + passed + ' authoring integration checks.');
} catch (error) {
  console.error(error.sqlMessage ? `MySQL: ${error.code}` : error.stack);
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
  console.log('QA fixture removed.');
}
