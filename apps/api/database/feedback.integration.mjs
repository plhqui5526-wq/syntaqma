import { createOperator, assignSource } from './assignment-fixture.mjs';
import { AssignmentService } from '../dist/assignments/assignment.service.js';
import assert from 'node:assert/strict';
import { SessionService } from '../dist/auth/session.service.js';
import {
  importWritingRubric,
  readWritingRubric,
} from './import-writing-rubric.mjs';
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
import { importUnit, readUnitPackage, unitPackageId } from './import-unit.mjs';
const require = createRequire(new URL('../package.json', import.meta.url));
const { Test } = require('@nestjs/testing');
const argon2 = require('argon2');
let passed = 0;
const check = (label) => console.log(`PASS ${++passed}: ${label}`);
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
  await importWritingRubric(connection);
  const changed = await readWritingRubric();
  changed.criteria[0].title = 'Changed';
  await assert.rejects(
    () => importWritingRubric(connection, changed),
    /phiên bản mới/,
  );
  check(
    'imports the exact old rubric idempotently; refuses changes to an existing version',
  );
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
  app.useBodyParser('json', { limit: '512kb' });
  await app.listen(0, '127.0.0.1');
  const session = await app.get(SessionService).create(id, {});
  const cookie = 'syntaqma_session=' + session.token;
  const origin = await app.getUrl();
  async function call(path, body, auth = cookie, header = true) {
    const response = await fetch(origin + '/api/writing' + path, {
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
    return { status: response.status, data: await response.json() };
  }
  const taskPath = '/tasks/content:writing-1:docx-v4:unit-1:writing/open';
  assert.equal((await call('/workspaces', undefined, '')).status, 401);
  assert.equal((await call(taskPath, {}, cookie, false)).status, 403);
  assert.equal((await call(taskPath, {})).status, 403);
  check(
    'requires a session, mutation header and completion of all preceding lessons',
  );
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

  const opens = await Promise.all([call(taskPath, {}), call(taskPath, {})]);
  assert.deepEqual(
    opens.map((x) => x.status),
    [200, 200],
  );
  let state = opens[0].data;
  assert.equal(state.id, opens[1].data.id);
  assert.equal(state.task.minWords, null);
  assert.equal(state.task.minSentences, 5);
  assert.equal(state.task.rubric.criteria.length, 4);
  assert.equal(state.task.rubric.criteria[0].levels.length, 4);
  check(
    'concurrent opening returns one workspace with 5–6 sentences and four imported criteria',
  );
  const path = '/workspaces/' + state.id;
  assert.equal((await call('/workspaces')).data.workspaces.length, 1);
  assert.equal(
    (await call(path + '/submissions', { revision: 1, key: randomUUID() }))
      .status,
    400,
  );
  assert.equal(
    (
      await call(path + '/draft', {
        revision: 1,
        key: randomUUID(),
        content: 10,
        outline: '',
      })
    ).status,
    400,
  );
  check(
    'lists own workspaces and rejects empty submissions and malformed drafts',
  );
  const otherId = randomUUID();
  await connection.execute(
    "INSERT INTO TaiKhoan (maTaiKhoan,email,matKhauBam,trangThai,thoiDiemXacMinhEmail,thoiDiemCapNhat) VALUES (?,?,'test','DangHoatDong',NOW(3),NOW(3))",
    [otherId, otherId + '@example.test'],
  );
  await connection.execute(
    'INSERT INTO PhanCongVaiTro (maPhanCong,taiKhoanId,vaiTroId,khoaDangHieuLuc) VALUES (?,?,?,?)',
    [randomUUID(), otherId, role.maVaiTro, otherId + ':' + role.maVaiTro],
  );
  await connection.execute(
    'INSERT INTO HoSoNguoiDung (maHoSoNguoiDung,taiKhoanId,tenHienThi,thoiDiemCapNhat) VALUES (?,?,?,NOW(3))',
    [randomUUID(), otherId, 'Other learner'],
  );
  const other =
    'syntaqma_session=' +
    (await app.get(SessionService).create(otherId, {})).token;
  assert.equal((await call(path, undefined, other)).status, 404);
  assert.equal(
    (
      await call(
        path + '/draft',
        { revision: 1, key: randomUUID(), content: 'stolen', outline: '' },
        other,
      )
    ).status,
    404,
  );
  assert.equal(
    (
      await call(
        path + '/submissions',
        { revision: 1, key: randomUUID() },
        other,
      )
    ).status,
    404,
  );
  assert.equal(
    (await call('/workspaces', undefined, other)).data.workspaces.length,
    0,
  );
  check(
    'owner filtering covers drafts, submissions, history and the workspace list',
  );
  const large = {
    revision: 1,
    key: randomUUID(),
    content: 'ữ'.repeat(60000),
    outline: 'ý'.repeat(10000),
  };
  assert.equal((await call(path + '/draft', large)).status, 200);
  assert.equal(
    (
      await call(path + '/draft', {
        ...large,
        revision: 2,
        key: randomUUID(),
        content: 'ữ'.repeat(60001),
      })
    ).status,
    400,
  );
  await connection.execute(
    "UPDATE HoSoBaiViet SET noiDungBanNhap='',danY='',phienBanChinhSua=1,khoaLanLuu=NULL WHERE maHoSoBaiViet=?",
    [state.id],
  );
  check(
    'supports the full UTF-8 character capacity and rejects oversized drafts',
  );
  const input = {
    revision: 1,
    key: randomUUID(),
    content:
      '  My name is Qui.\nI live in Can Tho. I am a student. I like reading. I want to learn English.  ',
    outline: 'Name\nHome\nGoal',
  };
  const saved = await call(path + '/draft', input);
  assert.equal(saved.status, 200);
  state = saved.data;
  assert.equal(state.revision, 2);
  assert.equal(state.content, input.content);
  assert.equal((await call(path + '/draft', input)).data.revision, 2);
  assert.equal(
    (await call(path + '/draft', { ...input, content: 'Different' })).status,
    409,
  );
  assert.equal((await call(path)).data.outline, input.outline);
  check(
    'preserves exact text, restores drafts and safely replays a lost save response',
  );
  const race = await Promise.all(
    ['A', 'B'].map((letter) =>
      call(path + '/draft', {
        revision: 2,
        key: randomUUID(),
        content: input.content + letter,
        outline: input.outline,
      }),
    ),
  );
  assert.deepEqual(race.map((x) => x.status).sort(), [200, 409]);
  state = (await call(path)).data;
  assert.equal(state.revision, 3);
  check('two simultaneous saves cannot overwrite each other');
  // Deliberate edits exist only in this owned test database, to prove snapshots remain frozen.
  await connection.query(
    "UPDATE DeBaiViet SET tieuDe='Changed source', hienThi=false",
  );
  await connection.query(
    "UPDATE TieuChiDanhGia SET tieuDe='Changed criterion'",
  );
  const reopened = await call(taskPath, {});
  assert.equal(reopened.status, 200);
  assert.equal(reopened.data.task.title, state.task.title);
  assert.equal(
    reopened.data.task.rubric.criteria[0].title,
    state.task.rubric.criteria[0].title,
  );
  assert.equal(
    (await call('/workspaces')).data.workspaces[0].title,
    state.task.title,
  );
  check(
    'existing writing remains reachable with a frozen task/rubric when source changes or is hidden',
  );
  await connection.query(
    'ALTER TABLE BaiNopViet ADD CONSTRAINT qa_submission_failure CHECK (soLanNop < 0)',
  );
  const submit = { revision: 3, key: randomUUID() };
  try {
    assert.equal((await call(path + '/submissions', submit)).status, 500);
  } finally {
    await connection.query(
      'ALTER TABLE BaiNopViet DROP CHECK qa_submission_failure',
    );
  }
  assert.equal((await call(path)).data.status, 'BanNhap');
  const [[versions]] = await connection.query(
    'SELECT COUNT(*) AS count FROM PhienBanBaiViet',
  );
  assert.equal(versions.count, 0);
  check(
    'submission SQL failure rolls back the version and leaves the saved draft editable',
  );
  const submitted = await Promise.all([
    call(path + '/submissions', submit),
    call(path + '/submissions', submit),
  ]);
  assert.deepEqual(
    submitted.map((x) => x.status),
    [200, 200],
  );
  state = submitted[0].data;
  assert.equal(state.status, 'ChoPhanHoi');
  assert.equal(state.history.length, 1);
  assert.equal(
    state.history[0].content,
    race.find((x) => x.status === 200).data.content,
  );
  assert.equal(
    (await call(path + '/submissions', { ...submit, revision: 4 })).status,
    409,
  );
  assert.equal(
    (
      await call(path + '/draft', {
        revision: 4,
        key: randomUUID(),
        content: 'Overwrite',
        outline: '',
      })
    ).status,
    409,
  );
  const [[counts]] = await connection.query(
    'SELECT (SELECT COUNT(*) FROM BaiNopViet) AS submissions,(SELECT COUNT(*) FROM PhienBanBaiViet) AS versions',
  );
  assert.deepEqual({ ...counts }, { submissions: 1, versions: 1 });
  check(
    'duplicate submissions create exactly one frozen version; submitted writing is locked',
  );

  async function teacher() {
    const teacherId = randomUUID();
    await connection.execute(
      "INSERT INTO TaiKhoan (maTaiKhoan,email,matKhauBam,trangThai,thoiDiemXacMinhEmail,thoiDiemCapNhat) VALUES (?,?,'test','DangHoatDong',NOW(3),NOW(3))",
      [teacherId, teacherId + '@example.test'],
    );
    await connection.execute(
      'INSERT INTO HoSoNguoiDung (maHoSoNguoiDung,taiKhoanId,tenHienThi,thoiDiemCapNhat) VALUES (?,?,?,NOW(3))',
      [randomUUID(), teacherId, 'Teacher QA'],
    );
    const [[role]] = await connection.query(
      "SELECT maVaiTro FROM VaiTro WHERE tenVaiTro='GiaoVien'",
    );
    await connection.execute(
      'INSERT INTO PhanCongVaiTro (maPhanCong,taiKhoanId,vaiTroId,khoaDangHieuLuc) VALUES (?,?,?,?)',
      [randomUUID(), teacherId, role.maVaiTro, teacherId + ':' + role.maVaiTro],
    );
    return {
      id: teacherId,
      cookie:
        'syntaqma_session=' +
        (await app.get(SessionService).create(teacherId, {})).token,
    };
  }
  const teachers = await Promise.all([teacher(), teacher()]);
  const operator = await createOperator(connection, app);
  const [[submission]] = await connection.query(
    'SELECT maBaiNop AS id FROM BaiNopViet',
  );
  async function feedback(path, body, cookie = teachers[0].cookie) {
    const response = await fetch(origin + '/api/feedback/submissions' + path, {
      method: body === undefined ? 'GET' : 'POST',
      headers: {
        ...(cookie ? { Cookie: cookie } : {}),
        ...(body === undefined
          ? {}
          : {
              'Content-Type': 'application/json',
              'X-Syntaqma-Request': '1',
              Origin: process.env.WEB_ORIGIN,
            }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: response.status, data: await response.json() };
  }
  assert.equal((await feedback('', undefined, '')).status, 401);
  assert.equal((await feedback('', undefined, cookie)).status, 403);
  const teacherRole = (
    await connection.query(
      "SELECT maVaiTro FROM VaiTro WHERE tenVaiTro='GiaoVien'",
    )
  )[0][0];
  await connection.execute(
    'INSERT INTO PhanCongVaiTro (maPhanCong,taiKhoanId,vaiTroId,khoaDangHieuLuc) VALUES (?,?,?,?)',
    [randomUUID(), id, teacherRole.maVaiTro, id + ':' + teacherRole.maVaiTro],
  );
  assert.equal(
    (await feedback('/' + submission.id, undefined, cookie)).status,
    403,
  );
  check(
    'feedback enforces teacher permission and forbids reviewing one’s own writing',
  );
  assert.equal((await feedback('/' + submission.id)).status, 403);
  const [[workItem]] = await connection.query(
    'SELECT maCongViec AS id FROM CongViec WHERE baiNopId=?',
    [submission.id],
  );
  async function assignment(path, body, auth = operator.cookie) {
    const response = await fetch(origin + '/api/assignments' + path, {
      method: body === undefined ? 'GET' : 'POST',
      headers: {
        Cookie: auth,
        ...(body === undefined
          ? {}
          : {
              'Content-Type': 'application/json',
              'X-Syntaqma-Request': '1',
              Origin: process.env.WEB_ORIGIN,
            }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: response.status, data: await response.json() };
  }
  assert.equal(
    (await assignment('', undefined, teachers[0].cookie)).status,
    403,
  );
  assert.equal(
    (await assignment('/' + workItem.id, undefined, cookie)).status,
    403,
  );
  assert.equal(
    (await assignment('?queue=writing&status=waiting')).data.total,
    1,
  );
  const candidates = (await assignment('/' + workItem.id + '/candidates')).data
    .people;
  assert.ok(candidates.some((person) => person.id === teachers[0].id));
  assert.ok(!candidates.some((person) => person.id === id));
  const assignmentInput = {
    action: 'assign',
    revision: 0,
    key: randomUUID(),
    assigneeId: teachers[0].id,
    dueAt: new Date(Date.now() + 48 * 3600000).toISOString(),
    reason: 'Dispatch first submission',
  };
  assert.equal(
    (
      await assignment('/' + workItem.id + '/change', {
        ...assignmentInput,
        assigneeId: id,
      })
    ).status,
    403,
  );
  assert.equal(
    (
      await assignment('/' + workItem.id + '/change', {
        ...assignmentInput,
        dueAt: '2020-01-01T00:00:00.000Z',
      })
    ).status,
    400,
  );
  const secondOperator = await createOperator(connection, app);
  const competingAssignment = { ...assignmentInput, key: randomUUID() };
  const assigned = await Promise.all([
    assignment('/' + workItem.id + '/change', assignmentInput),
    assignment(
      '/' + workItem.id + '/change',
      competingAssignment,
      secondOperator.cookie,
    ),
  ]);
  assert.deepEqual(
    assigned.map((response) => response.status).sort(),
    [200, 409],
  );
  const won =
    assigned[0].status === 200
      ? { input: assignmentInput, cookie: operator.cookie }
      : { input: competingAssignment, cookie: secondOperator.cookie };
  assert.equal(
    (await assignment('/' + workItem.id + '/change', won.input, won.cookie))
      .status,
    200,
  );
  assert.equal(
    (
      await assignment(
        '/' + workItem.id + '/change',
        { ...won.input, reason: 'Changed retry' },
        won.cookie,
      )
    ).status,
    409,
  );
  assert.equal((await assignment('/' + workItem.id)).data.events.length, 1);
  check(
    'admin-only queues, eligible candidates, no self-assignment, deadline validation, concurrent assignment and exact retry',
  );

  // An older frozen rubric did not record level IDs. Derive only its matching levels.
  await connection.execute(
    "UPDATE HoSoBaiViet h JOIN BaiNopViet n ON n.hoSoBaiVietId=h.maHoSoBaiViet " +
    "SET h.anhChupDeBai=JSON_REMOVE(h.anhChupDeBai,'$.rubric.criteria[0].levels[2].id') WHERE n.maBaiNop=?",
    [submission.id],
  );
  let detail = (await feedback('/' + submission.id)).data;
  assert.ok(detail.task.rubric.criteria[0].levels[2].id);
  const review = {
    strengths: 'Clear introduction.',
    priorities: 'Check punctuation.',
    overall: 'Good first draft. Revise the last sentence.',
    criteria: detail.task.rubric.criteria.map((c) => ({
      criterionId: c.id,
      levelId: c.levels[2].id,
      comment: 'Meets the main requirement.',
    })),
    inline: [
      {
        start: 0,
        end: 2,
        quote: detail.content.slice(0, 2),
        comment: 'Remove leading spaces.',
      },
    ],
  };
  const draft = { revision: 0, key: randomUUID(), feedback: review };
  assert.equal(
    (
      await feedback('/' + submission.id + '/draft', {
        ...draft,
        feedback: {
          ...review,
          inline: [{ start: 0, end: 2, quote: 'XX', comment: 'Invalid' }],
        },
      })
    ).status,
    400,
  );
  assert.equal(
    (
      await feedback('/' + submission.id + '/draft', {
        ...draft,
        feedback: {
          ...review,
          criteria: [{ criterionId: review.criteria[0].criterionId, levelId: review.criteria[1].levelId, comment: '' }],
        },
      })
    ).status,
    400,
  );
  check(
    'validates selected quote offsets and rubric levels against the frozen submission',
  );
  const claims = await Promise.all(
    teachers.map((x) =>
      feedback('/' + submission.id + '/draft', draft, x.cookie),
    ),
  );
  assert.deepEqual(claims.map((x) => x.status).sort(), [200, 403]);
  const successful = claims.find((x) => x.status === 200).data.review.feedback.criteria;
  assert.equal(successful[0].levelId, review.criteria[0].levelId);
  assert.equal(successful[0].score, detail.task.rubric.criteria[0].levels[2].score);
  const winner = teachers[claims.findIndex((x) => x.status === 200)];
  const loser = teachers.find((x) => x !== winner);
  assert.equal(
    (await feedback('/' + submission.id, undefined, loser.cookie)).status,
    403,
  );
  assert.equal(
    (await feedback('', undefined, loser.cookie)).data.submissions.length,
    0,
  );
  assert.equal(
    (await feedback('/' + submission.id + '/draft', draft, winner.cookie)).data
      .review.revision,
    1,
  );
  assert.equal(
    (
      await feedback(
        '/' + submission.id + '/draft',
        { ...draft, feedback: { ...review, overall: 'Changed' } },
        winner.cookie,
      )
    ).status,
    409,
  );
  assert.equal((await call(path)).data.history[0].feedback, null);
  const [[storedReview]] = await connection.execute(
    'SELECT diemManh, phienBanChinhSua FROM DanhGiaBaiViet WHERE baiNopVietId=?',
    [submission.id],
  );
  assert.equal(typeof storedReview.diemManh, 'string');
  assert.ok(storedReview.phienBanChinhSua > 0);
  const [[details]] = await connection.execute(
    `SELECT COUNT(k.tieuChiId) AS criteria,
       (SELECT COUNT(*) FROM NhanXetNoiTuyenBaiViet i WHERE i.danhGiaId=d.maDanhGia) AS notes
     FROM DanhGiaBaiViet d LEFT JOIN KetQuaTieuChi k ON k.danhGiaId=d.maDanhGia
     WHERE d.baiNopVietId=? AND d.nguoiDanhGiaId=? GROUP BY d.maDanhGia`,
    [submission.id, winner.id],
  );
  assert.deepEqual({ ...details }, { criteria: review.criteria.length, notes: review.inline.length });
  check(
    'only the assigned teacher can save concurrently; retries are idempotent and draft feedback stays private',
  );
  assert.equal(
    (
      await feedback(
        '/' + submission.id + '/publish',
        { revision: 9, conclusion: 'revise' },
        winner.cookie,
      )
    ).status,
    409,
  );
  await connection.query(
    "ALTER TABLE HoSoBaiViet ADD CONSTRAINT qa_feedback_failure CHECK (trangThai <> 'CanChinhSua')",
  );
  try {
    assert.equal(
      (
        await feedback(
          '/' + submission.id + '/publish',
          { revision: 1, conclusion: 'revise' },
          winner.cookie,
        )
      ).status,
      500,
    );
  } finally {
    await connection.query(
      'ALTER TABLE HoSoBaiViet DROP CHECK qa_feedback_failure',
    );
  }
  assert.equal(
    (await feedback('/' + submission.id, undefined, winner.cookie)).data.review
      .status,
    'BanNhap',
  );
  assert.equal((await call(path)).data.history[0].feedback, null);
  assert.equal((await call(path)).data.status, 'ChoPhanHoi');
  check(
    'publishing failure rolls back review, submission and learner state together',
  );
  let jobDetail = (await assignment('/' + workItem.id)).data;
  async function changeWork(action, assigneeId, dueAt = jobDetail.job.dueAt) {
    // HTTP authorization, revision conflicts and retries were checked above.
    // Exercise the remaining transactional scenarios without exhausting its rate window.
    const next = await app
      .get(AssignmentService)
      .change(operator.id, workItem.id, {
        action,
        assigneeId,
        dueAt,
        revision: jobDetail.job.revision,
        key: randomUUID(),
        reason: 'QA change ownership and preserve private drafts',
      });
    jobDetail = JSON.parse(JSON.stringify(next));
  }
  const initialDeadline = jobDetail.job.dueAt;
  await changeWork('assign', loser.id);
  assert.equal(
    (await feedback('/' + submission.id, undefined, winner.cookie)).status,
    403,
  );
  assert.equal(
    (await feedback('/' + submission.id, undefined, loser.cookie)).data.review,
    null,
  );
  assert.equal(
    (
      await feedback(
        '/' + submission.id + '/draft',
        {
          revision: 0,
          key: randomUUID(),
          feedback: { ...review, overall: 'Other private draft' },
        },
        loser.cookie,
      )
    ).status,
    200,
  );
  assert.ok(
    !JSON.stringify((await assignment('/' + workItem.id)).data).includes(
      'Other private draft',
    ),
  );
  assert.ok(
    !JSON.stringify((await assignment('/' + workItem.id)).data).includes(
      review.overall,
    ),
  );
  await connection.execute(
    "UPDATE PhanCongVaiTro SET trangThai='DaKetThuc',khoaDangHieuLuc=NULL WHERE taiKhoanId=?",
    [loser.id],
  );
  assert.equal(
    (await feedback('/' + submission.id, undefined, loser.cookie)).status,
    403,
  );
  assert.ok(
    (await assignment('?status=attention')).data.jobs.some(
      (job) => job.id === workItem.id,
    ),
  );
  await changeWork('assign', winner.id);
  assert.equal(jobDetail.job.dueAt, initialDeadline);
  assert.equal(
    (await feedback('/' + submission.id, undefined, winner.cookie)).data.review
      .feedback.overall,
    review.overall,
  );
  await changeWork(
    'extend',
    null,
    new Date(Date.parse(initialDeadline) + 3600000).toISOString(),
  );
  assert.equal(
    jobDetail.job.dueAt,
    new Date(Date.parse(initialDeadline) + 3600000).toISOString(),
  );
  await changeWork('unassign', null, null);
  assert.equal(
    (await feedback('/' + submission.id, undefined, winner.cookie)).status,
    403,
  );
  await changeWork('assign', winner.id);
  assert.equal(
    (await feedback('/' + submission.id, undefined, winner.cookie)).data.review
      .revision,
    1,
  );
  check(
    'reassignment preserves separate drafts and deadline, revocation raises attention, extension and unassignment retain history',
  );
  const publish = { revision: 1, conclusion: 'revise' };
  assert.equal(
    (await feedback('/' + submission.id + '/publish', publish, winner.cookie))
      .status,
    200,
  );
  assert.equal(
    (await feedback('/' + submission.id + '/publish', publish, winner.cookie))
      .status,
    200,
  );
  assert.equal(
    (
      await feedback(
        '/' + submission.id + '/draft',
        { ...draft, revision: 2, key: randomUUID() },
        winner.cookie,
      )
    ).status,
    409,
  );
  state = (await call(path)).data;
  assert.equal(state.status, 'CanChinhSua');
  assert.equal(state.history[0].feedback.overall, review.overall);
  assert.equal(state.history[0].conclusion, 'revise');
  assert.equal((await call(path, undefined, other)).status, 404);
  check(
    'published feedback is fixed, visible only to the learner owner, and reopens writing for revision',
  );
  const revised = await call(path + '/draft', {
    revision: state.revision,
    key: randomUUID(),
    content: 'My revised introduction.',
    outline: state.outline,
  });
  assert.equal(revised.status, 200);
  const resubmitted = await call(path + '/submissions', {
    revision: revised.data.revision,
    key: randomUUID(),
  });
  assert.equal(resubmitted.status, 200);
  assert.equal(resubmitted.data.history.length, 2);
  assert.equal(resubmitted.data.history[0].feedback, null);
  assert.equal(resubmitted.data.history[1].feedback.overall, review.overall);
  const [[second]] = await connection.query(
    'SELECT maBaiNop AS id FROM BaiNopViet WHERE soLanNop=2',
  );
  assert.equal(
    (await feedback('/' + second.id, undefined, winner.cookie)).status,
    403,
  );
  await assignSource(
    connection,
    app,
    operator,
    'writing',
    second.id,
    winner.id,
  );
  const secondDetail = (
    await feedback('/' + second.id, undefined, winner.cookie)
  ).data;
  const good = {
    ...review,
    priorities: '',
    overall: 'The revision meets the task.',
    inline: [],
  };
  assert.equal(
    (
      await feedback(
        '/' + second.id + '/draft',
        { revision: 0, key: randomUUID(), feedback: { ...good, criteria: [] } },
        winner.cookie,
      )
    ).status,
    200,
  );
  assert.equal(
    (
      await feedback(
        '/' + second.id + '/publish',
        { revision: 1, conclusion: 'complete' },
        winner.cookie,
      )
    ).status,
    400,
  );
  const final = await feedback(
    '/' + second.id + '/draft',
    { revision: 1, key: randomUUID(), feedback: good },
    winner.cookie,
  );
  assert.equal(final.status, 200);
  assert.equal(
    (
      await feedback(
        '/' + second.id + '/publish',
        { revision: 2, conclusion: 'complete' },
        winner.cookie,
      )
    ).status,
    200,
  );
  assert.equal((await call(path)).data.status, 'HoanThanh');
  check(
    'revision and resubmission preserve old feedback; completing requires all criteria and closes editing',
  );
  await connection.execute('DELETE FROM PhanCongVaiTro WHERE taiKhoanId=?', [
    winner.id,
  ]);
  assert.equal((await feedback('', undefined, winner.cookie)).status, 403);
  check(
    'teacher permission revocation applies to existing sessions immediately',
  );
  console.log('Finished: ' + passed + ' writing and feedback checks.');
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
