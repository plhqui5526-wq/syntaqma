import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  PermissionGuard,
  RequirePermissions,
  SessionAuthGuard,
} from '../auth/access.guard.js';
import type { AuthenticatedRequest } from '../auth/access.guard.js';
import { AuthRequestGuard } from '../auth/request.guard.js';
import { parseAdministrationId } from '../administration/administration.validation.js';
import { AssignmentService } from './assignment.service.js';
import { assignmentInput } from './assignment.validation.js';

@Controller('api/assignments')
@UseGuards(AuthRequestGuard, SessionAuthGuard, PermissionGuard)
@RequirePermissions('VAN_HANH_HE_THONG')
export class AssignmentController {
  constructor(private readonly assignments: AssignmentService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  list(@Query() query: Record<string, unknown>) {
    return this.assignments.list(query);
  }

  @Get(':id')
  @Header('Cache-Control', 'no-store')
  detail(@Param('id') id: string) {
    return this.assignments.detail(parseAdministrationId(id));
  }

  @Get(':id/candidates')
  @Header('Cache-Control', 'no-store')
  candidates(@Param('id') id: string, @Query('q') query?: string) {
    return this.assignments.candidates(parseAdministrationId(id), query ?? '');
  }

  @Post(':id/change')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  change(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() body: unknown,
  ) {
    return this.assignments.change(
      req.authenticatedUser.id,
      parseAdministrationId(id),
      assignmentInput(body),
    );
  }
}
