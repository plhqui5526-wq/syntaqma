/**
 * Trang chủ ghép phần mở đầu/khám phá và điều khiển trạng thái menu bắt đầu.
 */
import { HomeExploration } from '../components/HomeExploration';
import { HomeHero } from '../components/HomeHero';
import { useState, useEffect } from 'react';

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

  // Effect không chặn việc vẽ trang; [] không chạy lại theo state của menu. StrictMode phát triển có thể gọi setup thêm một lượt.
  useEffect(() => {
    /**
     * Gọi API giới thiệu khi trang mount; kết quả hiện chỉ ghi console, chưa thay văn bản trên màn hình.
     * Lỗi được catch bên ngoài và log; không có retry giao diện riêng cho request này.
     */
    async function loadIntroduction() {
      const response = await fetch('/api/introduction');

      if (!response.ok) {
        throw new Error(`HTTP ${response.ok}: ${response.status}`);
      }

      const data = await response.json();

      console.log('Dữ liệu từ NestJS: ', data.message);
    }

    // .catch nhận lỗi của Promise; request này chỉ ghi console và độc lập với request kiểm tra phiên của AccountProvider.
    loadIntroduction().catch(console.error);
  }, []);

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
