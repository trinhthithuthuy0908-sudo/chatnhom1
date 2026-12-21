# 03 - Functional Requirements Specification (FRS)

| Mục | Nội dung |
|---|---|
| Dự án | Ứng dụng chat nội bộ (MVP) – Nhóm 1 |
| Tệp | `docs/03-frs.md` |
| Phiên bản | 0.4 |
| Ngày | 2026-11-15 |
| Người soạn | Nhóm 1 – vai trò BA/Designer/QA (họ tên thành viên: chưa cung cấp) |
| Người duyệt | Chưa xác định (BRD OQ-04) |
| Trạng thái | Draft – đã rà soát, đối chiếu với SRS v0.2 và các tài liệu thiết kế 06–09; chờ xác nhận các câu hỏi ở mục 5.1 và các câu còn mở của SRS (mục 5.2) |

> **Ký hiệu nguồn dùng trong tài liệu**
> - **[PDF]**: nội dung do đề bài của giảng viên quy định. Đây là nguồn duy nhất cho yêu cầu nghiệp vụ.
> - **[SRS]**: kế thừa từ `docs/02-srs.md` bản 0.1, gồm cả các giả định đã ghi trong SRS.
> - **[QĐ-AD]**: quyết định ngày 15/11/2026 đưa tính năng AD – Nhóm chat ẩn danh vào phạm vi (BRD v0.4 mục 4.2.1; SRS v0.3 mục 3.9).
> - **[TK]**: lựa chọn thiết kế hoặc giả định mới của FRS. Đề bài không quy định nội dung này và nó chưa được xác nhận. Mọi mục [TK] mới đều được liệt kê ở mục 5.3.

## 1. Mục đích

SRS cho biết hệ thống *phải làm gì*. FRS mô tả *cụ thể từng thao tác*:

- người dùng thấy màn hình nào và nhập những gì;
- hệ thống kiểm tra dữ liệu ra sao;
- khi đúng thì hệ thống phản hồi thế nào, khi sai thì hiện thông báo gì, ở đâu;
- máy chủ phải chặn những thao tác nào.

FRS là "hợp đồng" chung giữa lập trình viên, người thiết kế giao diện và người kiểm thử.

## 2. Nguồn tham chiếu và phạm vi

### 2.1 Nguồn tham chiếu

| Mã | Tài liệu | Tình trạng khi soạn |
|---|---|---|
| REF-01 | PDF "Đề bài thực hành: Xây dựng ứng dụng chat nội bộ (MVP)", giảng viên cung cấp, 5 trang | Đã đọc toàn văn |
| REF-02 | `docs/01-brd.md` bản 0.2, nhánh `main` | Draft, đã rà soát nội bộ. Giữ nguyên mọi mã BR, BO, OQ của bản 0.1. |
| REF-03 | `docs/02-srs.md` bản 0.2, nhánh `main` | Draft, đã rà soát. FRS giữ nguyên toàn bộ mã yêu cầu, mã lỗi và giả định của SRS. |
| REF-03a | `docs/02-srs.md` bản 0.3 | Mục 3.9: quy tắc R-AD-01 đến R-AD-33 (kèm quy tắc bổ sung), GR-AD-01 đến 03; OQ-81 đến OQ-91 |
| REF-04 | `docs/04-use-cases.md` bản 0.2, `05-user-stories.md`; `06-erd.md`, `07-data-flow.md`, `08-high-level-design.md`, `09-detailed-design.md` bản 0.1 | Draft. Dùng để lập bảng liên kết UC, US (mục 4.1) và đối chiếu các điểm thiết kế đã chốt: kênh gửi tin, cách tính số chưa đọc, thông báo khi bị xóa khỏi nhóm. Không lấy yêu cầu mới từ các tài liệu này. |

### 2.2 Phạm vi

- **Trong phạm vi:** 15 mã MVP bắt buộc, mỗi mã có đúng một chức năng FRS tương ứng (FRS-01 đến FRS-15). Thêm hai chức năng phục vụ yêu cầu phi chức năng:
  - FRS-16: kiểm soát quyền phía máy chủ;
  - FRS-17: mất kết nối và gửi lại tin (đề bài chỉ "khuyến khích").
- **Phần mở rộng đã đăng ký (Could):** AD – Nhóm chat ẩn danh [QĐ-AD], gồm FRS-AD-01 đến FRS-AD-06 (mục 3.8), màn hình SCR-10 đến SCR-17 (mục 3.9), chính sách quyền AP-AD-xx (mục 3.10), rủi ro RR-AD-xx (mục 3.11).
- **Không thuộc phạm vi:** các tính năng mở rộng [PDF mục 6], liệt kê ở mục 3.7 với nhãn NOT MVP. Tài liệu này cũng không ghi tên công nghệ hay thư viện.

### 2.3 Cách đánh số

| Ký hiệu | Ý nghĩa |
|---|---|
| FRS-xx | Chức năng trong FRS. Mỗi chức năng ghi kèm mã gốc, ví dụ "FRS-01 (TK-01)". Mã gốc không bao giờ bị đổi. |
| SCR-xx | Màn hình |
| UI-xx | Quy tắc giao diện dùng chung |
| AC-FRSxx-n | Tiêu chí chấp nhận, viết theo dạng Cho trước / Khi / Thì (Given / When / Then) |
| E-xxx / I-xxx | Thông báo lỗi / thông báo thông tin. Danh mục đầy đủ ở mục 3.6. |
| AT-01 đến AT-06 | 6 bước nghiệm thu trong mục 5 của đề bài (định nghĩa ở SRS mục 4.1) |
| FRS-AD-0x, AC-FRSAD0x-n | Chức năng và tiêu chí chấp nhận của phần mở rộng AD |
| R-AD-xx, GR-AD-xx | Quy tắc của AD, định nghĩa ở SRS mục 3.9 |
| AP-AD-xx, S-AD-xx, C-AD-xx, RR-AD-xx | Chính sách quyền, câu tin hệ thống, hộp xác nhận, rủi ro của AD |

## 3. Nội dung chính

### 3.1 Danh sách màn hình và điều hướng

| Mã | Màn hình | Ai dùng | Chức năng chính |
|---|---|---|---|
| SCR-01 | Đăng ký | Khách | FRS-01, FRS-02 |
| SCR-02 | Đăng nhập | Khách | FRS-03 |
| SCR-03 | Màn hình chính: thanh đầu trang, ô tìm kiếm, danh sách hội thoại | Người dùng | FRS-03 (đăng xuất), FRS-06, FRS-10, FRS-15 |
| SCR-04 | Hội thoại (1-1 hoặc nhóm) | Thành viên hội thoại | FRS-07, FRS-08, FRS-09, FRS-12, FRS-14, FRS-17 |
| SCR-05 | Kết quả tìm người dùng (khung hiện ngay dưới ô tìm kiếm) | Người dùng | FRS-06, FRS-07 |
| SCR-06 | Tạo nhóm (hộp thoại) | Người dùng | FRS-11 |
| SCR-07 | Thông tin nhóm và quản lý thành viên | Thành viên nhóm, trưởng nhóm | FRS-13 |
| SCR-08 | Hồ sơ cá nhân | Người dùng | FRS-05 |
| SCR-09 | Đổi mật khẩu | Người dùng | FRS-04 |
| SCR-10 | (AD) Mục "Nhóm ẩn danh" và mục "Lời mời" trên màn hình chính | Người dùng | FRS-AD-01, FRS-AD-02, FRS-AD-04 |
| SCR-11 | (AD) Tạo nhóm ẩn danh (hộp thoại) | Người dùng | FRS-AD-01 |
| SCR-12 | (AD) Lời mời của tôi | Người được mời | FRS-AD-02 |
| SCR-13 | (AD) Màn hình nhóm ẩn danh | Thành viên nhóm ẩn danh | FRS-AD-03, FRS-AD-04, FRS-AD-05 |
| SCR-14 | (AD) Thông tin nhóm ẩn danh | Thành viên; trưởng nhóm | FRS-AD-02, FRS-AD-03, FRS-AD-05, FRS-AD-06 |
| SCR-15 | (AD) Mời thành viên (hộp thoại, dùng lại khung tìm người dùng) | Thành viên; trưởng nhóm | FRS-AD-02 |
| SCR-16 | (AD) Yêu cầu chờ duyệt | Chỉ trưởng nhóm | FRS-AD-02 |
| SCR-17 | (AD) Rời nhóm của trưởng nhóm: chuyển quyền hoặc giải tán (hộp thoại) | Chỉ trưởng nhóm | FRS-AD-06 |

Các tên màn hình là đề xuất [TK]. Đề bài không quy định cách chia màn hình.

```mermaid
flowchart LR
    S1["SCR-01 Đăng ký"] -- "đăng ký thành công" --> S2["SCR-02 Đăng nhập"]
    S2 -- "đăng nhập thành công" --> S3["SCR-03 Màn hình chính"]
    S3 -- "gõ ô tìm kiếm" --> S5["SCR-05 Kết quả tìm"]
    S5 -- "chọn một người" --> S4["SCR-04 Hội thoại"]
    S3 -- "bấm một hội thoại" --> S4
    S3 -- "Tạo nhóm" --> S6["SCR-06 Tạo nhóm"]
    S6 -- "tạo thành công" --> S4
    S4 -- "Thông tin nhóm" --> S7["SCR-07 Thông tin nhóm"]
    S3 -- "menu: Hồ sơ" --> S8["SCR-08 Hồ sơ"]
    S3 -- "menu: Đổi mật khẩu" --> S9["SCR-09 Đổi mật khẩu"]
    S3 -- "menu: Đăng xuất" --> S2
```

Điều hướng của phần mở rộng AD:

```mermaid
flowchart LR
    S10["SCR-10 Nhóm ẩn danh / Lời mời"] -- "Tạo nhóm ẩn danh" --> S11["SCR-11 Tạo nhóm ẩn danh"]
    S11 -- "tạo thành công + I-AD03-01" --> S13["SCR-13 Nhóm ẩn danh"]
    S10 -- "Lời mời" --> S12["SCR-12 Lời mời của tôi"]
    S12 -- "Đồng ý + I-AD03-01" --> S13
    S10 -- "bấm một nhóm" --> S13
    S13 -- "Thông tin nhóm" --> S14["SCR-14 Thông tin nhóm ẩn danh"]
    S14 -- "Mời thành viên" --> S15["SCR-15 Mời thành viên"]
    S14 -- "Yêu cầu chờ duyệt (trưởng nhóm)" --> S16["SCR-16 Yêu cầu chờ duyệt"]
    S14 -- "Rời nhóm (trưởng nhóm)" --> S17["SCR-17 Chuyển quyền / Giải tán"]
    S17 -- "xong" --> S3b["SCR-03 Màn hình chính"]
```

**Bố cục theo kích thước màn hình** [TK]:

- Từ 768 px trở lên: SCR-03 và SCR-04 nằm cạnh nhau. Danh sách hội thoại ở bên trái, nội dung hội thoại ở bên phải.
- Dưới 768 px (điện thoại): mỗi lúc chỉ hiện một màn hình. Mở hội thoại thì danh sách ẩn đi; nút "←" ở đầu SCR-04 đưa người dùng quay lại danh sách.

### 3.2 Quy tắc giao diện và kiểm tra dữ liệu dùng chung

| Mã | Quy tắc | Nguồn |
|---|---|---|
| UI-01 | Mọi nhãn, nút và thông báo đều bằng tiếng Việt | PDF mục 4 |
| UI-02 | Dữ liệu được kiểm tra hai lần: trên trình duyệt để báo lỗi ngay, và **bắt buộc** kiểm tra lại ở máy chủ. Máy chủ không tin dữ liệu do trình duyệt gửi lên. | SRS GR-02; [TK] về kiểm tra trên trình duyệt |
| UI-03 | Văn bản (tên, tin nhắn) được chuẩn hóa Unicode NFC trước khi kiểm tra độ dài, lưu và tìm kiếm. Tên hiển thị và tên nhóm được bỏ khoảng trắng ở hai đầu. Tin nhắn được giữ nguyên văn. | SRS GR-04; [TK] |
| UI-04 | Vị trí hiển thị lỗi: lỗi của một ô nhập hiện chữ đỏ ngay dưới ô đó; lỗi chung (sai đăng nhập, mất mạng) hiện ở dải thông báo phía trên biểu mẫu. Thông báo thành công hiện dạng hộp nhỏ, tự ẩn sau 3 giây. | [TK] |
| UI-05 | Biểu mẫu được kiểm tra khi người dùng rời khỏi một ô nhập và khi bấm nút gửi. Trong lúc chờ máy chủ phản hồi, nút bị khóa và có biểu tượng đang xử lý, để tránh gửi hai lần. | [TK] |
| UI-06 | Ô mật khẩu luôn che ký tự, có nút "hiện/ẩn". Không có ô "nhập lại mật khẩu" vì đề bài không yêu cầu. | [TK] |
| UI-07 | Phiên hết hạn hoặc đã bị hủy: ở bất kỳ màn hình nào, khi máy chủ báo phiên không hợp lệ thì hiện E-TK03-02 và chuyển về SCR-02. Nội dung đang gõ dở không được giữ lại. | SRS TK-03 R3; [TK] về nội dung gõ dở |
| UI-08 | Người chưa đăng nhập mở SCR-03 đến SCR-09 thì bị chuyển về SCR-02. Người đã đăng nhập mở SCR-01 hoặc SCR-02 thì được chuyển tới SCR-03. | [TK] |
| UI-09 | Nội dung tin nhắn và tên hiển thị chỉ hiện dưới dạng chữ thuần. Các ký tự như `<`, `>` hiện đúng như đã gõ và không bao giờ được hiểu là mã lệnh. | [TK], phục vụ an toàn (NFR bảo mật) |
| UI-10 | Thời gian hiển thị theo giờ Việt Nam: tin trong hôm nay hiện "HH:mm" (ví dụ 09:05); tin hôm qua hiện "Hôm qua"; tin cũ hơn hiện "dd/MM/yyyy". | SRS GR-05; [TK] về định dạng |
| UI-11 | Avatar là chữ cái đầu tiên (viết hoa) của tên hiển thị, hoặc của tên nhóm với avatar nhóm. Màu nền cố định theo từng tài khoản hoặc từng nhóm. Không có chức năng tải ảnh lên. | PDF TK-05; [TK] về màu |
| UI-12 | Lỗi kết nối tới máy chủ (không phải lỗi dữ liệu) hiện E-GEN-01 | [TK] |

### 3.3 Đặc tả chức năng

#### FRS-01 (TK-01) – Đăng ký tài khoản

| Thuộc tính | Nội dung |
|---|---|
| Màn hình | SCR-01 |
| Actor | Khách |
| Tiền điều kiện | Chưa đăng nhập |
| Luồng chính | 1. Khách nhập tên đăng nhập, mật khẩu và tên hiển thị [PDF].<br>2. Trình duyệt kiểm tra định dạng (bảng SCR-01).<br>3. Khách bấm "Đăng ký".<br>4. Máy chủ kiểm tra lại định dạng, kiểm tra tên đăng nhập chưa tồn tại (không phân biệt hoa thường), băm mật khẩu (FRS-02) rồi tạo tài khoản.<br>5. Hiện I-TK01 và chuyển sang SCR-02, ô tên đăng nhập được điền sẵn. Khách tự đăng nhập [SRS; xem OQ-16]. |
| Luồng ngoại lệ | E1. Tên đăng nhập đã tồn tại → E-TK01-01 dưới ô tên đăng nhập; các ô khác giữ nguyên nội dung, riêng ô mật khẩu bị xóa trắng [TK].<br>E2. Sai định dạng → E-TK01-02, E-TK01-03 hoặc E-TK02-01 dưới ô tương ứng.<br>E3. Mất kết nối → E-GEN-01. |
| Hậu điều kiện | Có thêm đúng 1 tài khoản mới; chưa có phiên đăng nhập nào được tạo |
| Kiểm tra phía máy chủ | Định dạng của cả 3 trường; tên đăng nhập là duy nhất (kiểm tra cả khi hai người đăng ký cùng lúc cùng một tên) [TK] |
| Tiêu chí chấp nhận | **AC-FRS01-1:** Cho trước chưa có tài khoản "an.nguyen". Khi nhập "an.nguyen" / "matkhau123" / "An Nguyễn" và bấm "Đăng ký". Thì hiện I-TK01, chuyển sang SCR-02 với ô tên đăng nhập là "an.nguyen".<br>**AC-FRS01-2:** Cho trước đã có "an.nguyen". Khi đăng ký với tên "AN.NGUYEN" (tự chuyển thành "an.nguyen"). Thì hiện E-TK01-01 và số tài khoản không tăng.<br>**AC-FRS01-3:** Khi tên đăng nhập là "ab" hoặc "an nguyen". Thì hiện E-TK01-02 và không gửi gì lên máy chủ. |

#### FRS-02 (TK-02) – Quy tắc mật khẩu

| Thuộc tính | Nội dung |
|---|---|
| Màn hình | SCR-01 (ô Mật khẩu), SCR-09 (ô Mật khẩu mới) |
| Actor | Khách; người dùng |
| Luồng chính | 1. Kiểm tra mật khẩu: tối thiểu 8 ký tự, có ít nhất 1 chữ cái và 1 chữ số [PDF].<br>2. Máy chủ kiểm tra lại, rồi băm bằng bcrypt hoặc argon2 trước khi lưu [PDF].<br>3. Mật khẩu gốc bị loại bỏ ngay sau khi băm; không ghi vào nhật ký hệ thống, không trả về trình duyệt [PDF]. |
| Luồng ngoại lệ | E1. Không đạt quy tắc → E-TK02-01 dưới ô mật khẩu |
| Quy tắc chi tiết | "Chữ cái" gồm cả chữ có dấu tiếng Việt; "chữ số" là 0–9; ký tự đặc biệt được phép nhưng không bắt buộc; không giới hạn trên số ký tự trong phạm vi hợp lý (tối đa 128) [TK] |
| Kiểm tra phía máy chủ | Quy tắc độ dài và thành phần; chỉ lưu giá trị đã băm |
| Tiêu chí chấp nhận | **AC-FRS02-1:** Khi nhập lần lượt "abcdefgh", "12345678", "abc1234". Thì cả 3 đều hiện E-TK02-01. Khi nhập "abc12345". Thì không có lỗi.<br>**AC-FRS02-2:** Cho trước tài khoản vừa đăng ký với "abc12345". Khi QA kiểm tra trực tiếp dữ liệu đã lưu và nhật ký hệ thống. Thì không tìm thấy chuỗi "abc12345"; giá trị mật khẩu lưu có định dạng bcrypt hoặc argon2. |

#### FRS-03 (TK-03) – Đăng nhập / đăng xuất

| Thuộc tính | Nội dung |
|---|---|
| Màn hình | SCR-02 (đăng nhập); SCR-03, menu tài khoản (đăng xuất) |
| Actor | Khách; người dùng |
| Luồng chính – đăng nhập | 1. Nhập tên đăng nhập và mật khẩu, bấm "Đăng nhập".<br>2. Máy chủ tìm tài khoản theo tên đăng nhập (không phân biệt hoa thường) và so khớp mật khẩu với giá trị băm.<br>3. Đúng thì máy chủ cấp phiên có thời hạn (8 giờ [SRS; OQ-06]); trình duyệt mở kết nối realtime và chuyển sang SCR-03. |
| Luồng chính – đăng xuất | 1. Bấm "Đăng xuất" trong menu tài khoản.<br>2. Máy chủ hủy phiên **ngay lập tức** và đóng kết nối realtime của phiên đó [PDF].<br>3. Trình duyệt xóa thông tin phiên đang giữ và chuyển về SCR-02. |
| Luồng ngoại lệ | E1. Bỏ trống ô → E-TK03-03.<br>E2. Sai tên đăng nhập hoặc mật khẩu → E-TK03-01 ở dải thông báo; xóa trắng ô mật khẩu.<br>E3. Phiên hết hạn hoặc đã hủy → UI-07 (E-TK03-02). |
| Kiểm tra phía máy chủ | Mọi yêu cầu (trừ đăng ký và đăng nhập) và mọi kết nối realtime phải mang phiên còn hiệu lực. Phiên đã đăng xuất hoặc đã hết hạn thì bị từ chối (FRS-16). Khi phiên hết hạn, máy chủ tự đóng kết nối realtime của phiên đó đúng lúc hết hạn, không chờ người dùng thao tác [TK; `08-high-level-design.md` mục 3.5]. |
| Tiêu chí chấp nhận | **AC-FRS03-1:** Cho trước tài khoản "an.nguyen"/"abc12345". Khi đăng nhập đúng. Thì vào SCR-03 trong cùng phiên làm việc.<br>**AC-FRS03-2:** Khi nhập sai mật khẩu. Thì hiện E-TK03-01; thông báo không cho biết sai tên hay sai mật khẩu.<br>**AC-FRS03-3:** Cho trước QA đã lưu lại phiên của "an.nguyen". Khi người dùng đăng xuất rồi QA dùng lại phiên cũ để đọc tin. Thì máy chủ từ chối (100% số lần thử).<br>**AC-FRS03-4:** Cho trước môi trường thử cấu hình phiên hết hạn sau 2 phút. Khi chờ quá 2 phút rồi gửi tin. Thì tin không được gửi, hiện E-TK03-02 và chuyển về SCR-02. |

#### FRS-04 (TK-04) – Đổi mật khẩu

| Thuộc tính | Nội dung |
|---|---|
| Màn hình | SCR-09 |
| Actor | Người dùng |
| Tiền điều kiện | Đã đăng nhập [PDF] |
| Luồng chính | 1. Mở menu tài khoản, chọn "Đổi mật khẩu".<br>2. Nhập mật khẩu cũ và mật khẩu mới [PDF], bấm "Lưu".<br>3. Máy chủ xác định người dùng **từ phiên**, không từ dữ liệu trình duyệt gửi lên; so khớp mật khẩu cũ; kiểm tra mật khẩu mới theo FRS-02; băm và lưu.<br>4. Hiện I-TK04; người dùng vẫn ở trạng thái đăng nhập [SRS TK-04 R4]. |
| Luồng ngoại lệ | E1. Bỏ trống ô → E-GEN-02 dưới ô đó.<br>E2. Mật khẩu cũ sai → E-TK04-01 dưới ô mật khẩu cũ.<br>E3. Mật khẩu mới không hợp lệ → E-TK02-01.<br>E4. Mật khẩu mới trùng mật khẩu cũ: **chấp nhận**, vì đề bài không cấm [TK]. |
| Kiểm tra phía máy chủ | Phiên hợp lệ; chỉ đổi được mật khẩu của chính mình; mật khẩu cũ đúng; mật khẩu mới đạt FRS-02 |
| Tiêu chí chấp nhận | **AC-FRS04-1:** Cho trước mật khẩu hiện tại là "abc12345". Khi đổi sang "moi12345". Thì hiện I-TK04; lần đăng nhập sau đó dùng "moi12345" thì vào được, dùng "abc12345" thì hiện E-TK03-01.<br>**AC-FRS04-2:** Khi nhập mật khẩu cũ sai. Thì hiện E-TK04-01 và mật khẩu không đổi. |

#### FRS-05 (TK-05) – Hồ sơ cá nhân

| Thuộc tính | Nội dung |
|---|---|
| Màn hình | SCR-08 |
| Actor | Người dùng |
| Luồng chính | 1. Mở menu tài khoản, chọn "Hồ sơ".<br>2. Màn hình hiện avatar (chữ cái đầu), tên đăng nhập (chỉ xem) và tên hiển thị (sửa được) [PDF].<br>3. Sửa tên hiển thị, bấm "Lưu".<br>4. Máy chủ kiểm tra và lưu; hiện I-TK05; avatar đổi theo chữ cái đầu của tên mới. |
| Luồng ngoại lệ | E1. Tên rỗng sau khi bỏ khoảng trắng, hoặc dài hơn 50 ký tự → E-TK01-03 |
| Hậu điều kiện | Tên mới hiện ở danh sách hội thoại và trong tin nhóm của mọi người, từ lần tải dữ liệu tiếp theo của họ [SRS TK-05 R4] |
| Tiêu chí chấp nhận | **AC-FRS05-1:** Khi đổi tên thành "Nguyễn Văn An" và bấm "Lưu". Thì hiện I-TK05; avatar hiển thị "N"; người khác tải lại trang thì thấy tên mới.<br>**AC-FRS05-2:** Khi mở SCR-08. Thì ô tên đăng nhập không sửa được và không có nút tải ảnh lên. |

#### FRS-06 (TK-06) – Tìm người dùng

| Thuộc tính | Nội dung |
|---|---|
| Màn hình | SCR-03 (ô tìm kiếm) → SCR-05 (kết quả). Khung tìm kiếm này cũng được dùng lại trong SCR-06 và SCR-07 để chọn thành viên. |
| Actor | Người dùng |
| Luồng chính | 1. Gõ từ khóa vào ô "Tìm đồng nghiệp…".<br>2. Khi người dùng ngừng gõ trong một khoảng ngắn, trình duyệt gửi yêu cầu tìm (không cần bấm nút) [TK].<br>3. Máy chủ tìm theo tên đăng nhập **hoặc** tên hiển thị, kiểu "chứa chuỗi", không phân biệt hoa thường, có phân biệt dấu; trả tối đa 20 kết quả; không trả chính người đang tìm [PDF + SRS].<br>4. Mỗi kết quả hiện avatar, tên hiển thị và tên đăng nhập. Bấm vào một kết quả thì chạy FRS-07. |
| Luồng ngoại lệ | E1. Từ khóa ngắn hơn 2 ký tự: không tìm, hiện I-TK06-2.<br>E2. Không có kết quả: hiện I-TK06. |
| Kiểm tra phía máy chủ | Phiên hợp lệ. Chỉ trả về các thông tin công khai (tên đăng nhập, tên hiển thị); không bao giờ trả mật khẩu băm hay thông tin phiên. |
| Tiêu chí chấp nhận | **AC-FRS06-1:** Cho trước có người dùng "an.nguyen" tên "Nguyễn Văn An". Khi người khác tìm "NGUYỄN" hoặc "AN.NG". Thì người dùng này xuất hiện trong kết quả.<br>**AC-FRS06-2:** Khi "an.nguyen" tự tìm "an.nguyen". Thì không thấy chính mình.<br>**AC-FRS06-3:** Khi gõ 1 ký tự. Thì không có yêu cầu nào gửi lên máy chủ và hiện I-TK06-2. |

#### FRS-07 (CH-01) – Tạo hội thoại 1-1 (duy nhất)

| Thuộc tính | Nội dung |
|---|---|
| Màn hình | SCR-05 → SCR-04 |
| Actor | Người dùng |
| Luồng chính | 1. Bấm vào một người trong kết quả tìm kiếm [PDF].<br>2. Máy chủ tìm hội thoại 1-1 giữa hai người. Nếu đã có thì trả về hội thoại đó; nếu chưa có thì tạo mới [PDF].<br>3. Mở SCR-04 với tên và avatar của người kia ở đầu màn hình. |
| Luồng ngoại lệ | E1. Chọn chính mình (chỉ xảy ra khi cố tình gọi thẳng máy chủ) → E-CH01-01 [SRS].<br>E2. Người kia không tồn tại → E-CH02-03. |
| Quy tắc | Mỗi cặp người dùng có duy nhất một hội thoại 1-1, kể cả khi hai người bấm mở cùng lúc. Máy chủ phải đảm bảo không tạo ra 2 hội thoại [SRS CH-01 R2; TK về trường hợp cùng lúc]. Hội thoại chưa có tin thì chưa hiện trong danh sách của người kia [SRS]. |
| Tiêu chí chấp nhận | **AC-FRS07-1:** Cho trước A và B chưa có hội thoại. Khi A mở chat với B hai lần liên tiếp. Thì cả hai lần vào cùng một hội thoại; tổng số hội thoại 1-1 giữa A và B là 1.<br>**AC-FRS07-2:** Cho trước A đã nhắn cho B. Khi B tìm A và bấm vào. Thì B vào đúng hội thoại cũ và thấy tin của A. |

#### FRS-08 (CH-02) – Gửi / nhận tin văn bản

| Thuộc tính | Nội dung |
|---|---|
| Màn hình | SCR-04, ô soạn tin |
| Actor | Thành viên hội thoại |
| Luồng chính | 1. Gõ nội dung vào ô soạn tin. Ô này nhập được nhiều dòng và tự giãn cao, tối đa 6 dòng rồi chuyển sang cuộn [TK].<br>2. Xuống dòng: trên máy tính dùng Shift+Enter; trên điện thoại dùng phím Enter của bàn phím ảo [TK; OQ-17].<br>3. Gửi: trên máy tính bấm Enter hoặc nút "Gửi"; trên điện thoại bấm nút "Gửi" [TK; OQ-17].<br>4. Trình duyệt kiểm tra: nội dung không rỗng và không quá 5.000 ký tự [PDF].<br>5. Tin hiện ngay ở cuối khung tin của người gửi; ô soạn được xóa trắng.<br>6. Trình duyệt gửi tin lên máy chủ qua **kênh realtime (WSS)**, không qua API, kèm một mã chống trùng do trình duyệt tạo cho tin đó [TK; `08-high-level-design.md` mục 3.4.1].<br>7. Máy chủ kiểm tra quyền thành viên và độ dài, lưu tin với người gửi lấy từ phiên và thời điểm do máy chủ ghi, trả xác nhận đã lưu cho người gửi, rồi đẩy tin realtime qua WSS tới mọi thành viên đang kết nối [PDF].<br>8. Người nhận đang mở hội thoại thấy tin xuất hiện ở cuối; người nhận ở nơi khác thì danh sách hội thoại và badge được cập nhật (FRS-10, FRS-15). |
| Bộ đếm ký tự | Khi nội dung từ 4.500 ký tự trở lên, hiện bộ đếm "4.620/5.000" dưới ô soạn. Quá 5.000 ký tự thì bộ đếm chuyển đỏ, nút "Gửi" bị khóa và hiện E-CH02-01. Hệ thống **không** tự cắt bớt nội dung [TK]. |
| Hiển thị tin | Tin của mình nằm bên phải, tin của người khác nằm bên trái. Giữ nguyên các chỗ xuống dòng. Hiển thị chữ thuần (UI-09). Mỗi tin có giờ gửi (UI-10) [TK]. |
| Luồng ngoại lệ | E1. Nội dung rỗng hoặc chỉ có khoảng trắng: nút "Gửi" bị khóa, không gửi được [SRS].<br>E2. Quá 5.000 ký tự → E-CH02-01; máy chủ cũng từ chối nếu nhận được.<br>E3. Không gửi được do mất kết nối, hoặc không nhận được xác nhận đã lưu của máy chủ trong thời gian chờ → tin hiện nhãn "Gửi lỗi" kèm nút "Gửi lại" (FRS-17). Thời gian chờ do `09-detailed-design.md` quy định.<br>E4. Không có quyền với hội thoại → E-CH02-03. |
| Ghi chú phạm vi | MVP **không** hiện trạng thái "đã gửi / đã nhận / đã xem" (đó là CH-04, NOT MVP) và **không** hiện trạng thái online (CH-05, NOT MVP). Nhãn "Gửi lỗi" chỉ phục vụ việc gửi lại (FRS-17). |
| Tiêu chí chấp nhận | **AC-FRS08-1:** Cho trước A và B đã đăng nhập trên hai trình duyệt và cùng mở hội thoại. Khi A gửi tin hai dòng "Chào bạn, họp lúc 9 giờ nhé!" / "Tiếng Việt: ắ ặ ỗ ữ ỹ Đ". Thì B thấy đúng từng ký tự và đúng chỗ xuống dòng.<br>**AC-FRS08-2:** Khi đo theo cách ở SRS NFR-05 (tối thiểu 20 tin). Thì mỗi tin đến B trong dưới 2 giây. Kết quả phải là số đo thật, ghi vào báo cáo kiểm thử.<br>**AC-FRS08-3:** Khi dán vào ô soạn một đoạn đúng 5.000 ký tự. Thì gửi được. Khi dán 5.001 ký tự. Thì nút "Gửi" bị khóa và hiện E-CH02-01.<br>**AC-FRS08-4:** Khi gửi nội dung `<b>xin chào</b>`. Thì người nhận thấy nguyên văn chuỗi đó, chữ không bị in đậm. |

#### FRS-09 (CH-03) – Tải lịch sử tin nhắn

| Thuộc tính | Nội dung |
|---|---|
| Màn hình | SCR-04, khung tin nhắn |
| Actor | Thành viên hội thoại |
| Luồng chính | 1. Mở hội thoại: máy chủ trả về 50 tin gần nhất [PDF]. Trình duyệt hiện tin từ cũ đến mới và cuộn xuống tin mới nhất.<br>2. Cuộn lên đầu khung tin: hiện biểu tượng đang tải; trình duyệt xin 50 tin cũ hơn tin cũ nhất đang hiện [PDF; TK về cách xin].<br>3. Tin cũ được chèn lên trên, vị trí đang đọc giữ nguyên, không bị nhảy [TK].<br>4. Khi không còn tin cũ hơn, hiện I-CH03 ở đầu khung. |
| Quy tắc | Lần tải sau dựa vào "tin cũ nhất đang có", không dựa vào số trang. Nhờ vậy tin mới đến trong lúc đang cuộn không làm trùng hay thiếu tin [SRS CH-03 R4; TK]. Tin hệ thống (FRS-14) nằm trong lịch sử theo đúng thời điểm của nó. |
| Luồng ngoại lệ | E1. Tải lỗi → E-CH03-01 kèm nút "Thử lại".<br>E2. Không có quyền → E-CH02-03, quay về SCR-03. |
| Kiểm tra phía máy chủ | Chỉ thành viên hiện tại mới được tải lịch sử (FRS-16). Mỗi lần trả tối đa 50 tin, kể cả khi trình duyệt xin nhiều hơn. |
| Tiêu chí chấp nhận | **AC-FRS09-1:** Cho trước hội thoại có 120 tin, đánh số 1–120. Khi mở hội thoại. Thì thấy tin 71–120. Khi cuộn lên lần 1. Thì thấy thêm tin 21–70. Khi cuộn lên lần 2. Thì thấy thêm tin 1–20 và dòng I-CH03.<br>**AC-FRS09-2:** Khi đếm toàn bộ tin đã hiện. Thì có đủ 120 tin, không trùng tin nào.<br>**AC-FRS09-3:** Khi đo thời gian từ lúc bấm vào hội thoại đến lúc hiện xong 50 tin (SRS NFR-06). Thì mỗi lần đo dưới 1,5 giây. Kết quả là số đo thật. |

#### FRS-10 (CH-06) – Danh sách hội thoại

| Thuộc tính | Nội dung |
|---|---|
| Màn hình | SCR-03 |
| Actor | Người dùng |
| Luồng chính | 1. Sau khi đăng nhập, máy chủ trả về các hội thoại mà người dùng là thành viên.<br>2. Mỗi dòng hiện: avatar; tên (tên hiển thị của người kia với hội thoại 1-1, tên nhóm với nhóm); trích đoạn tin cuối, kèm tiền tố "Bạn: " nếu là tin của mình [TK]; thời gian tin cuối (UI-10); badge số chưa đọc nếu lớn hơn 0 [PDF].<br>3. Xếp theo tin mới nhất ở trên [PDF].<br>4. Khi có tin mới hoặc tin hệ thống, dòng tương ứng cập nhật và nhảy lên đầu, không cần tải lại trang [SRS].<br>5. Bấm vào một dòng thì mở SCR-04; dòng đang mở được tô nổi. |
| Quy tắc hiển thị | Trích đoạn tin cuối chỉ hiện trên 1 dòng, phần dư thay bằng "…" [TK]. Nhóm chưa có tin hiện "Chưa có tin nhắn" và xếp theo thời điểm tạo [SRS]. Hội thoại mà người dùng không còn là thành viên thì biến mất khỏi danh sách [SRS]. |
| Luồng ngoại lệ | E1. Chưa có hội thoại nào → I-CH06.<br>E2. Tải lỗi → E-GEN-01 kèm nút "Thử lại". |
| Tiêu chí chấp nhận | **AC-FRS10-1:** Cho trước C nhắn cho A lúc 09:00, sau đó B nhắn cho A lúc 09:01. Khi A xem danh sách. Thì hội thoại với B nằm trên hội thoại với C, và trích đoạn cùng thời gian khớp với tin cuối.<br>**AC-FRS10-2:** Cho trước A đang ở SCR-03. Khi C gửi thêm một tin. Thì hội thoại với C nhảy lên đầu và badge tăng 1, không cần tải lại trang. |

#### FRS-11 (NH-01) – Tạo nhóm

| Thuộc tính | Nội dung |
|---|---|
| Màn hình | SCR-06 |
| Actor | Người dùng (sẽ là trưởng nhóm) |
| Luồng chính | 1. Bấm "Tạo nhóm" ở SCR-03.<br>2. Nhập tên nhóm [PDF].<br>3. Tìm và chọn thành viên bằng khung tìm kiếm của FRS-06. Người được chọn hiện thành thẻ tên, có nút "×" để bỏ chọn.<br>4. Bấm "Tạo nhóm". Trình duyệt kiểm tra có tên nhóm và đã chọn ít nhất 2 người khác [PDF + SRS; OQ-01].<br>5. Máy chủ kiểm tra lại, tạo nhóm, đặt người tạo làm trưởng nhóm [PDF] và thêm các thành viên.<br>6. Nhóm hiện ngay trong danh sách hội thoại của mọi thành viên; người tạo được chuyển vào SCR-04 của nhóm. |
| Quy tắc | Không chọn được chính mình (không có trong kết quả tìm). Không chọn trùng một người. Tên nhóm dài 1–100 ký tự, được trùng với nhóm khác [SRS]. Không giới hạn số thành viên tối đa trong MVP [TK; OQ-19]. Không tạo tin hệ thống khi lập nhóm [SRS]. |
| Luồng ngoại lệ | E1. Thiếu tên nhóm → E-NH01-01.<br>E2. Chọn ít hơn 2 người → E-NH01-02.<br>E3. Một người được chọn không còn tồn tại → E-GEN-03. |
| Tiêu chí chấp nhận | **AC-FRS11-1:** Khi A tạo nhóm "Phòng Kế hoạch" với B và C. Thì nhóm có 3 thành viên, A mang nhãn "Trưởng nhóm"; nhóm hiện trong danh sách của A, B và C.<br>**AC-FRS11-2:** Khi A chỉ chọn B rồi bấm "Tạo nhóm". Thì hiện E-NH01-02 và không có nhóm nào được tạo.<br>**AC-FRS11-3:** Khi bỏ trống tên nhóm. Thì hiện E-NH01-01. |

#### FRS-12 (NH-02) – Nhắn tin nhóm

| Thuộc tính | Nội dung |
|---|---|
| Màn hình | SCR-04 (hội thoại nhóm) |
| Actor | Thành viên nhóm |
| Luồng chính | Giống FRS-08 và FRS-09: realtime, tiếng Việt, nhiều dòng, 5.000 ký tự, 50 tin mỗi lần tải [PDF: "Tương tự chat 1-1"]. Khác biệt:<br>• Đầu màn hình hiện avatar nhóm, tên nhóm, số thành viên và nút "Thông tin nhóm" (→ SCR-07) [TK].<br>• Mỗi tin của người khác hiện tên hiển thị và avatar của người gửi bên cạnh [PDF]. |
| Kiểm tra phía máy chủ | Chỉ thành viên hiện tại mới gửi và nhận được tin; danh sách người nhận được tính tại thời điểm tin được lưu (FRS-16). |
| Tiêu chí chấp nhận | **AC-FRS12-1:** Cho trước nhóm gồm A, B và C, cả ba đang trực tuyến. Khi A gửi một tin. Thì B và C đều thấy tin trong dưới 2 giây (đo thật); cạnh tin có tên và avatar của A.<br>**AC-FRS12-2:** Cho trước D không thuộc nhóm. Khi D thử mở nhóm bằng đường dẫn trực tiếp. Thì hiện E-CH02-03 và D không nhận được tin nào của nhóm. |

#### FRS-13 (NH-03) – Quản lý thành viên nhóm

| Thuộc tính | Nội dung |
|---|---|
| Màn hình | SCR-07 |
| Actor | Trưởng nhóm; thành viên |
| Luồng – trưởng nhóm thêm thành viên [PDF] | 1. Bấm "Thêm thành viên", tìm người (FRS-06), rồi bấm vào tên người đó trong kết quả: người đó được thêm ngay, không cần bấm thêm nút nào. Mỗi dòng kết quả có chữ "Thêm" ở cuối để người dùng biết trước bấm là thêm. Người đã thuộc nhóm vẫn hiện trong kết quả, kèm ghi chú "Đã là thành viên", và không bấm được [TK; OQ-70].<br>2. Máy chủ kiểm tra người thao tác là trưởng nhóm và người được thêm chưa thuộc nhóm; thêm vào nhóm; tạo tin hệ thống (FRS-14).<br>3. Người mới thấy nhóm trong danh sách và đọc được toàn bộ lịch sử [SRS; OQ-12]. |
| Luồng – trưởng nhóm xóa thành viên [PDF] | 1. Bấm "Xóa" cạnh tên thành viên. Hộp xác nhận hiện "Xóa {tên} khỏi nhóm?" với hai nút "Xóa" và "Hủy" [TK].<br>2. Máy chủ kiểm tra quyền, xóa thành viên, tạo tin hệ thống, ngừng đẩy sự kiện của nhóm tới người bị xóa.<br>3. Máy chủ gửi riêng tới người bị xóa một thông báo "không còn là thành viên". Thông báo này **không** kèm nội dung tin nào của nhóm, **không** phải tin hệ thống và không lưu vào lịch sử [TK; `07-data-flow.md` OQ-41].<br>4. Nếu người bị xóa đang mở nhóm thì họ thấy I-NH03 và được đưa về SCR-03; nhóm biến khỏi danh sách của họ [SRS; TK]. |
| Luồng – trưởng nhóm đổi tên nhóm [PDF] | 1. Trưởng nhóm thấy sẵn ô "Tên nhóm" trong SCR-07. Sửa tên trong ô, bấm nút "Lưu" cạnh ô [TK; OQ-70].<br>2. Máy chủ kiểm tra quyền và độ dài (1–100 ký tự), lưu, tạo tin hệ thống; tên mới cập nhật realtime cho mọi thành viên. |
| Luồng – thành viên rời nhóm [PDF] | 1. Bấm "Rời nhóm". Hộp xác nhận hiện "Bạn chắc chắn muốn rời nhóm {tên nhóm}?" [TK].<br>2. Máy chủ xóa người này khỏi nhóm, tạo tin hệ thống, ngừng đẩy sự kiện của nhóm.<br>3. Người rời được đưa về SCR-03; nhóm biến khỏi danh sách của họ, kể cả ở các tab khác đang mở của cùng tài khoản (dùng thông báo riêng như luồng xóa thành viên, bước 3) [TK]. |
| Hiển thị theo vai trò | Trưởng nhóm thấy nút "Thêm thành viên", "Xóa" (cạnh mỗi thành viên khác) và ô "Tên nhóm" kèm nút "Lưu"; **không** thấy nút "Rời nhóm" [SRS; OQ-02]. Thành viên thường chỉ thấy tên nhóm dạng chữ (không sửa được), danh sách thành viên và nút "Rời nhóm". Trưởng nhóm có nhãn "Trưởng nhóm" cạnh tên. |
| Luồng ngoại lệ | E1. Không phải trưởng nhóm mà thao tác thêm, xóa hoặc đổi tên (khi gọi thẳng máy chủ) → E-NH03-01.<br>E2. Người được thêm đã là thành viên → E-NH03-02.<br>E3. Trưởng nhóm gọi thao tác rời nhóm → E-NH03-03.<br>E4. Tên nhóm không hợp lệ → E-NH01-01. |
| Quy tắc | Sau khi đã tạo, nhóm có thể chỉ còn trưởng nhóm [SRS]. Trưởng nhóm không tự xóa được chính mình. MVP không có chức năng chuyển quyền trưởng nhóm. Các quy tắc này **chỉ áp dụng cho nhóm thường** và giữ nguyên khi có phần mở rộng AD; nhóm ẩn danh có chuyển quyền và giải tán riêng (FRS-AD-06). |
| Tiêu chí chấp nhận | **AC-FRS13-1:** Cho trước nhóm gồm A (trưởng nhóm), B và C. Khi A thêm D. Thì D thấy nhóm và đọc được lịch sử; cả nhóm thấy tin hệ thống "A đã thêm D vào nhóm".<br>**AC-FRS13-2:** Khi A xóa D. Thì D không còn thấy nhóm; nếu D mở bằng đường dẫn cũ thì hiện E-CH02-03.<br>**AC-FRS13-3:** Khi B gọi thẳng máy chủ để xóa C. Thì máy chủ từ chối với E-NH03-01 và danh sách thành viên không đổi. Trên giao diện, B không thấy nút "Xóa".<br>**AC-FRS13-4:** Khi B bấm "Rời nhóm" và xác nhận. Thì B về SCR-03, nhóm biến khỏi danh sách của B, các thành viên còn lại thấy "B đã rời nhóm". |

#### FRS-14 (NH-04) – Tin hệ thống trong nhóm

| Thuộc tính | Nội dung |
|---|---|
| Màn hình | SCR-04 (hội thoại nhóm) |
| Actor | Hệ thống (máy chủ tự tạo) |
| Luồng chính | Mỗi sự kiện của FRS-13 sinh **đúng 1** tin hệ thống [PDF]. Tin được lưu vào lịch sử và đẩy realtime tới các thành viên hiện tại. Nội dung [TK]:<br>• Thêm: "{A} đã thêm {D} vào nhóm"<br>• Xóa: "{A} đã xóa {D} khỏi nhóm"<br>• Rời: "{B} đã rời nhóm"<br>• Đổi tên: "{A} đã đổi tên nhóm thành “{tên mới}”" |
| Hiển thị | Dòng chữ nhỏ, màu xám, căn giữa khung tin, không có avatar, kèm giờ (UI-10) [TK]. Trong danh sách hội thoại, trích đoạn tin cuối có thể là tin hệ thống. |
| Quy tắc | Chỉ máy chủ được tạo tin hệ thống; người dùng không tự gửi được. Tin hệ thống không tính vào số chưa đọc [SRS; OQ-15]. Tên trong tin hệ thống là tên hiển thị tại thời điểm xảy ra sự kiện [TK]. |
| Tiêu chí chấp nhận | **AC-FRS14-1:** Cho trước nhóm gồm A (trưởng nhóm), B và C. Khi lần lượt: A thêm D, A xóa D, B rời nhóm, A đổi tên nhóm thành "Nhóm Dự án". Thì xuất hiện đúng 4 tin hệ thống, đúng thứ tự, đúng tên người và tên nhóm.<br>**AC-FRS14-2:** Khi A đăng xuất rồi đăng nhập lại. Thì 4 tin hệ thống vẫn còn trong lịch sử.<br>**AC-FRS14-3:** Cho trước C đang ở hội thoại khác. Khi có 4 tin hệ thống trên. Thì badge của nhóm ở máy C không tăng vì các tin này. |

#### FRS-15 (TB-01) – Badge số tin chưa đọc

| Thuộc tính | Nội dung |
|---|---|
| Màn hình | SCR-03 (từng dòng hội thoại và biểu tượng ứng dụng ở thanh đầu trang); tiêu đề tab trình duyệt |
| Actor | Người dùng |
| Luồng chính | 1. Có tin mới từ người khác trong một hội thoại mà người dùng **không đang xem** → máy chủ tính lại số chưa đọc của người dùng với hội thoại đó và đẩy số mới qua kênh realtime.<br>2. Trình duyệt cập nhật badge của hội thoại và tổng số [PDF].<br>3. Tổng số hiện ở hai nơi: badge trên biểu tượng ứng dụng ở thanh đầu trang, và tiêu đề tab dạng "(3) Chat nội bộ" [TK; OQ-18].<br>4. Người dùng mở hội thoại → trình duyệt báo máy chủ "đã đọc tới tin mới nhất" → máy chủ ghi mốc đã đọc mới → số chưa đọc của hội thoại về 0 và tổng giảm tương ứng [PDF]. |
| Cách tính | Máy chủ **không** lưu số chưa đọc thành một con số riêng. Máy chủ lưu "mốc đã đọc" của từng người trong từng hội thoại, rồi đếm các tin văn bản do người khác gửi nằm sau mốc đó [TK; `06-erd.md` mục 3.6]. Mốc chỉ tăng, không bao giờ lùi về mốc cũ hơn [UC U-03]. |
| Quy tắc "đã xem" | Một hội thoại được coi là "đang xem" khi đang mở trong SCR-04 **và** tab trình duyệt đang được chọn. Tin đến khi người dùng đang xem được tính là đã đọc ngay. Nếu người dùng chuyển sang tab khác, tin đến sau đó được tính là chưa đọc cho đến khi họ quay lại [SRS TK; OQ-07]. |
| Quy tắc đếm | Không tính tin của chính mình và tin hệ thống [SRS]. Badge bằng 0 thì ẩn; trên 99 thì hiện "99+" [SRS]. Mốc đã đọc lưu ở máy chủ, nên mở trên trình duyệt khác vẫn đúng; đọc ở một tab thì các tab khác của cùng tài khoản cũng cập nhật theo [TK]. Người vừa được thêm vào nhóm bắt đầu với mốc bằng tin cuối của nhóm, nên tin cũ không tính là chưa đọc [SRS TB-01 R7; OQ-68]. |
| Tiêu chí chấp nhận | **AC-FRS15-1:** Cho trước B đang mở hội thoại với C. Khi A gửi 3 tin cho B. Thì hội thoại với A hiện badge 3, tổng tăng 3 và tiêu đề tab hiện "(3) Chat nội bộ", không cần tải lại trang.<br>**AC-FRS15-2:** Khi B mở hội thoại với A. Thì badge của hội thoại đó biến mất, tổng giảm 3 và tiêu đề tab hiện "Chat nội bộ".<br>**AC-FRS15-3:** Cho trước B còn 2 tin chưa đọc. Khi B đăng xuất rồi đăng nhập lại. Thì vẫn thấy badge 2.<br>**AC-FRS15-4:** Cho trước nhóm đã có 10 tin. Khi trưởng nhóm thêm D vào nhóm. Thì D thấy nhóm trong danh sách với badge 0 (không hiện badge), và vẫn đọc được 10 tin cũ. |

#### FRS-16 (NFR-04, NFR-03; SRS GR-01 đến GR-03) – Kiểm soát quyền phía máy chủ

Chi tiết ở mục 3.5. Tiêu chí chấp nhận:

- **AC-FRS16-1 (AT-06):** Cho trước A và B có hội thoại 1-1; E là tài khoản thứ ba. Khi E đăng nhập và thử mọi cách để đọc hội thoại đó: mở đường dẫn trực tiếp, gọi thẳng máy chủ bằng mã hội thoại, đăng ký nhận realtime. Thì 100% bị từ chối với E-CH02-03, và E không nhận được nội dung nào.
- **AC-FRS16-2:** Cho trước một phiên đã đăng xuất. Khi dùng phiên đó gọi bất kỳ chức năng nào, hoặc mở kết nối realtime. Thì bị từ chối.

#### FRS-17 (NFR-13 – khuyến khích, ưu tiên Should) – Mất kết nối và gửi lại tin

| Thuộc tính | Nội dung |
|---|---|
| Luồng chính | 1. Kết nối realtime bị mất: hiện dải thông báo I-GEN-01 ở đầu SCR-03 và SCR-04.<br>2. Trình duyệt tự kết nối lại; khoảng cách giữa các lần thử tăng dần, tối đa 30 giây [TK].<br>3. Kết nối lại được: dải thông báo biến mất; trình duyệt tải bù tin mới và số chưa đọc của khoảng thời gian bị mất kết nối, không cần người dùng tải lại trang [TK].<br>4. Tin gửi trong lúc mất kết nối hiện nhãn "Gửi lỗi" kèm nút "Gửi lại". Bấm "Gửi lại" thì gửi lại đúng nội dung đó, kèm **đúng mã chống trùng** của lần gửi đầu (FRS-08 bước 6). Nếu máy chủ đã lưu tin ở lần trước thì nhận ra qua mã này và không lưu lần hai [PDF "cho phép gửi lại"; TK về chống trùng]. |
| Tiêu chí chấp nhận | **AC-FRS17-1:** Khi tắt mạng của B 10 giây rồi bật lại. Thì I-GEN-01 hiện rồi tự biến mất, và B thấy các tin A đã gửi trong lúc đó mà không cần tải lại trang.<br>**AC-FRS17-2:** Cho trước A đang mất mạng. Khi A gửi một tin, bật mạng lại rồi bấm "Gửi lại". Thì B nhận được đúng 1 tin. |

### 3.4 Bảng chi tiết từng màn hình

#### SCR-01 – Đăng ký

| Thành phần | Loại | Kiểm tra dữ liệu | Hành động | Phản hồi khi đúng | Lỗi hiển thị |
|---|---|---|---|---|---|
| Tên đăng nhập | Ô chữ | Bắt buộc; 3–30 ký tự; chỉ gồm a–z, 0–9, ".", "_"; chữ hoa tự chuyển thành chữ thường khi gõ [SRS; TK]; là duy nhất (máy chủ kiểm tra khi bấm "Đăng ký") | – | – | E-GEN-02; E-TK01-02; E-TK01-01 (dưới ô) |
| Mật khẩu | Ô mật khẩu | Bắt buộc; ≥ 8 ký tự; có chữ và số [PDF] | Nút hiện/ẩn | – | E-GEN-02; E-TK02-01 (dưới ô) |
| Tên hiển thị | Ô chữ | Bắt buộc; 1–50 ký tự sau khi bỏ khoảng trắng hai đầu; có dấu [SRS] | – | – | E-TK01-03 (dưới ô) |
| Nút "Đăng ký" | Nút | Kiểm tra lại cả 3 ô | Gửi lên máy chủ | I-TK01, chuyển sang SCR-02 với tên đăng nhập điền sẵn | E-GEN-01 (dải thông báo) |
| Liên kết "Đã có tài khoản? Đăng nhập" | Liên kết | – | Chuyển sang SCR-02 | – | – |

#### SCR-02 – Đăng nhập

| Thành phần | Loại | Kiểm tra dữ liệu | Hành động | Phản hồi khi đúng | Lỗi hiển thị |
|---|---|---|---|---|---|
| Tên đăng nhập | Ô chữ | Bắt buộc; không phân biệt hoa thường | – | – | E-TK03-03 (dải thông báo) |
| Mật khẩu | Ô mật khẩu | Bắt buộc. Không kiểm tra định dạng ở bước đăng nhập [TK]. | Nút hiện/ẩn | – | E-TK03-03 (dải thông báo) |
| Nút "Đăng nhập" | Nút | – | Gửi lên máy chủ | Chuyển sang SCR-03; mở kết nối realtime | E-TK03-01 (dải thông báo, xóa ô mật khẩu); E-GEN-01 |
| Liên kết "Chưa có tài khoản? Đăng ký" | Liên kết | – | Chuyển sang SCR-01 | – | – |

#### SCR-03 – Màn hình chính

| Thành phần | Loại | Kiểm tra dữ liệu | Hành động | Phản hồi khi đúng | Lỗi hiển thị |
|---|---|---|---|---|---|
| Biểu tượng ứng dụng kèm badge tổng | Hiển thị | – | – | Tổng số chưa đọc; ẩn khi bằng 0; "99+" khi trên 99 (FRS-15) | – |
| Avatar và menu tài khoản | Menu | – | "Hồ sơ" → SCR-08; "Đổi mật khẩu" → SCR-09; "Đăng xuất" → FRS-03 | – | – |
| Ô "Tìm đồng nghiệp…" | Ô chữ | Từ khóa ≥ 2 ký tự | Tìm khi ngừng gõ (FRS-06) | SCR-05 | I-TK06-2; I-TK06 |
| Nút "Tạo nhóm" | Nút | – | Mở SCR-06 | – | – |
| Danh sách hội thoại | Danh sách | – | Bấm một dòng → SCR-04 | Mỗi dòng: avatar, tên, trích tin cuối, thời gian, badge (FRS-10) | I-CH06 (khi trống); E-GEN-01 kèm "Thử lại" |
| Dải trạng thái kết nối | Hiển thị | – | – | Ẩn khi đang kết nối bình thường | I-GEN-01 (FRS-17) |

#### SCR-04 – Hội thoại

| Thành phần | Loại | Kiểm tra dữ liệu | Hành động | Phản hồi khi đúng | Lỗi hiển thị |
|---|---|---|---|---|---|
| Đầu màn hình | Hiển thị | – | "←" quay lại danh sách (trên điện thoại); "Thông tin nhóm" → SCR-07 (chỉ với nhóm) | Hội thoại 1-1: avatar và tên người kia. Nhóm: avatar nhóm, tên nhóm, số thành viên. **Không** có trạng thái online (CH-05 là NOT MVP). | – |
| Khung tin nhắn | Danh sách cuộn | – | Cuộn lên đầu → tải thêm 50 tin (FRS-09) | Tin của mình bên phải, của người khác bên trái; trong nhóm có tên và avatar người gửi; tin hệ thống căn giữa, màu xám | E-CH03-01 kèm "Thử lại"; I-CH03 |
| Ô soạn tin | Ô chữ nhiều dòng | Không rỗng; ≤ 5.000 ký tự [PDF]; bộ đếm hiện từ 4.500 ký tự [TK] | Shift+Enter: xuống dòng (máy tính) [TK] | – | E-CH02-01 (dưới ô) |
| Nút "Gửi" (và phím Enter trên máy tính) | Nút | Khóa khi nội dung rỗng hoặc quá 5.000 ký tự | Gửi tin (FRS-08) | Tin hiện ở cuối khung; ô soạn được xóa trắng | Nhãn "Gửi lỗi" kèm "Gửi lại" (FRS-17); E-CH02-03 |

#### SCR-05 – Kết quả tìm người dùng

| Thành phần | Loại | Kiểm tra dữ liệu | Hành động | Phản hồi khi đúng | Lỗi hiển thị |
|---|---|---|---|---|---|
| Danh sách kết quả (tối đa 20) | Danh sách | – | Bấm một người → FRS-07, mở SCR-04. Khi dùng trong SCR-06 hoặc SCR-07: bấm để chọn người đó. | Mỗi dòng: avatar, tên hiển thị, tên đăng nhập | I-TK06 (không có kết quả); E-GEN-01 |

#### SCR-06 – Tạo nhóm (hộp thoại)

| Thành phần | Loại | Kiểm tra dữ liệu | Hành động | Phản hồi khi đúng | Lỗi hiển thị |
|---|---|---|---|---|---|
| Tên nhóm | Ô chữ | Bắt buộc; 1–100 ký tự sau khi bỏ khoảng trắng hai đầu [SRS] | – | – | E-NH01-01 (dưới ô) |
| Tìm thành viên | Ô chữ + SCR-05 | Từ khóa ≥ 2 ký tự; người đã chọn không hiện lại trong kết quả | Bấm để chọn | Người được chọn hiện thành thẻ tên kèm "×" | I-TK06; I-TK06-2 |
| Thẻ tên đã chọn | Danh sách thẻ | Tối thiểu 2 người, không tính người tạo [PDF + SRS] | "×" để bỏ chọn | Hiện "Đã chọn: N người" | E-NH01-02 |
| Nút "Tạo nhóm" | Nút | Kiểm tra lại tên và số người | Gửi lên máy chủ | Đóng hộp thoại, mở SCR-04 của nhóm mới | E-NH01-01; E-NH01-02; E-GEN-03; E-GEN-01 |
| Nút "Hủy" | Nút | – | Đóng hộp thoại, không lưu | – | – |

#### SCR-07 – Thông tin nhóm và quản lý thành viên

| Thành phần | Loại | Kiểm tra dữ liệu | Hành động | Phản hồi khi đúng | Lỗi hiển thị |
|---|---|---|---|---|---|
| Tên nhóm | Thành viên thường: chữ; trưởng nhóm: ô "Tên nhóm" kèm nút "Lưu" | 1–100 ký tự | Trưởng nhóm: sửa trong ô → "Lưu" | Tên mới cập nhật cho mọi người; có tin hệ thống | E-NH01-01; E-NH03-01 |
| Danh sách thành viên | Danh sách | – | Trưởng nhóm: nút "Xóa" cạnh mỗi thành viên khác, có hộp xác nhận | Thành viên bị xóa biến khỏi danh sách; có tin hệ thống | E-NH03-01 |
| Nút "Thêm thành viên" (chỉ trưởng nhóm thấy) | Nút + SCR-05 | Người được chọn chưa thuộc nhóm; người đã thuộc nhóm hiện "Đã là thành viên", không bấm được | Bấm vào tên trong kết quả (dòng có chữ "Thêm") → thêm ngay | Người mới hiện trong danh sách; có tin hệ thống | E-NH03-02; E-NH03-01 |
| Nút "Rời nhóm" (chỉ thành viên thường thấy) | Nút | – | Hộp xác nhận → rời nhóm | Về SCR-03; nhóm biến khỏi danh sách | E-NH03-03 (khi trưởng nhóm gọi thẳng máy chủ) |

#### SCR-08 – Hồ sơ cá nhân

| Thành phần | Loại | Kiểm tra dữ liệu | Hành động | Phản hồi khi đúng | Lỗi hiển thị |
|---|---|---|---|---|---|
| Avatar | Hiển thị | – | – | Chữ cái đầu của tên hiển thị (UI-11) | – |
| Tên đăng nhập | Hiển thị (không sửa được) | – | – | – | – |
| Tên hiển thị | Ô chữ | Bắt buộc; 1–50 ký tự [SRS] | – | – | E-TK01-03 (dưới ô) |
| Nút "Lưu" | Nút | Kiểm tra lại | Gửi lên máy chủ | I-TK05; avatar cập nhật | E-GEN-01 |

#### SCR-09 – Đổi mật khẩu

| Thành phần | Loại | Kiểm tra dữ liệu | Hành động | Phản hồi khi đúng | Lỗi hiển thị |
|---|---|---|---|---|---|
| Mật khẩu cũ | Ô mật khẩu | Bắt buộc | Nút hiện/ẩn | – | E-GEN-02; E-TK04-01 (dưới ô) |
| Mật khẩu mới | Ô mật khẩu | Bắt buộc; ≥ 8 ký tự; có chữ và số [PDF] | Nút hiện/ẩn | – | E-GEN-02; E-TK02-01 (dưới ô) |
| Nút "Lưu" | Nút | Kiểm tra lại | Gửi lên máy chủ | I-TK04; xóa trắng hai ô; vẫn giữ trạng thái đăng nhập | E-GEN-01 |

### 3.5 Chính sách quyền truy cập kiểm tra phía máy chủ

**Nguyên tắc chung:**

- Mọi kiểm tra quyền đều do **máy chủ** thực hiện. Việc ẩn nút trên giao diện chỉ để thuận tiện cho người dùng, không có giá trị bảo mật.
- Danh tính người thao tác luôn lấy từ phiên đăng nhập, không bao giờ lấy từ dữ liệu trình duyệt gửi lên.

Nguồn: [PDF mục 4: "API kiểm soát quyền — người ngoài hội thoại không đọc được tin nhắn"; SRS GR-01 đến GR-03].

| Mã | Thao tác | Ai được phép | Máy chủ kiểm tra | Khi bị từ chối |
|---|---|---|---|---|
| AP-01 | Đăng ký, đăng nhập | Bất kỳ ai | Dữ liệu hợp lệ; với đăng nhập là thông tin đúng | E-TK01-xx, E-TK02-01, E-TK03-01 |
| AP-02 | Mọi thao tác còn lại và kết nối realtime | Người có phiên còn hiệu lực | Phiên tồn tại, chưa hết hạn, chưa bị đăng xuất | Từ chối "chưa đăng nhập" → giao diện hiện E-TK03-02 và về SCR-02 |
| AP-03 | Xem, sửa hồ sơ; đổi mật khẩu | Chính chủ tài khoản | Chỉ thao tác trên tài khoản gắn với phiên; đổi mật khẩu cần mật khẩu cũ đúng | E-TK04-01 |
| AP-04 | Tìm người dùng | Người dùng đã đăng nhập | Chỉ trả về tên đăng nhập và tên hiển thị; không trả mật khẩu băm, phiên hay dữ liệu nội bộ | – |
| AP-05 | Tạo hoặc mở hội thoại 1-1 | Người dùng đã đăng nhập | Người kia tồn tại và không phải chính mình; mỗi cặp chỉ có một hội thoại | E-CH01-01; E-CH02-03 |
| AP-06 | Đọc lịch sử, gửi tin, đánh dấu đã đọc, xem thông tin hoặc danh sách thành viên | **Chỉ thành viên hiện tại** của hội thoại | Người dùng gắn với phiên có trong danh sách thành viên tại thời điểm yêu cầu | E-CH02-03, cùng một câu cho cả trường hợp "không tồn tại" và "không có quyền", để không lộ hội thoại có tồn tại hay không [SRS GR-03] |
| AP-07 | Nhận sự kiện realtime (tin mới, tin hệ thống, số chưa đọc, đổi tên nhóm) | Chỉ thành viên hiện tại | Danh sách người nhận được tính ở máy chủ **tại thời điểm phát sự kiện**; không gửi cho người ngoài, kể cả khi họ cố đăng ký nhận | Không gửi gì |
| AP-08 | Thêm, xóa thành viên; đổi tên nhóm | **Chỉ trưởng nhóm** của nhóm đó | Người thao tác là trưởng nhóm; người được thêm chưa thuộc nhóm; người bị xóa không phải trưởng nhóm | E-NH03-01; E-NH03-02 |
| AP-09 | Rời nhóm | Thành viên không phải trưởng nhóm | Người thao tác là thành viên và không phải trưởng nhóm | E-NH03-03 |
| AP-10 | Tạo tin hệ thống | Chỉ máy chủ | Không có thao tác nào cho phép người dùng gửi tin hệ thống | Từ chối |
| AP-11 | Dữ liệu trong tin nhắn | – | Người gửi lấy từ phiên; thời điểm do máy chủ ghi; độ dài ≤ 5.000 ký tự được kiểm tra lại ở máy chủ | E-CH02-01 |
| AP-12 | Đăng xuất hoặc phiên hết hạn | – | Hủy phiên ở máy chủ; đóng mọi kết nối realtime của phiên đó | – |
| AP-13 | Bị xóa khỏi nhóm hoặc rời nhóm | – | Ngay lập tức mất quyền theo AP-06 và AP-07, kể cả với tin cũ [SRS; OQ-12] | E-CH02-03 |

### 3.6 Danh mục thông báo

Câu chữ dưới đây là bản đề xuất cuối cùng [TK]. `10-ui-ux.md` và `11-test-cases.md` dùng nguyên văn các câu này.

| Mã | Loại | Nội dung hiển thị | Vị trí | Dùng ở |
|---|---|---|---|---|
| E-GEN-01 | Lỗi | Không kết nối được máy chủ. Vui lòng kiểm tra mạng và thử lại. | Dải thông báo | Mọi màn hình |
| E-GEN-02 | Lỗi | Vui lòng nhập {tên ô}. | Dưới ô | SCR-01, SCR-09 |
| E-GEN-03 | Lỗi | Không tìm thấy người dùng đã chọn. Vui lòng chọn lại. | Dải thông báo | SCR-06, SCR-07 |
| E-TK01-01 | Lỗi | Tên đăng nhập đã tồn tại, vui lòng chọn tên khác. | Dưới ô | SCR-01 |
| E-TK01-02 | Lỗi | Tên đăng nhập phải dài 3–30 ký tự, chỉ gồm chữ thường không dấu, số, dấu chấm hoặc gạch dưới. | Dưới ô | SCR-01 |
| E-TK01-03 | Lỗi | Vui lòng nhập tên hiển thị (tối đa 50 ký tự). | Dưới ô | SCR-01, SCR-08 |
| E-TK02-01 | Lỗi | Mật khẩu phải có ít nhất 8 ký tự, gồm cả chữ và số. | Dưới ô | SCR-01, SCR-09 |
| E-TK03-01 | Lỗi | Tên đăng nhập hoặc mật khẩu không đúng. | Dải thông báo | SCR-02 |
| E-TK03-02 | Lỗi | Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại. | Dải thông báo trên SCR-02 | Mọi màn hình (UI-07) |
| E-TK03-03 | Lỗi | Vui lòng nhập tên đăng nhập và mật khẩu. | Dải thông báo | SCR-02 |
| E-TK04-01 | Lỗi | Mật khẩu cũ không đúng. | Dưới ô | SCR-09 |
| E-CH01-01 | Lỗi | Không thể tạo hội thoại với chính mình. | Dải thông báo | Máy chủ (giao diện không cho chọn chính mình) |
| E-CH02-01 | Lỗi | Tin nhắn vượt quá 5.000 ký tự. | Dưới ô soạn | SCR-04 |
| E-CH02-03 | Lỗi | Không tìm thấy hội thoại hoặc bạn không có quyền truy cập. | Dải thông báo, rồi về SCR-03 | SCR-04, SCR-07 |
| E-CH03-01 | Lỗi | Không tải được tin nhắn. Vui lòng thử lại. | Trong khung tin, kèm "Thử lại" | SCR-04 |
| E-NH01-01 | Lỗi | Vui lòng nhập tên nhóm (tối đa 100 ký tự). | Dưới ô | SCR-06, SCR-07 |
| E-NH01-02 | Lỗi | Vui lòng chọn ít nhất 2 thành viên. | Dưới khu vực thẻ tên | SCR-06 |
| E-NH03-01 | Lỗi | Bạn không có quyền thực hiện thao tác này. | Dải thông báo | SCR-07 |
| E-NH03-02 | Lỗi | Người này đã là thành viên của nhóm. | Dải thông báo | SCR-07 |
| E-NH03-03 | Lỗi | Trưởng nhóm không thể rời nhóm. | Dải thông báo | Máy chủ (giao diện không hiện nút) |
| I-TK01 | Thông tin | Đăng ký thành công. Vui lòng đăng nhập. | Hộp thông báo nhỏ | SCR-02 |
| I-TK04 | Thông tin | Đổi mật khẩu thành công. | Hộp thông báo nhỏ | SCR-09 |
| I-TK05 | Thông tin | Đã cập nhật tên hiển thị. | Hộp thông báo nhỏ | SCR-08 |
| I-TK06 | Thông tin | Không tìm thấy người dùng phù hợp. | Trong SCR-05 | SCR-05 |
| I-TK06-2 | Thông tin | Nhập ít nhất 2 ký tự để tìm. | Trong SCR-05 | SCR-05 |
| I-CH03 | Thông tin | Đã hiển thị toàn bộ tin nhắn. | Đầu khung tin | SCR-04 |
| I-CH06 | Thông tin | Chưa có cuộc trò chuyện nào. Hãy tìm đồng nghiệp để bắt đầu. | Giữa danh sách | SCR-03 |
| I-NH03 | Thông tin | Bạn không còn là thành viên của nhóm này. | Dải thông báo | SCR-04 |
| I-GEN-01 | Thông tin | Mất kết nối. Đang thử kết nối lại… | Dải thông báo đầu trang | SCR-03, SCR-04 |
| E-AD02-01 | Lỗi | Người này đã là thành viên của nhóm. | Dải thông báo | SCR-15 (chỉ trưởng nhóm gặp – R-AD-06a) |
| E-AD02-02 | Lỗi | Người này đang có lời mời chờ xử lý. | Dải thông báo | SCR-15 (chỉ trưởng nhóm gặp – R-AD-06a) |
| E-AD02-03 | Lỗi | Nhóm đã đủ 50 thành viên (tính cả lời mời đang chờ). | Dải thông báo | SCR-12, SCR-15, SCR-16 |
| E-AD04-01 | Lỗi | Bạn gửi quá nhanh. Mỗi người chỉ gửi được tối đa 10 tin mỗi phút trong một nhóm. | Dưới ô soạn | SCR-13 |
| E-AD04-02 | Lỗi | Tin nhắn vượt quá 2.000 ký tự. | Dưới ô soạn | SCR-13 |
| E-AD05-01 | Lỗi | Chỉ trưởng nhóm mới thực hiện được thao tác này. | Dải thông báo | Máy chủ (giao diện không hiện nút) |
| E-AD06-01 | Lỗi | Trưởng nhóm cần chuyển quyền hoặc giải tán nhóm trước khi rời nhóm. | Dải thông báo | Máy chủ (giao diện mở SCR-17 thay vì gọi thao tác rời nhóm) |
| E-AD06-02 | Lỗi | Biệt danh đã chọn không còn là thành viên của nhóm. Vui lòng chọn lại. | Dải thông báo trong hộp thoại | SCR-14, SCR-17 |
| I-AD01-01 | Thông tin | Chưa có nhóm ẩn danh nào. | Trong mục "Nhóm ẩn danh" | SCR-10 |
| I-AD02-01 | Thông tin | Đã gửi lời mời. | Hộp thông báo nhỏ | SCR-15 |
| I-AD02-02 | Thông tin | Đã gửi đề xuất tới trưởng nhóm. | Hộp thông báo nhỏ | SCR-15 |
| I-AD02-03 | Thông tin | Bạn được mời vào nhóm ẩn danh | Dưới tên nhóm, trong dòng lời mời | SCR-12 |
| I-AD02-04 | Thông tin | Không có lời mời nào. | Giữa danh sách | SCR-12 |
| I-AD02-05 | Thông tin | Không có yêu cầu nào đang chờ. | Giữa danh sách | SCR-16 |
| I-AD03-01 | Thông tin | Bạn đã tham gia nhóm «{tên nhóm}» với biệt danh {biệt danh}. Mọi người trong nhóm chỉ thấy bạn là {biệt danh}. | Hộp thông báo, có nút "Vào nhóm" | SCR-11, SCR-12 |
| I-AD03-02 | Thông tin | Bạn là {biệt danh} | Đầu màn hình nhóm | SCR-13 |
| I-AD03-03 | Thông tin | Bạn đang ẩn danh dưới tên một loại quả. Tin nhắn tự xóa sau {thời gian tự xóa}. Trưởng nhóm biết ai được mời vào nhóm, nhưng không ai biết tin nào do ai gửi. Nhóm dùng để giải trí – hãy giữ lời lẽ lịch sự. | Dải cố định dưới đầu màn hình | SCR-13 |
| I-AD04-01 | Thông tin | còn {n} phút | Cạnh giờ gửi của tin | SCR-13 |
| I-AD04-02 | Thông tin | còn dưới 1 phút | Cạnh giờ gửi của tin | SCR-13 |
| I-AD04-03 | Thông tin | Chưa có tin nhắn nào. Tin nhắn trong nhóm tự xóa sau {thời gian tự xóa}. | Giữa khung tin | SCR-13 |
| I-AD06-01 | Thông tin | Bạn đã trở thành trưởng nhóm. | Hộp thông báo nhỏ | SCR-10, SCR-13 |
| I-AD06-02 | Thông tin | Nhóm ẩn danh «{tên nhóm}» đã bị giải tán. | Dải thông báo, rồi về SCR-03 | SCR-10, SCR-13 |

Đã bỏ mã **E-CH02-02** của SRS: trường hợp gửi lỗi giờ hiển thị bằng nhãn "Gửi lỗi" kèm nút "Gửi lại" ngay trên tin (FRS-17), thay vì một câu thông báo.

Ghi chú cho các mã AD:

- "{biệt danh}" theo quy ước ở mục 3.8. "{thời gian tự xóa}" là thời hạn tin đang áp dụng, mặc định "15 phút" (R-AD-17). Khi demo với 60 giây thì hiện "1 phút".
- Nhóm ẩn danh dùng lại các mã chung: E-NH01-01 (tên nhóm), E-GEN-03 (người được chọn không tồn tại), E-CH02-03 (không phải thành viên, hoặc lời mời, tin, biệt danh không thuộc nhóm – GR-AD-01), I-NH03 (bị xóa khỏi nhóm), E-CH03-01, E-GEN-01, I-GEN-01.

**Câu tin hệ thống của nhóm ẩn danh** (lưu thành tin, cũng tự xóa – R-AD-27):

| Mã | Nội dung | Khi nào |
|---|---|---|
| S-AD-01 | {biệt danh} đã tham gia nhóm | Người được mời bấm "Đồng ý" |
| S-AD-02 | {biệt danh} đã rời nhóm | Thành viên rời nhóm; trưởng nhóm cũ rời sau khi chuyển quyền |
| S-AD-03 | {biệt danh} đã bị xóa khỏi nhóm | Trưởng nhóm xóa thành viên |
| S-AD-04 | Trưởng nhóm đã được chuyển giao | Chuyển quyền (có hoặc không rời nhóm) |
| S-AD-05 | Trưởng nhóm đã xóa lịch sử trò chuyện | Sau khi xóa toàn bộ hội thoại |

**Hộp xác nhận của nhóm ẩn danh:**

| Mã | Câu hỏi | Nút |
|---|---|---|
| C-AD-01 | Xóa tin này? Mọi thành viên sẽ không còn thấy tin. | "Xóa" / "Hủy" |
| C-AD-02 | Xóa toàn bộ hội thoại? Mọi tin trong nhóm sẽ bị xóa và không thể khôi phục. | "Xóa toàn bộ" / "Hủy" |
| C-AD-03 | Xóa {biệt danh} khỏi nhóm? | "Xóa" / "Hủy" |
| C-AD-04 | Bạn chắc chắn muốn rời nhóm «{tên nhóm}»? | "Rời nhóm" / "Hủy" |
| C-AD-05 | Bạn là trưởng nhóm. Trước khi rời nhóm, hãy chuyển quyền cho một thành viên khác hoặc giải tán nhóm. | Theo SCR-17 |
| C-AD-06 | Chuyển quyền trưởng nhóm cho {biệt danh}? Bạn sẽ trở thành thành viên thường và giữ nguyên biệt danh. | "Chuyển quyền" / "Hủy" |
| C-AD-07 | Giải tán nhóm «{tên nhóm}»? Mọi tin, thành viên và lời mời sẽ bị xóa. Không thể khôi phục. | "Giải tán nhóm" / "Hủy" |

### 3.7 Tính năng mở rộng – NOT MVP

Không có chức năng FRS nào cho các mã dưới đây. Giao diện MVP **không** hiển thị các tính năng này [PDF mục 6].

| Mã | Ảnh hưởng tới FRS hiện tại |
|---|---|
| CH-04 – Trạng thái tin (đang gửi → đã gửi → đã nhận → đã xem) | Không hiện. Nhãn "Gửi lỗi" của FRS-17 không phải là CH-04. |
| CH-05 – Trạng thái online | Đầu SCR-04 không có chấm xanh và không có "hoạt động lúc…" |
| NH-05, TB-03, QT-01, QT-02 | Không có số người đã xem, không có thông báo của trình duyệt, không có màn hình quản trị |
| TN-01 đến TN-07 | Ô soạn tin chỉ nhập chữ: không có emoji picker, không đính kèm file hay ảnh, không trả lời trích dẫn, không có "đang nhập…" |
| TK-07 đến TK-11, TN-10 đến TN-14 | Không có email, quên mật khẩu, sửa tin, thu hồi tin hay gỡ tin trong hội thoại 1-1 và nhóm thường. **Ngoại lệ:** TN-12 "trưởng nhóm gỡ tin" có trong nhóm ẩn danh (FRS-AD-05, R-AD-24) |

### 3.8 Phần mở rộng AD – Nhóm chat ẩn danh (Could) [QĐ-AD]

Đặc tả này áp dụng các quy tắc R-AD-xx ở SRS mục 3.9.2. Mỗi chức năng ghi mã gốc, ví dụ "FRS-AD-01 (AD-01)". Tiêu chí chấp nhận mang mã AC-FRSAD0x-n, mỗi tiêu chí ghi quy tắc R-AD mà nó kiểm chứng.

**Quy ước hiển thị biệt danh:** "{biệt danh}" nghĩa là emoji, một dấu cách, rồi tên quả, ví dụ "🍉 Dưa hấu". Quả không có emoji thì chỉ hiện tên ("Sầu riêng"), kèm ảnh đại diện là chữ cái đầu trên nền màu cố định theo mã quả (R-AD-11).

**Không đổi quy tắc nhóm thường:** FRS-11 đến FRS-14 (NH-01 đến NH-04) giữ nguyên, kể cả quy tắc "trưởng nhóm không rời nhóm, không chuyển quyền" của FRS-13. Nhóm ẩn danh không xuất hiện trong danh sách hội thoại (FRS-10) và không tính vào số chưa đọc (FRS-15).

#### FRS-AD-01 (AD-01) – Tạo nhóm ẩn danh và xem danh sách

| Thuộc tính | Nội dung |
|---|---|
| Màn hình | SCR-10, SCR-11, SCR-13 |
| Actor | Người dùng đã đăng nhập |
| Đầu vào | Tên nhóm |
| Luồng chính | 1. Ở mục "Nhóm ẩn danh" (SCR-10), bấm "Tạo nhóm ẩn danh" → mở SCR-11.<br>2. Gõ tên nhóm, bấm "Tạo nhóm".<br>3. Máy chủ kiểm tra tên (R-AD-01), tạo nhóm, ghi người tạo là trưởng nhóm, cấp ngẫu nhiên một biệt danh (R-AD-11). Máy chủ trả về mã nhóm và biệt danh của người tạo.<br>4. Giao diện hiện thông báo I-AD03-01 (R-AD-12a), rồi mở SCR-13 của nhóm mới. Nhóm mới xuất hiện trong mục "Nhóm ẩn danh". |
| Luồng xem danh sách | Mục "Nhóm ẩn danh" chỉ liệt kê nhóm mà người dùng đang là thành viên (R-AD-02), xếp theo tên nhóm. Mỗi dòng có tên nhóm và chấm "có tin mới" nếu có (R-AD-23). Không có nhóm nào → I-AD01-01. |
| Đầu ra | Nhóm mới với đúng 1 thành viên là trưởng nhóm; không có tin hệ thống lúc tạo (R-AD-27, OQ-91) |
| Quy tắc | R-AD-01, R-AD-02, R-AD-11, R-AD-12a, R-AD-27 |
| Luồng ngoại lệ | E1. Tên rỗng hoặc dài hơn 100 ký tự sau khi bỏ khoảng trắng hai đầu → E-NH01-01 (dưới ô).<br>E2. Lỗi kết nối → E-GEN-01. |
| Tiêu chí chấp nhận | **AC-FRSAD01-1 (R-AD-01, R-AD-12a):** Cho trước A đã đăng nhập. Khi A tạo nhóm "  Hội trà chiều  ". Thì nhóm được tạo với tên "Hội trà chiều", A là trưởng nhóm, A thấy thông báo "Bạn đã tham gia nhóm «Hội trà chiều» với biệt danh {biệt danh}…", rồi màn hình nhóm hiện "Bạn là {biệt danh}".<br>**AC-FRSAD01-2 (R-AD-01):** Khi A tạo nhóm với tên chỉ gồm khoảng trắng, hoặc dài 101 ký tự. Thì hiện E-NH01-01 và không có nhóm nào được tạo.<br>**AC-FRSAD01-3 (R-AD-02):** Cho trước A tạo nhóm G và B chưa được mời. Khi B mở mục "Nhóm ẩn danh". Thì B không thấy G.<br>**AC-FRSAD01-4 (R-AD-27):** Khi A vừa tạo nhóm. Thì khung tin của nhóm trống (I-AD04-03), không có tin hệ thống nào. |

#### FRS-AD-02 (AD-02) – Mời và phê duyệt thành viên

| Thuộc tính | Nội dung |
|---|---|
| Màn hình | SCR-14, SCR-15, SCR-16, SCR-10, SCR-12 |
| Actor | Trưởng nhóm; thành viên thường; người được mời |
| Đầu vào | Tài khoản được chọn qua tìm người dùng (FRS-06); thao tác duyệt, từ chối, hủy, đồng ý |
| Luồng – trưởng nhóm mời | 1. Ở SCR-14 bấm "Mời thành viên" → SCR-15. Tìm người (FRS-06), bấm vào tên trong kết quả.<br>2. Máy chủ kiểm tra: người thao tác là trưởng nhóm; người được chọn tồn tại; chưa là thành viên; không có lời mời chờ (R-AD-06); nhóm chưa đủ 50 (R-AD-09). Chuyển các lời mời chờ đã quá hạn của người đó sang `expired` (R-AD-10a), tạo lời mời `pending_invitee`, hạn 7 ngày (R-AD-03, R-AD-10).<br>3. Người được mời nhận thông báo realtime; số đếm ở mục "Lời mời" tăng. Trưởng nhóm thấy I-AD02-01. |
| Luồng – thành viên thường đề xuất | 1. Như bước 1 ở trên.<br>2. Máy chủ kiểm tra người thao tác là thành viên. Nếu người được chọn đã là thành viên hoặc đang có lời mời chờ: **không** báo lỗi, không tạo bản ghi (R-AD-06a). Nếu không: tạo lời mời `pending_owner` (R-AD-04).<br>3. Trong mọi trường hợp hợp lệ, người đề xuất thấy cùng một câu I-AD02-02. Trưởng nhóm nhận thông báo realtime có yêu cầu chờ duyệt. |
| Luồng – trưởng nhóm duyệt, từ chối, hủy | 1. Ở SCR-14 bấm "Yêu cầu chờ duyệt" → SCR-16. Mỗi dòng hiện **tên hiển thị thật** của người được mời và trạng thái "Chờ bạn duyệt" hoặc "Chờ người được mời đồng ý" (R-AD-08). Không hiện ai đề xuất; chỉ có lời mời đang chờ, còn hạn (R-AD-08a).<br>2. Dòng "Chờ bạn duyệt" có nút "Duyệt" và "Từ chối". Duyệt → `pending_invitee`, hạn đặt lại 7 ngày kể từ lúc duyệt (R-AD-04, R-AD-10a), kiểm tra lại giới hạn 50 (R-AD-09). Từ chối → `rejected`.<br>3. Dòng "Chờ người được mời đồng ý" có nút "Hủy lời mời" → `cancelled` (R-AD-10). |
| Luồng – người được mời | 1. Mục "Lời mời" (SCR-10) hiện số lời mời đang chờ mình. Mở SCR-12: mỗi lời mời chỉ hiện tên nhóm và dòng I-AD02-03 (R-AD-07), kèm hai nút "Đồng ý", "Từ chối".<br>2. "Đồng ý": trong cùng một giao dịch, máy chủ kiểm tra lời mời còn hạn, kiểm tra lại giới hạn 50 (R-AD-09), thêm thành viên, cấp biệt danh chưa từng dùng trong nhóm (R-AD-11, R-AD-12), chuyển lời mời sang `accepted`, tạo tin hệ thống "{biệt danh} đã tham gia nhóm" (R-AD-27). Giao diện hiện I-AD03-01 rồi mở SCR-13 (R-AD-12a).<br>3. "Từ chối": lời mời chuyển sang `declined`; lời mời biến khỏi danh sách. |
| Đầu ra | Lời mời đổi trạng thái; thành viên mới có biệt danh; mọi thành viên thấy tin hệ thống tham gia |
| Quy tắc | R-AD-03 đến R-AD-10, R-AD-05a, R-AD-06a, R-AD-08a, R-AD-10a, R-AD-11, R-AD-12a, R-AD-27; GR-AD-01 |
| Luồng ngoại lệ | E1. Trưởng nhóm mời người đã là thành viên → E-AD02-01.<br>E2. Trưởng nhóm mời người đang có lời mời chờ → E-AD02-02.<br>E3. Nhóm đã đủ 50 (khi mời, duyệt hoặc đồng ý) → E-AD02-03.<br>E4. Người được chọn không tồn tại → E-GEN-03.<br>E5. Thành viên thường gọi thẳng máy chủ để duyệt, từ chối, hủy hoặc xem danh sách lời mời → E-AD05-01.<br>E6. Đồng ý hoặc từ chối một lời mời đã hết hạn, đã hủy, đã xử lý, hoặc không phải của mình → E-CH02-03 (GR-AD-01); lời mời biến khỏi danh sách.<br>E7. Người chưa đồng ý gọi bất kỳ chức năng nào của nhóm → E-CH02-03 (R-AD-05). |
| Tiêu chí chấp nhận | **AC-FRSAD02-1 (R-AD-03, R-AD-05, R-AD-11):** Cho trước A là trưởng nhóm G. Khi A mời B và B bấm "Đồng ý". Thì B thấy I-AD03-01 với biệt danh của mình, G xuất hiện trong mục "Nhóm ẩn danh" của B, và A thấy tin hệ thống "{biệt danh của B} đã tham gia nhóm".<br>**AC-FRSAD02-2 (R-AD-04):** Cho trước B là thành viên thường của G. Khi B đề xuất C. Thì B thấy I-AD02-02; A thấy C trong "Yêu cầu chờ duyệt"; C **chưa** thấy lời mời nào. Khi A bấm "Duyệt". Thì C thấy lời mời.<br>**AC-FRSAD02-3 (R-AD-04):** Khi A bấm "Từ chối" một yêu cầu. Thì yêu cầu biến khỏi SCR-16 và người được đề xuất không bao giờ thấy lời mời.<br>**AC-FRSAD02-4 (R-AD-05):** Cho trước C có lời mời `pending_invitee` vào G. Khi C gọi thẳng máy chủ để đọc tin của G. Thì bị từ chối với E-CH02-03, giống hệt khi G không tồn tại. Khi C bấm "Từ chối". Thì lời mời biến mất và C không vào nhóm.<br>**AC-FRSAD02-5 (R-AD-06, R-AD-06a):** Cho trước B đã là thành viên của G. Khi A (trưởng nhóm) mời B. Thì hiện E-AD02-01. Khi D (thành viên thường) đề xuất B. Thì D thấy I-AD02-02, giống hệt một đề xuất thành công, và không có yêu cầu nào mới ở SCR-16.<br>**AC-FRSAD02-6 (R-AD-07, R-AD-08, R-AD-08a):** Khi C mở lời mời. Thì C chỉ thấy tên nhóm và "Bạn được mời vào nhóm ẩn danh", không thấy tên hay biệt danh của người mời. Khi A mở SCR-16. Thì A thấy tên hiển thị thật của C, không thấy ai đề xuất.<br>**AC-FRSAD02-7 (R-AD-09):** Cho trước G có 49 thành viên và 1 lời mời `pending_invitee` của C. Khi A mời thêm E, hoặc A duyệt một yêu cầu `pending_owner`. Thì hiện E-AD02-03. Khi C bấm "Đồng ý". Thì C vào nhóm và SCR-14 hiện "50/50". Yêu cầu `pending_owner` không làm A bị chặn khi mời lúc nhóm có 49 người và không có lời mời `pending_invitee` nào.<br>**AC-FRSAD02-8 (R-AD-10, R-AD-10a):** Cho trước lời mời của C tạo cách đây hơn 7 ngày. Khi C mở danh sách lời mời. Thì không thấy lời mời đó và số đếm không tính nó. Khi A mời lại C. Thì thành công và C thấy lời mời mới.<br>**AC-FRSAD02-9 (R-AD-10):** Khi A bấm "Hủy lời mời" của C. Thì lời mời biến khỏi danh sách của C; C bấm "Đồng ý" ở tab cũ thì hiện E-CH02-03. |

#### FRS-AD-03 (AD-03) – Biệt danh hoa quả

| Thuộc tính | Nội dung |
|---|---|
| Màn hình | SCR-13, SCR-14 |
| Actor | Hệ thống (cấp biệt danh); mọi thành viên (xem) |
| Luồng chính | 1. Khi một người vào nhóm (tạo nhóm hoặc đồng ý lời mời), máy chủ lấy danh sách quả, bỏ các quả đã từng dùng trong nhóm (kể cả của người đã rời hoặc bị xóa), chọn ngẫu nhiên một quả (R-AD-11, R-AD-12). Hết danh sách thì dùng biệt danh có số (R-AD-11a).<br>2. Biệt danh được ghi vào danh sách "đã dùng" của nhóm và không bao giờ được cấp lại trong nhóm đó.<br>3. Đầu SCR-13 luôn hiện I-AD03-02 "Bạn là {biệt danh}" (R-AD-12a).<br>4. Tin của chính mình hiện "Bạn" thay cho biệt danh (R-AD-12). Tin của người khác hiện biệt danh. |
| Quy tắc | R-AD-11 đến R-AD-15, R-AD-11a, R-AD-12a, R-AD-14a |
| Hiển thị | Danh sách biệt danh trong SCR-14 xếp theo tên quả theo thứ tự chữ cái tiếng Việt (R-AD-14a). Dòng của chính mình có thêm "(Bạn)". Không có nhãn "Trưởng nhóm" ở bất kỳ đâu (R-AD-13). Trưởng nhóm nhận biết vai trò của mình qua các nút chỉ trưởng nhóm thấy. |
| Tiêu chí chấp nhận | **AC-FRSAD03-1 (R-AD-11):** Cho trước nhóm G có 5 thành viên. Thì 5 biệt danh đôi một khác nhau, mỗi biệt danh lấy từ danh sách quả.<br>**AC-FRSAD03-2 (R-AD-12):** Cho trước B mang biệt danh X trong G. Khi B rời nhóm rồi được mời lại và đồng ý. Thì B nhận biệt danh khác X; X không được cấp cho bất kỳ ai trong G nữa.<br>**AC-FRSAD03-3 (R-AD-12, R-AD-31):** Khi A chuyển quyền cho B mà không rời nhóm. Thì A và B giữ nguyên biệt danh.<br>**AC-FRSAD03-4 (R-AD-11a):** Cho trước G đã dùng hết danh sách quả (kiểm thử tự động với danh sách rút gọn). Khi một người mới vào nhóm. Thì người đó nhận biệt danh dạng "<tên quả> 2", mã "<mã quả>-2".<br>**AC-FRSAD03-5 (R-AD-13, R-AD-14, R-AD-14a):** Khi B (thành viên thường) xem SCR-14 và gọi thẳng máy chủ lấy thông tin nhóm. Thì danh sách chỉ có biệt danh, xếp theo tên quả; không có tên đăng nhập, tên hiển thị, mã người dùng hay vai trò của người khác.<br>**AC-FRSAD03-6 (R-AD-15):** Thì không có màn hình hay chức năng nào cho phép bất kỳ ai, kể cả trưởng nhóm, xem người gửi thật của một tin. |

#### FRS-AD-04 (AD-04) – Tin nhắn và tự xóa

| Thuộc tính | Nội dung |
|---|---|
| Màn hình | SCR-13, SCR-10 |
| Actor | Thành viên nhóm |
| Đầu vào | Nội dung tin; mã chống trùng do trình duyệt tạo cho từng tin |
| Luồng gửi | 1. Gõ tin trong ô soạn, bấm "Gửi" (phím tắt như FRS-08).<br>2. Trình duyệt gửi qua kênh realtime kèm mã chống trùng và chờ xác nhận (R-AD-22). Có thể gửi qua kênh yêu cầu với cùng dữ liệu.<br>3. Máy chủ: kiểm tra thành viên (GR-AD-01); xóa tin hết hạn của nhóm (R-AD-19a); kiểm tra nội dung (R-AD-16); kiểm tra trùng mã (R-AD-21) → nếu trùng thì trả lại tin đã lưu, không phát lại; đếm tin của người này trong nhóm trong 60 giây qua (R-AD-21) → 10 tin trở lên thì từ chối; lưu tin với thời điểm hết hạn (R-AD-17); phát tin mới tới từng thành viên hiện tại.<br>4. Mỗi tin hiện emoji, tên quả (hoặc "Bạn"), giờ gửi (UI-10) và thời gian còn lại (R-AD-20). |
| Luồng đọc | Mở SCR-13: tải 50 tin còn hạn gần nhất, cuộn lên để tải thêm (R-AD-16a). Mọi lần đọc đều lọc tin đã hết hạn (R-AD-18). Thành viên mới thấy mọi tin còn hạn (R-AD-05a). |
| Luồng tự xóa | 1. Giao diện đếm ngược theo thời điểm hết hạn mà máy chủ trả về, hiện "còn {n} phút" (I-AD04-01) hoặc "còn dưới 1 phút" (I-AD04-02); đến hạn thì tự gỡ tin khỏi màn hình, không cần tải lại (R-AD-20).<br>2. Máy chủ xóa vật lý theo hai lớp (R-AD-19): (a) mỗi lần có thao tác với nhóm; (b) bộ hẹn giờ 30 giây, chỉ khi chạy tiến trình thường, rồi báo cho thành viên các tin đã bị xóa. |
| Luồng chấm có tin mới | Có tin văn bản mới của người khác ở một nhóm đang không mở → bật chấm trên nhóm đó và trên mục "Nhóm ẩn danh". Mở nhóm → tắt chấm của nhóm; mục "Nhóm ẩn danh" tắt chấm khi không còn nhóm nào có chấm. Không hiện số, không cộng vào TB-01 (R-AD-23). |
| Quy tắc | R-AD-16 đến R-AD-23, R-AD-16a, R-AD-05a |
| Luồng ngoại lệ | E1. Tin rỗng sau khi bỏ khoảng trắng hai đầu → nút "Gửi" bị khóa; máy chủ từ chối nếu gọi thẳng.<br>E2. Tin dài hơn 2.000 ký tự → E-AD04-02 (dưới ô soạn).<br>E3. Gửi quá 10 tin trong 1 phút ở cùng một nhóm → E-AD04-01; tin không được lưu.<br>E4. Không phải thành viên (đã bị xóa, nhóm đã giải tán…) → E-CH02-03, về SCR-03.<br>E5. Không nhận được xác nhận trong 10 giây hoặc mất kết nối → nhãn "Gửi lỗi" kèm nút "Gửi lại" giữ nguyên mã chống trùng (như FRS-17). |
| Tiêu chí chấp nhận | **AC-FRSAD04-1 (R-AD-16, R-AD-22):** Cho trước A và B ở nhóm G. Khi B gửi "Chào cả nhà 🍀\nĐi ăn trưa không?". Thì A nhận được tin trong dưới 2 giây, hiện đúng tiếng Việt và xuống dòng, kèm biệt danh của B; B thấy tin của mình với nhãn "Bạn".<br>**AC-FRSAD04-2 (R-AD-16):** Khi B gửi tin 2.001 ký tự. Thì hiện E-AD04-02 và không có tin nào được lưu. Khi B gửi tin đúng 2.000 ký tự. Thì gửi thành công.<br>**AC-FRSAD04-3 (R-AD-17, R-AD-18, R-AD-20):** Cho trước B gửi một tin lúc 10:00. Thì tin hiện "còn 15 phút". Khi đồng hồ tới 10:15. Thì tin tự biến mất ở mọi thành viên mà không ai tải lại trang; tải lại trang hay gọi thẳng máy chủ cũng không lấy lại được tin.<br>**AC-FRSAD04-4 (R-AD-19):** Cho trước một tin đã hết hạn. Khi có bất kỳ thao tác nào với nhóm đó. Thì tin bị xóa khỏi cơ sở dữ liệu. Khi máy chủ chạy tiến trình thường và không ai thao tác. Thì trong vòng 30 giây sau khi hết hạn, tin bị xóa và mọi thành viên được báo.<br>**AC-FRSAD04-5 (R-AD-21):** Khi B gửi lại cùng một tin với cùng mã chống trùng. Thì chỉ có 1 tin. Khi B gửi tin thứ 11 trong vòng 1 phút ở G. Thì hiện E-AD04-01. B vẫn gửi được ở nhóm ẩn danh khác.<br>**AC-FRSAD04-6 (R-AD-23):** Cho trước A đang mở nhóm H. Khi B gửi tin ở G. Thì G và mục "Nhóm ẩn danh" của A có chấm, không có con số; số chưa đọc của TB-01 (tiêu đề tab, badge) không đổi. Khi A mở G. Thì chấm của G tắt.<br>**AC-FRSAD04-7 (R-AD-05a):** Cho trước G có tin còn hạn. Khi C vừa đồng ý lời mời. Thì C thấy các tin đó. |

#### FRS-AD-05 (AD-05) – Quyền trưởng nhóm: xóa tin, xóa toàn bộ, xóa thành viên

| Thuộc tính | Nội dung |
|---|---|
| Màn hình | SCR-13, SCR-14 |
| Actor | Trưởng nhóm |
| Luồng – xóa một tin | 1. Trưởng nhóm thấy nút "Xóa" trên mọi tin (kể cả tin hệ thống) → hộp xác nhận C-AD-01.<br>2. Máy chủ kiểm tra quyền, xóa tin, báo cho mọi thành viên; tin biến mất ngay ở mọi người (R-AD-24). |
| Luồng – xóa toàn bộ hội thoại | 1. SCR-14 → "Xóa toàn bộ hội thoại" → hộp xác nhận C-AD-02.<br>2. Máy chủ xóa mọi tin của nhóm, kể cả tin hệ thống, rồi thêm tin hệ thống "Trưởng nhóm đã xóa lịch sử trò chuyện"; mọi thành viên thấy khung tin chỉ còn dòng này (R-AD-25). |
| Luồng – xóa thành viên | 1. SCR-14 → "Xóa thành viên" → chọn một biệt danh (không có dòng của chính mình) → hộp xác nhận C-AD-03.<br>2. Máy chủ kiểm tra quyền, xóa người đó khỏi nhóm, tạo tin hệ thống "{biệt danh} đã bị xóa khỏi nhóm", báo riêng cho người bị xóa, cập nhật danh sách thành viên cho những người còn lại (R-AD-26, R-AD-27).<br>3. Người bị xóa: nếu đang mở nhóm thì thấy I-NH03 và về SCR-03; nhóm biến khỏi danh sách; mọi chức năng của nhóm trả E-CH02-03; không nhận thêm sự kiện nào. Tin họ đã gửi vẫn hiện biệt danh cũ cho tới khi hết hạn. |
| Quy tắc | R-AD-24 đến R-AD-27, R-AD-26a, R-AD-13; GR-AD-02 |
| Luồng ngoại lệ | E1. Thành viên thường gọi thẳng máy chủ để xóa tin, xóa toàn bộ, xóa thành viên → E-AD05-01; dữ liệu không đổi.<br>E2. Mã tin hoặc biệt danh không thuộc nhóm, hoặc tin đã hết hạn → E-CH02-03.<br>E3. Trưởng nhóm chọn xóa chính mình (gọi thẳng máy chủ) → E-AD06-01 (R-AD-26a). |
| Tiêu chí chấp nhận | **AC-FRSAD05-1 (R-AD-24):** Cho trước B gửi một tin trong G. Khi A (trưởng nhóm) xóa tin đó. Thì tin biến mất ở A, B, C trong dưới 2 giây mà không ai tải lại trang.<br>**AC-FRSAD05-2 (R-AD-25):** Khi A xóa toàn bộ hội thoại. Thì mọi thành viên chỉ còn thấy đúng 1 dòng "Trưởng nhóm đã xóa lịch sử trò chuyện".<br>**AC-FRSAD05-3 (R-AD-26):** Khi A xóa thành viên mang biệt danh của C. Thì C thấy I-NH03, G biến khỏi danh sách của C; C gọi thẳng máy chủ đọc tin của G thì nhận E-CH02-03; C không nhận tin mới của G nữa; tin cũ của C vẫn hiện biệt danh cũ ở người khác.<br>**AC-FRSAD05-4 (R-AD-33, GR-AD-02):** Khi B (thành viên thường) gọi thẳng máy chủ để xóa tin của C. Thì nhận E-AD05-01 và tin vẫn còn. Trên giao diện, B không thấy nút "Xóa" trên tin.<br>**AC-FRSAD05-5 (R-AD-27):** Thì mọi tin hệ thống của nhóm chỉ chứa biệt danh hoặc chữ "Trưởng nhóm", không chứa tên đăng nhập hay tên hiển thị của bất kỳ ai. |

#### FRS-AD-06 (AD-06) – Rời nhóm, chuyển quyền, giải tán

| Thuộc tính | Nội dung |
|---|---|
| Màn hình | SCR-14, SCR-17 |
| Actor | Thành viên thường; trưởng nhóm |
| Luồng – thành viên thường rời nhóm | 1. SCR-14 → "Rời nhóm" → hộp xác nhận C-AD-04.<br>2. Máy chủ xóa người này khỏi nhóm, tạo tin hệ thống "{biệt danh} đã rời nhóm"; người rời về SCR-03 và nhóm biến khỏi danh sách ở mọi tab của họ (R-AD-28). |
| Luồng – trưởng nhóm bấm "Rời nhóm" | 1. SCR-14 → "Rời nhóm" → mở SCR-17 (C-AD-05), bắt buộc chọn một trong hai (R-AD-29):<br>(a) "Chuyển quyền rồi rời nhóm": chọn một biệt danh trong danh sách (không có chính mình) → bấm "Chuyển quyền và rời nhóm". Máy chủ, trong **cùng một giao dịch**: hạ trưởng nhóm cũ, nâng người được chọn, chuyển các yêu cầu `pending_owner` sang trưởng nhóm mới, xóa trưởng nhóm cũ khỏi nhóm, tạo tin hệ thống "Trưởng nhóm đã được chuyển giao" và "{biệt danh} đã rời nhóm".<br>(b) "Giải tán nhóm": hộp thoại nhắc C-AD-07 (không khôi phục được) → máy chủ xóa sạch mọi dữ liệu của nhóm (thành viên, lời mời, biệt danh đã dùng, tin) và báo cho mọi thành viên.<br>2. Nhóm chỉ còn trưởng nhóm → SCR-17 chỉ có "Giải tán nhóm" (R-AD-30). |
| Luồng – chuyển quyền nhưng không rời | 1. SCR-14 → "Chuyển quyền trưởng nhóm" → chọn biệt danh → hộp xác nhận C-AD-06.<br>2. Máy chủ chuyển quyền như (a) nhưng **không** xóa trưởng nhóm cũ; trưởng nhóm cũ thành thành viên thường, giữ biệt danh (R-AD-31). |
| Sau khi chuyển quyền | Chỉ người nhận quyền thấy I-AD06-01 và các nút của trưởng nhóm. Các thành viên khác chỉ thấy tin hệ thống "Trưởng nhóm đã được chuyển giao" (R-AD-32). |
| Sau khi giải tán | Mọi thành viên thấy I-AD06-02; nếu đang mở nhóm thì về SCR-03; nhóm biến khỏi danh sách; lời mời đang chờ của nhóm biến khỏi danh sách của người được mời; mọi chức năng của nhóm trả E-CH02-03 (R-AD-29b). |
| Quy tắc | R-AD-28 đến R-AD-33; GR-AD-01, GR-AD-02 |
| Luồng ngoại lệ | E1. Trưởng nhóm gọi thẳng thao tác rời nhóm thông thường → E-AD06-01.<br>E2. Thành viên thường gọi thẳng chức năng chuyển quyền hoặc giải tán → E-AD05-01.<br>E3. Biệt danh được chọn không còn là thành viên (vừa rời, vừa bị xóa) hoặc là chính trưởng nhóm → E-AD06-02; không có gì thay đổi; danh sách biệt danh được tải lại. |
| Tiêu chí chấp nhận | **AC-FRSAD06-1 (R-AD-28):** Khi B (thành viên thường) bấm "Rời nhóm" và xác nhận. Thì B về SCR-03, G biến khỏi danh sách của B, những người còn lại thấy "{biệt danh của B} đã rời nhóm".<br>**AC-FRSAD06-2 (R-AD-29a, R-AD-32):** Cho trước G gồm A (trưởng nhóm), B, C và một yêu cầu `pending_owner`. Khi A chọn chuyển quyền cho biệt danh của B rồi rời nhóm. Thì A không còn trong G; B thấy I-AD06-01, thấy yêu cầu chờ duyệt và các nút của trưởng nhóm; C chỉ thấy "Trưởng nhóm đã được chuyển giao" và "{biệt danh của A} đã rời nhóm"; G luôn có đúng 1 trưởng nhóm.<br>**AC-FRSAD06-3 (R-AD-29b):** Khi A chọn "Giải tán nhóm" và xác nhận. Thì B, C thấy I-AD06-02 và G biến khỏi danh sách; gọi thẳng máy chủ với mã nhóm cũ thì nhận E-CH02-03; cơ sở dữ liệu không còn dữ liệu nào của G.<br>**AC-FRSAD06-4 (R-AD-30):** Cho trước G chỉ còn A. Khi A bấm "Rời nhóm". Thì SCR-17 chỉ có "Giải tán nhóm".<br>**AC-FRSAD06-5 (R-AD-31):** Khi A chuyển quyền cho B mà không rời. Thì A thành thành viên thường, giữ biệt danh, không còn thấy các nút của trưởng nhóm.<br>**AC-FRSAD06-6 (R-AD-33):** Khi B (thành viên thường) gọi thẳng máy chủ để giải tán G. Thì nhận E-AD05-01. Khi A (trưởng nhóm) gọi thẳng thao tác rời nhóm thông thường. Thì nhận E-AD06-01.<br>**AC-FRSAD06-7 (R-AD-29a):** Cho trước C vừa rời nhóm. Khi A (màn hình chưa cập nhật) chọn chuyển quyền cho biệt danh của C. Thì hiện E-AD06-02 và A vẫn là trưởng nhóm. |

### 3.9 Bảng chi tiết màn hình của AD

#### SCR-10 – Mục "Nhóm ẩn danh" và mục "Lời mời" (trên SCR-03)

| Thành phần | Loại | Kiểm tra dữ liệu | Hành động | Phản hồi khi đúng | Lỗi hiển thị |
|---|---|---|---|---|---|
| Tiêu đề "Nhóm ẩn danh" | Tiêu đề mục, có chấm "có tin mới" khi có (R-AD-23) | – | Thu gọn hoặc mở rộng mục | – | – |
| Danh sách nhóm ẩn danh | Danh sách | – | Bấm một nhóm → SCR-13 | Mỗi dòng: biểu tượng mặt nạ, tên nhóm, chấm "có tin mới". Không có trích đoạn tin, không có số chưa đọc. | I-AD01-01 khi trống |
| Nút "Tạo nhóm ẩn danh" | Nút | – | Mở SCR-11 | – | – |
| Mục "Lời mời" | Nút có số đếm (chỉ lời mời đang chờ **mình** đồng ý, còn hạn) | – | Mở SCR-12 | Số đếm cập nhật realtime | – |

#### SCR-11 – Hộp thoại "Tạo nhóm ẩn danh"

| Thành phần | Loại | Kiểm tra dữ liệu | Hành động | Phản hồi khi đúng | Lỗi hiển thị |
|---|---|---|---|---|---|
| Tên nhóm | Ô chữ | Bắt buộc; 1–100 ký tự sau khi bỏ khoảng trắng hai đầu (R-AD-01) | – | – | E-NH01-01 (dưới ô) |
| Dòng giải thích | Chữ | – | – | "Thành viên sẽ mang biệt danh là tên một loại quả. Tin nhắn tự xóa sau {thời gian tự xóa}." | – |
| Nút "Tạo nhóm" | Nút | Kiểm tra lại | Gửi lên máy chủ | Hiện I-AD03-01 (hộp thông báo, bấm "Vào nhóm" để đóng) → SCR-13 | E-GEN-01 |
| Nút "Hủy" | Nút | – | Đóng hộp thoại | – | – |

#### SCR-12 – Lời mời của tôi

| Thành phần | Loại | Kiểm tra dữ liệu | Hành động | Phản hồi khi đúng | Lỗi hiển thị |
|---|---|---|---|---|---|
| Dòng lời mời | Danh sách | – | – | Tên nhóm + I-AD02-03. **Không** có tên hay biệt danh người mời (R-AD-07) | I-AD02-04 khi trống |
| Nút "Đồng ý" | Nút | – | Gửi lên máy chủ | Hiện I-AD03-01 → SCR-13 | E-AD02-03; E-CH02-03 (lời mời không còn hiệu lực, dòng biến mất) |
| Nút "Từ chối" | Nút | – | Gửi lên máy chủ | Dòng biến mất | E-CH02-03 |

#### SCR-13 – Màn hình nhóm ẩn danh

| Thành phần | Loại | Kiểm tra dữ liệu | Hành động | Phản hồi khi đúng | Lỗi hiển thị |
|---|---|---|---|---|---|
| Đầu màn hình | Tiêu đề | – | Nút "Thông tin nhóm" → SCR-14; nút "←" trên điện thoại | Tên nhóm và dòng I-AD03-02 "Bạn là {biệt danh}" (luôn hiện) | – |
| Dòng cảnh báo cố định | Dải chữ, không đóng được | – | – | I-AD03-03 | – |
| Khung tin | Danh sách | – | Cuộn lên để tải thêm 50 tin (R-AD-16a) | Mỗi tin: emoji (hoặc ảnh chữ cái), tên quả hoặc "Bạn", giờ gửi, thời gian còn lại (I-AD04-01, I-AD04-02). Tin hệ thống hiện giữa khung, chữ nghiêng, cũng có thời gian còn lại. Tin hết hạn tự biến mất. | I-AD04-03 khi trống; E-CH03-01 khi tải lỗi |
| Nút "Xóa" trên tin | Nút (chỉ trưởng nhóm thấy) | – | Hộp xác nhận C-AD-01 | Tin biến mất ở mọi người | E-AD05-01; E-CH02-03 |
| Ô soạn tin | Ô nhiều dòng | 1–2.000 ký tự sau khi bỏ khoảng trắng hai đầu; bộ đếm hiện từ 1.800 ký tự [TK] | Enter gửi, Shift+Enter xuống dòng (như FRS-08) | – | E-AD04-02 (dưới ô) |
| Nút "Gửi" | Nút | Khóa khi ô rỗng | Gửi tin | Tin hiện ngay với nhãn "Bạn" | E-AD04-01; "Gửi lỗi" + "Gửi lại" (FRS-17) |

#### SCR-14 – Thông tin nhóm ẩn danh

| Thành phần | Loại | Ai thấy | Hành động | Phản hồi khi đúng | Lỗi hiển thị |
|---|---|---|---|---|---|
| Tên nhóm | Chữ (không sửa được) | Mọi thành viên | – | – | – |
| Danh sách biệt danh | Danh sách, xếp theo tên quả (R-AD-14a); dòng của mình có "(Bạn)"; không có nhãn vai trò (R-AD-13) | Mọi thành viên | – | Số thành viên "{n}/50" | – |
| "Mời thành viên" | Nút | Mọi thành viên | Mở SCR-15 | – | – |
| "Rời nhóm" | Nút | Mọi thành viên | Thành viên thường: C-AD-04. Trưởng nhóm: SCR-17 | – | E-AD06-01 |
| "Yêu cầu chờ duyệt" | Nút có số đếm | Chỉ trưởng nhóm | Mở SCR-16 | – | E-AD05-01 |
| "Xóa thành viên" | Nút | Chỉ trưởng nhóm | Chọn biệt danh → C-AD-03 | Biệt danh biến khỏi danh sách | E-AD05-01; E-CH02-03 |
| "Xóa toàn bộ hội thoại" | Nút | Chỉ trưởng nhóm | C-AD-02 | Khung tin chỉ còn tin hệ thống của R-AD-25 | E-AD05-01 |
| "Chuyển quyền trưởng nhóm" | Nút | Chỉ trưởng nhóm, khi nhóm còn ít nhất 1 người khác | Chọn biệt danh → C-AD-06 | I-AD06-01 ở người nhận | E-AD05-01; E-AD06-02 |
| "Giải tán nhóm" | Nút (màu đỏ) | Chỉ trưởng nhóm | C-AD-07 | Về SCR-03 | E-AD05-01 |

#### SCR-15 – Hộp thoại "Mời thành viên"

Dùng lại khung tìm người dùng của FRS-06. Bấm vào tên là gửi lời mời (trưởng nhóm) hoặc đề xuất (thành viên thường). Kết quả tìm **không** đánh dấu ai đã là thành viên (khác SCR-07), để không lộ danh sách thành viên với thành viên thường (R-AD-06a). Phản hồi: I-AD02-01 (trưởng nhóm) hoặc I-AD02-02 (thành viên thường). Lỗi (chỉ trưởng nhóm có thể gặp): E-AD02-01, E-AD02-02, E-AD02-03, E-GEN-03.

#### SCR-16 – Yêu cầu chờ duyệt (chỉ trưởng nhóm)

| Thành phần | Loại | Kiểm tra dữ liệu | Hành động | Phản hồi khi đúng | Lỗi hiển thị |
|---|---|---|---|---|---|
| Dòng lời mời | Danh sách lời mời đang chờ, còn hạn | – | – | Avatar chữ cái và **tên hiển thị thật** của người được mời (R-AD-08); trạng thái "Chờ bạn duyệt" hoặc "Chờ người được mời đồng ý"; hạn còn lại. Không có người đề xuất (R-AD-08a). | I-AD02-05 khi trống |
| "Duyệt" | Nút (dòng "Chờ bạn duyệt") | – | Gửi lên máy chủ | Trạng thái đổi thành "Chờ người được mời đồng ý" | E-AD02-03; E-CH02-03 |
| "Từ chối" | Nút (dòng "Chờ bạn duyệt") | – | Gửi lên máy chủ | Dòng biến mất | E-CH02-03 |
| "Hủy lời mời" | Nút (dòng "Chờ người được mời đồng ý") | – | Gửi lên máy chủ | Dòng biến mất | E-CH02-03 |

#### SCR-17 – Hộp thoại "Rời nhóm" của trưởng nhóm

| Thành phần | Loại | Hành động | Phản hồi khi đúng | Lỗi hiển thị |
|---|---|---|---|---|
| Lời dẫn | Chữ | – | C-AD-05 | – |
| Lựa chọn "Chuyển quyền rồi rời nhóm" | Ô chọn + danh sách biệt danh (không có chính mình) | Bắt buộc chọn 1 biệt danh; ẩn khi nhóm chỉ còn trưởng nhóm (R-AD-30) | – | – |
| Lựa chọn "Giải tán nhóm" | Ô chọn, kèm dòng đỏ "Mọi tin và thành viên sẽ bị xóa. Không thể khôi phục." | – | – | – |
| Nút xác nhận | Nút; chữ đổi theo lựa chọn: "Chuyển quyền và rời nhóm" / "Giải tán nhóm" | Gửi lên máy chủ | Về SCR-03; nhóm biến khỏi danh sách | E-AD06-02 |
| Nút "Hủy" | Nút | Đóng | – | – |

### 3.10 Chính sách quyền của nhóm ẩn danh (kiểm tra ở máy chủ)

Áp dụng thêm cho nhóm ẩn danh, bên cạnh AP-01 đến AP-13 (không đổi các mã đó).

| Mã | Thao tác | Ai được phép | Máy chủ kiểm tra | Khi bị từ chối |
|---|---|---|---|---|
| AP-AD-01 | Tạo nhóm ẩn danh; xem danh sách nhóm ẩn danh của mình; xem lời mời của mình | Người dùng đã đăng nhập | Phiên hợp lệ; danh sách chỉ gồm nhóm mình là thành viên và lời mời gửi tới mình, đang chờ mình, còn hạn | E-TK03-02 (AP-02) |
| AP-AD-02 | Xem thông tin nhóm, đọc tin, gửi tin, mời (đề xuất), rời nhóm | **Chỉ thành viên hiện tại** | Người gắn với phiên có trong danh sách thành viên tại thời điểm yêu cầu | E-CH02-03, giống hệt nhóm không tồn tại (GR-AD-01) |
| AP-AD-03 | Mời thẳng; xem, duyệt, từ chối, hủy lời mời; xóa tin; xóa toàn bộ hội thoại; xóa thành viên; chuyển quyền; giải tán | **Chỉ trưởng nhóm** | Trước hết kiểm tra là thành viên (AP-AD-02), sau đó mới kiểm tra là trưởng nhóm | Người ngoài: E-CH02-03. Thành viên thường: E-AD05-01 (403) |
| AP-AD-04 | Đồng ý, từ chối lời mời | Chỉ người được mời | Lời mời gửi tới chính người gắn với phiên, đang ở `pending_invitee`, còn hạn | E-CH02-03 |
| AP-AD-05 | Rời nhóm bằng thao tác thông thường; tự xóa mình | Thành viên thường | Người thao tác không phải trưởng nhóm | E-AD06-01 (403) |
| AP-AD-06 | Mã lời mời, mã tin, biệt danh trong yêu cầu | – | Phải thuộc đúng nhóm trong yêu cầu; tin phải còn hạn | E-CH02-03 |
| AP-AD-07 | Nhận sự kiện của nhóm ẩn danh | Chỉ thành viên hiện tại; sự kiện riêng (bị xóa, nhận quyền, lời mời mới) chỉ tới đúng một người | Danh sách người nhận tính ở máy chủ tại thời điểm phát; phát tới từng người, không có kênh chung theo nhóm | Không gửi gì |
| AP-AD-08 | Dữ liệu trả về | – | Không có mã người dùng, tên đăng nhập, tên hiển thị của người khác; chỉ có biệt danh và cờ "của tôi" (R-AD-14). Ngoại lệ duy nhất: tên hiển thị của người được mời ở SCR-16 (R-AD-08) | – |
| AP-AD-09 | Dữ liệu trong tin | – | Người gửi lấy từ phiên; thời điểm và hạn do máy chủ ghi; độ dài ≤ 2.000 ký tự; giới hạn 10 tin/phút | E-AD04-02; E-AD04-01 |
| AP-AD-10 | Tạo tin hệ thống | Chỉ máy chủ | Không có thao tác cho người dùng gửi tin hệ thống | Từ chối |

### 3.11 Rủi ro của nhóm ẩn danh

| Mã | Rủi ro | Khả năng | Ảnh hưởng | Cách xử lý |
|---|---|---|---|---|
| RR-AD-01 | Trưởng nhóm vừa duyệt ai, hoặc thành viên thường vừa đề xuất ai, thì đoán được người đó mang biệt danh nào qua tin hệ thống "{biệt danh} đã tham gia nhóm" xuất hiện ngay sau đó (R-AD-27) | Cao | Thấp (nhóm giải trí) | **Chấp nhận** [QĐ-AD]. Dòng cảnh báo I-AD03-03 nói rõ "Trưởng nhóm biết ai được mời vào nhóm" (BRD R-10) |
| RR-AD-02 | Trưởng nhóm chuyển quyền rồi rời nhóm: hai tin hệ thống liền nhau ("Trưởng nhóm đã được chuyển giao", "{biệt danh} đã rời nhóm") cho thấy biệt danh nào là trưởng nhóm cũ. Người vào nhóm sớm cũng có thể nhận ra trưởng nhóm vì người này không có tin "đã tham gia" | Trung bình | Thấp | **Chấp nhận** (OQ-91; BRD R-10). Giảm bớt: tin hệ thống cũng tự xóa sau 15 phút |
| RR-AD-03 | Lời lẽ không phù hợp, không truy vết được người gửi | Trung bình | Trung bình | Dòng cảnh báo; trưởng nhóm xóa tin, xóa toàn bộ hội thoại, xóa thành viên; tin tự xóa (BRD R-11) |
| RR-AD-04 | Cách viết, nội dung tin có thể làm lộ danh tính | Trung bình | Thấp | Ngoài tầm hệ thống; nêu trong dòng cảnh báo |
| RR-AD-05 | Tin đã xóa vẫn còn trong bản sao lưu của dịch vụ cơ sở dữ liệu; người vận hành cơ sở dữ liệu có thể thấy người gửi của tin còn hạn | Cao | Thấp | Không cam kết (SRS mục 3.9.4; BRD R-12) |
| RR-AD-06 | Trên môi trường Vercel không có bộ hẹn giờ (R-AD-19b): tin hết hạn của một nhóm không ai thao tác vẫn nằm trong cơ sở dữ liệu cho tới lần thao tác kế tiếp với nhóm đó (vẫn không bao giờ được trả về – R-AD-18) | Cao | Thấp | Chấp nhận; giao diện vẫn tự gỡ tin theo hạn (R-AD-20) |
| RR-AD-07 | Đồng hồ máy người dùng lệch làm thời gian còn lại hiển thị sai | Trung bình | Thấp | Giao diện tính độ lệch so với giờ máy chủ gửi kèm phản hồi (thiết kế ở LLD) |

## 4. Ma trận truy vết FRS → SRS → AT

| FRS | Mã gốc (SRS) | NFR / quy tắc chung liên quan | AC trong SRS | Màn hình | Bước nghiệm thu |
|---|---|---|---|---|---|
| FRS-01 | TK-01 | NFR-08, NFR-12 | AC-TK01-1..3 | SCR-01 | AT-01 |
| FRS-02 | TK-02 | NFR-02 | AC-TK02-1..3 | SCR-01, SCR-09 | AT-01 |
| FRS-03 | TK-03 | NFR-01, NFR-03, GR-01 | AC-TK03-1..4 | SCR-02, SCR-03 | AT-01, AT-05 |
| FRS-04 | TK-04 | NFR-02 | AC-TK04-1..2 | SCR-09 | Không có bước riêng (*) |
| FRS-05 | TK-05 | NFR-08 | AC-TK05-1..2 | SCR-08 | Không có bước riêng (*) |
| FRS-06 | TK-06 | NFR-09, NFR-08 | AC-TK06-1..3 | SCR-03, SCR-05 | AT-02, AT-03 (gián tiếp) |
| FRS-07 | CH-01 | – | AC-CH01-1..2 | SCR-05, SCR-04 | AT-02 |
| FRS-08 | CH-02 | NFR-05, NFR-08, NFR-01 | AC-CH02-1..4 | SCR-04 | AT-02 |
| FRS-09 | CH-03 | NFR-06, NFR-07 | AC-CH03-1..3 | SCR-04 | AT-05 |
| FRS-10 | CH-06 | – | AC-CH06-1..2 | SCR-03 | AT-04 |
| FRS-11 | NH-01 | – | AC-NH01-1..3 | SCR-06 | AT-03 |
| FRS-12 | NH-02 | NFR-05 | AC-NH02-1..2 | SCR-04 | AT-03 |
| FRS-13 | NH-03 | NFR-04 | AC-NH03-1..4 | SCR-07 | AT-03 |
| FRS-14 | NH-04 | – | AC-NH04-1..2 | SCR-04 | AT-03 |
| FRS-15 | TB-01 | – | AC-TB01-1..3 | SCR-03 | AT-04 |
| FRS-16 | NFR-03, NFR-04 | GR-01, GR-02, GR-03 | – | Mọi màn hình | AT-06 |
| FRS-17 | NFR-13 (Should) | – | – | SCR-03, SCR-04 | Không có bước riêng |
| FRS-AD-01 | AD-01 (Could) | R-AD-01, 02, 11, 12a, 27 | AC-FRSAD01-1..4 | SCR-10, SCR-11, SCR-13 | Không thuộc 6 bước; T-AD-xx |
| FRS-AD-02 | AD-02 (Could) | R-AD-03 đến 10, 05a, 06a, 08a, 10a; GR-AD-01; NFR-14 | AC-FRSAD02-1..9 | SCR-10, SCR-12, SCR-14, SCR-15, SCR-16 | Không thuộc 6 bước; T-AD-xx |
| FRS-AD-03 | AD-03 (Could) | R-AD-11 đến 15, 11a, 14a; NFR-14, NFR-16 | AC-FRSAD03-1..6 | SCR-13, SCR-14 | Không thuộc 6 bước; T-AD-xx |
| FRS-AD-04 | AD-04 (Could) | R-AD-16 đến 23, 16a, 05a; NFR-05, NFR-08, NFR-15 | AC-FRSAD04-1..7 | SCR-10, SCR-13 | Không thuộc 6 bước; T-AD-xx |
| FRS-AD-05 | AD-05 (Could), TN-12 | R-AD-24 đến 27, 26a; GR-AD-02 | AC-FRSAD05-1..5 | SCR-13, SCR-14 | Không thuộc 6 bước; T-AD-xx |
| FRS-AD-06 | AD-06 (Could) | R-AD-28 đến 33; GR-AD-01, 02 | AC-FRSAD06-1..7 | SCR-14, SCR-17 | Không thuộc 6 bước; T-AD-xx |

(*) TK-04 và TK-05 vẫn bắt buộc theo PDF mục 3. QA cần test case riêng cho hai mã này.

**Kiểm tra độ phủ:**

- Đủ 15/15 mã MVP, mỗi mã có đúng một FRS.
- Không có FRS nào cho CH-04, CH-05 hay các mã khác ở PDF mục 6, trừ TN-12 trong phạm vi nhóm ẩn danh (FRS-AD-05).
- Phần mở rộng AD: đủ 6/6 mã (FRS-AD-01 đến FRS-AD-06); mỗi quy tắc R-AD-01 đến R-AD-33 được ít nhất một AC-FRSAD kiểm chứng.
- Bước nghiệm thu nào cũng có ít nhất một FRS: AT-01 (FRS-01, 02, 03), AT-02 (FRS-07, 08), AT-03 (FRS-11 đến 14), AT-04 (FRS-10, 15), AT-05 (FRS-03, 09), AT-06 (FRS-16).

### 4.1 Liên kết FRS → BR → Use case → User story

| FRS | Mã gốc | BR (`01-brd.md`) | Use case (`04-use-cases.md`) | User story (`05-user-stories.md`) |
|---|---|---|---|---|
| FRS-01 | TK-01 | BR-01 | UC-01 | US-01 |
| FRS-02 | TK-02 | BR-01 | UC-01, UC-04 | US-02 |
| FRS-03 | TK-03 | BR-02 | UC-02, UC-03 | US-03, US-04 |
| FRS-04 | TK-04 | BR-03 | UC-04 | US-05 |
| FRS-05 | TK-05 | BR-03 | UC-05 | US-06 |
| FRS-06 | TK-06 | BR-04 | UC-06 | US-07 |
| FRS-07 | CH-01 | BR-05 | UC-07 | US-08 |
| FRS-08 | CH-02 | BR-06 | UC-08 | US-09, US-10 |
| FRS-09 | CH-03 | BR-07 | UC-09 | US-11, US-12 |
| FRS-10 | CH-06 | BR-08, BR-13 | UC-10 | US-13 |
| FRS-11 | NH-01 | BR-09 | UC-12 | US-16 |
| FRS-12 | NH-02 | BR-10 | UC-13 | US-17 |
| FRS-13 | NH-03 | BR-11 | UC-14, UC-15 | US-18, US-19, US-20 |
| FRS-14 | NH-04 | BR-12 | UC-16 | US-21 |
| FRS-15 | TB-01 | BR-13 | UC-10, UC-11 | US-14, US-15 |
| FRS-16 | NFR-03, NFR-04 | BR-14 | UC-17 | US-23 |
| FRS-17 | NFR-13 (Should) | BR-16 | UC-18 | US-28 |
| FRS-AD-01 | AD-01 | BR-E4 | UC-AD-01 | US-AD-01 |
| FRS-AD-02 | AD-02 | BR-E4 | UC-AD-02, UC-AD-03 | US-AD-02, US-AD-03 |
| FRS-AD-03 | AD-03 | BR-E4 | UC-AD-01, UC-AD-03 | US-AD-04, US-AD-11 |
| FRS-AD-04 | AD-04 | BR-E4 | UC-AD-04 | US-AD-05, US-AD-06 |
| FRS-AD-05 | AD-05 | BR-E4 | UC-AD-05, UC-AD-06 | US-AD-07, US-AD-08 |
| FRS-AD-06 | AD-06 | BR-E4 | UC-AD-07, UC-AD-08, UC-AD-09 | US-AD-09, US-AD-10 |

US-22 (kịch bản nhóm trọn vẹn) gom FRS-11 đến FRS-14. US-24 đến US-27 thuộc các yêu cầu phi chức năng NFR-01, NFR-05, NFR-06, NFR-08 đến NFR-12; các yêu cầu này đặc tả ở SRS mục 3.6, không có chức năng FRS riêng.

## 5. ASSUMPTIONS / OPEN QUESTIONS

### 5.1 Câu hỏi mới cần quyết định

| Mã | Câu hỏi | Ảnh hưởng | Giả định tạm đang áp dụng |
|---|---|---|---|
| OQ-16 | PDF mục 1 ghi "Đăng ký tài khoản và tự đăng nhập". Sau khi đăng ký, hệ thống tự đăng nhập luôn, hay người dùng tự đăng nhập? | FRS-01, AT-01 | Người dùng tự đăng nhập: chuyển sang SCR-02, ô tên đăng nhập điền sẵn |
| OQ-17 | Trên máy tính, phím Enter dùng để gửi tin hay để xuống dòng? | FRS-08, AT-02 (gửi tin nhiều dòng khi demo) | Enter để gửi, Shift+Enter để xuống dòng. Trên điện thoại: Enter xuống dòng, gửi bằng nút "Gửi". |
| OQ-18 | "Tổng số trên tab/icon ứng dụng" (TB-01) hiển thị ở đâu? | FRS-15, AT-04 | Ở tiêu đề tab "(N) Chat nội bộ" và badge trên biểu tượng ứng dụng ở thanh đầu trang. Không đổi biểu tượng nhỏ (favicon) của tab. |
| OQ-19 | Nhóm có giới hạn số thành viên tối đa không? | FRS-11, FRS-13 | Không giới hạn trong MVP |
| OQ-20 | Xác nhận lại 4 giả định của SRS mà FRS dựa vào: "đã đọc" (OQ-07), quyền xem sau khi rời nhóm (OQ-12), phiên 8 giờ (OQ-06), quy tắc tên đăng nhập (OQ-09) | FRS-03, FRS-13, FRS-15, SCR-01 | Giữ nguyên các giả định của SRS. FRS-15 làm rõ thêm: hội thoại chỉ được coi là "đang xem" khi tab trình duyệt đang được chọn. |

### 5.2 Câu hỏi kế thừa, vẫn đang mở

| Mã | Nội dung tóm tắt | Giả định FRS đang áp dụng |
|---|---|---|
| OQ-01 | "2 thành viên" đã tính người tạo chưa? | Chưa tính: phải chọn 2 người khác (FRS-11) |
| OQ-02 | Trưởng nhóm có được rời nhóm không? | Không có nút "Rời nhóm"; máy chủ trả E-NH03-03 (FRS-13) |
| OQ-03 | Có làm phần mở rộng không? | Gói A, B, C: không (mục 3.7). AD – Nhóm chat ẩn danh: có (mục 3.8) [QĐ-AD] |
| OQ-04 | Ai nghiệm thu? Demo bằng hình thức nào? | Giảng viên; hình thức chưa chốt |
| OQ-05 | Số liệu tổ chức | Không dùng |
| OQ-06, OQ-07, OQ-09, OQ-12 | Xem OQ-20 | Như SRS |
| OQ-08 | Tìm kiếm có phân biệt dấu không? | Có phân biệt dấu (FRS-06) |
| OQ-10 | Có bắt buộc HTTPS/WSS khi chạy trên máy cá nhân không? | Bắt buộc ở môi trường demo và nghiệm thu |
| OQ-11 | Bộ 14 tài liệu có phải nộp không? | Là quy trình của khóa học hoặc của nhóm |
| OQ-14 | Có cho chat với chính mình không? | Không (FRS-06, FRS-07) |
| OQ-15 | Tin hệ thống có tính chưa đọc không? | Không tính (FRS-14, FRS-15) |
| OQ-68 (SRS) | Người vừa vào nhóm có bị tính tin cũ là chưa đọc không? | Không (FRS-15, AC-FRS15-4) |
| OQ-81 đến OQ-91 (SRS) | Các câu hỏi của phần mở rộng AD | **Đã chốt 15/11/2026**; FRS áp dụng nguyên văn các quy tắc bổ sung ở SRS mục 3.9.2 |

Câu OQ-13 (chọn BRD nào) đã được chốt ngày 13/11/2026.

### 5.3 Lựa chọn thiết kế / giả định mới [TK] của FRS

| Mã | Giả định | Vị trí |
|---|---|---|
| F-01 | Danh sách và tên 9 màn hình; ngưỡng 768 px để chuyển giữa bố cục hai cột và một cột | Mục 3.1 |
| F-02 | Vị trí hiển thị lỗi, hộp thông báo tự ẩn sau 3 giây, thời điểm kiểm tra dữ liệu, khóa nút trong lúc chờ | UI-04, UI-05 |
| F-03 | Không có ô "nhập lại mật khẩu"; độ dài mật khẩu tối đa 128 ký tự; được đặt mật khẩu mới trùng mật khẩu cũ | UI-06, FRS-02, FRS-04 |
| F-04 | Nội dung gõ dở không được giữ khi phiên hết hạn; chuyển hướng theo trạng thái đăng nhập | UI-07, UI-08 |
| F-05 | Nội dung chỉ hiện dạng chữ thuần (chống chèn mã) | UI-09 |
| F-06 | Định dạng thời gian; màu avatar | UI-10, UI-11 |
| F-07 | Tên đăng nhập tự chuyển chữ thường khi gõ; xóa trắng ô mật khẩu khi có lỗi | SCR-01, FRS-01, FRS-03 |
| F-08 | Tìm kiếm tự chạy khi ngừng gõ; khung tìm kiếm dùng lại để chọn thành viên | FRS-06 |
| F-09 | Ô soạn tối đa 6 dòng rồi cuộn; bộ đếm ký tự hiện từ 4.500; không tự cắt nội dung; phím Enter và Shift+Enter | FRS-08 |
| F-10 | Tải lịch sử dựa trên "tin cũ nhất đang có"; giữ nguyên vị trí đang đọc khi tải thêm | FRS-09 |
| F-11 | Tiền tố "Bạn: " trong trích đoạn tin cuối; trích đoạn 1 dòng có "…" | FRS-10 |
| F-12 | Hộp xác nhận khi xóa thành viên và khi rời nhóm; I-NH03 khi bị xóa trong lúc đang xem | FRS-13 |
| F-13 | Hình thức hiển thị tin hệ thống; tên trong tin hệ thống là tên tại thời điểm xảy ra sự kiện | FRS-14 |
| F-14 | "Đang xem" nghĩa là hội thoại đang mở và tab đang được chọn; đồng bộ số chưa đọc giữa các tab; tiêu đề tab "(N) Chat nội bộ" | FRS-15 |
| F-15 | Tự kết nối lại với khoảng chờ tăng dần, tối đa 30 giây; tải bù dữ liệu sau khi kết nối lại; gửi lại không tạo tin trùng | FRS-17 |
| F-16 | Toàn bộ câu chữ trong danh mục thông báo; bỏ mã E-CH02-02 của SRS | Mục 3.6 |
| F-17 | Hai người đăng ký cùng một tên cùng lúc, hoặc cùng mở hội thoại 1-1 cùng lúc, vẫn chỉ tạo 1 tài khoản hoặc 1 hội thoại | FRS-01, FRS-07 |
| F-18 | Gửi tin qua kênh realtime, kèm mã chống trùng do trình duyệt tạo; máy chủ trả xác nhận đã lưu. Gửi lại dùng đúng mã cũ. | FRS-08, FRS-17 |
| F-19 | Số chưa đọc được tính từ mốc đã đọc, không lưu thành con số riêng; mốc chỉ tăng | FRS-15 |
| F-20 | Người vừa được thêm vào nhóm bắt đầu với mốc bằng tin cuối của nhóm (SRS OQ-68) | FRS-15 |
| F-21 | Người bị xóa hoặc tự rời nhóm nhận một thông báo riêng, không kèm nội dung tin, không lưu vào lịch sử | FRS-13 |
| F-22 | Máy chủ tự đóng kết nối realtime đúng lúc phiên hết hạn | FRS-03 |
| F-23 | (AD) Danh sách, tên và bố cục 8 màn hình SCR-10 đến SCR-17; danh sách nhóm ẩn danh xếp theo tên nhóm | Mục 3.1, 3.9 |
| F-24 | (AD) Câu chữ E-AD, I-AD, S-AD, C-AD; "{thời gian tự xóa}" đổi theo cấu hình | Mục 3.6 |
| F-25 | (AD) Khung mời thành viên không đánh dấu ai đã là thành viên (khác SCR-07) | SCR-15 |
| F-26 | (AD) Trưởng nhóm có nút "Xóa" trên cả tin hệ thống | FRS-AD-05 |
| F-27 | (AD) Bộ đếm ký tự trong ô soạn hiện từ 1.800 ký tự | SCR-13 |

> Tài liệu này **không** chứa kết quả kiểm thử hay số đo nào. Mọi tiêu chí về thời gian (dưới 2 giây, dưới 1,5 giây) phải được đo thật và ghi vào `12-test-reports.md`.

## 6. Lịch sử thay đổi

| Phiên bản | Ngày | Nội dung thay đổi | Người thực hiện |
|---|---|---|---|
| 0.0 | 2026-11-13 | Tạo khung tài liệu trống | Nhóm 1 |
| 0.1 | 2026-11-13 | Soạn bản nháp đầu từ PDF đề bài, BRD v0.1 và SRS v0.1; chờ trả lời các câu hỏi ở mục 5.1 | Nhóm 1 – vai trò BA/Designer/QA |
| 0.2 | 2026-11-14 | Rà soát, đối chiếu với SRS v0.2 và tài liệu 06–09: cập nhật nguồn tham chiếu (BRD v0.2, SRS v0.2); FRS-08 ghi rõ gửi tin qua kênh realtime kèm mã chống trùng và xác nhận đã lưu; FRS-15 sửa "máy chủ tăng số chưa đọc" thành tính từ mốc đã đọc, thêm quy tắc và AC-FRS15-4 cho người mới vào nhóm; FRS-13 thêm thông báo riêng cho người bị xóa hoặc tự rời nhóm; FRS-03 thêm việc tự đóng kết nối khi phiên hết hạn; FRS-17 nêu rõ dùng lại mã chống trùng; thêm mục 4.1 liên kết BR, UC, US; thêm giả định F-18 đến F-22. Không đổi mã FRS, mã màn hình, mã lỗi hay mã AC nào. | Nhóm 1 – vai trò BA/Designer/QA |
| 0.3 | 2026-11-14 | Chốt OQ-70 của `11-test-cases.md` theo `ui-design.html` bản 2.0: FRS-13 và SCR-07 đổi cách đổi tên nhóm (ô "Tên nhóm" luôn hiện cho trưởng nhóm, kèm nút "Lưu") và cách thêm thành viên (bấm vào tên trong kết quả là thêm ngay; dòng kết quả có chữ "Thêm"; người đã thuộc nhóm hiện "Đã là thành viên"). Kiểm tra phía máy chủ, thông báo và tiêu chí chấp nhận không đổi. | Nhóm 1 |
| 0.4 | 2026-11-15 | Thêm phần mở rộng **AD – Nhóm chat ẩn danh** (Could) theo [QĐ-AD], SRS v0.3: ký hiệu [QĐ-AD]; REF-03a; phạm vi và cách đánh số; màn hình SCR-10 đến SCR-17 và sơ đồ điều hướng; mục 3.8 (FRS-AD-01 đến FRS-AD-06, tiêu chí Given/When/Then gắn R-AD-xx); mục 3.9 (bảng màn hình AD); mục 3.10 (AP-AD-01 đến 10); mục 3.11 (rủi ro RR-AD-01 đến 07, gồm rủi ro đã chấp nhận của R-AD-27); mục 3.6 thêm E-AD, I-AD, câu tin hệ thống S-AD, hộp xác nhận C-AD; mục 3.7 ghi ngoại lệ TN-12; FRS-13 ghi rõ quy tắc không chuyển quyền chỉ áp dụng cho nhóm thường; truy vết mục 4, 4.1; F-23 đến F-27. Không đổi FRS-01 đến FRS-17. | Nhóm 1 – vai trò BA/Designer/QA |
