# Syntaqma

Syntaqma là dự án cá nhân xây dựng website học tiếng Anh, tập trung kỹ năng Viết cho người Việt.

Frontend: React, TypeScript, Vite. Backend: NestJS. Database: MySQL với SQL trực tiếp qua `mysql2/promise`. Bun quản lý thư viện và các lệnh của dự án. Không cần Prisma để chạy hoặc đóng gói.

## Bắt đầu

Tại `C:\Users\lenovo\syntaqma`:

```powershell
bun install
```

Tạo `apps/api/.env` theo mẫu `apps/api/.env.example`, điền tài khoản MySQL và tên database do bạn quản lý. `.env` đang có thì giữ nguyên, không chép mẫu đè lên.

```powershell
bun run db:status
```

- Database mới và trống: `bun run db:migrate`.
- Database đã có cấu trúc: `bun run db:baseline`. Chỉ ghi lịch sử sau khi so sánh cấu trúc với mốc đã tạo từ SQL trên database thử nghiệm; không chạy lại CREATE TABLE trên dữ liệu cũ.
- Nếu không khớp, lệnh dừng. Không xóa bảng hoặc reset dữ liệu để vượt kiểm tra.

Sau khi có lịch sử SQL:

```powershell
bun run db:seed
```

Seed thêm các vai trò, quyền và liên kết nền còn thiếu; giữ ID và mô tả đang có. Không tạo tài khoản hoặc gán quyền quản trị.

Mở hai cửa sổ để chạy:

```powershell
bun run dev:api
```

```powershell
bun run dev:web
```

Mở địa chỉ Vite hiển thị, thường là `http://localhost:5173`. API mặc định ở cổng 3000.

## Tài khoản và xác minh email

Đã có các trang đăng ký, đăng nhập, xác minh/gửi lại email và tài khoản cá nhân. Đăng ký cần SMTP thật; tài khoản chưa xác minh không đăng nhập được. Mật khẩu mới dùng argon2, thư gửi qua Nodemailer.

Điền cấu hình SMTP riêng theo `docs/smtp-setup.md`, giữ bí mật trong `.env`, rồi kiểm tra kết nối:

```powershell
bun run mail:check
```

Đăng nhập SMTP thành công chưa chứng minh thư đã vào hộp thư. Cần đăng ký bằng địa chỉ bạn sở hữu và thử mở thư xác minh. Chi tiết luồng và cấu trúc mã: `docs/account-flow.md`.

## Kiểm tra

```powershell
bun run test:database
bun run test:api
bun run test:e2e
bun run test:auth:integration
bun run test:web
bun run lint:api
bun run lint:web
bun run build:api
bun run build:web
```

`test:e2e` hiện kiểm tra HTTP giới thiệu với kết nối dữ liệu được thay thế trong kiểm thử; không chứng minh MySQL hoạt động. Kiểm tra MySQL thật là lệnh riêng:

```powershell
bun run test:database:integration
```

Cần `TEST_DATABASE_URL` trỏ tới một database riêng, trống, khác database ứng dụng. Cấu hình `SHADOW_DATABASE_URL` cũ được nhận như tên thay thế để dùng lại database thử nghiệm hiện có, không cần Prisma. Lệnh từ chối nếu đã có bảng, tạo bảng kiểm tra rồi chỉ dọn các bảng do nó tạo ra.

Chi tiết: đọc `docs/sql-foundation.md` và `docs/feature-map.md` trong dự án.

## Trạng thái

Đã có trang chủ, khảo sát, nền SQL và luồng tài khoản với xác minh email bắt buộc. API tài khoản được kiểm tra với MySQL thật và adapter thư kiểm thử; kết quả SMTP thật được ghi riêng theo cấu hình thực tế. Học tập, biên soạn, kiểm duyệt, viết, phản hồi và quản trị vẫn đang được chuyển theo danh sách đối chiếu.

## Học Writing 1 Unit 1

Đã có luồng học với ngữ liệu chung, bảy bài và tiến độ riêng theo tài khoản. Xem [hướng dẫn học và nhập nội dung](docs/learning-unit-one.md).
