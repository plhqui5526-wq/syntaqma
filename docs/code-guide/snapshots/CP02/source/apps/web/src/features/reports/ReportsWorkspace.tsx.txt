import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  reportsApi,
  roleLabels,
  currentMonth,
  actionLabels,
  reportTime,
} from './api';
import type { ReportRole, ReportResult } from './api';
import { Button } from '../../shared/components/Button';
import { Input, Select } from '../../shared/components/FormControls';
import { ReportSummary } from './ReportSummary';
import {
  EventTable,
  TeamTable,
  LearnerTable,
  LearnerSummary,
} from './ReportTables';
import styles from './Reports.module.css';
export function ReportsWorkspace({
  role,
  navigationInSidebar = false,
}: {
  role: ReportRole;
  navigationInSidebar?: boolean;
}) {
  const [params, setParams] = useSearchParams();
  const admin = role === 'admin';
  const history = navigationInSidebar && params.get('section') === 'history';
  const mode =
    admin && params.get('report') === 'learners'
      ? 'learners'
      : admin && params.get('report') !== 'mine'
        ? 'team'
        : 'mine';
  const selectedRole =
    mode === 'team' &&
    ['teacher', 'editor', 'admin'].includes(params.get('reportRole') ?? '')
      ? (params.get('reportRole') as ReportRole)
      : mode === 'team'
        ? 'teacher'
        : role;
  const month = params.get('month') ?? currentMonth();
  const space = params.get('space') ?? '';
  const page = params.get('page') ?? '1';
  const search = params.get('q') ?? '';
  const person = mode === 'team' ? (params.get('person') ?? '') : '';
  const days = params.get('days') ?? '7';
  const action =
    params.get('action') ?? (selectedRole === 'teacher' ? 'graded' : '');
  const query = new URLSearchParams({
    role: selectedRole,
    month,
    space,
    page,
    q: search,
    days,
    action,
  }).toString();
  const [attempt, setAttempt] = useState(0);
  const key = [mode, person, query, attempt].join('|');
  const [result, setResult] = useState<{
    key: string;
    data: ReportResult;
  } | null>(null);
  const [failure, setFailure] = useState<{
    key: string;
    message: string;
  } | null>(null);
  useEffect(() => {
    let active = true;
    reportsApi
      .load(mode, query, person)
      .then((data) => {
        if (active) {
          setResult({ key, data });
          setFailure(null);
        }
      })
      .catch((error) => {
        if (active)
          setFailure({
            key,
            message:
              error instanceof Error ? error.message : 'Chưa tải được báo cáo.',
          });
      });
    return () => {
      active = false;
    };
  }, [mode, query, person, key]);
  const data = result?.key === key ? result.data : null;
  const error = failure?.key === key ? failure.message : '';
  function change(field: string, value: string) {
    const next = new URLSearchParams(params);
    next.set('view', 'overview');
    if (field !== 'page') next.delete('page');
    if (field === 'report' || field === 'reportRole') {
      next.delete('person');
      next.delete('action');
      next.delete('q');
    }
    if (value || field === 'action') next.set(field, value);
    else next.delete(field);
    setParams(next);
  }
  const actions =
    selectedRole === 'teacher'
      ? ['graded', 'submitted']
      : selectedRole === 'editor'
        ? ['approved', 'revision', 'published']
        : ['assign', 'reassign', 'unassign', 'extend', 'grant', 'end'];
  const searchForm = (
    <form
      key={search}
      className={styles.search}
      onSubmit={(event) => {
        event.preventDefault();
        change('q', String(new FormData(event.currentTarget).get('q') ?? ''));
      }}
    >
      <label>
        Tìm tên hoặc email
        <Input name="q" maxLength={100} defaultValue={search} />
      </label>
      <Button type="submit" variant="primary">
        Tìm kiếm
      </Button>
    </form>
  );
  const activityFilter = (
    <label className={styles.activityFilter}>
      Hoạt động
      <Select
        value={action}
        onChange={(event) => change('action', event.target.value)}
      >
        <option value="">Tất cả hoạt động</option>
        {actions.map((value) => (
          <option key={value} value={value}>
            {actionLabels[value]}
          </option>
        ))}
      </Select>
    </label>
  );
  const pagination = data && (
    <nav className={styles.pagination} aria-label="Trang báo cáo">
      <p aria-live="polite">
        <strong>{data.total.toLocaleString('vi-VN')}</strong>{' '}
        {data.kind === 'person'
          ? 'hoạt động'
          : data.kind === 'team'
            ? 'nhân sự'
            : 'học viên'}
        {' · Trang '}
        <strong>{data.page}</strong> /{' '}
        {Math.max(1, Math.ceil(data.total / data.pageSize))}
      </p>
      <div>
        <Button
          disabled={data.page <= 1}
          onClick={() => change('page', String(data.page - 1))}
        >
          Trang trước
        </Button>
        <Button
          disabled={data.page * data.pageSize >= data.total}
          onClick={() => change('page', String(data.page + 1))}
        >
          Trang sau
        </Button>
      </div>
    </nav>
  );
  return (
    <section className={styles.workspace} aria-label="Báo cáo hoạt động">
      {!navigationInSidebar && <h2>Tổng quan hoạt động</h2>}
      {admin && !navigationInSidebar && (
        <nav className={styles.tabs} aria-label="Loại báo cáo">
          {[
            ['team', 'Đội ngũ'],
            ['mine', 'Việc quản trị của tôi'],
            ['learners', 'Học viên'],
          ].map(([value, label]) => (
            <Button
              key={value}
              aria-pressed={mode === value}
              onClick={() => change('report', value)}
            >
              {label}
            </Button>
          ))}
        </nav>
      )}
      {person && (
        <Button onClick={() => change('person', '')}>← Về bảng nhân sự</Button>
      )}
      <section className={styles.panel} aria-label="Bộ lọc báo cáo">
        <div className={styles.sectionHead}>
          <div>
            <h2>Bộ lọc báo cáo</h2>
            <p>
              {mode === 'learners'
                ? 'Theo dõi hoạt động học hiện tại ở cả Study và Practice.'
                : 'Chọn tháng, vai trò và không gian cần đối chiếu.'}
            </p>
          </div>
          <Button
            loading={!data && !error}
            onClick={() => setAttempt((value) => value + 1)}
          >
            Tải lại báo cáo
          </Button>
        </div>
        <div className={styles.filters}>
          {mode !== 'learners' ? (
            <>
              <label>
                Tháng báo cáo · giờ Việt Nam
                <Input
                  type="month"
                  value={month}
                  min="2000-01"
                  max="2100-12"
                  onChange={(event) => change('month', event.target.value)}
                />
              </label>
              {mode === 'team' && (
                <label>
                  Vai trò
                  <Select
                    value={selectedRole}
                    onChange={(event) =>
                      change('reportRole', event.target.value)
                    }
                  >
                    {Object.entries(roleLabels).map(([id, label]) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                  </Select>
                </label>
              )}
              <label>
                Không gian
                <Select
                  value={space}
                  onChange={(event) => change('space', event.target.value)}
                >
                  <option value="">Study và Practice</option>
                  <option value="study">Study</option>
                  <option value="practice">Practice</option>
                </Select>
              </label>
            </>
          ) : (
            <label>
              Không hoạt động từ
              <Select
                value={days}
                onChange={(event) => change('days', event.target.value)}
              >
                {[
                  ['0', 'Tất cả'],
                  ['7', '7 ngày'],
                  ['14', '14 ngày'],
                  ['30', '30 ngày'],
                  ['60', '60 ngày'],
                  ['90', '90 ngày'],
                ].map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </label>
          )}
        </div>
        {mode === 'learners' ? (
          <>
            {searchForm}
            <p className={styles.note}>
              Tìm kiếm áp dụng cho tổng số và danh sách học viên. Ngưỡng ngày
              chỉ lọc danh sách; các nhóm 7/14/30 ngày có thể trùng nhau.
            </p>
          </>
        ) : (
          <p className={styles.note}>
            <strong>
              Tháng {month} · {roleLabels[selectedRole]} ·{' '}
              {space === 'study'
                ? 'Study'
                : space === 'practice'
                  ? 'Practice'
                  : 'Study và Practice'}
            </strong>
            {' · Mốc tháng tính theo giờ Việt Nam.'}
            {space &&
              ' Thay đổi vai trò toàn hệ thống không nằm trong số liệu khi lọc Study/Practice.'}
          </p>
        )}
      </section>
      {data &&
        (data.kind === 'learners' ? (
          <LearnerSummary data={data} />
        ) : (
          <>
            <div className={styles.context}>
              <div>
                <p className={styles.eyebrow}>
                  {data.kind === 'team'
                    ? 'Phạm vi đội ngũ'
                    : mode === 'mine'
                      ? 'Báo cáo cá nhân'
                      : 'Chi tiết nhân sự'}
                </p>
                <h2>
                  {data.kind === 'person'
                    ? `${data.person.name ?? 'Chưa có tên'} · ${roleLabels[selectedRole]}`
                    : `Toàn đội ngũ · ${roleLabels[selectedRole]}`}
                </h2>
              </div>
              <p className={styles.timestamp}>
                Dữ liệu tại{' '}
                <time dateTime={data.asOf}>{reportTime(data.asOf)}</time>
              </p>
            </div>
            {data.kind === 'person' && !data.person.activeRole && (
              <p className={styles.notice}>
                Tài khoản chưa có quyền hiện hành của vai trò này. Báo cáo giữ
                nguyên kết quả đã ghi nhận trước đây.
              </p>
            )}
            {!history && (
              <ReportSummary
                summary={data.summary}
                load={data.load}
                role={selectedRole}
                asOf={data.asOf}
                month={month}
              />
            )}
          </>
        ))}
      <section className={styles.panel} aria-label="Dữ liệu chi tiết">
        <div className={styles.sectionHead}>
          <div>
            <h2>
              {mode === 'learners'
                ? 'Danh sách học viên'
                : mode === 'mine' || person
                  ? 'Chi tiết hoạt động trong tháng'
                  : 'Nhân sự và kết quả trong tháng'}
            </h2>
            <p>
              {mode === 'learners'
                ? 'Danh sách theo ngưỡng ngày và tìm kiếm đã chọn.'
                : mode === 'mine' || person
                  ? 'Bộ lọc hoạt động chỉ đổi bảng chi tiết; tổng kết tháng và công việc hiện tại giữ nguyên phạm vi.'
                  : 'Tìm kiếm chỉ lọc bảng nhân sự; tổng số liệu phía trên vẫn là toàn đội ngũ theo vai trò và không gian đã chọn.'}
            </p>
          </div>
        </div>
        <div className={styles.detailTools}>
          {mode === 'mine' || person
            ? activityFilter
            : mode === 'team'
              ? searchForm
              : null}
        </div>
        {error ? (
          <div role="alert" className={styles.errorState}>
            <h3>Chưa tải được báo cáo</h3>
            <p>{error} Bạn có thể sửa bộ lọc hoặc tải lại.</p>
          </div>
        ) : !data ? (
          <div role="status" className={styles.emptyState}>
            Đang tải báo cáo…
          </div>
        ) : (
          <>
            {data.kind === 'learners' ? (
              <LearnerTable data={data} />
            ) : data.kind === 'person' ? (
              <EventTable data={data} admin={admin} />
            ) : (
              <TeamTable
                data={data}
                role={selectedRole}
                onPerson={(id) => change('person', id)}
              />
            )}
            {pagination}
          </>
        )}
      </section>
      {!navigationInSidebar && (
        <p>
          <Link to={'/studio/' + role}>
            {admin ? 'Mở khu vực vận hành' : 'Mở khu vực xử lý công việc'} →
          </Link>
        </p>
      )}
    </section>
  );
}
