# NEXA — Báo cáo Bảo mật (Security Posture)

## 1. Xác thực & Phân quyền
- **Băm mật khẩu:** Dùng `crypto.scryptSync` với salt ngẫu nhiên và đối chiếu bằng `crypto.timingSafeEqual` để tránh timing attack.
- **Lưu trữ phiên phía client:** `Bearer` token **chỉ nằm trong bộ nhớ React (`NexaProvider`)**, tuyệt đối không lưu trong `localStorage` hay `sessionStorage`.
- **Chống leo thang đặc quyền:** Tài khoản tự đăng ký luôn nhận quyền `customer` và không được phép giả mạo email Owner (`taminhnghia.com@gmail.com`). Quyền Owner thật bắt buộc đối chiếu User ID từ dịch vụ Auth phía server khi go-live (`PENDING_SERVER_AUTH_VERIFICATION`).
- **Kiểm soát RBAC phía server:** Các route quản trị, quỹ cộng đồng, Token Lab, xuất CSV, reset demo và cửa hàng nháp (trả `403`) đều kiểm tra quyền ở server.

## 2. An toàn Dữ liệu & Nghiệp vụ
- **Xác thực đầu vào:** Toàn bộ payload ghi dữ liệu đi qua Zod schema phía server.
- **Cờ tính năng fail-closed:** 32 cờ thương mại/tài chính/token/indexing đều mặc định `false`. Endpoint `/api/admin/flags` chặn mở các cờ khóa cứng trong môi trường demo.
- **Thanh toán mô phỏng an toàn:** Có khóa idempotency, kiểm tra chống phát lại (replay guard), giữ và hoàn trả tồn kho chính xác.
- **Chống gian lận giới thiệu:** Ngăn chặn tự giới thiệu (self-referral) và vòng lặp (cycle) trong đồ thị F1/F2.
- **Maker/Checker cho Quỹ Cộng Đồng:** Người tạo đề xuất không được tự phê duyệt giải ngân.
- **Bất biến Token Lab:** Không vượt trần `100.000.000`, không âm, hỗ trợ idempotency.

## 3. Header, Lập chỉ mục & Bí mật
- Gắn header `X-Robots-Tag: noindex, nofollow` trên phản hồi API và thẻ meta `noindex, nofollow` trong `index.html`.
- Không hardcode API key, mật khẩu quản trị thật hoặc private secret trong mã nguồn.
- Service Worker loại trừ toàn bộ tuyến `/api/*` để tránh lưu nhầm dữ liệu nhạy cảm.
- Chức năng reset demo yêu cầu cả quyền quản trị và chuỗi xác nhận rõ ràng (`confirm: "RESET_DEMO"`).

## 4. Hạng mục bắt buộc trước Go-Live
- Thay in-memory store bằng Supabase PostgreSQL kèm Row Level Security (RLS).
- Triển khai rate limiting, logging tập trung và xác thực webhook PayOS bằng chữ ký HMAC.
- Xác minh quyền Owner thật trên Supabase Auth và Vercel trước khi mở bất kỳ cờ thương mại nào.
- Thực hiện kiểm thử xâm nhập (pentest) độc lập trước khi nhận tiền thật.
- **Loại bỏ tệp đính kèm tạm trước khi deploy Vercel:** Các tệp prompt/PDF trong `/public/assets/aistudio/` do giao diện upload tạo ra phải được xóa hoặc loại trừ khỏi bản build production.
- **Khóa đơn hàng đa thương hiệu:** Toàn bộ SKU nguồn thật chưa xác minh tồn kho/giá vốn (ROAR, PURE `COMING_SOON`, ONLIN/KITTDY/YURI `REF-ONL-*`) bị chặn tại `quoteCart` và `POST /api/orders` (`409 UNVERIFIED_STOCK`). Trường `costVnd` bị loại khỏi API công khai.
