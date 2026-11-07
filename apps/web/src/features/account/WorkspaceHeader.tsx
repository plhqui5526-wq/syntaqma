/**
 * Khung học, pill Study/Practice và popup hồ sơ tái sử dụng ở header/sidebar.
 */
import { useEffect, useId, useRef, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { accessibleStaffAreas } from '../staff/areas';
import type { StaffArea, StaffUser } from '../staff/areas';
import { useAccount } from './AccountContext';
import { SurveyDetails } from './SurveyDetails';
import styles from './WorkspaceHeader.module.css';

/**
 * Nhận diện phần tử thuộc dialog để tương tác trong hộp thoại không bị coi là rời popup.
 * Đây là kiểm tra DOM, không phải kiểm tra quyền.
 */
function insideDialog(target: EventTarget | null) {
  return (
    target instanceof Element && Boolean(target.closest('[role="dialog"]'))
  );
}

/**
 * Bọc các trang học/tài khoản bằng header và vùng Outlet của router.
 * Đổi trang con giữ cấu trúc khung; từng trang tự quản lý dữ liệu nghiệp vụ.
 */
export function WorkspaceLayout() {
  return (
    <div className={styles.workspace}>
      <WorkspaceHeader />
      <div className={styles.workspaceContent}>
        <Outlet />
      </div>
    </div>
  );
}

/**
 * Lấy quyền học từ session và chọn tab theo pathname, giữ thứ tự Study rồi Practice.
 * data-active-index đưa vị trí tab cho CSS trượt nền; click tab đúng trang danh mục không đẩy lịch sử lặp.
 */
function WorkspaceHeader() {
  const { session, loading, error } = useAccount();
  const location = useLocation();
  const user = session.user;
  if (!user) return null;

  // /\/+$/ là biểu thức chính quy tìm các dấu / ở cuối; bỏ chúng để nhận diện cùng một trang nhất quán.
  const pathname = location.pathname.replace(/\/+$/, '').toLowerCase();
  const areas = accessibleStaffAreas(user);
  if (pathname === '/account' && (loading || error)) return null;

  const canStudy = user.permissions.includes('HOC_KHOA_HOC');
  let tabs: { label: string; to: string }[] = [];
  let currentIndex = 0;
  if (canStudy) {
    tabs = [
      { label: 'Study', to: '/learn' },
      { label: 'Practice', to: '/practice' },
    ];
    currentIndex = pathname.startsWith('/practice') ? 1 : 0;
  }

  return (
    <header className={styles.header}>
      <Link className={styles.brand} to="/" aria-label="Syntaqma, trang chủ">
        <span className={styles.wordmark}>Syntaqma</span>
        <span className={styles.monogram} aria-hidden="true">
          S
        </span>
      </Link>
      <nav
        className={styles.pill}
        aria-label="Điều hướng không gian"
        // data-* là thuộc tính HTML tự đặt; CSS đọc chỉ số này để trượt nền pill, không đổi thứ tự các tab.
        data-active-index={currentIndex}
      >
        <span className={styles.cursor} aria-hidden="true" />
        {tabs.length > 0 ? (
          tabs.map((tab, index) => (
            <Link
              key={tab.label}
              className={styles.tab}
              to={tab.to}
              aria-current={index === currentIndex ? 'page' : undefined}
              onClick={(event) => {
                if (
                  index === currentIndex &&
                  pathname === tab.to.split('?')[0]
                ) {
                  event.preventDefault();
                }
              }}
            >
              {tab.label}
            </Link>
          ))
        ) : (
          <span className={styles.tab} data-current>
            Tổng quan
          </span>
        )}
      </nav>
      <ProfileMenu
        // key thay đổi khiến React tạo lại ProfileMenu với trạng thái đóng khi chuyển sang mục lịch sử URL khác.
        key={location.key}
        user={user}
        areas={areas}
        pathname={pathname}
      />
    </header>
  );
}

/**
 * Mở thông tin đã có trong session và các liên kết phù hợp với quyền/vị trí đặt avatar.
 * Component cha dùng location.key để tạo popup đóng khi điều hướng; đây không phải form sửa hồ sơ.
 */
export function ProfileMenu({
  user,
  areas,
  pathname,
  placement = 'header',
}: {
  user: StaffUser;
  areas: StaffArea[];
  pathname: string;
  placement?: 'header' | 'sidebar';
}) {
  const canStudy = user.permissions.includes('HOC_KHOA_HOC');
  const [profileOpen, setProfileOpen] = useState(false);
  // ref giữ phần tử DOM thật để kiểm tra click/focus; <HTMLDivElement> mô tả loại phần tử, null là lúc chưa gắn vào trang.
  const profile = useRef<HTMLDivElement>(null);
  const profileButton = useRef<HTMLButtonElement>(null);
  // useId tạo mã cho cặp aria-controls/id, giúp công cụ hỗ trợ biết nút avatar điều khiển vùng nào.
  const profileId = useId();

  /**
   * Chỉ đăng ký listener khi popup mở và gỡ đúng listener trong cleanup.
   * Bên trong dialog có cơ chế đóng/focus riêng nên popup tránh can thiệp vào dialog đó.
   */
  useEffect(() => {
    if (!profileOpen) return;
    /**
     * Click/chạm ngoài popup đóng menu, trừ khi đích tương tác thuộc một dialog.
     */
    function closeOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        // ?. chỉ gọi contains khi phần tử ref đã tồn tại; contains kiểm tra đích bấm nằm bên trong popup hay không.
        !profile.current?.contains(event.target) &&
        !insideDialog(event.target)
      ) {
        setProfileOpen(false);
      }
    }
    /**
     * Escape chưa bị xử lý sẽ đóng popup; nếu focus đang ở popup thì trả về nút avatar.
     * Không giành Escape đã được dialog hoặc thành phần con xử lý.
     */
    function closeWithEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (profile.current?.contains(document.activeElement)) {
        profileButton.current?.focus();
      }
      setProfileOpen(false);
    }
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeWithEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeWithEscape);
    };
  }, [profileOpen]);

  return (
    <div
      className={styles.profile}
      data-placement={placement}
      ref={profile}
      onBlur={(event) => {
        if (
          profileOpen &&
          !event.currentTarget.contains(event.relatedTarget) &&
          !insideDialog(event.relatedTarget)
        ) {
          setProfileOpen(false);
        }
      }}
    >
      <button
        ref={profileButton}
        type="button"
        className={styles.avatar}
        aria-label="Hồ sơ của bạn"
        aria-expanded={profileOpen}
        aria-controls={profileId}
        onClick={() => setProfileOpen(!profileOpen)}
      >
        {Array.from(user.displayName.trim())[0]?.toLocaleUpperCase('vi-VN') ||
          'S'}
      </button>
      <section
        className={styles.panel}
        id={profileId}
        aria-label="Hồ sơ và không gian của bạn"
        hidden={!profileOpen}
      >
        {profileOpen && (
          <>
            <p className={styles.name}>{user.displayName}</p>
            <p className={styles.email}>{user.email}</p>
            <p className={styles.verified}>Email đã xác minh</p>
            <dl className={styles.details}>
              <SurveyDetails survey={user.survey} />
            </dl>
            <nav className={styles.links} aria-label="Liên kết hồ sơ">
              <Link to="/account">Hồ sơ</Link>
              {canStudy && <Link to="/learn/writing">Bài viết của tôi</Link>}
              {canStudy &&
                placement === 'header' &&
                (pathname.startsWith('/studio') || pathname === '/account') && (
                  <Link to="/learn">Không gian Study</Link>
                )}
              {placement === 'header' &&
                areas.map((item) => (
                  <Link
                    key={item.id}
                    to={item.path}
                    aria-current={item.path === pathname ? 'page' : undefined}
                  >
                    {item.title}
                  </Link>
                ))}
              <Link to="/account?logout=1">Đăng xuất</Link>
            </nav>
          </>
        )}
      </section>
    </div>
  );
}
