# Không gian viết của người học — Ưu tiên 2

Ngày triển khai: 02/11/2026. Dùng SQL trực tiếp, không Prisma.

## Cách sử dụng

1. Đăng nhập bằng tài khoản có quyền học.
2. Vào Writing 1, hoàn thành bảy bài của Unit 1.
3. Chọn stepping stone nhiệm vụ viết cuối Unit → Mở bài viết.
4. Xem đề, yêu cầu, ngữ liệu trung tâm và tiêu chí. Viết dàn ý tùy chọn, sau đó soạn nội dung.
5. Ngừng gõ 1,5 giây để tự lưu, hoặc bấm Lưu bản nháp. Nhãn Đã lưu chỉ xuất hiện khi máy chủ xác nhận nội dung hiện tại.
6. Mở lại nhiệm vụ để tiếp tục, hoặc dùng Bài viết trên thanh điều hướng để tìm các bài đã mở.
7. Nộp bài → Xác nhận nộp bài. Hệ thống lưu nội dung mới nhất trước, rồi tạo một phiên bản nộp cố định. Bài chuyển sang Chờ giáo viên phản hồi và không sửa được.
8. Mở Lịch sử nộp để đọc dàn ý/nội dung của từng lần nộp.

## Bộ tiêu chí nhập từ dự án cũ

Nguồn: `english-learning-website/apps/api/prisma/seed.ts`, đoạn 424–515. Mã `paragraph-writing-v1`, phiên bản 1, tên Đoạn văn tiếng Anh cơ bản. Bốn tiêu chí: Đáp ứng yêu cầu, Tổ chức ý, Ngôn ngữ, Độ chính xác. Mỗi tiêu chí có bốn mức 1–4: Đang hình thành, Đang phát triển, Đạt yêu cầu, Vững vàng. Giữ nguyên tên, mô tả và mức trong nguồn; không tạo thêm trọng số hoặc công thức điểm tổng.

Nguồn cũ cũng có đề giới thiệu bản thân nhưng quy định 60–120 từ. Không nhập giới hạn này vào đề Word hiện tại. Unit 1 vẫn yêu cầu 5–6 câu; số từ chỉ hỗ trợ khi viết. Số câu do người học/giáo viên đối chiếu theo yêu cầu, không dùng dấu chấm để tự chấm hoặc chặn nộp.

`database/content/paragraph-writing-v1.json` lưu nội dung nguồn. `bun run content:rubric` nhập và gắn bộ tiêu chí vào đúng đề Unit 1 trước khi có người mở bài. Chạy lại không tạo bản trùng; từ chối thay đổi một phiên bản đã tồn tại hoặc thay bộ tiêu chí của đề đã được sử dụng. Đề chưa có bộ tiêu chí được giữ null và vẫn nộp được.

## Bảo toàn bản nháp và phiên bản

- Mỗi người học/đề có một hồ sơ duy nhất. Máy chủ kiểm tra quyền, quyền sở hữu, trạng thái và số phiên bản trong giao dịch có khóa dòng.
- Lưu nháp có mã yêu cầu riêng. Nếu phản hồi bị mất, gửi lại đúng yêu cầu trước khi lưu các chữ mới gõ. Hai tab cùng sửa không tự ghi đè; người học phải chọn bản máy chủ hoặc chủ động giữ bản đang nhập để lưu thay thế.
- Phản hồi lưu trả về trạng thái trong cùng giao dịch, tránh nhận nhầm một bản sửa đến từ tab khác sau khi giao dịch đã kết thúc.
- Dự phòng dùng sessionStorage, phân biệt theo tài khoản/hồ sơ. Chỉ tồn tại trong tab hiện tại; bản đã lưu trên máy chủ có thể mở từ thiết bị khác. Không đóng tab khi chỉ còn bản dự phòng chưa lưu. Nếu trình duyệt không lưu được dự phòng, giao diện báo rõ để người học lưu hoặc sao chép chữ.
- Rời trang nội bộ, Back/Forward: hiện hộp thoại lưu/ở lại/rời và giữ bản dự phòng. Tải lại/đóng tab khi còn chữ chưa lưu: dùng xác nhận của trình duyệt. Chuyển sang Tài khoản để đăng xuất cũng qua chặn điều hướng này.
- Hồ sơ giữ bản chụp đề/ngữ liệu/tiêu chí lúc mở. Bài đã mở vẫn vào được từ Bài viết của tôi nếu đề nguồn bị ẩn. Thay đổi nguồn sau đó không đổi bản chụp đang sử dụng.
- Nộp dùng số phiên bản và mã yêu cầu duy nhất. Phiên bản, bài nộp và chuyển trạng thái nằm trong một giao dịch. Lỗi giữa chừng không tạo phiên bản mồ côi. Sau lưu thành công nhưng nộp thất bại, bản nháp đã lưu vẫn còn.
- Lịch sử đọc nội dung/dàn ý của PhienBanBaiViet, không đọc thay thế từ bản nháp. Bản chụp đề/tiêu chí được giữ cố định trong hồ sơ; mã bộ tiêu chí lúc nộp được lưu vào BaiNopViet.

## Mã phụ trách

| Công việc | Tệp |
| --- | --- |
| Mở/khôi phục trang viết | `apps/web/src/features/learning/WritingTaskPage.tsx` |
| Đề và tiêu chí | `apps/web/src/features/writing/WritingBrief.tsx` |
| Trình soạn, nộp, lịch sử | `apps/web/src/features/writing/WritingWorkspace.tsx` |
| Tự lưu, dự phòng, xung đột | `apps/web/src/features/writing/useWritingDraft.ts`, `draft-storage.ts` |
| Danh sách bài của tôi | `apps/web/src/features/writing/WritingHub.tsx` |
| Gọi API | `apps/web/src/features/writing/api.ts` |
| Đường dẫn và phân quyền | `apps/api/src/writing/writing.controller.ts` |
| Kiểm tra dữ liệu vào | `apps/api/src/writing/writing.validation.ts` |
| Giao dịch và SQL | `apps/api/src/writing/writing.service.ts` |
| Migration bổ sung | `apps/api/database/migrations/003_writing_workspace.sql` |
| Nhập tiêu chí cũ | `apps/api/database/import-writing-rubric.mjs` |

API mới: GET `/api/writing/workspaces`, POST `/api/writing/tasks/:id/open`, GET `/api/writing/workspaces/:id`, POST `/api/writing/workspaces/:id/draft`, POST `/api/writing/workspaces/:id/submissions`. GET hồ sơ bao gồm lịch sử của chính người học. Mọi đường dẫn đều kiểm tra phiên/quyền học; các thay đổi kiểm tra nguồn yêu cầu. Dữ liệu trả về không được cache.

Migration 003 chỉ bổ sung/mở rộng cột, giữ nguyên 001/002 và 39 bảng ứng dụng. Nội dung dùng MEDIUMTEXT để hỗ trợ đủ 60.000 ký tự UTF-8; dàn ý tối đa 10.000 ký tự. Giới hạn JSON 512 KB cho phép gửi đủ dung lượng này.

## Phạm vi kiểm tra và giới hạn

Kiểm tra tự động gồm khôi phục nháp, tự lưu, gõ tiếp khi đang lưu, gửi lại sau lỗi mạng, xung đột hai tab, chặn điều hướng, lưu trước nộp, lỗi nộp, phân quyền/sở hữu, mở đồng thời, nộp trùng, rollback, dung lượng UTF-8 và lịch sử cố định. Chạy MySQL trên database thử nghiệm riêng, trống và có khóa chống dùng đồng thời.

QA trình duyệt bằng tài khoản thử trong database riêng: vào từ stepping stone cuối Unit, đọc tiêu chí, lưu nháp, tải lại giữ đúng dàn ý/nội dung, chặn rời trang, xác nhận nộp, khóa sửa và đọc phiên bản đã nộp. Giao diện có bố cục một cột cho màn hình hẹp; công cụ thay đổi viewport không áp dụng được kích thước trong phiên QA này, nên chưa xác nhận trực quan trên điện thoại.

Trang Giáo viên hiện vẫn là khung. Hàng đợi giáo viên, nhận xét, chấm theo tiêu chí, công bố phản hồi và mở lại để sửa/nộp lại thuộc bước phản hồi kế tiếp. Máy chủ đã hỗ trợ trạng thái CanChinhSua nhưng không cung cấp đường tắt cho người học tự đổi trạng thái. Không tự chấm điểm hoặc đánh dấu hoàn thành nhiệm vụ ngay khi nộp.

Cập nhật 03/11/2026: Ưu tiên 3 đã có giáo viên nhận xét, công bố, yêu cầu sửa/nộp lại hoặc hoàn thành. Phản hồi nháp chưa hiển thị; bản công bố xuất hiện trong màn hình soạn và lịch sử. Xem teacher-feedback.md.

Cập nhật Ưu tiên 8, 03/11/2026: đã rà soát bảo vệ dữ liệu đang nhập, giữ nhận xét đoạn chưa thêm, bản khôi phục khác phiên bản, chặn Back/Forward khi học, tách lỗi dự phòng khỏi lưu máy chủ và giữ trình soạn khi kiểm tra phiên. Ghi chú duyệt gắn với lần gửi. Chi tiết tại [bảo vệ bản nháp](draft-protection.md).
