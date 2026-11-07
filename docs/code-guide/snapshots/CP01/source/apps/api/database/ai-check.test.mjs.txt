import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import {
  buildRequest,
  runCheck,
  samples,
  validateFeedback,
} from './ai-check.mjs';

const rubric = JSON.parse(
  await readFile(
    new URL('./content/paragraph-writing-v1.json', import.meta.url),
  ),
);
const environment = {
  GROQ_API_KEY: 'synthetic-test-key-never-valid',
  AI_FREE_TIER_CONFIRMED: 'true',
};
function feedback(withRubric = true) {
  return {
    strengths: 'Có các ý liên quan đến đề.',
    priorities: 'Kiểm tra sự hòa hợp chủ ngữ và động từ.',
    overall: 'Nhận xét mẫu trong kiểm thử, không phải kết quả AI thật.',
    criteria: withRubric
      ? rubric.criteria.map((c) => ({
          criterionId: c.code,
          score: 2,
          comment: 'Mẫu.',
        }))
      : [],
    inline: [{ quote: 'I likes drawing', comment: 'Dùng I like drawing.' }],
  };
}
function completion(value, finishReason = 'stop') {
  return new Response(
    JSON.stringify({
      model: 'openai/gpt-oss-120b',
      choices: [
        {
          finish_reason: finishReason,
          message: { content: JSON.stringify(value) },
        },
      ],
      usage: { prompt_tokens: 900, completion_tokens: 500, total_tokens: 1400 },
    }),
    { status: 200 },
  );
}

test('preflight never sends a request or reveals the configured key', async () => {
  const result = await runCheck({
    live: false,
    caseId: 'errors',
    rubric,
    environment,
    send: () => assert.fail('Preflight contacted the provider'),
  });
  assert.equal(result.status, 'prepared');
  assert.equal(result.networkRequests, 0);
  assert.ok(!JSON.stringify(result).includes(environment.GROQ_API_KEY));
});

test('live is blocked without either a key or the Free-plan confirmation', async () => {
  for (const config of [
    { AI_FREE_TIER_CONFIRMED: 'true' },
    { GROQ_API_KEY: 'test' },
  ]) {
    const result = await runCheck({
      live: true,
      caseId: 'errors',
      rubric,
      environment: config,
      send: () => assert.fail('Invalid configuration contacted the provider'),
    });
    assert.equal(result.status, 'blocked');
    assert.equal(result.networkRequests, 0);
  }
});

test('an arbitrary model cannot change the fixed test destination or model', async () => {
  const result = await runCheck({
    live: true,
    caseId: 'errors',
    rubric,
    environment: { ...environment, GROQ_TEST_MODEL: 'some-other-model' },
    send: () => assert.fail('Disallowed model contacted the provider'),
  });
  assert.equal(result.error, 'MODEL_NOT_ALLOWED');
});

test('request uses only fixed synthetic content with no tools or account metadata', () => {
  const body = buildRequest(samples.errors, rubric);
  assert.equal(body.response_format.json_schema.strict, true);
  assert.equal(body.tools, undefined);
  assert.equal(body.user, undefined);
  assert.equal(body.stream, false);
  assert.equal(JSON.parse(body.messages[1].content).synthetic, true);
  assert.equal(
    JSON.parse(body.messages[1].content).essay,
    samples.errors.content,
  );
});

test('a successful response records usage and resolves quotes against the essay', async () => {
  let calls = 0;
  const result = await runCheck({
    live: true,
    caseId: 'errors',
    rubric,
    environment,
    send: async (url, options) => {
      calls++;
      assert.equal(url, 'https://api.groq.com/openai/v1/chat/completions');
      assert.equal(options.redirect, 'error');
      return completion(feedback());
    },
  });
  assert.equal(calls, 1);
  assert.equal(result.status, 'passed');
  assert.equal(result.usage.total_tokens, 1400);
  assert.equal(result.qualityReviewedByHuman, false);
  const item = result.feedback.inline[0];
  assert.equal(samples.errors.content.slice(item.start, item.end), item.quote);
});

test('unknown/duplicate criteria, invented scores and extra fields are rejected', () => {
  for (const change of [
    (x) => {
      x.criteria[0].criterionId = 'invented';
    },
    (x) => {
      x.criteria[1].criterionId = x.criteria[0].criterionId;
    },
    (x) => {
      x.criteria[0].score = 10;
    },
    (x) => {
      x.publish = true;
    },
  ]) {
    const value = feedback();
    change(value);
    assert.throws(
      () => validateFeedback(value, samples.errors, rubric),
      /INVALID_FEEDBACK/,
    );
  }
});

test('missing rubric cannot generate criterion scores', () => {
  const value = feedback(false);
  value.inline = [];
  assert.equal(
    validateFeedback(value, samples['no-rubric'], rubric).criteria.length,
    0,
  );
  assert.throws(
    () => validateFeedback(feedback(), samples['no-rubric'], rubric),
    /INVALID_FEEDBACK/,
  );
});

test('nonexistent or ambiguous quotes cannot be attached to the essay', () => {
  const value = feedback();
  value.inline[0].quote = 'not in this essay';
  assert.throws(
    () => validateFeedback(value, samples.errors, rubric),
    /INVALID_FEEDBACK/,
  );
  value.inline[0].quote = 'I';
  assert.throws(
    () => validateFeedback(value, samples.errors, rubric),
    /INVALID_FEEDBACK/,
  );
});

test('429 is not retried and the provider error body is not persisted', async () => {
  let calls = 0;
  const result = await runCheck({
    live: true,
    caseId: 'errors',
    rubric,
    environment,
    send: async () => {
      calls++;
      return new Response(environment.GROQ_API_KEY, {
        status: 429,
        headers: { 'retry-after': '60' },
      });
    },
  });
  assert.equal(calls, 1);
  assert.equal(result.error, 'HTTP_429');
  assert.equal(result.limits['retry-after'], '60');
  assert.ok(!JSON.stringify(result).includes(environment.GROQ_API_KEY));
});

test('truncated output and network error details are never accepted as feedback', async () => {
  const truncated = await runCheck({
    live: true,
    caseId: 'errors',
    rubric,
    environment,
    send: async () => completion(feedback(), 'length'),
  });
  assert.equal(truncated.error, 'INCOMPLETE_OR_REFUSED_RESPONSE');
  assert.equal(truncated.feedback, undefined);
  const failed = await runCheck({
    live: true,
    caseId: 'errors',
    rubric,
    environment,
    send: async () => {
      throw new Error(environment.GROQ_API_KEY);
    },
  });
  assert.equal(failed.error, 'NETWORK_OR_RESPONSE_ERROR');
  assert.ok(!JSON.stringify(failed).includes(environment.GROQ_API_KEY));
});
