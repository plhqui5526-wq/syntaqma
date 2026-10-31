import type { ReactNode } from 'react';
import { BrandMark } from '../home/components/BrandMark';
import styles from './Account.module.css';

export function AccountLayout({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <main className={styles.page}>
      <div className={styles.layout}>
        <BrandMark />
        <section className={styles.card}>
          <h1>{title}</h1>
          {children}
        </section>
      </div>
    </main>
  );
}
