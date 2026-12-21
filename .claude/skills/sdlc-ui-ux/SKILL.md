---
name: sdlc-ui-ux
description: Viết tài liệu UI/UX (10-ui-ux.md), tạo wireframe low-fidelity và UI design high-fidelity dạng HTML tĩnh cho ứng dụng chat nội bộ tiếng Việt. Dùng khi cần sitemap, user flow, danh sách màn hình, wireframe, design token (màu, font, khoảng cách), mockup giao diện.
---

# UI/UX (10), Wireframe và UI Design

Đọc trước: 04-use-cases.md, 05-user-stories.md, 09-detailed-design.md.

## 10-ui-ux.md
1. Nguyên tắc trải nghiệm (5 dòng): ví dụ "3 cú bấm để bắt đầu chat", "luôn thấy số chưa đọc".
2. Persona ngắn (2 persona).
3. Sitemap bằng Mermaid `flowchart TD`.
4. User flow chính bằng Mermaid: Đăng ký → Đăng nhập → Tìm người → Chat; Tạo nhóm → Thêm/xóa thành viên.
5. Danh sách màn hình (bảng: Mã SC-xx | Tên | Mục đích | Thành phần chính | Mã yêu cầu). Tối thiểu: SC-01 Đăng ký, SC-02 Đăng nhập, SC-03 Màn hình chính 3 cột (danh sách hội thoại | khung chat | thông tin), SC-04 Tìm người dùng, SC-05 Tạo nhóm, SC-06 Quản lý nhóm, SC-07 Hồ sơ & đổi mật khẩu.
6. Trạng thái giao diện cho từng màn hình: rỗng, đang tải, lỗi, mất kết nối, gửi lỗi (nút "Gửi lại").
7. Responsive: desktop ≥ 1024px 3 cột; mobile < 768px chỉ 1 cột, chuyển qua lại.
8. Design token: bảng màu (primary, nền, chữ, badge đỏ), font (Inter hoặc hệ thống, hỗ trợ tiếng Việt), cỡ chữ, bo góc, khoảng cách.
9. Microcopy tiếng Việt: toàn bộ nhãn nút, placeholder, thông báo lỗi (khớp FRS).
10. Liên kết tới file wireframe và UI design.

## Wireframe (docs/wireframes/wireframe.html)
- 1 file HTML duy nhất, không thư viện ngoài, chỉ màu xám trắng, khung chữ nhật + nhãn.
- Mỗi màn hình SC-xx là một khối có tiêu đề, xếp dọc. Có chú thích số (①②③) giải thích thành phần.
- Mục đích: duyệt bố cục, KHÔNG duyệt màu sắc.

## UI design (docs/ui-design/ui-design.html)
- 1 file HTML tĩnh, CSS nội tuyến, dùng đúng design token ở mục 8. Dữ liệu mẫu tiếng Việt có dấu (tên người, tin nhắn thật).
- Thể hiện: badge chưa đọc trên từng hội thoại và tổng trên tiêu đề tab, tin hệ thống trong nhóm (căn giữa, chữ nhỏ, màu xám), avatar chữ cái đầu, tên người gửi trong nhóm, trạng thái gửi lỗi.
- Có phiên bản mobile (khung 390px) cho màn hình chính.
- Sau khi tạo, nhắc người dùng chụp màn hình lưu PNG cùng thư mục.

## Quy tắc chất lượng
- Mỗi màn hình trỏ tới mã yêu cầu; mỗi mã yêu cầu bắt buộc xuất hiện ít nhất trên một màn hình.
- Độ tương phản chữ/nền đạt WCAG AA.
- Không dùng logo, hình ảnh thương hiệu có bản quyền.
