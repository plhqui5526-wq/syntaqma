import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { buildJobs, assess, summarize } from './ai-evaluate.mjs';
import { buildRequest, runCheck } from './ai-check.mjs';

const suite = JSON.parse(
  await readFile(
    new URL('./content/ai-writing-evaluation-v1.json', import.meta.url),
  ),
);
const rubric = JSON.parse(
  await readFile(
    new URL('./content/paragraph-writing-v1.json', import.meta.url),
  ),
);

test('both prompts evaluate identical essays and do not receive reference answers', () => {
  const jobs = buildJobs(suite);
  assert.equal(jobs.length, 36);
  for (const item of suite.cases) {
    const pair = jobs.filter(
      (job) => job.sample.id === item.id && job.phase !== 'repeat',
    );
    const requests = pair.map((job) =>
      buildRequest(job.sample, rubric, job.promptVersion),
    );
    assert.equal(
      requests[0].messages[1].content,
      requests[1].messages[1].content,
    );
    assert.equal(
      JSON.parse(requests[0].messages[1].content).reference,
      undefined,
    );
    for (const evidence of item.reference.issues ?? [])
      assert.ok(item.content.includes(evidence));
  }
});

test('failed responses remain in the denominator and cannot count as clean successes', () => {
  const job = buildJobs(suite, 'candidate')[0];
  const report = { status: 'failed' };
  const record = { ...job, report, assessment: assess(job.sample, report) };
  const summary = summarize([record]).phases.candidate;
  assert.equal(summary.cases, 1);
  assert.equal(summary.validResponses, 0);
  assert.equal(summary.cleanCases, 1);
  assert.equal(summary.cleanWithoutInline, 0);
});

test('coverage requires a quote to contain the entire annotated error span', () => {
  const sample = suite.cases.find((x) => x.id === 'four-errors');
  const start = sample.content.indexOf('likes');
  const report = {
    status: 'passed',
    feedback: {
      criteria: [],
      priorities: '',
      inline: [{ start, end: start + 5 }],
    },
  };
  assert.equal(assess(sample, report).issueSpansCovered, 1);
  report.feedback.inline[0].end--;
  assert.equal(assess(sample, report).issueSpansCovered, 0);
});

test('stability detects changed criterion scores and failed repeat requests', () => {
  const sample = suite.cases[0];
  const record = (phase, score) => ({
    phase,
    sample,
    report: {},
    assessment: {
      usableResponse: true,
      expectedIssueSpans: 0,
      issueSpansCovered: 0,
      scores: { accuracy: score },
    },
  });
  assert.equal(
    summarize([record('candidate', 4), record('repeat', 3)]).stability[0]
      .sameScores,
    false,
  );
  const repeated = record('repeat', 4);
  repeated.assessment.usableResponse = false;
  assert.equal(
    summarize([record('candidate', 4), repeated]).stability[0].sameScores,
    false,
  );
});

test('candidate preflight stays offline and rejects unknown prompt versions', async () => {
  const job = buildJobs(suite, 'candidate')[0];
  const report = await runCheck({
    live: false,
    caseId: job.sample.id,
    sample: job.sample,
    promptVersion: job.promptVersion,
    rubric,
    environment: {},
    send: () => assert.fail('Preflight sent a request'),
  });
  assert.equal(report.networkRequests, 0);
  assert.equal(report.promptVersion, 'beginner-v2');
  assert.throws(
    () => buildRequest(job.sample, rubric, 'unknown'),
    /UNKNOWN_PROMPT/,
  );
});
