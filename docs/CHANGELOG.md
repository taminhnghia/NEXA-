# NEXA — Nhật ký Thay đổi (Changelog)

## V3.0 (30/12/2026) — `PREVIEW_DEMO` (P0 Stabilization)
- **P0.A Giỏ hàng & Thanh toán**: Vá lỗi mất dòng hàng khi `/api/cart/quote` lỗi/đang tải; bỏ hiển thị `0 ₫` giả; thêm guard chống response cũ ghi đè (`quoteReqRef`); khóa nút đặt hàng khi chưa có báo giá hợp lệ hoặc vượt tồn kho; bổ sung xác minh báo giá trực tiếp trên `CheckoutPage`.
- **P0.B/C Readiness & Migration 002**: Phân biệt rõ `ENV_ONLY_UNVERIFIED` / `NOT_CONFIGURED` / `MEMORY_PREVIEW_ONLY` (`verifiedRead: false`, `verifiedWrite: false`); `/api/readiness` trả `503` khi `strict=true` hoặc ngoài chế độ `PREVIEW_DEMO`; gia cố `002_nexa_auth_connect.sql` với index `expires_at`, hàm `consume_oauth_pkce_state` atomic (`service_role`), trigger khóa sửa `nexa_id` và trigger chống giả mạo `zalo_oa_explicit_consent_at` / `policy_version`.
- **P0.D PWA 1 chạm & SW an toàn**: Tạo `usePWAInstall` + `PWAInstallButton` (gắn ở header, footer, Home và Account — giữ nguyên 4 tab mobile); hướng dẫn rõ cho iOS Safari, Android và Desktop; thêm thông báo cập nhật SW không mất giỏ hàng (`registerType: 'prompt'`); bổ sung rule `NetworkOnly` cho toàn bộ API riêng tư/giao dịch/quote.
- **P0.E CI & Quản trị**: Thêm `.github/workflows/ci.yml`, `AGENTS.md`, `docs/STATUS.md`, `docs/RELEASE_PROCESS.md`, `docs/OWNER_SETUP_GUIDE.md`; cập nhật `README.md` và mở rộng test lên 19 ca.

## V1.0 (30/12/2026) — `PREVIEW_DEMO`
- Khởi tạo kiến trúc full-stack thống nhất: React 19 + Vite 8 + Tailwind CSS v4 + Express 4 (`server.ts`) + PWA manifest.
- Thiết lập hệ thống nhận diện `NEXA — THINK FORWARD` (không có dấu chấm cuối), logo placeholder vector không gradient và bảng màu thương hiệu chính thức.
- Xây dựng dữ liệu mẫu xác định (`src/shared/seed.ts`): 32 sản phẩm × 2 biến thể (64 SKU), 8 combo, 7 tài khoản demo, 5 shop, 8 danh mục & 8 nhà cung cấp dịch vụ địa phương, quỹ cộng đồng, học viện, chuỗi cung ứng và Token Lab (0 / 100.000.000).
- Hoàn thiện toàn bộ luồng giao diện: Cửa hàng, Giỏ Hàng Thông Minh, Thanh toán mô phỏng, Đơn hàng, Xung quanh tôi (bản đồ SVG + Haversine), Trợ lý giọng nói xác định VI/EN, Phần thưởng & F1/F2 Opt-in, Cửa hàng QR/Đối tác, Cộng đồng/Quỹ Maker-Checker, Học viện, Kho vận, Trợ giúp, Tài khoản và Admin OS.
- Bổ sung 32 cờ tính năng fail-closed mặc định `false`, bảo mật `scrypt` + `timingSafeEqual`, `Bearer` token chỉ giữ trong bộ nhớ React, xuất CSV có xác thực và header `noindex`.
- Cung cấp migration SQL Supabase (`supabase/migrations/001_nexa_core_schema.sql`), `.env.example`, `.env.vercel.example`, `vercel.json`, bộ test tự động, script readiness và trọn bộ tài liệu trong `docs/`.
- Đã khắc phục tương thích wildcard route Express 4 (`*`) và chuyển nút xuất CSV trong Admin sang `fetch` kèm `Bearer` header.
