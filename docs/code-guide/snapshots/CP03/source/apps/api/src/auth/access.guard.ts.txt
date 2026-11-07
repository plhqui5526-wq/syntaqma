import {
  ForbiddenException,
  Injectable,
  SetMetadata,
  UnauthorizedException,
} from '@nestjs/common';
import type { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import type { AccountUserResponse, PermissionName } from './auth.contracts.js';
import { SessionService } from './session.service.js';
import { readSessionCookie } from './session-cookie.js';

export interface AuthenticatedRequest extends Request {
  authenticatedUser: AccountUserResponse;
}
const permissionKey = 'syntaqma:permissions';
export const RequirePermissions = (...permissions: PermissionName[]) =>
  SetMetadata(permissionKey, permissions);

@Injectable()
export class SessionAuthGuard implements CanActivate {
  constructor(private readonly sessions: SessionService) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const session = await this.sessions.get(
      readSessionCookie(request.headers.cookie),
    );
    if (session.status !== 'authenticated')
      throw new UnauthorizedException('Bạn cần đăng nhập để tiếp tục.');
    request.authenticatedUser = session.user;
    return true;
  }
}

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}
  canActivate(context: ExecutionContext): boolean {
    const permissions =
      this.reflector.getAllAndOverride<PermissionName[]>(permissionKey, [
        context.getHandler(),
        context.getClass(),
      ]) ?? [];
    const user = context
      .switchToHttp()
      .getRequest<AuthenticatedRequest>().authenticatedUser;
    if (!user)
      throw new UnauthorizedException('Bạn cần đăng nhập để tiếp tục.');
    if (
      !permissions.every((permission) => user.permissions.includes(permission))
    )
      throw new ForbiddenException(
        'Tài khoản của bạn chưa có quyền thực hiện thao tác này.',
      );
    return true;
  }
}
