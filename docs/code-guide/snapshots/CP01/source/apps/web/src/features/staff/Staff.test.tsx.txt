import { authoringApi } from '../authoring/api';
import { feedbackApi } from '../feedback/api';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../App';
import { accountApi, anonymousSession } from '../account/api';
import type { Session } from '../account/api';
import { administrationApi } from '../administration/api';

function session(role: string, permissions: string[]): Session {
  return {
    status: 'authenticated',
    user: {
      id: 'staff-test',
      displayName: 'Nhân sự thử',
      email: 'staff@example.test',
      roles: [role],
      permissions,
    },
  };
}
function start(path: string) {
  window.history.replaceState({}, '', path);
  return render(<App />);
}
afterEach(() => vi.restoreAllMocks());
beforeEach(() => {
  vi.spyOn(authoringApi, 'list').mockResolvedValue({ drafts: [] });
  vi.spyOn(authoringApi, 'contexts').mockResolvedValue({ units: [] });
  vi.spyOn(feedbackApi, 'list').mockResolvedValue({ submissions: [] });
  vi.spyOn(administrationApi, 'accounts').mockResolvedValue([]);
  vi.spyOn(administrationApi, 'events').mockResolvedValue([]);
});

describe('staff draft pages', () => {
  it.each<[string, string, string[], string]>([
    ['/studio/editor', 'BienTapVien', ['KIEM_DUYET_NOI_DUNG'], 'Duyệt bài học'],
    ['/studio/teacher', 'GiaoVien', ['DANH_GIA_BAI_VIET'], 'Phản hồi bài viết'],
    [
      '/studio/teacher',
      'GiaoVien',
      ['BIEN_SOAN_NOI_DUNG'],
      'Biên soạn bài học',
    ],
    [
      '/studio/admin',
      'QuanTriVien',
      ['VAN_HANH_HE_THONG'],
      'Tài khoản và quyền',
    ],
  ])(
    'opens %s with an explicit role heading for the right permission',
    async (path, role, permissions, title) => {
      vi.spyOn(accountApi, 'session').mockResolvedValue(
        session(role, permissions),
      );
      start(path);
      expect(
        await screen.findByRole('heading', { level: 1, name: title }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('combobox', { name: 'Không gian làm việc' }),
      ).toHaveValue(
        role === 'QuanTriVien'
          ? 'admin'
          : role === 'GiaoVien'
            ? 'teacher'
            : 'editor',
      );
      expect(
        screen.queryByRole('navigation', { name: 'Điều hướng không gian' }),
      ).not.toBeInTheDocument();
      if (role === 'QuanTriVien')
        expect(
          await screen.findByLabelText('Email hoặc tên'),
        ).toBeInTheDocument();
      else expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    },
  );

  it.each<[string, string, string[]]>([
    ['/studio/editor', 'GiaoVien', ['BIEN_SOAN_NOI_DUNG', 'DANH_GIA_BAI_VIET']],
    ['/studio/teacher', 'QuanTriVien', ['VAN_HANH_HE_THONG']],
    ['/studio/admin', 'BienTapVien', ['KIEM_DUYET_NOI_DUNG']],
    ['/studio/admin', 'NguoiHoc', ['HOC_KHOA_HOC']],
  ])(
    'rejects direct access to %s for an unrelated permission',
    async (path, role, permissions) => {
      vi.spyOn(accountApi, 'session').mockResolvedValue(
        session(role, permissions),
      );
      start(path);
      expect(
        await screen.findByRole('heading', { name: 'Chưa có quyền truy cập' }),
      ).toBeInTheDocument();
      expect(screen.queryByText('Bản nháp giao diện')).not.toBeInTheDocument();
      expect(administrationApi.accounts).not.toHaveBeenCalled();
    },
  );

  it('redirects an anonymous visitor to login', async () => {
    vi.spyOn(accountApi, 'session').mockResolvedValue(anonymousSession);
    start('/studio/admin');
    expect(
      await screen.findByRole('heading', { name: 'Chào mừng bạn trở lại' }),
    ).toBeInTheDocument();
  });

  it('exposes only assigned spaces on the account page and supports multiple permissions', async () => {
    const account = session('GiaoVien', [
      'DANH_GIA_BAI_VIET',
      'KIEM_DUYET_NOI_DUNG',
    ]);
    if (account.status === 'authenticated')
      account.user.roles.push('BienTapVien');
    vi.spyOn(accountApi, 'session').mockResolvedValue(account);
    start('/account');
    const link = await screen.findByRole('link', {
      name: 'Vào không gian Giáo viên →',
    });
    expect(
      screen.getByRole('link', { name: 'Vào không gian Biên tập viên →' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /Vào không gian Quản trị viên/ }),
    ).not.toBeInTheDocument();
    const user = userEvent.setup();
    await user.click(link);
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Không gian làm việc' }),
      'editor',
    );
    expect(
      await screen.findByRole('heading', { name: 'Duyệt bài học' }),
    ).toBeInTheDocument();
  });

  it('removes the page after a refreshed session no longer has its permission', async () => {
    vi.spyOn(accountApi, 'session')
      .mockResolvedValueOnce(session('GiaoVien', ['DANH_GIA_BAI_VIET']))
      .mockResolvedValue(session('NguoiHoc', ['HOC_KHOA_HOC']));
    start('/studio/teacher');
    await screen.findByRole('heading', { name: 'Phản hồi bài viết' });
    await userEvent
      .setup()
      .click(
        screen.getByRole('button', { name: 'Kiểm tra lại quyền truy cập' }),
      );
    expect(
      await screen.findByRole('heading', { name: 'Chưa có quyền truy cập' }),
    ).toBeInTheDocument();
  });

  it('keeps the role page hidden on session error and can retry', async () => {
    vi.spyOn(accountApi, 'session')
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue(session('BienTapVien', ['KIEM_DUYET_NOI_DUNG']));
    start('/studio/editor');
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.queryByText('Bản nháp giao diện')).not.toBeInTheDocument();
    await userEvent
      .setup()
      .click(screen.getByRole('button', { name: 'Thử lại' }));
    expect(
      await screen.findByRole('heading', { name: 'Duyệt bài học' }),
    ).toBeInTheDocument();
  });
});
