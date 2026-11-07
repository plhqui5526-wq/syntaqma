import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { WritingDialog } from './WritingDialog';
import { Button } from '../../shared/components/Button';

it('locks background scroll, keeps keyboard focus inside, and restores both on Escape', async () => {
  function Example() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Mở xác nhận</Button>
        {open && (
          <WritingDialog titleId="dialog-test" onClose={() => setOpen(false)}>
            <h2 id="dialog-test">Xác nhận</h2>
            <Button onClick={() => setOpen(false)}>Ở lại</Button>
            <Button>Tiếp tục</Button>
          </WritingDialog>
        )}
      </>
    );
  }
  const previous = document.body.style.overflow;
  render(<Example />);
  const user = userEvent.setup();
  const trigger = screen.getByRole('button', { name: 'Mở xác nhận' });
  await user.click(trigger);
  const stay = screen.getByRole('button', { name: 'Ở lại' });
  expect(document.body.style.overflow).toBe('hidden');
  expect(stay).toHaveFocus();
  await user.tab({ shift: true });
  expect(screen.getByRole('button', { name: 'Tiếp tục' })).toHaveFocus();
  await user.tab();
  expect(stay).toHaveFocus();
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(document.body.style.overflow).toBe(previous);
  expect(trigger).toHaveFocus();
});
