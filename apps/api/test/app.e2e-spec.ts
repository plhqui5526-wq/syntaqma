import { vi } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { DatabaseService } from './../src/database/database.service.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    vi.stubEnv('LEARNING_HEARTS_ENABLED', 'false');
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(DatabaseService)
      .useValue({
        getPool: () => {
          throw new Error('Introduction must not query MySQL');
        },
      })
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect(
        'Syntaqma là nền tảng học viết tiếng Anh thông qua các khóa học.',
      );
  });

  it('/api/introduction (GET) returns JSON for the homepage', () => {
    return request(app.getHttpServer())
      .get('/api/introduction')
      .expect(200)
      .expect({
        message:
          'Syntaqma là nền tảng học viết tiếng Anh thông qua các khóa học.',
      });
  });

  afterEach(async () => {
    await app?.close();
    vi.unstubAllEnvs();
  });
});
