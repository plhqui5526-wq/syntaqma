import type { Activity } from './api';
import styles from './Learning.module.css';

export function ActivityAnswer({
  activity,
  value,
  disabled,
  onChange,
}: {
  activity: Activity;
  value: string | string[];
  disabled: boolean;
  onChange: (value: string | string[]) => void;
}) {
  if (activity.kind === 'choice')
    return (
      <fieldset
        className={styles.choices}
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
              {option.id}. {option.text}
            </span>
          </label>
        ))}
      </fieldset>
    );
  if (activity.kind === 'order') {
    const selected = Array.isArray(value) ? value : [];
    return (
      <div className={styles.order}>
        <p>
          Chọn các nhóm theo thứ tự bạn muốn. Bấm nhóm đã chọn để bỏ và xếp lại.
        </p>
        <div className={styles.groups}>
          {activity.groups?.map((group) => (
            <button
              key={group.id}
              disabled={disabled || selected.includes(group.id)}
              onClick={() => onChange([...selected, group.id])}
            >
              {group.text}
            </button>
          ))}
        </div>
        <ol aria-label="Thứ tự đã chọn">
          {selected.map((id) => (
            <li key={id}>
              <button
                disabled={disabled}
                onClick={() => onChange(selected.filter((item) => item !== id))}
              >
                {activity.groups?.find((group) => group.id === id)?.text} ×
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
    <label className={styles.answerField}>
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
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </label>
  );
}
