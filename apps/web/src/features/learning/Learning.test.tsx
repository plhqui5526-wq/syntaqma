import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { AccountContext } from '../account/AccountContext';
import { LessonPage } from './LessonPage';
import { LearningGate } from './LearningLayout';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../App';
import { accountApi } from '../account/api';
import { learningApi } from './api';
import type { HeartStatus, Lesson, Progress } from './api';
import { ApiError } from '../../shared/api/request';

const lesson: Lesson = {
  id: 'lesson-one',
  title: 'Mẫu bài học',
  number: '1.1',
  courseId: 'writing-1',
  courseTitle: 'Writing 1',
  unitId: 'unit-1',
  unitTitle: 'Giới thiệu',
  unitNumber: 1,
  contentVersion: 'v4',
  notes: 'Giữ chữ hoa và dấu câu theo yêu cầu.',
  centralText: {
    title: 'Meet Bao',
    sentences: [{ number: 1, text: 'My name is Bao Le.' }],
    notes: [],
  },
  activities: [
    { id: 'fill', title: 'Điền từ', kind: 'fill', prompt: 'Bao is ___ Hue.' },
  ],
};
const initial: Progress = {
  revision: 0,
  contentVersion: 'v4',
  currentActivityId: 'fill',
  completedActivityIds: [],
  answers: {},
  completed: false,
  queueOrder: ['fill'],
  readingPositions: {},
  navigationHistory: [],
  awaitingContinue: false,
};

const context = {
  session: {
    status: 'authenticated' as const,
    user: {
      id: 'learner',
      displayName: 'Learner',
      email: 'learner@example.test',
      roles: ['NguoiHoc'],
      permissions: ['HOC_KHOA_HOC'],
    },
  },
  loading: false,
  error: '',
  refresh: vi.fn(),
  acceptSession: vi.fn(),
};
function memoryLesson() {
  const router = createMemoryRouter(
    [
      { path: '/previous', element: <h1>Trang trước</h1> },
      {
        path: '/learn/lessons/:id',
        element: (
          <LearningGate>
            <LessonPage />
          </LearningGate>
        ),
      },
    ],
    {
      initialEntries: ['/previous', '/learn/lessons/lesson-one'],
      initialIndex: 1,
    },
  );
  const view = render(
    <AccountContext.Provider value={context}>
      <RouterProvider router={router} />
    </AccountContext.Provider>,
  );
  return { router, view };
}
describe('learning journey', () => {
  beforeEach(() => {
    sessionStorage.clear();
    window.history.replaceState({}, '', '/learn/lessons/lesson-one');
    vi.spyOn(accountApi, 'session').mockResolvedValue({
      status: 'authenticated',
      user: {
        id: 'learner',
        displayName: 'Learner',
        email: 'learner@example.test',
        roles: ['NguoiHoc'],
        permissions: ['HOC_KHOA_HOC'],
      },
    });
    vi.spyOn(learningApi, 'lesson').mockResolvedValue(structuredClone(lesson));
    vi.spyOn(learningApi, 'open').mockResolvedValue(structuredClone(initial));
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows wrong-answer feedback on the last heart, preserves progress and refreshes on focus', async () => {
    const now = Date.now();
    const one: HeartStatus = { remaining: 1, capacity: 5, serverNow: now, nextRecoveryAt: now + 4 * 3600_000 };
    const empty = { ...one, remaining: 0 };
    vi.mocked(learningApi.open).mockResolvedValue({ ...initial, hearts: one });
    const afterWrong: Progress = {
      ...initial, revision: 1, hearts: empty, awaitingContinue: true,
      answers: { fill: { value: 'in', correct: false, attempts: 1 } },
    };
    let finishAnswer!: (response: Progress) => void;
    const save = vi.spyOn(learningApi, 'save')
      .mockImplementationOnce(() => new Promise((resolve) => { finishAnswer = resolve; }))
      .mockResolvedValueOnce({ ...afterWrong, revision: 2, awaitingContinue: false });
    const refresh = vi.spyOn(learningApi, 'hearts')
      .mockResolvedValueOnce({ ...one, serverNow: now + 1 })
      .mockResolvedValue({
        ...one, serverNow: now + 4 * 3600_000, nextRecoveryAt: now + 9 * 3600_000,
      });
    memoryLesson();
    expect(await screen.findByRole('status', { name: 'Trái tim còn lại' })).toHaveTextContent('1/5');
    fireEvent.change(screen.getByLabelText('Phần điền vào chỗ trống'), { target: { value: 'in' } });
    fireEvent.click(screen.getByRole('button', { name: 'Kiểm tra' }));
    await act(async () => { fireEvent(window, new Event('focus')); });
    expect(refresh).toHaveBeenCalledTimes(1);
    await act(async () => finishAnswer(afterWrong));
    expect(await screen.findByText('Chưa đúng')).toBeVisible();
    expect(screen.getByRole('status', { name: 'Trái tim còn lại' })).toHaveTextContent('0/5');
    fireEvent.click(screen.getByRole('button', { name: 'Tiếp tục' }));
    expect(await screen.findByRole('button', { name: 'Kiểm tra' })).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Phần điền vào chỗ trống'), { target: { value: 'from' } });
    fireEvent.submit(screen.getByLabelText('Phần điền vào chỗ trống').closest('form')!);
    expect(save).toHaveBeenCalledTimes(2);
    fireEvent(window, new Event('focus'));
    await waitFor(() => expect(refresh).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Kiểm tra' })).toBeEnabled());
    expect(screen.getByLabelText('Phần điền vào chỗ trống')).toHaveValue('from');
  });

  it('uses a server rejection when a different device has spent the last heart', async () => {
    const now = Date.now();
    const one: HeartStatus = { remaining: 1, capacity: 5, serverNow: now, nextRecoveryAt: now + 60_000 };
    vi.mocked(learningApi.open).mockResolvedValue({ ...initial, hearts: one });
    const save = vi.spyOn(learningApi, 'save').mockRejectedValue(new ApiError(
      'Tạm dừng trả lời', 409, {}, 'HEARTS_EMPTY', undefined, { ...one, remaining: 0, serverNow: now + 1 },
    ));
    memoryLesson();
    const input = await screen.findByLabelText('Phần điền vào chỗ trống');
    fireEvent.change(input, { target: { value: 'from' } });
    fireEvent.click(screen.getByRole('button', { name: 'Kiểm tra' }));
    expect(await screen.findByText(/Tiến độ đã lưu/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Kiểm tra' })).toBeDisabled();
    expect(screen.queryByText('Chưa đúng')).toBeNull();
    expect(input).toHaveValue('from');
    expect(save).toHaveBeenCalledTimes(1);
  });

  it('responds to Tiếp tục with one reveal, restores the block after reload, and then moves pages', async () => {
    vi.mocked(learningApi.lesson).mockResolvedValue({
      ...lesson,
      activities: [
        { id: 'reading', title: 'Lý thuyết', kind: 'reading', markupVersion: 1,
          pages: ['**Nội dung đầu**\n---\n[Thẻ thứ hai]\n---\n{circle:A}', 'Trang tiếp theo'] },
        lesson.activities[0],
      ],
    });
    const state: Progress = { ...initial, currentActivityId: 'reading', queueOrder: ['reading', 'fill'] };
    const firstReveal: Progress = { ...state, revision: 1, readingReveals: { reading: { '0': 2 } } };
    const allRevealed: Progress = { ...state, revision: 2, readingReveals: { reading: { '0': 3 } } };
    vi.mocked(learningApi.open).mockResolvedValueOnce(state).mockResolvedValue(firstReveal);
    const save = vi.spyOn(learningApi, 'save')
      .mockResolvedValueOnce(firstReveal)
      .mockResolvedValueOnce(allRevealed)
      .mockResolvedValueOnce({ ...allRevealed, revision: 3, readingPositions: { reading: 1 } });
    const { view } = memoryLesson();
    const first = await screen.findByText('Nội dung đầu');
    expect(screen.queryByText('Thẻ thứ hai')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Tiếp tục' }));
    await screen.findByText('Thẻ thứ hai');
    expect(screen.getByText('Nội dung đầu')).toBe(first);
    expect(screen.queryByText('A', { exact: true })).toBeNull();
    expect(save.mock.calls[0][1].action).toBe('reading-reveal');
    view.unmount();
    memoryLesson();
    expect(await screen.findByText('Thẻ thứ hai')).toBeInTheDocument();
    expect(screen.queryByText('A', { exact: true })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Tiếp tục' }));
    await screen.findByText('A', { exact: true });
    expect(save.mock.calls[1][1].action).toBe('reading-reveal');
    expect(screen.queryByText('Trang tiếp theo')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Tiếp tục' }));
    expect(await screen.findByText('Trang tiếp theo')).toBeInTheDocument();
    expect(save.mock.calls[2][1]).toMatchObject({ action: 'reading-part', readingPart: 1 });
  });

  it('protects Back and restores an answer on Forward after a confirmed exit', async () => {
    const { router } = memoryLesson();
    fireEvent.change(await screen.findByLabelText('Phần điền vào chỗ trống'), {
      target: { value: 'from' },
    });
    act(() => {
      void router.navigate(-1);
    });
    expect(await screen.findByRole('dialog')).toHaveTextContent(
      'Thoát bài học',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Ở lại' }));
    expect(screen.getByLabelText('Phần điền vào chỗ trống')).toHaveValue(
      'from',
    );
    act(() => {
      void router.navigate(-1);
    });
    fireEvent.click(await screen.findByRole('button', { name: /^Thoát$/ }));
    expect(
      await screen.findByRole('heading', { name: 'Trang trước' }),
    ).toBeInTheDocument();
    act(() => {
      void router.navigate(1);
    });
    expect(await screen.findByLabelText('Phần điền vào chỗ trống')).toHaveValue(
      'from',
    );
  });

  it.each(['study', 'practice'] as const)(
    'keeps the %s lesson focused and restores navigation after a confirmed exit',
    async (space) => {
      const catalogPath = space === 'study' ? '/learn' : '/practice';
      window.history.replaceState({}, '', `${catalogPath}/lessons/lesson-one`);
      vi.spyOn(learningApi, 'catalog').mockResolvedValue({ courses: [] });
      render(<App />);
      const user = userEvent.setup();
      const answer = await screen.findByLabelText('Phần điền vào chỗ trống');
      expect(screen.getByRole('progressbar', { name: 'Tiến độ bài học' })).toBeVisible();
      expect(screen.queryByRole('navigation', { name: 'Điều hướng không gian' })).not.toBeInTheDocument();
      await user.type(answer, 'from');
      await user.click(screen.getByRole('button', { name: 'Thoát bài học' }));
      expect(await screen.findByRole('dialog')).toHaveTextContent('Thoát bài học');
      await user.click(screen.getByRole('button', { name: 'Ở lại' }));
      expect(answer).toHaveValue('from');
      expect(window.location.pathname).toBe(`${catalogPath}/lessons/lesson-one`);
      await user.click(screen.getByRole('button', { name: 'Thoát bài học' }));
      await user.click(await screen.findByRole('button', { name: /^Thoát$/ }));
      await screen.findByRole('heading', {
        name: space === 'study' ? 'Khóa học của bạn' : 'Không gian Practice',
      });
      const nav = screen.getByRole('navigation', { name: 'Điều hướng không gian' });
      const study = screen.getByRole('link', { name: 'Study' });
      const practice = screen.getByRole('link', { name: 'Practice' });
      expect(Array.from(nav.querySelectorAll('a'))).toEqual([study, practice]);
      expect(space === 'study' ? study : practice).toHaveAttribute('aria-current', 'page');
    },
  );
  it('blocks exit and page unload while a progress write is in flight', async () => {
    let finish!: (value: Progress) => void;
    const save = vi.spyOn(learningApi, 'save').mockImplementation(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    );
    const { router } = memoryLesson();
    fireEvent.change(await screen.findByLabelText('Phần điền vào chỗ trống'), {
      target: { value: 'from' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Kiểm tra' }));
    act(() => {
      void router.navigate(-1);
    });
    expect(
      await screen.findByRole('button', { name: /^Thoát$/ }),
    ).toBeDisabled();
    const unload = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(unload);
    expect(unload.defaultPrevented).toBe(true);
    await act(async () =>
      finish({
        ...initial,
        revision: 1,
        completed: true,
        completedActivityIds: ['fill'],
        awaitingContinue: true,
        answers: { fill: { value: 'from', correct: true, attempts: 1 } },
      }),
    );
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /^Thoát$/ })).toBeEnabled(),
    );
    expect(save).toHaveBeenCalledTimes(1);
  });
  it('keeps the answer mounted during a session refresh or failed check', async () => {
    const { router, view } = memoryLesson();
    const field = await screen.findByLabelText('Phần điền vào chỗ trống');
    fireEvent.change(field, { target: { value: 'from' } });
    view.rerender(
      <AccountContext.Provider value={{ ...context, loading: true }}>
        <RouterProvider router={router} />
      </AccountContext.Provider>,
    );
    expect(screen.getByLabelText('Phần điền vào chỗ trống')).toBe(field);
    view.rerender(
      <AccountContext.Provider
        value={{ ...context, error: 'Session check failed' }}
      >
        <RouterProvider router={router} />
      </AccountContext.Provider>,
    );
    expect(screen.getByLabelText('Phần điền vào chỗ trống')).toHaveValue(
      'from',
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Session check failed');
  });
  it('submits a short answer once with Enter and shows server-approved alternatives', async () => {
    let finish!: (value: Progress) => void;
    const save = vi.spyOn(learningApi, 'save').mockImplementation(() =>
      new Promise((resolve) => { finish = resolve; }),
    );
    memoryLesson();
    const user = userEvent.setup();
    const input = await screen.findByLabelText('Phần điền vào chỗ trống');
    await user.click(input);
    await user.keyboard('{Enter}');
    expect(save).not.toHaveBeenCalled();
    await user.type(input, 'at');
    fireEvent.keyDown(input, { key: 'Enter', code: 'Enter', isComposing: true });
    fireEvent.keyDown(input, { key: 'Enter', code: 'Enter', keyCode: 229 });
    expect(save).not.toHaveBeenCalled();
    await user.keyboard('{Enter}{Enter}');
    expect(save).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Các đáp án được chấp nhận')).not.toBeInTheDocument();
    await act(async () => finish({
      ...initial, revision: 1, awaitingContinue: true,
      answers: { fill: { value: 'at', correct: false, attempts: 1, acceptedAnswers: ['from', 'From'] } },
    }));
    expect(await screen.findByText('Các đáp án được chấp nhận')).toBeInTheDocument();
    expect(screen.getByText(/from \/ From/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tiếp tục' })).toBeEnabled();
  });

  it('keeps Enter as a newline in correction textareas', async () => {
    vi.mocked(learningApi.lesson).mockResolvedValue({
      ...lesson, activities: [{ ...lesson.activities[0], kind: 'correct' }],
    });
    const save = vi.spyOn(learningApi, 'save');
    memoryLesson();
    const input = await screen.findByLabelText('Câu sau khi sửa lỗi');
    await userEvent.setup().type(input, 'First line{Enter}Second line');
    expect(input).toHaveValue('First line\nSecond line');
    expect(save).not.toHaveBeenCalled();
  });

  it('preserves input after network failure and retries the same submission ID', async () => {
    const save = vi
      .spyOn(learningApi, 'save')
      .mockRejectedValueOnce(new ApiError('Mạng bị ngắt.', 0))
      .mockResolvedValueOnce({
        ...initial,
        revision: 1,
        completedActivityIds: ['fill'],
        completed: true,
        awaitingContinue: true,
        answers: { fill: { value: 'from', correct: true, attempts: 1 } },
      })
      .mockResolvedValue({
        ...initial,
        revision: 2,
        completedActivityIds: ['fill'],
        completed: true,
        answers: { fill: { value: 'from', correct: true, attempts: 1 } },
      });
    render(<App />);
    const user = userEvent.setup();
    const input = await screen.findByLabelText('Phần điền vào chỗ trống');
    await user.type(input, 'from');
    await user.click(screen.getByRole('button', { name: 'Kiểm tra' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Mạng bị ngắt.');
    expect(input).toHaveValue('from');
    await user.click(screen.getByRole('button', { name: 'Kiểm tra' }));
    expect(await screen.findByText('Chính xác')).toBeInTheDocument();
    expect(
      screen.queryByText('Bạn đã hoàn thành bài học này.'),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tiếp tục' }));
    expect(
      await screen.findByText('Bạn đã hoàn thành bài học này.'),
    ).toBeInTheDocument();
    expect(save.mock.calls[0][1].requestId).toBe(
      save.mock.calls[1][1].requestId,
    );
  });

  it('keeps a draft through remount and does not overwrite it after a stale-save rejection', async () => {
    const save = vi
      .spyOn(learningApi, 'save')
      .mockRejectedValue(
        new ApiError(
          'Tiến độ đã thay đổi ở tab khác.',
          409,
          {},
          'STALE_PROGRESS',
        ),
      );
    const mounted = render(<App />);
    const user = userEvent.setup();
    await user.type(
      await screen.findByLabelText('Phần điền vào chỗ trống'),
      'from',
    );
    mounted.unmount();
    render(<App />);
    expect(await screen.findByLabelText('Phần điền vào chỗ trống')).toHaveValue(
      'from',
    );
    await user.click(screen.getByRole('button', { name: 'Kiểm tra' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('tab khác');
    expect(screen.getByLabelText('Phần điền vào chỗ trống')).toHaveValue(
      'from',
    );
    expect(save).toHaveBeenCalledTimes(1);
  });

  it('orders groups without drag and sends their IDs to the server', async () => {
    vi.mocked(learningApi.lesson).mockResolvedValue({
      ...lesson,
      activities: [
        {
          id: 'fill',
          title: 'Xếp nhóm',
          kind: 'order',
          prompt: 'Bắt đầu với Bao',
          groups: [
            { id: 'b', text: 'is here.' },
            { id: 'a', text: 'Bao' },
          ],
        },
      ],
    });
    const save = vi.spyOn(learningApi, 'save').mockResolvedValue({
      ...initial,
      revision: 1,
      completedActivityIds: ['fill'],
      completed: true,
      answers: { fill: { value: ['a', 'b'], correct: true, attempts: 1 } },
    });
    render(<App />);
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: 'Bao' }));
    await user.click(screen.getByRole('button', { name: 'is here.' }));
    await user.click(screen.getByRole('button', { name: 'Kiểm tra' }));
    await waitFor(() => expect(save).toHaveBeenCalled());
    expect(save.mock.calls[0][1].value).toEqual(['a', 'b']);
  });

  it('keeps wrong-answer feedback until Continue and only retries after the next activity', async () => {
    vi.mocked(learningApi.lesson).mockResolvedValue({
      ...lesson,
      activities: [
        lesson.activities[0],
        {
          id: 'later',
          title: 'Kiến thức tiếp theo',
          kind: 'reading',
          pages: ['A short explanation.'],
        },
      ],
    });
    vi.mocked(learningApi.open).mockResolvedValue({
      ...initial,
      queueOrder: ['fill', 'later'],
    });
    const wrong = { value: 'at', correct: false, attempts: 1 };
    const save = vi
      .spyOn(learningApi, 'save')
      .mockResolvedValueOnce({
        ...initial,
        revision: 1,
        queueOrder: ['later', 'fill'],
        answers: { fill: wrong },
        awaitingContinue: true,
      })
      .mockResolvedValueOnce({
        ...initial,
        revision: 2,
        currentActivityId: 'later',
        queueOrder: ['later', 'fill'],
        answers: { fill: wrong },
        readingPositions: { later: 0 },
        navigationHistory: ['fill'],
      })
      .mockResolvedValueOnce({
        ...initial,
        revision: 3,
        queueOrder: ['later', 'fill'],
        completedActivityIds: ['later'],
        answers: { fill: wrong },
        navigationHistory: ['fill', 'later'],
      });
    const { container } = render(<App />);
    const user = userEvent.setup();
    await user.type(
      await screen.findByLabelText('Phần điền vào chỗ trống'),
      'at',
    );
    await user.click(screen.getByRole('button', { name: 'Kiểm tra' }));
    expect(await screen.findByText('Chưa đúng')).toBeInTheDocument();
    expect(screen.queryByText('A short explanation.')).not.toBeInTheDocument();
    expect(container.querySelector('[data-feedback="wrong"]')).not.toBeNull();
    expect(screen.getByLabelText('Phần điền vào chỗ trống')).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Tiếp tục' }));
    await screen.findByText('A short explanation.');
    await user.click(screen.getByRole('button', { name: 'Tiếp tục' }));
    expect(await screen.findByLabelText('Phần điền vào chỗ trống')).toHaveValue(
      '',
    );
    expect(save.mock.calls.map((call) => call[1].action)).toEqual([
      'answer',
      'continue',
      'continue',
    ]);
    expect(
      screen.queryByRole('navigation', { name: 'Hoạt động trong bài' }),
    ).not.toBeInTheDocument();
  });

  it('shows one short reading part at a time and keeps drafts across both modes', async () => {
    vi.mocked(learningApi.lesson).mockResolvedValue({
      ...lesson,
      activities: [
        {
          id: 'read',
          kind: 'reading',
          title: 'Kiến thức',
          pages: ['First short part.', 'Second short part.'],
        },
        lesson.activities[0],
      ],
    });
    vi.mocked(learningApi.open).mockResolvedValue({
      ...initial,
      currentActivityId: 'read',
      queueOrder: ['read', 'fill'],
      readingPositions: { read: 0 },
    });
    vi.spyOn(learningApi, 'save')
      .mockResolvedValueOnce({
        ...initial,
        revision: 1,
        currentActivityId: 'read',
        queueOrder: ['read', 'fill'],
        readingPositions: { read: 1 },
      })
      .mockResolvedValue({
        ...initial,
        revision: 2,
        queueOrder: ['read', 'fill'],
        completedActivityIds: ['read'],
        readingPositions: { read: 1 },
        navigationHistory: ['read'],
      });
    render(<App />);
    const user = userEvent.setup();
    await screen.findByText('First short part.');
    expect(screen.queryByText('Second short part.')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tiếp tục' }));
    await screen.findByText('Second short part.');
    expect(screen.queryByText('First short part.')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tiếp tục' }));
    await user.type(
      await screen.findByLabelText('Phần điền vào chỗ trống'),
      'from',
    );
    await user.click(screen.getByRole('tab', { name: 'Ngữ liệu' }));
    await screen.findByRole('heading', { name: 'Meet Bao' });
    expect(
      screen.queryByLabelText('Phần điền vào chỗ trống'),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Hoạt động' }));
    expect(await screen.findByLabelText('Phần điền vào chỗ trống')).toHaveValue(
      'from',
    );
  });
  it('supports arrow keys and Home/End between learning modes without losing an answer', async () => {
    render(<App />);
    const user = userEvent.setup();
    const input = await screen.findByLabelText('Phần điền vào chỗ trống');
    await user.type(input, 'from');
    const activity = screen.getByRole('tab', { name: 'Hoạt động' });
    const text = screen.getByRole('tab', { name: 'Ngữ liệu' });
    activity.focus();
    await user.keyboard('{ArrowRight}');
    await screen.findByRole('heading', { name: 'Meet Bao' });
    expect(text).toHaveFocus();
    expect(text).toHaveAttribute('tabindex', '0');
    expect(activity).toHaveAttribute('tabindex', '-1');
    await user.keyboard('{Home}');
    expect(await screen.findByLabelText('Phần điền vào chỗ trống')).toHaveValue(
      'from',
    );
    expect(activity).toHaveFocus();
    await user.keyboard('{End}');
    await screen.findByRole('heading', { name: 'Meet Bao' });
    expect(text).toHaveFocus();
  });
});
