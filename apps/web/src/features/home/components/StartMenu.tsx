/**
 * Các lối đi từ orb trang chủ, hiển thị khác nhau theo phiên đăng nhập.
 */
import styles from './StartMenu.module.css';
import { Link } from 'react-router-dom';
import { useAccount } from '../../account/AccountContext';

interface StartMenuProps {
  isOpen: boolean;
}

/**
 * Menu đóng dùng inert/aria-hidden để các link không còn nhận tương tác.
 * Khách đi khảo sát/đăng nhập; người đã đăng nhập hiện có link tới /account.
 */
export function StartMenu({ isOpen }: StartMenuProps) {
  const { session } = useAccount();
  return (
    <div
      id="start-options"
      className={styles.menu}
      data-state={isOpen ? 'open' : 'closed'}
      data-session={session.status}
      aria-hidden={!isOpen}
      inert={!isOpen}
    >
      <h2 className={styles.visuallyHidden}>Chọn cách bắt đầu</h2>
      {/* A ? B : C chọn nhóm liên kết theo phiên đã xác thực; việc bấm orb chỉ mở menu, chưa chuyển trang. */}
      {session.status === 'authenticated' ? (
        <Link
          to="/account"
          className={styles.startOptionButtons}
        >
          <span className={styles.startOption}>Tài khoản của bạn</span>
        </Link>
      ) : (
        <>
          <Link
            to="/survey"
            className={styles.startOptionButtons}
          >
            <span className={styles.startOption}>Người mới</span>
          </Link>
          <Link
            to="/login"
            className={styles.startOptionButtons}
          >
            <span className={styles.startOption}>Đã có tài khoản</span>
          </Link>
        </>
      )}
    </div>
  );
}
