/**
 * Gate kiểm tra phiên/quyền trước khi hiển thị trang học; các thành phần phía dưới trình bày nội dung học.
 */
import { Button } from '../../shared/components/Button';
import type { LearningSpace } from './learning-space';
import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAccount } from '../account/AccountContext';
import styles from './Learning.module.css';

/**
 * Chờ phiên và quyền HOC_KHOA_HOC trước khi render trang học; thiếu phiên chuyển login với returnTo.
 * Lỗi kiểm tra lại phiên không tự xóa phiên đã xác thực hoặc nội dung đang nhập; API vẫn kiểm tra quyền.
 */
export function LearningGate({ children }: { children: ReactNode }) {
  // Destructuring lấy các trường cần dùng từ context; loading/error là trạng thái kiểm tra, không phải quyền học.
  const { session, loading, error, refresh } = useAccount();
  // useLocation đọc URL hiện tại: pathname là đường dẫn, search là ?..., hash là #....
  const { pathname, search, hash } = useLocation();
  if (loading && session.status !== 'authenticated')
    return (
      <LearningLayout>
        <p role="status">Đang kiểm tra tài khoản…</p>
      </LearningLayout>
    );
  if (error && session.status !== 'authenticated')
    return (
      <LearningLayout>
        <p role="alert">{error}</p>
        {/* Hàm mũi tên chỉ gọi refresh khi bấm; void bỏ giá trị Promise trả về, không hủy yêu cầu. */}
        <Button onClick={() => void refresh()}>Thử lại</Button>
      </LearningLayout>
    );
  if (session.status !== 'authenticated')
    return (
      <Navigate
        to="/login"
        // state giữ đường quay lại trong lịch sử điều hướng; replace thay mục hiện tại để Back không lặp qua trang bị chặn.
        state={{ returnTo: pathname + search + hash }}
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
  return (
    // Fragment <> gom các phần tử mà không tạo thêm thẻ HTML; && chỉ hiện cảnh báo khi có error.
    <>
      {error && (
        <div role="alert">
          {error}{' '}
          <Button onClick={() => void refresh()}>
            Thử kiểm tra lại tài khoản
          </Button>
        </div>
      )}
      {children}
    </>
  );
}

export function LearningLayout({
  children,
  space = 'study',
}: {
  children: ReactNode;
  space?: LearningSpace;
}) {
  return (
    <div className={styles.page} data-space={space}>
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
    <section className={styles.centralText} aria-label="Ngữ liệu trung tâm">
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
