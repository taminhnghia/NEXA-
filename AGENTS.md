# AGENTS.md — Quy chuẩn phát triển NEXA LIFE

## Nguồn chuẩn & Chủ sở hữu
- Owner / Super Admin: `taminhnghia.com@gmail.com` (chỉ xác minh phía máy chủ qua Auth UUID bất biến; tuyệt đối không tin email/role từ client hoặc `localStorage`).
- Canonical Repo: `https://github.com/taminhnghia/NEXA-` (`main`).
- Canonical Vercel: project `nexalife`, team `tims-projects-e911dbce`, URL `https://nexalife-nine.vercel.app/`.
- Không tạo app, repo, project Vercel hoặc project Supabase mới.

## Quy tắc an toàn bất biến (Fail-Closed)
1. **Không bí mật trong code**: không commit API key, service role, checksum key, webhook secret hoặc OTP secret. Chỉ đọc từ `process.env`.
2. **Các cổng phải giữ `false` cho đến khi TIM duyệt**: thương mại thật, thanh toán thật, F1/F2, đổi Coin, Token (trần 100,000,000), NEXO, gửi tin Zalo OA/Email/SMS ra ngoài, AI trả phí, chi quảng cáo, trích lập/giải ngân quỹ cộng đồng, và SEO indexing.
3. **Trung thực về trạng thái**: phân biệt rõ `WORKING`, `DEMO_ONLY`, `LOCKED`, `PARTIAL`, `BLOCKED`, `NOT_CONFIGURED`, `ENV_ONLY_UNVERIFIED`. Không bao giờ giả lập đăng nhập OAuth/OTP/Zalo hoặc xác minh DB.
4. **Nhận diện thương hiệu**: giữ nguyên tài sản gốc trong `/public/brand/` (`NEXA` xanh navy, icon `X` đỏ/xanh lá bo góc, slogan vàng `THINK FORWARD` không dấu chấm). Token màu: `#0A1D4F`, `#174A91`, `#ED2532`, `#168744`, `#D6A532`.

## Quy chuẩn kỹ thuật
- Tiền tệ tính bằng số nguyên VND ở máy chủ (`server/store.ts`). Không tự ẩn dòng giỏ hàng hoặc hiển thị `0 ₫` giả khi báo giá lỗi.
- Service Worker phải cấu hình `NetworkOnly` cho mọi API riêng tư/giao dịch (`/api/auth`, `/api/cart`, `/api/orders`, `/api/payments`, `/api/account`, `/api/connect`, `/api/webhooks`, `/api/admin`, `/api/bookings`, `/api/support`).
- Thanh điều hướng mobile cố định giữ đúng 4 tab: Trang chủ · Xung quanh · Giỏ hàng · Cá nhân.

## Kiểm chứng tối thiểu trước khi hợp nhất
```bash
bun install --frozen-lockfile
bun run typecheck
bun run test
bun run build
bun run readiness
bunx esbuild 'api/[...path].ts' --bundle --platform=node --format=esm --packages=external --outfile=/tmp/check.mjs && rm -f /tmp/check.mjs
```

- Tuyệt đối không để tệp prompt nội bộ trong `/public/` và không trả `costVnd` (giá vốn) cho khách hàng hoặc endpoint công khai.
