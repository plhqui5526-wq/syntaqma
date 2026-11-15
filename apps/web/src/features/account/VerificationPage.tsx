import { Button } from '../../shared/components/Button';
import { Input } from '../../shared/components/FormControls';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AccountLayout } from './AccountLayout';
import { accountApi } from './api';
import { ApiError } from '../../shared/api/request';
import styles from './Account.module.css';

export function VerificationPage() {
  const [credentials] = useState(
    () => new URLSearchParams(window.location.hash.slice(1)),
  );
  const [status, setStatus] = useState<'ready' | 'busy' | 'done' | 'error'>(
    'ready',
  );
  const [error, setError] = useState('');
  useEffect(() => {
    window.history.replaceState(
      window.history.state,
      '',
      window.location.pathname + window.location.search,
    );
  }, []);
  const id = credentials.get('id');
  const token = credentials.get('token');
  async function confirm() {
    if (!id || !token || status === 'busy' || status === 'done') return;
    setStatus('busy');
    try {
      await accountApi.verify(id, token);
      setStatus('done');
    } catch (failure) {
      setStatus('error');
      setError(
        failure instanceof ApiError
          ? failure.message
          : 'Chưa xác minh được email. Hãy thử lại.',
      );
    }
  }
  return (
    <AccountLayout
      title={status === 'done' ? 'Email đã được xác minh' : 'Xác minh email'}
    >
      {status === 'done' ? (
        <>
          <p>Bạn đã có thể đăng nhập vào Syntaqma.</p>
          <Link to="/login">Đăng nhập</Link>
        </>
      ) : (
        <>
          <p>
            {id && token
              ? 'Bấm nút bên dưới để xác nhận bạn sở hữu địa chỉ email này.'
              : 'Hãy mở liên kết trong thư xác minh. Nếu liên kết bị thiếu hoặc đã hết hạn, bạn có thể yêu cầu thư mới.'}
          </p>
          {status === 'error' && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
          <div className={styles.actions}>
            {id && token && (
              <Button
                loading={status === 'busy'}
                variant="primary"
                disabled={status === 'busy'}
                onClick={() => void confirm()}
              >
                {status === 'busy' ? 'Đang xác minh…' : 'Xác minh email'}
              </Button>
            )}
            <Link to="/resend-verification">Gửi lại thư xác minh</Link>
          </div>
        </>
      )}
    </AccountLayout>
  );
}

export function ResendVerificationPage() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState('');
  const [retryAt, setRetryAt] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const sent = sentTo !== '' && sentTo === email.trim().toLowerCase();
  useEffect(() => {
    if (!retryAt) return;
    const timer = window.setInterval(() => {
      const seconds = Math.max(0, Math.ceil((retryAt - Date.now()) / 1000));
      setRemaining(seconds);
      if (seconds === 0) window.clearInterval(timer);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [retryAt]);
  const [error, setError] = useState('');
  async function resend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || (sent && remaining > 0)) return;
    setBusy(true);
    setSentTo('');
    setError('');
    try {
      await accountApi.resend(email);
      setSentTo(email.trim().toLowerCase());
      // Cùng khoảng chờ 60 giây của server; đếm theo thời điểm để tab nền không làm sai đồng hồ.
      setRetryAt(Date.now() + 60_000);
      setRemaining(60);
    } catch (failure) {
      setSentTo('');
      setRetryAt(0);
      setRemaining(0);
      setError(
        failure instanceof ApiError
          ? failure.message
          : 'Chưa gửi được thư. Hãy thử lại.',
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <AccountLayout title="Gửi lại thư xác minh">
      <p className={styles.hint}>
        Nhập email đã dùng để tạo tài khoản. Mỗi liên kết mới có hiệu lực 30
        phút và thay thế liên kết cũ.
      </p>
      <form className={styles.form} onSubmit={resend}>
        <label className={styles.field}>
          Email
          <Input
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            disabled={busy}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        {sent && !error && (
          <p className={styles.success} role="status">
            Yêu cầu đã được tiếp nhận. Nếu email còn chờ xác minh, hãy kiểm tra hộp thư và thư rác.
          </p>
        )}
        <Button
          type="submit"
          loading={busy}
          variant="primary"
          disabled={busy || (sent && remaining > 0)}
        >
          {busy
            ? 'Đang gửi…'
            : sent && remaining > 0
              ? `Đã gửi thư xác minh · ${remaining}s`
              : sent
                ? 'Gửi lại thư xác minh'
                : 'Gửi thư xác minh'}
        </Button>
      </form>
      <p>
        <Link to="/login">Về trang đăng nhập</Link>
      </p>
    </AccountLayout>
  );
}
