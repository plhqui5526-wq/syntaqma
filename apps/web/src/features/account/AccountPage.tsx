import { Button } from '../../shared/components/Button';
import { useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { AccountLayout } from './AccountLayout';
import { useAccount } from './AccountContext';
import { accountApi, anonymousSession } from './api';
import { ApiError } from '../../shared/api/request';
import styles from './Account.module.css';
import { accessibleStaffAreas, staffAreas } from '../staff/areas';
import { SurveyDetails } from './SurveyDetails';

const roleLabels: Record<string, string> = {
  NguoiHoc: 'Người học',
  ...Object.fromEntries(staffAreas.map((area) => [area.role, area.title])),
};

export function AccountPage() {
  const { session, loading, error, acceptSession, refresh } = useAccount();
  const [params] = useSearchParams();
  const confirmLogout = params.get('logout') === '1';
  const [busy, setBusy] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  async function logout() {
    if (busy) return;
    setBusy(true);
    setLogoutError('');
    try {
      await accountApi.logout();
      acceptSession(anonymousSession);
    } catch (failure) {
      setLogoutError(
        failure instanceof ApiError
          ? failure.message
          : 'Chưa đăng xuất được. Hãy thử lại.',
      );
    } finally {
      setBusy(false);
    }
  }
  if (loading)
    return (
      <AccountLayout title="Tài khoản của bạn">
        <p role="status">Đang kiểm tra phiên đăng nhập…</p>
      </AccountLayout>
    );
  if (error)
    return (
      <AccountLayout title="Tài khoản của bạn">
        <p role="alert">{error}</p>
        <Button variant="primary" onClick={() => void refresh()}>
          Thử lại
        </Button>
      </AccountLayout>
    );
  if (session.status !== 'authenticated')
    return <Navigate to="/login" replace />;
  return (
    <AccountLayout
      title={
        confirmLogout
          ? 'Đăng xuất khỏi Syntaqma?'
          : `Chào ${session.user.displayName}`
      }
      showBrand={false}
    >
      <dl className={styles.details}>
        <div>
          <dt>Email đã xác minh</dt>
          <dd>{session.user.email}</dd>
        </div>
        <div>
          <dt>Vai trò</dt>
          <dd>
            {session.user.roles
              .map((role) => roleLabels[role] ?? role)
              .join(', ') || 'Chưa được phân công'}
          </dd>
        </div>
        <SurveyDetails survey={session.user.survey} />
      </dl>
      {logoutError && (
        <p className={styles.error} role="alert">
          {logoutError}
        </p>
      )}
      <div className={styles.actions}>
        {confirmLogout && <Link to="/account">Hủy đăng xuất</Link>}
        {!confirmLogout && <Link to="/account/change-password">Đổi mật khẩu</Link>}
        {!confirmLogout && <Link to="/account/mfa">Xác thực hai bước</Link>}
        {accessibleStaffAreas(session.user).map((area) => (
          <Link key={area.id} to={area.path}>
            Vào không gian {area.title} →
          </Link>
        ))}
        {session.user.permissions.includes('HOC_KHOA_HOC') && (
          <Link to="/learn">Vào không gian học →</Link>
        )}
        <Button
          variant="secondary"
          disabled={busy}
          onClick={() => void refresh()}
        >
          Kiểm tra lại tài khoản
        </Button>
        <Button variant="primary" disabled={busy} onClick={() => void logout()}>
          {busy ? 'Đang đăng xuất…' : 'Đăng xuất'}
        </Button>
        <Link to="/">Về trang chủ</Link>
      </div>
    </AccountLayout>
  );
}
