# Thống kê và theo dõi vận hành — Chặng E

Cập nhật 04/11/2026. Mở **Tổng quan** trên pill điều hướng trong không gian nhân sự.

## Các trang

- Giáo viên: `/studio/teacher?view=overview`. Chọn tháng, Study/Practice; bảng mặc định là bài viết đã chấm, có thể đổi sang nội dung đã gửi hoặc tất cả hoạt động.
- Biên tập viên: `/studio/editor?view=overview`. Xem lượt phê duyệt, yêu cầu sửa, xuất bản; bảng có bộ lọc từng hoạt động.
- Quản trị viên: `/studio/admin?view=overview`. Có Đội ngũ, Việc quản trị của tôi và Học viên. Bảng Đội ngũ chọn vai trò, tìm tên/email và mở báo cáo từng nhân sự. Phần Việc quản trị ghi phân công, đổi người, thu hồi, gia hạn và thay đổi vai trò.

Các bảng phân trang 20 hàng; tổng kết tháng được tính trên toàn bộ dữ liệu phù hợp, không chỉ 20 hàng đang xem. Bộ lọc tìm kiếm chỉ lọc bảng nhân sự; tổng kết toàn đội ngũ vẫn theo vai trò, tháng và không gian. Lọc hoạt động chỉ lọc bảng chi tiết, không đổi tổng kết tháng. Bộ lọc tháng/không gian/vai trò/trang nằm trong URL, dùng được Back/Forward và tải lại.

## Ý nghĩa số liệu

| Chỉ số | Cách ghi nhận |
| --- | --- |
| Giáo viên đã chấm | Một phản hồi đã công bố trên một lượt nộp; lưu nháp chưa tính |
| Giáo viên đã gửi nội dung | Một lượt gửi duyệt bài học hoặc đề viết/bộ tiêu chí; gửi lại là lượt riêng |
| Biên tập viên đã duyệt | Một quyết định phê duyệt hoặc yêu cầu sửa trên một lượt gửi |
| Biên tập viên đã xuất bản | Một lần xuất bản; ghi cho người thực sự xuất bản, tách khỏi người duyệt |
| Quản trị đã phân công | Số thao tác giao/đổi người/thu hồi/gia hạn; là thao tác, không phải số công việc duy nhất |
| Thay đổi vai trò | Nhật ký gán/kết thúc/khởi tạo có người thực hiện được xác định; không tự gán người cho nhật ký vô danh |
| Đúng/trễ hạn đã hoàn tất | So sánh thời điểm công bố phản hồi/quyết định duyệt với hạn trong bản chụp khi hoàn tất; đúng bằng hạn vẫn đúng hạn |
| Chưa có hạn | Kết quả thiếu deadline được đếm riêng, không coi là đúng hạn |
| Thời gian xử lý trung bình | Khoảng thời gian theo lịch từ lần giao cho người thực hiện đến công bố phản hồi/quyết định duyệt; không phải giờ lao động thực tế |
| Thời gian người học chờ trung bình | Từ lúc nộp đến công bố phản hồi, gồm cả chờ phân công và xử lý |
| Việc hiện tại | Tồn đang giao/chờ xuất bản và quá hạn tại thời điểm đọc, độc lập với tháng đã chọn |

Tháng dùng múi giờ Việt Nam: từ 00:00 ngày đầu tháng, đến trước 00:00 ngày đầu tháng sau. Kết quả ghi theo thời điểm hoạt động thực sự xảy ra. Ví dụ 00:00 ngày 01/11 giờ Việt Nam thuộc tháng 11, dù thời gian lưu UTC là 31/10.

Quyết định duyệt và công bố phản hồi đọc mốc giao/hạn đã chụp trong nhật ký Chặng D. Đổi người xuất bản sau khi duyệt không chuyển thành tích duyệt sang người mới hoặc sửa thời gian duyệt cũ. Dữ liệu trước Chặng D thiếu mốc phân công/hạn vẫn giữ số kết quả thực, nhưng mốc thiếu không tham gia trung bình. Hạn đã được gia hạn trước khi hoàn tất là hạn dùng đối chiếu; lịch sử gia hạn/lý do vẫn ở trang phân công. Không có SLA riêng cho xuất bản trong chặng này.

Công việc đang giao mà chưa có deadline không được đánh dấu quá hạn; có thể mở hàng chờ Chặng D để bổ sung hạn/lý do. “Chờ lâu nhất” chỉ đo bài viết chưa có phản hồi, từ lúc nộp đến hiện tại. Trong báo cáo cá nhân Quản trị viên, phần tồn là toàn hệ thống.

## Theo dõi học viên

Chỉ Quản trị viên xem danh sách toàn hệ thống. Bao gồm tài khoản hoạt động, đã xác minh và có vai trò Người học đang hiệu lực. Có tìm tên/email, lọc từ 7/14/30/60/90 ngày hoặc tất cả, phân trang và các số tổng hợp từ 7/14/30 ngày. Các nhóm này chồng nhau, không cộng chúng thành tổng.

Mỗi học viên hiển thị:

- Số ngày từ hoạt động học gần nhất; nếu chưa có mốc, tính từ khi tạo tài khoản và ghi rõ “chưa ghi nhận học”. Không khẳng định người đó chưa từng học.
- Mốc học riêng của Study và Practice; mốc chung là lần gần nhất ở một trong hai không gian.
- Lần đăng nhập gần nhất, hiển thị riêng và không thay cho mốc học.
- Lượt bài học đã hoàn thành và bài viết đang chờ phản hồi, tính từ trước đến nay.

Migration 009 thêm `HoatDongHocGanNhat`, chỉ giữ mốc gần nhất cho từng tài khoản/không gian, không chứa nội dung hoặc câu trả lời. Mở bài học, lưu tiến độ, mở nhiệm vụ viết, lưu hoặc nộp bài viết thành công cập nhật mốc trong giao dịch của hành động. Yêu cầu lỗi/gửi lại đúng mã đã xử lý không tạo lần học giả. Xem danh sách/báo cáo hoặc giáo viên trả phản hồi không cập nhật mốc này.

Dữ liệu cũ chỉ khôi phục từ mốc hành trình học, thời điểm mở hồ sơ viết và phiên bản nộp đã có. Không lấy thời điểm cập nhật hồ sơ viết vì giáo viên cũng có thể thay đổi nó. Vì thế có thể thiếu lần lưu nháp trước Chặng E. Đây là theo dõi hiện tại, không phải báo cáo chuyên cần lịch sử theo từng tháng; chưa có dữ liệu phiên học/ngày học đầy đủ để kết luận chuyên cần trong quá khứ.

## Quyền và giới hạn

Giáo viên/Biên tập viên chỉ xem báo cáo của chính mình, đúng vai trò đang có quyền. Chỉ Quản trị viên xem đội ngũ, từng nhân sự khác và học viên. Nhân sự hết quyền vẫn có lịch sử trong báo cáo quản trị, không mất kết quả cũ. API báo cáo không trả toàn văn bài viết, nội dung đề/đáp án hoặc nhận xét nháp. Các API trả `Cache-Control: no-store`.

Số liệu là cơ sở để vận hành. Chưa có điểm KPI, công thức lương thưởng, chấm công hoặc đánh giá chất lượng nhận xét. Không suy ra chất lượng nhân sự chỉ từ số lượng hay thời gian theo lịch. Xuất CSV và biểu đồ chi tiết có thể bổ sung khi định nghĩa KPI được chốt.

## Mã và kiểm chứng

- API: `apps/api/src/reports/`, với truy vấn SQL, kỳ tháng, phân quyền và tổng hợp theo người thực hiện.
- Giao diện: `apps/web/src/features/reports/`; được tải riêng khi mở Tổng quan.
- Mốc học: `apps/api/src/learning/learning-activity.ts`, nối vào học/viết; migration `009_learning_activity.sql`.
- Kiểm thử HTTP/MySQL: `bun run test:reports:integration`. Chỉ chạy trong database thử riêng, trống, có khóa chống chạy trùng và dọn sau khi hoàn tất. `--preview` là lựa chọn của script kiểm thử cho kiểm tra giao diện với tài khoản giả, chỉ lắng nghe loopback.

Đã kiểm tra ranh giới tháng Việt Nam, số liệu theo người thực hiện, đổi người xuất bản, thiếu deadline, mẫu số trung bình, tổng độc lập phân trang, tồn độc lập tháng, lịch sử người hết quyền, nội dung riêng tư, hai không gian học, hoạt động sau đăng nhập/phản hồi và hủy giao dịch khi lưu mốc lỗi. Giao diện kiểm tra chọn tháng/vai trò/nhân sự, chuyển sang tất cả hoạt động, tải lỗi, đổi tháng, lỗi cũ sau khi quay lại và bộ lọc học viên.

Kết quả kiểm chứng 04/11/2026: 59 kiểm thử API, 96 kiểm thử giao diện; các nhóm MySQL đạt gồm 7 báo cáo, 4 chuyển dữ liệu cũ, 9 học tập, 20 viết/phản hồi, 12 biên soạn bài học, 11 đề viết và 7 nền SQL. Đã kiểm tra trình duyệt với API thật/dữ liệu thử riêng, gồm bảng nhân sự đã kết thúc quyền, chuyển vai trò, chi tiết, phân trang và màn hình điện thoại. Không có lỗi JavaScript ghi nhận trong lượt kiểm tra.

Migration 009 đã áp dụng, không còn migration chờ. Đối chiếu toàn bộ hàng trong 41 bảng cũ bằng dấu vân tay trước/sau không thay đổi; cơ sở dữ liệu thử rỗng sau dọn dẹp. API và web đã khởi động/kiểm tra lại.
