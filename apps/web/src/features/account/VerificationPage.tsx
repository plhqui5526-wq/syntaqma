import { Button } from '../../shared/components/Button';
import { Input } from '../../shared/components/FormControls';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AccountLayout } from './AccountLayout';
import { accountApi } from './api';
import { NewPasswordFields, passwordFrom } from './PasswordPage';
import { ApiError } from '../../shared/api/request';
import { hasSurveyResponses, responsesFromDraft } from '../onboarding/model/survey';
import { clearOnboardingDraft, readOnboardingDraft } from '../onboarding/storage/onboardingDraftStore';
import styles from './Account.module.css';

export function VerificationPage() {
  return <PasswordLinkPage />;
}

export function ResetPasswordPage() {
  return <PasswordLinkPage recovery />;
}

function PasswordLinkPage({ recovery = false }: { recovery?: boolean }) {
  const [credentials] = useState(() => new URLSearchParams(window.location.hash.slice(1)));
  const [survey] = useState(() => recovery ? undefined : responsesFromDraft(readOnboardingDraft()));
  const [status, setStatus] = useState<'ready' | 'busy' | 'done'>('ready');
  const [error, setError] = useState('');
  const id = credentials.get('id');
  const token = credentials.get('token');
  const retry = recovery ? '/forgot-password' : '/resend-verification';

  useEffect(() => {
    window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!id || !token || status !== 'ready') return;
    const data = new FormData(event.currentTarget);
    setStatus('busy');
    setError('');
    try {
      const password = passwordFrom(data);
      if (recovery) {
        await accountApi.reset(id, token, password);
      } else {
        await accountApi.verify({
          id, token, password,
          displayName: String(data.get('displayName') ?? ''),
          ...(data.has('useSurvey') && survey ? { survey } : {}),
        });
        clearOnboardingDraft();
      }
      setStatus('done');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Chưa thực hiện được yêu cầu. Hãy thử lại.');
      setStatus('ready');
    }
  }

  const title = recovery ? 'Đặt lại mật khẩu' : 'Xác minh email và đặt mật khẩu';
  if (status === 'done') return (
    <AccountLayout title={recovery ? 'Đã đặt lại mật khẩu' : 'Email đã được xác minh'}>
      <Link to="/login">Đăng nhập</Link>
    </AccountLayout>
  );

  return (
    <AccountLayout title={title}>
      {id && token ? (
        <form className={styles.form} onSubmit={submit}>
          {!recovery && (
            <label className={styles.field}>
              Tên hiển thị
              <Input name="displayName" autoComplete="nickname" required minLength={2} maxLength={50} />
            </label>
          )}
          <NewPasswordFields />
          {survey && hasSurveyResponses(survey) && (
            <label><input type="checkbox" name="useSurvey" /> Lưu câu trả lời khảo sát đang giữ trên tab này</label>
          )}
          {error && <p className={styles.error} role="alert">{error}</p>}
          <Button variant="primary" type="submit" loading={status === 'busy'} disabled={status === 'busy'}>
            {recovery ? 'Đặt lại mật khẩu' : 'Xác minh và đặt mật khẩu'}
          </Button>
        </form>
      ) : (
        <p>Hãy mở liên kết trong thư. Nếu liên kết cũ không dùng được, hãy yêu cầu liên kết mới.</p>
      )}
      <Link to={retry}>Yêu cầu liên kết mới</Link>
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
              ? `Đã nhận yêu cầu · ${remaining}s`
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
