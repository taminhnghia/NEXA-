# PRODUCT IMAGE AUDIT — NEXA LIFE (V3.3)

**Ngày kiểm toán:** 2026-12-30  
**Nguyên tắc:** **Product Always Visual** nhưng **KHÔNG dùng ảnh giả / ảnh AI bịa bao bì** cho sản phẩm nguồn thật.

| Thương hiệu | Tổng sản phẩm | Ảnh gốc đã xác minh | Chờ ảnh bao bì chính thức | Cơ chế hiển thị hiện tại |
|---|---:|---:|---:|---|
| **ROAR Coffee** | 45 | 31/31 asset gốc (đủ cho 45 sp) | 0 | Ảnh thật từ `raw.githubusercontent.com/taminhnghia/ROAR-Coffee-V3` |
| **PURE Oils** | 27 | 0 | 27 | Biểu tượng danh mục theo màu thương hiệu + nhãn **"Chờ ảnh bao bì chính thức"** (PDF chỉ có slide marketing ghép, chưa có ảnh packshot tách nền 1:1) |
| **ONLIN** | 77 | 0 | 77 | Biểu tượng danh mục + nhãn **"Chờ ảnh bao bì chính thức"** (chờ trích ảnh nhúng từ `BBG_HP_ONLIN_05072025.xlsx`) |
| **KITTDY** | 2 | 0 | 2 | Biểu tượng danh mục + nhãn **"Chờ ảnh bao bì chính thức"** |
| **YURI** | 1 | 0 | 1 | Biểu tượng danh mục + nhãn **"Chờ ảnh bao bì chính thức"** |
| **DEMO Essentials** | 30 | Atlas minh họa | — | Ảnh minh họa editorial nội bộ (`/images/essentials-atlas.webp`) gắn nhãn **"Minh họa"** |

## Rà soát hiển thị Always Visual
- `ProductThumbnail.tsx` dùng chung cho Cart, Checkout, Order Detail, Smart Basket, và Assistant.
- `ProductVisual.tsx` đảm bảo mọi thương hiệu thật thiếu ảnh **không bao giờ** rơi về ảnh atlas tạp hóa mẫu.
