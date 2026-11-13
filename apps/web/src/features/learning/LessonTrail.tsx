import { useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { spacePath, unitTone } from './learning-space';
import type { LearningSpace } from './learning-space';
import { OrbRings } from '../../shared/components/OrbRings';
import type { CatalogLesson, CatalogWritingTask } from './api';
import styles from './LessonTrail.module.css';

const positions = [6.25, 18.75, 31.25, 43.75, 56.25, 68.75, 81.25, 93.75, 106.25];

function statusLabel(lesson: CatalogLesson) {
  if (lesson.access === 'completed') return 'Đã hoàn thành';
  if (lesson.access === 'locked') return 'Chưa mở';
  return lesson.status === 'started' ? 'Đang học' : 'Có thể học';
}

export function LessonTrail({
  lessons,
  space = 'study',
  unitNumber,
  writingTask,
}: {
  lessons: CatalogLesson[];
  space?: LearningSpace;
  unitNumber: number;
  writingTask?: CatalogWritingTask | null;
}) {
  const items = lessons.map((lesson) => ({
    ...lesson,
    writing: false,
    to: `${spacePath(space)}/lessons/${encodeURIComponent(lesson.id)}`,
  }));
  if (writingTask)
    items.push({
      id: `writing:${writingTask.id}`,
      number: '✎',
      title: writingTask.title,
      estimatedMinutes: 0,
      status: 'new',
      access:
        writingTask.status === 'HoanThanh' ? 'completed' : writingTask.access,
      writing: true,
      to: `${spacePath(space)}/writing/${encodeURIComponent(writingTask.id)}`,
    });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const trail = useRef<HTMLOListElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const panelId = useId();
  const currentId = items.find((lesson) => lesson.access === 'available')?.id;

  function close() {
    setSelectedId(null);
    trigger.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!selectedId) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setSelectedId(null);
        trigger.current?.focus({ preventScroll: true });
      }
    }
    function onOutside(event: PointerEvent) {
      if (!trail.current?.contains(event.target as Node)) setSelectedId(null);
    }
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onOutside);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onOutside);
    };
  }, [selectedId]);

  return (
    <ol
      ref={trail}
      className={styles.trail}
      data-tone={unitTone(space, unitNumber)}
      aria-label={`Lộ trình bài học Unit ${unitNumber}`}
    >
      {items.map((lesson, index) => {
        const x = positions[index % positions.length];
        const previousX =
          positions[(index - 1 + positions.length) % positions.length];
        const selected = lesson.id === selectedId;
        const label = lesson.writing
          ? lesson.access === 'locked'
            ? 'Chưa mở'
            : writingTask?.status === 'ChoPhanHoi'
              ? 'Chờ giáo viên phản hồi'
              : writingTask?.status === 'HoanThanh'
                ? 'Đã hoàn thành'
                : writingTask?.status === 'CanChinhSua'
                  ? 'Cần chỉnh sửa'
                  : writingTask?.status === 'BanNhap'
                    ? 'Đang viết'
                    : 'Có thể viết'
          : statusLabel(lesson);
        const previous = items[index - 1];
        const heading = lesson.writing
          ? `Nhiệm vụ viết Unit ${unitNumber}`
          : `Bài ${lesson.number}`;
        return (
          <div
            className={styles.step}
            style={{ '--node-x': `${x}%` } as CSSProperties}
            data-state={lesson.access}
            key={lesson.id}
          >
            {/* {index > 0 && (
              <svg
                className={styles.connector}
                data-completed={
                  previous.access === 'completed' &&
                  lesson.access === 'completed'
                }
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d={`M ${previousX} 0 C ${previousX} 50, ${x} 50, ${x} 100`}
                />
              </svg>
            )} */}
            <div className={styles.node}>
              <button
                type="button"
                className={styles.nodeButton}
                disabled={lesson.access === 'locked'}
                data-selected={selected}
                aria-label={
                  lesson.writing
                    ? `${heading}, ${label}`
                    : `${heading}: ${lesson.title}, ${label}`
                }
                aria-current={lesson.id === currentId ? 'step' : undefined}
                aria-expanded={
                  lesson.access === 'locked' ? undefined : selected
                }
                aria-controls={selected ? panelId : undefined}
                onClick={(event) => {
                  trigger.current = event.currentTarget;
                  setSelectedId(selected ? null : lesson.id);
                }}
              >
                <OrbRings count={3} />
                <span className={styles.core}>
                  <span>{lesson.number}</span>
                </span>
                {lesson.access === 'completed' && (
                  <span
                    className={styles.check}
                    aria-hidden="true"
                  >
                    ✓
                  </span>
                )}
              </button>
              {/* <strong className={styles.title}>{lesson.title}</strong>
              <small className={styles.status}>{label}</small> */}
            </div>
            {selected && (
              <section
                className={styles.detail}
                id={panelId}
                aria-label={
                  lesson.writing ? heading : `Thông tin bài ${lesson.number}`
                }
              >
                <button
                  className={styles.close}
                  type="button"
                  aria-label="Đóng thông tin bài học"
                  onClick={close}
                >
                  ×
                </button>
                <p>{heading}</p>
                <h4>{lesson.title}</h4>
                <small>
                  {lesson.writing
                    ? 'Nhiệm vụ cuối Unit'
                    : `${lesson.estimatedMinutes} phút dự kiến`}{' '}
                  · {label}
                </small>
                <Link
                  className={styles.start}
                  to={lesson.to}
                >
                  {lesson.writing
                    ? 'Mở bài viết'
                    : lesson.access === 'completed'
                      ? 'Xem lại bài'
                      : lesson.status === 'started'
                        ? 'Tiếp tục học'
                        : 'Bắt đầu học'}
                  <span aria-hidden="true">→</span>
                </Link>
              </section>
            )}
          </div>
        );
      })}
    </ol>
  );
}
