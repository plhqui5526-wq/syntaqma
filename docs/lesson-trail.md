# Lộ trình bài học bằng orb

Triển khai 02/11/2026 theo yêu cầu chủ dự án. Thay danh sách bài ở `/learn` bằng đường đi tuần tự, uốn nhẹ theo mẫu giữa → phải → giữa → trái tham khảo từ LessonTrail của english-learning-website. Orb dùng lại phần vòng tròn của StartOrb trong dự án mới; không đưa Prisma hoặc phần nghiệp vụ cũ vào.

## Ba trạng thái

| access do API trả về | Hiển thị | Hành vi |
| --- | --- | --- |
| locked | Orb/vòng/số màu xám; Chưa mở | Không bấm mở thông tin hoặc truy cập nội dung |
| available | Unit lẻ xanh dương, Unit chẵn hồng | Bấm orb mở thông tin; bắt đầu hoặc tiếp tục học |
| completed | Orb/vòng/số xanh lá, nền xanh nhạt và dấu kiểm | Xem lại bài đã hoàn thành |

Trạng thái `status` (new/started/completed) vẫn giữ riêng để mô tả tiến độ đã lưu. `access` là quyền vào bài hiện tại, không được suy đoán từ việc có hoặc chưa có tiến độ.

Chủ dự án đã chọn học tuần tự: bài đầu của mỗi khóa được mở khi Sẵn sàng; bài tiếp theo chỉ mở sau khi mọi bài trước nó trong cùng khóa đã hoàn thành. Thứ tự đi qua các Unit dựa trên `HocPhan.thuTu`, rồi `BaiHoc.thuTu`. Sang khóa khác bắt đầu lại chuỗi riêng. Nhiệm vụ viết không được thêm làm điều kiện mở khóa trong thay đổi này.

Bài Bị khóa/Sắp ra mắt vẫn được trả về dưới dạng thông tin danh mục và hiển thị xám. Nó không mở được và chặn bước tiếp theo. Nội dung hoạt động/đáp án của bài không bị đưa vào danh mục. API nội dung, mở bài và lưu tiến độ đều kiểm tra quyền vào bài theo tài khoản và phiên bản khóa học đang theo học; nhập URL hoặc gửi yêu cầu trực tiếp cũng không vượt được khóa.

Tiến độ cũ không bị đặt lại. Bài đã hoàn thành và vẫn Sẵn sàng có thể xem lại, kể cả khi dữ liệu cũ có khoảng trống ở bài trước. Bài đang làm nhưng chưa hoàn thành ở phía sau một khoảng trống sẽ khóa theo quy tắc mới cho đến khi các bài trước hoàn thành; dữ liệu vẫn được giữ.

## Ngoại lệ theo vai trò nhân sự — 04/11/2026

Tài khoản có ít nhất một phân công Quản trị viên, Giáo viên hoặc Biên tập viên đang hiệu lực được vào mọi bài Sẵn sàng trong Study/Practice của phiên bản khóa học đang sử dụng. Kể cả khi tài khoản đồng thời là Người học, vai trò nhân sự vẫn cho phép học không theo thứ tự. Tài khoản chỉ có vai trò Người học tiếp tục học tuần tự. Vai trò chưa bắt đầu, hết hạn hoặc đã kết thúc không tạo ngoại lệ; quyền được kiểm tra lại trên máy chủ khi đọc danh mục/nội dung, mở bài và lưu tiến độ.

Migration `010_staff_learning_access.sql` bổ sung liên kết quyền `HOC_KHOA_HOC` cho ba vai trò nhân sự trên database hiện có. Seed áp dụng cùng liên kết cho cài đặt mới. Không thêm cột tài khoản, không kiểm tra email riêng và không sửa tiến độ để giả lập hoàn thành. Giao diện có sẵn dùng kết quả `access` từ API; bài chưa hoàn thành vẫn mang màu Unit và chỉ chuyển xanh lá khi thực sự hoàn thành. Khi thu hồi hết vai trò nhân sự, tài khoản còn quyền Người học quay về học tuần tự nhưng giữ dữ liệu học đã lưu; tài khoản không còn vai trò có quyền học bị từ chối truy cập.

Ngoại lệ không mở bài Bị khóa/Sắp ra mắt hoặc nội dung chưa xuất bản, không bỏ chấm đáp án và hàng đợi câu sai. Theo điều chỉnh của chủ dự án, nhân sự đang hiệu lực cũng được mở nhiệm vụ viết đã hiển thị trong phiên bản khóa học đã xuất bản mà không phải hoàn thành các bài trong Unit, áp dụng cả Study và Practice. Chỉ người học thông thường còn phải hoàn thành các bài trong Unit trước khi mở nhiệm vụ viết mới. Bản nháp/lịch sử riêng đã tồn tại tiếp tục được giữ và truy cập theo quyền sở hữu như trước, kể cả khi nhiệm vụ viết bị ẩn về sau hoặc tài khoản quay về vai trò Người học; không xóa hoặc khóa mất bài đã viết. Quyền biên soạn, kiểm duyệt và quản trị không được cấp chéo giữa các vai trò. Vì nhân sự nay cũng có quyền học, điều hướng đăng nhập và avatar hiện có tự hiển thị đường vào Study/Practice.

## Vòng tròn và tương tác

`OrbRings.tsx` và CSS đi kèm dùng chung cho hai nơi:

- StartOrb trang chủ: hai vòng, tiếp tục xoay liên tục như trước.
- LessonTrail: orb nhỏ, ba vòng, số bài đứng yên ở tâm. Không có animation chạy vô hạn; hover/focus hoặc chọn orb đổi góc vòng ngoài/giữa/trong theo 360°/−360°/360° trong 600ms. Số bài không quay. Tắt hiệu ứng khi trình duyệt yêu cầu giảm chuyển động.

Bấm orb mở thẻ tên bài, thời lượng, trạng thái và nút vào bài. Có thể đóng bằng nút ×, Escape hoặc bấm ngoài lộ trình. Nút xám không tương tác. Màu được suy ra từ số Unit, nên Unit 3 trở lại xanh dương, Unit 4 trở lại hồng. Bài hoàn thành luôn ưu tiên màu xanh lá.

## Tệp chính

- `apps/web/src/shared/components/OrbRings.tsx` / `.module.css`: phần vòng dùng chung.
- `apps/web/src/features/home/components/StartOrb.tsx` / `.module.css`: tái sử dụng vòng, giữ chuyển động trang chủ.
- `apps/web/src/features/learning/LessonTrail.tsx` / `.module.css`: đường đi, orb nhỏ, ba trạng thái và thẻ vào bài.
- `apps/web/src/features/learning/CatalogPage.tsx`: ghép lộ trình vào từng Unit, giữ ngữ liệu và nhiệm vụ viết.
- `apps/api/src/learning/catalog.service.ts`: danh mục, tính quyền tuần tự và kiểm tra vào bài.
- `apps/api/src/learning/learning.controller.ts`, `progress.service.ts`: áp dụng kiểm tra cho đọc nội dung/mở/lưu.

Không thay schema hoặc gói nội dung. Hiện database chính mới có Unit 1; màu hồng áp dụng khi Unit chẵn được nhập vào.

## Kiểm chứng

Kiểm thử API bao phủ chuỗi qua nhiều Unit, chuỗi độc lập của từng khóa, bài chưa công bố và tiến độ hoàn thành có khoảng trống. Kiểm thử MySQL gọi HTTP thật để kiểm tra khóa nội dung/mở/lưu không tạo tiến độ, mở khóa lần lượt qua 7 bài, giữ quyền xem lại và tách tài khoản. Kiểm thử web bao phủ orb bị vô hiệu hóa, mở/đóng thẻ, Escape/focus, liên kết bắt đầu/xem lại, màu Unit và số vòng dùng chung.

QA trình duyệt dùng database riêng: bài 1.1 hoàn thành, 1.2 mở, còn lại khóa; vào 1.2 từ orb, quay lại thấy Đang học; nhập URL 1.3 bị từ chối; giao diện 390×844 không tràn ngang; StartOrb trang chủ vẫn có hai vòng, animation vô hạn và mở menu. Các yêu cầu thử truy cập bài khóa trả 403 có chủ đích.
