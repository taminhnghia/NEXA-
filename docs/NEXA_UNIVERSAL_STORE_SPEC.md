# NEXA UNIVERSAL STORE SPEC (V3.7)

> **Trạng thái**: `PREVIEW_DEMO` / `MEMORY_PREVIEW_ONLY` · Phiên bản `3.7.0-universal-legacy-store`  
> **Tầm nhìn**: **EVERYONE IS A STORE** — Mọi cá nhân đủ điều kiện đều có thể sở hữu gian hàng trực tuyến 0đ, không yêu cầu mặt bằng vật lý.

## 1. Kiến trúc gian hàng thống nhất (Single DB / Multi-Tenant)

| `UniversalStoreType` | Đối tượng | Yêu cầu mặt bằng vật lý | Tái sử dụng hệ thống |
| --- | --- | --- | --- |
| `PHYSICAL_STORE` | Tạp hóa truyền thống, đại lý hiện hữu | Có (`district`, `city`) | Shared Product Hub, PO, Tồn kho `STORE_OWNED`, Margin |
| `PERSONAL_STORE` | Nhân viên văn phòng, nội trợ, sinh viên, người nghỉ hưu, CTV | Không (`Online / Toàn quốc`) | Shared Product Hub, Affiliate F1 trực tiếp |
| `CREATOR_STORE` | KOL, KOC, nhà sáng tạo nội dung | Không (`Online / Toàn quốc`) | Shared Product Hub, `CreatorCollection[]`, disclosure |
| `BUSINESS_STORE` | Hộ kinh doanh, doanh nghiệp | Tùy chọn | Shared Product Hub, PO, đa thành viên gian hàng |

## 2. Quy tắc bảo toàn dữ liệu & chống nhân bản
- Tất cả 4 loại gian hàng dùng chung **1 Shared Product Hub** (198 sản phẩm / 288 SKU gốc).
- Không nhân bản master SKU, không tạo app/repo/module mới.
- Cô lập dữ liệu chặt theo `storeId` qua `store.isStoreOwnerOrMember(shop, user)`.
- Khởi tạo gian hàng mới luôn ở trạng thái `PENDING_REVIEW` (không tự động duyệt).

## 3. Cổng an toàn đang khóa (`false` / `DRAFT_DISABLED`)
- Thương mại thật, thanh toán thật, gửi PO thật (`sentToRealSupplier: false`).
- `F2`/đa cấp, `NEXA Coin`, `Token`, `NEXO`, rút tiền mặt, chuyển giao thừa kế (`legacyTransferEnabled: false`).
