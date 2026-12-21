# 04 - Use Cases

| Mục | Nội dung |
|---|---|
| Dự án | Ứng dụng chat nội bộ (MVP) – Nhóm 1 |
| Tệp | `docs/04-use-cases.md` |
| Phiên bản | 0.4 |
| Ngày | 2026-11-15 |
| Người soạn | Nhóm 1 – vai trò BA (họ tên thành viên: chưa cung cấp) |
| Người duyệt | Chưa xác định (BRD OQ-04) |
| Trạng thái | Draft – chờ xác nhận các câu hỏi ở mục 5.1 |

> **Ký hiệu nguồn dùng trong tài liệu**
> - **[PDF]**: nội dung do đề bài của giảng viên quy định. Đây là nguồn duy nhất cho yêu cầu nghiệp vụ.
> - **[SRS] / [FRS]**: kế thừa từ `docs/02-srs.md` hoặc `docs/03-frs.md` bản 0.2, gồm cả các giả định đã ghi trong hai tài liệu đó.
> - **[QĐ-AD]**: quyết định ngày 15/11/2026 đưa phần mở rộng AD – Nhóm chat ẩn danh vào phạm vi (BRD v0.4; SRS v0.3 mục 3.9; FRS v0.4 mục 3.8–3.11).
> - **[TK]**: lựa chọn thiết kế hoặc giả định mới của tài liệu này. Đề bài không quy định nội dung này và nó chưa được xác nhận. Danh sách đầy đủ ở mục 5.3.

## 1. Mục đích

Tài liệu mô tả **trình tự trao đổi giữa người dùng và hệ thống** cho từng việc người dùng muốn làm (gọi là use case), gồm:

- luồng chính: mọi việc diễn ra suôn sẻ;
- luồng thay thế: một cách khác vẫn dẫn tới kết quả đúng;
- luồng lỗi: dữ liệu sai, không có quyền, mất kết nối.

Tài liệu tập trung vào **nghiệp vụ**: ai làm gì, hệ thống kiểm tra gì, kết quả ra sao. Chi tiết màn hình, nút bấm và câu chữ thông báo nằm ở `03-frs.md` và `10-ui-ux.md`. Ở đây chỉ dẫn chiếu mã thông báo (E-xxx, I-xxx).

## 2. Nguồn tham chiếu và phạm vi

### 2.1 Nguồn tham chiếu

| Mã | Tài liệu | Tình trạng khi soạn |
|---|---|---|
| REF-01 | PDF "Đề bài thực hành: Xây dựng ứng dụng chat nội bộ (MVP)", giảng viên cung cấp, 5 trang | Đã đọc toàn văn |
| REF-02 | `docs/01-brd.md` bản 0.2 (nhánh `main`, commit `2124f35`) | Draft. Đã được chọn là BRD chính thức (OQ-13). Bản 0.2 giữ nguyên mọi mã BO, BR, OQ. |
| REF-03 | `docs/02-srs.md` bản 0.2 (commit `e93697b`) | Draft, đã rà soát, chưa được duyệt |
| REF-04 | `docs/03-frs.md` bản 0.2 (commit `e93697b`) | Draft, chưa được duyệt. Lấy các mã FRS-xx, AP-xx (quy tắc phân quyền) và E-xxx/I-xxx (mã thông báo). |
| REF-05 | `docs/06-erd.md` đến `docs/13-deployment.md` bản 0.1 | Draft. Chỉ dùng để **đối chiếu** khi rà soát bản 0.3 (mã lỗi, thứ tự kiểm tra quyền). Không lấy yêu cầu mới từ các tài liệu này. |

### 2.2 Phạm vi

- **Trong phạm vi:** use case cho đủ 15 mã MVP bắt buộc; một use case từ chối người ngoài đọc hội thoại (bước nghiệm thu AT-06); một use case cho việc khôi phục kết nối (đề bài chỉ "khuyến khích").
- **Phần mở rộng đã đăng ký (Could):** 9 use case UC-AD-01 đến UC-AD-09 cho AD – Nhóm chat ẩn danh [QĐ-AD], ở mục 3.7. Không thay đổi UC-01 đến UC-18.
- **Không thuộc phạm vi:** use case cho các tính năng mở rộng [PDF mục 6]. Vai trò quản trị viên chỉ xuất hiện khi làm QT-01, QT-02, nên **không có** trong MVP (xem mục 3.6).

## 3. Nội dung chính

### 3.1 Danh sách actor

| Actor | Loại | Mô tả | Được làm gì trong MVP | Nguồn |
|---|---|---|---|---|
| Khách | Chính | Người chưa đăng nhập | Đăng ký (UC-01); đăng nhập (UC-02) | PDF TK-01, TK-03 |
| Người dùng | Chính | Người đã đăng nhập, có phiên còn hiệu lực | Mọi use case tài khoản, chat 1-1, xem danh sách và số chưa đọc; tạo nhóm | PDF mục 3 |
| Thành viên nhóm | Chính | Người dùng thuộc một nhóm, không phải trưởng nhóm | Nhắn tin nhóm (UC-13); rời nhóm (UC-15) | PDF NH-02, NH-03 |
| Trưởng nhóm | Chính | Người dùng đã tạo nhóm. Đây là vai trò trong ứng dụng, **không** phải chức vụ trong tổ chức. | Mọi quyền của thành viên, cộng thêm thêm/xóa thành viên và đổi tên nhóm (UC-14) | PDF NH-01, NH-03 |
| Người dùng ngoài cuộc | Chính (trường hợp bị từ chối) | Người dùng đã đăng nhập nhưng **không** thuộc một hội thoại cụ thể | Không được làm gì với hội thoại đó (UC-17) | PDF mục 4, mục 5 bước 6 |
| Hệ thống | Phụ | Máy chủ ứng dụng | Tự ghi tin hệ thống (UC-16); đẩy tin realtime; cập nhật số chưa đọc; tự hủy phiên khi hết hạn | PDF NH-04, mục 2 |

Quan hệ giữa các actor: Trưởng nhóm và Thành viên nhóm **đều là** Người dùng, nên làm được mọi việc của Người dùng. Một người có thể là trưởng nhóm ở nhóm này và chỉ là thành viên ở nhóm khác.

### 3.2 Sơ đồ use case tổng quan

Mermaid không có ký hiệu UML use case chuẩn, nên sơ đồ quy ước như sau:

- hình tròn là actor;
- hình viên thuốc (bo tròn hai đầu) là use case;
- mũi tên liền là "actor thực hiện";
- mũi tên nét đứt ghi «include» là "use case này luôn gọi use case kia".

**Sơ đồ 1 – Tài khoản, chat 1-1 và thông báo**

```mermaid
flowchart LR
    K((Khách))
    ND((Người dùng))
    NN((Người dùng<br/>ngoài cuộc))
    HT((Hệ thống))

    subgraph S1["Hệ thống chat nội bộ"]
        UC01([UC-01 Đăng ký tài khoản])
        UC02([UC-02 Đăng nhập])
        UC03([UC-03 Đăng xuất])
        UC04([UC-04 Đổi mật khẩu])
        UC05([UC-05 Xem và sửa hồ sơ])
        UC06([UC-06 Tìm người dùng])
        UC07([UC-07 Mở hội thoại 1-1])
        UC08([UC-08 Gửi và nhận tin 1-1])
        UC09([UC-09 Xem lịch sử tin nhắn])
        UC10([UC-10 Xem danh sách hội thoại<br/>và số chưa đọc])
        UC11([UC-11 Đánh dấu đã đọc])
        UC17([UC-17 Từ chối người ngoài<br/>đọc hội thoại])
        UC18([UC-18 Khôi phục kết nối<br/>và gửi lại tin])
    end

    K --> UC01
    K --> UC02
    ND --> UC03
    ND --> UC04
    ND --> UC05
    ND --> UC06
    ND --> UC07
    ND --> UC08
    ND --> UC09
    ND --> UC10
    ND --> UC18
    NN --> UC17
    UC07 -. «include» .-> UC06
    UC07 -. «include» .-> UC09
    UC09 -. «include» .-> UC11
    UC08 -. «include» .-> UC10
    HT --> UC10
    HT --> UC03
```

**Sơ đồ 2 – Nhóm chat**

```mermaid
flowchart LR
    ND((Người dùng))
    TV((Thành viên nhóm))
    TN((Trưởng nhóm))
    HT((Hệ thống))

    subgraph S2["Hệ thống chat nội bộ – nhóm"]
        UC12([UC-12 Tạo nhóm])
        UC13([UC-13 Nhắn tin nhóm])
        UC14([UC-14 Quản lý thành viên<br/>và tên nhóm])
        UC15([UC-15 Rời nhóm])
        UC16([UC-16 Ghi tin hệ thống])
        UC06b([UC-06 Tìm người dùng])
    end

    ND --> UC12
    TV --> UC13
    TV --> UC15
    TN --> UC13
    TN --> UC14
    UC12 -. «include» .-> UC06b
    UC14 -. «include» .-> UC06b
    UC14 -. «include» .-> UC16
    UC15 -. «include» .-> UC16
    HT --> UC16
    ND -. trở thành .-> TN
```

### 3.3 Danh sách use case

| Mã UC | Tên | Actor chính | Mã yêu cầu (SRS) | FRS | Bước nghiệm thu |
|---|---|---|---|---|---|
| UC-01 | Đăng ký tài khoản | Khách | TK-01, TK-02 | FRS-01, FRS-02 | AT-01 |
| UC-02 | Đăng nhập | Khách | TK-03 | FRS-03 | AT-01, AT-05 |
| UC-03 | Đăng xuất (và phiên hết hạn) | Người dùng; Hệ thống | TK-03, NFR-03 | FRS-03 | AT-05 |
| UC-04 | Đổi mật khẩu | Người dùng | TK-04, TK-02 | FRS-04 | Không có bước riêng (*) |
| UC-05 | Xem và sửa hồ sơ | Người dùng | TK-05 | FRS-05 | Không có bước riêng (*) |
| UC-06 | Tìm người dùng | Người dùng | TK-06, NFR-09 | FRS-06 | AT-02, AT-03 (gián tiếp) |
| UC-07 | Mở hội thoại 1-1 | Người dùng | CH-01 | FRS-07 | AT-02 |
| UC-08 | Gửi và nhận tin 1-1 | Người dùng | CH-02, NFR-05, NFR-08 | FRS-08 | AT-02 |
| UC-09 | Xem lịch sử tin nhắn | Người dùng | CH-03, NFR-06, NFR-07 | FRS-09 | AT-05 |
| UC-10 | Xem danh sách hội thoại và số chưa đọc | Người dùng; Hệ thống | CH-06, TB-01 | FRS-10, FRS-15 | AT-04 |
| UC-11 | Đánh dấu đã đọc | Người dùng (thao tác gián tiếp) | TB-01, CH-06 | FRS-15 | AT-04 |
| UC-12 | Tạo nhóm | Người dùng (sau đó trở thành trưởng nhóm) | NH-01 | FRS-11 | AT-03 |
| UC-13 | Nhắn tin nhóm | Thành viên nhóm; Trưởng nhóm | NH-02 | FRS-12 | AT-03 |
| UC-14 | Quản lý thành viên và tên nhóm | Trưởng nhóm | NH-03, NH-04 | FRS-13, FRS-14 | AT-03 |
| UC-15 | Rời nhóm | Thành viên nhóm | NH-03, NH-04 | FRS-13, FRS-14 | AT-03 (gián tiếp) |
| UC-16 | Ghi tin hệ thống | Hệ thống | NH-04 | FRS-14 | AT-03 |
| UC-17 | Từ chối người ngoài đọc hội thoại | Người dùng ngoài cuộc | NFR-04, NFR-01; GR-02, GR-03 | FRS-16 | AT-06 |
| UC-18 | Khôi phục kết nối và gửi lại tin | Người dùng | NFR-13 (khuyến khích – Should) | FRS-17 | Không có bước riêng |

(*) TK-04 và TK-05 không có trong 6 bước nghiệm thu, nhưng vẫn bắt buộc theo PDF mục 3.

### 3.4 Đặc tả use case

Quy ước chung cho mọi use case:

- **Kiểm tra bảo mật** dẫn chiếu các quy tắc AP-xx trong `03-frs.md` mục 3.5.
- Mọi use case, trừ UC-01 và UC-02, đều có sẵn tiền điều kiện "người dùng có phiên đăng nhập còn hiệu lực" (AP-02). Nếu phiên hết hạn ở bất kỳ bước nào thì chuyển sang luồng UC-03-A2.
- Mỗi use case có một **sơ đồ luồng** ngay dưới bảng đặc tả. Sơ đồ vẽ lại đúng các bước trong bảng, không thêm yêu cầu mới. Số trên mỗi ô khớp với số bước trong bảng (1, 2, 3a, E1…). Cách đọc sơ đồ:
  - hình viên thuốc: điểm bắt đầu hoặc kết thúc; ô xanh lá là kết thúc thành công;
  - hình thoi: hệ thống kiểm tra một điều kiện, mỗi nhánh ra ghi kết quả kiểm tra;
  - ô đỏ: luồng lỗi hoặc bị từ chối (E1, E2…);
  - ô vàng: luồng thay thế (1a, 6a…);
  - mũi tên nét đứt: tình huống phát sinh, ví dụ mất kết nối hay tải lỗi.
- Để sơ đồ gọn, bước kiểm tra phiên đăng nhập (AP-02, chuyển sang UC-03-A2 khi hết hạn) chỉ được vẽ ở UC-03, UC-17 và UC-18. Ở các use case còn lại, bước này vẫn áp dụng như quy ước ở trên.

#### UC-01 – Đăng ký tài khoản

| Mục | Nội dung |
|---|---|
| Mục tiêu | Khách tự tạo được tài khoản để dùng ứng dụng [PDF mục 1] |
| Actor | Khách |
| Kích hoạt | Khách yêu cầu đăng ký tài khoản mới |
| Tiền điều kiện | Khách chưa đăng nhập |
| Hậu điều kiện (thành công) | Có thêm đúng 1 tài khoản. Mật khẩu chỉ được lưu dạng băm. Chưa có phiên đăng nhập nào được tạo [SRS; OQ-16]. |
| Hậu điều kiện (thất bại) | Không có tài khoản nào được tạo; dữ liệu không thay đổi |
| Luồng chính | 1. Khách cung cấp tên đăng nhập, mật khẩu và tên hiển thị [PDF].<br>2. Hệ thống kiểm tra định dạng tên đăng nhập (3–30 ký tự a–z, 0–9, ".", "_") [SRS TK].<br>3. Hệ thống kiểm tra mật khẩu: tối thiểu 8 ký tự, có chữ và số [PDF].<br>4. Hệ thống kiểm tra tên hiển thị dài 1–50 ký tự [SRS TK].<br>5. Hệ thống kiểm tra tên đăng nhập chưa tồn tại, không phân biệt hoa thường [PDF + SRS].<br>6. Hệ thống băm mật khẩu bằng bcrypt hoặc argon2 [PDF].<br>7. Hệ thống lưu tài khoản mới.<br>8. Hệ thống báo đăng ký thành công (I-TK01) và mời khách đăng nhập (chuyển sang UC-02). |
| Luồng thay thế | 1a. Khách gõ tên đăng nhập có chữ hoa → hệ thống tự chuyển thành chữ thường rồi tiếp tục bước 2 [FRS TK]. |
| Luồng lỗi | E1 (bước 2). Sai định dạng tên đăng nhập → báo E-TK01-02; quay lại bước 1.<br>E2 (bước 3). Mật khẩu không đạt → báo E-TK02-01; quay lại bước 1.<br>E3 (bước 4). Tên hiển thị không hợp lệ → báo E-TK01-03; quay lại bước 1.<br>E4 (bước 5). Tên đăng nhập đã tồn tại → báo E-TK01-01; không tạo tài khoản; quay lại bước 1.<br>E5. Hai khách đăng ký cùng một tên cùng lúc → chỉ một người thành công, người còn lại nhận E4 [FRS TK].<br>E6. Không kết nối được máy chủ → báo E-GEN-01.<br>E7 (bước 1). Bỏ trống một ô bắt buộc → báo E-GEN-02 dưới ô đó; quay lại bước 1 [FRS SCR-01]. |
| Kiểm tra bảo mật | AP-01. Máy chủ kiểm tra lại toàn bộ dữ liệu, không tin kết quả kiểm tra trên trình duyệt. Mật khẩu gốc không được lưu, không ghi vào nhật ký, không trả về trình duyệt [PDF TK-02]. |
| Mã liên kết | TK-01, TK-02, NFR-02 · FRS-01, FRS-02 · AT-01 |

**Sơ đồ luồng UC-01**

```mermaid
flowchart TD
    S(["Khách yêu cầu đăng ký"]) --> A["1. Cung cấp tên đăng nhập, mật khẩu, tên hiển thị"]
    A --> V{"Có bỏ trống ô bắt buộc?"}
    V -- Có --> E7["E7. Báo E-GEN-02 dưới ô đó"] --> A
    V -- Không --> A1["1a. Nếu có chữ hoa: tự chuyển thành chữ thường"]
    A1 --> B{"2. Tên đăng nhập đúng định dạng?<br/>3–30 ký tự a–z, 0–9, '.', '_'"}
    B -- Không --> E1["E1. Báo E-TK01-02"] --> A
    B -- Có --> C{"3. Mật khẩu ≥ 8 ký tự,<br/>có chữ và số?"}
    C -- Không --> E2["E2. Báo E-TK02-01"] --> A
    C -- Có --> D{"4. Tên hiển thị 1–50 ký tự?"}
    D -- Không --> E3["E3. Báo E-TK01-03"] --> A
    D -- Có --> F{"5. Tên đăng nhập chưa tồn tại?<br/>(không phân biệt hoa thường)"}
    F -- "Đã tồn tại / đăng ký trùng cùng lúc" --> E4["E4, E5. Báo E-TK01-01<br/>Không tạo tài khoản"] --> A
    F -- Chưa --> G["6. Băm mật khẩu (bcrypt/argon2)"]
    G --> H["7. Lưu tài khoản"]
    H --> I["8. Báo I-TK01"]
    I --> Z(["Chuyển sang UC-02 Đăng nhập"])
    A -. "mất kết nối" .-> E6["E6. Báo E-GEN-01"]
    class E1,E2,E3,E4,E6,E7 loi
    class Z xong
    class A1 tt
    classDef loi fill:#fde2e2,stroke:#c0392b,color:#000
    classDef xong fill:#e3f4e8,stroke:#2e7d32,color:#000
    classDef tt fill:#fff4d6,stroke:#b8860b,color:#000
```

#### UC-02 – Đăng nhập

| Mục | Nội dung |
|---|---|
| Mục tiêu | Người đã có tài khoản vào được ứng dụng [PDF TK-03] |
| Actor | Khách |
| Kích hoạt | Khách yêu cầu đăng nhập |
| Tiền điều kiện | Khách đã có tài khoản |
| Hậu điều kiện (thành công) | Có một phiên đăng nhập có thời hạn (8 giờ [SRS; OQ-06]); kết nối realtime được mở; người dùng thấy danh sách hội thoại (UC-10) |
| Hậu điều kiện (thất bại) | Không có phiên nào được tạo |
| Luồng chính | 1. Khách cung cấp tên đăng nhập và mật khẩu [PDF].<br>2. Hệ thống tìm tài khoản theo tên đăng nhập, không phân biệt hoa thường.<br>3. Hệ thống so khớp mật khẩu với giá trị băm đã lưu.<br>4. Hệ thống tạo phiên có thời hạn [PDF].<br>5. Hệ thống mở kết nối realtime cho phiên này.<br>6. Hệ thống trả về danh sách hội thoại kèm số chưa đọc (UC-10). |
| Luồng thay thế | 1a. Người dùng đã đăng nhập sẵn mà mở lại trang đăng nhập → hệ thống đưa thẳng tới danh sách hội thoại [FRS TK].<br>4a. Cùng tài khoản đăng nhập thêm ở trình duyệt khác → hệ thống tạo thêm một phiên riêng; các phiên đã có vẫn còn hiệu lực [TK; OQ-22]. |
| Luồng lỗi | E1. Bỏ trống thông tin → báo E-TK03-03.<br>E2 (bước 2 hoặc 3). Sai tên đăng nhập hoặc mật khẩu → báo E-TK03-01. Thông báo không nói rõ sai ở đâu [SRS TK]. Không tạo phiên.<br>E3. Không kết nối được máy chủ → báo E-GEN-01. |
| Kiểm tra bảo mật | AP-01. Thông báo lỗi chung để không lộ tên đăng nhập nào có tồn tại. Phiên chỉ được tạo sau khi mật khẩu khớp. Kết nối realtime chỉ được mở khi có phiên hợp lệ (AP-02). |
| Mã liên kết | TK-03, NFR-01, NFR-03 · FRS-03 · AT-01, AT-05 |

**Sơ đồ luồng UC-02**

```mermaid
flowchart TD
    S(["Khách yêu cầu đăng nhập"]) --> P{"Đã có phiên hợp lệ?"}
    P -- Có --> T1["1a. Đưa thẳng tới danh sách hội thoại"] --> Z
    P -- Chưa --> A["1. Cung cấp tên đăng nhập và mật khẩu"]
    A --> B{"Đủ thông tin?"}
    B -- Không --> E1["E1. Báo E-TK03-03"] --> A
    B -- Có --> C["2. Tìm tài khoản<br/>(không phân biệt hoa thường)"]
    C --> D{"3. Tài khoản tồn tại<br/>và mật khẩu khớp?"}
    D -- Không --> E2["E2. Báo E-TK03-01<br/>Không tạo phiên, không nói rõ sai ở đâu"] --> A
    D -- Có --> F["4. Tạo phiên có thời hạn (8 giờ)<br/>4a. Phiên ở trình duyệt khác vẫn giữ"]
    F --> G["5. Mở kết nối realtime"]
    G --> H["6. Trả về danh sách hội thoại (UC-10)"]
    H --> Z(["Đã đăng nhập"])
    A -. "mất kết nối" .-> E3["E3. Báo E-GEN-01"]
    class E1,E2,E3 loi
    class Z xong
    class T1 tt
    classDef loi fill:#fde2e2,stroke:#c0392b,color:#000
    classDef xong fill:#e3f4e8,stroke:#2e7d32,color:#000
    classDef tt fill:#fff4d6,stroke:#b8860b,color:#000
```

#### UC-03 – Đăng xuất (và phiên hết hạn)

| Mục | Nội dung |
|---|---|
| Mục tiêu | Kết thúc phiên làm việc an toàn: phiên cũ không thể dùng lại [PDF TK-03] |
| Actor | Người dùng (tự đăng xuất); Hệ thống (phiên hết hạn) |
| Kích hoạt | Người dùng yêu cầu đăng xuất; hoặc phiên đến hạn |
| Tiền điều kiện | Người dùng có phiên đang hiệu lực |
| Hậu điều kiện | Phiên bị hủy ở máy chủ; mọi yêu cầu và kết nối realtime dùng phiên đó đều bị từ chối. **Dữ liệu tin nhắn không thay đổi** và còn nguyên khi đăng nhập lại [PDF mục 5 bước 5]. |
| Luồng chính | 1. Người dùng yêu cầu đăng xuất.<br>2. Hệ thống hủy phiên ở máy chủ ngay lập tức [PDF].<br>3. Hệ thống đóng kết nối realtime của phiên đó.<br>4. Trình duyệt xóa thông tin phiên đang giữ.<br>5. Hệ thống đưa người dùng về trạng thái chưa đăng nhập (có thể chạy lại UC-02). |
| Luồng thay thế | A1. Cùng tài khoản đang mở ở trình duyệt khác → chỉ phiên hiện tại bị hủy; các phiên khác vẫn hoạt động [TK; OQ-22].<br>A2. Phiên hết hạn (hệ thống kích hoạt): ở bất kỳ use case nào, khi máy chủ nhận yêu cầu có phiên đã hết hạn → từ chối, báo E-TK03-02, đóng kết nối realtime, đưa người dùng về trạng thái chưa đăng nhập. Máy chủ cũng **tự** đóng kết nối realtime đúng lúc phiên hết hạn, không chờ người dùng thao tác [FRS FRS-03]. |
| Luồng lỗi | E1 (bước 2). Không kết nối được máy chủ khi đăng xuất → trình duyệt vẫn xóa thông tin phiên và đưa người dùng về trạng thái chưa đăng nhập. Phiên ở máy chủ sẽ tự hết hạn đúng thời hạn [TK; ghi nhận ở rủi ro mục 5.3, U-06]. |
| Kiểm tra bảo mật | AP-02, AP-12. Phiên bị hủy ở máy chủ, không chỉ ở trình duyệt. Kiểm chứng: dùng lại phiên cũ thì bị từ chối 100% (AC-FRS03-3). |
| Mã liên kết | TK-03, NFR-03 · FRS-03 · AT-05 |

**Sơ đồ luồng UC-03**

```mermaid
flowchart TD
    S1(["Người dùng yêu cầu đăng xuất"]) --> N{"Kết nối được máy chủ?"}
    N -- Có --> B["2. Máy chủ hủy phiên ngay lập tức<br/>A1. Chỉ hủy phiên hiện tại"]
    B --> C["3. Đóng kết nối realtime của phiên"]
    C --> D["4. Trình duyệt xóa thông tin phiên"]
    D --> Z(["5. Về trạng thái chưa đăng nhập"])
    N -- Không --> E1["E1. Trình duyệt vẫn xóa thông tin phiên<br/>Phiên ở máy chủ tự hết hạn"] --> Z
    S2(["A2. Hệ thống: yêu cầu mang phiên đã hết hạn"]) --> X["Máy chủ từ chối, báo E-TK03-02"]
    X --> X2["Đóng kết nối realtime"] --> Z
    class E1,X loi
    class Z xong
    classDef loi fill:#fde2e2,stroke:#c0392b,color:#000
    classDef xong fill:#e3f4e8,stroke:#2e7d32,color:#000
    classDef tt fill:#fff4d6,stroke:#b8860b,color:#000
```

#### UC-04 – Đổi mật khẩu

| Mục | Nội dung |
|---|---|
| Mục tiêu | Người dùng tự thay mật khẩu của mình [PDF TK-04] |
| Actor | Người dùng |
| Kích hoạt | Người dùng yêu cầu đổi mật khẩu |
| Tiền điều kiện | Đã đăng nhập [PDF] |
| Hậu điều kiện (thành công) | Chỉ mật khẩu mới (dạng băm) có hiệu lực; phiên hiện tại vẫn giữ [SRS TK] |
| Hậu điều kiện (thất bại) | Mật khẩu không đổi |
| Luồng chính | 1. Người dùng cung cấp mật khẩu cũ và mật khẩu mới [PDF].<br>2. Hệ thống xác định tài khoản **từ phiên**.<br>3. Hệ thống so khớp mật khẩu cũ.<br>4. Hệ thống kiểm tra mật khẩu mới theo quy tắc TK-02.<br>5. Hệ thống băm và lưu mật khẩu mới.<br>6. Hệ thống báo thành công (I-TK04). |
| Luồng thay thế | 4a. Mật khẩu mới trùng mật khẩu cũ → vẫn chấp nhận, vì đề bài không cấm [FRS TK]. |
| Luồng lỗi | E1 (bước 3). Mật khẩu cũ sai → báo E-TK04-01; mật khẩu không đổi.<br>E2 (bước 4). Mật khẩu mới không đạt → báo E-TK02-01.<br>E3. Phiên hết hạn → UC-03-A2.<br>E4 (bước 1). Bỏ trống mật khẩu cũ hoặc mật khẩu mới → báo E-GEN-02 dưới ô đó [FRS FRS-04]. |
| Kiểm tra bảo mật | AP-03. Chỉ đổi được mật khẩu của tài khoản gắn với phiên; máy chủ bỏ qua mọi mã tài khoản do trình duyệt gửi lên. Bắt buộc có mật khẩu cũ đúng. |
| Mã liên kết | TK-04, TK-02, NFR-02 · FRS-04 · không có bước nghiệm thu riêng |

**Sơ đồ luồng UC-04**

```mermaid
flowchart TD
    S(["Người dùng yêu cầu đổi mật khẩu"]) --> A["1. Cung cấp mật khẩu cũ và mật khẩu mới"]
    A --> V{"Có bỏ trống ô nào?"}
    V -- Có --> E4["E4. Báo E-GEN-02 dưới ô đó"] --> A
    V -- Không --> B["2. Xác định tài khoản từ phiên<br/>(bỏ qua mã tài khoản trình duyệt gửi)"]
    B --> C{"3. Mật khẩu cũ đúng?"}
    C -- Không --> E1["E1. Báo E-TK04-01<br/>Mật khẩu không đổi"] --> A
    C -- Có --> D{"4. Mật khẩu mới đạt TK-02?<br/>4a. Trùng mật khẩu cũ vẫn chấp nhận"}
    D -- Không --> E2["E2. Báo E-TK02-01"] --> A
    D -- Có --> F["5. Băm và lưu mật khẩu mới"]
    F --> G["6. Báo I-TK04, phiên hiện tại giữ nguyên"]
    G --> Z(["Hoàn tất"])
    class E1,E2,E4 loi
    class Z xong
    classDef loi fill:#fde2e2,stroke:#c0392b,color:#000
    classDef xong fill:#e3f4e8,stroke:#2e7d32,color:#000
    classDef tt fill:#fff4d6,stroke:#b8860b,color:#000
```

#### UC-05 – Xem và sửa hồ sơ

| Mục | Nội dung |
|---|---|
| Mục tiêu | Người dùng xem và cập nhật tên hiển thị của mình [PDF TK-05] |
| Actor | Người dùng |
| Kích hoạt | Người dùng yêu cầu xem hồ sơ |
| Tiền điều kiện | Đã đăng nhập |
| Hậu điều kiện | Tên hiển thị mới được lưu và hiện với những người khác từ lần tải dữ liệu tiếp theo của họ [SRS TK] |
| Luồng chính | 1. Người dùng yêu cầu xem hồ sơ.<br>2. Hệ thống trả về tên đăng nhập (không sửa được), tên hiển thị và avatar dạng chữ cái đầu [PDF].<br>3. Người dùng cung cấp tên hiển thị mới.<br>4. Hệ thống kiểm tra độ dài 1–50 ký tự [SRS TK].<br>5. Hệ thống lưu và báo thành công (I-TK05); avatar đổi theo chữ cái đầu của tên mới. |
| Luồng thay thế | 3a. Người dùng chỉ xem, không sửa → kết thúc sau bước 2. |
| Luồng lỗi | E1 (bước 4). Tên rỗng hoặc dài hơn 50 ký tự → báo E-TK01-03.<br>E2. Phiên hết hạn → UC-03-A2. |
| Kiểm tra bảo mật | AP-03. Chỉ sửa được hồ sơ của chính mình. Tên hiển thị được hiện dưới dạng chữ thuần ở mọi nơi (FRS UI-09). |
| Mã liên kết | TK-05 · FRS-05 · không có bước nghiệm thu riêng |

**Sơ đồ luồng UC-05**

```mermaid
flowchart TD
    S(["1. Người dùng yêu cầu xem hồ sơ"]) --> A["2. Trả về tên đăng nhập (chỉ xem),<br/>tên hiển thị, avatar chữ cái đầu"]
    A --> Q{"Người dùng muốn sửa tên?"}
    Q -- Không --> Z1(["3a. Chỉ xem, kết thúc"])
    Q -- Có --> B["3. Cung cấp tên hiển thị mới"]
    B --> C{"4. Dài 1–50 ký tự?"}
    C -- Không --> E1["E1. Báo E-TK01-03"] --> B
    C -- Có --> D["5. Lưu, báo I-TK05, avatar cập nhật"]
    D --> Z2(["Hoàn tất"])
    class E1 loi
    class Z1,Z2 xong
    classDef loi fill:#fde2e2,stroke:#c0392b,color:#000
    classDef xong fill:#e3f4e8,stroke:#2e7d32,color:#000
    classDef tt fill:#fff4d6,stroke:#b8860b,color:#000
```

#### UC-06 – Tìm người dùng

| Mục | Nội dung |
|---|---|
| Mục tiêu | Tìm được đồng nghiệp để bắt đầu chat hoặc thêm vào nhóm [PDF TK-06] |
| Actor | Người dùng |
| Kích hoạt | Người dùng nhập từ khóa tìm kiếm; hoặc được gọi từ UC-07, UC-12, UC-14 |
| Tiền điều kiện | Đã đăng nhập |
| Hậu điều kiện | Người dùng nhận được danh sách tối đa 20 tài khoản khớp từ khóa [SRS TK] |
| Luồng chính | 1. Người dùng cung cấp từ khóa có ít nhất 2 ký tự [SRS TK].<br>2. Hệ thống tìm theo tên đăng nhập **hoặc** tên hiển thị, kiểu "chứa chuỗi", không phân biệt hoa thường [PDF], có phân biệt dấu [SRS TK; OQ-08]. Từ khóa và dữ liệu đều được chuẩn hóa Unicode NFC trước khi so sánh, nên chữ có dấu gõ theo kiểu dựng sẵn hay tổ hợp đều cho cùng kết quả [SRS GR-04].<br>3. Hệ thống loại người đang tìm ra khỏi kết quả [SRS TK].<br>4. Hệ thống trả về tên hiển thị và tên đăng nhập của từng kết quả.<br>5. Người dùng chọn một người, rồi đi tiếp sang UC-07, hoặc quay lại UC-12/UC-14 để chọn thành viên. |
| Luồng thay thế | 4a. Không có kết quả → báo I-TK06; người dùng có thể nhập từ khóa khác. |
| Luồng lỗi | E1 (bước 1). Từ khóa ngắn hơn 2 ký tự → báo I-TK06-2; không tìm.<br>E2. Không kết nối được máy chủ → báo E-GEN-01. |
| Kiểm tra bảo mật | AP-04. Chỉ trả về thông tin công khai; không bao giờ trả mật khẩu băm, phiên hay dữ liệu nội bộ. |
| Mã liên kết | TK-06, NFR-09, NFR-08 · FRS-06 · AT-02, AT-03 (gián tiếp) |

**Sơ đồ luồng UC-06**

```mermaid
flowchart TD
    S(["Người dùng nhập từ khóa<br/>hoặc được gọi từ UC-07, UC-12, UC-14"]) --> A{"1. Từ khóa ≥ 2 ký tự?"}
    A -- Không --> E1["E1. Báo I-TK06-2, không tìm"] --> S
    A -- Có --> B["2. Tìm theo tên đăng nhập hoặc tên hiển thị<br/>không phân biệt hoa thường, có phân biệt dấu"]
    B --> C["3. Loại người đang tìm khỏi kết quả"]
    C --> D{"Có kết quả?"}
    D -- Không --> F["4a. Báo I-TK06"] --> S
    D -- Có --> G["4. Trả về tối đa 20 kết quả<br/>chỉ tên đăng nhập và tên hiển thị"]
    G --> H["5. Người dùng chọn một người"]
    H --> Z(["Sang UC-07, hoặc quay lại UC-12 / UC-14"])
    B -. "mất kết nối" .-> E2["E2. Báo E-GEN-01"]
    class E1,E2 loi
    class Z xong
    class F tt
    classDef loi fill:#fde2e2,stroke:#c0392b,color:#000
    classDef xong fill:#e3f4e8,stroke:#2e7d32,color:#000
    classDef tt fill:#fff4d6,stroke:#b8860b,color:#000
```

#### UC-07 – Mở hội thoại 1-1

| Mục | Nội dung |
|---|---|
| Mục tiêu | Bắt đầu hoặc tiếp tục trò chuyện riêng với một đồng nghiệp, không tạo hội thoại trùng [PDF CH-01] |
| Actor | Người dùng |
| Kích hoạt | Người dùng chọn một người từ kết quả tìm kiếm (UC-06) |
| Tiền điều kiện | Đã đăng nhập; người được chọn tồn tại và không phải chính mình |
| Hậu điều kiện | Mỗi cặp người dùng có **duy nhất 1** hội thoại 1-1. Người dùng đang ở trong hội thoại đó và thấy các tin gần nhất. |
| Luồng chính | 1. Người dùng chọn người B (include UC-06).<br>2. Hệ thống tìm hội thoại 1-1 giữa người dùng và B.<br>3. Chưa có hội thoại → hệ thống tạo mới [PDF].<br>4. Hệ thống trả về hội thoại và 50 tin gần nhất (include UC-09). Với hội thoại mới thì danh sách tin rỗng. |
| Luồng thay thế | 3a. Đã có hội thoại → hệ thống mở lại đúng hội thoại cũ, không tạo mới [PDF].<br>3b. A và B cùng mở hội thoại với nhau cùng lúc → hệ thống vẫn chỉ tạo 1 hội thoại [FRS TK].<br>4a. Hội thoại mới chưa có tin → hội thoại chưa hiện trong danh sách của B cho đến khi có tin đầu tiên [SRS TK]. |
| Luồng lỗi | E1. Chọn chính mình (chỉ xảy ra khi gọi thẳng máy chủ) → báo E-CH01-01 [SRS TK].<br>E2. B không còn tồn tại → báo E-CH02-03. |
| Kiểm tra bảo mật | AP-05. Hội thoại chỉ có đúng 2 thành viên là người dùng và B. Không ai khác thêm được vào hội thoại 1-1. |
| Mã liên kết | CH-01 · FRS-07 · AT-02 |

**Sơ đồ luồng UC-07**

```mermaid
flowchart TD
    S(["1. Người dùng chọn B (từ UC-06)"]) --> V{"B hợp lệ?"}
    V -- "Là chính mình" --> E1["E1. Báo E-CH01-01"]
    V -- "B không tồn tại" --> E2["E2. Báo E-CH02-03"]
    V -- "Hợp lệ" --> B{"2. Đã có hội thoại 1-1<br/>giữa hai người?"}
    B -- Có --> R["3a. Mở lại hội thoại cũ"] --> L
    B -- Chưa --> C["3. Tạo hội thoại mới<br/>3b. Hai người mở cùng lúc vẫn chỉ tạo 1"]
    C --> L["4. Trả về hội thoại và 50 tin gần nhất (UC-09)"]
    C -. "4a" .-> N["Chưa hiện trong danh sách của B<br/>cho đến khi có tin đầu tiên"]
    L --> Z(["Người dùng đang ở trong hội thoại"])
    class E1,E2 loi
    class Z xong
    class R,N tt
    classDef loi fill:#fde2e2,stroke:#c0392b,color:#000
    classDef xong fill:#e3f4e8,stroke:#2e7d32,color:#000
    classDef tt fill:#fff4d6,stroke:#b8860b,color:#000
```

#### UC-08 – Gửi và nhận tin 1-1

| Mục | Nội dung |
|---|---|
| Mục tiêu | Trao đổi tin văn bản tiếng Việt tức thời [PDF CH-02] |
| Actor | Người dùng (người gửi); người kia trong hội thoại (người nhận) |
| Kích hoạt | Người gửi gửi một tin trong hội thoại 1-1 |
| Tiền điều kiện | Đã đăng nhập; người gửi là thành viên của hội thoại (UC-07) |
| Hậu điều kiện | Tin được lưu trong cơ sở dữ liệu [PDF mục 4], kèm người gửi và thời điểm do máy chủ ghi. Người nhận đang trực tuyến thấy tin trong dưới 2 giây [PDF]. Danh sách hội thoại và số chưa đọc của người nhận được cập nhật (UC-10). |
| Luồng chính | 1. Người gửi soạn nội dung: tiếng Việt có dấu, có thể nhiều dòng [PDF].<br>2. Hệ thống kiểm tra nội dung không rỗng và không quá 5.000 ký tự [PDF]. Độ dài đếm theo ký tự Unicode sau khi chuẩn hóa NFC, nên mỗi chữ có dấu như "ệ" tính là 1 ký tự [SRS CH-02 R3].<br>3. Hệ thống kiểm tra người gửi là thành viên hiện tại của hội thoại.<br>4. Hệ thống lưu tin, lấy người gửi từ phiên và thời điểm theo đồng hồ máy chủ, rồi gửi lại cho người gửi xác nhận "đã lưu". Tin được gửi lên qua kênh realtime, kèm một mã chống trùng do trình duyệt tạo [SRS mục 3.7; FRS F-18].<br>5. Hệ thống đẩy tin realtime qua kết nối WebSocket mã hóa (WSS) tới các thành viên đang kết nối [PDF].<br>6. Người nhận đang xem hội thoại thấy tin ngay; tin được tính là đã đọc (UC-11).<br>7. Hệ thống cập nhật thứ tự danh sách hội thoại của cả hai người (include UC-10). |
| Luồng thay thế | 6a. Người nhận đang ở hội thoại khác, hoặc đang ở tab trình duyệt khác → số chưa đọc của người nhận tăng 1 và được đẩy realtime (UC-10) [FRS TK].<br>6b. Người nhận đang ngoại tuyến → tin vẫn được lưu, số chưa đọc tăng; lần đăng nhập sau người nhận thấy tin và badge (UC-02, UC-10) [TK]. |
| Luồng lỗi | E1 (bước 2). Nội dung rỗng, hoặc chỉ gồm khoảng trắng và xuống dòng → không gửi [SRS CH-02 R4].<br>E2 (bước 2). Quá 5.000 ký tự → báo E-CH02-01; không lưu.<br>E3 (bước 3). Người gửi không phải thành viên → từ chối với E-CH02-03 (xem UC-17).<br>E4 (bước 4–5). Mất kết nối khi đang gửi, hoặc người gửi không nhận được xác nhận "đã lưu" trong thời gian chờ → tin được đánh dấu "Gửi lỗi", người gửi có thể gửi lại (UC-18) [FRS-08 E3].<br>E5. Phiên hết hạn → UC-03-A2. |
| Kiểm tra bảo mật | AP-06, AP-07, AP-11. Máy chủ kiểm tra lại quyền thành viên và độ dài; không tin người gửi do trình duyệt khai báo. Tin chỉ được đẩy tới thành viên hiện tại. Nội dung được hiển thị dạng chữ thuần, không chạy như mã lệnh (FRS UI-09). |
| Mã liên kết | CH-02, NFR-01, NFR-05, NFR-08 · FRS-08 · AT-02 |

**Sơ đồ luồng UC-08**

```mermaid
flowchart TD
    S(["1. Người gửi soạn tin<br/>(tiếng Việt có dấu, nhiều dòng)"]) --> A{"2. Nội dung không rỗng?"}
    A -- "Rỗng / chỉ khoảng trắng" --> E1["E1. Không gửi"]
    A -- Có --> B{"2. Không quá 5.000 ký tự?"}
    B -- Quá --> E2["E2. Báo E-CH02-01, không lưu"]
    B -- Đạt --> K{"Kết nối ổn định?"}
    K -- Không --> E4["E4. Đánh dấu 'Gửi lỗi' (UC-18)"]
    K -- Có --> C{"3. Người gửi là thành viên hiện tại?"}
    C -- Không --> E3["E3. Từ chối, E-CH02-03 (UC-17)"]
    C -- Có --> F["4. Lưu tin: người gửi lấy từ phiên,<br/>thời điểm theo máy chủ"]
    F --> G["5. Đẩy realtime qua WSS<br/>tới thành viên đang kết nối"]
    G --> H{"Người nhận đang ở đâu?"}
    H -- "Đang xem hội thoại" --> I["6. Thấy tin ngay, tính là đã đọc (UC-11)"]
    H -- "Hội thoại hoặc tab khác" --> J["6a. Số chưa đọc +1, đẩy realtime"]
    H -- "Ngoại tuyến" --> L["6b. Tin đã lưu, thấy khi đăng nhập lại"]
    I --> M["7. Cập nhật thứ tự danh sách hội thoại (UC-10)"]
    J --> M
    L --> M
    M --> Z(["Hoàn tất"])
    class E1,E2,E3,E4 loi
    class Z xong
    class J,L tt
    classDef loi fill:#fde2e2,stroke:#c0392b,color:#000
    classDef xong fill:#e3f4e8,stroke:#2e7d32,color:#000
    classDef tt fill:#fff4d6,stroke:#b8860b,color:#000
```

#### UC-09 – Xem lịch sử tin nhắn

| Mục | Nội dung |
|---|---|
| Mục tiêu | Xem lại toàn bộ nội dung đã trao đổi [PDF CH-03] |
| Actor | Người dùng là thành viên của hội thoại |
| Kích hoạt | Người dùng mở một hội thoại; hoặc yêu cầu xem các tin cũ hơn |
| Tiền điều kiện | Đã đăng nhập; là thành viên hiện tại của hội thoại |
| Hậu điều kiện | Người dùng thấy các tin theo thứ tự thời gian, không trùng và không thiếu tin |
| Luồng chính | 1. Người dùng mở hội thoại.<br>2. Hệ thống kiểm tra người dùng là thành viên hiện tại.<br>3. Hệ thống trả về 50 tin gần nhất [PDF], gồm cả tin hệ thống nếu là nhóm.<br>4. Hội thoại đang được xem nên hệ thống đánh dấu đã đọc (include UC-11).<br>5. Người dùng yêu cầu xem tin cũ hơn.<br>6. Hệ thống trả về tối đa 50 tin cũ hơn tin cũ nhất người dùng đang có [PDF; FRS TK].<br>7. Lặp lại bước 5–6 cho đến khi hết tin; hệ thống báo I-CH03. |
| Luồng thay thế | 3a. Hội thoại chưa có tin → trả về danh sách rỗng.<br>6a. Có tin mới đến trong lúc người dùng đang xem tin cũ → tin mới được thêm vào cuối, các đợt tải tin cũ không bị lệch hay trùng [SRS TK]. |
| Luồng lỗi | E1 (bước 2). Không phải thành viên → từ chối với E-CH02-03 (UC-17).<br>E2 (bước 3, 6). Tải lỗi → báo E-CH03-01, người dùng có thể thử lại.<br>E3. Phiên hết hạn → UC-03-A2. |
| Kiểm tra bảo mật | AP-06. Quyền được kiểm tra ở **mỗi** lần tải, không chỉ lần mở đầu tiên. Người đã rời hoặc bị xóa khỏi nhóm không tải được nữa, kể cả tin cũ [SRS TK; OQ-12]. Máy chủ trả tối đa 50 tin mỗi lần, kể cả khi trình duyệt xin nhiều hơn. |
| Mã liên kết | CH-03, NFR-06, NFR-07 · FRS-09 · AT-05 |

**Sơ đồ luồng UC-09**

```mermaid
flowchart TD
    S(["1. Người dùng mở hội thoại"]) --> A{"2. Là thành viên hiện tại?"}
    A -- Không --> E1["E1. Từ chối, E-CH02-03 (UC-17)"]
    A -- Có --> B["3. Trả về 50 tin gần nhất<br/>3a. Danh sách rỗng nếu chưa có tin"]
    B --> C["4. Đánh dấu đã đọc (UC-11)"]
    C --> D{"5. Người dùng muốn xem tin cũ hơn?"}
    D -- Không --> Z(["Kết thúc"])
    D -- Có --> P{"Kiểm tra lại: vẫn là thành viên?"}
    P -- Không --> E1
    P -- Có --> F["6. Trả về tối đa 50 tin<br/>cũ hơn tin cũ nhất đang có"]
    F --> G{"Còn tin cũ hơn?"}
    G -- Còn --> D
    G -- Hết --> H["7. Báo I-CH03"] --> Z
    B -. "tải lỗi" .-> E2["E2. Báo E-CH03-01, cho thử lại"]
    F -. "tải lỗi" .-> E2
    F -. "6a. có tin mới đến" .-> N["Tin mới thêm vào cuối,<br/>các đợt tải không trùng, không thiếu"]
    class E1,E2 loi
    class Z xong
    class N tt
    classDef loi fill:#fde2e2,stroke:#c0392b,color:#000
    classDef xong fill:#e3f4e8,stroke:#2e7d32,color:#000
    classDef tt fill:#fff4d6,stroke:#b8860b,color:#000
```

#### UC-10 – Xem danh sách hội thoại và số chưa đọc

| Mục | Nội dung |
|---|---|
| Mục tiêu | Người dùng biết có những cuộc trò chuyện nào, cuộc nào mới nhất và còn bao nhiêu tin chưa đọc [PDF CH-06, TB-01] |
| Actor | Người dùng; Hệ thống (đẩy cập nhật) |
| Kích hoạt | Người dùng đăng nhập hoặc mở lại ứng dụng; hoặc hệ thống có tin mới hay tin hệ thống |
| Tiền điều kiện | Đã đăng nhập |
| Hậu điều kiện | Danh sách đúng thứ tự và đúng số chưa đọc trên từng hội thoại; tổng số chưa đọc chính xác |
| Luồng chính | 1. Hệ thống lấy các hội thoại mà người dùng là thành viên hiện tại.<br>2. Với mỗi hội thoại, hệ thống trả về: tên (người kia hoặc tên nhóm), trích đoạn tin cuối, thời gian tin cuối và số chưa đọc của riêng người dùng này [PDF].<br>3. Hệ thống sắp xếp hội thoại có tin mới nhất lên đầu [PDF].<br>4. Hệ thống tính tổng số chưa đọc của mọi hội thoại để hiển thị trên tab và biểu tượng ứng dụng [PDF]. Số lớn hơn 99 được hiển thị là "99+" [SRS TB-01 R5].<br>5. Khi có tin mới (UC-08, UC-13) hoặc tin hệ thống (UC-16), hệ thống đẩy cập nhật realtime: hội thoại đó lên đầu, số chưa đọc thay đổi tương ứng. |
| Luồng thay thế | 1a. Chưa có hội thoại nào → báo I-CH06.<br>5a. Tin mới là tin của chính người dùng, hoặc là tin hệ thống → hội thoại lên đầu nhưng số chưa đọc **không** tăng [SRS TK; OQ-15].<br>5b. Người dùng bị xóa khỏi nhóm hoặc đã rời nhóm → nhóm biến khỏi danh sách và tổng số chưa đọc trừ đi phần của nhóm đó [TK]. |
| Luồng lỗi | E1. Tải lỗi → báo E-GEN-01, người dùng có thể thử lại.<br>E2. Phiên hết hạn → UC-03-A2. |
| Kiểm tra bảo mật | AP-06, AP-07. Danh sách chỉ gồm hội thoại người dùng đang là thành viên. Trích đoạn tin cuối cũng là nội dung tin nhắn, nên áp dụng cùng quy tắc quyền như khi đọc tin. |
| Mã liên kết | CH-06, TB-01 · FRS-10, FRS-15 · AT-04 |

**Sơ đồ luồng UC-10**

```mermaid
flowchart TD
    S(["Đăng nhập / mở ứng dụng"]) --> A["1. Lấy các hội thoại người dùng<br/>đang là thành viên"]
    A --> Q{"Có hội thoại nào?"}
    Q -- Không --> I1["1a. Báo I-CH06"] --> W
    Q -- Có --> B["2. Mỗi hội thoại: tên, trích tin cuối,<br/>thời gian, số chưa đọc của người này"]
    B --> C["3. Sắp xếp: tin mới nhất lên đầu"]
    C --> D["4. Tính tổng số chưa đọc (tab / biểu tượng)"]
    D --> W(["Chờ sự kiện realtime"])
    W --> Ev{"5. Sự kiện mới là gì?"}
    Ev -- "Tin của người khác,<br/>hội thoại không đang xem" --> U1["Hội thoại lên đầu, số chưa đọc +1"] --> W
    Ev -- "Tin của mình / tin hệ thống" --> U2["5a. Lên đầu, số chưa đọc không đổi"] --> W
    Ev -- "Bị xóa / đã rời nhóm" --> U3["5b. Nhóm biến khỏi danh sách,<br/>tổng trừ phần của nhóm"] --> W
    A -. "tải lỗi" .-> E1["E1. Báo E-GEN-01, cho thử lại"]
    class E1 loi
    class I1,U2,U3 tt
    classDef loi fill:#fde2e2,stroke:#c0392b,color:#000
    classDef xong fill:#e3f4e8,stroke:#2e7d32,color:#000
    classDef tt fill:#fff4d6,stroke:#b8860b,color:#000
```

#### UC-11 – Đánh dấu đã đọc

| Mục | Nội dung |
|---|---|
| Mục tiêu | Số chưa đọc giảm đúng khi người dùng đã xem tin, để badge về 0 sau khi đọc [PDF mục 5 bước 4] |
| Actor | Người dùng. Người dùng không bấm nút riêng nào: việc xem hội thoại tự kích hoạt use case này [SRS TK; OQ-21]. |
| Kích hoạt | Người dùng mở một hội thoại có tin chưa đọc; hoặc có tin mới đến trong lúc người dùng đang xem hội thoại đó |
| Tiền điều kiện | Đã đăng nhập; là thành viên hiện tại; hội thoại đang được xem, tức là đang mở **và** tab trình duyệt đang được chọn [FRS TK; OQ-07] |
| Hậu điều kiện | Số chưa đọc của người dùng với hội thoại này bằng 0; tổng số giảm tương ứng; mọi tab và trình duyệt khác của cùng tài khoản đều cập nhật theo [FRS TK] |
| Luồng chính | 1. Người dùng xem hội thoại (từ UC-09).<br>2. Trình duyệt báo máy chủ "đã đọc tới tin mới nhất đang thấy".<br>3. Hệ thống kiểm tra người dùng là thành viên hiện tại.<br>4. Hệ thống ghi mốc "đã đọc tới tin này" cho người dùng trong hội thoại và tính lại số chưa đọc thành 0.<br>5. Hệ thống đẩy số chưa đọc mới tới mọi kết nối của người dùng (UC-10). |
| Luồng thay thế | 1a. Tin mới đến trong lúc người dùng đang xem → lặp lại bước 2–5 ngay, nên badge không tăng [FRS TK].<br>1b. Người dùng chuyển sang tab trình duyệt khác → tin đến sau đó được tính là chưa đọc; khi quay lại, chạy lại bước 2–5 [FRS TK].<br>2a. Mốc người dùng gửi lên cũ hơn mốc đã lưu (ví dụ do mạng chậm) → hệ thống giữ mốc mới hơn, số chưa đọc không bị tăng ngược [TK]. |
| Luồng lỗi | E1 (bước 3). Không phải thành viên → từ chối (E-CH02-03), không thay đổi gì.<br>E2 (bước 2). Mất kết nối → số chưa đọc chưa giảm; khi kết nối lại thì gửi lại thông tin đã đọc (UC-18). |
| Kiểm tra bảo mật | AP-06. Người dùng chỉ đánh dấu được cho chính mình (danh tính lấy từ phiên), không đánh dấu thay người khác. Máy chủ kiểm tra tin được báo "đã đọc" thực sự thuộc hội thoại đó. |
| Mã liên kết | TB-01, CH-06 · FRS-15 · AT-04 |

**Sơ đồ luồng UC-11**

```mermaid
flowchart TD
    S(["Người dùng xem hội thoại<br/>hoặc có tin mới khi đang xem"]) --> V{"Hội thoại đang mở<br/>và tab đang được chọn?"}
    V -- Không --> N["1b. Chưa tính là đã đọc"]
    N -. "người dùng quay lại tab" .-> V
    V -- Có --> A["2. Trình duyệt báo máy chủ:<br/>đã đọc tới tin mới nhất đang thấy"]
    A --> K{"Kết nối được?"}
    K -- Không --> E2["E2. Chưa giảm; gửi lại khi kết nối lại (UC-18)"]
    K -- Có --> B{"3. Là thành viên hiện tại?"}
    B -- Không --> E1["E1. Từ chối, E-CH02-03, không đổi gì"]
    B -- Có --> C{"Mốc mới hơn mốc đã lưu?"}
    C -- Không --> C2["2a. Giữ mốc mới hơn,<br/>không tăng ngược số chưa đọc"] --> Z
    C -- Có --> D["4. Ghi mốc đã đọc, số chưa đọc = 0"]
    D --> F["5. Đẩy số mới tới mọi kết nối<br/>của người dùng (UC-10)"]
    F --> Z(["Badge về 0"])
    class E1,E2 loi
    class Z xong
    class N,C2 tt
    classDef loi fill:#fde2e2,stroke:#c0392b,color:#000
    classDef xong fill:#e3f4e8,stroke:#2e7d32,color:#000
    classDef tt fill:#fff4d6,stroke:#b8860b,color:#000
```

#### UC-12 – Tạo nhóm

| Mục | Nội dung |
|---|---|
| Mục tiêu | Lập một nhóm trao đổi nhiều người [PDF NH-01] |
| Actor | Người dùng (trở thành trưởng nhóm sau khi tạo) |
| Kích hoạt | Người dùng yêu cầu tạo nhóm |
| Tiền điều kiện | Đã đăng nhập |
| Hậu điều kiện (thành công) | Nhóm mới có tên, có người tạo là trưởng nhóm [PDF] và ít nhất 2 thành viên khác [SRS TK; OQ-01]. Nhóm hiện ngay trong danh sách hội thoại của mọi thành viên. |
| Hậu điều kiện (thất bại) | Không có nhóm nào được tạo |
| Luồng chính | 1. Người dùng đặt tên nhóm [PDF].<br>2. Người dùng chọn thành viên (include UC-06), mỗi người một lần, không chọn chính mình.<br>3. Hệ thống kiểm tra tên nhóm dài 1–100 ký tự [SRS TK].<br>4. Hệ thống kiểm tra có ít nhất 2 thành viên khác người tạo [PDF + SRS TK].<br>5. Hệ thống kiểm tra mọi người được chọn đều tồn tại.<br>6. Hệ thống tạo nhóm, ghi người tạo là trưởng nhóm [PDF] và thêm các thành viên.<br>7. Hệ thống đẩy nhóm mới vào danh sách hội thoại của mọi thành viên (UC-10). |
| Luồng thay thế | 2a. Người dùng bỏ chọn một người trước khi xác nhận → người đó không được thêm vào nhóm.<br>6a. Không tạo tin hệ thống khi lập nhóm, vì NH-04 không liệt kê sự kiện này [SRS TK]. |
| Luồng lỗi | E1 (bước 3). Tên nhóm không hợp lệ → báo E-NH01-01.<br>E2 (bước 4). Ít hơn 2 thành viên khác → báo E-NH01-02; không tạo nhóm.<br>E3 (bước 5). Có người không tồn tại → báo E-GEN-03.<br>E4. Phiên hết hạn → UC-03-A2. |
| Kiểm tra bảo mật | AP-02. Trưởng nhóm là người gắn với phiên; trình duyệt không chỉ định được ai làm trưởng nhóm. Máy chủ kiểm tra lại số thành viên. |
| Mã liên kết | NH-01 · FRS-11 · AT-03 |

**Sơ đồ luồng UC-12**

```mermaid
flowchart TD
    S(["Người dùng yêu cầu tạo nhóm"]) --> A["1. Đặt tên nhóm"]
    A --> B["2. Chọn thành viên qua UC-06<br/>2a. Có thể bỏ chọn trước khi xác nhận"]
    B --> C{"3. Tên nhóm 1–100 ký tự?"}
    C -- Không --> E1["E1. Báo E-NH01-01"] --> A
    C -- Có --> D{"4. Ít nhất 2 thành viên<br/>khác người tạo?"}
    D -- Không --> E2["E2. Báo E-NH01-02, không tạo"] --> B
    D -- Có --> F{"5. Mọi người được chọn<br/>còn tồn tại?"}
    F -- Không --> E3["E3. Báo E-GEN-03"] --> B
    F -- Có --> G["6. Tạo nhóm, người tạo là trưởng nhóm,<br/>thêm thành viên<br/>6a. Không tạo tin hệ thống"]
    G --> H["7. Nhóm hiện trong danh sách<br/>của mọi thành viên (UC-10)"]
    H --> Z(["Nhóm đã tạo"])
    class E1,E2,E3 loi
    class Z xong
    classDef loi fill:#fde2e2,stroke:#c0392b,color:#000
    classDef xong fill:#e3f4e8,stroke:#2e7d32,color:#000
    classDef tt fill:#fff4d6,stroke:#b8860b,color:#000
```

#### UC-13 – Nhắn tin nhóm

| Mục | Nội dung |
|---|---|
| Mục tiêu | Trao đổi chung trong nhóm, mọi người biết ai là người gửi [PDF NH-02] |
| Actor | Thành viên nhóm; Trưởng nhóm |
| Kích hoạt | Một thành viên gửi tin trong nhóm |
| Tiền điều kiện | Đã đăng nhập; là thành viên hiện tại của nhóm |
| Hậu điều kiện | Như UC-08, áp dụng cho mọi thành viên hiện tại. Mỗi tin gắn tên hiển thị và avatar của người gửi [PDF]. |
| Luồng chính | 1–5. Giống bước 1–5 của UC-08 [PDF: "Tương tự chat 1-1"]. Riêng bước 5: tin được đẩy tới **mọi thành viên hiện tại** của nhóm, danh sách người nhận tính tại thời điểm lưu tin.<br>6. Mỗi người nhận thấy tin kèm tên hiển thị và avatar của người gửi [PDF].<br>7. Thành viên không đang xem nhóm thì số chưa đọc tăng (UC-10). |
| Luồng thay thế | Như UC-08: 6a (đang ở nơi khác), 6b (ngoại tuyến). |
| Luồng lỗi | Như UC-08: E1 đến E5. Riêng E3: người vừa bị xóa khỏi nhóm mà vẫn gửi tin → từ chối với E-CH02-03. |
| Kiểm tra bảo mật | AP-06, AP-07, AP-13. Người đã rời hoặc bị xóa khỏi nhóm không gửi được tin và không nhận được tin mới ngay sau thời điểm rời. |
| Mã liên kết | NH-02, NFR-05 · FRS-12 · AT-03 |

**Sơ đồ luồng UC-13**

```mermaid
flowchart TD
    S(["Thành viên gửi tin trong nhóm"]) --> A{"1–2. Nội dung không rỗng<br/>và ≤ 5.000 ký tự? (như UC-08)"}
    A -- Không --> E12["E1, E2. Như UC-08"]
    A -- Có --> V{"3. Là thành viên hiện tại?"}
    V -- "Không (ví dụ vừa bị xóa)" --> E3["E3. Từ chối, E-CH02-03"]
    V -- Có --> B["4. Lưu tin"]
    B --> C["5. Danh sách người nhận =<br/>thành viên hiện tại tại thời điểm lưu"]
    C --> D["5. Đẩy realtime tới từng thành viên"]
    D --> F["6. Hiện tin kèm tên và avatar người gửi"]
    F --> G{"Thành viên đó đang xem nhóm?"}
    G -- Có --> H["Tính là đã đọc (UC-11)"] --> Z
    G -- Không --> I["7. Số chưa đọc +1 (UC-10)"] --> Z(["Hoàn tất"])
    class E12,E3 loi
    class Z xong
    classDef loi fill:#fde2e2,stroke:#c0392b,color:#000
    classDef xong fill:#e3f4e8,stroke:#2e7d32,color:#000
    classDef tt fill:#fff4d6,stroke:#b8860b,color:#000
```

#### UC-14 – Quản lý thành viên và tên nhóm

| Mục | Nội dung |
|---|---|
| Mục tiêu | Trưởng nhóm giữ đúng người trong nhóm và đặt tên phù hợp; cả nhóm được biết mọi thay đổi [PDF NH-03, NH-04] |
| Actor | Trưởng nhóm |
| Kích hoạt | Trưởng nhóm yêu cầu thêm thành viên, xóa thành viên hoặc đổi tên nhóm |
| Tiền điều kiện | Đã đăng nhập; là trưởng nhóm của nhóm này |
| Hậu điều kiện | Danh sách thành viên hoặc tên nhóm được cập nhật; có đúng 1 tin hệ thống cho mỗi thay đổi (UC-16); quyền đọc của từng người thay đổi ngay theo danh sách thành viên mới |
| Luồng chính – thêm thành viên | 1. Trưởng nhóm chọn người cần thêm (include UC-06).<br>2. Hệ thống kiểm tra người yêu cầu là trưởng nhóm.<br>3. Hệ thống kiểm tra người được chọn tồn tại và chưa thuộc nhóm.<br>4. Hệ thống thêm người đó vào nhóm.<br>5. Hệ thống ghi tin hệ thống "A đã thêm D vào nhóm" (include UC-16).<br>6. Người mới thấy nhóm trong danh sách và đọc được toàn bộ lịch sử [SRS TK; OQ-12]. Các tin có trước lúc người này vào nhóm **không** tính là chưa đọc với họ, nên badge của nhóm ở máy người mới bắt đầu từ 0 [SRS TB-01 R7; OQ-68]. |
| Luồng chính – xóa thành viên | 1. Trưởng nhóm chọn thành viên cần xóa và xác nhận.<br>2. Hệ thống kiểm tra người yêu cầu là trưởng nhóm, và người bị xóa không phải trưởng nhóm.<br>3. Hệ thống xóa người đó khỏi nhóm.<br>4. Hệ thống ngừng đẩy sự kiện của nhóm tới người bị xóa **ngay lập tức** (AP-13).<br>5. Hệ thống ghi tin hệ thống "A đã xóa D khỏi nhóm" (include UC-16). Người bị xóa không nhận được tin hệ thống này; thay vào đó, họ nhận một thông báo riêng "không còn là thành viên", không kèm nội dung tin nào và không lưu vào lịch sử [FRS FRS-13].<br>6. Nhóm biến khỏi danh sách của người bị xóa (UC-10, 5b). |
| Luồng chính – đổi tên nhóm | 1. Trưởng nhóm cung cấp tên mới.<br>2. Hệ thống kiểm tra quyền và độ dài 1–100 ký tự.<br>3. Hệ thống lưu tên mới.<br>4. Hệ thống ghi tin hệ thống "A đã đổi tên nhóm thành “…”" (include UC-16).<br>5. Tên mới cập nhật realtime ở mọi thành viên. |
| Luồng thay thế | X1. Người bị xóa đang xem nhóm đúng lúc bị xóa → họ nhận thông báo I-NH03 và rời khỏi hội thoại [FRS TK].<br>X2. Sau khi xóa, nhóm chỉ còn lại trưởng nhóm → vẫn hợp lệ [SRS TK]. |
| Luồng lỗi | E1. Người yêu cầu không phải trưởng nhóm → từ chối với E-NH03-01; dữ liệu không đổi.<br>E2 (thêm, bước 3). Người được chọn đã là thành viên → báo E-NH03-02.<br>E3 (xóa, bước 2). Trưởng nhóm tự xóa mình → từ chối với E-NH03-01; dữ liệu không đổi [SRS NH-03 R3].<br>E4 (đổi tên, bước 2). Tên không hợp lệ → báo E-NH01-01.<br>E5. Phiên hết hạn → UC-03-A2.<br>E6. Người yêu cầu không phải thành viên hiện tại, hoặc nhóm không tồn tại → từ chối với E-CH02-03 (UC-17). Bước này chạy **trước** bước kiểm tra trưởng nhóm, để người ngoài không biết nhóm có tồn tại hay không [SRS GR-03].<br>E7 (thêm, bước 3). Người được chọn không tồn tại → báo E-GEN-03.<br>E8 (xóa, bước 2). Người cần xóa không phải thành viên của nhóm → báo E-GEN-03.<br>E9. Hội thoại là hội thoại 1-1, không phải nhóm → từ chối với E-NH03-01 (AP-05). |
| Kiểm tra bảo mật | AP-08, AP-13. Quyền trưởng nhóm được kiểm tra ở máy chủ cho **mọi** yêu cầu; việc ẩn nút trên giao diện không được coi là biện pháp bảo vệ. Danh sách người nhận sự kiện được tính lại ngay sau mỗi thay đổi. |
| Mã liên kết | NH-03, NH-04, NFR-04 · FRS-13, FRS-14 · AT-03 |

**Sơ đồ luồng UC-14**

```mermaid
flowchart TD
    S(["Yêu cầu thêm / xóa thành viên<br/>hoặc đổi tên nhóm"]) --> M{"Người yêu cầu là thành viên hiện tại<br/>của nhóm? (kiểm tra ở máy chủ)"}
    M -- Không --> E6["E6. Từ chối, E-CH02-03 (UC-17)"]
    M -- Có --> G{"Là nhóm, không phải 1-1?"}
    G -- Không --> E9["E9. Từ chối, E-NH03-01"]
    G -- Có --> P{"Người yêu cầu là trưởng nhóm?"}
    P -- Không --> E1["E1. Từ chối, E-NH03-01, không đổi gì"]
    P -- Có --> T{"Loại thao tác"}
    T -- "Thêm" --> A1["1. Chọn người qua UC-06"]
    A1 --> A3{"3. Tồn tại và chưa thuộc nhóm?"}
    A3 -- "Không tồn tại" --> E7["E7. Báo E-GEN-03"]
    A3 -- "Đã là thành viên" --> E2["E2. Báo E-NH03-02"]
    A3 -- "Hợp lệ" --> A4["4. Thêm vào nhóm"]
    A4 --> A5["5. Tin hệ thống 'đã thêm' (UC-16)"]
    A5 --> A6["6. Người mới thấy nhóm, đọc được toàn bộ lịch sử<br/>tin cũ không tính chưa đọc (OQ-68)"] --> Z
    T -- "Xóa" --> X1["1. Chọn thành viên và xác nhận"]
    X1 --> X2{"2. Người bị xóa hợp lệ?"}
    X2 -- "Là trưởng nhóm" --> E3["E3. Từ chối, E-NH03-01"]
    X2 -- "Không phải thành viên" --> E8["E8. Báo E-GEN-03"]
    X2 -- "Hợp lệ" --> X3["3. Xóa khỏi nhóm"]
    X3 --> X4["4. Ngừng đẩy sự kiện tới người bị xóa ngay"]
    X4 --> X5["5. Tin hệ thống 'đã xóa' (UC-16)"]
    X5 --> X6["6. Nhóm biến khỏi danh sách người bị xóa<br/>X1. Nếu họ đang xem: báo I-NH03"] --> Z
    T -- "Đổi tên" --> R1["1. Cung cấp tên mới"]
    R1 --> R2{"2. Tên 1–100 ký tự?"}
    R2 -- Không --> E4["E4. Báo E-NH01-01"]
    R2 -- Có --> R3["3. Lưu tên mới"]
    R3 --> R4["4. Tin hệ thống 'đã đổi tên' (UC-16)"]
    R4 --> R5["5. Cập nhật realtime cho mọi thành viên"] --> Z(["Hoàn tất"])
    class E1,E2,E3,E4,E6,E7,E8,E9 loi
    class Z xong
    classDef loi fill:#fde2e2,stroke:#c0392b,color:#000
    classDef xong fill:#e3f4e8,stroke:#2e7d32,color:#000
    classDef tt fill:#fff4d6,stroke:#b8860b,color:#000
```

#### UC-15 – Rời nhóm

| Mục | Nội dung |
|---|---|
| Mục tiêu | Thành viên tự ra khỏi nhóm không còn liên quan tới mình [PDF NH-03] |
| Actor | Thành viên nhóm (không phải trưởng nhóm) |
| Kích hoạt | Thành viên yêu cầu rời nhóm |
| Tiền điều kiện | Đã đăng nhập; là thành viên và không phải trưởng nhóm [SRS TK; OQ-02] |
| Hậu điều kiện | Người này không còn trong nhóm, không đọc được tin cũ hay tin mới [SRS TK; OQ-12]. Các thành viên còn lại thấy tin hệ thống. |
| Luồng chính | 1. Thành viên yêu cầu rời nhóm và xác nhận.<br>2. Hệ thống kiểm tra người yêu cầu là thành viên và không phải trưởng nhóm.<br>3. Hệ thống xóa người này khỏi nhóm.<br>4. Hệ thống ngừng đẩy sự kiện của nhóm tới người này ngay lập tức.<br>5. Hệ thống ghi tin hệ thống "B đã rời nhóm" (include UC-16).<br>6. Nhóm biến khỏi danh sách hội thoại của người vừa rời (UC-10, 5b), kể cả ở các tab khác đang mở của cùng tài khoản, nhờ một thông báo riêng không kèm nội dung tin [FRS FRS-13]. |
| Luồng thay thế | 1a. Thành viên hủy yêu cầu ở bước xác nhận → không có gì thay đổi. |
| Luồng lỗi | E1 (bước 2). Trưởng nhóm yêu cầu rời nhóm → từ chối với E-NH03-03 [SRS TK; OQ-02].<br>E2 (bước 2). Người không còn là thành viên → từ chối với E-CH02-03.<br>E3. Phiên hết hạn → UC-03-A2.<br>E4 (bước 2). Hội thoại là hội thoại 1-1 → từ chối với E-NH03-01; hội thoại 1-1 không có thao tác rời. |
| Kiểm tra bảo mật | AP-09, AP-13 |
| Mã liên kết | NH-03, NH-04 · FRS-13, FRS-14 · AT-03 (gián tiếp: tin hệ thống) |

**Sơ đồ luồng UC-15**

```mermaid
flowchart TD
    S(["1. Thành viên yêu cầu rời nhóm"]) --> C{"Xác nhận?"}
    C -- Hủy --> Z0(["1a. Không có gì thay đổi"])
    C -- "Xác nhận" --> V{"2. Là thành viên hiện tại?"}
    V -- Không --> E2["E2. Từ chối, E-CH02-03"]
    V -- Có --> K{"Là nhóm, không phải 1-1?"}
    K -- Không --> E4["E4. Từ chối, E-NH03-01"]
    K -- Có --> L{"Là trưởng nhóm?"}
    L -- Có --> E1["E1. Từ chối, E-NH03-03"]
    L -- Không --> A["3. Xóa khỏi nhóm"]
    A --> B["4. Ngừng đẩy sự kiện tới người này ngay"]
    B --> D["5. Tin hệ thống 'đã rời nhóm' (UC-16)"]
    D --> F["6. Nhóm biến khỏi danh sách<br/>của người vừa rời (UC-10)"]
    F --> Z(["Đã rời nhóm"])
    class E1,E2,E4 loi
    class Z,Z0 xong
    classDef loi fill:#fde2e2,stroke:#c0392b,color:#000
    classDef xong fill:#e3f4e8,stroke:#2e7d32,color:#000
    classDef tt fill:#fff4d6,stroke:#b8860b,color:#000
```

#### UC-16 – Ghi tin hệ thống

| Mục | Nội dung |
|---|---|
| Mục tiêu | Mọi thay đổi trong nhóm được ghi lại công khai trong hội thoại [PDF NH-04] |
| Actor | Hệ thống |
| Kích hoạt | UC-14 (thêm, xóa, đổi tên) hoặc UC-15 (rời nhóm) hoàn tất |
| Tiền điều kiện | Thay đổi đã được lưu thành công |
| Hậu điều kiện | Có đúng 1 tin hệ thống cho mỗi sự kiện, được lưu vĩnh viễn trong lịch sử nhóm |
| Luồng chính | 1. Hệ thống nhận sự kiện: thêm, xóa, rời hoặc đổi tên [PDF].<br>2. Hệ thống tạo nội dung theo mẫu, dùng tên hiển thị tại thời điểm xảy ra sự kiện [FRS TK].<br>3. Hệ thống lưu tin hệ thống vào lịch sử nhóm, đúng thứ tự thời gian.<br>4. Hệ thống đẩy tin tới các thành viên hiện tại (đã tính sau thay đổi).<br>5. Hệ thống cập nhật trích đoạn tin cuối của nhóm, nhưng **không** tăng số chưa đọc [SRS TK; OQ-15]. |
| Luồng thay thế | Không có |
| Luồng lỗi | E1 (bước 3). Lưu tin hệ thống thất bại → toàn bộ thay đổi ở UC-14/UC-15 bị hủy theo, để không xảy ra thay đổi mà không có tin hệ thống [TK]. |
| Kiểm tra bảo mật | AP-10. Chỉ máy chủ tạo được tin hệ thống; người dùng không gửi được tin giả dạng tin hệ thống. |
| Mã liên kết | NH-04 · FRS-14 · AT-03 |

**Sơ đồ luồng UC-16**

```mermaid
flowchart TD
    S(["1. Nhận sự kiện từ UC-14 / UC-15:<br/>thêm, xóa, rời, đổi tên"]) --> A["2. Tạo nội dung theo mẫu,<br/>dùng tên hiển thị tại thời điểm sự kiện"]
    A --> B{"3. Lưu tin hệ thống thành công?"}
    B -- Không --> E1["E1. Hủy luôn thay đổi ở UC-14 / UC-15"]
    B -- Có --> C["4. Đẩy tới các thành viên hiện tại<br/>(danh sách sau thay đổi)"]
    C --> D["5. Cập nhật trích đoạn tin cuối,<br/>không tăng số chưa đọc"]
    D --> Z(["Hoàn tất"])
    class E1 loi
    class Z xong
    classDef loi fill:#fde2e2,stroke:#c0392b,color:#000
    classDef xong fill:#e3f4e8,stroke:#2e7d32,color:#000
    classDef tt fill:#fff4d6,stroke:#b8860b,color:#000
```

#### UC-17 – Từ chối người ngoài đọc hội thoại

| Mục | Nội dung |
|---|---|
| Mục tiêu | Bảo đảm người không thuộc hội thoại **không** đọc được, không gửi được và không nhận được nội dung của hội thoại đó [PDF mục 4; mục 5 bước 6] |
| Actor | Người dùng ngoài cuộc (ví dụ E, không thuộc hội thoại 1-1 giữa A và B) |
| Kích hoạt | E cố truy cập hội thoại A–B bằng bất kỳ cách nào: mở đường dẫn trực tiếp, gọi thẳng máy chủ bằng mã hội thoại, xin tải lịch sử, gửi tin, báo "đã đọc", hoặc chờ nhận sự kiện realtime của hội thoại |
| Tiền điều kiện | E đã đăng nhập hợp lệ; E không phải thành viên của hội thoại A–B |
| Hậu điều kiện | E không nhận được bất kỳ nội dung, trích đoạn, tên thành viên hay số tin nào của hội thoại. Dữ liệu hội thoại không thay đổi. |
| Luồng chính | 1. E gửi yêu cầu tới hội thoại A–B.<br>2. Hệ thống xác định E từ phiên đăng nhập.<br>3. Hệ thống kiểm tra E có trong danh sách thành viên hiện tại của hội thoại không → **không có**.<br>4. Hệ thống từ chối yêu cầu với E-CH02-03, cùng một câu cho cả trường hợp "hội thoại không tồn tại", để E không biết hội thoại có tồn tại hay không [SRS GR-03].<br>5. Hệ thống không trả về và không đẩy bất kỳ dữ liệu nào của hội thoại tới E. Sự kiện realtime chỉ được gửi tới từng thành viên hiện tại, nên E không có cách nào "đăng ký nghe" một hội thoại mình không thuộc về [HLD ADR-03].<br>6. Hệ thống ghi một dòng nhật ký kỹ thuật về lần bị từ chối: thời điểm, tài khoản, mã hội thoại. Dòng này không chứa nội dung tin và không hiện cho người dùng [TK; OQ-23]. |
| Luồng thay thế | 1a. E là người **đã từng** là thành viên nhóm nhưng đã rời hoặc bị xóa → xử lý như trên, kể cả với tin cũ [SRS TK; OQ-12].<br>1b. E dùng phiên đã đăng xuất hoặc hết hạn → bị từ chối từ bước kiểm tra phiên (UC-03-A2), trước cả bước 3. |
| Luồng lỗi | Không có. Mọi nhánh đều kết thúc bằng từ chối. |
| Kiểm tra bảo mật | AP-02, AP-06, AP-07, AP-13. Kiểm tra quyền **ở máy chủ** cho mọi loại yêu cầu (đọc, gửi, tải lịch sử, đánh dấu đã đọc, nhận realtime). Không dựa vào việc giao diện ẩn hội thoại. |
| Tiêu chí kiểm chứng | 100% các lần thử ở mục "Kích hoạt" đều bị từ chối, và E không nhận được ký tự nào của nội dung hội thoại (AC-FRS16-1). Kết quả phải được kiểm thử thật; tài liệu này không giả định đã đạt. |
| Mã liên kết | NFR-04, NFR-01, GR-02, GR-03 · FRS-16 · **AT-06** |

**Sơ đồ luồng UC-17**

```mermaid
flowchart TD
    S(["E gửi yêu cầu tới hội thoại A–B:<br/>đọc, tải lịch sử, gửi, báo đã đọc, nhận realtime"]) --> P{"Phiên của E còn hiệu lực?"}
    P -- Không --> R0["1b. Từ chối ở bước kiểm tra phiên<br/>(UC-03-A2)"]
    P -- Có --> A["2. Xác định E từ phiên đăng nhập"]
    A --> B{"3. E có trong danh sách<br/>thành viên hiện tại?"}
    B -- "Không (kể cả người đã rời / bị xóa: 1a)" --> C["4. Từ chối với E-CH02-03,<br/>giống hệt khi hội thoại không tồn tại"]
    C --> D["5. Không trả về, không đẩy<br/>bất kỳ dữ liệu nào của hội thoại"]
    D --> L["6. Ghi nhật ký kỹ thuật<br/>(thời điểm, tài khoản, mã hội thoại;<br/>không có nội dung tin)"]
    L --> Z(["E không nhận được gì"])
    B -- "Có" --> X["Không thuộc UC-17:<br/>xử lý theo UC-08 / UC-09 / UC-11"]
    class R0,C,D loi
    class Z xong
    class X tt
    classDef loi fill:#fde2e2,stroke:#c0392b,color:#000
    classDef xong fill:#e3f4e8,stroke:#2e7d32,color:#000
    classDef tt fill:#fff4d6,stroke:#b8860b,color:#000
```

#### UC-18 – Khôi phục kết nối và gửi lại tin (khuyến khích – Should)

| Mục | Nội dung |
|---|---|
| Mục tiêu | Khi mạng chập chờn, người dùng không bị mất tin và không phải tải lại trang [PDF mục 4: "khuyến khích"] |
| Actor | Người dùng; Hệ thống |
| Kích hoạt | Kết nối realtime bị ngắt; hoặc một tin gửi không thành công |
| Tiền điều kiện | Đã đăng nhập |
| Hậu điều kiện | Kết nối được khôi phục; tin và số chưa đọc trong khoảng thời gian mất kết nối được tải bù; tin gửi lại không bị lưu trùng |
| Luồng chính | 1. Hệ thống phát hiện mất kết nối và báo I-GEN-01.<br>2. Trình duyệt tự kết nối lại, khoảng chờ giữa các lần thử tăng dần, tối đa 30 giây [FRS TK].<br>3. Kết nối lại thành công, phiên vẫn còn hiệu lực.<br>4. Hệ thống gửi bù các tin mới, tin hệ thống và số chưa đọc phát sinh trong lúc mất kết nối.<br>5. Người dùng yêu cầu gửi lại tin bị lỗi.<br>6. Hệ thống nhận ra đây là tin đã từng gửi (nếu máy chủ đã nhận được trước đó) và không lưu trùng [FRS TK]. |
| Luồng thay thế | 3a. Phiên đã hết hạn trong lúc mất kết nối → UC-03-A2.<br>5a. Người dùng không gửi lại → tin vẫn mang nhãn "Gửi lỗi" ở trình duyệt và không được lưu ở máy chủ. |
| Luồng lỗi | E1. Không kết nối lại được → tiếp tục thử, I-GEN-01 vẫn hiện. |
| Kiểm tra bảo mật | AP-02. Mỗi lần kết nối lại đều kiểm tra phiên. Dữ liệu tải bù chỉ gồm các hội thoại người dùng là thành viên **tại thời điểm kết nối lại** (AP-07). |
| Mã liên kết | NFR-13 · FRS-17 · không có bước riêng |

**Sơ đồ luồng UC-18**

```mermaid
flowchart TD
    S(["Mất kết nối realtime<br/>hoặc tin gửi không thành công"]) --> A["1. Báo I-GEN-01"]
    A --> B["2. Tự kết nối lại,<br/>khoảng chờ tăng dần, tối đa 30 giây"]
    B --> C{"Kết nối lại được?"}
    C -- Chưa --> E1["E1. Tiếp tục thử, I-GEN-01 vẫn hiện"] --> B
    C -- Được --> D{"3. Phiên còn hiệu lực?"}
    D -- Không --> F["3a. UC-03-A2"]
    D -- Có --> G["4. Tải bù tin, tin hệ thống, số chưa đọc<br/>chỉ của hội thoại đang là thành viên"]
    G --> H{"Có tin 'Gửi lỗi'?"}
    H -- Không --> Z
    H -- Có --> I{"5. Người dùng gửi lại?"}
    I -- Không --> J["5a. Tin vẫn 'Gửi lỗi',<br/>không lưu ở máy chủ"] --> Z
    I -- Có --> K["6. Máy chủ nhận ra tin đã gửi trước đó<br/>(nếu có), không lưu trùng"] --> Z(["Hoàn tất"])
    class E1,F loi
    class Z xong
    class J tt
    classDef loi fill:#fde2e2,stroke:#c0392b,color:#000
    classDef xong fill:#e3f4e8,stroke:#2e7d32,color:#000
    classDef tt fill:#fff4d6,stroke:#b8860b,color:#000
```

### 3.5 Kịch bản nghiệm thu ghép từ các use case

| Bước | Nội dung theo đề bài [PDF mục 5] | Chuỗi use case |
|---|---|---|
| AT-01 | Hai người dùng đăng ký mới trên hai trình duyệt và đăng nhập được | UC-01 (×2) → UC-02 (×2) |
| AT-02 | Chat 1-1: tin đến dưới 2 giây, tiếng Việt có dấu | UC-06 → UC-07 → UC-08 |
| AT-03 | Nhóm 3 người, nhắn tin nhóm; thêm và xóa một thành viên thì có tin hệ thống | UC-12 → UC-13 → UC-14 (thêm) → UC-16 → UC-14 (xóa) → UC-16 |
| AT-04 | Số chưa đọc đúng; sau khi đọc thì về 0 | UC-08 (6a) → UC-10 → UC-09 → UC-11 |
| AT-05 | Đăng xuất, đăng nhập lại: lịch sử còn nguyên | UC-03 → UC-02 → UC-09 |
| AT-06 | Tài khoản thứ ba không đọc được hội thoại 1-1 | UC-17 |

### 3.6 Use case mở rộng – NOT MVP

Đề bài xếp các tính năng dưới đây vào phần mở rộng [PDF mục 6], nên **không** có use case trong bản này. Nếu nhóm đăng ký làm (BRD OQ-03), các use case sẽ được bổ sung ở một phiên bản sau.

| Mã đề bài | Use case tương lai | Actor mới |
|---|---|---|
| CH-04, CH-05, NH-05, TB-03 | Xem trạng thái tin, trạng thái online, ai đã xem; nhận thông báo của trình duyệt | – |
| QT-01, QT-02 | Khóa/mở khóa tài khoản; xem thống kê | Quản trị viên (chỉ có khi làm mở rộng) |
| TN-01 đến TN-07 | Emoji, reaction, gửi file, gửi ảnh, trả lời trích dẫn, "đang nhập…" | – |
| TK-07 đến TK-11, TN-10 đến TN-14 | Quên mật khẩu qua email; sửa, thu hồi, gỡ tin | – (riêng TN-12 "trưởng nhóm gỡ tin" có trong nhóm ẩn danh: UC-AD-05) |

### 3.7 Use case phần mở rộng AD – Nhóm chat ẩn danh (Could) [QĐ-AD]

Nguồn: SRS mục 3.9 (quy tắc R-AD-xx), FRS mục 3.8–3.11. Use case AD dùng lại UC-02 (đăng nhập), UC-06 (tìm người dùng) và UC-03-A2 (phiên hết hạn). Use case AD **không** thay đổi UC-12 đến UC-16 của nhóm thường.

#### 3.7.1 Actor bổ sung

| Actor | Loại | Mô tả | Được làm gì | Nguồn |
|---|---|---|---|---|
| Người được mời | Chính | Người dùng có lời mời vào nhóm ẩn danh đang chờ mình đồng ý | Đồng ý hoặc từ chối (UC-AD-03). Chưa đồng ý thì không làm được gì với nhóm. | R-AD-05, R-AD-07 |
| Thành viên ẩn danh | Chính | Người dùng đã vào nhóm ẩn danh, mang biệt danh hoa quả | Nhắn tin (UC-AD-04); đề xuất mời (UC-AD-02); rời nhóm (UC-AD-07) | AD-02 đến AD-06 |
| Trưởng nhóm ẩn danh | Chính | Người tạo nhóm ẩn danh hoặc người được chuyển quyền; mỗi nhóm đúng 1 người | Mọi quyền của thành viên ẩn danh, cộng thêm: mời thẳng, duyệt, hủy (UC-AD-02); xóa tin (UC-AD-05); xóa thành viên (UC-AD-06); chuyển quyền (UC-AD-08); giải tán (UC-AD-09) | R-AD-01, AD-05, AD-06 |
| Bộ hẹn giờ dọn tin | Phụ | Một phần của Hệ thống, **chỉ** chạy khi máy chủ chạy tiến trình thường (không chạy trên Vercel, không chạy trong kiểm thử) | Xóa tin hết hạn mỗi 30 giây và báo cho thành viên (UC-AD-04, luồng tự xóa) | R-AD-19b |

#### 3.7.2 Sơ đồ use case AD

```mermaid
flowchart LR
    ND((Người dùng))
    DM((Người được mời))
    TV((Thành viên ẩn danh))
    TN((Trưởng nhóm ẩn danh))
    HT((Hệ thống))
    subgraph AD["Hệ thống chat – Nhóm ẩn danh"]
        A1([UC-AD-01 Tạo nhóm ẩn danh])
        A2([UC-AD-02 Mời và duyệt thành viên])
        A3([UC-AD-03 Trả lời lời mời])
        A4([UC-AD-04 Gửi, đọc tin và tự xóa])
        A5([UC-AD-05 Xóa tin, xóa toàn bộ hội thoại])
        A6([UC-AD-06 Xóa thành viên])
        A7([UC-AD-07 Rời nhóm ẩn danh])
        A8([UC-AD-08 Chuyển quyền trưởng nhóm])
        A9([UC-AD-09 Giải tán nhóm])
        U6([UC-06 Tìm người dùng])
    end
    ND --> A1
    DM --> A3
    TV --> A2
    TV --> A4
    TV --> A7
    TN --> A2
    TN --> A5
    TN --> A6
    TN --> A8
    TN --> A9
    A2 -. «include» .-> U6
    A7 -. "trưởng nhóm: «extend»" .-> A8
    A7 -. "trưởng nhóm: «extend»" .-> A9
    HT --> A4
    ND -. trở thành .-> TN
    DM -. "Đồng ý" .-> TV
```

#### 3.7.3 Danh sách use case AD

| Mã UC | Tên | Actor chính | Mã yêu cầu | FRS | Quy tắc chính |
|---|---|---|---|---|---|
| UC-AD-01 | Tạo nhóm ẩn danh | Người dùng | AD-01, AD-03 | FRS-AD-01, FRS-AD-03 | R-AD-01, 02, 11, 12a |
| UC-AD-02 | Mời và duyệt thành viên | Thành viên ẩn danh; Trưởng nhóm ẩn danh | AD-02 | FRS-AD-02 | R-AD-03, 04, 06, 06a, 08, 08a, 09, 10, 10a |
| UC-AD-03 | Trả lời lời mời | Người được mời | AD-02, AD-03 | FRS-AD-02, FRS-AD-03 | R-AD-05, 07, 09, 11, 12, 12a, 27 |
| UC-AD-04 | Gửi, đọc tin và tự xóa | Thành viên ẩn danh; Hệ thống | AD-04 | FRS-AD-04 | R-AD-16 đến 23 |
| UC-AD-05 | Xóa tin, xóa toàn bộ hội thoại | Trưởng nhóm ẩn danh | AD-05 (TN-12) | FRS-AD-05 | R-AD-24, 25 |
| UC-AD-06 | Xóa thành viên | Trưởng nhóm ẩn danh | AD-05 | FRS-AD-05 | R-AD-26, 26a, 27 |
| UC-AD-07 | Rời nhóm ẩn danh | Thành viên ẩn danh; Trưởng nhóm ẩn danh | AD-06 | FRS-AD-06 | R-AD-28, 29, 30, 33 |
| UC-AD-08 | Chuyển quyền trưởng nhóm | Trưởng nhóm ẩn danh | AD-06 | FRS-AD-06 | R-AD-29a, 31, 32, 33 |
| UC-AD-09 | Giải tán nhóm | Trưởng nhóm ẩn danh | AD-06 | FRS-AD-06 | R-AD-29b, 30, 33 |

Mọi UC-AD áp dụng chung: người không phải thành viên hiện tại nhận E-CH02-03, giống hệt nhóm không tồn tại (GR-AD-01); thành viên thường gọi chức năng của trưởng nhóm nhận E-AD05-01 (GR-AD-02); phiên hết hạn → UC-03-A2; dữ liệu trả về không chứa danh tính người khác (R-AD-14).

#### UC-AD-01 – Tạo nhóm ẩn danh

| Mục | Nội dung |
|---|---|
| Mục tiêu | Người dùng mở một nhóm trò chuyện giải trí, ẩn danh [QĐ-AD] |
| Actor | Người dùng (trở thành trưởng nhóm ẩn danh) |
| Kích hoạt | Người dùng yêu cầu tạo nhóm ẩn danh |
| Tiền điều kiện | Đã đăng nhập |
| Hậu điều kiện | Có nhóm mới với đúng 1 thành viên là trưởng nhóm, mang 1 biệt danh; biệt danh được ghi vào danh sách đã dùng; không có tin hệ thống |
| Luồng chính | 1. Người dùng nhập tên nhóm.<br>2. Hệ thống bỏ khoảng trắng hai đầu và kiểm tra độ dài 1–100 ký tự.<br>3. Hệ thống tạo nhóm, ghi người dùng là trưởng nhóm.<br>4. Hệ thống chọn ngẫu nhiên một quả chưa dùng trong nhóm và gán làm biệt danh.<br>5. Hệ thống trả về mã nhóm và biệt danh.<br>6. Người dùng thấy thông báo riêng I-AD03-01, rồi vào màn hình nhóm có dòng "Bạn là {biệt danh}". |
| Luồng thay thế | 1a. Người dùng hủy → không có gì thay đổi. |
| Luồng lỗi | E1 (bước 2). Tên không hợp lệ → E-NH01-01.<br>E2. Phiên hết hạn → UC-03-A2. |
| Kiểm tra bảo mật | AP-AD-01 |
| Mã liên kết | AD-01, AD-03 · FRS-AD-01, FRS-AD-03 · R-AD-01, 02, 11, 12a, 27 |

#### UC-AD-02 – Mời và duyệt thành viên

| Mục | Nội dung |
|---|---|
| Mục tiêu | Đưa đúng người vào nhóm; trưởng nhóm kiểm soát ai được vào [QĐ-AD] |
| Actor | Trưởng nhóm ẩn danh (mời thẳng, duyệt, từ chối, hủy); thành viên ẩn danh (đề xuất) |
| Kích hoạt | Một thành viên chọn một người để mời; hoặc trưởng nhóm xử lý một yêu cầu chờ duyệt |
| Tiền điều kiện | Đã đăng nhập; là thành viên hiện tại của nhóm |
| Hậu điều kiện | Có lời mời mới ở trạng thái `pending_invitee` (trưởng nhóm mời hoặc duyệt) hoặc `pending_owner` (thành viên đề xuất); hoặc lời mời chuyển sang `rejected`, `cancelled` |
| Luồng chính – mời | 1. Người mời tìm và chọn một người (include UC-06).<br>2. Hệ thống kiểm tra người mời là thành viên hiện tại.<br>3. Hệ thống kiểm tra người được chọn tồn tại.<br>4. Hệ thống chuyển các lời mời chờ đã quá hạn của người được chọn trong nhóm sang `expired`.<br>5. Hệ thống kiểm tra người được chọn chưa là thành viên và không có lời mời chờ.<br>6. Người mời là trưởng nhóm: hệ thống kiểm tra giới hạn 50 (thành viên + `pending_invitee` còn hạn), tạo lời mời `pending_invitee` hạn 7 ngày, báo cho người được mời; trưởng nhóm thấy I-AD02-01.<br>7. Người mời là thành viên thường: hệ thống tạo lời mời `pending_owner` hạn 7 ngày, báo cho trưởng nhóm; người mời thấy I-AD02-02. |
| Luồng chính – trưởng nhóm duyệt | 1. Trưởng nhóm mở danh sách yêu cầu: thấy tên hiển thị thật của người được mời, không thấy người đề xuất; chỉ thấy lời mời đang chờ, còn hạn.<br>2. Trưởng nhóm chọn "Duyệt".<br>3. Hệ thống kiểm tra quyền trưởng nhóm, lời mời đang ở `pending_owner` và còn hạn, giới hạn 50.<br>4. Hệ thống chuyển sang `pending_invitee`, đặt lại hạn 7 ngày từ lúc duyệt, báo cho người được mời. |
| Luồng thay thế | 5a. Người mời là thành viên thường, và người được chọn đã là thành viên hoặc có lời mời chờ → hệ thống **không** tạo bản ghi, trả về như bước 7 (I-AD02-02) (R-AD-06a).<br>D2a. Trưởng nhóm chọn "Từ chối" → lời mời sang `rejected`; người được đề xuất không biết gì.<br>D2b. Trưởng nhóm chọn "Hủy lời mời" với lời mời `pending_invitee` → `cancelled`; lời mời biến khỏi danh sách của người được mời. |
| Luồng lỗi | E1 (bước 2). Không phải thành viên → E-CH02-03.<br>E2 (bước 3). Người được chọn không tồn tại → E-GEN-03.<br>E3 (bước 5, trưởng nhóm). Đã là thành viên → E-AD02-01; có lời mời chờ → E-AD02-02.<br>E4 (bước 6, duyệt bước 3). Nhóm đủ 50 → E-AD02-03.<br>E5 (duyệt). Thành viên thường gọi thẳng duyệt, từ chối, hủy, xem danh sách → E-AD05-01.<br>E6 (duyệt). Lời mời không thuộc nhóm, đã xử lý hoặc hết hạn → E-CH02-03. |
| Kiểm tra bảo mật | AP-AD-02, AP-AD-03, AP-AD-06, AP-AD-08 |
| Mã liên kết | AD-02 · FRS-AD-02 · R-AD-03, 04, 06, 06a, 08, 08a, 09, 10, 10a |

**Vòng đời lời mời (UC-AD-02, UC-AD-03)**

```mermaid
stateDiagram-v2
    [*] --> pending_owner: thành viên thường đề xuất
    [*] --> pending_invitee: trưởng nhóm mời
    pending_owner --> pending_invitee: trưởng nhóm duyệt (hạn đặt lại 7 ngày)
    pending_owner --> rejected: trưởng nhóm từ chối
    pending_invitee --> accepted: người được mời "Đồng ý"
    pending_invitee --> declined: người được mời "Từ chối"
    pending_invitee --> cancelled: trưởng nhóm hủy
    pending_owner --> expired: quá 7 ngày (đánh dấu khi có lời mời mới)
    pending_invitee --> expired: quá 7 ngày
    accepted --> [*]
    declined --> [*]
    rejected --> [*]
    cancelled --> [*]
    expired --> [*]
```

Lời mời quá hạn nhưng chưa được đánh dấu `expired` vẫn bị coi là hết hạn ở mọi lần đọc (R-AD-10). Khi nhóm bị giải tán, mọi lời mời của nhóm bị xóa cùng nhóm.

#### UC-AD-03 – Trả lời lời mời

| Mục | Nội dung |
|---|---|
| Mục tiêu | Người được mời tự quyết định có vào nhóm hay không [QĐ-AD] |
| Actor | Người được mời |
| Kích hoạt | Người được mời mở danh sách lời mời và chọn "Đồng ý" hoặc "Từ chối" |
| Tiền điều kiện | Đã đăng nhập; có lời mời `pending_invitee` còn hạn gửi tới chính mình |
| Hậu điều kiện | Đồng ý: là thành viên, có biệt danh chưa từng dùng trong nhóm, có tin hệ thống "{biệt danh} đã tham gia nhóm". Từ chối: lời mời sang `declined`. |
| Luồng chính | 1. Người được mời mở danh sách lời mời: mỗi lời mời chỉ có tên nhóm và "Bạn được mời vào nhóm ẩn danh".<br>2. Người được mời chọn "Đồng ý".<br>3. Hệ thống, trong cùng một giao dịch: kiểm tra lời mời thuộc người này, đang `pending_invitee`, còn hạn; kiểm tra lại giới hạn 50; thêm thành viên; cấp biệt danh chưa từng dùng trong nhóm; ghi biệt danh vào danh sách đã dùng; chuyển lời mời sang `accepted`; ghi tin hệ thống S-AD-01.<br>4. Hệ thống báo mọi thành viên (tin hệ thống, danh sách biệt danh mới).<br>5. Hệ thống trả về mã nhóm và biệt danh; người dùng thấy I-AD03-01 rồi vào màn hình nhóm; thấy mọi tin còn hạn. |
| Luồng thay thế | 2a. Người được mời chọn "Từ chối" → lời mời sang `declined`, biến khỏi danh sách. |
| Luồng lỗi | E1 (bước 3). Lời mời không thuộc người này, đã hủy, đã xử lý, hết hạn, hoặc nhóm đã giải tán → E-CH02-03; lời mời biến khỏi danh sách.<br>E2 (bước 3). Nhóm đủ 50 → E-AD02-03; lời mời giữ nguyên.<br>E3. Chưa đồng ý mà gọi bất kỳ chức năng nào của nhóm → E-CH02-03. |
| Kiểm tra bảo mật | AP-AD-04, AP-AD-08 |
| Mã liên kết | AD-02, AD-03 · FRS-AD-02, FRS-AD-03 · R-AD-05, 05a, 07, 09, 11, 12, 12a, 27 |

```mermaid
flowchart TD
    S(["1. Mở lời mời: chỉ thấy tên nhóm"]) --> C{"2. Đồng ý?"}
    C -- "Từ chối" --> D["2a. declined"] --> Z0(["Lời mời biến mất"])
    C -- "Đồng ý" --> V{"3. Lời mời của mình,<br/>pending_invitee, còn hạn?"}
    V -- Không --> E1["E1. E-CH02-03"]
    V -- Có --> F{"Còn chỗ (≤ 50)?"}
    F -- Không --> E2["E2. E-AD02-03"]
    F -- Có --> A["Thêm thành viên + cấp biệt danh chưa dùng<br/>+ accepted + tin S-AD-01 (một giao dịch)"]
    A --> B["4. Báo mọi thành viên"]
    B --> Z(["5. I-AD03-01 → màn hình nhóm"])
    class E1,E2 loi
    class Z,Z0 xong
    classDef loi fill:#fde2e2,stroke:#c0392b,color:#000
    classDef xong fill:#e3f4e8,stroke:#2e7d32,color:#000
```

#### UC-AD-04 – Gửi, đọc tin và tự xóa

| Mục | Nội dung |
|---|---|
| Mục tiêu | Thành viên trò chuyện dưới biệt danh; tin không lưu quá 15 phút [QĐ-AD] |
| Actor | Thành viên ẩn danh (kể cả trưởng nhóm); Hệ thống (tự xóa) |
| Kích hoạt | Thành viên gửi tin, mở nhóm, hoặc tới hạn của một tin |
| Tiền điều kiện | Đã đăng nhập; là thành viên hiện tại |
| Hậu điều kiện | Tin được lưu kèm thời điểm hết hạn; mọi thành viên hiện tại nhận tin; sau khi hết hạn, tin không bao giờ được trả về và bị xóa khỏi cơ sở dữ liệu |
| Luồng chính – gửi | 1. Thành viên gửi nội dung kèm mã chống trùng (qua kênh realtime có xác nhận, hoặc qua API).<br>2. Hệ thống kiểm tra là thành viên hiện tại.<br>3. Hệ thống xóa các tin hết hạn của nhóm.<br>4. Hệ thống kiểm tra nội dung 1–2.000 ký tự.<br>5. Hệ thống kiểm tra mã chống trùng.<br>6. Hệ thống đếm số tin người này đã gửi trong nhóm trong 60 giây qua (dựa trên dữ liệu đã lưu).<br>7. Hệ thống lưu tin: người gửi (chỉ dùng cho R-AD-15), biệt danh người gửi, thời điểm, thời điểm hết hạn = thời điểm + 15 phút.<br>8. Hệ thống phát tin tới từng thành viên hiện tại, mỗi người nhận cờ "của tôi" riêng; không kèm danh tính.<br>9. Hệ thống xác nhận với người gửi. |
| Luồng chính – đọc | 1. Thành viên mở nhóm.<br>2. Hệ thống kiểm tra thành viên, xóa tin hết hạn của nhóm, trả 50 tin còn hạn gần nhất.<br>3. Giao diện hiện từng tin: biệt danh hoặc "Bạn", giờ gửi, "còn {n} phút". |
| Luồng chính – tự xóa | 1. Giao diện tự gỡ tin đến hạn, không cần tải lại trang.<br>2. Ở lần thao tác kế tiếp với nhóm, hệ thống xóa vật lý tin hết hạn của nhóm (R-AD-19a).<br>3. Chỉ khi máy chủ chạy tiến trình thường: mỗi 30 giây, bộ hẹn giờ xóa toàn bộ tin hết hạn và báo thành viên của từng nhóm liên quan (R-AD-19b). |
| Luồng thay thế | 5a. Mã chống trùng đã có → trả lại tin đã lưu, không phát lại (như UC-08).<br>8a. Người nhận đang không mở nhóm → giao diện bật chấm "có tin mới" trên nhóm và trên mục "Nhóm ẩn danh"; không đổi số chưa đọc của TB-01. |
| Luồng lỗi | E1 (bước 2). Không phải thành viên → E-CH02-03.<br>E2 (bước 4). Rỗng → từ chối; quá 2.000 ký tự → E-AD04-02.<br>E3 (bước 6). Đã đủ 10 tin trong 60 giây → E-AD04-01, không lưu.<br>E4. Không nhận được xác nhận trong 10 giây → "Gửi lỗi" + "Gửi lại" (UC-18). |
| Kiểm tra bảo mật | AP-AD-02, AP-AD-07, AP-AD-08, AP-AD-09 |
| Mã liên kết | AD-04 · FRS-AD-04 · R-AD-05a, 15, 16 đến 23, 16a · NFR-15 |

```mermaid
flowchart TD
    S(["1. Gửi nội dung + mã chống trùng"]) --> V{"2. Thành viên hiện tại?"}
    V -- Không --> E1["E1. E-CH02-03"]
    V -- Có --> P["3. Xóa tin hết hạn của nhóm"]
    P --> L{"4. 1–2.000 ký tự?"}
    L -- Không --> E2["E2. E-AD04-02 / từ chối tin rỗng"]
    L -- Có --> D{"5. Mã đã có?"}
    D -- Có --> A5["5a. Trả tin đã lưu, không phát lại"]
    D -- Không --> R{"6. Đã đủ 10 tin trong 60 giây?"}
    R -- Có --> E3["E3. E-AD04-01 (429)"]
    R -- Không --> W["7. Lưu tin, hạn = thời điểm + 15 phút"]
    W --> B["8. Phát tới user:&lt;id&gt; của từng thành viên"]
    B --> Z(["9. Xác nhận cho người gửi"])
    class E1,E2,E3 loi
    class Z,A5 xong
    classDef loi fill:#fde2e2,stroke:#c0392b,color:#000
    classDef xong fill:#e3f4e8,stroke:#2e7d32,color:#000
```

#### UC-AD-05 – Xóa tin, xóa toàn bộ hội thoại

| Mục | Nội dung |
|---|---|
| Mục tiêu | Trưởng nhóm dọn nội dung không phù hợp [QĐ-AD; TN-12 chỉ cho nhóm ẩn danh] |
| Actor | Trưởng nhóm ẩn danh |
| Kích hoạt | Trưởng nhóm chọn xóa một tin, hoặc xóa toàn bộ hội thoại |
| Tiền điều kiện | Đã đăng nhập; là trưởng nhóm của nhóm |
| Hậu điều kiện | Tin bị xóa biến mất ở mọi thành viên ngay; khi xóa toàn bộ, nhóm chỉ còn 1 tin hệ thống S-AD-05 |
| Luồng chính | 1. Trưởng nhóm chọn tin (hoặc "Xóa toàn bộ hội thoại") và xác nhận (C-AD-01 / C-AD-02).<br>2. Hệ thống kiểm tra là thành viên, rồi là trưởng nhóm.<br>3. Hệ thống kiểm tra tin thuộc nhóm và còn hạn (chỉ với xóa một tin).<br>4. Hệ thống xóa tin (hoặc mọi tin, kể cả tin hệ thống, rồi ghi tin hệ thống S-AD-05).<br>5. Hệ thống báo mọi thành viên; tin biến mất ở mọi người. |
| Luồng thay thế | 1a. Hủy ở hộp xác nhận → không có gì thay đổi. |
| Luồng lỗi | E1 (bước 2). Không phải thành viên → E-CH02-03; thành viên thường → E-AD05-01.<br>E2 (bước 3). Tin không thuộc nhóm hoặc đã hết hạn → E-CH02-03. |
| Kiểm tra bảo mật | AP-AD-03, AP-AD-06 |
| Mã liên kết | AD-05 · FRS-AD-05 · R-AD-24, 25, 27 |

#### UC-AD-06 – Xóa thành viên

| Mục | Nội dung |
|---|---|
| Mục tiêu | Trưởng nhóm đưa một người ra khỏi nhóm mà không cần biết người đó là ai [QĐ-AD] |
| Actor | Trưởng nhóm ẩn danh |
| Kích hoạt | Trưởng nhóm chọn một biệt danh và chọn "Xóa thành viên" |
| Tiền điều kiện | Đã đăng nhập; là trưởng nhóm |
| Hậu điều kiện | Người bị xóa mất quyền ngay; không nhận thêm sự kiện; nhóm biến khỏi danh sách của họ; tin đã gửi giữ biệt danh cũ tới khi hết hạn; có tin hệ thống S-AD-03 |
| Luồng chính | 1. Trưởng nhóm chọn biệt danh, xác nhận (C-AD-03).<br>2. Hệ thống kiểm tra là thành viên, rồi là trưởng nhóm.<br>3. Hệ thống kiểm tra biệt danh thuộc một thành viên hiện tại của nhóm, và không phải chính trưởng nhóm.<br>4. Hệ thống xóa người đó khỏi nhóm, ghi tin hệ thống S-AD-03.<br>5. Hệ thống báo riêng người bị xóa (không kèm nội dung tin), báo các thành viên còn lại. |
| Luồng lỗi | E1 (bước 2). Như UC-AD-05 E1.<br>E2 (bước 3). Biệt danh không thuộc thành viên hiện tại → E-CH02-03.<br>E3 (bước 3). Biệt danh của chính trưởng nhóm → E-AD06-01. |
| Kiểm tra bảo mật | AP-AD-03, AP-AD-06, AP-AD-07 |
| Mã liên kết | AD-05 · FRS-AD-05 · R-AD-26, 26a, 27 |

#### UC-AD-07 – Rời nhóm ẩn danh

| Mục | Nội dung |
|---|---|
| Mục tiêu | Thành viên tự ra khỏi nhóm; trưởng nhóm rời có trật tự [QĐ-AD] |
| Actor | Thành viên ẩn danh; trưởng nhóm ẩn danh |
| Kích hoạt | Người dùng chọn "Rời nhóm" |
| Tiền điều kiện | Đã đăng nhập; là thành viên hiện tại |
| Hậu điều kiện | Người rời không còn trong nhóm; có tin hệ thống S-AD-02 |
| Luồng chính (thành viên thường) | 1. Thành viên chọn "Rời nhóm", xác nhận (C-AD-04).<br>2. Hệ thống kiểm tra là thành viên và không phải trưởng nhóm.<br>3. Hệ thống xóa người này khỏi nhóm, ghi tin hệ thống S-AD-02.<br>4. Hệ thống báo riêng người rời (mọi tab) và báo các thành viên còn lại. |
| Luồng thay thế | 1a. Người chọn là trưởng nhóm → giao diện mở hộp thoại bắt buộc chọn (SCR-17): chuyển quyền rồi rời (extend UC-AD-08 với "rời = có") hoặc giải tán (extend UC-AD-09). Nhóm chỉ còn trưởng nhóm → chỉ có giải tán.<br>1b. Hủy ở hộp xác nhận → không có gì thay đổi. |
| Luồng lỗi | E1 (bước 2). Không phải thành viên → E-CH02-03.<br>E2 (bước 2). Trưởng nhóm gọi thẳng thao tác rời thông thường → E-AD06-01. |
| Kiểm tra bảo mật | AP-AD-02, AP-AD-05 |
| Mã liên kết | AD-06 · FRS-AD-06 · R-AD-28, 29, 30, 33 |

#### UC-AD-08 – Chuyển quyền trưởng nhóm

| Mục | Nội dung |
|---|---|
| Mục tiêu | Giao nhóm cho người khác; nhóm luôn có đúng 1 trưởng nhóm [QĐ-AD] |
| Actor | Trưởng nhóm ẩn danh |
| Kích hoạt | Trưởng nhóm chọn "Chuyển quyền trưởng nhóm" (không rời), hoặc chọn chuyển quyền trong hộp thoại rời nhóm (có rời) |
| Tiền điều kiện | Đã đăng nhập; là trưởng nhóm; nhóm có ít nhất 1 thành viên khác |
| Hậu điều kiện | Người được chọn là trưởng nhóm; các yêu cầu `pending_owner` thuộc về trưởng nhóm mới; trưởng nhóm cũ thành thành viên thường giữ biệt danh (không rời) hoặc ra khỏi nhóm (có rời); tin hệ thống S-AD-04 (và S-AD-02 nếu rời) |
| Luồng chính | 1. Trưởng nhóm chọn biệt danh người nhận, xác nhận (C-AD-06 hoặc SCR-17).<br>2. Hệ thống kiểm tra là thành viên, rồi là trưởng nhóm.<br>3. Hệ thống, trong **một** giao dịch: kiểm tra biệt danh thuộc thành viên hiện tại khác chính mình; hạ trưởng nhóm cũ; nâng người được chọn; nếu "rời = có" thì xóa trưởng nhóm cũ khỏi nhóm; ghi tin hệ thống.<br>4. Hệ thống báo riêng người nhận quyền ("Bạn đã trở thành trưởng nhóm"); các thành viên khác chỉ nhận tin hệ thống và danh sách biệt danh mới. |
| Luồng lỗi | E1 (bước 2). Không phải thành viên → E-CH02-03; thành viên thường → E-AD05-01.<br>E2 (bước 3). Biệt danh không còn là thành viên, hoặc là chính mình → E-AD06-02; giao dịch hủy, không có gì thay đổi. |
| Kiểm tra bảo mật | AP-AD-03 |
| Mã liên kết | AD-06 · FRS-AD-06 · R-AD-29a, 31, 32, 33 |

#### UC-AD-09 – Giải tán nhóm

| Mục | Nội dung |
|---|---|
| Mục tiêu | Xóa hẳn nhóm khi không còn dùng [QĐ-AD] |
| Actor | Trưởng nhóm ẩn danh |
| Kích hoạt | Trưởng nhóm chọn "Giải tán nhóm" (từ thông tin nhóm, hoặc trong hộp thoại rời nhóm) |
| Tiền điều kiện | Đã đăng nhập; là trưởng nhóm |
| Hậu điều kiện | Không còn dữ liệu nào của nhóm (thành viên, lời mời, biệt danh đã dùng, tin); mọi chức năng của nhóm trả E-CH02-03 |
| Luồng chính | 1. Trưởng nhóm xác nhận (C-AD-07: không khôi phục được).<br>2. Hệ thống kiểm tra là thành viên, rồi là trưởng nhóm.<br>3. Hệ thống lấy danh sách thành viên hiện tại, rồi xóa nhóm cùng mọi dữ liệu liên quan.<br>4. Hệ thống báo từng thành viên (đã lấy ở bước 3) rằng nhóm đã giải tán; người được mời đang chờ thấy lời mời biến mất khi tải lại danh sách. |
| Luồng lỗi | E1 (bước 2). Không phải thành viên → E-CH02-03; thành viên thường → E-AD05-01. |
| Kiểm tra bảo mật | AP-AD-03, AP-AD-07 |
| Mã liên kết | AD-06 · FRS-AD-06 · R-AD-29b, 30, 33 |

```mermaid
flowchart TD
    S(["Trưởng nhóm chọn 'Rời nhóm'"]) --> O{"Nhóm còn người khác?"}
    O -- Không --> G["Chỉ hiện 'Giải tán nhóm' (R-AD-30)"]
    O -- Có --> H{"Chọn?"}
    H -- "Chuyển quyền rồi rời" --> T["UC-AD-08 với rời = có:<br/>một giao dịch hạ cũ, nâng mới, xóa cũ"]
    T --> T2{"Người nhận còn là thành viên?"}
    T2 -- Không --> E2["E-AD06-02, không đổi gì"]
    T2 -- Có --> TZ(["S-AD-04 + S-AD-02; người nhận được báo riêng"])
    H -- "Giải tán" --> G
    G --> C{"Xác nhận C-AD-07?"}
    C -- Hủy --> Z0(["Không có gì thay đổi"])
    C -- "Giải tán" --> D["UC-AD-09: xóa sạch dữ liệu nhóm"]
    D --> DZ(["Báo mọi thành viên: nhóm đã giải tán"])
    class E2 loi
    class TZ,DZ,Z0 xong
    classDef loi fill:#fde2e2,stroke:#c0392b,color:#000
    classDef xong fill:#e3f4e8,stroke:#2e7d32,color:#000
```


## 4. Bảng truy vết yêu cầu

### 4.1 Mã yêu cầu → use case

| Mã SRS | Tên | Use case | Đủ ≥ 1 UC |
|---|---|---|---|
| TK-01 | Đăng ký tài khoản | UC-01 | ✔ |
| TK-02 | Quy tắc mật khẩu | UC-01, UC-04 | ✔ |
| TK-03 | Đăng nhập / đăng xuất | UC-02, UC-03 | ✔ |
| TK-04 | Đổi mật khẩu | UC-04 | ✔ |
| TK-05 | Hồ sơ cá nhân | UC-05 | ✔ |
| TK-06 | Tìm người dùng | UC-06 | ✔ |
| CH-01 | Tạo hội thoại 1-1 | UC-07 | ✔ |
| CH-02 | Gửi / nhận tin văn bản | UC-08 | ✔ |
| CH-03 | Lịch sử tin nhắn | UC-09 | ✔ |
| CH-06 | Danh sách hội thoại | UC-10, UC-11 | ✔ |
| NH-01 | Tạo nhóm | UC-12 | ✔ |
| NH-02 | Nhắn tin nhóm | UC-13 | ✔ |
| NH-03 | Quản lý thành viên | UC-14, UC-15 | ✔ |
| NH-04 | Tin hệ thống trong nhóm | UC-14, UC-15, UC-16 | ✔ |
| TB-01 | Badge số tin chưa đọc | UC-10, UC-11 | ✔ |
| NFR-03 | Phiên có hạn, đăng xuất hủy phiên | UC-03 | ✔ |
| NFR-04 | Người ngoài không đọc được | UC-17 (cùng các bước kiểm tra trong UC-08, 09, 11, 13, 14, 15) | ✔ |
| NFR-05 | Tin đến < 2 giây | UC-08, UC-13 | ✔ |
| NFR-06, NFR-07 | Mở 50 tin < 1,5 giây; dữ liệu còn sau khi khởi động lại | UC-09 | ✔ |
| NFR-13 | Tự kết nối lại, gửi lại (khuyến khích) | UC-18 | ✔ |
| AD-01 (Could) | Tạo nhóm ẩn danh | UC-AD-01 | ✔ |
| AD-02 (Could) | Mời và phê duyệt | UC-AD-02, UC-AD-03 | ✔ |
| AD-03 (Could) | Biệt danh hoa quả | UC-AD-01, UC-AD-03 | ✔ |
| AD-04 (Could) | Tin nhắn và tự xóa | UC-AD-04 | ✔ |
| AD-05 (Could) | Quyền trưởng nhóm | UC-AD-05, UC-AD-06 | ✔ |
| AD-06 (Could) | Rời nhóm, chuyển quyền, giải tán | UC-AD-07, UC-AD-08, UC-AD-09 | ✔ |
| NFR-14, NFR-15, NFR-16 (AD) | Ẩn danh; tự xóa; nhật ký | Mọi UC-AD (mục "Kiểm tra bảo mật"); UC-AD-04 | ✔ |

Kết quả: cả 15 mã MVP đều có ít nhất 1 use case; cả 6 mã AD đều có ít nhất 1 use case. Không có use case nào cho CH-04, CH-05 hay các mã khác ở PDF mục 6.

### 4.2 Use case → FRS → bước nghiệm thu

Xem bảng ở mục 3.3 (cột FRS và cột bước nghiệm thu) và mục 3.5 (chuỗi use case cho từng bước).

## 5. ASSUMPTIONS / OPEN QUESTIONS

### 5.1 Câu hỏi mới cần quyết định

| Mã | Câu hỏi | Ảnh hưởng | Giả định tạm đang áp dụng |
|---|---|---|---|
| OQ-21 | Có cần cho người dùng **tự đánh dấu** đã đọc hoặc chưa đọc bằng tay không, hay chỉ tự động khi xem? | UC-11, TB-01, AT-04 | Chỉ tự động khi xem; không có thao tác đánh dấu bằng tay |
| OQ-22 | Một tài khoản có được đăng nhập cùng lúc ở nhiều trình duyệt không? Đăng xuất ở một nơi có làm thoát ở mọi nơi không? | UC-02, UC-03, AT-01, AT-05 | Được đăng nhập ở nhiều nơi; đăng xuất chỉ hủy phiên hiện tại |
| OQ-23 | Có cần ghi nhật ký các lần bị từ chối truy cập (để QA hoặc giảng viên kiểm chứng AT-06) không? | UC-17 | Có: ghi nhật ký kỹ thuật tối thiểu (thời điểm, tài khoản, mã hội thoại), không ghi nội dung tin, không hiện cho người dùng. Đây **không** phải tính năng kiểm toán TN-13/14 của phần mở rộng. |
| OQ-24 | Khi đăng xuất mà mất mạng, máy chủ không nhận được yêu cầu, nên phiên còn hiệu lực ở máy chủ tới khi hết hạn. Rủi ro này có chấp nhận được không? | UC-03 E1, NFR-03 | Chấp nhận trong MVP: trình duyệt vẫn xóa phiên, phiên ở máy chủ tự hết hạn sau tối đa 8 giờ |
| OQ-25 | Xác nhận 3 giả định ảnh hưởng trực tiếp tới luồng use case: "đang xem" là hội thoại đang mở và tab đang được chọn (OQ-07); người đã rời hoặc bị xóa mất quyền xem cả tin cũ (OQ-12); trưởng nhóm không được rời nhóm (OQ-02) | UC-11, UC-14, UC-15, UC-17 | Giữ nguyên như SRS và FRS |

### 5.2 Câu hỏi kế thừa, vẫn đang mở

| Mã | Nội dung tóm tắt | Giả định đang áp dụng trong use case |
|---|---|---|
| OQ-01 | "2 thành viên" đã tính người tạo chưa? | Chưa tính (UC-12 bước 4) |
| OQ-03 | Có làm phần mở rộng không? | Gói A, B, C: không (mục 3.6). AD: có (mục 3.7) [QĐ-AD] |
| OQ-81 đến OQ-91 (SRS) | Câu hỏi của phần mở rộng AD | Đã chốt 15/11/2026; áp dụng trong UC-AD-01 đến UC-AD-09 |
| OQ-04 | Ai nghiệm thu? Demo bằng hình thức nào? | Giảng viên; chưa chốt |
| OQ-05 | Số liệu tổ chức | Không dùng |
| OQ-06 | Thời hạn phiên | 8 giờ (UC-02) |
| OQ-08 | Tìm kiếm có phân biệt dấu không? | Có phân biệt (UC-06) |
| OQ-09 | Quy tắc tên đăng nhập | 3–30 ký tự a–z, 0–9, ".", "_" (UC-01) |
| OQ-10 | HTTPS/WSS khi chạy trên máy cá nhân | Bắt buộc ở môi trường demo và nghiệm thu |
| OQ-11 | Bộ 14 tài liệu có phải nộp không? | Là quy trình của khóa học hoặc của nhóm |
| OQ-14 | Có cho chat với chính mình không? | Không (UC-06, UC-07) |
| OQ-15 | Tin hệ thống có tính chưa đọc không? | Không (UC-10, UC-16) |
| OQ-16 | Đăng ký xong có tự đăng nhập luôn không? | Không, người dùng tự đăng nhập (UC-01 bước 8) |
| OQ-17 đến OQ-20 | Phím Enter, vị trí tổng số chưa đọc, giới hạn số thành viên, xác nhận giả định SRS | Như FRS |

Câu OQ-13 (chọn BRD nào) đã được chốt ngày 13/11/2026.

### 5.3 Lựa chọn thiết kế / giả định mới [TK] của tài liệu này

| Mã | Giả định | Vị trí |
|---|---|---|
| U-01 | Một tài khoản có thể có nhiều phiên cùng lúc; đăng xuất chỉ hủy phiên hiện tại | UC-02 (4a), UC-03 (A1) |
| U-02 | Đánh dấu đã đọc hoàn toàn tự động khi xem; không có thao tác bằng tay | UC-11 |
| U-03 | Hệ thống giữ mốc "đã đọc" mới nhất, không lùi lại khi nhận mốc cũ hơn | UC-11 (2a) |
| U-04 | Tin gửi cho người đang ngoại tuyến vẫn được lưu và tính chưa đọc; người nhận thấy khi đăng nhập lần sau | UC-08 (6b) |
| U-05 | Người bị xóa không nhận tin hệ thống về việc mình bị xóa; nhóm biến khỏi danh sách của họ và tổng số chưa đọc được trừ đi phần của nhóm đó | UC-14, UC-10 (5b) |
| U-06 | Khi đăng xuất mà mất mạng, trình duyệt vẫn xóa phiên; phiên ở máy chủ tự hết hạn | UC-03 (E1) |
| U-07 | Nếu không lưu được tin hệ thống thì hủy luôn thay đổi đi kèm | UC-16 (E1) |
| U-08 | Ghi nhật ký kỹ thuật cho mỗi lần bị từ chối truy cập hội thoại | UC-17 bước 6 |
| U-09 | Dữ liệu tải bù sau khi kết nối lại chỉ gồm các hội thoại người dùng đang là thành viên tại thời điểm kết nối lại | UC-18 |
| U-10 | (AD) Lời mời quá hạn chỉ được đánh dấu `expired` khi có lời mời mới cho cùng người; mọi lần đọc khác lọc theo hạn | UC-AD-02 bước 4; sơ đồ vòng đời |
| U-11 | (AD) Khi giải tán, người được mời đang chờ không nhận sự kiện riêng; lời mời biến mất ở lần tải danh sách kế tiếp | UC-AD-09 bước 4 |

### 5.4 Điểm lệch ở tài liệu khác phát hiện khi rà soát bản 0.3 (chưa sửa)

Lượt rà soát này chỉ sửa `04` và `05`. Điểm dưới đây nằm ở tài liệu khác, cần người phụ trách tài liệu đó quyết định.

| Mã | Tài liệu | Điểm lệch | Đề xuất |
|---|---|---|---|
| RV-01 | `09-detailed-design.md` mục 3.7.1 và A9 | Khi A mở hội thoại 1-1 với B, mã giả thêm ngay mốc đọc cho cả hai người, còn A9 lấy danh sách theo mọi hội thoại người dùng là thành viên. Như vậy hội thoại **chưa có tin** sẽ hiện luôn trong danh sách của B. Điều này trái với UC-07 luồng 4a, SRS CH-01 R4 và FRS-07. | Ở A9, bỏ qua hội thoại 1-1 chưa có tin nếu người xem không phải người tạo (`created_by`). Cập nhật thêm một test ở mục 3.12 của `09`. |

> Tài liệu này **không** chứa kết quả kiểm thử hay số đo nào. Các ngưỡng thời gian (dưới 2 giây, dưới 1,5 giây) và kết quả của AT-06 phải được kiểm chứng thật và ghi vào `12-test-reports.md`.

## 6. Lịch sử thay đổi

| Phiên bản | Ngày | Nội dung thay đổi | Người thực hiện |
|---|---|---|---|
| 0.0 | 2026-11-13 | Tạo khung tài liệu trống | Nhóm 1 |
| 0.1 | 2026-11-13 | Soạn bản nháp đầu với 18 use case, dựa trên PDF, SRS v0.1 và FRS v0.1; chờ trả lời các câu hỏi ở mục 5.1 | Nhóm 1 – vai trò BA |
| 0.2 | 2026-11-13 | Thêm sơ đồ luồng (Mermaid) cho cả 18 use case, vẽ lại luồng chính, luồng thay thế và luồng lỗi đã có; không đổi nội dung yêu cầu | Nhóm 1 – vai trò BA |
| 0.3 | 2026-11-14 | Rà soát, đối chiếu với FRS và thiết kế chi tiết. Cập nhật tham chiếu BRD v0.2. Bổ sung luồng lỗi còn thiếu: UC-01 E7, UC-04 E4 (bỏ trống ô → E-GEN-02); UC-14 E6–E9 và mã E-NH03-01 cho E3; UC-15 E4. Thêm quy tắc đếm ký tự theo NFC và chặn tin chỉ có khoảng trắng (UC-08), chuẩn hóa NFC khi tìm (UC-06), hiển thị "99+" (UC-10). Sửa cách diễn đạt "đăng ký nhận realtime" ở UC-17 cho khớp thiết kế. Cập nhật sơ đồ UC-01, UC-04, UC-08, UC-14, UC-15. Đồng bộ với SRS/FRS v0.2: phiên hết hạn thì máy chủ tự đóng kết nối (UC-03 A2); gửi tin qua kênh realtime có xác nhận đã lưu (UC-08); người mới vào nhóm không bị tính tin cũ là chưa đọc (UC-14, OQ-68); thông báo riêng cho người bị xóa hoặc tự rời (UC-14, UC-15). Ghi điểm lệch RV-01 ở mục 5.4. Không đổi số hiệu use case và số hiệu bước đã có. | Nhóm 1 – vai trò BA |
| 0.4 | 2026-11-15 | Thêm phần mở rộng **AD – Nhóm chat ẩn danh** (Could) theo [QĐ-AD], SRS v0.3, FRS v0.4: mục 3.7 (4 actor bổ sung, sơ đồ use case AD, 9 use case UC-AD-01 đến UC-AD-09 kèm sơ đồ luồng và sơ đồ vòng đời lời mời); truy vết mục 4.1 cho AD-01 đến AD-06 và NFR-14 đến 16; mục 3.6 ghi ngoại lệ TN-12; U-10, U-11. Không đổi UC-01 đến UC-18. | Nhóm 1 – vai trò BA |
