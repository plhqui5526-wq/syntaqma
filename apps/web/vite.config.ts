/**
 * Cấu hình máy chủ phát triển, plugin React và môi trường kiểm thử giao diện.
 */
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

/**
 * Vite đọc đối tượng cấu hình này khi chạy dev/build; phần test được Vitest sử dụng.
 * Đây không phải cấu hình reverse proxy/hosting cho mọi môi trường triển khai.
 */
export default defineConfig({
  plugins: [react()],
  /**
   * Kiểm thử component trong DOM giả lập; setup dùng chung và giới hạn hai worker.
   */
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    // Keep browser-like tests within a laptop's memory and CPU budget.
    maxWorkers: 2,
  },
  /**
   * Web phát triển dùng cổng 5173 cố định; /api được chuyển tới API_PROXY_TARGET.
   * Proxy giúp UI gọi đường dẫn cùng origin; nó không bật CORS trên NestJS.
   */
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      // ?? dùng địa chỉ bên phải khi biến môi trường bên trái là null/undefined; không thay thế chuỗi rỗng.
      '/api': process.env.API_PROXY_TARGET ?? 'http://localhost:3000',
    },
  },
});
