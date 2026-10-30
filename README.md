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

## Kiểm tra

```powershell
bun run test:database
bun run test:api
bun run test:e2e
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

Đã có trang chủ, khảo sát và nền SQL. Đăng ký có xử lý service nhưng chưa nối thành API/giao diện tài khoản hoàn chỉnh. Đăng nhập, học tập, biên soạn, kiểm duyệt, viết và phản hồi đang được chuyển theo danh sách đối chiếu; nền SQL chưa phải toàn bộ sản phẩm.
