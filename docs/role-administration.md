# Quản trị vai trò tối thiểu

Triển khai ngày 02/11/2026. Phạm vi Ưu tiên 1: khởi tạo Quản trị viên đầu tiên, tìm tài khoản, gán Giáo viên/Biên tập viên và xem nhật ký. Không đổi schema hoặc migration.

## Khởi tạo Quản trị viên đầu tiên

Tài khoản phải đã đăng ký, xác minh email và đang hoạt động. Chạy tại thư mục gốc Syntaqma; không cần mật khẩu của người dùng.

```text
bun run db:status
bun run admin:bootstrap admin@example.test --reason "Khởi tạo Quản trị viên đầu tiên cho dự án."
```

Lệnh mặc định chỉ xem trước và không ghi dữ liệu. Đọc đúng email/tên tài khoản trả về rồi chạy với `--apply`:

```text
bun run admin:bootstrap admin@example.test --reason "Khởi tạo Quản trị viên đầu tiên cho dự án." --apply
```

`admin@example.test` chỉ là ví dụ; thay bằng email tài khoản có thật đã được chọn. Không đặt mật khẩu hoặc khóa SMTP trong lệnh.

Lệnh khóa hàng VaiTro của QuanTriVien trong giao dịch để hai tiến trình không tạo hai quản trị đầu tiên. Phân công và nhật ký được ghi cùng giao dịch. Chạy lại với chính quản trị đang có không thêm phân công hoặc nhật ký. Nếu hệ thống đã từng có quản trị khác, lệnh từ chối; đây không phải công cụ cấp thêm quản trị hay phục hồi quyền.

## Sử dụng trên website

1. Đăng nhập bằng tài khoản Quản trị viên. Nếu đang đăng nhập, tại `/account` bấm Kiểm tra lại tài khoản để tải quyền mới.
2. Chọn Vào không gian Quản trị viên, hoặc mở `/studio/admin`.
3. Nhập email hoặc tên rồi bấm Tìm kiếm. Danh sách tối đa 30 tài khoản; mặc định là những tài khoản gần đây.
4. Chọn đúng tên/email trong kết quả. Khu vực Phân công hiển thị trạng thái, xác minh email và các vai trò đang có.
5. Chọn Giáo viên hoặc Biên tập viên, nhập lý do 10–500 ký tự rồi bấm Gán vai trò.
6. Kết quả và nhật ký gần đây cập nhật sau khi máy chủ xác nhận thành công. Vai trò đã có không xuất hiện trong lựa chọn gán thêm.

Vai trò cũ được giữ. Một tài khoản có thể đồng thời là Người học, Giáo viên và Biên tập viên. Phiên đăng nhập hiện có nhận quyền mới ở lần kiểm tra máy chủ tiếp theo; ở giao diện có thể bấm Kiểm tra lại tài khoản để nhận các lối vào mới.

Nếu mất kết nối hoặc nhận lỗi trùng, lý do đang nhập vẫn được giữ. Bấm Kiểm tra lại tài khoản để xem trạng thái thực trước khi thử lại. Không đổi tài khoản đang chọn trong lúc yêu cầu gán đang được xử lý.

## API và kiểm tra

| API | Công việc |
| --- | --- |
| GET /api/administration/accounts?q=... | Tìm theo email/tên, trả dữ liệu tối thiểu và vai trò hiện có; không trả mật khẩu hoặc token |
| GET /api/administration/role-events | 20 sự kiện gần nhất: hành động, vai trò, tài khoản đích, người thực hiện, lý do và thời điểm |
| POST /api/administration/accounts/:id/role-assignments | Nhận roleName Giáo viên/Biên tập viên và reason; trả phân công vừa lưu |

Tất cả yêu cầu cần phiên hợp lệ và VAN_HANH_HE_THONG. Yêu cầu ghi kiểm tra nguồn/header ứng dụng. Mã người thực hiện lấy từ phiên, không nhận từ body. Máy chủ kiểm tra lại quyền trong giao dịch, trạng thái/xác minh của tài khoản đích và khóa phân công đang có. Các lần ghi quản trị dùng chung khóa hàng vai trò Quản trị viên. Gán trùng hoặc hai yêu cầu đồng thời cho cùng tài khoản/vai trò chỉ tạo một phân công và một nhật ký. Lỗi ghi nhật ký hủy cả phân công.

Chưa có chức năng kết thúc vai trò, cấp thêm Quản trị viên, khóa tài khoản hoặc phục hồi quản trị trong mốc này. Đây thuộc phần P8 tiếp theo; không mở bằng cách sửa kiểm tra quyền ở frontend.

## Tệp phụ trách

- `apps/api/database/bootstrap-admin.mjs`: xem trước/khởi tạo một lần, lưu nhật ký cục bộ.
- `apps/api/src/administration/administration.controller.ts`: ba API, guard và kiểm tra request.
- `apps/api/src/administration/administration.service.ts`: SQL tìm kiếm, nhật ký và giao dịch gán vai trò.
- `apps/api/src/administration/administration.validation.ts`: vai trò/lý do/từ khóa hợp lệ.
- `apps/web/src/features/administration/AccountSearch.tsx`: tìm và chọn tài khoản.
- `apps/web/src/features/administration/RoleAssignmentForm.tsx`: gán, giữ nội dung khi lỗi và tải lại trạng thái thực.
- `apps/web/src/features/administration/RoleEvents.tsx`: nhật ký gần đây.
- `apps/web/src/features/administration/AdministrationWorkspace.tsx`: ghép các phần, khóa lựa chọn khi đang ghi.

## Kiểm chứng

```text
bun run test:api
bun run test:web
bun run test:administration:integration
```

35 kiểm thử API, 39 kiểm thử web đạt; lint/build đạt. Có 9 nhóm kiểm thử quản trị với HTTP/MySQL thật: xem trước, khởi tạo đồng thời, chặn cấp quản trị thứ hai, xác thực/quyền/nguồn, tìm kiếm ký tự đặc biệt, gán trùng, nhiều vai trò, lỗi nhật ký và thu hồi quyền. Việc mô phỏng lỗi nhật ký dùng ràng buộc CHECK tạm thời chỉ trong database thử do bài kiểm tra tạo và được dọn; không thay cấu hình MySQL hoặc migration. 11 nhóm tài khoản, 9 nhóm học và 2 kiểm thử HTTP nền cũng được kiểm tra lại và đạt.

QA trình duyệt dùng host 127.0.0.1 và database riêng: quản trị được tạo bằng thủ tục mới, tìm người học, gán Giáo viên rồi Biên tập viên, kiểm tra ba sự kiện tương ứng và đăng nhập tài khoản đích để thấy các lối vào mới. Màn hình 390×844 và 320×780 không tràn ngang. Console không có lỗi/cảnh báo trong lượt QA.

Cập nhật Ưu tiên 7, 03/11/2026: đã hoàn thiện bản đầu quản trị vai trò/quyền, thêm gán Quản trị viên/Người học, kết thúc phân công có lý do/xác nhận, lịch sử theo tài khoản và kiểm tra thu hồi chéo. Mô tả tối thiểu phía trên là mốc lịch sử. Xem [quản trị vai trò và quyền](role-management.md).
