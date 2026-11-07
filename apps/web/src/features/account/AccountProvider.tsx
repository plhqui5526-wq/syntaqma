/**
 * Quản lý phiên đăng nhập phía React và ngăn phản hồi cũ ghi đè trạng thái mới.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { accountApi, anonymousSession } from './api';
import type { Session } from './api';
import { AccountContext } from './AccountContext';

/**
 * Đặt session/loading/error vào context để router và các trang dùng cùng trạng thái.
 * Mỗi lần kiểm tra/nhận phiên mới tăng generation; response chỉ được nhận nếu còn đúng thế hệ.
 */
// { children } lấy nội dung nằm giữa hai thẻ AccountProvider; ReactNode là kiểu nội dung React có thể hiển thị.
export function AccountProvider({ children }: { children: ReactNode }) {
  // useState giữ dữ liệu qua các lần render; gọi hàm set... yêu cầu React render lại với giá trị mới.
  // <Session> giới hạn kiểu dữ liệu cho state; giá trị ban đầu chưa đăng nhập sẽ được đối chiếu với máy chủ sau.
  const [session, setSession] = useState<Session>(anonymousSession);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // useRef giữ một ô .current qua các lần render; đổi .current không tự render lại như state.
  // Bộ đếm này nhận diện yêu cầu mới nhất để phản hồi cũ về muộn không ghi đè phiên mới.
  const generation = useRef(0);
  /**
   * Nhận ngay kết quả đăng nhập/đăng xuất đã xác nhận và vô hiệu response đang chờ cũ.
   * Hàm này cập nhật UI, không tự tạo hoặc thu hồi cookie phía máy chủ.
   */
  // useCallback giữ cùng tham chiếu hàm khi các phần phụ thuộc không đổi; [] phù hợp vì hàm chỉ dùng ref và các setter ổn định.
  const acceptSession = useCallback((next: Session) => {
    generation.current++;
    setSession(next);
    setLoading(false);
    setError('');
  }, []);
  /**
   * Kiểm tra lại session/quyền theo yêu cầu người dùng, giữ session cũ nếu lỗi mạng.
   * Mỗi nhánh chỉ đổi state nếu generation chưa bị một hành động mới thay thế.
   */
  const refresh = useCallback(async () => {
    // ++ tăng bộ đếm trước rồi gán vào current: đây là số hiệu riêng của lần kiểm tra này.
    const current = ++generation.current;
    setLoading(true);
    setError('');
    try {
      // await chờ kết quả HTTP bên trong hàm async; trong lúc chờ, trình duyệt vẫn xử lý các tương tác khác.
      const next = await accountApi.session();
      if (current === generation.current) setSession(next);
    } catch {
      if (current === generation.current)
        setError('Chưa kiểm tra được phiên đăng nhập. Hãy thử lại.');
    // finally chạy cả khi thành công lẫn khi có lỗi, để kết thúc trạng thái đang tải của yêu cầu còn hiệu lực.
    } finally {
      if (current === generation.current) setLoading(false);
    }
  }, []);
  /**
   * useEffect chạy sau khi React gắn giao diện; [] không yêu cầu chạy lại theo state/props.
   * Trong StrictMode lúc phát triển, React có thể chạy thêm một lượt setup/cleanup để phát hiện lỗi.
   * Nạp phiên khi Provider mount; cờ cancelled chặn setState sau cleanup.
   * Cleanup không hủy request HTTP, chỉ bỏ kết quả không còn phù hợp.
   */
  useEffect(() => {
    let cancelled = false;
    const current = ++generation.current;
    accountApi
      .session()
      .then((next) => {
        if (!cancelled && current === generation.current) setSession(next);
      })
      .catch(() => {
        if (!cancelled && current === generation.current)
          setError('Chưa kiểm tra được phiên đăng nhập. Hãy thử lại.');
      })
      .finally(() => {
        if (!cancelled && current === generation.current) setLoading(false);
      });
    // Hàm return là cleanup: React gọi khi tháo component hoặc trước lượt setup tiếp theo của effect.
    return () => {
      cancelled = true;
    };
  }, []);
  return (
    <AccountContext.Provider
      // Object shorthand: { session } là cách viết gọn của { session: session }.
      value={{ session, loading, error, acceptSession, refresh }}
    >
      {children}
    </AccountContext.Provider>
  );
}
