# NEXA STRATEGIC ARCHITECTURE — V3.5
## Vietnam One Million Grocery Network

**Trạng thái:** `CODE_COMPLETE_IN_PREVIEW_DEMO` · **Thương mại thật:** `OFF`

## 1. Định vị chiến lược của Owner
- Kết nối và số hóa mạng lưới gần **1 triệu cửa hàng tạp hóa hiện hữu tại Việt Nam**, **không** xây dựng chuỗi vật lý cạnh tranh với tạp hóa truyền thống.
- Chủ cửa hàng giữ **quyền tự chủ**: giữ nguyên tên, biển hiệu, logo, địa chỉ, SĐT/Zalo và nguồn hàng hiện hữu.
- **Tạp hóa 0đ** miễn phí khởi tạo gian hàng số; **không** mặc định miễn phí hàng hóa, vận chuyển hoặc dịch vụ thực hiện đơn.
- **Gian hàng chính NEXA** là kênh thương mại trực tiếp & gian hàng tham chiếu, **không** triệt tiêu lợi ích của đối tác.

## 2. Kiến trúc lõi (Single Codebase · Multi-Tenant · Shared Hub)
- **Không** tạo repository, database hoặc Vercel project riêng cho từng cửa hàng.
- **Shared Product Hub**: 198 sản phẩm / 288 SKU (4 thương hiệu thật + 30 SP DEMO):
  - `ROAR Coffee` (`br-roar`): 45 SP / 70 SKU (31/31 ảnh nguồn).
  - `ONLIN` (`br-onlin`): 80 SP / 80 SKU lồng 3 dòng (`pl-onlin`: 77, `pl-kittdy`: 2, `pl-yuri`: 1).
  - `PURE Oils` (`br-pure`): 27 SP / 46 SKU (2 `COMING_SOON` / 3 SKU, chờ packshots).
  - `Dalat Natural Food` (`br-dnf`): 16 SP / 32 SKU (16/16 ảnh local `/images/dnf/`).
  - `DEMO` seed: 30 SP / 60 SKU.
- **Store-Product Mapping**: `StoreProduct` / `StoreProductVariant` liên kết theo `(storeId, productId)` idempotent — cập nhật tên/ảnh tại Hub được kế thừa trực tiếp mà không mất `visible`, `sortOrder`, `isFeatured`, hoặc sản phẩm riêng (`StoreCustomProduct` cô lập tuyệt đối theo `storeId`).
- **Tách bạch nghiệp vụ**:
  - Đơn bán lẻ (`orders`) ≠ Đơn nhập sỉ (`purchaseOrders`, `sentToRealSupplier: false`).
  - Ba rổ tồn kho tách riêng: `STORE_OWNED` · `NEXA_HUB_REF` · `SUPPLIER_REF`.
- **Pagination & Local Commerce**: `/api/shops` hỗ trợ lọc `city`, `district`, `q`, `hasProductId` và phân trang `page`/`limit` (mặc định 50, tối đa 100); `/api/hub/products` hỗ trợ `page`/`limit`. Không tích hợp bản đồ trả phí khi chưa được duyệt.

## 3. Fair Platform Governance & Khóa an toàn
- `autoChangeStorePrice: false` · `autoRedirectStoreCustomersToMain: false` · `exposePrivateStoreData: false`
- `autoActivateFees: false` · `requireExclusivity: false` · `multiLevelCommissionEnabled: false`
- Toàn bộ cờ thương mại, thanh toán, gửi tin ngoài, AI trả phí, F1/F2, Coin, Token, NEXO, quỹ cộng đồng và SEO indexing giữ `false`.
