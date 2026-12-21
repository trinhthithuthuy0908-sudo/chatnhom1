# 13 - Deployment & Operations Guide

| Mục | Nội dung |
|---|---|
| Dự án | Ứng dụng chat nội bộ (MVP) – Nhóm 1 |
| Tệp | `docs/13-deployment.md` |
| Phiên bản | 0.6 |
| Ngày | 2026-11-16 |
| Người soạn | Nhóm 1 – vai trò Architect/QA (họ tên thành viên: chưa cung cấp) |
| Người duyệt | Chưa xác định (BRD OQ-04) |
| Trạng thái | Draft. Môi trường demo và nghiệm thu là **Vercel** (HLD ADR-05). Mã nguồn **đã sẵn sàng** cho Vercel (mục 3.2); các bước trên Vercel do tài khoản nhóm thực hiện. |

> **Ký hiệu nguồn dùng trong tài liệu**
> - **[PDF]**: nội dung do đề bài của giảng viên quy định (mục 2, 4, 8).
> - **[HLD] / [LLD] / [TC] / [TR]**: kế thừa từ `08-high-level-design.md` (bản 0.3), `09-detailed-design.md` (bản 0.3), `11-test-cases.md`, `12-test-reports.md`.
> - **[VC]**: tài liệu chính thức của Vercel (danh sách ở HLD REF-06), đọc ngày 14/11/2026. Giao diện trang quản trị của Vercel, Neon và Upstash có thể đổi tên nút; tài liệu này mô tả theo chức năng.
> - **[GH]**: tài liệu chính thức của GitHub về Codespaces (chỉ dùng cho phương án dự phòng, mục 3.10).
> - **[QS-14/11]**: quan sát thực tế ngày 14/11/2026 trên GitHub (trạng thái kiểm tra của các commit) – xem mục 3.2.
> - **[TK]**: lựa chọn hoặc giả định của tài liệu này. Danh sách ở mục 5.3.

## 1. Mục đích

Tài liệu hướng dẫn người nhận dự án:

1. chạy ứng dụng trên máy cá nhân (local);
2. triển khai bản demo và nghiệm thu lên **Vercel**, kèm PostgreSQL (Neon) và Redis (Upstash) qua Vercel Marketplace;
3. kiểm tra ứng dụng đã chạy đúng hay chưa, gồm kênh WebSocket mã hóa (`wss://`) và việc tự nối lại;
4. tự xử lý các lỗi thường gặp;
5. sao lưu, quay lại phiên bản trước;
6. chuẩn bị buổi demo, và video 3–5 phút làm dự phòng [PDF mục 8].

Người không làm IT nên đọc mục 3.6 (các bước bấm trên Vercel), mục 3.7 (kiểm tra sau triển khai) và mục 3.12 (chuẩn bị demo).

## 2. Nguồn tham chiếu và phạm vi

### 2.1 Nguồn tham chiếu

| Mã | Tài liệu | Tình trạng khi soạn |
|---|---|---|
| REF-01 | PDF đề bài, 5 trang | Mục 8: mã nguồn trên Git kèm README chạy local; bản demo "deploy online hoặc video quay màn hình 3–5 phút". |
| REF-02 | Repository, nhánh `main`, commit `639fe29` (14/11/2026) | Đã có mã nguồn đủ 15 mã MVP (gộp ở PR #5), README đầy đủ, `.env.example`, `.nvmrc` (Node 22). **Chưa có** phần chạy trên Vercel: `api/index.ts`, Redis adapter, migration PostgreSQL, `vercel.json` đầy đủ. `npm test`: 195/195 đạt trên SQLite. |
| REF-03 | `docs/08-high-level-design.md` bản 0.3, `docs/09-detailed-design.md` bản 0.3 | ADR-01 (PostgreSQL trên Vercel), ADR-03 (Redis adapter, kết nối đóng theo thời hạn function), ADR-04, ADR-05 (Vercel); LLD mục 3.10.1–3.11.2 (migration PostgreSQL, biến môi trường, điểm vào, `vercel.json`). |
| REF-04 | `docs/11-test-cases.md`, `docs/12-test-reports.md` | Dữ liệu test, các TC/AT dùng để kiểm tra sau triển khai, quy ước lưu bằng chứng. |
| REF-05 | Tài liệu Vercel [VC] | WebSockets; Do Vercel Functions support WebSocket connections?; Is SQLite supported in Vercel?; Express on Vercel. |
| REF-06 | Trạng thái kiểm tra "Vercel" trên các commit của repo [QS-14/11] | Xem mục 3.2. |

### 2.2 Phạm vi

- **Trong phạm vi:** chạy local; triển khai lên Vercel (HLD D4); dự phòng bằng GitHub Codespaces (D1) và video (D3); sao lưu và quay lại phiên bản trước ở mức MVP.
- **Không thuộc phạm vi:**
  - tên miền riêng, giám sát 24/7;
  - **không cam kết mức độ sẵn sàng dịch vụ (SLA)** – đây là bài thực hành MVP;
  - hạ tầng cho các tính năng mở rộng ở PDF mục 6 (ví dụ lưu trữ file).

## 3. Nội dung chính

### 3.1 Sơ đồ triển khai và các môi trường

```mermaid
flowchart LR
    U["Người dùng<br/>(Chrome / Edge / Firefox / Safari)"]
    subgraph VERCEL["Vercel – vùng sin1 (Singapore)"]
        CDN["Tệp giao diện tĩnh<br/>client/dist"]
        FN["Vercel Function /api<br/>Express: REST /api/*<br/>Socket.IO: /api/socket.io (chỉ WebSocket)<br/>có thể chạy nhiều instance"]
    end
    PG[("PostgreSQL – Neon<br/>vùng Singapore<br/>tài khoản, phiên, hội thoại, tin")]
    RD[("Redis – Upstash<br/>vùng Singapore<br/>chỉ làm Socket.IO adapter")]
    U -- "HTTPS: trang, REST" --> CDN
    U -- "HTTPS /api/*, WSS /api/socket.io" --> FN
    FN -- "SQL (TLS)" --> PG
    FN -- "pub/sub (TLS)" --> RD
    DEV["Máy cá nhân<br/>http://localhost – SQLite tệp, không Redis<br/>KHÔNG mã hóa"] -. "chỉ để lập trình" .-> U
```

| Môi trường | Địa chỉ | CSDL | Redis | Mã hóa | Ai quản lý | Dùng để |
|---|---|---|---|---|---|---|
| Local | `http://localhost:3000` (`npm start`) hoặc `http://localhost:5173` (`npm run dev`) | Tệp SQLite `data/chat.db` | Không | **Không** | Từng lập trình viên | Lập trình, chạy thử. **Không** dùng để nghiệm thu NFR-01 [HLD mục 3.4.3]. |
| **Vercel – Production (D4)** | `https://<dự-án>.vercel.app` (xem trong Vercel → dự án → Domains) | PostgreSQL (Neon) | Upstash | HTTPS/WSS do Vercel cấp; WSS **phải kiểm chứng** (K3) | Chủ tài khoản Vercel (OQ-74) | **Demo và nghiệm thu** [HLD ADR-05] |
| Vercel – Preview | Mỗi nhánh/PR một địa chỉ riêng | **Không có** (biến CSDL chỉ khai báo cho Production) | Không | HTTPS | Tự động | Chỉ để xem giao diện. **Không** dùng để kiểm tra realtime hay dữ liệu [HLD ADR-04] |
| Codespaces (D1) | `https://<CODESPACE_NAME>-3000.app.github.dev` | Tệp SQLite trong Codespace | Không | HTTPS/WSS do GitHub cấp | Chủ Codespace | Dự phòng (mục 3.10) |
| Video (D3) | Theo môi trường lúc quay | – | – | Theo môi trường lúc quay | Người quay | Dự phòng; nộp bài khi không có bản trực tuyến [PDF mục 8] |

### 3.2 Hiện trạng sẵn sàng triển khai (14/11/2026, sau khi gộp phần mã cho Vercel)

| Hạng mục | Trạng thái | Căn cứ |
|---|---|---|
| Mã nguồn MVP, test tự động | **Có**. `npm test` (SQLite) đạt toàn bộ; bộ test máy chủ chạy lại trên **PostgreSQL 16** và **Redis** thật cũng đạt toàn bộ, gồm 4 test hai máy chủ dùng chung Redis adapter | README mục 3; LLD 3.12.1 |
| PostgreSQL | **Có**: `migrations/postgres/001_init.sql`, 13 điểm khác biệt D-01 → D-13 đã xử lý | LLD 3.10.1, 3.10.2 |
| Redis adapter, đường dẫn `/api/socket.io` | **Có** | LLD 3.5.1 |
| Điểm vào Vercel, `vercel.json`, migration ở bước build | **Có**: `api/index.js` → `server/dist/vercel.mjs` (gộp bằng esbuild), `npm run vercel-build` | LLD 3.11.2 |
| Thử đóng gói bằng Vercel CLI | **Đạt** trên máy làm việc: `vercel build` tạo function có đủ tệp; nạp function đó với PostgreSQL và Redis thật thì `/api/health`, đăng ký, đăng nhập, kết nối `/api/socket.io`, gửi và nhận tin đều đúng | LLD 3.11.2 |
| Chạy trên hạ tầng Vercel thật | **Một phần** (16/11/2026, commit `4701ea9`): build và REST chạy được (K1, K2, K7, K8, K10 đạt); kênh `/api/socket.io` bị Vercel trả 404 vì `vercel.json` thiếu quy tắc cho đường dẫn có `/` ở cuối – đã sửa ở bản này, cần deploy lại rồi làm lại K3–K6, K9. Lần thử bằng Vercel CLI ở dòng trên nạp thẳng function nên không đi qua lớp định tuyến của Vercel. | `12-test-reports.md` |
| Dự án Vercel | **Đã có** và **dùng lại** (OQ-79): dự án `chat-mvp-nhom-1` thuộc team `qnettraining1-5653` (tài khoản nhóm, gói Hobby), đã nối với repo. Trước khi có phần mã cho Vercel, các bản deploy trên `main` đều chưa thành công: commit do Claude tạo (`0d17ed7`) được build nhưng **thất bại**; các commit gộp mang tên `lannguyenhoa88-max` bị **chặn** vì không phải chủ tài khoản Hobby. | [QS-14/11]; OQ-78 |

Kết luận: mã nguồn **đã sẵn sàng**. Việc còn lại thuộc tài khoản nhóm: (1) làm các bước V2–V8 ở mục 3.6; (2) kiểm tra theo mục 3.7.

### 3.3 Yêu cầu trước khi bắt đầu

| Thành phần | Yêu cầu | Cách xác minh | Trạng thái |
|---|---|---|---|
| Node.js | **22.x (LTS)**, đã chốt trong `package.json` (`engines.node: "22.x"`) và `.nvmrc`. Vercel đọc trường `engines` để chọn phiên bản Node. | `node -v` (local); Vercel → dự án → Settings → Build and Deployment → Node.js Version | Đã xác minh local với Node 22.23.4 |
| Tài khoản GitHub chủ repo | Repo `qnettraining1-design/chat-mvp-nhom-1`, **private**, thuộc tài khoản **cá nhân** dùng chung của nhóm (`owner.type = User`) | Mở trang repo | Đã xác nhận (HLD OQ-74) |
| Tài khoản Vercel | Team `qnettraining1-5653`, gói Hobby; đăng nhập bằng tài khoản nhóm (qnet1) | Đăng nhập vercel.com, thấy dự án `chat-mvp-nhom-1` | Đã có [QS-14/11] |
| Neon (PostgreSQL) | Tạo qua Vercel Marketplace, gắn vào dự án | Vercel → dự án → Storage | Chưa tạo |
| Upstash (Redis) | Tạo qua Vercel Marketplace, gắn vào dự án | Vercel → dự án → Storage | Chưa tạo |
| Trình duyệt | Chrome, Edge, Firefox, Safari bản mới [PDF mục 2] | Mục "Giới thiệu" (About) của trình duyệt | – |

**Giới hạn của gói Hobby cần biết trước** [VC; HLD ADR-05]:
- Không deploy được từ repo **private** thuộc **tổ chức** GitHub. Nếu chủ repo là tổ chức: chuyển repo sang public, hoặc nâng gói Pro.
- Chỉ commit của **chủ tài khoản Hobby** mới tự kích hoạt deploy. Commit do người khác hoặc do Claude tạo có thể bị chặn (đã thấy ở mục 3.2). Cách làm ở mục 3.6, bước V8.
- Kết nối WebSocket đóng sau tối đa **300 giây** rồi trình duyệt tự nối lại [HLD ADR-03].

### 3.4 Chạy local

Hướng dẫn chi tiết nằm ở `README.md` mục 1–3. Tóm tắt, theo đúng `scripts` trong `package.json`:

| Việc | Lệnh | Kết quả mong đợi |
|---|---|---|
| Cài thư viện | `npm install` | Không lỗi; có `node_modules/` |
| Tạo tệp cấu hình | `cp .env.example .env` (Windows: `copy .env.example .env`) | Có tệp `.env` |
| Tạo CSDL | `npm run db:migrate` (máy chủ cũng tự chạy khi khởi động) | Có `data/chat.db` |
| Chạy chế độ phát triển | `npm run dev` | Mở `http://localhost:5173` thấy trang đăng nhập |
| Chạy một cổng | `npm run build` rồi `npm start` | Mở `http://localhost:3000` thấy trang đăng nhập |
| Kiểm tra kiểu | `npm run typecheck` | Không lỗi |
| Test tự động | `npm test` | Báo số test đạt; hiện tại 195/195 |

Không có lệnh tạo tài khoản thử (`db:seed`). Tài khoản demo được tạo bằng cách **đăng ký qua giao diện**; việc này cũng kiểm tra luôn TK-01 và đúng bước 1 của kịch bản nghiệm thu.

### 3.5 Biến môi trường

Tệp `.env.example` chỉ chứa giá trị ví dụ, **không chứa bí mật**. Tệp `.env` thật và mọi chuỗi kết nối **không** được đưa vào Git [HLD G-07]. Hệ thống không dùng JWT nên không có khóa bí mật JWT.

| Biến | Bắt buộc | Local (mặc định trong `.env.example`) | Vercel – Production [LLD mục 3.11.1] |
|---|---|---|---|
| `NODE_ENV` | Có | `development` | `production` |
| `PORT` | Local: có | `3000` | Không cần (`config.ts` cho phép thiếu khi có biến hệ thống `VERCEL`) |
| `DATABASE_URL` | Có | `file:./data/chat.db` | Chuỗi kết nối PostgreSQL do Neon cấp (ưu tiên chuỗi qua bộ gộp kết nối – pooled) |
| `REDIS_URL` | Vercel: có | (để trống) | Chuỗi kết nối Redis dạng `rediss://…` do Upstash cấp (**không** dùng địa chỉ REST `https://…`) |
| `SESSION_TTL_HOURS` | Có | `8` | `8` |
| `COOKIE_SECURE` | Có | `false` | `true` |
| `ALLOWED_ORIGIN` | Có | `http://localhost:3000` (`npm run dev` tự ghi đè thành `http://localhost:5173`) | Tên miền production, ví dụ `https://<dự-án>.vercel.app`, không có `/` ở cuối |
| `LOG_LEVEL` | Không | `info` | `info` |
| `NPM_CONFIG_INCLUDE` | Vercel: có | (không cần) | `dev`. Vì `NODE_ENV=production` có hiệu lực cả ở bước build, thiếu biến này thì `npm ci` bỏ qua devDependencies (TypeScript, Vite, esbuild) và build lỗi `tsc: command not found` (mục 3.8). Không phải bí mật. |

Trên Vercel, mọi biến **chỉ** khai báo cho môi trường **Production**, để bản preview không ghi vào CSDL demo [HLD ADR-05].

**Phần mở rộng AD – Nhóm chat ẩn danh** (khi đã có mã; LLD mục 3.14.2): biến `ANON_MESSAGE_TTL_SECONDS` (thời hạn tin ẩn danh, giây) **chỉ** dùng khi chạy local để demo, ví dụ `60`. Khi `NODE_ENV=production` máy chủ **bỏ qua** biến này và luôn dùng 900 giây (15 phút). **Không** khai báo biến này trên Vercel. AD không cần biến mới nào trên Vercel; bảng AD được tạo bằng migration `002_anon.sql` như các migration khác. Trên Vercel không có bộ hẹn giờ dọn tin; tin hết hạn bị xóa ở lần thao tác kế tiếp với nhóm (HLD ADR-06).

### 3.6 Triển khai lên Vercel – từng bước

Làm theo thứ tự. Mỗi bước chỉ một việc. Mã nguồn đã sẵn sàng; tài khoản nhóm làm lần lượt V2–V9 (V1 đã xong).

| Bước | Việc | Cách làm | Kết quả mong đợi |
|---|---|---|---|
| V1 | Xác nhận điều kiện | **Đã xong:** repo thuộc tài khoản cá nhân dùng chung của nhóm, Vercel gói Hobby (HLD OQ-74). Không cần đổi repo sang public. | – |
| V2 | Mở dự án Vercel | Đăng nhập vercel.com bằng **tài khoản nhóm (qnet1)** → team `qnettraining1-5653` → dự án `chat-mvp-nhom-1` (dùng lại, OQ-79) | Thấy trang tổng quan dự án |
| V3 | Kiểm tra cài đặt build | Settings → Build and Deployment: **để trống** Build Command, Output Directory, Install Command (để `vercel.json` quyết định); Node.js Version chọn **22.x** | Không có giá trị nào ghi đè `vercel.json` |
| V4 | Tạo PostgreSQL (Neon) | Dự án → tab **Storage** → **Create Database** → chọn **Neon** (Postgres) → chọn vùng **Singapore** → đặt tên, ví dụ `chat-mvp-db` → **Create** → ở bước kết nối, chọn **chỉ** môi trường **Production** → **Connect** | Settings → Environment Variables có các biến của Neon (thường có `DATABASE_URL`). Nếu không có `DATABASE_URL`, tạo biến này với giá trị chuỗi kết nối pooled của Neon. |
| V5 | Tạo Redis (Upstash) | Tab **Storage** → **Create Database** → chọn **Upstash** → **Redis** → vùng **Singapore** → đặt tên, ví dụ `chat-mvp-redis` → **Create** → kết nối **chỉ** với **Production** | Có biến chứa chuỗi `rediss://…`. Nếu chưa có biến tên `REDIS_URL`, tạo `REDIS_URL` với giá trị đó |
| V6 | Khai báo các biến còn lại | Settings → Environment Variables → **Add**, chọn môi trường **Production**: `NODE_ENV=production`, `SESSION_TTL_HOURS=8`, `COOKIE_SECURE=true`, `LOG_LEVEL=info`, `ALLOWED_ORIGIN=https://<tên miền production>` (lấy ở Settings → Domains, viết đúng `https://`, không có `/` cuối) | Đủ 8 biến ở bảng mục 3.5 cho Production (thêm `NPM_CONFIG_INCLUDE=dev`). Biến của Neon và Upstash: nếu ô Preview đã được tick, sửa `DATABASE_URL` và `REDIS_URL` về chỉ Production |
| V7 | Gộp phần mã cho Vercel vào `main` | **Đã xong** (PR gộp mã cho Vercel). Mã được gộp bằng tài khoản thành viên, nên bản deploy tự động sẽ bị chặn. Làm bước V8 bằng tài khoản nhóm. Từ nay, nên đăng nhập GitHub bằng **tài khoản nhóm** `qnettraining1-design` khi bấm "Merge pull request" (OQ-78) | – |
| V8 | Kích hoạt deploy bằng tài khoản nhóm | Đăng nhập Vercel bằng tài khoản nhóm → **Deployments** → bản mới nhất của `main` → **Redeploy**. Nếu gói Hobby vẫn chặn: tạo **Deploy Hook** cho nhánh `main` (Settings → Git → Deploy Hooks) rồi gọi đường dẫn hook; hoặc dùng tài khoản nhóm tạo một PR nhỏ (ví dụ sửa README) và tự gộp. Ghi lại cách đã chạy được (OQ-78). | Bản deploy ở trạng thái **Ready** |
| V9 | Xem log build | Deployments → bản vừa deploy → **Build Logs** | Thấy dòng `server/dist/vercel.mjs` (gộp máy chủ) và dòng `Đã chạy migration: 001_init.sql → postgres://…` (lần đầu) hoặc `CSDL đã ở phiên bản mới nhất` (các lần sau). Không có lỗi |

Sau V9, làm ngay mục 3.7.

### 3.7 Kiểm tra sau triển khai (khoảng 15 phút)

Các bước dưới đây là **cách kiểm tra**, không phải kết quả. Kết quả thật ghi vào `12-test-reports.md` theo quy ước bằng chứng ở TR mục 3.5.1, gắn với **một** commit.

| # | Kiểm tra gì | Cách làm | Đạt khi | Liên kết |
|---|---|---|---|---|
| K1 | Máy chủ đang chạy | Mở `https://<tên miền production>/api/health` | Thấy `{"status":"ok"}` | LLD A18 |
| K2 | Giao diện và điều hướng SPA | Mở tên miền production; tải lại trang khi đang ở `/c/<id>` | Thấy trang đăng nhập; tải lại không ra lỗi 404 của Vercel | HLD ADR-04 |
| K3 | Kênh WebSocket mã hóa | Đăng nhập → F12 → Network → lọc **WS** | Có kết nối `wss://<tên miền>/api/socket.io/?…transport=websocket`, trạng thái **101** | TC-35, NFR-01 |
| K4 | Gửi tin realtime | Hai cửa sổ ẩn danh (A, B) chat với nhau | Tin hiện ở bên kia mà không tải lại trang | AT-02 |
| K5 | Tự nối lại sau thời hạn function | Để hội thoại A–B mở hơn **5 phút**; quan sát tab WS (kết nối cũ đóng, kết nối mới mở); sau đó A gửi tin | B vẫn nhận tin; không mất tin nào đến trong lúc nối lại (tải bù) | HLD ADR-03; NFR-13; T-WS-08 |
| K6 | Dữ liệu còn sau khi deploy lại | Gửi tin `Trước khi deploy lại` → Deployments → **Redeploy** → tải lại trang | Tin vẫn còn | TC-21, NFR-07 |
| K7 | Phân quyền người ngoài | Theo AT-06: tài khoản thứ ba mở `/api/conversations/<id>/messages` | Mã 404, không có nội dung tin | TC-33, NFR-04 |
| K8 | Phân quyền trưởng nhóm | Theo TC-27: thành viên thường gọi đổi tên nhóm | Mã 403, tên nhóm không đổi | TC-27 |
| K9 | Đăng xuất hủy phiên ở mọi kết nối | Mở 2 tab cùng tài khoản → đăng xuất ở tab 1 | Tab 2 bị đẩy về trang đăng nhập ngay (kể cả khi hai tab nối vào hai instance khác nhau) | TC-08, T-RT-02 |
| K10 | Cờ cookie | F12 → Application → Cookies | Cookie `sid` có `HttpOnly`, `Secure`, `SameSite=Strict` | LLD C-04 |

### 3.8 Xử lý sự cố

| Triệu chứng | Nguyên nhân thường gặp | Cách xử lý |
|---|---|---|
| Bản deploy báo lỗi ngay, có đường dẫn mời vào team | Gói Hobby: tác giả commit không phải chủ tài khoản Vercel [QS-14/11] | Chủ tài khoản bấm Redeploy hoặc dùng Deploy Hook (V8); hoặc nâng gói Pro (OQ-78) |
| Không import được repo, báo cần gói Pro | Repo private thuộc tổ chức GitHub, tài khoản Vercel gói Hobby | Bước V1 |
| Build lỗi khi cài `better-sqlite3` hoặc `argon2` | Phiên bản Node khác 22 | Settings → Node.js Version = 22.x; kiểm tra `engines` |
| Build lỗi ở bước migration: thiếu `DATABASE_URL` | Biến chưa khai báo cho Production | Bước V4. Bản preview thì bỏ qua migration (log ghi `Bỏ qua migration: VERCEL_ENV=preview…`) – đúng thiết kế |
| Bản preview mở được giao diện nhưng mọi `/api/*` lỗi 500 | Bản preview không có `DATABASE_URL` (biến chỉ khai báo cho Production) | Đúng thiết kế (HLD ADR-05): preview chỉ để xem giao diện |
| Build lỗi `sh: tsc: command not found` ở bước `typecheck`; log ghi `added 186 packages` | `NODE_ENV=production` làm `npm ci` bỏ qua devDependencies | Thêm biến `NPM_CONFIG_INCLUDE=dev` cho Production (mục 3.5), rồi Redeploy |
| WS báo `Unexpected response code: 404`; gọi `/api/socket.io/` thấy header `X-Vercel-Error: NOT_FOUND`; tin không gửi được, đăng xuất không đẩy tab khác ra | `vercel.json` thiếu quy tắc `/api/:path*/` cho đường dẫn có `/` ở cuối (Socket.IO client luôn thêm `/`) | Dùng `vercel.json` từ bản sửa ngày 16/11/2026 (LLD 3.11.2), rồi Redeploy |
| Log build có lỗi `ERR_MODULE_NOT_FOUND` khi gọi `/api/*` | Cài đặt dự án ghi đè lệnh build, nên bước gộp máy chủ không chạy | Bước V3: để trống Build Command, Output Directory, Install Command |
| `/api/health` trả 500, log có lỗi kết nối CSDL | Sai chuỗi kết nối; CSDL Neon đang tạm nghỉ hoặc hết hạn mức | Kiểm tra `DATABASE_URL`; xem trang quản lý Neon |
| Đăng nhập được nhưng bị đẩy ra ngay; Console báo `ORIGIN_NOT_ALLOWED` | `ALLOWED_ORIGIN` không khớp **chính xác** địa chỉ trên thanh trình duyệt (thiếu `https://`, thừa `/`, đang mở bản preview) | Sửa `ALLOWED_ORIGIN` (V6) rồi Redeploy; chỉ kiểm tra realtime trên tên miền production |
| Mọi API trả **401** ngay sau khi đăng nhập | `COOKIE_SECURE` sai với môi trường | Vercel: `true`; local `http`: `false` |
| WS kết nối được nhưng người nhận không thấy tin; tải lại trang mới thấy | Hai người nối vào hai instance, Redis adapter chưa chạy (thiếu `REDIS_URL` hoặc dùng nhầm địa chỉ REST) | Kiểm tra `REDIS_URL` dạng `rediss://`; xem Runtime Logs có dòng `redis_error` không |
| Cứ khoảng 5 phút thấy chữ "mất kết nối" rồi tự hết | Function chạm thời hạn 300 giây (gói Hobby) | **Hành vi đã chấp nhận** (HLD ADR-03, OQ-75). Không phải lỗi |
| Tin gửi đúng lúc đang nối lại hiện "Gửi lỗi" | Như trên | Bấm "Gửi lại" (FRS-17); tin không bị lưu trùng nhờ `clientMessageId` |
| Tải lại trang `/c/<id>` ra lỗi 404 của Vercel | Thiếu quy tắc chuyển mọi đường dẫn về `index.html` trong `vercel.json` | LLD mục 3.11.2 |
| **403** `NOT_GROUP_OWNER`; **404** `CONVERSATION_NOT_FOUND` | Không phải trưởng nhóm; không phải thành viên | Đây là hành vi đúng (NH-03, AT-06) |
| Local: `EADDRINUSE :::3000` | Lần chạy trước chưa tắt | Linux/macOS: `lsof -i :3000` rồi `kill <PID>`. Windows: `netstat -ano \| findstr :3000` rồi `taskkill /PID <PID> /F` |
| Local: máy chủ dừng, báo cấu hình không hợp lệ | Chưa tạo `.env` | `cp .env.example .env` |

Xem nhật ký khi chạy: Vercel → dự án → **Logs** (Runtime Logs). Nhật ký **không** chứa mật khẩu, chuỗi phiên hay nội dung tin [HLD G-06].

### 3.9 Sao lưu, khôi phục, quay lại phiên bản trước – mức MVP

Mức MVP: thao tác **thủ công**, **không cam kết thời gian khôi phục hay SLA**.

| Mã | Tình huống | Cách làm | Ghi chú |
|---|---|---|---|
| BK-01 | Sao lưu CSDL trước buổi demo | Trên trang quản lý Neon: tạo một nhánh CSDL (branch) đặt tên `truoc-demo-YYYYMMDD` từ nhánh chính | Tên chức năng có thể khác; kiểm tra khi làm. **Không** đưa bản sao lưu vào Git |
| BK-02 | Sao lưu bằng dòng lệnh (nếu có công cụ `pg_dump`) | `pg_dump "<chuỗi kết nối>" > backup-YYYYMMDD.sql` | Không dán chuỗi kết nối vào tài liệu hay chat |
| RS-01 | Khôi phục CSDL | Dùng chức năng khôi phục/nhánh của Neon, hoặc nạp lại tệp `pg_dump`, rồi làm K1, K6 | – |
| RB-01 | Gắn nhãn phiên bản trước khi demo | `git tag demo-YYYYMMDD` rồi `git push origin demo-YYYYMMDD` | Gắn với TR mục 3.1.3 |
| RB-02 | Quay lại bản deploy trước trên Vercel | Deployments → bản deploy cũ đang chạy tốt → **Instant Rollback** (hoặc **Promote to Production**) | Chỉ đổi mã đang chạy, **không** đổi dữ liệu |
| RB-03 | Hủy một thay đổi lỗi đã lên `main` | `git revert <commit>` rồi push | **Không** dùng `git push --force` lên `main` |
| RB-04 | Bản cũ có cấu trúc CSDL khác | Khôi phục bản sao CSDL tạo **cùng thời điểm** với bản đó (RS-01) rồi mới RB-02 | MVP **không** có migration chạy lùi |
| BK-03 | Local | Dừng máy chủ, chép `data/chat.db` cùng các tệp `-wal`, `-shm` (nếu có) | Thư mục `data/` có trong `.gitignore` |

### 3.10 Phương án dự phòng

**D1 – GitHub Codespaces** (khi Vercel chưa chạy được): mở repo → **<> Code** → **Codespaces** → **Create codespace on main** → trong Terminal chạy `npm install`, `cp .env.example .env`, sửa `.env` (`NODE_ENV=production`, `COOKIE_SECURE=true`, `ALLOWED_ORIGIN` = kết quả của lệnh `echo "https://${CODESPACE_NAME}-3000.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN}"`), rồi `npm run build` và `npm start` → thẻ **PORTS** → chuột phải cổng **3000** → **Port Visibility → Public** [GH]. Dùng SQLite trong Codespace, không cần Redis. Lưu ý [GH]: Codespace tự dừng sau 30 phút không dùng; địa chỉ đổi khi tạo Codespace mới; demo xong chuyển cổng về Private (OQ-64). Cách chạy này vẫn dùng được sau khi đổi đường dẫn Socket.IO thành `/api/socket.io`, vì máy chủ và giao diện đổi cùng lúc.

**D3 – Video 3–5 phút:** quay theo kịch bản ở mục 3.12.2, ưu tiên quay trên Vercel. Video quay trên `http://localhost` **không** chứng minh được NFR-01; phải nói rõ trong video.

### 3.11 README

README đã có hướng dẫn chạy local (PR #5) và đã bổ sung phần Vercel cùng phần mã: biến `REDIS_URL`, đường dẫn `/api/socket.io`, lệnh `npm run vercel-build`, lệnh chạy test trên PostgreSQL và Redis, ghi chú trỏ tới tài liệu này. OQ-63 đã xong.

### 3.12 Chuẩn bị demo [PDF mục 8]

#### 3.12.1 Danh sách kiểm tra trước buổi demo

| # | Việc | Xong? |
|---|---|---|
| C1 | Bản Production trên Vercel ở trạng thái **Ready**; K1 đến K5 đạt (mục 3.7) | ☐ |
| C2 | Ghi lại commit đang chạy (Deployments → bản Production → commit) và gắn tag (RB-01) | ☐ |
| C3 | Đã sao lưu CSDL (BK-01) | ☐ |
| C4 | Dữ liệu ở trạng thái mong muốn: CSDL sạch, hoặc chỉ có tài khoản đã chuẩn bị | ☐ |
| C5 | Mở sẵn 3 cửa sổ ẩn danh, **chưa đăng nhập**, đều ở tên miền production (không phải preview); AT-01 cần đăng ký mới ngay khi demo | ☐ |
| C6 | Có sẵn tên đăng nhập mới cho AT-01 (`test.a<ngàygiờ>`, `test.b<ngàygiờ>`) | ☐ |
| C7 | Phân vai: một người thao tác, một người thuyết minh, một người ghi kết quả vào `12-test-reports.md` | ☐ |
| C8 | Báo trước cho người xem: khoảng 5 phút kết nối tự nối lại một lần (gói Hobby) | ☐ |
| C9 | Có sẵn video dự phòng (mục 3.12.2) và đã thử phương án D1 | ☐ |
| C10 | Tắt thông báo của máy tính; phóng to chữ trình duyệt | ☐ |

#### 3.12.2 Kịch bản demo / video 3–5 phút

Nguyên tắc: quay **sản phẩm thật đang chạy**, liền một mạch; thấy rõ **thanh địa chỉ** và **đồng hồ**; không cắt ghép làm sai thứ tự hay thời gian.

| Thời điểm (gợi ý) | Nội dung | Bước nghiệm thu |
|---|---|---|
| 0:00 – 0:20 | Giới thiệu: tên nhóm, commit đang chạy, địa chỉ `https://…vercel.app` | – |
| 0:20 – 1:00 | Hai cửa sổ ẩn danh đăng ký mới rồi đăng nhập | AT-01 |
| 1:00 – 1:40 | Chat 1-1 tiếng Việt có dấu; hai cửa sổ cạnh nhau cho thấy tin đến ngay | AT-02 |
| 1:40 – 2:40 | Tạo nhóm 3 người, nhắn tin nhóm, thêm rồi xóa một thành viên, chỉ vào tin hệ thống | AT-03 |
| 2:40 – 3:10 | Gửi 3 tin khi người nhận đang ở hội thoại khác → badge 3 → mở → badge về 0 | AT-04 |
| 3:10 – 3:40 | Đăng xuất, đăng nhập lại, cuộn lịch sử | AT-05 |
| 3:40 – 4:20 | Tài khoản thứ ba mở đường dẫn API của hội thoại 1-1 → 404, không có nội dung | AT-06 |
| 4:20 – 5:00 | (Nếu còn thời gian) DevTools cho thấy `wss://…/api/socket.io`; Redeploy rồi tải lại, dữ liệu còn nguyên | NFR-01, NFR-07 |

Lưu video ngoài repository, ghi đường dẫn vào báo cáo (TR mục 3.5.1). Video **không** thay được việc ghi kết quả từng test vào `12-test-reports.md`.

## 4. Bảng truy vết yêu cầu

| Yêu cầu | Nội dung trong tài liệu này |
|---|---|
| PDF mục 8 – README hướng dẫn chạy local | Mục 3.4, 3.11 |
| PDF mục 8 – demo online hoặc video 3–5 phút | Mục 3.6, 3.10, 3.12 |
| NFR-01 – HTTPS/WSS | Mục 3.1; kiểm tra K3, K10 |
| NFR-03 – phiên có hạn, đăng xuất hủy phiên | `SESSION_TTL_HOURS`; kiểm tra K9 |
| NFR-04 – người ngoài không đọc được | Kiểm tra K7, K8 |
| NFR-05 – tin đến < 2 giây | Vùng `sin1` và CSDL, Redis cùng vùng (mục 3.6, V4–V5); kiểm tra K4 |
| NFR-07 – dữ liệu không mất khi khởi động lại | PostgreSQL (V4); kiểm tra K6; mục 3.9 |
| NFR-13 – tự kết nối lại | Kiểm tra K5; mục 3.8 |
| CH-02 / AT-01 – AT-06 | Kiểm tra K4; kịch bản mục 3.12.2 |

Tài liệu này không đặt thêm yêu cầu nghiệp vụ nào.

## 5. ASSUMPTIONS / OPEN QUESTIONS

### 5.1 Câu hỏi mới cần quyết định

Số hiệu nối tiếp LLD bản 0.3 (OQ-77).

| Mã | Câu hỏi | Ảnh hưởng | Giả định tạm đang áp dụng |
|---|---|---|---|
| OQ-78 | Gói Hobby chỉ tự deploy commit của chủ tài khoản. Deploy thế nào? | Mục 3.6 (V7, V8); mục 3.2 | **Đã chốt (14/11/2026):** thành viên (và Claude) gộp mã vào `main`; khi cần deploy, tài khoản nhóm (qnet1) kích hoạt theo V8. Cách cụ thể (Redeploy, Deploy Hook hay PR nhỏ) ghi lại sau lần chạy đầu. |
| OQ-79 | Dùng lại dự án Vercel đang có hay tạo mới? | Mục 3.6 (V2) | **Đã chốt (14/11/2026):** dùng lại dự án `chat-mvp-nhom-1` ở team `qnettraining1-5653` |
| OQ-80 | Ai giữ chuỗi kết nối Neon và Upstash? Ai được vào trang quản lý hai dịch vụ này? | Bảo mật; mục 3.9 | Chỉ chủ tài khoản Vercel; chuỗi kết nối chỉ nằm trong biến môi trường của Vercel |

### 5.2 Câu hỏi kế thừa có ảnh hưởng tới triển khai

| Mã | Nội dung | Giả định |
|---|---|---|
| OQ-63 | Cập nhật README | **Đã xong** cho chạy local (PR #5); phần Vercel bổ sung theo mục 3.11 |
| OQ-64, OQ-65 | Cổng Public và tài khoản Codespaces | Chỉ áp dụng khi dùng dự phòng D1 |
| OQ-66 | Mật khẩu seed | Không còn áp dụng: không có lệnh seed; tài khoản demo đăng ký qua giao diện |
| OQ-67 | Phiên bản Node.js | Đã chốt 22.x; `.devcontainer/` chỉ cần nếu dùng D1 thường xuyên |
| OQ-74 (HLD) | Chủ repo cá nhân hay tổ chức; gói Vercel | **Đã chốt:** tài khoản cá nhân dùng chung của nhóm; Hobby |
| OQ-75 (HLD) | Nối lại khoảng 5 phút một lần | Đã chấp nhận |
| OQ-76 (HLD) | Cách đóng gói máy chủ cho Vercel | **Đã chốt:** gộp bằng esbuild (LLD 3.11.2) |
| OQ-77 (LLD) | PostgreSQL và Redis để chạy test | Nhánh CSDL riêng trên Neon và CSDL Redis riêng trên Upstash, không dùng CSDL demo |
| OQ-53 (TC) | Đo trong mạng nội bộ | Vercel là đo qua Internet; ghi rõ trong báo cáo |

### 5.3 Lựa chọn của tài liệu này [TK]

| Mã | Giả định | Vị trí |
|---|---|---|
| DP-01 | Bảng lệnh local theo đúng `scripts` hiện có; không có `db:seed` | Mục 3.4 |
| DP-02 | Tài khoản demo tạo bằng đăng ký qua giao diện | Mục 3.4 |
| DP-03 | 9 bước V1–V9 triển khai lên Vercel; biến môi trường chỉ cho Production | Mục 3.6 |
| DP-04 | 10 bước kiểm tra K1–K10, gồm tự nối lại sau 5 phút | Mục 3.7 |
| DP-05 | Bảng xử lý sự cố cho Vercel và local | Mục 3.8 |
| DP-06 | Sao lưu bằng nhánh CSDL Neon hoặc `pg_dump`; quay lại bằng Instant Rollback; không có SLA | Mục 3.9 |
| DP-07 | D1 và D3 làm dự phòng | Mục 3.10 |
| DP-08 | Danh sách kiểm tra demo và kịch bản 5 phút | Mục 3.12 |

> Tài liệu này **không** khẳng định ứng dụng đã chạy trên hạ tầng Vercel hay đã có WSS. Phần mã đã được kiểm chứng trên máy làm việc (mục 3.2), chưa trên Vercel. Mọi bước kiểm tra ở mục 3.7 là **cách kiểm tra**, không phải kết quả.

## 6. Lịch sử thay đổi

| Phiên bản | Ngày | Nội dung thay đổi | Người thực hiện |
|---|---|---|---|
| 0.0 | 2026-11-13 | Tạo khung tài liệu trống | Nhóm 1 |
| 0.1 | 2026-11-14 | Soạn bản nháp đầu: sơ đồ triển khai, yêu cầu trước khi bắt đầu, mở Codespace bằng giao diện, mẫu `.env.example`, script đề xuất (TODO), seed 3 tài khoản, chuyển tiếp cổng và giới hạn Codespaces, kiểm tra sau triển khai, xử lý sự cố, sao lưu, README đề xuất, chuẩn bị demo và video | Nhóm 1 – vai trò Architect/QA |
| 0.2 | 2026-11-14 | Viết lại theo HLD và LLD bản 0.3: môi trường demo và nghiệm thu là **Vercel** (D4), Codespaces và video là dự phòng; thêm mục 3.2 hiện trạng sẵn sàng triển khai (gồm dự án Vercel đã có và các bản deploy thất bại); bảng lệnh local theo `scripts` thật; biến môi trường cho Vercel (thêm `REDIS_URL`); 9 bước V1–V9 trên Vercel (Neon, Upstash qua Marketplace); 10 bước kiểm tra K1–K10; xử lý sự cố, sao lưu và quay lại bản trước cho Vercel; bỏ lệnh seed; thêm OQ-78 đến OQ-80 | Nhóm 1 – vai trò Architect/QA (soạn bằng Claude) |
| 0.3 | 2026-11-14 | Ghi các quyết định của nhóm: chủ repo là tài khoản cá nhân dùng chung, Vercel gói Hobby (OQ-74); dùng lại dự án Vercel ở team `qnettraining1-5653` (OQ-79); thành viên gộp mã, tài khoản nhóm kích hoạt deploy (OQ-78). Sửa mục 3.2, 3.3, bước V1, V2, V7, V8. | Nhóm 1 – vai trò Architect/QA (soạn bằng Claude) |
| 0.4 | 2026-11-14 | Cập nhật sau khi gộp phần mã cho Vercel: mục 3.2 ghi mã đã sẵn sàng và kết quả thử đóng gói bằng Vercel CLI; bỏ nhãn [CHỜ MÃ]; bước V7 đã xong, V9 ghi dòng log cần thấy; thêm 2 dòng xử lý sự cố (preview, ghi đè lệnh build); mục 3.11 README đã cập nhật; OQ-76 đã chốt. | Nhóm 1 – vai trò Architect/QA (soạn bằng Claude) |
| 0.5 | 2026-11-16 | Sau lần triển khai thật đầu tiên (commit `4701ea9`): mục 3.2 ghi kết quả; mục 3.5 thêm biến `NPM_CONFIG_INCLUDE=dev`; bước V6 thành 8 biến; mục 3.8 thêm 2 dòng (`tsc: command not found`; WebSocket 404 do thiếu quy tắc `/api/:path*/` trong `vercel.json`). | Nhóm 1 – vai trò Architect/QA (soạn bằng Claude) |
| 0.6 | 2026-11-16 | (Đánh số lại từ 0.5 khi gộp `main`.) Mục 3.5: ghi chú biến `ANON_MESSAGE_TTL_SECONDS` của phần mở rộng AD – Nhóm chat ẩn danh [QĐ-AD] (chỉ dùng local, bị bỏ qua ở production, không khai báo trên Vercel) và việc không có bộ hẹn giờ dọn tin trên Vercel (HLD ADR-06). Không đổi cách triển khai. | Nhóm 1 |
