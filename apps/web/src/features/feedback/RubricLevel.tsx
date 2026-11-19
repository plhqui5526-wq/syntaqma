import styles from './Feedback.module.css';

export function RubricLevel({
  score,
  levels,
}: {
  score: number;
  levels?: { score: number; label: string }[];
}) {
  const level = levels?.find((item) => item.score === score);
  const scores = levels?.map((item) => item.score) ?? [];
  const lowest = Math.min(...scores);
  const highest = Math.max(...scores);
  // Emphasize only the ends of the supplied scale, without inventing a passing score.
  let tone: 'positive' | 'negative' | undefined;
  if (level && lowest < highest) {
    if (score === highest) tone = 'positive';
    if (score === lowest) tone = 'negative';
  }

  return (
    <span className={styles.level} data-tone={tone}>
      Mức {score}{level ? ` · ${level.label}` : ''}
    </span>
  );
}
