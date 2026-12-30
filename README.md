# NEXA LIFE — THINK FORWARD (V3.0 Preview)

Ứng dụng web/PWA cho **NEXA (NEXA LIFE)** theo mô hình **Consumer Operating System S2B2C**.
Bản hiện tại chạy ở chế độ **`PREVIEW_DEMO`** với lưu trữ tạm **`MEMORY_PREVIEW_ONLY`**: dữ liệu tổng hợp, chưa thu tiền thật, chưa kết nối DB thật và khóa toàn bộ cổng thương mại/tài sản số/outbound.

## Chạy nhanh (Local)

```bash
npm install
npm run dev         # Express API + Vite dev server trên http://localhost:3000
npm run typecheck   # Kiểm tra TypeScript strict
npm test            # Chạy bộ test business rules
npm run build       # Build frontend (dist/) + server bundle (dist-server/)
npm run readiness   # Xuất JSON báo cáo readiness (phân biệt env vs DB đã xác minh)
```

## Bản đồ module & trạng thái (V3.0)

| Module | Đường dẫn | Trạng thái |
| :--- | :--- | :--- |
| Home, Storefront, Compare, Smart Basket | `/`, `/market`, `/products/:id`, `/smart-basket` | WORKING |
| Giỏ hàng & Báo giá máy chủ (có guard lỗi) | `/cart`, `/checkout` | WORKING / DEMO_ONLY order |
| PWA Cài đặt 1 chạm & SW `NetworkOnly` | Header, Home, Account | WORKING |
| Payment Simulator & Đơn hàng | `/orders`, `/orders/:id` | DEMO_ONLY |
| One-Touch Auth (Guest Mode) | `/account` | WORKING |
| Google / Zalo v4 PKCE / Phone & Email OTP | `/api/auth/*` | NOT_CONFIGURED (trả `503` trung thực) |
| NEXA Customer Connect | `/account`, `/api/connect/*` | PARTIAL (outbound locked) |
| Customer Growth Engine (8 KPI) | `/admin`, `/admin/growth` | DEMO_ONLY |
| Around Me & Local Services (Phase 2) | `/around-me`, `/services/provider/:slug` | DEMO_ONLY |
| Assistant tra cứu cục bộ + Voice Mic | `/assistant` | WORKING (không gọi AI trả phí) |
| Reward F1–F2 / Coin / Token 100M / NEXO | `/rewards`, `/admin/token-lab`, `/roadmap/*` | LOCKED |
| NEXA Shop QR, Partner, Supply, Warehouse | `/partners`, `/s/:slug`, `/supplier`, `/warehouse` | DEMO_ONLY |
| Community Events & Academy | `/community`, `/academy`, `/help` | DEMO_ONLY |
| Supabase Migrations `001` & `002` | `supabase/migrations/` | NOT_CONFIGURED (chưa chạy trên DB thật) |

## Tài liệu quản trị
- `AGENTS.md` — quy tắc bất biến & lệnh kiểm chứng.
- `docs/STATUS.md` — ma trận trạng thái V3.0 & danh sách cổng đang tắt.
- `docs/RELEASE_PROCESS.md` — quy trình CI, nâng cấp môi trường & rollback.
- `docs/OWNER_SETUP_GUIDE.md` — checklist thiết lập một lần cho TIM (không chứa secret).
