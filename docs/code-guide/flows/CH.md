# CP02 — CH · Trình duyệt, khởi động và điều hướng chung

Dự án `C:/Users/lenovo/syntaqma`; mốc CP02-S01 (2026-11-06T07:37:23.497Z). Báo cáo kiểm kê luồng, không thêm chú thích hoặc thay nghiệp vụ. Mã nguồn đầy đủ nằm trong các **phần mã thuộc cùng báo cáo** ở cuối; không dùng liên kết CP01 thay cho việc chụp mã CP02.

Bằng chứng chung: **Đã đọc mã/đối chiếu tĩnh**. Chưa thao tác giao diện/chạy lại test/gọi CSDL/SMTP/Groq trong CP02. “Luồng” là một mục đích/thao tác có kết quả riêng, không phải một trang; các biến thể giống nhau chia sẻ luồng và được liệt kê ở ma trận điều khiển. Điều kiện/quyền phải đọc theo mã hiện tại; vai trò hiển thị không thay cho quyền hoặc công việc được giao.

| Luồng | Mục tiêu | Vai trò/phạm vi |
| --- | --- | --- |
| [CH01](CH.md#ch01) | Mở website từ thanh địa chỉ | Mọi người |
| [CH02](CH.md#ch02) | Điều hướng bằng liên kết, URL trực tiếp và lịch sử trình duyệt | Mọi người |
| [CH03](CH.md#ch03) | Gặp địa chỉ trang không tồn tại | Mọi người |
| [CH04](CH.md#ch04) | Mở/đóng StartOrb và chọn cách bắt đầu | Khách hoặc người đã đăng nhập |
| [CH05](CH.md#ch05) | Khám phá trang chủ và tải lời giới thiệu nền | Mọi người |
| [CH06](CH.md#ch06) | Kiểm tra phiên khi khởi động và bỏ phản hồi cũ | Mọi người |
| [CH07](CH.md#ch07) | Kiểm tra lại tài khoản/quyền và thử lại phiên | Người đang dùng web |
| [CH08](CH.md#ch08) | Đi qua cửa đăng nhập/quyền trang và kiểm tra API | Khách, người học, nhân sự |
| [CH09](CH.md#ch09) | Chuyển Study/Practice bằng pill hoặc sidebar | Tài khoản có HOC_KHOA_HOC |
| [CH10](CH.md#ch10) | Mở avatar, xem hồ sơ nhanh và đóng popup | Người đăng nhập |
| [CH11](CH.md#ch11) | Chọn không gian làm việc/đổi vai trò hiển thị | Nhân sự đủ quyền |
| [CH12](CH.md#ch12) | Điều hướng sidebar và giữ/xóa bộ lọc phù hợp | Giáo viên/Biên tập viên/Quản trị viên |
| [CH13](CH.md#ch13) | Menu công việc trên màn hình nhỏ và liên kết bỏ qua | Nhân sự |
| [CH14](CH.md#ch14) | Dùng hộp thoại bằng chuột/bàn phím | Người đang mở dialog |
| [CH15](CH.md#ch15) | Gửi yêu cầu, nhận lỗi, chờ thao tác và bỏ response cũ | Các trang có API |
| [CH16](CH.md#ch16) | Điều khiển dùng chung, focus và chuyển động | Mọi người |
| [CH17](CH.md#ch17) | Nhập/sửa văn bản, cuộn và thao tác native của trình duyệt | Mọi người |

<a id="ch01"></a>

## CH01 — Mở website từ thanh địa chỉ

**Ai dùng:** Mọi người. **Điều kiện:** Có trình duyệt và địa chỉ môi trường đang dùng.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| CH01.01 | Mở trình duyệt, chọn thanh địa chỉ (Ctrl+L), nhập URL đầy đủ và nhấn Enter. Phím/thanh địa chỉ thuộc trình duyệt, ngoài repo. | Trình duyệt/hệ điều hành/dịch vụ ngoài repo; chưa có mã ứng dụng trực tiếp ở bước này |
| CH01.02 | Trình duyệt kết nối tới máy chủ và tải HTML/tài nguyên; ở môi trường phát triển, Vite phục vụ HTML và proxy /api. | [apps/web/index.html](../sources/CH-01.md#cp02-f147):1–24<br>[apps/web/vite.config.ts](../sources/CH-01.md#cp02-f287):1–19 |
| CH01.03 | Script main.tsx dựng React; App khởi tạo router và AccountProvider kiểm tra phiên. | [apps/web/src/main.tsx](../sources/CH-01.md#cp02-f267):1–10<br>[apps/web/src/App.tsx](../sources/CH-01.md#cp02-f153) · `createAppRouter`:29–130<br>[apps/web/src/features/account/AccountProvider.tsx](../sources/CH-01.md#cp02-f159) · `AccountProvider`:7–58 |
| CH01.04 | Router chọn trang theo pathname; trang có dữ liệu sẽ nạp riêng theo các luồng bên dưới. | [apps/web/src/App.tsx](../sources/CH-01.md#cp02-f153) · `createAppRouter`:29–130 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| CH01-N01 | Không kết nối được host/cổng → trình duyệt báo lỗi ngoài repo; sửa địa chỉ hoặc khởi động môi trường rồi lặp CH01.01. |
| CH01-N02 | Nếu gõ vào công cụ tìm kiếm thay vì thanh địa chỉ → trang tìm kiếm do trình duyệt quyết định, chưa vào mã Syntaqma. |
| CH01-N03 | Host trả HTML nhưng pathname không tồn tại → CH03. |

**Dữ liệu/tác động:** Tải tài nguyên; kiểm tra phiên được ghi riêng ở CH06.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** Luồng nền/quy tắc/CLI hoặc được gọi qua luồng khác; không tự tạo một nút chưa có.

<a id="ch02"></a>

## CH02 — Điều hướng bằng liên kết, URL trực tiếp và lịch sử trình duyệt

**Ai dùng:** Mọi người. **Điều kiện:** Trang đã tải.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| CH02.01 | Bấm Link/anchor hoặc nhập URL trực tiếp; Back/Forward của trình duyệt thay đổi lịch sử. | [apps/web/src/App.tsx](../sources/CH-01.md#cp02-f153) · `createAppRouter`:29–130 |
| CH02.02 | React Router chọn trang/layout và đọc param/query; liên kết fragment cuộn tới phần trong cùng tài liệu. | [apps/web/src/App.tsx](../sources/CH-01.md#cp02-f153) · `createAppRouter`:29–130<br>[apps/web/src/features/home/components/ExplorePrompt.tsx](../sources/CH-01.md#cp02-f199):1–23 |
| CH02.03 | Nếu trang đang có thay đổi, blocker của từng workspace có thể chặn; hoàn tất hộp thoại rời trang của BV/PH/ND/PC trước khi tiếp tục. | [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/CH-01.md#cp02-f261):1–312<br>[apps/web/src/features/learning/LessonPage.tsx](../sources/CH-01.md#cp02-f219):1–580<br>[apps/web/src/features/assignments/AssignmentDetail.tsx](../sources/CH-02.md#cp02-f180):1–402 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| CH02-N01 | URL trực tiếp hoặc reload → lặp CH01 rồi kiểm tra quyền CH08. |
| CH02-N02 | Không khẳng định server triển khai đã cấu hình trả HTML cho mọi URL; CP02 chỉ đọc router/Vite, cần kiểm tra khi triển khai. |

**Dữ liệu/tác động:** Lịch sử URL và state trang; không phải mọi link đều ghi SQL.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0008](../matrices/UI.md#ui0008), [UI0029](../matrices/UI.md#ui0029), [UI0204](../matrices/UI.md#ui0204), [UI0278](../matrices/UI.md#ui0278), [UI0359](../matrices/UI.md#ui0359), [UI0360](../matrices/UI.md#ui0360)

<a id="ch03"></a>

## CH03 — Gặp địa chỉ trang không tồn tại

**Ai dùng:** Mọi người. **Điều kiện:** HTML/React đã tải.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| CH03.01 | Nhập hoặc chuyển tới pathname không khớp các Route. | [apps/web/src/App.tsx](../sources/CH-01.md#cp02-f153) · `createAppRouter`:29–130 |
| CH03.02 | Route * hiển thị Không tìm thấy trang; bấm Về trang chủ để về /. | [apps/web/src/App.tsx](../sources/CH-01.md#cp02-f153) · `createAppRouter`:29–130<br>[apps/web/src/shared/pages/NoticePage.tsx](../sources/CH-02.md#cp02-f281):1–29 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| CH03-N01 | Lỗi host/mạng trước khi React tải → CH01-N01, không phải fallback này. |

**Dữ liệu/tác động:** Không gọi API nghiệp vụ từ NoticePage.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0384](../matrices/UI.md#ui0384)

<a id="ch04"></a>

## CH04 — Mở/đóng StartOrb và chọn cách bắt đầu

**Ai dùng:** Khách hoặc người đã đăng nhập. **Điều kiện:** Ở trang /.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| CH04.01 | Bấm Bắt đầu để mở/đóng menu; Escape đóng và trả focus về orb. | [apps/web/src/features/home/pages/HomePage.tsx](../sources/CH-02.md#cp02-f210):1–37<br>[apps/web/src/features/home/components/HomeHero.tsx](../sources/CH-02.md#cp02-f205):1–48<br>[apps/web/src/features/home/components/StartOrb.tsx](../sources/CH-02.md#cp02-f209):1–32 |
| CH04.02 | Khách chọn Người mới → /survey hoặc Đã có tài khoản → /login; tài khoản đã đăng nhập có liên kết /account. | [apps/web/src/features/home/components/StartMenu.tsx](../sources/CH-02.md#cp02-f207):1–45 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| CH04-N01 | Menu đóng có inert/aria-hidden → các mục không nhận tương tác. |

**Dữ liệu/tác động:** React state; trạng thái phiên từ CH06.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0206](../matrices/UI.md#ui0206), [UI0210](../matrices/UI.md#ui0210), [UI0211](../matrices/UI.md#ui0211)

<a id="ch05"></a>

## CH05 — Khám phá trang chủ và tải lời giới thiệu nền

**Ai dùng:** Mọi người. **Điều kiện:** Ở /.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| CH05.01 | Bấm Khám phá để cuộn tới vùng giới thiệu; biểu trưng dẫn về /. | [apps/web/src/features/home/components/ExplorePrompt.tsx](../sources/CH-01.md#cp02-f199):1–23<br>[apps/web/src/features/home/components/BrandMark.tsx](../sources/CH-02.md#cp02-f197):1–13<br>[apps/web/src/features/home/components/HomeExploration.tsx](../sources/CH-02.md#cp02-f203):1–70 |
| CH05.02 | Khi HomePage mount, fetch /api/introduction; dữ liệu hiện chỉ ghi console, không điền nội dung giới thiệu trên màn hình. | [apps/web/src/features/home/pages/HomePage.tsx](../sources/CH-02.md#cp02-f210):1–37<br>[apps/api/src/app.controller.ts](../sources/CH-02.md#cp02-f070):1–19<br>[apps/api/src/app.service.ts](../sources/CH-02.md#cp02-f072):1–8 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| CH05-N01 | Fetch lỗi → console.error; trang chủ vẫn được vẽ, không có nút thử lại riêng cho lời giới thiệu. |

**Dữ liệu/tác động:** Đọc dữ liệu tĩnh; không SQL.

**HTTP đã nối:** [HTTP011 GET /api/introduction](../matrices/HTTP.md#http011)

**Điều khiển trong mã:** [UI0205](../matrices/UI.md#ui0205)

<a id="ch06"></a>

## CH06 — Kiểm tra phiên khi khởi động và bỏ phản hồi cũ

**Ai dùng:** Mọi người. **Điều kiện:** AccountProvider mount.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| CH06.01 | Provider gửi GET session, giữ loading và trạng thái anonymous ban đầu. | [apps/web/src/features/account/AccountProvider.tsx](../sources/CH-01.md#cp02-f159) · `AccountProvider`:7–58<br>[apps/web/src/features/account/api.ts](../sources/CH-02.md#cp02-f165):1–52 |
| CH06.02 | API đọc cookie, hash token và nạp tài khoản/vai trò/quyền còn hiệu lực. | [apps/api/src/auth/auth.controller.ts](../sources/CH-02.md#cp02-f082) · `AuthController.session`:67–71<br>[apps/api/src/auth/session.service.ts](../sources/CH-02.md#cp02-f096) · `SessionService.get`:128–147<br>[apps/api/src/auth/session.service.ts](../sources/CH-02.md#cp02-f096) · `SessionService.loadUser`:44–97 |
| CH06.03 | Chỉ nhận kết quả còn cùng generation/mount; đăng nhập/đăng xuất mới không bị response cũ ghi đè. | [apps/web/src/features/account/AccountProvider.tsx](../sources/CH-01.md#cp02-f159) · `AccountProvider`:7–58 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| CH06-N01 | Không có/phiên hết hạn, tài khoản không hợp lệ → anonymous; trang có gate chuyển TK08. |
| CH06-N02 | Không gọi được máy chủ → error để người dùng thử CH07; không tự xem là đăng xuất thành công. |

**Dữ liệu/tác động:** PhienDangNhap, TaiKhoan, HoSoNguoiDung, phân công vai trò/quyền và khảo sát.

**HTTP đã nối:** [HTTP018 GET /api/auth/session](../matrices/HTTP.md#http018)

**Điều khiển trong mã:** Luồng nền/quy tắc/CLI hoặc được gọi qua luồng khác; không tự tạo một nút chưa có.

<a id="ch07"></a>

## CH07 — Kiểm tra lại tài khoản/quyền và thử lại phiên

**Ai dùng:** Người đang dùng web. **Điều kiện:** Có nút Thử lại/Kiểm tra lại tài khoản/quyền.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| CH07.01 | Bấm nút kiểm tra tại hồ sơ, gate hoặc sidebar. | [apps/web/src/features/account/AccountPage.tsx](../sources/CH-02.md#cp02-f158):1–110<br>[apps/web/src/features/learning/LearningLayout.tsx](../sources/CH-02.md#cp02-f217):1–109<br>[apps/web/src/features/staff/StaffPage.tsx](../sources/CH-02.md#cp02-f245):1–122<br>[apps/web/src/features/staff/StaffLayout.tsx](../sources/CH-03.md#cp02-f244):1–260 |
| CH07.02 | refresh tăng generation, nạp lại session và cập nhật quyền; form đang mở có xử lý lỗi riêng. | [apps/web/src/features/account/AccountProvider.tsx](../sources/CH-01.md#cp02-f159) · `AccountProvider`:7–58<br>[apps/api/src/auth/session.service.ts](../sources/CH-02.md#cp02-f096) · `SessionService.get`:128–147 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| CH07-N01 | Lỗi kết nối → giữ lỗi và cho thử lại CH07.01. |
| CH07-N02 | Quyền bị thu hồi → gate/API từ chối thao tác sau đó; không suy quyền cũ trên giao diện thành quyền hiện hành. |

**Dữ liệu/tác động:** Đọc phiên/quyền; không gán vai trò.

**HTTP đã nối:** [HTTP018 GET /api/auth/session](../matrices/HTTP.md#http018)

**Điều khiển trong mã:** [UI0001](../matrices/UI.md#ui0001), [UI0006](../matrices/UI.md#ui0006), [UI0221](../matrices/UI.md#ui0221), [UI0222](../matrices/UI.md#ui0222), [UI0223](../matrices/UI.md#ui0223), [UI0284](../matrices/UI.md#ui0284), [UI0285](../matrices/UI.md#ui0285)

<a id="ch08"></a>

## CH08 — Đi qua cửa đăng nhập/quyền trang và kiểm tra API

**Ai dùng:** Khách, người học, nhân sự. **Điều kiện:** Mở vùng học hoặc studio.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| CH08.01 | LearningGate/StaffGate chờ phiên; chưa đăng nhập chuyển /login và mang returnTo. | [apps/web/src/features/learning/LearningLayout.tsx](../sources/CH-02.md#cp02-f217):1–109<br>[apps/web/src/features/staff/StaffPage.tsx](../sources/CH-02.md#cp02-f245):1–122 |
| CH08.02 | Giao diện chỉ mở vùng được phép; vùng giáo viên chấp nhận một trong quyền soạn/chấm, các nút con kiểm tra tiếp. | [apps/web/src/features/staff/areas.ts](../sources/CH-03.md#cp02-f248):1–44<br>[apps/web/src/features/staff/TeacherArea.tsx](../sources/CH-03.md#cp02-f247):1–38 |
| CH08.03 | API kiểm tra SessionAuthGuard, PermissionGuard; request ghi còn qua AuthRequestGuard. Service tiếp tục kiểm tra sở hữu/phân công/phiên bản. | [apps/api/src/auth/access.guard.ts](../sources/CH-03.md#cp02-f079):1–58<br>[apps/api/src/auth/request.guard.ts](../sources/CH-03.md#cp02-f093):1–45<br>[apps/api/src/assignments/job-flow.ts](../sources/CH-03.md#cp02-f078):1–141 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| CH08-N01 | 401 → chưa có phiên hợp lệ; đăng nhập TK08. |
| CH08-N02 | 403 → thiếu quyền/không được phân công; dừng thao tác, kiểm tra CH07 hoặc PC05. |
| CH08-N03 | Giao diện báo chưa có quyền không thay thế kiểm tra quyền trên API. |

**Dữ liệu/tác động:** Đọc quyền hiện hành và công việc; không tự cấp quyền.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0002](../matrices/UI.md#ui0002), [UI0221](../matrices/UI.md#ui0221), [UI0222](../matrices/UI.md#ui0222), [UI0223](../matrices/UI.md#ui0223), [UI0285](../matrices/UI.md#ui0285), [UI0286](../matrices/UI.md#ui0286), [UI0287](../matrices/UI.md#ui0287)

<a id="ch09"></a>

## CH09 — Chuyển Study/Practice bằng pill hoặc sidebar

**Ai dùng:** Tài khoản có HOC_KHOA_HOC. **Điều kiện:** Đã đăng nhập.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| CH09.01 | Bấm Study hoặc Practice theo thứ tự cố định; pill đang ở đúng trang danh mục sẽ ngăn điều hướng lặp. | [apps/web/src/features/account/WorkspaceHeader.tsx](../sources/CH-03.md#cp02-f164):1–205<br>[apps/web/src/features/staff/StaffLayout.tsx](../sources/CH-03.md#cp02-f244):1–260 |
| CH09.02 | Router mở không gian tương ứng, CatalogPage dùng space riêng và màu Unit riêng. | [apps/web/src/App.tsx](../sources/CH-01.md#cp02-f153) · `createAppRouter`:29–130<br>[apps/web/src/features/learning/learning-space.ts](../sources/CH-03.md#cp02-f226):1–14<br>[apps/web/src/features/learning/CatalogPage.tsx](../sources/CH-03.md#cp02-f212):1–194 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| CH09-N01 | Đang viết/học có thay đổi → hộp thoại rời trang của luồng hiện tại. |
| CH09-N02 | Không có HOC_KHOA_HOC → không có tab học; API vẫn kiểm tra quyền. |

**Dữ liệu/tác động:** URL /learn hoặc /practice; đổi không gian không sao chép tiến độ/nội dung.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0005](../matrices/UI.md#ui0005), [UI0030](../matrices/UI.md#ui0030), [UI0035](../matrices/UI.md#ui0035), [UI0282](../matrices/UI.md#ui0282), [UI0283](../matrices/UI.md#ui0283)

<a id="ch10"></a>

## CH10 — Mở avatar, xem hồ sơ nhanh và đóng popup

**Ai dùng:** Người đăng nhập. **Điều kiện:** Có avatar ở header/sidebar.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| CH10.01 | Bấm avatar để xem email/khảo sát và các liên kết hồ sơ, bài viết, vùng vai trò hoặc đăng xuất. | [apps/web/src/features/account/WorkspaceHeader.tsx](../sources/CH-03.md#cp02-f164) · `ProfileMenu`:96–205 |
| CH10.02 | Bấm lại, click ngoài, chuyển focus ra ngoài hoặc Escape để đóng; Escape có xử lý trả focus và tôn trọng dialog con. | [apps/web/src/features/account/WorkspaceHeader.tsx](../sources/CH-03.md#cp02-f164) · `ProfileMenu`:96–205 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| CH10-N01 | Đổi location key → popup mới đóng; các dialog có cơ chế focus riêng CH14. |

**Dữ liệu/tác động:** State giao diện; thông tin từ session, không sửa hồ sơ.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0031](../matrices/UI.md#ui0031), [UI0032](../matrices/UI.md#ui0032)

<a id="ch11"></a>

## CH11 — Chọn không gian làm việc/đổi vai trò hiển thị

**Ai dùng:** Nhân sự đủ quyền. **Điều kiện:** Có ít nhất một staff area.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| CH11.01 | Mở /studio hoặc liên kết vai trò trong hồ sơ; chọn vùng ở thẻ hoặc Select sidebar. | [apps/web/src/features/staff/StaffPage.tsx](../sources/CH-02.md#cp02-f245):1–122<br>[apps/web/src/features/staff/areas.ts](../sources/CH-03.md#cp02-f248):1–44<br>[apps/web/src/features/staff/StaffLayout.tsx](../sources/CH-03.md#cp02-f244):1–260 |
| CH11.02 | Đi tới /studio/teacher, /editor hoặc /admin; tải lazy module phù hợp, gate kiểm tra quyền. | [apps/web/src/features/staff/StaffPage.tsx](../sources/CH-02.md#cp02-f245):1–122<br>[apps/web/src/features/staff/TeacherArea.tsx](../sources/CH-03.md#cp02-f247):1–38<br>[apps/web/src/features/staff/EditorArea.tsx](../sources/CH-03.md#cp02-f239):1–23<br>[apps/web/src/features/assignments/AdministrationHub.tsx](../sources/CH-03.md#cp02-f178):1–12 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| CH11-N01 | Không có vùng nào hợp lệ → báo chưa được cấp quyền CH08. |
| CH11-N02 | Đổi vùng hiển thị không thay đổi phân công vai trò trong CSDL. |

**Dữ liệu/tác động:** URL/layout, tải module; quyền nền giữ nguyên.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0004](../matrices/UI.md#ui0004), [UI0036](../matrices/UI.md#ui0036), [UI0280](../matrices/UI.md#ui0280), [UI0288](../matrices/UI.md#ui0288)

<a id="ch12"></a>

## CH12 — Điều hướng sidebar và giữ/xóa bộ lọc phù hợp

**Ai dùng:** Giáo viên/Biên tập viên/Quản trị viên. **Điều kiện:** Trong staff area.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| CH12.01 | Bấm mục Công việc/Báo cáo/Lịch sử trong sidebar; danh mục tùy quyền và area. | [apps/web/src/features/staff/navigation.ts](../sources/CH-03.md#cp02-f250):1–127<br>[apps/web/src/features/staff/StaffLayout.tsx](../sources/CH-03.md#cp02-f244):1–260 |
| CH12.02 | staffDestination dựng query, chỉ giữ month/space khi đổi báo cáo hoặc status/space/q khi đổi hàng chờ; bỏ trang/mục đang chọn không còn phù hợp. | [apps/web/src/features/staff/navigation.ts](../sources/CH-03.md#cp02-f250):1–127 |
| CH12.03 | TeacherArea/EditorArea/AdministrationHub hoặc ReportsWorkspace hiển thị vùng theo query; heading nhận focus. | [apps/web/src/features/staff/StaffPage.tsx](../sources/CH-02.md#cp02-f245):1–122<br>[apps/web/src/features/staff/StaffLayout.tsx](../sources/CH-03.md#cp02-f244):1–260 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| CH12-N01 | Query thiếu/sai có giá trị mặc định; không phải mọi giá trị query lạ đều là route 404. |
| CH12-N02 | Form dirty → xử lý hộp thoại của vùng đang rời trước. |

**Dữ liệu/tác động:** Query URL, không ghi SQL trực tiếp.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0274](../matrices/UI.md#ui0274), [UI0281](../matrices/UI.md#ui0281)

<a id="ch13"></a>

## CH13 — Menu công việc trên màn hình nhỏ và liên kết bỏ qua

**Ai dùng:** Nhân sự. **Điều kiện:** Trong StaffLayout.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| CH13.01 | Bấm Menu công việc để mở sidebar, khóa cuộn nền, focus nút đóng; Tab/Shift+Tab được giữ trong panel. | [apps/web/src/features/staff/StaffLayout.tsx](../sources/CH-03.md#cp02-f244):1–260 |
| CH13.02 | Đóng bằng ×, backdrop, Escape hoặc chọn liên kết; thay breakpoint đóng menu; trả focus khi cleanup. Link Đến nội dung công việc đi tới #staff-content. | [apps/web/src/features/staff/StaffLayout.tsx](../sources/CH-03.md#cp02-f244):1–260 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| CH13-N01 | Popup hồ sơ hoặc dialog con có Escape riêng; sidebar nhường xử lý. |

**Dữ liệu/tác động:** State/breakpoint/DOM focus, không API.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0275](../matrices/UI.md#ui0275), [UI0276](../matrices/UI.md#ui0276), [UI0277](../matrices/UI.md#ui0277), [UI0278](../matrices/UI.md#ui0278), [UI0279](../matrices/UI.md#ui0279), [UI0281](../matrices/UI.md#ui0281), [UI0282](../matrices/UI.md#ui0282), [UI0283](../matrices/UI.md#ui0283)

<a id="ch14"></a>

## CH14 — Dùng hộp thoại bằng chuột/bàn phím

**Ai dùng:** Người đang mở dialog. **Điều kiện:** Dialog xác nhận/rời trang đang hiện.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| CH14.01 | Dialog khóa cuộn nền, đưa focus vào điều khiển đầu; Tab/Shift+Tab vòng trong hộp thoại. | [apps/web/src/features/writing/WritingDialog.tsx](../sources/CH-03.md#cp02-f259):1–61 |
| CH14.02 | Escape gọi onClose do trang cha cung cấp; Hủy/Ở lại và Xác nhận thực hiện luồng nghiệp vụ tương ứng; unmount trả focus và trạng thái cuộn. | [apps/web/src/features/writing/WritingDialog.tsx](../sources/CH-03.md#cp02-f259):1–61 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| CH14-N01 | Nếu trang cha khóa đóng lúc busy thì onClose có điều kiện; không mặc định mọi dialog cho đóng khi gửi. |

**Dữ liệu/tác động:** DOM/focus; API do thao tác xác nhận của luồng cha quyết định.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0355](../matrices/UI.md#ui0355)

<a id="ch15"></a>

## CH15 — Gửi yêu cầu, nhận lỗi, chờ thao tác và bỏ response cũ

**Ai dùng:** Các trang có API. **Điều kiện:** Có thao tác tải/lưu.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| CH15.01 | request chọn GET nếu không có body, POST nếu có; gửi cookie, header JSON và X-Syntaqma-Request khi ghi. | [apps/web/src/shared/api/request.ts](../sources/CH-03.md#cp02-f268):1–70 |
| CH15.02 | Đọc JSON/204; lỗi mạng, HTTP và fieldErrors/code/retryAfter được chuyển thành ApiError để màn hình hiển thị. | [apps/web/src/shared/api/request.ts](../sources/CH-03.md#cp02-f268):1–70 |
| CH15.03 | Các effect có cờ active/cancelled/generation; timer/listener được dọn khi unmount. Busy/refs ngăn gửi chồng tùy workspace. | [apps/web/src/features/account/AccountProvider.tsx](../sources/CH-01.md#cp02-f159):1–58<br>[apps/web/src/features/learning/LessonPage.tsx](../sources/CH-01.md#cp02-f219):1–580<br>[apps/web/src/features/feedback/AiFeedbackPanel.tsx](../sources/CH-04.md#cp02-f190):1–475 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| CH15-N01 | POST khác origin/thiếu header → 403; vượt giới hạn request → 429 ở AuthRequestGuard. |
| CH15-N02 | Lỗi trả về không chứng minh transaction chưa commit; nháp/lần gửi có luồng đối chiếu riêng. |
| CH15-N03 | Không có retry ghi tự động toàn cục; mỗi màn hình xử lý theo mã thực tế. |

**Dữ liệu/tác động:** HTTP/cookie; transaction/ghi dữ liệu tùy endpoint.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** Luồng nền/quy tắc/CLI hoặc được gọi qua luồng khác; không tự tạo một nút chưa có.

<a id="ch16"></a>

## CH16 — Điều khiển dùng chung, focus và chuyển động

**Ai dùng:** Mọi người. **Điều kiện:** Thành phần giao diện được dựng.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| CH16.01 | Button/Input/Select/Textarea chuyển props/ref vào điều khiển native; form submit, Enter và ràng buộc HTML theo trang sử dụng. | [apps/web/src/shared/components/Button.tsx](../sources/CH-04.md#cp02-f270):1–31<br>[apps/web/src/shared/components/FormControls.tsx](../sources/CH-04.md#cp02-f272):1–22 |
| CH16.02 | Hover/focus/disabled/loading và orb do CSS/component định nghĩa; chuyển bài có hook fade và tôn trọng reduced motion tại chỗ có mã. | [apps/web/src/shared/components/OrbRings.tsx](../sources/CH-04.md#cp02-f276):1–15<br>[apps/web/src/features/learning/useLessonTransition.ts](../sources/CH-04.md#cp02-f227):1–30<br>[apps/web/src/styles/global.css](../sources/CH-04.md#cp02-f282):1–63 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| CH16-N01 | Đây là thành phần tái sử dụng, không phải một endpoint hay tính năng độc lập. |
| CH16-N02 | Không suy mọi animation đều có cùng cơ chế; xem CSS nguồn của màn hình. |

**Dữ liệu/tác động:** DOM/CSS/state; không API riêng.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0380](../matrices/UI.md#ui0380), [UI0381](../matrices/UI.md#ui0381), [UI0382](../matrices/UI.md#ui0382), [UI0383](../matrices/UI.md#ui0383)

<a id="ch17"></a>

## CH17 — Nhập/sửa văn bản, cuộn và thao tác native của trình duyệt

**Ai dùng:** Mọi người. **Điều kiện:** Có trang/ô nhập được phép tương tác.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| CH17.01 | Bấm/chạm hoặc Tab tới điều khiển; nhập bằng bàn phím/IME, chọn, sao chép/dán, xóa văn bản trong ô được sửa. Phần thao tác nền này do trình duyệt/hệ điều hành cung cấp. | [apps/web/src/shared/components/FormControls.tsx](../sources/CH-04.md#cp02-f272):1–22<br>[apps/web/src/features/learning/ActivityAnswer.tsx](../sources/CH-04.md#cp02-f211):1–96<br>[apps/web/src/features/writing/WritingWorkspace.tsx](../sources/CH-01.md#cp02-f261):1–312 |
| CH17.02 | onChange/onSelect của màn hình chuyển dữ liệu tới luồng cụ thể; Enter submit form có form handler, không mặc định Enter trong textarea là nộp bài. | [apps/web/src/features/account/AuthPage.tsx](../sources/CH-04.md#cp02-f160):1–225<br>[apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/CH-05.md#cp02-f194):1–724<br>[apps/web/src/features/assignments/AssignmentWorkspace.tsx](../sources/CH-05.md#cp02-f181):1–232 |
| CH17.03 | Cuộn dọc/trượt ngang khóa học, mở details bằng summary, Back/Forward/reload/đóng tab dùng cơ chế trình duyệt kết hợp CH02 và blocker/beforeunload của từng vùng. | [apps/web/src/features/learning/CatalogPage.tsx](../sources/CH-03.md#cp02-f212):1–194<br>[apps/web/src/features/writing/WritingDialog.tsx](../sources/CH-03.md#cp02-f259):1–61<br>[apps/web/src/features/learning/LessonPage.tsx](../sources/CH-01.md#cp02-f219):1–580<br>[apps/web/src/features/writing/WritingWorkspace.tsx](../sources/CH-01.md#cp02-f261):1–312 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| CH17-N01 | disabled/readOnly/inert/busy giới hạn thao tác theo trang; copy từ nội dung đọc không tự ghi SQL. |
| CH17-N02 | Hộp thoại xác nhận reload/đóng tab và clipboard native không có tệp ứng dụng triển khai toàn bộ; không gán chúng cho backend. |

**Dữ liệu/tác động:** Trình duyệt/DOM; chỉ handler của màn hình mới quyết định lưu/gửi.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0275](../matrices/UI.md#ui0275), [UI0380](../matrices/UI.md#ui0380), [UI0381](../matrices/UI.md#ui0381), [UI0382](../matrices/UI.md#ui0382), [UI0383](../matrices/UI.md#ui0383)

## Các phần mã nguồn đầy đủ của báo cáo CH

| Phần | Tệp / dòng |
| --- | --- |
| [CH-01.md](../sources/CH-01.md) | `apps/web/index.html` (24 dòng)<br>`apps/web/vite.config.ts` (19 dòng)<br>`apps/web/src/main.tsx` (10 dòng)<br>`apps/web/src/App.tsx` (134 dòng)<br>`apps/web/src/features/account/AccountProvider.tsx` (58 dòng)<br>`apps/web/src/features/home/components/ExplorePrompt.tsx` (23 dòng)<br>`apps/web/src/features/writing/WritingWorkspace.tsx` (312 dòng)<br>`apps/web/src/features/learning/LessonPage.tsx` (580 dòng) |
| [CH-02.md](../sources/CH-02.md) | `apps/web/src/features/assignments/AssignmentDetail.tsx` (402 dòng)<br>`apps/web/src/shared/pages/NoticePage.tsx` (29 dòng)<br>`apps/web/src/features/home/pages/HomePage.tsx` (37 dòng)<br>`apps/web/src/features/home/components/HomeHero.tsx` (48 dòng)<br>`apps/web/src/features/home/components/StartOrb.tsx` (32 dòng)<br>`apps/web/src/features/home/components/StartMenu.tsx` (45 dòng)<br>`apps/web/src/features/home/components/BrandMark.tsx` (13 dòng)<br>`apps/web/src/features/home/components/HomeExploration.tsx` (70 dòng)<br>`apps/api/src/app.controller.ts` (19 dòng)<br>`apps/api/src/app.service.ts` (8 dòng)<br>`apps/web/src/features/account/api.ts` (52 dòng)<br>`apps/api/src/auth/auth.controller.ts` (110 dòng)<br>`apps/api/src/auth/session.service.ts` (157 dòng)<br>`apps/web/src/features/account/AccountPage.tsx` (110 dòng)<br>`apps/web/src/features/learning/LearningLayout.tsx` (109 dòng)<br>`apps/web/src/features/staff/StaffPage.tsx` (122 dòng) |
| [CH-03.md](../sources/CH-03.md) | `apps/web/src/features/staff/StaffLayout.tsx` (260 dòng)<br>`apps/web/src/features/staff/areas.ts` (44 dòng)<br>`apps/web/src/features/staff/TeacherArea.tsx` (38 dòng)<br>`apps/api/src/auth/access.guard.ts` (58 dòng)<br>`apps/api/src/auth/request.guard.ts` (45 dòng)<br>`apps/api/src/assignments/job-flow.ts` (141 dòng)<br>`apps/web/src/features/account/WorkspaceHeader.tsx` (205 dòng)<br>`apps/web/src/features/learning/learning-space.ts` (14 dòng)<br>`apps/web/src/features/learning/CatalogPage.tsx` (194 dòng)<br>`apps/web/src/features/staff/EditorArea.tsx` (23 dòng)<br>`apps/web/src/features/assignments/AdministrationHub.tsx` (12 dòng)<br>`apps/web/src/features/staff/navigation.ts` (127 dòng)<br>`apps/web/src/features/writing/WritingDialog.tsx` (61 dòng)<br>`apps/web/src/shared/api/request.ts` (70 dòng) |
| [CH-04.md](../sources/CH-04.md) | `apps/web/src/features/feedback/AiFeedbackPanel.tsx` (475 dòng)<br>`apps/web/src/shared/components/Button.tsx` (31 dòng)<br>`apps/web/src/shared/components/FormControls.tsx` (22 dòng)<br>`apps/web/src/shared/components/OrbRings.tsx` (15 dòng)<br>`apps/web/src/features/learning/useLessonTransition.ts` (30 dòng)<br>`apps/web/src/styles/global.css` (63 dòng)<br>`apps/web/src/features/learning/ActivityAnswer.tsx` (96 dòng)<br>`apps/web/src/features/account/AuthPage.tsx` (225 dòng) |
| [CH-05.md](../sources/CH-05.md) | `apps/web/src/features/feedback/TeacherWorkspace.tsx` (724 dòng)<br>`apps/web/src/features/assignments/AssignmentWorkspace.tsx` (232 dòng)<br>`apps/api/src/auth/auth.contracts.ts` (113 dòng)<br>`apps/api/src/auth/session-cookie.ts` (27 dòng)<br>`apps/api/src/auth/auth.service.ts` (142 dòng)<br>`apps/api/src/auth/email-verification.service.ts` (143 dòng) |
| [CH-06.md](../sources/CH-06.md) | `apps/api/src/auth/auth.validation.ts` (203 dòng)<br>`apps/api/src/database/database.service.ts` (63 dòng)<br>`apps/api/src/auth/password-hasher.service.ts` (32 dòng)<br>`apps/api/src/auth/mail.service.ts` (63 dòng)<br>`apps/api/src/auth/auth.config.ts` (28 dòng)<br>`apps/api/src/auth/legacy-scrypt.ts` (37 dòng)<br>`apps/web/src/features/writing/WritingHub.tsx` (83 dòng)<br>`apps/web/src/features/onboarding/pages/SurveyPage.tsx` (275 dòng)<br>`apps/web/src/features/account/VerificationPage.tsx` (144 dòng)<br>`apps/web/src/features/learning/PracticeEntryPage.tsx` (5 dòng)<br>`apps/web/src/features/learning/WritingTaskPage.tsx` (78 dòng)<br>`apps/web/src/features/account/AccountLayout.tsx` (27 dòng)<br>`apps/web/src/features/account/AccountContext.ts` (17 dòng)<br>`apps/web/src/features/account/Account.module.css` (119 dòng)<br>`apps/web/src/features/account/SurveyDetails.tsx` (39 dòng)<br>`apps/web/src/features/account/sign-in-destination.ts` (31 dòng)<br>`apps/web/src/features/onboarding/model/survey.ts` (88 dòng)<br>`apps/web/src/features/onboarding/storage/onboardingDraftStore.ts` (42 dòng) |
| [CH-07.md](../sources/CH-07.md) | `apps/web/src/features/onboarding/model/survey-options.ts` (42 dòng)<br>`apps/web/src/features/account/WorkspaceHeader.module.css` (267 dòng)<br>`apps/web/src/features/administration/AdministrationWorkspace.tsx` (49 dòng)<br>`apps/web/src/features/staff/StaffWork.module.css` (168 dòng)<br>`apps/web/src/features/assignments/api.ts` (116 dòng)<br>`apps/web/src/features/administration/Administration.module.css` (251 dòng)<br>`apps/web/src/shared/draft-backup.ts` (51 dòng)<br>`apps/web/src/features/feedback/api.ts` (182 dòng)<br>`apps/web/src/features/feedback/AiFeedbackPanel.module.css` (113 dòng)<br>`apps/web/src/features/feedback/PublishedFeedback.tsx` (47 dòng)<br>`apps/web/src/features/feedback/Teacher.module.css` (74 dòng)<br>`apps/web/src/features/home/components/BrandMark.module.css` (14 dòng) |
| [CH-08.md](../sources/CH-08.md) | `apps/web/src/features/home/components/ExplorePrompt.module.css` (52 dòng)<br>`apps/web/src/features/home/components/ExploreSection.tsx` (31 dòng)<br>`apps/web/src/features/home/components/HomeExploration.module.css` (152 dòng)<br>`apps/web/src/features/home/components/HomeHero.module.css` (21 dòng)<br>`apps/web/src/features/home/components/StartMenu.module.css` (78 dòng)<br>`apps/web/src/features/home/components/StartOrb.module.css` (72 dòng)<br>`apps/web/src/features/learning/api.ts` (169 dòng)<br>`apps/web/src/features/learning/Lesson.module.css` (536 dòng)<br>`apps/web/src/features/learning/LessonTrail.tsx` (209 dòng) |
| [CH-09.md](../sources/CH-09.md) | `apps/web/src/features/learning/Learning.module.css` (315 dòng)<br>`apps/web/src/features/learning/CourseCatalog.module.css` (154 dòng)<br>`apps/web/src/features/learning/LessonTrail.module.css` (285 dòng)<br>`apps/web/src/features/writing/api.ts` (130 dòng)<br>`apps/web/src/features/onboarding/pages/SurveyPage.module.css` (216 dòng) |
| [CH-10.md](../sources/CH-10.md) | `apps/web/src/features/authoring/AuthoringWorkspace.tsx` (898 dòng) |
| [CH-11.md](../sources/CH-11.md) | `apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx` (730 dòng)<br>`apps/web/src/features/staff/StaffLayout.module.css` (259 dòng)<br>`apps/web/src/features/staff/Staff.module.css` (30 dòng) |
| [CH-12.md](../sources/CH-12.md) | `apps/web/src/features/reports/ReportsWorkspace.tsx` (409 dòng)<br>`apps/web/src/shared/components/PublicationTarget.tsx` (16 dòng)<br>`apps/web/src/features/writing-authoring/api.ts` (165 dòng)<br>`apps/web/src/features/writing-authoring/TaskForm.tsx` (399 dòng)<br>`apps/web/src/features/authoring/Authoring.module.css` (154 dòng)<br>`apps/web/src/features/writing/Writing.module.css` (247 dòng)<br>`apps/web/src/features/writing/writing-status.ts` (7 dòng) |
| [CH-13.md](../sources/CH-13.md) | `apps/web/src/features/writing/useWritingDraft.ts` (221 dòng)<br>`apps/web/src/features/writing/WritingBrief.tsx` (74 dòng)<br>`apps/web/src/features/writing/draft-storage.ts` (50 dòng)<br>`apps/web/src/shared/components/Button.module.css` (111 dòng)<br>`apps/web/src/shared/components/FormControls.module.css` (58 dòng)<br>`apps/web/src/shared/components/OrbRings.module.css` (50 dòng)<br>`apps/web/src/shared/pages/NoticePage.module.css` (65 dòng)<br>`apps/web/public/favicon.svg` (1 dòng)<br>`apps/web/src/features/administration/api.ts` (111 dòng)<br>`apps/web/src/features/administration/AccountSearch.tsx` (139 dòng)<br>`apps/web/src/features/administration/AccountAccess.tsx` (133 dòng)<br>`apps/web/src/features/administration/RoleCatalog.tsx` (72 dòng)<br>`apps/web/src/features/administration/RoleEvents.tsx` (103 dòng)<br>`apps/web/src/features/administration/labels.ts` (26 dòng)<br>`apps/web/src/features/authoring/api.ts` (156 dòng) |
| [CH-14.md](../sources/CH-14.md) | `apps/web/src/features/authoring/ActivityEditor.tsx` (277 dòng)<br>`apps/web/src/features/home/components/ExploreSection.module.css` (57 dòng)<br>`apps/web/src/features/reports/api.ts` (161 dòng)<br>`apps/web/src/features/reports/ReportSummary.tsx` (174 dòng)<br>`apps/web/src/features/reports/ReportTables.tsx` (394 dòng) |
| [CH-15.md](../sources/CH-15.md) | `apps/web/src/features/reports/Reports.module.css` (383 dòng)<br>`apps/web/src/features/administration/RoleAssignmentForm.tsx` (198 dòng)<br>`apps/web/src/features/administration/RoleEndForm.tsx` (195 dòng)<br>`apps/web/src/shared/components/MetricCard.tsx` (21 dòng)<br>`apps/web/src/shared/components/MetricCard.module.css` (38 dòng) |

Đã chụp/nhúng nguồn trước chú thích. Các tệp phụ thuộc nội bộ được đi theo import thường/chỉ kiểu/động, re-export, tài nguyên và cấu hình; thư viện bên ngoài không nhúng. Nhóm VH bổ sung mọi nguồn văn bản trong phạm vi, kể cả test, dữ liệu và CSS chưa thấy dùng. Đây là bộ báo cáo nhiều phần; chỉ gửi trang mục lục luồng không đủ để chat khác đọc code. Số dòng sau chú thích sẽ cập nhật ở CP03.

Chưa làm tại CP02: giải thích từng câu lệnh/hàm, sửa comment, kiểm thử chức năng hoặc triển khai các tính năng còn thiếu. Tiếp theo đọc sâu ở CP03; nếu source đổi phải chụp phiên bản mới, giữ nguyên CP02-S01.

[Danh mục gốc](../CP02-DANH-MUC-LUONG.md) · [Báo cáo CP02](../checkpoints/CP02.md)
