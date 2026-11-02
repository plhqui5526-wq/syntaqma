import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAccount } from '../account/AccountContext';
import { ApiError } from '../../shared/api/request';
import { learningApi } from './api';
import type { Lesson, Mutation, Progress } from './api';
import { CentralText } from './LearningLayout';
import { ActivityAnswer } from './ActivityAnswer';
import { useLessonTransition } from './useLessonTransition';
import styles from './Lesson.module.css';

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
  const navigate = useNavigate();
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [drafts, setDrafts] = useState<Drafts>({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { transition, phase, fading } = useLessonTransition();
  const [attempt, setAttempt] = useState(0);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [mode, setMode] = useState<'activity' | 'text'>('activity');
  const [reviewing, setReviewing] = useState(false);
  const requestBusy = useRef(false);
  const pending = useRef<{ signature: string; input: Mutation } | null>(null);
  const exitDialog = useRef<HTMLDialogElement>(null);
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
          setStorageAvailable(false);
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
      setStorageAvailable(false);
    }
  }

  async function mutate(
    action: Mutation['action'],
    activityId: string,
    value?: string | string[],
    readingPart?: number,
  ) {
    if (!progress || requestBusy.current || fading) return;
    const signature = JSON.stringify({
      action,
      activityId,
      value,
      readingPart,
      revision: progress.revision,
    });
    if (pending.current?.signature !== signature)
      pending.current = {
        signature,
        input: {
          action,
          activityId,
          value,
          readingPart,
          revision: progress.revision,
          requestId: crypto.randomUUID(),
        },
      };
    requestBusy.current = true;
    setBusy(true);
    setError('');
    try {
      const next = await learningApi.save(id, pending.current.input);
      if (['continue', 'reading-part', 'back', 'visit'].includes(action)) {
        transition(() => {
          setProgress(next);
          if (action === 'visit' && next.completed) setReviewing(true);
        });
      } else setProgress(next);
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
      requestBusy.current = false;
      setBusy(false);
    }
  }

  async function reloadProgress() {
    if (requestBusy.current) return;
    requestBusy.current = true;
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
      requestBusy.current = false;
      setBusy(false);
    }
  }

  function leave() {
    if (busy) return;
    if (Object.keys(drafts).length) exitDialog.current?.showModal();
    else navigate('/learn');
  }

  const activity = lesson?.activities.find(
    (item) => item.id === progress?.currentActivityId,
  );
  const answer = activity ? progress?.answers[activity.id] : undefined;
  const firstPending = progress?.queueOrder.find(
    (item) => !progress.completedActivityIds.includes(item),
  );
  const isCurrentTurn = Boolean(activity && firstPending === activity.id);
  const isReading = activity?.kind === 'reading';
  const pages = activity?.pages ?? activity?.paragraphs ?? [];
  const part = activity ? (progress?.readingPositions[activity.id] ?? 0) : 0;
  const feedback =
    progress?.awaitingContinue && answer
      ? answer.correct
        ? 'right'
        : 'wrong'
      : '';
  const finished =
    progress?.completed && !progress.awaitingContinue && !reviewing;
  const locked =
    busy || fading || Boolean(progress?.awaitingContinue) || !isCurrentTurn;
  const value = activity
    ? ((answer?.correct || progress?.awaitingContinue
        ? answer?.value
        : drafts[activity.id]) ?? (activity.kind === 'order' ? [] : ''))
    : '';
  const empty =
    activity?.kind === 'order'
      ? !Array.isArray(value) || value.length !== activity.groups?.length
      : typeof value !== 'string' || !value.trim();
  const canCheck =
    mode === 'activity' &&
    !finished &&
    !isReading &&
    isCurrentTurn &&
    !progress?.awaitingContinue;

  function next() {
    if (!activity || !lesson || !progress) return;
    if (mode === 'text') {
      transition(() => setMode('activity'));
      return;
    }
    if (isReading && part < pages.length - 1 && !progress.awaitingContinue) {
      void mutate('reading-part', activity.id, undefined, part + 1);
      return;
    }
    if (reviewing && progress.completed) {
      const index = lesson.activities.findIndex(
        (item) => item.id === activity.id,
      );
      if (index < lesson.activities.length - 1)
        void mutate('visit', lesson.activities[index + 1].id);
      else transition(() => setReviewing(false));
      return;
    }
    void mutate(
      canCheck ? 'answer' : 'continue',
      activity.id,
      canCheck ? value : undefined,
    );
  }

  function back() {
    if (!activity || !progress || !lesson) return;
    if (isReading && part > 0) {
      void mutate('reading-part', activity.id, undefined, part - 1);
      return;
    }
    if (reviewing && progress.completed) {
      const index = lesson.activities.findIndex(
        (item) => item.id === activity.id,
      );
      if (index > 0) void mutate('visit', lesson.activities[index - 1].id);
    } else void mutate('back', activity.id);
  }

  const sourceIndex =
    lesson?.activities.findIndex((item) => item.id === activity?.id) ?? 0;
  return (
    <div
      className={styles.focus}
      data-feedback={feedback}
    >
      <header className={styles.top}>
        <button
          className={styles.close}
          aria-label="Thoát bài học"
          disabled={busy}
          onClick={leave}
        >
          ×
        </button>
        <div className={styles.progressArea}>
          <progress
            aria-label="Tiến độ bài học"
            max={lesson?.activities.length ?? 1}
            value={progress?.completedActivityIds.length ?? 0}
          />
          <p>
            {lesson
              ? `${lesson.courseTitle} · Unit ${lesson.unitNumber} · Bài ${lesson.number}`
              : 'Syntaqma'}
          </p>
        </div>
        <span className={styles.count}>
          {progress?.completedActivityIds.length ?? 0}/
          {lesson?.activities.length ?? '—'}
        </span>
      </header>

      {lesson && progress && !finished && (
        <div
          className={styles.tabs}
          role="tablist"
          aria-label="Chế độ học"
        >
          <button
            role="tab"
            id="activity-tab"
            aria-controls="activity-panel"
            aria-selected={mode === 'activity'}
            disabled={busy || fading}
            onClick={() => {
              if (mode !== 'activity') transition(() => setMode('activity'));
            }}
          >
            Hoạt động
          </button>
          <button
            role="tab"
            id="text-tab"
            aria-controls="text-panel"
            aria-selected={mode === 'text'}
            disabled={busy || fading}
            onClick={() => {
              if (mode !== 'text') transition(() => setMode('text'));
            }}
          >
            Ngữ liệu
          </button>
        </div>
      )}

      <main className={styles.body}>
        {error && (
          <div
            className={styles.error}
            role="alert"
          >
            <p>{error}</p>
            <button
              disabled={busy}
              onClick={() =>
                lesson
                  ? void reloadProgress()
                  : (setError(''), setAttempt(attempt + 1))
              }
            >
              Thử lại
            </button>
          </div>
        )}
        {!lesson || !progress || !activity ? (
          !error && <p role="status">Đang tải bài và tiến độ…</p>
        ) : (
          <div
            className={styles.fadePanel}
            data-phase={phase}
            inert={fading}
          >
            {finished ? (
              <section className={styles.finish}>
                <span
                  className={styles.finishMark}
                  aria-hidden="true"
                >
                  ✓
                </span>
                <h1>Bạn đã hoàn thành bài học này.</h1>
                <p>{lesson.title}</p>
                <button
                  disabled={busy || fading}
                  onClick={() => void mutate('visit', lesson.activities[0].id)}
                >
                  Xem lại bài
                </button>
              </section>
            ) : mode === 'text' ? (
              <section
                role="tabpanel"
                id="text-panel"
                aria-labelledby="text-tab"
                className={styles.passage}
              >
                <CentralText
                  text={lesson.centralText}
                  references={activity.references}
                />
                <details>
                  <summary>Hướng dẫn hoạt động</summary>
                  <p>{lesson.notes}</p>
                </details>
              </section>
            ) : (
              <section
                role="tabpanel"
                id="activity-panel"
                aria-labelledby="activity-tab"
              >
                <p className={styles.context}>
                  {isReading
                    ? `Kiến thức · ${part + 1}/${pages.length}`
                    : activity.title}
                </p>
                {isReading ? (
                  <>
                    <h1>{activity.title}</h1>
                    <p className={styles.reading}>{pages[part]}</p>
                  </>
                ) : (
                  <>
                    <h1>{activity.prompt}</h1>
                    <ActivityAnswer
                      activity={activity}
                      value={value}
                      disabled={locked}
                      onChange={(nextValue) =>
                        storeDrafts({ ...drafts, [activity.id]: nextValue })
                      }
                    />
                  </>
                )}
                {!storageAvailable && Object.keys(drafts).length > 0 && (
                  <p className={styles.storageWarning}>
                    Chưa lưu được bản nháp trong tab. Hãy giữ trang mở cho đến
                    khi gửi câu trả lời.
                  </p>
                )}
              </section>
            )}
          </div>
        )}
      </main>

      {lesson && progress && activity && (
        <footer className={styles.footer}>
          <div className={styles.footerInner}>
            <div className={styles.footerLeft}>
              {feedback ? (
                <span
                  className={styles.result}
                  role="status"
                >
                  <span aria-hidden="true">
                    {feedback === 'right' ? '✓' : '×'}
                  </span>
                  {feedback === 'right' ? 'Chính xác' : 'Chưa đúng'}
                </span>
              ) : (
                !finished &&
                mode === 'activity' && (
                  <button
                    className={styles.back}
                    disabled={
                      busy ||
                      fading ||
                      !(
                        part > 0 ||
                        (reviewing
                          ? sourceIndex > 0
                          : progress.navigationHistory.length > 0)
                      )
                    }
                    onClick={back}
                  >
                    ← Quay lại
                  </button>
                )
              )}
            </div>
            {finished ? (
              <Link
                className={styles.primary}
                to="/learn"
              >
                Về khóa học
              </Link>
            ) : (
              <button
                className={styles.primary}
                disabled={busy || fading || (canCheck && empty)}
                onClick={next}
              >
                {busy
                  ? 'Đang lưu…'
                  : mode === 'text'
                    ? 'Về hoạt động'
                    : canCheck
                      ? 'Kiểm tra'
                      : 'Tiếp tục'}
              </button>
            )}
          </div>
        </footer>
      )}
      <dialog
        className={styles.exitDialog}
        ref={exitDialog}
      >
        <h2>Thoát bài học?</h2>
        <p>Câu trả lời chưa gửi được giữ trong tab này.</p>
        <div>
          <button onClick={() => exitDialog.current?.close()}>Ở lại</button>
          <button onClick={() => navigate('/learn')}>Thoát</button>
        </div>
      </dialog>
    </div>
  );
}
