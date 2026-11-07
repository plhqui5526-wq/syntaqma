/**
 * Hợp đồng trạng thái tài khoản dùng chung; Provider cung cấp dữ liệu, hook lấy dữ liệu.
 */
import { createContext, useContext } from 'react';
import type { Session } from './api';

// interface chỉ mô tả kiểu cho TypeScript, không tự tạo dữ liệu hay kiểm tra phản hồi từ máy chủ.
export interface AccountState {
  session: Session;
  loading: boolean;
  error: string;
  acceptSession: (session: Session) => void;
  // Hàm không nhận tham số; Promise<void> nghĩa là công việc bất đồng bộ không trả dữ liệu hữu ích khi hoàn tất.
  refresh: () => Promise<void>;
}
// Context chia sẻ dữ liệu xuống cây component. Kiểu A | null cho phép chưa có Provider; null là giá trị khi thiếu Provider.
export const AccountContext = createContext<AccountState | null>(null);

/**
 * Lấy session/loading/error và các hàm cập nhật từ AccountProvider gần nhất.
 * Báo lỗi nếu component được ghép ngoài Provider để không dùng nhầm một phiên mặc định.
 */
export function useAccount() {
  // useContext đọc Provider gần nhất và khiến component dùng hook này cập nhật khi giá trị context thay đổi.
  const account = useContext(AccountContext);
  if (!account) throw new Error('Thiếu AccountProvider.');
  return account;
}
