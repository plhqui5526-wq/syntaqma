import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { AuthoringModule } from '../authoring/authoring.module.js';
import { WritingAuthoringService } from './writing-authoring.service.js';
import {
  WritingAuthoringController,
  WritingEditorialController,
} from './writing-authoring.controller.js';
@Module({
  imports: [AuthModule, AuthoringModule],
  controllers: [WritingAuthoringController, WritingEditorialController],
  providers: [WritingAuthoringService],
})
export class WritingAuthoringModule {}
