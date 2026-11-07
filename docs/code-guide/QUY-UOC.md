# Quy ước bản đồ luồng và chú thích mã Syntaqma

Chốt tại CP00 ngày 05/11/2026 theo yêu cầu của Quí. Áp dụng cho CP00–CP13. Mục tiêu là giúp người có nền React cơ bản đi từ thao tác trên web tới đúng tệp/hàm, hiểu mã và đưa báo cáo sang chat khác để học tiếp.

## 1. Nguồn chính và phạm vi

- Checkout hiện hành: `C:\Users\lenovo\syntaqma`. Dùng nội dung đang có trên đĩa, bao gồm mã sửa và mã chưa được Git theo dõi. HEAD chỉ là mốc lịch sử.
- `C:\Users\lenovo\english-learning-website` và các bản `work` chỉ dùng tham chiếu lịch sử khi được ghi rõ; không trộn vào mã đang chạy.
- Bao phủ giao diện, API, SQL/dữ liệu nguồn, cấu hình, công cụ, kiểm thử và tác vụ chạy nền của dự án. Tài liệu cũ là bằng chứng lịch sử cần đối chiếu lại.
- Luồng web và luồng vận hành được phân biệt. Lệnh khởi tạo quản trị/import/migration không được mô tả thành nút trên website.
- Study và Practice có nhận diện dữ liệu riêng. Vai trò nghiệp vụ và quyền cụ thể là hai thông tin khác nhau; phải đọc kiểm tra thực tế trong mã.
- Việc cải thiện AI/model chạy riêng để sau. Ghi đúng luồng AI/provider hiện có, không coi model riêng là đã triển khai.

## 2. Từ ngữ thống nhất

| Thuật ngữ | Cách dùng |
| --- | --- |
| Khóa học / Course | Writing 1/2/3 theo cấu trúc thực tế |
| Unit | Cấp chứa các bài học, ngữ liệu trung tâm và nhiệm vụ viết |
| Bài học / Lesson | Một điểm học trên lộ trình, chứa các hoạt động |
| Hoạt động / Activity | Đọc, câu hỏi hoặc dạng hoạt động có mã xử lý |
| Ngữ liệu trung tâm | Văn bản dùng chung của Unit |
| Nhiệm vụ viết / Writing task | Đề viết và yêu cầu/rubric của Unit |
| Bản nháp | Nội dung còn được sửa; luôn nêu rõ nháp bài viết, phản hồi hay nội dung |
| Bài nộp | Phiên bản Người học đã gửi, được giữ làm lịch sử |
| Snapshot nghiệp vụ | Bản chụp đề/rubric/nội dung gửi duyệt tại mốc nghiệp vụ |
| Bản chụp mã | Tệp nguồn trước một lần thêm chú thích; khác snapshot nghiệp vụ |
| Phân công vai trò | Gán quyền của tài khoản qua vai trò |
| Phân công công việc | Giao một bài/nội dung cụ thể cho người xử lý, có lịch sử/hạn |
| Công bố phản hồi | Giáo viên đưa bản đã duyệt tới Người học |
| Xuất bản nội dung | Đưa bài học/đề viết đã duyệt lên nơi học theo phiên bản |

Các vai trò dùng tên hiển thị Người học, Giáo viên, Biên tập viên, Quản trị viên; khi trích mã giữ tên định danh thực tế như `NguoiHoc`, `GiaoVien`, `BienTapVien`, `QuanTriVien`.

## 3. Mã nhận diện

- Checkpoint: `CP00` đến `CP13` theo [kế hoạch](KE-HOACH.md).
- Luồng: tiền tố nhóm + số, ví dụ `TK01`. Tiền tố: `CH` dùng chung/trình duyệt; `TK` tài khoản; `HC` học; `BV` viết Người học; `QT` quản trị vai trò; `PC` phân công việc; `PH` phản hồi; `AI` gợi ý AI; `ND` soạn/duyệt/xuất bản; `BC` báo cáo; `VH` vận hành/kiểm thử.
- Bước: `TK01.01`, `TK01.02`. Nhánh dùng `TK01-N01`; nhánh phải dẫn tới bước/kết quả cụ thể.
- Mục tệp trong một báo cáo: `CP03-F01`. Mã này xác định vị trí nhúng mã trong báo cáo, không thay cho đường dẫn gốc.
- Bản chụp: `CP00-B01` cho mốc đầu; các checkpoint sau dùng `CP03-S01`, `CP03-S02` nếu phải chụp lại sau thay đổi. Không ghi đè một bản đã công bố.
- Ghi đường dẫn tương đối từ Syntaqma và đường dẫn đầy đủ trên máy Quí. Tên hàm giữ nguyên theo mã.
- Mã luồng đã dùng giữ ổn định. Khi thay đổi lớn, cập nhật phiên bản tài liệu và ghi lịch sử; không âm thầm gán lại mã cũ cho luồng khác.

CP00 chỉ chốt quy tắc mã. Danh mục tệp/hàm do CP01 lập, danh mục luồng cụ thể do CP02 lập; ví dụ trong mẫu chưa phải mục đã kiểm kê.

## 4. Cách mô tả hành vi và truy vết

1. Người dùng làm gì: mở trình duyệt, chọn thanh địa chỉ, nhập URL, Enter, chờ trang; tiếp theo là bấm/nhập/chọn/xác nhận/hủy như thực tế.
2. Giao diện phản ứng ra sao, trạng thái nào đổi, phần nào chạy nền hoặc song song.
3. Tệp/hàm ở UI → hàm gọi API → endpoint/controller → nghiệp vụ → dữ liệu → phản hồi về UI.
4. Điều kiện, nhánh lỗi/quyền/phiên bản và kết quả cuối. Bước không gọi API hoặc không ghi dữ liệu phải ghi đúng điều đó.

Nhập URL, xử lý mạng hoặc lỗi kết nối của trình duyệt có thể không có mã ứng dụng trực tiếp. Ghi rõ thành phần ngoài repo, sau đó chỉ ra nơi ứng dụng bắt đầu tham gia. Phân biệt URL sai trong router với server không chạy.

Số dòng trước chú thích nằm trong bản chụp; số dòng sau chú thích nằm trong source hiện tại. Ghi hai cột riêng, không đánh số vào chính khối mã để Quí vẫn sao chép được.

## 5. Trạng thái bằng chứng

| Nhãn | Ý nghĩa |
| --- | --- |
| Đã đọc mã | Đã kiểm tra tệp/hàm và đường gọi tương ứng |
| Đã kiểm thử tự động | Có tên test/lệnh, mốc chạy, kết quả và phạm vi cụ thể |
| Đã thao tác giao diện | Đã thực hiện và quan sát trên trình duyệt, ghi môi trường/tài khoản mẫu |
| Chưa xác minh | Chưa có đủ bằng chứng; nêu điều còn thiếu |
| Chưa có mã | Chưa tìm thấy triển khai sau khi đối chiếu; phân biệt với dự định tương lai |

Các nhãn có thể cùng xuất hiện. Không suy từ một nhãn sang nhãn khác. Test cũ chỉ được gắn với mốc mã của nó; không gọi đó là một lượt kiểm thử mới.

## 6. Sao chép mã trước chú thích — bắt buộc

1. Đọc nguồn trên đĩa; ghi checkpoint, thời điểm UTC/giờ Việt Nam, số dòng, SHA-256 tệp gốc và trạng thái Git.
2. Sao chép nguyên byte sang bản chụp `.txt` trong `snapshots/<checkpoint>/source/`, giữ cấu trúc đường dẫn gốc. Tệp `.txt` là tài liệu, không đưa vào source/import hoặc biên dịch.
3. Nhúng toàn bộ nội dung tệp vào đúng mục của báo cáo. Giữ import, thứ tự, định dạng và comment đã có. Liên kết tệp không thay cho mã nhúng.
4. Đối chiếu bản chụp và khối mã nhúng; chỉ sau đó mới sửa chú thích trong source. Nếu bản nguồn đã đổi từ lúc chụp, chụp phiên bản mới và ghi rõ, không sửa từ một bản cũ.
5. Sau chỉnh sửa, kiểm tra chỉ thay chú thích/định dạng có chủ ý, cập nhật số dòng sau và ghi kết quả kiểm tra.

Mỗi tệp nhúng một lần trong cùng báo cáo. Báo cáo checkpoint khác cần tệp đó thì nhúng phiên bản thích hợp lại để Quí dùng riêng. Phụ thuộc dự án chưa nhúng phải được liệt kê; không gọi một báo cáo là đủ để phân tích toàn luồng khi còn thiếu mã cần thiết.

Không rút gọn mã bằng dấu ba chấm hoặc bỏ hàm. Báo cáo dài được chia phần theo nhóm tệp/luồng; nếu phải chia một tệp, ghi các khoảng dòng liên tục và kiểm tra đầy đủ.

SHA-256 gốc dùng để nhận diện tệp nguyên byte; khối Markdown có ranh giới fence/xuống dòng riêng. Khi đối chiếu phải giữ nguyên nội dung nguồn và ghi riêng việc cần thêm xuống dòng ở ranh giới, nếu có. Không coi hash một khối Markdown là hash tệp gốc.

## 7. Chú thích trực tiếp và các ngoại lệ

| Loại tệp | Cách thực hiện |
| --- | --- |
| TS/TSX/JS/MJS/CJS và mã viết tay | Mở đầu tệp nêu trách nhiệm; hàm/component/phương thức có vai trò riêng được giải thích tương xứng, thường 2–4 dòng |
| CSS | Chú thích nhóm giao diện, trạng thái và breakpoint cần hiểu |
| Test | Giải thích hợp đồng/hành vi bảo vệ và fixture/helper khó hiểu; tránh lặp lại từng assertion |
| HTML/cấu hình cho phép comment | Giải thích điểm vào và tác dụng của phần cấu hình |
| JSON/lockfile | Nhúng/phân loại và giải thích trong tài liệu; không thêm comment làm sai cú pháp hoặc sửa lockfile chỉ để chú thích |
| Migration SQL đã áp dụng | Nhúng nguồn và giải thích bảng/quan hệ trong báo cáo; không sửa tệp vì checksum lịch sử |
| Mã sinh tự động/build/phụ thuộc | Ghi nguồn sinh/trách nhiệm, không sửa tay để chú thích |
| Asset nhị phân | Ghi đường dẫn và nơi dùng, không dán byte vào khối mã |
| Cấu hình riêng/dữ liệu nhạy cảm | Không đưa nội dung vào bộ báo cáo chia sẻ |

Viết tiếng Việt, giữ định danh mã. Ưu tiên giải thích bất đồng bộ/cleanup, autosave/backup, phiên bản/chống trùng, quyền/phân công, transaction, snapshot và công bố. Không đổi logic/tách file/đổi API trong một lượt chỉ để chú thích; lỗi phát hiện được ghi riêng để xử lý có chủ ý.

Không đọc hoặc nhúng `.env` riêng, khóa, mật khẩu thật, cookie, database dump/log chứa dữ liệu học viên. Nếu mã nguồn được chọn có bí mật, dừng việc đưa bản nguyên văn vào bộ chia sẻ, che phần nhạy cảm và ghi rõ ngoại lệ; không mô tả bản đã che là nguyên văn tuyệt đối.

## 8. Bàn giao giữa các phiên chat

Đầu báo cáo ghi dự án, mốc nguồn, checkpoint và mục tiêu. Cuối báo cáo ghi việc đã làm, chưa làm, thứ tự đọc, tệp đã nhúng, phụ thuộc chưa nhúng, câu hỏi còn mở và checkpoint tiếp theo.

Báo cáo phải sử dụng được khi được đưa sang chat khác. Link tương đối dùng để đi lại trong bộ tài liệu; đường dẫn gốc dùng xác định source. Một chat khác không được mặc định có quyền đọc máy Quí; mã nhúng và ngữ cảnh trong báo cáo là căn cứ chính.

## 9. Kiểm tra và điều kiện hoàn tất

- Từng checkpoint: bản nguồn có trước chú thích; kiểm tra nội dung nhúng, đường dẫn, phiên bản và thay đổi source. Dùng các kiểm tra phù hợp với phần thực sự chỉnh.
- CP13: đối chiếu mọi tuyến/handler/thao tác/tệp trong danh mục; cập nhật số dòng cuối; build/lint/test và nghiệm thu toàn dự án trên mốc mã cuối.
- Không gọi SMTP/Groq thật chỉ vì sửa chú thích/tài liệu. Thao tác UI, nếu cần, dùng dữ liệu demo riêng và ghi phạm vi thực sự đã kiểm tra.
- Không xóa/di chuyển/reset/commit/push hoặc bỏ qua những thay đổi đã có để tạo một baseline sạch. Ghi nhận hiện trạng và giữ nội dung.

## 10. Mẫu sử dụng

- [Báo cáo checkpoint](templates/BAO-CAO-CHECKPOINT.md).
- [Luồng hoạt động](templates/LUONG-HOAT-DONG.md).
- [Một tệp mã nguồn](templates/TEP-MA-NGUON.md).

Mẫu có ô chưa điền là cấu trúc để thực thi, không phải bằng chứng đã sao chép mã hoặc hoàn tất kiểm thử.
