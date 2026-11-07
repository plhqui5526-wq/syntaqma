import workStyles from '../staff/StaffWork.module.css';
import { Button } from '../../shared/components/Button';
import { Input, Select, Textarea } from '../../shared/components/FormControls';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useBlocker, useSearchParams } from 'react-router-dom';
import { WritingDialog } from '../writing/WritingDialog';
import { assignmentApi, jobStatus, jobType, workTime } from './api';
import type { AssignmentInput, JobDetail } from './api';
import styles from '../administration/Administration.module.css';

function inputTime(value: string | null) {
  return value
    ? new Date(Date.parse(value) + 7 * 3600000).toISOString().slice(0, 16)
    : '';
}
const eventLabels: Record<string, string> = {
  assign: 'Giao việc',
  reassign: 'Đổi người phụ trách',
  unassign: 'Thu hồi phân công',
  extend: 'Gia hạn',
  approved: 'Phê duyệt',
  completed: 'Hoàn tất lượt xử lý',
  published: 'Xuất bản',
  import: 'Chuyển dữ liệu cũ',
};

export function AssignmentDetail({ id }: { id: string }) {
  const [data, setData] = useState<JobDetail | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    assignmentApi
      .detail(id)
      .then((next) => {
        if (active) {
          setData(next);
          setError('');
        }
      })
      .catch((failure) => {
        if (active) {
          setError(
            failure instanceof Error
              ? failure.message
              : 'Chưa tải được công việc.',
          );
        }
      });
    return () => {
      active = false;
    };
  }, [id, attempt]);
  return (
    <section
      className={`${workStyles.workspace} ${styles.workspace} ${workStyles.panel} ${styles.panel}`}
    >
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      <Button onClick={() => setAttempt(attempt + 1)}>
        Tải lại thông tin công việc
      </Button>
      {data ? (
        <AssignmentForm detail={data} onChanged={setData} />
      ) : (
        <p role="status">Đang tải công việc…</p>
      )}
    </section>
  );
}

function AssignmentForm({
  detail,
  onChanged,
}: {
  detail: JobDetail;
  onChanged: (next: JobDetail) => void;
}) {
  const { job, events } = detail;
  const [params] = useSearchParams();
  const back = new URLSearchParams(params);
  back.delete('job');
  const [people, setPeople] = useState<
    Awaited<ReturnType<typeof assignmentApi.candidates>>['people']
  >([]);
  const [finishedSearch, setFinishedSearch] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const finding = finishedSearch !== search;
  const [assignee, setAssignee] = useState('');
  const [action, setAction] = useState<AssignmentInput['action']>('assign');
  const [due, setDue] = useState(inputTime(job.dueAt));
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const inFlight = useRef(false);
  const pending = useRef<{ signature: string; input: AssignmentInput } | null>(
    null,
  );
  const dirty = Boolean(
    reason || assignee || action !== 'assign' || due !== inputTime(job.dueAt),
  );
  const blocker = useBlocker(dirty || busy);
  useEffect(() => {
    let active = true;
    assignmentApi
      .candidates(job.id, search)
      .then((next) => {
        if (active) {
          setPeople(next.people);
          setFinishedSearch(search);
        }
      })
      .catch((failure) => {
        if (active) {
          setFinishedSearch(search);
          setError(
            failure instanceof Error
              ? failure.message
              : 'Chưa tìm được nhân sự.',
          );
        }
      });
    return () => {
      active = false;
    };
  }, [job.id, job.revision, search]);
  useEffect(() => {
    function warn(event: BeforeUnloadEvent) {
      if (dirty || inFlight.current) {
        event.preventDefault();
        event.returnValue = '';
      }
    }
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  function review(event: FormEvent) {
    event.preventDefault();
    setError('');
    setConfirm(true);
  }
  async function save() {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError('');
    try {
      const values = {
        action,
        revision: job.revision,
        assigneeId: action === 'assign' ? assignee : null,
        dueAt:
          action === 'unassign' || job.status === 'reviewed'
            ? null
            : new Date(due + ':00+07:00').toISOString(),
        reason: reason.trim(),
      };
      const signature = JSON.stringify(values);
      if (pending.current?.signature !== signature)
        pending.current = {
          signature,
          input: { ...values, key: crypto.randomUUID() },
        };
      const next = await assignmentApi.change(job.id, pending.current.input);
      onChanged(next);
      setAssignee('');
      setReason('');
      setAction('assign');
      setDue(inputTime(next.job.dueAt));
      setNotice('Đã cập nhật phân công và ghi lịch sử.');
      pending.current = null;
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : 'Chưa cập nhật được phân công.',
      );
    } finally {
      inFlight.current = false;
      setBusy(false);
      setConfirm(false);
    }
  }
  return (
    <>
      <Link to={'?' + back.toString()}>← Về danh sách công việc</Link>
      <h2>{job.title}</h2>
      <div className={styles.jobMeta}>
        <p>
          {jobType[job.type]} ·{' '}
          {job.space === 'practice' ? 'Practice' : 'Study'} · {job.course} ·
          Unit {job.unitNumber} · Lượt {job.attempt}
        </p>
        <p>
          Người gửi {job.sender} · {workTime(job.submittedAt)}
        </p>
        <p>
          {jobStatus(job)} · Phụ trách {job.owner ?? 'Chưa phân công'}
        </p>
        <p>
          Giao gần nhất {workTime(job.assignedAt)} · Hạn xử lý{' '}
          {workTime(job.dueAt)}
        </p>
      </div>
      {job.legacy && (
        <p>
          Công việc được chuyển từ dữ liệu cũ. Thời điểm giao và hạn xử lý có
          thể chưa được ghi nhận.
        </p>
      )}
      {job.needsAttention && (
        <p role="status" className={styles.error}>
          Người phụ trách cần được kiểm tra lại quyền hoặc đổi người xử lý.
        </p>
      )}
      {job.status === 'reviewed' && (
        <p>
          Lượt duyệt đã kết thúc. Phân công ở bước này xác định người xuất bản.
        </p>
      )}
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className={styles.success}>
          {notice}
        </p>
      )}
      <div className={styles.assignmentGrid}>
        <div>
          {job.status !== 'completed' && (
            <form className={styles.form} onSubmit={review}>
              <fieldset disabled={busy}>
                <legend>Cập nhật phân công</legend>
                <label>
                  Thao tác
                  <Select
                    value={action}
                    onChange={(event) =>
                      setAction(event.target.value as AssignmentInput['action'])
                    }
                  >
                    <option value="assign">
                      {job.ownerId ? 'Đổi người phụ trách' : 'Giao việc'}
                    </option>
                    {job.ownerId && (
                      <option value="unassign">Thu hồi phân công</option>
                    )}
                    {job.ownerId && job.status !== 'reviewed' && (
                      <option value="extend">Gia hạn</option>
                    )}
                  </Select>
                </label>
                {action === 'assign' && (
                  <>
                    <label>
                      Tìm nhân sự theo tên hoặc email
                      <Input
                        value={query}
                        maxLength={100}
                        onChange={(event) => setQuery(event.target.value)}
                      />
                    </label>
                    <Button type="button" onClick={() => setSearch(query)}>
                      Tìm nhân sự
                    </Button>
                    <label>
                      Người phụ trách
                      <Select
                        required
                        value={assignee}
                        onChange={(event) => setAssignee(event.target.value)}
                      >
                        <option value="">Chọn nhân sự đủ quyền</option>
                        {people
                          .filter((person) => person.id !== job.ownerId)
                          .map((person) => (
                            <option key={person.id} value={person.id}>
                              {person.name} · {person.email} ·{' '}
                              {person.remaining} việc còn mở · {person.overdue}{' '}
                              quá hạn
                            </option>
                          ))}
                      </Select>
                    </label>
                    {finding && <p role="status">Đang tìm nhân sự…</p>}
                    {!finding && !people.length && (
                      <p>
                        Chưa tìm thấy nhân sự phù hợp. Có thể tìm theo email
                        hoặc kiểm tra vai trò của tài khoản.
                      </p>
                    )}
                  </>
                )}
                {action !== 'unassign' && job.status !== 'reviewed' && (
                  <label>
                    Hạn xử lý · giờ Việt Nam
                    <Input
                      required
                      type="datetime-local"
                      value={due}
                      onChange={(event) => setDue(event.target.value)}
                    />
                  </label>
                )}
                <label>
                  Lý do / ghi chú phân công
                  <Textarea
                    required
                    minLength={3}
                    maxLength={2000}
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                  />
                </label>
                <Button variant="primary" type="submit">
                  Kiểm tra phân công
                </Button>
              </fieldset>
            </form>
          )}
        </div>
        <section className={styles.history} aria-label="Lịch sử công việc">
          <h3>Lịch sử công việc</h3>
          {!events.length && <p>Chưa có thao tác phân công được ghi nhận.</p>}
          <ol className={styles.events}>
            {events.map((event) => (
              <li key={event.id}>
                <strong>{eventLabels[event.action] ?? event.action}</strong> ·{' '}
                {workTime(event.at)}
                <p>{event.actor ?? 'Chuyển dữ liệu lịch sử'}</p>
                {event.reason && <p>{event.reason}</p>}
                {event.newOwner && <p>Người nhận {event.newOwner}</p>}
                {event.dueAt && <p>Hạn xử lý {workTime(event.dueAt)}</p>}
              </li>
            ))}
          </ol>
        </section>
      </div>
      {confirm && (
        <WritingDialog
          className={`${workStyles.dialog} ${styles.dialog}`}
          titleId="confirm-assignment"
          onClose={() => {
            if (!busy) setConfirm(false);
          }}
        >
          <h2 id="confirm-assignment">Xác nhận phân công?</h2>
          <p>
            {job.title} · {jobType[job.type]}
          </p>
          <p>
            {action === 'unassign'
              ? 'Thu hồi người phụ trách hiện tại'
              : action === 'extend'
                ? 'Gia hạn cho ' + job.owner
                : 'Giao cho ' +
                  (people.find((person) => person.id === assignee)?.name ??
                    assignee)}
          </p>
          {action !== 'unassign' && job.status !== 'reviewed' && (
            <p>Hạn {due.replace('T', ' ')} · giờ Việt Nam</p>
          )}
          <p>{reason}</p>
          <Button disabled={busy} onClick={() => setConfirm(false)}>
            Quay lại
          </Button>
          <Button disabled={busy} onClick={() => void save()}>
            {busy ? 'Đang cập nhật…' : 'Xác nhận phân công'}
          </Button>
        </WritingDialog>
      )}
      {blocker.state === 'blocked' && (
        <WritingDialog
          className={`${workStyles.dialog} ${styles.dialog}`}
          titleId="leave-assignment"
          onClose={() => blocker.reset()}
        >
          <h2 id="leave-assignment">Rời phần phân công đang nhập?</h2>
          <p>
            {busy
              ? 'Hãy chờ thao tác cập nhật hoàn tất.'
              : 'Các lựa chọn phân công đang nhập chưa được gửi.'}
          </p>
          <Button onClick={() => blocker.reset()}>Ở lại</Button>
          <Button disabled={busy} onClick={() => blocker.proceed()}>
            Rời trang
          </Button>
        </WritingDialog>
      )}
    </>
  );
}
