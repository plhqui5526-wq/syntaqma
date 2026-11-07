import type { ReactNode } from 'react';
import { BrandMark } from '../home/components/BrandMark';
import styles from './Account.module.css';

export function AccountLayout({
  title,
  children,
  showBrand = true,
}: {
  title: string;
  children: ReactNode;
  showBrand?: boolean;
}) {
  return (
    <div className={styles.shell}>
      <main className={styles.page}>
        <div className={styles.layout}>
          {showBrand && <BrandMark />}
          <section className={styles.card}>
            <h1>{title}</h1>
            {children}
          </section>
        </div>
      </main>
    </div>
  );
}
