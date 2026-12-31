# NEXA LEGAL COMPLIANCE CHECKLIST — V3.7

**Trạng thái thẩm định pháp lý ngoài hệ thống:** `BLOCKED_PENDING_LEGAL_REVIEW` (cần luật sư & bộ phận thuế thẩm định trực tiếp **Nghị định 137/2026/NĐ-CP**, pháp luật thừa kế/dân sự và quy định TMĐT / thuế TNCN / bảo vệ dữ liệu cá nhân tại Việt Nam).

- [x] `F2`, thưởng hệ thống & hoa hồng nhiều tầng giữ **`DISABLED`**.
- [x] Không thưởng cho tuyển dụng người dùng đơn thuần (chỉ tính trên giao dịch hàng hóa thực tế).
- [x] Không thu phí tham gia Affiliate, không bắt buộc mua hàng để được quyền giới thiệu.
- [x] `payoutEnabled = false` — chưa chi trả hoa hồng thật.
- [x] `pointCashOutEnabled = false`, `nexaCoinEnabled = false` — không giao dịch như tài sản tài chính.
- [x] Không quảng cáo thu nhập bảo đảm; hiển thị rõ `Lifetime không đồng nghĩa cam kết thu nhập vô điều kiện`.
- [x] Có opt-in consent trước khi gắn nguồn giới thiệu và audit log toàn bộ khiếu nại.
- [x] **V3.7 Creator Commerce:** có trường minh bạch liên kết/tài trợ (`disclosureText`), cấm tạo đánh giá/doanh số giả.
- [x] **V3.7 Legacy Rights (`DRAFT_DISABLED`):** `legacyTransferEnabled = false`; chỉ định nháp không xác lập quyền thừa kế pháp lý; không chuyển giao mật khẩu hoặc PII khách hàng; chặn `APPROVED` khi `DISPUTED`; không AI tự duyệt (`autoApprovedByAI = false`); chặn mua bán quyền affiliate.
- [ ] **Chờ Owner / Pháp chế:** Hoàn tất thẩm định Nghị định 137/2026/NĐ-CP, quy chế thừa kế/công chứng tài khoản số, hợp đồng CTV/đại lý và khấu trừ thuế trước khi bật payout hoặc Legacy Transfer.

