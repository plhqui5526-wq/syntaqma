import { Button } from '../../shared/components/Button';
import { Input } from '../../shared/components/FormControls';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { AccountLayout } from './AccountLayout';
import { useAccount } from './AccountContext';
import { accountApi } from './api';
import { signInDestination } from './sign-in-destination';
import { ApiError } from '../../shared/api/request';
import {
  hasSurveyResponses,
  onboardingDraftSchema,
  responsesFromDraft,
} from '../onboarding/model/survey';
import {
  clearOnboardingDraft,
  readOnboardingDraft,
} from '../onboarding/storage/onboardingDraftStore';
import styles from './Account.module.css';

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const registering = mode === 'register';
  const { state } = useLocation();
  const { session, acceptSession } = useAccount();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState<{ emailSent: boolean } | null>(null);
  const [unverified, setUnverified] = useState(false);
  if (session.status === 'authenticated')
    return (
      <Navigate to={signInDestination(session.user, state?.returnTo)} replace />
    );

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError('');
    setFieldErrors({});
    setUnverified(false);
    if (registering && password !== confirmation) {
      setFieldErrors({ confirmation: 'Hai mật khẩu chưa giống nhau.' });
      return;
    }
    setBusy(true);
    try {
      if (registering) {
        const routedDraft = onboardingDraftSchema.safeParse(state?.surveyDraft);
        const survey = state?.skipSurvey
          ? undefined
          : responsesFromDraft(routedDraft.success ? routedDraft.data : readOnboardingDraft());
        const result = await accountApi.register({
          displayName,
          email,
          password,
          survey: survey && hasSurveyResponses(survey) ? survey : undefined,
        });
        clearOnboardingDraft();
        setPassword('');
        setConfirmation('');
        setPending(result);
      } else {
        acceptSession(await accountApi.login(email, password));
        setPassword('');
      }
    } catch (failure) {
      setError(
        failure instanceof ApiError
          ? failure.message
          : 'Chưa thực hiện được yêu cầu. Hãy thử lại.',
      );
      if (failure instanceof ApiError) {
        setFieldErrors(failure.fieldErrors);
        setUnverified(failure.code === 'EMAIL_UNVERIFIED');
      }
    } finally {
      setBusy(false);
    }
  }

  if (pending)
    return (
      <AccountLayout title="Kiểm tra hộp thư của bạn">
        <p>
          Đã tạo tài khoản cho <strong>{email}</strong>. Bạn cần xác minh email
          trước khi đăng nhập.
        </p>
        <p className={styles.hint}>
          {pending.emailSent
            ? 'Thư xác minh đã được chuyển tới dịch vụ gửi thư. Hãy kiểm tra cả mục thư rác. Liên kết có hiệu lực 30 phút.'
            : 'Thư xác minh chưa gửi được. Tài khoản và câu trả lời khảo sát đã được giữ lại; bạn có thể yêu cầu gửi lại.'}
        </p>
        <div className={styles.actions}>
          <Link to="/resend-verification">Gửi lại thư xác minh</Link>
          <Link to="/login">Đến trang đăng nhập</Link>
        </div>
      </AccountLayout>
    );

  function field(name: string) {
    return fieldErrors[name] ? (
      <span className={styles.error} id={`auth-${name}-error`} role="alert">
        {fieldErrors[name]}
      </span>
    ) : null;
  }
  return (
    <AccountLayout
      title={registering ? 'Tạo tài khoản Syntaqma' : 'Chào mừng bạn trở lại'}
    >
      {registering && (
        <p className={styles.hint}>
          Câu trả lời khảo sát sẽ được lưu cùng tài khoản. Một thư xác minh sẽ
          được gửi đến email của bạn.
        </p>
      )}
      <form className={styles.form} onSubmit={submit}>
        {registering && (
          <label className={styles.field}>
            Tên hiển thị
            <Input
              name="displayName"
              aria-invalid={Boolean(fieldErrors.displayName) || undefined}
              aria-describedby={
                fieldErrors.displayName ? 'auth-displayName-error' : undefined
              }
              autoComplete="nickname"
              required
              minLength={2}
              maxLength={50}
              value={displayName}
              disabled={busy}
              onChange={(event) => setDisplayName(event.target.value)}
            />
            {field('displayName')}
          </label>
        )}
        <label className={styles.field}>
          Email
          <Input
            name="email"
            aria-invalid={Boolean(fieldErrors.email) || undefined}
            aria-describedby={
              fieldErrors.email ? 'auth-email-error' : undefined
            }
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            value={email}
            disabled={busy}
            onChange={(event) => setEmail(event.target.value)}
          />
          {field('email')}
        </label>
        <label className={styles.field}>
          Mật khẩu
          <Input
            name="password"
            aria-invalid={Boolean(fieldErrors.password) || undefined}
            aria-describedby={
              fieldErrors.password ? 'auth-password-error' : undefined
            }
            type="password"
            autoComplete={registering ? 'new-password' : 'current-password'}
            required
            minLength={8}
            maxLength={128}
            value={password}
            disabled={busy}
            onChange={(event) => setPassword(event.target.value)}
          />
          {field('password')}
        </label>
        {registering && (
          <label className={styles.field}>
            Nhập lại mật khẩu
            <Input
              name="confirmation"
              aria-invalid={Boolean(fieldErrors.confirmation) || undefined}
              aria-describedby={
                fieldErrors.confirmation ? 'auth-confirmation-error' : undefined
              }
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={128}
              value={confirmation}
              disabled={busy}
              onChange={(event) => setConfirmation(event.target.value)}
            />
            {field('confirmation')}
          </label>
        )}
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        {unverified && (
          <Link to="/resend-verification">Gửi lại thư xác minh email</Link>
        )}
        <Button loading={busy} variant="primary" disabled={busy} type="submit">
          {busy ? 'Đang xử lý…' : registering ? 'Tạo tài khoản' : 'Đăng nhập'}
        </Button>
      </form>
      <p className={styles.hint}>
        {registering ? (
          <>
            Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
          </>
        ) : (
          <>
            Chưa có tài khoản? <Link to="/survey">Bắt đầu cùng Syntaqma</Link>
          </>
        )}
      </p>
      {!registering && (
        <Link to="/resend-verification">Chưa nhận được thư xác minh?</Link>
      )}
    </AccountLayout>
  );
}
