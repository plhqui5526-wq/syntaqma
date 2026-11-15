import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { databaseUrl, openDatabase } from './connection.mjs';
import { runMigrations, migrationStatus } from './migrate.mjs';
import { seedAccess, seedCourses } from './seed.mjs';
import { importUnit, readUnitPackage } from './import-unit.mjs';
import { checkReference } from './cdm-b0/reference.mjs';
import {
  createScratch,
  closeScratch,
  allowCreatedTables,
} from './cdm-b0/safety.mjs';
import {
  capture,
  restore,
  readBackup,
  dataSummary,
  assertForeignKeys,
  writeBackup,
} from './cdm-b0/snapshot.mjs';
import { rehearseUpgrade } from './cdm-b0/upgrade.mjs';
import { extendLegacy } from './cdm-b1/legacy-extension.mjs';
import { testContext } from './cdm-b1/context.mjs';
import {
  backfillContent,
  contentMappings,
  applyApprovedContentBackfill,
} from './cdm-content-backfill.mjs';
import { mapProgressIdentity } from '../src/learning/content-identity.ts';
const dist = new URL(
  '../node_modules/.cache/b2-20261110/dist/',
  import.meta.url,
);
const rollbackBuild = JSON.parse(
  await readFile(
    new URL(
      '../node_modules/.cache/b2-20261110/rollback-manifest.json',
      import.meta.url,
    ),
    'utf8',
  ),
);
const application = databaseUrl(),
  reportDir = new URL(
    `../../../artifacts/verification/cdm-b2/${Date.now()}/`,
    import.meta.url,
  );
await mkdir(reportDir, { recursive: true });
const report = {
  applicationDdlOrDmlIssued: false,
  applicationMigrationApplied: false,
  checks: [],
  cases: [],
};
const pass = (gate, label) => {
  report.checks.push({ gate, label });
  console.log('PASS ' + gate + ': ' + label);
};
let appConnection, target, ctx;
const cleanup = async () => {
  if (ctx) {
    await ctx.close();
    ctx = null;
  }
  if (target) {
    await closeScratch(target);
    target = null;
  }
};
const make = async () => (target = await createScratch(application));
const ok = (r, status = 200) => {
  assert.equal(r.status, status, JSON.stringify(r.data));
  return r.data;
};
const legacy = (ctx, path, body, cookie) =>
  ctx.call(path, body, cookie, { canonical: false });
function equalExcept(before, after, excluded) {
  assert.deepEqual(
    dataSummary(after).filter((x) => !excluded.includes(x.name.toLowerCase())),
    dataSummary(before).filter((x) => !excluded.includes(x.name.toLowerCase())),
  );
}
async function identityOf(ctx, id, cookie, space = 'study') {
  return ok(
    await ctx.call(
      '/api/learning/lessons/' + encodeURIComponent(id) + '?space=' + space,
      undefined,
      cookie,
    ),
  ).identity;
}
async function makeScenario(c, ctx, meta, mode) {
  const id = randomUUID();
  await c.execute(
    "INSERT INTO TaiKhoan (maTaiKhoan,email,matKhauBam,trangThai,thoiDiemXacMinhEmail,thoiDiemCapNhat) VALUES (?,?,'synthetic-hash','DangHoatDong',NOW(3),NOW(3))",
    [id, 'b2-' + mode + '@example.test'],
  );
  await c.execute(
    'INSERT INTO HoSoNguoiDung (maHoSoNguoiDung,taiKhoanId,tenHienThi,thoiDiemCapNhat) VALUES (?,?,?,NOW(3))',
    [randomUUID(), id, mode],
  );
  await c.execute(
    "INSERT INTO PhanCongVaiTro (maPhanCong,taiKhoanId,vaiTroId,khoaDangHieuLuc) SELECT ?,?,maVaiTro,CONCAT(?,':',maVaiTro) FROM VaiTro WHERE tenVaiTro='GiaoVien'",
    [randomUUID(), id, id],
  );
  const cookie = await ctx.cookie(id),
    lessonId = meta.studyLessonId;
  const lesson = ok(
    await ctx.call('/api/learning/lessons/' + lessonId, undefined, cookie),
  );
  const path = '/api/learning/lessons/' + lessonId + '/open';
  const state = ok(await ctx.call(path, {}, cookie));
  const readings = lesson.activities.filter((a) => a.kind === 'reading'),
    questions = lesson.activities.filter((a) => a.kind !== 'reading');
  const firstQuestion = questions[0];
  async function answerFor(activity, correct = true) {
    const [[policy]] = await c.execute(
      'SELECT p.dapAn FROM ChinhSachChamDiemHoatDong p JOIN HoatDongBaiHoc a ON a.maHoatDong=p.hoatDongId JOIN BaiHoc b ON b.maBaiHoc=a.baiHocId WHERE b.maCongKhai=? AND a.maCongKhai=?',
      [lessonId, activity.id],
    );
    const accepted = (
      typeof policy.dapAn === 'string' ? JSON.parse(policy.dapAn) : policy.dapAn
    ).accepted;
    if (activity.kind === 'order')
      return correct ? accepted : accepted.toReversed();
    if (correct) return accepted[0];
    return activity.kind === 'choice'
      ? activity.options.find((x) => !accepted.includes(x.id)).id
      : 'synthetic wrong';
  }
  if (mode === 'reading') {
    state.currentActivityId = readings[0].id;
    state.readingPositions[readings[0].id] = Math.min(
      1,
      readings[0].pages.length - 1,
    );
  } else {
    state.completedActivityIds = readings.map((a) => a.id);
    state.currentActivityId = firstQuestion.id;
    for (const r of readings) state.readingPositions[r.id] = r.pages.length - 1;
    state.answers[firstQuestion.id] = {
      value: await answerFor(firstQuestion, mode === 'correct-awaiting'),
      correct: mode === 'correct-awaiting',
      attempts: 3,
    };
    state.navigationHistory = readings.map((a) => a.id);
    state.awaitingContinue =
      mode === 'wrong-awaiting' || mode === 'correct-awaiting';
    if (mode === 'correct-awaiting')
      state.completedActivityIds.push(firstQuestion.id);
    if (mode.startsWith('wrong'))
      state.queueOrder = [
        ...state.queueOrder.filter((x) => x !== firstQuestion.id),
        firstQuestion.id,
      ];
    if (mode === 'retry-queue') {
      state.currentActivityId = questions[1].id;
      state.awaitingContinue = false;
      state.queueOrder = [
        ...state.queueOrder.filter((x) => x !== firstQuestion.id),
        firstQuestion.id,
      ];
    }
    if (mode === 'completed') {
      state.completedActivityIds = lesson.activities.map((a) => a.id);
      state.completed = true;
      state.awaitingContinue = false;
      state.currentActivityId = lesson.activities.at(-1).id;
      for (const q of questions)
        state.answers[q.id] = {
          value: await answerFor(q),
          correct: true,
          attempts: 2,
        };
    }
  }
  state.revision = 17;
  await c.execute(
    `UPDATE TienDoBaiHoc t JOIN HanhTrinhHocTap j ON j.maHanhTrinh=t.hanhTrinhId JOIN BaiHoc b ON b.maBaiHoc=t.baiHocId SET t.duLieuPhien=?,t.phienBanChinhSua=?,t.trangThai=?,t.hoatDongHienTaiId=(SELECT maHoatDong FROM HoatDongBaiHoc WHERE baiHocId=b.maBaiHoc AND maCongKhai=?) WHERE j.taiKhoanId=? AND b.maCongKhai=?`,
    [
      JSON.stringify(state),
      state.revision,
      state.completed ? 'DaHoanThanh' : 'DangHoc',
      state.currentActivityId,
      id,
      lessonId,
    ],
  );
  const normalized = ok(await ctx.call(path, {}, cookie));
  return { userId: id, lessonId, mode, state: normalized };
}
try {
  const { lock, migrations } = await checkReference();
  assert.equal(migrations[12].name, '013_cdm_content_context.sql');
  assert.equal(migrations[13].name, '014_cdm_publication_and_integrity.sql');
  appConnection = await openDatabase(application);
  const applicationStatus = await migrationStatus(appConnection);
  assert.equal(applicationStatus.history.length, 12);
  const appBefore = await capture(appConnection);
  report.applicationBefore = dataSummary(appBefore);
  const old = await readBackup(
    new URL('./cdm-b0/fixtures/legacy-011.backup.json', import.meta.url),
  );
  const meta = JSON.parse(
    await readFile(
      new URL('./cdm-b0/fixtures/legacy-011.meta.json', import.meta.url),
      'utf8',
    ),
  );
  assert.equal(meta.containsRealUserData, false);
  await make();
  await restore(target, old);
  await extendLegacy(target.connection, meta);
  await allowCreatedTables(target, ['ChuDe']);
  await rehearse012(target, migrations);
  ctx = await testContext(target, {
    dist: new URL(rollbackBuild.unpatchedDist),
  });
  const scenarios = [];
  for (const mode of [
    'reading',
    'wrong-awaiting',
    'retry-queue',
    'correct-awaiting',
    'completed',
  ])
    scenarios.push(await makeScenario(target.connection, ctx, meta, mode));
  await ctx.close();
  ctx = null;
  // An old publication can be backfilled only when its approved source has a
  // unique publication event. This fixture has a real submitted task as the result.
  const publishedDraftId = randomUUID();
  const publishedSendId = randomUUID();
  const publishedJobId = randomUUID();
  const [[existingTask]] = await target.connection.query(
    'SELECT maDeBai FROM DeBaiViet WHERE hocPhanId IS NOT NULL LIMIT 1',
  );
  const author = meta.users.teacher.id;
  const publisher = meta.users.admin.id;
  await target.connection.execute(
    `INSERT INTO BanNhapDeBaiViet (maBanNhapDeBai,nguoiTaoId,deBaiDaCongBoId,maCongKhaiDuKien,tieuDe,deBai,tieuDeBoTieuChi,cauTrucBoTieuChi,trangThai,nguoiXuatBanId,thoiDiemCongBo,thoiDiemCapNhat)
     VALUES (?,?,?,?,'Synthetic draft','Synthetic prompt','',JSON_ARRAY(),'DaCongBo',?,NOW(3),NOW(3))`,
    [publishedDraftId, author, existingTask.maDeBai, publishedDraftId, publisher],
  );
  await target.connection.execute(
    'INSERT INTO LanGuiDuyetDeBaiViet (maLanGuiDuyet,banNhapDeBaiId,nguoiGuiId,soLanGui,phienBanChinhSua,banChup) VALUES (?,?,?,1,1,JSON_OBJECT())',
    [publishedSendId, publishedDraftId, author],
  );
  await target.connection.execute(
    "INSERT INTO QuyetDinhDuyetDeBaiViet (maQuyetDinh,lanGuiDuyetId,nguoiDuyetId,loaiQuyetDinh,ghiChu) VALUES (?,?,?,'PheDuyet','Synthetic approval')",
    [randomUUID(), publishedSendId, publisher],
  );
  await target.connection.execute(
    `INSERT INTO CongViec (maCongViec,loai,lanGuiDeBaiId,nguoiGuiId,tieuDe,khongGian,khoaHoc,soUnit,lanGui,thoiDiemGui,trangThai)
     VALUES (?,'task',?,?,'Synthetic task','study','Writing 1',1,1,NOW(3),'completed')`,
    [publishedJobId, publishedSendId, author],
  );
  await target.connection.execute(
    "INSERT INTO NhatKyPhanCongCongViec (maNhatKy,congViecId,nguoiThucHienId,hanhDong,duLieu) VALUES (?,?,?,'published',JSON_OBJECT())",
    [randomUUID(), publishedJobId, publisher],
  );
  const fixture012 = await capture(target.connection);
  const accountFixture = fixture012.tables.find(
    (t) => t.name.toLowerCase() === 'taikhoan',
  );
  const fixtureEmailColumn = accountFixture.columns.indexOf('email');
  assert.ok(
    accountFixture.rows.every((r) =>
      r[fixtureEmailColumn].endsWith('@example.test'),
    ),
  );
  await writeBackup(
    new URL('fixture-012.synthetic.backup.json', reportDir),
    fixture012,
  );
  report.fixture012 = {
    schemaHash: fixture012.schemaHash,
    rows: dataSummary(fixture012),
    syntheticOnly: true,
  };
  await cleanup();
  await make();
  const upgrade = await rehearseUpgrade(
    target,
    fixture012,
    migrations.slice(0, 12),
    migrations.slice(12),
    ({ before, after }) => {
      equalExcept(before, after, [
        '_syntaqmamigration',
        'phienbankhoahoc',
        'bannhapdebaiviet',
        'bannhapbaihoc',
        'danhgiabaiviet',
        'nhanxetnoituyenbaiviet',
      ]);
      for (const name of ['bannhapdebaiviet', 'bannhapbaihoc', 'danhgiabaiviet', 'nhanxetnoituyenbaiviet']) {
        const old = before.tables.find((t) => t.name.toLowerCase() === name);
        const next = after.tables.find((t) => t.name.toLowerCase() === name);
        assert.deepEqual(next.rows.map((row) => old.columns.map((col) => row[next.columns.indexOf(col)])), old.rows);
      }
      return { allOtherStoredRowsUnchanged: true };
    },
  );
  report.targetSchemaHash = upgrade.after.schemaHash;
  const [[basis]] = await target.connection.execute(
    'SELECT lanGuiCanCuId FROM BanNhapDeBaiViet WHERE maBanNhapDeBai=?',
    [publishedDraftId],
  );
  assert.equal(basis.lanGuiCanCuId, publishedSendId);
  pass('B4-lineage', 'Populated legacy publication retains every old field and receives only the proven approved submission link');
  const [[versions]] = await target.connection.query(
    "SELECT COUNT(*) AS n FROM PhienBanKhoaHoc WHERE soPhienBan='cdm-b2-draft' AND trangThai='BanNhap' AND thoiDiemXuatBan IS NULL",
  );
  assert.equal(versions.n, 4);
  const oldVersions = fixture012.tables.find(
      (t) => t.name.toLowerCase() === 'phienbankhoahoc',
    ),
    newVersions = upgrade.after.tables.find(
      (t) => t.name.toLowerCase() === 'phienbankhoahoc',
    );
  assert.equal(newVersions.rows.length, oldVersions.rows.length + 4);
  for (const row of oldVersions.rows)
    assert.ok(
      newVersions.rows.some((r) => JSON.stringify(r) === JSON.stringify(row)),
    );
  const beforeBackfill = await capture(target.connection);
  const approvedBackup = new URL(
    'pre-backfill.synthetic.backup.json',
    reportDir,
  );
  await writeBackup(approvedBackup, beforeBackfill);
  await assert.rejects(
    () =>
      applyApprovedContentBackfill(target.connection, {
        backupFile: approvedBackup,
      }),
    /SEPARATE_APPROVAL/,
  );
  const converted = await applyApprovedContentBackfill(target.connection, {
    approved: true,
    backupFile: approvedBackup,
  });
  report.backfill = { rows: converted.rows, changed: converted.changed };
  report.mappingCounts = Object.fromEntries(
    Object.entries(converted.mappings).map(([kind, rows]) => [
      kind,
      rows.length,
    ]),
  );
  report.afterBackfill = dataSummary(await capture(target.connection));
  equalExcept(beforeBackfill, await capture(target.connection), [
    'tiendobaihoc',
  ]);
  const progressBefore = beforeBackfill.tables.find(
      (t) => t.name.toLowerCase() === 'tiendobaihoc',
    ),
    progressAfter = (await capture(target.connection)).tables.find(
      (t) => t.name.toLowerCase() === 'tiendobaihoc',
    );
  const dataColumn = progressBefore.columns.indexOf('duLieuPhien');
  assert.deepEqual(
    progressAfter.rows.map((row) => row.filter((_, i) => i !== dataColumn)),
    progressBefore.rows.map((row) => row.filter((_, i) => i !== dataColumn)),
  );
  for (const item of converted.changes) {
    assert.deepEqual(
      mapProgressIdentity(item.after, item.identity, true),
      mapProgressIdentity(item.before, item.identity, true),
    );
    assert.equal(item.after.revision, item.before.revision);
    assert.equal(item.after.completed, item.before.completed);
  }
  assert.equal((await backfillContent(target)).changed, 0);
  assert.equal(
    (
      await applyApprovedContentBackfill(target.connection, {
        approved: true,
        backupFile: approvedBackup,
      })
    ).changed,
    0,
  );
  pass(
    'B2-identity',
    '013 preserves every existing PK/FK; scoped aliases are unique/reversible, including original content: PKs',
  );
  pass(
    'B2-json',
    'Every progress identity field maps reversibly; answers, attempts, queue, flags, revision and all non-progress tables/history remain unchanged; repeat backfill is a no-op',
  );
  pass(
    'B2-access',
    'Exactly four missing versions become drafts with no publication; old versions/journeys/content stay intact',
  );
  ctx = await testContext(target, { dist, canonical: true });
  for (const scenario of scenarios) {
    const cookie = await ctx.cookie(scenario.userId);
    const lesson = ok(
      await ctx.call(
        '/api/learning/lessons/' + scenario.lessonId,
        undefined,
        cookie,
      ),
    );
    const state = ok(
      await ctx.call(
        '/api/learning/lessons/' + scenario.lessonId + '/open',
        {},
        cookie,
      ),
    );
    assert.deepEqual(
      mapProgressIdentity(state, lesson.identity, true),
      scenario.state,
    );
    const otherCookie = await ctx.cookie(scenario.userId);
    assert.deepEqual(
      ok(
        await ctx.call(
          '/api/learning/lessons/' + encodeURIComponent(lesson.id) + '/open',
          {},
          otherCookie,
        ),
      ),
      state,
    );
    report.cases.push({
      mode: scenario.mode,
      semanticStatePreserved: true,
      reloadAndOtherDevice: true,
    });
  }
  pass(
    'B2-unfinished',
    'Reading, wrong-awaiting-continue, deferred retry, correct-before-continue and completed states resume identically after reload and another session',
  );
  const adminCookie = await ctx.cookie(meta.users.admin.id),
    learnerCookie = await ctx.cookie(meta.users.draft.id);
  const catalogue = ok(
    await ctx.call('/api/learning/catalog', undefined, learnerCookie),
  );
  assert.ok(
    catalogue.courses.every(
      (c) =>
        c.id === c.legacyId ||
        c.id.startsWith('content:') ||
        c.id.startsWith('practice-'),
    ),
  );
  const course = catalogue.courses.find((c) => c.units.length > 0);
  const lessons = course.units.flatMap((u) => u.lessons);
  assert.equal(lessons[0].access, 'available');
  assert.equal(lessons[1].access, 'locked');
  ok(
    await ctx.call(
      '/api/learning/lessons/' + encodeURIComponent(lessons[1].id),
      undefined,
      learnerCookie,
    ),
    403,
  );
  const staffCatalogue = ok(
    await ctx.call('/api/learning/catalog', undefined, adminCookie),
  );
  assert.ok(
    staffCatalogue.courses
      .flatMap((c) => c.units)
      .flatMap((u) => u.lessons)
      .every((l) => l.access !== 'locked' || l.status === 'new'),
  );
  for (const c of catalogue.courses.filter((c) => c.units.length === 0))
    assert.equal(c.availability, 'coming-soon');
  const unit = staffCatalogue.courses
    .flatMap((c) => c.units)
    .find((u) => u.writingTask);
  assert.ok(unit);
  ok(
    await ctx.call(
      '/api/learning/writing-tasks/' + encodeURIComponent(unit.writingTask.id),
      undefined,
      adminCookie,
    ),
  );
  ok(
    await ctx.call(
      '/api/learning/writing-tasks/' + encodeURIComponent(unit.writingTask.id),
      undefined,
      learnerCookie,
    ),
    403,
  );
  const lesson = ok(
    await ctx.call(
      '/api/learning/lessons/' + meta.studyLessonId,
      undefined,
      adminCookie,
    ),
  );
  assert.equal(lesson.id, lesson.identity.lesson.id);
  assert.ok(
    lesson.activities.every(
      (a) => !Object.hasOwn(a, 'answer') && !Object.hasOwn(a, 'accepted'),
    ),
  );
  const oldLesson = ok(
    await legacy(
      ctx,
      '/api/learning/lessons/' + meta.studyLessonId,
      undefined,
      adminCookie,
    ),
  );
  assert.equal(oldLesson.id, meta.studyLessonId);
  assert.deepEqual(
    oldLesson.activities.map((a) => a.id),
    lesson.identity.activities.map((a) => a.legacyId),
  );
  report.frontendSamples = {
    syntheticOnly: true,
    cases: [
      { kind: 'lesson', data: lesson },
      { kind: 'lesson', data: oldLesson },
      { kind: 'catalog', data: catalogue },
    ],
  };
  ok(
    await ctx.call(
      '/api/learning/lessons/' +
        encodeURIComponent(lesson.id) +
        '?space=practice',
      undefined,
      adminCookie,
    ),
    404,
  );
  ok(
    await ctx.call('/api/learning/lessons/missing', undefined, adminCookie),
    404,
  );
  pass(
    'B2-urls',
    'Old lesson URLs and PK URLs resolve the same version; legacy clients keep the old response domain, wrong-space and unknown IDs do not select another lesson',
  );
  pass(
    'B2-access',
    'Learner sequential gates and staff lesson/writing access are unchanged; coming-soon courses remain unavailable and answers stay private',
  );
  const scenario = scenarios.find((x) => x.mode === 'reading'),
    cookie = await ctx.cookie(scenario.userId);
  const activeLesson = ok(
    await ctx.call(
      '/api/learning/lessons/' + scenario.lessonId,
      undefined,
      cookie,
    ),
  );
  const openPath = '/api/learning/lessons/' + scenario.lessonId + '/open',
    savePath = '/api/learning/lessons/' + scenario.lessonId + '/progress';
  let state = ok(await ctx.call(openPath, {}, cookie));
  const input = {
    revision: state.revision,
    requestId: randomUUID(),
    activityId: state.currentActivityId,
    action: 'visit',
  };
  const oldActivity = activeLesson.identity.activities.find(
    (a) => a.id === input.activityId,
  ).legacyId;
  const first = ok(
    await legacy(ctx, savePath, { ...input, activityId: oldActivity }, cookie),
  );
  const retry = ok(
    await ctx.call(
      '/api/learning/lessons/' +
        encodeURIComponent(activeLesson.id) +
        '/progress',
      input,
      cookie,
    ),
  );
  assert.deepEqual(
    mapProgressIdentity(retry, activeLesson.identity, true),
    first,
  );
  const [[one]] = await target.connection.execute(
    'SELECT COUNT(*) AS n FROM LanTraLoiHoatDong WHERE khoaLanGui=?',
    [input.requestId],
  );
  assert.equal(one.n, 1);
  const nextInput = {
    ...input,
    revision: retry.revision,
    requestId: randomUUID(),
  };
  const race = await Promise.all([
    ctx.call(savePath, nextInput, cookie),
    ctx.call(savePath, { ...nextInput, requestId: randomUUID() }, cookie),
  ]);
  assert.deepEqual(race.map((r) => r.status).sort(), [200, 409]);
  const stale = race.find((r) => r.status === 409);
  assert.equal(stale.data.code, 'STALE_PROGRESS');
  // Abort a real HTTP response AFTER its DB commit; replay old/new IDs with the
  // same request key must not record another event or increment revision twice.
  state = ok(await ctx.call(openPath, {}, cookie));
  const lost = { ...input, revision: state.revision, requestId: randomUUID() };
  const transaction = ctx.database.transaction.bind(ctx.database);
  let entered, release;
  const committed = new Promise((r) => (entered = r)),
    wait = new Promise((r) => (release = r));
  ctx.database.transaction = async (work) => {
    const value = await transaction(work);
    entered();
    await wait;
    return value;
  };
  const abort = new AbortController();
  const pending = ctx
    .call(savePath, lost, cookie, { signal: abort.signal })
    .catch((e) => e);
  await committed;
  abort.abort();
  release();
  await pending;
  ctx.database.transaction = transaction;
  const afterLost = ok(
    await legacy(ctx, savePath, { ...lost, activityId: oldActivity }, cookie),
  );
  assert.equal(afterLost.revision, state.revision + 1);
  const [[lostCount]] = await target.connection.execute(
    'SELECT COUNT(*) AS n FROM LanTraLoiHoatDong WHERE khoaLanGui=?',
    [lost.requestId],
  );
  assert.equal(lostCount.n, 1);
  pass(
    'B2-pending',
    'Old/new activity IDs with the same requestId replay once, including actual aborted HTTP after commit; concurrent stale revision returns 409',
  );
  pass(
    'B2-multiple-tabs',
    'Independent sessions resume the same server state; competing tab writes cannot overwrite a newer revision',
  );
  await assert.rejects(
    () =>
      applyApprovedContentBackfill(target.connection, {
        approved: true,
        backupFile: approvedBackup,
      }),
    /PROGRESS_CHANGED_SINCE_BACKUP/,
  );
  const clean = await capture(target.connection);
  const firstProgress = converted.changes[0];
  await target.connection.execute(
    'UPDATE TienDoBaiHoc SET duLieuPhien=? WHERE maTienDoBaiHoc=?',
    [
      JSON.stringify({ ...firstProgress.after, currentActivityId: 'unmapped' }),
      firstProgress.id,
    ],
  );
  const damaged = await capture(target.connection);
  await assert.rejects(
    () => backfillContent(target),
    (e) => e.message === 'B2_BACKFILL_MAPPING_FAILED' && e.failures.length > 0,
  );
  equalExcept(damaged, await capture(target.connection), []);
  const restoreRow = clean.tables.find(
    (t) => t.name.toLowerCase() === 'tiendobaihoc',
  );
  const index = restoreRow.columns.indexOf('maTienDoBaiHoc'),
    jsonIndex = restoreRow.columns.indexOf('duLieuPhien');
  const savedRow = restoreRow.rows.find((r) => r[index] === firstProgress.id);
  await target.connection.execute(
    'UPDATE TienDoBaiHoc SET duLieuPhien=? WHERE maTienDoBaiHoc=?',
    [savedRow[jsonIndex], firstProgress.id],
  );
  pass(
    'B2-json',
    'Unmapped progress fails the entire conversion before writes; original bad record and other records remain untouched',
  );
  // Exercise the full PK VARCHAR domain over real encoded HTTP paths and DTOs.
  const longScenario = scenarios.find((x) => x.mode === 'completed'),
    longCookie = await ctx.cookie(longScenario.userId);
  const longId = 'content:' + 'x'.repeat(180) + '/%?';
  assert.equal(longId.length, 191);
  const longActivity = 'activity:' + 'y'.repeat(179) + '/%?';
  assert.equal(longActivity.length, 191);
  const [[unitRow]] = await target.connection.execute(
    'SELECT hocPhanId FROM BaiHoc WHERE maCongKhai=?',
    [scenario.lessonId],
  );
  await target.connection.execute(
    "INSERT INTO BaiHoc (maBaiHoc,hocPhanId,maCongKhai,duongDan,soBaiHoc,tieuDe,thoiLuongDuKienPhut,phienBanNoiDung,trangThai,thuTu) VALUES (?,?,?,?,'1.99','B2 long identifier',1,'test-long','SanSang',99)",
    [longId, unitRow.hocPhanId, longId, longId],
  );
  await target.connection.execute(
    "INSERT INTO HoatDongBaiHoc (maHoatDong,baiHocId,maCongKhai,loaiHoatDong,tieuDe,huongDan,noiDungCongKhai,thuTu) VALUES (?,?,?,'DienChoTrong','Long ID','Fill',?,1)",
    [
      longActivity,
      longId,
      longActivity,
      JSON.stringify({
        id: 'ignored-stale-json-id',
        kind: 'fill',
        prompt: 'Enter x',
      }),
    ],
  );
  await target.connection.execute(
    'INSERT INTO ChinhSachChamDiemHoatDong (hoatDongId,dapAn,soLanThuToiDa) VALUES (?,?,0)',
    [longActivity, JSON.stringify({ accepted: ['x'] })],
  );
  const domainLesson = ok(
    await ctx.call(
      '/api/learning/lessons/' + encodeURIComponent(longId),
      undefined,
      longCookie,
    ),
  );
  assert.equal(domainLesson.activities[0].id, longActivity);
  await target.connection.execute(
    'UPDATE BaiHoc SET duongDan=? WHERE maBaiHoc=?',
    ['legacy-path-only', longId],
  );
  assert.equal(
    ok(
      await ctx.call(
        '/api/learning/lessons/legacy-path-only',
        undefined,
        longCookie,
      ),
    ).id,
    longId,
  );
  const domainState = ok(
    await ctx.call(
      '/api/learning/lessons/' + encodeURIComponent(longId) + '/open',
      {},
      longCookie,
    ),
  );
  const domainSaved = ok(
    await ctx.call(
      '/api/learning/lessons/' + encodeURIComponent(longId) + '/progress',
      {
        revision: domainState.revision,
        requestId: randomUUID(),
        action: 'answer',
        activityId: longActivity,
        value: 'x',
      },
      longCookie,
    ),
  );
  assert.equal(domainSaved.answers[longActivity].correct, true);
  pass(
    'B2-id-domain',
    'Encoded 191-character lesson/activity PKs containing colon/slash/percent/question mark round-trip HTTP, validation, SQL and grading; stale JSON id is never exposed',
  );
  // Alias ambiguity must fail instead of preferring an arbitrary PK/alias.
  const [[aliasRow]] = await target.connection.execute(
    'SELECT maCongKhai FROM BaiHoc WHERE maBaiHoc=?',
    [longId],
  );
  await target.connection.execute(
    'UPDATE BaiHoc SET maCongKhai=? WHERE maBaiHoc=?',
    [activeLesson.id, longId],
  );
  ok(
    await ctx.call(
      '/api/learning/lessons/' + encodeURIComponent(activeLesson.id),
      undefined,
      adminCookie,
    ),
    409,
  );
  await target.connection.execute(
    'UPDATE BaiHoc SET maCongKhai=? WHERE maBaiHoc=?',
    [aliasRow.maCongKhai, longId],
  );
  pass(
    'B2-identity',
    'A PK colliding with another lesson alias is rejected as ambiguous rather than selecting content',
  );
  const newWorkspace = ok(
    await ctx.call(
      '/api/writing/tasks/' + encodeURIComponent(unit.writingTask.id) + '/open',
      {},
      adminCookie,
    ),
  );
  assert.equal(newWorkspace.task.id, unit.writingTask.id);
  const [[snapshotBefore]] = await target.connection.execute(
    'SELECT CAST(anhChupDeBai AS CHAR) AS value FROM HoSoBaiViet WHERE maHoSoBaiViet=?',
    [newWorkspace.id],
  );
  const legacyTaskId = randomUUID();
  const legacyWorkspaceId = randomUUID();
  await target.connection.execute(
    `INSERT INTO DeBaiViet (maDeBai,khoaHocId,maCongKhai,tieuDe,deBai,thoiDiemCapNhat)
     SELECT ?,khoaHocId,?,tieuDe,deBai,NOW(3) FROM DeBaiViet WHERE maDeBai=?`,
    [legacyTaskId, legacyTaskId, unit.writingTask.id],
  );
  await target.connection.execute(
    `INSERT INTO HoSoBaiViet (maHoSoBaiViet,nguoiHocId,deBaiId,anhChupDeBai,thoiDiemCapNhat)
     SELECT ?,nguoiHocId,?,anhChupDeBai,NOW(3) FROM HoSoBaiViet WHERE maHoSoBaiViet=?`,
    [legacyWorkspaceId, legacyTaskId, newWorkspace.id],
  );
  const legacyTaskPath = '/api/writing/tasks/' + legacyTaskId + '/open';
  assert.equal(ok(await ctx.call(legacyTaskPath, {}, adminCookie)).id, legacyWorkspaceId);
  assert.equal((await ctx.call(legacyTaskPath + '?space=practice', {}, adminCookie)).status, 404);
  // Plain B1 cannot read canonical JSON safely; prove the failure without saving
  // through it, then test the separate compatible B1 build against that same DB.
  await ctx.close();
  ctx = null;
  const wrongScenario = scenarios.find((x) => x.mode === 'wrong-awaiting');
  ctx = await testContext(target, {
    dist: new URL(rollbackBuild.unpatchedDist),
  });
  const oldCookie = await ctx.cookie(wrongScenario.userId);
  const rawOld = ok(
    await ctx.call(
      '/api/learning/lessons/' + wrongScenario.lessonId + '/open',
      {},
      oldCookie,
    ),
  );
  assert.notDeepEqual(rawOld, wrongScenario.state);
  report.unpatchedB1Compatible = false;
  await ctx.close();
  ctx = null;
  const rollbackDist = new URL(rollbackBuild.dist);
  report.rollbackBuild = rollbackBuild;
  ctx = await testContext(target, { dist: rollbackDist, canonical: true });
  const compatibleCookie = await ctx.cookie(wrongScenario.userId);
  const compatLesson = ok(
    await ctx.call(
      '/api/learning/lessons/' + encodeURIComponent(activeLesson.id),
      undefined,
      compatibleCookie,
    ),
  );
  assert.equal(compatLesson.identity.format, 'legacy');
  const compatible = ok(
    await ctx.call(
      '/api/learning/lessons/' + encodeURIComponent(activeLesson.id) + '/open',
      {},
      compatibleCookie,
    ),
  );
  assert.deepEqual(compatible, wrongScenario.state);
  report.frontendSamples.cases.push(
    { kind: 'lesson', data: compatLesson },
    { kind: 'open', data: compatible },
    {
      kind: 'catalog',
      data: ok(
        await ctx.call('/api/learning/catalog', undefined, compatibleCookie),
      ),
    },
  );
  const replayCookie = await ctx.cookie(scenario.userId);
  const replayOld = ok(
    await ctx.call(
      '/api/learning/lessons/' +
        encodeURIComponent(activeLesson.id) +
        '/progress',
      lost,
      replayCookie,
    ),
  );
  assert.equal(replayOld.revision, state.revision + 1);
  const nextRollback = {
    revision: replayOld.revision,
    requestId: randomUUID(),
    activityId: input.activityId,
    action: 'visit',
  };
  const rollbackWrite = ok(
    await ctx.call(
      '/api/learning/lessons/' +
        encodeURIComponent(activeLesson.id) +
        '/progress',
      nextRollback,
      replayCookie,
    ),
  );
  assert.equal(rollbackWrite.revision, replayOld.revision + 1);
  const rollbackAdmin = await ctx.cookie(meta.users.admin.id);
  const rollbackAccount = {
    displayName: 'Rollback compatibility learner',
    email: 'b2-rollback-auth@example.test',
    password: 'Synthetic rollback password!',
    survey: {
      purpose: null,
      confidence: null,
      studyTime: null,
      topics: ['HocTap'],
    },
  };
  ok(await ctx.call('/api/auth/register', rollbackAccount), 201);
  const rollbackMail = ctx.mail.sent[0];
  ok(
    await ctx.call('/api/auth/verify-email', {
      id: rollbackMail.id,
      token: rollbackMail.token,
    }),
  );
  const rollbackLogin = await ctx.call('/api/auth/login', {
    email: rollbackAccount.email,
    password: rollbackAccount.password,
  });
  ok(rollbackLogin);
  ok(await ctx.call('/api/auth/me', undefined, rollbackLogin.cookie));
  const rollbackRolePath =
    '/api/administration/accounts/' +
    rollbackLogin.data.user.id +
    '/role-assignments';
  const rollbackGrant = ok(
    await ctx.call(
      rollbackRolePath,
      { roleName: 'GiaoVien', reason: 'Synthetic rollback role compatibility' },
      rollbackAdmin,
    ),
  );
  ok(
    await ctx.call(
      rollbackRolePath + '/' + rollbackGrant.assignmentId + '/end',
      { reason: 'Synthetic rollback role end' },
      rollbackAdmin,
    ),
  );
  ok(await ctx.call('/api/auth/logout', {}, rollbackLogin.cookie), 204);
  assert.equal(
    (await ctx.call('/api/auth/session', undefined, rollbackLogin.cookie)).data
      .status,
    'anonymous',
  );
  report.rollbackB1AccountAndRoleSmokePassed = true;
  ok(
    await ctx.call(
      '/api/learning/writing-tasks/' + encodeURIComponent(unit.writingTask.id),
      undefined,
      rollbackAdmin,
    ),
  );
  const rollbackLongCookie = await ctx.cookie(longScenario.userId);
  const rollbackLongState = ok(
    await ctx.call(
      '/api/learning/lessons/' + encodeURIComponent(longId) + '/open',
      {},
      rollbackLongCookie,
    ),
  );
  ok(
    await ctx.call(
      '/api/learning/lessons/' + encodeURIComponent(longId) + '/progress',
      {
        revision: rollbackLongState.revision,
        requestId: randomUUID(),
        action: 'continue',
        activityId: longActivity,
      },
      rollbackLongCookie,
    ),
  );
  const oldWorkspace = ok(
    await ctx.call(
      '/api/writing/tasks/' + encodeURIComponent(unit.writingTask.id) + '/open',
      {},
      rollbackAdmin,
    ),
  );
  assert.equal(ok(await ctx.call(legacyTaskPath, {}, rollbackAdmin)).id, legacyWorkspaceId);
  assert.equal(oldWorkspace.id, newWorkspace.id);
  const [[taskAlias]] = await target.connection.execute(
    'SELECT maCongKhai AS id FROM DeBaiViet WHERE maDeBai=?',
    [unit.writingTask.id],
  );
  assert.equal(oldWorkspace.task.id, taskAlias.id);
  const [[snapshotAfter]] = await target.connection.execute(
    'SELECT CAST(anhChupDeBai AS CHAR) AS value FROM HoSoBaiViet WHERE maHoSoBaiViet=?',
    [newWorkspace.id],
  );
  assert.equal(snapshotAfter.value, snapshotBefore.value);
  report.writingSnapshotPreservedAcrossRollback = true;
  await ctx.close();
  ctx = null;
  ctx = await testContext(target, { dist, canonical: true });
  const newCookie = await ctx.cookie(scenario.userId);
  const forwardAgain = ok(
    await ctx.call(
      '/api/learning/lessons/' + encodeURIComponent(activeLesson.id) + '/open',
      {},
      newCookie,
    ),
  );
  assert.deepEqual(
    mapProgressIdentity(forwardAgain, activeLesson.identity, true),
    rollbackWrite,
  );
  report.frontendSamples.cases.push(
    { kind: 'open', data: forwardAgain },
    { kind: 'open', data: rollbackWrite },
  );
  report.rollbackCompatible = true;
  pass(
    'B2-pending',
    'Verified independent B1 compatibility patch: canonical progress read/write, PK/legacy URL handling, pending request replay, writing task and return to B2 all preserve the same state',
  );
  // Publication must not move any enrolled learner to the newly cloned version.
  const journeysBefore = (await capture(target.connection)).tables.filter((t) =>
    ['hanhtrinhhoctap', 'tiendobaihoc'].includes(t.name.toLowerCase()),
  );
  const { cloneCourse } = await import(
    new URL('authoring/publication.js', dist)
  );
  await target.connection.beginTransaction();
  let publication;
  try {
    publication = await cloneCourse(target.connection, unitRow.hocPhanId);
    await target.connection.commit();
  } catch (e) {
    await target.connection.rollback();
    throw e;
  }
  const journeysAfter = (await capture(target.connection)).tables.filter((t) =>
    ['hanhtrinhhoctap', 'tiendobaihoc'].includes(t.name.toLowerCase()),
  );
  assert.deepEqual(journeysAfter, journeysBefore);
  const pinned = ok(
    await ctx.call('/api/learning/catalog', undefined, newCookie),
  );
  assert.ok(
    pinned.courses
      .flatMap((c) => c.units)
      .flatMap((u) => u.lessons)
      .some((l) => l.id === activeLesson.id),
  );
  assert.notEqual(
    publication.versionId,
    fixture012.tables.find((t) => t.name.toLowerCase() === 'phienbankhoahoc')
      .rows[0][0],
  );
  pass(
    'B2-access',
    'Actual course publication clones immutable content and leaves every existing journey/progress on its original version',
  );
  assert.equal(await assertForeignKeys(target.connection), 86);
  report.upgradeChecksPassed = true;
  await cleanup();
  // Truly empty install: run the same migration chain and production import.
  // functions, then verify draft cardinality, canonical API and B1 registration.
  await make();
  await allowCreatedTables(target, [
    ...migrations.flatMap((m) =>
      [...m.sql.matchAll(/CREATE TABLE `([^`]+)`/g)].map((x) => x[1]),
    ),
    '_SyntaqmaMigration',
  ]);
  await runMigrations(target.connection);
  await seedAccess(target.connection);
  await seedCourses(target.connection);
  await importUnit(target.connection, await readUnitPackage());
  const fresh = await capture(target.connection);
  assert.equal(fresh.schemaHash, report.targetSchemaHash);
  const [[missing]] = await target.connection.query(
    'SELECT COUNT(*) AS n FROM KhoaHoc k WHERE NOT EXISTS(SELECT 1 FROM PhienBanKhoaHoc p WHERE p.khoaHocId=k.maKhoaHoc)',
  );
  assert.equal(missing.n, 0);
  assert.equal((await backfillContent(target)).rows, 0);
  ctx = await testContext(target, { dist, canonical: true });
  const account = {
    displayName: 'B2 fresh learner',
    email: 'fresh-b2@example.test',
    password: 'Synthetic test password!',
    survey: {
      purpose: null,
      confidence: null,
      studyTime: null,
      topics: ['HocTap'],
    },
  };
  ok(await ctx.call('/api/auth/register', account), 201);
  const link = ctx.mail.sent[0];
  ok(
    await ctx.call('/api/auth/verify-email', {
      id: link.id,
      token: link.token,
    }),
  );
  const login = await ctx.call('/api/auth/login', {
    email: account.email,
    password: account.password,
  });
  ok(login);
  const freshCookie = login.cookie;
  const freshCatalogue = ok(
    await ctx.call('/api/learning/catalog', undefined, freshCookie),
  );
  const firstLesson = freshCatalogue.courses
    .flatMap((c) => c.units)
    .flatMap((u) => u.lessons)
    .find((l) => l.access === 'available');
  assert.ok(firstLesson);
  const freshLesson = ok(
    await ctx.call(
      '/api/learning/lessons/' + encodeURIComponent(firstLesson.id),
      undefined,
      freshCookie,
    ),
  );
  const freshProgress = ok(
    await ctx.call(
      '/api/learning/lessons/' + encodeURIComponent(firstLesson.id) + '/open',
      {},
      freshCookie,
    ),
  );
  assert.ok(
    freshLesson.activities.some(
      (a) => a.id === freshProgress.currentActivityId,
    ),
  );
  ok(await ctx.call('/api/auth/logout', {}, freshCookie), 204);
  assert.equal(
    (await ctx.call('/api/auth/session', undefined, freshCookie)).data.status,
    'anonymous',
  );
  report.freshChecksPassed = true;
  pass(
    'B2-access',
    'Fresh 001-014 install matches upgraded schema; seeding/import preserve draft/publication rules and B1 registration/verification/login/logout',
  );
  await writeFile(
    new URL('./schema-baseline.json', import.meta.url),
    JSON.stringify(
      {
        migrations: migrations.map(({ name, checksum }) => ({
          name,
          checksum,
        })),
        schemaHash: report.targetSchemaHash,
      },
      null,
      2,
    ) + '\n',
  );
  const child = execFileSync(
    process.execPath,
    [fileURLToPath(new URL('./cdm-b2-preflight.mjs', import.meta.url))],
    {
      cwd: fileURLToPath(new URL('../', import.meta.url)),
      env: { ...process.env, DATABASE_URL: target.url.toString() },
      encoding: 'utf8',
    },
  );
  report.targetPreflight = JSON.parse(child.trim());
  assert.equal(report.targetPreflight.postApplyChecksPass, true);
  await cleanup();
  report.passed = true;
} catch (e) {
  report.passed = false;
  report.failure = {
    name: e.name,
    code: e.code,
    message: e.code?.startsWith('ER_')
      ? 'MySQL test failed: ' + e.code
      : e.message,
    stack: e.code?.startsWith('ER_') ? undefined : e.stack,
  };
  process.exitCode = 1;
} finally {
  await cleanup();
  if (appConnection) {
    const end = await capture(appConnection);
    report.applicationAfter = dataSummary(end);
    report.applicationObservedChanges = report.applicationAfter
      .filter(
        (x, i) =>
          JSON.stringify(x) !== JSON.stringify(report.applicationBefore[i]),
      )
      .map((x) => x.name);
    report.applicationHistory = (
      await migrationStatus(appConnection)
    ).history.map((m) => m.name);
    await appConnection.end();
  }
  await writeFile(
    new URL('result.json', reportDir),
    JSON.stringify(report, null, 2),
  );
  console.log(
    JSON.stringify({
      passed: report.passed,
      checks: report.checks.length,
      report: new URL('result.json', reportDir).pathname,
      failure: report.failure,
    }),
  );
}
async function rehearse012(t, migrations) {
  const c = t.connection;
  const m = migrations[11];
  const { applySql } = await import('./schema.mjs');
  await c.execute(
    'INSERT INTO `_SyntaqmaMigration` (name,checksum) VALUES (?,?)',
    [m.name, m.checksum],
  );
  await applySql(c, m.sql);
  await c.execute(
    'UPDATE `_SyntaqmaMigration` SET appliedAt=NOW(3) WHERE name=?',
    [m.name],
  );
}
