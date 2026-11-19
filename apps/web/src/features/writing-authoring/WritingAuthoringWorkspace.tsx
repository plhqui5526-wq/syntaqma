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
import { PublicationTarget } from '../../shared/components/PublicationTarget';
import { useBlocker } from 'react-router-dom';
import { useAccount } from '../account/AccountContext';
import { WritingDialog } from '../writing/WritingDialog';
import { writingAuthoringApi, taskDraftSchema } from './api';
import type { TaskDraft, TaskDetail } from './api';
import { TaskForm, TaskPreview } from './TaskForm';
import styles from '../authoring/Authoring.module.css';
const status = (s: string) =>
  ({
    BanNhap: 'Bản nháp',
    ChoDuyet: 'Chờ duyệt',
    CanChinhSua: 'Cần chỉnh sửa',
    DaPheDuyet: 'Đã phê duyệt',
    DaCongBo: 'Đã xuất bản',
  })[s] ?? s;
export function WritingAuthoringWorkspace({
  editor = false,
}: {
  editor?: boolean;
}) {
  const { session } = useAccount();
  const [list, setList] = useState<Awaited<
    ReturnType<typeof writingAuthoringApi.list>
  > | null>(null);
  const [contexts, setContexts] = useState<
    Awaited<ReturnType<typeof writingAuthoringApi.contexts>>
  >({ units: [] });
  const [unit, setUnit] = useState('');
  const [space, setSpace] = useState<'study' | 'practice'>('study');
  const [inherit, setInherit] = useState(true);
  const [selected, setSelected] = useState<TaskDetail | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const createKey = useRef(crypto.randomUUID());
  useEffect(() => {
    let active = true;
    writingAuthoringApi
      .list(editor)
      .then((x) => {
        if (active) setList(x);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    if (!editor)
      writingAuthoringApi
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
  if (selected)
    return (
      <TaskEditor
        key={selected.id}
        initial={selected}
        editor={editor}
        actor={session.user?.id ?? ''}
        onBack={() => {
          setSelected(null);
          setAttempt(attempt + 1);
        }}
        onSuccessor={setSelected}
      />
    );
  return (
    <section
      className={`${workStyles.workspace} ${styles.workspace}`}
      aria-label={editor ? 'Kiểm duyệt đề viết' : 'Biên soạn đề viết'}
    >
      <div className={styles.sectionHead}>
        <h2>{editor ? 'Đề viết gửi duyệt' : 'Đề viết của tôi'}</h2>{' '}
        <Button
          disabled={busy}
          onClick={() => {
            setError('');
            setAttempt(attempt + 1);
          }}
        >
          Tải lại đề viết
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
              setUnit('');
              createKey.current = crypto.randomUUID();
            }}
          >
            <option value="study">Study</option>
            <option value="practice">Practice</option>
          </Select>
        </label>
        {!editor && (
          <div className={styles.create}>
            <label>
              Unit của nhiệm vụ viết
              <Select
                value={unit}
                onChange={(e) => {
                  setUnit(e.target.value);
                  createKey.current = crypto.randomUUID();
                }}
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
            <label>
              <Input
                type="checkbox"
                checked={inherit}
                onChange={(e) => {
                  setInherit(e.target.checked);
                  createKey.current = crypto.randomUUID();
                }}
              />{' '}
              Kế thừa đề và tiêu chí đang dùng trong Unit
            </label>
            <Button
              variant="primary"
              disabled={busy || !unit}
              onClick={async () => {
                setBusy(true);
                setError('');
                try {
                  setSelected(
                    await writingAuthoringApi.create(
                      unit,
                      createKey.current,
                      inherit,
                    ),
                  );
                  createKey.current = crypto.randomUUID();
                } catch (e) {
                  setError(e instanceof Error ? e.message : 'Chưa tạo được.');
                } finally {
                  setBusy(false);
                }
              }}
            >
              Tạo bản nháp đề viết
            </Button>
          </div>
        )}
      </div>
      {!list ? (
        <p role="status">Đang tải đề viết…</p>
      ) : !list.drafts.some((x) => (x.space ?? 'study') === space) ? (
        <p>
          {editor
            ? 'Chưa có đề viết được gửi duyệt.'
            : 'Chưa có bản nháp đề viết.'}
        </p>
      ) : (
        <ul className={styles.drafts} tabIndex={0} aria-label="Danh sách bản nháp đề viết">
          {list.drafts
            .filter((x) => (x.space ?? 'study') === space)
            .map((x) => (
              <li key={x.id}>
                <div>
                  <strong>{x.title || 'Đề chưa đặt tên'}</strong> ·{' '}
                  {x.publishedAt ? 'Đã xuất bản' : status(x.status)}{' '}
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
                      setSelected(await writingAuthoringApi.get(x.id, editor));
                    } catch (e) {
                      setError(
                        e instanceof Error ? e.message : 'Chưa mở được.',
                      );
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  Mở đề {x.title || 'chưa đặt tên'}
                </Button>
              </li>
            ))}
        </ul>
      )}
    </section>
  );
}
function TaskEditor({
  initial,
  actor,
  editor,
  onBack,
  onSuccessor,
}: {
  initial: TaskDetail;
  actor: string;
  editor: boolean;
  onBack: () => void;
  onSuccessor: (next: TaskDetail) => void;
}) {
  const key = `syntaqma:task-authoring:${actor}:${initial.id}:${editor ? 'review' : 'draft'}`;
  const [recovery] = useState(() => {
    const stored = readBackup(key);
    const value = stored.value as { revision: number; data: unknown } | null;
    if (!value || !Number.isSafeInteger(value.revision)) {
      return { backup: null, failed: stored.failed };
    }
    const parsed = taskDraftSchema.safeParse(value.data);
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
  const [data, setData] = useState<TaskDraft>(
    editor ? initial.data : (backup?.data ?? initial.data),
  );
  const revision = useRef(backup?.revision ?? initial.revision),
    saveKey = useRef(crypto.randomUUID()),
    successorKey = useRef(crypto.randomUUID());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [preview, setPreview] = useState(editor);
  const [note, setNote] = useState(noteRead.value);
  const [confirm, setConfirm] = useState<
    'submit' | 'approve' | 'revise' | 'publish' | null
  >(null);
  const [leaving, setLeaving] = useState(false);
  const editable =
    !editor && ['BanNhap', 'CanChinhSua'].includes(server.status);
  const shownData = !editor && !editable ? server.data : data;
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
  function store(next: TaskDraft) {
    setStorageError(
      !storeBackup(key, { revision: revision.current, data: next }),
    );
  }
  function change(next: TaskDraft) {
    setData(next);
    saveKey.current = crypto.randomUUID();
    setNotice('');
    store(next);
  }
  function accept(next: TaskDetail) {
    setServer(next);
    revision.current = next.revision;
    setStorageError(!removeBackup(key));
  }
  async function save() {
    if (!editable || requestBusy.current) return null;
    if (!dirty && revision.current === server.revision) {
      setNotice('Đã lưu nháp đề viết.');
      return server;
    }
    requestBusy.current = true;
    setBusy(true);
    setError('');
    try {
      const next = await writingAuthoringApi.save(
        initial.id,
        revision.current,
        data,
        saveKey.current,
      );
      accept(next);
      setData(next.data);
      saveKey.current = crypto.randomUUID();
      setNotice('Đã lưu nháp đề viết.');
      return next;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Chưa lưu được.');
      return null;
    } finally {
      requestBusy.current = false;
      setBusy(false);
    }
  }
  async function recover(keep: boolean) {
    if (requestBusy.current) return;
    requestBusy.current = true;
    setBusy(true);
    try {
      const next = await writingAuthoringApi.get(initial.id, editor);
      setServer(next);
      revision.current = next.revision;
      if (keep) store(data);
      else {
        setData(next.data);
        setNote('');
        setStorageError(!removeBackup(key) || !removeBackup(noteKey));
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
          ? await writingAuthoringApi.submit(initial.id, saved.revision)
          : action === 'publish'
            ? await writingAuthoringApi.publish(initial.id, saved.revision)
            : await writingAuthoringApi.decide(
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
          ? 'Đã xuất bản đề và tiêu chí vào phiên bản khóa học mới.'
          : action === 'submit'
            ? 'Đã gửi bản chụp đề và tiêu chí để duyệt.'
            : 'Đã lưu quyết định duyệt đề.',
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Chưa xử lý được.');
    } finally {
      requestBusy.current = false;
      setBusy(false);
    }
  }
  return (
    <section className={`${workStyles.workspace} ${styles.workspace}`}>
      <Button
        disabled={busy}
        onClick={() => (dirty ? setLeaving(true) : onBack())}
      >
        ← Về danh sách đề viết
      </Button>
      <h2>{shownData.title || 'Đề viết mới'}</h2>
      <PublicationTarget target={server.target} />
      <p>
        {status(server.status)}
        {!server.target && (
          <>
            {' '}
            · Unit {server.unit?.number} {server.unit?.title}
          </>
        )}
      </p>
      {server.sourceVersion !== null && (
        <p>Kế thừa từ đề phiên bản {server.sourceVersion}.</p>
      )}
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
          <TaskPreview data={recoveryData} />
        </details>
      )}
      {notice && <p role="status">{notice}</p>}
      {error && (
        <section>
          <p role="alert">{error}</p>
          <p>
            Nội dung đang nhập vẫn được giữ. Nếu đề nguồn đã thay đổi, tạo bản
            kế thừa mới từ Unit hiện hành để đối chiếu.
          </p>
          <Button disabled={busy} onClick={() => void recover(false)}>
            Dùng bản máy chủ
          </Button>
          {editable && (
            <Button disabled={busy} onClick={() => void recover(true)}>
              Giữ nội dung đang nhập trên phiên bản mới
            </Button>
          )}
        </section>
      )}
      {!editor && backup && (
        <p>Đã đọc bản dự phòng trong tab này. Hãy kiểm tra trước khi lưu.</p>
      )}
      {editable && (
        <Button onClick={() => setPreview(!preview)}>
          {preview ? 'Quay lại soạn đề' : 'Xem trước đề viết'}
        </Button>
      )}
      {preview || !editable ? (
        <TaskPreview data={shownData} />
      ) : (
        <fieldset disabled={busy}>
          <legend>Đề và bộ tiêu chí</legend>
          <TaskForm data={data} onChange={change} />
        </fieldset>
      )}
      <section
        className={`${workStyles.panel} ${styles.reviewActions}`}
        aria-label="Xử lý đề viết"
      >
        <h3>Xử lý đề viết</h3>
        <details>
          <summary>Kiểm tra bản đã lưu ({server.issues.length} vấn đề)</summary>
          {server.issues.length ? (
            <ul>
              {server.issues.map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ul>
          ) : (
            <p>
              Bản đã lưu đáp ứng kiểm tra cấu trúc. Biên tập viên sẽ đánh giá
              nội dung và tiêu chí.
            </p>
          )}
        </details>
        {editable && (
          <>
            <Button disabled={busy} onClick={() => void save()}>
              Lưu nháp đề viết
            </Button>
            <Button
              variant="primary"
              disabled={busy}
              onClick={() => setConfirm('submit')}
            >
              Gửi duyệt đề viết
            </Button>
          </>
        )}
        {editor && server.status === 'ChoDuyet' && (
          <>
            <label>
              Ghi chú duyệt đề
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
              Yêu cầu sửa đề viết
            </Button>
            <Button
              variant="primary"
              disabled={busy || !note.trim()}
              onClick={() => setConfirm('approve')}
            >
              Phê duyệt đề viết
            </Button>
          </>
        )}
        {editor && server.status === 'DaPheDuyet' && !server.published && (
          <Button
            variant="primary"
            disabled={busy}
            onClick={() => setConfirm('publish')}
          >
            Xuất bản nhiệm vụ viết
          </Button>
        )}
        {server.published && (
          <p>
            Đã xuất bản phiên bản {server.published.version} lúc{' '}
            {new Date(server.published.at).toLocaleString('vi-VN')}. Người mới
            bắt đầu khóa học sẽ dùng đề và tiêu chí mới. Người đang học tiếp tục
            phiên bản hiện có.
          </p>
        )}
        {!editor && server.published && (
          <Button
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setError('');
              try {
                onSuccessor(
                  await writingAuthoringApi.successor(
                    initial.id,
                    server.revision,
                    successorKey.current,
                  ),
                );
              } catch (e) {
                setError(
                  e instanceof Error ? e.message : 'Chưa tạo được bản kế thừa.',
                );
              } finally {
                setBusy(false);
              }
            }}
          >
            Tạo bản kế thừa để sửa tiếp
          </Button>
        )}
      </section>
      <section
        className={`${workStyles.panel} ${styles.panel}`}
        aria-label="Lịch sử đề viết"
      >
        <h3>Lịch sử đề và tiêu chí</h3>
        {Boolean(server.lineage?.length) && (
          <details>
            <summary>Các phiên bản đề đã xuất bản</summary>
            <ol>
              {server.lineage?.map((e) => (
                <li key={e.version}>
                  Phiên bản {e.version} · {e.title}
                </li>
              ))}
            </ol>
          </details>
        )}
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
              {server.published?.submissionId === h.id && ' · Dùng để xuất bản'}
            </summary>
            <p>{h.note}</p>
            <TaskPreview data={h.data} />
          </details>
        ))}
      </section>
      {confirm && (
        <WritingDialog
          className={`${workStyles.dialog} ${styles.dialog}`}
          titleId="task-authoring-confirm"
          onClose={() => setConfirm(null)}
        >
          <h2 id="task-authoring-confirm">
            {confirm === 'publish'
              ? 'Xuất bản đề và bộ tiêu chí?'
              : confirm === 'submit'
                ? 'Gửi đề viết để duyệt?'
                : confirm === 'approve'
                  ? 'Phê duyệt đề viết?'
                  : 'Yêu cầu chỉnh sửa đề viết?'}
          </h2>
          {confirm === 'publish' && (
            <p>
              Nhiệm vụ “{server.data.title}” cùng bộ tiêu chí sẽ thay đề viết
              cuối Unit trong phiên bản khóa học mới.
            </p>
          )}
          {confirm === 'publish' && (
            <PublicationTarget target={server.target} />
          )}
          <p>
            {confirm === 'publish'
              ? 'Hệ thống tạo phiên bản khóa học mới. Bài viết và bộ tiêu chí người đang học sử dụng được giữ nguyên.'
              : 'Bản gửi và quyết định sẽ được giữ trong lịch sử.'}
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
          titleId="task-authoring-leave"
          onClose={() => {
            setLeaving(false);
            if (blocker.state === 'blocked') blocker.reset();
          }}
        >
          <h2 id="task-authoring-leave">Còn nội dung đề viết chưa lưu</h2>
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
