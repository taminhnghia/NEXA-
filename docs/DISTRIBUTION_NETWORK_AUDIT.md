# DISTRIBUTION NETWORK AUDIT — V3.4 / V3.5

- **Nguồn hàng hệ sinh thái hiện tại (4 thương hiệu cấp cao):**
  1. `sup-roar-official` — ROAR Coffee (45 SP / 70 SKU). Hồ sơ & bảng giá sỉ: chờ xác nhận chính thức.
  2. `sup-ag-invest` — Công ty CP Đầu tư AG / ONLIN (80 SP / 80 SKU, gồm dòng ONLIN 77, KITTDY 2, YURI 1). Đang dùng mã `REF-ONL-*` chờ Excel `BBG_HP_ONLIN_05072025.xlsx`.
  3. `sup-pure-global` — PURE Oils (27 SP / 46 SKU, 2 SP Coming Soon / 3 SKU). Chờ ảnh packshot & bảng giá sỉ.
  4. `sup-dnf` — Công ty CP Chế biến Thực phẩm Đà Lạt Tự Nhiên / Dalat Natural Food (16 SP / 32 SKU, 16/16 ảnh local). Giá tham khảo từ `dalatnaturalfood.vn`, chờ bảng giá NCC.
- **Trung thực dữ liệu Supplier Hub**:
  - `GET /api/suppliers` trả danh bạ công khai an toàn, không tự bịa số điện thoại/email liên hệ riêng, MOQ hoặc mức chiết khấu.
  - `GET /api/supply/catalog` luôn trả `wholesalePriceVnd: null` cho đến khi bảng giá sỉ chính thức được duyệt; ẩn `costVnd` trừ vai trò `superadmin`, `admin`, `finance`.
- **Ma trận trách nhiệm theo mô hình bán hàng**: cả 4 chế độ (`RESALE_STOCK`, `DROPSHIP_FULFILLMENT`, `COLLABORATOR_COMMISSION`, `CUSTOM_SELF_SOLD`) khóa ở `LOCKED_PENDING_OWNER_APPROVAL`.
