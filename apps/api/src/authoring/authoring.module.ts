import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { AuthoringService } from './authoring.service.js';
import {
  AuthoringController,
  EditorialController,
} from './authoring.controller.js';
@Module({
  imports: [AuthModule],
  controllers: [AuthoringController, EditorialController],
  providers: [AuthoringService],
  exports: [AuthoringService],
})
export class AuthoringModule {}
