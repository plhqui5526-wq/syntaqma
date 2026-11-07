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
  type AuthenticatedRequest,
} from '../auth/access.guard.js';
import { AuthRequestGuard } from '../auth/request.guard.js';
import { AiFeedbackService } from './ai-feedback.service.js';
import { parseAiRequest } from './ai-contract.js';

@Controller('api/feedback/submissions')
@UseGuards(AuthRequestGuard, SessionAuthGuard, PermissionGuard)
@RequirePermissions('DANH_GIA_BAI_VIET')
export class AiFeedbackController {
  constructor(private readonly ai: AiFeedbackService) {}
  @Post(':id/ai-suggestion')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  create(
    @Req() r: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() body: unknown,
  ) {
    return this.ai.create(r.authenticatedUser.id, id, parseAiRequest(body));
  }
  @Get(':id/ai-suggestions')
  @Header('Cache-Control', 'no-store')
  list(@Req() r: AuthenticatedRequest, @Param('id') id: string) {
    return this.ai.list(r.authenticatedUser.id, id);
  }
  @Get(':id/ai-suggestions/:runId')
  @Header('Cache-Control', 'no-store')
  get(
    @Req() r: AuthenticatedRequest,
    @Param('id') id: string,
    @Param('runId') runId: string,
  ) {
    return this.ai.get(r.authenticatedUser.id, id, runId);
  }
}
