# Syntaqma | Kết quả hardening trước staging

Cập nhật 28/11/2026. CSDL local đã áp dụng migration 015 và chạy lại sau khi kiểm backup, phục hồi và smoke. Xem [checkpoint đồng bộ CSDL local](security-hardening-checkpoints.md#đồng-bộ-csdl-local-ngày-28112026). Các số liệu ghi ngày 27/11 bên dưới là mốc trước khi đồng bộ.

## Tích hợp và xác minh phát hành ngày 27/11/2026

**Ready for private staging.** Bản build local đã qua các kiểm tra tích hợp, runtime và quét thụ động bên dưới. Phạm vi kết luận là private staging dùng dữ liệu giả.

| Hạng mục | Kết quả và bằng chứng |
|---|---|
| Patch | Áp dụng đủ 46 tệp vào working tree `main` tại `561833e`. `git apply --reverse --check` đạt ngay sau tích hợp. Kiểm tra cuối xác nhận migration 001–014, Git index và tài liệu Railway có sẵn được bảo toàn. |
| Dependencies | Bun 1.4.2 cài từ lockfile trong Linux. 429 gói ở build stage và 125 gói ở production. `bun audit --production` báo 0 trên 125 gói sau khi vá `body-parser` lên 2.4.0, `multer` lên 2.5.0 và `qs` lên 6.17.0. Audit toàn workspace còn 38 cảnh báo ở công cụ phát triển và kiểm thử, gồm 12 High, 19 Moderate và 7 Low. Đối chiếu SHA-512 từ tarball npm cho Nodemailer 10.4.1, OTPAuth 9.6.0, qrcode-svg 1.1.0 và @noble/hashes 2.4.0. Hai advisory của maintainer xác nhận Nodemailer 10.4.1 là bản vá. [GHSA-2g53-87p2-4qq8](https://github.com/nodemailer/nodemailer/security/advisories/GHSA-2g53-87p2-4qq8) · [GHSA-3q53-mvfw-q9v8](https://github.com/nodemailer/nodemailer/security/advisories/GHSA-3q53-mvfw-q9v8) |
| CSDL ứng dụng local | Đọc metadata trong giao dịch chỉ đọc trên MySQL 8.0.46. Migration 001–014 đã áp dụng và khớp cả 14 checksum. `015_account_security.sql` vẫn pending. Schema có 45 bảng nghiệp vụ và 86 khóa ngoại, hash khớp baseline 014 và trùng giữa hai lượt đọc trước và sau kiểm thử. `lower_case_table_names=1`, charset `utf8mb4`, collation `utf8mb4_0900_ai_ci`, global timezone `SYSTEM` với `SE Asia Standard Time`, kết nối ứng dụng sử dụng `+00:00`. |
| MySQL thử | Runner chính thức qua mysql2 áp dụng 15 migration trên CSDL trống và áp dụng đúng một migration khi nâng từ fixture 014. Cả hai đường đi cho 48 bảng và cùng schema hash trong từng chế độ `lower_case_table_names=0` và `1`. Tài khoản, hồ sơ, phiên cũ, khóa học, phiên bản khóa học và liên kết quyền mẫu được giữ nguyên. Hai khóa ngoại mới từ chối bản ghi mồ côi. Suite nền tảng qua 8 ca ở mỗi chế độ, gồm checksum drift và từ chối baseline khi schema lệch. Mốc xác minh 015 được lưu riêng để giữ nguyên mốc CDM 014. |
| HTTP/MySQL | 14 ca qua TCP với NestJS, MySQL thử và mail transport mô phỏng. Đạt xác minh email để đặt mật khẩu, hết hạn, đúng mục đích và dùng một lần, reset và thu hồi phiên, TOTP enrollment/login, chặn dùng lại TOTP và recovery code, phiên cũ sau nâng quyền, rate limit đồng thời và sau restart, CSRF và phân quyền server. |
| Hồi quy nghiệp vụ | Study và tiến độ 10, Writing 13, chấm bài và công bố 20, biên soạn bài học và Practice 12, biên soạn đề viết 11, quản trị và phân quyền 15, báo cáo 7. Các suite kiểm ownership trên fixture tách tài khoản và rollback khi ghi audit, bài nộp, phản hồi, xuất bản hoặc hoạt động học thất bại. |
| Image phát hành | `syntaqma:staging`, `linux/amd64`, Node 24.21.0, UID 1000. Image ID `sha256:b25ed7e8a22efa22c2848a3e7526f143458e358cc047dd657672749037acef40`. Smoke đạt native Argon2, user MySQL chỉ có quyền DML, PORT cấu hình và bind mạng, health, SPA deep link, API 404 JSON, cache tệp hash, CSP/headers, cookie Secure/HttpOnly/SameSite, phiên và giới hạn static. PORT sai bị từ chối với exit 1. Dừng qua SIGTERM trong 0,55 giây, tiến trình thoát 0 và kết nối MySQL runtime về 0. Kiểm tra tên tệp, marker và so khớp bốn giá trị cấu hình local trên 104 artifact, kết quả không có khớp. |
| ZAP | ZAP 2.17.0 phân tích thụ động 12 phản hồi smoke trên Docker network nội bộ. Lượt đầu phát hiện cảnh báo Medium 90003 cho stylesheet Google Fonts. Giữ font Nunito Sans và chuyển các biến thể WOFF2 sang cùng origin kèm giấy phép OFL, bỏ Open Sans không được dùng và siết CSP `style-src`/`font-src` về `'self'`. Lượt cuối còn 0 High/Medium/Low và hai loại Informational, 10027 ghi nhận một đoạn chữ trong bundle và 10109 nhận diện ứng dụng SPA. [ZAP 90003](https://www.zaproxy.org/docs/alerts/90003/) · [Nguồn Nunito Sans](https://github.com/google/fonts/tree/main/ofl/nunitosans) |

### Các lỗi đã xử lý trong lượt tích hợp

- Docker build từng lỗi `nest: command not found` vì `COPY` quá rộng làm lẫn dependency từ Windows. Giới hạn build context và chỉ sao chép manifest, cấu hình, mã nguồn và asset cần dùng. Build lại API và React trên Linux thành công.
- Sửa ba dependency transitive runtime có cảnh báo và tái tạo lockfile có chọn lọc. Giữ nguyên stack và các phiên bản công cụ phát triển đang dùng.
- Bổ sung dữ liệu kiểm chứng baseline 015 cho cả hai chế độ tên bảng. Cập nhật fixture Study và quản trị theo yêu cầu MFA và rate limit theo thao tác. Các cửa sổ kiểm thử được tách bằng vòng đời NestJS mới, giữ nguyên giới hạn trong mã runtime.
- Xử lý cảnh báo integrity của stylesheet bên ngoài bằng font cùng origin. Smoke cuối xác nhận cả 10 asset WOFF2 trả về đúng kiểu nội dung và cache immutable.

### Phạm vi còn lại ở private staging

- Xác minh client IP qua proxy Cloud Run và hành vi giới hạn request khi nhiều người dùng cùng đi qua proxy. Kiểm HTTPS, Secure cookie trong trình duyệt và điều kiện bật HSTS.
- Xác minh Cloud SQL Unix socket, IAM, quyền DB runtime và migration, charset/collation, chế độ tên bảng, backup/PITR và một lượt restore trên CSDL staging riêng.
- Xác minh Gmail SMTP egress và giao email thử theo phê duyệt staging. Các lượt local dùng mail mô phỏng với AI tắt.
- Kiểm startup probe, quyền gọi private service, Secret Manager, chuyển traffic và rollback revision tương thích schema 015. CSDL ứng dụng local vẫn ở 014, bản phục vụ hiện tại được giữ nguyên và toàn bộ thay đổi Git vẫn ở working tree.

Không còn blocker local trong các kiểm tra bắt buộc cho private staging. Bộ công cụ phát triển và các kiểm tra trên hạ tầng Google Cloud vẫn được theo dõi theo phạm vi ở trên.

## Bằng chứng hardening trước tích hợp ngày 25/11/2026

**25/11/2026 · Mốc mã 561833e · Verdict: Not ready for staging**

Mã đã được chỉnh trong bản sao làm việc. Repo gốc nằm ngoài phạm vi ghi. Chỉ dùng CSDL thử và transport mail mô phỏng trong kiểm chứng. Migration 015 đã được duyệt để viết và thử riêng.

| Finding | Trạng thái |
|---|---|
| AUTH-01 | Đăng ký tạo tài khoản pending với giá trị không dùng được để đăng nhập. Người giữ liên kết đặt mật khẩu và tạo hoặc xác nhận hồ sơ học viên trong giao dịch tiêu thụ token. Các hồ sơ pending cũ chỉ giữ dữ liệu do người xác minh gửi lại. Bản nháp khảo sát giữ ở tab gốc và được người xác minh chọn lưu. Mở link trên tab hoặc máy khác vẫn tạo được tài khoản, nhưng không mang theo khảo sát tab cũ. |
| AUTH-02 | Quyền VAN_HANH_HE_THONG yêu cầu MFA trên backend. Các phiên cũ thiếu MFA bị từ chối sau khi tài khoản được nâng quyền. OTPAuth xác minh TOTP. Secret mã hóa AES-GCM với khóa Secret Manager, QR sinh tại máy chủ, mã khôi phục 128 bit lưu hash. Chỉ cấp phiên đầy đủ sau MFA. Mốc TOTP và mã khôi phục được cập nhật khi giữ khóa hàng. Phiên quản trị tối đa 8 giờ. |
| AUTH-03 | Đồng nhất status/body đăng ký, gửi lại và quên mật khẩu. Đăng nhập dùng lỗi chung. Lỗi gửi mail cụ thể không trả cho client. SMTP chậm hơn khoảng đệm 1 giây vẫn có thể tạo chênh lệch thời gian. |
| AUTH-04 | Tách mục đích token, khóa hàng khi dùng token, reset thu hồi tất cả phiên và challenge. Đổi mật khẩu cần mật khẩu hiện tại, phiên hợp lệ, thu hồi các phiên khác. Mật khẩu mới tối thiểu 15 ký tự, chặn một số mẫu dễ đoán. Mật khẩu cũ vẫn đăng nhập theo đường Argon2id/scrypt. Có CLI khóa, mở khóa và phục hồi MFA có audit. |
| EDGE-01 | Bucket theo thao tác cố định. Xác thực nhạy cảm dùng MySQL chung cho toàn app, peer và email/ID phù hợp. MFA challenge giới hạn thêm theo tài khoản. Counter có khóa giao dịch và dọn cửa sổ cũ. Request ghi nghiệp vụ vẫn có giới hạn cục bộ. Cloud Run chưa xác minh cách nhận diện IP theo đường egress/ingress thực tế. |
| WEB-01 | CSP enforce theo tài nguyên thực tế, chống clickjacking, nosniff, Permissions-Policy và no-referrer. API thành công và lỗi đều no-store. HSTS chỉ bật khi cấu hình HTTPS đã sẵn sàng. Bổ sung deny-by-default khi endpoint dùng PermissionGuard thiếu metadata. |
| MAIL-01 | Khóa Nodemailer 10.4.1 và xác minh SHA-512 tarball bằng metadata npm. Kiểm tra SMTP mô phỏng cho 465/587 và địa chỉ mailbox đơn. Registry bulk audit vẫn bị DNS chặn. [Advisory Nodemailer](https://github.com/nodemailer/nodemailer/security/advisories/GHSA-2g53-87p2-4qq8) |
| OPS-01/02 | Startup kiểm PORT, URL DB, origin, TTL, SMTP, khóa MFA và cấu hình AI nếu bật. Có healthz, pool 4/24 ở production, UTC, Unix socket, graceful shutdown, Dockerfile nhiều stage chạy non-root. Build context và web static được giới hạn. |
| AI-01 | Production yêu cầu phê duyệt riêng qua AI_DATA_POLICY_APPROVED mới nhận cấu hình bật AI. Giữ quy trình giáo viên duyệt, quota và lưu bài gốc. Cần thông báo về dữ liệu người học/người giám hộ và kiểm Groq Data Controls trước khi bật. |
| PRIV-01 | Rà khóa sessionStorage bài học, bài viết, biên soạn và nhận xét. Khóa phục hồi gắn với tài khoản trên luồng đã đọc. Giữ nháp chưa đồng bộ cho chính chủ. Kiểm thử trình duyệt nhiều tài khoản và session hết hạn còn chờ staging. |

## CSDL và phát hành

015 thêm cột thời điểm MFA ở PhienDangNhap và ba bảng TaiKhoanMfa, XacThucTam, HanMucBaoMat. Các tệp SQL 001–014 giữ nguyên. Giữ nguyên ID nghiệp vụ. Chạy db:status/checksum và thử 015 trên bản sao đã lọc trước khi chuyển traffic. Mã mới cần schema 015 trước khi khởi động nhận request. Nếu 015 dở giữa chừng, kiểm trạng thái trong _SyntaqmaMigration và khôi phục snapshot thích hợp. Có thể rollback revision ứng dụng khi còn tương thích schema. Rollback về revision cũ thiếu MFA phải giữ private staging.

Đối với bản sao đưa lên Cloud SQL, kiểm tra phiên bản, lower_case_table_names trước khi tạo instance, utf8mb4, UTC, checksum và khóa ngoại. Bỏ tài khoản demo, session, token, challenge, mã khôi phục, bucket và PII không đủ điều kiện. Nếu giữ danh tính có MFA, chuyển secret mã hóa và khóa qua kênh quản trị riêng theo chính sách, hoặc lên kế hoạch thiết lập lại trước khi mở quyền. Đối chiếu dữ liệu khóa học, hồ sơ, bài nộp và tiến độ trên bản sao. Bật backup/PITR và thử restore trước khi dùng dữ liệu thật.

Quản trị viên hiện có và quản trị viên đầu tiên đăng nhập bằng mật khẩu để vào luồng thiết lập TOTP bắt buộc. Thử một tài khoản quản trị thứ hai và lưu recovery codes riêng tư trước cutover. Nếu mất factor, xác minh danh tính qua quy trình vận hành đã phê duyệt và ghi ticket. Chạy admin:security reset-mfa qua quyền DB vận hành riêng, lưu stdout audit ở nơi giới hạn truy cập, sau đó yêu cầu đăng nhập và thiết lập MFA mới. Cùng CLI hỗ trợ lock/unlock và thu hồi phiên, challenge, token reset trong giao dịch.

## Kết quả kiểm tra

- Windows Node 24.21.0. TypeScript API và React đạt, Vite build production đạt. Dùng dependency đã cài sẵn và các tarball mới đã xác minh. Chưa hoàn tất clean install và image Linux.
- 37 unit test API và 11 test UI đạt. Có kiểm tra TOTP, QR, secret mã hóa, recovery code dùng một lần và session cũ sau nâng quyền với CSDL mô phỏng. 15 ca qua pipeline HTTP trong tiến trình đạt với DB/session mô phỏng, gồm deep link, API 404, tệp riêng tư, no-store và CSRF.
- MySQL Community 8.0.46 chạy 001–015 trên datadir thử qua startup init file. Fixture được chèn trước 015. Kiểm tra giữ tài khoản, hồ sơ và phiên cũ, bảng/cột mới, 15 checksum và upsert counter đều đạt. Đây là diễn tập SQL độc lập. Migration runner và test đồng thời qua kết nối mysql2 còn chờ.
- Truy vấn chỉ đọc CSDL ứng dụng local bị EACCES. Version, lower_case_table_names và checksum trên CSDL ứng dụng còn chưa xác minh. TCP và named pipe bị chặn nên chưa chạy integration đầy đủ. Bun audit bị DNS chặn. Docker Linux, ZAP, SMTP thật, Groq và Google Cloud chưa chạy.

Tại mốc 25/11, verdict giữ **Not ready for staging** cho đến khi xác nhận clean install Linux và chạy HTTP integration với MySQL qua kết nối thật. Dữ liệu và tài nguyên thật chưa được dùng để kiểm thử.

## Staging Google Cloud

1. Dùng project staging riêng, Cloud SQL MySQL và Artifact Registry cùng vùng asia-southeast1. Chọn tài khoản migration có DDL, tài khoản runtime không root và chỉ có quyền DML cần dùng. Bật backup/PITR và budget alert.
2. Tạo runtime service account riêng, cấp roles/cloudsql.client và roles/secretmanager.secretAccessor theo từng secret. Gắn Cloud SQL Auth Proxy, để authorized networks trống khi dùng public IP. Đặt socketPath đã percent-encode trong DATABASE_URL, trỏ /cloudsql/PROJECT:asia-southeast1:INSTANCE.
3. Đưa DATABASE_URL, SMTP_PASS và MFA_ENCRYPTION_KEY vào Secret Manager. MFA_ENCRYPTION_KEY là 32 byte ngẫu nhiên dạng base64url; giữ ổn định qua revision. Đặt WEB_ORIGIN là đúng URL HTTPS, SMTP_HOST/PORT/USER/MAIL_FROM cho relay tương ứng, SESSION_TTL_DAYS theo chính sách. Giữ AI_FEEDBACK_ENABLED=false, AI_DATA_POLICY_APPROVED=false và ENABLE_HSTS=false đến khi điều kiện tương ứng được xác minh. PORT do Cloud Run cấp.
4. Lệnh dự kiến ở phiên được phép triển khai. Kiểm dự án/vùng, dùng image digest và secret version cụ thể.

```bash
docker build --platform linux/amd64 -t syntaqma:staging .
gcloud builds submit --region=asia-southeast1 --tag=asia-southeast1-docker.pkg.dev/PROJECT/REPO/syntaqma:staging
gcloud run deploy syntaqma-staging --image=IMAGE_DIGEST --region=asia-southeast1 --execution-environment=gen2 --service-account=RUNTIME_SERVICE_ACCOUNT --no-allow-unauthenticated --set-cloudsql-instances=INSTANCE_CONNECTION_NAME --cpu=1 --memory=512Mi --min-instances=0 --max-instances=1 --concurrency=8
```

5. Tạo HTTP startup probe /healthz, giữ log đã lọc, chạy smoke trên revision riêng và dùng cơ chế xác thực staging để kiểm trình duyệt. Kiểm tra asset hashed cache, các deep link, CSRF, cookie, MFA cũ/mới, không lộ tệp, email, role/ownership và đường đi request qua Cloud Run. Chạy build Linux và kiểm Argon2, chạy Bun audit lại, ZAP baseline/passive và ca học/viết/chấm/duyệt. Kiểm điểm chuyển traffic/rollback và chỉ ra mạng nào cung cấp client IP đáng tin cậy trước khi dùng forwarded headers.

[Cloud Run runtime](https://docs.cloud.google.com/run/docs/container-contract) · [Cloud SQL connection](https://docs.cloud.google.com/sql/docs/mysql/connect-instance-cloud-run) · [Secret Manager](https://docs.cloud.google.com/run/docs/configuring/services/secrets) · [Cloud SQL PITR](https://docs.cloud.google.com/sql/docs/mysql/backup-recovery/pitr)
