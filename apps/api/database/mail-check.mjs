import { config } from 'dotenv';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';
config({
  path: fileURLToPath(new URL('../.env', import.meta.url)),
  quiet: true,
});
const { SMTP_HOST, SMTP_USER, SMTP_PASS, MAIL_FROM } = process.env;
if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
  console.error('Chưa đủ SMTP_HOST, SMTP_USER và SMTP_PASS. Không gửi thư.');
  process.exitCode = 1;
} else {
  const port = Number(process.env.SMTP_PORT ?? 587);
  const transport = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    requireTLS: true,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    connectionTimeout: 10000,
    socketTimeout: 15000,
  });
  try {
    await transport.verify();
    console.log(
      'Kết nối SMTP và đăng nhập thành công. Chưa gửi thư; cần thử nhận thư để kiểm tra địa chỉ người gửi.',
    );
    if (!MAIL_FROM)
      console.log(
        'Còn thiếu MAIL_FROM: xác minh một địa chỉ email bạn sở hữu trong Brevo, rồi điền địa chỉ đó.',
      );
  } catch (error) {
    const code =
      typeof error.code === 'string' && /^[A-Z_]+$/.test(error.code)
        ? error.code
        : 'UNKNOWN';
    const response = Number.isInteger(error.responseCode)
      ? error.responseCode
      : '';
    console.error(
      `Chưa kết nối/đăng nhập được SMTP (${code} ${response}). Kiểm tra SMTP Login, SMTP Key, cổng và trạng thái tài khoản Brevo.`,
    );
    process.exitCode = 1;
  } finally {
    transport.close();
  }
}
