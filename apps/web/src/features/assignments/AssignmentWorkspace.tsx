import workStyles from '../staff/StaffWork.module.css';
import { Button } from '../../shared/components/Button';
import { Input, Select } from '../../shared/components/FormControls';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { assignmentApi, jobStatus, jobType, workTime } from './api';
import { AssignmentDetail } from './AssignmentDetail';
import styles from '../administration/Administration.module.css';

function waitingTime(value: string) {
  const hours = Math.max(
    0,
    Math.floor((Date.now() - Date.parse(value)) / 3600000),
  );
  return hours < 24
    ? `${hours} giờ`
    : `${Math.floor(hours / 24)} ngày ${hours % 24} giờ`;
}

export function AssignmentWorkspace({
  navigationInSidebar = false,
}: {
  navigationInSidebar?: boolean;
}) {
  const [params, setParams] = useSearchParams();
  const [result, setResult] = useState<{
    key: string;
    data?: Awaited<ReturnType<typeof assignmentApi.list>>;
    error?: string;
  } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const search = params.get('q') ?? '';
  const queue = params.get('queue') ?? 'writing';
  const status = params.get('status') ?? 'waiting';
  const space = params.get('space') ?? '';
  const page = params.get('page') ?? '1';
  const selected = params.get('job');
  const query = new URLSearchParams({
    queue,
    status,
    space,
    page,
    q: search,
  }).toString();
  const key = `${query}&attempt=${attempt}`;
  const current = result?.key === key ? result : null;
  const { data, error } = current ?? {};
  useEffect(() => {
    if (selected) return;
    let active = true;
    setResult(null);
    assignmentApi
      .list(query)
      .then((next) => {
        if (active) setResult({ key, data: next });
      })
      .catch((failure) => {
        if (active)
          setResult({
            key,
            error: failure instanceof Error
              ? failure.message
              : 'Chưa tải được công việc.',
          });
      });
    return () => {
      active = false;
    };
  }, [query, key, selected]);
  function filter(key: string, value: string) {
    const next = new URLSearchParams(params);
    next.set(key, value);
    if (key !== 'page' && key !== 'job') next.delete('page');
    setParams(next);
  }
  if (selected) return <AssignmentDetail key={selected} id={selected} />;
  return (
    <section
      className={`${workStyles.workspace} ${styles.workspace} ${workStyles.panel} ${styles.panel}`}
      aria-label="Phân công công việc"
    >
      {!navigationInSidebar && <h2>Phân công công việc</h2>}
      <div className={styles.workFilters}>
        {!navigationInSidebar && (
          <label>
            Hàng chờ
            <Select
              value={queue}
              onChange={(event) => filter('queue', event.target.value)}
            >
              <option value="writing">Bài viết cần chấm</option>
              <option value="content">Nội dung cần duyệt</option>
            </Select>
          </label>
        )}
        <label>
          Trạng thái
          <Select
            value={status}
            onChange={(event) => filter('status', event.target.value)}
          >
            <option value="waiting">Chờ phân công</option>
            <option value="assigned">Đã giao</option>
            <option value="reviewed">Đã duyệt, chờ xuất bản</option>
            <option value="completed">Đã hoàn tất</option>
            <option value="attention">Cần phân công lại</option>
            <option value="overdue">Đang quá hạn</option>
            <option value="">Tất cả</option>
          </Select>
        </label>
        <label>
          Không gian
          <Select
            value={space}
            onChange={(event) => filter('space', event.target.value)}
          >
            <option value="">Study và Practice</option>
            <option value="study">Study</option>
            <option value="practice">Practice</option>
          </Select>
        </label>
      </div>
      <form
        key={search}
        className={styles.workSearch}
        onSubmit={(event) => {
          event.preventDefault();
          const value = new FormData(event.currentTarget).get('q');
          filter('q', String(value ?? ''));
        }}
      >
        <label>
          Mã việc, tiêu đề hoặc người gửi
          <Input
            name="q"
            defaultValue={search}
            maxLength={100}
          />
        </label>
        <Button variant="primary" type="submit">
          Tìm công việc
        </Button>
        <Button type="button" onClick={() => setAttempt(attempt + 1)}>
          Tải lại
        </Button>
      </form>
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      {!data && !error ? (
        <p role="status">Đang tải công việc…</p>
      ) : data ? (
        <>
          <p>
            {data.total} công việc · Trang {data.page}
          </p>
          {!data.jobs.length ? (
            <p>Chưa có công việc phù hợp bộ lọc.</p>
          ) : (
            <div
              className={styles.workTable}
              role="region"
              aria-label="Bảng hàng chờ phân công"
              tabIndex={0}
            >
              <table>
                <thead>
                  <tr>
                    <th scope="col">Công việc</th>
                    <th scope="col">Người gửi</th>
                    <th scope="col">Thời gian</th>
                    <th scope="col">Phụ trách</th>
                    <th scope="col">Trạng thái</th>
                    <th scope="col">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {data.jobs.map((job) => (
                    <tr key={job.id}>
                      <td>
                        <strong>{job.title}</strong>
                        <small>
                          {jobType[job.type]} · Lượt {job.attempt}
                        </small>
                        <small>
                          {job.space === 'practice' ? 'Practice' : 'Study'} ·{' '}
                          {job.course} · Unit {job.unitNumber}
                        </small>
                        <small>{job.id}</small>
                      </td>
                      <td>{job.sender ?? 'Chưa có tên'}</td>
                      <td>
                        Gửi {workTime(job.submittedAt)}
                        <small>
                          {job.completedAt
                            ? 'Hoàn tất ' + workTime(job.completedAt)
                            : 'Đã chờ ' + waitingTime(job.submittedAt)}
                        </small>
                        <small>Hạn {workTime(job.dueAt)}</small>
                      </td>
                      <td>
                        {job.owner ?? 'Chưa phân công'}
                        <small>Giao {workTime(job.assignedAt)}</small>
                      </td>
                      <td>{jobStatus(job)}</td>
                      <td>
                        <Button onClick={() => filter('job', job.id)}>
                          Xem / phân công
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className={`${workStyles.actions} ${styles.workNav}`}>
            <Button
              disabled={data.page <= 1}
              onClick={() => filter('page', String(data.page - 1))}
            >
              Trang trước
            </Button>
            <Button
              disabled={data.page * data.pageSize >= data.total}
              onClick={() => filter('page', String(data.page + 1))}
            >
              Trang sau
            </Button>
          </div>
        </>
      ) : null}
    </section>
  );
}
