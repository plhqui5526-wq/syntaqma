/**
 * Input/Select/Textarea dùng chung chỉ ghép class, vẫn chuyển các props native về DOM.
 */
import type { ComponentProps } from 'react';
import styles from './FormControls.module.css';

/**
 * Giữ type/value/onChange/name/disabled theo caller và thêm lớp style; state ở trang sử dụng.
 */
export function Input({ className = '', ...props }: ComponentProps<'input'>) {
  return <input {...props} className={`${styles.control} ${className}`} />;
}

/**
 * Giữ hành vi chọn mục native và dữ liệu options từ children; không tự gọi API khi đổi giá trị.
 */
export function Select({ className = '', ...props }: ComponentProps<'select'>) {
  return <select {...props} className={`${styles.control} ${className}`} />;
}

/**
 * Thêm lớp vùng nhập nhiều dòng và giữ props native.
 * Enter trong textarea nhập dòng mới; gửi bài vẫn do form/nút của màn hình quyết định.
 */
export function Textarea({
  className = '',
  ...props
}: ComponentProps<'textarea'>) {
  return (
    <textarea
      {...props}
      className={`${styles.control} ${styles.textarea} ${className}`}
    />
  );
}
