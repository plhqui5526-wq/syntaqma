/**
 * Các endpoint giới thiệu: GET / trên API khác trang chủ HTML do Vite phục vụ.
 */
import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js';

// @Controller khai báo class nhận request; @Get trên từng phương thức ghép thành các địa chỉ HTTP GET.
@Controller()
export class AppController {
  // Nest truyền AppService vào constructor; private readonly đồng thời khai báo thuộc tính chỉ dùng trong class, không gán lại.
  constructor(private readonly appService: AppService) {}

  /**
   * Trả lời giới thiệu dạng chuỗi cho endpoint gốc API; kiểm thử HTTP có thể gọi tuyến này.
   */
  @Get()
  getIntroduction(): string {
    return this.appService.getIntroduction();
  }

  /**
   * Bọc lời giới thiệu trong { message } cho request nền từ HomePage.
   * Trang chủ hiện chỉ log message, không dùng nó thay nội dung giới thiệu đang render.
   */
  @Get('api/introduction')
  getIntroductionApi(): { message: string } {
    // Trả object để Nest chuyển thành JSON cho HomePage; không phải trả HTML của trang chủ.
    return {
      message: this.appService.getIntroduction(),
    };
  }

  @Get('healthz')
  getHealth(): { status: 'ok' } {
    return { status: 'ok' };
  }
}
