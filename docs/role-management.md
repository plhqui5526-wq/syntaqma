# Ưu tiên 7 — Quản trị vai trò và quyền

Triển khai ngày 03/11/2026, nối tiếp phần tối thiểu của Ưu tiên 1. Dùng SQL trực tiếp và các bảng có sẵn; không thêm migration hoặc thay đổi các vai trò của tài khoản thật trong quá trình triển khai.

## Cách dùng

1. Đăng nhập bằng tài khoản có quyền Quản trị hệ thống, mở `/studio/admin`.
2. Tìm theo email/tên, chọn đúng tài khoản. Trang đọc lại tài khoản bằng mã chính xác trước khi cho thay đổi, hiển thị trạng thái/xác minh email, vai trò đang có, quyền hiện tại và các phân công.
3. Gán vai trò: chọn Người học, Giáo viên, Biên tập viên hoặc Quản trị viên còn thiếu; nhập lý do 10–500 ký tự. Bấm Gán vai trò, đối chiếu email/vai trò/lý do trong hộp xác nhận, rồi Xác nhận gán vai trò. Tài khoản đích phải hoạt động và đã xác minh email.
4. Kết thúc vai trò: chọn đúng phân công, nhập lý do 10–500 ký tự rồi xác nhận. Có thể Quay lại trước khi xác nhận. Phân công chuyển sang đã kết thúc, ghi thời điểm; tài khoản và dữ liệu đã tạo được giữ nguyên.
5. Xem mục Phân công đã kết thúc và nhật ký của tài khoản đang chọn. Nhật ký ghi hành động, vai trò, tài khoản đích, người thực hiện, lý do, thời điểm. Có nút chuyển sang nhật ký toàn hệ thống.
6. Sau khi kết thúc, có thể gán lại cùng vai trò. Đây là phân công mới; bản cũ và lịch sử vẫn còn. Yêu cầu kết thúc cũ không thể kết thúc phân công mới.
7. Nếu mất kết nối, lý do vẫn được giữ. Bấm Kiểm tra lại tài khoản, hoặc Kiểm tra trạng thái phân công ngay trong hộp kết thúc, để đọc kết quả thực trước khi thử lại. Không kết luận thất bại chỉ từ việc mất phản hồi.
8. Mục Vai trò và quyền đọc cấu hình thật từ máy chủ, có mô tả quyền của cả bốn vai trò. Đây là màn xem, chưa có công cụ sửa ma trận quyền.

## Điều kiện bảo vệ

- Tất cả API quản trị yêu cầu phiên hợp lệ và VAN_HANH_HE_THONG. Yêu cầu ghi kiểm tra nguồn/header; người thực hiện lấy từ phiên, không nhận từ body.
- Gán/kết thúc dùng chung khóa hàng Quản trị viên với thủ tục khởi tạo. Kiểm tra lại quyền của người thực hiện bằng dữ liệu hiện hành bên trong giao dịch, sau khi chờ khóa.
- Không tự kết thúc vai trò Quản trị viên. Khi kết thúc của người khác, hệ thống phải còn ít nhất một Quản trị viên đang hoạt động, đã xác minh email và có phân công hiệu lực.
- Hai quản trị viên đồng thời thu hồi quyền của nhau được xử lý tuần tự. Sau khi người thứ nhất bị thu hồi, thao tác đang chờ của người đó không còn được phép ghi; luôn còn một quản trị viên.
- Kết thúc đúng mã phân công và đúng tài khoản đích. Gửi trùng trả xung đột, không tạo thêm nhật ký. Khi gán lại dùng mã phân công mới và khóa hiệu lực mới.
- Phân công hết hạn theo thời gian có thể đóng để giải phóng khóa trước khi gán lại; không xóa lịch sử.
- Cập nhật phân công và ghi nhật ký trong cùng giao dịch. Lỗi nhật ký hủy thay đổi quyền.
- API tải lại quyền mỗi yêu cầu, nên phiên đang đăng nhập mất quyền tương ứng từ yêu cầu tiếp theo. Các quyền đến từ vai trò còn lại được giữ. Ở giao diện, nút Kiểm tra lại quyền truy cập tải lại menu/quyền; không cần đăng xuất/đăng nhập để máy chủ áp dụng thay đổi.

## API

| API | Công việc |
| --- | --- |
| GET /api/administration/accounts?q=... | Tìm tối đa 30 tài khoản |
| GET /api/administration/accounts/:id | Tài khoản chính xác, quyền hiện tại, tối đa 100 phân công, ưu tiên chưa kết thúc |
| GET /api/administration/roles | Vai trò, mô tả và các quyền được cấp |
| GET /api/administration/role-events | 20 thay đổi toàn hệ thống gần nhất |
| GET /api/administration/role-events?accountId=... | 50 thay đổi gần nhất của một tài khoản |
| POST /api/administration/accounts/:id/role-assignments | Gán vai trò, yêu cầu roleName và reason |
| POST /api/administration/accounts/:id/role-assignments/:assignmentId/end | Kết thúc phân công, yêu cầu reason |

Các phản hồi riêng đặt no-store; không trả mật khẩu, token hoặc bí mật cấu hình. Tên quyền kỹ thuật được đổi thành nhãn tiếng Việt trên giao diện.

## Tệp phụ trách

| Công việc | Tệp |
| --- | --- |
| Kiểm tra vai trò/lý do/mã | apps/api/src/administration/administration.validation.ts |
| Đường dẫn và phân quyền | apps/api/src/administration/administration.controller.ts |
| SQL vai trò/quyền, phân công, giao dịch và nhật ký | apps/api/src/administration/administration.service.ts |
| Tải tài khoản chính xác và cập nhật sau thao tác | apps/web/src/features/administration/AccountAccess.tsx |
| Gán và xác nhận | apps/web/src/features/administration/RoleAssignmentForm.tsx |
| Kết thúc, giữ lý do khi lỗi, trạng thái và lịch sử phân công | apps/web/src/features/administration/RoleEndForm.tsx |
| Bảng quyền vai trò, nhật ký theo tài khoản/toàn hệ thống | apps/web/src/features/administration/RoleCatalog.tsx, RoleEvents.tsx |
| Hộp thoại có điều hướng bàn phím qua cả ô nhập | apps/web/src/features/writing/WritingDialog.tsx |

## Kiểm chứng và giới hạn

15 nhóm kiểm thử quản trị HTTP/MySQL thật đạt: khởi tạo, quyền/nguồn, tìm kiếm an toàn, gán trùng/đồng thời, nhiều vai trò, lỗi nhật ký khi gán/kết thúc, xem quyền/lịch sử, thu hồi ngay trên phiên cũ, gán lại/không xóa lịch sử, phân công hết hạn, cấm tự gỡ/quản trị cuối cùng, cấp thêm quản trị và thu hồi chéo đồng thời. Dùng database thử riêng trống và dọn sau khi chạy.

43 kiểm thử API và 65 kiểm thử giao diện đạt, bao gồm luồng viết, phản hồi và kiểm duyệt đang có. Lint/build API và web đạt. QA trình duyệt với hai tài khoản tạm trong database riêng: cấp Giáo viên, xác nhận, kết thúc có lý do, xem quyền học còn lại và lịch sử gán/kết thúc; kiểm tra nút tự gỡ quản trị bị chặn.

Danh sách hiện có giới hạn nêu trên, chưa phân trang hoặc xuất nhật ký. Khóa/xóa tài khoản, đặt lại mật khẩu và sửa cấu hình quyền theo vai trò vẫn thuộc các bước khác. Thủ tục bootstrap tiếp tục chỉ khởi tạo quản trị đầu tiên, không dùng để phục hồi quyền đã thu hồi.
