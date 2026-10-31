import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import nodemailer from 'nodemailer';
import { webOrigin } from './auth.config.js';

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
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(MAIL_FROM) ||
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
    const transport = nodemailer.createTransport(this.settings());
    const link = new URL('/verify-email', webOrigin());
    // The browser fragment is not sent in the first HTTP request or Referer.
    link.hash = new URLSearchParams({ id, token }).toString();
    try {
      const result = await transport.sendMail({
        from: { name: 'Syntaqma', address: process.env.MAIL_FROM! },
        to: email,
        subject: 'Xác minh email của bạn trên Syntaqma',
        text: `Bạn vừa đăng ký tài khoản Syntaqma.\n\nMở liên kết rồi bấm Xác minh email:\n${link.toString()}\n\nLiên kết có hiệu lực 30 phút và dùng một lần. Nếu không đăng ký, bạn có thể bỏ qua thư này.`,
      });
      if (!result.accepted.length) throw new Error('Recipient not accepted');
    } catch {
      throw new ServiceUnavailableException(
        'Chưa gửi được email xác minh. Vui lòng thử gửi lại sau.',
      );
    } finally {
      transport.close();
    }
  }
}
