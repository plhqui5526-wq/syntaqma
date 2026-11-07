# CP02 — PH · Giáo viên phản hồi bài viết

Dự án `C:/Users/lenovo/syntaqma`; mốc CP02-S01 (2026-11-06T07:37:23.497Z). Báo cáo kiểm kê luồng, không thêm chú thích hoặc thay nghiệp vụ. Mã nguồn đầy đủ nằm trong các **phần mã thuộc cùng báo cáo** ở cuối; không dùng liên kết CP01 thay cho việc chụp mã CP02.

Bằng chứng chung: **Đã đọc mã/đối chiếu tĩnh**. Chưa thao tác giao diện/chạy lại test/gọi CSDL/SMTP/Groq trong CP02. “Luồng” là một mục đích/thao tác có kết quả riêng, không phải một trang; các biến thể giống nhau chia sẻ luồng và được liệt kê ở ma trận điều khiển. Điều kiện/quyền phải đọc theo mã hiện tại; vai trò hiển thị không thay cho quyền hoặc công việc được giao.

| Luồng | Mục tiêu | Vai trò/phạm vi |
| --- | --- | --- |
| [PH01](PH.md#ph01) | Xem hàng chờ của giáo viên và mở bài được giao | Người có DANH_GIA_BAI_VIET, được phân công |
| [PH02](PH.md#ph02) | Đọc bài nộp/dàn ý và nhập nhận xét tổng quan | Giáo viên đang chấm |
| [PH03](PH.md#ph03) | Chọn đoạn, thêm và xóa nhận xét nội tuyến | Giáo viên đang chấm |
| [PH04](PH.md#ph04) | Chọn mức rubric và nhận xét từng tiêu chí | Giáo viên đang chấm |
| [PH05](PH.md#ph05) | Lưu nháp phản hồi và kiểm tra phiên bản | Giáo viên được giao bài |
| [PH06](PH.md#ph06) | Khôi phục/đối chiếu phản hồi và ghi chú chưa thêm | Giáo viên đang chấm |
| [PH07](PH.md#ph07) | Công bố phản hồi yêu cầu chỉnh sửa hoặc hoàn thành | Giáo viên được giao bài |
| [PH08](PH.md#ph08) | Rời trình chấm và bảo toàn phần nhận xét đang nhập | Giáo viên đang chấm |

<a id="ph01"></a>

## PH01 — Xem hàng chờ của giáo viên và mở bài được giao

**Ai dùng:** Người có DANH_GIA_BAI_VIET, được phân công. **Điều kiện:** Ở mục Phản hồi bài viết.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| PH01.01 | Tải danh sách tối đa 100 bài gần nhất được giao; bấm tải lại khi cần. | [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/PH-01.md#cp02-f194):1–724<br>[apps/api/src/feedback/feedback.controller.ts](../sources/PH-01.md#cp02-f105) · `FeedbackController.list`:27–31<br>[apps/api/src/feedback/feedback.service.ts](../sources/PH-01.md#cp02-f107) · `FeedbackService.list`:20–32 |
| PH01.02 | Bấm Mở bài của học viên → get; service chặn tự chấm/không được phân công, trả snapshot bài/đề/rubric và nháp của giáo viên hiện tại. | [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/PH-01.md#cp02-f194):1–724<br>[apps/api/src/feedback/feedback.controller.ts](../sources/PH-01.md#cp02-f105) · `FeedbackController.get`:32–37<br>[apps/api/src/feedback/feedback.service.ts](../sources/PH-01.md#cp02-f107) · `FeedbackService.load`:34–56 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| PH01-N01 | Không có bài/mạng lỗi → trạng thái rỗng/lỗi; không tự lấy bài của giáo viên khác. |

**Dữ liệu/tác động:** Đọc bài nộp/phiên bản/hồ sơ/CongViec/đánh giá.

**HTTP đã nối:** [HTTP033 GET /api/feedback/submissions](../matrices/HTTP.md#http033); [HTTP034 GET /api/feedback/submissions/:id](../matrices/HTTP.md#http034)

**Điều khiển trong mã:** [UI0174](../matrices/UI.md#ui0174), [UI0175](../matrices/UI.md#ui0175), [UI0176](../matrices/UI.md#ui0176)

<a id="ph02"></a>

## PH02 — Đọc bài nộp/dàn ý và nhập nhận xét tổng quan

**Ai dùng:** Giáo viên đang chấm. **Điều kiện:** Mở bài được giao.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| PH02.01 | Đọc đề/bài gốc và mở dàn ý đã nộp; phần bài gốc chỉ đọc. | [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/PH-01.md#cp02-f194):1–724 |
| PH02.02 | Nhập Điểm mạnh/Ưu tiên chỉnh sửa/Nhận xét tổng quan; change giữ dự phòng trong tab, chưa công bố cho học viên. | [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/PH-01.md#cp02-f194) · `ReviewEditor.change`:224–238<br>[apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/PH-01.md#cp02-f194) · `ReviewEditor.store`:208–223 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| PH02-N01 | Phản hồi đã công bố → khóa sửa; dữ liệu dự phòng khác được giữ riêng cho sao chép. |

**Dữ liệu/tác động:** State/sessionStorage; bài nộp không đổi.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0185](../matrices/UI.md#ui0185), [UI0186](../matrices/UI.md#ui0186), [UI0191](../matrices/UI.md#ui0191)

<a id="ph03"></a>

## PH03 — Chọn đoạn, thêm và xóa nhận xét nội tuyến

**Ai dùng:** Giáo viên đang chấm. **Điều kiện:** Phản hồi chưa công bố.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| PH03.01 | Bôi chọn đoạn trong textarea bài đã nộp; nhập nhận xét và bấm Thêm nhận xét đoạn. | [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/PH-01.md#cp02-f194):1–724 |
| PH03.02 | Ghi start/end/quote/comment vào nháp; Xóa nhận xét bỏ riêng mục đó. Đoạn/ô nhận xét đang soạn chưa Thêm vẫn là stagedNote. | [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/PH-01.md#cp02-f194):1–724<br>[apps/api/src/feedback/feedback.validation.ts](../sources/PH-01.md#cp02-f108):1–89 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| PH03-N01 | Chưa chọn đoạn/nhận xét trống/đoạn sai so với bài gốc → bị chặn theo UI/validation. |
| PH03-N02 | StagedNote chưa thêm phải thêm hoặc xóa trước công bố; Lưu nháp không tự thêm note đó. |

**Dữ liệu/tác động:** Nháp phản hồi và backup; chưa sửa SQL cho tới PH05.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0187](../matrices/UI.md#ui0187), [UI0188](../matrices/UI.md#ui0188), [UI0189](../matrices/UI.md#ui0189), [UI0190](../matrices/UI.md#ui0190)

<a id="ph04"></a>

## PH04 — Chọn mức rubric và nhận xét từng tiêu chí

**Ai dùng:** Giáo viên đang chấm. **Điều kiện:** Snapshot đề có rubric.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| PH04.01 | Chọn mức có sẵn cho từng tiêu chí, sau đó nhập nhận xét của tiêu chí. | [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/PH-01.md#cp02-f194):1–724 |
| PH04.02 | Validation đối chiếu id/score/range với rubric snapshot khi lưu; không tạo thang điểm ngoài rubric. | [apps/api/src/feedback/feedback.validation.ts](../sources/PH-01.md#cp02-f108):1–89<br>[apps/api/src/feedback/feedback.service.ts](../sources/PH-01.md#cp02-f107) · `FeedbackService.save`:81–175 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| PH04-N01 | Không có rubric → tiêu chí để trống, vẫn chấm nhận xét. |
| PH04-N02 | Công bố cần đủ mọi tiêu chí nếu rubric tồn tại. |

**Dữ liệu/tác động:** State trước lưu; tiêu chí trong nháp DanhGiaBaiViet.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0192](../matrices/UI.md#ui0192), [UI0193](../matrices/UI.md#ui0193)

<a id="ph05"></a>

## PH05 — Lưu nháp phản hồi và kiểm tra phiên bản

**Ai dùng:** Giáo viên được giao bài. **Điều kiện:** Phản hồi chưa công bố.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| PH05.01 | Bấm Lưu nháp; key/revision và feedback cùng provenance AI (nếu thay đổi) được gửi. | [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/PH-01.md#cp02-f194) · `ReviewEditor.save`:239–275<br>[apps/web/src/features/feedback/api.ts](../sources/PH-01.md#cp02-f195):1–182<br>[apps/api/src/feedback/feedback.controller.ts](../sources/PH-01.md#cp02-f105) · `FeedbackController.save`:38–44 |
| PH05.02 | FeedbackService kiểm tra quyền/phân công/phiên bản/key, rubric và đoạn quote; lưu nháp của chính giáo viên, không đưa tới học viên. | [apps/api/src/feedback/feedback.service.ts](../sources/PH-01.md#cp02-f107) · `FeedbackService.save`:81–175<br>[apps/api/src/feedback/feedback.validation.ts](../sources/PH-01.md#cp02-f108):1–89 |
| PH05.03 | Nhận revision mới và xóa backup nếu không còn note chưa thêm; notice nói rõ phần nào chưa được đưa vào nháp. | [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/PH-01.md#cp02-f194) · `ReviewEditor.save`:239–275 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| PH05-N01 | 409/mất quyền/đã công bố → giữ dữ liệu local và lỗi; PH06 để đối chiếu. |
| PH05-N02 | Không có autosave server cho phản hồi hiện tại; backup theo thay đổi và nút Lưu nháp là hai việc khác nhau. |

**Dữ liệu/tác động:** DanhGiaBaiViet nháp/BaiNopViet trạng thái đánh giá; sessionStorage.

**HTTP đã nối:** [HTTP035 POST /api/feedback/submissions/:id/draft](../matrices/HTTP.md#http035)

**Điều khiển trong mã:** [UI0194](../matrices/UI.md#ui0194)

<a id="ph06"></a>

## PH06 — Khôi phục/đối chiếu phản hồi và ghi chú chưa thêm

**Ai dùng:** Giáo viên đang chấm. **Điều kiện:** Có backup hoặc revision khác.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| PH06.01 | ReviewEditor đọc backup đúng account/bài; hiển thị bản server, dữ liệu dự phòng và stagedNote nếu có. | [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/PH-01.md#cp02-f194):1–724 |
| PH06.02 | Chọn dùng server hoặc giữ local trên revision mới; recover gọi get, sau đó muốn ghi local phải PH05. | [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/PH-01.md#cp02-f194) · `ReviewEditor.recover`:276–306<br>[apps/api/src/feedback/feedback.service.ts](../sources/PH-01.md#cp02-f107) · `FeedbackService.get`:57–62 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| PH06-N01 | get lỗi → giữ bản local; không lặng lẽ ghi đè nháp mới hơn. |

**Dữ liệu/tác động:** Đọc nháp đánh giá và backup tab.

**HTTP đã nối:** [HTTP034 GET /api/feedback/submissions/:id](../matrices/HTTP.md#http034)

**Điều khiển trong mã:** [UI0178](../matrices/UI.md#ui0178), [UI0179](../matrices/UI.md#ui0179), [UI0180](../matrices/UI.md#ui0180), [UI0181](../matrices/UI.md#ui0181), [UI0182](../matrices/UI.md#ui0182), [UI0183](../matrices/UI.md#ui0183)

<a id="ph07"></a>

## PH07 — Công bố phản hồi yêu cầu chỉnh sửa hoặc hoàn thành

**Ai dùng:** Giáo viên được giao bài. **Điều kiện:** Phản hồi đủ điều kiện.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| PH07.01 | Bấm Công bố · Yêu cầu chỉnh sửa hoặc Hoàn thành; dialog Quay lại hủy, Xác nhận mới thực hiện. | [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/PH-01.md#cp02-f194):1–724 |
| PH07.02 | publish lưu nháp nếu cần, chặn stagedNote; API kiểm tra revision/nhận xét tổng quan, ưu tiên sửa khi revise và đủ tiêu chí rubric. | [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/PH-01.md#cp02-f194) · `ReviewEditor.publish`:307–335<br>[apps/api/src/feedback/feedback.controller.ts](../sources/PH-01.md#cp02-f105) · `FeedbackController.publish`:45–66<br>[apps/api/src/feedback/feedback.service.ts](../sources/PH-01.md#cp02-f107) · `FeedbackService.publish`:176–233 |
| PH07.03 | Đánh giá DaCongBo/BaiNopViet DaDanhGia, hoàn tất job và đổi hồ sơ CanChinhSua hoặc HoanThanh; người học đọc tại BV09/BV10. | [apps/api/src/feedback/feedback.service.ts](../sources/PH-01.md#cp02-f107) · `FeedbackService.publish`:176–233<br>[apps/api/src/assignments/job-flow.ts](../sources/PH-02.md#cp02-f078) · `finishJob`:110–141 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| PH07-N01 | Thiếu tổng quan/ưu tiên sửa/tiêu chí/không được giao → từ chối, giữ nháp. |
| PH07-N02 | Lặp công bố cùng kết luận/revision phù hợp trả trạng thái; phản hồi công bố không có thao tác sửa lại tại UI. |

**Dữ liệu/tác động:** DanhGiaBaiViet/BaiNopViet/HoSoBaiViet/CongViec/audit.

**HTTP đã nối:** [HTTP036 POST /api/feedback/submissions/:id/publish](../matrices/HTTP.md#http036)

**Điều khiển trong mã:** [UI0195](../matrices/UI.md#ui0195), [UI0196](../matrices/UI.md#ui0196), [UI0197](../matrices/UI.md#ui0197), [UI0198](../matrices/UI.md#ui0198), [UI0199](../matrices/UI.md#ui0199)

<a id="ph08"></a>

## PH08 — Rời trình chấm và bảo toàn phần nhận xét đang nhập

**Ai dùng:** Giáo viên đang chấm. **Điều kiện:** Có dirty/busy hoặc stagedNote.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| PH08.01 | Bấm Về danh sách/link khác → dialog; reload/đóng tab dùng cảnh báo native. | [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/PH-01.md#cp02-f194):1–724 |
| PH08.02 | Ở lại, Lưu và rời (không có stagedNote và save thành công), hoặc Rời giữ backup trong tab; onBack nạp lại danh sách. | [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/PH-01.md#cp02-f194):1–724 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| PH08-N01 | Có note chưa Thêm → không cho Lưu và rời để tránh tưởng note đã lên server. |

**Dữ liệu/tác động:** State/backup; SQL chỉ ghi nếu chọn lưu.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0177](../matrices/UI.md#ui0177), [UI0200](../matrices/UI.md#ui0200), [UI0201](../matrices/UI.md#ui0201), [UI0202](../matrices/UI.md#ui0202), [UI0203](../matrices/UI.md#ui0203)

## Các phần mã nguồn đầy đủ của báo cáo PH

| Phần | Tệp / dòng |
| --- | --- |
| [PH-01.md](../sources/PH-01.md) | `apps/web/src/features/feedback/TeacherWorkspace.tsx` (724 dòng)<br>`apps/api/src/feedback/feedback.controller.ts` (67 dòng)<br>`apps/api/src/feedback/feedback.service.ts` (234 dòng)<br>`apps/api/src/feedback/feedback.validation.ts` (89 dòng)<br>`apps/web/src/features/feedback/api.ts` (182 dòng) |
| [PH-02.md](../sources/PH-02.md) | `apps/api/src/assignments/job-flow.ts` (141 dòng)<br>`apps/api/src/auth/access.guard.ts` (58 dòng)<br>`apps/api/src/auth/request.guard.ts` (45 dòng)<br>`apps/api/src/database/database.service.ts` (63 dòng)<br>`apps/api/src/learning/learning.contracts.ts` (68 dòng)<br>`apps/api/src/ai-feedback/ai-contract.ts` (242 dòng)<br>`apps/web/src/features/staff/StaffWork.module.css` (168 dòng)<br>`apps/web/src/shared/components/Button.tsx` (31 dòng)<br>`apps/web/src/shared/components/FormControls.tsx` (22 dòng)<br>`apps/web/src/features/feedback/PublishedFeedback.tsx` (47 dòng)<br>`apps/web/src/shared/draft-backup.ts` (51 dòng)<br>`apps/web/src/features/account/AccountContext.ts` (17 dòng)<br>`apps/web/src/features/writing/WritingDialog.tsx` (61 dòng) |
| [PH-03.md](../sources/PH-03.md) | `apps/web/src/features/feedback/AiFeedbackPanel.tsx` (475 dòng)<br>`apps/web/src/features/feedback/Teacher.module.css` (74 dòng)<br>`apps/web/src/shared/api/request.ts` (70 dòng)<br>`apps/web/src/features/writing/Writing.module.css` (247 dòng)<br>`apps/web/src/shared/components/Button.module.css` (111 dòng)<br>`apps/web/src/shared/components/FormControls.module.css` (58 dòng)<br>`apps/api/src/ai-feedback/ai-prompt.ts` (27 dòng)<br>`apps/api/src/auth/auth.contracts.ts` (113 dòng)<br>`apps/api/src/auth/session.service.ts` (157 dòng)<br>`apps/api/src/auth/session-cookie.ts` (27 dòng)<br>`apps/api/src/auth/auth.config.ts` (28 dòng) |
| [PH-04.md](../sources/PH-04.md) | `apps/web/src/features/account/api.ts` (52 dòng)<br>`apps/web/src/features/onboarding/model/survey.ts` (88 dòng)<br>`apps/web/src/features/feedback/AiFeedbackPanel.module.css` (113 dòng) |

Đã chụp/nhúng nguồn trước chú thích. Các tệp phụ thuộc nội bộ được đi theo import thường/chỉ kiểu/động, re-export, tài nguyên và cấu hình; thư viện bên ngoài không nhúng. Nhóm VH bổ sung mọi nguồn văn bản trong phạm vi, kể cả test, dữ liệu và CSS chưa thấy dùng. Đây là bộ báo cáo nhiều phần; chỉ gửi trang mục lục luồng không đủ để chat khác đọc code. Số dòng sau chú thích sẽ cập nhật ở CP09.

Chưa làm tại CP02: giải thích từng câu lệnh/hàm, sửa comment, kiểm thử chức năng hoặc triển khai các tính năng còn thiếu. Tiếp theo đọc sâu ở CP09; nếu source đổi phải chụp phiên bản mới, giữ nguyên CP02-S01.

[Danh mục gốc](../CP02-DANH-MUC-LUONG.md) · [Báo cáo CP02](../checkpoints/CP02.md)
