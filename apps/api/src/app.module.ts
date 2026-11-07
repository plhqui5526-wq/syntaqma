/**
 * Module gốc NestJS: ghép các module nghiệp vụ, controller và provider giới thiệu.
 */
import { AiFeedbackModule } from './ai-feedback/ai-feedback.module.js';
import { ReportsModule } from './reports/reports.module.js';
import { AssignmentModule } from './assignments/assignment.module.js';
import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { DatabaseModule } from './database/database.module.js';
import { AuthModule } from './auth/auth.module.js';
import { LearningModule } from './learning/learning.module.js';
import { AdministrationModule } from './administration/administration.module.js';
import { WritingModule } from './writing/writing.module.js';
import { FeedbackModule } from './feedback/feedback.module.js';
import { AuthoringModule } from './authoring/authoring.module.js';
import { WritingAuthoringModule } from './writing-authoring/writing-authoring.module.js';

/**
 * @Module là decorator gắn cấu hình lên class để Nest biết cần tạo/ghép những thành phần nào.
 * imports ghép module khác; controllers nhận HTTP; providers là các dịch vụ Nest tạo và truyền vào nơi cần dùng.
 * Import module làm chức năng có thể được định tuyến; không tự thực hiện phân công/công bố nghiệp vụ.
 */
@Module({
  imports: [
    DatabaseModule,
    AuthModule,
    LearningModule,
    AdministrationModule,
    AssignmentModule,
    ReportsModule,
    WritingModule,
    FeedbackModule,
    AiFeedbackModule,
    AuthoringModule,
    WritingAuthoringModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
