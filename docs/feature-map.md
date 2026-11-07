# Danh sách đối chiếu chức năng Syntaqma

Ngày kiểm tra mã: 30/10/2026. Nguồn đối chiếu: C:\Users\lenovo\english-learning-website. Dự án triển khai: C:\Users\lenovo\syntaqma.

Đã đọc mã và tài liệu bản cũ; chưa chạy lại toàn bộ nghiệp vụ bản cũ. Cột “có mã” không đồng nghĩa vừa xác nhận hoạt động trên trình duyệt.

| Nhóm | Hành vi cần giữ | Trạng thái bản mới sau bước nền SQL |
| --- | --- | --- |
| Trang công khai | Trang chủ, giới thiệu, menu, khảo sát và điều hướng | Trang chủ và khảo sát đã có; mới kiểm tra tự động, chưa QA trình duyệt |
| Tài khoản | Khảo sát vào hồ sơ; đăng ký, đăng nhập, đăng xuất, kiểm tra phiên | Đã triển khai API/giao diện đăng ký, xác minh, gửi lại, đăng nhập, phiên và đăng xuất; SMTP thật đã gửi, chủ hộp thư đã nhận/xác minh, đăng nhập và đăng xuất đạt |
| Phân quyền | Bốn vai trò, năm quyền, quyền sở hữu và thu hồi quyền trên phiên hiện tại | Đã có nền quyền, guard, xem quyền theo vai trò/tài khoản, gán và kết thúc phân công; kiểm tra MySQL xác nhận thu hồi trên phiên hiện tại. Xem role-management.md |
| Khóa học/bài học | Danh mục, phiên bản, học phần, bài học và các loại hoạt động | Đã triển khai Unit 1 từ Word: 7 bài, ngữ liệu chung, 77 hoạt động gồm 56 câu hỏi; Unit 2–9 chưa nhập, ghép cặp chưa chuyển |
| Tiến độ/chấm | Vị trí học, câu trả lời, số lượt, chấm trên server, hoàn thành, phục hồi và chống gửi trùng | Đã triển khai cho Unit 1; từ 02/11/2026 có màn một hoạt động, hai chế độ Hoạt động/Ngữ liệu, lý thuyết chia phần và câu sai đưa xuống cuối; kiểm thử API/web/MySQL và QA trình duyệt đạt; giữ revision/gửi trùng, tách tài khoản, tiến độ cũ và bản nháp trong tab |
| Viết của người học | Đề, dàn ý, nội dung, lưu nháp, giới hạn từ, nộp, lịch sử và trạng thái | Đã có không gian viết, tự lưu/lưu tay/khôi phục, nộp phiên bản cố định, lịch sử và chờ phản hồi. Unit 1 giữ 5–6 câu, không áp giới hạn từ cũ. Xem writing-workspace.md |
| Biên soạn bài học | Bản nháp, hoạt động theo thứ tự, xem trước, kiểm tra sẵn sàng, hai phiên bản riêng, gửi duyệt | Đã có biểu mẫu metadata + sáu hoạt động, xem trước, lưu/gửi và lịch sử; hai bộ đếm tăng trong cùng lần lưu. Xem lesson-authoring.md |
| Biên soạn đề viết | Đề, bộ tiêu chí, ngữ cảnh khóa/bài, kế thừa phiên bản, xem ghi chú duyệt | Đã có bản nháp theo Unit, rubric tùy chọn, xem trước, gửi/duyệt/xuất bản và bản kế thừa; xem writing-authoring.md |
| Kiểm duyệt | Hàng đợi, bản chụp cố định, ghi chú, duyệt/yêu cầu sửa, cấm tự duyệt và lịch sử | Đã có cho bài học và đề viết, cùng bản chụp và lịch sử quyết định |
| Xuất bản | Bài học thêm vào khóa/học phần; đề viết xuất bản cùng tiêu chí; không làm đổi nội dung người học đang dùng | Đã có xuất bản bài học vào phiên bản khóa học mới; bản/tiến độ người cũ giữ nguyên. Đề viết/rubric mới đã có và giữ bản người học đang sử dụng |
| Phản hồi | Hàng đợi giáo viên, nhận xét theo đoạn, tiêu chí, lưu nháp/công bố, người học sửa và nộp lại | Đã có đầy đủ luồng bản đầu; xem teacher-feedback.md |
| Quản trị | Quản trị viên đầu tiên, tìm tài khoản, gán/kết thúc vai trò, lý do, lịch sử, cấm tự gỡ quản trị | Đã có khởi tạo đầu tiên, tìm tài khoản, gán cả bốn vai trò, kết thúc phân công và nhật ký theo tài khoản; chặn tự gỡ/quản trị cuối cùng, bảo vệ thu hồi chéo đồng thời. Xem role-management.md |
| Bảo vệ bản nháp | Rời trang/Back/Forward/đăng xuất, lỗi lưu giữ chữ, dữ liệu nền không ghi đè, giữ phiên bản sau lưu thành công | Đã rà soát học/viết/phản hồi/biên soạn/duyệt: dự phòng theo tài khoản/tab, cảnh báo điều hướng, xung đột, giữ nhận xét chưa thêm và không mất chữ khi kiểm tra phiên. Xem draft-protection.md |
| Tải trang/phục hồi | Bảo vệ deep link, đang tải, lỗi tải trang, giao diện nhiều kích thước | Chưa đối chiếu đầy đủ |

## Các API có mã trong bản cũ

Bổ sung 02/11/2026: đã có trang khung `/studio/editor`, `/studio/teacher`, `/studio/admin`, trang chọn không gian `/studio` và liên kết theo quyền từ Tài khoản. Đây chỉ là giao diện nháp, chưa chuyển nghiệp vụ biên soạn/duyệt/chấm/quản trị. Đối chiếu mã cũ và giới hạn tại `staff-draft-review.md`.

Cập nhật 02/11/2026: danh mục bài đã đổi thành lộ trình orb, dùng chung vòng với StartOrb. Chủ dự án chọn học tuần tự; bài trước hoàn thành mới mở bài sau trong cùng khóa. Ba trạng thái khóa/mở/hoàn thành và kiểm tra API đã triển khai, chi tiết ở `lesson-trail.md`.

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
| GET | `/api/feedback/submissions` | Đã có |
| GET | `/api/feedback/submissions/:submissionId` | Đã có |
| PUT | `/api/feedback/submissions/:submissionId/draft` | Đã chuyển sang POST cùng đường dẫn |
| POST | `/api/feedback/submissions/:submissionId/publish` | Đã có |

### health/health.controller.ts — /health

| Phương thức | Đường dẫn | Trạng thái |
| --- | --- | --- |
| GET | `/health/live` | Chưa chuyển |
| GET | `/health/ready` | Chưa chuyển |

### writing/writing.controller.ts — /api/writing

| Phương thức | Đường dẫn | Trạng thái |
| --- | --- | --- |
| GET | `/api/writing/assignments` | Đề nằm trong danh mục học; bài đã mở ở GET `/api/writing/workspaces` |
| POST | `/api/writing/assignments/:assignmentId/workspace` | Đã chuyển sang POST `/api/writing/tasks/:id/open` |
| GET | `/api/writing/workspaces/:workspaceId` | Đã có, kiểm tra sở hữu, gồm lịch sử |
| GET | `/api/writing/workspaces/:workspaceId/versions` | Lịch sử gộp trong GET hồ sơ, đọc các phiên bản cố định |
| PUT | `/api/writing/workspaces/:workspaceId` | Đã chuyển sang POST `/api/writing/workspaces/:id/draft`, kiểm tra phiên bản/mã lưu |
| POST | `/api/writing/workspaces/:workspaceId/submissions` | Đã có, giao dịch và chống nộp trùng |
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

Cập nhật Ưu tiên 4, 03/11/2026: các đường dẫn authoring/editorial cũ phía trên là bản đối chiếu lịch sử. API thực tế mới dùng `/api/authoring/lessons` và `/api/editorial/lessons`, gộp lưu metadata/hoạt động và giữ bản chụp khi gửi. Chi tiết tương đương nghiệp vụ, phạm vi và giới hạn tại lesson-authoring.md.

Cập nhật Ưu tiên 5, 03/11/2026: đề viết và rubric đã có luồng riêng tại `/api/writing-authoring/drafts` và `/api/writing-editorial/drafts`. Lưu/submit/publish dùng POST, lịch sử và chuỗi phiên bản gộp trong GET bản nháp. Các đường dẫn cũ phía trên là đối chiếu lịch sử; hành vi/giới hạn hiện tại xem writing-authoring.md.

Cập nhật Ưu tiên 6, 03/11/2026: đã rà soát chung kiểm duyệt/xuất bản bài học và đề viết; sửa tên bản nháp chưa gửi xuất hiện trong danh sách duyệt, nhãn bài học đã xuất bản, ngữ liệu của lần gửi và xác nhận Unit đích. Kiểm tra xuất bản bài học/đề viết đồng thời đạt. Xem [kiểm duyệt và xuất bản](editorial-publication.md) và [lộ trình hiện tại](roadmap.md).

Cập nhật Ưu tiên 7, 03/11/2026: đã hoàn thiện bản đầu quản trị vai trò/quyền, thêm gán Quản trị viên/Người học, kết thúc phân công có lý do/xác nhận, lịch sử theo tài khoản và kiểm tra thu hồi chéo. Mô tả tối thiểu phía trên là mốc lịch sử. Xem [quản trị vai trò và quyền](role-management.md).

Cập nhật Ưu tiên 8, 03/11/2026: đã rà soát bảo vệ dữ liệu đang nhập, giữ nhận xét đoạn chưa thêm, bản khôi phục khác phiên bản, chặn Back/Forward khi học, tách lỗi dự phòng khỏi lưu máy chủ và giữ trình soạn khi kiểm tra phiên. Ghi chú duyệt gắn với lần gửi. Chi tiết tại [bảo vệ bản nháp](draft-protection.md).
