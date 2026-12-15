import { setTimeout as delay } from 'node:timers/promises';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import {
  openTestDatabase,
  databaseUrl,
  quoteIdentifier,
} from './connection.mjs';
import { databaseTables, readMigrations } from './schema.mjs';
import { runMigrations } from './migrate.mjs';
import { seedAccess, seedCourses } from './seed.mjs';
import { importUnit, readUnitPackage } from './import-unit.mjs';
import { importWritingRubric } from './import-writing-rubric.mjs';
import { AppModule } from '../dist/app.module.js';
import { SessionService } from '../dist/auth/session.service.js';
import { createTestSession } from './test-session.mjs';
import { MailService } from '../dist/auth/mail.service.js';
const require = createRequire(new URL('../package.json', import.meta.url));
const { Test } = require('@nestjs/testing');
const argon2 = require('argon2');
export const demoPassword = 'Syntaqma-Demo-2026!';
export async function acceptanceContext(webOrigin = 'http://127.0.0.1:5190') {
  const originalUrl = databaseUrl().toString();
  let c,
    app,
    owned = false,
    locked = false,
    closed = false;
  async function close() {
    if (closed) return;
    closed = true;
    try {
      if (app) await app.close();
    } finally {
      if (c) {
        try {
          if (owned) {
            const names = (await readMigrations()).flatMap(({ sql }) =>
              [...sql.matchAll(/CREATE TABLE `([^`]+)`/g)].map((m) => m[1]),
            );
            await c.query('SET FOREIGN_KEY_CHECKS=0');
            try {
              for (const name of [...names, '_SyntaqmaMigration'])
                await c.query(`DROP TABLE IF EXISTS ${quoteIdentifier(name)}`);
            } finally {
              await c.query('SET FOREIGN_KEY_CHECKS=1');
            }
          }
          if (locked)
            await c.execute('SELECT RELEASE_LOCK(?)', [
              'syntaqma:foundation-test',
            ]);
        } finally {
          await c.end();
        }
      }
      process.env.DATABASE_URL = originalUrl;
    }
  }
  try {
    c = await openTestDatabase();
    const [[{ database }]] = await c.query('SELECT DATABASE() AS `database`');
    const [[{ acquired }]] = await c.execute(
      'SELECT GET_LOCK(?,0) AS acquired',
      ['syntaqma:foundation-test'],
    );
    if (Number(acquired) !== 1)
      throw new Error(
        'Database thử đang được dùng. Hãy đóng bản demo/kiểm thử trước.',
      );
    locked = true;
    if ((await databaseTables(c, database)).length)
      throw new Error('Database thử có dữ liệu: giữ nguyên và từ chối chạy.');
    owned = true;
    await runMigrations(c);
    await seedAccess(c);
    await seedCourses(c);
    const { rubricId } = await importWritingRubric(c);
    await importUnit(c, await readUnitPackage(), { rubricId });
    process.env.DATABASE_URL =
      process.env.TEST_DATABASE_URL ?? process.env.SHADOW_DATABASE_URL;
    process.env.WEB_ORIGIN = webOrigin;
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(MailService)
      .useValue({
        sendVerification: async () => {
          throw new Error(
            'Bản trình bày dùng tài khoản có sẵn; không gửi email thật.',
          );
        },
      })
      .compile();
    app = module.createNestApplication({ logger: false });
    app.useBodyParser('json', { limit: '512kb' });
    await app.listen(0, '127.0.0.1');
    const apiOrigin = await app.getUrl();
    async function account(key, role, name) {
      const id = randomUUID(),
        email = key + '.demo@example.test';
      await c.execute(
        "INSERT INTO TaiKhoan (maTaiKhoan,email,matKhauBam,trangThai,thoiDiemXacMinhEmail,thoiDiemCapNhat) VALUES (?,?,?,'DangHoatDong',NOW(3),NOW(3))",
        [id, email, await argon2.hash(demoPassword)],
      );
      await c.execute(
        "INSERT INTO HoSoNguoiDung (maHoSoNguoiDung,taiKhoanId,tenHienThi,mucTieuHocTap,mucDoTuTin,thoiLuongHocTuan,thoiDiemCapNhat) VALUES (?,?,?,'HocTap','HoiTuTin','Tu1Den2Gio',NOW(3))",
        [randomUUID(), id, name],
      );
      const [[r]] = await c.execute(
        'SELECT maVaiTro FROM VaiTro WHERE tenVaiTro=?',
        [role],
      );
      await c.execute(
        'INSERT INTO PhanCongVaiTro (maPhanCong,taiKhoanId,vaiTroId,khoaDangHieuLuc) VALUES (?,?,?,?)',
        [randomUUID(), id, r.maVaiTro, id + ':' + r.maVaiTro],
      );
      return {
        id,
        email,
        name,
        cookie:
          'syntaqma_session=' +
          (await createTestSession(app, app.get(SessionService), id)).token,
      };
    }
    const users = {};
    for (const [key, role, name] of [
      ['learner', 'NguoiHoc', 'Linh · học bài'],
      ['writer', 'NguoiHoc', 'An · nộp bài'],
      ['draft', 'NguoiHoc', 'Minh · bản nháp'],
      ['teacher', 'GiaoVien', 'Cô Mai · giáo viên'],
      ['teacher2', 'GiaoVien', 'Thầy Nam · giáo viên'],
      ['editor', 'BienTapVien', 'Lan · biên tập viên'],
      ['editor2', 'BienTapVien', 'Hà · biên tập viên'],
      ['admin', 'QuanTriVien', 'Quản trị viên demo'],
      ['admin2', 'QuanTriVien', 'Quản trị viên thứ hai'],
    ])
      users[key] = await account(key, role, name);
    async function call(user, path, body) {
      const r = await fetch(apiOrigin + path, {
        method: body === undefined ? 'GET' : 'POST',
        headers: {
          ...(user
            ? { Cookie: typeof user === 'string' ? user : user.cookie }
            : {}),
          ...(body === undefined
            ? {}
            : {
                'Content-Type': 'application/json',
                'X-Syntaqma-Request': '1',
                Origin: webOrigin,
              }),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      return {
        status: r.status,
        data: await r.json(),
        cookie: r.headers.get('set-cookie')?.split(';')[0],
      };
    }
    async function ok(user, path, body) {
      let response = await call(user, path, body);
      if (response.status === 429 && path.includes('/progress?')) {
        await delay(60250 - (Date.now() % 60000));
        response = await call(user, path, body);
      }
      assert.equal(
        response.status,
        200,
        path + ': ' + JSON.stringify(response.data),
      );
      return response.data;
    }
    async function completeLesson(
      user,
      id,
      space = 'study',
      injectWrong = false,
    ) {
      const suffix = '?space=' + space;
      const lesson = await ok(
        user,
        '/api/learning/lessons/' + encodeURIComponent(id) + suffix,
      );
      const [policies] = await c.execute(
        'SELECT a.maHoatDong AS id,p.dapAn FROM ChinhSachChamDiemHoatDong p JOIN HoatDongBaiHoc a ON a.maHoatDong=p.hoatDongId JOIN BaiHoc b ON b.maBaiHoc=a.baiHocId WHERE b.maBaiHoc=?',
        [lesson.id],
      );
      const answers = new Map(
        policies.map((p) => [
          p.id,
          (typeof p.dapAn === 'string' ? JSON.parse(p.dapAn) : p.dapAn)
            .accepted,
        ]),
      );
      let state = await ok(
          user,
          '/api/learning/lessons/' + encodeURIComponent(id) + '/open' + suffix,
          {},
        ),
        wrongId = null,
        turns = 0;
      while (!state.completed || state.awaitingContinue) {
        if (++turns > 200) throw new Error('Lesson did not terminate');
        const a = lesson.activities.find(
          (a) => a.id === state.currentActivityId,
        );
        const part = state.readingPositions[a.id] ?? 0;
        const action = state.awaitingContinue
          ? 'continue'
          : a.kind === 'reading'
            ? part < a.pages.length - 1
              ? 'reading-part'
              : 'continue'
            : 'answer';
        const input = {
          revision: state.revision,
          requestId: randomUUID(),
          activityId: a.id,
          action,
        };
        if (action === 'reading-part') input.readingPart = part + 1;
        if (action === 'answer') {
          input.value =
            a.kind === 'order' ? answers.get(a.id) : answers.get(a.id)[0];
          if (injectWrong && !wrongId && a.kind !== 'order') {
            const incorrect =
              a.options?.find((o) => !answers.get(a.id).includes(o.id))?.id ??
              'deliberately incorrect';
            input.value = incorrect;
            wrongId = a.id;
          }
        }
        state = await ok(
          user,
          '/api/learning/lessons/' +
            encodeURIComponent(id) +
            '/progress' +
            suffix,
          input,
        );
      }
      if (wrongId) assert.equal(state.answers[wrongId].attempts, 2);
      return state;
    }
    return {
      c,
      app,
      users,
      call,
      ok,
      completeLesson,
      close,
      apiOrigin,
      webOrigin,
    };
  } catch (error) {
    await close();
    throw error;
  }
}
