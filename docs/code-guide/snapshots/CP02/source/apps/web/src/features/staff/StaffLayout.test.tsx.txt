import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import { AccountContext } from '../account/AccountContext';
import { StaffLayout } from './StaffLayout';
import { staffAreas } from './areas';

const teacher = staffAreas.find((area) => area.id === 'teacher')!;
const account = {
  session: {
    status: 'authenticated' as const,
    user: {
      id: 'staff',
      displayName: 'Staff',
      email: 'staff@example.test',
      roles: ['GiaoVien'],
      permissions: ['BIEN_SOAN_NOI_DUNG'],
    },
  },
  loading: false,
  error: '',
  refresh: vi.fn(),
  acceptSession: vi.fn(),
};
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function open(path = '/studio/teacher?work=lessons', mobile = false) {
  vi.stubGlobal(
    'matchMedia',
    vi
      .fn()
      .mockReturnValue({
        matches: mobile,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }),
  );
  const router = createMemoryRouter(
    [
      {
        path: '/studio/teacher',
        element: (
          <AccountContext.Provider value={account}>
            <StaffLayout area={teacher}>
              <input aria-label="Draft input" />
            </StaffLayout>
          </AccountContext.Provider>
        ),
      },
    ],
    { initialEntries: [path] },
  );
  render(<RouterProvider router={router} />);
  return router;
}

it('shows only permitted work with one active destination and keeps browser history', async () => {
  const router = open();
  const user = userEvent.setup();
  const nav = screen.getByRole('navigation', { name: 'Điều hướng công việc' });
  expect(
    within(nav).queryByRole('link', { name: 'Phản hồi bài viết' }),
  ).not.toBeInTheDocument();
  expect(within(nav).getAllByRole('link', { current: 'page' })).toHaveLength(1);
  await user.click(
    within(nav).getByRole('link', { name: 'Biên soạn đề viết' }),
  );
  expect(router.state.location.search).toBe('?work=writing');
  await act(async () => {
    await router.navigate(-1);
  });
  expect(
    screen.getByRole('link', { name: 'Biên soạn bài học' }),
  ).toHaveAttribute('aria-current', 'page');
  await act(async () => {
    await router.navigate(1);
  });
  expect(
    screen.getByRole('link', { name: 'Biên soạn đề viết' }),
  ).toHaveAttribute('aria-current', 'page');
});

it('retains the month and space in report links after Back', async () => {
  const router = open(
    '/studio/teacher?view=overview&month=2026-10&space=practice',
  );
  await userEvent
    .setup()
    .click(screen.getByRole('link', { name: 'Biên soạn bài học' }));
  await act(async () => {
    await router.navigate(-1);
  });
  expect(router.state.location.search).toBe(
    '?view=overview&month=2026-10&space=practice',
  );
  expect(screen.getByRole('link', { name: 'Tổng quan' })).toHaveAttribute(
    'href',
    '/studio/teacher?view=overview&month=2026-10&space=practice',
  );
});

it('opens an explicit mobile drawer, traps focus and restores it after Escape', async () => {
  open(undefined, true);
  const user = userEvent.setup();
  const trigger = screen.getByRole('button', { name: 'Menu công việc' });
  expect(
    screen.queryByRole('navigation', { name: 'Điều hướng công việc' }),
  ).not.toBeInTheDocument();
  await user.click(trigger);
  const drawer = screen.getByRole('dialog', { name: 'Menu công việc' });
  expect(
    within(drawer).getByRole('button', { name: 'Đóng menu công việc' }),
  ).toHaveFocus();
  expect(screen.getByRole('main', { hidden: true })).toHaveAttribute('inert');
  within(drawer).getByRole('link', { name: 'Syntaqma' }).focus();
  await user.tab({ shift: true });
  expect(
    within(drawer).getByRole('button', { name: 'Kiểm tra lại quyền truy cập' }),
  ).toHaveFocus();
  await user.tab();
  expect(within(drawer).getByRole('link', { name: 'Syntaqma' })).toHaveFocus();
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(trigger).toHaveFocus();
  expect(document.body.style.overflow).not.toBe('hidden');
});

it('closes the profile before the drawer and closes the drawer after choosing work', async () => {
  const router = open(undefined, true);
  const user = userEvent.setup();
  await user.click(screen.getByRole('button', { name: 'Menu công việc' }));
  const avatar = screen.getByRole('button', { name: 'Hồ sơ của bạn' });
  await user.click(avatar);
  expect(avatar).toHaveAttribute('aria-expanded', 'true');
  await user.keyboard('{Escape}');
  expect(avatar).toHaveAttribute('aria-expanded', 'false');
  expect(
    screen.getByRole('dialog', { name: 'Menu công việc' }),
  ).toBeInTheDocument();
  await user.click(screen.getByRole('link', { name: 'Biên soạn đề viết' }));
  await waitFor(() =>
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
  );
  expect(router.state.location.search).toBe('?work=writing');
});
