import { Global, Module } from '@nestjs/common';

import { DatabaseService } from './database.service.js';

// @Global làm các service được export ở đây dùng được trong các module khác sau khi module này đã được import.
@Global()
@Module({
  providers: [DatabaseService],
  // exports công bố provider ra ngoài module; đây là cấu hình Nest, khác với export của ngôn ngữ TypeScript.
  exports: [DatabaseService],
})
export class DatabaseModule {}
