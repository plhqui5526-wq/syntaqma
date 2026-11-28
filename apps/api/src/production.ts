import { existsSync } from 'node:fs';
import { isAbsolute, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { NextFunction, Request, Response } from 'express';
import { sessionTtlMs, webOrigin } from './auth/auth.config.js';

const apiPath = /^\/api(?:\/|$)/i;
const browserPolicy = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
  "form-action 'self'",
].join('; ');

export function databaseUrl(): string {
  const value = process.env.DATABASE_URL;
  try {
    const url = new URL(value ?? '');
    if (
      url.protocol === 'mysql:' &&
      url.username &&
      url.pathname.length > 1 &&
      (process.env.NODE_ENV !== 'production' ||
        decodeURIComponent(url.username).toLowerCase() !== 'root')
    ) {
      return value!;
    }
  } catch {
    // URL parsing errors may include the original URL.
  }
  throw new Error('DATABASE_URL cần URL MySQL hợp lệ và user runtime phù hợp.');
}

export function serverPort(): number {
  const port = Number(process.env.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT cần là số nguyên từ 1 đến 65535.');
  }
  return port;
}

export function validateProductionConfig(): void {
  if (process.env.NODE_ENV !== 'production') return;
  databaseUrl();
  webOrigin();
  sessionTtlMs();
  if (
    process.env.AI_FEEDBACK_ENABLED === 'true' &&
    (process.env.AI_DATA_POLICY_APPROVED !== 'true' ||
      process.env.AI_FREE_TIER_CONFIRMED !== 'true' ||
      !process.env.GROQ_API_KEY?.trim())
  ) {
    throw new Error('Cấu hình AI production thiếu phê duyệt, xác nhận quota hoặc API key.');
  }
}

function navigationPath(request: Request): boolean {
  if (!['GET', 'HEAD'].includes(request.method)) return false;
  const accept = request.get('accept') ?? '';
  return (
    /(?:^|,)\s*text\/html\s*(?:[;,]|$)/i.test(accept) &&
    request.accepts('html') === 'html' &&
    !apiPath.test(request.path) &&
    !/^\/(?:assets|healthz)(?:\/|$)/i.test(request.path) &&
    !/[.\\%]/.test(request.path)
  );
}

export function configureHttp(app: NestExpressApplication): void {
  app.disable('x-powered-by');
  const production = process.env.NODE_ENV === 'production';
  app.use((request: Request, response: Response, next: NextFunction) => {
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Referrer-Policy', 'no-referrer');
    response.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    response.setHeader('X-Frame-Options', 'DENY');
    if (apiPath.test(request.path)) response.setHeader('Cache-Control', 'no-store');
    if (production) {
      response.setHeader('Content-Security-Policy', browserPolicy);
      if (process.env.ENABLE_HSTS === 'true') {
        response.setHeader('Strict-Transport-Security', 'max-age=31536000');
      }
    }
    next();
  });
  if (!production) return;

  const webDist = fileURLToPath(new URL('../../web/dist/', import.meta.url));
  if (!isAbsolute(webDist) || !existsSync(resolve(webDist, 'index.html'))) {
    throw new Error('Chưa có bản build React để phục vụ production.');
  }
  app.useStaticAssets(resolve(webDist, 'assets'), {
    prefix: '/assets',
    index: false,
    redirect: false,
    dotfiles: 'ignore',
    maxAge: '1y',
    immutable: true,
  });
  app.use((request: Request, response: Response, next: NextFunction) => {
    if (!['GET', 'HEAD'].includes(request.method)) return next();
    if (request.path === '/syntaqma-logo.svg') {
      return response.sendFile('syntaqma-logo.svg', { root: webDist }, (error) => {
        if (error) next(error);
      });
    }
    if (request.path !== '/' && !navigationPath(request)) return next();
    response.setHeader('Cache-Control', 'no-cache');
    response.vary('Accept');
    return response.sendFile('index.html', { root: webDist }, (error) => {
      if (error) next(error);
    });
  });
}
