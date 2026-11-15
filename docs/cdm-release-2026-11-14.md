# Phát hành CDM Syntaqma ngày 14/11/2026

CDM mới có SHA-256 `117a612a915b69b95e29499811f0fb76782bba48c2939976e51b069215a6bd11`. Mốc CDM B0 tiếp tục dùng để xác minh lịch sử. Giữ nguyên migration 001–013, bổ sung `014_cdm_publication_and_integrity.sql`.

| Nhóm | Đã triển khai và kiểm thử trên CSDL thử |
| --- | --- |
| B2 · Học tập | Giữ định danh gốc, truy cập tuần tự, URL cũ và tiến độ đang làm. Bốn khóa chưa có phiên bản nhận bản nháp. Unit Study chỉ mở khi có ngữ liệu, bài học sẵn sàng và đề viết. Practice có thể mở trước khi có đề. |
| B3–B5 · Nội dung và nộp | Đọc cấu trúc nháp đã đồng bộ, giữ nội dung từng lần gửi, gắn lần gửi được duyệt khi công bố đề. Phiên bản đề mới mang rubric riêng. Hồ sơ đang dùng giữ đúng bản đề và rubric cũ. Học viên có thể nộp lại sau yêu cầu sửa. |
| B6–B7 · Phân công và phản hồi | Quản trị viên phân công, giáo viên lưu nháp và công bố, học viên nhận phản hồi. Tiêu chí và nhận xét đoạn được lưu riêng. Lượt AI đọc bài nộp qua công việc chấm. |

Kiểm thử tích hợp chạy cả cài mới 001–014 lẫn nâng fixture 012 có dữ liệu. Hai đường cho cùng cấu trúc đích. Đối chiếu xác nhận giữ dữ liệu cũ và xác định được căn cứ công bố khi có bằng chứng. Đạt 15 nhóm kiểm tra chuyển đổi, 4 kịch bản liên vai trò, 93 test backend và 155 test frontend. Cả hai bản build đều qua. Kịch bản Practice kiểm tra từ công bố đề đến học viên nhận phản hồi khi đề chưa có rubric. Bản B1 đã vá chạy được trên schema 014, gồm đọc/ghi tiến độ, quyền và hồ sơ viết. Kiểm thử mail và AI dùng bộ mô phỏng.

Các căn cứ công bố cũ thiếu bằng chứng vẫn có thể là `NULL`. Phản hồi cũ còn đọc từ JSON, client cũ có thể gửi điểm để chọn mức khi điểm ánh xạ duy nhất, và một số nhãn lịch sử công việc vẫn đọc từ dữ liệu đã ghi. Các phần này giữ được hành vi hiện tại. Chưa nghiệm thu từng điều kiện dọn cấu trúc của B8.

## Khi được duyệt áp dụng

1. Xác minh lại CDM, build phát hành, bản quay lại B1 đã vá và checksum. Xác nhận CSDL ứng dụng khớp 012, chỉ còn 013 và 014, dữ liệu không ánh xạ bằng 0.
2. Tạm dừng và chờ kết thúc mọi nguồn ghi. Tạo backup mới, phục hồi sang CSDL thử và đối chiếu dữ liệu trước khi áp dụng.
3. Chạy runner hiện có sau khi giới hạn đúng 013 và 014. Chuyển đổi tiến độ bằng `applyApprovedContentBackfill` cùng backup đủ điều kiện. Kiểm tra lịch sử migration, đối chiếu dữ liệu và kiểm tra học → nộp → phân công → chấm → nhận phản hồi trước khi mở ghi.
4. Nếu schema đúng nhưng bản ứng dụng mới có sự cố, dùng bản B1 đã vá giữ nguyên schema. Nếu migration gián đoạn hoặc sai lệch dữ liệu, giữ ngừng ghi để điều tra trạng thái thực tế.

Kiểm tra chỉ đọc lúc chuẩn bị ghi nhận CSDL ứng dụng ở 012, 8 tiến độ còn tồn tại, 7 cần chuẩn hóa ID và 0 bản ghi không ánh xạ được. Kết quả này cần được xác nhận lại lúc triển khai.
