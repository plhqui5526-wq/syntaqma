# Giao diện giai đoạn 5 và nghiệm thu đợt chỉnh sửa

Ngày 05/11/2026. Giai đoạn 5 hoàn tất phần tài khoản, bài viết, điều hướng học viên và rà soát các điều khiển còn lại. Đây là nghiệm thu phạm vi chỉnh giao diện năm giai đoạn, không phải toàn bộ lộ trình sản phẩm.

## Thay đổi

- Đăng nhập/đăng ký, tài khoản, xác minh email, trang viết, khảo sát và các hành động tải lại dùng Button chung. Hành động chính/phụ, hover, pressed, focus-visible, disabled và loading theo nền tảng đã tạo ở giai đoạn 1. Những nút gửi biểu mẫu được giữ rõ `type="submit"`.
- Ô nhập tài khoản và vùng viết dùng Input/Textarea chung. Lỗi trường đăng nhập/đăng ký gắn với ô nhập qua `aria-invalid` và `aria-describedby`. Không đổi cơ chế xác thực hoặc gửi thư.
- Nền trượt của pill Study/Practice dùng xanh thương hiệu `--color-primary` (#054fce); thứ tự hai mục và chuyển động trượt giữ nguyên. Avatar có hover/pressed/focus và trạng thái mở rõ hơn.
- Nút chuyên biệt của màn hình học, lựa chọn đáp án và orb tiếp tục giữ thiết kế riêng. Bổ sung hover/pressed/focus, vùng chạm và reduced motion; không thay màu pastel Unit/vai trò, vòng orb, màu phản hồi đúng/sai hoặc quy tắc mở khóa.
- Tab Hoạt động/Ngữ liệu dùng được bằng ArrowLeft/ArrowRight, Home/End, có roving tabindex và giữ focus khi chuyển. Đáp án đang nhập được giữ khi đổi chế độ.
- Hộp xác nhận ở trang viết khóa cuộn nền khi mở, giữ vòng Tab/Shift+Tab, Escape đóng và trả focus về điểm mở. Nội dung nháp và cơ chế bảo vệ khi rời trang được giữ.
- Popover bài học được căn lại ở màn hình nhỏ, nút đóng tối thiểu 44 px. Thứ tự nút khảo sát trên điện thoại khớp với thứ tự bàn phím.
- TeacherArea chuyển sang tải khi mở, giống các khu vực nhân sự khác. Không thêm thư viện hoặc thay API/SQL.

## Đối chiếu trực tiếp trên trình duyệt

Dùng bản build hiện tại qua `demo:local`, tài khoản và database thử riêng; không gửi SMTP. Phiên demo đã dừng bằng cơ chế tự dọn của chương trình. Không thay tài khoản, phân công hoặc tiến độ trong database chính.

| Kiểm tra | Kết quả |
| --- | --- |
| Study và trang viết tại viewport 1920/1440/1280/1024/768/390/320 px | Không tràn ngang toàn trang: clientWidth = scrollWidth lần lượt 1905/1425/1265/1009/753/375/305 px |
| Trang đăng nhập ở 1440/768/390/320 px | Không tràn ngang; nút gửi cao tối thiểu 44 px |
| Pill khi chuyển Study → Practice tại 320 px | Vị trí Study x=68.4 px, Practice x=154.4 px không đổi; nền active rgb(5,79,206) |
| Lộ trình tại 320 px | Orb/trạng thái giữ đúng; popover bài 1.2 nằm trong vùng hiển thị, nút đóng 44 px |
| Màn hình học bài 1.2 | Một hoạt động; chuyển tab bằng bàn phím giữ focus và tabindex đúng, không tràn ngang |
| Avatar ở desktop | Mở được hồ sơ/khảo sát; Escape đóng |
| Viết, lưu, tải lại | Nội dung đã lưu được đọc lại đúng sau reload; chỉ sửa bản nháp demo |
| Rời trang khi nháp thay đổi | Có xác nhận; Escape giữ trang và nội dung; cuộn nền bị khóa khi hộp thoại mở |
| Hộp xác nhận ở 320 px | Nằm từ x=16 đến x=304, rộng 288 px; không tràn viewport |
| Khảo sát ở 320 px | Không tràn ngang; nút về trang chủ/tiếp theo cao 48 px, bỏ qua 44 px; thứ tự hiển thị khớp DOM |
| Console trong phiên học/viết | Không ghi nhận lỗi |

Ảnh bằng chứng lưu ở thư mục outputs của cuộc trò chuyện: `syntaqma-ui-stage-5-study.jpg`, `syntaqma-ui-stage-5-login.jpg`, `syntaqma-ui-stage-5-lesson-mobile.jpg`, `syntaqma-ui-stage-5-writing.jpg`, `syntaqma-ui-stage-5-writing-mobile.jpg`.

Các khu vực nhân sự đã có đối chiếu desktop/mobile trong giai đoạn 2–4. Giai đoạn 5 không thao tác lại toàn bộ vòng chấm/duyệt bằng trình duyệt; các vòng nhiều tài khoản nằm trong nghiệm thu HTTP/MySQL. Tham chiếu [ui-foundation.md](ui-foundation.md), [staff-sidebar.md](staff-sidebar.md), [reports-ui.md](reports-ui.md), [staff-work-ui.md](staff-work-ui.md).

## Kiểm thử và giới hạn

Hai ca mới kiểm tra chuyển tab học bằng bàn phím mà không mất đáp án và vòng focus/khôi phục cuộn của WritingDialog. Tổng bộ web là 116 kiểm thử. Các ca lỗi mạng, xung đột, bản nháp và quyền tiếp tục dùng các kiểm thử hiện có; không ghi nhận là đã mô phỏng mọi lỗi bằng trình duyệt.

Build web sau thay đổi có tệp entry khoảng 391.14 kB (gzip 117.66 kB), thêm chunk chung khoảng 104.14 kB và TeacherArea tải riêng khoảng 13.16 kB. Cảnh báo chunk lớn trước đây không còn. Đây là tách thời điểm tải mã, không chứng minh tổng lưu lượng mạng giảm tương ứng. Reduced motion được đối chiếu trong CSS; chưa đổi thiết lập hệ điều hành để nghiệm thu chuyển động trực quan.

Lệnh `bun run verify:demo` hoàn tất lúc **11:19:30 ngày 05/11/2026 giờ Việt Nam**: **20/20 bước đạt**, gồm **61 kiểm thử API** (13 tệp), **116 kiểm thử web** (17 tệp), build/lint hai phần, HTTP nền, hợp đồng SQL, gói Unit 1 và các bộ tích hợp MySQL. Chuỗi nhiều vai trò, học/viết, phân công/phản hồi, soạn/duyệt/xuất bản, migration và báo cáo hơn 100 dòng đều đạt.

`artifacts/verification/latest.json` có `status: passed`, `testDatabaseEmpty: true`; dấu vân tay mã nguồn `bc34dff133096fe32ff162075f55670d41cb340ad98ad468b495b4220652925b`. Mã nguồn không thay đổi trong lượt kiểm tra. Tài liệu bàn giao được cập nhật sau kiểm tra, không đổi mã đã nghiệm thu.

## Phần sản phẩm còn lại

Writing 1 Unit 2–9 chưa nhập; Writing 2/3 và nội dung Practice thật còn chờ tài liệu. Không biến nội dung demo thành nội dung khóa học chính thức. Các chức năng và vận hành Internet còn trong [release-readiness.md](release-readiness.md). Không có migration mới hoặc thay cách tính KPI trong đợt giao diện này.
