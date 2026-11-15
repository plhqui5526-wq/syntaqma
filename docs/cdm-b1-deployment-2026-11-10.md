# B1 — Đã áp dụng thành công vào CSDL ứng dụng

Ngày: **10/11/2026**, múi giờ Việt Nam.

**Kết quả:** Đã áp dụng duy nhất `012_cdm_topics.sql` bằng migration runner hiện có. CSDL ứng dụng có đầy đủ 001–012, không còn pending. Dữ liệu cũ được giữ nguyên, hậu kiểm bắt buộc đạt, backend B1 và frontend hiện tại đã được mở lại. **B2 chưa bắt đầu.**

## 1. Phiên bản và phạm vi

- Backend B1: revision `46f62c3994a11f6792e81f23857ea7f4a0c7c276`, build lại từ source B1 đã kiểm chứng.
- CDM khóa: SHA-256 `b12c484aaf4261433bc5c40fbbee94886940105915eba236c2a11eef271dd862`; bản chốt gốc và bản khóa đều không đổi.
- Checksum 001–011 khớp lock B0; migration 012 khớp `87b0ce9daa0f438e7e4f21e72da34f99d90059124aadb497367f9f7c8eb03474`.
- Không DROP bảng/cột, không xóa dữ liệu nghiệp vụ, không sửa SQL cũ, không force/baseline/reset hoặc restore CSDL ứng dụng.
- Không sửa runtime backend/frontend hoặc các chỉnh sửa giao diện sẵn có. Chỉ cập nhật tài liệu/trạng thái gates B1 sau khi thành công.

## 2. Ngừng ghi và backup

Khi bắt đầu, API/frontend Syntaqma đã tắt. Không có listener trên các cổng ứng dụng, không có tiến trình API/watcher của dự án, không có scheduled task tham chiếu Syntaqma và không có MySQL event trong schema ứng dụng. Rà phần khởi động backend xác nhận không có timer/scheduler/worker ghi nền; module init CSDL chỉ SELECT 1.

Không có connection khác của tài khoản CSDL ứng dụng. Tài khoản này không có quyền PROCESS toàn server, nên không dùng kết quả thiếu quyền đọc `innodb_trx` để khẳng định toàn server trống. Thay vào đó, đã thực sự lấy được **WRITE lock đồng thời trên toàn bộ 46 bảng ứng dụng**, với thời gian chờ giới hạn, rồi nhả khóa. Hàng rào này chờ các giao dịch trước đó trên các bảng kết thúc, kể cả của user khác. Lặp lại kiểm tra tiến trình/kết nối và hàng rào khóa ngay trước migration. Các nguồn ghi ứng dụng vẫn được giữ tắt suốt backup/migration/hậu kiểm.

Khóa này là hàng rào làm cạn giao dịch, không được mô tả thành chế độ read-only toàn MySQL. Không thay quyền tài khoản CSDL, không dừng MySQL và không ảnh hưởng các ứng dụng khác.

Backup mới được chụp lúc **09:08:57 ngày 10/11/2026** (02:08:57 UTC), trước migration ít phút:

- Backup logic đầy đủ 46 bảng, kiểm tra checksum thành công.
- Phục hồi vào CSDL test khác ứng dụng bằng helper có kiểm tra danh tính và quyền sở hữu.
- Schema và toàn bộ giá trị hàng/cột sau phục hồi khớp bản nguồn; 80 FK của schema 011 hợp lệ.
- Bản phục hồi còn được dùng để chạy trước bộ hậu kiểm an toàn và khởi động bản rollback; dữ liệu thử được rollback, sau đó CSDL test được dọn về 0 bảng.
- Backup thật nằm trong `artifacts/verification/cdm-b0/`, được Git bỏ qua; không được đưa vào patch/fixture/Git. Backup logic hiện không mã hóa, nên giữ cục bộ trong vùng riêng có bảo vệ.
- Quyền file backup đã được giới hạn cho tài khoản Windows hiện tại, SYSTEM và Administrators; tắt kế thừa ACL. Sau khi đặt quyền, checksum backup được kiểm tra lại.

## 3. Kết quả migration và dữ liệu

Runner hiện có `runMigrations` trả về `{ applied: 1, baselined: 0 }`. Trước khi gọi, script xác nhận history 001–011 và pending duy nhất 012. Không có migration khác được thực hiện. History 001–011, gồm checksum và thời điểm áp dụng, không đổi; chỉ thêm bản ghi 012 hoàn tất.

Schema sau chuyển đổi khớp baseline đã sinh từ CSDL test:

`d3a7d17937be65c60704823a736b38d92775093c3e3bf4b71b83e6c59825fb0f`

| Dữ liệu | Trước | Sau | Đối chiếu |
| --- | ---: | ---: | --- |
| Tài khoản | 3 | 3 | Toàn bộ giá trị không đổi |
| Hồ sơ | 3 | 3 | Toàn bộ giá trị không đổi |
| Lựa chọn khảo sát | 6 | 6 | Mã, liên kết và timestamp không đổi |
| Phiên đăng nhập | 15 | 15 | Hash, TTL, thu hồi và metadata cũ không đổi |
| Phân công vai trò | 6 | 6 | Toàn bộ giá trị không đổi |
| Nhật ký vai trò | 3 | 3 | Toàn bộ giá trị không đổi |
| Tiến độ bài học | 8 | 8 | JSON/revision/trạng thái và các giá trị khác không đổi |
| Lần trả lời hoạt động | 158 | 158 | Toàn bộ giá trị không đổi |
| Bài nộp viết | 0 | 0 | Không tạo/mất dữ liệu |
| History migration | 11 | 12 | Giữ nguyên 11 hàng cũ; thêm đúng 012 |
| ChuDe | Chưa có | 8 | Bảng mới đúng mã/nhãn |

Phép đối chiếu không chỉ đếm hàng: so checksum của **mọi giá trị được lưu** trong từng bảng. Trong 46 bảng cũ, 45 bảng có dữ liệu hoàn toàn không đổi; bảng thứ 46 là history migration được thêm đúng một hàng. Đã kiểm tra riêng từng hàng history cũ còn nguyên. Không có bảng cũ bị xóa. Đây là mốc so sánh sau hậu kiểm, **trước khi mở lại traffic ghi**.

Catalogue đúng tám mã/nhãn:

| Mã | Nhãn |
| --- | --- |
| CuocSongHangNgay | Bản thân và cuộc sống hằng ngày |
| HocTap | Học tập |
| CongViec | Công việc |
| MoiQuanHe | Con người và các mối quan hệ |
| DuLich | Du lịch và địa điểm |
| CongNghe | Công nghệ |
| CongDong | Môi trường và cộng đồng |
| ChuaXacDinh | Chưa xác định |

81 FK sau migration được kiểm tra không có orphan. Kiểm tra INSERT mã chủ đề không có trong danh mục bị FK từ chối, cặp hồ sơ/chủ đề trùng bị PK từ chối; các statement lỗi nằm trong transaction thử được rollback. Không thử DELETE dữ liệu thật để chứng minh RESTRICT.

## 4. Hậu kiểm trên CSDL ứng dụng

Đã chạy cùng các class/controller/guard/validation B1 được build để triển khai, phục vụ HTTP thật qua một instance NestJS chỉ dành cho kiểm chứng, kết nối **CSDL ứng dụng vừa nâng cấp**. Không thay logic nghiệp vụ hoặc bỏ guard. Mail dùng adapter giả, AI bị chặn.

Để tránh để lại tài khoản/nhật ký thử, toàn bộ ghi thử nằm trong một transaction ngoài và luôn rollback. `DatabaseService` của instance kiểm chứng được cấp một connection cố định; transaction con dùng SAVEPOINT, cấm SQL có thể commit/DDL. Cách này được chạy thử trên bản phục hồi trước migration rồi mới dùng trên ứng dụng.

| Nhóm hậu kiểm | Kết quả |
| --- | --- |
| Khởi động API, đọc lịch sử quyền có sẵn, catalogue Study/Practice | Đạt; response hash trước/sau migration khớp |
| Mở lại tám tiến độ bài học hiện có | Đạt; response state hash trước/sau khớp |
| Đăng ký, mã chủ đề sai/trùng/quá giới hạn, xác minh mail giả, link sai/dùng lại | Đạt |
| Đăng nhập, cookie HttpOnly/SameSite, đọc session/hồ sơ/khảo sát, chặn thiếu quyền | Đạt |
| Cấp và kết thúc quyền trên tài khoản giả, cập nhật quyền trong cùng session, đọc audit | Đạt |
| Chặn tự thu hồi admin và guard quản trị viên cuối | Đạt; phân công admin thật không bị sửa |
| Đọc bài, mở bài và lưu tiến độ của học viên giả | Đạt |
| Đăng xuất, dùng lại cookie đã thu hồi và truy cập hồ sơ sau đăng xuất | Đạt |
| Dữ liệu từ các thao tác thử sau rollback | Không còn; toàn bộ bảng khớp snapshot ngay sau migration |

Guard admin cuối được thử độc lập bằng tài khoản giả: thêm tạm liên kết quyền vận hành cho role giáo viên **bên trong transaction**, dùng nó yêu cầu kết thúc phân công admin hiện có, nhận 409. Liên kết tạm được bỏ trong transaction rồi toàn bộ transaction rollback; phân công admin thật không bị cập nhật. Không đăng nhập bằng mật khẩu của tài khoản thật hoặc gửi thư đến địa chỉ thật.

**Giới hạn chính xác của cách thử:** chứng minh chức năng HTTP/SQL trên schema và dữ liệu ứng dụng, nhưng không tuyên bố đã thử commit độc lập hoặc cạnh tranh nhiều transaction trên dữ liệu thật. Các trường hợp commit, mất kết nối, cạnh tranh đăng ký/phân quyền và admin thu hồi chéo đã được kiểm chứng trước đó trên fixture/CSDL test, giữ nguyên bằng chứng. Các dữ liệu nghiệp vụ không có hàng thực như bài nộp viết không được tuyên bố có lịch sử thật để đối chiếu; fixture cũ vẫn là bằng chứng của các trường hợp đó.

## 5. Frontend và trạng thái chạy

Backend build và frontend build hiện tại đều đạt. Các response đăng ký/login/session/logout thu từ hậu kiểm ứng dụng được đưa qua **chính client accountApi/Zod hiện có**; tám mã/nhãn frontend khớp ChuDe. Bộ kiểm tra này thay fetch bằng response đã thu, không gửi lại request ghi hoặc email.

Chỉ sau khi tất cả hậu kiểm trên đạt, đã mở hai tiến trình ẩn:

- Backend **B1**: `http://localhost:3000`, PID ban đầu `2464`, chạy `apps/api/dist/main.js`.
- Frontend build hiện tại: **http://localhost:5173**, PID ban đầu `7504`, chạy Vite preview; không thay bằng frontend cũ của release rollback.

Đã gọi HTTP thực tế: API session trực tiếp 200/anonymous; trang frontend 200; script build 200; `/api/auth/session` qua frontend proxy 200 và khớp API; catalogue học tập khi chưa đăng nhập bị chặn 401. Log khởi động stderr không có lỗi. Đây là trạng thái lúc kiểm chứng; PID có thể đổi nếu tiến trình được khởi động lại sau này.

Chưa thực hiện khảo sát trực quan toàn bộ UI hoặc gửi SMTP thật trong lượt này; không sửa source/frontend behavior để phục vụ kiểm thử.

## 6. Release rollback và Git

Release rollback độc lập vẫn dựa trên `edc29bfd4108fd84b5d97ca249196044aa0f054a`, chỉ vá sort chủ đề. Đã kiểm tra lại checksum toàn source, build/typecheck lại, lưu checksum các file build và khởi động trên bản phục hồi CSDL ứng dụng. Catalogue, progress và lịch sử đọc qua rollback khớp B1 trước migration. Kiểm chứng schema 012 và việc chuyển session/link xác minh/nhật ký giữa hai backend từ lượt trước vẫn giữ.

- Patch SHA-256: `c534822166ad619b93fcff39b2d9f1f161791e2a58a1a3198cc9e6e0edc5ba27`.
- Release build: `C:/Users/lenovo/syntaqma/apps/api/node_modules/.cache/b1-compatible-rollback-20261110/rollback/apps/api/dist`.
- Hướng dẫn riêng: `C:/Users/lenovo/Documents/Codex/2026-10-30/min/outputs/syntaqma-b1-rollback-compatible-2026-11-10/HUONG-DAN-ROLLBACK.md`.
- **Không cần dùng rollback** trong lần triển khai này. Nếu dùng sau này, chỉ đổi backend, giữ schema 012; không chạy CLI migration cũ.

Git vẫn ở HEAD `46f62c3994a11f6792e81f23857ea7f4a0c7c276`; hai commit B0/B1 đã có từ trước được giữ nguyên. Không tạo commit mới hoặc push. Các chỉnh sửa giao diện sẵn có giữ nguyên byte và không stage.

Các tệp thay đổi có chủ đích trong lượt này chỉ là trạng thái/tài liệu B1:

1. `apps/api/database/cdm-b0/acceptance-gates.json`: bốn gate B1 thành VERIFIED_IN_APPLICATION_DATABASE; 36 gate khác không đổi.
2. `docs/cdm-b1.md`: cập nhật trạng thái áp dụng.
3. `docs/cdm-sync-gates.md`: cập nhật mốc B1.
4. `docs/cdm-b1-deployment-2026-11-10.md`: báo cáo này.

Backup, logs và build riêng bị Git bỏ qua; bằng chứng riêng không chứa hàng dữ liệu thật hoặc raw token. Không đưa tài khoản thật/bí mật vào Git.

## 7. Bằng chứng và điều kiện cho B2

Thư mục bằng chứng:

`C:/Users/lenovo/Documents/Codex/2026-10-30/min/outputs/syntaqma-b1-deployment-2026-11-10/`

- `prepare-result.json`: checksum, trạng thái ngừng ghi, backup/restore, bản rollback và hậu kiểm chạy trước trên bản phục hồi.
- `deployment-result.json`: runner, migration history, so toàn bộ bảng, catalogue/FK và hậu kiểm HTTP thực tế.
- `runtime-start.json`, `runtime-check.json`: phiên bản đang chạy và HTTP frontend/proxy/API.
- `preservation-proof.json`: kiểm tra cuối các tệp ngoài phạm vi, CDM, migration, Git và backup ignore.
- Preflight sau migration: `C:/Users/lenovo/syntaqma/artifacts/verification/cdm-b1/preflight-1794276707802/result.json`, `postApplyChecksPass=true`.

Trường `applicationExecutionAuthorized:false` trong công cụ preflight là nhãn cố định của công cụ chỉ đọc, không phải nguồn ghi phê duyệt hay kết quả triển khai; phê duyệt nằm trong yêu cầu Quí và kết quả áp dụng nằm ở deployment-result.

**Điều kiện tiền nhiệm B1 cho B2 đã đạt.** B2 vẫn cần phê duyệt riêng về phạm vi và các gate định danh/JSON/URL/sessionStorage/tiến độ đang dở; cần backup mới và kế hoạch ngừng ghi phù hợp tại thời điểm B2 thực sự triển khai. Không có bước B2 nào được chạy trong lượt này.
