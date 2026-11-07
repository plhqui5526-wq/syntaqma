import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { LearningModule } from '../learning/learning.module.js';
import { WritingController } from './writing.controller.js';
import { WritingService } from './writing.service.js';

@Module({
  imports: [AuthModule, LearningModule],
  controllers: [WritingController],
  providers: [WritingService],
})
export class WritingModule {}
