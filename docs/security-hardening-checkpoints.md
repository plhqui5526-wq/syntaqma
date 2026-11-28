# Syntaqma | Checkpoint hardening

## Đồng bộ CSDL local ngày 28/11/2026

**Hoàn tất.** `syntaqma` local trên MySQL 8.0.46 đã áp dụng `015_account_security.sql` và ứng dụng đã chạy lại. Kiến trúc, security controls và các tệp migration giữ nguyên.

| Bước | Kết quả |
|---|---|
| Dừng ghi và xác minh đích | Dừng đúng cây tiến trình Nest và Vite. Kiểm tra cổng và kết nối MySQL đã rút hết. Xác nhận schema `syntaqma`, cổng 3306 loopback, charset `utf8mb4`, collation `utf8mb4_0900_ai_ci`, `lower_case_table_names=1`. Khớp checksum của cả 14 migration đã áp dụng và chỉ có 015 đang chờ. |
| Backup và phục hồi thử | Dùng `mysqldump` 8.0.46 tạo bản đầy đủ trong thư mục có ACL riêng. File `syntaqma-before-015.sql` có 298.973 byte, SHA-256 `39693f3c3eea35f23a62bdb61fd1c1809845282b331aaf4ac73192a6b76dfc34`. Phục hồi vào instance Docker riêng và đối chiếu khớp schema, 47 bảng, 588 dòng, toàn bộ dấu vân tay dữ liệu, lịch sử migration và 86 khóa ngoại. Diễn tập 015 thành công trên bản phục hồi trước khi chạy local. |
| Migration và toàn vẹn | Runner chính thức `runMigrations` áp dụng đúng một migration. Sau chạy và trước khi mở lại ứng dụng, 588 dòng cũ vẫn khớp trên toàn bộ bảng gốc, gồm tài khoản, hồ sơ, khóa học, tiến độ, lượt trả lời, hồ sơ/bài nộp viết, rubric, điểm và phản hồi. Schema mới khớp bản thử và baseline 015, có 50 bảng tính cả metadata và 88 khóa ngoại. Số dòng tăng một do bản ghi lịch sử 015. Cột MFA của các phiên cũ ở trạng thái `NULL` theo migration và ba bảng bảo mật mới rỗng trước khi khởi động. |
| Smoke sau khởi động | Nest 3000, Vite 5173, health và proxy session đạt. Đăng nhập bằng tài khoản cố ý không tồn tại trả 401, route MFA và các route Study/Practice, biên soạn yêu cầu phiên. Trên bản phục hồi cô lập, tài khoản giả qua đăng nhập thành công, enrollment/challenge MFA, cookie phiên, đăng xuất/thu hồi, danh mục Study/Practice và mở, lưu, mở lại nháp sửa bài đã xuất bản. Các thao tác tạo tài khoản giả và nháp chỉ chạy trên bản phục hồi. |

Backup gốc được giữ trong thư mục riêng trên máy local. Kết quả này áp dụng cho đợt đồng bộ CSDL local. Các phép kiểm chứng Google Cloud vẫn theo báo cáo hardening.

## Tích hợp và xác minh phát hành ngày 27/11/2026

**Verdict — Ready for private staging.**

| Checkpoint | Kết quả và bằng chứng | Blocker hoặc bước tiếp theo |
|---|---|---|
| RI-CP1 | Đạt. Patch 46 tệp vào repo chính thức tại `561833e`. Reverse check đạt sau khi áp dụng. Git index, migration 001–014 và tài liệu Railway có sẵn được bảo toàn. | Working tree chứa thay đổi tích hợp để duyệt. |
| RI-CP2 | Đạt. Frozen install Linux và audit runtime 0/125. Audit toàn workspace ghi nhận 38 cảnh báo dev/test. Kiểm SHA-512 bốn gói bảo mật. MySQL local qua kiểm chỉ đọc, khớp 14 checksum và 015 pending. Runner trên MySQL thử đạt cả fresh và nâng cấp 014 → 015, giữ dữ liệu mẫu và xác nhận khóa ngoại trong hai chế độ tên bảng. | Đối chiếu môi trường Cloud SQL và restore trên staging riêng. |
| RI-CP3 | Đạt. 14 ca auth qua NestJS/TCP/MySQL với thư mô phỏng. Ca MFA, recovery, quyền, CSRF, rate limit đồng thời/sau restart đều qua. Các suite nghiệp vụ qua kiểm ownership và rollback trên SQL thật. | Xác minh IP proxy và quota ở private staging. |
| RI-CP4 | Đạt. `syntaqma:staging` Linux amd64, Node 24.21.0, UID 1000, native Argon2, runtime DB user chỉ có quyền DML. Smoke cuối đạt health, SPA, cache, CSP, cookie/phiên, static và graceful shutdown. Artifact qua kiểm marker và đối chiếu giá trị cấu hình. | Kiểm TLS, cookie trình duyệt và Cloud Run startup probe tại staging. |
| RI-CP5 | Đạt. Bản build cuối và hồi quy Study/Practice, tiến độ, Writing, phản hồi, biên soạn, quản trị, báo cáo đã qua. ZAP 2.17.0 phân tích 12 phản hồi. Cảnh báo Medium stylesheet biến mất sau khi chuyển font về cùng origin. Lượt cuối chỉ còn 2 loại Informational. | Kiểm SMTP, socket/IAM Cloud SQL, chuyển traffic và rollback revision tại staging. |

## Lịch sử checkpoint trước tích hợp

Mốc 561833e · 25/11/2026 · Bản sao làm việc.

| Checkpoint | Trạng thái, tệp và bằng chứng | Việc còn lại |
|---|---|---|
| SH-CP1 | AUTH-01/03/04. auth.service, auth.validation, email-verification.service, session.service và account UI. Luồng đặt mật khẩu sau email, reset và đổi mật khẩu. | Kiểm SMTP timing và HTTP với DB. |
| SH-CP2 | AUTH-02. mfa.service, auth.controller, session.service, MfaPage và 015_account_security.sql. CLI admin:security để thu hồi và tái thiết lập. | Kiểm nâng quyền, recovery và session qua DB thật ở staging. |
| SH-CP3 | EDGE-01 và WEB-01. request.guard, access.guard, production.ts. Bucket cho auth và cấu hình CSP/cache. PRIV-01 đã rà khóa bản nháp. | Xác minh IP proxy, đồng thời trên DB và luồng trình duyệt nhiều tài khoản. |
| SH-CP4 | MAIL-01 và OPS-01. Nodemailer 10.4.1, lockfile, SMTP, env và log. | Registry audit đầy đủ và SMTP staging. |
| SH-CP5 | Dockerfile, .dockerignore, runtime cùng origin, socket Cloud SQL và health. | Docker Linux/Argon2, Cloud Run và rollback. |
| SH-CP6 | AI-01 mặc định tắt. Build Windows đạt, 37 test API, 11 test UI và 15 ca HTTP mô phỏng đạt. MySQL thử chạy SQL 001–015, giữ fixture qua nâng cấp và kiểm tra upsert. | DB ứng dụng bị EACCES. Chạy integration qua MySQL, Docker Linux, Bun audit và checklist staging. |

[Báo cáo phát hành](security-hardening-release-report.md)

## Tích hợp và xác minh phát hành ngày 25/11/2026

**Verdict: Not ready for staging.**

| Phạm vi | Trạng thái |
|---|---|
| Patch | HEAD chính thức trùng 561833e. Git index khớp HEAD. Kiểm tra 1.736 tệp tracked xác nhận không có tệp bị sửa hoặc thiếu. Có một tệp untracked, docs/railway-deployment-readiness.md, nằm ngoài patch. git apply --check --ignore-space-change kiểm tra đủ 46 tệp trên repo chính thức. Quyền ghi bị từ chối. Đã áp dụng đủ 46 tệp trên bản sao mới và đối chiếu khớp bản hardening. |
| Migration | 001–014 giữ nguyên. Bằng chứng offline trước đó của 015 trên MySQL thử 8.0.46 vẫn áp dụng vì patch không đổi. Lượt này MySQL thử khởi động được, nhưng mysql2 qua TCP bị EACCES và qua named pipe bị EPERM. Chưa chạy được migration runner, kiểm transaction hoặc kiểm khóa ngoại và dữ liệu sau migration qua kết nối thật. Truy vấn chỉ đọc CSDL ứng dụng bị EACCES nên trạng thái schema, version, lower_case_table_names và checksum thực tế còn chưa xác minh. |
| Dependencies | Đã kiểm SHA-512 của Nodemailer 10.4.1, OTPAuth 9.6.0, qrcode-svg 1.1.0 và @noble/hashes 2.4.0 với bun.lock. Hai advisory Nodemailer đã đối chiếu đều chỉ ra bản vá 10.4.1. Hai lượt clean install bị EBADF ở thư mục tạm của Bun. Bun audit bị DNSResolveFailed khi kết nối registry. |
| MySQL và HTTP integration | Loopback TCP bị EACCES ngay cả khi listener và client ở cùng tiến trình. Chưa xác minh trên đường dây thật luồng xác minh email, reset/thu hồi phiên, TOTP/recovery, nâng quyền, rate limiting đồng thời/sau restart, ownership và quyền quản trị. Kết quả mock từ lượt hardening vẫn là bằng chứng ở mức đó. |
| Hồi quy chọn lọc | 69 test trong 7 suite Vitest đạt trên bản sao đã áp dụng patch. Phạm vi gồm Study/Practice, catalog/tiến độ, Writing, chấm bài/công bố, biên soạn/duyệt và quản trị. Suite giao diện dùng dữ liệu mô phỏng. 11 test tài khoản ở lượt trước có thể đối chiếu vì mã khớp. |
| Linux và passive scan | Docker CLI/engine không khả dụng, Docker Desktop không có trong các vị trí kiểm tra, WSL chưa cài. Build và runtime linux/amd64, native Argon2, production smoke, graceful shutdown và ZAP baseline còn chưa chạy. |
| Chờ Google Cloud | Xác minh client IP sau proxy, Cloud SQL socket/IAM và các phép kiểm production ở private staging sau khi hoàn thành build Linux và MySQL integration. Giữ AI tắt đối với dữ liệu thật. |

Migration 015 và bản API mới chưa được đưa lên CSDL/phiên bản ứng dụng đang phục vụ dữ liệu thật.

[Nodemailer GHSA-2g53-87p2-4qq8](https://github.com/nodemailer/nodemailer/security/advisories/GHSA-2g53-87p2-4qq8) · [Nodemailer GHSA-3q53-mvfw-q9v8](https://github.com/nodemailer/nodemailer/security/advisories/GHSA-3q53-mvfw-q9v8) · [Docker Desktop Windows](https://docs.docker.com/desktop/setup/install/windows-install/) · [ZAP baseline](https://www.zaproxy.org/docs/docker/baseline-scan/)
