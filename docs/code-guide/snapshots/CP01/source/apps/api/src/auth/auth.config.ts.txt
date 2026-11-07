export function webOrigin(): string {
  const url = new URL(process.env.WEB_ORIGIN ?? 'http://localhost:5173');
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (
    url.username ||
    url.password ||
    !['https:', 'http:'].includes(url.protocol) ||
    (url.protocol === 'http:' &&
      (!local || process.env.NODE_ENV === 'production'))
  ) {
    throw new Error(
      'WEB_ORIGIN cần HTTPS, hoặc HTTP localhost khi phát triển.',
    );
  }
  return url.origin;
}

export function secureCookies(): boolean {
  return new URL(webOrigin()).protocol === 'https:';
}

export function sessionTtlMs(): number {
  const days = Number(process.env.SESSION_TTL_DAYS || 7);
  if (!Number.isInteger(days) || days < 1 || days > 90)
    throw new Error('SESSION_TTL_DAYS cần là số nguyên từ 1 đến 90.');
  return days * 24 * 60 * 60 * 1000;
}
export const VERIFICATION_TTL_MS = 30 * 60 * 1000;
