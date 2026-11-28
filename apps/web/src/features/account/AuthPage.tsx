import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Button } from '../../shared/components/Button';
import { Input } from '../../shared/components/FormControls';
import { ApiError } from '../../shared/api/request';
import { onboardingDraftSchema } from '../onboarding/model/survey';
import { clearOnboardingDraft, writeOnboardingDraft } from '../onboarding/storage/onboardingDraftStore';
import { AccountLayout } from './AccountLayout';
import { useAccount } from './AccountContext';
import { accountApi } from './api';
import type { MfaMode } from './api';
import { MfaPrompt } from './MfaPage';
import { signInDestination } from './sign-in-destination';
import styles from './Account.module.css';

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const registering = mode === 'register';
  const { state } = useLocation();
  const { session, acceptSession } = useAccount();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [mfa, setMfa] = useState<MfaMode>();
  if (session.status === 'authenticated') {
    return <Navigate to={signInDestination(session.user, state?.returnTo)} replace />;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError('');
    setFieldErrors({});
    setBusy(true);
    try {
      if (registering) {
        await accountApi.register(email);
        if (state?.skipSurvey) {
          clearOnboardingDraft();
        } else {
          const draft = onboardingDraftSchema.safeParse(state?.surveyDraft);
          if (draft.success) {
            try { writeOnboardingDraft(draft.data); } catch { /* Verification works without a draft. */ }
          }
        }
        setPending(true);
      } else {
        const result = await accountApi.login(email, password);
        if (result.status === 'mfa-required' || result.status === 'mfa-setup') {
          setMfa(result.status);
        } else if ('user' in result) {
          acceptSession(result);
        }
        setPassword('');
      }
    } catch (failure) {
      setError(failure instanceof ApiError ? failure.message : 'Chưa thực hiện được yêu cầu. Hãy thử lại.');
      if (failure instanceof ApiError) setFieldErrors(failure.fieldErrors);
    } finally {
      setBusy(false);
    }
  }

  if (mfa) return <MfaPrompt mode={mfa} onComplete={acceptSession} onCancel={() => setMfa(undefined)} />;

  if (pending) return (
    <AccountLayout title="Kiểm tra hộp thư của bạn">
      <p>
        Nếu <strong>{email}</strong> cần xác minh, hãy mở thư trong vòng 30 phút
        để đặt mật khẩu. Nếu chưa thấy thư, hãy kiểm tra thư rác hoặc gửi lại.
      </p>
      <div className={styles.actions}>
        <Link to="/resend-verification">Gửi lại thư xác minh</Link>
        <Link to="/login">Đến trang đăng nhập</Link>
      </div>
    </AccountLayout>
  );

  return (
    <AccountLayout title={registering ? 'Tạo tài khoản Syntaqma' : 'Chào mừng bạn trở lại'}>
      <form className={styles.form} onSubmit={submit}>
        <label className={styles.field}>
          Email
          <Input name="email" type="email" autoComplete="email" required maxLength={254}
            aria-invalid={Boolean(fieldErrors.email) || undefined}
            aria-describedby={fieldErrors.email ? 'auth-email-error' : undefined}
            value={email} disabled={busy} onChange={(event) => setEmail(event.target.value)} />
          {fieldErrors.email && <span id="auth-email-error" className={styles.error}>{fieldErrors.email}</span>}
        </label>
        {!registering && (
          <label className={styles.field}>
            Mật khẩu
            <Input name="password" type="password" autoComplete="current-password"
              required maxLength={256} value={password} disabled={busy}
              onChange={(event) => setPassword(event.target.value)} />
          </label>
        )}
        {error && <p className={styles.error} role="alert">{error}</p>}
        <Button loading={busy} variant="primary" disabled={busy} type="submit">
          {busy ? 'Đang xử lý…' : registering ? 'Gửi thư xác minh' : 'Đăng nhập'}
        </Button>
      </form>
      {registering ? (
        <p className={styles.hint}>Đã có tài khoản? <Link to="/login">Đăng nhập</Link></p>
      ) : (
        <>
          <div className={styles.actions}>
            <Link to="/forgot-password">Quên mật khẩu?</Link>
            <Link to="/resend-verification">Chưa nhận được thư xác minh?</Link>
          </div>
          <p className={styles.hint}>Chưa có tài khoản? <Link to="/survey">Bắt đầu cùng Syntaqma</Link></p>
        </>
      )}
    </AccountLayout>
  );
}
