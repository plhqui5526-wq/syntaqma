# Syntaqma

Syntaqma là dự án cá nhân xây dựng website học tiếng Anh, tập trung kỹ năng Viết cho người Việt.

Frontend: React, TypeScript, Vite. Backend: NestJS. Database: MySQL với SQL trực tiếp qua `mysql2/promise`. Bun quản lý thư viện và các lệnh của dự án. Không cần Prisma để chạy hoặc đóng gói.

## Bắt đầu

Tại `C:\Users\lenovo\syntaqma`:

```powershell
bun install
```

Tạo `apps/api/.env` theo mẫu `apps/api/.env.example`, điền tài khoản MySQL và tên database do bạn quản lý. Nếu đã có file, bổ sung các mục cần thiết vào file đó. Lệnh `bun run dev:api` chạy trong workspace `apps/api`. Biến môi trường mà tiến trình đã nhận được ưu tiên hơn giá trị trong `.env`.

Backend kiểm tra `MFA_ENCRYPTION_KEY` ngay khi khởi động, kể cả ở local. Với CSDL chưa có bí mật MFA đã mã hóa trong `TaiKhoanMfa` hoặc `XacThucTam`, tạo khóa bằng `crypto.randomBytes(32).toString('base64url')` và lưu trực tiếp vào `apps/api/.env`. Định dạng gồm 43 ký tự base64url, không có dấu `=` ở cuối. Khi CSDL đã có dữ liệu MFA mã hóa, dùng lại khóa gốc khi khởi động hoặc phục hồi backup. Giữ khóa trong nơi lưu bí mật và giữ `.env` ngoài Git.

`AI_DATA_POLICY_APPROVED` và `ENABLE_HSTS` có thể để mặc định tắt khi phát triển local. SMTP cần cấu hình khi dùng các luồng gửi email.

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

## Viết và nộp bài

Sau khi hoàn thành các bài của Unit 1, chọn nhiệm vụ viết ở cuối lộ trình. Đã có dàn ý, trình soạn, tự lưu, mở lại, nộp bài chờ phản hồi và lịch sử. Bộ tiêu chí từ dự án cũ được nhập nguyên văn, yêu cầu Word vẫn là 5–6 câu. Đọc [hướng dẫn không gian viết](docs/writing-workspace.md). Khi cài dữ liệu mới: db:migrate → db:seed → content:import → content:rubric. Kiểm thử MySQL riêng bằng test:writing:integration.

## Giáo viên phản hồi

Đã có hàng đợi bài nộp, nhận xét theo đoạn và tiêu chí, lưu nháp, công bố yêu cầu sửa/hoàn thành; người học đọc phản hồi và nộp lại. Xem [hướng dẫn giáo viên](docs/teacher-feedback.md). Kiểm thử MySQL riêng: `bun run test:feedback:integration`.

## Soạn, duyệt và xuất bản bài học

Giáo viên tạo bài trong Unit hiện có, soạn sáu dạng hoạt động, xem trước và gửi duyệt. Biên tập viên ghi chú yêu cầu sửa/phê duyệt rồi xuất bản vào phiên bản khóa học mới. Tiến độ và nội dung của người đang học được giữ nguyên. Xem [hướng dẫn biên soạn](docs/lesson-authoring.md). Kiểm thử MySQL riêng: `bun run test:authoring:integration`.

## Đề viết và bộ tiêu chí

Giáo viên chọn Biên soạn đề viết để tạo nháp trống hoặc kế thừa đề/tiêu chí hiện tại. Biên tập viên chọn Duyệt đề viết, yêu cầu sửa/phê duyệt rồi xuất bản. Bản mới giữ nguyên đề/rubric và bài nộp của người đang học. Có thể để trống tiêu chí hoặc giới hạn câu/từ. Xem [hướng dẫn đề viết và tiêu chí](docs/writing-authoring.md). Kiểm thử MySQL: `bun run test:writing-authoring:integration`.

Cập nhật Ưu tiên 6, 03/11/2026: đã rà soát chung kiểm duyệt/xuất bản bài học và đề viết; sửa tên bản nháp chưa gửi xuất hiện trong danh sách duyệt, nhãn bài học đã xuất bản, ngữ liệu của lần gửi và xác nhận Unit đích. Kiểm tra xuất bản bài học/đề viết đồng thời đạt. Xem [kiểm duyệt và xuất bản](docs/editorial-publication.md) và [lộ trình hiện tại](docs/roadmap.md).

Cập nhật Ưu tiên 7, 03/11/2026: đã hoàn thiện bản đầu quản trị vai trò/quyền, thêm gán Quản trị viên/Người học, kết thúc phân công có lý do/xác nhận, lịch sử theo tài khoản và kiểm tra thu hồi chéo. Mô tả tối thiểu phía trên là mốc lịch sử. Xem [quản trị vai trò và quyền](docs/role-management.md).

Cập nhật Ưu tiên 8, 03/11/2026: đã rà soát bảo vệ dữ liệu đang nhập, giữ nhận xét đoạn chưa thêm, bản khôi phục khác phiên bản, chặn Back/Forward khi học, tách lỗi dự phòng khỏi lưu máy chủ và giữ trình soạn khi kiểm tra phiên. Ghi chú duyệt gắn với lần gửi. Chi tiết tại [bảo vệ bản nháp](docs/draft-protection.md).

Cập nhật Chặng D, 04/11/2026: bài nộp/nội dung gửi duyệt đi qua Quản trị viên để phân công trước khi Giáo viên/Biên tập viên xử lý. Không còn tự nhận việc từ hàng chờ chung. Có deadline, lịch sử và đổi người phụ trách. Xem [phân công công việc](docs/work-assignments.md).

Cập nhật Chặng E, 04/11/2026: mở Tổng quan trong từng không gian nhân sự để xem số liệu tháng. Quản trị viên có báo cáo toàn đội ngũ, từng nhân sự và học viên không hoạt động. Xem [thống kê vận hành](docs/operations-reports.md). Kiểm thử MySQL riêng: `bun run test:reports:integration`.

## Kiểm tra và trình bày cục bộ — Chặng F

`bun run verify:demo` chạy bộ nghiệm thu, lưu kết quả vào `artifacts/verification/latest.json`. `bun run demo:local` tạo bản trình bày riêng ở `http://127.0.0.1:5190/login`, đăng nhập bình thường bằng tài khoản mẫu; tắt Ctrl+C để dọn database thử. Hai lệnh cần database thử riêng và trống, không chạy đồng thời. Xem [hướng dẫn trình bày](docs/demo-guide.md) và [phạm vi nghiệm thu](docs/release-readiness.md).
