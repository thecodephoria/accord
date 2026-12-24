# Quyền riêng tư khi dùng Tuân thủ số

**Bản phát hành `vn-2026.12.18`** · Đồng bộ với trang công khai [/privacy](https://tuanthuso.qoreveil.com/privacy) · Cập nhật `24/12/2026`.

Tuân thủ số là công cụ tự rà soát miễn phí của **Qoreveil × Công ty TNHH Luật Tân Sơn** (MST `0109413968`). Bạn không cần đăng nhập, không cần nhập tên công ty, mã số thuế, mã nguồn, khóa API, dữ liệu khách hàng thật hay tài liệu nội bộ.

## Khi bạn tự đánh giá

Bạn trả lời các câu hỏi có sẵn trong phạm vi **toàn bộ hoạt động số của đơn vị** và nhận kết quả tự rà soát theo 6 trạng thái kèm điều khoản luật. Hãy dùng dữ liệu giả khi thử nghiệm hoặc chỉ tự khai thông tin chung, không gửi dữ liệu thật của khách hàng/nhân sự.

- **Xử lý tại chỗ:** Mọi tính toán, đánh giá và tạo báo cáo diễn ra 100% trên thiết bị của bạn. Ứng dụng không gửi câu trả lời, kết quả hay tệp xuất lên máy chủ; chính sách CSP khóa `connect-src 'none'` sau khi tải trang.
- **Lưu tạm theo tab:** Phiên đang làm (câu trả lời, màn hình/câu hiện tại, chế độ xem) được lưu tạm trong `sessionStorage` của riêng tab đang mở dưới khóa có phiên bản `tuanthuso.session.v1` để không mất khi tải lại trang. Dữ liệu này tự xóa khi bạn đóng tab, bấm xóa phiên / làm mới hoặc sau tối đa `480` phút (`8` giờ). Nếu trình duyệt chặn lưu trữ, ứng dụng tự chuyển sang chỉ giữ trong RAM. Không dùng cookie, `localStorage`, `IndexedDB` hay service worker; không lưu phiên khi xem báo cáo mẫu (`T103`/`T101`/`T01`); không bật hộp thoại `beforeunload`.
- **Tệp do bạn giữ:** Báo cáo PDF A4, Word (`.docx`), Markdown và bản in được tạo trực tiếp trên thiết bị. Tệp tải về hoặc bản in do bạn tự quản lý; xóa phiên trên web không xóa tệp đã tải hay bản sao đồng bộ của hệ điều hành.

## Khi tải trang và mở nguồn luật

- **Hạ tầng phân phối:** Trang tĩnh được phục vụ qua Cloudflare Workers. Khi nhận yêu cầu tải trang, hạ tầng Cloudflare có thể xử lý địa chỉ IP, thời điểm, đường dẫn và thông tin trình duyệt để cung cấp và bảo vệ dịch vụ theo [chính sách của Cloudflare](https://www.cloudflare.com/privacypolicy/). Ứng dụng không chèn mã theo dõi, quảng cáo, báo lỗi từ xa hay pixel và không ghi nội dung khảo sát vào nhật ký hạ tầng.
- **Liên kết văn bản luật:** Khi bạn bấm mở văn bản gốc (Cổng Chính phủ/Công báo), trình duyệt mở tab mới không kèm dữ liệu phiên. Bên xuất bản có thể nhận IP, thời điểm và thông tin trình duyệt theo chính sách của họ.

## Khi báo sai, góp ý hoặc yêu cầu hỗ trợ

Trang Liên hệ chỉ dựng liên kết `mailto:` cục bộ trên máy bạn hoặc sao chép mẫu thư để gửi tới `contact@qoreveil.com`; ô lời nhắn tự xóa khi rời trang và không đi qua máy chủ web. Khi báo lỗi hoặc góp ý nội dung pháp lý, chỉ nên gửi mã tiêu chí và phiên bản (ví dụ `XB01 · vn-2026.12.18`) — **không đính kèm PDF kết quả, câu trả lời, ảnh chụp hay dữ liệu khách hàng thật**.

Bạn có thể dùng cùng địa chỉ trên để hỏi về dữ liệu liên hệ của mình hoặc yêu cầu xem, sửa, xóa, hạn chế xử lý, phản đối hay rút lại sự đồng ý nếu áp dụng. Hộp thư tiếp nhận do đơn vị vận hành quản lý; chúng tôi không có bản sao khảo sát trên máy chủ để tra cứu hay khôi phục.

## Tự kiểm chứng kỹ thuật

Mở DevTools → **Network** trong lúc trả lời khảo sát và xuất báo cáo: không có kết nối gửi dữ liệu ra ngoài (`connect-src 'none'`). Mở **Application / Storage**: `0` cookie, `0` `localStorage`, `0` `IndexedDB`; chỉ có tối đa 1 khóa `sessionStorage` tên `tuanthuso.session.v1` khi đang làm khảo sát và không ghi khi xem báo cáo mẫu. Xóa phiên, đóng tab hoặc chờ quá thời hạn để dữ liệu tạm tự mất.

Xem thêm [phiếu tự kiểm toán website](website-self-audit.md) và [chính sách quyền riêng tư trên website](https://tuanthuso.qoreveil.com/privacy).
