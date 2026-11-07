/**
 * Khung dialog tái sử dụng; việc hủy/xác nhận nghiệp vụ do màn hình cha cung cấp.
 */
import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import styles from './Writing.module.css';

/**
 * Khi mount, khóa cuộn và chuyển focus vào điều khiển đầu; cleanup trả focus/overflow cũ.
 * onKeyDown giữ Tab trong dialog và giao Escape cho onClose của caller, không tự gửi form.
 */
export function WritingDialog({
  titleId,
  children,
  onClose,
  className = '',
}: {
  titleId: string;
  children: ReactNode;
  onClose: () => void;
  className?: string;
}) {
  const panel = useRef<HTMLElement>(null);
  const focusable =
    'a[href],button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled),[tabindex]:not([tabindex="-1"])';
  /**
   * Lưu phần tử focus và overflow trước khi mở để đóng dialog không làm mất vị trí tương tác.
   */
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panel.current?.querySelector<HTMLElement>(focusable)?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      previous?.focus();
    };
  }, []);
  return (
    <div className={styles.backdrop}>
      <section
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`${styles.dialog} ${className}`}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            onClose();
          }
          if (event.key !== 'Tab') return;
          const buttons = Array.from(
            panel.current?.querySelectorAll<HTMLElement>(focusable) ?? [],
          );
          const first = buttons[0];
          const last = buttons[buttons.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last?.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first?.focus();
          }
        }}
      >
        {children}
      </section>
    </div>
  );
}
