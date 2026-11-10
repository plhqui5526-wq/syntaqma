# B0 — Chuẩn bị đồng bộ CDM, chưa triển khai B1–B8

Ghi chú cập nhật sau B1: tài liệu này lưu kết quả/phạm vi tại thời điểm chốt B0. B1 sau đó đã được cho phép triển khai và kiểm chứng trên CSDL thử, chưa được áp dụng vào CSDL ứng dụng; xem [B1](C:/Users/lenovo/syntaqma/docs/cdm-b1.md). Fixture 011 và CDM khóa vẫn giữ nguyên. Dùng runner B1 để kiểm chứng phiên bản có 012, thay vì yêu cầu runner B0 cố định 011 chạy migration ngoài phạm vi lịch sử của nó.

Phạm vi được Quí phê duyệt ngày 09/11/2026: chỉ B0. Roadmap B0–B8 được giữ, nhưng B1–B8 chưa được phép triển khai. Không sửa CDM gốc, không tạo migration nghiệp vụ mới, không đổi API hoặc giao diện ứng dụng, không ghi dữ liệu nghiệp vụ vào CSDL hiện tại.

## 1. CDM tham chiếu đã được cố định

- Bản gốc: `C:/Users/lenovo/Documents/Codex/2026-10-30/min/outputs/syntaqma-cdm-chot-2026-11-09/Syntaqma-CDM-chot.cdm`.
- Bản sao nguyên byte phục vụ kiểm chứng: `C:/Users/lenovo/syntaqma/apps/api/database/cdm-b0/Syntaqma-CDM-chot.cdm`.
- SHA-256: `b12c484aaf4261433bc5c40fbbee94886940105915eba236c2a11eef271dd862`.
- 42 thực thể, 225 thuộc tính riêng, 73 quan hệ, 8 sơ đồ. Danh mục cấu trúc và checksum riêng nằm ở `business-structure.json` và `reference-lock.json` cùng thư mục.
- `.gitattributes` đặt hai tệp tham chiếu theo chế độ không chuyển đổi xuống dòng để Git không làm đổi checksum khi checkout trên Windows.

**Đã giải thích được checksum cũ:** tệp `Syntaqma-CDM-chot.cdb` đi kèm có hash `bac55212b8954ffb950d8a6ab16cc988171b65a3b494e6a48dcc0cd0b198ce35`, khớp chính xác hash ban đầu trong báo cáo khảo sát. Đã phân tích cả hai XML và so sánh toàn bộ cây sau khi bỏ đúng collection `ConceptualDiagrams`: chúng giống nhau. Khác biệt nằm trong collection sơ đồ, gồm tọa độ/đường nối, kiểu hiển thị, font và metadata chỉnh sửa sơ đồ. Đây không phải khác biệt thực thể/thuộc tính/quan hệ. Không thể kết luận ai đã lưu những thay đổi hiển thị chỉ từ hai tệp; B0 không sửa hoặc phục hồi đè một bản nào.

Mọi công cụ B0 kiểm tra hash của bản tham chiếu và cấu trúc, đồng thời kiểm tra checksum nguyên trạng 001–011. Có lệch thì dừng; không tự cập nhật lock để bỏ qua lỗi.

## 2. Các lệnh B0

Chạy từ `C:/Users/lenovo/syntaqma/apps/api`:

```powershell
bun run cdm:preflight
bun run cdm:backup:verify
bun run test:cdm:preparation
bun run test:cdm:integration
```

- `cdm:preflight`: chỉ đọc trạng thái/schema/dữ liệu để tạo báo cáo đối chiếu; không chạy migration/seed/import hoặc gọi API nghiệp vụ.
- `cdm:backup:verify`: đọc backup, ghi tệp mới không ghi đè, đọc lại và kiểm tra checksum, phục hồi vào vùng thử được công cụ sở hữu, so sánh schema và mọi giá trị lưu trữ, kiểm tra FK, dọn đúng vùng thử.
- `test:cdm:preparation`: kiểm tra lock, điều kiện từ chối nguy hiểm, checksum backup và các điều kiện bảo toàn ID bằng dữ liệu giả.
- `test:cdm:integration`: dùng fixture cũ có dữ liệu đã đóng băng ở mốc 011, không tạo lại fixture bằng service mới mỗi lần chạy. Không chạy B1–B8. Cần build backend hiện tại để kiểm tra API sau phục hồi.

Chạy kiểm tra bộ nhớ trình duyệt từ `C:/Users/lenovo/syntaqma/apps/web`:

```powershell
bun run test -- src/shared/cdm-b0-storage.test.js
```

Đây là sessionStorage của môi trường jsdom, không truy cập hoặc xóa sessionStorage trình duyệt thật của Quí.

## 3. Đích phục hồi và giới hạn quyền

Không có tham số cho phép restore vào `DATABASE_URL`. Restore chỉ nhận đối tượng sở hữu do công cụ B0 tạo, có kiểm tra `@@server_uuid` và tên CSDL để tránh nhầm localhost/IP hoặc khác chữ hoa/thường.

Công cụ ưu tiên tạo schema thử ngẫu nhiên. Tài khoản MySQL hiện tại không có quyền CREATE DATABASE, nên dùng phương án quyền thấp hơn: CSDL test đã cấu hình (`syntaqma_shadow`) **chỉ khi hoàn toàn trống**, có advisory lock và khác CSDL ứng dụng. Không xóa bảng có sẵn để làm test chạy được. Các lượt thử chạy tuần tự để tránh tranh chấp.

Khi dùng CSDL test có sẵn, công cụ không DROP DATABASE. Nó chỉ dọn các tên bảng đã đăng ký trước thao tác CREATE của chính lượt thử, sau kiểm tra quyền sở hữu, khóa còn được giữ và danh sách bảng. Nếu phát hiện bảng ngoài danh sách, từ chối dọn toàn bộ và báo cần kiểm tra. Các fixture cũ tái sử dụng có kiểm tra database trống và khóa test trước khi tạo bảng; chúng phải tự dọn phần đã tạo, B0 không dọn thay bảng còn lại của tiến trình được ủy quyền. Điều này tránh quét nhầm bảng nếu một test khác chiếm khóa trước. Đây là dọn dữ liệu giả/vùng phục hồi được sở hữu, không phải thao tác xóa CSDL hiện tại.

Nếu tiến trình bị dừng cưỡng bức và còn bảng trong CSDL thử, lần sau phải dừng. Không tự TRUNCATE, reset hay dọn một lượt cũ không còn chứng minh được quyền sở hữu. Khi đó cần xem báo cáo và quyết định xử lý riêng.

## 4. Backup, phục hồi và so sánh

Backup/báo cáo cục bộ nằm dưới `C:/Users/lenovo/syntaqma/artifacts/verification/cdm-b0/`, đã bị Git bỏ qua. `backup.private.json` chứa dữ liệu thật, có thể gồm hash mật khẩu/token và nội dung riêng tư. Không đưa tệp này vào Git, báo cáo công khai hoặc chat. Backup này chưa được mã hóa; trước khi di chuyển/lưu trữ bên ngoài máy phải áp dụng chính sách bảo vệ phù hợp. Chỉ báo cáo số hàng và checksum, không in giá trị hàng.

Phạm vi backup hiện hỗ trợ các bảng InnoDB của dự án, gồm cả lịch sử migration. Đọc bằng transaction REPEATABLE READ + READ ONLY. JSON, datetime/timestamp/date/time, decimal và bigint được lấy dạng văn bản để không bị JavaScript đổi giờ hoặc làm tròn số. Không lấy `.env`. Gặp view/trigger/routine/event, cột sinh hoặc cột nhị phân chưa hỗ trợ thì dừng, không tạo bản sao thiếu mà gọi là đầy đủ. Thay đổi DDL trong lúc đọc cũng làm kiểm tra dừng.

Phục hồi thực sự từ tệp đã ghi xuống đĩa, không chỉ so đối tượng trong bộ nhớ. Kiểm tra:

1. Checksum và định dạng backup đúng, không ghi đè tệp cũ.
2. Schema khớp mốc đã khóa; lịch sử migration giữ tên/checksum/trạng thái/mốc áp dụng.
3. Số hàng và checksum TẤT CẢ giá trị của từng bảng khớp sau khi sắp hàng ổn định; cùng số hàng nhưng đổi nội dung vẫn thất bại.
4. Toàn bộ FK không mồ côi, kể cả FK ghép. Bật lại FOREIGN_KEY_CHECKS không tự kiểm tra dữ liệu đã nạp, vì vậy phải truy vấn kiểm tra riêng.
5. Source được đọc lại trước/sau cửa sổ thử. Nếu có người dùng hoặc tiến trình khác ghi đồng thời thì báo thay đổi quan sát được, không khẳng định sai rằng dữ liệu bất biến hoặc quy lỗi cho công cụ.

Backup logic này không thay thế kế hoạch backup toàn máy chủ hoặc phục hồi đến thời điểm (PITR), chưa kiểm chứng trên môi trường vận hành khác. MySQL DDL có implicit commit: không hứa rollback migration chỉ bằng transaction.

## 5. Nâng cấp CSDL cũ có dữ liệu

Fixture `legacy-011.backup.json` dùng **dữ liệu giả**, được sinh một lần trong B0 bằng các service đang có rồi đóng băng, kèm metadata và phản hồi API mẫu. Nó không chứa dữ liệu tài khoản thật. Không ghi đè fixture tự động; tùy chọn ghi fixture chỉ dùng lúc chuẩn bị ban đầu.

Fixture đã có: học viên/giáo viên/editor/admin, nhiều lần nộp cùng hồ sơ, bài nộp cũ bất biến, phản hồi công bố và phản hồi nháp có tiêu chí/nhận xét đoạn, phân công và giao lại giáo viên, gia hạn, gửi duyệt bài học nhiều lần, yêu cầu sửa/phê duyệt/xuất bản và tiến độ cũ/mới độc lập. Có ba trạng thái học dở: đang đọc, trả lời sai chờ Tiếp tục, câu sai đã xuống cuối hàng đợi.

Hướng nâng cấp được chuẩn bị trong `cdm-b0/upgrade.mjs`: restore fixture 001–011 vào đích thử trống → xác minh lịch sử → chạy migration mới nối tiếp → kiểm tra FK → gọi bộ đối chiếu riêng của bước. Nếu có migration mới mà chưa cung cấp bộ kiểm chứng dữ liệu/API/lịch sử thì từ chối. B0 không cung cấp hoặc chạy migration B1.

Đã thử migration thật trong lịch sử **007→008→009** trên dữ liệu có bài nộp, nhận xét và duyệt nội dung; không chỉ thử cài mới. Cũng đã thử probe DDL lỗi có chủ đích chỉ trong CSDL test: bảng tạo trước lỗi vẫn tồn tại và marker chưa hoàn tất còn nguyên, bộ kiểm tra từ chối coi nó là thành công. Probe không nằm trong thư mục migration ứng dụng và không thay đổi thiết kế CDM.

Các phản hồi API hiện tại được đối chiếu sau phục hồi trên fixture giả; ba trạng thái bài đang học dở cũng được mở lại qua API và so với trạng thái trước backup. So ID, trạng thái, lịch sử, nội dung nhận xét, tiêu chí, người phụ trách, hạn và số lượng. Không so `asOf`, `waitingHours`, `handlingHours` vì phụ thuộc thời điểm quan sát; không được gọi phép so này là kiểm chứng toàn bộ KPI theo thời gian. Fixture có hạn và dữ liệu tháng cụ thể: khi dùng lâu dài phải chạy bộ kiểm chứng có đồng hồ cố định hoặc điều chỉnh kỳ quan sát có kiểm soát, không cập nhật kết quả mong đợi tùy tiện cho xanh.

## 6. B2 chỉ được chuẩn bị kiểm chứng, chưa triển khai

`id-mapping.mjs` là bộ đối chiếu thử nghiệm thuần dữ liệu, không được app import và không truy cập CSDL. Test kiểm tra ánh xạ thuận/ngược, ID không biết/mơ hồ, tiến độ học dở, giữ revision/requestId, không đổi option/group IDs, Learn/Practice URL, bản nháp khác phiên bản và cache ghi thất bại. Kiểm tra jsdom dùng sessionStorage thật của môi trường test; key cũ luôn giữ lại trong B0.

Chưa triển khai adapter URL, migration JSON hay chuyển sessionStorage của website. Chưa kiểm chứng hai tab trình duyệt thật đang mở trong lúc chuyển đổi, request HTTP đang bay qua một đợt triển khai, đăng xuất/đổi tài khoản/thiết bị trên phiên bản B2. Các điều kiện đó vẫn là bắt buộc trước khi thông qua B2.

## 7. Dữ liệu kỹ thuật không được bỏ chỉ vì ngoài CDM

| Nhóm | Dữ liệu/cơ chế cần giữ hoặc thay tương đương | Hậu quả phải ngăn và bằng chứng cần có |
| --- | --- | --- |
| Bảo mật | matKhauBam; token hash; TTL; thoiDiemThuHoi; kiểm tra quyền hiện hành | Không lưu bí mật đọc được, không dùng lại phiên đã thu hồi; không lẫn việc bỏ IP/userAgent với bỏ xác thực |
| Concurrency | revision của tiến độ, nháp bài/đề, hồ sơ viết, đánh giá, phân công; khóa row/transaction | Tab cũ không ghi đè tab mới; conflict giữ dữ liệu đang nhập. Có thể hợp nhất token trùng nghĩa sau chứng minh tương đương, không bỏ cơ chế |
| Idempotency | khoaLanGui/khoaLanLuu/khoaYeuCau; unique request + dữ liệu tương ứng; phienBanChinhSuaKhiNop khi còn chống nộp lặp | Mất phản hồi HTTP/retry không sinh thêm bài nộp, lượt trả lời, quyết định hoặc KPI |
| Quyền hiệu lực | khoaDangHieuLuc hoặc ràng buộc tương đương | Không có hai phân công vai trò hiệu lực trùng nhau; vẫn giữ lịch sử phân công cũ |
| Recovery | bản dự phòng chưa gửi; lease/hetHanXuLy; con trỏ giữ lượt AI; marker migration chưa hoàn tất | Không mất nội dung khi mạng lỗi; không giữ quota vô hạn sau lỗi; không giả migration đã rollback/hoàn tất |
| Truy vết AI | provider/model/prompt/schema/input hash/phienBanPhanCong/usage khi đang phục vụ kiểm tra nguồn và ngân sách | Không áp gợi ý của bài hoặc phân công khác; giáo viên vẫn chịu trách nhiệm công bố; không gọi AI thật trong B0 |
| Lịch sử nghiệp vụ | noiDungDaGui, noiDungNguonLucTao, PhienBanBaiViet.noiDung, nhật ký hạn/người tại sự kiện | Đây không phải UI state và không được thay bằng bản nháp mới nhất; thiếu sẽ làm sai nội dung được duyệt/chấm hoặc KPI lịch sử |

Số phiên bản hiển thị nghiệp vụ, public code đã bỏ, mastery trùng và bản chép ngữ cảnh không tự được đổi nhãn thành “kỹ thuật” để giữ mãi. Chúng thuộc nhóm cần chuyển/đối chiếu ở roadmap đã duyệt về hướng đi. **B0 không xóa cột nào.**

## 8. Điều kiện trước B1

1. Quí phê duyệt riêng B1; phê duyệt B0 không đủ.
2. Lock CDM và checksum 001–011 tiếp tục khớp. Bản gốc không bị sửa trong B0.
3. Kiểm kê lại CSDL thật và backup mới phục hồi thử thành công sát thời điểm áp dụng; không tái dùng số hàng cũ như giả định.
4. Trước khi áp dụng B1 lên CSDL thật (sau khi đã được phép viết B1), bộ test B1 trên fixture 011 có dữ liệu và cài mới phải đạt các gate B1 trong `cdm-sync-gates.md`. Chưa có migration B1 nên hiện không được đánh dấu các gate này đạt; đây là điều kiện áp dụng, không phải khẳng định B0 đã kiểm thử một thay đổi chưa được viết.
5. Chốt thay đổi API nếu có, chuyển lựa chọn chủ đề và đối chiếu nhật ký đúng nguồn; không DROP cột hoặc xóa dữ liệu khi chưa duyệt riêng.

Xem [40 điều kiện thông qua B1–B8](C:/Users/lenovo/syntaqma/docs/cdm-sync-gates.md). Kết quả thực tế của mỗi lượt thử nằm trong báo cáo cục bộ, không thay thế những điều kiện chưa kiểm chứng cho phiên bản đích.
