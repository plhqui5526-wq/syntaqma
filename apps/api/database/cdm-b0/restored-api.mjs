import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { requireOwned } from './safety.mjs';
import { stableContract } from './fixture.mjs';

export async function verifyRestoredApi(target, meta, cases) {
  await requireOwned(target);
  const original = Object.fromEntries(
    ['DATABASE_URL', 'WEB_ORIGIN', 'AI_FEEDBACK_ENABLED'].map((key) => [
      key,
      process.env[key],
    ]),
  );
  process.env.DATABASE_URL = target.url.toString();
  process.env.AI_FEEDBACK_ENABLED = 'false';
  process.env.WEB_ORIGIN = 'http://127.0.0.1:5191';
  let app;
  try {
    const require = createRequire(
      new URL('../../package.json', import.meta.url),
    );
    const { Test } = require('@nestjs/testing');
    const { AppModule } = await import('../../dist/app.module.js');
    const { MailService } = await import('../../dist/auth/mail.service.js');
    const { GroqFeedbackProvider } =
      await import('../../dist/ai-feedback/groq-feedback.provider.js');
    const { SessionService } =
      await import('../../dist/auth/session.service.js');
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(MailService)
      .useValue({
        assertConfigured() {},
        sendVerification() {
          throw new Error('B0 forbids real email');
        },
      })
      .overrideProvider(GroqFeedbackProvider)
      .useValue({
        isEnabled: () => false,
        generate() {
          throw new Error('B0 forbids real AI calls');
        },
      })
      .compile();
    app = module.createNestApplication({ logger: false });
    await app.listen(0, '127.0.0.1');
    const origin = await app.getUrl(),
      cookies = {};
    for (const [key, user] of Object.entries(meta.users))
      cookies[key] =
        'syntaqma_session=' +
        (await app.get(SessionService).create(user.id, {})).token;
    for (const item of cases) {
      const r = await fetch(origin + item.path, {
        headers: { Cookie: cookies[item.user] },
      });
      assert.equal(r.status, 200, item.label);
      assert.deepEqual(
        stableContract(await r.json()),
        stableContract(item.data),
        item.label,
      );
    }
    for (const partial of meta.partials) {
      const user = Object.keys(meta.users).find(
        (key) => meta.users[key].id === partial.userId,
      );
      assert.ok(user, 'Partial learner must belong to the synthetic fixture.');
      const response = await fetch(
        origin +
          '/api/learning/lessons/' +
          encodeURIComponent(partial.lessonId) +
          '/open?space=study',
        {
          method: 'POST',
          headers: {
            Cookie: cookies[user],
            Origin: 'http://127.0.0.1:5191',
            'X-Syntaqma-Request': '1',
            'Content-Type': 'application/json',
          },
          body: '{}',
        },
      );
      assert.equal(response.status, 200, partial.mode);
      assert.deepEqual(await response.json(), partial.state, partial.mode);
    }
    return { cases: cases.length, resumedLessons: meta.partials.length };
  } finally {
    if (app) await app.close();
    for (const [key, value] of Object.entries(original)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}
