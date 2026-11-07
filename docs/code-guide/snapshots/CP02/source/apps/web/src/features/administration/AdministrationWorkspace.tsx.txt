import workStyles from '../staff/StaffWork.module.css';
import { useState } from 'react';
import type { ManagedAccount } from './api';
import { AccountSearch } from './AccountSearch';
import { AccountAccess } from './AccountAccess';
import { RoleCatalog } from './RoleCatalog';
import { RoleEvents } from './RoleEvents';
import styles from './Administration.module.css';

export function AdministrationWorkspace() {
  const [selected, setSelected] = useState<ManagedAccount | null>(null);
  const [busy, setBusy] = useState(false);
  const [eventVersion, setEventVersion] = useState(0);
  return (
    <div
      className={`${workStyles.workspace} ${styles.workspace} ${styles.management}`}
    >
      <div className={styles.columns}>
        <AccountSearch
          selectedId={selected?.id}
          disabled={busy}
          onSelect={setSelected}
          refreshVersion={eventVersion}
        />
        {selected ? (
          <AccountAccess
            key={selected.id}
            account={selected}
            onBusy={setBusy}
            onChanged={() => setEventVersion((current) => current + 1)}
          />
        ) : (
          <section className={`${workStyles.panel} ${styles.panel}`}>
            <h2>Phân công vai trò</h2>
            <p>
              Chọn một tài khoản từ kết quả tìm kiếm để xem vai trò và phân
              công.
            </p>
          </section>
        )}
      </div>
      <RoleEvents
        key={`${selected?.id ?? 'all'}:${eventVersion}`}
        accountId={selected?.id}
      />
      <RoleCatalog />
    </div>
  );
}
