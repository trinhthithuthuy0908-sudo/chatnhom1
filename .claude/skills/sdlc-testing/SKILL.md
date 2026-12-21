---
name: sdlc-testing
description: Viết test case (11-test-cases.md) và báo cáo kiểm thử (12-test-reports.md) cho ứng dụng chat nội bộ, bao phủ 15 mã yêu cầu bắt buộc, yêu cầu phi chức năng và 6 bước kịch bản nghiệm thu MVP. Dùng khi cần lập kế hoạch test, viết test case, tổng hợp kết quả test, danh sách lỗi.
---

# Test Cases (11) và Test Report (12)

Đọc trước: đề bài mục 4-5, 03-frs.md, 05-user-stories.md, 09-detailed-design.md.

## 11-test-cases.md
1. Phạm vi & chiến lược: test thủ công trên 2-3 trình duyệt/ẩn danh + test tự động (nếu có).
2. Môi trường & dữ liệu test: tài khoản `an.nguyen`, `binh.tran`, `chi.le`, `dung.pham` mật khẩu `Matkhau123`; URL demo.
3. Bảng test case:
| Mã TC | Mã yêu cầu | Tiêu đề | Tiền điều kiện | Các bước | Dữ liệu | Kết quả mong đợi | Ưu tiên |
4. Nhóm test bắt buộc:
   - Chức năng: mỗi mã TK/CH/NH/TB ≥ 2 TC (1 hợp lệ, 1 không hợp lệ/biên).
   - Biên: mật khẩu 7 ký tự, mật khẩu toàn chữ; tin 5.000 và 5.001 ký tự; tải lịch sử > 50 tin.
   - Bảo mật: tài khoản thứ ba gọi API/đọc hội thoại không phải của mình → 403; mật khẩu trong DB là hash; token hết hạn.
   - Hiệu năng: đo thời gian giao tin (đồng hồ/console) < 2 giây; mở hội thoại 50 tin < 1,5 giây (DevTools Network).
   - Tiếng Việt: "Tiếng Việt có dấu: ắ ằ ẳ ẵ ặ ơ ư đ", tìm "AN" ra "an.nguyen".
   - Bền vững: restart server, dữ liệu còn nguyên.
   - Khả dụng: tắt mạng 10 giây rồi bật, client tự kết nối lại.
5. **Bộ test nghiệm thu AT-01..AT-06** ánh xạ 1-1 với 6 bước mục 5 đề bài, viết từng thao tác chuột cụ thể.
6. Ma trận truy vết: Mã yêu cầu → TC.

## 12-test-reports.md
1. Tóm tắt: ngày test, phiên bản/commit, người test, môi trường, kết luận ĐẠT/CHƯA ĐẠT.
2. Bảng số liệu: tổng TC, Pass, Fail, Blocked, tỷ lệ Pass; riêng AT-01..06.
3. Bảng kết quả chi tiết: Mã TC | Kết quả | Bằng chứng (ảnh/clip, link) | Ghi chú.
4. Danh sách lỗi: Mã BUG | Mức độ (Critical/Major/Minor) | Mô tả | Bước tái hiện | Trạng thái | Commit sửa.
5. Đo hiệu năng thực tế (số đo + cách đo).
6. Rủi ro còn lại & khuyến nghị.

## Quy tắc chất lượng
- Không được tự điền kết quả Pass khi người dùng chưa cung cấp kết quả chạy thật. Nếu chưa có, để cột Kết quả trống và hỏi người dùng.
- Kết quả mong đợi phải kiểm chứng được bằng mắt hoặc số đo.
- Mỗi mã yêu cầu bắt buộc có ít nhất 1 TC; mỗi bước nghiệm thu có đúng 1 AT.
