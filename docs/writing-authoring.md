# Ưu tiên 5 — Biên soạn, duyệt và xuất bản đề viết / bộ tiêu chí

Triển khai 03/11/2026, nối tiếp luồng bài học của Ưu tiên 4.

## Luồng sử dụng

1. Giáo viên vào `/studio/teacher?work=writing`, chọn Unit hiện hành. Mặc định kế thừa đề và tiêu chí đang dùng; bỏ chọn để bắt đầu bản trống. Không tự gán 100–250 từ hoặc tự tạo bộ tiêu chí.
2. Soạn tên, đề, hướng dẫn bổ sung, từng yêu cầu, giới hạn câu/từ. Để trống giới hạn khi chưa quy định. Chọn Chưa có bộ tiêu chí để giữ null; nếu có bộ tiêu chí, nhập tên/mô tả, từng tiêu chí và các mức gồm điểm nguyên 0–100, nhãn, mô tả.
3. Lưu nháp đề viết, xem trước, kiểm tra các vấn đề còn thiếu. Có thể lưu nội dung chưa đầy đủ, nhưng gửi duyệt phải có tên/đề/yêu cầu rõ ràng, giới hạn hợp lệ và rubric đầy đủ nếu đã chọn dùng.
4. Gửi duyệt giữ bản chụp cố định và khóa sửa. Biên tập viên vào `/studio/editor?work=writing`, đọc đúng bản đã gửi, nhập ghi chú rồi yêu cầu sửa hoặc phê duyệt. Người có cả hai vai trò vẫn không được tự duyệt/xuất bản đề của mình.
5. Yêu cầu sửa mở lại bản nháp. Người soạn sửa và gửi lần tiếp theo; bản và ghi chú lần trước được giữ nguyên trong lịch sử.
6. Sau phê duyệt, Biên tập viên xác nhận Xuất bản nhiệm vụ viết. Đề cùng bộ tiêu chí được xuất bản vào một phiên bản khóa học mới, thay nhiệm vụ viết cuối Unit trong bản mới đó. Unit vẫn có một nhiệm vụ viết.
7. Người đã học hoặc mở bài viết tiếp tục phiên bản đang dùng. Bài nộp, tiến độ, đề và tiêu chí cũ không bị thay thế. Người mới bắt đầu khóa học dùng bản mới và được chấm theo đúng tiêu chí của bản đó.
8. Bản đã xuất bản không sửa trực tiếp. Giáo viên mở bản của mình và bấm Tạo bản kế thừa để sửa tiếp. Bản mới lấy đề/tiêu chí của Unit hiện hành; giao diện hiển thị nguồn phiên bản và các phiên bản đã xuất bản, cùng lịch sử gửi/duyệt của từng bản nháp.

## Quy tắc dữ liệu

- Phân quyền BIEN_SOAN_NOI_DUNG cho soạn; KIEM_DUYET_NOI_DUNG cho duyệt/xuất bản. Tác giả chỉ đọc/sửa bản nháp của mình. Bản chưa gửi không có trong hàng đợi người duyệt. Phản hồi API không được cache; thay đổi kiểm tra nguồn yêu cầu.
- Bản gửi gồm cả đề và toàn bộ cấu trúc rubric. Người duyệt không thấy các chỉnh sửa chưa gửi ở lần sau.
- Lưu kiểm tra số phiên bản và mã yêu cầu. Tạo/lưu/gửi/xuất bản lặp lại cùng thao tác không tạo bản trùng. Bản nháp hiện có được kiểm tra quyền sở hữu và trạng thái trước khi ghi.
- Nếu nội dung đề hiện hành đã thay đổi sau khi tạo bản nháp, từ chối xuất bản bản nguồn cũ. Tác giả tạo bản kế thừa mới từ Unit hiện hành để đối chiếu, tránh ghi đè nội dung mới.
- Dùng chung cloneCourse với xuất bản bài học để giữ toàn bộ nội dung khóa học và tiến độ người cũ. Bản mới chỉ thay đề/rubric của Unit được chọn. Khóa theo khóa học; phiên bản học, đề/rubric mới và dấu xuất bản nằm trong cùng giao dịch, lỗi bất kỳ bước nào sẽ hủy toàn bộ.
- Đề và rubric có mã phiên bản riêng. Các tiêu chí/mức của rubric mới được tạo thành bản ghi mới; giáo viên phản hồi bài viết dùng các mã tiêu chí thực tế của rubric đã chụp trong hồ sơ người học. Không sửa tiêu chí cũ tại chỗ.
- DeBaiViet.noiDungGocId giữ liên kết nội dung gốc khi sao chép giữa các phiên bản khóa học. Các bản xuất bản chính tiếp tục chuỗi maDeBaiGocId/soPhienBan; bản sao giữ nguồn và không chiếm thêm khóa phiên bản nội dung chính.
- Bản kế thừa không có tiêu chí vẫn được duyệt, xuất bản và nộp bài. Hệ thống không tạo điểm tổng, trọng số hoặc mô tả tiêu chí thay cho người soạn.
- Giới hạn câu/từ là tùy chọn. Gửi bài kiểm tra giới hạn từ nếu có; số câu vẫn được người học/giáo viên đối chiếu theo đề. Giao diện người học đã hỗ trợ đề chỉ giới hạn từ và hướng dẫn bổ sung.

## Bảo vệ bản nháp

Lưu tay bằng nút Lưu nháp đề viết. Dự phòng theo tài khoản/bản nháp/tab, khôi phục sau tải lại và mở lại bản từ danh sách. Rời trang, Back/Forward, về danh sách hoặc đổi khu vực soạn bài/đề/phản hồi có cảnh báo khi chưa lưu. Lỗi lưu giữ nội dung đang nhập; có lựa chọn đối chiếu bản máy chủ hoặc chủ động giữ bản nhập trên phiên bản mới rồi lưu. Dự phòng chỉ trong tab, không thay lần lưu máy chủ thành công. Ghi chú quyết định được giữ trong tab đến khi gửi thành công.

## Mã phụ trách

| Công việc | Tệp |
| --- | --- |
| Cấu trúc đề, rubric và kiểm tra sẵn sàng | apps/api/src/writing-authoring/contracts.ts |
| Đọc đề/tiêu chí nguồn và so sánh nội dung | apps/api/src/writing-authoring/task-content.ts |
| Nháp, kế thừa, gửi, quyết định, lịch sử và dấu xuất bản | apps/api/src/writing-authoring/writing-authoring.service.ts |
| Xuất bản đề và rubric, kiểm tra nguồn đã đổi | apps/api/src/writing-authoring/task-publication.ts |
| Tạo phiên bản khóa học dùng chung với bài học | apps/api/src/authoring/publication.ts |
| Đường dẫn và quyền | apps/api/src/writing-authoring/writing-authoring.controller.ts |
| Danh sách và trình soạn/duyệt | apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx |
| Biểu mẫu tiêu chí/mức, yêu cầu/độ dài và xem trước | apps/web/src/features/writing-authoring/TaskForm.tsx |
| Điều hướng công việc theo vai trò | apps/web/src/features/staff/TeacherArea.tsx, EditorArea.tsx |

API tác giả: GET `/api/writing-authoring/drafts/contexts`, GET/POST `/api/writing-authoring/drafts`, GET `/api/writing-authoring/drafts/:id`, POST `/:id/save`, POST `/:id/submit`, POST `/:id/successor`.

API biên tập: GET `/api/writing-editorial/drafts`, GET `/api/writing-editorial/drafts/:id`, POST `/:id/decision`, POST `/:id/publish`. Lịch sử và chuỗi phiên bản công bố gộp trong kết quả GET bản nháp, thay vì yêu cầu thêm GET lineage riêng như mã cũ.

Migration 006 bổ sung JSON bản nháp/nguồn, mã lưu, cách tạo, người xuất bản và trạng thái đã phê duyệt; thêm liên kết nội dung gốc cho đề. Giữ nguyên 39 bảng ứng dụng, không sửa migration 001–005.

## Kiểm tra và phạm vi bản đầu

10 nhóm kiểm tra MySQL bao phủ quyền/nguồn yêu cầu, tạo đồng thời, kế thừa đúng dữ liệu nguồn, nháp trống không có mặc định giả, điều kiện rubric/giới hạn, gửi lại/xung đột, bản chụp và cấm tự duyệt, rollback xuất bản, bản kế thừa/chuỗi phiên bản, nguồn cũ bị từ chối, không đổi hồ sơ/tiêu chí người cũ, người mới học/nộp/nhận phản hồi bằng rubric mới, đề giới hạn từ và không rubric, thu hồi quyền. Database thử riêng phải trống và được dọn sau khi chạy.

42 kiểm tra máy chủ và 59 kiểm tra giao diện đạt. Kiểm thử hồi quy xuất bản bài học (9 nhóm) và viết/phản hồi (18 nhóm) đạt sau khi dùng chung phần sao chép khóa học. QA trình duyệt với tài khoản thử: kế thừa Unit 1, sửa hướng dẫn và mô tả tiêu chí, lưu/tải lại, xem trước/gửi, đổi tài khoản Biên tập viên, duyệt và xuất bản phiên bản 2. Không tạo đề, rubric hoặc bài nộp thử trong database chính.

Giới hạn: chọn Unit đã có, danh sách tối đa 100 bản, chưa tìm kiếm/phân trang hoặc chuyển người đang học sang bản mới. Chưa có thư thông báo quyết định, công thức điểm tổng hoặc nhập rubric từ Word/Google Docs tự động. Biên soạn dùng biểu mẫu thủ công và lưu tay. Những phần này còn trong danh sách phát triển, không bị xóa khỏi phạm vi sản phẩm.

Cập nhật Ưu tiên 8, 03/11/2026: đã rà soát bảo vệ dữ liệu đang nhập, giữ nhận xét đoạn chưa thêm, bản khôi phục khác phiên bản, chặn Back/Forward khi học, tách lỗi dự phòng khỏi lưu máy chủ và giữ trình soạn khi kiểm tra phiên. Ghi chú duyệt gắn với lần gửi. Chi tiết tại [bảo vệ bản nháp](draft-protection.md).

Cập nhật Chặng D, 04/11/2026: bài nộp/nội dung gửi duyệt đi qua Quản trị viên để phân công trước khi Giáo viên/Biên tập viên xử lý. Không còn tự nhận việc từ hàng chờ chung. Có deadline, lịch sử và đổi người phụ trách. Xem [phân công công việc](work-assignments.md).
