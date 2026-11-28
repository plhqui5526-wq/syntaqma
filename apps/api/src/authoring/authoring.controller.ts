import {
  BadRequestException,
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
import { AuthoringService } from './authoring.service.js';
import { parseLesson, revisionInput } from './authoring.validation.js';
@Controller('api/authoring/lessons')
@UseGuards(AuthRequestGuard, SessionAuthGuard, PermissionGuard)
@RequirePermissions('BIEN_SOAN_NOI_DUNG')
export class AuthoringController {
  constructor(private readonly service: AuthoringService) {}
  @Get('contexts') @Header('Cache-Control', 'no-store') contexts() {
    return this.service.contexts();
  }
  @Get('contexts/:unitId/lessons')
  @Header('Cache-Control', 'no-store')
  publishedLessons(@Param('unitId') unitId: string) {
    return this.service.publishedLessons(unitId);
  }
  @Get() @Header('Cache-Control', 'no-store') list(
    @Req() r: AuthenticatedRequest,
  ) {
    return this.service.list(r.authenticatedUser.id);
  }
  @Post() @HttpCode(200) @Header('Cache-Control', 'no-store') create(
    @Req() r: AuthenticatedRequest,
    @Body() b: { unitId: string; key: string; lessonId?: string },
  ) {
    if (!b || typeof b.unitId !== 'string' || !b.unitId || b.unitId.length > 191)
      throw new BadRequestException('Chọn Unit.');
    if (b.lessonId !== undefined &&
        (typeof b.lessonId !== 'string' || !b.lessonId || b.lessonId.length > 191))
      throw new BadRequestException('Chọn bài học nguồn.');
    return this.service.create(r.authenticatedUser.id, b.unitId, b.key, b.lessonId);
  }
  @Get(':id') @Header('Cache-Control', 'no-store') get(
    @Req() r: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.service.get(r.authenticatedUser.id, id);
  }
  @Post(':id/save') @HttpCode(200) @Header('Cache-Control', 'no-store') save(
    @Req() r: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() b: unknown,
  ) {
    return this.service.save(r.authenticatedUser.id, id, parseLesson(b));
  }
  @Post(':id/submit')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  submit(
    @Req() r: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() b: unknown,
  ) {
    return this.service.submit(
      r.authenticatedUser.id,
      id,
      revisionInput(b).revision,
    );
  }
}
@Controller('api/editorial/lessons')
@UseGuards(AuthRequestGuard, SessionAuthGuard, PermissionGuard)
@RequirePermissions('KIEM_DUYET_NOI_DUNG')
export class EditorialController {
  constructor(private readonly service: AuthoringService) {}
  @Get() @Header('Cache-Control', 'no-store') list(
    @Req() r: AuthenticatedRequest,
  ) {
    return this.service.list(r.authenticatedUser.id, true);
  }
  @Get(':id') @Header('Cache-Control', 'no-store') get(
    @Req() r: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.service.get(r.authenticatedUser.id, id, true);
  }
  @Post(':id/decision')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  decide(
    @Req() r: AuthenticatedRequest,
    @Param('id') id: string,
    @Body()
    b: {
      revision: number;
      key: string;
      decision: 'approve' | 'revise';
      note: string;
    },
  ) {
    const input = revisionInput(b);
    if (
      !['approve', 'revise'].includes(b.decision) ||
      typeof b.note !== 'string' ||
      !b.note.trim() ||
      b.note.length > 10000
    )
      throw new BadRequestException(
        'Chọn quyết định và nhập ghi chú (tối đa 10.000 ký tự).',
      );
    return this.service.decide(
      r.authenticatedUser.id,
      id,
      input.revision,
      b.decision,
      b.note,
    );
  }
  @Post(':id/publish')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  publish(
    @Req() r: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() b: unknown,
  ) {
    return this.service.publish(
      r.authenticatedUser.id,
      id,
      revisionInput(b).revision,
    );
  }
}
