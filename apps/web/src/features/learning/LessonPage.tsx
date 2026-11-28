import { loadDraftBackup, saveDraftBackup } from "./content-storage";
import type { DraftBackup } from "./content-storage";
import { Button } from "../../shared/components/Button";
import { useEffect, useRef, useState } from "react";
import {
  createPath,
  Link,
  useBlocker,
  useNavigate,
  useParams,
  useLocation,
} from "react-router-dom";
import type { Location } from "react-router-dom";
import { WritingDialog } from "../writing/WritingDialog";
import { useAccount } from "../account/AccountContext";
import { ApiError } from "../../shared/api/request";
import { spacePath } from "./learning-space";
import type { LearningSpace } from "./learning-space";
import { learningApi } from "./api";
import type { Lesson, Mutation, Progress } from "./api";
import { CentralText } from "./LearningLayout";
import { ActivityAnswer } from "./ActivityAnswer";
import { useLessonTransition } from "./useLessonTransition";
import styles from "./Lesson.module.css";

type Drafts = Record<string, string | string[]>;

function requestSignature({
  action,
  activityId,
  value,
  readingPart,
  revision,
}: Omit<Mutation, "requestId">) {
  return JSON.stringify({ action, activityId, value, readingPart, revision });
}

function unansweredDrafts(drafts: Drafts, progress: Progress): Drafts {
  return Object.fromEntries(
    Object.entries(drafts).filter(([id]) => !progress.answers[id]?.correct),
  );
}

function canonicalLessonPath(
  lesson: Lesson | null,
  space: LearningSpace,
  location: Location,
) {
  if (!lesson?.identity) return null;
  const params = new URLSearchParams(location.search);
  let search = location.search;
  if (params.get("course") === lesson.identity.course.legacyId) {
    params.set("course", lesson.courseId);
    search = `?${params.toString()}`;
  }
  const path = createPath({
    pathname: `${spacePath(space)}/lessons/${encodeURIComponent(lesson.id)}`,
    search,
    hash: location.hash,
  });
  return path === createPath(location) ? null : path;
}

export function LessonPage({ space = "study" }: { space?: LearningSpace }) {
  const { id = "" } = useParams();
  const { session } = useAccount();
  const accountId = session.user?.id ?? "";
  return (
    <LessonWorkspace
      key={`${space}:${accountId}:${id}`}
      space={space}
      id={id}
      accountId={accountId}
    />
  );
}

function LessonWorkspace({
  id,
  accountId,
  space,
}: {
  id: string;
  accountId: string;
  space: LearningSpace;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const draftStore = useRef<{
    key: string;
    backup: DraftBackup;
    allowed: boolean;
  } | null>(null);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [drafts, setDrafts] = useState<Drafts>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { transition, phase, fading } = useLessonTransition();
  const [attempt, setAttempt] = useState(0);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [mode, setMode] = useState<"activity" | "text">("activity");
  const [reviewing, setReviewing] = useState(false);
  const requestBusy = useRef(false);
  const pending = useRef<Mutation | null>(null);
  const [leaving, setLeaving] = useState(false);
  const leaveConfirmed = useRef(false);
  const canonicalPath = canonicalLessonPath(lesson, space, location);
  const blocker = useBlocker(({ historyAction, nextLocation }) => {
    // Bản nháp đã ánh xạ an toàn có thể đi theo URL mới của cùng bài.
    if (
      historyAction === "REPLACE" &&
      draftStore.current?.allowed &&
      canonicalPath === createPath(nextLocation)
    ) return false;
    return !leaveConfirmed.current &&
      (Object.keys(drafts).length > 0 || requestBusy.current);
  });
  const draftKey = `syntaqma:learning-draft:${accountId}:${id}`;
  const catalogPath = lesson
    ? `${spacePath(space)}?course=${encodeURIComponent(lesson.courseId)}`
    : spacePath(space);

  useEffect(() => {
    let cancelled = false;
    Promise.all([learningApi.lesson(id, space), learningApi.open(id, space)])
      .then(([nextLesson, nextProgress]) => {
        if (cancelled) return;
        setLesson(nextLesson);
        setProgress(nextProgress);
        try {
          const loaded = loadDraftBackup(
            sessionStorage,
            accountId,
            space,
            id,
            nextLesson,
          );
          draftStore.current = { ...loaded, allowed: true };
          setDrafts(unansweredDrafts(loaded.backup.drafts, nextProgress));
          pending.current = loaded.backup.pending ?? null;
        } catch (failure) {
          draftStore.current = {
            key: draftKey,
            backup: { version: nextLesson.contentVersion, drafts: {} },
            allowed: false,
          };
          setStorageAvailable(false);
          setError(
            failure instanceof Error
              ? failure.message
              : "Bản dự phòng được giữ nguyên.",
          );
        }
      })
      .catch((failure) => {
        if (!cancelled)
          setError(
            failure instanceof ApiError
              ? failure.message
              : "Chưa tải được bài học.",
          );
      });
    return () => {
      cancelled = true;
    };
  }, [id, draftKey, attempt, space, accountId]);

  useEffect(() => {
    if (canonicalPath && draftStore.current?.allowed) {
      navigate(canonicalPath, { replace: true });
    }
  }, [canonicalPath, navigate]);

  useEffect(() => {
    if (!Object.keys(drafts).length && !busy) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [drafts, busy]);

  function storeDrafts(next: Drafts) {
    setDrafts(next);
    try {
      const store = draftStore.current;
      if (store && !store.allowed) return;
      const key = store?.key ?? draftKey;
      const backup: DraftBackup = {
        ...store?.backup,
        version: lesson?.contentVersion ?? "",
        drafts: next,
        pending: pending.current ?? undefined,
      };
      saveDraftBackup(sessionStorage, key, backup);
      draftStore.current = { key, backup, allowed: true };
    } catch {
      setStorageAvailable(false);
    }
  }

  async function mutate(
    action: Mutation["action"],
    activityId: string,
    value?: string | string[],
    readingPart?: number,
  ) {
    if (!progress || requestBusy.current || fading) return;
    const fields = { action, activityId, value, readingPart, revision: progress.revision };
    let request = pending.current;
    if (!request || requestSignature(request) !== requestSignature(fields)) {
      request = { ...fields, requestId: crypto.randomUUID() };
      pending.current = request;
    }
    storeDrafts(drafts);
    requestBusy.current = true;
    setBusy(true);
    setError("");
    try {
      const next = await learningApi.save(id, request, space);
      if (["continue", "reading-part", "back", "visit"].includes(action)) {
        transition(() => {
          setProgress(next);
          if (action === "visit" && next.completed) setReviewing(true);
        });
      } else setProgress(next);
      pending.current = null;
      if (action === "answer") {
        const remaining = { ...drafts };
        delete remaining[activityId];
        storeDrafts(remaining);
      } else storeDrafts(drafts);
    } catch (failure) {
      setError(
        failure instanceof ApiError
          ? failure.message
          : "Chưa lưu được. Câu trả lời đang nhập vẫn được giữ.",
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
    setError("");
    try {
      const next = await learningApi.open(id, space);
      setProgress(next);
      pending.current = null;
      storeDrafts(unansweredDrafts(drafts, next));
    } catch {
      setError(
        "Chưa tải lại được tiến độ. Câu trả lời đang nhập vẫn được giữ.",
      );
    } finally {
      requestBusy.current = false;
      setBusy(false);
    }
  }

  function leave() {
    if (busy) return;
    if (Object.keys(drafts).length) setLeaving(true);
    else navigate(catalogPath);
  }

  const activity = lesson?.activities.find(
    (item) => item.id === progress?.currentActivityId,
  );
  const answer = activity ? progress?.answers[activity.id] : undefined;
  const firstPending = progress?.queueOrder.find(
    (item) => !progress.completedActivityIds.includes(item),
  );
  const isCurrentTurn = Boolean(activity && firstPending === activity.id);
  const isReading = activity?.kind === "reading";
  const pages = activity?.pages ?? activity?.paragraphs ?? [];
  const part = activity ? (progress?.readingPositions[activity.id] ?? 0) : 0;
  const feedback =
    progress?.awaitingContinue && answer
      ? answer.correct
        ? "right"
        : "wrong"
      : "";
  const finished =
    progress?.completed && !progress.awaitingContinue && !reviewing;
  const locked =
    busy || fading || Boolean(progress?.awaitingContinue) || !isCurrentTurn;
  const value = activity
    ? ((answer?.correct || progress?.awaitingContinue
        ? answer?.value
        : drafts[activity.id]) ?? (activity.kind === "order" ? [] : ""))
    : "";
  const empty =
    activity?.kind === "order"
      ? !Array.isArray(value) || value.length !== activity.groups?.length
      : typeof value !== "string" || !value.trim();
  const canCheck =
    mode === "activity" &&
    !finished &&
    !isReading &&
    isCurrentTurn &&
    !progress?.awaitingContinue;

  function next() {
    if (!activity || !lesson || !progress) return;
    if (mode === "text") {
      transition(() => setMode("activity"));
      return;
    }
    if (isReading && part < pages.length - 1 && !progress.awaitingContinue) {
      void mutate("reading-part", activity.id, undefined, part + 1);
      return;
    }
    if (reviewing && progress.completed) {
      const index = lesson.activities.findIndex(
        (item) => item.id === activity.id,
      );
      if (index < lesson.activities.length - 1)
        void mutate("visit", lesson.activities[index + 1].id);
      else transition(() => setReviewing(false));
      return;
    }
    void mutate(
      canCheck ? "answer" : "continue",
      activity.id,
      canCheck ? value : undefined,
    );
  }

  function back() {
    if (!activity || !progress || !lesson) return;
    if (isReading && part > 0) {
      void mutate("reading-part", activity.id, undefined, part - 1);
      return;
    }
    if (reviewing && progress.completed) {
      const index = lesson.activities.findIndex(
        (item) => item.id === activity.id,
      );
      if (index > 0) void mutate("visit", lesson.activities[index - 1].id);
    } else void mutate("back", activity.id);
  }

  const sourceIndex =
    lesson?.activities.findIndex((item) => item.id === activity?.id) ?? 0;
  return (
    <div className={styles.focus} data-feedback={feedback} data-space={space}>
      <div className={styles.top}>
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
              : "Syntaqma"}
          </p>
        </div>
        <span className={styles.count}>
          {progress?.completedActivityIds.length ?? 0}/
          {lesson?.activities.length ?? "—"}
        </span>
      </div>

      {lesson && progress && !finished && (
        <div
          className={styles.tabs}
          role="tablist"
          aria-label="Chế độ học"
          onKeyDown={(event) => {
            if (
              busy ||
              fading ||
              !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)
            )
              return;
            event.preventDefault();
            const nextMode =
              event.key === "Home"
                ? "activity"
                : event.key === "End"
                  ? "text"
                  : mode === "activity"
                    ? "text"
                    : "activity";
            event.currentTarget
              .querySelector<HTMLButtonElement>(`#${nextMode}-tab`)
              ?.focus();
            if (mode !== nextMode) transition(() => setMode(nextMode));
          }}
        >
          <button
            role="tab"
            id="activity-tab"
            aria-controls="activity-panel"
            aria-selected={mode === "activity"}
            tabIndex={mode === "activity" ? 0 : -1}
            disabled={busy}
            aria-disabled={fading || undefined}
            onClick={() => {
              if (!fading && mode !== "activity")
                transition(() => setMode("activity"));
            }}
          >
            Hoạt động
          </button>
          <button
            role="tab"
            id="text-tab"
            aria-controls="text-panel"
            aria-selected={mode === "text"}
            tabIndex={mode === "text" ? 0 : -1}
            disabled={busy}
            aria-disabled={fading || undefined}
            onClick={() => {
              if (!fading && mode !== "text") transition(() => setMode("text"));
            }}
          >
            Ngữ liệu
          </button>
        </div>
      )}

      <main className={styles.body}>
        {error && (
          <div className={styles.error} role="alert">
            <p>{error}</p>
            <Button
              disabled={busy}
              onClick={() =>
                lesson
                  ? void reloadProgress()
                  : (setError(""), setAttempt(attempt + 1))
              }
            >
              Thử lại
            </Button>
          </div>
        )}
        {!lesson || !progress || !activity ? (
          !error && <p role="status">Đang tải bài và tiến độ…</p>
        ) : (
          <div className={styles.fadePanel} data-phase={phase} inert={fading}>
            {finished ? (
              <section className={styles.finish}>
                <span className={styles.finishMark} aria-hidden="true">
                  ✓
                </span>
                <h1>Bạn đã hoàn thành bài học này.</h1>
                <p>{lesson.title}</p>
                <Button
                  disabled={busy || fading}
                  onClick={() => void mutate("visit", lesson.activities[0].id)}
                >
                  Xem lại bài
                </Button>
              </section>
            ) : mode === "text" ? (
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
                    <form
                      id="activity-answer"
                      onSubmit={(event) => {
                        event.preventDefault();
                        if (canCheck && !empty && !locked) next();
                      }}
                    >
                      <ActivityAnswer
                        activity={activity}
                        value={value}
                        disabled={locked}
                        onChange={(nextValue) =>
                          storeDrafts({ ...drafts, [activity.id]: nextValue })
                        }
                      />
                    </form>
                    {feedback === "wrong" && answer?.acceptedAnswers?.length ? (
                      <p className={styles.correctAnswer} role="status">
                        <strong>
                          {answer.acceptedAnswers.length === 1
                            ? "Đáp án đúng"
                            : "Các đáp án được chấp nhận"}
                        </strong>
                        {" · "}{answer.acceptedAnswers.join(" / ")}
                      </p>
                    ) : null}
                    {feedback && answer?.explanation && (
                      <p className={styles.reading}>
                        <strong>Lời giải</strong><br />{answer.explanation}
                      </p>
                    )}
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
                <span className={styles.result} role="status">
                  <span aria-hidden="true">
                    {feedback === "right" ? "✓" : "×"}
                  </span>
                  {feedback === "right" ? "Chính xác" : "Chưa đúng"}
                </span>
              ) : (
                !finished &&
                mode === "activity" && (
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
              <Link className={styles.primary} to={catalogPath}>
                Về khóa học
              </Link>
            ) : (
              <button
                className={styles.primary}
                type={canCheck ? "submit" : "button"}
                form={canCheck ? "activity-answer" : undefined}
                disabled={busy || fading || (canCheck && empty)}
                onClick={canCheck ? undefined : next}
              >
                {busy
                  ? "Đang lưu…"
                  : mode === "text"
                    ? "Về hoạt động"
                    : canCheck
                      ? "Kiểm tra"
                      : "Tiếp tục"}
              </button>
            )}
          </div>
        </footer>
      )}
      {(leaving || blocker.state === "blocked") && (
        <WritingDialog
          titleId="lesson-leave"
          onClose={() => {
            setLeaving(false);
            if (blocker.state === "blocked") blocker.reset();
          }}
        >
          <h2 id="lesson-leave">Thoát bài học?</h2>
          <p>
            {storageAvailable
              ? "Câu trả lời chưa gửi được giữ trong tab này."
              : "Trình duyệt không giữ được bản dự phòng. Hãy sao chép câu trả lời cần giữ trước khi thoát."}
          </p>
          <div>
            <Button
              onClick={() => {
                setLeaving(false);
                if (blocker.state === "blocked") blocker.reset();
              }}
            >
              Ở lại
            </Button>
            <Button
              disabled={busy}
              onClick={() => {
                leaveConfirmed.current = true;
                setLeaving(false);
                if (blocker.state === "blocked") blocker.proceed();
                else navigate(catalogPath);
              }}
            >
              Thoát
            </Button>
          </div>
        </WritingDialog>
      )}
    </div>
  );
}
