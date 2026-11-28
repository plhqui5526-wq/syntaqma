import {
  render,
  screen,
  waitFor,
  fireEvent,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import { ReportsWorkspace } from './ReportsWorkspace';
import { reportsApi } from './api';
import type {
  ReportRole,
  PersonalReport,
  TeamReport,
  LearnerReport,
  Summary,
} from './api';
const summary: Summary = {
  actions: 1,
  graded: 1,
  submitted: 0,
  approved: 0,
  revision: 0,
  published: 0,
  assignments: 0,
  reassignments: 0,
  extensions: 0,
  roleChanges: 0,
  completed: 1,
  late: 0,
  onTime: 1,
  unknownDeadline: 0,
  handlingHours: 2,
  waitingHours: 6,
};
const load = {
  waiting: 0,
  open: 2,
  overdue: 1,
  awaitingPublication: 0,
  needsAttention: 0,
  longestWaitHours: 6,
};
const person: PersonalReport = {
  asOf: '2026-11-04T02:00:00Z',
  total: 1,
  page: 1,
  pageSize: 20,
  person: { id: 'teacher-1', name: 'Giáo viên An', activeRole: true },
  summary,
  load,
  events: [
    {
      eventId: 'event-one',
      jobId: 'job-one',
      type: 'writing',
      action: 'graded',
      at: '2026-11-03T01:00:00Z',
      title: 'My introduction',
      space: 'study',
      course: 'Writing 1',
      unitNumber: 1,
      attempt: 1,
      subject: 'Học viên Linh',
      assignedAt: '2026-11-02T23:00:00Z',
      dueAt: '2026-11-03T02:00:00Z',
      late: false,
      handlingHours: 2,
      waitingHours: 6,
    },
  ],
};
const team: TeamReport = {
  asOf: person.asOf,
  total: 1,
  page: 1,
  pageSize: 20,
  summary,
  load,
  people: [
    {
      ...person.person,
      ...summary,
      email: 'teacher@example.test',
      open: 2,
      overdue: 1,
      ai: { requested: 3, charged: 3, succeeded: 2, failed: 1, cancelled: 0, processing: 0 },
    },
  ],
};
const learners: LearnerReport = {
  asOf: person.asOf,
  total: 1,
  page: 1,
  pageSize: 20,
  days: 30,
  summary: {
    total: 1,
    unrecorded: 1,
    inactive7: 1,
    inactive14: 1,
    inactive30: 1,
  },
  learners: [
    {
      id: 'learner',
      name: 'Học viên cần theo dõi',
      email: 'learner@example.test',
      registeredAt: '2026-09-25T00:00:00Z',
      lastLearningAt: null,
      studyAt: null,
      practiceAt: null,
      lastLoginAt: '2026-11-04T01:00:00Z',
      inactiveDays: 40,
      waitingWriting: 2,
      completedLessons: 4,
    },
  ],
};
afterEach(() => vi.restoreAllMocks());
function open(role: ReportRole, path?: string, sidebar = false) {
  const router = createMemoryRouter(
    [
      {
        path: '/studio/:role',
        element: <ReportsWorkspace role={role} navigationInSidebar={sidebar} />,
      },
    ],
    {
      initialEntries: [
        path ?? '/studio/' + role + '?view=overview&month=2026-11',
      ],
    },
  );
  render(<RouterProvider router={router} />);
  return router;
}
it('shows AI usage in the team report and filters the staff journal by account, role, event and date', async () => {
  const api = vi.spyOn(reportsApi, 'load').mockImplementation(async (mode) =>
    mode === 'activity' ? {
      kind: 'activity', asOf: person.asOf, total: 25, page: 1, pageSize: 20,
      events: [{
        actor: 'Giáo viên An', actorId: 'teacher-1', role: 'teacher', action: 'ai',
        type: 'writing', eventId: 'recorded-run', status: 'failed', at: '2026-11-03T01:02:39Z',
      }],
    } : { kind: 'team', ...team },
  );
  open('admin');
  expect(await screen.findByText('3 yêu cầu · 3 tính hạn mức')).toBeInTheDocument();
  expect(screen.getByText('2 thành công · 1 thất bại')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Nhật ký hoạt động' }));
  await screen.findByRole('region', { name: 'Bảng nhật ký hoạt động' });
  expect(screen.getByText(/08:02:39/)).toBeInTheDocument();
  expect(screen.getByText('Thất bại')).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Từ ngày · giờ Việt Nam'), { target: { value: '2026-11-03' } });
  fireEvent.change(screen.getByLabelText('Vai trò nghiệp vụ'), { target: { value: 'teacher' } });
  fireEvent.change(screen.getByLabelText('Hoạt động'), { target: { value: 'ai' } });
  fireEvent.click(await screen.findByRole('button', { name: 'Giáo viên An' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Trang sau' }));
  const query = new URLSearchParams(api.mock.calls.at(-1)?.[1]);
  expect(Object.fromEntries(query)).toMatchObject({
    from: '2026-11-03', to: '2026-11-30', role: 'teacher', action: 'ai', actorId: 'teacher-1', page: '2',
  });
});
it('lets an administrator switch the role and open a person while keeping the month', async () => {
  const request = vi
    .spyOn(reportsApi, 'load')
    .mockImplementation(async (mode, _query, id) =>
      mode === 'team' && !id
        ? { kind: 'team', ...team }
        : { kind: 'person', ...person },
    );
  open('admin');
  const user = userEvent.setup();
  await user.click(await screen.findByRole('button', { name: 'Xem báo cáo' }));
  expect(
    await screen.findByRole('heading', { name: 'Giáo viên An · Giáo viên' }),
  ).toBeInTheDocument();
  expect(request.mock.calls.at(-1)?.[2]).toBe('teacher-1');
  expect(new URLSearchParams(request.mock.calls.at(-1)?.[1]).get('month')).toBe(
    '2026-11',
  );
  await user.click(screen.getByRole('button', { name: '← Về bảng nhân sự' }));
  await screen.findByRole('button', { name: 'Xem báo cáo' });
  await user.selectOptions(screen.getByLabelText('Vai trò'), 'editor');
  await waitFor(() =>
    expect(
      new URLSearchParams(request.mock.calls.at(-1)?.[1]).get('role'),
    ).toBe('editor'),
  );
  expect(screen.getByLabelText('Tháng báo cáo · giờ Việt Nam')).toHaveValue(
    '2026-11',
  );
});
it('keeps a teacher on their own report, supports all activities, and hides stale data on a failed reload', async () => {
  const request = vi
    .spyOn(reportsApi, 'load')
    .mockResolvedValue({ kind: 'person', ...person });
  open('teacher');
  const user = userEvent.setup();
  expect(await screen.findByText('My introduction')).toBeInTheDocument();
  expect(request.mock.calls[0][0]).toBe('mine');
  expect(request.mock.calls[0][2]).toBe('');
  expect(new URLSearchParams(request.mock.calls[0][1]).get('action')).toBe(
    'graded',
  );
  expect(
    screen.queryByRole('button', { name: 'Đội ngũ' }),
  ).not.toBeInTheDocument();
  await user.selectOptions(screen.getByLabelText('Hoạt động'), '');
  await waitFor(() =>
    expect(
      new URLSearchParams(request.mock.calls.at(-1)?.[1]).get('action'),
    ).toBe(''),
  );
  request.mockRejectedValueOnce(new Error('Không kết nối được báo cáo.'));
  await user.click(screen.getByRole('button', { name: 'Tải lại báo cáo' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Không kết nối được báo cáo.',
  );
  expect(screen.queryByText('My introduction')).not.toBeInTheDocument();
  expect(screen.getByLabelText('Tháng báo cáo · giờ Việt Nam')).toHaveValue(
    '2026-11',
  );
});
it('separates present learner inactivity from monthly reports and preserves the threshold in the request', async () => {
  const request = vi
    .spyOn(reportsApi, 'load')
    .mockImplementation(async (mode) =>
      mode === 'learners'
        ? { kind: 'learners', ...learners }
        : { kind: 'team', ...team },
    );
  open('admin');
  const user = userEvent.setup();
  await screen.findByRole('button', { name: 'Xem báo cáo' });
  await user.click(screen.getByRole('button', { name: 'Học viên' }));
  expect(await screen.findByText('Học viên cần theo dõi')).toBeInTheDocument();
  expect(
    screen.queryByLabelText('Tháng báo cáo · giờ Việt Nam'),
  ).not.toBeInTheDocument();
  await user.selectOptions(screen.getByLabelText('Không hoạt động từ'), '30');
  await waitFor(() =>
    expect(
      new URLSearchParams(request.mock.calls.at(-1)?.[1]).get('days'),
    ).toBe('30'),
  );
  expect(await screen.findByText('40 ngày')).toBeInTheDocument();
  expect(
    screen.getByText('Từ khi tạo tài khoản, chưa ghi nhận học'),
  ).toBeInTheDocument();
  expect(screen.getByText('2 bài viết chờ phản hồi')).toBeInTheDocument();
});
it('does not render results from a previous month while loading a new month', async () => {
  let resolveLater: (
    value: { kind: 'person' } & PersonalReport,
  ) => void = () => {};
  const delayed = new Promise<{ kind: 'person' } & PersonalReport>(
    (resolve) => {
      resolveLater = resolve;
    },
  );
  const request = vi
    .spyOn(reportsApi, 'load')
    .mockResolvedValueOnce({ kind: 'person', ...person })
    .mockReturnValueOnce(delayed);
  open('teacher');
  await screen.findByText('My introduction');
  fireEvent.change(screen.getByLabelText('Tháng báo cáo · giờ Việt Nam'), {
    target: { value: '2026-10' },
  });
  await waitFor(() => expect(request).toHaveBeenCalledTimes(2));
  expect(screen.queryByText('My introduction')).not.toBeInTheDocument();
  resolveLater({ kind: 'person', ...person, total: 0, events: [] });
  expect(
    await screen.findByText(
      'Chưa có hoạt động',
    ),
  ).toBeInTheDocument();
});

it('clears an earlier filter error when returning to that month successfully', async () => {
  const request = vi
    .spyOn(reportsApi, 'load')
    .mockRejectedValueOnce(new Error('Thử lại tháng này'))
    .mockResolvedValue({ kind: 'person', ...person });
  open('teacher');
  await screen.findByRole('alert');
  fireEvent.change(screen.getByLabelText('Tháng báo cáo · giờ Việt Nam'), {
    target: { value: '2026-10' },
  });
  await screen.findByText('My introduction');
  fireEvent.change(screen.getByLabelText('Tháng báo cáo · giờ Việt Nam'), {
    target: { value: '2026-11' },
  });
  await waitFor(() => expect(request).toHaveBeenCalledTimes(3));
  await screen.findByText('My introduction');
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

it('keeps detail filters mounted during loading and errors without showing stale results', async () => {
  let rejectLater: (error: Error) => void = () => {};
  const pending = new Promise<never>((_resolve, reject) => {
    rejectLater = reject;
  });
  const request = vi
    .spyOn(reportsApi, 'load')
    .mockResolvedValueOnce({ kind: 'person', ...person })
    .mockReturnValueOnce(pending)
    .mockResolvedValue({ kind: 'person', ...person, events: [], total: 0 });
  open('teacher');
  await screen.findByText('My introduction');
  const filter = screen.getByLabelText('Hoạt động');
  filter.focus();
  fireEvent.change(filter, { target: { value: 'submitted' } });
  await waitFor(() => expect(request).toHaveBeenCalledTimes(2));
  expect(screen.getByLabelText('Hoạt động')).toBe(filter);
  expect(filter).toHaveFocus();
  expect(screen.queryByText('My introduction')).not.toBeInTheDocument();
  rejectLater(new Error('Detail offline'));
  await screen.findByRole('alert');
  expect(screen.getByLabelText('Hoạt động')).toBe(filter);
  await userEvent.setup().selectOptions(filter, 'graded');
  await screen.findByText(
    'Chưa có hoạt động',
  );
  const monthly = screen.getByRole('region', {
    name: 'Kết quả trong tháng đã chọn',
  });
  expect(
    within(monthly).getByText('Bài viết đã chấm').nextElementSibling,
  ).toHaveTextContent('1');
});
it('paginates using server totals while retaining month, space and activity filters', async () => {
  const request = vi
    .spyOn(reportsApi, 'load')
    .mockImplementation(async (_mode, query) => ({
      kind: 'person',
      ...person,
      total: 41,
      page: Number(new URLSearchParams(query).get('page')),
    }));
  const router = open(
    'teacher',
    '/studio/teacher?view=overview&month=2026-10&space=practice&action=submitted&page=1',
  );
  await screen.findByText('My introduction');
  const user = userEvent.setup();
  await user.click(screen.getByRole('button', { name: 'Trang sau' }));
  await waitFor(() =>
    expect(
      screen.getByRole('navigation', { name: 'Trang báo cáo' }),
    ).toHaveTextContent('Trang 2 / 3'),
  );
  expect(new URLSearchParams(router.state.location.search).get('space')).toBe(
    'practice',
  );
  const query = new URLSearchParams(request.mock.calls.at(-1)?.[1]);
  expect(query.get('month')).toBe('2026-10');
  expect(query.get('action')).toBe('submitted');
  await user.click(screen.getByRole('button', { name: 'Trang sau' }));
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Trang sau' })).toBeDisabled(),
  );
  expect(
    screen.getByRole('navigation', { name: 'Trang báo cáo' }),
  ).toHaveTextContent('41 hoạt động');
});
it('opens sidebar history with detail filters and timestamps but no monthly or current KPI panel', async () => {
  vi.spyOn(reportsApi, 'load').mockResolvedValue({ kind: 'person', ...person });
  open(
    'teacher',
    '/studio/teacher?view=overview&section=history&month=2026-10&space=practice',
    true,
  );
  await screen.findByText('My introduction');
  expect(
    screen.queryByRole('region', { name: 'Kết quả trong tháng đã chọn' }),
  ).not.toBeInTheDocument();
  expect(
    screen.queryByRole('region', { name: 'Công việc hiện tại' }),
  ).not.toBeInTheDocument();
  expect(
    screen.getByRole('region', { name: 'Bảng chi tiết hoạt động' }),
  ).toHaveAttribute('tabindex', '0');
  expect(screen.getByText('Dữ liệu tại').querySelector('time')).toHaveAttribute(
    'datetime',
    person.asOf,
  );
  expect(screen.getByLabelText('Tháng báo cáo · giờ Việt Nam')).toHaveValue(
    '2026-10',
  );
});
it('distinguishes learner search totals from the threshold-filtered list total', async () => {
  const request = vi
    .spyOn(reportsApi, 'load')
    .mockResolvedValue({
      kind: 'learners',
      ...learners,
      total: 17,
      summary: { ...learners.summary, total: 45 },
    });
  open(
    'admin',
    '/studio/admin?view=overview&report=learners&days=30&q=Linh',
    true,
  );
  await screen.findByText('Học viên cần theo dõi');
  expect(
    screen.getByRole('region', { name: 'Theo dõi học viên hiện tại' }),
  ).toHaveTextContent('45 Học viên phù hợp tìm kiếm');
  expect(
    screen.getByRole('navigation', { name: 'Trang báo cáo' }),
  ).toHaveTextContent('17 học viên');
  const query = new URLSearchParams(request.mock.calls[0][1]);
  expect(query.get('q')).toBe('Linh');
  expect(query.get('days')).toBe('30');
  expect(
    screen.queryByLabelText('Tháng báo cáo · giờ Việt Nam'),
  ).not.toBeInTheDocument();
});
