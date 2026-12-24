# PRD · Website tự đánh giá tuân thủ số cho sản phẩm công nghệ tại Việt Nam

**Phiên bản 1.3 · 14/12/2026 · Đã chốt phạm vi mở rộng · Đã phát hành `vn-2026.12.18`**  
**Tên làm việc**  Tự đánh giá tuân thủ số  
**Đầu ra**  Một website tiếng Việt, sử dụng miễn phí, chạy trong trình duyệt và tải được báo cáo PDF/DOCX/Markdown.

> **Trạng thái triển khai (đồng bộ 24/12/2026):** PRD này đã được hiện thực hóa và phát hành ở bản `vn-2026.12.18` (`schemaVersion=4`, `manifestVersion=4`, `state=approved`, `reviewed=true`, hiệu lực `2026-12-18` đến trước `2027-07-01`): 74 câu / 49 tiêu chí (`full`), 66 câu / 44 tiêu chí (`core`), 145 định lý Lean 4 công khai `L1–L19`, 120 ca chuẩn và 20 ca biên, sổ rà `118/118` được Công ty TNHH Luật Tân Sơn phê duyệt ngày `2026-12-16`. Lớp giao diện hiện hành theo [ADR-003](adr/ADR-003.md), [ADR-004](adr/ADR-004.md) và [ADR-005](adr/ADR-005.md): Home + Briefing 7 chuyên đề + 4 Phiếu nhận diện thực tế + Focus Canvas một quyết định/màn + dashboard kết quả + xuất PDF/DOCX/Markdown; phiên lưu tạm trong `sessionStorage` theo tab (`tuanthuso.session.v1`, tối đa 8 giờ, fallback RAM-only). Các đoạn mô tả “chờ duyệt”, “bản thử” hay chi tiết giao diện cũ bên dưới là mốc lịch sử của bản 1.3.

> Sau một lượt, người phụ trách sản phẩm hoặc pháp chế phải giải thích được việc nào cần làm trước, dữ kiện nào dẫn đến kết quả, căn cứ ở đâu và bằng chứng nào cần kiểm tra. Nếu câu trả lời chưa đủ, công cụ chỉ ra đúng điều cần hỏi lại.

## Điểm mới của bản 1.3

**Câu hỏi sản phẩm mở rộng của bản 1.3** là làm sao cá nhân và nhóm nhỏ làm sản phẩm bằng vibe coding — đặc biệt khi **sắp mở beta** hoặc **đã có người dùng thật** — biết ngay việc cần sửa trước ngày ra mắt hoặc cần làm ngay khi đã chạy thật, mà không bị áp sai nghĩa vụ chỉ dành cho doanh nghiệp hay bị hiểu nhầm miễn trừ pháp lý. Bản 1.3 triển khai [ADR-002](adr/ADR-002.md), thêm hai câu ở bước Phạm vi (`S03` về tư cách chủ thể vận hành và `S04` về giai đoạn người dùng thật) và một tiêu chí rà soát riêng (`AN07`), giữ nguyên 15 văn bản pháp lý và bảo toàn 100% kết quả doanh nghiệp từ bản 1.2. Trạng thái mỗi tiêu chí vẫn chỉ phản ánh việc được hỏi; không hiện số phần trăm hoặc nhãn “Đã tuân thủ” cho một sản phẩm, công ty, hợp đồng, dịch vụ hay hệ thống AI.

| Tình huống | Hành vi người dùng cần thấy |
|---|---|
| Cá nhân hoặc nhóm nhỏ chưa lập pháp nhân làm sản phẩm bằng vibe coding | Chọn tư cách chủ thể tại `S03=INDIV`. Không tự miễn `HS02`, `HS04` hay `XB01`; chuyển `HS02`, `HS04`, `AN07`, `HT03` sang rà riêng và vẫn đánh giá đầy đủ dữ liệu cá nhân, cloud, AI và chuyển xuyên biên giới. |
| Hộ kinh doanh vận hành sản phẩm số | Chọn `S03=HOUSEHOLD`. Hưởng chế độ miễn có điều kiện tại khoản 3 Điều 38 cho `HS02–HS05`, nhưng mất miễn trừ ngay nếu trực tiếp xử lý dữ liệu nhạy cảm (kể cả theo dõi hành vi), chạm 100.000 chủ thể hoặc bán dịch vụ xử lý dữ liệu; không miễn `XB01`. |
| Sản phẩm sắp mở beta (chưa có người dùng thật) | Chọn `S04=PRE_BETA`. Ẩn các câu hậu vận hành (`A13–A14`, `N08`), hiện hướng dẫn chuẩn bị trước ra mắt, không đếm mốc 60 ngày hồ sơ và không gắn chỉ dẫn tra cứu chế tài `V`/`W`. |
| Dùng AI viết mã (vibe coding) so với dùng AI xử lý dữ liệu người dùng | Chỉ dùng AI viết mã trên dữ liệu giả không kích hoạt nhánh AI (`A01=N`). Sản phẩm gọi API AI hoặc luồng đưa dữ liệu thật của người dùng beta vào công cụ viết mã AI được đánh giá tách biệt. |
| Dự án mới chạy thử cục bộ bằng dữ liệu giả hoặc dùng cá nhân phi thương mại | Dừng tại cổng `S01=N` kèm hướng dẫn chuẩn bị ngắn và mốc quay lại trước khi mở beta cho người dùng thật. |
| Bảo lưu ranh giới kỹ thuật từ bản 1.2 | Vẫn tách luồng nội dung, tài khoản và nhật ký; tách hợp đồng cloud `CL04–CL07`; tách đánh giá hằng năm `AI08`; tách chuyển giao nhạy cảm `CN10`; tách cấu hình lưu với lịch sử nhật ký `AN05`. |

Bảng kiểm ABC gồm 34 mục, được đối chiếu tại Phụ lục F của SPEC. Hai mục có kiểm tra trực tiếp, 16 mục được xét một phần, 12 mục là gợi ý vận hành, 4 mục ngoài phần tự động. Không cộng 34 mục ABC hay 4 gợi ý vận hành vibe coding vào số tiêu chí pháp lý của website.

## 1. Quyết định sản phẩm

**[ADR-001](adr/ADR-001.md) và [ADR-002](adr/ADR-002.md) đã chốt hai giai đoạn và phạm vi mở rộng.** Phase 1 phục vụ doanh nghiệp công nghệ trong nước, hộ kinh doanh, cá nhân và nhóm nhỏ làm sản phẩm tại Việt Nam đã có người dùng thật hoặc đang chuẩn bị mở beta cần biết việc nào phải kiểm tra trong một luồng dữ liệu. Phase 2 mở rộng sau khi có phản hồi và đánh giá độ bao phủ.

| Phạm vi | Văn bản | Câu hỏi | Tiêu chí | Kết quả phải giao |
|---|---|---:|---:|---|
| Phase 1 · P0 · `core` | 11 nguồn, gồm 9 nguồn lập tiêu chí và 2 nguồn tra cứu chế tài | 66 | 44 | Đánh giá một hoạt động cho doanh nghiệp, hộ kinh doanh, cá nhân và nhóm nhỏ (sắp mở beta hoặc đã có người dùng thật), tra cứu căn cứ, xếp việc và xuất PDF. |
| Phase 1 · P1 · `full` | 14 nguồn, gồm 11 nguồn P0 và 3 nguồn chuyên về AI | 74 | 49 | Bổ sung vai trò, phân loại, thông báo, thay đổi rủi ro và chuyển tiếp của hệ thống AI cho cả tổ chức và cá nhân. |
| Phase 1 · Chuẩn bị hiệu lực | 1 nguồn chờ hiệu lực, mã Z | 0 thêm | 0 thêm | Ghi nguồn, ngày, quan hệ sửa đổi, tình huống chuyển tiếp và điều kiện chặn bản cũ. |
| Phase 2 · Mở rộng | Chọn sau khi có kết quả Phase 1 | Chưa chốt | Chưa chốt | Mở rộng theo nghiệp vụ, ngành hoặc nhóm nghĩa vụ thương mại/thuế có nhu cầu, giữ cách truy xuất và kiểm chứng của Phase 1. |

Hai dòng đầu là **số lũy kế**. P0 và P1 là thứ tự giao việc trong cùng Phase 1. Toàn bộ danh mục có 15 văn bản. Tại mốc thiết kế, 12 văn bản gắn với các tiêu chí, 2 văn bản cung cấp chỉ dẫn tra cứu chế tài, 1 văn bản chờ áp dụng. Mỗi lượt chỉ hiện câu phù hợp với tư cách chủ thể, giai đoạn và dữ kiện đã khai.

**Phạm vi công khai.** Trang bắt đầu, trang phương pháp và PDF phải nêu cấu hình đang dùng, tư cách chủ thể, giai đoạn sản phẩm (`Chuẩn bị mở beta` hoặc `Đã có người dùng thật`), ngày đối chiếu và những nghĩa vụ chưa xét. Với bản lõi, hiện rõ “Chưa đánh giá phân loại và thông báo của hệ thống AI”. Với bản đầy đủ của Phase 1, vẫn phải nói rõ việc xác định rủi ro cao, trường hợp chuyển tiếp, nghĩa vụ đăng ký kinh doanh/thuế cho cá nhân hoặc nhóm nhỏ và nghĩa vụ riêng theo ngành cần rà soát. Nội dung về Luật An ninh dữ liệu 39/2026/QH16 được đánh dấu chờ hiệu lực, loại khỏi số đếm và việc cần làm hiện hành. Mốc 01/07/2027 buộc rà lại các quy tắc liên quan trước khi dùng phiên bản mới.

**Điểm tin cậy.** Đội kỹ thuật biểu diễn quy tắc pháp lý có kiểu trong Lean 4, chứng minh các tính chất `L1–L19` ghi ở SPEC (145 định lý công khai, 0 `sorry`/tiên đề tự thêm) và sinh bảng để trình duyệt dùng. Mỗi kết luận truy được tới dữ kiện, điều khoản và giới hạn đã mô hình hóa. Người rà pháp lý chịu trách nhiệm kiểm tra diễn giải; bản `vn-2026.12.18` đã được Công ty TNHH Luật Tân Sơn phê duyệt `118/118` dòng sổ rà ngày `2026-12-16`.

**Đơn vị của một lượt là một hoạt động xử lý cụ thể.** Ví dụ, một nhóm làm sản phẩm bằng vibe coding có thể lưu tài khoản người dùng trên BaaS đặt ở Singapore, gửi prompt người dùng tới API AI ở Mỹ và đồng thời ghi nhật ký/đo lường hành vi qua SDK bên thứ ba. Các luồng này có thể khác nhau về chủ thể, mục đích, mức độ nhạy cảm, bên nhận và ngoại lệ. Trộn chúng vào một điểm số chung có thể che mất nghĩa vụ. Người dùng hoàn thành một lượt, tải PDF rồi chọn “Đánh giá hoạt động khác”. Các lượt độc lập.

Các câu hỏi vượt ra ngoài một luồng đều có nhãn phạm vi. Nhóm S xác định phạm vi cổng, tín hiệu sự cố, tư cách chủ thể và giai đoạn người dùng thật. Nhóm H hỏi hệ thống thông tin tại Việt Nam. Nhóm A phân biệt vai trò đối với hệ thống AI. Nhóm E hỏi quy mô, loại hình và điều kiện miễn trừ của toàn chủ thể. Nhóm N hỏi dịch vụ đang cung cấp tại Việt Nam. Hồ sơ đánh giá tác động được xét ở cấp chủ thể và phải bao phủ hoạt động đang rà soát. Mỗi lượt mới không đồng nghĩa với một hồ sơ pháp lý mới.

### Ai sẽ dùng và để quyết định việc gì?

| Người dùng | Câu hỏi mở đầu | Kết quả hữu ích |
|---|---|---|
| Cá nhân làm sản phẩm bằng vibe coding (solo builder, sắp mở beta hoặc đã có người dùng thật) | Tôi vừa ghép app với BaaS và API AI nước ngoài, cuối tuần mở beta cho người dùng thật thì phải sửa gấp việc gì trước? | Tối đa ba việc cần chốt trước khi mở beta (hoặc làm ngay nếu đã có người dùng), tách rõ lỗi kỹ thuật/giao diện tự sửa được ngay khỏi mục pháp lý cần rà riêng hoặc lập hồ sơ. |
| Nhóm nhỏ 2–5 người (chưa lập pháp nhân, hộ kinh doanh hoặc startup siêu nhỏ) | Nhóm đã có vài trăm người dùng thật, chúng tôi có được miễn hồ sơ không hay vẫn dính nghĩa vụ chuyển dữ liệu và AI? | Phân định rõ phần miễn có điều kiện tại Điều 38, phần không được miễn (`XB01`, đồng ý, cloud, rủi ro AI), điều kiện làm mất miễn trừ (theo dõi hành vi/dữ liệu nhạy cảm) và phân công đầu mối trong nhóm. |
| Nhà sáng lập hoặc giám đốc vận hành doanh nghiệp | Sáng mai tôi giao việc gì cho ai? | Tối đa ba việc ưu tiên kèm người phụ trách gợi ý, sau đó là danh sách đầy đủ. |
| CTO hoặc kỹ sư phụ trách dữ liệu | Chúng tôi dùng cloud trong nước và gọi AI ở nước ngoài thì phải kiểm tra gì? | Tách vị trí lưu, bên nhận, nơi xử lý, mã hóa, phân quyền, hồ sơ và nghĩa vụ AI. |
| Pháp chế hoặc người phụ trách bảo vệ dữ liệu | Kết luận này dựa vào đâu và giới hạn ở điểm nào? | Đường dẫn văn bản, điều khoản, câu trả lời quyết định, ngoại lệ và phiên bản bộ quy tắc. |

### Phạm vi Phase 1

Phục vụ doanh nghiệp trong nước, hộ kinh doanh, cá nhân và nhóm nhỏ tại Việt Nam đang vận hành dịch vụ hoặc chuẩn bị mở beta cho người dùng thật. Ưu tiên sản phẩm phần mềm, SaaS, ứng dụng phát triển bằng vibe coding và đội kỹ thuật sử dụng dịch vụ BaaS, cloud hoặc AI bên ngoài. Mỗi lượt dùng một nhóm dữ liệu đủ đồng nhất và một vai trò xử lý dữ liệu cá nhân. Có thể thực hiện lượt riêng cho nghiệp vụ nội bộ (kể cả việc đưa dữ liệu vào công cụ AI trong lúc gỡ lỗi).

| Miền | Website kiểm tra | Ranh giới phải công bố |
|---|---|---|
| Dữ liệu số | Vai trò chủ sở hữu và chủ quản (gồm cả tổ chức và cá nhân), phân loại, quản trị, rủi ro, xóa hoặc thu hồi, luồng xuyên biên giới | Chủ thể tự đối chiếu danh mục. Trường hợp quan trọng, cốt lõi hoặc giao thoa được chuyển rà soát. |
| Dữ liệu cá nhân | Mục đích, quyền, đồng ý trước thu thập, bằng chứng đồng ý, bên xử lý, dữ liệu nhạy cảm (gồm theo dõi hành vi dùng dịch vụ trên mạng), nhân sự, hồ sơ và ngoại lệ Điều 38 cho doanh nghiệp nhỏ/siêu nhỏ và hộ kinh doanh | Chưa đánh giá hết mọi căn cứ xử lý, chất lượng hồ sơ, thời hạn thực hiện quyền hay quy định ngành. Không tự miễn `HS02–HS05` cho cá nhân hoặc nhóm chưa đăng ký hộ kinh doanh/doanh nghiệp; chuyển rà riêng. |
| Cloud, AI và chuyển dữ liệu | Mã hóa khi lưu và khi truyền, phân quyền (gồm kiểm soát truy cập BaaS/cloud), điều khoản cloud, rủi ro xử lý bằng AI, thông báo tự động, đánh giá hằng năm và ba đường chuyển xuyên biên giới | Chưa kết luận một nhà cung cấp được phép dùng. Dùng AI viết mã trên dữ liệu giả không kích hoạt nhánh AI. Bản đầy đủ hỏi thêm vai trò, tự phân loại, thông báo và phân loại lại hệ thống AI cho cả tổ chức và cá nhân; không tự cấp mức rủi ro. |
| An ninh mạng | Ứng cứu, cảnh báo, lưu tại Việt Nam, nhật ký thuộc diện và tín hiệu sự cố cho doanh nghiệp; định tuyến rà soát riêng (`AN07`, `HT03`) cho cá nhân và hộ kinh doanh cung cấp dịch vụ hoặc có hệ thống tại Việt Nam | Chưa kiểm toán hệ thống, phân cấp độ, kiểm tra giấy phép, xử lý sự cố thực tế hay thay mặt báo cáo cho cơ quan nhà nước. |

**Chế tài.** Chỉ hiển thị liên kết tra cứu Nghị định 330 hoặc 363 cho 5 tiêu chí có ánh xạ, đang ở trạng thái “Cần thực hiện” **và đang ở giai đoạn đã có người dùng thật (`LIVE`)**. Giải thích người dùng cần đối chiếu hành vi, thời điểm và ngoại lệ nào. Ở giai đoạn chuẩn bị mở beta (`PRE_BETA`) hoặc chưa rõ giai đoạn (`U`), không gắn liên kết chế tài. Không cộng số vi phạm hoặc tiền phạt.

Đưa các lĩnh vực ngân hàng, y tế, trẻ em, viễn thông chuyên biệt, hệ thống quan trọng về an ninh quốc gia, bí mật nhà nước, nghĩa vụ riêng của doanh nghiệp nước ngoài **cùng nghĩa vụ đăng ký kinh doanh/thành lập hộ kinh doanh hoặc doanh nghiệp, thuế, hóa đơn, trung gian thanh toán, bản quyền mã nguồn AI và giấy phép chuyên ngành (thương mại điện tử, mạng xã hội, trò chơi điện tử)** vào danh sách **phần chưa đánh giá**. Người dùng trong các trường hợp này vẫn có thể xem các tiêu chí chung nếu qua bước phạm vi; kết quả không bao quát phần ngoài phạm vi.

**Ngoài sản phẩm** gồm tài khoản, lịch sử, đồng bộ, tải hồ sơ lên, thu thập email, chatbot, LLM, chấm điểm phần trăm, so sánh nhà cung cấp, tự nộp hồ sơ, giám sát hạ tầng, quét mã nguồn/lỗ hổng tự động (SAST/DAST), kết nối trực tiếp tài khoản cloud/BaaS, cơ sở dữ liệu và trang quản trị. Tài liệu pháp lý và quy tắc được sửa trong kho mã rồi phát hành lại.

## 2. Hành trình và nội dung giao diện

### Màn hình bắt đầu

**Tiêu đề**  “Sản phẩm hoặc hoạt động của bạn cần làm gì để đáp ứng các yêu cầu về dữ liệu và an ninh mạng?”

**Mô tả**  “Dành cho doanh nghiệp, hộ kinh doanh, cá nhân và team nhỏ làm sản phẩm tại Việt Nam đã có người dùng thật hoặc sắp mở beta. Chọn một luồng dữ liệu, trả lời theo những gì bạn biết và tải danh sách việc cần làm kèm căn cứ pháp lý. Miễn phí, không cần đăng nhập.”

**Thông báo ngay cạnh nút bắt đầu**  “Câu trả lời được xử lý trong tab này. Tải lại trang sẽ làm mất phiên. Website không yêu cầu tên công ty, danh tính cá nhân, mã nguồn, khóa API, dữ liệu người dùng hoặc tài liệu nội bộ.” Có liên kết tới thông báo riêng tư mô tả cả nhật ký hạ tầng.

Hiển thị nút **Bắt đầu đánh giá**, ví dụ một luồng phù hợp (gồm cả ví dụ sản phẩm vibe coding sắp mở beta và doanh nghiệp SaaS), liên kết “Phạm vi và căn cứ”, ngày rà soát, phiên bản và giới hạn tự khai. Cho phép đọc cách kiểm chứng trước khi bắt đầu. Người dùng không phải xác nhận đã hiểu luật mới được vào.

### Chọn một luồng trước khi trả lời

Đặt bốn lựa chọn ở trang đầu, có ví dụ ngay dưới nút. “Nội dung gửi và nhận” gồm tệp tải lên, prompt gửi tới API AI, kết quả suy luận và nội dung người dùng nhập trong ứng dụng (nhắc tách khỏi bước dùng AI viết mã bằng dữ liệu giả). “Tài khoản và định danh” gồm tên, email đăng nhập/OAuth, số điện thoại, mã người dùng hoặc mã nhân viên trên dịch vụ auth/BaaS. “Nhật ký và đo sử dụng” gồm mã phiên, IP, thời điểm, thông tin thiết bị, báo lỗi và dữ liệu theo dõi hành vi từ công cụ phân tích. “Hoạt động khác” mở hướng dẫn chung (ví dụ email giao dịch, webhook hoặc luồng gỡ lỗi nội bộ). Có thể bỏ qua để dùng hướng dẫn chung. Đây là cách chọn ví dụ và nhãn báo cáo, tách khỏi 74 câu hỏi. Không lấy lựa chọn này để trả lời thay người dùng.

Nếu nhiều loại cùng có mặt, hiện hướng dẫn “Chọn một luồng trước. Sau khi tải báo cáo, hãy đánh giá luồng còn lại.” Không gom dữ kiện khác vai trò hoặc mục đích. Khi bắt đầu lượt khác phải xác nhận xóa phiên cũ, kể cả khi giữ nguyên sản phẩm. Không yêu cầu nhập tên nhà cung cấp, địa chỉ ứng dụng hoặc ví dụ dữ liệu thật.

### Màn hình câu hỏi

Mỗi bước là một nhóm ngắn có thể cuộn. Mỗi câu dùng nút chọn một đáp án, không chọn sẵn. Với câu dài có “Cách xác định” và ví dụ ngay tại chỗ (giải thích bằng cả ngữ cảnh doanh nghiệp lẫn stack vibe coding). Trên điện thoại, đặt một câu trên một hàng, không đặt các lựa chọn dài cạnh nhau. Hiển thị “Bước 3/7 · Dữ liệu cá nhân” và số câu còn thiếu trong bước. Không dự báo tổng số câu trước khi biết nhánh.

| Bước | Người dùng thực hiện | Hành vi quan trọng |
|---|---|---|
| 1 · Phạm vi | S01–S04. Xác nhận phạm vi, tín hiệu sự cố, tư cách chủ thể và giai đoạn người dùng thật. | Chưa đúng phạm vi (ý tưởng/dữ liệu giả chưa mở beta) thì dừng với hướng dẫn chuẩn bị. Có sự cố hoặc lộ khóa/rò rỉ dữ liệu thì cảnh báo ngay. |
| 2 · Dữ liệu | D01–D06. Xác định vai trò và nhóm dữ liệu số (cho cả tổ chức và cá nhân). | Chưa phân loại là một việc cần làm nếu thuộc diện. “Chưa rõ” là thiếu thông tin. |
| 3 · Dữ liệu cá nhân | P01–P14. Xác định khả năng nhận diện, vai trò, thu thập, đồng ý, quyền và chuyển giao nhạy cảm. | Nhắc dữ liệu theo dõi hành vi trên mạng ở P03 và ô đồng ý chọn sẵn do AI sinh ở P09. Nếu chỉ xử lý thay bên khác, hỏi thỏa thuận. |
| 4 · Quy mô và chủ thể | E01–E07. Kiểm tra loại hình, điều kiện loại trừ miễn trừ, hồ sơ và đầu mối. | Gắn nhãn “Toàn đơn vị / chủ thể”. Ẩn E01, E05 với hộ kinh doanh; ẩn E01, E03–E07 với cá nhân/nhóm chưa lập pháp nhân. Bỏ qua bước nếu không có câu hiện. |
| 5 · Cloud và AI | C01–C09, A01–A04, A13–A14. Bản đầy đủ thêm A05–A12 về hệ thống AI. | Ẩn A13–A14 khi `S04=PRE_BETA`. Làm rõ dùng AI viết mã trên dữ liệu giả không bật A01. Ở bản đầy đủ, cá nhân đóng gói sản phẩm AI dưới tên mình vẫn có thể là `VENDOR`. |
| 6 · Chuyển dữ liệu | X01–X07. Phân biệt lưu trữ (gồm BaaS/cloud), người nhận, nền tảng AI, ngoại lệ và hồ sơ. | Ẩn X04 với hộ kinh doanh và cá nhân (điểm b khoản 6 Điều 20 chỉ ghi cơ quan, tổ chức). Không dùng quốc tịch thương hiệu để suy kết quả. |
| 7 · Dịch vụ và hệ thống | N01–N08 cho dịch vụ, H01–H05 cho hệ thống và trách nhiệm tương ứng. | Với hộ kinh doanh và cá nhân, ẩn N02–N08 và H02–H05, chuyển sang rà riêng `AN07` (khi `N01=Y`) và `HT03` (khi `H01=Y`). Với doanh nghiệp ở `PRE_BETA`, ẩn N08. |

**Điều hướng.** “Quay lại” giữ đáp án còn liên quan. “Tiếp tục” đưa con trỏ tới câu đầu tiên còn trống nếu có. “Chưa rõ” là một câu trả lời hợp lệ. Khi sửa câu cha (kể cả `S03` hoặc `S04`) làm mất nhánh, xóa ngay dữ liệu nhánh và thông báo “Một số câu không còn phù hợp đã được bỏ khỏi lượt này.” Nếu bật lại, phải trả lời mới. Không giấu kết quả cũ dưới biểu mẫu đã sửa.

**Trường hợp khẩn.** Khi S02 là Có (kể cả lộ khóa truy cập, công khai nhầm cơ sở dữ liệu hay dán dữ liệu thật của người dùng beta vào công cụ AI), đặt ở đầu màn hình “Hãy kích hoạt xử lý sự cố, cô lập điểm lộ và báo ngay cho đầu mối an ninh, pháp chế (hoặc người chịu trách nhiệm chính của nhóm) của bạn. Đừng chờ hoàn thành khảo sát.” Mở hướng dẫn SC01 ngay tại chỗ. Không hỏi chi tiết sự cố. Không hiển thị đồng hồ đếm ngược chung.

### Rà soát, kết quả và PDF

Trước khi đánh giá, liệt kê các nhóm có thể mở để sửa, số câu “Chưa rõ” và mâu thuẫn nếu có. Nút **Xem kết quả** hoạt động khi đã trả lời tất cả câu hiện và hết mâu thuẫn. Ví dụ, nếu hộ kinh doanh hoặc doanh nghiệp nhỏ khai trực tiếp xử lý dữ liệu nhạy cảm ở `P03=Y` nhưng lại khai không trực tiếp xử lý dữ liệu nhạy cảm trên toàn đơn vị ở `E03=N`, chặn và giải thích cần sửa câu nào.

Kết quả được đọc từ trên xuống theo thứ tự sau.

1. **Phạm vi đã xét.** Tóm tắt tư cách chủ thể, giai đoạn (`Chuẩn bị mở beta` hoặc `Đã có người dùng thật`), vai trò, loại dữ liệu, cloud, AI, luồng chuyển và dịch vụ bằng nhãn tiếng Việt. Ghi rõ ngày, bản quy tắc và những phần chưa xét (gồm nghĩa vụ đăng ký kinh doanh, thuế, bản quyền mã AI đối với cá nhân/nhóm nhỏ).
2. **Việc nên làm trước** *(hoặc **Việc nên hoàn tất trước khi mở beta** khi `S04=PRE_BETA`)*. Tối đa ba việc, mỗi việc có hành động đầu tiên, chủ trì gợi ý và bằng chứng cần kiểm tra. Cảnh báo sự cố đứng đầu. Với cá nhân hoặc nhóm nhỏ chưa có phòng ban riêng, hiển thị một ghi chú hướng dẫn cách tự đảm nhiệm đầu việc kỹ thuật/sản phẩm và gom các mục “Cần rà soát riêng” đi hỏi cố vấn pháp lý. Thứ tự là đề xuất của sản phẩm.
3. **Các tiêu chí.** Hiển thị số lượng theo sáu trạng thái. Cho lọc theo chủ đề và trạng thái. Mỗi tiêu chí có “Vì sao?”, “Căn cứ”, “Làm gì tiếp?”, “Khi nào coi là xong?” và “Sửa câu trả lời”. Ở giai đoạn `PRE_BETA` hoặc chưa rõ `S04`, ẩn khung đối chiếu chế tài. Giữ nhóm ngoại lệ và tiêu chí không kích hoạt ở trạng thái thu gọn.
4. **Kết thúc.** “Tải PDF”, “Sửa câu trả lời”, “Xóa phiên”, “Đánh giá hoạt động khác”. Cảnh báo người dùng tự bảo quản tệp đã tải. Khởi tạo lượt khác phải xác nhận xóa lượt hiện tại.

| Nhãn hiện cho người dùng | Cách hiểu và hành vi |
|---|---|
| Cần thực hiện | Có việc được khai là còn thiếu (hoặc cần hoàn tất trước khi mở beta). Nêu bước sửa và cách kiểm tra lại. Không quy kết vi phạm hoặc trễ hạn. |
| Chưa đủ thông tin | Chỉ rõ câu nào cần xác minh, hỏi ai và xem tài liệu gì. Cho sửa trực tiếp. |
| Cần rà soát riêng | Có dấu hiệu cần chuyên môn, vướng ranh giới tư cách chủ thể (cá nhân/nhóm nhỏ) hoặc nằm ngoài phần có thể kết luận tự động. Nêu câu hỏi cụ thể mang đi rà soát. |
| Đã thực hiện theo tự khai | Chỉ xác nhận người dùng đã khai thực hiện điểm được hỏi. Cho xem bằng chứng nên giữ. |
| Có ngoại lệ theo tự khai | Nêu điều kiện, điều khoản và phạm vi hẹp của ngoại lệ. Nhắc những nghĩa vụ khác (như `XB01`) vẫn cần xét. |
| Không kích hoạt tiêu chí | Nêu yếu tố chưa xuất hiện trong lượt này. Không cộng vào số đã thực hiện. |

Nếu tất cả tiêu chí trong cấu hình đều không kích hoạt, hiển thị “Lượt này chưa xác định được tiêu chí phù hợp. Hãy kiểm tra lại phạm vi hoặc thử một hoạt động khác.” Nếu mọi dữ kiện sau bước phạm vi đều chưa rõ, gom các điểm chưa rõ theo câu gốc để người dùng có thể xử lý nhiều điểm cùng lúc. Không có trạng thái “tuân thủ tuyệt đối”.

### Biến kết quả thành việc có thể kiểm tra lại

Mỗi việc đang mở phải có lý do, hành động tiếp theo, vai trò phụ trách, tài liệu cần xem và điều kiện hoàn thành. Tách chỉ dẫn pháp lý, gợi ý vận hành và thời điểm rà lại. Các gợi ý về sao lưu, đào tạo, kiểm tra nội dung nhập AI, trao đổi với nhà cung cấp **cùng bốn gợi ý vận hành vibe coding** (tách dữ liệu thật khỏi công cụ AI viết mã, rà cấu hình mặc định như RLS/khóa/checkbox, kiểm kê SDK theo dõi hành vi, chốt người đứng tên tài khoản trong nhóm nhỏ) đều được ghi rõ là “Gợi ý vận hành”. Không tự đặt hạn theo ví dụ của công ty ABC. Không tải lên ảnh chụp, mã nguồn, hợp đồng hoặc biên bản.

**Ví dụ CL05.** Việc gửi email đề nghị nhà cung cấp sửa hợp đồng hoặc dùng điều khoản điện tử chuẩn của nền tảng BaaS nước ngoài chỉ là bước theo dõi/tự đối chiếu. Để tự khai đã thực hiện, người phụ trách cần đối chiếu điều khoản hoặc phụ lục đang có hiệu lực có nêu việc chấp hành pháp luật Việt Nam về bảo vệ dữ liệu cá nhân hay chưa. Khi chưa rõ cách hiểu, để “Chưa đủ thông tin” và hỏi pháp chế. Website chỉ tính lại từ câu trả lời đã sửa.

**Ví dụ AI08.** Khi sản phẩm đang ở `PRE_BETA`, hệ thống không hỏi `A13–A14` và đặt `AI08` ở “Cần rà soát riêng” để ghi mốc mở beta và lập lịch hằng năm. Ở `LIVE`, chưa tới kỳ đầu thì nhắc xác minh mốc và lập lịch; nếu kỳ cần hoàn thành mới chỉ lên lịch thì giữ “Cần thực hiện”.

**Hồ sơ.** Với doanh nghiệp và hộ kinh doanh thuộc diện, HS02 hướng dẫn đối chiếu báo cáo 10 và thông báo 02a; với mọi chủ thể thuộc diện chuyển xuyên biên giới (kể cả cá nhân và hộ kinh doanh), XB01 hướng dẫn báo cáo 09 và thông báo 01a cùng tài liệu kèm. Khi `S04=PRE_BETA`, biến thể hướng dẫn nêu rõ chưa phát sinh mốc 60 ngày cho tới ngày đầu xử lý hoặc chuyển dữ liệu người dùng thật, gợi ý rà kiến trúc trước khi ra mắt hoặc chuẩn bị sẵn hồ sơ. Với cá nhân/nhóm chưa lập pháp nhân (`S03=INDIV`), `HS02` chuyển rà riêng về tư cách đứng tên và đăng ký kinh doanh, không tự ra lệnh nộp. Với hồ sơ cũ đã tiếp nhận, hướng dẫn rà chuyển tiếp trước khi áp dụng bộ mẫu hiện tại. Không kết luận tự động về chất lượng hồ sơ hoặc số ngày còn lại. PDF tự đánh giá không phải hồ sơ nộp cơ quan nhà nước.

**Câu bắt buộc trên màn hình kết quả và trong PDF**

> Báo cáo dựa trên thông tin tự khai và các quy định đã được mô hình hóa tại phiên bản ghi trên báo cáo. Công cụ không xác minh mã nguồn, hạ tầng hay hồ sơ thực tế. Kết quả không thay thế chứng nhận, tư vấn hoặc thẩm định pháp lý chính thức.

## 3. Ví dụ nghiệm thu xuyên suốt

### Ca doanh nghiệp đang vận hành (`T01` · bảo toàn tương thích ngược bản 1.2)

Một công ty SaaS tại Việt Nam (`S03=ORG`, `S04=LIVE`) dùng cloud ở Việt Nam cho bộ phận hỗ trợ. Công ty chuyển nội dung có thể nhận diện khách hàng đến bên nhận và nền tảng AI ở Singapore. Công ty tự khai đã lưu nhóm dữ liệu thuộc diện tại Việt Nam. Hồ sơ xử lý đã gửi, hồ sơ chuyển chưa hoàn tất, chưa phân loại rủi ro xử lý dữ liệu cá nhân bằng AI, thiếu phân định trách nhiệm và nội dung chấp hành pháp luật Việt Nam trong hợp đồng cloud, chưa biết bản sao lưu có được mã hóa. Doanh nghiệp đã cung cấp thông tin đầu mối và khai đã thực hiện thủ tục áp dụng riêng cho hợp đồng cloud trong nước. Kỳ đánh giá hằng năm về dữ liệu cá nhân trong hệ thống AI được khai là chưa tới. Đã kiểm tra lịch sử nhật ký thuộc diện. Công ty triển khai hệ thống AI đã chạy từ trước 01/03/2026 và khai không làm tăng rủi ro. Công ty có cả vai trò chủ quản và vận hành hệ thống thuộc diện, đã bố trí nhân sự và lập hồ sơ đề xuất cấp độ.

**Kết quả chuẩn của T01 (bản 1.3)**

| Cấu hình | Cần thực hiện | Chưa đủ thông tin | Rà riêng | Đã làm theo tự khai | Ngoại lệ | Không kích hoạt | Tổng |
|---|---:|---:|---:|---:|---:|---:|---:|
| Lõi | 4 | 1 | 1 | 21 | 0 | 17 | 44 |
| Đầy đủ | 4 | 1 | 2 | 21 | 0 | 21 | 49 |

Toàn bộ 43 tiêu chí lõi và 48 tiêu chí đầy đủ của bản 1.2 giữ nguyên trạng thái; tiêu chí mới `AN07` ở trạng thái không kích hoạt. Ba ưu tiên theo thứ tự vẫn là `AI01`, `XB01`, `CL01`; liên kết chế tài giữ nguyên `XB01`.

Khi chọn “Vì sao?” tại `XB01`, người dùng thấy hai nhánh đã kích hoạt qua `X02` và `X03`, ngoại lệ đã được loại trừ theo `X04` và `X05`, tình trạng `X06`, điều khoản, mốc kiểm tra và bằng chứng. Đã lưu trong nước tại `AN03` không xóa việc cần làm ở `XB01`. Nếu `X06` đổi sang “Chưa rõ”, kết quả đó phải chuyển sang “Chưa đủ thông tin”.

### Ca cá nhân làm sản phẩm bằng vibe coding sắp mở beta (`T101`) và sau khi mở cho người dùng thật (`T102`)

Một cá nhân tại Việt Nam (`S03=INDIV`) dùng công cụ vibe coding dựng web app trợ lý học tập và **sắp mở beta cho người dùng thật** (`S04=PRE_BETA`). Ứng dụng lưu dữ liệu người dùng trên BaaS đặt ở Singapore (`C01=Y`, `X01=ABROAD`), gọi API LLM ở Mỹ (`A01=Y`, `X03=Y`) và phát hành tính năng AI dưới tên sản phẩm của mình (`A05=VENDOR`, `A06=NEW`, `A07=N`, `A09=NO`). Người làm sản phẩm chưa phân loại dữ liệu (`D02=UNSET`), biểu mẫu đăng ký có ô đồng ý đánh dấu sẵn và chưa lưu bằng chứng đồng ý (`P09=N`, `P10=N`), chưa xác nhận mã hóa bản sao lưu và chưa rà phân quyền theo hàng (`C02=N`, `C04=N`), chấp nhận điều khoản điện tử chuẩn của nền tảng cloud (`C05=Y`, `C06=N`, `C07=N`, `C08=N`, `C09=CHECK`), chưa có hồ sơ chuyển xuyên biên giới (`X06=MISSING`), mở dịch vụ cho người dùng Việt Nam (`N01=Y`) và không đặt máy chủ tại Việt Nam (`H01=N`).

**Kết quả chuẩn của T101 (`PRE_BETA`)**

| Cấu hình | Cần thực hiện | Chưa đủ thông tin | Rà riêng | Đã làm theo tự khai | Ngoại lệ | Không kích hoạt | Tổng |
|---|---:|---:|---:|---:|---:|---:|---:|
| Lõi | 11 | 0 | 6 | 7 | 0 | 20 | 44 |
| Đầy đủ | 12 | 0 | 6 | 7 | 0 | 24 | 49 |

- Ở bản đầy đủ, ba việc nên hoàn tất trước khi mở beta là `AI01`, `AI02`, `AI03` (bản lõi là `AI01`, `AI02`, `CL01`). Các mục `XB01`, `CN05`, `CN06`, `CL03`, `DL01` đều nằm trong danh sách cần thực hiện nhưng **không gắn tra cứu chế tài (`sanctionRefs=[]`)** vì đang ở `PRE_BETA`.
- Sáu mục chuyển rà riêng gồm `DL05` (chưa phân loại dữ liệu), `HS02` và `HS04` (ranh giới tư cách cá nhân chưa lập pháp nhân), `CL07` (vướng phạm vi thủ tục hợp đồng cloud), `AI08` (chưa đến kỳ hằng năm do chưa mở beta, ẩn `A13–A14`) và `AN07` (nghĩa vụ an ninh mạng của cá nhân cung cấp dịch vụ trực tuyến, ẩn `N02–N08`). `AN01–AN06` và `HT01–HT03` đều không kích hoạt.
- Khi chuyển sang **`T102`** (giữ nguyên cấu hình nhưng đổi `S04=LIVE` sau khi mở cho người dùng beta thật và chọn `A13=FIRST`), các số đếm giữ nguyên nhưng hệ thống gắn ngay 4 chỉ dẫn tra cứu chế tài `CN05`, `CN06`, `XB01`, `DL01`.

**Đối chứng hộ kinh doanh (`T103` và `T104`).** Một nhóm nhỏ đã đăng ký hộ kinh doanh (`S03=HOUSEHOLD`, `S04=LIVE`), chưa chạm 100.000 người dùng và không xử lý dữ liệu nhạy cảm (`T103`): được miễn có điều kiện `HS02=EXEMPT`, `HS04=EXEMPT`, nhưng vẫn phải làm `XB01=GAP` (gắn tra cứu chế tài `V`) và rà riêng `AN07=REVIEW`. Nếu nhóm bật sẵn công cụ theo dõi hành vi người dùng trên mạng khiến phát sinh dữ liệu nhạy cảm (`T104`, `P03=Y`, `E03=Y`), quyền miễn trừ mất ngay lập tức và `HS02`, `HS04` chuyển sang `GAP`.

### Ba lượt trên cùng một dịch vụ

- **T93** dùng nội dung chung đã xác minh không nhận diện người. `AI08` và `XB01` không kích hoạt cho luồng nội dung.
- **T94** mở tài khoản bằng email công việc, có bên nhận ngoài Việt Nam và còn thiếu hồ sơ chuyển theo dữ kiện của ca. `XB01` cần thực hiện. Không tự gán xử lý bằng AI.
- **T95** chưa biết nhật ký nhà cung cấp có thể liên kết với cá nhân hay không. `XB01` chưa đủ thông tin. `AN05` không kích hoạt do chủ thể khai không cung cấp dịch vụ thuộc diện.

Ba kết quả minh họa lý do phải tách từng luồng — áp dụng tương tự cho sản phẩm vibe coding (tách luồng prompt, tài khoản BaaS Auth, nhật ký/analytics và đánh giá riêng nếu nhóm từng dán dữ liệu thật của người dùng beta vào công cụ AI viết mã như ca `T110`). Không suy ngược kết luận của một lượt sang lượt còn lại.

## 4. Tiêu chí nghiệm thu sản phẩm

| ID | Điều kiện hoàn thành | Kiểm chứng |
|---|---|---|
| FR01 | Từ trang đầu vào được khảo sát, không đăng nhập hoặc cung cấp danh tính. S01 không đạt (kể cả dự án dữ liệu giả chưa mở beta) thì có hướng dẫn và không cấp báo cáo. | T03, T04 và thử trực tiếp |
| FR02 | Chỉ hiện câu liên quan, đường quay lại ổn định, không tái sử dụng đáp án ẩn (kể cả khi đổi S03 hoặc S04). | T05–T10, QA31–QA32 và bài sửa nhánh |
| FR03 | Chưa trả lời, chưa rõ, mâu thuẫn và ngoài phạm vi cho hành vi riêng. | T31–T34, T42, T49, T108, T115–T116 |
| FR04 | Mỗi tiêu chí có đúng một trạng thái và đường giải thích tới nguồn. Không xuất số phần trăm hay xác nhận tuân thủ chung. | 81 tổ hợp logic và 120 ca chuẩn (118 báo cáo, 2 ca dừng phạm vi) cho mỗi cấu hình |
| FR05 | Ngoại lệ không lan sang nghĩa vụ khác. Hai hồ sơ, hai chế độ dữ liệu và thời hạn có thể phân biệt được. | T12–T24, T26–T27, T37–T39, T45–T50, T103–T107 |
| FR06 | Sự cố hiện chỉ dẫn tức thì (kể cả lộ khóa/dữ liệu trong vibe coding). Khi thông tin chưa đầy đủ, vẫn chỉ ra mục có thể xác minh độc lập. | T30, T40, T44, T110 |
| FR07 | Chọn một vấn đề bất kỳ để xem điều khoản, căn cứ tự khai, bước sửa, chủ trì và minh chứng gợi ý. | Soát 44 thẻ bản lõi và 49 thẻ bản đầy đủ và kiểm thử liên kết |
| FR08 | Tải PDF thực sự bằng một thao tác trên trình duyệt hỗ trợ. Kết quả, nhãn chủ thể/giai đoạn, thứ tự và căn cứ khớp giao diện. | Đối chiếu T01, T19, T34, T42, T101, T102 và bản dài |
| FR09 | Câu trả lời không đi qua mạng, URL hoặc lưu trữ bền. Xóa phiên làm mất cả kết quả cũ. | Kiểm thử mạng, bộ nhớ trình duyệt và quay lại |
| FR10 | Phiên bản chưa duyệt, hỏng, hết hạn hoặc bị thu hồi không thể phát hành báo cáo hiện hành. | Kiểm thử bản phát hành và đồng hồ |
| FR11 | Từ trang đầu đọc được nguồn, lịch sử thay đổi, giới hạn chứng minh, chính sách riêng tư và đầu mối báo lỗi. | Rà thủ công trên máy tính và điện thoại |
| FR12 | Bản lõi chỉ dùng 11 nguồn cho đánh giá và tra cứu. Bản đầy đủ có thêm 3 nguồn AI. Không rò câu hỏi hay tiêu chí chỉ có ở bản kia. | So hai cấu hình trên T01, T51–T68, T101, T111–T112 |
| FR13 | Hiện tra cứu chế tài đúng mã, đúng trạng thái `GAP` và chỉ khi `S04=LIVE`. Không kết luận vi phạm, tính phạt hoặc thay đổi thứ tự ưu tiên. | T01, T101–T103, T116, sửa X06 và QA16 |
| FR14 | Người dùng nhận biết tư cách chủ thể, giai đoạn, phạm vi hệ thống, vai trò AI và trường hợp cần rà soát riêng. | T51–T68, T101–T120, so màn hình và PDF |
| FR15 | Không dùng quy định chưa hiệu lực. Chặn bản cũ qua mốc chuyển tiếp nếu chưa có phiên bản đã duyệt tương ứng. | B01–B20 và QA17–QA19 |
| FR16 | Chuyển giữa bốn nhóm luồng không mang theo dữ liệu đã nhập. Chọn ví dụ không tự quyết định nghĩa vụ. | T93–T95 và QA21 |
| FR17 | Nhận ra điều khoản còn thiếu ngay cả khi phần bảo mật hợp đồng đạt. Hiển thị riêng thủ tục, thông tin đầu mối và giới hạn. | T69–T74, T99–T100 |
| FR18 | Tách đánh giá hằng năm, rủi ro xử lý và phân loại hệ thống. Chưa đến kỳ hoặc đang ở `PRE_BETA` không báo thiếu. | T75–T81, T101, T113 |
| FR19 | Phân biệt chuyển giao nhạy cảm, lưu trữ và chuyển xuyên biên giới. Chưa rõ phạm vi phải có đường rà riêng. | T82–T87, T98 |
| FR20 | Có cấu hình lưu không tự động xác nhận lịch sử. Ở `PRE_BETA` ẩn câu lịch sử và giữ kiểm tra cấu hình cho doanh nghiệp. | T88–T92, T113–T114 |
| FR21 | Thẻ mở và PDF có chủ trì, căn cứ, bước tiếp theo, minh chứng, điều kiện hoàn thành và giới hạn. Báo cáo không yêu cầu nhập bằng chứng. | T01, T48, T84, T88, T101, QA26 |
| FR22 | Hai bộ hồ sơ có đúng chỉ dẫn và mốc tính riêng. Tài liệu nội bộ và gợi ý vận hành không xuất hiện trong căn cứ luật. | T18, T19, T23, T48, T97, T99, T101, QA27–QA28 |
| FR23 | Hỗ trợ đủ ba nhóm chủ thể (`ORG`, `HOUSEHOLD`, `INDIV`) sau cổng `S01`; giữ nguyên 100% kết quả doanh nghiệp khi `S03=ORG, S04=LIVE` và chặn đúng phạm vi dự án dữ liệu giả chưa mở beta. | T01–T100, T101–T109, T115, QA30–QA31, L16 |
| FR24 | Áp đúng chế độ miễn có điều kiện khoản 3 Điều 38 cho hộ kinh doanh và hủy miễn trừ khi phát sinh dữ liệu nhạy cảm/theo dõi hành vi, 100.000 chủ thể hoặc bán dịch vụ xử lý dữ liệu; không tự miễn cá nhân chưa lập pháp nhân và không lan miễn trừ sang `XB01`. | T103–T108, T117–T119, QA33, L17 |
| FR25 | Phân biệt rõ `PRE_BETA` và `LIVE` trên giao diện, kết quả và PDF: ẩn câu hậu vận hành (`A13–A14`, `N08`), hiện biến thể trước ra mắt và không gắn tra cứu chế tài `V`/`W` khi chưa xác nhận `LIVE`. | T101–T102, T113–T114, T116, QA32, L9, L18 |
| FR26 | Tách ranh giới nghĩa vụ dịch vụ mạng (`AN07`) và hệ thống (`HT03`) cho cá nhân/hộ kinh doanh; tách dùng AI viết mã với dùng AI xử lý dữ liệu người dùng; gợi ý vận hành vibe coding không thay đổi kết quả. | T109–T112, T120, QA34–QA35, L15, L17 |

## 5. Mục tiêu đo được và điều kiện mở công khai

Các ngưỡng dưới đây là mục tiêu nghiệm thu đề xuất. Chưa có số liệu người dùng thực.

- Trong thử nghiệm có người quan sát với ít nhất 15 người thuộc hai khối (tối thiểu 6 cá nhân hoặc đại diện nhóm nhỏ làm sản phẩm bằng vibe coding đang sắp mở beta hoặc đã có người dùng thật và 9 người thuộc ba vai trò doanh nghiệp), ít nhất 12 người tự hoàn tất kịch bản được giao trong 10 phút, không cần người hướng dẫn diễn giải câu hỏi. Ít nhất 12 người tìm đúng căn cứ, nêu được việc tiếp theo và không hiểu nhầm dùng AI viết mã thành AI xử lý dữ liệu người dùng hay suy diễn miễn trừ Điều 38 sang `XB01`. Nếu ai hiểu là chứng nhận, sửa câu chữ và thử lại.
- Dùng hồ sơ giả. Ghi thời gian, số lần cần trợ giúp và lỗi hiểu bằng phiếu tổng hợp, không lưu đáp án sản phẩm hoặc doanh nghiệp. Không gắn công cụ theo dõi vào website công khai.
- 100% kết quả có mã, giải thích, nguồn có đường dẫn, ít nhất một hành động và bằng chứng gợi ý. Toàn bộ 120 ca chuẩn phải khớp. Không có yêu cầu mạng phát sinh từ trả lời, đánh giá hay tạo PDF sau khi ứng dụng sẵn sàng.
- Chủ nội dung pháp lý duyệt từng diễn giải (gồm cả nhánh `S03`, `S04`, hộ kinh doanh, cá nhân và `AN07`), ngoại lệ, câu hỏi, mẫu kết quả và điều khoản còn hiệu lực. Người phụ trách kỹ thuật xác nhận kiểm chứng Lean 4 (`L1–L19`) và bản dùng trên web khớp nhau. Chủ website xác nhận cách xử lý nhật ký, nhà cung cấp, thời hạn lưu và nghĩa vụ của chính website.

**Quyết định phát hành.** Có thể triển khai và thử nội bộ ngay với dữ liệu giả. Bản nội dung đính kèm mang trạng thái dự thảo. Nếu chưa hoàn thành một trong các kiểm tra pháp lý, riêng tư và kỹ thuật, chỉ cho xem nội bộ kèm nhãn “Bản thử nghiệm”. Khi xác nhận quy tắc sai có thể ảnh hưởng kết quả, dừng cấp báo cáo theo bản đó, công bố các mã bị ảnh hưởng và hướng dẫn tự đánh giá lại.

## 6. Điều kiện chuyển sang Phase 2

Hoàn tất luồng Phase 1 cho cả hai cấu hình trên cả hai khối người dùng (doanh nghiệp và cá nhân/nhóm nhỏ vibe coding), kiểm chứng mô hình, duyệt nguồn, kiểm thử PDF và riêng tư, thử với người dùng, phân công cập nhật Z. Đo câu hỏi hay bị hiểu sai, vấn đề thường phải chuyển chuyên gia và hoạt động nào phải tách thành nhiều lượt bằng các buổi thử có đồng ý. Không mở theo dõi hành vi trên website để lấy các số liệu này.

Chọn phạm vi kế tiếp theo tần suất nhu cầu, hậu quả nếu bỏ sót, khả năng diễn đạt bằng câu hỏi đơn giản và mức sẵn sàng của người duyệt. Ví dụ có thể xem xét nghĩa vụ theo ngành hoặc nhóm nghĩa vụ thương mại/đăng ký kinh doanh/thương mại điện tử cho sản phẩm độc lập có thu phí. Mỗi phần mới phải có quyết định ADR riêng, danh sách phần loại trừ, kiểm thử hồi quy với Phase 1 và chi phí duy trì dự kiến. Chưa chốt danh sách ngành, ngày giao hay thay đổi kiến trúc cho Phase 2.

## 7. Tài liệu đi kèm

Đội triển khai dùng [SPEC 1.4](SPEC-Tuan-thu-so.md) để xây giao diện, bộ suy luận, kiểm thử và quy trình phát hành. [ADR-001](adr/ADR-001.md) chốt 15 nguồn pháp lý và hai giai đoạn; [ADR-002](adr/ADR-002.md) chốt mở rộng sang cá nhân, hộ kinh doanh và nhóm nhỏ làm sản phẩm bằng vibe coding; [ADR-003](adr/ADR-003.md), [ADR-004](adr/ADR-004.md) và [ADR-005](adr/ADR-005.md) chốt định vị đại chúng, hợp đồng v4 chống mâu thuẫn và lớp giao diện Focus Canvas + Phiếu nhận diện thực tế. Bộ dữ liệu hiện hành chứa đầy đủ lựa chọn, điều kiện hiện, nội dung hướng dẫn, nguồn và hành động. Hai PDF mẫu `fixtures/Bao-cao-mau.pdf` (`T01`) và `fixtures/Bao-cao-mau-T101.pdf` (`T101` `PRE_BETA`) đã được sinh lại theo bố cục hiện hành; ứng dụng còn hiển thị sẵn báo cáo mẫu `T103` cho hộ kinh doanh. Các tệp `data/abc-34.csv` và `data/abc-34.json` đối chiếu bảng kiểm đào tạo với phạm vi sản phẩm. Tệp `data/legal-review.csv` (118 dòng, `118/118` đã duyệt) cho phép rà từng liên kết giữa tiêu chí và căn cứ. Thay đổi kết luận phải cập nhật đồng thời bản quy tắc, ca kiểm thử và lịch sử phát hành.
