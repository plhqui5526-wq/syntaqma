/**
 * Trang chủ ghép phần mở đầu/khám phá và điều khiển trạng thái menu bắt đầu.
 */
import { HomeExploration } from '../components/HomeExploration';
import { HomeHero } from '../components/HomeHero';
import { useState } from 'react';

/**
 * Giữ state menu tại trang chủ rồi truyền xuống HomeHero; nội dung giới thiệu tĩnh vẫn được render độc lập.
 */
export function HomePage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  /**
   * Đảo trạng thái mở/đóng menu bằng functional update để luôn dùng state mới nhất.
   */
  function handleToggleMenu() {
    setIsMenuOpen((currentIsOpen) => !currentIsOpen);
  }

  return (
    <main id="home-start">
      <HomeHero
        isMenuOpen={isMenuOpen}
        onToggleMenu={handleToggleMenu}
      />
      <HomeExploration />
    </main>
  );
}
