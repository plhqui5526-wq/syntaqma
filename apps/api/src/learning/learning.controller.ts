import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  Param,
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
  catalogPage(@Req() request: AuthenticatedRequest) {
    return this.catalog.catalog(request.authenticatedUser.id);
  }

  @Get('lessons/:id')
  @Header('Cache-Control', 'no-store')
  lesson(@Param('id') id: string) {
    return this.catalog.lesson(id);
  }

  @Post('lessons/:id/open')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  open(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    return this.progress.open(request.authenticatedUser.id, id);
  }

  @Post('lessons/:id/progress')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  save(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() body: unknown,
  ) {
    return this.progress.save(
      request.authenticatedUser.id,
      id,
      parseProgressInput(body),
    );
  }
}
