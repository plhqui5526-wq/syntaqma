import { HomePage } from "./features/home/pages/HomePage";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { NoticePage } from "./shared/pages/NoticePage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/survey" element={<NoticePage title="Khao sat" description="Quay lai sau it phut nhe" />} />
      </Routes>
    </BrowserRouter>
  );
}