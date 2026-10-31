import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { accountApi, anonymousSession } from './api';
import type { Session } from './api';
import { AccountContext } from './AccountContext';

export function AccountProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>(anonymousSession);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const generation = useRef(0);
  const acceptSession = useCallback((next: Session) => {
    generation.current++;
    setSession(next);
    setLoading(false);
    setError('');
  }, []);
  const refresh = useCallback(async () => {
    const current = ++generation.current;
    setLoading(true);
    setError('');
    try {
      const next = await accountApi.session();
      if (current === generation.current) setSession(next);
    } catch {
      if (current === generation.current)
        setError('Chưa kiểm tra được phiên đăng nhập. Hãy thử lại.');
    } finally {
      if (current === generation.current) setLoading(false);
    }
  }, []);
  useEffect(() => {
    let cancelled = false;
    const current = ++generation.current;
    accountApi
      .session()
      .then((next) => {
        if (!cancelled && current === generation.current) setSession(next);
      })
      .catch(() => {
        if (!cancelled && current === generation.current)
          setError('Chưa kiểm tra được phiên đăng nhập. Hãy thử lại.');
      })
      .finally(() => {
        if (!cancelled && current === generation.current) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);
  return (
    <AccountContext.Provider
      value={{ session, loading, error, acceptSession, refresh }}
    >
      {children}
    </AccountContext.Provider>
  );
}
