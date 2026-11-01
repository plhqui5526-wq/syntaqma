import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAccount } from '../account/AccountContext';
import { ApiError } from '../../shared/api/request';
import { learningApi } from './api';
import type { Lesson, Mutation, Progress } from './api';
import { CentralText, LearningLayout } from './LearningLayout';
import { ActivityAnswer } from './ActivityAnswer';
import styles from './Learning.module.css';

type Drafts = Record<string, string | string[]>;

export function LessonPage() {
  const { id = '' } = useParams();
  const { session } = useAccount();
  const accountId = session.user?.id ?? '';
  return (
    <LessonWorkspace
      key={`${accountId}:${id}`}
      id={id}
      accountId={accountId}
    />
  );
}

function LessonWorkspace({ id, accountId }: { id: string; accountId: string }) {
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [drafts, setDrafts] = useState<Drafts>({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [draftStorageAvailable, setDraftStorageAvailable] = useState(true);
  const pending = useRef<{ signature: string; input: Mutation } | null>(null);
  const draftKey = `syntaqma:learning-draft:${accountId}:${id}`;

  useEffect(() => {
    let cancelled = false;
    Promise.all([learningApi.lesson(id), learningApi.open(id)])
      .then(([nextLesson, nextProgress]) => {
        if (cancelled) return;
        setLesson(nextLesson);
        setProgress(nextProgress);
        try {
          const stored: unknown = JSON.parse(
            sessionStorage.getItem(draftKey) ?? 'null',
          );
          if (
            stored &&
            typeof stored === 'object' &&
            'version' in stored &&
            stored.version === nextLesson.contentVersion &&
            'drafts' in stored &&
            stored.drafts &&
            typeof stored.drafts === 'object'
          ) {
            const valid: Drafts = {};
            for (const [key, value] of Object.entries(stored.drafts)) {
              if (
                !nextLesson.activities.some(
                  (activity) => activity.id === key,
                ) ||
                nextProgress.answers[key]?.correct
              )
                continue;
              if (
                typeof value === 'string' ||
                (Array.isArray(value) &&
                  value.every((item) => typeof item === 'string'))
              )
                valid[key] = value;
            }
            setDrafts(valid);
          }
        } catch {
          setDraftStorageAvailable(false);
        }
      })
      .catch((failure) => {
        if (!cancelled)
          setError(
            failure instanceof ApiError
              ? failure.message
              : 'Chưa tải được bài học.',
          );
      });
    return () => {
      cancelled = true;
    };
  }, [id, draftKey, attempt]);

  useEffect(() => {
    if (!Object.keys(drafts).length) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = '';
    }
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [drafts]);

  function storeDrafts(next: Drafts) {
    setDrafts(next);
    try {
      sessionStorage.setItem(
        draftKey,
        JSON.stringify({ version: lesson?.contentVersion, drafts: next }),
      );
    } catch {
      setDraftStorageAvailable(false);
    }
  }

  async function mutate(
    action: Mutation['action'],
    activityId: string,
    value?: string | string[],
  ) {
    if (!progress || busy) return;
    const signature = JSON.stringify({
      action,
      activityId,
      value,
      revision: progress.revision,
    });
    if (pending.current?.signature !== signature)
      pending.current = {
        signature,
        input: {
          action,
          activityId,
          value,
          revision: progress.revision,
          requestId: crypto.randomUUID(),
        },
      };
    setBusy(true);
    setError('');
    try {
      const next = await learningApi.save(id, pending.current.input);
      setProgress(next);
      pending.current = null;
      if (action === 'answer') {
        const remaining = { ...drafts };
        delete remaining[activityId];
        storeDrafts(remaining);
      }
    } catch (failure) {
      setError(
        failure instanceof ApiError
          ? failure.message
          : 'Chưa lưu được. Câu trả lời đang nhập vẫn được giữ.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function reloadProgress() {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const next = await learningApi.open(id);
      setProgress(next);
      pending.current = null;
      storeDrafts(
        Object.fromEntries(
          Object.entries(drafts).filter(([key]) => !next.answers[key]?.correct),
        ),
      );
    } catch {
      setError(
        'Chưa tải lại được tiến độ. Câu trả lời đang nhập vẫn được giữ.',
      );
    } finally {
      setBusy(false);
    }
  }

  if (!lesson || !progress)
    return (
      <LearningLayout>
        {error ? (
          <>
            <p role="alert">{error}</p>
            <button
              onClick={() => {
                setError('');
                setAttempt(attempt + 1);
              }}
            >
              Thử lại
            </button>
          </>
        ) : (
          <p role="status">Đang tải bài và tiến độ…</p>
        )}
      </LearningLayout>
    );
  const index = Math.max(
    0,
    lesson.activities.findIndex(
      (activity) => activity.id === progress.currentActivityId,
    ),
  );
  const activity = lesson.activities[index];
  const answer = progress.answers[activity.id];
  const value = answer?.correct
    ? answer.value
    : (drafts[activity.id] ??
      answer?.value ??
      (activity.kind === 'order' ? [] : ''));
  return (
    <LearningLayout>
      <Link to="/learn">← Danh sách bài học</Link>
      <p className={styles.eyebrow}>
        {lesson.courseTitle} · Unit {lesson.unitNumber} · Bài {lesson.number}
      </p>
      <h1>{lesson.title}</h1>
      <p className={styles.muted}>
        {progress.completedActivityIds.length}/{lesson.activities.length} hoạt
        động đã hoàn thành · Tiến độ đã lưu theo tài khoản
      </p>
      <progress
        aria-label="Tiến độ bài học"
        max={lesson.activities.length}
        value={progress.completedActivityIds.length}
      />
      {progress.completed && (
        <p
          className={styles.success}
          role="status"
        >
          Bạn đã hoàn thành bài học này.
        </p>
      )}
      {error && (
        <div
          className={styles.error}
          role="alert"
        >
          <p>{error}</p>
          <button
            disabled={busy}
            onClick={() => void reloadProgress()}
          >
            Tải lại tiến độ
          </button>
        </div>
      )}
      <div className={styles.workspace}>
        <nav
          className={styles.steps}
          aria-label="Hoạt động trong bài"
        >
          {lesson.activities.map((item, position) => (
            <button
              key={item.id}
              aria-current={item.id === activity.id ? 'step' : undefined}
              disabled={busy}
              onClick={() => void mutate('visit', item.id)}
            >
              <span>
                {progress.completedActivityIds.includes(item.id)
                  ? '✓'
                  : position + 1}
              </span>{' '}
              {item.title}
            </button>
          ))}
        </nav>
        <div>
          <details open={Boolean(activity.references?.length)}>
            <summary>
              Xem ngữ liệu trung tâm · {lesson.centralText.title}
            </summary>
            <CentralText
              text={lesson.centralText}
              references={activity.references}
            />
          </details>
          <section
            className={styles.activity}
            aria-labelledby="activity-title"
          >
            <p className={styles.eyebrow}>
              Hoạt động {index + 1}/{lesson.activities.length}
            </p>
            <h2 id="activity-title">{activity.title}</h2>
            {activity.kind === 'reading' ? (
              <>
                {activity.paragraphs?.map((paragraph, paragraphIndex) => (
                  <p key={paragraphIndex}>{paragraph}</p>
                ))}
                <button
                  className={styles.primary}
                  disabled={
                    busy || progress.completedActivityIds.includes(activity.id)
                  }
                  onClick={() => void mutate('read', activity.id)}
                >
                  {progress.completedActivityIds.includes(activity.id)
                    ? 'Đã đọc'
                    : 'Đánh dấu đã đọc'}
                </button>
              </>
            ) : (
              <>
                <p className={styles.prompt}>{activity.prompt}</p>
                <ActivityAnswer
                  activity={activity}
                  value={value}
                  disabled={busy || Boolean(answer?.correct)}
                  onChange={(next) =>
                    storeDrafts({ ...drafts, [activity.id]: next })
                  }
                />
                {answer && (
                  <p
                    className={
                      answer.correct ? styles.success : styles.feedback
                    }
                    role="status"
                  >
                    {answer.correct
                      ? 'Chính xác. Kết quả đã được lưu.'
                      : 'Chưa đúng. Hãy đối chiếu kiến thức và thử lại.'}{' '}
                    · Lần thử: {answer.attempts}
                  </p>
                )}
                {!answer?.correct && (
                  <button
                    className={styles.primary}
                    disabled={busy}
                    onClick={() => void mutate('answer', activity.id, value)}
                  >
                    {busy ? 'Đang lưu…' : 'Kiểm tra câu trả lời'}
                  </button>
                )}
              </>
            )}
            {Object.keys(drafts).length > 0 && (
              <p className={styles.muted}>
                {draftStorageAvailable
                  ? 'Câu trả lời chưa gửi được giữ trong tab này. Bấm kiểm tra để lưu kết quả vào tài khoản.'
                  : 'Chưa lưu được bản nháp trong tab. Hãy giữ trang mở và gửi câu trả lời trước khi rời trang.'}
              </p>
            )}
          </section>
          <div className={styles.activityNavigation}>
            <button
              disabled={busy || index === 0}
              onClick={() =>
                void mutate('visit', lesson.activities[index - 1].id)
              }
            >
              ← Hoạt động trước
            </button>
            {index < lesson.activities.length - 1 ? (
              <button
                disabled={busy}
                onClick={() =>
                  void mutate('visit', lesson.activities[index + 1].id)
                }
              >
                Hoạt động tiếp →
              </button>
            ) : (
              <Link to="/learn">Về danh sách bài học →</Link>
            )}
          </div>
          <p className={styles.muted}>{lesson.notes}</p>
        </div>
      </div>
    </LearningLayout>
  );
}
