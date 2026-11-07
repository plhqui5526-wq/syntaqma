# CP02 — BV · Bài viết của người học

Dự án `C:/Users/lenovo/syntaqma`; mốc CP02-S01 (2026-11-06T07:37:23.497Z). Báo cáo kiểm kê luồng, không thêm chú thích hoặc thay nghiệp vụ. Mã nguồn đầy đủ nằm trong các **phần mã thuộc cùng báo cáo** ở cuối; không dùng liên kết CP01 thay cho việc chụp mã CP02.

Bằng chứng chung: **Đã đọc mã/đối chiếu tĩnh**. Chưa thao tác giao diện/chạy lại test/gọi CSDL/SMTP/Groq trong CP02. “Luồng” là một mục đích/thao tác có kết quả riêng, không phải một trang; các biến thể giống nhau chia sẻ luồng và được liệt kê ở ma trận điều khiển. Điều kiện/quyền phải đọc theo mã hiện tại; vai trò hiển thị không thay cho quyền hoặc công việc được giao.

| Luồng | Mục tiêu | Vai trò/phạm vi |
| --- | --- | --- |
| [BV01](BV.md#bv01) | Mở nhiệm vụ viết và hồ sơ viết của chính mình | Người học/nhân sự có HOC_KHOA_HOC |
| [BV02](BV.md#bv02) | Xem danh sách Bài viết của tôi và mở lại | Người có quyền học |
| [BV03](BV.md#bv03) | Đọc đề/rubric, soạn dàn ý/nội dung và đổi vùng xem | Người đang viết |
| [BV04](BV.md#bv04) | Tự lưu hoặc bấm Lưu bản nháp | Người đang viết |
| [BV05](BV.md#bv05) | Khôi phục bản dự phòng sau reload | Người đang viết |
| [BV06](BV.md#bv06) | Đối chiếu xung đột bản viết | Người đang viết |
| [BV07](BV.md#bv07) | Xác nhận nộp bài, tạo phiên bản và đưa vào hàng chờ | Người đang viết |
| [BV08](BV.md#bv08) | Đối chiếu kết quả nộp khi mất phản hồi | Hệ thống/người nộp bài |
| [BV09](BV.md#bv09) | Xem lịch sử nộp, chờ phân công và phản hồi đã công bố | Người sở hữu bài |
| [BV10](BV.md#bv10) | Sửa bài theo phản hồi và nộp phiên bản tiếp theo | Người sở hữu bài |
| [BV11](BV.md#bv11) | Rời trang viết hoặc đóng/tải lại tab | Người đang viết |

<a id="bv01"></a>

## BV01 — Mở nhiệm vụ viết và hồ sơ viết của chính mình

**Ai dùng:** Người học/nhân sự có HOC_KHOA_HOC. **Điều kiện:** Có điểm viết hoặc link hồ sơ bài viết.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| BV01.01 | Đi tới /learn/writing/:id hoặc /practice/writing/:id; WritingTaskPage gọi writingApi.open theo taskId/space. | [apps/web/src/features/learning/WritingTaskPage.tsx](../sources/BV-01.md#cp02-f224):1–78<br>[apps/web/src/features/writing/api.ts](../sources/BV-01.md#cp02-f262):1–130 |
| BV01.02 | WritingService mở hồ sơ sở hữu đã có; nếu chưa có, kiểm tra quyền truy cập đề theo HC05 và chụp đề/rubric vào hồ sơ mới. | [apps/api/src/writing/writing.controller.ts](../sources/BV-01.md#cp02-f135) · `WritingController.open`:34–47<br>[apps/api/src/writing/writing.service.ts](../sources/BV-01.md#cp02-f137) · `WritingService.open`:40–90<br>[apps/api/src/learning/catalog.service.ts](../sources/BV-01.md#cp02-f110) · `CatalogService.writingTask`:177–202 |
| BV01.03 | Trả workspace/historic snapshot và ghi hoạt động học; UI dựng WritingWorkspace, lỗi có Thử lại/Về lộ trình. | [apps/web/src/features/learning/WritingTaskPage.tsx](../sources/BV-01.md#cp02-f224):1–78<br>[apps/web/src/features/writing/WritingWorkspace.tsx](../sources/BV-01.md#cp02-f261):1–312 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| BV01-N01 | Không tìm thấy/khóa đề mới/sai space → lỗi, không tạo hồ sơ. |
| BV01-N02 | Hồ sơ sở hữu đã tồn tại vẫn đọc được nếu phiên bản đề sau bị ẩn; đây là bảo toàn lịch sử, không mở đề của người khác. |

**Dữ liệu/tác động:** HoSoBaiViet, snapshot đề/rubric, HoatDongHocGanNhat.

**HTTP đã nối:** [HTTP058 POST /api/writing/tasks/:id/open](../matrices/HTTP.md#http058)

**Điều khiển trong mã:** [UI0244](../matrices/UI.md#ui0244), [UI0245](../matrices/UI.md#ui0245)

<a id="bv02"></a>

## BV02 — Xem danh sách Bài viết của tôi và mở lại

**Ai dùng:** Người có quyền học. **Điều kiện:** Mở /learn/writing.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| BV02.01 | Nạp writingApi.list; danh sách hiển thị trạng thái, thời gian và space của các hồ sơ sở hữu. | [apps/web/src/features/writing/WritingHub.tsx](../sources/BV-01.md#cp02-f260):1–83<br>[apps/api/src/writing/writing.controller.ts](../sources/BV-01.md#cp02-f135) · `WritingController.list`:29–33<br>[apps/api/src/writing/writing.service.ts](../sources/BV-01.md#cp02-f137) · `WritingService.list`:27–38 |
| BV02.02 | Bấm bài để mở route đề đúng Study/Practice → BV01; lỗi bấm Thử lại, danh sách rỗng có hướng dẫn về lộ trình. | [apps/web/src/features/writing/WritingHub.tsx](../sources/BV-01.md#cp02-f260):1–83 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| BV02-N01 | Trang danh sách dùng chung cho hai space; không giả định có /practice/writing để liệt kê riêng. |

**Dữ liệu/tác động:** Đọc HoSoBaiViet.

**HTTP đã nối:** [HTTP057 GET /api/writing/workspaces](../matrices/HTTP.md#http057)

**Điều khiển trong mã:** [UI0034](../matrices/UI.md#ui0034), [UI0356](../matrices/UI.md#ui0356), [UI0357](../matrices/UI.md#ui0357), [UI0358](../matrices/UI.md#ui0358)

<a id="bv03"></a>

## BV03 — Đọc đề/rubric, soạn dàn ý/nội dung và đổi vùng xem

**Ai dùng:** Người đang viết. **Điều kiện:** Workspace đã mở.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| BV03.01 | Đọc yêu cầu, mở/đóng ngữ liệu và tiêu chí bằng summary; rubric có thể để trống. | [apps/web/src/features/writing/WritingBrief.tsx](../sources/BV-01.md#cp02-f257):1–74 |
| BV03.02 | Chọn Soạn bài, nhập dàn ý/nội dung; đếm từ/ký tự tại UI. change lưu dự phòng theo account/workspace trong tab. | [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/BV-01.md#cp02-f261):1–312<br>[apps/web/src/features/writing/useWritingDraft.ts](../sources/BV-02.md#cp02-f264) · `useWritingDraft.change`:61–66<br>[apps/web/src/features/writing/draft-storage.ts](../sources/BV-02.md#cp02-f263):1–50 |
| BV03.03 | Chọn Lịch sử nộp chỉ đổi tab; nội dung đang soạn được giữ trong hook. | [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/BV-01.md#cp02-f261):1–312 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| BV03-N01 | Chờ phản hồi/hoàn thành → nội dung readOnly; chỉ BanNhap/CanChinhSua được sửa. |
| BV03-N02 | Storage lỗi → cảnh báo, còn có thể lưu server hoặc sao chép. |

**Dữ liệu/tác động:** React/sessionStorage; chỉnh sửa chưa phải bài nộp.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0351](../matrices/UI.md#ui0351), [UI0352](../matrices/UI.md#ui0352), [UI0353](../matrices/UI.md#ui0353), [UI0354](../matrices/UI.md#ui0354), [UI0361](../matrices/UI.md#ui0361), [UI0367](../matrices/UI.md#ui0367), [UI0368](../matrices/UI.md#ui0368)

<a id="bv04"></a>

## BV04 — Tự lưu hoặc bấm Lưu bản nháp

**Ai dùng:** Người đang viết. **Điều kiện:** Bản nháp có thay đổi và được sửa.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| BV04.01 | Chờ 1.500ms sau thay đổi hoặc bấm Lưu bản nháp; autosave chỉ chạy khi không busy/error/conflict/submitting. | [apps/web/src/features/writing/useWritingDraft.ts](../sources/BV-02.md#cp02-f264) · `useWritingDraft`:11–221<br>[apps/web/src/features/writing/WritingWorkspace.tsx](../sources/BV-01.md#cp02-f261):1–312 |
| BV04.02 | save phát lại pending save nếu mất phản hồi, gửi content/outline/revision/key rồi nhận workspace mới. | [apps/web/src/features/writing/useWritingDraft.ts](../sources/BV-02.md#cp02-f264) · `useWritingDraft`:11–221<br>[apps/web/src/features/writing/api.ts](../sources/BV-01.md#cp02-f262):1–130<br>[apps/api/src/writing/writing.controller.ts](../sources/BV-01.md#cp02-f135) · `WritingController.save`:53–66<br>[apps/api/src/writing/writing.service.ts](../sources/BV-01.md#cp02-f137) · `WritingService.save`:187–211 |
| BV04.03 | Cập nhật revision/trạng thái đã lưu; nếu còn gõ tiếp trong lúc gửi, giữ nội dung mới để lần sau lưu. | [apps/web/src/features/writing/useWritingDraft.ts](../sources/BV-02.md#cp02-f264):1–221 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| BV04-N01 | 409 → BV06; mạng lỗi → giữ pending/local và lỗi, người dùng bấm lưu lại. |
| BV04-N02 | Save không tạo BaiNopViet hoặc giao việc cho giáo viên. |

**Dữ liệu/tác động:** HoSoBaiViet bản nháp và khóa lưu; ghi hoạt động viết.

**HTTP đã nối:** [HTTP060 POST /api/writing/workspaces/:id/draft](../matrices/HTTP.md#http060)

**Điều khiển trong mã:** [UI0369](../matrices/UI.md#ui0369)

<a id="bv05"></a>

## BV05 — Khôi phục bản dự phòng sau reload

**Ai dùng:** Người đang viết. **Điều kiện:** Có nháp tab cho đúng account/workspace.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| BV05.01 | Hook đọc/kiểm tra cấu trúc nháp và pending request; khôi phục nội dung thay vì tự xóa. | [apps/web/src/features/writing/useWritingDraft.ts](../sources/BV-02.md#cp02-f264):1–221<br>[apps/web/src/features/writing/draft-storage.ts](../sources/BV-02.md#cp02-f263):1–50 |
| BV05.02 | Nếu revision lệch mà không có pending cần đối chiếu → bật conflict; nếu hồ sơ đã khóa vẫn hiển thị phần dự phòng để sao chép. | [apps/web/src/features/writing/useWritingDraft.ts](../sources/BV-02.md#cp02-f264):1–221<br>[apps/web/src/features/writing/WritingWorkspace.tsx](../sources/BV-01.md#cp02-f261):1–312 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| BV05-N01 | Nháp không hợp lệ/storage lỗi → dùng bản server/cảnh báo. |
| BV05-N02 | Khôi phục không đồng nghĩa nội dung đó đã thuộc phiên bản đã nộp. |

**Dữ liệu/tác động:** sessionStorage; không tạo bài nộp.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** Luồng nền/quy tắc/CLI hoặc được gọi qua luồng khác; không tự tạo một nút chưa có.

<a id="bv06"></a>

## BV06 — Đối chiếu xung đột bản viết

**Ai dùng:** Người đang viết. **Điều kiện:** Nháp khác revision server hoặc save trả 409.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| BV06.01 | Mở bản máy chủ trong details để so sánh; chọn Dùng bản mới nhất hoặc Giữ nội dung đang nhập. | [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/BV-01.md#cp02-f261):1–312 |
| BV06.02 | resolveConflict tải workspace; dùng server thay text hoặc giữ local trên revision mới. Muốn ghi local phải lưu lại BV04. | [apps/web/src/features/writing/useWritingDraft.ts](../sources/BV-02.md#cp02-f264) · `useWritingDraft.resolveConflict`:141–166<br>[apps/api/src/writing/writing.controller.ts](../sources/BV-01.md#cp02-f135) · `WritingController.get`:48–52<br>[apps/api/src/writing/writing.service.ts](../sources/BV-01.md#cp02-f137) · `WritingService.get`:147–152 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| BV06-N01 | Tải server lỗi → vẫn giữ nội dung local; chưa xóa conflict. |

**Dữ liệu/tác động:** Đọc workspace rồi cập nhật state/backup; lựa chọn giữ local chưa tự ghi SQL.

**HTTP đã nối:** [HTTP059 GET /api/writing/workspaces/:id](../matrices/HTTP.md#http059)

**Điều khiển trong mã:** [UI0363](../matrices/UI.md#ui0363), [UI0364](../matrices/UI.md#ui0364), [UI0365](../matrices/UI.md#ui0365), [UI0366](../matrices/UI.md#ui0366)

<a id="bv07"></a>

## BV07 — Xác nhận nộp bài, tạo phiên bản và đưa vào hàng chờ

**Ai dùng:** Người đang viết. **Điều kiện:** Có nội dung hợp lệ và trạng thái được nộp.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| BV07.01 | Bấm Nộp bài, đọc dialog; Viết tiếp/Hủy quay lại, Xác nhận mới gọi submit. | [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/BV-01.md#cp02-f261):1–312 |
| BV07.02 | Hook lưu hết thay đổi trước; submit gửi revision/key. API kiểm tra sở hữu/trạng thái/từ tối thiểu/tối đa và chống trùng. | [apps/web/src/features/writing/useWritingDraft.ts](../sources/BV-02.md#cp02-f264) · `useWritingDraft.submit`:168–203<br>[apps/api/src/writing/writing.controller.ts](../sources/BV-01.md#cp02-f135) · `WritingController.submit`:67–80<br>[apps/api/src/writing/writing.service.ts](../sources/BV-01.md#cp02-f137) · `WritingService.submit`:224–289 |
| BV07.03 | Transaction tạo PhienBanBaiViet/BaiNopViet, enqueueJob writing chưa có người nhận, đổi hồ sơ ChoPhanHoi. | [apps/api/src/writing/writing.service.ts](../sources/BV-01.md#cp02-f137) · `WritingService.submit`:224–289<br>[apps/api/src/assignments/job-flow.ts](../sources/BV-02.md#cp02-f078) · `enqueueJob`:84–108 |
| BV07.04 | UI khóa sửa và hiển thị phiên bản trong lịch sử; Quản trị viên phân công ở PC05. | [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/BV-01.md#cp02-f261):1–312 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| BV07-N01 | Nội dung trống/sai số từ/conflict → chưa nộp, giữ bài để sửa. |
| BV07-N02 | Giới hạn số câu được hiển thị để đối chiếu; server không tự đếm dấu câu để quyết định đạt. |
| BV07-N03 | Không tự đưa bài cho giáo viên bất kỳ khi chưa phân công. |

**Dữ liệu/tác động:** PhienBanBaiViet/BaiNopViet/HoSoBaiViet/CongViec; snapshot bất biến.

**HTTP đã nối:** [HTTP061 POST /api/writing/workspaces/:id/submissions](../matrices/HTTP.md#http061)

**Điều khiển trong mã:** [UI0370](../matrices/UI.md#ui0370), [UI0373](../matrices/UI.md#ui0373), [UI0374](../matrices/UI.md#ui0374), [UI0375](../matrices/UI.md#ui0375)

<a id="bv08"></a>

## BV08 — Đối chiếu kết quả nộp khi mất phản hồi

**Ai dùng:** Hệ thống/người nộp bài. **Điều kiện:** Submit lỗi hoặc phản hồi không xác định.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| BV08.01 | Hook đọc lại workspace; nếu ChoPhanHoi và cùng nội dung thì nhận đã nộp thay vì nộp lại theo phỏng đoán. | [apps/web/src/features/writing/useWritingDraft.ts](../sources/BV-02.md#cp02-f264) · `useWritingDraft.submit`:168–203 |
| BV08.02 | Nếu dữ liệu khác bật conflict, nếu còn chưa xác định thì giữ text/lỗi/pending để người dùng kiểm tra lại. | [apps/web/src/features/writing/useWritingDraft.ts](../sources/BV-02.md#cp02-f264):1–221<br>[apps/api/src/writing/writing.service.ts](../sources/BV-01.md#cp02-f137) · `WritingService.submit`:224–289 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| BV08-N01 | BaiNopViet kiểm tra key để không tạo bản nộp trùng; không coi mọi lỗi mạng là rollback. |

**Dữ liệu/tác động:** Đọc hồ sơ và trạng thái bền vững.

**HTTP đã nối:** [HTTP059 GET /api/writing/workspaces/:id](../matrices/HTTP.md#http059); [HTTP061 POST /api/writing/workspaces/:id/submissions](../matrices/HTTP.md#http061)

**Điều khiển trong mã:** Luồng nền/quy tắc/CLI hoặc được gọi qua luồng khác; không tự tạo một nút chưa có.

<a id="bv09"></a>

## BV09 — Xem lịch sử nộp, chờ phân công và phản hồi đã công bố

**Ai dùng:** Người sở hữu bài. **Điều kiện:** Workspace có lịch sử.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| BV09.01 | Bấm Lịch sử nộp rồi mở từng phiên bản; xem dàn ý/nội dung/số từ và trạng thái chờ phân công/chờ phản hồi/đã đánh giá. | [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/BV-01.md#cp02-f261):1–312 |
| BV09.02 | Phản hồi chỉ hiển thị khi đã công bố; đọc tổng quan/ưu tiên/tiêu chí/nhận xét đoạn, nhãn có hỗ trợ AI nếu có. | [apps/web/src/features/feedback/PublishedFeedback.tsx](../sources/BV-02.md#cp02-f192):1–47<br>[apps/api/src/writing/writing.service.ts](../sources/BV-01.md#cp02-f137) · `WritingService.present`:154–185 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| BV09-N01 | Nháp giáo viên/gợi ý AI chưa công bố không xuất hiện cho người học. |
| BV09-N02 | Không có polling bài viết tự động tại trang này; mở lại trang/workspace để lấy phản hồi mới. |

**Dữ liệu/tác động:** Đọc snapshot/bài nộp/phản hồi đã công bố; không sửa lịch sử.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0362](../matrices/UI.md#ui0362), [UI0371](../matrices/UI.md#ui0371), [UI0372](../matrices/UI.md#ui0372)

<a id="bv10"></a>

## BV10 — Sửa bài theo phản hồi và nộp phiên bản tiếp theo

**Ai dùng:** Người sở hữu bài. **Điều kiện:** Giáo viên công bố kết luận revise.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| BV10.01 | Mở lại workspace: trạng thái CanChinhSua, xem phản hồi đã công bố và chỉnh nội dung. | [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/BV-01.md#cp02-f261):1–312<br>[apps/api/src/writing/writing.service.ts](../sources/BV-01.md#cp02-f137):1–290 |
| BV10.02 | Lưu/nộp lại theo BV04/BV07; tạo lần nộp mới/công việc mới, giữ lần nộp và phản hồi cũ. | [apps/api/src/writing/writing.service.ts](../sources/BV-01.md#cp02-f137) · `WritingService.submit`:224–289<br>[apps/api/src/feedback/feedback.service.ts](../sources/BV-02.md#cp02-f107) · `FeedbackService.publish`:176–233 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| BV10-N01 | Kết luận complete → HoanThanh, không có thao tác mở lại để sửa tại UI hiện tại. |

**Dữ liệu/tác động:** Phiên bản/bài nộp/công việc mới; không ghi đè lịch sử cũ.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** Luồng nền/quy tắc/CLI hoặc được gọi qua luồng khác; không tự tạo một nút chưa có.

<a id="bv11"></a>

## BV11 — Rời trang viết hoặc đóng/tải lại tab

**Ai dùng:** Người đang viết. **Điều kiện:** Có dirty/busy/submitting/resolving.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| BV11.01 | Link/Back trong app bị blocker; reload/đóng tab dùng beforeunload native. | [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/BV-01.md#cp02-f261):1–312<br>[apps/web/src/features/writing/useWritingDraft.ts](../sources/BV-02.md#cp02-f264):1–221 |
| BV11.02 | Chọn Ở lại, Lưu và rời trang chỉ khi save thành công, hoặc Rời trang giữ bản dự phòng; Escape đóng dialog ở lại. | [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/BV-01.md#cp02-f261):1–312 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| BV11-N01 | Lỗi lưu/conflict → không tự rời bằng Lưu và rời trang; có thể ở lại/đối chiếu. |
| BV11-N02 | Dự phòng chỉ trong tab, không hứa giữ sau đóng hẳn tab. |

**Dữ liệu/tác động:** Nháp tab và save nếu chọn; không tự submit.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0359](../matrices/UI.md#ui0359), [UI0360](../matrices/UI.md#ui0360), [UI0376](../matrices/UI.md#ui0376), [UI0377](../matrices/UI.md#ui0377), [UI0378](../matrices/UI.md#ui0378), [UI0379](../matrices/UI.md#ui0379)

## Các phần mã nguồn đầy đủ của báo cáo BV

| Phần | Tệp / dòng |
| --- | --- |
| [BV-01.md](../sources/BV-01.md) | `apps/web/src/features/learning/WritingTaskPage.tsx` (78 dòng)<br>`apps/web/src/features/writing/api.ts` (130 dòng)<br>`apps/api/src/writing/writing.controller.ts` (81 dòng)<br>`apps/api/src/writing/writing.service.ts` (290 dòng)<br>`apps/api/src/learning/catalog.service.ts` (285 dòng)<br>`apps/web/src/features/writing/WritingWorkspace.tsx` (312 dòng)<br>`apps/web/src/features/writing/WritingHub.tsx` (83 dòng)<br>`apps/web/src/features/writing/WritingBrief.tsx` (74 dòng) |
| [BV-02.md](../sources/BV-02.md) | `apps/web/src/features/writing/useWritingDraft.ts` (221 dòng)<br>`apps/web/src/features/writing/draft-storage.ts` (50 dòng)<br>`apps/api/src/assignments/job-flow.ts` (141 dòng)<br>`apps/web/src/features/feedback/PublishedFeedback.tsx` (47 dòng)<br>`apps/api/src/feedback/feedback.service.ts` (234 dòng)<br>`apps/api/src/database/database.service.ts` (63 dòng)<br>`apps/api/src/learning/learning.contracts.ts` (68 dòng)<br>`apps/api/src/feedback/feedback.validation.ts` (89 dòng)<br>`apps/api/src/ai-feedback/ai-contract.ts` (242 dòng)<br>`apps/api/src/learning/learning-space.ts` (9 dòng)<br>`apps/api/src/learning/lesson-flow.ts` (124 dòng)<br>`apps/api/src/auth/access.guard.ts` (58 dòng)<br>`apps/api/src/auth/request.guard.ts` (45 dòng) |
| [BV-03.md](../sources/BV-03.md) | `apps/api/src/writing/writing.validation.ts` (33 dòng)<br>`apps/api/src/learning/learning-activity.ts` (17 dòng)<br>`apps/web/src/features/feedback/api.ts` (182 dòng)<br>`apps/web/src/shared/api/request.ts` (70 dòng)<br>`apps/web/src/shared/components/Button.tsx` (31 dòng)<br>`apps/web/src/features/learning/learning-space.ts` (14 dòng)<br>`apps/web/src/features/learning/LearningLayout.tsx` (109 dòng)<br>`apps/web/src/features/account/AccountContext.ts` (17 dòng)<br>`apps/web/src/features/writing/Writing.module.css` (247 dòng)<br>`apps/web/src/features/writing/writing-status.ts` (7 dòng)<br>`apps/web/src/shared/components/FormControls.tsx` (22 dòng)<br>`apps/web/src/features/writing/WritingDialog.tsx` (61 dòng)<br>`apps/web/src/shared/components/Button.module.css` (111 dòng)<br>`apps/web/src/shared/components/FormControls.module.css` (58 dòng)<br>`apps/api/src/ai-feedback/ai-prompt.ts` (27 dòng)<br>`apps/api/src/auth/auth.contracts.ts` (113 dòng)<br>`apps/api/src/auth/session.service.ts` (157 dòng)<br>`apps/api/src/auth/session-cookie.ts` (27 dòng)<br>`apps/api/src/auth/auth.config.ts` (28 dòng)<br>`apps/web/src/features/account/api.ts` (52 dòng) |
| [BV-04.md](../sources/BV-04.md) | `apps/web/src/features/onboarding/model/survey.ts` (88 dòng)<br>`apps/web/src/features/learning/Learning.module.css` (315 dòng) |

Đã chụp/nhúng nguồn trước chú thích. Các tệp phụ thuộc nội bộ được đi theo import thường/chỉ kiểu/động, re-export, tài nguyên và cấu hình; thư viện bên ngoài không nhúng. Nhóm VH bổ sung mọi nguồn văn bản trong phạm vi, kể cả test, dữ liệu và CSS chưa thấy dùng. Đây là bộ báo cáo nhiều phần; chỉ gửi trang mục lục luồng không đủ để chat khác đọc code. Số dòng sau chú thích sẽ cập nhật ở CP06.

Chưa làm tại CP02: giải thích từng câu lệnh/hàm, sửa comment, kiểm thử chức năng hoặc triển khai các tính năng còn thiếu. Tiếp theo đọc sâu ở CP06; nếu source đổi phải chụp phiên bản mới, giữ nguyên CP02-S01.

[Danh mục gốc](../CP02-DANH-MUC-LUONG.md) · [Báo cáo CP02](../checkpoints/CP02.md)
