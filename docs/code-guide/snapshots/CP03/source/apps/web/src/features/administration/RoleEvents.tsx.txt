import workStyles from '../staff/StaffWork.module.css';
import { Button } from '../../shared/components/Button';
import { useEffect, useState } from 'react';
import { administrationApi } from './api';
import { ApiError } from '../../shared/api/request';
import { dateLabel, roleLabels } from './labels';
import styles from './Administration.module.css';

export function RoleEvents({ accountId }: { accountId?: string }) {
  const [all, setAll] = useState(false);
  const [events, setEvents] = useState<Awaited<
    ReturnType<typeof administrationApi.events>
  > | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let cancelled = false;
    administrationApi
      .events(all ? undefined : accountId)
      .then((next) => {
        if (!cancelled) setEvents(next);
      })
      .catch((failure) => {
        if (!cancelled)
          setError(
            failure instanceof ApiError
              ? failure.message
              : 'Chưa tải được nhật ký.',
          );
      });
    return () => {
      cancelled = true;
    };
  }, [attempt, all, accountId]);
  return (
    <section
      className={`${workStyles.panel} ${styles.panel}`}
      aria-label="Nhật ký phân công"
    >
      <h2>Nhật ký phân công gần đây</h2>
      {accountId && (
        <Button
          onClick={() => {
            setEvents(null);
            setError('');
            setAll(!all);
          }}
        >
          {all ? 'Xem nhật ký tài khoản đang chọn' : 'Xem toàn bộ nhật ký'}
        </Button>
      )}
      <p>
        {accountId && !all
          ? 'Tối đa 50 thay đổi của tài khoản đang chọn.'
          : 'Tối đa 20 thay đổi gần nhất trong hệ thống.'}
      </p>
      {error ? (
        <>
          <p role="alert" className={styles.error}>
            {error}
          </p>
          <Button
            onClick={() => {
              setError('');
              setAttempt(attempt + 1);
            }}
          >
            Thử tải lại nhật ký
          </Button>
        </>
      ) : !events ? (
        <p role="status">Đang tải nhật ký…</p>
      ) : events.length === 0 ? (
        <p>Chưa có thay đổi vai trò.</p>
      ) : (
        <ol className={styles.events}>
          {events.map((event) => (
            <li key={event.id}>
              <strong>
                {event.action === 'KhoiTaoQuanTriVien'
                  ? 'Khởi tạo'
                  : event.action === 'GanVaiTro'
                    ? 'Gán'
                    : 'Kết thúc'}{' '}
                vai trò {roleLabels[event.roleName]}
              </strong>
              <p>
                {event.targetName} · {event.targetEmail}
              </p>
              <p>{event.reason}</p>
              <small>
                {event.actorName} ·{' '}
                <time dateTime={event.occurredAt}>
                  {dateLabel(event.occurredAt)}
                </time>
              </small>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
