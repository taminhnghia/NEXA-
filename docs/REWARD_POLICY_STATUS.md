# NEXA — Trạng thái Chính sách Thưởng & Kinh tế số

## Nguyên tắc bắt buộc
- **Không tự động kích hoạt chính sách thương mại.** Mọi cơ chế chiết khấu, hoa hồng F1/F2, Coin, Token hay NEXO đều ở trạng thái **`LOCKED` / `DRAFT`**.
- **Chỉ ghi sổ dạng append-only.** Các bút toán mẫu trong `rewardLedger` chỉ để minh họa giao diện kiểm toán dòng tiền thưởng.

## Bảng trạng thái dự thảo

| Chính sách | Trạng thái | Ghi chú |
| --- | --- | --- |
| Tỷ lệ F1/F2 (bản lịch sử tham khảo 6% / 2%) | `DRAFT — NOT ACTIVE` | Chỉ giữ để tham khảo đối chiếu, cần phê duyệt pháp lý & tài chính trước khi bật |
| Chính sách tích lũy dài hạn (35% / 24 tháng) | `DRAFT — NOT ACTIVE` | Chưa kích hoạt trên hệ thống; không cam kết lợi nhuận |
| Opt-in mạng lưới F1/F2 | `LOCKED` | Backend có sẵn kiểm tra chống tự giới thiệu (self-referral) và vòng lặp (cycle) |
| Combo khuyến mãi 1K / 9K / 19K | `INACTIVE DRAFT` | Không cho phép mua tự động khi chưa có phê duyệt ngân sách |
| NEXA Coin | `LOCKED` | Chưa phát hành, chưa cho phép nạp/rút/quy đổi |
| Token Lab (trần cứng 100.000.000) | `SIMULATION ONLY` | Khởi đầu `0` đã phát hành; chặn tuyệt đối phát hành vượt trần hoặc số âm |
| NEXO / Tích hợp Blockchain | `NOT_CONFIGURED` | Không kết nối ví, smart contract hay mạng thật nào |

## Điều kiện trước khi mở cờ thưởng thật
1. Xác nhận pháp lý về mô hình thương mại điện tử và giới thiệu khách hàng tại Việt Nam.
2. Ban hành văn bản chính sách chính thức do TIM / Owner đã xác thực (`taminhnghia.com@gmail.com`) ký duyệt.
3. Triển khai database bền vững (Supabase) với kiểm toán bất biến và sao lưu tự động.
