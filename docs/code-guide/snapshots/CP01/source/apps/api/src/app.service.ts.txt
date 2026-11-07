import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getIntroduction(): string {
    return 'Syntaqma là nền tảng học viết tiếng Anh thông qua các khóa học.';
  }
}
