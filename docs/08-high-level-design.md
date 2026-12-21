# 08 - High-Level Design (HLD)

| Mục | Nội dung |
|---|---|
| Dự án | Ứng dụng chat nội bộ (MVP) – Nhóm 1 |
| Tệp | `docs/08-high-level-design.md` |
| Phiên bản | 0.5 |
| Ngày | 2026-11-15 |
| Người soạn | Nhóm 1 – vai trò Architect (họ tên thành viên: chưa cung cấp) |
| Người duyệt | Chưa xác định (BRD OQ-04) |
| Trạng thái | Draft – bản 0.3 chốt môi trường demo và nghiệm thu là Vercel (quyết định của nhóm ngày 14/11/2026); chờ xác nhận các câu hỏi còn mở ở mục 5.1 |

> **Ký hiệu nguồn dùng trong tài liệu**
> - **[PDF]**: nội dung do đề bài của giảng viên quy định hoặc gợi ý. Đề bài là nguồn duy nhất cho yêu cầu nghiệp vụ.
> - **[SRS] / [FRS] / [UC] / [US] / [ERD]**: kế thừa từ các tài liệu 02–06, gồm cả các giả định đã ghi trong các tài liệu đó.
> - **[YC-14/11]**: định hướng công nghệ do nhóm yêu cầu ngày 14/11/2026: React + TypeScript + Vite, Node.js + Express + Socket.IO, SQLite cho demo local (PostgreSQL cũng hợp lệ).
> - **[QĐ-VERCEL]**: quyết định của nhóm ngày 14/11/2026 (bản 0.3): demo và nghiệm thu trên Vercel, tài khoản Vercel riêng của nhóm, gói Hobby; CSDL trên Vercel là PostgreSQL (Neon qua Vercel Marketplace, vùng Singapore); giữ Socket.IO chỉ WebSocket và thêm Socket.IO Redis adapter (Redis của Upstash qua Vercel Marketplace); vùng chạy function `sin1`; chấp nhận kết nối WebSocket tự ngắt khi function chạm thời hạn tối đa và trình duyệt tự nối lại.
> - **[QĐ-AD]**: quyết định ngày 15/11/2026 đưa phần mở rộng AD – Nhóm chat ẩn danh vào phạm vi (BRD v0.4 mục 4.2.1; SRS v0.3 mục 3.9; ERD v0.3 mục 3.11; DFD v0.3 mục 3.9).
> - **[TK]**: lựa chọn thiết kế hoặc giả định mới của tài liệu này, chưa được xác nhận. Danh sách đầy đủ ở mục 5.3.

## 1. Mục đích

HLD chốt **bộ khung** của ứng dụng: gồm những khối nào, mỗi khối dùng công nghệ gì, các khối nói chuyện với nhau qua kênh nào, dữ liệu nằm ở đâu, chạy ở đâu, và kiểm thử ra sao.

Mục tiêu là khi lập trình (kể cả khi dùng AI hỗ trợ viết mã), mọi người đặt mã vào đúng chỗ, không phá vỡ cấu trúc, và không bỏ sót các điểm bảo mật bắt buộc. Chi tiết API, sự kiện realtime và cấu trúc thư mục đầy đủ thuộc `09-detailed-design.md`.

Hiểu nhanh cho người không làm IT: ứng dụng có ba phần.

- **Phần chạy trong trình duyệt** là giao diện người dùng nhìn thấy.
- **Máy chủ** nhận yêu cầu, kiểm tra quyền, chuyển tin nhắn tức thời.
- **Cơ sở dữ liệu (CSDL)** là nơi lưu trữ lâu dài.

HLD mô tả ba phần này và cách chúng kết nối.

## 2. Nguồn tham chiếu và phạm vi

### 2.1 Nguồn tham chiếu

| Mã | Tài liệu | Tình trạng khi soạn | Cách sử dụng |
|---|---|---|---|
| REF-01 | PDF đề bài, 5 trang | Đã đọc toàn văn | Yêu cầu nghiệp vụ. Mục 2 và 4 là ràng buộc kiến trúc; mục 7 là **gợi ý** công nghệ, không bắt buộc, nhưng phải giải thích lựa chọn; mục 8 là sản phẩm phải nộp. |
| REF-02 | `docs/01-brd.md` bản 0.2, `02-srs.md` bản 0.2, `03-frs.md` bản 0.2, `04-use-cases.md`, `05-user-stories.md` | Draft, chưa được duyệt | Mã yêu cầu, quy tắc phân quyền AP-xx, lát cắt VS-1 đến VS-5, DoD; quy tắc đếm chưa đọc cho người mới vào nhóm (SRS TB-01 R7) |
| REF-03 | `docs/06-erd.md` bản 0.2 | Draft. Bản 0.2 đã ghi SQLite là CSDL mặc định và có bảng ánh xạ kiểu dữ liệu (ERD mục 3.4.0). | Mô hình dữ liệu logic được giữ nguyên; giá trị ban đầu của mốc đã đọc theo ERD E-13. |
| REF-05 | `docs/07-data-flow.md` bản 0.2, `docs/09-detailed-design.md` | Draft | Đối chiếu luồng, tên sự kiện và cách phát tin (mục 3.8) |
| REF-04 | Định hướng công nghệ [YC-14/11] | Do nhóm yêu cầu | Stack mặc định ở mục 3.3 |
| REF-06 | Tài liệu của Vercel: [WebSockets](https://vercel.com/docs/functions/websockets); [Do Vercel Functions support WebSocket connections?](https://vercel.com/kb/guide/do-vercel-serverless-functions-support-websocket-connections); [Is SQLite supported in Vercel?](https://vercel.com/kb/guide/is-sqlite-supported-in-vercel); [Express on Vercel](https://vercel.com/docs/frameworks/backend/express) | Đọc ngày 14/11/2026. Tính năng WebSocket của Vercel còn mới; phải đọc lại trước khi triển khai. | Ràng buộc nền tảng cho ADR-01, ADR-03, ADR-04 và ADR-05 (bản 0.3) |

### 2.2 Phạm vi

- **Trong phạm vi:**
  - Kiến trúc cho 15 mã MVP và các yêu cầu phi chức năng tối thiểu ở PDF mục 4.
  - Môi trường chạy local và phương án demo (trực tuyến hoặc quay video) [PDF mục 8].
  - Chạy đúng khi nền tảng Vercel tự chạy **nhiều instance** cùng lúc (Redis adapter, ADR-03) [QĐ-VERCEL].
- **Không thuộc phạm vi:**
  - Chủ động mở rộng nhiều máy chủ, cân bằng tải tự dựng, giám sát vận hành.
  - Các tính năng ở PDF mục 6. Mục 3.14 chỉ ghi chỗ sẽ gắn chúng vào nếu sau này làm.

## 3. Nội dung chính

### 3.1 Nguyên tắc kiến trúc

| Mã | Nguyên tắc | Lý do | Nguồn |
|---|---|---|---|
| P-01 | Giao diện, API và kênh realtime chạy trên **cùng một địa chỉ (origin)**. Ở local, một tiến trình Node phục vụ cả ba. Trên Vercel, giao diện là tệp tĩnh do Vercel phục vụ, API và realtime là **một** Vercel Function, cùng một tên miền (ADR-04, ADR-05). | Cookie phiên và kết nối realtime dùng chung một địa chỉ, nên ít lỗi cấu hình và dễ bảo mật. | PDF mục 2: "Backend API + realtime dùng chung"; [TK]; [QĐ-VERCEL] |
| P-02 | **Máy chủ là nơi quyết định**: mọi kiểm tra dữ liệu và kiểm tra quyền đều chạy ở máy chủ. Trình duyệt kiểm tra chỉ để báo lỗi nhanh cho người dùng. | NFR-04, người ngoài không đọc được tin | PDF mục 4; FRS UI-02 |
| P-03 | **Kiểm tra thành viên ở một chỗ duy nhất** (hàm `assertMember` trong module `chat`) và mọi thao tác trên hội thoại đều bắt buộc gọi hàm này | Tránh quên kiểm tra ở một API hay một sự kiện nào đó | SRS GR-02; [TK] |
| P-04 | **Mọi dữ liệu cần giữ lại đều nằm trong CSDL lưu bền** (tệp SQLite trên đĩa ở local; PostgreSQL có quản lý trên Vercel), không chỉ trong bộ nhớ của máy chủ. Trạng thái dùng chung giữa các instance (phòng Socket.IO) đi qua Redis. | Tin nhắn không mất khi khởi động lại; Vercel không có ổ đĩa lưu bền | PDF mục 4; [QĐ-VERCEL] |
| P-05 | **Chia module theo nghiệp vụ** (auth, users, chat, groups, notifications, storage), có chiều phụ thuộc rõ ràng; chỉ module `storage` được viết câu lệnh SQL | Dễ chia việc theo lát cắt; đổi CSDL chỉ phải sửa một chỗ (ADR-01) | [TK] |
| P-06 | **Không mô tả quá khả năng thật**: chỉ nói "HTTPS/WSS" ở môi trường đã có chứng chỉ TLS (mục 3.4.3) | Trung thực về kết quả nghiệm thu | Yêu cầu ngày 14/11 |

### 3.2 Sơ đồ kiến trúc

#### 3.2.1 Mức C4 Context – hệ thống và người dùng

```mermaid
flowchart LR
    nv["Nhân viên<br/>[Người dùng]<br/>Đăng ký, nhắn tin 1-1 và nhóm"]
    gv["Giảng viên / lãnh đạo nghiệm thu<br/>[Người dùng]<br/>Chạy 6 bước nghiệm thu"]
    sys["Ứng dụng chat nội bộ<br/>[Hệ thống phần mềm]<br/>Chat realtime trên trình duyệt web"]
    nv -- "dùng qua trình duyệt" --> sys
    gv -- "nghiệm thu qua trình duyệt hoặc xem video" --> sys
```

MVP không kết nối với hệ thống bên ngoài nào: không có email, không có đăng nhập một lần (SSO), không có lưu trữ file [PDF mục 3; phần mở rộng ở mục 6].

#### 3.2.2 Mức C4 Container – các khối chạy được

```mermaid
flowchart TB
    nv["Nhân viên<br/>[Người dùng]"]

    subgraph BROWSER["Trình duyệt: Chrome, Edge, Firefox, Safari bản mới"]
        spa["Ứng dụng web – SPA<br/>[Container: React + TypeScript, đóng gói bằng Vite]<br/>Giao diện tiếng Việt, responsive"]
    end

    subgraph SERVER["Môi trường chạy máy chủ (local hoặc Vercel)"]
        tls["Lớp TLS<br/>[HTTPS của nền tảng: Vercel]<br/>CHỈ có ở môi trường demo và nghiệm thu"]
        app["Máy chủ ứng dụng<br/>[Container: Node.js + Express + Socket.IO]<br/>REST API, kênh realtime<br/>Trên Vercel: một Vercel Function, có thể nhiều instance"]
        db[("Cơ sở dữ liệu<br/>[Container: SQLite tệp trên đĩa – local và test<br/>PostgreSQL có quản lý – Vercel]<br/>Tài khoản, phiên, hội thoại, tin nhắn")]
        redis[("Redis<br/>[Container: Redis có quản lý – CHỈ trên Vercel]<br/>Socket.IO adapter: phát sự kiện giữa các instance")]
    end

    nv -- "thao tác" --> spa
    spa -- "HTTPS: REST JSON, cookie phiên" --> tls
    spa -- "WSS: Socket.IO, chỉ dùng WebSocket" --> tls
    tls -- "HTTP / WS nội bộ" --> app
    spa -. "Chạy local khi phát triển:<br/>HTTP / WS trực tiếp, KHÔNG mã hóa" .-> app
    app -- "SQL qua module storage" --> db
    app -. "Chỉ trên Vercel: pub/sub của Socket.IO adapter" .-> redis
```

Cách đọc sơ đồ:

- Mỗi khung là một **container**, tức một khối chạy riêng, không phải container Docker.
- Mũi tên liền là đường đi ở môi trường demo và nghiệm thu.
- Mũi tên nét đứt `spa → app` là đường đi khi lập trình viên chạy thử trên máy cá nhân. Đường này **không** mã hóa, nên **không** dùng để nghiệm thu NFR-01 (mục 3.4.3).
- Redis chỉ có trên Vercel. Ở local chỉ có một tiến trình nên Socket.IO dùng bộ điều phối trong bộ nhớ, không cần Redis (ADR-03).

### 3.3 Stack công nghệ mặc định

Các lựa chọn dưới đây theo định hướng [YC-14/11]; bản 0.3 bổ sung theo [QĐ-VERCEL] ở dòng CSDL, Truy cập CSDL, Redis và Nơi triển khai. Đề bài cho phép chọn stack khác, miễn là giải thích được lựa chọn [PDF mục 7].

| Lớp | Lựa chọn mặc định | Vì sao chọn | Liên hệ với PDF mục 7 |
|---|---|---|---|
| Giao diện (web client) | React + TypeScript, công cụ đóng gói **Vite** | Phổ biến, nhiều tài liệu, AI hỗ trợ tốt. TypeScript bắt lỗi kiểu dữ liệu sớm. Vite khởi động nhanh và đóng gói ra tệp tĩnh để máy chủ phục vụ. | Đúng gợi ý "React + TypeScript" |
| Máy chủ | **Node.js** (bản LTS hiện hành tại thời điểm cài đặt) + **Express**; viết bằng **TypeScript** [TK] | Dùng chung một ngôn ngữ với giao diện, nên có thể chia sẻ kiểu dữ liệu và quy tắc kiểm tra | Đúng gợi ý "Node.js (Express)" |
| Realtime | **Socket.IO**, cấu hình **chỉ dùng WebSocket** (tắt cơ chế dự phòng long-polling) | Có sẵn tự kết nối lại, chia phòng, xác thực khi bắt tay. Ép chỉ dùng WebSocket để đáp ứng đúng "realtime qua WebSocket" (ADR-03). | Đúng gợi ý "WebSocket (vd Socket.IO)"; PDF CH-02 |
| CSDL | **SQLite** (tệp trên đĩa) cho chạy local và kiểm thử tự động; **PostgreSQL** có quản lý (Neon qua Vercel Marketplace, vùng Singapore) cho môi trường Vercel | Local: không cần cài máy chủ CSDL. Vercel: không có ổ đĩa lưu bền, Vercel không hỗ trợ SQLite (REF-06), nên phải dùng CSDL ngoài (ADR-01). | Đúng gợi ý "PostgreSQL" ở môi trường demo; SQLite giải thích ở ADR-01 |
| Truy cập CSDL | Thư viện dựng câu lệnh SQL có kiểu (query builder, ví dụ **Kysely**) hỗ trợ cả SQLite và PostgreSQL; driver SQLite **better-sqlite3**; driver PostgreSQL **pg** [TK; OQ-39] | Viết truy vấn một lần, chạy được trên cả hai CSDL. Các câu lệnh viết tay còn riêng của SQLite được liệt kê và xử lý ở LLD mục 3.10.2. | – |
| Băm mật khẩu | **argon2** (biến thể argon2id) [TK] | Đề bài cho chọn bcrypt hoặc argon2. Chọn argon2 vì **bcrypt chỉ dùng 72 byte đầu** của mật khẩu, mà mật khẩu tiếng Việt có dấu tốn nhiều byte cho mỗi ký tự, nên dễ vượt ngưỡng này mà không ai biết. | PDF TK-02 |
| Phiên đăng nhập | Phiên do máy chủ cấp, lưu trong cookie `HttpOnly`; máy chủ chỉ lưu giá trị băm của phiên (ADR-02) | Đăng xuất là hủy được phiên ngay ở máy chủ | PDF TK-03: "JWT hoặc session" |
| Kiểm tra dữ liệu | Thư viện khai báo lược đồ dữ liệu (ví dụ **zod**), dùng chung cho giao diện và máy chủ [TK] | Một quy tắc, hai nơi dùng: 5.000 ký tự, 8 ký tự mật khẩu… | – |
| Kiểm thử | **Vitest** (đơn vị), **Supertest** (API), **socket.io-client** (realtime), **Playwright** (đầu-cuối) [TK] | Xem mục 3.12 | – |
| Redis | **Chỉ trên Vercel**, và **chỉ** làm Socket.IO Redis adapter (Redis của Upstash qua Vercel Marketplace). Không dùng cho trạng thái online, giới hạn tần suất hay lưu dữ liệu. Local và kiểm thử tự động không cần Redis. | Vercel có thể chạy nhiều instance; kết nối WebSocket nằm ở instance khác nhau, nên phải có kênh pub/sub dùng chung để phát tin (ADR-03, REF-06) | PDF ghi "(tùy chọn)" |
| Nơi triển khai demo và nghiệm thu | **Vercel** (tài khoản riêng của nhóm, gói Hobby), function đặt ở vùng `sin1` [QĐ-VERCEL] | HTTPS/WSS do nền tảng cấp; tự deploy từ GitHub; xem ràng buộc ở ADR-05 | PDF mục 8: "deploy online" |

Phiên bản cụ thể của từng thư viện được ghim trong tệp `package.json` khi khởi tạo mã nguồn. Tài liệu này không đưa ra số phiên bản.

#### 3.3.1 So sánh phương án theo từng lớp

Tiêu chí: (1) độ khó cho người mới, (2) tốc độ làm MVP, (3) hỗ trợ realtime, (4) chi phí, (5) mức AI viết mã tốt. Mức đánh giá **Cao / Trung bình / Thấp** là nhận định định tính của nhóm [TK], không phải số đo. Với tiêu chí (1), "Thấp" nghĩa là dễ. Mọi phương án dưới đây đều là phần mềm mã nguồn mở miễn phí, nên tiêu chí (4) chỉ ghi ở lớp có phát sinh chi phí.

| Lớp | Phương án | (1) Độ khó | (2) Tốc độ MVP | (3) Realtime | (5) AI viết mã | Kết luận |
|---|---|---|---|---|---|---|
| Frontend | **React + TypeScript + Vite** | Trung bình | Cao | Thư viện client Socket.IO dùng được ngay | Cao | **Chọn.** Đúng gợi ý PDF mục 7 |
| | Vue 3 + Vite | Thấp | Cao | Như trên | Trung bình | Không chọn: nhóm định hướng React [YC-14/11] |
| | HTML + JavaScript thuần | Thấp | Thấp khi có nhiều màn hình | Như trên | Trung bình | Không chọn: khó giữ trạng thái danh sách hội thoại, số chưa đọc |
| Backend | **Node.js + Express (TypeScript)** | Thấp | Cao | Gắn Socket.IO vào cùng máy chủ HTTP | Cao | **Chọn.** Cùng ngôn ngữ với giao diện |
| | NestJS | Cao | Trung bình | Có sẵn module WebSocket | Trung bình | Không chọn: nhiều khái niệm, nặng cho MVP 2 ngày |
| | Python FastAPI | Trung bình | Trung bình | Cần thêm thư viện | Cao | Không chọn: hai ngôn ngữ, không dùng chung lược đồ zod |
| Realtime | **Socket.IO, chỉ WebSocket** | Thấp | Cao | Tự kết nối lại, ack, phòng | Cao | **Chọn** (ADR-03) |
| | Thư viện `ws` thuần | Trung bình | Trung bình | Phải tự viết kết nối lại, ack | Trung bình | Không chọn |
| | Server-Sent Events | Thấp | Trung bình | Một chiều, **không** phải WebSocket | Trung bình | Loại: trái PDF CH-02 |
| CSDL | **SQLite (tệp)** | Thấp | Cao | – | Cao | **Chọn** cho local và kiểm thử tự động (ADR-01) |
| | **PostgreSQL có quản lý** | Trung bình | Trung bình | – | Cao | **Chọn** cho Vercel (ADR-01); (4) dùng hạn mức miễn phí của nhà cung cấp, cần kiểm tra lại khi đăng ký |
| | SQLite từ xa (libSQL/Turso) | Thấp | Cao | – | Trung bình | Không chọn: ít thay đổi mã hơn nhưng là công nghệ mới chưa có trong tài liệu; PostgreSQL đã là phương án thay thế ở ADR-01 và ERD đã viết kiểu theo PostgreSQL |
| Truy cập CSDL | **Kysely (query builder)** | Trung bình | Trung bình | – | Trung bình | **Chọn** [TK; OQ-39]: viết được câu lệnh `INSERT … SELECT … WHERE EXISTS … ON CONFLICT` của mục 3.7.2 mà vẫn có kiểu |
| | Prisma (ORM) | Thấp | Cao | – | Cao | Dùng được nếu nhóm quen; câu lệnh ghi có điều kiện thành viên phải viết bằng SQL thô (`$queryRaw`) |
| | Knex | Trung bình | Trung bình | – | Trung bình | Dùng được; không có kiểu dữ liệu chặt như Kysely |
| Xác thực | **Phiên ở máy chủ + cookie HttpOnly + argon2id** | Trung bình | Cao | Cookie tự đi kèm khi bắt tay Socket.IO | Cao | **Chọn** (ADR-02; lý do không dùng bcrypt ở mục 3.3) |
| | JWT có hạn + bcrypt | Thấp | Cao | Phải tự gửi token khi bắt tay | Cao | Không chọn: không hủy được trước hạn khi đăng xuất (PDF TK-03) nếu không lưu danh sách thu hồi |
| Nơi chạy demo | **Vercel (D4)** | Trung bình | Trung bình | Có WSS; kết nối bị ngắt theo thời hạn function, cần Redis adapter | – | **Chọn** [QĐ-VERCEL] (ADR-05); (4) gói Hobby miễn phí, kèm hạn mức của Neon và Upstash |
| | GitHub Codespaces (D1) | Thấp | Cao | Có HTTPS/WSS do nền tảng cấp (cần chạy thử, OQ-37) | – | **Dự phòng** (mục 3.10.2); (4) trong hạn mức miễn phí của GitHub |
| | PaaS có HTTPS (D2) | Trung bình | Trung bình | Có | – | Khi cần địa chỉ công khai lâu dài; (4) có thể tốn phí cho ổ đĩa lưu bền |
| | Video quay màn hình (D3) | Thấp | Cao | – | – | Bổ sung cho D1, không thay thế |

### 3.4 Kênh giao tiếp

#### 3.4.1 Hai kênh và việc của từng kênh

| Kênh | Dùng cho | Hướng | Nguồn |
|---|---|---|---|
| **REST API** (JSON qua HTTPS) | Đăng ký, đăng nhập, đăng xuất, đổi mật khẩu, hồ sơ, tìm người, mở hội thoại 1-1, tải lịch sử 50 tin, danh sách hội thoại, tạo và quản lý nhóm, đánh dấu đã đọc | Trình duyệt hỏi, máy chủ trả lời | PDF mục 2: "Backend API"; FRS mục 3.7 |
| **Kênh realtime** (Socket.IO qua WebSocket / WSS) | **Gửi tin** (kèm xác nhận đã lưu), nhận tin mới, tin hệ thống, cập nhật số chưa đọc, thông báo thay đổi nhóm, thông báo bị xóa khỏi nhóm | Hai chiều | PDF CH-02: "Realtime qua WebSocket" |

**Ngoại lệ của nhóm ẩn danh** [QĐ-AD; R-AD-22]: tin nhóm ẩn danh gửi được qua cả kênh realtime (`anon:send`, có ack) và REST (`POST /api/anon-groups/:id/messages`). Hai đường dùng chung một hàm xử lý trong module `anon`.

Lý do gửi tin qua kênh realtime chứ không qua REST: đường đi ngắn hơn, có xác nhận đã lưu ngay trên cùng kết nối, và phù hợp chỉ tiêu tin đến dưới 2 giây [PDF mục 4]. Các thao tác còn lại đi qua REST để dễ kiểm thử và dễ ghi lỗi [TK].

#### 3.4.2 Quy tắc chung cho cả hai kênh

- Mọi yêu cầu, trừ đăng ký và đăng nhập, đều phải có phiên hợp lệ (FRS AP-02).
- Kênh realtime xác thực **ngay lúc bắt tay**: không có phiên hợp lệ thì từ chối kết nối. Máy chủ chỉ nhận kết nối realtime từ đúng địa chỉ của ứng dụng (danh sách origin được phép), để trang web lạ không lợi dụng được cookie của người dùng [TK].
- Danh tính người dùng **luôn lấy từ phiên**, không lấy từ dữ liệu do trình duyệt gửi lên (FRS AP-11).

#### 3.4.3 Mã hóa HTTPS/WSS theo từng môi trường – **không tuyên bố quá thực tế**

| Môi trường | Địa chỉ truy cập | Có mã hóa? | Đáp ứng NFR-01? | Dùng để nghiệm thu? |
|---|---|---|---|---|
| Local của lập trình viên (`npm run dev`) | `http://localhost:<cổng>` | **Không**: HTTP và WS thường | **Không** | Không. Chỉ để lập trình và chạy thử. |
| Local có reverse proxy TLS (ví dụ Caddy với chứng chỉ nội bộ) | `https://localhost` | Có, nếu proxy đã được cài và trình duyệt tin chứng chỉ | Có, **khi đã cấu hình xong và kiểm chứng** | Dùng được khi quay video demo |
| GitHub Codespaces (chuyển tiếp cổng) | Địa chỉ `https://…` do Codespaces cấp | Có, do nền tảng cung cấp | Có, **cần chạy thử trước** để xác nhận WebSocket hoạt động qua địa chỉ này [TK; OQ-37] | Dùng được |
| Nền tảng cloud (PaaS) có HTTPS | `https://<tên-miền>` | Có, do nền tảng cung cấp | Có, sau khi kiểm chứng | Dùng được, xem điều kiện lưu trữ ở mục 3.10 |
| **Vercel (D4)** | Tên miền production `https://<dự-án>.vercel.app` | Có, do nền tảng cung cấp | Có, **sau khi kiểm chứng** WebSocket qua `wss://` trên đúng bản production (US-24) | **Dùng** (môi trường nghiệm thu chính, ADR-05). Bản preview của Vercel **không** dùng để nghiệm thu realtime, vì địa chỉ khác `ALLOWED_ORIGIN`. |

Cho tới khi một trong các môi trường có mã hóa ở trên được dựng và kiểm chứng thực tế (US-24), tài liệu và báo cáo **không được** ghi rằng ứng dụng đã chạy HTTPS/WSS.

Cookie phiên được đặt cờ `Secure` qua biến cấu hình. Cờ này bật ở môi trường có TLS (gồm Vercel) và tắt ở môi trường local không mã hóa [TK].

### 3.5 Xác thực, phiên và vô hiệu hóa khi đăng xuất (TK-03)

Thiết kế chi tiết lý do ở ADR-02. Tóm tắt:

1. **Đăng nhập:**
   - Máy chủ kiểm tra mật khẩu với giá trị băm argon2.
   - Máy chủ sinh một chuỗi phiên ngẫu nhiên, đủ dài, và chỉ lưu **giá trị băm** của chuỗi vào bảng `sessions`, với hạn dùng 8 giờ [ERD; SRS OQ-06].
   - Chuỗi gốc được gửi cho trình duyệt trong cookie có các cờ `HttpOnly` (mã JavaScript không đọc được), `SameSite=Strict`, và `Secure` (khi có TLS).
2. **Mỗi yêu cầu REST:** máy chủ băm chuỗi trong cookie rồi tìm trong `sessions`. Phiên chỉ hợp lệ khi chưa hết hạn và chưa bị hủy.
3. **Kết nối realtime:**
   - Kiểm tra phiên giống như REST, ngay lúc bắt tay.
   - Máy chủ đưa kết nối vào hai "phòng": `user:<id>` (mọi kết nối của người đó) và `session:<id>` (kết nối của riêng phiên đó).
   - Máy chủ hẹn giờ tự ngắt kết nối đúng lúc phiên hết hạn.
   - Mỗi khi nhận sự kiện "gửi tin", máy chủ kiểm tra lại phiên.
4. **Đăng xuất:**
   - Máy chủ ghi `revoked_at` cho phiên.
   - Máy chủ **ngắt ngay** mọi kết nối trong phòng `session:<id>`. Trên Vercel, yêu cầu đăng xuất và các kết nối của phiên có thể nằm ở **các instance khác nhau**; lệnh ngắt được chuyển tới mọi instance qua Redis adapter (ADR-03) [QĐ-VERCEL].
   - Máy chủ xóa cookie.

   Từ thời điểm này, mọi yêu cầu dùng phiên cũ đều bị từ chối (AC-FRS03-3).
5. **Nhiều phiên cùng lúc:** được phép. Đăng xuất chỉ hủy phiên hiện tại [UC U-01; OQ-22].

### 3.6 Các module

#### 3.6.1 Module phía máy chủ

| Module | Trách nhiệm | Bảng dữ liệu sở hữu (ERD) | Cung cấp | Mã yêu cầu |
|---|---|---|---|---|
| `auth` | Đăng ký, đăng nhập, đăng xuất, đổi mật khẩu; băm mật khẩu; tạo, kiểm tra và hủy phiên; middleware xác thực cho REST và cho bắt tay realtime | `sessions`; cột `users.password_hash` | `requireSession()` (REST), `authenticateSocket()` (realtime) | TK-01, TK-02, TK-03, TK-04 |
| `users` | Hồ sơ, tên hiển thị, tìm người dùng; tính `display_name_search` | `users`, trừ cột mật khẩu | Thông tin công khai của người dùng | TK-05, TK-06 |
| `chat` | Hội thoại 1-1 (không trùng), lưu và đọc tin, phân trang 50 tin, danh sách hội thoại; **`assertMember()`** – hàm kiểm tra thành viên dùng chung cho mọi module | `conversations`, `conversation_members`, `messages` | `assertMember()`, `sendMessage()`, `listMessages()`, `listConversations()` | CH-01, CH-02, CH-03, CH-06, NFR-04 |
| `groups` | Tạo nhóm; thêm, xóa, rời; đổi tên; quyền trưởng nhóm; tạo tin hệ thống **trong cùng giao dịch** với thay đổi | Các dòng nhóm trong `conversations` và `conversation_members`; tin `system` trong `messages` | `createGroup()`, `addMember()`, `removeMember()`, `leaveGroup()`, `renameGroup()` | NH-01, NH-02, NH-03, NH-04 |
| `notifications` | Đếm chưa đọc theo mốc, đánh dấu đã đọc; **phát sự kiện realtime** tới phòng `user:<id>` của từng thành viên hiện tại | `message_read_cursors` | `unreadCounts()`, `markRead()`, `fanOut()` | TB-01, CH-06 |
| `anon` (AD, Could) | Nhóm chat ẩn danh: tạo nhóm, lời mời, biệt danh, tin tự xóa, giới hạn tốc độ, quyền trưởng nhóm, chuyển quyền, giải tán; **`assertAnonMember()`** cho mọi điểm vào AD; bộ hẹn giờ dọn tin (chỉ tiến trình thường – ADR-06); phát sự kiện `anon:*` qua `ctx.realtime.emitToUser` (ADR-07) | `anon_groups`, `anon_members`, `anon_used_aliases`, `anon_invites`, `anon_messages` | `createGroup()`, `invite()`, `accept()`, `sendMessage()`, `purgeExpired()`, `transferOwner()`, `dissolve()`… | AD-01 đến AD-06 |
| `storage` | Kết nối CSDL, chạy migration, giao dịch, cấu hình riêng của SQLite hoặc PostgreSQL. **Là nơi duy nhất** có câu lệnh SQL. | Tất cả (truy cập kỹ thuật) | Kho truy cập dữ liệu (repository) cho từng module | NFR-07 |

**Quy tắc phụ thuộc** [TK]: chỉ được gọi theo chiều mũi tên, không được gọi ngược và không được tạo vòng.

```mermaid
flowchart LR
    routes["Lớp vào: REST routes và Socket.IO handlers"] --> auth
    routes --> users
    routes --> chat
    routes --> groups
    routes --> notifications
    groups --> chat
    groups --> notifications
    chat --> notifications
    auth --> storage[(storage)]
    users --> storage
    chat --> storage
    groups --> storage
    notifications --> storage
    routes --> anon
    anon --> storage
```

- `groups` dùng `chat.assertMember()` để kiểm tra quyền, và dùng `notifications.fanOut()` để phát tin hệ thống.
- `chat` gọi `notifications` để phát tin mới và cập nhật số chưa đọc.
- `notifications` **không** gọi ngược lên `chat` hay `groups`.
- `anon` **độc lập** với `chat`, `groups`, `notifications`: không đọc, ghi bảng của các module đó và không gọi hàm của chúng; chỉ dùng `requireSession()` / phiên của socket từ `auth`, và `ctx.realtime` để phát sự kiện. Nhờ vậy AD không thay đổi hành vi TK, CH, NH, TB (BRD C-06).

#### 3.6.2 Phần giao diện (SPA)

| Phần | Trách nhiệm |
|---|---|
| `pages` | 9 màn hình SCR-01 đến SCR-09 theo FRS mục 3.1; phần mở rộng AD thêm SCR-10 đến SCR-17 (FRS mục 3.9) |
| `api` | Gọi REST, xử lý chung các lỗi: phiên hết hạn thì về trang đăng nhập (FRS UI-07), mất mạng thì hiện E-GEN-01 |
| `realtime` | Một kết nối Socket.IO duy nhất cho toàn ứng dụng; tự kết nối lại; tải bù dữ liệu sau khi kết nối lại (UC-18) |
| `state` | Danh sách hội thoại, tin đã tải, số chưa đọc, tiêu đề tab "(N) Chat nội bộ" |
| `shared` | Lược đồ kiểm tra dữ liệu và danh mục thông báo, **dùng chung với máy chủ** |

### 3.7 Lưu trữ dữ liệu và kiểm soát thành viên

#### 3.7.1 Lưu bền dữ liệu (NFR-07)

- **Chọn CSDL theo `DATABASE_URL`** [QĐ-VERCEL]: `file:…` là SQLite (local); `postgres://…` hoặc `postgresql://…` là PostgreSQL (Vercel). Mã nghiệp vụ không biết đang chạy CSDL nào (quy tắc G-01).
- SQLite chạy ở chế độ **tệp trên đĩa**. Đường dẫn cấu hình qua biến `DATABASE_URL`, nằm ngoài thư mục mã nguồn và được đưa vào `.gitignore`. Chế độ "chỉ trong bộ nhớ" (`:memory:`) **chỉ** được dùng cho kiểm thử tự động [TK].
- PostgreSQL trên Vercel là dịch vụ có quản lý (Neon, vùng Singapore), nằm ngoài Vercel Function. Dữ liệu không phụ thuộc instance nào còn sống, nên đáp ứng NFR-07 cả khi Vercel khởi động lại hay thay instance.
- Cấu hình SQLite khi khởi động [TK]:
  - bật kiểm tra khóa ngoại (`PRAGMA foreign_keys = ON`, vì SQLite mặc định tắt);
  - bật chế độ ghi nhật ký WAL;
  - đặt thời gian chờ khi CSDL đang bận.
- Mỗi tin chỉ được báo "đã gửi" cho người gửi **sau khi** đã ghi xong vào CSDL (AC-12.2).

#### 3.7.2 Kiểm soát thành viên ở mọi điểm vào

| Điểm vào | Cách kiểm tra |
|---|---|
| REST có tham số mã hội thoại | Middleware gọi `assertMember(conversationId, session.userId)` trước khi vào xử lý |
| Sự kiện realtime "gửi tin" | Câu lệnh ghi có sẵn điều kiện "là thành viên" (ERD mục 3.8, Q2), nên kiểm tra và ghi xảy ra trong **một** câu lệnh |
| Phát tin realtime | `fanOut()` lấy danh sách thành viên **tại thời điểm phát**, rồi gửi tới phòng `user:<id>` của từng người. Nhóm **không** dùng phòng theo hội thoại, nên người vừa bị xóa không còn nhận được tin (ADR-03). |
| Danh sách hội thoại, đếm chưa đọc | Truy vấn luôn bắt đầu từ `conversation_members` với `user_id` lấy từ phiên |

Mọi trường hợp không có quyền đều trả về **cùng một** phản hồi E-CH02-03 (SRS GR-03). Mỗi lần bị từ chối được ghi một dòng nhật ký kỹ thuật, không chứa nội dung tin [UC U-08].

#### 3.7.3 Tương thích với ERD khi dùng SQLite

Mô hình dữ liệu logic của ERD (6 bảng, các khóa, quan hệ và ràng buộc) **giữ nguyên**. Khi chạy trên SQLite, phần cài đặt vật lý thay đổi như sau:

ERD bản 0.2 đã đưa bảng ánh xạ này vào mục 3.4.0; bảng dưới đây giữ lại để giải thích lý do.

| Kiểu theo PostgreSQL (ERD) | Trên SQLite | Ghi chú |
|---|---|---|
| `BIGINT` tự tăng | `INTEGER PRIMARY KEY` tự tăng | Tương đương |
| `TIMESTAMPTZ` | `TEXT` dạng ISO-8601, giờ UTC | Ứng dụng đổi sang UTC+7 khi hiển thị |
| `UUID` | `TEXT` | – |
| CHECK bằng biểu thức chính quy cho `username` | CHECK bằng `length()` kết hợp `NOT GLOB '*[^a-z0-9._]*'` | Đã chạy thử: chặn được tên có khoảng trắng và tên có chữ hoa |
| `LEAST` / `GREATEST` | `min()` / `max()` nhiều tham số | – |
| `FOR SHARE` trong Q2 | Không cần | SQLite chỉ cho một giao dịch ghi tại một thời điểm. Giao dịch ghi mở bằng `BEGIN IMMEDIATE`. |
| Index trigram `pg_trgm` (IX-U2) | Không có | Tìm bằng `LIKE` trên cột chữ thường. Chấp nhận được với quy mô demo [TK]. |
| So sánh không phân biệt hoa thường | Hàm `lower()` và `LIKE` của SQLite **chỉ xử lý chữ không dấu** | Đã chạy thử: `lower('ĐÂY')` trả về `ĐÂy`. Vì vậy cột `display_name_search` (chữ thường do ứng dụng tính) là **bắt buộc**, đúng với ERD E-08. |

Kết quả chạy thử khi soạn tài liệu (14/11/2026): mô hình ERD trên SQLite cho kết quả đúng ở các điểm sau:
- không tạo trùng hội thoại 1-1, chặn chat với chính mình;
- chặn người ngoài gửi tin, không lưu trùng khi gửi lại;
- chặn tin 5.001 ký tự;
- trang 50 tin dùng index IX-M1;
- đếm chưa đọc dừng ở 100;
- mốc đã đọc không bị lùi;
- không cho nhóm có hai trưởng nhóm;
- xóa thành viên vẫn giữ tin cũ.

Đây chỉ là chạy thử thiết kế dữ liệu, **không phải** kiểm thử ứng dụng và không có số đo hiệu năng.

#### 3.7.4 Chạy trên PostgreSQL (môi trường Vercel) [QĐ-VERCEL]

- Bộ migration riêng `migrations/postgres/`, dùng đúng kiểu dữ liệu của ERD mục 3.4 (`BIGINT`, `TIMESTAMPTZ`, `UUID`, CHECK bằng biểu thức chính quy). Mô hình logic **không đổi**.
- Mã nguồn hiện có còn một số câu lệnh viết tay chỉ chạy đúng trên SQLite (ví dụ `max()` hai tham số, `BEGIN IMMEDIATE`, mã lỗi trùng `SQLITE_CONSTRAINT_UNIQUE`). Danh sách đầy đủ và cách xử lý ở LLD mục 3.10.2.
- Khóa khi ghi: SQLite chỉ có một giao dịch ghi tại một thời điểm; PostgreSQL thì không. Vì vậy trên PostgreSQL, giao dịch thay đổi nhóm khóa dòng hội thoại (`SELECT … FOR UPDATE`), và câu lệnh ghi tin dùng `FOR SHARE` trên dòng thành viên như ERD Q2.
- Bộ kiểm thử tích hợp phải chạy được trên **cả hai** CSDL (mục 3.12).

### 3.8 Luồng chính

Chi tiết từng luồng và DFD thuộc `07-data-flow.md`. Ở đây chỉ chốt ba luồng ảnh hưởng tới cấu trúc.

#### 3.8.1 Đăng nhập, kết nối realtime và đăng xuất

```mermaid
sequenceDiagram
    autonumber
    actor U as Người dùng
    participant W as SPA
    participant A as Máy chủ - auth
    participant D as CSDL
    U->>W: Nhập tên đăng nhập và mật khẩu
    W->>A: POST đăng nhập (HTTPS)
    A->>D: Tìm users theo username
    A->>A: So khớp argon2
    A->>D: Lưu sessions (băm chuỗi phiên, hạn 8 giờ)
    A-->>W: Cookie HttpOnly chứa chuỗi phiên
    W->>A: Mở Socket.IO, chỉ WebSocket (WSS), kèm cookie
    A->>D: Kiểm tra phiên còn hạn, chưa hủy
    A-->>W: Chấp nhận, vào phòng user:id và session:id
    Note over U,D: ... dùng ứng dụng ...
    U->>W: Đăng xuất
    W->>A: POST đăng xuất
    A->>D: Ghi revoked_at cho phiên
    A-->>W: Ngắt mọi kết nối trong phòng session:id, xóa cookie
    Note over A,D: Từ đây mọi yêu cầu dùng phiên cũ đều bị từ chối
```

#### 3.8.2 Gửi tin realtime (1-1 và nhóm)

```mermaid
sequenceDiagram
    autonumber
    actor S as Người gửi
    participant W as SPA người gửi
    participant C as Máy chủ - chat
    participant D as CSDL
    participant N as Máy chủ - notifications
    participant R as SPA người nhận
    S->>W: Soạn tin, bấm Gửi
    W->>W: Kiểm tra không rỗng, không quá 5000 ký tự
    W->>C: Sự kiện gửi tin (WSS) kèm clientMessageId
    C->>C: Kiểm tra lại phiên và độ dài
    C->>D: Lưu tin CHỈ KHI người gửi là thành viên, kèm cập nhật last_message
    alt Không phải thành viên
        C-->>W: Từ chối E-CH02-03, ghi nhật ký
    else Đã lưu
        C-->>W: Xác nhận đã lưu (id, giờ máy chủ)
        C->>N: fanOut(tin)
        N->>D: Lấy danh sách thành viên hiện tại
        N-->>R: Tin mới tới phòng user:id của từng thành viên
        N-->>R: Cập nhật số chưa đọc cho các thành viên khác
    end
```

Máy chủ **không** đoán người nhận có đang xem hội thoại hay không. Trình duyệt nào đang hiển thị hội thoại đó thì tự báo đã đọc, nên số chưa đọc về 0 ngay (LLD mục 3.7.2, L-08; FRS-15).

#### 3.8.3 Thay đổi nhóm sinh tin hệ thống

```mermaid
sequenceDiagram
    autonumber
    actor T as Trưởng nhóm
    participant W as SPA
    participant G as Máy chủ - groups
    participant D as CSDL
    participant N as Máy chủ - notifications
    T->>W: Xóa thành viên D khỏi nhóm
    W->>G: REST xóa thành viên
    G->>G: Kiểm tra người yêu cầu là trưởng nhóm
    G->>D: BẮT ĐẦU giao dịch
    G->>D: Xóa conversation_members (mốc đã đọc bị xóa theo)
    G->>D: Thêm tin system member_removed, cập nhật last_message
    G->>D: KẾT THÚC giao dịch (lỗi thì hủy toàn bộ)
    G->>N: fanOut(tin hệ thống) tới thành viên hiện tại
    G->>N: Báo riêng cho D: bị xóa khỏi nhóm
    G-->>W: Thành công
```

Ghi chú cho các thao tác nhóm khác:
- **Thêm thành viên:** trong cùng giao dịch, tạo dòng mốc đã đọc cho người mới, với giá trị bằng tin cuối hiện có của nhóm, hoặc 0 nếu nhóm chưa có tin. Nhờ vậy người mới đọc được toàn bộ lịch sử, nhưng tin cũ không tính là chưa đọc [SRS TB-01 R7; ERD E-13].
- **Báo riêng cho người bị xóa hoặc tự rời nhóm:** chỉ gửi mã hội thoại và lý do, **không** kèm nội dung tin, **không** phải tin hệ thống và không lưu vào lịch sử. Trình duyệt hiện I-NH03 nếu đang mở nhóm đó [FRS-13; 07 OQ-41].

### 3.9 Cấu trúc mã nguồn mức cao và quy tắc giữ cấu trúc

```
/                       README.md (cài đặt, chạy local, demo) [PDF mục 8]
├── client/             SPA: React + TypeScript + Vite
│   └── src/            pages/ api/ realtime/ state/ components/
├── server/             Node.js + Express + Socket.IO (TypeScript)
│   └── src/
│       ├── modules/    auth/ users/ chat/ groups/ notifications/ anon/ (AD)
│       ├── storage/    kết nối CSDL, migrations/sqlite/ và migrations/postgres/, repositories/
│       ├── http/       REST routes, middleware xác thực và xử lý lỗi
│       └── realtime/   Socket.IO: bắt tay, các handler, Redis adapter (chỉ bật khi có REDIS_URL)
├── shared/             lược đồ kiểm tra dữ liệu, danh mục thông báo, kiểu dùng chung
├── api/                điểm vào Vercel Function (chỉ dùng trên Vercel) [QĐ-VERCEL]
├── vercel.json         cấu hình build, định tuyến, vùng chạy của Vercel
└── docs/               tài liệu 01–13
```

Cấu trúc chi tiết đến từng tệp thuộc `09-detailed-design.md`.

**Quy tắc giữ cấu trúc** (bắt buộc với cả người viết mã và AI hỗ trợ viết mã) [TK]:

| Mã | Quy tắc |
|---|---|
| G-01 | Câu lệnh SQL **chỉ** nằm trong `server/src/storage/`. Các module khác gọi qua repository. |
| G-02 | Mọi handler REST và Socket.IO có mã hội thoại phải gọi `assertMember()`, trừ trường hợp câu lệnh ghi đã có sẵn điều kiện thành viên (Q2). Phải có test cho người ngoài cuộc (DoD D-05). Với nhóm ẩn danh: gọi `assertAnonMember()` (và `assertAnonOwner()` sau đó, với chức năng của trưởng nhóm); người ngoài nhận 404 `CONVERSATION_NOT_FOUND`. |
| G-03 | Không lấy `userId` hay `senderId` từ dữ liệu trình duyệt gửi lên; chỉ lấy từ phiên. |
| G-04 | Không đổi mã yêu cầu, mã lỗi hay câu thông báo. Câu thông báo lấy từ `shared/`, theo đúng danh mục FRS mục 3.6. |
| G-05 | Không thêm tính năng ở PDF mục 6 khi chưa được đăng ký (BRD OQ-03). Phần mở rộng AD – Nhóm chat ẩn danh **đã được đăng ký** [QĐ-AD]; mã AD chỉ nằm trong phạm vi AD-01 đến AD-06 (riêng TN-12 chỉ trong nhóm ẩn danh). |
| G-06 | Không đưa mật khẩu, chuỗi phiên hay nội dung tin vào nhật ký hệ thống. Với AD, cũng không ghi tên nhóm hay biệt danh kèm mã người dùng (R-AD-15). |
| G-07 | Không đưa tệp CSDL, tệp `.env` hay khóa bí mật vào Git. |
| G-08 | Thay đổi cấu trúc dữ liệu chỉ được làm qua migration, và phải cập nhật `06-erd.md`. |

### 3.10 Triển khai

#### 3.10.1 Chạy local (bắt buộc có hướng dẫn trong README) [PDF mục 8]

1. Cài Node.js bản LTS. Tải mã nguồn từ Git về máy.
2. `npm install` để cài thư viện.
3. Tạo tệp cấu hình `.env` từ tệp mẫu `.env.example`.
4. Chạy migration để tạo tệp SQLite.
5. Chọn một trong hai cách chạy:
   - **Chế độ phát triển:** chạy Vite và máy chủ song song. Vite chuyển tiếp các yêu cầu API và kết nối realtime sang máy chủ, nên trình duyệt chỉ thấy một địa chỉ.
   - **Chế độ gần giống thật:** đóng gói giao diện, rồi một tiến trình Node phục vụ cả giao diện, API và realtime ở cùng một cổng (P-01).

Ở cả hai cách, địa chỉ là `http://localhost` và **không** có mã hóa (mục 3.4.3).

#### 3.10.2 Phương án demo [PDF mục 8: "deploy online hoặc video quay màn hình 3–5 phút"]

| Phương án | Mô tả | Mã hóa | Lưu dữ liệu khi khởi động lại | Điều kiện / rủi ro |
|---|---|---|---|---|
| D1. GitHub Codespaces | Chạy chế độ gần giống thật trong Codespace; dùng địa chỉ HTTPS do Codespaces cấp khi chuyển tiếp cổng | Có (do nền tảng) | Có: tệp SQLite nằm trên ổ đĩa của Codespace | Cần chạy thử WebSocket qua địa chỉ chuyển tiếp; cần đặt quyền truy cập cổng phù hợp cho người nghiệm thu [OQ-37] |
| D2. Nền tảng cloud (PaaS) có HTTPS | Triển khai một dịch vụ Node | Có (do nền tảng) | **Chỉ khi** có ổ đĩa lưu bền cho tệp SQLite, **hoặc** chuyển sang PostgreSQL có quản lý (ADR-01) | Nhiều nền tảng xóa ổ đĩa khi khởi động lại. Nếu vậy thì vi phạm NFR-07. |
| D3. Video quay màn hình | Quay 3–5 phút, chạy đủ AT-01 đến AT-06 | Có **chỉ khi** quay trên D1, D2, D4 hoặc local có reverse proxy TLS. Quay trên `http://localhost` thì **không** chứng minh được NFR-01. | Có (local) | Phải nói rõ trong video quay trên môi trường nào |
| **D4. Vercel** [QĐ-VERCEL] | Giao diện là tệp tĩnh; API và realtime là một Vercel Function ở vùng `sin1`; PostgreSQL (Neon) và Redis (Upstash) qua Vercel Marketplace | Có (do nền tảng) | Có: dữ liệu nằm ở PostgreSQL có quản lý | Kết nối WebSocket bị ngắt theo thời hạn function (gói Hobby: 300 giây) rồi tự nối lại; cần Redis adapter; gói Hobby có giới hạn về repo private của tổ chức GitHub và tác giả commit (ADR-05; OQ-74, OQ-75) |

Quyết định [QĐ-VERCEL; OQ-36]: dùng **D4** làm môi trường demo và nghiệm thu. **D1** và **D3** giữ làm dự phòng khi Vercel chưa chạy được hoặc gặp sự cố trong buổi demo. Hướng dẫn từng bước thuộc `13-deployment.md`.

#### 3.10.3 Biến cấu hình (tên chính thức chốt ở `09` và `13`)

| Biến | Ý nghĩa | Giá trị mặc định đề xuất [TK] |
|---|---|---|
| `PORT` | Cổng máy chủ | 3000 |
| `DATABASE_URL` | `file:` trỏ tới tệp SQLite, hoặc chuỗi kết nối PostgreSQL | Tệp SQLite trong thư mục `data/`; trên Vercel là chuỗi kết nối PostgreSQL do Neon cấp |
| `REDIS_URL` | Chuỗi kết nối Redis cho Socket.IO adapter | Để trống ở local (không bật adapter); bắt buộc trên Vercel [QĐ-VERCEL] |
| `SESSION_TTL_HOURS` | Thời hạn phiên | 8 [SRS OQ-06] |
| `COOKIE_SECURE` | Bật cờ `Secure` cho cookie | `false` khi chạy local không TLS; `true` ở D1, D2, D4 |
| `ALLOWED_ORIGIN` | Địa chỉ được phép mở kết nối realtime | Địa chỉ của môi trường đang chạy; trên Vercel là tên miền production |

### 3.11 Yêu cầu phi chức năng và cách kiến trúc đáp ứng

| NFR | Yêu cầu [PDF mục 4] | Cách đáp ứng | Cách kiểm chứng (mục 3.12) |
|---|---|---|---|
| NFR-01 | HTTPS/WSS | Lớp TLS ở D1/D2/D4 hoặc reverse proxy; Socket.IO chỉ dùng WebSocket | US-24, **chỉ** trên môi trường có TLS |
| NFR-02 | Băm mật khẩu | argon2id trong module `auth`; không ghi nhật ký mật khẩu | Kiểm tra dữ liệu đã lưu và nhật ký (AC-02.3) |
| NFR-03 | Phiên có hạn, đăng xuất hủy phiên | Bảng `sessions`; ngắt kết nối phòng `session:id`; hẹn giờ ngắt khi hết hạn | Kiểm thử tích hợp: dùng lại phiên cũ |
| NFR-04 | Người ngoài không đọc được | `assertMember()` ở mọi điểm vào; điều kiện thành viên trong câu lệnh ghi; phát tin theo phòng `user:id` | Bộ kiểm thử tự động cho người ngoài cuộc (AT-06) |
| NFR-05 | Tin đến < 2 giây | Gửi qua WebSocket, ghi CSDL một lần rồi phát ngay; không chờ tác vụ phụ. Trên Vercel: function, PostgreSQL và Redis cùng vùng Singapore để giảm độ trễ. **Rủi ro:** trong vài giây kết nối đang được nối lại (ADR-03), tin chỉ đến sau khi tải bù. | Đo theo SRS NFR-05 ở môi trường nghiệm thu; ghi riêng các lần đo trùng lúc nối lại |
| NFR-06 | Mở 50 tin < 1,5 giây | Index IX-M1; phân trang theo mốc | Đo theo SRS NFR-06 |
| NFR-14 (AD) | Ẩn danh | DTO riêng của AD chỉ có biệt danh và cờ `mine`; payload `anon:message_new` dựng riêng cho từng người nhận (ADR-07) | Bộ kiểm thử tự động quét phản hồi và sự kiện (LLD T-AD) |
| NFR-15 (AD) | Tin hết hạn không trả về, bị xóa | ADR-06 (lớp đọc, lớp (a), lớp (b), lớp hiển thị) | Đồng hồ giả trong kiểm thử |
| NFR-16 (AD) | Nhật ký không chứa nội dung, tên nhóm, biệt danh | G-06; module `anon` chỉ ghi mã nhóm và mã lỗi | Bắt nhật ký trong kiểm thử |
| NFR-07 | Dữ liệu không mất khi khởi động lại (**trừ tin nhóm ẩn danh tự xóa theo AD-04**, ADR-06) | SQLite tệp trên đĩa ở local; PostgreSQL có quản lý trên Vercel; cấm `:memory:` ngoài kiểm thử | Khởi động lại máy chủ (trên Vercel: deploy lại) rồi đếm lại số tin (US-12) |
| NFR-08, NFR-09, NFR-12 | Unicode, tìm kiếm không phân biệt hoa thường, giao diện tiếng Việt | Chuẩn hóa NFC ở `shared/`; cột `display_name_search`; danh mục thông báo tiếng Việt | US-26 |
| NFR-10, NFR-11 | 4 trình duyệt, responsive | SPA không dùng tính năng riêng của một trình duyệt; bố cục theo ngưỡng 768 px (FRS) | Playwright (Chromium, Firefox, WebKit) và **chạy thử bằng tay trên Safari và Edge thật** |
| NFR-13 | Tự kết nối lại (khuyến khích) | Cơ chế tự kết nối lại của Socket.IO; tải bù qua REST; `client_msg_id` chống lưu trùng. Trên Vercel cơ chế này chạy **thường xuyên** (mỗi lần function chạm thời hạn), nên là bắt buộc về mặt kỹ thuật. | US-28 |

Tài liệu này **không** đưa ra số đo nào. Mọi chỉ tiêu phải được đo thật ở môi trường nghiệm thu và ghi vào `12-test-reports.md`.

### 3.12 Chiến lược kiểm thử

| Mức | Công cụ [TK] | Kiểm gì | Khi nào |
|---|---|---|---|
| Đơn vị | Vitest | Quy tắc mật khẩu, độ dài tin, chuẩn hóa NFC và chữ thường, cách tính chưa đọc | Mỗi story (DoD D-04) |
| Tích hợp API | Vitest + Supertest, CSDL SQLite tạm thời | Mọi API của AC trong FRS, gồm cả trường hợp lỗi | Mỗi story |
| Tích hợp realtime | socket.io-client với 2–3 người dùng giả lập | Gửi/nhận, tin hệ thống, cập nhật chưa đọc, đăng xuất thì bị ngắt kết nối | VS-2 trở đi |
| **Bảo mật – người ngoài cuộc** | Bộ kiểm thử tự động riêng | Mỗi API và mỗi sự kiện có mã hội thoại đều được gọi bằng tài khoản ngoài cuộc, và phải bị từ chối 100% (AT-06) | Bắt buộc trước VS-5; chạy lại ở mỗi lần gộp mã |
| Đầu-cuối | Playwright | Kịch bản AT-01 đến AT-06 trên Chromium, Firefox, WebKit | VS-5 |
| Thủ công | Người kiểm thử | Safari và Edge thật; 3 độ rộng màn hình 360, 768 và 1366 px; kiểm tra chữ tiếng Việt bằng mắt | VS-5 |
| Đo hiệu năng | Ghi mốc thời gian ở người gửi và người nhận | NFR-05 (≥ 20 tin), NFR-06 (≥ 10 lần) | VS-5, trên môi trường nghiệm thu |
| Tương thích CSDL | Chạy bộ tích hợp API, realtime và bảo mật trên PostgreSQL (công cụ ở LLD mục 3.12.1) | **Bắt buộc** từ bản 0.3, vì Vercel dùng PostgreSQL (ADR-01) | Mỗi lần gộp mã có sửa `storage` |
| Nhiều instance | Hai máy chủ Socket.IO dùng chung Redis adapter; người gửi và người nhận kết nối vào hai máy chủ khác nhau | Tin, số chưa đọc, đăng xuất và xóa khỏi nhóm vẫn tới đúng người (ADR-03) | Khi làm phần Redis adapter |
| Nhóm ẩn danh (AD) | Vitest + Supertest + socket.io-client, đồng hồ giả `ctx.clock` | Toàn bộ T-AD-xx của `11-test-cases.md`; quét danh tính trong phản hồi; người ngoài 404; chạy cả trên PostgreSQL | GĐ2 đến GĐ5 của AD |
| Kiểm chứng trên Vercel | Người kiểm thử | Bắt tay `wss://` trên bản production; tự nối lại sau khi function chạm thời hạn; AT-01 đến AT-06 | Trước buổi demo |

Lưu ý: WebKit trong Playwright là động cơ trình duyệt của Safari nhưng **không phải** Safari. Kết quả trên Safari phải đến từ lần chạy thử bằng tay.

Mọi kết quả kiểm thử được ghi vào `12-test-reports.md` khi đã chạy thật.

### 3.13 Architecture Decision Records (ADR)

#### ADR-01 – Cơ sở dữ liệu: SQLite cho local và kiểm thử, PostgreSQL cho môi trường Vercel

| Mục | Nội dung |
|---|---|
| Trạng thái | **Đã quyết định** (bản 0.3, [QĐ-VERCEL]). Thay cho bản 0.2 ("SQLite mặc định, PostgreSQL thay thế"). Trả lời ERD OQ-31 và HLD OQ-38. |
| Bối cảnh | Đề bài gợi ý PostgreSQL nhưng cho tự chọn, miễn là giải thích được [PDF mục 7]. Mọi tin phải lưu bền [PDF mục 4]. Nhóm chốt demo và nghiệm thu trên Vercel. Vercel Function không có ổ đĩa lưu bền, mỗi instance có thư mục tạm riêng, và Vercel nói rõ SQLite không dùng được trên nền tảng này (REF-06). Đây đúng là điều kiện chuyển "demo trên nền tảng không có ổ đĩa lưu bền" đã ghi ở bản 0.2. |
| Quyết định | (1) **Local và kiểm thử tự động:** giữ SQLite dạng tệp (better-sqlite3), như bản 0.2.<br>(2) **Vercel:** PostgreSQL có quản lý (Neon qua Vercel Marketplace, vùng Singapore), driver `pg`.<br>(3) Chọn CSDL theo `DATABASE_URL`; module `storage` có hai bộ migration (`migrations/sqlite/`, `migrations/postgres/`) và xử lý các khác biệt cú pháp. Mã nghiệp vụ không đổi (G-01).<br>(4) Không chuyển dữ liệu từ SQLite sang PostgreSQL: môi trường Vercel bắt đầu với CSDL trống. |
| Lý do | Giữ SQLite cho local để giảng viên và thành viên chạy được bằng một lệnh, không cần cài máy chủ CSDL. PostgreSQL là phương án thay thế đã có sẵn trong ADR-01 và ERD đã ghi kiểu dữ liệu theo PostgreSQL, nên không phải thiết kế lại mô hình dữ liệu. |
| Các phương án đã cân nhắc | (a) SQLite trong thư mục tạm của Vercel: mất dữ liệu khi đổi instance, mỗi instance một CSDL riêng; vi phạm NFR-07. **Loại.**<br>(b) SQLite từ xa (libSQL/Turso): ít sửa mã nhưng thêm một công nghệ chưa có trong tài liệu. **Không chọn.**<br>(c) Chỉ dùng PostgreSQL ở mọi nơi: người chạy local phải cài PostgreSQL. **Không chọn.** |
| Hệ quả | (+) Đáp ứng NFR-07 trên Vercel.<br>(+) Local vẫn chạy bằng một lệnh.<br>(−) Phải giữ **hai** bộ migration đồng bộ; mọi thay đổi cấu trúc phải sửa cả hai và cập nhật `06-erd.md` (G-08).<br>(−) Bộ kiểm thử tích hợp phải chạy trên cả hai CSDL (mục 3.12).<br>(−) Phải sửa các câu lệnh viết tay riêng của SQLite (LLD mục 3.10.2).<br>(−) Phụ thuộc hạn mức miễn phí của nhà cung cấp PostgreSQL. |
| Kế hoạch thực hiện | 1. Viết `migrations/postgres/001_init.sql` theo LLD mục 3.10.1.<br>2. Bật driver `pg` trong `storage`; chọn dialect theo `DATABASE_URL`.<br>3. Sửa các điểm khác biệt theo LLD mục 3.10.2.<br>4. Chạy toàn bộ kiểm thử tích hợp trên cả SQLite và PostgreSQL.<br>5. Index trigram (IX-U2): **không** bật trong MVP. |

#### ADR-02 – Xác thực: phiên do máy chủ quản lý, lưu trong cookie HttpOnly

| Mục | Nội dung |
|---|---|
| Trạng thái | Đề xuất. Trả lời ERD OQ-32. |
| Bối cảnh | Đề bài cho dùng "JWT hoặc session", phiên phải có thời hạn, và đăng xuất phải hủy được phiên [PDF TK-03]. JWT thuần (không lưu gì ở máy chủ) **không** hủy được trước hạn. |
| Quyết định | Máy chủ cấp chuỗi phiên ngẫu nhiên; bảng `sessions` chỉ lưu giá trị băm của chuỗi; trình duyệt giữ chuỗi trong cookie `HttpOnly` + `SameSite=Strict` (+ `Secure` khi có TLS). Mỗi yêu cầu và mỗi lần bắt tay realtime đều tra bảng `sessions`. Đăng xuất ghi `revoked_at` và ngắt kết nối realtime của phiên đó. |
| Các phương án đã cân nhắc | (a) JWT kèm danh sách thu hồi: vẫn phải tra CSDL ở mỗi yêu cầu, nên không có lợi gì hơn mà lại phức tạp hơn.<br>(b) Lưu chuỗi phiên trong `localStorage`: mã độc chèn vào trang (XSS) có thể đọc được chuỗi, kém an toàn hơn cookie `HttpOnly`. |
| Hệ quả | (+) Đăng xuất có hiệu lực ngay; lộ dữ liệu CSDL cũng không lộ phiên dùng được.<br>(+) Cookie tự đi kèm khi bắt tay Socket.IO cùng địa chỉ.<br>(−) Mỗi yêu cầu tốn một lần tra cứu theo index duy nhất (IX-S1).<br>(−) Phải chống giả mạo yêu cầu từ trang web khác: dùng `SameSite=Strict`, cùng địa chỉ (P-01), và kiểm tra origin khi bắt tay realtime. |

#### ADR-03 – Realtime: Socket.IO chỉ dùng WebSocket, phát tin theo phòng của từng người, Redis adapter khi chạy trên Vercel

| Mục | Nội dung |
|---|---|
| Trạng thái | **Đã quyết định** (bản 0.3, [QĐ-VERCEL]). Bản 0.3 thay quyết định (6) và thêm (7), (8); (1) đến (5) giữ nguyên. |
| Bối cảnh | Đề bài yêu cầu "realtime qua WebSocket" [PDF CH-02] và gợi ý Socket.IO [PDF mục 7]. Mặc định Socket.IO có thể chuyển sang cách dự phòng không phải WebSocket (HTTP long-polling). Người bị xóa khỏi nhóm phải lập tức không nhận được tin [SRS OQ-12].<br>Trên Vercel (REF-06): Vercel Function nhận được kết nối WebSocket; mỗi kết nối gắn cố định với **một** instance; các kết nối mới có thể rơi vào instance khác; biến trong bộ nhớ chỉ tới được các kết nối trên cùng instance; mọi kết nối bị đóng khi function chạm thời hạn tối đa (gói Hobby: 300 giây). |
| Quyết định | (1) Cấu hình cả máy chủ và trình duyệt **chỉ dùng WebSocket**.<br>(2) Xác thực phiên lúc bắt tay; chỉ nhận kết nối từ origin được phép.<br>(3) Mỗi kết nối vào phòng `user:<id>` và `session:<id>`. **Không** dùng phòng theo hội thoại.<br>(4) Khi phát tin, lấy danh sách thành viên hiện tại từ CSDL rồi gửi tới `user:<id>` của từng người.<br>(5) Sau khi kết nối lại, trình duyệt tải bù tin và số chưa đọc qua REST.<br>(6) **Local:** một tiến trình, dùng bộ điều phối trong bộ nhớ mặc định của Socket.IO, không cần Redis. **Vercel:** bật **Socket.IO Redis adapter** khi có biến `REDIS_URL`, để lệnh phát tới phòng và lệnh ngắt kết nối (`session:ended`, đăng xuất) tới được kết nối nằm ở mọi instance.<br>(7) Trên Vercel, đường dẫn Socket.IO đặt dưới tiền tố `/api` (`/api/socket.io`) để đi chung một function với REST.<br>(8) Kết nối bị đóng khi function chạm thời hạn được coi là **mất kết nối bình thường**: trình duyệt tự nối lại theo (5); không thêm cơ chế riêng. |
| Lý do | Phòng theo hội thoại phải được thêm hoặc bớt người mỗi khi danh sách thành viên đổi, nên dễ sót người vừa bị xóa. Lấy danh sách từ CSDL ngay lúc phát thì luôn đúng (FRS AP-07). Redis adapter là cách Vercel khuyến nghị để chia sẻ phòng và pub/sub giữa các instance (REF-06), và không đổi mã nghiệp vụ: `notifications` vẫn gọi `emitToUser`. |
| Các phương án đã cân nhắc | (a) Bỏ realtime trên Vercel (như nhánh thử nghiệm `deploy/vercel`): trượt AT-02. **Loại.**<br>(b) Dịch vụ realtime bên ngoài (ví dụ Ably, Pusher): phải viết lại kênh realtime và cách xác thực. **Không chọn.**<br>(c) Hy vọng Vercel chỉ chạy một instance: không bảo đảm; sau mỗi lần deploy, kết nối cũ còn ở bản cũ. **Loại.** |
| Hệ quả | (+) Đáp ứng đúng chữ "WebSocket"; quyền nhận tin luôn khớp với CSDL.<br>(+) Chạy đúng khi Vercel có nhiều instance.<br>(−) Mỗi lần phát tốn thêm một truy vấn danh sách thành viên (theo khóa chính).<br>(−) Mạng chặn WebSocket thì không kết nối được, vì không còn cách dự phòng. Chấp nhận trong MVP.<br>(−) Trên Vercel gói Hobby, kết nối bị ngắt và tự nối lại khoảng 5 phút một lần. Tin gửi đúng lúc đang nối lại hiện "Gửi lỗi" và người dùng bấm "Gửi lại" (FRS-17); tin đến trong lúc đó được tải bù. Chấp nhận theo [QĐ-VERCEL] (OQ-75).<br>(−) Thêm một dịch vụ ngoài (Redis); Redis không giữ dữ liệu nghiệp vụ nào, mất Redis thì chỉ mất phát realtime giữa các instance. |

#### ADR-04 – Cùng một địa chỉ cho giao diện, API và realtime

| Mục | Nội dung |
|---|---|
| Trạng thái | **Đã quyết định** (bản 0.3 sửa phần "một tiến trình" cho Vercel). |
| Quyết định | Giao diện, API và realtime luôn dùng **cùng một tên miền**. Ở local và D1, máy chủ Node phục vụ luôn các tệp giao diện đã đóng gói. Trên Vercel (D4), Vercel phục vụ tệp giao diện tĩnh; các đường dẫn `/api/*` (gồm `/api/socket.io`) được chuyển vào **một** Vercel Function; các đường dẫn còn lại trả `index.html` (SPA). Không tách giao diện sang tên miền khác. |
| Lý do | Cookie `SameSite=Strict` và bắt tay Socket.IO hoạt động mà không cần cấu hình CORS; chỉ cần một chứng chỉ TLS cho một địa chỉ. |
| Hệ quả | (+) Ít bước triển khai.<br>(+) Trên Vercel, giao diện được phân phối qua CDN của nền tảng mà vẫn cùng địa chỉ.<br>(−) Bản preview của Vercel có địa chỉ khác bản production, nên không khớp `ALLOWED_ORIGIN`; realtime chỉ kiểm thử trên bản production. |

#### ADR-05 – Nền tảng demo và nghiệm thu: Vercel

| Mục | Nội dung |
|---|---|
| Trạng thái | **Đã quyết định** [QĐ-VERCEL]. Trả lời OQ-36. |
| Bối cảnh | Đề bài yêu cầu bản demo "deploy online hoặc video 3–5 phút" [PDF mục 8]. Bài tập yêu cầu triển khai trên Vercel; nhóm dùng một tài khoản Vercel riêng, gói Hobby. Vercel hỗ trợ Express không cần cấu hình riêng và nhận được kết nối WebSocket trong Vercel Function, kèm các giới hạn ở ADR-03 (REF-06). |
| Quyết định | (1) Môi trường demo và nghiệm thu là bản **production** trên Vercel.<br>(2) Function đặt ở vùng `sin1` (Singapore); PostgreSQL và Redis chọn cùng vùng.<br>(3) PostgreSQL (Neon) và Redis (Upstash) gắn vào dự án qua Vercel Marketplace; chuỗi kết nối lưu trong biến môi trường của Vercel, **không** đưa vào Git (G-07).<br>(4) Migration PostgreSQL chạy bằng lệnh riêng trước khi bản mới nhận người dùng, không chạy mỗi lần function khởi động (LLD mục 3.11.2).<br>(5) Biến `DATABASE_URL`, `REDIS_URL` chỉ khai báo cho môi trường Production của Vercel, để bản preview không ghi vào CSDL demo.<br>(6) D1 (Codespaces) và D3 (video) giữ làm dự phòng. |
| Các phương án đã cân nhắc | D1 Codespaces: phải có người mở Codespace khi demo, địa chỉ đổi mỗi lần tạo mới. D2 PaaS có máy chủ chạy liên tục: không bị ngắt kết nối định kỳ, nhưng không đúng yêu cầu triển khai trên Vercel. |
| Hệ quả | (+) Có địa chỉ HTTPS cố định; tự deploy khi gộp mã vào `main`.<br>(−) Kết nối WebSocket bị ngắt theo thời hạn function (ADR-03).<br>(−) Gói Hobby chỉ tự deploy commit của chủ tài khoản. Repo thuộc tài khoản cá nhân dùng chung của nhóm, nên không vướng giới hạn repo private của tổ chức (OQ-74); commit gộp vào `main` phải do tài khoản nhóm tạo, hoặc tài khoản nhóm tự kích hoạt deploy (`13-deployment.md` OQ-78).<br>(−) Phụ thuộc hạn mức miễn phí của Vercel, Neon và Upstash.<br>(−) Tính năng WebSocket của Vercel còn mới; phải đọc lại REF-06 trước khi triển khai và kiểm chứng trên bản production (mục 3.12). |

#### ADR-06 – Tin nhóm ẩn danh tự xóa theo hai lớp, không chạy bộ hẹn giờ trên Vercel [QĐ-AD]

| Mục | Nội dung |
|---|---|
| Trạng thái | **Đã quyết định** (bản 0.5, [QĐ-AD]). |
| Bối cảnh | Tin nhóm ẩn danh phải tự xóa sau 15 phút (R-AD-17), không bao giờ được trả về khi đã hết hạn (R-AD-18) và phải bị xóa vật lý (R-AD-19). Trên Vercel không có tiến trình chạy liên tục: function chỉ sống trong lúc có yêu cầu hoặc kết nối, và có thể chạy nhiều instance (ADR-03, ADR-05). Gói Hobby giới hạn tác vụ định kỳ (Vercel Cron) ở mức một lần mỗi ngày, quá thưa so với 15 phút. Kiểm thử tự động phải chạy được mà không chờ thời gian thật (đồng hồ giả `ctx.clock`). |
| Quyết định | (1) **Lớp đọc:** mọi truy vấn đọc `anon_messages` đều có điều kiện `expires_at > now`; `now` lấy từ `ctx.clock`. Đây là lớp bảo đảm R-AD-18 ở mọi môi trường.<br>(2) **Lớp (a) – theo thao tác:** mỗi lần gọi API hoặc sự kiện socket của một nhóm, trước khi xử lý thì xóa tin hết hạn của nhóm đó (một câu `DELETE` theo `group_id`, `expires_at`).<br>(3) **Lớp (b) – bộ hẹn giờ:** chỉ khi máy chủ chạy tiến trình thường (`npm start`, `npm run dev`), một bộ hẹn giờ 30 giây xóa toàn bộ tin hết hạn (index `expires_at`) và phát `anon:messages_expired` tới thành viên của các nhóm có tin bị xóa. Bộ hẹn giờ được khởi động **chỉ** trong `server/src/index.ts`; `server.ts` (dùng chung cho Vercel) và bộ dựng máy chủ kiểm thử không khởi động nó, nên **không** cần sửa `server/src/vercel.ts`, `api/index.js` hay `vercel.json`.<br>(4) **Lớp hiển thị:** giao diện tự gỡ tin theo `expiresAt` mà máy chủ trả về (R-AD-20).<br>(5) Thời hạn mặc định 900 giây; biến `ANON_MESSAGE_TTL_SECONDS` chỉ có hiệu lực khi `NODE_ENV` khác `production` (dùng để demo). |
| Lý do | Lớp đọc bảo đảm tính đúng bất kể việc xóa vật lý có chạy hay không. Lớp (a) không cần hạ tầng mới và chạy được trên Vercel. Lớp (b) giữ CSDL gọn khi chạy local và cho trải nghiệm "tin tự biến mất" ngay cả khi không ai thao tác. |
| Các phương án đã cân nhắc | (a) Chỉ dùng bộ hẹn giờ: không chạy được trên Vercel. **Loại.**<br>(b) Vercel Cron: gói Hobby chỉ một lần mỗi ngày. **Loại.**<br>(c) Hàng đợi hoặc khóa có thời hạn của Redis (TTL): phải thêm logic Redis cho dữ liệu nghiệp vụ, trong khi Redis chỉ được dùng cho Socket.IO adapter (ADR-03). **Không chọn.**<br>(d) Chỉ lọc khi đọc, không xóa vật lý: trái R-AD-19. **Loại.** |
| Hệ quả | (+) Đúng R-AD-18 ở mọi môi trường; kiểm thử được bằng đồng hồ giả.<br>(+) Không thêm thư viện hay dịch vụ mới.<br>(−) Trên Vercel, tin hết hạn của một nhóm không ai thao tác nằm lại trong CSDL tới lần thao tác kế tiếp (FRS RR-AD-06), dù không bao giờ được trả về.<br>(−) Tin đã xóa vẫn có thể còn trong bản sao lưu của Neon (BRD R-12). |

#### ADR-07 – Sự kiện nhóm ẩn danh phát theo phòng `user:<id>`, payload không chứa danh tính [QĐ-AD]

| Mục | Nội dung |
|---|---|
| Trạng thái | **Đã quyết định** (bản 0.5, [QĐ-AD]). Mở rộng ADR-03, không thay ADR-03. |
| Bối cảnh | Sự kiện AD (tin mới, tin bị xóa, thành viên thay đổi, bị xóa, nhận quyền, giải tán, lời mời mới) phải tới đúng thành viên hiện tại, và người bị xóa phải ngừng nhận ngay (R-AD-26). Payload không được chứa mã người dùng hay tên của người khác (R-AD-14); cờ `mine` khác nhau theo từng người nhận. |
| Quyết định | (1) **Không** tạo phòng Socket.IO theo nhóm ẩn danh. Mỗi lần phát, lấy danh sách thành viên hiện tại từ `anon_members` rồi gọi `ctx.realtime.emitToUser(userId, …)` cho từng người (giống ADR-03 (3), (4)).<br>(2) Với `anon:message_new`, máy chủ tạo payload **riêng cho từng người nhận** để đặt `mine` đúng; không gửi `senderId`.<br>(3) Sự kiện chỉ cho một người: `anon:removed` (người bị xóa), `anon:owner_granted` (người nhận quyền), `anon:invite_new` (người được mời, hoặc trưởng nhóm khi có yêu cầu chờ duyệt).<br>(4) Khi xóa thành viên hoặc giải tán, lấy danh sách người nhận **trước** khi xóa dữ liệu.<br>(5) Trên Vercel, các lệnh phát đi qua Redis adapter như mọi sự kiện khác; module `anon` không gọi Redis trực tiếp.<br>(6) Sự kiện client → server duy nhất là `anon:send` (có ack, theo mẫu `message:send`). |
| Lý do | Giữ một cách phát duy nhất cho toàn hệ thống; quyền nhận luôn khớp CSDL tại thời điểm phát; không có phòng nào để "quên" rút người bị xóa ra. |
| Hệ quả | (+) Không thêm cơ chế realtime mới; Redis adapter dùng lại nguyên trạng.<br>(−) Mỗi lần phát tốn một truy vấn danh sách thành viên và N lần `emitToUser` (N ≤ 50). Chấp nhận được ở quy mô nhóm ẩn danh. |

### 3.14 Điểm gắn phần mở rộng – NOT MVP

| Mã đề bài | Sẽ gắn vào đâu nếu làm | Thành phần mới |
|---|---|---|
| CH-04, NH-05 | `notifications` (dùng `message_read_cursors`) | Sự kiện trạng thái tin |
| CH-05 | `realtime` + Redis cho trạng thái online | Redis [PDF mục 7: "tùy chọn"] |
| TB-03 | `client/realtime` | Thông báo của trình duyệt (Notification API) |
| QT-01, QT-02 | Module mới `admin` | Vai trò quản trị |
| TN-01 đến TN-07 | `chat` + module mới `files` | Lưu trữ đối tượng (MinIO/S3), đường dẫn có ký hạn [PDF mục 6.2] |
| TK-07 đến TK-11 | `auth` | Dịch vụ gửi email |
| TN-10 đến TN-14 | `chat` | Bảng lưu bản gốc phục vụ kiểm toán. (TN-12 trong nhóm ẩn danh đã làm ở module `anon`, không gắn vào `chat`.) |

## 4. Bảng truy vết yêu cầu

| Mã | Module chính | Kênh | Quyết định / quy tắc liên quan | Kiểm thử chính |
|---|---|---|---|---|
| TK-01, TK-02 | `auth`, `users` | REST | Stack: argon2 | Tích hợp API; kiểm tra dữ liệu đã lưu |
| TK-03 | `auth` | REST + realtime | ADR-02; mục 3.5 | Dùng lại phiên cũ; hết hạn |
| TK-04 | `auth` | REST | G-03 | Tích hợp API |
| TK-05, TK-06 | `users` | REST | Mục 3.7.3 (`display_name_search`) | Tích hợp API; dữ liệu tiếng Việt |
| CH-01 | `chat` | REST | ERD 3.5.1 | Mở hai lần, mở cùng lúc |
| CH-02 | `chat`, `notifications` | Realtime | ADR-03; mục 3.8.2 | Tích hợp realtime; đo NFR-05 |
| CH-03 | `chat`, `storage` | REST | IX-M1; P-04 | 120 tin, khởi động lại |
| CH-06 | `chat`, `notifications` | REST + realtime | – | Thứ tự, cập nhật realtime |
| NH-01 đến NH-04 | `groups` | REST + realtime | Mục 3.8.3; giao dịch có tin hệ thống | Kịch bản AT-03 |
| TB-01 | `notifications` | REST + realtime | Đếm theo mốc (ERD 3.6) | Kịch bản AT-04 |
| NFR-01 đến NFR-13 | – | – | Mục 3.11 | Mục 3.12 |
| Mã ở PDF mục 6 | – | – | Mục 3.14, NOT MVP | – |
| AD-01 đến AD-06 (Could) | `anon` | REST (`/api/anon-groups`, `/api/anon-invites`) + realtime (`anon:*`) | ADR-06, ADR-07; G-02, G-05, G-06 | T-AD-xx (`11-test-cases.md`; LLD mục 3.14.10) |

Kết quả: cả 15 mã MVP đều có module chịu trách nhiệm, kênh giao tiếp và cách kiểm thử. Phần mở rộng AD có module riêng `anon`, hai ADR riêng và bộ test riêng.

## 5. ASSUMPTIONS / OPEN QUESTIONS

### 5.1 Câu hỏi mới cần quyết định

| Mã | Câu hỏi | Ảnh hưởng | Giả định tạm đang áp dụng |
|---|---|---|---|
| OQ-36 | Nghiệm thu và demo trên môi trường nào? | NFR-01, NFR-07, mục 3.10 | **Đã chốt (14/11/2026)** [QĐ-VERCEL]: Vercel (D4) là môi trường demo và nghiệm thu; D1 và D3 dự phòng (ADR-05) |
| OQ-37 | Có chấp nhận nghiệm thu NFR-01 qua địa chỉ HTTPS do nền tảng cấp không, hay phải có tên miền riêng? | US-24 | Chấp nhận địa chỉ `https://<dự-án>.vercel.app`, sau khi đã kiểm chứng WebSocket qua `wss://` trên bản production |
| OQ-38 | CSDL và cách lưu phiên | Phần `storage` | **Đã chốt (14/11/2026)**: SQLite cho local và kiểm thử; PostgreSQL cho Vercel (ADR-01 bản 0.3); phiên lưu trong cookie (ADR-02) |
| OQ-39 | Nhóm quen dùng thư viện truy cập CSDL nào? Kysely là đề xuất; Knex hoặc Prisma cũng dùng được với cả hai CSDL. | Mã nguồn `storage` | Kysely + better-sqlite3 (local) + pg (Vercel) |
| OQ-40 | Có chấp nhận không có cách dự phòng khi mạng chặn WebSocket? | ADR-03 | Có, trong MVP. Phần "một tiến trình máy chủ" của câu hỏi này **không còn áp dụng** trên Vercel: Vercel có thể chạy nhiều instance, nên dùng Redis adapter (ADR-03 bản 0.3). |
| OQ-74 | Chủ repo là tài khoản cá nhân hay tổ chức? Tài khoản Vercel là gói gì? | ADR-05 | **Đã chốt (14/11/2026):** repo thuộc tài khoản GitHub **cá nhân** `qnettraining1-design` (kiểm tra qua GitHub API: `owner.type = User`), là tài khoản dùng chung của nhóm; Vercel là team `qnettraining1-5653`, gói **Hobby**, dự án `chat-mvp-nhom-1` đã nối với repo. Gói Hobby deploy được repo private của tài khoản cá nhân. Commit gộp vào `main` phải do tài khoản nhóm tạo thì mới tự deploy (cách làm ở `13-deployment.md` OQ-78). |
| OQ-75 | Có chấp nhận kết nối realtime bị ngắt và tự nối lại khoảng 5 phút một lần (gói Hobby) trong buổi nghiệm thu không? | ADR-03, NFR-05, NFR-13 | **Đã chấp nhận** [QĐ-VERCEL]. Gói Pro cho phép thời hạn dài hơn nếu cần. |
| OQ-76 | Cách đóng gói máy chủ cho Vercel? | LLD mục 3.11.2 | **Đã chốt (14/11/2026):** tự gộp bằng esbuild (cách 2). Cách 1 (để Vercel tự dịch TypeScript) đã thử bằng `vercel build` và lỗi `ERR_MODULE_NOT_FOUND` khi nạp. |

### 5.2 Câu hỏi kế thừa, vẫn đang mở

| Mã | Nội dung tóm tắt | Ảnh hưởng tới HLD | Giả định đang áp dụng |
|---|---|---|---|
| OQ-04 | Ai nghiệm thu, demo bằng hình thức nào | Gộp vào OQ-36 | Giảng viên |
| OQ-06 | Thời hạn phiên | `SESSION_TTL_HOURS` | 8 giờ |
| OQ-10 | HTTPS/WSS khi chạy local | Mục 3.4.3: local **không** mã hóa và không dùng để nghiệm thu NFR-01 | Bắt buộc ở môi trường nghiệm thu |
| OQ-12 | Quyền xem sau khi rời hoặc bị xóa khỏi nhóm | ADR-03 (phòng theo người) | Mất quyền xem cả tin cũ |
| OQ-81 đến OQ-91 (SRS) | Câu hỏi của AD | Module `anon`; ADR-06, ADR-07 | Đã chốt 15/11/2026 |
| OQ-22 | Nhiều phiên cùng lúc | Phòng `session:id` | Cho phép |
| OQ-23 | Nhật ký các lần bị từ chối | Mục 3.7.2 | Có, không chứa nội dung tin |
| OQ-27, OQ-28 | Quy trình Git; kiểm thử tự động | Mục 3.12 | Pull request + review; tự động hóa phần bảo mật |
| OQ-31, OQ-32 (ERD) | Chọn CSDL; JWT hay session | **Được trả lời** bởi ADR-01 (bản 0.3), ADR-02; đã chốt ở OQ-38 | SQLite cho local, PostgreSQL cho Vercel; phiên lưu trong cookie |
| OQ-33 đến OQ-35 (ERD), OQ-68 (SRS) | Cách đếm chưa đọc, người mới vào nhóm, xóa hẳn thành viên, thời hạn lưu dữ liệu | Mục 3.8.3 (mốc ban đầu của người mới) | Như ERD E-13 và SRS TB-01 R7 |
| Các câu khác | Không ảnh hưởng kiến trúc | – | Như các tài liệu trước |

### 5.3 Lựa chọn thiết kế / giả định mới [TK] của tài liệu này

| Mã | Giả định | Vị trí |
|---|---|---|
| H-01 | Máy chủ viết bằng TypeScript; dùng zod, Kysely, better-sqlite3, pg, argon2; Socket.IO Redis adapter trên Vercel. Bộ công cụ kiểm thử: Vitest, Supertest, Playwright. | Mục 3.3 |
| H-02 | Gửi tin qua kênh realtime; các thao tác còn lại qua REST | Mục 3.4.1 |
| H-03 | Bảng mã hóa theo từng môi trường; cờ `Secure` bật theo cấu hình | Mục 3.4.3 |
| H-04 | Chi tiết cơ chế phiên: phòng `session:id`, hẹn giờ ngắt, kiểm tra lại phiên khi gửi tin | Mục 3.5 |
| H-05 | 6 module, chiều phụ thuộc, hàm `assertMember()` dùng chung | Mục 3.6 |
| H-06 | Cấu hình SQLite (khóa ngoại, WAL, thời gian chờ); cấm `:memory:` ngoài kiểm thử | Mục 3.7.1 |
| H-07 | Cấu trúc thư mục mức cao và quy tắc G-01 đến G-08 | Mục 3.9 |
| H-08 | Bốn phương án demo; chọn D4 (Vercel), dự phòng D1 và D3 | Mục 3.10.2 |
| H-09 | Tên và giá trị mặc định của các biến cấu hình | Mục 3.10.3 |
| H-10 | ADR-01 đến ADR-05 | Mục 3.13 |
| H-11 | Khóa dòng khi ghi trên PostgreSQL (`FOR UPDATE` cho thay đổi nhóm, `FOR SHARE` cho ghi tin) | Mục 3.7.4 |
| H-12 | Đường dẫn Socket.IO `/api/socket.io`; Redis adapter chỉ bật khi có `REDIS_URL` | ADR-03 |
| H-13 | Biến `DATABASE_URL`, `REDIS_URL` chỉ khai báo cho môi trường Production của Vercel; migration chạy bằng lệnh riêng | ADR-05 |
| H-14 | (AD) Module `anon` độc lập với `chat`, `groups`, `notifications`; ngoại lệ gửi tin qua REST cho nhóm ẩn danh | Mục 3.4.1, 3.6.1 |
| H-15 | (AD) ADR-06, ADR-07; bộ hẹn giờ 30 giây chỉ khởi động trong `index.ts` | Mục 3.13 |

> Tài liệu này **không** chứa kết quả kiểm thử ứng dụng hay số đo hiệu năng nào. Lần chạy thử ở mục 3.7.3 chỉ xác nhận mô hình dữ liệu chạy được trên SQLite. Bản 0.3 **chưa** chạy thử trên Vercel; mọi điểm về Vercel dựa trên tài liệu của Vercel (REF-06). Migration PostgreSQL mới được chạy thử trên PGlite (LLD mục 3.10.1), chưa chạy trên Neon.

## 6. Lịch sử thay đổi

| Phiên bản | Ngày | Nội dung thay đổi | Người thực hiện |
|---|---|---|---|
| 0.0 | 2026-11-13 | Tạo khung tài liệu trống | Nhóm 1 |
| 0.1 | 2026-11-14 | Soạn bản nháp đầu: sơ đồ C4 Context và Container, stack mặc định, kênh HTTPS/WSS theo từng môi trường, 6 module, kiểm soát thành viên, 3 luồng chính, triển khai, NFR, chiến lược kiểm thử, ADR-01 đến ADR-04 | Nhóm 1 – vai trò Architect |
| 0.2 | 2026-11-14 | Rà soát theo skill `sdlc-system-design`, đối chiếu với SRS/FRS v0.2, ERD v0.2, Data flow v0.2 và LLD: cập nhật nguồn tham chiếu (thêm REF-05); thêm mục 3.3.1 so sánh 2–3 phương án cho từng lớp theo 5 tiêu chí; mục 3.7.3 ghi ERD v0.2 đã có bảng ánh xạ kiểu; mục 3.8.2 sửa "cập nhật số chưa đọc nếu người nhận không đang xem" cho khớp LLD L-08 và đổi tên trường thành `clientMessageId`; mục 3.8.3 thêm mốc đã đọc ban đầu của người mới vào nhóm (SRS TB-01 R7) và thông báo riêng cho người bị xóa hoặc rời nhóm (FRS-13); cập nhật OQ-38 và dòng OQ-33/OQ-68. Không đổi stack, ADR hay mã nào. | Nhóm 1 – vai trò Architect |
| 0.3 | 2026-11-14 | Chốt môi trường demo và nghiệm thu là Vercel theo quyết định của nhóm [QĐ-VERCEL]: thêm REF-06 (tài liệu Vercel); sửa P-01, P-04; sơ đồ Container thêm Redis; mục 3.3 và 3.3.1: PostgreSQL cho Vercel, driver `pg`, Redis chỉ làm Socket.IO adapter, nơi triển khai Vercel; mục 3.4.3 thêm dòng Vercel; mục 3.5 đăng xuất ngắt kết nối ở mọi instance; mục 3.7.1 chọn CSDL theo `DATABASE_URL`, thêm mục 3.7.4 (PostgreSQL); mục 3.9 thêm `api/`, `vercel.json`, `migrations/postgres/`; mục 3.10.2 thêm D4 và chốt D4; mục 3.10.3 thêm `REDIS_URL`; cập nhật NFR-01, NFR-05, NFR-07, NFR-13 và chiến lược kiểm thử; **viết lại ADR-01, ADR-03, ADR-04, thêm ADR-05**; chốt OQ-36, OQ-38, OQ-74; thêm OQ-74 đến OQ-76; thêm H-11 đến H-13. Không đổi API, sự kiện, mã lỗi hay mô hình dữ liệu logic. | Nhóm 1 – vai trò Architect (soạn bằng Claude) |
| 0.4 | 2026-11-14 | Chốt OQ-76 sau khi lập trình: gộp máy chủ bằng esbuild cho Vercel Function (LLD 3.11.2 bản 0.4). Không đổi ADR. | Nhóm 1 – vai trò Architect (soạn bằng Claude) |
| 0.5 | 2026-11-15 | Thêm thiết kế mức cao cho phần mở rộng **AD – Nhóm chat ẩn danh** (Could) theo [QĐ-AD]: ký hiệu [QĐ-AD]; mục 3.4.1 ngoại lệ gửi tin ẩn danh qua REST; mục 3.6 thêm module `anon` (độc lập với `chat`, `groups`, `notifications`) và màn hình SCR-10 đến SCR-17; mục 3.9 thư mục `anon/`, G-02, G-05, G-06 bổ sung cho AD; mục 3.11 NFR-07 ghi ngoại lệ, thêm NFR-14 đến 16; mục 3.12 dòng kiểm thử AD; **ADR-06** (tự xóa hai lớp, không chạy bộ hẹn giờ trên Vercel) và **ADR-07** (phát sự kiện AD qua `user:<id>`, payload không chứa danh tính); truy vết mục 4; H-14, H-15. Không đổi ADR-01 đến ADR-05. | Nhóm 1 – vai trò Architect |
