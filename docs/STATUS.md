# NEXA LIFE — Trạng thái Hệ thống (V3.0 Preview)

Cập nhật: `2026-12-30` · Chế độ hiện tại: **`PREVIEW_DEMO`** · Lưu trữ: **`MEMORY_PREVIEW_ONLY`** (`verifiedRead: false`, `verifiedWrite: false`).

## Ma trận trạng thái tính năng

| Module | Đường dẫn | Trạng thái | Ghi chú |
| :--- | :--- | :--- | :--- |
| Home, Storefront, So sánh giá, Smart Basket | `/`, `/market`, `/products/:id`, `/smart-basket` | WORKING | Dữ liệu mẫu nội bộ, tìm kiếm giọng nói cục bộ |
| Giỏ hàng & Báo giá máy chủ | `/cart`, `/checkout` | WORKING (DEMO_ONLY order) | Đã vá lỗi mất dòng hàng, bỏ `0 ₫` giả, chặn checkout khi quote lỗi/hết hàng |
| PWA Cài đặt 1 chạm & SW an toàn | Header, Home, Account | WORKING | Nút cài đặt + hướng dẫn iOS/Android/Desktop; `NetworkOnly` cho API riêng tư |
| Payment Simulator & Đơn hàng | `/orders`, `/orders/:id` | DEMO_ONLY | Idempotent; `realPaymentsEnabled = false` |
| One-Touch Auth (Guest Mode) | `/account` | WORKING | Khám phá & lập giỏ không cần đăng nhập |
| Google / Zalo v4 PKCE / Phone OTP / Email OTP | `/api/auth/*` | NOT_CONFIGURED | Báo `503` trung thực; PKCE state hiện chạy bộ nhớ tạm |
| NEXA Customer Connect | `/account`, `/api/connect/*` | PARTIAL | Chặn Zalo promo khi chưa opt-in rõ; khóa outbound (`lifecycleOutboundEnabled = false`) |
| Growth Engine Dashboard | `/admin`, `/admin/growth` | DEMO_ONLY | Đủ 8 KPI cốt lõi trên dữ liệu tổng hợp |
| Around Me & Local Services | `/around-me`, `/services/*` | DEMO_ONLY | Phase 2 mô phỏng |
| NEXA Shop, Partner, Supply, Warehouse | `/partners`, `/s/:slug`, `/supplier`, `/warehouse` | DEMO_ONLY | Quy trình phê duyệt mô phỏng |
| Reward F1/F2, Coin, Token 100M, NEXO | `/rewards`, `/admin/token-lab`, `/roadmap/*` | LOCKED | Trần cứng 100M; chưa mở thương mại/tài sản số |
| Supabase Postgres / RLS | `supabase/migrations/001..002` | NOT_CONFIGURED | Migration 002 đã gia cố trigger & index; chưa chạy trên DB thật |
| GitHub Actions CI | `.github/workflows/ci.yml` | PARTIAL | Đã tạo tệp workflow cục bộ; chưa chạy trên GitHub do môi trường không có `.git`/token |

## Cổng thương mại đang TẮT (`false`)
`commercialActivated`, `realPaymentsEnabled`, `indexingEnabled`, `f1RewardEnabled`, `f2RewardEnabled`, `milestoneRewardEnabled`, `superVolumeEnabled`, `partnerSpecialSettlementEnabled`, `coinConversionEnabled`, `cashWithdrawalEnabled`, `tokenEnabled`, `tokenIssuanceEnabled`, `tokenTransferEnabled`, `tokenRedemptionEnabled`, `tokenExchangeEnabled`, `nexoIntegrationEnabled`, `communityFundAccrualEnabled`, `communityDisbursementEnabled`, `lifecycleOutboundEnabled`, `paidAIEnabled`, `externalAutomationsEnabled`.
