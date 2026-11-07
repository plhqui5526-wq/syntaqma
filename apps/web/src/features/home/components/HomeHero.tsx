/**
 * Phần mở đầu trang chủ: ghép orb/menu và xử lý Escape khi menu mở.
 */
import { StartOrb } from './StartOrb';
import { BrandMark } from './BrandMark';
import { ExplorePrompt } from './ExplorePrompt';
import { StartMenu } from './StartMenu';
// CSS Module ánh xạ tên class sang tên do Vite tạo, giúp class của component này không trùng class ở file khác.
import styles from './HomeHero.module.css';
import { useEffect, useRef } from 'react';

interface HomeHeroProps {
  isMenuOpen: boolean;
  onToggleMenu: () => void;
}

/**
 * Nhận trạng thái menu từ HomePage và giữ ref tới nút orb để có thể trả focus.
 */
export function HomeHero({ isMenuOpen, onToggleMenu }: HomeHeroProps) {
  // ref được truyền xuống nút DOM của StartOrb; cha có thể gọi .focus() mà không cần lưu phần tử vào state.
  const orbRef = useRef<HTMLButtonElement>(null);

  /**
   * Chỉ nghe bàn phím lúc menu mở; dọn listener khi đóng hoặc props thay đổi.
   */
  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    /**
     * Escape gọi callback đóng menu rồi đưa focus về nút Bắt đầu.
     */
    function handleEventKeydown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onToggleMenu();
        orbRef.current?.focus();
      }
    }

    document.addEventListener('keydown', handleEventKeydown);

    return () => {
      document.removeEventListener('keydown', handleEventKeydown);
    };
  // Effect dọn rồi đăng ký lại khi trạng thái mở hoặc tham chiếu hàm callback thay đổi, tránh dùng props cũ.
  }, [isMenuOpen, onToggleMenu]);

  return (
    <section className={styles.hero}>
      <BrandMark />
      <h1 className={styles.visuallyHidden}>Syntaqma — luyện viết tiếng Anh</h1>
      <StartOrb
        isOpen={isMenuOpen}
        onToggle={onToggleMenu}
        buttonRef={orbRef}
      />
      <StartMenu isOpen={isMenuOpen} />
      <ExplorePrompt targetId="explore" />
    </section>
  );
}
