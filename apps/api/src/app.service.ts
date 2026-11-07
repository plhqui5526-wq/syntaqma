/**
 * Nguồn lời giới thiệu tĩnh cho các endpoint AppController.
 */
import { Injectable } from '@nestjs/common';

// @Injectable cho phép Nest quản lý và cung cấp service qua constructor, thay vì mỗi controller tự new một bản.
@Injectable()
export class AppService {
  /**
   * Trả chuỗi giới thiệu hiện có trong source; không đọc SQL hoặc dịch vụ bên ngoài.
   */
  getIntroduction(): string {
    return 'Syntaqma là nền tảng học viết tiếng Anh thông qua các khóa học.';
  }
}
