# Danh sách đối chiếu chức năng Syntaqma

Ngày kiểm tra mã: 30/10/2026. Nguồn đối chiếu: C:\Users\lenovo\english-learning-website. Dự án triển khai: C:\Users\lenovo\syntaqma.

Đã đọc mã và tài liệu bản cũ; chưa chạy lại toàn bộ nghiệp vụ bản cũ. Cột “có mã” không đồng nghĩa vừa xác nhận hoạt động trên trình duyệt.

| Nhóm | Hành vi cần giữ | Trạng thái bản mới sau bước nền SQL |
| --- | --- | --- |
| Trang công khai | Trang chủ, giới thiệu, menu, khảo sát và điều hướng | Trang chủ và khảo sát đã có; mới kiểm tra tự động, chưa QA trình duyệt |
| Tài khoản | Khảo sát vào hồ sơ; đăng ký, đăng nhập, đăng xuất, kiểm tra phiên | Đã triển khai API/giao diện đăng ký, xác minh, gửi lại, đăng nhập, phiên và đăng xuất; SMTP thật đã gửi, chủ hộp thư đã nhận/xác minh, đăng nhập và đăng xuất đạt |
| Phân quyền | Bốn vai trò, năm quyền, quyền sở hữu và thu hồi quyền trên phiên hiện tại | Đã có dữ liệu nền và guard; kiểm tra MySQL xác nhận thu hồi quyền trên phiên; quản trị vai trò chưa chuyển |
| Khóa học/bài học | Danh mục, phiên bản, học phần, bài học và các loại hoạt động | Đã triển khai Unit 1 từ Word: 7 bài, ngữ liệu chung, 77 hoạt động gồm 56 câu hỏi; Unit 2–9 chưa nhập, ghép cặp chưa chuyển |
| Tiến độ/chấm | Vị trí học, câu trả lời, số lượt, chấm trên server, hoàn thành, phục hồi và chống gửi trùng | Đã triển khai cho Unit 1; từ 02/11/2026 có màn một hoạt động, hai chế độ Hoạt động/Ngữ liệu, lý thuyết chia phần và câu sai đưa xuống cuối; kiểm thử API/web/MySQL và QA trình duyệt đạt; giữ revision/gửi trùng, tách tài khoản, tiến độ cũ và bản nháp trong tab |
| Viết của người học | Đề, dàn ý, nội dung, lưu nháp, giới hạn từ, nộp, lịch sử và trạng thái | Có cấu trúc bảng; chưa chuyển nghiệp vụ |
| Biên soạn bài học | Bản nháp, hoạt động theo thứ tự, xem trước, kiểm tra sẵn sàng, hai phiên bản riêng, gửi duyệt | Có cấu trúc bảng; chưa chuyển nghiệp vụ |
| Biên soạn đề viết | Đề, bộ tiêu chí, ngữ cảnh khóa/bài, kế thừa phiên bản, xem ghi chú duyệt | Có cấu trúc bảng; chưa chuyển nghiệp vụ |
| Kiểm duyệt | Hàng đợi, bản chụp cố định, ghi chú, duyệt/yêu cầu sửa, cấm tự duyệt và lịch sử | Có cấu trúc bảng; chưa chuyển nghiệp vụ |
| Xuất bản | Bài học thêm vào khóa/học phần; đề viết xuất bản cùng tiêu chí; không làm đổi nội dung người học đang dùng | Có cấu trúc bảng; chưa chuyển nghiệp vụ |
| Phản hồi | Hàng đợi giáo viên, nhận xét theo đoạn, tiêu chí, lưu nháp/công bố, người học sửa và nộp lại | Có cấu trúc bảng; chưa chuyển nghiệp vụ |
| Quản trị | Quản trị viên đầu tiên, tìm tài khoản, gán/kết thúc vai trò, lý do, lịch sử, cấm tự gỡ quản trị | Có dữ liệu vai trò/quyền; chưa có thủ tục cấp quyền hay giao diện |
| Bảo vệ bản nháp | Rời trang/Back/Forward/đăng xuất, lỗi lưu giữ chữ, dữ liệu nền không ghi đè, giữ phiên bản sau lưu thành công | Khảo sát có sessionStorage; các trình soạn chưa chuyển |
| Tải trang/phục hồi | Bảo vệ deep link, đang tải, lỗi tải trang, giao diện nhiều kích thước | Chưa đối chiếu đầy đủ |

## Các API có mã trong bản cũ

Đối chiếu 57 đường dẫn theo phương thức HTTP trong 13 controller. Đây là danh sách mã nguồn, chưa phải kết quả gọi API.

### administration/role-administration.controller.ts — /api/administration

| Phương thức | Đường dẫn | Trạng thái |
| --- | --- | --- |
| GET | `/api/administration/accounts` | Chưa chuyển |
| GET | `/api/administration/roles` | Chưa chuyển |
| GET | `/api/administration/role-events` | Chưa chuyển |
| POST | `/api/administration/accounts/:accountId/role-assignments` | Chưa chuyển |
| POST | `/api/administration/accounts/:accountId/role-assignments/:assignmentId/end` | Chưa chuyển |

### app.controller.ts — /

| Phương thức | Đường dẫn | Trạng thái |
| --- | --- | --- |
| GET | `/` | Có API giới thiệu tương ứng |

### auth/auth.controller.ts — /api/auth

| Phương thức | Đường dẫn | Trạng thái |
| --- | --- | --- |
| POST | `/api/auth/register` | Đã triển khai, kiểm tra tích hợp và xác minh thư SMTP thật |
| POST | `/api/auth/login` | Đã triển khai và kiểm tra tích hợp |
| GET | `/api/auth/session` | Đã triển khai và kiểm tra tích hợp |
| POST | `/api/auth/logout` | Đã triển khai và kiểm tra tích hợp |

### authoring/authoring.controller.ts — /api/authoring/lesson-drafts

| Phương thức | Đường dẫn | Trạng thái |
| --- | --- | --- |
| GET | `/api/authoring/lesson-drafts` | Chưa chuyển |
| POST | `/api/authoring/lesson-drafts` | Chưa chuyển |
| GET | `/api/authoring/lesson-drafts/:draftId/activities` | Chưa chuyển |
| PUT | `/api/authoring/lesson-drafts/:draftId/activities` | Chưa chuyển |
| GET | `/api/authoring/lesson-drafts/:draftId/preview` | Chưa chuyển |
| POST | `/api/authoring/lesson-drafts/:draftId/submissions` | Chưa chuyển |
| GET | `/api/authoring/lesson-drafts/:draftId` | Chưa chuyển |
| PUT | `/api/authoring/lesson-drafts/:draftId` | Chưa chuyển |

### content/content.controller.ts — /api/catalog

| Phương thức | Đường dẫn | Trạng thái |
| --- | --- | --- |
| GET | `/api/catalog` | Chưa chuyển |
| GET | `/api/catalog/lessons/:lessonId` | Chưa chuyển |

### content/content.controller.ts — /api/lessons

| Phương thức | Đường dẫn | Trạng thái |
| --- | --- | --- |
| POST | `/api/lessons/:lessonId/activities/:activityId/grade-choice` | Chưa chuyển |
| POST | `/api/lessons/:lessonId/activities/:activityId/grade-matching` | Chưa chuyển |
| POST | `/api/lessons/:lessonId/evaluate` | Chưa chuyển |

### content/content.controller.ts — /api/progress

| Phương thức | Đường dẫn | Trạng thái |
| --- | --- | --- |
| GET | `/api/progress` | Chưa chuyển |
| GET | `/api/progress/lessons/:lessonId` | Chưa chuyển |
| PUT | `/api/progress/lessons/:lessonId` | Chưa chuyển |
| DELETE | `/api/progress/lessons/:lessonId` | Chưa chuyển |

### editorial/editorial-review.controller.ts — /api/editorial/submissions

| Phương thức | Đường dẫn | Trạng thái |
| --- | --- | --- |
| GET | `/api/editorial/submissions` | Chưa chuyển |
| GET | `/api/editorial/submissions/approved` | Chưa chuyển |
| GET | `/api/editorial/submissions/publication-targets` | Chưa chuyển |
| POST | `/api/editorial/submissions/:submissionId/publication` | Chưa chuyển |
| GET | `/api/editorial/submissions/:submissionId` | Chưa chuyển |
| POST | `/api/editorial/submissions/:submissionId/decisions` | Chưa chuyển |

### feedback/feedback.controller.ts — /api/feedback/submissions

| Phương thức | Đường dẫn | Trạng thái |
| --- | --- | --- |
| GET | `/api/feedback/submissions` | Chưa chuyển |
| GET | `/api/feedback/submissions/:submissionId` | Chưa chuyển |
| PUT | `/api/feedback/submissions/:submissionId/draft` | Chưa chuyển |
| POST | `/api/feedback/submissions/:submissionId/publish` | Chưa chuyển |

### health/health.controller.ts — /health

| Phương thức | Đường dẫn | Trạng thái |
| --- | --- | --- |
| GET | `/health/live` | Chưa chuyển |
| GET | `/health/ready` | Chưa chuyển |

### writing/writing.controller.ts — /api/writing

| Phương thức | Đường dẫn | Trạng thái |
| --- | --- | --- |
| GET | `/api/writing/assignments` | Chưa chuyển |
| POST | `/api/writing/assignments/:assignmentId/workspace` | Chưa chuyển |
| GET | `/api/writing/workspaces/:workspaceId` | Chưa chuyển |
| GET | `/api/writing/workspaces/:workspaceId/versions` | Chưa chuyển |
| PUT | `/api/writing/workspaces/:workspaceId` | Chưa chuyển |
| POST | `/api/writing/workspaces/:workspaceId/submissions` | Chưa chuyển |
| GET | `/api/writing/submissions/:submissionId/feedback` | Chưa chuyển |

### writing-authoring/writing-authoring.controller.ts — /api/writing-authoring/drafts

| Phương thức | Đường dẫn | Trạng thái |
| --- | --- | --- |
| GET | `/api/writing-authoring/drafts` | Chưa chuyển |
| POST | `/api/writing-authoring/drafts` | Chưa chuyển |
| GET | `/api/writing-authoring/drafts/contexts` | Chưa chuyển |
| GET | `/api/writing-authoring/drafts/:draftId` | Chưa chuyển |
| PUT | `/api/writing-authoring/drafts/:draftId` | Chưa chuyển |
| POST | `/api/writing-authoring/drafts/:draftId/submissions` | Chưa chuyển |
| GET | `/api/writing-authoring/drafts/:draftId/lineage` | Chưa chuyển |
| POST | `/api/writing-authoring/drafts/:draftId/successor` | Chưa chuyển |

### writing-editorial/writing-editorial.controller.ts — /api/writing-editorial/submissions

| Phương thức | Đường dẫn | Trạng thái |
| --- | --- | --- |
| GET | `/api/writing-editorial/submissions` | Chưa chuyển |
| GET | `/api/writing-editorial/submissions/:submissionId` | Chưa chuyển |
| POST | `/api/writing-editorial/submissions/:submissionId/decisions` | Chưa chuyển |

## Các mục bản cũ còn ghi là chưa hoàn thiện

Gửi email, đặt lại mật khẩu, danh mục luyện tập thật, biên soạn đáp án/quy tắc chấm, thay thế/thu hồi bài học, khóa/xóa tài khoản, giới hạn yêu cầu cho vận hành thật và tự gộp sửa đổi nhiều thiết bị. `/practice` trong tài liệu bản cũ vẫn là trang chờ nội dung. Giữ các mục này trong kế hoạch sản phẩm với trạng thái chưa hoàn thiện; không tính là chức năng đã được chuyển.

## Cách cập nhật trạng thái

Một chức năng đi qua các trạng thái: đã đối chiếu → đã triển khai → kiểm thử đạt → kiểm tra trình duyệt đạt. Ghi rõ môi trường và giới hạn. Trước khi bỏ/chuyển một mục phải đối chiếu với yêu cầu người dùng, không tự giảm phạm vi để khớp lịch.

## Bổ sung bước tài khoản

Có thêm API xác minh email, gửi lại thư và hồ sơ được bảo vệ. Chi tiết nằm trong tài liệu account-flow.md; đã có thêm kiểm tra SMTP thật và xác nhận của chủ hộp thư, tách biệt kết quả kiểm thử adapter.
