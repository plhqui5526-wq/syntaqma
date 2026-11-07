# AI hỗ trợ chấm bài — Chặng D

Ngày 05/11/2026. Nối giao diện Giáo viên với backend Chặng C. Model/prompt/rubric và quy tắc phân công giữ nguyên. Không thêm thư viện hoặc migration.

## Cách sử dụng

1. Đăng nhập tài khoản Giáo viên có quyền đánh giá. Mở **Giáo viên → Phản hồi bài viết → Mở bài** được Quản trị viên phân công.
2. Trong **Gợi ý AI**, bấm **Tạo gợi ý AI**. Hộp thoại nêu rõ bài nộp, đề và rubric được gửi tới Groq; hồ sơ/email/dàn ý riêng không gửi kèm, nhưng chính bài viết vẫn có thể chứa thông tin cá nhân. Chỉ xác nhận khi được phép xử lý nội dung qua dịch vụ này. Ô xác nhận luôn bỏ chọn khi mở lại.
3. Trong khi chờ, có thể tiếp tục soạn/lưu phản hồi. Kết quả AI hiển thị riêng: tổng quan, điểm mạnh, ưu tiên sửa, mức theo tiêu chí và nhận xét trích đoạn nếu có. Không tự thay phần đang gõ.
4. Bấm **Áp dụng vào bản nháp**, đọc xác nhận thay thế. Máy chủ được hỏi lại để kiểm tra gợi ý còn áp dụng được; trích đoạn được đối chiếu với bài nộp. Áp dụng thay nhận xét/tiêu chí/nhận xét đoạn đã thêm, giữ ô nhận xét đoạn chưa thêm. Kết quả lúc này chỉ ở bản đang mở và bản dự phòng trình duyệt.
5. Đọc, chỉnh sửa rồi **Lưu nháp phản hồi**. Nháp lưu nguồn gợi ý đã dùng; các lần sửa thủ công sau giữ nguồn này. Bản dự phòng giữ cùng nguồn để tải lại không mất liên kết.
6. **Công bố · Yêu cầu chỉnh sửa / Hoàn thành**, xác nhận như luồng cũ. Chỉ lúc này mới công bố, hoàn tất công việc và tính KPI. Người học nhận bản Giáo viên đã duyệt, kèm nhãn **Phản hồi do Giáo viên công bố, có hỗ trợ AI.** Không nhận nháp hoặc lịch sử lượt AI riêng.

## Trạng thái và khôi phục

- Mở bài/tải lại/polling chỉ GET. Không tự tạo gợi ý, retry POST, lưu nháp hoặc công bố. Lượt đang xử lý được hỏi lại mỗi 4 giây, dừng khi đóng trình chấm hoặc có lỗi đọc. Máy chủ xử lý lượt bị gián đoạn theo Chặng C.
- Khi không biết POST đã được xử lý chưa, giữ mã yêu cầu trong sessionStorage theo tài khoản/bài; bắt buộc tải lại kết quả trước khi gửi lại có xác nhận. Kết quả đã có được đọc lại; nếu chưa có thì gửi lại cùng mã, không tạo yêu cầu mới ngầm. Không đưa bài viết vào vùng nhớ mã yêu cầu này.
- Có timeout cho GET/POST; lỗi đọc/áp dụng không xóa phần đang soạn. Hộp thoại áp dụng báo lỗi ngay trong hộp thoại và giữ bản nháp.
- Xem lại các lượt cũ, chủ động tạo lại tối đa hai lượt theo giới hạn backend. Giới hạn/quota và thời gian chờ từ API được thể hiện; chấm thủ công vẫn dùng được khi AI tắt/hết quota/lỗi.
- Phản hồi đã công bố chỉ đọc: khóa tạo/áp dụng AI và sửa bản công bố. Kiểm tra quyền/phân công hiện tại vẫn ở backend, không chỉ ở trạng thái nút.

## Phần mã chính

| Tệp | Trách nhiệm |
| --- | --- |
| `apps/web/src/features/feedback/AiFeedbackPanel.tsx` và CSS Module | Xác nhận gửi dữ liệu, tạo/đọc/lịch sử, polling GET, khôi phục mã yêu cầu, xem gợi ý và xác nhận áp dụng |
| `apps/web/src/features/feedback/TeacherWorkspace.tsx` | Revalidate lúc áp dụng, giữ nháp/nhận xét đoạn, nguồn AI và luồng lưu/công bố hiện có |
| `apps/web/src/features/feedback/api.ts` | Kiểu dữ liệu, validation và ba API gợi ý |
| `apps/web/src/shared/api/request.ts` | Tùy chọn timeout qua AbortSignal, đọc thời gian chờ an toàn |
| `apps/api/src/writing/writing.service.ts` | Chỉ trả nhãn hỗ trợ AI ở phản hồi đã công bố; không trả mã lượt riêng cho người học |
| `PublishedFeedback.tsx`, `writing/api.ts`, `WritingWorkspace.tsx` | Nhãn nguồn trên phản hồi hiện tại và lịch sử |

## Kiểm tra

10 ca mới cho UI AI: xác nhận trước POST; đang gõ khi kết quả về; hủy/áp dụng có chủ ý; giữ nhận xét đoạn chưa thêm; áp dụng bị từ chối/lỗi mạng/trích sai; gửi lại cùng mã sau kiểm tra; khôi phục nguồn; bản công bố chỉ đọc; polling chỉ GET; nhãn người học. Các ca cũ cũng chạy cùng bộ giao diện.

Bộ HTTP/MySQL AI bổ sung ca người học: nháp chưa lộ nhãn/feedback; sau công bố thấy đúng nội dung Giáo viên sửa và nhãn, không thấy run ID; KPI chỉ tăng khi công bố. Dùng database thử riêng và provider giả lập.

Kiểm tra trình duyệt trên `demo.mjs --ai-mock`: đăng nhập Giáo viên mẫu, tạo với xác nhận, đọc kết quả riêng, hủy bằng Escape và trả focus, áp dụng giữ ô nhận xét đoạn, sửa/lưu/tải lại, công bố rồi đăng nhập Người học xem đúng bản sửa và nhãn. Kiểm tra 1280/390/320 px không tràn ngang; hộp thoại ở 320 px nằm gọn trong màn hình. Kết quả về trong lúc gõ, mất mạng và phân công thay đổi được kiểm tra tự động, không ghi là đã giả lập toàn bộ các lỗi đó trên trình duyệt.

Lượt web đầu chạy quá nhiều tiến trình gây timeout, kể cả các ca cũ không đổi. Giới hạn `maxWorkers: 2` trong cấu hình Vitest để phù hợp máy cá nhân; không kéo dài timeout hoặc bỏ ca kiểm thử. Sau đó **126/126 ca giao diện đạt**. Bộ AI HTTP/MySQL **16/16 nhóm đạt**, 0 lượt Groq thật trong Chặng D.

## Giới hạn

Gợi ý vẫn có thể sai theo kết quả Chặng B. Kiểm thử kỹ thuật không chứng minh độ chính xác chấm. Chặng E tiếp tục nghiệm thu AI với vài lượt thật bằng bài giả lập và rà soát lỗi/quyền/lịch sử; cần Giáo viên duyệt bài chuẩn để đánh giá chất lượng chấm. Không tự nâng gói hoặc đổi nhà cung cấp khi hết quota. Nút tạo gợi ý luôn yêu cầu Giáo viên xác nhận quyền gửi nội dung cụ thể tới Groq.

Demo thông thường chủ động đặt AI tắt trước khi tạo ứng dụng, kể cả khi tiến trình kế thừa cờ bật từ ngoài. `--ai-mock` mới bật lại với provider cục bộ và khóa giả trong tiến trình demo. Cấu hình riêng không bị sửa; không dùng khóa Groq thật trong chế độ demo AI giả lập.

Nghiệm thu cuối: 19:36:04 05/11/2026 giờ Việt Nam, **22/22 bước đạt**; 74 API, 126 web, 15 công cụ AI, 16 nhóm HTTP/MySQL AI. Dấu vân tay: `cb4182586dd1459b4d808d97c6dca391aaf1219c2da0dba6743a1af2d30a6abc`. Database chính vẫn 44 bảng, migration 001–011, không có migration chờ. API đã nạp lại; web/session trả 200, gợi ý chưa đăng nhập trả 401. AI runtime đã bật bằng cấu hình Free có sẵn; database chính vẫn 0 lượt AI, không tạo dữ liệu thử ở đó. Chặng E chưa triển khai.

Đã kiểm tra lại demo thông thường sau khi bản chính bật AI: GET gợi ý trả enabled=false, bài đã công bố từ chối tạo mới; phiên demo đóng và dọn thành công. Kiểm thử HTTP này dùng tài khoản mẫu, không gửi Groq.
