# GROCERY NETWORK PILOT PLAN — 100 STORES (V3.5)

**Trạng thái:** `PLAN_READY_PENDING_OWNER_APPROVAL` (Chưa tuyển dụng cửa hàng thật khi Owner chưa duyệt)

## 1. Mục tiêu thí điểm
Kiểm chứng trọn vẹn hành trình khép kín với **100 cửa hàng tạp hóa hiện hữu** trước khi mở rộng toàn quốc:
> Đăng ký (3–5 phút trên điện thoại) → Chọn hàng từ Shared Hub / thêm hàng riêng → Xuất bản gian hàng (`/s/:slug`) → Chia sẻ link/QR → Nhận đơn thử nghiệm → Tạo/đối soát đơn nhập PO → Xem báo cáo & kiểm soát lợi nhuận.

## 2. Phân bổ nhóm thí điểm đề xuất (Chờ Owner phê duyệt)
- 40 tạp hóa dân sinh / khu dân cư.
- 25 tạp hóa chung cư / văn phòng.
- 20 cửa hàng đồ uống / ăn nhẹ / quà tặng.
- 15 hộ kinh doanh / điểm cộng đồng địa phương.

## 3. Tiêu chí nghiệm thu Pilot trước khi mở rộng
- Tỷ lệ tự hoàn tất đăng ký gian hàng < 5 phút (không cần cài app trước).
- Không có lỗi truy cập chéo dữ liệu giữa hai gian hàng (0 cross-tenant leak).
- Không lộ giá vốn nội bộ (`costVnd`) hoặc email Owner.
- Tất cả đơn PO được tách biệt khỏi đơn bán lẻ và đối soát đúng rổ `STORE_OWNED`.
- Thu thập phản hồi thật về: nhu cầu giao hàng nội khu, bảng giá sỉ NCC, SLA đổi trả và kênh thanh toán.

## 4. Điều kiện tiên quyết để bắt đầu Pilot thật
1. Kết nối Supabase PostgreSQL bền vững (xác minh đọc/ghi thật + RLS).
2. Xác thực Google OAuth / SĐT OTP / Zalo OAuth v4 thật (không giả lập).
3. Owner duyệt bảng giá sỉ, MOQ, chính sách vận chuyển & đổi trả từ 4 thương hiệu nguồn.
4. Gỡ thư mục tệp tải lên tạm `/public/assets/aistudio/` trước khi deploy production.
