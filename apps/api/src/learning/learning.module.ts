import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { CatalogService } from './catalog.service.js';
import { ProgressService } from './progress.service.js';
import { LearningController } from './learning.controller.js';

@Module({
  imports: [AuthModule],
  controllers: [LearningController],
  providers: [CatalogService, ProgressService],
  exports: [CatalogService],
})
export class LearningModule {}
