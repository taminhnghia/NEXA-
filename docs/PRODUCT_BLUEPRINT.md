# NEXA — Product Blueprint (V1.0)

**Khẩu hiệu chính thức:** `NEXA — THINK FORWARD`  
**Chế độ hiện tại:** `PREVIEW_DEMO` (CODE FIRST → SERVICES LAST → ONE-TIME SETUP → GO LIVE)

## 1. Tầm nhìn & Cấu trúc Hệ sinh thái
NEXA LIFE được thiết kế như một Hệ điều hành Tiêu dùng **S2B2C**, kết nối trực tiếp:
- **S (Supply):** Nhà cung cấp, kho bãi, quản lý nhập/xuất/chuyển/hư hỏng và chứng từ xuất xứ.
- **B (Business / Partner / NEXA Shop):** Đối tác điểm bán QR, cộng tác viên kinh doanh và nhà cung cấp dịch vụ địa phương.
- **C (Consumer):** Người tiêu dùng cuối mua sắm nhu yếu phẩm, dùng Giỏ Hàng Thông Minh, tìm dịch vụ xung quanh và tham gia cộng đồng.

## 2. Phân kỳ & Trạng thái Module

| Giai đoạn | Module / Route | Trạng thái | Ghi chú |
| --- | --- | --- | --- |
| Phase 1 (Demo) | Trang chủ `/`, Chợ `/market`, Chi tiết SP `/products/:id` | `WORKING (DEMO)` | Dữ liệu tổng hợp (32 SP × 2 SKU = 64 SKU) |
| Phase 1 (Demo) | Giỏ hàng thông minh `/smart-basket` | `WORKING (DEMO)` | So sánh đơn giá, tối ưu theo ngân sách, combo |
| Phase 1 (Demo) | Giỏ hàng `/cart`, Thanh toán mô phỏng `/checkout`, Đơn hàng `/orders`, `/orders/:id` | `DEMO_ONLY` | Không thu tiền thật; có bộ mô phỏng PayOS an toàn (idempotency/replay guard) |
| Phase 1 (Demo) | Trợ lý giọng nói `/assistant` | `WORKING (DEMO)` | Bộ xử lý ý định xác định (deterministic) VI/EN + Web Speech API |
| Phase 1 (Demo) | Tài khoản & NEXA Life ID `/account`, Hướng dẫn `/onboarding`, Hỗ trợ `/help` | `WORKING (DEMO)` | Đăng nhập demo với `Bearer` token trong bộ nhớ |
| Phase 1 (Demo) | Cửa hàng NEXA Shop `/shops/:slug`, Đối tác `/partners`, Đăng ký `/partners/apply` | `WORKING (DEMO)` | Shop nháp bị khóa `403` với người không có quyền |
| Phase 1 (Demo) | Chuỗi cung ứng & Kho `/supply` | `DEMO_ONLY` | Nhà cung cấp, kho, biến động tồn kho mẫu |
| Phase 1 (Demo) | Cộng đồng & Quỹ Impact `/community`, Học viện `/academy` | `WORKING (DEMO)` | Quy trình Maker/Checker cho giải ngân quỹ |
| Phase 2 (Preview) | Xung quanh tôi `/around-me`, Dịch vụ `/services/:slug` | `DEMO_ONLY` | Bản đồ SVG nội bộ + khoảng cách Haversine (chưa dùng Maps API trả phí) |
| Phase 2 (Locked) | Phần thưởng & F1/F2 `/rewards` | `LOCKED` | Mặc định tắt cờ thương mại; chỉ xem cấu trúc & mô phỏng opt-in |
| Phase 3 (Locked) | Kinh tế số & Token Lab `/roadmap/digital-economy`, tab Token Lab trong `/admin` | `LOCKED` | Trần cứng 100.000.000; khởi đầu 0 đã phát hành; không kết nối blockchain thật |
| Admin OS | `/admin`, Growth Center, Quỹ Cộng Đồng, Setup Matrix, Audit & Flags | `WORKING (DEMO)` | 32 feature flags mặc định `false`, fail-closed phía server |

## 3. Vai trò người dùng
- `customer`: Khách hàng mua sắm, tạo giỏ, xem đơn của mình, đăng ký đối tác.
- `partner`: Đối tác/điểm bán QR, xem cửa hàng mình sở hữu và đơn liên quan.
- `staff`: Nhân viên vận hành xem kho, ticket, đề xuất quỹ.
- `admin`: Quản trị viên (kiểm soát Maker/Checker quỹ, duyệt đối tác, cấu hình an toàn).
- `owner` (`taminhnghia.com@gmail.com`): Chưa kích hoạt xác thực Auth thật (`PENDING_SERVER_AUTH_VERIFICATION`); khi lên production phải xác minh bằng User ID phía server.

## 4. Ràng buộc phát hành
Tất cả tính năng thương mại, thanh toán thật, F2, Coin, Token, NEXO, AI trả phí và lập chỉ mục tìm kiếm đều giữ mặc định `false` cho đến khi hoàn tất bàn giao hạ tầng thật và phê duyệt pháp lý/nghiệp vụ từ TIM.
