# Tuân thủ số

Ngôn ngữ chung cho công cụ tự đánh giá tuân thủ dữ liệu số, dữ liệu cá nhân, AI và an ninh mạng tại Việt Nam, hướng tới hộ kinh doanh, doanh nghiệp vừa và nhỏ ngoài ngành IT cũng như doanh nghiệp lớn.

## Thương hiệu và phát hành

**Tuân thủ số**:
Công cụ web miễn phí giúp tổ chức, hộ kinh doanh và cá nhân tự rà soát nghĩa vụ pháp lý về dữ liệu số, xử lý toàn bộ ngay trên trình duyệt và xuất báo cáo PDF A4.
_Avoid_: Công cụ kiểm toán, công cụ chấm điểm tuân thủ

**Qoreveil × Luật Tân Sơn**:
Nhãn hợp tác chính thức giữa đơn vị phát triển công nghệ (Qoreveil) và đối tác chuyên môn pháp lý (Công ty TNHH Luật Tân Sơn).
_Avoid_: Qorreveil

**Bản phát hành chính thức**:
Phiên bản đầy đủ (`full`, 49 tiêu chí, 14 văn bản pháp luật hiện hành + 1 nguồn chờ hiệu lực `Z`, bản `vn-2026.12.18`) đã được Công ty TNHH Luật Tân Sơn phê duyệt (`118/118` dòng sổ rà) và công bố công khai bằng tệp tĩnh trên Cloudflare Workers.
_Avoid_: Bản thử nội bộ, bản dự thảo, bản preview

## Chủ thể và ngôi xưng khảo sát

**Đơn vị của tôi** *(hoặc **Đơn vị**)*:
Cách gọi thống nhất cho tổ chức, doanh nghiệp, hộ kinh doanh hoặc cá nhân đang tự khai khảo sát, dùng ở ngôi thứ nhất hoặc dạng trung tính trong toàn bộ luồng câu hỏi.
_Avoid_: Đơn vị của bạn, chủ thể vận hành (ở giao diện chính)

**Đang hoạt động**:
Giai đoạn hoạt động đã có khách hàng, người dùng hoặc nhân sự thật phát sinh dữ liệu thực tế (tương ứng trạng thái `LIVE`).
_Avoid_: Đang vận hành thật, production user

**Đang chuẩn bị ra mắt**:
Giai đoạn đang xây dựng sản phẩm, website, ứng dụng hoặc chuẩn bị mở thử nghiệm, chưa chạy trên dữ liệu khách hàng thật (tương ứng trạng thái `PRE_BETA`).
_Avoid_: Sắp mở beta (ở nhãn chính), pre-beta

## Phạm vi khảo sát hợp nhất

**Toàn bộ hoạt động số của đơn vị**:
Phạm vi đánh giá mặc định của một lượt rà soát hợp nhất. Người dùng trả lời theo nguyên tắc thận trọng toàn đơn vị: nếu bất kỳ luồng công việc nào đang có hoặc sử dụng, chọn `Có`.

**Khảo sát thích ứng (Triage-first)**:
Luồng khảo sát từng quyết định một theo tối đa 7 chuyên đề (`Bối cảnh đơn vị` → `Dữ liệu cá nhân` → `Quy mô & miễn trừ` → `Dịch vụ đám mây` → `Trí tuệ nhân tạo (AI)` → `Quản trị dữ liệu & Chuyển ra nước ngoài` → `An ninh mạng & Hệ thống tại VN`), tự ẩn chuyên đề không áp dụng và hiển thị bản đồ chuyên đề ngay từ màn mở đầu.

**Phiếu nhận diện thực tế**:
Bốn màn hình chọn nhiều mục đời thường (`CHK_DATA`, `CHK_CLOUD`, `CHK_AI`, `CHK_ONLINE`) mô tả nhóm dữ liệu, hạ tầng đám mây, cách dùng AI và kênh dịch vụ trực tuyến, ánh xạ tường minh vào các câu công tắc pháp lý `P01`/`P03`, `C01`, `A01`, `N01` để tăng độ chính xác tự khai mà không hỏi lặp lại.
_Avoid_: Câu hỏi phụ trợ, khảo sát sơ bộ, pre-survey

**Hồ sơ vận hành tự khai**:
Bản tóm tắt bối cảnh hoạt động thực tế được tổng hợp từ các mục người dùng chọn ở Phiếu nhận diện thực tế, hiển thị tách biệt với 49 kết luận nghĩa vụ pháp lý trên trang Kết quả và báo cáo xuất.
_Avoid_: Hồ sơ pháp lý, kết quả chấm điểm

**Xem lại & sửa câu trả lời (theo yêu cầu)**:
Màn hình tổng hợp tùy chọn mở từ trang Kết quả để rà nhanh theo từng chuyên đề thích ứng hoặc lọc riêng các câu `Chưa rõ`. Không còn là chốt chặn bắt buộc trước khi xem Kết quả.

**Ranh giới vai trò & hệ thống AI**:
Hai lưu ý ranh giới hiển thị trên Kết quả và báo cáo xuất (PDF/DOCX/MD): (1) đơn vị kiêm vai trò xử lý dữ liệu thuê B2B (`PROC`), và (2) đơn vị vận hành nhiều hệ thống AI khác mức độ rủi ro.

**Mã luồng nội bộ (`CONTENT`/`ACCOUNT`/`LOG`/`OTHER`)**:
Tham số tương thích ngược giữ ở tầng engine chính sách (`policy.json`), không còn là màn hình chọn 4 ô trên trang chủ.

## Trạng thái kết quả

**Cần làm**:
Mục chưa có hoặc còn thiếu theo tự khai, cần hoàn thiện trước khi ra mắt hoặc bổ sung ngay khi đang hoạt động (`GAP`).
_Avoid_: Vi phạm, chưa tuân thủ

**Cần xem xét riêng**:
Mục có ranh giới pháp lý phức tạp hoặc nằm ngoài phần kết luận tự động, cần người có chuyên môn kiểm tra trực tiếp (`REVIEW`).

**Thiếu thông tin**:
Mục chưa kết luận được vì còn câu hỏi quyết định đang chọn "Chưa rõ" (`UNKNOWN`).
_Avoid_: Chưa đủ thông tin

**Đã có (theo tự khai)**:
Ghi nhận đơn vị tự khai đã thực hiện điểm được hỏi, kèm minh chứng nên lưu; tuyệt đối không phải chứng nhận tuân thủ (`OK`).
_Avoid_: Đã tuân thủ, đạt chuẩn

**Được miễn (theo tự khai)**:
Ghi nhận đơn vị đáp ứng điều kiện miễn trừ hẹp theo tự khai, luôn kèm lưu ý các nghĩa vụ không được miễn (`EXEMPT`).
_Avoid_: Có ngoại lệ theo tự khai

**Không áp dụng**:
Tiêu chí chưa phát sinh trong phạm vi đơn vị đang xét (`NA`).
_Avoid_: Không kích hoạt tiêu chí

## Trải nghiệm khảo sát và tính nhất quán

**Điểm chưa khớp**:
Tình huống hai lựa chọn ở các bước khác nhau phủ định trực tiếp lẫn nhau; công cụ phòng ngừa ngay từ cấu trúc câu hỏi và khóa phương án không phù hợp thay vì chặn ở cuối bài.
_Avoid_: Mâu thuẫn, lỗi khai báo, xung đột dữ kiện

**Lựa chọn tạm khóa**:
Phương án tạm thời không khả dụng vì trái với câu trả lời ở bước trước, luôn đi kèm giải thích ngắn và nút đổi lại câu trước ngay tại chỗ.
_Avoid_: Lựa chọn bị vô hiệu hóa, disabled option

