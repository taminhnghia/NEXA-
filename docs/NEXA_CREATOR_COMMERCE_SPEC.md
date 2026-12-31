# NEXA CREATOR COMMERCE SPEC (V3.7)

> **Trạng thái**: `PREVIEW_DEMO` · Phiên bản `3.7.0-universal-legacy-store`

## 1. Trường hồ sơ Creator trên `NexaShop`
- `universalStoreType`: `'CREATOR_STORE' | 'PERSONAL_STORE' | 'PHYSICAL_STORE' | 'BUSINESS_STORE'`
- `bio`: giới thiệu ngắn (tối đa 300 ký tự).
- `socialLinks`: liên kết tham chiếu `facebook`, `tiktok`, `youtube`, `zalo`.
- `disclosureText`: nội dung minh bạch liên kết/tài trợ (bắt buộc hiển thị mặc định nếu creator để trống).
- `collections: CreatorCollection[]`: bộ sưu tập theo chủ đề.

## 2. Quy tắc trung thực & chống trùng lặp
- `CreatorCollection.productIds` chỉ tham chiếu ID sản phẩm gốc hợp lệ trong **Shared Product Hub** (loại bỏ ID không tồn tại, khử trùng lặp).
- Không tạo đánh giá giả, không hiển thị doanh số giả, không tự động gắn nhãn khuyến mãi/giảm giá giả.
- Giao diện quản lý trong tab **Creator / Bộ sưu tập** của `StorefrontManager.tsx` hiển thị `ProductVisual` thật cho toàn bộ sản phẩm đã chọn.
- API:
  - `GET /api/shops/:id/creator-collections` (công khai chỉ với gian hàng `APPROVED_DEMO`; chủ/thành viên xem được bản nháp).
  - `POST /api/shops/:id/creator-collections` (yêu cầu đăng nhập + kiểm tra `isStoreOwnerOrMember`, chặn `403` chéo gian hàng).
