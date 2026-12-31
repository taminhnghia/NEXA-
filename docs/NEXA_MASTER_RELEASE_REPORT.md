# NEXA MASTER RELEASE REPORT — V3.7 (Kế thừa V3.0–V3.6)

**Ngày tổng hợp:** `2026-12-31` · **Phiên bản API:** `3.7.0-universal-legacy-store` · **Môi trường:** `PREVIEW_DEMO` (`MEMORY_PREVIEW_ONLY`)
**GitHub Commit SHA trong AIS workspace:** `LOCAL_NO_GIT` (không có `.git` trong container để push/pull trực tiếp)
**CI / Production deployment:** `NOT RUN` từ AIS workspace (cần đồng bộ sang repo chính `https://github.com/taminhnghia/NEXA-` và kiểm chứng Vercel `https://nexalife-nine.vercel.app/`).

## 1. Bảng trạng thái nghiệm thu trung thực
| Hạng mục | Trạng thái | Ghi chú |
|---|---|---|
| Shared Product Hub (4 thương hiệu thật + DEMO) | `PASS` | 198 SP / 288 SKU, 0 trùng ID/SKU (`roar`: 45/70, `onlin`: 80/80 gồm `pl-kittdy` 2 & `pl-yuri` 1, `pure`: 27/46, `dnf`: 16/32, `demo`: 30/60) |
| Hierarchy ONLIN (KITTDY, YURI là dòng con) | `PASS` | Không tồn tại brand/gian hàng độc lập `br-kittdy`/`br-yuri` |
| Dalat Natural Food 16/16 ảnh local | `PASS` | Lưu tại `/public/images/dnf/`, loại trừ IQF & pet treat chưa có giá |
| Zero-Cost Storefront Hub & 10 mẫu gian hàng | `PASS` | Liên kết idempotent, sản phẩm riêng cô lập theo `storeId` |
| Distribution Network, Supplier Hub & PO nháp | `PASS` | PO tách biệt khỏi đơn bán lẻ, `sentToRealSupplier: false` |
| Multi-Owner Inventory (`STORE_OWNED` / `HUB` / `NCC`) | `PASS` | Tách bạch 3 rổ, không cộng dồn, hỗ trợ `lotCode`/`expiryDate` |
| Margin & Breakeven Engine (integer VND) | `PASS` | `PROJECTED_ESTIMATE_ONLY`, không tự bịa giá vốn/hoa hồng |
| Lifetime Affiliate (`F1_DIRECT` only, F2 `DISABLED`) | `PASS` | Gắn cấp tài khoản, chống ghi đè/tự giới thiệu, khiếu nại qua audit log |
| Commission Ledger & Reward Final / Budget Engine | `PASS` | Append-only, idempotent, hoàn 1 phần/toàn phần, chặn âm ngân sách |
| V3.7 Universal Store (`PHYSICAL`/`PERSONAL`/`CREATOR`/`BUSINESS`) | `PASS` | Hỗ trợ gian hàng trực tuyến không cần mặt bằng vật lý; chung Shared Hub |
| V3.7 Creator Commerce Collections & Disclosure | `PASS` | Chỉ tham chiếu Hub ID gốc, `ProductVisual` thật, cấm đánh giá giả |
| V3.7 Legacy Rights Engine (`DRAFT_DISABLED`) | `PASS` | 9 trạng thái, khóa `DISPUTED`, chặn `TRANSFER_COMPLETED`, 0 PII/mật khẩu |
| Network KPI Dashboard & Fair Platform Governance | `PASS` | Tách rõ số DEMO vs REAL (`null`), không dùng DEMO làm doanh thu thật |
| Pagination (`/api/shops`, `/api/hub/products`) | `PASS` | Hỗ trợ `page`/`limit` và lọc theo quận/tỉnh/sản phẩm |
| Multi-tenant 403 & che `costVnd` / Owner email | `PASS` | Chặn truy cập chéo gian hàng & audit log đầy đủ |
| Kiểm thử tự động (`scripts/run-tests.ts`) | `PASS` | 49/49 business-rule tests pass |
| Synthetic Scalability Benchmark (1,000 stores) | `PASS` | 1.0x duplication, 0.003ms/store resolve (xem `SCALABILITY_TEST_REPORT.md`) |
| Supabase DB bền vững & RLS đọc/ghi thật | `BLOCKED` | Chưa kết nối biến môi trường & chưa xác minh DB thật |
| Thẩm định Nghị định 137/2026/NĐ-CP, thuế payout & pháp lý thừa kế | `BLOCKED` | Giữ `payoutEnabled = false`, `f2Enabled = false`, `nexaCoinEnabled = false`, `legacyTransferEnabled = false` |
| Đăng nhập Google / Zalo OAuth v4 / OTP thật | `BLOCKED` | `NOT_CONFIGURED` (không giả lập) |
| Gỡ `/public/assets/aistudio/` trước deploy | `BLOCKED` | Thư mục đính kèm PDF/text tạm vẫn tồn tại trong workspace |

## 2. Kết luận
Hệ thống **sẵn sàng về mặt mã nguồn nội bộ (`CODE FIRST`)** cho mô hình xem trước và thử nghiệm luồng vận hành khép kín, **chưa sẵn sàng mở bán thương mại (`readyForProduction = false`)**.
