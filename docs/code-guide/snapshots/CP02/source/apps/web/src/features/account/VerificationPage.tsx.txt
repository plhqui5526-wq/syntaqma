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
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  async function resend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage('');
    setError('');
    try {
      await accountApi.resend(email);
      setMessage(
        'Nếu tài khoản còn chờ xác minh, thư sẽ được gửi đến email này. Hãy kiểm tra thư rác và chờ ít nhất một phút trước khi yêu cầu lại.',
      );
    } catch (failure) {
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
        {message && <p role="status">{message}</p>}
        <Button type="submit" loading={busy} variant="primary" disabled={busy}>
          {busy ? 'Đang gửi…' : 'Gửi thư xác minh'}
        </Button>
      </form>
      <p>
        <Link to="/login">Về trang đăng nhập</Link>
      </p>
    </AccountLayout>
  );
}
