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
  StaffActivityTable,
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
    admin && params.get('report') === 'activity'
      ? 'activity'
      : admin && params.get('report') === 'learners'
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
  const isActivity = mode === 'activity';
  const activityRole = params.get('reportRole') ?? '';
  const actorId = isActivity ? (params.get('actorId') ?? '') : '';
  const [year, monthNumber] = month.split('-').map(Number);
  const from = params.get('from') ?? month + '-01';
  const to = params.get('to') ?? month + '-' + new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const action = params.get('action') ?? (!isActivity && selectedRole === 'teacher' ? 'graded' : '');
  const query = new URLSearchParams({
    role: isActivity ? activityRole : selectedRole,
    month,
    space,
    page,
    q: search,
    days,
    action,
    ...(isActivity ? { from, to, actorId } : {}),
  }).toString();
  const [attempt, setAttempt] = useState(0);
  const key = [mode, person, query, attempt].join('|');
  const [response, setResponse] = useState<{
    key: string;
    result: ReportResult | string;
  } | null>(null);
  useEffect(() => {
    let active = true;
    setResponse(null);
    reportsApi
      .load(mode, query, person)
      .then((data) => {
        if (active) setResponse({ key, result: data });
      })
      .catch((error) => {
        if (active)
          setResponse({
            key,
            result:
              error instanceof Error ? error.message : 'Chưa tải được báo cáo.',
          });
      });
    return () => {
      active = false;
    };
  }, [mode, query, person, key]);
  const result = response?.key === key ? response.result : null;
  const data = typeof result === 'string' ? null : result;
  const error = typeof result === 'string' ? result : '';
  function change(field: string, value: string) {
    const next = new URLSearchParams(params);
    next.set('view', 'overview');
    if (field !== 'page') next.delete('page');
    if (field === 'report' || (field === 'reportRole' && !isActivity)) {
      next.delete('person');
      next.delete('action');
      next.delete('q');
      next.delete('actorId');
      next.delete('from');
      next.delete('to');
    }
    if (value || field === 'action') next.set(field, value);
    else next.delete(field);
    setParams(next);
  }
  const actions =
    isActivity
      ? Object.keys(actionLabels)
      : selectedRole === 'teacher'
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
        {data.kind === 'person' || data.kind === 'activity'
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
            ['activity', 'Nhật ký hoạt động'],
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
          </div>
          <Button
            loading={!data && !error}
            onClick={() => setAttempt((value) => value + 1)}
          >
            Tải lại báo cáo
          </Button>
        </div>
        <div className={styles.filters}>
          {isActivity ? (
            <>
              <label>
                Từ ngày · giờ Việt Nam
                <Input type="date" value={from} onChange={(event) => change('from', event.target.value)} />
              </label>
              <label>
                Đến ngày
                <Input type="date" value={to} onChange={(event) => change('to', event.target.value)} />
              </label>
              <label>
                Vai trò nghiệp vụ
                <Select value={activityRole} onChange={(event) => change('reportRole', event.target.value)}>
                  <option value="">Tất cả vai trò</option>
                  {Object.entries(roleLabels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                </Select>
              </label>
              {activityFilter}
            </>
          ) : mode !== 'learners' ? (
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
        {(mode === 'learners' || isActivity) && searchForm}
        {actorId && <Button onClick={() => change('actorId', '')}>Bỏ lọc tài khoản đã chọn</Button>}
        {space && mode !== 'learners' && !isActivity && (
          <p className={styles.note}>Không gồm thay đổi vai trò toàn hệ thống.</p>
        )}
      </section>
      {data && data.kind !== 'activity' &&
        (data.kind === 'learners' ? (
          <LearnerSummary data={data} />
        ) : (
          <>
            <div className={styles.context}>
              <div>
                {data.kind === 'person' && (
                  <p className={styles.eyebrow}>
                    {mode === 'mine' ? 'Báo cáo cá nhân' : 'Chi tiết nhân sự'}
                  </p>
                )}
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
        <h2 className={styles.detailTitle}>
          {isActivity
            ? 'Nhật ký hoạt động nhân sự'
            : mode === 'learners'
            ? 'Danh sách học viên'
            : mode === 'mine' || person
              ? 'Chi tiết hoạt động trong tháng'
              : 'Nhân sự và kết quả trong tháng'}
        </h2>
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
            {data.kind === 'activity' ? (
              <StaffActivityTable data={data} onPerson={(id) => change('actorId', id)} />
            ) : data.kind === 'learners' ? (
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
