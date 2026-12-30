# Cấu hình Tên miền `nexalife.vn` & Rollback Playbook

> **Trạng thái:** `PREPARED_ONLY` — chưa trỏ DNS thật và chưa bật `indexingEnabled`.

## 1. Bản ghi DNS tại nhà cung cấp tên miền (`nexalife.vn`)

| Loại | Host / Name | Giá trị | Mục đích |
| --- | --- | --- | --- |
| `A` | `@` | `76.76.21.21` | Trỏ apex `nexalife.vn` về Vercel |
| `CNAME` | `www` | `cname.vercel-dns.com` | Trỏ `www.nexalife.vn` (redirect 308 về `nexalife.vn`) |

Sau khi thêm domain trong **Vercel → Project `nexalife` → Settings → Domains**:
- Chọn `nexalife.vn` làm **Primary Domain**.
- Redirect `www.nexalife.vn` → `https://nexalife.vn` (308 Permanent).
- Xác nhận chứng chỉ HTTPS/SSL tự động cấp phát hợp lệ.

## 2. Biến môi trường & Allowlist cần cập nhật khi trỏ tên miền

- `PUBLIC_APP_URL=https://nexalife.vn`
- `ALLOWED_ORIGINS=https://nexalife.vn,https://www.nexalife.vn,https://nexalife-nine.vercel.app`
- **Supabase Auth → URL Configuration:** thêm Site URL `https://nexalife.vn` và Redirect URLs `https://nexalife.vn/**`, `https://nexalife-nine.vercel.app/**`.
- **Google OAuth:** thêm Authorized JavaScript Origin `https://nexalife.vn` và redirect URI Supabase Auth.
- **Zalo Developers (`ZALO_CALLBACK_URL`):** cập nhật `https://nexalife.vn/api/auth/zalo/callback` sau khi duyệt domain.
- **Pilot Indexing:** giữ `INDEXING_ENABLED=false` và header `X-Robots-Tag: noindex, nofollow` cho đến khi Owner ký duyệt Go-Live.

## 3. Checklist kiểm tra sau khi trỏ DNS

1. `curl -sS https://nexalife.vn/api/version` trả đúng `commitSha` mong muốn.
2. `curl -sS -o /dev/null -w "%{http_code}\n" https://nexalife.vn/api/readiness?strict=true` trả `503` (nếu chưa đủ cổng DB/thanh toán) hoặc `200` (sau khi đủ).
3. Kiểm tra không lộ `costVnd` hay email Owner trên `/api/bootstrap` và `/api/readiness`.
4. Xác nhận `https://nexalife.vn/shop/roar-coffee` tải mượt trên 360px/390px/430px và nút cài PWA chỉ có 1 vị trí duy nhất.

## 4. Phương án Rollback (mục tiêu < 2 phút)

- **Vercel Instant Rollback:** vào **Deployments** → chọn deployment xanh gần nhất (ví dụ commit `e04c345a4733bb02b4f526902c5ce7e0408b4a74`) → **Promote to Production**.
- **Tắt nhanh chức năng nhạy cảm (Fail-Closed):** giữ `COMMERCIAL_ACTIVATED=false`, `REAL_PAYMENTS_ENABLED=false`, `LIFECYCLE_OUTBOUND_ENABLED=false`, `INDEXING_ENABLED=false`.
- **Database:** migrations `001..003` chạy trong transaction; nếu lỗi schema, khôi phục từ backup/snapshot Supabase trước đó (tuyệt đối không xóa dữ liệu `reward_ledger` / `audit_events`).
