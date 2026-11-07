/**
 * Biểu trưng dạng Link dùng chung ở trang chủ và các trang bắt đầu.
 */
import styles from './BrandMark.module.css';
import { Link } from 'react-router-dom';

/**
 * Đưa người dùng về / qua router; không cần tải lại toàn bộ HTML như nhập URL mới.
 */
export function BrandMark() {
  return (
    <Link
      to="/"
      className={styles.brandMark}
    >
      <span className={styles.wordMark}>Syntaqma</span>
    </Link>
  );
}
