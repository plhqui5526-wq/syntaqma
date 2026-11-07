import { createServer, request } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, extname, sep } from 'node:path';
import { acceptanceContext } from './acceptance-context.mjs';
import { acceptanceScenario, prepareDemo } from './acceptance-scenario.mjs';
import { GroqFeedbackProvider } from '../dist/ai-feedback/groq-feedback.provider.js';
import { assignSource } from './assignment-fixture.mjs';
const aiMock = process.argv.includes('--ai-mock');
const origin = 'http://127.0.0.1:5190';
let context, server;
try {
  // A normal demo must not inherit the private runtime's real AI connection.
  // --ai-mock explicitly enables only the local substitute below.
  process.env.AI_FEEDBACK_ENABLED = 'false';
  context = await acceptanceContext(origin);
  const state = await acceptanceScenario(context);
  await prepareDemo(context, state);
  if (aiMock) {
    process.env.AI_FEEDBACK_ENABLED = 'true';
    process.env.AI_FREE_TIER_CONFIRMED = 'true';
    process.env.GROQ_API_KEY = 'synthetic-demo-key';
    context.app.get(GroqFeedbackProvider).generate = async (input) => {
      await new Promise((resolve) => setTimeout(resolve, 1800));
      return {
        feedback: {
          strengths:
            'Bài viết giới thiệu được thông tin cá nhân bằng các câu ngắn.',
          priorities:
            'Kiểm tra sự hòa hợp chủ ngữ và động từ; đọc lại dấu câu.',
          overall:
            'Đây là gợi ý AI giả lập để kiểm tra giao diện. Giáo viên cần đối chiếu từng nhận xét với bài viết.',
          criteria: (input.task.rubric?.criteria ?? []).map((x) => ({
            criterionId: x.id,
            score: x.levels[0].score,
            comment: 'Mức minh họa; cần giáo viên đánh giá lại.',
          })),
          inline: [],
        },
        usage: { input: null, output: null, total: null },
      };
    };
    // The acceptance scenario leaves the writer's second attempt waiting.
    const [[submission]] = await context.c.execute(
      'SELECT maBaiNop AS id FROM BaiNopViet WHERE hoSoBaiVietId=? AND soLanNop=2',
      [state.workspaceId],
    );
    await assignSource(
      context.c,
      context.app,
      context.users.admin,
      'writing',
      submission.id,
      context.users.teacher.id,
    );
  }
  const root = resolve(
    fileURLToPath(new URL('../../web/dist/', import.meta.url)),
  );
  await new Promise((done, reject) => {
    server = createServer(async (req, res) => {
      try {
        if (
          req.url === '/__demo/stop' &&
          req.method === 'POST' &&
          req.headers['x-syntaqma-demo'] === '1'
        ) {
          res.end('Demo stopped');
          server.close(done);
          return;
        }
        if (req.url.startsWith('/api/')) {
          const upstream = request(
            new URL(req.url, context.apiOrigin),
            {
              method: req.method,
              headers: {
                ...req.headers,
                host: new URL(context.apiOrigin).host,
              },
            },
            (response) => {
              res.writeHead(response.statusCode ?? 502, response.headers);
              response.pipe(res);
            },
          );
          upstream.on('error', () => {
            if (!res.headersSent)
              res.writeHead(502, { 'content-type': 'application/json' });
            res.end(
              JSON.stringify({ message: 'Không kết nối được API demo.' }),
            );
          });
          req.pipe(upstream);
          return;
        }
        let path = resolve(
          root,
          '.' + decodeURIComponent(req.url.split('?')[0]),
        );
        if (!path.startsWith(root + sep) || !extname(path))
          path = resolve(root, 'index.html');
        const types = {
          '.html': 'text/html; charset=utf-8',
          '.js': 'text/javascript',
          '.css': 'text/css',
          '.svg': 'image/svg+xml',
          '.woff2': 'font/woff2',
        };
        let content = await readFile(path);
        if (extname(path) === '.html')
          content = Buffer.from(
            content
              .toString('utf8')
              .replace(
                '<title>Syntaqma</title>',
                '<title>DEMO · Syntaqma</title>',
              )
              .replace(
                '<body>',
                '<body><aside role="note" style="padding:8px 12px;text-align:center;background:#fff0d8;color:#79501e;font:14px system-ui">Bản trình bày Syntaqma · Dữ liệu mẫu' +
                  (aiMock ? ' · AI giả lập · Không gửi tới Groq' : '') +
                  '</aside>',
              ),
          );
        res.writeHead(200, {
          'content-type': types[extname(path)] ?? 'application/octet-stream',
          'cache-control': 'no-store',
        });
        res.end(content);
      } catch {
        if (!res.headersSent) res.writeHead(404);
        res.end('Không tìm thấy tài nguyên demo.');
      }
    });
    server.on('error', reject);
    process.once('SIGINT', () => server.close(done));
    process.once('SIGTERM', () => server.close(done));
    server.listen(5190, '127.0.0.1', () => {
      console.log('Demo sẵn sàng: ' + origin + '/login');
      console.log(
        'Tài khoản: docs/demo-guide.md · Tắt bằng Ctrl+C để dọn dữ liệu mẫu.',
      );
    });
  });
} catch (error) {
  console.error(error.sqlMessage ? `MySQL: ${error.code}` : error.stack);
  process.exitCode = 1;
} finally {
  if (server?.listening) server.close();
  if (context) await context.close();
  console.log('Đã đóng và dọn dữ liệu demo.');
}
