# 09 - Detailed Design (LLD)

| Mục | Nội dung |
|---|---|
| Dự án | Ứng dụng chat nội bộ (MVP) – Nhóm 1 |
| Tệp | `docs/09-detailed-design.md` |
| Phiên bản | 0.6 |
| Ngày | 2026-11-16 |
| Người soạn | Nhóm 1 – vai trò Architect/QA (họ tên thành viên: chưa cung cấp) |
| Người duyệt | Chưa xác định (BRD OQ-04) |
| Trạng thái | Draft – bản 0.3 bổ sung thiết kế chạy trên Vercel theo HLD bản 0.3 (PostgreSQL, Redis adapter, điểm vào Vercel); chờ xác nhận các câu hỏi ở mục 5.1 |

> **Ký hiệu nguồn dùng trong tài liệu**
> - **[PDF]**: nội dung do đề bài của giảng viên quy định. Đây là nguồn duy nhất cho yêu cầu nghiệp vụ.
> - **[SRS] / [FRS] / [UC] / [US] / [ERD] / [HLD]**: kế thừa từ các tài liệu 02–06 và 08, gồm cả các giả định đã ghi trong đó.
> - **[TK]**: lựa chọn kỹ thuật mới của tài liệu này, chưa được xác nhận. Danh sách đầy đủ ở mục 5.3.
> - **[QĐ-AD]**: quyết định ngày 15/11/2026 đưa phần mở rộng AD – Nhóm chat ẩn danh vào phạm vi (BRD v0.4; SRS v0.3 mục 3.9; FRS v0.4; ERD v0.3 mục 3.11; DFD v0.3 mục 3.9; HLD v0.5 ADR-06, ADR-07). Thiết kế chi tiết ở mục 3.14.
> - **[QĐ-VERCEL]**: quyết định của nhóm ngày 14/11/2026, ghi ở HLD bản 0.3: demo và nghiệm thu trên Vercel; PostgreSQL (Neon) và Redis (Upstash) qua Vercel Marketplace; vùng `sin1`.

## 1. Mục đích

Tài liệu đặc tả chi tiết để lập trình viên, hoặc một tác tử AI viết mã, có thể triển khai từng module **kèm kiểm thử** mà không phải tự đoán. Nội dung gồm:

- cấu trúc tệp;
- quy tắc kiểm tra dữ liệu;
- danh sách API REST;
- hợp đồng sự kiện Socket.IO;
- quy tắc phân quyền;
- logic xử lý dạng mã giả;
- migration CSDL;
- biến môi trường;
- ma trận kiểm thử.

Phần dành cho người không làm IT: tài liệu này là "bản vẽ thi công". HLD cho biết ngôi nhà có mấy phòng; tài liệu này cho biết từng ổ điện đặt ở đâu và dây nào nối vào đâu. Người không làm IT nên đọc mục 3.3 (quy tắc dữ liệu), mục 3.6 (phân quyền) và mục 3.12 (kiểm thử).

## 2. Nguồn tham chiếu và phạm vi

### 2.1 Nguồn tham chiếu

| Mã | Tài liệu | Tình trạng khi soạn |
|---|---|---|
| REF-01 | PDF đề bài, 5 trang | Đã đọc toàn văn |
| REF-02 | `docs/02-srs.md` bản 0.2, `03-frs.md` bản 0.2, `04-use-cases.md`, `05-user-stories.md` | Draft. Lấy từ đây: mã yêu cầu, mã thông báo E-/I-, quy tắc phân quyền AP-xx, tiêu chí chấp nhận (AC), gồm AC-TB01-4 và AC-FRS15-4 mới của bản 0.2. |
| REF-03 | `docs/06-erd.md` bản 0.2 | Draft. Tài liệu này lấy tên bảng và tên cột từ ERD; giá trị ban đầu của mốc đã đọc theo ERD E-13. |
| REF-04 | `docs/08-high-level-design.md` bản 0.3 | Draft. Lấy từ đây: stack công nghệ, các module, ADR-01 đến ADR-05 (SQLite cho local và PostgreSQL cho Vercel, phiên lưu trong cookie, Socket.IO chỉ dùng WebSocket và phát tin theo phòng của từng người kèm Redis adapter trên Vercel, cùng một địa chỉ, nền tảng Vercel). |
| REF-06 | Tài liệu của Vercel về WebSocket, SQLite và Express (danh sách ở HLD REF-06), đọc ngày 14/11/2026 | Ràng buộc nền tảng cho mục 3.5.1, 3.10.1–3.10.3, 3.11.1–3.11.2. Phải đọc lại trước khi lập trình. |
| REF-05 | `docs/07-data-flow.md` bản 0.2 (bản 0.1 ở commit `801e8e7`) | Draft. Bản 0.1 được soạn **song song** và đưa lên `main` trong lúc tài liệu này đang được viết. Đã đối chiếu trước khi đưa lên: 6 kho D1–D6 trùng tên bảng; cửa kiểm tra G1–G4 khớp với mục 3.6; mã tuyến logic R-01 đến R-14 và W-01 đến W-04 được ánh xạ sang API và sự kiện ở mục 4.1. Tài liệu 07 để tài liệu này quyết định đường dẫn và tên sự kiện. Sơ đồ trình tự mức lập trình nằm ở mục 3.8. |

### 2.2 Phạm vi

- **Trong phạm vi:** đặc tả chi tiết cho 15 mã MVP, các yêu cầu phi chức năng NFR-01 đến NFR-13 và quy tắc chung GR-01 đến GR-05.
- **Không thuộc phạm vi:** **không** có API hay sự kiện nào cho các tính năng ở PDF mục 6 (mục 3.13).

## 3. Nội dung chính

### 3.1 Quy ước chung

| Mã | Quy ước | Nguồn |
|---|---|---|
| C-01 | Mọi API nằm dưới tiền tố `/api`. Dữ liệu gửi và nhận là JSON mã hóa UTF-8. | [TK] |
| C-02 | Tên trường ở API viết kiểu **camelCase** (`displayName`); tên cột trong CSDL viết kiểu **snake_case** (`display_name`). Việc chuyển đổi giữa hai kiểu chỉ được làm trong `server/src/storage/`. | [TK] |
| C-03 | Mã định danh là số nguyên, ví dụ `id: 12`. Thời gian là chuỗi ISO-8601 theo giờ UTC, ví dụ `"2026-11-14T02:05:00.000Z"`. Giao diện tự đổi sang giờ Việt Nam UTC+7 khi hiển thị (FRS UI-10). | [TK]; SRS GR-05 |
| C-04 | Cookie phiên tên `sid`, có các cờ `HttpOnly`, `SameSite=Strict`, `Path=/` và `Max-Age` bằng thời hạn phiên. Cờ `Secure` bật khi biến `COOKIE_SECURE=true`. | HLD ADR-02 |
| C-05 | Mọi lỗi trả về theo **một khuôn duy nhất**: `{ "error": { "code": "USERNAME_TAKEN", "messageKey": "E-TK01-01", "message": "Tên đăng nhập đã tồn tại, vui lòng chọn tên khác.", "fields": { "username": "E-TK01-01" } } }`. Trường `fields` chỉ có khi lỗi gắn với một ô nhập cụ thể. Câu chữ của `message` lấy nguyên văn từ danh mục thông báo FRS mục 3.6. | FRS mục 3.6; [TK] về khuôn |
| C-06 | Quy tắc mã trạng thái HTTP:<br>• **401**: chưa có phiên, hoặc phiên hết hạn hay đã bị hủy. Riêng API đăng nhập dùng 401 cho trường hợp sai mật khẩu.<br>• **404**: hội thoại không tồn tại **hoặc** người dùng không phải thành viên. Cả hai trường hợp dùng chung một phản hồi (SRS GR-03).<br>• **403**: là thành viên nhưng không đủ quyền, ví dụ không phải trưởng nhóm.<br>• **409**: trùng dữ liệu.<br>• **400**: dữ liệu không hợp lệ. | SRS GR-03; [TK] |
| C-07 | Giao diện coi **mọi** phản hồi 401 (trừ ở API đăng nhập) là "phiên đã hết": hiện thông báo E-TK03-02 rồi chuyển về màn hình đăng nhập (FRS UI-07). Vì vậy lỗi "mật khẩu cũ sai" ở API đổi mật khẩu dùng mã **400**, không dùng 401, để người dùng không bị đăng xuất nhầm. | [TK] |
| C-08 | Danh tính người dùng (`me`) **chỉ** lấy từ phiên đăng nhập. Máy chủ bỏ qua và không bao giờ đọc các trường `userId`, `senderId`, `ownerId` mà trình duyệt tự gửi để khai báo mình là ai. | FRS AP-11; HLD G-03 |

### 3.2 Cấu trúc thư mục và khung tệp

Cấu trúc này kế thừa HLD mục 3.9 [TK]. Tên tệp trong bảng là tên **bắt buộc dùng** khi lập trình, để mã đúng chỗ và dễ truy vết.

```
/
├── package.json                    workspaces: client, server, shared
├── .env.example                    mẫu biến môi trường (mục 3.11)
├── vercel.json                     build, định tuyến, vùng sin1 cho Vercel (mục 3.11.2) [QĐ-VERCEL]
├── api/index.js                    điểm vào Vercel Function: xuất lại server/dist/vercel.mjs (mục 3.11.2)
├── scripts/build-vercel-function.mjs  gộp server/src/vercel.ts → server/dist/vercel.mjs bằng esbuild (mục 3.11.2)
├── README.md                       cài đặt, chạy local, demo [PDF mục 8]
├── shared/src/
│   ├── validation.ts               lược đồ zod + hàm chuẩn hóa (mục 3.3)
│   ├── messages.ts                 danh mục thông báo E-/I- (FRS mục 3.6)
│   ├── errors.ts                   mã lỗi máy (mục 3.4.3) → messageKey
│   └── dto.ts                      kiểu dữ liệu API và sự kiện (mục 3.4, 3.5)
├── server/src/
│   ├── index.ts                    khởi động local: đọc .env, mở CSDL, chạy migration, mở HTTP + Socket.IO, listen
│   ├── server.ts                   createChatServer(config): dựng http.Server + Express + Socket.IO (+ Redis adapter), dùng chung cho index.ts và vercel.ts
│   ├── vercel.ts                   mã của Vercel Function: createChatServer(loadConfig()), xuất http.Server, KHÔNG listen
│   ├── app.ts                      tạo Express app: JSON, cookie, phục vụ tệp SPA, gắn routes
│   ├── config.ts                   đọc và kiểm tra biến môi trường
│   ├── http/
│   │   ├── errors.ts               lớp AppError(code, status) + middleware lỗi theo khuôn C-05
│   │   ├── requireSession.ts       middleware: cookie sid → req.session { id, userId, expiresAt }
│   │   ├── requireMember.ts        middleware: gọi chat.assertMember(:id, req.session.userId)
│   │   └── routes/
│   │       ├── auth.routes.ts      /api/auth/*
│   │       ├── me.routes.ts        /api/me, /api/me/password
│   │       ├── users.routes.ts     /api/users
│   │       └── conversations.routes.ts  /api/conversations/*
│   ├── realtime/
│   │   ├── io.ts                   tạo Socket.IO server (chỉ WebSocket, kiểm tra origin)
│   │   ├── authenticateSocket.ts   middleware bắt tay: cookie sid → socket.data.session
│   │   ├── rooms.ts                userRoom(id) = "user:<id>", sessionRoom(id) = "session:<id>"
│   │   ├── adapter.ts              bật Socket.IO Redis adapter khi có REDIS_URL (mục 3.5.1)
│   │   └── handlers/message.handler.ts   sự kiện "message:send"
│   ├── modules/
│   │   ├── auth/      auth.service.ts      register, login, logout, changePassword, validateSession
│   │   │              password.ts          hashPassword, verifyPassword (argon2id)
│   │   │              sessionToken.ts      newToken, hashToken (SHA-256, hex 64 ký tự)
│   │   ├── users/     users.service.ts     getProfile, updateDisplayName, search
│   │   ├── chat/      chat.service.ts      assertMember, openDirect, sendMessage, listMessages,
│   │   │                                   listConversations, getConversation
│   │   ├── groups/    groups.service.ts    createGroup, addMember, removeMember, leaveGroup, renameGroup
│   │   └── notifications/ notifications.service.ts  unreadCounts, markRead, fanOut, emitTo
│   ├── storage/
│   │   ├── db.ts                   mở CSDL theo DATABASE_URL (file: → SQLite; postgres:// → PostgreSQL);
│   │   │                           SQLite: PRAGMA foreign_keys, WAL, busy_timeout; PostgreSQL: pool pg, bộ đổi kiểu (mục 3.10.2)
│   │   ├── dialect.ts              hàm nhỏ cho câu lệnh khác nhau giữa hai CSDL: greatest(), isUniqueViolation()
│   │   ├── tx.ts                   withTx(fn): SQLite dùng BEGIN IMMEDIATE; PostgreSQL dùng BEGIN (mục 3.10.2)
│   │   ├── migrate.ts              bộ chạy migration bất đồng bộ cho cả hai CSDL (mục 3.10.3); lệnh `npm run db:migrate`
│   │   ├── migrations/sqlite/001_init.sql     (mục 3.10)
│   │   ├── migrations/postgres/001_init.sql   (mục 3.10.1 – bắt buộc từ bản 0.3, HLD ADR-01)
│   │   └── repositories/  users.repo.ts, sessions.repo.ts, conversations.repo.ts,
│   │                      members.repo.ts, messages.repo.ts, cursors.repo.ts
│   └── logging.ts                  logger; KHÔNG ghi mật khẩu, chuỗi phiên, nội dung tin (HLD G-06)
├── server/test/
│   ├── helpers/        testDb.ts (SQLite ":memory:", hoặc PostgreSQL khi có TEST_DATABASE_URL – mục 3.12.1),
│   │                   testServer.ts, socketClient.ts, factories.ts
│   ├── unit/           validation.test.ts, password.test.ts, unread.test.ts
│   ├── api/            auth.test.ts, me.test.ts, users.test.ts, conversations.test.ts, groups.test.ts, read.test.ts
│   ├── realtime/       message.test.ts, group-events.test.ts, session.test.ts, reconnect.test.ts,
│   │                   multi-instance.test.ts (hai máy chủ dùng chung Redis adapter – mục 3.12.1)
│   └── security/       outsider.test.ts  (AT-06: gọi mọi API và sự kiện bằng tài khoản ngoài cuộc)
├── client/src/
│   ├── main.tsx, App.tsx           điều hướng SCR-01 đến SCR-09 (FRS mục 3.1)
│   ├── api/http.ts                 fetch có kèm cookie; bắt lỗi 401 → UI-07
│   ├── realtime/socket.ts          một kết nối duy nhất, chỉ WebSocket, đường dẫn /api/socket.io, tự kết nối lại, tải bù dữ liệu
│   ├── state/                      conversations.ts, messages.ts, unread.ts (tiêu đề tab "(N) Chat nội bộ")
│   └── pages/                      Register, Login, Home, Conversation, CreateGroup, GroupInfo, Profile, ChangePassword
└── e2e/                            Playwright: at01.spec.ts … at06.spec.ts
```

Chữ ký hàm của các service (tham số `me` luôn lấy từ phiên):

```ts
// chat.service.ts
assertMember(conversationId: number, me: number): Promise<{ role: 'owner' | 'member'; type: 'direct' | 'group' }>
openDirect(me: number, otherUserId: number): Promise<{ conversation: ConversationSummary; created: boolean }>
sendMessage(me: number, input: { conversationId: number; content: string; clientMessageId: string }):
  Promise<{ message: MessageDTO; duplicate: boolean }>
listMessages(me: number, conversationId: number, page: { before?: number; after?: number; limit: number }):
  Promise<{ items: MessageDTO[]; hasMore: boolean; nextBefore: number | null }>
// groups.service.ts – mọi hàm thay đổi nhóm tạo tin hệ thống trong CÙNG giao dịch
createGroup(me: number, name: string, memberIds: number[]): Promise<ConversationSummary>
addMember(me: number, conversationId: number, userId: number): Promise<void>
removeMember(me: number, conversationId: number, userId: number): Promise<void>
leaveGroup(me: number, conversationId: number): Promise<void>
renameGroup(me: number, conversationId: number, name: string): Promise<void>
// notifications.service.ts
unreadCounts(me: number): Promise<{ byConversation: Record<number, number>; total: number }>
markRead(me: number, conversationId: number, lastReadMessageId: number): Promise<{ unread: number; total: number }>
fanOut(conversationId: number, event: string, payload: unknown): Promise<number[]>  // trả về id người nhận
```

### 3.3 Quy tắc kiểm tra dữ liệu (validation)

Mọi quy tắc nằm trong `shared/src/validation.ts`, được **dùng chung** cho giao diện và máy chủ, và máy chủ **luôn** chạy lại (FRS UI-02). Thứ tự xử lý cố định: **chuẩn hóa → kiểm tra → lưu**.

| Trường | Chuẩn hóa | Quy tắc | Lỗi (code → messageKey) | Nguồn |
|---|---|---|---|---|
| `username` | Đổi thành chữ thường; **không** cắt khoảng trắng (có khoảng trắng là sai luôn) | Khớp `^[a-z0-9._]{3,30}$` | `VALIDATION_ERROR` → E-TK01-02 | SRS TK (OQ-09) |
| `username` (tính duy nhất) | – | Ràng buộc UNIQUE trong CSDL. Lỗi vi phạm ràng buộc được bắt và trả về 409, **không** kiểm tra trước rồi mới ghi, để tránh hai người cùng đăng ký một tên đúng lúc | `USERNAME_TAKEN` (409) → E-TK01-01 | PDF TK-01; FRS F-17 |
| `password`, `newPassword` | Chuẩn hóa NFC trước khi kiểm tra và trước khi băm | Từ 8 đến 128 **ký tự** (đếm theo code point); có ít nhất 1 chữ cái (`/\p{L}/u`, gồm cả chữ có dấu) và ít nhất 1 chữ số `0–9` | `VALIDATION_ERROR` → E-TK02-01 | PDF TK-02; FRS F-03 |
| `displayName` | NFC, bỏ khoảng trắng hai đầu | 1–50 ký tự (code point) | `VALIDATION_ERROR` → E-TK01-03 | SRS TK |
| `display_name_search` (cột CSDL nội bộ, không có trong API) | NFC, rồi `toLocaleLowerCase('vi')` | – | – | HLD mục 3.7.3 |
| `q` (từ khóa tìm) | NFC, bỏ khoảng trắng hai đầu, `toLocaleLowerCase('vi')`; thoát các ký tự `\`, `%`, `_` trước khi đưa vào `LIKE ... ESCAPE '\'` | ≥ 2 ký tự | `SEARCH_TOO_SHORT` (400) → I-TK06-2 | SRS TK |
| `content` (tin) | NFC. **Giữ nguyên** khoảng trắng và xuống dòng. | 1–5.000 ký tự (code point); không được chỉ toàn khoảng trắng hoặc xuống dòng; không chứa ký tự `\u0000` | `MESSAGE_TOO_LONG` → E-CH02-01; `MESSAGE_EMPTY` (giao diện chặn trước nên không có câu hiển thị) | PDF CH-02; SRS TK |
| `name` (tên nhóm) | NFC, bỏ khoảng trắng hai đầu | 1–100 ký tự | `GROUP_NAME_INVALID` → E-NH01-01 | SRS TK |
| `memberIds` | Bỏ trùng | Mảng số nguyên dương; **không** chứa chính người tạo; sau khi bỏ trùng còn ≥ 2 phần tử | `GROUP_MIN_MEMBERS` → E-NH01-02; `VALIDATION_ERROR` khi có chính mình | PDF NH-01; SRS TK (OQ-01) |
| `clientMessageId` | – | Chuỗi UUID phiên bản 4 | `VALIDATION_ERROR` | [TK] mục 3.9 |
| Tham số đường dẫn `:id`, `:userId`, và `before`, `after`, `limit` | – | Số nguyên dương. `limit` nằm trong khoảng 1–50, mặc định 50. Không được gửi cả `before` lẫn `after` trong cùng một yêu cầu. | `VALIDATION_ERROR` | PDF CH-03 |

**Lưu ý kỹ thuật bắt buộc** (đã chạy thử khi soạn tài liệu ngày 14/11/2026):

- **Đếm độ dài bằng `[...s].length`** (đếm code point), **không** dùng `s.length`. Thuộc tính `length` của JavaScript đếm theo đơn vị UTF-16, nên một emoji bị tính là 2. Hàm `length()` của SQLite đếm emoji là 1. Dùng `s.length` thì giao diện, máy chủ và CSDL sẽ lệch nhau.
- **Chuẩn hóa NFC trước khi đếm.** Chữ "Tiếng Việt" gõ bằng dấu tổ hợp dài 14 đơn vị; sau khi chuẩn hóa NFC còn 10. Không chuẩn hóa thì cùng một nội dung có thể bị coi là vượt 5.000 ký tự, và tìm kiếm có thể không khớp.
- **Không dùng `lower()` hay `LIKE` không phân biệt hoa thường của SQLite cho chữ có dấu.** Hai hàm này chỉ xử lý chữ ASCII. Phải tìm trên cột `display_name_search` do ứng dụng tính sẵn (HLD mục 3.7.3).

### 3.4 REST API

#### 3.4.1 Bảng tổng hợp

Cột "Quyền" dùng các ký hiệu: **Khách** = không cần phiên; **Phiên** = cần phiên hợp lệ; **TV** = là thành viên hiện tại của hội thoại; **TN** = là trưởng nhóm. Cột AP trỏ tới quy tắc phân quyền trong FRS mục 3.5.

| # | Method | Path | Mô tả | Quyền | Mã yêu cầu | AP |
|---|---|---|---|---|---|---|
| A1 | POST | `/api/auth/register` | Đăng ký | Khách | TK-01, TK-02 | AP-01 |
| A2 | POST | `/api/auth/login` | Đăng nhập, đặt cookie `sid` | Khách | TK-03 | AP-01 |
| A3 | POST | `/api/auth/logout` | Đăng xuất: hủy phiên, ngắt kết nối realtime của phiên | Phiên | TK-03 | AP-12 |
| A4 | GET | `/api/me` | Hồ sơ của mình và hạn phiên; trình duyệt dùng để kiểm tra phiên khi tải trang | Phiên | TK-03, TK-05 | AP-03 |
| A5 | PUT | `/api/me` | Sửa tên hiển thị | Phiên | TK-05 | AP-03 |
| A6 | PUT | `/api/me/password` | Đổi mật khẩu | Phiên | TK-04, TK-02 | AP-03 |
| A7 | GET | `/api/users?q=` | Tìm người dùng (tối đa 20 kết quả) | Phiên | TK-06 | AP-04 |
| A8 | POST | `/api/conversations/direct` | Mở hoặc tạo hội thoại 1-1, không tạo trùng | Phiên | CH-01 | AP-05 |
| A9 | GET | `/api/conversations` | Danh sách hội thoại kèm số chưa đọc và tổng | Phiên | CH-06, TB-01 | AP-06 |
| A10 | GET | `/api/conversations/:id` | Chi tiết hội thoại (thành viên, vai trò) | Phiên + TV | CH-01, NH-03 | AP-06 |
| A11 | GET | `/api/conversations/:id/messages` | Lịch sử tin, 50 tin mỗi lần, theo con trỏ `before` hoặc `after` | Phiên + TV | CH-03 | AP-06 |
| A12 | POST | `/api/conversations/:id/read` | Đánh dấu đã đọc | Phiên + TV | TB-01 | AP-06 |
| A13 | POST | `/api/conversations/group` | Tạo nhóm | Phiên | NH-01 | AP-02 |
| A14 | PATCH | `/api/conversations/:id` | Đổi tên nhóm | Phiên + TV + TN | NH-03, NH-04 | AP-08 |
| A15 | POST | `/api/conversations/:id/members` | Thêm thành viên | Phiên + TV + TN | NH-03, NH-04 | AP-08 |
| A16 | DELETE | `/api/conversations/:id/members/:userId` | Xóa thành viên | Phiên + TV + TN | NH-03, NH-04 | AP-08, AP-13 |
| A17 | POST | `/api/conversations/:id/leave` | Rời nhóm (thành viên không phải trưởng nhóm) | Phiên + TV | NH-03, NH-04 | AP-09, AP-13 |
| A18 | GET | `/api/health` | Kiểm tra máy chủ còn sống, phục vụ triển khai | Khách | NFR (vận hành) | – |

**Gửi tin không có API REST** — chỉ gửi qua sự kiện Socket.IO `message:send` (HLD H-02).

Không có API nào thiếu mã yêu cầu. Riêng A18 phục vụ việc triển khai (`13-deployment.md`) và **không** trả về bất kỳ dữ liệu người dùng nào.

#### 3.4.2 Đặc tả từng API

Kiểu dữ liệu dùng chung (`shared/src/dto.ts`):

```ts
type UserPublic = { id: number; username: string; displayName: string };
type MessageDTO = {
  id: number; conversationId: number; type: 'text' | 'system';
  sender: UserPublic | null;            // null với tin hệ thống; tên hiện tại của người gửi (SRS TK-05 R4)
  content: string;                      // tin hệ thống: câu dựng sẵn lúc xảy ra sự kiện (FRS F-13)
  systemEvent: 'member_added' | 'member_removed' | 'member_left' | 'group_renamed' | null;
  clientMessageId: string | null;       // chỉ trả về trong tin của chính người đang xem
  createdAt: string;                    // giờ máy chủ, ISO-8601 UTC
};
type ConversationSummary = {
  id: number; type: 'direct' | 'group';
  name: string | null;                  // tên nhóm; null với hội thoại 1-1
  peer: UserPublic | null;              // người kia trong hội thoại 1-1; null với nhóm
  memberCount: number; myRole: 'owner' | 'member';
  lastMessage: Pick<MessageDTO, 'id' | 'type' | 'sender' | 'createdAt'> & { preview: string } | null;
  lastMessageAt: string | null; createdAt: string;
  unread: number;                       // 0..100; giao diện hiển thị "99+" khi > 99
};
```

**A1 `POST /api/auth/register`**

| | |
|---|---|
| Request | `{ "username": "an.nguyen", "password": "matkhau123", "displayName": "An Nguyễn" }` |
| 201 | `{ "user": { "id": 1, "username": "an.nguyen", "displayName": "An Nguyễn" } }`. **Không** đặt cookie phiên; người dùng tự đăng nhập [SRS OQ-16]. |
| 400 | `VALIDATION_ERROR` kèm `fields`: E-TK01-02, E-TK02-01 hoặc E-TK01-03 |
| 409 | `USERNAME_TAKEN` → E-TK01-01 |
| Xử lý | Chuẩn hóa → kiểm tra → `hashPassword` (argon2id) → INSERT `users`. Bắt lỗi vi phạm UNIQUE và trả 409. |

**A2 `POST /api/auth/login`**

| | |
|---|---|
| Request | `{ "username": "AN.NGUYEN", "password": "matkhau123" }` (tên được đổi thành chữ thường trước khi tìm) |
| 200 | `{ "user": UserPublic, "session": { "expiresAt": "…" } }` kèm `Set-Cookie: sid=<chuỗi ngẫu nhiên 32 byte, mã hóa base64url>; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800` (+ `Secure` khi bật) |
| 400 | `VALIDATION_ERROR` → E-TK03-03 (thiếu trường) |
| 401 | `INVALID_CREDENTIALS` → E-TK03-01. Dùng chung cho cả trường hợp không có tài khoản và sai mật khẩu. Khi không có tài khoản, máy chủ vẫn chạy một lần so khớp argon2 với giá trị băm giả, để thời gian phản hồi của hai trường hợp không khác nhau [TK]. |
| Xử lý | Tìm `users` → `verifyPassword` → tạo token → INSERT `sessions` (`token_hash` = SHA-256 hex, `expires_at` = bây giờ + `SESSION_TTL_HOURS`). Các phiên khác của cùng tài khoản vẫn giữ nguyên [UC U-01]. |

**A3 `POST /api/auth/logout`**

| | |
|---|---|
| Request | Không có body; chỉ cần cookie `sid` |
| 204 | Ghi `sessions.revoked_at` = bây giờ. Gửi sự kiện `session:ended` với `reason: "logout"` tới phòng `session:<id>`, rồi `disconnectSockets(true)` cho phòng đó. Trả `Set-Cookie: sid=; Max-Age=0`. |
| 401 | `SESSION_INVALID`. Giao diện vẫn xóa trạng thái đăng nhập phía mình [UC U-06]. |

**A4 `GET /api/me`**: 200 `{ "user": UserPublic, "session": { "expiresAt": "…" } }`; 401 `SESSION_INVALID`.

**A5 `PUT /api/me`**

| | |
|---|---|
| Request | `{ "displayName": "Nguyễn Văn An" }` |
| 200 | `{ "user": UserPublic }`. Cập nhật đồng thời `display_name`, `display_name_search` và `updated_at`. |
| 400 | `VALIDATION_ERROR` → E-TK01-03 |

**A6 `PUT /api/me/password`**

| | |
|---|---|
| Request | `{ "oldPassword": "abc12345", "newPassword": "moi12345" }` |
| 204 | Cập nhật `password_hash` và `updated_at`. Phiên hiện tại vẫn giữ [SRS TK]. |
| 400 | `WRONG_OLD_PASSWORD` → E-TK04-01 (dùng mã **400**, không dùng 401 – xem C-07); `VALIDATION_ERROR` → E-TK02-01 |

**A7 `GET /api/users?q=nguy`**

| | |
|---|---|
| 200 | `{ "items": UserPublic[] }`: tối đa 20 người, **không** gồm chính mình. Tìm `username LIKE %q% OR display_name_search LIKE %q%`, xếp theo `display_name_search`. |
| 400 | `SEARCH_TOO_SHORT` → I-TK06-2 |
| Bảo mật | Chỉ trả về các trường của `UserPublic`. Không bao giờ trả `password_hash` hay thông tin phiên (AP-04). |

**A8 `POST /api/conversations/direct`**

| | |
|---|---|
| Request | `{ "userId": 2 }` |
| 201 | Vừa tạo mới: `{ "conversation": ConversationSummary, "created": true }` |
| 200 | Đã có từ trước: cùng khuôn, với `"created": false` |
| 400 | `SELF_CONVERSATION` → E-CH01-01 |
| 404 | `USER_NOT_FOUND` → E-CH02-03 |
| Xử lý | Mục 3.7.1 (giao dịch + ràng buộc UNIQUE) |

**A9 `GET /api/conversations`**

| | |
|---|---|
| 200 | `{ "items": ConversationSummary[], "totalUnread": 7 }`. Xếp theo `COALESCE(last_message_at, created_at)` giảm dần [PDF CH-06]. `preview` là nội dung tin cuối, cắt ở 200 ký tự [TK]; giao diện tự cắt tiếp cho vừa 1 dòng. |
| Xử lý | Mục 3.7.4. Danh sách chỉ lấy từ các dòng `conversation_members` có `user_id = me`. |

**A10 `GET /api/conversations/:id`**

| | |
|---|---|
| 200 | `{ "conversation": ConversationSummary, "members": [ { "user": UserPublic, "role": "owner" } ] }` |
| 404 | `CONVERSATION_NOT_FOUND` → E-CH02-03, dùng cho cả hội thoại không tồn tại lẫn người không phải thành viên |

**A11 `GET /api/conversations/:id/messages?before=<id>&limit=50`** hoặc **`?after=<id>&limit=50`**

| | |
|---|---|
| 200 | `{ "items": MessageDTO[], "hasMore": true, "nextBefore": 71 }`. `items` luôn **xếp tăng dần theo id**, tức từ cũ đến mới. |
| Ý nghĩa tham số | Không có tham số: 50 tin gần nhất. `before=X`: 50 tin có id < X (cuộn lên xem tin cũ). `after=X`: tối đa 50 tin có id > X (tải bù sau khi kết nối lại – UC-18). |
| 400 | `VALIDATION_ERROR`: `limit` lớn hơn 50, hoặc gửi cả `before` lẫn `after` |
| 404 | `CONVERSATION_NOT_FOUND` |
| Xử lý | Mục 3.7.3 (con trỏ) |

**A12 `POST /api/conversations/:id/read`**

| | |
|---|---|
| Request | `{ "lastReadMessageId": 125 }` |
| 200 | `{ "conversationId": 1, "unread": 0, "totalUnread": 4 }`, đồng thời gửi sự kiện `unread:update` tới mọi kết nối của chính người dùng (phòng `user:<me>`) |
| 400 | `INVALID_READ_CURSOR`: tin này không thuộc hội thoại |
| 404 | `CONVERSATION_NOT_FOUND` |
| Xử lý | Mục 3.7.4. Mốc đã đọc **không bao giờ lùi**. |

**A13 `POST /api/conversations/group`**

| | |
|---|---|
| Request | `{ "name": "Phòng Kế hoạch", "memberIds": [2, 3] }` |
| 201 | `{ "conversation": ConversationSummary }`. Gửi `conversation:updated` tới phòng `user:<id>` của mọi thành viên. |
| 400 | `GROUP_NAME_INVALID` → E-NH01-01; `GROUP_MIN_MEMBERS` → E-NH01-02; `MEMBER_NOT_FOUND` → E-GEN-03 |
| Xử lý | Một giao dịch: INSERT `conversations` (group) → INSERT `conversation_members` (người tạo là `owner`, những người còn lại là `member`) → INSERT `message_read_cursors` (mốc = 0). **Không** tạo tin hệ thống [SRS TK]. |

**A14 `PATCH /api/conversations/:id`**

| | |
|---|---|
| Request | `{ "name": "Nhóm Dự án" }` |
| 200 | `{ "conversation": ConversationSummary }`. Tạo tin hệ thống `group_renamed`; gửi `message:new` và `conversation:updated` tới các thành viên. |
| 400 | `GROUP_NAME_INVALID`; `NOT_A_GROUP` → E-NH03-01 (khi `:id` là hội thoại 1-1) |
| 403 | `NOT_GROUP_OWNER` → E-NH03-01 |
| 404 | `CONVERSATION_NOT_FOUND` |

**A15 `POST /api/conversations/:id/members`**

| | |
|---|---|
| Request | `{ "userId": 4 }`: mỗi yêu cầu thêm **một** người [TK] |
| 201 | `{ "member": { "user": UserPublic, "role": "member" } }`. Mục 3.7.5. |
| 400 | `NOT_A_GROUP` |
| 403 | `NOT_GROUP_OWNER` → E-NH03-01 |
| 404 | `CONVERSATION_NOT_FOUND`; `MEMBER_NOT_FOUND` → E-GEN-03 (người được chọn không tồn tại) |
| 409 | `ALREADY_MEMBER` → E-NH03-02 |

**A16 `DELETE /api/conversations/:id/members/:userId`**

| | |
|---|---|
| 204 | Mục 3.7.5. Người bị xóa nhận `conversation:removed` với `reason: "removed"`. |
| 400 | `NOT_A_GROUP`; `CANNOT_REMOVE_OWNER` → E-NH03-01 |
| 403 | `NOT_GROUP_OWNER` → E-NH03-01 |
| 404 | `CONVERSATION_NOT_FOUND`; `MEMBER_NOT_FOUND` → E-GEN-03 (người cần xóa không phải thành viên) |

**A17 `POST /api/conversations/:id/leave`**

| | |
|---|---|
| 204 | Mục 3.7.5. Mọi kết nối của người rời nhận `conversation:removed` với `reason: "left"`. |
| 400 | `NOT_A_GROUP` |
| 403 | `OWNER_CANNOT_LEAVE` → E-NH03-03 |
| 404 | `CONVERSATION_NOT_FOUND` |

**A18 `GET /api/health`**: 200 `{ "status": "ok" }`. Không chạm vào dữ liệu người dùng.

#### 3.4.3 Danh mục mã lỗi máy

| Code | HTTP | messageKey (FRS mục 3.6) | Dùng ở |
|---|---|---|---|
| `VALIDATION_ERROR` | 400 | Theo từng trường (mục 3.3) | Mọi API |
| `USERNAME_TAKEN` | 409 | E-TK01-01 | A1 |
| `INVALID_CREDENTIALS` | 401 | E-TK03-01 | A2 |
| `SESSION_INVALID` | 401 | E-TK03-02 | Mọi API cần phiên; `connect_error` của Socket.IO |
| `WRONG_OLD_PASSWORD` | 400 | E-TK04-01 | A6 |
| `SEARCH_TOO_SHORT` | 400 | I-TK06-2 | A7 |
| `SELF_CONVERSATION` | 400 | E-CH01-01 | A8 |
| `USER_NOT_FOUND` | 404 | E-CH02-03 | A8 |
| `CONVERSATION_NOT_FOUND` | 404 | E-CH02-03 | A10–A12, A14–A17, `message:send` |
| `MESSAGE_TOO_LONG` | – (ack) | E-CH02-01 | `message:send` |
| `MESSAGE_EMPTY` | – (ack) | – (giao diện chặn trước) | `message:send` |
| `INVALID_READ_CURSOR` | 400 | – | A12 |
| `GROUP_NAME_INVALID` | 400 | E-NH01-01 | A13, A14 |
| `GROUP_MIN_MEMBERS` | 400 | E-NH01-02 | A13 |
| `MEMBER_NOT_FOUND` | 400 (A13) / 404 (A15, A16) | E-GEN-03 | A13, A15, A16 |
| `NOT_A_GROUP` | 400 | E-NH03-01 | A14–A17 |
| `NOT_GROUP_OWNER` | 403 | E-NH03-01 | A14–A16 |
| `ALREADY_MEMBER` | 409 | E-NH03-02 | A15 |
| `CANNOT_REMOVE_OWNER` | 400 | E-NH03-01 | A16 |
| `OWNER_CANNOT_LEAVE` | 403 | E-NH03-03 | A17 |
| `ORIGIN_NOT_ALLOWED` | – (`connect_error`) | E-GEN-01 | Bắt tay Socket.IO |
| `INTERNAL_ERROR` | 500 | E-GEN-01 | Mọi nơi. Ghi nhật ký nhưng không kèm dữ liệu nhạy cảm. |
| `ANON_*` (8 mã) | 400 / 403 / 409 / 429 | E-AD0x-yy | API B1 đến B19 và `anon:send` của nhóm ẩn danh – bảng ở mục 3.14.6 |

### 3.5 Hợp đồng sự kiện Socket.IO

#### 3.5.1 Kết nối

| Mục | Quy định | Nguồn |
|---|---|---|
| Đường dẫn | `/api/socket.io` trên cùng địa chỉ với ứng dụng, đặt **giống nhau** ở máy chủ (`new Server(httpServer, { path: '/api/socket.io' })`) và trình duyệt (`io({ path: '/api/socket.io' })`). Bản 0.2 dùng `/socket.io`; đổi để mọi yêu cầu realtime đi chung function `/api` trên Vercel. Vite (chế độ phát triển) chuyển tiếp đường dẫn mới sang máy chủ. | HLD ADR-03 (7), ADR-04 |
| Kênh truyền | **Chỉ WebSocket**: phía máy chủ đặt `transports: ['websocket']`; phía trình duyệt đặt `io({ transports: ['websocket'], withCredentials: true })` | PDF CH-02; HLD ADR-03 |
| Xác thực | Middleware `authenticateSocket` đọc cookie `sid` trong yêu cầu bắt tay, rồi kiểm tra phiên giống như REST. Sai thì `next(err)` kèm `err.data = { code: 'SESSION_INVALID' }`. | HLD mục 3.5 |
| Kiểm tra origin | Header `Origin` phải khớp `ALLOWED_ORIGIN`; sai thì trả `connect_error` với `ORIGIN_NOT_ALLOWED` | HLD mục 3.4.2 |
| Phòng | Sau khi bắt tay thành công: `socket.join('user:<userId>')` và `socket.join('session:<sessionId>')`. **Không** có phòng theo hội thoại. | HLD ADR-03 |
| Hết hạn phiên | Máy chủ hẹn giờ `setTimeout` tới đúng `expiresAt`. Đến giờ thì gửi `session:ended` với `reason: "expired"` rồi `socket.disconnect(true)`. | HLD H-04 |
| Tự kết nối lại | Trình duyệt dùng cơ chế mặc định của Socket.IO, đặt `reconnectionDelayMax: 30000`. Sau mỗi lần kết nối lại thì tải bù dữ liệu (mục 3.8.4). Trên Vercel, kết nối bị đóng khi function chạm thời hạn (gói Hobby: 300 giây) và đi qua đúng nhánh này; không thêm xử lý riêng. | FRS FRS-17; HLD ADR-03 (8) |
| Nhiều instance (chỉ Vercel) | Khi có `REDIS_URL`, `adapter.ts` gắn Socket.IO Redis adapter (một kết nối pub, một kết nối sub). Mọi lệnh `io.to(room).emit(...)` và `io.in(room).disconnectSockets(true)` (dùng cho `session:ended`, đăng xuất) đi qua adapter tới mọi instance. Không có `REDIS_URL` (local, kiểm thử) thì dùng bộ điều phối trong bộ nhớ. Lỗi kết nối Redis: ghi nhật ký `redis_error` (không kèm chuỗi kết nối) và tiếp tục chạy; tin vẫn được lưu, chỉ việc phát giữa các instance bị ảnh hưởng. | HLD ADR-03 (6); REF-06 |
| Hẹn giờ hết phiên | Giữ nguyên quy định ở dòng "Hết hạn phiên". Trên Vercel, kết nối thường bị đóng do thời hạn function trước khi tới giờ hết phiên; khi nối lại, bắt tay kiểm tra phiên như bình thường nên phiên đã hết hạn bị từ chối. | HLD H-04 |

#### 3.5.2 Danh sách sự kiện

| Sự kiện | Chiều | Gửi tới | Payload | Ack | Mã yêu cầu |
|---|---|---|---|---|---|
| `message:send` | Trình duyệt → máy chủ | – | `{ conversationId: number, content: string, clientMessageId: string }` | Có (bên dưới) | CH-02, NH-02 |
| `message:new` | Máy chủ → trình duyệt | `user:<id>` của **mọi thành viên hiện tại**, gồm cả các tab khác của người gửi | `{ message: MessageDTO }` | Không | CH-02, NH-02, NH-04 |
| `unread:update` | Máy chủ → trình duyệt | `user:<id>` của từng người nhận | `{ conversationId: number, unread: number, totalUnread: number }` | Không | TB-01, CH-06 |
| `conversation:updated` | Máy chủ → trình duyệt | `user:<id>` của các thành viên liên quan | `{ conversation: ConversationSummary }`: nhóm mới, được thêm vào nhóm, đổi tên | Không | NH-01, NH-03, CH-06 |
| `member:changed` | Máy chủ → trình duyệt | `user:<id>` của các thành viên còn lại | `{ conversationId: number, members: { user: UserPublic, role: 'owner' \| 'member' }[] }` | Không | NH-03 |
| `conversation:removed` | Máy chủ → trình duyệt | `user:<id>` của người bị xóa hoặc người rời nhóm (mọi tab) | `{ conversationId: number, reason: 'removed' \| 'left' }`. Không kèm nội dung tin nào; không phải tin hệ thống, không lưu vào `messages`. Trình duyệt bỏ nhóm khỏi danh sách; nếu đang mở nhóm đó thì: `removed` → hiện I-NH03 rồi về SCR-03; `left` → về SCR-03 (FRS-13). | Không | NH-03, NFR-04 |
| `session:ended` | Máy chủ → trình duyệt | `session:<id>` | `{ reason: 'logout' \| 'expired' }`, ngay trước khi máy chủ ngắt kết nối | Không | TK-03, NFR-03 |

**Ack của `message:send`:**

```ts
type SendAck =
  | { ok: true;  message: MessageDTO; duplicate: boolean }   // duplicate = true: tin này đã được lưu ở lần gửi trước
  | { ok: false; error: { code: 'VALIDATION_ERROR' | 'MESSAGE_EMPTY' | 'MESSAGE_TOO_LONG'
                               | 'CONVERSATION_NOT_FOUND' | 'SESSION_INVALID' | 'INTERNAL_ERROR';
                         messageKey: string | null } };
```

**Xử lý lỗi và gửi lại** [TK]:

| Tình huống | Phía trình duyệt | Phía máy chủ |
|---|---|---|
| Ack trả `ok: false` với lỗi dữ liệu | Hiện lỗi theo `messageKey`; **không** tự gửi lại | Không lưu gì |
| `CONVERSATION_NOT_FOUND` | Hiện E-CH02-03, về màn hình SCR-03 | Ghi nhật ký từ chối, không kèm nội dung tin (UC U-08) |
| `SESSION_INVALID` | Làm theo UI-07 | Ngắt kết nối |
| Quá 10 giây không nhận được ack, hoặc kết nối bị ngắt | Gắn nhãn "Gửi lỗi" cho tin và hiện nút "Gửi lại". **Giữ nguyên** `clientMessageId`. | – |
| Người dùng bấm "Gửi lại" | Gửi lại `message:send` với **cùng** `clientMessageId` | Nếu tin đã lưu ở lần trước: trả `ok: true, duplicate: true` kèm tin đã lưu, và **không** phát lại `message:new` (mục 3.9) |

### 3.6 Phân quyền

#### 3.6.1 Cách kiểm tra theo từng điểm vào

| Điểm vào | Kiểm tra (theo thứ tự) | Khi không đạt |
|---|---|---|
| Mọi API trừ A1, A2, A18 | `requireSession`: băm cookie `sid` → tìm `sessions.token_hash` → `revoked_at IS NULL` và `expires_at > bây giờ` | 401 `SESSION_INVALID` |
| A10, A11, A12 | `requireMember`: gọi `assertMember(:id, me)` | 404 `CONVERSATION_NOT_FOUND` |
| A14, A15, A16 | `requireMember`, sau đó kiểm tra `type = 'group'`, sau đó `role = 'owner'` | 404, rồi 400 `NOT_A_GROUP`, rồi 403 `NOT_GROUP_OWNER` |
| A17 | `requireMember`, sau đó `type = 'group'`, sau đó `role ≠ 'owner'` | 404, rồi 400, rồi 403 `OWNER_CANNOT_LEAVE` |
| Bắt tay Socket.IO | Kiểm tra origin, sau đó kiểm tra phiên | `connect_error` |
| `message:send` | Phiên còn hợp lệ (tra lại mỗi lần gửi), sau đó validation, sau đó câu lệnh INSERT có sẵn điều kiện thành viên (mục 3.7.2) | Ack `ok: false` |
| Phát sự kiện | `fanOut` lấy danh sách thành viên **tại thời điểm phát** rồi gửi tới `user:<id>` của từng người | Người ngoài không nhận được gì |

Thứ tự "kiểm tra thành viên trước, kiểm tra vai trò sau" đảm bảo người ngoài luôn nhận 404, và **không** bao giờ nhận 403. Nếu người ngoài nhận 403, họ sẽ biết hội thoại đó có tồn tại (SRS GR-03).

#### 3.6.2 Mã giả kiểm tra quyền

```ts
// chat.service.ts
async function assertMember(conversationId: number, me: number) {
  const row = await membersRepo.find(conversationId, me);   // SELECT ... FROM conversation_members cm
                                                            // JOIN conversations c ON c.id = cm.conversation_id
                                                            // WHERE cm.conversation_id = ? AND cm.user_id = ?
  if (!row) {
    log.warn('access_denied', { userId: me, conversationId });  // không ghi nội dung tin (UC U-08)
    throw new AppError('CONVERSATION_NOT_FOUND', 404);
  }
  return { role: row.role, type: row.type };
}

// groups.service.ts
async function requireOwner(conversationId: number, me: number) {
  const m = await chat.assertMember(conversationId, me);
  if (m.type !== 'group') throw new AppError('NOT_A_GROUP', 400);
  if (m.role !== 'owner') throw new AppError('NOT_GROUP_OWNER', 403);
}
```

**Không tin `senderId` do trình duyệt gửi lên:**

- Payload của `message:send` **không có** trường `senderId`. Nếu trình duyệt cố gửi kèm thì lược đồ zod loại bỏ trường đó (chế độ `strip`).
- `sender_id` khi ghi vào CSDL luôn là `socket.data.session.userId`.
- Có test T-SEC-05 kiểm tra quy tắc này.

### 3.7 Logic xử lý chi tiết

#### 3.7.1 Mở hoặc tạo hội thoại 1-1, không trùng (CH-01)

```ts
async function openDirect(me: number, otherId: number) {
  if (otherId === me) throw new AppError('SELF_CONVERSATION', 400);
  if (!(await usersRepo.exists(otherId))) throw new AppError('USER_NOT_FOUND', 404);
  const low = Math.min(me, otherId), high = Math.max(me, otherId);
  return withTx(async (tx) => {                       // SQLite: BEGIN IMMEDIATE
    const created = await tx.get(
      `INSERT INTO conversations (type, direct_user_low_id, direct_user_high_id, created_by)
       VALUES ('direct', ?, ?, ?)
       ON CONFLICT (direct_user_low_id, direct_user_high_id) DO NOTHING
       RETURNING id`, [low, high, me]);
    if (created) {
      await tx.run(`INSERT INTO conversation_members (conversation_id, user_id, role)
                    VALUES (?, ?, 'member'), (?, ?, 'member')`, [created.id, low, created.id, high]);
      await tx.run(`INSERT INTO message_read_cursors (conversation_id, user_id)
                    VALUES (?, ?), (?, ?)`, [created.id, low, created.id, high]);
      return { id: created.id, created: true };
    }
    const existing = await tx.get(`SELECT id FROM conversations
                                   WHERE direct_user_low_id = ? AND direct_user_high_id = ?`, [low, high]);
    return { id: existing.id, created: false };
  });
}
```

Hai lớp bảo vệ chống tạo trùng:

1. Ràng buộc UNIQUE trên cặp (low, high) trong CSDL (ERD mục 3.5.1).
2. `ON CONFLICT DO NOTHING` nằm trong giao dịch ghi, nên hai yêu cầu đến cùng lúc không bao giờ tạo ra 2 hội thoại.

Điều kiện `low < high` trong CHECK chặn luôn trường hợp tự chat với chính mình, phòng khi bước kiểm tra ở mã nguồn bị bỏ sót.

#### 3.7.2 Gửi tin: kiểm tra quyền → lưu → phát (CH-02, NH-02)

```ts
async function sendMessage(me: number, sessionId: string, input: unknown) {
  await auth.assertSessionValid(sessionId);                       // 1. phiên còn hợp lệ
  const { conversationId, content, clientMessageId } = sendSchema.parse(input);  // 2. NFC + kiểm tra mục 3.3
  const result = await withTx(async (tx) => {
    // 3. lưu CHỈ KHI me là thành viên hiện tại; trùng clientMessageId thì không lưu thêm
    const row = await tx.get(
      `INSERT INTO messages (conversation_id, sender_id, type, content, client_msg_id)
       SELECT ?, ?, 'text', ?, ?
       WHERE EXISTS (SELECT 1 FROM conversation_members WHERE conversation_id = ? AND user_id = ?)
       ON CONFLICT (sender_id, client_msg_id) DO NOTHING
       RETURNING id, created_at`, [conversationId, me, content, clientMessageId, conversationId, me]);
    if (row) {
      await tx.run(`UPDATE conversations SET last_message_id = ?, last_message_at = ? WHERE id = ?`,
                   [row.id, row.created_at, conversationId]);
      return { id: row.id, duplicate: false };
    }
    // không lưu được dòng nào: hoặc là tin gửi lại, hoặc không phải thành viên
    const dup = await tx.get(`SELECT id FROM messages WHERE sender_id = ? AND client_msg_id = ?
                              AND conversation_id = ?`, [me, clientMessageId, conversationId]);
    if (dup && (await membersRepo.find(conversationId, me))) return { id: dup.id, duplicate: true };
    throw new AppError('CONVERSATION_NOT_FOUND', 404);            // ghi nhật ký từ chối
  });
  const message = await messagesRepo.getDTO(result.id, me);
  if (!result.duplicate) {                                        // 4. phát SAU KHI đã lưu xong
    const recipients = await notifications.fanOut(conversationId, 'message:new', { message });
    await notifications.pushUnread(recipients.filter((id) => id !== me), conversationId);
  }
  return { message, duplicate: result.duplicate };                // 5. trả ack cho người gửi
}
```

Ghi chú:

- Bước 4 gửi `unread:update` tới các thành viên khác. Nếu người nhận đang xem hội thoại đó, trình duyệt của họ gọi ngay A12 để đánh dấu đã đọc, nên badge về 0 (mục 3.8.3).
- Máy chủ **không** cố đoán người nhận có đang xem hay không [TK].

#### 3.7.3 Phân trang 50 tin theo con trỏ (CH-03)

```sql
-- không có tham số, hoặc before = X  (con trỏ = id; lấy thêm 1 dòng để biết còn tin cũ hơn không)
SELECT ... FROM messages
WHERE conversation_id = :id AND (:before IS NULL OR id < :before)
ORDER BY id DESC LIMIT :limit + 1;        -- dùng index IX-M1
-- after = X  (tải bù sau khi kết nối lại)
SELECT ... FROM messages
WHERE conversation_id = :id AND id > :after
ORDER BY id ASC LIMIT :limit + 1;
```

Cách dựng kết quả:

- `hasMore` = số dòng lấy được lớn hơn `limit`. Nếu đúng thì bỏ dòng thừa.
- `items` được đảo lại theo thứ tự id tăng dần.
- `nextBefore` = id nhỏ nhất trong trang, nếu `hasMore` và đang dùng `before`; nếu không thì `null`.

Dùng id làm con trỏ, không dùng số trang, nên tin mới đến trong lúc người dùng đang cuộn không làm trùng hay sót tin (SRS CH-03 R4). Đầu vào luôn qua `requireMember` trước.

#### 3.7.4 Đếm chưa đọc và đánh dấu đã đọc (TB-01, CH-06)

```sql
-- unread của me cho mỗi hội thoại: đếm tối đa 100 dòng (ERD mục 3.6, Q4)
SELECT rc.conversation_id,
       (SELECT count(*) FROM (SELECT 1 FROM messages m
          WHERE m.conversation_id = rc.conversation_id AND m.id > rc.last_read_message_id
            AND m.type = 'text' AND m.sender_id <> :me LIMIT 100)) AS unread
FROM message_read_cursors rc WHERE rc.user_id = :me;
-- totalUnread = tổng các giá trị unread (mỗi giá trị ≤ 100)

-- đánh dấu đã đọc: mốc chỉ tăng; tin phải thuộc hội thoại (ERD Q5; SQLite dùng max())
UPDATE message_read_cursors
SET last_read_message_id = max(last_read_message_id, :msgId), updated_at = :now
WHERE conversation_id = :id AND user_id = :me
  AND EXISTS (SELECT 1 FROM messages WHERE id = :msgId AND conversation_id = :id);
-- không cập nhật được dòng nào (và đã qua requireMember) → 400 INVALID_READ_CURSOR
```

Hàm `pushUnread(userIds, conversationId)` tính lại `unread` và `totalUnread` cho từng người rồi gửi `unread:update` tới `user:<id>` của họ.

#### 3.7.5 Thay đổi nhóm kèm tin hệ thống (NH-03, NH-04)

```ts
async function removeMember(me: number, convId: number, targetId: number) {
  await requireOwner(convId, me);
  if (targetId === me) throw new AppError('CANNOT_REMOVE_OWNER', 400);
  const msgId = await withTx(async (tx) => {               // MỘT giao dịch: lỗi ở đâu thì hủy toàn bộ (UC U-07)
    const del = await tx.run(`DELETE FROM conversation_members
                              WHERE conversation_id = ? AND user_id = ? AND role = 'member'`, [convId, targetId]);
    if (del.changes === 0) throw new AppError('MEMBER_NOT_FOUND', 404);   // mốc đã đọc bị xóa theo (CASCADE)
    const text = `${await name(tx, me)} đã xóa ${await name(tx, targetId)} khỏi nhóm`;   // tên tại thời điểm này
    const m = await tx.get(`INSERT INTO messages (conversation_id, type, content, system_event,
                              system_actor_id, system_target_id)
                            VALUES (?, 'system', ?, 'member_removed', ?, ?) RETURNING id, created_at`,
                           [convId, text, me, targetId]);
    await tx.run(`UPDATE conversations SET last_message_id = ?, last_message_at = ? WHERE id = ?`,
                 [m.id, m.created_at, convId]);
    return m.id;
  });
  notifications.emitTo(targetId, 'conversation:removed', { conversationId: convId, reason: 'removed' });
  const message = await messagesRepo.getDTO(msgId, me);
  await notifications.fanOut(convId, 'message:new', { message });            // chỉ thành viên còn lại
  await notifications.fanOut(convId, 'member:changed', await membersPayload(convId));
}
```

| Thao tác | Thay đổi dữ liệu trong giao dịch | Tin hệ thống [FRS F-13] | Sự kiện phát sau khi giao dịch xong |
|---|---|---|---|
| `addMember` | INSERT `conversation_members` (`member`); INSERT `message_read_cursors` với mốc = `COALESCE(last_message_id, 0)` của hội thoại tại thời điểm thêm, để tin cũ không bị tính là chưa đọc (SRS TB-01 R7; ERD E-13). **Bắt buộc có `COALESCE`:** nhóm vừa tạo chưa có tin nào (A13 không tạo tin hệ thống) nên `last_message_id` là NULL, mà cột mốc là `NOT NULL`, nếu thiếu thì thêm thành viên sẽ lỗi. Thêm người đã là thành viên → 409. | "{A} đã thêm {D} vào nhóm" (`member_added`) | `conversation:updated` → D; `message:new` và `member:changed` → mọi thành viên, gồm cả D |
| `removeMember` | Như mã giả ở trên | "{A} đã xóa {D} khỏi nhóm" (`member_removed`) | `conversation:removed` → D; `message:new`, `member:changed` → các thành viên còn lại |
| `leaveGroup` | DELETE dòng thành viên của chính mình (không áp dụng cho `owner`) | "{B} đã rời nhóm" (`member_left`) | `conversation:removed` → B; `message:new`, `member:changed` → các thành viên còn lại |
| `renameGroup` | UPDATE `conversations.name` | "{A} đã đổi tên nhóm thành “{tên}”" (`group_renamed`) | `message:new` và `conversation:updated` → mọi thành viên |

Tin hệ thống **không** làm tăng số chưa đọc, vì truy vấn đếm có điều kiện `type = 'text'` (SRS OQ-15).

#### 3.7.6 Phiên: tạo, kiểm tra, hủy (TK-03)

```ts
const token = randomBytes(32).toString('base64url');          // chỉ trình duyệt giữ chuỗi gốc
const tokenHash = createHash('sha256').update(token).digest('hex');
// kiểm tra phiên:
// SELECT id, user_id, expires_at FROM sessions
// WHERE token_hash = ? AND revoked_at IS NULL AND expires_at > :now
// đăng xuất:
// UPDATE sessions SET revoked_at = :now WHERE id = ?
// rồi io.to(`session:${id}`).emit('session:ended', { reason: 'logout' });
//     io.in(`session:${id}`).disconnectSockets(true);
```

MVP **không** có cơ chế làm mới (refresh) phiên: hạn cố định 8 giờ, không tự gia hạn (SRS TK-03 R1). "Làm mới phiên" ở đây có nghĩa là **đăng nhập lại** (mục 3.8.4, OQ-43).

### 3.8 Sơ đồ trình tự

#### 3.8.1 Gửi tin: kiểm tra quyền → lưu → phát

```mermaid
sequenceDiagram
    autonumber
    participant W as Trình duyệt người gửi
    participant H as message.handler
    participant C as chat.sendMessage
    participant D as CSDL
    participant N as notifications
    participant R as Trình duyệt người nhận
    W->>H: message:send {conversationId, content, clientMessageId}
    H->>C: sendMessage(me = socket.data.session.userId)
    C->>D: Kiểm tra phiên còn hợp lệ
    C->>C: Chuẩn hóa NFC, 1-5000 ký tự, không rỗng
    C->>D: BEGIN IMMEDIATE
    C->>D: INSERT messages ... WHERE EXISTS thành viên ... ON CONFLICT DO NOTHING
    alt Lưu được
        C->>D: UPDATE conversations last_message
        C->>D: COMMIT
        C->>N: fanOut message:new
        N->>D: Lấy danh sách thành viên hiện tại
        N-->>R: message:new tới phòng user:id
        N-->>R: unread:update cho người nhận
        C-->>W: ack ok true, duplicate false
    else Tin gửi lại đã có
        C->>D: COMMIT
        C-->>W: ack ok true, duplicate true, không phát lại
    else Không phải thành viên
        C->>D: ROLLBACK, ghi nhật ký từ chối
        C-->>W: ack ok false, CONVERSATION_NOT_FOUND
    end
```

#### 3.8.2 Nhóm: thêm rồi xóa thành viên

```mermaid
sequenceDiagram
    autonumber
    participant T as Trình duyệt trưởng nhóm
    participant API as conversations.routes
    participant G as groups.service
    participant D as CSDL
    participant N as notifications
    participant X as Trình duyệt thành viên D
    T->>API: POST /api/conversations/5/members {userId: 4}
    API->>G: addMember(me, 5, 4)
    G->>D: requireOwner: thành viên, là nhóm, role owner
    G->>D: BEGIN, INSERT members và cursor, INSERT tin system member_added, UPDATE last_message, COMMIT
    G->>N: conversation:updated tới D, message:new và member:changed tới cả nhóm
    N-->>X: D thấy nhóm và đọc được lịch sử
    API-->>T: 201
    T->>API: DELETE /api/conversations/5/members/4
    API->>G: removeMember(me, 5, 4)
    G->>D: BEGIN, DELETE member (cursor xóa theo), INSERT tin system member_removed, COMMIT
    G->>N: conversation:removed tới D
    N-->>X: conversation:removed, giao diện về SCR-03
    G->>N: message:new và member:changed tới các thành viên còn lại
    API-->>T: 204
    X->>API: GET /api/conversations/5/messages
    API-->>X: 404 CONVERSATION_NOT_FOUND
```

#### 3.8.3 Số chưa đọc: tăng lên rồi về 0

```mermaid
sequenceDiagram
    autonumber
    participant A as Trình duyệt A
    participant S as Máy chủ
    participant D as CSDL
    participant B as Trình duyệt B
    Note over B: B đang mở hội thoại khác
    A->>S: message:send x3 tới hội thoại A-B
    S->>D: Lưu 3 tin
    S-->>B: message:new x3
    S->>D: Đếm unread của B, tối đa 100
    S-->>B: unread:update {unread 3, totalUnread 3}
    Note over B: Badge 3, tiêu đề tab "(3) Chat nội bộ"
    B->>S: Mở hội thoại: GET /messages (50 tin gần nhất)
    B->>S: POST /read {lastReadMessageId = id tin mới nhất}
    S->>D: UPDATE cursor = max(cũ, mới)
    S-->>B: 200 {unread 0, totalUnread 0}
    S-->>B: unread:update tới mọi tab của B
    Note over B: Badge ẩn, tiêu đề tab "Chat nội bộ"
    A->>S: message:send thêm 1 tin
    S-->>B: message:new, unread:update {unread 1}
    B->>S: POST /read ngay vì B đang xem và tab đang được chọn
    S-->>B: unread:update {unread 0}
```

#### 3.8.4 Phiên: tải trang, hết hạn, đăng nhập lại, kết nối lại

```mermaid
sequenceDiagram
    autonumber
    participant W as Trình duyệt
    participant S as Máy chủ
    participant D as CSDL
    W->>S: Tải trang, GET /api/me kèm cookie sid
    S->>D: Tìm phiên theo token_hash
    alt Phiên hợp lệ
        S-->>W: 200 {user, expiresAt}
        W->>S: Mở Socket.IO (chỉ WebSocket)
        S->>S: Hẹn giờ ngắt kết nối đúng lúc expiresAt
    else Không có phiên hoặc phiên đã hết
        S-->>W: 401 SESSION_INVALID, về SCR-02
    end
    Note over S: Tới expiresAt (8 giờ)
    S-->>W: session:ended {reason expired}, rồi ngắt kết nối
    W->>W: Hiện E-TK03-02, xóa trạng thái, về SCR-02
    Note over W,S: MVP không có refresh token. Làm mới phiên = đăng nhập lại.
    W->>S: POST /api/auth/login
    S->>D: Tạo phiên mới
    S-->>W: Cookie sid mới
    W->>S: Kết nối Socket.IO lại
    W->>S: GET /api/conversations (danh sách + số chưa đọc)
    W->>S: GET /messages?after=id tin cuối đang có (tải bù)
```

### 3.9 Chống gửi trùng bằng `clientMessageId` – **có đưa vào MVP**

| Mục | Nội dung |
|---|---|
| Bản chất | Đây là **lựa chọn kỹ thuật** [TK], **không** phải yêu cầu trong PDF. Nó phục vụ phần "tin gửi lỗi cho phép gửi lại" ở PDF mục 4, vốn chỉ là **khuyến khích** (NFR-13, ưu tiên Should). |
| Quyết định | **Đưa vào** ngay từ VS-2 (US-09): trường `clientMessageId` là **bắt buộc** trong `message:send`. Lý do: thêm sau sẽ phải đổi cả hợp đồng sự kiện lẫn CSDL, còn làm ngay từ đầu chỉ tốn một cột và một ràng buộc. |
| Cách làm | Trình duyệt sinh UUID v4 cho mỗi tin **trước** khi gửi, và giữ nguyên mã này khi gửi lại. CSDL có ràng buộc UNIQUE (`sender_id`, `client_msg_id`) (ERD IX-M2). Khi trùng, máy chủ trả lại tin đã lưu với `duplicate: true` và **không** phát `message:new` lần nữa. |
| Phạm vi | Ràng buộc trùng tính theo **từng người gửi**, nên hai người khác nhau vô tình sinh trùng một UUID cũng không ảnh hưởng nhau. |
| Nếu nhóm không muốn dùng | Bỏ cột `client_msg_id` và nhánh "duplicate". Khi đó gửi lại có thể tạo ra hai tin giống nhau. Ghi rõ trong OQ-44. |

### 3.10 Migration CSDL – bản SQLite: `server/src/storage/migrations/sqlite/001_init.sql`

Từ bản 0.3 có **hai** bộ migration: SQLite (mục này, dùng cho local và kiểm thử) và PostgreSQL (mục 3.10.1, dùng trên Vercel) [HLD ADR-01]. Mọi thay đổi cấu trúc phải sửa cả hai bộ và cập nhật `06-erd.md` (HLD G-08).

Bản migration này theo đúng ERD mục 3.4, với phần ánh xạ kiểu dữ liệu sang SQLite như HLD mục 3.7.3.

Kết quả chạy thử khi soạn tài liệu (14/11/2026): tạo đủ 6 bảng; khóa ngoại đang bật; phiên hợp lệ được nhận diện, phiên đã đăng xuất bị loại; phiên có hạn dùng trước thời điểm tạo bị chặn. Đây chỉ là chạy thử thiết kế, **không phải** kiểm thử ứng dụng.

```sql
PRAGMA foreign_keys = ON;   -- db.ts cũng phải chạy lệnh này mỗi khi mở kết nối

CREATE TABLE users (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  username            TEXT    NOT NULL UNIQUE
                      CHECK (length(username) BETWEEN 3 AND 30 AND username NOT GLOB '*[^a-z0-9._]*'),
  password_hash       TEXT    NOT NULL,
  display_name        TEXT    NOT NULL CHECK (length(trim(display_name)) BETWEEN 1 AND 50),
  display_name_search TEXT    NOT NULL,
  created_at          TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at          TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE sessions (
  id          TEXT PRIMARY KEY,
  user_id     INTEGER NOT NULL REFERENCES users(id),
  token_hash  TEXT NOT NULL UNIQUE CHECK (length(token_hash) = 64),
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  expires_at  TEXT NOT NULL,
  revoked_at  TEXT,
  CHECK (expires_at > created_at)
);
CREATE INDEX ix_s2_sessions_user ON sessions(user_id);

CREATE TABLE conversations (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  type                TEXT NOT NULL CHECK (type IN ('direct','group')),
  name                TEXT,
  direct_user_low_id  INTEGER REFERENCES users(id),
  direct_user_high_id INTEGER REFERENCES users(id),
  created_by          INTEGER NOT NULL REFERENCES users(id),
  created_at          TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  last_message_id     INTEGER REFERENCES messages(id),
  last_message_at     TEXT,
  UNIQUE (direct_user_low_id, direct_user_high_id),
  CHECK (
    (type = 'direct' AND name IS NULL
       AND direct_user_low_id IS NOT NULL AND direct_user_high_id IS NOT NULL
       AND direct_user_low_id < direct_user_high_id)
    OR
    (type = 'group' AND name IS NOT NULL AND length(trim(name)) BETWEEN 1 AND 100
       AND direct_user_low_id IS NULL AND direct_user_high_id IS NULL)
  )
);

CREATE TABLE conversation_members (
  conversation_id INTEGER NOT NULL REFERENCES conversations(id),
  user_id         INTEGER NOT NULL REFERENCES users(id),
  role            TEXT    NOT NULL CHECK (role IN ('owner','member')),
  joined_at       TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (conversation_id, user_id)
);
CREATE INDEX ix_cm2_members_user ON conversation_members(user_id);
CREATE UNIQUE INDEX ix_cm3_one_owner ON conversation_members(conversation_id) WHERE role = 'owner';

CREATE TABLE messages (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  conversation_id  INTEGER NOT NULL REFERENCES conversations(id),
  sender_id        INTEGER REFERENCES users(id),
  type             TEXT    NOT NULL CHECK (type IN ('text','system')),
  content          TEXT    NOT NULL,
  system_event     TEXT    CHECK (system_event IN ('member_added','member_removed','member_left','group_renamed')),
  system_actor_id  INTEGER REFERENCES users(id),
  system_target_id INTEGER REFERENCES users(id),
  client_msg_id    TEXT,
  created_at       TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CHECK (
    (type = 'text' AND sender_id IS NOT NULL AND system_event IS NULL
       AND length(content) BETWEEN 1 AND 5000)
    OR
    (type = 'system' AND sender_id IS NULL AND system_event IS NOT NULL)
  ),
  UNIQUE (sender_id, client_msg_id)
);
CREATE INDEX ix_m1_messages_conv_id ON messages(conversation_id, id DESC);

CREATE TABLE message_read_cursors (
  conversation_id      INTEGER NOT NULL,
  user_id              INTEGER NOT NULL,
  last_read_message_id INTEGER NOT NULL DEFAULT 0,
  updated_at           TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (conversation_id, user_id),
  FOREIGN KEY (conversation_id, user_id)
    REFERENCES conversation_members(conversation_id, user_id) ON DELETE CASCADE
);
```

#### 3.10.1 Bản PostgreSQL – `server/src/storage/migrations/postgres/001_init.sql` [QĐ-VERCEL]

Dùng đúng kiểu dữ liệu của ERD mục 3.4. Khác bản SQLite ở hai điểm cấu trúc: (1) khóa ngoại `conversations.last_message_id → messages.id` phải thêm **sau** khi tạo bảng `messages`, vì PostgreSQL không cho tham chiếu tới bảng chưa có; (2) CHECK tên đăng nhập dùng biểu thức chính quy thay cho `GLOB`. Kết quả chạy thử khi soạn tài liệu (14/11/2026) trên PostgreSQL 18.6 chạy trong Node (PGlite): tạo đủ 6 bảng; chặn tên đăng nhập có khoảng trắng; không tạo trùng hội thoại 1-1; người ngoài không ghi được tin; gửi lại cùng `client_msg_id` không lưu trùng; chặn tin 5.001 ký tự; khóa ngoại `last_message_id` hoạt động; không cho nhóm có hai trưởng nhóm. Đây chỉ là chạy thử thiết kế dữ liệu, **chưa** chạy trên Neon và **không phải** kiểm thử ứng dụng (T-PG-01, T-PG-02 vẫn phải viết và chạy).

```sql
CREATE TABLE users (
  id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  username            VARCHAR(30)  NOT NULL UNIQUE CHECK (username ~ '^[a-z0-9._]{3,30}$'),
  password_hash       VARCHAR(255) NOT NULL,
  display_name        VARCHAR(50)  NOT NULL CHECK (char_length(btrim(display_name)) BETWEEN 1 AND 50),
  display_name_search VARCHAR(50)  NOT NULL,
  created_at          TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE sessions (
  id          UUID        PRIMARY KEY,
  user_id     BIGINT      NOT NULL REFERENCES users(id),
  token_hash  CHAR(64)    NOT NULL UNIQUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at  TIMESTAMPTZ NOT NULL,
  revoked_at  TIMESTAMPTZ,
  CHECK (expires_at > created_at)
);
CREATE INDEX ix_s2_sessions_user ON sessions(user_id);

CREATE TABLE conversations (
  id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  type                VARCHAR(10)  NOT NULL CHECK (type IN ('direct','group')),
  name                VARCHAR(100),
  direct_user_low_id  BIGINT REFERENCES users(id),
  direct_user_high_id BIGINT REFERENCES users(id),
  created_by          BIGINT NOT NULL REFERENCES users(id),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_message_id     BIGINT,              -- khóa ngoại thêm ở cuối tệp
  last_message_at     TIMESTAMPTZ,
  UNIQUE (direct_user_low_id, direct_user_high_id),
  CHECK (
    (type = 'direct' AND name IS NULL
       AND direct_user_low_id IS NOT NULL AND direct_user_high_id IS NOT NULL
       AND direct_user_low_id < direct_user_high_id)
    OR
    (type = 'group' AND name IS NOT NULL AND char_length(btrim(name)) BETWEEN 1 AND 100
       AND direct_user_low_id IS NULL AND direct_user_high_id IS NULL)
  )
);

CREATE TABLE conversation_members (
  conversation_id BIGINT      NOT NULL REFERENCES conversations(id),
  user_id         BIGINT      NOT NULL REFERENCES users(id),
  role            VARCHAR(10) NOT NULL CHECK (role IN ('owner','member')),
  joined_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (conversation_id, user_id)
);
CREATE INDEX ix_cm2_members_user ON conversation_members(user_id);
CREATE UNIQUE INDEX ix_cm3_one_owner ON conversation_members(conversation_id) WHERE role = 'owner';

CREATE TABLE messages (
  id               BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  conversation_id  BIGINT      NOT NULL REFERENCES conversations(id),
  sender_id        BIGINT      REFERENCES users(id),
  type             VARCHAR(10) NOT NULL CHECK (type IN ('text','system')),
  content          TEXT        NOT NULL,
  system_event     VARCHAR(20) CHECK (system_event IN ('member_added','member_removed','member_left','group_renamed')),
  system_actor_id  BIGINT      REFERENCES users(id),
  system_target_id BIGINT      REFERENCES users(id),
  client_msg_id    UUID,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (
    (type = 'text' AND sender_id IS NOT NULL AND system_event IS NULL
       AND char_length(content) BETWEEN 1 AND 5000)
    OR
    (type = 'system' AND sender_id IS NULL AND system_event IS NOT NULL)
  ),
  UNIQUE (sender_id, client_msg_id)
);
CREATE INDEX ix_m1_messages_conv_id ON messages(conversation_id, id DESC);

ALTER TABLE conversations
  ADD CONSTRAINT fk_conversations_last_message FOREIGN KEY (last_message_id) REFERENCES messages(id);

CREATE TABLE message_read_cursors (
  conversation_id      BIGINT      NOT NULL,
  user_id              BIGINT      NOT NULL,
  last_read_message_id BIGINT      NOT NULL DEFAULT 0,
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (conversation_id, user_id),
  FOREIGN KEY (conversation_id, user_id)
    REFERENCES conversation_members(conversation_id, user_id) ON DELETE CASCADE
);
```

Ghi chú: `char_length` của PostgreSQL đếm theo ký tự Unicode, khớp quy tắc đếm theo code point ở mục 3.3. Index trigram IX-U2 **không** tạo trong MVP (HLD ADR-01).

#### 3.10.2 Khác biệt SQLite – PostgreSQL phải xử lý trong mã nguồn [QĐ-VERCEL]

Rà soát mã nguồn trên nhánh `main` (commit `0d17ed7`, 14/11/2026). Mọi xử lý nằm trong `server/src/storage/` (HLD G-01). Mã nghiệp vụ và API không đổi.

| # | Vị trí | Hiện trạng (chỉ đúng trên SQLite) | Cách xử lý |
|---|---|---|---|
| D-01 | `storage/db.ts` | Chỉ mở được better-sqlite3; `config.ts` từ chối `postgres://` | `db.ts` chọn `SqliteDialect` hoặc `PostgresDialect` (pool `pg`) theo `DATABASE_URL`; `config.ts` chấp nhận `postgres://` và `postgresql://` |
| D-02 | `storage/db.ts` – `isUniqueViolation` | So mã lỗi `SQLITE_CONSTRAINT_UNIQUE` | Chấp nhận thêm mã `23505` của PostgreSQL; đưa vào `dialect.ts` |
| D-03 | `storage/tx.ts` | `BEGIN IMMEDIATE` (cú pháp riêng SQLite) | SQLite giữ `BEGIN IMMEDIATE`; PostgreSQL dùng `BEGIN` (mức READ COMMITTED). Khóa dòng xem D-04, D-05 |
| D-04 | `groups` (thêm, xóa, rời, đổi tên nhóm) | Dựa vào việc SQLite chỉ có một giao dịch ghi để "kiểm tra quyền rồi ghi" không bị chen ngang | Trên PostgreSQL, đầu giao dịch khóa dòng hội thoại: `SELECT id FROM conversations WHERE id = $1 FOR UPDATE` (HLD H-11) |
| D-05 | `messages.repo.ts` – `insertTextIfMember` | `WHERE EXISTS (…)` không khóa dòng thành viên | Trên PostgreSQL thêm `FOR SHARE` vào truy vấn con, như ERD Q2 |
| D-06 | `messages.repo.ts` – `insertTextIfMember` (`INSERT … SELECT $1, $2 …`) | Tham số trong danh sách `SELECT` không có kiểu | **Cần kiểm tra.** Chạy thử trên PostgreSQL 18 (PGlite): chạy đúng, không cần ép kiểu. Bản PostgreSQL của Neon có thể khác; nếu T-PG-02 báo lỗi kiểu dữ liệu thì ép kiểu rõ: `${id}::bigint`, `${clientMessageId}::uuid` |
| D-07 | `cursors.repo.ts` – `advance` | `max(last_read_message_id, $1)` (hàm `max` hai tham số chỉ có ở SQLite). Đã chạy thử trên PostgreSQL 18: **lỗi** `function max(bigint, unknown) does not exist` | Dùng hàm `greatest()` trong `dialect.ts`: SQLite sinh `max(a, b)`, PostgreSQL sinh `GREATEST(a, b)` |
| D-08 | `conversations.repo.ts`, `cursors.repo.ts` – đếm chưa đọc | `SELECT count(*) FROM (SELECT 1 … LIMIT 100)` – truy vấn con trong `FROM` không có bí danh | PostgreSQL từ bản 16 chấp nhận (đã chạy thử trên bản 18); bản cũ hơn bắt buộc có bí danh. Thêm bí danh (`AS t`) để chạy được với mọi bản; SQLite cũng chấp nhận |
| D-09 | Kết quả `count(*)`, cột `BIGINT` | SQLite trả số | `pg` trả `BIGINT` dạng chuỗi. Đăng ký bộ đổi kiểu của `pg` cho kiểu 20 (`int8`) thành `Number` (an toàn ở quy mô demo); mã hiện có đã bọc `Number(...)` ở nhiều chỗ |
| D-10 | Cột thời gian | SQLite lưu chuỗi ISO-8601; mã so sánh `expires_at > $now` bằng chuỗi | PostgreSQL dùng `TIMESTAMPTZ`; tham số chuỗi ISO tự đổi kiểu khi so sánh. Đăng ký bộ đổi kiểu cho `timestamptz` (kiểu 1184) trả chuỗi `toISOString()`, để API vẫn đúng quy ước C-03 |
| D-11 | Câu lệnh tạo bảng | `GLOB`, `strftime`, `AUTOINCREMENT` | Chỉ nằm trong `migrations/sqlite/`; bản PostgreSQL ở mục 3.10.1 |
| D-12 | `storage/migrate.ts` | Dùng API đồng bộ của better-sqlite3 | Viết lại theo mục 3.10.3 |
| D-13 | `users.repo.ts` – tìm kiếm | `LIKE … ESCAPE '\'` trên cột chữ thường | Chạy được trên PostgreSQL (`LIKE` phân biệt hoa thường, nhưng cột `display_name_search` và `username` đã là chữ thường). Không đổi |

#### 3.10.3 Bộ chạy migration [QĐ-VERCEL]

- `migrate.ts` chạy **bất đồng bộ** qua Kysely, đọc thư mục `migrations/sqlite/` hoặc `migrations/postgres/` theo CSDL đang dùng, chạy từng tệp theo thứ tự tên đúng một lần, và ghi tên tệp vào bảng `schema_migrations (name TEXT PRIMARY KEY, applied_at …)`. Mỗi tệp chạy trong một giao dịch.
- **Local:** máy chủ tự chạy migration khi khởi động (giữ như bản 0.2) và có lệnh `npm run db:migrate`.
- **Vercel:** **không** chạy migration mỗi lần function khởi động, vì nhiều instance có thể khởi động cùng lúc. Migration chạy trong bước build, **chỉ** khi biến hệ thống `VERCEL_ENV` là `production` (mục 3.11.2). Bản preview bỏ qua bước này vì không có `DATABASE_URL` (HLD ADR-05). Bản production thiếu `DATABASE_URL` thì báo lỗi và dừng build.

### 3.11 Biến môi trường (`.env.example`)

| Biến | Bắt buộc | Mặc định trong mẫu | Ý nghĩa | Nguồn |
|---|---|---|---|---|
| `NODE_ENV` | Có | `development` | `development`, `production` hoặc `test` | [TK] |
| `PORT` | Có | `3000` | Cổng máy chủ | HLD |
| `DATABASE_URL` | Có | `file:./data/chat.db` | Tệp SQLite (`file:…`), hoặc PostgreSQL (`postgres://…`, `postgresql://…`). Giá trị `:memory:` chỉ được chấp nhận khi `NODE_ENV=test`; `config.ts` báo lỗi và dừng nếu gặp ở môi trường khác (NFR-07). | HLD H-06, ADR-01 |
| `REDIS_URL` | Không | (để trống) | Chuỗi kết nối Redis (`redis://…` hoặc `rediss://…`). Có giá trị thì bật Socket.IO Redis adapter (mục 3.5.1). Để trống ở local. **Bắt buộc** trên Vercel. | HLD ADR-03 [QĐ-VERCEL] |
| `SESSION_TTL_HOURS` | Có | `8` | Thời hạn phiên | SRS OQ-06 |
| `COOKIE_SECURE` | Có | `false` | Đặt `true` ở môi trường có TLS (HLD D1, D2, D4) | HLD mục 3.4.3 |
| `ALLOWED_ORIGIN` | Có | `http://localhost:3000` | Địa chỉ duy nhất được phép mở kết nối Socket.IO | HLD ADR-03 |
| `LOG_LEVEL` | Không | `info` | Mức ghi nhật ký | [TK] |
| `ANON_MESSAGE_TTL_SECONDS` | Không | (để trống) | (AD) Thời hạn tin nhóm ẩn danh tính bằng giây, 10–86400. **Bị bỏ qua khi `NODE_ENV=production`** (luôn 900). Chi tiết ở mục 3.14.2. | SRS R-AD-17 [QĐ-AD] |

Không có biến `JWT_SECRET`, vì hệ thống không dùng JWT (HLD ADR-02). Tệp `.env` thật **không** được đưa vào Git (HLD G-07).

#### 3.11.1 Giá trị trên Vercel [QĐ-VERCEL]

Khai báo trong Vercel → Project → Settings → Environment Variables, **chỉ** cho môi trường **Production** (HLD ADR-05):

| Biến | Giá trị trên Vercel | Ghi chú |
|---|---|---|
| `NODE_ENV` | `production` | |
| `PORT` | Không cần | Vercel Function không mở cổng; `config.ts` cho phép thiếu `PORT` khi chạy trong Vercel (biến hệ thống `VERCEL` có giá trị) |
| `DATABASE_URL` | Chuỗi kết nối PostgreSQL do Neon cấp khi gắn qua Vercel Marketplace | Dùng chuỗi kết nối qua bộ gộp kết nối (pooled) nếu nhà cung cấp có, vì mỗi instance mở một pool riêng |
| `REDIS_URL` | Chuỗi kết nối Redis do Upstash cấp khi gắn qua Vercel Marketplace | Dạng `rediss://` (có TLS) |
| `SESSION_TTL_HOURS` | `8` | |
| `COOKIE_SECURE` | `true` | |
| `ALLOWED_ORIGIN` | Tên miền production, ví dụ `https://<dự-án>.vercel.app` | Không có dấu `/` ở cuối. Bản preview có địa chỉ khác nên realtime bị từ chối ở preview (HLD ADR-04) |
| `LOG_LEVEL` | `info` | |

Nếu tích hợp Marketplace tạo biến với tên khác (ví dụ `POSTGRES_URL`, `KV_URL`), đặt thêm `DATABASE_URL`/`REDIS_URL` trỏ tới cùng giá trị; mã nguồn chỉ đọc hai tên này.

#### 3.11.2 Điểm vào, đóng gói và cấu hình Vercel [QĐ-VERCEL]

| Mục | Quy định |
|---|---|
| Tách khởi động | Phần dựng máy chủ nằm ở `server/src/server.ts`: `createChatServer(config)` mở CSDL, dựng Express app (`createApp`), gắn Socket.IO và Redis adapter, trả về `http.Server`. `index.ts` (local) gọi hàm này rồi chạy migration và `listen`. |
| Điểm vào Vercel | `server/src/vercel.ts`: gọi `createChatServer(loadConfig())` và `export default` `http.Server`, **không** gọi `listen` (theo mẫu Express + Socket.IO trong REF-06). Tệp này được gộp thành `server/dist/vercel.mjs`; `api/index.js` ở thư mục gốc chỉ xuất lại tệp đó. Không chạy migration ở đây (mục 3.10.3). |
| Giao diện | Không phục vụ tệp giao diện bằng Express trên Vercel (`clientDistDir` để trống). Vercel phục vụ thư mục `client/dist` dưới dạng tệp tĩnh (HLD ADR-04). |
| `vercel.json` | `installCommand`: `npm ci`. `buildCommand`: `npm run vercel-build` = kiểm tra kiểu và đóng gói giao diện → gộp máy chủ (`scripts/build-vercel-function.mjs`) → migration nếu `VERCEL_ENV=production` (mục 3.10.3).<br>`outputDirectory`: `client/dist`.<br>`rewrites`: `/api/:path*` → `/api` và `/api/:path*/` → `/api` (đường dẫn có `/` ở cuối; Socket.IO client luôn gọi `/api/socket.io/?…`, quy tắc thứ nhất không khớp nên Vercel trả 404 – phát hiện khi triển khai thật 16/11/2026); mọi đường dẫn khác không phải tệp tĩnh → `/index.html`.<br>`regions`: `["sin1"]`; `functions`: `api/index.js` với `maxDuration` 300.<br>Giữ khóa `git.deploymentEnabled` tắt bản preview cho `feat/*`. |
| Đóng gói máy chủ | **Chốt cách 2** (HLD OQ-76, 14/11/2026): tự gộp bằng esbuild thành một tệp ESM; để ngoài các thư viện native (`argon2`, `better-sqlite3`) và gói tùy chọn (`pg-native`, `bufferutil`, `utf-8-validate`) cho Vercel tự kèm theo `api/index.js`.<br>Lý do: đã thử cách 1 bằng `vercel build` (Vercel CLI 65.16.0) – Vercel dịch TypeScript nhưng giữ các lệnh import không đuôi (`./app`) và mã TypeScript của gói `@chat/shared`, nên khi nạp báo `ERR_MODULE_NOT_FOUND`.<br>Đã kiểm chứng cách 2: `vercel build` tạo function gồm `api/index.js`, `server/dist/vercel.mjs` và thư viện native; nạp function đó với PostgreSQL và Redis thật thì chạy đúng: `/api/health`, đăng ký, đăng nhập, kết nối `/api/socket.io`, gửi và nhận tin. **Chưa** kiểm chứng trên hạ tầng Vercel thật. |
| Thời hạn function | Không đặt `maxDuration` lớn hơn giới hạn của gói. Gói Hobby: kết nối WebSocket đóng sau tối đa 300 giây (HLD ADR-03). |
| Phiên bản Node | Giữ Node.js 22 như `engines` và `.nvmrc` (OQ-67); đặt cùng phiên bản trong cài đặt dự án Vercel. |

### 3.12 Ma trận kiểm thử

Mỗi dòng dưới đây là một test tự động **phải viết**. Cột "Thư mục / tệp" tính từ `server/test/`. Tài liệu này **không** ghi kết quả; kết quả chỉ được ghi vào `12-test-reports.md` sau khi đã chạy thật.

| Test ID | Đối tượng | Kịch bản (rút gọn) | Mong đợi | AC / US | Thư mục / tệp |
|---|---|---|---|---|---|
| T-AUTH-01 | A1 | Đăng ký hợp lệ | 201; `password_hash` bắt đầu bằng `$argon2id$` | AC-FRS01-1, AC-FRS02-2 | api/auth.test.ts |
| T-AUTH-02 | A1 | Đăng ký "AN.NGUYEN" khi đã có "an.nguyen" | 409 `USERNAME_TAKEN`; số tài khoản không đổi | AC-FRS01-2 | api/auth.test.ts |
| T-AUTH-03 | A1 | Tên "an nguyen", "ab"; mật khẩu "abcdefgh", "12345678", "abc1234"; tên hiển thị rỗng | 400, `fields` đúng mã lỗi | AC-FRS01-3, AC-FRS02-1 | api/auth.test.ts |
| T-AUTH-04 | A1 | Gửi 2 yêu cầu đăng ký cùng một tên cùng lúc | Đúng 1 yêu cầu được 201, yêu cầu kia 409 | FRS F-17 | api/auth.test.ts |
| T-AUTH-05 | A2 | Đăng nhập đúng | 200; cookie có `HttpOnly`, `SameSite=Strict`; bảng `sessions` có 1 dòng mới, `token_hash` ≠ chuỗi trong cookie | AC-FRS03-1 | api/auth.test.ts |
| T-AUTH-06 | A2 | Sai mật khẩu; tài khoản không tồn tại | Cả hai đều 401 `INVALID_CREDENTIALS`, cùng nội dung | AC-FRS03-2 | api/auth.test.ts |
| T-AUTH-07 | A3 + A11 | Đăng xuất, rồi dùng lại cookie cũ gọi A11 | 401 `SESSION_INVALID` | AC-FRS03-3, AC-04.2 | api/auth.test.ts |
| T-AUTH-08 | A4 | Phiên hết hạn (đặt `SESSION_TTL_HOURS` rất nhỏ, hoặc giả lập đồng hồ) | 401 | AC-FRS03-4 | api/auth.test.ts |
| T-ME-01 | A6 | Đổi mật khẩu đúng | 204; đăng nhập bằng mật khẩu mới được, mật khẩu cũ thì 401 | AC-FRS04-1 | api/me.test.ts |
| T-ME-02 | A6 | Mật khẩu cũ sai | **400** `WRONG_OLD_PASSWORD` (không phải 401) | AC-FRS04-2 | api/me.test.ts |
| T-ME-03 | A5 | Đổi tên thành "Nguyễn Văn An"; thử tên rỗng; thử tên 51 ký tự | 200, `display_name_search` = "nguyễn văn an"; 400 | AC-FRS05-1 | api/me.test.ts |
| T-USR-01 | A7 | q = "NGUYỄN", "AN.NG", "an" | Có kết quả đúng; không có chính mình; tối đa 20 | AC-FRS06-1, AC-FRS06-2 | api/users.test.ts |
| T-USR-02 | A7 | q = "a"; q = "%"; q = "_" | 400 với "a"; ký tự `%`, `_` được thoát, không trả về tất cả người dùng | AC-FRS06-3 | api/users.test.ts |
| T-USR-03 | A7 | Kiểm tra các trường trong phản hồi | Không có `passwordHash` hay thông tin phiên | AC-07.4 | api/users.test.ts |
| T-CONV-01 | A8 | A mở B hai lần; B mở A | Lần đầu 201, các lần sau 200, cùng một `id` | AC-FRS07-1, AC-FRS07-2 | api/conversations.test.ts |
| T-CONV-02 | A8 | Gửi 2 yêu cầu A mở B cùng lúc | Chỉ có 1 hội thoại | FRS F-17 | api/conversations.test.ts |
| T-CONV-03 | A8 | Mở với chính mình; mở với người không tồn tại | 400 `SELF_CONVERSATION`; 404 `USER_NOT_FOUND` | AC-08.3 | api/conversations.test.ts |
| T-CONV-04 | A9 | C nhắn trước, B nhắn sau | B đứng trước C; `preview` và `lastMessageAt` đúng | AC-FRS10-1 | api/conversations.test.ts |
| T-MSG-01 | A11 | Hội thoại có 120 tin: không tham số, rồi `before` 2 lần | 50 + 50 + 20 tin, `hasMore` lần lượt true, true, false; không trùng tin nào | AC-FRS09-1, AC-FRS09-2 | api/conversations.test.ts |
| T-MSG-02 | A11 | `limit=51`; gửi cả `before` và `after` | 400 | – | api/conversations.test.ts |
| T-MSG-03 | A11 | `after = id`, sau khi có 3 tin mới | Trả đúng 3 tin, xếp tăng dần | UC-18 | api/conversations.test.ts |
| T-WS-01 | `message:send` | A gửi tin 2 dòng có dấu "ắ ặ ỗ ữ ỹ Đ" | ack `ok: true`; B nhận `message:new` với nội dung giống hệt | AC-FRS08-1 | realtime/message.test.ts |
| T-WS-02 | `message:send` | Tin 5.000 ký tự; 5.001 ký tự; tin chỉ có khoảng trắng; tin có emoji (đếm theo code point) | ok; `MESSAGE_TOO_LONG`; `MESSAGE_EMPTY`; đếm đúng | AC-FRS08-3 | realtime/message.test.ts |
| T-WS-03 | `message:send` | Gửi 2 lần cùng một `clientMessageId` | Chỉ có 1 dòng trong CSDL; lần 2 trả `duplicate: true`; B chỉ nhận 1 `message:new` | AC-FRS17-2, AC-28.2 | realtime/message.test.ts |
| T-WS-04 | `message:send` | Chuỗi `<b>xin chào</b>` | Lưu và gửi đi nguyên văn | AC-FRS08-4 | realtime/message.test.ts |
| T-WS-05 | Bắt tay | Không có cookie; cookie đã đăng xuất; `Origin` lạ | `connect_error` với `SESSION_INVALID` hoặc `ORIGIN_NOT_ALLOWED` | NFR-03 | realtime/session.test.ts |
| T-WS-06 | A3 + `session:ended` | Socket đang mở rồi đăng xuất | Nhận `session:ended` với `reason: logout`, sau đó bị ngắt kết nối | AC-FRS03-3 | realtime/session.test.ts |
| T-WS-07 | Hết hạn | Phiên có hạn rất ngắn | Nhận `session:ended` với `reason: expired`, sau đó bị ngắt kết nối | AC-FRS03-4 | realtime/session.test.ts |
| T-WS-08 | Kết nối lại | Ngắt rồi kết nối lại; trong lúc ngắt có 2 tin mới | Tải bù bằng `after` đủ 2 tin | AC-FRS17-1 | realtime/reconnect.test.ts |
| T-WS-09 | Kênh truyền | Thử kết nối bằng `transports: ['polling']` | Bị từ chối, vì chỉ chấp nhận WebSocket | HLD ADR-03 | realtime/session.test.ts |
| T-UNR-01 | `unread:update`, A9 | A gửi 3 tin cho B | B nhận `unread: 3`, `totalUnread: 3`; A9 trả `unread: 3` | AC-FRS15-1 | api/read.test.ts |
| T-UNR-02 | A12 | B đánh dấu đã đọc tới tin mới nhất, rồi gửi một mốc cũ hơn | Lần đầu `unread: 0`; mốc không lùi | AC-FRS15-2, UC-11 2a | api/read.test.ts |
| T-UNR-03 | Đếm | 150 tin chưa đọc; tin của chính mình; tin hệ thống | `unread` = 100; tin của mình và tin hệ thống không được đếm | SRS TB-01 R3, R5 | unit/unread.test.ts |
| T-UNR-04 | A12 | `lastReadMessageId` thuộc hội thoại khác | 400 `INVALID_READ_CURSOR` | UC-11 E1 | api/read.test.ts |
| T-UNR-05 | A15, A9, A11 | (a) Nhóm đã có 10 tin, trưởng nhóm thêm D; (b) nhóm vừa tạo, chưa có tin, trưởng nhóm thêm D | (a) A9 của D trả `unread: 0`, A11 của D trả đủ 10 tin cũ; tin hệ thống `member_added` không làm tăng `unread`. (b) A15 trả 201, mốc của D = 0 | AC-FRS15-4, AC-TB01-4 | api/read.test.ts |
| T-GRP-01 | A13 | Tạo nhóm với B và C; chỉ có B; tên rỗng; danh sách có chính mình | 201 với role owner; 400 `GROUP_MIN_MEMBERS`; 400 `GROUP_NAME_INVALID`; 400 | AC-FRS11-1, 2, 3 | api/groups.test.ts |
| T-GRP-02 | A15 | Trưởng nhóm thêm D; thêm D lần nữa | 201, có tin `member_added`, D nhận `conversation:updated`; 409 | AC-FRS13-1 | realtime/group-events.test.ts |
| T-GRP-03 | A16 | Xóa D; sau đó D gọi A11 | 204, có tin `member_removed`, D nhận `conversation:removed`; D gọi A11 nhận 404 | AC-FRS13-2, AC-19.2 | realtime/group-events.test.ts |
| T-GRP-04 | A14–A16 | Thành viên thường gọi đổi tên, thêm, xóa | 403 `NOT_GROUP_OWNER`; dữ liệu không đổi | AC-FRS13-3 | api/groups.test.ts |
| T-GRP-05 | A17 | B rời nhóm; trưởng nhóm gọi rời nhóm | 204, có tin `member_left`; 403 `OWNER_CANNOT_LEAVE` | AC-FRS13-4, AC-20.3 | api/groups.test.ts |
| T-GRP-06 | Kịch bản 4 sự kiện | Thêm, xóa, rời, đổi tên | Đúng 4 tin hệ thống, đúng thứ tự; không tăng `unread` | AC-FRS14-1, 3 | realtime/group-events.test.ts |
| T-GRP-07 | Giao dịch | Giả lập lỗi khi đang INSERT tin hệ thống | Thay đổi thành viên bị hủy theo | UC U-07 | api/groups.test.ts |
| T-SEC-01 | A10, A11, A12 | Tài khoản E (ngoài cuộc) gọi vào hội thoại 1-1 A–B | 404, phản hồi giống hệt khi gọi với id không tồn tại | **AT-06**, AC-FRS16-1 | security/outsider.test.ts |
| T-SEC-02 | `message:send` | E gửi tin vào hội thoại A–B | ack `CONVERSATION_NOT_FOUND`; CSDL không có thêm dòng nào | AT-06 | security/outsider.test.ts |
| T-SEC-03 | Phát sự kiện | A và B nhắn nhau trong khi E đang kết nối | E không nhận được `message:new` hay `unread:update` nào | AT-06 | security/outsider.test.ts |
| T-SEC-04 | A14–A17 | E gọi các API nhóm vào nhóm mà E không thuộc | 404 (không phải 403) | SRS GR-03 | security/outsider.test.ts |
| T-SEC-05 | `message:send` | Payload có thêm `senderId` của người khác | Tin được lưu với `sender_id` là chính người gửi | AP-11, HLD G-03 | security/outsider.test.ts |
| T-SEC-06 | Nhật ký | Sau khi chạy T-SEC-01, T-SEC-02 | Nhật ký có dòng `access_denied`; không chứa nội dung tin, mật khẩu hay chuỗi phiên | UC U-08, HLD G-06 | security/outsider.test.ts |
| T-DB-01 | Khởi động | `DATABASE_URL=:memory:` khi `NODE_ENV=production` | Máy chủ báo lỗi và dừng | NFR-07 | unit/config.test.ts |
| T-DB-02 | Lưu bền | Ghi 10 tin, đóng rồi mở lại tệp SQLite | Vẫn đủ 10 tin | AC-12.1 | api/persistence.test.ts |
| T-PG-01 | Migration PostgreSQL | Chạy `migrations/postgres/001_init.sql` trên CSDL trống, chạy lại lần hai | Tạo đủ 6 bảng và bảng `schema_migrations`; lần hai không làm gì | HLD ADR-01 | unit/migrate.test.ts |
| T-PG-02 | Bộ tích hợp trên PostgreSQL | Chạy toàn bộ thư mục `api/`, `realtime/`, `security/` với `TEST_DATABASE_URL` | Kết quả giống hệt khi chạy trên SQLite | HLD mục 3.12 | (cả ba thư mục, mục 3.12.1) |
| T-PG-03 | Ghi đồng thời trên PostgreSQL | Hai yêu cầu cùng lúc: (a) A mở B; (b) trưởng nhóm xóa D trong khi D gửi tin | (a) Chỉ 1 hội thoại; (b) hoặc tin được lưu trước khi D bị xóa, hoặc bị từ chối `CONVERSATION_NOT_FOUND`; không có tin của người không còn là thành viên | FRS F-17; mục 3.10.2 D-04, D-05 | api/concurrency.test.ts |
| T-RT-01 | Redis adapter | Hai máy chủ dùng chung Redis; A kết nối máy chủ 1, B kết nối máy chủ 2; A gửi tin cho B | B nhận `message:new` và `unread:update` | HLD ADR-03 (6) | realtime/multi-instance.test.ts |
| T-RT-02 | Redis adapter | Như T-RT-01; B gọi đăng xuất qua máy chủ 1 trong khi socket của B nằm ở máy chủ 2 | Socket của B nhận `session:ended` (`reason: logout`) rồi bị ngắt | AC-FRS03-3 | realtime/multi-instance.test.ts |
| T-RT-03 | Redis adapter | Như T-RT-01; trưởng nhóm xóa D, socket của D nằm ở máy chủ khác | D nhận `conversation:removed`; không nhận tin nào của nhóm sau đó | AC-FRS13-2 | realtime/multi-instance.test.ts |
| T-RT-04 | Đường dẫn | Kết nối tới `/socket.io` (đường dẫn cũ) | Không kết nối được; `/api/socket.io` kết nối được | Mục 3.5.1 | realtime/session.test.ts |
| T-E2E-01 đến 06 | Playwright | Kịch bản AT-01 đến AT-06 | Theo PDF mục 5 | US-27 | `e2e/at01…at06.spec.ts` |

Các kiểm thử **thủ công** (Safari và Edge thật, 3 độ rộng màn hình, đo thời gian NFR-05 và NFR-06) theo HLD mục 3.12 và `11-test-cases.md`. Trên Vercel còn phải kiểm chứng bằng tay: bắt tay `wss://` trên bản production, và tự nối lại khi function chạm thời hạn (mở hội thoại, chờ hơn 5 phút, gửi tin) [HLD mục 3.12].

#### 3.12.1 Chạy kiểm thử trên PostgreSQL và với Redis [QĐ-VERCEL]

- `npm test` mặc định vẫn chạy trên SQLite `:memory:`, không cần Redis, để ai cũng chạy được.
- Có biến `TEST_DATABASE_URL` (PostgreSQL) thì `helpers/testDb.ts` dùng PostgreSQL: mỗi tệp test tạo một schema riêng, chạy migration PostgreSQL, xóa schema khi xong. **Không** trỏ biến này vào CSDL demo trên Vercel.
- Có biến `TEST_REDIS_URL` thì chạy thêm `realtime/multi-instance.test.ts` (T-RT-01 đến T-RT-03); không có thì bỏ qua và ghi rõ "skipped".
- Nơi lấy PostgreSQL và Redis để kiểm thử: xem OQ-77.

### 3.13 NOT MVP

Bản thiết kế này **không** có API hay sự kiện cho:

- trạng thái tin nhắn (CH-04);
- trạng thái online (CH-05);
- số người đã xem (NH-05);
- thông báo của trình duyệt (TB-03);
- quản trị (QT-01, QT-02);
- emoji, reaction, file, ảnh, trả lời trích dẫn, chỉ báo đang gõ (TN-01 đến TN-07);
- email và quên mật khẩu (TK-07 đến TK-11);
- sửa, thu hồi và gỡ tin (TN-10 đến TN-14) trong hội thoại 1-1 và nhóm thường. **Ngoại lệ:** gỡ tin (TN-12) trong nhóm ẩn danh có ở API B7, B8 (mục 3.14) [QĐ-AD].

Nếu có ai thêm các sự kiện như `typing`, `presence`, `message:read-by` thì vi phạm quy tắc HLD G-05.

### 3.14 Phần mở rộng AD – Nhóm chat ẩn danh (Could) [QĐ-AD]

Nguồn: SRS mục 3.9 (R-AD-xx), FRS mục 3.6, 3.8–3.11, ERD mục 3.11, DFD mục 3.9, HLD ADR-06, ADR-07. Phần này **không** sửa API, sự kiện, bảng hay mã lỗi nào của MVP (mục 3.1 đến 3.13). Mã lập trình theo các giai đoạn GĐ2 đến GĐ5 (`05-user-stories.md` mục 3.11).

#### 3.14.1 Tệp mới và tệp sửa

| Tệp | Mới / sửa | Nội dung | Giai đoạn |
|---|---|---|---|
| `shared/src/anon.ts` | Mới | `FRUIT_ALIASES`, hằng số mục 3.14.2, `aliasFromCode()`, `aliasLabel()`, lược đồ zod mục 3.14.3, kiểu DTO và payload sự kiện mục 3.14.4–3.14.5 | GĐ2 |
| `shared/src/index.ts` | Sửa | Xuất lại `anon.ts` | GĐ2 |
| `shared/src/errors.ts` | Sửa | Thêm 8 mã lỗi `ANON_*` (mục 3.14.6) | GĐ2 |
| `shared/src/messages.ts` | Sửa | Thêm E-AD, I-AD, S-AD, C-AD **chép nguyên văn** FRS mục 3.6 (HLD G-04) | GĐ2 |
| `server/src/storage/migrations/sqlite/002_anon.sql` | Mới | Mục 3.14.7. **Không sửa** `001_init.sql` | GĐ2 |
| `server/src/storage/migrations/postgres/002_anon.sql` | Mới | Mục 3.14.7 | GĐ2 |
| `server/src/storage/schema.ts` | Sửa | Kiểu bảng `anon_*` cho query builder | GĐ2 |
| `server/src/storage/repositories/anon.repo.ts` | Mới | **Mọi** câu SQL của AD (HLD G-01) | GĐ2–GĐ4 |
| `server/src/context.ts` | Sửa | Thêm `repos.anon` | GĐ2 |
| `server/src/config.ts` | Sửa | Đọc `ANON_MESSAGE_TTL_SECONDS` (mục 3.14.2) → `config.anonMessageTtlSeconds` | GĐ2 |
| `server/src/modules/anon/anon.service.ts` | Mới | Nghiệp vụ AD; `assertAnonMember()`, `assertAnonOwner()` | GĐ3–GĐ4 |
| `server/src/modules/anon/aliases.ts` | Mới | Chọn biệt danh ngẫu nhiên (mục 3.14.9.2); nhận danh sách quả làm tham số để test được R-AD-11a | GĐ2–GĐ3 |
| `server/src/modules/anon/purge.ts` | Mới | `purgeExpired(ctx)` và `startAnonPurgeTimer(ctx)` (ADR-06) | GĐ4 |
| `server/src/http/routes/anon.routes.ts` | Mới | B1 đến B19; dùng lại `requireSession` | GĐ3–GĐ4 |
| `server/src/app.ts` | Sửa | Gắn `/api/anon-groups`, `/api/anon-invites` **trước** dòng `app.use('/api', apiNotFound)` | GĐ3 |
| `server/src/realtime/handlers/anon.handler.ts` | Mới | `anon:send` (theo mẫu `message.handler.ts`) | GĐ4 |
| `server/src/index.ts` | Sửa | Gọi `startAnonPurgeTimer()` sau khi `listen`; dừng hẹn giờ trong `shutdown()` (ADR-06) | GĐ4 |
| `client/src/…` | Mới / sửa | SCR-10 đến SCR-17 (`10-ui-ux.md` mục 3.16) | GĐ5 |
| `server/test/…`, `shared/test/…`, `client/src/…test.tsx` | Mới | T-AD-xx (mục 3.14.10) | GĐ2–GĐ5 |

**Không sửa** (ràng buộc của nhiệm vụ AD): `vercel.json`, `api/index.js`, `scripts/build-vercel-function.mjs`, `server/src/vercel.ts`. Vì bộ hẹn giờ chỉ khởi động trong `index.ts`, trên Vercel và trong test (`server/test/helpers/testServer.ts` dựng máy chủ qua `server.ts`) **không** có bộ hẹn giờ.

#### 3.14.2 Hằng số và cấu hình

Đặt trong `shared/src/anon.ts`, dùng chung cho giao diện và máy chủ.

| Hằng số | Giá trị | Quy tắc |
|---|---|---|
| `ANON_MAX_MEMBERS` | 50 | R-AD-09 |
| `ANON_INVITE_TTL_DAYS` | 7 | R-AD-10 |
| `ANON_MESSAGE_TTL_SECONDS_DEFAULT` | 900 | R-AD-17 |
| `ANON_GROUP_NAME_MAX` | 100 | R-AD-01 |
| `ANON_MESSAGE_MAX_LENGTH` | 2000 | R-AD-16 |
| `ANON_SYSTEM_MESSAGE_MAX_LENGTH` | 200 | ERD 3.11.4 |
| `ANON_RATE_LIMIT_COUNT` | 10 | R-AD-21 |
| `ANON_RATE_LIMIT_WINDOW_SECONDS` | 60 | R-AD-21 |
| `ANON_PAGE_SIZE` | 50 | R-AD-16a |
| `ANON_PURGE_INTERVAL_MS` | 30000 | R-AD-19b (chỉ máy chủ dùng) |
| `ANON_ALIAS_CODE_MAX` | 40 | ERD 3.11.4 |

**Biến môi trường mới** (thêm vào bảng mục 3.11 và `.env.example`):

| Biến | Bắt buộc | Mặc định trong mẫu | Ý nghĩa | Nguồn |
|---|---|---|---|---|
| `ANON_MESSAGE_TTL_SECONDS` | Không | (để trống, dòng ghi chú) | Số nguyên 10–86400. **Chỉ** có hiệu lực khi `NODE_ENV` ≠ `production`; ở `production` máy chủ bỏ qua giá trị này, dùng 900 và ghi một dòng nhật ký `anon_ttl_override_ignored` (không kèm giá trị). Dùng để demo, ví dụ `60`. Không khai báo trên Vercel. | R-AD-17 |

**Danh sách quả `FRUIT_ALIASES`** (63 mục; `emoji: null` nghĩa là không có emoji riêng, giao diện hiện chữ cái đầu trên nền màu theo mã – R-AD-11):

| # | code | name | emoji | # | code | name | emoji |
|---|---|---|---|---|---|---|---|
| 1 | `xoai` | Xoài | 🥭 | 33 | `du-du` | Đu đủ | – |
| 2 | `chuoi` | Chuối | 🍌 | 34 | `luu` | Lựu | – |
| 3 | `dua-hau` | Dưa hấu | 🍉 | 35 | `me` | Me | – |
| 4 | `dua` | Dứa | 🍍 | 36 | `sau` | Sấu | – |
| 5 | `nho` | Nho | 🍇 | 37 | `coc` | Cóc | – |
| 6 | `cam` | Cam | 🍊 | 38 | `chanh-day` | Chanh dây | – |
| 7 | `chanh` | Chanh | 🍋 | 39 | `quyt` | Quýt | – |
| 8 | `tao` | Táo | 🍎 | 40 | `hong` | Hồng | – |
| 9 | `le` | Lê | 🍐 | 41 | `tao-meo` | Táo mèo | – |
| 10 | `dao` | Đào | 🍑 | 42 | `dau-tam` | Dâu tằm | – |
| 11 | `dau-tay` | Dâu tây | 🍓 | 43 | `roi` | Roi | – |
| 12 | `kiwi` | Kiwi | 🥝 | 44 | `bon-bon` | Bòn bon | – |
| 13 | `dua-luoi` | Dưa lưới | 🍈 | 45 | `mang-cau` | Mãng cầu | – |
| 14 | `anh-dao` | Anh đào | 🍒 | 46 | `thanh-tra` | Thanh trà | – |
| 15 | `dua-xiem` | Dừa | 🥥 | 47 | `chay` | Chay | – |
| 16 | `bo` | Bơ | 🥑 | 48 | `dau-da` | Dâu da | – |
| 17 | `viet-quat` | Việt quất | 🫐 | 49 | `sung` | Sung | – |
| 18 | `tao-xanh` | Táo xanh | 🍏 | 50 | `tac` | Tắc | – |
| 19 | `thanh-long` | Thanh long | – | 51 | `thi` | Thị | – |
| 20 | `sau-rieng` | Sầu riêng | – | 52 | `binh-bat` | Bình bát | – |
| 21 | `mang-cut` | Măng cụt | – | 53 | `dua-gang` | Dưa gang | – |
| 22 | `chom-chom` | Chôm chôm | – | 54 | `dua-le` | Dưa lê | – |
| 23 | `vai` | Vải | – | 55 | `le-ki-ma` | Lê ki ma | – |
| 24 | `nhan` | Nhãn | – | 56 | `cam-sanh` | Cam sành | – |
| 25 | `buoi` | Bưởi | – | 57 | `so-ri` | Sơ ri | – |
| 26 | `oi` | Ổi | – | 58 | `mo` | Mơ | – |
| 27 | `mit` | Mít | – | 59 | `bua` | Bứa | – |
| 28 | `na` | Na | – | 60 | `gac` | Gấc | – |
| 29 | `khe` | Khế | – | 61 | `ca-chua` | Cà chua | 🍅 |
| 30 | `vu-sua` | Vú sữa | – | 62 | `cha-la` | Chà là | – |
| 31 | `hong-xiem` | Hồng xiêm | – | 63 | `o-liu` | Ô liu | 🫒 |
| 32 | `man` | Mận | – | | | | |

Quy tắc của danh sách (kiểm bằng test T-AD-18): mã duy nhất, chỉ gồm `a-z`, chữ số và `-`, dài ≤ 30, **không** kết thúc bằng `-<số>` (dành cho biệt danh có số – R-AD-11a); tên duy nhất. Biệt danh có số: mã `<code>-<n>`, tên `<name> <n>`, emoji như quả gốc; `aliasFromCode()` tách hậu tố số để tra quả gốc. Màu nền ảnh chữ cái lấy từ bảng màu avatar của `10-ui-ux.md` theo `hash(code) mod số màu`.

#### 3.14.3 Kiểm tra dữ liệu (zod, `shared/src/anon.ts`)

| Lược đồ | Quy tắc | Lỗi |
|---|---|---|
| `anonGroupNameSchema` | Chuẩn hóa NFC, bỏ khoảng trắng hai đầu, đếm theo code point, 1–100 | `GROUP_NAME_INVALID` (E-NH01-01) |
| `anonMessageContentSchema` | Chuẩn hóa NFC; bỏ khoảng trắng hai đầu; rỗng → `MESSAGE_EMPTY`; > 2.000 code point → `ANON_MESSAGE_TOO_LONG`; chặn `\u0000` như mục 3.3. **Lưu bản đã bỏ khoảng trắng hai đầu**, giữ xuống dòng bên trong [TK]. | Như cột trái |
| `clientMsgIdSchema` | Chuỗi 1–64 ký tự `[A-Za-z0-9_-]` (trình duyệt tạo UUID) | `VALIDATION_ERROR` |
| `anonInviteBodySchema` | `{ userId: số nguyên dương }` | `VALIDATION_ERROR` |
| `anonTransferBodySchema` | `{ alias: chuỗi khớp ^[a-z0-9-]{1,40}$, leave: boolean }` | `VALIDATION_ERROR` |
| `anonAliasParamSchema` | Như `alias` ở trên | Sai mẫu → 404 `CONVERSATION_NOT_FOUND` (không lộ khác biệt) |
| Tham số `:id`, `:inviteId`, `:msgId` | Số nguyên dương; sai → 404 `CONVERSATION_NOT_FOUND` | – |
| `anonMessagesQuerySchema` | `before`, `after`: số nguyên dương, không gửi cả hai; không nhận `limit` (cố định 50) | `VALIDATION_ERROR` |

#### 3.14.4 REST API

Quyền: **Phiên** = cần phiên; **TV** = thành viên hiện tại của nhóm ẩn danh (`assertAnonMember`); **TN** = trưởng nhóm (`assertAnonOwner`, luôn kiểm tra **sau** TV); **NĐM** = người được mời của lời mời. Mọi API có `:id` chạy **lớp (a) của ADR-06** (xóa tin hết hạn của nhóm) ngay sau khi qua TV.

| # | Method | Path | Mô tả | Quyền | Mã yêu cầu | AP |
|---|---|---|---|---|---|---|
| B1 | POST | `/api/anon-groups` | Tạo nhóm | Phiên | AD-01, AD-03 | AP-AD-01 |
| B2 | GET | `/api/anon-groups` | Danh sách nhóm của tôi | Phiên | AD-01 | AP-AD-01 |
| B3 | GET | `/api/anon-groups/:id` | Thông tin nhóm: `myRole`, `myAlias`, danh sách biệt danh | Phiên + TV | AD-03 | AP-AD-02 |
| B4 | DELETE | `/api/anon-groups/:id` | Giải tán | Phiên + TV + TN | AD-06 | AP-AD-03 |
| B5 | GET | `/api/anon-groups/:id/messages?after=&before=` | Tin còn hạn, 50 tin mỗi lần | Phiên + TV | AD-04 | AP-AD-02 |
| B6 | POST | `/api/anon-groups/:id/messages` | Gửi tin (ngoại lệ HLD 3.4.1) | Phiên + TV | AD-04 | AP-AD-02, AP-AD-09 |
| B7 | DELETE | `/api/anon-groups/:id/messages/:msgId` | Xóa một tin | Phiên + TV + TN | AD-05 (TN-12) | AP-AD-03, AP-AD-06 |
| B8 | DELETE | `/api/anon-groups/:id/messages` | Xóa toàn bộ hội thoại | Phiên + TV + TN | AD-05 | AP-AD-03 |
| B9 | POST | `/api/anon-groups/:id/invites` | Mời (trưởng nhóm) hoặc đề xuất (thành viên) | Phiên + TV | AD-02 | AP-AD-02 |
| B10 | GET | `/api/anon-groups/:id/invites` | Lời mời đang chờ của nhóm | Phiên + TV + TN | AD-02 | AP-AD-03, AP-AD-08 |
| B11 | POST | `/api/anon-groups/:id/invites/:inviteId/approve` | Duyệt | Phiên + TV + TN | AD-02 | AP-AD-03, AP-AD-06 |
| B12 | POST | `/api/anon-groups/:id/invites/:inviteId/reject` | Từ chối yêu cầu | Phiên + TV + TN | AD-02 | AP-AD-03, AP-AD-06 |
| B13 | DELETE | `/api/anon-groups/:id/invites/:inviteId` | Hủy lời mời đang chờ | Phiên + TV + TN | AD-02 | AP-AD-03, AP-AD-06 |
| B14 | DELETE | `/api/anon-groups/:id/members/:alias` | Xóa thành viên theo biệt danh | Phiên + TV + TN | AD-05 | AP-AD-03, AP-AD-05, AP-AD-06 |
| B15 | POST | `/api/anon-groups/:id/transfer-owner` | Chuyển quyền, có hoặc không rời | Phiên + TV + TN | AD-06 | AP-AD-03 |
| B16 | POST | `/api/anon-groups/:id/leave` | Rời nhóm (thành viên thường) | Phiên + TV | AD-06 | AP-AD-05 |
| B17 | GET | `/api/anon-invites` | Lời mời đang chờ **tôi** đồng ý | Phiên | AD-02 | AP-AD-01 |
| B18 | POST | `/api/anon-invites/:inviteId/accept` | Đồng ý | Phiên + NĐM | AD-02, AD-03 | AP-AD-04 |
| B19 | POST | `/api/anon-invites/:inviteId/decline` | Từ chối | Phiên + NĐM | AD-02 | AP-AD-04 |

**Kiểu dữ liệu trả về** (camelCase, C-02; **không** có trường nào chứa `userId`, `username`, `displayName` của người khác, trừ `invitee.displayName` ở B10, B11 – R-AD-08, R-AD-14):

```ts
type AnonAlias = { code: string; name: string; emoji: string | null };
type AnonGroupSummary = { id: number; name: string; myRole: 'owner' | 'member'; myAlias: AnonAlias };
type AnonGroupDetail = {
  group: { id: number; name: string; memberCount: number; maxMembers: 50 };
  myRole: 'owner' | 'member';
  myAlias: AnonAlias;
  aliases: AnonAlias[];          // mọi thành viên hiện tại, xếp theo name, so sánh 'vi' (R-AD-14a); không có role
  pendingCount?: number;         // chỉ có khi myRole = 'owner': số lời mời pending_owner còn hạn
  messageTtlSeconds: number;     // để giao diện điền {thời gian tự xóa}
  serverNow: string;             // giờ máy chủ, để giao diện bù lệch đồng hồ (FRS RR-AD-07)
};
type AnonMessageDTO = {
  id: number; groupId: number; type: 'text' | 'system'; content: string;
  alias: AnonAlias | null;       // null với tin hệ thống; biệt danh lúc gửi (R-AD-26)
  mine: boolean;                 // sender_id = người nhận; luôn false với tin hệ thống
  createdAt: string; expiresAt: string;
};
type AnonInviteForMe = { id: number; groupName: string; expiresAt: string };   // R-AD-07: không có người mời
type AnonInviteForOwner = {
  id: number; status: 'pending_owner' | 'pending_invitee'; expiresAt: string;
  invitee: { displayName: string };                                           // R-AD-08; không có người đề xuất (R-AD-08a)
};
```

**Đặc tả từng API**

| API | Request | Thành công | Lỗi | Xử lý |
|---|---|---|---|---|
| B1 | `{ "name": "Hội trà chiều" }` | 201 `{ "groupId": 7, "groupName": "Hội trà chiều", "myAlias": { "code": "dua-hau", "name": "Dưa hấu", "emoji": "🍉" } }` | 400 `GROUP_NAME_INVALID` | Mục 3.14.9.1 |
| B2 | – | 200 `{ "items": AnonGroupSummary[] }`, xếp theo `name` | – | Chỉ nhóm có dòng `anon_members` của tôi (R-AD-02) |
| B3 | – | 200 `AnonGroupDetail` | 404 `CONVERSATION_NOT_FOUND` | – |
| B4 | – | 204 | 403 `ANON_NOT_OWNER`; 404 | Mục 3.14.9.7 |
| B5 | `?before=<id>` hoặc `?after=<id>` | 200 `{ "items": AnonMessageDTO[], "hasMore": true, "nextBefore": 71, "serverNow": "…" }`; `items` tăng dần theo id; chỉ tin `expires_at > now` | 400 `VALIDATION_ERROR`; 404 | Như mục 3.7.3, thêm điều kiện hạn (ERD QA2) |
| B6 | `{ "content": "…", "clientMsgId": "…" }` | 201 `{ "message": AnonMessageDTO, "duplicate": false }`; trùng `clientMsgId` → 200 với `"duplicate": true` | 400 `MESSAGE_EMPTY`, `ANON_MESSAGE_TOO_LONG`, `VALIDATION_ERROR`; 404; 429 `ANON_RATE_LIMITED` | Mục 3.14.9.3 (dùng chung với `anon:send`) |
| B7 | – | 204 | 403 `ANON_NOT_OWNER`; 404 (tin không thuộc nhóm hoặc đã hết hạn) | Xóa dòng; phát `anon:message_deleted` |
| B8 | – | 204 | 403; 404 | Một giao dịch: xóa mọi tin của nhóm, thêm tin hệ thống S-AD-05; phát `anon:messages_cleared` rồi `anon:message_new` |
| B9 | `{ "userId": 15 }` | Trưởng nhóm: 201 `{ "invite": AnonInviteForOwner }`. Thành viên thường: **luôn** 202 `{ "result": "proposed" }` (R-AD-06a) | 404 `MEMBER_NOT_FOUND` (người được chọn không tồn tại); chỉ với trưởng nhóm: 409 `ANON_ALREADY_MEMBER`, `ANON_INVITE_PENDING`, `ANON_GROUP_FULL`; 404 | Mục 3.14.9.4 |
| B10 | – | 200 `{ "items": AnonInviteForOwner[] }`: chỉ `pending_owner`, `pending_invitee` còn hạn (R-AD-08a) | 403; 404 | – |
| B11 | – | 200 `{ "invite": AnonInviteForOwner }` (đã là `pending_invitee`, hạn mới) | 409 `ANON_GROUP_FULL`; 403; 404 (không ở `pending_owner` hoặc hết hạn) | Mục 3.14.9.4 |
| B12 | – | 204 | 403; 404 | `pending_owner` → `rejected`, `decided_at` |
| B13 | – | 204 | 403; 404 | `pending_owner` hoặc `pending_invitee` → `cancelled`, `decided_at` |
| B14 | – | 204 | 403 `ANON_NOT_OWNER`; 403 `ANON_OWNER_MUST_TRANSFER` (biệt danh của chính mình); 404 | Mục 3.14.9.6 |
| B15 | `{ "alias": "chuoi", "leave": true }` | 200 `{ "left": true }` hoặc `{ "left": false, "myRole": "member" }` | 400 `ANON_TRANSFER_TARGET_INVALID`; 403; 404 | Mục 3.14.9.7 |
| B16 | – | 204 | 403 `ANON_OWNER_MUST_TRANSFER`; 404 | Mục 3.14.9.6 |
| B17 | – | 200 `{ "items": AnonInviteForMe[] }` (chỉ `pending_invitee` còn hạn, gửi tới tôi) | – | – |
| B18 | – | 200 `{ "groupId": 7, "groupName": "Hội trà chiều", "myAlias": AnonAlias }` | 409 `ANON_GROUP_FULL`; 404 | Mục 3.14.9.5 |
| B19 | – | 204 | 404 | `pending_invitee` → `declined` |

#### 3.14.5 Sự kiện Socket.IO của AD

Mọi sự kiện máy chủ → trình duyệt gửi bằng `ctx.realtime.emitToUser(userId, …)` tới phòng `user:<id>`; **không** có phòng theo nhóm (HLD ADR-03, ADR-07). Danh sách người nhận lấy từ `anon_members` **tại thời điểm phát**.

| Sự kiện | Chiều | Gửi tới | Payload | Ack | Quy tắc |
|---|---|---|---|---|---|
| `anon:send` | Trình duyệt → máy chủ | – | `{ groupId: number, content: string, clientMsgId: string }` | Có | R-AD-21, R-AD-22 |
| `anon:message_new` | Máy chủ → trình duyệt | Từng thành viên hiện tại, kể cả các tab khác của người gửi | `{ groupId, message: AnonMessageDTO }`, dựng **riêng** cho từng người để đặt `mine` | Không | R-AD-14, R-AD-22 |
| `anon:message_deleted` | Máy chủ → trình duyệt | Từng thành viên hiện tại | `{ groupId, messageId }` | Không | R-AD-24 |
| `anon:messages_cleared` | Máy chủ → trình duyệt | Từng thành viên hiện tại | `{ groupId }`; ngay sau đó là `anon:message_new` với tin S-AD-05 | Không | R-AD-25 |
| `anon:messages_expired` | Máy chủ → trình duyệt | Thành viên hiện tại của từng nhóm có tin bị bộ hẹn giờ xóa | `{ groupId, messageIds: number[] }` | Không | R-AD-19b |
| `anon:member_changed` | Máy chủ → trình duyệt | Từng thành viên hiện tại | `{ groupId, aliases: AnonAlias[], memberCount }` (không có vai trò) | Không | R-AD-13, R-AD-14a |
| `anon:group_dissolved` | Máy chủ → trình duyệt | Mọi người là thành viên ngay trước khi giải tán | `{ groupId, groupName }` | Không | R-AD-29b |
| `anon:removed` | Máy chủ → trình duyệt | **Chỉ** người bị xóa, hoặc người vừa rời (mọi tab) | `{ groupId, reason: 'removed' \| 'left' }` – không kèm nội dung | Không | R-AD-26, R-AD-28 |
| `anon:owner_granted` | Máy chủ → trình duyệt | **Chỉ** người nhận quyền | `{ groupId }` | Không | R-AD-32 |
| `anon:invite_new` | Máy chủ → trình duyệt | **Chỉ** người được mời (`kind: 'invite'`), hoặc trưởng nhóm khi có yêu cầu chờ duyệt (`kind: 'approval'`) | `{ kind: 'invite', invite: AnonInviteForMe }` hoặc `{ kind: 'approval', groupId, pendingCount }` | Không | R-AD-03, R-AD-04, R-AD-07 |

**Ack của `anon:send`:**

```ts
type AnonSendAck =
  | { ok: true; message: AnonMessageDTO; duplicate: boolean }
  | { ok: false; error: { code: 'VALIDATION_ERROR' | 'MESSAGE_EMPTY' | 'ANON_MESSAGE_TOO_LONG'
                               | 'CONVERSATION_NOT_FOUND' | 'ANON_RATE_LIMITED' | 'SESSION_INVALID'
                               | 'INTERNAL_ERROR';
                         messageKey: string | null } };
```

Xử lý phía trình duyệt như `message:send` (mục 3.5.2): chờ ack 10 giây, "Gửi lỗi" + "Gửi lại" với cùng `clientMsgId`. Trình duyệt tải lại B17 khi mở SCR-12 và sau mỗi lần kết nối lại; tải lại B3, B5 (`after`) của nhóm đang mở sau khi kết nối lại (như mục 3.8.4).

#### 3.14.6 Mã lỗi máy của AD

Thêm vào `ERROR_CODES` (`shared/src/errors.ts`) và mục 3.4.3. Câu chữ ở FRS mục 3.6.

| Code | HTTP | messageKey | Dùng ở |
|---|---|---|---|
| `ANON_ALREADY_MEMBER` | 409 | E-AD02-01 | B9 (chỉ trưởng nhóm) |
| `ANON_INVITE_PENDING` | 409 | E-AD02-02 | B9 (chỉ trưởng nhóm) |
| `ANON_GROUP_FULL` | 409 | E-AD02-03 | B9 (chỉ trưởng nhóm), B11, B18 |
| `ANON_RATE_LIMITED` | 429 | E-AD04-01 | B6, `anon:send` |
| `ANON_MESSAGE_TOO_LONG` | 400 | E-AD04-02 | B6, `anon:send` |
| `ANON_NOT_OWNER` | 403 | E-AD05-01 | B4, B7, B8, B10 đến B15 |
| `ANON_OWNER_MUST_TRANSFER` | 403 | E-AD06-01 | B14 (biệt danh của chính mình), B16 |
| `ANON_TRANSFER_TARGET_INVALID` | 400 | E-AD06-02 | B15 |

Mã dùng lại, **không đổi**: `CONVERSATION_NOT_FOUND` (404, E-CH02-03) cho mọi trường hợp không phải thành viên, nhóm không tồn tại, lời mời/tin/biệt danh không thuộc nhóm (GR-AD-01; LLD C-06); `GROUP_NAME_INVALID` (B1); `MEMBER_NOT_FOUND` với HTTP 404 (B9: tài khoản được chọn không tồn tại); `VALIDATION_ERROR`, `MESSAGE_EMPTY`, `SESSION_INVALID`, `INTERNAL_ERROR`.

Thứ tự kiểm tra bắt buộc: phiên (401) → thành viên (404) → trưởng nhóm (403) → dữ liệu và trạng thái (400, 404, 409, 429). Nhờ vậy người ngoài không bao giờ nhận 403 hay 409, tức không biết nhóm có tồn tại.

#### 3.14.7 Migration `002_anon.sql`

Viết **hai** bản, cùng tên tệp, để bộ chạy migration (mục 3.10.3) áp dụng sau `001_init.sql`. **Không sửa** `001_init.sql`. Thời gian do ứng dụng ghi (không có `DEFAULT`) để dùng đồng hồ `ctx.clock` (ERD E-14).

**Bản SQLite – `server/src/storage/migrations/sqlite/002_anon.sql`:**

```sql
-- 002_anon.sql – AD Nhóm chat ẩn danh (LLD 3.14.7; ERD 3.11). Không sửa 001_init.sql.
CREATE TABLE anon_groups (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT    NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 100),
  created_by  INTEGER NOT NULL REFERENCES users(id),
  created_at  TEXT    NOT NULL
);

CREATE TABLE anon_used_aliases (
  group_id    INTEGER NOT NULL REFERENCES anon_groups(id) ON DELETE CASCADE,
  alias_code  TEXT    NOT NULL CHECK (length(alias_code) BETWEEN 1 AND 40),
  PRIMARY KEY (group_id, alias_code)
);

CREATE TABLE anon_members (
  group_id    INTEGER NOT NULL REFERENCES anon_groups(id) ON DELETE CASCADE,
  user_id     INTEGER NOT NULL REFERENCES users(id),
  role        TEXT    NOT NULL CHECK (role IN ('owner','member')),
  alias_code  TEXT    NOT NULL,
  joined_at   TEXT    NOT NULL,
  PRIMARY KEY (group_id, user_id),
  UNIQUE (group_id, alias_code),
  FOREIGN KEY (group_id, alias_code)
    REFERENCES anon_used_aliases(group_id, alias_code) ON DELETE CASCADE
);
CREATE INDEX ix_am2_anon_members_user ON anon_members(user_id);
CREATE UNIQUE INDEX ix_am3_anon_one_owner ON anon_members(group_id) WHERE role = 'owner';

CREATE TABLE anon_invites (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  group_id    INTEGER NOT NULL REFERENCES anon_groups(id) ON DELETE CASCADE,
  invitee_id  INTEGER NOT NULL REFERENCES users(id),
  inviter_id  INTEGER NOT NULL REFERENCES users(id),
  status      TEXT    NOT NULL CHECK (status IN ('pending_owner','pending_invitee','accepted',
                                                 'declined','rejected','cancelled','expired')),
  created_at  TEXT    NOT NULL,
  expires_at  TEXT    NOT NULL,
  decided_at  TEXT,
  CHECK (expires_at > created_at)
);
CREATE UNIQUE INDEX ix_ai1_anon_invite_pending ON anon_invites(group_id, invitee_id)
  WHERE status IN ('pending_owner','pending_invitee');
CREATE INDEX ix_ai2_anon_invites_invitee ON anon_invites(invitee_id, status);
CREATE INDEX ix_ai3_anon_invites_group ON anon_invites(group_id, status);

CREATE TABLE anon_messages (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  group_id           INTEGER NOT NULL REFERENCES anon_groups(id) ON DELETE CASCADE,
  sender_id          INTEGER REFERENCES users(id),
  sender_alias_code  TEXT,
  type               TEXT    NOT NULL CHECK (type IN ('text','system')),
  content            TEXT    NOT NULL,
  client_msg_id      TEXT,
  created_at         TEXT    NOT NULL,
  expires_at         TEXT    NOT NULL,
  CHECK (expires_at > created_at),
  CHECK (
    (type = 'text' AND sender_id IS NOT NULL AND sender_alias_code IS NOT NULL
       AND client_msg_id IS NOT NULL AND length(content) BETWEEN 1 AND 2000)
    OR
    (type = 'system' AND sender_id IS NULL AND sender_alias_code IS NULL
       AND client_msg_id IS NULL AND length(content) BETWEEN 1 AND 200)
  ),
  UNIQUE (group_id, sender_id, client_msg_id)
);
CREATE INDEX ix_anm1_anon_messages_group_id ON anon_messages(group_id, id);
CREATE INDEX ix_anm2_anon_messages_expires ON anon_messages(expires_at);
```

**Bản PostgreSQL – `server/src/storage/migrations/postgres/002_anon.sql`:** cùng bảng, cột, khóa, index, tên ràng buộc; khác kiểu như mục 3.10.1:

| SQLite | PostgreSQL |
|---|---|
| `INTEGER PRIMARY KEY AUTOINCREMENT` | `BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY` |
| `INTEGER` (khóa ngoại) | `BIGINT` |
| `TEXT` cho `name`, `alias_code`, `role`, `status`, `type`, `client_msg_id` | `VARCHAR(100)`, `VARCHAR(40)`, `VARCHAR(10)`, `VARCHAR(20)`, `VARCHAR(10)`, `VARCHAR(64)` |
| `TEXT` cho thời gian | `TIMESTAMPTZ` |
| `length(trim(x))`, `length(x)` | `char_length(btrim(x))`, `char_length(x)` |

Lưu ý khi viết repository (mục 3.10.2): trên SQLite, thời gian truyền vào phải là chuỗi `Date.toISOString()` (UTC, đủ mili giây) để phép so sánh `expires_at > :now` theo thứ tự chữ cho đúng thứ tự thời gian; trên PostgreSQL truyền `Date`. `DELETE … RETURNING` (QA4) dùng được trên cả SQLite ≥ 3.35 và PostgreSQL.

#### 3.14.8 Phân quyền: `assertAnonMember()` và `assertAnonOwner()`

```ts
// server/src/modules/anon/anon.service.ts
async function assertAnonMember(trx, groupId: number, me: number) {
  const row = await repos.anon.findMember(trx, groupId, me);           // ERD QA1
  if (!row) {
    ctx.log.warn('access_denied', { userId: me, anonGroupId: groupId }); // không ghi tên nhóm, nội dung (R-AD-15)
    throw new AppError('CONVERSATION_NOT_FOUND');                      // 404, giống hệt nhóm không tồn tại
  }
  await repos.anon.purgeExpiredInGroup(trx, groupId, ctx.clock());    // ADR-06 lớp (a), ERD QA3
  return row;                                                          // { role, aliasCode }
}
function assertAnonOwner(member) {
  if (member.role !== 'owner') throw new AppError('ANON_NOT_OWNER');   // 403, chỉ sau khi đã là thành viên
}
```

Mọi handler B3 đến B16 và `anon:send` gọi `assertAnonMember()` đầu tiên; các chức năng của trưởng nhóm gọi thêm `assertAnonOwner()`. B18, B19 kiểm tra `invitee_id = me` thay cho thành viên. Có test người ngoài cho **mọi** điểm vào (T-AD-51; HLD G-02).

#### 3.14.9 Logic chi tiết (mã giả)

##### 3.14.9.1 Tạo nhóm (B1)

```text
name = anonGroupNameSchema.parse(body.name)
now = ctx.clock()
transaction:
  gid = insert anon_groups(name, created_by = me, created_at = now)
  alias = pickAlias(gid)                       # 3.14.9.2
  insert anon_used_aliases(gid, alias)
  insert anon_members(gid, me, 'owner', alias, joined_at = now)
# Không có tin hệ thống (OQ-91)
return 201 { groupId: gid, groupName: name, myAlias: aliasFromCode(alias) }
```

##### 3.14.9.2 Chọn biệt danh (R-AD-11, R-AD-11a, R-AD-12)

```text
pickAlias(gid, fruits = FRUIT_ALIASES, random = Math.random):
  used = select alias_code from anon_used_aliases where group_id = gid
  free = fruits.code không thuộc used
  if free không rỗng: return free[floor(random() * len(free))]
  for n = 2, 3, …:
    free = { code + '-' + n | code thuộc fruits } không thuộc used
    if free không rỗng: return free[floor(random() * len(free))]
```

Gọi **trong** giao dịch thêm thành viên. Nếu `insert anon_used_aliases` vi phạm khóa chính (hai người vào cùng lúc trên PostgreSQL), thử lại cả giao dịch tối đa 3 lần [TK]. Test truyền `fruits` rút gọn và `random` cố định (T-AD-20).

##### 3.14.9.3 Gửi tin (B6, `anon:send`)

```text
member = assertAnonMember(trx, gid, me)        # 404 + lớp (a)
content = anonMessageContentSchema.parse(...)  # MESSAGE_EMPTY | ANON_MESSAGE_TOO_LONG
old = find anon_messages(gid, sender_id = me, client_msg_id)
if old and old.expires_at > now: return { message: dto(old, me), duplicate: true }   # không phát lại
count = ERD QA5 (60 giây qua)
if count >= 10: throw ANON_RATE_LIMITED                                              # 429
msg = insert anon_messages(gid, me, member.aliasCode, 'text', content, clientMsgId,
                           created_at = now, expires_at = now + ttl)                 # ttl = config.anonMessageTtlSeconds
commit
for uid in members(gid): emitToUser(uid, 'anon:message_new', { groupId: gid, message: dto(msg, uid) })
return { message: dto(msg, me), duplicate: false }
# dto(msg, uid): mine = (msg.sender_id == uid); alias = aliasFromCode(msg.sender_alias_code); KHÔNG có sender_id
```

Nếu tin trùng `clientMsgId` đã bị xóa (hết hạn hoặc trưởng nhóm xóa) thì đây là tin mới. Phép đếm giới hạn tốc độ chỉ dựa trên tin còn trong CSDL; tin đã bị xóa không được đếm (chấp nhận, vì cửa sổ 60 giây ngắn hơn thời hạn 900 giây).

##### 3.14.9.4 Mời, duyệt (B9, B11)

```text
B9: member = assertAnonMember(trx, gid, me)
    target = users.findById(body.userId) hoặc throw MEMBER_NOT_FOUND (404)
    transaction (SQLite: BEGIN IMMEDIATE; PostgreSQL: SELECT … FROM anon_groups WHERE id = gid FOR UPDATE):
      update anon_invites set status = 'expired', decided_at = now
        where group_id = gid and invitee_id = target and status in pending and expires_at <= now   # R-AD-10a
      conflict = isMember(gid, target) ? 'ANON_ALREADY_MEMBER'
               : hasPendingInvite(gid, target) ? 'ANON_INVITE_PENDING' : null
      if member.role == 'member':
        if conflict: return 202 { result: 'proposed' }       # R-AD-06a – không tạo, không báo
        insert invite(status = 'pending_owner', expires_at = now + 7 ngày)
        after commit: emit owner 'anon:invite_new' { kind: 'approval', groupId, pendingCount }
        return 202 { result: 'proposed' }
      # trưởng nhóm
      if conflict: throw conflict                             # 409
      if members(gid) + pendingInvitee(gid, now) + 1 > 50: throw ANON_GROUP_FULL
      insert invite(status = 'pending_invitee', expires_at = now + 7 ngày)
      after commit: emit target 'anon:invite_new' { kind: 'invite', invite }
      return 201 { invite }

B11: assertAnonMember; assertAnonOwner
     transaction (khóa như trên):
       inv = invite(inviteId) where group_id = gid and status = 'pending_owner' and expires_at > now  # không có → 404
       if members(gid) + pendingInvitee(gid, now) + 1 > 50: throw ANON_GROUP_FULL
       update inv set status = 'pending_invitee', expires_at = now + 7 ngày                           # R-AD-10a
     emit invitee 'anon:invite_new' { kind: 'invite', … }
```

Lời mời `pending_owner` không gắn với trưởng nhóm cụ thể, nên sau khi chuyển quyền thì tự thuộc về trưởng nhóm mới (R-AD-32).

##### 3.14.9.5 Đồng ý lời mời (B18)

```text
transaction (khóa nhóm như 3.14.9.4):
  inv = invite(inviteId) where invitee_id = me and status = 'pending_invitee' and expires_at > now   # không có → 404
  if members(inv.group_id) >= 50: throw ANON_GROUP_FULL                                          # R-AD-09: còn chỗ cho 1 người
  alias = pickAlias(inv.group_id); insert anon_used_aliases; insert anon_members(role = 'member')
  update inv set status = 'accepted', decided_at = now
  sys = insert system message S-AD-01 (aliasLabel(alias) + ' đã tham gia nhóm', expires_at = now + ttl)
after commit: emit 'anon:message_new' (sys) và 'anon:member_changed' tới từng thành viên
return 200 { groupId, groupName, myAlias }
```

Lần kiểm tra lúc đồng ý chỉ cần "còn chỗ cho 1 thành viên", vì lời mời của chính người này đã được tính khi mời hoặc duyệt (ERD QA6).

##### 3.14.9.6 Xóa thành viên (B14), rời nhóm (B16)

```text
B14: member = assertAnonMember; assertAnonOwner(member)
     target = anon_members where group_id = gid and alias_code = :alias      # không có → 404
     if target.user_id == me: throw ANON_OWNER_MUST_TRANSFER                 # R-AD-26a
     recipients = members(gid)                                               # lấy TRƯỚC khi xóa (DFD DF-12)
     transaction: delete target; insert system S-AD-03
     emit target.user_id 'anon:removed' { groupId, reason: 'removed' }
     emit (recipients - target) 'anon:message_new' (sys), 'anon:member_changed'

B16: member = assertAnonMember
     if member.role == 'owner': throw ANON_OWNER_MUST_TRANSFER               # R-AD-33
     transaction: delete me; insert system S-AD-02
     emit me 'anon:removed' { groupId, reason: 'left' }; emit còn lại 'anon:message_new', 'anon:member_changed'
```

##### 3.14.9.7 Chuyển quyền (B15), giải tán (B4)

```text
B15: member = assertAnonMember; assertAnonOwner(member)
     transaction:                                                            # ERD QA7, một giao dịch
       update anon_members set role = 'member' where group_id = gid and user_id = me and role = 'owner'
       n = update anon_members set role = 'owner' where group_id = gid and alias_code = body.alias and user_id <> me
       if n == 0: rollback; throw ANON_TRANSFER_TARGET_INVALID              # 400
       insert system S-AD-04
       if body.leave: delete anon_members(gid, me); insert system S-AD-02 (biệt danh của me)
     emit newOwner 'anon:owner_granted' { groupId }
     emit thành viên hiện tại 'anon:message_new' (các tin hệ thống), 'anon:member_changed'
     if body.leave: emit me 'anon:removed' { groupId, reason: 'left' }

B4:  member = assertAnonMember; assertAnonOwner(member)
     recipients = members(gid); name = group.name                           # lấy TRƯỚC khi xóa
     delete anon_groups where id = gid                                       # CASCADE 4 bảng (ERD QA8)
     emit recipients 'anon:group_dissolved' { groupId, groupName: name }
```

Thứ tự "hạ trước, nâng sau" là bắt buộc để không vi phạm index một trưởng nhóm (IX-AM3).

##### 3.14.9.8 Bộ hẹn giờ dọn tin (ADR-06 lớp (b))

```text
purgeExpired(ctx):                                    # gọi được trực tiếp trong test với đồng hồ giả
  rows = DELETE FROM anon_messages WHERE expires_at <= ctx.clock() RETURNING group_id, id   # ERD QA4
  for (gid, ids) in groupBy(rows, group_id):
    for uid in members(gid): emitToUser(uid, 'anon:messages_expired', { groupId: gid, messageIds: ids })
  log.debug('anon_purge', { deleted: rows.length })   # chỉ số lượng

startAnonPurgeTimer(ctx):                             # CHỈ gọi trong server/src/index.ts
  timer = setInterval(() => purgeExpired(ctx).catch(err => log.error('anon_purge_failed', { error: err.name })), 30000)
  timer.unref(); return () => clearInterval(timer)
```

#### 3.14.10 Ma trận kiểm thử AD

Danh sách T-AD-xx, kịch bản và quy tắc R-AD tương ứng nằm ở `11-test-cases.md` mục 3.9. Bảng dưới chỉ ghi nơi đặt mã test (tính từ thư mục gốc của repo). Mọi test máy chủ dùng `ctx.clock` giả và helper có sẵn trong `server/test/helpers/` (`testServer.ts`, `factories.ts`, `people.ts`, `socketClient.ts`).

| Nhóm test | Tệp |
|---|---|
| T-AD-18, T-AD-20 (danh sách quả, chọn biệt danh), lược đồ zod | `shared/test/anon.test.ts`; `server/test/unit/anon-aliases.test.ts` |
| T-AD-28 (cấu hình TTL), T-AD-54 (migration 002) | `server/test/unit/config.test.ts`; `server/test/unit/migrate.test.ts` |
| T-AD-01 đến T-AD-17, T-AD-19, T-AD-21 đến T-AD-23 | `server/test/api/anon-groups.test.ts`, `server/test/api/anon-invites.test.ts` |
| T-AD-26 đến T-AD-33, T-AD-38, T-AD-39 | `server/test/api/anon-messages.test.ts` |
| T-AD-40 đến T-AD-50 | `server/test/api/anon-owner.test.ts` |
| T-AD-34, T-AD-35, T-AD-31 (sự kiện) | `server/test/realtime/anon.test.ts` |
| T-AD-24, T-AD-25, T-AD-51 | `server/test/security/anon-anonymity.test.ts`, `server/test/security/anon-outsider.test.ts` |
| T-AD-52 | Toàn bộ test cũ + `server/test/api/anon-isolation.test.ts` |
| T-AD-53 | Chạy các tệp API, realtime, bảo mật ở trên với `TEST_DATABASE_URL` (mục 3.12.1) |
| T-AD-36, T-AD-37, T-AD-47 | `client/src/**/*.test.tsx` |
| T-AD-E2E-01 | Playwright (GĐ5) |

## 4. Bảng truy vết yêu cầu

### 4.1 Ánh xạ tuyến logic của `07-data-flow.md` sang API và sự kiện

| Tuyến (07) | Nội dung | API / sự kiện (09) |
|---|---|---|
| R-01 | Đăng ký | A1 `POST /api/auth/register` |
| R-02 | Đăng nhập | A2 `POST /api/auth/login` |
| R-03 | Đăng xuất | A3 `POST /api/auth/logout` và `session:ended` |
| R-04 | Đổi mật khẩu | A6 `PUT /api/me/password` |
| R-05 | Hồ sơ | A4 `GET /api/me`, A5 `PUT /api/me` |
| R-06 | Tìm người dùng | A7 `GET /api/users?q=` |
| R-07 | Mở hội thoại 1-1 | A8 `POST /api/conversations/direct` |
| R-08 | Danh sách hội thoại | A9 `GET /api/conversations` |
| R-09 | Tải lịch sử | A11 `GET /api/conversations/:id/messages?before=` |
| R-10 | Báo đã đọc | A12 `POST /api/conversations/:id/read` |
| R-11 | Tạo nhóm | A13 `POST /api/conversations/group` |
| R-12 | Thêm, xóa, đổi tên | A15, A16, A14 |
| R-13 | Rời nhóm | A17 `POST /api/conversations/:id/leave` |
| R-14 | Xem thông tin và thành viên nhóm | A10 `GET /api/conversations/:id` |
| W-01 | Mở kết nối realtime | Bắt tay Socket.IO (mục 3.5.1) |
| W-02 | Gửi tin | `message:send` (kèm ack) |
| W-03 | Máy chủ phát xuống | `message:new`, `unread:update`, `conversation:updated`, `member:changed`, `conversation:removed`, `session:ended` |
| W-04 | Kết nối lại, tải bù | Cơ chế tự kết nối lại của Socket.IO, rồi A9 và A11 với tham số `after` |

### 4.2 Mã yêu cầu → API, logic và test

| Mã | API / sự kiện | Logic | Test ID |
|---|---|---|---|
| TK-01 | A1 | Mục 3.3, 3.4.2 | T-AUTH-01 đến 04 |
| TK-02 | A1, A6 | Mục 3.3 (NFC, code point, argon2id) | T-AUTH-01, 03; T-ME-01 |
| TK-03 | A2, A3, A4; `session:ended`; bắt tay | Mục 3.5.1, 3.7.6, 3.8.4 | T-AUTH-05 đến 08; T-WS-05 đến 07 |
| TK-04 | A6 | Mục 3.4.2 (dùng 400, không dùng 401) | T-ME-01, 02 |
| TK-05 | A4, A5 | `display_name_search` | T-ME-03 |
| TK-06 | A7 | Mục 3.3 (thoát ký tự LIKE) | T-USR-01 đến 03 |
| CH-01 | A8 | Mục 3.7.1 | T-CONV-01 đến 03 |
| CH-02 | `message:send`, `message:new` | Mục 3.7.2, 3.8.1 | T-WS-01 đến 04 |
| CH-03 | A11 | Mục 3.7.3 | T-MSG-01 đến 03; T-DB-02 |
| CH-06 | A9; `conversation:updated` | Mục 3.7.4 | T-CONV-04 |
| NH-01 | A13 | Mục 3.4.2 | T-GRP-01 |
| NH-02 | `message:send` (nhóm) | Mục 3.7.2 | T-WS-01 (chạy cả với nhóm); T-E2E-03 |
| NH-03 | A14 đến A17; `member:changed`, `conversation:removed` | Mục 3.7.5, 3.8.2 | T-GRP-02 đến 05 |
| NH-04 | Tin `system` trong `message:new` | Mục 3.7.5 | T-GRP-06, 07 |
| TB-01 | A9, A12; `unread:update` | Mục 3.7.4, 3.7.5 (`addMember`), 3.8.3 | T-UNR-01 đến 05 |
| NFR-01 | Chỉ WebSocket; `COOKIE_SECURE` | Mục 3.5.1, 3.11 | T-WS-09; kiểm thử thủ công trên môi trường có TLS |
| NFR-04 | Mọi API và sự kiện có mã hội thoại | Mục 3.6 | T-SEC-01 đến 06 |
| NFR-07 | `DATABASE_URL` | Mục 3.10, 3.10.1, 3.11 | T-DB-01, 02; T-PG-01, 02 |
| NFR-01, NFR-03 trên Vercel | Redis adapter; `/api/socket.io` | Mục 3.5.1, 3.11.2 | T-RT-01 đến 04; kiểm chứng thủ công trên Vercel |
| NFR-13 | `clientMessageId`; tải bù bằng `after` | Mục 3.9 | T-WS-03, 08 |
| AD-01 | B1, B2, B3 | Mục 3.14.9.1, 3.14.9.2 | T-AD-01 đến 04, 22 |
| AD-02 | B9 đến B13, B17 đến B19; `anon:invite_new` | Mục 3.14.9.4, 3.14.9.5 | T-AD-05 đến 17 |
| AD-03 | B1, B3, B18; `anon:member_changed` | Mục 3.14.2, 3.14.9.2 | T-AD-18 đến 25 |
| AD-04 | B5, B6; `anon:send`, `anon:message_new`, `anon:messages_expired` | Mục 3.14.9.3, 3.14.9.8; HLD ADR-06 | T-AD-26 đến 37 |
| AD-05 (TN-12) | B7, B8, B14; `anon:message_deleted`, `anon:messages_cleared`, `anon:removed` | Mục 3.14.9.6 | T-AD-38 đến 42 |
| AD-06 | B4, B15, B16; `anon:owner_granted`, `anon:group_dissolved` | Mục 3.14.9.6, 3.14.9.7 | T-AD-43 đến 50 |
| NFR-14, NFR-15, NFR-16; GR-AD-01 | Mọi API B và sự kiện `anon:*` | Mục 3.14.4, 3.14.8; HLD ADR-07 | T-AD-24, 25, 29 đến 31, 51 |

Kết quả rà soát: cả 15 mã MVP đều có API hoặc sự kiện, có logic xử lý và có test ID. Không có API hay sự kiện nào không trỏ về mã yêu cầu; riêng A18 phục vụ triển khai.

## 5. ASSUMPTIONS / OPEN QUESTIONS

### 5.1 Câu hỏi mới cần quyết định

Số hiệu bắt đầu từ OQ-43, vì `07-data-flow.md` đã dùng OQ-41 và OQ-42.

| Mã | Câu hỏi | Ảnh hưởng | Giả định tạm đang áp dụng |
|---|---|---|---|
| OQ-43 | MVP có cần **làm mới phiên** (tự gia hạn khi người dùng vẫn đang dùng, hoặc refresh token) không? | A4, mục 3.8.4 | **Không.** Hạn cố định 8 giờ; hết hạn thì đăng nhập lại (SRS TK-03 R1). Nếu cần tự gia hạn, chỉ phải cập nhật `expires_at` trong `requireSession`; cấu trúc bảng không đổi. |
| OQ-44 | Có chấp nhận `clientMessageId` là **bắt buộc** trong `message:send` không? | Mục 3.9, ERD IX-M2 | Có, đưa vào ngay từ US-09 |
| OQ-45 | Người ngoài cuộc nhận **404** cho mọi trường hợp; thành viên thiếu quyền nhận **403**. Có thống nhất cách này không (một số tài liệu mẫu dùng 403 cho cả người ngoài)? | Mục 3.1 (C-06), 3.6; T-SEC-04 | Dùng 404 để không lộ việc hội thoại có tồn tại (SRS GR-03) |
| OQ-46 | Thời gian chờ ack khi gửi tin là 10 giây; không tự gửi lại, người dùng tự bấm "Gửi lại". Có phù hợp không? | Mục 3.5.2 | Có |
| OQ-47 | Mỗi yêu cầu chỉ thêm **một** thành viên vào nhóm (A15), không thêm nhiều người một lần. Có phù hợp không? | A15, FRS SCR-07 | Có. Giao diện cho chọn nhiều người thì gọi A15 nhiều lần. |
| OQ-77 | Lấy PostgreSQL và Redis ở đâu để chạy kiểm thử T-PG, T-RT? | Mục 3.12.1 | Tạo một nhánh (branch) CSDL riêng cho kiểm thử trên Neon và một CSDL Redis riêng trên Upstash; hoặc PostgreSQL và Redis cài trên máy của người chạy test. Không dùng CSDL demo. |

### 5.2 Câu hỏi kế thừa, vẫn đang mở

| Mã | Nội dung tóm tắt | Ảnh hưởng tới tài liệu này | Giả định đang áp dụng |
|---|---|---|---|
| OQ-01 | Số thành viên tối thiểu khi tạo nhóm | `memberIds` ≥ 2, không gồm người tạo | Chưa tính người tạo |
| OQ-02 | Trưởng nhóm có được rời nhóm không | `OWNER_CANNOT_LEAVE` | Nhóm thường: không. Nhóm ẩn danh: qua B15 hoặc B4; B16 trả `ANON_OWNER_MUST_TRANSFER` |
| OQ-81 đến OQ-91 (SRS) | Câu hỏi của AD | Mục 3.14 | Đã chốt 15/11/2026 |
| OQ-06 | Thời hạn phiên | `SESSION_TTL_HOURS` | 8 giờ |
| OQ-07 | Định nghĩa "đã đọc" | Khi nào trình duyệt gọi A12 | Khi hội thoại đang mở và tab đang được chọn |
| OQ-08, OQ-09 | Tìm kiếm có phân biệt dấu không; quy tắc tên đăng nhập | Mục 3.3 | Có phân biệt dấu; `^[a-z0-9._]{3,30}$` |
| OQ-12 | Quyền xem sau khi rời hoặc bị xóa | 404 sau khi bị xóa; người mới vào xem được lịch sử | Như SRS |
| OQ-15, OQ-16 | Tin hệ thống có tính chưa đọc không; đăng ký xong có tự đăng nhập không | Truy vấn đếm; A1 không đặt cookie | Không; không |
| OQ-33 (ERD), OQ-68 (SRS) | Mốc đã đọc của người mới vào nhóm | `addMember`; T-UNR-05 | Bằng `last_message_id` hiện tại, hoặc 0 nếu nhóm chưa có tin. Đã được SRS v0.2 (TB-01 R7) và FRS v0.2 (AC-FRS15-4) chốt. |
| OQ-41 (07) | Có báo riêng cho người bị xóa khỏi nhóm không | Sự kiện `conversation:removed`; không kèm nội dung tin; không lưu vào `messages` | Có. Thiết kế này **thực hiện** giả định của 07. |
| OQ-42 (07) | Nhật ký từ chối lưu ở đâu | `logging.ts`, dòng `access_denied`; không có bảng CSDL (T-SEC-06) | Ghi vào nhật ký của máy chủ. Thiết kế này **thực hiện** giả định của 07. |
| OQ-36 đến OQ-40 (HLD) | Môi trường demo, CSDL, cookie, Kysely, số máy chủ | Toàn bộ tài liệu | Như HLD bản 0.3: Vercel; SQLite cho local, PostgreSQL cho Vercel; Redis adapter khi có nhiều instance |
| OQ-74 đến OQ-76 (HLD) | Gói Vercel và chủ repo; chấp nhận nối lại định kỳ; cách đóng gói | Mục 3.11.2 | Như HLD bản 0.3 |
| Các câu khác | Không ảnh hưởng thiết kế chi tiết | – | Như các tài liệu trước |

### 5.3 Lựa chọn kỹ thuật mới [TK] của tài liệu này

| Mã | Giả định | Vị trí |
|---|---|---|
| L-01 | Quy ước C-01 đến C-08: tiền tố `/api`, camelCase / snake_case, khuôn lỗi, quy tắc 401/403/404, cookie tên `sid` | Mục 3.1 |
| L-02 | Tên tệp và chữ ký hàm trong khung mã nguồn | Mục 3.2 |
| L-03 | Đếm theo code point; chặn ký tự `\u0000`; thoát ký tự LIKE; mật khẩu tối đa 128 ký tự | Mục 3.3 |
| L-04 | Danh sách 18 API, mã lỗi máy và mã HTTP tương ứng | Mục 3.4 |
| L-05 | Chạy so khớp argon2 với giá trị băm giả khi tài khoản không tồn tại | A2 |
| L-06 | `preview` cắt ở 200 ký tự | A9 |
| L-07 | 7 sự kiện Socket.IO, payload, ack; thời gian chờ ack 10 giây; `reconnectionDelayMax` 30 giây | Mục 3.5 |
| L-08 | Máy chủ luôn gửi `unread:update` cho người nhận; trình duyệt tự gọi A12 nếu đang xem | Mục 3.7.2 |
| L-09 | Phân trang theo id, kèm tham số `after` để tải bù | Mục 3.7.3 |
| L-10 | `clientMessageId` bắt buộc (đưa vào MVP) | Mục 3.9 |
| L-11 | Endpoint `GET /api/health` | A18 |
| L-12 | Danh sách biến môi trường và quy tắc chặn `:memory:` | Mục 3.11 |
| L-13 | Ma trận 50 test tự động (cộng 6 kịch bản đầu-cuối T-E2E) cùng tên tệp test; bản 0.3 thêm 7 test T-PG-01 đến 03, T-RT-01 đến 04 | Mục 3.12 |
| L-14 | Đường dẫn Socket.IO `/api/socket.io`; Redis adapter trong `adapter.ts`, chỉ bật khi có `REDIS_URL` | Mục 3.5.1 |
| L-15 | Migration PostgreSQL theo ERD; khóa ngoại `last_message_id` thêm sau; bộ đổi kiểu `int8` và `timestamptz` của `pg` | Mục 3.10.1, 3.10.2 |
| L-16 | Bộ chạy migration bất đồng bộ; trên Vercel chỉ chạy ở bước build của bản production | Mục 3.10.3 |
| L-17 | `server.ts` dùng chung cho local và Vercel; `api/index.ts`; `vercel.json`; biến môi trường chỉ khai báo cho Production | Mục 3.11.1, 3.11.2 |
| L-18 | `TEST_DATABASE_URL`, `TEST_REDIS_URL` cho kiểm thử trên PostgreSQL và Redis | Mục 3.12.1 |
| L-19 | (AD) 19 API B1 đến B19; kiểu DTO; B9 trả 202 giống nhau cho thành viên thường | Mục 3.14.4 |
| L-20 | (AD) 10 sự kiện `anon:*`; `anon:removed` thêm `reason: 'left'` để đóng nhóm ở mọi tab khi tự rời | Mục 3.14.5 |
| L-21 | (AD) Mã `ANON_MESSAGE_TOO_LONG` (thêm ngoài 7 mã đã nêu trong đặc tả, OQ-89) | Mục 3.14.6 |
| L-22 | (AD) Danh sách 63 quả; mã biệt danh có số `<code>-<n>`; màu theo băm mã | Mục 3.14.2 |
| L-23 | (AD) Lưu nội dung tin đã bỏ khoảng trắng hai đầu; thử lại giao dịch tối đa 3 lần khi trùng biệt danh | Mục 3.14.3, 3.14.9.2 |
| L-24 | (AD) Kiểm tra lúc đồng ý lời mời là "số thành viên < 50" | Mục 3.14.9.5 |

> Tài liệu này **không** chứa kết quả kiểm thử ứng dụng hay số đo hiệu năng nào. Các lần chạy thử ghi ở mục 3.3 và 3.10 chỉ xác nhận quy tắc kiểm tra dữ liệu và migration SQLite chạy được; chúng không phải nghiệm thu. Migration PostgreSQL (mục 3.10.1) mới được chạy thử trên PGlite, chưa chạy trên Neon; cấu hình Vercel (mục 3.11) **chưa** được chạy thử.

## 6. Lịch sử thay đổi

| Phiên bản | Ngày | Nội dung thay đổi | Người thực hiện |
|---|---|---|---|
| 0.0 | 2026-11-13 | Tạo khung tài liệu trống | Nhóm 1 |
| 0.1 | 2026-11-14 | Soạn bản nháp đầu: khung mã nguồn, validation, 18 API REST, 7 sự kiện Socket.IO, phân quyền, logic dạng mã giả, 4 sơ đồ trình tự, chống gửi trùng bằng `clientMessageId`, migration SQLite đã chạy thử, biến môi trường, ma trận 49 test tự động và 6 kịch bản đầu-cuối; đối chiếu với `07-data-flow.md` v0.1 (ánh xạ tuyến ở mục 4.1, đánh số câu hỏi từ OQ-43) | Nhóm 1 – vai trò Architect/QA |
| 0.2 | 2026-11-14 | Rà soát theo skill `sdlc-system-design`, đối chiếu với SRS/FRS v0.2, ERD v0.2, Data flow v0.2 và HLD v0.2: cập nhật nguồn tham chiếu; **sửa lỗi `addMember`**: mốc đã đọc của người mới = `COALESCE(last_message_id, 0)`, vì nhóm vừa tạo chưa có tin thì `last_message_id` là NULL và câu lệnh INSERT vào cột `NOT NULL` sẽ lỗi; thêm test T-UNR-05 cho AC-FRS15-4 và AC-TB01-4 (ma trận còn 50 test); `conversation:removed` ghi rõ không kèm nội dung tin và cách trình duyệt xử lý (I-NH03, FRS-13); sửa tên cột `display_name_search` ở mục 3.3; cập nhật OQ-33/OQ-68. Không đổi đường dẫn API, tên sự kiện hay mã lỗi nào. | Nhóm 1 – vai trò Architect/QA |
| 0.3 | 2026-11-14 | Bổ sung thiết kế chạy trên Vercel theo HLD bản 0.3 [QĐ-VERCEL]: thêm REF-06; mục 3.2 thêm `vercel.json`, `api/index.ts`, `server.ts`, `realtime/adapter.ts`, `storage/dialect.ts`, `storage/migrate.ts`, test `multi-instance`; mục 3.5.1 **đổi đường dẫn Socket.IO thành `/api/socket.io`**, thêm Redis adapter và cách xử lý kết nối bị đóng theo thời hạn function; mục 3.10 thêm 3.10.1 (migration PostgreSQL theo ERD), 3.10.2 (13 điểm khác biệt SQLite – PostgreSQL trong mã nguồn hiện tại), 3.10.3 (bộ chạy migration); mục 3.11 thêm `REDIS_URL`, mục 3.11.1 (giá trị trên Vercel), 3.11.2 (điểm vào, đóng gói, `vercel.json`); mục 3.12 thêm T-PG-01 đến 03, T-RT-01 đến 04 và mục 3.12.1; thêm OQ-77, L-14 đến L-18. Không đổi API REST, tên sự kiện, payload hay mã lỗi. | Nhóm 1 – vai trò Architect/QA (soạn bằng Claude) |
| 0.4 | 2026-11-14 | Sau khi lập trình theo bản 0.3: chốt cách đóng gói thứ 2 (gộp bằng esbuild) vì cách 1 không chạy được (mục 3.11.2, HLD OQ-76); điểm vào là `api/index.js` → `server/dist/vercel.mjs` (mã ở `server/src/vercel.ts`); `server.ts` dùng tên hàm `createChatServer`; cập nhật cây thư mục mục 3.2 và dòng `vercel.json`. | Nhóm 1 – vai trò Architect/QA (soạn bằng Claude) |
| 0.5 | 2026-11-16 | Mục 3.11.2, dòng `vercel.json`: thêm quy tắc `/api/:path*/` → `/api`. Lần triển khai thật đầu tiên cho thấy Vercel trả 404 (`X-Vercel-Error: NOT_FOUND`) cho `/api/socket.io/` vì quy tắc `/api/:path*` không khớp đường dẫn có `/` ở cuối; đã kiểm bằng `@vercel/routing-utils`. Không đổi mã nguồn, API hay sự kiện. | Nhóm 1 – vai trò Architect/QA (soạn bằng Claude) |
| 0.6 | 2026-11-16 | (Đánh số lại từ 0.5 khi gộp `main`.) Thêm thiết kế chi tiết cho phần mở rộng **AD – Nhóm chat ẩn danh** (Could) theo [QĐ-AD]: mục 3.14 (tệp mới và tệp sửa; hằng số và danh sách 63 quả; biến `ANON_MESSAGE_TTL_SECONDS`; lược đồ kiểm tra dữ liệu; 19 API B1 đến B19 kèm DTO; 10 sự kiện `anon:*` và ack; 8 mã lỗi `ANON_*`; migration `002_anon.sql` bản SQLite và PostgreSQL; `assertAnonMember()`, `assertAnonOwner()`; mã giả tạo nhóm, chọn biệt danh, gửi tin, mời, duyệt, đồng ý, xóa thành viên, rời, chuyển quyền, giải tán, bộ hẹn giờ; nơi đặt test T-AD-xx); mục 3.4.3, 3.11, 3.13 bổ sung tham chiếu AD; truy vết mục 4.2; L-19 đến L-24. Không đổi API A1 đến A18, sự kiện, bảng hay mã lỗi của MVP. | Nhóm 1 – vai trò Architect |
