import { ForbiddenException, HttpException, Injectable } from '@nestjs/common';
import type { CanActivate, ExecutionContext } from '@nestjs/common';
import { createHash } from 'node:crypto';
import type { Request } from 'express';
import type { RowDataPacket } from 'mysql2/promise';
import { DatabaseService } from '../database/database.service.js';
import { webOrigin } from './auth.config.js';
import { mailbox } from './auth.validation.js';
import { MFA_COOKIE, readSessionCookie } from './session-cookie.js';

const authLimits: Record<string, { peer: number; identity: number; all: number }> = {
  register: { peer: 10, identity: 3, all: 30 },
  login: { peer: 12, identity: 8, all: 120 },
  verify: { peer: 30, identity: 10, all: 120 },
  resend: { peer: 5, identity: 3, all: 30 },
  forgotPassword: { peer: 5, identity: 3, all: 30 },
  resetPassword: { peer: 15, identity: 8, all: 60 },
  changePassword: { peer: 10, identity: 5, all: 60 },
  finishMfa: { peer: 20, identity: 5, all: 80 },
  beginMfa: { peer: 15, identity: 5, all: 60 },
  manageMfa: { peer: 15, identity: 5, all: 60 },
};
const rejected = () => new HttpException('Bạn đã thử quá nhiều lần. Vui lòng chờ một phút.', 429);

@Injectable()
export class AuthRequestGuard implements CanActivate {
  private readonly attempts = new Map<string, number>();
  private window = -1;
  private cleanupWindow = -1;

  constructor(private readonly database: DatabaseService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) return true;
    const origin = request.get('origin');
    if (
      request.get('x-syntaqma-request') !== '1' ||
      request.get('sec-fetch-site') === 'cross-site' ||
      (origin && origin !== webOrigin())
    ) {
      throw new ForbiddenException('Yêu cầu không đến từ giao diện được cho phép.');
    }

    const minute = Math.floor(Date.now() / 60000);
    if (minute !== this.window) {
      this.attempts.clear();
      this.window = minute;
    }
    const operation = `${context.getClass().name}:${context.getHandler().name}`;
    const peer = request.socket.remoteAddress ?? 'unknown';
    const auth = context.getClass().name === 'AuthController'
      ? authLimits[context.getHandler().name] : undefined;
    if (auth) {
      const body: unknown = request.body;
      const data = body && typeof body === 'object' && !Array.isArray(body)
        ? body as Record<string, unknown> : {};
      let identifier = typeof data.email === 'string' && data.email.length <= 254
        ? mailbox(data.email)
        : typeof data.id === 'string' && data.id.length === 36
          ? data.id.toLowerCase() : undefined;
      if (context.getHandler().name === 'finishMfa') {
        const challenge = readSessionCookie(request.headers.cookie, MFA_COOKIE);
        if (challenge && /^[A-Za-z0-9_-]{43}$/.test(challenge)) {
          const [[row]] = await this.database.getPool().execute<RowDataPacket[]>(
            'SELECT taiKhoanId FROM XacThucTam WHERE giaTriBam = ? AND thoiDiemHetHan > NOW(3)',
            [createHash('sha256').update(challenge).digest()],
          );
          identifier = row?.taiKhoanId;
        }
      }
      const bucket: Array<[string, number]> = [
        [`all:${operation}`, auth.all],
        [`peer:${operation}:${peer}`, auth.peer],
      ];
      if (identifier) bucket.push([`identity:${operation}:${identifier}`, auth.identity]);
      if (!await this.persist(bucket, minute)) throw rejected();
      return true;
    }
    // Only the socket peer is used. Trusted client-IP forwarding must be verified in staging.
    const highVolume = ['LearningController', 'WritingController'].includes(context.getClass().name);
    this.count(`peer:${operation}:${peer}`, highVolume ? 120 : 10);
    return true;
  }

  private async persist(bucket: Array<[string, number]>, minute: number) {
    if (this.cleanupWindow !== minute) {
      this.cleanupWindow = minute;
      await this.database.getPool().execute(
        'DELETE FROM HanMucBaoMat WHERE cuaSo < ? ORDER BY cuaSo LIMIT 5000',
        [minute - 10],
      );
    }
    return this.database.transaction(async (connection) => {
      for (const [name, limit] of bucket) {
        const key = createHash('sha256').update(name).digest();
        await connection.execute(
          `INSERT INTO HanMucBaoMat (khoaBam, cuaSo, soLan) VALUES (?, ?, 1)
           ON DUPLICATE KEY UPDATE soLan = LEAST(soLan + 1, ?)`,
          [key, minute, limit + 1],
        );
        const [[row]] = await connection.execute<RowDataPacket[]>(
          'SELECT soLan FROM HanMucBaoMat WHERE khoaBam = ? AND cuaSo = ?',
          [key, minute],
        );
        if (row.soLan > limit) return false;
      }
      return true;
    });
  }

  private count(key: string, limit: number): void {
    const current = this.attempts.get(key);
    if ((current === undefined && this.attempts.size >= 10000) || (current ?? 0) >= limit) {
      throw rejected();
    }
    this.attempts.set(key, (current ?? 0) + 1);
  }
}
