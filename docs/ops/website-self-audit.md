# OPS01 · Phiếu tự kiểm toán website Tuân thủ số

**Ngày rà 20/12/2026 · Bản chuẩn bị công khai `vn-2026.12.18` · Chờ hoàn tất cổng Go-Live (domain, Cloudflare Workers live check & 15-user test)**

Bản phát hành `vn-2026.12.18` đã đạt `state: "approved"` và `reviewed: true` trong `data/phase1.json` (`118/118` dòng kiểm tra pháp lý do **Công ty TNHH Luật Tân Sơn** xác nhận; mốc khóa cứng nguồn Z `validUntilExclusive: "2027-07-01"` trước hiệu lực Luật An ninh dữ liệu 39/2026/QH16). Hạ tầng dự kiến là **Cloudflare Workers**. Phạm vi thống kê được phép chỉ gồm **tổng lượt xem trang và số khách duy nhất ước tính** ở tầng mạng (Zone/Account Analytics). Ứng dụng giữ nguyên `connect-src 'none'`, 0 cookie, 0 `localStorage`, 0 `IndexedDB`; phiên khảo sát đang làm lưu tạm trong 1 khóa `sessionStorage` theo tab (`tuanthuso.session.v1`) và không lưu khi xem báo cáo mẫu (`T101`/`T01`).

Kho mã hiện dùng tên miền giữ chỗ `https://tuanthuso.qoreveil.com` cho thẻ OpenGraph/JSON-LD và địa chỉ tiếp nhận `contact@qoreveil.com`. Trước khi mở công khai chính thức, chủ vận hành cần chốt tên miền thật (nếu khác), xác minh trực tiếp các header bảo mật trên Cloudflare Workers production và hoàn tất biên bản thử nghiệm 15 người dùng ở Mục 6.

## 1. Kiểm kê theo từng luồng

Các mã dưới đây nối hai bảng. Mục đích kỹ thuật chưa tự xác lập căn cứ pháp lý. Với dữ liệu cá nhân, chủ vận hành phải ghi nhận căn cứ cho từng mục đích theo mục 3 trước khi mở dịch vụ. Không lấy việc vào trang làm bằng chứng đồng ý.

| Mã và chủ thể | Trường dữ liệu, mục đích | Căn cứ và bên nhận | Vị trí xử lý |
|---|---|---|---|
| A · Người tự đánh giá | Lựa chọn có sẵn, luồng, kết quả, giờ tạo, PDF/Word/Markdown và tệp nháp `.tuanthuso.json` (tùy chọn lưu/nạp cục bộ do người dùng tự bấm) + xem thử báo cáo mẫu chỉ đọc (`T101`/`T01`) | Người dùng chủ động thao tác. Xử lý 100% trong tab, `connect-src 'none'`, 0 cookie/`localStorage`/`IndexedDB`. Chỉ lưu tạm đáp án, bước/câu hiện tại và màn hình đang xem trong `sessionStorage` theo tab (không lưu mẫu `T101`/`T01`; fallback RAM-only). Người dùng tự quyết định nơi lưu tệp tải về hoặc chia sẻ | Thiết bị người dùng. Có thể có đồng bộ tệp do hệ điều hành |
| B · Người truy cập và người quản trị domain | Hiện dùng loopback. Khi có domain, tách thông tin liên hệ đăng ký khỏi truy vấn DNS gồm tên miền, thời điểm và IP nguồn có thể là của resolver | Phân giải tên, quản lý đăng ký. Chưa chốt nhà đăng ký, DNS, hợp đồng hay căn cứ với người truy cập | Nội bộ trên máy thử. Vùng DNS và nơi lưu hồ sơ đăng ký chưa xác định |
| C · Người tải HTML, JS và CSS | Hosting tĩnh phục vụ cùng một gói. HTTP có thể mang IP, giờ, host, đường dẫn, user-agent và referrer đầu vào. Không tạo đường dẫn theo lựa chọn | Phân phối trang theo yêu cầu. Hiện máy phục vụ cục bộ, dự kiến Cloudflare Workers. Cần rà hợp đồng xử lý và căn cứ riêng cho từng trường | Loopback. Chưa xác nhận nơi xử lý của Pages và bên xử lý phụ |
| D · Người qua CDN, lớp bảo vệ và nhật ký | Hiện không có CDN nội bộ. Khi triển khai, kiểm IP, timestamp, user-agent, URL, mã phản hồi, mã yêu cầu, sự kiện bảo vệ và cookie do hạ tầng tạo. Tách log truy cập, an toàn và log phục vụ điều tra | Phân phối và bảo vệ dịch vụ. Dự kiến Cloudflare, không chuyển log sang đích phân tích khác. Xét riêng nghĩa vụ pháp luật nếu thuộc diện | Chưa có cấu hình sản xuất. Rà cả điểm biên, lưu trữ, sao lưu và truy cập hỗ trợ ngoài Việt Nam |
| E · Người được tính vào thống kê | Hai số tổng hợp theo kỳ cho riêng website. IP có thể được nhà cung cấp xử lý để ước tính khách. Không tạo mã người dùng | Chỉ đo quy mô sử dụng. Chưa chạy. Phải rà căn cứ ở bước xử lý đầu vào, kể cả khi đầu ra chỉ là tổng. Dự kiến Cloudflare và người được phân quyền xem tổng | Tại hạ tầng Cloudflare nếu được duyệt. Chưa xác nhận vùng xử lý |
| F · Người báo sai, yêu cầu quyền, hỏi Luật Tân Sơn | Mã phiên bản, mã tiêu chí/mã mục `REVIEW` (ví dụ `HS02, XB01`), nhóm đơn vị/giai đoạn và nội dung người gửi tự soạn qua `mailto:`. Tuyệt đối không đính kèm PDF hay đáp án khảo sát | Người dùng chủ động mở ứng dụng email trên máy hoặc sao chép mẫu thư gửi `contact@qoreveil.com`. Kênh tiếp nhận chính thức cần xác nhận nơi lưu hộp thư trước Go-Live | Ứng dụng email trên thiết bị người dùng và hộp thư tiếp nhận của đơn vị vận hành |
| G · Người tự mở nguồn luật | URL văn bản cố định. Trang đích có thể thấy IP, thời điểm, trình duyệt | Người dùng chọn mở. Bên xuất bản nhận yêu cầu riêng theo chính sách của họ. Trang không chuyển đáp án | Hệ thống của bên xuất bản, ngoài quyền quản trị website |

| Mã | Lưu và xóa | Truy cập, đáp ứng quyền | Khi có sự cố |
|---|---|---|---|
| A | `sessionStorage` theo tab (khóa `tuanthuso.session.v1`, bọc `try/catch`, fallback RAM-only) tới khi bấm xóa phiên / làm lại từ đầu, đóng tab hoặc hết phiên 8 giờ. Không bật `beforeunload`. Không lưu khi xem mẫu `T101`/`T01`. Người dùng tự xóa tệp và bản đồng bộ | Người có quyền trên thiết bị. Người thử tự xem, sửa, xóa. Không tra cứu theo danh tính trên máy chủ | Dừng cấp bản lỗi, kiểm tra bằng dữ liệu giả nếu có dấu hiệu rò đáp án |
| B | Không có hồ sơ domain triển khai trong phạm vi thử. Trước khi dùng phải xác nhận kỳ lưu, xóa và bản sao của từng bên | Chủ tên miền và quản trị DNS được chỉ định. Chuyển yêu cầu sửa, xóa đúng bên giữ hồ sơ | Kiểm soát lại quyền quản trị và phối hợp nhà đăng ký khi có thay đổi trái phép |
| C | Máy thử nghiệm thu không ghi nhật ký từng yêu cầu vào tệp. Thời hạn cache tài nguyên công khai tách khỏi log ở D. Xóa bản dựng nội bộ khi hết nhu cầu | Người chạy máy thử. Khi triển khai chỉ người quản trị phát hành. Đối chiếu yêu cầu liên quan truy cập theo D | Ngừng phục vụ bản sai, thu hồi bản phát hành và xóa cache bị ảnh hưởng |
| D | Chưa có log sản xuất để đối chứng. Phải ghi riêng từng loại, thời hạn, mốc tính, xóa tự động, bản sao, ngoại lệ bảo toàn và bằng chứng xóa. Không mặc định thời hạn | Chỉ giao quyền theo nhiệm vụ vận hành hoặc ứng cứu. Xác minh khả năng tra cứu tối thiểu với nhà cung cấp trước khi hứa xóa | Cô lập quyền bị lộ, giữ chứng cứ cần thiết theo căn cứ phù hợp, xử lý theo mục 3 |
| E | Chưa phát sinh. Không xuất log gốc hoặc lưu bản thống kê riêng. Xác nhận kỳ lưu, cách xóa dữ liệu đầu vào và số tổng trên dịch vụ | Chỉ người quản lý được xem tổng. Không tái nhận diện để trả lời yêu cầu. Xét dữ liệu đầu vào theo D | Tắt tính năng nếu chèn script, đặt định danh hoặc thu vượt phạm vi. Rà và đề nghị xóa phần vượt phạm vi |
| F | Không có kho phiếu trong website. Người tiếp nhận loại ngay phần gửi thừa khi được phép, rà xóa khi đóng việc. Kỳ lưu và bản sao trên kênh thực tế chưa xác nhận | Giới hạn ở người tiếp nhận và người xử lý cần thiết. Người gửi dùng lại kênh gốc để sửa hoặc yêu cầu xóa | Hạn chế truy cập, không chuyển tiếp tệp gửi nhầm, báo người phụ trách và đánh giá ảnh hưởng |
| G | Website không lưu lịch sử nhấp. Lịch sử trình duyệt và log trang đích theo từng bên | Người dùng quản lý lịch sử, liên hệ bên xuất bản về log của họ | Gỡ liên kết sai, kiểm tra URL cố định và thông báo nếu có ảnh hưởng |

## 2. Giới hạn thống kê trên Cloudflare Workers

- Ưu tiên [Zone Analytics](https://developers.cloudflare.com/analytics/account-and-zone-analytics/zone-analytics/) hoặc [Account Analytics](https://developers.cloudflare.com/analytics/account-and-zone-analytics/account-analytics/) nếu gói và domain cho phép tách riêng website. Chỉ xem **Page views** (phản hồi HTML thành công) và **Unique Visitors / Visitors (Unique IPs)** theo kỳ. Không cộng các số IP duy nhất hằng ngày để suy ra khách duy nhất cả tháng. Nhiều người có thể dùng chung IP, một người có thể đổi IP, bot cũng có thể được tính.
- Không lấy số request tài nguyên, lượt truy cập (Visits) hay tổng cả tài khoản làm số khách riêng của website. Không đếm các bước trong tab. Nếu không tách được đúng phạm vi hoặc chỉ có `pages.dev` chưa xác minh chỉ số, để trống thống kê tương ứng và ghi lý do.
- Không bật [Web Analytics trên Pages](https://developers.cloudflare.com/pages/how-to/web-analytics/) vì tính năng này thêm JavaScript beacon. Không chèn mã đo tốc độ, Zaraz, pixel, ghi phiên, báo lỗi từ xa, fingerprint hoặc theo dõi chuyển đổi. Không nới CSP. Kiểm tra cả HTML, cookie và header báo cáo do hạ tầng thêm.
- [Chính sách Cloudflare, mục End Users](https://www.cloudflare.com/privacypolicy/) mô tả việc xử lý thông tin lưu lượng có thể gồm IP. Không đồng nhất số tổng mà người vận hành xem với dữ liệu hạ tầng xử lý. Cần kiểm tra điều khoản, tùy chọn và bằng chứng thực tế cho C–E.

## 3. Rà nghĩa vụ theo vai trò

Đây là phiếu nghiệp vụ nội bộ. Xem [nguồn đã kiểm tra](../legal-notes/sources-sha256.md), [rà chuyển dữ liệu](../legal-notes/data-transfer-cluster-review.md) và [các điểm chờ duyệt](../legal-notes/v13-review-findings.md). Chưa có chữ ký pháp lý.

| Căn cứ | Kết luận trong phạm vi thử và nội dung cần chốt |
|---|---|
| [Luật 91](https://congbao.chinhphu.vn/tai-ve-van-ban-so-91-2025-qh15-45578-57730?format=pdf), Điều 2–4, 11, 19, 37 | Xác định ai quyết định mục đích và phương tiện cho B–F, ai xử lý theo chỉ dẫn, ai có mục đích độc lập. Rà tối thiểu hóa, thông báo, quyền và căn cứ đồng ý hoặc trường hợp cụ thể được xử lý không cần đồng ý. Không gán đồng loạt một vai trò cho Cloudflare. |
| [NĐ 356](https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/01/356-nd.signed.pdf), Điều 4 khoản 1 điểm l, 7, 12 | Không có mã theo dõi hành vi hoặc SDK thu sự kiện trong ứng dụng được thử. Chưa xác nhận việc liên kết yêu cầu theo IP, đường dẫn và thời gian ở tầng dịch vụ. Phải kiểm tra trước khi kết luận không xử lý dữ liệu hành vi nhạy cảm. Rà hợp đồng cloud, bảo mật, phân quyền và kênh thực hiện quyền. |
| Luật 91, Điều 20–22, 33, 38–39, NĐ 356 Điều 18–20, 41 và [NĐ 392](https://congbaocdn.chinhphu.vn/180507251028987904/2026/10/30/470847-1793260356_v1_1793322377_signed.pdf) Điều 43–44, 49 | Vẽ luồng thực tế của IP, log và hỗ trợ. Rà riêng hồ sơ chuyển xuyên biên giới, hồ sơ xử lý, cập nhật, đầu mối, điều kiện miễn và chuyển tiếp. Chưa biết tư cách, quy mô, nơi xử lý. Không tự miễn vì chạy tĩnh hoặc miễn phí. |
| Luật 91, Điều 23, NĐ 356 Điều 28–29 và [Luật 116](https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/01/luat116-2025.pdf) Điều 40–41 | Chỉ định người ứng cứu. Khi có dấu hiệu sự cố, ghi giờ phát hiện, cô lập, liên hệ ngay người phụ trách và nhà cung cấp, xác định dữ liệu và người ảnh hưởng. Đối chiếu riêng vai trò, điều kiện thông báo, nơi nhận và hạn của từng chế độ, lưu quyết định và kết quả khắc phục. |
| Luật 116 Điều 25, 40–41, [NĐ 333](https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-333-2026-nd-cp-470335.htm) Điều 19–20 | Xác định chủ quản, doanh nghiệp cung cấp dịch vụ nếu có, nhóm người dùng và loại dữ liệu thuộc diện. Tách lưu trong nước, yêu cầu của cơ quan có thẩm quyền và nhật ký phục vụ điều tra. Chưa thể áp một kỳ lưu chung cho D. |
| [NĐ 331](https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-331-2026-nd-cp-470334.htm) Điều 2, 20, 31, 39 | Chốt phạm vi hệ thống, nơi đặt, chủ quản và bên vận hành thuê ngoài, thời điểm đầu tư để xét cấp độ, thủ tục và chuyển tiếp. Chưa có bằng chứng để gán cấp độ. |
| [Luật Dữ liệu hợp nhất](https://congbao.cdnchinhphu.vn/180507251028987904/2026/4/1/469127-1774920126_v1_1775005605_signed.pdf) và quy định chuyên ngành | Phân loại dữ liệu số, xác định trách nhiệm quản trị và điều kiện chuyển. Rà mô hình cung cấp thông tin, thủ tục website và yêu cầu chuyên ngành khi chốt chủ thể, domain và tính năng. |

## 4. Bằng chứng và quyết định phát hành

- Đã so sánh [`_headers`](../../web/public/_headers) với [SPEC §7](../SPEC-Tuan-thu-so.md#7-quyền-riêng-tư-an-toàn-và-khả-năng-tiếp-cận) và bản sao do Vite xuất. Máy chủ tĩnh thử trên loopback đọc chính bốn header này. Chromium tải JS, CSS cùng nguồn và dùng phông nhúng. Cả hai phép thử fetch cùng nguồn và khác nguồn bị CSP chặn. Không có request phát sinh khi dựng PDF và in ngoại tuyến. Bản production chặn gói draft đúng dự kiến.
- Cần xác nhận trên Pages thật trước khi mở công khai. Kiểm tra [phạm vi áp dụng header cho tài nguyên tĩnh](https://developers.cloudflare.com/pages/configuration/headers/), HTTPS, tên miền chính, bí danh và [quyền xem bản preview](https://developers.cloudflare.com/pages/configuration/preview-deployments/). Không đưa bản nội bộ lên URL công khai. Kiểm tra phản hồi thực tế, mạng từ HOME đến khi xóa phiên, cookie và nơi lưu của trình duyệt. Điều hướng đến nguồn do người dùng chọn là một lượt truy cập độc lập.
- Chủ vận hành phải bổ sung tên, đầu mối, hợp đồng, vùng xử lý, mẫu cấu hình đã che thông tin riêng, quyền truy cập, thời hạn và cơ chế xóa từng dòng B–F. Ghi ngày, người xác nhận và kết quả thử yêu cầu quyền, ứng cứu. Không đưa IP thật hay log gốc vào kho.
- **Quyết định hiện tại** giữ trạng thái chuẩn bị công khai `vn-2026.12.18`. Trước phát hành chính thức, đối chiếu lại [thông báo dự thảo](privacy-notice-draft.md) với thực tế, chốt tên miền thật, hoàn tất Mục 5 (Cloudflare Workers) và Mục 6 (thử nghiệm 15 người dùng).

## 5. Checklist kiểm chứng triển khai Cloudflare Workers

- [ ] **Chốt tên miền & URL thật:** Cập nhật `siteUrl` trong `web/src/ui/contact-config.ts`, thẻ `og:url` và `url` trong JSON-LD tại `web/index.html` nếu dùng tên miền khác `tuanthuso.qoreveil.com`.
- [ ] **Tắt toàn bộ script chèn thêm trên Cloudflare:** Tắt Cloudflare Web Analytics trên Pages, tắt Zaraz, tắt Rocket Loader, tắt Email Address Obfuscation hoặc mọi tính năng tự chèn JS/cookie vào HTML.
- [ ] **Kiểm tra Response Headers thực tế:** Đối chiếu live URL (trên `/` và tài nguyên tĩnh trong `/assets/`) khớp 100% 4 header trong `web/public/_headers` (`Content-Security-Policy` với `connect-src 'none'`, `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff`, `Permissions-Policy`).
- [ ] **Smoke test Zero-Network & Scoped Session Storage:** Mở DevTools → Network & Application từ Home → điền khảo sát → tải lại tab kiểm tra khôi phục phiên → xuất PDF/DOCX/MD → nạp/lưu `.tuanthuso.json` → xem mẫu `T101`/`T01` (không ghi `sessionStorage`) → bấm "Xóa phiên / Làm lại từ đầu" (sạch cả RAM lẫn `sessionStorage`): xác nhận `0` request mạng sau boot, `0` cookie, `0` `localStorage`/`IndexedDB`, không bật `beforeunload`.
- [ ] **Kiểm tra Social & Crawler:** Kiểm tra `/og-image.png` (1200×630), `/robots.txt` (`Allow: /`) và preview OpenGraph trên Zalo / LinkedIn / Facebook Debugger.

## 6. Phiếu thử nghiệm 15 người dùng (PRD §5)

**Tiêu chí đạt cổng Go-Live:** Tối thiểu **12/15 người dùng** hoàn tất luồng mà không cần giải thích miệng thêm; hiểu đúng rằng miễn trừ quy mô nhỏ (Điều 38) **không miễn** nghĩa vụ chuyển dữ liệu ra nước ngoài (`XB01`), và hiểu kết quả 6 trạng thái **không phải điểm % tuân thủ**.

| STT | Nhóm người thử | Vai trò / Bối cảnh | Luồng thử | Hiểu đúng Điều 38 vs `XB01`? | Hiểu 6 trạng thái (0 điểm %)? | Ghi chú vướng mắc & Kết quả |
|---|---|---|---|---|---|---|
| 01 | Tech / Vibe coding | Cá nhân sắp mở beta | `CONTENT` / `T101` | [ ] Đạt | [ ] Đạt | Chờ thử |
| 02 | Tech / Vibe coding | Solo builder dùng BaaS + AI | `CONTENT` | [ ] Đạt | [ ] Đạt | Chờ thử |
| 03 | Tech / Vibe coding | Team 2–4 người làm SaaS | `ACCOUNT` | [ ] Đạt | [ ] Đạt | Chờ thử |
| 04 | Tech / Vibe coding | Dev tích hợp LLM API ngoài VN | `LOG` | [ ] Đạt | [ ] Đạt | Chờ thử |
| 05 | Tech / Vibe coding | Founder chuẩn bị pilot B2B | `CONTENT` | [ ] Đạt | [ ] Đạt | Chờ thử |
| 06 | Tech / Vibe coding | Indie hacker app mobile | `ACCOUNT` | [ ] Đạt | [ ] Đạt | Chờ thử |
| 07 | Doanh nghiệp / HKD | Hộ kinh doanh bán lẻ / F&B | `CONTENT` | [ ] Đạt | [ ] Đạt | Chờ thử |
| 08 | Doanh nghiệp / HKD | Cửa hàng / phòng khám nhỏ | `CONTENT` | [ ] Đạt | [ ] Đạt | Chờ thử |
| 09 | Doanh nghiệp / HKD | SME dịch vụ (< 20 nhân sự) | `ACCOUNT` | [ ] Đạt | [ ] Đạt | Chờ thử |
| 10 | Doanh nghiệp / HKD | SME thương mại điện tử | `CONTENT` | [ ] Đạt | [ ] Đạt | Chờ thử |
| 11 | Doanh nghiệp / HKD | SME kế toán / nhân sự | `ACCOUNT` | [ ] Đạt | [ ] Đạt | Chờ thử |
| 12 | Doanh nghiệp / HKD | Doanh nghiệp logistics / kho | `LOG` | [ ] Đạt | [ ] Đạt | Chờ thử |
| 13 | Doanh nghiệp / HKD | Doanh nghiệp dùng cloud nước ngoài | `CONTENT` | [ ] Đạt | [ ] Đạt | Chờ thử |
| 14 | Doanh nghiệp / HKD | Pháp chế / tuân thủ nội bộ | `OTHER` | [ ] Đạt | [ ] Đạt | Chờ thử |
| 15 | Doanh nghiệp / HKD | Quản lý vận hành / IT | `LOG` | [ ] Đạt | [ ] Đạt | Chờ thử |
