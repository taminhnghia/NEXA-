# NEXA — Dữ liệu Mẫu (Master Data — DEMO ONLY)

> **Lưu ý:** Toàn bộ số liệu dưới đây là dữ liệu **tổng hợp (synthetic DEMO)** được sinh xác định từ `src/shared/seed.ts`, chỉ phục vụ trải nghiệm và kiểm thử trong chế độ `PREVIEW_DEMO`. Không đại diện cho khách hàng, đối tác, doanh thu hay tồn kho thực tế.

## Quy mô dữ liệu khởi tạo hiện tại

| Tập dữ liệu | Số lượng | Ghi chú trung thực |
| --- | --- | --- |
| Danh mục hàng hóa (`categories`) | 8 | Nhu yếu phẩm thiết yếu hằng ngày |
| Thương hiệu (`brands`) | 10 | Thương hiệu minh họa DEMO |
| Sản phẩm (`products`) | 32 | Mỗi sản phẩm có 2 biến thể SKU → **64 SKU** |
| Combo (`combos`) | 8 | Bao gồm bản nháp không kích hoạt 1K/9K/19K |
| Voucher (`vouchers`) | 2 | Chỉ hoạt động ở luồng thanh toán mô phỏng |
| Tài khoản mẫu (`users`) | 7 | Gồm Owner preview `taminhnghia.com@gmail.com` (`PENDING_SERVER_AUTH_VERIFICATION`) |
| Cửa hàng NEXA Shop (`shops`) | 5 | Bao gồm cả cửa hàng nháp (bị khóa `403` với người không có quyền) |
| Hồ sơ đăng ký đối tác (`partnerApps`) | 3 | Trạng thái minh họa chờ duyệt/đã xem xét |
| Danh mục dịch vụ địa phương (`serviceCategories`) | 8 | Phục vụ Phase 2 `/around-me` |
| Nhà cung cấp dịch vụ (`serviceProviders`) | 8 | Tọa độ tổng hợp tại khu vực TP.HCM |
| Đơn hàng mẫu (`orders`) | 3 | Trạng thái mẫu cho màn hình quản lý & lịch sử |
| Lịch đặt dịch vụ mẫu (`bookings`) | 2 | Liên kết với nhà cung cấp mẫu |
| Bút toán sổ thưởng (`rewardLedger`) | 4 | Dạng append-only, không cho phép ghi đè |
| Dự thảo chính sách thưởng (`rewardPolicies`) | 3 | Gồm bản lịch sử tham khảo 6%/2% và 35%/24m (chưa áp dụng) |
| Nhà cung cấp gốc (`suppliers`) | 3 | Phục vụ màn hình `/supply` |
| Kho bãi (`warehouses`) | 3 | Phục vụ màn hình `/supply` |
| Biến động tồn kho (`inventoryMovements`) | 3 | Nhập/xuất/chuyển mẫu |
| Khóa học Học viện (`courses`) | 3 | Dữ liệu đào tạo mẫu tại `/academy` |
| Sự kiện cộng đồng (`events`) | 4 | Dữ liệu cộng đồng tại `/community` |
| Bút toán Quỹ Cộng Đồng (`fundLedger`) | 3 | Theo nguyên tắc append-only |
| Đề xuất giải ngân quỹ (`fundRequests`) | 2 | Áp dụng quy trình Maker/Checker |
| Ticket hỗ trợ (`tickets`) | 2 | Phục vụ `/help` & quản trị |
| Chỉ số tăng trưởng (`growthMetrics`) | 8 | Số liệu tổng hợp cho Growth Center |
| Chiến dịch tăng trưởng (`growthCampaigns`) | 4 | Phục vụ báo cáo & xuất CSV |
| Token Lab (`tokenState`) | 1 | **0 đã phát hành** / trần cứng **100.000.000** |
| Câu hỏi thường gặp (`faqs`) | 6 | Trung tâm trợ giúp `/help` |
| Ma trận sở hữu (`ownershipMatrix`) | 5 dòng | Theo dõi trạng thái bàn giao dịch vụ cho TIM |
| Cờ tính năng (`featureFlags`) | 32 | Toàn bộ mặc định **`false`** (fail-closed) |

## Giới hạn cần mở rộng trước khi vận hành thật
- Khi cần stress-test tải thực tế (ví dụ 100–200 đơn hàng, 35–60 nhà cung cấp dịch vụ), cần bổ sung script seed mở rộng kết nối thẳng vào database staging/Supabase.
- Ảnh sản phẩm hiện dùng hình minh họa đóng gói studio bằng vector nội bộ (`ProductVisual.tsx`) — chưa phải ảnh chụp thật của nhà cung cấp.
