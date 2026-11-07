# Nền tảng giao diện — Giai đoạn 1

Hoàn thành ngày 04/11/2026 theo kế hoạch rà soát giao diện. Áp dụng mẫu bằng trang báo cáo đang dùng dữ liệu thật của API, không thêm trang demo vào luồng sản phẩm.

## Phần đã làm

- `apps/web/src/styles/global.css`: giữ xanh thương hiệu `#054fce`, thêm màu bề mặt, trạng thái lỗi, hover/pressed/focus/disabled; thang khoảng cách 4/8/12/16/24/32/48 px; chiều cao điều khiển 44 px và bán kính dùng chung.
- `Button.tsx`/CSS: primary, secondary, ghost, danger; hover/pressed/focus-visible, disabled/loading; nhãn giữ nguyên khi loading và chặn thao tác lặp. Mặc định `type="button"`; nút gửi form dùng `type="submit"` rõ ràng. Không tạo hệ thống nút đa hình hoặc thêm thư viện UI.
- `FormControls.tsx`/CSS: Input cho ô nhập đơn dòng và Select dùng HTML native; giữ label, value, name, sự kiện và FormData. Có focus/hover/disabled/aria-invalid. Chưa tạo checkbox/radio/datepicker tùy biến.
- `MetricCard.tsx`/CSS: nhãn, số và dòng trạng thái có hình thức thống nhất; số dùng tabular numbers; giữ số 0, còn giá trị null hiện “—” và “Chưa có dữ liệu”. Thẻ không có hover hoặc vai trò button vì chưa có thao tác drill-down.
- Báo cáo dùng component chung cho nút, input/select và KPI của báo cáo vai trò, công việc hiện tại và theo dõi học viên. Bố trí 4/2/1 cột dựa trên chiều rộng vùng chứa; không bị khóa vào chiều rộng toàn cửa sổ.

Ví dụ dùng nút:

```tsx
<Button variant="primary" type="submit">Tìm kiếm</Button>
<Button loading={loading} onClick={reload}>Tải lại báo cáo</Button>
<MetricCard label="Bài viết đã chấm" value={0} />
<MetricCard label="Thời gian chờ" value={null} />
```

## Kiểm chứng

- `bun run build:web`: đạt. Còn cảnh báo tệp JavaScript chính khoảng 501 kB từ trước; tối ưu tải mã không thuộc bước này.
- `bun run lint:web`: đạt.
- `bun run test:web`: **100/100** kiểm thử, 14 tệp. Bốn ca mới kiểm tra loading chặn thao tác lặp, kiểu submit rõ ràng, giữ hành vi FormData của ô nhập/chọn và phân biệt 0 với dữ liệu thiếu.
- Bản demo riêng khởi tạo qua ba chuỗi API hiện có: học/viết, phân công/phản hồi, biên tập/xuất bản/Practice; đều đạt và đã dọn sau khi xem giao diện.
- Trình duyệt ở 1280 px: thẻ KPI Giáo viên rộng khoảng 212.6 px; các số cùng hàng có chênh lệch đầu dòng **0 px**, so với 21.6 px ở lượt rà soát trước. Các thẻ cao khoảng 153.6 px, nhãn dài/ngắn không đẩy số lệch hàng.
- Kiểm tra 768 px: hai cột, lệch số 0 px. 390/320 px: một cột. Cả ba kích thước không tràn ngang toàn trang trong báo cáo được xem; bảng rộng vẫn cuộn trong vùng riêng.
- Báo cáo Biên tập viên qua bộ chọn vai trò của Quản trị viên và KPI theo dõi Học viên cùng dùng MetricCard: lệch số 0 px ở 1280 px.
- Nút tải lại cao 44 px; hover chuyển xanh nhạt `#eaf1ff`; dùng Tab có viền focus xanh thương hiệu. Nút Tìm kiếm primary, gửi form tìm “Mai” ra đúng hàng nhân sự; đổi vai trò và ngưỡng inactive vẫn cập nhật bộ lọc.
- Console không ghi nhận lỗi trong phiên trình duyệt này. Reduced motion đã đối chiếu CSS; không đổi thiết lập hệ điều hành để thử trực quan. Danger/ghost đã định nghĩa để tái sử dụng ở giai đoạn sau, chưa gán vào các thao tác không phù hợp trong báo cáo.
- Ảnh kiểm chứng được lưu trong thư mục outputs của cuộc trò chuyện: `syntaqma-ui-stage-1-kpi.jpg`.

## Phạm vi còn lại

Sidebar, bỏ phần giới thiệu vai trò lớn, mở rộng khung nhân sự: giai đoạn 2. Phân nhóm/chỉnh sâu KPI, toolbar và bảng: giai đoạn 3. Nút và form tại chấm bài, biên soạn, kiểm duyệt, phân công và quản trị tài khoản: giai đoạn 4. Đồng bộ phần tài khoản/viết còn lại và màu active của pill học viên: giai đoạn 5.

Nền tảng mới đã dùng trong báo cáo, chưa thay toàn bộ nút của website. Giữ pastel vai trò và bài học; không thay quyền, tính KPI, snapshot, dữ liệu học/viết, API hoặc cấu trúc CSDL. Giai đoạn này chạy kiểm tra web và xem demo; chưa chạy lại toàn bộ lệnh `verify:demo`, nên JSON nghiệm thu đầy đủ trước đó không phải chứng nhận cho phiên bản UI vừa sửa.
