/**
 * Điểm vào giao diện: nạp CSS chung rồi gắn App vào HTML đã tải.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Import CSS để Vite nạp kiểu dáng chung; không lấy một biến JavaScript như các import component bên dưới.
import './styles/fonts/nunito-sans.css';
import './styles/global.css';
import App from './App.tsx';

/**
 * createRoot nhận phần tử root của index.html và dựng cây React.
 * Dấu ! sau getElementById là khẳng định với TypeScript rằng root không null; không tự tạo hoặc kiểm tra phần tử đó.
 * StrictMode hỗ trợ kiểm tra trong môi trường phát triển; effect có thể được setup/cleanup lại.
 */
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
