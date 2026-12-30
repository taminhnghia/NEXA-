# Quy trình phát hành & Rollback — NEXA LIFE

Quy trình chuẩn: **CODE FIRST → SERVICES LAST → ONE-TIME SETUP → GO LIVE**.

## 1. Đồng bộ GitHub & PR
- Baseline `main` ghi nhận trước V3.0: `e894af9de92bcdd960e3164d99612797f8e89f8d` (cần xác minh lại trực tiếp trên GitHub trước khi merge).
- PR #1 (`review/nexa-consumer-app-design`) đã lệch nhánh — **không blind-merge** và **không mở PR trùng**.
- Mọi thay đổi phải đi qua nhánh tính năng và CI xanh trước khi hợp nhất vào `main`.

## 2. Cổng kiểm tra bắt buộc (CI & Local)
1. `npm ci`
2. `npm run typecheck`
3. `npm test`
4. `npm run build`
5. `npm run readiness` (xác nhận `readyForProduction: false` trong `PREVIEW_DEMO`)
6. Bundle check `api/[...path].ts` bằng `esbuild`

## 3. Điều kiện nâng cấp `PREVIEW_DEMO` → `LIVE_PILOT`
- Đã chạy `001_nexa_core_schema.sql` và `002_nexa_auth_connect.sql` trên Supabase staging/prod.
- Đã xác minh đọc/ghi Postgres thật (`verifiedRead: true`, `verifiedWrite: true`), không còn dùng `MEMORY_PREVIEW_ONLY`.
- Đã chuyển PKCE state từ RAM sang bảng `public.oauth_pkce_states` bằng hàm `consume_oauth_pkce_state`.
- Đã xác minh Owner Auth UUID cho `taminhnghia.com@gmail.com` ở phía máy chủ.
- `/api/readiness?strict=true` không trả lỗi `503`.

## 4. Rollback
1. Trên Vercel: chuyển production alias về deployment ổn định gần nhất (trước thay đổi).
2. Trên GitHub: tạo commit `git revert <merge-sha>` (không force-push trên `main`).
3. Giữ nguyên tất cả feature flags thương mại/outbound ở `false` cho đến khi kiểm tra lại hoàn tất.
