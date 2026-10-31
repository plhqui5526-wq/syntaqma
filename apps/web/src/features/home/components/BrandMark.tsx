import styles from './BrandMark.module.css';
import { Link } from 'react-router-dom';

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
