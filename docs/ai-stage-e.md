# AI hỗ trợ chấm bài — Chặng E: nghiệm thu

Ngày 05/11/2026. Phạm vi là kiểm tra phần mềm và vài lượt thật bằng bài hư cấu, giữ mô hình **AI gợi ý → Giáo viên kiểm tra, sửa và công bố**. Không nhập thêm Unit, thay rubric/prompt/model, thêm thư viện hoặc migration. Bộ điểm chuẩn do Giáo viên phê duyệt vẫn chưa có.

## Kết luận về mức sẵn sàng

Luồng kỹ thuật có thể dùng trong bản thử nghiệm trợ lý Giáo viên với bước kiểm tra thủ công bắt buộc. Chưa chứng nhận chất lượng chấm hoặc độ ổn định của model. Không suy ra tỷ lệ chính xác từ số ca kỹ thuật đạt hoặc từ bốn request thật dưới đây.

Có hai hạn chế nội dung quan sát được: AI vẫn có thể coi biến thể chính tả Anh–Anh là lỗi và có thể trả nhận xét tiếng Anh dù prompt yêu cầu tiếng Việt. Có một đầu ra thật bị từ chối bằng `INVALID_RESPONSE`; lượt chẩn đoán riêng sau đó hợp lệ nhưng không xác định được nguyên nhân cụ thể của lượt trước. Giữ nguyên cả báo cáo thất bại và báo cáo chẩn đoán, không thay lượt thất bại bằng kết quả tốt hơn.

## Những phần bổ sung và sửa

- Sửa phân loại một trường hợp JSON sai: phản hồi gốc `null` (hoặc kiểu không phải object) trả `INVALID_RESPONSE`, thay vì bị phân loại chung là lỗi dịch vụ. Không trả kết quả một phần cho Giáo viên.
- Thêm sáu ca API: 401/403/500/503 không thử lại hoặc lộ body; refusal/choices thiếu/JSON null/output quá lớn; số liệu usage sai và khóa bị phản chiếu trong đầu ra phải được xử lý an toàn.
- Thêm bốn ca giao diện: rời rồi mở lại khi yêu cầu chưa rõ kết quả; AI về sau khi Giáo viên công bố; chờ `Retry-After` và xác nhận mới trước khi gửi lại; chấm tay vẫn lưu được khi AI lỗi hoặc hết hai lượt.
- Bổ sung hai nhóm HTTP/MySQL: yêu cầu không có dấu xác nhận/Origin khác bị chặn trước khi gọi provider; gia hạn phân công làm gợi ý cũ không còn áp dụng mới, nhưng nguồn AI của nháp đã áp dụng vẫn được giữ khi tiếp tục sửa thủ công. Không tăng KPI khi chỉ tạo hoặc lưu nháp.
- Thêm chế độ nghiệm thu thủ công vào công cụ tích hợp hiện có, có giới hạn lượt, khoảng cách gọi thật và báo cáo riêng trong vùng artifact bị Git bỏ qua. Mặc định nghiệm thu vẫn dùng provider giả lập.

## Ma trận kiểm tra

| Rủi ro / hành vi | Bằng chứng |
| --- | --- |
| Thiếu phiên, sai quyền, sai người được giao, tự chấm, giả nguồn AI | HTTP/MySQL AI; validation/save của phản hồi |
| Yêu cầu từ Origin khác, thiếu xác nhận gửi dữ liệu | HTTP/MySQL AI và guard đang có |
| Email/hồ sơ/dàn ý riêng lọt vào payload AI; phản chiếu khóa trong kết quả | Contract/provider tests; bộ tích hợp kiểm tra payload; không gửi bài thật |
| Hai tab/gửi lại/tải lại tạo thêm lượt | Request key, cache; ca đồng thời và UI khôi phục/polling chỉ GET |
| JSON sai/null, thiếu hoặc sai criterion/score, refusal, output cắt, quote không khớp | Contract/provider tests và HTTP/MySQL với phản hồi giả |
| Emoji, quy ước vị trí UTF-16, trích đoạn lặp | Contract tests xác định vị trí cục bộ; không tin offset AI tự tạo |
| 429/timeout/5xx, giới hạn toàn hệ thống/Giáo viên/hai lượt | Provider/HTTP/MySQL và UI `Retry-After`; không tự retry hoặc chuyển provider |
| Quyền/phân công bị đổi, gia hạn, phản hồi đã công bố lúc chờ | HTTP/MySQL kiểm tra trước/sau mạng; UI kết quả về muộn không ghi đè |
| Bản nháp/nhận xét đoạn/phiên bản bị mất | Các ca Feedback hiện có và ca AI bổ sung |
| Nháp/lịch sử AI lộ cho Người học, AI tự tăng KPI | HTTP/MySQL; Người học chỉ thấy bản công bố và nhãn hỗ trợ AI |
| Luồng thật lưu/đọc/cache/áp dụng/công bố | Ba kết quả hợp lệ qua Groq → HTTP/API → MySQL → thao tác tài khoản Giáo viên được mô phỏng |

Các thao tác tài khoản Giáo viên trong công cụ là **mô phỏng qua API bằng tài khoản mẫu**, không phải Giáo viên thật đã phê duyệt chất lượng. Bản sửa tổng quan/chọn kết luận trong fixture chỉ kiểm chứng luồng và KPI. Kiểm tra trực quan ở Chặng D đã đi trọn đến Người học; Chặng E bổ sung kiểm thử tự động, không ghi nhận một phiên kiểm tra trình duyệt mới.

## Bốn request thật và nhận xét chất lượng

Chỉ gửi bài hư cấu tới Groq, dùng `openai/gpt-oss-120b` và `beginner-v2`. Bài có rubric dùng snapshot thật của đề Unit 1 trong database thử. Không nâng gói, đổi model hoặc dùng cơ chế dự phòng trả phí.

| Lượt | Trường hợp | Kết quả | Thời gian gọi API | Token đã biết |
| --- | --- | --- | ---: | ---: |
| 1 | Bài đúng, có rubric | Hợp lệ; 0 nhận xét lỗi đoạn, ưu tiên sửa rỗng; lưu/đọc/cache/công bố và nhãn Người học đúng | 1.709 ms | 1.885 |
| 2 | Bài có bốn lỗi, có rubric | Hợp lệ; trích đúng bốn vị trí lỗi, nhưng có góp ý thừa về chính tả | 2.868 ms | 2.286 |
| 3 | Bài đúng, không rubric | `INVALID_RESPONSE`; không có feedback được phép áp dụng; suite dừng và dọn dữ liệu | 1.694 ms | Không có số liệu |
| 4 | Chẩn đoán riêng đúng bài không rubric | Hợp lệ; `criteria=[]`, không sinh điểm; nhận xét lại bằng tiếng Anh | 1.240 ms | 1.009 |

Tổng **4 request, 3 đầu ra hợp lệ, 1 đầu ra bị chặn**. Ba đầu ra hợp lệ đã qua lưu/đọc/cache và công bố bằng tài khoản mẫu. Lượt 3 không đi tiếp các bước đó. Tổng usage ghi nhận **5.180 token ở ba lượt có số liệu**; không coi đây là tổng đầy đủ của cả bốn lượt. Runtime vẫn giữ reservation cho lượt thất bại. Không gọi thêm để cố đạt một báo cáo toàn màu xanh.

Lỗi nội dung cụ thể ở lượt 2: AI sửa `My sister help me practise English.` thành `My sister helps me practice English.` và nói cần chính tả chuẩn. `help → helps` đúng; ép đổi `practise → practice` như một lỗi là không phù hợp. `practise` là động từ Anh–Anh, `practice` là cách viết Anh–Mỹ. Đối chiếu [Cambridge Dictionary](https://dictionary.cambridge.org/dictionary/english/practise?q=practise_1). Điểm theo tiêu chí vẫn chỉ là gợi ý; không có chuyên gia độc lập xác nhận mức điểm.

Lượt 4 có `overall` bắt đầu bằng “Good job…” cùng `strengths` tiếng Anh, trái yêu cầu nhận xét tiếng Việt. Backend bảo đảm cấu trúc/tiêu chí/vị trí trích đoạn, không chứng minh ngôn ngữ hoặc tính đúng của lập luận. Giáo viên cần kiểm tra và sửa trước khi công bố, kể cả với đầu ra đã qua validation.

Báo cáo gốc, giữ riêng từng lần chạy:

- `artifacts/ai-check/stage-e-http-2026-11-05T12-56-14.075Z.json`: ba request đầu, `status=failed`, dừng sau đầu ra sai; `testDatabaseCleaned=true`.
- `artifacts/ai-check/stage-e-http-2026-11-05T13-00-30.551Z.json`: request chẩn đoán riêng, `status=passed`, `testDatabaseCleaned=true`.

Lượt thất bại đầu không giữ raw provider response nên chưa biết chi tiết phần nào sai; chỉ có mã validation và thời gian. Chế độ chẩn đoán sau đó giữ metadata/ứng viên JSON của bài hư cấu, ẩn khóa, bỏ header/reasoning/error body; kết quả hợp lệ nên không tái hiện được lỗi cũ. Đây là giới hạn bằng chứng, không phải bằng chứng lỗi không còn.

## Tái kiểm tra và vận hành

Đóng demo/kiểm thử khác và bảo đảm database thử riêng trống. Các công cụ từ chối chạy trên database có dữ liệu hoặc đang bị dùng; không reset database chính.

```powershell
# Nghiệm thu thường xuyên: không gọi Groq thật.
bun run verify:demo

# Thử thật thủ công, tối đa 3 bài hư cấu; có thể dừng nếu đầu ra sai.
bun run build:api
node apps/api/database/ai-feedback.integration.mjs --live-suite

# Chẩn đoán riêng 1 bài hư cấu không rubric, chỉ chạy khi chủ động cần.
node apps/api/database/ai-feedback.integration.mjs --live-no-rubric
```

Giữ khóa ở `.env` riêng và tài khoản ở gói Free đã xác nhận. Các lệnh live cần `AI_FREE_TIER_CONFIRMED=true` và khóa có sẵn; không đưa chúng vào CI hoặc nghiệm thu tự động. Live suite chờ ít nhất 60 giây giữa các lần bắt đầu gọi thật, không reset đồng hồ quota giữa các request thật. Thao tác mô phỏng thời gian chỉ áp dụng cho các lượt provider giả trong database thử.

Nếu dịch vụ lỗi/hết quota, Giáo viên tiếp tục chấm tay. Có thể đổi `AI_FEEDBACK_ENABLED=false` trong cấu hình riêng và khởi động lại API để dừng tạo gợi ý; vẫn cho người được giao đọc lại kết quả đã lưu. Không yêu cầu người dùng đưa khóa lên chat hoặc log. Việc nâng gói hoặc thay model/provider là quyết định riêng, không tự thực hiện khi gặp lỗi.

Sau đợt A–E, việc cần làm về chất lượng là chuẩn bị bộ bài và điểm/nhận xét mẫu được Giáo viên phê duyệt, đo lỗi góp ý thừa, mức điểm và ngôn ngữ; sau đó mới quyết định sửa prompt hoặc thử model khác. Mọi đổi prompt/model phải có phiên bản và chạy lại bộ đối chiếu. Các hạn chế trên không được che bằng cách tự sửa/xóa dấu vết đầu ra thử nghiệm.

## Kết quả nghiệm thu tự động và runtime

Nghiệm thu tự động cuối: **20:03:56 05/11/2026 giờ Việt Nam**, **22/22 bước đạt**, 80 kiểm thử API, 130 web, 15 công cụ AI ngoại tuyến, 18 nhóm HTTP/MySQL AI giả lập (0 request thật trong lệnh nghiệm thu). Dấu vân tay: `f5330ffdb914a4b35a5bfdee4d7dfa3ee325a9b61d30b9399ae70f2e2c2287df`. Artifact: `artifacts/verification/latest.json`. Database thử đã trống; API được nạp lại, web/session trả 200, endpoint gợi ý chưa đăng nhập trả 401. Database chính vẫn 44 bảng ứng dụng, migration 001–011 và không có migration chờ; 0 lượt AI thử trong database chính. Cấu hình AI hiện có giữ bật, không thêm migration hoặc sửa dữ liệu học viên.
