# BRAND HIERARCHY AUDIT — NEXA LIFE V3.1–V3.3

- **Cập nhật**: 2026-12-30
- **Trạng thái**: `VERIFIED_CODEBASE`

## 4 Thương hiệu cấp cao chính thức (Owner confirmed)
1. **ROAR Coffee** (`br-roar`) — 45 sản phẩm / 70 SKU (snapshot `ROAR-Coffee-V3 @ d126c42fd20b9b33af613d1ee63a147efcde20e1`)
2. **ONLIN** (`br-onlin`) — 80 dòng PDF tham chiếu (`019/BBG-HP-ONLIN/2025`), bao gồm 3 dòng sản phẩm lồng bên trong:
   - `pl-onlin`: **ONLIN** (77 dòng)
   - `pl-kittdy`: **KITTDY** (2 dòng — `ONL-76`, `ONL-77`)
   - `pl-yuri`: **YURI** (1 dòng — `ONL-80`)
3. **PURE Oils** (`br-pure`) — 27 sản phẩm / 46 biến thể (gồm 2 SP `COMING_SOON` / 3 SKU)
4. **Dalat Natural Food — Đà Lạt Tự Nhiên** (`br-dnf`) — 16 sản phẩm nội địa / 32 biến thể (`dalatnaturalfood.vn`)

## Kiểm chứng cấu trúc
- Đã **gỡ bỏ hoàn toàn** thương hiệu/gian hàng độc lập `br-kittdy` và `br-yuri` khỏi `SEED_BRANDS`.
- Đường dẫn `/shop/kittdy`, `/shop/yuri`, `/brands/br-kittdy`, `/brands/br-yuri` được định tuyến thẳng vào gian hàng `ONLIN` với bộ lọc dòng sản phẩm tương ứng (`initialProductLine`).
- Toàn bộ 80 sản phẩm ONLIN giữ `brandId: 'br-onlin'`, bảo toàn mã `REF-ONL-*`, `variantId` và `Product ID` gốc.
