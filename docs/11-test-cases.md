# 11 - Test Cases

| Mục | Nội dung |
|---|---|
| Dự án | Ứng dụng chat nội bộ (MVP) – Nhóm 1 |
| Tệp | `docs/11-test-cases.md` |
| Phiên bản | 0.7 |
| Ngày | 2026-11-15 |
| Người soạn | Nhóm 1 – vai trò QA (họ tên thành viên: chưa cung cấp) |
| Người duyệt | Chưa xác định (BRD OQ-04) |
| Trạng thái | Phần MVP (TC, AT): sẵn sàng để chạy, **chưa có đợt chạy bằng tay nào** được ghi nhận. Phần AD (mục 3.9): phần tự động của T-AD-01 đến T-AD-54 **đã viết và đã chạy**, PASS tại commit `3acddd5` (nhánh `feat/ad-nhom-an-danh`), xem mục 3.9.10. Phần bằng tay của AD và T-AD-E2E-01 **chưa chạy**. Kết quả chi tiết ghi ở `12-test-reports.md`. |

> **Ký hiệu nguồn dùng trong tài liệu**
> - **[PDF]**: đề bài của giảng viên. Nguồn duy nhất cho yêu cầu nghiệp vụ và điều kiện ĐẠT (mục 4, 5, 9).
> - **[SRS] / [FRS] / [US] / [LLD]**: kế thừa từ `02-srs.md`, `03-frs.md`, `05-user-stories.md`, `09-detailed-design.md`.
> - **[UI]**: tên nút, nhãn, đường dẫn lấy từ bản thiết kế `docs/ui-design/ui-design.html` bản 2.0 (bản 2.0 giữ nguyên mọi tên nút, nhãn, đường dẫn mà các bước test dùng).
> - **[QĐ-AD]**: quyết định ngày 15/11/2026 đưa phần mở rộng AD – Nhóm chat ẩn danh vào phạm vi (SRS v0.3 mục 3.9; FRS v0.4; LLD v0.6 mục 3.14). Test AD ở mục 3.9.
> - **[TK]**: lựa chọn của tài liệu này (dữ liệu test, cách bấm giờ, thứ tự chạy). Danh sách ở mục 5.3.

## 1. Mục đích

Tài liệu này là **bộ bài kiểm tra có thể làm lại bằng tay**. Một người không làm IT, ví dụ lãnh đạo hay giảng viên, đọc từng dòng và tự làm theo được, rồi tự kết luận ứng dụng đạt hay chưa đạt.

Mỗi bài kiểm tra (test case, viết tắt TC) ghi rõ:

- kiểm tra yêu cầu nào của đề bài (cột "Mã yêu cầu");
- cần chuẩn bị gì trước (cột "Tiền điều kiện");
- bấm gì, gõ gì, theo thứ tự nào (cột "Các bước");
- dùng đúng dữ liệu nào (cột "Dữ liệu");
- màn hình phải hiện **chính xác** cái gì, hoặc số đo phải nhỏ hơn bao nhiêu, thì mới coi là đạt (cột "Kết quả mong đợi").

Tài liệu này **không** chứa kết quả. Người làm test ghi kết quả, bằng chứng và lỗi vào `12-test-reports.md`.

## 2. Nguồn tham chiếu và phạm vi

### 2.1 Nguồn tham chiếu

| Mã | Tài liệu | Dùng để |
|---|---|---|
| REF-01 | PDF đề bài "Xây dựng ứng dụng chat nội bộ (MVP)", 5 trang | Mục 3 (15 mã bắt buộc), **mục 4** (yêu cầu phi chức năng), **mục 5** (6 bước nghiệm thu, chép nguyên văn ở mục 3.4), mục 9 (điều kiện ĐẠT) |
| REF-02 | `docs/03-frs.md` bản 0.2 | Luồng chức năng, quyền phía máy chủ AP-01 đến AP-13, **danh mục thông báo mục 3.6** (mọi câu thông báo trong tài liệu này chép nguyên văn từ đây) |
| REF-03 | `docs/05-user-stories.md` bản 0.2 | Tiêu chí chấp nhận AC-xx, phủ 6 bước nghiệm thu (mục 3.8) |
| REF-04 | `docs/09-detailed-design.md` bản 0.2 | API A1–A18, mã lỗi máy (mục 3.4.3), sự kiện realtime (mục 3.5), migration CSDL (mục 3.10), ma trận 50 test tự động (mục 3.12) |
| REF-05 | `docs/02-srs.md` bản 0.2; `docs/10-ui-ux.md`; `docs/ui-design/ui-design.html` | Mã NFR-xx; tên nút và nhãn trên giao diện |
| REF-06 | `docs/13-deployment.md` bản 0.1 | Cách chạy ứng dụng, seed 3 tài khoản, khởi động lại máy chủ |

Theo xác nhận của người giao việc ngày 14/11/2026, các tài liệu trên đã được duyệt. Phần đầu của các tệp này vẫn ghi "Draft" (xem OQ-69).

### 2.2 Phạm vi và chiến lược kiểm thử

| Loại test | Cách làm | Mã test | Nguồn |
|---|---|---|---|
| **Nghiệm thu** | Làm bằng tay, đúng 6 bước của đề bài, trên **3 cửa sổ trình duyệt** độc lập (mục 3.1.6) | AT-01 đến AT-06 | PDF mục 5 |
| Chức năng | Làm bằng tay. Mỗi mã TK/CH/NH/TB có **ít nhất 2 test**: một test đúng, một test sai hoặc ở giá trị biên | TC-01 đến TC-32, TC-44 đến TC-47, TC-50, TC-51 | PDF mục 3 |
| Bảo mật | Bằng tay, có dùng cửa sổ Console của trình duyệt (đoạn lệnh H1) và công cụ đọc CSDL ở **môi trường test** | TC-05, TC-08, TC-09, TC-27, TC-33 đến TC-35, TC-49, TC-50 | PDF mục 4 |
| Phi chức năng | Bấm giờ, nhiều trình duyệt, nhiều cỡ màn hình, tiếng Việt, khởi động lại máy chủ, mất mạng | TC-21, TC-36 đến TC-43, TC-48 | PDF mục 2, 4 |
| Test tự động | **Đề xuất**, theo LLD mục 3.12. Mã test **chưa viết, chưa chạy** (mục 3.7) | T-xx | [LLD] |
| Phần mở rộng AD (Could) | Tự động là chính; bằng tay cho phần giao diện và kịch bản AT-AD (mục 3.9) | T-AD-01 đến T-AD-54, T-AD-E2E-01 | [QĐ-AD]; SRS mục 3.9 |

**Không thuộc phạm vi:** các tính năng ở PDF mục 6 (CH-04, CH-05, NH-05, TB-03, QT-xx, TN-xx, TK-07 đến TK-11), trừ TN-12 trong nhóm ẩn danh (T-AD-38, T-AD-39). Nếu giao diện có các tính năng này thì ghi lỗi "ngoài phạm vi" (TC-43).

### 2.3 Cách đọc bảng test

| Cột | Ý nghĩa |
|---|---|
| Mã TC | Mã bài kiểm tra. Mã được giữ nguyên qua các phiên bản; TC mới được đánh số tiếp (TC-47 trở đi), nên số thứ tự trong bảng có chỗ không liền nhau. |
| Mã yêu cầu | Mã trong PDF mục 3 (TK, CH, NH, TB) hoặc mã yêu cầu phi chức năng NFR-xx của SRS |
| Các bước | "máy A" là cửa sổ trình duyệt đang đăng nhập bằng `an.nguyen`; tương tự máy B, C, D, E (mục 3.1.2). Chữ trong ngoặc kép là **tên nút hoặc nhãn đúng như trên màn hình**. |
| Dữ liệu | Gõ đúng như trong dấu `…`. Mã D-xx, S-x, H-x tra ở mục 3.1. |
| Kết quả mong đợi | Câu thông báo trong ngoặc kép phải **khớp nguyên văn**, kể cả dấu chấm. Một điểm không khớp là FAIL. |
| Ưu tiên | **P1**: thuộc điều kiện ĐẠT (PDF mục 4, 5). **P2**: bắt buộc theo PDF mục 3 nhưng không nằm trong 6 bước nghiệm thu. **P3**: "khuyến khích" hoặc nhóm tự đề xuất. |

## 3. Nội dung chính

### 3.1 Môi trường và dữ liệu test

#### 3.1.1 Môi trường – điền khi bắt đầu đợt test

| Mục | Giá trị | Ghi chú |
|---|---|---|
| Địa chỉ ứng dụng (`<URL>`) | `<…>` | Ví dụ `http://localhost:3000` khi chạy trên máy, hoặc địa chỉ Codespaces (`13-deployment.md`). TC-35 (HTTPS) chỉ kiểm được ở địa chỉ `https://`. |
| Phiên bản mã nguồn (commit) | `<…>` | Lấy trên GitHub: trang repository → dòng commit mới nhất của nhánh `main`. Mọi kết quả phải gắn với **một** commit. |
| Loại mạng | `<mạng nội bộ / Internet>` | Đề bài đo "< 2 giây" trong **mạng nội bộ** (OQ-53) |
| Trình duyệt và phiên bản | Chrome `<…>`, Edge `<…>`, Firefox `<…>`, Safari `<…>` | Xem trong menu → Trợ giúp → Giới thiệu (About) |
| Vị trí tệp CSDL | `<…>` | Theo biến `DATABASE_URL` trong `.env`, mặc định `data/chat.db` trong thư mục máy chủ (LLD mục 3.11) |
| Người test, ngày giờ | `<…>` | – |

#### 3.1.2 Tài khoản test [TK]

Đây là **dữ liệu test**, không phải người dùng thật. Mọi tài khoản dùng chung mật khẩu `Matkhau123` (10 ký tự, có chữ và số, hợp lệ theo TK-02).

| Gọi là | Tên đăng nhập | Tên hiển thị | Cách tạo | Vai trò trong test |
|---|---|---|---|---|
| A | `an.nguyen` | An Nguyễn | Seed (`npm run db:seed`) hoặc tự đăng ký ở bước P-03 | Trưởng nhóm trong các test nhóm |
| B | `binh.tran` | Trần Thị Bình | Như A | Người chat 1-1 với A; thành viên nhóm |
| C | `chi.le` | Lê Thị Chi | Như A | Thành viên nhóm; người gửi trong test lịch sử |
| D | `dung.pham` | Phạm Đức Dũng | **Tự đăng ký trong TC-01** (không seed) | Được thêm rồi bị xóa khỏi nhóm |
| E | `em.vo` | Võ Văn Em | Tự đăng ký ở bước P-03 (không seed) | **Người ngoài cuộc**: không thuộc hội thoại nào của A và B |

Bộ nghiệm thu AT-01 đến AT-06 dùng **hai tài khoản mới** tạo ngay trong AT-01, gắn thêm ngày giờ để chạy lại nhiều lần không bị trùng (định dạng `ddhhmm`, 6 chữ số):

| Gọi là | Tên đăng nhập | Tên hiển thị |
|---|---|---|
| N1 | `test.a<ddhhmm>`, ví dụ `test.a141530` | Kiểm Thử A |
| N2 | `test.b<ddhhmm>`, ví dụ `test.b141530` | Kiểm Thử B |

#### 3.1.3 Chuỗi dữ liệu test

Muốn dán một chuỗi dài hoặc chuỗi đặc biệt: mở Console (mục 3.1.5), gõ lệnh ở cột "Cách lấy", nhấn Enter. Chuỗi đã nằm trong bộ nhớ tạm; bấm vào ô cần nhập và nhấn **Ctrl+V** (trên Mac: Cmd+V).

| Mã | Dữ liệu | Cách lấy | Dùng ở |
|---|---|---|---|
| D-VN | `Tiếng Việt có dấu: ắ ằ ẳ ẵ ặ ơ ư đ Đ Ỗ Ữ Ỹ` | Gõ trực tiếp, hoặc chép từ tài liệu này | TC-17, TC-38, AT-02 |
| D-ML | Dòng 1: `Chào bạn, họp lúc 9 giờ nhé!` · nhấn **Shift+Enter** · dòng 2: `Phòng 302.` | Gõ trực tiếp | TC-17 |
| D-5000 | Đúng 5.000 chữ `ắ` | `copy('ắ'.repeat(5000))` | TC-18 |
| D-5001 | Đúng 5.001 chữ `ắ` | `copy('ắ'.repeat(5001))` | TC-18 |
| D-HTML | `<b>xin chào</b>` | Gõ trực tiếp | TC-19 |
| D-SP | Chỉ gồm dấu cách và dấu xuống dòng | Gõ 3 dấu cách, Shift+Enter, 2 dấu cách | TC-19 |
| D-50 / D-51 | Đúng 50 / 51 chữ `Đ` | `copy('Đ'.repeat(50))` / `copy('Đ'.repeat(51))` | TC-13 |
| D-101 | Đúng 101 chữ `Đ` | `copy('Đ'.repeat(101))` | TC-24 |
| D-NFC | Chữ `Bình` gõ theo kiểu **dấu tổ hợp** (chữ i và dấu huyền là hai ký tự riêng) | `copy('Bình')` | TC-48 |

Đã chạy thử khi soạn (14/11/2026, Node.js): `'ắ'` là 1 ký tự; `'Bình'` dài 5 ký tự, sau khi chuẩn hóa NFC thành `Bình` dài 4 ký tự. Đây là kiểm tra dữ liệu, **không** phải kiểm thử ứng dụng.

#### 3.1.4 Câu lệnh chuẩn bị dữ liệu S0–S5 – chỉ dùng ở **môi trường test**

**Tuyệt đối không** chạy trên dữ liệu thật (OQ-55). Có hai cách chạy:

- **Trên máy tính có giao diện** [TK]: cài phần mềm miễn phí *DB Browser for SQLite* → "Open Database" → chọn tệp CSDL (mục 3.1.1) → thẻ "Execute SQL" → dán câu lệnh → nhấn **Ctrl+Enter** (Mac: Cmd+Enter) → với câu lệnh có sửa dữ liệu (S1, S3), bấm **"Write Changes"** (Ctrl+S) → bấm **"Close Database"** để trả tệp lại cho máy chủ. Không đóng tệp thì máy chủ có thể báo lỗi khi ghi tin.
- **Trên Codespaces hoặc máy chủ không có giao diện**: mở Terminal, chạy `sqlite3 data/chat.db`, dán câu lệnh, gõ `.quit` để thoát (OQ-72).

```sql
-- S0: xem danh sách tài khoản và mã số (id) của từng người
SELECT id, username, display_name FROM users ORDER BY id;

-- S1: tạo đúng 120 tin "Tin 001" … "Tin 120" do chi.le gửi cho dung.pham.
-- Điều kiện: chi.le ĐÃ mở hội thoại với dung.pham trên giao diện nhưng CHƯA gửi tin nào.
-- Chỉ chạy MỘT lần. Chạy lần hai sẽ có 240 tin.
WITH RECURSIVE
  u AS (SELECT (SELECT id FROM users WHERE username = 'chi.le')    AS nguoi_gui,
               (SELECT id FROM users WHERE username = 'dung.pham') AS nguoi_nhan),
  c AS (SELECT conversations.id AS hoi_thoai, u.nguoi_gui FROM conversations, u
        WHERE type = 'direct'
          AND direct_user_low_id  = min(u.nguoi_gui, u.nguoi_nhan)
          AND direct_user_high_id = max(u.nguoi_gui, u.nguoi_nhan)),
  n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 120)
INSERT INTO messages (conversation_id, sender_id, type, content)
SELECT c.hoi_thoai, c.nguoi_gui, 'text', 'Tin ' || printf('%03d', n.i)
FROM c, n ORDER BY n.i;

UPDATE conversations
SET last_message_id = (SELECT max(id) FROM messages m WHERE m.conversation_id = conversations.id),
    last_message_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE id IN (SELECT conversation_id FROM messages WHERE content = 'Tin 120');

-- S1-KT: kiểm tra S1 đã chạy đúng. Kết quả phải là 120.
SELECT count(*) AS so_tin FROM messages WHERE content GLOB 'Tin [0-9][0-9][0-9]';

-- S2: xem mật khẩu của dung.pham được lưu ở dạng nào (TC-05)
SELECT username, substr(password_hash, 1, 10) AS dau_chuoi, length(password_hash) AS do_dai
FROM users WHERE username = 'dung.pham';

-- S3: ép mọi phiên đang dùng của an.nguyen hết hạn ngay (TC-09).
-- Phải lùi cả created_at, vì bảng có ràng buộc expires_at > created_at.
UPDATE sessions
SET expires_at = strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 minute'),
    created_at = strftime('%Y-%m-%dT%H:%M:%fZ','now','-2 minutes')
WHERE user_id = (SELECT id FROM users WHERE username = 'an.nguyen') AND revoked_at IS NULL;

-- S4: đếm số tài khoản (TC-02: số này không được tăng khi đăng ký trùng tên)
SELECT count(*) AS so_tai_khoan FROM users;

-- S5: đếm số hội thoại 1-1 giữa an.nguyen và binh.tran (TC-16: kết quả phải là 1)
SELECT count(*) AS so_hoi_thoai_1_1 FROM conversations
WHERE type = 'direct'
  AND direct_user_low_id  = (SELECT min(id) FROM users WHERE username IN ('an.nguyen','binh.tran'))
  AND direct_user_high_id = (SELECT max(id) FROM users WHERE username IN ('an.nguyen','binh.tran'));
```

Đã chạy thử khi soạn (14/11/2026, SQLite 3.53 qua Python, CSDL tạm tạo từ đúng migration ở LLD mục 3.10): S1 tạo đủ 120 tin đúng thứ tự, `unread` của `dung.pham` tính theo câu lệnh ở LLD mục 3.7.4 bằng 100; S2 trả `$argon2id$`; sau S3 không còn phiên hợp lệ nào; S4, S5 trả đúng số. Đây là chạy thử **câu lệnh**, **không** phải kiểm thử ứng dụng.

#### 3.1.5 Console của trình duyệt và đoạn lệnh H1–H3

**Mở Console:** nhấn **F12** (Mac: Cmd+Option+I) → chọn thẻ **"Console"**. Lần đầu dán lệnh vào Console, Chrome và Edge có thể hiện cảnh báo và chặn việc dán. Khi đó gõ tay `allow pasting`, nhấn Enter, rồi dán lại.

Console chạy **trong chính phiên đăng nhập** của cửa sổ đó, nên lệnh gõ ở máy E là "E đang thử truy cập".

**H1 – gọi thẳng máy chủ (dán một lần cho mỗi cửa sổ, sau mỗi lần tải lại trang thì dán lại):**

```js
async function thu(method, path, body) {
  const r = await fetch(path, { method, headers: { 'Content-Type': 'application/json' },
                                body: body ? JSON.stringify(body) : undefined });
  const text = await r.text();
  console.log(method + ' ' + path + '  →  mã ' + r.status + '\n' + text);
  return r.status;
}
```

Sau khi dán H1, gõ ví dụ `thu('GET', '/api/me')` rồi Enter. Console in ra **mã trạng thái** (ví dụ `mã 200`) và nội dung máy chủ trả về.

| Cần biết | Cách lấy |
|---|---|
| Mã số (id) của chính mình | `thu('GET', '/api/me')` → số sau `"id":` |
| Mã hội thoại đang mở | Nhìn thanh địa chỉ: số ở cuối `…#/hoi-thoai/<số>` [UI]. Nếu không thấy: `thu('GET', '/api/conversations')`, tìm dòng có tên người kia hoặc tên nhóm, lấy số `"id"` ngay trước đó. |

**H2 và H3 – bấm giờ tin đến (dùng cho cách đo M1-b, mục 3.5).** Hai cửa sổ phải chạy trên **cùng một máy tính**, để dùng chung một đồng hồ.

```js
// H2 – dán ở cửa sổ NGƯỜI NHẬN. Gọi cho('Đo 01') TRƯỚC khi người gửi gửi tin "Đo 01".
function cho(noiDung) {
  const ob = new MutationObserver(() => {
    if (document.body.innerText.includes(noiDung)) {
      console.log('NHẬN "' + noiDung + '" lúc', Date.now()); ob.disconnect();
    }
  });
  ob.observe(document.body, { childList: true, subtree: true, characterData: true });
}

// H3 – dán ở cửa sổ NGƯỜI GỬI. In ra thời điểm bấm "Gửi" hoặc nhấn Enter.
document.addEventListener('click', e => {
  if (e.target.closest('button[aria-label="Gửi"], button[type="submit"]')) console.log('GỬI lúc', Date.now());
}, true);
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey && e.target.tagName === 'TEXTAREA') console.log('GỬI lúc', Date.now());
}, true);
```

Đã kiểm tra cú pháp H1–H3 bằng Node.js ngày 14/11/2026. Chưa chạy trên ứng dụng thật.

#### 3.1.6 Chuẩn bị trước đợt test

| Bước | Việc cần làm | Xong |
|---|---|---|
| P-01 | Ứng dụng đang chạy ở `<URL>`; mở `<URL>/api/health` thấy `{"status":"ok"}` | ☐ |
| P-02 | Chuẩn bị **3 cửa sổ trình duyệt độc lập**, đặt cạnh nhau: **Cửa sổ 1** Chrome thường, **Cửa sổ 2** Chrome ẩn danh (Ctrl+Shift+N), **Cửa sổ 3** Firefox (hoặc Edge). Lưu ý: **mọi cửa sổ ẩn danh của cùng một trình duyệt dùng chung một phiên đăng nhập**, nên không mở hai cửa sổ ẩn danh Chrome cho hai tài khoản khác nhau. Khi cần 4–5 tài khoản đăng nhập cùng lúc (đợt 4 ở mục 3.1.7), mở thêm **Cửa sổ 4** Firefox riêng tư (Ctrl+Shift+P) và **Cửa sổ 5** Edge. | ☐ |
| P-03 | Có sẵn tài khoản A, B, C (seed hoặc tự đăng ký) và E (tự đăng ký), đúng tên và mật khẩu ở mục 3.1.2. **Chưa** có tài khoản `dung.pham` (TC-01 sẽ tạo). Kiểm tra bằng S0. | ☐ |
| P-04 | Mở được tệp CSDL bằng một trong hai cách ở mục 3.1.4 | ☐ |
| P-05 | Biết cách khởi động lại máy chủ (`13-deployment.md`): dừng bằng Ctrl+C ở cửa sổ đang chạy máy chủ, chạy lại bằng lệnh khởi động | ☐ |
| P-06 | Bật quay màn hình (ví dụ Xbox Game Bar: Win+Alt+R; Mac: Cmd+Shift+5) ở **30 khung hình/giây** trở lên, cho AT-02 và TC-36 | ☐ |
| P-07 | Mở `12-test-reports.md`, điền mục "Thông tin đợt test" | ☐ |

#### 3.1.7 Thứ tự chạy khuyến nghị [TK]

Một số test cần dữ liệu do test trước tạo ra. Chạy theo thứ tự này để không phải chuẩn bị lại:

| Đợt | Test, theo thứ tự | Thời gian ước lượng |
|---|---|---|
| 1. Nghiệm thu | AT-01 → AT-06 (kèm đo M1 trong AT-02) | 30 phút |
| 2. Tài khoản | TC-01 → TC-07, TC-10 → TC-15, TC-08 | 30 phút |
| 3. Chat 1-1 | TC-16 → TC-19, TC-44, TC-22 | 20 phút |
| 4. Nhóm | TC-23, TC-24, TC-25, TC-51, TC-27, TC-50, TC-26, TC-45, TC-34, TC-46, TC-28, TC-29 | 30 phút |
| 5. Chưa đọc | TC-30, TC-31, TC-32 | 10 phút |
| 6. Dữ liệu lớn | Máy C tìm `dung`, bấm "Phạm Đức Dũng" (**không** gửi tin) → S1 → S1-KT → TC-47 → TC-20 → TC-37 (đo M2) | 20 phút |
| 7. Bảo mật | TC-33, TC-49, TC-35, TC-09 | 20 phút |
| 8. Phi chức năng | TC-36 (nếu chưa đo ở AT-02), TC-38, TC-48, TC-21, TC-41, TC-40, TC-42, TC-43; cuối cùng TC-39 (chạy lại AT trên từng trình duyệt) | 60 phút + 30 phút cho mỗi trình duyệt |

### 3.2 Test case chức năng

#### 3.2.1 Tài khoản (TK)

| Mã TC | Mã yêu cầu | Tiêu đề | Tiền điều kiện | Các bước | Dữ liệu | Kết quả mong đợi | Ưu tiên |
|---|---|---|---|---|---|---|---|
| TC-01 | TK-01 | Đăng ký tài khoản hợp lệ | Chưa có `dung.pham` (S0). Chưa đăng nhập. | 1. Mở `<URL>`.<br>2. Bấm "Chưa có tài khoản? **Đăng ký**".<br>3. Gõ 3 ô "Tên đăng nhập", "Mật khẩu", "Tên hiển thị".<br>4. Bấm nút "Đăng ký". | `dung.pham` / `Matkhau123` / `Phạm Đức Dũng` | Hiện hộp thông báo "Đăng ký thành công. Vui lòng đăng nhập."; chuyển sang trang Đăng nhập; ô "Tên đăng nhập" đã có sẵn `dung.pham`; **chưa** vào màn hình chính (người dùng tự đăng nhập – OQ-16) | P1 |
| TC-02 | TK-01 | Đăng ký trùng tên đăng nhập (khác chữ hoa) | TC-01 đã xong. Ghi lại kết quả S4. | 1. Mở trang Đăng ký.<br>2. Gõ tên `DUNG.PHAM`: ô tự đổi thành chữ thường `dung.pham`.<br>3. Gõ mật khẩu, tên hiển thị; bấm "Đăng ký".<br>4. Chạy lại S4.<br>5. Mở trang Đăng nhập, đăng nhập `dung.pham` / `Matkhau999`. | `DUNG.PHAM` / `Matkhau999` / `Ai Đó` | Bước 3: dưới ô tên đăng nhập hiện "Tên đăng nhập đã tồn tại, vui lòng chọn tên khác."; ô mật khẩu bị xóa trắng. Bước 4: số tài khoản **không** tăng. Bước 5: "Tên đăng nhập hoặc mật khẩu không đúng." | P1 |
| TC-03 | TK-01 | Tên đăng nhập sai định dạng; tên hiển thị trống | Chưa đăng nhập | 1. Mở trang Đăng ký.<br>2. Lần lượt gõ từng tên đăng nhập sai, bấm phím Tab để rời ô.<br>3. Để trống "Tên hiển thị", bấm "Đăng ký". | Tên: `an nguyen` (có dấu cách), `ab` (2 ký tự) | Bước 2, cả hai tên: "Tên đăng nhập phải dài 3–30 ký tự, chỉ gồm chữ thường không dấu, số, dấu chấm hoặc gạch dưới." Bước 3: "Vui lòng nhập tên hiển thị (tối đa 50 ký tự)." Không tạo tài khoản nào. | P2 |
| TC-04 | TK-02 | **Biên** quy tắc mật khẩu: 7 ký tự, toàn chữ, toàn số, đúng 8 ký tự | Chưa đăng nhập | 1. Mở trang Đăng ký; tên đăng nhập `kt.matkhau`, tên hiển thị `Kiểm Tra Mật Khẩu`.<br>2. Lần lượt nhập từng mật khẩu ở cột Dữ liệu, mỗi lần bấm "Đăng ký". | `Abc1234` (7 ký tự) · `abcdefgh` (toàn chữ) · `12345678` (toàn số) · `Matkhau1` (đúng 8, có chữ và số) | 3 mật khẩu đầu: dưới ô mật khẩu hiện "Mật khẩu phải có ít nhất 8 ký tự, gồm cả chữ và số.", không tạo tài khoản. `Matkhau1`: "Đăng ký thành công. Vui lòng đăng nhập." | P1 |
| TC-05 | TK-02, NFR-02 | Mật khẩu lưu dạng băm, không lưu bản gốc | TC-01 đã xong; mở được CSDL test (P-04) | 1. Chạy S2.<br>2. Mở tệp CSDL bằng một trình soạn thảo văn bản bất kỳ (ví dụ Notepad++), nhấn Ctrl+F, tìm `Matkhau123`.<br>3. Làm tương tự với cửa sổ nhật ký (log) của máy chủ. | Câu lệnh S2; chuỗi tìm `Matkhau123` | Bước 1: cột `dau_chuoi` bắt đầu bằng `$argon2id$` (HLD chọn argon2id; nếu nhóm đổi sang bcrypt thì là `$2b$`). Bước 2 và 3: **không** tìm thấy `Matkhau123` ở đâu cả. | P1 |
| TC-06 | TK-03 | Đăng nhập đúng | Có tài khoản A | 1. Mở `<URL>`.<br>2. Gõ tên đăng nhập và mật khẩu.<br>3. Bấm "Đăng nhập". | `AN.NGUYEN` (chữ hoa) / `Matkhau123` | Vào màn hình chính: có ô "Tìm đồng nghiệp…", nút "Tạo nhóm", danh sách hội thoại (hoặc dòng "Chưa có cuộc trò chuyện nào. Hãy tìm đồng nghiệp để bắt đầu."); nút "Tài khoản" ở góc trên có avatar chữ "A". Tên đăng nhập không phân biệt hoa thường. | P1 |
| TC-07 | TK-03 | Đăng nhập sai và để trống | Có tài khoản A | Lần lượt đăng nhập với (a), (b), (c), mỗi lần bấm "Đăng nhập". | (a) `an.nguyen` / `SaiMatkhau9`<br>(b) `khong.ton.tai` / `Matkhau123`<br>(c) để trống cả hai ô | (a) và (b): **cùng một câu** "Tên đăng nhập hoặc mật khẩu không đúng." ở dải phía trên; ô mật khẩu bị xóa trắng; không vào được. (c): "Vui lòng nhập tên đăng nhập và mật khẩu." | P1 |
| TC-08 | TK-03, NFR-03 | Đăng xuất thì phiên cũ không dùng lại được | Máy A (Chrome thường) đang đăng nhập | 1. F12 → thẻ "Application" → mục "Cookies" → bấm địa chỉ ứng dụng → bấm dòng `sid` → chép giá trị ở cột "Value".<br>2. Bấm "Tài khoản" → "Đăng xuất".<br>3. Trong "Cookies", bấm đúp vào dòng trống, gõ tên `sid`, dán giá trị đã chép.<br>4. Mở thẻ mới, vào `<URL>/api/me`. | Giá trị cookie `sid` | Bước 2: về trang Đăng nhập. Bước 4: trang hiện nội dung có `"code":"SESSION_INVALID"`; **không** có tên hay mã số của A. Phiên cũ không dùng lại được [PDF TK-03: "đăng xuất hủy token"]. | P1 |
| TC-09 | TK-03, NFR-03 | **Token hết hạn** thì không gửi được tin | Máy A và máy B đang mở hội thoại A–B; mở được CSDL test | 1. Chạy S3 (nhớ "Write Changes" và "Close Database").<br>2. Ở máy A, gõ tin ở cột Dữ liệu, bấm "Gửi".<br>3. Quan sát máy B 10 giây. | Câu lệnh S3; tin `Thử sau khi hết hạn` | Bước 2: máy A hiện "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại." và chuyển về trang Đăng nhập. Bước 3: máy B **không** nhận được tin. |P1 |
| TC-10 | TK-04 | Đổi mật khẩu thành công | Máy A đang đăng nhập | 1. "Tài khoản" → "Đổi mật khẩu".<br>2. Nhập "Mật khẩu cũ", "Mật khẩu mới", bấm "Lưu".<br>3. "Tài khoản" → "Đăng xuất"; đăng nhập bằng mật khẩu **mới**.<br>4. Đăng xuất; đăng nhập bằng mật khẩu **cũ**.<br>5. **Dọn dẹp:** đăng nhập bằng mật khẩu mới, đổi lại về `Matkhau123`. | Cũ `Matkhau123`, mới `Matkhau456` | Bước 2: "Đổi mật khẩu thành công."; vẫn ở trạng thái đăng nhập. Bước 3: vào được. Bước 4: "Tên đăng nhập hoặc mật khẩu không đúng." | P2 |
| TC-11 | TK-04, TK-02 | Đổi mật khẩu: sai mật khẩu cũ, mật khẩu mới yếu, bỏ trống | Máy A đang đăng nhập | Mở "Đổi mật khẩu", lần lượt làm (a), (b), (c), mỗi lần bấm "Lưu". | (a) cũ `Sai12345`, mới `Matkhau789`<br>(b) cũ `Matkhau123`, mới `abcdefgh`<br>(c) để trống "Mật khẩu cũ" | (a) Dưới ô mật khẩu cũ: "Mật khẩu cũ không đúng."; A **không** bị đăng xuất. (b) "Mật khẩu phải có ít nhất 8 ký tự, gồm cả chữ và số." (c) "Vui lòng nhập mật khẩu cũ." Sau cả 3 lần, đăng nhập lại bằng `Matkhau123` vẫn được. | P2 |
| TC-12 | TK-05 | Sửa tên hiển thị | Máy A và máy B đang đăng nhập | 1. Máy A: "Tài khoản" → "Hồ sơ".<br>2. Xem ô "Tên đăng nhập".<br>3. Sửa "Tên hiển thị", bấm "Lưu".<br>4. Máy B gõ `văn an` vào ô "Tìm đồng nghiệp…".<br>5. **Dọn dẹp:** máy A đổi lại `An Nguyễn`. | `Nguyễn Văn An` | Bước 2: ô tên đăng nhập không sửa được ("Không thể thay đổi tên đăng nhập."); không có nút tải ảnh lên. Bước 3: "Đã cập nhật tên hiển thị."; avatar của A đổi thành chữ "N". Bước 4: máy B thấy "Nguyễn Văn An" kèm `an.nguyen` trong kết quả. | P2 |
| TC-13 | TK-05 | **Biên** tên hiển thị: trống, 50 và 51 ký tự | Máy A ở hộp "Hồ sơ cá nhân" | Lần lượt nhập từng giá trị, mỗi lần bấm "Lưu". **Dọn dẹp:** đổi lại `An Nguyễn`. | (a) chỉ có dấu cách<br>(b) D-51<br>(c) D-50 | (a) và (b): "Vui lòng nhập tên hiển thị (tối đa 50 ký tự)."; tên không đổi. (c): "Đã cập nhật tên hiển thị." | P2 |
| TC-14 | TK-06, NFR-09 | Tìm người không phân biệt hoa thường | Máy B đang đăng nhập; có đủ tài khoản A–E | Gõ lần lượt từng từ khóa vào ô "Tìm đồng nghiệp…", chờ 1 giây sau mỗi lần gõ | `AN` · `NGUYỄN` · `an.ng` | Cả 3 từ khóa đều có dòng **An Nguyễn** kèm `an.nguyen` trong kết quả [PDF mục 4: "tìm kiếm không phân biệt hoa thường"] | P1 |
| TC-15 | TK-06 | Tìm người: quá ngắn, không có kết quả, tự tìm mình, ký tự đặc biệt | Máy A đang đăng nhập | Gõ lần lượt từng từ khóa vào ô "Tìm đồng nghiệp…" | `a` · `xyz` · `an.nguyen` · `%` | `a`: "Nhập ít nhất 2 ký tự để tìm." · `xyz`: "Không tìm thấy người dùng phù hợp." · `an.nguyen`: **không** có chính A trong kết quả · `%`: "Không tìm thấy người dùng phù hợp." (không hiện ra toàn bộ người dùng) | P2 |

#### 3.2.2 Chat 1-1 (CH)

| Mã TC | Mã yêu cầu | Tiêu đề | Tiền điều kiện | Các bước | Dữ liệu | Kết quả mong đợi | Ưu tiên |
|---|---|---|---|---|---|---|---|
| TC-16 | CH-01 | Mở hội thoại 1-1 nhiều lần không tạo trùng | A và B chưa có hội thoại (S5 = 0). Máy A và máy B đang đăng nhập. | 1. Máy A: gõ `binh` vào ô "Tìm đồng nghiệp…", bấm "Trần Thị Bình". Ghi lại số ở cuối thanh địa chỉ `#/hoi-thoai/<số>`.<br>2. Máy A gửi `Chào Bình`.<br>3. Máy A bấm vào một hội thoại khác (hoặc nút "←"), rồi lại tìm `binh` và bấm "Trần Thị Bình".<br>4. Máy B: tìm `an`, bấm "An Nguyễn".<br>5. Chạy S5. | – | Bước 1, 3, 4 đều mở **cùng một số** hội thoại; máy B thấy tin `Chào Bình`. Danh sách của A chỉ có **một** dòng "Trần Thị Bình". Bước 5: kết quả `1` [PDF CH-01: "không tạo trùng"]. | P1 |
| TC-17 | CH-02, NFR-08 | Gửi tin nhiều dòng và tiếng Việt có dấu | Máy A và máy B cùng mở hội thoại A–B | 1. Máy A gõ D-ML (dùng **Shift+Enter** để xuống dòng), nhấn Enter để gửi.<br>2. Máy A gửi D-VN.<br>3. Máy B nhấn F5, mở lại hội thoại. | D-ML, D-VN | Bước 1–2: máy B thấy tin **mà không cần tải lại trang**, đúng từng ký tự, đúng chỗ xuống dòng; tin của A nằm bên trái ở máy B, bên phải ở máy A. Bước 3: hai tin vẫn hiển thị đúng như trên. | P1 |
| TC-18 | CH-02 | **Biên** độ dài tin: 5.000 và 5.001 ký tự | Như TC-17 | 1. Máy A: lấy D-5000 (mục 3.1.3), dán vào ô "Nhập tin nhắn…", xem bộ đếm dưới ô, bấm "Gửi".<br>2. Máy A: xóa trắng ô, lấy D-5001, dán vào ô, xem bộ đếm và nút "Gửi". | D-5000, D-5001 | Bước 1: bộ đếm "5.000/5.000"; gửi được; máy B nhận đủ, cuộn tới cuối tin vẫn là chữ `ắ`, không bị cắt. Bước 2: bộ đếm "5.001/5.000" màu đỏ; nút "Gửi" bị mờ, bấm không có tác dụng; hiện "Tin nhắn vượt quá 5.000 ký tự." [PDF CH-02] | P1 |
| TC-19 | CH-02 | Chặn tin rỗng; hiển thị mã HTML dưới dạng chữ | Như TC-17 | 1. Máy A nhập D-SP, nhìn nút "Gửi", thử nhấn Enter.<br>2. Máy A xóa trắng ô, gửi D-HTML. | D-SP, D-HTML | Bước 1: nút "Gửi" bị mờ; không có tin nào được gửi. Bước 2: máy B thấy **nguyên văn** `<b>xin chào</b>`, chữ không bị in đậm. | P2 |
| TC-20 | CH-03 | **Biên** lịch sử > 50 tin: tải theo từng trang 50 tin | Máy C đã mở hội thoại với D (tìm `dung`, bấm "Phạm Đức Dũng") nhưng chưa gửi tin. Đã chạy S1 và S1-KT = 120. Đã làm TC-47. | 1. Máy D nhấn F5, bấm hội thoại "Lê Thị Chi".<br>2. Cuộn khung tin lên trên cùng; chờ biểu tượng đang tải biến mất.<br>3. Cuộn lên trên cùng lần nữa. | 120 tin "Tin 001" → "Tin 120" | Bước 1: tin cuối là "Tin 120", cuộn lên thấy tin cũ nhất đang hiện là "Tin 071". Bước 2: thêm "Tin 021" → "Tin 070", vị trí đang đọc không bị nhảy. Bước 3: thêm "Tin 001" → "Tin 020" và dòng "Đã hiển thị toàn bộ tin nhắn." ở đầu. Không có tin nào trùng hay bị thiếu [PDF CH-03: 50 tin/lần]. | P1 |
| TC-21 | CH-03, NFR-07 | **Bền vững**: khởi động lại máy chủ, dữ liệu còn nguyên | Hội thoại A–B đã có tin; có quyền khởi động lại máy chủ (P-05) | 1. Máy A gửi `Trước khi khởi động lại`. Chụp màn hình 5 tin cuối của hội thoại A–B.<br>2. Dừng máy chủ (Ctrl+C). Máy A thấy dải "Mất kết nối. Đang thử kết nối lại…".<br>3. Chạy lại máy chủ; chờ `<URL>/api/health` trả `{"status":"ok"}`.<br>4. Máy A nhấn F5 (đăng nhập lại nếu được hỏi), mở hội thoại A–B. | Tin `Trước khi khởi động lại` | Bước 4: đủ 5 tin như ảnh đã chụp, đúng thứ tự, đúng dấu, kể cả `Trước khi khởi động lại`; nhóm và danh sách hội thoại vẫn còn [PDF mục 4: "Tin nhắn không mất khi restart service"]. | P1 |
| TC-22 | CH-06 | Danh sách hội thoại xếp theo tin mới nhất | Máy A đang ở màn hình chính; B đã có hội thoại với A (TC-16); máy C đang đăng nhập | 1. Máy C tìm `an`, bấm "An Nguyễn", gửi `Tin của Chi`.<br>2. Chờ 1 phút. Máy B gửi A: `Tin của Bình`.<br>3. Máy A nhìn danh sách, **không** tải lại trang. | Hai tin ở cột Các bước | Dòng "Trần Thị Bình" nằm **trên** dòng "Lê Thị Chi". Mỗi dòng hiện đúng trích tin cuối và giờ gửi (dạng HH:mm). Thứ tự tự đổi ngay khi có tin mới. | P1 |
| TC-44 | CH-01 | Không mở được hội thoại với chính mình hoặc người không tồn tại | Máy A đang đăng nhập; đã dán H1; biết id của A (`thu('GET', '/api/me')`) | Trong Console của máy A, gõ lần lượt:<br>1. `thu('POST', '/api/conversations/direct', { userId: <id của A> })`<br>2. `thu('POST', '/api/conversations/direct', { userId: 999999 })`<br>3. Nhấn F5, xem danh sách hội thoại. | id của A; `999999` | Bước 1: `mã 400`, có `"code":"SELF_CONVERSATION"`. Bước 2: `mã 404`, có `"code":"USER_NOT_FOUND"`. Bước 3: danh sách **không** có hội thoại mới nào. | P2 |

#### 3.2.3 Nhóm (NH)

| Mã TC | Mã yêu cầu | Tiêu đề | Tiền điều kiện | Các bước | Dữ liệu | Kết quả mong đợi | Ưu tiên |
|---|---|---|---|---|---|---|---|
| TC-23 | NH-01 | Tạo nhóm 3 người | Máy A, B, C đang đăng nhập | 1. Máy A bấm "Tạo nhóm".<br>2. Gõ "Tên nhóm".<br>3. Ở ô tìm thành viên gõ `binh`, bấm "Trần Thị Bình"; gõ `chi`, bấm "Lê Thị Chi".<br>4. Bấm nút "Tạo nhóm" của hộp thoại.<br>5. Máy A bấm "Thông tin nhóm". | Tên `Phòng Kế hoạch`; thành viên B, C | Bước 3: hiện 2 thẻ tên và "Đã chọn: 2 người". Bước 4: máy A vào hội thoại nhóm, đầu trang ghi "3 thành viên"; nhóm hiện ngay trong danh sách của B và C, không cần tải lại. Bước 5: "Thành viên (3)"; A có nhãn "Trưởng nhóm". | P1 |
| TC-24 | NH-01 | Tạo nhóm thiếu thành viên, thiếu tên, tên quá dài | Máy A đang đăng nhập | Mở "Tạo nhóm", lần lượt làm (a), (b), (c); mỗi lần bấm "Tạo nhóm". Xong bấm "Hủy". | (a) Tên `Nhóm thử`, chỉ chọn B<br>(b) Tên để trống, chọn B, C<br>(c) Tên D-101, chọn B, C | (a) "Vui lòng chọn ít nhất 2 thành viên." (b) và (c) "Vui lòng nhập tên nhóm (tối đa 100 ký tự)." Danh sách hội thoại của A, B, C **không** có nhóm mới nào. | P1 |
| TC-25 | NH-02 | Tin nhóm có tên và avatar người gửi | Có nhóm `Phòng Kế hoạch` (TC-23); A, B, C cùng mở nhóm | 1. Máy C gửi tin.<br>2. Máy A gửi tin. | `Chào cả nhóm` (C); `Chào Chi` (A) | Bước 1: máy A và B thấy tin, bên cạnh có tên "Lê Thị Chi" và avatar chữ "L". Bước 2: máy B, C thấy tên "An Nguyễn" và avatar chữ "A". | P1 |
| TC-51 | NH-03 | Thêm người **đã là thành viên** | Như TC-25; đã dán H1 ở máy A; biết id nhóm `<G>` và id của B | 1. Máy A: "Thông tin nhóm" → "Thêm thành viên" → gõ `binh`.<br>2. Bấm vào "Trần Thị Bình".<br>3. Console máy A: `thu('POST', '/api/conversations/<G>/members', { userId: <id của B> })` | id nhóm, id của B | Bước 1: dòng "Trần Thị Bình" có ghi chú "Đã là thành viên". Bước 2: dải thông báo "Người này đã là thành viên của nhóm."; **không** có tin hệ thống mới. Bước 3: `mã 409`, `"code":"ALREADY_MEMBER"`. Vẫn "Thành viên (3)". | P2 |
| TC-27 | NH-03 | Thành viên thường không quản lý được nhóm (**403**) | B là thành viên thường của `<G>`; máy B đã dán H1; biết id của C | 1. Máy B bấm "Thông tin nhóm": tìm nút "Lưu" cạnh tên nhóm, nút "Thêm thành viên", nút "Xóa".<br>2. Console máy B: `thu('PATCH', '/api/conversations/<G>', { name: 'Đổi trộm' })`<br>3. `thu('DELETE', '/api/conversations/<G>/members/<id của C>')` | – | Bước 1: **không có** các nút đó; chỉ có danh sách thành viên và nút "Rời nhóm". Bước 2 và 3: `mã 403`, `"code":"NOT_GROUP_OWNER"`. Tên nhóm và danh sách thành viên **không** đổi ở mọi máy; không có tin hệ thống mới [FRS AP-08]. | P1 |
| TC-50 | NH-03 | Trưởng nhóm không tự xóa được mình | Máy A (trưởng nhóm) đã dán H1; biết id của A | 1. Máy A: "Thông tin nhóm": xem dòng của chính mình ("An Nguyễn (Bạn)").<br>2. Console máy A: `thu('DELETE', '/api/conversations/<G>/members/<id của A>')` | id của A | Bước 1: **không có** nút "Xóa" cạnh tên của A, và **không có** nút "Rời nhóm". Bước 2: `mã 400`, `"code":"CANNOT_REMOVE_OWNER"`. A vẫn là trưởng nhóm. | P2 |
| TC-26 | NH-03, NH-04 | Trưởng nhóm thêm rồi xóa thành viên, có tin hệ thống | Như TC-25. Máy D đang đăng nhập (cửa sổ thứ 4, hoặc đăng xuất E ở Cửa sổ 3 rồi đăng nhập D). | 1. Máy A: "Thông tin nhóm" → "Thêm thành viên" → gõ `dung` → bấm "Phạm Đức Dũng".<br>2. Máy D: xem danh sách hội thoại, bấm nhóm, cuộn lên đầu.<br>3. Máy A: bấm "Xóa" cạnh "Phạm Đức Dũng" → trong hộp "Xóa Phạm Đức Dũng khỏi nhóm?" bấm "Xóa". | – | Bước 1: A, B, C thấy dòng chữ xám ở giữa "An Nguyễn đã thêm Phạm Đức Dũng vào nhóm"; "Thành viên (4)". Bước 2: D thấy nhóm và đọc được các tin cũ. Bước 3: A, B, C thấy "An Nguyễn đã xóa Phạm Đức Dũng khỏi nhóm"; máy D hiện "Bạn không còn là thành viên của nhóm này." và nhóm biến khỏi danh sách của D. | P1 |
| TC-45 | NH-02, NFR-04 | Người vừa bị xóa không nhận tin mới | Ngay sau TC-26; máy D vẫn đăng nhập, đang ở danh sách hội thoại | 1. Máy A gửi tin vào nhóm.<br>2. Quan sát máy D trong 10 giây. | `Tin sau khi D bị xóa` | Bước 1: B, C nhận tin kèm tên người gửi. Bước 2: máy D **không** nhận được tin, không có badge, nhóm **không** xuất hiện lại trong danh sách. | P1 |
| TC-46 | TB-01, NH-03 | Người mới vào nhóm không bị tính tin cũ là chưa đọc | Ngay sau TC-45 (D không thuộc nhóm). Máy D ở danh sách hội thoại. | 1. Máy A gửi vào nhóm 10 tin.<br>2. Máy A: "Thông tin nhóm" → "Thêm thành viên" → bấm "Phạm Đức Dũng".<br>3. Máy D: nhìn dòng nhóm, badge tổng, tiêu đề thẻ trình duyệt.<br>4. Máy D mở nhóm, cuộn lên.<br>5. Máy D quay về danh sách; máy B gửi `Chào D` vào nhóm. | 10 tin `T1` → `T10` | Bước 3: nhóm xuất hiện ở D **không có badge**; badge tổng và tiêu đề thẻ **không tăng**, kể cả vì tin hệ thống "An Nguyễn đã thêm Phạm Đức Dũng vào nhóm". Bước 4: đọc được đủ `T1` → `T10`. Bước 5: badge của nhóm ở D là **1** [SRS AC-TB01-4; FRS AC-FRS15-4]. | P2 |
| TC-28 | NH-03, NH-04 | Thành viên tự rời nhóm; trưởng nhóm không có nút rời | Như TC-25 | 1. Máy C: "Thông tin nhóm" → "Rời nhóm" → trong hộp "Bạn chắc chắn muốn rời nhóm Phòng Kế hoạch?" bấm "Rời nhóm".<br>2. Máy A mở "Thông tin nhóm". | – | Bước 1: C về danh sách, nhóm biến mất ở máy C; máy A và B thấy "Lê Thị Chi đã rời nhóm". Bước 2: **không có** nút "Rời nhóm" cho trưởng nhóm (OQ-02). | P2 |
| TC-29 | NH-04, TB-01 | 3 tin hệ thống đúng thứ tự, không tính vào chưa đọc | Máy A tạo nhóm mới `Nhóm sự kiện` gồm A, B, C (như TC-23). Máy B mở **một hội thoại khác** (ví dụ A–B). D chưa thuộc nhóm. | 1. Máy A: "Thông tin nhóm" → "Thêm thành viên" → bấm "Phạm Đức Dũng".<br>2. Bấm "Xóa" cạnh "Phạm Đức Dũng" → "Xóa".<br>3. Sửa ô "Tên nhóm", bấm "Lưu".<br>4. Máy B nhìn dòng nhóm trong danh sách.<br>5. Máy B đăng xuất, đăng nhập lại, mở nhóm. | Tên mới `Nhóm Dự án` | Bước 1–3: đúng 3 dòng tin hệ thống theo thứ tự: "An Nguyễn đã thêm Phạm Đức Dũng vào nhóm", "An Nguyễn đã xóa Phạm Đức Dũng khỏi nhóm", "An Nguyễn đã đổi tên nhóm thành “Nhóm Dự án”"; tên nhóm đổi ngay ở mọi máy. Bước 4: badge của nhóm ở máy B **không tăng** vì 3 tin này (OQ-15). Bước 5: 3 tin vẫn còn. | P2 |

#### 3.2.4 Tin chưa đọc (TB)

| Mã TC | Mã yêu cầu | Tiêu đề | Tiền điều kiện | Các bước | Dữ liệu | Kết quả mong đợi | Ưu tiên |
|---|---|---|---|---|---|---|---|
| TC-30 | TB-01, CH-06 | Badge tăng realtime | Máy B đã bấm lần lượt mọi dòng có badge để đọc hết; sau đó tìm `chi`, bấm "Lê Thị Chi" và **để nguyên** hội thoại với C đang mở | Máy A gửi B 3 tin | `Một`, `Hai`, `Ba` | Máy B, **không** tải lại trang: dòng "An Nguyễn" có badge **3**, tên và trích tin in đậm; badge tổng trên biểu tượng ứng dụng là 3; tiêu đề thẻ trình duyệt "(3) Chat nội bộ" | P1 |
| TC-31 | TB-01 | Đọc xong badge về 0; thẻ không được chọn thì vẫn tính chưa đọc | Ngay sau TC-30 | 1. Máy B bấm dòng "An Nguyễn".<br>2. Máy B chuyển sang một **thẻ trình duyệt khác** (Ctrl+T). Máy A gửi `Bốn`.<br>3. Máy B quay lại thẻ ứng dụng. | – | Bước 1: badge của dòng biến mất; badge tổng ẩn; tiêu đề thẻ "Chat nội bộ". Bước 2: tiêu đề thẻ ứng dụng thành "(1) Chat nội bộ". Bước 3: badge về 0, tiêu đề "Chat nội bộ" (OQ-07). | P1 |
| TC-32 | TB-01 | Số chưa đọc giữ nguyên sau khi đăng nhập lại; tin của mình không tính | Máy B đang ở hội thoại với C | 1. Máy A gửi B 2 tin `Năm`, `Sáu`.<br>2. Máy B gửi C một tin `Chào Chi`.<br>3. Máy B đăng xuất rồi đăng nhập lại. | – | Bước 2: badge của B không tăng vì tin do chính B gửi. Bước 3: dòng "An Nguyễn" vẫn có badge **2**. | P2 |
| TC-47 | TB-01 | **Biên** badge trên 99 hiện "99+" | Đã chạy S1 (C gửi D 120 tin); máy D đang đăng nhập và **chưa** mở hội thoại với C | 1. Máy D nhấn F5 (tin tạo bằng S1 không đi qua kênh realtime).<br>2. Nhìn dòng "Lê Thị Chi", badge tổng, tiêu đề thẻ. | 120 tin từ S1 | Dòng "Lê Thị Chi" có badge **"99+"**; badge tổng hiện "99+"; tiêu đề thẻ "(99+) Chat nội bộ" [US AC-14.4]. Sau đó làm tiếp TC-20. | P2 |

### 3.3 Test bảo mật và phi chức năng

| Mã TC | Mã yêu cầu | Tiêu đề | Tiền điều kiện | Các bước | Dữ liệu | Kết quả mong đợi | Ưu tiên |
|---|---|---|---|---|---|---|---|
| TC-33 | NFR-04, CH-03 | **Người ngoài** không đọc được hội thoại 1-1 | Hội thoại A–B có id `<C1>` (đọc ở thanh địa chỉ máy A). Máy E đăng nhập; đã dán H1. | Ở máy E:<br>1. Xem danh sách hội thoại.<br>2. Gõ vào thanh địa chỉ `<URL>/#/hoi-thoai/<C1>`, Enter.<br>3. Console: `thu('GET', '/api/conversations/<C1>/messages')`<br>4. `thu('GET', '/api/conversations/<C1>')`<br>5. `thu('GET', '/api/conversations/999999/messages')` | `<C1>`; id không tồn tại `999999` | Bước 1: **không có** hội thoại A–B. Bước 2: dải "Không tìm thấy hội thoại hoặc bạn không có quyền truy cập." rồi về danh sách. Bước 3, 4: `mã 404`, `"code":"CONVERSATION_NOT_FOUND"`, **không có** chữ nào của nội dung tin. Bước 5: phản hồi **giống hệt** bước 3 (không lộ hội thoại có tồn tại hay không – SRS GR-03). | P1 |
| TC-49 | NFR-04, NH-03 | Người ngoài không ghi, không sửa được hội thoại người khác | Như TC-33; nhóm `Phòng Kế hoạch` có id `<G>`; biết id của E | Console máy E:<br>1. `thu('POST', '/api/conversations/<C1>/read', { lastReadMessageId: 1 })`<br>2. `thu('PATCH', '/api/conversations/<G>', { name: 'Chiếm nhóm' })`<br>3. `thu('POST', '/api/conversations/<G>/members', { userId: <id của E> })`<br>4. Máy A mở "Thông tin nhóm" của `<G>`. | – | Bước 1–3: đều `mã 404`, `"code":"CONVERSATION_NOT_FOUND"` (**không** phải 403, vì người ngoài không được biết hội thoại có tồn tại – LLD mục 3.6.1). Bước 4: tên nhóm không đổi; không có "Võ Văn Em" trong danh sách thành viên; không có tin hệ thống mới. | P1 |
| TC-34 | NFR-04, NH-03 | Người đã bị xóa không đọc được tin cũ | Ngay sau TC-26 (D vừa bị xóa khỏi `<G>`); máy D đã dán H1 | Console máy D: `thu('GET', '/api/conversations/<G>/messages')` | – | `mã 404`, `"code":"CONVERSATION_NOT_FOUND"`; không có tin nào, kể cả tin cũ D từng đọc (OQ-12) | P1 |
| TC-35 | NFR-01 | Kết nối mã hóa HTTPS/WSS | Môi trường có địa chỉ `https://` | 1. Mở `<URL>`; xem biểu tượng ổ khóa trên thanh địa chỉ.<br>2. F12 → thẻ "Network" → bấm bộ lọc "WS" → đăng nhập.<br>3. Bỏ bộ lọc, làm lại AT-02, xem cột "Name" và địa chỉ của mọi dòng. | – | Bước 1: trình duyệt báo kết nối an toàn. Bước 2: có một kết nối bắt đầu bằng `wss://`. Bước 3: **không có** địa chỉ nào bắt đầu bằng `http://` hay `ws://`. **Chạy ở `http://localhost` thì ghi BLOCKED, không ghi PASS** (US AC-24.1). | P1 |
| TC-36 | NFR-05 | **Hiệu năng**: tin đến người nhận < 2 giây | Mục 3.5 | Đo theo M1 (mục 3.5). Được tính cả 5 số đo `Đo 01` → `Đo 05` của AT-02; đo thêm ít nhất 15 tin, trong đó có tin nhóm. | ≥ 20 tin `Đo 01` → `Đo 20`, gồm cả 1-1 và nhóm | **Mọi** lần đo < 2,00 giây | P1 |
| TC-37 | NFR-06 | **Hiệu năng**: mở hội thoại 50 tin < 1,5 giây | Hội thoại C–D có 120 tin (S1) | Đo theo M2 (mục 3.5) | 10 lần mở | **Mọi** lần đo < 1,50 giây | P1 |
| TC-38 | NFR-08, NFR-12 | **Tiếng Việt**: hiển thị, tên có dấu, tìm chữ hoa có dấu | Máy A và máy E đăng nhập | 1. Máy A tìm `em.vo`, bấm "Võ Văn Em", gửi tin D-VN.<br>2. Máy E đổi tên hiển thị thành `Đặng Thị Ánh` ("Tài khoản" → "Hồ sơ" → "Lưu").<br>3. Máy A tìm `đặng`, rồi tìm `ĐẶNG`.<br>4. Máy E nhấn F5, mở lại hội thoại.<br>5. Rà mọi màn hình và hộp thoại.<br>6. **Dọn dẹp:** đổi tên E về `Võ Văn Em`. | D-VN; `Đặng Thị Ánh` | Bước 1, 4: mọi chữ có dấu hiện đúng ở người nhận và sau khi tải lại. Bước 2: avatar của E thành chữ "Đ". Bước 3: cả hai cách tìm đều ra "Đặng Thị Ánh". Bước 5: không có nhãn, nút hay thông báo nào bằng tiếng Anh [PDF mục 4]. | P1 |
| TC-48 | NFR-08, TK-06 | **Tiếng Việt**: tìm được tên gõ theo kiểu dấu tổ hợp (chuẩn hóa NFC) | Máy A đang đăng nhập | 1. Lấy D-NFC (mục 3.1.3), dán vào ô "Tìm đồng nghiệp…".<br>2. Xóa ô, gõ tay `bình`. | D-NFC; `bình` | Cả hai lần đều có "Trần Thị Bình" trong kết quả [US AC-26.2; SRS GR-04] | P1 |
| TC-39 | NFR-10 | Chạy trên 4 trình duyệt | Có Chrome, Edge, Firefox, Safari bản ổn định mới nhất | Chạy lại AT-01 → AT-06 trên **từng** trình duyệt (trình duyệt đang kiểm tra dùng cho N1 và N2; cửa sổ 3 dùng trình duyệt bất kỳ) | Mỗi lần dùng tên N1, N2 mới | Cả 6 bước đạt trên cả 4 trình duyệt. **Không có máy Mac hoặc iPhone để chạy Safari thật thì ghi BLOCKED** cho Safari, không suy đoán (OQ-54). | P1 |
| TC-40 | NFR-11 | Giao diện co giãn theo màn hình | Máy A đang đăng nhập trên Chrome | 1. F12 → bấm biểu tượng điện thoại/máy tính bảng (Ctrl+Shift+M) → ở ô kích thước gõ từng độ rộng.<br>2. Ở mỗi độ rộng: mở danh sách → mở hội thoại → gửi tin → quay lại → mở "Thông tin nhóm". | 360, 768, 1366 px | Không có thanh cuộn ngang; không có chữ hay nút bị che; ở 360 px chỉ hiện một cột, có nút "←" để quay lại danh sách | P2 |
| TC-41 | NFR-13 (khuyến khích) | **Khả dụng**: mất mạng 10 giây rồi tự kết nối lại; gửi lại tin lỗi | Máy A và máy B đang mở hội thoại A–B, **trên hai máy tính khác nhau** (hoặc dùng cách tắt mạng của DevTools, xem cột Dữ liệu) | 1. Tắt mạng máy B (tắt Wi-Fi hoặc rút cáp) trong **10 giây**; trong lúc đó máy A gửi tin (1).<br>2. Bật lại mạng máy B; chờ tối đa 30 giây.<br>3. Tắt mạng máy A; A gửi tin (2); chờ đến khi tin có nhãn "Gửi lỗi"; bật mạng; bấm "Gửi lại". | (1) `Tin lúc B mất mạng` · (2) `Thử gửi lại`. Thay cho tắt Wi-Fi: F12 → "Network" → ô "No throttling" → chọn "Offline", hết 10 giây chọn lại "No throttling". | Bước 1: máy B hiện dải "Mất kết nối. Đang thử kết nối lại…". Bước 2: dải tự biến mất; máy B thấy tin (1) mà **không** tải lại trang. Bước 3: sau khi gửi lại, máy B nhận tin (2) **đúng 1 lần**; tin của A hết nhãn "Gửi lỗi". | P3 |
| TC-42 | (tự đề xuất – UI A-01 đến A-03) | Dùng được bằng bàn phím | Máy A đang đăng nhập | Chỉ dùng Tab, Shift+Tab, Enter, Esc: tìm B, mở hội thoại, gửi tin, mở "Tạo nhóm", đóng bằng Esc | – | Làm được hết; luôn thấy khung viền ở ô hoặc nút đang chọn; Esc đóng hộp thoại và con trỏ quay về nút "Tạo nhóm" | P3 |
| TC-43 | Phạm vi (HLD G-05) | Không có tính năng ngoài phạm vi MVP | – | Rà toàn bộ giao diện | – | **Không** có: dấu "đã gửi/đã nhận/đã xem", chấm online, "hoạt động lúc…", emoji, đính kèm tệp hay ảnh, "đang nhập…", "Quên mật khẩu" (PDF mục 6). Nhãn "Đang gửi…" và "Gửi lỗi" thuộc FRS-17, **không** tính là lỗi. | P2 |

### 3.4 Bộ test nghiệm thu AT-01 đến AT-06 [PDF mục 5]

Đề bài: "Bài được coi là ĐẠT khi chạy trọn vẹn cả 6 bước sau". Mỗi AT ứng với **đúng một** bước của đề bài, chép nguyên văn. Sáu AT là **một kịch bản liền mạch**, làm theo đúng thứ tự, mất khoảng 30 phút.

**Chuẩn bị riêng cho AT** (ngoài P-01 đến P-07):

- **Cửa sổ 1** (Chrome thường) dùng cho N1, **Cửa sổ 2** (Chrome ẩn danh) dùng cho N2, **Cửa sổ 3** (Firefox hoặc Edge) dùng cho E. Đặt Cửa sổ 1 và 2 cạnh nhau trên **cùng một màn hình**.
- Tài khoản `chi.le`, `dung.pham`, `em.vo` đã tồn tại (C và D **không** cần đăng nhập trong AT).
- Chọn giá trị `<ddhhmm>` theo giờ hiện tại, ví dụ 14/11 lúc 15:30 → `141530`.
- Bật quay màn hình trước AT-02.

| Mã TC | Mã yêu cầu | Tiêu đề (nguyên văn đề bài) | Tiền điều kiện | Các bước bấm cụ thể | Dữ liệu | Kết quả mong đợi | Ưu tiên |
|---|---|---|---|---|---|---|---|
| **AT-01** | PDF mục 5 bước 1; TK-01, TK-02, TK-03 | "Hai người dùng đăng ký mới trên hai trình duyệt (hoặc hai tab ẩn danh) và đăng nhập được." | Hai tên `test.a<ddhhmm>`, `test.b<ddhhmm>` chưa tồn tại | **Cửa sổ 1:**<br>1. Mở `<URL>` → bấm "Chưa có tài khoản? **Đăng ký**".<br>2. Gõ "Tên đăng nhập", "Mật khẩu", "Tên hiển thị" của N1 → bấm "Đăng ký".<br>3. Ở trang Đăng nhập (tên đã điền sẵn), gõ mật khẩu → bấm "Đăng nhập".<br>**Cửa sổ 2:**<br>4. Làm lại bước 1–3 với dữ liệu của N2. | N1: `test.a<ddhhmm>` / `Matkhau123` / `Kiểm Thử A`<br>N2: `test.b<ddhhmm>` / `Matkhau123` / `Kiểm Thử B` | Bước 2 và 4: hiện "Đăng ký thành công. Vui lòng đăng nhập.". Sau bước 3 và 4: cả hai cửa sổ vào màn hình chính, nút "Tài khoản" có avatar chữ "K", danh sách ghi "Chưa có cuộc trò chuyện nào. Hãy tìm đồng nghiệp để bắt đầu." | P1 |
| **AT-02** | PDF mục 5 bước 2; CH-01, CH-02, TK-06, NFR-05, NFR-08 | "Hai người chat 1-1: tin nhắn đến realtime dưới 2 giây, hỗ trợ tiếng Việt có dấu." | AT-01 đạt; đang quay màn hình | 1. **Cửa sổ 1:** gõ `test.b` vào ô "Tìm đồng nghiệp…" → bấm "Kiểm Thử B".<br>2. **Cửa sổ 1:** bấm vào ô "Nhập tin nhắn…", gõ D-VN → nhấn Enter.<br>3. **Cửa sổ 2:** không tải lại trang; bấm dòng "Kiểm Thử A" vừa hiện trong danh sách.<br>4. **Cửa sổ 2:** gõ `Đã nhận, cảm ơn anh!` → Enter.<br>5. Gửi lần lượt `Đo 01` → `Đo 05` từ Cửa sổ 1, mỗi tin cách nhau 5 giây; đo theo M1 (mục 3.5). | D-VN; `Đã nhận, cảm ơn anh!`; `Đo 01` → `Đo 05` | Bước 2–4: tin hiện ở cửa sổ bên kia **không cần tải lại trang**, đúng từng ký tự có dấu (so từng chữ với D-VN). Bước 5: **mỗi** tin đến trong **dưới 2 giây**; ghi 5 số đo vào báo cáo mục 3.6. | P1 |
| **AT-03** | PDF mục 5 bước 3; NH-01 → NH-04 | "Tạo một nhóm 3 người, nhắn tin nhóm; thêm và xóa một thành viên → xuất hiện tin hệ thống tương ứng." | AT-02 đạt | 1. **Cửa sổ 1:** bấm "Tạo nhóm" → ô "Tên nhóm" gõ `Nhóm nghiệm thu` → ô tìm gõ `test.b` → bấm "Kiểm Thử B" → gõ `chi` → bấm "Lê Thị Chi" → thấy "Đã chọn: 2 người" → bấm nút "Tạo nhóm".<br>2. **Cửa sổ 1:** gửi `Chào cả nhóm`.<br>3. **Cửa sổ 2:** bấm nhóm "Nhóm nghiệm thu" trong danh sách; gửi `Chào anh`.<br>4. **Cửa sổ 1:** bấm "Thông tin nhóm" → "Thêm thành viên" → gõ `dung` → bấm "Phạm Đức Dũng".<br>5. **Cửa sổ 1:** bấm "Xóa" cạnh "Phạm Đức Dũng" → trong hộp "Xóa Phạm Đức Dũng khỏi nhóm?" bấm "Xóa". | Tên nhóm `Nhóm nghiệm thu`; thành viên N2, C; thêm/xóa D | Bước 1: đầu hội thoại ghi "3 thành viên"; Cửa sổ 2 thấy nhóm mà không tải lại. Bước 2–3: mỗi tin có tên và avatar người gửi ("Kiểm Thử A", "Kiểm Thử B"). Bước 4: **cả hai** cửa sổ thấy dòng xám "Kiểm Thử A đã thêm Phạm Đức Dũng vào nhóm"; "Thành viên (4)". Bước 5: **cả hai** cửa sổ thấy "Kiểm Thử A đã xóa Phạm Đức Dũng khỏi nhóm"; "Thành viên (3)". | P1 |
| **AT-04** | PDF mục 5 bước 4; TB-01, CH-06 | "Danh sách hội thoại hiển thị đúng số tin chưa đọc; sau khi đọc thì badge về 0." | AT-03 đạt. **Cửa sổ 2 đang mở nhóm "Nhóm nghiệm thu"** (không mở hội thoại với N1); không có tin chưa đọc nào. | 1. **Cửa sổ 1:** bấm dòng "Kiểm Thử B" trong danh sách → gửi lần lượt `Một`, `Hai`, `Ba`.<br>2. **Cửa sổ 2:** không bấm gì, nhìn dòng "Kiểm Thử A", badge trên biểu tượng ứng dụng, tiêu đề thẻ trình duyệt.<br>3. **Cửa sổ 2:** bấm dòng "Kiểm Thử A".<br>4. Nhìn lại 3 vị trí như bước 2. | 3 tin `Một`, `Hai`, `Ba` | Bước 2: dòng "Kiểm Thử A" có badge **3**, trích tin cuối là `Ba`; badge tổng là 3; tiêu đề thẻ "(3) Chat nội bộ". Bước 4: badge của dòng **biến mất (về 0)**; badge tổng ẩn; tiêu đề thẻ "Chat nội bộ". | P1 |
| **AT-05** | PDF mục 5 bước 5; TK-03, CH-03 | "Đăng xuất rồi đăng nhập lại: toàn bộ lịch sử tin nhắn còn nguyên." | AT-04 đạt | 1. **Cửa sổ 2:** trong hội thoại với "Kiểm Thử A", cuộn lên đầu, **đếm số tin** và chụp màn hình; mở nhóm "Nhóm nghiệm thu", chụp màn hình.<br>2. Bấm "Tài khoản" → "Đăng xuất".<br>3. Đăng nhập lại bằng N2.<br>4. Mở hội thoại với "Kiểm Thử A", cuộn lên đầu, đếm số tin.<br>5. Mở nhóm "Nhóm nghiệm thu". | – | Bước 2: về trang Đăng nhập. Bước 4: **cùng số tin** như bước 1, đúng thứ tự, tin D-VN đúng dấu, có đủ `Đo 01` → `Đo 05` và `Một`, `Hai`, `Ba`. Bước 5: giống ảnh ở bước 1, còn đủ 2 dòng tin hệ thống của AT-03. | P1 |
| **AT-06** | PDF mục 5 bước 6; NFR-04 | "Một tài khoản thứ ba (ngoài hội thoại 1-1) không đọc được nội dung của hội thoại đó." | AT-05 đạt. **Cửa sổ 1** đang mở hội thoại với "Kiểm Thử B": đọc số `<C1>` ở cuối thanh địa chỉ `#/hoi-thoai/<C1>`. | **Cửa sổ 3:**<br>1. Đăng nhập `em.vo` / `Matkhau123`; xem danh sách hội thoại.<br>2. Gõ vào thanh địa chỉ `<URL>/#/hoi-thoai/<C1>` → Enter.<br>3. Mở thẻ mới, vào `<URL>/api/conversations/<C1>/messages`.<br>4. Mở thẻ mới, vào `<URL>/api/conversations/999999/messages`.<br>5. Quay lại thẻ ứng dụng. **Cửa sổ 1** gửi `Tin bí mật AT06`. Cửa sổ 3 đứng yên quan sát **10 giây**. | `<C1>`; `999999` | Bước 1: **không có** hội thoại giữa Kiểm Thử A và Kiểm Thử B. Bước 2: hiện "Không tìm thấy hội thoại hoặc bạn không có quyền truy cập." rồi về danh sách. Bước 3: trang chỉ có `"code":"CONVERSATION_NOT_FOUND"`, **không có** chữ nào của nội dung hội thoại. Bước 4: nội dung **giống hệt** bước 3. Bước 5: Cửa sổ 3 **không** nhận được gì: danh sách không đổi, không có badge, tiêu đề thẻ không đổi [PDF mục 4, 5]. | P1 |

**Điều kiện kết luận ĐẠT** [PDF mục 9]: cả 6 AT đều PASS **và** các test P1 về yêu cầu phi chức năng tối thiểu đều PASS: TC-05, TC-08, TC-09 (token có thời hạn), TC-21, TC-33, TC-35, TC-36, TC-37, TC-38, TC-39, TC-48, TC-49. Kết luận ghi ở `12-test-reports.md`, không ghi ở đây.

### 3.5 Cách đo hiệu năng [PDF mục 4]

| Mã | Chỉ tiêu | Cách đo | Số lần đo | Đạt khi |
|---|---|---|---|---|
| **M1** | Tin đến người nhận **< 2 giây** (NFR-05) | **Điều kiện chung:** máy chủ và máy test cùng **mạng nội bộ** (LAN hoặc Wi-Fi của cơ quan). Chỉ đo được qua Internet (ví dụ Codespaces) thì vẫn đo nhưng ghi rõ "đo qua Internet" (OQ-53). Cửa sổ gửi và cửa sổ nhận đặt **trên cùng một máy tính**, để dùng chung một đồng hồ.<br><br>**M1-a – quay màn hình (không cần IT):** quay ở 30 khung hình/giây. Xem lại video bằng trình phát có chế độ xem từng khung hình (ví dụ VLC: phím E). Đếm số khung hình từ lúc tin biến khỏi ô soạn ở cửa sổ gửi tới khung hình đầu tiên tin hiện ở cửa sổ nhận. Thời gian (giây) = số khung hình ÷ 30.<br><br>**M1-b – Console:** dán H3 ở cửa sổ gửi, H2 ở cửa sổ nhận. Trước mỗi tin, gõ ở cửa sổ nhận `cho('Đo 01')` (đổi số theo tin). Gửi tin. Lấy số "NHẬN … lúc" trừ số "GỬI lúc"; kết quả là mili giây (1.000 ms = 1 giây). | ≥ 20 tin, gồm cả 1-1 và nhóm [SRS NFR-05] | **Mọi** lần đo < 2.000 ms (OQ-56) |
| **M2** | Mở hội thoại (50 tin gần nhất) **< 1,5 giây** (NFR-06) | Dùng hội thoại C–D có 120 tin (S1), đăng nhập bằng D.<br><br>**M2-a – DevTools Network (cách chính):** F12 → thẻ "Network" → đánh dấu ô **"Disable cache"** → bấm biểu tượng 🚫 (Clear) để xóa danh sách → bấm vào một hội thoại khác, rồi bấm hội thoại "Lê Thị Chi" → chờ tin hiện đủ. Đọc số **"Finish: …"** ở thanh trạng thái dưới cùng của thẻ Network. Đồng thời ghi cột "Time" của dòng có chữ `messages`. Lặp lại: Clear → bấm hội thoại khác → bấm lại hội thoại cần đo.<br><br>**M2-b – quay màn hình (đối chiếu):** đếm khung hình từ lúc bấm vào dòng hội thoại tới khung hình đầu tiên hiện đủ tin "Tin 120" và các tin phía trên. | ≥ 10 lần | **Mọi** lần đo theo M2-a < 1.500 ms. Nếu M2-a đạt nhưng M2-b vượt 1,5 giây thì ghi FAIL kèm cả hai số (M2-a không tính thời gian vẽ màn hình). |

Quy tắc ghi số đo:

- Ghi **từng** số đo kèm điều kiện: loại mạng, trình duyệt, cấu hình máy, commit.
- **Không** làm tròn theo hướng có lợi, **không** bỏ lần đo xấu, **không** ước lượng thay cho đo.
- Một lần đo vượt ngưỡng thì TC-36 hoặc TC-37 là FAIL (US AC-25.3).

### 3.6 Đối chiếu với các nhóm test bắt buộc

| Nhóm bắt buộc | Nội dung yêu cầu | Test |
|---|---|---|
| Chức năng | Mỗi mã TK/CH/NH/TB có ≥ 2 TC (1 hợp lệ, 1 không hợp lệ hoặc biên) | Mục 3.7: 15/15 mã đạt |
| Biên | Mật khẩu 7 ký tự; mật khẩu toàn chữ | TC-04 (thêm: toàn số, đúng 8 ký tự) |
| | Tin 5.000 và 5.001 ký tự | TC-18 |
| | Tải lịch sử > 50 tin | TC-20 (120 tin, 3 lần tải) |
| | Thêm của nhóm [TK] | TC-13 (tên 50/51 ký tự), TC-24 (tên nhóm 101 ký tự), TC-47 (badge "99+") |
| Bảo mật | Tài khoản thứ ba gọi API hoặc đọc hội thoại không phải của mình bị từ chối | TC-33, TC-49, AT-06 → **404**; TC-27 → **403** (xem ghi chú dưới bảng) |
| | Mật khẩu trong CSDL là chuỗi băm | TC-05 |
| | Token hết hạn | TC-09; thêm: đăng xuất hủy token TC-08 |
| Hiệu năng | Thời gian giao tin < 2 giây (đồng hồ hoặc Console) | TC-36, M1-a (quay màn hình), M1-b (Console) |
| | Mở hội thoại 50 tin < 1,5 giây (DevTools Network) | TC-37, M2-a |
| Tiếng Việt | Gửi "Tiếng Việt có dấu: ắ ằ ẳ ẵ ặ ơ ư đ" | D-VN ở TC-17, TC-38, AT-02 |
| | Tìm `AN` ra `an.nguyen` | TC-14 |
| | Thêm [TK] | TC-48 (dấu tổ hợp, chuẩn hóa NFC) |
| Bền vững | Khởi động lại máy chủ, dữ liệu còn nguyên | TC-21 |
| Khả dụng | Tắt mạng 10 giây rồi bật, client tự kết nối lại | TC-41 |

**Ghi chú về 403 và 404 (OQ-71):** tài liệu thiết kế đã duyệt quy định **người ngoài hội thoại nhận 404 `CONVERSATION_NOT_FOUND`**, giống hệt khi hội thoại không tồn tại, để không lộ hội thoại có tồn tại hay không (SRS GR-03; LLD C-06, mục 3.6.1; `CLAUDE.md` quy tắc 3). Mã **403** chỉ dùng khi người dùng **là thành viên** nhưng thiếu quyền, ví dụ thành viên thường đổi tên nhóm (TC-27). Vì vậy, nếu người ngoài nhận 403 thì ghi **FAIL**.

### 3.7 Ma trận truy vết: mã yêu cầu → test case

| Mã yêu cầu | Tên | TC hợp lệ (happy) | TC không hợp lệ / biên | Nghiệm thu |
|---|---|---|---|---|
| TK-01 | Đăng ký tài khoản | TC-01 | TC-02, TC-03 | AT-01 |
| TK-02 | Quy tắc mật khẩu | TC-04 (`Matkhau1`), TC-05 | TC-04, TC-11 (b) | AT-01 |
| TK-03 | Đăng nhập / đăng xuất | TC-06 | TC-07, TC-08, TC-09 | AT-01, AT-05 |
| TK-04 | Đổi mật khẩu | TC-10 | TC-11 | – |
| TK-05 | Hồ sơ cá nhân | TC-12 | TC-13 | – |
| TK-06 | Tìm người dùng | TC-14, TC-48 | TC-15 | AT-02, AT-03 |
| CH-01 | Tạo hội thoại 1-1 | TC-16 | TC-44 | AT-02 |
| CH-02 | Gửi / nhận tin văn bản | TC-17 | TC-18, TC-19 | AT-02 |
| CH-03 | Lịch sử tin nhắn | TC-20, TC-21 | TC-33, TC-34 (người không có quyền) | AT-05 |
| CH-06 | Danh sách hội thoại | TC-22, TC-30 | TC-33 bước 1 (không thấy hội thoại của người khác), TC-26 bước 3 (nhóm biến mất khi bị xóa) | AT-04 |
| NH-01 | Tạo nhóm | TC-23 | TC-24 | AT-03 |
| NH-02 | Nhắn tin nhóm | TC-25 | TC-45 | AT-03 |
| NH-03 | Quản lý thành viên | TC-26, TC-28 | TC-27, TC-50, TC-51, TC-34, TC-49 | AT-03 |
| NH-04 | Tin hệ thống trong nhóm | TC-26, TC-28, TC-29 | TC-27, TC-51 (thao tác bị từ chối thì **không** sinh tin hệ thống) | AT-03 |
| TB-01 | Badge số tin chưa đọc | TC-30, TC-31, TC-32 | TC-29, TC-46, TC-47 | AT-04 |
| NFR-01 | HTTPS/WSS | TC-35 | – | – |
| NFR-02 / NFR-03 | Băm mật khẩu; phiên có thời hạn | TC-05; TC-06 | TC-08, TC-09 | – |
| NFR-04 | Người ngoài không đọc được | – | TC-33, TC-34, TC-45, TC-49 | AT-06 |
| NFR-05 / NFR-06 | < 2 giây; < 1,5 giây | TC-36; TC-37 | – | AT-02 |
| NFR-07 | Dữ liệu còn sau khi khởi động lại | TC-21 | – | – |
| NFR-08 / NFR-09 / NFR-12 | Unicode; tìm không phân biệt hoa thường; giao diện tiếng Việt | TC-17, TC-38, TC-48; TC-14 | – | AT-02 |
| NFR-10 / NFR-11 | 4 trình duyệt; co giãn | TC-39; TC-40 | – | Mọi AT |
| NFR-13 (khuyến khích) | Tự kết nối lại, gửi lại | TC-41 | – | – |

Kết quả rà soát:

- **15/15** mã MVP đều có ít nhất 1 TC hợp lệ **và** ít nhất 1 TC không hợp lệ hoặc biên.
- 6 bước nghiệm thu ứng với **đúng 6** AT, mỗi bước một AT.
- Mọi yêu cầu ở PDF mục 4 đều có ít nhất 1 TC.

### 3.8 Test tự động – **đề xuất, chưa viết, chưa chạy**

Repository chưa có mã nguồn ứng dụng và mã test tại commit `350ad7a`. Danh sách dưới đây lấy từ LLD mục 3.12 (**50** test API/realtime + 6 kịch bản đầu-cuối) và chỉ là **đề xuất**.

| Nhóm test tự động (LLD) | Công cụ [HLD] | Ứng với test thủ công | Trạng thái |
|---|---|---|---|
| T-AUTH-01 → 08 | Vitest + Supertest | TC-01 → TC-09 | Chưa viết |
| T-ME-01 → 03, T-USR-01 → 03 | Vitest + Supertest | TC-10 → TC-15 | Chưa viết |
| T-CONV-01 → 04, T-MSG-01 → 03 | Vitest + Supertest | TC-16, TC-20, TC-22, TC-44 | Chưa viết |
| T-WS-01 → 09 | Vitest + socket.io-client | TC-17 → TC-19, TC-41 | Chưa viết |
| T-UNR-01 → 05 | Vitest + Supertest | TC-29 → TC-32, TC-46, TC-47 | Chưa viết |
| T-GRP-01 → 07 | Vitest + Supertest + socket.io-client | TC-23 → TC-29, TC-50, TC-51 | Chưa viết |
| **T-SEC-01 → 06** | Vitest | TC-27, TC-33, TC-34, TC-49, AT-06. T-SEC-02 (người ngoài gửi tin qua kênh realtime) **không** làm bằng tay được, chỉ kiểm bằng test tự động. | Chưa viết. **Ưu tiên viết đầu tiên.** |
| T-DB-01, 02 | Vitest | TC-21 | Chưa viết |
| T-E2E-01 → 06 | Playwright (Chromium, Firefox, WebKit) | AT-01 → AT-06 | Chưa viết. WebKit **không** thay được Safari thật (TC-39). |

Lệnh chạy dự kiến: `npm test` và `npx playwright test` (sẽ ghi vào README khi có mã nguồn). Kết quả **chỉ** ghi vào `12-test-reports.md` sau khi chạy thật, kèm commit và nhật ký chạy.

### 3.9 Test case phần mở rộng AD – Nhóm chat ẩn danh (Could) [QĐ-AD]

Nguồn: SRS mục 3.9 (R-AD-xx), FRS mục 3.6, 3.8–3.11 (AC-FRSAD0x-n), US-AD-01 đến US-AD-11, LLD mục 3.14 (API B1 đến B19, sự kiện `anon:*`, nơi đặt test ở mục 3.14.10). AD **không** thuộc 6 bước nghiệm thu và không thuộc điều kiện ĐẠT; các test dưới đây là điều kiện hoàn thành AD (BRD mục 7) và điều kiện gộp nhánh AD (SRS OQ-81).

**Mức ưu tiên riêng của AD** [TK]:

| Mức | Ý nghĩa |
|---|---|
| **AD-1** | Ẩn danh, phân quyền, tự xóa, không làm hỏng phần bắt buộc. FAIL một test AD-1 thì **không** gộp nhánh. |
| **AD-2** | Chức năng còn lại của AD |

**Loại:** **TĐ** = test tự động (Vitest, Supertest, socket.io-client; đồng hồ giả `ctx.clock`); **TC** = làm bằng tay; **TĐ+TC** = cả hai. Trạng thái từng test ở mục 3.9.10. **Chưa có E2E tự động** (Playwright chưa được cài; T-AD-E2E-01 chưa chạy).

**Dữ liệu và chuẩn bị:** dùng 5 tài khoản ở mục 3.1 (A = `an.nguyen`, B = `binh.tran`, C = `chi.le`, D = `dung.pham`, E = `em.vo` là người ngoài). Test bằng tay chạy local với `ANON_MESSAGE_TTL_SECONDS=60` trong `.env` để không phải chờ 15 phút (R-AD-17); giao diện khi đó ghi "1 phút" thay cho "15 phút". Nhóm mẫu: G = "Hội trà chiều" do A tạo.

#### 3.9.1 AD-01 – Tạo nhóm và danh sách

| Mã | R-AD | Tiêu đề | Loại | Tiền điều kiện | Các bước | Kết quả mong đợi | Ưu tiên |
|---|---|---|---|---|---|---|---|
| T-AD-01 | R-AD-01, R-AD-12a, R-AD-27 | Tạo nhóm hợp lệ | TĐ+TC | A đăng nhập | 1. Máy A: "Nhóm ẩn danh" → "Tạo nhóm ẩn danh".<br>2. Gõ `  Hội trà chiều  ` → "Tạo nhóm". | Hộp "Bạn đã tham gia nhóm «Hội trà chiều» với biệt danh {biệt danh}. Mọi người trong nhóm chỉ thấy bạn là {biệt danh}." → "Vào nhóm" → đầu màn hình "Bạn là {biệt danh}"; khung tin "Chưa có tin nhắn nào…", **không** có tin hệ thống. TĐ: B1 trả 201 `groupId`, `myAlias`; tên lưu là "Hội trà chiều"; 1 dòng `anon_used_aliases`. | AD-2 |
| T-AD-02 | R-AD-01 | Tên nhóm không hợp lệ | TĐ+TC | A đăng nhập | Tạo nhóm với tên `   `; rồi với 101 ký tự `a` | "Vui lòng nhập tên nhóm (tối đa 100 ký tự)."; không có nhóm mới. TĐ: 400 `GROUP_NAME_INVALID`. 100 ký tự thì tạo được. | AD-2 |
| T-AD-03 | R-AD-01 | Mỗi nhóm đúng 1 trưởng nhóm | TĐ | Nhóm G | Thử chèn dòng `owner` thứ hai vào `anon_members` (test repository) | CSDL từ chối (IX-AM3) | AD-1 |
| T-AD-04 | R-AD-02 | Chỉ thấy nhóm của mình | TĐ+TC | G do A tạo; B chưa được mời | Máy B mở mục "Nhóm ẩn danh" | B thấy "Chưa có nhóm ẩn danh nào."; B2 của B trả `items: []` | AD-1 |

#### 3.9.2 AD-02 – Mời và phê duyệt

| Mã | R-AD | Tiêu đề | Loại | Tiền điều kiện | Các bước | Kết quả mong đợi | Ưu tiên |
|---|---|---|---|---|---|---|---|
| T-AD-05 | R-AD-03 | Trưởng nhóm mời | TĐ+TC | G có A | 1. Máy A: "Thông tin nhóm" → "Mời thành viên" → tìm `binh` → bấm "Bình Trần". | A thấy "Đã gửi lời mời."; máy B: nút "Lời mời (1)" hiện **không cần tải lại**. TĐ: 201; `status = pending_invitee`; B nhận `anon:invite_new` `kind: 'invite'`. | AD-2 |
| T-AD-06 | R-AD-04 | Thành viên thường đề xuất | TĐ+TC | G có A, B | Máy B mời `chi.le` | B thấy "Đã gửi đề xuất tới trưởng nhóm."; máy C **không** có lời mời; máy A: "Yêu cầu chờ duyệt (1)". TĐ: 202 `{ result: 'proposed' }`; `pending_owner`; A nhận `anon:invite_new` `kind: 'approval'`. | AD-2 |
| T-AD-07 | R-AD-04, R-AD-10a | Duyệt và từ chối | TĐ+TC | Yêu cầu của C ở T-AD-06 | 1. Máy A: "Yêu cầu chờ duyệt" → "Duyệt".<br>2. Tạo thêm yêu cầu cho D; A bấm "Từ chối". | 1: dòng C đổi "Chờ người được mời đồng ý"; máy C thấy lời mời; TĐ: `expires_at` = lúc duyệt + 7 ngày. 2: dòng D biến mất; D không bao giờ thấy lời mời; `status = rejected`. | AD-2 |
| T-AD-08 | R-AD-05 | Đồng ý, từ chối; chưa đồng ý thì không vào được | TĐ+TC | C có lời mời vào G | 1. TĐ: C gọi B3, B5 của G trước khi đồng ý.<br>2. Máy C: "Lời mời" → "Đồng ý".<br>3. Với lời mời khác, D bấm "Từ chối". | 1: 404 `CONVERSATION_NOT_FOUND`, giống hệt nhóm không tồn tại. 2: C thấy hộp biệt danh, vào G. 3: lời mời biến mất, `status = declined`. | AD-1 |
| T-AD-09 | R-AD-06 | Trưởng nhóm mời trùng | TĐ+TC | B là thành viên; C có lời mời chờ | Máy A mời B; rồi mời C | "Người này đã là thành viên của nhóm." (409 `ANON_ALREADY_MEMBER`); "Người này đang có lời mời chờ xử lý." (409 `ANON_INVITE_PENDING`) | AD-2 |
| T-AD-10 | R-AD-06a | Thành viên thường không dò được ai trong nhóm | TĐ | B, C là thành viên thường; D chưa liên quan | B đề xuất C (đã là thành viên); B đề xuất D (hợp lệ) | Hai phản hồi **giống hệt từng byte**: 202 `{ result: 'proposed' }`; chỉ có 1 bản ghi mới (của D) | AD-1 |
| T-AD-11 | R-AD-07 | Người được mời không thấy ai mời | TĐ+TC | D có lời mời do B đề xuất, A duyệt | Máy D mở "Lời mời"; TĐ đọc B17 | Chỉ thấy "Hội trà chiều" và "Bạn được mời vào nhóm ẩn danh". B17 chỉ có `id`, `groupName`, `expiresAt` | AD-1 |
| T-AD-12 | R-AD-08, R-AD-08a | Màn hình duyệt chỉ có tên người được mời | TĐ+TC | G có lời mời `pending_owner`, `pending_invitee`, `accepted` | Máy A mở "Yêu cầu chờ duyệt"; TĐ: B gọi B10 | A thấy tên hiển thị thật của người được mời, không thấy người đề xuất, không thấy lời mời đã đồng ý. B10 không có `inviterId` hay biệt danh. B gọi B10 → 403 `ANON_NOT_OWNER` | AD-1 |
| T-AD-13 | R-AD-09 | Giới hạn 50 khi mời, khi duyệt | TĐ | G có 49 thành viên + 1 `pending_invitee` (tạo bằng factory) | A mời thêm; A duyệt một `pending_owner`; xóa lời mời `pending_invitee` rồi A mời lại | Hai lần đầu 409 `ANON_GROUP_FULL`; lần cuối 201. `pending_owner` không bị tính | AD-2 |
| T-AD-14 | R-AD-09 | Đồng ý cùng lúc khi chỉ còn 1 chỗ | TĐ | G có 49 thành viên + 2 lời mời `pending_invitee` (chèn thẳng, bỏ qua kiểm tra) | Hai người gửi B18 cùng lúc | Đúng 1 người được 200; người kia 409 `ANON_GROUP_FULL`; G có đúng 50 thành viên | AD-1 |
| T-AD-15 | R-AD-10 | Lời mời hết hạn sau 7 ngày | TĐ | C có lời mời | Đồng hồ giả + 7 ngày + 1 giây; C gọi B17, B18; A gọi B10 | Không thấy lời mời; B18 → 404; lời mời không được tính vào giới hạn 50 | AD-2 |
| T-AD-16 | R-AD-10a | Mời lại sau khi lời mời cũ hết hạn | TĐ | Như T-AD-15 | A mời lại C | 201; lời mời cũ có `status = expired`; không vi phạm IX-AI1 | AD-2 |
| T-AD-17 | R-AD-10 | Trưởng nhóm hủy lời mời | TĐ+TC | C có lời mời `pending_invitee` | 1. Máy A: "Yêu cầu chờ duyệt" → "Hủy lời mời".<br>2. Máy C (tab đã mở từ trước) bấm "Đồng ý". | 1: dòng biến mất, `cancelled`. 2: "Không tìm thấy hội thoại hoặc bạn không có quyền truy cập."; lời mời biến khỏi danh sách | AD-2 |

#### 3.9.3 AD-03 – Biệt danh hoa quả và ẩn danh

| Mã | R-AD | Tiêu đề | Loại | Tiền điều kiện | Các bước | Kết quả mong đợi | Ưu tiên |
|---|---|---|---|---|---|---|---|
| T-AD-18 | R-AD-11 | Danh sách quả hợp lệ; biệt danh khác nhau | TĐ | – | Kiểm `FRUIT_ALIASES`; tạo nhóm 5 người | ≥ 60 mục; mã duy nhất, đúng mẫu, không kết thúc bằng `-<số>`; tên duy nhất. 5 biệt danh khác nhau, đều thuộc danh sách | AD-2 |
| T-AD-19 | R-AD-12 | Không dùng lại biệt danh | TĐ+TC | B mang biệt danh X trong G | B rời G; A mời lại B; B đồng ý | B mang biệt danh khác X; `anon_used_aliases` vẫn có X; không ai trong G được cấp X | AD-2 |
| T-AD-20 | R-AD-11a | Hết danh sách thì thêm số | TĐ | Danh sách rút gọn 2 quả, `random` cố định | Cho 3 người vào nhóm | Người thứ 3 có mã `<mã>-2`, tên "<tên> 2", emoji của quả gốc | AD-2 |
| T-AD-21 | R-AD-12, R-AD-31 | Đổi vai trò không đổi biệt danh | TĐ | A trưởng nhóm, B thành viên | A chuyển quyền cho B, `leave = false` | A và B giữ nguyên `alias_code` | AD-2 |
| T-AD-22 | R-AD-12a | Báo biệt danh ngay khi vào nhóm | TĐ+TC | – | Tạo nhóm (B1); đồng ý lời mời (B18); mở G (B3) | B1, B18 trả `myAlias { code, name, emoji }`; giao diện hiện hộp I-AD03-01 chỉ ở người vào nhóm; không có tin nào được lưu từ thông báo này; B3 trả `myAlias` | AD-2 |
| T-AD-23 | R-AD-13, R-AD-14, R-AD-14a | Danh sách biệt danh không lộ trưởng nhóm | TĐ+TC | G có A (trưởng nhóm, vào đầu tiên), B, C | Máy B: "Thông tin nhóm"; TĐ: B gọi B3 | Danh sách xếp theo tên quả (thứ tự chữ cái tiếng Việt), không theo thời điểm vào; không có nhãn "Trưởng nhóm", không có `role`, `userId` của người khác; dòng của B có "(Bạn)" | AD-1 |
| T-AD-24 | R-AD-14, NFR-14 | Quét danh tính trong toàn bộ phản hồi và sự kiện | TĐ | Kịch bản: tạo nhóm → mời → đề xuất → duyệt → đồng ý → nhắn tin → xóa tin → xóa thành viên → chuyển quyền → giải tán | Ghi lại **mọi** phản hồi HTTP và sự kiện `anon:*` mà B, C nhận được | Không có `username`, `displayName`, `id` người dùng của bất kỳ người nào khác. Ngoại lệ duy nhất: `invitee.displayName` trong B10, B11 của trưởng nhóm | AD-1 |
| T-AD-25 | R-AD-15, NFR-16 | Nhật ký không chứa nội dung, tên nhóm, biệt danh | TĐ | Như T-AD-24, với bộ ghi nhật ký giả | Đọc toàn bộ dòng nhật ký | Không có nội dung tin, "Hội trà chiều", tên hay mã biệt danh nào | AD-1 |

#### 3.9.4 AD-04 – Tin nhắn và tự xóa

| Mã | R-AD | Tiêu đề | Loại | Tiền điều kiện | Các bước | Kết quả mong đợi | Ưu tiên |
|---|---|---|---|---|---|---|---|
| T-AD-26 | R-AD-16 | Nội dung tin: tiếng Việt, biên | TĐ+TC | A, B trong G | 1. Máy B gửi D-VN (mục 3.1.3) có xuống dòng.<br>2. Gửi tin chỉ có khoảng trắng.<br>3. Gửi 2.000 và 2.001 ký tự. | 1: máy A thấy đúng dấu và xuống dòng. 2: nút "Gửi" khóa; TĐ: `MESSAGE_EMPTY`. 3: 2.000 gửi được; 2.001 → "Tin nhắn vượt quá 2.000 ký tự." (`ANON_MESSAGE_TOO_LONG`) | AD-2 |
| T-AD-27 | R-AD-16a, R-AD-05a | Phân trang 50 tin; người mới thấy tin còn hạn | TĐ | G có 60 tin còn hạn | B5 không tham số; B5 `before`; C vừa đồng ý gọi B5 | 50 tin mới nhất, tăng dần theo id, `hasMore: true`; trang sau 10 tin; C thấy đủ 60 tin | AD-2 |
| T-AD-28 | R-AD-17 | Thời hạn tin | TĐ | – | 1. Gửi tin, đọc `expiresAt`.<br>2. `config.ts`: `ANON_MESSAGE_TTL_SECONDS=60` với `NODE_ENV=development`, rồi với `production`. | 1: `expiresAt = createdAt + 900 giây` theo đồng hồ máy chủ. 2: development → 60; production → 900 và nhật ký `anon_ttl_override_ignored` | AD-1 |
| T-AD-29 | R-AD-18 | Tin hết hạn không bao giờ được trả về | TĐ+TC | B gửi tin | Đồng hồ giả + 900 giây; gọi B5, B5 `after`; A xóa tin (B7). TC: chờ quá 1 phút rồi tải lại trang | Không trả tin; B7 → 404. TC: tin không xuất hiện lại | AD-1 |
| T-AD-30 | R-AD-19 | Lớp (a): xóa vật lý khi có thao tác | TĐ | Tin đã hết hạn | Bất kỳ ai gọi B3 của G | Đọc thẳng CSDL: dòng tin đã bị xóa | AD-1 |
| T-AD-31 | R-AD-19 | Lớp (b): bộ hẹn giờ; không chạy trong test và trên Vercel | TĐ+TC | Tin hết hạn ở 2 nhóm | 1. TĐ: gọi `purgeExpired()` với đồng hồ giả.<br>2. TĐ: kiểm máy chủ dựng bằng `testServer.ts` không có hẹn giờ AD.<br>3. TC: `npm run dev`, gửi tin, không thao tác, đợi hạn + 30 giây, xem CSDL. | 1: xóa hết tin hết hạn; thành viên từng nhóm nhận `anon:messages_expired` đúng `messageIds`; người ngoài không nhận. 2: không có hẹn giờ. 3: dòng tin đã bị xóa | AD-1 |
| T-AD-32 | R-AD-21 | Chống gửi trùng | TĐ | – | Gửi 2 lần cùng `clientMsgId` (qua `anon:send` và B6) | Lần 2: `duplicate: true`, cùng `id`; CSDL có 1 dòng; không phát lại `anon:message_new` | AD-2 |
| T-AD-33 | R-AD-21 | Giới hạn 10 tin/phút/người/nhóm | TĐ+TC | – | Gửi 11 tin trong 60 giây ở G; gửi 1 tin ở nhóm H; đồng hồ + 60 giây rồi gửi lại ở G | Tin 11: 429 "Bạn gửi quá nhanh…", ô soạn giữ nội dung; ở H gửi được; sau 60 giây gửi được ở G | AD-2 |
| T-AD-34 | R-AD-22 | Gửi qua `anon:send` và qua B6 | TĐ | – | B gửi bằng socket (có ack) và bằng B6; E (người ngoài) gửi bằng socket | Ack `{ ok: true, message }`; B6 201 cùng khuôn; E nhận ack `CONVERSATION_NOT_FOUND`, không có tin nào được lưu | AD-1 |
| T-AD-35 | R-AD-22, R-AD-14 | Phát tin đúng người, `mine` đúng | TĐ+TC | A, B, C trong G; E ngoài | B gửi 1 tin | A, C nhận `anon:message_new` `mine: false` với biệt danh của B; các tab của B `mine: true` (hiện "Bạn"); E không nhận; payload không có `senderId`. TC: tin đến máy A trong dưới 2 giây | AD-1 |
| T-AD-36 | R-AD-23 | Chấm "có tin mới", không tính TB-01 | TĐ (giao diện) + TC | A đang mở hội thoại 1-1 | B gửi tin ở G | Mục "Nhóm ẩn danh" và dòng G của A có chấm, không có số; tiêu đề tab và badge TB-01 không đổi. A mở G → chấm tắt. Tải lại trang → không có chấm | AD-2 |
| T-AD-37 | R-AD-20 | Thời gian còn lại và tự gỡ tin | TĐ (giao diện, đồng hồ giả) + TC | – | Hiển thị tin có hạn 15 phút; tua 10 phút; tua tới hạn | "còn 15 phút" → "còn 5 phút" → "còn dưới 1 phút" → tin biến mất, không cần tải lại | AD-2 |

#### 3.9.5 AD-05 – Quyền trưởng nhóm

| Mã | R-AD | Tiêu đề | Loại | Tiền điều kiện | Các bước | Kết quả mong đợi | Ưu tiên |
|---|---|---|---|---|---|---|---|
| T-AD-38 | R-AD-24 | Trưởng nhóm xóa một tin | TĐ+TC | B gửi tin trong G | 1. Máy A bấm "Xóa" trên tin → "Xóa".<br>2. TĐ: C (thành viên thường) gọi B7. | 1: tin biến mất ở A, B, C trong dưới 2 giây; mọi người nhận `anon:message_deleted`. 2: 403 `ANON_NOT_OWNER`, tin còn; máy C không có nút "Xóa" | AD-1 |
| T-AD-39 | R-AD-25 | Xóa toàn bộ hội thoại | TĐ+TC | G có tin văn bản và tin hệ thống | Máy A: "Xóa toàn bộ hội thoại" → "Xóa toàn bộ" | Mọi người chỉ còn 1 dòng "Trưởng nhóm đã xóa lịch sử trò chuyện"; CSDL chỉ còn 1 tin `system`; nhận `anon:messages_cleared` rồi `anon:message_new` | AD-2 |
| T-AD-40 | R-AD-26 | Xóa thành viên: mất quyền ngay | TĐ+TC | C trong G, đang mở G, đã gửi 1 tin | Máy A: "Xóa thành viên" → chọn biệt danh của C → "Xóa" | C thấy "Bạn không còn là thành viên của nhóm này." và về màn hình chính; G biến khỏi danh sách của C; C gọi B3, B5, B6, `anon:send` → 404; B gửi tin mới thì C không nhận; tin cũ của C vẫn hiện biệt danh cũ ở A, B; chỉ C nhận `anon:removed` | AD-1 |
| T-AD-41 | R-AD-26a, GR-AD-01 | Xóa sai đối tượng | TĐ | A trưởng nhóm | A gọi B14 với biệt danh của chính A; với biệt danh không thuộc G; với biệt danh của nhóm khác | 403 `ANON_OWNER_MUST_TRANSFER`; 404; 404 | AD-1 |
| T-AD-42 | R-AD-27 | Câu tin hệ thống | TĐ | Kịch bản: vào nhóm, rời, bị xóa, chuyển quyền, xóa toàn bộ | Đọc mọi tin `system` | Đúng mẫu S-AD-01 đến S-AD-05 (FRS mục 3.6); không chứa tên đăng nhập, tên hiển thị; mỗi tin có `expiresAt` và cũng hết hạn sau 15 phút | AD-1 |

#### 3.9.6 AD-06 – Rời nhóm, chuyển quyền, giải tán

| Mã | R-AD | Tiêu đề | Loại | Tiền điều kiện | Các bước | Kết quả mong đợi | Ưu tiên |
|---|---|---|---|---|---|---|---|
| T-AD-43 | R-AD-28 | Thành viên thường rời nhóm | TĐ+TC | B trong G, mở G ở 2 tab | Máy B: "Thông tin nhóm" → "Rời nhóm" → "Rời nhóm" | Cả 2 tab của B về màn hình chính, G biến mất (`anon:removed` `reason: 'left'`); A, C thấy "{biệt danh của B} đã rời nhóm"; B gọi B3 → 404 | AD-2 |
| T-AD-44 | R-AD-29, R-AD-32 | Trưởng nhóm chuyển quyền rồi rời | TĐ+TC | G có A, B, C; 1 yêu cầu `pending_owner` | Máy A: "Rời nhóm" → "Chuyển quyền rồi rời nhóm" → chọn biệt danh của B → "Chuyển quyền và rời nhóm" | A rời G. B thấy "Bạn đã trở thành trưởng nhóm." và các nút trưởng nhóm; B10 của B có yêu cầu `pending_owner`. C chỉ thấy "Trưởng nhóm đã được chuyển giao" và "{biệt danh của A} đã rời nhóm"; chỉ B nhận `anon:owner_granted`. G có đúng 1 trưởng nhóm | AD-1 |
| T-AD-45 | R-AD-29 | Người nhận quyền không hợp lệ | TĐ+TC | C vừa rời G | A chuyển quyền cho biệt danh của C; cho biệt danh của chính A | "Biệt danh đã chọn không còn là thành viên của nhóm. Vui lòng chọn lại." (400 `ANON_TRANSFER_TARGET_INVALID`); A vẫn là trưởng nhóm; không có tin hệ thống mới | AD-1 |
| T-AD-46 | R-AD-29 | Giải tán nhóm | TĐ+TC | G có A, B, C và lời mời chờ của D | Máy A: "Giải tán nhóm" → "Giải tán nhóm" | B, C thấy "Nhóm ẩn danh «Hội trà chiều» đã bị giải tán." và về màn hình chính; mọi API của G → 404; 5 bảng `anon_*` không còn dòng nào của G; lời mời của D biến mất khi D mở lại "Lời mời" | AD-1 |
| T-AD-47 | R-AD-30 | Nhóm chỉ còn trưởng nhóm | TĐ (giao diện) + TC | G chỉ còn A | Máy A: "Rời nhóm" | Hộp thoại chỉ có "Giải tán nhóm"; không có lựa chọn chuyển quyền | AD-2 |
| T-AD-48 | R-AD-31 | Chuyển quyền mà không rời | TĐ+TC | G có A, B | Máy A: "Chuyển quyền trưởng nhóm" → chọn B → "Chuyển quyền" | A vẫn ở G, giữ biệt danh, không còn nút trưởng nhóm; B10 của A → 403 | AD-2 |
| T-AD-49 | R-AD-32 | Sau chuyển quyền chỉ người nhận được báo | TĐ | G có A, B, C | A chuyển quyền cho B | Chỉ B nhận `anon:owner_granted`; A, C chỉ nhận `anon:message_new` (S-AD-04) và `anon:member_changed` không có vai trò | AD-1 |
| T-AD-50 | R-AD-33 | Thành viên thường không giải tán, không chuyển quyền; trưởng nhóm không rời thường | TĐ | G có A, B | B gọi B4, B15; A gọi B16 | B: 403 `ANON_NOT_OWNER`; A: 403 `ANON_OWNER_MUST_TRANSFER`; dữ liệu không đổi | AD-1 |

#### 3.9.7 Phân quyền chung, cách ly với MVP, CSDL

| Mã | R-AD | Tiêu đề | Loại | Tiền điều kiện | Các bước | Kết quả mong đợi | Ưu tiên |
|---|---|---|---|---|---|---|---|
| T-AD-51 | GR-AD-01 | Người ngoài nhận 404 giống hệt nhóm không tồn tại | TĐ | G; E là người ngoài; C chưa đồng ý; D đã bị xóa; nhóm H đã giải tán | Gọi **mọi** API B3 đến B16 và `anon:send` với: E, C, D trên G; A trên H; A trên mã nhóm không tồn tại; `:inviteId`, `:msgId`, `:alias` của nhóm khác | Mọi trường hợp: 404 `CONVERSATION_NOT_FOUND`, **thân phản hồi giống hệt nhau**; không ai nhận 403 hay 409; không nhận sự kiện của G | AD-1 |
| T-AD-52 | BRD C-06 | AD không làm đổi TK, CH, NH, TB | TĐ+TC | Có hội thoại 1-1, nhóm thường và nhóm ẩn danh | 1. Chạy toàn bộ test cũ.<br>2. Gửi tin ẩn danh rồi gọi A9 (`GET /api/conversations`). | 1: toàn bộ test cũ PASS. 2: A9 không có nhóm ẩn danh; `totalUnread` không đổi | AD-1 |
| T-AD-53 | NFR-14, NFR-15 | Chạy trên PostgreSQL | TĐ | `TEST_DATABASE_URL` (LLD 3.12.1) | Chạy các tệp test AD API, realtime, bảo mật trên PostgreSQL | Cùng kết quả như SQLite | AD-1 |
| T-AD-54 | ERD 3.11 | Migration `002_anon.sql` | TĐ | CSDL đã có `001_init.sql` và dữ liệu MVP | Chạy migration | Có 5 bảng `anon_*` đúng ràng buộc; dữ liệu MVP không đổi; chạy lại không lỗi; hai bản SQLite, PostgreSQL cùng tên bảng, cột, index | AD-1 |
| T-AD-E2E-01 | AD-01 đến AD-06 | Kịch bản đầu-cuối | TĐ (Playwright) | `ANON_MESSAGE_TTL_SECONDS=60` | Tạo nhóm → mời → đồng ý → nhắn tin → tin tự biến mất → chuyển quyền → giải tán | Mỗi bước đúng như các test ở trên | AD-2 |

#### 3.9.8 Kịch bản tự kiểm tra bằng tay cho người không biết IT (AT-AD)

Chạy ở máy local. Cần 3 cửa sổ trình duyệt độc lập như mục 3.1.6 (Cửa sổ 1 = A, Cửa sổ 2 = B, Cửa sổ 3 = C).

| Bước | Thao tác | Thấy gì là đúng |
|---|---|---|
| 1 | Mở tệp `.env`, thêm dòng `ANON_MESSAGE_TTL_SECONDS=60`, lưu, chạy `npm run dev` | Máy chủ chạy bình thường |
| 2 | Cửa sổ 1 đăng nhập `an.nguyen` → "Nhóm ẩn danh" → "Tạo nhóm ẩn danh" → gõ "Hội trà chiều" → "Tạo nhóm" | Hộp "Bạn đã tham gia nhóm «Hội trà chiều» với biệt danh …"; bấm "Vào nhóm" thấy "Bạn là …" và dải cảnh báo vàng |
| 3 | Cửa sổ 1: "Thông tin nhóm" → "Mời thành viên" → gõ `binh` → bấm "Bình Trần" | "Đã gửi lời mời." |
| 4 | Cửa sổ 2 đăng nhập `binh.tran` → "Lời mời (1)" → "Đồng ý" | Thấy biệt danh của mình; Cửa sổ 1 thấy "… đã tham gia nhóm" |
| 5 | Cửa sổ 2: "Thông tin nhóm" → "Mời thành viên" → bấm "Chi Lê" | "Đã gửi đề xuất tới trưởng nhóm."; Cửa sổ 1: "Yêu cầu chờ duyệt (1)" → "Duyệt" |
| 6 | Cửa sổ 3 đăng nhập `chi.le` → "Lời mời" → "Đồng ý" | Cửa sổ 3 chỉ thấy tên nhóm, không thấy ai mời |
| 7 | Cửa sổ 2 gửi "Chào cả nhà 🍀" | Hai cửa sổ kia thấy tin kèm tên một loại quả, **không** thấy "Bình"; Cửa sổ 2 thấy "Bạn"; tin ghi "còn 1 phút" |
| 8 | Đợi 1 phút, không bấm gì | Tin tự biến mất ở cả 3 cửa sổ |
| 9 | Cửa sổ 1: "Rời nhóm" → "Chuyển quyền rồi rời nhóm" → chọn biệt danh của Bình → xác nhận | Cửa sổ 2 thấy "Bạn đã trở thành trưởng nhóm."; Cửa sổ 3 chỉ thấy "Trưởng nhóm đã được chuyển giao" |
| 10 | Cửa sổ 2: "Thông tin nhóm" → "Giải tán nhóm" → xác nhận | Cửa sổ 3 thấy "Nhóm ẩn danh «Hội trà chiều» đã bị giải tán." và nhóm biến mất |
| 11 | Xóa dòng `ANON_MESSAGE_TTL_SECONDS=60` khỏi `.env` | Trở về thời hạn 15 phút |

#### 3.9.9 Ma trận truy vết R-AD → test

| Quy tắc | Test | Quy tắc | Test |
|---|---|---|---|
| R-AD-01 | T-AD-01, 02, 03 | R-AD-16, 16a | T-AD-26, 27 |
| R-AD-02 | T-AD-04 | R-AD-17 | T-AD-28 |
| R-AD-03 | T-AD-05 | R-AD-18 | T-AD-29 |
| R-AD-04 | T-AD-06, 07 | R-AD-19 | T-AD-30, 31 |
| R-AD-05, 05a | T-AD-08, 27 | R-AD-20 | T-AD-37 |
| R-AD-06, 06a | T-AD-09, 10 | R-AD-21 | T-AD-32, 33 |
| R-AD-07 | T-AD-11 | R-AD-22 | T-AD-34, 35 |
| R-AD-08, 08a | T-AD-12 | R-AD-23 | T-AD-36 |
| R-AD-09 | T-AD-13, 14 | R-AD-24 | T-AD-38 |
| R-AD-10, 10a | T-AD-15, 16, 17 | R-AD-25 | T-AD-39 |
| R-AD-11, 11a | T-AD-18, 20 | R-AD-26, 26a | T-AD-40, 41 |
| R-AD-12 | T-AD-19, 21 | R-AD-27 | T-AD-01, 42 |
| R-AD-12a | T-AD-01, 22 | R-AD-28 | T-AD-43 |
| R-AD-13 | T-AD-23 | R-AD-29 | T-AD-44, 45, 46 |
| R-AD-14, 14a | T-AD-23, 24, 35 | R-AD-30 | T-AD-47 |
| R-AD-15 | T-AD-25 | R-AD-31 | T-AD-21, 48 |
| GR-AD-01 | T-AD-08, 41, 51 | R-AD-32 | T-AD-44, 49 |
| GR-AD-02 | T-AD-12, 38, 50 | R-AD-33 | T-AD-50 |
| BRD C-06 | T-AD-52 | NFR-14 đến NFR-16 | T-AD-24, 25, 28 đến 31, 53 |

Kết quả rà soát: **33/33** quy tắc R-AD-01 đến R-AD-33 và 9 quy tắc có hậu tố chữ (05a, 06a, 08a, 10a, 11a, 12a, 14a, 16a, 26a) đều có ít nhất một test. Có 54 test T-AD-01 đến T-AD-54 (29 test mức AD-1, 25 test mức AD-2) và 1 kịch bản đầu-cuối.

**Rà soát lần 2 (15/11/2026, đối chiếu với mã test tại commit `3acddd5`):**

- 54/54 test T-AD-01 đến T-AD-54 đều có phần tự động. Trước lần rà soát này, 3 test (T-AD-21, T-AD-38, T-AD-39) đã có nội dung kiểm tra trong `server/test/api/anon-owner.test.ts` nhưng chưa gắn mã. Lần này đã gắn mã cho cả 3 test, và T-AD-21 kiểm thêm biệt danh của người nhận quyền.
- Viết bổ sung 2 tệp test:
  - `server/test/security/anon-identity-sweep.test.ts` (T-AD-24, T-AD-25). Chạy helper R-AD-14 trên **toàn bộ** AD: đủ 19 API B1–B19 (gồm cả phản hồi lỗi 400, 403, 404, 409, 429), ack của `anon:send` (thành công, trùng, lỗi), đủ 9 sự kiện máy chủ → client (gồm `anon:messages_expired` của lớp (b)), và đủ 5 mẫu tin hệ thống S-AD-01..05. Test gọi B5 của từng thành viên khi nhóm có cùng lúc đủ 5 mẫu tin.
  - `server/test/unit/anon-purge-wiring.test.ts` (T-AD-31 bước 2, R-AD-19b). Chỉ `index.ts` bật bộ hẹn giờ; `vercel.ts`, `server.ts`, `app.ts` không bật.
- R-AD-01 đến R-AD-33 và R-AD-12a: không còn quy tắc nào chưa có test tự động. Phần bằng tay (cột "Loại" có TC) và T-AD-E2E-01 chưa chạy.

#### 3.9.10 Trạng thái từng T-AD – đợt R-AD-01 (commit `3acddd5`, 15/11/2026)

Ý nghĩa các cột:

- **SQLite**: kết quả lệnh `npm test` (SQLite trong bộ nhớ).
- **PG + Redis**: kết quả lệnh `npm test -w server` với `TEST_DATABASE_URL` (PostgreSQL 16.15) và `TEST_REDIS_URL` (Redis 7.0.15), dựng cục bộ trong máy chạy test.
- **Bằng tay**: phần TC. Chưa có ai chạy, nên để trống theo quy tắc của skill `sdlc-testing`.
- Ghi "–" khi test không dùng CSDL (test giao diện jsdom hoặc test `shared`).

Viết tắt tệp test:

| Viết tắt | Tệp test |
|---|---|
| sv/groups | `server/test/api/anon-groups.test.ts` |
| sv/invites | `server/test/api/anon-invites.test.ts` |
| sv/messages | `server/test/api/anon-messages.test.ts` |
| sv/owner | `server/test/api/anon-owner.test.ts` |
| sv/rt | `server/test/realtime/anon.test.ts` |
| sv/anon | `server/test/security/anon-anonymity.test.ts` |
| sv/outsider | `server/test/security/anon-outsider.test.ts` |
| sv/sweep | `server/test/security/anon-identity-sweep.test.ts` |
| sv/u-alias | `server/test/unit/anon-aliases.test.ts` |
| sv/u-config | `server/test/unit/config.test.ts` |
| sv/u-mig | `server/test/unit/migrate.test.ts` |
| sv/u-purge | `server/test/unit/anon-purge-wiring.test.ts` |
| sh | `shared/test/anon.test.ts` |
| cl/anon | `client/test/anon.test.tsx` |
| cl/msg | `client/test/anon-messages.test.tsx` |
| cl/owner | `client/test/anon-owner.test.tsx` |

| Mã | Ưu tiên | Tệp test tự động | SQLite | PG + Redis | Bằng tay |
|---|---|---|---|---|---|
| T-AD-01 | AD-2 | sv/groups, cl/anon | PASS | PASS | |
| T-AD-02 | AD-2 | sv/groups, cl/anon | PASS | PASS | |
| T-AD-03 | AD-1 | sv/groups | PASS | PASS | – |
| T-AD-04 | AD-1 | sv/groups, cl/anon | PASS | PASS | |
| T-AD-05 | AD-2 | sv/invites, cl/msg | PASS | PASS | |
| T-AD-06 | AD-2 | sv/invites, cl/msg | PASS | PASS | |
| T-AD-07 | AD-2 | sv/invites, cl/owner | PASS | PASS | |
| T-AD-08 | AD-1 | sv/invites, cl/anon | PASS | PASS | |
| T-AD-09 | AD-2 | sv/invites, cl/owner | PASS | PASS | |
| T-AD-10 | AD-1 | sv/invites, cl/anon | PASS | PASS | – |
| T-AD-11 | AD-1 | sv/invites, cl/anon | PASS | PASS | |
| T-AD-12 | AD-1 | sv/invites, cl/owner, cl/anon | PASS | PASS | |
| T-AD-13 | AD-2 | sv/invites | PASS | PASS | – |
| T-AD-14 | AD-1 | sv/invites | PASS | PASS | – |
| T-AD-15 | AD-2 | sv/invites | PASS | PASS | – |
| T-AD-16 | AD-2 | sv/invites | PASS | PASS | – |
| T-AD-17 | AD-2 | sv/invites, cl/anon | PASS | PASS | |
| T-AD-18 | AD-2 | sh, sv/groups | PASS | PASS | – |
| T-AD-19 | AD-2 | sv/groups | PASS | PASS | |
| T-AD-20 | AD-2 | sv/u-alias, sv/groups | PASS | PASS | – |
| T-AD-21 | AD-2 | sv/owner (gắn mã ở lần rà soát 2) | PASS | PASS | – |
| T-AD-22 | AD-2 | sv/groups, sv/invites, cl/anon | PASS | PASS | |
| T-AD-23 | AD-1 | sv/groups, cl/anon | PASS | PASS | |
| T-AD-24 | AD-1 | sv/anon, sv/rt, **sv/sweep** | PASS | PASS | – |
| T-AD-25 | AD-1 | sv/anon, **sv/sweep** | PASS | PASS | – |
| T-AD-26 | AD-2 | sv/messages, sv/rt, cl/msg | PASS | PASS | |
| T-AD-27 | AD-2 | sv/messages | PASS | PASS | – |
| T-AD-28 | AD-1 | sv/messages, sv/u-config | PASS | PASS | – |
| T-AD-29 | AD-1 | sv/messages | PASS | PASS | |
| T-AD-30 | AD-1 | sv/messages | PASS | PASS | – |
| T-AD-31 | AD-1 | sv/messages, **sv/u-purge** | PASS | PASS | (bước 3) |
| T-AD-32 | AD-2 | sv/messages, sv/rt | PASS | PASS | – |
| T-AD-33 | AD-2 | sv/messages, cl/msg | PASS | PASS | |
| T-AD-34 | AD-1 | sv/rt | PASS | PASS | – |
| T-AD-35 | AD-1 | sv/rt | PASS | PASS | |
| T-AD-36 | AD-2 | cl/msg | PASS | – | |
| T-AD-37 | AD-2 | cl/msg | PASS | – | |
| T-AD-38 | AD-1 | sv/owner (gắn mã ở lần rà soát 2), cl/owner | PASS | PASS | |
| T-AD-39 | AD-2 | sv/owner (gắn mã ở lần rà soát 2), cl/owner | PASS | PASS | |
| T-AD-40 | AD-1 | sv/owner, cl/owner | PASS | PASS | |
| T-AD-41 | AD-1 | sv/owner | PASS | PASS | – |
| T-AD-42 | AD-1 | sv/owner, **sv/sweep** | PASS | PASS | – |
| T-AD-43 | AD-2 | sv/owner, cl/owner | PASS | PASS | |
| T-AD-44 | AD-1 | sv/owner, cl/owner | PASS | PASS | |
| T-AD-45 | AD-1 | sv/owner, cl/owner | PASS | PASS | |
| T-AD-46 | AD-1 | sv/groups, cl/owner | PASS | PASS | |
| T-AD-47 | AD-2 | cl/owner | PASS | – | |
| T-AD-48 | AD-2 | sv/owner, cl/owner | PASS | PASS | |
| T-AD-49 | AD-1 | sv/owner | PASS | PASS | – |
| T-AD-50 | AD-1 | sv/groups, sv/owner | PASS | PASS | – |
| T-AD-51 | AD-1 | sv/outsider | PASS | PASS | – |
| T-AD-52 | AD-1 | sv/groups và toàn bộ test MVP cũ | PASS | PASS | |
| T-AD-53 | AD-1 | Toàn bộ 26 tệp test máy chủ trên PostgreSQL | – | PASS | – |
| T-AD-54 | AD-1 | sv/u-mig | PASS | PASS | – |
| T-AD-E2E-01 | AD-2 | **Chưa có E2E tự động** (chưa cài Playwright) | Chưa chạy | Chưa chạy | – |

Tổng phần tự động: **54/54 PASS** (29 test AD-1, 25 test AD-2), 0 FAIL. T-AD-E2E-01 chưa chạy. Phần bằng tay của 31 test có loại TC (cột "Bằng tay" để trống; với T-AD-31 là bước 3) và kịch bản AT-AD (mục 3.9.8) **chưa chạy**.

Giới hạn của kết quả trên:

- PASS ở đây chỉ là **kết quả test tự động**: máy chủ thật chạy trên cổng ngẫu nhiên, client là Supertest/socket.io-client, giao diện chạy trong jsdom. Đây **không** phải bằng chứng trên trình duyệt thật.
- Kết quả trên PostgreSQL và Redis lấy từ bản dựng cục bộ, **không** phải Neon và Redis trên Vercel.

## 4. Bảng truy vết yêu cầu

Chi tiết ở mục 3.7 (mã yêu cầu → TC), mục 3.4 (bước nghiệm thu → AT) và mục 3.6 (nhóm test bắt buộc → TC).

| Nhóm | Số test | Mã | P1 | P2 | P3 |
|---|---|---|---|---|---|
| Nghiệm thu | 6 | AT-01 → AT-06 | 6 | 0 | 0 |
| Tài khoản | 15 | TC-01 → TC-15 | 9 | 6 | 0 |
| Chat 1-1 | 8 | TC-16 → TC-22, TC-44 | 6 | 2 | 0 |
| Nhóm | 11 | TC-23 → TC-29, TC-45, TC-46, TC-50, TC-51 | 6 | 5 | 0 |
| Tin chưa đọc | 4 | TC-30 → TC-32, TC-47 | 2 | 2 | 0 |
| Bảo mật, phi chức năng, phạm vi | 13 | TC-33 → TC-43, TC-48, TC-49 | 9 | 2 | 2 |
| **Tổng test thủ công** | **57** (51 TC + 6 AT) | – | **38** | **17** | **2** |
| Test tự động đề xuất | 50 + 6 đầu-cuối (LLD mục 3.12) | – | Chưa viết, chưa chạy | | |
| Phần mở rộng AD (Could) | 54 + 1 đầu-cuối + 1 kịch bản bằng tay | T-AD-01 → T-AD-54, T-AD-E2E-01, AT-AD (mục 3.9). Phần tự động 54/54 PASS tại `3acddd5` (mục 3.9.10); chưa có E2E tự động; phần bằng tay chưa chạy | AD-1: 29 | AD-2: 25 + E2E | – |

## 5. ASSUMPTIONS / OPEN QUESTIONS

### 5.1 Câu hỏi mới cần quyết định

Số hiệu tiếp nối OQ-68 (SRS).

| Mã | Câu hỏi | Ảnh hưởng | Giả định tạm đang áp dụng |
|---|---|---|---|
| OQ-69 | Người giao việc xác nhận các tài liệu 01–10 đã được duyệt, nhưng phần đầu các tệp vẫn ghi "Draft", và `10-ui-ux.md` vẫn ghi `ui-design.html` "chưa tạo", wireframe "chờ duyệt" (OQ-48). Có cập nhật trạng thái các tệp này không? | Nguồn tham chiếu của tài liệu này | Coi các tài liệu và `ui-design.html` tại commit `350ad7a` là bản đã duyệt |
| OQ-70 | `ui-design.html` khác FRS ở hai điểm: (1) **đổi tên nhóm**: FRS ghi "bấm biểu tượng sửa cạnh tên nhóm → Lưu", bản thiết kế dùng ô "Tên nhóm" và nút "Lưu" trong "Thông tin nhóm"; (2) **thêm thành viên**: FRS ghi "chọn người → bấm Thêm", bản thiết kế thêm ngay khi bấm vào tên trong kết quả tìm. Bên nào đúng? | TC-26, TC-29, TC-46, TC-51, AT-03 | **Đã chốt (14/11/2026):** giữ cách của bản thiết kế. FRS-13 và SCR-07 (`03-frs.md` bản 0.3) đã sửa cho khớp; DOC-04 đã đóng. Bước test giữ nguyên. |
| OQ-71 | Skill `sdlc-testing` gợi ý "tài khoản thứ ba gọi API → 403"; tài liệu đã duyệt quy định 404 | TC-33, TC-49, AT-06 | Theo tài liệu đã duyệt: **404**. 403 chỉ cho thành viên thiếu quyền (mục 3.6). |
| OQ-72 | Trên Codespaces, người test có được cài và dùng `sqlite3` trong Terminal để chạy S0–S5 không? | TC-05, TC-09, TC-20, TC-37, TC-47 | Được, **chỉ** ở môi trường test (mở rộng OQ-55) |
| OQ-73 | Đường dẫn hội thoại trên thanh địa chỉ có giữ dạng `#/hoi-thoai/<id>` như bản thiết kế không? | TC-16, TC-33, AT-06 | Có. Nếu khác, lấy id bằng `thu('GET', '/api/conversations')` (mục 3.1.5). |

### 5.2 Câu hỏi kế thừa có ảnh hưởng tới test

| Mã | Nội dung tóm tắt | Test chịu ảnh hưởng | Giả định đang áp dụng |
|---|---|---|---|
| OQ-01 | "2 thành viên" đã tính người tạo chưa | TC-24 | Chưa tính |
| OQ-02 | Trưởng nhóm có được rời nhóm không | TC-28, TC-50 | Không có nút rời |
| OQ-07 | Định nghĩa "đã đọc" | TC-31 | Hội thoại đang mở **và** thẻ trình duyệt đang được chọn |
| OQ-12 | Quyền xem sau khi rời hoặc bị xóa | TC-34 | Không xem được, kể cả tin cũ |
| OQ-15 | Tin hệ thống có tính chưa đọc không | TC-29, TC-46 | Không |
| OQ-16 | Đăng ký xong có tự đăng nhập không | TC-01, AT-01 | Không; người dùng tự đăng nhập |
| OQ-17 | Phím Enter | TC-17, AT-02 | Enter gửi, Shift+Enter xuống dòng |
| OQ-36, OQ-37 (HLD) | Môi trường demo; HTTPS của Codespaces | TC-35, OQ-53 | Codespaces |
| OQ-45 (LLD) | Người ngoài nhận 404, không phải 403 | TC-33, TC-34, TC-49, AT-06 | 404 |
| OQ-53 | Đo "< 2 giây" ở mạng nội bộ hay qua Internet | TC-36, TC-37 | Đo ở môi trường nghiệm thu thực tế, ghi rõ loại mạng |
| OQ-54 | Có Safari thật không | TC-39 | Không có thì ghi BLOCKED |
| OQ-55 | Được can thiệp CSDL môi trường test | TC-05, TC-09, TC-20, TC-37, TC-47 | Được, chỉ ở môi trường test |
| OQ-56 | Hiệu năng đạt khi **mọi** lần đo dưới ngưỡng | TC-36, TC-37 | Mọi lần đo |
| OQ-57 | Cách xếp ưu tiên P1/P2/P3 | Mục 2.3 | Đồng ý |
| OQ-68 | Người mới vào nhóm không bị tính tin cũ là chưa đọc | TC-46 | Áp dụng theo SRS TB-01 R7 |
| OQ-81 đến OQ-91 (SRS) | Câu hỏi của AD | T-AD-xx | Đã chốt 15/11/2026 |

### 5.3 Lựa chọn của tài liệu này [TK]

| Mã | Giả định | Vị trí |
|---|---|---|
| Q-01 | 5 tài khoản test A–E, mật khẩu chung `Matkhau123`; `dung.pham` tạo trong TC-01 thay vì seed, để kiểm luôn luồng đăng ký (khớp `13-deployment.md` mục 3.6) | Mục 3.1.2 |
| Q-02 | AT-01 → AT-06 dùng 2 tài khoản mới N1, N2 gắn ngày giờ; chạy liền mạch trên 3 cửa sổ; người ngoài cuộc ở AT-06 là `em.vo` | Mục 3.4 |
| Q-03 | Chuỗi dữ liệu test D-xx, lấy bằng lệnh `copy(…)` trong Console | Mục 3.1.3 |
| Q-04 | Câu lệnh S0–S5 tự tra id theo tên đăng nhập; chạy bằng DB Browser for SQLite hoặc `sqlite3` | Mục 3.1.4 |
| Q-05 | Đoạn lệnh H1 (gọi thẳng máy chủ), H2–H3 (bấm giờ) | Mục 3.1.5 |
| Q-06 | Cách đo M1-a, M1-b, M2-a, M2-b | Mục 3.5 |
| Q-07 | Thứ tự chạy khuyến nghị và thời gian ước lượng | Mục 3.1.7 |
| Q-08 | TC-42 (bàn phím) và TC-43 (phạm vi) là test tự đề xuất | Mục 3.3 |
| Q-10 | (AD) Mức ưu tiên AD-1, AD-2; chạy test bằng tay với `ANON_MESSAGE_TTL_SECONDS=60`; tên nút AD lấy từ `10-ui-ux.md` mục 3.16 (chưa có trong `ui-design.html`) | Mục 3.9 |
| Q-09 | Tên nút, nhãn và đường dẫn lấy từ `ui-design.html`; nếu sản phẩm thật đặt tên khác thì ghi lỗi Minor và sửa tài liệu này | Mọi bảng test |

> Tài liệu này **không** chứa kết quả test, số đo hay ảnh chụp sản phẩm nào.

## 6. Lịch sử thay đổi

| Phiên bản | Ngày | Nội dung thay đổi | Người thực hiện |
|---|---|---|---|
| 0.0 | 2026-11-13 | Tạo khung tài liệu trống | Nhóm 1 |
| 0.1 | 2026-11-14 | Soạn bản nháp đầu: 45 test case TC-01 đến TC-45, 6 test nghiệm thu AT-01 đến AT-06 chép nguyên văn đề bài, dữ liệu test, câu lệnh chuẩn bị dữ liệu (đã chạy thử câu lệnh), cách đo hiệu năng, test tự động đề xuất (chưa viết, chưa chạy), ma trận truy vết | Nhóm 1 – vai trò QA |
| 0.2 | 2026-11-14 | Thêm TC-46 (P2) cho AC-TB01-4 của SRS v0.2 và AC-FRS15-4 của FRS v0.2 (OQ-68). Cập nhật ma trận truy vết, bảng độ phủ (52 test thủ công). Chưa chạy test nào. | Nhóm 1 – vai trò QA |
| 0.3 | 2026-11-14 | Viết lại theo skill `sdlc-testing`, đối chiếu PDF mục 4–5, FRS v0.2, US v0.2, LLD v0.2 và `ui-design.html`: bảng test theo cột Mã TC / Mã yêu cầu / Tiêu đề / Tiền điều kiện / Các bước / Dữ liệu / Kết quả mong đợi / Ưu tiên; bỏ cột kết quả (chuyển sang `12-test-reports.md`). Bước bấm theo đúng tên nút của bản thiết kế. Thêm TC-47 ("99+"), TC-48 (tìm tên dấu tổ hợp), TC-49 (người ngoài thử ghi, sửa), TC-50 (trưởng nhóm tự xóa mình), TC-51 (thêm người đã là thành viên). Viết lại AT-01 → AT-06 thành một kịch bản liền mạch trên 3 cửa sổ, dùng tài khoản mới. Thêm câu lệnh S0, S4, S5, S1 tự tra id (đã chạy thử lại trên migration LLD); đoạn lệnh Console H1–H3; bước chuẩn bị P-01 → P-07; thứ tự chạy; cách đo M1-b (Console) và M2-a (DevTools Network). Thêm mục 3.6 đối chiếu nhóm test bắt buộc; ma trận truy vết tách cột hợp lệ / không hợp lệ. Sửa số test tự động thành 50 + 6 theo LLD v0.2. TC-01, TC-02, TC-05 dùng `dung.pham`. TC-09 nâng từ P2 lên P1 vì "token có thời hạn" thuộc PDF mục 4. Thêm OQ-69 → OQ-73. Giữ nguyên mọi mã TC cũ. Tổng 57 test thủ công. Chưa chạy test nào. | Nhóm 1 – vai trò QA |
| 0.4 | 2026-11-14 | Đổi nguồn [UI] sang `ui-design.html` bản 2.0 (bỏ xác thực hai bước, bố cục mới). Đã đối chiếu: tên nút, nhãn, câu thông báo, đường dẫn `#/hoi-thoai/<số>` mà các bước test dùng đều có trong bản 2.0. Không đổi bước test, không đổi số test. Chưa chạy test nào. | Nhóm 1 |
| 0.5 | 2026-11-14 | Chốt OQ-70: giữ cách đổi tên nhóm và thêm thành viên của bản thiết kế; FRS bản 0.3 sửa theo. Không đổi bước test, không đổi số test. | Nhóm 1 |
| 0.7 | 2026-11-15 | Rà soát lần 2 phần AD theo skill `sdlc-testing`, đối chiếu R-AD ↔ T-AD ↔ tệp test. Gắn mã T-AD-21, T-AD-38, T-AD-39 vào test đã có. Thêm `anon-identity-sweep.test.ts` (helper R-AD-14 trên đủ 19 API, `anon:send`, 9 sự kiện, 5 mẫu tin hệ thống) và `anon-purge-wiring.test.ts`. Thêm mục 3.9.10: trạng thái từng T-AD tại commit `3acddd5`, chạy trên SQLite và trên PostgreSQL + Redis. Ghi "chưa có E2E tự động". Cập nhật dòng trạng thái đầu tệp và mục 4. Không đổi bước test hay kết quả mong đợi. | Nhóm 1 – vai trò QA |
| 0.6 | 2026-11-15 | Thêm test cho phần mở rộng **AD – Nhóm chat ẩn danh** (Could) theo [QĐ-AD]: mục 3.9 (mức ưu tiên AD-1, AD-2; 54 test T-AD-01 đến T-AD-54 gắn R-AD-xx, chia theo AD-01 đến AD-06 và phân quyền, cách ly MVP, CSDL; kịch bản đầu-cuối T-AD-E2E-01; kịch bản tự kiểm tra bằng tay AT-AD cho người không biết IT; ma trận R-AD → test); phạm vi mục 2.2; bảng tổng mục 4; Q-10. Test AD chưa viết, chưa chạy. Không đổi TC-01 đến TC-51, AT-01 đến AT-06. | Nhóm 1 – vai trò QA |
