---
name: sdlc-usecase-userstory
description: Viết use case (04-use-cases.md) và user story (05-user-stories.md) cho ứng dụng chat nội bộ, gồm sơ đồ use case Mermaid, đặc tả luồng chính/luồng thay thế/ngoại lệ, user story theo INVEST với tiêu chí chấp nhận Given/When/Then và backlog ưu tiên.
---

# Viết Use Case (04) và User Story (05)

- **Use case** mô tả tương tác actor ↔ hệ thống theo từng bước, gồm cả luồng lỗi. Góc nhìn: hệ thống.
- **User story** là đơn vị công việc để lập trình: "Là <vai trò>, tôi muốn <việc>, để <lợi ích>". Góc nhìn: người dùng.

Đọc trước: đề bài, 02-srs.md, 03-frs.md.

## Mẫu 04-use-cases.md
1. Bảng actor: Khách, Người dùng, Trưởng nhóm, Thành viên nhóm, Hệ thống (tin hệ thống). Quản trị viên chỉ khi làm mở rộng QT.
2. Sơ đồ tổng quan bằng Mermaid `flowchart LR` (Mermaid không có ký hiệu use case chuẩn: dùng node tròn `((Actor))` cho actor, node bo góc `([UC-01 Đăng ký])` cho use case, gom trong `subgraph Hệ thống chat`).
3. Danh sách use case (bảng: Mã UC | Tên | Actor | Mã yêu cầu liên quan).
4. Đặc tả mỗi UC:
```
### UC-03 - Gửi tin nhắn 1-1
| Mục | Nội dung |
|---|---|
| Actor chính | Người dùng |
| Mã yêu cầu | CH-02 |
| Tiền điều kiện | Đã đăng nhập; hội thoại đã tồn tại |
| Hậu điều kiện | Tin được lưu CSDL; người nhận online thấy tin < 2 giây |
| Luồng chính | 1. ... 2. ... (đánh số, mỗi bước một hành động) |
| Luồng thay thế | 3a. Người nhận offline → ... |
| Ngoại lệ | E1. Tin > 5.000 ký tự → ... ; E2. Mất kết nối → ... |
```
Gợi ý gom: Đăng ký, Đăng nhập/Đăng xuất, Đổi mật khẩu, Sửa hồ sơ, Tìm người dùng, Mở hội thoại 1-1, Gửi/nhận tin, Xem lịch sử, Xem danh sách hội thoại & chưa đọc, Tạo nhóm, Quản lý thành viên, Rời nhóm, Đổi tên nhóm.

## Mẫu 05-user-stories.md
1. Epic theo nhóm: EP-TK, EP-CH, EP-NH, EP-TB.
2. Mỗi story:
```
### US-07 - Gửi tin có dấu tiếng Việt (CH-02, UC-03)
Là nhân viên, tôi muốn gửi tin nhắn tiếng Việt có xuống dòng, để trao đổi tự nhiên như khi nói chuyện.
- Ưu tiên: Must | Ước lượng: 3 điểm | Sprint/Buổi: 2
- Tiêu chí chấp nhận:
  - Given tôi và B đang mở hội thoại, When tôi gửi "Chào bạn,\nHọp lúc 9h nhé", Then B thấy đúng nội dung và xuống dòng trong < 2 giây.
  - Given tin dài 5.001 ký tự, When tôi gửi, Then hệ thống chặn và báo "Tin nhắn tối đa 5.000 ký tự".
```
3. Bảng backlog cuối file: Mã US | Tên | Epic | Ưu tiên | Điểm | Buổi dự kiến | Trạng thái.

## Quy tắc chất lượng
- Mỗi mã yêu cầu bắt buộc có ≥ 1 UC và ≥ 1 US. Cuối file 05 có bảng truy vết mã yêu cầu → UC → US.
- Story đạt INVEST: độc lập, nhỏ (≤ 5 điểm), kiểm thử được.
- Tiêu chí chấp nhận dùng dữ liệu cụ thể, không viết chung chung "hệ thống hoạt động đúng".
- 6 bước nghiệm thu ở mục 5 đề bài phải được phủ bởi tiêu chí chấp nhận.
