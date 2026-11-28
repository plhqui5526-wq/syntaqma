/**
 * Đọc cookie phiên và thống nhất tùy chọn cookie khi đăng nhập/đăng xuất.
 */
import type { CookieOptions } from 'express';
import { secureCookies } from './auth.config.js';

export const SESSION_COOKIE = 'syntaqma_session';
export const MFA_COOKIE = 'syntaqma_mfa';

/**
 * Tách Cookie header và chỉ lấy cookie có đúng tên; decode lỗi trả undefined.
 * Giá trị vẫn cần SessionService kiểm tra định dạng, hash, hạn và trạng thái.
 */
export function readSessionCookie(header?: string, name = SESSION_COOKIE): string | undefined {
  for (const part of header?.split(';') ?? []) {
    const separator = part.indexOf('=');
    if (separator < 0 || part.slice(0, separator).trim() !== name) continue;
    try {
      return decodeURIComponent(part.slice(separator + 1).trim());
    } catch {
      return undefined;
    }
  }
  return undefined;
}

/**
 * Cookie HttpOnly/SameSite=Lax/path=/; secure phụ thuộc origin HTTPS được cấu hình.
 * expires được caller dùng cho cả đặt phiên mới lẫn làm hết hạn khi đăng xuất.
 */
export function cookieOptions(expires: Date): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: secureCookies(),
    path: '/',
    expires,
  };
}
