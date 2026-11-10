import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { acceptanceScenario } from '../acceptance-scenario.mjs';

// Exercise the existing workflows on an owned synthetic test database. Frozen
// output is later restored as a populated 001-011 fixture even when services change.
export async function populateLegacyFixture(ctx) {
  const state = await acceptanceScenario(ctx);
  const { ok, call, users: u, c } = ctx;
  let queue = await ok(
    u.admin,
    '/api/assignments?queue=writing&status=waiting',
  );
  let job = queue.jobs.find(
    (j) => j.senderId === u.writer.id && j.attempt === 2,
  );
  const deadline = new Date(Date.now() + 48 * 3600000).toISOString();
  let detail = await ok(u.admin, '/api/assignments/' + job.id + '/change', {
    action: 'assign',
    revision: job.revision,
    key: randomUUID(),
    assigneeId: u.teacher.id,
    dueAt: deadline,
    reason: 'B0 synthetic first owner',
  });
  // Record reassignment and extension through the actual service.
  detail = await ok(u.admin, '/api/assignments/' + job.id + '/change', {
    action: 'assign',
    revision: detail.job.revision,
    key: randomUUID(),
    assigneeId: u.teacher2.id,
    dueAt: deadline,
    reason: 'B0 synthetic reassignment',
  });
  await ok(u.admin, '/api/assignments/' + job.id + '/change', {
    action: 'extend',
    revision: detail.job.revision,
    key: randomUUID(),
    dueAt: new Date(Date.now() + 72 * 3600000).toISOString(),
    reason: 'B0 synthetic extension',
  });
  const [[submission]] = await c.execute(
    'SELECT maBaiNop AS id FROM BaiNopViet WHERE hoSoBaiVietId=? AND soLanNop=2',
    [state.workspaceId],
  );
  const path = '/api/feedback/submissions/' + submission.id;
  assert.equal((await call(u.teacher, path)).status, 403);
  const feedback = await ok(u.teacher2, path);
  const input = {
    revision: 0,
    key: randomUUID(),
    feedback: {
      strengths: 'B0 synthetic private strengths',
      priorities: 'Review the opening.',
      overall: 'Private feedback for restore testing.',
      criteria: feedback.task.rubric.criteria.map((x) => ({
        criterionId: x.id,
        score: x.levels[0].score,
        comment: 'Synthetic criterion feedback',
      })),
      inline: [
        {
          start: 0,
          end: 2,
          quote: feedback.content.slice(0, 2),
          comment: 'Synthetic inline comment',
        },
      ],
    },
  };
  await ok(u.teacher2, path + '/draft', input);
  await ok(u.teacher2, path + '/draft', input); // idempotent save must not duplicate rows
  assert.equal(
    (await ok(u.writer, '/api/writing/workspaces/' + state.workspaceId))
      .history[0].feedback,
    null,
  );

  const partials = [];
  for (const [person, lessonId, mode] of [
    [u.learner, state.studyLessonId, 'wrong-awaiting-continue'],
    [u.draft, state.unit.lessons[0].id, 'reading'],
    [u.admin, state.studyLessonId, 'wrong-retry-queue'],
  ]) {
    const suffix = '?space=study',
      base = '/api/learning/lessons/' + encodeURIComponent(lessonId);
    const lesson = await ok(person, base + suffix);
    let progress = await ok(person, base + '/open' + suffix, {});
    const mutate = async (action, value, readingPart) => {
      progress = await ok(person, base + '/progress' + suffix, {
        revision: progress.revision,
        requestId: randomUUID(),
        activityId: progress.currentActivityId,
        action,
        ...(value === undefined ? {} : { value }),
        ...(readingPart === undefined ? {} : { readingPart }),
      });
    };
    if (mode === 'reading') {
      const first = lesson.activities.find(
        (a) => a.id === progress.currentActivityId,
      );
      if (first.kind === 'reading' && first.pages.length > 1)
        await mutate('reading-part', undefined, 1);
    } else {
      let turns = 0;
      while (
        lesson.activities.find((a) => a.id === progress.currentActivityId)
          .kind === 'reading'
      ) {
        assert.ok(++turns < 100);
        const a = lesson.activities.find(
            (a) => a.id === progress.currentActivityId,
          ),
          part = progress.readingPositions[a.id] ?? 0;
        await mutate(
          part < a.pages.length - 1 ? 'reading-part' : 'continue',
          undefined,
          part < a.pages.length - 1 ? part + 1 : undefined,
        );
      }
      const a = lesson.activities.find(
        (a) => a.id === progress.currentActivityId,
      );
      // Source fixture starts with a choice/fill question, not an ordering task.
      const value = a.options?.at(-1)?.id ?? 'B0 deliberately wrong';
      const wrongId = a.id;
      await mutate('answer', value);
      assert.equal(progress.answers[wrongId].correct, false);
      if (mode === 'wrong-retry-queue') {
        await mutate('continue');
        assert.equal(progress.queueOrder.at(-1), wrongId);
      } else assert.equal(progress.awaitingContinue, true);
    }
    assert.equal(progress.completed, false);
    partials.push({ userId: person.id, lessonId, mode, state: progress });
  }
  const [idRows] =
    await c.query(`SELECT b.maBaiHoc AS lessonPk,b.maCongKhai AS lessonPublicId,
    a.maHoatDong AS activityPk,a.maCongKhai AS activityPublicId FROM BaiHoc b JOIN HoatDongBaiHoc a ON a.baiHocId=b.maBaiHoc ORDER BY b.maBaiHoc,a.thuTu`);
  return {
    schemaThrough: '011_ai_feedback.sql',
    containsRealUserData: false,
    users: Object.fromEntries(
      Object.entries(u).map(([name, user]) => [
        name,
        { id: user.id, email: user.email },
      ]),
    ),
    workspaceId: state.workspaceId,
    privateFeedbackSubmissionId: submission.id,
    studyLessonId: state.studyLessonId,
    practiceLessonId: state.practiceLessonId,
    partials,
    identifierPairs: idRows,
  };
}

export async function contractCases(ctx, meta) {
  const month = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 7);
  const cases = [
    ['learner-catalog', 'learner', '/api/learning/catalog'],
    ['practice-catalog', 'learner', '/api/learning/catalog?space=practice'],
    [
      'partial-lesson',
      'learner',
      '/api/learning/lessons/' + encodeURIComponent(meta.studyLessonId),
    ],
    [
      'writing-history',
      'writer',
      '/api/writing/workspaces/' + meta.workspaceId,
    ],
    [
      'private-teacher-feedback',
      'teacher2',
      '/api/feedback/submissions/' + meta.privateFeedbackSubmissionId,
    ],
    ['assignment-queue', 'admin', '/api/assignments?queue=writing'],
    [
      'teacher-report',
      'teacher',
      '/api/reports/mine?role=teacher&month=' + month,
    ],
    ['editor-report', 'editor', '/api/reports/mine?role=editor&month=' + month],
  ];
  const values = [];
  for (const [label, user, path] of cases)
    values.push({
      label,
      user,
      path,
      data: await ctx.ok(ctx.users[user], path),
    });
  return values;
}

// Explicitly ignore observation-clock durations; IDs, history, deadlines, owners,
// criterion/inline contents, status, counts and persisted timestamps stay compared.
export function stableContract(value) {
  if (Array.isArray(value)) return value.map(stableContract);
  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.entries(value)
        .filter(
          ([key]) => !['asOf', 'waitingHours', 'handlingHours'].includes(key),
        )
        .map(([key, v]) => [key, stableContract(v)]),
    );
  return value;
}
