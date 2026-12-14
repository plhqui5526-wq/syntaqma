import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { readingDisclosure } from '../dist/learning/activity-presentation.js';

export async function checkLearningHearts({
  connection, call, user, startApp, check, studyLesson, writer, writingId,
}) {
  // The caller has already acquired the isolated test-database lock and loaded 001–015.
  await connection.query(await readFile(new URL('./hearts-test-schema.sql', import.meta.url), 'utf8'));
  const practiceId = 'hearts-practice-qa';
  const readingId = 'hearts-practice-read';
  const fillId = 'hearts-practice-fill';
  await connection.execute(
    "UPDATE NguLieuHocPhan SET tieuDe='Hearts QA',cacCau=? WHERE hocPhanId='practice-writing-1-unit-1'",
    [JSON.stringify([{ number: 1, text: 'I am ready.' }])],
  );
  const practiceFill = { id: fillId, kind: 'fill', prompt: 'I ___ ready.', answer: { accepted: ['am'] } };
  await connection.execute(
    'INSERT INTO BaiHoc (maBaiHoc,hocPhanId,maCongKhai,duongDan,soBaiHoc,tieuDe,thoiLuongDuKienPhut,phienBanNoiDung,trangThai,thuTu) ' +
    "VALUES (?,'practice-writing-1-unit-1',?,?,'1.1','Hearts QA',3,'hearts-qa','SanSang',1)",
    [practiceId, practiceId, practiceId],
  );
  await connection.execute(
    'INSERT INTO HoatDongBaiHoc (maHoatDong,baiHocId,maCongKhai,loaiHoatDong,tieuDe,huongDan,noiDungCongKhai,thuTu) VALUES (?, ?, ?, ?, ?, ?, ?, 1), (?, ?, ?, ?, ?, ?, ?, 2)',
    [
      readingId, practiceId, readingId, 'Doc', 'Read', '',
      JSON.stringify({
        kind: 'reading', markupVersion: 1,
        paragraphs: ['First page.\n---\n[Card]\n---\n{circle:A}', 'Second page.\n---\nLast block.'],
      }),
      fillId, practiceId, fillId, 'DienChoTrong', 'Fill', practiceFill.prompt,
      JSON.stringify({ kind: practiceFill.kind, prompt: practiceFill.prompt }),
    ],
  );
  await connection.execute(
    'INSERT INTO ChinhSachChamDiemHoatDong (hoatDongId,dapAn) VALUES (?, ?)',
    [fillId, JSON.stringify(practiceFill.answer)],
  );
  const study = { path: '/lessons/' + studyLesson.id, query: '', activities: studyLesson.activities };
  const practice = { path: '/lessons/' + practiceId, query: '?space=practice', activities: [practiceFill] };
  const getProgress = (space, person) => call(space.path + '/open' + space.query, {}, person.cookie);
  const post = (space, person, body) => call(space.path + '/progress' + space.query, body, person.cookie);
  const balance = async (person) => {
    const { status, data } = await call('/hearts', undefined, person.cookie);
    assert.equal(status, 200);
    return data.hearts;
  };
  function body(state, action, extra = {}) {
    return { action, activityId: state.currentActivityId, revision: state.revision, requestId: randomUUID(), ...extra };
  }
  async function advanceToQuestion(space, person) {
    const opened = await getProgress(space, person);
    assert.equal(opened.status, 200, JSON.stringify(opened.data));
    let state = opened.data;
    const { status, data: lesson } = await call(space.path + space.query, undefined, person.cookie);
    assert.equal(status, 200, JSON.stringify(lesson));
    let steps = 0;
    while (true) {
      const activity = lesson.activities.find((a) => a.id === state.currentActivityId);
      if (!state.awaitingContinue && activity.kind !== 'reading') return state;
      assert.ok(++steps < 40);
      const part = state.readingPositions[activity.id] ?? 0;
      let next = body(state, 'continue');
      if (!state.awaitingContinue && activity.kind === 'reading') {
        const disclosure = readingDisclosure(activity.pages[part], activity.markupVersion, state.readingReveals?.[activity.id]?.[part]);
        if (disclosure.next !== null) next = body(state, 'reading-reveal');
        else if (part < activity.pages.length - 1) next = body(state, 'reading-part', { readingPart: part + 1 });
      }
      const response = await post(space, person, next);
      assert.equal(response.status, 200, JSON.stringify(response.data));
      state = response.data;
    }
  }
  function wrong(space, state) {
    const activity = space.activities.find((a) => a.id === state.currentActivityId);
    const { accepted } = activity.answer;
    const value = activity.kind === 'choice'
      ? activity.options.find(({ id }) => !accepted.includes(id)).id
      : activity.kind === 'order' ? [...accepted].reverse() : 'Deliberately wrong.';
    return body(state, 'answer', { value });
  }

  process.env.LEARNING_HEARTS_ENABLED = 'true';
  await startApp();

  const perfect = await user();
  assert.equal((await call('/hearts', undefined, '')).status, 401);
  assert.equal((await balance(perfect)).remaining, 5);
  let ready = await advanceToQuestion(practice, perfect);
  assert.equal(ready.hearts.remaining, 5);
  const correct = await post(practice, perfect, body(ready, 'answer', { value: 'am' }));
  assert.equal(correct.status, 200);
  assert.equal(correct.data.answers[fillId].correct, true);
  assert.equal(correct.data.hearts.remaining, 5);
  assert.equal(correct.data.hearts.nextRecoveryAt, null);
  assert.equal((await connection.execute('SELECT soHeart FROM TrangThaiTraiTim WHERE taiKhoanId=?', [perfect.id]))[0].length, 0);
  check('Hearts starts full, is private to the session, and reading/correct answers create no balance row');

  const learner = await user();
  const [studyReady, practiceReady] = await Promise.all([
    advanceToQuestion(study, learner), advanceToQuestion(practice, learner),
  ]);
  const studyFirst = wrong(study, studyReady);
  const practiceFirst = wrong(practice, practiceReady);
  const [studyResult, practiceResult, duplicate] = await Promise.all([
    post(study, learner, studyFirst), post(practice, learner, practiceFirst), post(study, learner, studyFirst),
  ]);
  for (const [response, input] of [[studyResult, studyFirst], [practiceResult, practiceFirst], [duplicate, studyFirst]]) {
    assert.equal(response.status, 200, JSON.stringify(response.data));
    assert.equal(response.data.answers[input.activityId].attempts, 1);
    assert.equal(response.data.answers[input.activityId].correct, false);
  }
  const firstBalance = await balance(learner);
  assert.equal(firstBalance.remaining, 3);
  assert.equal(studyResult.data.hearts.nextRecoveryAt, firstBalance.nextRecoveryAt);
  assert.equal(practiceResult.data.hearts.nextRecoveryAt, firstBalance.nextRecoveryAt);
  assert.equal((await balance(perfect)).remaining, 5);
  check('concurrent first wrongs across Study and Practice share one row and recovery time; duplicate request is free');

  const routes = [study, practice];
  const available = await Promise.all(routes.map((space) => advanceToQuestion(space, learner)));
  const retryable = routes.map((space, index) => wrong(space, available[index]));
  await assert.rejects(connection.execute('UPDATE TrangThaiTraiTim SET soHeart=6 WHERE taiKhoanId=?', [learner.id]));
  await assert.rejects(connection.execute('UPDATE TrangThaiTraiTim SET hoiTiepLuc=NULL WHERE taiKhoanId=?', [learner.id]));
  await connection.execute('UPDATE TrangThaiTraiTim SET soHeart=1 WHERE taiKhoanId=?', [learner.id]);
  const last = await Promise.all(routes.map((space, index) => post(space, learner, retryable[index])));
  assert.deepEqual(last.map((x) => x.status).sort(), [200, 409], JSON.stringify(last));
  const winner = last.findIndex((x) => x.status === 200);
  const loser = 1 - winner;
  const rejected = last[loser].data;
  assert.equal(rejected.code, 'HEARTS_EMPTY');
  assert.equal(rejected.details.remaining, 0);
  assert.equal(rejected.details.nextRecoveryAt, firstBalance.nextRecoveryAt);
  assert.equal(last[winner].data.hearts.remaining, 0);
  assert.equal(last[winner].data.awaitingContinue, true);
  assert.equal(last[winner].data.answers[retryable[winner].activityId].correct, false);
  const repeatedAtZero = await post(routes[winner], learner, retryable[winner]);
  assert.equal(repeatedAtZero.status, 200);
  assert.deepEqual(repeatedAtZero.data.answers, last[winner].data.answers);
  const reopen = (await getProgress(routes[loser], learner)).data;
  assert.equal(reopen.revision, available[loser].revision);
  assert.deepEqual(reopen.answers, available[loser].answers);
  assert.equal(reopen.hearts.remaining, 0);
  check('only one concurrent answer can spend the last heart; zero preserves feedback, replay and blocked progress');

  let practiceNow = (await getProgress(practice, learner)).data;
  if (practiceNow.awaitingContinue) {
    const proceeded = await post(practice, learner, body(practiceNow, 'continue'));
    assert.equal(proceeded.status, 200);
    practiceNow = proceeded.data;
  }
  const review = await post(practice, learner, body(practiceNow, 'visit', { activityId: readingId }));
  assert.equal(review.status, 200);
  const page = await post(practice, learner, body(review.data, 'reading-part', { readingPart: 0 }));
  assert.equal(page.status, 200);
  assert.equal(page.data.hearts.remaining, 0);
  await connection.execute(
    'INSERT INTO TrangThaiTraiTim (taiKhoanId,soHeart,hoiTiepLuc) VALUES (?,0,DATE_ADD(UTC_TIMESTAMP(3),INTERVAL 5 HOUR))',
    [writer.id],
  );
  let reader = (await getProgress(practice, writer)).data;
  assert.equal(reader.hearts.remaining, 0);
  assert.equal(reader.readingReveals, undefined);
  assert.equal((await post(practice, writer, body(reader, 'reading-part', { readingPart: 1 }))).status, 400);
  const firstReveal = body(reader, 'reading-reveal');
  const revealed = await post(practice, writer, firstReveal);
  assert.equal(revealed.status, 200);
  assert.deepEqual(revealed.data.readingReveals, { [readingId]: { 0: 2 } });
  assert.deepEqual((await getProgress(practice, writer)).data.readingReveals, revealed.data.readingReveals);
  assert.equal((await post(practice, writer, firstReveal)).status, 409);
  reader = (await post(practice, writer, body(revealed.data, 'reading-reveal'))).data;
  assert.deepEqual(reader.readingReveals, { [readingId]: { 0: 3 } });
  assert.deepEqual(reader.answers, {});
  const [[readAttempts]] = await connection.execute(
    'SELECT COUNT(*) AS total FROM LanTraLoiHoatDong l JOIN TienDoBaiHoc t ON t.maTienDoBaiHoc=l.tienDoBaiHocId ' +
    'JOIN HanhTrinhHocTap j ON j.maHanhTrinh=t.hanhTrinhId WHERE j.taiKhoanId=? AND t.baiHocId=?',
    [writer.id, practiceId],
  );
  assert.equal(readAttempts.total, 0);
  reader = (await post(practice, writer, body(reader, 'reading-part', { readingPart: 1 }))).data;
  assert.equal((await post(practice, writer, body(reader, 'continue'))).status, 400);
  assert.equal((await post(practice, writer, body(reader, 'read'))).status, 400);
  reader = (await post(practice, writer, body(reader, 'reading-reveal'))).data;
  assert.equal(reader.hearts.remaining, 0);
  assert.deepEqual(reader.completedActivityIds, []);
  reader = (await post(practice, writer, body(reader, 'continue'))).data;
  assert.deepEqual(reader.completedActivityIds, [readingId]);
  assert.equal(reader.currentActivityId, fillId);
  check('markup disclosure resumes per page at zero hearts, records no answer attempts and gates completion');
  assert.equal((await call('/api/writing/tasks/' + writingId + '/open', {}, writer.cookie)).status, 200);
  assert.equal((await balance(writer)).remaining, 0);
  check('previously unlocked theory and the independent writing workspace work at zero');

  await connection.execute(
    'UPDATE TrangThaiTraiTim SET hoiTiepLuc=DATE_SUB(UTC_TIMESTAMP(3),INTERVAL 11 HOUR) WHERE taiKhoanId=?', [learner.id],
  );
  assert.equal((await balance(learner)).remaining, 3);
  await connection.execute(
    'UPDATE TrangThaiTraiTim SET hoiTiepLuc=DATE_SUB(UTC_TIMESTAMP(3),INTERVAL 40 HOUR) WHERE taiKhoanId=?', [learner.id],
  );
  assert.equal((await balance(learner)).remaining, 5);
  assert.equal((await balance(learner)).nextRecoveryAt, null);
  ready = await advanceToQuestion(routes[loser], learner);
  const rollbackRequest = wrong(routes[loser], ready);
  await connection.query(
    "ALTER TABLE LanTraLoiHoatDong ADD CONSTRAINT qa_heart_rollback CHECK (khoaLanGui <> '" + rollbackRequest.requestId + "')",
  );
  try {
    assert.equal((await post(routes[loser], learner, rollbackRequest)).status, 500);
    assert.equal((await balance(learner)).remaining, 5);
    assert.equal((await getProgress(routes[loser], learner)).data.revision, ready.revision);
  } finally {
    await connection.query('ALTER TABLE LanTraLoiHoatDong DROP CHECK qa_heart_rollback');
  }
  const saved = await post(routes[loser], learner, rollbackRequest);
  assert.equal(saved.status, 200);
  assert.equal(saved.data.hearts.remaining, 4);
  assert.equal(saved.data.hearts.nextRecoveryAt - saved.data.hearts.serverNow, 5 * 3600_000);
  check('elapsed recovery saturates at five, rollbacks undo the debit, and the next wrong starts a fresh five-hour clock');
}
