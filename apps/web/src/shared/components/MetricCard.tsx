import styles from './MetricCard.module.css';

export function MetricCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: string | number | null;
  tone?: 'positive' | 'negative';
}) {
  return (
    <div className={styles.card} data-tone={tone}>
      <span className={styles.label}>{label}</span>
      <strong className={styles.value}>{value ?? '—'}</strong>
      {value === null && <span className={styles.detail}>Chưa có dữ liệu</span>}
    </div>
  );
}
