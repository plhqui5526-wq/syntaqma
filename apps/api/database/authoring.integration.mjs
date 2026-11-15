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
import {
  databaseUrl,
  openTestDatabase,
  quoteIdentifier,
} from './connection.mjs';
import { databaseTables, readMigrations } from './schema.mjs';
import { runMigrations } from './migrate.mjs';
import { seedAccess, seedCourses } from './seed.mjs';
import { importUnit, readUnitPackage } from './import-unit.mjs';
const require = createRequire(new URL('../package.json', import.meta.url));
const { Test } = require('@nestjs/testing');
const argon2 = require('argon2');
let passed = 0;
const check = (label) => console.log('PASS ' + ++passed + ': ' + label);
let connection;
let app;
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
  const fixture = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  app = fixture.createNestApplication({ logger: false });
  await app.listen(0, '127.0.0.1');
  // Complete one real lesson through the same service used by HTTP, only in the owned QA database.
  for (const sourceLesson of (await readUnitPackage()).lessons) {
    const lesson = await app
      .get(CatalogService)
      .accessibleLesson(id, sourceLesson.id);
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
      const action = state.awaitingContinue
        ? 'continue'
        : current.kind === 'reading'
          ? part < current.pages.length - 1
            ? 'reading-part'
            : 'continue'
          : 'answer';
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

  const origin = await app.getUrl();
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
    references: [1],
  };
  const activities = [
    {
      ...base,
      id: 'read',
      kind: 'reading',
      title: 'Theory',
      paragraphs: ['A sentence has a subject and a verb.'],
    },
    {
      ...base,
      id: 'choice',
      kind: 'choice',
      title: 'Choose',
      prompt: 'Choose am.',
      options: [
        { id: 'A', text: 'am' },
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
  // The central text belongs to the submission, even if its source is changed later.
  const [[originalText]] = await connection.execute(
    'SELECT cacCau FROM NguLieuHocPhan WHERE hocPhanId=?',
    [unitId],
  );
  await connection.execute(
    'UPDATE NguLieuHocPhan SET cacCau=? WHERE hocPhanId=?',
    [JSON.stringify([{ number: 1, text: 'Unsubmitted source edit' }]), unitId],
  );
  assert.deepEqual(
    (await call(editorPath, undefined, editor.cookie)).data.centralText,
    frozen.centralText,
  );
  await connection.execute(
    'UPDATE NguLieuHocPhan SET cacCau=? WHERE hocPhanId=?',
    [
      JSON.stringify(
        typeof originalText.cacCau === 'string'
          ? JSON.parse(originalText.cacCau)
          : originalText.cacCau,
      ),
      unitId,
    ],
  );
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
      const action = progress.awaitingContinue
        ? 'continue'
        : activity.kind === 'reading'
          ? part < activity.pages.length - 1
            ? 'reading-part'
            : 'continue'
          : 'answer';
      let value;
      if (action === 'answer') {
        const [[answer]] = await connection.execute(
          'SELECT p.dapAn FROM ChinhSachChamDiemHoatDong p JOIN HoatDongBaiHoc a ON a.maHoatDong=p.hoatDongId JOIN BaiHoc b ON b.maBaiHoc=a.baiHocId WHERE b.maCongKhai=? AND a.maCongKhai=?',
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
    centralText: {
      title: 'QA practice text',
      sentences: [{ number: 1, text: 'I study in Can Tho.' }],
      notes: [],
    },
    activities: [
      {
        ...base,
        id: 'practice-read',
        kind: 'reading',
        title: 'Read',
        paragraphs: ['Read the central text.'],
      },
    ],
  };
  async function publishPractice(draft, data) {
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
    return call(
      reviewPath + '/publish',
      { revision: response.data.revision, key: randomUUID() },
      editor.cookie,
    );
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
    centralText: { ...practiceData.centralText, title: 'Conflicting text' },
  });
  assert.equal(collision.status, 409);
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
    'Practice structure, reviewed central text, task publication and conflicting initial text protection',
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
  assert.equal(liveUnit.centralText.title, practiceData.centralText.title);
  assert.equal(liveUnit.writingTask.access, 'locked');
  let practiceProgress = (
    await call(
      practiceLesson + '/open?space=practice',
      {},
      practiceLearner.cookie,
    )
  ).data;
  const liveLesson = (
    await call(
      practiceLesson + '?space=practice',
      undefined,
      practiceLearner.cookie,
    )
  ).data;
  for (const action of ['read', 'continue']) {
    const response = await call(
      practiceLesson + '/progress?space=practice',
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
  assert.equal(
    practiceWriting.data.task.centralText.title,
    practiceData.centralText.title,
  );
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
