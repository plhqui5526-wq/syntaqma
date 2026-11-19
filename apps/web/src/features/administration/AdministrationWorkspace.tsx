import workStyles from '../staff/StaffWork.module.css';
import { useState } from 'react';
import type { ManagedAccount } from './api';
import { AccountSearch } from './AccountSearch';
import { AccountAccess } from './AccountAccess';
import styles from './Administration.module.css';

export function AdministrationWorkspace() {
  const [selected, setSelected] = useState<ManagedAccount | null>(null);
  const [busy, setBusy] = useState(false);
  const [accountVersion, setAccountVersion] = useState(0);
  return (
    <div className={`${workStyles.workspace} ${styles.management}`}>
      <AccountSearch
        selectedId={selected?.id}
        disabled={busy}
        onSelect={setSelected}
        refreshVersion={accountVersion}
      />
      {selected ? (
        <AccountAccess
          key={selected.id}
          account={selected}
          onBusy={setBusy}
          onChanged={() => setAccountVersion((current) => current + 1)}
        />
      ) : (
        <section className={`${workStyles.panel} ${styles.access}`}>
          <h2>Phân công vai trò</h2>
          <p>Chọn một tài khoản để xem quyền và phân công.</p>
        </section>
      )}
    </div>
  );
}
