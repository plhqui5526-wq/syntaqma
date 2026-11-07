import workStyles from '../staff/StaffWork.module.css';
import { Button } from '../../shared/components/Button';
import { useEffect, useState } from 'react';
import { administrationApi } from './api';
import { permissionLabels, roleLabels } from './labels';
import styles from './Administration.module.css';

export function RoleCatalog() {
  const [roles, setRoles] = useState<Awaited<
    ReturnType<typeof administrationApi.roles>
  > | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    administrationApi
      .roles()
      .then((next) => {
        if (active) setRoles(next);
      })
      .catch((failure) => {
        if (active)
          setError(
            failure instanceof Error
              ? failure.message
              : 'Chưa tải được quyền vai trò.',
          );
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  return (
    <section
      className={`${workStyles.panel} ${styles.panel}`}
      aria-label="Vai trò và quyền"
    >
      <h2>Vai trò và quyền</h2>
      {error ? (
        <>
          <p role="alert">{error}</p>
          <Button
            onClick={() => {
              setError('');
              setAttempt(attempt + 1);
            }}
          >
            Thử tải lại quyền vai trò
          </Button>
        </>
      ) : !roles ? (
        <p role="status">Đang tải quyền vai trò…</p>
      ) : (
        roles.map((role) => (
          <details key={role.id}>
            <summary>{roleLabels[role.name]}</summary>
            <p>{role.description}</p>
            <ul>
              {role.permissions.map((p) => (
                <li key={p.name}>
                  <strong>{permissionLabels[p.name] ?? p.name}</strong>
                  <p>{p.description}</p>
                </li>
              ))}
            </ul>
            {!role.permissions.length && <p>Vai trò chưa được gán quyền.</p>}
          </details>
        ))
      )}
    </section>
  );
}
