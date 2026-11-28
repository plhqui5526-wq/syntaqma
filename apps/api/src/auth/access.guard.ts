/**
 * Lớp bảo vệ endpoint bằng phiên và quyền; tách khỏi việc chỉ ẩn/hiện màn hình React.
 */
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
/**
 * Ghi metadata quyền lên controller/method; PermissionGuard sẽ đọc metadata khi có request.
 * Khai báo này không tự cấp quyền cho tài khoản.
 */
export const RequirePermissions = (...permissions: PermissionName[]) =>
  SetMetadata(permissionKey, permissions);

@Injectable()
export class SessionAuthGuard implements CanActivate {
  constructor(private readonly sessions: SessionService) {}
  /**
   * Đọc cookie và nạp session; không authenticated thì trả lỗi 401.
   * Đặt user đã xác thực lên request để controller và PermissionGuard dùng tiếp.
   */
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
  /**
   * Lấy quyền ở method hoặc controller; yêu cầu mọi quyền đã khai báo đều có trong user.
   * Thiếu phiên trả 401, thiếu quyền trả 403; sở hữu/phân công còn do service nghiệp vụ kiểm tra.
   */
  canActivate(context: ExecutionContext): boolean {
    const permissions =
      this.reflector.getAllAndOverride<PermissionName[]>(permissionKey, [
        context.getHandler(),
        context.getClass(),
      ]);
    const user = context
      .switchToHttp()
      .getRequest<AuthenticatedRequest>().authenticatedUser;
    if (!user)
      throw new UnauthorizedException('Bạn cần đăng nhập để tiếp tục.');
    if (
      !permissions ||
      !permissions.every((permission) => user.permissions.includes(permission))
    )
      throw new ForbiddenException(
        'Tài khoản của bạn chưa có quyền thực hiện thao tác này.',
      );
    return true;
  }
}
