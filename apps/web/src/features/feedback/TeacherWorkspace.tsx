import workStyles from '../staff/StaffWork.module.css';
import { Button } from '../../shared/components/Button';
import { Input, Select, Textarea } from '../../shared/components/FormControls';
import { useEffect, useState, useRef } from 'react';
import { PublishedFeedback } from './PublishedFeedback';
import feedbackStyles from './Feedback.module.css';
import {
  readBackup,
  storeBackup,
  removeBackup,
  backupWarning,
} from '../../shared/draft-backup';
import { useBlocker } from 'react-router-dom';
import { useAccount } from '../account/AccountContext';
import { WritingDialog } from '../writing/WritingDialog';
import {
  feedbackApi,
  aiFeedbackApi,
  emptyFeedback,
  feedbackSchema,
} from './api';
import type { AiSuggestion, Feedback, FeedbackDetail } from './api';
import { AiFeedbackPanel } from './AiFeedbackPanel';
import styles from './Teacher.module.css';

export function TeacherWorkspace() {
  const { session } = useAccount();
  const teacher = session.user;
  if (!teacher?.permissions.includes('DANH_GIA_BAI_VIET')) {
    return <p>Bạn cần quyền đánh giá bài viết để dùng chức năng này.</p>;
  }
  return <TeacherQueue key={teacher.id} accountId={teacher.id} />;
}

function TeacherQueue({ accountId }: { accountId: string }) {
  const [queue, setQueue] = useState<Awaited<
    ReturnType<typeof feedbackApi.list>
  > | null>(null);
  const [selected, setSelected] = useState<FeedbackDetail | null>(null);
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    feedbackApi
      .list()
      .then((x) => {
        if (active) setQueue(x);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [reload]);
  if (selected)
    return (
      <ReviewEditor
        key={selected.id}
        initial={selected}
        accountId={accountId}
        onBack={() => {
          setSelected(null);
          setReload(reload + 1);
        }}
      />
    );
  return (
    <section className={`${workStyles.workspace} ${styles.editor}`}>
      <h2>Bài nộp cần phản hồi</h2>
      <p>Các bài được quản trị viên giao cho bạn, tối đa 100 bài gần nhất.</p>
      {error && <p role="alert">{error}</p>}
      <Button
        onClick={() => {
          setError('');
          setReload(reload + 1);
        }}
      >
        Tải lại danh sách
      </Button>
      {!queue ? (
        <p role="status">Đang tải…</p>
      ) : !queue.submissions.length ? (
        <p>Chưa có bài nộp cần phản hồi.</p>
      ) : (
        <ul className={styles.queue} tabIndex={0} aria-label="Danh sách bài nộp cần phản hồi">
          {queue.submissions.map((item) => (
            <li key={item.id}>
              <h3>{item.title}</h3>
              <p>
                {item.space === 'practice' ? 'Practice' : 'Study'} ·{' '}
                {item.learner} · Lần nộp {item.attempt} ·{' '}
                {item.status === 'DaDanhGia'
                  ? 'Đã công bố'
                  : item.status === 'DangDanhGia'
                    ? 'Đang nhận xét'
                    : 'Chờ đánh giá'}
              </p>
              {item.dueAt && (
                <p>
                  Hạn xử lý{' '}
                  {new Date(item.dueAt).toLocaleString('vi-VN', {
                    timeZone: 'Asia/Ho_Chi_Minh',
                  })}
                </p>
              )}
              <Button
                disabled={opening}
                onClick={async () => {
                  setError('');
                  setOpening(true);
                  try {
                    setSelected(await feedbackApi.get(item.id));
                  } catch (e) {
                    setError(e instanceof Error ? e.message : 'Chưa mở được bài nộp.');
                  } finally {
                    setOpening(false);
                  }
                }}
              >
                Mở bài của {item.learner} · lần {item.attempt}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ReviewEditor({
  initial,
  accountId,
  onBack,
}: {
  initial: FeedbackDetail;
  accountId: string;
  onBack: () => void;
}) {
  const key = `syntaqma:feedback:${accountId}:${initial.id}`;
  const [recovery] = useState(() => {
    const read = readBackup(key);
    const value =
      read.value && typeof read.value === 'object'
        ? (read.value as Record<string, unknown>)
        : {};
    const parsed = feedbackSchema.safeParse(value.feedback);
    const selection = value.selection as
      { start?: unknown; end?: unknown; quote?: unknown } | undefined;
    const start = selection?.start,
      end = selection?.end,
      quote = selection?.quote;
    return {
      feedback: parsed.success ? parsed.data : null,
      aiRunId:
        value.aiRunId === null ||
        (typeof value.aiRunId === 'string' &&
          /^[a-zA-Z0-9-]{16,64}$/.test(value.aiRunId))
          ? value.aiRunId
          : undefined,
      revision: Number.isSafeInteger(value.revision)
        ? Number(value.revision)
        : -1,
      note: typeof value.note === 'string' ? value.note : '',
      failed: read.failed,
      selection:
        typeof start === 'number' &&
        typeof end === 'number' &&
        typeof quote === 'string' &&
        initial.content.slice(start, end) === quote
          ? { start, end, quote }
          : { start: 0, end: 0, quote: '' },
    };
  });
  const [server, setServer] = useState(initial);
  const [data, setData] = useState<Feedback>(
    recovery.feedback ??
      initial.review?.feedback ??
      structuredClone(emptyFeedback),
  );
  const baseRevision = useRef(
    recovery.feedback ? recovery.revision : (initial.review?.revision ?? 0),
  );
  const [aiRunId, setAiRunId] = useState<string | null>(
    recovery.feedback && recovery.aiRunId !== undefined
      ? recovery.aiRunId
      : (initial.review?.aiRunId ?? null),
  );
  const overallField = useRef<HTMLTextAreaElement>(null);
  const requestBusy = useRef(false);
  const [storageError, setStorageError] = useState(recovery.failed);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [selection, setSelection] = useState(recovery.selection);
  const submittedText = useRef<HTMLTextAreaElement>(null);
  const [note, setNote] = useState(recovery.note);
  const [confirm, setConfirm] = useState<'revise' | 'complete' | null>(null);
  const [leaving, setLeaving] = useState(false);
  const saveKey = useRef(crypto.randomUUID());
  const locked = server.review?.status === 'DaCongBo';
  const dirtyData =
    JSON.stringify(data) !==
      JSON.stringify(server.review?.feedback ?? emptyFeedback) ||
    aiRunId !== (server.review?.aiRunId ?? null);
  const stagedNote = Boolean(note.trim());
  const dirty = dirtyData || stagedNote;
  const visibleData = locked ? server.review!.feedback : data;
  const blocker = useBlocker(dirty || busy);
  useEffect(() => {
    const unload = (e: BeforeUnloadEvent) => {
      if (dirty || busy) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', unload);
    return () => window.removeEventListener('beforeunload', unload);
  }, [dirty, busy]);
  function store(
    next: Feedback,
    nextNote = note,
    nextSelection = selection,
    nextAiRunId = aiRunId,
  ) {
    setStorageError(
      !storeBackup(key, {
        revision: baseRevision.current,
        feedback: next,
        note: nextNote,
        selection: nextSelection,
        aiRunId: nextAiRunId,
      }),
    );
  }
  function change(
    next: Feedback,
    nextNote = note,
    nextSelection = selection,
    nextAiRunId = aiRunId,
  ) {
    saveKey.current = crypto.randomUUID();
    setData(next);
    setNote(nextNote);
    setSelection(nextSelection);
    setAiRunId(nextAiRunId);
    setError('');
    setNotice('');
    store(next, nextNote, nextSelection, nextAiRunId);
  }
  async function save() {
    if (requestBusy.current || locked) return null;
    if (server.review && !dirtyData && baseRevision.current === server.review.revision) {
      setNotice(stagedNote
        ? 'Phản hồi đã lưu. Nhận xét đoạn đang soạn chưa được thêm.'
        : 'Đã lưu nháp phản hồi.');
      return server;
    }
    requestBusy.current = true;
    setBusy(true);
    setError('');
    try {
      // A recovered draft must not silently overwrite a newer saved review.
      if (baseRevision.current !== (server.review?.revision ?? 0))
        throw new Error(
          'Bản dự phòng khác phiên bản máy chủ. Hãy đối chiếu và chọn bản muốn giữ.',
        );
      const next = await feedbackApi.save(initial.id, {
        revision: server.review?.revision ?? 0,
        key: saveKey.current,
        feedback: {
          ...data,
          criteria: data.criteria.map((item) => {
            if (item.levelId) return item;
            const levels = server.task.rubric?.criteria
              .find((criterion) => criterion.id === item.criterionId)?.levels
              .filter((level) => level.score === item.score);
            return levels?.length === 1 && levels[0].id ? { ...item, levelId: levels[0].id } : item;
          }),
        },
        ...(aiRunId !== (server.review?.aiRunId ?? null) ? { aiRunId } : {}),
      });
      setServer(next);
      saveKey.current = crypto.randomUUID();
      const savedFeedback = next.review?.feedback ?? data;
      setData(savedFeedback);
      setAiRunId(next.review?.aiRunId ?? null);
      baseRevision.current = next.review?.revision ?? 0;
      if (stagedNote)
        store(savedFeedback, note, selection, next.review?.aiRunId ?? null);
      else setStorageError(!removeBackup(key));
      setNotice(
        stagedNote
          ? 'Đã lưu phần nhận xét đã thêm. Nhận xét đoạn đang soạn chưa được thêm.'
          : 'Đã lưu nháp phản hồi.',
      );
      return next;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Chưa lưu được.');
      return null;
    } finally {
      requestBusy.current = false;
      setBusy(false);
    }
  }
  async function recover(keepLocal: boolean) {
    if (requestBusy.current) return;
    requestBusy.current = true;
    setBusy(true);
    try {
      const next = await feedbackApi.get(initial.id);
      setServer(next);
      baseRevision.current = next.review?.revision ?? 0;
      if (keepLocal) {
        store(data);
      } else {
        setData(next.review?.feedback ?? structuredClone(emptyFeedback));
        setAiRunId(next.review?.aiRunId ?? null);
        setNote('');
        setSelection({ start: 0, end: 0, quote: '' });
        setStorageError(!removeBackup(key));
      }
      saveKey.current = crypto.randomUUID();
      setError('');
      setNotice(
        keepLocal
          ? 'Đã đối chiếu phiên bản mới. Bấm Lưu nháp để lưu thay thế bằng nội dung đang nhập.'
          : 'Đã tải bản máy chủ.',
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Chưa tải được phản hồi.');
    } finally {
      requestBusy.current = false;
      setBusy(false);
    }
  }
  async function publish(conclusion: 'revise' | 'complete') {
    if (requestBusy.current) return;
    if (stagedNote) {
      setError(
        'Thêm nhận xét đoạn đang soạn hoặc xóa nội dung ô đó trước khi công bố.',
      );
      return;
    }
    const saved = dirty || !server.review ? await save() : server;
    if (!saved?.review) return;
    requestBusy.current = true;
    setBusy(true);
    setError('');
    try {
      const next = await feedbackApi.publish(
        initial.id,
        saved.review.revision,
        conclusion,
      );
      setServer(next);
      setNotice('Đã công bố phản hồi cho người học.');
      setStorageError(!removeBackup(key));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Chưa công bố được.');
    } finally {
      requestBusy.current = false;
      setBusy(false);
    }
  }
  async function applyAi(suggestion: AiSuggestion) {
    if (requestBusy.current || locked) return false;
    requestBusy.current = true;
    setBusy(true);
    setError('');
    try {
      const latest = await aiFeedbackApi.get(initial.id, suggestion.id);
      if (
        latest.submissionId !== initial.id ||
        !latest.canApply ||
        !latest.feedback ||
        latest.feedback.inline.some(
          (item) => initial.content.slice(item.start, item.end) !== item.quote,
        )
      )
        throw new Error(
          'Gợi ý này không còn phù hợp để áp dụng. Hãy tải lại gợi ý và kiểm tra phân công hoặc phản hồi đã công bố.',
        );
      // Generation never writes here. This explicit, revalidated action does.
      // Keep any unattached inline note/selection the teacher was composing.
      change(structuredClone(latest.feedback), note, selection, latest.id);
      setNotice(
        'Đã áp dụng gợi ý AI vào bản nháp đang mở. Hãy đọc, chỉnh sửa và lưu trước khi công bố.',
      );
      setTimeout(() => overallField.current?.focus(), 0);
      return true;
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'Chưa áp dụng được gợi ý. Nội dung đang nhập vẫn được giữ.',
      );
      return false;
    } finally {
      requestBusy.current = false;
      setBusy(false);
    }
  }
  return (
    <div className={`${workStyles.workspace} ${styles.editor}`}>
      <Button
        disabled={busy}
        onClick={() => (dirty ? setLeaving(true) : onBack())}
      >
        ← Về danh sách bài nộp
      </Button>
      <section className={`${workStyles.panel} ${styles.brief}`}>
        <h2>
          {server.task.title} · Lần nộp {server.attempt}
        </h2>
        <p>{server.task.prompt}</p>
        <ul>
          {server.task.requirements.map((x, i) => (
            <li key={i}>{x}</li>
          ))}
        </ul>
      </section>
      {error && (
        <section>
          <p role="alert">{error}</p>
          <p>
            Nội dung đang nhập vẫn được giữ. Khi có xung đột, hãy đối chiếu
            trước khi chọn bản muốn giữ.
          </p>
          <details>
            <summary>Bản phản hồi máy chủ gần nhất đã tải</summary>
            <p>{server.review?.feedback.overall}</p>
            <p>{server.review?.feedback.priorities}</p>
          </details>
          <Button disabled={busy} onClick={() => void recover(false)}>
            Dùng bản mới nhất trên máy chủ
          </Button>
          <Button disabled={busy || locked} onClick={() => void recover(true)}>
            Giữ nội dung đang nhập trên phiên bản mới
          </Button>
        </section>
      )}
      {storageError && <p role="alert">{backupWarning}</p>}
      {locked && dirty && (
        <details>
          <summary>Bản dự phòng chưa thuộc phản hồi đã công bố</summary>
          <PublishedFeedback
            feedback={data}
            draft
            criteria={server.task.rubric?.criteria}
          />
          {note && <p>Nhận xét đoạn chưa thêm: {note}</p>}
        </details>
      )}
      {notice && <p role="status" className={styles.notice}>{notice}</p>}
      {aiRunId && (
        <p className={styles.aiSource}>
          {locked
            ? 'Phản hồi đã công bố có hỗ trợ AI.'
            : 'Bản nháp đang mở có sử dụng gợi ý AI. Giáo viên vẫn cần kiểm tra trước khi công bố.'}
        </p>
      )}
      <AiFeedbackPanel
        submission={server}
        accountId={accountId}
        editorBusy={busy}
        hasDraft={dirty || Boolean(server.review)}
        appliedRunId={aiRunId}
        onApply={applyAi}
      />
      <div className={styles.reviewGrid}>
        <section
          className={`${workStyles.panel} ${styles.panel}`}
          aria-label="Bài viết và nhận xét theo đoạn"
        >
          <details>
            <summary>Dàn ý đã nộp</summary>
            <p style={{ whiteSpace: 'pre-wrap' }}>
              {server.outline || 'Không có dàn ý'}
            </p>
          </details>
          <label>
            Bài viết đã nộp — chọn một đoạn để nhận xét
            <Textarea
              ref={submittedText}
              aria-label="Bài viết đã nộp"
              readOnly
              value={server.content}
              rows={10}
              onSelect={(e) => {
                if (requestBusy.current) return;
                const x = e.currentTarget;
                const nextSelection = {
                  start: x.selectionStart,
                  end: x.selectionEnd,
                  quote: x.value.slice(x.selectionStart, x.selectionEnd),
                };
                setSelection(nextSelection);
                if (note.trim()) store(data, note, nextSelection);
              }}
            />
          </label>
          <fieldset disabled={busy || locked}>
            <legend>Nhận xét theo đoạn</legend>
            <p>
              {selection.quote
                ? `Đã chọn: ${selection.quote}`
                : 'Chọn chữ trong bài viết phía trên.'}
            </p>
            <label>
              Nội dung nhận xét đoạn
              <Input
                value={note}
                maxLength={2000}
                onChange={(e) => {
                  const source = submittedText.current;
                  const currentSelection =
                    source && source.selectionEnd > source.selectionStart
                      ? {
                          start: source.selectionStart,
                          end: source.selectionEnd,
                          quote: source.value.slice(
                            source.selectionStart,
                            source.selectionEnd,
                          ),
                        }
                      : selection;
                  change(data, e.target.value, currentSelection);
                }}
              />
            </label>
            <Button
              disabled={
                !selection.quote ||
                !note.trim() ||
                visibleData.inline.length >= 50
              }
              onClick={() => {
                change(
                  {
                    ...data,
                    inline: [
                      ...visibleData.inline,
                      { ...selection, comment: note },
                    ],
                  },
                  '',
                );
              }}
            >
              Thêm nhận xét đoạn
            </Button>
            {visibleData.inline.length > 0 && <h3>Nhận xét theo đoạn</h3>}
            {visibleData.inline.map((x, i) => (
              <div key={i} className={feedbackStyles.inlineComment}>
                <p><em>“{x.quote}”</em></p>
                <p>→ {x.comment}</p>
                <Button
                  onClick={() =>
                    change({
                      ...data,
                      inline: visibleData.inline.filter((_, n) => n !== i),
                    })
                  }
                >
                  Xóa nhận xét {i + 1}
                </Button>
              </div>
            ))}
          </fieldset>
        </section>
        <section
          className={`${workStyles.panel} ${styles.panel}`}
          aria-label="Đánh giá và phản hồi"
        >
          <fieldset disabled={busy || locked}>
            <legend>Phản hồi của giáo viên</legend>
            {(['strengths', 'priorities', 'overall'] as const).map(
              (field, i) => (
                <label key={field}>
                  {['Điểm mạnh', 'Ưu tiên chỉnh sửa', 'Nhận xét tổng quan'][i]}
                  <Textarea
                    ref={field === 'overall' ? overallField : undefined}
                    value={visibleData[field]}
                    maxLength={10000}
                    rows={3}
                    onChange={(e) =>
                      change({ ...data, [field]: e.target.value })
                    }
                  />
                </label>
              ),
            )}
            <h3>{server.task.rubric?.title ?? 'Đề chưa có bộ tiêu chí'}</h3>
            {server.task.rubric?.criteria.map((c) => {
              const selected = visibleData.criteria.find(
                (x) => x.criterionId === c.id,
              );
              const matching = c.levels.filter((level) => level.score === selected?.score);
              const selectedValue = selected?.levelId
                ?? (matching.length === 1 ? matching[0].id ?? matching[0].score : '');
              return (
                <section key={c.id}>
                  <h4>{c.title}</h4>
                  <p>{c.description}</p>
                  <label>
                    Mức đánh giá · {c.title}
                    <Select
                      value={selectedValue}
                      onChange={(e) => {
                        const level = c.levels.find((candidate) =>
                          (candidate.id ?? String(candidate.score)) === e.target.value);
                        change({
                          ...data,
                          criteria: [
                            ...visibleData.criteria.filter(
                              (x) => x.criterionId !== c.id,
                            ),
                            ...(level ? [{
                              criterionId: c.id,
                              ...(level.id ? { levelId: level.id } : {}),
                              score: level.score,
                              comment: selected?.comment ?? '',
                            }] : []),
                          ],
                        });
                      }}
                    >
                      <option value="">Chưa chọn</option>
                      {c.levels.map((l) => (
                        <option key={l.id ?? l.score} value={l.id ?? l.score}>
                          {l.score} · {l.label} — {l.description}
                        </option>
                      ))}
                    </Select>
                  </label>
                  <label>
                    Nhận xét · {c.title}
                    <Textarea
                      disabled={!selected}
                      value={selected?.comment ?? ''}
                      maxLength={2000}
                      rows={2}
                      onChange={(e) =>
                        change({
                          ...data,
                          criteria: visibleData.criteria.map((x) =>
                            x.criterionId === c.id
                              ? { ...x, comment: e.target.value }
                              : x,
                          ),
                        })
                      }
                    />
                  </label>
                </section>
              );
            })}
            <div className={`${workStyles.actions} ${styles.actions}`}>
              <Button onClick={() => void save()}>Lưu nháp phản hồi</Button>
              <Button onClick={() => setConfirm('revise')}>
                Công bố · Yêu cầu chỉnh sửa
              </Button>
              <Button variant="primary" onClick={() => setConfirm('complete')}>
                Công bố · Hoàn thành
              </Button>
            </div>
          </fieldset>
          <p>
            {locked
              ? 'Phản hồi đã công bố, không thể sửa.'
              : busy
                ? 'Đang xử lý…'
                : dirty
                  ? 'Có nội dung chưa lưu'
                  : server.review
                    ? 'Bản nháp đã lưu'
                    : 'Chưa có bản nháp phản hồi'}
          </p>
          {stagedNote && !locked && (
            <p>
              Nhận xét đoạn đang soạn chưa được thêm. Thêm nhận xét hoặc giữ bản
              dự phòng trước khi rời trang.
            </p>
          )}
        </section>
      </div>
      {confirm && (
        <WritingDialog
          className={`${workStyles.dialog} ${styles.dialog}`}
          titleId="feedback-confirm"
          onClose={() => setConfirm(null)}
        >
          <h2 id="feedback-confirm">Công bố phản hồi?</h2>
          <p>
            {confirm === 'revise'
              ? 'Người học sẽ nhận phản hồi và có thể sửa để nộp lại.'
              : 'Nhiệm vụ viết sẽ được đánh dấu hoàn thành.'}{' '}
            Phản hồi đã công bố được giữ cố định.
          </p>
          <Button onClick={() => setConfirm(null)}>Quay lại</Button>
          <Button
            variant="primary"
            onClick={() => {
              const choice = confirm;
              setConfirm(null);
              void publish(choice);
            }}
          >
            Xác nhận công bố
          </Button>
        </WritingDialog>
      )}
      {(leaving || blocker.state === 'blocked') && (
        <WritingDialog
          className={`${workStyles.dialog} ${styles.dialog}`}
          titleId="feedback-leave"
          onClose={() => {
            setLeaving(false);
            if (blocker.state === 'blocked') blocker.reset();
          }}
        >
          <h2 id="feedback-leave">Phản hồi còn nội dung chưa lưu</h2>
          <Button
            onClick={() => {
              setLeaving(false);
              if (blocker.state === 'blocked') blocker.reset();
            }}
          >
            Ở lại
          </Button>
          <Button
            variant="primary"
            disabled={busy || stagedNote}
            onClick={async () => {
              if (!stagedNote && (await save())) {
                if (blocker.state === 'blocked') blocker.proceed();
                else onBack();
              }
            }}
          >
            Lưu và rời trang
          </Button>
          <Button
            disabled={busy}
            onClick={() => {
              if (blocker.state === 'blocked') blocker.proceed();
              else onBack();
            }}
          >
            Rời trang, giữ bản dự phòng trong tab
          </Button>
        </WritingDialog>
      )}
    </div>
  );
}
