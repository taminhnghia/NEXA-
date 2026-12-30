# NEXA LIFETIME AFFILIATE SPEC — V3.6

- **Phạm vi:** **Chỉ F1 trực tiếp (`F1_DIRECT`)**. Toàn bộ `F2`, thưởng hệ thống và hoa hồng nhiều tầng giữ **`DISABLED`**.
- **Gắn kết cấp tài khoản (`lockedAtAccountLevel: true`):** Sau khi người dùng đăng ký và đồng ý điều khoản (`consents.referralAttribution = true`), quan hệ giới thiệu lưu tại `referralEdges` theo `childUserId → parentUserId` (không phụ thuộc cookie khi đổi thiết bị, đăng nhập lại, hoặc mua lặp tại gian hàng khác).
- **Chống ghi đè & chống gian lận:**
  - Không tự ghi đè người giới thiệu đã xác lập.
  - Chặn tự giới thiệu (`self-referral`) và vòng lặp (`cycle`).
  - Sai sót xử lý qua `POST /api/referrals/disputes` (trạng thái `PENDING_REVIEW` + audit log).
- **Omnichannel Attribution:** `website`, `pwa`, `zalo_mini_app`, `store_qr`, `product_link`, `store_link`, `affiliate_link`, `in_store_verified`.
- **Commission Ledger (Append-only):** Trạng thái `PENDING | CONFIRMED | AVAILABLE | REVERSED | CANCELLED | SETTLED`, idempotency bắt buộc theo `idempotencyKey`, hỗ trợ hoàn hàng toàn phần/một phần bằng bút toán `DEBIT_REVERSAL` mà không sửa/xóa bút toán gốc.
- **Lưu ý trung thực:** `Lifetime` **không** đồng nghĩa cam kết thu nhập vô điều kiện. Chi trả thật (`payoutEnabled`) = `false`.
