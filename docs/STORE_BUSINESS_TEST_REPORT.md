# STORE BUSINESS TEST REPORT — V3.4 / V3.5

**Tổng hợp kết quả kiểm thử tự động (`scripts/run-tests.ts`):** `44 / 44 PASS`

| Kịch bản kiểm thử | Kết quả | Chi tiết xác minh |
|---|---|---|
| Hai gian hàng dùng chung 1 sản phẩm Hub | `PASS` | Không nhân bản `store.state.products`; cập nhật tên Hub kế thừa trực tiếp ở cả 2 gian hàng |
| Sản phẩm riêng cô lập theo gian hàng | `PASS` | `scope: STORE_ONLY_PRIVATE`, không đưa vào Hub chung |
| Tạo đơn nhập PO & đối soát thiếu/lỗi | `PASS` | `sentToRealSupplier === false`, `wholesaleUnitPriceVnd === null`, đơn bán lẻ không bị lẫn; hàng tốt = nhận(10) - lỗi(2) = 8 cộng đúng vào `STORE_OWNED` gian hàng A, gian hàng B = 0 |
| Margin & Breakeven Engine (integer VND) | `PASS` | Doanh thu 1,000,000 ₫, COGS 650,000 ₫, phí 5% = 50,000 ₫, lãi gộp 350,000 ₫, điểm hòa vốn 10 đv |
| Cross-store access block | `PASS` | `isStoreOwnerOrMember(shopA, ownerB) === false` và ngược lại |
| AI Business Assistant cục bộ | `PASS` | `autoExecuted === false`, phân tích đúng cơ cấu & tồn kho riêng |
| Policy & Responsibility Matrix locks | `PASS` | Tất cả giữ `LOCKED_PENDING_OWNER_APPROVAL` |
| Thiết bị di động thật (Android/iOS PWA) | `NOT RUN` | Cần kiểm thử thực địa trước Pilot 100 cửa hàng |
