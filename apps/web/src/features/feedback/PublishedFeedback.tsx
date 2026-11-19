import type { Feedback } from './api';
import { RubricLevel } from './RubricLevel';
import styles from './Feedback.module.css';
export function PublishedFeedback({
  feedback,
  conclusion,
  criteria,
  draft = false,
  assistedByAi = false,
}: {
  feedback: Feedback;
  conclusion?: string | null;
  criteria?: { id: string; title: string; levels?: { score: number; label: string }[] }[];
  draft?: boolean;
  assistedByAi?: boolean;
}) {
  return (
    <section aria-label="Phản hồi của giáo viên">
      <h3>
        {draft ? 'Bản dự phòng phản hồi' : (
          <>
            Phản hồi của giáo viên ·{' '}
            <span className={styles.conclusion} data-tone={conclusion === 'complete' ? 'positive' : conclusion === 'revise' ? 'negative' : undefined}>
              {conclusion === 'complete' ? 'Hoàn thành' : 'Cần chỉnh sửa'}
            </span>
          </>
        )}
      </h3>
      {assistedByAi && <p>Phản hồi do Giáo viên công bố, có hỗ trợ AI.</p>}
      <h4>Nhận xét tổng quan</h4>
      <p style={{ whiteSpace: 'pre-wrap' }}>{feedback.overall}</p>
      <h4>Điểm mạnh</h4>
      <p style={{ whiteSpace: 'pre-wrap' }}>{feedback.strengths || '—'}</p>
      <h4>Ưu tiên chỉnh sửa</h4>
      <p style={{ whiteSpace: 'pre-wrap' }}>{feedback.priorities || '—'}</p>
      {feedback.criteria.map((item) => {
        const criterion = criteria?.find((entry) => entry.id === item.criterionId);
        return (
          <p key={item.criterionId}>
            <span className={styles.criterionTitle}>{criterion?.title ?? 'Tiêu chí'}</span>
            {' · '}
            <RubricLevel score={item.score} levels={criterion?.levels} />
            <br />
            {item.comment}
          </p>
        );
      })}
      {feedback.inline.length > 0 && <h4>Nhận xét theo đoạn</h4>}
      {feedback.inline.map((item, index) => (
        <div key={index} className={styles.inlineComment}>
          <p><em>“{item.quote}”</em></p>
          <p>→ {item.comment}</p>
        </div>
      ))}
    </section>
  );
}
