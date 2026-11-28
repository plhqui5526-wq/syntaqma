import { Button } from '../../shared/components/Button';
import { Input, Select, Textarea } from '../../shared/components/FormControls';
import { useState } from 'react';
import type { DraftActivity, DraftDetail } from './api';
import { ActivityAnswer } from '../learning/ActivityAnswer';
const activityNames = {
  reading: 'Đọc lý thuyết',
  choice: 'Trắc nghiệm',
  identify: 'Xác định thông tin',
  fill: 'Điền chỗ trống',
  correct: 'Sửa lỗi',
  order: 'Sắp xếp nhóm từ',
};
export function ActivityEditor({
  activity: a,
  text,
  onChange,
  preview,
}: {
  activity: DraftActivity;
  text: DraftDetail['centralText'];
  onChange: (next: DraftActivity) => void;
  preview: boolean;
}) {
  const [value, setValue] = useState<string | string[]>('');
  const [result, setResult] = useState('');
  if (preview)
    return (
      <section aria-label="Xem trước hoạt động">
        <h3>{a.title}</h3>
        <p>{a.prompt}</p>
        {a.kind === 'reading' ? (
          a.paragraphs.map((p, i) => (
            <p key={i} style={{ whiteSpace: 'pre-wrap' }}>
              {p}
            </p>
          ))
        ) : (
          <>
            <ActivityAnswer
              activity={a}
              value={value}
              disabled={false}
              onChange={(x) => {
                setValue(x);
                setResult('');
              }}
            />
            <Button
              onClick={() => {
                const normalize = (x: string) =>
                  x
                    .normalize('NFC')
                    .replace(/[’‘]/g, "'")
                    .replace(/\s+/g, ' ')
                    .trim();
                setResult(
                  (
                    a.kind === 'order'
                      ? Array.isArray(value) &&
                        JSON.stringify(value) === JSON.stringify(a.accepted)
                      : typeof value === 'string' &&
                        a.accepted.some(
                          (x) => normalize(x) === normalize(value),
                        )
                  )
                    ? 'Đúng'
                    : 'Chưa đúng',
                );
              }}
            >
              Kiểm tra thử
            </Button>
            <p role="status">{result}</p>
          </>
        )}
        <details>
          <summary>Đáp án dành cho người soạn/duyệt</summary>
          <p>
            {a.accepted
              .map(
                (x) =>
                  a.options.find((o) => o.id === x)?.text ??
                  a.groups.find((o) => o.id === x)?.text ??
                  x,
              )
              .join(' → ')}
          </p>
          {a.explanation && <p>Lời giải · {a.explanation}</p>}
        </details>
      </section>
    );
  const choices = a.kind === 'choice' ? a.options : a.groups;
  const field = a.kind === 'choice' ? 'options' : 'groups';
  return (
    <section>
      <label>
        Loại hoạt động
        <Select
          value={a.kind}
          onChange={(e) =>
            onChange({
              ...a,
              kind: e.target.value as DraftActivity['kind'],
              accepted: [],
              explanation: undefined,
            })
          }
        >
          {Object.entries(activityNames).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </Select>
      </label>
      <label>
        Tên hoạt động
        <Input
          value={a.title}
          maxLength={250}
          onChange={(e) => onChange({ ...a, title: e.target.value })}
        />
      </label>
      <label>
        Hướng dẫn / Câu hỏi
        <Textarea
          value={a.prompt}
          maxLength={10000}
          rows={3}
          onChange={(e) => onChange({ ...a, prompt: e.target.value })}
        />
      </label>
      {a.kind === 'reading' ? (
        <label>
          Các đoạn lý thuyết — ngăn cách bằng một dòng trống
          <Textarea
            value={a.paragraphs.join('\n\n')}
            maxLength={50000}
            rows={7}
            onChange={(e) =>
              onChange({ ...a, paragraphs: e.target.value.split('\n\n') })
            }
          />
        </label>
      ) : (
        <>
          {(a.kind === 'choice' || a.kind === 'order') && (
            <div>
              <h4>
                {a.kind === 'choice'
                  ? 'Các lựa chọn'
                  : 'Các nhóm từ hiển thị cho người học'}
              </h4>
              {choices.map((x, i) => (
                <div key={x.id}>
                  <label>
                    {a.kind === 'choice' ? 'Lựa chọn' : 'Nhóm từ'} {i + 1}
                    <Input
                      value={x.text}
                      maxLength={2000}
                      onChange={(e) =>
                        onChange({
                          ...a,
                          [field]: choices.map((o) =>
                            o.id === x.id ? { ...o, text: e.target.value } : o,
                          ),
                        })
                      }
                    />
                  </label>
                  <Button
                    onClick={() =>
                      onChange({
                        ...a,
                        [field]: choices.filter((o) => o.id !== x.id),
                        accepted: a.accepted.filter((id) => id !== x.id),
                      })
                    }
                  >
                    Xóa {a.kind === 'choice' ? 'lựa chọn' : 'nhóm'} {i + 1}
                  </Button>
                </div>
              ))}
              <Button
                disabled={choices.length >= 26}
                onClick={() => {
                  const id = Array.from({ length: 26 }, (_, i) =>
                    String.fromCharCode(65 + i),
                  ).find((id) => !choices.some((x) => x.id === id))!;
                  onChange({ ...a, [field]: [...choices, { id, text: '' }] });
                }}
              >
                Thêm {a.kind === 'choice' ? 'lựa chọn' : 'nhóm từ'}
              </Button>
            </div>
          )}
          {a.kind === 'choice' ? (
            <label>
              Đáp án đúng
              <Select
                value={a.accepted[0] ?? ''}
                onChange={(e) =>
                  onChange({
                    ...a,
                    accepted: e.target.value ? [e.target.value] : [],
                  })
                }
              >
                <option value="">Chọn đáp án</option>
                {a.options.map((x, i) => (
                  <option key={x.id} value={x.id}>
                    {i + 1}. {x.text}
                  </option>
                ))}
              </Select>
            </label>
          ) : a.kind === 'order' ? (
            <>
              <h4>Thứ tự đúng</h4>
              {a.groups.map((_, i) => (
                <label key={i}>
                  Vị trí {i + 1}
                  <Select
                    value={a.accepted[i] ?? ''}
                    onChange={(e) => {
                      const accepted = Array.from(
                        { length: a.groups.length },
                        (_, n) => a.accepted[n] ?? '',
                      );
                      accepted[i] = e.target.value;
                      onChange({ ...a, accepted });
                    }}
                  >
                    <option value="">Chọn nhóm</option>
                    {a.groups.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.text}
                      </option>
                    ))}
                  </Select>
                </label>
              ))}
            </>
          ) : (
            <label>
              Đáp án duy nhất
              <Input
                value={a.accepted[0] ?? ''}
                maxLength={2000}
                onChange={(e) => onChange({ ...a, accepted: [e.target.value] })}
              />
            </label>
          )}
          <label>
            Lời giải sau khi chấm
            <Textarea value={a.explanation ?? ''} rows={3} maxLength={10000}
              onChange={(event) => onChange({ ...a, explanation: event.target.value })} />
          </label>
        </>
      )}
      <details>
        <summary>Các câu ngữ liệu được dùng trong hoạt động</summary>
        {text.sentences.map((s) => (
          <label key={s.number}>
            <Input
              type="checkbox"
              checked={a.references.includes(s.number)}
              onChange={(e) =>
                onChange({
                  ...a,
                  references: e.target.checked
                    ? [...a.references, s.number].sort((x, y) => x - y)
                    : a.references.filter((n) => n !== s.number),
                })
              }
            />{' '}
            [{s.number}] {s.text}
          </label>
        ))}
      </details>
    </section>
  );
}
