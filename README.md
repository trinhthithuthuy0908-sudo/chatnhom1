# chat-mvp-nhom-1 – Ứng dụng chat nội bộ (MVP)

Ứng dụng web nhắn tin nội bộ của Nhóm 1. Tài liệu thiết kế nằm trong `docs/` (BRD, SRS, FRS, HLD, LLD, UI/UX…) và là nguồn sự thật cho mã nguồn.

> **Trạng thái hiện tại: VS-1 – Tài khoản + VS-2 – Chat 1-1 + VS-3 – Nhóm.** Đã có: đăng ký (TK-01, TK-02), đăng nhập/đăng xuất (TK-03), đổi mật khẩu (TK-04), hồ sơ (TK-05), tìm người dùng (TK-06); mở hội thoại 1-1 không trùng (CH-01), gửi/nhận tin realtime qua WebSocket (CH-02), lịch sử 50 tin mỗi lần (CH-03), danh sách hội thoại theo tin mới nhất (CH-06), số tin chưa đọc (TB-01); tạo nhóm (NH-01), nhắn tin nhóm (NH-02), trưởng nhóm thêm/xóa/đổi tên và thành viên tự rời (NH-03), tin hệ thống trong nhóm (NH-04).

## Phần mở rộng: AD – Nhóm chat ẩn danh (chưa gộp vào `main`)

> **Trạng thái: đã có đủ AD-01 đến AD-06** – tạo nhóm, danh sách (AD-01); mời, đề xuất, duyệt, đồng ý/từ chối (AD-02); biệt danh hoa quả (AD-03); nhắn tin realtime, tin tự xóa, giới hạn 10 tin/phút, chấm "có tin mới" (AD-04); trưởng nhóm xóa tin, xóa toàn bộ hội thoại, xóa thành viên (AD-05); rời nhóm, chuyển quyền (có hoặc không rời), giải tán (AD-06). Kiểm thử: phần tự động của 54 test T-AD-01 đến T-AD-54 PASS trên SQLite và trên PostgreSQL + Redis (`docs/12-test-reports.md` mục 3.9). **Chưa có E2E tự động** (chưa cài Playwright, T-AD-E2E-01 chưa chạy); phần kiểm tra bằng tay ở mục 5, bước 17–18. Khi chạy bằng `npm run dev` hoặc `npm start`, máy chủ có bộ hẹn giờ 30 giây xóa tin hết hạn khỏi CSDL (R-AD-19b); trên Vercel không có bộ hẹn giờ này, tin hết hạn bị xóa ở lần thao tác kế tiếp với nhóm. Làm trên nhánh `feat/ad-nhom-an-danh`; chỉ gộp vào `main` khi 6 bước nghiệm thu AT-01 đến AT-06 đã PASS (SRS OQ-81). Không có lệnh chạy mới; CSDL tự thêm 5 bảng `anon_*` khi chạy `npm run db:migrate` hoặc khi máy chủ khởi động (migration `002_anon.sql`).

Nhóm trò chuyện **để giải trí** (ưu tiên Could, ngoài đề bài – BRD mục 4.2.1):

- Mỗi thành viên mang **biệt danh là tên một loại hoa quả** do hệ thống gán ngẫu nhiên (ví dụ 🍉 Dưa hấu); tài khoản thật bị ẩn với mọi người.
- Trưởng nhóm mời hoặc duyệt người vào nhóm và biết ai được mời, nhưng **không ai biết tin nào do ai gửi**.
- **Tin tự xóa sau 15 phút.**
- Trưởng nhóm xóa tin, xóa toàn bộ hội thoại, xóa thành viên; muốn rời nhóm thì phải chuyển quyền hoặc giải tán nhóm.
- Tối đa 50 người mỗi nhóm; tối đa 10 tin mỗi phút cho mỗi người trong một nhóm.
- Không thay đổi chat 1-1, nhóm thường và số tin chưa đọc hiện có.

| Mã | Nội dung | Đặc tả |
|---|---|---|
| AD-01 | Tạo nhóm ẩn danh | SRS mục 3.9; FRS FRS-AD-01 |
| AD-02 | Mời và phê duyệt | FRS FRS-AD-02 |
| AD-03 | Biệt danh hoa quả | FRS FRS-AD-03 |
| AD-04 | Tin nhắn và tự xóa | FRS FRS-AD-04; HLD ADR-06 |
| AD-05 | Quyền trưởng nhóm | FRS FRS-AD-05 |
| AD-06 | Rời nhóm, chuyển quyền, giải tán | FRS FRS-AD-06 |

Thiết kế chi tiết: `docs/06-erd.md` mục 3.11, `docs/07-data-flow.md` mục 3.9, `docs/09-detailed-design.md` mục 3.14, `docs/10-ui-ux.md` mục 3.16; test: `docs/11-test-cases.md` mục 3.9. Biến môi trường mới của AD: `ANON_MESSAGE_TTL_SECONDS` (mục 4).

## Công nghệ (theo `docs/08-high-level-design.md` mục 3.3)

| Lớp | Lựa chọn |
|---|---|
| Giao diện | React + TypeScript, đóng gói bằng Vite |
| Máy chủ | Node.js + Express (TypeScript, chạy bằng `tsx`) |
| Realtime | Socket.IO, chỉ dùng WebSocket, đường dẫn `/api/socket.io`; trên Vercel thêm Redis adapter |
| CSDL | SQLite (tệp trên đĩa) khi chạy local và test; PostgreSQL trên Vercel – cả hai qua Kysely |
| Mật khẩu | argon2id |
| Phiên đăng nhập | Chuỗi ngẫu nhiên trong cookie `HttpOnly` + `SameSite=Strict`; CSDL chỉ lưu giá trị băm SHA-256; đăng xuất là hủy ngay ở máy chủ |
| Kiểm tra dữ liệu | zod, dùng chung cho giao diện và máy chủ (`shared/`) |
| Kiểm thử | Vitest, Supertest, socket.io-client, Testing Library |

## 1. Cài đặt

Cần **Node.js 22 (LTS)** – đã chốt trong `package.json` (`engines.node: "22.x"`) và `.nvmrc`; dùng `nvm use` để chuyển đúng phiên bản. Không cần cài máy chủ CSDL.

```bash
git clone https://github.com/qnettraining1-design/chat-mvp-nhom-1.git
```

```bash
cd chat-mvp-nhom-1
```

```bash
npm install
```

Tạo tệp cấu hình từ tệp mẫu (tệp mẫu không chứa bí mật nào; tệp `.env` thật không được đưa lên Git):

```bash
cp .env.example .env
```

Trên Windows (Command Prompt) dùng `copy .env.example .env`.

Tạo CSDL (tệp `data/chat.db`). Máy chủ cũng tự chạy bước này khi khởi động, nên có thể bỏ qua:

```bash
npm run db:migrate
```

## 2. Chạy ứng dụng

### Cách A – chế độ phát triển (sửa mã thấy ngay)

```bash
npm run dev
```

Mở trình duyệt tại **http://localhost:5173**. Vite (cổng 5173) chuyển tiếp `/api` (gồm cả kênh realtime `/api/socket.io`) sang máy chủ (cổng 3000). Lệnh này tự đặt `ALLOWED_ORIGIN=http://localhost:5173` cho máy chủ, không cần sửa `.env`.

### Cách B – một cổng, gần giống môi trường thật

```bash
npm run build
```

```bash
npm start
```

Mở **http://localhost:3000**. Một tiến trình Node phục vụ cả giao diện đã đóng gói, API và realtime (HLD P-01). Ở cách này `ALLOWED_ORIGIN` trong `.env` phải là địa chỉ đang mở trên trình duyệt (mặc định `http://localhost:3000`).

Dừng máy chủ: bấm `Ctrl + C`.

> **Lưu ý bảo mật:** chạy trên `http://localhost` là **không mã hóa**, chỉ để lập trình và chạy thử (HLD mục 3.4.3). Muốn nghiệm thu yêu cầu HTTPS/WSS (NFR-01) thì phải chạy sau HTTPS (ví dụ GitHub Codespaces) và đặt `COOKIE_SECURE=true`. Việc này **chưa được làm và chưa được kiểm chứng** ở VS-1.

## 3. Kiểm thử tự động

```bash
npm test
```

Chạy test của cả ba gói `shared`, `server`, `client`. Test máy chủ dùng CSDL SQLite trong bộ nhớ, không đụng tới `data/`.

Chạy lại toàn bộ test máy chủ trên PostgreSQL và kiểm tra nhiều máy chủ dùng chung Redis (LLD 3.12.1) – cần PostgreSQL và Redis riêng cho test, **không** dùng CSDL demo:

```bash
TEST_DATABASE_URL=postgres://user@localhost:5432/test TEST_REDIS_URL=redis://localhost:6379 npm test -w server
```

Không có `TEST_REDIS_URL` thì 4 test nhiều máy chủ được bỏ qua (skipped).

Test của AD – Nhóm chat ẩn danh nằm trong các tệp `*anon*` của `shared/test`, `server/test`, `client/test`. Riêng `server/test/security/anon-identity-sweep.test.ts` quét toàn bộ 19 API và 9 sự kiện AD để bảo đảm không lộ tài khoản thật (R-AD-14). Chạy riêng phần AD của máy chủ:

```bash
npm test -w server -- anon
```

Chưa có kiểm thử đầu-cuối tự động (E2E) trên trình duyệt; dự án chưa cài Playwright.

Các lệnh khác:

| Lệnh | Việc làm |
|---|---|
| `npm run typecheck` | Kiểm tra kiểu TypeScript của cả ba gói |
| `npm run build` | Kiểm tra kiểu rồi đóng gói giao diện vào `client/dist/` |
| `npm run db:migrate` | Tạo/cập nhật CSDL theo `DATABASE_URL` (SQLite hoặc PostgreSQL) |
| `npm run vercel-build` | Lệnh build Vercel tự chạy: đóng gói giao diện, gộp máy chủ thành `server/dist/vercel.mjs`, chạy migration nếu là bản production |

## 4. Biến môi trường (`.env`)

| Biến | Mặc định trong mẫu | Ý nghĩa |
|---|---|---|
| `NODE_ENV` | `development` | `development`, `production` hoặc `test` |
| `PORT` | `3000` | Cổng máy chủ |
| `DATABASE_URL` | `file:./data/chat.db` | Tệp SQLite (tính từ thư mục gốc repo), hoặc `postgres://…` (Vercel). `:memory:` chỉ được dùng khi `NODE_ENV=test`; dùng ở môi trường khác thì máy chủ dừng và báo lỗi |
| `REDIS_URL` | (để trống) | Chỉ cần trên Vercel: chuỗi `rediss://…` để bật Socket.IO Redis adapter |
| `SESSION_TTL_HOURS` | `8` | Thời hạn phiên (giờ), không tự gia hạn. Cho phép số thập phân để thử hết hạn, ví dụ `0.0334` ≈ 2 phút |
| `COOKIE_SECURE` | `false` | Đặt `true` khi chạy sau HTTPS |
| `ALLOWED_ORIGIN` | `http://localhost:3000` | Địa chỉ duy nhất được phép mở kết nối realtime |
| `LOG_LEVEL` | `info` | `debug` ghi thêm từng yêu cầu HTTP (chỉ phương thức, đường dẫn, mã trạng thái) |
| `ANON_MESSAGE_TTL_SECONDS` | (để trống = 900) | AD – thời hạn tự xóa tin nhóm ẩn danh (giây, 10–86400). Chỉ có hiệu lực khi `NODE_ENV` khác `production`; ví dụ `60` để demo. Không khai báo trên Vercel |

Nhật ký máy chủ **không** ghi mật khẩu, chuỗi phiên hay nội dung tin (HLD G-06).

## 5. Tự kiểm tra bằng tay (dành cho người không làm IT)

Chạy ứng dụng theo mục 2, rồi làm lần lượt:

1. **Đăng ký (TK-01, TK-02):** mở địa chỉ ứng dụng, bấm "Chưa có tài khoản? Đăng ký".
   - Thử tên đăng nhập `an nguyen` (có dấu cách): ô báo đỏ "Tên đăng nhập phải dài 3–30 ký tự…".
   - Thử mật khẩu `abcdefgh`: báo "Mật khẩu phải có ít nhất 8 ký tự, gồm cả chữ và số."
   - Nhập đúng `an.nguyen` / `matkhau123` / `An Nguyễn` rồi bấm "Đăng ký": hiện "Đăng ký thành công. Vui lòng đăng nhập." và ô tên đăng nhập được điền sẵn.
   - Đăng ký lại `AN.NGUYEN`: báo "Tên đăng nhập đã tồn tại, vui lòng chọn tên khác."
2. **Đăng nhập trên hai trình duyệt (AT-01):** mở thêm một cửa sổ ẩn danh, đăng ký tài khoản thứ hai (ví dụ `binh.tran`). Đăng nhập cả hai tài khoản; cả hai đều vào được màn hình chính.
   - Gõ sai mật khẩu: báo "Tên đăng nhập hoặc mật khẩu không đúng." và không nói rõ sai ở ô nào.
3. **Tìm đồng nghiệp (TK-06):** ở cửa sổ của `binh.tran`, gõ `NGUYỄN` vào ô "Tìm đồng nghiệp…": thấy `An Nguyễn`. Gõ một ký tự: hiện "Nhập ít nhất 2 ký tự để tìm." Gõ tên của chính mình: không thấy mình trong kết quả.
4. **Hồ sơ (TK-05):** bấm vào tên mình ở góc trên, chọn "Hồ sơ". Ô tên đăng nhập không sửa được. Đổi tên hiển thị thành `Nguyễn Văn An`, bấm "Lưu": hiện "Đã cập nhật tên hiển thị." và avatar đổi thành chữ "N".
5. **Đổi mật khẩu (TK-04):** menu → "Đổi mật khẩu". Nhập sai mật khẩu cũ: báo "Mật khẩu cũ không đúng." Nhập đúng mật khẩu cũ và mật khẩu mới `moi12345`: hiện "Đổi mật khẩu thành công." và vẫn đang đăng nhập.
6. **Đăng xuất (TK-03):** menu → "Đăng xuất": quay về trang đăng nhập. Đăng nhập bằng mật khẩu cũ: bị từ chối. Đăng nhập bằng `moi12345`: vào được.
7. **Chat 1-1 (CH-01, CH-02):** ở cửa sổ của `an.nguyen`, gõ `bình` vào ô "Tìm đồng nghiệp…" rồi **bấm vào** `Bình Trần`: mở khung hội thoại. Gõ `Chào bạn` rồi bấm **Shift+Enter** để xuống dòng, gõ tiếp `Tiếng Việt: ắ ặ ỗ ữ ỹ`, bấm **Enter** để gửi. Ở cửa sổ của `binh.tran` (không cần tải lại trang): hội thoại với `An Nguyễn` hiện lên đầu danh sách, có số đỏ `1`, tiêu đề tab là "(1) Chat nội bộ".
8. **Đọc tin, số chưa đọc (TB-01):** ở cửa sổ `binh.tran`, bấm vào hội thoại: thấy đúng 2 dòng có dấu; số đỏ biến mất, tiêu đề tab về "Chat nội bộ". Trả lời một tin: cửa sổ `an.nguyen` thấy ngay.
9. **Không tạo trùng (CH-01):** ở cửa sổ `an.nguyen`, tìm và bấm `Bình Trần` lần nữa: vẫn vào đúng hội thoại cũ; danh sách chỉ có 1 dòng.
10. **Tin quá dài (CH-02):** dán một đoạn dài hơn 5.000 ký tự vào ô soạn: bộ đếm màu đỏ (ví dụ "5.001/5.000"), hiện "Tin nhắn vượt quá 5.000 ký tự." và nút "Gửi" bị khóa.
11. **Người ngoài không xem được (AT-06):** đăng ký tài khoản thứ ba trong một trình duyệt khác, đăng nhập, rồi dán địa chỉ hội thoại của An–Bình (dạng `…/c/1`) vào thanh địa chỉ: hiện "Không tìm thấy hội thoại hoặc bạn không có quyền truy cập." và quay về màn hình chính.
12. **Tạo nhóm (NH-01):** đăng ký thêm tài khoản thứ ba và thứ tư (ví dụ `cuong.le`, `dung.pham`). Ở cửa sổ `an.nguyen`, bấm "+ Tạo nhóm", nhập tên `Phòng Kế hoạch`, tìm và chọn **chỉ** `Bình Trần`, bấm "Tạo nhóm": báo "Vui lòng chọn ít nhất 2 thành viên." Chọn thêm `Cường Lê` rồi bấm "Tạo nhóm": vào khung chat của nhóm, đầu khung ghi "3 thành viên". Cửa sổ của Bình và Cường thấy nhóm hiện lên ngay.
13. **Nhắn tin nhóm (NH-02):** An gửi một tin: Bình và Cường đều thấy ngay, cạnh tin có tên "An Nguyễn" và avatar chữ "A". Tài khoản thứ tư (chưa thuộc nhóm) không thấy gì.
14. **Thêm, xóa, đổi tên (NH-03, NH-04):** ở cửa sổ An, bấm "Thông tin nhóm" → "Thêm thành viên" → gõ `dũng` → bấm vào dòng `Dũng Phạm` (cuối dòng có chữ "Thêm"): Dũng được thêm ngay, không cần bấm nút nào khác. Những người đã ở trong nhóm vẫn hiện trong kết quả, ghi "Đã là thành viên" và không bấm được. Trong khung chat của nhóm hiện dòng chữ xám "An Nguyễn đã thêm Dũng Phạm vào nhóm"; Dũng thấy nhóm và đọc được tin cũ, không có số đỏ. Bấm "Xóa" cạnh Dũng → hộp hỏi "Xóa Dũng Phạm khỏi nhóm?" → "Xóa": Dũng thấy "Bạn không còn là thành viên của nhóm này." và nhóm biến mất. Ở ô "Tên nhóm" (trưởng nhóm luôn thấy ô này), sửa thành `Nhóm Dự án` → bấm "Lưu" cạnh ô: mọi người thấy tên mới và dòng "An Nguyễn đã đổi tên nhóm thành “Nhóm Dự án”".
15. **Phân quyền nhóm:** ở cửa sổ Bình (thành viên thường), mở "Thông tin nhóm": tên nhóm chỉ là chữ, **không** có ô "Tên nhóm", nút "Lưu", "Thêm thành viên" hay "Xóa"; chỉ có "Rời nhóm". Bấm "Rời nhóm" → xác nhận: Bình về màn hình chính, nhóm biến mất; những người còn lại thấy "Bình Trần đã rời nhóm". Các dòng chữ xám này **không** làm tăng số đỏ chưa đọc.
16. **Điện thoại:** thu nhỏ cửa sổ trình duyệt còn khoảng 360 px (hoặc F12 → chế độ thiết bị): giao diện thành một cột, không phải cuộn ngang; màn hình Hồ sơ có nút "←" để quay lại.

17. **Nhóm ẩn danh – nhắn tin và tự xóa (AD-04), demo với 60 giây:**
    - Mở tệp `.env`, đặt `ANON_MESSAGE_TTL_SECONDS=60` (tin tự xóa sau 1 phút thay vì 15 phút; chỉ có tác dụng khi `NODE_ENV` khác `production`), lưu tệp rồi tắt và chạy lại `npm run dev`. **Phải dùng `npm run dev`:** `npm start` chạy ở chế độ production nên luôn dùng 15 phút (nhật ký máy chủ có dòng `anon_ttl_override_ignored`).
    - Cửa sổ `an.nguyen`: ở mục "Nhóm ẩn danh" bấm "+ Tạo nhóm ẩn danh", nhập `Hội trà chiều`, bấm "Tạo nhóm" → "Vào nhóm". Khung tin ghi "Chưa có tin nhắn nào. Tin nhắn trong nhóm tự xóa sau 1 phút." (không có dòng "đã tham gia" của chính người tạo).
    - Bấm "Thông tin nhóm" → "Mời thành viên" → gõ `bình` → bấm `Bình Trần`. Cửa sổ `binh.tran`: bấm "Lời mời (1)" → "Đồng ý" → "Vào nhóm".
    - Cửa sổ `an.nguyen` (không tải lại trang): hiện dòng chữ nghiêng ở giữa, dạng "🍉 Dưa hấu đã tham gia nhóm · còn 1 phút" – **chỉ có tên quả**, không có `Bình Trần` hay `binh.tran`.
    - Hai bên nhắn qua lại. Tin của mình ghi "Bạn"; tin của người kia ghi tên quả; mỗi tin có giờ gửi và "còn 1 phút", rồi "còn dưới 1 phút".
    - Khoảng 1 phút sau khi gửi, tin tự biến mất ở **cả hai** cửa sổ mà không cần tải lại trang. Tải lại trang cũng không thấy lại tin.
    - Bấm "Gửi" thật nhanh hơn 10 tin trong 1 phút: hiện "Bạn gửi quá nhanh…" dưới ô soạn, nội dung vẫn còn trong ô để gửi lại sau.
    - Chấm "có tin mới": cửa sổ `an.nguyen` bấm sang một hội thoại khác; Bình gửi một tin trong nhóm ẩn danh → cạnh tiêu đề "Nhóm ẩn danh" và cạnh tên nhóm hiện chấm xanh, không có số; số đỏ chưa đọc và tiêu đề tab không đổi. Bấm vào nhóm → chấm tắt.
    - Xong thì xóa giá trị `60` (để trống) và chạy lại để về 15 phút.

18. **Nhóm ẩn danh – quyền trưởng nhóm, rời nhóm, chuyển quyền (AD-05, AD-06):** dùng 3 cửa sổ: A = `an.nguyen` (người tạo nhóm, là trưởng nhóm), B = `binh.tran`, C = `cuong.le`. A mời B và C vào `Hội trà chiều` như bước 17; B, C bấm "Đồng ý". Mỗi người nhìn dòng "Bạn là …" ở đầu khung tin để biết tên quả của mình.
    - **Xóa một tin:** B gửi "Xin chào". Ở cửa sổ A, cạnh tin đó có chữ "Xóa" (B và C **không** thấy chữ này) → bấm "Xóa" → hộp hỏi "Xóa tin này? Mọi thành viên sẽ không còn thấy tin." → "Xóa": tin biến mất ở cả 3 cửa sổ, không cần tải lại trang.
    - **Xóa toàn bộ hội thoại:** A bấm "Thông tin nhóm" → "Xóa toàn bộ hội thoại" → "Xóa toàn bộ": cả 3 cửa sổ chỉ còn một dòng "Trưởng nhóm đã xóa lịch sử trò chuyện".
    - **Xóa thành viên:** C gửi một tin. A bấm "Thông tin nhóm" → "Xóa thành viên" → chọn tên quả của C → "Xóa" → "Xóa": cửa sổ C hiện "Bạn không còn là thành viên của nhóm này.", nhóm biến mất khỏi danh sách của C. Ở A và B: tin cũ của C **vẫn còn** với tên quả cũ (tới khi hết hạn), và có dòng "<tên quả của C> đã bị xóa khỏi nhóm" – không có tên thật của ai.
    - **Chuyển quyền rồi rời nhóm:** A bấm "Thông tin nhóm" → "Rời nhóm": hộp "Rời nhóm" bắt buộc chọn "Chuyển quyền rồi rời nhóm" hoặc "Giải tán nhóm". Chọn "Chuyển quyền rồi rời nhóm" → chọn tên quả của B → "Chuyển quyền và rời nhóm": A về màn hình chính. Cửa sổ B hiện "Bạn đã trở thành trưởng nhóm."; B mở "Thông tin nhóm" thấy các nút "Xóa toàn bộ hội thoại", "Giải tán nhóm"… Trong khung tin chỉ có "Trưởng nhóm đã được chuyển giao" và "<tên quả của A> đã rời nhóm" – không ghi ai là trưởng nhóm mới.
    - **Nhóm chỉ còn trưởng nhóm:** B bấm "Rời nhóm": hộp chỉ còn lựa chọn "Giải tán nhóm" (kèm dòng đỏ "… Không thể khôi phục.") → "Giải tán nhóm": nhóm bị xóa hẳn.
    - **Thành viên thường rời nhóm:** ở một nhóm khác, thành viên thường bấm "Thông tin nhóm" → "Rời nhóm" → "Rời nhóm": về màn hình chính; những người còn lại thấy "<tên quả> đã rời nhóm".

## 6. Cấu trúc thư mục (theo LLD mục 3.2)

```
shared/   lược đồ kiểm tra dữ liệu (zod), danh mục thông báo FRS 3.6, kiểu dữ liệu dùng chung
server/   Express + Socket.IO
  src/modules/   auth (đăng ký, đăng nhập, phiên, mật khẩu), users (hồ sơ, tìm kiếm),
                 chat (hội thoại 1-1, gửi tin, lịch sử), groups (nhóm, thành viên, tin hệ thống),
                 notifications (chưa đọc, phát sự kiện), anon (nhóm ẩn danh; purge.ts – dọn tin hết hạn)
  src/storage/   kết nối SQLite, migration, repository – nơi DUY NHẤT có câu lệnh SQL
  src/http/      routes REST, middleware kiểm tra phiên, xử lý lỗi
  src/realtime/  Socket.IO (chỉ WebSocket): kiểm tra Origin và phiên khi bắt tay, session:ended,
                 message:send → message:new, unread:update, conversation:updated/removed, member:changed;
                 anon:send → anon:message_new, anon:messages_expired và các sự kiện anon:* khác
  test/          unit, api, realtime, security (người ngoài hội thoại)
client/   React SPA: pages (SC-01 đến SC-09), api, realtime, state
docs/     tài liệu 01–13
```

> **Về Vercel:** ứng dụng đã sẵn sàng triển khai lên Vercel (HLD ADR-05): `api/index.js` là điểm vào của Vercel Function, `vercel.json` cấu hình build, định tuyến và vùng `sin1`. Hướng dẫn từng bước cho tài khoản nhóm nằm ở `docs/13-deployment.md` mục 3.6. Nhánh `deploy/vercel` cũ **không** còn dùng.

## 7. Sự cố thường gặp

| Hiện tượng | Cách xử lý |
|---|---|
| Máy chủ báo "Cấu hình không hợp lệ hoặc còn thiếu…" | Chưa tạo `.env`: chạy `cp .env.example .env` |
| `npm install` lỗi khi dựng `better-sqlite3` hoặc `argon2` | Dùng đúng Node.js 22 (`nvm use`). Với Node mới hơn (ví dụ 26), `better-sqlite3@11.10.0` không có bản dựng sẵn và biên dịch lỗi; nếu vẫn lỗi thì cài công cụ biên dịch C++ (Windows: "Desktop development with C++"; macOS: `xcode-select --install`) |
| Đăng nhập được nhưng bị đẩy ra ngay, hoặc console báo "ALLOWED_ORIGIN chưa khớp" | `ALLOWED_ORIGIN` phải trùng địa chỉ đang mở trên trình duyệt (cách B: `http://localhost:3000`) |
| Cổng 3000 hoặc 5173 đang bận | Tắt chương trình đang dùng cổng đó, hoặc đổi `PORT` (cách B) |
| Muốn xóa sạch dữ liệu thử | Tắt máy chủ rồi xóa thư mục `data/` |
