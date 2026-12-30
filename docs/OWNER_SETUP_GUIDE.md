# Hướng dẫn Thiết lập Một Lần dành cho TIM (Owner Setup Guide)

> **Lưu ý bảo mật**: Không bao giờ gửi API key, secret hoặc mật khẩu trong chat. Chỉ dán trực tiếp vào **Vercel Environment Variables** hoặc **Supabase Secrets**.

## Bước 1: Kiểm tra GitHub & Vercel
1. Xác nhận repo `taminhnghia/NEXA-`, nhánh `main` (baseline SHA `e894af9de92bcdd960e3164d99612797f8e89f8d`).
2. Quyết định đóng hoặc rebase thủ công PR #1 (`review/nexa-consumer-app-design`).
3. Kiểm tra GitHub Actions CI chạy xanh trên PR trước khi merge.

## Bước 2: Thiết lập Supabase (Persistence & Auth)
1. Sử dụng project Supabase hiện hữu (không tạo project trùng).
2. Chạy lần lượt migration SQL trong SQL Editor:
   - `supabase/migrations/001_nexa_core_schema.sql`
   - `supabase/migrations/002_nexa_auth_connect.sql`
3. Lấy URL và key điền vào Vercel env:
   - `SUPABASE_URL`
   - `SUPABASE_PUBLISHABLE_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (chỉ server-side, tuyệt đối không gắn `VITE_`)
4. Xác minh tài khoản Owner `taminhnghia.com@gmail.com` và gắn Immutable Auth UUID vào bảng phân quyền server-side.

## Bước 3: Kết nối One-Touch Auth (khi sẵn sàng mở đăng nhập thật)
- **Google OAuth**: `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET` (khai báo redirect URL của Supabase/Vercel).
- **Zalo Login v4 (PKCE)**: `ZALO_APP_ID`, `ZALO_APP_SECRET`, `ZALO_CALLBACK_URL`.
- **Phone OTP**: `SMS_OTP_PROVIDER`, `SMS_OTP_API_KEY`.
- **Email Magic Link / OTP**: `EMAIL_PROVIDER`, `EMAIL_API_KEY`, `EMAIL_FROM`.

## Bước 4: Customer Connect & Webhook (tùy chọn Phase 2)
- `ZALO_OA_ID`, `ZALO_OA_ACCESS_TOKEN`, `ZALO_OA_WEBHOOK_SECRET`.
- Giữ `LIFECYCLE_OUTBOUND_ENABLED=false` cho đến khi template được duyệt và chính sách đồng ý được ký duyệt.

## Bước 5: Thanh toán PayOS (chỉ khi mở `LIVE_PILOT`)
- `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY`.
- Giữ `REAL_PAYMENTS_ENABLED=false` và `COMMERCIAL_ACTIVATED=false` cho đến khi hoàn tất kiểm thử webhook idempotency & đối soát.
