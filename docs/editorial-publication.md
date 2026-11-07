# Ưu tiên 6 — Rà soát kiểm duyệt và xuất bản

Ngày kiểm tra: 03/11/2026. Chủ dự án chọn rà soát và hoàn tất kiểm duyệt/xuất bản theo kế hoạch gốc. Luồng bài học đã được xây trong Ưu tiên 4; luồng đề viết/bộ tiêu chí đã được xây trong Ưu tiên 5. Đây là bước kiểm tra chung và sửa các điểm còn thiếu, không phải xây lại hai luồng đó.

## Sửa trong bước này

- Danh sách của Biên tập viên lấy tên từ lần gửi duyệt mới nhất. Sau yêu cầu sửa, tên đang được tác giả chỉnh nhưng chưa gửi lại không xuất hiện trong danh sách hoặc chi tiết kiểm duyệt. Tác giả vẫn thấy tên nháp riêng của mình.
- Bài học đã xuất bản có nhãn Đã xuất bản ở cả danh sách và chi tiết, phân biệt với Đã phê duyệt nhưng chưa xuất bản. Không thay enum hoặc sửa trạng thái dữ liệu cũ; dấu xuất bản là nguồn xác định.
- Danh sách kiểm duyệt xếp Chờ duyệt trước, rồi Đã phê duyệt chưa xuất bản, sau đó các trạng thái còn lại. Giữ tối đa 100 bản; chưa có phân trang/tìm kiếm.
- Danh sách, chi tiết và hộp xác nhận xuất bản hiển thị khóa/Unit đích. Xác nhận ghi rõ bài học được thêm cuối Unit, còn nhiệm vụ viết/bộ tiêu chí thay đề cuối Unit trong phiên bản mới.
- Ngữ liệu người duyệt bài học đọc lấy từ bản chụp của lần gửi, cùng với nội dung hoạt động. Bản cũ thiếu trường này vẫn đọc được nguồn Unit để tương thích.
- Không thêm thư viện, bảng hoặc migration; giữ SQL trực tiếp và cơ chế giao dịch của hai luồng.

## Cách dùng

1. Giáo viên tạo, lưu và gửi bài học tại `/studio/teacher?work=lessons`, hoặc đề viết tại `/studio/teacher?work=writing`.
2. Biên tập viên vào `/studio/editor?work=lessons` hoặc `/studio/editor?work=writing`. Danh sách hiển thị tên đã gửi, khóa/Unit và trạng thái.
3. Mở nội dung, đọc bản đã gửi và lịch sử, nhập ghi chú để yêu cầu sửa hoặc phê duyệt. Không tự duyệt hoặc tự xuất bản nội dung mình soạn.
4. Nếu yêu cầu sửa, Giáo viên lưu/sửa/gửi lại; lịch sử trước đó giữ nguyên.
5. Sau phê duyệt, chọn xuất bản, đối chiếu tên nội dung/Unit trong hộp xác nhận. Quay lại chưa xuất bản; Xác nhận thao tác mới thực hiện xuất bản.
6. Thành công thì danh sách có nhãn Đã xuất bản. Người bắt đầu học dùng phiên bản khóa học mới; người đang học giữ bản và tiến độ hiện có.

## Kiểm tra

- 9 nhóm MySQL cho bài học; bổ sung kiểm tra tên nháp chưa gửi không lộ qua danh sách, ngữ liệu đã gửi cố định, đúng Unit đích và dấu xuất bản.
- 11 nhóm MySQL cho đề viết; có trường hợp xuất bản bài học và đề viết đồng thời vào cùng khóa. Phiên bản mới nhất chứa cả hai thay đổi; danh mục, bài nộp và bộ tiêu chí người học cũ giữ nguyên.
- 61 kiểm thử web, 42 kiểm thử API; lint và build hai ứng dụng đạt.
- QA trình duyệt bằng tài khoản tạm trong database thử: đọc Unit đích, hủy xác nhận bài học, mở lại/xác nhận xuất bản, quay về danh sách có nhãn Đã xuất bản; đổi khu vực đề viết và xuất bản đúng Unit.
- Database thử riêng phải trống trước khi chạy và được dọn sau khi kiểm tra. Không đưa nội dung thử vào database chính.

## Phần chưa thuộc mốc hoàn thành

Tạo khóa/Unit mới, nhập tài liệu Unit 2–9, thay thế hoặc thu hồi bài học đã xuất bản, chuyển người đang học sang phiên bản khác, phân trang danh sách và thư thông báo vẫn còn trong lộ trình. Không tính các phần này là đã triển khai.

## Tệp chính

| Công việc | Tệp |
| --- | --- |
| Danh sách và bản chụp bài học | apps/api/src/authoring/authoring.service.ts |
| Danh sách đề viết và Unit đích | apps/api/src/writing-authoring/writing-authoring.service.ts |
| Trạng thái và xác nhận bài học | apps/web/src/features/authoring/AuthoringWorkspace.tsx |
| Trạng thái và xác nhận đề viết | apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx |
| Hiển thị Unit đích dùng chung | apps/web/src/shared/components/PublicationTarget.tsx |
| Kiểm thử MySQL | apps/api/database/authoring.integration.mjs, writing-authoring.integration.mjs |

Chi tiết hai nghiệp vụ: [bài học](lesson-authoring.md), [đề viết và bộ tiêu chí](writing-authoring.md). Thứ tự các việc còn lại: [lộ trình hiện tại](roadmap.md).
