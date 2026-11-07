/**
 * Các vòng trang trí tái sử dụng của orb, không phải các điều khiển riêng.
 */
import styles from './OrbRings.module.css';

/**
 * Sinh hai hoặc ba vòng theo count; aria-hidden bỏ phần trang trí khỏi nội dung đọc.
 * CSS của vòng/phần tử cha quyết định xoay hay đứng yên, không có timer JavaScript ở đây.
 */
export function OrbRings({ count = 2 }: { count?: 2 | 3 }) {
  return (
    <span
      className={styles.rings}
      data-ring-count={count}
      aria-hidden="true"
    >
      <span className={styles.outer} />
      {count === 3 && <span className={styles.middle} />}
      <span className={styles.inner} />
    </span>
  );
}
