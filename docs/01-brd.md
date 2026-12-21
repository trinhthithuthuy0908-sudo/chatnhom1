# 01 - Business Requirements Document (BRD)

| Mục | Nội dung |
|---|---|
| Dự án | Ứng dụng chat nội bộ (MVP) - Nhóm 1 |
| Tệp | `docs/01-brd.md` |
| Phiên bản | 0.4 |
| Ngày | 2026-11-15 |
| Người soạn | Nhóm 1 - vai trò BA (họ tên thành viên: chưa cung cấp) |
| Người duyệt | Chưa xác định - xem OQ-04 |
| Trạng thái | Draft - đã rà soát nội bộ; chờ xác nhận OQ-01 đến OQ-05 (mục 10.1); bản 0.4 thêm phần mở rộng AD – Nhóm chat ẩn danh [QĐ-AD] |

> **Ký hiệu nguồn**
> - **[PDF mục x]**: do đề bài "Xây dựng ứng dụng chat nội bộ (MVP)" quy định. Đây là nguồn duy nhất cho yêu cầu nghiệp vụ.
> - **[GĐ]**: giả định hoặc lựa chọn của nhóm, chưa được giảng viên xác nhận.
> - **[ĐX]**: chỉ tiêu nhóm tự đề xuất, không phải điều kiện ĐẠT của đề bài.
> - **[QĐ-AD]**: quyết định ngày 15/11/2026 của người phụ trách sản phẩm (Product Owner) của nhóm: đưa tính năng **AD – Nhóm chat ẩn danh** (mục đích giải trí) vào phạm vi, ưu tiên Could. Đề bài **không** có tính năng này; đây là nguồn duy nhất của AD.
>
> BRD trả lời câu hỏi "vì sao làm và cần đạt kết quả gì". Tài liệu không mô tả giải pháp kỹ thuật; chi tiết kỹ thuật nằm ở SRS, FRS và các tài liệu thiết kế.

## 1. Tóm tắt điều hành

Tổ chức cần một kênh nhắn tin nội bộ để nhân viên trao đổi với nhau ngay trên trình duyệt web, không cần ứng dụng di động [PDF mục 1]. Phiên bản đầu (MVP) chỉ gồm bốn nhóm tính năng: tài khoản, chat 1-1, chat nhóm và đếm tin chưa đọc, tương ứng 15 mã yêu cầu bắt buộc [PDF mục 3]. Sản phẩm ĐẠT khi chạy trọn 6 bước nghiệm thu và đáp ứng yêu cầu tối thiểu về bảo mật, tốc độ, lưu trữ dữ liệu và tiếng Việt [PDF mục 4, 5, 9]. Các tính năng nâng cao (trạng thái "đã xem", gửi file, sửa hoặc thu hồi tin, quản trị tài khoản...) chỉ là điểm cộng và chưa được đăng ký làm [PDF mục 6; OQ-03]. Mọi mục tiêu trong tài liệu đều đo được bằng con số và được kiểm chứng qua kịch bản nghiệm thu ở mục 7. Bản 0.4 bổ sung một phần mở rộng ngoài đề bài: **nhóm chat ẩn danh** để giải trí, ưu tiên Could, không ảnh hưởng điều kiện ĐẠT [QĐ-AD; mục 4.2.1].

## 2. Bối cảnh & vấn đề hiện tại

Đề bài chỉ nêu nhu cầu chung: tổ chức cần ứng dụng nhắn tin nội bộ cho nhân viên [PDF mục 1]. Đề bài **không** mô tả hiện trạng và **không** cung cấp số liệu tổ chức (số nhân viên, số phòng ban, kênh liên lạc đang dùng). Vì vậy, các vấn đề dưới đây được suy ra từ những gì đề bài yêu cầu giải quyết và đều là giả định (xem OQ-05).

| Mã | Vấn đề (giả định về hiện trạng) [GĐ] | Nhu cầu tương ứng trong đề bài |
|---|---|---|
| P-01 | Nhân viên chưa có kênh nhắn tin chung do tổ chức quản lý; mỗi người dùng một kênh riêng | Chat 1-1 và chat nhóm cập nhật tức thời [PDF mục 1, 2] |
| P-02 | Khó tập hợp đúng người cho một nhóm trao đổi; khi thêm hoặc bớt người, những người còn lại không được biết | NH-01 đến NH-04 |
| P-03 | Nội dung trao đổi phân tán, dễ thất lạc, khó xem lại | CH-03; yêu cầu dữ liệu [PDF mục 4] |
| P-04 | Phải tự mở từng kênh để biết còn tin nào chưa đọc | TB-01, CH-06 |
| P-05 | Nội dung nội bộ có nguy cơ bị người không liên quan xem | Yêu cầu bảo mật [PDF mục 4]; bước nghiệm thu 6 |

## 3. Mục tiêu kinh doanh

Mọi mục tiêu lấy từ đề bài. Cột "Ngưỡng đạt" là đích cần kiểm chứng; **chưa có kết quả chạy thử hay đo đạc nào**.

| Mã | Mục tiêu | Chỉ số đo (KPI) | Ngưỡng đạt | Nguồn |
|---|---|---|---|---|
| BO-01 | Nhân viên tự tạo tài khoản và tự đăng nhập | Số tài khoản mới đăng ký rồi đăng nhập thành công trên 2 trình duyệt (hoặc 2 tab ẩn danh) | 2/2 tài khoản | PDF mục 1; mục 5 bước 1 |
| BO-02 | Trao đổi 1-1 tức thời bằng tiếng Việt | (a) Thời gian từ lúc gửi đến lúc tin hiện ở người nhận; (b) số ký tự tiếng Việt có dấu hiển thị sai | (a) < 2 giây, mạng nội bộ; (b) 0 ký tự | PDF mục 4 (hiệu năng); mục 5 bước 2 |
| BO-03 | Trao đổi theo nhóm; mọi thay đổi thành viên đều được thông báo | (a) Số thành viên nhận được tin trong nhóm 3 người; (b) số sự kiện thêm/xóa thành viên có dòng tin hệ thống | (a) 3/3 thành viên; (b) 2/2 sự kiện | PDF mục 5 bước 3 |
| BO-04 | Không bỏ sót tin chưa đọc | Chênh lệch giữa số trên badge và số tin chưa đọc thực tế | 0 tin; badge về 0 sau khi đọc | PDF mục 5 bước 4 |
| BO-05 | Lịch sử trao đổi không bị mất | Số tin bị mất sau khi đăng xuất - đăng nhập lại, và sau khi khởi động lại dịch vụ | 0 tin | PDF mục 4 (dữ liệu); mục 5 bước 5 |
| BO-06 | Chỉ người trong cuộc đọc được nội dung | Số lần một tài khoản thứ ba (ngoài hội thoại 1-1) đọc được nội dung hội thoại đó | 0 lần | PDF mục 4 (bảo mật); mục 5 bước 6 |
| BO-07 | Mở một hội thoại nhanh | Thời gian mở hội thoại và hiển thị 50 tin gần nhất | < 1,5 giây | PDF mục 4 (hiệu năng) |
| BO-08 | (Could – phần mở rộng AD) Nhân viên có một không gian trò chuyện giải trí, ẩn danh, không lưu lâu | (a) Số lần tên tài khoản, tên đăng nhập hoặc tên hiển thị của người khác xuất hiện trong nhóm ẩn danh (ngoài màn hình duyệt lời mời của trưởng nhóm); (b) số tin đã quá 15 phút vẫn còn hiển thị | (a) 0 lần; (b) 0 tin | [QĐ-AD] |

## 4. Phạm vi

### 4.1 Trong phạm vi (MVP) - giữ nguyên mã đề bài [PDF mục 3]

| Nhóm | Mã | Yêu cầu | Nội dung nghiệp vụ |
|---|---|---|---|
| TK - Tài khoản | TK-01 | Đăng ký tài khoản | Đăng ký bằng tên đăng nhập, mật khẩu và tên hiển thị. Tên đăng nhập là duy nhất; trùng thì báo lỗi. |
| | TK-02 | Quy tắc mật khẩu | Tối thiểu 8 ký tự, có cả chữ và số. Mật khẩu không bao giờ được lưu ở dạng đọc được (cách lưu do đề bài quy định, đặc tả ở SRS). |
| | TK-03 | Đăng nhập / đăng xuất | Đăng nhập bằng tên đăng nhập và mật khẩu. Phiên đăng nhập có thời hạn; đăng xuất thì phiên bị hủy. |
| | TK-04 | Đổi mật khẩu | Người đã đăng nhập đổi mật khẩu bằng cách nhập mật khẩu cũ và mật khẩu mới. |
| | TK-05 | Hồ sơ cá nhân | Xem và sửa tên hiển thị. Ảnh đại diện là ảnh mặc định hoặc chữ cái đầu; chưa cần tải ảnh lên. |
| | TK-06 | Tìm người dùng | Tìm tài khoản khác theo tên đăng nhập hoặc tên hiển thị để bắt đầu chat. |
| CH - Chat 1-1 | CH-01 | Tạo hội thoại 1-1 | Chọn một người dùng để mở hội thoại. Đã có hội thoại cũ thì mở lại, không tạo trùng. |
| | CH-02 | Gửi / nhận tin văn bản | Tin đến tức thời; hỗ trợ tiếng Việt có dấu và xuống dòng; tối đa 5.000 ký tự/tin. |
| | CH-03 | Lịch sử tin nhắn | Toàn bộ lịch sử được lưu ở máy chủ; cuộn ngược để tải thêm, mỗi lần 50 tin. |
| | CH-06 | Danh sách hội thoại | Xếp theo tin mới nhất; mỗi hội thoại hiển thị trích đoạn tin cuối, thời gian và số tin chưa đọc. |
| NH - Nhóm chat | NH-01 | Tạo nhóm | Đặt tên nhóm và chọn từ 2 thành viên trở lên. Người tạo mặc định là trưởng nhóm. |
| | NH-02 | Nhắn tin nhóm | Tương tự chat 1-1; hiển thị tên và ảnh đại diện người gửi cạnh mỗi tin. |
| | NH-03 | Quản lý thành viên | Trưởng nhóm thêm, xóa thành viên và đổi tên nhóm. Thành viên tự rời nhóm. |
| | NH-04 | Tin hệ thống trong nhóm | Sự kiện thêm, xóa, rời nhóm, đổi tên nhóm hiển thị thành dòng tin hệ thống trong hội thoại. |
| TB - Thông báo | TB-01 | Badge số tin chưa đọc | Số tin chưa đọc trên từng hội thoại và tổng số trên tab hoặc biểu tượng ứng dụng. |

**Yêu cầu chung bắt buộc** [PDF mục 1, 2, 4]:

- **Nền tảng:** chạy trên trình duyệt web, giao diện co giãn theo màn hình, dùng tốt trên Chrome, Edge, Firefox và Safari bản mới.
- **Tức thời:** tin nhắn tự hiện ở người nhận, không cần tải lại trang.
- **Bảo mật:** kết nối được mã hóa; mật khẩu không lưu ở dạng đọc được; phiên đăng nhập có thời hạn; người ngoài hội thoại không đọc được tin.
- **Hiệu năng:** tin đến người nhận < 2 giây (mạng nội bộ); mở hội thoại (50 tin gần nhất) < 1,5 giây.
- **Dữ liệu:** tin nhắn được lưu bền vững, không mất khi khởi động lại dịch vụ.
- **Ngôn ngữ:** giao diện tiếng Việt; xử lý đúng chữ tiếng Việt có dấu; tìm kiếm không phân biệt chữ hoa, chữ thường.
- **Khả dụng (khuyến khích, không bắt buộc):** mất mạng thì tự kết nối lại; tin gửi lỗi thì cho phép gửi lại.

### 4.2 Phần mở rộng đăng ký làm

**Gói A, B, C của đề bài: không đăng ký gói nào** [GĐ, OQ-03]. **Riêng tính năng D – Nhóm chat ẩn danh (AD) được đưa vào phạm vi** theo [QĐ-AD], ưu tiên Could. Đề bài chỉ cho làm phần mở rộng sau khi phần bắt buộc đã chạy đúng [PDF mục 6], nên AD có điều kiện ở mục 4.2.1 và rủi ro R-09.

| Gói | Mã | Nội dung tóm tắt | Đăng ký |
|---|---|---|---|
| A - Hoàn thiện trải nghiệm chat | CH-04, CH-05, NH-05, TB-03, QT-01, QT-02 | Trạng thái tin (đang gửi → đã xem); trạng thái online; số người đã xem trong nhóm; thông báo trên trình duyệt; quản trị tài khoản; thống kê cơ bản | Không |
| B - Nội dung tin nhắn phong phú | TN-01 đến TN-07 | Emoji; thả cảm xúc; đính kèm file (tối đa 25 MB); gửi ảnh; dán hoặc kéo-thả ảnh; trả lời trích dẫn; chỉ báo "đang nhập…" | Không |
| C - Vòng đời tài khoản và kiểm soát tin | TK-07 đến TK-11, TN-10 đến TN-14 | Gắn email và quên mật khẩu; sửa tin; thu hồi tin; trưởng nhóm gỡ tin; đồng bộ và lưu vết kiểm toán | Không (riêng TN-12 "trưởng nhóm gỡ tin" chỉ có trong nhóm ẩn danh, xem AD-05) |
| D - Nhóm chat ẩn danh (ngoài đề bài) | AD-01 đến AD-06 | Nhóm trò chuyện giải trí; thành viên mang biệt danh là tên một loại hoa quả; tin tự xóa sau 15 phút | **Có** [QĐ-AD] |

#### 4.2.1 Tính năng D – Nhóm chat ẩn danh (AD) [QĐ-AD]

**Mục đích:** giải trí, giao lưu nội bộ. Không dùng cho công việc, không thay thế nhóm thường NH-01 đến NH-04.

| Mã | Yêu cầu | Nội dung nghiệp vụ |
|---|---|---|
| AD-01 | Tạo nhóm ẩn danh | Người tạo đặt tên nhóm và trở thành trưởng nhóm. Mỗi nhóm luôn có đúng một trưởng nhóm. Mỗi người chỉ thấy các nhóm ẩn danh mình đang tham gia. |
| AD-02 | Mời và phê duyệt | Trưởng nhóm mời thẳng; thành viên thường đề xuất, trưởng nhóm duyệt. Người được mời phải bấm "Đồng ý" thì mới vào nhóm. Tối đa 50 người mỗi nhóm; lời mời hết hạn sau 7 ngày. |
| AD-03 | Biệt danh hoa quả | Hệ thống gán ngẫu nhiên cho mỗi người một biệt danh là tên một loại quả. Tài khoản thật bị ẩn với mọi thành viên. Riêng trưởng nhóm biết ai được mời vào, nhưng không biết ai mang biệt danh nào. |
| AD-04 | Tin nhắn tự xóa | Tin văn bản tự xóa sau 15 phút; có giới hạn số tin mỗi phút để chống làm phiền. |
| AD-05 | Quyền trưởng nhóm | Trưởng nhóm xóa bất kỳ tin nào, xóa toàn bộ hội thoại, xóa thành viên. |
| AD-06 | Rời nhóm, chuyển quyền, giải tán | Thành viên tự rời nhóm. Trưởng nhóm muốn rời thì phải chuyển quyền cho người khác hoặc giải tán nhóm. |

**Ranh giới với phần bắt buộc:** AD dùng tài khoản (TK) và tìm người dùng (TK-06) có sẵn, nhưng **không** thay đổi bất kỳ quy tắc nào của TK, CH, NH, TB. Nhóm ẩn danh nằm ở mục riêng, không xuất hiện trong danh sách hội thoại (CH-06) và không tính vào số tin chưa đọc (TB-01).

**Điều kiện:** AD không thuộc điều kiện ĐẠT [PDF mục 9]. Mã AD chỉ được gộp vào nhánh chính (đồng nghĩa với triển khai bản chạy thật) khi 6 bước nghiệm thu AT-01 đến AT-06 đã chạy PASS (R-09).

### 4.3 Ngoài phạm vi

| Hạng mục | Căn cứ |
|---|---|
| Ứng dụng di động (mobile app) | PDF mục 1: "Không yêu cầu ứng dụng mobile" |
| Tải ảnh đại diện lên | TK-05: "chưa cần upload ảnh" |
| Toàn bộ mã ở mục 4.2, cho đến khi nhóm đăng ký làm | PDF mục 6 |
| Tính năng PDF không nhắc tới: gọi thoại, gọi video, tích hợp hệ thống khác | [GĐ]: ngoài đề bài nên không làm. **Ngoại lệ duy nhất:** AD – Nhóm chat ẩn danh (mục 4.2.1) [QĐ-AD] |
| Trong nhóm ẩn danh: truy vết, báo cáo vi phạm, xem người gửi thật | [QĐ-AD]: trái mục đích ẩn danh |
| Trong nhóm ẩn danh: chống chụp màn hình, chống sao chép, mã hóa đầu cuối | [QĐ-AD] |
| Trong nhóm ẩn danh: gửi file, ảnh, thả cảm xúc, sửa tin | [QĐ-AD] |
| Trong nhóm ẩn danh: chọn thời gian tự xóa theo từng nhóm; yêu cầu số thành viên tối thiểu | [QĐ-AD] |
| Cam kết xóa tin ẩn danh khỏi bản sao lưu của cơ sở dữ liệu | [QĐ-AD]; xem rủi ro R-12 |

## 5. Stakeholder

| Vai trò | Quan tâm chính | Mức ảnh hưởng | Nguồn |
|---|---|---|---|
| Nhân viên (người dùng cuối) | Nhắn tin nhanh, hiển thị đúng tiếng Việt, xem lại lịch sử, biết tin chưa đọc, nội dung được giữ kín | Cao | PDF mục 1 |
| Trưởng nhóm (vai trò trong ứng dụng: người tạo nhóm chat, không nhất thiết là cấp quản lý) | Thêm, xóa thành viên; đổi tên nhóm | Trung bình | NH-01, NH-03 |
| Lãnh đạo nghiệm thu / giảng viên | Sản phẩm chạy trọn 6 bước nghiệm thu, đáp ứng yêu cầu tối thiểu; mã nguồn và tài liệu rõ ràng | Rất cao (quyết định ĐẠT) | PDF mục 5, 8, 9; danh tính: OQ-04 |
| Nhóm dự án (BA, Architect, QA, Designer, lập trình) | Hiểu đúng phạm vi; truy vết được mọi yêu cầu | Cao | [GĐ] về cách phân vai |
| Người quản trị hệ thống | Khóa/mở khóa tài khoản, xem thống kê. Chỉ xuất hiện nếu làm gói A (QT-01, QT-02) | Không áp dụng cho MVP | PDF mục 6.1 |
| Thành viên nhóm ẩn danh | Trò chuyện thoải mái dưới biệt danh hoa quả; danh tính thật không bị lộ; tin không lưu lâu | Thấp (Could) | [QĐ-AD] |
| Trưởng nhóm ẩn danh (người tạo hoặc người được chuyển quyền) | Kiểm soát ai được vào nhóm; dọn tin, xóa thành viên khi cần; rời nhóm có trật tự | Thấp (Could) | [QĐ-AD] |

## 6. Yêu cầu nghiệp vụ cấp cao

MoSCoW: **Must** = bắt buộc theo đề bài; **Should** = đề bài khuyến khích; **Could** = phần mở rộng; **Won't** = ngoài phạm vi (mục 4.3).

| Mã | Mô tả | Liên kết mã đề bài | Ưu tiên | BO | Bước nghiệm thu |
|---|---|---|---|---|---|
| BR-01 | Nhân viên tự tạo tài khoản với tên đăng nhập không trùng và mật khẩu đủ mạnh | TK-01, TK-02 | Must | BO-01 | 1 |
| BR-02 | Nhân viên đăng nhập, đăng xuất an toàn; phiên tự hết hạn và bị hủy khi đăng xuất | TK-03; NFR bảo mật | Must | BO-01, BO-05 | 1, 5 |
| BR-03 | Nhân viên tự đổi mật khẩu và cập nhật tên hiển thị | TK-04, TK-05 | Must | - | Không có bước riêng (*) |
| BR-04 | Nhân viên tìm được đồng nghiệp theo tên, không phân biệt chữ hoa, chữ thường | TK-06; NFR ngôn ngữ | Must | BO-02 | 2 (gián tiếp) [GĐ] |
| BR-05 | Mỗi cặp người dùng chỉ có một hội thoại 1-1, mở lại được khi cần | CH-01 | Must | BO-02 | 2 |
| BR-06 | Tin văn bản tiếng Việt đến người nhận gần như tức thời | CH-02; NFR hiệu năng, ngôn ngữ | Must | BO-02 | 2 |
| BR-07 | Toàn bộ lịch sử được lưu bền vững và xem lại được theo từng trang | CH-03; NFR dữ liệu, hiệu năng | Must | BO-05, BO-07 | 5 |
| BR-08 | Nhân viên thấy danh sách hội thoại xếp theo tin mới nhất | CH-06 | Must | BO-04 | 4 |
| BR-09 | Nhân viên tạo được nhóm trao đổi nhiều người | NH-01 | Must | BO-03 | 3 |
| BR-10 | Thành viên nhóm nhắn tin chung và biết rõ ai là người gửi | NH-02 | Must | BO-03 | 3 |
| BR-11 | Trưởng nhóm quản lý thành viên; thành viên tự rời nhóm | NH-03 | Must | BO-03 | 3 |
| BR-12 | Mọi thay đổi trong nhóm hiển thị công khai trong hội thoại | NH-04 | Must | BO-03 | 3 |
| BR-13 | Nhân viên biết chính xác số tin chưa đọc, theo từng hội thoại và tổng cộng | TB-01, CH-06 | Must | BO-04 | 4 |
| BR-14 | Người không thuộc hội thoại không đọc được nội dung hội thoại đó | NFR bảo mật | Must | BO-06 | 6 |
| BR-15 | Dùng được trên các trình duyệt phổ biến, nhiều cỡ màn hình, giao diện tiếng Việt | PDF mục 1, 2; NFR ngôn ngữ | Must | BO-02 | 1-6 |
| BR-16 | Mạng chập chờn thì tự kết nối lại và cho gửi lại tin lỗi | NFR khả dụng (khuyến khích) | Should | - | Không có bước riêng |
| BR-E1 | Trải nghiệm chat đầy đủ hơn và có công cụ quản trị | Gói A | Could | - | - |
| BR-E2 | Nội dung tin nhắn phong phú | Gói B | Could | - | - |
| BR-E3 | Quản lý vòng đời tài khoản và kiểm soát tin đã gửi | Gói C | Could | - | - |
| BR-E4 | Nhân viên trò chuyện giải trí trong nhóm ẩn danh: biệt danh hoa quả, tin tự xóa sau 15 phút, trưởng nhóm kiểm soát thành viên | AD-01 đến AD-06 [QĐ-AD] (ngoài đề bài) | Could | BO-08 | - (không thuộc 6 bước) |

(*) TK-04 và TK-05 không có trong 6 bước nghiệm thu nhưng vẫn **bắt buộc** theo PDF mục 3 ("Chỉ cần hoàn thành phần bắt buộc (mục 3–5) là ĐẠT"), nên cần test case riêng.

## 7. Tiêu chí thành công / nghiệm thu

**Điều kiện ĐẠT** [PDF mục 9]: chạy trọn vẹn cả 6 bước dưới đây [PDF mục 5] **và** đáp ứng yêu cầu phi chức năng tối thiểu [PDF mục 4]. Phần mở rộng chỉ là điểm cộng.

| Bước | Kịch bản nghiệm thu [PDF mục 5] | Kết quả mong đợi | BO | BR |
|---|---|---|---|---|
| 1 | Hai người đăng ký mới trên hai trình duyệt (hoặc hai tab ẩn danh) rồi đăng nhập | 2/2 tài khoản đăng nhập được | BO-01 | BR-01, BR-02, BR-15 |
| 2 | Hai người chat 1-1 bằng tiếng Việt có dấu | Tin đến < 2 giây; 0 ký tự hiển thị sai | BO-02 | BR-04, BR-05, BR-06 |
| 3 | Tạo nhóm 3 người, nhắn tin nhóm; thêm rồi xóa một thành viên | 3/3 thành viên nhận tin; 2/2 sự kiện có tin hệ thống | BO-03 | BR-09 đến BR-12 |
| 4 | Xem danh sách hội thoại có tin chưa đọc, sau đó đọc | Badge đúng số tin chưa đọc; về 0 sau khi đọc | BO-04 | BR-08, BR-13 |
| 5 | Đăng xuất rồi đăng nhập lại | Lịch sử còn nguyên, 0 tin bị mất | BO-05 | BR-02, BR-07 |
| 6 | Tài khoản thứ ba (ngoài hội thoại 1-1) thử đọc hội thoại đó | 0 lần đọc được nội dung | BO-06 | BR-14 |

Ngoài 6 bước, cần kiểm chứng thêm: mở hội thoại < 1,5 giây (BO-07); khởi động lại dịch vụ không mất tin (BO-05); TK-04, TK-05 hoạt động đúng (BR-03).

**Phần mở rộng AD** [QĐ-AD]: không thuộc điều kiện ĐẠT. AD được coi là hoàn thành khi đạt cả hai ngưỡng của BO-08 và mọi test T-AD-xx trong `11-test-cases.md` đều PASS. Đồng thời, toàn bộ test cũ của TK, CH, NH, TB vẫn PASS (AD không được làm hỏng phần bắt buộc).

**Các ngưỡng đề bài quy định:** 15 mã bắt buộc (TK-01 đến TK-06; CH-01, CH-02, CH-03, CH-06; NH-01 đến NH-04; TB-01); tin ≤ 5.000 ký tự; tải lịch sử 50 tin/lần; mật khẩu ≥ 8 ký tự, có chữ và số; 4 trình duyệt Chrome, Edge, Firefox, Safari bản mới.

**Sản phẩm phải nộp** [PDF mục 8]: mã nguồn trên Git kèm README cài đặt và chạy local; bản demo online hoặc video 3-5 phút chạy đúng 6 bước; ghi chú thiết kế 1-2 trang (sơ đồ cơ sở dữ liệu, cách xử lý tức thời, cách kiểm soát quyền).

**Chỉ tiêu nhóm tự đề xuất [ĐX]** (kiểm soát chất lượng, KHÔNG phải điều kiện ĐẠT):

| Mã | Chỉ tiêu | Ngưỡng |
|---|---|---|
| ĐX-01 | Mỗi mã bắt buộc có ít nhất một test case (bảng truy vết trong `11-test-cases.md`) | 15/15 mã |
| ĐX-02 | Cả 6 bước nghiệm thu được chạy thử nội bộ trước buổi demo, ghi kết quả trong `12-test-reports.md` | 6/6 bước |
| ĐX-03 | Thời gian tin đến và thời gian mở hội thoại được đo thật, không ước lượng | Có số đo cho 2/2 chỉ tiêu |
| ĐX-04 | Kịch bản chính được thử trên đủ 4 trình duyệt đề bài nêu | 4/4 trình duyệt |

## 8. Ràng buộc & giả định

**Ràng buộc** [PDF]:

| Mã | Ràng buộc | Nguồn |
|---|---|---|
| C-01 | Thời gian thực hiện: ngày 13~14/11/2026 | PDF, đầu trang 1 |
| C-02 | Chỉ làm ứng dụng web; không làm ứng dụng di động | PDF mục 1 |
| C-03 | Tin nhắn phải cập nhật tức thời và được lưu bền vững | PDF mục 2, 4 |
| C-04 | Được tự chọn công nghệ, nhưng phải giải thích lựa chọn trong ghi chú thiết kế | PDF mục 7 |
| C-05 | Chỉ làm phần mở rộng sau khi phần bắt buộc đã chạy đúng | PDF mục 6 |
| C-06 | AD không được thay đổi hành vi của TK, CH, NH, TB; dữ liệu nhóm ẩn danh tách riêng khỏi nhóm thường | [QĐ-AD] |

**Giả định về điều kiện thực hiện** [GĐ]:

| Mã | Giả định |
|---|---|
| A-06 | Nhóm dùng công cụ AI hỗ trợ soạn tài liệu và viết mã; các prompt được ghi lại trong `docs/prompt-log.md`. |
| A-07 | Ngân sách hạ tầng 0 đồng: chỉ dùng công cụ, dịch vụ miễn phí hoặc chạy trên máy cá nhân. |
| A-08 | Đề bài không quy định số buổi làm việc; nhóm lấy mốc ngày 13~14/11/2026 làm giới hạn thời gian. |

**Phụ thuộc:**

| Mã | Phụ thuộc | Ghi chú |
|---|---|---|
| D-01 | PDF đề bài | Đề bài thay đổi thì cập nhật BRD |
| D-02 | Giảng viên trả lời OQ-01 đến OQ-05 | Cần trước khi chuyển BRD sang Approved |
| D-03 | Môi trường demo (triển khai online hoặc quay video) | PDF mục 8; hình thức chưa chốt (OQ-04) |
| D-04 | Kho mã nguồn Git của nhóm | Đã có repository `chat-mvp-nhom-1` |
| D-05 | SRS, FRS và các tài liệu thiết kế | Kế thừa mã BR và BO trong tài liệu này |

## 9. Rủi ro

Mức "Khả năng" và "Ảnh hưởng" là đánh giá chủ quan của nhóm [GĐ].

| Mã | Rủi ro | Khả năng | Ảnh hưởng | Biện pháp |
|---|---|---|---|---|
| R-01 | Thời gian ngắn (2 ngày), không kịp đủ 15 mã | Trung bình | Cao | Làm MVP trước, chưa làm phần mở rộng; bám sát 6 bước nghiệm thu |
| R-02 | Người ngoài đọc được nội dung hội thoại (trượt bước 6) | Trung bình | Rất cao | Kiểm tra quyền ở mọi lần đọc tin; thử bằng tài khoản thứ ba |
| R-03 | Tin đến chậm hơn 2 giây, hoặc mất kết nối khi demo | Trung bình | Cao | Đo thời gian thực tế; cân nhắc làm sớm BR-16 |
| R-04 | Lỗi tiếng Việt: mất dấu, hiển thị sai, tìm kiếm sai | Trung bình | Cao | Thử dữ liệu có dấu, có xuống dòng, tin dài đúng 5.000 ký tự |
| R-05 | Mất tin khi khởi động lại dịch vụ | Thấp | Rất cao | Thử khởi động lại dịch vụ trước khi demo |
| R-06 | Đếm sai số tin chưa đọc (trượt bước 4) | Trung bình | Cao | Thống nhất định nghĩa "đã đọc" (OQ-07) trước khi thiết kế |
| R-07 | Hiểu sai phạm vi: làm phần mở rộng trước, hoặc coi phần mở rộng là bắt buộc | Trung bình | Trung bình | Bám mục 4 và bảng BR ở mục 6 |
| R-08 | Khó có kết nối mã hóa khi chạy trên máy cá nhân hoặc khi demo | Trung bình | Trung bình | Xác nhận với giảng viên (OQ-10); chuẩn bị sớm môi trường demo |
| R-09 | Làm AD khi 6 bước nghiệm thu chưa được chạy (trái C-05) | Cao | Cao | Làm AD trên nhánh riêng; chỉ gộp vào nhánh chính khi AT-01 đến AT-06 đã PASS; giữ toàn bộ test cũ PASS |
| R-10 | Danh tính trong nhóm ẩn danh bị đoán ra qua thời điểm vào nhóm (trưởng nhóm vừa duyệt ai, hoặc thành viên vừa đề xuất ai, thì đoán được người đó mang biệt danh nào), hoặc qua thứ tự tin hệ thống khi trưởng nhóm chuyển quyền rồi rời nhóm | Cao | Thấp (nhóm chỉ để giải trí) | **Chấp nhận** [QĐ-AD]; ghi rõ trong dòng cảnh báo trên màn hình nhóm và trong mục rủi ro của FRS |
| R-11 | Lời lẽ không phù hợp trong nhóm ẩn danh, không truy vết được người gửi | Trung bình | Trung bình | Dòng cảnh báo "hãy giữ lời lẽ lịch sự"; trưởng nhóm xóa tin, xóa thành viên; tin tự xóa sau 15 phút |
| R-12 | Tin ẩn danh đã xóa vẫn còn trong bản sao lưu của dịch vụ cơ sở dữ liệu trên môi trường demo | Cao | Thấp | Không cam kết xóa khỏi bản sao lưu (mục 4.3); nói rõ khi giới thiệu tính năng |

## 10. Giả định & câu hỏi mở

### 10.1 Câu hỏi cần giảng viên quyết định

Chưa có trả lời thì nhóm áp dụng giả định tạm trong bảng.

| Mã | Câu hỏi | Vì sao quan trọng | Giả định tạm đang áp dụng |
|---|---|---|---|
| OQ-01 | NH-01 ghi "chọn từ 2 thành viên trở lên": đã tính người tạo nhóm chưa? | Quyết định nhóm nhỏ nhất có 2 hay 3 người | Chưa tính: phải chọn ít nhất 2 người **khác**, nhóm tối thiểu 3 người. Khớp bước nghiệm thu 3 (nhóm 3 người). |
| OQ-02 | Trưởng nhóm có được rời nhóm không? Nếu được, ai làm trưởng nhóm tiếp? | NH-03 chỉ nói "thành viên tự rời nhóm" | Trưởng nhóm không có thao tác rời nhóm; MVP không có chuyển quyền trưởng nhóm. **Chỉ áp dụng cho nhóm thường (NH)**; nhóm ẩn danh có chuyển quyền và giải tán (AD-06) [QĐ-AD]. |
| OQ-03 | Nhóm có đăng ký gói mở rộng A, B hoặc C không? | Ảnh hưởng phạm vi, kế hoạch, rủi ro R-01 | Chỉ làm MVP; không đăng ký gói A, B, C. Riêng AD (ngoài đề bài) đã đưa vào phạm vi, ưu tiên Could [QĐ-AD]. |
| OQ-04 | Ai nghiệm thu và duyệt tài liệu? Demo online hay video 3-5 phút? | Xác định người duyệt và cách chuẩn bị demo | Giảng viên nghiệm thu và duyệt; hình thức demo chưa chốt (đề bài chấp nhận cả hai). |
| OQ-05 | Có số liệu thật về tổ chức (số người dùng, phòng ban, kênh liên lạc hiện tại) không? | Mục 2 hiện chỉ là giả định | Không có số liệu; hiện trạng mô tả ở mức chung, gắn nhãn [GĐ]. |

### 10.2 Câu hỏi đã chuyển sang SRS (không chặn việc duyệt BRD)

Giả định tạm do SRS v0.2 (`02-srs.md` mục 5) đang áp dụng được ghi lại để BRD và SRS không lệch nhau.

| Mã | Câu hỏi | Liên quan | Giả định tạm trong SRS |
|---|---|---|---|
| OQ-06 | Phiên đăng nhập hết hạn sau bao lâu? | TK-03 | 8 giờ kể từ lúc đăng nhập, không tự gia hạn |
| OQ-07 | Khi nào một tin được tính là "đã đọc"? | TB-01, CH-06, bước 4 | Khi hội thoại được mở và đang hiển thị, tức là tab trình duyệt đang được chọn |
| OQ-08 | Tìm kiếm có bỏ qua dấu tiếng Việt không? | TK-06 | Không bỏ qua dấu; chỉ không phân biệt hoa thường |
| OQ-09 | Tên đăng nhập dùng ký tự nào, dài bao nhiêu? | TK-01 | 3-30 ký tự: a-z, 0-9, dấu chấm, gạch dưới |
| OQ-10 | Máy cá nhân có bắt buộc kết nối mã hóa không? | NFR bảo mật | Bắt buộc ở môi trường demo và nghiệm thu; máy lập trình viên không thuộc phạm vi nghiệm thu |
| OQ-11 | Bộ tài liệu trong `docs/` có phải sản phẩm bắt buộc phải nộp không? | PDF mục 8 | Là quy trình của khóa học hoặc của nhóm; đề bài chỉ yêu cầu ghi chú thiết kế 1-2 trang |
| OQ-12 | Người bị xóa hoặc đã rời nhóm có xem được tin cũ không? | NH-03, NFR bảo mật | Không; quyền xem tính theo danh sách thành viên hiện tại |
| OQ-68 | Người vừa được thêm vào nhóm có bị tính toàn bộ tin cũ của nhóm là chưa đọc không? | TB-01, NH-03, bước 3 và 4 | Không; vẫn đọc được toàn bộ lịch sử, nhưng tin có trước lúc vào nhóm không tính là chưa đọc |

### 10.3 Giả định khác

| Mã | Giả định |
|---|---|
| A-01 | BRD này là tài liệu gốc cho các tài liệu 02-13; BRD v0.1 đã được chọn là bản chính thức (OQ-13, chốt 13/11/2026). |
| A-02 | "Mạng nội bộ" trong chỉ tiêu < 2 giây là môi trường chạy thử hoặc chấm bài do giảng viên chỉ định. |
| A-03 | TK-06 được nghiệm thu gián tiếp ở bước 2: phải tìm thấy nhau thì mới bắt đầu chat được. |
| A-04 | Mức khả năng và ảnh hưởng ở mục 9 là đánh giá chủ quan của nhóm. |
| A-05 | Mục 8 của đề bài không yêu cầu bộ tài liệu trong `docs/`; đây là quy trình riêng của khóa học hoặc của nhóm (OQ-11). |

## 11. Lịch sử thay đổi

| Phiên bản | Ngày | Nội dung thay đổi | Người thực hiện |
|---|---|---|---|
| 0.0 | 2026-11-13 | Tạo khung tài liệu trống | Nhóm 1 |
| 0.1 | 2026-11-13 | Soạn bản nháp đầu dựa trên PDF đề bài | Nhóm 1 - vai trò BA |
| 0.2 | 2026-11-14 | Rà soát: sắp lại theo mẫu BRD 10 mục; KPI có số và đơn vị cho BO-01 đến BO-07; thêm mục 7 tiêu chí nghiệm thu; bỏ thuật ngữ kỹ thuật; sửa thông tin lỗi thời về repository; thêm ràng buộc C-xx và giả định A-06 đến A-08; ghi giả định SRS cho OQ-06 đến OQ-12; gộp bảng truy vết vào mục 6 và 7; bỏ bảng "trước/sau" để rút gọn. Giữ nguyên mọi mã BO, BR, OQ, R, D, ĐX. | Nhóm 1 - vai trò BA |
| 0.3 | 2026-11-14 | Đồng bộ mục 10.2 với SRS v0.2: OQ-07 ghi rõ "tab trình duyệt đang được chọn"; thêm OQ-68 (người mới vào nhóm). Không đổi yêu cầu hay mã nào. | Nhóm 1 - vai trò BA |
| 0.4 | 2026-11-15 | Thêm phần mở rộng **AD – Nhóm chat ẩn danh** (Could, giải trí) theo [QĐ-AD]: ký hiệu nguồn [QĐ-AD]; BO-08; mục 4.2 thêm gói D và mục 4.2.1; mục 4.3 ghi AD là ngoại lệ và các hạng mục AD ngoài phạm vi; 2 stakeholder; BR-E4; tiêu chí hoàn thành AD ở mục 7; C-06; R-09 đến R-12; OQ-02, OQ-03 ghi rõ phạm vi áp dụng. Không đổi yêu cầu hay mã nào của phần bắt buộc. | Nhóm 1 - vai trò BA |
