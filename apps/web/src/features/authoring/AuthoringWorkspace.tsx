import workStyles from '../staff/StaffWork.module.css';
import { Button } from '../../shared/components/Button';
import { Input, Select, Textarea } from '../../shared/components/FormControls';
import {
  readBackup,
  storeBackup,
  removeBackup,
  readTextBackup,
  storeTextBackup,
  backupWarning,
} from '../../shared/draft-backup';
import { useEffect, useRef, useState } from 'react';
import { useBlocker } from 'react-router-dom';
import { useAccount } from '../account/AccountContext';
import { WritingDialog } from '../writing/WritingDialog';
import { authoringApi, lessonDraft } from './api';
import type { DraftActivity, DraftDetail, LessonDraft } from './api';
import { ActivityEditor } from './ActivityEditor';
import { LiveLessonPreview } from './LiveLessonPreview';
import { LessonText } from '../learning/LessonMarkup';
import styles from './Authoring.module.css';
import { PublicationTarget } from '../../shared/components/PublicationTarget';
const statusName = (s: string) =>
  ({
    BanNhap: 'Bản nháp',
    ChoDuyet: 'Chờ duyệt',
    CanChinhSua: 'Cần chỉnh sửa',
    DaPheDuyet: 'Đã phê duyệt',
    DaLuuTru: 'Đã lưu trữ',
  })[s] ?? s;
export function AuthoringWorkspace({ editor = false }: { editor?: boolean }) {
  const { session } = useAccount();
  const [list, setList] = useState<Awaited<
    ReturnType<typeof authoringApi.list>
  > | null>(null);
  const [contexts, setContexts] = useState<
    Awaited<ReturnType<typeof authoringApi.contexts>>
  >({ units: [] });
  const [unit, setUnit] = useState('');
  const [lessonId, setLessonId] = useState('');
  const [published, setPublished] = useState<{
    unitId: string;
    lessons: Awaited<ReturnType<typeof authoringApi.publishedLessons>>['lessons'];
  } | null>(null);
  const [space, setSpace] = useState<'study' | 'practice'>('study');
  const [selected, setSelected] = useState<DraftDetail | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const createKey = useRef(crypto.randomUUID());
  const editKey = useRef(crypto.randomUUID());
  useEffect(() => {
    let active = true;
    authoringApi
      .list(editor)
      .then((x) => {
        if (active) setList(x);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    if (!editor)
      authoringApi
        .contexts()
        .then((x) => {
          if (active) setContexts(x);
        })
        .catch((e) => {
          if (active) setError(e.message);
        });
    return () => {
      active = false;
    };
  }, [editor, attempt]);
  useEffect(() => {
    if (editor || !unit) return;
    let active = true;
    authoringApi.publishedLessons(unit).then(({ lessons }) => {
      if (active) setPublished({ unitId: unit, lessons });
    }).catch((error) => {
      if (active) setError(error.message);
    });
    return () => { active = false; };
  }, [editor, unit, attempt]);

  function selectLesson(next: string) {
    setLessonId(next);
    editKey.current = crypto.randomUUID();
  }

  function selectUnit(next: string) {
    setUnit(next);
    setPublished(null);
    selectLesson('');
    setError('');
    createKey.current = crypto.randomUUID();
  }

  async function openDraft(sourceId?: string) {
    const key = sourceId ? editKey : createKey;
    setBusy(true);
    setError('');
    try {
      setSelected(await authoringApi.create(unit, key.current, sourceId));
      key.current = crypto.randomUUID();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Chưa mở được bản nháp.');
    } finally {
      setBusy(false);
    }
  }

  const currentLessons = published?.unitId === unit ? published.lessons : undefined;
  if (selected)
    return (
      <DraftEditor
        key={selected.id}
        initial={selected}
        editor={editor}
        actor={session.user?.id ?? ''}
        onBack={() => {
          setSelected(null);
          if (selected.source) selectUnit('');
          setAttempt(attempt + 1);
        }}
      />
    );
  return (
    <section
      className={`${workStyles.workspace} ${styles.workspace}`}
      aria-label={editor ? 'Kiểm duyệt bài học' : 'Biên soạn bài học'}
    >
      <div className={styles.sectionHead}>
        <h2>{editor ? 'Bài học gửi duyệt' : 'Bài học của tôi'}</h2>{' '}
        <Button
          disabled={busy}
          onClick={() => {
            setError('');
            setAttempt(attempt + 1);
          }}
        >
          Tải lại bài học
        </Button>
      </div>
      {error && <p role="alert">{error}</p>}
      <div className={styles.filters}>
        <label>
          Không gian nội dung
          <Select
            value={space}
            onChange={(event) => {
              setSpace(event.target.value as 'study' | 'practice');
              selectUnit('');
            }}
          >
            <option value="study">Study</option>
            <option value="practice">Practice</option>
          </Select>
        </label>
        {!editor && (
          <div className={styles.create}>
            <label>
              Unit đích
              <Select
                value={unit}
                disabled={busy}
                onChange={(e) => selectUnit(e.target.value)}
              >
                <option value="">Chọn khóa học và Unit</option>
                {contexts.units
                  .filter((x) => (x.space ?? 'study') === space)
                  .map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.course} · Unit {x.number} · {x.title}
                    </option>
                  ))}
              </Select>
            </label>
            <Button
              variant="primary"
              disabled={!unit || busy}
              onClick={() => void openDraft()}
            >
              Tạo bài học mới
            </Button>
            {unit && (
              <>
                <label>
                  Bài học đã xuất bản
                  <Select value={lessonId} disabled={busy || !currentLessons?.length}
                    onChange={(event) => selectLesson(event.target.value)}>
                    <option value="">
                      {currentLessons?.length ? 'Chọn bài để chỉnh sửa' : currentLessons ? 'Unit chưa có bài đã xuất bản' : error ? 'Chưa tải được bài đã xuất bản' : 'Đang tải bài đã xuất bản…'}
                    </option>
                    {currentLessons?.map((lesson) => (
                      <option key={lesson.id} value={lesson.id}>{lesson.number} · {lesson.title}</option>
                    ))}
                  </Select>
                </label>
                <Button disabled={busy || !currentLessons?.some((lesson) => lesson.id === lessonId)}
                  onClick={() => void openDraft(lessonId)}>
                  Mở bản nháp chỉnh sửa
                </Button>
              </>
            )}
          </div>
        )}
      </div>
      {!list ? (
        <p role="status">Đang tải bài học…</p>
      ) : !list.drafts.some((x) => (x.space ?? 'study') === space) ? (
        <p>
          {editor
            ? 'Chưa có bài học được gửi duyệt.'
            : 'Chưa có bản nháp bài học.'}
        </p>
      ) : (
        <ul className={styles.drafts} tabIndex={0} aria-label="Danh sách bản nháp bài học">
          {list.drafts
            .filter((x) => (x.space ?? 'study') === space)
            .map((x) => (
              <li key={x.id}>
                <div>
                  <strong>{x.title || 'Bài chưa đặt tên'}</strong> ·{' '}
                  {x.publishedAt ? 'Đã xuất bản' : statusName(x.status)}{' '}
                  {x.course && (
                    <span>
                      · {x.space === 'practice' ? 'Practice' : 'Study'} ·{' '}
                      {x.course} · Unit {x.unitNumber} · {x.unitTitle}{' '}
                    </span>
                  )}
                  {x.dueAt && (
                    <p>
                      Hạn xử lý{' '}
                      {new Date(x.dueAt).toLocaleString('vi-VN', {
                        timeZone: 'Asia/Ho_Chi_Minh',
                      })}
                    </p>
                  )}
                </div>
                <Button
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    setError('');
                    try {
                      setSelected(await authoringApi.get(x.id, editor));
                    } catch (e) {
                      setError(
                        e instanceof Error ? e.message : 'Chưa mở được.',
                      );
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  Mở {x.title || 'bài chưa đặt tên'}
                </Button>
              </li>
            ))}
        </ul>
      )}
    </section>
  );
}
function DraftEditor({
  initial,
  editor,
  actor,
  onBack,
}: {
  initial: DraftDetail;
  editor: boolean;
  actor: string;
  onBack: () => void;
}) {
  const key = `syntaqma:authoring:${actor}:${initial.id}:${editor ? 'review' : 'draft'}`;
  const [recovery] = useState(() => {
    const stored = readBackup(key);
    const value = stored.value as { revision: number; data: unknown } | null;
    if (!value || !Number.isSafeInteger(value.revision)) {
      return { backup: null, failed: stored.failed };
    }
    const parsed = lessonDraft.safeParse(value.data);
    const backup = parsed.success ? { revision: value.revision, data: parsed.data } : null;
    return { backup, failed: stored.failed };
  });
  const { backup } = recovery;
  const noteKey = key + ':note:' + (initial.history[0]?.id ?? 'none');
  const [legacyNote] = useState(() => readTextBackup(key + ':note'));
  const [noteRead] = useState(() => readTextBackup(noteKey));
  const [storageError, setStorageError] = useState(
    recovery.failed || noteRead.failed,
  );
  const requestBusy = useRef(false);
  const [server, setServer] = useState(initial);
  const [data, setData] = useState<LessonDraft>(
    editor ? initial.data : (backup?.data ?? initial.data),
  );
  const base = useRef(backup?.revision ?? initial.revision);
  const saveKey = useRef(crypto.randomUUID());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [index, setIndex] = useState(0);
  const [preview, setPreview] = useState(editor);
  const [note, setNote] = useState(noteRead.value);
  const [confirm, setConfirm] = useState<
    'submit' | 'approve' | 'revise' | 'publish' | null
  >(null);
  const [leaving, setLeaving] = useState(false);
  const editable =
    !editor && ['BanNhap', 'CanChinhSua'].includes(server.status);
  const shownData = !editor && !editable ? server.data : data;
  const shownText = shownData.centralText ?? server.centralText;
  const hasDraftChanges =
    !editor && JSON.stringify(data) !== JSON.stringify(server.data);
  let recoveryData = null;
  if (!editor && !editable) {
    if (hasDraftChanges) recoveryData = data;
    else if (backup && JSON.stringify(backup.data) !== JSON.stringify(server.data)) {
      recoveryData = backup.data;
    }
  }
  const dirty = hasDraftChanges || (editor && Boolean(note.trim()));
  const blocker = useBlocker(dirty || busy);
  useEffect(() => {
    const listener = (e: BeforeUnloadEvent) => {
      if (dirty || busy) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', listener);
    return () => window.removeEventListener('beforeunload', listener);
  }, [dirty, busy]);
  function store(next: LessonDraft) {
    setStorageError(!storeBackup(key, { revision: base.current, data: next }));
  }
  function change(next: LessonDraft) {
    setData(next);
    saveKey.current = crypto.randomUUID();
    setNotice('');
    store(next);
  }
  function accept(next: DraftDetail) {
    setServer(next);
    base.current = next.revision;
    setStorageError(!removeBackup(key));
  }
  async function save() {
    if (!editable || requestBusy.current) return null;
    if (!dirty && base.current === server.revision) {
      setNotice('Đã lưu bản nháp.');
      return server;
    }
    requestBusy.current = true;
    setBusy(true);
    setError('');
    try {
      const next = await authoringApi.save(
        initial.id,
        base.current,
        data,
        saveKey.current,
      );
      accept(next);
      setData(next.data);
      saveKey.current = crypto.randomUUID();
      setNotice('Đã lưu bản nháp.');
      return next;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Chưa lưu được.');
      return null;
    } finally {
      requestBusy.current = false;
      setBusy(false);
    }
  }
  async function reconcile(keep: boolean) {
    if (requestBusy.current) return;
    requestBusy.current = true;
    setBusy(true);
    try {
      const next = await authoringApi.get(initial.id, editor);
      setServer(next);
      base.current = next.revision;
      if (keep) store(data);
      else {
        setData(next.data);
        setStorageError(!removeBackup(key));
      }
      saveKey.current = crypto.randomUUID();
      setError('');
      setNotice(
        keep
          ? 'Đã lấy phiên bản mới để đối chiếu. Bấm Lưu nháp để lưu thay thế bằng nội dung đang nhập.'
          : 'Đã dùng bản máy chủ.',
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Chưa tải được.');
    } finally {
      requestBusy.current = false;
      setBusy(false);
    }
  }
  async function act(action: 'submit' | 'approve' | 'revise' | 'publish') {
    if (requestBusy.current) return;
    const saved = action === 'submit' && dirty ? await save() : server;
    if (!saved) return;
    requestBusy.current = true;
    setBusy(true);
    setError('');
    try {
      const next =
        action === 'submit'
          ? await authoringApi.submit(initial.id, saved.revision)
          : action === 'publish'
            ? await authoringApi.publish(initial.id, saved.revision)
            : await authoringApi.decide(
                initial.id,
                saved.revision,
                action,
                note,
              );
      accept(next);
      setData(next.data);
      if (action === 'approve' || action === 'revise') {
        setNote('');
        if (!removeBackup(noteKey)) setStorageError(true);
      }
      setNotice(
        action === 'publish'
          ? 'Đã xuất bản vào phiên bản khóa học mới.'
          : action === 'submit'
            ? 'Đã gửi bản chụp cố định cho Biên tập viên.'
            : 'Đã lưu quyết định duyệt.',
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Chưa xử lý được.');
    } finally {
      requestBusy.current = false;
      setBusy(false);
    }
  }
  function updateActivity(a: DraftActivity) {
    change({
      ...data,
      activities: data.activities.map((x, i) => (i === index ? a : x)),
    });
  }
  function move(offset: number) {
    const next = [...data.activities];
    [next[index], next[index + offset]] = [next[index + offset], next[index]];
    change({ ...data, activities: next });
    setIndex(index + offset);
  }
  const activity = shownData.activities[index];
  const last = server.history[0];
  return (
    <section className={`${workStyles.workspace} ${styles.workspace}`}>
      <Button
        disabled={busy}
        onClick={() => (dirty ? setLeaving(true) : onBack())}
      >
        ← Về danh sách bài học
      </Button>
      <h2>{shownData.title || 'Bài học mới'}</h2>
      <PublicationTarget target={server.target} />
      {server.source && (
        <p className={styles.source}>
          Nguồn bài {server.source.number} · {server.source.title}<br />
          Phiên bản khóa học {server.source.version}
        </p>
      )}
      <p>{last?.publishedAt ? 'Đã xuất bản' : statusName(server.status)}</p>
      {storageError && <p role="alert">{backupWarning}</p>}
      {editor && legacyNote.value && (
        <details>
          <summary>Ghi chú dự phòng từ phiên bản trước</summary>
          <p>
            Ghi chú này chưa gắn với lần gửi đang xem. Sao chép phần cần dùng
            sau khi đối chiếu.
          </p>
          <Textarea
            aria-label="Ghi chú dự phòng cũ"
            readOnly
            value={legacyNote.value}
          />
        </details>
      )}
      {editor && server.status !== 'ChoDuyet' && note.trim() && (
        <details>
          <summary>Ghi chú chưa gửi của lần duyệt này</summary>
          <Textarea aria-label="Ghi chú chưa gửi" readOnly value={note} />
        </details>
      )}
      {recoveryData && (
        <details>
          <summary>Bản dự phòng chưa thuộc nội dung đã gửi</summary>
          <h3>{recoveryData.title}</h3>
          <p>{recoveryData.objective}</p>
          <p>{recoveryData.description}</p>
          <p>{recoveryData.minutes} phút</p>
          {recoveryData.activities.map((a) => (
            <LiveLessonPreview key={a.id} activity={a} space={server.target?.space} />
          ))}
        </details>
      )}
      {notice && <p role="status">{notice}</p>}
      {error && (
        <section>
          <p role="alert">{error}</p>
          <p>
            Nội dung đang nhập vẫn được giữ. Đối chiếu bản mới nhất trước khi
            chọn bản muốn dùng.
          </p>
          <Button disabled={busy} onClick={() => void reconcile(false)}>
            Dùng bản máy chủ
          </Button>
          {editable && (
            <Button disabled={busy} onClick={() => void reconcile(true)}>
              Giữ nội dung đang nhập trên phiên bản mới
            </Button>
          )}
        </section>
      )}
      {!editor && backup && (
        <p>
          Đã đọc bản dự phòng trong tab này. Hãy kiểm tra nội dung trước khi
          lưu.
        </p>
      )}
      <div className={styles.authoringGrid}>
        <aside className={`${workStyles.panel} ${styles.brief}`}>
          <details>
            <summary>Ngữ liệu trung tâm · {shownText.title}</summary>
            {shownText.sentences.map((s) => (
              <p key={s.number}>
                [{s.number}] {s.text}
              </p>
            ))}
          </details>
          {editable ? (
            <fieldset disabled={busy}>
              <legend>Thông tin bài học</legend>
              {server.canSetCentralText && (
                <fieldset>
                  <legend>Ngữ liệu trung tâm của Unit</legend>
                  <label>
                    Tên ngữ liệu
                    <Input
                      maxLength={250}
                      value={data.centralText?.title ?? ''}
                      onChange={(event) =>
                        change({
                          ...data,
                          centralText: {
                            title: event.target.value,
                            sentences: data.centralText?.sentences ?? [],
                            notes: data.centralText?.notes ?? [],
                          },
                        })
                      }
                    />
                  </label>
                  <label>
                    Các câu trong ngữ liệu · mỗi dòng một câu
                    <Textarea
                      value={
                        data.centralText?.sentences
                          .map((s) => s.text)
                          .join('\n') ?? ''
                      }
                      onChange={(event) =>
                        change({
                          ...data,
                          centralText: {
                            title: data.centralText?.title ?? '',
                            notes: data.centralText?.notes ?? [],
                            sentences: event.target.value
                              .split('\n')
                              .map((text, i) => ({ number: i + 1, text })),
                          },
                        })
                      }
                    />
                  </label>
                  <p>
                    Ngữ liệu được duyệt cùng bài học đầu tiên và dùng chung cho
                    các bài trong Unit.
                  </p>
                </fieldset>
              )}
              <label>
                Tên bài học
                <Input
                  value={shownData.title}
                  maxLength={250}
                  onChange={(e) => change({ ...data, title: e.target.value })}
                />
              </label>
              <label>
                Mục tiêu bài học
                <Textarea
                  value={shownData.objective}
                  maxLength={10000}
                  onChange={(e) =>
                    change({ ...data, objective: e.target.value })
                  }
                />
              </label>
              <label>
                Mô tả
                <Textarea
                  value={shownData.description}
                  maxLength={10000}
                  onChange={(e) =>
                    change({ ...data, description: e.target.value })
                  }
                />
              </label>
              <label>
                Thời lượng dự kiến (phút)
                <Input
                  type="number"
                  min={1}
                  max={180}
                  value={shownData.minutes}
                  onChange={(e) =>
                    change({ ...data, minutes: Number(e.target.value || 1) })
                  }
                />
              </label>
            </fieldset>
          ) : (
            <div>
              <h3>Mục tiêu</h3>
              <p>{shownData.objective}</p>
              <p>{shownData.description}</p>
              <p>{shownData.minutes} phút dự kiến</p>
            </div>
          )}
        </aside>
        <section
          className={`${workStyles.panel} ${styles.panel}`}
          aria-label="Hoạt động của bài học"
        >
          <div className={styles.steps} aria-label="Thứ tự hoạt động">
            {shownData.activities.map((a, i) => (
              <Button
                key={a.id}
                aria-pressed={index === i}
                onClick={() => setIndex(i)}
              >
                {i + 1}. <LessonText text={a.title || 'Hoạt động mới'} version={a.markupVersion} />
              </Button>
            ))}
          </div>
          {editable && (
            <Button
              disabled={busy || shownData.activities.length >= 100}
              onClick={() => {
                const next: DraftActivity = {
                  id: crypto.randomUUID(),
                  kind: 'reading',
                  title: '',
                  prompt: '',
                  paragraphs: [],
                  options: [],
                  groups: [],
                  accepted: [],
                  references: [],
                };
                change({
                  ...data,
                  activities: [...shownData.activities, next],
                });
                setIndex(shownData.activities.length);
              }}
            >
              Thêm hoạt động
            </Button>
          )}
          {activity && (
            <>
              <div>
                {editable && (
                  <>
                    <Button className={styles.previewToggle} onClick={() => setPreview(!preview)}>
                      {preview ? 'Quay lại soạn' : 'Xem trước hoạt động'}
                    </Button>
                    <Button
                      disabled={busy || index === 0}
                      onClick={() => move(-1)}
                    >
                      Đưa lên trước
                    </Button>
                    <Button
                      disabled={
                        busy || index === shownData.activities.length - 1
                      }
                      onClick={() => move(1)}
                    >
                      Đưa xuống sau
                    </Button>
                    <Button
                      disabled={busy}
                      onClick={() => {
                        change({
                          ...data,
                          activities: shownData.activities.filter(
                            (_, i) => i !== index,
                          ),
                        });
                        setIndex(Math.max(0, index - 1));
                      }}
                    >
                      Xóa hoạt động này
                    </Button>
                  </>
                )}
              </div>
              <div className={styles.activityColumns} data-view={preview ? 'preview' : 'editor'}>
                {editable && (
                  <fieldset className={styles.activityFields} disabled={busy}>
                    <ActivityEditor
                      key={activity.id}
                      activity={activity}
                      text={shownText}
                      onChange={updateActivity}
                    />
                  </fieldset>
                )}
                <div className={styles.activityPreview} data-editable={editable}>
                  <LiveLessonPreview
                    activity={activity}
                    index={index}
                    count={shownData.activities.length}
                    space={server.target?.space}
                    onNavigate={setIndex}
                  />
                </div>
              </div>
            </>
          )}
        </section>
      </div>
      <section
        className={`${workStyles.panel} ${styles.reviewActions}`}
        aria-label="Xử lý bài học"
      >
        <h3>Xử lý bài học</h3>
        <details>
          <summary>
            Kiểm tra bản đã lưu trước khi gửi duyệt ({server.issues.length} vấn
            đề)
          </summary>
          {server.issues.length ? (
            <ul>
              {server.issues.map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ul>
          ) : (
            <p>
              Bản đã lưu đáp ứng kiểm tra cấu trúc. Biên tập viên sẽ đánh giá
              nội dung.
            </p>
          )}
        </details>
        {editable && (
          <>
            <Button disabled={busy} onClick={() => void save()}>
              Lưu nháp bài học
            </Button>
            <Button
              variant="primary"
              disabled={busy}
              onClick={() => setConfirm('submit')}
            >
              Gửi duyệt bài học
            </Button>
          </>
        )}
        {editor && server.status === 'ChoDuyet' && (
          <>
            <label>
              Ghi chú quyết định
              <Textarea
                value={note}
                maxLength={10000}
                disabled={busy}
                onChange={(e) => {
                  setNote(e.target.value);
                  setStorageError(!storeTextBackup(noteKey, e.target.value));
                }}
              />
            </label>
            <Button
              disabled={busy || !note.trim()}
              onClick={() => setConfirm('revise')}
            >
              Yêu cầu chỉnh sửa bài học
            </Button>
            <Button
              variant="primary"
              disabled={busy || !note.trim()}
              onClick={() => setConfirm('approve')}
            >
              Phê duyệt bài học
            </Button>
          </>
        )}
        {editor && server.status === 'DaPheDuyet' && !last?.publishedAt && (
          <Button
            variant="primary"
            disabled={busy}
            onClick={() => setConfirm('publish')}
          >
            Xuất bản lên lộ trình
          </Button>
        )}
        {last?.publishedAt && (
          <p>
            Đã xuất bản lúc {new Date(last.publishedAt).toLocaleString('vi-VN')}
            . Người mới vào khóa học sẽ thấy phiên bản mới; người đang học tiếp
            tục phiên bản hiện có.
          </p>
        )}
      </section>
      <section
        className={`${workStyles.panel} ${styles.panel}`}
        aria-label="Lịch sử bài học"
      >
        <h3>Lịch sử gửi và duyệt</h3>
        {!server.history.length && <p>Chưa gửi duyệt.</p>}
        {server.history.map((h) => (
          <details key={h.id}>
            <summary>
              Lần gửi {h.attempt} ·{' '}
              {h.decision === 'PheDuyet'
                ? 'Đã duyệt'
                : h.decision
                  ? 'Yêu cầu sửa'
                  : 'Chờ duyệt'}
              {h.publishedAt ? ' · Đã xuất bản' : ''}
            </summary>
            <p>{h.note}</p>
            <h4>{h.data.title}</h4>
            <p>{h.data.objective}</p>
            {h.data.activities.map((a, i) => (
              <details key={a.id}>
                <summary>{i + 1}. <LessonText text={a.title} version={a.markupVersion} /></summary>
                <LiveLessonPreview activity={a} index={i} count={h.data.activities.length} space={server.target?.space} />
              </details>
            ))}
          </details>
        ))}
      </section>
      {confirm && (
        <WritingDialog
          className={`${workStyles.dialog} ${styles.dialog}`}
          titleId="authoring-confirm"
          onClose={() => setConfirm(null)}
        >
          <h2 id="authoring-confirm">
            {confirm === 'submit'
              ? 'Gửi bản đã lưu để duyệt?'
              : confirm === 'publish'
                ? 'Xuất bản bài học?'
                : confirm === 'approve'
                  ? 'Phê duyệt bản đã gửi?'
                  : 'Yêu cầu người soạn chỉnh sửa?'}
          </h2>
          {confirm === 'publish' && (
            <p>
              {server.source
                ? `Bản chỉnh sửa “${server.data.title}” sẽ thay bài ${server.source.number} trong phiên bản mới.`
                : `Bài học “${server.data.title}” sẽ được thêm ở cuối Unit, trước nhiệm vụ viết.`}
            </p>
          )}
          {confirm === 'publish' && (
            <PublicationTarget target={server.target} />
          )}
          <p>
            {confirm === 'publish'
              ? 'Hệ thống tạo phiên bản khóa học mới, giữ nguyên bản và tiến độ người đang học.'
              : 'Nội dung và ghi chú của lần gửi/quyết định này sẽ được giữ trong lịch sử.'}
          </p>
          <Button onClick={() => setConfirm(null)}>Quay lại</Button>
          <Button
            variant="primary"
            disabled={busy}
            onClick={() => {
              const action = confirm;
              setConfirm(null);
              void act(action);
            }}
          >
            Xác nhận thao tác
          </Button>
        </WritingDialog>
      )}
      {(leaving || blocker.state === 'blocked') && (
        <WritingDialog
          className={`${workStyles.dialog} ${styles.dialog}`}
          titleId="authoring-leave"
          onClose={() => {
            setLeaving(false);
            if (blocker.state === 'blocked') blocker.reset();
          }}
        >
          <h2 id="authoring-leave">Còn nội dung chưa lưu</h2>
          <Button
            onClick={() => {
              setLeaving(false);
              if (blocker.state === 'blocked') blocker.reset();
            }}
          >
            Ở lại
          </Button>
          {editable && (
            <Button
              variant="primary"
              disabled={busy}
              onClick={async () => {
                if (await save()) {
                  if (blocker.state === 'blocked') blocker.proceed();
                  else onBack();
                }
              }}
            >
              Lưu và rời trang
            </Button>
          )}
          <Button
            disabled={busy}
            onClick={() => {
              if (blocker.state === 'blocked') blocker.proceed();
              else onBack();
            }}
          >
            Rời trang, giữ bản dự phòng
          </Button>
        </WritingDialog>
      )}
    </section>
  );
}
