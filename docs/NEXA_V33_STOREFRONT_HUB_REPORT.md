# NEXA LIFE V3.1–V3.3 — STOREFRONT HUB & PIM RELEASE REPORT

- **Ngày cập nhật**: 2026-12-30
- **Chế độ an toàn**: `PREVIEW_DEMO` (Tất cả cổng thương mại, thanh toán, F1/F2, Coin, Token, NEXO, gửi tin ngoài, AI trả phí, chi quảng cáo, quỹ cộng đồng và SEO indexing đều **OFF / `false`**)

## Tổng hợp danh mục hợp nhất (`198 sản phẩm / 288 SKU`)
| Thương hiệu cấp cao | SP | SKU | Ảnh thật | Trạng thái |
|---|---:|---:|---:|---|
| ROAR Coffee | 45 | 70 | 31/31 | `REAL_PENDING_REVIEW` |
| ONLIN (gồm ONLIN 77 · KITTDY 2 · YURI 1) | 80 | 80 | 0 (chờ Excel/ảnh) | `PDF_REF_PENDING_EXCEL_05072025` |
| PURE Oils | 27 | 46 | 0 (chờ packshot) | `REAL_PENDING_REVIEW` (2 SP `COMING_SOON`) |
| Dalat Natural Food (`DNF`) | 16 | 32 | 16/16 (local) | `WEBSITE_REF_PENDING_SUPPLIER_MASTER` |
| NEXA DEMO Essentials | 30 | 60 | DEMO | `DEMO` |
| **Tổng** | **198** | **288** | — | **0 trùng ID/SKU** |

## Các hạng mục hoàn thiện
- **V3.1 Brand Hierarchy & PIM**:
  - Hợp nhấtschema `Product`, `ProductSKU`, `Brand` duy nhất (không tạo schema song song).
  - Nâng cấp PDP (`ProductDetailPage.tsx`): breadcrumb Thương hiệu → Dòng sản phẩm, bảng so sánh biến thể/đơn giá, lưu ý an toàn, FAQ, sản phẩm liên quan, cập nhật `document.title` & meta description (giữ `noindex`).
  - Nâng cấp trợ lý nội bộ (`queryAssistant`): tìm kiếm trên 198 sản phẩm, lọc ngân sách (`"dưới 60k"`), ghi chú trung thực `"Chờ xác nhận kho thật"`.
  - Thêm tab **Nội dung PIM (`/admin/content`)** với API RBAC (`/api/admin/content/products*`, Draft Helper miễn phí, xuất JSON sạch).
- **V3.2 Dalat Natural Food**:
  - Gian hàng `/shop/dalat-natural-food`, hồ sơ thương hiệu (2009, Lâm Đồng & Đắk Lắk), 4 combo đa thương hiệu ở trạng thái `DRAFT_INACTIVE` (tách biệt tuyệt đối thực phẩm và hóa mỹ phẩm).
- **V3.3 Zero-Cost Storefront & Ecosystem Product Hub**:
  - **10 mẫu gian hàng** (`src/shared/storefrontTemplates.ts`), đề xuất sản phẩm thật từ Product Hub (cơ cấu gợi ý 80/20 không bắt buộc, không tạo sản phẩm giả).
  - Quy trình **Tạp hóa 0đ 7 bước** trên `/partners` (tái sử dụng auth & routing `/s/:slug`, không tự publish).
  - Liên kết idempotent `StoreProduct` / `StoreProductVariant` kế thừa trực tiếp từ Hub (không nhân bản dữ liệu gốc), hỗ trợ sản phẩm riêng (`STORE_ONLY_PRIVATE`), đổi mẫu không ghi đè cấu hình/sản phẩm riêng, khóa toàn bộ chính sách giá nhập/giao vận/hoa hồng (`LOCKED_PENDING_APPROVAL`).

## Blockers thực tế cần xử lý ngoài mã nguồn
1. Thiếu file Excel gốc `BBG_HP_ONLIN_05072025.xlsx` cho ONLIN (80 dòng).
2. Thiếu ảnh tách nền chính thức cho PURE Oils (27 sp) và ONLIN (80 sp).
3. Chờ bảng giá NCC, thành phần/dinh dưỡng từng SKU, tồn kho thật và VAT cuối cùng cho Dalat Natural Food.
4. Cần gỡ `/public/assets/aistudio/` trước khi deploy production.
5. Workspace ở trạng thái `NO_GIT` — chưa thể push trực tiếp lên GitHub.
