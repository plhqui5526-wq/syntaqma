/**
 * Nút Bắt đầu ở trang chủ; vòng trang trí và chuyển động do OrbRings/CSS đảm nhiệm.
 */
import styles from './StartOrb.module.css';
import type { Ref } from 'react';
import { OrbRings } from '../../../shared/components/OrbRings';

interface StartOrbProps {
  isOpen: boolean;
  // Kiểu hàm không nhận đối số và không yêu cầu kết quả trả về; component cha quyết định cách mở/đóng.
  onToggle: () => void;
  buttonRef: Ref<HTMLButtonElement>;
}

/**
 * Chuyển click và ref về trang cha; data-state/aria-expanded phản ánh trạng thái menu.
 * Component không tự điều hướng hoặc gọi API khi bấm orb.
 */
export function StartOrb({ isOpen, onToggle, buttonRef }: StartOrbProps) {
  return (
    <button
      ref={buttonRef}
      type="button"
      className={styles.orb}
      aria-label="Bắt đầu"
      onClick={onToggle}
      data-state={isOpen ? 'open' : 'closed'}
      aria-expanded={isOpen}
      aria-controls="start-options"
    >
      <OrbRings />
      <span
        className={styles.startPrompt}
        aria-label="Bấm để bắt đầu"
      >
        Bắt đầu
      </span>
    </button>
  );
}
