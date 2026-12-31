# NEXA LIFE V3.9 RELEASE REPORT (Kế thừa V3.0–V3.8)

- **Phiên bản API**: `3.9.0-real-commerce-one-id`
- **Chế độ**: `PREVIEW_DEMO` (`MEMORY_PREVIEW_ONLY`)
- **Commit SHA**: `LOCAL_NO_GIT` (container không có `.git` để sync/push trực tiếp)
- **CI / Production Deploy**: `NOT RUN` (cần đồng bộ thủ công sang `https://github.com/taminhnghia/NEXA-` và kiểm chứng `https://nexalife-nine.vercel.app/`)

## Nghiệm thu chi tiết
| Mục | Trạng thái | Kết quả xác minh |
|---|---|---|
| 80 SKU ONLIN/KITTDY/YURI (`ONL-01`..`ONL-80`, PDF `019/BBG-HP-ONLIN/2025`, `25/06/2025`) | `PASS` | Đủ 80 mã duy nhất, tách giá VAT lịch sử (`historicalPriceVnd`) khỏi `currentCommercialPriceVnd = null` |
| Phân biệt Pháp nhân vs Thương hiệu (`LegalEntity`) | `PASS` | `br-roar` và `br-onlin` cùng thuộc `le-ag-invest` (**CTCP Đầu tư AG**); `taxCode = null` (0 MST giả) |
| NEXA ONE ID (1 tài khoản nhiều vai trò) | `PASS` | `BUYER · AFFILIATE · STORE · CREATOR · PARTNER`, không ép Affiliate khi mua sắm |
| F1/F2 tách biệt quan hệ dữ liệu & hoa hồng | `PASS` | `F2_COMMERCIAL_ENABLED=false`, `f2CommissionVnd=0`, không mở rộng F3+ |
| Reward Engine theo từng SKU | `PASS` | Chặn đơn hủy/gian lận (`CANCELLED`/`FAKE_FLAGGED`), kiểm soát biên đóng góp tối thiểu |
| NEXA Wallet Audit (sổ cái nội bộ) | `PASS` | 4 rổ `Chờ xác nhận / Khả dụng / Đã thanh toán / Đã điều chỉnh`; `isEWallet=false`, `tokenIssued=0`, `coinIssued=0` |
| Legacy Rights Engine | `PASS` | `LEGACY_TRANSFER_ENABLED=false`, giữ `DRAFT_DISABLED` |
| Mobile Bottom Navigation (5 tab V3.9) | `PASS` | `Trang chủ \| Danh mục \| Gian hàng \| Giỏ hàng \| Tài khoản` (cập nhật chủ động theo yêu cầu V3.9) |
| Owner Control Center (12 miền) & cổng duyệt công bố | `PASS` | Chặn công bố sản phẩm thật thiếu ảnh thumbnail (`THUMBNAIL_REQUIRED_BEFORE_PUBLISH`) |
| Kiểm thử nghiệp vụ tự động | `PASS` | `54/54` tests pass (`scripts/run-tests.ts`) |
| Typecheck / Build / API bundle | `PASS` | `tsc --noEmit` 0 lỗi, `compile_applet` PASS, `esbuild` PASS (`758.4kb`) |
| Supabase DB bền vững, OAuth Google/Zalo/OTP thật, thanh toán thật | `BLOCKED` | Chưa cấu hình dịch vụ ngoài (`SERVICES LAST`) |
| Thẩm định pháp lý Nghị định 137/2026/NĐ-CP & thừa kế | `BLOCKED` | Giữ `F2_COMMERCIAL_ENABLED=false`, `LEGACY_TRANSFER_ENABLED=false`, `payoutEnabled=false` |
| Thư mục đính kèm tạm `/public/assets/aistudio/` | `BLOCKED` | Cần gỡ trước khi deploy production |

## Khóa an toàn bắt buộc
- Không tự merge, không kích hoạt thanh toán thật, không phát hành Coin/Token, không bật F2 thương mại, không bật Legacy Transfer, không dùng AI trả phí.
