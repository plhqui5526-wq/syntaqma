# Tiến độ refactoring Syntaqma

| Checkpoint | Phạm vi | Trạng thái |
| --- | --- | --- |
| CP1 | Account, auth, khảo sát, xác minh email và session | DONE |
| CP2 | Learning, Catalog, Lesson, Progress và trang chủ | DONE |
| CP3 | Authoring, Writing Authoring, Writing, rubric, nháp và nộp | DONE |
| CP4 | Feedback, AI, Assignments và Reports | DONE |
| CP5 | Utilities, API, code chết, quản trị/phân quyền và kiểm chứng chung | DONE |

**CP1–CP5 đã xong và bản mới đang phục vụ cục bộ.** Lần tiếp theo nếu cần xác nhận runtime, kiểm tra `http://localhost:5173/`, `/api/auth/session` và `/api/auth/topics` qua frontend.

Mốc bắt đầu là cây làm việc trên main tại `9b801db`, có sẵn các thay đổi chưa commit của bản đồng bộ 013–014. Tài liệu kiểm toán theo tên được giao chưa tìm thấy trong repo.

## CP1

- `AccountProvider.tsx` dùng chung đường nạp phiên lúc mở trang và khi thử lại. Mỗi yêu cầu chỉ cập nhật phiên nếu còn hiệu lực.
- `SurveyPage.tsx` dùng một trạng thái cho danh mục từ API gồm đang tải, lỗi hoặc kết quả. Bản nháp và bảo vệ phản hồi lúc đổi bước vẫn được xử lý.
- `auth.service.ts` dùng cùng danh sách chủ đề cho xác thực và ghi trong transaction. `auth.validation.ts` kiểm tra lựa chọn trực tiếp, giữ nội dung lỗi.
- Vitest đạt 32 test auth và 14 test account, gồm phiên trả về muộn, phục hồi khảo sát và xác minh. TypeScript phát hiện API chủ đề trả kiểu hàng SQL nội bộ khi sinh khai báo. Đã khai báo `SurveyTopicOption` dùng chung cho danh mục và hồ sơ, giữ nguyên JSON. Typecheck API và web đều đạt. Bộ auth tích hợp MySQL khởi tạo schema bằng migration nên không chạy trong phiên này.

## CP2

- `CatalogPage.tsx` dùng một luồng cho khôi phục lựa chọn khóa và chuẩn hóa URL, hiển thị trực tiếp khóa được chọn.
- `LessonPage.tsx` chuẩn hóa URL riêng khỏi nạp tiến độ, giữ một request chờ và dùng chung bộ lọc nháp đã trả lời đúng. `ProgressService` gọi trực tiếp hàm tạo trạng thái ban đầu.
- `B2Routes.test.tsx` có kiểm tra sửa tham số course của cùng bài chỉ mở tiến độ một lần. Vitest đạt 20 test backend và 33 test frontend, gồm URL cũ, giữ nháp, chống ghi đè và dùng lại mã lần gửi. Typecheck hai ứng dụng đạt. Tương thích URL B1/B2 được giữ.

## CP3

- Hai màn hình Authoring chỉ parse mỗi bản dự phòng một lần và dùng chung kết quả so sánh cho cảnh báo khôi phục và điều hướng.
- `useWritingDraft.ts` giữ riêng nội dung và mã lần lưu. Có test cho việc bỏ mã cũ sau khi xử lý xung đột nháp phục hồi.
- `writing.service.ts` dùng trực tiếp rubric trong snapshot đã ghim khi nộp. Truy vấn rubric hiện hành trước đây luôn cho cùng kết quả cuối. Typecheck hai ứng dụng và Vitest đạt, gồm 4 test backend Authoring và 36 test frontend Authoring/Writing (lưu, đối chiếu nháp, nộp, duyệt, công bố). Test tích hợp ghi MySQL chưa chạy.

## CP4

- Reports dùng một kết quả cho mỗi lượt truy vấn gồm dữ liệu hoặc lỗi. Assignments lấy bộ lọc tìm kiếm từ URL khi quay lại, ẩn kết quả lượt trước khi đang tải lượt mới.
- `TeacherWorkspace.tsx` chỉ mở hàng chờ sau khi biết tài khoản có quyền và thay mới UI khi đổi tài khoản. Phần AI giữ cơ chế xác nhận gửi, retry và polling hiện có.
- Typecheck web và 36 test Feedback/AI, Assignments, Reports đạt, gồm lượt tải báo cáo bị lỗi, trở về từ chi tiết và khôi phục từ khóa cùng URL khi bấm Quay lại.

## CP5

- `shared/api/request.ts` biểu diễn trực tiếp GET/POST, header chuẩn hóa mã nội dung và đọc lỗi HTTP.
- `AccountSearch.tsx` gom tải và tìm tài khoản vào cùng luồng, chỉ cập nhật kết quả mới nhất. Route Practice dùng trực tiếp `CatalogPage`.
- 63 test quản trị, account, Learning và phần dùng chung đạt. Nest build, TypeScript/Vite build và `git diff --check` đạt.
- Smoke test bản build riêng đạt. Tệp JS trả về khớp checksum, proxy trả phiên anonymous và 8 chủ đề từ MySQL, các route học tập/báo cáo chưa xác thực trả 401. Schema 014, không có migration chờ.
- Đã đưa build qua kiểm chứng vào `apps/api/dist` và `apps/web/dist`, mở Node trên cổng 3000 và Vite preview trên cổng 5173. Hậu kiểm HTTP đạt cùng các điều kiện và đúng hai tiến trình mới. Bản build trước được giữ trong thư mục kiểm chứng. Không chạy migration hay thao tác ghi trên CSDL ứng dụng.
