# CP02 — Danh mục gốc toàn bộ luồng/thao tác hiện tại

Mốc CP02-S01 từ `C:/Users/lenovo/syntaqma`; ngày lập báo cáo 06/11/2026. Có **133 luồng**, nhóm theo mục tiêu của người dùng/hệ thống, không lấy số trang làm số luồng. Mã CH/TK/HC/BV/QT/PC/PH/AI/ND/BC/VH giữ ổn định từ mốc này. Mọi nhánh/thao tác trong ma trận phải nối ít nhất một mã luồng; việc có mặt trong mã chưa được coi là đã nghiệm thu giao diện.

## Bắt đầu theo vai trò

| Người đọc | Nên đi theo nhóm | Quy tắc cần nhớ |
| --- | --- | --- |
| Khách | CH → TK | Nhập URL, trang chủ, khảo sát, đăng ký, xác minh, đăng nhập |
| Người học | CH → HC → BV | Học tuần tự; nháp khác bài nộp; chờ phân công khác chờ giáo viên |
| Giáo viên | CH → PH/AI + ND01–ND08, ND14–ND22, ND26 → BC | Quyền soạn/chấm riêng; chỉ xử lý việc được giao; kiểm tra rồi công bố |
| Biên tập viên | CH → ND09–ND13, ND23–ND25 → BC | Xem snapshot được giao; phê duyệt khác xuất bản |
| Quản trị viên | CH → QT → PC → BC | Gán vai trò khác giao việc; giữ audit và lịch sử |
| Người phát triển/vận hành | VH + các ma trận | CLI/test không phải nút trên web; các lệnh có tác động không được tự chạy chỉ để đọc mã |

## Danh mục chính thức

| Mã | Luồng | Ai dùng | Điểm bắt đầu | Nhóm đọc sâu |
| --- | --- | --- | --- | --- |
| [CH01](flows/CH.md#ch01) | Mở website từ thanh địa chỉ | Mọi người | Có trình duyệt và địa chỉ môi trường đang dùng | CP03 |
| [CH02](flows/CH.md#ch02) | Điều hướng bằng liên kết, URL trực tiếp và lịch sử trình duyệt | Mọi người | Trang đã tải | CP03 |
| [CH03](flows/CH.md#ch03) | Gặp địa chỉ trang không tồn tại | Mọi người | HTML/React đã tải | CP03 |
| [CH04](flows/CH.md#ch04) | Mở/đóng StartOrb và chọn cách bắt đầu | Khách hoặc người đã đăng nhập | Ở trang / | CP03 |
| [CH05](flows/CH.md#ch05) | Khám phá trang chủ và tải lời giới thiệu nền | Mọi người | Ở / | CP03 |
| [CH06](flows/CH.md#ch06) | Kiểm tra phiên khi khởi động và bỏ phản hồi cũ | Mọi người | AccountProvider mount | CP03 |
| [CH07](flows/CH.md#ch07) | Kiểm tra lại tài khoản/quyền và thử lại phiên | Người đang dùng web | Có nút Thử lại/Kiểm tra lại tài khoản/quyền | CP03 |
| [CH08](flows/CH.md#ch08) | Đi qua cửa đăng nhập/quyền trang và kiểm tra API | Khách, người học, nhân sự | Mở vùng học hoặc studio | CP03 |
| [CH09](flows/CH.md#ch09) | Chuyển Study/Practice bằng pill hoặc sidebar | Tài khoản có HOC_KHOA_HOC | Đã đăng nhập | CP03 |
| [CH10](flows/CH.md#ch10) | Mở avatar, xem hồ sơ nhanh và đóng popup | Người đăng nhập | Có avatar ở header/sidebar | CP03 |
| [CH11](flows/CH.md#ch11) | Chọn không gian làm việc/đổi vai trò hiển thị | Nhân sự đủ quyền | Có ít nhất một staff area | CP03 |
| [CH12](flows/CH.md#ch12) | Điều hướng sidebar và giữ/xóa bộ lọc phù hợp | Giáo viên/Biên tập viên/Quản trị viên | Trong staff area | CP03 |
| [CH13](flows/CH.md#ch13) | Menu công việc trên màn hình nhỏ và liên kết bỏ qua | Nhân sự | Trong StaffLayout | CP03 |
| [CH14](flows/CH.md#ch14) | Dùng hộp thoại bằng chuột/bàn phím | Người đang mở dialog | Dialog xác nhận/rời trang đang hiện | CP03 |
| [CH15](flows/CH.md#ch15) | Gửi yêu cầu, nhận lỗi, chờ thao tác và bỏ response cũ | Các trang có API | Có thao tác tải/lưu | CP03 |
| [CH16](flows/CH.md#ch16) | Điều khiển dùng chung, focus và chuyển động | Mọi người | Thành phần giao diện được dựng | CP03 |
| [CH17](flows/CH.md#ch17) | Nhập/sửa văn bản, cuộn và thao tác native của trình duyệt | Mọi người | Có trang/ô nhập được phép tương tác | CP03 |
| [TK01](flows/TK.md#tk01) | Trả lời khảo sát và khôi phục trong tab | Khách | Mở /survey | CP04 |
| [TK02](flows/TK.md#tk02) | Đi tới/lùi các bước khảo sát và sang đăng ký | Khách | Trong khảo sát | CP04 |
| [TK03](flows/TK.md#tk03) | Bỏ qua khảo sát | Khách | Trong /survey | CP04 |
| [TK04](flows/TK.md#tk04) | Đăng ký tài khoản và giữ khảo sát | Khách | Ở /register; SMTP API được cấu hình | CP04 |
| [TK05](flows/TK.md#tk05) | Gửi thư xác minh sau khi tạo tài khoản | Hệ thống, người đăng ký | TK04 đã commit tài khoản chờ xác minh | CP04 |
| [TK06](flows/TK.md#tk06) | Mở liên kết và xác minh email | Người có thư xác minh | Có id/token trong fragment liên kết | CP04 |
| [TK07](flows/TK.md#tk07) | Yêu cầu gửi lại thư xác minh | Khách/tài khoản chưa xác minh | Ở /resend-verification | CP04 |
| [TK08](flows/TK.md#tk08) | Đăng nhập và chọn trang sau đăng nhập | Người có tài khoản | Ở /login; tài khoản đã xác minh | CP04 |
| [TK09](flows/TK.md#tk09) | Xem hồ sơ đầy đủ và vai trò | Người đăng nhập | Mở /account hoặc Hồ sơ từ avatar | CP04 |
| [TK10](flows/TK.md#tk10) | Đăng xuất hoặc hủy ý định đăng xuất | Người đăng nhập | Ở /account; avatar đưa tới ?logout=1 để xác nhận ý định | CP04 |
| [HC01](flows/HC.md#hc01) | Nạp lộ trình Study/Practice và thử lại | Người có HOC_KHOA_HOC | Đã qua LearningGate | CP05 |
| [HC02](flows/HC.md#hc02) | Chọn/thu khóa học và nhớ lựa chọn theo không gian | Người có quyền học | Danh mục đã tải | CP05 |
| [HC03](flows/HC.md#hc03) | Đọc ngữ liệu, từ vựng và hướng dẫn | Người học hoặc nhân sự trong vùng học | Có Unit/bài học/đề viết đã tải | CP05 |
| [HC04](flows/HC.md#hc04) | Xem thông tin stepping stone và đi vào bài/đề viết | Người có quyền học | Lộ trình đã tải | CP05 |
| [HC05](flows/HC.md#hc05) | Tính quyền học tuần tự và quyền truy cập của nhân sự | Người học, quản trị viên, giáo viên, biên tập viên | Có phiên và HOC_KHOA_HOC | CP05 |
| [HC06](flows/HC.md#hc06) | Mở/tiếp tục bài và phục hồi câu trả lời đang nhập | Người có quyền mở bài | Route lesson có id/space | CP05 |
| [HC07](flows/HC.md#hc07) | Chọn đáp án, nhập câu trả lời và sắp xếp nhóm | Người đang học | Đến lượt câu hỏi, không busy/fade/awaitingContinue | CP05 |
| [HC08](flows/HC.md#hc08) | Kiểm tra đáp án đúng/sai và trì hoãn câu sai | Người đang học | Có câu trả lời và nút Kiểm tra | CP05 |
| [HC09](flows/HC.md#hc09) | Đọc lý thuyết thành từng đoạn và đi tiếp | Người đang học | Đang ở hoạt động reading | CP05 |
| [HC10](flows/HC.md#hc10) | Tiếp tục sau kết quả và quay lại hoạt động/phần đọc | Người đang học | Bài đã mở | CP05 |
| [HC11](flows/HC.md#hc11) | Đổi Hoạt động/Ngữ liệu bằng chuột hoặc bàn phím | Người đang học | Bài/tiến độ đã tải | CP05 |
| [HC12](flows/HC.md#hc12) | Hoàn thành bài, xem lại và trở về lộ trình | Người đang học | Mọi hoạt động hoàn thành và không còn awaitingContinue | CP05 |
| [HC13](flows/HC.md#hc13) | Rời bài học, tải lại tab và giữ nháp | Người đang học | Có bản nháp hoặc request đang chạy | CP05 |
| [HC14](flows/HC.md#hc14) | Thử tải lại bài/tiến độ khi lỗi hoặc xung đột | Người đang học | Có lỗi tải hoặc lưu | CP05 |
| [HC15](flows/HC.md#hc15) | Chống gửi trùng và giữ tiến độ khi mất phản hồi | Hệ thống trong bài học | Có mutation tiến độ | CP05 |
| [HC16](flows/HC.md#hc16) | Đọc đề/đánh dấu đọc bằng API nhưng chưa có nút gọi tương ứng | Client kỹ thuật/kiểm thử có quyền học | Có phiên và dữ liệu hợp lệ | CP05 |
| [BV01](flows/BV.md#bv01) | Mở nhiệm vụ viết và hồ sơ viết của chính mình | Người học/nhân sự có HOC_KHOA_HOC | Có điểm viết hoặc link hồ sơ bài viết | CP06 |
| [BV02](flows/BV.md#bv02) | Xem danh sách Bài viết của tôi và mở lại | Người có quyền học | Mở /learn/writing | CP06 |
| [BV03](flows/BV.md#bv03) | Đọc đề/rubric, soạn dàn ý/nội dung và đổi vùng xem | Người đang viết | Workspace đã mở | CP06 |
| [BV04](flows/BV.md#bv04) | Tự lưu hoặc bấm Lưu bản nháp | Người đang viết | Bản nháp có thay đổi và được sửa | CP06 |
| [BV05](flows/BV.md#bv05) | Khôi phục bản dự phòng sau reload | Người đang viết | Có nháp tab cho đúng account/workspace | CP06 |
| [BV06](flows/BV.md#bv06) | Đối chiếu xung đột bản viết | Người đang viết | Nháp khác revision server hoặc save trả 409 | CP06 |
| [BV07](flows/BV.md#bv07) | Xác nhận nộp bài, tạo phiên bản và đưa vào hàng chờ | Người đang viết | Có nội dung hợp lệ và trạng thái được nộp | CP06 |
| [BV08](flows/BV.md#bv08) | Đối chiếu kết quả nộp khi mất phản hồi | Hệ thống/người nộp bài | Submit lỗi hoặc phản hồi không xác định | CP06 |
| [BV09](flows/BV.md#bv09) | Xem lịch sử nộp, chờ phân công và phản hồi đã công bố | Người sở hữu bài | Workspace có lịch sử | CP06 |
| [BV10](flows/BV.md#bv10) | Sửa bài theo phản hồi và nộp phiên bản tiếp theo | Người sở hữu bài | Giáo viên công bố kết luận revise | CP06 |
| [BV11](flows/BV.md#bv11) | Rời trang viết hoặc đóng/tải lại tab | Người đang viết | Có dirty/busy/submitting/resolving | CP06 |
| [QT01](flows/QT.md#qt01) | Tìm và chọn tài khoản cần quản lý | Người có VAN_HANH_HE_THONG | Vào mục Tài khoản và quyền | CP07 |
| [QT02](flows/QT.md#qt02) | Xem danh mục vai trò, quyền và phân công cũ | Người có VAN_HANH_HE_THONG | Ở trang quản trị quyền | CP07 |
| [QT03](flows/QT.md#qt03) | Gán vai trò cho tài khoản | Người có VAN_HANH_HE_THONG | Đã chọn tài khoản hoạt động, xác minh email | CP07 |
| [QT04](flows/QT.md#qt04) | Kết thúc vai trò và giữ dữ liệu tài khoản | Người có VAN_HANH_HE_THONG | Chọn một phân công đang hiệu lực | CP07 |
| [QT05](flows/QT.md#qt05) | Xem nhật ký quản trị theo tài khoản hoặc toàn hệ thống | Người có VAN_HANH_HE_THONG | Trong quản trị quyền | CP07 |
| [QT06](flows/QT.md#qt06) | Đối chiếu quyền sau thay đổi hoặc phản hồi thất lạc | Người quản trị/đối tượng | Đã gán/kết thúc hoặc thao tác báo lỗi | CP07 |
| [PC01](flows/PC.md#pc01) | Đưa bài nộp/nội dung gửi duyệt vào hàng chờ quản trị | Hệ thống sau thao tác của người học/giáo viên | Đã nộp hoặc gửi duyệt hợp lệ | CP08 |
| [PC02](flows/PC.md#pc02) | Lọc/tìm/phân trang danh sách công việc | Người có VAN_HANH_HE_THONG | Vào hàng chờ writing/content từ sidebar | CP08 |
| [PC03](flows/PC.md#pc03) | Mở chi tiết công việc, lịch sử và quay về danh sách | Người có VAN_HANH_HE_THONG | Có jobId | CP08 |
| [PC04](flows/PC.md#pc04) | Tìm và chọn nhân sự đủ quyền cho việc | Người có VAN_HANH_HE_THONG | Chi tiết công việc đã tải | CP08 |
| [PC05](flows/PC.md#pc05) | Giao việc lần đầu và xác nhận hạn xử lý | Người có VAN_HANH_HE_THONG | Công việc chưa hoàn tất, có người đủ quyền | CP08 |
| [PC06](flows/PC.md#pc06) | Đổi người phụ trách hoặc phân công lại việc cần chú ý | Người có VAN_HANH_HE_THONG | Công việc có owner hoặc owner đã mất quyền | CP08 |
| [PC07](flows/PC.md#pc07) | Thu hồi phân công công việc | Người có VAN_HANH_HE_THONG | Công việc có người nhận và chưa hoàn tất | CP08 |
| [PC08](flows/PC.md#pc08) | Gia hạn công việc | Người có VAN_HANH_HE_THONG | Có owner; lượt xử lý chưa reviewed/completed | CP08 |
| [PC09](flows/PC.md#pc09) | Rời form phân công hoặc xử lý yêu cầu thất lạc | Người quản trị đang nhập | Form có thay đổi hoặc đang gửi | CP08 |
| [PC10](flows/PC.md#pc10) | Kết thúc lượt xử lý và ghi lịch sử để thống kê | Hệ thống/nhân sự được phân công | Công bố phản hồi hoặc quyết định/xuất bản hợp lệ | CP08 |
| [PH01](flows/PH.md#ph01) | Xem hàng chờ của giáo viên và mở bài được giao | Người có DANH_GIA_BAI_VIET, được phân công | Ở mục Phản hồi bài viết | CP09 |
| [PH02](flows/PH.md#ph02) | Đọc bài nộp/dàn ý và nhập nhận xét tổng quan | Giáo viên đang chấm | Mở bài được giao | CP09 |
| [PH03](flows/PH.md#ph03) | Chọn đoạn, thêm và xóa nhận xét nội tuyến | Giáo viên đang chấm | Phản hồi chưa công bố | CP09 |
| [PH04](flows/PH.md#ph04) | Chọn mức rubric và nhận xét từng tiêu chí | Giáo viên đang chấm | Snapshot đề có rubric | CP09 |
| [PH05](flows/PH.md#ph05) | Lưu nháp phản hồi và kiểm tra phiên bản | Giáo viên được giao bài | Phản hồi chưa công bố | CP09 |
| [PH06](flows/PH.md#ph06) | Khôi phục/đối chiếu phản hồi và ghi chú chưa thêm | Giáo viên đang chấm | Có backup hoặc revision khác | CP09 |
| [PH07](flows/PH.md#ph07) | Công bố phản hồi yêu cầu chỉnh sửa hoặc hoàn thành | Giáo viên được giao bài | Phản hồi đủ điều kiện | CP09 |
| [PH08](flows/PH.md#ph08) | Rời trình chấm và bảo toàn phần nhận xét đang nhập | Giáo viên đang chấm | Có dirty/busy hoặc stagedNote | CP09 |
| [AI01](flows/AI.md#ai01) | Nạp/chọn/xem gợi ý AI đã có | Giáo viên đang chấm bài được giao | Panel AI hiển thị | CP09 |
| [AI02](flows/AI.md#ai02) | Xác nhận gửi nội dung ra dịch vụ và tạo gợi ý | Giáo viên được giao bài | AI bật/cấu hình, chưa công bố và còn hạn mức | CP09 |
| [AI03](flows/AI.md#ai03) | Tạo lại gợi ý có kiểm soát | Giáo viên đang chấm | Đã có lượt AI và còn quyền/quota | CP09 |
| [AI04](flows/AI.md#ai04) | Theo dõi xử lý, tải lại và đối chiếu yêu cầu mất phản hồi | Giáo viên/hệ thống panel | Có lượt processing hoặc yêu cầu chưa xác định | CP09 |
| [AI05](flows/AI.md#ai05) | Áp dụng gợi ý vào nháp sau khi giáo viên xác nhận | Giáo viên đang chấm | Gợi ý thành công/canApply, phản hồi chưa công bố | CP09 |
| [AI06](flows/AI.md#ai06) | Kiểm tra đầu ra và lưu dấu hỗ trợ AI | Hệ thống/giáo viên | Provider trả kết quả hoặc feedback có aiRunId | CP09 |
| [ND01](flows/ND.md#nd01) | Nạp/lọc danh sách bản nháp bài học của giáo viên | Người có BIEN_SOAN_NOI_DUNG | Trong mục Biên soạn bài học | CP10A/CP10B |
| [ND02](flows/ND.md#nd02) | Tạo bài học mới trong Unit hiện hành | Người có BIEN_SOAN_NOI_DUNG | Đã chọn space và Unit | CP10A/CP10B |
| [ND03](flows/ND.md#nd03) | Soạn thông tin bài và ngữ liệu trung tâm khi được phép | Giáo viên sở hữu nháp | BanNhap/CanChinhSua | CP10A/CP10B |
| [ND04](flows/ND.md#nd04) | Thêm/chọn/sắp thứ tự/xóa hoạt động và soạn câu hỏi | Giáo viên sở hữu nháp | Nháp được sửa | CP10A/CP10B |
| [ND05](flows/ND.md#nd05) | Xem trước hoạt động và thử đáp án tại trình soạn/duyệt | Giáo viên hoặc Biên tập viên được giao | Có nội dung hoạt động | CP10A/CP10B |
| [ND06](flows/ND.md#nd06) | Lưu nháp bài học và xem danh sách lỗi sẵn sàng | Giáo viên sở hữu nháp | Nháp được sửa | CP10A/CP10B |
| [ND07](flows/ND.md#nd07) | Khôi phục và đối chiếu nháp bài học/ghi chú cũ | Tác giả hoặc người duyệt theo quyền | Có backup hoặc lỗi revision | CP10A/CP10B |
| [ND08](flows/ND.md#nd08) | Gửi duyệt bài học | Giáo viên sở hữu nháp | Nháp hợp lệ/được sửa | CP10A/CP10B |
| [ND09](flows/ND.md#nd09) | Biên tập viên nạp và mở bài học được giao | Người có KIEM_DUYET_NOI_DUNG được phân công | Ở mục Duyệt bài học | CP10A/CP10B |
| [ND10](flows/ND.md#nd10) | Yêu cầu chỉnh sửa bài học kèm ghi chú | Biên tập viên được giao | Bài đang ChoDuyet | CP10A/CP10B |
| [ND11](flows/ND.md#nd11) | Phê duyệt bài học | Biên tập viên được giao | Đang ChoDuyet | CP10A/CP10B |
| [ND12](flows/ND.md#nd12) | Xuất bản bài học đã duyệt lên phiên bản khóa học mới | Biên tập viên được giao | Đúng snapshot đã phê duyệt | CP10A/CP10B |
| [ND13](flows/ND.md#nd13) | Xem lịch sử gửi/quyết định và rời trình soạn bài học | Tác giả hoặc Biên tập viên theo phạm vi | Đã mở bài | CP10A/CP10B |
| [ND14](flows/ND.md#nd14) | Nạp/lọc/mở danh sách bản nháp đề viết | Người có BIEN_SOAN_NOI_DUNG | Ở mục Biên soạn đề viết | CP10A/CP10B |
| [ND15](flows/ND.md#nd15) | Tạo nháp đề trống hoặc kế thừa đề/rubric Unit | Giáo viên có quyền soạn | Đã chọn space và Unit hiện hành | CP10A/CP10B |
| [ND16](flows/ND.md#nd16) | Soạn đề viết, yêu cầu và giới hạn độ dài | Giáo viên sở hữu nháp | Nháp BanNhap/CanChinhSua | CP10A/CP10B |
| [ND17](flows/ND.md#nd17) | Để trống hoặc biên soạn rubric/tiêu chí/mức | Giáo viên sở hữu nháp | Đang soạn đề | CP10A/CP10B |
| [ND18](flows/ND.md#nd18) | Xem trước đề/rubric và kiểm tra bản đã lưu | Tác giả hoặc người duyệt được giao | Đã mở nháp đề | CP10A/CP10B |
| [ND19](flows/ND.md#nd19) | Lưu nháp đề viết | Giáo viên sở hữu nháp | Nháp được sửa | CP10A/CP10B |
| [ND20](flows/ND.md#nd20) | Khôi phục/đối chiếu đề viết và ghi chú duyệt | Tác giả hoặc người duyệt theo quyền | Có backup/revision khác | CP10A/CP10B |
| [ND21](flows/ND.md#nd21) | Rời trình soạn/duyệt đề viết và xem lịch sử | Tác giả hoặc người duyệt | Đã mở đề | CP10A/CP10B |
| [ND22](flows/ND.md#nd22) | Gửi đề viết/rubric cho duyệt | Giáo viên sở hữu đề | Nháp được sửa và readiness hợp lệ | CP10A/CP10B |
| [ND23](flows/ND.md#nd23) | Biên tập viên mở đề viết được giao | Người có KIEM_DUYET_NOI_DUNG và được phân công | Ở mục Duyệt đề viết | CP10A/CP10B |
| [ND24](flows/ND.md#nd24) | Yêu cầu sửa hoặc phê duyệt đề viết kèm ghi chú | Biên tập viên được giao | Đề đang ChoDuyet | CP10A/CP10B |
| [ND25](flows/ND.md#nd25) | Xuất bản đề/rubric theo phiên bản | Biên tập viên được giao | Đề đã duyệt đúng phiên bản | CP10A/CP10B |
| [ND26](flows/ND.md#nd26) | Tạo bản kế thừa sau khi đề đã công bố | Giáo viên sở hữu đề và quyền soạn | Nháp đề có trạng thái DaCongBo | CP10A/CP10B |
| [BC01](flows/BC.md#bc01) | Xem tổng quan và lịch sử công việc của chính mình | Giáo viên/Biên tập viên/Quản trị viên đủ quyền báo cáo vai trò | Chọn Tổng quan/Lịch sử ở sidebar | CP11 |
| [BC02](flows/BC.md#bc02) | Xem báo cáo đội ngũ theo vai trò | Người có VAN_HANH_HE_THONG | Chọn Báo cáo đội ngũ | CP11 |
| [BC03](flows/BC.md#bc03) | Mở báo cáo một nhân sự và quay về bảng | Người có VAN_HANH_HE_THONG | Trong bảng đội ngũ | CP11 |
| [BC04](flows/BC.md#bc04) | Đổi tháng/không gian/hoạt động và đọc phạm vi thống kê | Nhân sự theo quyền | Có trang báo cáo | CP11 |
| [BC05](flows/BC.md#bc05) | Tìm/phân trang/tải lại báo cáo | Nhân sự theo quyền | Trong bảng báo cáo | CP11 |
| [BC06](flows/BC.md#bc06) | Theo dõi học viên ít hoạt động | Người có VAN_HANH_HE_THONG | Chọn Theo dõi học viên | CP11 |
| [BC07](flows/BC.md#bc07) | Từ báo cáo tới công việc cụ thể | Người có VAN_HANH_HE_THONG | Đang xem báo cáo | CP11 |
| [BC08](flows/BC.md#bc08) | Ghi nhận và đọc hoạt động học gần nhất | Hệ thống | Người dùng mở/lưu bài hoặc mở/lưu/nộp viết | CP11 |
| [BC09](flows/BC.md#bc09) | Phân biệt trễ hạn xử lý với thời gian học viên chờ | Nhân sự/Quản trị viên | Báo cáo có công việc/sự kiện | CP11 |
| [VH01](flows/VH.md#vh01) | Kiểm tra môi trường và khởi động phát triển | Người vận hành | Mở terminal ở đúng repo, cấu hình riêng đã chuẩn bị | CP12 |
| [VH02](flows/VH.md#vh02) | Xem trạng thái schema/migration | Người vận hành | Có cấu hình CSDL | CP12 |
| [VH03](flows/VH.md#vh03) | Áp dụng migration hoặc baseline schema khớp | Người vận hành được giao | Đã đối chiếu trạng thái và đúng DB | CP12 |
| [VH04](flows/VH.md#vh04) | Chuẩn bị danh mục quyền/vai trò/khóa học nền | Người vận hành | Migration đã đầy đủ | CP12 |
| [VH05](flows/VH.md#vh05) | Kiểm tra/nhập Unit từ JSON nguồn | Người vận hành nội dung | Có gói JSON nội dung đã thiết kế | CP12 |
| [VH06](flows/VH.md#vh06) | Nhập bộ tiêu chí viết nguồn | Người vận hành nội dung | Schema đầy đủ, có rubric JSON | CP12 |
| [VH07](flows/VH.md#vh07) | Khởi tạo quản trị viên đầu tiên bằng công cụ | Người vận hành | Tài khoản đã đăng ký/xác minh; chưa từng có quản trị | CP12 |
| [VH08](flows/VH.md#vh08) | Kiểm tra kết nối SMTP | Người vận hành | SMTP đã cấu hình riêng | CP12 |
| [VH09](flows/VH.md#vh09) | Kiểm tra/đánh giá AI bằng công cụ ngoài luồng website | Người vận hành/đánh giá | Có bộ mẫu giả và cấu hình chế độ chạy | CP12 |
| [VH10](flows/VH.md#vh10) | Build/lint/unit test/định dạng và HTTP smoke | Người phát triển | Có dependencies và môi trường kiểm thử phù hợp | CP12 |
| [VH11](flows/VH.md#vh11) | Kiểm thử tích hợp với CSDL thử riêng | Người phát triển | Đúng cấu hình test DB rỗng, không phải DB đang dùng | CP12 |
| [VH12](flows/VH.md#vh12) | Nghiệm thu tổng hợp và demo cục bộ | Người phát triển/người trình diễn | Đã chuẩn bị DB thử và build | CP12 |
| [VH13](flows/VH.md#vh13) | Vòng đời kết nối SQL, commit/rollback và dừng API | Hệ thống/người vận hành | NestJS/công cụ đang chạy | CP12 |
| [VH14](flows/VH.md#vh14) | Các lệnh đã khai báo nhưng chưa có luồng giao diện vận hành | Người phát triển | Đọc package scripts | CP12 |

## Đối chiếu độ bao phủ

| Ma trận | Phạm vi |
| --- | --- |
| [Tuyến trang](matrices/ROUTES.md) | 19 pathname, khai báo layout và query/sidebar |
| [Điều khiển UI](matrices/UI.md) | 384 vị trí JSX có điều khiển/handler/link/details/summary; gồm callback delegation và nhánh component chưa hiện ở bố cục Staff |
| [HTTP](matrices/HTTP.md) | 61 handler cùng guard/quyền, client, nghiệp vụ và phân biệt endpoint chưa có UI gọi |
| [Nền, storage, lỗi và scripts](matrices/BACKGROUND-AND-OPERATIONS.md) | 63 effect/listener/timer; 16 storage call; 306 throw site; 77 package script; 94 request/fetch expression |
| [Tệp và mã nhúng](matrices/FILES.md) | 324 tệp có vị trí phân tích; 286 nguồn văn bản có snapshot và mã đầy đủ trong bộ CP02 |

## Cách chuyển sang một chat khác

1. Gửi [báo cáo CP02](checkpoints/CP02.md) và trang nhóm luồng đang học.
2. Từ từng bước, lấy các phần mã được liên kết; các phần đó chứa nguyên source trước chú thích và số dòng/hash.
3. Nếu chat cần đọc thêm dependency, dùng danh sách phần mã của nhóm; không giả định chat truy cập được máy Quí.
4. Khi mã đã thay đổi, đối chiếu manifest và tạo mốc mới trước chỉnh sửa; không thay bản nguồn lịch sử.

Bộ CP02 lập danh mục đầy đủ theo phạm vi source đang chụp và có ma trận kiểm tra chéo. Những hành vi động/ngoài repo không thể chứng minh bằng phân tích tĩnh được ghi rõ; không khẳng định đã thao tác UI hoặc chạy mọi nhánh. Chi tiết từng cơ chế/chú thích theo CP03–CP12, nghiệm thu cuối ở CP13.
