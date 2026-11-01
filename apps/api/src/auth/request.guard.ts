import { ForbiddenException, HttpException, Injectable } from '@nestjs/common';
import type { CanActivate, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import { webOrigin } from './auth.config.js';

@Injectable()
export class AuthRequestGuard implements CanActivate {
  private attempts = new Map<string, { count: number; until: number }>();

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) return true;
    if (
      request.get('x-syntaqma-request') !== '1' ||
      (request.get('origin') && request.get('origin') !== webOrigin())
    ) {
      throw new ForbiddenException(
        'Yêu cầu không đến từ giao diện được cho phép.',
      );
    }
    const now = Date.now();
    for (const [key, value] of this.attempts)
      if (value.until <= now) this.attempts.delete(key);
    if (this.attempts.size >= 10000)
      throw new HttpException('Hệ thống đang bận. Hãy thử lại sau.', 429);
    const key = `${request.ip}:${request.path}`;
    const entry = this.attempts.get(key) ?? { count: 0, until: now + 60000 };
    const limit = request.path.startsWith('/api/learning/')
      ? 120
      : request.path.endsWith('/verify-email')
        ? 30
        : request.path.endsWith('/resend-verification')
          ? 5
          : 10;
    if (++entry.count > limit)
      throw new HttpException(
        'Bạn đã thử quá nhiều lần. Vui lòng chờ một phút.',
        429,
      );
    this.attempts.set(key, entry);
    return true;
  }
}
