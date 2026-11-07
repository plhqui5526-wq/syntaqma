# Khung trang nhân sự — giao diện giai đoạn 2

Ngày 05/11/2026. Đã triển khai trực tiếp trong checkout `C:\Users\lenovo\syntaqma`.

## Phạm vi

Các route `/studio`, `/studio/teacher`, `/studio/editor`, `/studio/admin` có StaffLayout riêng, vẫn nằm trong AccountProvider và StaffGate. Sidebar thay pill nhân sự và các hàng tab chọn công việc. Study/Practice và tài khoản vẫn dùng WorkspaceLayout; đăng nhập bình thường vẫn đến Study.

Desktop từ 1024 px: sidebar cố định rộng 256 px, menu có vùng cuộn riêng; vùng nội dung dùng phần màn hình còn lại. Bỏ thẻ bọc giới hạn 64rem, biểu tượng chữ G/B lớn và đoạn giới thiệu vai trò lặp lại. Tiêu đề trang là tên công việc thực tế, kèm nhãn pastel của vai trò. Mục active dùng xanh thương hiệu. Hồ sơ, Study/Practice và kiểm tra lại quyền nằm cuối sidebar.

Bộ chọn không gian chỉ hiện các vai trò mà quyền hiện hành cho phép. Menu Giáo viên tách quyền biên soạn và phản hồi. Không cấp thêm quyền; kiểm tra quyền của API giữ nguyên.

## Menu và URL

| Vai trò | Mục | URL hoặc tham số trên route vai trò |
| --- | --- | --- |
| Giáo viên | Tổng quan | `?view=overview` |
| Giáo viên | Phản hồi bài viết | `?work=feedback` — cần DANH_GIA_BAI_VIET |
| Giáo viên | Lịch sử phản hồi | `?view=overview&section=history&action=graded` — cần DANH_GIA_BAI_VIET |
| Giáo viên | Biên soạn bài học / đề viết | `?work=lessons` / `?work=writing` — cần BIEN_SOAN_NOI_DUNG |
| Biên tập viên | Tổng quan | `?view=overview` |
| Biên tập viên | Duyệt bài học / đề viết | `?work=lessons` / `?work=writing` |
| Biên tập viên | Lịch sử duyệt và xuất bản | `?view=overview&section=history` |
| Quản trị viên | Tổng quan vận hành | `?view=overview&report=mine` |
| Quản trị viên | Phân công bài viết / nội dung | `?manage=jobs&queue=writing` / `?manage=jobs&queue=content` |
| Quản trị viên | Tài khoản và quyền | `?manage=roles` |
| Quản trị viên | Báo cáo đội ngũ | `?view=overview&report=team` |
| Quản trị viên | Theo dõi học viên | `?view=overview&report=learners` |
| Quản trị viên | Nhật ký thao tác của tôi | `?view=overview&report=mine&section=history` |

Các mục lịch sử dùng báo cáo hiện có, tập trung vào bảng chi tiết và ẩn phần KPI. Bộ lọc hoạt động vẫn sử dụng như trước. Nhật ký quản trị này là lịch sử cá nhân, không phải toàn bộ nhật ký hệ thống. Tổng quan vận hành hiện dùng báo cáo công việc quản trị của tài khoản; chưa tạo một tổng hợp mới cho toàn hệ thống.

Giữ URL cũ: `/studio/admin?view=overview` vẫn mở báo cáo đội ngũ; `/studio/admin` vẫn mở tài khoản; Giáo viên có quyền phản hồi mặc định vào phản hồi, Giáo viên chỉ biên soạn mặc định vào bài học. Các tham số job, draft, reportRole, person và bộ lọc trên liên kết trực tiếp tiếp tục do màn hình nghiệp vụ hiện có xử lý.

Khi chuyển giữa báo cáo từ sidebar, giữ month và space; đặt lại page/person/tìm kiếm cục bộ. Khi chuyển giữa hai hàng chờ, giữ status/space/q và bỏ job/page. Back/Forward và tải lại trang dựa trên URL, không có trạng thái tab thứ hai.

## Điện thoại và bản nháp

Dưới 1024 px, nút Menu công việc mở drawer. Menu không phụ thuộc hover; có nút đóng, đóng khi chạm nền hoặc chọn đích; Escape, Tab/Shift+Tab, khóa cuộn nền và trả focus về nút mở. Vùng nội dung và thanh mở menu được đặt inert trong khi drawer mở. Escape đóng popup hồ sơ trước khi đóng drawer.

Điều hướng sử dụng React Router hiện có, giữ cơ chế hỏi khi còn thay đổi chưa lưu. Đổi vai trò cũng đi qua cơ chế này. Làm mới phiên hoặc lỗi kiểm tra quyền không tháo trình soạn đang mở khi phiên xác thực cũ còn hợp lệ. Khi quyền bị thu hồi và API trả phiên mới, StaffGate tiếp tục chặn như trước.

## Kiểm tra đã thực hiện

- `bun run lint:web`: đạt, không cảnh báo.
- `bun run build:web`: đạt. Vite còn cảnh báo kích thước bundle chính 506.70 kB trước gzip; chưa tối ưu chia bundle trong giai đoạn bố cục này.
- `bun run test:web`: 16 tệp, **109/109 kiểm thử đạt**. Có kiểm tra quyền/menu, nhiều vai trò, đổi vai trò khi còn bản nháp, refresh phiên không mất nội dung, bảo vệ đề viết trên desktop/mobile, focus drawer và Back/Forward.
- Môi trường demo riêng chạy thành công 3 kịch bản API hiện có trước khi mở giao diện. Không gửi SMTP và không sửa dữ liệu sản phẩm.
- Trình duyệt: đăng nhập Giáo viên/Biên tập viên/Quản trị viên, mở các luồng từ sidebar, mở chi tiết phân công; Biên tập viên không vào được trang Quản trị viên. Đối chiếu liên kết lịch sử và Back giữ tháng 2026-10 cùng Practice.
- Báo cáo đội ngũ tại 1920/1440/1280/1024/768/390/320 px: không tràn ngang toàn trang. Vùng main tương ứng khoảng 1649/1169/1009/753/753/375/305 px (trừ thanh cuộn hệ thống). Từ 768 px trở xuống, sidebar không chiếm chiều rộng nội dung khi đóng.
- 320 px: drawer rộng 288 px, không tràn ngang; đã kiểm tra hồ sơ/Escape/trả focus. Ô người nhận và ngày giờ ở biểu mẫu phân công rộng khoảng 201.6 px, tăng từ khoảng 147.2 px ở bản audit; phần form bên trong còn chờ giai đoạn 4.
- Ảnh kiểm tra nằm trong `outputs` của cuộc trò chuyện: `syntaqma-ui-stage-2-desktop.jpg`, `syntaqma-ui-stage-2-admin.jpg`, `syntaqma-ui-stage-2-mobile.jpg`.

Không chạy lại toàn bộ verify:demo cho lần thay đổi giao diện này. Artifact nghiệm thu tổng hợp cũ giữ làm lịch sử, không xác nhận phiên bản UI hiện tại.

## Tiếp theo

Giai đoạn 3 tiếp tục nhóm KPI, toolbar và bảng báo cáo. Giai đoạn 4 chỉnh các form/chấm/soạn/duyệt/phân công/tài khoản phía trong, thay các nút cũ và giới hạn chiều rộng còn lại. Giai đoạn 5 rà soát learner/account/viết và nghiệm thu tổng thể. Giai đoạn 2 hoàn tất khung và điều hướng, chưa đại diện cho toàn bộ đợt chỉnh giao diện.
