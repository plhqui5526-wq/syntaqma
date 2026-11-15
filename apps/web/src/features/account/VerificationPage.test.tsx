import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import { ResendVerificationPage } from './VerificationPage';
import { accountApi } from './api';
import { ApiError } from '../../shared/api/request';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function openForm() {
  render(<MemoryRouter><ResendVerificationPage /></MemoryRouter>);
  fireEvent.change(screen.getByLabelText('Email'), {
    target: { value: 'learner@example.com' },
  });
}

it('waits for server success, prevents duplicate requests and counts down before retry', async () => {
  vi.useFakeTimers();
  let resolve!: () => void;
  const resend = vi.spyOn(accountApi, 'resend').mockImplementation(
    () => new Promise<void>((done) => { resolve = done; }),
  );
  openForm();
  fireEvent.click(screen.getByRole('button', { name: 'Gửi thư xác minh' }));
  expect(screen.getByRole('button', { name: 'Đang gửi…' })).toBeDisabled();
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  await act(async () => resolve());
  const sent = screen.getByRole('button', { name: 'Đã gửi thư xác minh · 60s' });
  expect(sent).toBeDisabled();
  fireEvent.click(sent);
  expect(resend).toHaveBeenCalledExactlyOnceWith('learner@example.com');
  expect(screen.getByRole('status')).toHaveTextContent('Yêu cầu đã được tiếp nhận');
  await act(async () => vi.advanceTimersByTime(60_000));
  expect(screen.getByRole('button', { name: 'Gửi lại thư xác minh' })).toBeEnabled();
});

it('shows failure without success or a cooldown and allows the same request to be retried', async () => {
  const resend = vi.spyOn(accountApi, 'resend')
    .mockRejectedValueOnce(new ApiError('Chưa kết nối được máy chủ thư.', 503))
    .mockResolvedValue(undefined);
  openForm();
  fireEvent.click(screen.getByRole('button', { name: 'Gửi thư xác minh' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Chưa kết nối được máy chủ thư.');
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Gửi thư xác minh' }));
  expect(await screen.findByRole('status')).toHaveTextContent('Yêu cầu đã được tiếp nhận');
  expect(resend).toHaveBeenCalledTimes(2);
});

it('does not show the previous address success when the email changes', async () => {
  vi.spyOn(accountApi, 'resend').mockResolvedValue(undefined);
  openForm();
  fireEvent.click(screen.getByRole('button', { name: 'Gửi thư xác minh' }));
  await screen.findByRole('status');
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'other@example.com' } });
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Gửi thư xác minh' })).toBeEnabled();
});
