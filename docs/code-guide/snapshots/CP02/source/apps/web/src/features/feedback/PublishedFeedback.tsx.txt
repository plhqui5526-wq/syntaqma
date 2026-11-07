import type { Feedback } from './api';
export function PublishedFeedback({
  feedback,
  conclusion,
  criteria,
  draft = false,
  assistedByAi = false,
}: {
  feedback: Feedback;
  conclusion?: string | null;
  criteria?: { id: string; title: string }[];
  draft?: boolean;
  assistedByAi?: boolean;
}) {
  return (
    <section aria-label="Phản hồi của giáo viên">
      <h3>
        {draft
          ? 'Bản dự phòng phản hồi'
          : `Phản hồi của giáo viên · ${conclusion === 'complete' ? 'Hoàn thành' : 'Cần chỉnh sửa'}`}
      </h3>
      {assistedByAi && <p>Phản hồi do Giáo viên công bố, có hỗ trợ AI.</p>}
      <h4>Nhận xét tổng quan</h4>
      <p style={{ whiteSpace: 'pre-wrap' }}>{feedback.overall}</p>
      <h4>Điểm mạnh</h4>
      <p style={{ whiteSpace: 'pre-wrap' }}>{feedback.strengths || '—'}</p>
      <h4>Ưu tiên chỉnh sửa</h4>
      <p style={{ whiteSpace: 'pre-wrap' }}>{feedback.priorities || '—'}</p>
      {feedback.criteria.map((c) => (
        <p key={c.criterionId}>
          <strong>
            {criteria?.find((x) => x.id === c.criterionId)?.title ?? 'Tiêu chí'}{' '}
            · Mức {c.score}
          </strong>
          <br />
          {c.comment}
        </p>
      ))}
      {feedback.inline.map((c, i) => (
        <blockquote key={i}>
          <p style={{ whiteSpace: 'pre-wrap' }}>{c.quote}</p>
          <p>{c.comment}</p>
        </blockquote>
      ))}
    </section>
  );
}
