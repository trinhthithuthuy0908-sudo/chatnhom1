# 10 - UI/UX Specification + Wireframes

| Mục | Nội dung |
|---|---|
| Dự án | Ứng dụng chat nội bộ (MVP) – Nhóm 1 |
| Tệp | `docs/10-ui-ux.md` |
| Tệp đi kèm | `docs/wireframes/wireframe.html` (wireframe **bản 0.2**); `docs/ui-design/ui-design.html` (UI design **bản 2.1** – mục 3.14) |
| Phiên bản | 0.5 |
| Ngày | 2026-11-15 |
| Người soạn | Nhóm 1 – vai trò Designer/BA (họ tên thành viên: chưa cung cấp) |
| Người duyệt | Chưa xác định (BRD OQ-04) |
| Trạng thái | Draft. Không áp dụng bước ký duyệt wireframe (OQ-48). UI design bản 2.1 đã tạo, gồm cả phần AD (SC-10 đến SC-17). |

> **Ký hiệu nguồn dùng trong tài liệu**
> - **[PDF]**: nội dung do đề bài của giảng viên quy định. Đây là nguồn duy nhất cho yêu cầu nghiệp vụ.
> - **[SRS] / [FRS] / [UC] / [US] / [HLD] / [LLD]**: kế thừa từ các tài liệu 02–05, 08, 09, gồm cả các giả định đã ghi trong đó.
> - **[QĐ-AD]**: quyết định ngày 15/11/2026 đưa phần mở rộng AD – Nhóm chat ẩn danh vào phạm vi (BRD v0.4; FRS v0.4 mục 3.6, 3.8–3.11; LLD v0.6 mục 3.14). Giao diện AD ở mục 3.16.
> - **[TK]**: lựa chọn thiết kế mới của tài liệu này, chưa được xác nhận. Danh sách đầy đủ ở mục 5.3.

## 1. Mục đích

Tài liệu này mô tả ứng dụng **trông như thế nào và dùng ra sao**:

- có những màn hình nào, đi từ màn hình này sang màn hình kia ra sao;
- mỗi màn hình có những trạng thái nào (đang tải, trống, lỗi, có tin chưa đọc…);
- màu sắc, cỡ chữ, khoảng cách và quy tắc cho từng thành phần giao diện;
- yêu cầu hỗ trợ người dùng bàn phím, người nhìn kém, và chữ tiếng Việt có dấu.

Thiết kế đi qua hai bước (không có bước ký duyệt riêng – mục 3.7.1):

1. **Wireframe** (bản phác thảo đen trắng, tệp `wireframe.html`): chỉ để duyệt **bố cục**, tức thành phần nào nằm ở đâu. Chưa quan tâm màu sắc.
2. **UI design** (bản thiết kế hoàn chỉnh, tệp `ui-design.html`): áp dụng đúng bộ quy chuẩn ở mục 3.11 và 3.12 lên bố cục của wireframe.

Đề bài không quy định giao diện cụ thể. Đề bài chỉ yêu cầu: chạy trên web, co giãn theo kích thước màn hình (responsive), giao diện tiếng Việt, và các chức năng ở mục 3 [PDF mục 1, 2, 3, 4]. Vì vậy mọi quyết định về bố cục và hình thức trong tài liệu này đều là lựa chọn thiết kế [TK], cần nhóm duyệt.

## 2. Nguồn tham chiếu và phạm vi

### 2.1 Nguồn tham chiếu

| Mã | Tài liệu | Tình trạng khi soạn | Cách sử dụng |
|---|---|---|---|
| REF-01 | PDF đề bài, 5 trang | Đã đọc toàn văn | Chức năng bắt buộc; yêu cầu web responsive, giao diện tiếng Việt, Unicode |
| REF-02 | `docs/03-frs.md` bản 0.1 | Draft | 9 màn hình SCR-01 đến SCR-09; quy tắc giao diện UI-01 đến UI-12; danh mục thông báo E- và I- (mục 3.6); bảng thành phần màn hình (mục 3.4) |
| REF-03 | `docs/04-use-cases.md` bản 0.2, `docs/05-user-stories.md` bản 0.1 | Draft | Mã use case UC-01 đến UC-18; 6 bước nghiệm thu AT-01 đến AT-06; tiêu chí chấp nhận |
| REF-04 | `docs/08-high-level-design.md`, `docs/09-detailed-design.md` bản 0.1 | Draft | Kênh realtime; các sự kiện `unread:update`, `conversation:removed`, `session:ended`; trạng thái "Gửi lỗi" |

Các mã màn hình **SC-xx** trong tài liệu này trùng số với **SCR-xx** của FRS: SC-01 ≡ SCR-01, …, SC-09 ≡ SCR-09. Nhờ vậy truy vết sang FRS được ngay. Các trạng thái của từng màn hình được đánh mã riêng là **ST-xx** (mục 3.6).

### 2.2 Phạm vi

- **Trong phạm vi:** giao diện cho 15 mã MVP. Gồm:
  - bố cục cho máy tính và điện thoại, đều chạy trên **trình duyệt web**, không phải ứng dụng cài trên điện thoại;
  - các trạng thái phụ (trống, đang tải, lỗi, mất kết nối, gửi lỗi, có tin chưa đọc, phiên hết hạn);
  - bộ quy chuẩn thiết kế (design token) và thành phần giao diện;
  - hỗ trợ tiếng Việt và khả năng tiếp cận (accessibility).
- **Không thuộc phạm vi:** giao diện cho các tính năng ở PDF mục 6 (mục 3.15). Logo hay hình ảnh thương hiệu (chưa có nhận diện tổ chức – OQ-50).

## 3. Nội dung chính

### 3.1 Nguyên tắc trải nghiệm [TK]

| Mã | Nguyên tắc | Gắn với |
|---|---|---|
| X-01 | **Bắt đầu một cuộc trò chuyện trong tối đa 3 thao tác:** gõ tên đồng nghiệp → chọn người → gõ tin rồi gửi | TK-06, CH-01, CH-02 |
| X-02 | **Luôn nhìn thấy số tin chưa đọc** trên từng hội thoại và tổng số trên tiêu đề tab, kể cả khi đang ở hội thoại khác | TB-01, CH-06 |
| X-03 | **Không bao giờ mất tin trong im lặng:** tin gửi không thành công phải hiện rõ "Gửi lỗi" và có nút "Gửi lại"; mất kết nối phải có dải thông báo | NFR-13, FRS-17 |
| X-04 | **Ai làm gì trong nhóm đều hiện rõ:** tên người gửi cạnh mỗi tin; mọi thay đổi thành viên hiện thành dòng tin hệ thống | NH-02, NH-04 |
| X-05 | **Chỉ hiện những gì người dùng được phép làm:** thành viên thường không thấy nút của trưởng nhóm. Máy chủ vẫn kiểm tra lại mọi thao tác (FRS mục 3.5). | NH-03, NFR-04 |

### 3.2 Người dùng mục tiêu

Tài liệu **không** dựng chân dung người dùng (persona) hư cấu, vì đề bài và BRD không cung cấp thông tin về người dùng thật (BRD OQ-05). Thiết kế dựa trên các vai trò đã có trong BRD mục 5 và SRS mục 3.1:

| Vai trò | Cần gì từ giao diện | Màn hình chính |
|---|---|---|
| Nhân viên (người dùng) | Đăng nhập nhanh, tìm đồng nghiệp, nhắn tin tiếng Việt, biết ngay có tin mới | SC-02, SC-03, SC-04, SC-05 |
| Trưởng nhóm | Tạo nhóm, thêm/xóa người, đổi tên nhóm dễ dàng và không bấm nhầm | SC-06, SC-07 |
| Thành viên nhóm | Biết ai đang ở trong nhóm, tự rời nhóm | SC-04, SC-07 |
| Người nghiệm thu | Chạy được trọn 6 bước nghiệm thu trên hai trình duyệt | Toàn bộ, theo mục 3.4 |

### 3.3 Sơ đồ trang (sitemap)

| Mã | Màn hình | Ai vào được | Vào từ đâu | Đi tới đâu |
|---|---|---|---|---|
| SC-01 | Đăng ký | Khách | SC-02 (liên kết "Đăng ký") | SC-02 sau khi đăng ký thành công |
| SC-02 | Đăng nhập | Khách | Mở ứng dụng khi chưa đăng nhập; đăng xuất; phiên hết hạn | SC-03 |
| SC-03 | Màn hình chính – danh sách hội thoại | Người dùng | Sau khi đăng nhập | SC-04, SC-05, SC-06, SC-08, SC-09; đăng xuất → SC-02 |
| SC-04 | Hội thoại (1-1 hoặc nhóm) | Thành viên hội thoại | SC-03, SC-05, SC-06 | SC-07 (nhóm); quay lại SC-03 (trên điện thoại) |
| SC-05 | Kết quả tìm người dùng | Người dùng | Ô tìm kiếm ở SC-03; dùng lại trong SC-06, SC-07 | SC-04 |
| SC-06 | Tạo nhóm (hộp thoại) | Người dùng | Nút "Tạo nhóm" ở SC-03 | SC-04 của nhóm mới |
| SC-07 | Thông tin nhóm, quản lý thành viên | Thành viên nhóm (trưởng nhóm có thêm nút) | Nút "Thông tin nhóm" ở SC-04 | SC-04; SC-03 sau khi rời nhóm |
| SC-08 | Hồ sơ cá nhân | Người dùng | Menu tài khoản ở SC-03 | SC-03 |
| SC-09 | Đổi mật khẩu | Người dùng | Menu tài khoản ở SC-03 | SC-03 |

```mermaid
flowchart TD
    START(["Mở ứng dụng"]) --> CHK{"Đã đăng nhập?"}
    CHK -- "Chưa" --> SC02["SC-02 Đăng nhập"]
    CHK -- "Rồi" --> SC03
    SC02 -- "Chưa có tài khoản" --> SC01["SC-01 Đăng ký"]
    SC01 -- "Đăng ký thành công" --> SC02
    SC02 -- "Đăng nhập thành công" --> SC03["SC-03 Màn hình chính<br/>danh sách hội thoại"]
    SC03 -- "Gõ ô tìm kiếm" --> SC05["SC-05 Kết quả tìm"]
    SC05 -- "Chọn người" --> SC04["SC-04 Hội thoại"]
    SC03 -- "Chọn hội thoại" --> SC04
    SC03 -- "Tạo nhóm" --> SC06["SC-06 Tạo nhóm"]
    SC06 -- "Tạo thành công" --> SC04
    SC04 -- "Thông tin nhóm" --> SC07["SC-07 Thông tin nhóm"]
    SC07 -- "Rời nhóm / bị xóa" --> SC03
    SC03 -- "Menu: Hồ sơ" --> SC08["SC-08 Hồ sơ"]
    SC03 -- "Menu: Đổi mật khẩu" --> SC09["SC-09 Đổi mật khẩu"]
    SC03 -- "Menu: Đăng xuất" --> SC02
    SC04 -. "Phiên hết hạn (mọi màn hình)" .-> SC02
```

### 3.4 Hành trình chính: đăng ký → đăng nhập → chat → nhóm → đăng xuất

```mermaid
flowchart LR
    A["1. Đăng ký<br/>SC-01"] --> B["2. Đăng nhập<br/>SC-02"]
    B --> C["3. Tìm đồng nghiệp<br/>SC-03 → SC-05"]
    C --> D["4. Chat 1-1<br/>SC-04"]
    D --> E["5. Tạo nhóm 3 người<br/>SC-06"]
    E --> F["6. Nhắn tin nhóm<br/>SC-04"]
    F --> G["7. Thêm / xóa thành viên<br/>SC-07"]
    G --> H["8. Xem số chưa đọc,<br/>đọc xong về 0<br/>SC-03"]
    H --> I["9. Đăng xuất<br/>→ SC-02"]
```

| Bước | Người dùng làm gì | Màn hình / trạng thái | Mã yêu cầu | Use case | Bước nghiệm thu |
|---|---|---|---|---|---|
| 1 | Nhập tên đăng nhập, mật khẩu, tên hiển thị | SC-01 (ST-01 khi có lỗi) | TK-01, TK-02 | UC-01 | AT-01 |
| 2 | Đăng nhập trên hai trình duyệt | SC-02 (ST-02 khi có lỗi) | TK-03 | UC-02 | AT-01 |
| 3 | Gõ tên đồng nghiệp, chọn người | SC-03 → SC-05 | TK-06, CH-01 | UC-06, UC-07 | AT-02 |
| 4 | Gửi tin tiếng Việt, có xuống dòng | SC-04 | CH-02 | UC-08 | AT-02 |
| 5 | Tạo nhóm, chọn 2 người | SC-06 (ST-10 khi có lỗi) | NH-01 | UC-12 | AT-03 |
| 6 | Nhắn tin nhóm, thấy tên người gửi | SC-04 (biến thể nhóm) | NH-02 | UC-13 | AT-03 |
| 7 | Trưởng nhóm thêm rồi xóa một người; cả nhóm thấy tin hệ thống | SC-07 → SC-04 | NH-03, NH-04 | UC-14, UC-16 | AT-03 |
| 8 | Nhìn badge chưa đọc, mở hội thoại, badge về 0 | SC-03 (ST-05) → SC-04 | TB-01, CH-06 | UC-10, UC-11 | AT-04 |
| 9 | Đăng xuất rồi đăng nhập lại; lịch sử còn nguyên | SC-03 → SC-02 → SC-04 | TK-03, CH-03 | UC-03, UC-09 | AT-05 |
| – | Tài khoản thứ ba mở đường dẫn hội thoại của người khác | ST-13 (từ chối) | NFR-04 | UC-17 | AT-06 |

### 3.5 Danh sách màn hình và truy vết

| Mã | Tên | Mục đích | Thành phần chính | Mã yêu cầu (SRS) | Use case | FRS |
|---|---|---|---|---|---|---|
| SC-01 | Đăng ký | Tự tạo tài khoản | Ô tên đăng nhập, mật khẩu (có nút hiện/ẩn), tên hiển thị; nút "Đăng ký"; liên kết sang SC-02 | TK-01, TK-02 | UC-01 | FRS-01, 02 |
| SC-02 | Đăng nhập | Vào ứng dụng | Ô tên đăng nhập, mật khẩu; nút "Đăng nhập"; dải lỗi; liên kết sang SC-01 | TK-03 | UC-02, UC-03 | FRS-03 |
| SC-03 | Màn hình chính | Xem và chọn hội thoại; biết số chưa đọc | Thanh đầu trang: tên ứng dụng kèm badge tổng, menu tài khoản; ô "Tìm đồng nghiệp…"; nút "Tạo nhóm"; danh sách hội thoại (avatar, tên, trích tin cuối, thời gian, badge) | CH-06, TB-01, TK-06 | UC-10, UC-11 | FRS-10, 15 |
| SC-04 | Hội thoại | Đọc lịch sử, gửi và nhận tin | Đầu khung (avatar, tên; với nhóm có thêm số thành viên và nút "Thông tin nhóm"); khung tin (tin của mình bên phải, của người khác bên trái, tin hệ thống ở giữa); ô soạn nhiều dòng, bộ đếm ký tự, nút "Gửi" | CH-01, CH-02, CH-03, NH-02, NH-04 | UC-07, UC-08, UC-09, UC-13, UC-16 | FRS-07, 08, 09, 12, 14 |
| SC-05 | Kết quả tìm | Chọn người để chat hoặc để thêm vào nhóm | Danh sách tối đa 20 người (avatar, tên hiển thị, tên đăng nhập) | TK-06 | UC-06 | FRS-06 |
| SC-06 | Tạo nhóm | Lập nhóm từ 2 người khác trở lên | Ô tên nhóm; ô tìm thành viên; thẻ tên của người đã chọn (có nút ×); dòng "Đã chọn: N người"; nút "Tạo nhóm", "Hủy" | NH-01 | UC-12 | FRS-11 |
| SC-07 | Thông tin nhóm | Xem thành viên; trưởng nhóm quản lý nhóm | Tên nhóm (trưởng nhóm: ô "Tên nhóm" kèm nút "Lưu"); danh sách thành viên kèm nhãn "Trưởng nhóm"; trưởng nhóm có nút "Thêm thành viên" (bấm vào tên trong kết quả là thêm ngay) và "Xóa"; thành viên thường có nút "Rời nhóm"; hộp xác nhận | NH-03 | UC-14, UC-15 | FRS-13 |
| SC-08 | Hồ sơ | Xem và sửa tên hiển thị | Avatar chữ cái đầu; tên đăng nhập (chỉ xem); ô tên hiển thị; nút "Lưu" | TK-05 | UC-05 | FRS-05 |
| SC-09 | Đổi mật khẩu | Tự đổi mật khẩu | Ô mật khẩu cũ, mật khẩu mới; nút "Lưu" | TK-04, TK-02 | UC-04 | FRS-04 |

### 3.6 Trạng thái giao diện

Mỗi trạng thái đều có khung tương ứng trong `wireframe.html`. Câu chữ hiển thị lấy nguyên văn từ danh mục thông báo FRS mục 3.6.

| Mã | Trạng thái | Màn hình | Hiển thị | Thông báo | Mã yêu cầu |
|---|---|---|---|---|---|
| ST-01 | Lỗi nhập liệu khi đăng ký | SC-01 | Chữ đỏ ngay dưới ô sai, viền ô đỏ, kèm biểu tượng ⚠ để không dựa vào màu đỏ duy nhất | E-TK01-01, E-TK01-02, E-TK01-03, E-TK02-01 | TK-01, TK-02 |
| ST-02 | Sai mật khẩu / phiên hết hạn | SC-02 | Dải thông báo đỏ phía trên biểu mẫu | E-TK03-01, E-TK03-02, E-TK03-03 | TK-03 |
| ST-03 | Trống: chưa có hội thoại | SC-03 | Hình minh họa đơn giản, câu hướng dẫn, nút "Tìm đồng nghiệp" | I-CH06 | CH-06 |
| ST-04 | Đang tải danh sách | SC-03 | 5 dòng giả có dạng hộp xám (skeleton); không có chữ "Đang tải…" nhấp nháy | – | CH-06 |
| ST-05 | Có tin chưa đọc | SC-03 | Badge đỏ trên dòng hội thoại; tên và trích tin cuối in đậm; badge tổng trên biểu tượng ứng dụng; tiêu đề tab "(N) Chat nội bộ"; trên 99 hiện "99+" | – | TB-01, CH-06 |
| ST-06 | Lỗi tải danh sách | SC-03 | Dải lỗi kèm nút "Thử lại" | E-GEN-01 | CH-06 |
| ST-07 | Mất kết nối realtime | SC-03, SC-04 | Dải vàng đầu trang; tự biến mất khi kết nối lại | I-GEN-01 | NFR-13 |
| ST-08 | Đang tải tin cũ hơn / đã hết tin | SC-04 | Biểu tượng xoay ở đầu khung tin; khi hết tin thì hiện dòng chữ | I-CH03, E-CH03-01 | CH-03 |
| ST-09 | Tin gửi lỗi | SC-04 | Bong bóng tin có viền đỏ, biểu tượng ⚠, chữ "Gửi lỗi" và nút "Gửi lại" | – (FRS-17) | CH-02, NFR-13 |
| ST-10 | Lỗi tạo nhóm | SC-06 | Chữ đỏ dưới ô tên nhóm hoặc dưới khu thẻ tên | E-NH01-01, E-NH01-02 | NH-01 |
| ST-11 | Tin quá dài | SC-04 | Bộ đếm "5.001/5.000" màu đỏ; nút "Gửi" bị vô hiệu; chữ lỗi dưới ô soạn | E-CH02-01 | CH-02 |
| ST-12 | Bị xóa khỏi nhóm khi đang xem | SC-04 | Dải thông báo, rồi tự quay về SC-03 | I-NH03 | NH-03 |
| ST-13 | Không có quyền xem hội thoại | SC-04 | Dải thông báo, rồi quay về SC-03; không hiện bất kỳ nội dung nào của hội thoại | E-CH02-03 | NFR-04, AT-06 |
| ST-14 | Không tìm thấy người dùng / từ khóa quá ngắn | SC-05 | Dòng chữ trong khung kết quả | I-TK06, I-TK06-2 | TK-06 |
| ST-15 | Hộp xác nhận xóa thành viên / rời nhóm | SC-07 | Hộp thoại có hai nút; nút nguy hiểm màu đỏ; con trỏ bàn phím đặt sẵn ở nút "Hủy" | – | NH-03 |

### 3.7 Wireframe (bản phác thảo bố cục)

**Tệp:** [`docs/wireframes/wireframe.html`](wireframes/wireframe.html). Tệp HTML độc lập: không dùng thư viện ngoài, không cần mạng, mở trực tiếp bằng trình duyệt.

Wireframe chỉ dùng màu xám và trắng. Mỗi màn hình hoặc trạng thái là một khung riêng, có tiêu đề mã SC-xx hoặc ST-xx, có chú thích đánh số (①②③…) và ghi mã yêu cầu ở chân khung.

| Khung trong wireframe | Nội dung |
|---|---|
| SC-01, SC-01 / ST-01 | Đăng ký: bình thường và khi trùng tên đăng nhập |
| SC-02, SC-02 / ST-02 | Đăng nhập: bình thường và khi sai mật khẩu hoặc phiên hết hạn |
| SC-03 / ST-05 | Danh sách hội thoại có tin chưa đọc, trên máy tính |
| SC-03 / ST-03, ST-04, ST-06 | Trống; đang tải; lỗi tải |
| SC-04 (1-1) | Chat 1-1, gồm tin nhiều dòng có dấu và bộ đếm ký tự |
| SC-04 (nhóm) | Chat nhóm có tên người gửi và tin hệ thống |
| SC-04 / ST-07, ST-08, ST-09, ST-11 | Mất kết nối; đầu lịch sử; tin gửi lỗi; tin quá dài |
| SC-05 / ST-14 | Kết quả tìm; không tìm thấy |
| SC-06 / ST-10 | Tạo nhóm, gồm cả lỗi khi chọn chưa đủ thành viên |
| SC-07 (trưởng nhóm), SC-07 (thành viên), ST-15 | Quản lý nhóm theo từng vai trò; hộp xác nhận |
| SC-08, SC-09 | Hồ sơ; đổi mật khẩu |
| ST-12, ST-13 | Bị xóa khỏi nhóm; không có quyền |
| SC-03-M, SC-04-M | Màn hình chính và hội thoại trên điện thoại (khung 390 px) |

#### 3.7.1 Danh sách tự kiểm tra wireframe và UI design – **không áp dụng bước ký duyệt**

Dự án **không** áp dụng bước ký duyệt wireframe (quyết định ngày 14/11/2026; OQ-48). Danh sách dưới đây giữ lại để người sửa wireframe hoặc UI design tự rà, không cần ghi tên người duyệt hay kết luận.

| # | Câu hỏi kiểm tra |
|---|---|
| W1 | Đủ các màn hình và trạng thái ở mục 3.5 và 3.6? |
| W2 | Đi được trọn hành trình ở mục 3.4 mà không bị "kẹt"? |
| W3 | Số chưa đọc luôn nhìn thấy được (ST-05)? |
| W4 | Thành viên thường **không** thấy nút của trưởng nhóm (SC-07)? |
| W5 | Tin gửi lỗi có nút "Gửi lại" rõ ràng (ST-09)? |
| W6 | Bố cục trên điện thoại (SC-03-M, SC-04-M) dùng được bằng một tay? |
| W7 | Wireframe và UI design **không** có thành phần nào của phần mở rộng (mục 3.15)? |

### 3.8 Responsive – web trên máy tính và điện thoại

Đây là **một ứng dụng web duy nhất**, tự co giãn theo màn hình. Không có ứng dụng cài trên điện thoại [PDF mục 1].

| Độ rộng cửa sổ | Bố cục | Nguồn |
|---|---|---|
| Dưới 768 px (điện thoại) | **Một cột.** Mặc định hiện SC-03; chọn hội thoại thì SC-04 phủ toàn màn hình, có nút "←" để quay lại. SC-06 và SC-07 mở toàn màn hình. Ô soạn tin bám đáy màn hình. | FRS mục 3.1 |
| 768 – 1023 px (máy tính bảng, cửa sổ hẹp) | **Hai cột:** danh sách hội thoại rộng 320 px, cột còn lại là hội thoại. SC-07 mở dạng ngăn trượt từ phải, đè lên hội thoại. | FRS mục 3.1 |
| Từ 1024 px trở lên (máy tính) | **Hai cột**, như trên. Khi mở "Thông tin nhóm", SC-07 thành **cột thứ ba** rộng 320 px, không che khung chat. | [TK; OQ-49] – làm rõ thêm FRS F-01 |

Ba độ rộng dùng để kiểm thử: 360 px, 768 px và 1366 px [SRS NFR-11]. Ở cả ba độ rộng: không có thanh cuộn ngang; mọi nút bấm có vùng chạm tối thiểu 44 × 44 px [TK].

### 3.9 Tiếng Việt và Unicode

| Mã | Quy tắc | Nguồn |
|---|---|---|
| V-01 | Trang khai báo `lang="vi"` và mã hóa UTF-8 | PDF mục 4 |
| V-02 | Dùng bộ phông có sẵn của hệ điều hành, có đủ chữ tiếng Việt (mục 3.11.2). Không tải phông từ Internet. | [TK; OQ-51] |
| V-03 | Khoảng cách dòng tối thiểu 1,5 lần cỡ chữ, để dấu chồng như "ỗ", "ữ", "Ặ" không bị cắt hay chạm dòng trên | [TK] |
| V-04 | Không cố định chiều cao ô chứa chữ (trừ ô nhập một dòng). Trích tin cuối được cắt bằng "…" ở cuối dòng, không cắt ngang giữa một chữ có dấu. | [TK] |
| V-05 | Không dùng chữ in hoa toàn bộ (`text-transform: uppercase`) cho tên người. Giữ nguyên cách người dùng viết tên. | [TK] |
| V-06 | Avatar lấy chữ cái đầu **sau khi chuẩn hóa NFC**, viết hoa theo quy tắc tiếng Việt: "đức" → "Đ", "ánh" → "Á" | FRS UI-11; LLD mục 3.3 |
| V-07 | Bộ đếm ký tự đếm theo ký tự thật (code point) sau NFC, khớp với máy chủ | LLD mục 3.3 |
| V-08 | Dữ liệu mẫu trong wireframe và UI design dùng tiếng Việt có dấu đầy đủ, để phát hiện lỗi hiển thị ngay từ lúc thiết kế | [TK] |

### 3.10 Khả năng tiếp cận (accessibility)

Mục tiêu tự đề xuất: WCAG 2.1 mức AA cho các tiêu chí bên dưới [TK; OQ-52]. Đề bài **không** quy định tiêu chuẩn này.

| Mã | Yêu cầu | Cách làm |
|---|---|---|
| A-01 | Dùng được hoàn toàn bằng bàn phím | Thứ tự phím Tab theo bố cục đọc: đầu trang → tìm kiếm → danh sách → khung tin → ô soạn. Enter gửi tin, Shift+Enter xuống dòng (FRS OQ-17). Esc đóng hộp thoại hoặc ngăn trượt. |
| A-02 | Luôn thấy đang ở đâu khi dùng bàn phím | Viền focus 2 px màu `#2563EB`, cách thành phần 2 px, dùng `:focus-visible` cho **mọi** thành phần bấm được. Không được tắt viền focus. |
| A-03 | Hộp thoại không làm lạc focus | Mở hộp thoại thì focus vào ô đầu tiên (hoặc nút "Hủy" với ST-15); Tab chỉ chạy vòng trong hộp; đóng hộp thì focus trở về nút đã mở nó |
| A-04 | Độ tương phản | Chữ thường ≥ 4,5:1; chữ lớn và đường viền ô nhập ≥ 3:1. Số liệu thực tế ở mục 3.11.1. |
| A-05 | Không dùng màu làm tín hiệu duy nhất | Lỗi có biểu tượng ⚠ kèm chữ; tin chưa đọc có số kèm chữ đậm; nhãn "Trưởng nhóm" bằng chữ |
| A-06 | Trình đọc màn hình hiểu được | Ô nhập có nhãn thật (`<label>`); lỗi gắn với ô qua `aria-describedby` và ô sai có `aria-invalid="true"`; badge có `aria-label`, ví dụ "3 tin chưa đọc"; khung tin có `role="log"` và `aria-live="polite"`; dải thông báo dùng `role="alert"` |
| A-07 | Vùng bấm đủ lớn | Tối thiểu 44 × 44 px |
| A-08 | Tôn trọng cài đặt giảm chuyển động | Khi người dùng bật `prefers-reduced-motion`: tắt hiệu ứng trượt và nhấp nháy của skeleton |
| A-09 | Phóng to đến 200% không vỡ bố cục | Dùng đơn vị tương đối cho cỡ chữ; không cố định chiều cao vùng chứa chữ |

### 3.11 Design token – quy chuẩn thiết kế (high-fidelity)

Đây là "từ điển" mà UI design và mã nguồn **bắt buộc** dùng. Không được tự đặt thêm màu hay cỡ chữ ngoài danh sách. Toàn bộ token là lựa chọn thiết kế [TK]; đề bài không quy định.

#### 3.11.1 Màu sắc

Tỉ lệ tương phản được **tính bằng công thức WCAG** khi soạn tài liệu (ngày 14/11/2026), không ước lượng.

| Token | Hex | Dùng cho | Cặp kiểm tra | Tương phản | Đạt AA |
|---|---|---|---|---|---|
| `color.bg` | `#FFFFFF` | Nền chính | – | – | – |
| `color.bg.subtle` | `#F3F4F6` | Nền danh sách, bong bóng tin người khác | `color.text` trên nền này | 16,12:1 | ✔ |
| `color.bg.selected` | `#DBEAFE` | Hội thoại đang mở | `color.text` trên nền này | 14,54:1 | ✔ |
| `color.text` | `#111827` | Chữ chính | trên `color.bg` | 17,74:1 | ✔ |
| `color.text.secondary` | `#4B5563` | Chữ phụ, tin hệ thống, thời gian | trên `color.bg` / trên `color.bg.subtle` | 7,56:1 / 6,87:1 | ✔ |
| `color.text.muted` | `#6B7280` | Gợi ý trong ô nhập (placeholder), viền ô nhập | trên `color.bg` | 4,83:1 | ✔ |
| | | **Không** dùng trên `color.bg.subtle` | trên `color.bg.subtle` | 4,39:1 | ✘ → dùng `color.text.secondary` |
| `color.border` | `#D1D5DB` | Đường kẻ phân cách (trang trí) | – | – | – |
| `color.primary` | `#1D4ED8` | Nút chính, liên kết, bong bóng tin của mình | chữ trắng trên nền này; chính nó trên `color.bg` | 6,70:1 / 6,70:1 | ✔ |
| `color.primary.hover` | `#1E40AF` | Nút chính khi di chuột hoặc khi bấm | chữ trắng trên nền này | 8,72:1 | ✔ |
| `color.focus` | `#2563EB` | Viền focus | trên `color.bg` | 5,17:1 | ✔ (≥ 3:1) |
| `color.danger` | `#B91C1C` | Chữ lỗi, nút "Xóa" / "Rời nhóm", viền tin gửi lỗi | trên `color.bg`; chữ trắng trên nền này; trên `color.danger.bg` | 6,47:1 / 6,47:1 / 5,91:1 | ✔ |
| `color.danger.bg` | `#FEF2F2` | Nền dải lỗi | – | – | – |
| `color.badge` | `#DC2626` | Badge chưa đọc | chữ trắng trên nền này | 4,83:1 | ✔ |
| `color.warning.text` / `color.warning.bg` | `#92400E` / `#FEF3C7` | Dải "Mất kết nối" | chữ trên nền | 6,37:1 | ✔ |
| `color.success.text` / `color.success.bg` | `#166534` / `#DCFCE7` | Hộp thông báo thành công | chữ trên nền | 6,49:1 | ✔ |
| `color.disabled.text` / `color.disabled.bg` | `#6B7280` / `#E5E7EB` | Nút bị vô hiệu | chữ trên nền | 3,90:1 | Miễn (WCAG không yêu cầu tương phản cho thành phần bị vô hiệu); vẫn có thêm con trỏ "not-allowed" |
| `color.avatar.1` … `color.avatar.5` | `#1D4ED8`, `#047857`, `#6D28D9`, `#B45309`, `#BE185D` | Nền avatar, chọn theo id người dùng chia lấy dư cho 5 | chữ trắng trên từng màu | 6,70 / 5,48 / 7,10 / 5,02 / 6,04 | ✔ |

#### 3.11.2 Chữ (typography)

| Token | Giá trị | Dùng cho |
|---|---|---|
| `font.family` | `system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Helvetica Neue", Arial, sans-serif` | Toàn bộ ứng dụng. Các phông này đều có sẵn trên Windows, macOS, Android, iOS và có đủ chữ tiếng Việt. Không tải phông ngoài [OQ-51]. |
| `font.size.xs` | 12 px / dòng 18 px | Thời gian, nhãn phụ trong badge |
| `font.size.sm` | 14 px / dòng 21 px | Trích tin cuối, tin hệ thống, chữ lỗi dưới ô |
| `font.size.md` | 16 px / dòng 24 px | Nội dung tin, ô nhập, nút. Ô nhập **không nhỏ hơn 16 px**, để Safari trên iPhone không tự phóng to trang khi gõ. |
| `font.size.lg` | 20 px / dòng 30 px | Tiêu đề hội thoại, tiêu đề hộp thoại |
| `font.size.xl` | 24 px / dòng 36 px | Tiêu đề trang đăng ký / đăng nhập |
| `font.weight.regular` / `medium` / `bold` | 400 / 500 / 700 | Chữ thường / tên người / tin chưa đọc, tiêu đề |
| `line-height` | 1,5 (tối thiểu) | Mọi đoạn chữ (V-03) |

#### 3.11.3 Khoảng cách – lưới 8 px

| Token | Giá trị | Dùng cho |
|---|---|---|
| `space.0.5` | 4 px | Khe nhỏ giữa biểu tượng và chữ (bước nửa lưới, chỉ dùng khi thật cần) |
| `space.1` | 8 px | Khe giữa các bong bóng tin liên tiếp; lề trong badge |
| `space.2` | 16 px | Lề trong ô, nút, dòng hội thoại; khe giữa các trường của biểu mẫu |
| `space.3` | 24 px | Khe giữa hai nhóm nội dung; lề trong hộp thoại |
| `space.4` | 32 px | Lề trang biểu mẫu đăng nhập / đăng ký |
| `space.6` | 48 px | Khoảng trống phía trên trạng thái "Trống" |

#### 3.11.4 Bo góc, đổ bóng, chuyển động, kích thước

| Token | Giá trị | Dùng cho |
|---|---|---|
| `radius.sm` / `radius.md` / `radius.lg` / `radius.full` | 4 / 8 / 16 / 9999 px | Ô nhập / nút, thẻ, hộp thoại / bong bóng tin / avatar, badge, thẻ tên |
| `shadow.dialog` | `0 8px 24px rgba(17,24,39,0.16)` | Hộp thoại, ngăn trượt |
| `motion.fast` | 150 ms, `ease-out` | Đổi màu khi di chuột; bị tắt khi bật `prefers-reduced-motion` |
| `size.avatar.sm` / `size.avatar.md` | 32 / 40 px | Avatar trong tin nhóm / trong danh sách và đầu khung |
| `size.touch` | 44 px | Chiều cao tối thiểu của nút và ô bấm |
| `size.sidebar` | 320 px | Cột danh sách; cột thông tin nhóm |
| `size.bubble.max` | 72% chiều rộng khung tin, tối đa 640 px | Bong bóng tin |
| `breakpoint.md` / `breakpoint.lg` | 768 / 1024 px | Mục 3.8 |

### 3.12 Thành phần giao diện và trạng thái

| Thành phần | Mặc định | Di chuột (hover) | Focus (bàn phím) | Bị vô hiệu (disabled) | Lỗi / đặc biệt |
|---|---|---|---|---|---|
| Nút chính | Nền `color.primary`, chữ trắng, `radius.sm`, cao 44 px, lề ngang 16 px | Nền `color.primary.hover` | Viền focus 2 px `color.focus`, cách 2 px | Nền và chữ `color.disabled.*`, con trỏ "not-allowed" | Đang xử lý: biểu tượng xoay, nút bị khóa (FRS UI-05) |
| Nút phụ | Nền trắng, viền `color.text.muted`, chữ `color.text` | Nền `color.bg.subtle` | Như trên | Như trên | – |
| Nút nguy hiểm ("Xóa", "Rời nhóm") | Nền `color.danger`, chữ trắng | Nền tối hơn 10% | Như trên | Như trên | Luôn qua hộp xác nhận (ST-15) |
| Ô nhập 1 dòng | Viền 1 px `color.text.muted`, `radius.sm`, cao 44 px, chữ 16 px, có nhãn phía trên | Viền `color.text.secondary` | Viền 2 px `color.focus` | Nền `color.disabled.bg` | Viền 2 px `color.danger`, ⚠ kèm chữ lỗi `font.size.sm` màu `color.danger` bên dưới, `aria-invalid="true"` |
| Ô soạn tin | Như ô nhập; tự giãn tối đa 6 dòng rồi cuộn (FRS F-09) | – | Như ô nhập | – | Từ 4.500 ký tự hiện bộ đếm; quá 5.000 thì bộ đếm đỏ và nút "Gửi" bị vô hiệu (ST-11) |
| Dòng hội thoại | Cao 72 px, avatar 40 px, tên `font.weight.medium`, trích tin cuối `font.size.sm` màu `color.text.secondary` | Nền `color.bg.subtle` | Viền focus phía trong | – | Đang mở: nền `color.bg.selected`. Có tin chưa đọc: tên và trích tin in đậm, kèm badge. |
| Badge | Nền `color.badge`, chữ trắng 12 px đậm, `radius.full`, cao 20 px, rộng tối thiểu 20 px | – | – | – | Bằng 0 thì ẩn; trên 99 thì hiện "99+" |
| Avatar | Hình tròn, nền `color.avatar.n`, chữ cái đầu màu trắng | – | – | – | – |
| Bong bóng tin của mình | Căn phải, nền `color.primary`, chữ trắng, `radius.lg`, giờ gửi `font.size.xs` | – | – | – | Gửi lỗi (ST-09): nền trắng, viền 1 px `color.danger`, chữ `color.text`, dòng "⚠ Gửi lỗi · Gửi lại" |
| Bong bóng tin người khác | Căn trái, nền `color.bg.subtle`, chữ `color.text`. Với nhóm: tên người gửi phía trên (`font.size.sm`, `font.weight.medium`) và avatar 32 px bên trái | – | – | – | – |
| Tin hệ thống | Căn giữa, `font.size.sm`, màu `color.text.secondary`, không có nền, không có avatar | – | – | – | – |
| Dải thông báo | Toàn chiều ngang, lề 16 px, có biểu tượng | – | Nút trong dải có viền focus | – | Lỗi: `color.danger.*`; mất kết nối: `color.warning.*` |
| Hộp thông báo nhỏ (toast) | Góc dưới phải trên máy tính, đáy màn hình trên điện thoại; `color.success.*`; tự ẩn sau 3 giây (FRS UI-04) | – | – | – | Không bao giờ chứa thông báo lỗi; lỗi luôn dùng dải hoặc chữ dưới ô |
| Hộp thoại | Nền trắng, `radius.md`, `shadow.dialog`, rộng tối đa 480 px, nền phía sau tối mờ | – | Focus nằm trong hộp (A-03) | – | – |
| Thẻ tên thành viên | `radius.full`, nền `color.bg.subtle`, nút "×" có nhãn ẩn "Bỏ chọn {tên}" | Nút × có nền `color.border` | Viền focus quanh nút × | – | – |
| Skeleton (khung chờ) | Khối `color.bg.subtle` cùng kích thước nội dung thật | – | – | – | Không chuyển động khi bật `prefers-reduced-motion` |

### 3.13 Câu chữ trên giao diện (microcopy)

**Nhãn và gợi ý trong ô nhập** [TK]:

| Vị trí | Nhãn | Gợi ý (placeholder) |
|---|---|---|
| SC-01 | "Tên đăng nhập", "Mật khẩu", "Tên hiển thị", nút "Đăng ký", liên kết "Đã có tài khoản? Đăng nhập" | "vd: an.nguyen", "Ít nhất 8 ký tự, có chữ và số", "vd: Nguyễn Văn An" |
| SC-02 | "Tên đăng nhập", "Mật khẩu", nút "Đăng nhập", liên kết "Chưa có tài khoản? Đăng ký" | – |
| SC-03 | Tên ứng dụng "Chat nội bộ"; nút "Tạo nhóm"; menu "Hồ sơ", "Đổi mật khẩu", "Đăng xuất" | "Tìm đồng nghiệp…" |
| SC-04 | Nút "Gửi", nút "Thông tin nhóm", nút "←" (nhãn ẩn "Quay lại danh sách") | "Nhập tin nhắn… (Shift+Enter để xuống dòng)" |
| SC-06 | "Tên nhóm", "Thêm thành viên", "Đã chọn: N người", nút "Tạo nhóm", "Hủy" | "vd: Phòng Kế hoạch", "Tìm đồng nghiệp…" |
| SC-07 | Nhãn "Trưởng nhóm", nút "Thêm thành viên", "Xóa", "Rời nhóm", "Lưu" | – |
| ST-15 | "Xóa {tên} khỏi nhóm?" / "Bạn chắc chắn muốn rời nhóm {tên nhóm}?" kèm nút "Xóa" / "Rời nhóm" và "Hủy" | – |
| SC-08 | "Tên đăng nhập", "Tên hiển thị", nút "Lưu" | – |
| SC-09 | "Mật khẩu cũ", "Mật khẩu mới", nút "Lưu" | "Ít nhất 8 ký tự, có chữ và số" |
| ST-09 | "Gửi lỗi", nút "Gửi lại" | – |
| Tiêu đề tab | "Chat nội bộ"; có tin chưa đọc thì "(N) Chat nội bộ" | – |

**Thông báo lỗi và thông báo thông tin:** dùng **nguyên văn** danh mục FRS mục 3.6 (mã E-GEN-01 đến E-NH03-03, I-TK01 đến I-GEN-01). Tài liệu này **không** viết lại câu chữ, để tránh lệch với FRS. Các dòng tin hệ thống lấy theo mẫu ở FRS-14.

### 3.14 UI design (high-fidelity) – bản 2.1

- **Tệp:** [`docs/ui-design/ui-design.html`](ui-design/ui-design.html), **bản 2.1**. Tệp HTML độc lập (CSS và JavaScript viết ngay trong tệp, không cần mạng), là prototype bấm thử được. Dùng **đúng** token ở mục 3.11 và quy tắc thành phần ở mục 3.12; câu chữ theo mục 3.13 và FRS mục 3.6.
- **Điều kiện để tạo:** không có bước ký duyệt wireframe (mục 3.7.1, OQ-48). Người sửa tự rà theo danh sách W1–W11 (W8–W11 cho phần AD, ở cuối `wireframe.html`).
- **Bản 2.0 so với bản trước:** bố cục mới. Không có xác thực hai bước (mục 3.15). Có bảng thử nghiệm bên trái để gọi từng màn hình SC-01 → SC-09 và trạng thái ST-01 → ST-15; bảng này là công cụ duyệt thiết kế, **không** thuộc giao diện sản phẩm. Đổi tên nhóm bằng ô "Tên nhóm" + nút "Lưu"; thêm thành viên bằng cách bấm vào tên trong kết quả, mỗi dòng có chữ "Thêm" ở cuối. FRS-13 bản 0.3 đã sửa theo cách này (OQ-70 của `11-test-cases.md` đã chốt).
- **Bản 2.1 (16/11/2026):** thêm phần mở rộng AD – Nhóm chat ẩn danh theo mục 3.16: mục "Nhóm ẩn danh" (SC-10) dưới danh sách hội thoại, SC-11 đến SC-17, hộp I-AD03-01, và các trạng thái ST-AD-01 đến ST-AD-14 gọi từ hai mục "Nhóm ẩn danh – AD" và "Trạng thái AD" trên bảng thử nghiệm. Tin ẩn danh tự xóa thật trong prototype (đếm ngược, mờ dần 300 ms); có ô chuyển thời hạn sang 60 giây để duyệt nhanh. Không đổi SC-01 đến SC-09.
- **Thể hiện:**
  - badge chưa đọc trên từng hội thoại và tổng số trên tiêu đề tab;
  - tin hệ thống trong nhóm;
  - avatar chữ cái đầu và tên người gửi trong nhóm;
  - trạng thái gửi lỗi;
  - các trạng thái hover, focus, disabled và lỗi;
  - bản trên điện thoại (khung 360 px, độ rộng kiểm thử nhỏ nhất ở mục 3.8) cho mọi màn hình.
- **Quy tắc dùng ảnh chụp:** ảnh chụp từ wireframe hoặc UI design là **ảnh thiết kế**, phải ghi rõ "Bản thiết kế – không phải sản phẩm đang chạy". **Tuyệt đối không** dùng các ảnh này, hay bất kỳ ảnh dựng giả nào, làm bằng chứng nghiệm thu. Bằng chứng nghiệm thu chỉ lấy từ ứng dụng thật đang chạy, ghi vào `12-test-reports.md` hoặc thể hiện trong video demo [PDF mục 8].

### 3.15 NOT MVP – không có trên giao diện

Wireframe và UI design **không** được có các thành phần dưới đây [PDF mục 6]:

| Không có | Mã mở rộng |
|---|---|
| Dấu tích "đã gửi / đã nhận / đã xem" dưới tin | CH-04 |
| Chấm xanh online, dòng "hoạt động lúc…" | CH-05 |
| Số người đã xem trong nhóm | NH-05 |
| Xin quyền thông báo của trình duyệt | TB-03 |
| Màn hình quản trị, thống kê | QT-01, QT-02 |
| Nút emoji, thả cảm xúc, đính kèm tệp, gửi ảnh, kéo-thả, trả lời trích dẫn, dòng "đang nhập…" | TN-01 đến TN-07 |
| "Quên mật khẩu", ô email, sửa tin, thu hồi tin; trưởng nhóm gỡ tin **trong hội thoại 1-1 và nhóm thường** (nhóm ẩn danh có nút "Xóa" của trưởng nhóm – mục 3.16, TN-12) | TK-07 đến TK-11, TN-10 đến TN-14 |
| Xác thực hai bước: mã 6 số từ ứng dụng xác thực (Google Authenticator…), mã QR, mã dự phòng, bật/tắt trong hồ sơ | Không thuộc PDF; đã gỡ khỏi UI design bản 2.0 |

Nhãn "Gửi lỗi" (ST-09) **không** phải trạng thái tin của CH-04. Nhãn này chỉ phục vụ việc gửi lại tin (NFR-13, FRS-17).

Trong nhóm ẩn danh cũng **không** có: tên thật hay avatar theo tên thật của người khác (trừ SC-16), nhãn "Trưởng nhóm", nút báo cáo vi phạm, xem người gửi, chống chụp màn hình, gửi file, ảnh, thả cảm xúc, sửa tin, chọn thời gian tự xóa (SRS mục 3.9.4).

### 3.16 Phần mở rộng AD – Nhóm chat ẩn danh (Could) [QĐ-AD]

Nguồn: FRS mục 3.6, 3.8–3.11 (SCR-10 đến SCR-17, câu chữ E-AD, I-AD, S-AD, C-AD); UC-AD-01 đến UC-AD-09; LLD mục 3.14. Mã SC-xx trùng số với SCR-xx (D-01). Phần này **không** đổi SC-01 đến SC-09.

#### 3.16.1 Nguyên tắc riêng của nhóm ẩn danh [TK]

| Mã | Nguyên tắc |
|---|---|
| X-AD-01 | **Luôn biết mình là ai trong nhóm:** dòng "Bạn là {biệt danh}" luôn hiện ở đầu SC-13, không cuộn mất. |
| X-AD-02 | **Luôn biết luật chơi:** dòng cảnh báo I-AD03-03 cố định ngay dưới đầu SC-13, không đóng được. |
| X-AD-03 | **Không lộ danh tính qua giao diện:** không có tên thật, avatar tên thật, nhãn "Trưởng nhóm", thứ tự vào nhóm ở bất kỳ đâu trong SC-13, SC-14 (R-AD-13, R-AD-14a). Ngoại lệ duy nhất là SC-16 của trưởng nhóm. |
| X-AD-04 | **Tin là tạm thời:** mỗi tin có thời gian còn lại; tin đến hạn biến mất nhẹ nhàng (mờ dần 300 ms, tắt hiệu ứng khi người dùng chọn giảm chuyển động). |
| X-AD-05 | **Thao tác không lùi lại được đều phải xác nhận:** xóa tin, xóa toàn bộ, xóa thành viên, rời, chuyển quyền, giải tán (C-AD-01 đến C-AD-07). |

#### 3.16.2 Sơ đồ trang và hành trình AD

| Mã | Màn hình | Ai vào được | Vào từ đâu | Đi tới đâu |
|---|---|---|---|---|
| SC-10 | Mục "Nhóm ẩn danh" và mục "Lời mời" (nằm trong SC-03) | Người dùng | SC-03 | SC-11, SC-12, SC-13 |
| SC-11 | Tạo nhóm ẩn danh (hộp thoại) | Người dùng | Nút "Tạo nhóm ẩn danh" ở SC-10 | Hộp thông báo I-AD03-01 → SC-13 |
| SC-12 | Lời mời của tôi (khung trượt hoặc trang) | Người được mời | Mục "Lời mời" ở SC-10 | Hộp thông báo I-AD03-01 → SC-13 |
| SC-13 | Nhóm ẩn danh | Thành viên | SC-10, SC-11, SC-12 | SC-14; SC-03 khi bị xóa hoặc nhóm bị giải tán |
| SC-14 | Thông tin nhóm ẩn danh | Thành viên (trưởng nhóm có thêm nút) | Nút "Thông tin nhóm" ở SC-13 | SC-15, SC-16, SC-17; SC-03 sau khi rời hoặc giải tán |
| SC-15 | Mời thành viên (hộp thoại) | Thành viên | SC-14 | SC-14 |
| SC-16 | Yêu cầu chờ duyệt | Trưởng nhóm | SC-14 | SC-14 |
| SC-17 | Rời nhóm của trưởng nhóm (hộp thoại) | Trưởng nhóm | Nút "Rời nhóm" ở SC-14 | SC-03 |

```mermaid
flowchart TD
    SC03["SC-03 Màn hình chính"] --> SC10["SC-10 Nhóm ẩn danh / Lời mời"]
    SC10 -- "Tạo nhóm ẩn danh" --> SC11["SC-11 Tạo nhóm ẩn danh"]
    SC10 -- "Lời mời (N)" --> SC12["SC-12 Lời mời của tôi"]
    SC11 -- "Tạo nhóm" --> TB["Hộp thông báo I-AD03-01<br/>Bạn đã tham gia nhóm với biệt danh …"]
    SC12 -- "Đồng ý" --> TB
    TB -- "Vào nhóm" --> SC13["SC-13 Nhóm ẩn danh"]
    SC10 -- "Bấm một nhóm" --> SC13
    SC13 -- "Thông tin nhóm" --> SC14["SC-14 Thông tin nhóm ẩn danh"]
    SC14 -- "Mời thành viên" --> SC15["SC-15 Mời thành viên"]
    SC14 -- "Yêu cầu chờ duyệt (trưởng nhóm)" --> SC16["SC-16 Yêu cầu chờ duyệt"]
    SC14 -- "Rời nhóm (thành viên)" --> C04{"C-AD-04"}
    C04 -- "Rời nhóm" --> SC03
    SC14 -- "Rời nhóm (trưởng nhóm)" --> SC17["SC-17 Chuyển quyền / Giải tán"]
    SC17 -- "Xong" --> SC03
    SC13 -. "Bị xóa (ST-AD-07) / nhóm giải tán (ST-AD-08)" .-> SC03
```

**Hành trình mẫu (3 người):** A bấm "Tạo nhóm ẩn danh" → gõ "Hội trà chiều" → thấy "Bạn đã tham gia nhóm «Hội trà chiều» với biệt danh 🍉 Dưa hấu…" → "Vào nhóm" → "Thông tin nhóm" → "Mời thành viên" → bấm "Bình Trần". Bình thấy "Lời mời (1)" → mở → "Đồng ý" → thấy biệt danh của mình → vào nhóm. A và Bình nhắn tin; mỗi tin hiện "còn 15 phút".

#### 3.16.3 Danh sách màn hình AD

| Mã | Tên | Mục đích | Thành phần chính | Mã yêu cầu |
|---|---|---|---|---|
| SC-10 | Nhóm ẩn danh / Lời mời | Thấy và mở nhóm ẩn danh; thấy lời mời | Tiêu đề mục "Nhóm ẩn danh" kèm chấm; danh sách nhóm (biểu tượng mặt nạ, tên, chấm); nút "Tạo nhóm ẩn danh"; nút "Lời mời" kèm số | AD-01, AD-02, AD-04 (R-AD-23) |
| SC-11 | Tạo nhóm ẩn danh | Đặt tên nhóm | Ô "Tên nhóm"; dòng giải thích; "Tạo nhóm", "Hủy" | AD-01, AD-03 |
| SC-12 | Lời mời của tôi | Đồng ý hoặc từ chối | Mỗi dòng: tên nhóm, "Bạn được mời vào nhóm ẩn danh", "Đồng ý", "Từ chối" | AD-02 |
| SC-13 | Nhóm ẩn danh | Trò chuyện dưới biệt danh | Đầu: tên nhóm, "Bạn là {biệt danh}", nút "Thông tin nhóm"; dải cảnh báo; khung tin (biệt danh/"Bạn", giờ gửi, "còn n phút", nút "Xóa" của trưởng nhóm); ô soạn, "Gửi" | AD-03, AD-04, AD-05 |
| SC-14 | Thông tin nhóm ẩn danh | Xem biệt danh, quản lý nhóm | Tên nhóm; "{n}/50"; danh sách biệt danh; nút theo vai trò (FRS SCR-14) | AD-02, AD-03, AD-05, AD-06 |
| SC-15 | Mời thành viên | Chọn người để mời | Ô tìm (dùng lại SC-05); kết quả không đánh dấu "Đã là thành viên" | AD-02 |
| SC-16 | Yêu cầu chờ duyệt | Trưởng nhóm duyệt, từ chối, hủy | Dòng: avatar chữ cái + tên hiển thị thật, trạng thái, hạn còn lại, nút | AD-02 |
| SC-17 | Rời nhóm của trưởng nhóm | Bắt buộc chuyển quyền hoặc giải tán | Lời dẫn C-AD-05; 2 lựa chọn; danh sách biệt danh; nút xác nhận đổi chữ theo lựa chọn | AD-06 |

#### 3.16.4 Phác thảo bố cục (wireframe dạng chữ)

Bản phác thảo dạng chữ dưới đây được giữ lại để tham khảo nhanh. Từ 16/11/2026, khung chính thức nằm trong `wireframes/wireframe.html` bản 0.2 (các khung `#ad-main` đến `#ad-mobile`) và `ui-design/ui-design.html` bản 2.1 (OQ-92 đã chốt).

```
SC-03 + SC-10 (máy tính, cột trái)          SC-13 (cột phải)
┌──────────────────────────────┐  ┌──────────────────────────────────────────────┐
│ Chat nội bộ        [Tài khoản]│  │ ① Hội trà chiều               [Thông tin nhóm] │
│ [Tìm đồng nghiệp…]  [Tạo nhóm]│  │ ② Bạn là 🍉 Dưa hấu                            │
│ … danh sách hội thoại (CH-06) │  ├──────────────────────────────────────────────┤
├──────────────────────────────┤  │ ③ ⚠ Bạn đang ẩn danh dưới tên một loại quả.   │
│ ④ Nhóm ẩn danh ●   [Lời mời 2]│  │   Tin nhắn tự xóa sau 15 phút. Trưởng nhóm … │
│   🎭 Hội trà chiều          ● │  ├──────────────────────────────────────────────┤
│   🎭 CLB cầu lông             │  │        🥭 Xoài đã tham gia nhóm · còn 12 phút  │
│ [+ Tạo nhóm ẩn danh]          │  │ ⑤ 🍌 Chuối  09:05 · còn 13 phút        [Xóa]⑦ │
└──────────────────────────────┘  │    Trưa nay ăn bún chả không cả nhà?         │
                                  │                  Bạn  09:06 · còn 14 phút ⑥ │
                                  │                  Đi luôn! 🍜                 │
                                  ├──────────────────────────────────────────────┤
                                  │ [Nhập tin nhắn… (Shift+Enter để xuống dòng)] │
                                  │                                    [Gửi]     │
                                  └──────────────────────────────────────────────┘
① tên nhóm  ② biệt danh của mình (X-AD-01)  ③ dải cảnh báo cố định (X-AD-02)
④ mục Nhóm ẩn danh: chấm "có tin mới", không có số (R-AD-23); "Lời mời" có số
⑤ tin người khác: emoji + tên quả, giờ, thời gian còn lại  ⑥ tin của mình: "Bạn"
⑦ nút "Xóa" chỉ trưởng nhóm thấy

SC-14 (trưởng nhóm)                         SC-17
┌──────────────────────────────┐  ┌──────────────────────────────────────────────┐
│ Hội trà chiều          4/50   │  │ Rời nhóm                                      │
│ Thành viên:                   │  │ Bạn là trưởng nhóm. Trước khi rời nhóm, hãy   │
│  🍌 Chuối                     │  │ chuyển quyền cho một thành viên khác hoặc     │
│  🍉 Dưa hấu (Bạn)             │  │ giải tán nhóm.                                │
│  Ⓢ Sầu riêng                  │  │ (•) Chuyển quyền rồi rời nhóm                 │
│  🥭 Xoài                      │  │     [▼ Chọn biệt danh: 🍌 Chuối ]             │
│ [Mời thành viên]              │  │ ( ) Giải tán nhóm                             │
│ [Yêu cầu chờ duyệt (1)]       │  │     Mọi tin và thành viên sẽ bị xóa.          │
│ [Xóa thành viên]              │  │     Không thể khôi phục.                      │
│ [Xóa toàn bộ hội thoại]       │  │                [Hủy] [Chuyển quyền và rời nhóm]│
│ [Chuyển quyền trưởng nhóm]    │  └──────────────────────────────────────────────┘
│ [Giải tán nhóm]  (đỏ)         │
│ [Rời nhóm]       (đỏ)         │  Ⓢ = ảnh chữ cái "S" trên nền màu theo mã quả
└──────────────────────────────┘  (quả không có emoji – R-AD-11)
Thành viên thường chỉ thấy: danh sách biệt danh, "Mời thành viên", "Rời nhóm".
```

#### 3.16.5 Trạng thái giao diện của AD

| Mã | Trạng thái | Màn hình | Hiển thị |
|---|---|---|---|
| ST-AD-01 | Chưa có nhóm ẩn danh | SC-10 | I-AD01-01 + nút "Tạo nhóm ẩn danh" |
| ST-AD-02 | Không có lời mời | SC-12 | I-AD02-04; nút "Lời mời" không có số |
| ST-AD-03 | Nhóm chưa có tin | SC-13 | I-AD04-03 giữa khung tin |
| ST-AD-04 | Tin sắp hết hạn | SC-13 | "còn dưới 1 phút" (I-AD04-02), chữ `color.text.secondary` |
| ST-AD-05 | Gửi quá nhanh | SC-13 | E-AD04-01 dưới ô soạn; nội dung trong ô **được giữ lại** để gửi sau |
| ST-AD-06 | Tin quá dài | SC-13 | Bộ đếm "1.950/2.000" hiện từ 1.800 ký tự; vượt thì E-AD04-02, nút "Gửi" khóa |
| ST-AD-07 | Bị xóa khỏi nhóm khi đang mở | SC-13 → SC-03 | I-NH03, nhóm biến khỏi SC-10 |
| ST-AD-08 | Nhóm bị giải tán | SC-13/SC-10 → SC-03 | I-AD06-02 |
| ST-AD-09 | Vừa nhận quyền trưởng nhóm | SC-13, SC-14 | I-AD06-01; các nút trưởng nhóm hiện ra ngay |
| ST-AD-10 | Lời mời không còn hiệu lực | SC-12 | E-CH02-03, dòng lời mời biến mất |
| ST-AD-11 | Nhóm đủ 50 | SC-12, SC-15, SC-16 | E-AD02-03 |
| ST-AD-12 | Chọn biệt danh không còn hợp lệ | SC-14, SC-17 | E-AD06-02; danh sách biệt danh tải lại |
| ST-AD-13 | Nhóm chỉ còn trưởng nhóm | SC-17 | Chỉ còn lựa chọn "Giải tán nhóm" (R-AD-30) |
| ST-AD-14 | Đang tải, lỗi tải, mất kết nối, gửi lỗi | SC-13 | Dùng lại ST-04, ST-06, ST-07, ST-09 của MVP |

#### 3.16.6 Hiển thị biệt danh và thời gian còn lại [TK]

- **Biệt danh:** emoji cỡ `font.size.lg` trong ô 32 × 32 px, rồi tên quả `font.weight.medium`. Quả không có emoji: ảnh chữ cái đầu (viết hoa, bỏ dấu không cần) trên nền `color.avatar.1` … `color.avatar.5`, chọn theo băm của mã quả (LLD 3.14.2), chữ trắng (đạt AA như avatar MVP).
- **Không** dùng avatar chữ cái theo tên hiển thị thật (khác UI-11 của MVP).
- **Thời gian còn lại:** cập nhật mỗi 30 giây theo `expiresAt` trừ giờ hiện tại đã bù lệch với `serverNow` (LLD 3.14.4). Hiện "còn {n} phút" với n làm tròn lên khi còn từ 60 giây; dưới 60 giây hiện "còn dưới 1 phút". Đến hạn: gỡ tin (X-AD-04).
- **Tin hệ thống:** căn giữa, `font.size.sm`, `color.text.secondary`, chữ nghiêng, kèm "· còn n phút".
- **Trợ năng:** dòng thời gian còn lại **không** đặt trong vùng `aria-live` (tránh đọc liên tục); mỗi tin có nhãn đọc "{biệt danh}, {giờ gửi}, còn {n} phút: {nội dung}". Nút "Xóa" trên tin có nhãn ẩn "Xóa tin của {biệt danh}". Chấm "có tin mới" có nhãn ẩn "Có tin mới".

#### 3.16.7 Câu chữ trên giao diện AD

**Nhãn và gợi ý** [TK]:

| Vị trí | Nhãn | Gợi ý (placeholder) |
|---|---|---|
| SC-10 | Tiêu đề "Nhóm ẩn danh"; nút "Tạo nhóm ẩn danh"; nút "Lời mời" (có số: "Lời mời (2)") | – |
| SC-11 | Tiêu đề "Tạo nhóm ẩn danh"; ô "Tên nhóm"; dòng "Thành viên sẽ mang biệt danh là tên một loại quả. Tin nhắn tự xóa sau {thời gian tự xóa}."; nút "Tạo nhóm", "Hủy" | "vd: Hội trà chiều" |
| Hộp I-AD03-01 | Tiêu đề "Biệt danh của bạn"; nút "Vào nhóm" | – |
| SC-12 | Tiêu đề "Lời mời"; nút "Đồng ý", "Từ chối" | – |
| SC-13 | Nút "Thông tin nhóm", "Gửi", "Xóa" (trên tin, chỉ trưởng nhóm) | "Nhập tin nhắn… (Shift+Enter để xuống dòng)" |
| SC-14 | "Thành viên ({n}/50)"; nút "Mời thành viên", "Yêu cầu chờ duyệt", "Xóa thành viên", "Xóa toàn bộ hội thoại", "Chuyển quyền trưởng nhóm", "Giải tán nhóm", "Rời nhóm"; hậu tố "(Bạn)" | – |
| SC-15 | Tiêu đề "Mời thành viên" | "Tìm đồng nghiệp…" |
| SC-16 | Tiêu đề "Yêu cầu chờ duyệt"; trạng thái "Chờ bạn duyệt", "Chờ người được mời đồng ý"; "Hết hạn sau {n} ngày"; nút "Duyệt", "Từ chối", "Hủy lời mời" | – |
| SC-17 | Tiêu đề "Rời nhóm"; lựa chọn "Chuyển quyền rồi rời nhóm", "Giải tán nhóm"; ô chọn "Chọn biệt danh"; nút "Chuyển quyền và rời nhóm" / "Giải tán nhóm", "Hủy" | – |

**Thông báo, tin hệ thống, hộp xác nhận:** dùng **nguyên văn** FRS mục 3.6: E-AD02-01 đến E-AD06-02, I-AD01-01 đến I-AD06-02, S-AD-01 đến S-AD-05, C-AD-01 đến C-AD-07. Dải cảnh báo là I-AD03-03.

#### 3.16.8 Responsive

- **≥ 1024 px:** SC-10 nằm dưới danh sách hội thoại ở cột trái; SC-13 ở cột giữa; SC-14 là cột thứ ba (như OQ-49).
- **768–1023 px:** SC-14 mở thành khung trượt từ phải.
- **< 768 px:** SC-10 là một mục có thể thu gọn trong SC-03; mở nhóm thì SC-13 chiếm toàn màn hình, có nút "←"; dải cảnh báo thu còn 2 dòng, bấm "Xem thêm" để mở đủ câu (vẫn không đóng được). SC-14, SC-16 là trang riêng; SC-11, SC-15, SC-17 là hộp thoại toàn màn hình.

## 4. Bảng truy vết yêu cầu

### 4.1 Mã yêu cầu → màn hình, trạng thái, use case

| Mã | Màn hình / trạng thái | Use case | Có trong wireframe |
|---|---|---|---|
| TK-01 | SC-01, ST-01 | UC-01 | ✔ |
| TK-02 | SC-01, SC-09, ST-01 | UC-01, UC-04 | ✔ |
| TK-03 | SC-02, ST-02, menu "Đăng xuất" ở SC-03 | UC-02, UC-03 | ✔ |
| TK-04 | SC-09 | UC-04 | ✔ |
| TK-05 | SC-08 | UC-05 | ✔ |
| TK-06 | SC-03 (ô tìm), SC-05, ST-14 | UC-06 | ✔ |
| CH-01 | SC-05 → SC-04 | UC-07 | ✔ |
| CH-02 | SC-04, ST-09, ST-11 | UC-08 | ✔ |
| CH-03 | SC-04, ST-08 | UC-09 | ✔ |
| CH-06 | SC-03, ST-03, ST-04, ST-05, ST-06 | UC-10 | ✔ |
| NH-01 | SC-06, ST-10 | UC-12 | ✔ |
| NH-02 | SC-04 (nhóm) | UC-13 | ✔ |
| NH-03 | SC-07 (trưởng nhóm và thành viên), ST-12, ST-15 | UC-14, UC-15 | ✔ |
| NH-04 | SC-04 (nhóm): tin hệ thống | UC-16 | ✔ |
| TB-01 | SC-03 (ST-05), tiêu đề tab | UC-10, UC-11 | ✔ |
| NFR-04 | ST-13 | UC-17 | ✔ |
| NFR-11 | Mục 3.8; SC-03-M, SC-04-M | – | ✔ |
| NFR-12, NFR-08 | Mục 3.9, 3.13 | – | ✔ |
| NFR-13 | ST-07, ST-09 | UC-18 | ✔ |
| AD-01 (Could) | SC-10, SC-11, ST-AD-01 | UC-AD-01 | ✔ |
| AD-02 (Could) | SC-10, SC-12, SC-14, SC-15, SC-16, ST-AD-02, ST-AD-10, ST-AD-11 | UC-AD-02, UC-AD-03 | ✔ |
| AD-03 (Could) | SC-13 ("Bạn là …"), SC-14, hộp I-AD03-01 | UC-AD-01, UC-AD-03 | ✔ |
| AD-04 (Could) | SC-13, SC-10 (chấm), ST-AD-03 đến ST-AD-06 | UC-AD-04 | ✔ |
| AD-05 (Could) | SC-13 (nút "Xóa"), SC-14, ST-AD-07 | UC-AD-05, UC-AD-06 | ✔ |
| AD-06 (Could) | SC-14, SC-17, ST-AD-08, ST-AD-09, ST-AD-12, ST-AD-13 | UC-AD-07 đến UC-AD-09 | ✔ |

Kết quả: cả 15 mã MVP đều xuất hiện trên ít nhất một màn hình và có khung trong wireframe. Cả 6 mã AD đều có màn hình (mục 3.16) và có khung trong wireframe bản 0.2, UI design bản 2.1.

### 4.2 Bước nghiệm thu → màn hình

| Bước | Màn hình đi qua |
|---|---|
| AT-01 | SC-01 → SC-02 → SC-03 (trên hai trình duyệt) |
| AT-02 | SC-03 → SC-05 → SC-04 |
| AT-03 | SC-06 → SC-04 (nhóm) → SC-07 → SC-04 (tin hệ thống) |
| AT-04 | SC-03 (ST-05) → SC-04 → SC-03 (badge về 0) |
| AT-05 | SC-03 → đăng xuất → SC-02 → SC-04 |
| AT-06 | ST-13 |

## 5. ASSUMPTIONS / OPEN QUESTIONS

### 5.1 Câu hỏi mới cần quyết định

Số hiệu bắt đầu từ OQ-48, nối tiếp `07-data-flow.md` (OQ-41, OQ-42) và `09-detailed-design.md` (OQ-43 đến OQ-47).

| Mã | Câu hỏi | Ảnh hưởng | Giả định tạm đang áp dụng |
|---|---|---|---|
| OQ-48 | Nhóm **duyệt wireframe** chưa? Nếu cần sửa thì sửa những khung nào? | Bắt buộc phải có trước khi tạo `ui-design.html` và trước khi lập trình | **Đã chốt (14/11/2026):** không áp dụng bước ký duyệt wireframe. Mục 3.7.1 chỉ còn là danh sách tự kiểm tra. UI design bản 2.0 đã tạo. |
| OQ-49 | Trên máy tính (từ 1024 px), "Thông tin nhóm" mở thành cột thứ ba bên phải, hay mở thành hộp thoại? | SC-07, mục 3.8 | Cột thứ ba; ở 768–1023 px thì mở ngăn trượt |
| OQ-50 | Tổ chức có bộ nhận diện riêng (màu, logo) cần dùng không? | Mục 3.11.1 | Không có. Dùng màu xanh trung tính, không có logo. |
| OQ-51 | Dùng phông có sẵn của hệ điều hành, hay một phông riêng như Inter (phải tải về và đóng gói kèm)? | Mục 3.11.2 | Phông hệ điều hành: không phụ thuộc mạng, hiển thị đúng tiếng Việt |
| OQ-92 | (AD) Có cập nhật `wireframes/wireframe.html` và `ui-design/ui-design.html` cho SC-10 đến SC-17 không? | Mục 3.16, 3.7, 3.14 | **Đã chốt (16/11/2026):** đã cập nhật – wireframe bản 0.2 (8 khung AD), UI design bản 2.1 (SC-10 đến SC-17, ST-AD-01 đến ST-AD-14). Các điểm UI design khác mã nguồn hiện tại ghi ở mục 5.3 (D-14). |
| OQ-52 | Có chấp nhận mục tiêu tự đề xuất WCAG 2.1 AA (mục 3.10) không? Đề bài không yêu cầu tiêu chuẩn này. | Mục 3.10, 3.11 | Có, như một chỉ tiêu tự đề xuất, **không** phải điều kiện ĐẠT |

### 5.2 Câu hỏi kế thừa có ảnh hưởng tới giao diện

| Mã | Nội dung tóm tắt | Giả định đang áp dụng |
|---|---|---|
| OQ-02 | Trưởng nhóm có được rời nhóm không | Nhóm thường: không có nút "Rời nhóm" cho trưởng nhóm. Nhóm ẩn danh: có, mở SC-17 |
| OQ-81 đến OQ-91 (SRS) | Câu hỏi của AD | Đã chốt 15/11/2026; áp dụng ở mục 3.16 (ví dụ: chấm "có tin mới" chỉ giữ ở trình duyệt; SC-15 không đánh dấu thành viên) |
| OQ-07 | Định nghĩa "đã đọc" | Hội thoại đang mở và tab đang được chọn |
| OQ-16 | Đăng ký xong có tự đăng nhập không | Không; chuyển sang SC-02, ô tên đăng nhập điền sẵn |
| OQ-17 | Phím Enter dùng để làm gì | Enter gửi; Shift+Enter xuống dòng; trên điện thoại gửi bằng nút |
| OQ-18 | Tổng số chưa đọc hiện ở đâu | Tiêu đề tab "(N) Chat nội bộ" và badge trên biểu tượng ứng dụng |
| OQ-41 (07) | Có báo riêng cho người bị xóa khỏi nhóm không | Có: ST-12 |
| OQ-44 (09) | Thời gian chờ xác nhận gửi tin | 10 giây, sau đó hiện ST-09 |

### 5.3 Lựa chọn thiết kế / giả định [TK] của tài liệu này

| Mã | Giả định | Vị trí |
|---|---|---|
| D-01 | Mã SC-xx trùng số với SCR-xx của FRS; trạng thái đánh mã ST-01 đến ST-15 | Mục 2.1, 3.6 |
| D-02 | 5 nguyên tắc trải nghiệm X-01 đến X-05 | Mục 3.1 |
| D-03 | Không dùng persona hư cấu | Mục 3.2 |
| D-04 | Bố cục 3 mức độ rộng; cột thứ ba từ 1024 px; vùng chạm 44 px | Mục 3.8 |
| D-05 | Quy tắc tiếng Việt V-02 đến V-05 và V-08 | Mục 3.9 |
| D-06 | Yêu cầu tiếp cận A-01 đến A-09 | Mục 3.10 |
| D-07 | Toàn bộ design token | Mục 3.11 |
| D-08 | Quy tắc thành phần và trạng thái | Mục 3.12 |
| D-09 | Nhãn và gợi ý trong ô nhập | Mục 3.13 |
| D-10 | Danh sách tự kiểm tra W1 đến W7 (không ký duyệt) | Mục 3.7.1 |
| D-11 | (AD) Nguyên tắc X-AD-01 đến X-AD-05; bố cục và phác thảo SC-10 đến SC-17; trạng thái ST-AD-01 đến ST-AD-14 | Mục 3.16 |
| D-12 | (AD) Cách hiển thị biệt danh, thời gian còn lại (cập nhật 30 giây, làm tròn lên), hiệu ứng mờ dần, nhãn trợ năng | Mục 3.16.6 |
| D-13 | (AD) Nhãn, gợi ý của SC-10 đến SC-17; responsive của AD | Mục 3.16.7, 3.16.8 |
| D-14 | (AD) Những điểm UI design bản 2.1 **khác mã nguồn hiện tại** (nhánh `feat/ad-nhom-an-danh`), cần nhóm chọn sửa mã hay sửa thiết kế: (1) dải cảnh báo I-AD03-03 dùng `color.warning.bg`/`color.warning.text`, mã dùng nền xám `bg-subtle`; (2) dưới 768 px dải cảnh báo thu còn 2 dòng, có "Xem thêm" (mục 3.16.8) – mã chưa có; (3) dưới 768 px nút "Thông tin nhóm" thu thành biểu tượng ⓘ để dòng "Bạn là {biệt danh}" không bị cắt (X-AD-01) – mã giữ nút chữ; (4) tiêu đề SC-10 là nút thu gọn/mở rộng (FRS SCR-10) – mã chưa có; (5) mỗi dòng kết quả ở SC-15 có chữ "Mời" ở cuối, như chữ "Thêm" ở SC-07 – mã chưa có; (6) ở SC-17 chọn "Giải tán nhóm" thì mở thêm hộp xác nhận C-AD-07 (FRS-AD-06 luồng b) – mã hiện câu C-AD-07 ngay trong SC-17; (7) I-NH03 và I-AD06-02 hiện bằng dải thông báo như ST-12 của MVP – mã dùng hộp thông báo nhỏ, vốn chỉ dành cho thông báo thành công (mục 3.12). Prototype **không** thể hiện việc tải thêm 50 tin cũ của nhóm ẩn danh (R-AD-16a) vì dữ liệu mẫu ít tin. | Mục 3.14, 3.16 |

> Tài liệu này **không** chứa ảnh chụp sản phẩm đang chạy, kết quả kiểm thử hay số đo nào. Các tỉ lệ tương phản ở mục 3.11.1 là kết quả tính toán theo công thức, không phải đo trên sản phẩm.

## 6. Lịch sử thay đổi

| Phiên bản | Ngày | Nội dung thay đổi | Người thực hiện |
|---|---|---|---|
| 0.0 | 2026-11-13 | Tạo khung tài liệu trống | Nhóm 1 |
| 0.1 | 2026-11-14 | Soạn bản nháp đầu: sitemap, hành trình chính, 9 màn hình SC-01 đến SC-09, 15 trạng thái ST-01 đến ST-15, responsive, tiếng Việt, tiếp cận, design token có tính tương phản, thành phần, câu chữ giao diện, truy vết; tạo `wireframes/wireframe.html` (chờ duyệt). Chưa tạo UI design. | Nhóm 1 – vai trò Designer/BA |
| 0.2 | 2026-11-14 | Cập nhật theo `ui-design.html` bản 2.0: mục 3.14 ghi tệp đã tạo, nội dung bản 2.0 và hai điểm còn khác FRS-13 (OQ-70); khung điện thoại 360 px; mục 3.15 thêm "xác thực hai bước" vào danh sách không có trên giao diện; OQ-48 ghi giả định đang áp dụng. Đóng DOC-03 của `12-test-reports.md`. | Nhóm 1 |
| 0.3 | 2026-11-14 | Bỏ bước ký duyệt wireframe: mục 3.7.1 thành danh sách tự kiểm tra, chốt OQ-48. Mục 3.5 (SC-07) và 3.14 ghi cách đổi tên nhóm, thêm thành viên theo FRS-13 bản 0.3 (OQ-70 đã chốt). | Nhóm 1 |
| 0.4 | 2026-11-15 | Thêm giao diện của phần mở rộng **AD – Nhóm chat ẩn danh** (Could) theo [QĐ-AD]: mục 3.16 (nguyên tắc X-AD; sơ đồ trang và hành trình; 8 màn hình SC-10 đến SC-17; phác thảo bố cục dạng chữ; 14 trạng thái ST-AD; hiển thị biệt danh và thời gian còn lại; nhãn và gợi ý; responsive); mục 3.15 ghi ngoại lệ TN-12 và những gì không có trong nhóm ẩn danh; truy vết mục 4.1; OQ-92 (chưa cập nhật wireframe và UI design HTML); D-11 đến D-13. Không đổi SC-01 đến SC-09. | Nhóm 1 – vai trò Designer |
| 0.5 | 2026-11-16 | Cập nhật hai tệp HTML cho phần AD (chốt OQ-92): `wireframe.html` bản 0.2 thêm 8 khung SC-10 đến SC-17, ST-AD và bản điện thoại, danh sách tự kiểm tra W8–W11, sửa tiêu đề mục phê duyệt theo OQ-48; `ui-design.html` bản 2.1 thêm prototype bấm thử được SC-10 đến SC-17 và ST-AD-01 đến ST-AD-14. Mục 3.14, 3.16.4, truy vết 4.1 cập nhật theo; thêm D-14 (điểm thiết kế khác mã nguồn). Không đổi SC-01 đến SC-09. | Nhóm 1 – vai trò Designer (soạn bằng Claude) |
