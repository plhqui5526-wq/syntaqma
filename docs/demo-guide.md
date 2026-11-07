# Trình bày Syntaqma — bản cục bộ

Chặng F, 04/11/2026. Bản trình bày dùng phần mềm thật, đăng nhập bình thường, API/MySQL thật và dữ liệu mẫu trong database kiểm thử riêng. Không thêm tài khoản mẫu, cấp quyền hoặc đổi tiến độ trên database đang sử dụng.

## Chuẩn bị

1. MySQL đang chạy. Các thư viện đã được cài bằng `bun install` tại thư mục dự án.
2. Giữ nguyên `.env` đang có. `DATABASE_URL` là database thật; `TEST_DATABASE_URL` hoặc cấu hình `SHADOW_DATABASE_URL` hiện có phải là database thử riêng và trống.
3. Đóng bản demo/kiểm thử khác trước khi chạy. Các lệnh từ chối database thử có dữ liệu hoặc đang bị dùng, không tự reset.
4. Tại `C:\Users\lenovo\syntaqma`, chạy:

```powershell
bun run verify:demo
```

Chờ kết quả `passed` ở cuối. Kết quả và từng log nằm trong `artifacts/verification/`. Lệnh dừng ở bước lỗi, không biến bước chưa chạy thành đã đạt. Kiểm tra SMTP thật và gửi email thật không nằm trong lệnh này; luồng tài khoản/xác minh được kiểm thử bằng adapter thư riêng.

## Mở bản trình bày

```powershell
bun run demo:local
```

Lệnh build phần mềm, chuẩn bị dữ liệu mẫu qua các luồng thật, rồi in `Demo sẵn sàng`. Mở đúng địa chỉ:

**http://127.0.0.1:5190/login**

Trang có nhãn **Bản trình bày Syntaqma · Dữ liệu mẫu**. Bản thật vẫn dùng http://localhost:5173. Dùng địa chỉ được in ra để khớp kiểm tra nguồn yêu cầu và tách cookie với localhost.

Mật khẩu chung của các tài khoản mẫu: **Syntaqma-Demo-2026!**. Chúng chỉ tồn tại trong lượt chạy demo, đã được xác minh trong bộ dữ liệu mẫu; không phải tài khoản thật hay mật khẩu của chủ dự án.

| Email | Vai trò / trạng thái ban đầu |
| --- | --- |
| learner.demo@example.test | Người học: xong bài đầu, có thể mở bài 1.2; đã làm một bài Practice minh họa |
| writer.demo@example.test | Người học: xong Unit 1, đã có phản hồi và nộp lại; lượt mới chờ phân công |
| draft.demo@example.test | Người học: xong Unit 1, có bản nháp để trình bày sửa/lưu/nộp |
| teacher.demo@example.test | Giáo viên: đã chấm một lượt, soạn và gửi nội dung; có lịch sử trong Tổng quan |
| teacher2.demo@example.test | Giáo viên khác: dùng để kiểm tra người chưa được giao không truy cập bài |
| editor.demo@example.test | Biên tập viên: đã yêu cầu sửa, phê duyệt và xuất bản bài Practice minh họa |
| editor2.demo@example.test | Biên tập viên khác, chưa được giao nội dung |
| admin.demo@example.test | Quản trị viên: hai hàng chờ, phân công và báo cáo |
| admin2.demo@example.test | Quản trị viên thứ hai để thử thao tác quản trị độc lập |

Đăng xuất trước khi đổi tài khoản. Các tab trong cùng trình duyệt dùng chung cookie, vì vậy không coi mỗi tab là một người dùng khác. Có thể dùng các hồ sơ trình duyệt riêng nếu muốn mở nhiều vai trò đồng thời.

## Kịch bản trình bày khoảng 10–15 phút

### 1. Học viên và lộ trình

Đăng nhập `learner.demo@example.test`. Mở Study, chọn Writing 1, mở bài 1.2. Cho thấy mỗi lần chỉ có một hoạt động, đổi Hoạt động/Ngữ liệu, nhập/trả lời và tiếp tục. Một câu sai phải được đưa xuống cuối bài để làm lại. Chuyển qua Practice và quay lại Study; hai lộ trình có màu và tiến độ riêng.

Bấm avatar để xem email, khảo sát mẫu và đăng xuất. Bản trình bày khởi đầu đã hoàn thành bài 1.1 qua chính API tiến độ, gồm một câu trả lời sai rồi làm lại. Không có nút bỏ qua chấm điểm trong phần mềm.

### 2. Lưu và nộp bài viết

Đăng nhập `draft.demo@example.test`. Mở nhiệm vụ viết cuối Unit 1 hoặc Bài viết của tôi. Sửa dàn ý/nội dung, chờ trạng thái lưu thành công rồi tải lại để thấy bản nháp còn nguyên. Khi muốn tạo thêm bài cho giáo viên, nộp bài và kiểm tra trạng thái chờ phản hồi/phân công.

Đề Unit 1 giữ yêu cầu 5–6 câu và bộ tiêu chí đã nhập từ bản cũ. Nội dung mẫu không thay đổi đề hoặc tiêu chí thật của gói Unit 1.

### 3. Quản trị viên giao việc

Đăng nhập `admin.demo@example.test`. Chọn Vận hành → Phân công công việc.

- Bài viết cần chấm: đã có lượt nộp lại của `writer.demo@example.test`. Mở đúng người/lượt, chọn giáo viên, đặt hạn trong tương lai, nhập lý do, kiểm tra và xác nhận.
- Nội dung cần duyệt: có **DEMO · Bài học chờ phân công**. Giao cho biên tập viên, đặt hạn và xác nhận.

Cho thấy nhật ký, tải công việc từng người và các thao tác đổi người/gia hạn. Công việc không tự đến mọi giáo viên hoặc mọi biên tập viên.

### 4. Giáo viên phản hồi

Đăng nhập đúng giáo viên vừa được giao. Vào Công việc → Phản hồi bài viết, mở bài, chọn các mức trong bộ tiêu chí và nhận xét. Lưu nháp chưa hiện cho người học và chưa làm tăng số bài đã chấm.

Công bố với kết luận yêu cầu sửa hoặc hoàn thành. Nếu yêu cầu sửa, đăng nhập lại người học để mở phản hồi, sửa và nộp tiếp; lượt mới phải chờ Quản trị viên phân công lại. Phản hồi cũ còn trong lịch sử.

### 5. Duyệt và xuất bản

Đăng nhập biên tập viên đã được giao. Mở đúng bài chờ duyệt, xem bản gửi, yêu cầu sửa hoặc phê duyệt. Nếu yêu cầu sửa, giáo viên sửa/gửi lại và Quản trị viên giao lượt mới. Phê duyệt chưa tự xuất bản; bấm xuất bản sau khi kiểm tra đích Unit/không gian.

Nội dung Practice có sẵn trong demo đã đi qua đủ vòng gửi → phân công → yêu cầu sửa → gửi/giao lại → phê duyệt → xuất bản. Đây chỉ là hai hoạt động minh họa có nhãn DEMO, không phải bộ nội dung Practice chính thức của chủ dự án.

### 6. Báo cáo

Mở Tổng quan của từng vai trò. Quản trị viên chọn Đội ngũ, vai trò, tháng và mở một nhân sự. Cho thấy phân biệt kết quả trong tháng với công việc đang tồn hiện tại, thời điểm giao/hạn và thời gian người học chờ.

Mở Học viên để xem mốc học ở Study/Practice và lần đăng nhập riêng. Các giá trị là từ dữ liệu mẫu thật của lượt chạy, không phải số cố định gắn trong giao diện. Chưa có công thức điểm KPI hoặc lương thưởng.

## Đóng và chạy lại

Quay lại cửa sổ chạy demo, bấm **Ctrl+C**, chờ dòng **Đã đóng và dọn dữ liệu demo**. Lượt chạy sau tạo dữ liệu mới; tài khoản/bài mẫu không được giữ lại như dữ liệu sản phẩm.

Nếu bị tắt cưỡng bức hoặc mất điện, dữ liệu thử có thể còn. Lệnh sẽ giữ nguyên và từ chối chạy; cần kiểm tra đúng database thử trước khi dọn. Không xóa bảng ở database thật để làm cho lệnh chạy được. Bản demo và `verify:demo` dùng cùng database thử nên không chạy đồng thời.

## Giới hạn cần nói rõ

- Gói Study đã nhập và sử dụng là Writing 1 Unit 1: 7 bài, 77 hoạt động, gồm 56 câu hỏi và 21 hoạt động đọc.
- Unit 2–9 đã có tài liệu nguồn nhưng chưa nhập vào bản đang chạy. Writing 2/3 vẫn là Sắp ra mắt.
- Practice thật chờ nội dung do chủ dự án soạn. Dữ liệu Practice trong bản trình bày được ghi rõ là minh họa và chỉ nằm ở database thử.
- Demo dùng tài khoản đã xác minh sẵn, không gửi thư thật. Muốn trình bày đăng ký/xác minh SMTP thật phải dùng môi trường thật và địa chỉ thuộc quyền sở hữu của người trình bày; kết quả adapter thư không chứng minh thư đã vào hộp thư.
- Đây là gói trình bày cục bộ. Chưa phải một bản triển khai Internet với HTTPS, giám sát và sao lưu đã được nghiệm thu.

## Trình bày gợi ý AI — Chặng D

Demo thông thường luôn tắt AI, kể cả khi bản chính đã bật. Để thử giao diện bằng kết quả giả lập, sau khi build bằng `bun run build:api` và `bun run build:web`, chạy:

```powershell
node apps/api/database/demo.mjs --ai-mock
```

Vẫn dùng database thử riêng, phải rỗng và chưa bị sử dụng. Chế độ này có nhãn **AI giả lập · Không gửi tới Groq**, chỉ đổi provider trong tiến trình demo; không sửa khóa/cờ cấu hình riêng. Một lượt nộp lại của `writer.demo@example.test` được giao cho `teacher.demo@example.test` qua dịch vụ phân công.

Đăng nhập Giáo viên → Phản hồi bài viết → lần nộp 2. Tạo gợi ý, xác nhận dữ liệu; kiểm tra nội dung đang soạn được giữ khi kết quả về. Đọc kết quả, xác nhận áp dụng, chỉnh sửa rồi lưu/công bố thủ công. Đăng nhập writer để xem bản Giáo viên đã sửa và nhãn hỗ trợ AI. Hai lượt tối đa và khoảng cách gọi của backend vẫn có hiệu lực; không dùng demo để kiểm tra chất lượng model.

Tắt bằng Ctrl+C hoặc chức năng dọn phiên demo để trả database thử về trống, rồi mới chạy các kiểm thử khác. Chi tiết tại [ai-stage-d.md](ai-stage-d.md).
