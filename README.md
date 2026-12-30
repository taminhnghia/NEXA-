# NEXA LIFE — THINK FORWARD (Preview V1.0)

Ứng dụng web/PWA cho **NEXA (NEXA LIFE)** theo mô hình **Consumer Operating System S2B2C**.
Bản hiện tại chạy ở chế độ **`PREVIEW_DEMO`**: dữ liệu hoàn toàn tổng hợp, chưa kích hoạt thương mại, chưa thu tiền thật và khóa toàn bộ tính năng tài chính/tài sản số.

## Chạy nhanh (Local)

```bash
npm install
npm run dev         # Express API + Vite dev server trên http://localhost:3000
npm run typecheck   # Kiểm tra TypeScript strict
npm run test        # Chạy bộ test business rules
npm run build       # Build frontend (dist/) + server bundle (dist-server/)
npm run readiness   # Xuất JSON báo cáo readiness
```

## Bản đồ module & trạng thái

| Module | Đường dẫn | Trạng thái |
| :--- | :--- | :--- |
| Home & One-Touch Onboarding | `/`, `/start`, `/onboarding/:journey` | WORKING |
| Storefront, Compare, Smart Basket | `/market`, `/products/:id`, `/smart-basket` | WORKING |
| Giỏ hàng, Checkout & Payment Simulator | `/cart`, `/checkout`, `/orders`, `/orders/:id` | DEMO_ONLY |
| Around Me & Local Services (Phase 2) | `/around-me`, `/services/provider/:slug` | DEMO_ONLY |
| Assistant tra cứu cục bộ + Voice Mic | `/assistant` | WORKING (không gọi AI trả phí) |
| Reward Intelligence & F1–F2 Opt-in | `/rewards`, `/referrals` | DEMO_ONLY |
| Coin / Token 100M Study (Phase 3) | `/rewards/coin`, `/roadmap/digital-economy`, `/admin/token-lab` | LOCKED |
| NEXA Shop QR & Partner Onboarding | `/partners`, `/partner/apply`, `/s/:storeSlug` | DEMO_ONLY |
| Supply & Warehouse Portal | `/supplier`, `/warehouse` | DEMO_ONLY |
| Community Events & Academy | `/community`, `/academy`, `/help` | DEMO_ONLY |
| Admin OS, Growth Center, Quỹ cộng đồng | `/admin`, `/admin/growth`, `/admin/community/fund` | DEMO_ONLY |
| Owner Setup & Ownership Matrix | `/admin/setup` | WORKING (cần xác minh provider thật) |
| Tích hợp NEXO / PayOS / Supabase thật | `.env.example`, `supabase/migrations/` | LOCKED / NOT_CONFIGURED |

## Tài khoản Persona thử nghiệm (CHỈ PREVIEW_DEMO)
Không sử dụng mật khẩu thật. Chọn trực tiếp tại trang `/account`:
- Khách hàng A / Khách hàng B
- Chủ NEXA Shop (Bình Minh)
- Đại diện Nhà cung cấp / Điều phối Kho
- Kiểm soát Tài chính (Checker)
- Owner Preview Persona (`taminhnghia.com@gmail.com` — trạng thái `PENDING_SERVER_AUTH_VERIFICATION`)

Xem thêm tài liệu chi tiết trong thư mục `/docs`.
