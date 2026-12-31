# GO LIVE CHECKLIST — NEXA LIFE V3.9

## A. Mã nguồn & Bảo mật (`CODE FIRST`)
- [x] Shared Product Hub 198 SP / 288 SKU không trùng ID/SKU; đủ 80 mã `ONL-01`..`ONL-80` (tách giá lịch sử PDF).
- [x] Phân biệt `LegalEntity` (`ROAR Coffee` & `ONLIN` cùng thuộc `CTCP Đầu tư AG`, 0 MST giả).
- [x] Hierarchy ONLIN đúng chuẩn (`pl-onlin` 77, `pl-kittdy` 2, `pl-yuri` 1).
- [x] 54/54 unit & business-rule tests PASS (`scripts/run-tests.ts`).
- [x] Multi-tenant cross-store `403 Forbidden`, One ID, Wallet Audit (`isEWallet=false`), Owner Control Center 12 miền.
- [x] Không lộ `costVnd`, email Owner, mật khẩu hoặc PII khách hàng ở endpoint công khai/affiliate/legacy.
- [x] Chặn công bố sản phẩm thật thiếu thumbnail (`THUMBNAIL_REQUIRED_BEFORE_PUBLISH`).
- [x] `F2_COMMERCIAL_ENABLED=false`, `LEGACY_TRANSFER_ENABLED=false`, `sentToRealSupplier=false`, `autoApprovedByAI=false`.
- [x] Toàn bộ cờ thương mại, thanh toán, gửi tin ngoài, AI trả phí, F1/F2, Coin, Token, NEXO, quỹ cộng đồng, SEO indexing giữ `OFF`.
- [ ] **BLOCKER**: Gỡ `/public/assets/aistudio/` khỏi thư mục public trước khi deploy production.

## B. Hạ tầng & Dịch vụ ngoài (`SERVICES LAST`)
- [ ] Đồng bộ code sang GitHub `main` & xác nhận CI xanh.
- [ ] Kết nối Supabase PostgreSQL + xác minh đọc/ghi thật (`verifiedRead=true`, `verifiedWrite=true`) + kiểm thử RLS.
- [ ] Áp dụng composite indexes cho quy mô mở rộng (xem `SCALABILITY_TEST_REPORT.md`).
- [ ] Cấu hình Google OAuth / Zalo OAuth v4 / OTP thật.
- [ ] Cấu hình backup & recovery định kỳ.

## C. Dữ liệu & Chính sách (`LIVE PILOT → COMMERCIAL GO LIVE`)
- [ ] Nhận bảng giá sỉ, MOQ, VAT, tồn kho thật từ 4 thương hiệu nguồn.
- [ ] Nhận Excel gốc `BBG_HP_ONLIN_05072025.xlsx` và ảnh packshot PURE/ONLIN.
- [ ] Owner phê duyệt ma trận trách nhiệm (`businessModeResponsibilities`) & chính sách đổi trả.
- [ ] Hoàn tất thẩm định pháp lý Nghị định 137/2026/NĐ-CP & quy chế thừa kế trước khi mở payout hoặc Legacy Transfer.
- [ ] Owner phê duyệt khởi động Pilot 100 cửa hàng tạp hóa (`GROCERY_NETWORK_PILOT_PLAN.md`).
- [ ] Kiểm thử trên thiết bị Android & iOS thật (cài PWA, chia sẻ QR, tạo gian hàng 3–5 phút).
