import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { learningApi } from '../learning/api';
import { LiveLessonPreview } from './LiveLessonPreview';
import type { DraftActivity } from './api';

const reading: DraftActivity = {
  id: 'read', kind: 'reading', title: 'Lý thuyết', prompt: '', markupVersion: 1,
  paragraphs: ['**Chủ ngữ**\n---\n[I am a student.]', 'Trang hai'],
  accepted: [], options: [], groups: [], references: [],
};

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('reveals a single block without fading the page, then uses the lesson transition between pages', () => {
  vi.useFakeTimers();
  const hearts = vi.spyOn(learningApi, 'hearts');
  const open = vi.spyOn(learningApi, 'open');
  const save = vi.spyOn(learningApi, 'save');
  const navigate = vi.fn();
  const { container } = render(<LiveLessonPreview activity={reading} onNavigate={navigate} count={2} />);
  expect(screen.getByText('Chủ ngữ').tagName).toBe('STRONG');
  const first = screen.getByText('Chủ ngữ');
  expect(screen.queryByText('I am a student.')).toBeNull();
  expect(screen.queryByText('Trang hai')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Tiếp tục' }));
  expect(screen.getByText('Chủ ngữ')).toBe(first);
  expect(screen.getByText('I am a student.')).toBeInTheDocument();
  expect(container.querySelector('[data-revealed]')).toHaveTextContent('I am a student.');
  expect(container.querySelector('[data-phase]')).toHaveAttribute('data-phase', 'enter');
  expect(navigate).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Tiếp tục' }));
  expect(container.querySelector('[data-phase]')).toHaveAttribute('data-phase', 'leave');
  act(() => vi.advanceTimersByTime(160));
  expect(screen.getByText('Trang hai')).toBeInTheDocument();
  expect(container.querySelector('[data-phase]')).toHaveAttribute('data-phase', 'enter');
  fireEvent.click(screen.getByRole('button', { name: 'Tiếp tục' }));
  act(() => vi.advanceTimersByTime(160));
  expect(navigate).toHaveBeenCalledWith(1);
  expect(open).not.toHaveBeenCalled();
  expect(hearts).not.toHaveBeenCalled();
  expect(save).not.toHaveBeenCalled();
});

it('requires one more click to finish the last marked reading and can replay from the first block', () => {
  vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: true }));
  render(<LiveLessonPreview activity={{ ...reading, paragraphs: ['Một khối\n---\nKhối cuối'] }} />);
  expect(screen.queryByText('Khối cuối')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Tiếp tục' }));
  expect(screen.getByText('Khối cuối')).toBeVisible();
  expect(screen.queryByText('Đã xem hết phần đọc.')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Tiếp tục' }));
  expect(screen.getByRole('status')).toHaveTextContent('Đã xem hết phần đọc.');
  fireEvent.click(screen.getByRole('button', { name: 'Xem lại phần đọc' }));
  expect(screen.getByText('Một khối')).toBeVisible();
  expect(screen.queryByText('Khối cuối')).toBeNull();
});

it('grades locally, gives feedback on the selected answer and clears it when retrying with reduced motion', () => {
  vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: true }));
  const choice: DraftActivity = {
    ...reading, id: 'choice', kind: 'choice', prompt: 'Chọn **am**',
    options: [{ id: 'A', text: '**am**' }, { id: 'B', text: 'is' }], accepted: ['A'],
  };
  const { rerender } = render(<LiveLessonPreview activity={choice} />);
  const right = screen.getByRole('radio', { name: 'A. am' });
  const wrong = screen.getByRole('radio', { name: 'B. is' });
  const fieldset = screen.getByRole('group', { name: 'Chọn một phương án' });
  expect(fieldset).toHaveAttribute('data-feedback', '');
  fireEvent.click(wrong);
  fireEvent.click(screen.getByRole('button', { name: 'Kiểm tra thử' }));
  expect(fieldset).toHaveAttribute('data-feedback', 'wrong');
  expect(wrong).toBeChecked();
  expect(right).not.toBeChecked();
  expect(screen.getByText('Chưa đúng')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }));
  expect(fieldset).toHaveAttribute('data-feedback', '');
  fireEvent.click(right);
  fireEvent.click(screen.getByRole('button', { name: 'Kiểm tra thử' }));
  expect(screen.getByText('Chính xác')).toBeInTheDocument();
  expect(fieldset).toHaveAttribute('data-feedback', 'right');
  rerender(<LiveLessonPreview activity={{ ...choice, id: 'other', prompt: 'Câu tiếp theo' }} />);
  expect(screen.getByRole('heading', { name: 'Câu tiếp theo' })).toBeVisible();
  expect(screen.queryByText('Chính xác')).toBeNull();
  expect(screen.getByRole('group', { name: 'Chọn một phương án' })).toHaveAttribute('data-feedback', '');
});
