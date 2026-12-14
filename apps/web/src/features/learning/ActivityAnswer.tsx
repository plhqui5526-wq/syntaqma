import type { Activity } from './api';
import styles from './Lesson.module.css';
import { LessonText } from './LessonMarkup';

export type LessonFeedback = '' | 'right' | 'wrong';

export function ActivityAnswer({
  activity,
  value,
  disabled,
  feedback = '',
  onChange,
}: {
  activity: Activity;
  value: string | string[];
  disabled: boolean;
  feedback?: LessonFeedback;
  onChange: (value: string | string[]) => void;
}) {
  if (activity.kind === 'choice')
    return (
      <fieldset
        className={styles.choices}
        data-feedback={feedback}
        disabled={disabled}
      >
        <legend>Chọn một phương án</legend>
        {activity.options?.map((option) => (
          <label key={option.id}>
            <input
              type="radio"
              name={activity.id}
              value={option.id}
              checked={value === option.id}
              onChange={() => onChange(option.id)}
            />
            <span>
              {option.id}. <LessonText text={option.text} version={activity.markupVersion} />
            </span>
          </label>
        ))}
      </fieldset>
    );
  if (activity.kind === 'order') {
    const selected = Array.isArray(value) ? value : [];
    return (
      <div className={styles.order} data-feedback={feedback}>
        <p>Sắp xếp các nhóm theo yêu cầu.</p>
        <div className={styles.groups}>
          {activity.groups?.map((group) => (
            <button
              key={group.id}
              type="button"
              disabled={disabled || selected.includes(group.id)}
              onClick={() => onChange([...selected, group.id])}
            >
              <LessonText text={group.text} version={activity.markupVersion} />
            </button>
          ))}
        </div>
        <ol aria-label="Thứ tự đã chọn">
          {selected.map((id) => (
            <li key={id}>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onChange(selected.filter((item) => item !== id))}
              >
                <LessonText text={activity.groups?.find((group) => group.id === id)?.text ?? ''} version={activity.markupVersion} /> ×
              </button>
            </li>
          ))}
        </ol>
      </div>
    );
  }
  const label =
    activity.kind === 'fill'
      ? 'Phần điền vào chỗ trống'
      : activity.kind === 'correct'
        ? 'Câu sau khi sửa lỗi'
        : 'Số câu, từ hoặc cụm từ cần xác định';
  return (
    <label className={styles.answerField} data-feedback={feedback}>
      {label}
      {activity.kind === 'correct' ? (
        <textarea
          rows={3}
          value={typeof value === 'string' ? value : ''}
          maxLength={2000}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <input
          value={typeof value === 'string' ? value : ''}
          maxLength={2000}
          disabled={disabled}
          onKeyDown={(event) => {
            // Enter đang xác nhận ký tự IME không phải thao tác kiểm tra bài.
            if (event.key === 'Enter' && (event.nativeEvent.isComposing || event.keyCode === 229)) {
              event.preventDefault();
            }
          }}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </label>
  );
}
