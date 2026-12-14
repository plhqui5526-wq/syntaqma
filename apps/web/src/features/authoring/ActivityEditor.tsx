import { Button } from '../../shared/components/Button';
import { Input, Select, Textarea } from '../../shared/components/FormControls';
import type { DraftActivity, DraftDetail } from './api';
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
}: {
  activity: DraftActivity;
  text: DraftDetail['centralText'];
  onChange: (next: DraftActivity) => void;
}) {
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
      <label>
        <input
          type="checkbox"
          checked={a.markupVersion === 1}
          onChange={(e) => onChange({ ...a, markupVersion: e.target.checked ? 1 : undefined })}
        />
        Bật định dạng nội dung
      </label>
      {a.markupVersion === 1 && (
        <details>
          <summary>Cú pháp định dạng</summary>
          <p><code>**đậm**</code>, <code>*nghiêng*</code>, <code>***đậm và nghiêng***</code>, <code>==đánh dấu==</code>, <code>{'{red:chữ}'}</code>, <code>{'{green:chữ}'}</code>, <code>{'{blue:chữ}'}</code>.</p>
          <p>Trong phần lý thuyết, đặt <code>[thẻ]</code>, <code>{'{circle:từ}'}</code> trên một dòng riêng để tạo thẻ hoặc vòng tròn. Dòng <code>---</code> chia các khối trên cùng trang để mở dần khi bấm Tiếp tục. Một dòng trống chia trang. Thêm <code>{'\\'}</code> trước ký tự để hiển thị nguyên văn.</p>
        </details>
      )}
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
