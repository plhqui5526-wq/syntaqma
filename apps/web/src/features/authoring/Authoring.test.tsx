import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { AccountContext } from '../account/AccountContext';
import { AuthoringWorkspace } from './AuthoringWorkspace';
import { StaffPage } from '../staff/StaffPage';
import { staffAreas } from '../staff/areas';
import { feedbackApi } from '../feedback/api';
import { authoringApi } from './api';
import type { DraftDetail } from './api';
const state: DraftDetail = {
  id: 'draft',
  revision: 1,
  status: 'BanNhap',
  unitId: 'unit',
  target: { course: 'Writing 1', number: 1, title: 'Introduction' },
  data: {
    title: 'Sentence practice',
    description: 'Extra practice',
    objective: 'Use be.',
    minutes: 10,
    activities: [
      {
        id: 'read',
        kind: 'reading',
        title: 'Theory',
        prompt: 'Read.',
        paragraphs: ['Use am with I.'],
        options: [],
        groups: [],
        accepted: [],
        references: [1],
      },
    ],
  },
  centralText: {
    title: 'Meet Bao',
    sentences: [{ number: 1, text: 'I am Bao.' }],
  },
  issues: [],
  history: [],
};
const account = {
  session: {
    status: 'authenticated' as const,
    user: {
      id: 'teacher',
      displayName: 'Teacher',
      email: 'teacher@example.test',
      roles: ['GiaoVien'],
      permissions: ['BIEN_SOAN_NOI_DUNG'],
    },
  },
  loading: false,
  error: '',
  refresh: vi.fn(),
  acceptSession: vi.fn(),
};
beforeEach(() => {
  sessionStorage.clear();
  vi.spyOn(authoringApi, 'list').mockResolvedValue({
    drafts: [
      {
        id: 'draft',
        title: 'Sentence practice',
        status: 'BanNhap',
        updatedAt: '2026-11-03T00:00:00.000Z',
      },
    ],
  });
  vi.spyOn(authoringApi, 'contexts').mockResolvedValue({
    units: [
      { id: 'unit', title: 'Introduction', course: 'Writing 1', number: 1 },
    ],
  });
  vi.spyOn(authoringApi, 'publishedLessons').mockResolvedValue({ lessons: [] });
  vi.spyOn(authoringApi, 'get').mockResolvedValue(structuredClone(state));
});
afterEach(() => vi.restoreAllMocks());
it('opens a published lesson in the same draft editor and shows its source version', async () => {
  const source = { lessonId: 'source-a', title: 'Published lesson', number: '1.1', version: 'edition-1' };
  vi.mocked(authoringApi.publishedLessons).mockResolvedValue({ lessons: [{ ...source, id: source.lessonId }] });
  const create = vi.spyOn(authoringApi, 'create').mockResolvedValue({ ...state, source });
  const router = createMemoryRouter([{ path: '/', element: <AuthoringWorkspace /> }]);
  render(<AccountContext.Provider value={account}><RouterProvider router={router} /></AccountContext.Provider>);
  await screen.findByRole('option', { name: /Writing 1 · Unit 1/ });
  fireEvent.change(screen.getByLabelText('Unit đích'), { target: { value: 'unit' } });
  await screen.findByRole('option', { name: '1.1 · Published lesson' });
  fireEvent.change(screen.getByLabelText('Bài học đã xuất bản'), { target: { value: source.lessonId } });
  fireEvent.click(screen.getByRole('button', { name: 'Mở bản nháp chỉnh sửa' }));
  expect(await screen.findByText(/Phiên bản khóa học edition-1/)).toBeVisible();
  expect(screen.getByLabelText('Mục tiêu bài học')).toHaveValue('Use be.');
  expect(create).toHaveBeenCalledWith('unit', expect.any(String), source.lessonId);
});
it('preserves an unused review note when publishing an already approved lesson', async () => {
  const history = {
    id: 'send',
    attempt: 1,
    decision: 'PheDuyet',
    note: 'Actual decision',
    publishedAt: null,
    lessonId: null,
    submittedAt: '2026-11-03T00:00:00.000Z',
    data: state.data,
  };
  const approved = { ...state, status: 'DaPheDuyet', history: [history] };
  sessionStorage.setItem(
    'syntaqma:authoring:teacher:draft:review:note:send',
    'Private note not sent',
  );
  vi.mocked(authoringApi.get).mockResolvedValue(approved);
  vi.spyOn(authoringApi, 'publish').mockResolvedValue({
    ...approved,
    history: [
      {
        ...history,
        publishedAt: '2026-11-03T01:00:00.000Z',
        lessonId: 'published',
      },
    ],
  });
  await open(true);
  fireEvent.click(
    screen.getByRole('button', { name: 'Xuất bản lên lộ trình' }),
  );
  fireEvent.click(screen.getByRole('button', { name: 'Xác nhận thao tác' }));
  await screen.findByText('Đã xuất bản vào phiên bản khóa học mới.');
  expect(
    sessionStorage.getItem('syntaqma:authoring:teacher:draft:review:note:send'),
  ).toBe('Private note not sent');
  fireEvent.click(screen.getByText('Ghi chú chưa gửi của lần duyệt này'));
  expect(screen.getByLabelText('Ghi chú chưa gửi')).toHaveValue(
    'Private note not sent',
  );
});
it('keeps the editor mounted through a session refresh and its failure', async () => {
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: (
          <StaffPage area={staffAreas.find((a) => a.id === 'teacher')} />
        ),
      },
    ],
    { initialEntries: ['/?work=lessons'] },
  );
  const view = render(
    <AccountContext.Provider value={account}>
      <RouterProvider router={router} />
    </AccountContext.Provider>,
  );
  fireEvent.click(
    await screen.findByRole('button', { name: 'Mở Sentence practice' }),
  );
  const input = await screen.findByLabelText('Mục tiêu bài học');
  fireEvent.change(input, {
    target: { value: 'Keep through session refresh' },
  });
  view.rerender(
    <AccountContext.Provider value={{ ...account, loading: true }}>
      <RouterProvider router={router} />
    </AccountContext.Provider>,
  );
  expect(screen.getByLabelText('Mục tiêu bài học')).toBe(input);
  expect(input).toHaveValue('Keep through session refresh');
  view.rerender(
    <AccountContext.Provider
      value={{ ...account, error: 'Session check failed' }}
    >
      <RouterProvider router={router} />
    </AccountContext.Provider>,
  );
  expect(screen.getByLabelText('Mục tiêu bài học')).toHaveValue(
    'Keep through session refresh',
  );
  expect(screen.getByRole('alert')).toHaveTextContent('Session check failed');
});
it('protects a draft when switching from authoring to feedback work', async () => {
  vi.spyOn(feedbackApi, 'list').mockResolvedValue({ submissions: [] });
  const both = {
    ...account,
    session: {
      ...account.session,
      user: {
        ...account.session.user,
        permissions: [
          'BIEN_SOAN_NOI_DUNG',
          'DANH_GIA_BAI_VIET',
          'KIEM_DUYET_NOI_DUNG',
        ],
      },
    },
  };
  render(
    <RouterProvider
      router={createMemoryRouter(
        [
          {
            path: '/studio/teacher',
            element: (
              <AccountContext.Provider value={both}>
                <StaffPage area={staffAreas.find((a) => a.id === 'teacher')} />
              </AccountContext.Provider>
            ),
          },
        ],
        { initialEntries: ['/studio/teacher?work=lessons'] },
      )}
    />,
  );
  fireEvent.click(
    await screen.findByRole('button', { name: 'Mở Sentence practice' }),
  );
  fireEvent.change(await screen.findByLabelText('Mục tiêu bài học'), {
    target: { value: 'Unsaved objective' },
  });
  fireEvent.change(
    screen.getByRole('combobox', { name: 'Không gian làm việc' }),
    { target: { value: 'editor' } },
  );
  expect(await screen.findByRole('dialog')).toHaveTextContent('chưa lưu');
  fireEvent.click(screen.getByRole('button', { name: 'Ở lại' }));
  expect(
    screen.getByRole('combobox', { name: 'Không gian làm việc' }),
  ).toHaveValue('teacher');
  expect(screen.getByLabelText('Mục tiêu bài học')).toHaveValue(
    'Unsaved objective',
  );
  fireEvent.click(screen.getByRole('link', { name: 'Phản hồi bài viết' }));
  expect(await screen.findByRole('dialog')).toHaveTextContent('chưa lưu');
  expect(screen.getByLabelText('Mục tiêu bài học')).toHaveValue(
    'Unsaved objective',
  );
  fireEvent.click(
    screen.getByRole('button', { name: 'Rời trang, giữ bản dự phòng' }),
  );
  expect(
    await screen.findByRole('heading', { name: 'Bài nộp cần phản hồi' }),
  ).toBeInTheDocument();
});
async function open(editor = false) {
  render(
    <RouterProvider
      router={createMemoryRouter([
        {
          path: '/',
          element: (
            <AccountContext.Provider value={account}>
              <AuthoringWorkspace editor={editor} />
            </AccountContext.Provider>
          ),
        },
      ])}
    />,
  );
  fireEvent.click(
    await screen.findByRole('button', { name: 'Mở Sentence practice' }),
  );
  await screen.findByRole('button', { name: '← Về danh sách bài học' });
}
it('warns about blocked browser backup but still saves a lesson on the server', async () => {
  for (const method of ['getItem', 'setItem', 'removeItem'] as const)
    vi.spyOn(Storage.prototype, method).mockImplementation(() => {
      throw new Error('Blocked');
    });
  const save = vi
    .spyOn(authoringApi, 'save')
    .mockImplementation(async (_id, _revision, data) => ({
      ...state,
      revision: 2,
      data,
    }));
  await open();
  fireEvent.change(screen.getByLabelText('Mục tiêu bài học'), {
    target: { value: 'Server save still works' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Lưu nháp bài học' }));
  await screen.findByText('Đã lưu bản nháp.');
  fireEvent.click(screen.getByRole('button', { name: 'Lưu nháp bài học' }));
  expect(save).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('alert')).toHaveTextContent(
    'Không truy cập được bản dự phòng',
  );
});
it('keeps an unsent backup separate from the confirmed locked lesson', async () => {
  sessionStorage.setItem(
    'syntaqma:authoring:teacher:draft:draft',
    JSON.stringify({
      revision: 0,
      data: { ...state.data, title: 'Unsent backup lesson' },
    }),
  );
  vi.mocked(authoringApi.get).mockResolvedValue({
    ...state,
    status: 'ChoDuyet',
  });
  await open();
  expect(
    screen.getByRole('heading', { level: 2, name: 'Sentence practice' }),
  ).toBeInTheDocument();
  expect(
    screen.queryByRole('button', { name: 'Lưu nháp bài học' }),
  ).not.toBeInTheDocument();
  fireEvent.click(screen.getByText('Bản dự phòng chưa thuộc nội dung đã gửi'));
  expect(
    screen.getByRole('heading', { name: 'Unsent backup lesson' }),
  ).toBeInTheDocument();
  expect(
    sessionStorage.getItem('syntaqma:authoring:teacher:draft:draft'),
  ).toContain('Unsent backup lesson');
});
it('keeps unsaved content after save failure and warns before returning to the list', async () => {
  vi.spyOn(authoringApi, 'save').mockRejectedValue(new Error('Mất kết nối'));
  await open();
  fireEvent.change(screen.getByLabelText('Mục tiêu bài học'), {
    target: { value: 'Keep this objective' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Lưu nháp bài học' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Mất kết nối');
  expect(screen.getByLabelText('Mục tiêu bài học')).toHaveValue(
    'Keep this objective',
  );
  expect(
    sessionStorage.getItem('syntaqma:authoring:teacher:draft:draft'),
  ).toContain('Keep this objective');
  fireEvent.click(
    screen.getByRole('button', { name: '← Về danh sách bài học' }),
  );
  expect(await screen.findByRole('dialog')).toHaveTextContent('chưa lưu');
});
it('saves new text before submitting a fixed snapshot and locks the draft', async () => {
  const save = vi
    .spyOn(authoringApi, 'save')
    .mockImplementation(async (_id, _revision, data) => ({
      ...state,
      revision: 2,
      data,
    }));
  const submit = vi.spyOn(authoringApi, 'submit').mockResolvedValue({
    ...state,
    revision: 3,
    status: 'ChoDuyet',
    history: [
      {
        id: 'send',
        attempt: 1,
        decision: null,
        note: null,
        publishedAt: null,
        lessonId: null,
        submittedAt: '2026-11-03T00:00:00.000Z',
        data: state.data,
      },
    ],
  });
  await open();
  fireEvent.change(screen.getByLabelText('Mục tiêu bài học'), {
    target: { value: 'New objective' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Gửi duyệt bài học' }));
  expect(submit).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Xác nhận thao tác' }));
  await waitFor(() => expect(submit).toHaveBeenCalledWith('draft', 2));
  expect(save.mock.calls[0][2].objective).toBe('New objective');
  expect(screen.queryByLabelText('Tên bài học')).not.toBeInTheDocument();
  expect(
    await screen.findByText('Đã gửi bản chụp cố định cho Biên tập viên.'),
  ).toBeInTheDocument();
});
it('lets an editor approve then explicitly publish, without editing submitted content', async () => {
  const submitted = {
    ...state,
    status: 'ChoDuyet',
    history: [
      {
        id: 'send',
        attempt: 1,
        decision: null,
        note: null,
        publishedAt: null,
        lessonId: null,
        submittedAt: '2026-11-03T00:00:00.000Z',
        data: state.data,
      },
    ],
  };
  vi.mocked(authoringApi.get).mockResolvedValue(submitted);
  const approved = {
    ...submitted,
    revision: 2,
    status: 'DaPheDuyet',
    history: [
      { ...submitted.history[0], decision: 'PheDuyet', note: 'Ready.' },
    ],
  };
  const decide = vi.spyOn(authoringApi, 'decide').mockResolvedValue(approved);
  const publish = vi.spyOn(authoringApi, 'publish').mockResolvedValue({
    ...approved,
    history: [
      {
        ...approved.history[0],
        publishedAt: '2026-11-03T01:00:00.000Z',
        lessonId: 'published',
      },
    ],
  });
  await open(true);
  expect(screen.queryByLabelText('Tên bài học')).not.toBeInTheDocument();
  expect(
    screen.getByRole('button', { name: 'Phê duyệt bài học' }),
  ).toBeDisabled();
  fireEvent.change(screen.getByLabelText('Ghi chú quyết định'), {
    target: { value: 'Ready.' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Phê duyệt bài học' }));
  fireEvent.click(screen.getByRole('button', { name: 'Xác nhận thao tác' }));
  await waitFor(() =>
    expect(decide).toHaveBeenCalledWith('draft', 1, 'approve', 'Ready.'),
  );
  fireEvent.click(
    await screen.findByRole('button', { name: 'Xuất bản lên lộ trình' }),
  );
  expect(publish).not.toHaveBeenCalled();
  expect(
    within(screen.getByRole('dialog')).getByText(
      /Unit đích: Study · Writing 1 · Unit 1 · Introduction/,
    ),
  ).toBeInTheDocument();
  expect(
    within(screen.getByRole('dialog')).getByText(
      /Sentence practice.*cuối Unit/,
    ),
  ).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Xác nhận thao tác' }));
  expect(
    await screen.findByText('Đã xuất bản vào phiên bản khóa học mới.'),
  ).toBeInTheDocument();
  expect(publish).toHaveBeenCalledWith('draft', 2);
});
it('distinguishes published lessons from approved lessons in the list and shows their Unit', async () => {
  vi.mocked(authoringApi.list).mockResolvedValue({
    drafts: [
      {
        id: 'published',
        title: 'Published lesson',
        status: 'DaPheDuyet',
        publishedAt: '2026-11-03T01:00:00.000Z',
        updatedAt: '2026-11-03T01:00:00.000Z',
        course: 'Writing 1',
        unitNumber: 1,
        unitTitle: 'Introduction',
      },
      {
        id: 'approved',
        title: 'Approved lesson',
        status: 'DaPheDuyet',
        publishedAt: null,
        updatedAt: '2026-11-03T00:00:00.000Z',
      },
    ],
  });
  render(
    <RouterProvider
      router={createMemoryRouter([
        {
          path: '/',
          element: (
            <AccountContext.Provider value={account}>
              <AuthoringWorkspace editor />
            </AccountContext.Provider>
          ),
        },
      ])}
    />,
  );
  const published = (
    await screen.findByRole('button', { name: 'Mở Published lesson' })
  ).closest('li')!;
  expect(published).toHaveTextContent('Đã xuất bản');
  expect(published).not.toHaveTextContent('Đã phê duyệt');
  expect(published).toHaveTextContent('Writing 1 · Unit 1 · Introduction');
  expect(
    screen.getByRole('button', { name: 'Mở Approved lesson' }).closest('li'),
  ).toHaveTextContent('Đã phê duyệt');
});
it('adds an activity, changes its type and previews the same answer widget used by learners', async () => {
  await open();
  fireEvent.click(screen.getByRole('button', { name: 'Thêm hoạt động' }));
  fireEvent.change(screen.getByLabelText('Loại hoạt động'), {
    target: { value: 'fill' },
  });
  fireEvent.change(screen.getByLabelText('Tên hoạt động'), {
    target: { value: 'Fill be' },
  });
  fireEvent.change(screen.getByLabelText('Hướng dẫn / Câu hỏi'), {
    target: { value: 'I ___ a student.' },
  });
  fireEvent.change(screen.getByLabelText('Đáp án duy nhất'), {
    target: { value: 'am' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Xem trước hoạt động' }));
  fireEvent.change(screen.getByLabelText('Phần điền vào chỗ trống'), {
    target: { value: 'am' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Kiểm tra thử' }));
  expect(within(screen.getByRole('region', { name: 'Xem trước hoạt động' })).getByRole('status')).toHaveTextContent('Chính xác');
  fireEvent.click(screen.getByRole('button', { name: 'Quay lại soạn' }));
  expect(screen.getByLabelText('Hướng dẫn / Câu hỏi')).toHaveValue('I ___ a student.');
  expect(screen.getByLabelText('Đáp án duy nhất')).toHaveValue('am');
});

it('saves a first Practice Unit text as numbered sentences with the lesson draft', async () => {
  const practice = {
    ...structuredClone(state),
    target: { ...state.target!, space: 'practice' as const },
    canSetCentralText: true,
    centralText: { title: '', sentences: [] },
  };
  vi.mocked(authoringApi.list).mockResolvedValue({
    drafts: [
      {
        id: 'draft',
        title: state.data.title,
        status: 'BanNhap',
        space: 'practice',
        updatedAt: '2026-11-03T00:00:00Z',
      },
    ],
  });
  vi.mocked(authoringApi.get).mockResolvedValue(practice);
  vi.spyOn(authoringApi, 'save').mockImplementation(
    async (_id, _revision, data) => ({
      ...practice,
      revision: 2,
      data,
    }),
  );
  const router = createMemoryRouter([
    {
      path: '/',
      element: (
        <AccountContext.Provider value={account}>
          <AuthoringWorkspace />
        </AccountContext.Provider>
      ),
    },
  ]);
  render(<RouterProvider router={router} />);
  fireEvent.change(await screen.findByLabelText('Không gian nội dung'), {
    target: { value: 'practice' },
  });
  fireEvent.click(await screen.findByRole('button', { name: /^Mở/ }));
  fireEvent.change(await screen.findByLabelText('Tên ngữ liệu'), {
    target: { value: 'New text' },
  });
  fireEvent.change(
    screen.getByLabelText('Các câu trong ngữ liệu · mỗi dòng một câu'),
    { target: { value: 'I am An.\nI study English.' } },
  );
  fireEvent.click(screen.getByRole('button', { name: 'Lưu nháp bài học' }));
  await waitFor(() => expect(authoringApi.save).toHaveBeenCalled());
  expect(vi.mocked(authoringApi.save).mock.calls[0][2].centralText).toEqual({
    title: 'New text',
    notes: [],
    sentences: [
      { number: 1, text: 'I am An.' },
      { number: 2, text: 'I study English.' },
    ],
  });
});
