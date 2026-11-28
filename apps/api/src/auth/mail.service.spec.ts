import nodemailer from 'nodemailer';
import { MailService } from './mail.service.js';

describe('verification email', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });
  function configure() {
    vi.stubEnv('SMTP_HOST', 'smtp.example.test');
    vi.stubEnv('SMTP_PORT', '587');
    vi.stubEnv('SMTP_USER', 'test-user');
    vi.stubEnv('SMTP_PASS', 'test-secret');
    vi.stubEnv('MAIL_FROM', 'sender@example.test');
    vi.stubEnv('WEB_ORIGIN', 'http://localhost:5173');
  }
  it('fails closed when SMTP credentials are missing', () => {
    vi.stubEnv('SMTP_PASS', '');
    expect(() => new MailService().assertConfigured()).toThrow(
      'chưa được cấu hình',
    );
  });
  it('uses TLS, a fixed origin and a token fragment rather than returning a token', async () => {
    configure();
    const sendMail = vi
      .fn()
      .mockResolvedValue({ accepted: ['learner@example.test'] });
    const close = vi.fn();
    vi.spyOn(nodemailer, 'createTransport').mockReturnValue({
      sendMail,
      close,
    } as unknown as ReturnType<typeof nodemailer.createTransport>);
    await new MailService().sendVerification(
      'learner@example.test',
      'some-id',
      'secret-token',
    );
    expect(nodemailer.createTransport).toHaveBeenCalledWith(
      expect.objectContaining({ requireTLS: true, secure: false, port: 587 }),
    );
    expect(sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: { name: '', address: 'learner@example.test' },
        envelope: { from: 'sender@example.test', to: ['learner@example.test'] },
        text: expect.stringContaining(
          'http://localhost:5173/verify-email#id=some-id&token=secret-token',
        ),
      }),
    );
    expect(close).toHaveBeenCalled();
  });
  it('uses implicit TLS on 465 and a separate recovery path', async () => {
    configure();
    vi.stubEnv('SMTP_PORT', '465');
    const sendMail = vi.fn().mockResolvedValue({ accepted: ['learner@example.test'] });
    const transport = vi.spyOn(nodemailer, 'createTransport').mockReturnValue({
      sendMail,
      close: vi.fn(),
    } as unknown as ReturnType<typeof nodemailer.createTransport>);
    await new MailService().sendRecovery('learner@example.test', 'a-test-id', 'test-token');
    expect(transport).toHaveBeenCalledWith(expect.objectContaining({ secure: true, port: 465 }));
    expect(sendMail).toHaveBeenCalledWith(expect.objectContaining({
      text: expect.stringContaining('/reset-password#id=a-test-id&token=test-token'),
    }));
  });
  it('does not expose provider errors or pretend a rejected message was sent', async () => {
    configure();
    vi.spyOn(nodemailer, 'createTransport').mockReturnValue({
      sendMail: vi.fn().mockRejectedValue(new Error('private provider detail')),
      close: vi.fn(),
    } as unknown as ReturnType<typeof nodemailer.createTransport>);
    await expect(
      new MailService().sendVerification('learner@example.test', 'id', 'token'),
    ).rejects.toThrow('Chưa gửi được email');
  });
});
