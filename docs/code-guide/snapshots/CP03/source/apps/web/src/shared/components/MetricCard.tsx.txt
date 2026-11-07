import styles from './MetricCard.module.css';

export function MetricCard({
  label,
  value,
  alert = false,
}: {
  label: string;
  value: string | number | null;
  alert?: boolean;
}) {
  return (
    <div className={styles.card} data-alert={alert || undefined}>
      <span className={styles.label}>{label}</span>
      <strong className={styles.value}>{value ?? '—'}</strong>
      <span className={styles.detail} aria-hidden={value !== null || undefined}>
        {value === null ? 'Chưa có dữ liệu' : '\u00a0'}
      </span>
    </div>
  );
}
