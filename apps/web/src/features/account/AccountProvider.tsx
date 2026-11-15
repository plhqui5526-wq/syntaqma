import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { accountApi, anonymousSession } from './api';
import type { Session } from './api';
import { AccountContext } from './AccountContext';

export function AccountProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>(anonymousSession);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // Đăng nhập, đăng xuất và lần tải mới đều vô hiệu phản hồi đang chờ.
  const generation = useRef(0);

  const acceptSession = useCallback((next: Session) => {
    generation.current++;
    setSession(next);
    setLoading(false);
    setError('');
  }, []);

  const refresh = useCallback(async () => {
    const requestGeneration = ++generation.current;
    setLoading(true);
    setError('');
    try {
      const next = await accountApi.session();
      if (requestGeneration === generation.current) setSession(next);
    } catch {
      if (requestGeneration === generation.current) {
        setError('Chưa kiểm tra được phiên đăng nhập. Hãy thử lại.');
      }
    } finally {
      if (requestGeneration === generation.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    return () => {
      generation.current++;
    };
  }, [refresh]);

  return (
    <AccountContext.Provider
      value={{ session, loading, error, acceptSession, refresh }}
    >
      {children}
    </AccountContext.Provider>
  );
}
