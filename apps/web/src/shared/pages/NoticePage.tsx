/**
 * Trang thông báo dùng chung, bao gồm fallback URL không tồn tại sau khi React đã tải.
 */
import { Link } from 'react-router-dom';

import styles from './NoticePage.module.css';

interface NoticePageProps {
  title: string;
  description: string;
}

/**
 * Hiển thị thông điệp do router/trang cha cung cấp và liên kết về trang chủ.
 * Không xử lý lỗi kết nối host/cổng xảy ra trước khi ứng dụng được tải.
 */
export function NoticePage({ title, description }: NoticePageProps) {
  return (
    <main className={styles.page}>
      <section className={styles.panel}>
        <p className={styles.brand}>Syntaqma</p>

        <h1 className={styles.title}>{title}</h1>

        <p className={styles.description}>{description}</p>

        <Link
          className={styles.backLink}
          to="/"
        >
          Về trang chủ
        </Link>
      </section>
    </main>
  );
}
