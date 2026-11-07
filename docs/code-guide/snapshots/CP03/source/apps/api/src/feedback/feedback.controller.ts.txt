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
import { FeedbackService } from './feedback.service.js';
import { parseFeedback } from './feedback.validation.js';
@Controller('api/feedback/submissions')
@UseGuards(AuthRequestGuard, SessionAuthGuard, PermissionGuard)
@RequirePermissions('DANH_GIA_BAI_VIET')
export class FeedbackController {
  constructor(private readonly feedback: FeedbackService) {}
  @Get() @Header('Cache-Control', 'no-store') list(
    @Req() r: AuthenticatedRequest,
  ) {
    return this.feedback.list(r.authenticatedUser.id);
  }
  @Get(':id') @Header('Cache-Control', 'no-store') get(
    @Req() r: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.feedback.get(r.authenticatedUser.id, id);
  }
  @Post(':id/draft') @HttpCode(200) @Header('Cache-Control', 'no-store') save(
    @Req() r: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() body: unknown,
  ) {
    return this.feedback.save(r.authenticatedUser.id, id, parseFeedback(body));
  }
  @Post(':id/publish')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  publish(
    @Req() r: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() body: { revision: number; conclusion: 'revise' | 'complete' },
  ) {
    if (
      !body ||
      !Number.isSafeInteger(body.revision) ||
      body.revision < 1 ||
      !['revise', 'complete'].includes(body.conclusion)
    )
      throw new BadRequestException('Kết luận chưa hợp lệ.');
    return this.feedback.publish(
      r.authenticatedUser.id,
      id,
      body.revision,
      body.conclusion,
    );
  }
}
