import {
  Controller,
  Get,
  Header,
  Param,
  Query,
  Req,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import {
  SessionAuthGuard,
  PermissionGuard,
  RequirePermissions,
} from '../auth/access.guard.js';
import type { AuthenticatedRequest } from '../auth/access.guard.js';
import { parseAdministrationId } from '../administration/administration.validation.js';
import { ReportsService } from './reports.service.js';
import {
  reportQuery,
  activityQuery,
  rolePermissions,
  inactivityDays,
} from './reports.validation.js';
@Controller('api/reports')
@UseGuards(SessionAuthGuard, PermissionGuard)
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}
  @Get('mine')
  @RequirePermissions()
  @Header('Cache-Control', 'no-store')
  mine(
    @Req() req: AuthenticatedRequest,
    @Query() query: Record<string, unknown>,
  ) {
    const q = reportQuery(query);
    if (
      !rolePermissions[q.role].some((p) =>
        req.authenticatedUser.permissions.includes(p),
      )
    )
      throw new ForbiddenException(
        'Bạn chưa có quyền xem báo cáo của vai trò này.',
      );
    return this.reports.person(q, req.authenticatedUser.id);
  }
  @Get('team')
  @RequirePermissions('VAN_HANH_HE_THONG')
  @Header('Cache-Control', 'no-store')
  team(@Query() query: Record<string, unknown>) {
    return this.reports.team(reportQuery(query));
  }
  @Get('activity')
  @RequirePermissions('VAN_HANH_HE_THONG')
  @Header('Cache-Control', 'no-store')
  activity(@Query() query: Record<string, unknown>) {
    return this.reports.activity(activityQuery(query));
  }
  @Get('team/:id')
  @RequirePermissions('VAN_HANH_HE_THONG')
  @Header('Cache-Control', 'no-store')
  person(@Param('id') id: string, @Query() query: Record<string, unknown>) {
    return this.reports.person(reportQuery(query), parseAdministrationId(id));
  }
  @Get('learners')
  @RequirePermissions('VAN_HANH_HE_THONG')
  @Header('Cache-Control', 'no-store')
  learners(@Query() query: Record<string, unknown>) {
    return this.reports.learners(
      reportQuery(query),
      inactivityDays(query.days),
    );
  }
}
