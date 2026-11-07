# Chọn khóa học và trang đề viết tạm thời

Ngày 02/11/2026. `/learn` có hàng ngang Writing 1, Writing 2 và Writing 3, dùng lại OrbRings. Chọn một khóa làm nó lớn hơn 8%, các khóa còn lại nhỏ xuống 80%; chỉ lộ trình khóa đang chọn xuất hiện bên dưới. Bấm lại để thu lại. Màn hình nhỏ cuộn ngang trong hàng chọn, tự đưa khóa được chọn vào vùng nhìn thấy. Hiệu ứng tôn trọng giảm chuyển động.

Khóa đang chọn được lưu trong `?course=writing-1`. Thoát bài học, hoàn thành bài hoặc từ trang đề viết quay lại sẽ mở đúng khóa. Writing 2/3 chưa có nội dung, hiển thị Sắp ra mắt; có thể chọn để xem trạng thái chuẩn bị, không tạo bài học giả.

Danh mục lấy khóa từ KhoaHoc, gồm cả khóa chưa có phiên bản công bố. `bun run db:seed` chuẩn bị thêm ba tên khóa theo cách không ghi đè dữ liệu đã tồn tại. Mã nội bộ dùng quy ước `content:writing-N` tương thích công cụ nhập nội dung hiện tại. Không sửa gói Word/JSON hoặc migration.

Nhiệm vụ viết là stepping stone cuối Unit, cùng ba vòng và đường nối của bài học. Tâm là biểu tượng bút. Chưa hoàn thành các bài trong Unit thì nhiệm vụ xám; sau khi hoàn thành thì mở được trang đề. API `GET /api/learning/writing-tasks/:id` kiểm tra phiên/quyền và trạng thái theo tài khoản, trả đề/yêu cầu/ngữ liệu từ phiên bản đang học.

Trang `/learn/writing/:id` hiện chỉ đọc đề, yêu cầu 5–6 câu và ngữ liệu. Không có trình soạn, lưu nháp, nộp, chấm hoặc trạng thái hoàn thành nhiệm vụ. Không dùng nhiệm vụ tạm này để chặn Unit tiếp theo. Giữ toàn bộ tiến độ bài học hiện có; chưa triển khai P4.

Tệp chính:

- `apps/web/src/features/learning/CatalogPage.tsx`, `CourseCatalog.module.css`: hàng chọn và mở lộ trình.
- `apps/web/src/features/learning/LessonTrail.tsx`: bổ sung nút nhiệm vụ viết ở cuối.
- `apps/web/src/features/learning/WritingTaskPage.tsx`: trang đề riêng.
- `apps/api/src/learning/catalog.service.ts`: khóa chưa có nội dung, quyền mở đề và nội dung đề.
- `apps/api/database/seed.mjs`, `cli.mjs`: chuẩn bị tên khóa khi chạy db:seed.

Kiểm tra: chọn/đổi/thu khóa, deep link giữ khóa, thứ tự stepping stone viết, trang đề không có trình soạn, từ chối truy cập sớm, mở đề sau đủ 7 bài, tách tài khoản, seed lặp không trùng. QA desktop và màn hình 390×844, 320×780; hàng chọn cuộn riêng, trang không tràn ngang. Môi trường QA dùng host 127.0.0.1 và database riêng, tách cookie khỏi localhost của dự án chính.

Cập nhật Ưu tiên 2, 02/11/2026: trang đề đã thành không gian viết có dàn ý, tự lưu/lưu tay, khôi phục, nộp và lịch sử. Stepping stone hiển thị trạng thái đang viết/chờ phản hồi, chỉ xanh hoàn thành khi hồ sơ HoanThanh. Xem writing-workspace.md.
