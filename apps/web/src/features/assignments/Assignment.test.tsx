import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { AssignmentDetail } from './AssignmentDetail';
import { AssignmentWorkspace } from './AssignmentWorkspace';
import { assignmentApi } from './api';
import type { JobDetail } from './api';
import { ApiError } from '../../shared/api/request';

const detail: JobDetail = {
  job: {
    id: 'job-one',
    type: 'writing',
    title: 'My introduction',
    space: 'study',
    course: 'Writing 1',
    unitNumber: 1,
    attempt: 1,
    senderId: 'learner',
    sender: 'Linh',
    submittedAt: '2026-11-04T00:00:00Z',
    ownerId: null,
    owner: null,
    assignedAt: null,
    dueAt: null,
    status: 'waiting',
    completedAt: null,
    publishedAt: null,
    revision: 0,
    legacy: false,
    overdue: false,
    needsAttention: false,
  },
  events: [],
};
beforeEach(() => {
  vi.spyOn(assignmentApi, 'detail').mockResolvedValue(structuredClone(detail));
  vi.spyOn(assignmentApi, 'candidates').mockResolvedValue({
    people: [
      {
        id: 'teacher',
        name: 'Giáo viên An',
        email: 'teacher@example.test',
        remaining: 2,
        overdue: 1,
      },
    ],
  });
});
afterEach(() => vi.restoreAllMocks());
it('reloads the queue when returning from a work detail, including an item that has left the filter', async () => {
  const list = vi
    .spyOn(assignmentApi, 'list')
    .mockResolvedValueOnce({
      jobs: [detail.job],
      total: 1,
      page: 1,
      pageSize: 20,
    })
    .mockResolvedValue({ jobs: [], total: 0, page: 1, pageSize: 20 });
  const router = createMemoryRouter(
    [{ path: '/jobs', element: <AssignmentWorkspace /> }],
    { initialEntries: ['/jobs?manage=jobs'] },
  );
  render(<RouterProvider router={router} />);
  const user = userEvent.setup();
  await user.click(
    await screen.findByRole('button', { name: 'Xem / phân công' }),
  );
  await screen.findByRole('heading', { name: 'My introduction' });
  await user.click(
    screen.getByRole('link', { name: '← Về danh sách công việc' }),
  );
  await waitFor(() => expect(list).toHaveBeenCalledTimes(2));
  await waitFor(() =>
    expect(
      screen.queryByRole('button', { name: 'Xem / phân công' }),
    ).not.toBeInTheDocument(),
  );
});
it('restores the search input and results together when going back', async () => {
  const list = vi.spyOn(assignmentApi, 'list').mockResolvedValue({
    jobs: [], total: 0, page: 1, pageSize: 20,
  });
  const router = createMemoryRouter(
    [{ path: '/jobs', element: <AssignmentWorkspace /> }],
    { initialEntries: ['/jobs?q=first'] },
  );
  render(<RouterProvider router={router} />);
  const user = userEvent.setup();
  const search = screen.getByRole('textbox', { name: /Mã việc/ });
  expect(search).toHaveValue('first');
  await user.clear(search);
  await user.type(search, 'second');
  await user.click(screen.getByRole('button', { name: 'Tìm công việc' }));
  await waitFor(() => expect(list).toHaveBeenLastCalledWith(expect.stringContaining('q=second')));

  await act(async () => { await router.navigate(-1); });
  expect(screen.getByRole('textbox', { name: /Mã việc/ })).toHaveValue('first');
  await waitFor(() => expect(list).toHaveBeenLastCalledWith(expect.stringContaining('q=first')));
});
function open() {
  const router = createMemoryRouter(
    [
      { path: '/jobs', element: <AssignmentDetail id="job-one" /> },
      { path: '/other', element: <h1>Trang khác</h1> },
    ],
    { initialEntries: ['/jobs?manage=jobs&job=job-one'] },
  );
  render(<RouterProvider router={router} />);
  return router;
}
async function fill() {
  const user = userEvent.setup();
  await screen.findByRole('option', { name: /Giáo viên An/ });
  await user.selectOptions(
    await screen.findByLabelText('Người phụ trách'),
    'teacher',
  );
  const due = screen.getByLabelText('Hạn xử lý · giờ Việt Nam');
  fireEvent.change(due, { target: { value: '2040-11-05T10:00' } });
  await user.type(
    screen.getByLabelText('Lý do / ghi chú phân công'),
    'Giao theo tải công việc',
  );
  return user;
}
it('confirms the selected assignee and converts Vietnam time before sending one request', async () => {
  const change = vi.spyOn(assignmentApi, 'change').mockResolvedValue({
    ...detail,
    job: {
      ...detail.job,
      status: 'assigned',
      ownerId: 'teacher',
      owner: 'Giáo viên An',
      revision: 1,
      dueAt: '2040-11-05T03:00:00.000Z',
      assignedAt: '2026-11-04T01:00:00Z',
    },
  });
  open();
  const user = await fill();
  await user.click(screen.getByRole('button', { name: 'Kiểm tra phân công' }));
  const dialog = await screen.findByRole('dialog');
  expect(dialog).toHaveTextContent('Giáo viên An');
  expect(change).not.toHaveBeenCalled();
  await user.click(
    within(dialog).getByRole('button', { name: 'Xác nhận phân công' }),
  );
  await waitFor(() => expect(change).toHaveBeenCalledTimes(1));
  expect(change.mock.calls[0][1]).toMatchObject({
    action: 'assign',
    assigneeId: 'teacher',
    dueAt: '2040-11-05T03:00:00.000Z',
    revision: 0,
  });
  expect(await screen.findByRole('status')).toHaveTextContent(
    'Đã cập nhật phân công',
  );
});
it('keeps the administrator input after a stale revision and blocks leaving it accidentally', async () => {
  vi.spyOn(assignmentApi, 'change').mockRejectedValue(
    new ApiError('Công việc vừa thay đổi.', 409),
  );
  const router = open();
  const user = await fill();
  await user.click(screen.getByRole('button', { name: 'Kiểm tra phân công' }));
  await user.click(
    await screen.findByRole('button', { name: 'Xác nhận phân công' }),
  );
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Công việc vừa thay đổi.',
  );
  expect(screen.getByLabelText('Lý do / ghi chú phân công')).toHaveValue(
    'Giao theo tải công việc',
  );
  void router.navigate('/other');
  expect(await screen.findByRole('dialog')).toHaveTextContent(
    'Rời phần phân công',
  );
  await user.click(screen.getByRole('button', { name: 'Ở lại' }));
  expect(screen.getByLabelText('Người phụ trách')).toHaveValue('teacher');
});
