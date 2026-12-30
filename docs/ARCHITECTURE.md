# NEXA — Kiến trúc Kỹ thuật (Architecture)

## 1. Tổng quan Ngăn xếp
- **Frontend:** React 19 + TypeScript + Vite 8 + Tailwind CSS v4 + `vite-plugin-pwa` (SPA với History API router nội bộ tại `src/lib/router.tsx`).
- **Backend:** Express 4 (`server.ts`) chạy chung cổng `3000`, gắn Vite middleware ở chế độ dev (`tsx server.ts`) và phục vụ tĩnh `dist/` ở chế độ production (`node dist-server/server.mjs`).
- **Kiểm tra dữ liệu:** Zod schema ở phía server cho mọi API đầu vào.
- **Lưu trữ hiện tại (`PREVIEW_DEMO`):** In-memory store (`server/store.ts`) khởi tạo từ seed xác định (`src/shared/seed.ts`). Có sẵn bản migration SQL chuẩn PostgreSQL/Supabase tại `supabase/migrations/001_nexa_core_schema.sql` để chuyển đổi khi đi vào giai đoạn Services Last.

## 2. Cấu trúc Thư mục Chính
```text
/
├── server.ts                        # Express server + toàn bộ API /api/* + SPA fallback
├── server/store.ts                  # Data store, auth scrypt, Haversine, Token Lab, Assistant engine
├── src/
│   ├── App.tsx                      # Định tuyến toàn bộ màn hình + error/404
│   ├── index.css                    # Tailwind v4 + NEXA brand tokens
│   ├── shared/
│   │   ├── types.ts                 # Domain types dùng chung client/server
│   │   ├── i18n.ts                  # Từ điển VI/EN & định dạng tiền tệ VND
│   │   └── seed.ts                  # Dữ liệu mẫu DEMO xác định
│   ├── lib/
│   │   ├── router.tsx               # History API router
│   │   └── context.tsx              # NexaProvider (token trong memory, giỏ hàng khách, consent)
│   ├── components/                  # AppShell, NexaLogo, ProductVisual, VoiceSearchBar, ShareButton
│   └── pages/                       # Storefront, SmartBasket, AroundMe, Assistant, Rewards, Admin...
├── supabase/migrations/
│   └── 001_nexa_core_schema.sql     # Schema PostgreSQL/Supabase sẵn sàng triển khai
├── scripts/
│   ├── run-tests.ts                 # Bộ test tự động kiểm tra bất biến nghiệp vụ & bảo mật
│   └── readiness-check.mjs          # Kiểm tra sẵn sàng triển khai & cờ an toàn
└── docs/                            # Tài liệu sản phẩm, kiến trúc, bảo mật, vận hành
```

## 3. Ranh giới Bảo mật & Luồng Dữ liệu
1. **Xác thực:** Mật khẩu băm bằng `crypto.scryptSync` và so sánh bằng `crypto.timingSafeEqual`. `Bearer` token phiên chỉ được lưu trong bộ nhớ React (`NexaProvider`), **không** lưu vào `localStorage`.
2. **Phân quyền (RBAC):** Kiểm tra phía server trên mọi endpoint quản trị, quỹ cộng đồng, cửa hàng nháp, xuất CSV và reset demo.
3. **Fail-Closed Feature Flags:** 32 cờ tính năng thương mại/tài chính/token/indexing đều mặc định `false`. Endpoint `/api/admin/flags` khóa các cờ nhạy cảm khi chưa có xác thực môi trường production.
4. **Thanh toán mô phỏng an toàn:** Có khóa idempotency, kiểm tra chống phát lại (replay guard), giữ/trả tồn kho nguyên tử trong store trước khi chuyển trạng thái đơn.
5. **Offline-safe PWA:** Service Worker không cache tuyến `/api/*` (`navigateFallbackDenylist: [/^\/api\//]`).
6. **Bản đồ & Trợ lý không tốn phí:** `/around-me` dùng bản đồ tọa độ SVG nội bộ + công thức Haversine; `/assistant` dùng bộ phân tích ý định xác định VI/EN + Web Speech API của trình duyệt.

## 4. Lộ trình Chuyển đổi lên Production
- Kết nối biến môi trường Supabase (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`) và chạy `supabase/migrations/001_nexa_core_schema.sql`.
- Chuyển đổi lớp repository trong `server/store.ts` từ in-memory sang PostgreSQL/Supabase RPC với RLS đầy đủ.
- Kích hoạt webhook PayOS có xác thực chữ ký HMAC và idempotency bền vững trong database.
- Triển khai trên Vercel / Cloud Run theo cấu hình `vercel.json` và `.env.vercel.example`.
