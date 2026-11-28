import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Button } from '../../shared/components/Button';
import { Input } from '../../shared/components/FormControls';
import { ApiError } from '../../shared/api/request';
import { AccountLayout } from './AccountLayout';
import { useAccount } from './AccountContext';
import { accountApi } from './api';
import styles from './Account.module.css';

export function NewPasswordFields() {
  return (
    <>
      <label className={styles.field}>
        Mật khẩu mới
        <Input name="password" type="password" autoComplete="new-password" required minLength={15} maxLength={256} />
      </label>
      <label className={styles.field}>
        Nhập lại mật khẩu mới
        <Input name="confirmation" type="password" autoComplete="new-password" required minLength={15} maxLength={256} />
      </label>
    </>
  );
}

export function passwordFrom(form: FormData): string {
  const password = String(form.get('password') ?? '');
  if (password !== form.get('confirmation')) throw new Error('Hai mật khẩu chưa giống nhau.');
  return password;
}

export function ForgotPasswordPage() {
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const email = String(new FormData(event.currentTarget).get('email') ?? '');
    setBusy(true);
    setSent(false);
    setError('');
    try {
      await accountApi.forgot(email);
      setSent(true);
    } catch (failure) {
      setError(failure instanceof ApiError ? failure.message : 'Chưa gửi được yêu cầu. Hãy thử lại.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AccountLayout title="Quên mật khẩu">
      <form className={styles.form} onSubmit={submit}>
        <label className={styles.field}>
          Email
          <Input name="email" type="email" autoComplete="email" required maxLength={254} />
        </label>
        {sent && <p role="status">Nếu tài khoản đủ điều kiện, bạn sẽ nhận được thư đặt lại mật khẩu.</p>}
        {error && <p className={styles.error} role="alert">{error}</p>}
        <Button variant="primary" type="submit" loading={busy} disabled={busy}>Gửi liên kết</Button>
      </form>
      <Link to="/login">Về trang đăng nhập</Link>
    </AccountLayout>
  );
}

export function ChangePasswordPage() {
  const { session, loading } = useAccount();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  if (!loading && session.status !== 'authenticated') return <Navigate to="/login" replace />;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      await accountApi.changePassword(String(data.get('currentPassword') ?? ''), passwordFrom(data));
      setDone(true);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Chưa đổi được mật khẩu. Hãy thử lại.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AccountLayout title="Đổi mật khẩu">
      {loading && <p role="status">Đang kiểm tra phiên…</p>}
      {done && <p role="status">Đã đổi mật khẩu và đăng xuất các phiên khác.</p>}
      {!loading && !done && (
        <form className={styles.form} onSubmit={submit}>
          <label className={styles.field}>
            Mật khẩu hiện tại
            <Input name="currentPassword" type="password" autoComplete="current-password" required maxLength={256} />
          </label>
          <NewPasswordFields />
          {error && <p className={styles.error} role="alert">{error}</p>}
          <Button variant="primary" type="submit" loading={busy} disabled={busy}>Đổi mật khẩu</Button>
        </form>
      )}
      <Link to="/account">Về tài khoản</Link>
    </AccountLayout>
  );
}
