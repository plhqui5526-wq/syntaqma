# Ưu tiên 4 — Soạn bài học, duyệt và xuất bản

Ngày triển khai 03/11/2026. Phạm vi đã chốt: Giáo viên soạn bài học → Biên tập viên duyệt → xuất bản lên lộ trình.

## Cách dùng

1. Quản trị viên cấp vai trò Giáo viên và Biên tập viên cho hai tài khoản đã xác minh. Một người có cả hai vai trò vẫn không được tự duyệt/xuất bản bài của mình.
2. Giáo viên vào `/studio/teacher`, chọn Biên soạn bài học. Chọn Unit đích trong phiên bản khóa học hiện hành, bấm Tạo bài học mới.
3. Nhập tên, mục tiêu, mô tả, thời lượng. Thêm các hoạt động theo thứ tự. Bản đầu hỗ trợ đủ sáu dạng đang dùng trong Writing 1: đọc, trắc nghiệm, xác định thông tin, điền, sửa lỗi, sắp xếp nhóm từ.
4. Mỗi lần chọn một hoạt động để soạn hoặc xem trước. Có thể đổi thứ tự, xóa hoặc thêm hoạt động. Chọn câu ngữ liệu liên quan bằng các ô chọn; Unit giữ ngữ liệu chung đang có.
5. Đọc: các đoạn cách nhau một dòng trống. Trắc nghiệm: nhập các lựa chọn và chọn đáp án. Điền/xác định/sửa lỗi: một đáp án rõ ràng. Sắp xếp: nhập các nhóm hiển thị rồi chọn nhóm đúng cho từng vị trí.
6. Xem trước dùng lại ActivityAnswer của người học, có kiểm tra thử. Phần đáp án chỉ có trong không gian soạn/duyệt được phân quyền.
7. Bấm Lưu nháp bài học. Mục Kiểm tra bản đã lưu liệt kê lỗi cấu trúc. Nội dung chưa đầy đủ vẫn lưu nháp được, nhưng không gửi duyệt được. Gửi duyệt sẽ lưu các thay đổi hiện tại trước rồi tạo bản chụp cố định và khóa sửa.
8. Biên tập viên vào `/studio/editor`, mở bài đã gửi, xem trước từng hoạt động và lịch sử. Nhập ghi chú, chọn Yêu cầu chỉnh sửa hoặc Phê duyệt. Bản đang sửa của tác giả không thay thế bản đã gửi mà người duyệt đang xem.
9. Sau yêu cầu sửa, Giáo viên mở lại bản nháp, đọc ghi chú, sửa và gửi lần hai. Cả hai bản gửi và quyết định đều còn trong lịch sử.
10. Sau phê duyệt, Biên tập viên bấm Xuất bản lên lộ trình và xác nhận. Hệ thống thêm bài ở cuối Unit trong một phiên bản khóa học mới; nhiệm vụ viết vẫn ở cuối Unit sau các bài học.

## Phiên bản và tiến độ

- Người đã có hành trình tiếp tục phiên bản khóa học hiện tại, với cùng mã bài, nội dung, đáp án và tiến độ. Không tự chuyển hoặc tính lại tiến độ của họ.
- Người mới bắt đầu khóa học được chọn phiên bản xuất bản mới nhất. Lộ trình mới gồm toàn bộ nội dung đã có và bài mới. Bài mới vẫn theo quy tắc học tuần tự.
- Khi xuất bản, chỉ sao chép nội dung khóa/Unit/ngữ liệu/bài/đáp án/nhiệm vụ viết và bộ quy tắc tương ứng. Không sao chép hồ sơ viết hoặc hành trình/tiến độ người học.
- Bộ tiêu chí nhiệm vụ viết vẫn liên kết bản hiện có; giới hạn câu/từ và yêu cầu nguồn được giữ. Bài mới có mục tiêu trong ghi chú công khai.
- Mỗi lần gửi chỉ có một quyết định và một lần xuất bản. Gửi lại cùng thao tác không tạo bài trùng. Hai bài khác nhau cùng xuất bản được tuần tự hóa theo khóa học để phiên bản mới nhất giữ cả hai bài.
- Sao chép nội dung, thêm bài và ghi nhận xuất bản trong cùng giao dịch. Bất kỳ bước nào lỗi sẽ hủy toàn bộ lần xuất bản.

## Lưu nháp và phân quyền

API soạn yêu cầu BIEN_SOAN_NOI_DUNG, kiểm tra tác giả trên từng bản nháp. API duyệt/xuất bản yêu cầu KIEM_DUYET_NOI_DUNG và cấm tự duyệt/xuất bản. GET chỉ trả nội dung đã gửi cho người duyệt; bản nháp chưa gửi không có trong hàng đợi. Các thay đổi kiểm tra nguồn yêu cầu; kết quả đặt no-store.

Mỗi lần lưu kiểm tra phiên bản và mã lưu. Lỗi mạng/xung đột giữ chữ trong giao diện và dự phòng theo tài khoản/tab. Rời trang, Back/Forward, đi tới Tài khoản hoặc về danh sách khi chưa lưu có cảnh báo. Khi xung đột, có lựa chọn lấy bản máy chủ hoặc chủ động giữ bản đang nhập trên phiên bản mới rồi lưu. Dự phòng không thay cho bản đã lưu trên máy chủ. Sau tải lại, mở lại bài từ danh sách.

Lưu tay bằng nút Lưu nháp bài học; chưa tự lưu theo thời gian. Ghi chú quyết định được giữ trong tab đến khi gửi quyết định thành công. Bản đã duyệt/đã xuất bản được giữ cố định.

## Mã và API

| Trách nhiệm | Tệp |
| --- | --- |
| Cấu trúc dữ liệu, điều kiện sẵn sàng | apps/api/src/authoring/authoring.validation.ts |
| Tác giả, bản nháp, gửi, lịch sử, quyết định | apps/api/src/authoring/authoring.service.ts |
| Sao chép phiên bản và thêm bài công khai/đáp án riêng | apps/api/src/authoring/publication.ts |
| Đường dẫn và phân quyền | apps/api/src/authoring/authoring.controller.ts |
| Danh sách, soạn, lưu/khôi phục, gửi, duyệt/xuất bản | apps/web/src/features/authoring/AuthoringWorkspace.tsx |
| Biểu mẫu sáu hoạt động và xem trước | apps/web/src/features/authoring/ActivityEditor.tsx |
| Kiểm tra cấu trúc phản hồi và gọi API | apps/web/src/features/authoring/api.ts |
| Bổ sung cột không sửa migration cũ | apps/api/database/migrations/005_lesson_authoring.sql |

API soạn: GET `/api/authoring/lessons/contexts`, GET/POST `/api/authoring/lessons`, GET `/api/authoring/lessons/:id`, POST `/:id/save`, POST `/:id/submit`.

API duyệt: GET `/api/editorial/lessons`, GET `/api/editorial/lessons/:id`, POST `/:id/decision`, POST `/:id/publish`.

Migration 005 thêm Unit đích, JSON nội dung biên soạn, mã lưu vào BanNhapBaiHoc. Dùng lại các bảng LanGuiDuyetBaiHoc, QuyetDinhDuyetBaiHoc và XuatBanBaiHoc để giữ lịch sử. Hai bộ đếm phiên bản metadata/hoạt động tăng cùng nhau khi lưu biểu mẫu này. Các bảng nền cũ không bị xóa.

## Kiểm tra và giới hạn

9 nhóm kiểm tra MySQL: quyền/nguồn yêu cầu; tạo trùng/đồng thời; sở hữu; điều kiện gửi và sáu dạng hoạt động; khóa bản gửi/cấm tự duyệt; yêu cầu sửa và bản chụp; hủy giao dịch khi lỗi xuất bản; xuất bản trùng/đồng thời; bảo toàn danh mục và tiến độ người học cũ; người mới học qua cả bảy bài sao chép và bài mới; đáp án không lộ; thu hồi quyền. Database kiểm thử riêng phải trống và được dọn sau khi chạy.

53 kiểm tra giao diện và 38 kiểm tra máy chủ đạt. QA trình duyệt bằng tài khoản thử riêng: tạo bài trong Unit 1, soạn đọc + điền, trả lời thử, lưu/tải lại, gửi, đổi tài khoản sang Biên tập viên, duyệt và xuất bản. Không xuất bản nội dung thử vào database chính.

Giới hạn: thêm bài mới vào Unit đã có; chưa có màn hình tạo khóa/Unit, sửa hoặc thu hồi bài đã xuất bản, chuyển người học sang phiên bản mới, tìm kiếm/phân trang danh sách hơn 100 bản. Nhập tiếp tài liệu Units 2–9 và biên soạn/duyệt đề viết, bộ tiêu chí là các phần riêng còn trong danh sách phát triển, không tính là đã hoàn tất ở bước này. Dạng phản tư mở của mã cũ chưa được đưa vào trình học đóng hiện tại; bản này chỉ xuất bản sáu dạng đang được hệ thống học/chấm hỗ trợ.

Hai khu vực Phản hồi bài viết/Biên soạn dùng liên kết điều hướng để cảnh báo bản nháp cũng hoạt động khi đổi khu vực. Chỉ mở một trình soạn tại một thời điểm.

Điều hướng hai khu vực Giáo viên nằm ở apps/web/src/features/staff/TeacherArea.tsx; có kiểm thử đổi khu vực khi còn bản nháp chưa lưu.

Cập nhật sau Ưu tiên 5 cùng ngày: biên soạn/duyệt/xuất bản đề viết và rubric đã hoàn thành bản đầu; xem writing-authoring.md. Các mục khác trong giới hạn phía trên vẫn còn.

Cập nhật Ưu tiên 8, 03/11/2026: đã rà soát bảo vệ dữ liệu đang nhập, giữ nhận xét đoạn chưa thêm, bản khôi phục khác phiên bản, chặn Back/Forward khi học, tách lỗi dự phòng khỏi lưu máy chủ và giữ trình soạn khi kiểm tra phiên. Ghi chú duyệt gắn với lần gửi. Chi tiết tại [bảo vệ bản nháp](draft-protection.md).

Cập nhật Chặng D, 04/11/2026: bài nộp/nội dung gửi duyệt đi qua Quản trị viên để phân công trước khi Giáo viên/Biên tập viên xử lý. Không còn tự nhận việc từ hàng chờ chung. Có deadline, lịch sử và đổi người phụ trách. Xem [phân công công việc](work-assignments.md).
