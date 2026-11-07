# CP03 — Luồng trình duyệt, khởi động và điều hướng chung

Mốc CP03-S01 của `C:/Users/lenovo/syntaqma`. Giữ nguyên mã CH01–CH17 đã chốt tại CP02; bổ sung cơ chế/dòng trước-sau ở CP03, không gán lại mã cũ cho thao tác khác. Mã nguồn đầy đủ của 200 tệp liên quan nằm trong các phần cuối trang.

Mốc dòng nguồn hiện tại sau chú thích: xem [đối chiếu trước/sau](CP03-DOI-CHIEU-DONG.md). Khối mã trong các phần sources/ luôn giữ nguyên bản trước chú thích CP03-S01; các trích dòng trước không được dùng như số dòng hiện tại.

## Luồng mẫu: nhập URL để mở trang chủ

| Chặng | Thao tác hoặc phần chạy | Tệp phụ trách / giới hạn |
| --- | --- | --- |
| CH01.01 | Mở trình duyệt → Ctrl+L/chạm thanh địa chỉ → nhập địa chỉ môi trường → Enter. | Thanh địa chỉ/tìm kiếm/DNS/kết nối thuộc trình duyệt/hệ điều hành; không có hàm Syntaqma cho từng phím. Dùng URL đầy đủ để tránh mở kết quả tìm kiếm. |
| CH01.02 | Máy chủ web trả index.html; trình duyệt nhận root, metadata, stylesheet/font và script module. | Web phát triển mặc định cổng 5173, API mặc định 3000; đây là cấu hình nguồn, không khẳng định hai server đang chạy. [apps/web/index.html](sources/CP03-01.md#cp03-f147); [apps/web/vite.config.ts](sources/CP03-01.md#cp03-f287) |
| CH01.03 | main.tsx nạp global.css → createRoot(root) → StrictMode → App; useState giữ router ổn định. | Không đổi pathname để tự chọn vai trò. [apps/web/src/main.tsx](sources/CP03-01.md#cp03-f267); [apps/web/src/App.tsx](sources/CP03-01.md#cp03-f153) |
| CH01.04 | Router bọc AccountProvider/Outlet và chọn HomePage ở /. | Hai công việc nền dưới đây bắt đầu theo vòng đời React; không mô tả thành HomePage chờ session xong mới render. [apps/web/src/features/home/pages/HomePage.tsx](sources/CP03-01.md#cp03-f210); [apps/web/src/features/account/AccountProvider.tsx](sources/CP03-01.md#cp03-f159) |
| CH06.01 / CH05.02 | Provider gọi GET /api/auth/session; HomePage gọi GET /api/introduction. | request session dùng helper có credentials; introduction dùng fetch riêng và hiện chỉ log message. [apps/web/src/features/account/api.ts](sources/CP03-01.md#cp03-f165); [apps/web/src/shared/api/request.ts](sources/CP03-01.md#cp03-f268) |
| CH01.02 / phía API | Vite proxy /api tới máy chủ API; NestJS được main/AppModule ghép controller/provider. | Nest bootstrap/pool là khởi động máy chủ, không xảy ra lại toàn bộ theo mỗi lần bấm Link. [apps/api/src/main.ts](sources/CP03-02.md#cp03-f121); [apps/api/src/app.module.ts](sources/CP03-02.md#cp03-f071); [apps/api/src/database/database.service.ts](sources/CP03-02.md#cp03-f104) |
| CH06.02 | AuthController.session đọc đúng cookie syntaqma_session → SessionService.get. Không có/sai token trả anonymous sớm. | Nhánh này không tự đăng ký/tạo session. AuthRequestGuard cho GET đi qua; handler session không dùng SessionAuthGuard để buộc đăng nhập. [apps/api/src/auth/auth.controller.ts](sources/CP03-02.md#cp03-f082); [apps/api/src/auth/session-cookie.ts](sources/CP03-02.md#cp03-f095); [apps/api/src/auth/session.service.ts](sources/CP03-02.md#cp03-f096) |
| CH06.02 · có token | Token đúng định dạng → so hash với PhienDangNhap chưa thu hồi/còn hạn → loadUser đọc tài khoản, hồ sơ, vai trò/quyền hiện hành, chủ đề khảo sát. | Có user hợp lệ mới UPDATE lanCuoiSuDung. GET session có ghi metadata sử dụng, không phải mọi GET đều chỉ đọc SQL. Không đưa token thật vào báo cáo. |
| CH06.03 | Provider kiểm tra cancelled/generation trước setState; context cập nhật menu/gate/header. | Đăng nhập/đăng xuất hoặc refresh mới không bị request cũ ghi đè. Cleanup bỏ response, không AbortController hủy kết nối. |
| CH05.02 | AppController.getIntroductionApi → AppService.getIntroduction trả {message}; HomePage log hoặc console.error. | Không gọi SQL cho lời giới thiệu và không có nút retry riêng. [apps/api/src/app.controller.ts](sources/CP03-02.md#cp03-f070); [apps/api/src/app.service.ts](sources/CP03-02.md#cp03-f072) |
| CH04 | Trang hiện hero/exploration. Bấm StartOrb mở menu: khách đi khảo sát/login; đã đăng nhập hiện link /account. | Trang chủ không tự redirect người đã đăng nhập sang Study; đích sau login được signInDestination quyết định ở luồng khác. [apps/web/src/features/home/components/HomeHero.tsx](sources/CP03-01.md#cp03-f205); [apps/web/src/features/home/components/StartMenu.tsx](sources/CP03-02.md#cp03-f207) |

StrictMode trong phát triển có thể setup/cleanup effect lại; không gắn “mỗi lần mở trang chỉ có đúng một request mạng” như một bảo đảm. Các kiểm thử trong CP03 dùng HTTP mock/DOM giả lập, không chứng minh môi trường mạng/CSDL thật đang sẵn sàng.

## Các nhánh cần tách rõ

| Nhánh | Điểm quan sát | Hướng xử lý/tệp |
| --- | --- | --- |
| Web server/host/cổng không kết nối | Trình duyệt chưa tải React; không có NoticePage của ứng dụng. | Sửa địa chỉ/khởi động môi trường; ngoài phạm vi việc chú thích, CP03 không tự đổi cổng/dịch vụ. |
| HTML tải nhưng API không kết nối | Trang chủ vẫn có nội dung tĩnh; session báo error trong context, gate có retry. | Không đổi anonymous vì phỏng đoán request đã thất bại; [apps/web/src/features/account/AccountProvider.tsx](sources/CP03-01.md#cp03-f159) |
| Pathname không có Route | Route * hiển thị Không tìm thấy trang và link /. | Khác lỗi host/cổng. [apps/web/src/shared/pages/NoticePage.tsx](sources/CP03-02.md#cp03-f281) |
| Không có phiên mở /learn hoặc /studio/* | Gate chờ loading; sau khi biết anonymous thì Navigate /login với returnTo. | URL query/hash được giữ trong router state; [apps/web/src/features/learning/LearningLayout.tsx](sources/CP03-01.md#cp03-f217); [apps/web/src/features/staff/StaffPage.tsx](sources/CP03-01.md#cp03-f245) |
| Phiên có nhưng thiếu quyền | Gate hiển thị chưa có quyền; gọi API riêng vẫn 401/403 theo SessionAuthGuard/PermissionGuard. | Mở vùng giáo viên dùng any quyền soạn/chấm, API endpoint yêu cầu all quyền đã khai báo; không đồng nhất hai phép kiểm tra. [apps/web/src/features/staff/areas.ts](sources/CP03-01.md#cp03-f248); [apps/api/src/auth/access.guard.ts](sources/CP03-02.md#cp03-f079) |
| Đổi quyền trong lúc trang đang mở | Kiểm tra lại session cập nhật UI; API nạp lại quyền ở request được guard bảo vệ. | Không có polling quyền toàn cục. Nội dung form có cơ chế bảo toàn riêng tại các checkpoint nghiệp vụ. |
| Có thay đổi chưa lưu rồi bấm link/Back | useBlocker ở workspace có thể chặn trước điều hướng; reload/đóng tab dùng beforeunload native. | Dialog dùng chung chỉ quản lý focus/cuộn/Escape; quyết định lưu/nộp/rời do caller. [apps/web/src/features/writing/WritingDialog.tsx](sources/CP03-02.md#cp03-f259) |

## Pill, avatar, sidebar, menu nhỏ và focus

| Thành phần | Cơ chế và bước | Tệp |
| --- | --- | --- |
| Pill — CH09 | Study/Practice luôn có thứ tự cố định. pathname xác định index; CSS translateX trượt cursor 320ms. Hover chỉ đổi hình thức, không tự chuyển trang/mở rộng pill. Click tab đang đúng trang danh mục được preventDefault. Query course/phần học cụ thể thuộc CP05. | [apps/web/src/features/account/WorkspaceHeader.tsx](sources/CP03-01.md#cp03-f164); [apps/web/src/features/account/WorkspaceHeader.module.css](sources/CP03-02.md#cp03-f163) |
| Avatar — CH10 | Click mở/đóng; click ngoài hoặc blur ra ngoài đóng trừ dialog; Escape tôn trọng defaultPrevented và trả focus nếu đang trong popup. Đổi location.key dựng popup đóng. Các link logout/profile không tự thực hiện POST ngay khi mở menu. | [apps/web/src/features/account/WorkspaceHeader.tsx](sources/CP03-01.md#cp03-f164) |
| Vùng vai trò — CH11 | /studio chọn vùng; các path /studio/editor, /teacher, /admin dùng StaffPage. Quyền quyết định vùng có thể mở; lazy/Suspense chỉ là tải mã. Chọn vùng không gán vai trò trong CSDL. | [apps/web/src/features/staff/areas.ts](sources/CP03-01.md#cp03-f248); [apps/web/src/features/staff/StaffPage.tsx](sources/CP03-01.md#cp03-f245) |
| Sidebar/query — CH12 | staffNavigation dựng mục. currentStaffPage xác định active theo query/quyền. staffDestination chỉ giữ month/space khi chuyển báo cáo hoặc status/space/q khi đổi queue; bỏ page/job/person không phù hợp. Heading focus theo pageIdentity. | [apps/web/src/features/staff/navigation.ts](sources/CP03-01.md#cp03-f250); [apps/web/src/features/staff/StaffLayout.tsx](sources/CP03-01.md#cp03-f244) |
| Drawer — CH13 | matchMedia và CSS cùng ngưỡng max-width 1023px. Mở khóa cuộn nền, focus nút đóng, giữ Tab. Link/×/backdrop/Escape đóng; đổi breakpoint đóng và cleanup listener/overflow. Escape nhường popup hồ sơ/dialog con. | [apps/web/src/features/staff/StaffLayout.tsx](sources/CP03-01.md#cp03-f244); [apps/web/src/features/staff/StaffLayout.module.css](sources/CP03-02.md#cp03-f242) |
| Dialog — CH14 | Focus/overflow được trả khi unmount; Tab quay vòng, Escape gọi onClose của trang cha. WritingDialog không có handler tự đóng khi click backdrop. Phân biệt với ProfileMenu và drawer có click ngoài riêng. | [apps/web/src/features/writing/WritingDialog.tsx](sources/CP03-02.md#cp03-f259) |
| Điều khiển native — CH16/CH17 | Button mặc định type=button, loading vô hiệu click. Input/Select/Textarea chuyển props xuống DOM. Enter trong textarea không tự nộp; native validate/Tab/clipboard/scroll không phải hàm backend. | [apps/web/src/shared/components/Button.tsx](sources/CP03-02.md#cp03-f270); [apps/web/src/shared/components/FormControls.tsx](sources/CP03-02.md#cp03-f272) |

## Mã bước CP02 được giữ lại và đối chiếu ở CP03

<a id="ch01"></a>

### CH01 — Mở website từ thanh địa chỉ

Ai dùng: Mọi người. Điều kiện: Có trình duyệt và địa chỉ môi trường đang dùng.

| Bước ổn định | Thao tác/kết quả | Tệp/hàm và dòng trước chú thích |
| --- | --- | --- |
| CH01.01 | Mở trình duyệt, chọn thanh địa chỉ (Ctrl+L), nhập URL đầy đủ và nhấn Enter. Phím/thanh địa chỉ thuộc trình duyệt, ngoài repo. | Ngoài repo: trình duyệt/hệ điều hành |
| CH01.02 | Trình duyệt kết nối tới máy chủ và tải HTML/tài nguyên; ở môi trường phát triển, Vite phục vụ HTML và proxy /api. | [apps/web/index.html](sources/CP03-01.md#cp03-f147):1–24<br>[apps/web/vite.config.ts](sources/CP03-01.md#cp03-f287):1–19 |
| CH01.03 | Script main.tsx dựng React; App khởi tạo router và AccountProvider kiểm tra phiên. | [apps/web/src/main.tsx](sources/CP03-01.md#cp03-f267):1–10<br>[apps/web/src/App.tsx](sources/CP03-01.md#cp03-f153) · `createAppRouter`:29–130<br>[apps/web/src/features/account/AccountProvider.tsx](sources/CP03-01.md#cp03-f159) · `AccountProvider`:7–58 |
| CH01.04 | Router chọn trang theo pathname; trang có dữ liệu sẽ nạp riêng theo các luồng bên dưới. | [apps/web/src/App.tsx](sources/CP03-01.md#cp03-f153) · `createAppRouter`:29–130 |

| Nhánh | Kết quả |
| --- | --- |
| CH01-N01 | Không kết nối được host/cổng → trình duyệt báo lỗi ngoài repo; sửa địa chỉ hoặc khởi động môi trường rồi lặp CH01.01. |
| CH01-N02 | Nếu gõ vào công cụ tìm kiếm thay vì thanh địa chỉ → trang tìm kiếm do trình duyệt quyết định, chưa vào mã Syntaqma. |
| CH01-N03 | Host trả HTML nhưng pathname không tồn tại → CH03. |

<a id="ch02"></a>

### CH02 — Điều hướng bằng liên kết, URL trực tiếp và lịch sử trình duyệt

Ai dùng: Mọi người. Điều kiện: Trang đã tải.

| Bước ổn định | Thao tác/kết quả | Tệp/hàm và dòng trước chú thích |
| --- | --- | --- |
| CH02.01 | Bấm Link/anchor hoặc nhập URL trực tiếp; Back/Forward của trình duyệt thay đổi lịch sử. | [apps/web/src/App.tsx](sources/CP03-01.md#cp03-f153) · `createAppRouter`:29–130 |
| CH02.02 | React Router chọn trang/layout và đọc param/query; liên kết fragment cuộn tới phần trong cùng tài liệu. | [apps/web/src/App.tsx](sources/CP03-01.md#cp03-f153) · `createAppRouter`:29–130<br>[apps/web/src/features/home/components/ExplorePrompt.tsx](sources/CP03-02.md#cp03-f199):1–23 |
| CH02.03 | Nếu trang đang có thay đổi, blocker của từng workspace có thể chặn; hoàn tất hộp thoại rời trang của BV/PH/ND/PC trước khi tiếp tục. | [apps/web/src/features/writing/WritingWorkspace.tsx](sources/CP03-04.md#cp03-f261):1–312<br>[apps/web/src/features/learning/LessonPage.tsx](sources/CP03-04.md#cp03-f219):1–580<br>[apps/web/src/features/assignments/AssignmentDetail.tsx](sources/CP03-04.md#cp03-f180):1–402 |

| Nhánh | Kết quả |
| --- | --- |
| CH02-N01 | URL trực tiếp hoặc reload → lặp CH01 rồi kiểm tra quyền CH08. |
| CH02-N02 | Không khẳng định server triển khai đã cấu hình trả HTML cho mọi URL; CP02 chỉ đọc router/Vite, cần kiểm tra khi triển khai. |

<a id="ch03"></a>

### CH03 — Gặp địa chỉ trang không tồn tại

Ai dùng: Mọi người. Điều kiện: HTML/React đã tải.

| Bước ổn định | Thao tác/kết quả | Tệp/hàm và dòng trước chú thích |
| --- | --- | --- |
| CH03.01 | Nhập hoặc chuyển tới pathname không khớp các Route. | [apps/web/src/App.tsx](sources/CP03-01.md#cp03-f153) · `createAppRouter`:29–130 |
| CH03.02 | Route * hiển thị Không tìm thấy trang; bấm Về trang chủ để về /. | [apps/web/src/App.tsx](sources/CP03-01.md#cp03-f153) · `createAppRouter`:29–130<br>[apps/web/src/shared/pages/NoticePage.tsx](sources/CP03-02.md#cp03-f281):1–29 |

| Nhánh | Kết quả |
| --- | --- |
| CH03-N01 | Lỗi host/mạng trước khi React tải → CH01-N01, không phải fallback này. |

<a id="ch04"></a>

### CH04 — Mở/đóng StartOrb và chọn cách bắt đầu

Ai dùng: Khách hoặc người đã đăng nhập. Điều kiện: Ở trang /.

| Bước ổn định | Thao tác/kết quả | Tệp/hàm và dòng trước chú thích |
| --- | --- | --- |
| CH04.01 | Bấm Bắt đầu để mở/đóng menu; Escape đóng và trả focus về orb. | [apps/web/src/features/home/pages/HomePage.tsx](sources/CP03-01.md#cp03-f210):1–37<br>[apps/web/src/features/home/components/HomeHero.tsx](sources/CP03-01.md#cp03-f205):1–48<br>[apps/web/src/features/home/components/StartOrb.tsx](sources/CP03-01.md#cp03-f209):1–32 |
| CH04.02 | Khách chọn Người mới → /survey hoặc Đã có tài khoản → /login; tài khoản đã đăng nhập có liên kết /account. | [apps/web/src/features/home/components/StartMenu.tsx](sources/CP03-02.md#cp03-f207):1–45 |

| Nhánh | Kết quả |
| --- | --- |
| CH04-N01 | Menu đóng có inert/aria-hidden → các mục không nhận tương tác. |

<a id="ch05"></a>

### CH05 — Khám phá trang chủ và tải lời giới thiệu nền

Ai dùng: Mọi người. Điều kiện: Ở /.

| Bước ổn định | Thao tác/kết quả | Tệp/hàm và dòng trước chú thích |
| --- | --- | --- |
| CH05.01 | Bấm Khám phá để cuộn tới vùng giới thiệu; biểu trưng dẫn về /. | [apps/web/src/features/home/components/ExplorePrompt.tsx](sources/CP03-02.md#cp03-f199):1–23<br>[apps/web/src/features/home/components/BrandMark.tsx](sources/CP03-02.md#cp03-f197):1–13<br>[apps/web/src/features/home/components/HomeExploration.tsx](sources/CP03-04.md#cp03-f203):1–70 |
| CH05.02 | Khi HomePage mount, fetch /api/introduction; dữ liệu hiện chỉ ghi console, không điền nội dung giới thiệu trên màn hình. | [apps/web/src/features/home/pages/HomePage.tsx](sources/CP03-01.md#cp03-f210):1–37<br>[apps/api/src/app.controller.ts](sources/CP03-02.md#cp03-f070):1–19<br>[apps/api/src/app.service.ts](sources/CP03-02.md#cp03-f072):1–8 |

| Nhánh | Kết quả |
| --- | --- |
| CH05-N01 | Fetch lỗi → console.error; trang chủ vẫn được vẽ, không có nút thử lại riêng cho lời giới thiệu. |

<a id="ch06"></a>

### CH06 — Kiểm tra phiên khi khởi động và bỏ phản hồi cũ

Ai dùng: Mọi người. Điều kiện: AccountProvider mount.

| Bước ổn định | Thao tác/kết quả | Tệp/hàm và dòng trước chú thích |
| --- | --- | --- |
| CH06.01 | Provider gửi GET session, giữ loading và trạng thái anonymous ban đầu. | [apps/web/src/features/account/AccountProvider.tsx](sources/CP03-01.md#cp03-f159) · `AccountProvider`:7–58<br>[apps/web/src/features/account/api.ts](sources/CP03-01.md#cp03-f165):1–52 |
| CH06.02 | API đọc cookie, hash token và nạp tài khoản/vai trò/quyền còn hiệu lực. | [apps/api/src/auth/auth.controller.ts](sources/CP03-02.md#cp03-f082) · `AuthController.session`:67–71<br>[apps/api/src/auth/session.service.ts](sources/CP03-02.md#cp03-f096) · `SessionService.get`:128–147<br>[apps/api/src/auth/session.service.ts](sources/CP03-02.md#cp03-f096) · `SessionService.loadUser`:44–97 |
| CH06.03 | Chỉ nhận kết quả còn cùng generation/mount; đăng nhập/đăng xuất mới không bị response cũ ghi đè. | [apps/web/src/features/account/AccountProvider.tsx](sources/CP03-01.md#cp03-f159) · `AccountProvider`:7–58 |

| Nhánh | Kết quả |
| --- | --- |
| CH06-N01 | Không có/phiên hết hạn, tài khoản không hợp lệ → anonymous; trang có gate chuyển TK08. |
| CH06-N02 | Không gọi được máy chủ → error để người dùng thử CH07; không tự xem là đăng xuất thành công. |

<a id="ch07"></a>

### CH07 — Kiểm tra lại tài khoản/quyền và thử lại phiên

Ai dùng: Người đang dùng web. Điều kiện: Có nút Thử lại/Kiểm tra lại tài khoản/quyền.

| Bước ổn định | Thao tác/kết quả | Tệp/hàm và dòng trước chú thích |
| --- | --- | --- |
| CH07.01 | Bấm nút kiểm tra tại hồ sơ, gate hoặc sidebar. | [apps/web/src/features/account/AccountPage.tsx](sources/CP03-05.md#cp03-f158):1–110<br>[apps/web/src/features/learning/LearningLayout.tsx](sources/CP03-01.md#cp03-f217):1–109<br>[apps/web/src/features/staff/StaffPage.tsx](sources/CP03-01.md#cp03-f245):1–122<br>[apps/web/src/features/staff/StaffLayout.tsx](sources/CP03-01.md#cp03-f244):1–260 |
| CH07.02 | refresh tăng generation, nạp lại session và cập nhật quyền; form đang mở có xử lý lỗi riêng. | [apps/web/src/features/account/AccountProvider.tsx](sources/CP03-01.md#cp03-f159) · `AccountProvider`:7–58<br>[apps/api/src/auth/session.service.ts](sources/CP03-02.md#cp03-f096) · `SessionService.get`:128–147 |

| Nhánh | Kết quả |
| --- | --- |
| CH07-N01 | Lỗi kết nối → giữ lỗi và cho thử lại CH07.01. |
| CH07-N02 | Quyền bị thu hồi → gate/API từ chối thao tác sau đó; không suy quyền cũ trên giao diện thành quyền hiện hành. |

<a id="ch08"></a>

### CH08 — Đi qua cửa đăng nhập/quyền trang và kiểm tra API

Ai dùng: Khách, người học, nhân sự. Điều kiện: Mở vùng học hoặc studio.

| Bước ổn định | Thao tác/kết quả | Tệp/hàm và dòng trước chú thích |
| --- | --- | --- |
| CH08.01 | LearningGate/StaffGate chờ phiên; chưa đăng nhập chuyển /login và mang returnTo. | [apps/web/src/features/learning/LearningLayout.tsx](sources/CP03-01.md#cp03-f217):1–109<br>[apps/web/src/features/staff/StaffPage.tsx](sources/CP03-01.md#cp03-f245):1–122 |
| CH08.02 | Giao diện chỉ mở vùng được phép; vùng giáo viên chấp nhận một trong quyền soạn/chấm, các nút con kiểm tra tiếp. | [apps/web/src/features/staff/areas.ts](sources/CP03-01.md#cp03-f248):1–44<br>[apps/web/src/features/staff/TeacherArea.tsx](sources/CP03-05.md#cp03-f247):1–38 |
| CH08.03 | API kiểm tra SessionAuthGuard, PermissionGuard; request ghi còn qua AuthRequestGuard. Service tiếp tục kiểm tra sở hữu/phân công/phiên bản. | [apps/api/src/auth/access.guard.ts](sources/CP03-02.md#cp03-f079):1–58<br>[apps/api/src/auth/request.guard.ts](sources/CP03-02.md#cp03-f093):1–45<br>[apps/api/src/assignments/job-flow.ts](sources/CP03-05.md#cp03-f078):1–141 |

| Nhánh | Kết quả |
| --- | --- |
| CH08-N01 | 401 → chưa có phiên hợp lệ; đăng nhập TK08. |
| CH08-N02 | 403 → thiếu quyền/không được phân công; dừng thao tác, kiểm tra CH07 hoặc PC05. |
| CH08-N03 | Giao diện báo chưa có quyền không thay thế kiểm tra quyền trên API. |

<a id="ch09"></a>

### CH09 — Chuyển Study/Practice bằng pill hoặc sidebar

Ai dùng: Tài khoản có HOC_KHOA_HOC. Điều kiện: Đã đăng nhập.

| Bước ổn định | Thao tác/kết quả | Tệp/hàm và dòng trước chú thích |
| --- | --- | --- |
| CH09.01 | Bấm Study hoặc Practice theo thứ tự cố định; pill đang ở đúng trang danh mục sẽ ngăn điều hướng lặp. | [apps/web/src/features/account/WorkspaceHeader.tsx](sources/CP03-01.md#cp03-f164):1–205<br>[apps/web/src/features/staff/StaffLayout.tsx](sources/CP03-01.md#cp03-f244):1–260 |
| CH09.02 | Router mở không gian tương ứng, CatalogPage dùng space riêng và màu Unit riêng. | [apps/web/src/App.tsx](sources/CP03-01.md#cp03-f153) · `createAppRouter`:29–130<br>[apps/web/src/features/learning/learning-space.ts](sources/CP03-05.md#cp03-f226):1–14<br>[apps/web/src/features/learning/CatalogPage.tsx](sources/CP03-05.md#cp03-f212):1–194 |

| Nhánh | Kết quả |
| --- | --- |
| CH09-N01 | Đang viết/học có thay đổi → hộp thoại rời trang của luồng hiện tại. |
| CH09-N02 | Không có HOC_KHOA_HOC → không có tab học; API vẫn kiểm tra quyền. |

<a id="ch10"></a>

### CH10 — Mở avatar, xem hồ sơ nhanh và đóng popup

Ai dùng: Người đăng nhập. Điều kiện: Có avatar ở header/sidebar.

| Bước ổn định | Thao tác/kết quả | Tệp/hàm và dòng trước chú thích |
| --- | --- | --- |
| CH10.01 | Bấm avatar để xem email/khảo sát và các liên kết hồ sơ, bài viết, vùng vai trò hoặc đăng xuất. | [apps/web/src/features/account/WorkspaceHeader.tsx](sources/CP03-01.md#cp03-f164) · `ProfileMenu`:96–205 |
| CH10.02 | Bấm lại, click ngoài, chuyển focus ra ngoài hoặc Escape để đóng; Escape có xử lý trả focus và tôn trọng dialog con. | [apps/web/src/features/account/WorkspaceHeader.tsx](sources/CP03-01.md#cp03-f164) · `ProfileMenu`:96–205 |

| Nhánh | Kết quả |
| --- | --- |
| CH10-N01 | Đổi location key → popup mới đóng; các dialog có cơ chế focus riêng CH14. |

<a id="ch11"></a>

### CH11 — Chọn không gian làm việc/đổi vai trò hiển thị

Ai dùng: Nhân sự đủ quyền. Điều kiện: Có ít nhất một staff area.

| Bước ổn định | Thao tác/kết quả | Tệp/hàm và dòng trước chú thích |
| --- | --- | --- |
| CH11.01 | Mở /studio hoặc liên kết vai trò trong hồ sơ; chọn vùng ở thẻ hoặc Select sidebar. | [apps/web/src/features/staff/StaffPage.tsx](sources/CP03-01.md#cp03-f245):1–122<br>[apps/web/src/features/staff/areas.ts](sources/CP03-01.md#cp03-f248):1–44<br>[apps/web/src/features/staff/StaffLayout.tsx](sources/CP03-01.md#cp03-f244):1–260 |
| CH11.02 | Đi tới /studio/teacher, /editor hoặc /admin; tải lazy module phù hợp, gate kiểm tra quyền. | [apps/web/src/features/staff/StaffPage.tsx](sources/CP03-01.md#cp03-f245):1–122<br>[apps/web/src/features/staff/TeacherArea.tsx](sources/CP03-05.md#cp03-f247):1–38<br>[apps/web/src/features/staff/EditorArea.tsx](sources/CP03-05.md#cp03-f239):1–23<br>[apps/web/src/features/assignments/AdministrationHub.tsx](sources/CP03-05.md#cp03-f178):1–12 |

| Nhánh | Kết quả |
| --- | --- |
| CH11-N01 | Không có vùng nào hợp lệ → báo chưa được cấp quyền CH08. |
| CH11-N02 | Đổi vùng hiển thị không thay đổi phân công vai trò trong CSDL. |

<a id="ch12"></a>

### CH12 — Điều hướng sidebar và giữ/xóa bộ lọc phù hợp

Ai dùng: Giáo viên/Biên tập viên/Quản trị viên. Điều kiện: Trong staff area.

| Bước ổn định | Thao tác/kết quả | Tệp/hàm và dòng trước chú thích |
| --- | --- | --- |
| CH12.01 | Bấm mục Công việc/Báo cáo/Lịch sử trong sidebar; danh mục tùy quyền và area. | [apps/web/src/features/staff/navigation.ts](sources/CP03-01.md#cp03-f250):1–127<br>[apps/web/src/features/staff/StaffLayout.tsx](sources/CP03-01.md#cp03-f244):1–260 |
| CH12.02 | staffDestination dựng query, chỉ giữ month/space khi đổi báo cáo hoặc status/space/q khi đổi hàng chờ; bỏ trang/mục đang chọn không còn phù hợp. | [apps/web/src/features/staff/navigation.ts](sources/CP03-01.md#cp03-f250):1–127 |
| CH12.03 | TeacherArea/EditorArea/AdministrationHub hoặc ReportsWorkspace hiển thị vùng theo query; heading nhận focus. | [apps/web/src/features/staff/StaffPage.tsx](sources/CP03-01.md#cp03-f245):1–122<br>[apps/web/src/features/staff/StaffLayout.tsx](sources/CP03-01.md#cp03-f244):1–260 |

| Nhánh | Kết quả |
| --- | --- |
| CH12-N01 | Query thiếu/sai có giá trị mặc định; không phải mọi giá trị query lạ đều là route 404. |
| CH12-N02 | Form dirty → xử lý hộp thoại của vùng đang rời trước. |

<a id="ch13"></a>

### CH13 — Menu công việc trên màn hình nhỏ và liên kết bỏ qua

Ai dùng: Nhân sự. Điều kiện: Trong StaffLayout.

| Bước ổn định | Thao tác/kết quả | Tệp/hàm và dòng trước chú thích |
| --- | --- | --- |
| CH13.01 | Bấm Menu công việc để mở sidebar, khóa cuộn nền, focus nút đóng; Tab/Shift+Tab được giữ trong panel. | [apps/web/src/features/staff/StaffLayout.tsx](sources/CP03-01.md#cp03-f244):1–260 |
| CH13.02 | Đóng bằng ×, backdrop, Escape hoặc chọn liên kết; thay breakpoint đóng menu; trả focus khi cleanup. Link Đến nội dung công việc đi tới #staff-content. | [apps/web/src/features/staff/StaffLayout.tsx](sources/CP03-01.md#cp03-f244):1–260 |

| Nhánh | Kết quả |
| --- | --- |
| CH13-N01 | Popup hồ sơ hoặc dialog con có Escape riêng; sidebar nhường xử lý. |

<a id="ch14"></a>

### CH14 — Dùng hộp thoại bằng chuột/bàn phím

Ai dùng: Người đang mở dialog. Điều kiện: Dialog xác nhận/rời trang đang hiện.

| Bước ổn định | Thao tác/kết quả | Tệp/hàm và dòng trước chú thích |
| --- | --- | --- |
| CH14.01 | Dialog khóa cuộn nền, đưa focus vào điều khiển đầu; Tab/Shift+Tab vòng trong hộp thoại. | [apps/web/src/features/writing/WritingDialog.tsx](sources/CP03-02.md#cp03-f259):1–61 |
| CH14.02 | Escape gọi onClose do trang cha cung cấp; Hủy/Ở lại và Xác nhận thực hiện luồng nghiệp vụ tương ứng; unmount trả focus và trạng thái cuộn. | [apps/web/src/features/writing/WritingDialog.tsx](sources/CP03-02.md#cp03-f259):1–61 |

| Nhánh | Kết quả |
| --- | --- |
| CH14-N01 | Nếu trang cha khóa đóng lúc busy thì onClose có điều kiện; không mặc định mọi dialog cho đóng khi gửi. |

<a id="ch15"></a>

### CH15 — Gửi yêu cầu, nhận lỗi, chờ thao tác và bỏ response cũ

Ai dùng: Các trang có API. Điều kiện: Có thao tác tải/lưu.

| Bước ổn định | Thao tác/kết quả | Tệp/hàm và dòng trước chú thích |
| --- | --- | --- |
| CH15.01 | request chọn GET nếu không có body, POST nếu có; gửi cookie, header JSON và X-Syntaqma-Request khi ghi. | [apps/web/src/shared/api/request.ts](sources/CP03-01.md#cp03-f268):1–70 |
| CH15.02 | Đọc JSON/204; lỗi mạng, HTTP và fieldErrors/code/retryAfter được chuyển thành ApiError để màn hình hiển thị. | [apps/web/src/shared/api/request.ts](sources/CP03-01.md#cp03-f268):1–70 |
| CH15.03 | Các effect có cờ active/cancelled/generation; timer/listener được dọn khi unmount. Busy/refs ngăn gửi chồng tùy workspace. | [apps/web/src/features/account/AccountProvider.tsx](sources/CP03-01.md#cp03-f159):1–58<br>[apps/web/src/features/learning/LessonPage.tsx](sources/CP03-04.md#cp03-f219):1–580<br>[apps/web/src/features/feedback/AiFeedbackPanel.tsx](sources/CP03-05.md#cp03-f190):1–475 |

| Nhánh | Kết quả |
| --- | --- |
| CH15-N01 | POST khác origin/thiếu header → 403; vượt giới hạn request → 429 ở AuthRequestGuard. |
| CH15-N02 | Lỗi trả về không chứng minh transaction chưa commit; nháp/lần gửi có luồng đối chiếu riêng. |
| CH15-N03 | Không có retry ghi tự động toàn cục; mỗi màn hình xử lý theo mã thực tế. |

<a id="ch16"></a>

### CH16 — Điều khiển dùng chung, focus và chuyển động

Ai dùng: Mọi người. Điều kiện: Thành phần giao diện được dựng.

| Bước ổn định | Thao tác/kết quả | Tệp/hàm và dòng trước chú thích |
| --- | --- | --- |
| CH16.01 | Button/Input/Select/Textarea chuyển props/ref vào điều khiển native; form submit, Enter và ràng buộc HTML theo trang sử dụng. | [apps/web/src/shared/components/Button.tsx](sources/CP03-02.md#cp03-f270):1–31<br>[apps/web/src/shared/components/FormControls.tsx](sources/CP03-02.md#cp03-f272):1–22 |
| CH16.02 | Hover/focus/disabled/loading và orb do CSS/component định nghĩa; chuyển bài có hook fade và tôn trọng reduced motion tại chỗ có mã. | [apps/web/src/shared/components/OrbRings.tsx](sources/CP03-02.md#cp03-f276):1–15<br>[apps/web/src/features/learning/useLessonTransition.ts](sources/CP03-05.md#cp03-f227):1–30<br>[apps/web/src/styles/global.css](sources/CP03-05.md#cp03-f282):1–63 |

| Nhánh | Kết quả |
| --- | --- |
| CH16-N01 | Đây là thành phần tái sử dụng, không phải một endpoint hay tính năng độc lập. |
| CH16-N02 | Không suy mọi animation đều có cùng cơ chế; xem CSS nguồn của màn hình. |

<a id="ch17"></a>

### CH17 — Nhập/sửa văn bản, cuộn và thao tác native của trình duyệt

Ai dùng: Mọi người. Điều kiện: Có trang/ô nhập được phép tương tác.

| Bước ổn định | Thao tác/kết quả | Tệp/hàm và dòng trước chú thích |
| --- | --- | --- |
| CH17.01 | Bấm/chạm hoặc Tab tới điều khiển; nhập bằng bàn phím/IME, chọn, sao chép/dán, xóa văn bản trong ô được sửa. Phần thao tác nền này do trình duyệt/hệ điều hành cung cấp. | [apps/web/src/shared/components/FormControls.tsx](sources/CP03-02.md#cp03-f272):1–22<br>[apps/web/src/features/learning/ActivityAnswer.tsx](sources/CP03-05.md#cp03-f211):1–96<br>[apps/web/src/features/writing/WritingWorkspace.tsx](sources/CP03-04.md#cp03-f261):1–312 |
| CH17.02 | onChange/onSelect của màn hình chuyển dữ liệu tới luồng cụ thể; Enter submit form có form handler, không mặc định Enter trong textarea là nộp bài. | [apps/web/src/features/account/AuthPage.tsx](sources/CP03-06.md#cp03-f160):1–225<br>[apps/web/src/features/feedback/TeacherWorkspace.tsx](sources/CP03-06.md#cp03-f194):1–724<br>[apps/web/src/features/assignments/AssignmentWorkspace.tsx](sources/CP03-06.md#cp03-f181):1–232 |
| CH17.03 | Cuộn dọc/trượt ngang khóa học, mở details bằng summary, Back/Forward/reload/đóng tab dùng cơ chế trình duyệt kết hợp CH02 và blocker/beforeunload của từng vùng. | [apps/web/src/features/learning/CatalogPage.tsx](sources/CP03-05.md#cp03-f212):1–194<br>[apps/web/src/features/writing/WritingDialog.tsx](sources/CP03-02.md#cp03-f259):1–61<br>[apps/web/src/features/learning/LessonPage.tsx](sources/CP03-04.md#cp03-f219):1–580<br>[apps/web/src/features/writing/WritingWorkspace.tsx](sources/CP03-04.md#cp03-f261):1–312 |

| Nhánh | Kết quả |
| --- | --- |
| CH17-N01 | disabled/readOnly/inert/busy giới hạn thao tác theo trang; copy từ nội dung đọc không tự ghi SQL. |
| CH17-N02 | Hộp thoại xác nhận reload/đóng tab và clipboard native không có tệp ứng dụng triển khai toàn bộ; không gán chúng cho backend. |


## Phần mã nguồn đầy đủ thuộc báo cáo CP03

| Phần | Các tệp nguyên vẹn |
| --- | --- |
| [CP03-01.md](sources/CP03-01.md) | `apps/web/index.html`<br>`apps/web/vite.config.ts`<br>`apps/web/src/main.tsx`<br>`apps/web/src/App.tsx`<br>`apps/web/src/features/account/AccountContext.ts`<br>`apps/web/src/features/account/AccountProvider.tsx`<br>`apps/web/src/features/account/api.ts`<br>`apps/web/src/shared/api/request.ts`<br>`apps/web/src/features/account/WorkspaceHeader.tsx`<br>`apps/web/src/features/staff/areas.ts`<br>`apps/web/src/features/staff/navigation.ts`<br>`apps/web/src/features/staff/StaffPage.tsx`<br>`apps/web/src/features/staff/StaffLayout.tsx`<br>`apps/web/src/features/learning/LearningLayout.tsx`<br>`apps/web/src/features/account/sign-in-destination.ts`<br>`apps/web/src/features/home/pages/HomePage.tsx`<br>`apps/web/src/features/home/components/HomeHero.tsx`<br>`apps/web/src/features/home/components/StartOrb.tsx` |
| [CP03-02.md](sources/CP03-02.md) | `apps/web/src/features/home/components/StartMenu.tsx`<br>`apps/web/src/features/home/components/ExplorePrompt.tsx`<br>`apps/web/src/features/home/components/BrandMark.tsx`<br>`apps/web/src/shared/pages/NoticePage.tsx`<br>`apps/web/src/shared/components/Button.tsx`<br>`apps/web/src/shared/components/FormControls.tsx`<br>`apps/web/src/shared/components/OrbRings.tsx`<br>`apps/web/src/features/writing/WritingDialog.tsx`<br>`apps/api/src/main.ts`<br>`apps/api/src/app.module.ts`<br>`apps/api/src/app.controller.ts`<br>`apps/api/src/app.service.ts`<br>`apps/api/src/auth/auth.controller.ts`<br>`apps/api/src/auth/session.service.ts`<br>`apps/api/src/auth/session-cookie.ts`<br>`apps/api/src/auth/auth.config.ts`<br>`apps/api/src/auth/access.guard.ts`<br>`apps/api/src/auth/request.guard.ts`<br>`apps/api/src/database/database.service.ts`<br>`apps/web/src/features/staff/StaffLayout.module.css`<br>`apps/web/src/features/account/WorkspaceHeader.module.css` |
| [CP03-03.md](sources/CP03-03.md) | `apps/web/src/shared/components/Button.module.css`<br>`apps/web/src/shared/components/FormControls.module.css`<br>`apps/web/src/shared/components/OrbRings.module.css`<br>`apps/web/src/features/home/components/HomeHero.module.css`<br>`apps/web/src/features/home/components/StartOrb.module.css`<br>`apps/web/src/features/home/components/StartMenu.module.css`<br>`apps/web/src/App.test.tsx`<br>`apps/web/src/features/account/Account.test.tsx`<br>`apps/web/src/features/staff/Staff.test.tsx`<br>`apps/web/src/features/staff/StaffLayout.test.tsx`<br>`apps/web/src/features/staff/navigation.test.ts`<br>`apps/web/src/features/writing/WritingDialog.test.tsx`<br>`apps/web/src/shared/components/UiFoundation.test.tsx`<br>`apps/api/src/app.controller.spec.ts`<br>`apps/api/src/auth/session-cookie.spec.ts` |
| [CP03-04.md](sources/CP03-04.md) | `apps/web/src/features/writing/WritingWorkspace.tsx`<br>`apps/web/src/features/learning/LessonPage.tsx`<br>`apps/web/src/features/assignments/AssignmentDetail.tsx`<br>`apps/web/src/features/home/components/HomeExploration.tsx` |
| [CP03-05.md](sources/CP03-05.md) | `apps/web/src/features/account/AccountPage.tsx`<br>`apps/web/src/features/staff/TeacherArea.tsx`<br>`apps/api/src/assignments/job-flow.ts`<br>`apps/web/src/features/learning/learning-space.ts`<br>`apps/web/src/features/learning/CatalogPage.tsx`<br>`apps/web/src/features/staff/EditorArea.tsx`<br>`apps/web/src/features/assignments/AdministrationHub.tsx`<br>`apps/web/src/features/feedback/AiFeedbackPanel.tsx`<br>`apps/web/src/features/learning/useLessonTransition.ts`<br>`apps/web/src/styles/global.css`<br>`apps/web/src/features/learning/ActivityAnswer.tsx` |
| [CP03-06.md](sources/CP03-06.md) | `apps/web/src/features/account/AuthPage.tsx`<br>`apps/web/src/features/feedback/TeacherWorkspace.tsx`<br>`apps/web/src/features/assignments/AssignmentWorkspace.tsx`<br>`package.json`<br>`apps/web/package.json`<br>`apps/api/package.json`<br>`apps/api/tsconfig.json`<br>`apps/web/tsconfig.app.json`<br>`apps/api/nest-cli.json` |
| [CP03-07.md](sources/CP03-07.md) | `apps/api/database/migrations/001_initial.sql`<br>`apps/api/database/migrations/010_staff_learning_access.sql`<br>`apps/api/src/ai-feedback/ai-feedback.module.ts`<br>`apps/api/src/reports/reports.module.ts`<br>`apps/api/src/assignments/assignment.module.ts`<br>`apps/api/src/database/database.module.ts`<br>`apps/api/src/auth/auth.module.ts`<br>`apps/api/src/learning/learning.module.ts`<br>`apps/api/src/administration/administration.module.ts`<br>`apps/api/src/writing/writing.module.ts`<br>`apps/api/src/feedback/feedback.module.ts`<br>`apps/api/src/authoring/authoring.module.ts`<br>`apps/api/src/writing-authoring/writing-authoring.module.ts`<br>`apps/api/src/assignments/assignment.controller.ts`<br>`apps/api/src/assignments/assignment.service.ts`<br>`apps/api/src/learning/learning.contracts.ts` |
| [CP03-08.md](sources/CP03-08.md) | `apps/api/src/assignments/assignment.validation.ts`<br>`apps/api/src/auth/auth.contracts.ts`<br>`apps/api/src/auth/auth.service.ts`<br>`apps/api/src/auth/email-verification.service.ts`<br>`apps/api/src/auth/auth.validation.ts`<br>`apps/api/src/auth/password-hasher.service.ts`<br>`apps/api/src/auth/mail.service.ts`<br>`apps/api/src/auth/legacy-scrypt.ts`<br>`apps/api/src/authoring/authoring.service.ts`<br>`apps/api/src/authoring/authoring.controller.ts` |
| [CP03-09.md](sources/CP03-09.md) | `apps/api/src/authoring/authoring.validation.ts`<br>`apps/api/src/authoring/publication.ts`<br>`apps/api/src/feedback/feedback.controller.ts`<br>`apps/api/src/feedback/feedback.service.ts`<br>`apps/api/src/feedback/feedback.validation.ts`<br>`apps/api/src/ai-feedback/ai-contract.ts`<br>`apps/api/src/learning/catalog.service.ts` |
| [CP03-10.md](sources/CP03-10.md) | `apps/api/src/learning/progress.service.ts`<br>`apps/api/src/learning/learning.controller.ts`<br>`apps/api/src/learning/learning-activity.ts`<br>`apps/api/src/learning/learning-space.ts`<br>`apps/api/src/learning/grading.ts`<br>`apps/api/src/learning/lesson-flow.ts`<br>`apps/api/src/reports/reports.controller.ts`<br>`apps/api/src/reports/reports.service.ts`<br>`apps/api/src/reports/reports.queries.ts`<br>`apps/api/src/reports/reports.validation.ts` |
| [CP03-11.md](sources/CP03-11.md) | `apps/api/src/writing-authoring/writing-authoring.service.ts`<br>`apps/api/src/writing-authoring/writing-authoring.controller.ts`<br>`apps/api/src/writing-authoring/contracts.ts`<br>`apps/api/src/writing-authoring/task-content.ts`<br>`apps/api/src/writing-authoring/task-publication.ts`<br>`apps/api/src/writing/writing.controller.ts`<br>`apps/api/src/writing/writing.service.ts`<br>`apps/api/src/writing/writing.validation.ts`<br>`apps/web/src/features/writing/WritingHub.tsx` |
| [CP03-12.md](sources/CP03-12.md) | `apps/web/src/features/onboarding/pages/SurveyPage.tsx`<br>`apps/web/src/features/account/VerificationPage.tsx`<br>`apps/web/src/features/learning/PracticeEntryPage.tsx`<br>`apps/web/src/features/learning/WritingTaskPage.tsx`<br>`apps/web/src/features/learning/api.ts`<br>`apps/web/src/features/onboarding/model/survey.ts`<br>`apps/web/src/features/onboarding/storage/onboardingDraftStore.ts`<br>`apps/web/src/features/account/AccountLayout.tsx`<br>`apps/web/src/features/account/Account.module.css`<br>`apps/web/src/features/account/SurveyDetails.tsx`<br>`apps/web/src/features/onboarding/model/survey-options.ts`<br>`apps/web/src/features/administration/AdministrationWorkspace.tsx`<br>`apps/web/src/features/staff/StaffWork.module.css`<br>`apps/web/src/features/assignments/api.ts` |
| [CP03-13.md](sources/CP03-13.md) | `apps/web/src/features/administration/Administration.module.css`<br>`apps/web/src/shared/draft-backup.ts`<br>`apps/web/src/features/feedback/api.ts`<br>`apps/web/src/features/feedback/AiFeedbackPanel.module.css`<br>`apps/web/src/features/feedback/PublishedFeedback.tsx`<br>`apps/web/src/features/feedback/Teacher.module.css`<br>`apps/web/src/features/home/components/BrandMark.module.css`<br>`apps/web/src/features/home/components/ExplorePrompt.module.css`<br>`apps/web/src/features/home/components/ExploreSection.tsx`<br>`apps/web/src/features/home/components/HomeExploration.module.css` |
| [CP03-14.md](sources/CP03-14.md) | `apps/web/src/features/learning/Lesson.module.css`<br>`apps/web/src/features/learning/LessonTrail.tsx`<br>`apps/web/src/features/learning/Learning.module.css`<br>`apps/web/src/features/learning/CourseCatalog.module.css` |
| [CP03-15.md](sources/CP03-15.md) | `apps/web/src/features/learning/LessonTrail.module.css`<br>`apps/web/src/features/writing/api.ts`<br>`apps/web/src/features/onboarding/pages/SurveyPage.module.css` |
| [CP03-16.md](sources/CP03-16.md) | `apps/web/src/features/authoring/AuthoringWorkspace.tsx` |
| [CP03-17.md](sources/CP03-17.md) | `apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx`<br>`apps/web/src/features/authoring/api.ts`<br>`apps/web/src/features/administration/api.ts`<br>`apps/web/src/features/staff/Staff.module.css` |
| [CP03-18.md](sources/CP03-18.md) | `apps/web/src/features/reports/ReportsWorkspace.tsx`<br>`apps/web/src/shared/components/PublicationTarget.tsx`<br>`apps/web/src/features/writing-authoring/api.ts`<br>`apps/web/src/features/writing-authoring/TaskForm.tsx`<br>`apps/web/src/features/authoring/Authoring.module.css`<br>`apps/web/src/features/writing/Writing.module.css`<br>`apps/web/src/features/writing/writing-status.ts` |
| [CP03-19.md](sources/CP03-19.md) | `apps/web/src/features/writing/useWritingDraft.ts`<br>`apps/web/src/features/writing/WritingBrief.tsx`<br>`apps/web/src/features/writing/draft-storage.ts`<br>`apps/web/src/shared/components/MetricCard.tsx`<br>`apps/web/src/shared/pages/NoticePage.module.css`<br>`apps/web/public/favicon.svg`<br>`apps/api/src/administration/administration.controller.ts`<br>`apps/api/src/administration/administration.service.ts`<br>`apps/api/src/administration/administration.validation.ts`<br>`apps/api/src/ai-feedback/ai-prompt.ts`<br>`apps/api/src/ai-feedback/ai-feedback.controller.ts`<br>`apps/api/src/ai-feedback/ai-feedback.service.ts`<br>`apps/api/src/ai-feedback/groq-feedback.provider.ts` |
| [CP03-20.md](sources/CP03-20.md) | `apps/web/src/features/administration/AccountSearch.tsx`<br>`apps/web/src/features/administration/AccountAccess.tsx`<br>`apps/web/src/features/administration/RoleCatalog.tsx`<br>`apps/web/src/features/administration/RoleEvents.tsx`<br>`apps/web/src/features/administration/labels.ts`<br>`apps/web/src/features/authoring/ActivityEditor.tsx`<br>`apps/web/src/features/home/components/ExploreSection.module.css`<br>`apps/web/src/features/reports/api.ts`<br>`apps/web/src/features/reports/ReportSummary.tsx` |
| [CP03-21.md](sources/CP03-21.md) | `apps/web/src/features/reports/ReportTables.tsx`<br>`apps/web/src/features/reports/Reports.module.css`<br>`apps/web/src/shared/components/MetricCard.module.css`<br>`apps/web/src/features/administration/RoleAssignmentForm.tsx`<br>`apps/web/src/features/administration/RoleEndForm.tsx` |

Các tệp được nhúng theo dependency và ngữ cảnh cần đọc, không đồng nghĩa mọi tính năng trong các tệp đó thuộc phần chú thích CP03. CP04 sẽ đọc sâu tài khoản/khảo sát/thư; CP05 hoạt động/tiến độ; CP06–CP12 nghiệp vụ còn lại. Để chuyển sang chat khác, gửi trang luồng và phần mã được dẫn; các thư viện ngoài repo và .env riêng không nhúng.
