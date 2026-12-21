---
name: sdlc-brd
description: Viết tài liệu BRD (Business Requirements Document, file 01-brd.md) cho dự án phần mềm, cụ thể là ứng dụng chat nội bộ. Dùng khi người dùng yêu cầu viết, sửa hoặc rà soát BRD, yêu cầu nghiệp vụ, mục tiêu kinh doanh, phạm vi dự án, stakeholder.
---

# Viết BRD (01-brd.md)

BRD trả lời câu hỏi **"Vì sao làm và làm để đạt kết quả kinh doanh gì?"**. Người đọc chính: lãnh đạo, Product Owner. Không mô tả kỹ thuật.

## Quy trình
1. Đọc đề bài trong Project knowledge (mục 1, 2, 3, 5, 6, 9).
2. Kiểm tra người dùng đã cung cấp đủ: tổ chức/quy mô người dùng, vấn đề hiện tại, chỉ số thành công, phạm vi mở rộng có làm hay không. Thiếu thì HỎI LẠI tối đa 5 câu, mỗi câu có gợi ý lựa chọn.
3. Viết theo mẫu bên dưới. Bảng dùng Markdown, không dùng HTML.
4. Kết thúc bằng phần "Giả định & câu hỏi mở".
5. Tạo file `01-brd.md` để tải về.

## Mẫu bắt buộc
```
# 01 - Business Requirements Document (BRD)
| Mục | Nội dung |
|---|---|
| Dự án | Ứng dụng chat nội bộ - Nhóm X |
| Phiên bản | 1.0 |
| Ngày | YYYY-MM-DD |
| Người soạn | ... (vai trò) |
| Trạng thái | Draft / Reviewed / Approved |

## 1. Tóm tắt điều hành (≤ 5 câu)
## 2. Bối cảnh & vấn đề hiện tại
## 3. Mục tiêu kinh doanh (bảng: Mã BO-xx | Mục tiêu | Chỉ số đo (KPI) | Ngưỡng đạt)
## 4. Phạm vi
### 4.1 Trong phạm vi (MVP) - liệt kê theo nhóm TK, CH, NH, TB, giữ mã đề bài
### 4.2 Phần mở rộng đăng ký làm (A/B/C hoặc không)
### 4.3 Ngoài phạm vi (ví dụ: mobile app, gọi video)
## 5. Stakeholder (bảng: Vai trò | Quan tâm chính | Mức ảnh hưởng)
## 6. Yêu cầu nghiệp vụ cấp cao (bảng: Mã BR-xx | Mô tả | Liên kết mã đề bài | Ưu tiên MoSCoW)
## 7. Tiêu chí thành công / nghiệm thu (dẫn chiếu 6 bước mục 5 đề bài)
## 8. Ràng buộc & giả định (thời gian 3 buổi, công cụ AI, ngân sách 0đ hạ tầng...)
## 9. Rủi ro (bảng: Rủi ro | Khả năng | Ảnh hưởng | Biện pháp)
## 10. Giả định & câu hỏi mở
```

## Quy tắc chất lượng
- KPI phải đo được (số + đơn vị), ví dụ "Tin nhắn đến người nhận < 2 giây".
- Mỗi BR-xx phải trỏ tới ít nhất một mã đề bài (TK/CH/NH/TB) hoặc yêu cầu phi chức năng.
- Không viết công nghệ (React, PostgreSQL...) trong BRD.
- Không bịa số liệu tổ chức. Số người dùng, số phòng ban lấy từ người dùng; nếu không có thì ghi giả định rõ ràng.
- Độ dài 2-4 trang.
