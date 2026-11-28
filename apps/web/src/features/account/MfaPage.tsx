import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Button } from '../../shared/components/Button';
import { Input } from '../../shared/components/FormControls';
import { AccountLayout } from './AccountLayout';
import { useAccount } from './AccountContext';
import { accountApi } from './api';
import type { MfaMode, Session } from './api';
import styles from './Account.module.css';

function CodeField({ recovery }: { recovery: boolean }) {
  return (
    <label className={styles.field}>
      {recovery ? 'Mã từ ứng dụng hoặc mã khôi phục' : 'Mã từ ứng dụng'}
      <Input name="code" autoComplete="one-time-code" required maxLength={40}
        inputMode={recovery ? 'text' : 'numeric'} />
    </label>
  );
}

function RecoveryCodes({ codes, done }: { codes: string[]; done: () => void }) {
  return (
    <AccountLayout title="Lưu mã khôi phục">
      <p>Mỗi mã chỉ dùng một lần. Hãy lưu ở nơi riêng tư. Các mã sẽ không hiện lại.</p>
      <ul>{codes.map((code) => <li key={code}><code>{code}</code></li>)}</ul>
      <Button variant="primary" onClick={done}>Tôi đã lưu mã</Button>
    </AccountLayout>
  );
}

export function MfaPrompt({ mode, onComplete, onCancel }: {
  mode: MfaMode;
  onComplete: (session: Session) => void;
  onCancel: () => void;
}) {
  const enroll = mode === 'mfa-setup';
  const [setup, setSetup] = useState<{ secret: string; image: string }>();
  const [result, setResult] = useState<{ session: Session; recoveryCodes: string[] }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!enroll) return;
    const pending = new AbortController();
    void accountApi.mfaSetup(pending.signal).then(setSetup).catch((failure: unknown) => {
      if (!pending.signal.aborted) setError(failure instanceof Error ? failure.message : 'Chưa tải được mã thiết lập.');
    });
    return () => pending.abort();
  }, [enroll]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const code = String(new FormData(event.currentTarget).get('code') ?? '');
    setBusy(true);
    setError('');
    try {
      const next = await accountApi.mfaFinish(code);
      if (next.recoveryCodes) setResult({ session: next.session, recoveryCodes: next.recoveryCodes });
      else onComplete(next.session);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Chưa xác thực được mã.');
    } finally {
      setBusy(false);
    }
  }

  if (result) return <RecoveryCodes codes={result.recoveryCodes} done={() => onComplete(result.session)} />;

  return (
    <AccountLayout title={enroll ? 'Thiết lập xác thực hai bước' : 'Xác thực hai bước'}>
      {setup && (
        <div className={styles.field}>
          <img src={setup.image} alt="Mã QR thiết lập ứng dụng xác thực" width={184} height={184} />
          <span>Mã thiết lập thủ công</span>
          <code>{setup.secret}</code>
        </div>
      )}
      {error && <p className={styles.error} role="alert">{error}</p>}
      {(!enroll || setup) && (
        <form className={styles.form} onSubmit={submit}>
          <CodeField recovery={!enroll} />
          <Button variant="primary" type="submit" loading={busy} disabled={busy}>Xác nhận</Button>
        </form>
      )}
      <Button variant="secondary" onClick={onCancel}>Quay lại</Button>
    </AccountLayout>
  );
}

export function MfaSettingsPage() {
  const { session, loading, acceptSession } = useAccount();
  const [enrolling, setEnrolling] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [codes, setCodes] = useState<string[]>();
  if (loading) return <AccountLayout title="Xác thực hai bước"><p role="status">Đang kiểm tra phiên…</p></AccountLayout>;
  if (session.status !== 'authenticated') return <Navigate to="/login" replace />;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const data = new FormData(event.currentTarget);
    const password = String(data.get('password') ?? '');
    const code = String(data.get('code') ?? '');
    const action = submitter instanceof HTMLButtonElement ? submitter.value : 'enroll';
    setBusy(true);
    setError('');
    setNotice('');
    try {
      if (action === 'rotate' || action === 'disable') {
        const result = await accountApi.mfaManage(password, code, action);
        acceptSession(result.session);
        setCodes(result.recoveryCodes);
        if (action === 'disable') setNotice('Đã tắt xác thực hai bước.');
      } else {
        await accountApi.mfaBegin(password, code || undefined);
        setEnrolling(true);
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Chưa cập nhật được xác thực hai bước.');
    } finally {
      setBusy(false);
    }
  }
  if (codes) return <RecoveryCodes codes={codes} done={() => setCodes(undefined)} />;
  if (enrolling) {
    return <MfaPrompt mode="mfa-setup" onCancel={() => setEnrolling(false)} onComplete={(next) => {
      acceptSession(next);
      setEnrolling(false);
      setNotice('Đã thiết lập xác thực hai bước.');
    }} />;
  }
  return (
    <AccountLayout title="Xác thực hai bước">
      <form className={styles.form} onSubmit={submit}>
        <label className={styles.field}>
          Mật khẩu hiện tại
          <Input name="password" type="password" autoComplete="current-password" required maxLength={256} />
        </label>
        {session.user.mfaEnabled && <CodeField recovery />}
        {error && <p className={styles.error} role="alert">{error}</p>}
        {notice && <p role="status">{notice}</p>}
        <Button variant="primary" type="submit" value="enroll" loading={busy} disabled={busy}>
          {session.user.mfaEnabled ? 'Đổi ứng dụng xác thực' : 'Bật xác thực hai bước'}
        </Button>
        {session.user.mfaEnabled && (
          <Button variant="secondary" type="submit" value="rotate" disabled={busy}>Tạo mã khôi phục mới</Button>
        )}
        {session.user.mfaEnabled && !session.user.permissions.includes('VAN_HANH_HE_THONG') && (
          <Button variant="secondary" type="submit" value="disable" disabled={busy}>Tắt xác thực hai bước</Button>
        )}
      </form>
      <Link to="/account">Về tài khoản</Link>
    </AccountLayout>
  );
}
