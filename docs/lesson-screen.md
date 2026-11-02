# Màn học một hoạt động

Triển khai ngày 02/11/2026 theo các lựa chọn của chủ dự án. Phạm vi: luồng học Writing 1 Unit 1 đã nhập; không đổi nội dung, đáp án hoặc thứ tự nguồn.

## Tương tác

- Trên cùng: thoát bài, thanh tiến độ và tên khóa/Unit/bài. Mỗi lần chỉ có một hoạt động ở vùng chính, thao tác nằm ở cuối màn hình.
- Hai chế độ Hoạt động và Ngữ liệu. Chuyển chế độ giữ vị trí và câu trả lời đang nhập. Ngữ liệu giữ đủ nội dung Meet Bao của Unit.
- Lý thuyết được chia theo câu/đoạn, gom khoảng 420 ký tự một phần khi có thể. Không cắt ngang câu dài và không bỏ chữ. Tiếp tục mở phần kế; chỉ phần cuối mới hoàn thành hoạt động đọc. Vị trí phần được lưu trên máy chủ.
- Sau Kiểm tra, kết quả vẫn nằm trên màn hình cho đến khi bấm Tiếp tục. Câu đúng có nền xanh nhạt, câu sai có nền đỏ nhạt; chỉ ghi Chính xác/Chưa đúng, không thêm lời nhắc bấm tiếp.
- Chuyển nội dung có fade-out rồi fade-in. Trình duyệt yêu cầu giảm chuyển động sẽ bỏ hiệu ứng.
- Sau khi hoàn thành có thể xem lại hoạt động đã làm. Nút quay lại trong lượt học không cho trả lời lại câu đúng hoặc vượt thứ tự hàng đợi.

## Câu sai và thứ tự

`soThuTu` trong bảng nội dung giữ thứ tự gốc. `queueOrder` trong JSON tiến độ giữ thứ tự thực hiện của riêng người học. Ví dụ: câu 1 sai → câu 2 → câu 3 → câu 1. Nếu câu 2 cũng sai thì câu 2 được đưa ra sau câu 1. Mỗi hoạt động chỉ có một mục trong hàng đợi; việc đẩy xuống cuối không tăng số lượng hoạt động của bài.

Máy chủ chấm câu trả lời và đưa câu sai xuống cuối trong cùng giao dịch. `awaitingContinue` giữ trạng thái phản hồi, ngăn gửi thêm câu trả lời trước khi tiếp tục. Khi chỉ còn một câu sai, Tiếp tục mở lượt trả lời mới cho chính câu đó, với ô nhập/chọn mới. Chỉ đánh dấu bài hoàn thành khi mọi hoạt động đọc đã hoàn tất và mọi câu hỏi đã đúng.

Tải lại trang phục hồi cả thứ tự, vị trí đọc, kết quả và trạng thái đang xem phản hồi. Tiến độ JSON cũ được bổ sung các trường mới khi đọc; giữ câu trả lời, số lần thử và hoạt động đã hoàn thành. Câu sai chưa hoàn thành trong dữ liệu cũ được đưa xuống cuối.

Không cần migration: tận dụng JSON tiến độ có sẵn, giữ nguyên 001/002, phiên bản và mã nội dung. Bản nháp chưa gửi vẫn lưu theo tài khoản/bài/phiên bản trong sessionStorage. Kiểm tra revision, chống gửi trùng, tách tài khoản và phân quyền giữ ở máy chủ.

## Tệp phụ trách

| Tệp | Trách nhiệm |
| --- | --- |
| apps/web/src/features/learning/LessonPage.tsx | Màn học, hai chế độ, gửi đáp án, tiếp tục, quay lại và xem lại |
| apps/web/src/features/learning/Lesson.module.css | Bố cục, nền phản hồi, hiệu ứng fade và giảm chuyển động |
| apps/web/src/features/learning/useLessonTransition.ts | Thứ tự fade-out → cập nhật → fade-in |
| apps/api/src/learning/lesson-flow.ts | Chia phần đọc, phục hồi tiến độ, hàng đợi câu sai và lượt tiếp theo |
| apps/api/src/learning/progress.service.ts | Lưu giao dịch, chấm, revision và chống gửi trùng |

## Kiểm tra

Kiểm thử đơn vị bao phủ hàng đợi, câu sai cuối cùng, khôi phục tiến độ cũ và bảo toàn chữ khi chia phần đọc. Kiểm thử web bao phủ phản hồi chờ Tiếp tục, câu sai trở lại với lựa chọn trống, hai chế độ, bản nháp và gửi lại sau lỗi mạng. Kiểm thử MySQL đi hết 7 bài/77 hoạt động qua API, kiểm tra câu sai không được làm lại sớm, khôi phục JSON cũ, gửi trùng và xung đột.

QA trình duyệt dùng tài khoản kiểm thử trong database riêng: đọc từng phần rồi tải lại; mở ngữ liệu và quay về; làm sai câu đầu rồi đi hết các câu khác; làm sai lại khi chỉ còn một câu; tải lại lúc xem phản hồi; trả lời đúng và hoàn thành. Có đối chiếu nền đỏ/xanh bằng ảnh và kiểm tra console. Không tạo tài khoản kiểm thử trong database chính.
