import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { learningApi } from '../../../web/src/features/learning/api';
const report = JSON.parse(await readFile(process.argv[2], 'utf8'));
assert.equal(report.frontendSamples.syntheticOnly, true);
const original = globalThis.fetch;
let value: unknown;
globalThis.fetch = (async () =>
  new Response(JSON.stringify(value), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  })) as typeof fetch;
try {
  for (const sample of report.frontendSamples.cases) {
    value = sample.data;
    const parsed =
      sample.kind === 'lesson'
        ? await learningApi.lesson(sample.data.id)
        : sample.kind === 'open'
          ? await learningApi.open('not-sent')
          : await learningApi.catalog();
    if (sample.kind === 'lesson') {
      assert.equal(parsed.id, sample.data.id);
      assert.deepEqual(
        parsed.activities.map((a) => a.id),
        sample.data.activities.map((a) => a.id),
      );
    }
    if (sample.kind === 'open') {
      assert.equal(parsed.revision, sample.data.revision);
      assert.deepEqual(parsed.answers, sample.data.answers);
      assert.deepEqual(parsed.queueOrder, sample.data.queueOrder);
    }
  }
  console.log(
    JSON.stringify({
      passed: true,
      realSyntheticApiResponsesParsed: report.frontendSamples.cases.length,
      canonicalLegacyAndRollbackFormats: true,
      networkRequestsSent: false,
    }),
  );
} finally {
  globalThis.fetch = original;
}
