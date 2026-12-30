# NEXA V2.1 — Báo cáo Kiểm thử (Test Report)

**Ngày kiểm thử:** 30/12/2026  
**Nhánh / Commit kế thừa từ GitHub:** `review/nexa-consumer-app-design` (`dae21b6d47a53007f9e4e3d45acf58fd74a55aba`) — PR #1 (`https://github.com/taminhnghia/NEXA-/pull/1`)  
**Link Vercel Preview PR #1:** `https://nexalife-git-review-nexa-consumer-114372-tims-projects-e911dbce.vercel.app` *(đang được bảo vệ bởi Vercel Authentication / SSO — HTTP 302)*  
**Link Production hiện tại:** `https://nexalife-nine.vercel.app` (`/api/health` hiện trả `NOT_FOUND` vì PR #1 chưa merge `main`)  
**Chế độ chạy:** `PREVIEW_DEMO` (`readyForProduction: false`)

## 1. Kết quả Build, Typecheck & Tự động (ĐÃ XÁC MINH)
| Hạng mục | Kết quả | Chi tiết |
| --- | --- | --- |
| Build Frontend + PWA + Server (`compile_applet`) | `PASS` | Biên dịch thành công `dist/` và `dist-server/server.mjs` |
| Typecheck (`lint_applet` / `tsc --noEmit`) | `PASS` | 0 lỗi TypeScript |
| Bundle adapter Vercel (`esbuild api/[...path].ts`) | `PASS` | Xuất bundle thành công (`VERCEL_API_BUNDLE_OK`) |
| Test bất biến nghiệp vụ (`npm run test`) | `PASS (7/7)` | Fail-closed flags, quote VND nguyên, chống tự giới thiệu/vòng lặp F1-F2, Token Lab trần 100M/idempotency/không âm, Quỹ Cộng Đồng không âm, Assistant xác định, Readiness `false` |
| Kiểm tra sẵn sàng (`npm run readiness`) | `PASS (LOCKED)` | `mode: "PREVIEW_DEMO"`, `readyForProduction: false`, Supabase/PayOS/Commercial/Indexing đều `false` |

## 2. Kết quả Smoke Test Runtime (`http://localhost:3000`)
- `GET /api/health` → `200 OK` (`PREVIEW_DEMO`).
- `GET /api/bootstrap` → `32` sản phẩm; `demoPersonas` chỉ trả `usr-customer-a` (`customer`) và `usr-customer-b` (`customer`, `creator`); `commercialActivated`, `tokenEnabled`, `indexingEnabled` đều `false`.
- `POST /api/auth/demo-login` với `usr-owner-preview` → **`HTTP 404`** (đã chặn giả mạo Owner/Admin).
- `POST /api/auth/demo-login` với `usr-customer-a` → **`HTTP 200`**.
- `POST /api/demo/reset` không xác thực → **`HTTP 401`** (đã chặn).
- Tất cả 6 tài sản thương hiệu & hình ảnh (`/brand/nexa-lockup.webp`, `/brand/nexa-x.webp`, `/brand/nexa-icon-192.png`, `/brand/nexa-icon-512.png`, `/images/hero-essentials.webp`, `/images/essentials-atlas.webp`) → **`200 OK`**.
- Header `X-Robots-Tag: noindex, nofollow` → **Đã xác minh**.

## 3. Giới hạn trung thực trong môi trường sandbox hiện tại
- Workspace không phải Git repo (`.git` không tồn tại) và không có GitHub token để commit/push trực tiếp lên PR #1 — do đó **chưa tạo commit SHA mới trên GitHub**.
- Không có trình duyệt Chromium/Playwright trong sandbox nên **chưa chụp ảnh màn hình thực tế** ở 360px, 390px, tablet và desktop.
- Không truy cập được Vercel Preview của PR #1 qua API công khai vì đang bật Vercel Authentication (HTTP 302).
