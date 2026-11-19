import workStyles from '../staff/StaffWork.module.css';
import { Button } from '../../shared/components/Button';
import { useEffect, useState } from 'react';
import { administrationApi } from './api';
import type {
  ManagedAccount,
  ManagedAccountDetail,
  RoleAssignment,
} from './api';
import { RoleAssignmentForm } from './RoleAssignmentForm';
import { RoleEndForm } from './RoleEndForm';
import { permissionLabels } from './labels';
import styles from './Administration.module.css';

export function AccountAccess({
  account,
  onBusy,
  onChanged,
}: {
  account: ManagedAccount;
  onBusy: (value: boolean) => void;
  onChanged: () => void;
}) {
  const [detail, setDetail] = useState<ManagedAccountDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [writing, setWriting] = useState(false);
  const [error, setError] = useState('');
  async function load() {
    setLoading(true);
    setError('');
    try {
      const next = await administrationApi.account(account.id);
      setDetail(next);
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : 'Chưa tải được quyền tài khoản.',
      );
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    let active = true;
    administrationApi
      .account(account.id)
      .then((next) => {
        if (active) setDetail(next);
      })
      .catch((failure) => {
        if (active)
          setError(
            failure instanceof Error
              ? failure.message
              : 'Chưa tải được quyền tài khoản.',
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [account.id]);
  useEffect(() => {
    onBusy(loading || writing);
  }, [onBusy, loading, writing]);
  function changed(assignment?: RoleAssignment) {
    if (assignment)
      setDetail((current) =>
        current
          ? {
              ...current,
              account: {
                ...current.account,
                activeRoles: [...current.account.activeRoles, assignment],
              },
            }
          : current,
      );
    onChanged();
    void load();
  }
  return (
    <section className={styles.access} aria-label="Quản lý quyền tài khoản">
      <header className={styles.accessHeader}>
        <h2>Quyền và phân công</h2>
        <Button
          type="button"
          disabled={loading || writing}
          onClick={() => void load()}
        >
          Kiểm tra lại tài khoản
        </Button>
      </header>
      <div
        className={styles.accessBody}
        role="region"
        tabIndex={0}
        aria-label="Chi tiết quyền và phân công"
      >
        {loading && <p role="status">Đang tải quyền và phân công…</p>}
        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}
        <RoleAssignmentForm
          account={detail?.account ?? account}
          disabled={loading || writing || Boolean(error)}
          onBusy={setWriting}
          onAssigned={changed}
        />
        {detail && (
          <section
            className={`${workStyles.panel} ${styles.panel}`}
            aria-label="Quyền và lịch sử tài khoản"
          >
            <h3>Quyền hiện tại của tài khoản</h3>
            {detail.permissions.length ? (
              <ul>
                {detail.permissions.map((p) => (
                  <li key={p.name}>{permissionLabels[p.name] ?? p.name}</li>
                ))}
              </ul>
            ) : (
              <p>Hiện không có quyền sử dụng được.</p>
            )}
            <RoleEndForm
              detail={detail}
              disabled={loading || writing || Boolean(error)}
              onBusy={setWriting}
              onEnded={() => changed()}
              onReload={() => void load()}
            />
          </section>
        )}
      </div>
    </section>
  );
}
