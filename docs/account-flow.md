# Tài khoản và xác minh email thật

Ngày triển khai: 30/10/2026.

## Luồng sử dụng

Khảo sát → tạo tài khoản → nhận email → mở liên kết và bấm xác minh → đăng nhập → trang tài khoản → đăng xuất.

Đăng ký lưu câu trả lời khảo sát và vai trò Người học trong cùng giao dịch. Tài khoản ở trạng thái `ChoXacMinhEmail`, chưa có phiên đăng nhập. Chỉ xác minh thành công mới đặt trạng thái hoạt động và thời điểm xác minh.

## Frontend

- Các trang: `/register`, `/login`, `/verify-email`, `/resend-verification`, `/account`.
- `AuthPage` xử lý biểu mẫu đăng ký/đăng nhập; mỗi chế độ có key riêng để không giữ nhầm trạng thái khi chuyển trang.
- `AccountProvider` kiểm tra phiên lúc mở ứng dụng, giữ trạng thái tài khoản và bỏ qua kết quả tải cũ đến sau đăng nhập/đăng xuất.
- `accountApi` gọi API; helper HTTP dùng cookie và một header riêng để máy chủ nhận yêu cầu từ giao diện.
- Mật khẩu không lưu trong localStorage/sessionStorage. Lỗi đăng ký giữ câu trả lời khảo sát; lỗi đăng nhập giữ biểu mẫu; lỗi đăng xuất giữ tài khoản đang mở.
- Liên kết email mang mã ở fragment `#...`; trang đọc mã rồi xóa fragment khỏi thanh địa chỉ. Người dùng bấm xác minh; tải trang hoặc trình quét liên kết không tự kích hoạt tài khoản.

## Backend

| API | Hành vi |
| --- | --- |
| POST /api/auth/register | Kiểm tra dữ liệu, tạo tài khoản chờ và gửi thư; trả trạng thái chờ, không trả mã xác minh/session |
| POST /api/auth/verify-email | Kiểm tra liên kết, kích hoạt đúng một lần |
| POST /api/auth/resend-verification | Tạo liên kết mới cho tài khoản chờ, thu hồi liên kết cũ, giới hạn mỗi tài khoản một lần/phút |
| POST /api/auth/login | Kiểm tra mật khẩu, trạng thái và email đã xác minh; tạo cookie phiên |
| GET /api/auth/session | Trả tài khoản hiện tại hoặc trạng thái chưa đăng nhập |
| GET /api/auth/me | Ví dụ API hồ sơ bắt buộc có phiên hợp lệ |
| POST /api/auth/logout | Thu hồi phiên trong MySQL rồi xóa cookie |

- `AuthService`: đăng ký và kiểm tra đăng nhập bằng SQL trực tiếp.
- `EmailVerificationService`: phát hành, gửi lại và xác nhận mã.
- `SessionService`: tạo/đọc/thu hồi phiên và tải quyền hiện tại từ MySQL.
- `MailService`: gửi thư bằng Nodemailer qua SMTP có TLS; không có chế độ bỏ qua xác minh.
- `SessionAuthGuard`, `RequirePermissions`, `PermissionGuard`: công cụ bảo vệ các API của nhóm học/viết/quản trị sẽ nối tiếp.
- `AuthRequestGuard`: chặn nguồn ngoài và yêu cầu thiếu header của giao diện; giới hạn thử theo IP/đường dẫn. Bộ đếm này ở một tiến trình, chưa phải cơ chế dùng chung cho nhiều máy chủ.

## Mật khẩu và dữ liệu

- Mật khẩu mới dùng thư viện argon2 với Argon2id. Hai hàm chính là hash và verify, không tự viết thuật toán.
- Đọc được chuỗi scrypt cũ trong helper riêng. Đăng nhập thành công với mật khẩu cũ sẽ nâng hash lên Argon2id.
- Mã xác minh: ngẫu nhiên 32 byte, lưu SHA-256, hết hạn 30 phút và dùng một lần. Có ID riêng để tra cứu; mã thô chỉ nằm trong thư, không trả qua API hoặc ghi log.
- Phiên: token ngẫu nhiên, chỉ lưu hash trong MySQL. Cookie HttpOnly, SameSite=Lax, Secure khi WEB_ORIGIN dùng HTTPS. Mặc định 7 ngày; SESSION_TTL_DAYS cho phép 1–90.
- Phiên lưu dấu IP đã băm, user agent và lần cuối sử dụng; quyền được đọc lại mỗi yêu cầu nên thu hồi phân công có tác dụng ở yêu cầu kế tiếp.
- Kết nối ứng dụng và công cụ SQL dùng UTC cho thời gian phiên/mã xác minh.
- Dùng lại 38 bảng hiện có, không thêm migration hoặc reset database.

## Gửi thư lỗi

Thiếu cấu hình SMTP: đăng ký dừng trước khi tạo tài khoản và trả lỗi dịch vụ chưa sẵn sàng.

SMTP từ chối hoặc mất kết nối sau khi tài khoản đã được tạo: giữ tài khoản chờ, trả `emailSent: false`; giao diện hướng dẫn gửi lại. Không đánh dấu đã xác minh, không tự đăng nhập và không khẳng định thư đã đến hộp thư. Phản hồi gửi lại dùng thông điệp chung cho địa chỉ không tồn tại/đã xác minh/còn chờ.

## Kiểm tra

`bun run test:api`, `bun run test:web`, `bun run test:e2e`, `bun run test:auth:integration`.

Kiểm thử tích hợp dùng MySQL thật trên database riêng và thay riêng adapter gửi thư; xác nhận được toàn bộ quy tắc tài khoản, không chứng minh Brevo gửi vào hộp thư thật. Mọi bảng thử được dọn sau khi chạy. Phần thư thật cần cấu hình của chủ tài khoản và kiểm tra riêng.

Tham khảo thư viện: [node-argon2](https://github.com/ranisalt/node-argon2), [Nodemailer SMTP](https://nodemailer.com/smtp). Tham khảo quy tắc cookie/mã một lần: [OWASP CSRF](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html), [OWASP token guidance](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html).

## Kết quả gửi thư thật trên máy hiện tại

Ngày 30/10/2026: đăng nhập SMTP Brevo đạt; API đăng ký tạo tài khoản thử tạm và SMTP chấp nhận thư gửi tới MAIL_FROM. Chủ hộp thư xác nhận đã nhận thư và bấm xác minh trên website. Sau đó kiểm tra MySQL xác nhận tài khoản hoạt động, đăng nhập/đọc lại phiên/đăng xuất đạt. Đã dọn riêng tài khoản thử và các dữ liệu liên quan; email có thể dùng để đăng ký tài khoản thật.

SMTP được thử tới đúng địa chỉ người gửi đã xác minh. Chưa kiểm tra mọi nhà cung cấp hộp thư hoặc triển khai công khai. WEB_ORIGIN hiện dùng localhost nên liên kết được mở trên máy đang chạy dự án.
