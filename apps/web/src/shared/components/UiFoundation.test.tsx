import { render, screen } from '@testing-library/react';
import type { FormEvent } from 'react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { Button } from './Button';
import { Input, Select } from './FormControls';
import { MetricCard } from './MetricCard';

it('prevents duplicate loading actions while retaining the button label', async () => {
  const save = vi.fn();
  const { rerender } = render(
    <Button loading onClick={save}>
      Lưu
    </Button>,
  );
  const button = screen.getByRole('button', { name: 'Lưu' });
  expect(button).toHaveAttribute('aria-busy', 'true');
  await userEvent.click(button);
  expect(save).not.toHaveBeenCalled();
  rerender(<Button onClick={save}>Lưu</Button>);
  await userEvent.click(button);
  expect(save).toHaveBeenCalledTimes(1);
});

it('submits only an explicit submit button inside a form', async () => {
  const submit = vi.fn((event: FormEvent<HTMLFormElement>) => event.preventDefault());
  render(
    <form onSubmit={submit}>
      <Button>Tải lại</Button>
      <Button type="submit" variant="primary">
        Tìm kiếm
      </Button>
    </form>,
  );
  const user = userEvent.setup();
  await user.click(screen.getByRole('button', { name: 'Tải lại' }));
  expect(submit).not.toHaveBeenCalled();
  await user.click(screen.getByRole('button', { name: 'Tìm kiếm' }));
  expect(submit).toHaveBeenCalledTimes(1);
});

it('preserves native input labels, values, form fields and disabled controls', async () => {
  render(
    <form aria-label="Bộ lọc">
      <label>
        Tên
        <Input name="q" />
      </label>
      <label>
        Không gian
        <Select name="space" defaultValue="study">
          <option value="study">Study</option>
          <option value="practice">Practice</option>
        </Select>
      </label>
      <label>
        Chưa thể sửa
        <Input disabled defaultValue="Đang tải" />
      </label>
    </form>,
  );
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Tên'), 'Mai');
  await user.selectOptions(screen.getByLabelText('Không gian'), 'practice');
  const data = new FormData(
    screen.getByRole('form', { name: 'Bộ lọc' }) as HTMLFormElement,
  );
  expect(data.get('q')).toBe('Mai');
  expect(data.get('space')).toBe('practice');
  expect(screen.getByLabelText('Chưa thể sửa')).toBeDisabled();
});

it('distinguishes zero from missing KPI data and keeps cards non-interactive', () => {
  render(
    <>
      <MetricCard label="Đã chấm" value={0} />
      <MetricCard label="Thời gian chờ" value={null} />
    </>,
  );
  expect(screen.getByText('0')).toBeVisible();
  expect(screen.getByText('—')).toBeVisible();
  expect(screen.getByText('Chưa có dữ liệu')).toBeVisible();
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});
