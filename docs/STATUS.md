# NEXA LIFE — Trạng thái Hệ thống (V3.2 Pilot Prep + ROAR Coffee Snapshot)

Cập nhật: `2026-12-30` · Chế độ hiện tại: **`PREVIEW_DEMO`** · Lưu trữ: **`MEMORY_PREVIEW_ONLY`** (`verifiedRead: false`, `verifiedWrite: false`, `readyForProduction: false`).

## Ma trận trạng thái tính năng

| Module | Đường dẫn | Trạng thái | Ghi chú |
| :--- | :--- | :--- | :--- |
| Home, Storefront, So sánh giá, Smart Basket | `/`, `/market`, `/products/:id`, `/smart-basket` | WORKING | Hỗ trợ tìm kiếm tên, mã SKU, barcode và giọng nói cục bộ |
| Gian hàng ROAR Coffee (Thương hiệu mở màn) | `/shop/roar-coffee`, `/brands/br-roar` | STAGED_SNAPSHOT | 45 SP / 70 SKU (`12/5/3/19/6`) từ PR #2 (`381550f1`); giá tham khảo, tạm khóa đặt hàng khi chưa xác nhận tồn kho thật |
| Hình ảnh ROAR Coffee | `ProductVisual.tsx` | PARTIAL | 5 ảnh đường dẫn `/assets/roasted-ground/*.jpg` HTTP 200; 24 mã ảnh tượng trưng hiển thị nhãn chờ ảnh bao bì chính thức |
| Giỏ hàng & Báo giá máy chủ | `/cart`, `/checkout`, `/api/cart/quote`, `/api/orders` | WORKING (DEMO_ONLY) | Chặn đặt SKU `UNVERIFIED`/`orderable: false` ở cả UI và server (`409 UNVERIFIED_STOCK`) |
| Ẩn email Owner khỏi storefront & public readiness | `/api/readiness`, footer, `/account` | WORKING | `ownerEmail` & `ownerMatrix` chỉ trả trong `/api/admin/setup` (yêu cầu `superadmin`) |
| PWA Cài đặt 1 chạm & SW an toàn | Header, Home, Account | WORKING | Modal dùng Portal; `NetworkOnly` cho API riêng tư & `/api/version` |
| Payment Simulator & Đơn hàng | `/orders`, `/orders/:id` | DEMO_ONLY | Idempotent; `realPaymentsEnabled = false` |
| One-Touch Auth (Guest Mode) | `/account` | WORKING | Khám phá & lập giỏ không cần đăng nhập |
| Google / Zalo v4 PKCE / Phone OTP / Email OTP | `/api/auth/*` | NOT_CONFIGURED | Trả `503` trung thực; PKCE state hiện chạy bộ nhớ tạm |
| NEXA Customer Connect | `/account`, `/api/connect/*` | PARTIAL | Chặn Zalo promo khi chưa opt-in rõ; khóa outbound (`lifecycleOutboundEnabled = false`) |
| Supabase Durable Adapter & Migrations | `server/supabaseAdapter.ts`, `supabase/migrations/001..003` | PREPARED_NOT_EXECUTED | Chưa chạy trên DB thật; có SHA-256 checksum & từ chối fallback memory ngoài `PREVIEW_DEMO` |
| API Version | `/api/version` | WORKING | Trả `3.2.0-pilot-prep`, `commitSha`, `deploymentEnv`, `catalogSnapshot` |
| Reward F1/F2, Coin, Token 100M, NEXO | `/rewards`, `/admin/token-lab`, `/roadmap/*` | LOCKED | Trần cứng 100M; toàn bộ cổng thương mại/tài chính = `false` |
| GitHub Actions CI & Remote Push | `.github/workflows/ci.yml` | BLOCKED_NO_GIT_TOKEN | Môi trường hiện tại không có `.git`/token push; Bun `1.4.5` frozen lockfile cục bộ |

## Cổng thương mại đang TẮT (`false`)
`commercialActivated`, `realPaymentsEnabled`, `indexingEnabled`, `f1RewardEnabled`, `f2RewardEnabled`, `milestoneRewardEnabled`, `superVolumeEnabled`, `partnerSpecialSettlementEnabled`, `coinConversionEnabled`, `cashWithdrawalEnabled`, `tokenEnabled`, `tokenIssuanceEnabled`, `tokenTransferEnabled`, `tokenRedemptionEnabled`, `tokenExchangeEnabled`, `nexoIntegrationEnabled`, `communityFundAccrualEnabled`, `communityDisbursementEnabled`, `lifecycleOutboundEnabled`, `paidAIEnabled`, `externalAutomationsEnabled`.
