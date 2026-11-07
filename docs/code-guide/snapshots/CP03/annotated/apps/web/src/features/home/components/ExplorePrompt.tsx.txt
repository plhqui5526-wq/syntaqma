/**
 * Liên kết fragment để cuộn từ phần mở đầu tới vùng khám phá cùng trang.
 */
import styles from './ExplorePrompt.module.css';

interface ExplorePromptProps {
  targetId: string;
}

/**
 * Dựng anchor #targetId; trình duyệt xử lý cuộn, không gửi request API hoặc đổi Route.
 */
export function ExplorePrompt({ targetId }: ExplorePromptProps) {
  return (
    <a
      href={`#${targetId}`}
      className={styles.prompt}
    >
      <span className={styles.label}>Khám phá</span>
      <span
        className={styles.arrows}
        aria-hidden="true"
      >
        <span className={styles.arrow}></span>
        <span className={styles.arrow}></span>
      </span>
    </a>
  );
}
