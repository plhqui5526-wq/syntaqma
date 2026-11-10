# Điều kiện thông qua B1–B8 (chuẩn bị ở B0)

Bốn điều kiện B1 đã **ĐẠT TRÊN CSDL THỬ**, với cài mới, nâng cấp có dữ liệu và kiểm chứng API/security/frontend thực tế. B1 chưa áp dụng lên CSDL ứng dụng. 36 điều kiện B2–B8 vẫn **CHƯA KIỂM CHỨNG CHO PHIÊN BẢN ĐÍCH** và chưa được phê duyệt triển khai. Bằng chứng từng gate ở acceptance-gates.json; kết quả và giới hạn ở [tài liệu B1](C:/Users/lenovo/syntaqma/docs/cdm-b1.md).

Trước mỗi nhóm: khóa đúng CDM, kiểm kê lại dữ liệu sống, có backup vừa phục hồi thử, dữ liệu chưa ánh xạ = 0, không thay checksum migration cũ. Với nhóm có đổi API: kiểm tra cả request/response/types/Zod và URL/bản dự phòng cũ. Chỉ so tổng số hàng là không đủ.

## B1

| Ca | Điều kiện phải đạt |
| --- | --- |
| B1-topics — Danh mục và lựa chọn | Seed đúng 8 mã/tên hiện có; giữ mọi cặp hồ sơ/chủ đề trước chuyển đổi; FK không mồ côi; chạy lại không sinh lựa chọn hoặc chủ đề trùng. |
| B1-account-api — API tài khoản | Request đăng ký cũ và response session/survey vẫn qua Zod client; chủ đề sai/trùng/quá 3 bị từ chối; token/hash không xuất hiện trong response. |
| B1-role-history — Lịch sử quyền | Tài khoản đích/vai trò đọc qua phân công cho từng nhật ký bằng dữ liệu cũ; actor và lý do không đổi; vai trò đã kết thúc vẫn đọc được lịch sử. |
| B1-security — Bảo mật phiên | Đăng nhập/đăng xuất/TTL/token dùng lại vẫn đúng; chỉ dừng trường đã bỏ; thu hồi phiên và hash không bị bỏ; quản trị viên cuối vẫn được bảo vệ. |

## B2

| Ca | Điều kiện phải đạt |
| --- | --- |
| B2-identity — Định danh | Mapping theo loại + bài + phiên bản là duy nhất và đảo được; giữ mọi PK/FK hiện có, kể cả chuỗi content:; không tái sinh UUID; HocPhan.maCongKhai giữ nguyên. |
| B2-json — Toàn bộ JSON tiến độ | Đối chiếu tất cả currentActivityId, completedActivityIds, queueOrder, answers keys, readingPositions keys, navigationHistory; mọi giá trị, revision, attempts, đúng/sai và completed giữ nguyên. |
| B2-unfinished — Đang học dở | Chạy ca đang đọc đoạn 2, sai đang chờ Tiếp tục, câu sai đã xuống cuối hàng đợi, câu đúng chưa tiếp tục và bài đã hoàn tất; tiếp tục đúng chỗ sau chuyển đổi/reload. |
| B2-pending — Request đang bay | Mất phản hồi sau commit rồi gửi lại mã cũ/mới cùng requestId không tăng lượt/ghi lịch sử hai lần; revision cũ vẫn báo conflict thích hợp; backend chuẩn hóa ID trước đối chiếu idempotency. |
| B2-urls — URL cũ/mới | URL Learn/Practice mã cũ trỏ đúng PK/cùng phiên bản; query/hash được giữ và course query được ánh xạ riêng; unknown/ambiguous không được chọn đại bài; endpoint cũ không trả dữ liệu sai không gian. |
| B2-storage — sessionStorage | Chuyển key theo account + lesson, map drafts keys trước khi lọc; giữ option/group IDs và câu chưa gửi; ghi/đọc lại thành công mới xem xét bỏ key cũ. Khác version, quota exceeded, JSON lỗi, key mới khác nội dung phải giữ backup cũ và báo đối chiếu. |
| B2-multiple-tabs — Đổi tab/tài khoản/thiết bị | Hai tab mở trước chuyển đổi không ghi đè nhau; cache của account A không nạp cho B; đã lưu server khôi phục ở thiết bị khác; câu chưa gửi không bị tuyên bố đã đồng bộ thiết bị. |
| B2-access — Quyền và xuất bản | Người học tuần tự, staff vào bài và nhiệm vụ viết theo quyền; khóa cũ giữ phiên bản; 4 phiên bản nháp không làm khóa sắp ra mắt thành sẵn sàng; không lộ đáp án. |
| B2-id-domain — Miền dữ liệu ID | Validation chấp nhận toàn miền PK varchar(191), gồm dấu hai chấm, URL encoding và clone IDs; thiếu/không tồn tại vẫn bị từ chối; số câu hỏi/hoạt động không giảm. |

## B3

| Ca | Điều kiện phải đạt |
| --- | --- |
| B3-drafts — Nguồn lưu nháp | Mọi activity JSON cũ chuyển đúng chủ sở hữu/thứ tự/đáp án; cột riêng khớp form; không còn hai nguồn cùng chỉnh sửa cho một trường; timestamp chưa biết không được bịa lịch sử. |
| B3-editing — Chỉnh sửa nguyên tử | Thêm/sửa/xóa/reorder hoạt động không đụng bản đã gửi; lỗi ở một hàng rollback toàn save; retry không nhân hàng; ID thuộc nháp khác bị chặn. |
| B3-submission — Nội dung đã gửi | Đổi tên banChup không đổi từng byte/giá trị nội dung bất biến; giáo viên sửa sau yêu cầu sửa không làm thay đổi lần gửi trước; quyết định gắn đúng lần gửi. |
| B3-publication — Duyệt và xuất bản | Phân công/no-self-review/lock/revision giữ đúng; xuất bản clone nội dung, không đổi tiến độ phiên bản cũ; public API không chứa đáp án. |

## B4

| Ca | Điều kiện phải đạt |
| --- | --- |
| B4-task-fields — Nội dung đề và rubric | Đối chiếu từng đề/hướng dẫn/yêu cầu/giới hạn/rubric/order trước-sau; JSON nháp chỉ nghỉ sau đọc lại bằng nguồn chính có cùng dữ liệu. |
| B4-lineage — Nguồn và kế thừa | Giữ đủ ba FK tự tham chiếu và nguồn bản nháp; noiDungNguonLucTao/noiDungDaGui không lẫn nhau; xung đột nguồn bị chặn khi xuất bản. |
| B4-immutable-source — Nguồn đã được dùng | Import và publication không sửa đề/rubric/ngữ liệu mà hồ sơ hoặc bài nộp cũ đang dùng; chạy import cùng gói không nhân bản; chưa có rubric không tự tạo rubric. |
| B4-rubric-api — Mức đánh giá | Response rubric có ID mức nhất quán với PK; điểm/nhãn/mô tả/thứ tự không đổi; mức trùng điểm không được tự ánh xạ sang hàng đầu; bỏ số version nghiệp vụ không làm mất lịch sử nguồn. |

## B5

| Ca | Điều kiện phải đạt |
| --- | --- |
| B5-frozen-task — Đề cố định | So từng trường anhChupDeBai với nguồn qua FK, bao gồm rubric/criteria IDs và centralText; mọi lệch phải có phương án giữ lịch sử được duyệt trước, không chọn bản mới nhất. |
| B5-submissions — Nhiều lần nộp | Nội dung/dàn ý/timestamp mỗi PhienBanBaiViet và soLanNop không đổi; version thuộc cùng workspace; lần nộp trỏ đúng rubric; retry không sinh bản thứ hai. |
| B5-draft-save — Lưu và khôi phục | Nháp đã được xác nhận lưu đọc lại đúng sau reload/login/thiết bị khác; xung đột không làm mất chữ; bản chưa gửi chỉ được coi là backup cục bộ. |
| B5-api-history — API lịch sử | Learner/teacher/AI đọc cùng nội dung đã nộp; bản nháp học viên sửa sau đó không thay thế bản nộp; response lịch sử/feedback giữ tương thích hoặc có adapter/types/tests được duyệt. |

## B6

| Ca | Điều kiện phải đạt |
| --- | --- |
| B6-feedback-map — Ánh xạ JSON | strengths/priorities/overall giữ nguyên; mỗi item criteria tương ứng đúng cặp đánh giá/tiêu chí và mức; số lượng/text/quote/offset inline khớp; không bỏ item không ánh xạ được. |
| B6-criterion-integrity — Toàn vẹn tiêu chí | MucDanhGia thuộc TieuChiDanhGia; tiêu chí thuộc rubric bài nộp; FK/unique chặn sai mức/sai tiêu chí/trùng kết quả. Không lưu điểm/nhãn độc lập nếu dẫn xuất được. |
| B6-private-published — Riêng tư và lịch sử | Nháp phản hồi chỉ giáo viên đúng phân công thấy; công bố mới học viên thấy; công bố retry chỉ tính KPI một lần; bản đã công bố không bị sửa bởi lần nộp mới. |
| B6-inline — Nhận xét đoạn | ID ổn định khi sửa; xóa đúng hàng của đánh giá; quote và offset khớp nội dung nộp kể cả Unicode; không bịa ngày tạo quá khứ; nội dung chưa bấm Thêm không bị nhận là đã lưu. |
| B6-atomic-ai — Nguyên tử và nguồn AI | Lỗi ghi một bảng con rollback cha/con; hai tab phát hiện conflict; AI không tự ghi/đăng phản hồi; thông tin nguồn hỗ trợ được giữ khi giáo viên chủ động áp dụng. |

## B7

| Ca | Điều kiện phải đạt |
| --- | --- |
| B7-source — Nguồn công việc | Đúng một nguồn theo loai; title/space/course/unit/attempt/submittedAt đọc qua nguồn cố định cho cả ba loại; list/detail/filter/search/pagination khớp dữ liệu cũ. |
| B7-deadlines — Lịch sử thời hạn | Reassign/extend không thay người/hạn tại sự kiện hoàn tất cũ; KPI hai tháng và biên ngày Việt Nam đúng; thời gian chờ từ nộp tách thời gian xử lý từ giao; NULL không đổi thành 0. |
| B7-role-times — Mốc theo vai trò | Chấm viết hoàn tất khi công bố đánh giá; duyệt hoàn tất khi quyết định; publishedAt chỉ cho nội dung thực sự xuất bản; không áp mốc editor cho giáo viên chấm. |
| B7-quota-ai — Quota/AI | FK con trỏ AI không mồ côi, nullable; tạo run trước giữ lượt; timeout/restart giải phóng hợp lệ; không xóa request key/hash/lease/provenance; đổi phân công trong khi chờ ngăn áp kết quả sai. |
| B7-permissions — Phân công và báo cáo | Chỉ admin phân công; người sai vai trò/tự duyệt/tự chấm bị chặn; quyền đã hết không sửa công việc; báo cáo giữ tác giả lịch sử; login không được tính là học. |

## B8

| Ca | Điều kiện phải đạt |
| --- | --- |
| B8-approval — Duyệt thao tác phá hủy | Có danh sách chính xác cột/bảng/index/FK và tác động + đồng ý riêng của Quí; duyệt roadmap hoặc B0 không thay thế phê duyệt DROP. |
| B8-dependencies — Hết phụ thuộc cũ | Đối chiếu cả service, API, FE, CLI, import, fixture và test; không còn reader/writer nguồn nghỉ; adapter URL/cache xử lý xong trước khi bỏ mã cũ. |
| B8-backup — Phục hồi và bảo toàn | Backup mới được tạo và phục hồi kiểm chứng trước áp dụng; snapshot trước/sau khớp theo mapping được duyệt; danh sách chưa ánh xạ phải rỗng; không xóa để làm cho kiểm tra xanh. |
| B8-install-upgrade — Hai đường cài đặt | Cài mới và nâng cấp từ fixture 001-011 có dữ liệu đến đích cho schema tương đương; history migration đúng/checksum bất biến; DDL lỗi không được đánh dấu hoàn tất giả. |
| B8-regression — Toàn luồng | API contract/type/Zod cùng phiên bản; lịch sử và quyền bốn vai trò còn đúng; build/test bị ảnh hưởng và acceptance có bằng chứng; baseline schema sinh từ test chứ không sửa hash bằng tay. |

## Quyết định còn mở trước bước tương ứng

- B3: Quí chốt ranh giới nội dung riêng của BanNhapBaiHoc.noiDungBienSoan khi hoạt động lưu riêng.
- Hoàn tất toàn khóa: chưa có quy tắc được xác nhận; không tự đặt điều kiện cho HanhTrinhHocTap.
- Gợi ý/phản hồi hoạt động: giữ CDM và nơi lưu, chưa tự bổ sung UI khi chưa chốt thao tác.
- B8: phải duyệt riêng các thao tác có thể mất dữ liệu.

Nguồn máy đọc: `C:/Users/lenovo/syntaqma/apps/api/database/cdm-b0/acceptance-gates.json`.
