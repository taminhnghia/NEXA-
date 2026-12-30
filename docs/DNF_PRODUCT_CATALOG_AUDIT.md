# DNF PRODUCT CATALOG & PRICING AUDIT — DALAT NATURAL FOOD

- **Nguồn dữ liệu**: `https://dalatnaturalfood.vn/` (đối chiếu trực tiếp `sitemap.xml`, JSON-LD và bảng giá biến thể HTML)
- **Đơn vị**: Công ty Cổ phần Chế biến Thực phẩm Đà Lạt Tự Nhiên (Đức Trọng, Lâm Đồng; thành lập 2009)
- **Mã thương hiệu nội bộ**: `DNF` (`br-dnf`)

## Phạm vi nhập dữ liệu
- **Tổng sản phẩm nhập**: **16 sản phẩm nội địa / 32 biến thể**
  - Sấy giòn & bánh quy: **9 SP / 21 biến thể**
  - Sấy dẻo: **6 SP / 10 biến thể**
  - Hộp quà tổng hợp (1.775g): **1 SP / 1 biến thể**
- **Ảnh chính thức tải về cục bộ (`/public/images/dnf/`)**: **16/16 ảnh sản phẩm + logo `logo-dnf.png`** (không hotlink ngoài, không ảnh AI).
- **Đã loại trừ (ngoài phạm vi bán lẻ nội địa)**:
  - 19 dòng cấp đông IQF xuất khẩu (`cap-dong`)
  - 3 dòng thức ăn thú cưng chưa có giá (`1201–1203`, `cho-thu-cung`)

## Giá & Ràng buộc an toàn
- Giá tham khảo lấy từ bảng giá HTML trên website nguồn (ví dụ: sấy giòn 100g = 49.000 ₫ / 500g = 199.000 ₫; sấy dẻo 100g = 69.000 ₫ / Hũ 150g = 99.000 ₫; hộp quà = 450.000 ₫).
- Trạng thái: `priceStatus: SUPPLIER_WEBSITE_REFERENCE_ONLY`, `orderable: false`, giá vốn nội bộ chưa xác minh (`costUnverified: true`).
- Các chứng nhận doanh nghiệp (`FSSC 22000`, `FDA Registration`, `HALAL`, `VietGAP`, `D&B D-U-N-S®`, `OCOP 3 sao`) **chỉ gắn ở cấp `Brand.companyCertifications`**, không tự gắn cho từng SKU khi chưa có hồ sơ công bố.
- Không tuyên bố là nhà phân phối độc quyền; không thêm chỉ số dinh dưỡng hoặc công dụng sức khỏe/ăn kiêng giả.

## Blockers trước khi mở bán
- Chờ bảng giá đại lý/NCC chính thức, hồ sơ công bố & nhãn dinh dưỡng từng SKU, tồn kho thật và VAT cuối cùng.
