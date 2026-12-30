# NEXA AFFILIATE TEST REPORT — V3.6

**Kiểm thử tự động (`scripts/run-tests.ts`):** `46 / 46 PASS`

| Kịch bản kiểm thử | Trạng thái | Ghi chú |
|---|---|---|
| Lifetime F1 gắn cấp tài khoản, chặn tự giới thiệu & ghi đè | `PASS` | `attributeReferral` trả lỗi khi ghi đè; hướng dẫn qua `/api/referrals/disputes` |
| Mua lặp lại & mua qua gian hàng khác không cần cookie | `PASS` | `ord-v36-1` (`sh-02`) & `ord-v36-2` (`sh-01`) cùng ghi nhận đúng `F1_DIRECT` |
| Trùng webhook / replay idempotency | `PASS` | `replayed: true`, không nhân đôi hoa hồng |
| Hoàn hàng một phần (40%) & bất biến lịch sử | `PASS` | Thêm `DEBIT_REVERSAL` `20,000 ₫`, giữ nguyên bút toán gốc `50,000 ₫` |
| Bảng Reward Final (0/2M/5M/15M/30M/60M → 0/2/3/5/8/12%) | `PASS` | Đủ 6 bậc, tất cả `DRAFT_PENDING_APPROVAL` |
| Reward Budget Engine chặn âm & phát hiện xung đột | `PASS` | `negativeBudgetBlocked: true` khi biên đóng góp `-200,000 ₫` |
| F2, multi-level, NEXA Coin, Point cash-out, Payout | `PASS` | Toàn bộ `false` / `0 ₫` |
| Thiết bị Android/iOS thật, DB RLS thật, thẩm định pháp lý | `NOT RUN` / `BLOCKED` | Chờ hạ tầng thật & phê duyệt Owner |
