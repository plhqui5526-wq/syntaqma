/**
 * Nút giao diện chung giữ hành vi native và bổ sung biến thể/trạng thái chờ.
 */
import type { ComponentProps } from 'react';
import styles from './Button.module.css';

type ButtonProps = ComponentProps<'button'> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  loading?: boolean;
};

/**
 * Mặc định type=button để không vô tình submit form; caller muốn nộp phải chỉ định submit.
 * loading giữ nhãn nhưng vô hiệu click cùng disabled, không tự chạy hay retry một thao tác.
 */
export function Button({
  variant = 'secondary',
  loading = false,
  disabled,
  type = 'button',
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`${styles.button} ${className}`}
      data-variant={variant}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
    >
      {children}
      {loading && <span className={styles.spinner} aria-hidden="true" />}
    </button>
  );
}
