# HƯỚNG DẪN THIẾT LẬP MỘT LẦN (ONE-TIME SETUP) DÀNH CHO TIM

Phương thức: **CODE FIRST → SERVICES LAST → ONE-TIME SETUP → GO LIVE**.

## 1. Xác minh quyền Owner (bắt buộc)
Mục tiêu: tài khoản `taminhnghia.com@gmail.com` giữ quyền Owner / cao nhất tại:
1. GitHub repository
2. Vercel Team / Project
3. Supabase Organization / Project (ưu tiên vùng **Singapore**, Free tier)
4. PayOS Merchant (đúng chủ thể pháp lý hợp lệ)
5. Quyền `superadmin` trong app (gắn với Supabase Auth User ID thật trên server)

## 2. Cấu hình Supabase (khi sẵn sàng chuyển từ DEMO sang dữ liệu thật)
1. Mở Supabase Dashboard → tạo dự án (Free tier, Singapore) hoặc chọn dự án sẵn có.
2. Chạy file migration `supabase/migrations/001_nexa_core_schema.sql` trong SQL Editor sau khi rà soát.
3. Lấy `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` và `SUPABASE_SERVICE_ROLE_KEY` (chỉ dán vào biến môi trường phía server — **không gửi vào chat**).
4. Xác minh tài khoản Owner trong Supabase Auth và gán role `superadmin` qua migration/SQL an toàn dựa trên `auth.users.id`.

## 3. Cấu hình Vercel Preview
1. Import repo GitHub vào Vercel.
2. Dán các biến không bí mật từ `.env.vercel.example`.
3. Thêm secrets riêng lẻ trong Vercel Settings → Environment Variables.
4. Giữ `COMMERCIAL_ACTIVATED=false`, `REAL_PAYMENTS_ENABLED=false`, `INDEXING_ENABLED=false` cho đến khi ký duyệt Go Live.

## 4. Kiểm tra xác nhận
- Truy cập `/api/health` → `status: "OK"`.
- Truy cập `/api/readiness` → kiểm tra từng cổng trước khi bật Pilot.
- Truy cập `/admin/setup` bằng tài khoản Owner để chạy "Kiểm tra toàn bộ".
