# Syntaqma — Hướng dẫn đọc mã và toàn bộ luồng hoạt động

Bộ tài liệu dành cho Quí và các phiên chat tiếp theo. Quy tắc bắt buộc: **sao chép đầy đủ mã vào báo cáo trước khi chú thích source**.

## Bắt đầu đọc

1. [Báo cáo CP00](checkpoints/CP00.md): mốc mã hiện tại, phạm vi, 9 tệp nguồn đầy đủ và ngữ cảnh bàn giao.
2. [Quy ước đã chốt](QUY-UOC.md).
3. [Kế hoạch CP00–CP13](KE-HOACH.md).
4. [Báo cáo CP01](checkpoints/CP01.md), [cây thư mục](CP01-CAY-THU-MUC.md), [danh bạ tệp](CP01-DANH-BA-TEP.md) và [danh bạ hàm](CP01-DANH-BA-HAM.md).
5. [Báo cáo CP02](checkpoints/CP02.md) và [danh mục gốc toàn bộ luồng](CP02-DANH-MUC-LUONG.md).
6. [Báo cáo CP03](checkpoints/CP03.md), [luồng chung](CP03-LUONG-CHUNG.md) và [dòng trước/sau](CP03-DOI-CHIEU-DONG.md).
7. [Mẫu báo cáo](templates/BAO-CAO-CHECKPOINT.md), [mẫu luồng](templates/LUONG-HOAT-DONG.md), [mẫu tệp](templates/TEP-MA-NGUON.md).

## Tiến độ

| Checkpoint | Phạm vi | Trạng thái |
| --- | --- | --- |
| CP00 | Chốt phạm vi, mốc nguồn, quy ước, mẫu | Hoàn tất — xem báo cáo và validation |
| CP01 | Cây thư mục, tệp và hàm | Hoàn tất — 324 tệp, 669 định nghĩa có tên; chưa chú thích source |
| CP02 | Danh mục toàn bộ luồng/thao tác | Hoàn tất — 133 luồng, 19 tuyến, 61 handler; mã nguồn giữ nguyên |
| CP03 | Trình duyệt, khởi động, điều hướng chung | Hoàn tất — 45 tệp thêm chú thích; 41 test được chọn, lint/build web/API đạt |
| CP04 | Khách, khảo sát, tài khoản | Chưa bắt đầu |
| CP05 | Study, Practice, học bài | Chưa bắt đầu |
| CP06 | Viết của Người học | Chưa bắt đầu |
| CP07 | Quản trị tài khoản/vai trò | Chưa bắt đầu |
| CP08 | Phân công công việc | Chưa bắt đầu |
| CP09 | Giáo viên phản hồi và AI hiện có | Chưa bắt đầu |
| CP10 | Soạn/duyệt/xuất bản: 10A bài học, 10B đề viết | Chưa bắt đầu |
| CP11 | Báo cáo và vận hành | Chưa bắt đầu |
| CP12 | Phần chung, công cụ, nhánh còn sót | Chưa bắt đầu |
| CP13 | Đối chiếu và nghiệm thu cuối | Chưa bắt đầu |

## Đọc cùng mã nguồn

Nguồn chính ở C:/Users/lenovo/syntaqma. Bản .txt trong snapshots là lịch sử tài liệu, không phải tệp được ứng dụng import/biên dịch. Mã nhúng có thời điểm/checksum; không mặc định nó là source hiện tại ở những phiên sau.

CP00 giữ 9 bản nguồn đầy đủ; manifest là metadata/hash của phạm vi rộng hơn, **không phải bản sao lưu toàn bộ repo**. CP01 đã bổ sung bản chụp và mã nhúng cho 286 tệp văn bản nguồn; các checkpoint sau kiểm tra phiên bản trước khi chú thích.

Mốc CP00: 21:55:14 5/11/26 giờ Việt Nam, CP00-B01. [Manifest](snapshots/CP00/manifest.json), [Git](snapshots/CP00/git-state.json), [kiểm tra đóng mốc](snapshots/CP00/validation.json).

CP01 hoàn tất ngày 06/11/2026: 324 báo cáo tệp, 286 bản nguồn đầy đủ đã nhúng/đối chiếu, 38 tài liệu/marker kiểm kê metadata; 669 định nghĩa có tên và 1.466 callback/closure. Mã nguồn so với CP00 không đổi. Trạng thái checkpoint tiếp theo xem bảng tiến độ phía trên. Xem [báo cáo](checkpoints/CP01.md), [manifest](snapshots/CP01/manifest.json) và [kiểm tra đóng mốc](snapshots/CP01/validation.json).

CP02 hoàn tất ngày 06/11/2026: [báo cáo](checkpoints/CP02.md), [danh mục 133 luồng](CP02-DANH-MUC-LUONG.md), [route/query/sidebar](matrices/ROUTES.md), [điều khiển UI](matrices/UI.md), [HTTP](matrices/HTTP.md), [nền/công cụ](matrices/BACKGROUND-AND-OPERATIONS.md) và [tệp nguồn](matrices/FILES.md). Có mã đầy đủ trong các phần sources/ của mỗi nhóm; [validation](snapshots/CP02/validation.json) ghi kết quả kiểm tra. CP02 chỉ kiểm kê, chưa thêm chú thích; mốc thực thi mới xem bảng tiến độ phía trên.

CP03 hoàn tất ngày 06/11/2026: đã lưu 200 nguồn đầy đủ trước khi thêm 143 khối chú thích vào 45 tệp. [Đối chiếu dòng hiện tại](CP03-DOI-CHIEU-DONG.md) thay cho việc dùng số dòng cũ như source hiện tại. Có 37 test web và 4 test API được chọn đạt, lint/build hai phía exit 0; bốn warning web ở tệp AI không sửa được ghi riêng. [Báo cáo](checkpoints/CP03.md), [validation](snapshots/CP03/validation.json). CP04 là bước tiếp theo.
