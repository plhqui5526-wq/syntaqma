# Các trang công việc nhân sự — giao diện giai đoạn 4

Ngày 05/11/2026. Đã triển khai tại `C:\Users\lenovo\syntaqma`.

## Phạm vi hoàn tất

### Điều khiển và trạng thái

Các trang authoring, writing-authoring, feedback, assignments và administration dùng Button/Input/Select/Textarea chung. Không còn thẻ button/input/select/textarea viết trực tiếp trong các tệp trang công việc này; phần thử hoạt động vẫn dùng ActivityAnswer hiện có của màn hình học. Các nút có hover, pressed, focus-visible, disabled và chiều cao tối thiểu 44 px. Nút chính dùng xanh thương hiệu; xác nhận kết thúc vai trò dùng biến thể nguy hiểm. Giữ các điều kiện khóa/busy và thông báo xử lý hiện có, không tự thêm thao tác mạng.

Textarea bổ sung vào FormControls chuyển tiếp nguyên thuộc tính/ref của phần tử gốc, gồm readOnly, disabled, rows, giới hạn và sự kiện chọn đoạn. Các nút gửi form giữ type=submit rõ ràng, đặc biệt nút Gán vai trò trước đây dựa vào mặc định của HTML.

Thêm StaffWork.module.css cho khung, nhãn, fieldset, trạng thái và hộp xác nhận dùng chung. Các trang dùng lớp chung cùng CSS Module riêng; không thêm thư viện giao diện hoặc lớp xử lý nghiệp vụ mới. WritingDialog nhận className tùy chọn; các nút đã dùng Button không còn bị CSS nút cũ trong dialog ghi đè. Cách giữ focus, Escape và bảo vệ bản nháp giữ nguyên.

### Giáo viên — phản hồi bài viết

Bỏ giới hạn editor 950 px. Đề và yêu cầu nằm trong vùng đọc riêng; dưới đó chia hai vùng trên desktop: bài viết/nhận xét đoạn và rubric/phản hồi. Màn hình nhỏ xếp dọc. Nhóm Lưu nháp/Yêu cầu chỉnh sửa/Hoàn thành có khoảng cách và thứ bậc rõ ràng. Bài đã công bố vẫn chỉ đọc, không mở quyền sửa.

### Giáo viên/Biên tập viên — bài học

Bỏ giới hạn workspace 1000 px. Danh sách nháp/bản gửi thành các thẻ có đích khóa/Unit, trạng thái, hạn và nút mở. Thanh chọn không gian/Unit và tạo bài được nhóm riêng.

Trình soạn/đọc bản gửi chia vùng thông tin và ngữ liệu với vùng hoạt động. Giữ thứ tự hoạt động, thêm/xóa/di chuyển, thử trước và đáp án. Kiểm tra cấu trúc cùng hành động gửi/duyệt/xuất bản nằm trong khối xử lý; lịch sử ở khối riêng. Bản gửi, bản xuất bản và bản dự phòng tiếp tục theo quy tắc bất biến hiện có.

### Giáo viên/Biên tập viên — đề viết và tiêu chí

Tách nội dung đề và rubric thành hai cột trên desktop, xếp dọc trên mobile. Giảm padding các fieldset sâu để trường nhập không bị nén. Từng tiêu chí có thể đóng/mở; tiêu chí đầu tiên và tiêu chí mới thêm mở mặc định. Trạng thái đóng/mở được giữ khi sửa tên, tránh tự đóng sau ký tự đầu. Bản xem trước có khung đọc và giới hạn chiều dài dòng văn bản.

Giữ tạo bản kế thừa, nguồn phiên bản, trạng thái không có rubric, các mức/điểm, kiểm tra lỗi, quyết định và lịch sử. Không nhập thêm tiêu chí hoặc thay yêu cầu bài viết.

### Quản trị viên — hàng chờ/phân công

Bảng dùng điều khiển chung và vùng cuộn có tên/focus bằng bàn phím, tiêu đề cột có scope. Chi tiết chia metadata, biểu mẫu cập nhật và lịch sử. Có thông tin rõ khi lịch sử trống. Form không còn bị ép bởi các lớp khung cũ trên điện thoại; người nhận và ngày giờ giữ chiều rộng hữu dụng.

Giữ người đủ quyền, hạn theo giờ Việt Nam, lý do, xác nhận, idempotency, revision và bảo vệ khi rời biểu mẫu. Không thay phân công hiện có hoặc các API/hợp đồng dữ liệu.

### Quản trị viên — tài khoản và quyền

Danh sách tài khoản chiếm phần hẹp hơn, chi tiết/phân quyền chiếm phần rộng hơn. Xếp một cột khi màn hình nhỏ. Nút tìm kiếm/gán vai trò và các nút xác nhận dùng cùng thiết kế; bỏ kiểu primary màu xanh lá cũ, giữ pastel trạng thái thành công. Có khoảng cách rõ giữa kết quả tìm kiếm, quyền, phân công và nhật ký.

Không thay quyền theo vai trò, quy tắc tự kết thúc quyền quản trị, dữ liệu tài khoản hoặc lịch sử.

## Kết quả kiểm tra

- Build web đạt; lint web đạt, không cảnh báo mã. Không còn cảnh báo CSS mới trong bản dựng cuối. Vite còn cảnh báo bundle chính khoảng 507.64 kB trước gzip (154.38 kB gzip), cùng nhóm cảnh báo dung lượng đã có từ giai đoạn trước.
- 114/114 kiểm thử web đạt, 16 tệp. Bao gồm lưu/công bố phản hồi, chọn đoạn, bản nháp/khôi phục/xung đột, gửi/duyệt/xuất bản, phân công, gửi form gán vai trò và chặn kết thúc quyền không hợp lệ. Bổ sung một kiểm thử cho tiêu chí mới vẫn mở khi nhập tên.
- Demo riêng chạy thành công 3 kịch bản API có sẵn trước khi kiểm tra UI; không gửi SMTP.
- Trình duyệt đã đối chiếu Giáo viên, Biên tập viên và Quản trị viên. Tạo và lưu nháp bài học demo có một hoạt động; kết quả đã lưu và kiểm tra cấu trúc 0 vấn đề. Đổi công việc khi chưa lưu vẫn hiện xác nhận; Escape giữ nội dung.
- Đối chiếu giao diện chấm ở 1920/1440/1280/1024/768/390/320 px: clientWidth=scrollWidth tại từng kích thước. Ô bài viết ở 1440 rộng khoảng 517 px; ở 320 rộng khoảng 239 px.
- Đề viết/rubric ở 1440/1024/768/390/320 px không tràn ngang; trường hẹp nhất ở 320 rộng khoảng 214 px. Đóng các tiêu chí chưa xem giảm chiều dài biểu mẫu; vẫn mở lại và sửa được.
- Bản gửi duyệt bài học của Biên tập viên tại 1440/1024/768/390/320 px không tràn ngang. Đã đối chiếu bản xuất bản chỉ đọc và lịch sử.
- Biểu mẫu phân công ở 320: vùng trang clientWidth=scrollWidth=305 px; ô người nhận và datetime-local rộng khoảng 239 px, so với 201.6 px sau giai đoạn 2 và 147.2 px lúc audit ban đầu. Các nút trong biểu mẫu đạt từ 44 px.
- Hộp xác nhận bản nháp ở 320 nằm trong màn hình, các nút cao 44 px trở lên, có nút dài tự xuống dòng; Escape đóng được.
- Trang tài khoản ở 320 không tràn ngang; đã đối chiếu chọn tài khoản và thông tin quyền. Không thực hiện cấp/kết thúc vai trò qua trình duyệt trong lượt QA này; các thao tác đó được bao phủ bởi bộ kiểm thử hiện có.

Ảnh bằng chứng dùng dữ liệu mẫu trong outputs của cuộc trò chuyện: syntaqma-ui-stage-4-feedback.jpg, syntaqma-ui-stage-4-authoring.jpg, syntaqma-ui-stage-4-task.jpg, syntaqma-ui-stage-4-editor.jpg, syntaqma-ui-stage-4-accounts.jpg, syntaqma-ui-stage-4-assignment.jpg và syntaqma-ui-stage-4-assignment-mobile.jpg.

Chưa chạy lại toàn bộ verify:demo cho lần chỉnh UI này. Artifact nghiệm thu tổng hợp cũ được giữ làm lịch sử, không phải bằng chứng cho mã UI hiện tại.

## Còn lại theo kế hoạch

Giai đoạn 5: rà soát learner/account/viết còn lại, màu active của pill học viên, responsive/bàn phím/trạng thái dữ liệu và nghiệm thu tổng thể. Không đồng nghĩa tất cả nút ở toàn bộ website đã được chuyển đổi; giai đoạn 4 tập trung các trang nhân sự.
