# CP02 — BC · Báo cáo nhân sự và học viên

Dự án `C:/Users/lenovo/syntaqma`; mốc CP02-S01 (2026-11-06T07:37:23.497Z). Báo cáo kiểm kê luồng, không thêm chú thích hoặc thay nghiệp vụ. Mã nguồn đầy đủ nằm trong các **phần mã thuộc cùng báo cáo** ở cuối; không dùng liên kết CP01 thay cho việc chụp mã CP02.

Bằng chứng chung: **Đã đọc mã/đối chiếu tĩnh**. Chưa thao tác giao diện/chạy lại test/gọi CSDL/SMTP/Groq trong CP02. “Luồng” là một mục đích/thao tác có kết quả riêng, không phải một trang; các biến thể giống nhau chia sẻ luồng và được liệt kê ở ma trận điều khiển. Điều kiện/quyền phải đọc theo mã hiện tại; vai trò hiển thị không thay cho quyền hoặc công việc được giao.

| Luồng | Mục tiêu | Vai trò/phạm vi |
| --- | --- | --- |
| [BC01](BC.md#bc01) | Xem tổng quan và lịch sử công việc của chính mình | Giáo viên/Biên tập viên/Quản trị viên đủ quyền báo cáo vai trò |
| [BC02](BC.md#bc02) | Xem báo cáo đội ngũ theo vai trò | Người có VAN_HANH_HE_THONG |
| [BC03](BC.md#bc03) | Mở báo cáo một nhân sự và quay về bảng | Người có VAN_HANH_HE_THONG |
| [BC04](BC.md#bc04) | Đổi tháng/không gian/hoạt động và đọc phạm vi thống kê | Nhân sự theo quyền |
| [BC05](BC.md#bc05) | Tìm/phân trang/tải lại báo cáo | Nhân sự theo quyền |
| [BC06](BC.md#bc06) | Theo dõi học viên ít hoạt động | Người có VAN_HANH_HE_THONG |
| [BC07](BC.md#bc07) | Từ báo cáo tới công việc cụ thể | Người có VAN_HANH_HE_THONG |
| [BC08](BC.md#bc08) | Ghi nhận và đọc hoạt động học gần nhất | Hệ thống |
| [BC09](BC.md#bc09) | Phân biệt trễ hạn xử lý với thời gian học viên chờ | Nhân sự/Quản trị viên |

<a id="bc01"></a>

## BC01 — Xem tổng quan và lịch sử công việc của chính mình

**Ai dùng:** Giáo viên/Biên tập viên/Quản trị viên đủ quyền báo cáo vai trò. **Điều kiện:** Chọn Tổng quan/Lịch sử ở sidebar.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| BC01.01 | ReportsWorkspace xác định mine/role/month; teacher mặc định action graded, lịch sử sidebar ẩn thẻ tổng nhưng vẫn tải cùng hợp đồng. | [apps/web/src/features/reports/ReportsWorkspace.tsx](../sources/BC-01.md#cp02-f237):1–409<br>[apps/web/src/features/staff/navigation.ts](../sources/BC-01.md#cp02-f250):1–127 |
| BC01.02 | GET mine kiểm tra quyền tương ứng role, lấy person bằng id phiên hiện tại và hiển thị summary/load/events. | [apps/api/src/reports/reports.controller.ts](../sources/BC-01.md#cp02-f122) · `ReportsController.mine`:28–44<br>[apps/api/src/reports/reports.service.ts](../sources/BC-01.md#cp02-f125) · `ReportsService.person`:77–117<br>[apps/web/src/features/reports/ReportSummary.tsx](../sources/BC-01.md#cp02-f233):1–174 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| BC01-N01 | Đổi role bằng query không cho xem báo cáo vai trò chưa có quyền. |
| BC01-N02 | Không có sự kiện → số liệu rỗng/0, không tự gán KPI hoàn thành. |

**Dữ liệu/tác động:** Đọc sự kiện nghiệp vụ/audit và tải công việc hiện tại.

**HTTP đã nối:** [HTTP042 GET /api/reports/mine](../matrices/HTTP.md#http042)

**Điều khiển trong mã:** [UI0266](../matrices/UI.md#ui0266)

<a id="bc02"></a>

## BC02 — Xem báo cáo đội ngũ theo vai trò

**Ai dùng:** Người có VAN_HANH_HE_THONG. **Điều kiện:** Chọn Báo cáo đội ngũ.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| BC02.01 | Chọn reportRole giáo viên/biên tập viên/quản trị viên, tháng và space. | [apps/web/src/features/reports/ReportsWorkspace.tsx](../sources/BC-01.md#cp02-f237):1–409 |
| BC02.02 | GET team tổng hợp theo actor/thời điểm sự kiện, giữ kết quả nhân sự từng có hoạt động dù hiện không còn quyền; hiển thị bảng và trạng thái quyền hiện hành. | [apps/api/src/reports/reports.controller.ts](../sources/BC-01.md#cp02-f122) · `ReportsController.team`:45–50<br>[apps/api/src/reports/reports.service.ts](../sources/BC-01.md#cp02-f125) · `ReportsService.team`:118–159<br>[apps/web/src/features/reports/ReportTables.tsx](../sources/BC-01.md#cp02-f234):1–394 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| BC02-N01 | Không đủ quyền → 403; không dùng một tài khoản giáo viên để đọc tất cả đội ngũ. |

**Dữ liệu/tác động:** Đọc hoạt động tháng, audit/quyền và công việc mở.

**HTTP đã nối:** [HTTP043 GET /api/reports/team](../matrices/HTTP.md#http043)

**Điều khiển trong mã:** [UI0266](../matrices/UI.md#ui0266)

<a id="bc03"></a>

## BC03 — Mở báo cáo một nhân sự và quay về bảng

**Ai dùng:** Người có VAN_HANH_HE_THONG. **Điều kiện:** Trong bảng đội ngũ.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| BC03.01 | Bấm Xem báo cáo tại hàng nhân sự → query person; ReportsWorkspace gọi team/:id. | [apps/web/src/features/reports/ReportTables.tsx](../sources/BC-01.md#cp02-f234):1–394<br>[apps/web/src/features/reports/ReportsWorkspace.tsx](../sources/BC-01.md#cp02-f237):1–409 |
| BC03.02 | Đọc events/summary/load của người đó; bấm Về bảng nhân sự bỏ person, giữ phạm vi phù hợp. | [apps/api/src/reports/reports.controller.ts](../sources/BC-01.md#cp02-f122) · `ReportsController.person`:51–56<br>[apps/api/src/reports/reports.service.ts](../sources/BC-01.md#cp02-f125) · `ReportsService.person`:77–117<br>[apps/web/src/features/reports/ReportsWorkspace.tsx](../sources/BC-01.md#cp02-f237):1–409 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| BC03-N01 | Id không tồn tại → lỗi; người hết vai trò vẫn có thể có lịch sử cần giữ. |

**Dữ liệu/tác động:** Đọc person/events, không thay phân công.

**HTTP đã nối:** [HTTP044 GET /api/reports/team/:id](../matrices/HTTP.md#http044)

**Điều khiển trong mã:** [UI0257](../matrices/UI.md#ui0257), [UI0267](../matrices/UI.md#ui0267), [UI0273](../matrices/UI.md#ui0273)

<a id="bc04"></a>

## BC04 — Đổi tháng/không gian/hoạt động và đọc phạm vi thống kê

**Ai dùng:** Nhân sự theo quyền. **Điều kiện:** Có trang báo cáo.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| BC04.01 | Đổi tháng, space, role hoặc loại hoạt động; change reset page và bỏ person/action/q khi đổi nhóm báo cáo phù hợp. | [apps/web/src/features/reports/ReportsWorkspace.tsx](../sources/BC-01.md#cp02-f237):1–409 |
| BC04.02 | reportQuery dựng khoảng tháng theo Asia/Ho_Chi_Minh; action chỉ lọc bảng sự kiện, summary/load vẫn theo phạm vi tháng/vai trò/space. | [apps/api/src/reports/reports.validation.ts](../sources/BC-02.md#cp02-f127):1–71<br>[apps/api/src/reports/reports.service.ts](../sources/BC-01.md#cp02-f125):1–205 |
| BC04.03 | Mở Cách đọc số liệu để phân biệt kết quả tháng, tải hiện tại, quá hạn và thời gian chờ. | [apps/web/src/features/reports/ReportSummary.tsx](../sources/BC-01.md#cp02-f233):1–174<br>[apps/api/src/reports/reports.queries.ts](../sources/BC-02.md#cp02-f124):1–100 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| BC04-N01 | Query tháng/space/page/action sai → 400, chỉnh lọc hoặc tải lại. |
| BC04-N02 | Lọc space loại các sự kiện gán/kết thúc vai trò toàn hệ thống khỏi số liệu tương ứng. |

**Dữ liệu/tác động:** Đọc SQL theo khoảng thời gian; không lưu KPI/lương thưởng mới.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0253](../matrices/UI.md#ui0253), [UI0254](../matrices/UI.md#ui0254), [UI0263](../matrices/UI.md#ui0263), [UI0269](../matrices/UI.md#ui0269), [UI0270](../matrices/UI.md#ui0270), [UI0271](../matrices/UI.md#ui0271)

<a id="bc05"></a>

## BC05 — Tìm/phân trang/tải lại báo cáo

**Ai dùng:** Nhân sự theo quyền. **Điều kiện:** Trong bảng báo cáo.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| BC05.01 | Nhập q và submit Tìm kiếm khi có ô tìm; Trang trước/sau đổi page; Tải lại tăng attempt. | [apps/web/src/features/reports/ReportsWorkspace.tsx](../sources/BC-01.md#cp02-f237):1–409 |
| BC05.02 | Chỉ nhận result đúng key cho mode/person/query/attempt; response cũ không hiện dưới bộ lọc mới. | [apps/web/src/features/reports/ReportsWorkspace.tsx](../sources/BC-01.md#cp02-f237):1–409 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| BC05-N01 | Tìm kiếm ở bảng đội ngũ chỉ lọc bảng, summary toàn đội giữ nguyên. |
| BC05-N02 | Bảng rỗng/lỗi → không hiển thị dữ liệu cũ như dữ liệu của kỳ mới. |

**Dữ liệu/tác động:** Query/React và đọc lại endpoint của báo cáo đang chọn.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0260](../matrices/UI.md#ui0260), [UI0261](../matrices/UI.md#ui0261), [UI0262](../matrices/UI.md#ui0262), [UI0264](../matrices/UI.md#ui0264), [UI0265](../matrices/UI.md#ui0265), [UI0268](../matrices/UI.md#ui0268)

<a id="bc06"></a>

## BC06 — Theo dõi học viên ít hoạt động

**Ai dùng:** Người có VAN_HANH_HE_THONG. **Điều kiện:** Chọn Theo dõi học viên.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| BC06.01 | Chọn ngưỡng 0/7/14/30/60/90 ngày và tìm tên/email; GET learners lấy danh sách, mốc login/học Study/Practice, bài chờ và số bài hoàn thành. | [apps/web/src/features/reports/ReportsWorkspace.tsx](../sources/BC-01.md#cp02-f237):1–409<br>[apps/api/src/reports/reports.controller.ts](../sources/BC-01.md#cp02-f122) · `ReportsController.learners`:57–65<br>[apps/api/src/reports/reports.service.ts](../sources/BC-01.md#cp02-f125) · `ReportsService.learners`:160–204 |
| BC06.02 | Mở Cách xác định không hoạt động; học viên chưa có activity lấy mốc đăng ký, login chỉ là thông tin riêng. | [apps/web/src/features/reports/ReportTables.tsx](../sources/BC-01.md#cp02-f234):1–394<br>[apps/api/src/reports/reports.service.ts](../sources/BC-01.md#cp02-f125):1–205 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| BC06-N01 | Ngưỡng ngày chỉ lọc danh sách; các nhóm tổng 7/14/30 có thể trùng nhau, q áp dụng cả tổng và bảng. |
| BC06-N02 | Trang không có nút gửi nhắc học hoặc tự khóa học viên inactive. |

**Dữ liệu/tác động:** HoatDongHocGanNhat/PhienDangNhap/TienDoBaiHoc/HoSoBaiViet/quyền Người học.

**HTTP đã nối:** [HTTP045 GET /api/reports/learners](../matrices/HTTP.md#http045)

**Điều khiển trong mã:** [UI0258](../matrices/UI.md#ui0258), [UI0259](../matrices/UI.md#ui0259), [UI0266](../matrices/UI.md#ui0266), [UI0272](../matrices/UI.md#ui0272)

<a id="bc07"></a>

## BC07 — Từ báo cáo tới công việc cụ thể

**Ai dùng:** Người có VAN_HANH_HE_THONG. **Điều kiện:** Đang xem báo cáo.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| BC07.01 | Bấm Mở hàng chờ từ summary hoặc Xem lịch sử việc tại sự kiện có jobId. | [apps/web/src/features/reports/ReportSummary.tsx](../sources/BC-01.md#cp02-f233):1–174<br>[apps/web/src/features/reports/ReportTables.tsx](../sources/BC-01.md#cp02-f234):1–394 |
| BC07.02 | Link mở /studio/admin?manage=jobs... và queue/job phù hợp; tiếp tục PC02/PC03. | [apps/web/src/features/assignments/AssignmentWorkspace.tsx](../sources/BC-02.md#cp02-f181):1–232<br>[apps/web/src/features/assignments/AssignmentDetail.tsx](../sources/BC-02.md#cp02-f180):1–402 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| BC07-N01 | Link có thể gặp job không tồn tại/quyền đổi; detail vẫn kiểm tra API. |

**Dữ liệu/tác động:** Điều hướng, không ghi phân công ngay từ số liệu.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0255](../matrices/UI.md#ui0255), [UI0256](../matrices/UI.md#ui0256)

<a id="bc08"></a>

## BC08 — Ghi nhận và đọc hoạt động học gần nhất

**Ai dùng:** Hệ thống. **Điều kiện:** Người dùng mở/lưu bài hoặc mở/lưu/nộp viết.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| BC08.01 | ProgressService/WritingService gọi recordLearningActivity trong transaction theo space và loại lesson/writing. | [apps/api/src/learning/learning-activity.ts](../sources/BC-02.md#cp02-f113):1–17<br>[apps/api/src/learning/progress.service.ts](../sources/BC-02.md#cp02-f120):1–285<br>[apps/api/src/writing/writing.service.ts](../sources/BC-02.md#cp02-f137):1–290 |
| BC08.02 | ReportsService.learners lấy MAX giữa hai space; không lấy đơn thuần lần đăng nhập làm lần học. | [apps/api/src/reports/reports.service.ts](../sources/BC-01.md#cp02-f125) · `ReportsService.learners`:160–204 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| BC08-N01 | Không có activity lịch sử → hiển thị chưa ghi nhận; không tự bịa ngày học trước khi tính năng này được ghi dữ liệu. |

**Dữ liệu/tác động:** Ghi HoatDongHocGanNhat; báo cáo đọc theo thời điểm chụp.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** Luồng nền/quy tắc/CLI hoặc được gọi qua luồng khác; không tự tạo một nút chưa có.

<a id="bc09"></a>

## BC09 — Phân biệt trễ hạn xử lý với thời gian học viên chờ

**Ai dùng:** Nhân sự/Quản trị viên. **Điều kiện:** Báo cáo có công việc/sự kiện.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| BC09.01 | reportFacts/finishJob giữ owner/assignedAt/dueAt tại sự kiện hoàn tất; báo cáo tính handlingHours từ giao việc, late bằng sự kiện so hạn. | [apps/api/src/reports/reports.queries.ts](../sources/BC-02.md#cp02-f124):1–100<br>[apps/api/src/assignments/job-flow.ts](../sources/BC-03.md#cp02-f078):1–141<br>[apps/api/src/reports/reports.service.ts](../sources/BC-01.md#cp02-f125):1–205 |
| BC09.02 | waitingHours của bài đã chấm tính từ submittedAt; tải hiện tại đọc CongViec đang mở, không giới hạn theo tháng hoàn tất. | [apps/api/src/reports/reports.service.ts](../sources/BC-01.md#cp02-f125):1–205<br>[apps/web/src/features/reports/ReportSummary.tsx](../sources/BC-01.md#cp02-f233):1–174 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| BC09-N01 | Thiếu mốc/hạn lịch sử → giá trị không xác định thay vì tự cho đúng hạn. |
| BC09-N02 | Chưa có quy tắc tính lương/thưởng hoặc endpoint trả lương trong source. |

**Dữ liệu/tác động:** Đọc snapshot sự kiện/audit và công việc hiện hành.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0253](../matrices/UI.md#ui0253), [UI0254](../matrices/UI.md#ui0254)

## Các phần mã nguồn đầy đủ của báo cáo BC

| Phần | Tệp / dòng |
| --- | --- |
| [BC-01.md](../sources/BC-01.md) | `apps/web/src/features/reports/ReportsWorkspace.tsx` (409 dòng)<br>`apps/web/src/features/staff/navigation.ts` (127 dòng)<br>`apps/api/src/reports/reports.controller.ts` (66 dòng)<br>`apps/api/src/reports/reports.service.ts` (205 dòng)<br>`apps/web/src/features/reports/ReportSummary.tsx` (174 dòng)<br>`apps/web/src/features/reports/ReportTables.tsx` (394 dòng) |
| [BC-02.md](../sources/BC-02.md) | `apps/api/src/reports/reports.validation.ts` (71 dòng)<br>`apps/api/src/reports/reports.queries.ts` (100 dòng)<br>`apps/web/src/features/assignments/AssignmentWorkspace.tsx` (232 dòng)<br>`apps/web/src/features/assignments/AssignmentDetail.tsx` (402 dòng)<br>`apps/api/src/learning/learning-activity.ts` (17 dòng)<br>`apps/api/src/learning/progress.service.ts` (285 dòng)<br>`apps/api/src/writing/writing.service.ts` (290 dòng) |
| [BC-03.md](../sources/BC-03.md) | `apps/api/src/assignments/job-flow.ts` (141 dòng)<br>`apps/api/src/learning/learning-space.ts` (9 dòng)<br>`apps/api/src/database/database.service.ts` (63 dòng)<br>`apps/api/src/learning/catalog.service.ts` (285 dòng)<br>`apps/api/src/learning/learning.contracts.ts` (68 dòng)<br>`apps/api/src/learning/grading.ts` (61 dòng)<br>`apps/api/src/learning/lesson-flow.ts` (124 dòng)<br>`apps/api/src/auth/access.guard.ts` (58 dòng)<br>`apps/api/src/administration/administration.validation.ts` (54 dòng)<br>`apps/api/src/assignments/assignment.service.ts` (291 dòng)<br>`apps/api/src/writing/writing.validation.ts` (33 dòng)<br>`apps/web/src/features/staff/StaffWork.module.css` (168 dòng)<br>`apps/web/src/shared/components/Button.tsx` (31 dòng) |
| [BC-04.md](../sources/BC-04.md) | `apps/web/src/shared/components/FormControls.tsx` (22 dòng)<br>`apps/web/src/features/writing/WritingDialog.tsx` (61 dòng)<br>`apps/web/src/features/assignments/api.ts` (116 dòng)<br>`apps/web/src/features/administration/Administration.module.css` (251 dòng)<br>`apps/web/src/shared/api/request.ts` (70 dòng)<br>`apps/web/src/shared/components/MetricCard.tsx` (21 dòng)<br>`apps/web/src/features/reports/api.ts` (161 dòng)<br>`apps/web/src/features/reports/Reports.module.css` (383 dòng)<br>`apps/web/src/features/staff/areas.ts` (44 dòng)<br>`apps/web/src/features/writing/Writing.module.css` (247 dòng) |
| [BC-05.md](../sources/BC-05.md) | `apps/web/src/shared/components/Button.module.css` (111 dòng)<br>`apps/web/src/shared/components/FormControls.module.css` (58 dòng)<br>`apps/web/src/shared/components/MetricCard.module.css` (38 dòng)<br>`apps/api/src/assignments/assignment.validation.ts` (55 dòng)<br>`apps/api/src/auth/auth.contracts.ts` (113 dòng)<br>`apps/api/src/auth/session.service.ts` (157 dòng)<br>`apps/api/src/auth/session-cookie.ts` (27 dòng)<br>`apps/api/src/auth/auth.config.ts` (28 dòng)<br>`apps/web/src/features/account/api.ts` (52 dòng)<br>`apps/web/src/features/onboarding/model/survey.ts` (88 dòng) |

Đã chụp/nhúng nguồn trước chú thích. Các tệp phụ thuộc nội bộ được đi theo import thường/chỉ kiểu/động, re-export, tài nguyên và cấu hình; thư viện bên ngoài không nhúng. Nhóm VH bổ sung mọi nguồn văn bản trong phạm vi, kể cả test, dữ liệu và CSS chưa thấy dùng. Đây là bộ báo cáo nhiều phần; chỉ gửi trang mục lục luồng không đủ để chat khác đọc code. Số dòng sau chú thích sẽ cập nhật ở CP11.

Chưa làm tại CP02: giải thích từng câu lệnh/hàm, sửa comment, kiểm thử chức năng hoặc triển khai các tính năng còn thiếu. Tiếp theo đọc sâu ở CP11; nếu source đổi phải chụp phiên bản mới, giữ nguyên CP02-S01.

[Danh mục gốc](../CP02-DANH-MUC-LUONG.md) · [Báo cáo CP02](../checkpoints/CP02.md)
