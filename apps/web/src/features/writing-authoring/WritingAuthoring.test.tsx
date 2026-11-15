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
import { WritingAuthoringWorkspace } from './WritingAuthoringWorkspace';
import { writingAuthoringApi } from './api';
import type { TaskDetail } from './api';
import { StaffPage } from '../staff/StaffPage';
import { staffAreas } from '../staff/areas';
import { authoringApi } from '../authoring/api';
const initial: TaskDetail = {
  id: 'draft',
  revision: 1,
  status: 'BanNhap',
  unitId: 'unit',
  target: { course: 'Writing 1', number: 1, title: 'Introduction' },
  unit: { title: 'Introduction', number: 1 },
  sourceVersion: 1,
  data: {
    title: 'Unit 1 writing',
    prompt: 'Introduce yourself.',
    instructions: 'Use your own words.',
    requirements: ['Give a name and a goal.'],
    minSentences: 5,
    maxSentences: 6,
    minWords: null,
    maxWords: null,
    rubric: {
      title: 'Basic writing',
      description: 'Feedback guide.',
      criteria: [
        {
          id: 'criterion',
          title: 'Content',
          description: 'Answer the task.',
          levels: [
            { score: 1, label: 'Beginning', description: 'Needs support.' },
            {
              score: 3,
              label: 'Meets requirements',
              description: 'Clear content.',
            },
          ],
        },
      ],
    },
  },
  issues: [],
  published: null,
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
      permissions: ['BIEN_SOAN_NOI_DUNG', 'DANH_GIA_BAI_VIET'],
    },
  },
  loading: false,
  error: '',
  refresh: vi.fn(),
  acceptSession: vi.fn(),
};
beforeEach(() => {
  sessionStorage.clear();
  vi.spyOn(writingAuthoringApi, 'list').mockResolvedValue({
    drafts: [
      {
        id: 'draft',
        title: 'Unit 1 writing',
        status: 'BanNhap',
        updatedAt: '2026-11-03T00:00:00.000Z',
      },
    ],
  });
  vi.spyOn(writingAuthoringApi, 'contexts').mockResolvedValue({
    units: [
      { id: 'unit', title: 'Introduction', course: 'Writing 1', number: 1 },
    ],
  });
  vi.spyOn(writingAuthoringApi, 'get').mockResolvedValue(
    structuredClone(initial),
  );
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
it('keeps previous-attempt notes out of the current decision while preserving legacy text for copying', async () => {
  const root = 'syntaqma:task-authoring:teacher:draft:review:note';
  sessionStorage.setItem(root + ':older-send', 'Old attempt note');
  sessionStorage.setItem(root, 'Legacy note without a submission ID');
  vi.mocked(writingAuthoringApi.get).mockResolvedValue({
    ...initial,
    status: 'ChoDuyet',
    history: [
      {
        id: 'current-send',
        attempt: 2,
        decision: null,
        note: null,
        submittedAt: '2026-11-03T00:00:00.000Z',
        data: initial.data,
      },
    ],
  });
  await open(true);
  expect(screen.getByLabelText('Ghi chú duyệt đề')).toHaveValue('');
  fireEvent.click(screen.getByText('Ghi chú dự phòng từ phiên bản trước'));
  expect(screen.getByLabelText('Ghi chú dự phòng cũ')).toHaveValue(
    'Legacy note without a submission ID',
  );
  fireEvent.change(screen.getByLabelText('Ghi chú duyệt đề'), {
    target: { value: 'Current attempt note' },
  });
  expect(sessionStorage.getItem(root + ':current-send')).toBe(
    'Current attempt note',
  );
  expect(sessionStorage.getItem(root + ':older-send')).toBe('Old attempt note');
});
async function open(editor = false) {
  render(
    <RouterProvider
      router={createMemoryRouter([
        {
          path: '/',
          element: (
            <AccountContext.Provider value={account}>
              <WritingAuthoringWorkspace editor={editor} />
            </AccountContext.Provider>
          ),
        },
      ])}
    />,
  );
  fireEvent.click(
    await screen.findByRole('button', { name: 'Mở đề Unit 1 writing' }),
  );
  await screen.findByRole('button', { name: '← Về danh sách đề viết' });
}
it('keeps browser-storage failure separate from a successful task save', async () => {
  for (const method of ['getItem', 'setItem', 'removeItem'] as const)
    vi.spyOn(Storage.prototype, method).mockImplementation(() => {
      throw new Error('Blocked');
    });
  const save = vi
    .spyOn(writingAuthoringApi, 'save')
    .mockImplementation(async (_id, _revision, data) => ({
      ...initial,
      revision: 2,
      data,
    }));
  await open();
  fireEvent.change(screen.getByLabelText('Đề viết'), {
    target: { value: 'A draft saved on the server' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Lưu nháp đề viết' }));
  await screen.findByText('Đã lưu nháp đề viết.');
  fireEvent.click(screen.getByRole('button', { name: 'Lưu nháp đề viết' }));
  expect(save).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('alert')).toHaveTextContent(
    'Không truy cập được bản dự phòng',
  );
});
it('shows the confirmed locked task while preserving a different unsent backup', async () => {
  sessionStorage.setItem(
    'syntaqma:task-authoring:teacher:draft:draft',
    JSON.stringify({
      revision: 0,
      data: { ...initial.data, title: 'Unsent backup task' },
    }),
  );
  vi.mocked(writingAuthoringApi.get).mockResolvedValue({
    ...initial,
    status: 'ChoDuyet',
  });
  await open();
  expect(
    screen.getByRole('heading', { name: 'Unit 1 writing', level: 2 }),
  ).toBeInTheDocument();
  fireEvent.click(screen.getByText('Bản dự phòng chưa thuộc nội dung đã gửi'));
  expect(
    screen.getByRole('heading', { name: 'Unsent backup task' }),
  ).toBeInTheDocument();
  expect(
    sessionStorage.getItem('syntaqma:task-authoring:teacher:draft:draft'),
  ).toContain('Unsent backup task');
});
it('keeps text and rubric after save failure and warns before leaving', async () => {
  vi.spyOn(writingAuthoringApi, 'save').mockRejectedValue(
    new Error('Mất kết nối'),
  );
  await open();
  fireEvent.change(screen.getByLabelText('Đề viết'), {
    target: { value: 'Keep this prompt' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Lưu nháp đề viết' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Mất kết nối');
  expect(screen.getByLabelText('Đề viết')).toHaveValue('Keep this prompt');
  expect(
    sessionStorage.getItem('syntaqma:task-authoring:teacher:draft:draft'),
  ).toContain('Keep this prompt');
  fireEvent.click(
    screen.getByRole('button', { name: '← Về danh sách đề viết' }),
  );
  expect(await screen.findByRole('dialog')).toHaveTextContent('chưa lưu');
});
it('saves explicit empty limits and no rubric before submitting a fixed snapshot', async () => {
  const save = vi
    .spyOn(writingAuthoringApi, 'save')
    .mockImplementation(async (_id, _rev, data) => ({
      ...initial,
      revision: 2,
      data,
    }));
  const submit = vi
    .spyOn(writingAuthoringApi, 'submit')
    .mockResolvedValue({ ...initial, revision: 3, status: 'ChoDuyet' });
  await open();
  expect(screen.getByLabelText('Số từ tối thiểu')).toHaveValue(null);
  fireEvent.click(screen.getByLabelText('Chưa có bộ tiêu chí'));
  fireEvent.change(screen.getByLabelText('Số câu tối thiểu'), {
    target: { value: '' },
  });
  fireEvent.change(screen.getByLabelText('Số câu tối đa'), {
    target: { value: '' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Gửi duyệt đề viết' }));
  expect(submit).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Xác nhận thao tác' }));
  await waitFor(() => expect(submit).toHaveBeenCalledWith('draft', 2));
  expect(save.mock.calls[0][2]).toMatchObject({
    rubric: null,
    minSentences: null,
    maxSentences: null,
    minWords: null,
    maxWords: null,
  });
  expect(screen.queryByLabelText('Đề viết')).not.toBeInTheDocument();
});
it('edits user-entered criteria and levels and previews them', async () => {
  await open();
  fireEvent.change(screen.getByLabelText('Tên tiêu chí 1'), {
    target: { value: 'Task response' },
  });
  fireEvent.change(screen.getByLabelText('Nhãn · Mức 1 · Tiêu chí 1'), {
    target: { value: 'Needs revision' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Xem trước đề viết' }));
  expect(
    screen.getByRole('region', { name: 'Xem trước đề viết' }),
  ).toHaveTextContent('Task response');
  expect(screen.getByText('1 · Needs revision')).toBeInTheDocument();
  expect(screen.getByText('Số câu: 5–6')).toBeInTheDocument();
});
it('requires editor confirmation to approve and then publish', async () => {
  const submitted = {
    ...initial,
    status: 'ChoDuyet',
    history: [
      {
        id: 'send',
        attempt: 1,
        decision: null,
        note: null,
        submittedAt: '2026-11-03T00:00:00.000Z',
        data: initial.data,
      },
    ],
  };
  vi.mocked(writingAuthoringApi.get).mockResolvedValue(submitted);
  const approved = {
    ...submitted,
    status: 'DaPheDuyet',
    revision: 2,
    history: [
      { ...submitted.history[0], decision: 'PheDuyet', note: 'Ready.' },
    ],
  };
  const decide = vi
    .spyOn(writingAuthoringApi, 'decide')
    .mockResolvedValue(approved);
  const publish = vi.spyOn(writingAuthoringApi, 'publish').mockResolvedValue({
    ...approved,
    status: 'DaCongBo',
    revision: 3,
    published: {
      publicId: 'task-v2',
      version: 2,
      at: '2026-11-03T01:00:00.000Z',
    },
  });
  await open(true);
  expect(screen.queryByLabelText('Đề viết')).not.toBeInTheDocument();
  expect(
    screen.getByRole('button', { name: 'Phê duyệt đề viết' }),
  ).toBeDisabled();
  fireEvent.change(screen.getByLabelText('Ghi chú duyệt đề'), {
    target: { value: 'Ready.' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Phê duyệt đề viết' }));
  fireEvent.click(screen.getByRole('button', { name: 'Xác nhận thao tác' }));
  await waitFor(() =>
    expect(decide).toHaveBeenCalledWith('draft', 1, 'approve', 'Ready.'),
  );
  fireEvent.click(
    await screen.findByRole('button', { name: 'Xuất bản nhiệm vụ viết' }),
  );
  expect(publish).not.toHaveBeenCalled();
  expect(
    within(screen.getByRole('dialog')).getByText(
      /Unit đích: Study · Writing 1 · Unit 1 · Introduction/,
    ),
  ).toBeInTheDocument();
  expect(
    within(screen.getByRole('dialog')).getByText(
      /Unit 1 writing.*thay đề viết cuối Unit/,
    ),
  ).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Xác nhận thao tác' }));
  expect(
    await screen.findByText(
      'Đã xuất bản đề và tiêu chí vào phiên bản khóa học mới.',
    ),
  ).toBeInTheDocument();
  expect(publish).toHaveBeenCalledWith('draft', 2);
});
it('shows the target Unit and publication status in the writing review list', async () => {
  vi.mocked(writingAuthoringApi.list).mockResolvedValue({
    drafts: [
      {
        id: 'published',
        title: 'Published writing',
        status: 'DaCongBo',
        publishedAt: '2026-11-03T01:00:00.000Z',
        updatedAt: '2026-11-03T01:00:00.000Z',
        course: 'Writing 1',
        unitNumber: 1,
        unitTitle: 'Introduction',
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
              <WritingAuthoringWorkspace editor />
            </AccountContext.Provider>
          ),
        },
      ])}
    />,
  );
  const row = (
    await screen.findByRole('button', { name: 'Mở đề Published writing' })
  ).closest('li')!;
  expect(row).toHaveTextContent('Đã xuất bản');
  expect(row).toHaveTextContent('Writing 1 · Unit 1 · Introduction');
});
it('keeps a published task immutable and creates a new editable successor', async () => {
  vi.mocked(writingAuthoringApi.get).mockResolvedValue({
    ...initial,
    status: 'DaCongBo',
    revision: 5,
    published: {
      publicId: 'task-v2',
      version: 2,
      at: '2026-11-03T01:00:00.000Z',
    },
  });
  const successor = vi
    .spyOn(writingAuthoringApi, 'successor')
    .mockResolvedValue({ ...initial, id: 'successor', sourceVersion: 2 });
  await open();
  expect(screen.queryByLabelText('Đề viết')).not.toBeInTheDocument();
  fireEvent.click(
    screen.getByRole('button', { name: 'Tạo bản kế thừa để sửa tiếp' }),
  );
  expect(await screen.findByLabelText('Đề viết')).toHaveValue(
    'Introduce yourself.',
  );
  expect(successor).toHaveBeenCalledWith('draft', 5, expect.any(String));
  expect(screen.getByText('Kế thừa từ đề phiên bản 2.')).toBeInTheDocument();
});
it.each([false, true])(
  'blocks switching teacher work with unsaved changes (mobile=%s)',
  async (mobile) => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockReturnValue({
        matches: mobile,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }),
    );
    vi.spyOn(authoringApi, 'list').mockResolvedValue({ drafts: [] });
    vi.spyOn(authoringApi, 'contexts').mockResolvedValue({ units: [] });
    render(
      <RouterProvider
        router={createMemoryRouter(
          [
            {
              path: '/studio/teacher',
              element: (
                <AccountContext.Provider value={account}>
                  <StaffPage
                    area={staffAreas.find((a) => a.id === 'teacher')}
                  />
                </AccountContext.Provider>
              ),
            },
          ],
          { initialEntries: ['/studio/teacher?work=writing'] },
        )}
      />,
    );
    fireEvent.click(
      await screen.findByRole('button', { name: 'Mở đề Unit 1 writing' }),
    );
    fireEvent.change(await screen.findByLabelText('Đề viết'), {
      target: { value: 'Unsaved prompt' },
    });
    if (mobile)
      fireEvent.click(screen.getByRole('button', { name: 'Menu công việc' }));
    fireEvent.click(screen.getByRole('link', { name: 'Biên soạn bài học' }));
    expect(await screen.findByRole('dialog')).toHaveTextContent('chưa lưu');
    expect(screen.getByLabelText('Đề viết')).toHaveValue('Unsaved prompt');
    fireEvent.click(
      screen.getByRole('button', { name: 'Rời trang, giữ bản dự phòng' }),
    );
    expect(
      await screen.findByRole('heading', { name: 'Bài học của tôi' }),
    ).toBeInTheDocument();
  },
);

it('keeps a new criterion open while its name changes', async () => {
  await open();
  fireEvent.click(screen.getByRole('button', { name: 'Thêm tiêu chí' }));
  const title = screen.getByLabelText('Tên tiêu chí 2');
  expect(title.closest('details')).toHaveAttribute('open');
  fireEvent.change(title, { target: { value: 'New criterion' } });
  expect(title).toHaveValue('New criterion');
  expect(title.closest('details')).toHaveAttribute('open');
});
