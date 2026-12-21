---
name: sdlc-deployment
description: Viết tài liệu triển khai (13-deployment.md), README và kịch bản demo cho ứng dụng chat nội bộ web: môi trường, biến môi trường, chạy local, chạy trên GitHub Codespaces hoặc dịch vụ cloud, kiểm tra sau triển khai, rollback, checklist demo trước lãnh đạo.
---

# Deployment (13) và chuẩn bị demo

Đọc trước: 08-high-level-design.md, 09-detailed-design.md, README hiện có, 12-test-reports.md.

## 13-deployment.md
1. Sơ đồ triển khai Mermaid (trình duyệt → HTTPS/WSS → ứng dụng → CSDL).
2. Bảng môi trường: Local dev | Demo (Codespaces/cloud) - URL, CSDL, ai quản lý.
3. Yêu cầu: Node.js phiên bản cụ thể, CSDL, tài khoản cần có.
4. Biến môi trường: bảng (Tên | Ví dụ | Bắt buộc | Mô tả). Không ghi giá trị bí mật thật.
5. Các bước triển khai đánh số, mỗi bước có lệnh copy được và kết quả mong đợi. Ví dụ cho Codespaces:
   Code → Codespaces → Create codespace on main; `npm install`; `npm run db:migrate`; `npm run build`; `npm start`; tab PORTS → cổng ứng dụng → Port visibility → Public; mở URL https://...app.github.dev.
6. Seed dữ liệu demo (4 tài khoản, 1 nhóm, vài tin) và lệnh chạy.
7. Kiểm tra sau triển khai (smoke test 5 phút): đăng nhập, gửi tin giữa 2 trình duyệt, kiểm tra wss trong DevTools.
8. Sao lưu & rollback: quay lại commit/tag trước (`git checkout <tag>`), sao lưu file DB.
9. Vận hành: xem log, khởi động lại, xử lý lỗi thường gặp (bảng Triệu chứng | Nguyên nhân | Cách xử lý).
10. **Checklist demo trước lãnh đạo**: URL đã public, 3 cửa sổ ẩn danh đã đăng nhập sẵn tài khoản, dữ liệu sạch, video dự phòng 3-5 phút, kịch bản 6 bước, người thao tác và người thuyết minh.

## README.md (gốc repo)
Giới thiệu 3 dòng, tính năng đã làm (theo mã), công nghệ, cách chạy nhanh (≤ 6 lệnh), tài khoản demo, link tài liệu docs/, thành viên nhóm và vai trò.

## Quy tắc chất lượng
- Mọi lệnh phải là lệnh thật có trong package.json của repo; nếu chưa thấy repo, ghi rõ "cần đối chiếu package.json".
- Không đưa JWT_SECRET hay mật khẩu thật vào tài liệu hoặc commit.
- Người không có nền tảng IT phải làm theo được: mỗi bước một hành động, có ảnh/ghi chú nơi bấm.
