# B2 — Đồng bộ định danh nội dung, phiên bản khóa học và tiến độ

Ngày kiểm chứng: 10/11/2026. **Hoàn tất triển khai và kiểm chứng trên CSDL thử; CHƯA áp dụng vào CSDL ứng dụng. Không bắt đầu B3.**

## 1. Phạm vi đã thực hiện

- Khóa chính hiện có là định danh nội dung chuẩn cho khóa học, bài học, hoạt động, đề viết, rubric, tiêu chí và mức đánh giá. Không tái sinh bất kỳ PK/FK cũ nào; không đổi ID đáp án/nhóm lựa chọn. `HocPhan.maCongKhai` giữ nguyên.
- Cột mã cũ và `BaiHoc.duongDan` được giữ làm bí danh chuyển tiếp cho URL, import và rollback; nội dung mới dùng chính PK trong những cột tương thích, không sinh nguồn định danh nghiệp vụ thứ hai. Chưa DROP cấu trúc cũ.
- Migration mới duy nhất: `013_cdm_content_context.sql`. Nới 7 cột mã tương thích và đường dẫn lên miền VARCHAR(191), bổ sung phiên bản **BanNhap** cho khóa chưa có phiên bản. Không đổi trạng thái khóa học, phiên bản đã xuất bản hoặc hành trình học hiện có.
- Tiến độ: chuẩn hóa `currentActivityId`, keys của `answers`/`readingPositions`, `completedActivityIds`, `queueOrder`, `navigationHistory`. Giữ nguyên values, attempts, thứ tự, flags, revision, request ID, cursor FK và timestamp. `contentVersion` trong JSON/API dùng PK của bài bất biến; giá trị version cũ giữ lại để đọc client/rollback cũ.
- Không sửa thiết kế trang/CSS, quy tắc học tuần tự, CDM đã khóa hoặc SQL 001–012.

## 2. Các vị trí phụ thuộc định danh và cách xử lý

| Vị trí | File / trách nhiệm |
| --- | --- |
| SQL và liên kết nội dung | `src/learning/catalog.service.ts`, `src/writing/writing.service.ts`: lấy PK; xác định khóa qua HocPhan → PhienBanKhoaHoc → KhoaHoc, giữ hành trình trên phiên bản cũ. |
| Ánh xạ có phạm vi | `src/learning/content-identifiers.ts`: tìm PK/bí danh/đường dẫn; thiếu → 404, nhiều kết quả → 409. `content-identity.ts`: mapping hoạt động theo đúng bài, không đổi option/group. |
| JSON đã lưu | `src/learning/progress.service.ts` chuẩn hóa trước restore/idempotency. `database/cdm-content-backfill.mjs` lập toàn bộ kế hoạch trước UPDATE, khóa hàng và transaction; ID lỗi làm dừng toàn batch, không khởi tạo lại. |
| Request/response | `learning.controller.ts`, `writing.controller.ts`, contracts và validation: header `X-Syntaqma-Content-Ids: pk` chọn PK; thiếu header vẫn trả miền mã cũ cho client đang mở. Cả hai loại request được chuẩn hóa về cùng PK. |
| URL | `CatalogPage.tsx`, `LessonPage.tsx`, `content-storage.ts`: ánh xạ course và lesson riêng; giữ query/hash; Learn/Practice không bị lẫn không gian. URL cũ được backend xử lý, không chọn bài khác khi ambiguous. |
| Trạng thái tạm trình duyệt | `content-storage.ts`: key v2 theo account + space + lesson PK; chuyển keys nháp và pending activity ID trước khi lọc. Giữ nguồn cũ; receipt ngăn nạp lại nguồn cũ không đổi lên nháp mới hơn; xung đột/version lạ/JSON lỗi/quota đều giữ dữ liệu và chặn ghi không an toàn. |
| Nội dung xuất bản mới | `authoring/publication.ts`, `writing-authoring/task-publication.ts` và service liên quan dùng PK làm định danh trả về; clone mới là bản nội dung mới hợp lệ, không sửa ID hay tiến độ bản trước. |
| Import và seed | `import-unit.mjs`, `import-writing-rubric.mjs`, `seed.mjs`: tra nguồn bằng PK; mã của gói nhập còn là provenance/bí danh tương thích. Không sửa nội dung bất biến đã được dùng. |
| Dữ liệu lịch sử | Snapshot đã lưu không được viết lại. DTO workspace chuẩn hóa task/course qua FK; tiêu chí rubric hiện dùng PK sẵn. Kiểm thử phản hồi/lịch sử xác nhận không mất dữ liệu. Không triển khai thay đổi cấu trúc B3–B7. |

Các đường dẫn trong bảng tính từ `apps/api/`, ngoại trừ component frontend ở `apps/web/src/features/learning/`.

## 3. Kết quả acceptance gates

| Gate | Kết quả chạy thực tế |
| --- | --- |
| B2-identity | Đạt trên test: mapping duy nhất/đảo được; giữ PK/FK cũ, phát hiện cả collision theo MySQL collation; alias trùng PK khác bị chặn. |
| B2-json | Đạt: 17/17 tiến độ chuyển đổi; đảo mapping đối chiếu đầy đủ; mọi cột ngoài JSON không đổi; chạy lại không UPDATE thêm; ID không ánh xạ dừng trước mọi ghi. |
| B2-unfinished | Đạt: đang đọc đoạn 2, sai chờ tiếp tục, câu sai cuối hàng đợi, đúng chưa tiếp tục, đã hoàn thành; reload và phiên đăng nhập độc lập khôi phục đúng. |
| B2-pending | Đạt: ngắt HTTP sau commit, gửi lại cùng request ID với ID cũ/mới chỉ ghi một lần; competing stale request trả 409; pending local được giữ. |
| B2-urls | Đạt: cũ/PK/đường dẫn, query/hash, wrong-space, unknown/ambiguous; cả miền response cũ và mới qua frontend parser. |
| B2-storage | Đạt: 10 ca lưu nháp + 5 ca route/component; khác account/version, unknown/mixed keys, quota, nguồn thay đổi đều không xóa backup hoặc ghi đè mù. |
| B2-multiple-tabs | Đạt: hai phiên/request cạnh tranh trên CSDL thật của test; revision chặn ghi đè. Nháp chưa gửi vẫn là dữ liệu cục bộ của từng tab. |
| B2-access | Đạt: học tuần tự/staff/bài viết/quyền/no-answer-leak; thêm đúng 4 bản nháp; xuất bản clone không đổi hành trình/tiến độ bản cũ. |
| B2-id-domain | Đạt: PK 191 ký tự có `:`, `/`, `%`, `?` đi qua HTTP encode, SQL, validation, chấm và rollback; ID thiếu/không tồn tại bị chặn. |

Kết quả bổ trợ: **14 nhóm tích hợp B2; 99 nhóm hồi quy API trong 8 bộ** (auth 11, administration 15, learning 10, writing 13, feedback 20, authoring 12, writing-authoring 11, reports 7); **24 unit backend; 50 test frontend; 11 test chuẩn bị B0; 8 response API thực của fixture qua parser frontend**. Backend lint, build B2/rollback, typecheck/build frontend vào cache đều đạt.

## 4. Đối chiếu fixture 012 trước/sau 013 + backfill

Fixture tổng hợp chỉ dùng tài khoản `example.test`, có lịch sử chấm/phân công/nhiều lần nộp và các trạng thái đang học. Đã phục hồi fixture thành CSDL riêng, không chạy trên DB ứng dụng. So sánh ngay sau backfill, trước các request test phát sinh dữ liệu mới:

| Bảng | Trước | Sau | Đối chiếu |
| --- | ---: | ---: | --- |
| `khoahoc` | 6 | 6 | Hash giữ nguyên |
| `phienbankhoahoc` | 3 | 7 | Thêm 4 bản nháp |
| `hocphan` | 19 | 19 | Hash giữ nguyên |
| `baihoc` | 8 | 8 | Hash giữ nguyên |
| `hoatdongbaihoc` | 79 | 79 | Hash giữ nguyên |
| `hanhtrinhhoctap` | 10 | 10 | Hash giữ nguyên |
| `tiendobaihoc` | 17 | 17 | JSON ID đổi, ngữ nghĩa giữ nguyên |
| `lantraloihoatdong` | 200 | 200 | Hash giữ nguyên |
| `bainopviet` | 2 | 2 | Hash giữ nguyên |
| `danhgiabaiviet` | 2 | 2 | Hash giữ nguyên |
| `nhatkyphancongcongviec` | 10 | 10 | Hash giữ nguyên |
| `nhatkyquantrivaitro` | 3 | 3 | Hash giữ nguyên |

Trong **46 bảng** fixture, chỉ `_SyntaqmaMigration`, `PhienBanKhoaHoc`, `TienDoBaiHoc` khác hash theo đúng thay đổi được phép. Tất cả bảng còn lại giữ hash toàn bộ hàng. Migration thêm một hàng lịch sử; phiên bản tăng 3 → 7 vì fixture có thêm một phiên bản lịch sử ngoài hai phiên bản gốc; đúng bốn phiên bản thiếu được thêm nháp. Tiến độ không tăng/giảm số hàng. PK/FK và dữ liệu ngoài JSON được assert riêng; không chỉ so số lượng.

Cài mới 001–013 và nâng fixture 012 có cùng schema hash:
`d7d13b989f86aab42ff8b5855760e9e3f2ec10d728a0bee3c4b06ba866e7b9a4`.

## 5. Tương thích và rollback

| Kết hợp | Hành vi đã kiểm chứng |
| --- | --- |
| Frontend cũ + backend B2 | Không gửi header PK → legacy response; backend nhận request cũ, chuẩn hóa rồi lưu PK. Pending retry không nhân sự kiện. |
| Frontend B2 + backend B2 | Header PK → canonical response, metadata để chuyển URL/cache cũ. |
| Frontend B2 + B1 trước chuyển đổi | Không có metadata thì giữ miền legacy; không tự ép ID sang PK khi backend chưa hỗ trợ. |
| Frontend cũ/B2 + **B1 đã vá** trên 013 | Legacy response + metadata tùy header; nhận PK URL/request; đọc và ghi tiến độ canonical; trở lại B2 vẫn cùng trạng thái. Workspace viết B2 đọc lại đúng, snapshot lưu không thay đổi. |

**B1 nguyên bản KHÔNG an toàn sau backfill.** Negative control xác minh restore cũ làm rơi ID hoạt động PK. Không dùng bản đó để rollback B2.

Bản tương thích độc lập dựa trên B1 revision `46f62c3994a11f6792e81f23857ea7f4a0c7c276`; patch tại `database/cdm-b2/rollback-b1-compat.patch`, SHA-256 `19ab253bb60ee3b49edd50d2412b29e77f70e324203260fc56ba46cc01137324`. `database/cdm-b2/prepare-rollback.mjs` xuất source từ revision này vào cache riêng, kiểm tra/applies patch, build cả bản gốc và bản vá; không đè working tree/dist hiện tại. Manifest build nằm ở `apps/api/node_modules/.cache/b2-20261110/rollback-manifest.json`.

Đã chạy bản vá trên schema 013 với tiến độ PK, URL cũ/mới, pending replay, PK 191 ký tự, workspace viết, đăng ký/xác minh giả/đăng nhập/hồ sơ/cấp và kết thúc quyền/đăng xuất. Kiểm chứng quay lại B2 giữ trạng thái. Nếu dùng sau triển khai: dừng/drain B2, đổi **chỉ backend** sang `dist/main.js` của manifest đã kiểm checksum, giữ schema 013 và dữ liệu canonical, kiểm tra rồi mở ghi. **Không chạy CLI migration B1 hoặc hạ schema.**

## 6. CSDL ứng dụng và các chỉnh sửa đang có

Hậu kiểm chỉ đọc xác nhận `syntaqma` vẫn có migration 001–012, chỉ 013 pending; schema hash `d3a7d17937be65c60704823a736b38d92775093c3e3bf4b71b83e6c59825fb0f`. Có 8 tiến độ cần chuyển nhưng 0 ID không ánh xạ; 4 khóa chưa có phiên bản vẫn chưa được thêm phiên bản thật. Toàn bộ bảng/hash dữ liệu so với đầu lượt B2 giữ nguyên, bao gồm tài khoản/phiên/quyền/khảo sát/lịch sử và tiến độ.

Backend B1 PID 2464 tại port 3000 và frontend preview PID 7504 tại port 5173 vẫn chạy; API anonymous session và HTML đều HTTP 200; frontend vẫn tải `/assets/index-DFz7WwXQ.js`. Không restart/triển khai B2. Build thử để trong cache riêng. Không gửi SMTP/AI thật. Không commit/push/stage; các chỉnh sửa giao diện có sẵn được đối chiếu theo checksum đầu lượt. Xem `preservation-proof.json` và `changed-files.md` trong thư mục bằng chứng.

## 7. Cách chạy lại kiểm chứng

Từ `apps/api`: `bun run test:cdm:b2` (build B2 vào cache, dựng rollback độc lập, fresh + fixture upgrade), `bun run test:cdm:b2:regression` (8 bộ hồi quy với build B2 và DB test được quản lý riêng), `bun run cdm:b2:preflight` (chỉ đọc). Cần Node 24 hỗ trợ đọc module TypeScript thuần và Git revision B1 còn có sẵn. Công cụ chỉ dọn schema test do chính tiến trình tạo; không tái dùng DB ứng dụng/test tùy ý.

Không dùng lệnh build thông thường trong lúc phục vụ B1 từ `apps/api/dist` hoặc frontend preview nếu muốn giữ release đang chạy; dùng đường build cache đã chuẩn bị.

## 8. Kế hoạch áp dụng thật — cần phê duyệt riêng

1. Khóa checksum CDM/001–013, Git/source/build B2 và bản B1 tương thích. Kiểm tra DB vẫn đúng 012, chỉ 013 pending, mapping không lỗi. Không dùng báo cáo lần này thay preflight tại thời điểm triển khai.
2. Tạm ngừng và drain mọi nguồn ghi (API, request đang xử lý, job/CLI/import); kiểm chứng không còn writer. Cần duy trì ngừng ghi suốt migration, backfill và hậu kiểm.
3. Backup mới bằng B0, bảo vệ file riêng và phục hồi thử vào schema test; đối chiếu đầy đủ. Backup phải còn mới theo guard 15 phút khi bắt đầu backfill; nếu quá hạn, tạo backup mới trong khoảng ngừng ghi và kiểm chứng lại trước khi dùng.
4. Chạy duy nhất migration 013 bằng runner hiện có. Xác minh history/checksum/schema, 4 bản nháp, trạng thái công bố không đổi. Nếu migration ngắt: giữ trạng thái để điều tra; không force/baseline/restore tự động.
5. Từ wrapper triển khai đã được xem xét, gọi `applyApprovedContentBackfill(connection, {approved: true, backupFile})` sau khi được duyệt. Hàm mặc định từ chối; kiểm checksum backup, đúng server/database, độ mới, schema 013 hoàn tất và dữ liệu tiến độ chưa thay đổi kể từ backup; rồi mới transaction chuyển đổi. Đã kiểm chứng entrypoint này trên DB test, gồm chạy lại no-op và từ chối backup cũ sau khi tiến độ phát sinh ghi. Không có CLI tự chuyển đổi DB thật.
6. Đối chiếu toàn bộ dữ liệu ngoài thay đổi cho phép, đảo mapping tiến độ và kiểm tra revision/request/attempts/queue/reading/navigation. Preflight đích phải không còn pending/missing version/unmapped/pending conversion. Chạy API B1/B2 cần thiết với mail giả và dữ liệu kiểm thử an toàn; kiểm tra client cũ/mới, quyền tuần tự và người đang học dở.
7. Chỉ mở ghi sau hậu kiểm bắt buộc đạt. Nếu schema/backfill đúng nhưng B2 lỗi ứng dụng, đổi sang **B1 đã vá**; giữ schema và tiến độ canonical. Không hạ schema hoặc xóa dữ liệu.

## 9. Giới hạn bằng chứng và rủi ro còn lại

- Chưa chạy migration/backfill/hậu kiểm ghi trên CSDL thật, chưa có backup mới phục vụ triển khai thật. Điều này tuân thủ giới hạn phê duyệt.
- Thiết bị khác được kiểm chứng bằng phiên HTTP/cookie độc lập và component remount; chưa thử thủ công bằng hai thiết bị vật lý. Nháp chưa gửi không được hứa đồng bộ qua thiết bị. sessionStorage riêng từng tab, không phải cơ chế đồng bộ chéo tab; server revision mới là hàng rào chống ghi đè.
- Chưa thực hiện khảo sát trực quan toàn UI, benchmark tải lớn hoặc thử SMTP/AI bên ngoài; không có thay đổi bố cục/CSS trong B2.
- Mã cũ còn tồn tại để tương thích URL/import/rollback cho tới B8. Không được bỏ sớm khi còn client cũ hoặc công cụ phụ thuộc; PK là định danh chuẩn duy nhất cho xử lý B2.
- Migration MySQL gồm nhiều DDL không phải transaction toàn file; nếu gián đoạn phải điều tra trạng thái thực, không ép thành công. Cần khoảng bảo trì phù hợp lúc áp dụng thật.

## 10. Bằng chứng chính

- Tích hợp B2: `artifacts/verification/cdm-b2/1794282949523/result.json`.
- Hồi quy API: `artifacts/verification/cdm-b2/regressions-1794282650912/result.json`.
- Preflight ứng dụng chỉ đọc: `artifacts/verification/cdm-b2/preflight-1794283147676/result.json`.
- Snapshot ứng dụng cuối: `artifacts/verification/cdm-b0/1794283214717-c5784fbb/preflight.json`.
- Tổng hợp không chứa hàng dữ liệu/bí mật: `C:/Users/lenovo/Documents/Codex/2026-10-30/min/outputs/syntaqma-b2-2026-11-10/verification-summary.json`.
- Unit/route frontend và backend: `frontend-unit.json`, `backend-unit.json` cùng thư mục trên.
- Backup fixture chỉ gồm tài khoản giả nằm trong thư mục artifacts bị Git bỏ qua; không đưa backup/token/tài khoản thật vào Git.

**B2 sẵn sàng trình duyệt bước áp dụng CSDL thật. Không tự triển khai, không bắt đầu B3.**
