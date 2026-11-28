import { ConsoleLogger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { config } from 'dotenv';
import { AppModule } from './app.module.js';
import { MailService } from './auth/mail.service.js';
import { mfaEncryptionKey } from './auth/mfa.service.js';
import { configureHttp, serverPort, validateProductionConfig } from './production.js';

class ProductionLogger extends ConsoleLogger {
  override error(): void {
    super.error('Syntaqma gặp lỗi nội bộ.');
  }

  override fatal(): void {
    super.fatal('Syntaqma gặp lỗi nghiêm trọng.');
  }
}

async function bootstrap() {
  config({ quiet: true });
  const production = process.env.NODE_ENV === 'production';
  let port: number;
  try {
    port = serverPort();
    validateProductionConfig();
    mfaEncryptionKey();
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Cấu hình khởi động Syntaqma không hợp lệ.');
    process.exitCode = 1;
    return;
  }
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    abortOnError: false,
    ...(production ? { logger: new ProductionLogger() } : {}),
  });
  try {
    if (production) app.get(MailService).assertConfigured();
    configureHttp(app);
    app.useBodyParser('json', { limit: '512kb' });
    app.useBodyParser('urlencoded', { limit: '32kb', extended: false });
    app.enableShutdownHooks();
    await app.listen(port, '0.0.0.0');
  } catch (error) {
    await app.close();
    throw error;
  }
}

try {
  await bootstrap();
} catch {
  console.error('Syntaqma không khởi động được. Kiểm tra cấu hình, bản build web và kết nối MySQL.');
  process.exitCode = 1;
}
