# Giao diện KPI và báo cáo — giai đoạn 3

Ngày 05/11/2026. Triển khai trong checkout `C:\Users\lenovo\syntaqma`.

## Những phần đã chỉnh

- Nhóm bộ lọc báo cáo thành một panel có nút tải lại, tháng theo giờ Việt Nam, vai trò (báo cáo đội ngũ) và Study/Practice. Không lặp tiêu đề Tổng quan hoạt động dưới tiêu đề trang của sidebar.
- Hiển thị rõ phạm vi cá nhân/đội ngũ và thời điểm dữ liệu từ API bằng time/dateTime. Không dùng thời điểm trình duyệt làm thời điểm cập nhật dữ liệu.
- Kết quả tháng có bốn KPI chính. Giáo viên: đã chấm, nội dung đã gửi, đúng hạn, trễ hạn. Biên tập viên: phê duyệt, yêu cầu sửa, xuất bản, đúng hạn. Quản trị viên: phân công, đổi người, gia hạn, thay đổi vai trò. Các chỉ số bổ sung vẫn hiển thị bên dưới; không bỏ trường dữ liệu.
- Công việc hiện tại ở panel riêng, có mốc dữ liệu và chú thích không phụ thuộc tháng. Desktop dùng ba cột: Giáo viên/Biên tập viên một hàng, Quản trị viên hai hàng. KPI tháng dùng bốn cột. Hai nhóm chuyển hai/một cột khi vùng nội dung hẹp.
- Giữ MetricCard nền tảng: số cùng hàng thẳng nhau, số 0 là 0, dữ liệu thiếu là — kèm Chưa có dữ liệu. Thẻ không giả làm nút bấm. Chỉ số quá hạn hiện tại có chữ và màu cảnh báo.
- Bảng chi tiết có bộ lọc Hoạt động đặt ngay trong khối bảng. Bộ lọc vẫn thao tác được trong khi tải hoặc khi lỗi, không tháo ô chọn làm mất focus. Dữ liệu của truy vấn cũ được ẩn khi tải truy vấn mới.
- Bảng nhân sự tách các giá trị từng ghép bằng dấu / thành cột riêng: phê duyệt/yêu cầu sửa, trễ hạn/chưa có hạn, đang phụ trách/quá hạn. Cột số căn phải và dùng tabular numbers; hàng có hover. Có scope cho tiêu đề cột/hàng, caption và vùng cuộn có tên, nhận focus để cuộn bằng bàn phím.
- Trạng thái đúng/trễ/chưa có hạn, quyền hiện hành/kết thúc có chữ và nhãn pastel. Liên kết đối chiếu công việc mang đúng queue writing/content để sidebar giữ đúng mục active.
- Phân trang dùng total/page/pageSize từ API, hiển thị trang hiện tại/tổng số trang; trạng thái trống vẫn có thông tin và nút phân trang bị vô hiệu hóa đúng. Không cộng hàng đang xem để làm tổng.
- Theo dõi học viên hiển thị tổng số phù hợp tìm kiếm và bốn nhóm chỉ số. Chú thích rõ nhóm 7/14/30 ngày có thể trùng nhau, không cộng thành tổng. Hoạt động học và đăng nhập hiển thị riêng. Phần giải thích dài nằm trong mục có thể mở bằng chuột hoặc bàn phím.

## Phạm vi bộ lọc

| Bộ lọc | Phạm vi |
| --- | --- |
| Tháng, vai trò và Study/Practice | Kết quả tháng và bảng hoạt động theo hợp đồng API hiện có; công việc hiện tại không phụ thuộc tháng |
| Hoạt động | Chỉ bảng hoạt động, không thay tổng kết tháng |
| Tìm tên/email trong báo cáo đội ngũ | Chỉ danh sách nhân sự, không thay tổng KPI của đội ngũ |
| Tìm tên/email trong theo dõi học viên | Tổng chỉ số và danh sách học viên |
| Ngưỡng ngày không hoạt động | Chỉ danh sách học viên, không thay các nhóm tổng hợp |

Các route, query hiện có, quyền truy cập, cách tính KPI, snapshot và lịch sử được giữ. Không thay API hoặc CSDL. Không bổ sung số minh họa, biểu đồ tăng trưởng hay công thức lương thưởng.

## Kiểm tra

- Build web đạt; lint web đạt, không cảnh báo mã. Vite còn cảnh báo bundle chính 506.70 kB trước gzip, như giai đoạn 2.
- 113/113 kiểm thử web đạt (16 tệp). Bổ sung kiểm tra bộ lọc giữ DOM/focus qua tải và lỗi, phân trang theo tổng máy chủ và giữ query, lịch sử không lẫn KPI, tổng tìm kiếm học viên khác tổng danh sách theo ngưỡng.
- Demo riêng chạy thành công 3 kịch bản API hiện có trước khi mở giao diện. Không dùng dữ liệu sản phẩm và không gửi SMTP.
- Đối chiếu trình duyệt: báo cáo cá nhân Giáo viên, báo cáo đội ngũ Giáo viên/Biên tập viên, tổng quan và nhật ký Quản trị viên, theo dõi học viên. Lọc hoạt động và tìm kiếm không làm sai phạm vi tổng hợp. Ngưỡng 90 ngày cho danh sách trống nhưng vẫn giữ tổng 3 học viên phù hợp tìm kiếm trong demo.
- Đo tại 1920/1440/1280/1024/768/390/320 px: số KPI chính cùng hàng lệch 0 px; không tràn ngang toàn trang báo cáo Giáo viên. Nhóm công việc hiện tại của Quản trị viên tại 1440 px có hai hàng, mỗi hàng ba số, lệch 0 px.
- Bảng Biên tập viên ở 320 px: vùng trang clientWidth=scrollWidth=305 px; vùng bảng rộng khoảng 238 px và nội dung 1168 px, chỉ cuộn bên trong. Đã kiểm tra ArrowRight/ArrowLeft và focus vùng bảng trên trình duyệt.
- Không có lỗi console được ghi nhận trong lượt kiểm tra giao diện.

Ảnh bằng chứng ở outputs của cuộc trò chuyện: syntaqma-ui-stage-3-teacher.jpg, syntaqma-ui-stage-3-table.jpg, syntaqma-ui-stage-3-mobile.jpg. Chỉ dùng dữ liệu mẫu.

Không chạy lại toàn bộ verify:demo trong lần sửa trình bày này. artifacts/verification/latest.json vẫn là kết quả tổng hợp của phiên bản cũ, không đại diện cho phiên bản UI này.

## Phần tiếp theo

Giai đoạn 4 chỉnh các trang công việc bên trong: chấm, soạn, duyệt, hàng chờ/phân công và tài khoản. Giai đoạn 5 rà soát phần learner/account/viết còn lại và nghiệm thu tổng thể. Giai đoạn 3 không bổ sung báo cáo nghiệp vụ mới hoặc chức năng tính lương/KPI thưởng.
