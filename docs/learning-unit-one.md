# Học Writing 1 Unit 1

Ngày triển khai: 31/10/2026. Đây là mốc đầu của P3; Unit 2–9 và phần nộp bài viết chưa triển khai trong mốc này.

## Nội dung đã đưa vào

- Một khóa Writing 1, phiên bản `docx-v4`, một Unit Giới thiệu bản thân.
- Một ngữ liệu dùng chung Meet Bao với đủ 12 câu được đánh số, phần từ vựng và ghi chú nguồn.
- Bảy bài học, 21 hoạt động đọc kiến thức và 56 câu luyện tập có đáp án lấy từ tài liệu Word người dùng cung cấp.
- Các dạng: chọn đáp án, nhận diện, điền chỗ trống, sửa câu, sắp xếp. Nhận diện dùng ô nhập số câu/từ/cụm từ; sắp xếp chọn lần lượt các nhóm và bấm bỏ để xếp lại.
- Một nhiệm vụ viết gắn với Unit, giữ yêu cầu 5–6 câu. Giao diện hiển thị đề và yêu cầu; lưu/nộp/phản hồi bài viết thuộc P4.

Nội dung nằm trong `apps/api/database/content/writing-1-unit-1.json`, có tên tệp Word nguồn, SHA-256 và vị trí khối nguồn. Mật khẩu, khóa SMTP và dữ liệu người dùng không nằm trong gói. Việc tách Word thành gói trong mốc này đã được đối chiếu riêng cho Unit 1, chưa phải tính năng tải Word lên và tự chuyển đổi mọi tài liệu trên website.

## Chạy và nhập nội dung

Từ thư mục gốc dự án:

```text
bun run db:status
bun run db:migrate
bun run db:seed
bun run content:check
bun run content:import
bun run dev:api
bun run dev:web
```

Hai lệnh dev chạy ở hai cửa sổ riêng. Mở http://localhost:5173, đăng nhập, chọn Vào không gian học. Có thể mở trực tiếp `/learn` sau khi đăng nhập.

`content:check` kiểm tra gói, không ghi dữ liệu. `content:import` nhập trong một giao dịch. Chạy lại cùng gói không tạo bản sao; nội dung thay đổi trong cùng phiên bản bị từ chối. Khi cập nhật phải chuẩn bị phiên bản mới với mã nội dung tương ứng, không sửa bài đã có người học.

## SQL và quan hệ

- Giữ nguyên `001_initial.sql`. `002_unit_content.sql` bổ sung NguLieuHocPhan, loại hoạt động, liên kết Unit và yêu cầu số câu của đề viết.
- HocPhan chính là Unit, không tạo thêm một cấp cùng nghĩa.
- Bài học và tiến độ gắn phiên bản nội dung. Ngữ liệu thuộc Unit trong phiên bản khóa học.
- DeBaiViet cho phép chưa có bộ tiêu chí chấm và chưa quy định số từ. Nhiệm vụ nguồn hiện chỉ có đề/yêu cầu số câu; không tạo điểm hoặc thang chấm giả. Khi làm P4 phải kiểm tra chính sách đánh giá trước khi công bố chức năng chấm.
- Database có 39 bảng ứng dụng sau migration này. Dấu đối chiếu cấu trúc được sinh lại từ database kiểm thử đã áp dụng cả hai migration.

## API

| API | Công việc |
| --- | --- |
| GET /api/learning/catalog | Danh sách khóa/Unit/bài, ngữ liệu, nhiệm vụ viết và trạng thái học của tài khoản hiện tại |
| GET /api/learning/lessons/:id | Bài đã công bố và hoạt động công khai; không trả đáp án/chính sách chấm |
| GET /api/learning/writing-tasks/:id | Trang đề viết tạm: mở sau khi hoàn thành các bài trong Unit; chỉ trả đề, yêu cầu và ngữ liệu |
| POST /api/learning/lessons/:id/open | Tạo hoặc đọc lại tiến độ riêng của tài khoản trong phiên bản nội dung |
| POST /api/learning/lessons/:id/progress | Lưu vị trí, xác nhận đọc hoặc gửi câu trả lời; kiểm tra revision và mã lần gửi |

Tất cả API học yêu cầu phiên hợp lệ và quyền HOC_KHOA_HOC. POST kiểm tra nguồn/header của ứng dụng. Không nhận mã người học từ request body. Quyền được tải lại theo phiên; thu hồi vai trò có tác dụng ở yêu cầu kế tiếp.

## Chấm và giữ dữ liệu

Đáp án nằm trong ChinhSachChamDiemHoatDong, tách khỏi noiDungCongKhai. Máy chủ tính đúng/sai và số lượt; không nhận kết quả hoàn thành do client tự khai. Câu đúng được khóa kết quả. Câu sai được đưa về cuối lượt học, sau các hoạt động chưa hoàn thành khác, rồi mới được làm lại; số lần thử không giới hạn trong phiên bản nguồn này. Không tự mở đáp án sau hai lần: tài liệu không quy định chính sách đó.

So sánh văn bản giữ chữ hoa và dấu câu, chuẩn hóa Unicode, dấu nháy thẳng/cong và khoảng trắng thừa. Không bỏ dấu câu hoặc chuyển toàn bộ thành chữ thường vì có bài đang kiểm tra chính các điểm đó. Các biến thể trả lời chưa có trong đáp án nguồn cần được rà soát trước khi bổ sung.

Mọi lần ghi dùng cùng một transaction, khóa tiến độ của tài khoản và kiểm tra revision. Gửi lại đúng mã lần gửi không tăng lượt hoặc revision; cùng mã nhưng nội dung khác và bản lưu cũ trả 409. Giao diện giữ nội dung nhập và cho tải lại tiến độ khi có xung đột. Kết quả, vị trí và số lượt được lưu trong MySQL.

Câu chưa gửi được lưu trong sessionStorage theo tài khoản/bài/phiên bản. Rời trang rồi mở lại trong cùng tab vẫn đọc được bản nháp. Tải lại/đóng trang có cảnh báo khi còn bản nháp. Nếu trình duyệt chặn lưu nháp, giao diện báo rõ để giữ trang mở. Đây chưa phải hoàn tất P9 cho các trình soạn viết, biên soạn và phản hồi.

Hoàn thành bài cần xác nhận đọc và trả lời đúng các câu luyện tập. Hoàn thành bảy bài của Unit 1 không tự đánh dấu hoàn thành toàn bộ Writing 1 hoặc nhiệm vụ viết.

Từ 02/11/2026, màn học hiển thị một hoạt động, có hai chế độ Hoạt động/Ngữ liệu và chia lý thuyết thành đoạn ngắn. Luồng giao diện, hàng đợi câu sai và cách phục hồi tiến độ cũ được ghi trong `lesson-screen.md`.

Danh mục `/learn` hiển thị các orb nhỏ trên lộ trình. Theo quyết định mới của chủ dự án ngày 02/11/2026, hoàn thành bài trước mới mở bài sau, xuyên qua các Unit trong cùng khóa; ba API đọc nội dung/mở/lưu đều kiểm tra quy tắc này. Bài đã hoàn thành vẫn xem lại được; tiến độ cũ được giữ. Chi tiết tại `lesson-trail.md`.

Bổ sung cùng ngày: chọn Writing 1/2/3 trên hàng ngang, mở một lộ trình bên dưới. Nhiệm vụ viết thành stepping stone cuối Unit và dẫn đến `/learn/writing/:id`. Đây chỉ là trang đề, chưa có soạn/lưu/nộp. Writing 2/3 là Sắp ra mắt. Xem `course-selector-and-writing-brief.md`.

## Kiểm tra

```text
bun run test:api
bun run test:web
bun run test:e2e
bun run test:database
bun run test:database:integration
bun run test:auth:integration
bun run test:learning:integration
```

Các kiểm thử tích hợp MySQL dùng TEST_DATABASE_URL hoặc SHADOW_DATABASE_URL riêng, từ chối database có bảng và dọn đúng bảng đã tạo. Không chạy đồng thời các nhóm này vì dùng chung database thử và khóa bảo vệ.

Kiểm thử học đi qua cả bảy bài và đủ năm dạng câu hỏi; kiểm tra gửi trùng, xung đột hai tab, tách tài khoản, thu hồi quyền và không lộ đáp án. Kiểm thử web kiểm tra giữ bản nháp, gửi lại sau lỗi mạng và tương tác sắp xếp bằng nút.

Cập nhật Ưu tiên 2, 02/11/2026: nhiệm vụ viết đã có trình soạn/lưu/khôi phục/nộp/lịch sử; nhập nguyên bộ tiêu chí paragraph-writing-v1 từ mã cũ, giữ nguyên yêu cầu 5–6 câu của Word. Chi tiết và giới hạn tại writing-workspace.md.
