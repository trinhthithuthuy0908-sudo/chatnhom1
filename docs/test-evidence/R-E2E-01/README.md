# Bằng chứng đợt R-E2E-01 (16/11/2026)

Kết quả và giới hạn của đợt: `docs/12-test-reports.md` mục 3.10.

- Commit: `1f41a8b` (nhánh `feat/ad-nhom-an-danh`).
- Môi trường: `npm run dev` trên máy chạy test (Linux, Node.js 22.23.4), `http://localhost:5173`, SQLite, `ANON_MESSAGE_TTL_SECONDS=60`.
- Trình duyệt: Google Chrome headless, điều khiển bằng Playwright, 3 ngữ cảnh độc lập.

| Thư mục | Nội dung |
|---|---|
| `shots/` | Ảnh chụp màn hình. `AT-0x-<cửa sổ>.png` cho AT-01..06 (W1, W2, W3); `AT-AD-<bước>-<cửa sổ>.png` cho AT-AD (A, B, C) |
| `logs/` | `mvp.log` (AT-01..06), `atad.log` (AT-AD), `leak-A.txt` (gói dữ liệu duy nhất có tên thật mà trưởng nhóm nhận – ngoại lệ R-AD-08) |
| `scripts/` | Kịch bản đã chạy, để xem lại cách kiểm. **Không** thuộc bộ test của dự án; đường dẫn trong `reset.sh` và `lib.mjs` là đường dẫn trên máy chạy test |

Chạy lại (cần Node.js, Google Chrome, `npm i playwright`): sửa đường dẫn trong `reset.sh` và `lib.mjs`, rồi chạy `./reset.sh && node atmvp.mjs` hoặc `./reset.sh && node atad.mjs`.
