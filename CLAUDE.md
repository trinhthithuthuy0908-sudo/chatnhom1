# CLAUDE.md - Luật làm việc cho Claude Code (Nhóm 1)

## Dự án
Ứng dụng chat nội bộ MVP theo docs/00-de-bai.pdf. Tài liệu thiết kế là nguồn sự thật:
- Yêu cầu: docs/03-frs.md (mã TK/CH/NH/TB), docs/05-user-stories.md
- Dữ liệu: docs/06-erd.md, docs/07-data-flow.md
- Kiến trúc & API: docs/08-high-level-design.md, docs/09-detailed-design.md
- Giao diện: docs/10-ui-ux.md, docs/ui-design/
Nếu mã nguồn cần khác tài liệu, DỪNG LẠI và nêu đề xuất sửa tài liệu trước.

## Công nghệ đã chốt
Theo docs/08-high-level-design.md mục 3.3 (chi tiết và lý do xem tài liệu gốc; nếu hai nơi khác nhau thì tài liệu gốc đúng):

| Lớp | Lựa chọn |
|---|---|
| Giao diện | React + TypeScript, đóng gói bằng Vite |
| Máy chủ | Node.js LTS + Express, viết bằng TypeScript |
| Realtime | Socket.IO, chỉ dùng WebSocket (tắt long-polling), đường dẫn `/api/socket.io` – ADR-03 |
| CSDL | SQLite cho local và test tự động; PostgreSQL (Neon) cho môi trường Vercel – ADR-01 |
| Truy cập CSDL | Query builder có kiểu (Kysely) + better-sqlite3 (SQLite) + pg (PostgreSQL); SQL chỉ nằm trong `server/src/storage/` |
| Băm mật khẩu | argon2 (argon2id) |
| Phiên đăng nhập | Phiên do máy chủ cấp, cookie HttpOnly, máy chủ chỉ lưu giá trị băm của phiên – ADR-02 |
| Kiểm tra dữ liệu | zod, dùng chung cho giao diện và máy chủ |
| Kiểm thử | Vitest, Supertest, socket.io-client, Playwright |
| Redis | Chỉ trên Vercel, chỉ làm Socket.IO Redis adapter (bật khi có `REDIS_URL`); local và test không cần – ADR-03 |
| Triển khai | Vercel (gói Hobby, vùng `sin1`), PostgreSQL và Redis qua Vercel Marketplace – ADR-05; chi tiết LLD mục 3.10.1–3.11.2 |

## Quy tắc
1. Làm đúng phạm vi nhiệm vụ được giao, không làm thêm tính năng ngoài.
2. Ghi mã yêu cầu trong commit message, ví dụ: `feat(CH-02): gui tin realtime qua socket`.
3. Mọi API/socket đọc hoặc ghi tin phải kiểm tra người dùng là thành viên hiện tại của hội thoại. Người ngoài nhận 404 `CONVERSATION_NOT_FOUND` (E-CH02-03), giống hệt khi hội thoại không tồn tại, để không lộ hội thoại có tồn tại hay không (SRS GR-03; LLD C-06, OQ-45). Mã 403 chỉ dùng khi là thành viên nhưng thiếu quyền, ví dụ không phải trưởng nhóm.
4. Mật khẩu băm argon2id (theo HLD mục 3.3); không log mật khẩu hay token; bí mật để trong .env, có .env.example.
5. Giao diện tiếng Việt; xử lý Unicode; tìm kiếm không phân biệt hoa thường.
6. Viết test tự động cho phần vừa làm và chạy `npm test` trước khi kết thúc. Báo cáo test nào pass/fail.
7. Cập nhật README khi thêm lệnh chạy mới.
8. Kết thúc mỗi nhiệm vụ bằng: tóm tắt thay đổi, cách tự kiểm tra bằng tay (từng bước cho người không biết IT), việc còn dở.

## Lệnh
- Cài đặt: `npm install`, rồi `cp .env.example .env`
- Chạy dev: `npm run dev` (giao diện http://localhost:5173, máy chủ cổng 3000)
- Chạy một cổng: `npm run build` rồi `npm start` (http://localhost:3000)
- Tạo/cập nhật CSDL: `npm run db:migrate` (máy chủ cũng tự chạy khi khởi động)
- Kiểm tra kiểu: `npm run typecheck`
- Test: `npm test` (chạy cả `shared`, `server`, `client`); trên PostgreSQL + Redis: `TEST_DATABASE_URL=… TEST_REDIS_URL=… npm test -w server` (LLD 3.12.1)
- Build cho Vercel: `npm run vercel-build` (Vercel tự chạy; điểm vào `api/index.js` → `server/dist/vercel.mjs`)
