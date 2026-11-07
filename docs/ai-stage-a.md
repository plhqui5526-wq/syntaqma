# Chặng A — Phép thử Groq bằng bài viết giả lập

Ngày 05/11/2026. Đây là công cụ chạy tay, chưa tích hợp vào trang Giáo viên. Không đọc/ghi CSDL, không gửi bài học viên thật, không tự công bố phản hồi hoặc hoàn tất KPI.

## Cấu hình riêng

Trong `apps/api/.env`, điền `GROQ_API_KEY`, giữ `GROQ_TEST_MODEL=openai/gpt-oss-120b`. Chỉ đặt `AI_FREE_TIER_CONFIRMED=true` sau khi kiểm tra tài khoản đang ở Free trong Groq Console. Cờ này là xác nhận của người cấu hình, không phải bằng chứng API tự xác minh billing. Không nâng cấp Developer trong phép thử. Không gửi khóa vào chat hoặc lưu trong Git.

[Tạo khóa theo tài liệu Groq](https://console.groq.com/docs/quickstart), [Free/Developer](https://console.groq.com/docs/billing-faqs), [giới hạn tài khoản](https://console.groq.com/docs/rate-limits).

## Chạy từ thư mục dự án

```powershell
# Chuẩn bị/kiểm tra cấu hình, không gửi yêu cầu ra ngoài.
bun run ai:check

# Mỗi lệnh dưới gửi tối đa một yêu cầu; không tự thử lại khi lỗi.
bun run ai:check --live --case=errors
bun run ai:check --live --case=correct
bun run ai:check --live --case=no-rubric

# Kiểm thử công cụ bằng phản hồi giả, không gọi dịch vụ.
node --test apps/api/database/ai-check.test.mjs
```

Ba bài giả lập cố định nằm trong `apps/api/database/ai-check.mjs`. Rubric lấy từ `database/content/paragraph-writing-v1.json` đang có: bốn tiêu chí và mức 1–4; bài no-rubric chỉ nhận xét, không sinh điểm. Chưa tạo prompt/rubric chính thức mới cho sản phẩm.

Endpoint/model được cố định, không theo URL do người dùng truyền vào. Mỗi yêu cầu giới hạn output 1.800 token, reasoning low, timeout 45 giây, không streaming/tools hoặc chuyển provider/model tự động. Hết quota thì dừng; có thể chờ theo header rồi chủ động chạy lại. Không chạy công cụ này như một bộ phận của `verify:demo`, CI hoặc mỗi lần mở web vì chúng sẽ tạo lượt gọi thật.

## Kết quả và cách đọc

`artifacts/ai-check/latest.json` và tệp theo case/mode lưu trạng thái, HTTP, thời gian tổng, token usage nếu có, một số header quota và phản hồi đã kiểm tra. Thư mục này bị Git bỏ qua. Console không in khóa, toàn bộ môi trường hoặc body lỗi của nhà cung cấp. Không lưu reasoning của model.

`prepared` chỉ có nghĩa công cụ sẵn sàng; chưa gọi API. `passed` trong mode live nghĩa request trả thành công, đúng model/cấu trúc/tiêu chí/trích đoạn; **không phải chứng nhận chất lượng chấm**. `blocked` hoặc `failed` chưa hoàn tất phép thử. Báo cáo giữ `qualityReviewedByHuman: false` cho đến khi thực hiện đối chiếu riêng ở Chặng B.

Structured Outputs strict hỗ trợ định dạng nhưng vẫn cần validation. Công cụ kiểm tra đủ tiêu chí, mức hợp lệ và trích đoạn nguyên văn không mơ hồ; không tin chỉ số ký tự do AI tự tạo. [Tài liệu Structured Outputs](https://console.groq.com/docs/structured-outputs), [tham số API](https://console.groq.com/docs/api-reference).

## Trạng thái bàn giao

**Chặng A hoàn tất ngày 05/11/2026**, ba lượt gọi thật lúc khoảng 14:32–14:33 giờ Việt Nam, tài khoản đã được Quí xác nhận ở Free. Cả ba trả HTTP 200, đúng model GPT-OSS 120B và qua validation:

| Bài giả lập | Thời gian tổng | Input token | Output token | Tổng token | Kết quả cấu trúc |
| --- | --- | --- | --- | --- | --- |
| Có bốn lỗi ngữ pháp | 2.048 ms | 699 | 578 | 1.277 | Đủ 4 tiêu chí, 4 trích đoạn khớp bài |
| Đúng ngữ pháp | 1.858 ms | 701 | 507 | 1.208 | Đủ 4 tiêu chí, 2 nhận xét đoạn |
| Không có rubric | 891 ms | 424 | 154 | 578 | Criteria rỗng, không sinh điểm |

Tổng **3 yêu cầu, 3.063 token** theo trường usage của Groq, không có retry. Header trả giới hạn 1.000 request/ngày và 8.000 token/phút; counter request lần lượt còn 999/998/997. Không dùng counter này để kết luận đã kiểm tra toàn bộ chính sách billing; phần Free dựa trên xác nhận của Quí. Độ trễ là ba mẫu đo riêng lẻ, không phải cam kết hiệu năng.

AI chỉ ra đúng bốn lỗi được cài trong bài errors: `I likes`, `subject are`, thì của câu có `yesterday`, và thiếu `to` sau `want`. Tuy nhiên, ở bài correct, model vẫn khuyên dùng cấu trúc phức tạp hơn và giảm mức Tổ chức ý vì thiếu từ nối. Đây là điểm cần đối chiếu ở Chặng B với trình độ người học; không coi mỗi góp ý của AI là lỗi bắt buộc sửa. Các mức trong rubric nguồn còn chung. Chưa có bộ bài chuẩn hoặc đánh giá độc lập của Giáo viên, nên chưa chứng nhận độ chính xác chấm.

**10/10 kiểm thử công cụ bằng phản hồi giả đạt**, kiểm tra định dạng mã đạt. Kiểm thử bao gồm chặn thiếu cấu hình/model ngoài phạm vi, không gọi mạng khi preflight, không lộ khóa qua lỗi, không retry 429, không tạo điểm khi thiếu rubric và không chấp nhận trích đoạn/tiêu chí sai hoặc output bị cắt. Không chạy lại bộ `verify:demo` toàn dự án trong chặng công cụ riêng này; artifact nghiệm thu tổng thể trước đó vẫn thuộc phiên bản trước khi thêm công cụ AI.

CSDL, trang chấm, luồng phân công/lưu nháp/công bố và KPI hiện tại không thay đổi trong Chặng A. Tiếp theo là Chặng B: đối chiếu chất lượng trên bộ bài mẫu có người đánh giá.
