import { StrictMode } from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../App';
import { accountApi, anonymousSession } from './api';
import type { Session } from './api';
import { learningApi } from '../learning/api';
import { ApiError } from '../../shared/api/request';
import { emptyOnboardingDraft } from '../onboarding/model/survey';
import {
  readOnboardingDraft,
  writeOnboardingDraft,
} from '../onboarding/storage/onboardingDraftStore';

const authenticated: Session = {
  status: 'authenticated',
  user: {
    id: 'user-1',
    displayName: 'Người học',
    email: 'learner@example.com',
    roles: ['NguoiHoc'],
    permissions: ['HOC_KHOA_HOC'],
  },
};

describe('account journey', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/login');
    sessionStorage.clear();
    vi.spyOn(accountApi, 'session').mockResolvedValue(anonymousSession);
    vi.spyOn(learningApi, 'catalog').mockResolvedValue({ courses: [] });
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  async function fillLogin() {
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Email'), 'learner@example.com');
    await user.type(screen.getByLabelText('Mật khẩu'), 'a secure password');
    return user;
  }

  it('keeps input after login failure and keeps the account after logout failure', async () => {
    const login = vi
      .spyOn(accountApi, 'login')
      .mockRejectedValueOnce(
        new ApiError('Email hoặc mật khẩu chưa đúng.', 401),
      )
      .mockResolvedValue(authenticated);
    const logout = vi
      .spyOn(accountApi, 'logout')
      .mockRejectedValueOnce(new ApiError('Không kết nối được.', 0))
      .mockResolvedValue(undefined);
    render(<App />);
    const user = await fillLogin();
    await user.click(screen.getByRole('button', { name: 'Đăng nhập' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Email hoặc mật khẩu chưa đúng.',
    );
    expect(screen.getByLabelText('Mật khẩu')).toHaveValue('a secure password');
    await user.click(screen.getByRole('button', { name: 'Đăng nhập' }));
    expect(
      await screen.findByRole('heading', { name: 'Khóa học của bạn' }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/learn');
    await user.click(screen.getByRole('button', { name: 'Hồ sơ của bạn' }));
    await user.click(screen.getByRole('link', { name: 'Đăng xuất' }));
    expect(
      await screen.findByRole('heading', { name: 'Đăng xuất khỏi Syntaqma?' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Đăng xuất' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Không kết nối được.',
    );
    expect(screen.getByText('learner@example.com')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Đăng xuất' }));
    expect(
      await screen.findByRole('heading', { name: 'Chào mừng bạn trở lại' }),
    ).toBeInTheDocument();
    expect(login).toHaveBeenCalledTimes(2);
    expect(logout).toHaveBeenCalledTimes(2);
  });

  it('keeps the survey in the tab while requesting a verification email', async () => {
    window.history.replaceState({}, '', '/register');
    writeOnboardingDraft({ ...emptyOnboardingDraft, purpose: 'HocTap', topics: ['CongNghe'], currentStep: 3 });
    const register = vi.spyOn(accountApi, 'register')
      .mockRejectedValueOnce(new ApiError('Chưa gửi được yêu cầu.', 503))
      .mockResolvedValue({ status: 'verification-required' });
    render(<App />);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Email'), 'learner@example.com');
    expect(screen.queryByLabelText('Mật khẩu')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Gửi thư xác minh' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Chưa gửi được yêu cầu.');
    await user.click(screen.getByRole('button', { name: 'Gửi thư xác minh' }));
    expect(await screen.findByRole('heading', { name: 'Kiểm tra hộp thư của bạn' })).toBeInTheDocument();
    expect(register).toHaveBeenLastCalledWith('learner@example.com');
    expect(readOnboardingDraft().purpose).toBe('HocTap');
  });

  it('retains the survey flow even when storage is blocked', async () => {
    window.history.replaceState({}, '', '/survey');
    writeOnboardingDraft({ ...emptyOnboardingDraft, currentStep: 3 });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Storage blocked'); });
    vi.spyOn(accountApi, 'topics').mockResolvedValue([{ code: 'NewTopic', name: 'Tên chủ đề từ API' }]);
    const register = vi.spyOn(accountApi, 'register').mockResolvedValue({ status: 'verification-required' });
    render(<App />);
    const user = userEvent.setup();
    await user.click(await screen.findByRole('checkbox', { name: 'Tên chủ đề từ API' }));
    await user.click(screen.getByRole('button', { name: 'Tiếp tục tạo tài khoản' }));
    await user.type(screen.getByLabelText('Email'), 'learner@example.test');
    await user.click(screen.getByRole('button', { name: 'Gửi thư xác minh' }));
    expect(register).toHaveBeenCalledWith('learner@example.test');
  });

  async function fillVerification() {
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Tên hiển thị'), 'Người học');
    await user.type(screen.getByLabelText('Mật khẩu mới', { exact: true }), 'a river runs past my home');
    await user.type(screen.getByLabelText('Nhập lại mật khẩu mới'), 'a river runs past my home');
    return user;
  }

  it('clears the fragment and requires the email owner to set a password and choose any survey draft', async () => {
    window.history.replaceState({}, '', '/verify-email#id=test-id&token=private-token');
    writeOnboardingDraft({ ...emptyOnboardingDraft, purpose: 'HocTap', topics: ['CongNghe'], currentStep: 3 });
    const verify = vi.spyOn(accountApi, 'verify').mockResolvedValue(undefined);
    render(<StrictMode><App /></StrictMode>);
    expect(window.location.hash).toBe('');
    expect(verify).not.toHaveBeenCalled();
    const user = await fillVerification();
    await user.click(screen.getByRole('checkbox', { name: 'Lưu câu trả lời khảo sát đang giữ trên tab này' }));
    await user.click(screen.getByRole('button', { name: 'Xác minh và đặt mật khẩu' }));
    expect(await screen.findByRole('heading', { name: 'Email đã được xác minh' })).toBeInTheDocument();
    expect(verify).toHaveBeenCalledExactlyOnceWith({
      id: 'test-id', token: 'private-token', displayName: 'Người học',
      password: 'a river runs past my home',
      survey: { purpose: 'HocTap', confidence: null, studyTime: null, topics: ['CongNghe'] },
    });
    expect(readOnboardingDraft().purpose).toBeNull();
  });

  it('shows a recoverable expired-link error', async () => {
    window.history.replaceState({}, '', '/verify-email#id=test-id&token=private-token');
    vi.spyOn(accountApi, 'verify').mockRejectedValue(new ApiError('Liên kết đã hết hạn.', 400));
    render(<App />);
    const user = await fillVerification();
    await user.click(screen.getByRole('button', { name: 'Xác minh và đặt mật khẩu' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Liên kết đã hết hạn.');
    expect(screen.getByRole('link', { name: 'Yêu cầu liên kết mới' })).toHaveAttribute('href', '/resend-verification');
  });

  it('does not let a slow initial session request overwrite a successful login', async () => {
    let resolve!: (session: Session) => void;
    vi.mocked(accountApi.session).mockReturnValue(
      new Promise<Session>((done) => {
        resolve = done;
      }),
    );
    vi.spyOn(accountApi, 'login').mockResolvedValue(authenticated);
    render(<App />);
    const user = await fillLogin();
    await user.click(screen.getByRole('button', { name: 'Đăng nhập' }));
    expect(
      await screen.findByRole('heading', { name: 'Khóa học của bạn' }),
    ).toBeInTheDocument();
    await act(async () => resolve(anonymousSession));
    await waitFor(() =>
      expect(
        screen.getByRole('heading', { name: 'Khóa học của bạn' }),
      ).toBeInTheDocument(),
    );
  });

  it('returns to an allowed protected destination after sign-in', async () => {
    window.history.replaceState({}, '', '/practice');
    vi.spyOn(accountApi, 'login').mockResolvedValue(authenticated);
    render(<App />);
    await screen.findByRole('heading', { name: 'Chào mừng bạn trở lại' });
    const user = await fillLogin();
    await user.click(screen.getByRole('button', { name: 'Đăng nhập' }));
    expect(
      await screen.findByRole('heading', { name: 'Không gian Practice' }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/practice');
  });

  it('offers a session retry without redirecting the user on a network error', async () => {
    window.history.replaceState({}, '', '/account');
    vi.mocked(accountApi.session)
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue(authenticated);
    render(<App />);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Chưa kiểm tra được phiên',
    );
    expect(window.location.pathname).toBe('/account');
    await userEvent.click(screen.getByRole('button', { name: 'Thử lại' }));
    expect(
      await screen.findByRole('heading', { name: 'Chào Người học' }),
    ).toBeInTheDocument();
  });
});
