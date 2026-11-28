/**
 * Các giá trị cấu hình xác thực có kiểm tra; không chứa khóa hay mật khẩu riêng.
 */
/**
 * Chuẩn hóa WEB_ORIGIN và chỉ cho HTTP localhost trong phát triển, còn production cần HTTPS.
 * Guard request ghi dùng origin này; hàm không tự cấu hình CORS trên app.
 */
export function webOrigin(): string {
  let url: URL;
  try {
    url = new URL(process.env.WEB_ORIGIN ?? 'http://localhost:5173');
  } catch {
    throw new Error('WEB_ORIGIN không hợp lệ.');
  }
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    !!url.search ||
    !!url.hash ||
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

/**
 * Chọn secure cho cookie theo giao thức origin đã qua kiểm tra.
 */
export function secureCookies(): boolean {
  return new URL(webOrigin()).protocol === 'https:';
}

/**
 * Đọc số ngày sống phiên trong khoảng 1–90 và chuyển sang mili giây.
 * Cấu hình sai ném lỗi thay vì tạo phiên với thời hạn không xác định.
 */
export function sessionTtlMs(): number {
  const days = Number(process.env.SESSION_TTL_DAYS || 7);
  if (!Number.isInteger(days) || days < 1 || days > 90)
    throw new Error('SESSION_TTL_DAYS cần là số nguyên từ 1 đến 90.');
  return days * 24 * 60 * 60 * 1000;
}
export const VERIFICATION_TTL_MS = 30 * 60 * 1000;
