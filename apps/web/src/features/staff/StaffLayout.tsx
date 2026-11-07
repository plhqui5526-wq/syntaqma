/**
 * Sidebar nhân sự và menu điện thoại: điều hướng, focus, cuộn nền và kiểm tra lại phiên.
 */
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { useAccount } from '../account/AccountContext';
import { ProfileMenu } from '../account/WorkspaceHeader';
import { Button } from '../../shared/components/Button';
import { Select } from '../../shared/components/FormControls';
import { accessibleStaffAreas } from './areas';
import type { StaffArea } from './areas';
import {
  currentStaffPage,
  staffDestination,
  staffNavigation,
} from './navigation';
import styles from './StaffLayout.module.css';

const mobileQuery = '(max-width: 1023px)';

/**
 * Ghép lựa chọn vùng, nhóm sidebar, hồ sơ và nội dung công việc.
 * Menu mở gắn với location.key; URL thay đổi khiến menu cũ không còn ở trạng thái mở.
 */
export function StaffLayout({
  area,
  children,
}: {
  area?: StaffArea;
  children: ReactNode;
}) {
  const { session, loading, error, refresh } = useAccount();
  const location = useLocation();
  // useNavigate trả hàm chuyển URL khi xử lý sự kiện; Link dùng cho liên kết hiển thị sẵn trong giao diện.
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [mobile, setMobile] = useState(
    () => window.matchMedia?.(mobileQuery).matches ?? false,
  );
  // string | null nghĩa là mã mục lịch sử hoặc chưa mở; so với location.key để menu cũ tự đóng khi đổi URL.
  const [openKey, setOpenKey] = useState<string | null>(null);
  const open = openKey === location.key;
  const panel = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const user = session.user;
  const areas = user ? accessibleStaffAreas(user) : [];
  const items = area && user ? staffNavigation(area, user) : [];
  const current =
    area && user ? currentStaffPage(area, user, params) : undefined;
  // Template literal ghép mã vùng và trang thành chuỗi; ?. cho phép thiếu vùng, ?? cung cấp giá trị thay thế.
  const pageIdentity = `${area?.id ?? 'spaces'}:${current?.id ?? ''}`;

  /**
   * Theo dõi breakpoint cùng ngưỡng với CSS; đổi kích thước sẽ đóng drawer.
   * Listener được gỡ khi unmount, không giữ handler từ layout cũ.
   */
  useEffect(() => {
    const media = window.matchMedia?.(mobileQuery);
    if (!media) return;
    const change = () => {
      setMobile(media.matches);
      setOpenKey(null);
    };
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);

  /**
   * Đưa focus tới tiêu đề khi đổi mục công việc/vùng để người dùng bàn phím nhận biết trang mới.
   * Thay bộ lọc trong cùng mục không đổi pageIdentity.
   */
  useEffect(() => {
    heading.current?.focus();
  }, [pageIdentity]);

  /**
   * Drawer mở trên màn hình nhỏ sẽ khóa cuộn nền và focus nút đóng.
   * Cleanup khôi phục overflow, gỡ listener và trả focus nếu vẫn ở breakpoint điện thoại.
   */
  useEffect(() => {
    if (!mobile || !open) return;
    const previousOverflow = document.body.style.overflow;
    const restoreFocus = menuButton.current;
    document.body.style.overflow = 'hidden';
    closeButton.current?.focus();
    /**
     * Escape đóng drawer và Tab giữ focus bên trong; dialog con được ưu tiên xử lý riêng.
     * Nếu popup hồ sơ đang mở thì để popup nhận Escape trước thay vì đóng cả hai lớp.
     */
    function keyboard(event: KeyboardEvent) {
      if (event.defaultPrevented) return;
      const dialog = (event.target as HTMLElement)?.closest?.(
        '[role="dialog"]',
      );
      if (dialog && dialog !== panel.current) return;
      if (event.key === 'Escape') {
        // Let the profile popup handle its own Escape first.
        if (
          panel.current?.querySelector(
            '[aria-label="Hồ sơ của bạn"][aria-expanded="true"]',
          )
        )
          return;
        event.preventDefault();
        setOpenKey(null);
      }
      if (event.key !== 'Tab') return;
      // querySelectorAll tìm các phần tử có thể nhận focus; ... đổi danh sách DOM thành mảng để lọc/bắt đầu/cuối.
      const controls = [
        ...(panel.current?.querySelectorAll<HTMLElement>(
          'a[href],button:not(:disabled),select:not(:disabled),input:not(:disabled),[tabindex="0"]',
        ) ?? []),
      ].filter((element) => !element.closest('[hidden]'));
      const first = controls[0],
        last = controls.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
    document.addEventListener('keydown', keyboard);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', keyboard);
      if (window.matchMedia?.(mobileQuery).matches) restoreFocus?.focus();
    };
  }, [mobile, open]);

  if (!user) return null;
  // map lấy tên nhóm, Set bỏ các tên trùng, [...] chuyển lại thành mảng để render từng nhóm sidebar.
  const groups = [...new Set(items.map((item) => item.group))];
  return (
    <div className={styles.layout} data-tone={area?.tone ?? 'blue'}>
      <a className={styles.skip} href="#staff-content">
        Đến nội dung công việc
      </a>
      <div className={styles.mobileBar} inert={mobile && open}>
        <Button
          ref={menuButton}
          aria-expanded={open}
          aria-controls="staff-sidebar"
          onClick={() => setOpenKey(location.key)}
        >
          Menu công việc
        </Button>
        <span>{area?.title ?? 'Không gian làm việc'}</span>
      </div>
      {mobile && open && (
        <div
          className={styles.backdrop}
          aria-hidden="true"
          onPointerDown={() => setOpenKey(null)}
        />
      )}
      <aside
        ref={panel}
        id="staff-sidebar"
        className={styles.sidebar}
        hidden={mobile && !open}
        role={mobile && open ? 'dialog' : undefined}
        aria-modal={mobile && open ? true : undefined}
        aria-label="Menu công việc"
      >
        <div className={styles.brandRow}>
          <Link
            to="/"
            className={styles.brand}
            onClick={() => setOpenKey(null)}
          >
            <span aria-hidden="true">S</span>Syntaqma
          </Link>
          {mobile && (
            <Button
              ref={closeButton}
              variant="ghost"
              aria-label="Đóng menu công việc"
              onClick={() => setOpenKey(null)}
            >
              ×
            </Button>
          )}
        </div>
        <label className={styles.roleSelect}>
          Không gian làm việc
          <Select
            value={area?.id ?? ''}
            onChange={(event) => {
              const target = areas.find(
                (item) => item.id === event.target.value,
              );
              if (target) {
                setOpenKey(null);
                navigate(target.path);
              }
            }}
          >
            {!area && (
              <option value="" disabled>
                Chọn vai trò
              </option>
            )}
            {areas.map((item) => (
              <option value={item.id} key={item.id}>
                {item.title}
              </option>
            ))}
          </Select>
        </label>
        <nav className={styles.navigation} aria-label="Điều hướng công việc">
          {groups.map((group) => (
            <div className={styles.group} key={group}>
              <p>{group}</p>
              {items
                .filter((item) => item.group === group)
                .map((item) => (
                  <Link
                    key={item.id}
                    to={staffDestination(area!, item, params)}
                    aria-current={current?.id === item.id ? 'page' : undefined}
                    onClick={() => setOpenKey(null)}
                  >
                    {item.label}
                  </Link>
                ))}
            </div>
          ))}
        </nav>
        <div className={styles.footer}>
          {user.permissions.includes('HOC_KHOA_HOC') && (
            <nav className={styles.learning} aria-label="Không gian học tập">
              <Link to="/learn" onClick={() => setOpenKey(null)}>
                Study
              </Link>
              <Link to="/practice" onClick={() => setOpenKey(null)}>
                Practice
              </Link>
            </nav>
          )}
          <div className={styles.identity}>
            <ProfileMenu
              key={location.key}
              user={user}
              areas={areas}
              pathname={location.pathname}
              placement="sidebar"
            />
            <div>
              <strong>{user.displayName}</strong>
              <small>{user.email}</small>
            </div>
          </div>
          <Button
            variant="ghost"
            loading={loading}
            onClick={() => void refresh()}
          >
            Kiểm tra lại quyền truy cập
          </Button>
        </div>
      </aside>
      <main id="staff-content" className={styles.main} inert={mobile && open}>
        <header className={styles.pageHeader}>
          <p className={styles.role}>{area?.title ?? 'Syntaqma'}</p>
          <h1 ref={heading} tabIndex={-1}>
            {current?.label ?? 'Chọn không gian làm việc'}
          </h1>
        </header>
        {error && (
          <p role="alert" className={styles.error}>
            {error} Nội dung đang nhập được giữ tại trang này.
          </p>
        )}
        <div className={styles.content}>{children}</div>
      </main>
    </div>
  );
}
