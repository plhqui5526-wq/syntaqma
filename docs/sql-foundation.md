# Nền SQL trực tiếp — bước triển khai đầu tiên

Ngày: 30/10/2026.

## Những gì giữ lại

Giữ nguyên tệp `001_initial.sql` với 38 bảng ứng dụng, các khóa ngoại và chỉ mục. Nội dung mô hình ở hai bản đã được so sánh: chỉ khác năm dòng chú thích mở đầu. Bản SQL đã được chạy trên MySQL thật và đối chiếu với database Syntaqma hiện có.

Bản `C:\Users\lenovo\english-learning-website` chỉ được đọc để đối chiếu. Không chạy seed/migration hay sửa dữ liệu của bản này.

## Những gì thay Prisma

| Việc | Cách thực hiện |
| --- | --- |
| Mô tả cấu trúc | SQL đánh số trong database/migrations |
| Đọc trạng thái | `bun run db:status` |
| Áp dụng thay đổi | `bun run db:migrate` |
| Nhận quản lý database có sẵn | `bun run db:baseline`, chỉ sau khi cấu trúc khớp |
| Tạo dữ liệu quyền nền | `bun run db:seed` |
| Tạo ID khi thêm dữ liệu | `randomUUID()` ở ứng dụng, giữ nguyên các ID cũ |
| Cập nhật thời gian và phiên bản | Ghi rõ trong INSERT/UPDATE |
| Truy vấn | `mysql2/promise`, `execute(sql, values)` |
| Giao dịch | Một connection, beginTransaction → commit hoặc rollback → release |

Migration đã áp dụng thì không sửa nội dung. Tạo tệp đánh số tiếp theo để thay cấu trúc. Checksum chuẩn hóa xuống dòng CRLF/LF, giữ nguyên nội dung còn lại.

MySQL xác nhận từng lệnh DDL ngay lập tức. Nếu migration bị gián đoạn, công cụ giữ dấu chưa hoàn tất và dừng lần chạy sau; cần kiểm tra cấu trúc và khắc phục, không tự giả định rollback đã xóa thay đổi.

## Baseline là gì?

Database hiện có đã chứa bảng, nên không thể chạy CREATE TABLE lần nữa. Baseline ghi nhận cấu trúc này đã tương ứng với các tệp SQL.

Trước khi ghi nhận, công cụ đối chiếu bảng, cột, kiểu dữ liệu, giá trị mặc định, index và khóa ngoại với fingerprint được tạo sau khi chạy SQL trên database kiểm thử trống. Hai bảng lịch sử `_prisma_migrations` và `_SyntaqmaMigration` không được tính vào 38 bảng nghiệp vụ. Lịch sử cũ được giữ nguyên.

Mốc `schema-baseline.json` gắn với checksum migration và metadata MySQL của môi trường đã kiểm tra. Nếu khác phiên bản máy chủ hoặc có migration mới, không sửa fingerprint bằng tay. Có thể tạo lại bằng:

```powershell
bun run --cwd apps/api test:database:integration --write-baseline
```

Chỉ chạy với database kiểm thử riêng và trống. Sau khi tạo lại, xem xét thay đổi cấu trúc trước khi dùng baseline trên dữ liệu cần giữ.

## Vai trò và quyền nền

| Vai trò | Quyền mặc định |
| --- | --- |
| NguoiHoc | HOC_KHOA_HOC |
| GiaoVien | BIEN_SOAN_NOI_DUNG, DANH_GIA_BAI_VIET |
| BienTapVien | KIEM_DUYET_NOI_DUNG |
| QuanTriVien | VAN_HANH_HE_THONG |

Seed chạy trong giao dịch, chỉ thêm phần thiếu. Chạy lại giữ ID, mô tả và các liên kết đã có. Không cấp vai trò cho tài khoản. Quản trị quyền và thu hồi quyền trên phiên đang dùng là công việc của bước tài khoản/phân quyền tiếp theo.

## Cách đọc mã từ phần đã viết

Bắt đầu ở `AuthService.register()`: kiểm tra email → tìm vai trò người học → băm mật khẩu → tạo tài khoản/hồ sơ/chủ đề/phân công trong một giao dịch. Các truy vấn vẫn trực tiếp, có tham số.

Bước này sửa kiểm tra email nhưng giữ tài khoản ở trạng thái `ChoXacMinhEmail`. Chưa giả lập gửi email, chưa tự xác minh và chưa tạo session. Những điểm đó phải giải quyết khi nối API đăng ký/đăng nhập.

Công cụ migration/kiểm tra nằm riêng trong database để luồng nghiệp vụ đăng ký không phải gánh thêm việc quản lý cấu trúc.

Cập nhật 02/11/2026: migration 003_writing_workspace.sql bổ sung bản chụp đề, mã lưu, phiên bản khi nộp; cho phép bài nộp không có tiêu chí và mở rộng nội dung sang MEDIUMTEXT. Giữ 39 bảng ứng dụng. Chỉ áp dụng bằng db:migrate; không sửa migration đã áp dụng. Bộ tiêu chí cũ nhập riêng bằng content:rubric sau khi có Unit 1.

## Cập nhật 09/11/2026 — chỉ chuẩn bị B0

Roadmap đồng bộ CDM B0–B8 đã được giữ làm cơ sở, nhưng hiện chỉ B0 được phép thực hiện. Chưa có migration mới sau 011. Công cụ `cdm:preflight` chỉ đọc; `cdm:backup:verify` phục hồi thử vào vùng test trống được sở hữu, không có tùy chọn restore vào CSDL ứng dụng. Kiểm thử nâng cấp có fixture cũ **có dữ liệu**, không chỉ cài mới.

Tài liệu chi tiết: [B0: khóa CDM, backup/phục hồi, fixture và giới hạn kiểm chứng](C:/Users/lenovo/syntaqma/docs/cdm-b0-preparation.md), [điều kiện B1–B8](C:/Users/lenovo/syntaqma/docs/cdm-sync-gates.md). Các nhận định lịch sử ở phần trên không phải trạng thái triển khai cập nhật của toàn bộ ứng dụng.
