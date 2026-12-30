# NEXA — Hướng dẫn Thương hiệu (Brand Guide)

## 1. Tên & Khẩu hiệu
- **Tên thương hiệu:** `NEXA` (`NEXA LIFE`)
- **Khẩu hiệu chính thức:** `NEXA — THINK FORWARD` *(viết hoa, dấu gạch ngang dài, không có dấu chấm cuối)*

## 2. Bảng màu Chính thức
| Vai trò | Mã màu | Sử dụng |
| --- | --- | --- |
| Primary Blue | `#174A91` | Hành động chính, tiêu đề thương hiệu, nhận diện lõi |
| Accent Red | `#ED2532` | Điểm nhấn hướng chuyển động, cảnh báo/hành động quan trọng |
| Growth Green | `#168744` | Trạng thái tích cực, tồn kho sẵn sàng, xác nhận an toàn |
| Gold | `#D6A532` | Điểm nhấn cao cấp có tiết chế |
| Deep Navy | `#0A1D4F` | Văn bản nhấn, footer, nền tương phản cao |
| Canvas White | `#FFFFFF` | Nền chính, sạch sẽ, dễ quét thông tin |

## 3. Logo (`src/components/NexaLogo.tsx` & `/public/icon.svg`)
- Hỗ trợ 4 biến thể: `primary`, `corporate`, `digital`, `monochrome`.
- **Quy tắc cứng:** Không sử dụng gradient màu trên biểu trưng chữ X.
- **Lưu ý bàn giao:** Biểu trưng SVG hiện tại là **bản vector giữ chỗ (placeholder)**, cần thay bằng file vector gốc do TIM cung cấp trước khi phát hành chính thức.

## 4. Kiểu chữ & Hiển thị Số
- **Chữ giao diện:** `Plus Jakarta Sans` (ưu tiên hiển thị tốt tiếng Việt).
- **Số liệu/mã/giá:** `IBM Plex Mono` và bật `tabular-nums` cho giá tiền VND, số lượng tồn kho và chỉ số KPI.

## 5. Kỷ luật Giao diện
- Thanh điều hướng tối giản, thông thoáng; trên di động dùng thanh đáy 4 tab (`Trang chủ` · `Xung quanh` · `Giỏ hàng` · `Cá nhân`) với vùng chạm tối thiểu `44px`.
- Metadata dùng dạng văn bản phẳng phân tách bằng dấu `·`, hạn chế tối đa hộp/pill trang trí.
- Không dùng hiệu ứng chấm nhấp nháy trang trí.
- Tôn trọng thiết lập giảm chuyển động (`prefers-reduced-motion`).
