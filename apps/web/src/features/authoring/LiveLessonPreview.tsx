import { useId, useState } from 'react';
import {
  normalizeAnswer, readingDisclosure, readingPages,
} from '../../../../api/src/learning/activity-presentation';
import { LessonActivity, LessonResult } from '../learning/LessonActivity';
import type { LessonFeedback } from '../learning/ActivityAnswer';
import { LessonText } from '../learning/LessonMarkup';
import { useLessonTransition } from '../learning/useLessonTransition';
import lesson from '../learning/Lesson.module.css';
import type { DraftActivity } from './api';

export function LiveLessonPreview({
  activity,
  index = 0,
  count = 1,
  space = 'study',
  onNavigate,
}: {
  activity: DraftActivity;
  index?: number;
  count?: number;
  space?: 'study' | 'practice';
  onNavigate?: (index: number) => void;
}) {
  const formId = useId();
  const { transition, phase, fading } = useLessonTransition();
  const initial = {
    activity,
    part: 0,
    reveals: {} as Record<number, number>,
    finishedReading: false,
    value: activity.kind === 'order' ? [] as string[] : '',
    feedback: '' as LessonFeedback,
  };
  const [stored, setStored] = useState(initial);
  const current = stored.activity === activity ? stored : initial;
  const isReading = activity.kind === 'reading';
  const pages = isReading ? readingPages(activity.paragraphs, activity.markupVersion) : [];
  const part = Math.min(current.part, Math.max(0, pages.length - 1));
  const disclosure = readingDisclosure(pages[part], activity.markupVersion, current.reveals[part]);
  const { value, feedback } = current;
  const empty = activity.kind === 'order'
    ? !Array.isArray(value) || !value.length || value.length !== activity.groups.length
    : typeof value !== 'string' || !value.trim();
  const labels = activity.kind === 'choice' ? activity.options : activity.groups;
  const answers = activity.accepted.map((id) => labels.find((label) => label.id === id)?.text ?? id);
  const displayedAnswers = activity.kind === 'order' ? [answers.join(' → ')] : answers;
  const canCheck = !isReading && !feedback;
  const canBack = part > 0 || (!!onNavigate && index > 0);
  const canNext = (isReading && (disclosure.next !== null || part < pages.length - 1))
    || (!!onNavigate && index < count - 1);
  const canFinishReading = isReading && activity.markupVersion === 1 && !canNext;

  function check() {
    if (empty || fading || !canCheck) return;
    const correct = Array.isArray(value)
      ? value.length === activity.accepted.length && value.every((id, i) => id === activity.accepted[i])
      : activity.accepted.some((answer) => normalizeAnswer(answer) === normalizeAnswer(value));
    setStored({ ...current, feedback: correct ? 'right' : 'wrong' });
  }

  function move(direction: 1 | -1) {
    if (fading) return;
    if (direction === 1 && isReading && disclosure.next !== null) {
      setStored({ ...current, reveals: { ...current.reveals, [part]: disclosure.next } });
      return;
    }
    transition(() => {
      const nextPart = part + direction;
      if (isReading && nextPart >= 0 && nextPart < pages.length) {
        setStored({ ...current, part: nextPart, finishedReading: false });
      } else if (direction === 1 && canFinishReading) {
        setStored(current.finishedReading ? initial : { ...current, finishedReading: true });
      } else {
        setStored(initial);
        if (index + direction >= 0 && index + direction < count) onNavigate?.(index + direction);
      }
    });
  }

  return (
    <section
      aria-label="Xem trước hoạt động"
      className={lesson.focus}
      data-lesson-preview
      data-space={space}
      data-feedback={feedback}
    >
      <div className={lesson.top}>
        <div className={lesson.progressArea}>
          <progress aria-label="Vị trí hoạt động xem trước" max={count} value={index + 1} />
          <p>Xem trước bài học</p>
        </div>
        <span className={lesson.count}>{index + 1}/{count}</span>
      </div>
      <div className={lesson.body}>
        <div className={lesson.fadePanel} data-phase={phase} inert={fading}>
          <LessonActivity
            activity={activity}
            pages={pages}
            part={part}
            disclosure={disclosure}
            formId={formId}
            value={value}
            locked={fading || !!feedback}
            feedback={feedback}
            acceptedAnswers={displayedAnswers}
            explanation={activity.explanation}
            onChange={(next) => setStored({ ...current, value: next })}
            onCheck={check}
          />
        </div>
      </div>
      <div className={lesson.footer}>
        <div className={lesson.footerInner}>
          <div className={lesson.footerLeft}>
            {feedback && <LessonResult feedback={feedback} />}
            {current.finishedReading && <span role="status">Đã xem hết phần đọc.</span>}
            {canBack && (
              <button type="button" className={lesson.back} disabled={fading} onClick={() => move(-1)}>Quay lại</button>
            )}
          </div>
          {canCheck ? (
            <button type="submit" form={formId} className={lesson.primary} disabled={empty || fading}>Kiểm tra thử</button>
          ) : (canNext || canFinishReading || feedback) && (
            <button type="button" className={lesson.primary} disabled={fading} onClick={() => move(1)}>
              {current.finishedReading ? 'Xem lại phần đọc' : canNext || canFinishReading ? 'Tiếp tục' : 'Thử lại'}
            </button>
          )}
        </div>
      </div>
      {!isReading && (
        <details>
          <summary>Đáp án dành cho người soạn/duyệt</summary>
          <p><LessonText text={answers.join(' → ')} version={activity.kind === 'choice' || activity.kind === 'order' ? activity.markupVersion : undefined} /></p>
          {activity.explanation && <p>Lời giải · <LessonText text={activity.explanation} version={activity.markupVersion} /></p>}
        </details>
      )}
    </section>
  );
}
