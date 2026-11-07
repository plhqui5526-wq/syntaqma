# Phân công công việc — Chặng D

Cập nhật 04/11/2026. Quản trị viên phân công công việc cụ thể bên cạnh quản lý vai trò.

## Dùng trên website

1. Mở Không gian Quản trị viên → Phân công công việc, hoặc `/studio/admin?manage=jobs`.
2. Chọn hàng chờ **Bài viết cần chấm** hoặc **Nội dung cần duyệt**. Hàng nội dung gồm bài học và đề viết/bộ tiêu chí. Có bộ lọc Study/Practice, trạng thái, tìm tên/mã công việc/người gửi và phân trang 20 việc.
3. Mở một việc, tìm nhân sự theo tên/email. Người gửi được loại khỏi danh sách; người nhận cần tài khoản hoạt động, email đã xác minh và quyền đang hiệu lực. Danh sách cho biết số việc còn mở và số việc đang quá hạn của mỗi người.
4. Chọn người, nhập hạn xử lý theo **giờ Việt Nam**, nhập lý do, kiểm tra và xác nhận. Lần giao đầu phải có hạn ở tương lai; hệ thống không tự đặt SLA.
5. Có thể đổi người, thu hồi hoặc gia hạn. Mỗi thay đổi cần lý do, ghi người thực hiện, người nhận và các mốc trước/sau. Gia hạn phải sau hạn cũ. Khi đổi người, biểu mẫu điền sẵn hạn cũ; quản trị viên có thể chủ động thay đổi và ghi lý do.
6. Dùng bộ lọc **Cần phân công lại** để tìm công việc có người phụ trách đã mất quyền/hết hạn quyền hoặc không còn tài khoản hoạt động. Không tự giao sang người khác.
7. Giáo viên vào phần phản hồi để nhận các bài đã giao; Biên tập viên vào phần duyệt tương ứng để nhận nội dung đã giao. Mọi lượt nộp/gửi lại là một việc mới, cần được phân công lại.

## Vòng đời và thời gian

- Lưu nháp không tạo việc. Nộp bài hoặc gửi duyệt tạo việc trong cùng giao dịch với bản gửi, nên không có bản gửi thành công nhưng thiếu hàng chờ.
- `waiting`: chờ quản trị viên giao; `assigned`: đã giao, đang xử lý; `reviewed`: đã phê duyệt, chờ xuất bản; `completed`: đã công bố phản hồi, yêu cầu sửa nội dung, hoặc đã xuất bản nội dung.
- Thời gian chờ tính từ lúc gửi; thời gian xử lý và hạn tính từ lúc giao. Đổi người ghi thời điểm giao mới, giữ các lần giao trước trong nhật ký. Gia hạn giữ thời điểm giao.
- Phê duyệt kết thúc lượt duyệt. Quản trị viên có thể chuyển người chịu trách nhiệm xuất bản; quyết định duyệt, thời điểm kết thúc duyệt và hạn duyệt vẫn giữ nguyên. Chặng này chưa đặt SLA riêng cho xuất bản.
- Công việc đã hoàn tất không đổi người hoặc sửa hạn. Nội dung mới/nộp lại đi theo công việc mới.
- Nhật ký hoàn tất được ghi cùng giao dịch với nhận xét/quyết định/xuất bản. Lỗi ghi phải hủy cả thao tác.

## Quyền và bảo vệ dữ liệu

- API chỉ cho Quản trị viên có quyền vận hành xem hàng chờ và đổi phân công. Không dựa riêng vào việc ẩn nút trên giao diện.
- Giáo viên/Biên tập viên cần vừa có quyền hiện hành vừa được giao đúng lượt gửi trước khi đọc hoặc xử lý. Người cũ mất quyền truy cập lượt đó ngay sau đổi phân công. Không tự chấm/duyệt nội dung mình gửi.
- Đổi giáo viên giữ riêng bản nháp phản hồi từng giáo viên. Giáo viên mới không đọc bản nháp của người cũ. Nếu giao lại người cũ thì bản nháp của họ vẫn còn. Chỉ phản hồi đã công bố mới xuất hiện cho người học.
- Trang phân công chỉ đọc thông tin vận hành, không nhận toàn văn bài viết hoặc bản nháp nhận xét của giáo viên.
- Hai quản trị viên thao tác đồng thời dùng số phiên bản để tránh ghi đè. Gửi lại đúng mã yêu cầu và nội dung đã thành công không tạo nhật ký trùng; sửa nội dung với cùng mã bị từ chối.
- Lựa chọn/lý do đang nhập được giữ khi lỗi hoặc xung đột. Điều hướng có xác nhận khi còn thay đổi chưa gửi. Sau mất phản hồi có thể tải lại thông tin để đối chiếu.

## SQL và mã nguồn

Migration mới, không sửa migration đã chạy: `008_work_assignments.sql`. Thêm `CongViec` và `NhatKyPhanCongCongViec`; đổi ràng buộc phản hồi thành duy nhất theo bài nộp + giáo viên. Các bản gửi/quyết định cũ được chuyển thành việc, giữ chủ cũ và thời điểm thực tế; thời điểm giao/hạn không từng ghi nhận để NULL, đánh dấu dữ liệu cũ và ghi nhật ký chuyển.

- `apps/api/src/assignments/`: API, kiểm tra đầu vào, truy vấn phân công và các hàm dùng chung trong giao dịch.
- `apps/api/src/writing/`, `feedback/`, `authoring/`, `writing-authoring/`: nối hàng chờ và kiểm tra người được giao vào luồng hiện có.
- `apps/web/src/features/assignments/`: hai hàng chờ, thông tin công việc, biểu mẫu và xác nhận.

## Kiểm chứng

Các bộ kiểm thử dùng MySQL riêng, trống, kiểm tra và dọn dữ liệu do chính bộ kiểm thử tạo. Không gửi thư. Dùng các lệnh `test:feedback:integration`, `test:authoring:integration`, `test:writing-authoring:integration` cho luồng HTTP; `node database/assignments-migration.integration.mjs` từ apps/api cho dữ liệu cũ; `test:database:integration` cho cấu trúc SQL. Thêm kiểm thử giao diện về xác nhận, chuyển giờ Việt Nam, giữ biểu mẫu khi xung đột và chặn rời trang.

Kết quả ngày 04/11/2026: 50 kiểm thử API, 91 kiểm thử giao diện, 20 nhóm viết/phản hồi, 12 nhóm biên soạn bài học, 11 nhóm đề viết, 3 nhóm chuyển dữ liệu cũ và 7 nhóm nền SQL đạt. Đã kiểm tra hai hàng chờ bằng trình duyệt trên máy tính và màn hình hẹp với API thật/dữ liệu thử riêng. Migration 008 đã áp dụng vào dữ liệu hiện tại; đối chiếu toàn bộ hàng của 39 bảng cũ bằng dấu vân tay trước/sau không thay đổi. Database thử đã dọn sạch.

Chặng E tiếp theo mới xây thống kê theo tháng/KPI. Chặng D đã lưu mốc phân công, hạn và nhật ký cần thiết; chưa hiển thị báo cáo lương thưởng hay tự đặt chính sách deadline.

Cập nhật Chặng E, 04/11/2026: đã nối lịch sử phân công với báo cáo theo tháng và thêm mốc học riêng để theo dõi học viên. Xem [thống kê vận hành](operations-reports.md).
