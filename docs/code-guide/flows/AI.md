# CP02 — AI · Gợi ý AI hiện có

Dự án `C:/Users/lenovo/syntaqma`; mốc CP02-S01 (2026-11-06T07:37:23.497Z). Báo cáo kiểm kê luồng, không thêm chú thích hoặc thay nghiệp vụ. Mã nguồn đầy đủ nằm trong các **phần mã thuộc cùng báo cáo** ở cuối; không dùng liên kết CP01 thay cho việc chụp mã CP02.

Bằng chứng chung: **Đã đọc mã/đối chiếu tĩnh**. Chưa thao tác giao diện/chạy lại test/gọi CSDL/SMTP/Groq trong CP02. “Luồng” là một mục đích/thao tác có kết quả riêng, không phải một trang; các biến thể giống nhau chia sẻ luồng và được liệt kê ở ma trận điều khiển. Điều kiện/quyền phải đọc theo mã hiện tại; vai trò hiển thị không thay cho quyền hoặc công việc được giao.

| Luồng | Mục tiêu | Vai trò/phạm vi |
| --- | --- | --- |
| [AI01](AI.md#ai01) | Nạp/chọn/xem gợi ý AI đã có | Giáo viên đang chấm bài được giao |
| [AI02](AI.md#ai02) | Xác nhận gửi nội dung ra dịch vụ và tạo gợi ý | Giáo viên được giao bài |
| [AI03](AI.md#ai03) | Tạo lại gợi ý có kiểm soát | Giáo viên đang chấm |
| [AI04](AI.md#ai04) | Theo dõi xử lý, tải lại và đối chiếu yêu cầu mất phản hồi | Giáo viên/hệ thống panel |
| [AI05](AI.md#ai05) | Áp dụng gợi ý vào nháp sau khi giáo viên xác nhận | Giáo viên đang chấm |
| [AI06](AI.md#ai06) | Kiểm tra đầu ra và lưu dấu hỗ trợ AI | Hệ thống/giáo viên |

<a id="ai01"></a>

## AI01 — Nạp/chọn/xem gợi ý AI đã có

**Ai dùng:** Giáo viên đang chấm bài được giao. **Điều kiện:** Panel AI hiển thị.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| AI01.01 | Panel gọi list theo bài/teacher, đọc enabled và danh sách; chọn một lượt để xem status/nội dung/nhận xét đoạn. | [apps/web/src/features/feedback/AiFeedbackPanel.tsx](../sources/AI-01.md#cp02-f190):1–475<br>[apps/api/src/ai-feedback/ai-feedback.service.ts](../sources/AI-01.md#cp02-f065) · `AiFeedbackService.list`:96–114 |
| AI01.02 | Tải lại chỉ đọc kết quả; không phát sinh yêu cầu sinh gợi ý mới. | [apps/web/src/features/feedback/AiFeedbackPanel.tsx](../sources/AI-01.md#cp02-f190):1–475 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| AI01-N01 | AI tắt hoặc lỗi → vẫn chấm thủ công bằng PH02–PH07. |
| AI01-N02 | GET AI có thể dọn lượt processing quá hạn qua quota; không nên mô tả GET này hoàn toàn không ghi SQL. |

**Dữ liệu/tác động:** LanGoiYAI/HanMucGoiYAI, bài/phân công.

**HTTP đã nối:** [HTTP008 GET /api/feedback/submissions/:id/ai-suggestions](../matrices/HTTP.md#http008)

**Điều khiển trong mã:** [UI0162](../matrices/UI.md#ui0162), [UI0163](../matrices/UI.md#ui0163), [UI0164](../matrices/UI.md#ui0164), [UI0165](../matrices/UI.md#ui0165), [UI0184](../matrices/UI.md#ui0184)

<a id="ai02"></a>

## AI02 — Xác nhận gửi nội dung ra dịch vụ và tạo gợi ý

**Ai dùng:** Giáo viên được giao bài. **Điều kiện:** AI bật/cấu hình, chưa công bố và còn hạn mức.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| AI02.01 | Bấm Tạo gợi ý AI; dialog mô tả dữ liệu gửi Groq; đánh dấu xác nhận quyền gửi rồi Xác nhận tạo. Hủy không gọi provider. | [apps/web/src/features/feedback/AiFeedbackPanel.tsx](../sources/AI-01.md#cp02-f190):1–475 |
| AI02.02 | create gửi key/regenerate/allowExternalProcessing; API kiểm tra quyền/phân công, input snapshot, cache và quota, dự trữ lượt processing trong transaction. | [apps/web/src/features/feedback/AiFeedbackPanel.tsx](../sources/AI-01.md#cp02-f190) · `AiFeedbackPanel.generate`:149–187<br>[apps/api/src/ai-feedback/ai-feedback.service.ts](../sources/AI-01.md#cp02-f065) · `AiFeedbackService.create`:132–313<br>[apps/api/src/ai-feedback/ai-contract.ts](../sources/AI-01.md#cp02-f062):1–242 |
| AI02.03 | Gọi provider ngoài transaction; kiểm tra JSON/rubric/quote và kiểm tra lại phân công/công bố trước khi lưu succeeded/failed/cancelled. | [apps/api/src/ai-feedback/ai-feedback.service.ts](../sources/AI-01.md#cp02-f065) · `AiFeedbackService.create`:132–313<br>[apps/api/src/ai-feedback/groq-feedback.provider.ts](../sources/AI-01.md#cp02-f068):1–116 |
| AI02.04 | UI hiển thị lượt gợi ý; phản hồi của giáo viên chưa bị thay đổi hoặc công bố. | [apps/web/src/features/feedback/AiFeedbackPanel.tsx](../sources/AI-01.md#cp02-f190):1–475 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| AI02-N01 | Thiếu consent/busy/AI tắt/quota/cooldown → không sinh; HTTP429/lỗi provider báo trạng thái, tiếp tục chấm tay. |
| AI02-N02 | Phân công thay đổi hoặc đã công bố lúc provider chạy → hủy kết quả áp dụng. |

**Dữ liệu/tác động:** LanGoiYAI/HanMucGoiYAI và HTTP Groq; chưa ghi feedback giáo viên.

**HTTP đã nối:** [HTTP007 POST /api/feedback/submissions/:id/ai-suggestion](../matrices/HTTP.md#http007)

**Điều khiển trong mã:** [UI0161](../matrices/UI.md#ui0161), [UI0167](../matrices/UI.md#ui0167), [UI0168](../matrices/UI.md#ui0168), [UI0169](../matrices/UI.md#ui0169), [UI0170](../matrices/UI.md#ui0170)

<a id="ai03"></a>

## AI03 — Tạo lại gợi ý có kiểm soát

**Ai dùng:** Giáo viên đang chấm. **Điều kiện:** Đã có lượt AI và còn quyền/quota.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| AI03.01 | Bấm Tạo lại gợi ý, xác nhận lại quyền gửi nội dung; regenerate=true với key mới cho ý định mới. | [apps/web/src/features/feedback/AiFeedbackPanel.tsx](../sources/AI-01.md#cp02-f190):1–475 |
| AI03.02 | Service chặn lượt đang xử lý, tối đa hai lượt/giáo viên/lần nộp và giới hạn ngày; không có vòng retry provider tự động. | [apps/api/src/ai-feedback/ai-feedback.service.ts](../sources/AI-01.md#cp02-f065) · `AiFeedbackService.create`:132–313 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| AI03-N01 | Đủ hai lượt hoặc đang cooldown/processing → nút/endpoint từ chối; chấm thủ công. |

**Dữ liệu/tác động:** Lượt AI mới nếu hợp lệ; lượt cũ giữ lịch sử.

**HTTP đã nối:** [HTTP007 POST /api/feedback/submissions/:id/ai-suggestion](../matrices/HTTP.md#http007)

**Điều khiển trong mã:** [UI0161](../matrices/UI.md#ui0161), [UI0167](../matrices/UI.md#ui0167), [UI0168](../matrices/UI.md#ui0168), [UI0169](../matrices/UI.md#ui0169), [UI0170](../matrices/UI.md#ui0170)

<a id="ai04"></a>

## AI04 — Theo dõi xử lý, tải lại và đối chiếu yêu cầu mất phản hồi

**Ai dùng:** Giáo viên/hệ thống panel. **Điều kiện:** Có lượt processing hoặc yêu cầu chưa xác định.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| AI04.01 | Khi processing, panel đặt timeout bốn giây để đọc lại list, dọn timer khi đổi trạng thái/unmount; không tự create. | [apps/web/src/features/feedback/AiFeedbackPanel.tsx](../sources/AI-01.md#cp02-f190):1–475 |
| AI04.02 | Pending key/regenerate/beforeIds được giữ trong backup; tải lại so danh sách để nhận lượt đã có. Nếu cần Gửi lại yêu cầu trước, vẫn phải thao tác/xác nhận và dùng key cũ. | [apps/web/src/features/feedback/AiFeedbackPanel.tsx](../sources/AI-01.md#cp02-f190) · `AiFeedbackPanel.remember`:81–86<br>[apps/web/src/features/feedback/AiFeedbackPanel.tsx](../sources/AI-01.md#cp02-f190) · `AiFeedbackPanel.generate`:149–187<br>[apps/api/src/ai-feedback/ai-feedback.service.ts](../sources/AI-01.md#cp02-f065) · `AiFeedbackService.create`:132–313 |
| AI04.03 | 429 có retryAfterSeconds → khóa tạo tới hết thời gian; quota dọn processing quá hạn khi được truy cập, không có cron riêng. | [apps/web/src/features/feedback/AiFeedbackPanel.tsx](../sources/AI-01.md#cp02-f190):1–475<br>[apps/api/src/ai-feedback/ai-feedback.service.ts](../sources/AI-01.md#cp02-f065) · `AiFeedbackService.quota`:35–60 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| AI04-N01 | Lỗi list → needsRecheck, không tự gửi yêu cầu mới. |
| AI04-N02 | Key cũ với nội dung khác → conflict; không tính click Tải lại là lượt AI mới. |

**Dữ liệu/tác động:** Backup yêu cầu, LanGoiYAI/HanMucGoiYAI.

**HTTP đã nối:** [HTTP007 POST /api/feedback/submissions/:id/ai-suggestion](../matrices/HTTP.md#http007); [HTTP008 GET /api/feedback/submissions/:id/ai-suggestions](../matrices/HTTP.md#http008)

**Điều khiển trong mã:** [UI0161](../matrices/UI.md#ui0161), [UI0162](../matrices/UI.md#ui0162)

<a id="ai05"></a>

## AI05 — Áp dụng gợi ý vào nháp sau khi giáo viên xác nhận

**Ai dùng:** Giáo viên đang chấm. **Điều kiện:** Gợi ý thành công/canApply, phản hồi chưa công bố.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| AI05.01 | Bấm Áp dụng vào bản nháp, đọc cảnh báo thay thế phản hồi đang mở; Hủy giữ nguyên. | [apps/web/src/features/feedback/AiFeedbackPanel.tsx](../sources/AI-01.md#cp02-f190):1–475 |
| AI05.02 | Xác nhận → ReviewEditor.applyAi đọc lại đúng run, kiểm tra bài/canApply/quote rồi mới thay feedback local và aiRunId; giữ stagedNote đang soạn. | [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/AI-02.md#cp02-f194) · `ReviewEditor.applyAi`:336–373<br>[apps/api/src/ai-feedback/ai-feedback.service.ts](../sources/AI-01.md#cp02-f065) · `AiFeedbackService.get`:115–131 |
| AI05.03 | Giáo viên đọc/chỉnh sửa rồi PH05 lưu và PH07 công bố; áp dụng không tự ghi phản hồi server. | [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/AI-02.md#cp02-f194):1–724 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| AI05-N01 | Phân công/canApply thay đổi/quote sai/get lỗi → giữ nháp cũ và thông báo. |

**Dữ liệu/tác động:** State/backup với provenance; ghi server chỉ qua lưu nháp.

**HTTP đã nối:** [HTTP009 GET /api/feedback/submissions/:id/ai-suggestions/:runId](../matrices/HTTP.md#http009)

**Điều khiển trong mã:** [UI0166](../matrices/UI.md#ui0166), [UI0171](../matrices/UI.md#ui0171), [UI0172](../matrices/UI.md#ui0172), [UI0173](../matrices/UI.md#ui0173), [UI0184](../matrices/UI.md#ui0184)

<a id="ai06"></a>

## AI06 — Kiểm tra đầu ra và lưu dấu hỗ trợ AI

**Ai dùng:** Hệ thống/giáo viên. **Điều kiện:** Provider trả kết quả hoặc feedback có aiRunId.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| AI06.01 | Provider/contract kiểm tra schema, tiêu chí/mức có sẵn và đoạn quote chính xác; nội dung bài là dữ liệu, không làm chỉ dẫn hệ thống. | [apps/api/src/ai-feedback/ai-contract.ts](../sources/AI-01.md#cp02-f062):1–242<br>[apps/api/src/ai-feedback/ai-prompt.ts](../sources/AI-02.md#cp02-f066):1–27<br>[apps/api/src/ai-feedback/groq-feedback.provider.ts](../sources/AI-01.md#cp02-f068):1–116 |
| AI06.02 | FeedbackService kiểm tra nguồn AI đúng teacher/bài/input/phân công khi áp dụng; sau lưu giữ provenance cùng chỉnh sửa thủ công. Người học chỉ thấy nhãn hỗ trợ AI trong phản hồi công bố. | [apps/api/src/feedback/feedback.service.ts](../sources/AI-02.md#cp02-f107) · `FeedbackService.save`:81–175<br>[apps/web/src/features/feedback/PublishedFeedback.tsx](../sources/AI-02.md#cp02-f192):1–47<br>[apps/api/src/writing/writing.service.ts](../sources/AI-02.md#cp02-f137) · `WritingService.present`:154–185 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| AI06-N01 | INVALID_RESPONSE hoặc sai nguồn → không áp dụng; không cho AI quyết định hoàn thành/công bố thay giáo viên. |
| AI06-N02 | Model riêng chưa được triển khai; CP02 chỉ lập bản đồ Groq hiện có. |

**Dữ liệu/tác động:** Metadata gợi ý/feedback; không sinh điểm tổng hoặc rubric mới.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** Luồng nền/quy tắc/CLI hoặc được gọi qua luồng khác; không tự tạo một nút chưa có.

## Các phần mã nguồn đầy đủ của báo cáo AI

| Phần | Tệp / dòng |
| --- | --- |
| [AI-01.md](../sources/AI-01.md) | `apps/web/src/features/feedback/AiFeedbackPanel.tsx` (475 dòng)<br>`apps/api/src/ai-feedback/ai-feedback.service.ts` (314 dòng)<br>`apps/api/src/ai-feedback/ai-contract.ts` (242 dòng)<br>`apps/api/src/ai-feedback/groq-feedback.provider.ts` (116 dòng) |
| [AI-02.md](../sources/AI-02.md) | `apps/web/src/features/feedback/TeacherWorkspace.tsx` (724 dòng)<br>`apps/api/src/ai-feedback/ai-prompt.ts` (27 dòng)<br>`apps/api/src/feedback/feedback.service.ts` (234 dòng)<br>`apps/web/src/features/feedback/PublishedFeedback.tsx` (47 dòng)<br>`apps/api/src/writing/writing.service.ts` (290 dòng) |
| [AI-03.md](../sources/AI-03.md) | `apps/api/src/feedback/feedback.validation.ts` (89 dòng)<br>`apps/api/src/database/database.service.ts` (63 dòng)<br>`apps/api/src/learning/learning.contracts.ts` (68 dòng)<br>`apps/api/src/assignments/job-flow.ts` (141 dòng)<br>`apps/api/src/learning/learning-activity.ts` (17 dòng)<br>`apps/api/src/learning/catalog.service.ts` (285 dòng)<br>`apps/api/src/learning/learning-space.ts` (9 dòng)<br>`apps/api/src/writing/writing.validation.ts` (33 dòng)<br>`apps/web/src/shared/components/Button.tsx` (31 dòng)<br>`apps/web/src/shared/components/FormControls.tsx` (22 dòng)<br>`apps/web/src/shared/api/request.ts` (70 dòng)<br>`apps/web/src/shared/draft-backup.ts` (51 dòng)<br>`apps/web/src/features/writing/WritingDialog.tsx` (61 dòng)<br>`apps/web/src/features/feedback/api.ts` (182 dòng)<br>`apps/web/src/features/feedback/AiFeedbackPanel.module.css` (113 dòng) |
| [AI-04.md](../sources/AI-04.md) | `apps/web/src/features/staff/StaffWork.module.css` (168 dòng)<br>`apps/web/src/features/account/AccountContext.ts` (17 dòng)<br>`apps/web/src/features/feedback/Teacher.module.css` (74 dòng)<br>`apps/web/src/features/writing/Writing.module.css` (247 dòng)<br>`apps/web/src/shared/components/Button.module.css` (111 dòng)<br>`apps/web/src/shared/components/FormControls.module.css` (58 dòng)<br>`apps/api/src/learning/lesson-flow.ts` (124 dòng)<br>`apps/web/src/features/account/api.ts` (52 dòng)<br>`apps/web/src/features/onboarding/model/survey.ts` (88 dòng) |

Đã chụp/nhúng nguồn trước chú thích. Các tệp phụ thuộc nội bộ được đi theo import thường/chỉ kiểu/động, re-export, tài nguyên và cấu hình; thư viện bên ngoài không nhúng. Nhóm VH bổ sung mọi nguồn văn bản trong phạm vi, kể cả test, dữ liệu và CSS chưa thấy dùng. Đây là bộ báo cáo nhiều phần; chỉ gửi trang mục lục luồng không đủ để chat khác đọc code. Số dòng sau chú thích sẽ cập nhật ở CP09.

Chưa làm tại CP02: giải thích từng câu lệnh/hàm, sửa comment, kiểm thử chức năng hoặc triển khai các tính năng còn thiếu. Tiếp theo đọc sâu ở CP09; nếu source đổi phải chụp phiên bản mới, giữ nguyên CP02-S01.

[Danh mục gốc](../CP02-DANH-MUC-LUONG.md) · [Báo cáo CP02](../checkpoints/CP02.md)
