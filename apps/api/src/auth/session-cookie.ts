import type { CookieOptions } from 'express';
import { secureCookies } from './auth.config.js';

export const SESSION_COOKIE = 'syntaqma_session';

export function readSessionCookie(header?: string): string | undefined {
  for (const part of header?.split(';') ?? []) {
    const separator = part.indexOf('=');
    if (part.slice(0, separator).trim() !== SESSION_COOKIE) continue;
    try {
      return decodeURIComponent(part.slice(separator + 1).trim());
    } catch {
      return undefined;
    }
  }
  return undefined;
}

export function cookieOptions(expires: Date): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: secureCookies(),
    path: '/',
    expires,
  };
}
