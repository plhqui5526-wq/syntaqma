# Tiến độ tinh chỉnh giao diện Syntaqma

| Checkpoint | Phạm vi | Trạng thái |
| --- | --- | --- |
| UI-CP1 | Controls và trạng thái dùng chung | DONE |
| UI-CP2 | Home, navigation, tài khoản và khảo sát | DONE |
| UI-CP3 | Study, Practice, màn học và Writing | DONE |
| UI-CP4 | Authoring, Feedback, AI và Assignments | DONE |
| UI-CP5 | Reports, quản trị và kiểm tra cuối | DONE |

Mốc `da70d46`. Catalog, lộ trình và Reports là mẫu về mật độ. Heading hiện dùng Nunito Sans theo `global.css` và `index.html`, nên giữ cấu hình font đang phục vụ.

## UI-CP1

`Button.module.css` và `FormControls.module.css` dùng chiều cao tối thiểu chung 34 px trên desktop và 44 px trên màn chạm. `NoticePage.module.css` dùng cùng tỷ lệ cho trang trạng thái. Chrome 1440/390 px đạt, gồm kích thước control, focus bàn phím và trang 404 không tràn.

## UI-CP2

`Account.module.css`, `SurveyPage` và `WorkspaceHeader.module.css` gom khoảng cách form, dùng control chung và giữ vùng chạm. Phần khám phá Home bớt khoảng cách và mô tả trùng. Chrome 1440/390 px đạt với Home, đăng ký, đăng nhập, bước chủ đề, gửi lại thư và menu hồ sơ. Vitest account đạt 14 test.

## UI-CP3

`Lesson.module.css` thu vùng điều hướng và footer quanh phần làm bài. `Writing.module.css` thu khoảng cách và trình bày lịch sử/danh sách theo dòng phân cách. Chrome 1440/390 px đạt với lộ trình, màn học, ngữ liệu, trình soạn, lịch sử và hộp thoại nộp. Các CSS riêng của Catalog/lộ trình được giữ.

## UI-CP4

`StaffWork.module.css` và `Authoring.module.css` thống nhất khoảng cách trường và bộ lọc. `Teacher.module.css` thu danh sách và phần chấm, `AiFeedbackPanel` giữ hướng dẫn chính và điều kiện xác nhận. `Administration.module.css` thu bảng và metadata phân công. Chrome 1440/390 px đạt khi mở nháp bài/đề, duyệt đề, chấm bài, mở xác nhận AI và phân công. Hai nút tìm kiếm phân công giữ nguyên dòng ở 390 px. Vitest Feedback/AI đạt 23 test.

## UI-CP5

`ReportsWorkspace` bỏ nhãn lặp và giảm lớp bọc heading, giữ bố cục số liệu. `Administration.module.css` và `StaffLayout.module.css` đưa danh sách, form và heading nhân sự về cùng khoảng cách. Chrome 1440/390 px đạt với báo cáo đội ngũ, cá nhân, học viên và tài khoản/quyền. Bộ lọc báo cáo xuống hàng khi hẹp. Vitest Reports, Staff, Assignments đạt 33 test.

## Bản đang phục vụ

Build TypeScript/Vite và `git diff --check` đạt. Đã kiểm tra lần cuối 11 màn đại diện ở cả 1440 và 390 px trên bản tại `http://localhost:5173`. Các màn cần tài khoản dùng dữ liệu mẫu. CSS/JS đang phục vụ khớp build, frontend đọc được phiên và chủ đề qua API hiện hành. Bản web trước được giữ trong thư mục kiểm chứng. API và CSDL giữ nguyên.

Không còn checkpoint chờ. Để xác nhận bản đang phục vụ, mở trang chủ, đăng nhập và một màn công việc ở desktop hoặc mobile.
