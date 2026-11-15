import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AccountContext } from '../account/AccountContext';
import { WritingTaskPage } from '../learning/WritingTaskPage';
import { WritingWorkspace } from './WritingWorkspace';
import { writingApi } from './api';
import type { Workspace } from './api';
import { useWritingDraft } from './useWritingDraft';
import { draftKey, readDraft } from './draft-storage';
import { ApiError } from '../../shared/api/request';

const initial: Workspace = {
  id: 'workspace',
  revision: 1,
  status: 'BanNhap',
  content: '',
  outline: '',
  updatedAt: '2026-11-02T10:00:00.000Z',
  history: [],
  task: {
    id: 'task',
    title: 'Nhiệm vụ viết Unit 1',
    prompt: 'Introduce yourself.',
    requirements: ['Write 5–6 sentences.'],
    courseId: 'writing-1',
    courseTitle: 'Writing 1',
    unitTitle: 'Giới thiệu',
    unitNumber: 1,
    version: 1,
    minSentences: 5,
    maxSentences: 6,
    minWords: null,
    maxWords: null,
    rubric: null,
    centralText: {
      title: 'Meet Bao',
      sentences: [{ number: 1, text: 'My name is Bao.' }],
      notes: [],
    },
  },
};
const account = {
  session: {
    status: 'authenticated' as const,
    user: {
      id: 'learner',
      displayName: 'Qui',
      email: 'qa@example.test',
      roles: ['NguoiHoc'],
      permissions: ['HOC_KHOA_HOC'],
    },
  },
  loading: false,
  error: '',
  acceptSession: vi.fn(),
  refresh: vi.fn(),
};
function page(workspace = initial) {
  const router = createMemoryRouter(
    [
      {
        path: '/write',
        element: (
          <AccountContext.Provider value={account}>
            <WritingWorkspace initial={workspace} />
          </AccountContext.Provider>
        ),
      },
      { path: '/learn', element: <h1>Lộ trình</h1> },
    ],
    { initialEntries: ['/write'] },
  );
  render(<RouterProvider router={router} />);
  return router;
}
beforeEach(() => sessionStorage.clear());
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('writing safety and submission', () => {
  it('saves a learner draft even when browser storage is unavailable', async () => {
    for (const method of ['getItem', 'setItem', 'removeItem'] as const)
      vi.spyOn(Storage.prototype, method).mockImplementation(() => {
        throw new Error('Blocked');
      });
    const save = vi
      .spyOn(writingApi, 'save')
      .mockImplementation(async (_id, input) => ({
        ...initial,
        ...input,
        revision: input.revision + 1,
      }));
    const { result } = renderHook(() => useWritingDraft(initial, 'learner'));
    expect(result.current.storageError).toBe(true);
    act(() => result.current.change('content', 'Server copy stays safe'));
    await act(async () => {
      expect(await result.current.save()).toBe(true);
    });
    expect(save).toHaveBeenCalledTimes(1);
    expect(result.current.dirty).toBe(false);
    expect(result.current.storageError).toBe(true);
  });
  it('serializes conflict resolution instead of applying two competing choices', async () => {
    sessionStorage.setItem(
      draftKey('learner', initial.id),
      JSON.stringify({ revision: 0, content: 'Local copy', outline: '' }),
    );
    let finish!: (value: Workspace) => void;
    const get = vi.spyOn(writingApi, 'get').mockImplementation(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    );
    const { result } = renderHook(() => useWritingDraft(initial, 'learner'));
    let pending!: Promise<void>;
    act(() => {
      pending = result.current.resolveConflict(false);
      void result.current.resolveConflict(true);
    });
    expect(result.current.resolving).toBe(true);
    expect(get).toHaveBeenCalledTimes(1);
    await act(async () => {
      finish({ ...initial, content: 'Server copy', revision: 2 });
      await pending;
    });
    expect(result.current.text.content).toBe('Server copy');
    expect(result.current.resolving).toBe(false);
  });
  it('clears an obsolete save key when reconciling a restored draft', async () => {
    const key = draftKey('learner', initial.id);
    sessionStorage.setItem(key, JSON.stringify({
      content: 'Keep this local text',
      outline: '',
      revision: 1,
      pending: { content: 'Older text', outline: '', revision: 1, key: 'obsolete-key' },
    }));
    vi.spyOn(writingApi, 'save').mockRejectedValue(new ApiError('Conflict', 409));
    vi.spyOn(writingApi, 'get').mockResolvedValue({
      ...initial,
      content: 'Server copy',
      revision: 3,
    });

    const { result } = renderHook(() => useWritingDraft(initial, 'learner'));
    await act(async () => { await result.current.save(); });
    expect(result.current.conflict).toBe(true);
    await act(async () => { await result.current.resolveConflict(true); });

    expect(readDraft(key)).toEqual({
      revision: 3,
      content: 'Keep this local text',
      outline: '',
    });
  });
  it('opens the same task afresh for a different account without showing the first account draft', async () => {
    const open = vi.spyOn(writingApi, 'open').mockResolvedValue(initial);
    const router = createMemoryRouter([
      { path: '/', element: <WritingTaskPage /> },
    ]);
    const view = render(
      <AccountContext.Provider value={account}>
        <RouterProvider router={router} />
      </AccountContext.Provider>,
    );
    fireEvent.change(await screen.findByLabelText('Nội dung bài viết'), {
      target: { value: 'Private first-account draft' },
    });
    open.mockResolvedValue({
      ...initial,
      content: 'Second account server draft',
    });
    const other = {
      ...account,
      session: {
        ...account.session,
        user: { ...account.session.user, id: 'other' },
      },
    };
    view.rerender(
      <AccountContext.Provider value={other}>
        <RouterProvider router={router} />
      </AccountContext.Provider>,
    );
    await waitFor(() =>
      expect(screen.getByLabelText('Nội dung bài viết')).toHaveValue(
        'Second account server draft',
      ),
    );
    expect(open).toHaveBeenCalledTimes(2);
    expect(sessionStorage.getItem(draftKey('learner', initial.id))).toContain(
      'Private first-account draft',
    );
  });
  it('keeps new typing during an in-flight save and saves it separately', async () => {
    let complete!: (value: Workspace) => void;
    const save = vi
      .spyOn(writingApi, 'save')
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            complete = resolve;
          }),
      )
      .mockImplementation(async (_id, input) => ({
        ...initial,
        ...input,
        revision: input.revision + 1,
      }));
    const { result } = renderHook(() => useWritingDraft(initial, 'learner'));
    act(() => result.current.change('content', 'First text'));
    let operation!: Promise<boolean>;
    act(() => {
      operation = result.current.save();
    });
    act(() => result.current.change('content', 'New typing while saving'));
    await act(async () => {
      complete({ ...initial, content: 'First text', revision: 2 });
      expect(await operation).toBe(false);
    });
    expect(result.current.text.content).toBe('New typing while saving');
    expect(result.current.dirty).toBe(true);
    await act(async () => {
      await result.current.save();
    });
    expect(save.mock.calls[1][1]).toMatchObject({
      revision: 2,
      content: 'New typing while saving',
    });
    expect(result.current.dirty).toBe(false);
  });

  it('replays the same save after network failure, then persists newer text', async () => {
    const save = vi
      .spyOn(writingApi, 'save')
      .mockRejectedValueOnce(new ApiError('Mất kết nối', 0))
      .mockImplementation(async (_id, input) => ({
        ...initial,
        ...input,
        revision: input.revision + 1,
      }));
    const first = renderHook(() => useWritingDraft(initial, 'learner'));
    act(() => first.result.current.change('content', 'Offline content'));
    await act(async () => {
      await first.result.current.save();
    });
    const firstRequest = save.mock.calls[0][1];
    expect(readDraft(draftKey('learner', initial.id))?.pending?.key).toBe(
      firstRequest.key,
    );
    first.unmount();
    const next = renderHook(() => useWritingDraft(initial, 'learner'));
    expect(next.result.current.text.content).toBe('Offline content');
    act(() => next.result.current.change('content', 'Offline plus new text'));
    await act(async () => {
      await next.result.current.save();
    });
    expect(save.mock.calls[1][1]).toEqual(firstRequest);
    expect(save.mock.calls[2][1]).toMatchObject({
      revision: 2,
      content: 'Offline plus new text',
    });
    expect(sessionStorage.getItem(draftKey('learner', initial.id))).toBeNull();
  });

  it('detects another window, keeps local text, and requires an explicit choice', async () => {
    vi.spyOn(writingApi, 'save').mockRejectedValue(
      new ApiError('Bài đã thay đổi', 409),
    );
    vi.spyOn(writingApi, 'get').mockResolvedValue({
      ...initial,
      content: 'Other window',
      revision: 2,
    });
    const { result } = renderHook(() => useWritingDraft(initial, 'learner'));
    act(() => result.current.change('content', 'My text'));
    await act(async () => {
      await result.current.save();
    });
    expect(result.current.conflict).toBe(true);
    expect(result.current.text.content).toBe('My text');
    expect(result.current.server.content).toBe('Other window');
    await act(async () => {
      await result.current.resolveConflict(false);
    });
    expect(result.current.text.content).toBe('Other window');
    expect(result.current.dirty).toBe(false);
  });

  it('does not expose another account backup and autosaves after typing stops', async () => {
    vi.useFakeTimers();
    sessionStorage.setItem(
      draftKey('other', initial.id),
      JSON.stringify({ content: 'Private', outline: '', revision: 1 }),
    );
    const save = vi
      .spyOn(writingApi, 'save')
      .mockImplementation(async (_id, input) => ({
        ...initial,
        ...input,
        revision: 2,
      }));
    const { result } = renderHook(() => useWritingDraft(initial, 'learner'));
    expect(result.current.text.content).toBe('');
    act(() => result.current.change('content', 'Auto saved'));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1501);
    });
    expect(save).toHaveBeenCalledTimes(1);
    expect(result.current.dirty).toBe(false);
  });

  it('saves latest text before submitting, locks the editor, and shows the frozen version', async () => {
    vi.spyOn(writingApi, 'save').mockImplementation(async (_id, input) => ({
      ...initial,
      ...input,
      revision: 2,
    }));
    const submit = vi.spyOn(writingApi, 'submit').mockResolvedValue({
      ...initial,
      content: 'My submitted text.',
      revision: 3,
      status: 'ChoPhanHoi',
      history: [
        {
          id: 'v1',
          version: 1,
          content: 'My submitted text.',
          outline: null,
          words: 3,
          status: 'ChoDanhGia',
          submittedAt: initial.updatedAt,
        },
      ],
    });
    page();
    fireEvent.change(screen.getByLabelText('Nội dung bài viết'), {
      target: { value: 'My submitted text.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Nộp bài' }));
    expect(submit).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Xác nhận nộp bài' }));
    await waitFor(() =>
      expect(screen.getByLabelText('Nội dung bài viết')).toHaveAttribute(
        'readonly',
      ),
    );
    expect(submit.mock.calls[0][1].revision).toBe(2);
    fireEvent.click(screen.getByRole('button', { name: /Lịch sử nộp/ }));
    expect(screen.getByText('My submitted text.')).toBeInTheDocument();
  });

  it('keeps a draft editable if submission fails after saving', async () => {
    const saved = { ...initial, content: 'Keep this draft', revision: 2 };
    vi.spyOn(writingApi, 'save').mockResolvedValue(saved);
    vi.spyOn(writingApi, 'submit').mockRejectedValue(
      new ApiError('Chưa nộp được', 500),
    );
    vi.spyOn(writingApi, 'get').mockResolvedValue(saved);
    const { result } = renderHook(() => useWritingDraft(initial, 'learner'));
    act(() => result.current.change('content', saved.content));
    await act(async () => {
      await result.current.submit();
    });
    expect(result.current.server.revision).toBe(2);
    expect(result.current.text.content).toBe(saved.content);
    expect(result.current.editable).toBe(true);
    expect(result.current.error).toBe('Chưa nộp được');
  });

  it('blocks internal navigation until saving or explicitly keeping the local backup', async () => {
    vi.spyOn(writingApi, 'save').mockImplementation(async (_id, input) => ({
      ...initial,
      ...input,
      revision: 2,
    }));
    const router = page();
    fireEvent.change(screen.getByLabelText('Nội dung bài viết'), {
      target: { value: 'Unsaved text' },
    });
    fireEvent.click(screen.getByRole('link', { name: /Về lộ trình/ }));
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/write');
    fireEvent.click(screen.getByRole('button', { name: 'Lưu và rời trang' }));
    expect(
      await screen.findByRole('heading', { name: 'Lộ trình' }),
    ).toBeInTheDocument();
  });

  it('shows a locked-task error without exposing the writing editor', async () => {
    vi.spyOn(writingApi, 'open').mockRejectedValue(
      new ApiError('Hoàn thành các bài học trong Unit.', 403),
    );
    render(
      <RouterProvider
        router={createMemoryRouter([
          {
            path: '/',
            element: (
              <AccountContext.Provider value={account}>
                <WritingTaskPage />
              </AccountContext.Provider>
            ),
          },
        ])}
      />,
    );
    expect(await screen.findByRole('alert')).toHaveTextContent('Hoàn thành');
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });
});
