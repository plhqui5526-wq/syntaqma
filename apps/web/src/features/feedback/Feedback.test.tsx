import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { AccountContext } from '../account/AccountContext';
import { TeacherWorkspace } from './TeacherWorkspace';
import { PublishedFeedback } from './PublishedFeedback';
import { feedbackApi, aiFeedbackApi, emptyFeedback } from './api';
import type { FeedbackDetail } from './api';
const detail: FeedbackDetail = {
  id: 'submission',
  content: 'My name is Linh.',
  outline: 'Name',
  attempt: 1,
  task: {
    title: 'Unit 1 writing',
    prompt: 'Introduce yourself.',
    requirements: ['5–6 sentences'],
    rubric: {
      title: 'Basic writing',
      criteria: [
        {
          id: 'task-response',
          title: 'Đáp ứng yêu cầu',
          description: 'Answer the task.',
          levels: [
            {
              id: 'level-meets',
              score: 3,
              label: 'Đạt yêu cầu',
              description: 'Meets requirements.',
            },
          ],
        },
      ],
    },
  },
  review: null,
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
beforeEach(() => {
  sessionStorage.clear();
  vi.spyOn(aiFeedbackApi, 'list').mockResolvedValue({
    enabled: false,
    quota: { limit: 10, remaining: 10, blockReason: null, refreshAfterSeconds: 3600 },
    suggestions: [],
  });
  vi.spyOn(feedbackApi, 'list').mockResolvedValue({
    submissions: [
      {
        id: 'submission',
        title: 'Unit 1 writing',
        learner: 'Linh',
        attempt: 1,
        status: 'ChoDanhGia',
        submittedAt: '2026-11-03T00:00:00.000Z',
      },
    ],
  });
  vi.spyOn(feedbackApi, 'get').mockResolvedValue(structuredClone(detail));
});
afterEach(() => vi.restoreAllMocks());
it('captures the actual selected range when typing a note even if the browser did not emit a select event', async () => {
  await open();
  (
    screen.getByLabelText('Bài viết đã nộp') as HTMLTextAreaElement
  ).setSelectionRange(0, 7);
  fireEvent.change(screen.getByLabelText('Nội dung nhận xét đoạn'), {
    target: { value: 'Keep the selected quote' },
  });
  expect(screen.getByText('Đã chọn: My name')).toBeInTheDocument();
  expect(
    JSON.parse(sessionStorage.getItem('syntaqma:feedback:teacher:submission')!)
      .selection.quote,
  ).toBe('My name');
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
  await screen.findByLabelText('Nhận xét tổng quan');
}
it('keeps feedback after a failed save and blocks leaving the editor', async () => {
  vi.spyOn(feedbackApi, 'save').mockRejectedValue(new Error('Mất kết nối'));
  await open();
  fireEvent.change(screen.getByLabelText('Nhận xét tổng quan'), {
    target: { value: 'Keep my comment' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Lưu nháp phản hồi' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Mất kết nối');
  expect(screen.getByLabelText('Nhận xét tổng quan')).toHaveValue(
    'Keep my comment',
  );
  expect(
    sessionStorage.getItem('syntaqma:feedback:teacher:submission'),
  ).toContain('Keep my comment');
  fireEvent.click(
    screen.getByRole('button', { name: '← Về danh sách bài nộp' }),
  );
  expect(await screen.findByRole('dialog')).toHaveTextContent('chưa lưu');
});
it('keeps the original backup revision after typing and requires an explicit choice before overwriting a newer review', async () => {
  const local = { ...emptyFeedback, overall: 'Older local review' };
  sessionStorage.setItem(
    'syntaqma:feedback:teacher:submission',
    JSON.stringify({ revision: 0, feedback: local }),
  );
  const newer = {
    ...detail,
    review: {
      revision: 2,
      status: 'BanNhap' as const,
      conclusion: null,
      feedback: { ...emptyFeedback, overall: 'Newer server review' },
    },
  };
  vi.mocked(feedbackApi.get).mockResolvedValue(newer);
  const save = vi
    .spyOn(feedbackApi, 'save')
    .mockImplementation(async (_id, input) => ({
      ...newer,
      review: { ...newer.review, revision: 3, feedback: input.feedback },
    }));
  await open();
  fireEvent.change(screen.getByLabelText('Nhận xét tổng quan'), {
    target: { value: 'Edited local review' },
  });
  expect(
    JSON.parse(sessionStorage.getItem('syntaqma:feedback:teacher:submission')!)
      .revision,
  ).toBe(0);
  fireEvent.click(screen.getByRole('button', { name: 'Lưu nháp phản hồi' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('khác phiên bản');
  expect(save).not.toHaveBeenCalled();
  fireEvent.click(
    screen.getByRole('button', {
      name: 'Giữ nội dung đang nhập trên phiên bản mới',
    }),
  );
  await screen.findByText(/Đã đối chiếu phiên bản mới/);
  fireEvent.click(screen.getByRole('button', { name: 'Lưu nháp phản hồi' }));
  await waitFor(() =>
    expect(save).toHaveBeenCalledWith(
      'submission',
      expect.objectContaining({
        revision: 2,
        feedback: expect.objectContaining({ overall: 'Edited local review' }),
      }),
    ),
  );
});

it('backs up an unattached inline comment and blocks leaving or publishing until it is attached', async () => {
  const save = vi
    .spyOn(feedbackApi, 'save')
    .mockImplementation(async (_id, input) => ({
      ...detail,
      review: {
        revision: 1,
        status: 'BanNhap',
        conclusion: null,
        feedback: input.feedback,
      },
    }));
  const publish = vi.spyOn(feedbackApi, 'publish');
  await open();
  const source = screen.getByLabelText(
    'Bài viết đã nộp',
  ) as HTMLTextAreaElement;
  source.setSelectionRange(0, 7);
  fireEvent.select(source);
  fireEvent.change(screen.getByLabelText('Nội dung nhận xét đoạn'), {
    target: { value: 'Unattached comment' },
  });
  const unload = new Event('beforeunload', { cancelable: true });
  window.dispatchEvent(unload);
  expect(unload.defaultPrevented).toBe(true);
  fireEvent.click(
    screen.getByRole('button', { name: '← Về danh sách bài nộp' }),
  );
  expect(
    screen.getByRole('button', { name: 'Lưu và rời trang' }),
  ).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: 'Ở lại' }));
  fireEvent.click(screen.getByRole('button', { name: 'Lưu nháp phản hồi' }));
  await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
  await screen.findByText(/Đã lưu phần nhận xét đã thêm/);
  const stored = JSON.parse(
    sessionStorage.getItem('syntaqma:feedback:teacher:submission')!,
  );
  expect(stored.note).toBe('Unattached comment');
  expect(stored.selection.quote).toBe('My name');
  expect(stored.revision).toBe(1);
  fireEvent.click(screen.getByRole('button', { name: 'Công bố · Hoàn thành' }));
  fireEvent.click(screen.getByRole('button', { name: 'Xác nhận công bố' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Thêm nhận xét đoạn',
  );
  expect(publish).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Thêm nhận xét đoạn' }));
  expect(screen.getByLabelText('Nội dung nhận xét đoạn')).toHaveValue('');
  expect(
    JSON.parse(sessionStorage.getItem('syntaqma:feedback:teacher:submission')!)
      .feedback.inline[0].comment,
  ).toBe('Unattached comment');
});

it('recovers a pending inline note and its quote after reopening', async () => {
  sessionStorage.setItem(
    'syntaqma:feedback:teacher:submission',
    JSON.stringify({
      revision: 0,
      feedback: emptyFeedback,
      note: 'Still composing',
      selection: { start: 0, end: 7, quote: 'My name' },
    }),
  );
  await open();
  expect(screen.getByLabelText('Nội dung nhận xét đoạn')).toHaveValue(
    'Still composing',
  );
  expect(
    screen.getByRole('button', { name: 'Thêm nhận xét đoạn' }),
  ).toBeEnabled();
  expect(screen.getByText('Đã chọn: My name')).toBeInTheDocument();
});

it('can save on the server when browser backup reads, writes and removal are blocked', async () => {
  for (const method of ['getItem', 'setItem', 'removeItem'] as const)
    vi.spyOn(Storage.prototype, method).mockImplementation(() => {
      throw new Error('Blocked storage');
    });
  const save = vi
    .spyOn(feedbackApi, 'save')
    .mockImplementation(async (_id, input) => ({
      ...detail,
      review: {
        revision: 1,
        status: 'BanNhap',
        conclusion: null,
        feedback: input.feedback,
      },
    }));
  await open();
  fireEvent.change(screen.getByLabelText('Nhận xét tổng quan'), {
    target: { value: 'Saved without browser storage' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Lưu nháp phản hồi' }));
  await screen.findByText('Đã lưu nháp phản hồi.');
  fireEvent.click(screen.getByRole('button', { name: 'Lưu nháp phản hồi' }));
  expect(save).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('alert')).toHaveTextContent(
    'Không truy cập được bản dự phòng',
  );
  expect(screen.getByLabelText('Nhận xét tổng quan')).toHaveValue(
    'Saved without browser storage',
  );
});

it('shows the published review separately from a different unpublished local backup', async () => {
  sessionStorage.setItem(
    'syntaqma:feedback:teacher:submission',
    JSON.stringify({
      revision: 0,
      feedback: { ...emptyFeedback, overall: 'Private unsaved feedback' },
    }),
  );
  vi.mocked(feedbackApi.get).mockResolvedValue({
    ...detail,
    review: {
      revision: 2,
      status: 'DaCongBo',
      conclusion: 'complete',
      feedback: { ...emptyFeedback, overall: 'Actual published feedback' },
    },
  });
  await open();
  expect(screen.getByLabelText('Nhận xét tổng quan')).toHaveValue(
    'Actual published feedback',
  );
  expect(
    screen.getByRole('button', { name: 'Lưu nháp phản hồi' }),
  ).toBeDisabled();
  fireEvent.click(
    screen.getByText('Bản dự phòng chưa thuộc phản hồi đã công bố'),
  );
  expect(screen.getByText('Private unsaved feedback')).toBeInTheDocument();
  expect(
    sessionStorage.getItem('syntaqma:feedback:teacher:submission'),
  ).toContain('Private unsaved feedback');
});
it('saves criterion and exact quote, then publishes only after confirmation', async () => {
  const save = vi
    .spyOn(feedbackApi, 'save')
    .mockImplementation(async (_id, input) => ({
      ...detail,
      review: {
        revision: 1,
        status: 'BanNhap',
        conclusion: null,
        feedback: input.feedback,
      },
    }));
  const publish = vi.spyOn(feedbackApi, 'publish').mockResolvedValue({
    ...detail,
    review: {
      revision: 2,
      status: 'DaCongBo',
      conclusion: 'revise',
      feedback: {
        ...emptyFeedback,
        overall: 'Good start',
        priorities: 'Add your goal',
      },
    },
  });
  await open();
  fireEvent.change(screen.getByLabelText('Nhận xét tổng quan'), {
    target: { value: 'Good start' },
  });
  fireEvent.change(screen.getByLabelText('Ưu tiên chỉnh sửa'), {
    target: { value: 'Add your goal' },
  });
  fireEvent.change(screen.getByLabelText('Mức đánh giá · Đáp ứng yêu cầu'), {
    target: { value: 'level-meets' },
  });
  const text = screen.getByLabelText('Bài viết đã nộp') as HTMLTextAreaElement;
  text.setSelectionRange(0, 7);
  fireEvent.select(text);
  fireEvent.change(screen.getByLabelText('Nội dung nhận xét đoạn'), {
    target: { value: 'Clear opening' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Thêm nhận xét đoạn' }));
  fireEvent.click(
    screen.getByRole('button', { name: 'Công bố · Yêu cầu chỉnh sửa' }),
  );
  expect(publish).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Xác nhận công bố' }));
  await waitFor(() =>
    expect(publish).toHaveBeenCalledWith('submission', 1, 'revise'),
  );
  expect(save.mock.calls[0][1].feedback.criteria[0]).toMatchObject({ score: 3, levelId: 'level-meets' });
  expect(save.mock.calls[0][1].feedback.inline[0]).toMatchObject({
    start: 0,
    end: 7,
    quote: 'My name',
    comment: 'Clear opening',
  });
  expect(
    await screen.findByText('Phản hồi đã công bố, không thể sửa.'),
  ).toBeInTheDocument();
  expect(screen.getByLabelText('Nhận xét tổng quan')).toBeDisabled();
});
it('shows published feedback with its criterion and selected quote', () => {
  render(
    <PublishedFeedback
      conclusion="revise"
      criteria={[{ id: 'criterion', title: 'Ngôn ngữ' }]}
      feedback={{
        strengths: 'Clear ideas',
        overall: 'Please revise',
        priorities: 'Check be',
        criteria: [
          { criterionId: 'criterion', score: 2, comment: 'Check agreement' },
        ],
        inline: [{ start: 0, end: 4, quote: 'I is', comment: 'Use am' }],
      }}
    />,
  );
  expect(
    screen.getByRole('region', { name: 'Phản hồi của giáo viên' }),
  ).toHaveTextContent('Cần chỉnh sửa');
  expect(screen.getByRole('region', { name: 'Phản hồi của giáo viên' })).toHaveTextContent('Ngôn ngữ · Mức 2');
  expect(screen.getByRole('heading', { name: 'Nhận xét theo đoạn' })).toBeInTheDocument();
  expect(screen.getByText('“I is”').tagName).toBe('EM');
  expect(screen.getByText('→ Use am')).toBeInTheDocument();
});
