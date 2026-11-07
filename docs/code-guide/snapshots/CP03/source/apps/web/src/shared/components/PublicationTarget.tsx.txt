export type TargetUnit = {
  course: string;
  space?: 'study' | 'practice';
  number: number;
  title: string;
};

export function PublicationTarget({ target }: { target?: TargetUnit | null }) {
  if (!target) return null;
  return (
    <p>
      Unit đích: {target.space === 'practice' ? 'Practice' : 'Study'} ·{' '}
      {target.course} · Unit {target.number} · {target.title}
    </p>
  );
}
