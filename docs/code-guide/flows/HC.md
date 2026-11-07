# CP02 — HC · Study, Practice và hoạt động học

Dự án `C:/Users/lenovo/syntaqma`; mốc CP02-S01 (2026-11-06T07:37:23.497Z). Báo cáo kiểm kê luồng, không thêm chú thích hoặc thay nghiệp vụ. Mã nguồn đầy đủ nằm trong các **phần mã thuộc cùng báo cáo** ở cuối; không dùng liên kết CP01 thay cho việc chụp mã CP02.

Bằng chứng chung: **Đã đọc mã/đối chiếu tĩnh**. Chưa thao tác giao diện/chạy lại test/gọi CSDL/SMTP/Groq trong CP02. “Luồng” là một mục đích/thao tác có kết quả riêng, không phải một trang; các biến thể giống nhau chia sẻ luồng và được liệt kê ở ma trận điều khiển. Điều kiện/quyền phải đọc theo mã hiện tại; vai trò hiển thị không thay cho quyền hoặc công việc được giao.

| Luồng | Mục tiêu | Vai trò/phạm vi |
| --- | --- | --- |
| [HC01](HC.md#hc01) | Nạp lộ trình Study/Practice và thử lại | Người có HOC_KHOA_HOC |
| [HC02](HC.md#hc02) | Chọn/thu khóa học và nhớ lựa chọn theo không gian | Người có quyền học |
| [HC03](HC.md#hc03) | Đọc ngữ liệu, từ vựng và hướng dẫn | Người học hoặc nhân sự trong vùng học |
| [HC04](HC.md#hc04) | Xem thông tin stepping stone và đi vào bài/đề viết | Người có quyền học |
| [HC05](HC.md#hc05) | Tính quyền học tuần tự và quyền truy cập của nhân sự | Người học, quản trị viên, giáo viên, biên tập viên |
| [HC06](HC.md#hc06) | Mở/tiếp tục bài và phục hồi câu trả lời đang nhập | Người có quyền mở bài |
| [HC07](HC.md#hc07) | Chọn đáp án, nhập câu trả lời và sắp xếp nhóm | Người đang học |
| [HC08](HC.md#hc08) | Kiểm tra đáp án đúng/sai và trì hoãn câu sai | Người đang học |
| [HC09](HC.md#hc09) | Đọc lý thuyết thành từng đoạn và đi tiếp | Người đang học |
| [HC10](HC.md#hc10) | Tiếp tục sau kết quả và quay lại hoạt động/phần đọc | Người đang học |
| [HC11](HC.md#hc11) | Đổi Hoạt động/Ngữ liệu bằng chuột hoặc bàn phím | Người đang học |
| [HC12](HC.md#hc12) | Hoàn thành bài, xem lại và trở về lộ trình | Người đang học |
| [HC13](HC.md#hc13) | Rời bài học, tải lại tab và giữ nháp | Người đang học |
| [HC14](HC.md#hc14) | Thử tải lại bài/tiến độ khi lỗi hoặc xung đột | Người đang học |
| [HC15](HC.md#hc15) | Chống gửi trùng và giữ tiến độ khi mất phản hồi | Hệ thống trong bài học |
| [HC16](HC.md#hc16) | Đọc đề/đánh dấu đọc bằng API nhưng chưa có nút gọi tương ứng | Client kỹ thuật/kiểm thử có quyền học |

<a id="hc01"></a>

## HC01 — Nạp lộ trình Study/Practice và thử lại

**Ai dùng:** Người có HOC_KHOA_HOC. **Điều kiện:** Đã qua LearningGate.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| HC01.01 | Mở /learn hoặc /practice; CatalogContent nạp catalog(space). | [apps/web/src/features/learning/CatalogPage.tsx](../sources/HC-01.md#cp02-f212):1–194<br>[apps/web/src/features/learning/PracticeEntryPage.tsx](../sources/HC-01.md#cp02-f223):1–5<br>[apps/web/src/features/learning/api.ts](../sources/HC-01.md#cp02-f225):1–169 |
| HC01.02 | API chọn phiên bản khóa học gắn hành trình hiện tại hoặc phiên bản xuất bản mới nhất khi chưa có hành trình; đọc khóa/Unit/ngữ liệu/bài/đề và tiến độ. | [apps/api/src/learning/learning.controller.ts](../sources/HC-01.md#cp02-f116) · `LearningController.catalogPage`:34–44<br>[apps/api/src/learning/catalog.service.ts](../sources/HC-01.md#cp02-f110) · `CatalogService.catalog`:17–175 |
| HC01.03 | Hiển thị khóa Sắp ra mắt/rỗng/lộ trình; khi lỗi bấm Thử lại để nạp lại. | [apps/web/src/features/learning/CatalogPage.tsx](../sources/HC-01.md#cp02-f212):1–194 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| HC01-N01 | Không có nội dung đã công bố → trạng thái rỗng, không bịa nội dung Practice. |
| HC01-N02 | Phiên bản hành trình cũ tiếp tục được giữ; xuất bản mới không tự di chuyển người học. |

**Dữ liệu/tác động:** Đọc KhoaHoc/PhienBanKhoaHoc/HocPhan/NguLieuHocPhan/BaiHoc/DeBaiViet/HanhTrinhHocTap/TienDoBaiHoc/HoSoBaiViet.

**HTTP đã nối:** [HTTP037 GET /api/learning/catalog](../matrices/HTTP.md#http037)

**Điều khiển trong mã:** [UI0217](../matrices/UI.md#ui0217)

<a id="hc02"></a>

## HC02 — Chọn/thu khóa học và nhớ lựa chọn theo không gian

**Ai dùng:** Người có quyền học. **Điều kiện:** Danh mục đã tải.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| HC02.01 | Bấm orb khóa học; chọn course trong query, expand lộ trình và cuộn lựa chọn vào tầm nhìn. | [apps/web/src/features/learning/CatalogPage.tsx](../sources/HC-01.md#cp02-f212):1–194 |
| HC02.02 | Bấm lại khóa đang chọn để thu; sessionStorage nhớ course theo tài khoản và space, khôi phục khi URL chưa chọn khóa. | [apps/web/src/features/learning/CatalogPage.tsx](../sources/HC-01.md#cp02-f212):1–194 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| HC02-N01 | Storage không dùng được → URL vẫn điều khiển lựa chọn. |
| HC02-N02 | Khóa chưa có Unit → hiện đang chuẩn bị, không mở bài giả. |

**Dữ liệu/tác động:** React/query/sessionStorage; không API mới chỉ vì bấm chọn khóa.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0218](../matrices/UI.md#ui0218)

<a id="hc03"></a>

## HC03 — Đọc ngữ liệu, từ vựng và hướng dẫn

**Ai dùng:** Người học hoặc nhân sự trong vùng học. **Điều kiện:** Có Unit/bài học/đề viết đã tải.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| HC03.01 | Mở summary Ngữ liệu trung tâm tại Unit; trong bài bấm Ngữ liệu hoặc mở ghi chú/hướng dẫn. | [apps/web/src/features/learning/CatalogPage.tsx](../sources/HC-01.md#cp02-f212):1–194<br>[apps/web/src/features/learning/LearningLayout.tsx](../sources/HC-01.md#cp02-f217):1–109<br>[apps/web/src/features/learning/LessonPage.tsx](../sources/HC-02.md#cp02-f219):1–580 |
| HC03.02 | Xem các câu đánh số, câu tham chiếu được tô và notes; summary mở/đóng native, không ghi tiến độ đọc thay cho hoạt động. | [apps/web/src/features/learning/LearningLayout.tsx](../sources/HC-01.md#cp02-f217):1–109 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| HC03-N01 | Không có tiêu đề/ngữ liệu → không tự tạo; trạng thái theo dữ liệu đã tải. |

**Dữ liệu/tác động:** DOM/state và dữ liệu có sẵn; không endpoint riêng cho mỗi lần mở summary.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0219](../matrices/UI.md#ui0219), [UI0220](../matrices/UI.md#ui0220), [UI0224](../matrices/UI.md#ui0224), [UI0225](../matrices/UI.md#ui0225), [UI0232](../matrices/UI.md#ui0232), [UI0233](../matrices/UI.md#ui0233)

<a id="hc04"></a>

## HC04 — Xem thông tin stepping stone và đi vào bài/đề viết

**Ai dùng:** Người có quyền học. **Điều kiện:** Lộ trình đã tải.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| HC04.01 | Bấm orb khả dụng/đã hoàn thành để mở panel; orb khóa bị disabled. Đóng ×/Escape/click ngoài hoặc bấm lại orb. | [apps/web/src/features/learning/LessonTrail.tsx](../sources/HC-02.md#cp02-f222):1–209 |
| HC04.02 | Bấm Bắt đầu/Tiếp tục/Xem lại → route lesson; bấm Mở bài viết → BV01. | [apps/web/src/features/learning/LessonTrail.tsx](../sources/HC-02.md#cp02-f222):1–209 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| HC04-N01 | Truy cập URL trực tiếp vẫn bị service kiểm tra; disabled UI không phải lớp bảo vệ duy nhất. |

**Dữ liệu/tác động:** State/focus/URL; load dữ liệu ở HC06/BV01.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0241](../matrices/UI.md#ui0241), [UI0242](../matrices/UI.md#ui0242), [UI0243](../matrices/UI.md#ui0243)

<a id="hc05"></a>

## HC05 — Tính quyền học tuần tự và quyền truy cập của nhân sự

**Ai dùng:** Người học, quản trị viên, giáo viên, biên tập viên. **Điều kiện:** Có phiên và HOC_KHOA_HOC.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| HC05.01 | CatalogService đọc phân công vai trò nhân sự đang hiệu lực; tiến độ được tính độc lập cho từng khóa và space. | [apps/api/src/learning/catalog.service.ts](../sources/HC-01.md#cp02-f110) · `CatalogService.catalog`:17–175 |
| HC05.02 | Người học phải hoàn thành các bài trước trong khóa; bài đã hoàn thành vẫn xem lại. Nhân sự được bỏ điều kiện tuần tự với bài sẵn sàng. | [apps/api/src/learning/catalog.service.ts](../sources/HC-01.md#cp02-f110) · `CatalogService.catalog`:17–175<br>[apps/api/src/learning/catalog.service.ts](../sources/HC-01.md#cp02-f110) · `CatalogService.accessibleLesson`:204–225 |
| HC05.03 | Đề viết của Unit mở cho Người học khi mọi bài trong Unit hoàn thành; nhân sự được mở ngay. API kiểm tra cùng quy tắc khi mở mới đề. | [apps/api/src/learning/catalog.service.ts](../sources/HC-01.md#cp02-f110) · `CatalogService.writingTask`:177–202<br>[apps/api/src/writing/writing.service.ts](../sources/HC-02.md#cp02-f137):1–290 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| HC05-N01 | Bài chưa sẵn sàng/không xuất bản/không đúng space → vẫn không được mở chỉ vì là nhân sự. |
| HC05-N02 | Vai trò nhân sự hết hiệu lực → không còn đặc cách; đặc cách không tự đánh dấu tiến độ hoàn thành. |
| HC05-N03 | Hồ sơ viết đã tồn tại của chính tài khoản có đường đọc lại riêng BV01. |

**Dữ liệu/tác động:** Đọc phân công vai trò và tiến độ; không sửa hàng loạt trạng thái bài để mở khóa.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0241](../matrices/UI.md#ui0241), [UI0242](../matrices/UI.md#ui0242), [UI0243](../matrices/UI.md#ui0243)

<a id="hc06"></a>

## HC06 — Mở/tiếp tục bài và phục hồi câu trả lời đang nhập

**Ai dùng:** Người có quyền mở bài. **Điều kiện:** Route lesson có id/space.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| HC06.01 | LessonWorkspace gọi song song lesson và open; chỉ nhận khi còn mount. | [apps/web/src/features/learning/LessonPage.tsx](../sources/HC-02.md#cp02-f219):1–580<br>[apps/web/src/features/learning/api.ts](../sources/HC-01.md#cp02-f225):1–169 |
| HC06.02 | CatalogService kiểm tra truy cập, trả nội dung không lộ accepted; ProgressService mở/khởi tạo hành trình/tiến độ và ghi hoạt động gần nhất. | [apps/api/src/learning/learning.controller.ts](../sources/HC-01.md#cp02-f116) · `LearningController.lesson`:46–58<br>[apps/api/src/learning/catalog.service.ts](../sources/HC-01.md#cp02-f110) · `CatalogService.accessibleLesson`:204–225<br>[apps/api/src/learning/learning.controller.ts](../sources/HC-01.md#cp02-f116) · `LearningController.open`:74–87<br>[apps/api/src/learning/progress.service.ts](../sources/HC-02.md#cp02-f120) · `ProgressService.open`:89–104 |
| HC06.03 | Đọc nháp sessionStorage theo account/id, chỉ khôi phục đúng contentVersion/hoạt động chưa đúng; dựng vị trí/hàng đợi từ tiến độ server. | [apps/web/src/features/learning/LessonPage.tsx](../sources/HC-02.md#cp02-f219):1–580 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| HC06-N01 | Không tìm thấy/khóa/sai space → hiện lỗi, Thử lại HC14. |
| HC06-N02 | Storage hỏng → cảnh báo không giữ được nháp; không ngăn server lưu tiến độ. |

**Dữ liệu/tác động:** HanhTrinhHocTap, TienDoBaiHoc, HoatDongHocGanNhat và nháp tab.

**HTTP đã nối:** [HTTP038 GET /api/learning/lessons/:id](../matrices/HTTP.md#http038); [HTTP040 POST /api/learning/lessons/:id/open](../matrices/HTTP.md#http040)

**Điều khiển trong mã:** Luồng nền/quy tắc/CLI hoặc được gọi qua luồng khác; không tự tạo một nút chưa có.

<a id="hc07"></a>

## HC07 — Chọn đáp án, nhập câu trả lời và sắp xếp nhóm

**Ai dùng:** Người đang học. **Điều kiện:** Đến lượt câu hỏi, không busy/fade/awaitingContinue.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| HC07.01 | Chọn radio cho choice; nhập fill/correct/identify theo loại; order bấm nhóm để thêm và bấm nhóm đã chọn để gỡ. | [apps/web/src/features/learning/ActivityAnswer.tsx](../sources/HC-03.md#cp02-f211):1–96 |
| HC07.02 | onChange đưa giá trị về storeDrafts trong LessonWorkspace; ghi nháp tab và chờ bấm Kiểm tra, chưa chấm tại UI. | [apps/web/src/features/learning/LessonPage.tsx](../sources/HC-02.md#cp02-f219) · `LessonWorkspace.storeDrafts`:131–141<br>[apps/web/src/features/learning/LessonPage.tsx](../sources/HC-02.md#cp02-f219):1–580 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| HC07-N01 | Đáp án trống/order chưa đủ nhóm → nút Kiểm tra bị chặn. |
| HC07-N02 | Khi xem lại/đã đúng/chưa đến lượt → điều khiển bị khóa theo tiến độ. |

**Dữ liệu/tác động:** React/sessionStorage; chưa POST câu trả lời.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0212](../matrices/UI.md#ui0212), [UI0213](../matrices/UI.md#ui0213), [UI0214](../matrices/UI.md#ui0214), [UI0215](../matrices/UI.md#ui0215), [UI0216](../matrices/UI.md#ui0216), [UI0234](../matrices/UI.md#ui0234)

<a id="hc08"></a>

## HC08 — Kiểm tra đáp án đúng/sai và trì hoãn câu sai

**Ai dùng:** Người đang học. **Điều kiện:** Có câu trả lời và nút Kiểm tra.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| HC08.01 | Bấm Kiểm tra → mutate(answer) gửi activityId/value/revision/requestId. | [apps/web/src/features/learning/LessonPage.tsx](../sources/HC-02.md#cp02-f219) · `LessonWorkspace.next`:265–289<br>[apps/web/src/features/learning/LessonPage.tsx](../sources/HC-02.md#cp02-f219) · `LessonWorkspace.mutate`:143–196<br>[apps/web/src/features/learning/api.ts](../sources/HC-01.md#cp02-f225):1–169 |
| HC08.02 | Server kiểm tra lượt/phiên bản, đọc chính sách đáp án và gradeAnswer; đúng thì đánh dấu hoàn thành, sai đưa câu xuống cuối hàng đợi. | [apps/api/src/learning/learning.controller.ts](../sources/HC-01.md#cp02-f116) · `LearningController.save`:89–104<br>[apps/api/src/learning/progress.service.ts](../sources/HC-02.md#cp02-f120) · `ProgressService.save`:106–284<br>[apps/api/src/learning/grading.ts](../sources/HC-03.md#cp02-f112):1–61<br>[apps/api/src/learning/lesson-flow.ts](../sources/HC-03.md#cp02-f119) · `deferQuestion`:102–104 |
| HC08.03 | UI hiện màu/kết quả đúng hoặc sai và giữ màn hình tới khi người học bấm Tiếp tục; xóa riêng nháp câu đã gửi thành công. | [apps/web/src/features/learning/LessonPage.tsx](../sources/HC-02.md#cp02-f219):1–580 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| HC08-N01 | Câu sai chưa được hoàn thành, không mất khỏi bài; làm lại sau các câu khác. |
| HC08-N02 | requestId trùng nhưng nội dung khác hoặc revision cũ → 409; giữ câu đang nhập và HC14. |

**Dữ liệu/tác động:** LanTraLoiHoatDong, TienDoBaiHoc, HanhTrinhHocTap, HoatDongHocGanNhat.

**HTTP đã nối:** [HTTP041 POST /api/learning/lessons/:id/progress](../matrices/HTTP.md#http041)

**Điều khiển trong mã:** [UI0237](../matrices/UI.md#ui0237)

<a id="hc09"></a>

## HC09 — Đọc lý thuyết thành từng đoạn và đi tiếp

**Ai dùng:** Người đang học. **Điều kiện:** Đang ở hoạt động reading.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| HC09.01 | Bấm Tiếp tục để đổi reading-part khi còn đoạn; hiển thị fade rồi đoạn kế tiếp. | [apps/web/src/features/learning/LessonPage.tsx](../sources/HC-02.md#cp02-f219) · `LessonWorkspace.next`:265–289<br>[apps/web/src/features/learning/useLessonTransition.ts](../sources/HC-03.md#cp02-f227):1–30 |
| HC09.02 | Đến đoạn cuối bấm Tiếp tục; continueFlow/markRead kiểm tra vị trí và đánh dấu đọc rồi đi tới hoạt động kế. | [apps/api/src/learning/progress.service.ts](../sources/HC-02.md#cp02-f120) · `ProgressService.save`:106–284<br>[apps/api/src/learning/lesson-flow.ts](../sources/HC-03.md#cp02-f119) · `continueFlow`:106–124<br>[apps/api/src/learning/lesson-flow.ts](../sources/HC-03.md#cp02-f119) · `markRead`:90–100 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| HC09-N01 | Vị trí phần đọc sai/nhảy đoạn/đang chờ continue → từ chối, dùng HC14. |
| HC09-N02 | Chỉ mở ngữ liệu HC03 không tự hoàn tất hoạt động reading. |

**Dữ liệu/tác động:** Tiến độ/phần đọc/nhật ký lượt trong SQL.

**HTTP đã nối:** [HTTP041 POST /api/learning/lessons/:id/progress](../matrices/HTTP.md#http041)

**Điều khiển trong mã:** [UI0237](../matrices/UI.md#ui0237)

<a id="hc10"></a>

## HC10 — Tiếp tục sau kết quả và quay lại hoạt động/phần đọc

**Ai dùng:** Người đang học. **Điều kiện:** Bài đã mở.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| HC10.01 | Sau phản hồi bấm Tiếp tục để server chọn lượt tiếp; câu sai chỉ xuất hiện lại theo queueOrder. | [apps/web/src/features/learning/LessonPage.tsx](../sources/HC-02.md#cp02-f219) · `LessonWorkspace.next`:265–289<br>[apps/api/src/learning/lesson-flow.ts](../sources/HC-03.md#cp02-f119) · `continueFlow`:106–124 |
| HC10.02 | Bấm Quay lại: lùi một phần đọc hoặc pop navigationHistory; không tự mở câu chưa đến lượt và không chấm lại câu đã đúng. | [apps/web/src/features/learning/LessonPage.tsx](../sources/HC-02.md#cp02-f219) · `LessonWorkspace.back`:291–303<br>[apps/api/src/learning/progress.service.ts](../sources/HC-02.md#cp02-f120) · `ProgressService.save`:106–284 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| HC10-N01 | Đang awaitingContinue → phải kết thúc lượt trước khi đổi vị trí. |
| HC10-N02 | Không có vị trí trước → nút Quay lại bị disabled. |

**Dữ liệu/tác động:** Tiến độ/navigationHistory/phần đọc; cùng endpoint progress.

**HTTP đã nối:** [HTTP041 POST /api/learning/lessons/:id/progress](../matrices/HTTP.md#http041)

**Điều khiển trong mã:** [UI0235](../matrices/UI.md#ui0235), [UI0237](../matrices/UI.md#ui0237)

<a id="hc11"></a>

## HC11 — Đổi Hoạt động/Ngữ liệu bằng chuột hoặc bàn phím

**Ai dùng:** Người đang học. **Điều kiện:** Bài/tiến độ đã tải.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| HC11.01 | Bấm tab hoặc ArrowLeft/ArrowRight/Home/End để chọn; focus tới tab tương ứng. | [apps/web/src/features/learning/LessonPage.tsx](../sources/HC-02.md#cp02-f219):1–580 |
| HC11.02 | Fade chuyển panel; câu trả lời và vị trí tiến độ được giữ. Bấm Về hoạt động từ panel Ngữ liệu không gửi đáp án. | [apps/web/src/features/learning/LessonPage.tsx](../sources/HC-02.md#cp02-f219) · `LessonWorkspace.next`:265–289<br>[apps/web/src/features/learning/useLessonTransition.ts](../sources/HC-03.md#cp02-f227):1–30 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| HC11-N01 | Busy/fading → chặn chuyển panel theo điều kiện UI. |

**Dữ liệu/tác động:** Mode/focus; không API chỉ vì đổi tab.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0227](../matrices/UI.md#ui0227), [UI0228](../matrices/UI.md#ui0228), [UI0229](../matrices/UI.md#ui0229), [UI0237](../matrices/UI.md#ui0237)

<a id="hc12"></a>

## HC12 — Hoàn thành bài, xem lại và trở về lộ trình

**Ai dùng:** Người đang học. **Điều kiện:** Mọi hoạt động hoàn thành và không còn awaitingContinue.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| HC12.01 | Server tính completed từ toàn bộ activities; UI hiện màn hình hoàn thành, không suy hoàn thành nhiệm vụ viết. | [apps/api/src/learning/progress.service.ts](../sources/HC-02.md#cp02-f120) · `ProgressService.save`:106–284<br>[apps/web/src/features/learning/LessonPage.tsx](../sources/HC-02.md#cp02-f219):1–580 |
| HC12.02 | Bấm Xem lại gửi visit tới hoạt động đầu; next/back dùng visit qua hoạt động đã học. Về khóa học dẫn về đúng space/course. | [apps/web/src/features/learning/LessonPage.tsx](../sources/HC-02.md#cp02-f219) · `LessonWorkspace.next`:265–289<br>[apps/web/src/features/learning/LessonPage.tsx](../sources/HC-02.md#cp02-f219) · `LessonWorkspace.back`:291–303<br>[apps/web/src/features/learning/LessonPage.tsx](../sources/HC-02.md#cp02-f219):1–580 |
| HC12.03 | Catalog nạp lại cho phép bài kế tiếp theo quy tắc HC05; không có endpoint mở khóa thủ công của người học. | [apps/web/src/features/learning/CatalogPage.tsx](../sources/HC-01.md#cp02-f212):1–194<br>[apps/api/src/learning/catalog.service.ts](../sources/HC-01.md#cp02-f110):1–285 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| HC12-N01 | Bài còn câu sai/chưa đọc xong → chưa hoàn thành. |

**Dữ liệu/tác động:** Tiến độ SQL và URL; viết vẫn là nhiệm vụ riêng.

**HTTP đã nối:** [HTTP041 POST /api/learning/lessons/:id/progress](../matrices/HTTP.md#http041)

**Điều khiển trong mã:** [UI0231](../matrices/UI.md#ui0231), [UI0236](../matrices/UI.md#ui0236), [UI0237](../matrices/UI.md#ui0237)

<a id="hc13"></a>

## HC13 — Rời bài học, tải lại tab và giữ nháp

**Ai dùng:** Người đang học. **Điều kiện:** Có bản nháp hoặc request đang chạy.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| HC13.01 | Bấm ×/link khác hoặc Back trong app → useBlocker/hộp thoại; reload/đóng tab có beforeunload native. | [apps/web/src/features/learning/LessonPage.tsx](../sources/HC-02.md#cp02-f219) · `LessonWorkspace.leave`:222–226<br>[apps/web/src/features/learning/LessonPage.tsx](../sources/HC-02.md#cp02-f219):1–580 |
| HC13.02 | Ở lại đóng dialog/reset blocker; Thoát cho điều hướng và giữ nháp tab nếu lưu được; không coi nháp là tiến độ đã gửi. | [apps/web/src/features/learning/LessonPage.tsx](../sources/HC-02.md#cp02-f219):1–580 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| HC13-N01 | Busy chặn nút xác nhận thoát; cảnh báo native do trình duyệt quyết định. |
| HC13-N02 | Storage không giữ được → nhắc sao chép trước khi thoát; đóng tab có thể mất nháp. |

**Dữ liệu/tác động:** sessionStorage/state; không gửi câu trả lời chưa kiểm tra.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0226](../matrices/UI.md#ui0226), [UI0238](../matrices/UI.md#ui0238), [UI0239](../matrices/UI.md#ui0239), [UI0240](../matrices/UI.md#ui0240)

<a id="hc14"></a>

## HC14 — Thử tải lại bài/tiến độ khi lỗi hoặc xung đột

**Ai dùng:** Người đang học. **Điều kiện:** Có lỗi tải hoặc lưu.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| HC14.01 | Bấm Thử lại: chưa có lesson thì nạp lại bài/open; đã có bài thì reloadProgress. | [apps/web/src/features/learning/LessonPage.tsx](../sources/HC-02.md#cp02-f219):1–580<br>[apps/web/src/features/learning/LessonPage.tsx](../sources/HC-02.md#cp02-f219) · `LessonWorkspace.reloadProgress`:198–220 |
| HC14.02 | Lấy revision hiện hành, xóa pending request cũ và chỉ loại nháp của câu đã đúng; giữ phần nhập còn lại để tiếp tục. | [apps/web/src/features/learning/LessonPage.tsx](../sources/HC-02.md#cp02-f219) · `LessonWorkspace.reloadProgress`:198–220<br>[apps/api/src/learning/progress.service.ts](../sources/HC-02.md#cp02-f120) · `ProgressService.open`:89–104 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| HC14-N01 | Mạng vẫn lỗi → giữ nháp/thông báo, lặp HC14.01. |

**Dữ liệu/tác động:** Đọc/mở tiến độ; có ghi hoạt động học theo open.

**HTTP đã nối:** [HTTP038 GET /api/learning/lessons/:id](../matrices/HTTP.md#http038); [HTTP040 POST /api/learning/lessons/:id/open](../matrices/HTTP.md#http040)

**Điều khiển trong mã:** [UI0230](../matrices/UI.md#ui0230)

<a id="hc15"></a>

## HC15 — Chống gửi trùng và giữ tiến độ khi mất phản hồi

**Ai dùng:** Hệ thống trong bài học. **Điều kiện:** Có mutation tiến độ.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| HC15.01 | mutate giữ requestId theo chữ ký action/value/revision; refs ngăn request chồng và fade đồng thời. | [apps/web/src/features/learning/LessonPage.tsx](../sources/HC-02.md#cp02-f219) · `LessonWorkspace.mutate`:143–196 |
| HC15.02 | Server kiểm tra LanTraLoiHoatDong theo action/requestId trước revision; cùng nội dung trả state hiện tại, khác nội dung báo xung đột. | [apps/api/src/learning/progress.service.ts](../sources/HC-02.md#cp02-f120) · `ProgressService.save`:106–284 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| HC15-N01 | Lỗi HTTP không xác nhận được commit → không tăng tiến độ tại UI theo phỏng đoán; tải lại HC14. |

**Dữ liệu/tác động:** Khóa lượt gửi và transaction SQL; không tạo thêm lần thử từ click trùng.

**HTTP đã nối:** [HTTP041 POST /api/learning/lessons/:id/progress](../matrices/HTTP.md#http041)

**Điều khiển trong mã:** Luồng nền/quy tắc/CLI hoặc được gọi qua luồng khác; không tự tạo một nút chưa có.

<a id="hc16"></a>

## HC16 — Đọc đề/đánh dấu đọc bằng API nhưng chưa có nút gọi tương ứng

**Ai dùng:** Client kỹ thuật/kiểm thử có quyền học. **Điều kiện:** Có phiên và dữ liệu hợp lệ.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| HC16.01 | GET learning/writing-tasks/:id có wrapper learningApi.writingTask nhưng chưa thấy UI gọi; trang viết thực tế dùng BV01. | [apps/api/src/learning/learning.controller.ts](../sources/HC-01.md#cp02-f116) · `LearningController.writingTask`:60–72<br>[apps/web/src/features/learning/api.ts](../sources/HC-01.md#cp02-f225):1–169<br>[apps/api/src/learning/catalog.service.ts](../sources/HC-01.md#cp02-f110) · `CatalogService.writingTask`:177–202 |
| HC16.02 | POST progress hỗ trợ action read ngoài các action UI đang dùng; parseProgressInput/ProgressService kiểm tra current turn rồi markRead/awaitingContinue. | [apps/api/src/learning/grading.ts](../sources/HC-03.md#cp02-f112):1–61<br>[apps/api/src/learning/progress.service.ts](../sources/HC-02.md#cp02-f120) · `ProgressService.save`:106–284<br>[apps/api/src/learning/lesson-flow.ts](../sources/HC-03.md#cp02-f119):1–124 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| HC16-N01 | API-only không được mô tả thành nút Đã đọc đang có trên màn hình; UI reading đi qua continue ở HC09. |

**Dữ liệu/tác động:** Đề được đọc hoặc tiến độ được cập nhật nếu client gửi read hợp lệ.

**HTTP đã nối:** [HTTP039 GET /api/learning/writing-tasks/:id](../matrices/HTTP.md#http039); [HTTP041 POST /api/learning/lessons/:id/progress](../matrices/HTTP.md#http041)

**Điều khiển trong mã:** Luồng nền/quy tắc/CLI hoặc được gọi qua luồng khác; không tự tạo một nút chưa có.

## Các phần mã nguồn đầy đủ của báo cáo HC

| Phần | Tệp / dòng |
| --- | --- |
| [HC-01.md](../sources/HC-01.md) | `apps/web/src/features/learning/CatalogPage.tsx` (194 dòng)<br>`apps/web/src/features/learning/PracticeEntryPage.tsx` (5 dòng)<br>`apps/web/src/features/learning/api.ts` (169 dòng)<br>`apps/api/src/learning/learning.controller.ts` (105 dòng)<br>`apps/api/src/learning/catalog.service.ts` (285 dòng)<br>`apps/web/src/features/learning/LearningLayout.tsx` (109 dòng) |
| [HC-02.md](../sources/HC-02.md) | `apps/web/src/features/learning/LessonPage.tsx` (580 dòng)<br>`apps/web/src/features/learning/LessonTrail.tsx` (209 dòng)<br>`apps/api/src/writing/writing.service.ts` (290 dòng)<br>`apps/api/src/learning/progress.service.ts` (285 dòng) |
| [HC-03.md](../sources/HC-03.md) | `apps/web/src/features/learning/ActivityAnswer.tsx` (96 dòng)<br>`apps/api/src/learning/grading.ts` (61 dòng)<br>`apps/api/src/learning/lesson-flow.ts` (124 dòng)<br>`apps/web/src/features/learning/useLessonTransition.ts` (30 dòng)<br>`apps/api/src/database/database.service.ts` (63 dòng)<br>`apps/api/src/learning/learning.contracts.ts` (68 dòng)<br>`apps/api/src/learning/learning-space.ts` (9 dòng)<br>`apps/api/src/auth/access.guard.ts` (58 dòng)<br>`apps/api/src/auth/request.guard.ts` (45 dòng)<br>`apps/api/src/learning/learning-activity.ts` (17 dòng)<br>`apps/api/src/assignments/job-flow.ts` (141 dòng)<br>`apps/api/src/writing/writing.validation.ts` (33 dòng)<br>`apps/web/src/features/learning/Lesson.module.css` (536 dòng)<br>`apps/web/src/shared/components/Button.tsx` (31 dòng)<br>`apps/web/src/features/learning/learning-space.ts` (14 dòng) |
| [HC-04.md](../sources/HC-04.md) | `apps/web/src/features/learning/Learning.module.css` (315 dòng)<br>`apps/web/src/features/learning/CourseCatalog.module.css` (154 dòng)<br>`apps/web/src/shared/components/OrbRings.tsx` (15 dòng)<br>`apps/web/src/features/account/AccountContext.ts` (17 dòng)<br>`apps/web/src/features/writing/WritingDialog.tsx` (61 dòng)<br>`apps/web/src/shared/api/request.ts` (70 dòng)<br>`apps/web/src/features/learning/LessonTrail.module.css` (285 dòng)<br>`apps/web/src/features/writing/Writing.module.css` (247 dòng)<br>`apps/web/src/shared/components/Button.module.css` (111 dòng)<br>`apps/web/src/shared/components/OrbRings.module.css` (50 dòng) |
| [HC-05.md](../sources/HC-05.md) | `apps/api/src/auth/auth.contracts.ts` (113 dòng)<br>`apps/api/src/auth/session.service.ts` (157 dòng)<br>`apps/api/src/auth/session-cookie.ts` (27 dòng)<br>`apps/api/src/auth/auth.config.ts` (28 dòng)<br>`apps/web/src/features/account/api.ts` (52 dòng)<br>`apps/web/src/features/onboarding/model/survey.ts` (88 dòng) |

Đã chụp/nhúng nguồn trước chú thích. Các tệp phụ thuộc nội bộ được đi theo import thường/chỉ kiểu/động, re-export, tài nguyên và cấu hình; thư viện bên ngoài không nhúng. Nhóm VH bổ sung mọi nguồn văn bản trong phạm vi, kể cả test, dữ liệu và CSS chưa thấy dùng. Đây là bộ báo cáo nhiều phần; chỉ gửi trang mục lục luồng không đủ để chat khác đọc code. Số dòng sau chú thích sẽ cập nhật ở CP05.

Chưa làm tại CP02: giải thích từng câu lệnh/hàm, sửa comment, kiểm thử chức năng hoặc triển khai các tính năng còn thiếu. Tiếp theo đọc sâu ở CP05; nếu source đổi phải chụp phiên bản mới, giữ nguyên CP02-S01.

[Danh mục gốc](../CP02-DANH-MUC-LUONG.md) · [Báo cáo CP02](../checkpoints/CP02.md)
