---
name: sdlc-srs-frs
description: Viết SRS (Software Requirements Specification, 02-srs.md) và FRS (Functional Requirements Specification, 03-frs.md) cho ứng dụng chat nội bộ. Dùng khi người dùng cần đặc tả yêu cầu phần mềm, yêu cầu phi chức năng, đặc tả chức năng chi tiết, quy tắc nghiệp vụ, validation, thông báo lỗi.
---

# Viết SRS (02-srs.md) và FRS (03-frs.md)

- **SRS** = toàn cảnh hệ thống: người dùng, môi trường chạy, giao diện ngoài, yêu cầu chức năng tóm tắt và **yêu cầu phi chức năng** đo được.
- **FRS** = chi tiết từng chức năng: đầu vào, xử lý, đầu ra, quy tắc, lỗi. Là "hợp đồng" để lập trình và viết test.

Luôn đọc đề bài và 01-brd.md trước. Thiếu thông tin thì hỏi lại tối đa 5 câu.

## Mẫu 02-srs.md
```
# 02 - Software Requirements Specification (SRS)
(bảng thông tin tài liệu như BRD)
## 1. Giới thiệu (mục đích, phạm vi, thuật ngữ - bảng)
## 2. Mô tả tổng quan
### 2.1 Bối cảnh sản phẩm (sơ đồ context bằng Mermaid flowchart)
### 2.2 Nhóm người dùng (bảng: Actor | Mô tả | Quyền)
### 2.3 Môi trường vận hành (trình duyệt Chrome/Edge/Firefox/Safari bản mới, responsive)
### 2.4 Ràng buộc thiết kế & giả định
## 3. Yêu cầu chức năng (bảng tóm tắt: Mã | Tên | Ưu tiên | Nguồn BR-xx) - giữ đúng mã TK/CH/NH/TB
## 4. Yêu cầu phi chức năng (bảng: Mã NFR-xx | Nhóm | Yêu cầu | Cách đo/kiểm chứng)
   Bắt buộc có: HTTPS/WSS, băm mật khẩu bcrypt/argon2, token có hạn, phân quyền đọc tin,
   < 2 giây giao tin, < 1,5 giây mở hội thoại 50 tin, dữ liệu bền vững khi restart,
   Unicode tiếng Việt, tìm kiếm không phân biệt hoa thường, tự kết nối lại.
## 5. Giao diện ngoài (UI, API REST, WebSocket - mô tả mức cao)
## 6. Ma trận truy vết (BR-xx → mã yêu cầu)
## 7. Giả định & câu hỏi mở
```

## Mẫu 03-frs.md (lặp cho MỖI mã yêu cầu bắt buộc)
```
### TK-01 - Đăng ký tài khoản
| Thuộc tính | Nội dung |
|---|---|
| Actor | Khách (chưa đăng nhập) |
| Tiền điều kiện | ... |
| Đầu vào | username (3-30 ký tự, a-z0-9._), password, displayName (1-50 ký tự) |
| Xử lý | 1) ... 2) ... |
| Đầu ra | ... |
| Quy tắc nghiệp vụ | BR: username duy nhất, không phân biệt hoa thường |
| Thông báo lỗi | "Tên đăng nhập đã tồn tại" ... |
| Tiêu chí chấp nhận | Given/When/Then, tối thiểu 2 tiêu chí |
| Liên kết | BR-xx, UC-xx, US-xx (điền sau) |
```

## Quy tắc chất lượng
- FRS phủ ĐỦ 15 mã bắt buộc: TK-01..06, CH-01, CH-02, CH-03, CH-06, NH-01..04, TB-01. Thêm mã mở rộng nếu nhóm đăng ký.
- Mọi con số trong đề bài phải xuất hiện đúng: 8 ký tự mật khẩu có chữ và số, 5.000 ký tự/tin, 50 tin/trang, nhóm từ 2 thành viên trở lên ngoài người tạo.
- Thông báo lỗi viết bằng tiếng Việt, đúng câu chữ sẽ hiển thị trên giao diện.
- Quy tắc ngầm phải nêu rõ: ví dụ trưởng nhóm rời nhóm thì sao, xóa thành viên cuối cùng thì sao, chat với chính mình có được không. Nếu đề bài không nói, đánh dấu [ĐỀ XUẤT] và đưa vào câu hỏi mở.
- Không ghi tên thư viện/framework trong FRS.
