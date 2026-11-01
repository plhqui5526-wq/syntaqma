import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../App';
import { accountApi } from '../account/api';
import { learningApi } from './api';
import type { Lesson, Progress } from './api';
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
};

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

  it('preserves input after network failure and retries the same submission ID', async () => {
    const save = vi
      .spyOn(learningApi, 'save')
      .mockRejectedValueOnce(new ApiError('Mạng bị ngắt.', 0))
      .mockResolvedValue({
        ...initial,
        revision: 1,
        completedActivityIds: ['fill'],
        completed: true,
        answers: { fill: { value: 'from', correct: true, attempts: 1 } },
      });
    render(<App />);
    const user = userEvent.setup();
    const input = await screen.findByLabelText('Phần điền vào chỗ trống');
    await user.type(input, 'from');
    await user.click(
      screen.getByRole('button', { name: 'Kiểm tra câu trả lời' }),
    );
    expect(await screen.findByRole('alert')).toHaveTextContent('Mạng bị ngắt.');
    expect(input).toHaveValue('from');
    await user.click(
      screen.getByRole('button', { name: 'Kiểm tra câu trả lời' }),
    );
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
    await user.click(
      screen.getByRole('button', { name: 'Kiểm tra câu trả lời' }),
    );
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
    const save = vi
      .spyOn(learningApi, 'save')
      .mockResolvedValue({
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
    await user.click(
      screen.getByRole('button', { name: 'Kiểm tra câu trả lời' }),
    );
    await waitFor(() => expect(save).toHaveBeenCalled());
    expect(save.mock.calls[0][1].value).toEqual(['a', 'b']);
  });
});
