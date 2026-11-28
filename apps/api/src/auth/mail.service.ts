import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import nodemailer from 'nodemailer';
import { webOrigin } from './auth.config.js';
import { mailbox } from './auth.validation.js';

@Injectable()
export class MailService {
  private settings() {
    const { SMTP_HOST, SMTP_USER, SMTP_PASS, MAIL_FROM } = process.env;
    const port = Number(process.env.SMTP_PORT ?? 587);
    if (
      !SMTP_HOST ||
      !SMTP_USER ||
      !SMTP_PASS ||
      !MAIL_FROM ||
      !mailbox(MAIL_FROM) ||
      ![465, 587, 2525].includes(port)
    ) {
      throw new ServiceUnavailableException(
        'Dịch vụ gửi email chưa được cấu hình. Vui lòng thử lại sau.',
      );
    }
    return {
      host: SMTP_HOST,
      port,
      secure: port === 465,
      requireTLS: true,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    };
  }

  assertConfigured(): void {
    this.settings();
    webOrigin();
  }

  async sendVerification(
    email: string,
    id: string,
    token: string,
  ): Promise<void> {
    await this.sendLink(email, id, token, false);
  }

  async sendRecovery(email: string, id: string, token: string): Promise<void> {
    await this.sendLink(email, id, token, true);
  }

  private async sendLink(email: string, id: string, token: string, recovery: boolean) {
    const recipient = mailbox(email);
    const sender = mailbox(process.env.MAIL_FROM ?? '');
    if (!recipient || !sender) {
      throw new ServiceUnavailableException('Chưa gửi được email. Vui lòng thử lại sau.');
    }
    const transport = nodemailer.createTransport(this.settings());
    const link = new URL(recovery ? '/reset-password' : '/verify-email', webOrigin());
    // The browser fragment is not sent in the first HTTP request or Referer.
    link.hash = new URLSearchParams({ id, token }).toString();
    try {
      const result = await transport.sendMail({
        from: { name: 'Syntaqma', address: sender },
        to: { name: '', address: recipient },
        envelope: { from: sender, to: [recipient] },
        subject: recovery ? 'Đặt lại mật khẩu Syntaqma' : 'Xác minh email của bạn trên Syntaqma',
        text: `Mở liên kết để ${recovery ? 'đặt lại' : 'xác minh email và đặt'} mật khẩu:\n${link.toString()}\n\nLiên kết có hiệu lực 30 phút và dùng một lần. Nếu bạn không yêu cầu, hãy bỏ qua thư này.`,
      });
      if (!result.accepted.length) throw new Error('Recipient not accepted');
    } catch {
      throw new ServiceUnavailableException(
        'Chưa gửi được email. Vui lòng thử lại sau.',
      );
    } finally {
      transport.close();
    }
  }
}
