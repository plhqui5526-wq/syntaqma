import { createContext, useContext } from 'react';
import type { Session } from './api';

export interface AccountState {
  session: Session;
  loading: boolean;
  error: string;
  acceptSession: (session: Session) => void;
  refresh: () => Promise<void>;
}
export const AccountContext = createContext<AccountState | null>(null);

export function useAccount() {
  const account = useContext(AccountContext);
  if (!account) throw new Error('Thiếu AccountProvider.');
  return account;
}
