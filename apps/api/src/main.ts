/**
 * Điểm vào API NestJS; các guard và dịch vụ được ghép qua AppModule.
 */
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import type { NestExpressApplication } from '@nestjs/platform-express';

/**
 * Tạo app, giới hạn JSON 512kb, bật shutdown hooks và lắng nghe PORT (mặc định 3000).
 * Không bật CORS tại đây; UI phát triển gọi /api qua proxy, origin của request ghi được guard kiểm tra.
 */
async function bootstrap() {
  // NestFactory dựng ứng dụng từ module gốc; <NestExpressApplication> chỉ rõ kiểu để TypeScript hiểu các hàm dành cho Express.
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  // Đọc chuỗi JSON trong request thành object; giới hạn này chặn body quá lớn trước khi tới các hàm nghiệp vụ.
  app.useBodyParser('json', { limit: '512kb' });
  app.enableShutdownHooks();
  await app.listen(process.env.PORT ?? 3000);
}
// await ở cấp module chờ khởi động xong; không phải lời gọi lại bootstrap cho mỗi lần trình duyệt mở trang.
await bootstrap();
