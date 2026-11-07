# CP02 — ND · Biên soạn, duyệt và xuất bản

Dự án `C:/Users/lenovo/syntaqma`; mốc CP02-S01 (2026-11-06T07:37:23.497Z). Báo cáo kiểm kê luồng, không thêm chú thích hoặc thay nghiệp vụ. Mã nguồn đầy đủ nằm trong các **phần mã thuộc cùng báo cáo** ở cuối; không dùng liên kết CP01 thay cho việc chụp mã CP02.

Bằng chứng chung: **Đã đọc mã/đối chiếu tĩnh**. Chưa thao tác giao diện/chạy lại test/gọi CSDL/SMTP/Groq trong CP02. “Luồng” là một mục đích/thao tác có kết quả riêng, không phải một trang; các biến thể giống nhau chia sẻ luồng và được liệt kê ở ma trận điều khiển. Điều kiện/quyền phải đọc theo mã hiện tại; vai trò hiển thị không thay cho quyền hoặc công việc được giao.

| Luồng | Mục tiêu | Vai trò/phạm vi |
| --- | --- | --- |
| [ND01](ND.md#nd01) | Nạp/lọc danh sách bản nháp bài học của giáo viên | Người có BIEN_SOAN_NOI_DUNG |
| [ND02](ND.md#nd02) | Tạo bài học mới trong Unit hiện hành | Người có BIEN_SOAN_NOI_DUNG |
| [ND03](ND.md#nd03) | Soạn thông tin bài và ngữ liệu trung tâm khi được phép | Giáo viên sở hữu nháp |
| [ND04](ND.md#nd04) | Thêm/chọn/sắp thứ tự/xóa hoạt động và soạn câu hỏi | Giáo viên sở hữu nháp |
| [ND05](ND.md#nd05) | Xem trước hoạt động và thử đáp án tại trình soạn/duyệt | Giáo viên hoặc Biên tập viên được giao |
| [ND06](ND.md#nd06) | Lưu nháp bài học và xem danh sách lỗi sẵn sàng | Giáo viên sở hữu nháp |
| [ND07](ND.md#nd07) | Khôi phục và đối chiếu nháp bài học/ghi chú cũ | Tác giả hoặc người duyệt theo quyền |
| [ND08](ND.md#nd08) | Gửi duyệt bài học | Giáo viên sở hữu nháp |
| [ND09](ND.md#nd09) | Biên tập viên nạp và mở bài học được giao | Người có KIEM_DUYET_NOI_DUNG được phân công |
| [ND10](ND.md#nd10) | Yêu cầu chỉnh sửa bài học kèm ghi chú | Biên tập viên được giao |
| [ND11](ND.md#nd11) | Phê duyệt bài học | Biên tập viên được giao |
| [ND12](ND.md#nd12) | Xuất bản bài học đã duyệt lên phiên bản khóa học mới | Biên tập viên được giao |
| [ND13](ND.md#nd13) | Xem lịch sử gửi/quyết định và rời trình soạn bài học | Tác giả hoặc Biên tập viên theo phạm vi |
| [ND14](ND.md#nd14) | Nạp/lọc/mở danh sách bản nháp đề viết | Người có BIEN_SOAN_NOI_DUNG |
| [ND15](ND.md#nd15) | Tạo nháp đề trống hoặc kế thừa đề/rubric Unit | Giáo viên có quyền soạn |
| [ND16](ND.md#nd16) | Soạn đề viết, yêu cầu và giới hạn độ dài | Giáo viên sở hữu nháp |
| [ND17](ND.md#nd17) | Để trống hoặc biên soạn rubric/tiêu chí/mức | Giáo viên sở hữu nháp |
| [ND18](ND.md#nd18) | Xem trước đề/rubric và kiểm tra bản đã lưu | Tác giả hoặc người duyệt được giao |
| [ND19](ND.md#nd19) | Lưu nháp đề viết | Giáo viên sở hữu nháp |
| [ND20](ND.md#nd20) | Khôi phục/đối chiếu đề viết và ghi chú duyệt | Tác giả hoặc người duyệt theo quyền |
| [ND21](ND.md#nd21) | Rời trình soạn/duyệt đề viết và xem lịch sử | Tác giả hoặc người duyệt |
| [ND22](ND.md#nd22) | Gửi đề viết/rubric cho duyệt | Giáo viên sở hữu đề |
| [ND23](ND.md#nd23) | Biên tập viên mở đề viết được giao | Người có KIEM_DUYET_NOI_DUNG và được phân công |
| [ND24](ND.md#nd24) | Yêu cầu sửa hoặc phê duyệt đề viết kèm ghi chú | Biên tập viên được giao |
| [ND25](ND.md#nd25) | Xuất bản đề/rubric theo phiên bản | Biên tập viên được giao |
| [ND26](ND.md#nd26) | Tạo bản kế thừa sau khi đề đã công bố | Giáo viên sở hữu đề và quyền soạn |

<a id="nd01"></a>

## ND01 — Nạp/lọc danh sách bản nháp bài học của giáo viên

**Ai dùng:** Người có BIEN_SOAN_NOI_DUNG. **Điều kiện:** Trong mục Biên soạn bài học.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| ND01.01 | Nạp list và contexts Unit; chọn Study/Practice để lọc danh sách/đích. | [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/ND-01.md#cp02-f186):1–898<br>[apps/web/src/features/authoring/api.ts](../sources/ND-01.md#cp02-f187):1–156 |
| ND01.02 | Bấm Tải lại bài học hoặc mở một nháp của mình; server chỉ trả phạm vi sở hữu cho tác giả. | [apps/api/src/authoring/authoring.service.ts](../sources/ND-01.md#cp02-f099) · `AuthoringService.list`:32–55<br>[apps/api/src/authoring/authoring.service.ts](../sources/ND-01.md#cp02-f099) · `AuthoringService.contexts`:24–31<br>[apps/api/src/authoring/authoring.service.ts](../sources/ND-01.md#cp02-f099) · `AuthoringService.get`:179–183 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| ND01-N01 | Không có nháp/Unit/lỗi tải → trạng thái tương ứng, không tự tạo Unit. |

**Dữ liệu/tác động:** Đọc BanNhapBaiHoc/Unit/phiên bản.

**HTTP đã nối:** [HTTP023 GET /api/authoring/lessons/contexts](../matrices/HTTP.md#http023); [HTTP024 GET /api/authoring/lessons](../matrices/HTTP.md#http024); [HTTP026 GET /api/authoring/lessons/:id](../matrices/HTTP.md#http026)

**Điều khiển trong mã:** [UI0111](../matrices/UI.md#ui0111), [UI0112](../matrices/UI.md#ui0112), [UI0113](../matrices/UI.md#ui0113), [UI0116](../matrices/UI.md#ui0116)

<a id="nd02"></a>

## ND02 — Tạo bài học mới trong Unit hiện hành

**Ai dùng:** Người có BIEN_SOAN_NOI_DUNG. **Điều kiện:** Đã chọn space và Unit.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| ND02.01 | Chọn Unit, bấm Tạo bài học mới; UI giữ createKey cho cùng ý định. | [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/ND-01.md#cp02-f186):1–898 |
| ND02.02 | Service kiểm tra Unit hiện hành/key/sở hữu, tạo bản nháp trống và mở trình soạn. | [apps/api/src/authoring/authoring.service.ts](../sources/ND-01.md#cp02-f099) · `AuthoringService.create`:56–89 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| ND02-N01 | Key đã dùng khác actor/Unit hoặc đích không hiện hành → từ chối; không tạo bản trùng. |

**Dữ liệu/tác động:** BanNhapBaiHoc.

**HTTP đã nối:** [HTTP025 POST /api/authoring/lessons](../matrices/HTTP.md#http025)

**Điều khiển trong mã:** [UI0114](../matrices/UI.md#ui0114), [UI0115](../matrices/UI.md#ui0115)

<a id="nd03"></a>

## ND03 — Soạn thông tin bài và ngữ liệu trung tâm khi được phép

**Ai dùng:** Giáo viên sở hữu nháp. **Điều kiện:** BanNhap/CanChinhSua.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| ND03.01 | Nhập tên/mục tiêu/mô tả/thời lượng; nếu canSetCentralText thì nhập tên và từng câu ngữ liệu. | [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/ND-01.md#cp02-f186):1–898 |
| ND03.02 | change giữ nháp tab; save/server chặn thay ngữ liệu đã cố định của Unit. PublicationTarget chỉ hiển thị đích, không phải form đổi đích. | [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/ND-01.md#cp02-f186) · `DraftEditor.change`:291–296<br>[apps/api/src/authoring/authoring.service.ts](../sources/ND-01.md#cp02-f099) · `AuthoringService.save`:184–227<br>[apps/web/src/shared/components/PublicationTarget.tsx](../sources/ND-02.md#cp02-f277):1–16 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| ND03-N01 | Trạng thái đã gửi/được duyệt → khóa soạn, bản dự phòng khác hiển thị riêng. |
| ND03-N02 | Unit Practice rỗng cần ngữ liệu trước gửi duyệt. |

**Dữ liệu/tác động:** State/backup; SQL chỉ qua ND06.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0129](../matrices/UI.md#ui0129), [UI0130](../matrices/UI.md#ui0130), [UI0131](../matrices/UI.md#ui0131), [UI0132](../matrices/UI.md#ui0132), [UI0133](../matrices/UI.md#ui0133), [UI0134](../matrices/UI.md#ui0134), [UI0135](../matrices/UI.md#ui0135), [UI0136](../matrices/UI.md#ui0136)

<a id="nd04"></a>

## ND04 — Thêm/chọn/sắp thứ tự/xóa hoạt động và soạn câu hỏi

**Ai dùng:** Giáo viên sở hữu nháp. **Điều kiện:** Nháp được sửa.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| ND04.01 | Chọn hoạt động; Thêm hoạt động tạo id reading mặc định; Đưa lên/Đưa xuống đổi thứ tự; Xóa bỏ hoạt động khỏi nháp. | [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/ND-01.md#cp02-f186):1–898<br>[apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/ND-01.md#cp02-f186) · `DraftEditor.move`:397–402 |
| ND04.02 | Chọn loại, sửa tên/prompt/đoạn lý thuyết; thêm/xóa lựa chọn/nhóm từ, chọn đáp án/thứ tự đúng/đáp án duy nhất và câu ngữ liệu tham chiếu. | [apps/web/src/features/authoring/ActivityEditor.tsx](../sources/ND-02.md#cp02-f183):1–277<br>[apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/ND-01.md#cp02-f186) · `DraftEditor.updateActivity`:391–396 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| ND04-N01 | Xóa lựa chọn/nhóm cũng cập nhật accepted tương ứng; chưa ghi đè nội dung đã xuất bản. |
| ND04-N02 | Ràng buộc đầy đủ sẽ được readiness kiểm tra trước ND08. |

**Dữ liệu/tác động:** State hoạt động/backup, không API riêng cho mỗi trường.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0098](../matrices/UI.md#ui0098), [UI0099](../matrices/UI.md#ui0099), [UI0100](../matrices/UI.md#ui0100), [UI0101](../matrices/UI.md#ui0101), [UI0102](../matrices/UI.md#ui0102), [UI0103](../matrices/UI.md#ui0103), [UI0104](../matrices/UI.md#ui0104), [UI0105](../matrices/UI.md#ui0105), [UI0106](../matrices/UI.md#ui0106), [UI0107](../matrices/UI.md#ui0107), [UI0108](../matrices/UI.md#ui0108), [UI0109](../matrices/UI.md#ui0109), [UI0110](../matrices/UI.md#ui0110), [UI0137](../matrices/UI.md#ui0137), [UI0138](../matrices/UI.md#ui0138), [UI0140](../matrices/UI.md#ui0140), [UI0141](../matrices/UI.md#ui0141), [UI0142](../matrices/UI.md#ui0142), [UI0143](../matrices/UI.md#ui0143)

<a id="nd05"></a>

## ND05 — Xem trước hoạt động và thử đáp án tại trình soạn/duyệt

**Ai dùng:** Giáo viên hoặc Biên tập viên được giao. **Điều kiện:** Có nội dung hoạt động.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| ND05.01 | Bấm Xem trước hoạt động/Quay lại soạn; ActivityEditor dùng ActivityAnswer để nhập thử. | [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/ND-01.md#cp02-f186):1–898<br>[apps/web/src/features/authoring/ActivityEditor.tsx](../sources/ND-02.md#cp02-f183):1–277<br>[apps/web/src/features/learning/ActivityAnswer.tsx](../sources/ND-02.md#cp02-f211):1–96 |
| ND05.02 | Bấm Kiểm tra thử chấm bằng accepted có trong snapshot tác giả; mở Đáp án dành cho người soạn/duyệt để đọc, không ghi tiến độ người học. | [apps/web/src/features/authoring/ActivityEditor.tsx](../sources/ND-02.md#cp02-f183):1–277 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| ND05-N01 | Kết quả preview là local; việc học thật vẫn chấm server HC08. |
| ND05-N02 | Không xuất accepted trong payload bài học công khai chỉ vì preview có đáp án. |

**Dữ liệu/tác động:** State preview; không gọi progress endpoint.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0094](../matrices/UI.md#ui0094), [UI0095](../matrices/UI.md#ui0095), [UI0096](../matrices/UI.md#ui0096), [UI0097](../matrices/UI.md#ui0097), [UI0139](../matrices/UI.md#ui0139), [UI0212](../matrices/UI.md#ui0212), [UI0213](../matrices/UI.md#ui0213), [UI0214](../matrices/UI.md#ui0214), [UI0215](../matrices/UI.md#ui0215), [UI0216](../matrices/UI.md#ui0216)

<a id="nd06"></a>

## ND06 — Lưu nháp bài học và xem danh sách lỗi sẵn sàng

**Ai dùng:** Giáo viên sở hữu nháp. **Điều kiện:** Nháp được sửa.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| ND06.01 | Bấm Lưu nháp bài học → save gửi revision/data/key; API parseLesson kiểm tra cấu trúc và service kiểm tra sở hữu/trạng thái. | [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/ND-01.md#cp02-f186) · `DraftEditor.save`:302–324<br>[apps/api/src/authoring/authoring.service.ts](../sources/ND-01.md#cp02-f099) · `AuthoringService.save`:184–227<br>[apps/api/src/authoring/authoring.validation.ts](../sources/ND-02.md#cp02-f101):1–201 |
| ND06.02 | Nhận revision/issues; mở Kiểm tra bản đã lưu trước khi gửi để xem các vấn đề; UI xóa backup khi đã nhận lưu. | [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/ND-01.md#cp02-f186):1–898 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| ND06-N01 | Lưu không đồng nghĩa đủ điều kiện gửi duyệt; issues có thể còn. |
| ND06-N02 | Conflict/mất quyền/network → giữ text/backup, ND07 đối chiếu. |

**Dữ liệu/tác động:** BanNhapBaiHoc và nội dung nháp.

**HTTP đã nối:** [HTTP027 POST /api/authoring/lessons/:id/save](../matrices/HTTP.md#http027)

**Điều khiển trong mã:** [UI0144](../matrices/UI.md#ui0144), [UI0145](../matrices/UI.md#ui0145), [UI0146](../matrices/UI.md#ui0146)

<a id="nd07"></a>

## ND07 — Khôi phục và đối chiếu nháp bài học/ghi chú cũ

**Ai dùng:** Tác giả hoặc người duyệt theo quyền. **Điều kiện:** Có backup hoặc lỗi revision.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| ND07.01 | Mở bản dự phòng chưa thuộc nội dung gửi, ghi chú cũ hoặc ghi chú của đúng lần gửi; dữ liệu đọc lại không tự đổi snapshot duyệt. | [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/ND-01.md#cp02-f186):1–898 |
| ND07.02 | Chọn Dùng bản máy chủ hoặc Giữ nội dung đang nhập trên phiên bản mới; reconcile nạp get rồi chỉ ghi khi tác giả bấm lưu ND06. | [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/ND-01.md#cp02-f186) · `DraftEditor.reconcile`:325–351<br>[apps/api/src/authoring/authoring.service.ts](../sources/ND-01.md#cp02-f099) · `AuthoringService.get`:179–183 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| ND07-N01 | Snapshot đã gửi/khóa nháp → chỉ đọc/sao chép phần dự phòng; không chèn vào snapshot. |

**Dữ liệu/tác động:** Backup có account/nháp/chế độ; note gắn id lần gửi.

**HTTP đã nối:** [HTTP026 GET /api/authoring/lessons/:id](../matrices/HTTP.md#http026); [HTTP030 GET /api/editorial/lessons/:id](../matrices/HTTP.md#http030)

**Điều khiển trong mã:** [UI0118](../matrices/UI.md#ui0118), [UI0119](../matrices/UI.md#ui0119), [UI0120](../matrices/UI.md#ui0120), [UI0121](../matrices/UI.md#ui0121), [UI0122](../matrices/UI.md#ui0122), [UI0123](../matrices/UI.md#ui0123), [UI0124](../matrices/UI.md#ui0124), [UI0125](../matrices/UI.md#ui0125), [UI0126](../matrices/UI.md#ui0126), [UI0127](../matrices/UI.md#ui0127), [UI0128](../matrices/UI.md#ui0128)

<a id="nd08"></a>

## ND08 — Gửi duyệt bài học

**Ai dùng:** Giáo viên sở hữu nháp. **Điều kiện:** Nháp hợp lệ/được sửa.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| ND08.01 | Bấm Gửi duyệt, xem dialog và đích; Quay lại hủy. Xác nhận lưu dirty trước rồi gọi submit. | [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/ND-01.md#cp02-f186):1–898<br>[apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/ND-01.md#cp02-f186) · `DraftEditor.act`:352–390 |
| ND08.02 | Service kiểm tra revision/readiness/ngữ liệu Practice; tạo LanGuiDuyetBaiHoc snapshot, chuyển ChoDuyet và enqueueJob lesson. | [apps/api/src/authoring/authoring.service.ts](../sources/ND-01.md#cp02-f099) · `AuthoringService.submit`:228–267<br>[apps/api/src/assignments/job-flow.ts](../sources/ND-02.md#cp02-f078) · `enqueueJob`:84–108 |
| ND08.03 | Nháp khóa sửa; Quản trị viên giao việc PC05, tác giả không tự chọn Biên tập viên. | [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/ND-01.md#cp02-f186):1–898 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| ND08-N01 | Còn issues/revision đổi → chưa gửi, sửa rồi lưu lại. |
| ND08-N02 | Gửi lặp cùng trạng thái/revision phù hợp trả state, không thêm lần gửi theo click trùng. |

**Dữ liệu/tác động:** LanGuiDuyetBaiHoc/BanNhapBaiHoc/CongViec.

**HTTP đã nối:** [HTTP028 POST /api/authoring/lessons/:id/submit](../matrices/HTTP.md#http028)

**Điều khiển trong mã:** [UI0147](../matrices/UI.md#ui0147), [UI0154](../matrices/UI.md#ui0154), [UI0155](../matrices/UI.md#ui0155), [UI0156](../matrices/UI.md#ui0156)

<a id="nd09"></a>

## ND09 — Biên tập viên nạp và mở bài học được giao

**Ai dùng:** Người có KIEM_DUYET_NOI_DUNG được phân công. **Điều kiện:** Ở mục Duyệt bài học.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| ND09.01 | Nạp list(editor), lọc Study/Practice và mở một bài. | [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/ND-01.md#cp02-f186):1–898<br>[apps/api/src/authoring/authoring.service.ts](../sources/ND-01.md#cp02-f099) · `AuthoringService.list`:32–55 |
| ND09.02 | get(editor) kiểm tra job của lần gửi mới nhất; hiển thị data/ngữ liệu snapshot, preview và lịch sử, không cho sửa trực tiếp nội dung tác giả. | [apps/api/src/authoring/authoring.service.ts](../sources/ND-01.md#cp02-f099) · `AuthoringService.row`:90–111<br>[apps/api/src/authoring/authoring.service.ts](../sources/ND-01.md#cp02-f099) · `AuthoringService.view`:112–178<br>[apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/ND-01.md#cp02-f186):1–898 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| ND09-N01 | Nội dung chưa gửi/không được giao/thiếu quyền → từ chối; không mở mọi nháp chỉ bằng vai trò Biên tập viên. |

**Dữ liệu/tác động:** Đọc snapshot gửi duyệt và công việc.

**HTTP đã nối:** [HTTP029 GET /api/editorial/lessons](../matrices/HTTP.md#http029); [HTTP030 GET /api/editorial/lessons/:id](../matrices/HTTP.md#http030)

**Điều khiển trong mã:** [UI0111](../matrices/UI.md#ui0111), [UI0112](../matrices/UI.md#ui0112), [UI0113](../matrices/UI.md#ui0113), [UI0116](../matrices/UI.md#ui0116)

<a id="nd10"></a>

## ND10 — Yêu cầu chỉnh sửa bài học kèm ghi chú

**Ai dùng:** Biên tập viên được giao. **Điều kiện:** Bài đang ChoDuyet.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| ND10.01 | Nhập ghi chú quyết định, bấm Yêu cầu chỉnh sửa, xác nhận dialog. | [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/ND-01.md#cp02-f186):1–898 |
| ND10.02 | decide(revise) chặn tự duyệt/trạng thái cũ; ghi quyết định, CanChinhSua và kết thúc lượt job; tác giả được soạn/sửa rồi ND08 gửi lượt mới. | [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/ND-01.md#cp02-f186) · `DraftEditor.act`:352–390<br>[apps/api/src/authoring/authoring.service.ts](../sources/ND-01.md#cp02-f099) · `AuthoringService.decide`:268–310<br>[apps/api/src/assignments/job-flow.ts](../sources/ND-02.md#cp02-f078) · `finishJob`:110–141 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| ND10-N01 | Thiếu ghi chú hoặc đã có quyết định khác/revision thay đổi → từ chối, đọc lại trạng thái. |

**Dữ liệu/tác động:** QuyetDinhDuyetBaiHoc, BanNhapBaiHoc, CongViec/audit.

**HTTP đã nối:** [HTTP031 POST /api/editorial/lessons/:id/decision](../matrices/HTTP.md#http031)

**Điều khiển trong mã:** [UI0148](../matrices/UI.md#ui0148), [UI0149](../matrices/UI.md#ui0149), [UI0154](../matrices/UI.md#ui0154), [UI0155](../matrices/UI.md#ui0155), [UI0156](../matrices/UI.md#ui0156)

<a id="nd11"></a>

## ND11 — Phê duyệt bài học

**Ai dùng:** Biên tập viên được giao. **Điều kiện:** Đang ChoDuyet.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| ND11.01 | Đọc snapshot/đáp án, nhập ghi chú; bấm Phê duyệt rồi xác nhận. | [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/ND-01.md#cp02-f186):1–898<br>[apps/web/src/features/authoring/ActivityEditor.tsx](../sources/ND-02.md#cp02-f183):1–277 |
| ND11.02 | decide(approve) tạo quyết định và DaPheDuyet; finishJob approved để reviewed, chưa đưa lên lộ trình. | [apps/api/src/authoring/authoring.service.ts](../sources/ND-01.md#cp02-f099) · `AuthoringService.decide`:268–310<br>[apps/api/src/assignments/job-flow.ts](../sources/ND-02.md#cp02-f078) · `finishJob`:110–141 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| ND11-N01 | Tự duyệt/công việc bị đổi/đã quyết định → chặn hoặc trả state cho yêu cầu lặp phù hợp. |

**Dữ liệu/tác động:** Quyết định và job reviewed; không tạo khóa học mới ở phê duyệt.

**HTTP đã nối:** [HTTP031 POST /api/editorial/lessons/:id/decision](../matrices/HTTP.md#http031)

**Điều khiển trong mã:** [UI0148](../matrices/UI.md#ui0148), [UI0150](../matrices/UI.md#ui0150), [UI0154](../matrices/UI.md#ui0154), [UI0155](../matrices/UI.md#ui0155), [UI0156](../matrices/UI.md#ui0156)

<a id="nd12"></a>

## ND12 — Xuất bản bài học đã duyệt lên phiên bản khóa học mới

**Ai dùng:** Biên tập viên được giao. **Điều kiện:** Đúng snapshot đã phê duyệt.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| ND12.01 | Bấm Xuất bản lên lộ trình, đối chiếu đích và xác nhận. | [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/ND-01.md#cp02-f186):1–898 |
| ND12.02 | Service kiểm tra revision/quyết định/phân công/tác giả; publishLesson sao chép phiên bản khóa học và thêm nội dung đã duyệt. | [apps/api/src/authoring/authoring.service.ts](../sources/ND-01.md#cp02-f099) · `AuthoringService.publish`:311–335<br>[apps/api/src/authoring/publication.ts](../sources/ND-02.md#cp02-f102):1–252 |
| ND12.03 | Ghi XuatBanBaiHoc và job published; catalog của hành trình mới dùng bản xuất bản mới, lịch sử hành trình cũ giữ nguyên. | [apps/api/src/authoring/authoring.service.ts](../sources/ND-01.md#cp02-f099) · `AuthoringService.publish`:311–335<br>[apps/api/src/learning/catalog.service.ts](../sources/ND-02.md#cp02-f110):1–285 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| ND12-N01 | Chưa duyệt đúng phiên bản/đích đã đổi/ngữ liệu không phù hợp → lỗi; không xuất bản nháp chưa duyệt. |
| ND12-N02 | Đã published → trả state, không nhân đôi cùng lần gửi. |

**Dữ liệu/tác động:** PhienBanKhoaHoc/HocPhan/BaiHoc/HoatDongBaiHoc/chính sách/XuatBanBaiHoc và job.

**HTTP đã nối:** [HTTP032 POST /api/editorial/lessons/:id/publish](../matrices/HTTP.md#http032)

**Điều khiển trong mã:** [UI0151](../matrices/UI.md#ui0151), [UI0154](../matrices/UI.md#ui0154), [UI0155](../matrices/UI.md#ui0155), [UI0156](../matrices/UI.md#ui0156)

<a id="nd13"></a>

## ND13 — Xem lịch sử gửi/quyết định và rời trình soạn bài học

**Ai dùng:** Tác giả hoặc Biên tập viên theo phạm vi. **Điều kiện:** Đã mở bài.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| ND13.01 | Mở từng summary lần gửi để xem nội dung/quyết định/ghi chú/xuất bản; ghi chú chưa gửi được backup theo lần gửi. | [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/ND-01.md#cp02-f186):1–898 |
| ND13.02 | Bấm Về danh sách/link khác: nếu dirty hiện dialog Ở lại/Lưu và rời khi được sửa/Rời giữ dự phòng; beforeunload cảnh báo đóng/reload. | [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/ND-01.md#cp02-f186):1–898 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| ND13-N01 | Ghi chú duyệt không tự gửi khi gõ; phải quyết định ND10/ND11. |
| ND13-N02 | Bản đã xuất bản không có nút sửa trực tiếp nội dung đó tại trình soạn. |

**Dữ liệu/tác động:** Đọc lịch sử, backup; SQL chỉ nếu chọn lưu.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0117](../matrices/UI.md#ui0117), [UI0152](../matrices/UI.md#ui0152), [UI0153](../matrices/UI.md#ui0153), [UI0157](../matrices/UI.md#ui0157), [UI0158](../matrices/UI.md#ui0158), [UI0159](../matrices/UI.md#ui0159), [UI0160](../matrices/UI.md#ui0160)

<a id="nd14"></a>

## ND14 — Nạp/lọc/mở danh sách bản nháp đề viết

**Ai dùng:** Người có BIEN_SOAN_NOI_DUNG. **Điều kiện:** Ở mục Biên soạn đề viết.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| ND14.01 | Nạp contexts/list, chọn Study/Practice để lọc; Tải lại đề viết khi cần. | [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/ND-03.md#cp02-f253):1–730 |
| ND14.02 | Mở đề thuộc mình; service trả nội dung, readiness, đích và nguồn/lineage nếu có. | [apps/api/src/writing-authoring/writing-authoring.service.ts](../sources/ND-03.md#cp02-f134) · `WritingAuthoringService.list`:33–55<br>[apps/api/src/writing-authoring/writing-authoring.service.ts](../sources/ND-03.md#cp02-f134) · `WritingAuthoringService.get`:204–208<br>[apps/api/src/writing-authoring/writing-authoring.service.ts](../sources/ND-03.md#cp02-f134) · `WritingAuthoringService.view`:146–203 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| ND14-N01 | Không có nháp/Unit → rỗng; không bịa rubric. |

**Dữ liệu/tác động:** Đọc BanNhapDeBaiViet và Unit/đề nguồn.

**HTTP đã nối:** [HTTP046 GET /api/writing-authoring/drafts/contexts](../matrices/HTTP.md#http046); [HTTP047 GET /api/writing-authoring/drafts](../matrices/HTTP.md#http047); [HTTP049 GET /api/writing-authoring/drafts/:id](../matrices/HTTP.md#http049)

**Điều khiển trong mã:** [UI0311](../matrices/UI.md#ui0311), [UI0312](../matrices/UI.md#ui0312), [UI0313](../matrices/UI.md#ui0313), [UI0317](../matrices/UI.md#ui0317)

<a id="nd15"></a>

## ND15 — Tạo nháp đề trống hoặc kế thừa đề/rubric Unit

**Ai dùng:** Giáo viên có quyền soạn. **Điều kiện:** Đã chọn space và Unit hiện hành.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| ND15.01 | Chọn Unit, bật/tắt Kế thừa đề và tiêu chí đang dùng; bấm Tạo bản nháp đề viết. | [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/ND-03.md#cp02-f253):1–730 |
| ND15.02 | create kiểm tra key/Unit/owner/cách tạo, readTask chụp nguồn khi kế thừa và tạo nháp để soạn. | [apps/api/src/writing-authoring/writing-authoring.service.ts](../sources/ND-03.md#cp02-f134) · `WritingAuthoringService.create`:56–122<br>[apps/api/src/writing-authoring/task-content.ts](../sources/ND-03.md#cp02-f130):1–85 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| ND15-N01 | Cùng key khác Unit/cách kế thừa → conflict; đích không hiện hành → từ chối. |

**Dữ liệu/tác động:** BanNhapDeBaiViet/ảnh chụp nguồn; chưa đổi DeBaiViet công khai.

**HTTP đã nối:** [HTTP048 POST /api/writing-authoring/drafts](../matrices/HTTP.md#http048)

**Điều khiển trong mã:** [UI0314](../matrices/UI.md#ui0314), [UI0315](../matrices/UI.md#ui0315), [UI0316](../matrices/UI.md#ui0316)

<a id="nd16"></a>

## ND16 — Soạn đề viết, yêu cầu và giới hạn độ dài

**Ai dùng:** Giáo viên sở hữu nháp. **Điều kiện:** Nháp BanNhap/CanChinhSua.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| ND16.01 | Nhập title/prompt/instructions; thêm/sửa/xóa từng requirement, đặt hoặc để trống min/max câu/từ. | [apps/web/src/features/writing-authoring/TaskForm.tsx](../sources/ND-04.md#cp02-f251):1–399 |
| ND16.02 | change giữ data/backup; TaskPreview hiển thị bản đang soạn khi chọn Xem trước đề viết. | [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/ND-03.md#cp02-f253) · `TaskEditor.change`:318–323<br>[apps/web/src/features/writing-authoring/TaskForm.tsx](../sources/ND-04.md#cp02-f251):1–399<br>[apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/ND-03.md#cp02-f253):1–730 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| ND16-N01 | Trạng thái gửi/duyệt/công bố khóa sửa; backup khác vẫn để riêng. |

**Dữ liệu/tác động:** State/backup; chưa API ghi theo từng trường.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0300](../matrices/UI.md#ui0300), [UI0301](../matrices/UI.md#ui0301), [UI0302](../matrices/UI.md#ui0302), [UI0303](../matrices/UI.md#ui0303), [UI0304](../matrices/UI.md#ui0304), [UI0305](../matrices/UI.md#ui0305), [UI0306](../matrices/UI.md#ui0306), [UI0330](../matrices/UI.md#ui0330)

<a id="nd17"></a>

## ND17 — Để trống hoặc biên soạn rubric/tiêu chí/mức

**Ai dùng:** Giáo viên sở hữu nháp. **Điều kiện:** Đang soạn đề.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| ND17.01 | Chọn Chưa có bộ tiêu chí để rubric=null; bỏ chọn để tạo bộ rubric và nhập tên/mô tả. | [apps/web/src/features/writing-authoring/TaskForm.tsx](../sources/ND-04.md#cp02-f251):1–399 |
| ND17.02 | Thêm/xóa tiêu chí, sửa tên/mô tả; thêm/xóa mức, điểm, nhãn và mô tả; id tiêu chí được giữ theo dữ liệu nháp. | [apps/web/src/features/writing-authoring/TaskForm.tsx](../sources/ND-04.md#cp02-f251):1–399 |
| ND17.03 | Xem trước các nhóm tiêu chí bằng details; readiness kiểm tra khi lưu/gửi, không tự tạo tiêu chí thay giáo viên. | [apps/web/src/features/writing-authoring/TaskForm.tsx](../sources/ND-04.md#cp02-f251):1–399<br>[apps/api/src/writing-authoring/contracts.ts](../sources/ND-04.md#cp02-f129):1–134 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| ND17-N01 | Không có rubric là hợp lệ; gợi ý AI/phản hồi phải dùng criteria rỗng tương ứng. |
| ND17-N02 | Rubric đã chọn thì cấu trúc/mức/điểm phải hợp lệ trước gửi. |

**Dữ liệu/tác động:** State/backup; rubric xuất bản chỉ qua ND25.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0289](../matrices/UI.md#ui0289), [UI0290](../matrices/UI.md#ui0290), [UI0291](../matrices/UI.md#ui0291), [UI0292](../matrices/UI.md#ui0292), [UI0293](../matrices/UI.md#ui0293), [UI0294](../matrices/UI.md#ui0294), [UI0295](../matrices/UI.md#ui0295), [UI0296](../matrices/UI.md#ui0296), [UI0297](../matrices/UI.md#ui0297), [UI0298](../matrices/UI.md#ui0298), [UI0299](../matrices/UI.md#ui0299), [UI0307](../matrices/UI.md#ui0307), [UI0308](../matrices/UI.md#ui0308), [UI0330](../matrices/UI.md#ui0330)

<a id="nd18"></a>

## ND18 — Xem trước đề/rubric và kiểm tra bản đã lưu

**Ai dùng:** Tác giả hoặc người duyệt được giao. **Điều kiện:** Đã mở nháp đề.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| ND18.01 | Bấm Xem trước đề viết/Quay lại soạn; mở các nhóm tiêu chí để đọc từng phần. | [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/ND-03.md#cp02-f253):1–730<br>[apps/web/src/features/writing-authoring/TaskForm.tsx](../sources/ND-04.md#cp02-f251):1–399 |
| ND18.02 | Mở Kiểm tra bản đã lưu để đọc issues từ server; phân biệt preview local với bản đã lưu đang được kiểm tra. | [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/ND-03.md#cp02-f253):1–730 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| ND18-N01 | Đổi preview không lưu và không gửi duyệt. |

**Dữ liệu/tác động:** State và issues đã tải; không API riêng.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0309](../matrices/UI.md#ui0309), [UI0310](../matrices/UI.md#ui0310), [UI0329](../matrices/UI.md#ui0329), [UI0331](../matrices/UI.md#ui0331), [UI0332](../matrices/UI.md#ui0332)

<a id="nd19"></a>

## ND19 — Lưu nháp đề viết

**Ai dùng:** Giáo viên sở hữu nháp. **Điều kiện:** Nháp được sửa.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| ND19.01 | Bấm Lưu nháp đề viết → save revision/data/key; parseTask kiểm tra hợp đồng. | [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/ND-03.md#cp02-f253) · `TaskEditor.save`:329–351<br>[apps/api/src/writing-authoring/contracts.ts](../sources/ND-04.md#cp02-f129):1–134 |
| ND19.02 | Service kiểm tra sở hữu/trạng thái/revision/key và lưu; UI nhận revision/issues mới và xóa backup đã xác nhận. | [apps/api/src/writing-authoring/writing-authoring.service.ts](../sources/ND-03.md#cp02-f134) · `WritingAuthoringService.save`:209–253<br>[apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/ND-03.md#cp02-f253):1–730 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| ND19-N01 | 409/key khác nội dung → giữ nháp, ND20 đối chiếu. |
| ND19-N02 | Lưu chưa đủ điều kiện xuất bản và chưa thay đề Unit công khai. |

**Dữ liệu/tác động:** BanNhapDeBaiViet.

**HTTP đã nối:** [HTTP050 POST /api/writing-authoring/drafts/:id/save](../matrices/HTTP.md#http050)

**Điều khiển trong mã:** [UI0333](../matrices/UI.md#ui0333)

<a id="nd20"></a>

## ND20 — Khôi phục/đối chiếu đề viết và ghi chú duyệt

**Ai dùng:** Tác giả hoặc người duyệt theo quyền. **Điều kiện:** Có backup/revision khác.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| ND20.01 | Đọc bản dự phòng, ghi chú cũ chưa gắn lần gửi và note của đúng lần gửi; không tự nhập vào snapshot. | [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/ND-03.md#cp02-f253):1–730 |
| ND20.02 | Chọn Dùng máy chủ hoặc Giữ nội dung trên phiên bản mới; recover gọi get, dùng local cần lưu ND19 sau đó. | [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/ND-03.md#cp02-f253) · `TaskEditor.recover`:352–379<br>[apps/api/src/writing-authoring/writing-authoring.service.ts](../sources/ND-03.md#cp02-f134) · `WritingAuthoringService.get`:204–208 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| ND20-N01 | Nháp đã khóa/công bố → phần khôi phục chỉ giữ riêng cho sao chép. |

**Dữ liệu/tác động:** Backup account/nháp/chế độ và note theo lần gửi.

**HTTP đã nối:** [HTTP049 GET /api/writing-authoring/drafts/:id](../matrices/HTTP.md#http049); [HTTP054 GET /api/writing-editorial/drafts/:id](../matrices/HTTP.md#http054)

**Điều khiển trong mã:** [UI0319](../matrices/UI.md#ui0319), [UI0320](../matrices/UI.md#ui0320), [UI0321](../matrices/UI.md#ui0321), [UI0322](../matrices/UI.md#ui0322), [UI0323](../matrices/UI.md#ui0323), [UI0324](../matrices/UI.md#ui0324), [UI0325](../matrices/UI.md#ui0325), [UI0326](../matrices/UI.md#ui0326), [UI0327](../matrices/UI.md#ui0327), [UI0328](../matrices/UI.md#ui0328)

<a id="nd21"></a>

## ND21 — Rời trình soạn/duyệt đề viết và xem lịch sử

**Ai dùng:** Tác giả hoặc người duyệt. **Điều kiện:** Đã mở đề.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| ND21.01 | Mở lịch sử gửi/quyết định hoặc các phiên bản đề đã xuất bản trong details. | [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/ND-03.md#cp02-f253):1–730 |
| ND21.02 | Về danh sách/link khác qua dialog nếu dirty; chọn ở lại/lưu-rời khi được sửa/rời giữ backup; đóng/reload dùng beforeunload. | [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/ND-03.md#cp02-f253):1–730 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| ND21-N01 | Note duyệt chỉ được gửi qua ND24, không tự lưu lên server khi gõ. |

**Dữ liệu/tác động:** Đọc lịch sử và backup; lưu nếu người dùng chọn.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0318](../matrices/UI.md#ui0318), [UI0340](../matrices/UI.md#ui0340), [UI0341](../matrices/UI.md#ui0341), [UI0342](../matrices/UI.md#ui0342), [UI0343](../matrices/UI.md#ui0343), [UI0347](../matrices/UI.md#ui0347), [UI0348](../matrices/UI.md#ui0348), [UI0349](../matrices/UI.md#ui0349), [UI0350](../matrices/UI.md#ui0350)

<a id="nd22"></a>

## ND22 — Gửi đề viết/rubric cho duyệt

**Ai dùng:** Giáo viên sở hữu đề. **Điều kiện:** Nháp được sửa và readiness hợp lệ.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| ND22.01 | Bấm Gửi duyệt đề viết rồi xác nhận đích; act lưu dirty trước. | [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/ND-03.md#cp02-f253) · `TaskEditor.act`:380–418 |
| ND22.02 | Service tạo LanGuiDuyetDeBaiViet snapshot data/source, ChoDuyet và enqueueJob task; Quản trị viên phân công người duyệt. | [apps/api/src/writing-authoring/writing-authoring.service.ts](../sources/ND-03.md#cp02-f134) · `WritingAuthoringService.submit`:254–285<br>[apps/api/src/assignments/job-flow.ts](../sources/ND-02.md#cp02-f078) · `enqueueJob`:84–108 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| ND22-N01 | Issues/trạng thái/revision đổi → chưa gửi; sửa/lưu lại. |
| ND22-N02 | Không tự công bố hoặc tự gán reviewer khi gửi. |

**Dữ liệu/tác động:** Snapshot đề/rubric và CongViec.

**HTTP đã nối:** [HTTP051 POST /api/writing-authoring/drafts/:id/submit](../matrices/HTTP.md#http051)

**Điều khiển trong mã:** [UI0334](../matrices/UI.md#ui0334), [UI0344](../matrices/UI.md#ui0344), [UI0345](../matrices/UI.md#ui0345), [UI0346](../matrices/UI.md#ui0346)

<a id="nd23"></a>

## ND23 — Biên tập viên mở đề viết được giao

**Ai dùng:** Người có KIEM_DUYET_NOI_DUNG và được phân công. **Điều kiện:** Ở mục Duyệt đề viết.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| ND23.01 | Nạp list(editor), lọc space và bấm mở đề. | [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/ND-03.md#cp02-f253):1–730<br>[apps/api/src/writing-authoring/writing-authoring.service.ts](../sources/ND-03.md#cp02-f134) · `WritingAuthoringService.list`:33–55 |
| ND23.02 | get(editor) kiểm tra job của lần gửi mới nhất, trả snapshot để đọc TaskPreview/rubric; không sửa nội dung tác giả. | [apps/api/src/writing-authoring/writing-authoring.service.ts](../sources/ND-03.md#cp02-f134) · `WritingAuthoringService.row`:123–145<br>[apps/api/src/writing-authoring/writing-authoring.service.ts](../sources/ND-03.md#cp02-f134) · `WritingAuthoringService.view`:146–203<br>[apps/web/src/features/writing-authoring/TaskForm.tsx](../sources/ND-04.md#cp02-f251):1–399 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| ND23-N01 | Chưa gửi/không được giao → chặn; tác giả không dùng vai trò khác để tự duyệt. |

**Dữ liệu/tác động:** Đọc snapshot/CongViec.

**HTTP đã nối:** [HTTP053 GET /api/writing-editorial/drafts](../matrices/HTTP.md#http053); [HTTP054 GET /api/writing-editorial/drafts/:id](../matrices/HTTP.md#http054)

**Điều khiển trong mã:** [UI0311](../matrices/UI.md#ui0311), [UI0312](../matrices/UI.md#ui0312), [UI0313](../matrices/UI.md#ui0313), [UI0317](../matrices/UI.md#ui0317)

<a id="nd24"></a>

## ND24 — Yêu cầu sửa hoặc phê duyệt đề viết kèm ghi chú

**Ai dùng:** Biên tập viên được giao. **Điều kiện:** Đề đang ChoDuyet.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| ND24.01 | Nhập ghi chú, bấm Yêu cầu sửa hoặc Phê duyệt rồi xác nhận dialog. | [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/ND-03.md#cp02-f253):1–730 |
| ND24.02 | decide chặn tự duyệt/phiên bản cũ; ghi quyết định. Revise → CanChinhSua/kết thúc lượt; approve → DaPheDuyet/job reviewed, còn chờ xuất bản. | [apps/api/src/writing-authoring/writing-authoring.service.ts](../sources/ND-03.md#cp02-f134) · `WritingAuthoringService.decide`:286–328<br>[apps/api/src/assignments/job-flow.ts](../sources/ND-02.md#cp02-f078) · `finishJob`:110–141 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| ND24-N01 | Thiếu ghi chú/đã quyết định khác/đổi phân công → lỗi. |
| ND24-N02 | Tác giả sửa và gửi lại ND22 sẽ tạo lần gửi mới, giữ quyết định cũ. |

**Dữ liệu/tác động:** QuyetDinhDuyetDeBaiViet/BanNhapDeBaiViet/CongViec/audit.

**HTTP đã nối:** [HTTP055 POST /api/writing-editorial/drafts/:id/decision](../matrices/HTTP.md#http055)

**Điều khiển trong mã:** [UI0335](../matrices/UI.md#ui0335), [UI0336](../matrices/UI.md#ui0336), [UI0337](../matrices/UI.md#ui0337), [UI0344](../matrices/UI.md#ui0344), [UI0345](../matrices/UI.md#ui0345), [UI0346](../matrices/UI.md#ui0346)

<a id="nd25"></a>

## ND25 — Xuất bản đề/rubric theo phiên bản

**Ai dùng:** Biên tập viên được giao. **Điều kiện:** Đề đã duyệt đúng phiên bản.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| ND25.01 | Bấm Xuất bản nhiệm vụ viết, đối chiếu đích/ảnh hưởng và xác nhận. | [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/ND-03.md#cp02-f253):1–730 |
| ND25.02 | publishTask kiểm tra nguồn hiện hành, tạo phiên bản khóa/đề/rubric tương ứng, không ghi đè snapshot hồ sơ đã mở. | [apps/api/src/writing-authoring/writing-authoring.service.ts](../sources/ND-03.md#cp02-f134) · `WritingAuthoringService.publish`:329–355<br>[apps/api/src/writing-authoring/task-publication.ts](../sources/ND-04.md#cp02-f131):1–124<br>[apps/api/src/authoring/publication.ts](../sources/ND-02.md#cp02-f102):1–252 |
| ND25.03 | Gắn đề đã công bố cho nháp, DaCongBo và job published; lộ trình phiên bản mới nhận nhiệm vụ mới theo HC01/BV01. | [apps/api/src/writing-authoring/writing-authoring.service.ts](../sources/ND-03.md#cp02-f134):1–369 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| ND25-N01 | Nguồn/đích thay đổi hoặc chưa duyệt đúng phiên bản → báo xung đột. |
| ND25-N02 | Người có hồ sơ viết cũ tiếp tục dùng snapshot cũ; không tự thay đề bài họ đang làm. |

**Dữ liệu/tác động:** Đề/rubric/phiên bản khóa mới và audit.

**HTTP đã nối:** [HTTP056 POST /api/writing-editorial/drafts/:id/publish](../matrices/HTTP.md#http056)

**Điều khiển trong mã:** [UI0338](../matrices/UI.md#ui0338), [UI0344](../matrices/UI.md#ui0344), [UI0345](../matrices/UI.md#ui0345), [UI0346](../matrices/UI.md#ui0346)

<a id="nd26"></a>

## ND26 — Tạo bản kế thừa sau khi đề đã công bố

**Ai dùng:** Giáo viên sở hữu đề và quyền soạn. **Điều kiện:** Nháp đề có trạng thái DaCongBo.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| ND26.01 | Bấm Tạo bản kế thừa để sửa tiếp, gửi successorKey. | [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/ND-03.md#cp02-f253):1–730<br>[apps/web/src/features/writing-authoring/api.ts](../sources/ND-04.md#cp02-f254):1–165 |
| ND26.02 | successor tìm Unit tương ứng ở phiên bản hiện hành và create(inherit=true); mở nháp mới, chu kỳ ND16–ND25 lặp lại. | [apps/api/src/writing-authoring/writing-authoring.service.ts](../sources/ND-03.md#cp02-f134) · `WritingAuthoringService.successor`:356–368 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| ND26-N01 | Chưa công bố/Unit không hiện hành/không phải chủ sở hữu → không tạo. |
| ND26-N02 | Controller hiện nhận body có revision nhưng successor service dùng key và đọc trạng thái hiện tại; không mô tả là có kiểm tra revision tại successor. |

**Dữ liệu/tác động:** Nháp đề mới và source lineage; giữ nguyên đề đã công bố.

**HTTP đã nối:** [HTTP052 POST /api/writing-authoring/drafts/:id/successor](../matrices/HTTP.md#http052)

**Điều khiển trong mã:** [UI0339](../matrices/UI.md#ui0339)

## Các phần mã nguồn đầy đủ của báo cáo ND

| Phần | Tệp / dòng |
| --- | --- |
| [ND-01.md](../sources/ND-01.md) | `apps/web/src/features/authoring/AuthoringWorkspace.tsx` (898 dòng)<br>`apps/web/src/features/authoring/api.ts` (156 dòng)<br>`apps/api/src/authoring/authoring.service.ts` (336 dòng) |
| [ND-02.md](../sources/ND-02.md) | `apps/web/src/shared/components/PublicationTarget.tsx` (16 dòng)<br>`apps/web/src/features/authoring/ActivityEditor.tsx` (277 dòng)<br>`apps/web/src/features/learning/ActivityAnswer.tsx` (96 dòng)<br>`apps/api/src/authoring/authoring.validation.ts` (201 dòng)<br>`apps/api/src/assignments/job-flow.ts` (141 dòng)<br>`apps/api/src/authoring/publication.ts` (252 dòng)<br>`apps/api/src/learning/catalog.service.ts` (285 dòng) |
| [ND-03.md](../sources/ND-03.md) | `apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx` (730 dòng)<br>`apps/api/src/writing-authoring/writing-authoring.service.ts` (369 dòng)<br>`apps/api/src/writing-authoring/task-content.ts` (85 dòng) |
| [ND-04.md](../sources/ND-04.md) | `apps/web/src/features/writing-authoring/TaskForm.tsx` (399 dòng)<br>`apps/api/src/writing-authoring/contracts.ts` (134 dòng)<br>`apps/api/src/writing-authoring/task-publication.ts` (124 dòng)<br>`apps/web/src/features/writing-authoring/api.ts` (165 dòng)<br>`apps/api/src/database/database.service.ts` (63 dòng)<br>`apps/api/src/learning/learning.contracts.ts` (68 dòng)<br>`apps/api/src/learning/learning-space.ts` (9 dòng)<br>`apps/api/src/learning/lesson-flow.ts` (124 dòng)<br>`apps/web/src/shared/components/Button.tsx` (31 dòng)<br>`apps/web/src/shared/components/FormControls.tsx` (22 dòng)<br>`apps/web/src/features/staff/StaffWork.module.css` (168 dòng)<br>`apps/web/src/shared/draft-backup.ts` (51 dòng)<br>`apps/web/src/features/account/AccountContext.ts` (17 dòng) |
| [ND-05.md](../sources/ND-05.md) | `apps/web/src/features/writing/WritingDialog.tsx` (61 dòng)<br>`apps/web/src/features/authoring/Authoring.module.css` (154 dòng)<br>`apps/web/src/shared/api/request.ts` (70 dòng)<br>`apps/web/src/features/learning/api.ts` (169 dòng)<br>`apps/web/src/features/learning/Lesson.module.css` (536 dòng)<br>`apps/web/src/features/learning/learning-space.ts` (14 dòng)<br>`apps/web/src/features/writing/Writing.module.css` (247 dòng)<br>`apps/web/src/shared/components/Button.module.css` (111 dòng) |
| [ND-06.md](../sources/ND-06.md) | `apps/web/src/shared/components/FormControls.module.css` (58 dòng)<br>`apps/web/src/features/account/api.ts` (52 dòng)<br>`apps/web/src/features/onboarding/model/survey.ts` (88 dòng) |

Đã chụp/nhúng nguồn trước chú thích. Các tệp phụ thuộc nội bộ được đi theo import thường/chỉ kiểu/động, re-export, tài nguyên và cấu hình; thư viện bên ngoài không nhúng. Nhóm VH bổ sung mọi nguồn văn bản trong phạm vi, kể cả test, dữ liệu và CSS chưa thấy dùng. Đây là bộ báo cáo nhiều phần; chỉ gửi trang mục lục luồng không đủ để chat khác đọc code. Số dòng sau chú thích sẽ cập nhật ở CP10A/CP10B.

Chưa làm tại CP02: giải thích từng câu lệnh/hàm, sửa comment, kiểm thử chức năng hoặc triển khai các tính năng còn thiếu. Tiếp theo đọc sâu ở CP10A/CP10B; nếu source đổi phải chụp phiên bản mới, giữ nguyên CP02-S01.

[Danh mục gốc](../CP02-DANH-MUC-LUONG.md) · [Báo cáo CP02](../checkpoints/CP02.md)
