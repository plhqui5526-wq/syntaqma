# CP02 — TK · Khảo sát, tài khoản và email

Dự án `C:/Users/lenovo/syntaqma`; mốc CP02-S01 (2026-11-06T07:37:23.497Z). Báo cáo kiểm kê luồng, không thêm chú thích hoặc thay nghiệp vụ. Mã nguồn đầy đủ nằm trong các **phần mã thuộc cùng báo cáo** ở cuối; không dùng liên kết CP01 thay cho việc chụp mã CP02.

Bằng chứng chung: **Đã đọc mã/đối chiếu tĩnh**. Chưa thao tác giao diện/chạy lại test/gọi CSDL/SMTP/Groq trong CP02. “Luồng” là một mục đích/thao tác có kết quả riêng, không phải một trang; các biến thể giống nhau chia sẻ luồng và được liệt kê ở ma trận điều khiển. Điều kiện/quyền phải đọc theo mã hiện tại; vai trò hiển thị không thay cho quyền hoặc công việc được giao.

| Luồng | Mục tiêu | Vai trò/phạm vi |
| --- | --- | --- |
| [TK01](TK.md#tk01) | Trả lời khảo sát và khôi phục trong tab | Khách |
| [TK02](TK.md#tk02) | Đi tới/lùi các bước khảo sát và sang đăng ký | Khách |
| [TK03](TK.md#tk03) | Bỏ qua khảo sát | Khách |
| [TK04](TK.md#tk04) | Đăng ký tài khoản và giữ khảo sát | Khách |
| [TK05](TK.md#tk05) | Gửi thư xác minh sau khi tạo tài khoản | Hệ thống, người đăng ký |
| [TK06](TK.md#tk06) | Mở liên kết và xác minh email | Người có thư xác minh |
| [TK07](TK.md#tk07) | Yêu cầu gửi lại thư xác minh | Khách/tài khoản chưa xác minh |
| [TK08](TK.md#tk08) | Đăng nhập và chọn trang sau đăng nhập | Người có tài khoản |
| [TK09](TK.md#tk09) | Xem hồ sơ đầy đủ và vai trò | Người đăng nhập |
| [TK10](TK.md#tk10) | Đăng xuất hoặc hủy ý định đăng xuất | Người đăng nhập |

<a id="tk01"></a>

## TK01 — Trả lời khảo sát và khôi phục trong tab

**Ai dùng:** Khách. **Điều kiện:** Mở /survey.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| TK01.01 | Đọc nháp khảo sát trong sessionStorage, focus câu hỏi hiện tại. | [apps/web/src/features/onboarding/pages/SurveyPage.tsx](../sources/TK-01.md#cp02-f231):1–275<br>[apps/web/src/features/onboarding/storage/onboardingDraftStore.ts](../sources/TK-01.md#cp02-f232):1–42 |
| TK01.02 | Chọn mục tiêu, mức tự tin, thời gian và chủ đề; tối đa ba chủ đề, thay đổi được lưu trong tab. | [apps/web/src/features/onboarding/pages/SurveyPage.tsx](../sources/TK-01.md#cp02-f231) · `SurveyPage.commitDraft`:49–58<br>[apps/web/src/features/onboarding/pages/SurveyPage.tsx](../sources/TK-01.md#cp02-f231) · `SurveyPage.toggleTopic`:60–82 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| TK01-N01 | Storage từ chối → vẫn giữ state hiện tại và cho tiếp tục; cảnh báo không lưu. |
| TK01-N02 | Chọn chủ đề thứ tư → không thêm, yêu cầu bỏ một lựa chọn trước. |

**Dữ liệu/tác động:** sessionStorage khảo sát; chưa ghi SQL.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0020](../matrices/UI.md#ui0020), [UI0208](../matrices/UI.md#ui0208), [UI0246](../matrices/UI.md#ui0246), [UI0247](../matrices/UI.md#ui0247), [UI0248](../matrices/UI.md#ui0248), [UI0249](../matrices/UI.md#ui0249)

<a id="tk02"></a>

## TK02 — Đi tới/lùi các bước khảo sát và sang đăng ký

**Ai dùng:** Khách. **Điều kiện:** Trong khảo sát.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| TK02.01 | Bấm Quay lại/Câu tiếp theo; bước đầu Quay lại về trang chủ. | [apps/web/src/features/onboarding/pages/SurveyPage.tsx](../sources/TK-01.md#cp02-f231) · `SurveyPage.goBack`:84–94<br>[apps/web/src/features/onboarding/pages/SurveyPage.tsx](../sources/TK-01.md#cp02-f231) · `SurveyPage.goForward`:96–112 |
| TK02.02 | Ở câu cuối bấm Tiếp tục tạo tài khoản; lưu nháp rồi đi /register, đăng ký TK04 lấy câu trả lời. | [apps/web/src/features/onboarding/pages/SurveyPage.tsx](../sources/TK-01.md#cp02-f231) · `SurveyPage.goForward`:96–112<br>[apps/web/src/features/account/AuthPage.tsx](../sources/TK-01.md#cp02-f160) · `AuthPage.submit`:39–80 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| TK02-N01 | Chưa chọn một câu không tự chặn chuyển bước; không mô tả thành khảo sát bắt buộc. |

**Dữ liệu/tác động:** sessionStorage và URL; chưa API.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0250](../matrices/UI.md#ui0250), [UI0251](../matrices/UI.md#ui0251)

<a id="tk03"></a>

## TK03 — Bỏ qua khảo sát

**Ai dùng:** Khách. **Điều kiện:** Trong /survey.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| TK03.01 | Bấm Bỏ qua khảo sát; xóa bản nháp khảo sát. | [apps/web/src/features/onboarding/pages/SurveyPage.tsx](../sources/TK-01.md#cp02-f231) · `SurveyPage.skipSurvey`:114–117 |
| TK03.02 | Chuyển /register; đăng ký không kèm câu trả lời nếu không có dữ liệu. | [apps/web/src/features/onboarding/pages/SurveyPage.tsx](../sources/TK-01.md#cp02-f231) · `SurveyPage.skipSurvey`:114–117<br>[apps/web/src/features/account/AuthPage.tsx](../sources/TK-01.md#cp02-f160) · `AuthPage.submit`:39–80 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| TK03-N01 | Không tạo câu trả lời thay cho người dùng. |

**Dữ liệu/tác động:** sessionStorage; không SQL ở bước bỏ qua.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0252](../matrices/UI.md#ui0252)

<a id="tk04"></a>

## TK04 — Đăng ký tài khoản và giữ khảo sát

**Ai dùng:** Khách. **Điều kiện:** Ở /register; SMTP API được cấu hình.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| TK04.01 | Nhập tên/email/mật khẩu/xác nhận; bấm Tạo tài khoản hoặc submit form. Mật khẩu xác nhận sai được chặn tại UI. | [apps/web/src/features/account/AuthPage.tsx](../sources/TK-01.md#cp02-f160) · `AuthPage.submit`:39–80 |
| TK04.02 | accountApi.register gửi thông tin và khảo sát hợp lệ tới AuthController; validation kiểm tra đầu vào. | [apps/web/src/features/account/api.ts](../sources/TK-01.md#cp02-f165):1–52<br>[apps/api/src/auth/auth.controller.ts](../sources/TK-01.md#cp02-f082) · `AuthController.register`:40–44<br>[apps/api/src/auth/auth.validation.ts](../sources/TK-01.md#cp02-f086):1–203 |
| TK04.03 | AuthService hash mật khẩu, tạo tài khoản chờ xác minh/hồ sơ/chủ đề/vai trò Người học và token xác minh trong transaction. | [apps/api/src/auth/auth.service.ts](../sources/TK-01.md#cp02-f084) · `AuthService.register`:38–107<br>[apps/api/src/auth/password-hasher.service.ts](../sources/TK-01.md#cp02-f092):1–32<br>[apps/api/src/auth/email-verification.service.ts](../sources/TK-01.md#cp02-f087):1–143 |
| TK04.04 | Sau commit chuyển TK05 gửi thư; UI xóa khảo sát nháp/mật khẩu và báo chờ xác minh, chưa tạo phiên đăng nhập. | [apps/web/src/features/account/AuthPage.tsx](../sources/TK-01.md#cp02-f160) · `AuthPage.submit`:39–80<br>[apps/api/src/auth/auth.service.ts](../sources/TK-01.md#cp02-f084) · `AuthService.register`:38–107 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| TK04-N01 | HTML/validation lỗi hoặc email trùng → hiển thị lỗi, quay TK04.01. |
| TK04-N02 | Chưa cấu hình SMTP/vai trò nền → API từ chối; không báo tài khoản dùng được. |

**Dữ liệu/tác động:** TaiKhoan, HoSoNguoiDung, LuaChonChuDeNguoiDung, PhanCongVaiTro, MaXacMinh.

**HTTP đã nối:** [HTTP016 POST /api/auth/register](../matrices/HTTP.md#http016)

**Điều khiển trong mã:** [UI0012](../matrices/UI.md#ui0012), [UI0013](../matrices/UI.md#ui0013), [UI0014](../matrices/UI.md#ui0014), [UI0015](../matrices/UI.md#ui0015), [UI0016](../matrices/UI.md#ui0016), [UI0018](../matrices/UI.md#ui0018)

<a id="tk05"></a>

## TK05 — Gửi thư xác minh sau khi tạo tài khoản

**Ai dùng:** Hệ thống, người đăng ký. **Điều kiện:** TK04 đã commit tài khoản chờ xác minh.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| TK05.01 | EmailVerificationService.deliver gọi MailService gửi liên kết xác minh có id/token. | [apps/api/src/auth/email-verification.service.ts](../sources/TK-01.md#cp02-f087):1–143<br>[apps/api/src/auth/mail.service.ts](../sources/TK-01.md#cp02-f090):1–63 |
| TK05.02 | UI dựa emailSent hiển thị đã chuyển tới dịch vụ hoặc chưa gửi được; người dùng mở hộp thư/thư rác ngoài website và chuyển TK06 hoặc TK07. | [apps/web/src/features/account/AuthPage.tsx](../sources/TK-01.md#cp02-f160):1–225 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| TK05-N01 | SMTP thất bại sau commit → tài khoản/khảo sát vẫn còn; dùng TK07 gửi lại. |
| TK05-N02 | Dịch vụ chấp nhận thư không đồng nghĩa người dùng chắc chắn đã nhận; CP02 không gửi thư thật. |

**Dữ liệu/tác động:** SMTP ngoài ứng dụng; token băm trong MaXacMinh, liên kết do người dùng mở.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** Luồng nền/quy tắc/CLI hoặc được gọi qua luồng khác; không tự tạo một nút chưa có.

<a id="tk06"></a>

## TK06 — Mở liên kết và xác minh email

**Ai dùng:** Người có thư xác minh. **Điều kiện:** Có id/token trong fragment liên kết.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| TK06.01 | Mở thư rồi bấm liên kết ngoài web; VerificationPage giữ credentials trong state và xóa fragment khỏi thanh địa chỉ bằng replaceState. | [apps/web/src/features/account/VerificationPage.tsx](../sources/TK-02.md#cp02-f162) · `VerificationPage`:11–81 |
| TK06.02 | Bấm Xác minh email → API kiểm tra token băm, hạn và trạng thái dưới khóa transaction. | [apps/web/src/features/account/VerificationPage.tsx](../sources/TK-02.md#cp02-f162) · `VerificationPage.confirm`:28–42<br>[apps/api/src/auth/auth.controller.ts](../sources/TK-01.md#cp02-f082) · `AuthController.verify`:91–98<br>[apps/api/src/auth/email-verification.service.ts](../sources/TK-01.md#cp02-f087) · `EmailVerificationService.confirm`:95–142 |
| TK06.03 | Đánh dấu token đã dùng/tài khoản hoạt động; UI cho tới /login, không tự đăng nhập. | [apps/web/src/features/account/VerificationPage.tsx](../sources/TK-02.md#cp02-f162):1–144 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| TK06-N01 | Thiếu fragment → không có nút xác minh; chọn gửi lại TK07. |
| TK06-N02 | Token sai/hết hạn/đã dùng/tài khoản không còn chờ → báo lỗi; lấy liên kết mới TK07. |

**Dữ liệu/tác động:** MaXacMinh và TaiKhoan.

**HTTP đã nối:** [HTTP021 POST /api/auth/verify-email](../matrices/HTTP.md#http021)

**Điều khiển trong mã:** [UI0023](../matrices/UI.md#ui0023)

<a id="tk07"></a>

## TK07 — Yêu cầu gửi lại thư xác minh

**Ai dùng:** Khách/tài khoản chưa xác minh. **Điều kiện:** Ở /resend-verification.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| TK07.01 | Nhập email, submit Gửi thư xác minh; busy chặn gửi chồng. | [apps/web/src/features/account/VerificationPage.tsx](../sources/TK-02.md#cp02-f162) · `ResendVerificationPage.resend`:88–108 |
| TK07.02 | API kiểm tra email/cấu hình, chỉ tạo token mới khi tài khoản chờ và không vừa gửi trong một phút; token cũ bị vô hiệu. | [apps/api/src/auth/auth.controller.ts](../sources/TK-01.md#cp02-f082) · `AuthController.resend`:100–109<br>[apps/api/src/auth/email-verification.service.ts](../sources/TK-01.md#cp02-f087) · `EmailVerificationService.resend`:69–93 |
| TK07.03 | Hiện thông báo chung và liên kết đăng nhập; người dùng kiểm tra hộp thư rồi TK06. | [apps/web/src/features/account/VerificationPage.tsx](../sources/TK-02.md#cp02-f162):1–144 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| TK07-N01 | Email không tồn tại/đã xác minh/đang cooldown → cùng thông báo chung; không lộ tình trạng tài khoản. |
| TK07-N02 | SMTP/rate limit/lỗi mạng → hiển thị lỗi, thử lại sau; không xóa tài khoản. |

**Dữ liệu/tác động:** MaXacMinh, SMTP.

**HTTP đã nối:** [HTTP022 POST /api/auth/resend-verification](../matrices/HTTP.md#http022)

**Điều khiển trong mã:** [UI0010](../matrices/UI.md#ui0010), [UI0017](../matrices/UI.md#ui0017), [UI0021](../matrices/UI.md#ui0021), [UI0024](../matrices/UI.md#ui0024), [UI0025](../matrices/UI.md#ui0025), [UI0026](../matrices/UI.md#ui0026), [UI0027](../matrices/UI.md#ui0027)

<a id="tk08"></a>

## TK08 — Đăng nhập và chọn trang sau đăng nhập

**Ai dùng:** Người có tài khoản. **Điều kiện:** Ở /login; tài khoản đã xác minh.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| TK08.01 | Nhập email/mật khẩu rồi submit; accountApi.login gửi tới AuthService. | [apps/web/src/features/account/AuthPage.tsx](../sources/TK-01.md#cp02-f160) · `AuthPage.submit`:39–80<br>[apps/web/src/features/account/api.ts](../sources/TK-01.md#cp02-f165):1–52<br>[apps/api/src/auth/auth.controller.ts](../sources/TK-01.md#cp02-f082) · `AuthController.login`:46–65<br>[apps/api/src/auth/auth.service.ts](../sources/TK-01.md#cp02-f084) · `AuthService.login`:109–141 |
| TK08.02 | Kiểm chứng hash, nâng cấp hash cũ nếu cần, tạo phiên; controller thu hồi cookie phiên cũ và đặt cookie mới. | [apps/api/src/auth/password-hasher.service.ts](../sources/TK-01.md#cp02-f092):1–32<br>[apps/api/src/auth/legacy-scrypt.ts](../sources/TK-02.md#cp02-f088):1–37<br>[apps/api/src/auth/session.service.ts](../sources/TK-02.md#cp02-f096) · `SessionService.create`:99–126<br>[apps/api/src/auth/auth.controller.ts](../sources/TK-01.md#cp02-f082) · `AuthController.login`:46–65 |
| TK08.03 | Provider nhận session; signInDestination dùng returnTo an toàn/được phép, nếu không thì vùng học hoặc vùng làm việc phù hợp. | [apps/web/src/features/account/AccountProvider.tsx](../sources/TK-02.md#cp02-f159) · `AccountProvider`:7–58<br>[apps/web/src/features/account/sign-in-destination.ts](../sources/TK-02.md#cp02-f166):1–31 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| TK08-N01 | Sai thông tin → 401, giữ ở form TK08.01. |
| TK08-N02 | Email chưa xác minh → EMAIL_UNVERIFIED và link TK07. |
| TK08-N03 | Tài khoản không hoạt động → 403. |
| TK08-N04 | Nếu đã authenticated mà mở /login hoặc /register → chuyển đích, không đăng ký lại. |

**Dữ liệu/tác động:** TaiKhoan, PhienDangNhap, quyền/hồ sơ; cookie HTTP-only theo cấu hình.

**HTTP đã nối:** [HTTP017 POST /api/auth/login](../matrices/HTTP.md#http017)

**Điều khiển trong mã:** [UI0009](../matrices/UI.md#ui0009), [UI0011](../matrices/UI.md#ui0011), [UI0012](../matrices/UI.md#ui0012), [UI0014](../matrices/UI.md#ui0014), [UI0015](../matrices/UI.md#ui0015), [UI0018](../matrices/UI.md#ui0018), [UI0019](../matrices/UI.md#ui0019), [UI0022](../matrices/UI.md#ui0022), [UI0028](../matrices/UI.md#ui0028), [UI0209](../matrices/UI.md#ui0209)

<a id="tk09"></a>

## TK09 — Xem hồ sơ đầy đủ và vai trò

**Ai dùng:** Người đăng nhập. **Điều kiện:** Mở /account hoặc Hồ sơ từ avatar.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| TK09.01 | Chờ/kiểm tra session, hiển thị email đã xác minh, vai trò và khảo sát. | [apps/web/src/features/account/AccountPage.tsx](../sources/TK-02.md#cp02-f158):1–110<br>[apps/web/src/features/account/SurveyDetails.tsx](../sources/TK-02.md#cp02-f161):1–39 |
| TK09.02 | Có thể kiểm tra lại phiên CH07, đi vùng học/làm việc CH09/CH11 hoặc về trang chủ. | [apps/web/src/features/account/AccountPage.tsx](../sources/TK-02.md#cp02-f158):1–110 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| TK09-N01 | Không có phiên → /login; lỗi tải phiên → nút thử lại. |
| TK09-N02 | Trang hiện không có biểu mẫu sửa hồ sơ/mật khẩu/upload avatar. |

**Dữ liệu/tác động:** Đọc từ session; không API cập nhật hồ sơ.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** [UI0008](../matrices/UI.md#ui0008), [UI0033](../matrices/UI.md#ui0033), [UI0207](../matrices/UI.md#ui0207), [UI0287](../matrices/UI.md#ui0287)

<a id="tk10"></a>

## TK10 — Đăng xuất hoặc hủy ý định đăng xuất

**Ai dùng:** Người đăng nhập. **Điều kiện:** Ở /account; avatar đưa tới ?logout=1 để xác nhận ý định.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| TK10.01 | Bấm Đăng xuất trong avatar mở /account?logout=1; có Hủy đăng xuất để về hồ sơ. Nút Đăng xuất ở hồ sơ cũng gọi cùng hàm. | [apps/web/src/features/account/WorkspaceHeader.tsx](../sources/TK-02.md#cp02-f164):1–205<br>[apps/web/src/features/account/AccountPage.tsx](../sources/TK-02.md#cp02-f158):1–110 |
| TK10.02 | Bấm Đăng xuất → API thu hồi phiên theo cookie và đặt cookie hết hạn; Provider nhận anonymous. | [apps/web/src/features/account/AccountPage.tsx](../sources/TK-02.md#cp02-f158) · `AccountPage.logout`:23–39<br>[apps/api/src/auth/auth.controller.ts](../sources/TK-01.md#cp02-f082) · `AuthController.logout`:80–89<br>[apps/api/src/auth/session.service.ts](../sources/TK-02.md#cp02-f096) · `SessionService.revoke`:149–156 |
| TK10.03 | AccountPage chuyển /login khi session không còn authenticated. | [apps/web/src/features/account/AccountPage.tsx](../sources/TK-02.md#cp02-f158):1–110 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| TK10-N01 | Lỗi mạng/API → hiện lỗi, chưa tự coi là đăng xuất; có thể thử lại TK10.02. |

**Dữ liệu/tác động:** PhienDangNhap, cookie và state phiên.

**HTTP đã nối:** [HTTP020 POST /api/auth/logout](../matrices/HTTP.md#http020)

**Điều khiển trong mã:** [UI0003](../matrices/UI.md#ui0003), [UI0007](../matrices/UI.md#ui0007), [UI0037](../matrices/UI.md#ui0037)

## Các phần mã nguồn đầy đủ của báo cáo TK

| Phần | Tệp / dòng |
| --- | --- |
| [TK-01.md](../sources/TK-01.md) | `apps/web/src/features/onboarding/pages/SurveyPage.tsx` (275 dòng)<br>`apps/web/src/features/onboarding/storage/onboardingDraftStore.ts` (42 dòng)<br>`apps/web/src/features/account/AuthPage.tsx` (225 dòng)<br>`apps/web/src/features/account/api.ts` (52 dòng)<br>`apps/api/src/auth/auth.controller.ts` (110 dòng)<br>`apps/api/src/auth/auth.validation.ts` (203 dòng)<br>`apps/api/src/auth/auth.service.ts` (142 dòng)<br>`apps/api/src/auth/password-hasher.service.ts` (32 dòng)<br>`apps/api/src/auth/email-verification.service.ts` (143 dòng)<br>`apps/api/src/auth/mail.service.ts` (63 dòng) |
| [TK-02.md](../sources/TK-02.md) | `apps/web/src/features/account/VerificationPage.tsx` (144 dòng)<br>`apps/api/src/auth/legacy-scrypt.ts` (37 dòng)<br>`apps/api/src/auth/session.service.ts` (157 dòng)<br>`apps/web/src/features/account/AccountProvider.tsx` (58 dòng)<br>`apps/web/src/features/account/sign-in-destination.ts` (31 dòng)<br>`apps/web/src/features/account/AccountPage.tsx` (110 dòng)<br>`apps/web/src/features/account/SurveyDetails.tsx` (39 dòng)<br>`apps/web/src/features/account/WorkspaceHeader.tsx` (205 dòng)<br>`apps/api/src/auth/session-cookie.ts` (27 dòng)<br>`apps/api/src/auth/request.guard.ts` (45 dòng)<br>`apps/api/src/auth/access.guard.ts` (58 dòng)<br>`apps/api/src/database/database.service.ts` (63 dòng)<br>`apps/api/src/auth/auth.contracts.ts` (113 dòng)<br>`apps/api/src/auth/auth.config.ts` (28 dòng)<br>`apps/web/src/shared/components/Button.tsx` (31 dòng)<br>`apps/web/src/features/account/AccountLayout.tsx` (27 dòng)<br>`apps/web/src/features/account/AccountContext.ts` (17 dòng)<br>`apps/web/src/shared/api/request.ts` (70 dòng)<br>`apps/web/src/features/account/Account.module.css` (119 dòng) |
| [TK-03.md](../sources/TK-03.md) | `apps/web/src/features/staff/areas.ts` (44 dòng)<br>`apps/web/src/shared/components/FormControls.tsx` (22 dòng)<br>`apps/web/src/features/onboarding/model/survey.ts` (88 dòng)<br>`apps/web/src/features/onboarding/model/survey-options.ts` (42 dòng)<br>`apps/web/src/features/account/WorkspaceHeader.module.css` (267 dòng)<br>`apps/web/src/features/onboarding/pages/SurveyPage.module.css` (216 dòng)<br>`apps/web/src/features/home/components/BrandMark.tsx` (13 dòng)<br>`apps/web/src/shared/components/Button.module.css` (111 dòng)<br>`apps/web/src/shared/components/FormControls.module.css` (58 dòng)<br>`apps/web/src/features/home/components/BrandMark.module.css` (14 dòng) |

Đã chụp/nhúng nguồn trước chú thích. Các tệp phụ thuộc nội bộ được đi theo import thường/chỉ kiểu/động, re-export, tài nguyên và cấu hình; thư viện bên ngoài không nhúng. Nhóm VH bổ sung mọi nguồn văn bản trong phạm vi, kể cả test, dữ liệu và CSS chưa thấy dùng. Đây là bộ báo cáo nhiều phần; chỉ gửi trang mục lục luồng không đủ để chat khác đọc code. Số dòng sau chú thích sẽ cập nhật ở CP04.

Chưa làm tại CP02: giải thích từng câu lệnh/hàm, sửa comment, kiểm thử chức năng hoặc triển khai các tính năng còn thiếu. Tiếp theo đọc sâu ở CP04; nếu source đổi phải chụp phiên bản mới, giữ nguyên CP02-S01.

[Danh mục gốc](../CP02-DANH-MUC-LUONG.md) · [Báo cáo CP02](../checkpoints/CP02.md)
