# Đối chiếu trang theo vai trò và bản nháp mới

Ngày kiểm tra: 02/11/2026. Đọc mã của `C:\Users\lenovo\english-learning-website` và `C:\Users\lenovo\syntaqma`. Nhận xét bên dưới dựa trên mã nguồn; không phải kết quả chạy lại toàn bộ nghiệp vụ của dự án cũ.

Cập nhật sau bước Ưu tiên 1 cùng ngày: trang Quản trị viên đã có chức năng thật để tìm tài khoản, gán Giáo viên/Biên tập viên và xem nhật ký; có thủ tục cục bộ khởi tạo quản trị đầu tiên. Hai trang Giáo viên/Biên tập viên vẫn là khung. Mô tả bản nháp và 34 kiểm tra bên dưới ghi lại mốc trước đó; trạng thái hiện tại và kiểm tra mới xem `role-administration.md`.

## Nhận xét về bản cũ

Bản cũ có nền phân quyền đáng giữ: ProtectedRoute/PermissionRoute, StudioLayout dùng chung, liên kết theo quyền, kiểm tra quyền ở API và tách dữ liệu tác giả. Không có căn cứ kết luận các trang cũ bị mất bảo vệ chỉ vì chúng phức tạp.

| Điểm yếu thiết kế/bảo trì | Bằng chứng trong mã cũ | Ảnh hưởng và hướng tiếp cận |
| --- | --- | --- |
| Quy tắc đi vào trang và điều hướng phải đồng bộ ở nhiều nơi | `apps/web/src/features/account/model/access.ts:13` khai báo khu vực; dòng 77 dựng menu; dòng 130 chọn đích sau đăng nhập; `apps/web/src/app/routes.tsx:154` trở đi khai báo lại quyền của các nhánh | Khi đổi trách nhiệm hoặc thêm trang, dễ bỏ sót một nhánh. Bản nháp mới dùng một cấu hình cho tên trang, đường dẫn, quyền và liên kết. API nghiệp vụ tương lai vẫn phải kiểm tra riêng. |
| Trang chính Giáo viên gắn với quyền biên soạn, trong khi quyền chấm bài có đường vào riêng | `access.ts:19` dùng BIEN_SOAN_NOI_DUNG; dòng 65 thêm khu vực feedback khi chỉ có DANH_GIA_BAI_VIET; `routes.tsx:196` có nhánh chấm riêng | Bản cũ có xử lý trường hợp chỉ chấm bài, nhưng phải dùng một nhánh đặc biệt. Bản mới cho phép một trong hai quyền đi vào cùng trang chính Giáo viên; chưa quyết định thêm các nghiệp vụ bên trong. |
| Một trang gộp nhiều công việc và trạng thái | `apps/web/src/features/staff/pages/AdminStudioPage.tsx:47` chứa tìm/chọn tài khoản, vai trò, lý do, kết thúc phân công, nhiều truy vấn và mutation; `TeacherStudioPage.tsx:29` gộp danh sách, tạo nháp, điều hướng và bảo vệ thay đổi | Khó đọc và thay đổi một phần độc lập. Khi chuyển nghiệp vụ nên tách theo từng công việc, giữ trang chính làm nơi điều hướng. Bản hiện tại chỉ dựng khung trang. |
| Trang Biên tập viên gom nhiều hàng chờ | `apps/web/src/features/staff/pages/EditorStudioPage.tsx:15` tải hàng chờ bài học, đề viết và bài đã duyệt; dòng 138 trở đi có khu vực xuất bản | Nhiều mục tiêu cùng màn hình làm việc khó mở rộng. Về sau có thể tách kiểm duyệt bài học, đề viết và xuất bản. Chưa chuyển các hàng chờ trong mốc này. |
| Có ngôn ngữ triển khai xuất hiện ngay trong giao diện | `TeacherStudioPage.tsx:192` hiện Revision; `EditorStudioPage.tsx:35`, 115, 213 hiện snapshot và revision | Có thể gây khó hiểu cho người dùng không biết cấu trúc hệ thống. Nên dùng tên công việc và trạng thái dễ hiểu, chỉ giữ thông tin phiên bản khi giúp ra quyết định. |

Đây là nhận xét về cách tổ chức, không có nghĩa thư viện React Query, router hay Prisma tự chúng làm giao diện sai. Độ phức tạp còn đến từ việc bản cũ đã có nhiều chức năng thật. Bản mới hiện nhỏ hơn vì các nghiệp vụ đó chưa được chuyển hết.

Mã hiện tại vẫn giữ phân công quyền nền như trước: Giáo viên có biên soạn/đánh giá; Biên tập viên có kiểm duyệt; Quản trị viên có vận hành. Mốc này không phân chia lại trách nhiệm hoặc coi quy tắc nghiệp vụ của mọi vai trò đã chốt xong.

## Bản nháp đã thêm

| Đường dẫn | Chủ thể của trang | Quyền vào trang |
| --- | --- | --- |
| /studio/editor | Biên tập viên | KIEM_DUYET_NOI_DUNG |
| /studio/teacher | Giáo viên | BIEN_SOAN_NOI_DUNG hoặc DANH_GIA_BAI_VIET |
| /studio/admin | Quản trị viên | VAN_HANH_HE_THONG |
| /studio | Chọn không gian làm việc | Có ít nhất một quyền tương ứng ở trên |

Mỗi trang có tên vai trò ở tiêu đề, nhãn Bản nháp giao diện, màu nhận diện và khu vực chờ bổ sung chức năng. Trang Tài khoản có liên kết tới những không gian được phép; tài khoản nhiều vai trò có nhiều lối vào. Quản trị viên không tự động có quyền Giáo viên hoặc Biên tập viên.

Chưa đăng nhập thì chuyển tới đăng nhập. Sai quyền thì hiện Chưa có quyền truy cập. Lỗi tải phiên thì giữ trang vai trò ẩn và có Thử lại. Nút Kiểm tra lại quyền truy cập tải lại phiên; nếu quyền đã bị thu hồi, trang được đóng khỏi giao diện sau khi cập nhật.

Nguồn danh tính/quyền là API phiên đăng nhập hiện có. Chặn trang hiện nằm ở frontend, vì nội dung trang chỉ là nhãn/khung tĩnh; không tạo API nhân sự, không đọc dữ liệu quản trị hay cho phép thao tác phân quyền. Khi chuyển nghiệp vụ thật, mỗi API mới phải có guard và kiểm tra sở hữu phù hợp như nền hiện có.

Tệp chính trong Syntaqma:

- `apps/web/src/features/staff/areas.ts`: danh sách trang và quyền, dùng chung cho route/menu/liên kết Tài khoản.
- `apps/web/src/features/staff/StaffPage.tsx`: kiểm tra phiên/quyền, bố cục chung, trang tổng quan và trang từng vai trò.
- `apps/web/src/features/staff/Staff.module.css`: giao diện nháp.
- `apps/web/src/App.tsx`, `features/account/AccountPage.tsx`: đăng ký đường dẫn và lối vào.

Không tạo/sửa tài khoản hoặc gán quyền trong database chính. Tài khoản thử nằm trong database riêng và được dọn sau QA. Không đổi schema, backend hoặc chức năng học đã có.

## Kiểm chứng

34 kiểm thử web đạt, gồm 12 trường hợp mới về trang vai trò: đủ ba trang, Giáo viên chỉ có quyền chấm hoặc chỉ biên soạn, truy cập trực tiếp sai quyền, chưa đăng nhập, nhiều quyền, thu hồi quyền sau cập nhật phiên và lỗi kết nối/Thử lại. Lint và build đạt.

QA trình duyệt dùng đăng nhập thật với ba tài khoản tạm: mỗi tài khoản có đúng liên kết vào không gian; trang hiển thị đúng vai trò. Biên tập viên nhập URL Quản trị viên bị chặn. Trang tổng quan hiển thị đúng khu vực được phép. Màn hình 320×780 không tràn ngang; console không có lỗi/cảnh báo ở lượt QA. Không chạy lại các quy trình biên soạn, duyệt hay quản trị của bản cũ.
