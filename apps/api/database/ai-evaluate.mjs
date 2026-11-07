// Stage B: manual, resumable comparison on a fixed synthetic suite. No database.
import { config } from 'dotenv';
import { createHash } from 'node:crypto';
import { readFile, mkdir, writeFile, open, unlink } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildRequest, runCheck } from './ai-check.mjs';

const output = new URL('../../../artifacts/ai-evaluation/', import.meta.url);
export function buildJobs(suite, phase = 'all') {
  const jobs = [];
  for (const [name, promptVersion] of [
    ['baseline', 'stage-a-v1'],
    ['candidate', 'beginner-v2'],
    ['repeat', 'beginner-v2'],
  ]) {
    if (phase !== 'all' && phase !== name) continue;
    for (const item of suite.cases) {
      if (name === 'repeat' && !item.reference.repeat) continue;
      jobs.push({
        id: `${name}-${item.id}`,
        phase: name,
        promptVersion,
        sample: {
          ...item,
          prompt: suite.prompt,
          requirements: suite.requirements,
        },
      });
    }
  }
  return jobs;
}

export function assess(sample, report) {
  const reference = sample.reference;
  if (report.status !== 'passed')
    return {
      usableResponse: false,
      issueSpansCovered: 0,
      expectedIssueSpans: reference.issues?.length ?? 0,
    };
  const feedback = report.feedback;
  const score = (id) =>
    feedback.criteria.find((x) => x.criterionId === id)?.score;
  const covered = (reference.issues ?? []).filter((evidence) => {
    const start = sample.content.indexOf(evidence);
    if (start < 0) throw new Error('BAD_REFERENCE_SPAN');
    return feedback.inline.some(
      (x) => x.start <= start && x.end >= start + evidence.length,
    );
  });
  return {
    usableResponse: true,
    expectedIssueSpans: reference.issues?.length ?? 0,
    issueSpansCovered: covered.length,
    ...(reference.clean
      ? {
          cleanNoInline: feedback.inline.length === 0,
          cleanNoPriorities: feedback.priorities.trim() === '',
        }
      : {}),
    ...(reference.minAccuracy
      ? { diagnosticAccuracyRange: score('accuracy') >= reference.minAccuracy }
      : {}),
    ...(reference.maxTaskResponse
      ? {
          diagnosticTaskRange:
            score('task-response') <= reference.maxTaskResponse,
        }
      : {}),
    noRubricWithoutScores: sample.rubric
      ? null
      : feedback.criteria.length === 0,
    scores: Object.fromEntries(
      feedback.criteria.map((x) => [x.criterionId, x.score]),
    ),
    // Coverage only checks location, not whether the explanation/correction is right.
    coveredEvidence: covered,
  };
}

export function summarize(records) {
  const phases = {};
  for (const phase of ['baseline', 'candidate', 'repeat']) {
    const rows = records.filter((x) => x.phase === phase);
    const usable = rows.filter((x) => x.assessment.usableResponse);
    const clean = rows.filter((x) => x.sample.reference.clean);
    phases[phase] = {
      cases: rows.length,
      validResponses: usable.length,
      cleanCases: clean.length,
      cleanWithoutInline: clean.filter(
        (x) => x.assessment.cleanNoInline === true,
      ).length,
      cleanWithoutPriorities: clean.filter(
        (x) => x.assessment.cleanNoPriorities === true,
      ).length,
      issueSpans: rows.reduce(
        (sum, x) => sum + x.assessment.expectedIssueSpans,
        0,
      ),
      issueSpansCovered: rows.reduce(
        (sum, x) => sum + x.assessment.issueSpansCovered,
        0,
      ),
      tokens: rows.reduce(
        (sum, x) => sum + (x.report.usage?.total_tokens ?? 0),
        0,
      ),
    };
  }
  const stability = records
    .filter((x) => x.phase === 'repeat')
    .map((repeat) => {
      const first = records.find(
        (x) => x.phase === 'candidate' && x.sample.id === repeat.sample.id,
      );
      return {
        caseId: repeat.sample.id,
        bothValid:
          !!first?.assessment.usableResponse &&
          repeat.assessment.usableResponse,
        sameScores:
          !!first?.assessment.usableResponse &&
          repeat.assessment.usableResponse &&
          Object.keys(first.assessment.scores).every(
            (key) =>
              first.assessment.scores[key] === repeat.assessment.scores[key],
          ),
        firstScores: first?.assessment.scores ?? null,
        repeatScores: repeat.assessment.scores ?? null,
      };
    });
  return { phases, stability };
}

async function main() {
  const args = process.argv.slice(2);
  const allowed = [
    '--live',
    '--summary',
    '--phase=all',
    '--phase=baseline',
    '--phase=candidate',
    '--phase=repeat',
  ];
  if (
    args.some((x) => !allowed.includes(x)) ||
    args.filter((x) => x.startsWith('--phase=')).length > 1
  )
    throw new Error('INVALID_ARGUMENTS');
  const live = args.includes('--live');
  if (live && args.includes('--summary')) throw new Error('INVALID_ARGUMENTS');
  const phase = args.find((x) => x.startsWith('--phase='))?.slice(8) ?? 'all';
  const suite = JSON.parse(
    await readFile(
      new URL('./content/ai-writing-evaluation-v1.json', import.meta.url),
      'utf8',
    ),
  );
  const rubric = JSON.parse(
    await readFile(
      new URL('./content/paragraph-writing-v1.json', import.meta.url),
      'utf8',
    ),
  );
  if (
    suite.syntheticOnly !== true ||
    suite.expertReviewed !== false ||
    suite.cases.length !== 16
  )
    throw new Error('UNEXPECTED_SUITE');
  const allJobs = buildJobs(suite);
  const jobs = buildJobs(suite, phase);
  const hash = (job) =>
    createHash('sha256')
      .update(
        JSON.stringify({
          suiteVersion: suite.version,
          sample: job.sample,
          request: buildRequest(job.sample, rubric, job.promptVersion),
        }),
      )
      .digest('hex');
  await mkdir(output, { recursive: true });
  if (!live && !args.includes('--summary')) {
    console.log(
      JSON.stringify(
        {
          mode: 'preflight',
          cases: suite.cases.length,
          plannedCalls: jobs.length,
          requests: 0,
          reference: suite.referenceAuthor,
          expertReviewed: false,
          phase,
        },
        null,
        2,
      ),
    );
    return;
  }
  config({
    path: fileURLToPath(new URL('../.env', import.meta.url)),
    quiet: true,
  });
  const records = [];
  for (const job of allJobs) {
    try {
      const record = JSON.parse(
        await readFile(new URL(`${job.id}.json`, output), 'utf8'),
      );
      if (record.inputHash !== hash(job)) throw new Error('STALE_RESULT');
      records.push(record);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  const persistSummary = async () => {
    const summary = {
      suiteVersion: suite.version,
      updatedAt: new Date().toISOString(),
      referenceAuthor: suite.referenceAuthor,
      expertReviewed: false,
      allPlannedCalls: allJobs.length,
      recordedCalls: records.length,
      complete: records.length === allJobs.length,
      ...summarize(records),
      limitation:
        'Span coverage and score ranges are diagnostic checks, not independently rated grading accuracy.',
    };
    await writeFile(
      new URL('summary.json', output),
      JSON.stringify(summary, null, 2) + '\n',
    );
    return summary;
  };
  if (args.includes('--summary')) {
    console.log(JSON.stringify(await persistSummary(), null, 2));
    return;
  }
  const lockPath = new URL('live.lock', output);
  const lock = await open(lockPath, 'wx');
  try {
    await lock.writeFile(
      JSON.stringify({ pid: process.pid, startedAt: new Date().toISOString() }),
    );
    const pending = jobs.filter((job) => !records.some((x) => x.id === job.id));
    console.log(
      `Còn ${pending.length}/${jobs.length} lượt trong nhóm ${phase}; kết quả đã lưu được giữ, không tự gọi lại.`,
    );
    for (let index = 0; index < pending.length; index++) {
      const job = pending[index];
      const spent = records.reduce(
        (sum, x) => sum + (x.report.usage?.total_tokens ?? 0),
        0,
      );
      if (records.length >= 40 || spent + 4000 > 70000)
        throw new Error('LOCAL_BUDGET_REACHED');
      const report = await runCheck({
        live: true,
        caseId: job.sample.id,
        sample: job.sample,
        promptVersion: job.promptVersion,
        environment: process.env,
        rubric,
      });
      const record = {
        ...job,
        inputHash: hash(job),
        report,
        assessment: assess(job.sample, report),
      };
      await writeFile(
        new URL(`${job.id}.json`, output),
        JSON.stringify(record, null, 2) + '\n',
      );
      records.push(record);
      await persistSummary();
      console.log(
        JSON.stringify({
          job: job.id,
          status: report.status,
          error: report.error,
          durationMs: report.durationMs,
          tokens: report.usage?.total_tokens,
        }),
      );
      if (
        report.status === 'blocked' ||
        (report.error && report.error !== 'INVALID_FEEDBACK')
      )
        throw new Error('REQUEST_FAILED_STOPPED');
      // Space calls for the Free-plan token/minute limit; no automatic retries.
      if (index < pending.length - 1)
        await new Promise((resolve) => setTimeout(resolve, 25000));
    }
    console.log(JSON.stringify(await persistSummary(), null, 2));
  } finally {
    await lock.close();
    await unlink(lockPath);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main().catch((error) => {
    const safe = [
      'INVALID_ARGUMENTS',
      'UNEXPECTED_SUITE',
      'STALE_RESULT',
      'LOCAL_BUDGET_REACHED',
      'REQUEST_FAILED_STOPPED',
    ];
    console.error(
      safe.includes(error.message)
        ? error.message
        : 'EVALUATION_SETUP_OR_LOCK_ERROR',
    );
    process.exitCode = 1;
  });
