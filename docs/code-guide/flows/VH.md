# CP02 — VH · Vận hành và kiểm thử

Dự án `C:/Users/lenovo/syntaqma`; mốc CP02-S01 (2026-11-06T07:37:23.497Z). Báo cáo kiểm kê luồng, không thêm chú thích hoặc thay nghiệp vụ. Mã nguồn đầy đủ nằm trong các **phần mã thuộc cùng báo cáo** ở cuối; không dùng liên kết CP01 thay cho việc chụp mã CP02.

Bằng chứng chung: **Đã đọc mã/đối chiếu tĩnh**. Chưa thao tác giao diện/chạy lại test/gọi CSDL/SMTP/Groq trong CP02. “Luồng” là một mục đích/thao tác có kết quả riêng, không phải một trang; các biến thể giống nhau chia sẻ luồng và được liệt kê ở ma trận điều khiển. Điều kiện/quyền phải đọc theo mã hiện tại; vai trò hiển thị không thay cho quyền hoặc công việc được giao.

| Luồng | Mục tiêu | Vai trò/phạm vi |
| --- | --- | --- |
| [VH01](VH.md#vh01) | Kiểm tra môi trường và khởi động phát triển | Người vận hành |
| [VH02](VH.md#vh02) | Xem trạng thái schema/migration | Người vận hành |
| [VH03](VH.md#vh03) | Áp dụng migration hoặc baseline schema khớp | Người vận hành được giao |
| [VH04](VH.md#vh04) | Chuẩn bị danh mục quyền/vai trò/khóa học nền | Người vận hành |
| [VH05](VH.md#vh05) | Kiểm tra/nhập Unit từ JSON nguồn | Người vận hành nội dung |
| [VH06](VH.md#vh06) | Nhập bộ tiêu chí viết nguồn | Người vận hành nội dung |
| [VH07](VH.md#vh07) | Khởi tạo quản trị viên đầu tiên bằng công cụ | Người vận hành |
| [VH08](VH.md#vh08) | Kiểm tra kết nối SMTP | Người vận hành |
| [VH09](VH.md#vh09) | Kiểm tra/đánh giá AI bằng công cụ ngoài luồng website | Người vận hành/đánh giá |
| [VH10](VH.md#vh10) | Build/lint/unit test/định dạng và HTTP smoke | Người phát triển |
| [VH11](VH.md#vh11) | Kiểm thử tích hợp với CSDL thử riêng | Người phát triển |
| [VH12](VH.md#vh12) | Nghiệm thu tổng hợp và demo cục bộ | Người phát triển/người trình diễn |
| [VH13](VH.md#vh13) | Vòng đời kết nối SQL, commit/rollback và dừng API | Hệ thống/người vận hành |
| [VH14](VH.md#vh14) | Các lệnh đã khai báo nhưng chưa có luồng giao diện vận hành | Người phát triển |

<a id="vh01"></a>

## VH01 — Kiểm tra môi trường và khởi động phát triển

**Ai dùng:** Người vận hành. **Điều kiện:** Mở terminal ở đúng repo, cấu hình riêng đã chuẩn bị.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| VH01.01 | Đọc package scripts, kiểm tra toolchain/repo; dev:web và dev:api chạy đúng workspace. | [package.json](../sources/VH-01.md#cp02-f322):1–47<br>[apps/web/package.json](../sources/VH-01.md#cp02-f148):1–33<br>[apps/api/package.json](../sources/VH-01.md#cp02-f055):1–77 |
| VH01.02 | Vite phục vụ web/proxy; Nest bootstrap nghe PORT và giới hạn JSON; DatabaseService khởi tạo pool/kiểm tra trạng thái migration. | [apps/web/vite.config.ts](../sources/VH-01.md#cp02-f287):1–19<br>[apps/api/src/main.ts](../sources/VH-01.md#cp02-f121):1–11<br>[apps/api/src/database/database.service.ts](../sources/VH-01.md#cp02-f104):1–63<br>[apps/api/database/connection.mjs](../sources/VH-01.md#cp02-f024):1–52 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| VH01-N01 | Thiếu biến môi trường/cổng bận/CSDL chưa sẵn sàng → tiến trình lỗi; không phải route 404 của UI. |
| VH01-N02 | CP02 không chạy các lệnh này hoặc đọc .env riêng. |

**Dữ liệu/tác động:** Tiến trình/config và kết nối DB; không phải thao tác trên trang.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** Luồng nền/quy tắc/CLI hoặc được gọi qua luồng khác; không tự tạo một nút chưa có.

<a id="vh02"></a>

## VH02 — Xem trạng thái schema/migration

**Ai dùng:** Người vận hành. **Điều kiện:** Có cấu hình CSDL.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| VH02.01 | Chọn lệnh db:status theo package → cli status; mở kết nối cấu hình. | [apps/api/database/cli.mjs](../sources/VH-01.md#cp02-f023):1–50<br>[apps/api/database/connection.mjs](../sources/VH-01.md#cp02-f024):1–52 |
| VH02.02 | migrationStatus/readMigrations đối chiếu bảng/lịch sử/checksum/pending và in tóm tắt an toàn. | [apps/api/database/migrate.mjs](../sources/VH-01.md#cp02-f036):1–126<br>[apps/api/database/schema.mjs](../sources/VH-01.md#cp02-f050):1–97<br>[apps/api/database/schema-baseline.json](../sources/VH-01.md#cp02-f049):1–49 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| VH02-N01 | Không quản lý bằng SQL hoặc checksum sai → báo trạng thái/lỗi; không tự baseline. |

**Dữ liệu/tác động:** Đọc schema và lịch sử; CP02 không thực thi.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** Luồng nền/quy tắc/CLI hoặc được gọi qua luồng khác; không tự tạo một nút chưa có.

<a id="vh03"></a>

## VH03 — Áp dụng migration hoặc baseline schema khớp

**Ai dùng:** Người vận hành được giao. **Điều kiện:** Đã đối chiếu trạng thái và đúng DB.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| VH03.01 | Chọn db:migrate hoặc db:baseline; runMigrations lấy khóa/đối chiếu schema và lịch sử. | [apps/api/database/cli.mjs](../sources/VH-01.md#cp02-f023):1–50<br>[apps/api/database/migrate.mjs](../sources/VH-01.md#cp02-f036):1–126 |
| VH03.02 | Migrate áp dụng SQL pending theo thứ tự; baseline chỉ ghi nhận khi schema hiện có khớp chuẩn; giữ checksum migration đã áp dụng. | [apps/api/database/schema.mjs](../sources/VH-01.md#cp02-f050):1–97<br>[apps/api/database/schema-baseline.json](../sources/VH-01.md#cp02-f049):1–49<br>[apps/api/database/migrations/001_initial.sql](../sources/VH-02.md#cp02-f037):1–796<br>[apps/api/database/migrations/011_ai_feedback.sql](../sources/VH-02.md#cp02-f047):1–46 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| VH03-N01 | DB không rỗng/schema không khớp/checksum đổi → dừng, không cưỡng ép xóa để chạy. |

**Dữ liệu/tác động:** DDL và lịch sử migration; CP02 chỉ mô tả, không chạy.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** Luồng nền/quy tắc/CLI hoặc được gọi qua luồng khác; không tự tạo một nút chưa có.

<a id="vh04"></a>

## VH04 — Chuẩn bị danh mục quyền/vai trò/khóa học nền

**Ai dùng:** Người vận hành. **Điều kiện:** Migration đã đầy đủ.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| VH04.01 | db:seed kiểm tra managed/pending; seedAccess và seedCourses nạp danh mục. | [apps/api/database/cli.mjs](../sources/VH-01.md#cp02-f023):1–50<br>[apps/api/database/seed.mjs](../sources/VH-02.md#cp02-f051):1–83 |
| VH04.02 | Các khóa/space có nhận diện riêng; dữ liệu nền phục vụ đăng ký và lựa chọn nội dung, không coi là toàn bộ Unit đã nhập. | [apps/api/database/seed.mjs](../sources/VH-02.md#cp02-f051):1–83 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| VH04-N01 | Migration chưa xong → dừng; không tự chạy khi chỉ mở website. |

**Dữ liệu/tác động:** VaiTro/QuyenHan/VaiTroQuyenHan/KhoaHoc nền.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** Luồng nền/quy tắc/CLI hoặc được gọi qua luồng khác; không tự tạo một nút chưa có.

<a id="vh05"></a>

## VH05 — Kiểm tra/nhập Unit từ JSON nguồn

**Ai dùng:** Người vận hành nội dung. **Điều kiện:** Có gói JSON nội dung đã thiết kế.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| VH05.01 | content:check đọc/validate gói Unit; không --apply thì chỉ báo lessons/activities, không kết nối DB. | [apps/api/database/import-unit.mjs](../sources/VH-02.md#cp02-f031):1–232<br>[apps/api/database/content/writing-1-unit-1.json](../sources/VH-03.md#cp02-f027):1–1602 |
| VH05.02 | content:import với --apply mở DB, kiểm tra migrations và importUnit trong transaction; bảo vệ checksum/nội dung/hành trình đã có. | [apps/api/database/import-unit.mjs](../sources/VH-02.md#cp02-f031):1–232 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| VH05-N01 | Đây là công cụ nhập gói JSON, không có trang upload Word/Google Docs tự chuyển mọi nội dung. |
| VH05-N02 | Validation/schema/source đã dùng không cho ghi đè không phù hợp → dừng, giữ dữ liệu. |

**Dữ liệu/tác động:** Nội dung khóa/Unit/bài/hoạt động/đáp án/đề trong SQL nếu apply.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** Luồng nền/quy tắc/CLI hoặc được gọi qua luồng khác; không tự tạo một nút chưa có.

<a id="vh06"></a>

## VH06 — Nhập bộ tiêu chí viết nguồn

**Ai dùng:** Người vận hành nội dung. **Điều kiện:** Schema đầy đủ, có rubric JSON.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| VH06.01 | content:rubric chạy import-writing-rubric trực tiếp; đọc dữ liệu rubric nguồn và kiểm tra cấu trúc. | [apps/api/database/import-writing-rubric.mjs](../sources/VH-04.md#cp02-f032):1–141<br>[apps/api/database/content/paragraph-writing-v1.json](../sources/VH-04.md#cp02-f026):1–63 |
| VH06.02 | Tạo/đối chiếu rubric, tiêu chí/mức và gắn đề khi an toàn; nếu đã có người mở hồ sơ thì cần phiên bản đề mới. | [apps/api/database/import-writing-rubric.mjs](../sources/VH-04.md#cp02-f032):1–141 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| VH06-N01 | Khác content:check, script rubric hiện không có chế độ mặc định chỉ xem; không chạy nó chỉ để đọc tài liệu. |

**Dữ liệu/tác động:** BoTieuChiDanhGia/TieuChiDanhGia/MucDanhGia/DeBaiViet nếu thực thi.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** Luồng nền/quy tắc/CLI hoặc được gọi qua luồng khác; không tự tạo một nút chưa có.

<a id="vh07"></a>

## VH07 — Khởi tạo quản trị viên đầu tiên bằng công cụ

**Ai dùng:** Người vận hành. **Điều kiện:** Tài khoản đã đăng ký/xác minh; chưa từng có quản trị.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| VH07.01 | admin:bootstrap nhận email/lý do; mặc định xem trước, --apply mới ghi. | [apps/api/database/bootstrap-admin.mjs](../sources/VH-04.md#cp02-f022):1–134 |
| VH07.02 | Khóa vai trò/đối tượng, kiểm tra lịch sử quản trị và tạo phân công/audit; cấp thêm quản trị sau đó qua QT03. | [apps/api/database/bootstrap-admin.mjs](../sources/VH-04.md#cp02-f022):1–134 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| VH07-N01 | Đã từng có quản trị → không dùng bootstrap để cấp thêm/phục hồi quyền. |
| VH07-N02 | Chưa xác minh/không đủ lý do/migration thiếu → dừng. |

**Dữ liệu/tác động:** PhanCongVaiTro/NhatKyQuanTriVaiTro khi --apply.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** Luồng nền/quy tắc/CLI hoặc được gọi qua luồng khác; không tự tạo một nút chưa có.

<a id="vh08"></a>

## VH08 — Kiểm tra kết nối SMTP

**Ai dùng:** Người vận hành. **Điều kiện:** SMTP đã cấu hình riêng.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| VH08.01 | mail:check tạo transporter từ biến môi trường; verify kết nối/đăng nhập. | [apps/api/database/mail-check.mjs](../sources/VH-04.md#cp02-f035):1–47 |
| VH08.02 | In trạng thái an toàn và cảnh báo MAIL_FROM nếu thiếu rồi đóng transporter. Script hiện chỉ verify, không gửi thư thử. | [apps/api/database/mail-check.mjs](../sources/VH-04.md#cp02-f035):1–47 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| VH08-N01 | 535/timeout/cấu hình thiếu → lỗi an toàn, không lộ khóa; gửi thư thật thuộc TK05/TK07. |

**Dữ liệu/tác động:** Kết nối SMTP; không CSDL, không gửi mail trong CP02.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** Luồng nền/quy tắc/CLI hoặc được gọi qua luồng khác; không tự tạo một nút chưa có.

<a id="vh09"></a>

## VH09 — Kiểm tra/đánh giá AI bằng công cụ ngoài luồng website

**Ai dùng:** Người vận hành/đánh giá. **Điều kiện:** Có bộ mẫu giả và cấu hình chế độ chạy.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| VH09.01 | ai:check/ai:evaluate đọc args/bộ mẫu/rubric/prompt, kiểm tra gate Free và chế độ live trước khi có thể gọi provider. | [apps/api/database/ai-check.mjs](../sources/VH-04.md#cp02-f013):1–362<br>[apps/api/database/ai-evaluate.mjs](../sources/VH-04.md#cp02-f015):1–321<br>[apps/api/database/content/ai-writing-evaluation-v1.json](../sources/VH-04.md#cp02-f025):1–183 |
| VH09.02 | Chế độ đánh giá quản lý khóa output/budget/kết quả theo từng mẫu, dừng khi lỗi; đây không phải AI chấm bài đang được giao trên UI. | [apps/api/database/ai-evaluate.mjs](../sources/VH-04.md#cp02-f015):1–321 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| VH09-N01 | Không live/thiếu xác nhận/cấu hình → không gọi thật theo kiểm tra của công cụ. |
| VH09-N02 | CP02 không chạy công cụ hoặc mở rộng model AI. |

**Dữ liệu/tác động:** Artifact đánh giá và HTTP provider nếu chủ động chạy live; không công bố feedback học viên.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** Luồng nền/quy tắc/CLI hoặc được gọi qua luồng khác; không tự tạo một nút chưa có.

<a id="vh10"></a>

## VH10 — Build/lint/unit test/định dạng và HTTP smoke

**Ai dùng:** Người phát triển. **Điều kiện:** Có dependencies và môi trường kiểm thử phù hợp.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| VH10.01 | Chọn script build/lint/test/format tương ứng workspace; config Vitest/Vite/Nest/TypeScript xác định source/test. | [package.json](../sources/VH-01.md#cp02-f322):1–47<br>[apps/api/package.json](../sources/VH-01.md#cp02-f055):1–77<br>[apps/web/package.json](../sources/VH-01.md#cp02-f148):1–33<br>[apps/api/vitest.config.ts](../sources/VH-04.md#cp02-f143):1–13<br>[apps/api/vitest.config.e2e.ts](../sources/VH-04.md#cp02-f142):1–11<br>[apps/web/vite.config.ts](../sources/VH-01.md#cp02-f287):1–19 |
| VH10.02 | Test dựng fixture/mock hoặc app HTTP tùy suite; build tạo dist; format có thể thay source nên khác lệnh kiểm tra chỉ đọc. | [apps/api/test/app.e2e-spec.ts](../sources/VH-04.md#cp02-f139):1–49<br>[apps/web/src/test/setup.ts](../sources/VH-04.md#cp02-f283):1–7<br>[apps/api/tsconfig.build.json](../sources/VH-04.md#cp02-f140):1–8 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| VH10-N01 | Test cũ được đọc để hiểu hợp đồng, không gắn nhãn đã chạy lại. |
| VH10-N02 | GET API / trả lời giới thiệu được smoke/e2e sử dụng, không phải homepage Vite. |

**Dữ liệu/tác động:** Đầu ra build/test hoặc source nếu format; CP02 không thực thi.

**HTTP đã nối:** [HTTP010 GET /](../matrices/HTTP.md#http010)

**Điều khiển trong mã:** Luồng nền/quy tắc/CLI hoặc được gọi qua luồng khác; không tự tạo một nút chưa có.

<a id="vh11"></a>

## VH11 — Kiểm thử tích hợp với CSDL thử riêng

**Ai dùng:** Người phát triển. **Điều kiện:** Đúng cấu hình test DB rỗng, không phải DB đang dùng.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| VH11.01 | Chạy suite integration tương ứng; openTestDatabase/context kiểm tra database/khóa/trạng thái trước dựng schema/fixture. | [apps/api/database/connection.mjs](../sources/VH-01.md#cp02-f024):1–52<br>[apps/api/database/integration.mjs](../sources/VH-05.md#cp02-f033):1–214<br>[apps/api/database/acceptance-context.mjs](../sources/VH-05.md#cp02-f009):1–256 |
| VH11.02 | Suite gọi API/nghiệp vụ thật với dữ liệu thử để kiểm tra quyền/snapshot/xung đột/phân công; cleanup theo fixture của chính suite. | [apps/api/database/auth.integration.mjs](../sources/VH-05.md#cp02-f020):1–432<br>[apps/api/database/learning.integration.mjs](../sources/VH-06.md#cp02-f034):1–634<br>[apps/api/database/assignments-migration.integration.mjs](../sources/VH-06.md#cp02-f019):1–274<br>[apps/api/database/acceptance.integration.mjs](../sources/VH-06.md#cp02-f011):1–14 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| VH11-N01 | DB thử đã có dữ liệu/đang bị khóa → dừng thay vì dọn tùy ý. |
| VH11-N02 | Endpoint GET auth/me có test gọi; chưa có accountApi.me/UI gọi trực tiếp. |

**Dữ liệu/tác động:** CSDL thử/fixture, không phải dữ liệu vận hành; CP02 không chạy.

**HTTP đã nối:** [HTTP019 GET /api/auth/me](../matrices/HTTP.md#http019)

**Điều khiển trong mã:** Luồng nền/quy tắc/CLI hoặc được gọi qua luồng khác; không tự tạo một nút chưa có.

<a id="vh12"></a>

## VH12 — Nghiệm thu tổng hợp và demo cục bộ

**Ai dùng:** Người phát triển/người trình diễn. **Điều kiện:** Đã chuẩn bị DB thử và build.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| VH12.01 | verify:demo chạy danh sách build/lint/test/integration, fingerprint nguồn và ghi kết quả; demo:local dựng kịch bản bằng acceptance context. | [tools/verify-demo.mjs](../sources/VH-06.md#cp02-f324):1–219<br>[apps/api/database/demo.mjs](../sources/VH-06.md#cp02-f028):1–153<br>[apps/api/database/acceptance-scenario.mjs](../sources/VH-07.md#cp02-f010):1–370 |
| VH12.02 | Demo phục vụ web/proxy bằng server riêng, AI mặc định tắt hoặc --ai-mock giả lập; có đường dừng demo với header riêng. | [apps/api/database/demo.mjs](../sources/VH-06.md#cp02-f028):1–153 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| VH12-N01 | Route /__demo/stop là của server demo, không phải handler trong 61 endpoint NestJS hoặc route người học. |
| VH12-N02 | Các lệnh demo/test có thể tạo/xóa dữ liệu thử có phạm vi; CP02 không khởi chạy để làm tài liệu. |

**Dữ liệu/tác động:** DB thử, server demo, artifacts; không gửi thư/Groq thật ở CP02.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** Luồng nền/quy tắc/CLI hoặc được gọi qua luồng khác; không tự tạo một nút chưa có.

<a id="vh13"></a>

## VH13 — Vòng đời kết nối SQL, commit/rollback và dừng API

**Ai dùng:** Hệ thống/người vận hành. **Điều kiện:** NestJS/công cụ đang chạy.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| VH13.01 | DatabaseService tạo pool/kiểm tra trạng thái khi module khởi tạo; transaction lấy connection và begin/commit/rollback/release. | [apps/api/src/database/database.service.ts](../sources/VH-01.md#cp02-f104):1–63 |
| VH13.02 | Khi shutdown Nest/công cụ, đóng pool/connection/listener; không giữ transaction chờ Groq hoặc gửi SMTP sau commit. | [apps/api/src/database/database.service.ts](../sources/VH-01.md#cp02-f104):1–63<br>[apps/api/src/main.ts](../sources/VH-01.md#cp02-f121):1–11<br>[apps/api/database/connection.mjs](../sources/VH-01.md#cp02-f024):1–52<br>[apps/api/src/ai-feedback/ai-feedback.service.ts](../sources/VH-07.md#cp02-f065):1–314<br>[apps/api/src/auth/auth.service.ts](../sources/VH-07.md#cp02-f084):1–142 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| VH13-N01 | Exception trong transaction → rollback và release; phản hồi mạng mất sau commit vẫn cần đối chiếu ở luồng gọi. |
| VH13-N02 | Không có lịch cron toàn cục cho dọn phiên/token hoặc nhắc deadline trong source đang kiểm kê; những dọn dẹp hiện có chạy khi request/tool truy cập. |

**Dữ liệu/tác động:** Kết nối/transaction và dữ liệu do nghiệp vụ quyết định.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** Luồng nền/quy tắc/CLI hoặc được gọi qua luồng khác; không tự tạo một nút chưa có.

<a id="vh14"></a>

## VH14 — Các lệnh đã khai báo nhưng chưa có luồng giao diện vận hành

**Ai dùng:** Người phát triển. **Điều kiện:** Đọc package scripts.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| VH14.01 | preview/start:prod/deploy/format/debug/watch/coverage được liệt kê đầy đủ trong ma trận scripts; lựa chọn lệnh là thao tác terminal. | [apps/web/package.json](../sources/VH-01.md#cp02-f148):1–33<br>[apps/api/package.json](../sources/VH-01.md#cp02-f055):1–77 |
| VH14.02 | Phân biệt có tên lệnh với đã cấu hình hosting/triển khai thực tế; CP02 không xác minh dịch vụ deploy bên ngoài hay tự xuất bản website. | [apps/api/nest-cli.json](../sources/VH-07.md#cp02-f054):1–8<br>[apps/web/vite.config.ts](../sources/VH-01.md#cp02-f287):1–19 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| VH14-N01 | Một script tồn tại không chứng minh có trang cấu hình hosting, backup, tính lương hoặc tác vụ tự động trên website. |

**Dữ liệu/tác động:** Cấu hình/công cụ; không gọi từ UI.

**HTTP đã nối:** Không có endpoint độc lập gán cho thao tác này; xem bước nêu request dùng chung hoặc luồng con.

**Điều khiển trong mã:** Luồng nền/quy tắc/CLI hoặc được gọi qua luồng khác; không tự tạo một nút chưa có.

## Các phần mã nguồn đầy đủ của báo cáo VH

| Phần | Tệp / dòng |
| --- | --- |
| [VH-01.md](../sources/VH-01.md) | `package.json` (47 dòng)<br>`apps/web/package.json` (33 dòng)<br>`apps/api/package.json` (77 dòng)<br>`apps/web/vite.config.ts` (19 dòng)<br>`apps/api/src/main.ts` (11 dòng)<br>`apps/api/src/database/database.service.ts` (63 dòng)<br>`apps/api/database/connection.mjs` (52 dòng)<br>`apps/api/database/cli.mjs` (50 dòng)<br>`apps/api/database/migrate.mjs` (126 dòng)<br>`apps/api/database/schema.mjs` (97 dòng)<br>`apps/api/database/schema-baseline.json` (49 dòng) |
| [VH-02.md](../sources/VH-02.md) | `apps/api/database/migrations/001_initial.sql` (796 dòng)<br>`apps/api/database/migrations/011_ai_feedback.sql` (46 dòng)<br>`apps/api/database/seed.mjs` (83 dòng)<br>`apps/api/database/import-unit.mjs` (232 dòng) |
| [VH-03.md](../sources/VH-03.md) | `apps/api/database/content/writing-1-unit-1.json` (1602 dòng) |
| [VH-04.md](../sources/VH-04.md) | `apps/api/database/import-writing-rubric.mjs` (141 dòng)<br>`apps/api/database/content/paragraph-writing-v1.json` (63 dòng)<br>`apps/api/database/bootstrap-admin.mjs` (134 dòng)<br>`apps/api/database/mail-check.mjs` (47 dòng)<br>`apps/api/database/ai-check.mjs` (362 dòng)<br>`apps/api/database/ai-evaluate.mjs` (321 dòng)<br>`apps/api/database/content/ai-writing-evaluation-v1.json` (183 dòng)<br>`apps/api/vitest.config.ts` (13 dòng)<br>`apps/api/vitest.config.e2e.ts` (11 dòng)<br>`apps/api/test/app.e2e-spec.ts` (49 dòng)<br>`apps/web/src/test/setup.ts` (7 dòng)<br>`apps/api/tsconfig.build.json` (8 dòng) |
| [VH-05.md](../sources/VH-05.md) | `apps/api/database/integration.mjs` (214 dòng)<br>`apps/api/database/acceptance-context.mjs` (256 dòng)<br>`apps/api/database/auth.integration.mjs` (432 dòng) |
| [VH-06.md](../sources/VH-06.md) | `apps/api/database/learning.integration.mjs` (634 dòng)<br>`apps/api/database/assignments-migration.integration.mjs` (274 dòng)<br>`apps/api/database/acceptance.integration.mjs` (14 dòng)<br>`tools/verify-demo.mjs` (219 dòng)<br>`apps/api/database/demo.mjs` (153 dòng) |
| [VH-07.md](../sources/VH-07.md) | `apps/api/database/acceptance-scenario.mjs` (370 dòng)<br>`apps/api/src/ai-feedback/ai-feedback.service.ts` (314 dòng)<br>`apps/api/src/auth/auth.service.ts` (142 dòng)<br>`apps/api/nest-cli.json` (8 dòng)<br>`.gitignore` (45 dòng)<br>`apps/api/.env.example` (24 dòng)<br>`apps/api/.gitignore` (3 dòng)<br>`apps/api/.oxlintrc.json` (10 dòng)<br>`apps/api/.prettierrc` (4 dòng) |
| [VH-08.md](../sources/VH-08.md) | `apps/api/database/administration.integration.mjs` (639 dòng)<br>`apps/api/database/ai-check.test.mjs` (220 dòng)<br>`apps/api/database/ai-evaluate.test.mjs` (111 dòng) |
| [VH-09.md](../sources/VH-09.md) | `apps/api/database/ai-feedback.integration.mjs` (950 dòng)<br>`apps/api/database/assignment-fixture.mjs` (82 dòng) |
| [VH-10.md](../sources/VH-10.md) | `apps/api/database/authoring.integration.mjs` (986 dòng) |
| [VH-11.md](../sources/VH-11.md) | `apps/api/database/feedback.integration.mjs` (902 dòng)<br>`apps/api/database/foundation.test.mjs` (62 dòng)<br>`apps/api/database/migrations/002_unit_content.sql` (41 dòng)<br>`apps/api/database/migrations/003_writing_workspace.sql` (13 dòng)<br>`apps/api/database/migrations/004_teacher_feedback.sql` (5 dòng)<br>`apps/api/database/migrations/005_lesson_authoring.sql` (5 dòng)<br>`apps/api/database/migrations/006_writing_authoring.sql` (13 dòng)<br>`apps/api/database/migrations/007_practice_space.sql` (63 dòng)<br>`apps/api/database/migrations/008_work_assignments.sql` (103 dòng)<br>`apps/api/database/migrations/009_learning_activity.sql` (25 dòng)<br>`apps/api/database/migrations/010_staff_learning_access.sql` (7 dòng) |
| [VH-12.md](../sources/VH-12.md) | `apps/api/database/reports.integration.mjs` (630 dòng) |
| [VH-13.md](../sources/VH-13.md) | `apps/api/database/writing-authoring.integration.mjs` (934 dòng)<br>`apps/api/database/writing.integration.mjs` (436 dòng) |
| [VH-14.md](../sources/VH-14.md) | `apps/api/src/administration/administration.controller.ts` (94 dòng)<br>`apps/api/src/administration/administration.module.ts` (11 dòng)<br>`apps/api/src/administration/administration.service.ts` (289 dòng)<br>`apps/api/src/administration/administration.validation.spec.ts` (57 dòng)<br>`apps/api/src/administration/administration.validation.ts` (54 dòng)<br>`apps/api/src/ai-feedback/ai-contract.spec.ts` (155 dòng)<br>`apps/api/src/ai-feedback/ai-contract.ts` (242 dòng)<br>`apps/api/src/ai-feedback/ai-feedback.controller.ts` (51 dòng)<br>`apps/api/src/ai-feedback/ai-feedback.module.ts` (13 dòng)<br>`apps/api/src/ai-feedback/ai-prompt.ts` (27 dòng)<br>`apps/api/src/ai-feedback/groq-feedback.provider.spec.ts` (182 dòng)<br>`apps/api/src/ai-feedback/groq-feedback.provider.ts` (116 dòng)<br>`apps/api/src/app.controller.spec.ts` (24 dòng)<br>`apps/api/src/app.controller.ts` (19 dòng)<br>`apps/api/src/app.module.ts` (33 dòng)<br>`apps/api/src/app.service.ts` (8 dòng) |
| [VH-15.md](../sources/VH-15.md) | `apps/api/src/assignments/assignment.controller.ts` (62 dòng)<br>`apps/api/src/assignments/assignment.module.ts` (11 dòng)<br>`apps/api/src/assignments/assignment.service.ts` (291 dòng)<br>`apps/api/src/assignments/assignment.validation.spec.ts` (36 dòng)<br>`apps/api/src/assignments/assignment.validation.ts` (55 dòng)<br>`apps/api/src/assignments/job-flow.ts` (141 dòng)<br>`apps/api/src/auth/access.guard.ts` (58 dòng)<br>`apps/api/src/auth/auth.config.ts` (28 dòng)<br>`apps/api/src/auth/auth.contracts.ts` (113 dòng)<br>`apps/api/src/auth/auth.controller.ts` (110 dòng)<br>`apps/api/src/auth/auth.module.ts` (31 dòng)<br>`apps/api/src/auth/auth.validation.spec.ts` (61 dòng)<br>`apps/api/src/auth/auth.validation.ts` (203 dòng)<br>`apps/api/src/auth/email-verification.service.ts` (143 dòng)<br>`apps/api/src/auth/legacy-scrypt.ts` (37 dòng) |
| [VH-16.md](../sources/VH-16.md) | `apps/api/src/auth/mail.service.spec.ts` (61 dòng)<br>`apps/api/src/auth/mail.service.ts` (63 dòng)<br>`apps/api/src/auth/password-hasher.service.spec.ts` (45 dòng)<br>`apps/api/src/auth/password-hasher.service.ts` (32 dòng)<br>`apps/api/src/auth/request.guard.ts` (45 dòng)<br>`apps/api/src/auth/session-cookie.spec.ts` (26 dòng)<br>`apps/api/src/auth/session-cookie.ts` (27 dòng)<br>`apps/api/src/auth/session.service.ts` (157 dòng)<br>`apps/api/src/authoring/authoring.controller.ts` (133 dòng)<br>`apps/api/src/authoring/authoring.module.ts` (14 dòng)<br>`apps/api/src/authoring/authoring.service.ts` (336 dòng)<br>`apps/api/src/authoring/authoring.validation.spec.ts` (97 dòng)<br>`apps/api/src/authoring/authoring.validation.ts` (201 dòng) |
| [VH-17.md](../sources/VH-17.md) | `apps/api/src/authoring/publication.ts` (252 dòng)<br>`apps/api/src/database/database.module.ts` (10 dòng)<br>`apps/api/src/feedback/feedback.controller.ts` (67 dòng)<br>`apps/api/src/feedback/feedback.module.ts` (11 dòng)<br>`apps/api/src/feedback/feedback.service.ts` (234 dòng)<br>`apps/api/src/feedback/feedback.validation.ts` (89 dòng)<br>`apps/api/src/learning/catalog.service.spec.ts` (172 dòng)<br>`apps/api/src/learning/catalog.service.ts` (285 dòng)<br>`apps/api/src/learning/grading.spec.ts` (62 dòng)<br>`apps/api/src/learning/grading.ts` (61 dòng)<br>`apps/api/src/learning/learning-activity.ts` (17 dòng)<br>`apps/api/src/learning/learning-space.ts` (9 dòng)<br>`apps/api/src/learning/learning.contracts.ts` (68 dòng) |
| [VH-18.md](../sources/VH-18.md) | `apps/api/src/learning/learning.controller.ts` (105 dòng)<br>`apps/api/src/learning/learning.module.ts` (13 dòng)<br>`apps/api/src/learning/lesson-flow.spec.ts` (100 dòng)<br>`apps/api/src/learning/lesson-flow.ts` (124 dòng)<br>`apps/api/src/learning/progress.service.ts` (285 dòng)<br>`apps/api/src/reports/reports.controller.ts` (66 dòng)<br>`apps/api/src/reports/reports.module.ts` (10 dòng)<br>`apps/api/src/reports/reports.queries.ts` (100 dòng)<br>`apps/api/src/reports/reports.service.ts` (205 dòng)<br>`apps/api/src/reports/reports.validation.spec.ts` (29 dòng)<br>`apps/api/src/reports/reports.validation.ts` (71 dòng)<br>`apps/api/src/writing-authoring/contracts.spec.ts` (97 dòng)<br>`apps/api/src/writing-authoring/contracts.ts` (134 dòng) |
| [VH-19.md](../sources/VH-19.md) | `apps/api/src/writing-authoring/task-content.ts` (85 dòng)<br>`apps/api/src/writing-authoring/task-publication.ts` (124 dòng)<br>`apps/api/src/writing-authoring/writing-authoring.controller.ts` (151 dòng)<br>`apps/api/src/writing-authoring/writing-authoring.module.ts` (14 dòng)<br>`apps/api/src/writing-authoring/writing-authoring.service.ts` (369 dòng)<br>`apps/api/src/writing/writing.controller.ts` (81 dòng)<br>`apps/api/src/writing/writing.module.ts` (12 dòng)<br>`apps/api/src/writing/writing.service.ts` (290 dòng)<br>`apps/api/src/writing/writing.validation.ts` (33 dòng)<br>`apps/api/tsconfig.json` (23 dòng)<br>`apps/web/.gitignore` (24 dòng)<br>`apps/web/.oxlintrc.json` (8 dòng)<br>`apps/web/index.html` (24 dòng)<br>`apps/web/public/favicon.svg` (1 dòng)<br>`apps/web/public/icons.svg` (24 dòng)<br>`apps/web/src/App.css` (0 dòng)<br>`apps/web/src/App.test.tsx` (62 dòng) |
| [VH-20.md](../sources/VH-20.md) | `apps/web/src/App.tsx` (134 dòng)<br>`apps/web/src/features/account/Account.module.css` (119 dòng)<br>`apps/web/src/features/account/Account.test.tsx` (229 dòng)<br>`apps/web/src/features/account/AccountContext.ts` (17 dòng)<br>`apps/web/src/features/account/AccountLayout.tsx` (27 dòng)<br>`apps/web/src/features/account/AccountPage.tsx` (110 dòng)<br>`apps/web/src/features/account/AccountProvider.tsx` (58 dòng)<br>`apps/web/src/features/account/AuthPage.tsx` (225 dòng)<br>`apps/web/src/features/account/SurveyDetails.tsx` (39 dòng)<br>`apps/web/src/features/account/VerificationPage.tsx` (144 dòng)<br>`apps/web/src/features/account/WorkspaceHeader.module.css` (267 dòng) |
| [VH-21.md](../sources/VH-21.md) | `apps/web/src/features/account/WorkspaceHeader.tsx` (205 dòng)<br>`apps/web/src/features/account/api.ts` (52 dòng)<br>`apps/web/src/features/account/sign-in-destination.ts` (31 dòng)<br>`apps/web/src/features/administration/AccountAccess.tsx` (133 dòng)<br>`apps/web/src/features/administration/AccountSearch.tsx` (139 dòng)<br>`apps/web/src/features/administration/Administration.module.css` (251 dòng)<br>`apps/web/src/features/administration/Administration.test.tsx` (341 dòng)<br>`apps/web/src/features/administration/AdministrationWorkspace.tsx` (49 dòng)<br>`apps/web/src/features/administration/RoleAssignmentForm.tsx` (198 dòng) |
| [VH-22.md](../sources/VH-22.md) | `apps/web/src/features/administration/RoleCatalog.tsx` (72 dòng)<br>`apps/web/src/features/administration/RoleEndForm.tsx` (195 dòng)<br>`apps/web/src/features/administration/RoleEvents.tsx` (103 dòng)<br>`apps/web/src/features/administration/api.ts` (111 dòng)<br>`apps/web/src/features/administration/labels.ts` (26 dòng)<br>`apps/web/src/features/assignments/AdministrationHub.tsx` (12 dòng)<br>`apps/web/src/features/assignments/Assignment.test.tsx` (169 dòng)<br>`apps/web/src/features/assignments/AssignmentDetail.tsx` (402 dòng)<br>`apps/web/src/features/assignments/AssignmentWorkspace.tsx` (232 dòng) |
| [VH-23.md](../sources/VH-23.md) | `apps/web/src/features/assignments/api.ts` (116 dòng)<br>`apps/web/src/features/authoring/ActivityEditor.tsx` (277 dòng)<br>`apps/web/src/features/authoring/Authoring.module.css` (154 dòng)<br>`apps/web/src/features/authoring/Authoring.test.tsx` (557 dòng) |
| [VH-24.md](../sources/VH-24.md) | `apps/web/src/features/authoring/AuthoringWorkspace.tsx` (898 dòng)<br>`apps/web/src/features/authoring/api.ts` (156 dòng) |
| [VH-25.md](../sources/VH-25.md) | `apps/web/src/features/feedback/AiFeedback.test.tsx` (544 dòng)<br>`apps/web/src/features/feedback/AiFeedbackPanel.module.css` (113 dòng)<br>`apps/web/src/features/feedback/AiFeedbackPanel.tsx` (475 dòng) |
| [VH-26.md](../sources/VH-26.md) | `apps/web/src/features/feedback/Feedback.test.tsx` (400 dòng)<br>`apps/web/src/features/feedback/PublishedFeedback.tsx` (47 dòng)<br>`apps/web/src/features/feedback/Teacher.module.css` (74 dòng)<br>`apps/web/src/features/feedback/TeacherWorkspace.tsx` (724 dòng) |
| [VH-27.md](../sources/VH-27.md) | `apps/web/src/features/feedback/api.ts` (182 dòng)<br>`apps/web/src/features/home/components/BrandMark.module.css` (14 dòng)<br>`apps/web/src/features/home/components/BrandMark.tsx` (13 dòng)<br>`apps/web/src/features/home/components/ExplorePrompt.module.css` (52 dòng)<br>`apps/web/src/features/home/components/ExplorePrompt.tsx` (23 dòng)<br>`apps/web/src/features/home/components/ExploreSection.module.css` (57 dòng)<br>`apps/web/src/features/home/components/ExploreSection.tsx` (31 dòng)<br>`apps/web/src/features/home/components/HomeExploration.module.css` (152 dòng)<br>`apps/web/src/features/home/components/HomeExploration.tsx` (70 dòng)<br>`apps/web/src/features/home/components/HomeHero.module.css` (21 dòng)<br>`apps/web/src/features/home/components/HomeHero.tsx` (48 dòng)<br>`apps/web/src/features/home/components/StartMenu.module.css` (78 dòng)<br>`apps/web/src/features/home/components/StartMenu.tsx` (45 dòng)<br>`apps/web/src/features/home/components/StartOrb.module.css` (72 dòng)<br>`apps/web/src/features/home/components/StartOrb.tsx` (32 dòng)<br>`apps/web/src/features/home/pages/HomePage.tsx` (37 dòng)<br>`apps/web/src/features/learning/ActivityAnswer.tsx` (96 dòng)<br>`apps/web/src/features/learning/CatalogPage.tsx` (194 dòng)<br>`apps/web/src/features/learning/CourseCatalog.module.css` (154 dòng) |
| [VH-28.md](../sources/VH-28.md) | `apps/web/src/features/learning/CourseCatalog.test.tsx` (159 dòng)<br>`apps/web/src/features/learning/Learning.module.css` (315 dòng)<br>`apps/web/src/features/learning/Learning.test.tsx` (487 dòng)<br>`apps/web/src/features/learning/LearningLayout.tsx` (109 dòng) |
| [VH-29.md](../sources/VH-29.md) | `apps/web/src/features/learning/Lesson.module.css` (536 dòng)<br>`apps/web/src/features/learning/LessonPage.tsx` (580 dòng) |
| [VH-30.md](../sources/VH-30.md) | `apps/web/src/features/learning/LessonTrail.module.css` (285 dòng)<br>`apps/web/src/features/learning/LessonTrail.test.tsx` (100 dòng)<br>`apps/web/src/features/learning/LessonTrail.tsx` (209 dòng)<br>`apps/web/src/features/learning/PracticeEntryPage.tsx` (5 dòng)<br>`apps/web/src/features/learning/WritingTaskPage.tsx` (78 dòng)<br>`apps/web/src/features/learning/api.ts` (169 dòng)<br>`apps/web/src/features/learning/learning-space.ts` (14 dòng)<br>`apps/web/src/features/learning/useLessonTransition.ts` (30 dòng)<br>`apps/web/src/features/onboarding/model/survey-options.ts` (42 dòng)<br>`apps/web/src/features/onboarding/model/survey.ts` (88 dòng)<br>`apps/web/src/features/onboarding/pages/SurveyPage.module.css` (216 dòng) |
| [VH-31.md](../sources/VH-31.md) | `apps/web/src/features/onboarding/pages/SurveyPage.tsx` (275 dòng)<br>`apps/web/src/features/onboarding/storage/onboardingDraftStore.ts` (42 dòng)<br>`apps/web/src/features/reports/ReportSummary.tsx` (174 dòng)<br>`apps/web/src/features/reports/ReportTables.tsx` (394 dòng)<br>`apps/web/src/features/reports/Reports.module.css` (383 dòng) |
| [VH-32.md](../sources/VH-32.md) | `apps/web/src/features/reports/Reports.test.tsx` (395 dòng)<br>`apps/web/src/features/reports/ReportsWorkspace.tsx` (409 dòng)<br>`apps/web/src/features/reports/api.ts` (161 dòng)<br>`apps/web/src/features/staff/EditorArea.tsx` (23 dòng)<br>`apps/web/src/features/staff/Staff.module.css` (30 dòng)<br>`apps/web/src/features/staff/Staff.test.tsx` (169 dòng) |
| [VH-33.md](../sources/VH-33.md) | `apps/web/src/features/staff/StaffLayout.module.css` (259 dòng)<br>`apps/web/src/features/staff/StaffLayout.test.tsx` (149 dòng)<br>`apps/web/src/features/staff/StaffLayout.tsx` (260 dòng)<br>`apps/web/src/features/staff/StaffPage.tsx` (122 dòng)<br>`apps/web/src/features/staff/StaffWork.module.css` (168 dòng)<br>`apps/web/src/features/staff/TeacherArea.tsx` (38 dòng)<br>`apps/web/src/features/staff/areas.ts` (44 dòng)<br>`apps/web/src/features/staff/navigation.test.ts` (107 dòng)<br>`apps/web/src/features/staff/navigation.ts` (127 dòng) |
| [VH-34.md](../sources/VH-34.md) | `apps/web/src/features/writing-authoring/TaskForm.tsx` (399 dòng)<br>`apps/web/src/features/writing-authoring/WritingAuthoring.test.tsx` (457 dòng) |
| [VH-35.md](../sources/VH-35.md) | `apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx` (730 dòng)<br>`apps/web/src/features/writing-authoring/api.ts` (165 dòng)<br>`apps/web/src/features/writing/Writing.module.css` (247 dòng) |
| [VH-36.md](../sources/VH-36.md) | `apps/web/src/features/writing/Writing.test.tsx` (395 dòng)<br>`apps/web/src/features/writing/WritingBrief.tsx` (74 dòng)<br>`apps/web/src/features/writing/WritingDialog.test.tsx` (40 dòng)<br>`apps/web/src/features/writing/WritingDialog.tsx` (61 dòng)<br>`apps/web/src/features/writing/WritingHub.tsx` (83 dòng)<br>`apps/web/src/features/writing/WritingWorkspace.tsx` (312 dòng)<br>`apps/web/src/features/writing/api.ts` (130 dòng)<br>`apps/web/src/features/writing/draft-storage.ts` (50 dòng)<br>`apps/web/src/features/writing/useWritingDraft.ts` (221 dòng)<br>`apps/web/src/features/writing/writing-status.ts` (7 dòng)<br>`apps/web/src/index.css` (0 dòng)<br>`apps/web/src/main.tsx` (10 dòng) |
| [VH-37.md](../sources/VH-37.md) | `apps/web/src/shared/api/request.ts` (70 dòng)<br>`apps/web/src/shared/components/Button.module.css` (111 dòng)<br>`apps/web/src/shared/components/Button.tsx` (31 dòng)<br>`apps/web/src/shared/components/FormControls.module.css` (58 dòng)<br>`apps/web/src/shared/components/FormControls.tsx` (22 dòng)<br>`apps/web/src/shared/components/MetricCard.module.css` (38 dòng)<br>`apps/web/src/shared/components/MetricCard.tsx` (21 dòng)<br>`apps/web/src/shared/components/OrbRings.module.css` (50 dòng)<br>`apps/web/src/shared/components/OrbRings.tsx` (15 dòng)<br>`apps/web/src/shared/components/PublicationTarget.tsx` (16 dòng)<br>`apps/web/src/shared/components/UiFoundation.test.tsx` (84 dòng)<br>`apps/web/src/shared/draft-backup.ts` (51 dòng)<br>`apps/web/src/shared/pages/NoticePage.module.css` (65 dòng)<br>`apps/web/src/shared/pages/NoticePage.tsx` (29 dòng)<br>`apps/web/src/styles/global.css` (63 dòng)<br>`apps/web/tsconfig.app.json` (26 dòng)<br>`apps/web/tsconfig.json` (7 dòng)<br>`apps/web/tsconfig.node.json` (23 dòng) |
| [VH-38.md](../sources/VH-38.md) | `bun.lock` (1064 dòng) |

Đã chụp/nhúng nguồn trước chú thích. Các tệp phụ thuộc nội bộ được đi theo import thường/chỉ kiểu/động, re-export, tài nguyên và cấu hình; thư viện bên ngoài không nhúng. Nhóm VH bổ sung mọi nguồn văn bản trong phạm vi, kể cả test, dữ liệu và CSS chưa thấy dùng. Đây là bộ báo cáo nhiều phần; chỉ gửi trang mục lục luồng không đủ để chat khác đọc code. Số dòng sau chú thích sẽ cập nhật ở CP12.

Chưa làm tại CP02: giải thích từng câu lệnh/hàm, sửa comment, kiểm thử chức năng hoặc triển khai các tính năng còn thiếu. Tiếp theo đọc sâu ở CP12; nếu source đổi phải chụp phiên bản mới, giữ nguyên CP02-S01.

[Danh mục gốc](../CP02-DANH-MUC-LUONG.md) · [Báo cáo CP02](../checkpoints/CP02.md)
