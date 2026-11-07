# Ưu tiên 8 — Bảo vệ nội dung đang nhập

Rà soát ngày 03/11/2026 trên màn học, trình viết của người học, trình phản hồi của Giáo viên, biên soạn bài học/đề viết và ghi chú kiểm duyệt. Đây là sửa phía web; API, SQL, quyền và cấu trúc cơ sở dữ liệu giữ nguyên.

## Những lỗi đã sửa

| Tình huống | Hành vi hiện tại |
| --- | --- |
| Đang học, còn câu trả lời chưa gửi rồi Back/Forward hoặc chuyển đường dẫn nội bộ | Có cảnh báo trước khi rời. Ở lại giữ đúng ô đang nhập; xác nhận thoát giữ bản dự phòng trong tab. Đang ghi tiến độ thì chưa cho xác nhận thoát. |
| Giáo viên gõ nhận xét đoạn nhưng chưa bấm Thêm | Lưu cả chữ đang gõ và đoạn trích trong bản dự phòng; nhận xét này được tính là nội dung chưa lưu. Không công bố hoặc Lưu và rời trang khi nhận xét chưa được thêm. |
| Trình duyệt chọn chữ nhưng không phát sự kiện chọn chuẩn | Khi gõ nhận xét, đọc lại khoảng chữ đang chọn trong ô bài nộp để giữ đúng câu trích. |
| Mở phản hồi có bản dự phòng cũ hơn máy chủ rồi gõ tiếp | Giữ số phiên bản gốc của bản dự phòng. Gõ thêm không tự biến nó thành bản mới. Muốn lưu thay thế phải đối chiếu và chủ động chọn giữ nội dung đang nhập. |
| Trình duyệt chặn đọc, ghi hoặc xóa bản dự phòng | Báo rõ giới hạn; vẫn cho lưu lên máy chủ. Không biến lỗi dự phòng thành kết luận sai rằng lưu máy chủ thất bại. |
| Bản nháp cục bộ khác với nội dung đã gửi/công bố ở tab khác | Hiển thị nội dung đã xác nhận trên máy chủ; bản chưa gửi nằm trong khu vực dự phòng riêng để đối chiếu/sao chép. Không trình bày chữ chưa gửi như bản đã duyệt hoặc đã công bố. |
| Kiểm tra lại phiên đăng nhập đang chạy hoặc bị lỗi mạng | Khi vẫn có phiên được xác nhận trước đó, giữ trình soạn đang mở và hiển thị lỗi kiểm tra riêng. Không tháo trình soạn rồi dựng lại khiến mất trạng thái nhập. Quyền truy cập API tiếp tục do máy chủ kiểm tra. |
| Tài khoản hiện tại thay đổi | Không dùng lại trình viết/không gian nhân sự đang mở của tài khoản cũ. Bản dự phòng tiếp tục có khóa riêng theo tài khoản. |
| Có hai lựa chọn đối chiếu được bấm liên tiếp | Chỉ xử lý một lần đối chiếu đang chạy; không để phản hồi cũ đến sau ghi đè lựa chọn mới. |
| Người học gõ tiếp trong lúc lưu | Giữ chữ mới. Chỉ xác nhận lưu đủ nội dung hiện tại khi máy chủ thực sự nhận hết; không cho Lưu và rời trang hoàn tất chỉ vì một phần cũ đã lưu. |
| Ghi chú duyệt của lần gửi trước hoặc bản cũ trước cập nhật | Ghi chú mới gắn với mã lần gửi. Bản cũ chưa có mã lần gửi được giữ riêng để sao chép, không tự điền vào quyết định mới. Xuất bản không tự xóa ghi chú chưa dùng. |

## Cách dùng

- Khi lỗi mạng, giữ trang đang mở. Nội dung đang nhập vẫn ở trên màn hình; chỉ bấm lưu lại sau khi kết nối ổn định hoặc kiểm tra bản máy chủ nếu có xung đột.
- Người học có tự lưu sau khi ngừng gõ khoảng 1,5 giây. Giáo viên và người biên soạn tiếp tục dùng nút Lưu nháp; bước này không thêm tự lưu theo thời gian cho các trình đó.
- Khi có phiên bản khác, Dùng bản máy chủ thay nội dung đang nhập bằng bản vừa đọc; Giữ nội dung đang nhập giữ chữ hiện tại trên phiên bản mới để người dùng chủ động lưu thay thế. Không tự gộp hai bản sửa.
- Với nhận xét đoạn, bấm Thêm nhận xét đoạn để đưa chữ đang soạn vào phản hồi có thể lưu/công bố. Chỉ có bản dự phòng trong tab thì người học chưa nhận được nhận xét đó.
- Khi có cảnh báo rời trang, chọn Ở lại, lưu trước khi đi nếu được phép, hoặc chủ động rời và giữ bản dự phòng. Nếu trình duyệt đang chặn dự phòng, cần lưu trên máy chủ hoặc sao chép trước khi rời.
- Chuyển tới trang Tài khoản để đăng xuất đi qua cảnh báo điều hướng nếu còn thay đổi. Kiểm tra lại quyền không cần đóng trình soạn khi phiên cũ còn hợp lệ.

## Giới hạn cần hiểu đúng

Bản dự phòng sử dụng sessionStorage, thuộc tài khoản và tab hiện tại. Có thể mở lại trong cùng tab; không coi việc đóng tab, xóa dữ liệu trình duyệt hoặc mở thiết bị khác là cách giữ bản chưa lưu. Khi trình duyệt chặn lưu dự phòng, chỉ bản đã được máy chủ xác nhận hoặc bản người dùng tự sao chép mới tồn tại ngoài trang đang mở.

Xung đột không tự gộp. Ghi chú kiểm duyệt và nhận xét đoạn chưa thêm vẫn là dữ liệu cục bộ, chưa được gửi cho bên nhận. Bản đã gửi, bài nộp và quyết định/công bố thành công tiếp tục giữ nguyên theo cơ chế phiên bản hiện có.

## Kiểm chứng

- 84 kiểm thử giao diện đạt, tăng 19 trường hợp so với sau Ưu tiên 7. Bao phủ Back/Forward, thoát khi đang ghi, lưu lỗi và gửi lại, gõ tiếp khi đang lưu, khôi phục cũ/khác tài khoản, dự phòng bị chặn, nhận xét đoạn chưa thêm, bản đã công bố, ghi chú từng lần gửi, kiểm tra phiên không tháo trình soạn và lựa chọn đối chiếu đồng thời.
- Lint và build web đạt. API hiện có được đóng gói để chạy QA, không sửa hành vi API hoặc migration.
- QA trình duyệt trong database thử riêng: nhận xét đoạn chưa thêm → cảnh báo rời → giữ dự phòng → mở lại còn chữ/câu trích; kiểm tra lại quyền vẫn giữ chữ; lưu phản hồi → tải lại → mở lại còn đúng bản máy chủ. Dữ liệu thử được dọn sau khi kiểm tra.
- Đối chiếu dữ liệu chính trước/sau triển khai, giữ tài khoản, quyền, nội dung, bài nộp và tiến độ đang có. Dấu thời gian hoạt động phiên được tách khỏi phép đối chiếu nội dung.

## Tệp phụ trách

| Công việc | Tệp |
| --- | --- |
| Đọc/ghi/xóa dự phòng, phân biệt lỗi trình duyệt | apps/web/src/shared/draft-backup.ts |
| Dự phòng người học, lưu/xung đột và thao tác đang chạy | apps/web/src/features/writing/useWritingDraft.ts, draft-storage.ts, WritingWorkspace.tsx |
| Chặn điều hướng khi học | apps/web/src/features/learning/LessonPage.tsx |
| Giữ màn học khi kiểm tra phiên, mở bài viết theo tài khoản | apps/web/src/features/learning/LearningLayout.tsx, WritingTaskPage.tsx |
| Nhận xét đoạn, giữ phiên bản gốc và bản chưa công bố | apps/web/src/features/feedback/TeacherWorkspace.tsx, PublishedFeedback.tsx |
| Bản nháp bài học và ghi chú kiểm duyệt | apps/web/src/features/authoring/AuthoringWorkspace.tsx |
| Bản nháp đề viết/tiêu chí và ghi chú kiểm duyệt | apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx |
| Giữ trình soạn khi kiểm tra phiên, tách theo tài khoản | apps/web/src/features/staff/StaffPage.tsx |

Các kiểm thử ở Writing.test.tsx, Learning.test.tsx, Feedback.test.tsx, Authoring.test.tsx và WritingAuthoring.test.tsx trong các thư mục chức năng tương ứng.
