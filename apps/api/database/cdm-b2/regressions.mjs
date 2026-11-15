import assert from 'node:assert/strict';
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { databaseUrl } from '../connection.mjs';
import { createScratch, closeScratch } from '../cdm-b0/safety.mjs';
const application = databaseUrl();
const api = new URL('../../', import.meta.url),
  cache = new URL(
    '../../node_modules/.cache/b2-20261110/regression-api/',
    import.meta.url,
  );
await mkdir(cache, { recursive: true });
await cp(new URL('../', import.meta.url), new URL('database/', cache), {
  recursive: true,
});
await cp(
  new URL('../../node_modules/.cache/b2-20261110/dist/', import.meta.url),
  new URL('dist/', cache),
  { recursive: true },
);
await cp(
  new URL('../../package.json', import.meta.url),
  new URL('package.json', cache),
);
const reportDir = new URL(
  `../../../../artifacts/verification/cdm-b2/regressions-${Date.now()}/`,
  import.meta.url,
);
await mkdir(reportDir, { recursive: true });
const report = {
  scope:
    'Existing regression scripts on isolated B2 build and owned empty test DB only',
  applicationDdlOrDmlIssued: false,
  scripts: [],
};
let target;
try {
  for (const name of process.argv.slice(2).length
    ? process.argv.slice(2)
    : [
        'auth',
        'administration',
        'learning',
        'writing',
        'feedback',
        'ai-feedback',
        'authoring',
        'writing-authoring',
        'reports',
        'acceptance',
      ]) {
    target = await createScratch(application, true);
    const child = spawn(
      process.execPath,
      ['database/' + name + '.integration.mjs'],
      {
        cwd: fileURLToPath(cache),
        env: {
          ...process.env,
          DATABASE_URL: application.toString(),
          TEST_DATABASE_URL: target.url.toString(),
          SHADOW_DATABASE_URL: target.url.toString(),
          AI_FEEDBACK_ENABLED: 'false',
          GROQ_API_KEY: '',
          SMTP_USER: '',
          SMTP_PASS: '',
        },
        stdio: ['ignore', 'pipe', 'pipe'],
      },
    );
    let log = '';
    child.stdout.on('data', (b) => (log += b));
    child.stderr.on('data', (b) => (log += b));
    const code = await new Promise((resolve, reject) => {
      child.on('error', reject);
      child.on('exit', resolve);
    });
    await writeFile(new URL(name + '.log', reportDir), log);
    const item = {
      name,
      exitCode: code,
      passedGroups: (log.match(/^PASS /gm) ?? []).length,
    };
    report.scripts.push(item);
    console.log(JSON.stringify(item));
    await closeScratch(target);
    target = null;
    assert.equal(code, 0, name + ' regression failed');
  }
  report.passed = true;
} catch (e) {
  report.passed = false;
  report.failure = e.message;
  process.exitCode = 1;
} finally {
  if (target) await closeScratch(target);
  await writeFile(
    new URL('result.json', reportDir),
    JSON.stringify(report, null, 2),
  );
  console.log(
    JSON.stringify({
      passed: report.passed,
      report: fileURLToPath(new URL('result.json', reportDir)),
      failure: report.failure,
    }),
  );
}
