# 07 - Data Flow Diagram (DFD)

| Mục | Nội dung |
|---|---|
| Dự án | Ứng dụng chat nội bộ (MVP) – Nhóm 1 |
| Tệp | `docs/07-data-flow.md` |
| Phiên bản | 0.3 |
| Ngày | 2026-11-15 |
| Người soạn | Nhóm 1 – vai trò Architect/BA (họ tên thành viên: chưa cung cấp) |
| Người duyệt | Chưa xác định (BRD OQ-04) |
| Trạng thái | Draft – chờ trả lời các câu hỏi ở mục 5.1 |

> **Ký hiệu nguồn dùng trong tài liệu**
> - **[PDF]**: nội dung do đề bài quy định. Yêu cầu của PDF được dẫn qua `01-brd.md` (mục 4.1, 4.2, 7) và bảng chép nguyên văn ở `02-srs.md` mục 3.3. Theo xác nhận của người giao việc ngày 14/11/2026, BRD đã chứa đầy đủ yêu cầu của PDF.
> - **[SRS] / [FRS] / [UC]**: kế thừa từ `02-srs.md`, `03-frs.md`, `04-use-cases.md`, gồm cả các giả định đã ghi trong các tài liệu đó.
> - **[ERD] / [HLD] / [LLD]**: kế thừa từ `06-erd.md` bản 0.2, `08-high-level-design.md` bản 0.1 và `09-detailed-design.md` bản 0.1. Đây là các lựa chọn thiết kế của nhóm, đề bài không quy định.
> - **[QĐ-AD]**: quyết định ngày 15/11/2026 đưa phần mở rộng AD – Nhóm chat ẩn danh vào phạm vi (BRD v0.4; SRS v0.3 mục 3.9; FRS v0.4; ERD v0.3 mục 3.11).
> - **[TK]**: lựa chọn thiết kế hoặc giả định mới của tài liệu này. Danh sách đầy đủ ở mục 5.3.

## 1. Mục đích

Tài liệu trả lời một câu hỏi: **dữ liệu đi đâu** khi người dùng đăng nhập, gửi tin và xem lịch sử tin nhắn.

Tài liệu viết cho cả người không làm CNTT. Cách đọc sơ đồ:

| Hình trên sơ đồ | Ý nghĩa |
|---|---|
| Hình chữ nhật | **Người** ở bên ngoài hệ thống (người gửi, người nhận, người ngoài hội thoại) |
| Hình tròn, mã P1–P5 | **Bước xử lý** do máy chủ thực hiện, ví dụ "P3 Gửi tin" |
| Hình trụ, mã D1–D6 | **Kho dữ liệu**, nơi thông tin được cất giữ lâu dài. Mỗi kho là một bảng trong `06-erd.md`. |
| Hình lục giác | **Cổng vào** máy chủ. Mỗi cổng có "cửa kiểm tra" (mục 3.5) |
| Mũi tên có chữ | **Dữ liệu cụ thể** đang di chuyển. Chữ trên mũi tên là tên dữ liệu, không phải tên thao tác |
| Khung lớn có tiêu đề VÙNG 1–4 | **Ranh giới**: dữ liệu đang nằm trên trình duyệt, trên đường truyền, trên máy chủ hay trong cơ sở dữ liệu |

Tài liệu **không** lặp lại chi tiết cột dữ liệu (thuộc `06-erd.md`), tên công nghệ (thuộc `08-high-level-design.md`) hay đường dẫn API cụ thể (thuộc `09-detailed-design.md`).

## 2. Nguồn tham chiếu và phạm vi

### 2.1 Nguồn tham chiếu

| Mã | Tài liệu | Tình trạng khi soạn | Cách sử dụng |
|---|---|---|---|
| REF-01 | PDF "Xây dựng ứng dụng chat nội bộ (MVP)", giảng viên cung cấp | Không đính kèm trong phiên soạn tài liệu này; người soạn không đọc trực tiếp bản PDF | Nguồn duy nhất cho yêu cầu nghiệp vụ. Nội dung được dẫn qua REF-02 và REF-03, theo xác nhận của người giao việc ngày 14/11/2026. |
| REF-02 | `docs/01-brd.md` bản 0.3 | Dùng như bản đã duyệt. Chứa yêu cầu của PDF. | 15 mã MVP, yêu cầu chung bắt buộc, phần mở rộng NOT MVP |
| REF-03 | `docs/02-srs.md` bản 0.2 | Dùng như bản đã duyệt | Mã yêu cầu TK, CH, NH, TB; NFR-01 đến NFR-13; GR-01 đến GR-06; TB-01 R7 (người mới vào nhóm) |
| REF-04 | `docs/03-frs.md` bản 0.2 | Dùng như bản đã duyệt | FRS-01 đến FRS-17; quy tắc quyền AP-01 đến AP-13; mã thông báo E-xxx; thông báo riêng khi bị xóa khỏi nhóm (FRS-13) |
| REF-05 | `docs/04-use-cases.md` bản 0.3 | Dùng như bản đã duyệt | UC-01 đến UC-18; giả định U-01 đến U-09 |
| REF-06 | `docs/05-user-stories.md` bản 0.2 | Dùng như bản đã duyệt | Số hiệu câu hỏi mở |
| REF-07 | `docs/06-erd.md` bản 0.2 | Dùng như bản đã duyệt | **Tên 6 bảng** dùng làm tên kho D1–D6; cách đếm chưa đọc theo mốc (ERD mục 3.6); giá trị ban đầu của mốc đã đọc (ERD mục 3.4.6); xóa hẳn dòng thành viên khi rời nhóm (ERD OQ-34) |
| REF-08 | `docs/08-high-level-design.md` bản 0.1 | Dùng như bản đã duyệt | Gửi tin qua kênh realtime (HLD mục 3.4.1); phiên lưu trong cookie (ADR-02); phát tin theo phòng của từng người (ADR-03); 6 module |
| REF-09 | `docs/09-detailed-design.md` bản 0.1 | Dùng như bản đã duyệt | Ánh xạ tuyến R-01 đến R-14, W-01 đến W-04 của tài liệu này sang API A1–A18 và sự kiện realtime (LLD mục 4.1); thực hiện giả định OQ-41, OQ-42 |

> Lưu ý: dòng "Trạng thái" trong REF-02 đến REF-08 hiện vẫn ghi Draft. Tài liệu này dùng chúng như bản đã duyệt theo xác nhận của người giao việc ngày 14/11/2026.

### 2.2 Phạm vi

- **Trong phạm vi:** luồng dữ liệu cho 15 mã MVP bắt buộc: TK-01 đến TK-06; CH-01, CH-02, CH-03, CH-06; NH-01 đến NH-04; TB-01. Trọng tâm là ba luồng đăng nhập, gửi tin và xem lịch sử, cùng luồng từ chối người ngoài hội thoại (AT-06).
- **Ghi riêng, nhãn Should:** luồng kết nối lại sau khi mất mạng (NFR-13, đề bài chỉ "khuyến khích").
- **Phần mở rộng đã đăng ký (Could):** luồng của AD – Nhóm chat ẩn danh [QĐ-AD] ở mục 3.9: mời – duyệt – đồng ý, gửi tin, tự xóa, xóa thành viên, chuyển quyền, giải tán.
- **Không thuộc phạm vi (NOT MVP):** CH-04 (trạng thái tin), CH-05 (trạng thái online) và mọi mã khác ở PDF mục 6. Sơ đồ **không** có luồng "đã nhận / đã xem" gửi ngược về người gửi và **không** có luồng trạng thái online.

## 3. Nội dung chính

### 3.1 Các thành phần trên sơ đồ

#### 3.1.1 Người ở bên ngoài hệ thống (external entity)

| Mã | Tên | Là ai | Nguồn |
|---|---|---|---|
| E1 | Người gửi | Người dùng đã đăng nhập, đang gửi tin hoặc thao tác (đăng nhập, tạo nhóm…) | [PDF] TK-03, CH-02 |
| E2 | Người nhận | Thành viên hiện tại của hội thoại, nhận tin realtime hoặc tải lịch sử | [PDF] CH-02, CH-03 |
| E3 | Người ngoài hội thoại | Người dùng đã đăng nhập nhưng **không** là thành viên hiện tại của hội thoại đang bị truy cập. Gồm cả người đã rời hoặc đã bị xóa khỏi nhóm. | [PDF] mục 4, mục 5 bước 6; [SRS] OQ-12 |

Một người dùng thật có thể lúc là E1, lúc là E2. Tách thành hai hình chỉ để thấy rõ chiều đi của dữ liệu.

#### 3.1.2 Bước xử lý (process)

| Mã | Tên | Làm gì với dữ liệu | Module tương ứng [HLD] | Mã yêu cầu chính |
|---|---|---|---|---|
| P1 | Xác thực | Tạo tài khoản; kiểm tra mật khẩu; cấp, kiểm tra và hủy phiên; đổi mật khẩu; sửa tên hiển thị | `auth`, `users` | TK-01 → TK-05 |
| P2 | Hội thoại | Tìm người dùng; tìm hoặc tạo hội thoại 1-1 (không trùng); lập danh sách hội thoại kèm tin cuối và số chưa đọc | `users`, `chat`, `notifications` | TK-06, CH-01, CH-06 |
| P3 | Gửi tin | Kiểm tra quyền và độ dài, lưu tin, phát tin realtime tới thành viên hiện tại | `chat`, `notifications` | CH-02, NH-02 |
| P4 | Đọc tin | Trả lịch sử 50 tin mỗi lần; ghi mốc đã đọc; tính và phát số chưa đọc | `chat`, `notifications` | CH-03, TB-01 |
| P5 | Nhóm | Tạo nhóm; thêm, xóa, rời, đổi tên; sinh tin hệ thống | `groups` | NH-01, NH-03, NH-04 |

#### 3.1.3 Kho dữ liệu (data store)

Tên kho trùng **tuyệt đối** với tên bảng trong `06-erd.md`. Cột "Tên yêu cầu" là tên gọi trong yêu cầu giao việc cho tài liệu này.

| Mã | Tên tiếng Việt | Bảng [ERD] | Tên yêu cầu | Chứa gì (mức nghiệp vụ) | Nguồn |
|---|---|---|---|---|---|
| D1 | Tài khoản | `users` | accounts | Tên đăng nhập, tên hiển thị, **chuỗi băm** mật khẩu. Không bao giờ chứa mật khẩu gốc. | [PDF] TK-01, TK-02 |
| D2 | Hội thoại | `conversations` | (thuộc membership) | Loại hội thoại (1-1 hay nhóm), tên nhóm, cặp người của hội thoại 1-1, thời điểm tin cuối | [PDF] CH-01, CH-06, NH-01 |
| D3 | Thành viên hội thoại | `conversation_members` | membership | Ai thuộc hội thoại nào, vai trò trưởng nhóm hay thành viên. Đây là "chìa khóa" của mọi kiểm tra quyền. | [PDF] NH-01, NH-03, mục 4 |
| D4 | Tin nhắn | `messages` | messages | Tin văn bản và tin hệ thống: hội thoại, người gửi, nội dung, thời điểm máy chủ nhận | [PDF] CH-02, CH-03, NH-04, mục 4 |
| D5 | Mốc đã đọc | `message_read_cursors` | read cursor | Với mỗi người trong mỗi hội thoại: "đã đọc tới tin nào". Tạo cùng lúc với dòng thành viên ở D3: bằng 0 khi hội thoại mới tạo, bằng tin cuối của nhóm khi được thêm vào nhóm. Bị xóa theo khi dòng thành viên bị xóa. | [ERD] mục 3.4.6, 3.6; [SRS] TB-01 R7; phục vụ TB-01 |
| D6 | Phiên đăng nhập | `sessions` | (bổ sung) | Phiên nào còn hiệu lực, của ai, hết hạn lúc nào, đã bị hủy chưa. Chỉ lưu giá trị băm của chuỗi phiên. | [ERD], [HLD] ADR-02, phục vụ TK-03 |

D6 là kho bổ sung ngoài 4 kho được yêu cầu: không có nơi ghi nhận "phiên đã bị hủy" thì máy chủ không thể từ chối một phiên đã đăng xuất (AC-TK03-3). D2 được ERD tách khỏi D3 nên cũng xuất hiện riêng trên sơ đồ.

#### 3.1.4 Bốn vùng ranh giới

| Vùng | Gồm gì | Dữ liệu ở đây có đáng tin không |
|---|---|---|
| VÙNG 1 – Trình duyệt (client) | Màn hình của người dùng | **Không tin.** Máy chủ kiểm tra lại mọi thứ nhận từ đây [SRS GR-02; FRS UI-02] |
| VÙNG 2 – Đường truyền mã hóa | Cổng HTTP API (HTTPS) và cổng WebSocket (WSS) | Được mã hóa, người khác trên mạng không đọc trộm được [PDF mục 4; SRS NFR-01] |
| VÙNG 3 – Máy chủ ứng dụng (server) | P1–P5 | Nơi duy nhất ra quyết định cho phép hay từ chối |
| VÙNG 4 – Cơ sở dữ liệu (database) | D1–D6 | Chỉ máy chủ được đọc, ghi. Trình duyệt không bao giờ chạm trực tiếp. |

### 3.2 Hai kênh truyền: HTTP API và WebSocket

| | HTTP API (qua HTTPS) | WebSocket (qua WSS) |
|---|---|---|
| Hình dung | Như **gửi thư và chờ thư trả lời**: trình duyệt hỏi, máy chủ trả lời một lần rồi xong | Như **đường dây điện thoại luôn mở**: máy chủ chủ động báo tin bất cứ lúc nào |
| Dữ liệu đi qua kênh này | Đăng ký, **đăng nhập**, đăng xuất, đổi mật khẩu, hồ sơ, tìm người dùng, mở hội thoại 1-1, danh sách hội thoại, **tải lịch sử**, báo đã đọc, tạo và quản lý nhóm, tải bù sau khi kết nối lại | **Gửi tin** kèm xác nhận đã lưu; máy chủ đẩy xuống: tin mới, tin hệ thống, số chưa đọc mới, thay đổi nhóm, thông báo bị xóa khỏi nhóm |
| Nguồn | [SRS] mục 3.7; [HLD] mục 3.4.1 | [PDF] CH-02 "Realtime qua WebSocket"; [HLD] mục 3.4.1, ADR-03 |
| Ai mở | Trình duyệt, mỗi lần cần | Trình duyệt mở **một lần ngay sau khi đăng nhập**, giữ suốt phiên [FRS-03] |
| Mang danh tính thế nào | Cookie phiên `HttpOnly` gửi kèm mỗi yêu cầu [HLD ADR-02] | Cookie phiên gửi kèm lúc bắt tay mở kết nối [HLD mục 3.5] |

### 3.3 DFD mức ngữ cảnh (mức 0)

Toàn bộ hệ thống được coi là một khối. Sơ đồ chỉ cho thấy ai đưa dữ liệu gì vào và nhận lại dữ liệu gì.

```mermaid
flowchart LR
    E1["E1 Người gửi<br/>(trình duyệt)"]
    E2["E2 Người nhận<br/>(trình duyệt)"]
    E3["E3 Người ngoài hội thoại<br/>(đã đăng nhập)"]
    HT(("0. Ứng dụng<br/>chat nội bộ"))

    E1 -- "tên đăng nhập, mật khẩu, tên hiển thị" --> HT
    HT -- "cookie phiên có thời hạn" --> E1
    E1 -- "nội dung tin, mã hội thoại, mã chống trùng" --> HT
    HT -- "xác nhận máy chủ đã lưu tin" --> E1
    E1 -- "tên nhóm, danh sách thành viên" --> HT
    HT -- "tin mới, tin hệ thống, số chưa đọc" --> E2
    E2 -- "yêu cầu 50 tin cũ hơn, mốc đã đọc" --> HT
    HT -- "trang lịch sử tối đa 50 tin" --> E2
    HT -- "danh sách hội thoại kèm tin cuối" --> E2
    E3 -- "mã hội thoại không thuộc về mình" --> HT
    HT -- "thông báo từ chối E-CH02-03, không kèm nội dung" --> E3
```

### 3.4 DFD mức 1

Sơ đồ tách khối "0. Ứng dụng chat nội bộ" thành 5 bước xử lý, 6 kho dữ liệu và 2 cổng vào, đặt trong 4 vùng ranh giới.

```mermaid
flowchart LR
    subgraph V1["VÙNG 1 – TRÌNH DUYỆT (client)"]
        E1["E1 Người gửi"]
        E2["E2 Người nhận"]
    end

    subgraph V2["VÙNG 2 – ĐƯỜNG TRUYỀN MÃ HÓA"]
        GH{{"Cổng HTTP API (HTTPS)<br/>cửa G1 kiểm tra phiên"}}
        GW{{"Cổng WebSocket (WSS)<br/>cửa G1 kiểm tra phiên"}}
    end

    subgraph V3["VÙNG 3 – MÁY CHỦ ỨNG DỤNG (server)"]
        P1(("P1<br/>Xác thực"))
        P2(("P2<br/>Hội thoại"))
        P3(("P3<br/>Gửi tin"))
        P4(("P4<br/>Đọc tin"))
        P5(("P5<br/>Nhóm"))
    end

    subgraph V4["VÙNG 4 – CƠ SỞ DỮ LIỆU (database)"]
        D1[("D1 Tài khoản<br/>users")]
        D2[("D2 Hội thoại<br/>conversations")]
        D3[("D3 Thành viên hội thoại<br/>conversation_members")]
        D4[("D4 Tin nhắn<br/>messages")]
        D5[("D5 Mốc đã đọc<br/>message_read_cursors")]
        D6[("D6 Phiên đăng nhập<br/>sessions")]
    end

    %% Xác thực
    E1 -- "tên đăng nhập, mật khẩu" --> GH
    GH -- "thông tin đăng nhập (miễn G1)" --> P1
    D1 -- "chuỗi băm mật khẩu đã lưu" --> P1
    P1 -- "tài khoản mới, mật khẩu đã băm" --> D1
    P1 -- "băm chuỗi phiên mới, hoặc dấu hủy phiên" --> D6
    D6 -- "trạng thái phiên" --> P1
    GH -- "cookie phiên cần kiểm tra" --> P1
    GW -- "cookie phiên lúc bắt tay và khi gửi tin" --> P1
    P1 -- "kết quả G1 kèm mã người dùng" --> GH
    P1 -- "kết quả G1 kèm mã người dùng" --> GW

    %% Hội thoại
    GH -- "từ khóa tìm, mã người cần chat" --> P2
    D1 -- "tên đăng nhập, tên hiển thị" --> P2
    P2 -- "hội thoại 1-1 mới nếu chưa có" --> D2
    P2 -- "hai thành viên của hội thoại 1-1 mới" --> D3
    D3 -- "các hội thoại của người dùng" --> P2
    D2 -- "tên, loại, thời điểm tin cuối" --> P2
    D5 -- "mốc đã đọc của người dùng" --> P2
    D4 -- "tin cuối, tin sau mốc đã đọc" --> P2

    %% Gửi tin
    E1 -- "nội dung tin, mã hội thoại, mã chống trùng" --> GW
    GW -- "tin kèm người gửi lấy từ phiên" --> P3
    D3 -- "danh sách thành viên hiện tại" --> P3
    P3 -- "tin đã kiểm tra, thời điểm máy chủ" --> D4
    P3 -- "thời điểm và mã tin cuối" --> D2
    P3 -- "tin mới, số chưa đọc mới" --> GW
    GW -- "tin mới, badge mới" --> E2
    GW -- "xác nhận đã lưu tin" --> E1

    %% Đọc tin
    E2 -- "yêu cầu lịch sử, mốc đã đọc mới" --> GH
    GH -- "mã hội thoại, mốc tin cũ nhất" --> P4
    D3 -- "kiểm tra thành viên" --> P4
    D4 -- "tối đa 50 tin" --> P4
    P4 -- "mốc đã đọc mới, chỉ tăng" --> D5
    P4 -- "trang lịch sử, số chưa đọc bằng 0" --> GH
    GH -- "trang lịch sử, danh sách hội thoại" --> E2
    P4 -- "số chưa đọc mới cho các tab khác" --> GW

    %% Nhóm
    GH -- "tên nhóm, thành viên, thao tác thêm xóa rời đổi tên" --> P5
    D3 -- "vai trò trưởng nhóm" --> P5
    P5 -- "nhóm mới, tên nhóm mới, mã tin cuối" --> D2
    P5 -- "thành viên thêm vào hoặc xóa ra" --> D3
    P5 -- "mốc đã đọc ban đầu của người mới" --> D5
    P5 -- "tin hệ thống" --> D4
    P5 -- "tin hệ thống, thay đổi nhóm" --> GW
```

**Đọc nhanh sơ đồ:**

- Mọi dữ liệu từ trình duyệt đều phải qua một trong hai cổng. Không có mũi tên nào nối thẳng từ VÙNG 1 vào VÙNG 4.
- Mũi tên duy nhất **không** qua cửa G1 là "thông tin đăng nhập (miễn G1)", vì lúc đăng ký hoặc đăng nhập người dùng chưa có phiên [FRS AP-01].
- P3, P4 và P5 luôn đọc D3 **trước khi** ghi hoặc trả dữ liệu của hội thoại. Đây là cửa G2 (mục 3.5).
- Tin được ghi vào D4 **trước**, rồi mới phát qua WebSocket. Nhờ vậy tin không mất khi khởi động lại dịch vụ [PDF mục 4; SRS NFR-07; HLD mục 3.7.1].
- Số chưa đọc **không** được lưu thành con số riêng. Máy chủ đếm các tin trong D4 nằm sau mốc ở D5, trừ tin của chính mình và tin hệ thống, dừng ở 100 [ERD mục 3.6; SRS TB-01 R3].

### 3.5 Cửa kiểm tra xác thực và quyền

#### 3.5.1 Bốn cửa kiểm tra

| Cửa | Kiểm tra gì | Nếu không đạt | Nguồn |
|---|---|---|---|
| G1 – Phiên | Băm chuỗi trong cookie, tìm trong D6: phiên tồn tại, chưa hết hạn, chưa bị hủy. Người dùng được xác định **từ phiên**, không từ dữ liệu trình duyệt gửi lên. | Từ chối; giao diện hiện E-TK03-02 và về màn hình đăng nhập | [PDF] TK-03; [FRS] AP-02, AP-11; [HLD] mục 3.5, G-03 |
| G2 – Thành viên | Người dùng có dòng trong D3 cho hội thoại đó, **tại đúng thời điểm yêu cầu**. Người đã rời hoặc bị xóa không còn dòng nào trong D3. | Từ chối với E-CH02-03, không trả về và không phát bất kỳ dữ liệu nào của hội thoại | [PDF] mục 4; [FRS] AP-06, AP-07, AP-13; [ERD] OQ-34; [HLD] `assertMember()` |
| G3 – Trưởng nhóm | Dòng của người dùng trong D3 có vai trò trưởng nhóm | Từ chối với E-NH03-01 | [PDF] NH-03; [FRS] AP-08 |
| G4 – Dữ liệu hợp lệ | Kiểm tra lại ở máy chủ: mật khẩu ≥ 8 ký tự có chữ và số; tin không rỗng, ≤ 5.000 ký tự; nhóm có tên và ≥ 2 thành viên khác; không mở 1-1 với chính mình… | Từ chối với mã lỗi tương ứng (E-TK02-01, E-CH02-01, E-NH01-02, E-CH01-01…) | [PDF] TK-02, CH-02, NH-01; [FRS] UI-02, AP-11 |

#### 3.5.2 Cửa kiểm tra trên từng tuyến

Mã tuyến (R-xx cho HTTP, W-xx cho WebSocket) là mã logic của tài liệu này [TK]. Đường dẫn API và tên sự kiện cụ thể của từng tuyến đã được ánh xạ ở `09-detailed-design.md` mục 4.1, ví dụ R-09 là API A11, W-02 là sự kiện `message:send`.

| Mã tuyến | Kênh | Dữ liệu vào | Bước xử lý | G1 | G2 | G3 | G4 | Kho được ghi | Mã yêu cầu |
|---|---|---|---|---|---|---|---|---|---|
| R-01 | HTTP | Tên đăng nhập, mật khẩu, tên hiển thị | P1 Đăng ký | – | – | – | ✔ | D1 | TK-01, TK-02 |
| R-02 | HTTP | Tên đăng nhập, mật khẩu | P1 Đăng nhập | – | – | – | ✔ | D6 | TK-03 |
| R-03 | HTTP | Cookie phiên | P1 Đăng xuất | ✔ | – | – | – | D6 | TK-03 |
| R-04 | HTTP | Mật khẩu cũ, mật khẩu mới | P1 Đổi mật khẩu | ✔ (chỉ chính chủ) | – | – | ✔ | D1 | TK-04, TK-02 |
| R-05 | HTTP | Tên hiển thị mới | P1 Hồ sơ | ✔ (chỉ chính chủ) | – | – | ✔ | D1 | TK-05 |
| R-06 | HTTP | Từ khóa tìm | P2 Tìm người dùng | ✔ | – | – | ✔ | – | TK-06 |
| R-07 | HTTP | Mã người cần chat | P2 Mở hội thoại 1-1 | ✔ | – | – | ✔ | D2, D3, D5 | CH-01 |
| R-08 | HTTP | (không có) | P2 Danh sách hội thoại | ✔ | Chỉ trả hội thoại người dùng có dòng trong D3 | – | – | – | CH-06, TB-01 |
| R-09 | HTTP | Mã hội thoại, mốc tin cũ nhất | P4 Tải lịch sử | ✔ | ✔ | – | ✔ (tối đa 50) | – | CH-03 |
| R-10 | HTTP | Mã hội thoại, mốc đã đọc | P4 Báo đã đọc | ✔ | ✔ | – | ✔ (tin phải thuộc hội thoại) | D5 | TB-01 |
| R-11 | HTTP | Tên nhóm, danh sách thành viên | P5 Tạo nhóm | ✔ | – | – | ✔ | D2, D3, D5 | NH-01 |
| R-12 | HTTP | Mã nhóm, người cần thêm hoặc xóa, tên mới | P5 Thêm, xóa, đổi tên | ✔ | ✔ | ✔ | ✔ | D2, D3, D4, D5 | NH-03, NH-04 |
| R-13 | HTTP | Mã nhóm | P5 Rời nhóm | ✔ | ✔ | Ngược lại: trưởng nhóm bị từ chối (E-NH03-03) | – | D2, D3, D4, D5 | NH-03, NH-04 |
| R-14 | HTTP | Mã nhóm | P5 Xem thông tin và thành viên nhóm | ✔ | ✔ | – | – | – | NH-03 |
| W-01 | WebSocket | Cookie phiên lúc bắt tay | Mở kết nối realtime | ✔ | – | – | – | – | CH-02, TK-03 |
| W-02 | WebSocket | Nội dung tin, mã hội thoại, mã chống trùng | P3 Gửi tin | ✔ (kiểm tra lại ở **mỗi** tin [HLD mục 3.5]) | ✔ | – | ✔ | D4, D2 | CH-02, NH-02 |
| W-03 | WebSocket (máy chủ → trình duyệt) | Tin mới, tin hệ thống, số chưa đọc, thay đổi nhóm | P3, P4, P5 phát xuống | Phiên của kết nối còn hiệu lực | ✔ Danh sách người nhận lấy từ D3 **tại thời điểm phát** [HLD ADR-03] | – | – | – | CH-02, NH-02, NH-04, TB-01 |
| W-04 | WebSocket rồi HTTP | Cookie phiên; yêu cầu tải bù | Kết nối lại, tải bù (Should) | ✔ | ✔ Chỉ tải bù hội thoại đang là thành viên | – | – | – | NFR-13 |

Quy tắc chung cho mọi tuyến:

- Máy chủ kiểm tra cửa **ở máy chủ**, không dựa vào việc giao diện ẩn nút [SRS GR-02].
- Khi đăng xuất, máy chủ ngắt ngay mọi kết nối WebSocket của phiên đó. Khi phiên hết hạn, máy chủ tự ngắt kết nối đúng lúc hết hạn [FRS AP-12; HLD mục 3.5].
- Máy chủ phát tin tới "phòng" riêng của từng người, **không** dùng phòng chung theo hội thoại. Người vừa bị xóa khỏi nhóm vì vậy không nhận thêm tin nào của nhóm [HLD ADR-03].

### 3.6 Luồng chi tiết theo từng tình huống

Các sơ đồ dưới đây đọc từ trên xuống dưới theo thứ tự thời gian. Mỗi cột là một bên tham gia.

#### 3.6.1 Đăng nhập và mở kênh realtime (TK-03, AT-01)

```mermaid
sequenceDiagram
    autonumber
    participant B as Trình duyệt người dùng
    participant H as Cổng HTTP API
    participant P1 as P1 Xác thực
    participant D1 as D1 users
    participant D6 as D6 sessions
    participant W as Cổng WebSocket

    B->>H: Tên đăng nhập và mật khẩu (qua HTTPS, tuyến R-02)
    H->>P1: Thông tin đăng nhập, miễn cửa G1
    P1->>D1: Tìm tài khoản theo tên đăng nhập, không phân biệt hoa thường
    D1-->>P1: Chuỗi băm mật khẩu đã lưu
    alt Mật khẩu khớp với chuỗi băm
        P1->>D6: Băm của chuỗi phiên mới, hạn 8 giờ
        P1-->>H: Chuỗi phiên gốc
        H-->>B: Cookie phiên HttpOnly, chuyển tới danh sách hội thoại
        B->>W: Mở kết nối WSS, cookie gửi kèm lúc bắt tay (tuyến W-01)
        W->>P1: Cookie phiên cần kiểm tra (cửa G1)
        P1->>D6: Tra băm của chuỗi phiên
        D6-->>P1: Còn hiệu lực, thuộc người dùng X
        P1-->>W: Cho phép, mã người dùng X
        W-->>B: Kênh realtime đã mở, vào phòng riêng của X
    else Sai tên đăng nhập hoặc mật khẩu
        P1-->>H: Từ chối, không tạo phiên
        H-->>B: E-TK03-01, không nói rõ sai ở đâu
    end
    Note over P1,D1: Mật khẩu gốc chỉ dùng để so khớp rồi bỏ đi. Không lưu, không ghi nhật ký (TK-02, NFR-02)
```

#### 3.6.2 Gửi tin realtime – 1-1 và nhóm (CH-02, NH-02, AT-02, AT-03)

```mermaid
sequenceDiagram
    autonumber
    participant A as Trình duyệt người gửi
    participant W as Cổng WebSocket
    participant P3 as P3 Gửi tin
    participant D3 as D3 conversation_members
    participant D4 as D4 messages
    participant N as Trình duyệt người nhận

    A->>W: Nội dung tin, mã hội thoại, mã chống trùng (tuyến W-02)
    W->>W: Cửa G1 kiểm tra lại phiên của kết nối
    W->>P3: Tin kèm mã người gửi lấy từ phiên
    P3->>P3: Cửa G4 kiểm tra tin không rỗng và không quá 5.000 ký tự
    P3->>D4: Lưu tin, chỉ khi người gửi có dòng trong D3 (cửa G2)
    D4-->>P3: Đã lưu, mã tin
    P3-->>W: Xác nhận đã lưu cho người gửi
    W-->>A: Xác nhận đã lưu tin
    P3->>D3: Lấy danh sách thành viên hiện tại
    D3-->>P3: Danh sách người nhận
    P3-->>W: Tin mới và số chưa đọc mới cho từng thành viên
    W-->>N: Tin mới, badge mới, gửi vào phòng riêng của từng người
    Note over P3,D4: Kiểm tra thành viên và ghi tin nằm trong cùng một câu lệnh ghi (ERD mục 3.5.2, HLD mục 3.7.2)
    Note over A,W: Xác nhận đã lưu chỉ dùng để gỡ trạng thái chờ hoặc hiện Gửi lỗi. Đây KHÔNG phải trạng thái đã nhận hoặc đã xem của CH-04 (NOT MVP)
```

Ngoài ra, cùng lúc lưu tin, máy chủ cập nhật thời điểm và mã tin cuối trong D2 để danh sách hội thoại xếp đúng thứ tự [ERD E-07].

Người nhận không trực tuyến: tin vẫn nằm trong D4 và được tính chưa đọc. Lần mở ứng dụng sau, người nhận thấy tin qua R-08 và R-09 [UC U-04].

#### 3.6.3 Xem lịch sử và đánh dấu đã đọc (CH-03, TB-01, AT-04, AT-05)

```mermaid
sequenceDiagram
    autonumber
    participant N as Trình duyệt người nhận
    participant H as Cổng HTTP API
    participant P4 as P4 Đọc tin
    participant D3 as D3 conversation_members
    participant D4 as D4 messages
    participant D5 as D5 message_read_cursors
    participant W as Cổng WebSocket

    N->>H: Mã hội thoại, xin 50 tin gần nhất (tuyến R-09)
    H->>H: Cửa G1 kiểm tra phiên
    H->>P4: Yêu cầu kèm mã người dùng lấy từ phiên
    P4->>D3: Có là thành viên hiện tại không (cửa G2)
    D3-->>P4: Có
    P4->>D4: Lấy tối đa 50 tin mới nhất
    D4-->>P4: Trang lịch sử
    P4-->>H: Trang lịch sử
    H-->>N: 50 tin, hiển thị từ cũ đến mới
    N->>H: Đã đọc tới tin mới nhất (tuyến R-10)
    H->>P4: Mốc đã đọc kèm mã người dùng lấy từ phiên
    P4->>D3: Kiểm tra thành viên lần nữa (cửa G2)
    P4->>D5: Ghi mốc đã đọc mới, lấy giá trị lớn hơn nên không lùi
    P4-->>W: Số chưa đọc của hội thoại bằng 0
    W-->>N: Badge về 0 trên mọi tab của người dùng
    N->>H: Cuộn lên, xin 50 tin cũ hơn tin cũ nhất đang có (R-09)
    Note over H,P4: Mỗi lần tải đều qua lại cửa G1 và G2, không chỉ lần mở đầu tiên
```

Ghi chú:

- Tải thêm dựa vào "tin cũ nhất đang có", không dựa vào số trang, để không trùng và không thiếu tin khi có tin mới đến trong lúc cuộn [FRS F-10; ERD mục 3.7].
- "Đã đọc" được báo khi hội thoại đang mở **và** tab trình duyệt đang được chọn [FRS-15; SRS OQ-07].
- Tin của chính mình và tin hệ thống không tính vào số chưa đọc [SRS TB-01 R3; OQ-15].

#### 3.6.4 Quản lý nhóm sinh tin hệ thống (NH-03, NH-04, AT-03)

```mermaid
sequenceDiagram
    autonumber
    participant T as Trình duyệt trưởng nhóm
    participant H as Cổng HTTP API
    participant P5 as P5 Nhóm
    participant D3 as D3 conversation_members
    participant D4 as D4 messages
    participant W as Cổng WebSocket
    participant M as Trình duyệt các thành viên

    T->>H: Mã nhóm, người cần thêm hoặc xóa (tuyến R-12)
    H->>H: Cửa G1 kiểm tra phiên
    H->>P5: Yêu cầu kèm mã người thao tác lấy từ phiên
    P5->>D3: Có là thành viên và có vai trò trưởng nhóm không (cửa G2, G3)
    alt Là trưởng nhóm
        P5->>D3: Thêm dòng thành viên mới, hoặc xóa hẳn dòng của người bị xóa
        P5->>D4: Lưu tin hệ thống, ví dụ A đã thêm D vào nhóm
        Note over P5,D4: Các bước ghi nằm trong một giao dịch. Không lưu được tin hệ thống thì hủy cả thay đổi (UC U-07, HLD module groups)
        P5-->>H: Thành công
        H-->>T: Danh sách thành viên mới
        P5-->>W: Tin hệ thống và thay đổi nhóm
        W-->>M: Phát tới thành viên hiện tại, tính sau thay đổi
    else Không phải trưởng nhóm
        P5-->>H: Từ chối
        H-->>T: E-NH03-01, danh sách không đổi
    end
```

- Cùng giao dịch với tin hệ thống, máy chủ cập nhật mã và thời điểm tin cuối ở D2, để nhóm nhảy lên đầu danh sách [ERD mục 3.5.4].
- Khi thêm thành viên, máy chủ tạo dòng mốc đã đọc ở D5 với giá trị bằng tin cuối hiện có, nên lịch sử cũ không bị tính là chưa đọc [SRS TB-01 R7; ERD mục 3.4.6].
- Rời nhóm (R-13) đi theo cùng đường, chỉ khác cửa: người thao tác phải là thành viên và **không** phải trưởng nhóm [SRS OQ-02].
- Người bị xóa hoặc đã rời không nhận tin hệ thống về việc đó. Dòng của họ trong D3 bị xóa hẳn, dòng mốc ở D5 bị xóa theo, nên họ mất quyền xem cả tin cũ ngay lập tức [UC U-05; SRS OQ-12; ERD OQ-34].
- Máy chủ gửi riêng tới người bị xóa hoặc người rời một thông báo "không còn là thành viên", không kèm nội dung tin nào của nhóm và không lưu vào D4 [FRS-13; LLD sự kiện `conversation:removed`].

#### 3.6.5 Đăng xuất (TK-03, AT-05)

```mermaid
sequenceDiagram
    autonumber
    participant B as Trình duyệt người dùng
    participant H as Cổng HTTP API
    participant P1 as P1 Xác thực
    participant D6 as D6 sessions
    participant W as Cổng WebSocket

    B->>H: Yêu cầu đăng xuất, cookie phiên gửi kèm (tuyến R-03)
    H->>P1: Phiên cần hủy
    P1->>D6: Ghi thời điểm hủy phiên
    P1-->>W: Ngắt ngay mọi kết nối realtime của phiên này
    P1-->>H: Đã hủy
    H-->>B: Xóa cookie, về màn hình đăng nhập
    B->>H: Dùng lại chuỗi phiên cũ để đọc tin
    H->>P1: Kiểm tra phiên (cửa G1)
    P1->>D6: Tra trạng thái
    D6-->>P1: Đã hủy
    P1-->>H: Từ chối
    H-->>B: E-TK03-02, không trả dữ liệu
```

Lịch sử tin nằm trong D4, không gắn với phiên, nên đăng nhập lại vẫn thấy đủ [PDF mục 5 bước 5].

#### 3.6.6 Mất mạng và kết nối lại (NFR-13 – khuyến khích, Should)

```mermaid
sequenceDiagram
    autonumber
    participant B as Trình duyệt người dùng
    participant W as Cổng WebSocket
    participant H as Cổng HTTP API
    participant P as P2 và P4

    W--xB: Kết nối bị mất, hiện I-GEN-01
    loop Thử lại, khoảng chờ tăng dần, tối đa 30 giây
        B->>W: Mở lại kết nối, cookie gửi kèm (tuyến W-04)
    end
    W->>W: Cửa G1 kiểm tra phiên
    W-->>B: Kết nối lại thành công
    B->>H: Xin tin mới và số chưa đọc kể từ lúc mất kết nối (R-08, R-09)
    H->>P: Yêu cầu kèm mã người dùng
    P-->>H: Chỉ dữ liệu của hội thoại đang là thành viên (cửa G2)
    H-->>B: Tin bị lỡ, số chưa đọc mới
    B->>W: Gửi lại tin bị lỗi với đúng mã chống trùng cũ (W-02)
    Note over B,W: Máy chủ nhận ra mã chống trùng đã có trong D4 thì không lưu lần hai (FRS-17, ERD E-10)
```

### 3.7 Luồng dữ liệu bị từ chối với người ngoài hội thoại (AT-06)

Tình huống: A và B có hội thoại 1-1. E là tài khoản thứ ba, đã đăng nhập hợp lệ, cố đọc hội thoại A–B.

```mermaid
flowchart TB
    subgraph V1["VÙNG 1 – TRÌNH DUYỆT CỦA E"]
        E3["E3 Người ngoài hội thoại"]
    end
    subgraph V2["VÙNG 2 – ĐƯỜNG TRUYỀN MÃ HÓA"]
        GH{{"Cổng HTTP API"}}
        GW{{"Cổng WebSocket"}}
    end
    subgraph V3["VÙNG 3 – MÁY CHỦ"]
        G1{"Cửa G1<br/>phiên còn hiệu lực?"}
        G2{"Cửa G2<br/>E có dòng thành viên<br/>trong hội thoại A–B?"}
        TC["Từ chối<br/>E-CH02-03"]
        TC1["Từ chối<br/>E-TK03-02"]
        LOG["Nhật ký kỹ thuật<br/>thời điểm, tài khoản, mã hội thoại"]
    end
    subgraph V4["VÙNG 4 – CƠ SỞ DỮ LIỆU"]
        D3[("D3 conversation_members")]
        D4[("D4 messages")]
    end

    E3 -- "mã hội thoại A–B, xin lịch sử (R-09)" --> GH
    E3 -- "mã hội thoại A–B, báo đã đọc (R-10)" --> GH
    E3 -- "mã hội thoại A–B, nội dung tin (W-02)" --> GW
    GH -- "yêu cầu kèm cookie phiên của E" --> G1
    GW -- "yêu cầu kèm cookie phiên của E" --> G1
    G1 -- "không" --> TC1
    G1 -- "có, người dùng là E" --> G2
    D3 -- "thành viên hiện tại: A, B" --> G2
    G2 -- "không" --> TC
    TC -- "một câu chung, không cho biết hội thoại có tồn tại hay không" --> E3
    TC1 -- "yêu cầu đăng nhập lại" --> E3
    TC -. "mã hội thoại, tài khoản E, không có nội dung tin" .-> LOG
    D4 -. "KHÔNG có dữ liệu nào được đọc ra cho E" .-x G2

    classDef tuchoi fill:#fde2e2,stroke:#c0392b,color:#7b1d1d
    class TC,TC1 tuchoi
```

| Điểm | Dữ liệu đi đâu | Nguồn |
|---|---|---|
| E mở đường dẫn hoặc gọi thẳng máy chủ bằng mã hội thoại | Bị chặn ở cửa G2. D4 **không** được đọc. E chỉ nhận câu E-CH02-03. Mã hội thoại là số tăng dần nên có thể đoán được; an toàn dựa hoàn toàn vào cửa G2. | [PDF] mục 4, mục 5 bước 6; [FRS] AP-06; [ERD] E-11 |
| E cố nhận realtime của hội thoại | Máy chủ chỉ gửi vào phòng riêng của từng thành viên lấy từ D3 tại thời điểm phát. E không có trong danh sách nên không nhận được gì. | [FRS] AP-07; [HLD] ADR-03 |
| E cố gửi tin vào hội thoại | Câu lệnh ghi có sẵn điều kiện "là thành viên", nên không có gì được ghi vào D4 | [FRS] AP-06; [ERD] mục 3.5.2 |
| E là người **đã từng** là thành viên nhóm, đã rời hoặc bị xóa | Không còn dòng trong D3, nên bị xử lý giống E3, kể cả với tin cũ | [SRS] OQ-12; [FRS] AP-13; [ERD] OQ-34 |
| E dùng phiên đã đăng xuất | Bị chặn ngay ở G1, trước cả G2 | [PDF] TK-03; [FRS] AP-02 |
| Nhật ký từ chối | Chỉ ghi thời điểm, tài khoản, mã hội thoại; không ghi nội dung tin; không hiện cho người dùng | [UC] U-08; OQ-23 |

Cách QA kiểm chứng (kết quả thật ghi ở `12-test-reports.md`, tài liệu này **không** chứa kết quả): đăng nhập bằng E, thử lần lượt R-09, R-10, W-02 và chờ nhận realtime với mã hội thoại A–B; đạt khi 100% bị từ chối và E không thấy bất kỳ nội dung nào [SRS NFR-04].

### 3.8 Dữ liệu không bao giờ được đi ra

| Dữ liệu | Không được đi tới đâu | Nguồn |
|---|---|---|
| Mật khẩu gốc | Không vào D1, không vào nhật ký, không trả về trình duyệt | [PDF] TK-02; [SRS] NFR-02 |
| Chuỗi băm mật khẩu | Không ra khỏi P1. Kết quả tìm người dùng (R-06) chỉ có tên đăng nhập và tên hiển thị. | [FRS] AP-04 |
| Chuỗi phiên | D6 chỉ giữ giá trị băm. Mã JavaScript trên trình duyệt không đọc được cookie phiên. | [ERD] E-09; [HLD] ADR-02 |
| Nội dung tin | Không tới người không phải thành viên hiện tại, kể cả qua realtime | [PDF] mục 4; [FRS] AP-06, AP-07 |
| Tin nhắn chỉ nằm trong bộ nhớ | Không được phép: tin phải ghi vào D4 trước khi phát | [PDF] mục 4 |

Dữ liệu AD không bao giờ được đi ra: xem mục 3.9.9.

### 3.9 Luồng dữ liệu của phần mở rộng AD – Nhóm chat ẩn danh (Could) [QĐ-AD]

Nguồn: SRS mục 3.9, FRS mục 3.8–3.10, ERD mục 3.11, LLD mục 3.14. Luồng AD **không** đi qua P2–P5 và không đọc, ghi D2–D5. AD chỉ dùng chung P1 (kiểm tra phiên, cửa G1), D1 (tìm người để mời, qua TK-06) và cơ chế phát realtime theo phòng `user:<id>` (HLD ADR-03, ADR-07).

#### 3.9.1 Thành phần bổ sung

| Mã | Loại | Tên | Bảng [ERD] / module | Ghi chú |
|---|---|---|---|---|
| E4 | Người bên ngoài | Người được mời | – | Có lời mời đang chờ, chưa là thành viên; với nhóm thì giống E3 cho tới khi bấm "Đồng ý" (R-AD-05) |
| P6 | Bước xử lý | Nhóm ẩn danh | module `anon` | Nhóm, lời mời, biệt danh, tin ẩn danh, tự xóa, quyền trưởng nhóm |
| T1 | Bước xử lý theo giờ | Bộ hẹn giờ dọn tin | module `anon` | **Chỉ** chạy khi máy chủ chạy tiến trình thường; mỗi 30 giây (R-AD-19b) |
| D7 | Kho | Nhóm ẩn danh | `anon_groups` | Tên nhóm, người tạo |
| D8 | Kho | Thành viên ẩn danh | `anon_members` | Vai trò, biệt danh hiện tại. Nguồn của cửa GA (kiểm tra thành viên AD). |
| D9 | Kho | Biệt danh đã dùng | `anon_used_aliases` | Để không cấp lại |
| D10 | Kho | Lời mời ẩn danh | `anon_invites` | Trạng thái, hạn |
| D11 | Kho | Tin ẩn danh | `anon_messages` | Tin văn bản và tin hệ thống, mỗi tin có hạn |

**Cửa kiểm tra của AD** (cùng nguyên tắc với G1–G4 ở mục 3.5):

| Cửa | Kiểm tra | Từ chối |
|---|---|---|
| G1 | Phiên hợp lệ (dùng lại) | 401 `SESSION_INVALID` |
| GA | Người gọi có dòng trong D8 cho nhóm này | 404 `CONVERSATION_NOT_FOUND`, giống hệt nhóm không tồn tại (GR-AD-01) |
| GO | Dòng D8 của người gọi có `role = 'owner'` (chỉ với chức năng của trưởng nhóm; luôn kiểm tra **sau** GA) | 403 `ANON_NOT_OWNER` |
| GI | Lời mời, tin, biệt danh trong yêu cầu thuộc đúng nhóm (và tin còn hạn) | 404 `CONVERSATION_NOT_FOUND` |

#### 3.9.2 DFD mức 1 của AD

```mermaid
flowchart LR
    E1["E1 Thành viên ẩn danh"]
    E4["E4 Người được mời"]
    E3["E3 Người ngoài"]
    subgraph SV["VÙNG 3 – Máy chủ"]
        P1["P1 Xác thực<br/>(cửa G1)"]
        P6["P6 Nhóm ẩn danh<br/>(cửa GA, GO, GI)"]
        T1["T1 Bộ hẹn giờ dọn tin<br/>(chỉ tiến trình thường)"]
        RT["Phát realtime<br/>phòng user:id"]
    end
    subgraph DB["VÙNG 4 – CSDL"]
        D1[("D1 users")]
        D7[("D7 anon_groups")]
        D8[("D8 anon_members")]
        D9[("D9 anon_used_aliases")]
        D10[("D10 anon_invites")]
        D11[("D11 anon_messages")]
    end
    E1 -- "tạo nhóm, mời, gửi tin, xóa, rời, chuyển quyền, giải tán" --> P1
    E4 -- "đồng ý, từ chối" --> P1
    E3 -- "thử truy cập" --> P1
    P1 --> P6
    P6 -- "tìm người để mời (TK-06)" --> D1
    P6 <--> D7
    P6 <--> D8
    P6 <--> D9
    P6 <--> D10
    P6 <--> D11
    T1 -- "xóa tin hết hạn" --> D11
    T1 -- "lấy người nhận" --> D8
    P6 -- "chỉ biệt danh, cờ mine" --> RT
    T1 --> RT
    RT -- "anon:*" --> E1
    RT -- "anon:invite_new" --> E4
    P6 -. "404 như nhóm không tồn tại" .-> E3
```

#### 3.9.3 Luồng mời – duyệt – đồng ý (AD-02, AD-03)

```mermaid
sequenceDiagram
    autonumber
    participant M as Thành viên thường (B)
    participant O as Trưởng nhóm (A)
    participant C as Người được mời (C)
    participant P6 as P6 Nhóm ẩn danh
    participant D8 as D8 anon_members
    participant D10 as D10 anon_invites
    participant D9 as D9 anon_used_aliases
    participant D11 as D11 anon_messages
    participant RT as Phát realtime

    M->>P6: POST /api/anon-groups/:id/invites { userId của C }
    P6->>D8: Cửa GA: B là thành viên? Vai trò?
    P6->>D10: Đánh dấu expired các lời mời chờ quá hạn của C trong nhóm
    alt C đã là thành viên hoặc đang có lời mời chờ
        P6-->>M: 202 { result: proposed } – không tạo bản ghi (R-AD-06a)
    else Hợp lệ
        P6->>D10: Thêm lời mời pending_owner, hạn 7 ngày
        P6-->>M: 202 { result: proposed } – cùng một phản hồi
        P6->>RT: anon:invite_new { groupId, kind: approval } → user:A
    end
    O->>P6: POST /api/anon-groups/:id/invites/:inviteId/approve
    P6->>D8: Cửa GA rồi GO (A là trưởng nhóm)
    P6->>D10: Cửa GI: lời mời thuộc nhóm, pending_owner, còn hạn
    P6->>D8: Đếm chỗ (QA6) ≤ 50
    P6->>D10: pending_invitee, hạn = lúc duyệt + 7 ngày
    P6->>RT: anon:invite_new { inviteId, groupName } → user:C (không có người mời)
    C->>P6: POST /api/anon-invites/:inviteId/accept
    Note over P6,D11: Một giao dịch
    P6->>D10: Lời mời của C, pending_invitee, còn hạn
    P6->>D8: Đếm chỗ (QA6) ≤ 50
    P6->>D9: Ghi biệt danh ngẫu nhiên chưa dùng
    P6->>D8: Thêm C, role member, alias_code
    P6->>D10: accepted, decided_at
    P6->>D11: Tin hệ thống S-AD-01 "{biệt danh} đã tham gia nhóm", hạn 15 phút
    P6-->>C: 200 { groupId, myAlias }
    P6->>RT: anon:message_new (tin hệ thống) và anon:member_changed → user:<id> của từng thành viên hiện tại
```

Ghi chú: trưởng nhóm mời thẳng thì bỏ qua bước duyệt, lời mời tạo ngay ở `pending_invitee` và trưởng nhóm nhận 201 hoặc lỗi R-AD-06, R-AD-09. Phản hồi cho trưởng nhóm có tên hiển thị của người được mời; mọi phản hồi khác không có (R-AD-08).

#### 3.9.4 Luồng gửi tin ẩn danh (AD-04)

```mermaid
sequenceDiagram
    autonumber
    participant B as Trình duyệt người gửi
    participant W as Cổng WebSocket
    participant P6 as P6 Nhóm ẩn danh
    participant D8 as D8 anon_members
    participant D11 as D11 anon_messages
    participant RT as Phát realtime

    B->>W: anon:send { groupId, content, clientMsgId } + ack
    W->>P6: Người gửi lấy từ phiên của kết nối (G1)
    P6->>D8: Cửa GA: là thành viên? lấy alias_code
    alt Không phải thành viên
        P6-->>B: ack { ok: false, code: CONVERSATION_NOT_FOUND }
    else Là thành viên
        P6->>D11: Xóa tin hết hạn của nhóm (QA3, R-AD-19a)
        P6->>P6: Kiểm tra nội dung 1–2.000 ký tự
        P6->>D11: Đã có (group_id, sender_id, clientMsgId)?
        alt Trùng
            P6-->>B: ack { ok: true, duplicate: true, message } – không phát lại
        else Mới
            P6->>D11: Đếm tin 60 giây qua (QA5)
            alt Từ 10 tin trở lên
                P6-->>B: ack { ok: false, code: ANON_RATE_LIMITED }
            else Dưới 10 tin
                P6->>D11: Lưu tin, expires_at = now + 900 giây
                P6->>D8: Danh sách thành viên hiện tại
                P6->>RT: anon:message_new { message, mine theo từng người } → user:<id> từng người
                P6-->>B: ack { ok: true, message }
            end
        end
    end
```

Gửi qua `POST /api/anon-groups/:id/messages` đi đúng các bước trên; khác ở chỗ phản hồi là HTTP 201 hoặc mã lỗi thay cho ack. Payload không chứa `sender_id`.

#### 3.9.5 Luồng tự xóa hai lớp (AD-04, R-AD-17 đến R-AD-20)

```mermaid
sequenceDiagram
    autonumber
    participant UI as Trình duyệt thành viên
    participant P6 as P6 Nhóm ẩn danh
    participant T1 as T1 Bộ hẹn giờ (chỉ tiến trình thường)
    participant D8 as D8 anon_members
    participant D11 as D11 anon_messages
    participant RT as Phát realtime

    Note over UI: Lớp hiển thị: đếm ngược theo expiresAt, tự gỡ tin đến hạn (R-AD-20)
    UI->>P6: Bất kỳ thao tác nào với nhóm (đọc, gửi, xóa…)
    P6->>D11: Lớp (a): DELETE tin hết hạn của nhóm này (QA3)
    P6->>D11: Mọi lần đọc đều lọc expires_at > now (QA2, R-AD-18)
    loop Mỗi 30 giây
        T1->>D11: Lớp (b): DELETE mọi tin hết hạn, trả về group_id, id (QA4)
        T1->>D8: Thành viên hiện tại của từng nhóm có tin bị xóa
        T1->>RT: anon:messages_expired { groupId, messageIds } → user:<id>
    end
    RT-->>UI: Gỡ các tin trong messageIds (nếu chưa tự gỡ)
```

Trên Vercel và trong kiểm thử tự động không có T1; chỉ còn lớp (a) và lớp hiển thị (FRS RR-AD-06).

#### 3.9.6 Luồng xóa thành viên (AD-05)

```mermaid
sequenceDiagram
    autonumber
    participant O as Trưởng nhóm
    participant P6 as P6 Nhóm ẩn danh
    participant D8 as D8 anon_members
    participant D11 as D11 anon_messages
    participant RT as Phát realtime
    participant X as Người bị xóa

    O->>P6: DELETE /api/anon-groups/:id/members/:alias
    P6->>D8: Cửa GA rồi GO
    P6->>D8: Cửa GI: alias thuộc thành viên hiện tại, không phải chính mình
    P6->>D8: Lấy danh sách người nhận (trước khi xóa)
    P6->>D8: Xóa dòng của người bị xóa
    P6->>D11: Tin hệ thống S-AD-03 "{biệt danh} đã bị xóa khỏi nhóm"
    P6->>RT: anon:removed { groupId } → chỉ user:X
    P6->>RT: anon:message_new, anon:member_changed → user:<id> những người còn lại
    P6-->>O: 204
    X->>P6: Bất kỳ yêu cầu nào tới nhóm
    P6->>D8: Cửa GA: không có dòng
    P6-->>X: 404 CONVERSATION_NOT_FOUND
```

Tin cũ của X trong D11 giữ `sender_alias_code` cũ tới khi hết hạn (R-AD-26).

#### 3.9.7 Luồng chuyển quyền (AD-06)

```mermaid
sequenceDiagram
    autonumber
    participant O as Trưởng nhóm cũ (A)
    participant P6 as P6 Nhóm ẩn danh
    participant D8 as D8 anon_members
    participant D11 as D11 anon_messages
    participant RT as Phát realtime
    participant N as Người nhận quyền (B)

    O->>P6: POST /api/anon-groups/:id/transfer-owner { alias, leave }
    P6->>D8: Cửa GA rồi GO
    Note over P6,D11: Một giao dịch (QA7)
    P6->>D8: Hạ A thành member
    P6->>D8: Nâng thành viên có alias thành owner (không phải A)
    alt Không cập nhật được dòng nào
        P6-->>O: 400 ANON_TRANSFER_TARGET_INVALID (ROLLBACK)
    else Thành công
        P6->>D11: Tin hệ thống S-AD-04 "Trưởng nhóm đã được chuyển giao"
        opt leave = true
            P6->>D8: Xóa A khỏi nhóm
            P6->>D11: Tin hệ thống S-AD-02 "{biệt danh của A} đã rời nhóm"
        end
        P6->>RT: anon:owner_granted { groupId } → chỉ user:B
        P6->>RT: anon:message_new, anon:member_changed → user:<id> thành viên hiện tại
        P6-->>O: 200
    end
```

Các lời mời `pending_owner` không gắn với người trưởng nhóm cụ thể nên tự thuộc về trưởng nhóm mới (R-AD-32). Không ai ngoài B nhận sự kiện cho biết ai là trưởng nhóm mới.

#### 3.9.8 Luồng giải tán (AD-06)

```mermaid
sequenceDiagram
    autonumber
    participant O as Trưởng nhóm
    participant P6 as P6 Nhóm ẩn danh
    participant D8 as D8 anon_members
    participant D7 as D7 anon_groups
    participant RT as Phát realtime

    O->>P6: DELETE /api/anon-groups/:id
    P6->>D8: Cửa GA rồi GO
    P6->>D8: Lấy danh sách thành viên hiện tại (người nhận)
    P6->>D7: DELETE nhóm, CASCADE xóa D8, D9, D10, D11 (QA8)
    P6->>RT: anon:group_dissolved { groupId, groupName } → user:<id> từng người đã lấy
    P6-->>O: 204
    Note over P6: Mọi yêu cầu sau đó với groupId này → 404 như nhóm không tồn tại
```

#### 3.9.9 Dữ liệu AD không bao giờ được đi ra

| Dữ liệu | Không được đi tới đâu | Nguồn |
|---|---|---|
| `user_id`, `username`, `display_name` của thành viên khác | Không có trong bất kỳ phản hồi API hay payload `anon:*` nào. Ngoại lệ duy nhất: tên hiển thị của người được mời trong danh sách lời mời của trưởng nhóm. | R-AD-08, R-AD-14 |
| `sender_id`, `inviter_id`, `created_by` | Không ra khỏi P6; chỉ dùng để tính cờ `mine`, chống trùng, giới hạn tốc độ | R-AD-15 |
| Ai đã mời hoặc đề xuất | Không tới người được mời, không tới trưởng nhóm | R-AD-07, R-AD-08a |
| Ai là trưởng nhóm | Không tới thành viên khác (không có `role` của người khác trong phản hồi; `anon:owner_granted` chỉ tới người nhận quyền) | R-AD-13, R-AD-32 |
| Nội dung tin, tên nhóm, biệt danh kèm `user_id` | Không vào nhật ký hệ thống | R-AD-15 |
| Tin đã hết hạn | Không trả về ở bất kỳ lần đọc nào | R-AD-18 |

## 4. Bảng truy vết yêu cầu

### 4.1 Bước xử lý → mã yêu cầu SRS

| Bước xử lý / luồng | Mã MVP bắt buộc | NFR / quy tắc chung | FRS / UC | Tuyến | Module [HLD] | Bước nghiệm thu |
|---|---|---|---|---|---|---|
| P1 Xác thực | TK-01, TK-02, TK-03, TK-04, TK-05 | NFR-01, NFR-02, NFR-03, GR-01 | FRS-01 → FRS-05; UC-01 → UC-05 | R-01 → R-05, W-01 | `auth`, `users` | AT-01, AT-05 |
| P2 Hội thoại | TK-06, CH-01, CH-06 | NFR-08, NFR-09, GR-02 | FRS-06, FRS-07, FRS-10; UC-06, UC-07, UC-10 | R-06 → R-08 | `users`, `chat`, `notifications` | AT-02, AT-04 |
| P3 Gửi tin | CH-02, NH-02 | NFR-01, NFR-04, NFR-05, NFR-07, NFR-08 | FRS-08, FRS-12; UC-08, UC-13 | W-02, W-03 | `chat`, `notifications` | AT-02, AT-03 |
| P4 Đọc tin | CH-03, TB-01, CH-06 (số chưa đọc trong danh sách) | NFR-04, NFR-06, NFR-07 | FRS-09, FRS-15; UC-09, UC-11 | R-09, R-10, W-03 | `chat`, `notifications` | AT-04, AT-05 |
| P5 Nhóm | NH-01, NH-03, NH-04 | NFR-04 | FRS-11, FRS-13, FRS-14; UC-12, UC-14, UC-15, UC-16 | R-11 → R-14, W-03 | `groups` | AT-03 |
| Cửa G1–G4 và luồng từ chối (mục 3.5, 3.7) | (áp dụng cho cả 15 mã) | NFR-03, NFR-04, GR-01, GR-02, GR-03 | FRS-16; UC-17 | Mọi tuyến | `auth`, `chat` (`assertMember()`) | AT-06 |
| Kết nối lại (mục 3.6.6) – **Should** | – | NFR-13 | FRS-17; UC-18 | W-04 | `notifications`, `chat` | Không có bước riêng |
| P6 Nhóm ẩn danh (mục 3.9) – **Could** | AD-01 đến AD-06 (gồm TN-12 trong nhóm ẩn danh) | NFR-14, NFR-15, NFR-16, GR-AD-01 đến 03 | FRS-AD-01 → FRS-AD-06; UC-AD-01 → UC-AD-09 | API `/api/anon-groups`, `/api/anon-invites`; `anon:*` | `anon` | Không thuộc 6 bước |
| T1 Bộ hẹn giờ dọn tin – **Could** | AD-04 | NFR-15 | FRS-AD-04; UC-AD-04 | `anon:messages_expired` | `anon` | Không thuộc 6 bước |

### 4.2 Kho dữ liệu → mã yêu cầu

| Kho | Bảng [ERD] | Mã yêu cầu được phục vụ | Ghi chú |
|---|---|---|---|
| D1 Tài khoản | `users` | TK-01, TK-02, TK-03, TK-04, TK-05, TK-06 | Chỉ lưu chuỗi băm mật khẩu |
| D2 Hội thoại | `conversations` | CH-01, CH-06, NH-01, NH-03 | Mỗi cặp người có tối đa một hội thoại 1-1 |
| D3 Thành viên hội thoại | `conversation_members` | NH-01, NH-02, NH-03, NFR-04 | Nguồn của cửa G2 và G3 |
| D4 Tin nhắn | `messages` | CH-02, CH-03, CH-06, NH-02, NH-04, NFR-07 | Gồm cả tin hệ thống. Tin ẩn danh không nằm ở đây mà ở D11. |
| D5 Mốc đã đọc | `message_read_cursors` | TB-01, CH-06 | Mốc chỉ tăng |
| D6 Phiên đăng nhập | `sessions` | TK-03, NFR-03 | Chỉ lưu giá trị băm của chuỗi phiên |
| D7 Nhóm ẩn danh | `anon_groups` | AD-01, AD-06 | Xóa nhóm thì CASCADE xóa D8 đến D11 |
| D8 Thành viên ẩn danh | `anon_members` | AD-01 đến AD-06, NFR-14 | Nguồn của cửa GA, GO |
| D9 Biệt danh đã dùng | `anon_used_aliases` | AD-03 | Không cấp lại biệt danh |
| D10 Lời mời ẩn danh | `anon_invites` | AD-02 | Có trạng thái `expired` |
| D11 Tin ẩn danh | `anon_messages` | AD-04, AD-05, NFR-15 | Ngoại lệ của NFR-07: tin tự xóa |

### 4.3 Kiểm tra độ phủ

- Đủ 15/15 mã MVP: TK-01 → TK-06 (P1, P2); CH-01, CH-02, CH-03, CH-06 (P2, P3, P4); NH-01 → NH-04 (P3, P5); TB-01 (P4).
- Cả 6 bước nghiệm thu AT-01 → AT-06 đều có ít nhất một luồng ở mục 3.6 hoặc 3.7.
- Cả 6 bảng của `06-erd.md` đều xuất hiện trên DFD mức 1 với đúng tên.
- Không có luồng nào cho CH-04, CH-05 hay các mã khác ở PDF mục 6, trừ TN-12 trong nhóm ẩn danh.
- Phần mở rộng AD: đủ 6/6 mã; cả 5 bảng `anon_*` của ERD mục 3.11 có mặt trên DFD với đúng tên (D7 đến D11); đủ 6 luồng tuần tự theo yêu cầu (mục 3.9.3 đến 3.9.8).

## 5. ASSUMPTIONS / OPEN QUESTIONS

### 5.1 Câu hỏi mới cần quyết định

Số hiệu nối tiếp các tài liệu trước (ERD dùng đến OQ-35, HLD dùng đến OQ-40).

| Mã | Câu hỏi | Ảnh hưởng | Giả định tạm đang áp dụng |
|---|---|---|---|
| OQ-41 | Khi trưởng nhóm xóa một người đang mở hội thoại nhóm, máy chủ có gửi riêng cho người đó một thông báo "bạn không còn là thành viên" qua kênh realtime không? HLD mục 3.4.1 có nhắc "thông báo bị xóa khỏi nhóm", còn UC U-05 nói người bị xóa không nhận tin hệ thống. | FRS-13 (I-NH03), UC-14, W-03 | Có gửi một thông báo riêng, **không** kèm nội dung tin nào của nhóm. Đây không phải tin hệ thống và không lưu vào D4. **Đã được áp dụng** ở FRS v0.2 (FRS-13, F-21) và LLD (sự kiện `conversation:removed`); chờ xác nhận chính thức. |
| OQ-42 | Có ghi nhật ký kỹ thuật cho lần bị từ chối không? Nếu có thì lưu ở đâu: tệp nhật ký của máy chủ hay một bảng trong CSDL? ERD hiện không có bảng nhật ký. | UC-17, AT-06 | Ghi vào nhật ký của máy chủ, **không** thêm bảng trong CSDL. Không ghi nội dung tin. **Đã được áp dụng** ở LLD (dòng nhật ký `access_denied`); chờ xác nhận chính thức. |

### 5.2 Câu hỏi kế thừa có ảnh hưởng trực tiếp tới luồng dữ liệu

| Mã | Nội dung | Giả định đang áp dụng |
|---|---|---|
| OQ-06 | Thời hạn phiên | 8 giờ, không tự gia hạn |
| OQ-07 | Thế nào là "đã đọc" | Hội thoại đang mở và tab đang được chọn |
| OQ-12 | Người đã rời hoặc bị xóa có xem tin cũ không | Không |
| OQ-15 | Tin hệ thống có tính chưa đọc không | Không |
| OQ-22 | Nhiều phiên cùng lúc; đăng xuất ở một nơi | Được nhiều phiên; đăng xuất chỉ hủy phiên hiện tại |
| OQ-23 | Có ghi nhật ký lần bị từ chối không | Có, tối thiểu (chi tiết ở OQ-42) |
| OQ-24 | Đăng xuất khi mất mạng | Phiên ở máy chủ tự hết hạn sau tối đa 8 giờ |
| OQ-33 (ERD), OQ-68 (SRS) | Cách đếm chưa đọc; người mới vào nhóm | Đếm theo mốc, dừng ở 100; người mới bắt đầu từ tin cuối hiện có, nên tin cũ không tính là chưa đọc |
| OQ-34 (ERD) | Thành viên rời hoặc bị xóa | Xóa hẳn dòng trong D3 |
| OQ-38 (HLD) | CSDL mặc định và cách lưu phiên | SQLite; phiên lưu trong cookie. Không làm đổi luồng dữ liệu. |
| OQ-40 (HLD) | Một tiến trình máy chủ, không có cách dự phòng khi mạng chặn WebSocket | Chấp nhận trong MVP |
| OQ-81 đến OQ-91 (SRS) | Câu hỏi của AD | Đã chốt 15/11/2026; áp dụng trong mục 3.9 |

### 5.3 Lựa chọn thiết kế / giả định của tài liệu này

| Mã | Giả định | Vị trí | Loại |
|---|---|---|---|
| DF-01 | Căn cứ yêu cầu PDF qua BRD; dùng tài liệu 01–06 và 08 như bản đã duyệt | Mục 2.1 | Xác nhận của người giao việc ngày 14/11/2026 |
| DF-02 | Chia 5 bước xử lý P1–P5 theo yêu cầu giao việc, ánh xạ sang module của HLD | Mục 3.1.2 | [TK] |
| DF-03 | 6 kho D1–D6 trùng tên 6 bảng của ERD. Tên yêu cầu "accounts" ứng với `users`, "membership" ứng với `conversation_members` (kèm `conversations`), "read cursor" ứng với `message_read_cursors`. | Mục 3.1.3 | [ERD] |
| DF-04 | Gửi tin qua WebSocket; phiên được kiểm tra lại ở mỗi tin | Mục 3.2, 3.6.2 | [HLD] |
| DF-05 | Số chưa đọc được đếm từ D4 và D5, không lưu thành con số riêng | Mục 3.4 | [ERD] |
| DF-06 | Ghi tin vào D4 trước, phát qua WebSocket sau | Mục 3.4, 3.6.2 | [HLD] |
| DF-07 | "Xác nhận đã lưu" gửi về người gửi chỉ để gỡ trạng thái chờ hoặc hiện "Gửi lỗi". Không hiển thị như trạng thái tin của CH-04. | Mục 3.6.2 | [TK] |
| DF-08 | Mã tuyến logic R-01 → R-14 và W-01 → W-04; bốn cửa kiểm tra G1–G4 | Mục 3.5 | [TK] |
| DF-09 | Tìm người dùng (TK-06) đặt trong P2 Hội thoại, vì mục đích là để bắt đầu chat | Mục 3.1.2 | [TK] |
| DF-10 | Thông báo riêng cho người bị xóa khỏi nhóm, không lưu vào D4 | Mục 5.1 (OQ-41) | [TK] |
| DF-11 | (AD) Thêm P6, T1, E4, kho D7 đến D11 và các cửa GA, GO, GI | Mục 3.9.1 | [TK] |
| DF-12 | (AD) Lấy danh sách người nhận **trước** khi xóa thành viên hoặc giải tán, để người bị xóa vẫn nhận được sự kiện riêng | Mục 3.9.6, 3.9.8 | [TK] |
| DF-13 | (AD) Phản hồi đề xuất mời của thành viên thường luôn giống nhau (202), dù có tạo bản ghi hay không | Mục 3.9.3 | [TK], R-AD-06a |

> Tài liệu này **không** chứa kết quả chạy thử, số đo hiệu năng hay kết quả kiểm thử nào. Các ngưỡng dưới 2 giây (NFR-05), dưới 1,5 giây (NFR-06) và kết quả AT-06 phải được đo thật và ghi vào `12-test-reports.md`.

## 6. Lịch sử thay đổi

| Phiên bản | Ngày | Nội dung thay đổi | Người thực hiện |
|---|---|---|---|
| 0.0 | 2026-11-13 | Tạo khung tài liệu trống | Nhóm 1 |
| 0.1 | 2026-11-14 | Soạn bản nháp đầu: DFD mức 0 và mức 1, ranh giới 4 vùng, phân biệt HTTP API và WebSocket, cửa kiểm tra G1–G4 trên từng tuyến, 6 luồng tuần tự, luồng từ chối người ngoài hội thoại, bảng truy vết. Tên kho trùng với 6 bảng của ERD v0.1; kênh truyền, phiên và cách phát tin theo HLD v0.1. | Nhóm 1 – vai trò Architect/BA |
| 0.2 | 2026-11-14 | Rà soát, đối chiếu với ERD v0.2, LLD v0.1, SRS/FRS v0.2: cập nhật nguồn tham chiếu (thêm LLD); D5 ghi rõ giá trị ban đầu của mốc đã đọc và việc xóa theo dòng thành viên (SRS TB-01 R7); P5 cập nhật tin cuối ở D2 khi sinh tin hệ thống; R-13 bổ sung các kho được ghi (D2, D5); dẫn chiếu ánh xạ tuyến sang API và sự kiện ở LLD mục 4.1; ghi nhận OQ-41, OQ-42 đã được FRS v0.2 và LLD áp dụng; thêm OQ-68 vào câu hỏi kế thừa. Không đổi mã tuyến, mã kho hay tên bảng nào. | Nhóm 1 – vai trò Architect/BA |
| 0.3 | 2026-11-15 | Thêm luồng dữ liệu của phần mở rộng **AD – Nhóm chat ẩn danh** (Could) theo [QĐ-AD]: mục 3.9 (E4, P6, T1, kho D7 đến D11 trùng tên 5 bảng `anon_*` của ERD v0.3; cửa GA, GO, GI; DFD mức 1 của AD; 6 sơ đồ tuần tự: mời – duyệt – đồng ý, gửi tin, tự xóa hai lớp, xóa thành viên, chuyển quyền, giải tán; dữ liệu AD không được đi ra); truy vết mục 4.1, 4.2; kiểm tra độ phủ; DF-11 đến DF-13. Không đổi luồng của 15 mã MVP. | Nhóm 1 – vai trò Architect |
