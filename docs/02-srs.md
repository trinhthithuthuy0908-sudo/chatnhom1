# 02 - Software Requirements Specification (SRS)

| Mục | Nội dung |
|---|---|
| Dự án | Ứng dụng chat nội bộ (MVP) – Nhóm 1 |
| Tệp | `docs/02-srs.md` |
| Phiên bản | 0.3 |
| Ngày | 2026-11-15 |
| Người soạn | Nhóm 1 – vai trò BA/Architect (họ tên thành viên: chưa cung cấp) |
| Người duyệt | Chưa xác định (BRD OQ-04) |
| Trạng thái | Draft – đã rà soát, đối chiếu với BRD v0.2 và các tài liệu thiết kế 06–09; chờ xác nhận các câu hỏi ở mục 5.1 và 5.2 |

> **Ký hiệu nguồn dùng trong tài liệu**
> - **[PDF]**: nội dung do đề bài của giảng viên quy định. Đây là nguồn duy nhất cho yêu cầu nghiệp vụ.
> - **[BRD]**: kế thừa từ `docs/01-brd.md` bản 0.1.
> - **[QĐ-AD]**: quyết định ngày 15/11/2026 đưa tính năng AD – Nhóm chat ẩn danh vào phạm vi (BRD bản 0.4, mục 4.2.1). Đề bài không có tính năng này.
> - **[TK]**: lựa chọn thiết kế hoặc giả định của nhóm. Đề bài không quy định nội dung này và nó chưa được giảng viên xác nhận. Mọi mục [TK] đều được liệt kê ở mục 5.3.

## 1. Mục đích

Tài liệu này chuyển các nhu cầu nghiệp vụ trong BRD thành yêu cầu phần mềm cụ thể, không mơ hồ, để:

- lập trình viên biết chính xác phải làm gì;
- người kiểm thử (QA) biết chính xác phải kiểm tra gì và thế nào là đạt;
- người nghiệm thu đối chiếu được từng yêu cầu với đề bài và với 6 bước nghiệm thu.

Mỗi yêu cầu giữ nguyên mã của đề bài (TK, CH, NH, TB). Yêu cầu phi chức năng mang mã NFR-xx. Phần mở rộng ngoài đề bài **AD – Nhóm chat ẩn danh** (bản 0.3) mang mã AD-01 đến AD-06, quy tắc R-AD-xx, đặc tả ở mục 3.9.

## 2. Nguồn tham chiếu và phạm vi

### 2.1 Nguồn tham chiếu

| Mã | Tài liệu | Tình trạng khi soạn | Cách sử dụng |
|---|---|---|---|
| REF-01 | PDF "Đề bài thực hành: Xây dựng ứng dụng chat nội bộ (MVP)", giảng viên cung cấp, 5 trang, ngày 13~14/11/2026 | Đã đọc toàn văn | Nguồn duy nhất cho yêu cầu nghiệp vụ |
| REF-02 | `docs/01-brd.md` bản 0.2, nhánh `main` | Draft, đã rà soát nội bộ | Lấy mã BR-01 đến BR-16, BO-01 đến BO-07 và các câu hỏi mở. Bản 0.2 giữ nguyên mọi mã của bản 0.1, chỉ sắp xếp lại mục (BRD mục 11). |
| REF-02a | `docs/01-brd.md` bản 0.4 | Draft | Mục 4.2.1, BR-E4, BO-08: nguồn của phần mở rộng AD [QĐ-AD] |
| REF-03 | `docs/06-erd.md`, `07-data-flow.md`, `08-high-level-design.md`, `09-detailed-design.md` bản 0.1 | Draft | **Chỉ dùng để đối chiếu** các điểm SRS mô tả ở mức cao: kênh truyền của việc gửi tin, cách tính số chưa đọc. Không lấy yêu cầu mới từ các tài liệu này. |

### 2.2 Phạm vi

- **Trong phạm vi:** 15 mã bắt buộc của MVP và các yêu cầu phi chức năng tối thiểu [PDF mục 3, 4].
- **Ghi riêng, không thuộc MVP:** các tính năng mở rộng [PDF mục 6], liệt kê ở mục 3.8 với nhãn **NOT MVP**.
- **Phần mở rộng đã đăng ký (Could):** AD – Nhóm chat ẩn danh, ngoài đề bài [QĐ-AD], đặc tả ở mục 3.9 và NFR-14 đến NFR-16. AD không thuộc 6 bước nghiệm thu và không đổi bất kỳ yêu cầu MVP nào.
- **Không có trong tài liệu này:** tên công nghệ, thư viện, cấu trúc bảng dữ liệu, danh sách API chi tiết. Các nội dung đó thuộc tài liệu thiết kế 06–09.

## 3. Nội dung chính

### 3.1 Tổng quan hệ thống

**Hệ thống là gì.** Một ứng dụng web cho phép nhân viên trong tổ chức:

- đăng ký tài khoản và đăng nhập;
- nhắn tin văn bản 1-1 hoặc theo nhóm, tin đến người nhận gần như ngay lập tức (realtime);
- xem lại lịch sử trao đổi;
- biết số tin chưa đọc.

Nguồn: [PDF mục 1, 2].

**Sơ đồ bối cảnh.** Sơ đồ dưới đây cho thấy ai tương tác với hệ thống và qua kênh nào:

```mermaid
flowchart LR
    NV["Nhân viên<br/>(trình duyệt web)"]
    TN["Trưởng nhóm<br/>(cũng là nhân viên)"]
    subgraph HT["Ứng dụng chat nội bộ"]
        API["Phần xử lý yêu cầu<br/>(kết nối mã hóa HTTPS)"]
        RT["Kênh realtime<br/>(WebSocket mã hóa WSS)"]
        DB[("Cơ sở dữ liệu<br/>tài khoản, hội thoại, tin nhắn")]
    end
    NV -- "đăng ký, đăng nhập, tải lịch sử" --> API
    TN -- "tạo nhóm, quản lý thành viên" --> API
    NV <-- "gửi / nhận tin tức thời,<br/>cập nhật số chưa đọc" --> RT
    API --> DB
    RT --> DB
```

**Người dùng hệ thống (actor):**

| Actor | Mô tả | Quyền trong MVP | Nguồn |
|---|---|---|---|
| Khách | Người chưa đăng nhập | Chỉ được đăng ký và đăng nhập | TK-01, TK-03 |
| Người dùng | Người đã đăng nhập | Dùng mọi chức năng TK, CH, TB; tạo nhóm; nhắn tin trong hội thoại mà mình là thành viên | PDF mục 3 |
| Trưởng nhóm | Người dùng đã tạo một nhóm | Ngoài quyền của người dùng: thêm, xóa thành viên và đổi tên nhóm do mình làm trưởng nhóm | NH-01, NH-03 |
| Thành viên nhóm | Người dùng thuộc một nhóm nhưng không phải trưởng nhóm | Nhắn tin trong nhóm; tự rời nhóm | NH-02, NH-03 |
| Thành viên nhóm ẩn danh | Người dùng đã đồng ý lời mời vào một nhóm ẩn danh | Nhắn tin dưới biệt danh; đề xuất mời người khác; tự rời nhóm (AD) | [QĐ-AD] |
| Trưởng nhóm ẩn danh | Người tạo nhóm ẩn danh, hoặc người được chuyển quyền | Ngoài quyền của thành viên: mời thẳng, duyệt, hủy lời mời; xóa tin; xóa toàn bộ hội thoại; xóa thành viên; chuyển quyền; giải tán (AD) | [QĐ-AD] |
| Người được mời | Người dùng có lời mời đang chờ mình đồng ý | Chỉ thấy tên nhóm; đồng ý hoặc từ chối (AD-02) | [QĐ-AD] |
| Người quản trị | Chỉ có nếu làm phần mở rộng QT-01, QT-02 | **NOT MVP**, không có trong phiên bản này | PDF mục 6.1 |

**Môi trường vận hành** [PDF mục 1, 2]:

- Ứng dụng web chạy trên Chrome, Edge, Firefox và Safari bản mới.
- Giao diện co giãn theo kích thước màn hình (responsive).
- Không có ứng dụng di động.

**Ràng buộc** [PDF mục 2, 4, 7]:

- Phần xử lý yêu cầu và kênh realtime dùng chung một hệ thống phía máy chủ.
- Tin nhắn được lưu trong cơ sở dữ liệu, không chỉ nằm trong bộ nhớ.
- Nhóm được tự chọn công nghệ, nhưng phải giải thích lựa chọn trong ghi chú thiết kế.

### 3.2 Thuật ngữ

| Thuật ngữ | Giải thích dễ hiểu |
|---|---|
| MVP | Sản phẩm khả dụng tối thiểu: phiên bản đầu, chỉ có các tính năng cốt lõi bắt buộc |
| Realtime | Tin nhắn hiện ra ở máy người nhận gần như ngay lập tức, không cần bấm tải lại trang |
| WebSocket / WSS | Kênh kết nối luôn mở giữa trình duyệt và máy chủ để đẩy tin tức thời. WSS là bản được mã hóa. |
| HTTPS | Kết nối web có mã hóa; người khác trên đường truyền không đọc trộm được |
| Băm mật khẩu (bcrypt/argon2) | Biến mật khẩu thành một chuỗi ký tự không thể đảo ngược. Hệ thống chỉ lưu chuỗi này, không lưu mật khẩu gốc. |
| Phiên đăng nhập / token | "Vé vào cửa" điện tử cấp cho người dùng sau khi đăng nhập. Vé có thời hạn và bị hủy khi đăng xuất. |
| Hội thoại | Nơi chứa các tin nhắn. Có hai loại: hội thoại 1-1 (hai người) và nhóm (nhiều người). |
| Trưởng nhóm | Người tạo nhóm chat. Đây là vai trò trong ứng dụng, không phải chức vụ trong tổ chức. |
| Tin hệ thống | Dòng thông báo tự động trong nhóm, ví dụ "A đã thêm B vào nhóm" |
| Badge | Con số nhỏ hiển thị số tin chưa đọc |
| Phân trang | Tải lịch sử thành từng đợt, mỗi đợt 50 tin, thay vì tải toàn bộ một lần |
| Unicode / chuẩn hóa NFC | Chuẩn mã hóa chữ viết quốc tế. NFC là cách thống nhất để mỗi chữ tiếng Việt có dấu (ví dụ "ệ") luôn được lưu theo một kiểu duy nhất. |
| AT-01 đến AT-06 | 6 bước nghiệm thu trong mục 5 của đề bài, định nghĩa ở mục 4.1 |
| AC | Tiêu chí chấp nhận (Acceptance Criteria): điều kiện cụ thể, kiểm tra được, để kết luận một yêu cầu đã đạt |
| E-xxx | Mã lỗi. Mỗi mã đi kèm câu thông báo hiển thị cho người dùng. |
| Nhóm ẩn danh, biệt danh, lời mời, tự xóa | Thuật ngữ của phần mở rộng AD, giải thích ở mục 3.9.1 |

### 3.3 Bảng yêu cầu chức năng MVP (15 mã bắt buộc)

Cột "Nội dung theo đề bài" chép nguyên văn từ PDF mục 3. Ưu tiên của cả 15 mã đều là **Must** (bắt buộc).

| Mã | Tên | Nội dung theo đề bài [PDF mục 3] | BR liên kết |
|---|---|---|---|
| TK-01 | Đăng ký tài khoản | Đăng ký bằng tên đăng nhập + mật khẩu + tên hiển thị. Tên đăng nhập là duy nhất trong hệ thống; báo lỗi khi trùng. | BR-01 |
| TK-02 | Quy tắc mật khẩu | Tối thiểu 8 ký tự, có chữ và số. Mật khẩu lưu dạng băm (bcrypt/argon2), tuyệt đối không lưu plaintext. | BR-01 |
| TK-03 | Đăng nhập / đăng xuất | Đăng nhập bằng tên đăng nhập + mật khẩu; phiên dùng token (JWT hoặc session) có thời hạn; đăng xuất hủy token. | BR-02 |
| TK-04 | Đổi mật khẩu | Người dùng đã đăng nhập đổi mật khẩu bằng cách nhập mật khẩu cũ + mật khẩu mới. | BR-03 |
| TK-05 | Hồ sơ cá nhân | Xem/sửa tên hiển thị. Avatar dùng ảnh mặc định hoặc chữ cái đầu (chưa cần upload ảnh). | BR-03 |
| TK-06 | Tìm người dùng | Tìm tài khoản khác theo tên đăng nhập hoặc tên hiển thị để bắt đầu chat. | BR-04 |
| CH-01 | Tạo hội thoại 1-1 | Chọn một người dùng → mở hội thoại. Nếu đã có hội thoại cũ thì mở lại, không tạo trùng. | BR-05 |
| CH-02 | Gửi / nhận tin văn bản | Realtime qua WebSocket; hỗ trợ tiếng Việt có dấu và xuống dòng; độ dài tối đa 5.000 ký tự/tin. | BR-06 |
| CH-03 | Lịch sử tin nhắn | Lưu toàn bộ lịch sử ở server; cuộn ngược để tải thêm theo trang (50 tin/lần). | BR-07 |
| CH-06 | Danh sách hội thoại | Liệt kê hội thoại theo tin mới nhất; hiển thị trích tin cuối, thời gian và số tin chưa đọc. | BR-08, BR-13 |
| NH-01 | Tạo nhóm | Đặt tên nhóm + chọn từ 2 thành viên trở lên. Người tạo mặc định là trưởng nhóm. | BR-09 |
| NH-02 | Nhắn tin nhóm | Tương tự chat 1-1; hiển thị tên + avatar người gửi cạnh mỗi tin. | BR-10 |
| NH-03 | Quản lý thành viên | Trưởng nhóm: thêm/xóa thành viên, đổi tên nhóm. Thành viên: tự rời nhóm. | BR-11 |
| NH-04 | Tin hệ thống trong nhóm | Sự kiện thêm / xóa / rời nhóm, đổi tên nhóm hiển thị thành dòng tin hệ thống trong hội thoại. | BR-12 |
| TB-01 | Badge số tin chưa đọc | Hiển thị số tin chưa đọc trên từng hội thoại và tổng số trên tab/icon ứng dụng. | BR-13 |

> Mã CH-04 và CH-05 **không** thuộc bảng này. Đề bài đã chuyển hai mã đó sang phần mở rộng (xem mục 3.8).

### 3.4 Đặc tả chi tiết từng yêu cầu chức năng

Cách đọc mỗi bảng:

- **Đầu vào:** thông tin người dùng nhập hoặc chọn.
- **Đầu ra:** kết quả hệ thống trả về hoặc hiển thị.
- **Quy tắc:** điều kiện bắt buộc.
- **Lỗi:** các trường hợp sai, kèm câu thông báo sẽ hiển thị.
- **AC:** tiêu chí chấp nhận, mỗi tiêu chí kiểm tra được bằng một thao tác cụ thể.

Các câu thông báo lỗi là đề xuất [TK]. Câu chữ cuối cùng sẽ được chốt ở `03-frs.md` và `10-ui-ux.md`.

#### TK-01 – Đăng ký tài khoản

| Thuộc tính | Nội dung |
|---|---|
| Actor | Khách |
| Đầu vào | Tên đăng nhập; mật khẩu; tên hiển thị [PDF] |
| Đầu ra | Tài khoản mới được tạo, kèm thông báo "Đăng ký thành công. Vui lòng đăng nhập." Người dùng sau đó tự đăng nhập theo TK-03 [PDF mục 1: "tự đăng nhập"]. |
| Quy tắc | R1. Tên đăng nhập là duy nhất trong toàn hệ thống [PDF].<br>R2. Tên đăng nhập dài 3–30 ký tự, chỉ gồm chữ thường không dấu a–z, chữ số 0–9, dấu chấm và dấu gạch dưới. So sánh trùng không phân biệt hoa thường: "An.Nguyen" và "an.nguyen" bị coi là trùng [TK, OQ-09].<br>R3. Tên hiển thị dài 1–50 ký tự sau khi bỏ khoảng trắng ở hai đầu; có dấu tiếng Việt; được phép trùng với người khác [TK].<br>R4. Mật khẩu phải đạt TK-02. |
| Lỗi | E-TK01-01 "Tên đăng nhập đã tồn tại, vui lòng chọn tên khác."<br>E-TK01-02 "Tên đăng nhập phải dài 3–30 ký tự, chỉ gồm chữ thường không dấu, số, dấu chấm hoặc gạch dưới." [TK]<br>E-TK01-03 "Vui lòng nhập tên hiển thị (tối đa 50 ký tự)." [TK]<br>Lỗi mật khẩu: theo TK-02. |
| AC | AC-TK01-1. Nhập "an.nguyen" / "matkhau123" / "An Nguyễn" → tạo được 1 tài khoản và hiện thông báo thành công.<br>AC-TK01-2. Đăng ký lần nữa bằng "AN.NGUYEN" → hiện E-TK01-01; số tài khoản trong hệ thống không tăng.<br>AC-TK01-3. Tên đăng nhập "an nguyen" (có khoảng trắng) → hiện E-TK01-02. |

#### TK-02 – Quy tắc mật khẩu

| Thuộc tính | Nội dung |
|---|---|
| Actor | Khách (khi đăng ký); người dùng (khi đổi mật khẩu ở TK-04) |
| Đầu vào | Mật khẩu |
| Đầu ra | Mật khẩu hợp lệ thì được băm rồi lưu; mật khẩu không hợp lệ thì bị từ chối |
| Quy tắc | R1. Mật khẩu có tối thiểu 8 ký tự, gồm ít nhất 1 chữ cái và ít nhất 1 chữ số [PDF].<br>R2. Chỉ lưu giá trị đã băm bằng bcrypt hoặc argon2; tuyệt đối không lưu mật khẩu gốc ở bất kỳ đâu, kể cả nhật ký hệ thống [PDF].<br>R3. Áp dụng cùng một quy tắc cho cả TK-01 và TK-04 [TK]. |
| Lỗi | E-TK02-01 "Mật khẩu phải có ít nhất 8 ký tự, gồm cả chữ và số." |
| AC | AC-TK02-1. "abc12345" được chấp nhận. Ba mật khẩu sau đều bị từ chối với E-TK02-01: "abcdefgh" (không có số), "12345678" (không có chữ), "abc1234" (chỉ 7 ký tự).<br>AC-TK02-2. Kiểm tra trực tiếp dữ liệu đã lưu: không có bản ghi nào chứa chuỗi "abc12345"; giá trị lưu có định dạng của bcrypt hoặc argon2.<br>AC-TK02-3. Kiểm tra nhật ký hệ thống sau khi đăng ký: không xuất hiện mật khẩu gốc. |

#### TK-03 – Đăng nhập / đăng xuất

| Thuộc tính | Nội dung |
|---|---|
| Actor | Khách (khi đăng nhập); người dùng (khi đăng xuất) |
| Đầu vào | Tên đăng nhập và mật khẩu (khi đăng nhập); thao tác bấm "Đăng xuất" |
| Đầu ra | Đăng nhập thành công thì người dùng được cấp phiên có thời hạn và chuyển tới màn hình danh sách hội thoại. Đăng xuất thì phiên bị hủy và người dùng quay về màn hình đăng nhập. |
| Quy tắc | R1. Phiên có thời hạn [PDF]. Thời hạn tạm định là 8 giờ kể từ lúc đăng nhập, không tự gia hạn [TK, OQ-06].<br>R2. Đăng xuất làm phiên mất hiệu lực **ở phía máy chủ**: dùng lại phiên cũ thì bị từ chối [PDF].<br>R3. Phiên hết hạn hoặc đã hủy thì mọi thao tác và kết nối realtime đều bị từ chối; người dùng được đưa về màn hình đăng nhập [TK].<br>R4. Thông báo khi đăng nhập sai không nói rõ sai tên đăng nhập hay sai mật khẩu [TK]. |
| Lỗi | E-TK03-01 "Tên đăng nhập hoặc mật khẩu không đúng."<br>E-TK03-02 "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại." |
| AC | AC-TK03-1. Nhập đúng thông tin → vào được màn hình danh sách hội thoại.<br>AC-TK03-2. Sai mật khẩu → hiện E-TK03-01; không có phiên nào được cấp.<br>AC-TK03-3. Lưu lại phiên trước khi đăng xuất. Sau khi đăng xuất, dùng phiên đó để đọc tin → bị từ chối trong 100% số lần thử.<br>AC-TK03-4. Sau khi phiên hết hạn (kiểm tra bằng cách cấu hình thời hạn ngắn trong môi trường thử) → mọi thao tác bị từ chối và hiện E-TK03-02. |

#### TK-04 – Đổi mật khẩu

| Thuộc tính | Nội dung |
|---|---|
| Actor | Người dùng |
| Đầu vào | Mật khẩu cũ; mật khẩu mới [PDF] |
| Đầu ra | Thông báo "Đổi mật khẩu thành công." Từ lần đăng nhập sau phải dùng mật khẩu mới. |
| Quy tắc | R1. Chỉ người đã đăng nhập mới đổi được, và chỉ đổi mật khẩu của chính mình [PDF].<br>R2. Mật khẩu cũ phải đúng.<br>R3. Mật khẩu mới phải đạt TK-02.<br>R4. Phiên hiện tại vẫn giữ nguyên sau khi đổi. MVP không bắt buộc hủy các phiên khác [TK]. |
| Lỗi | E-TK04-01 "Mật khẩu cũ không đúng."<br>Mật khẩu mới không hợp lệ: E-TK02-01. |
| AC | AC-TK04-1. Mật khẩu cũ đúng và mật khẩu mới hợp lệ → hiện thông báo thành công. Sau đó đăng nhập bằng mật khẩu mới thì được; bằng mật khẩu cũ thì hiện E-TK03-01.<br>AC-TK04-2. Mật khẩu cũ sai → hiện E-TK04-01; mật khẩu không bị thay đổi. |

#### TK-05 – Hồ sơ cá nhân

| Thuộc tính | Nội dung |
|---|---|
| Actor | Người dùng |
| Đầu vào | Tên hiển thị mới |
| Đầu ra | Hồ sơ gồm tên đăng nhập (chỉ xem, không sửa được), tên hiển thị và ảnh đại diện (avatar) |
| Quy tắc | R1. Người dùng xem và sửa được tên hiển thị của mình [PDF].<br>R2. Avatar là chữ cái đầu của tên hiển thị hoặc ảnh mặc định; MVP không có chức năng tải ảnh lên [PDF].<br>R3. Tên hiển thị theo quy tắc R3 của TK-01 [TK].<br>R4. Tên mới hiển thị ở mọi nơi (danh sách hội thoại, tin nhóm) từ lần tải dữ liệu tiếp theo [TK]. |
| Lỗi | E-TK01-03 (tên hiển thị rỗng hoặc quá 50 ký tự) |
| AC | AC-TK05-1. Đổi "An Nguyễn" thành "Nguyễn Văn An" → hồ sơ hiện tên mới. Người khác tải lại danh sách hội thoại thì thấy tên mới.<br>AC-TK05-2. Avatar của "Nguyễn Văn An" hiển thị chữ "N"; không có nút tải ảnh lên. |

#### TK-06 – Tìm người dùng

| Thuộc tính | Nội dung |
|---|---|
| Actor | Người dùng |
| Đầu vào | Từ khóa tìm kiếm |
| Đầu ra | Danh sách tài khoản khớp từ khóa (tên hiển thị, tên đăng nhập, avatar), mỗi tài khoản có nút bắt đầu chat |
| Quy tắc | R1. Tìm theo tên đăng nhập **hoặc** tên hiển thị [PDF].<br>R2. Không phân biệt hoa thường [PDF mục 4].<br>R3. Tìm theo kiểu "chứa chuỗi", từ khóa tối thiểu 2 ký tự, trả về tối đa 20 kết quả [TK].<br>R4. Có phân biệt dấu tiếng Việt: gõ "an" không ra "Ân" [TK, OQ-08].<br>R5. Không trả về chính người đang tìm [TK, OQ-14]. |
| Lỗi | E-TK06-01 "Vui lòng nhập ít nhất 2 ký tự." [TK]<br>Không có kết quả: hiện "Không tìm thấy người dùng phù hợp." (đây là thông báo, không phải lỗi) |
| AC | AC-TK06-1. Tìm "NGUYỄN" → ra tài khoản có tên hiển thị "Nguyễn Văn An".<br>AC-TK06-2. Tìm "AN.NG" → ra tài khoản "an.nguyen".<br>AC-TK06-3. Người dùng "an.nguyen" tìm "an.nguyen" → không thấy chính mình trong kết quả. |

#### CH-01 – Tạo hội thoại 1-1

| Thuộc tính | Nội dung |
|---|---|
| Actor | Người dùng |
| Đầu vào | Một người dùng khác, được chọn từ kết quả tìm kiếm (TK-06) |
| Đầu ra | Màn hình hội thoại 1-1 giữa hai người |
| Quy tắc | R1. Nếu hai người đã có hội thoại thì mở lại đúng hội thoại đó; không tạo hội thoại thứ hai [PDF].<br>R2. Mỗi cặp người dùng chỉ có duy nhất một hội thoại 1-1, bất kể ai mở trước [TK, suy từ PDF].<br>R3. Không tạo được hội thoại 1-1 với chính mình [TK, OQ-14].<br>R4. Hội thoại chỉ hiện trong danh sách (CH-06) của người kia sau khi có tin đầu tiên [TK]. |
| Lỗi | E-CH01-01 "Không thể tạo hội thoại với chính mình." [TK] |
| AC | AC-CH01-1. A mở chat với B hai lần liên tiếp → cả hai lần vào cùng một hội thoại; tổng số hội thoại 1-1 giữa A và B là 1.<br>AC-CH01-2. Sau khi A đã nhắn cho B, B chọn A từ kết quả tìm kiếm → mở đúng hội thoại cũ, thấy tin A đã gửi. |

#### CH-02 – Gửi / nhận tin văn bản

| Thuộc tính | Nội dung |
|---|---|
| Actor | Người dùng là thành viên của hội thoại |
| Đầu vào | Nội dung tin văn bản |
| Đầu ra | Tin hiện ngay ở người gửi và được đẩy realtime qua kênh WebSocket mã hóa (WSS) tới người nhận đang trực tuyến; tin được lưu ở máy chủ. Người nhận không trực tuyến sẽ thấy tin ở lần mở ứng dụng tiếp theo (CH-03, CH-06). |
| Quy tắc | R1. Tin được gửi và nhận realtime qua WebSocket [PDF].<br>R2. Hỗ trợ tiếng Việt có dấu và xuống dòng; hiển thị đúng nguyên văn [PDF].<br>R3. Tối đa 5.000 ký tự mỗi tin [PDF]. Độ dài được đếm theo số ký tự Unicode sau khi chuẩn hóa NFC [TK].<br>R4. Không gửi được tin rỗng hoặc tin chỉ gồm khoảng trắng và xuống dòng [TK].<br>R5. Chỉ thành viên của hội thoại mới gửi được tin vào hội thoại đó (NFR-04).<br>R6. Mỗi tin lưu người gửi và thời điểm máy chủ nhận tin; thứ tự tin là thứ tự máy chủ ghi nhận tin [TK]. |
| Lỗi | E-CH02-01 "Tin nhắn vượt quá 5.000 ký tự." Giao diện chặn ngay khi nhập; máy chủ cũng kiểm tra lại.<br>Không gửi được (mất kết nối, hoặc không nhận được xác nhận đã lưu của máy chủ): tin hiện nhãn "Gửi lỗi" kèm nút "Gửi lại" (NFR-13, FRS-17). Trường hợp này không dùng câu thông báo riêng, nên mã E-CH02-02 của bản 0.1 đã bỏ.<br>E-CH02-03 "Không tìm thấy hội thoại hoặc bạn không có quyền truy cập." (dùng chung cho mọi trường hợp không có quyền) |
| AC | AC-CH02-1. A gửi "Chào bạn, hôm nay họp lúc 9 giờ nhé! Tiếng Việt: ắ ặ ỗ ữ ỹ" kèm 1 lần xuống dòng → B thấy đúng từng ký tự, đúng chỗ xuống dòng.<br>AC-CH02-2. Đo theo cách ở NFR-05: mỗi tin đến B trong dưới 2 giây.<br>AC-CH02-3. Tin đúng 5.000 ký tự gửi được; tin 5.001 ký tự bị chặn với E-CH02-01.<br>AC-CH02-4. Tin chỉ gồm khoảng trắng → không gửi được. |

#### CH-03 – Lịch sử tin nhắn

| Thuộc tính | Nội dung |
|---|---|
| Actor | Người dùng là thành viên của hội thoại |
| Đầu vào | Thao tác mở hội thoại; thao tác cuộn lên đầu danh sách tin |
| Đầu ra | Khi mở hội thoại: 50 tin gần nhất. Mỗi lần cuộn lên đầu: tải thêm tối đa 50 tin cũ hơn. Khi hết tin thì báo "Đã hiển thị toàn bộ tin nhắn." |
| Quy tắc | R1. Toàn bộ lịch sử được lưu ở máy chủ [PDF].<br>R2. Mỗi lần tải đúng tối đa 50 tin [PDF].<br>R3. Tin hiển thị từ cũ đến mới, tin mới nhất ở dưới cùng [TK].<br>R4. Các đợt tải nối tiếp nhau không trùng tin và không thiếu tin, kể cả khi có tin mới đến trong lúc đang cuộn [TK].<br>R5. Chỉ thành viên hiện tại của hội thoại mới xem được lịch sử (NFR-04, OQ-12). |
| Lỗi | E-CH02-03 (không có quyền)<br>E-CH03-01 "Không tải được tin nhắn. Vui lòng thử lại." [TK] |
| AC | AC-CH03-1. Hội thoại có 120 tin: mở ra thấy tin 71–120; cuộn lần 1 thấy thêm tin 21–70; cuộn lần 2 thấy thêm tin 1–20 và dòng "Đã hiển thị toàn bộ tin nhắn."<br>AC-CH03-2. Đối chiếu: tổng số tin hiển thị là 120, không có tin trùng.<br>AC-CH03-3. Đăng xuất rồi đăng nhập lại (AT-05) → vẫn đủ 120 tin. |

#### CH-06 – Danh sách hội thoại

| Thuộc tính | Nội dung |
|---|---|
| Actor | Người dùng |
| Đầu vào | Mở ứng dụng sau khi đăng nhập |
| Đầu ra | Danh sách các hội thoại 1-1 và nhóm mà người dùng là thành viên. Mỗi dòng gồm: tên (tên hiển thị của người kia, hoặc tên nhóm), avatar, trích đoạn tin cuối, thời gian của tin cuối và số tin chưa đọc. |
| Quy tắc | R1. Xếp theo tin mới nhất ở trên cùng [PDF].<br>R2. Danh sách cập nhật realtime khi có tin mới: hội thoại có tin mới nhảy lên đầu, số chưa đọc tăng [TK].<br>R3. Trích đoạn tin cuối được cắt ngắn nếu quá dài; độ dài cắt do `10-ui-ux.md` quyết định [TK].<br>R4. Nhóm mới tạo xuất hiện ngay ở mọi thành viên, xếp theo thời điểm tạo cho đến khi có tin đầu tiên [TK].<br>R5. Không hiện hội thoại mà người dùng không còn là thành viên [TK, OQ-12]. |
| Lỗi | Danh sách trống: hiện "Chưa có cuộc trò chuyện nào. Hãy tìm đồng nghiệp để bắt đầu." (thông báo, không phải lỗi) |
| AC | AC-CH06-1. B gửi tin cho A sau khi C đã gửi → trong danh sách của A, hội thoại với B nằm trên hội thoại với C.<br>AC-CH06-2. Mỗi dòng hiển thị đúng trích đoạn tin cuối, thời gian và số chưa đọc, khớp với dữ liệu thực tế. |

#### NH-01 – Tạo nhóm

| Thuộc tính | Nội dung |
|---|---|
| Actor | Người dùng (sẽ trở thành trưởng nhóm) |
| Đầu vào | Tên nhóm; danh sách thành viên chọn từ tìm kiếm người dùng |
| Đầu ra | Nhóm mới; người tạo là trưởng nhóm; nhóm hiện trong danh sách hội thoại của mọi thành viên |
| Quy tắc | R1. Bắt buộc đặt tên nhóm và chọn từ 2 thành viên trở lên [PDF].<br>R2. "2 thành viên" được hiểu là 2 người **khác** người tạo, nên nhóm có tối thiểu 3 người [TK, BRD OQ-01].<br>R3. Người tạo mặc định là trưởng nhóm [PDF].<br>R4. Tên nhóm dài 1–100 ký tự sau khi bỏ khoảng trắng hai đầu; có dấu tiếng Việt; được trùng với nhóm khác [TK].<br>R5. Không chọn trùng một người hai lần; không được chọn chính mình [TK].<br>R6. Không bắt buộc tạo tin hệ thống khi lập nhóm, vì NH-04 không liệt kê sự kiện này [TK]. |
| Lỗi | E-NH01-01 "Vui lòng nhập tên nhóm (tối đa 100 ký tự)."<br>E-NH01-02 "Vui lòng chọn ít nhất 2 thành viên." |
| AC | AC-NH01-1. A tạo nhóm "Phòng Kế hoạch" với B và C → nhóm có 3 thành viên, A là trưởng nhóm; nhóm hiện trong danh sách của A, B và C.<br>AC-NH01-2. A chỉ chọn B → hiện E-NH01-02; nhóm không được tạo.<br>AC-NH01-3. Bỏ trống tên nhóm → hiện E-NH01-01. |

#### NH-02 – Nhắn tin nhóm

| Thuộc tính | Nội dung |
|---|---|
| Actor | Thành viên nhóm, kể cả trưởng nhóm |
| Đầu vào | Nội dung tin văn bản |
| Đầu ra | Tin đến realtime tới mọi thành viên hiện tại của nhóm; mỗi tin hiển thị tên hiển thị và avatar của người gửi |
| Quy tắc | R1. Áp dụng đủ các quy tắc của CH-02 và CH-03: realtime, tiếng Việt, 5.000 ký tự, 50 tin mỗi lần tải [PDF: "Tương tự chat 1-1"].<br>R2. Mỗi tin hiển thị tên và avatar người gửi bên cạnh [PDF].<br>R3. Chỉ thành viên hiện tại của nhóm mới gửi và nhận được tin [TK, OQ-12]. |
| Lỗi | Như CH-02 (E-CH02-01, E-CH02-03; nhãn "Gửi lỗi" kèm nút "Gửi lại") |
| AC | AC-NH02-1. Trong nhóm A, B, C: A gửi một tin → B và C đều nhận được trong dưới 2 giây (đo theo NFR-05); cạnh tin có tên và avatar của A.<br>AC-NH02-2. D không thuộc nhóm → không nhận được tin và không mở được hội thoại nhóm (E-CH02-03). |

#### NH-03 – Quản lý thành viên

| Thuộc tính | Nội dung |
|---|---|
| Actor | Trưởng nhóm (thêm, xóa thành viên, đổi tên nhóm); thành viên (rời nhóm) |
| Đầu vào | Người cần thêm hoặc xóa; tên nhóm mới; thao tác bấm "Rời nhóm" |
| Đầu ra | Danh sách thành viên hoặc tên nhóm được cập nhật cho mọi thành viên; mỗi thay đổi sinh một tin hệ thống (NH-04) |
| Quy tắc | R1. Chỉ trưởng nhóm được thêm, xóa thành viên và đổi tên nhóm [PDF].<br>R2. Thành viên được tự rời nhóm [PDF].<br>R3. Trưởng nhóm không có thao tác rời nhóm và không tự xóa mình; MVP không có chuyển quyền trưởng nhóm [TK, BRD OQ-02]. Quy tắc này **chỉ áp dụng cho nhóm thường** và không đổi khi có AD; nhóm ẩn danh có chuyển quyền và giải tán riêng (AD-06, mục 3.9).<br>R4. Chỉ thêm được tài khoản đã tồn tại và chưa ở trong nhóm [TK].<br>R5. Sau khi nhóm đã tạo, việc xóa hoặc rời không bị giới hạn số người tối thiểu; nhóm có thể chỉ còn trưởng nhóm [TK].<br>R6. Người bị xóa hoặc đã rời mất quyền xem toàn bộ hội thoại nhóm, kể cả tin cũ. Người mới được thêm xem được toàn bộ lịch sử. Tức là quyền xem luôn tính theo danh sách thành viên hiện tại [TK, OQ-12].<br>R7. Tên nhóm mới theo quy tắc R4 của NH-01. |
| Lỗi | E-NH03-01 "Bạn không có quyền thực hiện thao tác này." (người không phải trưởng nhóm thử thêm, xóa hoặc đổi tên)<br>E-NH03-02 "Người này đã là thành viên của nhóm."<br>Tên nhóm không hợp lệ: E-NH01-01. |
| AC | AC-NH03-1. Trưởng nhóm A thêm D → D thấy nhóm trong danh sách và đọc được lịch sử; cả nhóm thấy tin hệ thống.<br>AC-NH03-2. A xóa D → D không còn thấy nhóm. Khi D thử mở hội thoại nhóm bằng đường dẫn cũ → hiện E-CH02-03.<br>AC-NH03-3. Thành viên B thử xóa C → hiện E-NH03-01; danh sách thành viên không đổi.<br>AC-NH03-4. B bấm "Rời nhóm" → B không còn trong danh sách thành viên và không đọc được hội thoại nhóm. |

#### NH-04 – Tin hệ thống trong nhóm

| Thuộc tính | Nội dung |
|---|---|
| Actor | Hệ thống (tự sinh khi có sự kiện) |
| Đầu vào | Sự kiện thêm, xóa, rời nhóm hoặc đổi tên nhóm (NH-03) |
| Đầu ra | Một dòng tin hệ thống trong hội thoại nhóm, hiển thị khác với tin thường. Nội dung đề xuất [TK]:<br>• "A đã thêm D vào nhóm"<br>• "A đã xóa D khỏi nhóm"<br>• "B đã rời nhóm"<br>• "A đã đổi tên nhóm thành “Tên mới”" |
| Quy tắc | R1. Đủ 4 loại sự kiện: thêm, xóa, rời, đổi tên [PDF].<br>R2. Mỗi sự kiện sinh đúng 1 tin hệ thống, được lưu vĩnh viễn trong lịch sử và đẩy realtime tới các thành viên hiện tại [TK].<br>R3. Tin hệ thống không tính vào số tin chưa đọc [TK, OQ-15].<br>R4. Người dùng không tự gửi được tin hệ thống [TK]. |
| Lỗi | Không có lỗi phía người dùng |
| AC | AC-NH04-1. Thực hiện lần lượt: thêm D, xóa D, B rời nhóm, đổi tên nhóm → xuất hiện đúng 4 tin hệ thống, đúng thứ tự và đúng tên người.<br>AC-NH04-2. Đăng xuất rồi đăng nhập lại → 4 tin hệ thống vẫn còn trong lịch sử. |

#### TB-01 – Badge số tin chưa đọc

| Thuộc tính | Nội dung |
|---|---|
| Actor | Người dùng |
| Đầu vào | Tin mới đến; thao tác mở hội thoại |
| Đầu ra | Số tin chưa đọc trên từng hội thoại; tổng số tin chưa đọc trên tiêu đề tab trình duyệt và trên biểu tượng ứng dụng trong giao diện |
| Quy tắc | R1. Hiển thị số chưa đọc trên từng hội thoại và tổng số trên tab/icon [PDF].<br>R2. "Đã đọc": khi người dùng mở một hội thoại và hội thoại đó đang hiển thị (đang mở **và** tab trình duyệt đang được chọn, xem FRS-15), mọi tin trong hội thoại được tính là đã đọc; tin đến trong lúc đang hiển thị cũng được tính là đã đọc ngay [TK, OQ-07].<br>R3. Tin của chính mình và tin hệ thống không tính vào số chưa đọc [TK, OQ-15].<br>R4. Máy chủ lưu "mốc đã đọc" của từng người trong từng hội thoại và tính số chưa đọc từ mốc đó, nên đăng nhập trên trình duyệt khác vẫn đúng [TK; cách tính ở `06-erd.md` mục 3.6].<br>R5. Tổng số bằng tổng số chưa đọc của các hội thoại; trên 99 thì hiển thị "99+" [TK].<br>R6. Số chưa đọc cập nhật realtime, không cần tải lại trang [TK].<br>R7. Người vừa được thêm vào nhóm xem được toàn bộ lịch sử (NH-03 R6), nhưng các tin có trước lúc họ vào nhóm **không** tính là chưa đọc [TK, OQ-68]. |
| Lỗi | Không có lỗi phía người dùng |
| AC | AC-TB01-1. A gửi 3 tin cho B trong lúc B đang ở hội thoại khác → hội thoại với A hiện badge 3 và tổng tăng thêm 3, không cần tải lại trang.<br>AC-TB01-2. B mở hội thoại với A → badge của hội thoại đó về 0 và tổng giảm đúng 3.<br>AC-TB01-3. B đăng xuất rồi đăng nhập lại → số chưa đọc vẫn đúng như trước khi đăng xuất.<br>AC-TB01-4. Nhóm đã có 10 tin; trưởng nhóm thêm D vào nhóm → badge của nhóm ở máy D là 0. Tin hệ thống về việc thêm D cũng không làm tăng badge. |

### 3.5 Quy tắc chung cho mọi chức năng

| Mã | Quy tắc | Nguồn |
|---|---|---|
| GR-01 | Mọi thao tác, trừ đăng ký và đăng nhập, đều yêu cầu phiên còn hiệu lực | PDF (TK-03); [TK] về phạm vi áp dụng |
| GR-02 | Máy chủ kiểm tra quyền ở **mọi** yêu cầu đọc hoặc ghi tin nhắn và thông tin hội thoại, không chỉ dựa vào việc giao diện ẩn nút bấm | PDF mục 4 (bảo mật) |
| GR-03 | Mọi trường hợp không có quyền với một hội thoại, hoặc hội thoại không tồn tại, đều dùng chung một thông báo E-CH02-03, để không tiết lộ hội thoại có tồn tại hay không | [TK] |
| GR-04 | Mọi văn bản (tên, tin nhắn) được chuẩn hóa Unicode NFC trước khi lưu và trước khi so sánh hoặc tìm kiếm | [TK] để đáp ứng PDF mục 4 (Unicode) |
| GR-05 | Thời gian hiển thị theo giờ Việt Nam (UTC+7) | [TK] |
| GR-06 | Mọi thông báo và nhãn trên giao diện bằng tiếng Việt | PDF mục 4 (ngôn ngữ) |

### 3.6 Yêu cầu phi chức năng (NFR)

| Mã | Nhóm | Yêu cầu | Cách kiểm chứng | Nguồn |
|---|---|---|---|---|
| NFR-01 | Bảo mật | Mọi kết nối dùng HTTPS; kênh realtime dùng WSS | Mở ứng dụng ở môi trường nghiệm thu: thanh địa chỉ hiển thị kết nối an toàn; công cụ nhà phát triển của trình duyệt cho thấy kênh realtime dùng "wss://". Không có yêu cầu nào đi qua "http://" hoặc "ws://". | PDF mục 4 |
| NFR-02 | Bảo mật | Mật khẩu được băm bằng bcrypt hoặc argon2; không lưu và không ghi nhật ký mật khẩu gốc | Theo AC-TK02-2 và AC-TK02-3 | PDF TK-02, mục 4 |
| NFR-03 | Bảo mật | Phiên có thời hạn; đăng xuất làm phiên mất hiệu lực ở máy chủ | Theo AC-TK03-3 và AC-TK03-4 | PDF TK-03, mục 4 |
| NFR-04 | Bảo mật | Người không thuộc hội thoại không đọc được, không gửi được tin và không nhận được tin realtime của hội thoại đó | AT-06. Ngoài ra, thử truy cập trực tiếp bằng mã hội thoại (không qua giao diện) bằng tài khoản ngoài cuộc → 100% bị từ chối | PDF mục 4, mục 5 bước 6 |
| NFR-05 | Hiệu năng | Tin đến người nhận trong dưới 2 giây (mạng nội bộ) | Đo từ lúc người gửi bấm "Gửi" đến lúc tin hiện trên màn hình người nhận, ở môi trường nghiệm thu, tối thiểu 20 tin, cả 1-1 và nhóm. Đạt khi **mọi** lần đo đều dưới 2 giây [TK về cách đo]. Kết quả phải là số đo thật, ghi vào `12-test-reports.md`. | PDF mục 4 |
| NFR-06 | Hiệu năng | Mở hội thoại và hiển thị 50 tin gần nhất trong dưới 1,5 giây | Đo từ lúc bấm vào hội thoại đến lúc 50 tin hiển thị xong, với hội thoại có ít nhất 50 tin, tối thiểu 10 lần. Đạt khi mọi lần đều dưới 1,5 giây [TK về cách đo]. | PDF mục 4 |
| NFR-07 | Dữ liệu | Tin nhắn không mất khi khởi động lại dịch vụ; dữ liệu lưu trong cơ sở dữ liệu, không chỉ trong bộ nhớ, **trừ tin nhóm ẩn danh tự xóa theo AD-04** (R-AD-17 đến R-AD-19). Tin ẩn danh chưa hết hạn vẫn phải còn sau khi khởi động lại. | Ghi lại số tin của một hội thoại → khởi động lại dịch vụ phía máy chủ → mở lại hội thoại: số tin và nội dung không đổi | PDF mục 4 |
| NFR-08 | Ngôn ngữ | Xử lý đúng Unicode tiếng Việt khi nhập, lưu, hiển thị và tìm kiếm | Dùng bộ dữ liệu thử có đủ 5 dấu thanh, các chữ ă, â, đ, ê, ô, ơ, ư, và chữ hoa có dấu → hiển thị đúng ở người nhận và sau khi tải lại | PDF mục 4 |
| NFR-09 | Ngôn ngữ | Tìm kiếm không phân biệt hoa thường | Theo AC-TK06-1 và AC-TK06-2 | PDF mục 4 |
| NFR-10 | Tương thích | Chạy tốt trên Chrome, Edge, Firefox và Safari bản mới | Chạy AT-01 đến AT-06 trên cả 4 trình duyệt. "Bản mới" được hiểu là bản ổn định mới nhất tại thời điểm kiểm thử [TK]. | PDF mục 2 |
| NFR-11 | Giao diện | Responsive: dùng được trên nhiều kích cỡ màn hình | Kiểm tra ở 3 độ rộng màn hình là 360 px (điện thoại), 768 px (máy tính bảng) và 1366 px (máy tính) [TK]: không có nội dung bị che, không phải cuộn ngang, đủ thao tác gửi tin và mở danh sách hội thoại | PDF mục 2 |
| NFR-12 | Ngôn ngữ | Giao diện tiếng Việt | Rà toàn bộ màn hình: mọi nhãn, nút và thông báo đều bằng tiếng Việt | PDF mục 4 |
| NFR-14 | Ẩn danh (AD, Could) | Trong nhóm ẩn danh, dữ liệu máy chủ trả về và nội dung tin hệ thống không chứa mã người dùng, tên đăng nhập hay tên hiển thị của người khác, trừ màn hình duyệt lời mời của trưởng nhóm (R-AD-08, R-AD-14, R-AD-27) | Kiểm thử tự động duyệt toàn bộ phản hồi và sự kiện của AD, tìm tên đăng nhập, tên hiển thị và mã người dùng của các thành viên khác → không tìm thấy | [QĐ-AD] |
| NFR-15 | Dữ liệu (AD, Could) | Tin ẩn danh hết hạn không bao giờ được trả về và bị xóa khỏi cơ sở dữ liệu (R-AD-18, R-AD-19) | Kiểm thử tự động dùng đồng hồ giả: sau 15 phút tin không còn trong kết quả đọc; sau một thao tác với nhóm, tin không còn trong cơ sở dữ liệu | [QĐ-AD] |
| NFR-16 | Bảo mật (AD, Could) | Nhật ký hệ thống không chứa nội dung tin, tên nhóm hay biệt danh kèm mã người dùng (R-AD-15) | Kiểm thử tự động bắt toàn bộ nhật ký trong một kịch bản AD đầy đủ, tìm nội dung tin, tên nhóm, biệt danh → không tìm thấy | [QĐ-AD] |
| NFR-13 | Khả dụng (**khuyến khích, ưu tiên Should**) | Mất mạng thì tự kết nối lại; tin gửi lỗi cho phép gửi lại | Ngắt mạng rồi bật lại: ứng dụng tự kết nối lại mà không cần tải lại trang; tin gửi lỗi có nút "Gửi lại" | PDF mục 4 (ghi rõ là "khuyến khích") |

### 3.7 Giao diện ngoài (mức cao)

| Giao diện | Mô tả | Nguồn |
|---|---|---|
| Giao diện người dùng | Ứng dụng web tiếng Việt, responsive. Gồm các màn hình: đăng ký, đăng nhập, danh sách hội thoại, hội thoại, tìm người dùng, tạo nhóm, quản lý nhóm, hồ sơ, đổi mật khẩu. Chi tiết ở `10-ui-ux.md`. | PDF mục 2, 3; danh sách màn hình [TK] |
| Giao diện xử lý yêu cầu (API, qua HTTPS) | Dùng cho các thao tác theo yêu cầu: đăng ký, đăng nhập, đăng xuất, đổi mật khẩu, hồ sơ, tìm kiếm, tạo hoặc mở hội thoại, danh sách hội thoại, tải lịch sử, quản lý nhóm, đánh dấu đã đọc, tải bù dữ liệu sau khi kết nối lại. **Không** dùng để gửi tin, **trừ** tin nhóm ẩn danh (R-AD-22: gửi được cả qua kênh realtime và qua API). Đặc tả chi tiết ở `09-detailed-design.md`. | PDF mục 2 ("Backend API"); việc chia kênh [TK] |
| Kênh realtime (WebSocket, qua WSS) | Trình duyệt **gửi tin mới** lên máy chủ và nhận lại xác nhận đã lưu [TK; `08-high-level-design.md` mục 3.4.1]. Máy chủ đẩy tới trình duyệt: tin mới, tin hệ thống, cập nhật số chưa đọc, thay đổi thành viên hoặc tên nhóm, thông báo bị xóa khỏi nhóm, thông báo phiên đã kết thúc. Kết nối yêu cầu phiên còn hiệu lực. | PDF CH-02 ("Realtime qua WebSocket"); nội dung các sự kiện [TK] |

### 3.8 Tính năng mở rộng – NOT MVP

Đề bài chỉ cho làm các tính năng dưới đây **sau khi** phần bắt buộc đã chạy đúng [PDF mục 6]. Nhóm hiện chưa đăng ký gói nào [BRD OQ-03]. Các mã này **không** được đặc tả chi tiết, **không** có tiêu chí chấp nhận và **không** thuộc phạm vi nghiệm thu MVP.

| Mã | Tên | Gói | Trạng thái |
|---|---|---|---|
| CH-04 | Trạng thái tin nhắn | A | NOT MVP |
| CH-05 | Trạng thái online | A | NOT MVP |
| NH-05 | Đã xem trong nhóm | A | NOT MVP |
| TB-03 | Thông báo trên web | A | NOT MVP |
| QT-01 | Quản trị tài khoản | A | NOT MVP |
| QT-02 | Thống kê cơ bản | A | NOT MVP |
| TN-01 đến TN-07 | Emoji, reaction, đính kèm file, gửi ảnh, paste/kéo-thả ảnh, trả lời trích dẫn, chỉ báo đang gõ | B | NOT MVP |
| TK-07 đến TK-11 | Email và quên mật khẩu | C | NOT MVP |
| TN-10, TN-11, TN-13, TN-14 | Sửa tin, thu hồi tin, đồng bộ và kiểm toán | C | NOT MVP |
| TN-12 | Trưởng nhóm gỡ tin | C | NOT MVP với hội thoại 1-1 và nhóm thường. **Chỉ áp dụng cho nhóm ẩn danh** (R-AD-24, mục 3.9) [QĐ-AD] |
| AD-01 đến AD-06 | Nhóm chat ẩn danh (ngoài đề bài) | D | **Could – đã đăng ký** [QĐ-AD]; đặc tả ở mục 3.9 |

### 3.9 Phần mở rộng AD – Nhóm chat ẩn danh (Could) [QĐ-AD]

#### 3.9.1 Tổng quan

Nhóm chat ẩn danh phục vụ **giải trí** [BRD mục 4.2.1; BR-E4; BO-08]:

- thành viên mang biệt danh là tên một loại hoa quả do hệ thống gán, tài khoản thật bị ẩn;
- tin tự xóa sau 15 phút;
- trưởng nhóm mời và duyệt thành viên, xóa tin, xóa thành viên; khi rời nhóm thì phải chuyển quyền hoặc giải tán nhóm.

Dữ liệu nhóm ẩn danh nằm ở **bảng riêng**. Tính năng này **không** đổi bất kỳ quy tắc nào của TK, CH, NH, TB (BRD C-06). Riêng nhóm thường vẫn giữ NH-03 R3 (không rời nhóm, không chuyển quyền).

| Mã | Tên | Ưu tiên | BR | Quy tắc |
|---|---|---|---|---|
| AD-01 | Tạo nhóm ẩn danh | Could | BR-E4 | R-AD-01, R-AD-02 |
| AD-02 | Mời và phê duyệt | Could | BR-E4 | R-AD-03 đến R-AD-10 (kèm R-AD-05a, R-AD-06a, R-AD-08a, R-AD-10a) |
| AD-03 | Biệt danh hoa quả | Could | BR-E4 | R-AD-11 đến R-AD-15 (kèm R-AD-11a, R-AD-12a, R-AD-14a) |
| AD-04 | Tin nhắn và tự xóa | Could | BR-E4 | R-AD-16 đến R-AD-23 (kèm R-AD-16a) |
| AD-05 | Quyền trưởng nhóm | Could | BR-E4 | R-AD-24 đến R-AD-27 (kèm R-AD-26a) |
| AD-06 | Rời nhóm, chuyển quyền, giải tán | Could | BR-E4 | R-AD-28 đến R-AD-33 |

Thuật ngữ riêng của AD:

| Thuật ngữ | Giải thích |
|---|---|
| Nhóm ẩn danh | Nhóm trò chuyện giải trí; thành viên chỉ thấy nhau qua biệt danh |
| Biệt danh | Tên một loại hoa quả do hệ thống gán, ví dụ "🍉 Dưa hấu". Biệt danh gồm mã (`dua-hau`), tên ("Dưa hấu") và emoji (có thể không có). |
| Trưởng nhóm (owner) | Người tạo nhóm ẩn danh, hoặc người được chuyển quyền. Mỗi nhóm luôn có đúng một trưởng nhóm. |
| Lời mời | Bản ghi mời một tài khoản vào nhóm, có trạng thái: chờ trưởng nhóm duyệt (`pending_owner`), chờ người được mời đồng ý (`pending_invitee`), đã đồng ý (`accepted`), người được mời từ chối (`declined`), trưởng nhóm từ chối (`rejected`), đã hủy (`cancelled`), hết hạn (`expired`) |
| Tự xóa | Tin hết hạn sau 15 phút thì không bao giờ được trả về nữa, và bị xóa khỏi cơ sở dữ liệu |

#### 3.9.2 Danh mục quy tắc R-AD

Các quy tắc có hậu tố chữ (R-AD-05a, …) là quy tắc bổ sung, đã chốt ngày 15/11/2026 khi rà soát đặc tả (mục 5.1, OQ-81 đến OQ-91).

**AD-01 – Tạo nhóm**

| Mã | Quy tắc | Nguồn |
|---|---|---|
| R-AD-01 | Tên nhóm dài 1–100 ký tự sau khi bỏ khoảng trắng ở hai đầu. Người tạo là trưởng nhóm. Mỗi nhóm luôn có đúng 1 trưởng nhóm. | [QĐ-AD] |
| R-AD-02 | Danh sách "Nhóm ẩn danh" của một người chỉ gồm các nhóm mà người đó đang là thành viên. | [QĐ-AD] |

**AD-02 – Mời và phê duyệt**

| Mã | Quy tắc | Nguồn |
|---|---|---|
| R-AD-03 | Trưởng nhóm mời một người (chọn qua tìm người dùng TK-06) → lời mời ở trạng thái `pending_invitee`. | [QĐ-AD] |
| R-AD-04 | Thành viên thường mời → lời mời ở trạng thái `pending_owner`. Trưởng nhóm duyệt → `pending_invitee`; trưởng nhóm từ chối → `rejected`. | [QĐ-AD] |
| R-AD-05 | Người được mời bấm "Đồng ý" thì trở thành thành viên; bấm "Từ chối" thì lời mời chuyển sang `declined`. Khi chưa đồng ý, mọi chức năng của nhóm trả về "không tìm thấy" (như GR-03). | [QĐ-AD] |
| R-AD-05a | Thành viên mới vào nhóm (kể cả người đã rời rồi vào lại) xem được mọi tin **còn hạn** của nhóm, giống NH-03 R6. | [TK – OQ-88] |
| R-AD-06 | Không mời được người đã là thành viên, hoặc người đang có lời mời chờ (`pending_owner` hoặc `pending_invitee` còn hạn). | [QĐ-AD] |
| R-AD-06a | Khi người mời là **thành viên thường**: nếu người được chọn đã là thành viên hoặc đang có lời mời chờ, máy chủ **không** báo lỗi R-AD-06 và không tạo bản ghi, mà trả kết quả giống hệt khi đề xuất thành công ("Đã gửi đề xuất tới trưởng nhóm."). Mục đích: không để thành viên thường dò ra ai đang ở trong nhóm. Riêng trưởng nhóm vẫn nhận lỗi R-AD-06. | [TK – OQ-83] |
| R-AD-07 | Người được mời chỉ thấy tên nhóm và dòng "Bạn được mời vào nhóm ẩn danh"; không thấy ai đã mời. | [QĐ-AD] |
| R-AD-08 | Trưởng nhóm thấy tên hiển thị thật của người được mời trong màn hình duyệt. Ngoài chỗ này, danh tính không xuất hiện ở bất kỳ đâu khác trong nhóm. | [QĐ-AD] |
| R-AD-08a | Màn hình duyệt chỉ hiện **người được mời**. Không hiện ai đã đề xuất, kể cả biệt danh của người đề xuất. Màn hình chỉ liệt kê lời mời đang chờ (`pending_owner`, `pending_invitee` còn hạn), không liệt kê lời mời đã đồng ý hay đã kết thúc. | [TK – OQ-85] |
| R-AD-09 | Mỗi nhóm có tối đa ANON_MAX_MEMBERS = 50 người. Con số này tính cả lời mời `pending_invitee` còn hạn, **không** tính lời mời `pending_owner`. Kiểm tra ở 3 thời điểm: trưởng nhóm mời, trưởng nhóm duyệt, người được mời bấm "Đồng ý". Lần kiểm tra lúc bấm "Đồng ý" phải nằm trong cùng giao dịch với việc thêm thành viên. | [QĐ-AD]; [TK – OQ-86] về thời điểm kiểm tra |
| R-AD-10 | Trưởng nhóm hủy được lời mời đang chờ → `cancelled`. Lời mời tự hết hạn sau 7 ngày (ANON_INVITE_TTL_DAYS). Lời mời hết hạn được lọc bỏ khi đọc và không tính vào R-AD-09. | [QĐ-AD] |
| R-AD-10a | Khi trưởng nhóm duyệt, thời hạn của lời mời được đặt lại thành 7 ngày tính từ lúc duyệt. Trước khi tạo lời mời mới cho một người, trong cùng giao dịch, các lời mời chờ đã quá hạn của người đó trong nhóm được chuyển sang `expired`, để không chặn lời mời mới. | [TK – OQ-82] |

**AD-03 – Biệt danh hoa quả**

| Mã | Quy tắc | Nguồn |
|---|---|---|
| R-AD-11 | Khi một người vào nhóm (kể cả trưởng nhóm lúc tạo nhóm), hệ thống cấp **ngẫu nhiên** một loại quả **chưa từng** được dùng trong nhóm. Danh sách quả dùng chung cho giao diện và máy chủ, có ít nhất 60 mục, mỗi mục gồm mã, tên tiếng Việt và emoji. Quả không có emoji riêng thì hiện ảnh đại diện là chữ cái đầu trên nền màu cố định theo mã. Khi đã dùng hết danh sách thì thêm số vào sau tên: "Xoài 2", "Xoài 3"… | [QĐ-AD] |
| R-AD-11a | Biệt danh có số mang mã dạng `<mã quả>-<số>` (ví dụ `xoai-2`), tên "<tên quả> <số>", giữ emoji của quả gốc. Khi đã hết danh sách, chọn ngẫu nhiên trong các biệt danh có số nhỏ nhất chưa dùng. | [TK – OQ-90] |
| R-AD-12 | Biệt danh **không** được dùng lại trong cùng một nhóm: người rời rồi vào lại nhận quả khác. Đổi vai trò không đổi biệt danh. Tin của chính mình hiện "Bạn". | [QĐ-AD] |
| R-AD-12a | Khi bấm "Đồng ý" lời mời, hoặc khi tạo nhóm, người dùng được báo ngay biệt danh của mình. Thông báo chỉ người đó thấy, không lưu thành tin trong nhóm: "Bạn đã tham gia nhóm «<tên nhóm>» với biệt danh 🍉 Dưa hấu. Mọi người trong nhóm chỉ thấy bạn là 🍉 Dưa hấu." Đầu màn hình nhóm luôn hiện "Bạn là 🍉 Dưa hấu". | [QĐ-AD] |
| R-AD-13 | Không gắn nhãn "Trưởng nhóm" lên tin hay biệt danh. Chỉ chính trưởng nhóm thấy mình có quyền. | [QĐ-AD] |
| R-AD-14 | Dữ liệu máy chủ trả về cho nhóm ẩn danh (qua cả kênh yêu cầu và kênh realtime) không chứa mã người dùng, tên đăng nhập hay tên hiển thị của người khác, trừ trường hợp R-AD-08. Chỉ trả mã, tên, emoji của biệt danh, cùng cờ "của tôi". | [QĐ-AD] |
| R-AD-14a | Danh sách biệt danh trong nhóm được xếp theo tên quả, theo thứ tự chữ cái tiếng Việt. **Không** xếp theo thời điểm vào nhóm (nếu xếp theo thời điểm vào nhóm thì người đứng đầu là trưởng nhóm, trái R-AD-13). | [TK – OQ-84] |
| R-AD-15 | Hệ thống lưu người gửi của mỗi tin **chỉ** để: xác định tin của "Bạn", chống gửi trùng và giới hạn tốc độ. Thông tin này bị xóa cùng tin. Không dùng để truy vết; **không** có màn hình hay chức năng nào tra cứu người gửi. Không ghi nội dung tin, tên nhóm hay biệt danh kèm mã người dùng vào nhật ký hệ thống. | [QĐ-AD] |

**AD-04 – Tin nhắn và tự xóa**

| Mã | Quy tắc | Nguồn |
|---|---|---|
| R-AD-16 | Nội dung tin dài 1–2.000 ký tự sau khi bỏ khoảng trắng ở hai đầu; hỗ trợ Unicode tiếng Việt và xuống dòng. Quy tắc kiểm tra dùng chung cho giao diện và máy chủ. | [QĐ-AD] |
| R-AD-16a | Lịch sử tin tải theo trang, mỗi trang 50 tin, hiển thị từ cũ đến mới (giống CH-03). | [TK – OQ-89] |
| R-AD-17 | Thời điểm hết hạn = thời điểm máy chủ ghi tin + ANON_MESSAGE_TTL_SECONDS (mặc định 900 giây = 15 phút), tính theo đồng hồ của máy chủ. Có thể đổi số giây qua cấu hình (ví dụ 60 giây để demo), nhưng **chỉ** khi không chạy ở chế độ production. | [QĐ-AD] |
| R-AD-18 | Tin đã hết hạn **không bao giờ** được trả về: mọi lần đọc đều lọc "hết hạn sau thời điểm hiện tại". | [QĐ-AD] |
| R-AD-19 | Xóa vật lý theo hai lớp. (a) Mỗi lần có thao tác (qua kênh yêu cầu hoặc kênh realtime) với một nhóm, xóa các tin hết hạn của nhóm đó. (b) Chỉ khi máy chủ chạy dạng tiến trình thường (chạy local, chạy một cổng), một bộ hẹn giờ 30 giây xóa toàn bộ tin hết hạn và báo cho thành viên. Không chạy bộ hẹn giờ trên môi trường Vercel và trong kiểm thử tự động. | [QĐ-AD] |
| R-AD-20 | Giao diện hiện thời gian còn lại của từng tin (ví dụ "còn 12 phút") và tự gỡ tin khi hết hạn, không cần tải lại trang. | [QĐ-AD] |
| R-AD-21 | Chống gửi trùng bằng mã do trình duyệt tạo cho từng tin. Giới hạn 10 tin mỗi phút, cho mỗi người trong mỗi nhóm; vượt giới hạn thì từ chối (mã 429). Việc đếm dựa trên dữ liệu đã lưu, không đếm trong bộ nhớ. | [QĐ-AD] |
| R-AD-22 | Gửi tin qua kênh realtime, có xác nhận đã lưu (theo mẫu CH-02). Có thêm cách gửi qua kênh yêu cầu (ngoại lệ của mục 3.7). | [QĐ-AD] |
| R-AD-23 | Có chấm "có tin mới" trên mục "Nhóm ẩn danh" và trên từng nhóm. Không đếm số, không tính vào TB-01. Trạng thái chấm chỉ giữ ở trình duyệt đang mở: chấm bật khi nhận tin văn bản mới của người khác ở một nhóm đang không mở, tắt khi mở nhóm đó, và mất khi tải lại trang. | [QĐ-AD]; [TK – OQ-87] về cách lưu |

**AD-05 – Quyền trưởng nhóm**

| Mã | Quy tắc | Nguồn |
|---|---|---|
| R-AD-24 | Trưởng nhóm xóa được bất kỳ tin nào; tin biến mất ngay ở mọi thành viên. Đây là TN-12 "trưởng nhóm gỡ tin", **chỉ** áp dụng cho nhóm ẩn danh. | [QĐ-AD] |
| R-AD-25 | Trưởng nhóm "Xóa toàn bộ hội thoại" (có hộp xác nhận): xóa mọi tin, kể cả tin hệ thống, rồi thêm 1 tin hệ thống "Trưởng nhóm đã xóa lịch sử trò chuyện". | [QĐ-AD] |
| R-AD-26 | Trưởng nhóm xóa thành viên (chọn theo biệt danh). Người bị xóa mất quyền ngay: mọi chức năng của nhóm trả "không tìm thấy", người đó không nhận thêm sự kiện, nhóm biến khỏi danh sách của họ. Tin họ đã gửi giữ nguyên biệt danh cũ cho đến khi hết hạn. | [QĐ-AD] |
| R-AD-26a | Trưởng nhóm không tự xóa được chính mình (E-AD06-01); muốn rời thì làm theo R-AD-29. | [TK – OQ-89] |
| R-AD-27 | Tin hệ thống chỉ dùng biệt danh do hệ thống gán, **tuyệt đối** không chứa tên tài khoản, tên đăng nhập hay tên hiển thị. Tin hệ thống cũng hết hạn như tin thường. Danh mục câu: "🍉 Dưa hấu đã tham gia nhóm", "🥭 Xoài đã rời nhóm", "🍌 Chuối đã bị xóa khỏi nhóm", "Trưởng nhóm đã được chuyển giao", "Trưởng nhóm đã xóa lịch sử trò chuyện". Không có tin hệ thống lúc tạo nhóm. Rủi ro đã chấp nhận: xem FRS mục 3.11 (BRD R-10). | [QĐ-AD]; [TK – OQ-91] về lúc tạo nhóm |

**AD-06 – Rời nhóm, chuyển quyền, giải tán**

| Mã | Quy tắc | Nguồn |
|---|---|---|
| R-AD-28 | Thành viên thường bấm "Rời nhóm" (có hộp xác nhận) → rời ngay. | [QĐ-AD] |
| R-AD-29 | Trưởng nhóm bấm "Rời nhóm" → hộp thoại bắt buộc chọn một trong hai. (a) **Chuyển quyền**: chọn một biệt danh; hạ trưởng nhóm cũ và nâng trưởng nhóm mới trong **cùng một** giao dịch, rồi trưởng nhóm cũ rời nhóm. Nếu người được chọn không còn là thành viên (hoặc chọn chính mình) thì báo E-AD06-02. (b) **Giải tán**: xóa sạch mọi dữ liệu của nhóm; mọi thành viên được báo nhóm đã giải tán; sau đó mọi chức năng của nhóm trả "không tìm thấy". Hộp thoại nói rõ không khôi phục được. | [QĐ-AD] |
| R-AD-30 | Nhóm chỉ còn trưởng nhóm → hộp thoại chỉ hiện "Giải tán nhóm". | [QĐ-AD] |
| R-AD-31 | Trưởng nhóm chuyển quyền mà không rời nhóm → trưởng nhóm cũ thành thành viên thường, giữ nguyên biệt danh. | [QĐ-AD] |
| R-AD-32 | Sau khi chuyển quyền: các yêu cầu `pending_owner` chuyển sang trưởng nhóm mới; chỉ người nhận quyền được báo "Bạn đã trở thành trưởng nhóm"; các thành viên khác chỉ thấy tin hệ thống "Trưởng nhóm đã được chuyển giao". | [QĐ-AD] |
| R-AD-33 | Chỉ trưởng nhóm được giải tán và chuyển quyền; thành viên thường thực hiện → từ chối 403 (E-AD05-01). Trưởng nhóm gọi thao tác rời nhóm thông thường → từ chối 403 (E-AD06-01). | [QĐ-AD] |

#### 3.9.3 Phân quyền của nhóm ẩn danh

| Mã | Quy tắc |
|---|---|
| GR-AD-01 | Người không phải thành viên hiện tại (người ngoài, người bị xóa, người đã rời, người chưa đồng ý lời mời, hoặc nhóm đã giải tán) nhận "không tìm thấy" với câu E-CH02-03, **giống hệt** khi nhóm không tồn tại (mở rộng GR-03). Quy tắc này áp dụng cả với mã lời mời, mã tin, biệt danh không thuộc nhóm. |
| GR-AD-02 | Thành viên thường gọi chức năng của trưởng nhóm → từ chối 403 (E-AD05-01). |
| GR-AD-03 | Mọi kiểm tra quyền làm ở máy chủ; giao diện chỉ ẩn nút (giống GR-02). |

#### 3.9.4 Ngoài phạm vi của AD [QĐ-AD]

- Truy vết hoặc báo cáo vi phạm; xem người gửi thật.
- Chống chụp màn hình hay sao chép; mã hóa đầu cuối.
- Gửi file, ảnh; thả cảm xúc; sửa tin.
- Chọn thời gian tự xóa theo từng nhóm; yêu cầu số thành viên tối thiểu.
- Cam kết xóa tin khỏi bản sao lưu của cơ sở dữ liệu (dịch vụ cơ sở dữ liệu trên môi trường demo giữ lịch sử để khôi phục; BRD R-12).

## 4. Bảng truy vết yêu cầu

### 4.1 Định nghĩa các bước nghiệm thu AT-01 đến AT-06 [PDF mục 5]

| Mã | Bước nghiệm thu (theo đề bài) |
|---|---|
| AT-01 | Hai người dùng đăng ký mới trên hai trình duyệt (hoặc hai tab ẩn danh) và đăng nhập được. |
| AT-02 | Hai người chat 1-1: tin nhắn đến realtime dưới 2 giây, hỗ trợ tiếng Việt có dấu. |
| AT-03 | Tạo một nhóm 3 người, nhắn tin nhóm; thêm và xóa một thành viên → xuất hiện tin hệ thống tương ứng. |
| AT-04 | Danh sách hội thoại hiển thị đúng số tin chưa đọc; sau khi đọc thì badge về 0. |
| AT-05 | Đăng xuất rồi đăng nhập lại: toàn bộ lịch sử tin nhắn còn nguyên. |
| AT-06 | Một tài khoản thứ ba (ngoài hội thoại 1-1) không đọc được nội dung của hội thoại đó. |

### 4.2 Truy vết BR → SRS → AT

| BR (từ BRD) | Yêu cầu SRS | Tiêu chí chấp nhận chính | Bước nghiệm thu |
|---|---|---|---|
| BR-01 | TK-01, TK-02, NFR-02 | AC-TK01-1..3, AC-TK02-1..3 | AT-01 |
| BR-02 | TK-03, NFR-03 | AC-TK03-1..4 | AT-01, AT-05 |
| BR-03 | TK-04, TK-05 | AC-TK04-1..2, AC-TK05-1..2 | Không có bước riêng (*) |
| BR-04 | TK-06, NFR-09 | AC-TK06-1..3 | AT-02, AT-03 (gián tiếp) |
| BR-05 | CH-01 | AC-CH01-1..2 | AT-02 |
| BR-06 | CH-02, NFR-05, NFR-08 | AC-CH02-1..4 | AT-02 |
| BR-07 | CH-03, NFR-06, NFR-07 | AC-CH03-1..3 | AT-05 |
| BR-08 | CH-06 | AC-CH06-1..2 | AT-04 |
| BR-09 | NH-01 | AC-NH01-1..3 | AT-03 |
| BR-10 | NH-02 | AC-NH02-1..2 | AT-03 |
| BR-11 | NH-03 | AC-NH03-1..4 | AT-03 |
| BR-12 | NH-04 | AC-NH04-1..2 | AT-03 |
| BR-13 | TB-01, CH-06 | AC-TB01-1..3 | AT-04 |
| BR-14 | NFR-04, NFR-01, GR-02, GR-03 | AC-NH02-2, AC-NH03-2 | AT-06 |
| BR-15 | NFR-10, NFR-11, NFR-12, NFR-08 | Kiểm chứng theo bảng NFR | AT-01 đến AT-06 (chạy trên 4 trình duyệt) |
| BR-16 | NFR-13 (Should) | Kiểm chứng theo bảng NFR | Không có bước riêng |
| BR-E1, BR-E2, BR-E3 | Mục 3.8 – NOT MVP (riêng TN-12 áp dụng cho AD) | – | – |
| BR-E4 | AD-01 đến AD-06; NFR-14, NFR-15, NFR-16; R-AD-01 đến R-AD-33 | FRS mục 3.8 (AC-FRSAD0x-n) | Không thuộc 6 bước; kiểm chứng bằng T-AD-xx (`11-test-cases.md`) |

(*) TK-04 và TK-05 không có trong 6 bước nghiệm thu, nhưng vẫn bắt buộc theo PDF mục 3. QA phải viết test case riêng cho hai mã này.

### 4.3 Ma trận mã yêu cầu × bước nghiệm thu

| Mã | AT-01 | AT-02 | AT-03 | AT-04 | AT-05 | AT-06 |
|---|---|---|---|---|---|---|
| TK-01 | ✔ | | | | | |
| TK-02 | ✔ | | | | | |
| TK-03 | ✔ | | | | ✔ | |
| TK-04 | | | | | | |
| TK-05 | | | | | | |
| TK-06 | | ✔ (gián tiếp) | ✔ (gián tiếp) | | | |
| CH-01 | | ✔ | | | | |
| CH-02 | | ✔ | | | | |
| CH-03 | | | | | ✔ | |
| CH-06 | | | | ✔ | | |
| NH-01 | | | ✔ | | | |
| NH-02 | | | ✔ | | | |
| NH-03 | | | ✔ | | | |
| NH-04 | | | ✔ | | | |
| TB-01 | | | | ✔ | | |
| NFR-04 | | | | | | ✔ |
| NFR-05 | | ✔ | | | | |
| NFR-07 | | | | | ✔ | |

## 5. ASSUMPTIONS / OPEN QUESTIONS

### 5.1 Câu hỏi mới cần quyết định (OQ-13 đã chốt; các câu còn lại đang mở)

| Mã | Câu hỏi | Ảnh hưởng | Giả định tạm đang áp dụng |
|---|---|---|---|
| OQ-13 | BRD nào là bản chính thức: bản v0.1 trên nhánh `docs/khung-tai-lieu` (có mã BR-xx), hay bản tóm tắt trên nhánh `main`? | Toàn bộ bảng truy vết BR → SRS; khi gộp nhánh, tệp `01-brd.md` sẽ bị xung đột | **ĐÃ CHỐT ngày 13/11/2026:** giữ BRD v0.1 có đầy đủ nội dung. Khi gộp nhánh, bản này thay thế bản tóm tắt trên `main`. |
| OQ-07 | Thế nào thì một tin được tính là "đã đọc"? | TB-01, CH-06, AT-04 | Khi hội thoại được mở và đang hiển thị (tab trình duyệt đang được chọn), mọi tin trong đó được tính là đã đọc (TB-01 R2) |
| OQ-68 | Người vừa được thêm vào nhóm có bị tính toàn bộ tin cũ của nhóm là chưa đọc không? Đề bài không nói. | TB-01, NH-03, AT-03, AT-04 | Không. Mốc đã đọc của người mới được đặt bằng tin cuối của nhóm tại thời điểm vào nhóm (TB-01 R7). Khớp với giả định của `06-erd.md` (OQ-33). |
| OQ-12 | Người bị xóa hoặc đã rời nhóm có còn xem được tin cũ không? Người mới được thêm có xem được tin trước khi vào nhóm không? | NFR-04 (bảo mật), NH-03 | Quyền xem luôn tính theo danh sách thành viên hiện tại: người đã ra mất quyền xem toàn bộ; người mới vào xem được toàn bộ lịch sử |
| OQ-06 | Phiên đăng nhập hết hạn sau bao lâu? | TK-03, NFR-03 | 8 giờ kể từ lúc đăng nhập, không tự gia hạn |
| OQ-09 | Tên đăng nhập được dùng ký tự nào và dài bao nhiêu? | TK-01, TK-06 | 3–30 ký tự gồm a–z, 0–9, dấu chấm và gạch dưới; không phân biệt hoa thường |
| OQ-81 | (AD) Có làm AD khi 6 bước nghiệm thu AT-01 đến AT-06 chưa được chạy không? PDF mục 6 chỉ cho làm phần mở rộng sau khi phần bắt buộc chạy đúng (BRD C-05, R-09). | Toàn bộ AD; thời điểm gộp nhánh | **ĐÃ CHỐT 15/11/2026:** làm AD trên nhánh riêng; chỉ gộp vào nhánh chính khi AT-01 đến AT-06 đã PASS và mọi test cũ vẫn PASS |
| OQ-82 | (AD) Lời mời quá hạn vẫn ở trạng thái "đang chờ" có chặn việc mời lại người đó không? | AD-02, R-AD-06, R-AD-10 | **ĐÃ CHỐT 15/11/2026:** không chặn. Thêm trạng thái `expired`; thời hạn được đặt lại khi trưởng nhóm duyệt (R-AD-10a) |
| OQ-83 | (AD) Thành viên thường mời một người đã ở trong nhóm và nhận lỗi R-AD-06 thì biết được người đó là thành viên. Có chấp nhận không? | AD-02, NFR-14 | **ĐÃ CHỐT 15/11/2026:** không chấp nhận. Với thành viên thường, trả kết quả như thành công và không tạo bản ghi (R-AD-06a) |
| OQ-84 | (AD) Danh sách biệt danh xếp theo thứ tự nào? | AD-03, R-AD-13 | **ĐÃ CHỐT 15/11/2026:** theo tên quả, thứ tự chữ cái tiếng Việt; không theo thời điểm vào nhóm (R-AD-14a) |
| OQ-85 | (AD) R-AD-08 ghi "người được mời/đề xuất": trưởng nhóm có thấy ai đã đề xuất không? Có thấy lịch sử lời mời không? | AD-02, NFR-14 | **ĐÃ CHỐT 15/11/2026:** chỉ thấy tên người được mời; không thấy người đề xuất; chỉ thấy lời mời đang chờ (R-AD-08a) |
| OQ-86 | (AD) Giới hạn 50 người tính những trạng thái nào và kiểm tra lúc nào? | AD-02, R-AD-09 | **ĐÃ CHỐT 15/11/2026:** thành viên cộng lời mời `pending_invitee` còn hạn; không tính `pending_owner`; kiểm tra khi mời, khi duyệt, khi đồng ý |
| OQ-87 | (AD) Chấm "có tin mới" lưu ở đâu? Dữ liệu AD không có mốc đã đọc. | AD-04, R-AD-23 | **ĐÃ CHỐT 15/11/2026:** chỉ giữ ở trình duyệt; mất khi tải lại trang; không thêm dữ liệu hay chức năng mới |
| OQ-88 | (AD) Người mới vào nhóm có thấy tin cũ còn hạn không? Người rời rồi vào lại thấy tin cũ của mình thế nào? | AD-02, AD-03 | **ĐÃ CHỐT 15/11/2026:** có thấy mọi tin còn hạn (R-AD-05a). Tin cũ còn hạn của chính người đó hiện "Bạn" (chỉ người đó thấy) |
| OQ-89 | (AD) Mã từ chối của các lỗi AD; trưởng nhóm tự xóa mình hoặc chuyển quyền cho chính mình; tin quá 2.000 ký tự; số tin mỗi trang | AD-02, AD-04, AD-05, AD-06 | **ĐÃ CHỐT 15/11/2026:** lỗi trùng/đầy trả 409; chọn sai người nhận quyền trả 400; tự xóa mình trả 403 E-AD06-01; tin quá dài E-AD04-02; 50 tin mỗi trang (FRS mục 3.6; R-AD-16a, R-AD-26a) |
| OQ-90 | (AD) Khi đã dùng hết danh sách quả thì mã và tên biệt danh có số như thế nào? | AD-03, R-AD-11 | **ĐÃ CHỐT 15/11/2026:** mã `<mã quả>-<số>`, tên "<tên quả> <số>", giữ emoji (R-AD-11a) |
| OQ-91 | (AD) Có tin hệ thống khi tạo nhóm ẩn danh không? | AD-01, R-AD-27 | **ĐÃ CHỐT 15/11/2026:** không có (giống NH-01 R6); chỉ trưởng nhóm thấy thông báo riêng R-AD-12a |

### 5.2 Câu hỏi kế thừa từ BRD, vẫn đang mở

| Mã | Câu hỏi | Giả định tạm |
|---|---|---|
| OQ-01 | "Chọn từ 2 thành viên trở lên" đã tính người tạo chưa? | Chưa tính: phải chọn 2 người khác, nhóm có tối thiểu 3 người (NH-01 R2) |
| OQ-02 | Trưởng nhóm có được rời nhóm không? | Nhóm thường: không có thao tác rời nhóm; không có chuyển quyền trưởng nhóm (NH-03 R3). Nhóm ẩn danh: có chuyển quyền và giải tán (AD-06) |
| OQ-03 | Nhóm có làm phần mở rộng không? | Gói A, B, C: không làm; mục 3.8 giữ trạng thái NOT MVP. Đã đăng ký AD – Nhóm chat ẩn danh (Could) [QĐ-AD] |
| OQ-04 | Ai nghiệm thu? Demo online hay video? | Giảng viên nghiệm thu; hình thức demo chưa chốt |
| OQ-05 | Có số liệu thật về tổ chức không? | Không có; SRS không dùng số liệu tổ chức |
| OQ-08 | Tìm kiếm có bỏ qua dấu tiếng Việt không? | Không bỏ qua: có phân biệt dấu (TK-06 R4) |
| OQ-10 | Khi chạy trên máy cá nhân có bắt buộc HTTPS/WSS không? | Bắt buộc ở môi trường demo và nghiệm thu (NFR-01). Máy cá nhân của lập trình viên không thuộc phạm vi nghiệm thu. |
| OQ-11 | Bộ 14 tài liệu trong `docs/` có phải sản phẩm bắt buộc phải nộp không? | Là quy trình của khóa học hoặc của nhóm; PDF mục 8 chỉ yêu cầu ghi chú thiết kế 1–2 trang |
| OQ-14 | Có cho phép chat với chính mình không? | Không cho phép (CH-01 R3, TK-06 R5) |
| OQ-15 | Tin hệ thống có tính vào số tin chưa đọc không? | Không tính (NH-04 R3, TB-01 R3) |

### 5.3 Danh sách lựa chọn thiết kế / giả định [TK] trong tài liệu

| Mã | Giả định | Vị trí |
|---|---|---|
| A-01 | Quy tắc tên đăng nhập: 3–30 ký tự a–z, 0–9, ".", "_"; không phân biệt hoa thường | TK-01 R2 |
| A-02 | Tên hiển thị dài 1–50 ký tự, được trùng giữa các người dùng | TK-01 R3, TK-05 R3 |
| A-03 | Phiên hết hạn sau 8 giờ; thông báo khi đăng nhập sai không nói rõ sai ở đâu | TK-03 R1, R4 |
| A-04 | Đổi mật khẩu không bắt buộc hủy các phiên khác | TK-04 R4 |
| A-05 | Tìm kiếm kiểu "chứa chuỗi", từ khóa tối thiểu 2 ký tự, tối đa 20 kết quả, có phân biệt dấu, không trả về chính mình | TK-06 R3–R5 |
| A-06 | Không chat 1-1 với chính mình; hội thoại chỉ hiện với người kia khi đã có tin đầu tiên | CH-01 R3, R4 |
| A-07 | Đếm độ dài tin theo ký tự Unicode sau chuẩn hóa NFC; không gửi tin rỗng | CH-02 R3, R4 |
| A-08 | Thứ tự tin theo thời điểm máy chủ nhận; hiển thị từ cũ đến mới | CH-02 R6, CH-03 R3 |
| A-09 | Danh sách hội thoại cập nhật realtime; nhóm mới xếp theo thời điểm tạo | CH-06 R2, R4 |
| A-10 | Nhóm tối thiểu 3 người khi tạo; tên nhóm dài 1–100 ký tự; không có tin hệ thống khi tạo nhóm | NH-01 R2, R4, R6 |
| A-11 | Trưởng nhóm không rời nhóm; sau khi tạo, nhóm được phép còn ít hơn 3 người | NH-03 R3, R5 |
| A-12 | Quyền xem nhóm tính theo danh sách thành viên hiện tại | NH-03 R6, NFR-04 |
| A-13 | Nội dung câu tin hệ thống; tin hệ thống không tính vào số chưa đọc | NH-04 |
| A-14 | Định nghĩa "đã đọc"; máy chủ lưu mốc đã đọc và tính số chưa đọc từ mốc; trên 99 hiển thị "99+" | TB-01 R2–R5 |
| A-15 | Dùng chung một thông báo cho mọi trường hợp không có quyền với hội thoại | GR-03 |
| A-16 | Chuẩn hóa NFC; giờ hiển thị UTC+7 | GR-04, GR-05 |
| A-17 | Cách đo NFR-05 (tối thiểu 20 tin) và NFR-06 (tối thiểu 10 lần); "mạng nội bộ" là môi trường nghiệm thu | NFR-05, NFR-06 |
| A-18 | 3 độ rộng màn hình kiểm tra responsive: 360, 768 và 1366 px; "bản mới" là bản ổn định mới nhất | NFR-10, NFR-11 |
| A-19 | Toàn bộ câu chữ thông báo lỗi là đề xuất, sẽ chốt ở FRS và UI/UX | Mục 3.4 |
| A-20 | Thứ tự tin là thứ tự máy chủ ghi nhận tin | CH-02 R6 |
| A-21 | Gửi tin đi qua kênh realtime, không qua API; API dùng cho các thao tác còn lại | Mục 3.7 |
| A-22 | Tin có trước lúc một người vào nhóm không tính là chưa đọc với người đó | TB-01 R7 (OQ-68) |
| A-23 | Các quy tắc bổ sung của AD có hậu tố chữ (R-AD-05a, 06a, 08a, 10a, 11a, 14a, 16a, 26a) và cách lưu chấm "có tin mới" của R-AD-23 | Mục 3.9.2 (OQ-81 đến OQ-91) |

> Lưu ý: tài liệu này **không** chứa bất kỳ kết quả đo hay kết quả kiểm thử nào. Mọi ngưỡng đều là đích cần kiểm chứng. Kết quả thực tế sẽ được ghi trong `12-test-reports.md`.

## 6. Lịch sử thay đổi

| Phiên bản | Ngày | Nội dung thay đổi | Người thực hiện |
|---|---|---|---|
| 0.0 | 2026-11-13 | Tạo khung tài liệu trống | Nhóm 1 |
| 0.1 | 2026-11-13 | Soạn bản nháp đầu từ PDF đề bài và BRD v0.1; chờ trả lời các câu hỏi ở mục 5.1 và 5.2 | Nhóm 1 – vai trò BA/Architect |
| 0.2 | 2026-11-14 | Rà soát, đối chiếu với BRD v0.2 và tài liệu 06–09: cập nhật nguồn tham chiếu (BRD v0.2); bỏ mã E-CH02-02 ở CH-02 và NH-02 cho khớp FRS (báo cáo test DOC-01); TB-01 R4 đổi thành "máy chủ lưu mốc đã đọc", thêm R7 và AC-TB01-4 về người mới vào nhóm (OQ-68); mục 3.7 ghi rõ gửi tin đi qua kênh realtime; sửa bước nghiệm thu của BR-04 cho khớp ma trận 4.3; thêm giả định A-20 đến A-22. Không đổi mã yêu cầu, mã lỗi hay mã AC nào. | Nhóm 1 – vai trò BA/Architect |
| 0.3 | 2026-11-15 | Thêm phần mở rộng **AD – Nhóm chat ẩn danh** (Could) theo [QĐ-AD], BRD v0.4: ký hiệu [QĐ-AD]; REF-02a; phạm vi mục 2.2; 3 actor mới; mục 3.9 (tổng quan, danh mục quy tắc R-AD-01 đến R-AD-33 kèm 8 quy tắc bổ sung, phân quyền GR-AD-01 đến 03, ngoài phạm vi); NFR-07 thêm ngoại lệ tin tự xóa; NFR-14 đến NFR-16; mục 3.7 ngoại lệ gửi tin ẩn danh qua API; mục 3.8 tách TN-12 (chỉ áp dụng cho nhóm ẩn danh) và thêm dòng AD; NH-03 R3 ghi rõ chỉ áp dụng cho nhóm thường; truy vết BR-E4; OQ-81 đến OQ-91 (đã chốt); A-23. Không đổi yêu cầu nào của 15 mã MVP. | Nhóm 1 – vai trò BA/Architect |
