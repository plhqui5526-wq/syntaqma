// Owned empty test database only. Default: all Groq responses are local mocks.
// --live adds exactly one real request with a synthetic submission at the end.
// --live-suite adds three real synthetic cases and human-publication checks.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { mock } from 'node:test';
import { acceptanceContext } from './acceptance-context.mjs';
import { assignSource } from './assignment-fixture.mjs';
import { migrationStatus, runMigrations } from './migrate.mjs';
import { enqueueJob } from '../dist/assignments/job-flow.js';
import { aiPrompt, aiModel } from '../dist/ai-feedback/ai-prompt.js';
import { prompts } from './ai-check.mjs';

let context,
  checks = 0,
  remoteCalls = 0,
  realCalls = 0,
  release;
const pending = [];
const realFetch = globalThis.fetch;
const original = {};
const envNames = [
  'AI_FEEDBACK_ENABLED',
  'AI_FREE_TIER_CONFIRMED',
  'GROQ_API_KEY',
];
const liveSuite = process.argv.includes('--live-suite');
const liveNoRubric = process.argv.includes('--live-no-rubric');
const live = process.argv.includes('--live') || liveSuite || liveNoRubric;
assert.ok(
  process.argv
    .slice(2)
    .every((x) => ['--live', '--live-suite', '--live-no-rubric'].includes(x)),
  'Unknown argument',
);
assert.ok(
  [liveSuite, liveNoRubric, process.argv.includes('--live')].filter(Boolean)
    .length <= 1,
  'Choose one live mode',
);
const realLimit = liveSuite ? 3 : 1;
let liveReport;
let providerObservation;
const reportDirectory = new URL(
  '../../../artifacts/ai-check/',
  import.meta.url,
);
const reportFile = new URL(
  'stage-e-http-' + new Date().toISOString().replaceAll(':', '-') + '.json',
  reportDirectory,
);
async function persistLiveReport() {
  if (!liveReport) return;
  await mkdir(reportDirectory, { recursive: true });
  await writeFile(reportFile, JSON.stringify(liveReport, null, 2) + '\n');
}
let mode = 'normal';
const realNow = Date.now;
let elapsedMinutes = 0;
let testClock = mock.method(Date, 'now', () => realNow() + elapsedMinutes * 60000);
const check = (label) => {
  console.log(`PASS ${++checks}: ${label}`);
  // Independent scenarios share one socket peer. Advance the HTTP guard's
  // minute window between them while quota calculations still use MySQL time.
  elapsedMinutes++;
};
const key = () => randomUUID();
const consent = () => ({ key: key(), allowExternalProcessing: true });
const content =
  'I am a student. I likes music. I live in a small town. I practise English after school. I want to write clearly.';
try {
  context = await acceptanceContext();
  const { c, users: u, call, ok } = context;
  for (const name of envNames) original[name] = process.env[name];
  process.env.AI_FEEDBACK_ENABLED = 'true';
  process.env.AI_FREE_TIER_CONFIRMED = 'true';
  process.env.GROQ_API_KEY = 'synthetic-integration-key';
  assert.equal(aiPrompt, prompts['beginner-v2']);

  // Migration upgrades are exercised by the populated CDM fixture. Keep this
  // suite on the latest schema so it also checks the new source and quota FKs.
  assert.ok((await migrationStatus(c)).history.some((m) => m.name === '011_ai_feedback.sql'));
  assert.equal((await runMigrations(c)).applied, 0);
  check(
    'AI schema is installed and re-running migrations is a no-op',
  );

  const path = '/api/writing/tasks/content:writing-1:docx-v4:unit-1:writing/open';
  let workspace = await ok(u.admin2, path, {});
  workspace = await ok(
    u.admin2,
    `/api/writing/workspaces/${workspace.id}/draft`,
    {
      revision: workspace.revision,
      key: key(),
      content,
      outline: 'private outline not sent to AI',
    },
  );
  workspace = await ok(
    u.admin2,
    `/api/writing/workspaces/${workspace.id}/submissions`,
    { revision: workspace.revision, key: key() },
  );
  const [[base]] = await c.execute(
    'SELECT n.*,h.anhChupDeBai FROM BaiNopViet n JOIN HoSoBaiViet h ON h.maHoSoBaiViet=n.hoSoBaiVietId WHERE h.maHoSoBaiViet=?',
    [workspace.id],
  );
  const snapshot =
    typeof base.anhChupDeBai === 'string'
      ? JSON.parse(base.anhChupDeBai)
      : base.anhChupDeBai;

  async function source({
    text = content,
    rubric = true,
    owner = u.teacher,
    authorId,
  } = {}) {
    const author = authorId ?? key(),
      profile = key(),
      version = key(),
      id = key();
    if (!authorId) {
      await c.execute(
        "INSERT INTO TaiKhoan (maTaiKhoan,email,matKhauBam,trangThai,thoiDiemXacMinhEmail,thoiDiemCapNhat) VALUES (?,?,'fixture-not-a-login-hash','DangHoatDong',NOW(3),NOW(3))",
        [author, author + '@example.test'],
      );
      await c.execute(
        'INSERT INTO HoSoNguoiDung (maHoSoNguoiDung,taiKhoanId,tenHienThi,thoiDiemCapNhat) VALUES (?,?,?,NOW(3))',
        [key(), author, 'Synthetic author'],
      );
    }
    const task = structuredClone(snapshot);
    if (!rubric) task.rubric = null;
    await c.execute(
      "INSERT INTO HoSoBaiViet (maHoSoBaiViet,nguoiHocId,deBaiId,noiDungBanNhap,anhChupDeBai,trangThai,thoiDiemCapNhat) SELECT ?,?,deBaiId,?,?,'ChoPhanHoi',NOW(3) FROM HoSoBaiViet WHERE maHoSoBaiViet=?",
      [profile, author, text, JSON.stringify(task), workspace.id],
    );
    await c.execute(
      'INSERT INTO PhienBanBaiViet (maPhienBan,hoSoBaiVietId,soPhienBan,noiDung,soTu) VALUES (?,?,1,?,?)',
      [
        version,
        profile,
        text,
        text.trim() ? text.trim().split(/\s+/).length : 0,
      ],
    );
    await c.execute(
      'INSERT INTO BaiNopViet (maBaiNop,hoSoBaiVietId,phienBanBaiVietId,soLanNop,khoaLanGui) VALUES (?,?,?,1,?)',
      [id, profile, version, key()],
    );
    await enqueueJob(c, 'writing', id);
    if (owner)
      await assignSource(c, context.app, u.admin, 'writing', id, owner.id);
    return {
      id,
      profile,
      task,
      text,
      route: '/api/feedback/submissions/' + id,
    };
  }
  function completion(body) {
    const task = JSON.parse(body.messages[1].content);
    for (const user of Object.values(u)) {
      assert.ok(!body.messages[1].content.includes(user.email));
      assert.ok(!body.messages[1].content.includes(user.id));
    }
    assert.ok(!body.messages[1].content.includes('private outline'));
    const feedback = {
      strengths: 'Ý rõ.',
      priorities: 'Kiểm tra động từ.',
      overall: 'Gợi ý mô phỏng cần Giáo viên duyệt.',
      criteria: (task.rubric?.criteria ?? []).map((x) => ({
        criterionId: x.id,
        score: x.levels[0].score,
        comment: 'Nhận xét thử.',
      })),
      inline: task.essay.includes('I likes music.')
        ? [{ quote: 'I likes music.', comment: 'Dùng I like music.' }]
        : [],
    };
    if (mode === 'invalid' && feedback.criteria.length)
      feedback.criteria[0].score = 999;
    return new Response(
      JSON.stringify({
        model: aiModel,
        choices: [
          {
            finish_reason: 'stop',
            message: { content: JSON.stringify(feedback) },
          },
        ],
        usage: {
          prompt_tokens: 1000,
          completion_tokens: 500,
          total_tokens: 1500,
        },
      }),
      { status: 200 },
    );
  }
  globalThis.fetch = async (input, options) => {
    const url = String(input);
    if (url === 'https://api.groq.com/openai/v1/chat/completions') {
      remoteCalls++;
      if (mode === 'live-once' || mode === 'live-acceptance') {
        realCalls++;
        if (realCalls > realLimit) throw new Error('Live call budget exceeded');
        const upstream = await realFetch(input, options);
        if ((liveSuite || liveNoRubric) && upstream.ok) {
          // Manual synthetic-only diagnostics. Never store provider error bodies,
          // headers, credentials, reasoning, or application/learner records.
          const body = await upstream
            .clone()
            .json()
            .catch(() => null);
          let candidate = null;
          try {
            candidate = JSON.parse(body?.choices?.[0]?.message?.content);
          } catch {
            /* Safe metadata remains useful for malformed JSON. */
          }
          providerObservation = JSON.parse(
            JSON.stringify({
              httpStatus: upstream.status,
              model: typeof body?.model === 'string' ? body.model : null,
              finishReason: body?.choices?.[0]?.finish_reason ?? null,
              refusal: Boolean(body?.choices?.[0]?.message?.refusal),
              usage: Object.fromEntries(
                ['prompt_tokens', 'completion_tokens', 'total_tokens'].map(
                  (name) => [
                    name,
                    Number.isSafeInteger(body?.usage?.[name]) &&
                    body.usage[name] >= 0
                      ? body.usage[name]
                      : null,
                  ],
                ),
              ),
              candidate,
            }).replaceAll(original.GROQ_API_KEY, '[đã ẩn]'),
          );
        }
        return upstream;
      }
      if (mode === 'rate-limit')
        return new Response(
          'synthetic-integration-key private provider detail',
          { status: 429, headers: { 'retry-after': '120' } },
        );
      if (mode === 'hold')
        await new Promise((resolve) => {
          release = resolve;
        });
      return completion(JSON.parse(options.body));
    }
    assert.ok(
      url.startsWith(context.apiOrigin + '/'),
      'Unexpected network destination',
    );
    return realFetch(input, options);
  };
  async function freshBudget() {
    // Test-only clock simulation; never run against an existing/live database.
    await c.query(
      'UPDATE LanGoiYAI SET thoiDiemTao=DATE_SUB(thoiDiemTao,INTERVAL 1 DAY)',
    );
    await c.query(
      'UPDATE HanMucGoiYAI SET lanDangXuLy=NULL,choPhepSau=NULL,soLanNgay=0,tokenDuPhongNgay=0',
    );
    mode = 'normal';
  }
  async function held(item) {
    const before = remoteCalls;
    mode = 'hold';
    release = undefined;
    const input = consent();
    const promise = call(u.teacher, item.route + '/ai-suggestion', input);
    pending.push(promise);
    const until = Date.now() + 5000;
    while (remoteCalls === before && Date.now() < until)
      await new Promise((r) => setTimeout(r, 10));
    assert.equal(remoteCalls, before + 1);
    assert.equal(typeof release, 'function');
    return { promise, input };
  }
  const request = (item, input = consent(), user = u.teacher) =>
    call(user, item.route + '/ai-suggestion', input);
  const restricted = await source();
  assert.equal((await request(restricted, consent(), null)).status, 401);
  for (const actor of [u.writer, u.editor, u.admin, u.teacher2])
    assert.equal((await request(restricted, consent(), actor)).status, 403);
  const self = await source({ owner: null, authorId: u.teacher.id });
  assert.equal((await request(self)).status, 403);
  assert.equal(
    (await request(restricted, { key: key(), allowExternalProcessing: false }))
      .status,
    400,
  );
  assert.equal(
    (await request(restricted, { ...consent(), content: 'client replacement' }))
      .status,
    400,
  );
  assert.equal(remoteCalls, 0);
  check(
    'requires session, permission, assignment, no self-review and explicit external-processing acknowledgement',
  );
  for (const headers of [
    { Cookie: u.teacher.cookie, 'Content-Type': 'application/json' },
    {
      Cookie: u.teacher.cookie,
      'Content-Type': 'application/json',
      'X-Syntaqma-Request': '1',
      Origin: 'https://untrusted.example.test',
    },
  ]) {
    const forged = await globalThis.fetch(
      context.apiOrigin + restricted.route + '/ai-suggestion',
      { method: 'POST', headers, body: JSON.stringify(consent()) },
    );
    assert.equal(forged.status, 403);
  }
  assert.equal(remoteCalls, 0);
  check(
    'AI mutations reject missing request acknowledgement and foreign origin before any provider call',
  );

  process.env.AI_FEEDBACK_ENABLED = 'false';
  assert.equal((await request(restricted)).status, 503);
  assert.equal(remoteCalls, 0);
  process.env.AI_FEEDBACK_ENABLED = 'true';
  const empty = await source({ text: '' });
  assert.equal((await request(empty)).status, 400);
  const long = await source({ text: 'x'.repeat(20000) });
  assert.equal((await request(long)).status, 400);
  assert.equal(remoteCalls, 0);
  check(
    'disabled, empty and oversized inputs never reserve a run or call Groq',
  );

  const item = await source({ authorId: u.writer.id });
  const quota = async (submission, teacher = u.teacher) =>
    (await ok(teacher, submission.route + '/ai-suggestions')).quota;
  const initialQuota = await quota(item);
  assert.equal(initialQuota.limit, 10);
  assert.equal(initialQuota.remaining, 10);
  assert.equal(initialQuota.blockReason, null);
  assert.ok(initialQuota.refreshAfterSeconds > 0);
  assert.equal((await call(u.teacher2, item.route + '/ai-suggestions')).status, 403);
  assert.equal((await call(u.admin, item.route + '/ai-suggestions')).status, 403);
  const firstInput = consent(),
    beforeCalls = remoteCalls;
  const result = await ok(u.teacher, item.route + '/ai-suggestion', firstInput);
  assert.equal(result.status, 'succeeded');
  assert.equal(result.canApply, true);
  assert.equal(
    (await ok(u.teacher, item.route + '/ai-suggestion', firstInput)).id,
    result.id,
  );
  assert.equal(
    (await ok(u.teacher, item.route + '/ai-suggestion', consent())).id,
    result.id,
  );
  assert.equal(remoteCalls, beforeCalls + 1);
  assert.equal((await quota(item)).remaining, 9);
  const otherTeacherItem = await source({ owner: u.teacher2 });
  assert.equal((await quota(otherTeacherItem, u.teacher2)).remaining, 10);
  assert.equal((await ok(u.teacher, item.route)).review, null);
  const [[unchanged]] = await c.execute(
    'SELECT trangThai FROM BaiNopViet WHERE maBaiNop=?',
    [item.id],
  );
  assert.equal(unchanged.trangThai, 'ChoDanhGia');
  const month = new Date(realNow() + 7 * 3600000).toISOString().slice(0, 7);
  assert.equal(
    (await ok(u.teacher, '/api/reports/mine?role=teacher&month=' + month))
      .summary.graded,
    0,
  );
  assert.equal(
    (await call(u.writer, item.route + '/ai-suggestions/' + result.id)).status,
    403,
  );
  assert.equal(
    (await call(u.teacher2, item.route + '/ai-suggestions/' + result.id))
      .status,
    403,
  );
  check(
    'persists/caches one private result; AI alone does not save a review, change submission status or count KPI',
  );

  const edit = { ...result.feedback, overall: 'Giáo viên đã đọc và sửa.' };
  const saved = await ok(u.teacher, item.route + '/draft', {
    revision: 0,
    key: key(),
    feedback: edit,
    aiRunId: result.id,
  });
  assert.equal(saved.review.aiRunId, result.id);
  const edited = await ok(u.teacher, item.route + '/draft', {
    revision: saved.review.revision,
    key: key(),
    feedback: { ...edit, overall: 'Sửa thủ công lần nữa.' },
  });
  assert.equal(edited.review.aiRunId, result.id);
  const privateWorkspace = await ok(
    u.writer,
    '/api/writing/workspaces/' + item.profile,
  );
  assert.equal(privateWorkspace.history[0].feedback, null);
  assert.equal(privateWorkspace.history[0].assistedByAi, false);
  assert.equal((await request(await source(), firstInput)).status, 409);
  const foreign = await source();
  assert.equal(
    (
      await call(u.teacher, foreign.route + '/draft', {
        revision: 0,
        key: key(),
        feedback: edit,
        aiRunId: result.id,
      })
    ).status,
    400,
  );
  check(
    'only deliberate adoption adds provenance; later manual edits preserve it; cross-submission source/key forgery is rejected',
  );

  await freshBudget();
  const concurrent = await source();
  const active = await held(concurrent);
  const whileProcessing = await quota(concurrent);
  assert.equal(whileProcessing.remaining, 9);
  assert.equal(whileProcessing.blockReason, 'cooldown');
  const twin = await request(concurrent, active.input);
  assert.equal(twin.data.status, 'processing');
  assert.equal(
    (await request(concurrent, { ...consent(), regenerate: true })).status,
    409,
  );
  release();
  mode = 'normal';
  const completed = await active.promise;
  assert.equal(completed.status, 200);
  assert.equal(twin.data.id, completed.data.id);
  assert.equal((await quota(concurrent)).remaining, whileProcessing.remaining);
  check(
    'a duplicate while processing returns the same run; regeneration cannot queue another call',
  );

  await freshBudget();
  const regenerated = (await request(item, { ...consent(), regenerate: true })).data;
  assert.equal(regenerated.status, 'succeeded');
  assert.notEqual(regenerated.id, result.id);
  const beforeReads = remoteCalls;
  const history = await ok(u.teacher, item.route + '/ai-suggestions');
  assert.deepEqual(history.suggestions.map((run) => run.id), [regenerated.id, result.id]);
  for (const saved of history.suggestions)
    assert.deepEqual((await ok(u.teacher, item.route + '/ai-suggestions/' + saved.id)).feedback, saved.feedback);
  assert.equal((await ok(u.teacher, item.route + '/ai-suggestions')).quota.remaining, history.quota.remaining);
  assert.equal(remoteCalls, beforeReads);
  await freshBudget();
  assert.equal(
    (await request(item, { ...consent(), regenerate: true })).status,
    429,
  );
  assert.equal((await quota(item)).blockReason, 'submission');
  check(
    'at most two generations per teacher/submission, including explicit regeneration',
  );

  await freshBudget();
  const failed = await source();
  const successfulBeforeFailure = (await request(failed)).data;
  await freshBudget();
  mode = 'rate-limit';
  const countBefore = remoteCalls;
  const limited = await request(failed, { ...consent(), regenerate: true });
  assert.equal(limited.data.status, 'failed');
  assert.equal(limited.data.errorCode, 'RATE_LIMITED');
  const failureQuota = await quota(failed);
  assert.equal(failureQuota.remaining, 9);
  assert.equal(failureQuota.blockReason, 'submission');
  assert.equal((await quota(otherTeacherItem, u.teacher2)).blockReason, 'cooldown');
  assert.equal((await request(failed)).data.id, limited.data.id);
  const afterFailure = await ok(u.teacher, failed.route + '/ai-suggestions');
  assert.deepEqual(afterFailure.suggestions.map((run) => run.status), ['failed', 'succeeded']);
  assert.deepEqual(afterFailure.suggestions[1].feedback, successfulBeforeFailure.feedback);
  assert.equal(remoteCalls, countBefore + 1);
  assert.ok(
    !JSON.stringify(limited.data).includes('synthetic-integration-key'),
  );
  const [[backoff]] = await c.query(
    'SELECT TIMESTAMPDIFF(SECOND,UTC_TIMESTAMP(),choPhepSau) AS waitSeconds FROM HanMucGoiYAI',
  );
  assert.ok(backoff.waitSeconds >= 115);
  check(
    'provider 429 is stored safely, not retried; its Retry-After extends the shared backoff',
  );

  await freshBudget();
  mode = 'invalid';
  const invalid = await request(await source());
  assert.equal(invalid.data.status, 'failed');
  assert.equal(invalid.data.errorCode, 'INVALID_RESPONSE');
  check('invalid provider scores are never persisted as usable feedback');

  await freshBudget();
  const stale = await source(),
    waiting = await held(stale);
  await c.execute(
    "UPDATE LanGoiYAI SET hetHanXuLy='2000-01-01' WHERE congViecId=(SELECT maCongViec FROM CongViec WHERE baiNopId=?) AND trangThai='processing'",
    [stale.id],
  );
  const expired = await ok(u.teacher, stale.route + '/ai-suggestions');
  assert.equal(expired.suggestions[0].errorCode, 'INTERRUPTED');
  release();
  mode = 'normal';
  assert.equal((await waiting.promise).data.status, 'failed');
  check(
    'expired/interrupted runs are recovered; late provider replies cannot overwrite them',
  );

  await freshBudget();
  const reassigned = await source(),
    inProgress = await held(reassigned);
  const [[job]] = await c.execute(
    'SELECT maCongViec,phienBan FROM CongViec WHERE baiNopId=?',
    [reassigned.id],
  );
  await ok(u.admin, '/api/assignments/' + job.maCongViec + '/change', {
    action: 'assign',
    revision: job.phienBan,
    key: key(),
    assigneeId: u.teacher2.id,
    dueAt: new Date(Date.now() + 86400000).toISOString(),
    reason: 'Synthetic reassign while awaiting AI',
  });
  release();
  mode = 'normal';
  assert.equal((await inProgress.promise).status, 403);
  const [[cancelled]] = await c.execute(
    'SELECT maLanGoi,trangThai,ketQua FROM LanGoiYAI WHERE congViecId=(SELECT maCongViec FROM CongViec WHERE baiNopId=?)',
    [reassigned.id],
  );
  assert.equal(cancelled.trangThai, 'cancelled');
  assert.equal(cancelled.ketQua, null);
  assert.equal(
    (
      await call(
        u.teacher2,
        reassigned.route + '/ai-suggestions/' + cancelled.maLanGoi,
      )
    ).status,
    404,
  );
  check(
    'assignment can change during the network wait; the old teacher result is cancelled and not exposed to the new teacher',
  );

  await freshBudget();
  const revoked = await source(),
    awaiting = await held(revoked);
  await c.execute(
    'UPDATE PhanCongVaiTro SET ngayKetThuc=DATE_SUB(UTC_TIMESTAMP(),INTERVAL 1 MINUTE) WHERE taiKhoanId=?',
    [u.teacher.id],
  );
  release();
  mode = 'normal';
  assert.equal((await awaiting.promise).status, 403);
  const [[revokedRun]] = await c.execute(
    'SELECT trangThai,ketQua FROM LanGoiYAI WHERE congViecId=(SELECT maCongViec FROM CongViec WHERE baiNopId=?)',
    [revoked.id],
  );
  assert.equal(revokedRun.trangThai, 'cancelled');
  assert.equal(revokedRun.ketQua, null);
  await c.execute(
    'UPDATE PhanCongVaiTro SET ngayKetThuc=NULL WHERE taiKhoanId=?',
    [u.teacher.id],
  );
  check('revoked permission is rechecked before any result is stored/returned');

  await freshBudget();
  const noRubric = await source({ rubric: false });
  const noScores = await request(noRubric);
  assert.deepEqual(noScores.data.feedback.criteria, []);
  check('a snapshot without rubric produces comments without invented scores');

  await freshBudget();
  const quotaSource = await source({ rubric: false });
  await c.query(
    "UPDATE HanMucGoiYAI SET ngayVietNam=DATE_FORMAT(DATE_ADD(UTC_TIMESTAMP(),INTERVAL 7 HOUR),'%Y-%m-%d'),soLanNgay=20",
  );
  const beforeLimit = remoteCalls;
  assert.equal((await quota(quotaSource)).blockReason, 'system_daily');
  assert.equal((await quota(quotaSource)).remaining, 10);
  assert.equal((await request(quotaSource)).status, 429);
  assert.equal(remoteCalls, beforeLimit);
  await freshBudget();
  await c.query('UPDATE HanMucGoiYAI SET tokenDuPhongNgay=160000');
  assert.equal((await quota(quotaSource)).blockReason, 'system_daily');
  assert.equal((await request(quotaSource)).status, 429);
  assert.equal(remoteCalls, beforeLimit);
  await freshBudget();
  // Ten failed reservations also consume the per-teacher allowance.
  for (let i = 0; i < 10; i++)
    await c.execute(
      `INSERT INTO LanGoiYAI (maLanGoi,nguoiYeuCauId,congViecId,phienBanPhanCong,khoaYeuCau,dauVaoHash,nhaCungCap,model,phienBanPrompt,phienBanCauTruc,trangThai,thoiDiemTao,hetHanXuLy)
    SELECT ?,?,maCongViec,phienBan,?,?,'groq',?,'beginner-v2','teacher-feedback-v1','failed',UTC_TIMESTAMP(),UTC_TIMESTAMP() FROM CongViec WHERE baiNopId=?`,
      [
        key(),
        u.teacher.id,
        key(),
        '0'.repeat(64),
        aiModel,
        failed.id,
      ],
    );
  const exhausted = await quota(quotaSource);
  assert.equal(exhausted.blockReason, 'teacher_daily');
  assert.equal(exhausted.remaining, 0);
  assert.equal((await request(quotaSource)).status, 429);
  assert.equal(remoteCalls, beforeLimit);
  assert.equal((await quota(quotaSource)).remaining, 0);
  assert.equal((await quota(otherTeacherItem, u.teacher2)).remaining, 10);
  const manualDraft = await ok(u.teacher, quotaSource.route + '/draft', {
    revision: 0,
    key: key(),
    feedback: {
      overall: 'Phản hồi đã viết thủ công khi hết lượt AI.',
      strengths: '',
      priorities: 'Kiểm tra cách chia động từ trong câu thứ hai.',
      criteria: [],
      inline: [],
    },
  });
  const manualPublication = await ok(u.teacher, quotaSource.route + '/publish', {
    revision: manualDraft.review.revision,
    conclusion: 'revise',
  });
  assert.equal(manualPublication.review.status, 'DaCongBo');
  check(
    'system and teacher limits reject new AI calls, while an exhausted teacher can save and publish manual feedback',
  );

  await freshBudget();
  assert.equal((await quota(quotaSource)).remaining, 10);
  const published = await source(),
    publication = await held(published);
  const manual = {
    strengths: 'Ý rõ.',
    priorities: 'Sửa động từ.',
    overall: 'Giáo viên công bố thủ công.',
    criteria: published.task.rubric.criteria.map((x) => ({
      criterionId: x.id,
      score: x.levels[0].score,
      comment: 'Đã kiểm tra.',
    })),
    inline: [],
  };
  const draft = await ok(u.teacher, published.route + '/draft', {
    revision: 0,
    key: key(),
    feedback: manual,
  });
  await ok(u.teacher, published.route + '/publish', {
    revision: draft.review.revision,
    conclusion: 'revise',
  });
  release();
  mode = 'normal';
  const late = await publication.promise;
  assert.equal(late.data.status, 'cancelled');
  assert.equal(late.data.errorCode, 'ALREADY_PUBLISHED');
  assert.equal(
    (await ok(u.teacher, published.route)).review.feedback.overall,
    manual.overall,
  );
  assert.equal((await request(published)).status, 409);
  assert.equal(
    (await ok(u.teacher, '/api/reports/mine?role=teacher&month=' + month))
      .summary.graded,
    2,
  );
  check(
    'late AI does not overwrite a published human review; only explicit teacher publication counts KPI',
  );

  const assistedDraft = await ok(u.teacher, item.route);
  await ok(u.teacher, item.route + '/publish', {
    revision: assistedDraft.review.revision,
    conclusion: 'revise',
  });
  const completedHistory = await ok(u.teacher, item.route + '/ai-suggestions');
  assert.deepEqual(completedHistory.suggestions.map((run) => run.id), [regenerated.id, result.id]);
  assert.ok(completedHistory.suggestions.every((run) => !run.canApply));
  const learnerView = await ok(
    u.writer,
    '/api/writing/workspaces/' + item.profile,
  );
  assert.equal(learnerView.history[0].assistedByAi, true);
  assert.equal(
    learnerView.history[0].feedback.overall,
    'Sửa thủ công lần nữa.',
  );
  assert.equal(JSON.stringify(learnerView).includes('aiRunId'), false);
  assert.equal(JSON.stringify(learnerView).includes(result.id), false);
  assert.equal(
    (await ok(u.teacher, '/api/reports/mine?role=teacher&month=' + month))
      .summary.graded,
    3,
  );
  check(
    'learner sees only published human feedback and the assisted label, never private AI runs; publication alone counts KPI',
  );

  await freshBudget();
  const extended = await source();
  const originalRun = await ok(
    u.teacher,
    extended.route + '/ai-suggestion',
    consent(),
  );
  const adopted = await ok(u.teacher, extended.route + '/draft', {
    revision: 0,
    key: key(),
    feedback: originalRun.feedback,
    aiRunId: originalRun.id,
  });
  const [[extendedJob]] = await c.execute(
    'SELECT maCongViec,phienBan FROM CongViec WHERE baiNopId=?',
    [extended.id],
  );
  await ok(u.admin, '/api/assignments/' + extendedJob.maCongViec + '/change', {
    action: 'extend',
    revision: extendedJob.phienBan,
    key: key(),
    dueAt: new Date(Date.now() + 4 * 86400000).toISOString(),
    reason: 'Chặng E: kiểm tra phiên bản phân công khi gia hạn',
  });
  assert.equal(
    (await ok(u.teacher, extended.route + '/ai-suggestions/' + originalRun.id))
      .canApply,
    false,
  );
  assert.equal(
    (
      await call(u.teacher, extended.route + '/draft', {
        revision: adopted.review.revision,
        key: key(),
        feedback: originalRun.feedback,
        aiRunId: originalRun.id,
      })
    ).status,
    400,
  );
  const preservedSource = await ok(u.teacher, extended.route + '/draft', {
    revision: adopted.review.revision,
    key: key(),
    feedback: {
      ...originalRun.feedback,
      overall: 'Sửa thủ công sau khi gia hạn.',
    },
  });
  assert.equal(preservedSource.review.aiRunId, originalRun.id);
  assert.equal(
    (await ok(u.teacher, '/api/reports/mine?role=teacher&month=' + month))
      .summary.graded,
    3,
  );
  check(
    'deadline extension invalidates new AI adoption but preserves the source of an already adopted manual draft without adding KPI',
  );

  const priorKey = consent();
  await freshBudget();
  const handoff = await source();
  const beforeHandoff = await ok(u.teacher, handoff.route + '/ai-suggestion', priorKey);
  for (const owner of [u.teacher2, u.teacher]) {
    const [[work]] = await c.execute('SELECT maCongViec,phienBan FROM CongViec WHERE baiNopId=?', [handoff.id]);
    await ok(u.admin, '/api/assignments/' + work.maCongViec + '/change', {
      action: 'assign', revision: work.phienBan, key: key(), assigneeId: owner.id,
      dueAt: new Date(Date.now() + 86400000).toISOString(), reason: 'Synthetic ownership change',
    });
    assert.deepEqual((await ok(owner, handoff.route + '/ai-suggestions')).suggestions, []);
    assert.equal((await call(owner, handoff.route + '/ai-suggestions/' + beforeHandoff.id)).status, 404);
  }
  assert.equal((await request(handoff, priorKey)).status, 409);
  check('history and idempotent replay respect the current assignment, including reassignment back to a prior teacher');

  if (live) {
    testClock.mock.restore();
    testClock = null;
  }
  if (liveSuite || liveNoRubric) {
    assert.ok(
      original.GROQ_API_KEY && original.AI_FREE_TIER_CONFIRMED === 'true',
      'Live check requires the previously confirmed Free configuration',
    );
    await freshBudget();
    process.env.GROQ_API_KEY = original.GROQ_API_KEY;
    mode = 'live-acceptance';
    const samples = [
      {
        id: 'correct-with-rubric',
        rubric: true,
        text: 'My name is Linh. I am a student in Can Tho. I enjoy drawing in my free time. I practise English after school. I want to write clearly.',
      },
      {
        id: 'four-errors-with-rubric',
        rubric: true,
        text: 'My name is An. I am student in Can Tho. I likes drawing. My sister help me practise English. I want write clear sentences.',
      },
      {
        id: 'correct-without-rubric',
        rubric: false,
        text: 'My name is Minh. I am a student in Can Tho. I like listening to music. I practise English every week. I want to write clear paragraphs.',
      },
    ];
    if (liveNoRubric) samples.splice(0, 2);
    liveReport = {
      stage: 'E',
      status: 'running',
      syntheticOnly: true,
      expertReviewed: false,
      manualTeacherActionSimulated: true,
      provider: 'groq',
      model: aiModel,
      promptVersion: 'beginner-v2',
      maxRealRequests: realLimit,
      requests: 0,
      totalTokens: 0,
      cases: [],
    };
    await persistLiveReport();
    let nextStart = 0;
    for (let index = 0; index < samples.length; index++) {
      const sample = samples[index];
      // Respect real spacing between live calls; no test-clock resets here.
      const wait = Math.max(0, nextStart - Date.now());
      if (wait) {
        console.log('LIVE_WAIT_SECONDS ' + Math.ceil(wait / 1000));
        await new Promise((resolve) => setTimeout(resolve, wait));
      }
      assert.ok(
        liveReport.totalTokens + 8000 <= 24000,
        'Local live token budget reached',
      );
      const liveSource = await source({
        text: sample.text,
        rubric: sample.rubric,
        ...(index === 0 ? { authorId: u.draft.id } : {}),
      });
      const input = consent();
      const beforeLive = realCalls;
      const beforeKpi = (
        await ok(u.teacher, '/api/reports/mine?role=teacher&month=' + month)
      ).summary.graded;
      const started = Date.now();
      providerObservation = null;
      const response = await request(liveSource, input);
      const run = response.data;
      const record = {
        id: sample.id,
        content: sample.text,
        rubric: liveSource.task.rubric,
        httpStatus: response.status,
        status: run.status,
        errorCode: run.errorCode,
        durationMs: Date.now() - started,
        usage: run.usage ?? null,
        providerObservation,
        feedback: run.feedback ?? null,
        checks: {
          privateUntilPublished: false,
          cachedWithoutNewCall: false,
          explicitHumanPublication: false,
        },
      };
      liveReport.cases.push(record);
      liveReport.requests = realCalls;
      liveReport.totalTokens +=
        run.usage?.total ?? providerObservation?.usage?.total_tokens ?? 0;
      await persistLiveReport();
      assert.equal(response.status, 200);
      assert.equal(run.status, 'succeeded');
      assert.equal(realCalls, beforeLive + 1);
      assert.equal((await ok(u.teacher, liveSource.route)).review, null);
      assert.equal(
        (await ok(u.teacher, '/api/reports/mine?role=teacher&month=' + month))
          .summary.graded,
        beforeKpi,
      );
      if (!sample.rubric) assert.deepEqual(run.feedback.criteria, []);
      const cached = await request(liveSource, input);
      assert.equal(cached.data.id, run.id);
      assert.equal(
        (await ok(u.teacher, liveSource.route + '/ai-suggestions'))
          .suggestions[0].id,
        run.id,
      );
      assert.equal(realCalls, beforeLive + 1);
      record.checks.cachedWithoutNewCall = true;
      const humanFeedback = {
        ...run.feedback,
        overall: '[Chặng E] Giáo viên đã đọc gợi ý. ' + run.feedback.overall,
        ...(index === 1
          ? {
              priorities:
                'Giáo viên: kiểm tra a student, I like, my sister helps và want to write.',
            }
          : {}),
      };
      const saved = await ok(u.teacher, liveSource.route + '/draft', {
        revision: 0,
        key: key(),
        feedback: humanFeedback,
        aiRunId: run.id,
      });
      if (index === 0) {
        const privateView = await ok(
          u.draft,
          '/api/writing/workspaces/' + liveSource.profile,
        );
        assert.equal(privateView.history[0].feedback, null);
        assert.equal(privateView.history[0].assistedByAi, false);
      }
      record.checks.privateUntilPublished = true;
      assert.equal(saved.review.status, 'BanNhap');
      assert.equal(
        (await ok(u.teacher, '/api/reports/mine?role=teacher&month=' + month))
          .summary.graded,
        beforeKpi,
      );
      await ok(u.teacher, liveSource.route + '/publish', {
        revision: saved.review.revision,
        conclusion: index === 1 ? 'revise' : 'complete',
      });
      assert.equal(
        (await ok(u.teacher, '/api/reports/mine?role=teacher&month=' + month))
          .summary.graded,
        beforeKpi + 1,
      );
      if (index === 0) {
        const publicView = await ok(
          u.draft,
          '/api/writing/workspaces/' + liveSource.profile,
        );
        assert.equal(
          publicView.history[0].feedback.overall,
          humanFeedback.overall,
        );
        assert.equal(publicView.history[0].assistedByAi, true);
        assert.ok(!JSON.stringify(publicView).includes(run.id));
      }
      record.checks.explicitHumanPublication = true;
      nextStart = started + 61000;
      await persistLiveReport();
      console.log(
        'LIVE_CASE ' +
          JSON.stringify({
            id: sample.id,
            durationMs: record.durationMs,
            usage: run.usage,
            inline: run.feedback.inline.length,
          }),
      );
      check(
        'real synthetic case ' +
          sample.id +
          ': stored/read/cached separately; deliberate human draft/publication; correct KPI',
      );
    }
    assert.equal(realCalls, realLimit);
    liveReport.status = 'passed';
    await persistLiveReport();
    console.log('LIVE_REPORT ' + reportFile.pathname);
  } else if (live) {
    assert.ok(
      original.GROQ_API_KEY && original.AI_FREE_TIER_CONFIRMED === 'true',
      'Live check requires the previously confirmed Free configuration',
    );
    await freshBudget();
    process.env.GROQ_API_KEY = original.GROQ_API_KEY;
    mode = 'live-once';
    const real = await request(await source());
    assert.equal(real.status, 200);
    assert.equal(real.data.status, 'succeeded');
    assert.equal(realCalls, 1);
    console.log('LIVE_USAGE ' + JSON.stringify(real.data.usage));
    check(
      'one real Groq call through the HTTP/API/MySQL path succeeds with a synthetic submission',
    );
  }
  console.log(
    JSON.stringify({
      checks,
      upstreamRequests: remoteCalls,
      realRequests: realCalls,
    }),
  );
} finally {
  testClock?.mock.restore();
  release?.();
  await Promise.allSettled(pending);
  globalThis.fetch = realFetch;
  try {
    if (context) await context.close();
    if (liveReport) liveReport.testDatabaseCleaned = true;
  } catch (error) {
    if (liveReport) liveReport.status = 'failed';
    throw error;
  } finally {
    if (liveReport) {
      if (liveReport.status === 'running') liveReport.status = 'failed';
      liveReport.finishedAt = new Date().toISOString();
      await persistLiveReport();
    }
  }
  for (const name of envNames) {
    if (original[name] === undefined) delete process.env[name];
    else process.env[name] = original[name];
  }
}
