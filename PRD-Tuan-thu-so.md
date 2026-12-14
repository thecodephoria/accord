# PRD · Website tự đánh giá tuân thủ cho doanh nghiệp công nghệ Việt Nam

**Phiên bản 1.2 · 13/12/2026 · Đã chốt phạm vi · Nội dung pháp lý chờ duyệt**  
**Tên làm việc**  Tự đánh giá tuân thủ số  
**Đầu ra**  Một website tiếng Việt, sử dụng miễn phí, chạy trong trình duyệt và tải được báo cáo PDF.

> Sau một lượt, người phụ trách phải giải thích được việc nào cần làm trước, dữ kiện nào dẫn đến kết quả, căn cứ ở đâu và bằng chứng nào cần kiểm tra. Nếu câu trả lời chưa đủ, công cụ chỉ ra đúng điều cần hỏi lại.

## Điểm mới của bản 1.2

**Câu hỏi sản phẩm quan trọng nhất** là sau khi nhận báo cáo, người phụ trách có thể kiểm tra ngay tài liệu nào và nhận biết khi nào đã sửa xong. Bản 1.2 thêm tám câu hỏi theo nhánh và năm tiêu chí. Trạng thái của mỗi tiêu chí chỉ phản ánh việc được hỏi. Không hiện số phần trăm hoặc nhãn “Đã tuân thủ” cho một công ty, hợp đồng, dịch vụ hay hệ thống AI.

| Tình huống | Hành vi người dùng cần thấy |
|---|---|
| Cùng một dịch vụ có nhiều loại dữ liệu | Tách nội dung, tài khoản và nhật ký. Đánh giá từng hoạt động độc lập. |
| Hợp đồng cloud có điều khoản bảo mật nhưng thiếu nội dung khác | Tách CL04 về vai trò và bảo mật, CL05 về pháp luật Việt Nam, CL06 về cung cấp đầu mối, CL07 về thủ tục. |
| AI xử lý dữ liệu cá nhân | AI08 hỏi kỳ đánh giá tuân thủ riêng với phân loại rủi ro xử lý AI01 và phân loại hệ thống AI03. |
| Có dữ liệu nhạy cảm | CN10 hỏi riêng có chuyển giao hay chưa và biện pháp bảo vệ. Chuyển giao trong nước vẫn có thể cần xem xét. |
| Hệ thống mới đã thiết lập thời gian lưu nhật ký | AN05 nêu rõ giới hạn của phần lịch sử thực tế đã kiểm tra. |

Bảng kiểm ABC gồm 34 mục, được đối chiếu tại Phụ lục F của SPEC. Hai mục có kiểm tra trực tiếp, 16 mục được xét một phần, 12 mục là gợi ý vận hành, 4 mục ngoài phần tự động. Không cộng 34 vào số tiêu chí của website.

## 1. Quyết định sản phẩm

**[ADR-001](ADR-001.md) đã chốt hai giai đoạn.** Phase 1 phục vụ doanh nghiệp công nghệ Việt Nam cần biết việc nào phải kiểm tra trong một luồng dữ liệu. Phase 2 mở rộng sau khi có phản hồi và đánh giá độ bao phủ.

| Phạm vi | Văn bản | Câu hỏi | Tiêu chí | Kết quả phải giao |
|---|---|---:|---:|---|
| Phase 1 · P0 · `core` | 11 nguồn, gồm 9 nguồn lập tiêu chí và 2 nguồn tra cứu chế tài | 64 | 43 | Đánh giá một hoạt động, tra cứu căn cứ, xếp việc và xuất PDF. Bao gồm đánh giá hằng năm khi AI xử lý dữ liệu cá nhân. |
| Phase 1 · P1 · `full` | 14 nguồn, gồm 11 nguồn P0 và 3 nguồn chuyên về AI | 72 | 48 | Bổ sung vai trò, phân loại, thông báo, thay đổi rủi ro và chuyển tiếp của hệ thống AI. |
| Phase 1 · Chuẩn bị hiệu lực | 1 nguồn chờ hiệu lực, mã Z | 0 thêm | 0 thêm | Ghi nguồn, ngày, quan hệ sửa đổi, tình huống chuyển tiếp và điều kiện chặn bản cũ. |
| Phase 2 · Mở rộng | Chọn sau khi có kết quả Phase 1 | Chưa chốt | Chưa chốt | Mở rộng theo nghiệp vụ và ngành có nhu cầu, giữ cách truy xuất và kiểm chứng của Phase 1. |

Hai dòng đầu là **số lũy kế**. P0 và P1 là thứ tự giao việc trong cùng Phase 1. Toàn bộ danh mục có 15 văn bản. Tại mốc thiết kế, 12 văn bản gắn với các tiêu chí, 2 văn bản cung cấp chỉ dẫn tra cứu chế tài, 1 văn bản chờ áp dụng. Mỗi lượt chỉ hiện câu phù hợp với dữ kiện đã khai.

**Phạm vi công khai.** Trang bắt đầu, trang phương pháp và PDF phải nêu cấu hình đang dùng, ngày đối chiếu và những nghĩa vụ chưa xét. Với bản lõi, hiện rõ “Chưa đánh giá phân loại và thông báo của hệ thống AI”. Với bản đầy đủ của Phase 1, vẫn phải nói rõ việc xác định rủi ro cao, trường hợp chuyển tiếp và nghĩa vụ riêng theo ngành cần rà soát. Nội dung về Luật An ninh dữ liệu 39/2026/QH16 được đánh dấu chờ hiệu lực, loại khỏi số đếm và việc cần làm hiện hành. Mốc 01/07/2027 buộc rà lại các quy tắc liên quan trước khi dùng phiên bản mới.

**Điểm tin cậy.** Đội kỹ thuật biểu diễn quy tắc pháp lý có kiểu trong Lean 4, chứng minh các tính chất ghi ở SPEC và sinh bảng để trình duyệt dùng. Mỗi kết luận truy được tới dữ kiện, điều khoản và giới hạn đã mô hình hóa. Người rà pháp lý chịu trách nhiệm kiểm tra diễn giải. Gói này cung cấp thiết kế và ca chuẩn để lập trình, chưa có mã Lean đã kiểm chứng.

**Đơn vị của một lượt là một hoạt động xử lý cụ thể.** Ví dụ, doanh nghiệp có thể dùng cloud lưu hồ sơ nhân viên và đồng thời gửi yêu cầu hỗ trợ khách hàng sang AI ở nước ngoài. Hai hoạt động có thể khác nhau về chủ thể, mục đích, vai trò, bên nhận và ngoại lệ. Trộn chúng vào một điểm số công ty có thể che mất nghĩa vụ. Người dùng hoàn thành một lượt, tải PDF rồi chọn “Đánh giá hoạt động khác”. Các lượt độc lập.

Các câu hỏi vượt ra ngoài một luồng đều có nhãn phạm vi. Nhóm H hỏi hệ thống thông tin. Nhóm A phân biệt vai trò đối với hệ thống AI. Nhóm E hỏi quy mô và hoạt động của toàn doanh nghiệp. Nhóm N hỏi dịch vụ đang cung cấp tại Việt Nam. Hồ sơ đánh giá tác động được xét ở cấp doanh nghiệp và phải bao phủ hoạt động đang rà soát. Mỗi lượt mới không đồng nghĩa với một hồ sơ pháp lý mới.

### Ai sẽ dùng và để quyết định việc gì?

| Người dùng | Câu hỏi mở đầu | Kết quả hữu ích |
|---|---|---|
| Nhà sáng lập hoặc giám đốc vận hành | Sáng mai tôi giao việc gì cho ai? | Tối đa ba việc ưu tiên kèm người phụ trách gợi ý, sau đó là danh sách đầy đủ. |
| CTO hoặc kỹ sư phụ trách dữ liệu | Chúng tôi dùng cloud trong nước và gọi AI ở nước ngoài thì phải kiểm tra gì? | Tách vị trí lưu, bên nhận, nơi xử lý, mã hóa, hồ sơ và nghĩa vụ AI. |
| Pháp chế hoặc người phụ trách bảo vệ dữ liệu | Kết luận này dựa vào đâu và giới hạn ở điểm nào? | Đường dẫn văn bản, điều khoản, câu trả lời quyết định, ngoại lệ và phiên bản bộ quy tắc. |

### Phạm vi Phase 1

Phục vụ doanh nghiệp trong nước tại Việt Nam đang vận hành một dịch vụ hoặc quy trình. Ưu tiên phần mềm, SaaS và đội kỹ thuật sử dụng nhà cung cấp bên ngoài. Mỗi lượt dùng một nhóm dữ liệu đủ đồng nhất và một vai trò xử lý dữ liệu cá nhân. Có thể thực hiện lượt riêng cho nghiệp vụ nội bộ.

| Miền | Website kiểm tra | Ranh giới phải công bố |
|---|---|---|
| Dữ liệu số | Vai trò chủ sở hữu và chủ quản, phân loại, quản trị, rủi ro, xóa hoặc thu hồi, luồng xuyên biên giới | Doanh nghiệp tự đối chiếu danh mục. Trường hợp quan trọng, cốt lõi hoặc giao thoa được chuyển rà soát. |
| Dữ liệu cá nhân | Mục đích, quyền, đồng ý khi thu thập, bên xử lý, dữ liệu nhạy cảm, nhân sự, hồ sơ và ngoại lệ | Chưa đánh giá hết mọi căn cứ xử lý, chất lượng hồ sơ, thời hạn thực hiện quyền hoặc quy định ngành. |
| Cloud, AI và chuyển dữ liệu | Mã hóa khi lưu và khi truyền, phân quyền, điều khoản cloud, rủi ro xử lý bằng AI, thông báo tự động và ba đường chuyển | Chưa kết luận một nhà cung cấp được phép dùng. Bản đầy đủ hỏi thêm về vai trò, tự phân loại, thông báo và phân loại lại. Không tự cấp mức rủi ro cho hệ thống AI. |
| An ninh mạng | Ứng cứu, cảnh báo, lưu tại Việt Nam, nhật ký thuộc diện và tín hiệu sự cố. Tách chủ quản, đơn vị vận hành, nhân sự, hồ sơ đề xuất cấp độ và chuyển tiếp | Chưa kiểm toán hệ thống, phân cấp độ, kiểm tra giấy phép, xử lý sự cố thực tế hay thay mặt báo cáo cho cơ quan nhà nước. |

**Chế tài.** Chỉ hiển thị liên kết tra cứu Nghị định 330 hoặc 363 cho 5 tiêu chí có ánh xạ và đang ở trạng thái “Cần thực hiện”. Giải thích người dùng cần đối chiếu hành vi, thời điểm và ngoại lệ nào. Không cộng số vi phạm hoặc tiền phạt.

Đưa các lĩnh vực ngân hàng, y tế, trẻ em, viễn thông chuyên biệt, hệ thống quan trọng về an ninh quốc gia, bí mật nhà nước và nghĩa vụ riêng của doanh nghiệp nước ngoài vào danh sách **phần chưa đánh giá**. Người dùng trong ngành đặc thù có thể xem các tiêu chí chung nếu qua bước phạm vi. Kết quả không bao quát ngành của họ.

**Ngoài sản phẩm** gồm tài khoản, lịch sử, đồng bộ, tải hồ sơ lên, thu thập email, chatbot, LLM, chấm điểm phần trăm, so sánh nhà cung cấp, tự nộp hồ sơ, giám sát hạ tầng, cơ sở dữ liệu và trang quản trị. Tài liệu pháp lý và quy tắc được sửa trong kho mã rồi phát hành lại.

## 2. Hành trình và nội dung giao diện

### Màn hình bắt đầu

**Tiêu đề**  “Hoạt động của bạn cần làm gì để đáp ứng các yêu cầu về dữ liệu và an ninh mạng?”

**Mô tả**  “Chọn một hoạt động, trả lời theo những gì bạn biết và tải danh sách việc cần làm kèm căn cứ pháp lý. Miễn phí, không cần đăng nhập.”

**Thông báo ngay cạnh nút bắt đầu**  “Câu trả lời được xử lý trong tab này. Tải lại trang sẽ làm mất phiên. Website không yêu cầu tên công ty, dữ liệu khách hàng hoặc tài liệu nội bộ.” Có liên kết tới thông báo riêng tư mô tả cả nhật ký hạ tầng.

Hiển thị nút **Bắt đầu đánh giá**, ví dụ một luồng phù hợp, liên kết “Phạm vi và căn cứ”, ngày rà soát, phiên bản và giới hạn tự khai. Cho phép đọc cách kiểm chứng trước khi bắt đầu. Người dùng không phải xác nhận đã hiểu luật mới được vào.

### Chọn một luồng trước khi trả lời

Đặt bốn lựa chọn ở trang đầu, có ví dụ ngay dưới nút. “Nội dung gửi và nhận” gồm tệp, prompt, kết quả suy luận. “Tài khoản và định danh” gồm tên, email công việc, mã nhân viên. “Nhật ký và đo sử dụng” gồm mã phiên, IP, thời điểm, thông tin thiết bị. “Hoạt động khác” mở hướng dẫn chung. Có thể bỏ qua để dùng hướng dẫn chung. Đây là cách chọn ví dụ và nhãn báo cáo, tách khỏi 72 câu hỏi. Không lấy lựa chọn này để trả lời thay doanh nghiệp.

Nếu nhiều loại cùng có mặt, hiện hướng dẫn “Chọn một luồng trước. Sau khi tải báo cáo, hãy đánh giá luồng còn lại.” Không gom dữ kiện khác vai trò hoặc mục đích. Khi bắt đầu lượt khác phải xác nhận xóa phiên cũ, kể cả khi giữ nguyên dịch vụ. Không yêu cầu nhập tên nhà cung cấp hoặc ví dụ dữ liệu thật.

### Màn hình câu hỏi

Mỗi bước là một nhóm ngắn có thể cuộn. Mỗi câu dùng nút chọn một đáp án, không chọn sẵn. Với câu dài có “Cách xác định” và ví dụ ngay tại chỗ. Trên điện thoại, đặt một câu trên một hàng, không đặt các lựa chọn dài cạnh nhau. Hiển thị “Bước 3/7 · Dữ liệu cá nhân” và số câu còn thiếu trong bước. Không dự báo tổng số câu trước khi biết nhánh.

| Bước | Người dùng thực hiện | Hành vi quan trọng |
|---|---|---|
| 1 · Phạm vi | S01–S02. Chọn một hoạt động đã vận hành. | Chưa đúng phạm vi thì dừng với hướng dẫn. Có sự cố thì hiển thị cảnh báo ngay. |
| 2 · Dữ liệu | D01–D06. Xác định vai trò và nhóm dữ liệu số. | Chưa phân loại là một việc cần làm nếu thuộc diện. “Chưa rõ” là thiếu thông tin. |
| 3 · Dữ liệu cá nhân | P01–P14. Xác định khả năng nhận diện, vai trò, thu thập, quyền và chuyển giao nhạy cảm. | Nếu chỉ xử lý thay bên khác, hỏi thỏa thuận. Không mặc định đó là bên kiểm soát. |
| 4 · Doanh nghiệp | E01–E07. Kiểm tra điều kiện, ngoại lệ, hồ sơ và đầu mối. | Gắn nhãn “Toàn doanh nghiệp”. Bỏ qua bước nếu không có câu hiện. |
| 5 · Cloud và AI | C01–C09, A01–A04, A13–A14. Bản đầy đủ thêm A05–A12 về hệ thống AI. | Ở bản đầy đủ, kể cả khi không có dữ liệu cá nhân, A01 vẫn có thể mở nhánh hệ thống AI. Phân biệt bên cung cấp, triển khai và người chỉ dùng kết quả. |
| 6 · Chuyển dữ liệu | X01–X07. Phân biệt lưu trữ, người nhận, nền tảng, ngoại lệ và hồ sơ. | Không dùng quốc tịch thương hiệu để suy ra kết quả. Hiện nhắc tách luồng hỗn hợp. |
| 7 · Dịch vụ và hệ thống | N01–N08 cho dịch vụ, H01–H05 cho hệ thống và trách nhiệm tương ứng. | Hỏi H01 độc lập với N01. Dùng cloud cho nội bộ không tự động làm phát sinh vai trò cung cấp dịch vụ. |

**Điều hướng.** “Quay lại” giữ đáp án còn liên quan. “Tiếp tục” đưa con trỏ tới câu đầu tiên còn trống nếu có. “Chưa rõ” là một câu trả lời hợp lệ. Khi sửa câu cha làm mất nhánh, xóa ngay dữ liệu nhánh và thông báo “Một số câu không còn phù hợp đã được bỏ khỏi lượt này.” Nếu bật lại, phải trả lời mới. Không giấu kết quả cũ dưới biểu mẫu đã sửa.

**Trường hợp khẩn.** Khi S02 là Có, đặt ở đầu màn hình “Hãy kích hoạt quy trình ứng cứu và báo ngay cho đầu mối an ninh, pháp chế của bạn. Đừng chờ hoàn thành khảo sát.” Mở hướng dẫn SC01 ngay tại chỗ. Không hỏi chi tiết sự cố. Không hiển thị đồng hồ đếm ngược chung.

### Rà soát, kết quả và PDF

Trước khi đánh giá, liệt kê các nhóm có thể mở để sửa, số câu “Chưa rõ” và mâu thuẫn nếu có. Nút **Xem kết quả** hoạt động khi đã trả lời tất cả câu hiện và hết mâu thuẫn. Ví dụ, nếu người dùng vừa khai chỉ lưu hồ sơ nhân viên vừa khai dùng AI với chính dữ liệu đó, giải thích vì sao cần tách hoạt động hoặc sửa câu trả lời.

Kết quả được đọc từ trên xuống theo thứ tự sau.

1. **Phạm vi đã xét.** Tóm tắt vai trò, loại dữ liệu, cloud, AI, luồng chuyển và dịch vụ bằng nhãn tiếng Việt. Ghi rõ ngày, bản quy tắc và những phần chưa xét.
2. **Việc nên làm trước.** Tối đa ba việc, mỗi việc có hành động đầu tiên, chủ trì gợi ý và bằng chứng cần kiểm tra. Cảnh báo sự cố đứng đầu. Thứ tự là đề xuất của sản phẩm.
3. **Các tiêu chí.** Hiển thị số lượng theo sáu trạng thái. Cho lọc theo chủ đề và trạng thái. Mỗi tiêu chí có “Vì sao?”, “Căn cứ”, “Làm gì tiếp?”, “Khi nào coi là xong?” và “Sửa câu trả lời”. Giữ nhóm ngoại lệ và tiêu chí không kích hoạt ở trạng thái thu gọn.
4. **Kết thúc.** “Tải PDF”, “Sửa câu trả lời”, “Xóa phiên”, “Đánh giá hoạt động khác”. Cảnh báo người dùng tự bảo quản tệp đã tải. Khởi tạo lượt khác phải xác nhận xóa lượt hiện tại.

| Nhãn hiện cho người dùng | Cách hiểu và hành vi |
|---|---|
| Cần thực hiện | Có việc được khai là còn thiếu. Nêu bước sửa và cách kiểm tra lại. Không quy kết vi phạm hoặc trễ hạn. |
| Chưa đủ thông tin | Chỉ rõ câu nào cần xác minh, hỏi ai và xem tài liệu gì. Cho sửa trực tiếp. |
| Cần rà soát riêng | Có dấu hiệu cần chuyên môn hoặc nằm ngoài phần có thể kết luận tự động. Nêu câu hỏi cụ thể mang đi rà soát. |
| Đã thực hiện theo tự khai | Chỉ xác nhận người dùng đã khai thực hiện điểm được hỏi. Cho xem bằng chứng nên giữ. |
| Có ngoại lệ theo tự khai | Nêu điều kiện, điều khoản và phạm vi hẹp của ngoại lệ. Nhắc những nghĩa vụ khác vẫn cần xét. |
| Không kích hoạt tiêu chí | Nêu yếu tố chưa xuất hiện trong lượt này. Không cộng vào số đã thực hiện. |

Nếu tất cả tiêu chí trong cấu hình đều không kích hoạt, hiển thị “Lượt này chưa xác định được tiêu chí phù hợp. Hãy kiểm tra lại phạm vi hoặc thử một hoạt động khác.” Nếu mọi dữ kiện sau bước phạm vi đều chưa rõ, gom các điểm chưa rõ theo câu gốc để người dùng có thể xử lý nhiều điểm cùng lúc. Không có trạng thái “tuân thủ tuyệt đối”.

### Biến kết quả thành việc có thể kiểm tra lại

Mỗi việc đang mở phải có lý do, hành động tiếp theo, vai trò phụ trách, tài liệu cần xem và điều kiện hoàn thành. Tách chỉ dẫn pháp lý, gợi ý vận hành và thời điểm rà lại. Các gợi ý về sao lưu, đào tạo, kiểm tra nội dung nhập AI hoặc trao đổi với nhà cung cấp được ghi rõ là gợi ý. Không tự đặt hạn theo ví dụ của công ty ABC. Không tải lên ảnh chụp, hợp đồng hoặc biên bản.

**Ví dụ CL05.** Việc gửi email đề nghị nhà cung cấp sửa hợp đồng chỉ là bước theo dõi. Để tự khai đã thực hiện, người phụ trách cần đối chiếu điều khoản đang có hiệu lực. Khi chưa rõ cách hiểu, để “Chưa đủ thông tin” và hỏi pháp chế. Website chỉ tính lại từ câu trả lời đã sửa.

**Ví dụ AI08.** Chưa tới kỳ đầu thì hiển thị lời nhắc xác minh mốc và lập lịch, tránh suy ra trễ hạn. Nếu một kỳ cần hoàn thành mới chỉ được lên lịch, giữ trạng thái “Cần thực hiện”. Khi đã thực hiện đánh giá vẫn hiển thị riêng các thiếu sót được khai ở tiêu chí khác.

**Hồ sơ.** Với tổ chức thuộc diện, HS02 hướng dẫn đối chiếu báo cáo 10 và thông báo 02a, XB01 hướng dẫn báo cáo 09 và thông báo 01a cùng tài liệu kèm. Hiện từng mốc đầu riêng, phân biệt lập, giữ sẵn, gửi, tiếp nhận và thẩm định. Với hồ sơ cũ đã tiếp nhận, hướng dẫn rà chuyển tiếp trước khi áp dụng bộ mẫu hiện tại. Không kết luận tự động về chất lượng hồ sơ hoặc số ngày còn lại. PDF tự đánh giá không phải hồ sơ nộp cơ quan nhà nước.

**Câu bắt buộc trên màn hình kết quả và trong PDF**

> Báo cáo dựa trên thông tin tự khai và các quy định đã được mô hình hóa tại phiên bản ghi trên báo cáo. Công cụ không xác minh hồ sơ thực tế. Kết quả không thay thế chứng nhận, tư vấn hoặc thẩm định pháp lý chính thức.

## 3. Ví dụ nghiệm thu xuyên suốt

Một công ty SaaS dùng cloud ở Việt Nam cho bộ phận hỗ trợ. Công ty chuyển nội dung có thể nhận diện khách hàng đến bên nhận và nền tảng AI ở Singapore. Công ty tự khai đã lưu nhóm dữ liệu thuộc diện tại Việt Nam. Hồ sơ xử lý đã gửi, hồ sơ chuyển chưa hoàn tất, chưa phân loại rủi ro xử lý dữ liệu cá nhân bằng AI, thiếu phân định trách nhiệm và nội dung chấp hành pháp luật Việt Nam trong hợp đồng cloud, chưa biết bản sao lưu có được mã hóa. Doanh nghiệp đã cung cấp thông tin đầu mối và khai đã thực hiện thủ tục áp dụng riêng cho hợp đồng cloud trong nước. Kỳ đánh giá hằng năm về dữ liệu cá nhân trong hệ thống AI được khai là chưa tới. Đã kiểm tra lịch sử nhật ký thuộc diện. Công ty triển khai hệ thống AI đã chạy từ trước 01/03/2026 và khai không làm tăng rủi ro. Công ty có cả vai trò chủ quản và vận hành hệ thống thuộc diện, đã bố trí nhân sự và lập hồ sơ đề xuất cấp độ.

**Kết quả chuẩn của T01**

| Cấu hình | Cần thực hiện | Chưa đủ thông tin | Rà riêng | Đã làm theo tự khai | Ngoại lệ | Không kích hoạt | Tổng |
|---|---:|---:|---:|---:|---:|---:|---:|
| Lõi | 4 | 1 | 1 | 21 | 0 | 16 | 43 |
| Đầy đủ | 4 | 1 | 2 | 21 | 0 | 20 | 48 |

Ba ưu tiên theo thứ tự là AI01, XB01, CL01. Hai việc về hợp đồng CL04, CL05 vẫn hiển thị. AI08 cần rà lại kỳ đầu. Bản đầy đủ thêm AI07 để đối chiếu chuyển tiếp của hệ thống. CL06 và CL07 đã được khai thực hiện.

Khi chọn “Vì sao?” tại XB01, người dùng thấy hai nhánh đã kích hoạt qua X02 và X03, ngoại lệ đã được loại trừ theo X04 và X05, tình trạng X06, điều khoản, mốc kiểm tra và bằng chứng. Đã lưu trong nước tại AN03 không xóa việc cần làm ở XB01. Nếu X06 đổi sang “Chưa rõ”, kết quả đó phải chuyển sang “Chưa đủ thông tin”.

### Ba lượt trên cùng một dịch vụ

- **T93** dùng nội dung chung đã xác minh không nhận diện người. AI08 và XB01 không kích hoạt cho luồng nội dung.
- **T94** mở tài khoản bằng email công việc, có bên nhận ngoài Việt Nam và còn thiếu hồ sơ chuyển theo dữ kiện của ca. XB01 cần thực hiện. Không tự gán xử lý bằng AI.
- **T95** chưa biết nhật ký nhà cung cấp có thể liên kết với cá nhân hay không. XB01 chưa đủ thông tin. AN05 không kích hoạt do doanh nghiệp khai không cung cấp dịch vụ thuộc diện.

Ba kết quả minh họa lý do phải tách từng luồng. Không suy ngược kết luận của một lượt sang hai lượt còn lại.

## 4. Tiêu chí nghiệm thu sản phẩm

| ID | Điều kiện hoàn thành | Kiểm chứng |
|---|---|---|
| FR01 | Từ trang đầu vào được khảo sát, không đăng nhập hoặc cung cấp danh tính. S01 không đạt thì có hướng dẫn và không cấp báo cáo. | T03, T04 và thử trực tiếp |
| FR02 | Chỉ hiện câu liên quan, đường quay lại ổn định, không tái sử dụng đáp án ẩn. | T05–T10 và bài sửa nhánh |
| FR03 | Chưa trả lời, chưa rõ, mâu thuẫn và ngoài phạm vi cho hành vi riêng. | T31–T34, T42, T49 |
| FR04 | Mỗi tiêu chí có đúng một trạng thái và đường giải thích tới nguồn. Không xuất số phần trăm hay xác nhận tuân thủ chung. | 81 tổ hợp logic và 94 lượt sinh báo cáo cho mỗi cấu hình |
| FR05 | Ngoại lệ không lan sang nghĩa vụ khác. Hai hồ sơ, hai chế độ dữ liệu và thời hạn có thể phân biệt được. | T12–T24, T26–T27, T37–T39, T45–T50 |
| FR06 | Sự cố hiện chỉ dẫn tức thì. Khi thông tin chưa đầy đủ, vẫn chỉ ra mục có thể xác minh độc lập. | T30, T40, T44 |
| FR07 | Chọn một vấn đề bất kỳ để xem điều khoản, căn cứ tự khai, bước sửa, chủ trì và minh chứng gợi ý. | Soát 43 thẻ bản lõi và 48 thẻ bản đầy đủ và kiểm thử liên kết |
| FR08 | Tải PDF thực sự bằng một thao tác trên trình duyệt hỗ trợ. Kết quả, thứ tự và căn cứ khớp giao diện. | Đối chiếu T01, T19, T34, T42 và bản dài |
| FR09 | Câu trả lời không đi qua mạng, URL hoặc lưu trữ bền. Xóa phiên làm mất cả kết quả cũ. | Kiểm thử mạng, bộ nhớ trình duyệt và quay lại |
| FR10 | Phiên bản chưa duyệt, hỏng, hết hạn hoặc bị thu hồi không thể phát hành báo cáo hiện hành. | Kiểm thử bản phát hành và đồng hồ |
| FR11 | Từ trang đầu đọc được nguồn, lịch sử thay đổi, giới hạn chứng minh, chính sách riêng tư và đầu mối báo lỗi. | Rà thủ công trên máy tính và điện thoại |
| FR12 | Bản lõi chỉ dùng 11 nguồn cho đánh giá và tra cứu. Bản đầy đủ có thêm 3 nguồn AI. Không rò câu hỏi hay tiêu chí chỉ có ở bản kia. | So hai cấu hình trên T01 và T51–T68 |
| FR13 | Hiện tra cứu chế tài đúng mã, đúng trạng thái. Không kết luận vi phạm, tính phạt hoặc thay đổi thứ tự ưu tiên. | T01, sửa X06 và QA16 |
| FR14 | Người dùng nhận biết phạm vi hệ thống, vai trò AI và trường hợp cần rà soát riêng. | T51–T68, so màn hình và PDF |
| FR15 | Không dùng quy định chưa hiệu lực. Chặn bản cũ qua mốc chuyển tiếp nếu chưa có phiên bản đã duyệt tương ứng. | B01–B20 và QA17–QA19 |
| FR16 | Chuyển giữa ba luồng không mang theo dữ liệu đã nhập. Chọn ví dụ không tự quyết định nghĩa vụ. | T93–T95 và QA21 |
| FR17 | Nhận ra điều khoản còn thiếu ngay cả khi phần bảo mật hợp đồng đạt. Hiển thị riêng thủ tục, thông tin đầu mối và giới hạn. | T69–T74, T99–T100 |
| FR18 | Tách đánh giá hằng năm, rủi ro xử lý và phân loại hệ thống. Chưa đến kỳ không báo thiếu. | T75–T81 |
| FR19 | Phân biệt chuyển giao nhạy cảm, lưu trữ và chuyển xuyên biên giới. Chưa rõ phạm vi phải có đường rà riêng. | T82–T87, T98 |
| FR20 | Có cấu hình lưu không tự động xác nhận lịch sử. Chỉ kiểm tra đúng loại nhật ký. | T88–T92 |
| FR21 | Thẻ mở và PDF có chủ trì, căn cứ, bước tiếp theo, minh chứng, điều kiện hoàn thành và giới hạn. Báo cáo không yêu cầu nhập bằng chứng. | T01, T48, T84, T88, QA26 |
| FR22 | Hai bộ hồ sơ có đúng chỉ dẫn và mốc tính riêng. Tài liệu nội bộ không xuất hiện trong căn cứ luật. | T18, T19, T23, T48, T97, T99, QA27 |

## 5. Mục tiêu đo được và điều kiện mở công khai

Các ngưỡng dưới đây là mục tiêu nghiệm thu đề xuất. Chưa có số liệu người dùng thực.

- Trong thử nghiệm có người quan sát với 10 người thuộc ba nhóm trên, ít nhất 8 người tự hoàn tất kịch bản được giao trong 10 phút, không cần người hướng dẫn diễn giải câu hỏi. Ít nhất 8 người tìm đúng căn cứ và nêu được việc tiếp theo. Nếu ai hiểu là chứng nhận, sửa câu chữ và thử lại.
- Dùng hồ sơ giả. Ghi thời gian, số lần cần trợ giúp và lỗi hiểu bằng phiếu tổng hợp, không lưu đáp án doanh nghiệp. Không gắn công cụ theo dõi vào website công khai.
- 100% kết quả có mã, giải thích, nguồn có đường dẫn, ít nhất một hành động và bằng chứng gợi ý. Toàn bộ ca chuẩn phải khớp. Không có yêu cầu mạng phát sinh từ trả lời, đánh giá hay tạo PDF sau khi ứng dụng sẵn sàng.
- Chủ nội dung pháp lý duyệt từng diễn giải, ngoại lệ, câu hỏi, mẫu kết quả và điều khoản còn hiệu lực. Người phụ trách kỹ thuật xác nhận kiểm chứng Lean 4 và bản dùng trên web khớp nhau. Chủ website xác nhận cách xử lý nhật ký, nhà cung cấp, thời hạn lưu và nghĩa vụ của chính website.

**Quyết định phát hành.** Có thể triển khai và thử nội bộ ngay với dữ liệu giả. Bản nội dung đính kèm mang trạng thái dự thảo. Nếu chưa hoàn thành một trong các kiểm tra pháp lý, riêng tư và kỹ thuật, chỉ cho xem nội bộ kèm nhãn “Bản thử nghiệm”. Khi xác nhận quy tắc sai có thể ảnh hưởng kết quả, dừng cấp báo cáo theo bản đó, công bố các mã bị ảnh hưởng và hướng dẫn tự đánh giá lại.

## 6. Điều kiện chuyển sang Phase 2

Hoàn tất luồng Phase 1 cho cả hai cấu hình, kiểm chứng mô hình, duyệt nguồn, kiểm thử PDF và riêng tư, thử với người dùng, phân công cập nhật Z. Đo câu hỏi hay bị hiểu sai, vấn đề thường phải chuyển chuyên gia và hoạt động nào phải tách thành nhiều lượt bằng các buổi thử có đồng ý. Không mở theo dõi hành vi trên website để lấy các số liệu này.

Chọn phạm vi kế tiếp theo tần suất nhu cầu, hậu quả nếu bỏ sót, khả năng diễn đạt bằng câu hỏi đơn giản và mức sẵn sàng của người duyệt. Ví dụ có thể xem xét nghĩa vụ theo ngành hoặc hoạt động chưa được đánh giá. Mỗi phần mới phải có quyết định riêng, danh sách phần loại trừ, kiểm thử hồi quy với Phase 1 và chi phí duy trì dự kiến. Chưa chốt danh sách ngành, ngày giao hay thay đổi kiến trúc cho Phase 2.

## 7. Tài liệu đi kèm

Đội triển khai dùng đặc tả kỹ thuật để xây giao diện, bộ suy luận, kiểm thử và quy trình phát hành. Tệp danh mục trong gói bàn giao chứa đầy đủ lựa chọn, điều kiện hiện, nội dung hướng dẫn, nguồn và hành động. PDF mẫu thể hiện ca T01 trên cấu hình đầy đủ với dữ liệu giả định. Danh mục 15 nguồn có trong ADR-001 và Phụ lục A của SPEC. Các tệp `data/abc-34.csv` và `data/abc-34.json` đối chiếu bảng kiểm đào tạo với phạm vi sản phẩm. Tệp `data/legal-review.csv` cho phép rà từng liên kết giữa tiêu chí và căn cứ. Thay đổi kết luận phải cập nhật đồng thời bản quy tắc, ca kiểm thử và lịch sử phát hành.
