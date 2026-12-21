# 12 - Test Report

| Mục | Nội dung |
|---|---|
| Dự án | Ứng dụng chat nội bộ (MVP) – Nhóm 1 |
| Tệp | `docs/12-test-reports.md` |
| Phiên bản | 0.7 |
| Ngày lập | 2026-11-14, 15:50 (giờ Việt Nam, UTC+7); cập nhật 2026-11-15 (đợt R-AD-01), 2026-11-16 (đợt R-E2E-01) |
| Người soạn | Nhóm 1 – vai trò QA (họ tên thành viên: chưa cung cấp) |
| Người duyệt | Chưa xác định (BRD OQ-04, OQ-60) |
| Trạng thái | MVP: **chưa có đợt chạy test bằng tay nào** (TC, AT); cột "Kết quả" ở mục 3.4 để trống. Phần mở rộng AD: đã có đợt chạy **test tự động** R-AD-01 tại commit `3acddd5`, kết quả ở mục 3.9; phần bằng tay của AD chưa chạy. Ngày 16/11/2026 có thêm đợt **R-E2E-01**: chạy AT-01..06 và AT-AD bằng **trình duyệt Chrome điều khiển tự động** trên máy local (mục 3.10). Đợt này **không** thay cho đợt R-01 làm bằng tay trên môi trường nghiệm thu. |

> **Ký hiệu nguồn dùng trong tài liệu**
> - **[PDF]**: đề bài. Nguồn duy nhất cho điều kiện ĐẠT (mục 4, 5, 9).
> - **[TC]**: kế thừa từ `docs/11-test-cases.md` bản 0.3 (mã TC, AT, dữ liệu, cách đo M1, M2).
> - **[TK]**: lựa chọn của tài liệu này (cổng nghiệm thu, nơi lưu bằng chứng, thang mức độ lỗi). Danh sách ở mục 5.3.

## 1. Mục đích

Báo cáo này ghi lại **đúng những gì đã thực sự kiểm tra**: test nào đã chạy, trên phiên bản mã nguồn nào, trình duyệt nào, kết quả ra sao, bằng chứng ở đâu, còn lỗi gì. Từ đó trả lời câu hỏi: **sản phẩm đã ĐẠT nghiệm thu MVP chưa?**

Nguyên tắc bắt buộc:

- Chỉ ghi PASS khi có bằng chứng lấy từ **ứng dụng đang chạy thật**.
- Test chưa chạy thì để trống cột "Kết quả" và ghi "Chưa chạy" ở cột "Ghi chú".
- Không suy diễn, không ước lượng, không dùng ảnh wireframe hay ảnh UI design làm bằng chứng (`10-ui-ux.md` mục 3.14).

**Cách dùng báo cáo khi tự kiểm tra lại** (dành cho lãnh đạo, giảng viên):

1. Mở `11-test-cases.md`, làm phần chuẩn bị ở mục 3.1.6.
2. Điền một dòng mới vào bảng "Các đợt test" (mục 3.1).
3. Làm từng test theo thứ tự ở `11-test-cases.md` mục 3.1.7. Sau mỗi test, ghi vào bảng mục 3.4 của báo cáo này: cột "Kết quả" (PASS / FAIL / BLOCKED), cột "Bằng chứng" (tên ảnh hoặc đoạn video), cột "Ghi chú" (điều thấy được nếu khác mong đợi).
4. Có FAIL thì ghi thêm một dòng vào danh sách lỗi (mục 3.5).
5. Ghi số đo hiệu năng vào mục 3.6.
6. Cuối cùng, cập nhật bảng số liệu (mục 3.2), các cổng (mục 3.3) và dòng "Kết luận" ở mục 3.1.

## 2. Nguồn tham chiếu và phạm vi

### 2.1 Nguồn tham chiếu

| Mã | Tài liệu | Tình trạng khi lập báo cáo |
|---|---|---|
| REF-01 | PDF đề bài, 5 trang | Điều kiện ĐẠT: mục 5 (6 bước) và mục 9 ("Chạy trọn vẹn kịch bản nghiệm thu MVP (mục 5) và đáp ứng yêu cầu phi chức năng tối thiểu (mục 4)") |
| REF-02 | `docs/11-test-cases.md` bản 0.3 | 51 TC + 6 AT = **57** test thủ công (38 P1, 17 P2, 2 P3). Chưa chạy test nào. |
| REF-03 | `docs/03-frs.md`, `05-user-stories.md`, `09-detailed-design.md` bản 0.2 | Theo người giao việc: đã duyệt (OQ-69 ở `11-test-cases.md`) |
| REF-04 | Repository `qnettraining1-design/chat-mvp-nhom-1`, nhánh `main`, commit `350ad7a43abeb46928ccc8413a650dccd778f05b` (14/11/2026 14:58) | Đã kiểm tra ngày 14/11/2026 lúc 15:50 (mục 3.1.1) |

### 2.2 Phạm vi

- **Trong phạm vi:** AT-01 → AT-06, TC-01 → TC-51, đo hiệu năng M1, M2, test tự động đề xuất ở LLD mục 3.12.
- **Không thuộc phạm vi:** tính năng mở rộng ở PDF mục 6.

## 3. Nội dung chính

### 3.1 Tóm tắt các đợt test

| Mã đợt | Ngày giờ | Phiên bản / commit | Người test | Môi trường (URL, loại mạng, trình duyệt) | Kết luận |
|---|---|---|---|---|---|
| R-00 | 14/11/2026 09:45 | `20ab749` | Nhóm 1 – QA | Không có. Repository chưa có mã nguồn. | **Chưa kết luận được** – không có sản phẩm để chạy |
| R-00b | 14/11/2026 15:50 | `350ad7a` | Nhóm 1 – QA | Không có. Repository chưa có mã nguồn (mục 3.1.1). | **Chưa kết luận được** – không có sản phẩm để chạy |
| R-AD-01 | 15/11/2026 23:50 | `3acddd5` (nhánh `feat/ad-nhom-an-danh`) | Claude Code (chạy tự động, theo yêu cầu của Nhóm 1) | Máy chạy test trên cloud (Linux, Node.js 22.23.4). Không có trình duyệt thật. SQLite trong bộ nhớ; PostgreSQL 16.15 và Redis 7.0.15 dựng cục bộ | **Chỉ là kết quả test tự động**, xem mục 3.9. Không thay cho đợt R-01 và không dùng để kết luận nghiệm thu MVP |
| R-E2E-01 | 16/11/2026 14:00–14:55 | `1f41a8b` (nhánh `feat/ad-nhom-an-danh`, đã gộp `main` `72b8617`) | Claude (chạy tự động, theo yêu cầu của Nhóm 1) | Máy chạy test trên cloud (Linux, Node.js 22.23.4); `npm run dev`, `http://localhost:5173` (không HTTPS); SQLite; Google Chrome headless điều khiển bằng Playwright, 3 ngữ cảnh trình duyệt độc lập; `ANON_MESSAGE_TTL_SECONDS=60` | AT-01..06: **30/30 điểm kiểm ĐẠT**. AT-AD: **11/11 bước ĐẠT** (2 điểm lệch tài liệu, mục 3.10.3). **Chỉ là kết quả chạy tự động trên local**, không dùng để kết luận cổng nghiệm thu (mục 3.10.4) |
| R-01 | `<…>` | `<…>` | `<…>` | `<…>` | `<ĐẠT / CHƯA ĐẠT / CHƯA KẾT LUẬN ĐƯỢC>` |

R-00 và R-00b là **kiểm tra hiện trạng**, không phải đợt chạy test. Mục 3.1.1 mô tả hiện trạng tại `350ad7a` và **đã cũ**: từ commit đó tới nay, repository đã có mã nguồn MVP, mã nguồn AD và test tự động. Tuy vậy vẫn chưa có đợt chạy bằng tay nào cho TC và AT được ghi nhận. Quy tắc [TK]: mỗi đợt test gắn với **đúng một** commit. Sửa lỗi xong tạo commit mới thì mở đợt mới, chạy lại các test liên quan **và toàn bộ AT-01 → AT-06** (OQ-62).

#### 3.1.1 Kết quả kiểm tra hiện trạng R-00b

Cách kiểm tra: liệt kê toàn bộ tệp trên nhánh `main` tại commit `350ad7a` bằng lệnh `git ls-tree -r --name-only origin/main`.

```
BRD, CLAUDE.md, README.md (rỗng)
docs/01-brd.md … docs/13-deployment.md, docs/prompt-log.md
docs/ui-design/ui-design.html, docs/wireframes/wireframe.html
.claude/skills/… (8 tệp hướng dẫn soạn tài liệu)
```

- **Không có** mã nguồn ứng dụng: không có `package.json`, `client/`, `server/`, `shared/` (LLD mục 3.2).
- **Không có** mã test: không có `server/test/` hay `e2e/`.
- **Không có** môi trường demo đã triển khai (HLD OQ-36 vẫn mở).
- So với R-00: có thêm `docs/ui-design/ui-design.html`. Đây là **bản thiết kế tĩnh**, mọi dữ liệu trong đó là dữ liệu mẫu, **không** phải sản phẩm và **không** được dùng làm bằng chứng.

⇒ Chưa thể chạy test case, test nghiệm thu hay phép đo hiệu năng nào.

### 3.2 Bảng số liệu

Số liệu tại đợt R-00b. Cột PASS, FAIL, BLOCKED để trống vì **chưa có lần chạy nào**; khi chạy thật thì điền số đếm từ bảng mục 3.4.

| Nhóm | Tổng | PASS | FAIL | BLOCKED | Chưa chạy | Tỷ lệ PASS |
|---|---|---|---|---|---|---|
| **Nghiệm thu AT-01 → AT-06** | 6 | | | | 6 | Chưa tính được |
| Test case P1 | 32 | | | | 32 | Chưa tính được |
| Test case P2 | 17 | | | | 17 | Chưa tính được |
| Test case P3 | 2 | | | | 2 | Chưa tính được |
| **Tổng test thủ công** | **57** | | | | **57** | **Chưa tính được** |
| Test tự động (LLD mục 3.12) | 50 + 6 đầu-cuối | | | | Tất cả | Mã test chưa được viết |

Cách tính tỷ lệ PASS = số PASS ÷ (Tổng − Chưa chạy). "Chưa tính được" **không** có nghĩa là 0%.

**Riêng 6 bước nghiệm thu, theo từng trình duyệt** (TC-39):

| Bước | Chrome | Edge | Firefox | Safari | Ghi chú |
|---|---|---|---|---|---|
| AT-01 | | | | | Chưa chạy |
| AT-02 | | | | | Chưa chạy |
| AT-03 | | | | | Chưa chạy |
| AT-04 | | | | | Chưa chạy |
| AT-05 | | | | | Chưa chạy |
| AT-06 | | | | | Chưa chạy |

### 3.3 Cổng nghiệm thu [PDF mục 9; TK]

PDF mục 9: ĐẠT khi có **cả hai**: (1) chạy trọn 6 bước ở mục 5, **và** (2) đáp ứng yêu cầu phi chức năng tối thiểu ở mục 4. Mỗi cổng được đánh giá riêng; cổng này đạt không bù cho cổng khác.

| Cổng | Nội dung | Test phải PASS | Trạng thái |
|---|---|---|---|
| G-AT-01 → G-AT-06 | 6 bước nghiệm thu [PDF mục 5] | AT-01 → AT-06 (mỗi cổng một AT) | Chưa chạy |
| G-NFR-01 | Kết nối HTTPS/WSS | TC-35 | Chưa chạy |
| G-NFR-02 | Mật khẩu băm bcrypt/argon2 | TC-05 | Chưa chạy |
| G-NFR-03 | Token có thời hạn; đăng xuất hủy token | TC-08, TC-09 | Chưa chạy |
| G-NFR-04 | Người ngoài hội thoại không đọc được tin | TC-33, TC-34, TC-45, TC-49, AT-06 | Chưa chạy |
| G-NFR-05 | Tin đến người nhận < 2 giây (mạng nội bộ) | TC-36 (M1, ≥ 20 số đo) | Chưa chạy |
| G-NFR-06 | Mở hội thoại 50 tin < 1,5 giây | TC-37 (M2, ≥ 10 số đo) | Chưa chạy |
| G-NFR-07 | Tin không mất khi khởi động lại dịch vụ | TC-21 | Chưa chạy |
| G-NFR-08 | Giao diện tiếng Việt; đúng Unicode; tìm không phân biệt hoa thường | TC-14, TC-38, TC-48 | Chưa chạy |
| G-NFR-09 | Chrome / Edge / Firefox / Safari bản mới; responsive [PDF mục 2] | TC-39, TC-40 | Chưa chạy |
| (không chặn) | Tự kết nối lại, gửi lại tin – PDF ghi **"khuyến khích"** | TC-41 | Chưa chạy |

**Quy tắc kết luận:**

| Kết luận | Khi nào |
|---|---|
| **ĐẠT** | Cả 6 cổng G-AT và 9 cổng G-NFR đều PASS, có bằng chứng, **cùng một commit**; không còn lỗi Critical, hoặc lỗi Major thuộc một cổng, đang mở |
| **CHƯA ĐẠT** | Có ít nhất một cổng FAIL. Ghi rõ danh sách cổng không đạt. |
| **CHƯA KẾT LUẬN ĐƯỢC** | Không cổng nào FAIL, nhưng còn cổng BLOCKED hoặc chưa chạy. Ghi lý do, ví dụ không có Safari thật → G-NFR-09 BLOCKED (OQ-54). |

**Kết luận hiện tại (R-00b): CHƯA KẾT LUẬN ĐƯỢC.** Lý do: chưa có sản phẩm để chạy; 0/6 cổng G-AT và 0/9 cổng G-NFR đã được đánh giá.

### 3.4 Kết quả chi tiết từng test

| Cột | Cách điền |
|---|---|
| Kết quả | `PASS` / `FAIL` / `BLOCKED`. Để trống khi chưa chạy. |
| Bằng chứng | Tên tệp ảnh hoặc video, hoặc đường dẫn (mục 3.4.1) |
| Ghi chú | Điều thấy được khi khác mong đợi; mã lỗi BUG-xx; lý do BLOCKED; trình duyệt và đợt test nếu khác dòng R-01 |

| Mã TC | Mã yêu cầu | Tiêu đề | Ưu tiên | Kết quả | Bằng chứng | Ghi chú |
|---|---|---|---|---|---|---|
| AT-01 | PDF mục 5 bước 1 | Hai người dùng đăng ký mới trên hai trình duyệt (hoặc hai ta… | P1 | | | Chưa chạy |
| AT-02 | PDF mục 5 bước 2 | Hai người chat 1-1: tin nhắn đến realtime dưới 2 giây, hỗ tr… | P1 | | | Chưa chạy |
| AT-03 | PDF mục 5 bước 3 | Tạo một nhóm 3 người, nhắn tin nhóm; thêm và xóa một thành v… | P1 | | | Chưa chạy |
| AT-04 | PDF mục 5 bước 4 | Danh sách hội thoại hiển thị đúng số tin chưa đọc; sau khi đ… | P1 | | | Chưa chạy |
| AT-05 | PDF mục 5 bước 5 | Đăng xuất rồi đăng nhập lại: toàn bộ lịch sử tin nhắn còn ng… | P1 | | | Chưa chạy |
| AT-06 | PDF mục 5 bước 6 | Một tài khoản thứ ba (ngoài hội thoại 1-1) không đọc được nộ… | P1 | | | Chưa chạy |
| TC-01 | TK-01 | Đăng ký tài khoản hợp lệ | P1 | | | Chưa chạy |
| TC-02 | TK-01 | Đăng ký trùng tên đăng nhập (khác chữ hoa) | P1 | | | Chưa chạy |
| TC-03 | TK-01 | Tên đăng nhập sai định dạng; tên hiển thị trống | P2 | | | Chưa chạy |
| TC-04 | TK-02 | Biên quy tắc mật khẩu: 7 ký tự, toàn chữ, toàn số, đúng 8 ký tự | P1 | | | Chưa chạy |
| TC-05 | TK-02, NFR-02 | Mật khẩu lưu dạng băm, không lưu bản gốc | P1 | | | Chưa chạy |
| TC-06 | TK-03 | Đăng nhập đúng | P1 | | | Chưa chạy |
| TC-07 | TK-03 | Đăng nhập sai và để trống | P1 | | | Chưa chạy |
| TC-08 | TK-03, NFR-03 | Đăng xuất thì phiên cũ không dùng lại được | P1 | | | Chưa chạy |
| TC-09 | TK-03, NFR-03 | Token hết hạn thì không gửi được tin | P1 | | | Chưa chạy |
| TC-10 | TK-04 | Đổi mật khẩu thành công | P2 | | | Chưa chạy |
| TC-11 | TK-04, TK-02 | Đổi mật khẩu: sai mật khẩu cũ, mật khẩu mới yếu, bỏ trống | P2 | | | Chưa chạy |
| TC-12 | TK-05 | Sửa tên hiển thị | P2 | | | Chưa chạy |
| TC-13 | TK-05 | Biên tên hiển thị: trống, 50 và 51 ký tự | P2 | | | Chưa chạy |
| TC-14 | TK-06, NFR-09 | Tìm người không phân biệt hoa thường | P1 | | | Chưa chạy |
| TC-15 | TK-06 | Tìm người: quá ngắn, không có kết quả, tự tìm mình, ký tự đặc biệt | P2 | | | Chưa chạy |
| TC-16 | CH-01 | Mở hội thoại 1-1 nhiều lần không tạo trùng | P1 | | | Chưa chạy |
| TC-17 | CH-02, NFR-08 | Gửi tin nhiều dòng và tiếng Việt có dấu | P1 | | | Chưa chạy |
| TC-18 | CH-02 | Biên độ dài tin: 5.000 và 5.001 ký tự | P1 | | | Chưa chạy |
| TC-19 | CH-02 | Chặn tin rỗng; hiển thị mã HTML dưới dạng chữ | P2 | | | Chưa chạy |
| TC-20 | CH-03 | Biên lịch sử > 50 tin: tải theo từng trang 50 tin | P1 | | | Chưa chạy |
| TC-21 | CH-03, NFR-07 | Bền vững: khởi động lại máy chủ, dữ liệu còn nguyên | P1 | | | Chưa chạy |
| TC-22 | CH-06 | Danh sách hội thoại xếp theo tin mới nhất | P1 | | | Chưa chạy |
| TC-23 | NH-01 | Tạo nhóm 3 người | P1 | | | Chưa chạy |
| TC-24 | NH-01 | Tạo nhóm thiếu thành viên, thiếu tên, tên quá dài | P1 | | | Chưa chạy |
| TC-25 | NH-02 | Tin nhóm có tên và avatar người gửi | P1 | | | Chưa chạy |
| TC-26 | NH-03, NH-04 | Trưởng nhóm thêm rồi xóa thành viên, có tin hệ thống | P1 | | | Chưa chạy |
| TC-27 | NH-03 | Thành viên thường không quản lý được nhóm (403) | P1 | | | Chưa chạy |
| TC-28 | NH-03, NH-04 | Thành viên tự rời nhóm; trưởng nhóm không có nút rời | P2 | | | Chưa chạy |
| TC-29 | NH-04, TB-01 | 3 tin hệ thống đúng thứ tự, không tính vào chưa đọc | P2 | | | Chưa chạy |
| TC-30 | TB-01, CH-06 | Badge tăng realtime | P1 | | | Chưa chạy |
| TC-31 | TB-01 | Đọc xong badge về 0; thẻ không được chọn thì vẫn tính chưa đọc | P1 | | | Chưa chạy |
| TC-32 | TB-01 | Số chưa đọc giữ nguyên sau khi đăng nhập lại; tin của mình không tính | P2 | | | Chưa chạy |
| TC-33 | NFR-04, CH-03 | Người ngoài không đọc được hội thoại 1-1 | P1 | | | Chưa chạy |
| TC-34 | NFR-04, NH-03 | Người đã bị xóa không đọc được tin cũ | P1 | | | Chưa chạy |
| TC-35 | NFR-01 | Kết nối mã hóa HTTPS/WSS | P1 | | | Chưa chạy |
| TC-36 | NFR-05 | Hiệu năng: tin đến người nhận < 2 giây | P1 | | | Chưa chạy |
| TC-37 | NFR-06 | Hiệu năng: mở hội thoại 50 tin < 1,5 giây | P1 | | | Chưa chạy |
| TC-38 | NFR-08, NFR-12 | Tiếng Việt: hiển thị, tên có dấu, tìm chữ hoa có dấu | P1 | | | Chưa chạy |
| TC-39 | NFR-10 | Chạy trên 4 trình duyệt | P1 | | | Chưa chạy |
| TC-40 | NFR-11 | Giao diện co giãn theo màn hình | P2 | | | Chưa chạy |
| TC-41 | NFR-13 (khuyến khích) | Khả dụng: mất mạng 10 giây rồi tự kết nối lại; gửi lại tin lỗi | P3 | | | Chưa chạy |
| TC-42 | (tự đề xuất – UI A-01 đến A-03) | Dùng được bằng bàn phím | P3 | | | Chưa chạy |
| TC-43 | Phạm vi (HLD G-05) | Không có tính năng ngoài phạm vi MVP | P2 | | | Chưa chạy |
| TC-44 | CH-01 | Không mở được hội thoại với chính mình hoặc người không tồn tại | P2 | | | Chưa chạy |
| TC-45 | NH-02, NFR-04 | Người vừa bị xóa không nhận tin mới | P1 | | | Chưa chạy |
| TC-46 | TB-01, NH-03 | Người mới vào nhóm không bị tính tin cũ là chưa đọc | P2 | | | Chưa chạy |
| TC-47 | TB-01 | Biên badge trên 99 hiện "99+" | P2 | | | Chưa chạy |
| TC-48 | NFR-08, TK-06 | Tiếng Việt: tìm được tên gõ theo kiểu dấu tổ hợp (chuẩn hóa NFC) | P1 | | | Chưa chạy |
| TC-49 | NFR-04, NH-03 | Người ngoài không ghi, không sửa được hội thoại người khác | P1 | | | Chưa chạy |
| TC-50 | NH-03 | Trưởng nhóm không tự xóa được mình | P2 | | | Chưa chạy |
| TC-51 | NH-03 | Thêm người đã là thành viên | P2 | | | Chưa chạy |

#### 3.4.1 Quy ước lưu bằng chứng [TK; OQ-59]

| Loại | Nơi lưu | Đặt tên |
|---|---|---|
| Ảnh chụp màn hình | `docs/test-evidence/<mã đợt>/` trong repository | `<mã TC>-<trình duyệt>-<số>.png`, ví dụ `AT-02-chrome-1.png` |
| Nội dung Console (H1) | Dán vào `docs/test-evidence/<mã đợt>/console/<mã TC>.txt` | Không dán giá trị cookie `sid` hay mật khẩu |
| Nhật ký máy chủ, test tự động | `docs/test-evidence/<mã đợt>/logs/` | `<mã TC>.log`; không chứa mật khẩu hay chuỗi phiên (HLD G-06) |
| Video quay màn hình | Kho lưu trữ ngoài repository (dung lượng lớn) | Ghi đường dẫn vào cột "Bằng chứng"; tên tệp có mã đợt và commit |

Mỗi ảnh hoặc video phải thấy **thanh địa chỉ** (địa chỉ ứng dụng) và **ngày giờ** trên máy, để chứng minh là sản phẩm thật đang chạy.

### 3.5 Danh sách lỗi

Tại R-00b **chưa ghi nhận lỗi nào của sản phẩm**, vì chưa có sản phẩm. Danh sách trống **không** có nghĩa là sản phẩm không có lỗi.

| Mã BUG | Mức độ | Mô tả (kèm TC phát hiện) | Bước tái hiện | Trạng thái | Commit sửa |
|---|---|---|---|---|---|
| – | – | (chưa có) | – | – | – |

Mẫu ghi một lỗi (ví dụ minh họa cách điền, **không** phải lỗi thật):

> `BUG-01` · `Major` · "TC-18: dán 5.001 ký tự, nút Gửi vẫn bấm được; mong đợi nút bị khóa và hiện 'Tin nhắn vượt quá 5.000 ký tự.'" · "1. Đăng nhập an.nguyen. 2. Mở hội thoại với Trần Thị Bình. 3. Console: copy('ắ'.repeat(5001)). 4. Dán vào ô soạn tin." · `Mở` · (trống cho tới khi sửa)

Trạng thái lỗi: `Mở` → `Đã sửa` (ghi commit sửa) → `Đã kiểm lại` (chạy lại TC ở đợt mới, PASS) hoặc `Mở lại`.

**Thang mức độ** [TK; OQ-61]:

| Mức | Định nghĩa | Ảnh hưởng tới kết luận |
|---|---|---|
| Critical | Làm hỏng một bước AT; làm lộ dữ liệu cho người ngoài (NFR-04); làm mất dữ liệu | Chặn ĐẠT |
| Major | Sai một yêu cầu bắt buộc ở PDF mục 3 hoặc 4, nhưng còn cách đi vòng | Chặn ĐẠT nếu thuộc một cổng ở mục 3.3 |
| Minor | Sai câu chữ, tên nút, bố cục nhỏ; không ảnh hưởng chức năng | Không chặn; ghi vào rủi ro còn lại |

#### 3.5.1 Điểm lệch giữa các tài liệu – không phải lỗi sản phẩm

| Mã | Nội dung | Nơi cần sửa | Trạng thái |
|---|---|---|---|
| DOC-01 | SRS còn mã E-CH02-02 trong khi FRS đã bỏ | `02-srs.md` | Đã đóng (SRS bản 0.2) |
| DOC-02 | ERD viết kiểu dữ liệu theo PostgreSQL, HLD chọn SQLite | `06-erd.md` | Đã đóng (ERD bản 0.2) |
| DOC-03 | `10-ui-ux.md` vẫn ghi wireframe "chờ duyệt" (OQ-48) và `ui-design.html` "chưa tạo", trong khi tệp này đã có ở commit `350ad7a` | `10-ui-ux.md` | Đã đóng (`10-ui-ux.md` bản 0.2 ghi UI design bản 2.0; bảng duyệt 3.7.1 vẫn chưa điền) |
| DOC-04 | FRS-13 / SCR-07 khác `ui-design.html` ở cách đổi tên nhóm (biểu tượng sửa so với ô "Tên nhóm" + "Lưu") và cách thêm thành viên (nút "Thêm" so với bấm thẳng vào tên). `11-test-cases.md` v0.3 viết theo bản thiết kế. `ui-design.html` bản 2.0 vẫn giữ cách làm của bản thiết kế. | `03-frs.md` | Đã đóng (FRS bản 0.3 sửa theo bản thiết kế; OQ-70 đã chốt) |
| DOC-05 | Phần đầu các tài liệu 01–10 ghi "Draft" dù người giao việc đã xác nhận duyệt | Các tệp 01–10 | Mở (OQ-69) |
| DOC-06 | AT-06 bước 2 ghi địa chỉ `<URL>/#/hoi-thoai/<C1>`, nhưng ứng dụng dùng địa chỉ `<URL>/c/<C1>` (`BrowserRouter`, `client/src/App.tsx`). Phát hiện ở R-E2E-01 | `11-test-cases.md` AT-06 | Mở |
| DOC-07 | AT-01, AT-05 nói nút "Tài khoản"; nút thật hiện avatar và **tên hiển thị** của người dùng (ví dụ "Kiểm Thử B"), không có chữ "Tài khoản". Phát hiện ở R-E2E-01 | `11-test-cases.md` AT-01, AT-05 | Mở |
| DOC-08 | AT-AD bước 7 mong đợi tin ghi "còn 1 phút". Với `ANON_MESSAGE_TTL_SECONDS=60`, tin vừa gửi còn dưới 60 giây nên ứng dụng ghi "còn dưới 1 phút" – đúng. Phát hiện ở R-E2E-01 | `11-test-cases.md` mục 3.9.8 | Mở |
| DOC-09 | AT-AD bước 2 nói "dải cảnh báo vàng"; dải cảnh báo thật có nền xám nhạt và biểu tượng ⚠. Phát hiện ở R-E2E-01 | `11-test-cases.md` mục 3.9.8 hoặc `10-ui-ux.md` | Mở |

### 3.6 Số đo hiệu năng thực tế [PDF mục 4; TC mục 3.5]

**Chưa có số đo nào.** Các ô để trống có chủ đích. Ghi **từng** lần đo; không làm tròn theo hướng có lợi; không bỏ lần đo xấu.

**M1 – tin đến người nhận (ngưỡng < 2.000 ms; ≥ 20 lần, gồm cả 1-1 và nhóm):**

| Điều kiện | Giá trị |
|---|---|
| Đợt / commit | |
| Loại mạng | `<mạng nội bộ / qua Internet>` (OQ-53) |
| Cách đo | `<M1-a quay màn hình … khung/giây / M1-b Console>` |
| Trình duyệt người gửi / người nhận; cấu hình máy | |

| Lần | Tin | 1-1 / nhóm | Thời gian (ms) | < 2.000 ms? |
|---|---|---|---|---|
| 1 | Đo 01 | | | |
| 2 | Đo 02 | | | |
| 3 | Đo 03 | | | |
| 4 | Đo 04 | | | |
| 5 | Đo 05 | | | |
| 6 | Đo 06 | | | |
| 7 | Đo 07 | | | |
| 8 | Đo 08 | | | |
| 9 | Đo 09 | | | |
| 10 | Đo 10 | | | |
| 11 | Đo 11 | | | |
| 12 | Đo 12 | | | |
| 13 | Đo 13 | | | |
| 14 | Đo 14 | | | |
| 15 | Đo 15 | | | |
| 16 | Đo 16 | | | |
| 17 | Đo 17 | | | |
| 18 | Đo 18 | | | |
| 19 | Đo 19 | | | |
| 20 | Đo 20 | | | |
| | **Lớn nhất / trung bình** | | | |

**M2 – mở hội thoại có 120 tin, hiện 50 tin mới nhất (ngưỡng < 1.500 ms; ≥ 10 lần):**

| Lần | M2-a: "Finish" (ms) | M2-a: cột "Time" của yêu cầu `messages` (ms) | M2-b: quay màn hình (ms, nếu đo) | < 1.500 ms? |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |
| 6 | | | | |
| 7 | | | | |
| 8 | | | | |
| 9 | | | | |
| 10 | | | | |
| **Lớn nhất** | | | | |

Kết luận hiệu năng hiện tại: **chưa đo**.

### 3.7 Rủi ro còn lại và khuyến nghị

| Mã | Rủi ro | Mức | Khuyến nghị |
|---|---|---|---|
| RR-01 | Chưa có mã nguồn; thời gian làm bài theo đề là 13–14/11/2026 | Cao | Làm theo lát cắt VS-1 → VS-5 (US mục 3.1); chạy AT tương ứng ngay sau mỗi lát cắt, không đợi tới cuối |
| RR-02 | Kiểm tra quyền người ngoài (AT-06) dễ bị sót ở một API hay một sự kiện realtime | Cao | Viết test tự động T-SEC-01 → T-SEC-06 **đầu tiên**; T-SEC-02 (gửi tin qua kênh realtime) không làm bằng tay được |
| RR-03 | Chưa chốt môi trường có HTTPS; đo qua Internet có thể không phản ánh "mạng nội bộ" | Trung bình | Chốt OQ-36, OQ-53; ghi rõ loại mạng khi đo. Chỉ chạy được localhost thì G-NFR-01 sẽ BLOCKED và kết luận là "CHƯA KẾT LUẬN ĐƯỢC". |
| RR-04 | Không có Safari thật thì G-NFR-09 BLOCKED | Trung bình | Chuẩn bị máy Mac hoặc iPhone (OQ-54) |
| RR-05 | Sản phẩm thật đặt tên nút, đường dẫn khác bản thiết kế thì bước test phải sửa | Thấp | Lập trình theo đúng `ui-design.html` (DOC-04 đã đóng) |
| RR-06 | Người tự kiểm tra lại không có quyền mở CSDL thì không làm được TC-05, TC-09, TC-20, TC-37, TC-47 | Trung bình | Nhóm chuẩn bị sẵn S1 trên môi trường nghiệm thu và cấp quyền mở CSDL test (OQ-55, OQ-72) |

### 3.8 Các hoạt động kiểm tra khác – **không phải kiểm thử sản phẩm**

Các lần chạy thử dưới đây kiểm tra **câu lệnh và thiết kế** trên dữ liệu tạm, để minh bạch. Chúng **không** được tính PASS cho TC, AT hay cổng nào.

| Ngày | Nội dung chạy thử | Nơi ghi | Tính vào nghiệm thu? |
|---|---|---|---|
| 14/11/2026 | Ràng buộc và truy vấn mẫu Q1–Q5 của ERD trên PostgreSQL 16 tạm | `06-erd.md` mục 3.8 | Không |
| 14/11/2026 | Mô hình ERD trên SQLite | `08-high-level-design.md` mục 3.7.3 | Không |
| 14/11/2026 | Migration SQLite `001_init.sql`; quy tắc kiểm tra dữ liệu tiếng Việt | `09-detailed-design.md` mục 3.3, 3.10 | Không |
| 14/11/2026 15:45 | Câu lệnh S0–S5 trên CSDL tạm tạo từ migration LLD (SQLite 3.53): S1 tạo đủ 120 tin đúng thứ tự, `unread` của người nhận = 100; S2 trả `$argon2id$` với dữ liệu giả; S3 làm mọi phiên hết hiệu lực; S4, S5 đếm đúng | `11-test-cases.md` mục 3.1.4 | Không |
| 14/11/2026 15:45 | Kiểm tra cú pháp đoạn lệnh Console H1–H3; kiểm tra dữ liệu D-5000 (`ắ` là 1 ký tự) và D-NFC (chuẩn hóa thành `Bình`) bằng Node.js | `11-test-cases.md` mục 3.1.3, 3.1.5 | Không |
| 14/11/2026 | Tỉ lệ tương phản màu theo công thức WCAG | `10-ui-ux.md` mục 3.11.1 | Không (tính toán, không đo trên sản phẩm) |

### 3.9 Phần mở rộng AD – kết quả kiểm thử tự động (đợt R-AD-01)

AD là phần mở rộng (Could), **không** thuộc cổng nghiệm thu MVP (mục 3.3). Kết quả ở mục này là điều kiện gộp nhánh AD (SRS OQ-81; `11-test-cases.md` mục 3.9: FAIL một test AD-1 thì không gộp).

#### 3.9.1 Lệnh đã chạy và kết quả

Tất cả các lệnh dưới đây chạy tại commit `3acddd5`. Mã nguồn ứng dụng ở commit này giống hệt `d12a34a`; commit `3acddd5` chỉ thêm và sửa tệp test.

| # | Lệnh | Kết quả |
|---|---|---|
| 1 | `npm ci`, `cp .env.example .env` | Thành công |
| 2 | `npm test`, gói `shared` | 2 tệp, **40/40 PASS** (AD: `anon.test.ts` 17/17) |
| 3 | `npm test`, gói `server` (SQLite) | 26 tệp (25 chạy, 1 bỏ qua): **225 PASS, 0 FAIL, 4 bỏ qua**. 4 test bỏ qua là test nhiều máy chủ (`multi-instance`), chỉ chạy khi có `TEST_REDIS_URL` |
| 4 | `npm test`, gói `client` | 10 tệp, **62/62 PASS** (AD: 3 tệp, 25/25) |
| 5 | `npm run typecheck` | PASS, không lỗi kiểu |
| 6 | `npm run build` | PASS (`client/dist/`, gói JS 370 kB) |
| 7 | `node scripts/build-vercel-function.mjs` | PASS: tạo được `server/dist/vercel.mjs` (3,9 MB). Chỉ để xác nhận đóng gói không hỏng. **Không** chạy migration của Vercel và **không** triển khai |
| 8 | `TEST_DATABASE_URL=… TEST_REDIS_URL=… npm test -w server` (PostgreSQL 16.15 + Redis 7.0.15 cục bộ) | 26 tệp: **229/229 PASS**, gồm cả 4 test nhiều máy chủ dùng chung Redis adapter |

Riêng các tệp test máy chủ của AD đều PASS trên cả SQLite và PostgreSQL:

| Tệp | Số test |
|---|---|
| `anon-groups` | 12 |
| `anon-invites` | 14 |
| `anon-messages` | 22 |
| `anon-owner` | 11 |
| `realtime/anon` | 7 |
| `anon-anonymity` | 3 |
| `anon-outsider` | 3 |
| `anon-identity-sweep` | 1 |
| `anon-aliases` | 4 |
| `anon-purge-wiring` | 1 |
| **Tổng** | **78** |

Ngoài 78 test này, `config.test.ts` (10 test) và `migrate.test.ts` (2 test) có kèm phần kiểm tra của AD.

#### 3.9.2 Bảng số liệu AD

| Nhóm | Tổng | PASS | FAIL | BLOCKED | Chưa chạy | Tỷ lệ PASS |
|---|---|---|---|---|---|---|
| T-AD mức AD-1, phần tự động | 29 | 29 | 0 | 0 | 0 | 100% |
| T-AD mức AD-2, phần tự động | 25 | 25 | 0 | 0 | 0 | 100% |
| T-AD-E2E-01 (Playwright) | 1 | | | | 1 | Chưa tính được: **chưa có E2E tự động** |
| Phần bằng tay của T-AD (loại TC) | 31 | | | | 31 | Chưa tính được |
| Kịch bản AT-AD (11 bước) | 1 | | | | 1 | Chưa tính được (bằng tay). Bản chạy bằng Chrome tự động trên local: 11/11 bước ĐẠT, mục 3.10.3 |

Trạng thái từng T-AD và tệp test tương ứng: `11-test-cases.md` mục 3.9.10.

#### 3.9.3 Việc đã làm trong đợt này

- Đối chiếu R-AD-01..33 (gồm R-AD-12a) ↔ T-AD-xx ↔ tệp test:
  - Không còn quy tắc nào thiếu test tự động.
  - Gắn mã T-AD-21, T-AD-38, T-AD-39 vào test đã có nhưng chưa gắn mã.
- Chạy helper R-AD-14 (`expectNoIdentity`) trên **toàn bộ** API và sự kiện AD bằng tệp mới `anon-identity-sweep.test.ts`. Phạm vi quét:
  - đủ 19 API, kể cả phản hồi lỗi 400, 403, 404, 409, 429;
  - ack của `anon:send`;
  - đủ 9 sự kiện máy chủ → client;
  - đủ 5 mẫu tin hệ thống S-AD-01..05, qua B5 của từng thành viên và qua `anon:message_new`.

  Kết quả: **không phát hiện rò rỉ danh tính nào**. Nhật ký máy chủ không chứa tên nhóm, nội dung tin, biệt danh hay tên người dùng (R-AD-15).
- Thêm test tĩnh `anon-purge-wiring.test.ts`: bộ hẹn giờ dọn tin chỉ được bật ở `index.ts`; không bật ở `vercel.ts` và `server.ts` (R-AD-19b).

#### 3.9.4 Lỗi phát hiện

Không có lỗi sản phẩm. Có một lần FAIL khi viết test mới, do chính test đếm sai: tin rỗng bị từ chối thì không được tính vào giới hạn 10 tin/phút. Đã sửa test; mã nguồn không đổi.

#### 3.9.5 Rủi ro còn lại của AD

| Mã | Rủi ro | Mức | Khuyến nghị |
|---|---|---|---|
| RR-AD-T1 | **Chưa có E2E tự động trong bộ test của dự án.** Ở đợt R-E2E-01 (mục 3.10), AT-AD đã chạy trên Chrome thật bằng kịch bản Playwright để ngoài bộ test (`docs/test-evidence/R-E2E-01/scripts/`), chưa đưa vào `npm test` hay CI | Thấp (trước đây: Trung bình) | Nhóm chạy lại AT-AD bằng tay trên môi trường nghiệm thu; nếu muốn E2E chạy thường xuyên thì đưa kịch bản vào dự án ở một nhiệm vụ riêng |
| RR-AD-T2 | Trên Vercel chỉ có dọn tin lớp (a). Tin hết hạn của nhóm không ai thao tác vẫn nằm trong CSDL cho tới lần gọi API kế tiếp của nhóm đó. Tin này vẫn **không** được trả về (R-AD-18) | Trung bình | Đã ghi ở FRS RR-AD-06. Nếu cần xóa đúng hạn trên Vercel thì phải có cơ chế hẹn giờ riêng; đây là thay đổi thiết kế, cần quyết định riêng |
| RR-AD-T3 | Bản sao lưu và lịch sử khôi phục của PostgreSQL (Neon) có thể còn tin đã xóa | Trung bình | Ngoài phạm vi theo đặc tả, đã ghi ở FRS RR-AD-05 (BRD R-12); nếu triển khai thật thì nói rõ điều này với người dùng |
| RR-AD-T4 | Trưởng nhóm có thể đoán biệt danh của người vừa được duyệt, nhờ tin "… đã tham gia nhóm" xuất hiện ngay sau đó | Thấp | **Đã chấp nhận** (R-AD-27; FRS RR-AD-01, RR-AD-02) |
| RR-AD-T5 | Test trên PostgreSQL chạy với PostgreSQL 16.15 cục bộ, không phải Neon; chưa kiểm độ trễ mạng, giới hạn kết nối và chế độ pooler của Neon; chưa có CI tự chạy bộ test PostgreSQL. Ở R-E2E-01 đã thử thêm migration `002_anon.sql` trên một CSDL PostgreSQL cục bộ đang có dữ liệu bản 001 (mục 3.10.1) | Trung bình | Tạo nhánh dự phòng Neon trước khi deploy; xem Build Logs có dòng `Đã chạy migration: 002_anon.sql` |

### 3.10 Đợt R-E2E-01 – chạy AT-01..06 và AT-AD bằng Chrome tự động (16/11/2026)

Commit: `1f41a8b` (nhánh `feat/ad-nhom-an-danh`, đã gộp `main` tại `72b8617`). Người chạy: Claude, theo yêu cầu của Nhóm 1. Bằng chứng: `docs/test-evidence/R-E2E-01/` (ảnh `shots/`, nhật ký `logs/`, kịch bản `scripts/`).

#### 3.10.1 Test tự động và migration

| # | Lệnh | Kết quả |
|---|---|---|
| 1 | `npm run typecheck` | PASS |
| 2 | `npm test` (SQLite) | shared 40/40, server 225 PASS + 4 bỏ qua (cần Redis), client 62/62 |
| 3 | `TEST_DATABASE_URL=… TEST_REDIS_URL=… npm test -w server` (PostgreSQL 16 + Redis cục bộ) | **229/229 PASS** |
| 4 | `npm run build`; `node scripts/build-vercel-function.mjs` | PASS |
| 5 | Mô phỏng CSDL production: PostgreSQL có sẵn `001_init.sql`, 2 người dùng, 1 hội thoại, 1 tin; chạy `migrate.ts --vercel` với `VERCEL_ENV=production` hai lần | Lần 1: `Đã chạy migration: 002_anon.sql`; dữ liệu cũ còn nguyên; có đủ 5 bảng `anon_*`. Lần 2: `CSDL đã ở phiên bản mới nhất` |

#### 3.10.2 AT-01..06 (6 bước nghiệm thu MVP)

Cách chạy: Google Chrome headless điều khiển bằng Playwright, 3 ngữ cảnh trình duyệt độc lập (W1, W2, W3 – tương đương 3 cửa sổ ở mục 3.1.6 của `11-test-cases.md`), làm đúng các bước bấm trong bảng AT. Dữ liệu: `test.a160748`, `test.b160748` đăng ký mới; `chi.le`, `dung.pham`, `em.vo` tạo sẵn qua API.

| Bước | Điểm kiểm | Kết quả | Bằng chứng |
|---|---|---|---|
| AT-01 | Đăng ký hiện "Đăng ký thành công. Vui lòng đăng nhập."; tên đăng nhập điền sẵn; vào màn hình chính (×2 cửa sổ) | 4/4 ĐẠT | `AT-01-W1.png`, `AT-01-W2.png` |
| AT-02 | W2 thấy hội thoại mới không cần tải lại; D-VN đúng từng ký tự; trả lời hiện ở W1; 5 tin `Đo 01`→`Đo 05` | 4/4 ĐẠT. Độ trễ 5 tin: 39, 60, 41, 33, 45 ms | `AT-02-W1.png`, `AT-02-W2.png` |
| AT-03 | "Đã chọn: 2 người"; "3 thành viên"; W2 thấy nhóm không tải lại; tin có tên người gửi; "Thành viên (4)"; tin hệ thống thêm; hộp xác nhận xóa; "Thành viên (3)"; tin hệ thống xóa | 9/9 ĐẠT | `AT-03-W1.png`, `AT-03-W2.png` |
| AT-04 | Dòng "Kiểm Thử A" có badge 3, trích "Ba"; tiêu đề thẻ "(3) Chat nội bộ"; sau khi đọc badge về 0, tiêu đề "Chat nội bộ" | 4/4 ĐẠT | `AT-04a-W2.png`, `AT-04b-W2.png` |
| AT-05 | Đăng xuất về trang Đăng nhập; đăng nhập lại còn đủ 10 tin 1-1, đúng thứ tự, đúng dấu; nhóm còn 2 tin hệ thống | 4/4 ĐẠT | `AT-05-W2.png` |
| AT-06 | em.vo không thấy hội thoại A–B; mở `/c/<C1>` hiện "Không tìm thấy hội thoại hoặc bạn không có quyền truy cập."; API trả `CONVERSATION_NOT_FOUND`, giống hệt id 999999; 10 giây không nhận gì khi W1 gửi `Tin bí mật AT06` | 5/5 ĐẠT | `AT-06a-W3.png`, `AT-06b-W3.png` |

**Tổng: 30/30 điểm kiểm ĐẠT.** Nhật ký: `logs/mvp.log`.

#### 3.10.3 AT-AD (`11-test-cases.md` mục 3.9.8)

Cửa sổ 1 = `an.nguyen` (A), Cửa sổ 2 = `binh.tran` (B), Cửa sổ 3 = `chi.le` (C).

| Bước | Kết quả | Ghi chú |
|---|---|---|
| 1 | ĐẠT | `.env` có `ANON_MESSAGE_TTL_SECONDS=60`; `npm run dev` chạy bình thường |
| 2 | ĐẠT | Hộp "Bạn đã tham gia nhóm «Hội trà chiều» với biệt danh …"; "Bạn là …"; dải cảnh báo có (nền xám, xem DOC-09) |
| 3 | ĐẠT | "Đã gửi lời mời." |
| 4 | ĐẠT | B thấy "Lời mời (1)", đồng ý, thấy biệt danh của mình; A thấy "… đã tham gia nhóm" |
| 5 | ĐẠT | "Đã gửi đề xuất tới trưởng nhóm."; A thấy "Yêu cầu chờ duyệt (1)"; màn hình duyệt chỉ có tên người được mời, không cho biết ai đề xuất |
| 6 | ĐẠT | Lời mời của C chỉ có tên nhóm và "Bạn được mời vào nhóm ẩn danh" |
| 7 | ĐẠT | A và C thấy "Chào cả nhà 🍀" kèm biệt danh, không thấy "Bình"; B thấy "Bạn". Tin ghi "còn dưới 1 phút" thay vì "còn 1 phút" – đúng với thời hạn 60 giây, lệch câu chữ của tài liệu (DOC-08) |
| 8 | ĐẠT | Sau 65 giây tin biến mất ở cả 3 cửa sổ, không cần bấm gì |
| 9 | ĐẠT | B thấy "Bạn đã trở thành trưởng nhóm."; C chỉ thấy "Trưởng nhóm đã được chuyển giao" |
| 10 | ĐẠT | C thấy "Nhóm ẩn danh «Hội trà chiều» đã bị giải tán." và nhóm biến mất khỏi danh sách |
| 11 | Không chạy | Bước dọn `.env`, không phải điểm kiểm |

Kiểm tra thêm (R-AD-14): kịch bản thu mọi phản hồi `/api/anon-*` và khung WebSocket mà A và C nhận được, rồi tìm `binh.tran` / `Bình Trần`.
- C (thành viên thường): 40 gói, **không có**.
- A (trưởng nhóm): 46 gói, **có 1 gói** là phản hồi B9 khi A mời B: `{"invite":{…,"invitee":{"displayName":"Bình Trần"}}}`. Đây là **ngoại lệ đã thiết kế** (R-AD-08, kiểu `AnonInviteForOwner`): trưởng nhóm biết mình mời ai. Không có gói nào gắn tên thật với tin nhắn hay biệt danh. Nội dung gói lưu ở `logs/leak-A.txt`.

Nhật ký: `logs/atad.log`.

#### 3.10.4 Giới hạn của đợt này

- **Không phải test bằng tay.** Chrome do máy điều khiển kiểm được luồng và nội dung hiển thị, nhưng ảnh chụp không có thanh địa chỉ và đồng hồ như quy ước mục 3.4.1.
- **Chạy trên local `http`**, không phải môi trường nghiệm thu `https`: chưa kiểm G-NFR-01 (`wss://`), cookie `Secure`, hạ tầng nhiều instance trên Vercel. Số đo độ trễ là trên cùng một máy, **không** dùng cho mục 3.6.
- Chỉ có Chrome; chưa chạy Edge, Firefox, Safari (TC-39).
- ⇒ **Không** điền PASS vào bảng mục 3.2, 3.3, 3.4 và không kết luận cổng nghiệm thu. Đợt R-01 làm bằng tay trên tên miền production vẫn cần thiết.

## 4. Bảng truy vết yêu cầu

| Mã yêu cầu | Test (TC / AT) | Cổng | Trạng thái tại R-00b |
|---|---|---|---|
| TK-01 | TC-01 → TC-03, AT-01 | G-AT-01 | Chưa chạy |
| TK-02 | TC-04, TC-05, TC-11, AT-01 | G-AT-01, G-NFR-02 | Chưa chạy |
| TK-03 | TC-06 → TC-09, AT-01, AT-05 | G-AT-01, G-AT-05, G-NFR-03 | Chưa chạy |
| TK-04 | TC-10, TC-11 | – | Chưa chạy |
| TK-05 | TC-12, TC-13 | – | Chưa chạy |
| TK-06 | TC-14, TC-15, TC-48 | G-NFR-08 | Chưa chạy |
| CH-01 | TC-16, TC-44, AT-02 | G-AT-02 | Chưa chạy |
| CH-02 | TC-17 → TC-19, AT-02 | G-AT-02 | Chưa chạy |
| CH-03 | TC-20, TC-21, TC-33, TC-34, AT-05 | G-AT-05, G-NFR-07 | Chưa chạy |
| CH-06 | TC-22, TC-30, AT-04 | G-AT-04 | Chưa chạy |
| NH-01 | TC-23, TC-24, AT-03 | G-AT-03 | Chưa chạy |
| NH-02 | TC-25, TC-45, AT-03 | G-AT-03 | Chưa chạy |
| NH-03 | TC-26 → TC-28, TC-34, TC-49 → TC-51, AT-03 | G-AT-03 | Chưa chạy |
| NH-04 | TC-26, TC-28, TC-29, AT-03 | G-AT-03 | Chưa chạy |
| TB-01 | TC-29 → TC-32, TC-46, TC-47, AT-04 | G-AT-04 | Chưa chạy |

Cả 15 mã MVP đều có test và cổng tương ứng. **Chưa** mã nào có bằng chứng đạt.

## 5. ASSUMPTIONS / OPEN QUESTIONS

### 5.1 Câu hỏi cần quyết định

| Mã | Câu hỏi | Ảnh hưởng | Giả định tạm đang áp dụng |
|---|---|---|---|
| OQ-58 | Nhóm có kết quả chạy thật nào **chưa đưa vào repository** không (mã nguồn, bản demo, video ở nơi khác)? | Toàn bộ mục 3.2 → 3.6 | **Không có.** Báo cáo chỉ dựa trên repository tại commit `350ad7a`. Có kết quả thật thì cung cấp để mở đợt R-01. |
| OQ-59 | Lưu bằng chứng ở đâu? | Mục 3.4.1 | Ảnh, Console, log trong `docs/test-evidence/`; video ở kho ngoài |
| OQ-60 | Ai ký xác nhận kết quả nghiệm thu? | Mục 3.3 | Giảng viên; nhóm tự chạy đợt nội bộ trước |
| OQ-61 | Lỗi mức nào chặn kết luận ĐẠT? | Mục 3.3, 3.5 | Critical luôn chặn; Major chặn nếu thuộc một cổng; Minor không chặn |
| OQ-62 | Sửa lỗi xong có phải chạy lại toàn bộ AT trên commit mới không? | Mục 3.1 | Có |

### 5.2 Câu hỏi kế thừa có ảnh hưởng tới báo cáo

| Mã | Nội dung | Giả định |
|---|---|---|
| OQ-36, OQ-37 (HLD) | Môi trường demo; HTTPS của Codespaces | Chưa có môi trường; G-NFR-01 chưa chạy |
| OQ-53 (TC) | Đo trong mạng nội bộ hay qua Internet | Ghi rõ loại mạng ở mục 3.6 |
| OQ-54 (TC) | Có Safari thật không | Không có thì G-NFR-09 BLOCKED |
| OQ-56 (TC) | Hiệu năng đạt khi **mọi** lần đo dưới ngưỡng | Áp dụng ở mục 3.3 |
| OQ-69, OQ-70 (TC) | Trạng thái duyệt tài liệu; lệch FRS và bản thiết kế | DOC-03, DOC-04, DOC-05 |
| OQ-71 (TC) | Người ngoài nhận 404, không phải 403 | Người ngoài nhận 403 thì ghi FAIL |

### 5.3 Lựa chọn của tài liệu này [TK]

| Mã | Giả định | Vị trí |
|---|---|---|
| RP-01 | R-00, R-00b là kiểm tra hiện trạng, không phải đợt chạy test | Mục 3.1 |
| RP-02 | Mỗi đợt test gắn với một commit; sửa lỗi xong mở đợt mới | Mục 3.1 |
| RP-03 | Hai nhóm cổng độc lập G-AT và G-NFR; ba mức kết luận ĐẠT / CHƯA ĐẠT / CHƯA KẾT LUẬN ĐƯỢC | Mục 3.3 |
| RP-04 | Quy ước lưu bằng chứng | Mục 3.4.1 |
| RP-05 | Thang mức độ lỗi và vòng đời trạng thái lỗi | Mục 3.5 |
| RP-06 | Tách các lần chạy thử thiết kế khỏi kết quả nghiệm thu | Mục 3.8 |

> Báo cáo này **không** chứa kết quả PASS, số đo hay ảnh chụp sản phẩm nào. Mọi con số ở mục 3.2 là số **đếm test đã định nghĩa** trong `11-test-cases.md`, không phải kết quả chạy.

## 6. Lịch sử thay đổi

| Phiên bản | Ngày | Nội dung thay đổi | Người thực hiện |
|---|---|---|---|
| 0.0 | 2026-11-13 | Tạo khung tài liệu trống | Nhóm 1 |
| 0.1 | 2026-11-14 | Lập báo cáo đợt R-00: repository chưa có mã nguồn; 51 test thủ công đều chưa chạy; kết luận "Không đủ căn cứ"; tạo khung cổng nghiệm thu, danh sách lỗi, bảng số đo hiệu năng, quy ước bằng chứng | Nhóm 1 – vai trò QA |
| 0.2 | 2026-11-14 | Đóng DOC-01, DOC-02. Thêm TC-46. Phạm vi đợt sau là 52 test. Không có kết quả chạy mới. | Nhóm 1 – vai trò QA |
| 0.3 | 2026-11-14 | Sắp lại theo skill `sdlc-testing`: tóm tắt các đợt (ngày, commit, người test, môi trường, kết luận); bảng số liệu PASS / FAIL / BLOCKED / chưa chạy và bảng AT theo từng trình duyệt; bảng kết quả chi tiết theo cột Kết quả / Bằng chứng / Ghi chú, để trống cột Kết quả; danh sách lỗi theo cột Mã BUG / Mức độ / Mô tả / Bước tái hiện / Trạng thái / Commit sửa, kèm mẫu ghi; bảng số đo M1 (20 dòng) và M2 (10 dòng) để điền; thêm hướng dẫn cho người tự kiểm tra lại. Kiểm tra hiện trạng lại ở đợt R-00b, commit `350ad7a`: vẫn chưa có mã nguồn. Đồng bộ với `11-test-cases.md` v0.3: 57 test (38 P1, 17 P2, 2 P3), cổng G-NFR-03/04/08 thêm TC-09, TC-49, TC-48. Thêm DOC-03 (cập nhật), DOC-04, DOC-05, RR-06; ghi lại lần chạy thử S0–S5 và H1–H3. Đổi kết luận "Không đủ căn cứ" thành "Chưa kết luận được". Không có kết quả chạy nào. | Nhóm 1 – vai trò QA |
| 0.4 | 2026-11-14 | `ui-design.html` lên bản 2.0 (bỏ xác thực hai bước). Đóng DOC-03; cập nhật DOC-04 (vẫn mở). Không có kết quả chạy nào. | Nhóm 1 |
| 0.5 | 2026-11-14 | Đóng DOC-04: FRS bản 0.3 sửa theo bản thiết kế (OQ-70). Không có kết quả chạy nào. | Nhóm 1 |
| 0.6 | 2026-11-15 | Thêm đợt R-AD-01: kết quả chạy thật các bộ test tự động tại commit `3acddd5`. Phạm vi: `npm test`, typecheck, build, đóng gói hàm Vercel, bộ test máy chủ trên PostgreSQL + Redis. Thêm mục 3.9 (kết quả AD, bảng số liệu AD, việc đã làm, rủi ro RR-AD-T1..T5). Ghi chú mục 3.1.1 đã cũ. Phần MVP vẫn chưa có đợt chạy bằng tay; không điền PASS cho TC hay AT nào. | Nhóm 1 – vai trò QA (chạy bằng Claude Code) |
| 0.7 | 2026-11-16 | Thêm đợt R-E2E-01 (mục 3.10) tại commit `1f41a8b`: test tự động trên SQLite và PostgreSQL + Redis; thử migration `002_anon.sql` trên CSDL đang có dữ liệu; AT-01..06 (30/30 điểm kiểm) và AT-AD (11/11 bước) chạy bằng Chrome tự động trên local; bằng chứng ở `docs/test-evidence/R-E2E-01/`. Thêm DOC-06..DOC-09; hạ mức RR-AD-T1; cập nhật RR-AD-T5. Không điền PASS vào cổng nghiệm thu (mục 3.10.4). | Nhóm 1 – vai trò QA (chạy bằng Claude) |
