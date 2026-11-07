// Browser backup is a fallback; failure must never prevent a server save.
export const backupWarning =
  'Không truy cập được bản dự phòng trong trình duyệt. Hãy lưu trên máy chủ hoặc sao chép nội dung cần giữ trước khi rời trang.';

export function readBackup(key: string): { value: unknown; failed: boolean } {
  try {
    return {
      value: JSON.parse(sessionStorage.getItem(key) ?? 'null'),
      failed: false,
    };
  } catch {
    return { value: null, failed: true };
  }
}

export function storeBackup(key: string, value: unknown): boolean {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeBackup(key: string): boolean {
  try {
    sessionStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function readTextBackup(key: string): {
  value: string;
  failed: boolean;
} {
  try {
    return { value: sessionStorage.getItem(key) ?? '', failed: false };
  } catch {
    return { value: '', failed: true };
  }
}
export function storeTextBackup(key: string, value: string): boolean {
  try {
    sessionStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}
