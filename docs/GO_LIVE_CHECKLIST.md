# NEXA — Danh mục Kiểm tra trước Go-Live (Go-Live Checklist)

> Chế độ hiện tại: **`PREVIEW_DEMO`** — **CHƯA SẴN SÀNG NHẬN TIỀN THẬT**.

## A. Quyền sở hữu & Tài khoản (TIM thực hiện)
- [ ] Xác minh quyền sở hữu tài khoản `taminhnghia.com@gmail.com` trên GitHub, Vercel, Supabase, tên miền và PayOS.
- [ ] Xác thực Auth User ID thật phía server cho Owner (`PENDING_SERVER_AUTH_VERIFICATION`).
- [ ] Thay file vector logo placeholder bằng file gốc từ TIM.

## B. Hạ tầng & Cơ sở dữ liệu
- [ ] Tạo dự án Supabase và chạy `supabase/migrations/001_nexa_core_schema.sql`.
- [ ] Kích hoạt và kiểm thử Row Level Security (RLS) trên toàn bộ bảng.
- [ ] Cấu hình đầy đủ biến môi trường trên Vercel theo `.env.vercel.example` (không commit secret).
- [ ] Kết nối lớp dữ liệu server tới Supabase thay cho in-memory store.

## C. Thanh toán & Thương mại
- [ ] Ký hợp đồng PayOS chính thức và cấu hình webhook xác thực chữ ký HMAC.
- [ ] Kiểm thử end-to-end luồng tạo đơn → thanh toán → webhook trùng lặp (idempotency) → hoàn tiền.
- [ ] Kiểm duyệt dữ liệu thật: danh mục sản phẩm, giá bán, tồn kho, ảnh chụp thật.

## D. Pháp lý, Bảo mật & SEO
- [ ] Phê duyệt chính sách bảo mật, điều khoản sử dụng, chính sách hoàn trả và quy chế đối tác/F1-F2.
- [ ] Kiểm toán bảo mật & thiết lập rate limiting + cảnh báo lỗi.
- [ ] Chỉ gỡ `noindex, nofollow` và bật cờ lập chỉ mục khi đã sẵn sàng công khai.
