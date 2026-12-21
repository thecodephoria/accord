# Văn bản giao diện (UI Text) — Tuân thủ số

Nguồn: `web/src/ui/copy.ts`

## `brand`
- `name`: Tuân thủ số
- `homeAria`: Tuân thủ số — Về trang chủ
- `partnerLeft`: Qoreveil
- `partnerRight`: Luật Tân Sơn
- `partnerAria`: Qoreveil hợp tác cùng Công ty TNHH Luật Tân Sơn
- `skipToMain`: Chuyển tới nội dung chính
- `loading`: Đang chuẩn bị bảng đánh giá…

## `nav`
- `ariaMain`: Điều hướng chính
- `ariaFooter`: Liên kết chân trang
- `items`:
  - `scope`: Phạm vi & Pháp lý
  - `privacy`: Quyền riêng tư
  - `about`: Giới thiệu & Minh bạch
  - `contact`: Liên hệ

## `sessionBar`
- `pausedPrefix`: Đang tạm dừng
- `resumeBtn`: Quay lại khảo sát
- `resumeSummaryBtn`: Quay lại rà soát
- `resumeResultBtn`: Quay lại kết quả
- `expiryWarn`: Phiên sẽ tự đóng trong dưới 15 phút nữa. Hãy tải PDF để lưu kết quả.

## `home`
- `eyebrow`: Tự rà soát pháp lý dữ liệu
- `headline`: Tự kiểm tra nghĩa vụ pháp lý về dữ liệu trong 10 phút.
- `subtitle`: Rà soát dữ liệu số, dữ liệu cá nhân, AI và an ninh mạng theo luật Việt Nam.
- `facts`:
  - **Phù hợp**: Hộ kinh doanh, SME ngoài ngành IT và doanh nghiệp lớn
  - **Riêng tư**: Miễn phí · Không đăng nhập · Tự xóa khi đóng tab
  - **Kết quả**: 3 việc ưu tiên, điều khoản luật và tệp PDF A4
- `flowHeading`: Chọn 1 hoạt động để rà soát
- `flowSub`: Mỗi lượt rà 1 hoạt động. Có nhiều hoạt động, tải PDF rồi rà tiếp.
- `flowGroupAria`: Chọn một hoạt động dữ liệu để bắt đầu
- `startCta`: Bắt đầu rà soát
- `selectedPrefix`: Đang chọn:
- `journeyAria`: Ba bước thực hiện
- `journey`:
  1. **Chọn 1 hoạt động**: Bắt đầu từ nhóm dữ liệu dùng thường xuyên nhất.
  2. **Trả lời câu phù hợp**: Chỉ hiện các câu khớp với quy mô và cách làm của bạn.
  3. **Nhận việc ưu tiên & PDF A4**: Xem 3 việc nên làm trước, căn cứ luật và tải báo cáo.

## `survey`
- `steps`:
  1. Bối cảnh đơn vị
  2. Quản lý dữ liệu
  3. Dữ liệu cá nhân
  4. Quy mô & miễn trừ
  5. Đám mây & AI
  6. Chuyển ra nước ngoài
  7. Dịch vụ & hệ thống
- `rulerAria`: Thước tiến độ từng bước và từng câu hỏi
- `rulerTitle`: Tiến độ khảo sát
- `mobileDrawerAria`: Chuyển nhanh giữa các bước
- `jumpMissing(pos)`: `Tới câu ${pos} chưa chọn`
- `jumpReady`: Đã trả lời đủ · Tiếp tục
- `branchTag`: Mở thêm từ câu trên
- `helpToggle`: Ví dụ & giải thích
- `missingField`: Chọn một phương án.
- `missingBanner(count)`: `Còn ${count} câu chưa chọn bên dưới.`
- `backBtn`: Quay lại
- `nextBtn`: Tiếp tục
- `nextToAiBtn`: Tiếp sang Trí tuệ nhân tạo
- `step5CloudLabel`: 5a · Dịch vụ đám mây
- `step5AiLabel`: 5b · Trí tuệ nhân tạo
- `reviewBtn`: Rà soát lại
- `randomResultBtn`: [DEV] Điền mẫu ngẫu nhiên
- `restartBtn`: Đánh giá hoạt động khác
- `resetConfirmText`: Xóa câu trả lời hiện tại để rà soát hoạt động khác?
- `resetCancel`: Giữ lại
- `resetConfirmOk`: Xóa và làm mới
- `branchDroppedMsg`: Đã ẩn các câu không còn phù hợp.
- `branchAddedMsg(count, inStep?)`:
  - `Đã mở thêm ${inStep} câu ở đây (và ${count - inStep} câu ở bước sau).`
  - `Đã mở thêm ${count} câu phù hợp.`
- `clearedOptionMsg`: Đã bỏ 1 lựa chọn ở bước sau để bạn chọn lại cho khớp.
- `lockedOptionReasonCloud`: Lựa chọn tạm khóa vì bạn đang chọn không dùng đám mây ở Bước 5.
- `lockedOptionSwitchCloudBtn`: Đổi thành Có dùng đám mây
- `switchedToCloudNotice`: Đã đổi sang Có dùng đám mây. Hãy trả lời nhanh các câu mới mở rồi tiếp tục.
- `urgentInlineTitle`: Xử lý sự cố ngay, không chờ xong khảo sát
- `urgentInlineBody`: Khoanh vùng nơi lộ thông tin, thu hồi quyền hoặc khóa đang bị lộ và báo ngay cho người phụ trách.
- `urgentReminderText`: Đang có dấu hiệu sự cố khẩn (SC01) ở Bước 1.
- `urgentReminderToggle`: Hướng dẫn xử lý ngay
- `outOfScopeTitleN`: Hoạt động ngoài phạm vi rà soát
- `outOfScopeTitleU`: Chưa rõ phạm vi áp dụng
- `outOfScopeBody`: Xác định rõ đơn vị vận hành, nhóm người dùng và 1 hoạt động dữ liệu cụ thể rồi bắt đầu lại.
- `outOfScopeEditBtn`: Sửa câu hỏi đầu tiên

## `summary`
- `title`: Rà soát câu trả lời
- `lead`: Kiểm tra nhanh lựa chọn từng bước trước khi xem kết quả và tải PDF A4.
- `meta(answered, unknown)`: `${answered} câu đã trả lời · ${unknown} câu "Chưa rõ"`
- `readyStatus`: Sẵn sàng đối chiếu
- `readyStatusDetail`:  · đã đủ câu cần thiết
- `revisitTag`: Nên xem lại
- `editBtn`: Sửa
- `backBtn`: Quay lại khảo sát
- `viewResultsBtn`: Xem kết quả rà soát

## `results`
- `title`: Kết quả tự rà soát
- `lead`: Phân loại theo 6 trạng thái gắn điều khoản luật. Không chấm điểm phần trăm tuân thủ.
- `editBtn`: Sửa câu trả lời
- `countsAria`: Số lượng nghĩa vụ theo 6 trạng thái
- `attentionHeading`: Điểm cần chú ý ngay
- `urgentCardHeading`: Cảnh báo sự cố khẩn cần xử lý ngay
- `urgentCardBtn`: Xem chi tiết mục sự cố
- `unknownHeading(count)`: `Câu đang chọn "Chưa rõ" (${count} mục thiếu thông tin)`
- `unknownAffectedPrefix`: Ảnh hưởng tới:
- `unknownFixBtn`: Sửa câu này
- `emptyNaNote`: Chưa phát sinh nghĩa vụ nào cho lượt này. Hãy kiểm tra lại câu trả lời hoặc thử hoạt động khác.
- `scopeDetailsSummary`: Hồ sơ đã xét & phạm vi chưa đánh giá
- `scopeProfileHeading`: Thông tin hoạt động đã xét
- `scopeExcludedHeading`: Nội dung chưa đánh giá trong công cụ này
- `prioritiesNote`: Gợi ý thứ tự dễ bắt tay vào làm, không phải thời hạn xử phạt.
- `priorityRank(idx)`: `Ưu tiên ${idx + 1}`
- `priorityOwnerLabel`: Phụ trách:
- `priorityDetailBtn`: Xem chi tiết
- `detailsHeading`: Chi tiết từng nghĩa vụ
- `filterActionable`: Cần xử lý
- `filterAll`: Tất cả mục
- `filterTopicLabel`: Lĩnh vực
- `filterStatusLabel`: Trạng thái
- `filterAllOption`: Tất cả
- `clearFilterBtn`: Xóa lọc
- `expandAllBtn`: Mở tất cả
- `collapseAllBtn`: Thu gọn
- `shownCount(shown, total)`: `Hiển thị ${shown}/${total} nghĩa vụ`
- `emptyFilter`: Không có mục nào khớp bộ lọc đang chọn.
- `ruleWhy`: Vì sao có kết luận này
- `ruleCites`: Căn cứ pháp lý
- `ruleSanction`: Điều khoản xử phạt tham khảo
- `ruleActionGap`: Việc cần làm và minh chứng nên lưu
- `ruleActionOk`: Minh chứng nên giữ lại
- `ruleActionOther`: Điểm cần kiểm tra và minh chứng
- `ruleOwner`: Phụ trách:
- `ruleEvidence`: Minh chứng nên giữ:
- `ruleKeepEvidencePrefix`: Giữ lại minh chứng:
- `ruleDoneWhen`: Khi nào coi là xong
- `ruleDossier`: Hồ sơ cần đối chiếu
- `ruleTips`: Gợi ý thực hành
- `ruleNote`: Lưu ý thêm
- `ruleEditSummary`: Chỉnh câu trả lời liên quan
- `ruleUnknownPrefix`: `Nếu kiểm tra lại thấy còn thiếu, hãy tham khảo hướng dẫn sau. `
- `ruleCodePrefix`: Mã đối chiếu
- `topics`:
  - `SC`: Sự cố khẩn
  - `DL`: Dữ liệu số
  - `CN`: Dữ liệu cá nhân
  - `HS`: Hồ sơ & tổ chức
  - `CL`: Đám mây
  - `AI`: Trí tuệ nhân tạo
  - `XB`: Chuyển ra nước ngoài
  - `AN`: An ninh mạng
  - `HT`: Hệ thống thông tin

## `export`
- `title`: Lưu báo cáo kết quả
- `downloadPdf`: Tải báo cáo PDF A4
- `downloadMd`: Tải bản văn bản (.md)
- `openPdf`: Mở tệp PDF
- `printPdf`: In báo cáo
- `creatingPdf`: Đang tạo tệp PDF trên máy bạn…
- `createdPdf`: Đã tạo PDF A4. Nếu máy không tự tải, bấm "Mở tệp PDF" trong 1 phút.
- `pdfExpired`: Liên kết tạm đã hết hạn. Bấm tải lại bất cứ lúc nào.
- `pdfError`: Chưa tạo được PDF lúc này. Hãy thử lại hoặc chọn "In báo cáo".
- `pdfPopupError`: Trình duyệt không tự tải. Bấm "Mở tệp PDF" để lưu.
- `retryPdf`: Thử tải lại PDF
- `creatingMd`: Đang tạo tệp văn bản…
- `createdMd(name)`: `Đã tạo tệp ${name}.`
- `mdError`: Chưa tạo được tệp văn bản. Hãy thử lại.
- `previewSummary(count)`: `Xem trước nội dung tệp PDF (${count} nghĩa vụ)`
- `securityNote`: Nên tải PDF trước khi rà hoạt động khác. Xóa phiên trên web không xóa tệp đã lưu trên máy.

## `scopePage`
- `eyebrow`: Căn cứ đối chiếu
- `title`: Phạm vi & Pháp lý
- `lead`: 14 văn bản luật đang áp dụng, 1 văn bản sắp có hiệu lực và cách đọc 6 trạng thái kết quả.
- `lawsHeading`: Văn bản pháp luật đang đối chiếu
- `filterAria`: Lọc nhóm văn bản pháp lý
- `colTitle`: Văn bản pháp lý
- `colGroup`: Nhóm
- `colDate`: Hiệu lực
- `colLink`: Văn bản gốc
- `openSource`: Xem văn bản
- `pendingSource`: Thông tin công bố
- `statusesHeading`: Cách đọc 6 trạng thái kết quả
- `statusesLead`: Mỗi nghĩa vụ trả về 1 trong 6 trạng thái kèm điều khoản luật. Không chấm điểm % hay cấp nhãn "Đã tuân thủ".
- `statusDescriptions`:
  - `GAP`: Còn thiếu theo tự khai — cần làm ngay hoặc hoàn thiện trước khi ra mắt.
  - `REVIEW`: Cần người có chuyên môn hoặc luật sư rà lại tình huống thực tế.
  - `UNKNOWN`: Chưa đủ thông tin vì còn câu chọn "Chưa rõ". Bấm sửa ngay trên trang kết quả.
  - `OK`: Ghi nhận tự khai đã có kèm minh chứng nên lưu. Không phải chứng nhận tuân thủ.
  - `EXEMPT`: Thuộc diện miễn trừ hẹp theo quy mô; các nghĩa vụ còn lại vẫn áp dụng.
  - `NA`: Chưa phát sinh với hoạt động dữ liệu đang xét.
- `excludedHeading`: Phần công cụ chưa đánh giá
- `zGateHeading`: Luật An ninh dữ liệu 39/2026/QH16
- `lawGroups`:
  - `ALL`: Tất cả
  - `PERSONAL`: Dữ liệu cá nhân
  - `DATA`: Dữ liệu số
  - `CYBER`: An ninh mạng
  - `AI`: Trí tuệ nhân tạo
  - `SANCTION`: Tra cứu xử phạt
  - `PENDING`: Chờ hiệu lực

## `privacyPage`
- `eyebrow`: Cam kết kỹ thuật
- `title`: Quyền riêng tư
- `lead`: Câu trả lời và tệp PDF chỉ xử lý trên thiết bị của bạn, không gửi về máy chủ.
- `pillars`:
  - **Không tài khoản, không dữ liệu thật**: Không cần đăng nhập; không phải nhập tên công ty, mã số thuế hay danh sách khách hàng.
  - **Chỉ chạy trên máy bạn, tự xóa sạch**: Câu trả lời tự xóa khi đóng tab, tải lại trang hoặc sau 8 giờ. Không lưu vết trên trình duyệt.
  - **Bạn toàn quyền giữ tệp tải về**: Báo cáo PDF tạo ngay tại máy. Hệ thống phát trang không bao giờ nhận đáp án khảo sát.
- `tableHeading`: Thông tin nằm ở đâu và khi nào xóa
- `tableHeaders`: Loại thông tin | Nơi xử lý | Thời điểm xóa & ranh giới
- `lifecycleRows`:
  - Câu trả lời & kết quả | Ngay trên tab trình duyệt đang mở. | Tự xóa khi bấm làm mới, tải lại, đóng tab hoặc sau 8 giờ.
  - Tệp PDF A4 & văn bản | Tạo trực tiếp trên thiết bị của bạn. | Tệp tải về máy hoặc bản in giấy do bạn tự lưu giữ.
  - Lưu lượng tải trang web | Hệ thống phân phối Cloudflare Pages. | Chỉ xử lý kết nối tải trang tĩnh; không thu thập đáp án hay theo dõi hành vi.
  - Liên kết văn bản luật gốc | Chỉ mở khi bạn bấm sang Cổng Chính phủ. | Mở tab mới không kèm dữ liệu phiên.
- `verifyHeading`: Dành cho bộ phận kỹ thuật / IT (tự kiểm chứng)
- `verifyItems`:
  - Mở DevTools (F12 → Network) khi trả lời và xuất PDF: 0 kết nối gửi dữ liệu ra ngoài (chính sách CSP connect-src 'none').
  - Kiểm tra Application / Storage: 0 cookie, 0 Web Storage, 0 cơ sở dữ liệu cục bộ; phiên lưu trong RAM tối đa 480 phút (8 giờ).

## `aboutPage`
- `eyebrow`: Về công cụ
- `title`: Giới thiệu & Minh bạch
- `lead`: Công cụ cộng đồng miễn phí do Qoreveil và Công ty TNHH Luật Tân Sơn phát triển, giúp hộ kinh doanh và doanh nghiệp hiểu rõ nghĩa vụ dữ liệu.
- `partnerHeading`: Đơn vị hợp tác & Tác giả
- `partnerTechLabel`: Phát triển công nghệ
- `partnerLegalLabel`: Chuyên môn & phê duyệt pháp lý
- `partnerAuthorLabel`: Khởi xướng & thiết kế
- `howHeading`: Nguyên tắc vận hành
- `howItems`:
  - **Miễn phí và độc lập**: Không thu phí, không quảng cáo, không nhận tài trợ từ nhà cung cấp hạ tầng hay AI.
  - **Rõ căn cứ, không chấm điểm %**: Mọi kết luận dẫn thẳng về điều khoản luật và câu đã chọn; không cấp chứng nhận.
  - **Cập nhật theo mốc luật**: Khóa ngày đối chiếu rõ ràng và chủ động nâng cấp trước mốc 01/07/2027.
- `techDrawerSummary`: Dành cho bộ phận kỹ thuật (kiểm chứng logic, sổ rà 118 dòng & lịch sử phiên bản)
- `techReleaseLabel`: Bản phát hành
- `techApprovalLabel`: Phê duyệt pháp lý
- `techIntegrityLabel`: Toàn vẹn dữ liệu
- `techLeanLabel`: Chứng minh logic Lean 4
- `techHistoryLabel`: Lịch sử phiên bản
- `techHistoryBody`: Bản 1.1: khung doanh nghiệp · Bản 1.2: hợp đồng đám mây, AI định kỳ và nhật ký 12 tháng · Bản 1.3: hộ kinh doanh, cá nhân và giai đoạn chuẩn bị ra mắt · Bản vn-2026.12.18: hoàn tất phê duyệt pháp lý và tối ưu trải nghiệm đại chúng.
- `techLimitsHeading`: Giới hạn của kiểm chứng kỹ thuật
- `techLimits`:
  - Lean 4 chứng minh tính nhất quán của cây quy tắc (19 định lý L1–L19 trên 81 tổ hợp, 120 tình huống chuẩn, 0 điểm chưa khớp khả dĩ), không thay luật sư thẩm định tình huống thực tế.
  - Công cụ không quét mã nguồn, không kiểm tra cấu hình máy chủ hay đọc hợp đồng giấy.
- `recallHeading`: Xử lý khi phát hiện sai sót trọng yếu
- `recallBody`: Phiên bản ảnh hưởng sẽ tạm ngừng xuất báo cáo mới và công bố rõ danh sách mục cần rà lại.

## `contactPage`
- `eyebrow`: Tiếp nhận góp ý
- `title`: Liên hệ & Góp ý
- `lead`: Gửi góp ý câu chữ, nội dung pháp lý hoặc báo lỗi qua ứng dụng email trên máy bạn.
- `topicHeading`: Bạn muốn trao đổi về việc gì?
- `topics`:
  - `legal`: Góp ý nội dung pháp lý
  - `bug`: Báo lỗi hiển thị hoặc kỹ thuật
  - `improve`: Đề xuất cải thiện câu hỏi
  - `privacy`: Hợp tác hoặc hỏi thêm
- `noteLabel`: Lời nhắn
- `noteOptional`: Không bắt buộc
- `notePlaceholder`: Ví dụ: Mục dữ liệu nhạy cảm ở Bước 3 nên thêm ví dụ cho cửa hàng hoặc phòng khám…
- `guardrail`: Chỉ mô tả chung — không đính kèm PDF hay dữ liệu khách hàng thật. Nội dung tự xóa khi rời trang.
- `emailBtn`: Mở ứng dụng email để gửi
- `copyBtn`: Sao chép email & mẫu thư
- `copiedBtn`: Đã sao chép
- `copiedStatus(email)`: `Đã sao chép ${email} và mẫu thư.`
- `copyFailStatus(email)`: `Không tự sao chép được; bạn hãy chọn trực tiếp ${email}.`
- `directHeading`: Gửi trực tiếp qua email
- `directCopyBtn`: Sao chép
- `directCopiedBtn`: Đã chép
- `directNote`: Bấm gửi sẽ mở sẵn ứng dụng email trên máy (Gmail, Outlook, Apple Mail…). Không gửi dữ liệu qua máy chủ web.

## `footer`
- `colNavHeading`: Thông tin
- `homeLink`: Về trang tự rà soát
- `colReleaseHeading`: Bản phát hành
- `releasePrefix`: Phiên bản
- `asOfPrefix`: Mốc luật
- `authorPrefix`: Khởi xướng
- `disclaimer`: Công cụ phục vụ tự rà soát nội bộ, không thay thế tư vấn pháp lý chính thức.

## `common`
- `reloadBtn`: Tải lại trang
- `closeLabel`: Đóng

---

# Bộ câu hỏi khảo sát (Survey Questions)

Nguồn: `data/catalog.json`
## `statusLabels`
- `GAP`: Cần làm
- `UNKNOWN`: Thiếu thông tin
- `REVIEW`: Cần xem xét riêng
- `OK`: Đã có (theo tự khai)
- `EXEMPT`: Được miễn (theo tự khai)
- `NA`: Không áp dụng

## `questions` (74 câu)
### `S01` (Bước 1)
- **Câu hỏi**: Hoạt động này thuộc doanh nghiệp, hộ kinh doanh, nhóm làm việc hoặc cá nhân tại Việt Nam (không phải cơ quan nhà nước), đang hoạt động hoặc đang chuẩn bị ra mắt?
- **help**: Mỗi lượt chỉ nên xét một công việc cụ thể, ví dụ quản lý danh sách khách hàng, lưu hồ sơ nhân viên hoặc gửi yêu cầu qua AI. Nếu mới là ý tưởng, chỉ chạy thử trên máy bằng dữ liệu giả hoặc dùng riêng cá nhân không kinh doanh, chọn Không.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `S02` (Bước 1) — **[Dropdown]**
- **Câu hỏi**: Hiện tại, hoạt động này có dấu hiệu rò rỉ dữ liệu, lộ mật khẩu quản trị hoặc sự cố an ninh mạng không?
- **help**: Chỉ chọn tình trạng, không nhập mật khẩu hay dữ liệu thật vào đây. Tính cả việc gửi nhầm danh sách khách ra ngoài, mở công khai thư mục lưu tệp, lộ khóa truy cập hoặc dán dữ liệu khách thật vào công cụ AI công cộng. Nếu đang có sự cố, hãy xử lý ngay mà không cần chờ xong khảo sát.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `S03` (Bước 1)
- **Câu hỏi**: Đơn vị nào trực tiếp đứng tên vận hành hoạt động này tại Việt Nam?
- **help**: Tính theo bên đứng tên hợp đồng, tài khoản phần mềm, tên miền hoặc trực tiếp giao dịch với khách hàng. Nhóm làm chung chưa lập công ty hay hộ kinh doanh thì chọn Cá nhân hoặc nhóm chưa đăng ký kinh doanh.
- **Lựa chọn**:
  - ``: Doanh nghiệp hoặc tổ chức ngoài nhà nước đã thành lập hợp pháp
  - ``: Hộ kinh doanh đã đăng ký tại Việt Nam
  - ``: Cá nhân hoặc nhóm chưa đăng ký doanh nghiệp, tổ chức hay hộ kinh doanh
  - ``: Chưa rõ

### `S04` (Bước 1)
- **Câu hỏi**: Hoạt động này hiện đang ở giai đoạn nào?
- **help**: Chỉ cần có khách hàng thật, người dùng thử bên ngoài hoặc nhân viên thật phát sinh dữ liệu là tính Đang hoạt động. Nếu đang xây dựng với dữ liệu mẫu để chuẩn bị chạy, chọn Đang chuẩn bị ra mắt và trả lời các câu sau theo những gì đã sẵn sàng trước ngày ra mắt.
- **Lựa chọn**:
  - ``: Đang hoạt động (đã có khách hàng, người dùng hoặc nhân sự thật)
  - ``: Đang chuẩn bị ra mắt (sắp khai trương website, mở ứng dụng hoặc chạy thử nghiệm, chưa có dữ liệu khách thật)
  - ``: Chưa rõ

### `D01` (Bước 2)
- **Câu hỏi**: Đơn vị giữ vai trò gì với nhóm dữ liệu số này?
- **help**: Theo Luật Dữ liệu, cả tổ chức lẫn cá nhân đều có thể là chủ sở hữu (có quyền quyết định với dữ liệu của mình) hoặc chủ quản (xây dựng, quản lý, vận hành dữ liệu theo yêu cầu của chủ sở hữu). Vai trò này tách biệt với vai trò xử lý dữ liệu cá nhân ở Bước 3.
- **Lựa chọn**:
  - ``: Chủ sở hữu dữ liệu
  - ``: Đơn vị quản lý, vận hành (chủ quản)
  - ``: Cả hai vai trò
  - ``: Không thuộc hai vai trò trên
  - ``: Chưa rõ

### `D02` (Bước 2)
- **Câu hỏi**: Nhóm dữ liệu này đã được phân loại theo mức độ quan trọng chưa?
- **help**: Đối chiếu với Danh mục tại Quyết định 20/2025/QĐ-TTg. Nếu thuộc cả hai nhóm thì chọn cốt lõi. Phần lớn dữ liệu kinh doanh thường ngày của cửa hàng và doanh nghiệp vừa và nhỏ thuộc nhóm dữ liệu thông thường sau khi đối chiếu. Dữ liệu cá nhân nhạy cảm không tự động là dữ liệu cốt lõi.
- **Lựa chọn**:
  - ``: Đã xếp vào nhóm dữ liệu cốt lõi
  - ``: Đã xếp vào nhóm dữ liệu quan trọng (ngoài nhóm cốt lõi)
  - ``: Đã đối chiếu và xếp vào nhóm dữ liệu thông thường
  - ``: Chưa phân loại
  - ``: Chưa rõ

### `D03` (Bước 2) — **[Dropdown]**
- **Câu hỏi**: Đơn vị của tôi đã có quy trình quản lý và kiểm tra chất lượng dữ liệu chưa?
- **help**: Ví dụ: quy định ai được thêm, sửa hoặc xuất danh sách khách hàng và cách xử lý khi phát hiện thông tin nhập sai. Hộ kinh doanh nhỏ có thể dùng quy ước gọn phù hợp thực tế.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `D04` (Bước 2) — **[Dropdown]**
- **Câu hỏi**: Đơn vị của tôi đã đánh giá rủi ro và áp dụng biện pháp bảo vệ nhóm dữ liệu này chưa?
- **help**: Ví dụ: đã liệt kê nguy cơ mất hoặc lộ dữ liệu (mất máy, nhân viên nghỉ việc còn giữ tệp, lộ mật khẩu) và đặt các biện pháp bảo vệ tương ứng.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `D05` (Bước 2) — **[Dropdown]**
- **Câu hỏi**: Đơn vị đã có cách tiếp nhận và xử lý yêu cầu thu hồi, xóa hoặc hủy dữ liệu chưa?
- **help**: Cần có kênh tiếp nhận rõ ràng và bước kiểm tra nghĩa vụ phải lưu giữ theo luật thuế, kế toán trước khi xóa.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `P01` (Bước 3) — **[Dropdown]**
- **Câu hỏi**: Nhóm dữ liệu này có thể xác định hoặc giúp nhận diện một cá nhân cụ thể không?
- **help**: Gồm mọi thông tin nhận ra được một người thật: họ tên, số điện thoại, địa chỉ, email có tên, số CCCD, mã khách hàng gắn bảng danh bạ, lịch sử truy cập có IP hoặc nội dung khách gửi vào AI. Thay tên bằng mã nhưng vẫn còn bảng đối chiếu vẫn tính là nhận diện được.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `P02` (Bước 3)
- **Câu hỏi**: Đơn vị giữ vai trò gì khi xử lý nhóm dữ liệu cá nhân này?
- **help**: Cửa hàng, doanh nghiệp tự thu thập và dùng dữ liệu cho khách hàng hay nhân viên của mình thường tự quyết định và trực tiếp xử lý. Nếu chỉ làm gia công hoặc xử lý hộ khách hàng doanh nghiệp theo hợp đồng, chọn Chỉ xử lý thay bên khác.
- **Lựa chọn**:
  - ``: Đơn vị tự quyết định mục đích và giao bên khác xử lý
  - ``: Đơn vị tự quyết định mục đích và trực tiếp xử lý
  - ``: Chỉ xử lý thay cho bên khác theo hợp đồng
  - ``: Bên thứ ba khác
  - ``: Chưa rõ

### `P03` (Bước 3) — **[Dropdown]**
- **Câu hỏi**: Hoạt động này có chứa dữ liệu cá nhân nhạy cảm không?
- **help**: Ví dụ: hồ sơ sức khỏe, thông tin tài chính/thẻ ngân hàng, sinh trắc học, định vị giao hàng hoặc dữ liệu theo dõi hành vi dùng dịch vụ trên mạng (như công cụ thống kê hành vi gắn trên website). Xem Điều 4 NĐ 356. Lưu ý: nếu trực tiếp xử lý dữ liệu nhạy cảm, hộ kinh doanh và doanh nghiệp nhỏ không còn hưởng miễn trừ Điều 38.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `P04` (Bước 3) — **[Dropdown]**
- **Câu hỏi**: Đơn vị đã xác định mục đích cụ thể và giới hạn việc xử lý trong đúng phạm vi đó chưa?
- **help**: Đối chiếu từng cột thông tin đang thu thập (kể cả lịch sử truy cập, công cụ đo lường hoặc nội dung gửi AI) để bảo đảm không thu thừa so với mục đích đã thông báo.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `P05` (Bước 3)
- **Câu hỏi**: Đơn vị đã giới hạn người được truy cập, quy định cách xử lý và đặt biện pháp bảo mật riêng cho dữ liệu nhạy cảm chưa?
- **help**: Chỉ chọn Có khi đã làm đủ cả ba: giới hạn người xem, có quy trình xử lý và có biện pháp bảo mật.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `P06` (Bước 3)
- **Câu hỏi**: Đơn vị đã có cách tiếp nhận, người phụ trách và hướng dẫn để cá nhân thực hiện quyền xem, sửa hoặc xóa dữ liệu của họ chưa?
- **help**: Ví dụ: khách hàng biết rõ email hoặc biểu mẫu để yêu cầu chỉnh sửa, xóa thông tin và có người trong đơn vị thực hiện được trên hệ thống cùng bản sao lưu.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `P07` (Bước 3) — **[Dropdown]**
- **Câu hỏi**: Trong hoạt động này có khâu thu thập dữ liệu cá nhân do đơn vị quyết định không?
- **help**: Tính cả phiếu đăng ký giấy, biểu mẫu website, tin nhắn khách gửi, hoặc việc thuê bên khác và gắn nút đăng nhập bên thứ ba.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `P08` (Bước 3)
- **Câu hỏi**: Trước khi thu thập dữ liệu cá nhân, đơn vị dựa trên căn cứ nào?
- **help**: Nếu mỗi mục đích có căn cứ khác nhau thì xét riêng từng lượt. Việc có điều khoản sử dụng chung trên website chưa tự chứng minh thuộc diện miễn xin đồng ý.
- **Lựa chọn**:
  - ``: Đã xin và nhận được sự đồng ý trước khi thu thập
  - ``: Thuộc trường hợp pháp luật không yêu cầu xin đồng ý
  - ``: Chưa xin đồng ý và chưa xác định căn cứ khác
  - ``: Chưa rõ

### `P09` (Bước 3)
- **Câu hỏi**: Người dùng có được thông báo rõ loại dữ liệu, mục đích, đơn vị xử lý, quyền nghĩa vụ và tự chọn đồng ý riêng cho từng mục đích không?
- **help**: Chọn Không nếu biểu mẫu có ô đồng ý đánh dấu sẵn, gộp đồng ý nhận quảng cáo vào nút Tiếp tục, ép đồng ý mục đích khác hoặc coi sự im lặng là đồng ý.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `P10` (Bước 3) — **[Dropdown]**
- **Câu hỏi**: Đơn vị có lưu bằng chứng kiểm chứng được ai đã đồng ý, vào lúc nào và đồng ý nội dung gì không?
- **help**: Ví dụ: phiếu có chữ ký, email xác nhận hoặc bản ghi hệ thống lưu mã người dùng, ngày giờ, phiên bản chính sách và thao tác xác nhận.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `P11` (Bước 3) — **[Dropdown]**
- **Câu hỏi**: Khi xin đồng ý, đơn vị có thông báo rõ đây là dữ liệu cá nhân nhạy cảm không?
- **help**: Chọn Có nếu thông báo trước khi khách đồng ý nêu rõ dữ liệu thuộc nhóm nhạy cảm. Nếu chưa kiểm tra lại biểu mẫu, chọn Chưa rõ.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `P12` (Bước 3)
- **Câu hỏi**: Đơn vị đã ký thỏa thuận xử lý với bên giao dữ liệu trước khi nhận và chỉ xử lý trong phạm vi đó chưa?
- **help**: Nếu đã nhận dữ liệu trước khi có thỏa thuận thì chọn Không, kể cả khi hiện giờ đã ký bổ sung.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `P13` (Bước 3)
- **Câu hỏi**: Hoạt động này có chuyển giao dữ liệu cá nhân nhạy cảm cho bên khác theo Điều 7 NĐ 356 không?
- **help**: Tính cả việc chuyển giao trong nước (ngoại trừ trường hợp cung cấp theo từng yêu cầu riêng của chính chủ thể dữ liệu tại khoản 6 Điều 7 NĐ 356). Nếu mới biết có dùng đám mây mà chưa rõ có phải chuyển giao không, chọn Cần rà phạm vi áp dụng.
- **Lựa chọn**:
  - ``: Có chuyển giao
  - ``: Đã xác minh không có chuyển giao
  - ``: Cần rà phạm vi áp dụng
  - ``: Chưa rõ

### `P14` (Bước 3)
- **Câu hỏi**: Khi chuyển giao dữ liệu nhạy cảm, đơn vị đã áp dụng đủ bảo mật thiết bị lưu và truyền, mã hóa, ẩn danh và biện pháp bảo mật khác chưa?
- **help**: Chỉ chọn Có khi đã áp dụng đủ các nhóm biện pháp. Biết chắc còn thiếu một nhóm chọn Không; chưa kiểm tra chọn Chưa rõ.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `E01` (Bước 4)
- **Câu hỏi**: Doanh nghiệp thuộc nhóm quy mô nào theo hồ sơ pháp lý hiện tại?
- **help**: Các câu từ E01 đến E05 tính trên toàn doanh nghiệp. Không tự đoán theo số nhân viên hay tuổi công ty; đối chiếu hồ sơ xác định doanh nghiệp siêu nhỏ, nhỏ hoặc khởi nghiệp. Nếu chưa kiểm tra, chọn Chưa rõ.
- **Lựa chọn**:
  - ``: Doanh nghiệp siêu nhỏ
  - ``: Doanh nghiệp nhỏ hoặc khởi nghiệp đủ điều kiện (ngoài nhóm siêu nhỏ)
  - ``: Doanh nghiệp vừa, lớn hoặc không thuộc hai nhóm trên
  - ``: Chưa rõ

### `E02` (Bước 4) — **[Dropdown]**
- **Câu hỏi**: Đơn vị có kinh doanh dịch vụ xử lý dữ liệu cá nhân thuộc danh mục tại Điều 21 NĐ 356 không?
- **help**: Xét dịch vụ đơn vị bán ra cho khách hàng (ví dụ cung cấp phần mềm tự động xử lý dữ liệu thay khách), không tính việc đơn vị tự mua phần mềm về dùng nội bộ.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `E03` (Bước 4) — **[Dropdown]**
- **Câu hỏi**: Tính trên toàn doanh nghiệp hoặc hộ kinh doanh, đơn vị có trực tiếp xử lý dữ liệu cá nhân nhạy cảm không?
- **help**: Tính cả các công việc khác ngoài lượt đang xét như hồ sơ sức khỏe nhân viên, bệnh án, thông tin tài chính hay công cụ theo dõi hành vi khách trên website. Nếu có, đơn vị không còn diện miễn trừ Điều 38.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `E04` (Bước 4) — **[Dropdown]**
- **Câu hỏi**: Cộng dồn từ khi hoạt động đến nay, đơn vị đã xử lý dữ liệu cá nhân của ít nhất 100.000 người khác nhau chưa?
- **help**: Đếm số người khác nhau trên toàn đơn vị theo kết quả cộng dồn, không đếm số đơn hàng, số lượt truy cập hay chỉ khách hàng hiện tại.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `E05` (Bước 4)
- **Câu hỏi**: Trong thời gian được lựa chọn, doanh nghiệp nhỏ hoặc khởi nghiệp có chọn hưởng miễn trừ theo khoản 2 Điều 38 Luật 91 không?
- **help**: Gồm miễn có điều kiện Điều 21, Điều 22 và khoản 2 Điều 33 Luật 91 trong thời hạn luật định. Nếu đơn vị chưa chốt lựa chọn này, chọn Chưa rõ.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `E06` (Bước 4)
- **Câu hỏi**: Tình trạng hồ sơ đánh giá tác động xử lý dữ liệu cá nhân của đơn vị hiện ra sao?
- **help**: Xét hồ sơ có bao phủ hoạt động đang kiểm tra hay không. Nếu đang chuẩn bị ra mắt và chưa làm hồ sơ, chọn Chưa hoàn tất để nhận danh sách cần chuẩn bị sẵn trước ngày chạy. Đã gửi hồ sơ và được thẩm định đạt là hai bước khác nhau.
- **Lựa chọn**:
  - ``: Đã có hồ sơ theo NĐ 13 được tiếp nhận trước 01/01/2026 và bao phủ hoạt động này
  - ``: Đã lập, lưu sẵn và gửi theo quy định từ 01/01/2026
  - ``: Chưa hoàn tất việc lập, lưu sẵn hoặc gửi
  - ``: Chưa rõ

### `E07` (Bước 4) — **[Dropdown]**
- **Câu hỏi**: Đơn vị của tôi đã bố trí người hoặc bộ phận phụ trách bảo vệ dữ liệu cá nhân (hoặc thuê đơn vị dịch vụ đủ điều kiện) chưa?
- **help**: Đối chiếu văn bản phân công, năng lực nhân sự phụ trách hoặc hợp đồng thuê đơn vị bảo vệ dữ liệu cá nhân.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `C01` (Bước 5) — **[Dropdown]**
- **Câu hỏi**: Đơn vị của tôi có dùng dịch vụ đám mây (cloud) để lưu hoặc xử lý dữ liệu cá nhân trong hoạt động này không?
- **help**: Tính cả Google Drive, OneDrive, phần mềm bán hàng/CRM trực tuyến, dịch vụ gửi email, nền tảng BaaS/cloud, cơ sở dữ liệu đám mây và bản sao lưu trực tuyến.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `C02` (Bước 5) — **[Dropdown]**
- **Câu hỏi**: Dữ liệu cá nhân trên đám mây (kể cả bản sao lưu) có được mã hóa khi lưu trữ không?
- **help**: Kiểm tra cả cơ sở dữ liệu chính, kho tệp đính kèm và các bản sao lưu hoặc tệp xuất ra.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `C03` (Bước 5) — **[Dropdown]**
- **Câu hỏi**: Dữ liệu cá nhân có được mã hóa khi truyền qua các kết nối dịch vụ đám mây không?
- **help**: Kiểm tra kết nối HTTPS/TLS ở mọi chặng giữa trình duyệt, ứng dụng, cơ sở dữ liệu và các dịch vụ tích hợp.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `C04` (Bước 5) — **[Dropdown]**
- **Câu hỏi**: Đơn vị đã phân quyền chặt chẽ và kiểm soát truy cập trái phép vào dữ liệu trên đám mây chưa?
- **help**: Kiểm tra chỉ người có nhiệm vụ mới mở được dữ liệu, thu hồi tài khoản khi nhân viên nghỉ việc và không để thư mục tệp mở công khai. Với nhóm làm phần mềm/BaaS, rà thêm quyền theo hàng (RLS/security rules) và khóa truy cập phía trình duyệt.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `C05` (Bước 5) — **[Dropdown]**
- **Câu hỏi**: Đơn vị có phải bên đứng tên ký hợp đồng (hoặc chấp nhận điều khoản dịch vụ) với nhà cung cấp đám mây không?
- **help**: Tính cả hợp đồng giấy lẫn điều khoản điện tử (ToS/DPA) khi mở tài khoản phần mềm hay đám mây cho đơn vị. Nếu dùng qua trung gian mà chưa rõ ai đứng tên, chọn Chưa rõ.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `C06` (Bước 5)
- **Câu hỏi**: Hợp đồng với nhà cung cấp đám mây có ghi rõ luồng dữ liệu, vai trò trách nhiệm và yêu cầu bảo mật không?
- **help**: Kiểm tra cả bản hợp đồng chính và phụ lục xử lý dữ liệu (DPA) đi kèm.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `C07` (Bước 5) — **[Dropdown]**
- **Câu hỏi**: Hợp đồng đám mây có nêu rõ việc chấp hành pháp luật Việt Nam về bảo vệ dữ liệu cá nhân không?
- **help**: Điều khoản mẫu chung của dịch vụ đám mây nước ngoài hoặc tên quốc gia đặt máy chủ chưa tự trả lời câu này. Nếu hợp đồng không nêu, chọn Không; chưa chắc cách hiểu chọn Chưa rõ.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `C08` (Bước 5) — **[Dropdown]**
- **Câu hỏi**: Đơn vị đã cung cấp thông tin về người hoặc bộ phận bảo vệ dữ liệu cá nhân liên quan đến hợp đồng đám mây chưa?
- **help**: Kiểm tra hợp đồng, phụ lục, mục đầu mối liên hệ trong trang quản trị tài khoản hoặc email trao đổi có thể đối chiếu.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `C09` (Bước 5)
- **Câu hỏi**: Tình trạng thực hiện thủ tục hành chính về bảo vệ dữ liệu cá nhân gắn với hợp đồng đám mây này ra sao?
- **help**: Nếu chưa phát sinh thủ tục hoặc cần rà phạm vi riêng, chọn Cần rà phạm vi. Nếu chưa có thông tin để kiểm tra, chọn Chưa rõ.
- **Lựa chọn**:
  - ``: Đã xác định và làm đủ các thủ tục áp dụng
  - ``: Đã xác định có thủ tục cần làm nhưng còn thiếu
  - ``: Cần rà phạm vi hoặc chưa phát sinh thủ tục
  - ``: Chưa rõ

### `A01` (Bước 5) — **[Dropdown]**
- **Câu hỏi**: Hoạt động này có dùng công cụ AI để xử lý dữ liệu khách hàng hoặc nhân sự không?
- **help**: Chọn Có nếu đơn vị dùng AI tóm tắt hồ sơ, trả lời khách, chấm điểm, chạy API AI trên dữ liệu thật hoặc dán dữ liệu khách thật vào AI. Chỉ dùng AI để viết mã nguồn hoặc thử nghiệm bằng dữ liệu giả thì chọn Không.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `A02` (Bước 5) — **[Dropdown]**
- **Câu hỏi**: Đơn vị đã đánh giá rủi ro khi dùng AI xử lý dữ liệu cá nhân để chọn biện pháp bảo vệ chưa?
- **help**: Xét rủi ro lộ lọt hoặc ảnh hưởng trực tiếp tới cá nhân. Việc phân loại rủi ro cả hệ thống AI theo Luật Trí tuệ nhân tạo là bước riêng bên dưới.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `A03` (Bước 5) — **[Dropdown]**
- **Câu hỏi**: AI có tự động xử lý dữ liệu cá nhân trong hoạt động này không?
- **help**: Ví dụ: tự động phân tích tin nhắn, chấm điểm hồ sơ, xếp hạng khách hàng hoặc tạo hồ sơ cá nhân hóa.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `A04` (Bước 5)
- **Câu hỏi**: Đơn vị đã thông báo việc AI xử lý tự động, giải thích nguyên tắc ảnh hưởng và cho phép cá nhân từ chối tham gia chưa?
- **help**: Chỉ chọn Có khi đáp ứng đủ cả ba yếu tố: thông báo, giải thích ảnh hưởng và có lựa chọn không tham gia.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `A13` (Bước 5)
- **Câu hỏi**: Đơn vị đã xác định kỳ đánh giá tuân thủ bảo vệ dữ liệu cá nhân hằng năm cho hoạt động dùng AI này chưa?
- **help**: Câu này chỉ hiện khi hoạt động đã chạy trên dữ liệu thật. Đối chiếu mốc bắt đầu hoạt động AI để biết đã đến hạn kỳ đánh giá 01 năm chưa; nếu thiếu thông tin chọn Chưa rõ.
- **Lựa chọn**:
  - ``: Đã đến kỳ cần hoàn thành đánh giá
  - ``: Đã xác định chưa tới kỳ đầu tiên
  - ``: Cần xem lại phạm vi hoặc mốc áp dụng
  - ``: Chưa rõ

### `A14` (Bước 5) — **[Dropdown]**
- **Câu hỏi**: Đơn vị đã hoàn thành đánh giá tuân thủ hằng năm cho kỳ cần kiểm tra này chưa?
- **help**: Mới đặt lịch hoặc giao người làm thì chưa tính là hoàn thành. Bước đánh giá rủi ro ở A02 cũng không thay thế kỳ đánh giá tuân thủ hằng năm này.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `A05` (Bước 5)
- **Câu hỏi**: Đơn vị giữ vai trò nào đối với hệ thống AI này?
- **help**: Đối chiếu Điều 3 Luật Trí tuệ nhân tạo 134. Đóng gói sản phẩm AI mang tên thương hiệu của mình (dù gọi API bên thứ ba) vẫn là bên cung cấp; đưa hệ thống AI vào kinh doanh hoặc phục vụ công việc chuyên môn là bên triển khai.
- **Lựa chọn**:
  - ``: Cung cấp hoặc phát hành dưới tên, thương hiệu của đơn vị (kể cả đóng gói sản phẩm gọi API bên thứ ba)
  - ``: Triển khai hệ thống AI để kinh doanh, cung cấp dịch vụ hoặc phục vụ công việc chuyên môn
  - ``: Cả hai vai trò
  - ``: Chỉ dùng kết quả cuối cùng, không cung cấp hay triển khai
  - ``: Chưa rõ

### `A06` (Bước 5)
- **Câu hỏi**: Hệ thống AI này bắt đầu đưa vào hoạt động từ thời điểm nào?
- **help**: Tính theo mốc của chính hệ thống AI đang xét. Nếu mới nâng cấp lớn mà chưa rõ mốc phiên bản, chọn Chưa rõ.
- **Lựa chọn**:
  - ``: Trước ngày 01/03/2026
  - ``: Từ 01/03/2026 đến hết 14/08/2026
  - ``: Từ 15/08/2026 đến nay, hoặc đang chuẩn bị ra mắt
  - ``: Chưa rõ

### `A07` (Bước 5) — **[Dropdown]**
- **Câu hỏi**: Bên cung cấp đã tự phân loại mức độ rủi ro của hệ thống AI trước khi đưa vào sử dụng chưa?
- **help**: Kiểm tra tài liệu phân loại rủi ro và mốc đưa hệ thống vào sử dụng.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `A08` (Bước 5)
- **Câu hỏi**: Mức độ rủi ro do bên cung cấp tự phân loại cho hệ thống AI là gì?
- **help**: Đây là mức đơn vị tự khai sau khi đối chiếu Điều 9 và Điều 12 NĐ 142; công cụ không tự chấm mức rủi ro thay.
- **Lựa chọn**:
  - ``: Rủi ro cao
  - ``: Rủi ro trung bình
  - ``: Rủi ro thấp
  - ``: Chưa rõ

### `A09` (Bước 5)
- **Câu hỏi**: Khi đối chiếu Phụ lục Quyết định 33/2026/QĐ-TTg, hệ thống AI có khớp mô tả nào không?
- **help**: Đối chiếu trực tiếp mục đích và cách hoạt động thực tế của hệ thống AI với danh mục chính thức, không đoán theo tên gọi.
- **Lựa chọn**:
  - ``: Có dấu hiệu khớp danh mục
  - ``: Có dấu hiệu khớp nhưng có thể thuộc diện loại trừ
  - ``: Đã đối chiếu và không khớp mục nào
  - ``: Chưa rõ

### `A10` (Bước 5) — **[Dropdown]**
- **Câu hỏi**: Bên cung cấp đã thông báo kết quả phân loại rủi ro tới Bộ Khoa học và Công nghệ trước khi đưa vào sử dụng chưa?
- **help**: Kiểm tra xác nhận tiếp nhận từ kênh chính thức tại thời điểm thực hiện.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `A11` (Bước 5) — **[Dropdown]**
- **Câu hỏi**: Việc chỉnh sửa hoặc tích hợp thêm của đơn vị triển khai có làm phát sinh rủi ro mới hoặc cao hơn công bố ban đầu không?
- **help**: Tính cả trường hợp thay đổi mục đích sử dụng hoặc mở rộng tính năng chính của hệ thống AI.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `A12` (Bước 5) — **[Dropdown]**
- **Câu hỏi**: Đơn vị đã phối hợp với bên cung cấp để rà soát và phân loại lại rủi ro chưa?
- **help**: Kiểm tra tài liệu trao đổi và kết quả phân loại trước, sau khi thay đổi.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `X01` (Bước 6)
- **Câu hỏi**: Dữ liệu cá nhân của hoạt động này được lưu trữ ở đâu?
- **help**: Kiểm tra nơi đặt máy chủ thực tế của phần mềm, cơ sở dữ liệu, bản sao lưu và nhà cung cấp đám mây. Nếu chỉ biết tên phần mềm mà chưa biết máy chủ đặt ở nước nào, chọn Chưa rõ.
- **Lựa chọn**:
  - ``: Chuyển từ Việt Nam sang lưu tại máy chủ nước ngoài (như Singapore, Mỹ, châu Âu)
  - ``: Đưa dữ liệu tại Việt Nam lên dịch vụ đám mây của nhà cung cấp nước ngoài (kể cả khi vùng lưu đặt tại Việt Nam)
  - ``: Chỉ lưu hoàn toàn trong nước, đã loại trừ cả hai trường hợp trên
  - ``: Chưa rõ

### `X02` (Bước 6) — **[Dropdown]**
- **Câu hỏi**: Từ Việt Nam, đơn vị có chuyển dữ liệu cá nhân cho tổ chức hoặc cá nhân ở nước ngoài không?
- **help**: Kiểm tra đối tác nước ngoài, dịch vụ gửi email xác thực, đội hỗ trợ kỹ thuật, công cụ đo lường hoặc nhà thầu phụ ở nước ngoài.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `X03` (Bước 6) — **[Dropdown]**
- **Câu hỏi**: Dữ liệu cá nhân thu thập tại Việt Nam có được đưa lên nền tảng đặt ở nước ngoài để xử lý không?
- **help**: Ví dụ: gọi công cụ AI, phần mềm phân tích hoặc dịch vụ xử lý có máy chủ đặt ngoài Việt Nam, kể cả khi nhà cung cấp nói không lưu dữ liệu lâu dài.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `D06` (Bước 6) — **[Dropdown]**
- **Câu hỏi**: Nhóm dữ liệu này có được lưu trữ ngoài Việt Nam, chuyển cho bên ở nước ngoài hoặc xử lý trên nền tảng nước ngoài không?
- **help**: Chọn Có nếu nhóm dữ liệu quan trọng/cốt lõi này được lưu ngoài Việt Nam, xử lý trên nền tảng nước ngoài hoặc chuyển cho tổ chức, cá nhân nước ngoài (kể cả bên nhận nước ngoài đang đặt tại Việt Nam theo Điều 23 Luật Dữ liệu). Nếu chưa đủ thông tin để loại trừ, chọn Chưa rõ.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `X04` (Bước 6) — **[Dropdown]**
- **Câu hỏi**: Toàn bộ việc chuyển dữ liệu này có chỉ để lưu trên đám mây hồ sơ người lao động của chính tổ chức không?
- **help**: Ngoại lệ điểm b khoản 6 Điều 20 Luật 91 chỉ áp dụng cho cơ quan, tổ chức. Chỉ chọn Có nếu toàn bộ luồng chỉ lưu dữ liệu nhân viên có quan hệ lao động, tách riêng khách hàng, ứng viên, nhật ký hay xử lý bằng AI.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `X05` (Bước 6) — **[Dropdown]**
- **Câu hỏi**: Hoạt động chuyển dữ liệu ra nước ngoài này có dấu hiệu thuộc trường hợp miễn trừ khác không?
- **help**: Đối chiếu khoản 6 Điều 20 Luật 91 và khoản 3 Điều 17 NĐ 356 (như cá nhân tự chuyển, công khai theo luật, tình huống khẩn cấp, nhân sự xuyên biên giới theo quy định). Nếu nghi ngờ thuộc diện ngoại lệ, chọn Có để chuyển sang mục xem xét riêng.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `X06` (Bước 6)
- **Câu hỏi**: Tình trạng hồ sơ đánh giá tác động chuyển dữ liệu cá nhân xuyên biên giới của đơn vị hiện ra sao?
- **help**: Hồ sơ này áp dụng cho cả doanh nghiệp, hộ kinh doanh lẫn cá nhân và tách riêng với hồ sơ xử lý ở Bước 4. Nếu đang chuẩn bị ra mắt và chưa lập, chọn Chưa hoàn tất để nhận hướng dẫn chuẩn bị trước ngày chạy.
- **Lựa chọn**:
  - ``: Đã có hồ sơ theo NĐ 13 được tiếp nhận trước 01/01/2026 và bao phủ hoạt động này
  - ``: Đã lập, lưu sẵn và gửi theo quy định từ 01/01/2026
  - ``: Chưa hoàn tất việc lập, lưu sẵn hoặc gửi
  - ``: Chưa rõ

### `X07` (Bước 6) — **[Dropdown]**
- **Câu hỏi**: Nội dung trong các hồ sơ đã gửi có thay đổi hoặc phát sinh sự kiện phải cập nhật không?
- **help**: Ví dụ: đổi nhà cung cấp phần mềm/đám mây/AI, thay người phụ trách bảo vệ dữ liệu, đổi loại dữ liệu hoặc tổ chức lại đơn vị.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `N01` (Bước 7) — **[Dropdown]**
- **Câu hỏi**: Đơn vị có cung cấp website, ứng dụng hoặc dịch vụ trực tuyến cho người dùng tại Việt Nam không?
- **help**: Tính cả website bán hàng, ứng dụng di động, phần mềm trực tuyến đang hoạt động hoặc đang chuẩn bị ra mắt cho người dùng tại Việt Nam. Chỉ mua phần mềm về dùng nội bộ chọn Không.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `N02` (Bước 7) — **[Dropdown]**
- **Câu hỏi**: Đơn vị của tôi đã có phương án ứng cứu khẩn cấp khi dịch vụ gặp sự cố an ninh mạng chưa?
- **help**: Kiểm tra phương án xử lý thực tế, người phụ trách và kênh liên hệ báo cáo sự cố.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `N03` (Bước 7) — **[Dropdown]**
- **Câu hỏi**: Đơn vị đã cảnh báo người dùng về rủi ro và hướng dẫn cách phòng ngừa an toàn khi dùng dịch vụ chưa?
- **help**: Kiểm tra xem đơn vị có thông báo nhắc khách đề phòng lừa đảo, bảo vệ mật khẩu và cảnh báo rủi ro an ninh mạng hay không.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `N04` (Bước 7)
- **Câu hỏi**: Dịch vụ đang xử lý nhóm thông tin nào của người dùng tại Việt Nam theo khoản 1 Điều 19 NĐ 333?
- **help**: Đối chiếu danh mục thông tin người dùng như tên tài khoản, thời gian sử dụng, thẻ thanh toán, email, địa chỉ IP đăng nhập gần nhất, số điện thoại đăng ký trên toàn dịch vụ.
- **Lựa chọn**:
  - ``: Có đầy đủ các nhóm thông tin trong quy định
  - ``: Chỉ có một phần danh mục
  - ``: Không có mục nào trong danh mục
  - ``: Chỉ có dữ liệu mối quan hệ hoặc trường hợp chưa rõ khớp danh mục
  - ``: Chưa rõ

### `N05` (Bước 7) — **[Dropdown]**
- **Câu hỏi**: Các dữ liệu thuộc danh mục nêu trên có được lưu trữ tại Việt Nam và truy xuất kịp thời khi cần không?
- **help**: Kiểm tra trực tiếp vị trí máy chủ lưu trữ và khả năng xuất dữ liệu, không đoán theo trụ sở nhà cung cấp.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `N06` (Bước 7) — **[Dropdown]**
- **Câu hỏi**: Đơn vị đã phối hợp với lực lượng chuyên trách Bộ Công an để xác nhận các loại dữ liệu thực tế đang xử lý chưa?
- **help**: Không cần tự thu thập thêm dữ liệu mới chỉ để khớp đủ danh mục.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `N07` (Bước 7) — **[Dropdown]**
- **Câu hỏi**: Đơn vị đã cài đặt lưu ít nhất 12 tháng cho nhật ký hệ thống phục vụ xác minh, điều tra an ninh mạng chưa?
- **help**: Chỉ áp dụng cho loại nhật ký phục vụ điều tra vi phạm an ninh mạng theo điểm b khoản 2 Điều 25 Luật An ninh mạng, không áp chung cho mọi nhật ký kỹ thuật.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `N08` (Bước 7)
- **Câu hỏi**: Đơn vị đã kiểm tra lịch sử lưu trữ thực tế của loại nhật ký này chưa?
- **help**: Kiểm tra toàn bộ nơi lưu hợp lệ. Nếu hệ thống mới chạy chưa đủ 12 tháng nhưng đã thấy bị xóa sớm, chọn Đã phát hiện thiếu.
- **Lựa chọn**:
  - ``: Có bằng chứng lưu đủ ít nhất 12 tháng
  - ``: Đã phát hiện thiếu hoặc mất trước hạn
  - ``: Hệ thống mới chạy, chưa đủ 12 tháng để kiểm tra
  - ``: Chưa rõ

### `H01` (Bước 7) — **[Dropdown]**
- **Câu hỏi**: Đơn vị có hệ thống thông tin đặt tại Việt Nam phục vụ cơ quan nhà nước hoặc cung cấp dịch vụ trực tuyến cho khách hàng không?
- **help**: Nếu toàn bộ website hay ứng dụng chỉ chạy trên máy chủ đám mây đặt ở nước ngoài (không đặt máy chủ hay hệ thống riêng tại Việt Nam), chọn Không. Nếu chưa rõ vị trí máy chủ, chọn Chưa rõ.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `H02` (Bước 7)
- **Câu hỏi**: Doanh nghiệp giữ vai trò gì đối với hệ thống thông tin đặt tại Việt Nam này?
- **help**: Đối chiếu quyết định đầu tư, quyền quản lý và thỏa thuận vận hành. Chủ quản hệ thống khác với chủ quản dữ liệu ở Bước 2.
- **Lựa chọn**:
  - ``: Chủ quản hệ thống
  - ``: Đơn vị vận hành
  - ``: Cả hai vai trò
  - ``: Vai trò liên quan khác
  - ``: Chưa rõ

### `H03` (Bước 7) — **[Dropdown]**
- **Câu hỏi**: Đơn vị của tôi đã bố trí người hoặc bộ phận phụ trách an ninh mạng phù hợp với cấp độ hệ thống chưa?
- **help**: Kiểm tra phân công nhân sự phụ trách. Nếu chưa xác định cấp độ hệ thống để đối chiếu, chọn Chưa rõ.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

### `H04` (Bước 7)
- **Câu hỏi**: Việc xác định cấp độ an toàn cho hệ thống đang vận hành thuộc trường hợp nào?
- **help**: Xem xét lịch sử đầu tư, thời điểm phê duyệt cấp độ cũ (nếu có) và thay đổi lớn của hệ thống.
- **Lựa chọn**:
  - ``: Áp dụng thủ tục thông thường theo Điều 20 NĐ 331, không vướng chuyển tiếp
  - ``: Đã có cấp độ theo quy định cũ, cần chuyển tiếp, xác định lại hoặc thuộc thủ tục riêng
  - ``: Chưa rõ

### `H05` (Bước 7) — **[Dropdown]**
- **Câu hỏi**: Đơn vị đã lập hồ sơ đề xuất cấp độ an toàn cho hệ thống đang vận hành chưa?
- **help**: Câu này chỉ kiểm tra bước lập hồ sơ. Thẩm quyền duyệt, nộp hồ sơ và biện pháp bảo vệ từng cấp độ cần đối chiếu riêng.
- **Lựa chọn**:
  - ``: Có
  - ``: Không
  - ``: Chưa rõ

