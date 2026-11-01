import type { ReactNode } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAccount } from '../account/AccountContext';
import styles from './Learning.module.css';

export function LearningGate({ children }: { children: ReactNode }) {
  const { session, loading, error, refresh } = useAccount();
  if (loading)
    return (
      <LearningLayout>
        <p role="status">Đang kiểm tra tài khoản…</p>
      </LearningLayout>
    );
  if (error)
    return (
      <LearningLayout>
        <p role="alert">{error}</p>
        <button onClick={() => void refresh()}>Thử lại</button>
      </LearningLayout>
    );
  if (session.status !== 'authenticated')
    return (
      <Navigate
        to="/login"
        replace
      />
    );
  if (!session.user.permissions.includes('HOC_KHOA_HOC'))
    return (
      <LearningLayout>
        <h1>Không gian học</h1>
        <p>Tài khoản của bạn chưa có quyền học khóa học.</p>
      </LearningLayout>
    );
  return children;
}

export function LearningLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link
          className={styles.brand}
          to="/"
        >
          Syntaqma
        </Link>
        <nav aria-label="Điều hướng học tập">
          <Link to="/learn">Khóa học</Link>
          <Link to="/account">Tài khoản</Link>
        </nav>
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}

export function CentralText({
  text,
  references = [],
}: {
  text: {
    title: string;
    sentences: { number: number; text: string }[];
    notes: string[];
  };
  references?: number[];
}) {
  return (
    <section
      className={styles.centralText}
      aria-label="Ngữ liệu trung tâm"
    >
      <h3>{text.title}</h3>
      <p>
        {text.sentences.map((sentence) => (
          <span
            key={sentence.number}
            className={
              references.includes(sentence.number)
                ? styles.highlight
                : undefined
            }
          >
            <sup>[{sentence.number}]</sup> {sentence.text}{' '}
          </span>
        ))}
      </p>
      {references.length > 0 && (
        <p className={styles.muted}>
          Các câu đang được khai thác: {references.join(', ')}.
        </p>
      )}
      <details>
        <summary>Từ vựng và ghi chú của Unit</summary>
        {text.notes.map((note, index) => (
          <p key={index}>{note}</p>
        ))}
      </details>
    </section>
  );
}
