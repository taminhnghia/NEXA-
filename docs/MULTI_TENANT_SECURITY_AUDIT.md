# MULTI-TENANT SECURITY AUDIT — V3.4 / V3.5

## Các lớp bảo vệ đã triển khai & kiểm chứng
1. **Cô lập quyền truy cập gian hàng (`storeId`)**:
   - Mọi endpoint quản trị (`/api/shops/:id/manage`, `/dashboard`, `/purchase-orders*`, `/inventory*`, `/margin-calc`, `/marketing-draft`, `/assistant/business`, `/products/*`, `/custom-products`, `/apply-template`) kiểm tra `requireAuth` + `store.isStoreOwnerOrMember(shop, user)`.
   - Người dùng khác gian hàng bị từ chối `403 FORBIDDEN` và ghi nhận sự kiện `CROSS_STORE_DENIED` vào audit log.
2. **Bảo vệ dữ liệu nhạy cảm**:
   - `costVnd` bị loại bỏ khỏi `/api/products`, `/api/bootstrap`, `/api/hub/products`, `/api/admin/content/*` và chỉ trả ở `/api/supply/catalog` hoặc `/api/orders` cho `superadmin | admin | finance`.
   - Email Owner được ẩn khỏi endpoint công khai (`/api/readiness`, `/api/version`, `/api/catalog/sync-status`, `/api/suppliers`).
3. **Cô lập dữ liệu nghiệp vụ**:
   - `StoreCustomProduct` giữ `scope: 'STORE_ONLY_PRIVATE'`, không tự đưa vào Shared Product Hub.
   - Đơn nhập PO (`PURCHASE_ORDER_WHOLESALE`) tách riêng khỏi đơn bán lẻ (`orders`); nhận hàng PO chỉ cộng vào rổ `STORE_OWNED` của đúng `storeId`.
4. **Rủi ro tồn đọng cần xử lý trước production**:
   - Triển khai Supabase Row-Level Security (RLS) tương ứng với quy tắc `store_id` hiện tại trên database thật.
   - Gỡ `/public/assets/aistudio/` trước khi deploy public.
