import { createOperator, assignSource } from './assignment-fixture.mjs';
import assert from 'node:assert/strict';
import { SessionService } from '../dist/auth/session.service.js';
import { WritingService } from '../dist/writing/writing.service.js';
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
import { importUnit, readUnitPackage, unitPackageId } from './import-unit.mjs';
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
  const teacherId = randomUUID();
  await connection.execute(
    "INSERT INTO TaiKhoan (maTaiKhoan,email,matKhauBam,trangThai,thoiDiemXacMinhEmail,thoiDiemCapNhat) VALUES (?,?,?,'DangHoatDong',NOW(3),NOW(3))",
    [
      teacherId,
      'teacher-qa@example.test',
      await argon2.hash('Teacher-QA-Only-2026!'),
    ],
  );
  await connection.execute(
    'INSERT INTO HoSoNguoiDung (maHoSoNguoiDung,taiKhoanId,tenHienThi,thoiDiemCapNhat) VALUES (?,?,?,NOW(3))',
    [randomUUID(), teacherId, 'Giáo viên thử'],
  );
  const [[teacherRole]] = await connection.query(
    "SELECT maVaiTro FROM VaiTro WHERE tenVaiTro='GiaoVien'",
  );
  await connection.execute(
    'INSERT INTO PhanCongVaiTro (maPhanCong,taiKhoanId,vaiTroId,khoaDangHieuLuc) VALUES (?,?,?,?)',
    [
      randomUUID(),
      teacherId,
      teacherRole.maVaiTro,
      teacherId + ':' + teacherRole.maVaiTro,
    ],
  );
  const editorId = randomUUID();
  await connection.execute(
    "INSERT INTO TaiKhoan (maTaiKhoan,email,matKhauBam,trangThai,thoiDiemXacMinhEmail,thoiDiemCapNhat) VALUES (?,?,?,'DangHoatDong',NOW(3),NOW(3))",
    [
      editorId,
      'editor-qa@example.test',
      await argon2.hash('Editor-QA-Only-2026!'),
    ],
  );
  await connection.execute(
    'INSERT INTO HoSoNguoiDung (maHoSoNguoiDung,taiKhoanId,tenHienThi,thoiDiemCapNhat) VALUES (?,?,?,NOW(3))',
    [randomUUID(), editorId, 'Biên tập viên thử'],
  );
  const [[editorRole]] = await connection.query(
    "SELECT maVaiTro FROM VaiTro WHERE tenVaiTro='BienTapVien'",
  );
  await connection.execute(
    'INSERT INTO PhanCongVaiTro (maPhanCong,taiKhoanId,vaiTroId,khoaDangHieuLuc) VALUES (?,?,?,?)',
    [
      randomUUID(),
      editorId,
      editorRole.maVaiTro,
      editorId + ':' + editorRole.maVaiTro,
    ],
  );
  process.env.DATABASE_URL = testUrl;
  process.env.WEB_ORIGIN = 'http://127.0.0.1:5174';
  const fixture = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  app = fixture.createNestApplication({ logger: false });
  await app.listen(0, '127.0.0.1');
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
  const writing = app.get(WritingService);
  let ws = await writing.open(id, 'content:writing-1:docx-v4:unit-1:writing');
  ws = await writing.save(id, ws.id, {
    revision: ws.revision,
    key: randomUUID(),
    content:
      'My name is Linh. I live in Can Tho. I am a student. I like reading books. I want to improve my English.',
    outline: 'Name, home, role, interests, goal.',
  });
  await writing.submit(id, ws.id, { revision: ws.revision, key: randomUUID() });

  const origin = await app.getUrl();
  const teacher = {
      id: teacherId,
      cookie:
        'syntaqma_session=' +
        (await app.get(SessionService).create(teacherId, {})).token,
    },
    editor = {
      id: editorId,
      cookie:
        'syntaqma_session=' +
        (await app.get(SessionService).create(editorId, {})).token,
    },
    learner = {
      id,
      cookie:
        'syntaqma_session=' +
        (await app.get(SessionService).create(id, {})).token,
    };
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

    const response = await fetch(origin + path, {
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
  const author = '/api/writing-authoring/drafts',
    review = '/api/writing-editorial/drafts';
  const other = await account('GiaoVien');
  assert.equal((await call(author, undefined, '')).status, 401);
  assert.equal((await call(author, undefined, learner.cookie)).status, 403);
  assert.equal((await call(review)).status, 403);
  assert.equal((await call(author, {}, teacher.cookie, false)).status, 403);
  check('author/editor permissions, session and request-origin guards');
  const unitId = (await call(author + '/contexts')).data.units[0].id;
  const request = { unitId, key: randomUUID(), inherit: true };
  const creates = await Promise.all([
    call(author, request),
    call(author, request),
  ]);
  assert.deepEqual(
    creates.map((x) => x.status),
    [200, 200],
  );
  let state = creates[0].data;
  assert.equal(state.id, creates[1].data.id);
  assert.equal(state.data.minSentences, 5);
  assert.equal(state.data.maxSentences, 6);
  assert.equal(state.data.minWords, null);
  assert.equal(state.data.maxWords, null);
  assert.equal(state.data.rubric.criteria.length, 4);
  const original = structuredClone(state.data);
  const path = author + '/' + state.id,
    editorPath = review + '/' + state.id;
  assert.equal((await call(path, undefined, other.cookie)).status, 404);
  assert.equal((await call(editorPath, undefined, editor.cookie)).status, 404);
  assert.equal(
    (await call(author, { ...request, inherit: false })).status,
    409,
  );
  const blank = (
    await call(author, { unitId, key: randomUUID(), inherit: false })
  ).data;
  assert.equal(blank.data.rubric, null);
  assert.equal(blank.data.minWords, null);
  assert.equal(blank.data.maxWords, null);
  assert.equal(
    (
      await call(author + '/' + blank.id + '/submit', {
        revision: 1,
        key: randomUUID(),
      })
    ).status,
    400,
  );
  check(
    'concurrent creation is idempotent; inheritance keeps the real 5–6 sentence source and blank drafts invent no defaults',
  );
  const invalid = structuredClone(original);
  invalid.minSentences = 8;
  invalid.maxSentences = 5;
  invalid.rubric.criteria[0].levels[1].score =
    invalid.rubric.criteria[0].levels[0].score;
  let saved = await call(path + '/save', {
    revision: 1,
    key: randomUUID(),
    data: invalid,
  });
  assert.equal(saved.status, 200);
  assert.ok(saved.data.issues.length >= 2);
  assert.equal(
    (await call(path + '/submit', { revision: 2, key: randomUUID() })).status,
    400,
  );
  const data = structuredClone(original);
  data.title = 'Revised Unit 1 writing';
  data.prompt =
    'Write five or six sentences introducing yourself and a specific learning goal.';
  data.instructions = 'Check your sentences before submitting.';
  data.rubric.criteria[0].description =
    'Give all the information required by this task.';
  const save = { revision: 2, key: randomUUID(), data };
  state = (await call(path + '/save', save)).data;
  assert.equal(state.revision, 3);
  const [[form]] = await connection.execute(
    'SELECT tieuDe, phienBanChinhSua FROM BanNhapDeBaiViet WHERE maBanNhapDeBai=?',
    [state.id],
  );
  assert.equal(form.tieuDe, state.data.title);
  assert.equal(form.phienBanChinhSua, state.revision);
  assert.equal((await call(path + '/save', save)).data.revision, 3);
  assert.equal(
    (
      await call(path + '/save', {
        ...save,
        data: { ...data, title: 'Different' },
      })
    ).status,
    409,
  );
  assert.equal(
    (await call(path + '/save', { ...save, key: randomUUID() })).status,
    409,
  );
  check(
    'incomplete rubric/ranges can be drafted but not submitted; stale and changed retries cannot overwrite content',
  );
  state = (await call(path + '/submit', { revision: 3, key: randomUUID() }))
    .data;
  assert.equal(state.status, 'ChoDuyet');
  assert.equal(
    (await call(path + '/save', { revision: 4, key: randomUUID(), data }))
      .status,
    409,
  );
  const [[selfEditorRole]] = await connection.query(
    "SELECT maVaiTro FROM VaiTro WHERE tenVaiTro='BienTapVien'",
  );
  await connection.execute(
    'INSERT INTO PhanCongVaiTro (maPhanCong,taiKhoanId,vaiTroId,khoaDangHieuLuc) VALUES (?,?,?,?)',
    [
      randomUUID(),
      teacher.id,
      selfEditorRole.maVaiTro,
      teacher.id + ':' + selfEditorRole.maVaiTro,
    ],
  );
  assert.equal(
    (
      await call(
        editorPath + '/decision',
        { revision: 4, key: randomUUID(), decision: 'approve', note: 'Self' },
        teacher.cookie,
      )
    ).status,
    403,
  );
  assert.equal(
    (
      await call(
        editorPath + '/publish',
        { revision: 4, key: randomUUID() },
        editor.cookie,
      )
    ).status,
    409,
  );
  state = (
    await call(
      editorPath + '/decision',
      {
        revision: 4,
        key: randomUUID(),
        decision: 'revise',
        note: 'Clarify the goal.',
      },
      editor.cookie,
    )
  ).data;
  assert.equal(state.status, 'CanChinhSua');
  const changed = {
    ...data,
    title: 'Private writing title until resubmission',
    instructions: 'State one specific learning goal.',
  };
  state = (
    await call(path + '/save', {
      revision: 5,
      key: randomUUID(),
      data: changed,
    })
  ).data;
  assert.equal(
    (await call(editorPath, undefined, editor.cookie)).data.data.instructions,
    data.instructions,
  );
  const reviewRow = (
    await call(review, undefined, editor.cookie)
  ).data.drafts.find((d) => d.id === state.id);
  assert.equal(reviewRow.title, data.title);
  assert.equal(
    (await call(author)).data.drafts.find((d) => d.id === state.id).title,
    changed.title,
  );
  assert.equal(reviewRow.course, 'Writing 1');
  assert.equal(reviewRow.unitNumber, 1);
  assert.equal(
    (await call(editorPath, undefined, editor.cookie)).data.target.course,
    'Writing 1',
  );
  state = (await call(path + '/submit', { revision: 6, key: randomUUID() }))
    .data;
  assert.equal(state.history.length, 2);
  state = (
    await call(
      editorPath + '/decision',
      { revision: 7, key: randomUUID(), decision: 'approve', note: 'Ready.' },
      editor.cookie,
    )
  ).data;
  assert.equal(state.status, 'DaPheDuyet');
  check(
    'submitted snapshots freeze, self-review and premature publication are forbidden, revisions keep review history',
  );
  const oldCatalog = (
    await call('/api/learning/catalog', undefined, learner.cookie)
  ).data;
  const oldWorkspace = await writing.get(id, ws.id);
  const [[before]] = await connection.query(
    'SELECT (SELECT COUNT(*) FROM PhienBanKhoaHoc) AS courses,(SELECT COUNT(*) FROM BoTieuChiDanhGia) AS rubrics,(SELECT COUNT(*) FROM DeBaiViet) AS tasks',
  );
  await connection.query(
    'ALTER TABLE BanNhapDeBaiViet ADD CONSTRAINT qa_task_publish_failure CHECK (thoiDiemCongBo IS NULL)',
  );
  try {
    assert.equal(
      (
        await call(
          editorPath + '/publish',
          { revision: 8, key: randomUUID() },
          editor.cookie,
        )
      ).status,
      500,
    );
  } finally {
    await connection.query(
      'ALTER TABLE BanNhapDeBaiViet DROP CHECK qa_task_publish_failure',
    );
  }
  const [[after]] = await connection.query(
    'SELECT (SELECT COUNT(*) FROM PhienBanKhoaHoc) AS courses,(SELECT COUNT(*) FROM BoTieuChiDanhGia) AS rubrics,(SELECT COUNT(*) FROM DeBaiViet) AS tasks',
  );
  assert.deepEqual({ ...after }, { ...before });
  assert.equal(
    (await call(editorPath, undefined, editor.cookie)).data.published,
    null,
  );
  check(
    'publication failure rolls back course clone, rubric, task and publication marker together',
  );
  const pub = { revision: 8, key: randomUUID() };
  const results = await Promise.all([
    call(editorPath + '/publish', pub, editor.cookie),
    call(editorPath + '/publish', pub, editor.cookie),
  ]);
  assert.deepEqual(
    results.map((x) => x.status),
    [200, 200],
  );
  state = results[0].data;
  assert.equal(state.published.version, 2);
  assert.equal(state.published.submissionId, state.history.find((item) => item.attempt === 2).id);
  const [[basis]] = await connection.execute(
    'SELECT lanGuiCanCuId FROM BanNhapDeBaiViet WHERE maBanNhapDeBai=?',
    [state.id],
  );
  assert.equal(basis.lanGuiCanCuId, state.published.submissionId);
  assert.ok(
    (await call(review, undefined, editor.cookie)).data.drafts.find(
      (d) => d.id === state.id,
    ).publishedAt,
  );
  assert.deepEqual(
    (await call('/api/learning/catalog', undefined, learner.cookie)).data,
    oldCatalog,
  );
  assert.deepEqual(await writing.get(id, ws.id), oldWorkspace);
  assert.equal(
    (await call(path + '/save', { revision: 9, key: randomUUID(), data }))
      .status,
    409,
  );
  const student = await account('NguoiHoc');
  const catalog = (
    await call('/api/learning/catalog', undefined, student.cookie)
  ).data;
  assert.equal(catalog.courses[0].units[0].writingTask.title, changed.title);
  assert.equal(
    catalog.courses[0].units[0].writingTask.instructions,
    changed.instructions,
  );
  check(
    'duplicate publication creates one new edition; old catalog and existing submitted workspace/rubric remain identical',
  );
  async function complete(student) {
    const catalog = (
      await call('/api/learning/catalog', undefined, student.cookie)
    ).data;
    for (const item of catalog.courses[0].units[0].lessons) {
      const lesson = await app
        .get(CatalogService)
        .accessibleLesson(student.id, item.id);
      let p = await app.get(ProgressService).open(student.id, item.id);
      let turns = 0;
      while (!p.completed || p.awaitingContinue) {
        assert.ok(++turns < 150);
        const a = lesson.activities.find((a) => a.id === p.currentActivityId),
          part = p.readingPositions[a.id] ?? 0;
        const action = p.awaitingContinue
          ? 'continue'
          : a.kind === 'reading'
            ? part < a.pages.length - 1
              ? 'reading-part'
              : 'continue'
            : 'answer';
        let value;
        if (action === 'answer') {
          const [[row]] = await connection.execute(
            'SELECT p.dapAn FROM ChinhSachChamDiemHoatDong p JOIN HoatDongBaiHoc a ON a.maHoatDong=p.hoatDongId JOIN BaiHoc b ON b.maBaiHoc=a.baiHocId WHERE b.maBaiHoc=? AND a.maHoatDong=?',
            [item.id, a.id],
          );
          const policy =
            typeof row.dapAn === 'string' ? JSON.parse(row.dapAn) : row.dapAn;
          value = a.kind === 'order' ? policy.accepted : policy.accepted[0];
        }
        p = await app.get(ProgressService).save(student.id, item.id, {
          revision: p.revision,
          requestId: randomUUID(),
          action,
          activityId: a.id,
          ...(action === 'reading-part' ? { readingPart: part + 1 } : {}),
          ...(action === 'answer' ? { value } : {}),
        });
      }
    }
    return catalog.courses[0].units[0].writingTask.id;
  }
  const taskId = await complete(student);
  let work = await writing.open(student.id, taskId);
  assert.equal(work.task.rubric.version, 2);
  assert.equal(
    work.task.rubric.criteria[0].description,
    changed.rubric.criteria[0].description,
  );
  assert.equal(work.task.instructions, changed.instructions);
  work = await writing.save(student.id, work.id, {
    revision: work.revision,
    key: randomUUID(),
    outline: 'Name and goal',
    content:
      'My name is Linh. I live in Can Tho. I am a student. I like reading. I want to write clear paragraphs.',
  });
  work = await writing.submit(student.id, work.id, {
    revision: work.revision,
    key: randomUUID(),
  });
  const [[submission]] = await connection.execute(
    'SELECT maBaiNop AS id FROM BaiNopViet WHERE hoSoBaiVietId=?',
    [work.id],
  );
  await assignSource(
    connection,
    app,
    operator,
    'writing',
    submission.id,
    teacher.id,
  );
  const feedbackBase = '/api/feedback/submissions/' + submission.id;
  const feedback = {
    strengths: 'Clear.',
    priorities: '',
    overall: 'Meets the task.',
    criteria: work.task.rubric.criteria.map((c) => ({
      criterionId: c.id,
      score: c.levels[2].score,
      comment: 'Meets requirements.',
    })),
    inline: [],
  };
  assert.equal(
    (
      await call(feedbackBase + '/draft', {
        revision: 0,
        key: randomUUID(),
        feedback,
      })
    ).status,
    200,
  );
  assert.equal(
    (
      await call(feedbackBase + '/publish', {
        revision: 1,
        conclusion: 'complete',
      })
    ).status,
    200,
  );
  assert.equal((await writing.get(student.id, work.id)).status, 'HoanThanh');
  check(
    'new learners study copied lessons, submit against the new rubric, and receive teacher feedback using its actual criterion IDs',
  );
  assert.equal(
    (
      await call(
        path + '/successor',
        { revision: 9, key: randomUUID() },
        other.cookie,
      )
    ).status,
    404,
  );
  let successor = (
    await call(path + '/successor', { revision: 9, key: randomUUID() })
  ).data;
  assert.equal(successor.sourceVersion, 2);
  assert.equal(successor.data.title, changed.title);
  const stale = (
    await call(
      author,
      { unitId: successor.unitId, key: randomUUID(), inherit: true },
      other.cookie,
    )
  ).data;
  const thirdData = {
    ...successor.data,
    title: 'Word-limited introduction',
    prompt: 'Introduce yourself in 10–80 words.',
    instructions: 'Use your own words.',
    requirements: ['Write 10–80 words.'],
    minSentences: null,
    maxSentences: null,
    minWords: 10,
    maxWords: 80,
    rubric: null,
  };
  const sp = author + '/' + successor.id,
    se = review + '/' + successor.id;
  successor = (
    await call(sp + '/save', {
      revision: 1,
      key: randomUUID(),
      data: thirdData,
    })
  ).data;
  successor = (await call(sp + '/submit', { revision: 2, key: randomUUID() }))
    .data;
  successor = (
    await call(
      se + '/decision',
      {
        revision: 3,
        key: randomUUID(),
        decision: 'approve',
        note: 'No rubric yet, as requested.',
      },
      editor.cookie,
    )
  ).data;
  successor = (
    await call(
      se + '/publish',
      { revision: 4, key: randomUUID() },
      editor.cookie,
    )
  ).data;
  assert.equal(successor.published.version, 3);
  assert.deepEqual(
    successor.lineage.map((x) => x.version),
    [1, 2, 3],
  );
  const third = await account('NguoiHoc');
  const thirdCatalog = (
    await call('/api/learning/catalog', undefined, third.cookie)
  ).data;
  assert.equal(thirdCatalog.courses[0].units[0].writingTask.minSentences, null);
  const thirdTask = await complete(third);
  let thirdWork = await writing.open(third.id, thirdTask);
  assert.equal(thirdWork.task.rubric, null);
  assert.equal(thirdWork.task.minWords, 10);
  assert.equal(thirdWork.task.minSentences, null);
  thirdWork = await writing.save(third.id, thirdWork.id, {
    revision: thirdWork.revision,
    key: randomUUID(),
    outline: '',
    content:
      'My name is Linh and I am a student who wants to improve English writing.',
  });
  thirdWork = await writing.submit(third.id, thirdWork.id, {
    revision: thirdWork.revision,
    key: randomUUID(),
  });
  assert.equal(thirdWork.status, 'ChoPhanHoi');
  const oldAgain = await writing.get(student.id, work.id);
  assert.equal(oldAgain.task.rubric.version, 2);
  assert.equal(oldAgain.status, 'HoanThanh');
  check(
    'successor edition keeps lineage; a rubric may stay null and word-only limits work without changing earlier learners',
  );
  const staleAuthor = author + '/' + stale.id,
    staleEditor = review + '/' + stale.id;
  await call(
    staleAuthor + '/submit',
    { revision: 1, key: randomUUID() },
    other.cookie,
  );
  await call(
    staleEditor + '/decision',
    { revision: 2, key: randomUUID(), decision: 'approve', note: 'Ready.' },
    editor.cookie,
  );
  const [[countBefore]] = await connection.query(
    'SELECT COUNT(*) AS count FROM PhienBanKhoaHoc',
  );
  assert.equal(
    (
      await call(
        staleEditor + '/publish',
        { revision: 3, key: randomUUID() },
        editor.cookie,
      )
    ).status,
    409,
  );
  assert.equal(
    (
      await connection.query('SELECT COUNT(*) AS count FROM PhienBanKhoaHoc')
    )[0][0].count,
    countBefore.count,
  );
  check(
    'a stale source draft cannot replace a newer task; its attempted course clone is rolled back',
  );
  // Race the two publication workflows against the same course. Both updates must survive.
  const mixedUnit = (await call(author + '/contexts')).data.units[0].id;
  let mixedTask = (
    await call(author, { unitId: mixedUnit, key: randomUUID(), inherit: true })
  ).data;
  const mixedTaskPath = author + '/' + mixedTask.id;
  mixedTask = (
    await call(mixedTaskPath + '/save', {
      revision: mixedTask.revision,
      key: randomUUID(),
      data: { ...mixedTask.data, title: 'Mixed publication writing task' },
    })
  ).data;
  mixedTask = (
    await call(mixedTaskPath + '/submit', {
      revision: mixedTask.revision,
      key: randomUUID(),
    })
  ).data;
  const mixedTaskReview = review + '/' + mixedTask.id;
  mixedTask = (
    await call(
      mixedTaskReview + '/decision',
      {
        revision: mixedTask.revision,
        key: randomUUID(),
        decision: 'approve',
        note: 'Reviewed mixed task.',
      },
      editor.cookie,
    )
  ).data;
  let mixedLesson = (
    await call('/api/authoring/lessons', {
      unitId: mixedUnit,
      key: randomUUID(),
    })
  ).data;
  const mixedLessonPath = '/api/authoring/lessons/' + mixedLesson.id;
  mixedLesson = (
    await call(mixedLessonPath + '/save', {
      revision: mixedLesson.revision,
      key: randomUUID(),
      data: {
        title: 'Mixed publication lesson',
        description: '',
        objective: 'Read a clear sentence.',
        minutes: 5,
        activities: [
          {
            id: 'read',
            kind: 'reading',
            title: 'Read',
            prompt: '',
            paragraphs: ['I am a student.'],
            options: [],
            groups: [],
            accepted: [],
            references: [],
          },
        ],
      },
    })
  ).data;
  mixedLesson = (
    await call(mixedLessonPath + '/submit', {
      revision: mixedLesson.revision,
      key: randomUUID(),
    })
  ).data;
  const mixedLessonReview = '/api/editorial/lessons/' + mixedLesson.id;
  mixedLesson = (
    await call(
      mixedLessonReview + '/decision',
      {
        revision: mixedLesson.revision,
        key: randomUUID(),
        decision: 'approve',
        note: 'Reviewed mixed lesson.',
      },
      editor.cookie,
    )
  ).data;
  assert.equal(mixedTask.status, 'DaPheDuyet');
  assert.equal(mixedLesson.status, 'DaPheDuyet');
  const mixedResults = await Promise.all([
    call(
      mixedTaskReview + '/publish',
      { revision: mixedTask.revision, key: randomUUID() },
      editor.cookie,
    ),
    call(
      mixedLessonReview + '/publish',
      { revision: mixedLesson.revision, key: randomUUID() },
      editor.cookie,
    ),
  ]);
  assert.deepEqual(
    mixedResults.map((r) => r.status),
    [200, 200],
  );
  const mixedStudent = await account('NguoiHoc');
  const mixedCatalog = (
    await call('/api/learning/catalog', undefined, mixedStudent.cookie)
  ).data;
  assert.equal(
    mixedCatalog.courses[0].units[0].writingTask.title,
    'Mixed publication writing task',
  );
  assert.equal(
    mixedCatalog.courses[0].units[0].lessons.at(-1).title,
    'Mixed publication lesson',
  );
  assert.deepEqual(
    (await call('/api/learning/catalog', undefined, learner.cookie)).data,
    oldCatalog,
  );
  assert.deepEqual(await writing.get(id, ws.id), oldWorkspace);
  check(
    'concurrent lesson and task publication preserves both updates in the latest edition and leaves old journeys/workspaces unchanged',
  );
  await connection.execute('DELETE FROM PhanCongVaiTro WHERE taiKhoanId=?', [
    editor.id,
  ]);
  assert.equal((await call(review, undefined, editor.cookie)).status, 403);
  check('permission revocation is effective for existing editor sessions');
  console.log('Finished: ' + passed + ' writing-authoring checks.');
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
