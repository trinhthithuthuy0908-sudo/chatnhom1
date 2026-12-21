---
name: sdlc-system-design
description: Viết High-Level Design (08-high-level-design.md) và Detailed Design (09-detailed-design.md) cho ứng dụng chat nội bộ realtime web, gồm lựa chọn công nghệ có so sánh, kiến trúc thành phần, đặc tả REST API, sự kiện WebSocket, cấu trúc thư mục mã nguồn, xác thực và phân quyền.
---

# High-Level Design (08) và Detailed Design (09)

Đọc trước: 02-srs.md, 03-frs.md, 06-erd.md, 07-data-flow.md.

## 08-high-level-design.md
1. Mục tiêu kiến trúc (3-5 gạch đầu dòng, gắn với NFR).
2. **Lựa chọn công nghệ**: mỗi lớp một bảng so sánh 2-3 phương án với tiêu chí: độ khó cho người mới, tốc độ làm MVP, hỗ trợ realtime, chi phí, mức AI viết mã tốt. Kết luận rõ phương án chọn và lý do. Lớp: Frontend, Backend, Realtime, CSDL, ORM, Xác thực, Nơi chạy demo.
   Phương án tham chiếu cho lớp học (khuyến nghị): React + Vite + TypeScript; Node.js + Express + Socket.IO; Prisma ORM; SQLite (dễ nhất) hoặc PostgreSQL (sát thực tế); JWT có hạn + bcrypt; chạy demo trên GitHub Codespaces (có HTTPS/WSS sẵn).
3. Sơ đồ kiến trúc Mermaid `flowchart`: Trình duyệt ↔ Web app ↔ REST API / Socket.IO ↔ CSDL.
4. Mô tả thành phần (bảng: Thành phần | Trách nhiệm | Công nghệ).
5. Thiết kế realtime: phòng (room) theo conversationId, sự kiện chính, cách xác thực socket, cách tự kết nối lại.
6. Bảo mật: băm mật khẩu, token, kiểm tra thành viên trên MỌI API đọc/ghi tin, HTTPS/WSS, giới hạn độ dài.
7. Hiệu năng & khả dụng: phân trang 50 tin, index, reconnect, gửi lại tin lỗi.
8. Quyết định kiến trúc (ADR ngắn): Bối cảnh | Quyết định | Hệ quả.

## 09-detailed-design.md
1. Cấu trúc thư mục mã nguồn (cây thư mục `server/`, `web/`).
2. **REST API**: bảng tổng hợp (Method | Path | Mô tả | Auth | Mã yêu cầu), sau đó mỗi API có request/response JSON mẫu và mã lỗi (400/401/403/404/409).
   Tối thiểu: POST /api/auth/register, POST /api/auth/login, POST /api/auth/logout, PUT /api/me/password, GET/PUT /api/me, GET /api/users?q=, POST /api/conversations/direct, POST /api/conversations/group, GET /api/conversations, GET /api/conversations/:id/messages?before=&limit=50, POST /api/conversations/:id/read, PATCH /api/conversations/:id (đổi tên), POST/DELETE /api/conversations/:id/members, POST /api/conversations/:id/leave.
3. **WebSocket events**: bảng (Tên sự kiện | Chiều | Payload | Mô tả). Tối thiểu: `message:send` (client→server, có clientTempId và ack), `message:new`, `conversation:updated`, `unread:update`, `member:changed`.
4. Logic chi tiết bằng mã giả cho: tạo hội thoại 1-1 không trùng, tính chưa đọc, sinh tin hệ thống, kiểm tra quyền.
5. Quy tắc validation và thông điệp lỗi (khớp 03-frs.md).
6. Biến môi trường (.env): PORT, DATABASE_URL, JWT_SECRET, JWT_EXPIRES_IN...
7. Chiến lược test tự động (unit, integration API, socket).

## Quy tắc chất lượng
- Mọi API/event trỏ về mã yêu cầu. Không có API "mồ côi".
- Payload và tên trường thống nhất với 06-erd.md (camelCase ở API, snake_case ở DB nếu có, nêu rõ quy ước).
- Mỗi API đọc/ghi tin nhắn ghi rõ "Kiểm tra: user là thành viên hiện tại của conversation, nếu không trả 403".
