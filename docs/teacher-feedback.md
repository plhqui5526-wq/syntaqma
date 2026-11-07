# Ưu tiên 3 — Giáo viên phản hồi bài viết

Triển khai 03/11/2026. Luồng đã nối với không gian viết của Ưu tiên 2, dùng SQL trực tiếp.

## Luồng sử dụng

1. Quản trị viên cấp vai trò Giáo viên cho tài khoản đã xác minh qua trang quản trị hiện có. Tài khoản quản trị không tự có quyền đánh giá; có thể dùng hai tài khoản riêng để trình diễn.
2. Người học hoàn thành Unit và nộp bài. Giáo viên vào `/studio/teacher`, mở bài từ danh sách. Danh sách có tối đa 100 bài: bài chưa được nhận và bài của chính giáo viên, bài đã công bố xếp sau.
3. Giáo viên đọc đề/bản nộp cố định, xem dàn ý, chọn chữ trong vùng bài nộp để thêm nhận xét gắn với đoạn đó. Điền điểm mạnh, ưu tiên sửa, nhận xét tổng quan và mức đánh giá cho từng tiêu chí.
4. Lưu nháp phản hồi. Lần lưu đầu nhận bài cho giáo viên đó; giáo viên khác không đọc hoặc sửa được bản đang phụ trách. Nháp chưa hiện cho người học.
5. Công bố với kết luận Yêu cầu chỉnh sửa hoặc Hoàn thành. Có hộp xác nhận; cần nhận xét tổng quan, đủ tiêu chí nếu đề có bộ tiêu chí, và ưu tiên chỉnh sửa khi yêu cầu sửa. Không tạo tiêu chí hoặc tổng điểm cho đề chưa có rubric.
6. Người học mở lại bài để thấy phản hồi trên màn hình soạn và trong lịch sử. Yêu cầu sửa mở lại bản nháp, nộp lại tạo phiên bản thứ hai và giữ nguyên bài/nhận xét lần trước. Hoàn thành khóa sửa và làm stepping stone nhiệm vụ viết chuyển xanh theo trạng thái hồ sơ.

## Dữ liệu và bảo vệ

- API chỉ cho phép quyền DANH_GIA_BAI_VIET, kiểm tra lại trên mỗi yêu cầu. Người có cả vai trò học và giáo viên không được đánh giá bài của chính mình.
- Khóa dòng bài nộp trong giao dịch để hai giáo viên không đồng thời nhận bài. Mỗi lần sửa kiểm tra số phiên bản; mã lưu có thể gửi lại đúng yêu cầu khi phản hồi mạng bị mất. Công bố lặp lại cùng phiên bản/kết luận không tạo thay đổi thêm.
- Dùng bản chụp đề/tiêu chí đã lưu ở hồ sơ. Mức đánh giá phải thuộc đúng tiêu chí; nhận xét đoạn phải khớp vị trí và nguyên văn trong phiên bản đã nộp. Dữ liệu vào có giới hạn độ dài/số nhận xét.
- Migration 004 chỉ thêm ba cột vào DanhGiaBaiViet: nội dung phản hồi JSON, kết luận và mã lưu. JSON giữ cùng nhau phần tổng quan, mức tiêu chí và vị trí/đoạn trích, hỗ trợ cả đề không có tiêu chí. Các bảng chi tiết nền cũ vẫn được giữ, chưa dùng làm nguồn cho giao diện này.
- Công bố đổi trạng thái đánh giá, bài nộp và hồ sơ trong một giao dịch. Sau công bố không sửa được. Người học chỉ nhận JSON phản hồi từ bản DaCongBo; không nhận tên/mã giáo viên hoặc nội dung nháp.
- Giao diện giáo viên có lưu tay, dự phòng theo tài khoản/tab, cảnh báo khi rời trang/tải lại và lựa chọn đối chiếu khi xung đột. Sau tải lại cần mở lại bài trong danh sách. Bản dự phòng chỉ tồn tại trong tab, không thay thế lần lưu thành công trên máy chủ.
- Khi xung đột hoặc mất kết nối, giữ nội dung đang nhập; có thể lấy bản máy chủ hoặc chủ động giữ bản đang nhập trên phiên bản mới rồi lưu. Không tự gộp hai bản sửa.

## Mã phụ trách

| Bước | Tệp |
| --- | --- |
| Phân quyền, API danh sách/xem/lưu/công bố | apps/api/src/feedback/feedback.controller.ts |
| Kiểm tra dữ liệu nhận xét | apps/api/src/feedback/feedback.validation.ts |
| Nhận bài, SQL, giao dịch công bố | apps/api/src/feedback/feedback.service.ts |
| Hiển thị phản hồi đã công bố cho chủ bài | apps/api/src/writing/writing.service.ts |
| Danh sách và trình nhận xét giáo viên | apps/web/src/features/feedback/TeacherWorkspace.tsx |
| Hiển thị phản hồi cho người học | apps/web/src/features/feedback/PublishedFeedback.tsx |
| Gọi API và kiểm tra cấu trúc kết quả | apps/web/src/features/feedback/api.ts |
| Bổ sung cột, không đổi migration cũ | apps/api/database/migrations/004_teacher_feedback.sql |

API: GET `/api/feedback/submissions`, GET `/api/feedback/submissions/:id`, POST `/api/feedback/submissions/:id/draft`, POST `/api/feedback/submissions/:id/publish`. Tất cả phản hồi đặt no-store. Bản mới dùng POST lưu nháp thay cho PUT của mã tham chiếu cũ.

## Kiểm tra

`bun run test:feedback:integration` dùng database riêng, trống, có khóa chống chạy đồng thời, từ chối dữ liệu có sẵn và chỉ dọn các bảng do kiểm thử tạo. Đã đi qua 18 kiểm tra viết/phản hồi, gồm giành quyền nhận bài, không tự chấm, rubric/đoạn trích sai, nháp không lộ, gửi lại, rollback lỗi công bố, yêu cầu sửa/nộp lại/hoàn thành và thu hồi quyền giáo viên.

48 kiểm tra giao diện và 35 kiểm tra máy chủ đạt. QA trình duyệt bằng tài khoản giả trong database riêng: chọn đoạn, thêm nhận xét, chọn đủ bốn tiêu chí, lưu nháp, tải lại mở bài giữ phản hồi, công bố yêu cầu sửa, đăng nhập người học đọc phản hồi, sửa và nộp phiên bản thứ hai. Không tạo tài khoản, bài nộp hoặc phản hồi thử trong database chính.

Giới hạn bản đầu: danh sách tối đa 100 bài chưa có phân trang/tìm kiếm; chưa có chuyển người phụ trách, phản hồi bằng email, tự tính điểm tổng hoặc mở lại bản đã công bố. Tự lưu theo thời gian chưa áp dụng cho giáo viên; dùng nút Lưu nháp phản hồi. Biên soạn/kiểm duyệt nội dung vẫn thuộc phần tiếp theo.

Cập nhật Ưu tiên 8, 03/11/2026: đã rà soát bảo vệ dữ liệu đang nhập, giữ nhận xét đoạn chưa thêm, bản khôi phục khác phiên bản, chặn Back/Forward khi học, tách lỗi dự phòng khỏi lưu máy chủ và giữ trình soạn khi kiểm tra phiên. Ghi chú duyệt gắn với lần gửi. Chi tiết tại [bảo vệ bản nháp](draft-protection.md).

Cập nhật Chặng D, 04/11/2026: bài nộp/nội dung gửi duyệt đi qua Quản trị viên để phân công trước khi Giáo viên/Biên tập viên xử lý. Không còn tự nhận việc từ hàng chờ chung. Có deadline, lịch sử và đổi người phụ trách. Xem [phân công công việc](work-assignments.md).
