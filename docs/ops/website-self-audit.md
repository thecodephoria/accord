# OPS01 · Phiếu tự kiểm toán website Tuân thủ số

**Ngày rà 20/12/2026 · Cập nhật đồng bộ 24/12/2026 · Bản phát hành công khai `vn-2026.12.18` trên Cloudflare Workers**

Bản phát hành `vn-2026.12.18` đã đạt `state: "approved"` và `reviewed: true` trong `data/phase1.json` (`118/118` dòng kiểm tra pháp lý do **Công ty TNHH Luật Tân Sơn** xác nhận ngày `2026-12-16`; `releaseSha256` khớp gói xuất; mốc khóa cứng nguồn Z `validUntilExclusive: "2027-07-01"` trước hiệu lực Luật An ninh dữ liệu 39/2026/QH16). Hạ tầng phát hành là **Cloudflare Workers** (static assets). Phạm vi thống kê được phép chỉ gồm **tổng lượt xem trang và số khách duy nhất ước tính** ở tầng mạng (Zone/Account Analytics). Ứng dụng giữ nguyên `connect-src 'none'`, 0 cookie, 0 `localStorage`, 0 `IndexedDB`; phiên khảo sát đang làm lưu tạm trong 1 khóa `sessionStorage` theo tab (`tuanthuso.session.v1`, tối đa 480 phút, fallback RAM-only) và không lưu khi xem báo cáo mẫu (`T103`/`T101`/`T01`).

Tên miền công khai và đầu mối tiếp nhận đang cấu hình là `https://tuanthuso.qoreveil.com` (`CONTACT_CONFIG.siteUrl`, OpenGraph/JSON-LD) và `contact@qoreveil.com`. Các ô kiểm chứng ở Mục 5–6 giữ vai trò phiếu xác minh vận hành nội bộ của chủ website; ô chưa tích phản ánh nội dung chưa có biên bản xác nhận trực tiếp trong kho mã.

## 1. Kiểm kê theo từng luồng

Các mã dưới đây nối hai bảng. Mục đích kỹ thuật chưa tự xác lập căn cứ pháp lý. Với dữ liệu cá nhân, chủ vận hành phải ghi nhận căn cứ cho từng mục đích theo mục 3 trước khi mở dịch vụ. Không lấy việc vào trang làm bằng chứng đồng ý.

| Mã và chủ thể | Trường dữ liệu, mục đích | Căn cứ và bên nhận | Vị trí xử lý |
|---|---|---|---|
| A · Người tự đánh giá | Lựa chọn có sẵn, câu trả lời, kết quả, giờ tạo, PDF/Word/Markdown và xem thử báo cáo mẫu chỉ đọc (`T103`/`T101`/`T01`) | Người dùng chủ động thao tác. Xử lý 100% trong tab, `connect-src 'none'`, 0 cookie/`localStorage`/`IndexedDB`. Chỉ lưu tạm đáp án, màn hình/câu hiện tại và chế độ xem trong `sessionStorage` theo tab (không lưu mẫu `T103`/`T101`/`T01`; fallback RAM-only). Người dùng tự quyết định nơi lưu tệp tải về hoặc chia sẻ | Thiết bị người dùng. Có thể có đồng bộ tệp do hệ điều hành |
| B · Người truy cập và người quản trị domain | Thông tin liên hệ đăng ký tách khỏi truy vấn DNS gồm tên miền, thời điểm và IP nguồn có thể là của resolver | Phân giải tên, quản lý đăng ký. Cần chủ vận hành xác nhận nhà đăng ký, DNS, hợp đồng và căn cứ với người truy cập | Hạ tầng DNS công khai; hồ sơ đăng ký thuộc chủ tên miền |
| C · Người tải HTML, JS và CSS | Hosting tĩnh phục vụ cùng một gói. HTTP có thể mang IP, giờ, host, đường dẫn, user-agent và referrer đầu vào. Không tạo đường dẫn theo lựa chọn | Phân phối trang theo yêu cầu qua Cloudflare Workers. Cần rà hợp đồng xử lý và căn cứ riêng cho từng trường | Cloudflare Workers (máy chủ tĩnh, không ghi đáp án khảo sát) |
| D · Người qua CDN, lớp bảo vệ và nhật ký | IP, timestamp, user-agent, URL, mã phản hồi, mã yêu cầu, sự kiện bảo vệ và cookie do hạ tầng Cloudflare tạo (nếu có). Tách log truy cập, an toàn và log phục vụ điều tra | Phân phối và bảo vệ dịch vụ. Không chuyển log sang đích phân tích khác trong ứng dụng. Xét riêng nghĩa vụ pháp luật nếu thuộc diện | Hạ tầng Cloudflare. Rà cả điểm biên, lưu trữ, sao lưu và truy cập hỗ trợ ngoài Việt Nam |
| E · Người được tính vào thống kê | Hai số tổng hợp theo kỳ cho riêng website. IP có thể được nhà cung cấp xử lý để ước tính khách. Không tạo mã người dùng | Chỉ đo quy mô sử dụng. Không chèn beacon vào ứng dụng; chỉ xem số tổng hợp ở tầng mạng. Phải rà căn cứ ở bước xử lý đầu vào, kể cả khi đầu ra chỉ là tổng. Dự kiến Cloudflare và người được phân quyền xem tổng | Tại hạ tầng Cloudflare nếu được duyệt. Chưa xác nhận vùng xử lý |
| F · Người báo sai, yêu cầu quyền, hỏi Luật Tân Sơn | Mã phiên bản, mã tiêu chí/mã mục `REVIEW` (ví dụ `HS02, XB01`), nhóm đơn vị/giai đoạn và nội dung người gửi tự soạn qua `mailto:`. Tuyệt đối không đính kèm PDF hay đáp án khảo sát | Người dùng chủ động mở ứng dụng email trên máy hoặc sao chép mẫu thư gửi `contact@qoreveil.com`. Kênh tiếp nhận chính thức cần xác nhận nơi lưu hộp thư trước Go-Live | Ứng dụng email trên thiết bị người dùng và hộp thư tiếp nhận của đơn vị vận hành |
| G · Người tự mở nguồn luật | URL văn bản cố định. Trang đích có thể thấy IP, thời điểm, trình duyệt | Người dùng chọn mở. Bên xuất bản nhận yêu cầu riêng theo chính sách của họ. Trang không chuyển đáp án | Hệ thống của bên xuất bản, ngoài quyền quản trị website |

| Mã | Lưu và xóa | Truy cập, đáp ứng quyền | Khi có sự cố |
|---|---|---|---|
| A | `sessionStorage` theo tab (khóa `tuanthuso.session.v1`, bọc `try/catch`, fallback RAM-only) tới khi bấm xóa phiên / làm lại từ đầu, đóng tab hoặc hết phiên tối đa 8 giờ. Không bật `beforeunload`. Không lưu khi xem mẫu `T103`/`T101`/`T01`. Người dùng tự xóa tệp và bản đồng bộ | Người có quyền trên thiết bị. Người thử tự xem, sửa, xóa. Không tra cứu theo danh tính trên máy chủ | Dừng cấp bản lỗi, kiểm tra bằng dữ liệu giả nếu có dấu hiệu rò đáp án |
| B | Chủ vận hành cần ghi nhận kỳ lưu, xóa và bản sao của từng bên theo hợp đồng đăng ký domain thực tế | Chủ tên miền và quản trị DNS được chỉ định. Chuyển yêu cầu sửa, xóa đúng bên giữ hồ sơ | Kiểm soát lại quyền quản trị và phối hợp nhà đăng ký khi có thay đổi trái phép |
| C | Cloudflare Workers không lưu đáp án khảo sát; thời hạn cache tài nguyên công khai tách khỏi log ở D. Xóa bản dựng nội bộ khi hết nhu cầu | Chỉ người quản trị phát hành. Đối chiếu yêu cầu liên quan truy cập theo D | Ngừng phục vụ bản sai, thu hồi bản phát hành và xóa cache bị ảnh hưởng |
| D | Chưa có log sản xuất trong kho mã để đối chứng. Chủ vận hành phải ghi riêng từng loại, thời hạn, mốc tính, xóa tự động, bản sao, ngoại lệ bảo toàn và bằng chứng xóa. Không mặc định thời hạn | Chỉ giao quyền theo nhiệm vụ vận hành hoặc ứng cứu. Xác minh khả năng tra cứu tối thiểu với Cloudflare trước khi hứa xóa | Cô lập quyền bị lộ, giữ chứng cứ cần thiết theo căn cứ phù hợp, xử lý theo mục 3 |
| E | Chỉ dùng số tổng hợp tầng mạng (nếu bật); không chèn beacon, không xuất log gốc hoặc lưu bản thống kê riêng. Xác nhận kỳ lưu, cách xóa dữ liệu đầu vào và số tổng trên dịch vụ | Chỉ người quản lý được xem tổng. Không tái nhận diện để trả lời yêu cầu. Xét dữ liệu đầu vào theo D | Tắt tính năng nếu chèn script, đặt định danh hoặc thu vượt phạm vi. Rà và đề nghị xóa phần vượt phạm vi |
| F | Không có kho phiếu trong website. Người tiếp nhận loại ngay phần gửi thừa khi được phép, rà xóa khi đóng việc. Kỳ lưu và bản sao trên kênh thực tế chưa xác nhận | Giới hạn ở người tiếp nhận và người xử lý cần thiết. Người gửi dùng lại kênh gốc để sửa hoặc yêu cầu xóa | Hạn chế truy cập, không chuyển tiếp tệp gửi nhầm, báo người phụ trách và đánh giá ảnh hưởng |
| G | Website không lưu lịch sử nhấp. Lịch sử trình duyệt và log trang đích theo từng bên | Người dùng quản lý lịch sử, liên hệ bên xuất bản về log của họ | Gỡ liên kết sai, kiểm tra URL cố định và thông báo nếu có ảnh hưởng |

## 2. Giới hạn thống kê trên Cloudflare Workers

- Ưu tiên [Zone Analytics](https://developers.cloudflare.com/analytics/account-and-zone-analytics/zone-analytics/) hoặc [Account Analytics](https://developers.cloudflare.com/analytics/account-and-zone-analytics/account-analytics/) nếu gói và domain cho phép tách riêng website. Chỉ xem **Page views** (phản hồi HTML thành công) và **Unique Visitors / Visitors (Unique IPs)** theo kỳ. Không cộng các số IP duy nhất hằng ngày để suy ra khách duy nhất cả tháng. Nhiều người có thể dùng chung IP, một người có thể đổi IP, bot cũng có thể được tính.
- Không lấy số request tài nguyên, lượt truy cập (Visits) hay tổng cả tài khoản làm số khách riêng của website. Không đếm các bước trong tab. Nếu không tách được đúng phạm vi hoặc chỉ có `workers.dev` chưa xác minh chỉ số, để trống thống kê tương ứng và ghi lý do.
- Không bật Cloudflare Web Analytics (tính năng này thêm JavaScript beacon) hay Zaraz. Không chèn mã đo tốc độ, pixel, ghi phiên, báo lỗi từ xa, fingerprint hoặc theo dõi chuyển đổi. Không nới CSP. Kiểm tra cả HTML, cookie và header báo cáo do hạ tầng thêm.
- [Chính sách Cloudflare, mục End Users](https://www.cloudflare.com/privacypolicy/) mô tả việc xử lý thông tin lưu lượng có thể gồm IP. Không đồng nhất số tổng mà người vận hành xem với dữ liệu hạ tầng xử lý. Cần kiểm tra điều khoản, tùy chọn và bằng chứng thực tế cho C–E.

## 3. Rà nghĩa vụ theo vai trò

Đây là phiếu nghiệp vụ nội bộ. Xem [nguồn đã kiểm tra](../legal-notes/sources-sha256.md), [rà chuyển dữ liệu](../legal-notes/data-transfer-cluster-review.md) và [các điểm chờ duyệt](../legal-notes/v13-review-findings.md). Bản phát hành `vn-2026.12.18` đã được Công ty TNHH Luật Tân Sơn ký duyệt `118/118` dòng sổ rà ngày `2026-12-16`; các mục dưới đây ghi nhận nghĩa vụ của chính website cần chủ vận hành xác nhận thực tế.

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
- Chủ vận hành cần xác minh trực tiếp trên Cloudflare Workers production: phạm vi áp dụng header cho tài nguyên tĩnh, HTTPS, tên miền chính, bí danh và quyền xem bản preview. Không đưa bản nội bộ lên URL công khai. Kiểm tra phản hồi thực tế, mạng từ HOME đến khi xóa phiên, cookie và nơi lưu của trình duyệt. Điều hướng đến nguồn do người dùng chọn là một lượt truy cập độc lập.
- Chủ vận hành phải bổ sung tên, đầu mối, hợp đồng, vùng xử lý, mẫu cấu hình đã che thông tin riêng, quyền truy cập, thời hạn và cơ chế xóa từng dòng B–F. Ghi ngày, người xác nhận và kết quả thử yêu cầu quyền, ứng cứu. Không đưa IP thật hay log gốc vào kho.
- **Quyết định hiện tại:** phát hành `vn-2026.12.18` đã được phê duyệt và đang chạy tĩnh trên Cloudflare Workers. [Thông báo quyền riêng tư](privacy-notice-draft.md) đã đồng bộ với trang `/privacy`; Mục 5 (xác minh Cloudflare Workers) và Mục 6 (biên bản thử nghiệm 15 người dùng) là phiếu vận hành nội bộ còn để chủ website xác nhận trực tiếp.

## 5. Checklist kiểm chứng triển khai Cloudflare Workers

- [ ] **Chốt tên miền & URL thật:** Cập nhật `siteUrl` trong `web/src/ui/contact-config.ts`, thẻ `og:url` và `url` trong JSON-LD tại `web/index.html` nếu dùng tên miền khác `tuanthuso.qoreveil.com`.
- [ ] **Tắt toàn bộ script chèn thêm trên Cloudflare:** Tắt Cloudflare Web Analytics, tắt Zaraz, tắt Rocket Loader, tắt Email Address Obfuscation hoặc mọi tính năng tự chèn JS/cookie vào HTML.
- [ ] **Kiểm tra Response Headers thực tế:** Đối chiếu live URL (trên `/` và tài nguyên tĩnh trong `/assets/`) khớp 100% 4 header trong `web/public/_headers` (`Content-Security-Policy` với `connect-src 'none'`, `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff`, `Permissions-Policy`).
- [ ] **Smoke test Zero-Network & Scoped Session Storage:** Mở DevTools → Network & Application từ Home → điền khảo sát → tải lại tab kiểm tra khôi phục phiên → xuất PDF/DOCX/MD → xem mẫu `T103`/`T101`/`T01` (không ghi `sessionStorage`) → bấm "Xóa phiên / Làm mới" (sạch cả RAM lẫn `sessionStorage`): xác nhận `0` request mạng sau boot, `0` cookie, `0` `localStorage`/`IndexedDB`, không bật `beforeunload`.
- [ ] **Kiểm tra Social & Crawler:** Kiểm tra `/og-image.png` (1200×630), `/robots.txt` (`Allow: /`, cho phép `OAI-SearchBot`/`PerplexityBot`/`Claude-SearchBot`/`ChatGPT-User`/`GoogleOther`, chặn training bots `GPTBot`/`ClaudeBot`/`Google-Extended`/`CCBot`/`Bytespider`), `/llms.txt`, `/llms-full.txt`, và preview OpenGraph trên Zalo / LinkedIn / Facebook Debugger.
- [ ] **Cấu hình Cloudflare AI Crawlers & Bot Fight:** Trong Cloudflare Dashboard (Security → Bots / AI Crawl Control), xác nhận không bật chặn AI Search Bots (hoặc đồng bộ đúng chính sách trong `robots.txt`).
- [ ] **Đăng ký & kiểm chứng Search / Rich Results live:** Submit `https://tuanthuso.qoreveil.com/sitemap.xml` trên Google Search Console và Bing Webmaster Tools; chạy Google Rich Results Test và Schema.org Validator cho `/`, `/scope`, `/thuat-ngu` và 4 trang chuyên đề pháp lý; chạy `curl -I` xác nhận mã trạng thái `200` (10 route + `/llms.txt` + `/llms-full.txt`), `301` (`/transparency` → `/about`), và `404` kèm `noindex, follow` cho đường dẫn không tồn tại.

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
