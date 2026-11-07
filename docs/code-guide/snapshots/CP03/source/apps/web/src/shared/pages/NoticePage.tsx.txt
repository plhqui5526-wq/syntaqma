import { Link } from 'react-router-dom';

import styles from './NoticePage.module.css';

interface NoticePageProps {
  title: string;
  description: string;
}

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
