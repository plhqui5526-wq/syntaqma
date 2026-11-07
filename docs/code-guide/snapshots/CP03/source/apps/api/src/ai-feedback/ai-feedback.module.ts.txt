import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { FeedbackModule } from '../feedback/feedback.module.js';
import { AiFeedbackController } from './ai-feedback.controller.js';
import { AiFeedbackService } from './ai-feedback.service.js';
import { GroqFeedbackProvider } from './groq-feedback.provider.js';

@Module({
  imports: [AuthModule, FeedbackModule],
  controllers: [AiFeedbackController],
  providers: [AiFeedbackService, GroqFeedbackProvider],
})
export class AiFeedbackModule {}
