import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AdministrationWorkspace } from './AdministrationWorkspace';
import { administrationApi } from './api';
import { AccountContext } from '../account/AccountContext';
import type { ManagedAccount } from './api';
import { ApiError } from '../../shared/api/request';

const target: ManagedAccount = {
  id: 'learner-one',
  displayName: 'Người học Một',
  email: 'one@example.test',
  verified: true,
  status: 'DangHoatDong',
  activeRoles: [
    {
      assignmentId: 'learner-role',
      roleName: 'NguoiHoc',
      assignedAt: '2026-11-02T10:00:00.000Z',
    },
  ],
};
const saved = {
  assignmentId: 'teacher-role',
  roleName: 'GiaoVien' as const,
  assignedAt: '2026-11-02T11:00:00.000Z',
};
let serverAccount = structuredClone(target);
const context = {
  session: {
    status: 'authenticated' as const,
    user: {
      id: 'admin',
      displayName: 'Admin',
      email: 'admin@example.test',
      roles: ['QuanTriVien'],
      permissions: ['VAN_HANH_HE_THONG'],
    },
  },
  loading: false,
  error: '',
  acceptSession: vi.fn(),
  refresh: vi.fn(),
};
function renderAdministration() {
  return render(
    <AccountContext.Provider value={context}>
      <AdministrationWorkspace />
    </AccountContext.Provider>,
  );
}
beforeEach(() => {
  serverAccount = structuredClone(target);
  vi.spyOn(administrationApi, 'account').mockImplementation(async () => ({
    account: structuredClone(serverAccount),
    permissions: [{ name: 'HOC_KHOA_HOC', description: 'Study' }],
    assignments: serverAccount.activeRoles.map((a) => ({
      ...a,
      status: 'DangHieuLuc' as const,
      endedAt: null,
      effective: true,
    })),
  }));
  vi.spyOn(administrationApi, 'roles').mockResolvedValue([
    {
      id: 'teacher',
      name: 'GiaoVien',
      description: 'Teacher',
      permissions: [
        { name: 'BIEN_SOAN_NOI_DUNG', description: 'Author content' },
      ],
    },
  ]);
  vi.spyOn(administrationApi, 'accounts').mockResolvedValue([
    structuredClone(target),
  ]);
  vi.spyOn(administrationApi, 'events').mockResolvedValue([]);
});
afterEach(() => vi.restoreAllMocks());

async function selectTarget() {
  renderAdministration();
  const user = userEvent.setup();
  await user.click(
    await screen.findByRole('button', { name: /Người học Một/ }),
  );
  return user;
}
async function fillAssignment(user: ReturnType<typeof userEvent.setup>) {
  await user.selectOptions(
    screen.getByLabelText('Vai trò cần gán'),
    'GiaoVien',
  );
  await user.type(
    screen.getByLabelText('Lý do phân công'),
    '  Phân công giảng dạy Writing 1.  ',
  );
}

describe('minimal role administration', () => {
  it('requires an explicit confirmation before granting administrator access', async () => {
    const assign = vi
      .spyOn(administrationApi, 'assign')
      .mockResolvedValue({ ...saved, roleName: 'QuanTriVien' });
    const user = await selectTarget();
    await user.selectOptions(
      await screen.findByLabelText('Vai trò cần gán'),
      'QuanTriVien',
    );
    await user.type(
      screen.getByLabelText('Lý do phân công'),
      'Phân công quản trị viên dự phòng.',
    );
    await user.click(screen.getByRole('button', { name: 'Gán vai trò' }));
    expect(assign).not.toHaveBeenCalled();
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent('one@example.test');
    expect(dialog).toHaveTextContent('quản lý và kết thúc phân công');
    await user.click(within(dialog).getByRole('button', { name: 'Quay lại' }));
    expect(assign).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Lý do phân công')).toHaveValue(
      'Phân công quản trị viên dự phòng.',
    );
  });

  it('ends a role with a reason and reloads permissions, assignments and scoped history', async () => {
    serverAccount = { ...target, activeRoles: [...target.activeRoles, saved] };
    const end = vi
      .spyOn(administrationApi, 'end')
      .mockImplementation(async () => {
        serverAccount = structuredClone(target);
        return {
          assignmentId: saved.assignmentId,
          roleName: saved.roleName,
          endedAt: '2026-11-03T08:00:00.000Z',
        };
      });
    const user = await selectTarget();
    await user.click(
      await screen.findByRole('button', { name: 'Kết thúc vai trò Giáo viên' }),
    );
    expect(end).not.toHaveBeenCalled();
    const reason = screen.getByLabelText('Lý do kết thúc');
    expect(reason).toHaveFocus();
    await user.type(reason, 'Kết thúc phân công sau học kỳ.');
    await user.click(
      screen.getByRole('button', { name: 'Xác nhận kết thúc vai trò' }),
    );
    expect(end).toHaveBeenCalledWith(
      target.id,
      saved.assignmentId,
      'Kết thúc phân công sau học kỳ.',
    );
    await waitFor(() =>
      expect(
        screen.queryByRole('button', { name: 'Kết thúc vai trò Giáo viên' }),
      ).not.toBeInTheDocument(),
    );
    expect(
      screen.getByRole('option', { name: 'Giáo viên' }),
    ).toBeInTheDocument();
    expect(administrationApi.events).toHaveBeenCalledWith(target.id);
  });

  it('retains the end reason after a lost response and can check actual server state', async () => {
    serverAccount = { ...target, activeRoles: [...target.activeRoles, saved] };
    const end = vi
      .spyOn(administrationApi, 'end')
      .mockRejectedValue(new ApiError('Mất kết nối', 0));
    const user = await selectTarget();
    await user.click(
      await screen.findByRole('button', { name: 'Kết thúc vai trò Giáo viên' }),
    );
    await user.type(
      screen.getByLabelText('Lý do kết thúc'),
      'Kết thúc phân công trong kiểm thử.',
    );
    await user.click(
      screen.getByRole('button', { name: 'Xác nhận kết thúc vai trò' }),
    );
    expect(await screen.findByRole('alert')).toHaveTextContent('Mất kết nối');
    expect(screen.getByLabelText('Lý do kết thúc')).toHaveValue(
      'Kết thúc phân công trong kiểm thử.',
    );
    vi.mocked(administrationApi.account).mockResolvedValue({
      account: target,
      permissions: [],
      assignments: [
        {
          ...saved,
          endedAt: '2026-11-03T08:00:00.000Z',
          status: 'DaKetThuc',
          effective: false,
        },
      ],
    });
    await user.click(
      screen.getByRole('button', { name: 'Kiểm tra trạng thái phân công' }),
    );
    expect(
      await screen.findByText(/Phân công này đã kết thúc trên máy chủ/),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Xác nhận kết thúc vai trò' }),
    ).toBeDisabled();
    expect(end).toHaveBeenCalledTimes(1);
  });

  it('disables self-removal of the current administrator and displays role permissions', async () => {
    serverAccount = {
      ...target,
      id: 'admin',
      activeRoles: [{ ...saved, roleName: 'QuanTriVien' }],
    };
    const user = await selectTarget();
    expect(
      await screen.findByRole('button', {
        name: 'Kết thúc vai trò Quản trị viên',
      }),
    ).toBeDisabled();
    expect(
      screen.getByText(/Bạn không thể tự kết thúc vai trò Quản trị viên/),
    ).toBeInTheDocument();
    await user.click(screen.getByText('Giáo viên', { selector: 'summary' }));
    expect(screen.getByText('Biên soạn nội dung')).toBeInTheDocument();
  });
  it('assigns the selected account, updates its roles and reloads audit history', async () => {
    const assign = vi
      .spyOn(administrationApi, 'assign')
      .mockImplementation(async () => {
        serverAccount = {
          ...serverAccount,
          activeRoles: [...serverAccount.activeRoles, saved],
        };
        return saved;
      });
    const user = await selectTarget();
    await fillAssignment(user);
    await user.click(screen.getByRole('button', { name: 'Gán vai trò' }));
    await user.click(
      screen.getByRole('button', { name: 'Xác nhận gán vai trò' }),
    );
    expect(assign).toHaveBeenCalledWith(
      target.id,
      'GiaoVien',
      'Phân công giảng dạy Writing 1.',
    );
    expect(await screen.findByRole('status')).toHaveTextContent(
      'Đã gán vai trò Giáo viên cho one@example.test.',
    );
    expect(screen.getByText('Người học, Giáo viên')).toBeInTheDocument();
    expect(
      screen.queryByRole('option', { name: 'Giáo viên' }),
    ).not.toBeInTheDocument();
    expect(screen.getByLabelText('Lý do phân công')).toHaveValue('');
    await waitFor(() =>
      expect(administrationApi.events).toHaveBeenCalledWith(target.id),
    );
  });

  it('keeps the reason on a lost response and refreshes actual roles before another attempt', async () => {
    const assign = vi
      .spyOn(administrationApi, 'assign')
      .mockRejectedValue(
        new ApiError('Mất kết nối, chưa xác nhận được kết quả.', 0),
      );
    const user = await selectTarget();
    await fillAssignment(user);
    await user.click(screen.getByRole('button', { name: 'Gán vai trò' }));
    await user.click(
      screen.getByRole('button', { name: 'Xác nhận gán vai trò' }),
    );
    expect(await screen.findByRole('alert')).toHaveTextContent('Mất kết nối');
    expect(screen.getByLabelText('Lý do phân công')).toHaveValue(
      '  Phân công giảng dạy Writing 1.  ',
    );
    serverAccount = { ...target, activeRoles: [...target.activeRoles, saved] };
    await user.click(
      screen.getByRole('button', { name: 'Kiểm tra lại tài khoản' }),
    );
    expect(await screen.findByText('Người học, Giáo viên')).toBeInTheDocument();
    expect(
      screen.queryByRole('option', { name: 'Giáo viên' }),
    ).not.toBeInTheDocument();
    expect(assign).toHaveBeenCalledTimes(1);
  });

  it('locks account selection while a grant is pending and submits only once', async () => {
    let complete!: (value: typeof saved) => void;
    const assign = vi.spyOn(administrationApi, 'assign').mockImplementation(
      () =>
        new Promise((resolve) => {
          complete = resolve;
        }),
    );
    const user = await selectTarget();
    await fillAssignment(user);
    await user.click(screen.getByRole('button', { name: 'Gán vai trò' }));
    await user.dblClick(
      screen.getByRole('button', { name: 'Xác nhận gán vai trò' }),
    );
    expect(assign).toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole('button', { name: /Người học Một/ }),
    ).toBeDisabled();
    serverAccount = { ...target, activeRoles: [...target.activeRoles, saved] };
    complete(saved);
    await screen.findByText('Người học, Giáo viên');
  });

  it('clears the selected target after a new failed search to avoid assigning the wrong account', async () => {
    const user = await selectTarget();
    vi.mocked(administrationApi.accounts).mockRejectedValue(
      new ApiError('Không tìm được tài khoản.', 0),
    );
    await user.type(screen.getByLabelText('Email hoặc tên'), 'someone');
    await user.click(screen.getByRole('button', { name: 'Tìm kiếm' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Không tìm được tài khoản.',
    );
    expect(screen.queryByLabelText('Vai trò cần gán')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Người học Một/ }),
    ).not.toBeInTheDocument();
  });

  it('does not offer assignment to an unverified account', async () => {
    vi.mocked(administrationApi.accounts).mockResolvedValue([
      { ...target, verified: false, status: 'ChoXacMinhEmail' },
    ]);
    serverAccount = { ...target, verified: false, status: 'ChoXacMinhEmail' };
    await selectTarget();
    expect(
      await screen.findByText(
        'Chỉ có thể gán vai trò khi tài khoản đang hoạt động và đã xác minh email.',
      ),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText('Vai trò cần gán')).not.toBeInTheDocument();
  });
});
