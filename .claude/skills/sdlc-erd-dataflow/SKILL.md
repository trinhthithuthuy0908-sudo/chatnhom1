---
name: sdlc-erd-dataflow
description: Thiết kế mô hình dữ liệu ERD (06-erd.md) và sơ đồ luồng dữ liệu DFD/sequence (07-data-flow.md) cho ứng dụng chat nội bộ realtime, vẽ bằng Mermaid để hiển thị trên GitHub. Dùng khi cần thiết kế bảng, quan hệ, khóa, index, luồng gửi tin, luồng đăng nhập, luồng đếm chưa đọc.
---

# ERD (06) và Data Flow (07)

Đọc trước: 03-frs.md, 04-use-cases.md, 05-user-stories.md.

## 06-erd.md
1. Danh sách thực thể và giải thích bằng lời (1 dòng mỗi thực thể).
2. Sơ đồ Mermaid `erDiagram` có kiểu dữ liệu, PK, FK, UK. Lưu ý cú pháp: tên thuộc tính không dấu, không khoảng trắng; ghi chú tiếng Việt đặt trong dấu ngoặc kép.
3. Từ điển dữ liệu: mỗi bảng một bảng Markdown (Cột | Kiểu | Bắt buộc | Ràng buộc | Mô tả).
4. Index đề xuất và lý do (phục vụ hiệu năng < 1,5 giây mở 50 tin).
5. Bảng truy vết: mã yêu cầu → bảng/cột đáp ứng.

Mô hình tham chiếu tối thiểu cho MVP (điều chỉnh theo nhóm):
- `users` (id, username UNIQUE lowercase, password_hash, display_name, created_at, updated_at)
- `sessions` hoặc `refresh_tokens` nếu dùng thu hồi token khi đăng xuất (TK-03)
- `conversations` (id, type ENUM direct|group, name NULL cho direct, created_by, created_at, last_message_at)
- `conversation_members` (conversation_id, user_id, role ENUM owner|member, joined_at, left_at NULL, last_read_message_id) - PK kép
- `messages` (id, conversation_id, sender_id NULL cho tin hệ thống, type ENUM text|system, content TEXT ≤ 5000, created_at)
- Chống trùng hội thoại 1-1 (CH-01): cột `direct_key` = "minId:maxId" UNIQUE, hoặc giải thích cách khác.
- Đếm chưa đọc (TB-01, CH-06): số tin có id > last_read_message_id của thành viên, trừ tin của chính mình.

## 07-data-flow.md
1. DFD mức 0 (context) và mức 1 bằng Mermaid `flowchart`: các tiến trình P1 Xác thực, P2 Quản lý hội thoại, P3 Gửi/nhận tin, P4 Thông báo chưa đọc; kho dữ liệu D1..Dn khớp tên bảng ở 06.
2. Sequence diagram (Mermaid `sequenceDiagram`) cho tối thiểu 4 luồng: Đăng nhập; Gửi tin 1-1 realtime (client → WebSocket server → lưu DB → phát tới phòng hội thoại → ack); Thêm thành viên nhóm sinh tin hệ thống; Đọc hội thoại và reset badge chưa đọc.
3. Mỗi luồng có ghi chú kiểm tra quyền: server xác minh người gửi/đọc là thành viên hội thoại (bước nghiệm thu 6).
4. Luồng mất mạng: client tự kết nối lại và tải tin bị lỡ.

## Quy tắc chất lượng
- Tên bảng/cột ở 06 và 07 phải trùng nhau tuyệt đối.
- Mermaid phải render được trên GitHub: tránh ký tự đặc biệt chưa đặt trong ngoặc kép, không dùng dấu `;` trong nhãn.
- Không lưu mật khẩu dạng rõ; chỉ có cột password_hash.
- Tin nhắn lưu trong CSDL, không chỉ trong bộ nhớ.
