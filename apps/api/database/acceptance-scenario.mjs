import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readUnitPackage } from './import-unit.mjs';
export async function acceptanceScenario(ctx) {
  const { users: u, c, ok, call, completeLesson } = ctx;
  const key = () => randomUUID();
  const check = (label) => console.log('PASS scenario: ' + label);
  const unit = await readUnitPackage();
  const login = await call(null, '/api/auth/login', {
    email: u.learner.email,
    password: 'Syntaqma-Demo-2026!',
  });
  assert.equal(login.status, 200);
  assert.equal(login.data.user.id, u.learner.id);
  assert.ok(login.cookie);
  const session = await ok(login.cookie, '/api/auth/session');
  assert.equal(session.user.survey.purpose, 'HocTap');
  const study = await ok(u.learner, '/api/learning/catalog');
  const practice = await ok(u.learner, '/api/learning/catalog?space=practice');
  assert.equal(practice.courses[0].units.flatMap((x) => x.lessons).length, 0);
  assert.equal(
    (
      await call(
        u.writer,
        '/api/writing/tasks/writing-1-unit-1-docx-v4-writing/open',
        {},
      )
    ).status,
    403,
  );
  await completeLesson(u.learner, unit.lessons[0].id, 'study', true);
  check(
    'normal login, profile survey, real Study, empty Practice, retry queue and early writing lock',
  );
  for (const lesson of unit.lessons) await completeLesson(u.writer, lesson.id);
  const writePath = '/api/writing/tasks/writing-1-unit-1-docx-v4-writing/open';
  let workspace = await ok(u.writer, writePath, {});
  const workspacePath = '/api/writing/workspaces/' + workspace.id;
  const content =
    'My name is An. I am a student. I live in Can Tho. I study English. I like reading. I want to write clearly.';
  workspace = await ok(u.writer, workspacePath + '/draft', {
    revision: workspace.revision,
    key: key(),
    content,
    outline: 'Name, home, study and interests.',
  });
  const submit = { revision: workspace.revision, key: key() };
  workspace = await ok(u.writer, workspacePath + '/submissions', submit);
  assert.equal(
    (await ok(u.writer, workspacePath + '/submissions', submit)).history.length,
    1,
  );
  let queue = await ok(
    u.admin,
    '/api/assignments?queue=writing&status=waiting',
  );
  let job = queue.jobs.find(
    (j) => j.senderId === u.writer.id && j.attempt === 1,
  );
  assert.ok(job);
  const [[submission]] = await c.execute(
    'SELECT maBaiNop AS id FROM BaiNopViet WHERE hoSoBaiVietId=? AND soLanNop=1',
    [workspace.id],
  );
  const feedbackPath = '/api/feedback/submissions/' + submission.id;
  assert.equal((await call(u.teacher, feedbackPath)).status, 403);
  const deadline = new Date(Date.now() + 48 * 3600000).toISOString();
  async function assign(job, person) {
    return ok(u.admin, '/api/assignments/' + job.id + '/change', {
      action: 'assign',
      revision: job.revision,
      key: key(),
      assigneeId: person.id,
      dueAt: deadline,
      reason: 'Bản trình bày: giao đúng người xử lý.',
    });
  }
  await assign(job, u.teacher);
  assert.equal((await call(u.teacher2, feedbackPath)).status, 403);
  const detail = await ok(u.teacher, feedbackPath);
  const feedback = {
    strengths: 'You introduced yourself clearly.',
    priorities: 'Check sentence capitals before submitting again.',
    overall: 'Good first draft. Please revise once more.',
    criteria: detail.task.rubric.criteria.map((x) => ({
      criterionId: x.id,
      score: x.levels[0].score,
      comment: 'A first draft to improve.',
    })),
    inline: [],
  };
  const draftInput = { revision: 0, key: key(), feedback };
  await ok(u.teacher, feedbackPath + '/draft', draftInput);
  await ok(u.teacher, feedbackPath + '/draft', draftInput);
  assert.equal((await ok(u.writer, workspacePath)).history[0].feedback, null);
  const month = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 7);
  const reportPath = '/api/reports/mine?role=teacher&month=' + month;
  assert.equal((await ok(u.teacher, reportPath)).summary.graded, 0);
  const publish = { revision: 1, conclusion: 'revise' };
  await ok(u.teacher, feedbackPath + '/publish', publish);
  await ok(u.teacher, feedbackPath + '/publish', publish);
  assert.equal((await ok(u.teacher, reportPath)).summary.graded, 1);
  workspace = await ok(u.writer, workspacePath);
  assert.equal(workspace.status, 'CanChinhSua');
  assert.equal(workspace.history[0].feedback.overall, feedback.overall);
  workspace = await ok(u.writer, workspacePath + '/draft', {
    revision: workspace.revision,
    key: key(),
    content: content.replace(
      'I want to write clearly.',
      'I practise writing every week.',
    ),
    outline: workspace.outline,
  });
  workspace = await ok(u.writer, workspacePath + '/submissions', {
    revision: workspace.revision,
    key: key(),
  });
  assert.equal(workspace.history.length, 2);
  assert.equal(workspace.history[1].feedback.overall, feedback.overall);
  queue = await ok(u.admin, '/api/assignments?queue=writing&status=waiting');
  assert.ok(
    queue.jobs.some((j) => j.senderId === u.writer.id && j.attempt === 2),
  );
  check(
    'submission → admin assignment → private teacher draft → one publication → learner revision → new unassigned attempt → matching report',
  );
  const contexts = (await ok(u.teacher, '/api/authoring/lessons/contexts'))
    .units;
  const target = contexts.find(
    (x) => x.space === 'practice' && x.course === 'Writing 1' && x.number === 1,
  );
  assert.ok(target);
  const base = {
    prompt: '',
    paragraphs: [],
    options: [],
    groups: [],
    accepted: [],
    references: [],
  };
  const data = {
    title: 'DEMO · Practice: meet Minh',
    objective: 'Read a short text and choose its detail.',
    description:
      'Nội dung mẫu để kiểm tra phần mềm; không phải bộ Practice chính thức.',
    minutes: 3,
    centralText: {
      title: 'DEMO · Meet Minh',
      sentences: [
        { number: 1, text: 'Minh is a student.' },
        { number: 2, text: 'He likes drawing.' },
      ],
      notes: ['Nội dung minh họa riêng của bản demo.'],
    },
    activities: [
      {
        ...base,
        id: 'read',
        kind: 'reading',
        title: 'Read',
        paragraphs: ['Minh is a student. He likes drawing.'],
      },
      {
        ...base,
        id: 'choose',
        kind: 'choice',
        title: 'Choose',
        prompt: 'What does Minh like?',
        options: [
          { id: 'A', text: 'Drawing' },
          { id: 'B', text: 'Swimming' },
        ],
        accepted: ['A'],
        references: [2],
      },
    ],
  };
  let lesson = await ok(u.teacher, '/api/authoring/lessons', {
    unitId: target.id,
    key: key(),
  });
  const author = '/api/authoring/lessons/' + lesson.id,
    review = '/api/editorial/lessons/' + lesson.id;
  lesson = await ok(u.teacher, author + '/save', {
    revision: lesson.revision,
    key: key(),
    data,
  });
  lesson = await ok(u.teacher, author + '/submit', {
    revision: lesson.revision,
    key: key(),
  });
  assert.equal((await call(u.editor, review)).status, 403);
  queue = await ok(u.admin, '/api/assignments?queue=content&status=waiting');
  job = queue.jobs.find((j) => j.title === data.title && j.attempt === 1);
  assert.ok(job);
  await assign(job, u.editor);
  assert.equal((await call(u.editor2, review)).status, 403);
  lesson = await ok(u.editor, review + '/decision', {
    revision: lesson.revision,
    key: key(),
    decision: 'revise',
    note: 'Make the objective more specific.',
  });
  const revisedData = {
    ...data,
    objective: 'Identify the hobby in sentence 2.',
  };
  lesson = await ok(u.teacher, author + '/save', {
    revision: lesson.revision,
    key: key(),
    data: revisedData,
  });
  assert.equal((await ok(u.editor, review)).data.objective, data.objective);
  lesson = await ok(u.teacher, author + '/submit', {
    revision: lesson.revision,
    key: key(),
  });
  assert.equal((await call(u.editor, review)).status, 403);
  queue = await ok(u.admin, '/api/assignments?queue=content&status=waiting');
  job = queue.jobs.find((j) => j.title === data.title && j.attempt === 2);
  assert.ok(job);
  await assign(job, u.editor);
  lesson = await ok(u.editor, review + '/decision', {
    revision: lesson.revision,
    key: key(),
    decision: 'approve',
    note: 'Ready for the demonstration.',
  });
  const oldStudy = await ok(u.learner, '/api/learning/catalog');
  const publication = { revision: lesson.revision, key: key() };
  lesson = await ok(u.editor, review + '/publish', publication);
  await ok(u.editor, review + '/publish', publication);
  const practiceCatalog = await ok(
    u.learner,
    '/api/learning/catalog?space=practice',
  );
  const publishedLesson = practiceCatalog.courses
    .flatMap((x) => x.units)
    .flatMap((x) => x.lessons)
    .find((x) => x.title === data.title);
  assert.ok(publishedLesson);
  for (const person of [u.teacher, u.editor, u.admin]) {
    const staffCatalog = await ok(
      person,
      '/api/learning/catalog?space=practice',
    );
    assert.equal(
      staffCatalog.courses
        .flatMap((x) => x.units)
        .flatMap((x) => x.lessons)
        .find((x) => x.id === publishedLesson.id).access,
      'available',
    );
    await ok(
      person,
      '/api/learning/lessons/' + publishedLesson.id + '?space=practice',
    );
  }
  assert.equal(
    (
      await call(
        u.learner,
        '/api/learning/lessons/' + publishedLesson.id + '?space=study',
      )
    ).status,
    404,
  );
  await completeLesson(u.learner, publishedLesson.id, 'practice');
  assert.deepEqual(await ok(u.learner, '/api/learning/catalog'), oldStudy);
  assert.equal(
    JSON.stringify(
      await ok(
        u.learner,
        '/api/learning/lessons/' + publishedLesson.id + '?space=practice',
      ),
    ).includes('accepted'),
    false,
  );
  const editorialReport = await ok(
    u.editor,
    '/api/reports/mine?role=editor&month=' + month,
  );
  assert.equal(editorialReport.summary.revision, 1);
  assert.equal(editorialReport.summary.approved, 1);
  assert.equal(editorialReport.summary.published, 1);
  check(
    'content → assignment → revision and new assignment → approval/publication → independent Practice progress → correct editor report',
  );

  const taskAuthor = '/api/writing-authoring/drafts';
  const currentPracticeUnit = (await ok(u.teacher, taskAuthor + '/contexts')).units.find(
    (x) => x.space === 'practice' && x.course === target.course && x.number === target.number,
  );
  assert.ok(currentPracticeUnit);
  let practiceDraft = await ok(u.teacher, taskAuthor, {
    unitId: currentPracticeUnit.id,
    key: key(),
    inherit: false,
  });
  const taskPath = taskAuthor + '/' + practiceDraft.id;
  const taskReview = '/api/writing-editorial/drafts/' + practiceDraft.id;
  const title = 'DEMO · Practice: describe a hobby';
  practiceDraft = await ok(u.teacher, taskPath + '/save', {
    revision: practiceDraft.revision,
    key: key(),
    data: {
      ...practiceDraft.data,
      title,
      prompt: 'Describe a hobby you enjoy.',
      requirements: ['Explain why you enjoy the hobby.'],
    },
  });
  practiceDraft = await ok(u.teacher, taskPath + '/submit', {
    revision: practiceDraft.revision,
    key: key(),
  });
  queue = await ok(u.admin, '/api/assignments?queue=content&status=waiting');
  job = queue.jobs.find((item) => item.title === title && item.type === 'task');
  assert.ok(job);
  await assign(job, u.editor);
  practiceDraft = await ok(u.editor, taskReview + '/decision', {
    revision: practiceDraft.revision,
    key: key(),
    decision: 'approve',
    note: 'Ready.',
  });
  practiceDraft = await ok(u.editor, taskReview + '/publish', {
    revision: practiceDraft.revision,
    key: key(),
  });
  assert.equal(practiceDraft.published.submissionId, practiceDraft.history[0].id);
  const updatedPractice = await ok(u.writer, '/api/learning/catalog?space=practice');
  const unitWithTask = updatedPractice.courses.flatMap((course) => course.units)
    .find((item) => item.writingTask?.title === title);
  assert.ok(unitWithTask);
  for (const item of unitWithTask.lessons) await completeLesson(u.writer, item.id, 'practice');
  let practiceWorkspace = await ok(
    u.writer,
    '/api/writing/tasks/' + encodeURIComponent(unitWithTask.writingTask.id) + '/open?space=practice',
    {},
  );
  const practiceWorkspacePath = '/api/writing/workspaces/' + practiceWorkspace.id;
  practiceWorkspace = await ok(u.writer, practiceWorkspacePath + '/draft', {
    revision: practiceWorkspace.revision,
    key: key(),
    content: 'I like drawing because it helps me relax.',
    outline: '',
  });
  await ok(u.writer, practiceWorkspacePath + '/submissions', {
    revision: practiceWorkspace.revision,
    key: key(),
  });
  queue = await ok(u.admin, '/api/assignments?queue=writing&status=waiting&space=practice');
  job = queue.jobs.find((item) => item.senderId === u.writer.id && item.title === title);
  assert.ok(job);
  await assign(job, u.teacher);
  const [[practiceSubmission]] = await c.execute(
    'SELECT maBaiNop AS id FROM BaiNopViet WHERE hoSoBaiVietId=?',
    [practiceWorkspace.id],
  );
  const practiceFeedback = '/api/feedback/submissions/' + practiceSubmission.id;
  assert.equal((await ok(u.teacher, practiceFeedback)).task.rubric, null);
  await ok(u.teacher, practiceFeedback + '/draft', {
    revision: 0,
    key: key(),
    feedback: { ...feedback, criteria: [] },
  });
  await ok(u.teacher, practiceFeedback + '/publish', { revision: 1, conclusion: 'complete' });
  assert.equal((await ok(u.writer, practiceWorkspacePath)).history[0].feedback.overall, feedback.overall);
  check('optional Practice task is published from its approved submission and can be graded without a rubric');

  return {
    workspaceId: workspace.id,
    studyTaskId: 'writing-1-unit-1-docx-v4-writing',
    practiceLessonId: publishedLesson.id,
    studyLessonId: unit.lessons[1].id,
    unit,
  };
}
export async function prepareDemo(ctx, state) {
  const { ok, users: u, completeLesson } = ctx;
  for (const lesson of state.unit.lessons)
    await completeLesson(u.draft, lesson.id);
  let draft = await ok(
    u.draft,
    '/api/writing/tasks/' + state.studyTaskId + '/open',
    {},
  );
  await ok(u.draft, '/api/writing/workspaces/' + draft.id + '/draft', {
    revision: draft.revision,
    key: randomUUID(),
    content:
      'My name is Minh. I am a student. I live in Can Tho. I like drawing. I study English every week.',
    outline: 'Name, home, interests.',
  });
  const contexts = (await ok(u.teacher, '/api/authoring/lessons/contexts'))
    .units;
  const target = contexts.find(
    (x) => x.space === 'study' && x.course === 'Writing 1' && x.number === 1,
  );
  let lesson = await ok(u.teacher, '/api/authoring/lessons', {
    unitId: target.id,
    key: randomUUID(),
  });
  const base = {
    prompt: '',
    paragraphs: [],
    options: [],
    groups: [],
    accepted: [],
    references: [],
  };
  const data = {
    title: 'DEMO · Bài học chờ phân công',
    objective: 'Choose a complete sentence.',
    description: 'Bản gửi mẫu cho phần trình bày quy trình.',
    minutes: 3,
    activities: [
      {
        ...base,
        id: 'read',
        kind: 'reading',
        title: 'Read',
        paragraphs: ['A complete sentence has a subject and a verb.'],
      },
      {
        ...base,
        id: 'choice',
        kind: 'choice',
        title: 'Choose',
        prompt: 'Choose a complete sentence.',
        options: [
          { id: 'A', text: 'I study English.' },
          { id: 'B', text: 'My friend.' },
        ],
        accepted: ['A'],
      },
    ],
  };
  const path = '/api/authoring/lessons/' + lesson.id;
  lesson = await ok(u.teacher, path + '/save', {
    revision: lesson.revision,
    key: randomUUID(),
    data,
  });
  await ok(u.teacher, path + '/submit', {
    revision: lesson.revision,
    key: randomUUID(),
  });
  return { draftWorkspaceId: draft.id };
}
