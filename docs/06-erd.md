# 06 - Entity Relationship Diagram (ERD)

| Mục | Nội dung |
|---|---|
| Dự án | Ứng dụng chat nội bộ (MVP) – Nhóm 1 |
| Tệp | `docs/06-erd.md` |
| Phiên bản | 0.3 |
| Ngày | 2026-11-15 |
| Người soạn | Nhóm 1 – vai trò Architect (họ tên thành viên: chưa cung cấp) |
| Người duyệt | Chưa xác định (BRD OQ-04) |
| Trạng thái | Draft – đã rà soát, đối chiếu với SRS/FRS v0.2, HLD v0.1 và câu lệnh tạo bảng trong `09-detailed-design.md`; chờ xác nhận các câu hỏi ở mục 5.1 |

> **Ký hiệu nguồn dùng trong tài liệu**
> - **[PDF]**: nội dung do đề bài của giảng viên quy định. Đây là nguồn duy nhất cho yêu cầu nghiệp vụ.
> - **[SRS] / [FRS] / [UC] / [US]**: kế thừa từ `02-srs.md`, `03-frs.md`, `04-use-cases.md`, `05-user-stories.md`, gồm cả các giả định đã ghi trong các tài liệu đó.
> - **[QĐ-AD]**: quyết định ngày 15/11/2026 đưa phần mở rộng AD – Nhóm chat ẩn danh vào phạm vi (BRD v0.4; SRS v0.3 mục 3.9; FRS v0.4 mục 3.8–3.10).
> - **[TK]**: lựa chọn thiết kế hoặc giả định mới của tài liệu này. Đề bài không quy định nội dung này và nó chưa được xác nhận. Danh sách đầy đủ ở mục 5.3.

## 1. Mục đích

Tài liệu mô tả **cơ sở dữ liệu** (CSDL) của ứng dụng: lưu những gì, ở bảng nào, các bảng liên kết với nhau ra sao, và dùng những ràng buộc nào để dữ liệu luôn đúng. Cụ thể, CSDL lưu:

- người dùng và phiên đăng nhập;
- hội thoại 1-1 và nhóm, cùng danh sách thành viên;
- tin nhắn thường và tin hệ thống;
- mốc "đã đọc tới đâu" của từng người, để đếm tin chưa đọc.

Hiểu nhanh cho người không làm IT: CSDL giống một bộ sổ sách. Mỗi **bảng** là một quyển sổ, ví dụ sổ người dùng hay sổ tin nhắn. Mỗi **dòng** là một mục ghi. Mỗi **cột** là một ô thông tin trong mục ghi đó. Các **ràng buộc** là quy tắc bắt buộc của sổ, ví dụ "không được ghi hai tên đăng nhập giống nhau".

## 2. Nguồn tham chiếu và phạm vi

### 2.1 Nguồn tham chiếu

| Mã | Tài liệu | Tình trạng khi soạn |
|---|---|---|
| REF-01 | PDF "Đề bài thực hành: Xây dựng ứng dụng chat nội bộ (MVP)", giảng viên cung cấp, 5 trang | Đã đọc toàn văn. Mục 7 **gợi ý** "PostgreSQL cho tài khoản/hội thoại/tin nhắn; Redis cho presence & rate limit (tùy chọn)". Đây chỉ là gợi ý, không bắt buộc. |
| REF-02 | `docs/01-brd.md` bản 0.3, `02-srs.md` bản 0.2, `03-frs.md` bản 0.2, `04-use-cases.md` bản 0.3, `05-user-stories.md` bản 0.2 | Dùng như bản đã duyệt (xác nhận của người giao việc ngày 14/11/2026) |
| REF-03 | `docs/08-high-level-design.md` bản 0.1 | ADR-01 chọn **SQLite làm mặc định**, PostgreSQL là phương án thay thế; ADR-02 chọn phiên do máy chủ cấp, lưu trong cookie. Mục 3.7.3 ánh xạ kiểu dữ liệu sang SQLite. Trả lời đề xuất cho OQ-31, OQ-32. |
| REF-04 | `docs/09-detailed-design.md` bản 0.1, mục 3.10 | Câu lệnh tạo 6 bảng trên SQLite. **Cấu trúc bảng, cột và ràng buộc phải khớp với mục 3.4 của tài liệu này.** |
| REF-05 | `docs/07-data-flow.md` | Dùng đúng tên 6 bảng của tài liệu này làm kho D1–D6 |

### 2.2 Phạm vi

- **Trong phạm vi:** dữ liệu cho 15 mã MVP và các yêu cầu phi chức năng liên quan đến dữ liệu: băm mật khẩu, phiên có hạn, phân quyền đọc, tốc độ mở hội thoại, lưu bền khi khởi động lại, Unicode tiếng Việt.
- **Hệ quản trị CSDL:** HLD chọn **SQLite làm mặc định** cho demo; PostgreSQL (theo gợi ý ở PDF mục 7) là phương án thay thế [HLD ADR-01; OQ-31, OQ-38]. Mô hình dữ liệu ở tài liệu này là **mô hình logic**, dùng chung cho cả hai. Kiểu dữ liệu trong từ điển (mục 3.4) và câu lệnh minh họa (mục 3.8) viết theo PostgreSQL. Cách viết tương ứng trên SQLite nằm ở bảng ánh xạ mục 3.4.0; câu lệnh tạo bảng SQLite chính thức nằm ở `09-detailed-design.md` mục 3.10.
- **Phần mở rộng đã đăng ký (Could):** 5 bảng `anon_*` của AD – Nhóm chat ẩn danh [QĐ-AD], ở mục 3.11. Không sửa 6 bảng MVP.
- **Không thuộc phạm vi:** các bảng cho tính năng mở rộng (file, ảnh, reaction, sửa hoặc thu hồi tin, email, quản trị). Xem mục 3.10.

## 3. Nội dung chính

### 3.1 Danh sách thực thể

| Bảng | Giải thích bằng lời | Mã yêu cầu chính |
|---|---|---|
| `users` | Sổ người dùng: tên đăng nhập, mật khẩu đã băm, tên hiển thị | TK-01, TK-02, TK-04, TK-05, TK-06 |
| `sessions` | Sổ phiên đăng nhập: mỗi lần đăng nhập là một dòng, có hạn dùng, bị đánh dấu hủy khi đăng xuất | TK-03 |
| `conversations` | Sổ hội thoại: cả hội thoại 1-1 lẫn nhóm. Mỗi cặp người chỉ có một hội thoại 1-1. | CH-01, CH-06, NH-01, NH-03 |
| `conversation_members` | Danh sách ai thuộc hội thoại nào, với vai trò trưởng nhóm hay thành viên. Đây là "chìa khóa" của mọi kiểm tra quyền. | NH-01, NH-03, NFR-04 |
| `messages` | Sổ tin nhắn: tin văn bản do người gửi, và tin hệ thống do máy chủ tạo | CH-02, CH-03, NH-02, NH-04 |
| `message_read_cursors` | Mốc "đã đọc tới tin nào" của từng người trong từng hội thoại, dùng để đếm tin chưa đọc | TB-01, CH-06 |

Tin hệ thống được lưu chung trong `messages` (cột `type = 'system'`), **không** tách thành bảng `system_events` riêng. Lý do: tin hệ thống phải nằm đúng thứ tự trong lịch sử và được tải cùng các trang 50 tin. Lưu chung một bảng thì chỉ cần một truy vấn và một cách phân trang [TK].

### 3.2 Sơ đồ ERD

```mermaid
erDiagram
    users {
        bigint id PK "Khóa chính, tự tăng"
        varchar username UK "3-30 ký tự a-z 0-9 . _ lưu chữ thường"
        varchar password_hash "Chỉ lưu giá trị băm bcrypt hoặc argon2"
        varchar display_name "1-50 ký tự, chuẩn hóa NFC"
        varchar display_name_search "Chữ thường NFC, dùng để tìm kiếm"
        timestamptz created_at
        timestamptz updated_at
    }
    sessions {
        uuid id PK
        bigint user_id FK "Chủ phiên"
        char token_hash UK "Băm của chuỗi phiên, không lưu chuỗi gốc"
        timestamptz created_at
        timestamptz expires_at "Hết hạn sau 8 giờ"
        timestamptz revoked_at "Có giá trị khi đã đăng xuất"
    }
    conversations {
        bigint id PK
        varchar type "direct hoặc group"
        varchar name "Tên nhóm 1-100 ký tự, NULL với 1-1"
        bigint direct_user_low_id FK "1-1: id nhỏ hơn trong cặp"
        bigint direct_user_high_id FK "1-1: id lớn hơn trong cặp"
        bigint created_by FK "Người tạo"
        timestamptz created_at
        bigint last_message_id FK "Tin cuối, phục vụ danh sách"
        timestamptz last_message_at "Thời điểm tin cuối, để sắp xếp"
    }
    conversation_members {
        bigint conversation_id PK, FK
        bigint user_id PK, FK
        varchar role "owner hoặc member"
        timestamptz joined_at
    }
    messages {
        bigint id PK "Tăng dần, dùng để sắp xếp và phân trang"
        bigint conversation_id FK
        bigint sender_id FK "NULL với tin hệ thống"
        varchar type "text hoặc system"
        text content "Tin văn bản 1-5000 ký tự"
        varchar system_event "member_added, member_removed, member_left, group_renamed"
        bigint system_actor_id FK "Người thực hiện sự kiện"
        bigint system_target_id FK "Người bị tác động"
        uuid client_msg_id "Mã tin do trình duyệt sinh, chống lưu trùng khi gửi lại"
        timestamptz created_at "Giờ máy chủ"
    }
    message_read_cursors {
        bigint conversation_id PK, FK
        bigint user_id PK, FK
        bigint last_read_message_id "Mốc đã đọc, chỉ tăng"
        timestamptz updated_at
    }

    users ||--o{ sessions : "có các phiên"
    users ||--o{ conversation_members : "tham gia"
    conversations ||--o{ conversation_members : "gồm"
    conversation_members ||--|| message_read_cursors : "có một mốc đã đọc"
    conversations ||--o{ messages : "chứa"
    users |o--o{ messages : "gửi"
    users ||--o{ conversations : "tạo"
    users |o--o{ conversations : "là một bên của cặp 1-1"
    messages |o--o| conversations : "là tin cuối của"
```

Kiểu dữ liệu trên sơ đồ ghi theo PostgreSQL. Khi chạy trên SQLite (mặc định), xem bảng ánh xạ ở mục 3.4.0.

### 3.3 Các mối quan hệ

| Quan hệ | Loại | Diễn giải |
|---|---|---|
| `users` – `sessions` | 1 – n | Một người có thể có nhiều phiên cùng lúc, ví dụ đăng nhập ở hai trình duyệt [UC U-01]. Mỗi phiên thuộc đúng một người. |
| `users` – `conversations` (qua `conversation_members`) | **n – n** | Một người tham gia nhiều hội thoại; một hội thoại có nhiều người. Bảng `conversation_members` là bảng nối. |
| `conversations` – `conversation_members` | 1 – n | Hội thoại 1-1 có đúng 2 dòng thành viên; nhóm có từ 1 dòng trở lên (sau khi tạo, nhóm có thể chỉ còn trưởng nhóm [SRS TK]). |
| `conversation_members` – `message_read_cursors` | **1 – 1** | Mỗi thành viên của một hội thoại có đúng một mốc đã đọc. Khi thành viên bị xóa thì mốc này bị xóa theo. |
| `conversations` – `messages` | 1 – n | Mỗi tin thuộc đúng một hội thoại |
| `users` – `messages` (người gửi) | 0..1 – n | Tin văn bản có đúng một người gửi; tin hệ thống không có người gửi (`sender_id` để trống) |
| `users` – `conversations` (người tạo) | 1 – n | Mỗi hội thoại ghi lại người đã tạo |
| `users` – `conversations` (cặp 1-1) | 0..1 – n | Hội thoại 1-1 lưu id của hai người trong cặp; với nhóm thì hai cột này để trống |
| `messages` – `conversations` (tin cuối) | 0..1 – 0..1 | Mỗi hội thoại trỏ tới tin cuối của nó, để hiển thị danh sách nhanh. Hội thoại chưa có tin thì để trống. |

### 3.4 Từ điển dữ liệu

Kiểu dữ liệu ghi theo PostgreSQL. Ký hiệu: **PK** – khóa chính, **FK** – khóa ngoại (trỏ sang bảng khác), **UK** – giá trị duy nhất, **CHECK** – điều kiện bắt buộc.

#### 3.4.0 Ánh xạ sang SQLite (CSDL mặc định)

Bảng, cột, khóa, quan hệ và ràng buộc **giữ nguyên**. Chỉ cách viết vật lý thay đổi [HLD mục 3.7.3; LLD mục 3.10]:

| Trong tài liệu này (PostgreSQL) | Trên SQLite | Ghi chú |
|---|---|---|
| `BIGINT` tự tăng | `INTEGER PRIMARY KEY AUTOINCREMENT` | Tương đương |
| `TIMESTAMPTZ` | `TEXT` dạng ISO-8601, giờ UTC | Ứng dụng đổi sang UTC+7 khi hiển thị (SRS GR-05) |
| `UUID`, `VARCHAR(n)`, `CHAR(n)` | `TEXT` | Độ dài được kiểm tra bằng CHECK `length(...)` khi cần |
| CHECK bằng biểu thức chính quy cho `username` | CHECK `length(username) BETWEEN 3 AND 30 AND username NOT GLOB '*[^a-z0-9._]*'` | Cùng quy tắc |
| `LEAST` / `GREATEST` | `min()` / `max()` nhiều tham số | – |
| `FOR SHARE` trong Q2 | Không cần | SQLite chỉ cho một giao dịch ghi tại một thời điểm (`BEGIN IMMEDIATE`) |
| Index trigram (IX-U2) | Không có | Tìm bằng `LIKE` trên cột chữ thường; chấp nhận được ở quy mô demo |
| UK có điều kiện (IX-CM3) | `CREATE UNIQUE INDEX ... WHERE role = 'owner'` | SQLite hỗ trợ index có điều kiện |
| Khóa ngoại | Phải bật `PRAGMA foreign_keys = ON` mỗi khi mở kết nối | SQLite mặc định **tắt** khóa ngoại |

`lower()` của SQLite không đổi được chữ có dấu tiếng Việt, nên cột `display_name_search` do ứng dụng tính là **bắt buộc** (E-08).

#### 3.4.1 `users`

| Cột | Kiểu | Bắt buộc | Ràng buộc | Mô tả | Nguồn |
|---|---|---|---|---|---|
| `id` | BIGINT (tự tăng) | Có | PK | Mã người dùng | [TK] |
| `username` | VARCHAR(30) | Có | UK; CHECK khớp mẫu `^[a-z0-9._]{3,30}$` | Tên đăng nhập. Ứng dụng chuyển thành chữ thường trước khi lưu, nên ràng buộc duy nhất cũng có nghĩa "không phân biệt hoa thường". | PDF TK-01; SRS TK (OQ-09) |
| `password_hash` | VARCHAR(255) | Có | – | Chuỗi băm bcrypt hoặc argon2. **Không có** cột nào lưu mật khẩu gốc. | PDF TK-02 |
| `display_name` | VARCHAR(50) | Có | CHECK độ dài sau khi bỏ khoảng trắng hai đầu từ 1 đến 50 | Tên hiển thị, đã chuẩn hóa Unicode NFC | PDF TK-01, TK-05; SRS TK |
| `display_name_search` | VARCHAR(50) | Có | – | Bản chữ thường của tên hiển thị (NFC). Ứng dụng tính và ghi cùng lúc với `display_name`, để tìm kiếm không phân biệt hoa thường mà không phụ thuộc cài đặt ngôn ngữ của CSDL. | PDF mục 4; [TK] |
| `created_at` | TIMESTAMPTZ | Có | Mặc định: thời điểm hiện tại | Thời điểm tạo tài khoản | [TK] |
| `updated_at` | TIMESTAMPTZ | Có | Mặc định: thời điểm hiện tại | Lần cập nhật gần nhất (đổi mật khẩu, đổi tên) | [TK] |

#### 3.4.2 `sessions`

| Cột | Kiểu | Bắt buộc | Ràng buộc | Mô tả | Nguồn |
|---|---|---|---|---|---|
| `id` | UUID | Có | PK | Mã phiên | [TK] |
| `user_id` | BIGINT | Có | FK → `users.id` | Chủ phiên | [TK] |
| `token_hash` | CHAR(64) | Có | UK | Giá trị băm (SHA-256) của chuỗi phiên cấp cho trình duyệt. Nếu dữ liệu bị lộ, người khác vẫn không dùng được phiên. | [TK; OQ-32] |
| `created_at` | TIMESTAMPTZ | Có | Mặc định: thời điểm hiện tại | Thời điểm đăng nhập | [TK] |
| `expires_at` | TIMESTAMPTZ | Có | CHECK `expires_at > created_at` | Hạn dùng của phiên: `created_at` cộng 8 giờ | PDF TK-03 ("có thời hạn"); SRS TK (OQ-06) |
| `revoked_at` | TIMESTAMPTZ | Không | – | Có giá trị khi người dùng đăng xuất. Phiên chỉ hợp lệ khi `revoked_at` còn trống **và** `expires_at` lớn hơn thời điểm hiện tại. | PDF TK-03 ("đăng xuất hủy token") |

Ghi chú: đề bài cho phép dùng "JWT hoặc session" [PDF TK-03]. Dù chọn cách nào, để đăng xuất làm phiên mất hiệu lực **ở máy chủ** thì máy chủ vẫn phải lưu trạng thái phiên. Bảng `sessions` đáp ứng điều đó. Nếu HLD chọn JWT, bảng này đóng vai trò danh sách phiên còn hiệu lực hoặc đã thu hồi (OQ-32).

#### 3.4.3 `conversations`

| Cột | Kiểu | Bắt buộc | Ràng buộc | Mô tả | Nguồn |
|---|---|---|---|---|---|
| `id` | BIGINT (tự tăng) | Có | PK | Mã hội thoại | [TK] |
| `type` | VARCHAR(10) | Có | CHECK thuộc (`direct`, `group`) | `direct` = hội thoại 1-1; `group` = nhóm | PDF mục 3 |
| `name` | VARCHAR(100) | Không | CHECK: nhóm thì bắt buộc, dài 1–100 ký tự; 1-1 thì để trống | Tên nhóm | PDF NH-01; SRS TK |
| `direct_user_low_id` | BIGINT | Không | FK → `users.id` | Với 1-1: id **nhỏ hơn** trong cặp hai người. Với nhóm: để trống. | [TK] – xem mục 3.5.1 |
| `direct_user_high_id` | BIGINT | Không | FK → `users.id` | Với 1-1: id **lớn hơn** trong cặp. Với nhóm: để trống. | [TK] |
| (ràng buộc nhóm cột) | – | – | UK (`direct_user_low_id`, `direct_user_high_id`); CHECK xem mục 3.5.1 | Bảo đảm mỗi cặp chỉ có một hội thoại 1-1 | PDF CH-01 |
| `created_by` | BIGINT | Có | FK → `users.id` | Người tạo hội thoại hoặc nhóm | PDF NH-01 |
| `created_at` | TIMESTAMPTZ | Có | Mặc định: thời điểm hiện tại | Thời điểm tạo; dùng để sắp xếp nhóm chưa có tin | SRS TK |
| `last_message_id` | BIGINT | Không | FK → `messages.id` | Tin cuối, gồm cả tin hệ thống. Được cập nhật trong **cùng giao dịch** với lúc lưu tin. | PDF CH-06; [TK] |
| `last_message_at` | TIMESTAMPTZ | Không | – | Thời điểm tin cuối, để sắp xếp danh sách hội thoại mà không phải quét bảng `messages` | PDF CH-06; [TK] |

#### 3.4.4 `conversation_members`

| Cột | Kiểu | Bắt buộc | Ràng buộc | Mô tả | Nguồn |
|---|---|---|---|---|---|
| `conversation_id` | BIGINT | Có | PK (cùng `user_id`); FK → `conversations.id` | Hội thoại | PDF mục 3 |
| `user_id` | BIGINT | Có | PK (cùng `conversation_id`); FK → `users.id` | Thành viên | PDF mục 3 |
| `role` | VARCHAR(10) | Có | CHECK thuộc (`owner`, `member`); UK có điều kiện: mỗi `conversation_id` có tối đa một dòng `role = 'owner'` | `owner` = trưởng nhóm. Hội thoại 1-1 không có `owner`. | PDF NH-01, NH-03 |
| `joined_at` | TIMESTAMPTZ | Có | Mặc định: thời điểm hiện tại | Thời điểm vào hội thoại hoặc nhóm | [TK] |

Ghi chú: khi thành viên bị xóa hoặc tự rời nhóm, dòng thành viên **bị xóa hẳn** [TK; OQ-34]. Lịch sử ai vào, ai ra vẫn còn trong các tin hệ thống ở `messages` (NH-04). Cách này khớp với giả định "quyền xem tính theo danh sách thành viên hiện tại" [SRS TK; OQ-12]. Phương án giữ lại dòng và ghi thêm cột `left_at` được nêu ở mục 3.9, nhưng **không** áp dụng cho MVP.

#### 3.4.5 `messages`

| Cột | Kiểu | Bắt buộc | Ràng buộc | Mô tả | Nguồn |
|---|---|---|---|---|---|
| `id` | BIGINT (tự tăng) | Có | PK | Mã tin. Số tăng dần nên dùng luôn làm thứ tự và mốc phân trang. | [TK] |
| `conversation_id` | BIGINT | Có | FK → `conversations.id` | Hội thoại chứa tin | PDF CH-03 |
| `sender_id` | BIGINT | Không | FK → `users.id` | Người gửi. Tin hệ thống thì để trống. | PDF CH-02, NH-02 |
| `type` | VARCHAR(10) | Có | CHECK thuộc (`text`, `system`) | Loại tin | PDF NH-04 |
| `content` | TEXT | Có | CHECK: với `text` thì dài 1–5.000 ký tự, đếm theo ký tự Unicode sau khi chuẩn hóa NFC (SRS CH-02 R3) | Nội dung: giữ nguyên văn, kể cả xuống dòng, đã chuẩn hóa NFC. Với `system` là câu đã dựng sẵn, ví dụ "A đã thêm D vào nhóm", dùng tên tại thời điểm xảy ra sự kiện. | PDF CH-02; FRS TK (F-13) |
| `system_event` | VARCHAR(20) | Không | CHECK thuộc (`member_added`, `member_removed`, `member_left`, `group_renamed`); bắt buộc khi `type = 'system'`, phải trống khi `type = 'text'` | Loại sự kiện hệ thống | PDF NH-04 |
| `system_actor_id` | BIGINT | Không | FK → `users.id` | Người thực hiện sự kiện, ví dụ trưởng nhóm | [TK] |
| `system_target_id` | BIGINT | Không | FK → `users.id` | Người bị tác động, ví dụ người bị thêm hoặc xóa | [TK] |
| `client_msg_id` | UUID | Không | UK (`sender_id`, `client_msg_id`) | Mã do trình duyệt sinh cho mỗi tin. Khi gửi lại tin lỗi, máy chủ nhận ra tin này đã lưu và không lưu thêm lần nữa. | FRS TK (F-15); NFR-13 |
| `created_at` | TIMESTAMPTZ | Có | Mặc định: thời điểm hiện tại theo đồng hồ máy chủ | Giờ máy chủ nhận tin | SRS TK |

Ràng buộc chéo cột (CHECK):
- `type = 'text'` thì `sender_id` bắt buộc có giá trị, `system_event` phải trống, và `content` dài 1–5.000 ký tự.
- `type = 'system'` thì `sender_id` phải trống và `system_event` bắt buộc có giá trị.

#### 3.4.6 `message_read_cursors`

| Cột | Kiểu | Bắt buộc | Ràng buộc | Mô tả | Nguồn |
|---|---|---|---|---|---|
| `conversation_id` | BIGINT | Có | PK (cùng `user_id`); FK (`conversation_id`, `user_id`) → `conversation_members`, xóa thành viên thì xóa theo | Hội thoại | PDF TB-01 |
| `user_id` | BIGINT | Có | PK (cùng `conversation_id`) | Người dùng | PDF TB-01 |
| `last_read_message_id` | BIGINT | Có | Mặc định 0; **chỉ được tăng**, không bao giờ giảm | Mã tin cuối mà người này đã đọc trong hội thoại. Tin có `id` lớn hơn mốc này là chưa đọc. | SRS TK (OQ-07); UC TK (U-03) |
| `updated_at` | TIMESTAMPTZ | Có | Mặc định: thời điểm hiện tại | Lần cập nhật gần nhất | [TK] |

**Giá trị ban đầu của mốc** [SRS TB-01 R7; OQ-33, OQ-68]: dòng mốc được tạo cùng lúc với dòng thành viên, trong cùng giao dịch.
- Khi tạo hội thoại 1-1 hoặc tạo nhóm: hội thoại chưa có tin nên mốc là 0.
- Khi được thêm vào nhóm đã có tin: mốc bằng `conversations.last_message_id` tại thời điểm thêm. Nhờ vậy người mới đọc được toàn bộ lịch sử, nhưng tin cũ không bị tính là chưa đọc.

`last_read_message_id` **không** khai báo khóa ngoại sang `messages`, vì giá trị 0 nghĩa là "chưa đọc tin nào".

Lý do tách thành bảng riêng thay vì thêm cột vào `conversation_members`: mốc đã đọc thay đổi rất thường xuyên (mỗi lần người dùng xem tin), còn thông tin thành viên hầu như không đổi. Tách riêng giúp hai loại thao tác không tranh nhau khóa cùng một dòng [TK].

### 3.5 Ràng buộc nghiệp vụ quan trọng

#### 3.5.1 Hội thoại 1-1 không trùng theo cặp người dùng (CH-01)

Yêu cầu [PDF CH-01]: "Nếu đã có hội thoại cũ thì mở lại, không tạo trùng."

Cách làm [TK]:

1. Với hội thoại 1-1, luôn lưu hai người theo thứ tự cố định: id nhỏ hơn vào `direct_user_low_id`, id lớn hơn vào `direct_user_high_id`. Nhờ vậy cặp (A, B) và cặp (B, A) được ghi giống hệt nhau.
2. Đặt ràng buộc **duy nhất** trên cặp cột (`direct_user_low_id`, `direct_user_high_id`). CSDL tự từ chối hội thoại thứ hai cho cùng một cặp, **kể cả khi hai người bấm mở cùng một lúc** [FRS F-17].
3. Đặt ràng buộc CHECK:
   - `type = 'direct'` thì cả hai cột phải có giá trị và `direct_user_low_id < direct_user_high_id`. Dấu "nhỏ hơn" (không có "bằng") đồng thời **chặn hội thoại với chính mình** [SRS TK; OQ-14].
   - `type = 'group'` thì cả hai cột để trống. Ràng buộc duy nhất không áp dụng cho giá trị trống, nên nhiều nhóm vẫn tồn tại song song bình thường.
4. Khi mở hội thoại 1-1, máy chủ dùng lệnh "thêm mới, nếu đã có thì lấy dòng cũ" trong một câu lệnh, để không có khoảng hở giữa bước kiểm tra và bước tạo (xem mục 3.8, ví dụ Q1).

#### 3.5.2 Người gửi phải thuộc hội thoại – kiểm tra ở máy chủ (CH-02, NH-02, NFR-04)

Yêu cầu [PDF mục 4]: "API kiểm soát quyền — người ngoài hội thoại không đọc được tin nhắn."

Cách làm [TK]:

- **Kiểm tra ở máy chủ, ngay trong câu lệnh ghi:** tin chỉ được lưu nếu tại đúng thời điểm đó tồn tại dòng (`conversation_id`, `sender_id`) trong `conversation_members`. Việc kiểm tra và việc lưu gộp trong **một câu lệnh** (mục 3.8, ví dụ Q2), nên không có khoảng hở cho trường hợp người dùng vừa bị xóa khỏi nhóm đúng lúc đang gửi tin.
- **Người gửi luôn lấy từ phiên đăng nhập**, không lấy từ dữ liệu trình duyệt gửi lên [FRS AP-11].
- **Kiểm tra tương tự cho mọi thao tác đọc:** tải lịch sử, đánh dấu đã đọc và xem danh sách đều phải kết hợp với điều kiện "là thành viên hiện tại" (mục 3.8, ví dụ Q3 và Q5).
- **Vì sao không dùng khóa ngoại** (`conversation_id`, `sender_id`) → `conversation_members`: khi một thành viên bị xóa khỏi nhóm, dòng thành viên bị xóa hẳn (mục 3.4.4). Nếu tin cũ của họ đang trỏ khóa ngoại tới dòng đó, CSDL sẽ không cho xóa, hoặc sẽ xóa luôn tin cũ. Cả hai kết quả đều sai, vì đề bài yêu cầu lưu toàn bộ lịch sử [PDF CH-03]. Do đó ràng buộc này được thực thi trong câu lệnh ghi ở máy chủ, không bằng khóa ngoại [TK].
- **Hội thoại 1-1:** hai dòng thành viên được tạo cùng lúc với hội thoại và không bao giờ thay đổi. Không có thao tác nào thêm được người thứ ba vào hội thoại 1-1 [FRS AP-05].

#### 3.5.3 Mỗi nhóm có đúng một trưởng nhóm (NH-01, NH-03)

- Ràng buộc duy nhất có điều kiện: trên `conversation_members(conversation_id)`, chỉ áp dụng cho các dòng có `role = 'owner'`. Nhờ vậy một nhóm không thể có hai trưởng nhóm [TK].
- Trưởng nhóm được ghi ngay khi tạo nhóm, trong cùng giao dịch [PDF NH-01].
- Trưởng nhóm không bị xóa và không tự rời được nhóm [SRS TK; OQ-02]. Quy tắc này được kiểm tra ở máy chủ (FRS AP-08, AP-09). MVP không có thao tác đổi trưởng nhóm, nên không cần thêm ràng buộc nào khác trong CSDL.

#### 3.5.4 Tin hệ thống đi cùng thay đổi nhóm (NH-04)

Mỗi thay đổi (thêm, xóa, rời, đổi tên) được thực hiện trong **một giao dịch** gồm ba việc:

1. thay đổi dữ liệu nhóm;
2. thêm 1 dòng tin hệ thống vào `messages`;
3. cập nhật `conversations.last_message_id` và `conversations.last_message_at`.

Nếu một trong ba việc thất bại thì toàn bộ bị hủy [UC TK; U-07]. Nhờ vậy không thể có thay đổi nào mà thiếu tin hệ thống.

### 3.6 Đếm tin chưa đọc hiệu quả, không quét toàn bộ (TB-01, CH-06)

**Nguyên tắc:** với mỗi người trong mỗi hội thoại, chỉ lưu **một con số** là `last_read_message_id`. Tin chưa đọc là các tin thỏa mãn đồng thời:

- thuộc hội thoại đó,
- có `id` lớn hơn mốc này,
- là tin văn bản (`type = 'text'`),
- không do chính người đó gửi.

Nguồn: [SRS TK; OQ-15: không đếm tin hệ thống và tin của mình].

**Vì sao không phải quét toàn bộ:**

1. Chỉ mục (`conversation_id`, `id`) trên `messages` (mục 3.7, IX-M1) cho phép CSDL **nhảy thẳng** tới đúng hội thoại và đúng đoạn sau mốc đã đọc. Khối lượng đọc tỉ lệ với **số tin chưa đọc**, không tỉ lệ với tổng số tin trong hệ thống hay trong hội thoại.
2. Giao diện chỉ cần hiển thị tối đa "99+" [SRS TK]. Vì vậy truy vấn **dừng sau 100 tin** (mục 3.8, ví dụ Q4). Dù một hội thoại có hàng nghìn tin chưa đọc, mỗi lần đếm cũng đọc tối đa 100 dòng chỉ mục.
3. Danh sách hội thoại (CH-06) đếm cho từng hội thoại của người dùng theo cách trên, rồi cộng lại thành tổng số trên tab. Mỗi hội thoại tốn một lần nhảy chỉ mục.

**Đánh dấu đã đọc (UC-11):**

- Mốc được cập nhật theo kiểu "lấy giá trị lớn hơn" giữa mốc cũ và mốc mới, nên **không bao giờ lùi** [UC U-03].
- Máy chủ kiểm tra tin được báo "đã đọc" thực sự thuộc hội thoại đó, và người báo là thành viên hiện tại (mục 3.8, ví dụ Q5).
- Khi vừa vào hội thoại hoặc nhóm, mốc được đặt bằng tin cuối hiện có, nên lịch sử cũ **không** bị tính là chưa đọc [TK; OQ-33].

**Phương án đã cân nhắc nhưng không chọn:** lưu sẵn một cột đếm `unread_count` cho mỗi thành viên, cộng 1 với mỗi tin mới và đặt về 0 khi đọc.
- Ưu điểm: đọc con số rất nhanh.
- Nhược điểm: mỗi tin nhóm phải ghi thêm vào dòng của **mọi** thành viên, và con số dễ lệch nếu một bước ghi thất bại.

MVP chọn cách đếm theo mốc ở trên [TK; OQ-33]. Nếu sau này đo thực tế thấy chậm, có thể chuyển sang cột đếm mà không phải đổi cấu trúc các bảng khác.

### 3.7 Index đề xuất và lý do

| Mã | Bảng | Index | Phục vụ | Lý do |
|---|---|---|---|---|
| IX-U1 | `users` | UK (`username`) | TK-01, TK-03 | Kiểm tra trùng khi đăng ký; tìm tài khoản khi đăng nhập |
| IX-U2 | `users` | Index trigram trên `username` và `display_name_search` | TK-06 | Tìm kiểu "chứa chuỗi" không phải quét cả bảng. Chỉ áp dụng khi dùng PostgreSQL (cần phần mở rộng `pg_trgm`). Trên SQLite mặc định **không có** index này; tìm bằng `LIKE` trên cột chữ thường, chấp nhận được ở quy mô demo [TK; HLD mục 3.7.3]. |
| IX-S1 | `sessions` | UK (`token_hash`) | TK-03, NFR-03 | Mỗi yêu cầu đều kiểm tra phiên, nên phải tra cứu nhanh |
| IX-S2 | `sessions` | (`user_id`) | TK-03 | Tra các phiên của một người, ví dụ khi đổi mật khẩu |
| IX-C1 | `conversations` | UK (`direct_user_low_id`, `direct_user_high_id`) | CH-01 | Chống trùng hội thoại 1-1, đồng thời tìm nhanh hội thoại của một cặp |
| IX-CM1 | `conversation_members` | PK (`conversation_id`, `user_id`) | NFR-04 | Kiểm tra quyền thành viên ở **mọi** thao tác |
| IX-CM2 | `conversation_members` | (`user_id`) | CH-06 | Lấy danh sách hội thoại của một người |
| IX-CM3 | `conversation_members` | UK (`conversation_id`), chỉ với dòng `role = 'owner'` | NH-01, NH-03 | Mỗi nhóm có tối đa một trưởng nhóm |
| IX-M1 | `messages` | (`conversation_id`, `id` giảm dần) | CH-03, NFR-06, TB-01 | Mở hội thoại lấy 50 tin gần nhất, tải trang cũ hơn, đếm tin chưa đọc: cả ba đều là một lần nhảy chỉ mục rồi đọc tối đa 50 hoặc 100 dòng. Đây là index quan trọng nhất cho chỉ tiêu "mở hội thoại dưới 1,5 giây" [PDF mục 4]. |
| IX-M2 | `messages` | UK (`sender_id`, `client_msg_id`) | NFR-13 | Chống lưu trùng khi gửi lại tin |
| IX-R1 | `message_read_cursors` | PK (`conversation_id`, `user_id`) | TB-01 | Đọc và cập nhật mốc đã đọc |

Lưu ý: tài liệu này **không** đưa ra số đo tốc độ. Hiệu quả thực tế của các index phải được đo ở US-25 và ghi vào `12-test-reports.md`.

### 3.8 Truy vấn mẫu (minh họa, PostgreSQL)

Các câu lệnh dưới đây chỉ để giải thích cách các ràng buộc vận hành, và được viết theo PostgreSQL. Câu lệnh chính thức trên SQLite do `09-detailed-design.md` (mục 3.7, 3.10) và mã nguồn quyết định; khác biệt về cú pháp xem mục 3.4.0. Ký hiệu `$1`, `$2`… là giá trị máy chủ truyền vào; `:me` là id người dùng **lấy từ phiên đăng nhập**.

> **Đã chạy thử khi soạn tài liệu (14/11/2026):**
> - **Cách chạy:** dựng các bảng theo mục 3.4 trên một CSDL PostgreSQL 16 tạm thời, với vài dòng dữ liệu mẫu, rồi chạy Q1–Q5 cùng các ràng buộc.
> - **Kết quả:**
>   - Q1 không tạo trùng hội thoại 1-1 và chặn hội thoại với chính mình.
>   - Q2 từ chối người ngoài và người vừa bị xóa khỏi nhóm, không lưu trùng khi gửi lại.
>   - Tin 5.000 ký tự lưu được; tin 5.001 ký tự bị chặn.
>   - Q3 trả đúng 50 tin và dùng index IX-M1.
>   - Q4 dừng đếm ở 100, không đếm tin của chính mình và tin hệ thống.
>   - Q5 không làm lùi mốc đã đọc.
>   - Nhóm không thể có hai trưởng nhóm.
>   - Xóa thành viên thì mốc đã đọc bị xóa theo, còn tin cũ của người đó vẫn giữ nguyên.
> - **Giới hạn:** đây chỉ là chạy thử cú pháp và logic của thiết kế dữ liệu. **Không phải** kiểm thử ứng dụng và **không có** số đo hiệu năng. Kết quả nghiệm thu vẫn phải ghi ở `12-test-reports.md`.

**Q1 – Mở hoặc tạo hội thoại 1-1, không trùng (CH-01):**

```sql
INSERT INTO conversations (type, direct_user_low_id, direct_user_high_id, created_by)
VALUES ('direct', LEAST(:me, $2), GREATEST(:me, $2), :me)
ON CONFLICT (direct_user_low_id, direct_user_high_id) DO NOTHING
RETURNING id;
-- Không có dòng trả về: hội thoại đã tồn tại, đọc lại theo cặp (LEAST, GREATEST).
-- Khi tạo mới: cùng giao dịch thêm 2 dòng conversation_members và 2 dòng message_read_cursors.
```

**Q2 – Lưu tin, chỉ khi người gửi là thành viên hiện tại (CH-02, NFR-04):**

```sql
INSERT INTO messages (conversation_id, sender_id, type, content, client_msg_id)
SELECT $1, :me, 'text', $2, $3
WHERE EXISTS (
  SELECT 1 FROM conversation_members
  WHERE conversation_id = $1 AND user_id = :me
  FOR SHARE                      -- giữ dòng thành viên trong lúc ghi tin
)
ON CONFLICT (sender_id, client_msg_id) DO NOTHING
RETURNING id, created_at;
-- Không có dòng trả về: hoặc không phải thành viên (trả E-CH02-03), hoặc là tin gửi lại đã lưu trước đó.
-- Cùng giao dịch: cập nhật conversations.last_message_id, last_message_at.
```

**Q3 – Tải 50 tin, chỉ cho thành viên (CH-03):**

```sql
SELECT m.id, m.sender_id, m.type, m.content, m.created_at
FROM messages m
WHERE m.conversation_id = $1
  AND m.id < $2                 -- mốc: id tin cũ nhất đang có; lần đầu dùng giá trị rất lớn
  AND EXISTS (SELECT 1 FROM conversation_members
              WHERE conversation_id = $1 AND user_id = :me)
ORDER BY m.id DESC
LIMIT 50;
```

**Q4 – Đếm tin chưa đọc, dừng ở 100 (TB-01, CH-06):**

```sql
SELECT cm.conversation_id,
       (SELECT count(*) FROM (
          SELECT 1 FROM messages m
          WHERE m.conversation_id = cm.conversation_id
            AND m.id > rc.last_read_message_id
            AND m.type = 'text'
            AND m.sender_id <> :me
          LIMIT 100) t) AS unread      -- 100 thì giao diện hiển thị "99+"
FROM conversation_members cm
JOIN message_read_cursors rc USING (conversation_id, user_id)
WHERE cm.user_id = :me;
```

**Q5 – Đánh dấu đã đọc, mốc không bao giờ lùi (UC-11):**

```sql
UPDATE message_read_cursors rc
SET last_read_message_id = GREATEST(rc.last_read_message_id, $2), updated_at = now()
WHERE rc.conversation_id = $1 AND rc.user_id = :me
  AND EXISTS (SELECT 1 FROM messages WHERE id = $2 AND conversation_id = $1);
-- Không cập nhật được dòng nào: không phải thành viên, hoặc tin không thuộc hội thoại → từ chối.
```

### 3.9 Lưu trữ, xóa dữ liệu và thời hạn lưu – **chỉ là giả định**

Đề bài **không** quy định xóa mềm hay thời hạn lưu dữ liệu. Đề bài chỉ yêu cầu "lưu toàn bộ lịch sử ở server" [PDF CH-03] và "tin nhắn không mất khi restart service" [PDF mục 4]. Vì vậy:

| Mã | Chủ đề | Cách làm trong MVP | Trạng thái |
|---|---|---|---|
| R-01 | Tin nhắn | Lưu vĩnh viễn; MVP không có chức năng xóa tin (thu hồi tin TN-11 là phần mở rộng). Không có cột `deleted_at`. | Giả định [TK] – **không** coi là yêu cầu |
| R-02 | Tài khoản | MVP không có chức năng xóa hay khóa tài khoản (khóa tài khoản QT-01 là phần mở rộng). Không có cột `deleted_at`. | Giả định [TK] |
| R-03 | Thành viên rời hoặc bị xóa | Xóa hẳn dòng thành viên và mốc đã đọc; lịch sử vào/ra nằm trong tin hệ thống. Phương án thay thế là giữ dòng và thêm cột `left_at`: được nêu ra nhưng **không** áp dụng. | Giả định [TK; OQ-34] |
| R-04 | Phiên đã hết hạn hoặc đã hủy | Được phép giữ nguyên trong bảng. Việc dọn dẹp định kỳ là tùy chọn vận hành, không phải yêu cầu MVP. | Giả định [TK; OQ-35] |
| R-05 | Sao lưu | Không thuộc phạm vi ERD. Do `13-deployment.md` quyết định nếu nhóm thấy cần. | Ngoài phạm vi |

### 3.10 Dữ liệu cho phần mở rộng – NOT MVP

Các bảng hoặc cột dưới đây **không** được tạo trong MVP [PDF mục 6]. Chúng chỉ được ghi lại để thấy sơ đồ hiện tại có thể mở rộng mà không phải phá vỡ cấu trúc.

| Mã đề bài | Dữ liệu cần thêm nếu làm |
|---|---|
| CH-04, NH-05 | Trạng thái tin cho từng người nhận. Một phần đã có thể suy ra từ `message_read_cursors`. |
| CH-05 | Trạng thái online. Đề bài gợi ý dùng Redis, không lưu trong CSDL chính [PDF mục 7]. |
| QT-01, QT-02 | Cột khóa tài khoản trên `users`; vai trò quản trị |
| TN-01 đến TN-07 | Bảng file đính kèm, reaction, cột tin được trả lời |
| TK-07 đến TK-11 | Cột email trên `users`; bảng mã đặt lại mật khẩu dùng một lần |
| TN-10 đến TN-14 | Cột thời điểm sửa và thu hồi trên `messages`; bảng lưu bản gốc phục vụ kiểm toán. (TN-12 trong nhóm ẩn danh không cần thêm cột: tin bị xóa hẳn khỏi `anon_messages`, mục 3.11.) |

### 3.11 Dữ liệu của phần mở rộng AD – Nhóm chat ẩn danh (Could) [QĐ-AD]

Nguồn: SRS mục 3.9 (R-AD-xx), FRS mục 3.8–3.10. Dữ liệu AD nằm trong **5 bảng riêng** có tiền tố `anon_`. Không sửa bảng nào của MVP. Bảng được tạo bằng migration mới `002_anon.sql`, viết 2 bản (SQLite và PostgreSQL); **không sửa** `001_init.sql` (HLD G-08; LLD mục 3.14.7).

#### 3.11.1 Danh sách thực thể AD

| Bảng | Giải thích bằng lời | Mã yêu cầu chính |
|---|---|---|
| `anon_groups` | Sổ nhóm ẩn danh: tên nhóm, người tạo, thời điểm tạo | AD-01, AD-06 |
| `anon_members` | Ai đang ở nhóm ẩn danh nào, vai trò, biệt danh hiện tại. Đây là "chìa khóa" của mọi kiểm tra quyền AD. | AD-01 đến AD-06, NFR-14 |
| `anon_used_aliases` | Danh sách biệt danh **đã từng** cấp trong từng nhóm, để không bao giờ cấp lại | AD-03 (R-AD-11, R-AD-12) |
| `anon_invites` | Lời mời và yêu cầu duyệt, kèm trạng thái và hạn 7 ngày | AD-02 |
| `anon_messages` | Tin văn bản và tin hệ thống của nhóm ẩn danh, mỗi tin có thời điểm hết hạn | AD-04, AD-05 |

#### 3.11.2 Sơ đồ ERD của AD

```mermaid
erDiagram
    users {
        bigint id PK
    }
    anon_groups {
        bigint id PK "Tự tăng"
        varchar name "1-100 ký tự sau trim, NFC"
        bigint created_by FK "Người tạo, không bao giờ trả ra API"
        timestamptz created_at "Theo đồng hồ máy chủ"
    }
    anon_members {
        bigint group_id PK, FK "Xóa theo nhóm"
        bigint user_id PK, FK
        varchar role "owner hoặc member"
        varchar alias_code UK "Duy nhất trong nhóm, ví dụ dua-hau"
        timestamptz joined_at
    }
    anon_used_aliases {
        bigint group_id PK, FK "Xóa theo nhóm"
        varchar alias_code PK "Đã từng cấp trong nhóm"
    }
    anon_invites {
        bigint id PK
        bigint group_id FK "Xóa theo nhóm"
        bigint invitee_id FK "Người được mời"
        bigint inviter_id FK "Người mời, không bao giờ trả ra API"
        varchar status "pending_owner, pending_invitee, accepted, declined, rejected, cancelled, expired"
        timestamptz created_at
        timestamptz expires_at "Tạo hoặc duyệt + 7 ngày"
        timestamptz decided_at "Thời điểm sang trạng thái kết thúc"
    }
    anon_messages {
        bigint id PK "Tăng dần, dùng để sắp xếp và phân trang"
        bigint group_id FK "Xóa theo nhóm"
        bigint sender_id FK "NULL với tin hệ thống"
        varchar sender_alias_code "Biệt danh lúc gửi, NULL với tin hệ thống"
        varchar type "text hoặc system"
        text content "Tin văn bản 1-2000 ký tự"
        varchar client_msg_id "Chống gửi trùng"
        timestamptz created_at "Theo đồng hồ máy chủ"
        timestamptz expires_at "created_at + 900 giây"
    }

    anon_groups ||--o{ anon_members : "gồm"
    anon_groups ||--o{ anon_used_aliases : "đã dùng"
    anon_used_aliases ||--o| anon_members : "đang mang"
    anon_groups ||--o{ anon_invites : "có lời mời"
    anon_groups ||--o{ anon_messages : "chứa"
    users ||--o{ anon_members : "tham gia"
    users ||--o{ anon_invites : "được mời"
    users |o--o{ anon_messages : "gửi"
    users ||--o{ anon_groups : "tạo"
```

#### 3.11.3 Các mối quan hệ của AD

| Quan hệ | Loại | Diễn giải |
|---|---|---|
| `users` – `anon_groups` (qua `anon_members`) | n – n | Một người ở nhiều nhóm ẩn danh; một nhóm có 1–50 thành viên (R-AD-09) |
| `anon_groups` – `anon_members`, `anon_used_aliases`, `anon_invites`, `anon_messages` | 1 – n | **Mọi khóa ngoại tới `anon_groups` dùng ON DELETE CASCADE**: giải tán nhóm là xóa một dòng `anon_groups`, CSDL tự xóa mọi dữ liệu liên quan (R-AD-29b) |
| `anon_used_aliases` – `anon_members` | 1 – 0..1 | Biệt danh của thành viên phải nằm trong danh sách đã dùng của nhóm (khóa ngoại kép `group_id`, `alias_code`). Người rời nhóm thì dòng thành viên bị xóa, dòng đã dùng ở lại, nên biệt danh không được cấp lại (R-AD-12). |
| `users` – `anon_invites` | 1 – n (hai vai) | `invitee_id`: người được mời; `inviter_id`: người mời hoặc đề xuất. `inviter_id` chỉ để lưu vết nội bộ, không trả ra API (R-AD-07, R-AD-08a). |
| `users` – `anon_messages` | 0..1 – n | Tin văn bản có người gửi; tin hệ thống không có. `sender_id` chỉ dùng cho R-AD-15 và bị xóa cùng tin. |

#### 3.11.4 Từ điển dữ liệu AD

Kiểu dữ liệu ghi theo PostgreSQL; ánh xạ sang SQLite như mục 3.4.0. **Mọi cột thời gian của bảng AD do ứng dụng ghi theo đồng hồ của máy chủ** (`ctx.clock` – LLD), không dùng giá trị mặc định của CSDL. Lý do: thời điểm hết hạn tính từ đồng hồ này (R-AD-17), và kiểm thử tự động cần thay được đồng hồ. Trên SQLite, thời gian lưu dạng chữ ISO-8601 UTC đủ mili giây (`YYYY-MM-DDTHH:MM:SS.sssZ`) để phép so sánh chữ cho kết quả đúng thứ tự thời gian [TK].

**`anon_groups`**

| Cột | Kiểu | Bắt buộc | Ràng buộc | Mô tả | Nguồn |
|---|---|---|---|---|---|
| `id` | BIGINT (tự tăng) | Có | PK | Mã nhóm | [TK] |
| `name` | VARCHAR(100) | Có | CHECK độ dài sau trim 1–100 | Tên nhóm, đã chuẩn hóa NFC | R-AD-01 |
| `created_by` | BIGINT | Có | FK → `users.id` | Người tạo. **Không** trả ra API; không đổi khi chuyển quyền (vai trò hiện tại nằm ở `anon_members.role`) | [QĐ-AD] |
| `created_at` | TIMESTAMPTZ | Có | – | Thời điểm tạo | [TK] |

**`anon_members`**

| Cột | Kiểu | Bắt buộc | Ràng buộc | Mô tả | Nguồn |
|---|---|---|---|---|---|
| `group_id` | BIGINT | Có | PK (cùng `user_id`); FK → `anon_groups.id` ON DELETE CASCADE | Nhóm | [QĐ-AD] |
| `user_id` | BIGINT | Có | PK; FK → `users.id` | Thành viên | [QĐ-AD] |
| `role` | VARCHAR(10) | Có | CHECK `role IN ('owner','member')`; UK có điều kiện: một `owner` mỗi nhóm (IX-AM3) | Vai trò | R-AD-01 |
| `alias_code` | VARCHAR(40) | Có | UK (`group_id`, `alias_code`); FK (`group_id`, `alias_code`) → `anon_used_aliases` | Mã biệt danh, ví dụ `dua-hau`, `xoai-2`. Tên và emoji tra từ danh sách quả dùng chung (`FRUIT_ALIASES`), không lưu trong CSDL. | R-AD-11, R-AD-11a |
| `joined_at` | TIMESTAMPTZ | Có | – | Thời điểm vào nhóm. **Không** dùng để sắp xếp danh sách biệt danh (R-AD-14a) | [TK] |

**`anon_used_aliases`**

| Cột | Kiểu | Bắt buộc | Ràng buộc | Mô tả | Nguồn |
|---|---|---|---|---|---|
| `group_id` | BIGINT | Có | PK (cùng `alias_code`); FK → `anon_groups.id` ON DELETE CASCADE | Nhóm | [QĐ-AD] |
| `alias_code` | VARCHAR(40) | Có | PK | Biệt danh đã từng cấp. Ghi **trước** khi thêm thành viên trong cùng giao dịch; vi phạm PK nghĩa là cấp trùng, giao dịch thử lại với biệt danh khác. | R-AD-12 |

**`anon_invites`**

| Cột | Kiểu | Bắt buộc | Ràng buộc | Mô tả | Nguồn |
|---|---|---|---|---|---|
| `id` | BIGINT (tự tăng) | Có | PK | Mã lời mời | [TK] |
| `group_id` | BIGINT | Có | FK → `anon_groups.id` ON DELETE CASCADE | Nhóm | [QĐ-AD] |
| `invitee_id` | BIGINT | Có | FK → `users.id` | Người được mời | R-AD-03 |
| `inviter_id` | BIGINT | Có | FK → `users.id` | Người mời hoặc đề xuất. **Không** trả ra API | R-AD-07, R-AD-08a |
| `status` | VARCHAR(20) | Có | CHECK thuộc 7 giá trị: `pending_owner`, `pending_invitee`, `accepted`, `declined`, `rejected`, `cancelled`, `expired`; UK có điều kiện (IX-AI1) | Trạng thái (vòng đời ở `04-use-cases.md` UC-AD-02) | R-AD-03 đến R-AD-05, R-AD-10, R-AD-10a |
| `created_at` | TIMESTAMPTZ | Có | – | Thời điểm tạo | [TK] |
| `expires_at` | TIMESTAMPTZ | Có | CHECK `expires_at > created_at` | `created_at` + 7 ngày; đặt lại = thời điểm duyệt + 7 ngày khi trưởng nhóm duyệt | R-AD-10, R-AD-10a |
| `decided_at` | TIMESTAMPTZ | Không | – | Thời điểm sang trạng thái kết thúc (`accepted`, `declined`, `rejected`, `cancelled`, `expired`); trống khi đang chờ | [TK] |

**`anon_messages`**

| Cột | Kiểu | Bắt buộc | Ràng buộc | Mô tả | Nguồn |
|---|---|---|---|---|---|
| `id` | BIGINT (tự tăng) | Có | PK | Mã tin, tăng dần | [TK] |
| `group_id` | BIGINT | Có | FK → `anon_groups.id` ON DELETE CASCADE | Nhóm | [QĐ-AD] |
| `sender_id` | BIGINT | Không | FK → `users.id`; trống với tin hệ thống | **Chỉ** dùng cho cờ "của tôi", chống gửi trùng, giới hạn tốc độ (R-AD-15). Không trả ra API. | R-AD-15 |
| `sender_alias_code` | VARCHAR(40) | Không | Trống với tin hệ thống | Biệt danh của người gửi **tại thời điểm gửi**; giữ nguyên khi người đó rời hoặc bị xóa | R-AD-26 |
| `type` | VARCHAR(10) | Có | CHECK `type IN ('text','system')` | Loại tin | R-AD-27 |
| `content` | TEXT | Có | CHECK: tin `text` dài 1–2.000 ký tự; tin `system` dài 1–200 ký tự | Nội dung, chuẩn hóa NFC. Tin hệ thống lưu câu đã điền biệt danh theo mẫu S-AD-xx (FRS mục 3.6). | R-AD-16, R-AD-27 |
| `client_msg_id` | VARCHAR(64) | Không | UK (`group_id`, `sender_id`, `client_msg_id`); trống với tin hệ thống | Mã chống trùng do trình duyệt tạo | R-AD-21 |
| `created_at` | TIMESTAMPTZ | Có | – | Thời điểm máy chủ ghi | R-AD-17 |
| `expires_at` | TIMESTAMPTZ | Có | CHECK `expires_at > created_at` | `created_at` + `ANON_MESSAGE_TTL_SECONDS` (mặc định 900) | R-AD-17 |

Ràng buộc CHECK chung của `anon_messages`: (`type = 'text'` và `sender_id`, `sender_alias_code`, `client_msg_id` đều có giá trị) **hoặc** (`type = 'system'` và cả ba cột đều trống).

#### 3.11.5 Ràng buộc nghiệp vụ quan trọng của AD

| Mã | Ràng buộc | Cách bảo đảm |
|---|---|---|
| RB-AD-01 | Mỗi nhóm luôn có **đúng** 1 trưởng nhóm (R-AD-01) | "Tối đa 1": IX-AM3. "Ít nhất 1": tạo nhóm và thêm trưởng nhóm trong cùng giao dịch; chuyển quyền làm trong **một** giao dịch theo thứ tự hạ trưởng nhóm cũ rồi mới nâng người mới (nếu đảo thứ tự, IX-AM3 báo lỗi); trưởng nhóm không thể tự rời hay tự xóa mình (R-AD-26a, R-AD-33). |
| RB-AD-02 | Biệt danh không trùng, không dùng lại trong nhóm (R-AD-11, R-AD-12) | PK `anon_used_aliases` + UK (`group_id`, `alias_code`) trên `anon_members` + khóa ngoại kép |
| RB-AD-03 | Một lời mời đang chờ cho mỗi (nhóm, người) (R-AD-06) | IX-AI1: UK (`group_id`, `invitee_id`) với `status IN ('pending_owner','pending_invitee')`. Lời mời quá hạn được chuyển sang `expired` trong cùng giao dịch trước khi tạo lời mời mới (R-AD-10a), nên không chặn lời mời mới. |
| RB-AD-04 | Tối đa 50 người (R-AD-09) | Đếm trong giao dịch: số dòng `anon_members` + số lời mời `pending_invitee` còn hạn ≤ 50 (QA6). SQLite: giao dịch ghi `BEGIN IMMEDIATE`. PostgreSQL: khóa dòng `anon_groups` (`SELECT … FOR UPDATE`) trước khi đếm. |
| RB-AD-05 | Tin hết hạn không bao giờ được trả về (R-AD-18) | Mọi truy vấn đọc `anon_messages` có điều kiện `expires_at > :now` (QA2) |
| RB-AD-06 | Người gửi, người đọc phải là thành viên hiện tại (GR-AD-01) | Điều kiện EXISTS trên `anon_members` trong câu lệnh đọc và ghi (QA1, QA2), giống E-04 |
| RB-AD-07 | Giải tán xóa sạch (R-AD-29b) | `DELETE FROM anon_groups WHERE id = :g`; ON DELETE CASCADE ở mọi bảng AD. SQLite phải bật khóa ngoại (đã bật mỗi khi mở kết nối, mục 3.4.0). |
| RB-AD-08 | Không có quan hệ nào giữa bảng AD và bảng MVP ngoài `users` | Không có khóa ngoại tới `conversations`, `messages`; TB-01, CH-06 không đọc bảng AD (BRD C-06) |

#### 3.11.6 Index của AD

| Mã | Bảng | Index | Phục vụ | Lý do |
|---|---|---|---|---|
| IX-AM1 | `anon_members` | PK (`group_id`, `user_id`) | GR-AD-01 | Kiểm tra thành viên ở **mọi** thao tác AD |
| IX-AM2 | `anon_members` | (`user_id`) | R-AD-02 | Danh sách nhóm ẩn danh của một người |
| IX-AM3 | `anon_members` | UK (`group_id`) với `role = 'owner'` | R-AD-01 | Tối đa một trưởng nhóm |
| IX-AM4 | `anon_members` | UK (`group_id`, `alias_code`) | R-AD-11 | Biệt danh duy nhất; tìm thành viên theo biệt danh khi xóa thành viên hoặc chuyển quyền |
| IX-AU1 | `anon_used_aliases` | PK (`group_id`, `alias_code`) | R-AD-12 | Không cấp lại biệt danh |
| IX-AI1 | `anon_invites` | UK (`group_id`, `invitee_id`) với `status IN ('pending_owner','pending_invitee')` | R-AD-06 | Một lời mời đang chờ mỗi người mỗi nhóm |
| IX-AI2 | `anon_invites` | (`invitee_id`, `status`) | R-AD-07 | Danh sách lời mời của tôi; số đếm trên mục "Lời mời" |
| IX-AI3 | `anon_invites` | (`group_id`, `status`) | R-AD-08a, R-AD-09 | Danh sách yêu cầu chờ duyệt; đếm lời mời `pending_invitee` |
| IX-ANM1 | `anon_messages` | (`group_id`, `id`) | R-AD-16a, R-AD-18 | Tải 50 tin gần nhất và trang cũ hơn |
| IX-ANM2 | `anon_messages` | (`expires_at`) | R-AD-19 | Xóa tin hết hạn của toàn hệ thống (bộ hẹn giờ) không phải quét cả bảng |
| IX-ANM3 | `anon_messages` | UK (`group_id`, `sender_id`, `client_msg_id`) | R-AD-21 | Chống gửi trùng. Phần đầu (`group_id`, `sender_id`) cũng dùng cho đếm giới hạn tốc độ (QA5). |

#### 3.11.7 Truy vấn mẫu của AD (minh họa, PostgreSQL)

Tham số `:now` là thời điểm theo đồng hồ máy chủ, do ứng dụng truyền vào (không dùng `now()` của CSDL).

**QA1 – Kiểm tra thành viên và lấy vai trò (mọi thao tác AD):**

```sql
SELECT role, alias_code FROM anon_members WHERE group_id = :g AND user_id = :me;
-- Không có dòng → 404 CONVERSATION_NOT_FOUND (GR-AD-01)
```

**QA2 – Tải 50 tin còn hạn, chỉ cho thành viên (R-AD-16a, R-AD-18):**

```sql
SELECT m.id, m.type, m.content, m.sender_alias_code, m.created_at, m.expires_at,
       (m.sender_id = :me) AS mine
FROM anon_messages m
WHERE m.group_id = :g
  AND m.expires_at > :now
  AND (:before IS NULL OR m.id < :before)
  AND EXISTS (SELECT 1 FROM anon_members am WHERE am.group_id = :g AND am.user_id = :me)
ORDER BY m.id DESC
LIMIT 50;
```

**QA3 – Xóa tin hết hạn của một nhóm (R-AD-19a):**

```sql
DELETE FROM anon_messages WHERE group_id = :g AND expires_at <= :now;
```

**QA4 – Bộ hẹn giờ xóa toàn bộ tin hết hạn (R-AD-19b):**

```sql
DELETE FROM anon_messages WHERE expires_at <= :now RETURNING group_id, id;
-- Ứng dụng gom theo group_id để phát anon:messages_expired
```

**QA5 – Đếm tin trong 60 giây qua để giới hạn tốc độ (R-AD-21):**

```sql
SELECT count(*) FROM anon_messages
WHERE group_id = :g AND sender_id = :me AND created_at > :now - interval '60 seconds';
-- ≥ 10 → 429 ANON_RATE_LIMITED
```

**QA6 – Đếm chỗ trong nhóm (R-AD-09), trong giao dịch:**

```sql
SELECT (SELECT count(*) FROM anon_members WHERE group_id = :g)
     + (SELECT count(*) FROM anon_invites
        WHERE group_id = :g AND status = 'pending_invitee' AND expires_at > :now) AS used;
-- Mời, duyệt: used + 1 > 50 → ANON_GROUP_FULL.
-- Đồng ý: chỉ cần còn chỗ cho 1 thành viên: (SELECT count(*) FROM anon_members WHERE group_id = :g) >= 50 → ANON_GROUP_FULL
-- (lời mời của chính người này đã được tính lúc mời hoặc duyệt – LLD 3.14.9.5).
```

**QA7 – Chuyển quyền trong một giao dịch (R-AD-29a, R-AD-31):**

```sql
UPDATE anon_members SET role = 'member' WHERE group_id = :g AND user_id = :me AND role = 'owner';
UPDATE anon_members SET role = 'owner'  WHERE group_id = :g AND alias_code = :alias AND user_id <> :me;
-- Lệnh thứ hai cập nhật 0 dòng → ROLLBACK, ANON_TRANSFER_TARGET_INVALID
-- leave = true: DELETE FROM anon_members WHERE group_id = :g AND user_id = :me;
```

**QA8 – Giải tán (R-AD-29b):**

```sql
SELECT user_id FROM anon_members WHERE group_id = :g;  -- lấy người nhận sự kiện trước
DELETE FROM anon_groups WHERE id = :g;                  -- CASCADE xóa 4 bảng còn lại
```

#### 3.11.8 Lưu trữ và xóa dữ liệu của AD

| Mã | Chủ đề | Cách làm | Nguồn |
|---|---|---|---|
| R-06 | Tin ẩn danh | Xóa vật lý khi hết hạn theo hai lớp (R-AD-19); xóa ngay khi trưởng nhóm xóa (R-AD-24, R-AD-25). Đây là **ngoại lệ** của R-01 và NFR-07. Không cam kết xóa khỏi bản sao lưu của dịch vụ CSDL (BRD R-12). | [QĐ-AD] |
| R-07 | Thành viên AD rời hoặc bị xóa | Xóa hẳn dòng `anon_members`; dòng `anon_used_aliases` ở lại. Tin đã gửi giữ `sender_alias_code` tới khi hết hạn. | R-AD-12, R-AD-26 |
| R-08 | Lời mời AD | Giữ dòng ở trạng thái kết thúc (`accepted`, `declined`, …) cho tới khi nhóm bị giải tán. Không trả lời mời đã kết thúc ra API. | R-AD-08a [TK] |
| R-09 | Nhóm AD giải tán | Xóa hẳn nhóm và mọi dữ liệu liên quan (CASCADE) | R-AD-29b |

## 4. Bảng truy vết yêu cầu

| Mã | Yêu cầu | Bảng / cột / ràng buộc đáp ứng |
|---|---|---|
| TK-01 | Đăng ký, tên đăng nhập duy nhất | `users.username` UK + CHECK mẫu; `display_name` |
| TK-02 | Mật khẩu băm bcrypt/argon2 | `users.password_hash`; không có cột mật khẩu gốc |
| TK-03 | Đăng nhập/đăng xuất, phiên có hạn | `sessions.expires_at`, `revoked_at`, `token_hash` UK |
| TK-04 | Đổi mật khẩu | `users.password_hash`, `updated_at` |
| TK-05 | Hồ sơ cá nhân | `users.display_name`. Avatar là chữ cái đầu, không lưu ảnh. |
| TK-06 | Tìm người dùng | `users.username`, `display_name_search`; IX-U2 |
| CH-01 | Hội thoại 1-1 không trùng | `conversations.direct_user_low_id/high_id` UK + CHECK (mục 3.5.1) |
| CH-02 | Gửi tin, tối đa 5.000 ký tự | `messages.content` CHECK; Q2 kiểm tra thành viên |
| CH-03 | Lưu toàn bộ lịch sử, 50 tin mỗi trang | `messages`; IX-M1; Q3 |
| CH-06 | Danh sách theo tin mới nhất | `conversations.last_message_id`, `last_message_at`; IX-CM2; Q4 |
| NH-01 | Tạo nhóm, người tạo là trưởng nhóm | `conversations.type = 'group'`, `name`, `created_by`; `conversation_members.role = 'owner'`; IX-CM3 |
| NH-02 | Nhắn tin nhóm, hiện tên người gửi | `messages.sender_id` → `users.display_name` |
| NH-03 | Quản lý thành viên | Thêm/xóa dòng `conversation_members`; `role`; `conversations.name`. Thêm thành viên thì tạo dòng `message_read_cursors` với mốc ban đầu (mục 3.4.6); xóa thành viên thì dòng mốc bị xóa theo. |
| NH-04 | Tin hệ thống | `messages.type = 'system'`, `system_event`, `system_actor_id`, `system_target_id` |
| TB-01 | Số tin chưa đọc | `message_read_cursors.last_read_message_id` (mốc ban đầu theo mục 3.4.6, SRS TB-01 R7); IX-M1; Q4, Q5 |
| NFR-02 | Băm mật khẩu | `users.password_hash`; `sessions.token_hash` cũng chỉ lưu giá trị băm |
| NFR-03 | Phiên có hạn, đăng xuất hủy phiên | `sessions` |
| NFR-04 | Người ngoài không đọc được | `conversation_members` (IX-CM1); điều kiện EXISTS trong Q2, Q3, Q5 |
| NFR-06 | Mở 50 tin < 1,5 giây | IX-M1. Cần đo thật. |
| NFR-07 | Không mất tin khi khởi động lại | Mọi tin lưu trong bảng `messages` của CSDL, không chỉ trong bộ nhớ. Tin ẩn danh lưu trong `anon_messages` (cũng trong CSDL), **trừ** tin tự xóa theo AD-04 (R-06). |
| NFR-08 | Unicode tiếng Việt | CSDL mã hóa UTF-8; ứng dụng chuẩn hóa NFC trước khi lưu |
| NFR-09 | Tìm kiếm không phân biệt hoa thường | `username` lưu chữ thường; `display_name_search` |
| NFR-13 | Gửi lại không trùng (khuyến khích) | `messages.client_msg_id`; IX-M2 |
| AD-01 | Tạo nhóm ẩn danh | `anon_groups`; `anon_members.role = 'owner'`; IX-AM3; IX-AM2 (danh sách) |
| AD-02 | Mời và phê duyệt | `anon_invites` (`status`, `expires_at`, `decided_at`); IX-AI1 đến IX-AI3; QA6 |
| AD-03 | Biệt danh hoa quả | `anon_members.alias_code`; `anon_used_aliases`; IX-AM4, IX-AU1 |
| AD-04 | Tin nhắn và tự xóa | `anon_messages` (`expires_at`, `client_msg_id`); IX-ANM1 đến IX-ANM3; QA2 đến QA5 |
| AD-05 | Quyền trưởng nhóm | `anon_members.role`; xóa dòng `anon_messages`, `anon_members` |
| AD-06 | Rời nhóm, chuyển quyền, giải tán | QA7 (một giao dịch); QA8 (ON DELETE CASCADE) |
| NFR-14 | Ẩn danh | `created_by`, `inviter_id`, `sender_id` không bao giờ trả ra API; biệt danh lưu ở `alias_code`, `sender_alias_code` |
| NFR-15 | Tin hết hạn không trả về và bị xóa | `anon_messages.expires_at`; IX-ANM2; QA2 đến QA4 |

Kết quả: cả 15 mã MVP đều có bảng và cột đáp ứng. Không có bảng nào được tạo cho các mã ở PDF mục 6. Cả 6 mã AD có bảng và cột đáp ứng trong 5 bảng `anon_*`.

## 5. ASSUMPTIONS / OPEN QUESTIONS

### 5.1 Câu hỏi mới cần quyết định

| Mã | Câu hỏi | Ảnh hưởng | Giả định tạm đang áp dụng |
|---|---|---|---|
| OQ-31 | Dùng hệ quản trị CSDL nào? Bản nào? PDF mục 7 chỉ gợi ý PostgreSQL. | Kiểu dữ liệu, index trigram (IX-U2), câu lệnh ở mục 3.8 | **Đã có đề xuất** ở HLD ADR-01: SQLite mặc định, PostgreSQL thay thế; chờ nhóm xác nhận (HLD OQ-38). Mô hình logic dùng chung; ánh xạ ở mục 3.4.0. CSDL dùng mã hóa UTF-8. |
| OQ-32 | Đề bài cho phép "JWT hoặc session". Nhóm chọn cách nào? | Bảng `sessions` | **Đã có đề xuất** ở HLD ADR-02: chuỗi phiên ngẫu nhiên do máy chủ cấp, gửi trong cookie, chỉ lưu giá trị băm trong `sessions`; chờ xác nhận (HLD OQ-38). |
| OQ-33 | Đếm chưa đọc bằng cách tính theo mốc (đã chọn), hay lưu sẵn cột đếm? Người mới vào nhóm có bị tính toàn bộ tin cũ là chưa đọc không? | TB-01, AT-04 | Tính theo mốc, dừng ở 100. Người mới vào bắt đầu với mốc bằng tin cuối hiện có, nên tin cũ không tính là chưa đọc. Giả định này đã được đưa vào SRS v0.2 (TB-01 R7, OQ-68) và FRS v0.2 (AC-FRS15-4). |
| OQ-34 | Thành viên rời hoặc bị xóa: xóa hẳn dòng, hay giữ lại kèm `left_at`? | NH-03, quyền xem (OQ-12), khả năng tra cứu sau này | Xóa hẳn dòng; lịch sử vào/ra nằm trong tin hệ thống |
| OQ-35 | Có cần quy định thời hạn lưu tin nhắn hoặc dọn phiên hết hạn không? | Mục 3.9 | Không. Tin lưu vĩnh viễn; không xóa mềm; dọn phiên là tùy chọn vận hành. |

### 5.2 Câu hỏi kế thừa, vẫn đang mở

| Mã | Nội dung tóm tắt | Ảnh hưởng tới ERD | Giả định đang áp dụng |
|---|---|---|---|
| OQ-01 | "2 thành viên" đã tính người tạo chưa? | Không ảnh hưởng cấu trúc; máy chủ kiểm tra lúc tạo nhóm | Chưa tính |
| OQ-02 | Trưởng nhóm có được rời nhóm không? | IX-CM3 | Nhóm thường: không. Nhóm ẩn danh: có, qua chuyển quyền hoặc giải tán (QA7, QA8) |
| OQ-81 đến OQ-91 (SRS) | Câu hỏi của AD | `anon_invites.status` có thêm `expired` (OQ-82); `alias_code` có dạng `<mã quả>-<số>` (OQ-90) | Đã chốt 15/11/2026 |
| OQ-06 | Thời hạn phiên | `sessions.expires_at` | 8 giờ |
| OQ-07 | Thế nào là "đã đọc"? | Thời điểm cập nhật `last_read_message_id` | Hội thoại đang mở và tab đang được chọn |
| OQ-09 | Quy tắc tên đăng nhập | CHECK trên `users.username` | `^[a-z0-9._]{3,30}$` |
| OQ-12 | Quyền xem sau khi rời hoặc bị xóa | Q3: kiểm tra thành viên hiện tại | Mất quyền xem cả tin cũ |
| OQ-14 | Chat với chính mình | CHECK `low < high` | Không cho phép |
| OQ-15 | Tin hệ thống có tính chưa đọc không? | Điều kiện `type = 'text'` trong Q4 | Không tính |
| OQ-22 | Nhiều phiên cùng lúc | Quan hệ 1 – n giữa `users` và `sessions` | Cho phép |
| Các câu khác (OQ-03 đến OQ-05, OQ-08, OQ-10, OQ-11, OQ-16 đến OQ-21, OQ-23 đến OQ-30) | Không ảnh hưởng cấu trúc dữ liệu | – | Như các tài liệu trước |

### 5.3 Lựa chọn thiết kế / giả định mới [TK] của tài liệu này

| Mã | Giả định | Vị trí |
|---|---|---|
| E-01 | Mô hình logic dùng chung cho SQLite (mặc định, HLD ADR-01) và PostgreSQL; kiểu dữ liệu ghi theo PostgreSQL kèm bảng ánh xạ sang SQLite; mã hóa UTF-8; khóa chính số nguyên tự tăng (riêng `sessions` dùng UUID) | Mục 2.2, 3.4, 3.4.0 |
| E-02 | Tin hệ thống lưu trong `messages` (`type = 'system'`), không có bảng `system_events` riêng | Mục 3.1 |
| E-03 | Dùng cặp cột low/high với ràng buộc duy nhất và CHECK `low < high` cho hội thoại 1-1 | Mục 3.5.1 |
| E-04 | Kiểm tra người gửi thuộc hội thoại ngay trong câu lệnh ghi, không bằng khóa ngoại | Mục 3.5.2 |
| E-05 | Tách `message_read_cursors` khỏi `conversation_members` | Mục 3.4.6 |
| E-06 | Đếm chưa đọc theo mốc, dừng ở 100 | Mục 3.6 |
| E-07 | Lưu thêm `last_message_id`, `last_message_at` trên `conversations` để sắp xếp nhanh | Mục 3.4.3 |
| E-08 | Cột `display_name_search` do ứng dụng tính, thay vì dựa vào cài đặt ngôn ngữ của CSDL | Mục 3.4.1 |
| E-09 | Phiên chỉ lưu giá trị băm của chuỗi phiên | Mục 3.4.2 |
| E-10 | Cột `client_msg_id` chống lưu trùng khi gửi lại | Mục 3.4.5 |
| E-11 | Dùng mã tự tăng làm khóa nên mã hội thoại có thể đoán được. An toàn dựa hoàn toàn vào kiểm tra thành viên ở máy chủ (NFR-04), không dựa vào việc giấu mã. | Mục 3.4, 3.5.2 |
| E-12 | Toàn bộ mục 3.9 về lưu trữ và xóa dữ liệu | Mục 3.9 |
| E-13 | Giá trị ban đầu của mốc đã đọc: 0 khi hội thoại mới tạo; bằng tin cuối của nhóm khi được thêm vào nhóm. `last_read_message_id` không có khóa ngoại. | Mục 3.4.6 |
| E-14 | (AD) Thời gian của bảng AD do ứng dụng ghi theo đồng hồ máy chủ; SQLite lưu chữ ISO-8601 UTC đủ mili giây | Mục 3.11.4 |
| E-15 | (AD) Tin hệ thống AD lưu câu đã điền biệt danh trong `content`, không có cột sự kiện riêng; tối đa 200 ký tự | Mục 3.11.4 |
| E-16 | (AD) Khóa ngoại kép `anon_members` → `anon_used_aliases` để mọi biệt danh đang dùng đều nằm trong danh sách đã dùng | Mục 3.11.3 |
| E-17 | (AD) Thêm trạng thái lời mời `expired` (OQ-82); giữ lời mời đã kết thúc tới khi giải tán | Mục 3.11.4, R-08 |

> Tài liệu này **không** chứa kết quả kiểm thử hay số đo nào. Hiệu quả của index và các truy vấn phải được đo thật và ghi vào `12-test-reports.md`.

## 6. Lịch sử thay đổi

| Phiên bản | Ngày | Nội dung thay đổi | Người thực hiện |
|---|---|---|---|
| 0.0 | 2026-11-13 | Tạo khung tài liệu trống | Nhóm 1 |
| 0.1 | 2026-11-14 | Soạn bản nháp đầu: 6 bảng, sơ đồ ERD, từ điển dữ liệu, ràng buộc, index, cách đếm chưa đọc; chờ HLD chốt hệ quản trị CSDL (OQ-31) | Nhóm 1 – vai trò Architect |
| 0.2 | 2026-11-14 | Rà soát, đối chiếu với HLD v0.1, LLD v0.1 (câu lệnh tạo bảng SQLite) và SRS/FRS v0.2: cập nhật nguồn tham chiếu (HLD không còn "chưa soạn"); ghi SQLite là CSDL mặc định, thêm bảng ánh xạ kiểu dữ liệu mục 3.4.0 (báo cáo test DOC-02); IX-U2 chỉ áp dụng cho PostgreSQL; quy định giá trị ban đầu của mốc đã đọc (E-13, khớp SRS TB-01 R7); `content` đếm theo ký tự Unicode sau NFC; OQ-31, OQ-32 ghi nhận đề xuất của HLD. Không đổi tên bảng, tên cột hay ràng buộc nào; cấu trúc khớp câu lệnh tạo bảng ở LLD mục 3.10. | Nhóm 1 – vai trò Architect |
| 0.3 | 2026-11-15 | Thêm dữ liệu của phần mở rộng **AD – Nhóm chat ẩn danh** (Could) theo [QĐ-AD]: mục 3.11 (5 bảng `anon_groups`, `anon_members`, `anon_used_aliases`, `anon_invites`, `anon_messages`; sơ đồ ERD; quan hệ; từ điển dữ liệu; ràng buộc RB-AD-01 đến 08; index IX-AM, IX-AU, IX-AI, IX-ANM; truy vấn QA1 đến QA8; lưu trữ R-06 đến R-09); NFR-07 ghi ngoại lệ tin tự xóa; truy vết AD-01 đến AD-06, NFR-14, NFR-15; E-14 đến E-17. Không sửa 6 bảng MVP và `001_init.sql`. | Nhóm 1 – vai trò Architect |
