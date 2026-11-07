# CP02 — PC · Phân công công việc

Dự án `C:/Users/lenovo/syntaqma`; mốc CP02-S01 (2026-11-06T07:37:23.497Z). Báo cáo kiểm kê luồng, không thêm chú thích hoặc thay nghiệp vụ. Mã nguồn đầy đủ nằm trong các **phần mã thuộc cùng báo cáo** ở cuối; không dùng liên kết CP01 thay cho việc chụp mã CP02.

Bằng chứng chung: **Đã đọc mã/đối chiếu tĩnh**. Chưa thao tác giao diện/chạy lại test/gọi CSDL/SMTP/Groq trong CP02. “Luồng” là một mục đích/thao tác có kết quả riêng, không phải một trang; các biến thể giống nhau chia sẻ luồng và được liệt kê ở ma trận điều khiển. Điều kiện/quyền phải đọc theo mã hiện tại; vai trò hiển thị không thay cho quyền hoặc công việc được giao.

| Luồng | Mục tiêu | Vai trò/phạm vi |
| --- | --- | --- |
| [PC01](PC.md#pc01) | Đưa bài nộp/nội dung gửi duyệt vào hàng chờ quản trị | Hệ thống sau thao tác của người học/giáo viên |
| [PC02](PC.md#pc02) | Lọc/tìm/phân trang danh sách công việc | Người có VAN_HANH_HE_THONG |
| [PC03](PC.md#pc03) | Mở chi tiết công việc, lịch sử và quay về danh sách | Người có VAN_HANH_HE_THONG |
| [PC04](PC.md#pc04) | Tìm và chọn nhân sự đủ quyền cho việc | Người có VAN_HANH_HE_THONG |
| [PC05](PC.md#pc05) | Giao việc lần đầu và xác nhận hạn xử lý | Người có VAN_HANH_HE_THONG |
| [PC06](PC.md#pc06) | Đổi người phụ trách hoặc phân công lại việc cần chú ý | Người có VAN_HANH_HE_THONG |
| [PC07](PC.md#pc07) | Thu hồi phân công công việc | Người có VAN_HANH_HE_THONG |
| [PC08](PC.md#pc08) | Gia hạn công việc | Người có VAN_HANH_HE_THONG |
| [PC09](PC.md#pc09) | Rời form phân công hoặc xử lý yêu cầu thất lạc | Người quản trị đang nhập |
| [PC10](PC.md#pc10) | Kết thúc lượt xử lý và ghi lịch sử để thống kê | Hệ thống/nhân sự được phân công |

<a id="pc01"></a>

## PC01 — Đưa bài nộp/nội dung gửi duyệt vào hàng chờ quản trị

**Ai dùng:** Hệ thống sau thao tác của người học/giáo viên. **Điều kiện:** Đã nộp hoặc gửi duyệt hợp lệ.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| PC01.01 | BV07/ND08/ND22 tạo bài nộp hoặc lần gửi duyệt cố định trong transaction. | [apps/api/src/writing/writing.service.ts](../sources/PC-01.md#cp02-f137) · `WritingService.submit`:224–289<br>[apps/api/src/authoring/authoring.service.ts](../sources/PC-01.md#cp02-f099) · `AuthoringService.submit`:228–267<br>[apps/api/src/writing-authoring/writing-authoring.service.ts](../sources/PC-01.md#cp02-f134) · `WritingAuthoringService.submit`:254–285 |
| PC01.02 | enqueueJob ghi CongViec theo nguồn writing/lesson/task với người gửi/space/thời gian; chưa có người phụ trách. | [apps/api/src/assignments/job-flow.ts](../sources/PC-01.md#cp02-f078) · `enqueueJob`:84–108 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| PC01-N01 | Nguồn trùng → không tạo việc thứ hai cho cùng nguồn. |
| PC01-N02 | Không có worker tự chia bài hoặc tự gửi cho một nhân sự ngẫu nhiên. |

**Dữ liệu/tác động:** CongViec trong cùng transaction nghiệp vụ.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** Luồng nền/quy tắc/CLI hoặc được gọi qua luồng khác; không tự tạo một nút chưa có.

<a id="pc02"></a>

## PC02 — Lọc/tìm/phân trang danh sách công việc

**Ai dùng:** Người có VAN_HANH_HE_THONG. **Điều kiện:** Vào hàng chờ writing/content từ sidebar.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| PC02.01 | Chọn trạng thái, space, nhập mã/tiêu đề/người gửi rồi Tìm; queue do sidebar hoặc Select khi component được dùng độc lập. | [apps/web/src/features/assignments/AssignmentWorkspace.tsx](../sources/PC-01.md#cp02-f181):1–232 |
| PC02.02 | Filter cập nhật query và xóa page khi đổi lọc; API trả tổng/trang/danh sách; Trang trước/sau và Tải lại nạp lại. | [apps/api/src/assignments/assignment.controller.ts](../sources/PC-02.md#cp02-f073) · `AssignmentController.list`:30–34<br>[apps/api/src/assignments/assignment.service.ts](../sources/PC-02.md#cp02-f075) · `AssignmentService.list`:38–113<br>[apps/web/src/features/assignments/AssignmentWorkspace.tsx](../sources/PC-01.md#cp02-f181):1–232 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| PC02-N01 | waiting/assigned/reviewed/completed/attention/overdue là các góc nhìn khác nhau, không tự đổi trạng thái công việc. |
| PC02-N02 | Không có kết quả/lỗi query/quyền → hiện rỗng/lỗi, đổi lọc hoặc tải lại. |

**Dữ liệu/tác động:** Đọc CongViec và dữ liệu tổng hợp quyền/người xử lý.

**HTTP đã nối:** [HTTP012 GET /api/assignments](../matrices/HTTP.md#http012)

**Điều khiển trong mã:** [UI0084](../matrices/UI.md#ui0084), [UI0085](../matrices/UI.md#ui0085), [UI0086](../matrices/UI.md#ui0086), [UI0087](../matrices/UI.md#ui0087), [UI0088](../matrices/UI.md#ui0088), [UI0089](../matrices/UI.md#ui0089), [UI0090](../matrices/UI.md#ui0090), [UI0092](../matrices/UI.md#ui0092), [UI0093](../matrices/UI.md#ui0093)

<a id="pc03"></a>

## PC03 — Mở chi tiết công việc, lịch sử và quay về danh sách

**Ai dùng:** Người có VAN_HANH_HE_THONG. **Điều kiện:** Có jobId.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| PC03.01 | Bấm Xem/phân công hoặc link từ báo cáo; query job mở AssignmentDetail. | [apps/web/src/features/assignments/AssignmentWorkspace.tsx](../sources/PC-01.md#cp02-f181):1–232<br>[apps/web/src/features/assignments/AssignmentDetail.tsx](../sources/PC-02.md#cp02-f180):1–402 |
| PC03.02 | Nạp detail, hiển thị người gửi/nhận, hạn, thời gian chờ và nhật ký; Tải lại hoặc Về danh sách xóa job khỏi query. | [apps/api/src/assignments/assignment.controller.ts](../sources/PC-02.md#cp02-f073) · `AssignmentController.detail`:36–40<br>[apps/api/src/assignments/assignment.service.ts](../sources/PC-02.md#cp02-f075) · `AssignmentService.detail`:115–139<br>[apps/web/src/features/assignments/AssignmentDetail.tsx](../sources/PC-02.md#cp02-f180):1–402 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| PC03-N01 | Không tìm thấy/mạng lỗi → báo lỗi, không ghi dữ liệu. |
| PC03-N02 | Form còn nhập → PC09 trước khi rời. |

**Dữ liệu/tác động:** Đọc CongViec/NhatKyPhanCongCongViec.

**HTTP đã nối:** [HTTP013 GET /api/assignments/:id](../matrices/HTTP.md#http013)

**Điều khiển trong mã:** [UI0067](../matrices/UI.md#ui0067), [UI0068](../matrices/UI.md#ui0068), [UI0069](../matrices/UI.md#ui0069), [UI0091](../matrices/UI.md#ui0091)

<a id="pc04"></a>

## PC04 — Tìm và chọn nhân sự đủ quyền cho việc

**Ai dùng:** Người có VAN_HANH_HE_THONG. **Điều kiện:** Chi tiết công việc đã tải.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| PC04.01 | Nhập tên/email, bấm Tìm nhân sự; candidates còn được nạp khi mở detail/revision đổi. | [apps/web/src/features/assignments/AssignmentDetail.tsx](../sources/PC-02.md#cp02-f180):1–402 |
| PC04.02 | API trả người hoạt động/xác minh/có quyền chấm hoặc duyệt phù hợp và số việc còn lại/quá hạn; chọn người trong danh sách. | [apps/api/src/assignments/assignment.controller.ts](../sources/PC-02.md#cp02-f073) · `AssignmentController.candidates`:42–46<br>[apps/api/src/assignments/assignment.service.ts](../sources/PC-02.md#cp02-f075) · `AssignmentService.candidates`:141–164 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| PC04-N01 | Người gửi không thể tự xử lý việc của mình; quyền bị đổi sau khi tìm vẫn được kiểm tra khi ghi. |

**Dữ liệu/tác động:** Đọc tài khoản/quyền và tải công việc; chưa phân công.

**HTTP đã nối:** [HTTP014 GET /api/assignments/:id/candidates](../matrices/HTTP.md#http014)

**Điều khiển trong mã:** [UI0072](../matrices/UI.md#ui0072), [UI0073](../matrices/UI.md#ui0073), [UI0074](../matrices/UI.md#ui0074)

<a id="pc05"></a>

## PC05 — Giao việc lần đầu và xác nhận hạn xử lý

**Ai dùng:** Người có VAN_HANH_HE_THONG. **Điều kiện:** Công việc chưa hoàn tất, có người đủ quyền.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| PC05.01 | Chọn Giao việc, người nhận, hạn theo giờ Việt Nam và lý do; Kiểm tra phân công mở dialog; Quay lại không ghi. | [apps/web/src/features/assignments/AssignmentDetail.tsx](../sources/PC-02.md#cp02-f180):1–402 |
| PC05.02 | Xác nhận → change gửi revision/key; service kiểm tra actor/quyền người nhận, nguồn, revision và hạn giao lần đầu ở tương lai. | [apps/web/src/features/assignments/AssignmentDetail.tsx](../sources/PC-02.md#cp02-f180) · `AssignmentForm.save`:149–190<br>[apps/api/src/assignments/assignment.controller.ts](../sources/PC-02.md#cp02-f073) · `AssignmentController.change`:48–61<br>[apps/api/src/assignments/assignment.service.ts](../sources/PC-02.md#cp02-f075) · `AssignmentService.change`:166–290 |
| PC05.03 | Ghi owner/thoiDiemGiao/hanXuLy và nhật ký trước-sau; nhân sự thấy việc trong hàng chờ của họ. | [apps/api/src/assignments/assignment.service.ts](../sources/PC-02.md#cp02-f075):1–291 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| PC05-N01 | Người nhận là người gửi, hết quyền, công việc hoàn tất hoặc revision cũ → từ chối, tải lại PC03. |
| PC05-N02 | Thời gian chờ từ nộp vẫn giữ riêng; hạn xử lý gắn mốc giao việc. |

**Dữ liệu/tác động:** CongViec, NhatKyPhanCongCongViec.

**HTTP đã nối:** [HTTP015 POST /api/assignments/:id/change](../matrices/HTTP.md#http015)

**Điều khiển trong mã:** [UI0070](../matrices/UI.md#ui0070), [UI0071](../matrices/UI.md#ui0071), [UI0075](../matrices/UI.md#ui0075), [UI0076](../matrices/UI.md#ui0076), [UI0077](../matrices/UI.md#ui0077), [UI0078](../matrices/UI.md#ui0078), [UI0079](../matrices/UI.md#ui0079), [UI0080](../matrices/UI.md#ui0080)

<a id="pc06"></a>

## PC06 — Đổi người phụ trách hoặc phân công lại việc cần chú ý

**Ai dùng:** Người có VAN_HANH_HE_THONG. **Điều kiện:** Công việc có owner hoặc owner đã mất quyền.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| PC06.01 | Chọn Giao việc/Đổi người phụ trách, chọn người khác và lý do; đối chiếu hạn rồi xác nhận. | [apps/web/src/features/assignments/AssignmentDetail.tsx](../sources/PC-02.md#cp02-f180):1–402 |
| PC06.02 | AssignmentService cập nhật owner, mốc giao, revision và sự kiện reassign; quyền xử lý của người cũ không còn hợp lệ. | [apps/api/src/assignments/assignment.service.ts](../sources/PC-02.md#cp02-f075) · `AssignmentService.change`:166–290<br>[apps/api/src/assignments/job-flow.ts](../sources/PC-01.md#cp02-f078) · `requireAssigned`:34–55 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| PC06-N01 | Chọn đúng owner cũ → dùng Gia hạn thay vì reassign. |
| PC06-N02 | Bản nháp giáo viên/người duyệt cũ không tự chuyển thành bản nháp của người mới; provenance và lịch sử được giữ. |
| PC06-N03 | Việc đã reviewed có quy tắc bảo toàn hạn lượt duyệt; không tự bắt đầu lại lượt đã hoàn tất. |

**Dữ liệu/tác động:** CongViec và nhật ký chuyển người.

**HTTP đã nối:** [HTTP015 POST /api/assignments/:id/change](../matrices/HTTP.md#http015)

**Điều khiển trong mã:** [UI0070](../matrices/UI.md#ui0070), [UI0071](../matrices/UI.md#ui0071), [UI0075](../matrices/UI.md#ui0075), [UI0076](../matrices/UI.md#ui0076), [UI0077](../matrices/UI.md#ui0077), [UI0078](../matrices/UI.md#ui0078), [UI0079](../matrices/UI.md#ui0079), [UI0080](../matrices/UI.md#ui0080)

<a id="pc07"></a>

## PC07 — Thu hồi phân công công việc

**Ai dùng:** Người có VAN_HANH_HE_THONG. **Điều kiện:** Công việc có người nhận và chưa hoàn tất.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| PC07.01 | Chọn Thu hồi, nhập lý do rồi xem/xác nhận trong dialog. | [apps/web/src/features/assignments/AssignmentDetail.tsx](../sources/PC-02.md#cp02-f180):1–402 |
| PC07.02 | change bỏ owner, cập nhật trạng thái tương ứng và lịch sử; người cũ không được tiếp tục xử lý bằng API. | [apps/api/src/assignments/assignment.service.ts](../sources/PC-02.md#cp02-f075) · `AssignmentService.change`:166–290<br>[apps/api/src/assignments/job-flow.ts](../sources/PC-01.md#cp02-f078) · `requireAssigned`:34–55 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| PC07-N01 | Chưa có owner/công việc hoàn tất/revision cũ → lỗi, tải lại. |
| PC07-N02 | Thu hồi không xóa bài nộp hoặc snapshot đã gửi. |

**Dữ liệu/tác động:** CongViec, NhatKyPhanCongCongViec.

**HTTP đã nối:** [HTTP015 POST /api/assignments/:id/change](../matrices/HTTP.md#http015)

**Điều khiển trong mã:** [UI0070](../matrices/UI.md#ui0070), [UI0071](../matrices/UI.md#ui0071), [UI0075](../matrices/UI.md#ui0075), [UI0076](../matrices/UI.md#ui0076), [UI0077](../matrices/UI.md#ui0077), [UI0078](../matrices/UI.md#ui0078), [UI0079](../matrices/UI.md#ui0079), [UI0080](../matrices/UI.md#ui0080)

<a id="pc08"></a>

## PC08 — Gia hạn công việc

**Ai dùng:** Người có VAN_HANH_HE_THONG. **Điều kiện:** Có owner; lượt xử lý chưa reviewed/completed.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| PC08.01 | Chọn Gia hạn, nhập hạn mới/lý do rồi xác nhận. | [apps/web/src/features/assignments/AssignmentDetail.tsx](../sources/PC-02.md#cp02-f180):1–402 |
| PC08.02 | Service yêu cầu hạn mới sau hạn hiện tại; giữ owner, ghi nhật ký và revision. | [apps/api/src/assignments/assignment.service.ts](../sources/PC-02.md#cp02-f075) · `AssignmentService.change`:166–290 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| PC08-N01 | Lượt duyệt đã reviewed → không đổi hạn của lượt đã kết thúc. |
| PC08-N02 | Hạn mới không sau hạn cũ → từ chối. |

**Dữ liệu/tác động:** CongViec và nhật ký hạn.

**HTTP đã nối:** [HTTP015 POST /api/assignments/:id/change](../matrices/HTTP.md#http015)

**Điều khiển trong mã:** [UI0070](../matrices/UI.md#ui0070), [UI0071](../matrices/UI.md#ui0071), [UI0075](../matrices/UI.md#ui0075), [UI0076](../matrices/UI.md#ui0076), [UI0077](../matrices/UI.md#ui0077), [UI0078](../matrices/UI.md#ui0078), [UI0079](../matrices/UI.md#ui0079), [UI0080](../matrices/UI.md#ui0080)

<a id="pc09"></a>

## PC09 — Rời form phân công hoặc xử lý yêu cầu thất lạc

**Ai dùng:** Người quản trị đang nhập. **Điều kiện:** Form có thay đổi hoặc đang gửi.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| PC09.01 | Link/Back bị blocker; beforeunload cảnh báo reload/đóng tab. Chọn Ở lại hoặc Rời trang khi không busy. | [apps/web/src/features/assignments/AssignmentDetail.tsx](../sources/PC-02.md#cp02-f180):1–402 |
| PC09.02 | Nếu change lỗi, input và pending key được giữ để retry; service nhận cùng key/nội dung không lặp audit, khác nội dung thì conflict. Tải lại PC03 để đối chiếu. | [apps/web/src/features/assignments/AssignmentDetail.tsx](../sources/PC-02.md#cp02-f180) · `AssignmentForm.save`:149–190<br>[apps/api/src/assignments/assignment.service.ts](../sources/PC-02.md#cp02-f075) · `AssignmentService.change`:166–290 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| PC09-N01 | Form phân công không có cơ chế sao lưu lâu dài như bài viết; rời trang có thể mất lựa chọn chưa gửi. |

**Dữ liệu/tác động:** State/pending key; dữ liệu SQL chỉ đổi khi change thành công.

**HTTP đã nối:** [HTTP015 POST /api/assignments/:id/change](../matrices/HTTP.md#http015)

**Điều khiển trong mã:** [UI0081](../matrices/UI.md#ui0081), [UI0082](../matrices/UI.md#ui0082), [UI0083](../matrices/UI.md#ui0083)

<a id="pc10"></a>

## PC10 — Kết thúc lượt xử lý và ghi lịch sử để thống kê

**Ai dùng:** Hệ thống/nhân sự được phân công. **Điều kiện:** Công bố phản hồi hoặc quyết định/xuất bản hợp lệ.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| PC10.01 | Nghiệp vụ gọi finishJob trong transaction: approve → reviewed; completed/published → completed. | [apps/api/src/assignments/job-flow.ts](../sources/PC-01.md#cp02-f078) · `finishJob`:110–141<br>[apps/api/src/feedback/feedback.service.ts](../sources/PC-02.md#cp02-f107):1–234<br>[apps/api/src/authoring/authoring.service.ts](../sources/PC-01.md#cp02-f099):1–336<br>[apps/api/src/writing-authoring/writing-authoring.service.ts](../sources/PC-01.md#cp02-f134):1–369 |
| PC10.02 | Lưu snapshot owner/assignedAt/dueAt/revision trong nhật ký; các báo cáo đọc sự kiện lịch sử riêng với tải công việc hiện tại. | [apps/api/src/assignments/job-flow.ts](../sources/PC-01.md#cp02-f078):1–141<br>[apps/api/src/reports/reports.queries.ts](../sources/PC-02.md#cp02-f124):1–100 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| PC10-N01 | Thiếu quyền/không còn được giao → requireAssigned chặn cả quyết định/công bố. |
| PC10-N02 | Hoàn tất ở bước duyệt không tự công bố; reviewed còn chờ xuất bản. |

**Dữ liệu/tác động:** CongViec/NhatKyPhanCongCongViec trong transaction nghiệp vụ.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** Luồng nền/quy tắc/CLI hoặc được gọi qua luồng khác; không tự tạo một nút chưa có.

## Các phần mã nguồn đầy đủ của báo cáo PC

| Phần | Tệp / dòng |
| --- | --- |
| [PC-01.md](../sources/PC-01.md) | `apps/api/src/writing/writing.service.ts` (290 dòng)<br>`apps/api/src/authoring/authoring.service.ts` (336 dòng)<br>`apps/api/src/writing-authoring/writing-authoring.service.ts` (369 dòng)<br>`apps/api/src/assignments/job-flow.ts` (141 dòng)<br>`apps/web/src/features/assignments/AssignmentWorkspace.tsx` (232 dòng) |
| [PC-02.md](../sources/PC-02.md) | `apps/api/src/assignments/assignment.controller.ts` (62 dòng)<br>`apps/api/src/assignments/assignment.service.ts` (291 dòng)<br>`apps/web/src/features/assignments/AssignmentDetail.tsx` (402 dòng)<br>`apps/api/src/feedback/feedback.service.ts` (234 dòng)<br>`apps/api/src/reports/reports.queries.ts` (100 dòng)<br>`apps/api/src/auth/access.guard.ts` (58 dòng)<br>`apps/api/src/auth/request.guard.ts` (45 dòng)<br>`apps/api/src/administration/administration.validation.ts` (54 dòng)<br>`apps/api/src/assignments/assignment.validation.ts` (55 dòng)<br>`apps/api/src/database/database.service.ts` (63 dòng) |
| [PC-03.md](../sources/PC-03.md) | `apps/api/src/learning/learning.contracts.ts` (68 dòng)<br>`apps/api/src/auth/auth.contracts.ts` (113 dòng)<br>`apps/api/src/auth/session.service.ts` (157 dòng)<br>`apps/api/src/auth/session-cookie.ts` (27 dòng)<br>`apps/api/src/auth/auth.config.ts` (28 dòng)<br>`apps/api/src/authoring/authoring.validation.ts` (201 dòng)<br>`apps/api/src/authoring/publication.ts` (252 dòng)<br>`apps/api/src/feedback/feedback.validation.ts` (89 dòng)<br>`apps/api/src/ai-feedback/ai-contract.ts` (242 dòng)<br>`apps/api/src/reports/reports.validation.ts` (71 dòng)<br>`apps/api/src/writing-authoring/contracts.ts` (134 dòng) |
| [PC-04.md](../sources/PC-04.md) | `apps/api/src/writing-authoring/task-content.ts` (85 dòng)<br>`apps/api/src/writing-authoring/task-publication.ts` (124 dòng)<br>`apps/api/src/learning/learning-activity.ts` (17 dòng)<br>`apps/api/src/learning/catalog.service.ts` (285 dòng)<br>`apps/api/src/learning/learning-space.ts` (9 dòng)<br>`apps/api/src/writing/writing.validation.ts` (33 dòng)<br>`apps/web/src/features/staff/StaffWork.module.css` (168 dòng)<br>`apps/web/src/shared/components/Button.tsx` (31 dòng)<br>`apps/web/src/shared/components/FormControls.tsx` (22 dòng)<br>`apps/web/src/features/writing/WritingDialog.tsx` (61 dòng)<br>`apps/web/src/features/assignments/api.ts` (116 dòng)<br>`apps/web/src/features/administration/Administration.module.css` (251 dòng)<br>`apps/web/src/shared/api/request.ts` (70 dòng) |
| [PC-05.md](../sources/PC-05.md) | `apps/web/src/features/writing/Writing.module.css` (247 dòng)<br>`apps/web/src/shared/components/Button.module.css` (111 dòng)<br>`apps/web/src/shared/components/FormControls.module.css` (58 dòng)<br>`apps/api/src/ai-feedback/ai-prompt.ts` (27 dòng)<br>`apps/api/src/learning/lesson-flow.ts` (124 dòng) |

Đã chụp/nhúng nguồn trước chú thích. Các tệp phụ thuộc nội bộ được đi theo import thường/chỉ kiểu/động, re-export, tài nguyên và cấu hình; thư viện bên ngoài không nhúng. Nhóm VH bổ sung mọi nguồn văn bản trong phạm vi, kể cả test, dữ liệu và CSS chưa thấy dùng. Đây là bộ báo cáo nhiều phần; chỉ gửi trang mục lục luồng không đủ để chat khác đọc code. Số dòng sau chú thích sẽ cập nhật ở CP08.

Chưa làm tại CP02: giải thích từng câu lệnh/hàm, sửa comment, kiểm thử chức năng hoặc triển khai các tính năng còn thiếu. Tiếp theo đọc sâu ở CP08; nếu source đổi phải chụp phiên bản mới, giữ nguyên CP02-S01.

[Danh mục gốc](../CP02-DANH-MUC-LUONG.md) · [Báo cáo CP02](../checkpoints/CP02.md)
