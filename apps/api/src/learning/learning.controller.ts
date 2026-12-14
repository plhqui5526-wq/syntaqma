import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  Param,
  Query,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  SessionAuthGuard,
  PermissionGuard,
  RequirePermissions,
} from '../auth/access.guard.js';
import type { AuthenticatedRequest } from '../auth/access.guard.js';
import { AuthRequestGuard } from '../auth/request.guard.js';
import { CatalogService } from './catalog.service.js';
import { ProgressService } from './progress.service.js';
import { parseSpace } from './learning-space.js';
import { parseProgressInput } from './grading.js';

@Controller('api/learning')
@UseGuards(AuthRequestGuard, SessionAuthGuard, PermissionGuard)
@RequirePermissions('HOC_KHOA_HOC')
export class LearningController {
  constructor(
    private readonly catalog: CatalogService,
    private readonly progress: ProgressService,
  ) {}

  @Get('catalog')
  @Header('Cache-Control', 'no-store')
  catalogPage(
    @Req() request: AuthenticatedRequest,
    @Query('space') space?: string,
  ) {
    return this.catalog.responseCatalog(
      request.authenticatedUser.id,
      parseSpace(space),
      request.headers['x-syntaqma-content-ids'] === 'pk',
    );
  }

  @Get('lessons/:id')
  @Header('Cache-Control', 'no-store')
  lesson(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Query('space') space?: string,
  ) {
    return this.catalog
      .accessibleLesson(request.authenticatedUser.id, id, parseSpace(space))
      .then((lesson) =>
        this.catalog.responseLesson(
          lesson,
          request.headers['x-syntaqma-content-ids'] === 'pk',
        ),
      );
  }

  @Get('hearts')
  @Header('Cache-Control', 'no-store')
  async hearts(@Req() request: AuthenticatedRequest) {
    return { hearts: await this.progress.hearts(request.authenticatedUser.id) ?? null };
  }

  @Get('writing-tasks/:id')
  @Header('Cache-Control', 'no-store')
  writingTask(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Query('space') space?: string,
  ) {
    return this.catalog.responseTask(
      request.authenticatedUser.id,
      id,
      parseSpace(space),
      request.headers['x-syntaqma-content-ids'] === 'pk',
    );
  }

  @Post('lessons/:id/open')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  open(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Query('space') space?: string,
  ) {
    return this.progress
      .open(request.authenticatedUser.id, id, parseSpace(space))
      .then((state) =>
        this.catalog.responseProgress(
          id,
          state,
          request.headers['x-syntaqma-content-ids'] === 'pk',
        ),
      );
  }

  @Post('lessons/:id/progress')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  save(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() body: unknown,
    @Query('space') space?: string,
  ) {
    return this.progress
      .save(
        request.authenticatedUser.id,
        id,
        parseProgressInput(body),
        parseSpace(space),
      )
      .then((state) =>
        this.catalog.responseProgress(
          id,
          state,
          request.headers['x-syntaqma-content-ids'] === 'pk',
        ),
      );
  }
}
