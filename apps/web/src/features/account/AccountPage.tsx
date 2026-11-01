import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { AccountLayout } from './AccountLayout';
import { useAccount } from './AccountContext';
import { accountApi, anonymousSession } from './api';
import { ApiError } from '../../shared/api/request';
import styles from './Account.module.css';

const roleLabels: Record<string, string> = {
  NguoiHoc: 'Người học',
  GiaoVien: 'Giáo viên',
  BienTapVien: 'Biên tập viên',
  QuanTriVien: 'Quản trị viên',
};

export function AccountPage() {
  const { session, loading, error, acceptSession, refresh } = useAccount();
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
        <button
          className={styles.button}
          onClick={() => void refresh()}
        >
          Thử lại
        </button>
      </AccountLayout>
    );
  if (session.status !== 'authenticated')
    return (
      <Navigate
        to="/login"
        replace
      />
    );
  return (
    <AccountLayout title={`Chào ${session.user.displayName}`}>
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
      </dl>
      {logoutError && (
        <p
          className={styles.error}
          role="alert"
        >
          {logoutError}
        </p>
      )}
      <div className={styles.actions}>
        {session.user.permissions.includes('HOC_KHOA_HOC') && (
          <Link to="/learn">Vào không gian học →</Link>
        )}
        <button
          className={styles.secondary}
          disabled={busy}
          onClick={() => void refresh()}
        >
          Kiểm tra lại tài khoản
        </button>
        <button
          className={styles.button}
          disabled={busy}
          onClick={() => void logout()}
        >
          {busy ? 'Đang đăng xuất…' : 'Đăng xuất'}
        </button>
        <Link to="/">Về trang chủ</Link>
      </div>
    </AccountLayout>
  );
}
