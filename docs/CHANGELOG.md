# NEXA — Nhật ký Thay đổi (Changelog)

## V1.0 (30/12/2026) — `PREVIEW_DEMO`
- Khởi tạo kiến trúc full-stack thống nhất: React 19 + Vite 8 + Tailwind CSS v4 + Express 4 (`server.ts`) + PWA manifest.
- Thiết lập hệ thống nhận diện `NEXA — THINK FORWARD` (không có dấu chấm cuối), logo placeholder vector không gradient và bảng màu thương hiệu chính thức.
- Xây dựng dữ liệu mẫu xác định (`src/shared/seed.ts`): 32 sản phẩm × 2 biến thể (64 SKU), 8 combo, 7 tài khoản demo, 5 shop, 8 danh mục & 8 nhà cung cấp dịch vụ địa phương, quỹ cộng đồng, học viện, chuỗi cung ứng và Token Lab (0 / 100.000.000).
- Hoàn thiện toàn bộ luồng giao diện: Cửa hàng, Giỏ Hàng Thông Minh, Thanh toán mô phỏng, Đơn hàng, Xung quanh tôi (bản đồ SVG + Haversine), Trợ lý giọng nói xác định VI/EN, Phần thưởng & F1/F2 Opt-in, Cửa hàng QR/Đối tác, Cộng đồng/Quỹ Maker-Checker, Học viện, Kho vận, Trợ giúp, Tài khoản và Admin OS.
- Bổ sung 32 cờ tính năng fail-closed mặc định `false`, bảo mật `scrypt` + `timingSafeEqual`, `Bearer` token chỉ giữ trong bộ nhớ React, xuất CSV có xác thực và header `noindex`.
- Cung cấp migration SQL Supabase (`supabase/migrations/001_nexa_core_schema.sql`), `.env.example`, `.env.vercel.example`, `vercel.json`, bộ test tự động, script readiness và trọn bộ tài liệu trong `docs/`.
- Đã khắc phục tương thích wildcard route Express 4 (`*`) và chuyển nút xuất CSV trong Admin sang `fetch` kèm `Bearer` header.
