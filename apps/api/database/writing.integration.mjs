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
  await connection.execute(
    "UPDATE HoSoBaiViet SET trangThai='CanChinhSua', phienBanChinhSua=5, anhChupDeBai=JSON_SET(anhChupDeBai,'$.rubric',CAST('null' AS JSON)) WHERE maHoSoBaiViet=?",
    [state.id],
  );
  const revise = await call(path + '/draft', {
    revision: 5,
    key: randomUUID(),
    content: 'Revised content.',
    outline: '',
  });
  assert.equal(revise.status, 200);
  const second = await call(path + '/submissions', {
    revision: 6,
    key: randomUUID(),
  });
  assert.equal(second.status, 200);
  assert.equal(second.data.history.length, 2);
  assert.equal(second.data.history[1].content, state.history[0].content);
  const [[noRubric]] = await connection.query(
    "SELECT NULLIF(h.anhChupDeBai->>'$.rubric.id','null') AS rubric FROM BaiNopViet n JOIN HoSoBaiViet h ON h.maHoSoBaiViet=n.hoSoBaiVietId WHERE n.soLanNop=2",
  );
  assert.equal(noRubric.rubric, null);
  check(
    'a later editable revision creates a new version; a missing rubric stays null, without rewriting history',
  );
  await connection.execute('DELETE FROM PhanCongVaiTro WHERE taiKhoanId=?', [
    id,
  ]);
  assert.equal((await call(path)).status, 403);
  check(
    'revoked learning permission takes effect on existing writing sessions',
  );
  console.log('Finished: ' + passed + ' writing integration checks.');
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
