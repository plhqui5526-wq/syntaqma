# Chặng C — API và lưu gợi ý AI cho Giáo viên

Ngày 05/11/2026. Groq GPT-OSS 120B, prompt `beginner-v2` giữ nguyên nội dung đã đối chiếu ở Chặng B. Đây là backend; nút/panel và luồng áp dụng trên giao diện thuộc Chặng D.

## Luồng và API

Tất cả endpoint dưới đây dùng session, `DANH_GIA_BAI_VIET`, kiểm tra không tự chấm và bài được giao đúng Giáo viên. Mutation tiếp tục yêu cầu origin/header bảo vệ như API hiện có; phản hồi đặt `Cache-Control: no-store`.

- `POST /api/feedback/submissions/:id/ai-suggestion`: `{key, allowExternalProcessing: true, regenerate?: boolean}`. Không nhận bài, rubric, model hoặc URL từ trình duyệt. Máy chủ lấy bài và snapshot đã nộp. Cờ xác nhận thể hiện người yêu cầu có quyền gửi nội dung cho dịch vụ bên ngoài; UI Chặng D phải giải thích rõ trước khi gửi bài thật.
- `GET /api/feedback/submissions/:id/ai-suggestions`: trạng thái bật/tắt và tối đa 5 kết quả riêng gần nhất của chính Giáo viên.
- `GET /api/feedback/submissions/:id/ai-suggestions/:runId`: đọc lại một lượt, kể cả `processing`, `succeeded`, `failed`, `cancelled`.
- `POST .../:id/draft` hiện có nhận thêm `aiRunId?: string | null`. Chỉ khi Giáo viên chủ động gửi trường này mới gắn nguồn AI; kiểm tra lượt thuộc đúng người/bài/snapshot/phân công. Những lần sửa tay tiếp theo bỏ trường này vẫn giữ nguồn đã lưu. `null` chủ động bỏ nguồn. Không có cơ chế AI tự lưu hoặc công bố.

Kết quả gồm model, phiên bản prompt/cấu trúc, thời điểm, usage nếu có, mã lỗi an toàn, phản hồi đã kiểm tra, `canApply`, `requiresTeacherReview: true`. Không trả nháp AI cho học viên hoặc Giáo viên khác. Phản hồi Giáo viên đã công bố và vòng sửa/nộp lại giữ như cũ; nguồn AI lưu ở bản đánh giá để nối UI sau.

## Dữ liệu và giao dịch

Migration **011_ai_feedback.sql** bổ sung `LanGoiYAI`, `HanMucGoiYAI` và cột nullable `DanhGiaBaiViet.goiYAIId` có khóa ngoại. Không đổi migration đã chạy, không viết lại bài nộp, snapshot, tiến độ hay dữ liệu phân công cũ.

Lượt gọi gắn với bài nộp cố định, người yêu cầu, công việc/phiên bản phân công, input hash, request key, model/prompt/schema, thời điểm và trạng thái. Nội dung phản hồi chỉ được lưu thành `succeeded` sau validation và kiểm tra lại quyền/phân công/trạng thái công bố. Không tạo tài khoản AI giả. Không đổi bài nộp sang Đang đánh giá chỉ vì tạo gợi ý. KPI chỉ tăng khi Giáo viên công bố theo luồng cũ.

Giữ giao dịch ngắn theo thứ tự quota → bài nộp/phân công → lượt AI. Giao dịch đã commit trước khi gọi Groq; callback dùng giao dịch khác để lưu kết quả. Đổi người phụ trách/thu hồi quyền khi đang chờ không bị giữ khóa bởi cuộc gọi AI. Lượt cũ bị hủy và không lưu phản hồi riêng cho người không còn quyền. Nếu phân công thay đổi phiên bản (kể cả gia hạn), gợi ý cũ không còn được áp dụng như nguồn hiện tại; bản nháp Giáo viên đã lưu vẫn được giữ.

Khóa request chống lặp cho lượt đã tạo. Cùng bài/snapshot/phiên bản phân công có thể dùng lại kết quả kể cả với request key mới, không gọi mạng. Tạo lại là thao tác riêng có chủ ý; từ chối khi lượt trước đang chạy, không xếp thêm yêu cầu. Mỗi Giáo viên tối đa hai lượt cho một lần nộp.

## Dữ liệu gửi đi và kiểm tra kết quả

Chỉ gửi nội dung bài, tiêu đề/đề/yêu cầu và các tiêu chí/mức trong snapshot. Không gửi dàn ý riêng, email, khảo sát, ID tài khoản, tên hồ sơ, deadline, lịch sử hoặc mật khẩu. ID tiêu chí được đổi thành `criterion-1`, ... trong request và ánh xạ về ID thật sau validation.

JSON Schema strict hỗ trợ định dạng; backend vẫn kiểm tra đủ/đúng tiêu chí và mức của từng tiêu chí, không có tiêu chí trùng/thừa, không tự tạo điểm khi rubric null, giới hạn độ dài và tổng quan không rỗng. Trích đoạn phải có nguyên văn và xuất hiện duy nhất; `start/end` tính trên chuỗi JavaScript ở máy chủ, bao gồm ký tự nhiều đơn vị UTF-16 như emoji. Không tin offset hoặc số đếm do AI tự khai; không thêm regex để che lỗi ngữ pháp của model.

Body request tối đa 12.000 byte, output tối đa 1.800 token. Bài rỗng hoặc payload quá lớn bị từ chối trước khi đặt lượt; giữ nguyên nội dung cho chấm thủ công. Đây là giới hạn tùy chọn AI, không giảm giới hạn bài viết của sản phẩm. [Groq Structured Outputs](https://console.groq.com/docs/structured-outputs), [API](https://console.groq.com/docs/api-reference).

## Quota và phục hồi

- Một lượt đang xử lý toàn hệ thống; ít nhất 60 giây giữa thời điểm bắt đầu hai lượt mới.
- 20 lượt mới/ngày toàn hệ thống; 10 lượt/ngày/Giáo viên; tối đa hai lượt/bài nộp/Giáo viên. Mốc ngày là 00:00 Việt Nam, không theo múi giờ host.
- Dự phòng 8.000 token/lượt, ngân sách dự phòng 160.000 token/ngày; không hoàn quota khi lỗi/timeout vì provider có thể đã xử lý. Usage thật lưu nếu có; đây không phải API theo dõi billing của nhà cung cấp. Header/quota của Groq và việc dùng cùng key ở nơi khác vẫn có thể khiến request bị từ chối sớm hơn.
- Không nâng cấp, chuyển provider/model hoặc retry tự động. 429 của Groq thành lỗi an toàn `RATE_LIMITED`; Retry-After số giây được lưu làm backoff chung, tối đa 3.600 giây. Sau đó vẫn cần thao tác chủ động nếu muốn tạo lại.
- Timeout mạng 45 giây; lượt quá 90 giây được chuyển `failed/INTERRUPTED` khi API đọc/ghi AI tiếp theo chạy. Reply về sau đó không ghi đè trạng thái. Không cần Redis, queue worker hoặc giữ transaction khi chờ mạng.
- Lỗi provider/JSON/score/refusal/cắt output được lưu bằng mã an toàn, không trả body lỗi hoặc khóa. Lỗi không chặn Giáo viên chấm tay.

[Quota Groq](https://console.groq.com/docs/rate-limits). Tính năng không hứa miễn phí vô hạn; tài khoản phải giữ gói Free như đã xác nhận ở Chặng A.

## Cấu hình và kiểm thử

`AI_FEEDBACK_ENABLED=false` là mặc định. Chỉ bật `true` khi đã chuẩn bị luồng sử dụng và thông báo xử lý dữ liệu phù hợp; vẫn cần `AI_FREE_TIER_CONFIRMED=true` và `GROQ_API_KEY` trong `.env` riêng. Không đưa khóa vào frontend/Git/log. Model và HTTPS endpoint cố định trong backend, redirect bị từ chối. GET có thể đọc lại gợi ý đã lưu của chính người được giao khi tính năng được tắt; không tạo lượt mạng mới.

```powershell
# Mock Groq + HTTP + MySQL trong database thử riêng, trống và có khóa chống chạy trùng.
bun run test:ai-feedback:integration

# Toàn dự án; bước AI dùng mock, không gửi thư hoặc gọi Groq thật.
bun run verify:demo

# Tùy chọn thủ công: lặp suite mock rồi thêm đúng một lượt thật bằng bài giả lập.
# Không đưa lệnh --live vào CI hoặc nghiệm thu tự động.
node apps/api/database/ai-feedback.integration.mjs --live
```

Khi kiểm thử, `acceptanceContext` từ chối database thử không rỗng, chỉ khởi tạo/dọn dữ liệu do suite tạo. Đồng hồ quota được mô phỏng bằng dữ liệu test; không sửa lịch sử trong database chính. Kiểm thử nâng cấp 010 → 011 giữ tài khoản và chạy lại migration không tạo thay đổi. Kiểm thử nền SQL tái chạy SQL dữ liệu 010 để kiểm tra tính lặp an toàn, không xóa một migration cũ ở giữa lịch sử khi đã có migration mới.

## Kết quả nghiệm thu

**Chặng C hoàn tất ngày 05/11/2026.** `bun run verify:demo` hoàn tất lúc **18:37:02 giờ Việt Nam**, **22/22 bước đạt**, gồm **74 kiểm thử API**, **116 kiểm thử web**, **15 kiểm thử công cụ AI ngoại tuyến**, build/lint, các bộ HTTP/MySQL và các luồng nhiều vai trò cũ. Bộ tích hợp AI có **15 nhóm tình huống**, dùng phản hồi giả, không tiêu hao quota Groq.

Dấu vân tay mã nguồn: `ee421995afb9c6d16c1002ac424df3f30cb13624fce20b2b169843f2bc68aef0`. Artifact `artifacts/verification/latest.json` có `status: passed`, `testDatabaseEmpty: true`. Mã không thay đổi trong lượt nghiệm thu; các tài liệu và cấu hình riêng được cập nhật sau đó.

Đã chạy thêm đúng **một lượt Groq thật qua HTTP → API → MySQL** với bài giả lập trong database thử. Toàn suite thủ công có 16 nhóm đạt, 10 response Groq giả và 1 request thật; usage thật **1.387 input + 569 output = 1.956 token**. Kết quả được lưu/đọc qua API trong lượt kiểm tra; dữ liệu mẫu đã được dọn bằng cơ chế của suite. Không gửi bài học viên thật hoặc thử SMTP.

Migration 011 đã áp dụng lên database chính: **44 bảng ứng dụng, không có migration chờ**. Báo cáo `artifacts/verification/ai-migration-preservation.json` đối chiếu số dòng và SHA-256 trên các cột cũ của cả 42 bảng trước/sau, xác nhận `oldRowsPreserved: true`. Hai bảng mới được thêm; các đánh giá cũ có nguồn AI null. Báo cáo không chứa nội dung dòng, khóa API hoặc URL kết nối.

API và web cục bộ đã khởi động bằng bản hiện tại; web/session trả 200, endpoint AI mới trả 401 khi chưa đăng nhập. Bản chính đặt `AI_FEEDBACK_ENABLED=false`; không tạo dữ liệu AI thử trong database chính. Đây là backend sẵn sàng cho Chặng D, không phải nút AI đã xuất hiện trên giao diện.

Không xem các kiểm thử kỹ thuật là chứng nhận độ chính xác chấm; giới hạn Chặng B vẫn áp dụng. Chặng D/E chưa triển khai.
