/**
 * Cửa vào vùng nhân sự: kiểm tra phiên/quyền trước khi dựng layout và tải module công việc.
 */
import { lazy, Suspense } from 'react';
import type { ReactNode } from 'react';
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { useAccount } from '../account/AccountContext';
import { AccountLayout } from '../account/AccountLayout';
import { accessibleStaffAreas, canOpenArea } from './areas';
import type { StaffArea } from './areas';
import styles from './Staff.module.css';
import { StaffLayout } from './StaffLayout';
import { Button } from '../../shared/components/Button';
/**
 * lazy dùng import() để tải module khi component lần đầu cần hiển thị.
 * Module đang dùng named export nên .then bọc lại thành { default: ... }, đúng dạng React.lazy yêu cầu.
 */
const AdministrationWorkspace = lazy(() =>
  import('../assignments/AdministrationHub').then((module) => ({
    default: module.AdministrationHub,
  })),
);
const TeacherArea = lazy(() =>
  import('./TeacherArea').then((module) => ({ default: module.TeacherArea })),
);
const EditorArea = lazy(() =>
  import('./EditorArea').then((module) => ({ default: module.EditorArea })),
);

const ReportsWorkspace = lazy(() =>
  import('../reports/ReportsWorkspace').then((module) => ({
    default: module.ReportsWorkspace,
  })),
);

/**
 * Chờ kiểm tra phiên; lỗi mạng có nút thử lại, thiếu phiên mang returnTo sang /login.
 * Đã đăng nhập còn cần quyền mở vùng; đây là lớp giao diện, API vẫn bảo vệ thao tác.
 */
function StaffGate({
  area,
  children,
}: {
  area?: StaffArea;
  children: ReactNode;
}) {
  const { session, loading, error, refresh } = useAccount();
  const { pathname, search, hash } = useLocation();
  if (loading && session.status !== 'authenticated')
    return (
      <AccountLayout title="Không gian làm việc">
        <p role="status">Đang kiểm tra quyền truy cập…</p>
      </AccountLayout>
    );
  if (error && session.status !== 'authenticated')
    return (
      <AccountLayout title="Không gian làm việc">
        <p role="alert">{error}</p>
        <Button onClick={() => void refresh()}>Thử lại</Button>
      </AccountLayout>
    );
  if (session.status !== 'authenticated')
    return (
      <Navigate
        to="/login"
        state={{ returnTo: pathname + search + hash }}
        replace
      />
    );
  // Toán tử điều kiện A ? B : C: có area thì kiểm tra đúng vùng đó, không có thì kiểm tra có vùng nào được mở không.
  const allowed = area
    ? canOpenArea(session.user, area)
    : accessibleStaffAreas(session.user).length > 0;
  if (!allowed)
    return (
      <AccountLayout title="Chưa có quyền truy cập">
        <p>
          Tài khoản của bạn chưa được cấp quyền vào{' '}
          {area ? `không gian ${area.title}` : 'không gian làm việc'}.
        </p>
        <Link to="/account">Về tài khoản</Link>
      </AccountLayout>
    );
  return children;
}

/**
 * Bọc nội dung trong gate chung để vùng công việc không dựng trước khi được cho phép.
 */
export function StaffPage({ area }: { area?: StaffArea }) {
  return (
    <StaffGate area={area}>
      <StaffContent area={area} />
    </StaffGate>
  );
}

/**
 * Chọn báo cáo hoặc module công việc theo area/query và đặt trong StaffLayout.
 * Suspense chỉ là trạng thái tải mã; không tự cấp quyền hoặc phân công một bài cụ thể.
 */
function StaffContent({ area }: { area?: StaffArea }) {
  const { session } = useAccount();
  // Đọc phần ?... của URL, ví dụ ?view=overview; đổi query chọn nội dung trong cùng một route.
  const [params] = useSearchParams();
  if (session.status !== 'authenticated') return null;
  const overview = params.get('view') === 'overview';
  return (
    <StaffLayout area={area}>
      {overview && area ? (
        /* Suspense hiện fallback trong lúc module lazy đang tải, rồi thay bằng component thật khi tải xong. */
        <Suspense fallback={<p role="status">Đang tải báo cáo…</p>}>
          <ReportsWorkspace
            // Đổi tài khoản/vùng sẽ đổi key, để React tạo lại component thay vì giữ state của người hoặc vùng trước.
            key={session.user.id + area.id}
            role={area.id}
            navigationInSidebar
          />
        </Suspense>
      ) : area?.id === 'admin' ? (
        <Suspense fallback={<p role="status">Đang tải quản trị…</p>}>
          <AdministrationWorkspace key={session.user.id} />
        </Suspense>
      ) : area?.id === 'teacher' ? (
        <Suspense fallback={<p role="status">Đang tải công việc giáo viên…</p>}>
          <TeacherArea key={session.user.id} />
        </Suspense>
      ) : area?.id === 'editor' ? (
        <Suspense fallback={<p role="status">Đang tải kiểm duyệt…</p>}>
          <EditorArea key={session.user.id} />
        </Suspense>
      ) : (
        <div className={styles.choices}>
          {accessibleStaffAreas(session.user).map((item) => (
            <Link key={item.id} to={item.path} className={styles.choice}>
              <strong>{item.title}</strong>
              <span>Mở không gian làm việc →</span>
            </Link>
          ))}
        </div>
      )}
    </StaffLayout>
  );
}
