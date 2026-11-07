import workStyles from '../staff/StaffWork.module.css';
import { Button } from '../../shared/components/Button';
import { Input } from '../../shared/components/FormControls';
import { useEffect, useRef, useState } from 'react';
import { administrationApi } from './api';
import type { ManagedAccount } from './api';
import { ApiError } from '../../shared/api/request';
import { statusLabels } from './labels';
import styles from './Administration.module.css';

export function AccountSearch({
  selectedId,
  disabled,
  onSelect,
  refreshVersion = 0,
}: {
  selectedId?: string;
  disabled: boolean;
  onSelect: (account: ManagedAccount | null) => void;
  refreshVersion?: number;
}) {
  const [query, setQuery] = useState('');
  const [accounts, setAccounts] = useState<ManagedAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const generation = useRef(0);
  const lastSearch = useRef('');
  useEffect(() => {
    let cancelled = false;
    const current = ++generation.current;
    administrationApi
      .accounts(lastSearch.current)
      .then((next) => {
        if (!cancelled && current === generation.current) setAccounts(next);
      })
      .catch((failure) => {
        if (!cancelled && current === generation.current)
          setError(
            failure instanceof ApiError
              ? failure.message
              : 'Chưa tải được tài khoản.',
          );
      })
      .finally(() => {
        if (!cancelled && current === generation.current) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [refreshVersion]);

  async function search() {
    const current = ++generation.current;
    setLoading(true);
    setError('');
    onSelect(null);
    lastSearch.current = query.trim();
    try {
      const next = await administrationApi.accounts(query.trim());
      if (current === generation.current) setAccounts(next);
    } catch (failure) {
      if (current === generation.current)
        setError(
          failure instanceof ApiError
            ? failure.message
            : 'Chưa tìm được tài khoản.',
        );
    } finally {
      if (current === generation.current) setLoading(false);
    }
  }
  return (
    <section
      className={`${workStyles.panel} ${styles.panel}`}
      aria-label="Tìm tài khoản"
    >
      <h2>Tìm tài khoản</h2>
      <form
        className={styles.search}
        onSubmit={(event) => {
          event.preventDefault();
          if (!loading && !disabled) void search();
        }}
      >
        <label>
          Email hoặc tên
          <Input
            value={query}
            maxLength={100}
            disabled={disabled}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <Button variant="primary" disabled={loading || disabled} type="submit">
          {loading ? 'Đang tìm…' : 'Tìm kiếm'}
        </Button>
      </form>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      {loading ? (
        <p role="status">Đang tải danh sách…</p>
      ) : (
        !error && (
          <>
            {accounts.length === 0 ? (
              <p>Không tìm thấy tài khoản phù hợp.</p>
            ) : (
              <ul className={styles.accounts}>
                {accounts.map((account) => (
                  <li key={account.id}>
                    <Button
                      type="button"
                      aria-pressed={account.id === selectedId}
                      disabled={disabled}
                      onClick={() => onSelect(account)}
                    >
                      <strong>{account.displayName}</strong>
                      <span>{account.email}</span>
                      <small>{statusLabels[account.status]}</small>
                    </Button>
                  </li>
                ))}
              </ul>
            )}
            {accounts.length === 30 && (
              <small>
                Hiển thị tối đa 30 tài khoản. Hãy nhập tên hoặc email cụ thể
                hơn.
              </small>
            )}
          </>
        )
      )}
    </section>
  );
}
