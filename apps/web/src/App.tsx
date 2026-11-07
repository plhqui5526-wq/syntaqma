/**
 * Bản đồ URL của giao diện và các layout dùng chung; nghiệp vụ nằm ở các trang con.
 */
import { useState } from 'react';
import { HomePage } from './features/home/pages/HomePage';
import {
  createBrowserRouter,
  createRoutesFromElements,
  RouterProvider,
  Outlet,
  Route,
} from 'react-router-dom';
import { WritingHub } from './features/writing/WritingHub';
import { SurveyPage } from './features/onboarding/pages/SurveyPage';
import { WorkspaceLayout } from './features/account/WorkspaceHeader';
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
import { PracticeEntryPage } from './features/learning/PracticeEntryPage';
import { LessonPage } from './features/learning/LessonPage';
import { WritingTaskPage } from './features/learning/WritingTaskPage';
import { StaffPage } from './features/staff/StaffPage';
import { staffAreas } from './features/staff/areas';

/**
 * Tạo router theo pathname; hai Route không path chỉ bọc layout/AccountProvider.
 * createRoutesFromElements đổi các thẻ Route thành cấu hình; createBrowserRouter quản lý URL và Back/Forward.
 * Khi tải lại một URL con, máy chủ phục vụ giao diện vẫn phải trả index.html để router này có thể chạy.
 * staffAreas sinh ba vùng vai trò, còn Route * chỉ xử lý URL khi React đã tải thành công.
 */
const createAppRouter = () =>
  createBrowserRouter(
    createRoutesFromElements(
      <Route
        element={
          <AccountProvider>
            {/* Outlet là chỗ React Router chèn trang con khớp URL; Provider bao ngoài để các trang cùng đọc được tài khoản. */}
            <Outlet />
          </AccountProvider>
        }
      >
        <Route path="/studio" element={<StaffPage />} />
        {/* map tạo Route cho từng vùng; key giúp React nhận diện từng phần tử khi xử lý danh sách. */}
        {staffAreas.map((area) => (
          <Route
            key={area.id}
            path={area.path}
            element={<StaffPage area={area} />}
          />
        ))}

        <Route element={<WorkspaceLayout />}>
          <Route
            path="/learn/writing"
            element={
              <LearningGate>
                <WritingHub />
              </LearningGate>
            }
          />
          {/* :id là phần thay đổi của URL, chẳng hạn mã đề viết; trang con đọc nó qua useParams. */}
          <Route
            path="/learn/writing/:id"
            element={
              <LearningGate>
                <WritingTaskPage />
              </LearningGate>
            }
          />
          <Route
            path="/learn"
            element={
              <LearningGate>
                <CatalogPage />
              </LearningGate>
            }
          />
          <Route
            path="/practice/lessons/:id"
            element={
              <LearningGate>
                <LessonPage space="practice" />
              </LearningGate>
            }
          />
          <Route
            path="/practice/writing/:id"
            element={
              <LearningGate>
                <WritingTaskPage space="practice" />
              </LearningGate>
            }
          />
          <Route
            path="/practice"
            element={
              <LearningGate>
                <PracticeEntryPage />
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
          <Route path="/account" element={<AccountPage />} />
        </Route>
        <Route path="/" element={<HomePage />} />
        <Route path="/survey" element={<SurveyPage />} />
        <Route
          path="/register"
          element={<AuthPage key="register" mode="register" />}
        />
        <Route path="/login" element={<AuthPage key="login" mode="login" />} />
        <Route path="/verify-email" element={<VerificationPage />} />
        <Route
          path="/resend-verification"
          element={<ResendVerificationPage />}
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
      </Route>,
    ),
  );
/**
 * Truyền hàm createAppRouter vào useState để React tạo và giữ router khi khởi tạo App, thay vì tạo ở mỗi lần render.
 * [router] chỉ lấy giá trị đầu của cặp [giá trị, hàm cập nhật]; ở đây không cần hàm cập nhật router.
 * Render lại vì state/context thay đổi không tạo lại toàn bộ lịch sử điều hướng.
 */
export default function App() {
  const [router] = useState(createAppRouter);
  return <RouterProvider router={router} />;
}
