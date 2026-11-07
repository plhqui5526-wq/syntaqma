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
import { revisionInput } from '../authoring/authoring.validation.js';
import { parseTask } from './contracts.js';
import { WritingAuthoringService } from './writing-authoring.service.js';
@Controller('api/writing-authoring/drafts')
@UseGuards(AuthRequestGuard, SessionAuthGuard, PermissionGuard)
@RequirePermissions('BIEN_SOAN_NOI_DUNG')
export class WritingAuthoringController {
  constructor(private readonly service: WritingAuthoringService) {}
  @Get('contexts') @Header('Cache-Control', 'no-store') contexts() {
    return this.service.contexts();
  }
  @Get() @Header('Cache-Control', 'no-store') list(
    @Req() r: AuthenticatedRequest,
  ) {
    return this.service.list(r.authenticatedUser.id);
  }
  @Post() @HttpCode(200) @Header('Cache-Control', 'no-store') create(
    @Req() r: AuthenticatedRequest,
    @Body() b: { unitId: string; key: string; inherit: boolean },
  ) {
    if (!b || typeof b.unitId !== 'string' || typeof b.inherit !== 'boolean')
      throw new BadRequestException('Chọn Unit và cách tạo bản nháp.');
    return this.service.create(
      r.authenticatedUser.id,
      b.unitId,
      b.key,
      b.inherit,
    );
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
    return this.service.save(r.authenticatedUser.id, id, parseTask(b));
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
  @Post(':id/successor')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  successor(
    @Req() r: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() b: unknown,
  ) {
    return this.service.successor(
      r.authenticatedUser.id,
      id,
      revisionInput(b).key,
    );
  }
}
@Controller('api/writing-editorial/drafts')
@UseGuards(AuthRequestGuard, SessionAuthGuard, PermissionGuard)
@RequirePermissions('KIEM_DUYET_NOI_DUNG')
export class WritingEditorialController {
  constructor(private readonly service: WritingAuthoringService) {}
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
      throw new BadRequestException('Cần quyết định và ghi chú hợp lệ.');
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
