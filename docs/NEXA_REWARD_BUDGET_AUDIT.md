# NEXA REWARD BUDGET AUDIT — V3.6

- **Công thức kiểm tra ngân sách (`POST /api/rewards/budget-check` — integer VND):**
  `Biên đóng góp còn lại = Doanh số thuần đủ điều kiện − Giá vốn − Chi phí vận hành − Lợi ích gian hàng − Membership − Affiliate trực tiếp F1 − Promotion`
- **Kiểm soát xung đột & chặn âm ngân sách:**
  - Cảnh báo ngay khi kết hợp `Promotion + Affiliate trực tiếp` để Owner xác nhận điều kiện cộng dồn.
  - Cảnh báo khi `membershipRatePct > 12%` hoặc `directAffiliateRatePct > 12%`.
  - Chặn kích hoạt (`negativeBudgetBlocked = true`) khi biên đóng góp sau thưởng âm và chưa có `approvedSubsidyBudgetVnd` riêng.
- **Không áp tỷ lệ đồng nhất:** mô hình cho phép cấu hình ngân sách theo SKU / biến thể / thương hiệu / NCC khi Owner duyệt bảng giá sỉ thật.
