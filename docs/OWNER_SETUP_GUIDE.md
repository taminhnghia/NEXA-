# OWNER SETUP GUIDE — ONE-TIME SETUP (V3.7)

Thực hiện theo đúng quy trình: **CODE FIRST → SERVICES LAST → ONE-TIME SETUP → LIVE PILOT → COMMERCIAL GO LIVE**.

## Bước 1 — Đồng bộ Git & Dọn tệp tạm trước deploy
1. Xuất/đồng bộ mã nguồn từ AIS sang repo chính `https://github.com/taminhnghia/NEXA-`.
2. **Xóa thư mục `/public/assets/aistudio/`** (chứa file PDF/text tải lên trong phiên làm việc) trước khi deploy production.
3. Chạy đầy đủ CI cục bộ: `typecheck`, `run-tests.ts`, `build`, và bundle check `esbuild 'api/[...path].ts'`.

## Bước 2 — Cấu hình biến môi trường (Vercel / Server-side only)
- **Database bền vững**: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` (chỉ đọc server-side).
- **Xác minh Owner bất biến**: `NEXA_OWNER_EMAIL` và `NEXA_OWNER_AUTH_UID` (Auth UUID bất biến từ Supabase Auth).
- **Xác thực một chạm**:
  - Google OAuth trên Supabase Auth.
  - Zalo Login OAuth v4 + PKCE: `ZALO_APP_ID`, `ZALO_APP_SECRET`, `ZALO_REDIRECT_URI`.
  - Zalo OA Webhook (nếu dùng): `ZALO_OA_WEBHOOK_SECRET`.
- **Thanh toán (chỉ bật khi duyệt Pilot/Live)**: `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY`.

## Bước 3 — Dữ liệu & Hồ sơ nhà cung cấp bắt buộc trước Pilot
1. `ONLIN`: cung cấp file Excel gốc `BBG_HP_ONLIN_05072025.xlsx` để thay mã `REF-ONL-*` và xác nhận SKU chính thức.
2. `PURE Oils` (27 SP) & `ONLIN` (80 SP): cung cấp ảnh bao bì tách nền chính thức.
3. `Dalat Natural Food` (16 SP): xác nhận bảng giá NCC, thành phần/dinh dưỡng từng SKU và tồn kho thật.
4. `ROAR Coffee` (45 SP): xác nhận bảng giá sỉ/MOQ, tồn kho thật và VAT cuối cùng.

## Bước 4 — Phê duyệt chính sách & pháp lý trước khi bật cờ thương mại
- Chỉ Owner ký duyệt mới chuyển từ `false` sang `true`: `commercialActivated`, `realPaymentsEnabled`, `lifecycleOutboundEnabled`, `indexingEnabled`, chính sách hoa hồng/Rewards, và SLA giao vận/đổi trả.
- **Legacy Rights (`DRAFT_DISABLED`):** trước khi bật `legacyTransferEnabled`, bắt buộc hoàn tất thẩm định pháp lý, quy trình xác minh giấy tờ/công chứng thừa kế và cơ chế giải quyết tranh chấp.

