# NEXA V2.1 — Consumer Super App Design Refresh

- Kế thừa toàn bộ thiết kế và tài sản từ PR #1 (`https://github.com/taminhnghia/NEXA-/pull/1`, nhánh `review/nexa-consumer-app-design`, commit `dae21b6d47a53007f9e4e3d45acf58fd74a55aba`).
- Sử dụng đúng bộ logo master trong `/public/brand/` (`nexa-lockup.webp`, `nexa-x.webp`, `nexa-icon-192.png`, `nexa-icon-512.png`), đã xóa placeholder `/public/icon.svg`.
- Nâng cấp Trang chủ, Chợ thiết yếu, Giỏ hàng, AppShell lên chuẩn Super App mobile-first:
  - Ảnh biên tập sản phẩm (`/images/hero-essentials.webp`, `/images/essentials-atlas.webp`).
  - Tìm kiếm bằng giọng nói/văn bản ngay đầu trang.
  - 8 lối tắt cảm ứng (`Siêu thị`, `Giỏ thông minh`, `NEXA Shop`, `Gần tôi`, `Đồ ăn`, `Làm đẹp`, `Sửa chữa`, `Gas`).
  - Lưới sản phẩm 2 cột trên mobile, 3 cột tablet, 4 cột desktop kèm nút thêm 1 chạm phản hồi tức thì (`✓` xanh lá).
  - Thanh điều hướng mobile cố định 4 tab: `Trang chủ · Xung quanh · Giỏ hàng · Cá nhân`.
  - Hiệu ứng chuyển trang mượt (`nexa-page-enter`), phản hồi chạm nhẹ (`active:scale`) tuân thủ `prefers-reduced-motion`.
  - Giỏ hàng bổ sung thumbnail, nút tăng/giảm chuẩn 40px+, xử lý lỗi báo giá và nút thử lại.
- Bảo mật API (`server/app.ts`, `api/[...path].ts`):
  - Giới hạn đăng nhập demo chỉ còn `customer`/`creator` (`PUBLIC_DEMO_IDS`). Tuyệt đối không cho giả mạo Owner (`taminhnghia.com@gmail.com`) hoặc Admin qua tài khoản demo.
  - Khóa `register`/`login` thật trên môi trường `VERCEL=1` cho tới khi có Supabase Auth bền vững.
  - `POST /api/demo/reset` bắt buộc quyền `superadmin`/`admin`.
  - Toàn bộ cờ thương mại, thanh toán thật, token (trần nghiên cứu 100 triệu), và indexing giữ `false`.
