# 05 - User Stories

| Mục | Nội dung |
|---|---|
| Dự án | Ứng dụng chat nội bộ (MVP) – Nhóm 1 |
| Tệp | `docs/05-user-stories.md` |
| Phiên bản | 0.3 |
| Ngày | 2026-11-15 |
| Người soạn | Nhóm 1 – vai trò BA/QA (họ tên thành viên: chưa cung cấp) |
| Người duyệt | Chưa xác định (BRD OQ-04) |
| Trạng thái | Draft – chờ xác nhận các câu hỏi ở mục 5.1 |

> **Ký hiệu nguồn dùng trong tài liệu**
> - **[PDF]**: nội dung do đề bài của giảng viên quy định. Đây là nguồn duy nhất cho yêu cầu nghiệp vụ.
> - **[SRS] / [FRS] / [UC]**: kế thừa từ `02-srs.md`, `03-frs.md` bản 0.2 và `04-use-cases.md` bản 0.3, gồm cả các giả định đã ghi trong các tài liệu đó.
> - **[QĐ-AD]**: quyết định ngày 15/11/2026 đưa phần mở rộng AD – Nhóm chat ẩn danh vào phạm vi (BRD v0.4; SRS v0.3 mục 3.9; FRS v0.4 mục 3.8).
> - **[TK]**: lựa chọn thiết kế hoặc giả định mới của tài liệu này. Đề bài không quy định nội dung này và nó chưa được xác nhận. Danh sách đầy đủ ở mục 5.3.

## 1. Mục đích

Tài liệu chia các yêu cầu thành **những phần việc nhỏ (user story)**. Mỗi phần việc:

- mang lại một giá trị cụ thể cho người dùng;
- đủ nhỏ để lập trình xong trong thời gian ngắn;
- có tiêu chí chấp nhận rõ ràng để kiểm thử.

Mỗi story viết theo khuôn: **"Là [vai trò], tôi muốn [hành động], để [giá trị]"**, kèm tiêu chí chấp nhận dạng **Cho trước / Khi / Thì** (Given / When / Then). Tiêu chí gồm cả trường hợp thành công (happy path) và trường hợp sai hoặc bị từ chối (negative path).

## 2. Nguồn tham chiếu và phạm vi

### 2.1 Nguồn tham chiếu

| Mã | Tài liệu | Tình trạng khi soạn |
|---|---|---|
| REF-01 | PDF "Đề bài thực hành: Xây dựng ứng dụng chat nội bộ (MVP)", giảng viên cung cấp, 5 trang | Đã đọc toàn văn |
| REF-02 | `docs/01-brd.md` bản 0.2, nhánh `main`, commit `2124f35` | Draft. Đã được chọn là BRD chính thức (OQ-13). Bản 0.2 giữ nguyên mọi mã BO, BR, OQ. |
| REF-03 | `docs/02-srs.md`, `docs/03-frs.md` bản 0.2 (commit `e93697b`); `docs/04-use-cases.md` bản 0.3 | Draft, chưa được duyệt |
| REF-04 | `docs/09-detailed-design.md`, `docs/11-test-cases.md` bản 0.1 | Draft. Chỉ dùng để **đối chiếu** khi rà soát bản 0.2 (cách thử phiên hết hạn, dữ liệu trả về khi tìm kiếm). Không lấy yêu cầu mới từ các tài liệu này. |

### 2.2 Phạm vi

- **Trong phạm vi:**
  - Story cho đủ 15 mã MVP bắt buộc.
  - Story cho các yêu cầu phi chức năng tối thiểu: bảo mật, hiệu năng, dữ liệu, ngôn ngữ, trình duyệt [PDF mục 4].
  - Một story ưu tiên Should cho phần "khuyến khích" (tự kết nối lại).
- **Phần mở rộng đã đăng ký (Could):** AD – Nhóm chat ẩn danh [QĐ-AD], 11 story US-AD-01 đến US-AD-11 ở mục 3.11. Đây là ngoại lệ duy nhất được phát triển ngoài 15 mã MVP.
- **Không thuộc phạm vi phát triển:** các tính năng mở rộng [PDF mục 6]. Chúng chỉ được liệt kê trong backlog với ưu tiên Could và nhãn NOT MVP (mục 3.9).

### 2.3 Quy tắc xếp ưu tiên

| Ưu tiên | Áp dụng cho | Căn cứ |
|---|---|---|
| **Must** | Toàn bộ 15 mã MVP và các yêu cầu phi chức năng tối thiểu. **Không** story nào thuộc nhóm này bị hạ ưu tiên, kể cả TK-04 và TK-05 vốn không có trong 6 bước nghiệm thu. | PDF mục 3, 4, 5 |
| **Should** | Tự kết nối lại khi mất mạng, gửi lại tin lỗi | PDF mục 4 ghi rõ "khuyến khích" |
| **Could** | Gói mở rộng A, B, C (NOT MVP); AD – Nhóm chat ẩn danh (đã đăng ký) | PDF mục 6: "không bắt buộc", "chỉ nên làm sau khi phần bắt buộc đã chạy đúng"; AD: [QĐ-AD] |

## 3. Nội dung chính

### 3.1 Lát cắt phát triển (vertical slice) khuyến nghị

Mỗi lát cắt là một phần **chạy được trọn vẹn** từ giao diện tới máy chủ và cơ sở dữ liệu, có thể demo riêng. Thứ tự dưới đây là khuyến nghị của nhóm [TK]. Đề bài không chia giai đoạn và cũng không giao lịch cụ thể cho từng lát cắt.

| Lát cắt | Nội dung | Story | Kết thúc lát cắt thì demo được | Bước nghiệm thu |
|---|---|---|---|---|
| VS-1 | Đăng ký, đăng nhập và tài khoản | US-01 đến US-06 | Hai người đăng ký, đăng nhập, đăng xuất; đổi mật khẩu; sửa tên hiển thị | AT-01 |
| VS-2 | Chat 1-1 | US-07 đến US-10 | Tìm đồng nghiệp, mở hội thoại, nhắn tin tiếng Việt realtime | AT-02 |
| VS-3 | Lịch sử và tin chưa đọc | US-11 đến US-15 | Xem lại lịch sử theo trang; danh sách hội thoại; badge tăng rồi về 0 | AT-04, AT-05 |
| VS-4 | Nhóm và quản lý nhóm | US-16 đến US-22 | Tạo nhóm 3 người, nhắn tin nhóm, thêm/xóa/rời/đổi tên kèm tin hệ thống | AT-03 |
| VS-5 | Bảo mật và chất lượng | US-23 đến US-27 (Must), US-28 (Should) | Người ngoài bị từ chối; kết nối mã hóa; đo hiệu năng; chạy trên 4 trình duyệt | AT-06 và toàn bộ yêu cầu phi chức năng |
| VS-AD | (Could) Nhóm chat ẩn danh | US-AD-01 đến US-AD-11 | Tạo nhóm ẩn danh, mời – duyệt – đồng ý, biệt danh hoa quả, tin tự xóa, quyền trưởng nhóm, chuyển quyền, giải tán | Không thuộc 6 bước (mục 3.11) |

> **Lưu ý quan trọng:** đặt bảo mật ở VS-5 **không có nghĩa** là đến cuối mới làm. Việc kiểm tra quyền ở máy chủ là điều kiện "Hoàn thành" (mục 3.2) của **mọi** story có đọc hoặc ghi tin nhắn ngay từ VS-2. VS-5 là bước kiểm chứng tổng thể và bịt các lỗ hổng còn sót.

### 3.2 Definition of Ready và Definition of Done

**Definition of Ready (DoR)** – một story chỉ được đưa vào làm khi [TK]:

1. Đã có mã SRS, mã UC và tiêu chí chấp nhận gồm cả happy path và negative path.
2. Các câu hỏi mở ảnh hưởng tới story đã được trả lời, **hoặc** đã có giả định tường minh ghi trong mục 5.
3. Các story phụ thuộc đã Hoàn thành, hoặc có thể làm song song mà không chặn nhau.

**Definition of Done (DoD)** – một story chỉ được tính là Hoàn thành khi đạt **đủ** các điều kiện dưới đây [TK; riêng các dòng ghi [PDF] là do đề bài quy định]:

| Nhóm | Điều kiện |
|---|---|
| Mã nguồn | D-01. Mã nguồn nằm trên Git của nhóm [PDF mục 8], ở nhánh riêng của story, rồi được gộp vào `main` qua pull request [TK; OQ-27].<br>D-02. Không có mật khẩu, khóa bí mật hay chuỗi kết nối cơ sở dữ liệu nằm trong mã nguồn.<br>D-03. Không chứa tính năng ngoài phạm vi story, đặc biệt là tính năng mở rộng (mục 3.9). |
| Kiểm thử | D-04. Mọi tiêu chí chấp nhận của story đều được chạy thử và **đạt**. Kết quả thật (đạt/không đạt, ngày chạy, người chạy) được ghi vào `12-test-reports.md`. Không ghi kết quả khi chưa chạy.<br>D-05. Với story có đọc hoặc ghi dữ liệu hội thoại: đã thử bằng một tài khoản **ngoài cuộc** và bị từ chối ở máy chủ [PDF mục 4].<br>D-06. Đã thử với dữ liệu tiếng Việt có dấu [PDF mục 4].<br>D-07. Đã chạy được trên ít nhất một trình duyệt trong danh sách của đề bài. Việc chạy đủ 4 trình duyệt thuộc US-27. |
| Review | D-08. Ít nhất 1 thành viên khác trong nhóm đã đọc lại mã và chạy thử tiêu chí chấp nhận [TK; OQ-27].<br>D-09. Câu chữ thông báo đúng danh mục ở FRS mục 3.6; giao diện bằng tiếng Việt [PDF]. |
| Commit và tài liệu | D-10. Thông điệp commit có mã story, ví dụ `US-09: gửi/nhận tin 1-1 realtime` [TK].<br>D-11. README được cập nhật nếu cách cài đặt hoặc chạy có thay đổi [PDF mục 8].<br>D-12. Nếu khi làm phát hiện tài liệu sai hoặc thiếu, ghi lại và cập nhật tài liệu tương ứng. Không âm thầm làm khác tài liệu. |

### 3.3 VS-1 – Đăng ký, đăng nhập và tài khoản

Điểm ước lượng của các story là **ước lượng tương đối** của nhóm theo thang 1, 2, 3, 5 [TK]. Đây không phải số giờ làm việc và không phải số liệu đo được.

#### US-01 – Đăng ký tài khoản (TK-01)

**Là** nhân viên chưa có tài khoản, **tôi muốn** tự đăng ký bằng tên đăng nhập, mật khẩu và tên hiển thị, **để** bắt đầu dùng ứng dụng mà không phải nhờ ai cấp tài khoản.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Must / 3 / VS-1 |
| Truy vết | SRS: TK-01 · UC: UC-01 · FRS: FRS-01 · AT-01 |
| Phụ thuộc | Không có (story nền tảng) |

Tiêu chí chấp nhận:

- **AC-01.1 (happy):** Cho trước chưa có tài khoản "an.nguyen". Khi đăng ký với "an.nguyen" / "matkhau123" / "An Nguyễn". Thì tài khoản được tạo, hiện "Đăng ký thành công. Vui lòng đăng nhập." và người dùng được chuyển sang trang đăng nhập.
- **AC-01.2 (negative – trùng tên):** Cho trước đã có "an.nguyen". Khi đăng ký với "AN.NGUYEN". Thì hiện "Tên đăng nhập đã tồn tại, vui lòng chọn tên khác." và số tài khoản không tăng.
- **AC-01.3 (negative – sai định dạng):** Khi tên đăng nhập là "an nguyen" hoặc "ab". Thì hiện thông báo lỗi E-TK01-02 và không tạo tài khoản.
- **AC-01.4 (negative – thiếu tên hiển thị):** Khi bỏ trống tên hiển thị. Thì hiện E-TK01-03.

#### US-02 – Mật khẩu đủ mạnh và được lưu an toàn (TK-02)

**Là** nhân viên, **tôi muốn** hệ thống bắt mật khẩu đủ mạnh và không bao giờ lưu mật khẩu gốc, **để** tài khoản của tôi không bị lộ kể cả khi dữ liệu bị rò rỉ.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Must / 2 / VS-1 |
| Truy vết | SRS: TK-02, NFR-02 · UC: UC-01, UC-04 · FRS: FRS-02 · AT-01 |
| Phụ thuộc | US-01 |

Tiêu chí chấp nhận:

- **AC-02.1 (happy):** Khi đăng ký với mật khẩu "abc12345". Thì được chấp nhận.
- **AC-02.2 (negative):** Khi dùng lần lượt "abcdefgh" (không có số), "12345678" (không có chữ), "abc1234" (7 ký tự). Thì cả ba đều bị từ chối với "Mật khẩu phải có ít nhất 8 ký tự, gồm cả chữ và số."
- **AC-02.3 (bảo mật):** Cho trước tài khoản vừa tạo với "abc12345". Khi QA kiểm tra trực tiếp dữ liệu đã lưu và nhật ký hệ thống. Thì không tìm thấy chuỗi "abc12345"; giá trị lưu có định dạng bcrypt hoặc argon2 [PDF].

#### US-03 – Đăng nhập (TK-03)

**Là** nhân viên đã có tài khoản, **tôi muốn** đăng nhập bằng tên đăng nhập và mật khẩu, **để** vào xem và trao đổi tin nhắn của mình.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Must / 3 / VS-1 |
| Truy vết | SRS: TK-03, NFR-03 · UC: UC-02 · FRS: FRS-03 · AT-01, AT-05 |
| Phụ thuộc | US-01, US-02 |

Tiêu chí chấp nhận:

- **AC-03.1 (happy – AT-01):** Cho trước hai tài khoản mới đăng ký là A và B. Khi A đăng nhập trên Chrome và B đăng nhập trên Firefox (hoặc hai tab ẩn danh). Thì cả hai đều vào được màn hình danh sách hội thoại.
- **AC-03.2 (negative):** Khi nhập sai mật khẩu. Thì hiện "Tên đăng nhập hoặc mật khẩu không đúng."; thông báo không cho biết sai tên hay sai mật khẩu; không có phiên nào được tạo.
- **AC-03.3 (negative):** Khi bỏ trống một ô. Thì hiện E-TK03-03.

#### US-04 – Đăng xuất và phiên tự hết hạn (TK-03)

**Là** nhân viên, **tôi muốn** đăng xuất thì phiên làm việc bị hủy hẳn, và phiên tự hết hạn sau một thời gian, **để** người khác dùng chung máy không vào được tài khoản của tôi.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Must / 2 / VS-1 |
| Truy vết | SRS: TK-03, NFR-03 · UC: UC-03 · FRS: FRS-03 · AT-05 |
| Phụ thuộc | US-03 |

Tiêu chí chấp nhận:

- **AC-04.1 (happy):** Cho trước A đã đăng nhập. Khi A đăng xuất. Thì A quay về trang đăng nhập.
- **AC-04.2 (negative – dùng lại phiên cũ):** Cho trước QA lưu lại phiên của A trước khi A đăng xuất. Khi QA dùng phiên đó để đọc tin sau khi A đã đăng xuất. Thì máy chủ từ chối trong 100% số lần thử [PDF: "đăng xuất hủy token"].
- **AC-04.3 (negative – hết hạn):** Cho trước A đang đăng nhập ở môi trường test, và QA ép phiên của A hết hạn bằng câu lệnh S3 trong `11-test-cases.md` (không cần chờ đủ 8 giờ; thời hạn phiên cấu hình theo **giờ**, không đặt được 2 phút). Khi A gửi một tin. Thì tin không được gửi, hiện "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại." và người dùng về trang đăng nhập.
- **AC-04.4 (happy – AT-05, phần tài khoản):** Khi A đăng xuất rồi đăng nhập lại. Thì đăng nhập thành công. Phần "lịch sử còn nguyên" được kiểm ở US-11.

#### US-05 – Đổi mật khẩu (TK-04)

**Là** nhân viên đã đăng nhập, **tôi muốn** đổi mật khẩu bằng cách nhập mật khẩu cũ và mật khẩu mới, **để** chủ động bảo vệ tài khoản khi nghi mật khẩu bị lộ.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | **Must** / 2 / VS-1 |
| Truy vết | SRS: TK-04, TK-02 · UC: UC-04 · FRS: FRS-04 · không có bước nghiệm thu riêng, nhưng vẫn bắt buộc [PDF mục 3] |
| Phụ thuộc | US-02, US-03 |

Tiêu chí chấp nhận:

- **AC-05.1 (happy):** Cho trước mật khẩu là "abc12345". Khi đổi sang "moi12345". Thì hiện "Đổi mật khẩu thành công."; lần đăng nhập sau dùng "moi12345" thì vào được, dùng "abc12345" thì bị từ chối.
- **AC-05.2 (negative):** Khi nhập mật khẩu cũ sai. Thì hiện "Mật khẩu cũ không đúng." và mật khẩu không đổi.
- **AC-05.3 (negative):** Khi mật khẩu mới là "abcdefgh". Thì hiện E-TK02-01.

#### US-06 – Xem và sửa hồ sơ (TK-05)

**Là** nhân viên, **tôi muốn** xem và sửa tên hiển thị, và có avatar bằng chữ cái đầu, **để** đồng nghiệp nhận ra tôi trong danh sách và trong nhóm.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | **Must** / 2 / VS-1 |
| Truy vết | SRS: TK-05 · UC: UC-05 · FRS: FRS-05 · không có bước nghiệm thu riêng, nhưng vẫn bắt buộc [PDF mục 3] |
| Phụ thuộc | US-03 |

Tiêu chí chấp nhận:

- **AC-06.1 (happy):** Khi A đổi tên hiển thị thành "Nguyễn Văn An". Thì hiện "Đã cập nhật tên hiển thị." và avatar hiển thị "N".
- **AC-06.2 (negative):** Khi tên hiển thị để trống hoặc dài 51 ký tự. Thì hiện E-TK01-03 và tên không đổi.
- **AC-06.3 (giới hạn phạm vi):** Khi mở hồ sơ. Thì tên đăng nhập không sửa được và không có chức năng tải ảnh lên [PDF: "chưa cần upload ảnh"].

### 3.4 VS-2 – Chat 1-1

#### US-07 – Tìm đồng nghiệp (TK-06)

**Là** nhân viên, **tôi muốn** tìm đồng nghiệp theo tên đăng nhập hoặc tên hiển thị mà không cần gõ đúng chữ hoa hay chữ thường, **để** nhanh chóng bắt đầu trò chuyện.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Must / 3 / VS-2 |
| Truy vết | SRS: TK-06, NFR-09 · UC: UC-06 · FRS: FRS-06 · AT-02 (gián tiếp) |
| Phụ thuộc | US-03 |

Tiêu chí chấp nhận:

- **AC-07.1 (happy):** Cho trước có người dùng "an.nguyen" tên "Nguyễn Văn An". Khi B tìm "NGUYỄN" hoặc "AN.NG". Thì người này có trong kết quả.
- **AC-07.2 (negative):** Khi A tự tìm "an.nguyen". Thì không thấy chính mình.
- **AC-07.3 (negative):** Khi gõ 1 ký tự. Thì không tìm và hiện "Nhập ít nhất 2 ký tự để tìm."
- **AC-07.4 (bảo mật):** Khi QA xem dữ liệu máy chủ trả về cho một lần tìm. Thì mỗi kết quả chỉ có mã người dùng, tên đăng nhập và tên hiển thị; không có mật khẩu băm hay thông tin phiên.

#### US-08 – Mở hội thoại 1-1 không trùng (CH-01)

**Là** nhân viên, **tôi muốn** chọn một đồng nghiệp là mở ngay cuộc trò chuyện riêng, và luôn quay lại đúng cuộc trò chuyện cũ, **để** mọi trao đổi với một người nằm ở một chỗ.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Must / 3 / VS-2 |
| Truy vết | SRS: CH-01 · UC: UC-07 · FRS: FRS-07 · AT-02 |
| Phụ thuộc | US-07 |

Tiêu chí chấp nhận:

- **AC-08.1 (happy):** Cho trước A và B chưa có hội thoại. Khi A chọn B. Thì một hội thoại 1-1 được mở.
- **AC-08.2 (negative – không tạo trùng):** Khi A chọn B lần thứ hai, và B cũng chọn A. Thì cả ba lần đều vào **cùng một** hội thoại; tổng số hội thoại 1-1 giữa A và B là 1.
- **AC-08.3 (negative – với chính mình):** Khi gọi thẳng máy chủ để tạo hội thoại A–A. Thì bị từ chối với E-CH01-01.

#### US-09 – Gửi và nhận tin 1-1 realtime bằng tiếng Việt (CH-02)

**Là** nhân viên, **tôi muốn** gửi tin tiếng Việt có dấu, có xuống dòng, và người nhận thấy ngay, **để** trao đổi công việc tự nhiên như nói chuyện trực tiếp.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Must / 5 / VS-2 |
| Truy vết | SRS: CH-02, NFR-05, NFR-08 · UC: UC-08 · FRS: FRS-08 · AT-02 |
| Phụ thuộc | US-08 |

Tiêu chí chấp nhận:

- **AC-09.1 (happy – AT-02):** Cho trước A và B đã đăng nhập trên hai trình duyệt và cùng mở hội thoại. Khi A gửi tin hai dòng "Chào bạn, họp lúc 9 giờ nhé!" / "Tiếng Việt: ắ ặ ỗ ữ ỹ Đ". Thì B thấy đúng từng ký tự và đúng chỗ xuống dòng, không cần tải lại trang.
- **AC-09.2 (đo thời gian – AT-02):** Khi đo theo SRS NFR-05 (tối thiểu 20 tin). Thì mỗi tin đến B trong dưới 2 giây [PDF]. Số đo thật được ghi vào `12-test-reports.md`.
- **AC-09.3 (happy – người nhận ngoại tuyến):** Cho trước B đã đăng xuất. Khi A gửi tin. Thì tin được lưu; B đăng nhập lại thì thấy tin [UC TK].
- **AC-09.4 (negative – an toàn hiển thị):** Khi A gửi `<b>xin chào</b>`. Thì B thấy nguyên văn chuỗi đó, chữ không bị in đậm.

#### US-10 – Giới hạn độ dài và chặn tin rỗng (CH-02)

**Là** nhân viên, **tôi muốn** biết ngay khi tin quá dài và không gửi nhầm tin trống, **để** không mất nội dung và không làm phiền người nhận.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Must / 2 / VS-2 |
| Truy vết | SRS: CH-02 · UC: UC-08 (E1, E2) · FRS: FRS-08 |
| Phụ thuộc | US-09 |

Tiêu chí chấp nhận:

- **AC-10.1 (happy – biên trên):** Khi gửi tin gồm đúng 5.000 chữ "ắ". Thì gửi được và người nhận thấy đủ 5.000 chữ. Mỗi chữ có dấu tính là 1 ký tự, vì độ dài đếm theo ký tự Unicode sau khi chuẩn hóa NFC [SRS CH-02 R3].
- **AC-10.2 (negative):** Khi soạn 5.001 ký tự. Thì nút gửi bị khóa và hiện "Tin nhắn vượt quá 5.000 ký tự."; nếu gọi thẳng máy chủ cũng bị từ chối [PDF].
- **AC-10.3 (negative):** Khi tin chỉ gồm khoảng trắng hoặc dấu xuống dòng. Thì không gửi được [SRS CH-02 R4].

### 3.5 VS-3 – Lịch sử và tin chưa đọc

#### US-11 – Xem lịch sử tin nhắn theo từng trang 50 tin (CH-03)

**Là** nhân viên, **tôi muốn** cuộn lên để xem lại tin cũ, mỗi lần tải thêm 50 tin, và lịch sử luôn còn sau khi đăng xuất, **để** tra cứu lại nội dung đã trao đổi.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Must / 5 / VS-3 |
| Truy vết | SRS: CH-03, NFR-06 · UC: UC-09 · FRS: FRS-09 · AT-05 |
| Phụ thuộc | US-09 |

Tiêu chí chấp nhận:

- **AC-11.1 (happy):** Cho trước hội thoại có 120 tin, đánh số 1–120. Khi mở hội thoại. Thì thấy tin 71–120. Khi cuộn lên lần 1. Thì thêm tin 21–70. Khi cuộn lên lần 2. Thì thêm tin 1–20 và dòng "Đã hiển thị toàn bộ tin nhắn."
- **AC-11.2 (negative – không trùng, không thiếu):** Cho trước có tin mới đến trong lúc đang cuộn. Khi đếm tổng số tin đã hiện. Thì đủ 120 tin cũ cộng tin mới, không trùng tin nào.
- **AC-11.3 (happy – AT-05):** Khi A đăng xuất rồi đăng nhập lại. Thì lịch sử còn đủ 120 tin, đúng nội dung và đúng thứ tự.
- **AC-11.4 (đo thời gian):** Khi đo thời gian mở hội thoại có ít nhất 50 tin (SRS NFR-06). Thì mỗi lần đo dưới 1,5 giây [PDF]. Số đo thật được ghi vào báo cáo kiểm thử.

#### US-12 – Tin nhắn không mất khi khởi động lại hệ thống (CH-03, NFR-07)

**Là** người nghiệm thu, **tôi muốn** chắc chắn tin nhắn được lưu bền vững ở máy chủ, **để** sự cố hoặc bảo trì không làm mất dữ liệu trao đổi.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Must / 2 / VS-3 |
| Truy vết | SRS: CH-03, NFR-07 · UC: UC-09 · FRS: FRS-09 · AT-05 |
| Phụ thuộc | US-11 |

Tiêu chí chấp nhận:

- **AC-12.1 (happy):** Cho trước một hội thoại có N tin (N ghi lại trước khi thử). Khi khởi động lại dịch vụ phía máy chủ rồi mở lại hội thoại. Thì vẫn đủ N tin, nội dung không đổi [PDF: "không chỉ trong bộ nhớ"].
- **AC-12.2 (negative):** Khi gửi một tin ngay trước lúc khởi động lại, và người gửi đã nhận được xác nhận gửi thành công. Thì sau khi khởi động lại, tin đó vẫn còn.

#### US-13 – Danh sách hội thoại theo tin mới nhất (CH-06)

**Là** nhân viên, **tôi muốn** thấy các cuộc trò chuyện xếp theo tin mới nhất, kèm trích đoạn tin cuối và thời gian, **để** biết ngay cuộc nào cần chú ý trước.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Must / 3 / VS-3 |
| Truy vết | SRS: CH-06 · UC: UC-10 · FRS: FRS-10 · AT-04 |
| Phụ thuộc | US-09 |

Tiêu chí chấp nhận:

- **AC-13.1 (happy):** Cho trước C nhắn cho A lúc 09:00, sau đó B nhắn cho A lúc 09:01. Khi A xem danh sách. Thì hội thoại với B nằm trên hội thoại với C, và trích đoạn cùng thời gian khớp với tin cuối.
- **AC-13.2 (happy – realtime):** Cho trước A đang xem danh sách. Khi C gửi thêm tin. Thì hội thoại với C nhảy lên đầu, không cần tải lại trang.
- **AC-13.3 (negative):** Cho trước A chưa có hội thoại nào. Khi A mở danh sách. Thì hiện "Chưa có cuộc trò chuyện nào. Hãy tìm đồng nghiệp để bắt đầu."

#### US-14 – Badge số tin chưa đọc (TB-01)

**Là** nhân viên, **tôi muốn** thấy số tin chưa đọc trên từng cuộc trò chuyện và tổng số trên tab trình duyệt, **để** không bỏ sót tin nào.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Must / 3 / VS-3 |
| Truy vết | SRS: TB-01, CH-06 · UC: UC-10 · FRS: FRS-15 · AT-04 |
| Phụ thuộc | US-13 |

Tiêu chí chấp nhận:

- **AC-14.1 (happy – AT-04):** Cho trước B đang mở hội thoại với C. Khi A gửi 3 tin cho B. Thì hội thoại với A hiện badge 3, tổng tăng 3 và tiêu đề tab hiện "(3) Chat nội bộ", không cần tải lại trang [PDF; FRS TK về tiêu đề tab].
- **AC-14.2 (negative – không đếm tin của mình):** Khi B gửi tin cho A. Thì badge của B không tăng.
- **AC-14.3 (happy – giữ qua đăng nhập lại):** Cho trước B còn 2 tin chưa đọc. Khi B đăng xuất rồi đăng nhập lại. Thì badge vẫn là 2.
- **AC-14.4 (biên – trên 99):** Cho trước B đang ở hội thoại khác. Khi A gửi 100 tin cho B. Thì badge của hội thoại với A hiện "99+" [SRS TB-01 R5].

#### US-15 – Đọc xong thì badge về 0 (TB-01)

**Là** nhân viên, **tôi muốn** badge tự về 0 khi tôi đã xem cuộc trò chuyện, **để** con số luôn phản ánh đúng việc còn tồn đọng.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Must / 3 / VS-3 |
| Truy vết | SRS: TB-01, CH-06 · UC: UC-11 · FRS: FRS-15 · AT-04 |
| Phụ thuộc | US-14 |

Tiêu chí chấp nhận:

- **AC-15.1 (happy – AT-04):** Cho trước hội thoại với A có badge 3. Khi B mở hội thoại đó. Thì badge biến mất, tổng giảm 3 và tiêu đề tab trở về "Chat nội bộ".
- **AC-15.2 (happy – đang xem):** Cho trước B đang xem hội thoại với A và tab đang được chọn. Khi A gửi thêm tin. Thì badge không tăng.
- **AC-15.3 (negative – tab khác):** Cho trước B mở hội thoại với A nhưng đang ở tab trình duyệt khác. Khi A gửi 1 tin. Thì badge tăng 1; khi B quay lại tab thì badge về 0 [FRS TK; OQ-07].
- **AC-15.4 (negative – không đánh dấu thay người khác):** Khi QA gọi thẳng máy chủ để báo "đã đọc" cho một hội thoại mà tài khoản không thuộc về. Thì bị từ chối, không có gì thay đổi.

### 3.6 VS-4 – Nhóm và quản lý nhóm

#### US-16 – Tạo nhóm (NH-01)

**Là** nhân viên, **tôi muốn** tạo một nhóm có tên và chọn từ 2 đồng nghiệp trở lên, **để** trao đổi chung một chủ đề với nhiều người cùng lúc.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Must / 3 / VS-4 |
| Truy vết | SRS: NH-01 · UC: UC-12 · FRS: FRS-11 · AT-03 |
| Phụ thuộc | US-07, US-13 |

Tiêu chí chấp nhận:

- **AC-16.1 (happy – AT-03):** Khi A tạo nhóm "Phòng Kế hoạch" với B và C. Thì nhóm có 3 thành viên, A là trưởng nhóm, và nhóm hiện trong danh sách của cả A, B, C [PDF].
- **AC-16.2 (negative):** Khi A chỉ chọn B. Thì hiện "Vui lòng chọn ít nhất 2 thành viên." và không có nhóm nào được tạo [PDF + SRS TK; OQ-01].
- **AC-16.3 (negative):** Khi bỏ trống tên nhóm. Thì hiện E-NH01-01.

#### US-17 – Nhắn tin nhóm, thấy rõ ai gửi (NH-02)

**Là** thành viên nhóm, **tôi muốn** nhắn tin trong nhóm và thấy tên cùng avatar của người gửi cạnh mỗi tin, **để** biết ai đang nói gì.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Must / 3 / VS-4 |
| Truy vết | SRS: NH-02, NFR-05 · UC: UC-13 · FRS: FRS-12 · AT-03 |
| Phụ thuộc | US-16, US-09 |

Tiêu chí chấp nhận:

- **AC-17.1 (happy – AT-03):** Cho trước nhóm A, B, C đều đang trực tuyến. Khi A gửi một tin. Thì B và C đều thấy tin kèm tên và avatar của A, mỗi người nhận trong dưới 2 giây (đo thật).
- **AC-17.2 (negative):** Cho trước D không thuộc nhóm. Khi D thử mở nhóm bằng đường dẫn trực tiếp. Thì hiện "Không tìm thấy hội thoại hoặc bạn không có quyền truy cập." và D không nhận được tin nào.

#### US-18 – Trưởng nhóm thêm thành viên (NH-03)

**Là** trưởng nhóm, **tôi muốn** thêm đồng nghiệp vào nhóm, **để** người mới tham gia và đọc được nội dung đã trao đổi.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Must / 3 / VS-4 |
| Truy vết | SRS: NH-03 · UC: UC-14 · FRS: FRS-13 · AT-03 |
| Phụ thuộc | US-16, US-21 (để có tin hệ thống) |

Tiêu chí chấp nhận:

- **AC-18.1 (happy – AT-03):** Cho trước nhóm A (trưởng nhóm), B, C. Khi A thêm D. Thì D thấy nhóm và đọc được lịch sử, và cả nhóm thấy "A đã thêm D vào nhóm" [SRS TK; OQ-12].
- **AC-18.2 (negative – không phải trưởng nhóm):** Khi B gọi thẳng máy chủ để thêm E. Thì bị từ chối với "Bạn không có quyền thực hiện thao tác này." Trên giao diện, B không thấy nút thêm.
- **AC-18.3 (negative):** Khi A thêm người đã là thành viên. Thì hiện "Người này đã là thành viên của nhóm."
- **AC-18.4 (biên – tin cũ không tính chưa đọc):** Cho trước nhóm đã có 10 tin. Khi A thêm D. Thì D đọc được 10 tin đó, nhưng badge của nhóm ở máy D là 0; tin hệ thống "A đã thêm D vào nhóm" cũng không làm badge tăng [SRS TB-01 R7; OQ-68; FRS AC-FRS15-4].

#### US-19 – Trưởng nhóm xóa thành viên (NH-03)

**Là** trưởng nhóm, **tôi muốn** xóa một thành viên khỏi nhóm, **để** người không còn liên quan không đọc được nội dung nhóm nữa.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Must / 3 / VS-4 |
| Truy vết | SRS: NH-03, NFR-04 · UC: UC-14 · FRS: FRS-13 · AT-03 |
| Phụ thuộc | US-18 |

Tiêu chí chấp nhận:

- **AC-19.1 (happy – AT-03):** Khi A xóa D và xác nhận. Thì cả nhóm thấy "A đã xóa D khỏi nhóm", và nhóm biến khỏi danh sách của D.
- **AC-19.2 (negative – mất quyền ngay):** Cho trước D vừa bị xóa. Khi D mở nhóm bằng đường dẫn cũ, hoặc gọi thẳng máy chủ để tải lịch sử. Thì bị từ chối, kể cả với tin cũ [SRS TK; OQ-12]; D không nhận tin mới nào của nhóm.
- **AC-19.3 (negative):** Khi B (không phải trưởng nhóm) gọi thẳng máy chủ để xóa C. Thì bị từ chối với E-NH03-01.
- **AC-19.4 (negative – trưởng nhóm tự xóa mình):** Khi A gọi thẳng máy chủ để xóa chính A khỏi nhóm. Thì bị từ chối với E-NH03-01 và danh sách thành viên không đổi [SRS NH-03 R3; UC-14 E3].

#### US-20 – Đổi tên nhóm và thành viên tự rời nhóm (NH-03)

**Là** trưởng nhóm, **tôi muốn** đổi tên nhóm; **và là** thành viên, **tôi muốn** tự rời nhóm, **để** nhóm luôn đúng tên và đúng người.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Must / 3 / VS-4 |
| Truy vết | SRS: NH-03 · UC: UC-14, UC-15 · FRS: FRS-13 |
| Phụ thuộc | US-16, US-21 |

Ghi chú: story này gộp hai thao tác nhỏ cùng mã NH-03 để giữ kích thước hợp lý. Nếu cần chia việc cho 2 người, có thể tách thành US-20a (đổi tên) và US-20b (rời nhóm) mà không đổi tiêu chí chấp nhận.

Tiêu chí chấp nhận:

- **AC-20.1 (happy – đổi tên):** Khi A đổi tên nhóm thành "Nhóm Dự án". Thì mọi thành viên thấy tên mới ngay và thấy "A đã đổi tên nhóm thành “Nhóm Dự án”".
- **AC-20.2 (happy – rời nhóm):** Khi B rời nhóm và xác nhận. Thì nhóm biến khỏi danh sách của B; các thành viên còn lại thấy "B đã rời nhóm".
- **AC-20.3 (negative – trưởng nhóm rời):** Khi A (trưởng nhóm) gọi thẳng máy chủ để rời nhóm. Thì bị từ chối với "Trưởng nhóm không thể rời nhóm." Trên giao diện, A không thấy nút rời nhóm [SRS TK; OQ-02].
- **AC-20.4 (negative – tên sai):** Khi đổi tên nhóm thành chuỗi rỗng. Thì hiện E-NH01-01.

#### US-21 – Tin hệ thống trong nhóm (NH-04)

**Là** thành viên nhóm, **tôi muốn** thấy một dòng thông báo mỗi khi có người được thêm, bị xóa, tự rời hoặc khi nhóm đổi tên, **để** luôn biết ai đang ở trong nhóm.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Must / 3 / VS-4 |
| Truy vết | SRS: NH-04 · UC: UC-16 · FRS: FRS-14 · AT-03 |
| Phụ thuộc | US-16. US-18, US-19 và US-20 dùng chức năng của story này. |

Tiêu chí chấp nhận:

- **AC-21.1 (happy – AT-03):** Cho trước nhóm A (trưởng nhóm), B, C. Khi lần lượt: A thêm D, A xóa D, B rời nhóm, A đổi tên nhóm. Thì xuất hiện đúng 4 tin hệ thống, đúng thứ tự và đúng tên.
- **AC-21.2 (happy – lưu bền):** Khi A đăng xuất rồi đăng nhập lại. Thì 4 tin hệ thống vẫn còn trong lịch sử.
- **AC-21.3 (negative – không giả mạo):** Khi một người dùng gọi thẳng máy chủ để gửi tin mang dạng tin hệ thống. Thì bị từ chối.
- **AC-21.4 (negative – không tính chưa đọc):** Cho trước C đang ở hội thoại khác. Khi phát sinh tin hệ thống trong nhóm. Thì badge của nhóm ở máy C không tăng [SRS TK; OQ-15].

#### US-22 – Kịch bản nhóm trọn vẹn cho nghiệm thu (NH-01 đến NH-04)

**Là** người nghiệm thu, **tôi muốn** chạy trọn bước AT-03 trong một lần, **để** xác nhận các story nhóm phối hợp đúng với nhau.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Must / 1 / VS-4 |
| Truy vết | SRS: NH-01, NH-02, NH-03, NH-04 · UC: chuỗi ở UC mục 3.5 · AT-03 |
| Phụ thuộc | US-16 đến US-21 |

Tiêu chí chấp nhận:

- **AC-22.1 (happy):** Khi A tạo nhóm với B và C, A gửi một tin, A thêm D, rồi A xóa D. Thì B và C thấy tin của A, thấy "A đã thêm D vào nhóm" và "A đã xóa D khỏi nhóm" đúng thứ tự; D không còn thấy nhóm.
- **AC-22.2 (negative):** Khi chạy lại kịch bản trên một trình duyệt khác trong danh sách 4 trình duyệt. Thì kết quả giống hệt.

### 3.7 VS-5 – Bảo mật và chất lượng

#### US-23 – Người ngoài không đọc được hội thoại (NFR-04)

**Là** nhân viên, **tôi muốn** chắc chắn người không thuộc cuộc trò chuyện không thể đọc tin của tôi bằng bất kỳ cách nào, **để** yên tâm trao đổi thông tin nội bộ.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Must / 5 / VS-5 |
| Truy vết | SRS: NFR-04, GR-02, GR-03 · UC: UC-17 · FRS: FRS-16 · **AT-06** |
| Phụ thuộc | US-09, US-11, US-15, US-19. Kiểm tra quyền phải có sẵn trong từng story này theo DoD D-05. |

Tiêu chí chấp nhận:

- **AC-23.1 (negative – AT-06):** Cho trước A và B có hội thoại 1-1; E là tài khoản thứ ba. Khi E mở đường dẫn trực tiếp, và gọi thẳng máy chủ bằng mã hội thoại để đọc tin, tải lịch sử, gửi tin, báo đã đọc. Thì 100% các lần thử đều bị từ chối với cùng một thông báo E-CH02-03 [PDF]. Đồng thời, trong suốt lúc A và B nhắn tin, kết nối realtime của E không nhận được sự kiện nào của hội thoại A–B, nên E không nhận được ký tự nào của nội dung hội thoại [UC-17 bước 5].
- **AC-23.2 (negative – không lộ sự tồn tại):** Khi E thử một mã hội thoại có thật và một mã không tồn tại. Thì hai phản hồi giống nhau [SRS GR-03].
- **AC-23.3 (happy – người trong cuộc không bị ảnh hưởng):** Khi A và B dùng bình thường trong lúc E đang thử. Thì A và B vẫn nhắn tin được, tin đến trong dưới 2 giây.

#### US-24 – Kết nối mã hóa HTTPS/WSS (NFR-01)

**Là** nhân viên, **tôi muốn** mọi dữ liệu giữa trình duyệt và máy chủ đều được mã hóa, **để** người trên cùng mạng không đọc trộm được tin nhắn và mật khẩu.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Must / 3 / VS-5 |
| Truy vết | SRS: NFR-01 · UC: UC-02, UC-08 · FRS: FRS-03, FRS-08 |
| Phụ thuộc | US-03, US-09; môi trường demo (xem `13-deployment.md`) |

Tiêu chí chấp nhận:

- **AC-24.1 (happy):** Khi mở ứng dụng ở môi trường demo/nghiệm thu. Thì trình duyệt báo kết nối an toàn, và kênh realtime dùng "wss://" [PDF]. Nếu chỉ chạy được trên `http://localhost` thì tiêu chí này ghi là **chưa kiểm được**, không ghi là đạt (`13-deployment.md` mục 3.8).
- **AC-24.2 (negative):** Khi QA xem danh sách kết nối bằng công cụ nhà phát triển của trình duyệt trong suốt kịch bản AT-01 đến AT-06. Thì không có kết nối nào dùng "http://" hoặc "ws://".

#### US-25 – Đo hiệu năng theo đề bài (NFR-05, NFR-06)

**Là** người nghiệm thu, **tôi muốn** có số đo thật về thời gian tin đến và thời gian mở hội thoại, **để** xác nhận sản phẩm đạt ngưỡng của đề bài.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Must / 2 / VS-5 |
| Truy vết | SRS: NFR-05, NFR-06 · UC: UC-08, UC-09, UC-13 · FRS: FRS-08, FRS-09, FRS-12 · AT-02 |
| Phụ thuộc | US-09, US-11, US-17 |

Tiêu chí chấp nhận:

- **AC-25.1 (happy):** Khi đo tối thiểu 20 tin (cả 1-1 và nhóm) ở môi trường nghiệm thu. Thì mỗi tin đến người nhận trong dưới 2 giây [PDF]; bảng số đo được ghi vào `12-test-reports.md`.
- **AC-25.2 (happy):** Khi đo tối thiểu 10 lần mở hội thoại có ít nhất 50 tin. Thì mỗi lần dưới 1,5 giây [PDF].
- **AC-25.3 (negative):** Nếu có bất kỳ lần đo nào vượt ngưỡng. Thì story **không** được tính là Hoàn thành; ghi lại số đo thật và tạo việc khắc phục. Không làm tròn hay bỏ bớt số đo.

#### US-26 – Tiếng Việt chuẩn Unicode (NFR-08, NFR-09, NFR-12)

**Là** nhân viên, **tôi muốn** giao diện tiếng Việt, chữ có dấu luôn hiển thị đúng và tìm kiếm không bị ảnh hưởng bởi chữ hoa hay chữ thường, **để** dùng thoải mái như các ứng dụng quen thuộc.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Must / 2 / VS-5 |
| Truy vết | SRS: NFR-08, NFR-09, NFR-12 · UC: UC-06, UC-08 · FRS: UI-01, UI-03 |
| Phụ thuộc | US-07, US-09 |

Tiêu chí chấp nhận:

- **AC-26.1 (happy):** Khi gửi và tìm với bộ dữ liệu có đủ 5 dấu thanh, các chữ ă, â, đ, ê, ô, ơ, ư và chữ hoa có dấu. Thì mọi ký tự hiển thị đúng ở người nhận và sau khi tải lại trang.
- **AC-26.2 (negative):** Cho trước một tên được gõ theo hai kiểu mã hóa dấu khác nhau (dấu dựng sẵn và dấu tổ hợp). Khi tìm kiếm. Thì cả hai kiểu đều ra cùng một kết quả [SRS GR-04, chuẩn hóa NFC].
- **AC-26.3 (happy):** Khi rà mọi màn hình. Thì không còn nhãn, nút hay thông báo nào bằng tiếng Anh [PDF].

#### US-27 – Chạy trên 4 trình duyệt và co giãn theo màn hình (NFR-10, NFR-11)

**Là** nhân viên, **tôi muốn** dùng ứng dụng trên trình duyệt quen thuộc, kể cả trên điện thoại, **để** không phải cài thêm gì.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Must / 3 / VS-5 |
| Truy vết | SRS: NFR-10, NFR-11 · FRS: mục 3.1 (bố cục) · AT-01 đến AT-06 |
| Phụ thuộc | Toàn bộ story Must khác |

Tiêu chí chấp nhận:

- **AC-27.1 (happy):** Khi chạy AT-01 đến AT-06 trên Chrome, Edge, Firefox và Safari bản ổn định mới nhất. Thì cả 6 bước đều đạt trên cả 4 trình duyệt [PDF]. Kết quả từng trình duyệt được ghi riêng.
- **AC-27.2 (happy):** Khi mở ở độ rộng 360 px, 768 px và 1366 px. Thì không có nội dung bị che, không phải cuộn ngang, và vẫn gửi tin được [SRS TK].
- **AC-27.3 (negative):** Nếu một trình duyệt không đạt bước nào. Thì story chưa Hoàn thành; ghi lỗi vào báo cáo.

#### US-28 – Tự kết nối lại và gửi lại tin (NFR-13) – **Should**

**Là** nhân viên, **tôi muốn** ứng dụng tự kết nối lại khi mạng chập chờn và cho tôi gửi lại tin bị lỗi, **để** không mất tin và không phải tải lại trang.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | **Should** (đề bài ghi "khuyến khích") / 3 / VS-5 |
| Truy vết | SRS: NFR-13 · UC: UC-18 · FRS: FRS-17 |
| Phụ thuộc | US-09, US-14 |

Tiêu chí chấp nhận:

- **AC-28.1 (happy):** Khi tắt mạng của B 10 giây rồi bật lại. Thì hiện "Mất kết nối. Đang thử kết nối lại…" rồi tự biến mất, và B thấy các tin A gửi trong lúc đó mà không cần tải lại trang.
- **AC-28.2 (negative – không gửi trùng):** Cho trước A đang mất mạng. Khi A gửi một tin, bật mạng lại rồi bấm "Gửi lại". Thì B nhận đúng 1 tin.

### 3.8 Phủ 6 bước nghiệm thu

| Bước | Nội dung [PDF mục 5] | Tiêu chí chấp nhận phủ bước này |
|---|---|---|
| AT-01 | Hai người đăng ký trên hai trình duyệt và đăng nhập được | AC-01.1, AC-02.1, AC-03.1 |
| AT-02 | Chat 1-1, tin đến dưới 2 giây, tiếng Việt có dấu | AC-07.1, AC-08.1, AC-09.1, AC-09.2, AC-25.1 |
| AT-03 | Nhóm 3 người, nhắn tin nhóm, thêm và xóa thành viên kèm tin hệ thống | AC-16.1, AC-17.1, AC-18.1, AC-19.1, AC-21.1, AC-22.1 |
| AT-04 | Số chưa đọc đúng; đọc xong về 0 | AC-13.1, AC-14.1, AC-15.1 |
| AT-05 | Đăng xuất, đăng nhập lại, lịch sử còn nguyên | AC-04.4, AC-11.3 |
| AT-06 | Tài khoản thứ ba không đọc được hội thoại 1-1 | AC-23.1, AC-23.2 |

Ngoài 6 bước, nghiệm thu còn phải kiểm chứng thêm (BRD mục 7): dữ liệu còn sau khi khởi động lại máy chủ (AC-12.1, AC-12.2); mở hội thoại dưới 1,5 giây (AC-11.4, AC-25.2); TK-04 và TK-05 (AC-05.1 đến AC-06.3); kết nối mã hóa (AC-24.1, AC-24.2).

### 3.9 Backlog mở rộng – Could, NOT MVP

Chỉ được làm sau khi **mọi** story Must đã Hoàn thành [PDF mục 6]. Hiện nhóm chưa đăng ký làm (BRD OQ-03), nên các mục dưới đây chưa có tiêu chí chấp nhận và chưa có ước lượng.

| Mã | Gói | Mã đề bài | Ưu tiên | Trạng thái |
|---|---|---|---|---|
| US-C1 | A – Hoàn thiện trải nghiệm chat | CH-04, CH-05, NH-05, TB-03 | Could | NOT MVP – chưa đăng ký |
| US-C2 | A – Quản trị | QT-01, QT-02 | Could | NOT MVP – chưa đăng ký |
| US-C3 | B – Nội dung phong phú | TN-01 đến TN-07 | Could | NOT MVP – chưa đăng ký |
| US-C4 | C – Vòng đời tài khoản | TK-07 đến TK-11 | Could | NOT MVP – chưa đăng ký |
| US-C5 | C – Kiểm soát tin nhắn | TN-10 đến TN-14 | Could | NOT MVP – chưa đăng ký (riêng TN-12 trong nhóm ẩn danh: US-AD-07) |

### 3.10 Bảng backlog tổng hợp

Trạng thái ban đầu của mọi story là "Chưa bắt đầu". Tài liệu này không giả định story nào đã làm xong. Cột "Buổi dự kiến" để "Chưa xếp" vì nhóm chưa phân công và chưa có lịch (OQ-26); không tự gán buổi cho story.

| Mã | Tên | Lát cắt | Ưu tiên | Điểm | Buổi dự kiến | Phụ thuộc | Trạng thái |
|---|---|---|---|---|---|---|---|
| US-01 | Đăng ký tài khoản | VS-1 | Must | 3 | Chưa xếp (OQ-26) | – | Chưa bắt đầu |
| US-02 | Mật khẩu mạnh, lưu an toàn | VS-1 | Must | 2 | Chưa xếp (OQ-26) | US-01 | Chưa bắt đầu |
| US-03 | Đăng nhập | VS-1 | Must | 3 | Chưa xếp (OQ-26) | US-01, US-02 | Chưa bắt đầu |
| US-04 | Đăng xuất, phiên hết hạn | VS-1 | Must | 2 | Chưa xếp (OQ-26) | US-03 | Chưa bắt đầu |
| US-05 | Đổi mật khẩu | VS-1 | Must | 2 | Chưa xếp (OQ-26) | US-02, US-03 | Chưa bắt đầu |
| US-06 | Hồ sơ cá nhân | VS-1 | Must | 2 | Chưa xếp (OQ-26) | US-03 | Chưa bắt đầu |
| US-07 | Tìm đồng nghiệp | VS-2 | Must | 3 | Chưa xếp (OQ-26) | US-03 | Chưa bắt đầu |
| US-08 | Mở hội thoại 1-1 không trùng | VS-2 | Must | 3 | Chưa xếp (OQ-26) | US-07 | Chưa bắt đầu |
| US-09 | Gửi/nhận tin 1-1 realtime | VS-2 | Must | 5 | Chưa xếp (OQ-26) | US-08 | Chưa bắt đầu |
| US-10 | Giới hạn 5.000 ký tự, chặn tin rỗng | VS-2 | Must | 2 | Chưa xếp (OQ-26) | US-09 | Chưa bắt đầu |
| US-11 | Lịch sử 50 tin mỗi lần | VS-3 | Must | 5 | Chưa xếp (OQ-26) | US-09 | Chưa bắt đầu |
| US-12 | Không mất tin khi khởi động lại | VS-3 | Must | 2 | Chưa xếp (OQ-26) | US-11 | Chưa bắt đầu |
| US-13 | Danh sách hội thoại | VS-3 | Must | 3 | Chưa xếp (OQ-26) | US-09 | Chưa bắt đầu |
| US-14 | Badge số chưa đọc | VS-3 | Must | 3 | Chưa xếp (OQ-26) | US-13 | Chưa bắt đầu |
| US-15 | Đọc xong badge về 0 | VS-3 | Must | 3 | Chưa xếp (OQ-26) | US-14 | Chưa bắt đầu |
| US-16 | Tạo nhóm | VS-4 | Must | 3 | Chưa xếp (OQ-26) | US-07, US-13 | Chưa bắt đầu |
| US-17 | Nhắn tin nhóm | VS-4 | Must | 3 | Chưa xếp (OQ-26) | US-16, US-09 | Chưa bắt đầu |
| US-18 | Thêm thành viên | VS-4 | Must | 3 | Chưa xếp (OQ-26) | US-16, US-21 | Chưa bắt đầu |
| US-19 | Xóa thành viên | VS-4 | Must | 3 | Chưa xếp (OQ-26) | US-18 | Chưa bắt đầu |
| US-20 | Đổi tên nhóm, rời nhóm | VS-4 | Must | 3 | Chưa xếp (OQ-26) | US-16, US-21 | Chưa bắt đầu |
| US-21 | Tin hệ thống | VS-4 | Must | 3 | Chưa xếp (OQ-26) | US-16 | Chưa bắt đầu |
| US-22 | Kịch bản nhóm cho AT-03 | VS-4 | Must | 1 | Chưa xếp (OQ-26) | US-16 đến US-21 | Chưa bắt đầu |
| US-23 | Người ngoài không đọc được | VS-5 | Must | 5 | Chưa xếp (OQ-26) | US-09, US-11, US-15, US-19 | Chưa bắt đầu |
| US-24 | Kết nối mã hóa HTTPS/WSS | VS-5 | Must | 3 | Chưa xếp (OQ-26) | US-03, US-09 | Chưa bắt đầu |
| US-25 | Đo hiệu năng | VS-5 | Must | 2 | Chưa xếp (OQ-26) | US-09, US-11, US-17 | Chưa bắt đầu |
| US-26 | Tiếng Việt chuẩn Unicode | VS-5 | Must | 2 | Chưa xếp (OQ-26) | US-07, US-09 | Chưa bắt đầu |
| US-27 | 4 trình duyệt, responsive | VS-5 | Must | 3 | Chưa xếp (OQ-26) | Mọi story Must | Chưa bắt đầu |
| US-28 | Tự kết nối lại, gửi lại | VS-5 | Should | 3 | Chưa xếp (OQ-26) | US-09, US-14 | Chưa bắt đầu |
| US-C1 đến US-C5 | Phần mở rộng | – | Could | – | – | Mọi story Must | NOT MVP |
| US-AD-01 | Tạo nhóm ẩn danh, xem danh sách | VS-AD | Could | 3 | GĐ3, GĐ5 | US-03 | Chưa bắt đầu |
| US-AD-02 | Mời hoặc đề xuất thành viên | VS-AD | Could | 5 | GĐ3, GĐ5 | US-AD-01, US-07 | Chưa bắt đầu |
| US-AD-03 | Duyệt và trả lời lời mời | VS-AD | Could | 5 | GĐ3, GĐ5 | US-AD-02 | Chưa bắt đầu |
| US-AD-04 | Biệt danh hoa quả không trùng, không dùng lại | VS-AD | Could | 3 | GĐ2, GĐ3, GĐ5 | US-AD-03 | Chưa bắt đầu |
| US-AD-05 | Gửi và nhận tin ẩn danh realtime | VS-AD | Could | 5 | GĐ4, GĐ5 | US-AD-03 | Chưa bắt đầu |
| US-AD-06 | Tin tự xóa sau 15 phút | VS-AD | Could | 5 | GĐ4, GĐ5 | US-AD-05 | Chưa bắt đầu |
| US-AD-07 | Trưởng nhóm xóa tin, xóa toàn bộ | VS-AD | Could | 3 | GĐ4, GĐ5 | US-AD-05 | Chưa bắt đầu |
| US-AD-08 | Trưởng nhóm xóa thành viên | VS-AD | Could | 3 | GĐ3, GĐ5 | US-AD-04 | Chưa bắt đầu |
| US-AD-09 | Rời nhóm, chuyển quyền | VS-AD | Could | 5 | GĐ3, GĐ5 | US-AD-04 | Chưa bắt đầu |
| US-AD-10 | Giải tán nhóm | VS-AD | Could | 2 | GĐ3, GĐ5 | US-AD-09 | Chưa bắt đầu |
| US-AD-11 | Danh tính không lộ, người ngoài không vào được | VS-AD | Could | 3 | GĐ3, GĐ4, GĐ5 | US-AD-05, US-AD-08 | Chưa bắt đầu |

Tổng điểm các story Must là 77; story Should là 3; story Could của AD là 42. Đây là ước lượng tương đối [TK], không quy đổi ra giờ làm việc.

### 3.11 VS-AD – Nhóm chat ẩn danh (Could, đã đăng ký) [QĐ-AD]

**Điều kiện bắt đầu và gộp:** làm trên nhánh riêng `feat/ad-nhom-an-danh`. Chỉ gộp vào nhánh chính khi AT-01 đến AT-06 đã PASS và mọi test cũ vẫn PASS (SRS OQ-81; BRD R-09). Mọi story AD phải giữ nguyên hành vi của US-01 đến US-28.

**Definition of Done bổ sung cho story AD** (ngoài D-01 đến D-12):

| Mã | Điều kiện |
|---|---|
| D-AD-01 | Có test tự động cho người ngoài, người chưa đồng ý, người đã bị xóa: nhận 404 giống hệt nhóm không tồn tại (GR-AD-01) |
| D-AD-02 | Có test tự động duyệt phản hồi API và sự kiện realtime của story: không chứa mã người dùng, tên đăng nhập, tên hiển thị của người khác (NFR-14) |
| D-AD-03 | Không ghi nội dung tin, tên nhóm, biệt danh kèm mã người dùng vào nhật ký (NFR-16) |
| D-AD-04 | Thời gian dùng đồng hồ của máy chủ có thể thay khi test; không dùng hẹn giờ thật trong test |

Story AD được chia theo 4 giai đoạn lập trình (Giai đoạn 1 là viết tài liệu):

| Giai đoạn | Nội dung | Story |
|---|---|---|
| GĐ2 | Nền dữ liệu và phần dùng chung | Phần dữ liệu của US-AD-01 đến US-AD-11 |
| GĐ3 | Máy chủ: nhóm, lời mời, biệt danh, xóa thành viên, rời nhóm, chuyển quyền, giải tán | US-AD-01 đến US-AD-04, US-AD-08 đến US-AD-11 (phần máy chủ) |
| GĐ4 | Máy chủ: tin nhắn, tự xóa, xóa tin | US-AD-05, US-AD-06, US-AD-07 (phần máy chủ) |
| GĐ5 | Giao diện và kiểm thử đầu-cuối | Phần giao diện của mọi US-AD |

#### US-AD-01 – Tạo nhóm ẩn danh và xem danh sách (AD-01, AD-03)

Là nhân viên, tôi muốn tạo một nhóm ẩn danh và biết ngay biệt danh của mình, để rủ đồng nghiệp trò chuyện giải trí.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Could / 3 / VS-AD |
| Truy vết | SRS: AD-01, AD-03 · UC: UC-AD-01 · FRS: FRS-AD-01 · R-AD-01, 02, 11, 12a, 27 |
| Phụ thuộc | US-03 |

Tiêu chí chấp nhận:

- **AC-AD01.1 (happy – R-AD-01, R-AD-12a):** Cho trước A đã đăng nhập. Khi A tạo nhóm "Hội trà chiều". Thì A thấy "Bạn đã tham gia nhóm «Hội trà chiều» với biệt danh {biệt danh}. Mọi người trong nhóm chỉ thấy bạn là {biệt danh}.", rồi vào màn hình nhóm có dòng "Bạn là {biệt danh}" và khung tin trống.
- **AC-AD01.2 (negative – R-AD-01):** Khi A tạo nhóm với tên "   " hoặc tên 101 ký tự. Thì hiện "Vui lòng nhập tên nhóm (tối đa 100 ký tự)." và không có nhóm nào được tạo.
- **AC-AD01.3 (R-AD-02):** Cho trước B chưa được mời. Khi B mở mục "Nhóm ẩn danh". Thì B thấy "Chưa có nhóm ẩn danh nào.".
- **AC-AD01.4 (C-06 BRD):** Khi A tạo nhóm ẩn danh. Thì danh sách hội thoại (CH-06) và số chưa đọc (TB-01) của A không đổi.

#### US-AD-02 – Mời hoặc đề xuất thành viên (AD-02)

Là thành viên nhóm ẩn danh, tôi muốn mời đồng nghiệp vào nhóm (nếu tôi không phải trưởng nhóm thì là đề xuất), để nhóm vui hơn mà trưởng nhóm vẫn kiểm soát được ai vào.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Could / 5 / VS-AD |
| Truy vết | SRS: AD-02 · UC: UC-AD-02 · FRS: FRS-AD-02 · R-AD-03, 04, 06, 06a, 09, 10, 10a |
| Phụ thuộc | US-AD-01, US-07 |

Tiêu chí chấp nhận:

- **AC-AD02.1 (happy – R-AD-03):** Cho trước A là trưởng nhóm G. Khi A tìm "binh" và bấm vào "Bình Trần". Thì A thấy "Đã gửi lời mời." và Bình thấy số trên mục "Lời mời" tăng lên 1 mà không cần tải lại trang.
- **AC-AD02.2 (happy – R-AD-04):** Cho trước B là thành viên thường của G. Khi B bấm vào "Cường Lê". Thì B thấy "Đã gửi đề xuất tới trưởng nhóm."; Cường chưa thấy lời mời; A thấy Cường trong "Yêu cầu chờ duyệt".
- **AC-AD02.3 (negative – R-AD-06):** Cho trước Bình đã là thành viên. Khi A mời Bình. Thì hiện "Người này đã là thành viên của nhóm.". Cho trước Cường đang có lời mời chờ. Khi A mời Cường. Thì hiện "Người này đang có lời mời chờ xử lý.".
- **AC-AD02.4 (bảo mật – R-AD-06a):** Cho trước Bình đã là thành viên. Khi B (thành viên thường) đề xuất Bình. Thì B thấy đúng câu "Đã gửi đề xuất tới trưởng nhóm." như một đề xuất thành công, và không có yêu cầu mới nào.
- **AC-AD02.5 (negative – R-AD-09):** Cho trước G có 49 thành viên và 1 lời mời đang chờ người được mời đồng ý. Khi A mời thêm một người. Thì hiện "Nhóm đã đủ 50 thành viên (tính cả lời mời đang chờ).".
- **AC-AD02.6 (R-AD-10a):** Cho trước lời mời của Cường đã quá 7 ngày. Khi A mời lại Cường. Thì thành công.

#### US-AD-03 – Duyệt và trả lời lời mời (AD-02, AD-03)

Là trưởng nhóm, tôi muốn duyệt, từ chối hoặc hủy lời mời; là người được mời, tôi muốn tự quyết định có vào nhóm hay không, để không ai bị kéo vào nhóm ngoài ý muốn.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Could / 5 / VS-AD |
| Truy vết | SRS: AD-02, AD-03 · UC: UC-AD-02, UC-AD-03 · FRS: FRS-AD-02 · R-AD-04, 05, 05a, 07, 08, 08a, 09, 10, 12a, 27 |
| Phụ thuộc | US-AD-02 |

Tiêu chí chấp nhận:

- **AC-AD03.1 (happy – R-AD-08, R-AD-08a):** Khi A mở "Yêu cầu chờ duyệt". Thì A thấy "Cường Lê – Chờ bạn duyệt"; không thấy ai đề xuất. Khi A bấm "Duyệt". Thì dòng đổi thành "Chờ người được mời đồng ý" và Cường thấy lời mời.
- **AC-AD03.2 (R-AD-07):** Khi Cường mở "Lời mời". Thì chỉ thấy "Hội trà chiều" và "Bạn được mời vào nhóm ẩn danh"; không thấy tên hay biệt danh người mời.
- **AC-AD03.3 (happy – R-AD-05, R-AD-12a, R-AD-27):** Khi Cường bấm "Đồng ý". Thì Cường thấy thông báo biệt danh riêng rồi vào nhóm, thấy các tin còn hạn; A và B thấy "{biệt danh của Cường} đã tham gia nhóm".
- **AC-AD03.4 (R-AD-05):** Khi Cường bấm "Từ chối". Thì lời mời biến mất, G không xuất hiện trong danh sách của Cường.
- **AC-AD03.5 (negative – R-AD-05):** Cho trước Cường có lời mời nhưng chưa đồng ý. Khi Cường gọi thẳng máy chủ đọc tin của G. Thì bị từ chối với "Không tìm thấy hội thoại hoặc bạn không có quyền truy cập.".
- **AC-AD03.6 (R-AD-10):** Khi A bấm "Hủy lời mời" của Cường, rồi Cường bấm "Đồng ý" ở tab cũ. Thì Cường thấy "Không tìm thấy hội thoại hoặc bạn không có quyền truy cập." và lời mời biến mất.
- **AC-AD03.7 (negative – GR-AD-02):** Khi B (thành viên thường) gọi thẳng máy chủ để duyệt một yêu cầu. Thì bị từ chối với "Chỉ trưởng nhóm mới thực hiện được thao tác này.".

#### US-AD-04 – Biệt danh hoa quả không trùng, không dùng lại (AD-03)

Là thành viên, tôi muốn mỗi người có một biệt danh hoa quả riêng và không bị dùng lại, để không ai nhầm người cũ với người mới.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Could / 3 / VS-AD |
| Truy vết | SRS: AD-03 · UC: UC-AD-01, UC-AD-03 · FRS: FRS-AD-03 · R-AD-11, 11a, 12, 13, 14a |
| Phụ thuộc | US-AD-03 |

Tiêu chí chấp nhận:

- **AC-AD04.1 (R-AD-11):** Cho trước G có A, B, C. Thì 3 biệt danh khác nhau, đều thuộc danh sách quả, mỗi biệt danh có emoji hoặc ảnh chữ cái.
- **AC-AD04.2 (R-AD-12):** Cho trước B mang "🍌 Chuối". Khi B rời rồi vào lại G. Thì B mang biệt danh khác, và không ai trong G được cấp "🍌 Chuối" nữa.
- **AC-AD04.3 (R-AD-11a):** Cho trước (trong test tự động) danh sách quả rút gọn còn 2 mục và G đã dùng cả 2. Khi người thứ 3 vào. Thì người đó mang tên "<tên quả> 2".
- **AC-AD04.4 (R-AD-13, R-AD-14a):** Khi bất kỳ ai mở "Thông tin nhóm". Thì danh sách biệt danh xếp theo tên quả, dòng của mình có "(Bạn)", không có nhãn "Trưởng nhóm".

#### US-AD-05 – Gửi và nhận tin ẩn danh realtime (AD-04)

Là thành viên, tôi muốn nhắn tin tiếng Việt trong nhóm dưới biệt danh, để trò chuyện thoải mái.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Could / 5 / VS-AD |
| Truy vết | SRS: AD-04, NFR-05, NFR-08 · UC: UC-AD-04 · FRS: FRS-AD-04 · R-AD-05a, 16, 16a, 21, 22, 23 |
| Phụ thuộc | US-AD-03 |

Tiêu chí chấp nhận:

- **AC-AD05.1 (happy – R-AD-16, R-AD-22):** Khi B gửi "Trưa nay ăn bún chả không cả nhà?\nMình bao 🍜". Thì A và C thấy tin trong dưới 2 giây, đúng dấu và xuống dòng, kèm biệt danh của B; B thấy "Bạn".
- **AC-AD05.2 (negative – R-AD-16):** Khi B gửi tin 2.001 ký tự. Thì hiện "Tin nhắn vượt quá 2.000 ký tự.".
- **AC-AD05.3 (R-AD-21):** Khi B gửi lại một tin với cùng mã chống trùng. Thì chỉ có 1 tin. Khi B gửi tin thứ 11 trong vòng 1 phút. Thì hiện "Bạn gửi quá nhanh. Mỗi người chỉ gửi được tối đa 10 tin mỗi phút trong một nhóm.".
- **AC-AD05.4 (R-AD-23):** Cho trước A đang ở hội thoại 1-1. Khi B gửi tin ở G. Thì mục "Nhóm ẩn danh" và dòng G của A có chấm, không có số; badge TB-01 của A không đổi.
- **AC-AD05.5 (R-AD-16a):** Cho trước G có 60 tin còn hạn. Khi A mở G. Thì thấy 50 tin gần nhất; cuộn lên thì thấy thêm 10 tin.

#### US-AD-06 – Tin tự xóa sau 15 phút (AD-04)

Là thành viên, tôi muốn tin tự biến mất sau 15 phút, để không lo những câu đùa bị lưu lại lâu.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Could / 5 / VS-AD |
| Truy vết | SRS: AD-04, NFR-07 (ngoại lệ), NFR-15 · UC: UC-AD-04 · FRS: FRS-AD-04 · R-AD-17, 18, 19, 20 |
| Phụ thuộc | US-AD-05 |

Tiêu chí chấp nhận:

- **AC-AD06.1 (R-AD-17, R-AD-20):** Khi B gửi tin lúc 10:00. Thì tin hiện "còn 15 phút"; lúc 10:10 hiện "còn 5 phút"; lúc 10:14:30 hiện "còn dưới 1 phút".
- **AC-AD06.2 (R-AD-18, R-AD-20):** Khi tới 10:15. Thì tin biến mất ở mọi màn hình đang mở mà không cần tải lại; tải lại trang hoặc gọi thẳng máy chủ cũng không lấy lại được.
- **AC-AD06.3 (R-AD-19a):** Cho trước một tin đã hết hạn. Khi một thành viên mở G. Thì tin không còn trong cơ sở dữ liệu.
- **AC-AD06.4 (R-AD-19b):** Cho trước máy chủ chạy bằng lệnh chạy local và không ai thao tác với G. Khi tin hết hạn. Thì trong vòng 30 giây tin bị xóa khỏi cơ sở dữ liệu.
- **AC-AD06.5 (R-AD-17 – demo):** Cho trước máy chủ chạy local với thời hạn 60 giây. Thì tin hiện "còn 1 phút" và biến mất sau 60 giây; dòng cảnh báo ghi "Tin nhắn tự xóa sau 1 phút". Ở chế độ production, cấu hình này bị bỏ qua.

#### US-AD-07 – Trưởng nhóm xóa tin và xóa toàn bộ hội thoại (AD-05)

Là trưởng nhóm, tôi muốn xóa ngay những tin không phù hợp, để giữ nhóm vui vẻ, lịch sự.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Could / 3 / VS-AD |
| Truy vết | SRS: AD-05 (TN-12) · UC: UC-AD-05 · FRS: FRS-AD-05 · R-AD-24, 25 |
| Phụ thuộc | US-AD-05 |

Tiêu chí chấp nhận:

- **AC-AD07.1 (happy – R-AD-24):** Khi A bấm "Xóa" trên tin của B và xác nhận "Xóa tin này? Mọi thành viên sẽ không còn thấy tin.". Thì tin biến mất ở A, B, C trong dưới 2 giây.
- **AC-AD07.2 (happy – R-AD-25):** Khi A chọn "Xóa toàn bộ hội thoại" và xác nhận. Thì mọi thành viên chỉ còn thấy "Trưởng nhóm đã xóa lịch sử trò chuyện".
- **AC-AD07.3 (negative – GR-AD-02):** Khi B gọi thẳng máy chủ để xóa tin của C. Thì bị từ chối với "Chỉ trưởng nhóm mới thực hiện được thao tác này." và tin còn nguyên; B không thấy nút "Xóa".

#### US-AD-08 – Trưởng nhóm xóa thành viên (AD-05)

Là trưởng nhóm, tôi muốn đưa một biệt danh ra khỏi nhóm, để xử lý người gây phiền mà không cần biết họ là ai.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Could / 3 / VS-AD |
| Truy vết | SRS: AD-05 · UC: UC-AD-06 · FRS: FRS-AD-05 · R-AD-26, 26a, 27 |
| Phụ thuộc | US-AD-04 |

Tiêu chí chấp nhận:

- **AC-AD08.1 (happy – R-AD-26, R-AD-27):** Khi A xóa "🍌 Chuối" (là C) và xác nhận. Thì A, B thấy "🍌 Chuối đã bị xóa khỏi nhóm"; C thấy "Bạn không còn là thành viên của nhóm này." và G biến khỏi danh sách của C.
- **AC-AD08.2 (negative – R-AD-26):** Cho trước C vừa bị xóa. Khi C gọi thẳng máy chủ đọc tin hoặc gửi tin ở G. Thì bị từ chối như nhóm không tồn tại; C không nhận tin mới nào của G. Tin cũ của C vẫn hiện "🍌 Chuối" ở A, B tới khi hết hạn.
- **AC-AD08.3 (negative – R-AD-26a):** Khi A gọi thẳng máy chủ để xóa chính biệt danh của A. Thì bị từ chối với "Trưởng nhóm cần chuyển quyền hoặc giải tán nhóm trước khi rời nhóm.".

#### US-AD-09 – Rời nhóm và chuyển quyền trưởng nhóm (AD-06)

Là thành viên, tôi muốn rời nhóm khi không muốn tham gia nữa; là trưởng nhóm, tôi muốn giao nhóm cho người khác, để nhóm vẫn tiếp tục khi tôi rời đi.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Could / 5 / VS-AD |
| Truy vết | SRS: AD-06 · UC: UC-AD-07, UC-AD-08 · FRS: FRS-AD-06 · R-AD-28, 29a, 30, 31, 32, 33 |
| Phụ thuộc | US-AD-04 |

Tiêu chí chấp nhận:

- **AC-AD09.1 (happy – R-AD-28):** Khi B (thành viên thường) bấm "Rời nhóm" và xác nhận. Thì B về màn hình chính, G biến khỏi danh sách của B; A, C thấy "{biệt danh của B} đã rời nhóm".
- **AC-AD09.2 (happy – R-AD-29a, R-AD-32):** Cho trước G có A (trưởng nhóm), B, C và 1 yêu cầu chờ duyệt. Khi A bấm "Rời nhóm", chọn chuyển quyền cho biệt danh của B. Thì A ra khỏi G; B thấy "Bạn đã trở thành trưởng nhóm." và thấy yêu cầu chờ duyệt; C chỉ thấy "Trưởng nhóm đã được chuyển giao".
- **AC-AD09.3 (R-AD-31):** Khi A chọn "Chuyển quyền trưởng nhóm" cho B mà không rời. Thì A vẫn ở G với biệt danh cũ, không còn các nút của trưởng nhóm.
- **AC-AD09.4 (negative – R-AD-29a):** Cho trước C vừa rời. Khi A chuyển quyền cho biệt danh của C. Thì hiện "Biệt danh đã chọn không còn là thành viên của nhóm. Vui lòng chọn lại." và A vẫn là trưởng nhóm.
- **AC-AD09.5 (negative – R-AD-33):** Khi A gọi thẳng thao tác rời nhóm thông thường. Thì bị từ chối với "Trưởng nhóm cần chuyển quyền hoặc giải tán nhóm trước khi rời nhóm.". Khi B gọi thẳng chức năng chuyển quyền. Thì bị từ chối với "Chỉ trưởng nhóm mới thực hiện được thao tác này.".

#### US-AD-10 – Giải tán nhóm (AD-06)

Là trưởng nhóm, tôi muốn giải tán nhóm khi không còn dùng, để xóa hẳn mọi dữ liệu của nhóm.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Could / 2 / VS-AD |
| Truy vết | SRS: AD-06 · UC: UC-AD-07, UC-AD-09 · FRS: FRS-AD-06 · R-AD-29b, 30, 33 |
| Phụ thuộc | US-AD-09 |

Tiêu chí chấp nhận:

- **AC-AD10.1 (happy – R-AD-29b):** Khi A chọn "Giải tán nhóm" và xác nhận "Giải tán nhóm «Hội trà chiều»? … Không thể khôi phục.". Thì B, C thấy "Nhóm ẩn danh «Hội trà chiều» đã bị giải tán." và G biến khỏi danh sách; gọi thẳng máy chủ với mã nhóm cũ thì bị từ chối như nhóm không tồn tại.
- **AC-AD10.2 (R-AD-30):** Cho trước G chỉ còn A. Khi A bấm "Rời nhóm". Thì hộp thoại chỉ có "Giải tán nhóm".
- **AC-AD10.3 (negative – R-AD-33):** Khi B gọi thẳng máy chủ để giải tán G. Thì bị từ chối với "Chỉ trưởng nhóm mới thực hiện được thao tác này.".

#### US-AD-11 – Danh tính không bị lộ, người ngoài không vào được (AD-03, NFR-14, NFR-16)

Là thành viên nhóm ẩn danh, tôi muốn chắc chắn rằng không ai, kể cả trưởng nhóm, biết tin nào do tôi gửi, và người ngoài không đọc được nhóm, để yên tâm trò chuyện.

| Thuộc tính | Nội dung |
|---|---|
| Ưu tiên / Điểm / Lát cắt | Could / 3 / VS-AD |
| Truy vết | SRS: AD-03, NFR-14, NFR-16, GR-AD-01 · UC: mọi UC-AD · FRS: FRS-AD-03, mục 3.10 · R-AD-14, 15, 27 |
| Phụ thuộc | US-AD-05, US-AD-08 |

Tiêu chí chấp nhận:

- **AC-AD11.1 (bảo mật – R-AD-14):** Khi chạy trọn kịch bản tạo nhóm → mời → đồng ý → nhắn tin → xóa thành viên → chuyển quyền. Thì mọi phản hồi API và sự kiện realtime gửi tới B, C không chứa tên đăng nhập, tên hiển thị hay mã người dùng của người khác. Ngoại lệ duy nhất: danh sách "Yêu cầu chờ duyệt" của trưởng nhóm (R-AD-08).
- **AC-AD11.2 (bảo mật – R-AD-27):** Thì mọi tin hệ thống chỉ chứa biệt danh hoặc chữ "Trưởng nhóm".
- **AC-AD11.3 (bảo mật – GR-AD-01):** Cho trước E là người ngoài. Khi E gọi thẳng máy chủ với mã nhóm G, với mã nhóm không tồn tại, với mã lời mời, mã tin của G. Thì cả 4 trường hợp nhận cùng một phản hồi "không tìm thấy"; E không nhận sự kiện nào của G.
- **AC-AD11.4 (R-AD-15, NFR-16):** Khi chạy kịch bản ở AC-AD11.1. Thì nhật ký máy chủ không chứa nội dung tin, tên nhóm hay biệt danh.

## 4. Bảng truy vết yêu cầu

| Mã SRS | Tên | Use case | User story | Ưu tiên |
|---|---|---|---|---|
| TK-01 | Đăng ký tài khoản | UC-01 | US-01 | Must |
| TK-02 | Quy tắc mật khẩu | UC-01, UC-04 | US-02, US-05 | Must |
| TK-03 | Đăng nhập / đăng xuất | UC-02, UC-03 | US-03, US-04 | Must |
| TK-04 | Đổi mật khẩu | UC-04 | US-05 | Must |
| TK-05 | Hồ sơ cá nhân | UC-05 | US-06 | Must |
| TK-06 | Tìm người dùng | UC-06 | US-07 | Must |
| CH-01 | Tạo hội thoại 1-1 | UC-07 | US-08 | Must |
| CH-02 | Gửi / nhận tin văn bản | UC-08 | US-09, US-10 | Must |
| CH-03 | Lịch sử tin nhắn | UC-09 | US-11, US-12 | Must |
| CH-06 | Danh sách hội thoại | UC-10, UC-11 | US-13, US-14, US-15 | Must |
| NH-01 | Tạo nhóm | UC-12 | US-16, US-22 | Must |
| NH-02 | Nhắn tin nhóm | UC-13 | US-17, US-22 | Must |
| NH-03 | Quản lý thành viên | UC-14, UC-15 | US-18, US-19, US-20, US-22 | Must |
| NH-04 | Tin hệ thống trong nhóm | UC-16 | US-21, US-22 | Must |
| TB-01 | Badge số tin chưa đọc | UC-10, UC-11 | US-14, US-15 | Must |
| NFR-01 | HTTPS/WSS | UC-02, UC-08 | US-24 | Must |
| NFR-02, NFR-03 | Băm mật khẩu; phiên có hạn | UC-01, UC-03 | US-02, US-04 | Must |
| NFR-04 | Người ngoài không đọc được | UC-17 | US-23 (và DoD D-05 cho mọi story) | Must |
| NFR-05, NFR-06 | < 2 giây; < 1,5 giây | UC-08, UC-09 | US-09, US-11, US-25 | Must |
| NFR-07 | Dữ liệu còn sau khi khởi động lại | UC-09 | US-12 | Must |
| NFR-08, NFR-09, NFR-12 | Unicode, tìm kiếm không phân biệt hoa thường, giao diện tiếng Việt | UC-06, UC-08 | US-07, US-26 | Must |
| NFR-10, NFR-11 | 4 trình duyệt, responsive | – | US-27 | Must |
| NFR-13 | Tự kết nối lại, gửi lại | UC-18 | US-28 | Should |
| Mã ở PDF mục 6 | Phần mở rộng | – | US-C1 đến US-C5 | Could – NOT MVP |
| AD-01 | Tạo nhóm ẩn danh | UC-AD-01 | US-AD-01 | Could |
| AD-02 | Mời và phê duyệt | UC-AD-02, UC-AD-03 | US-AD-02, US-AD-03 | Could |
| AD-03 | Biệt danh hoa quả | UC-AD-01, UC-AD-03 | US-AD-01, US-AD-04, US-AD-11 | Could |
| AD-04 | Tin nhắn và tự xóa | UC-AD-04 | US-AD-05, US-AD-06 | Could |
| AD-05 | Quyền trưởng nhóm (gồm TN-12 trong nhóm ẩn danh) | UC-AD-05, UC-AD-06 | US-AD-07, US-AD-08 | Could |
| AD-06 | Rời nhóm, chuyển quyền, giải tán | UC-AD-07, UC-AD-08, UC-AD-09 | US-AD-09, US-AD-10 | Could |
| NFR-14, NFR-15, NFR-16 | Ẩn danh; tự xóa; nhật ký | UC-AD-04 và mọi UC-AD | US-AD-06, US-AD-11 | Could |

Kết quả: cả 15 mã MVP đều có ít nhất 1 use case và 1 user story ưu tiên Must. Không có mã MVP nào bị hạ ưu tiên. Cả 6 mã AD đều có ít nhất 1 use case và 1 user story (Could).

## 5. ASSUMPTIONS / OPEN QUESTIONS

### 5.1 Câu hỏi mới cần quyết định

| Mã | Câu hỏi | Ảnh hưởng | Giả định tạm đang áp dụng |
|---|---|---|---|
| OQ-26 | Nhóm có bao nhiêu người, ai phụ trách lát cắt nào? Lịch cụ thể trong hai ngày 13–14/11/2026 ra sao? | Thứ tự và khả năng làm song song các lát cắt | Chưa phân công; làm theo thứ tự VS-1 → VS-5; không gán ngày cho từng story |
| OQ-27 | Quy trình đưa mã nguồn lên Git: mỗi story một nhánh, qua pull request và có người review; hay commit thẳng vào `main`? | DoD D-01, D-08 | Mỗi story một nhánh, qua pull request, cần 1 người review rồi mới gộp vào `main`. Tài liệu `docs/` vẫn có thể đẩy thẳng lên `main` như hiện nay. |
| OQ-28 | DoD có bắt buộc kiểm thử **tự động** không, hay chạy thử thủ công là đủ? | DoD D-04, khối lượng việc | Chạy thử thủ công theo tiêu chí chấp nhận là đủ để Hoàn thành. Khuyến khích viết kiểm thử tự động cho phần kiểm tra quyền (US-23). |
| OQ-29 | Có làm US-28 (Should) trước buổi demo không? | Kế hoạch VS-5 | Làm sau khi mọi story Must đã Hoàn thành, trước mọi story Could |
| OQ-30 | Thang điểm ước lượng 1–2–3–5 và việc tách US-20 thành hai story có phù hợp với nhóm không? | Lập kế hoạch | Giữ thang 1–2–3–5; chỉ tách US-20 khi cần chia việc |

### 5.2 Câu hỏi kế thừa, vẫn đang mở

| Mã | Nội dung tóm tắt | Story chịu ảnh hưởng | Giả định đang áp dụng |
|---|---|---|---|
| OQ-01 | "2 thành viên" đã tính người tạo chưa? | US-16 | Chưa tính |
| OQ-02 | Trưởng nhóm có được rời nhóm không? | US-20 | Không |
| OQ-03 | Có làm phần mở rộng không? | US-C1 đến US-C5 | Không |
| OQ-04 | Ai nghiệm thu? Demo bằng hình thức nào? | US-24, US-25, US-27 | Giảng viên; chưa chốt |
| OQ-06 | Thời hạn phiên | US-04 | 8 giờ |
| OQ-07 | Thế nào là "đã đọc"? | US-15 | Hội thoại đang mở và tab đang được chọn |
| OQ-08, OQ-09 | Tìm kiếm có phân biệt dấu không? Quy tắc tên đăng nhập | US-01, US-07 | Có phân biệt dấu; 3–30 ký tự a–z, 0–9, ".", "_" |
| OQ-10 | HTTPS/WSS khi chạy trên máy cá nhân | US-24 | Bắt buộc ở môi trường demo và nghiệm thu |
| OQ-12 | Quyền xem sau khi rời hoặc bị xóa khỏi nhóm | US-18, US-19, US-23 | Mất quyền xem cả tin cũ; người mới vào xem được toàn bộ |
| OQ-14, OQ-15 | Chat với chính mình; tin hệ thống có tính chưa đọc không? | US-08, US-21 | Không cho; không tính |
| OQ-68 (SRS v0.2) | Người vừa được thêm vào nhóm có bị tính tin cũ là chưa đọc không? | US-14, US-18 | Không: mốc đã đọc của người mới bằng tin cuối của nhóm lúc vào nhóm |
| OQ-16 đến OQ-20 | Tự đăng nhập sau đăng ký; phím Enter; vị trí tổng số chưa đọc; giới hạn số thành viên; xác nhận giả định SRS | US-01, US-09, US-14, US-16 | Như FRS |
| OQ-21 đến OQ-25 | Đánh dấu đã đọc bằng tay; nhiều phiên; nhật ký từ chối; đăng xuất khi mất mạng; xác nhận giả định UC | US-03, US-04, US-15, US-23 | Như Use case |

### 5.3 Lựa chọn thiết kế / giả định mới [TK] của tài liệu này

| Mã | Giả định | Vị trí |
|---|---|---|
| S-01 | Chia 5 lát cắt VS-1 đến VS-5 theo thứ tự đã nêu | Mục 3.1 |
| S-02 | Nội dung DoR và DoD (D-01 đến D-12), trừ các dòng đã ghi [PDF] | Mục 3.2 |
| S-03 | Điểm ước lượng tương đối thang 1–2–3–5; tổng 77 điểm Must và 3 điểm Should. Không phải số giờ làm việc. | Mục 3.3 đến 3.10 |
| S-04 | Tách CH-02 thành 2 story (US-09, US-10); CH-03 thành 2 story (US-11, US-12); TB-01 thành 2 story (US-14, US-15) | Mục 3.4, 3.5 |
| S-05 | Gộp đổi tên nhóm và rời nhóm vào US-20 | Mục 3.6 |
| S-06 | Thêm story tích hợp US-22 cho riêng AT-03 | Mục 3.6 |
| S-07 | Story chất lượng (US-24 đến US-27) có ưu tiên Must, vì là yêu cầu tối thiểu ở PDF mục 4 | Mục 3.7 |
| S-08 | Quy ước thông điệp commit có mã story | DoD D-10 |
| S-09 | (AD) Chia AD thành 11 story, tổng 42 điểm; DoD bổ sung D-AD-01 đến D-AD-04; gán story vào giai đoạn GĐ2 đến GĐ5 | Mục 3.10, 3.11 |

> Tài liệu này **không** chứa kết quả kiểm thử hay số đo nào. Trạng thái của mọi story là "Chưa bắt đầu". Các ngưỡng thời gian phải được đo thật và ghi vào `12-test-reports.md`.

## 6. Lịch sử thay đổi

| Phiên bản | Ngày | Nội dung thay đổi | Người thực hiện |
|---|---|---|---|
| 0.0 | 2026-11-13 | Tạo khung tài liệu trống | Nhóm 1 |
| 0.1 | 2026-11-13 | Soạn bản nháp đầu với 28 user story (27 Must, 1 Should) và 5 mục Could thuộc phần mở rộng; chờ trả lời các câu hỏi ở mục 5.1 | Nhóm 1 – vai trò BA/QA |
| 0.2 | 2026-11-14 | Rà soát, đối chiếu với SRS, FRS, use case v0.3 và thiết kế chi tiết. Cập nhật tham chiếu BRD v0.2. Sửa AC-04.3 (cách thử phiên hết hạn bằng câu lệnh S3, vì thời hạn phiên cấu hình theo giờ), AC-07.4 (kết quả tìm có cả mã người dùng), AC-10.1 (5.000 chữ có dấu, đếm theo NFC), AC-23.1 (cách kiểm tra kênh realtime cho khớp thiết kế), AC-24.1 (localhost ghi "chưa kiểm được"). Thêm AC-14.4 ("99+"), AC-19.4 (trưởng nhóm tự xóa mình) và AC-18.4 (người mới vào nhóm không bị tính tin cũ là chưa đọc, theo SRS/FRS v0.2, OQ-68). Bảng phủ nghiệm thu: thêm AC-07.1 vào AT-02; tách AC-12.1 ra phần "ngoài 6 bước". Thêm cột "Buổi dự kiến" vào backlog. Không đổi số hiệu story, ưu tiên hay điểm (tổng vẫn 77 Must, 3 Should). | Nhóm 1 – vai trò BA/QA |
| 0.3 | 2026-11-15 | Thêm phần mở rộng **AD – Nhóm chat ẩn danh** (Could) theo [QĐ-AD]: phạm vi mục 2.2, quy tắc ưu tiên Could; lát cắt VS-AD; mục 3.11 (điều kiện gộp nhánh, DoD bổ sung D-AD-01 đến 04, bảng giai đoạn GĐ2 đến GĐ5, 11 story US-AD-01 đến US-AD-11 với tiêu chí Given/When/Then gắn R-AD-xx); backlog thêm 11 dòng (42 điểm); truy vết AD-01 đến AD-06 và NFR-14 đến 16; S-09. Không đổi US-01 đến US-28. | Nhóm 1 – vai trò BA/QA |
