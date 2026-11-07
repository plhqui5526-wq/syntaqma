import {
  BadRequestException,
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
  SessionAuthGuard,
  PermissionGuard,
  RequirePermissions,
} from '../auth/access.guard.js';
import type { AuthenticatedRequest } from '../auth/access.guard.js';
import { AuthRequestGuard } from '../auth/request.guard.js';
import { AdministrationService } from './administration.service.js';
import {
  parseAccountSearch,
  parseAssignRole,
  parseRoleReason,
  parseAdministrationId,
} from './administration.validation.js';

@Controller('api/administration')
@UseGuards(AuthRequestGuard, SessionAuthGuard, PermissionGuard)
@RequirePermissions('VAN_HANH_HE_THONG')
export class AdministrationController {
  constructor(private readonly administration: AdministrationService) {}

  @Get('accounts')
  @Header('Cache-Control', 'no-store')
  accounts(@Query('q') query: unknown) {
    return this.administration.accounts(parseAccountSearch(query));
  }

  @Get('role-events')
  @Header('Cache-Control', 'no-store')
  events(@Query('accountId') accountId: unknown) {
    return this.administration.events(
      accountId === undefined ? undefined : parseAdministrationId(accountId),
    );
  }

  @Get('roles')
  @Header('Cache-Control', 'no-store')
  roles() {
    return this.administration.roles();
  }

  @Get('accounts/:id')
  @Header('Cache-Control', 'no-store')
  account(@Param('id') id: string) {
    return this.administration.account(parseAdministrationId(id));
  }

  @Post('accounts/:id/role-assignments/:assignmentId/end')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  end(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Param('assignmentId') assignmentId: string,
    @Body() body: unknown,
  ) {
    return this.administration.end(
      request.authenticatedUser.id,
      parseAdministrationId(id),
      parseAdministrationId(assignmentId),
      parseRoleReason(body).reason,
    );
  }

  @Post('accounts/:id/role-assignments')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  assign(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() body: unknown,
  ) {
    if (!id || id.length > 191)
      throw new BadRequestException('Mã tài khoản chưa hợp lệ.');
    return this.administration.assign(
      request.authenticatedUser.id,
      id,
      parseAssignRole(body),
    );
  }
}
