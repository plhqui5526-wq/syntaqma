import { HomePage } from "./features/home/pages/HomePage";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SurveyPage } from "./features/onboarding/pages/SurveyPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/survey" element={<SurveyPage />} />
      </Routes>
    </BrowserRouter>
  );
}
