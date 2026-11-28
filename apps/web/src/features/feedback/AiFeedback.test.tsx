import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { AccountContext } from '../account/AccountContext';
import { TeacherWorkspace } from './TeacherWorkspace';
import { AiFeedbackPanel } from './AiFeedbackPanel';
import { PublishedFeedback } from './PublishedFeedback';
import { feedbackApi, aiFeedbackApi, emptyFeedback } from './api';
import type { AiQuota, AiSuggestion, FeedbackDetail } from './api';
import { ApiError } from '../../shared/api/request';

const detail: FeedbackDetail = {
  id: 'submission',
  content: 'My name is Linh.',
  outline: 'Name',
  attempt: 1,
  task: {
    title: 'Unit 1 writing',
    prompt: 'Introduce yourself.',
    requirements: ['5–6 sentences'],
    rubric: null,
  },
  review: null,
};
const run: AiSuggestion = {
  id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  submissionId: 'submission',
  status: 'succeeded',
  provider: 'Groq',
  model: 'openai/gpt-oss-120b',
  promptVersion: 'beginner-v2',
  schemaVersion: 'v1',
  createdAt: '2026-11-05T00:00:00.000Z',
  finishedAt: '2026-11-05T00:00:01.000Z',
  errorCode: null,
  feedback: {
    ...emptyFeedback,
    overall: 'AI overall',
    strengths: 'AI strengths',
    priorities: 'AI priorities',
  },
  usage: { input: 100, output: 100, total: 200 },
  canApply: true,
  requiresTeacherReview: true,
};
const account = {
  session: {
    status: 'authenticated' as const,
    user: {
      id: 'teacher',
      email: 'teacher@example.test',
      displayName: 'Teacher',
      roles: ['GiaoVien'],
      permissions: ['DANH_GIA_BAI_VIET'],
    },
  },
  loading: false,
  error: '',
  refresh: vi.fn(),
  acceptSession: vi.fn(),
};
const quota: AiQuota = { limit: 12, remaining: 7, blockReason: null, refreshAfterSeconds: 3600 };
beforeEach(() => {
  sessionStorage.clear();
  vi.spyOn(feedbackApi, 'list').mockResolvedValue({
    submissions: [
      {
        id: detail.id,
        title: detail.task.title,
        learner: 'Linh',
        attempt: 1,
        status: 'ChoDanhGia',
        submittedAt: run.createdAt,
      },
    ],
  });
  vi.spyOn(feedbackApi, 'get').mockResolvedValue(structuredClone(detail));
  vi.spyOn(feedbackApi, 'save').mockImplementation(async (_id, input) => ({
    ...detail,
    review: {
      revision: 1,
      status: 'BanNhap',
      conclusion: null,
      feedback: input.feedback,
      aiRunId: input.aiRunId ?? null,
    },
  }));
  vi.spyOn(feedbackApi, 'publish');
  vi.spyOn(aiFeedbackApi, 'list').mockResolvedValue({
    enabled: true,
    suggestions: [],
    quota,
  });
  vi.spyOn(aiFeedbackApi, 'get').mockResolvedValue(structuredClone(run));
  vi.spyOn(aiFeedbackApi, 'create').mockResolvedValue(structuredClone(run));
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
async function open() {
  render(
    <RouterProvider
      router={createMemoryRouter([
        {
          path: '/',
          element: (
            <AccountContext.Provider value={account}>
              <TeacherWorkspace />
            </AccountContext.Provider>
          ),
        },
      ])}
    />,
  );
  fireEvent.click(
    await screen.findByRole('button', { name: 'Mở bài của Linh · lần 1' }),
  );
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Tạo gợi ý AI' })).toBeEnabled(),
  );
}
function typeComment(value: string) {
  fireEvent.change(screen.getByLabelText('Nhận xét tổng quan'), {
    target: { value },
  });
}
async function consent() {
  fireEvent.click(screen.getByRole('button', { name: 'Tạo gợi ý AI' }));
  const dialog = screen.getByRole('dialog');
  expect(
    within(dialog).getByRole('button', { name: 'Xác nhận tạo gợi ý' }),
  ).toBeDisabled();
  fireEvent.click(within(dialog).getByRole('checkbox'));
  fireEvent.click(
    within(dialog).getByRole('button', { name: 'Xác nhận tạo gợi ý' }),
  );
}
async function apply() {
  fireEvent.click(
    await screen.findByRole('button', { name: 'Áp dụng vào bản nháp' }),
  );
  fireEvent.click(
    within(screen.getByRole('dialog')).getByRole('button', {
      name: 'Xác nhận áp dụng',
    }),
  );
}

it('requires explicit disclosure consent, allows typing during generation and never automatically saves or applies', async () => {
  let finish!: (value: AiSuggestion) => void;
  vi.mocked(aiFeedbackApi.create).mockImplementation(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  );
  await open();
  expect(aiFeedbackApi.create).not.toHaveBeenCalled();
  typeComment('My original');
  await consent();
  expect(aiFeedbackApi.create).toHaveBeenCalledWith(
    'submission',
    expect.objectContaining({
      allowExternalProcessing: true,
      regenerate: false,
    }),
  );
  typeComment('Typed while waiting');
  await act(async () => finish(run));
  expect(await screen.findByText('AI overall')).toBeInTheDocument();
  expect(screen.getByLabelText('Nhận xét tổng quan')).toHaveValue(
    'Typed while waiting',
  );
  expect(feedbackApi.save).not.toHaveBeenCalled();
  expect(feedbackApi.publish).not.toHaveBeenCalled();
});

it('cancel keeps the draft, explicit apply revalidates and preserves the unattached inline note', async () => {
  await open();
  typeComment('Manual feedback');
  fireEvent.change(screen.getByLabelText('Nội dung nhận xét đoạn'), {
    target: { value: 'Unattached note' },
  });
  await consent();
  fireEvent.click(
    await screen.findByRole('button', { name: 'Áp dụng vào bản nháp' }),
  );
  fireEvent.click(
    within(screen.getByRole('dialog')).getByRole('button', { name: 'Hủy' }),
  );
  expect(screen.getByLabelText('Nhận xét tổng quan')).toHaveValue(
    'Manual feedback',
  );
  expect(aiFeedbackApi.get).not.toHaveBeenCalled();
  await apply();
  await waitFor(() =>
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
  );
  expect(aiFeedbackApi.get).toHaveBeenCalledWith(detail.id, run.id);
  expect(screen.getByLabelText('Nhận xét tổng quan')).toHaveValue('AI overall');
  expect(screen.getByLabelText('Nội dung nhận xét đoạn')).toHaveValue(
    'Unattached note',
  );
  expect(
    JSON.parse(sessionStorage.getItem('syntaqma:feedback:teacher:submission')!)
      .aiRunId,
  ).toBe(run.id);
  expect(feedbackApi.save).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Lưu nháp phản hồi' }));
  await waitFor(() =>
    expect(feedbackApi.save).toHaveBeenCalledWith(
      detail.id,
      expect.objectContaining({ aiRunId: run.id }),
    ),
  );
  expect(feedbackApi.publish).not.toHaveBeenCalled();
});

it.each(['stale', 'invalid quote', 'network'])(
  'preserves manual feedback if apply fails: %s',
  async (mode) => {
    await open();
    typeComment('Keep my draft');
    await consent();
    if (mode === 'stale')
      vi.mocked(aiFeedbackApi.get).mockResolvedValue({
        ...run,
        canApply: false,
      });
    if (mode === 'invalid quote')
      vi.mocked(aiFeedbackApi.get).mockResolvedValue({
        ...run,
        feedback: {
          ...run.feedback!,
          inline: [{ start: 0, end: 3, quote: 'bad', comment: 'bad offset' }],
        },
      });
    if (mode === 'network')
      vi.mocked(aiFeedbackApi.get).mockRejectedValue(new Error('Mất kết nối'));
    await apply();
    await screen.findByRole('alert');
    expect(screen.getByLabelText('Nhận xét tổng quan')).toHaveValue(
      'Keep my draft',
    );
    expect(feedbackApi.save).not.toHaveBeenCalled();
  },
);

it('rechecks after an uncertain request and reuses its key only after a fresh consent', async () => {
  vi.mocked(aiFeedbackApi.create)
    .mockRejectedValueOnce(new Error('Mất kết nối'))
    .mockResolvedValue(run);
  await open();
  await consent();
  await screen.findByRole('alert');
  const first = vi.mocked(aiFeedbackApi.create).mock.calls[0][1];
  expect(
    screen.getByRole('button', { name: 'Gửi lại yêu cầu trước' }),
  ).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: 'Tải lại gợi ý' }));
  await waitFor(() =>
    expect(
      screen.getByRole('button', { name: 'Gửi lại yêu cầu trước' }),
    ).toBeEnabled(),
  );
  fireEvent.click(
    screen.getByRole('button', { name: 'Gửi lại yêu cầu trước' }),
  );
  expect(screen.getByRole('checkbox')).not.toBeChecked();
  fireEvent.click(screen.getByRole('checkbox'));
  fireEvent.click(screen.getByRole('button', { name: 'Xác nhận tạo gợi ý' }));
  await waitFor(() => expect(aiFeedbackApi.create).toHaveBeenCalledTimes(2));
  expect(vi.mocked(aiFeedbackApi.create).mock.calls[1][1].key).toBe(first.key);
});

it('restores the AI source with the local draft and omits an unchanged saved source on later manual saves', async () => {
  const feedback = { ...emptyFeedback, overall: 'Recovered assisted draft' };
  sessionStorage.setItem(
    'syntaqma:feedback:teacher:submission',
    JSON.stringify({ revision: 1, feedback, aiRunId: run.id }),
  );
  vi.mocked(feedbackApi.get).mockResolvedValue({
    ...detail,
    review: {
      revision: 1,
      status: 'BanNhap',
      conclusion: null,
      feedback: run.feedback!,
      aiRunId: run.id,
    },
  });
  await open();
  expect(screen.getByLabelText('Nhận xét tổng quan')).toHaveValue(
    feedback.overall,
  );
  fireEvent.click(screen.getByRole('button', { name: 'Lưu nháp phản hồi' }));
  await waitFor(() => expect(feedbackApi.save).toHaveBeenCalled());
  expect(vi.mocked(feedbackApi.save).mock.calls[0][1]).not.toHaveProperty(
    'aiRunId',
  );
});

it('keeps the manual review usable when AI is disabled and makes published suggestions read only', async () => {
  vi.mocked(aiFeedbackApi.list).mockResolvedValue({
    enabled: false,
    suggestions: [run],
    quota,
  });
  render(
    <AiFeedbackPanel
      submission={{
        ...detail,
        review: {
          revision: 1,
          status: 'DaCongBo',
          conclusion: 'complete',
          feedback: run.feedback!,
        },
      }}
      accountId="teacher"
      editorBusy={false}
      hasDraft
      appliedRunId={run.id}
      onApply={vi.fn()}
    />,
  );
  await screen.findByText(/Gợi ý AI chưa được bật/);
  expect(
    screen.getByRole('button', { name: 'Tạo lại gợi ý AI' }),
  ).toBeDisabled();
  expect(
    screen.getByRole('button', { name: 'Áp dụng vào bản nháp' }),
  ).toBeDisabled();
  expect(aiFeedbackApi.create).not.toHaveBeenCalled();
});

it('polls a processing run using reads only and stops after unmount', async () => {
  vi.useFakeTimers();
  vi.mocked(aiFeedbackApi.list).mockResolvedValue({
    enabled: true,
    quota,
    suggestions: [
      { ...run, status: 'processing', feedback: null, canApply: false },
    ],
  });
  const view = render(
    <AiFeedbackPanel
      submission={detail}
      accountId="teacher"
      editorBusy={false}
      hasDraft={false}
      appliedRunId={null}
      onApply={vi.fn()}
    />,
  );
  await act(async () => {});
  await act(async () => vi.advanceTimersByTime(4000));
  expect(aiFeedbackApi.list).toHaveBeenCalledTimes(2);
  expect(aiFeedbackApi.create).not.toHaveBeenCalled();
  view.unmount();
  await act(async () => vi.advanceTimersByTime(8000));
  expect(aiFeedbackApi.list).toHaveBeenCalledTimes(2);
});

it('labels published human feedback assisted by AI', () => {
  render(<PublishedFeedback feedback={run.feedback!} assistedByAi />);
  expect(
    screen.getByText('Phản hồi do Giáo viên công bố, có hỗ trợ AI.'),
  ).toBeInTheDocument();
});

it('recovers a request after leaving the screen by reading its completed result, without posting again', async () => {
  let finish!: (value: AiSuggestion) => void;
  vi.mocked(aiFeedbackApi.create).mockImplementation(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  );
  const onApply = vi.fn();
  const props = {
    submission: detail,
    accountId: 'teacher',
    editorBusy: false,
    hasDraft: false,
    appliedRunId: null,
    onApply,
  };
  const view = render(<AiFeedbackPanel {...props} />);
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Tạo gợi ý AI' })).toBeEnabled(),
  );
  await consent();
  expect(
    sessionStorage.getItem('syntaqma:ai-request:teacher:submission'),
  ).toContain('beforeIds');
  view.unmount();
  await act(async () => finish(run));
  vi.mocked(aiFeedbackApi.list).mockResolvedValue({
    enabled: true,
    suggestions: [run],
    quota,
  });
  render(<AiFeedbackPanel {...props} />);
  await screen.findByText('AI overall');
  expect(aiFeedbackApi.create).toHaveBeenCalledTimes(1);
  expect(onApply).not.toHaveBeenCalled();
  expect(
    sessionStorage.getItem('syntaqma:ai-request:teacher:submission'),
  ).toBeNull();
});

it('does not overwrite or reopen a human review when AI returns after publication', async () => {
  let finish!: (value: AiSuggestion) => void;
  vi.mocked(aiFeedbackApi.create).mockImplementation(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  );
  vi.mocked(feedbackApi.publish).mockImplementation(
    async (_id, revision, conclusion) => ({
      ...detail,
      review: {
        revision: revision + 1,
        status: 'DaCongBo',
        conclusion,
        feedback: {
          ...emptyFeedback,
          overall: 'Human review before AI finished',
        },
      },
    }),
  );
  await open();
  typeComment('Human review before AI finished');
  await consent();
  fireEvent.click(
    screen.getByRole('button', { name: 'Công bố · Yêu cầu chỉnh sửa' }),
  );
  fireEvent.click(
    within(screen.getByRole('dialog')).getByRole('button', {
      name: 'Xác nhận công bố',
    }),
  );
  await screen.findByText('Đã công bố phản hồi cho người học.');
  await act(async () => finish(run));
  expect(screen.getByLabelText('Nhận xét tổng quan')).toHaveValue(
    'Human review before AI finished',
  );
  expect(
    screen.getByRole('button', { name: 'Áp dụng vào bản nháp' }),
  ).toBeDisabled();
  expect(feedbackApi.save).toHaveBeenCalledTimes(1);
  expect(feedbackApi.publish).toHaveBeenCalledTimes(1);
  expect(aiFeedbackApi.get).not.toHaveBeenCalled();
});

it('honours Retry-After without automatic retries and requires a new confirmation after waiting', async () => {
  vi.useFakeTimers();
  vi.mocked(aiFeedbackApi.create)
    .mockRejectedValueOnce(
      new ApiError('Cần chờ quota.', 429, {}, undefined, 30),
    )
    .mockResolvedValue(run);
  render(
    <AiFeedbackPanel
      submission={detail}
      accountId="teacher"
      editorBusy={false}
      hasDraft={false}
      appliedRunId={null}
      onApply={vi.fn()}
    />,
  );
  await act(async () => {});
  await consent();
  await act(async () => {});
  expect(
    screen.getByRole('button', { name: 'Gửi lại yêu cầu trước' }),
  ).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: 'Tải lại gợi ý' }));
  await act(async () => {});
  await act(async () => vi.advanceTimersByTime(29999));
  expect(
    screen.getByRole('button', { name: 'Gửi lại yêu cầu trước' }),
  ).toBeDisabled();
  expect(aiFeedbackApi.create).toHaveBeenCalledTimes(1);
  await act(async () => vi.advanceTimersByTime(1));
  expect(
    screen.getByRole('button', { name: 'Gửi lại yêu cầu trước' }),
  ).toBeEnabled();
  expect(aiFeedbackApi.create).toHaveBeenCalledTimes(1);
  fireEvent.click(
    screen.getByRole('button', { name: 'Gửi lại yêu cầu trước' }),
  );
  expect(screen.getByRole('checkbox')).not.toBeChecked();
  expect(
    screen.getByRole('button', { name: 'Xác nhận tạo gợi ý' }),
  ).toBeDisabled();
});

it('allows manual saving when AI cannot load and keeps the two-run limit disabled without blocking manual work', async () => {
  vi.mocked(aiFeedbackApi.list).mockRejectedValueOnce(
    new Error('AI tạm thời mất kết nối'),
  );
  render(
    <RouterProvider
      router={createMemoryRouter([
        {
          path: '/',
          element: (
            <AccountContext.Provider value={account}>
              <TeacherWorkspace />
            </AccountContext.Provider>
          ),
        },
      ])}
    />,
  );
  fireEvent.click(
    await screen.findByRole('button', { name: 'Mở bài của Linh · lần 1' }),
  );
  await screen.findByText('AI tạm thời mất kết nối');
  typeComment('Manual review remains available');
  fireEvent.click(screen.getByRole('button', { name: 'Lưu nháp phản hồi' }));
  await screen.findByText('Đã lưu nháp phản hồi.');
  vi.mocked(aiFeedbackApi.list).mockResolvedValue({
    enabled: true,
    suggestions: [run, { ...run, id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb' }],
    quota: { ...quota, blockReason: 'submission' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Tải lại gợi ý' }));
  await screen.findByText(/hết lượt gợi ý cho bài nộp này/);
  expect(
    screen.getByRole('button', { name: 'Tạo lại gợi ý AI' }),
  ).toBeDisabled();
  expect(screen.getByLabelText('Nhận xét tổng quan')).toHaveValue(
    'Manual review remains available',
  );
  expect(aiFeedbackApi.create).not.toHaveBeenCalled();
});

it('shows the server quota and rereads it after a failed AI run, while manual saving remains available', async () => {
  await open();
  const progress = screen.getByRole('progressbar', { name: /Hạn mức AI hôm nay/ });
  expect(progress).toHaveAttribute('value', '7');
  expect(progress).toHaveAttribute('max', '12');
  expect(screen.getByText('7/12 lượt còn lại')).toBeInTheDocument();
  const failed = { ...run, status: 'failed' as const, feedback: null, errorCode: 'TIMEOUT' };
  vi.mocked(aiFeedbackApi.create).mockResolvedValue(failed);
  vi.mocked(aiFeedbackApi.list).mockResolvedValue({
    enabled: true,
    suggestions: [failed],
    quota: { ...quota, remaining: 0, blockReason: 'teacher_daily' },
  });
  await consent();
  await screen.findByText('0/12 lượt còn lại');
  expect(progress).toHaveAttribute('value', '0');
  expect(screen.getByText(/Bạn đã hết lượt AI trong ngày/)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Tạo lại gợi ý AI' })).toBeDisabled();
  typeComment('Manual feedback when the daily limit is reached');
  fireEvent.click(screen.getByRole('button', { name: 'Lưu nháp phản hồi' }));
  await screen.findByText('Đã lưu nháp phản hồi.');
  expect(aiFeedbackApi.create).toHaveBeenCalledTimes(1);
});

it('shows both saved runs after reloading and keeps the manual feedback when choosing a run', async () => {
  await open();
  typeComment('Giữ lại phản hồi đang soạn');
  const failed = {
    ...run, id: 'failed-second-run', status: 'failed' as const, feedback: null,
    errorCode: 'TIMEOUT', createdAt: '2026-11-05T00:01:00.000Z',
  };
  vi.mocked(aiFeedbackApi.list).mockResolvedValue({
    enabled: true, quota: { ...quota, blockReason: 'submission' },
    suggestions: [failed, run],
  });
  fireEvent.click(screen.getByRole('button', { name: 'Tải lại gợi ý' }));
  const history = within(await screen.findByRole('group', { name: 'Lịch sử gợi ý AI' }));
  const first = history.getByRole('button', { name: /Lượt 1/ });
  const second = history.getByRole('button', { name: /Lượt 2/ });
  expect(first).toHaveAttribute('aria-pressed', 'true');
  expect(second).toHaveTextContent('Chưa tạo được');
  expect(screen.getByText('AI overall')).toBeInTheDocument();
  fireEvent.click(second);
  expect(screen.getByText('Dịch vụ AI phản hồi quá chậm.')).toBeInTheDocument();
  fireEvent.click(first);
  expect(screen.getByText('AI overall')).toBeInTheDocument();
  expect(screen.getByLabelText('Nhận xét tổng quan')).toHaveValue('Giữ lại phản hồi đang soạn');
  expect(aiFeedbackApi.create).not.toHaveBeenCalled();
  expect(aiFeedbackApi.get).not.toHaveBeenCalled();
  expect(feedbackApi.save).not.toHaveBeenCalled();
});

it('both open grading tabs reread quota when one tab creates a suggestion', async () => {
  const channels = new Set<TabChannel>();
  class TabChannel {
    onmessage: (() => void) | null = null;
    readonly name: string;
    constructor(name: string) {
      this.name = name;
      channels.add(this);
    }
    postMessage() {
      for (const channel of channels) {
        if (channel !== this && channel.name === this.name) channel.onmessage?.();
      }
    }
    close() { channels.delete(this); }
  }
  vi.stubGlobal('BroadcastChannel', TabChannel);
  const openTab = (id: string) => within(render(
    <AiFeedbackPanel
      submission={{ ...detail, id }}
      accountId="teacher"
      editorBusy={false}
      hasDraft={false}
      appliedRunId={null}
      onApply={vi.fn()}
    />,
  ).container);
  const first = openTab(detail.id);
  const second = openTab('another-submission');
  await first.findByText('7/12 lượt còn lại');
  await second.findByText('7/12 lượt còn lại');
  vi.mocked(aiFeedbackApi.create).mockImplementation(async () => {
    vi.mocked(aiFeedbackApi.list).mockResolvedValue({
      enabled: true,
      suggestions: [],
      quota: { ...quota, remaining: 2, blockReason: 'system_daily' },
    });
    return run;
  });
  fireEvent.click(first.getByRole('button', { name: 'Tạo gợi ý AI' }));
  const dialog = within(screen.getByRole('dialog'));
  fireEvent.click(dialog.getByRole('checkbox'));
  fireEvent.click(dialog.getByRole('button', { name: 'Xác nhận tạo gợi ý' }));
  await first.findByText('2/12 lượt còn lại');
  await second.findByText('2/12 lượt còn lại');
  expect(second.getByText(/Toàn hệ thống đã hết hạn mức AI/)).toBeInTheDocument();
  expect(second.getByRole('button', { name: 'Tạo gợi ý AI' })).toBeDisabled();
  expect(aiFeedbackApi.create).toHaveBeenCalledTimes(1);
});
