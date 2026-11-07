# Syntaqma — Kế hoạch lập bản đồ toàn bộ luồng và chú thích mã

Ngày lập: 05/11/2026. Dự án được đối chiếu: `C:\Users\lenovo\syntaqma`.

Yêu cầu hiện tại là soạn checkpoint để thực hiện việc lập tài liệu và chú thích mã. Đợt này mới kiểm kê sơ bộ và lập kế hoạch, chưa viết xong toàn bộ luồng hoặc chèn chú thích vào mã nguồn. Việc cải thiện API AI/model riêng được để sau; phần AI đang có vẫn nằm trong danh mục luồng cần giải thích.

**Bổ sung theo yêu cầu đã chốt của Quí:** trước khi chú thích một tệp, sao chép toàn bộ mã nguồn hiện tại của tệp đó vào đúng phần của báo cáo checkpoint. Báo cáo phải chứa cả tên/đường dẫn và mã nguồn để mang sang các phiên chat sau; liên kết tới tệp trên máy chỉ là phần hỗ trợ. Quy tắc chi tiết ở mục 8, áp dụng cho mọi checkpoint có sửa chú thích.

## 1. Phạm vi và căn cứ hiện tại

- Đọc mã đang có trong Syntaqma để xác định hành vi. `english-learning-website` và các bản sao trong thư mục `work` chỉ là nguồn tham chiếu khi có câu hỏi về lịch sử.
- Kiểm kê sơ bộ bằng danh sách tệp, chưa đồng nghĩa đã đọc kỹ mọi hàm: **133 tệp trong `apps/web/src`** (102 TS/TSX, gồm 18 tệp test; 31 CSS); **83 tệp trong `apps/api/src`** (gồm 15 tệp spec); **45 tệp trong `apps/api/database`**. Cấu hình, HTML, test HTTP và công cụ ngoài các thư mục này cũng cần có mục trong bản kiểm kê chính thức.
- Có **16 mẫu đường dẫn viết trực tiếp trong `App.tsx`, bao gồm `*`**, cộng **3 đường dẫn vai trò từ `staff/areas.ts`**. Đây là số mẫu tuyến, không phải số luồng nghiệp vụ. Một đường dẫn có nhiều màn con theo query, trạng thái và quyền.
- Có **61 handler HTTP trong 13 controller class, thuộc 11 tệp controller**. Phải đối chiếu cả handler không được giao diện gọi và những thao tác giao diện không gọi API.
- Frontend có các nhóm: account, administration, assignments, authoring, feedback, home, learning, onboarding, reports, staff, writing, writing-authoring.
- `packages` hiện chỉ có `.gitkeep`; thư mục `apps/api/src/generated` không có tệp được nhìn thấy trong lượt kiểm kê này. Tên thư mục không phải bằng chứng có chức năng đang chạy.
- `docs/feature-map.md` còn chứa các trạng thái lịch sử của đợt đối chiếu bản cũ. Không dùng các nhãn “chưa chuyển” trong đó để kết luận tình trạng hiện tại; giữ lịch sử và tạo tài liệu hiện trạng có ngày đối chiếu.

Số lượng trên là mốc lập kế hoạch. CP01 phải lưu danh sách cụ thể và cập nhật nếu mã đã thay đổi trước khi bắt đầu thực thi.

## 2. Bộ đầu ra cần có

Đề xuất đặt tài liệu trong `C:\Users\lenovo\syntaqma\docs\code-guide\`, với một trang mục lục và các tập tin theo nhóm tính năng; tên cuối cùng chốt tại CP00.

| Đầu ra | Nội dung |
| --- | --- |
| Mục lục đọc dự án | Đọc phần nào trước, vai trò của frontend/backend/database, liên kết tới từng luồng |
| Cây thư mục có giải thích | Mục đích từng thư mục; nguồn viết tay, dữ liệu, cấu hình, kiểm thử, đầu ra sinh tự động |
| Danh bạ tệp và hàm | Đường dẫn, loại tệp, trách nhiệm, hàm/thành phần chính, nơi gọi, luồng liên quan, trạng thái chú thích |
| Danh mục tất cả luồng hiện tại | Mã luồng cố định, vai trò, màn hình/tuyến, điểm bắt đầu và kết thúc, nhánh liên quan, bằng chứng |
| Các tài liệu luồng chi tiết | Thao tác cơ bản, phản ứng giao diện, phần xử lý, dữ liệu, kết quả và các trường hợp lỗi/quay lại |
| Bảng nối luồng với mã | Bước → tệp/hàm/API/dữ liệu và chiều ngược lại tệp → các luồng sử dụng |
| Mã nguồn trước chú thích trong báo cáo | Toàn bộ nội dung từng tệp liên quan, đường dẫn, mốc chụp, phiên bản và liên kết tới bước sử dụng; ghi trước khi chỉnh tệp |
| Ngữ cảnh bàn giao cho phiên chat sau | Mục tiêu, checkpoint, luồng đang xét, danh sách mã đã nhúng, phần chưa phân tích và thay đổi đã thực hiện |
| Chú thích trong mã | Tiếng Việt, nêu hàm làm gì, cơ chế chính, dữ liệu/hiệu ứng và điều kiện đáng chú ý |
| Nhật ký đối chiếu | Phần nào đã đọc mã, đã thao tác trình duyệt, đã kiểm thử tự động; phần chưa xác minh và chỗ thiếu mã |

Tài liệu phải phân biệt **hành vi đang có**, **chức năng chưa có**, **dự định tương lai**. Model AI chạy riêng thuộc nhóm dự định tương lai; không mô tả nó như luồng đã triển khai.

## 3. Chuẩn mô tả một luồng

Mỗi luồng gồm:

1. Mã, tên, vai trò và mục tiêu.
2. Điểm bắt đầu: từ địa chỉ nhập trực tiếp, liên kết, màn trước hoặc trạng thái đã lưu.
3. Điều kiện: có đăng nhập không, quyền, phân công, tiến độ, dữ liệu cần có.
4. Từng thao tác cơ bản: mở trình duyệt, chọn thanh địa chỉ, nhập URL, Enter, chờ trang; sau đó bấm/nhập/chọn/cuộn/xác nhận theo màn hình thực tế.
5. Kết quả nhìn thấy sau từng thao tác và phần hệ thống chạy nền. Những việc chạy song song được ghi riêng, không ép thành thứ tự nối tiếp giả.
6. Nhánh thành công, nhập sai, hủy, không đủ quyền, hết phiên, mất mạng, xung đột, tải lại, Back/Forward và thao tác lặp khi có liên quan.
7. Kết thúc: màn hình, dữ liệu và trạng thái nghiệp vụ đã thay đổi; điều kiện mở luồng tiếp theo.

Tách phần “người dùng làm gì” khỏi bảng kỹ thuật để người mới đọc được phần hành vi trước. Bảng kỹ thuật dùng cùng mã bước:

| Bước | Thành phần phụ trách | Tệp + hàm + dòng | API / dữ liệu | Kết quả / nhánh |
| --- | --- | --- | --- | --- |
| TK01.3 | Giao diện | Đường dẫn đầy đủ, tên hàm và dòng đã đối chiếu | Nếu có | Màn hình hoặc bước tiếp theo |
| TK01.3 | API / nghiệp vụ | Đường dẫn đầy đủ, tên phương thức và dòng | Phương thức + endpoint; bảng đọc/ghi | Điều kiện thành công hoặc lỗi |

Một bước có thể có nhiều hàng. Không gán cả một chuỗi xử lý cho duy nhất một tệp UI. Khi bước thuộc trình duyệt/hệ điều hành, ghi rõ **không có mã ứng dụng trực tiếp** và chỉ dẫn các tệp liên quan ở ranh giới tiếp theo.

Các thao tác chung có tài liệu riêng và được dẫn lại bằng mã. Ví dụ mở trình duyệt được mô tả đầy đủ một lần; luồng đăng nhập/học/chấm bài dẫn về bước chung đó khi khởi đầu từ trình duyệt. Mỗi luồng vẫn phải đọc được từ đầu đến cuối nhờ liên kết, không bỏ mất thao tác chỉ vì nó cơ bản.

Số dòng được chốt/cập nhật sau khi chú thích và định dạng xong. Tên hàm và đường dẫn là điểm bám ổn định khi số dòng dịch chuyển.

Khi báo cáo chứa mã trước chú thích, ghi riêng số dòng của **bản chụp trước chú thích** và số dòng của **mã đang chạy sau chú thích**. Không dùng một cột số dòng cho hai phiên bản.

## 4. Checkpoint thực thi

### CP00 — Chốt phạm vi và mốc mã nguồn

**Công việc:** xác định checkout Syntaqma là nguồn chính; ghi trạng thái Git, tệp chưa được theo dõi, mốc kiểm tra; thống nhất từ ngữ, mã luồng và cấu trúc tài liệu. Phân biệt chạy cục bộ với demo/dự định triển khai Internet. Xác định danh sách loại tệp được chú thích trực tiếp và ngoại lệ kỹ thuật.

**Hoàn tất khi:** có một quy ước duy nhất; các thay đổi đang có được ghi nhận để giữ nguyên; mẫu tài liệu và mẫu comment đã rõ. Không phải tạo commit hoặc thay đổi nghiệp vụ để lập mốc.

Bổ sung CP00: chốt cấu trúc báo cáo tự chứa mã nguồn, quy tắc phiên bản/bản chụp và mẫu ngữ cảnh dùng cho chat sau. Bản chụp được lấy từ tệp hiện tại, bao gồm thay đổi chưa commit; không lấy HEAD cũ để thay cho nội dung Quí đang có.

### CP01 — Kiểm kê cây thư mục và danh bạ tệp/hàm

**Công việc:** lập cây thư mục có giải thích; kiểm kê frontend, backend, database, HTML, cấu hình, công cụ và test. Mỗi tệp có trách nhiệm, hàm/thành phần chính, điểm gọi/nhập và phân loại. Ghi riêng tệp sinh tự động, phụ thuộc, dữ liệu và tệp trống.

Kiểm tra các import thường, lazy import, tham chiếu trong script/cấu hình và dữ liệu trước khi gắn nhãn “chưa thấy dùng”. Việc không xuất hiện trong một kết quả tìm kiếm không đủ để xóa tệp.

**Hoàn tất khi:** mọi tệp trong phạm vi có một hàng; tệp ngoài luồng web vẫn có lý do và nhóm vận hành/kiểm thử thích hợp. Chưa xóa, di chuyển hay đổi tên hàng loạt.

Bổ sung CP01: danh bạ tệp có cột báo cáo/phần chứa mã nguồn trước chú thích, mã phiên bản và trạng thái đã sao chép/đã đối chiếu/đã chú thích. Mỗi tệp trong phạm vi phải có vị trí phân tích, kể cả khi không thuộc một thao tác web trực tiếp.

### CP02 — Lập danh mục đầy đủ các luồng và thao tác

**Công việc:** đối chiếu 19 mẫu tuyến kể cả fallback, 61 handler HTTP, sidebar/pill, query, tab, biểu mẫu, nút, liên kết, bộ lọc, phân trang, hộp thoại, phím tắt và tác vụ nền. Mỗi thao tác được nối với mã luồng; mỗi handler được nối với UI hoặc được ghi là endpoint dùng bởi công cụ/chưa thấy UI gọi.

**Hoàn tất khi:** có danh mục gốc theo vai trò và ma trận đối chiếu; không dùng số trang làm số luồng. Tính năng không có mã được ghi thiếu, không tự bổ sung vào sản phẩm trong đợt này.

### CP03 — Trình duyệt, khởi động ứng dụng và điều hướng chung

**Công việc:** mô tả nhập URL, tải HTML, khởi động React/router, kiểm tra phiên, tải trang chủ; điều hướng nội bộ và mở URL trực tiếp; pill, avatar, sidebar, menu điện thoại, đổi không gian, tab/query, Escape và trả focus. Tách trường hợp website không chạy, URL không tồn tại và thiếu quyền.

Các tệp xuất phát đã xác nhận: `apps/web/index.html`, `src/main.tsx`, `src/App.tsx`, `src/features/account/AccountProvider.tsx`, `src/features/home/pages/HomePage.tsx`, `src/features/account/WorkspaceHeader.tsx`, `src/features/staff/StaffLayout.tsx`, `src/features/staff/navigation.ts` và cấu hình Vite. Các đường dẫn `src` trong đoạn này thuộc `C:\Users\lenovo\syntaqma\apps\web`.

**Hoàn tất khi:** một luồng mẫu từ thanh địa chỉ đến màn hình đã được đối chiếu đủ, và các luồng điều hướng chung có thể được các checkpoint sau dẫn lại. Chú thích phần khởi động/điều hướng đi cùng tài liệu.

### CP04 — Khách, khảo sát và tài khoản

**Công việc:** trang chủ, menu/StartOrb, bắt đầu khảo sát, nhập/chọn và chuyển bước khảo sát; đăng ký, kiểm tra nhập liệu, gửi thư, mở liên kết từ hộp thư, xác minh, gửi lại; đăng nhập, đích sau đăng nhập theo quyền, xem hồ sơ/khảo sát, kiểm tra phiên, xác nhận/hủy đăng xuất. Ghi các nhánh email trùng/chưa xác minh, token sai/hết hạn, lỗi gửi thư, mật khẩu sai, phiên hết hạn và đích quay lại không được phép.

Nếu không có chức năng như quên mật khẩu trong mã hiện tại, ghi vào danh sách chưa có, không viết một luồng tưởng tượng.

**Hoàn tất khi:** các bước phía trình duyệt và hộp thư được nối với phần xử lý tài khoản/thư/phiên/mật khẩu; chú thích các hàm liên quan và kiểm tra bằng ca sẵn có. Không gửi thư thật chỉ để làm tài liệu.

### CP05 — Study, Practice và học bài

**Công việc:** đổi Study/Practice; chọn/thu gọn/mở khóa học; Unit và các stepping stone; khóa/mở/hoàn thành, đổi màu, hover/chạm. Vào bài từ lộ trình và URL trực tiếp; đọc từng đoạn, hiệu ứng chuyển, chuyển Hoạt động/Ngữ liệu; trả lời từng loại hoạt động có mã; kiểm tra đúng/sai; câu sai xuống cuối; tiến độ, học lại/phục hồi, hoàn thành và mở bài sau. Ghi riêng quyền xem bài/nhiệm vụ viết của nhân sự và việc Người học phải học tuần tự.

**Hoàn tất khi:** mỗi loại hoạt động có bảng xử lý riêng; biết chỗ giao diện gửi câu trả lời và chỗ server chấm/mở khóa/lưu tiến độ. Study/Practice không bị gộp dữ liệu vì cùng giao diện.

### CP06 — Viết của Người học

**Công việc:** vào nhiệm vụ viết cuối Unit hoặc Bài viết của tôi; đọc đề, yêu cầu, ngữ liệu/rubric; mở hồ sơ viết; nhập dàn ý/nội dung; đếm chữ; lưu tay/tự lưu/dự phòng; xác nhận nộp, chống nộp trùng; chờ phân công/phản hồi; xem phản hồi và lịch sử; sửa, nộp lại, hoàn thành. Bao gồm mở nhiệm vụ bằng URL, tải lại, hủy rời trang, mất mạng và xung đột giữa tab.

**Hoàn tất khi:** phân biệt được bản nháp, phiên bản đã nộp, snapshot đề/rubric và phản hồi công bố; chỉ ra tệp/hàm và dữ liệu phụ trách từng bước. Chú thích bảo vệ dữ liệu nằm ngay cạnh cơ chế có liên quan.

### CP07 — Quản trị tài khoản và vai trò

**Công việc:** vào không gian Quản trị viên; tìm/lọc/chọn tài khoản; xem vai trò/quyền/lịch sử; gán hoặc kết thúc vai trò, nhập lý do, xác nhận/hủy; cập nhật quyền trên phiên hiện tại. Ghi giới hạn tự thu hồi, quản trị cuối cùng và thao tác đồng thời theo mã thực tế.

Khởi tạo quản trị đầu tiên là luồng công cụ vận hành nếu mã chỉ cung cấp CLI, không biến thành một nút có sẵn trên website.

**Hoàn tất khi:** từng thao tác UI nối được tới kiểm tra quyền và nhật ký; luồng công cụ được phân biệt với luồng trên web.

### CP08 — Quản trị viên phân công công việc

**Công việc:** hai hàng chờ bài viết/nội dung; lọc, chọn việc, xem chi tiết; xem người có thể nhận; giao, đổi người, hủy phân công, gia hạn, deadline, lý do, xác nhận/hủy; lịch sử và tác động tới quyền xử lý của người cũ/người mới. Đối chiếu thời gian học viên chờ từ lúc nộp với thời hạn nhân sự xử lý từ lúc được giao.

**Hoàn tất khi:** đường đi Người học → Quản trị viên → Giáo viên và Giáo viên soạn nội dung → Quản trị viên → Biên tập viên được mô tả trọn vẹn; không nhầm phân công vai trò với phân công một công việc cụ thể.

### CP09 — Giáo viên phản hồi bài viết và phần AI hiện có

**Công việc:** danh sách bài được giao; mở bài, xem dàn ý; chọn chữ và nhận xét đoạn; tiêu chí, tổng quan, điểm mạnh/ưu tiên; lưu/khôi phục/xung đột; chọn kết luận, xác nhận công bố; Người học nhận bản phản hồi nào. Bao gồm nhận xét đoạn chưa thêm, quyền bị thu hồi/giao lại và bài đã công bố.

AI hiện có: xác nhận gửi dữ liệu, tạo/đọc/lịch sử, chờ/quota/lỗi, dùng lại kết quả, áp dụng có chủ ý, chỉnh sửa, lưu nguồn và nhãn sau công bố. Ghi ranh giới provider Groq hiện tại để sau này thay được bằng model riêng; không thực hiện việc thay đó trong đợt lập tài liệu.

**Hoàn tất khi:** người đọc xác định được thao tác nào chỉ tạo gợi ý, thao tác nào lưu nháp và thao tác nào công bố/tính kết quả; chú thích không làm người đọc hiểu AI tự chấm chính thức.

### CP10 — Soạn, duyệt và xuất bản nội dung

Làm thành hai lượt nhỏ: **10A bài học**, **10B đề viết và rubric**.

**Công việc:** chọn ngữ cảnh khóa/Unit/Study/Practice; tạo/mở nháp; sửa thông tin, nội dung, thứ tự hoạt động và tiêu chí; thêm/sửa/xóa các mục mà mã cho phép; xem trước/kiểm tra sẵn sàng; lưu/gửi; Quản trị viên phân công; Biên tập viên mở snapshot, ghi nhận xét, yêu cầu sửa hoặc duyệt; gửi lại, giao lại; chọn đích và xuất bản; lịch sử/bản kế thừa. Giải thích tác động lên khóa/Unit đang học và vì sao bản cũ không bị ghi đè.

**Hoàn tất khi:** cả hai chuỗi đi từ Giáo viên đến lộ trình Người học, có nhánh không được tự duyệt, snapshot, phiên bản và quyền xuất bản. Chú thích frontend/backend/validation đi cùng từng lượt nhỏ.

### CP11 — Báo cáo và theo dõi vận hành

**Công việc:** tổng quan và lịch sử cá nhân từng vai trò; báo cáo đội ngũ/chi tiết nhân sự; tháng, loại hành động, lọc, phân trang, làm mới và liên kết mở công việc; tồn, quá hạn, chờ công bố, thời gian xử lý/chờ; theo dõi học viên inactive. Ghi rõ tháng Việt Nam, dữ liệu hiện tại so với lịch sử, thiếu deadline và dữ liệu thiếu.

**Hoàn tất khi:** mỗi con số có nguồn truy vấn/quy tắc tính; mỗi thao tác bộ lọc/nhấn số/mở lịch sử nối tới đúng mã. Không tự thêm công thức lương/KPI mới.

### CP12 — Rà soát phần dùng chung, vận hành và các nhánh còn sót

**Công việc:** đối chiếu lại form, Button, dialog, API client, backup, guard, validation, giao dịch SQL và style dùng chung. Kiểm kê lệnh chạy/build/test/demo/import/seed/migration, dữ liệu nội dung và test. Đánh dấu liên kết/nút không nối, endpoint chưa được UI gọi hoặc hàm chưa xác định nơi dùng để kiểm tra tiếp; không gán chức năng theo tên tệp.

Rà nhánh tải lâu, lỗi tải/lưu, 401/403/404/409/429, hủy/quay lại, nhập sai, danh sách rỗng, nhấn lặp, mất mạng và đổi quyền khi đang thao tác. Ghi những trường hợp không áp dụng theo từng luồng, không tạo các nhánh giả cho đủ số lượng.

**Hoàn tất khi:** không còn tệp hoặc tuyến/thao tác trong danh mục gốc chưa có giải thích/trạng thái; các tài liệu migration/JSON và mã không thể chèn comment trực tiếp có nơi giải thích thay thế.

### CP13 — Chốt đối chiếu, số dòng và bàn giao

**Công việc:** kiểm tra hai chiều luồng ↔ tệp/hàm; đối chiếu đủ tuyến/handler/control đã kiểm kê; kiểm tra đường dẫn, tên hàm và dòng sau khi chú thích xong. Rà nội dung comment để không nói quá hành vi. So sánh thay đổi để giữ nguyên logic; build/lint/test bằng công cụ hiện có và chạy nghiệm thu toàn dự án ở mốc cuối.

Không chạy SMTP/Groq thật chỉ vì đã sửa tài liệu hoặc comment. Nếu cần thao tác UI, dùng dữ liệu demo riêng và ghi phần nào đã thực sự thao tác. Không coi kết quả đợt nghiệm thu cũ là bằng chứng cho mã đã bị thay đổi sau đó.

**Hoàn tất khi:** người đọc đi được từ một thao tác bất kỳ tới đúng mã và từ một tệp bất kỳ tới các luồng sử dụng nó; không còn dòng tham chiếu sai; mỗi tệp có trạng thái chú thích hoặc ngoại lệ có lý do; các kiểm tra bắt buộc đạt và điểm chưa xác minh được công khai.

Bổ sung CP13: đối chiếu mã nhúng với bản chụp; kiểm tra đủ tệp, không có khối mã bị bỏ đoạn hoặc làm sai định dạng. Bản nguồn trước chú thích phải còn nguyên sau khi source đã được chú thích. Ngữ cảnh bàn giao phải nêu đúng phiên bản mà báo cáo đang phân tích.

## 5. Quy tắc chú thích mã

- Mỗi tệp mã viết tay có phần mở đầu ngắn nêu trách nhiệm và vị trí trong luồng, tránh mô tả cả dự án.
- Mỗi hàm/component/hook/phương thức có vai trò riêng được chú thích tương xứng: thường 2–4 dòng về mục đích, đầu vào/đầu ra hoặc trạng thái, cơ chế chính và hiệu ứng dữ liệu. Hàm nhỏ có thể ngắn hơn; các callback trực tiếp, dễ thấy không bị nhồi comment lặp theo từng lệnh.
- Phần cần giải thích rõ: bất đồng bộ và kết quả về muộn, dependency/cleanup của effect, autosave, backup, phiên bản/xung đột, mã chống gửi trùng, quyền/phân công, transaction, immutable snapshot và thời điểm công bố.
- CSS không có hàm nghiệp vụ: chú thích nhóm giao diện, trạng thái hover/focus/disabled/selected và breakpoint có ý nghĩa. Không mô tả lại mọi thuộc tính.
- Tệp test nêu hành vi/hợp đồng được bảo vệ và cơ chế fixture/mock cần hiểu; tên test rõ không cần lặp lại bằng comment từng assertion.
- JSON không hỗ trợ comment: giải thích trong tài liệu dữ liệu kèm đường dẫn. Tệp cấu hình được giải thích theo khả năng định dạng của nó, không làm sai cú pháp.
- **Migration SQL đã áp dụng không chèn thêm comment trực tiếp:** thay nội dung làm đổi checksum và có thể khiến công cụ từ chối lịch sử migration. Giải thích từng migration/bảng/quan hệ trong tài liệu đồng hành. Không tạo migration mới chỉ để viết chú thích.
- Không sửa thư viện trong `node_modules`, mã build hoặc mã sinh tự động để chú thích; các nhóm này có mục giải thích trong cây thư mục và liên kết tới nguồn sinh/cấu hình nếu có.
- Viết bằng tiếng Việt, giữ tên hàm/biến như mã. Không đưa khóa, mật khẩu, cookie, URL kết nối riêng hoặc dữ liệu học viên vào ví dụ/comment.
- Chỉ mô tả điều mã thực sự bảo đảm. Phân biệt kiểm tra ở UI với kiểm tra bắt buộc ở server; API thành công với dữ liệu đã công bố; validation AI với chất lượng chấm.

Ví dụ phong cách chú thích cho hàm đang có `signInDestination` (chưa chèn vào source):

```ts
/**
 * Chọn trang đến sau đăng nhập dựa trên quyền hiện tại.
 * Ưu tiên đường dẫn quay lại nếu khớp tuyến được phép truy cập.
 * Nếu không hợp lệ, chọn không gian học, không gian vai trò hoặc tài khoản.
 * Trả đường dẫn cho nơi gọi thực hiện điều hướng.
 */
```

## 6. Ví dụ ranh giới cần giữ trong luồng mở trang

| Bước | Hành vi / xử lý | Nơi phụ trách đã xác nhận |
| --- | --- | --- |
| 1 | Mở trình duyệt, chọn thanh địa chỉ, nhập URL rồi Enter | Trình duyệt/hệ điều hành; không có hàm React phụ trách thao tác nhập URL |
| 2 | Nhận trang HTML và tài nguyên trong môi trường phát triển | Vite chạy theo cấu hình dự án; `C:\Users\lenovo\syntaqma\apps\web\vite.config.ts`, `C:\Users\lenovo\syntaqma\apps\web\index.html` |
| 3 | Tạo gốc React và nạp giao diện | `C:\Users\lenovo\syntaqma\apps\web\src\main.tsx` |
| 4 | Chọn màn hình theo địa chỉ, bao ứng dụng bằng phần quản lý phiên | `C:\Users\lenovo\syntaqma\apps\web\src\App.tsx` |
| 5 | Hỏi trạng thái phiên khi ứng dụng khởi động | `C:\Users\lenovo\syntaqma\apps\web\src\features\account\AccountProvider.tsx`, `C:\Users\lenovo\syntaqma\apps\web\src\features\account\api.ts`, `C:\Users\lenovo\syntaqma\apps\web\src\shared\api\request.ts` |
| 6 | Nhận `GET /api/auth/session`, đọc cookie và kiểm tra phiên nếu có | `C:\Users\lenovo\syntaqma\apps\api\src\auth\auth.controller.ts`, `C:\Users\lenovo\syntaqma\apps\api\src\auth\session-cookie.ts`, `C:\Users\lenovo\syntaqma\apps\api\src\auth\session.service.ts` |
| 7 | Hiển thị trang chủ và nạp phần giới thiệu ở nhánh riêng | `C:\Users\lenovo\syntaqma\apps\web\src\features\home\pages\HomePage.tsx`; nhánh `/api/introduction` nối tới `C:\Users\lenovo\syntaqma\apps\api\src\app.controller.ts` và `C:\Users\lenovo\syntaqma\apps\api\src\app.service.ts` |

Đây là ví dụ cách tách trách nhiệm, chưa phải tài liệu luồng hoàn chỉnh. Việc kiểm tra phiên và effect lấy giới thiệu có thể chạy song song với render trang chủ; không mô tả thành việc trang chủ bắt buộc phải chờ cả hai API xong mới xuất hiện. Khi không có cookie phiên, không khẳng định một truy vấn SQL kiểm tra phiên luôn được thực hiện.

## 7. Đề xuất cách tiếp cận

1. Sau khi có danh mục toàn hệ thống, làm trọn một nhóm theo chiều **thao tác → UI → hàm xử lý → API → nghiệp vụ → dữ liệu → phản hồi về UI**. Viết tài liệu, chú thích và kiểm tra nhóm đó trong cùng lượt. Không đợi chú thích hết hàng trăm tệp mới có tài liệu dùng được.
2. Dùng CP03 và một luồng đăng nhập ở CP04 làm mẫu để điều chỉnh độ dài/độ dễ hiểu trước khi nhân rộng. Không cần dựng thêm framework tài liệu hoặc thay kiến trúc sản phẩm.
3. Dùng đường dẫn và tên hàm làm điểm bám; thêm số dòng ở mốc chốt. Ghi ngày/mốc mã và cập nhật chỉ mục sau mỗi nhóm để hạn chế tài liệu lỗi thời.
4. Dùng các test sẵn có làm bằng chứng cho nhánh lỗi, đối chiếu trực quan các tương tác cần nhìn màn hình. Không suy diễn “đã thử trên trình duyệt” từ việc đọc source hoặc test tự động đạt.
5. Nếu phát hiện lỗi trong lúc lập bản đồ, ghi riêng vấn đề, tác động và vị trí mã; sửa lỗi có chủ ý trong lượt riêng khi cần. Không lẫn việc tái cấu trúc/đổi nghiệp vụ vào một thay đổi chỉ nhằm giải thích mã.

Đây là kế hoạch bao phủ hành vi của phiên bản đang có. “Tất cả” được kiểm chứng bằng danh mục tuyến, handler, thao tác, tệp/hàm và ma trận đối chiếu; không phải lời hứa liệt kê vô hạn mọi tổ hợp thao tác của trình duyệt bên ngoài website.

## 8. Quy trình bắt buộc: sao chép mã vào báo cáo trước khi chú thích

### 8.1. Thứ tự cho từng tệp

1. Đọc tệp thực tế trong Syntaqma, xác định những luồng/bước dùng tệp đó và các phụ thuộc cần hiểu.
2. Ghi đường dẫn tương đối từ gốc Syntaqma, đường dẫn đầy đủ, checkpoint, thời điểm chụp, số dòng và SHA-256 của tệp gốc. Đường dẫn tương đối giúp nhận diện tệp khi chuyển sang máy/phiên chat khác; đường dẫn đầy đủ dùng để mở đúng tệp trên máy Quí.
3. Giữ một bản chụp tệp gốc riêng để đối chiếu nguyên trạng. Bản chụp là tài liệu, đặt ngoài các thư mục source được biên dịch; không thay đường dẫn import của sản phẩm.
4. **Dán toàn bộ mã trước chú thích vào báo cáo**, trong khối mã đúng ngôn ngữ. Giữ nội dung, thứ tự và định dạng gốc; giữ cả comment đã tồn tại. Không tự bỏ comment cũ để tạo một bản “chưa có comment”.
5. Đối chiếu mã nhúng với bản chụp, kiểm tra không thiếu đoạn. SHA-256 của tệp gốc dùng nhận diện phiên bản; khi so sánh văn bản Markdown cần tính đến khác biệt xuống dòng/BOM, không xem khối Markdown là bản sao nhị phân của tệp.
6. Sau khi báo cáo đã được ghi và kiểm tra mới thêm chú thích tiếng Việt vào source theo quy tắc ở mục 5.
7. Đối chiếu thay đổi để bảo đảm không đổi hành vi. Ghi trạng thái chú thích, vị trí hàm và số dòng của bản sau chỉnh sửa; cập nhật bảng nối bước với mã.

Không đánh dấu hoàn tất chú thích một tệp nếu thiếu phần mã trước chú thích đã kiểm tra trong báo cáo. CP03–CP12 áp dụng trình tự này cho từng nhóm tệp liên quan, thay vì chụp mã sau khi đã sửa rồi gọi đó là bản trước sửa.

### 8.2. Vị trí mã nguồn trong báo cáo

Mỗi báo cáo checkpoint có cấu trúc:

1. **Ngữ cảnh:** đang phân tích dự án nào, checkpoint nào, mục tiêu gì, phiên bản nào; những phần đã hoàn tất và phần tiếp tục.
2. **Luồng hoạt động:** các bước thao tác và phản ứng của hệ thống.
3. **Bảng nối bước → tệp/hàm:** mỗi bước trỏ đến đúng mục mã nguồn bên dưới, kèm dữ liệu/API liên quan.
4. **Mã nguồn trước chú thích, theo từng tệp:** mỗi mục ghi metadata và nhúng toàn bộ tệp, không chỉ đoạn hàm được chọn.
5. **Kết quả chú thích và đối chiếu:** hàm nào đã chú thích, quan hệ giữa các tệp, số dòng sau chỉnh sửa, kiểm tra đã chạy và phần còn chưa xác minh.
6. **Bàn giao cho chat sau:** Quí đang muốn hiểu gì, nên đọc các tệp theo thứ tự nào, những câu hỏi còn mở và phụ thuộc chưa có trong báo cáo.

Ví dụ khung một mục tệp (là mẫu cấu trúc, không phải khẳng định đã sao chép mã):

- Mã mục: `CP03-F01`.
- Tệp: `apps/web/src/main.tsx`.
- Đường dẫn đầy đủ: `C:\Users\lenovo\syntaqma\apps\web\src\main.tsx`.
- Bản nguồn: trước chú thích tại CP03, có thời điểm/số dòng/checksum thực tế.
- Tham gia: các bước khởi động React được liệt kê bằng mã bước.
- Tiếp theo là khối `tsx` chứa nguyên nội dung tệp tại thời điểm chụp.
- Sau khối mã mới ghi phần giải thích và đối chiếu kết quả chú thích.

### 8.3. Đầy đủ, có thể chuyển sang chat khác và không lẫn phiên bản

- Báo cáo phải chứa mã thực sự của các tệp dự án chịu trách nhiệm cho luồng được phân tích. Chỉ đưa tên, ảnh chụp code, liên kết hoặc vài đoạn trích là chưa đủ.
- Một tệp phục vụ nhiều bước trong cùng báo cáo chỉ nhúng đầy đủ một lần; các bước dẫn về mục tệp đó. Nếu tệp cần thiết cho một báo cáo checkpoint khác, báo cáo đó cũng chứa mã phù hợp để có thể được đưa riêng sang chat khác.
- Những phụ thuộc của dự án cần thiết để hiểu cơ chế cũng được đưa vào phần phân tích. Phụ thuộc chưa nhúng phải được liệt kê rõ; không mô tả báo cáo là tự đủ nếu còn thiếu mã cần thiết để hiểu luồng.
- Không sao chép toàn bộ thư viện React/NestJS hoặc `node_modules`. Ghi tên thư viện/vai trò sử dụng; áp dụng phạm vi mã do dự án quản lý đã chốt ở CP00.
- Không dùng `...`, “phần còn lại giữ nguyên” hoặc bỏ import để rút gọn bản nguồn. Khi tệp/báo cáo quá dài, chia báo cáo thành các phần có mục lục, danh sách tệp và phạm vi rõ ràng. Nếu phải chia một tệp, đánh số phần/khoảng dòng liên tục và kiểm tra đủ nội dung, không bỏ đoạn giữa.
- Bản chụp đầu tiên trước chú thích của một tệp được giữ lại. Nếu tệp đã thay đổi khi đến checkpoint sau, tạo phiên bản chụp mới và ghi khác biệt; không ghi đè lịch sử hoặc giả định hai bản cùng tên tệp là cùng mã.
- Mã có sẵn trong báo cáo là mốc để học và đối chiếu. Nó không được ngầm coi là mã hiện tại sau khi source đã được sửa; báo cáo phải ghi rõ trạng thái này.
- Không đưa `.env` riêng, khóa, mật khẩu, cookie hoặc dữ liệu học viên vào tài liệu dùng cho chat. Nếu phát hiện bí mật trong một tệp nguồn, che phần đó và ghi rõ ngoại lệ; không gọi bản đã che là bản nguyên văn tuyệt đối. Bản gốc nhạy cảm không được đặt vào bộ báo cáo chia sẻ.
- Migration SQL, JSON và tệp không chèn comment trực tiếp vẫn có phần mã/dữ liệu được phép sao chép và phần giải thích bên cạnh theo phạm vi đã chốt. Không sửa migration đã chạy để thực hiện quy trình này.

### 8.4. Điều kiện hoàn tất của từng checkpoint có chú thích

- Đủ tên/đường dẫn và mã nguồn trước chú thích của các tệp liên quan.
- Mỗi bước trong luồng tìm được mục tệp/hàm phụ trách; mỗi mục tệp chỉ ra được vai trò và các luồng sử dụng.
- Mã nhúng đã được đối chiếu với bản chụp, không thiếu nội dung hoặc lẫn phiên bản.
- Source sau chú thích được kiểm tra là giữ nguyên hành vi; số dòng trước/sau được phân biệt.
- Có phần ngữ cảnh và phần tiếp tục đủ rõ để Quí đưa báo cáo sang một phiên chat khác.
