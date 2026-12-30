# PRODUCT CATALOG AUDIT — NEXA LIFE (V3.3)

**Ngày kiểm toán:** 2026-12-30  
**Tổng hợp thực tế (`SEED_PRODUCTS`):** **182 sản phẩm / 256 SKU** (0 trùng lặp Product ID / SKU ID / SKU code)

## 1. Đối soát theo thương hiệu

| Thương hiệu | Nguồn | Sản phẩm | SKU | Trạng thái | Ghi chú chính |
|---|---|---:|---:|---|---|
| **ROAR Coffee** (`br-roar`) | GitHub `ROAR-Coffee-V3 @ d126c42f` | 45 | 70 | `REAL_PENDING_REVIEW` | 12 rang xay · 5 hòa tan · 3 phin giấy · 19 hạt · 6 tiêu. Đã loại 51 sp & 11 biến thể ngoài phạm vi (`green_bean`, `roasted_beans`, `gift_voucher`, `-WB`, 5 sp tạm giữ). |
| **PURE Oils** (`br-pure`) | PDF `Profile PURE VN - V1 - 0512` (tr.21–43) | 27 | 46 | `REAL_PENDING_REVIEW` + `COMING_SOON` | 7 tinh dầu (14) · 9 Herbal (gồm 2 sp / 3 biến thể `COMING_SOON` tr.39) · 5 Fresh · 3 B2B 1L · 3 Set quà (1 `Travel Kit Baby` duy nhất). Mã tạm `PURE-INT-*`, 0 barcode giả. |
| **ONLIN** (`br-onlin`) | PDF `019/BBG-HP-ONLIN/2025` (25/06/2025) | 77 | 77 | `PDF_REF_PENDING_EXCEL_05072025` | Dùng mã tham chiếu `REF-ONL-*`. Giữ nguyên đơn vị `g` / `ml` gốc (`750g` ≠ `750ml`). |
| **KITTDY** (`br-kittdy`) | PDF `019/BBG-HP-ONLIN/2025` (25/06/2025) | 2 | 2 | `PDF_REF_PENDING_EXCEL_05072025` | Xịt muỗi 600ml (Không mùi & Hương Chanh). |
| **YURI** (`br-yuri`) | PDF `019/BBG-HP-ONLIN/2025` (25/06/2025) | 1 | 1 | `PDF_REF_PENDING_EXCEL_05072025` | Xịt côn trùng Cam Chanh 600ml. |
| **NEXA DEMO Essentials** | Seed nội bộ | 30 | 60 | `DEMO` | Chỉ dùng thử giỏ hàng/báo giá/thanh toán mô phỏng trong `PREVIEW_DEMO`. |
| **Tổng cộng** | | **182** | **256** | **READ-ONLY / OFF** | Đặt hàng thật khóa toàn bộ sản phẩm nguồn thật (`orderable: false`, `costVnd: 0`). |

## 2. Chênh lệch & Tuân thủ đã ghi nhận
1. **ONLIN / KITTDY / YURI (Blocker):** Chưa có file Excel gốc **`BBG_HP_ONLIN_05072025.xlsx`**. Theo nguyên tắc quản trị, không dùng mã PDF để ghi đè SKU Excel cuối cùng.
2. **PURE `Nước tắm thảo dược Con Yêu`:** tr.29 ghi "7 loại", tr.38 ghi "8 loại" — đã gắn `sourceDiscrepancyNote`.
3. **PURE `Body Mist`:** bảng giá ghi "100ml", ảnh nhãn chai/hộp ghi "105 mL" — đã gắn `sourceDiscrepancyNote`.
4. **PURE Pháp lý tr.18:** FDA MoCRA là **đăng ký cơ sở (`Registration`, FEI `3049786815`)**, KHÔNG phải "FDA Approved" điều trị. Đã loại bỏ tuyên bố y tế / an toàn tuyệt đối cho trẻ nhỏ.
5. **Bảo mật dữ liệu:** `costVnd` bị loại khỏi toàn bộ API công khai; `taminhnghia.com@gmail.com` không xuất hiện ở frontend/API công khai.
