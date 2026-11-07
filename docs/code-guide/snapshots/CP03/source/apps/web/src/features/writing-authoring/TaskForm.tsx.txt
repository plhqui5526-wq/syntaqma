import workStyles from '../staff/StaffWork.module.css';
import { useState } from 'react';
import type { ReactNode } from 'react';
import styles from '../authoring/Authoring.module.css';
import { Button } from '../../shared/components/Button';
import { Input, Textarea } from '../../shared/components/FormControls';
import type { TaskDraft, Rubric } from './api';
export function RubricForm({
  rubric: r,
  onChange,
}: {
  rubric: Rubric;
  onChange: (next: Rubric) => void;
}) {
  const criterion = (index: number, next: Rubric['criteria'][number]) =>
    onChange({
      ...r,
      criteria: r.criteria.map((c, i) => (i === index ? next : c)),
    });
  return (
    <section>
      <label>
        Tên bộ tiêu chí
        <Input
          value={r.title}
          maxLength={250}
          onChange={(e) => onChange({ ...r, title: e.target.value })}
        />
      </label>
      <label>
        Mô tả bộ tiêu chí
        <Textarea
          value={r.description}
          maxLength={10000}
          onChange={(e) => onChange({ ...r, description: e.target.value })}
        />
      </label>
      {r.criteria.map((c, i) => (
        <CriterionSection
          key={c.id}
          title={`${i + 1}. ${c.title || 'Tiêu chí mới'}`}
          initiallyOpen={i === 0 || !c.title.trim()}
        >
          <fieldset>
            <legend>Tiêu chí {i + 1}</legend>
            <label>
              Tên tiêu chí {i + 1}
              <Input
                value={c.title}
                maxLength={200}
                onChange={(e) => criterion(i, { ...c, title: e.target.value })}
              />
            </label>
            <label>
              Mô tả tiêu chí {i + 1}
              <Textarea
                value={c.description}
                maxLength={10000}
                onChange={(e) =>
                  criterion(i, { ...c, description: e.target.value })
                }
              />
            </label>
            <div className={styles.levels}>
              {c.levels.map((l, j) => (
                <fieldset key={j}>
                  <legend>
                    Mức {j + 1} · Tiêu chí {i + 1}
                  </legend>
                  <label>
                    Điểm · Mức {j + 1} · Tiêu chí {i + 1}
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      step={1}
                      value={l.score}
                      onChange={(e) =>
                        criterion(i, {
                          ...c,
                          levels: c.levels.map((x, n) =>
                            n === j
                              ? { ...x, score: Number(e.target.value) }
                              : x,
                          ),
                        })
                      }
                    />
                  </label>
                  <label>
                    Nhãn · Mức {j + 1} · Tiêu chí {i + 1}
                    <Input
                      value={l.label}
                      maxLength={100}
                      onChange={(e) =>
                        criterion(i, {
                          ...c,
                          levels: c.levels.map((x, n) =>
                            n === j ? { ...x, label: e.target.value } : x,
                          ),
                        })
                      }
                    />
                  </label>
                  <label>
                    Mô tả · Mức {j + 1} · Tiêu chí {i + 1}
                    <Textarea
                      value={l.description}
                      maxLength={10000}
                      onChange={(e) =>
                        criterion(i, {
                          ...c,
                          levels: c.levels.map((x, n) =>
                            n === j ? { ...x, description: e.target.value } : x,
                          ),
                        })
                      }
                    />
                  </label>
                  <Button
                    onClick={() =>
                      criterion(i, {
                        ...c,
                        levels: c.levels.filter((_, n) => n !== j),
                      })
                    }
                  >
                    Xóa mức {j + 1} · Tiêu chí {i + 1}
                  </Button>
                </fieldset>
              ))}
            </div>
            <Button
              disabled={c.levels.length >= 10}
              onClick={() =>
                criterion(i, {
                  ...c,
                  levels: [
                    ...c.levels,
                    {
                      score: c.levels.length
                        ? Math.min(100, c.levels[c.levels.length - 1].score + 1)
                        : 1,
                      label: '',
                      description: '',
                    },
                  ],
                })
              }
            >
              Thêm mức · Tiêu chí {i + 1}
            </Button>
            <Button
              onClick={() =>
                onChange({
                  ...r,
                  criteria: r.criteria.filter((_, n) => n !== i),
                })
              }
            >
              Xóa tiêu chí {i + 1}
            </Button>
          </fieldset>
        </CriterionSection>
      ))}
      <Button
        disabled={r.criteria.length >= 20}
        onClick={() =>
          onChange({
            ...r,
            criteria: [
              ...r.criteria,
              {
                id: crypto.randomUUID(),
                title: '',
                description: '',
                levels: [],
              },
            ],
          })
        }
      >
        Thêm tiêu chí
      </Button>
    </section>
  );
}
export function TaskForm({
  data: d,
  onChange,
}: {
  data: TaskDraft;
  onChange: (next: TaskDraft) => void;
}) {
  return (
    <div className={styles.taskGrid}>
      <section aria-label="Nội dung đề viết">
        <label>
          Tên nhiệm vụ viết
          <Input
            value={d.title}
            maxLength={250}
            onChange={(e) => onChange({ ...d, title: e.target.value })}
          />
        </label>
        <label>
          Đề viết
          <Textarea
            value={d.prompt}
            maxLength={10000}
            rows={5}
            onChange={(e) => onChange({ ...d, prompt: e.target.value })}
          />
        </label>
        <label>
          Hướng dẫn bổ sung
          <Textarea
            value={d.instructions}
            maxLength={10000}
            onChange={(e) => onChange({ ...d, instructions: e.target.value })}
          />
        </label>
        <h3>Yêu cầu bài viết</h3>
        {d.requirements.map((text, i) => (
          <div key={i}>
            <label>
              Yêu cầu {i + 1}
              <Textarea
                value={text}
                maxLength={2000}
                onChange={(e) =>
                  onChange({
                    ...d,
                    requirements: d.requirements.map((x, n) =>
                      n === i ? e.target.value : x,
                    ),
                  })
                }
              />
            </label>
            <Button
              onClick={() =>
                onChange({
                  ...d,
                  requirements: d.requirements.filter((_, n) => n !== i),
                })
              }
            >
              Xóa yêu cầu {i + 1}
            </Button>
          </div>
        ))}
        <Button
          disabled={d.requirements.length >= 30}
          onClick={() =>
            onChange({ ...d, requirements: [...d.requirements, ''] })
          }
        >
          Thêm yêu cầu
        </Button>
        <h3>Độ dài — để trống nếu chưa quy định</h3>
        {(
          ['minSentences', 'maxSentences', 'minWords', 'maxWords'] as const
        ).map((key, i) => (
          <label key={key}>
            {
              [
                'Số câu tối thiểu',
                'Số câu tối đa',
                'Số từ tối thiểu',
                'Số từ tối đa',
              ][i]
            }
            <Input
              type="number"
              min={1}
              max={10000}
              step={1}
              value={d[key] ?? ''}
              onChange={(e) =>
                onChange({
                  ...d,
                  [key]: e.target.value === '' ? null : Number(e.target.value),
                })
              }
            />
          </label>
        ))}
      </section>
      <section aria-label="Bộ tiêu chí của đề">
        <h3>Tiêu chí đánh giá</h3>
        <label>
          <Input
            type="checkbox"
            checked={d.rubric === null}
            onChange={(e) =>
              onChange({
                ...d,
                rubric: e.target.checked
                  ? null
                  : { title: '', description: '', criteria: [] },
              })
            }
          />{' '}
          Chưa có bộ tiêu chí
        </label>
        {d.rubric ? (
          <RubricForm
            rubric={d.rubric}
            onChange={(rubric) => onChange({ ...d, rubric })}
          />
        ) : (
          <p>
            Đề có thể được duyệt và sử dụng khi chưa có bộ tiêu chí. Hệ thống sẽ
            giữ trống phần này.
          </p>
        )}
      </section>
    </div>
  );
}
export function TaskPreview({ data: d }: { data: TaskDraft }) {
  return (
    <section
      className={`${workStyles.panel} ${styles.preview}`}
      aria-label="Xem trước đề viết"
    >
      <h3>{d.title}</h3>
      <p>{d.prompt}</p>
      {d.instructions.trim() &&
        d.instructions.trim() !== d.requirements.join('\n').trim() && (
          <p>{d.instructions}</p>
        )}
      <h4>Yêu cầu</h4>
      <ul>
        {d.requirements.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ul>
      {(d.minSentences !== null || d.maxSentences !== null) && (
        <p>
          Số câu: {d.minSentences ?? 'không quy định'}–
          {d.maxSentences ?? 'không giới hạn'}
        </p>
      )}
      {(d.minWords !== null || d.maxWords !== null) && (
        <p>
          Số từ: {d.minWords ?? 'không quy định'}–
          {d.maxWords ?? 'không giới hạn'}
        </p>
      )}
      {d.rubric ? (
        <>
          <h3>{d.rubric.title}</h3>
          <p>{d.rubric.description}</p>
          {d.rubric.criteria.map((c) => (
            <section key={c.id}>
              <h4>{c.title}</h4>
              <p>{c.description}</p>
              <ul>
                {c.levels.map((l, i) => (
                  <li key={i}>
                    <strong>
                      {l.score} · {l.label}
                    </strong>{' '}
                    — {l.description}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </>
      ) : (
        <p>Chưa có bộ tiêu chí.</p>
      )}
    </section>
  );
}

function CriterionSection({
  title,
  initiallyOpen,
  children,
}: {
  title: string;
  initiallyOpen: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(initiallyOpen);
  return (
    <details
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>{title}</summary>
      {children}
    </details>
  );
}
