# Chọn và cấu hình SMTP cho Syntaqma

Kiểm tra tài liệu nhà cung cấp ngày 30/10/2026. Lựa chọn: Brevo SMTP, gói Free, phù hợp giai đoạn nộp môn học và dùng thử nhỏ. Không có dịch vụ tốt nhất cho mọi hoàn cảnh.

## So sánh ngắn

| Dịch vụ | Điểm phù hợp | Giới hạn/công việc cần làm |
| --- | --- | --- |
| Brevo | Gói Free gồm thư giao dịch, SMTP và 300 lượt gửi/ngày; không yêu cầu thẻ cho gói này | Xác minh người gửi, có thể cần hoàn tất kích hoạt tài khoản; hạn mức theo ngày; cần xác thực tên miền riêng để cải thiện khả năng vào hộp thư khi vận hành |
| Resend | Tài liệu cho lập trình viên rõ; SMTP và API | SMTP yêu cầu tên miền đã xác thực; Free hiện 100 thư/ngày, 3.000 thư/tháng |
| Gmail SMTP | Có thể tận dụng tài khoản Google đang có cho thử nghiệm nhỏ | Mật khẩu ứng dụng cần xác minh hai bước, có thể bị hạn chế ở tài khoản trường/công ty; gắn việc gửi thư ứng dụng với tài khoản Google; Google ưu tiên OAuth khi hỗ trợ |

Nguồn: [Brevo Free](https://help.brevo.com/hc/en-us/articles/208589409-About-Brevo-s-pricing-plans), [Resend SMTP](https://resend.com/docs/send-with-smtp), [hạn mức Resend](https://resend.com/docs/knowledge-base/account-quotas-and-limits), [Google app passwords](https://support.google.com/accounts/answer/185833?hl=en).

## Các bước chủ tài khoản thực hiện

1. Tạo [tài khoản Brevo miễn phí](https://onboarding.brevo.com/) và hoàn thành yêu cầu xác nhận/kích hoạt của Brevo. Không cần mua gói để bắt đầu thử ở hạn mức Free.
2. Vào Settings → Senders, Domains, IPs → Senders. Thêm người gửi có tên Syntaqma và email bạn sở hữu. Nhập mã Brevo gửi đến địa chỉ đó để xác minh. Xem [hướng dẫn người gửi](https://help.brevo.com/hc/en-us/articles/208836149-Create-a-new-sender-From-name-and-From-email).
3. Vào Settings → SMTP & API → SMTP. Sao chép chính xác trường Login và tạo SMTP Key dành cho Syntaqma. Login có thể là địa chỉ do Brevo sinh; SMTP Key khác API Key và mật khẩu đăng nhập Brevo. Xem [hướng dẫn SMTP](https://help.brevo.com/hc/en-us/articles/7924908994450-Send-transactional-emails-using-Brevo-SMTP).
4. Điền trực tiếp ba giá trị vào `C:\Users\lenovo\syntaqma\apps\api\.env`:

```dotenv
SMTP_USER=login_smtp_cua_ban
SMTP_PASS=smtp_key_cua_ban
MAIL_FROM=email_nguoi_gui_da_xac_minh
```

Giữ nguyên DATABASE_URL/SHADOW_DATABASE_URL đang có. Không gửi SMTP Key vào chat, không đưa .env vào Git và không đặt các giá trị này trong mã giao diện.

Các giá trị không bí mật dùng cho máy hiện tại:

```dotenv
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
WEB_ORIGIN=http://localhost:5173
SESSION_TTL_DAYS=7
```

WEB_ORIGIN phải đúng địa chỉ giao diện mà người nhận mở được. Khi gửi cho người khác ngoài máy này, localhost không truy cập được từ máy của họ; cần địa chỉ website HTTPS đã triển khai. Nodemailer yêu cầu STARTTLS trên cổng 587.

## Kiểm tra kết nối trước

Tại thư mục dự án:

```powershell
bun run mail:check
```

Lệnh chỉ xác nhận kết nối và đăng nhập SMTP, không gửi thư và chưa xác nhận người gửi được Brevo cho phép. Để kiểm tra nhận thư: chạy web/API, tự đăng ký bằng email nhận thư bạn sở hữu, mở email và xác minh, rồi đăng nhập. Kiểm tra cả hộp thư rác.

SMTP chấp nhận thư không đồng nghĩa hộp thư đích đã nhận. Nếu không nhận, kiểm tra log gửi trong Brevo, trạng thái người gửi, hạn mức và điều kiện kích hoạt. Với tên miền riêng, xác thực DKIM/DMARC theo hướng dẫn của Brevo. Địa chỉ Gmail/Yahoo không cho bạn tự xác thực tên miền của họ; Brevo có thể hiển thị cảnh báo và khả năng vào hộp thư cần được thử thực tế.

## Đổi nhà cung cấp sau này

Mã ứng dụng dùng SMTP tiêu chuẩn. Có thể đổi SMTP_HOST/PORT/USER/PASS và người gửi phù hợp mà không đổi luồng đăng ký, dữ liệu xác minh hoặc phiên đăng nhập. Chỉ dùng kết nối TLS và nhà cung cấp mà bạn quản lý tài khoản.
