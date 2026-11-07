# CP02 — QT · Quản trị tài khoản và vai trò

Dự án `C:/Users/lenovo/syntaqma`; mốc CP02-S01 (2026-11-06T07:37:23.497Z). Báo cáo kiểm kê luồng, không thêm chú thích hoặc thay nghiệp vụ. Mã nguồn đầy đủ nằm trong các **phần mã thuộc cùng báo cáo** ở cuối; không dùng liên kết CP01 thay cho việc chụp mã CP02.

Bằng chứng chung: **Đã đọc mã/đối chiếu tĩnh**. Chưa thao tác giao diện/chạy lại test/gọi CSDL/SMTP/Groq trong CP02. “Luồng” là một mục đích/thao tác có kết quả riêng, không phải một trang; các biến thể giống nhau chia sẻ luồng và được liệt kê ở ma trận điều khiển. Điều kiện/quyền phải đọc theo mã hiện tại; vai trò hiển thị không thay cho quyền hoặc công việc được giao.

| Luồng | Mục tiêu | Vai trò/phạm vi |
| --- | --- | --- |
| [QT01](QT.md#qt01) | Tìm và chọn tài khoản cần quản lý | Người có VAN_HANH_HE_THONG |
| [QT02](QT.md#qt02) | Xem danh mục vai trò, quyền và phân công cũ | Người có VAN_HANH_HE_THONG |
| [QT03](QT.md#qt03) | Gán vai trò cho tài khoản | Người có VAN_HANH_HE_THONG |
| [QT04](QT.md#qt04) | Kết thúc vai trò và giữ dữ liệu tài khoản | Người có VAN_HANH_HE_THONG |
| [QT05](QT.md#qt05) | Xem nhật ký quản trị theo tài khoản hoặc toàn hệ thống | Người có VAN_HANH_HE_THONG |
| [QT06](QT.md#qt06) | Đối chiếu quyền sau thay đổi hoặc phản hồi thất lạc | Người quản trị/đối tượng |

<a id="qt01"></a>

## QT01 — Tìm và chọn tài khoản cần quản lý

**Ai dùng:** Người có VAN_HANH_HE_THONG. **Điều kiện:** Vào mục Tài khoản và quyền.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| QT01.01 | Nhập email/tên rồi submit Tìm kiếm; chọn tài khoản trong kết quả. | [apps/web/src/features/administration/AccountSearch.tsx](../sources/QT-01.md#cp02-f168):1–139<br>[apps/web/src/features/administration/AdministrationWorkspace.tsx](../sources/QT-01.md#cp02-f171):1–49 |
| QT01.02 | accounts kiểm tra query và đọc danh sách; AccountAccess nạp chi tiết quyền/phân công tài khoản được chọn. | [apps/api/src/administration/administration.controller.ts](../sources/QT-01.md#cp02-f056) · `AdministrationController.accounts`:35–39<br>[apps/api/src/administration/administration.service.ts](../sources/QT-01.md#cp02-f058) · `AdministrationService.accounts`:17–54<br>[apps/web/src/features/administration/AccountAccess.tsx](../sources/QT-01.md#cp02-f167):1–133<br>[apps/api/src/administration/administration.service.ts](../sources/QT-01.md#cp02-f058) · `AdministrationService.account`:105–141 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| QT01-N01 | Query quá dài/mất quyền/mạng lỗi → hiển thị lỗi, cho tìm/kiểm tra lại. |
| QT01-N02 | Tìm tài khoản không thay đổi vai trò. |

**Dữ liệu/tác động:** Đọc TaiKhoan/HoSoNguoiDung/PhanCongVaiTro/quyền.

**HTTP đã nối:** [HTTP001 GET /api/administration/accounts](../matrices/HTTP.md#http001); [HTTP004 GET /api/administration/accounts/:id](../matrices/HTTP.md#http004)

**Điều khiển trong mã:** [UI0040](../matrices/UI.md#ui0040), [UI0041](../matrices/UI.md#ui0041), [UI0042](../matrices/UI.md#ui0042), [UI0043](../matrices/UI.md#ui0043), [UI0044](../matrices/UI.md#ui0044), [UI0045](../matrices/UI.md#ui0045), [UI0046](../matrices/UI.md#ui0046)

<a id="qt02"></a>

## QT02 — Xem danh mục vai trò, quyền và phân công cũ

**Ai dùng:** Người có VAN_HANH_HE_THONG. **Điều kiện:** Ở trang quản trị quyền.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| QT02.01 | RoleCatalog nạp roles; mở summary từng vai trò để xem quyền và mô tả. | [apps/web/src/features/administration/RoleCatalog.tsx](../sources/QT-01.md#cp02-f173):1–72<br>[apps/api/src/administration/administration.service.ts](../sources/QT-01.md#cp02-f058) · `AdministrationService.roles`:76–103 |
| QT02.02 | Xem quyền hiện tại/lịch sử của tài khoản; mở Phân công đã kết thúc nếu có. | [apps/web/src/features/administration/AccountAccess.tsx](../sources/QT-01.md#cp02-f167):1–133<br>[apps/web/src/features/administration/RoleEndForm.tsx](../sources/QT-01.md#cp02-f174):1–195 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| QT02-N01 | Lỗi tải danh mục → bấm Thử tải lại quyền vai trò. |

**Dữ liệu/tác động:** Đọc VaiTro/QuyenHan/VaiTroQuyenHan và phân công.

**HTTP đã nối:** [HTTP003 GET /api/administration/roles](../matrices/HTTP.md#http003)

**Điều khiển trong mã:** [UI0054](../matrices/UI.md#ui0054), [UI0055](../matrices/UI.md#ui0055), [UI0056](../matrices/UI.md#ui0056), [UI0058](../matrices/UI.md#ui0058), [UI0059](../matrices/UI.md#ui0059)

<a id="qt03"></a>

## QT03 — Gán vai trò cho tài khoản

**Ai dùng:** Người có VAN_HANH_HE_THONG. **Điều kiện:** Đã chọn tài khoản hoạt động, xác minh email.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| QT03.01 | Chọn vai trò chưa có, nhập lý do, bấm Gán vai trò để mở dialog; Quay lại không ghi. | [apps/web/src/features/administration/RoleAssignmentForm.tsx](../sources/QT-01.md#cp02-f172):1–198 |
| QT03.02 | Xác nhận → API validate, khóa quyền quản trị/đối tượng và kiểm tra chưa có phân công hiệu lực. | [apps/api/src/administration/administration.controller.ts](../sources/QT-01.md#cp02-f056) · `AdministrationController.assign`:78–93<br>[apps/api/src/administration/administration.service.ts](../sources/QT-01.md#cp02-f058) · `AdministrationService.assign`:231–288<br>[apps/api/src/administration/administration.validation.ts](../sources/QT-01.md#cp02-f060):1–54 |
| QT03.03 | Tạo PhanCongVaiTro và nhật ký; UI tải lại chi tiết/kết quả; tài khoản nhận quyền hiện hành qua session/API. | [apps/web/src/features/administration/AccountAccess.tsx](../sources/QT-01.md#cp02-f167):1–133<br>[apps/api/src/administration/administration.service.ts](../sources/QT-01.md#cp02-f058):1–289 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| QT03-N01 | Vai trò trùng/tài khoản chưa hoạt động/thiếu lý do/đã mất quyền → từ chối, tải lại trước khi thao tác. |
| QT03-N02 | Gán vai trò không giao một bài viết/nội dung cụ thể; việc đó thuộc PC05. |

**Dữ liệu/tác động:** PhanCongVaiTro và NhatKyQuanTriVaiTro.

**HTTP đã nối:** [HTTP006 POST /api/administration/accounts/:id/role-assignments](../matrices/HTTP.md#http006)

**Điều khiển trong mã:** [UI0038](../matrices/UI.md#ui0038), [UI0047](../matrices/UI.md#ui0047), [UI0048](../matrices/UI.md#ui0048), [UI0049](../matrices/UI.md#ui0049), [UI0050](../matrices/UI.md#ui0050), [UI0051](../matrices/UI.md#ui0051), [UI0052](../matrices/UI.md#ui0052), [UI0053](../matrices/UI.md#ui0053)

<a id="qt04"></a>

## QT04 — Kết thúc vai trò và giữ dữ liệu tài khoản

**Ai dùng:** Người có VAN_HANH_HE_THONG. **Điều kiện:** Chọn một phân công đang hiệu lực.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| QT04.01 | Bấm Kết thúc vai trò; nhập lý do trong dialog, Quay lại hủy. | [apps/web/src/features/administration/RoleEndForm.tsx](../sources/QT-01.md#cp02-f174):1–195 |
| QT04.02 | Xác nhận → service kiểm tra phân công/actor; chặn tự kết thúc quyền quản trị của mình và bảo đảm còn quản trị hợp lệ. | [apps/api/src/administration/administration.controller.ts](../sources/QT-01.md#cp02-f056) · `AdministrationController.end`:61–76<br>[apps/api/src/administration/administration.service.ts](../sources/QT-01.md#cp02-f058) · `AdministrationService.end`:143–208 |
| QT04.03 | Đổi phân công DaKetThuc, ghi thời gian/lý do/audit; UI tải lại và vẫn giữ tài khoản/dữ liệu/historical work. | [apps/web/src/features/administration/RoleEndForm.tsx](../sources/QT-01.md#cp02-f174):1–195<br>[apps/web/src/features/administration/AccountAccess.tsx](../sources/QT-01.md#cp02-f167):1–133 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| QT04-N01 | Phân công đã kết thúc/mất quyền → lỗi, Kiểm tra trạng thái phân công/kiểm tra lại tài khoản. |
| QT04-N02 | Không có thao tác xóa tài khoản hoặc xóa bài của nhân sự khi kết thúc vai trò. |

**Dữ liệu/tác động:** PhanCongVaiTro, NhatKyQuanTriVaiTro.

**HTTP đã nối:** [HTTP005 POST /api/administration/accounts/:id/role-assignments/:assignmentId/end](../matrices/HTTP.md#http005)

**Điều khiển trong mã:** [UI0039](../matrices/UI.md#ui0039), [UI0057](../matrices/UI.md#ui0057), [UI0060](../matrices/UI.md#ui0060), [UI0061](../matrices/UI.md#ui0061), [UI0063](../matrices/UI.md#ui0063), [UI0064](../matrices/UI.md#ui0064)

<a id="qt05"></a>

## QT05 — Xem nhật ký quản trị theo tài khoản hoặc toàn hệ thống

**Ai dùng:** Người có VAN_HANH_HE_THONG. **Điều kiện:** Trong quản trị quyền.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| QT05.01 | RoleEvents nạp nhật ký tài khoản đang chọn; bấm Xem toàn bộ/Quay lại nhật ký tài khoản để đổi phạm vi. | [apps/web/src/features/administration/RoleEvents.tsx](../sources/QT-01.md#cp02-f175):1–103 |
| QT05.02 | API kiểm tra accountId tùy chọn và trả sự kiện; nút tải lại thử khi lỗi. | [apps/api/src/administration/administration.controller.ts](../sources/QT-01.md#cp02-f056) · `AdministrationController.events`:41–47<br>[apps/api/src/administration/administration.service.ts](../sources/QT-01.md#cp02-f058) · `AdministrationService.events`:56–74 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| QT05-N01 | Đây là nhật ký vai trò, khác nhật ký phân công công việc và báo cáo KPI tháng. |

**Dữ liệu/tác động:** Đọc NhatKyQuanTriVaiTro.

**HTTP đã nối:** [HTTP002 GET /api/administration/role-events](../matrices/HTTP.md#http002)

**Điều khiển trong mã:** [UI0065](../matrices/UI.md#ui0065), [UI0066](../matrices/UI.md#ui0066)

<a id="qt06"></a>

## QT06 — Đối chiếu quyền sau thay đổi hoặc phản hồi thất lạc

**Ai dùng:** Người quản trị/đối tượng. **Điều kiện:** Đã gán/kết thúc hoặc thao tác báo lỗi.

| Bước | Thao tác/kết quả | Tệp/hàm · dòng trước chú thích |
| --- | --- | --- |
| QT06.01 | Bấm Kiểm tra lại tài khoản/Kiểm tra trạng thái phân công; tải chi tiết thật thay vì suy thành công từ UI. | [apps/web/src/features/administration/AccountAccess.tsx](../sources/QT-01.md#cp02-f167):1–133<br>[apps/web/src/features/administration/RoleEndForm.tsx](../sources/QT-01.md#cp02-f174):1–195 |
| QT06.02 | Nhân sự kiểm tra lại phiên CH07 để thấy quyền mới; công việc không còn người đủ quyền sẽ được quản trị rà bằng hàng chờ attention. | [apps/api/src/auth/session.service.ts](../sources/QT-02.md#cp02-f096):1–157<br>[apps/api/src/assignments/assignment.service.ts](../sources/QT-02.md#cp02-f075):1–291 |

| Nhánh | Điều kiện và kết quả/hướng tiếp tục |
| --- | --- |
| QT06-N01 | Tài khoản cần gán lại vai trò không tự được giao lại mọi công việc; PC06 là thao tác riêng. |

**Dữ liệu/tác động:** Đọc quyền/chi tiết công việc; không tự sửa phân công.

**HTTP đã nối:** [HTTP004 GET /api/administration/accounts/:id](../matrices/HTTP.md#http004)

**Điều khiển trong mã:** [UI0040](../matrices/UI.md#ui0040), [UI0045](../matrices/UI.md#ui0045), [UI0046](../matrices/UI.md#ui0046), [UI0062](../matrices/UI.md#ui0062)

## Các phần mã nguồn đầy đủ của báo cáo QT

| Phần | Tệp / dòng |
| --- | --- |
| [QT-01.md](../sources/QT-01.md) | `apps/web/src/features/administration/AccountSearch.tsx` (139 dòng)<br>`apps/web/src/features/administration/AdministrationWorkspace.tsx` (49 dòng)<br>`apps/api/src/administration/administration.controller.ts` (94 dòng)<br>`apps/api/src/administration/administration.service.ts` (289 dòng)<br>`apps/web/src/features/administration/AccountAccess.tsx` (133 dòng)<br>`apps/web/src/features/administration/RoleCatalog.tsx` (72 dòng)<br>`apps/web/src/features/administration/RoleEndForm.tsx` (195 dòng)<br>`apps/web/src/features/administration/RoleAssignmentForm.tsx` (198 dòng)<br>`apps/api/src/administration/administration.validation.ts` (54 dòng)<br>`apps/web/src/features/administration/RoleEvents.tsx` (103 dòng) |
| [QT-02.md](../sources/QT-02.md) | `apps/api/src/auth/session.service.ts` (157 dòng)<br>`apps/api/src/assignments/assignment.service.ts` (291 dòng)<br>`apps/api/src/auth/access.guard.ts` (58 dòng)<br>`apps/api/src/auth/request.guard.ts` (45 dòng)<br>`apps/api/src/database/database.service.ts` (63 dòng)<br>`apps/api/src/auth/auth.contracts.ts` (113 dòng)<br>`apps/api/src/learning/learning.contracts.ts` (68 dòng)<br>`apps/api/src/assignments/job-flow.ts` (141 dòng)<br>`apps/api/src/assignments/assignment.validation.ts` (55 dòng)<br>`apps/api/src/auth/session-cookie.ts` (27 dòng)<br>`apps/api/src/auth/auth.config.ts` (28 dòng)<br>`apps/web/src/features/staff/StaffWork.module.css` (168 dòng)<br>`apps/web/src/shared/components/Button.tsx` (31 dòng)<br>`apps/web/src/features/administration/api.ts` (111 dòng)<br>`apps/web/src/features/administration/labels.ts` (26 dòng) |
| [QT-03.md](../sources/QT-03.md) | `apps/web/src/features/administration/Administration.module.css` (251 dòng)<br>`apps/web/src/shared/components/FormControls.tsx` (22 dòng)<br>`apps/web/src/shared/api/request.ts` (70 dòng)<br>`apps/web/src/features/writing/WritingDialog.tsx` (61 dòng)<br>`apps/web/src/features/account/AccountContext.ts` (17 dòng)<br>`apps/web/src/features/staff/areas.ts` (44 dòng)<br>`apps/web/src/features/account/api.ts` (52 dòng)<br>`apps/web/src/features/writing/Writing.module.css` (247 dòng)<br>`apps/web/src/shared/components/Button.module.css` (111 dòng)<br>`apps/web/src/shared/components/FormControls.module.css` (58 dòng)<br>`apps/web/src/features/onboarding/model/survey.ts` (88 dòng) |

Đã chụp/nhúng nguồn trước chú thích. Các tệp phụ thuộc nội bộ được đi theo import thường/chỉ kiểu/động, re-export, tài nguyên và cấu hình; thư viện bên ngoài không nhúng. Nhóm VH bổ sung mọi nguồn văn bản trong phạm vi, kể cả test, dữ liệu và CSS chưa thấy dùng. Đây là bộ báo cáo nhiều phần; chỉ gửi trang mục lục luồng không đủ để chat khác đọc code. Số dòng sau chú thích sẽ cập nhật ở CP07.

Chưa làm tại CP02: giải thích từng câu lệnh/hàm, sửa comment, kiểm thử chức năng hoặc triển khai các tính năng còn thiếu. Tiếp theo đọc sâu ở CP07; nếu source đổi phải chụp phiên bản mới, giữ nguyên CP02-S01.

[Danh mục gốc](../CP02-DANH-MUC-LUONG.md) · [Báo cáo CP02](../checkpoints/CP02.md)
