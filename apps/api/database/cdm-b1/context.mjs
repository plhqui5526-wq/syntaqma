import { createRequire } from 'node:module';
import { requireOwned } from '../cdm-b0/safety.mjs';

export async function testContext(target, options = {}) {
  await requireOwned(target);
  const original = Object.fromEntries(
    ['DATABASE_URL', 'WEB_ORIGIN', 'AI_FEEDBACK_ENABLED'].map((k) => [
      k,
      process.env[k],
    ]),
  );
  process.env.DATABASE_URL = target.url.toString();
  process.env.WEB_ORIGIN = 'http://127.0.0.1:5192';
  process.env.AI_FEEDBACK_ENABLED = 'false';
  const require = createRequire(new URL('../../package.json', import.meta.url));
  const { Test } = require('@nestjs/testing');
  const dist = options.dist ?? new URL('../../dist/', import.meta.url);
  const fromDist = (path) => import(new URL(path, dist));
  const { AppModule } = await fromDist('app.module.js');
  const { MailService } = await fromDist('auth/mail.service.js');
  const { GroqFeedbackProvider } = await fromDist(
    'ai-feedback/groq-feedback.provider.js',
  );
  const { SessionService } = await fromDist('auth/session.service.js');
  const { DatabaseService } = await fromDist('database/database.service.js');
  let hold = null;
  const mail = {
    sent: [],
    fail: false,
    assertConfigured() {},
    async sendVerification(email, id, token) {
      if (this.fail) throw new Error('B1 synthetic SMTP outage');
      this.sent.push({ email, id, token });
      if (hold) {
        const h = hold;
        hold = null;
        h.entered();
        await h.wait;
      }
    },
    holdNext() {
      let entered, release;
      const started = new Promise((resolve) => {
          entered = resolve;
        }),
        wait = new Promise((resolve) => {
          release = resolve;
        });
      hold = { entered, wait };
      return { started, release };
    },
  };
  const module = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(MailService)
    .useValue(mail)
    .overrideProvider(GroqFeedbackProvider)
    .useValue({
      isEnabled: () => false,
      generate() {
        throw new Error('B1 real AI disabled');
      },
    })
    .compile();
  const app = module.createNestApplication({ logger: false });
  // Synthetic clients use distinct IPs so invalid-input tests don't consume
  // another scenario's rate budget. Actual request guards remain installed.
  app.getHttpAdapter().getInstance().set('trust proxy', 'loopback');
  await app.listen(0, '127.0.0.1');
  const origin = await app.getUrl();
  const defaultHeaders = options.canonical
    ? { 'X-Syntaqma-Content-Ids': 'pk' }
    : {};
  async function call(path, body, cookie, options = {}) {
    const response = await fetch(origin + path, {
      method: body === undefined ? 'GET' : 'POST',
      signal: options.signal,
      headers: {
        ...(body === undefined
          ? {}
          : {
              'Content-Type': 'application/json',
              'X-Syntaqma-Request': '1',
              Origin: process.env.WEB_ORIGIN,
            }),
        ...(cookie ? { Cookie: cookie } : {}),
        'X-Forwarded-For': options.client ?? '192.0.2.1',
        ...(options.canonical === false ? {} : defaultHeaders),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return {
      status: response.status,
      data: response.status === 204 ? null : await response.json(),
      cookie: response.headers.get('set-cookie')?.split(';')[0] ?? null,
    };
  }
  return {
    app,
    mail,
    call,
    database: app.get(DatabaseService),
    origin,
    async cookie(userId) {
      return (
        'syntaqma_session=' +
        (await app.get(SessionService).create(userId, {})).token
      );
    },
    async close() {
      await app.close();
      for (const [k, v] of Object.entries(original)) {
        if (v === undefined) delete process.env[k];
        else process.env[k] = v;
      }
    },
  };
}
