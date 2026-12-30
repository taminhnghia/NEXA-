# SCALABILITY TEST REPORT — V3.5

**Lưu ý trung thực:** Báo cáo này đo lường **mô hình dữ liệu đa gian hàng trong bộ nhớ (`scripts/bench-scalability.ts`)** để xác nhận thiết kế không nhân bản sản phẩm gốc và phân trang hoạt động đúng. Đây **KHÔNG** phải tuyên bố hệ thống hiện tại đã chịu tải **1 triệu gian hàng** trên hạ tầng production thật.

## 1. Kết quả đo lường thực tế (Synthetic Benchmark)
- **Phạm vi:** `SYNTHETIC_IN_MEMORY_BENCHMARK_ONLY` (Node.js v22)
- **Số gian hàng mô phỏng:** `1,000`
- **Số sản phẩm gốc tại Shared Product Hub:** `198` (288 SKU)
- **Tổng số liên kết `store_products`:** `20,000` (20 SP/gian hàng)
- **Hệ số nhân bản dữ liệu gốc:** `1.0x` (zero master product duplication)
- **Thời gian khởi tạo index + 20,000 liên kết:** `9.93 ms`
- **Thời gian resolve 500 gian hàng (10,000 item joins):** `1.34 ms` (trung bình `0.003 ms / gian hàng`)
- **Thời gian 200 truy vấn tìm cửa hàng theo quận (phân trang limit=20):** `0.03 ms` (4,000 kết quả)
- **Bộ nhớ Heap sử dụng:** `15.4 MB`

## 2. Cơ chế mở rộng đã áp dụng trong mã nguồn
- Shared Product Hub + bảng liên kết `storeProducts` / `storeProductVariants` idempotent.
- Pagination bắt buộc ở API:
  - `GET /api/shops?city=&district=&q=&hasProductId=&page=1&limit=50` (trần `100`).
  - `GET /api/hub/products?q=&brandId=&category=&page=1&limit=180` (trần `200`).
- Local Commerce không gọi API bản đồ trả phí (`mapMode: ADDRESS_AND_EXTERNAL_DIRECTIONS_ONLY`).
- `Service Worker` cấu hình `NetworkOnly` cho các API riêng tư/giao dịch.

## 3. Hạng mục cần bổ sung khi chuyển sang Database thật (Mục tiêu 1M gian hàng)
- PostgreSQL / Supabase với composite indexes: `(store_id, visible, sort_order)`, `(store_id, product_id)` UNIQUE, `(city, district, status)`.
- Read replica / caching tách theo `storeId` (cache isolation).
- Rate limiting phân tán (Redis / Upstash / Edge WAF) & background queue cho đồng bộ ảnh/catalog.
- Load test k6/Artillery trên staging database thật trước khi công bố SLA chịu tải.
