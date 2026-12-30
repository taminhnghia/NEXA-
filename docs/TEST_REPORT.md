# NEXA — Báo cáo Kiểm thử (Test Report — V1.0)

**Ngày kiểm thử:** 30/12/2026  
**Chế độ chạy:** `PREVIEW_DEMO` (`readyForProduction: false`)

## 1. Kết quả Kiểm tra Tự động (ĐÃ XÁC MINH)

| Hạng mục | Lệnh / Công cụ | Kết quả | Chi tiết |
| --- | --- | --- | --- |
| Build production (Frontend + Server) | `compile_applet` (`vite build` + `esbuild server.ts`) | `PASS` | Biên dịch thành công cả SPA/PWA và `dist-server/server.mjs` |
| Typecheck / Lint | `lint_applet` (`tsc --noEmit`) | `PASS` | Không có lỗi TypeScript sau khi sửa `server.ts` và `src/lib/router.tsx` |
| Test bất biến nghiệp vụ | `npm run test` (`tsx scripts/run-tests.ts`) | `PASS (7/7)` | Xem chi tiết mục 2 |
| Kiểm tra sẵn sàng production | `npm run readiness` (`node scripts/readiness-check.mjs`) | `PASS (LOCKED)` | `mode: "PREVIEW_DEMO"`, `readyForProduction: false`, các cờ thương mại/thanh toán/indexing đều `false` |

## 2. Chi tiết 7 bài test nghiệp vụ đã PASS
1. Feature flags mặc định fail-closed `false` cho toàn bộ cờ thương mại, thanh toán thật, F2, Coin, Token, NEXO, quỹ cộng đồng và lập chỉ mục.
2. Báo giá giỏ hàng (`quoteCart`) tính toán số nguyên VND phía máy chủ (subtotal, voucher, phí ship, tổng tiền).
3. Chống gian lận giới thiệu (self-referral và vòng lặp F1/F2 bị chặn).
4. Token Lab tuân thủ trần cứng `100.000.000`, chống trùng lặp (idempotency) và không âm.
5. Số dư Quỹ Cộng Đồng không âm và tôn trọng khoản tạm giữ (`20.500.000` VND khả dụng DEMO).
6. Trợ lý xác định nội bộ (`DETERMINISTIC_LOCAL_ENGINE`) trả kết quả tiếng Việt hữu ích mà không gọi AI trả phí.
7. Readiness luôn giữ `readyForProduction: false` trong môi trường `PREVIEW_DEMO`.

## 3. Khắc phục phát hiện trong lượt kiểm tra này
- Đổi wildcard route của Express từ cú pháp Express 5 (`{*splat}`) sang cú pháp Express 4 (`*`) trong `server.ts`.
- Bổ sung kiểm tra quyền `requireRole(req, res, ['superadmin', 'admin'])` cho `POST /api/demo/reset`.
- Chuyển nút tải CSV trong `src/pages/AdminPage.tsx` từ thẻ `<a>` sang `fetch` kèm header `Authorization: Bearer <token>`.
- Xóa khóa `productId` bị trùng khi spread SKU trong `/api/supply/overview`.
- Bổ sung prop `style` tùy chọn cho `Link` (`src/lib/router.tsx`) để định vị ghim bản đồ SVG trong `AroundMePage`.

## 4. Hạng mục CHƯA kiểm thử (cần thực hiện trước Go-Live)
- Kiểm thử E2E trên trình duyệt thật (Web Speech API, Geolocation, cài đặt PWA offline, thanh toán mô phỏng & hủy đơn).
- Kiểm thử tích hợp với Supabase PostgreSQL, RLS và webhook PayOS thật (`NOT_CONFIGURED`).
- Kiểm thử tải với quy mô dữ liệu lớn hơn dữ liệu seed hiện tại (32 SP / 64 SKU, 8 nhà cung cấp dịch vụ, 3 đơn mẫu).
- Kiểm thử xâm nhập (pentest) và xác minh quyền Owner thật (`taminhnghia.com@gmail.com`) qua Auth phía server.
