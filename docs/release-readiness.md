# Nghiệm thu Chặng F và phạm vi bản trình bày

Ngày 04/11/2026. Chặng F theo kế hoạch gốc là kiểm tra trọn luồng mới/cũ, hướng dẫn vận hành/trình bày và dữ liệu demo. Không đồng nghĩa mọi hạng mục trong lộ trình sản phẩm đã hoàn tất.

Cập nhật **AI Chặng E, 05/11/2026**: hoàn tất rà soát kỹ thuật, bổ sung ca lỗi/khôi phục/gia hạn/Origin và sửa phân loại JSON null. Nghiệm thu tự động cuối: **20:03:56 05/11/2026 giờ Việt Nam**, **22/22 bước đạt**, 80 kiểm thử API, 130 web, 15 công cụ AI ngoại tuyến, 18 nhóm HTTP/MySQL AI giả lập (0 request thật trong lệnh nghiệm thu). Dấu vân tay: `f5330ffdb914a4b35a5bfdee4d7dfa3ee325a9b61d30b9399ae70f2e2c2287df`. Artifact: `artifacts/verification/latest.json`. Database thử đã trống; API được nạp lại, web/session trả 200, endpoint gợi ý chưa đăng nhập trả 401. Database chính vẫn 44 bảng ứng dụng, migration 001–011 và không có migration chờ; 0 lượt AI thử trong database chính. Cấu hình AI hiện có giữ bật, không thêm migration hoặc sửa dữ liệu học viên.

Đã thử **4 request Groq thật bằng bài hư cấu: 3 đầu ra hợp lệ, 1 INVALID_RESPONSE bị chặn**. Lượt chẩn đoán riêng sau đó thành công không xóa thất bại trước. AI còn góp ý sai về practise/practice và trả nhận xét tiếng Anh khi yêu cầu tiếng Việt. Vì vậy kết luận là dùng thử trợ lý có Giáo viên kiểm tra; **chưa chứng nhận chất lượng chấm hoặc độ ổn định**. Không gửi bài học viên thật, nâng gói hoặc đổi provider. Báo cáo chi tiết và cả hai artifact tại [ai-stage-e.md](ai-stage-e.md). Các mốc dưới là lịch sử; artifact latest hiện thuộc bản E.

Cập nhật **AI Chặng D, 05/11/2026**: đã nối màn hình Giáo viên với API gợi ý, xác nhận dữ liệu gửi Groq, đọc/lịch sử, áp dụng có chủ ý, giữ bản nháp/nhận xét đoạn/nguồn AI qua lưu và tải lại. Người học chỉ nhận bản Giáo viên đã công bố kèm nhãn hỗ trợ AI. Demo thông thường tắt AI; chế độ AI giả lập có nhãn riêng. Không thêm migration. AI trên bản chính đã bật với cấu hình Free đã xác nhận; tạo gợi ý vẫn cần xác nhận từng lần. Chi tiết ở [ai-stage-d.md](ai-stage-d.md).

**Nghiệm thu Chặng D (mốc trước):** 19:36:04 05/11/2026 giờ Việt Nam, **22/22 bước đạt**, **74 kiểm thử API, 126 kiểm thử web, 15 kiểm thử công cụ AI ngoại tuyến**; bộ HTTP/MySQL AI có **16 nhóm đạt**, database thử trống. Dấu vân tay `cb4182586dd1459b4d808d97c6dca391aaf1219c2da0dba6743a1af2d30a6abc`; artifact ở `artifacts/verification/latest.json`. Đã kiểm tra trực tiếp trên demo giả lập: tạo/đọc/áp dụng/sửa/lưu/tải lại/công bố/người học xem; 1280/390/320 px không tràn ngang. Chặng D không gọi Groq thật hoặc gửi bài học viên thật. Chặng E còn phần nghiệm thu AI chuyên biệt và các lượt thật có kiểm soát; kết quả kỹ thuật không chứng nhận độ chính xác chấm.

Cập nhật **AI Chặng C, 05/11/2026**: đã thêm API tạo/đọc gợi ý riêng cho Giáo viên được phân công, lưu lượt/kết quả, chống gọi lặp, quota theo ngày Việt Nam, timeout/phục hồi và nguồn AI khi chủ động lưu nháp. Không tự công bố hoặc tính KPI. Migration 011 bổ sung hai bảng và cột nullable; database chính hiện **44 bảng**, không có migration chờ; đối chiếu toàn bộ dữ liệu/cột cũ ở 42 bảng trước/sau không đổi. Tại mốc C, AI runtime tắt mặc định để chờ giao diện Chặng D. Chi tiết ở [ai-stage-c.md](ai-stage-c.md).

**Nghiệm thu Chặng C (mốc trước):** 18:37:02 ngày 05/11/2026 giờ Việt Nam, **22/22 bước đạt**, **74 kiểm thử API, 116 kiểm thử web, 15 kiểm thử công cụ AI ngoại tuyến**, database thử trống. Dấu vân tay `ee421995afb9c6d16c1002ac424df3f30cb13624fce20b2b169843f2bc68aef0`; `artifacts/verification/latest.json` thuộc bản có backend AI Chặng C. Sau đó một request Groq thật bằng bài giả lập qua HTTP/MySQL cũng đạt, sử dụng 1.956 token; dữ liệu test đã dọn. Các lượt 20 bước/61 API và số bảng 42 ở các mục dưới được giữ làm lịch sử, không phải trạng thái hiện tại. Chất lượng chấm chưa được chứng nhận bằng bộ điểm chuẩn độc lập; Giáo viên vẫn phải duyệt như đã chốt ở Chặng B.

Cập nhật giao diện giai đoạn 5 và nghiệm thu toàn đợt (05/11/2026): đồng bộ điều khiển tài khoản/viết/khảo sát, nền active pill xanh thương hiệu, hover/focus/vùng chạm, tab học bằng bàn phím và hộp xác nhận giữ focus/khóa cuộn. Đã kiểm tra trực tiếp Study/Practice, học, viết và lưu/tải lại nháp trên demo riêng, responsive 320–1920 px. TeacherArea tải khi mở; build web không còn cảnh báo chunk lớn. Chi tiết, bằng chứng và giới hạn ở [ui-acceptance.md](ui-acceptance.md).

**Nghiệm thu UI giai đoạn 5 (mốc trước):** `bun run verify:demo` hoàn tất **11:19:30 ngày 05/11/2026 giờ Việt Nam**, **20/20 bước đạt**, **61 kiểm thử API, 116 kiểm thử web**; database thử trống. Artifact `artifacts/verification/latest.json` hiện thuộc bản UI sau giai đoạn 5, dấu vân tay `bc34dff133096fe32ff162075f55670d41cb340ad98ad468b495b4220652925b`. Các kết quả và câu “chưa chạy lại” bên dưới được giữ làm lịch sử của từng giai đoạn, không phải trạng thái nghiệm thu hiện tại. Đợt chỉnh UI năm giai đoạn hoàn tất; các phần sản phẩm còn trong lộ trình ở cuối tài liệu tiếp tục chưa hoàn tất.

Cập nhật giao diện giai đoạn 4 (05/11/2026): đồng bộ điều khiển và chỉnh bố cục các trang chấm/soạn/duyệt/phân công/tài khoản nhân sự. Build/lint đạt; **114/114 kiểm thử web** đạt; đối chiếu trực tiếp ba vai trò, nhập/lưu nháp và responsive. Ô người nhận/ngày giờ tại 320 px rộng khoảng 239 px. Chi tiết ở [staff-work-ui.md](staff-work-ui.md). Chưa chạy lại toàn bộ `verify:demo`; artifact nghiệm thu tổng hợp phía dưới thuộc bản cũ.

Cập nhật giao diện giai đoạn 3 (05/11/2026): nhóm lại KPI tháng, công việc hiện tại, bộ lọc và bảng báo cáo; phân trang/trạng thái và phạm vi số liệu rõ hơn. Build/lint đạt, **113/113 kiểm thử web** đạt; đối chiếu trình duyệt 320–1920 px với số KPI cùng hàng lệch 0 px. Phạm vi và bằng chứng ở [reports-ui.md](reports-ui.md). Chưa chạy lại toàn bộ `verify:demo`; các artifact tổng hợp bên dưới thuộc phiên bản cũ.

Cập nhật giao diện giai đoạn 2 (05/11/2026): khung nhân sự riêng có sidebar, menu theo quyền, bộ chọn vai trò và drawer điện thoại. Build/lint đạt; **109/109 kiểm thử web** đạt. Kiểm tra trình duyệt ba vai trò và responsive 320–1920 px hoàn tất trên demo riêng. Phạm vi, URL, giới hạn và bằng chứng ở [staff-sidebar.md](staff-sidebar.md). Chưa chạy lại toàn bộ `verify:demo`; artifact nghiệm thu tổng hợp bên dưới thuộc phiên bản cũ.

Cập nhật giao diện giai đoạn 1: nền tảng nút/ô nhập/thẻ KPI đã áp dụng vào báo cáo; build, lint và **100/100 kiểm thử web** đạt, có đối chiếu trực tiếp desktop/mobile. Phạm vi và bằng chứng ở [ui-foundation.md](ui-foundation.md). Chưa chạy lại toàn bộ `verify:demo` sau lần sửa UI này; `artifacts/verification/latest.json` và các dấu vân tay bên dưới là kết quả nghiệm thu tổng hợp của phiên bản trước, không phải phiên bản UI giai đoạn 1.

Cập nhật sau Chặng F: vai trò Quản trị viên/Giáo viên/Biên tập viên đang hiệu lực được học bài không theo thứ tự; người chỉ có vai trò Người học giữ học tuần tự. Migration 010 chỉ bổ sung liên kết quyền, không đổi cấu trúc bảng hoặc tiến độ. Quy tắc chi tiết ở [lesson-trail.md](lesson-trail.md). Các con số và dấu vân tay trong mục “Kết quả lượt nghiệm thu” bên dưới được giữ để đối chiếu lịch sử.

Bổ sung theo yêu cầu làm rõ: ngoại lệ của nhân sự bao gồm cả nhiệm vụ viết đã hiển thị trong khóa học đã xuất bản ở Study/Practice, không yêu cầu hoàn thành bài học trước khi mở nhiệm vụ viết mới. Người chỉ có vai trò Người học giữ điều kiện hoàn thành các bài trong Unit. Bản nháp/lịch sử đã tồn tại vẫn thuộc quyền sở hữu của người viết và được giữ như trước. Thay đổi này chỉ bổ sung điều kiện trong CatalogService, không cần migration mới hay chỉnh tiến độ. Kết quả 19:25:35 dưới đây là trước lần bổ sung nhiệm vụ viết.

Lượt nghiệm thu bao gồm ngoại lệ nhiệm vụ viết hoàn tất 19:33:50 ngày 04/11/2026 giờ Việt Nam: **20/20 bước đạt**, 61 kiểm thử API và 96 kiểm thử giao diện; database thử trống sau kiểm tra. Dấu vân tay mã nguồn: `2623600b05ce86ddd1a117e9860dfa720f43fb555f64f908557da61912804070`. Kiểm thử HTTP thật xác nhận cả ba vai trò nhân sự khi chưa có vai trò Người học vẫn mở được đề, tạo và lưu bản nháp mà chưa hoàn thành Unit; tài khoản khác không đọc được bản nháp. Các vai trò chưa bắt đầu/hết hạn/đã kết thúc không mở ngoại lệ cho đề mới; bản nháp riêng hiện có được giữ. Kiểm thử đơn vị bao phủ cả Study và Practice. Đã xác nhận nhiệm vụ viết hiện có của tài khoản chủ dự án ở trạng thái được truy cập trong khi chỉ 3/7 bài hoàn thành; bước đối chiếu này chỉ đọc, không tạo bài viết hay sửa tiến độ. API đang chạy đã nạp lại; không có thay đổi CSDL trong lần bổ sung này.

Lượt nghiệm thu sau cập nhật quyền hoàn tất 19:25:35 ngày 04/11/2026 giờ Việt Nam: **20/20 bước đạt**, 61 kiểm thử API và 96 kiểm thử giao diện. Dấu vân tay mã nguồn: `a27e56b105af78da6de3d464c9a49f5d8fdfb208d6415a19442e3e5462f56d2f`. Đã kiểm tra HTTP thật cho cả ba vai trò, cả khi không có vai trò Người học, khi có nhiều vai trò và khi phân công chưa bắt đầu/hết hạn/đã kết thúc; quyền xem/mở/lưu trở lại tuần tự và tiến độ được giữ. Kiểm thử Study/Practice, bài chưa công bố và nhiệm vụ viết vẫn đạt. Migration 010 đã áp dụng ở database chính; số tài khoản, phân công, bài học, hành trình, tiến độ, bài hoàn thành và câu trả lời đối chiếu trước/sau không đổi. Database vẫn 42 bảng ứng dụng, không có migration chờ; database thử trống sau nghiệm thu. API đang chạy đã được nạp lại. Không thực hiện lượt QA trình duyệt mới cho thay đổi này vì giao diện dùng nguyên hợp đồng quyền truy cập hiện có.

## Cách kiểm tra lại

Chạy `bun run verify:demo` từ thư mục dự án. Lệnh build một lần, kiểm tra mã, chạy các bộ kiểm thử sau theo thứ tự và dừng khi lỗi. Các bộ MySQL chỉ dùng database thử riêng, trống, có khóa chống chạy trùng và dọn các bảng do chính bộ kiểm thử tạo.

`artifacts/verification/latest.json` lưu thời điểm, trạng thái từng bước, thời lượng, đường dẫn log và dấu vân tay mã nguồn. Chỉ trạng thái `passed`, đủ các bước và `testDatabaseEmpty: true` mới là lượt hoàn tất. Mã thay đổi trong khi kiểm tra làm kết quả thất bại. Log là dữ liệu cục bộ, không đưa `.env` hoặc khóa SMTP vào báo cáo.

| Nhóm | Phạm vi |
| --- | --- |
| Build / kiểm tra mã | API, web, TypeScript và bộ quy tắc mã hiện có |
| Kiểm thử nhỏ / HTTP nền | Luồng giao diện, quyền, bảo vệ bản nháp, chấm đáp án, các hợp đồng API |
| Nội dung / SQL | Gói Unit 1, khóa ngoại, migration, baseline, từ chối sửa migration đã chạy và chuyển dữ liệu cũ |
| Tài khoản | Đăng ký, mật khẩu argon2, xác minh/gửi lại thư với adapter, đăng nhập, phiên và quyền |
| Vai trò | Gán/kết thúc, lịch sử, thu hồi ngay, quản trị cuối cùng và thao tác đồng thời |
| Học / viết / phản hồi | Mở khóa tuần tự, hàng đợi câu sai, hai tài khoản, phiên bản bài viết, lưu/nộp/lịch sử và phản hồi riêng |
| Biên soạn / xuất bản | Snapshot gửi duyệt, yêu cầu sửa/gửi lại, người được giao, xuất bản đồng thời, Study/Practice và tiến độ cũ |
| Báo cáo | Mốc tháng Việt Nam, người thực hiện, thiếu hạn, lịch sử, trung bình, tồn hiện tại, inactive và tổng 126 dòng qua nhiều trang |
| Chuỗi xuyên suốt | Đăng nhập → học → nộp → quản trị phân công → phản hồi → sửa/nộp lại; gửi nội dung → phân công → sửa/giao lại → duyệt/xuất bản → học Practice → báo cáo |

Chuỗi xuyên suốt không tự phân công ngầm trước mỗi lần đọc: nó gọi API phân công của Quản trị viên và kiểm tra tài khoản khác bị chặn. Dữ liệu demo được tạo từ cùng chuỗi hành động, sử dụng đăng nhập bình thường; không chèn cookie quản trị cho mọi yêu cầu của trình duyệt.

## Kiểm tra giao diện và dữ liệu thật

Kiểm tra trình duyệt trên bản demo riêng: đăng nhập, đích Study, pill cố định thứ tự, avatar/khảo sát, Escape, bàn phím, lộ trình, màn hình học, trang viết và bảng nhân sự trên màn hình 320 px. Các ca mất phản hồi/xung đột/Back/Forward và giữ dữ liệu được bao phủ bởi kiểm thử giao diện/API hiện có; phần nào chỉ kiểm tra tự động sẽ được ghi rõ khi tổng kết.

Hiệu ứng có quy tắc `prefers-reduced-motion` trong CSS; không thay đổi thiết lập hệ điều hành của người dùng để thử. Dữ liệu/tài khoản chính được giữ nguyên; việc khởi tạo và dọn chỉ diễn ra trong database thử được kiểm tra là rỗng lúc bắt đầu.

Đã sửa một lỗi trong kiểm thử quản trị: sau hai thao tác thu hồi chéo, người còn quyền phụ thuộc giao dịch thắng. Kiểm thử giờ xác định đúng người bị thu hồi, kiểm tra bootstrap không khôi phục người đó và vẫn cho phép thao tác lặp an toàn với người đang là quản trị. Không thay đổi quy tắc cấp quyền của sản phẩm.

Trang HTML đã dùng tên Syntaqma và ngôn ngữ giao diện tiếng Việt thay cho tên khởi tạo `web`/`en`.

## Kết quả lượt nghiệm thu ngày 04/11/2026

- Lượt tự động hoàn tất lúc 16:03:36 giờ Việt Nam: **20/20 bước đạt**, gồm 59 kiểm thử API, 96 kiểm thử giao diện, 2 kiểm thử HTTP nền, 3 hợp đồng SQL và các bộ tích hợp MySQL. Bộ báo cáo đối chiếu tổng 126 dòng qua nhiều trang. Chi tiết và thời lượng từng bước ở `artifacts/verification/latest.json`.
- Dấu vân tay mã nguồn: `ef517b4134fb25fa117611d8748efc02b4d8c097af98b2dc972260c692d14aa5`. Tài liệu này được bổ sung sau kiểm tra; không thay đổi mã đã nghiệm thu.
- Đã chạy chính lệnh `bun run demo:local`, đăng nhập bình thường bằng ba tài khoản mẫu người học, người có bản nháp và quản trị viên. Người học đến Study sau đăng nhập. Đã kiểm tra chuyển Study/Practice bằng bàn phím, thứ tự pill, avatar/khảo sát, Escape đóng avatar và trả focus về nút mở.
- Tại viewport 320 × 780: đã mở lộ trình, bài 1.2, chuyển Hoạt động/Ngữ liệu, sửa/lưu bản nháp rồi tải lại, xem bảng tổng quan nhân sự và hàng chờ phân công. Các trang được kiểm tra không tràn ngang toàn trang (chiều rộng nội dung và vùng hiển thị cùng 305 px sau phần thanh cuộn). Bảng rộng cuộn trong vùng riêng. Console không ghi nhận lỗi trong phiên kiểm tra này.
- Các vòng chấm bài và biên tập nhiều tài khoản được kiểm tra tự động qua HTTP/API thật. Không ghi nhận là đã thao tác toàn bộ các vòng đó bằng trình duyệt. Mất mạng, xung đột và bảo vệ bản nháp dựa trên các ca tự động hiện có; reduced motion mới đối chiếu CSS, chưa bật chế độ đó ở hệ điều hành để kiểm tra trực quan.
- Đã đóng demo thành công; kiểm tra lại database thử còn **0 bảng**. Database đang dùng vẫn có 42 bảng ứng dụng, migration 001–009 và không có migration chờ. Phiên này không nhập dữ liệu mẫu vào database đang dùng và không kiểm tra lại SMTP thật.
- Build web thành công, còn cảnh báo kích thước tệp JavaScript chính khoảng 501 kB trước nén. Tối ưu tải mã nằm trong công việc tiếp theo, không được coi là đã xử lý trong Chặng F.

## Nội dung và chức năng còn trong lộ trình

| Hạng mục | Trạng thái / ảnh hưởng tới bản nộp |
| --- | --- |
| Writing 1 Unit 1 | Có gói nguồn và luồng sử dụng hiện tại; giữ 7 bài, 77 hoạt động, 56 câu hỏi |
| Writing 1 Unit 2–9 | Có tài liệu Word, chưa nhập; không ghi là đã có trong website |
| Writing 2/3 | Có mục chọn khóa và Sắp ra mắt; chưa có nội dung |
| Practice thật | Có phần mềm tách dữ liệu và luồng xuất bản; chủ dự án chưa cung cấp bộ nội dung |
| Tiêu chí mới | Giữ bộ tiêu chí đã nhập từ bản cũ; bộ mới chờ chủ dự án cung cấp |
| Báo cáo bổ sung | CSV, thống kê bài/học viên riêng biệt, trung vị và mở chi tiết từ mọi thẻ tổng chưa nằm trong bản hiện tại; giữ trong backlog |
| Danh sách công việc nhân sự | Một số danh sách tác nghiệp cũ còn giới hạn 100 dòng; báo cáo và hàng chờ quản trị đã phân trang trên toàn dữ liệu |
| Chức năng sản phẩm khác | Đặt lại mật khẩu, quản lý trạng thái/xóa tài khoản, tạo khóa/Unit, các dạng hoạt động còn thiếu, thay thế/thu hồi nội dung vẫn giữ trong lộ trình |
| Vận hành Internet | HTTPS, triển khai, sao lưu/khôi phục và giám sát cần nghiệm thu riêng; kiểm thử hiện tại là cục bộ |

Số liệu vận hành không phải chấm công hoặc điểm KPI chất lượng. Công thức lương thưởng chưa được định nghĩa. Không biến các giới hạn trên thành chức năng đã hoàn thành chỉ để chốt bản nộp.

Hướng dẫn chạy, tài khoản mẫu và kịch bản: [demo-guide.md](demo-guide.md). Cách tính báo cáo: [operations-reports.md](operations-reports.md). Phân công: [work-assignments.md](work-assignments.md).
