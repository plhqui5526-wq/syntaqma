import { useEffect, useRef, useState } from 'react';
import type { readingDisclosure } from '../../../../api/src/learning/activity-presentation';
import type { Activity } from './api';
import { ActivityAnswer } from './ActivityAnswer';
import type { LessonFeedback } from './ActivityAnswer';
import { LessonReading, LessonText } from './LessonMarkup';
import styles from './Lesson.module.css';

export function LessonActivity({
  activity, pages, part, disclosure, formId, value, locked, feedback,
  acceptedAnswers, explanation, onChange, onCheck,
}: {
  activity: Activity;
  pages: string[];
  part: number;
  disclosure: ReturnType<typeof readingDisclosure>;
  formId: string;
  value: string | string[];
  locked: boolean;
  feedback: LessonFeedback;
  acceptedAnswers?: string[];
  explanation?: string;
  onChange: (value: string | string[]) => void;
  onCheck: () => void;
}) {
  const reading = activity.kind === 'reading';
  const version = activity.markupVersion;
  return (
    <>
      <p className={styles.context}>
        {reading ? 'Kiến thức · ' + (part + 1) + '/' + Math.max(1, pages.length)
          : <LessonText text={activity.title} version={version} />}
      </p>
      <h1><LessonText text={reading ? activity.title : (activity.prompt ?? '')} version={version} /></h1>
      {activity.readingContext && (
        <details key={activity.id}>
          <summary>Đoạn đọc tham khảo</summary>
          <p className={styles.reading}>{activity.readingContext}</p>
        </details>
      )}
      {reading ? (
        version === 1 ? (
          <RevealedReading key={activity.id + ':' + part} disclosure={disclosure} />
        ) : (
          <p className={styles.reading}>{pages[part]}</p>
        )
      ) : (
        <>
          <form id={formId} onSubmit={(event) => {
            event.preventDefault();
            onCheck();
          }}>
            <ActivityAnswer
              activity={activity}
              value={value}
              disabled={locked}
              feedback={feedback}
              onChange={onChange}
            />
          </form>
          {feedback === 'wrong' && !!acceptedAnswers?.length && (
            <p className={styles.correctAnswer} role="status">
              <strong>{acceptedAnswers.length === 1
                ? 'Đáp án đúng'
                : 'Các đáp án được chấp nhận'}</strong>
              {' · '}
              <LessonText
                text={acceptedAnswers.join(' / ')}
                version={activity.kind === 'choice' || activity.kind === 'order' ? version : undefined}
              />
            </p>
          )}
          {feedback && explanation && (
            <p className={styles.reading}>
              <strong>Lời giải</strong><br /><LessonText text={explanation} version={version} />
            </p>
          )}
        </>
      )}
    </>
  );
}

function RevealedReading({
  disclosure: { blocks, visible },
}: {
  disclosure: ReturnType<typeof readingDisclosure>;
}) {
  const [initialVisible] = useState(visible);
  const previousVisible = useRef(visible);
  const latest = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (visible > previousVisible.current) {
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      latest.current?.scrollIntoView?.({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
    }
    previousVisible.current = visible;
  }, [visible]);

  return (
    <div className={styles.reading + ' ' + styles.readingBlocks} aria-live="polite">
      {blocks.slice(0, visible).map((block, index) => (
        <div
          key={index}
          className={styles.readingBlock}
          data-revealed={index >= initialVisible ? true : undefined}
          ref={index === visible - 1 ? latest : undefined}
        >
          <LessonReading text={block} />
        </div>
      ))}
    </div>
  );
}

export function LessonResult({ feedback }: { feedback: Exclude<LessonFeedback, ''> }) {
  return (
    <span className={styles.result} role="status">
      <span aria-hidden="true">{feedback === 'right' ? '✓' : '×'}</span>
      {feedback === 'right' ? 'Chính xác' : 'Chưa đúng'}
    </span>
  );
}
