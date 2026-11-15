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
import { WritingService } from './writing.service.js';
import { parseSpace } from '../learning/learning-space.js';
import { draftInput, writingInput } from './writing.validation.js';

@Controller('api/writing')
@UseGuards(AuthRequestGuard, SessionAuthGuard, PermissionGuard)
@RequirePermissions('HOC_KHOA_HOC')
export class WritingController {
  constructor(private readonly writing: WritingService) {}
  @Get('workspaces')
  @Header('Cache-Control', 'no-store')
  list(@Req() request: AuthenticatedRequest) {
    return this.writing.responseList(
      request.authenticatedUser.id,
      request.headers['x-syntaqma-content-ids'] === 'pk',
    );
  }
  @Post('tasks/:id/open')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  open(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Query('space') space?: string,
  ) {
    return this.writing
      .open(request.authenticatedUser.id, id, parseSpace(space))
      .then((value) =>
        this.writing.responseWorkspace(
          value,
          request.headers['x-syntaqma-content-ids'] === 'pk',
        ),
      );
  }
  @Get('workspaces/:id')
  @Header('Cache-Control', 'no-store')
  get(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    return this.writing
      .get(request.authenticatedUser.id, id)
      .then((value) =>
        this.writing.responseWorkspace(
          value,
          request.headers['x-syntaqma-content-ids'] === 'pk',
        ),
      );
  }
  @Post('workspaces/:id/draft')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  save(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() body: unknown,
  ) {
    return this.writing
      .save(request.authenticatedUser.id, id, draftInput(body))
      .then((value) =>
        this.writing.responseWorkspace(
          value,
          request.headers['x-syntaqma-content-ids'] === 'pk',
        ),
      );
  }
  @Post('workspaces/:id/submissions')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  submit(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() body: unknown,
  ) {
    return this.writing
      .submit(request.authenticatedUser.id, id, writingInput(body))
      .then((value) =>
        this.writing.responseWorkspace(
          value,
          request.headers['x-syntaqma-content-ids'] === 'pk',
        ),
      );
  }
}
