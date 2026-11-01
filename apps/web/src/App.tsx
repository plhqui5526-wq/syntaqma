import { HomePage } from './features/home/pages/HomePage';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { SurveyPage } from './features/onboarding/pages/SurveyPage';
import { AccountProvider } from './features/account/AccountProvider';
import { AuthPage } from './features/account/AuthPage';
import { AccountPage } from './features/account/AccountPage';
import {
  VerificationPage,
  ResendVerificationPage,
} from './features/account/VerificationPage';
import { NoticePage } from './shared/pages/NoticePage';
import { LearningGate } from './features/learning/LearningLayout';
import { CatalogPage } from './features/learning/CatalogPage';
import { LessonPage } from './features/learning/LessonPage';

export default function App() {
  return (
    <BrowserRouter>
      <AccountProvider>
        <Routes>
          <Route
            path="/learn"
            element={
              <LearningGate>
                <CatalogPage />
              </LearningGate>
            }
          />
          <Route
            path="/learn/lessons/:id"
            element={
              <LearningGate>
                <LessonPage />
              </LearningGate>
            }
          />
          <Route
            path="/"
            element={<HomePage />}
          />
          <Route
            path="/survey"
            element={<SurveyPage />}
          />
          <Route
            path="/register"
            element={
              <AuthPage
                key="register"
                mode="register"
              />
            }
          />
          <Route
            path="/login"
            element={
              <AuthPage
                key="login"
                mode="login"
              />
            }
          />
          <Route
            path="/verify-email"
            element={<VerificationPage />}
          />
          <Route
            path="/resend-verification"
            element={<ResendVerificationPage />}
          />
          <Route
            path="/account"
            element={<AccountPage />}
          />
          <Route
            path="*"
            element={
              <NoticePage
                title="Không tìm thấy trang"
                description="Địa chỉ này không có trên Syntaqma. Bạn có thể trở về trang chủ để tiếp tục."
              />
            }
          />
        </Routes>
      </AccountProvider>
    </BrowserRouter>
  );
}
