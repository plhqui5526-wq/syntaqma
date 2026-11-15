# B1 — Chủ đề khảo sát, tài khoản, phiên và nhật ký vai trò

Trạng thái ngày 10/11/2026: **B1 đã áp dụng và kiểm chứng thành công trên CSDL ứng dụng; migration 001–012 hoàn tất, không còn pending**. Backend B1 và frontend hiện tại đã hoạt động trở lại. B2 chưa bắt đầu và cần phê duyệt riêng. CDM đã khóa và migration 001–011 giữ nguyên. Xem [báo cáo triển khai B1](./cdm-b1-deployment-2026-11-10.md). Các kết quả thử ở phần dưới là bằng chứng trước triển khai ngày 09/11.

## Thay đổi dữ liệu và mã nguồn

| Nhóm | Thay đổi |
| --- | --- |
| ChuDe | Migration `012_cdm_topics.sql` tạo `ChuDe(maChuDe, tenChuDe)` với đúng 8 mã và nhãn đang dùng trên frontend |
| Lựa chọn khảo sát | Cột vật lý `LuaChonChuDeNguoiDung.chuDe` giữ tên và giá trị, đổi ENUM sang VARCHAR(100) để tham chiếu `ChuDe.maChuDe`. Giữ PK ghép, liên kết hồ sơ và `thoiDiemChon`; thêm FK RESTRICT. Không xóa hoặc tạo lại lựa chọn |
| Validation | Các mã API được lấy từ danh mục server `auth/topics.ts`; parser vẫn chặn mã sai/trùng/quá 3. Trong transaction đăng ký còn kiểm tra các mã thật sự có trong CSDL bằng khóa đọc; thiếu danh mục thì không lưu dở tài khoản |
| Đọc khảo sát | Sau 012, session đọc qua JOIN ChuDe; thứ tự vẫn theo thứ tự ENUM cũ. Không để đổi kiểu sang VARCHAR làm response bị đổi thứ tự theo chữ cái |
| Tương thích mốc 011 | Khi ChuDe chưa tồn tại và 012 chưa từng được ghi vào lịch sử, dùng đường đọc ENUM hiện có. Không tự migrate. Nếu 012 đã ghi/đang dở mà bảng mất, hoặc có lỗi kết nối, phải báo lỗi; không lặng lẽ fallback. Cách này giữ mã B1 tương thích trong thời gian CSDL ứng dụng chờ phê duyệt |
| Nhật ký vai trò | AdministrationService và báo cáo quản trị đọc tài khoản đích/vai trò qua PhanCongVaiTro. Không lọc mất phân công đã kết thúc, giữ actor null và lịch sử |
| Cột nhật ký cũ | Các cột bắt buộc `taiKhoanDoiTuongId/vaiTroId` vẫn giữ nguyên. Writer/CLI lấy chúng bằng INSERT…SELECT từ phân công trong cùng transaction, thay vì coi chúng là nguồn chỉnh sửa độc lập. Chưa DROP hoặc xóa dữ liệu cũ |
| Phiên | Giữ token hash, hạn, thu hồi, cookie và nạp lại quyền mỗi request. Không ghi IP/userAgent vào phiên mới và không cập nhật lanCuoiSuDung khi đọc. Giá trị lịch sử/cột cũ vẫn giữ; phương thức nội bộ vẫn nhận metadata cũ để không làm hỏng caller |
| Frontend | Không sửa component, CSS, route hoặc thiết kế. Chỉ thêm test dùng response HTTP B1 giả đã ghi nhận để chạy qua chính Zod client hiện tại |

## Xác minh phụ thuộc metadata

Đã đối chiếu reader/writer trong phạm vi tài khoản/phiên, bảo vệ request, báo cáo và CLI:

- `userAgent/diaChiIpBam` chỉ được thu thập và ghi ở luồng tạo phiên; không được dùng để ràng buộc token hoặc quyết định quyền. Dừng thu thập không dừng băm mật khẩu hay token.
- `lanCuoiSuDung` được session GET cập nhật, nhưng hạn phiên dùng `thoiDiemHetHan` cố định. Báo cáo đăng nhập dùng MAX(thoiDiemTao), inactive dùng HoatDongHocGanNhat. Không dùng mốc này để gia hạn hoặc tính người học hoạt động.
- AuthRequestGuard vẫn dùng IP request hiện tại cho rate limit. Không thay guard, TTL, revoke, request header/Origin hoặc bảo vệ quản trị viên cuối cùng.
- `khoaDangHieuLuc`, transaction và khóa hàng phân quyền được giữ. Những revision, request key, recovery/lease của phần khác không bị thay đổi.
- Cột `lanCuoiSuDung` cũ vẫn có default ngày tạo từ DDL trước đây; B1 dừng cập nhật mốc đó, không coi default này là bằng chứng người dùng vừa hoạt động. Không xóa dữ liệu để làm cột biến mất khỏi mô hình vật lý.

## Kết quả chạy thực tế

| Bộ kiểm tra | Kết quả |
| --- | --- |
| B1 integration | 24 nhóm đạt, gồm cài mới và nâng 011 có dữ liệu lên 012 |
| Auth integration hiện có | 11 nhóm đạt |
| Administration integration hiện có | 15 nhóm đạt, gồm bảo vệ admin cuối, thu hồi quyền và cạnh tranh ghi |
| Reports integration hiện có | 7 nhóm đạt |
| Validation + catalogue unit | 18 test đạt |
| Client Zod + Account/Verification/Administration frontend | 22 test đạt |
| B0 preparation regression | 11 kiểm tra đạt sau điều chỉnh helper nâng cấp |
| Build/lint | Backend build, frontend build và backend lint đạt |

Có kiểm chứng thực tế: giá trị/timestamp mọi bảng cũ được giữ khi migration; FK mã không tồn tại và trùng cặp hồ sơ/chủ đề bị từ chối; thứ tự response cũ giữ nguyên; lịch sử qua phân công đã kết thúc/actor null đúng; reader không dùng bản chép FK bị cố ý làm sai trong dữ liệu giả.

Đã ngắt một kết nối MySQL thử ngay giữa lần INSERT chủ đề thứ hai: account/profile/topics/role rollback, không gửi thư. Đã hủy HTTP request sau commit trong lúc mail giả đang chờ: gửi lại trả 409, chỉ có một tài khoản pending và có thể resend. Những lỗi này chạy trên cả đường cài mới và nâng cấp.

Tám response API cũ và ba lần mở lại bài học dở từ fixture B0 vẫn khớp sau B1. Response API được chạy qua Zod client thật của frontend. Email/AI dùng adapter giả; không gửi thư hoặc gọi AI thật.

Lượt thử đầu bị guard chặn dọn vì chưa đăng ký ChuDe mới vào danh sách bảng sở hữu. Đã giữ lại, sao lưu và chứng minh schema/tài khoản/bảng lịch sử khớp đúng lượt thử giả, rồi mới dọn vùng đó. Helper nâng cấp nay đăng ký bảng mới trước CREATE; các lần chạy cuối dọn thành công, không nới lỏng guard. Các log thất bại vẫn giữ cục bộ để truy vết, không thay bằng kết quả thành công giả.

## Lệnh kiểm chứng

Từ `C:/Users/lenovo/syntaqma/apps/api`:

```powershell
bun run test:cdm:b1
bun run test -- src/auth/auth.validation.spec.ts src/auth/topic-catalog.spec.ts
bun run lint
bun run cdm:b1:preflight
```

Từ `C:/Users/lenovo/syntaqma/apps/web`:

```powershell
bun run test -- src/features/account/B1Contracts.test.js src/features/account/Account.test.tsx src/features/account/VerificationPage.test.tsx src/features/administration/Administration.test.tsx
bun run build
```

`cdm:b1:preflight` chỉ đọc và không có cờ apply. `cdm:backup:verify` đã được cập nhật để backup cả mốc 011 đang có migration chờ hoặc mốc mới đã đối chiếu baseline, không tự áp dụng phần đang chờ. Backup thật ở `C:/Users/lenovo/syntaqma/artifacts/verification/` bị Git bỏ qua. Fixture/response đưa vào source chỉ chứa dữ liệu giả miền `example.test`, không có cookie/token thô hoặc backup tài khoản thật.

Runner B0 đầy đủ vẫn cố ý khóa ở mốc 011; sau khi thêm 012, dùng runner B1 để kiểm chứng đường nâng cấp đã được phép. Fixture B0 và các checksum gốc không được cập nhật cho khớp một cách giả tạo.

## Quy trình áp dụng lên CSDL thật — đã hoàn thành ngày 10/11/2026

1. Quí phê duyệt riêng việc áp dụng **012_cdm_topics.sql**, không bao gồm DROP cột/bảng hoặc B2. Xác định thời điểm ngừng thao tác ghi ngắn để backup và đối chiếu không bị trộn với hoạt động người dùng.
2. Chạy check CDM/migration, `cdm:b1:preflight`: schema phải khớp 011, pending chỉ có 012, mã chủ đề lạ = 0, nhật ký lệch phân công = 0. Nếu không đạt thì dừng, không tự sửa lịch sử.
3. Chạy `cdm:backup:verify` để có backup mới và phục hồi thử sát lúc áp dụng. Giữ backup thật ở vị trí riêng bị Git bỏ qua; bảo vệ theo chính sách dữ liệu. Tệp hiện là backup logic chưa mã hóa, không đưa vào Git/chat.
4. Triển khai bản API B1 tương thích 011/012 theo quy trình đã duyệt, rồi chạy đúng lệnh migration quản lý phiên bản `bun run db:migrate`. Không baseline/force/reset hoặc chạy lại 001–011. B1 không cung cấp cơ chế tự chạy migration khi API khởi động.
5. Chạy `db:status` và `cdm:b1:preflight`: applied 012, pending rỗng, schema khớp baseline từ test, catalogue đúng 8 mã/nhãn và FK hợp lệ. CSDL nghiệp vụ dự kiến từ 44 lên 45 bảng; các bảng lịch sử quản lý migration vẫn giữ.
6. Đối chiếu trước/sau bằng backup: số lượng, mã và timestamp lựa chọn giữ nguyên; các bảng cũ/tài khoản/quyền/nhật ký/bài nộp không được sửa bởi migration. Chỉ có ChuDe mới, metadata cột/FK thay đổi và marker 012 được thêm. Kiểm tra API khảo sát/session/nhật ký bằng tài khoản hợp lệ theo quy trình đã duyệt.
7. Nếu DDL bị ngắt hoặc có chênh lệch: dừng ghi, giữ marker và bằng chứng, không giả rollback, không tự xóa bảng/cột/marker. Quyết định sửa hoặc phục hồi CSDL hiện tại cần Quí duyệt riêng; không dùng phép restore phá hủy tự động.

Bốn gate B1 đã được đánh dấu VERIFIED_IN_APPLICATION_DATABASE trong `database/cdm-b0/acceptance-gates.json` sau phê duyệt và hậu kiểm thực tế ngày 10/11/2026. 36 gate B2–B8 giữ nguyên trạng thái chưa kiểm chứng. Bản rollback tương thích đã được chuẩn bị riêng; hậu kiểm có ghi trên ứng dụng dùng transaction thử luôn rollback và mail giả, không để lại dữ liệu thử. Chi tiết, giới hạn và bằng chứng nằm trong báo cáo triển khai.
