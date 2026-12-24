# Văn bản giao diện (UI Text) — Tuân thủ số

Nguồn giao diện: `web/src/ui/copy.ts` · Nguồn câu hỏi: `data/catalog.json` (bản `vn-2026.12.18`, schemaVersion 4).

> Tài liệu tham chiếu được sinh lại từ mã nguồn hiện hành. Khi sửa `web/src/ui/copy.ts` hoặc dữ liệu khảo sát, cập nhật lại tệp này.

---

# Giao diện người dùng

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
  - id: scope · label: Phạm vi & Pháp lý
  - id: privacy · label: Quyền riêng tư
  - id: about · label: Giới thiệu & Minh bạch
  - id: contact · label: Liên hệ

## `sessionBar`
- `pausedPrefix`: Đang tạm dừng
- `resumeBtn`: Quay lại khảo sát
- `resumeSummaryBtn`: Quay lại rà soát
- `resumeResultBtn`: Quay lại kết quả
- `expiryWarn`: Phiên sẽ tự đóng trong dưới 15 phút nữa. Hãy tải PDF để lưu kết quả.

## `home`
- `headline`: Tự kiểm tra nghĩa vụ pháp lý về dữ liệu trong 10 phút.
- `subtitle`: Đối chiếu hoạt động số theo luật Việt Nam và nhận ngay 3 việc cần ưu tiên.
- `startCta`: Bắt đầu rà soát
- `ctaNote`: Miễn phí · Không cần đăng nhập
- `dossierAria`: Xem trước báo cáo mẫu thật
- `dossierEyebrow`: BÁO CÁO MẪU
- `dossierTitle`: Hộ kinh doanh dùng đám mây & AI
- `dossierDistAria`: Phân bổ trạng thái nghĩa vụ theo số lượng
- `dossierObligationsMeta(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `dossierOpenFull`: Xem báo cáo mẫu →
- `statusShort`:
  - `GAP`: Cần làm
  - `REVIEW`: Xem xét
  - `UNKNOWN`: Chưa rõ
  - `OK`: Đã có
  - `EXEMPT`: Miễn trừ
  - `NA`: Không áp dụng
- `trustLegalTitle(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `trustLocalTitle`: 100% chạy tại máy
- `trustExportTitle`: Xuất PDF A4 & Word
- `trustNoScoreTitle`: Không chấm điểm %

## `survey`
- `steps`:
  - Bối cảnh & nhận diện đơn vị
  - Bảo vệ dữ liệu cá nhân
  - Quy mô, miễn trừ & đầu mối
  - Dịch vụ đám mây
  - Trí tuệ nhân tạo (AI)
  - Quản trị dữ liệu & Chuyển ra nước ngoài
  - An ninh mạng & Hệ thống tại VN
- `scopeLabel`: Toàn bộ hoạt động số của đơn vị
- `wholeUnitPrinciple`: Trả lời theo mức thận trọng cho toàn bộ hoạt động số của đơn vị: nếu bất kỳ luồng nào đang có hoặc sử dụng, chọn Có.
- `brandAria`: Tuân thủ số — Về trang chủ
- `briefingTitle`: Rà soát nghĩa vụ dữ liệu số theo từng câu hỏi.
- `briefingLead`: Trả lời theo thực tế toàn đơn vị.
- `briefingConditionalNote`: Mở khi phát sinh
- `briefingCoreBadge`: Mở đầu
- `briefingMapHeading`: Lộ trình 7 chuyên đề
- `briefingMapAria`: 7 chuyên đề rà soát thích ứng
- `briefingStartBtn`: Vào câu hỏi đầu tiên
- `briefingResumeBtn`: Tiếp tục khảo sát
- `briefingScopeNote`: Áp dụng cho đơn vị hoạt động hoặc sắp ra mắt tại VN.
- `briefingDuration`: 5–10 phút
- `briefingPrivacy`: Lưu tạm trong tab · Tự xóa khi đóng tab · Không gửi máy chủ
- `scopeAltBtn`: Ngoài phạm vi hoặc chưa rõ?
- `scopeAltTitle`: Phạm vi áp dụng của Tuân thủ số (S01)
- `scopeAltBody`: Công cụ dành cho doanh nghiệp, hộ kinh doanh, nhóm làm việc hoặc cá nhân ngoài khu vực nhà nước tại Việt Nam đang hoạt động hoặc chuẩn bị ra mắt. Nếu dự án mới ở mức ý tưởng cục bộ chưa có dữ liệu thật hoặc thuộc cơ quan nhà nước, công cụ chưa áp dụng.
- `scopeOutBtn`: Chọn "Không" — ngoài phạm vi
- `scopeUnsureBtn`: Chọn "Chưa rõ"
- `scopeChangeTitle`: Xác nhận đổi phạm vi áp dụng
- `scopeChangeConfirm(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `scopeChangeConfirmBtn`: Xóa câu trả lời & đổi phạm vi
- `scopeChangeCancelBtn`: Giữ lại câu trả lời
- `pauseBtn`: Tạm dừng
- `homeBtn`: Về trang chủ
- `localMeta`: 100% chạy tại máy · Lưu tạm theo tab
- `tocBtn`: Mục lục
- `drawerTitle`: Mục lục & chuyên đề thích ứng
- `drawerAria`: Mục lục chuyên đề khảo sát
- `drawerCloseAria`: Đóng mục lục
- `drawerHiddenLabel`: Tự ẩn
- `drawerStatusAnswered`: Đã trả lời
- `drawerStatusUnknown`: Chưa rõ
- `drawerStatusDanger`: Có dấu hiệu sự cố khẩn
- `drawerStatusUnanswered`: Chưa trả lời
- `checklistPrefix`: Phiếu: 
- `groupDataBasic`: Thông tin cơ bản
- `groupDataSensitive`: Dữ liệu nhạy cảm — làm mất miễn trừ Điều 38
- `groupDataNone`: Không có dữ liệu hoặc chưa rõ
- `questionPosAria(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `continueBtn`: Tiếp tục
- `finishQuestionBtn`: Xem kết quả rà soát
- `checklistConfirmBtn`: Xác nhận & tiếp tục
- `prevQuestionBtn`: Câu trước
- `nextQuestionBtn`: Câu tiếp theo
- `explainToggle`: Vì sao cần hỏi? · Căn cứ luật
- `explainCollapse`: Thu gọn căn cứ
- `explainLeanCite(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `mappingAria`: Tóm tắt lựa chọn thực tế từ phiếu nhận diện
- `branchLossTitle(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `branchLossBody(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `branchLossConfirm(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `branchLossKeep`: Giữ nguyên lựa chọn cũ (Esc)
- `urgentInlineTitle`: Xử lý sự cố ngay — không chờ hoàn tất khảo sát
- `urgentInlineBody`: Khoanh vùng nơi lộ thông tin, thu hồi quyền hoặc khóa đang bị lộ và báo ngay cho người phụ trách.
- `urgentBarText`: Sự cố khẩn: xử lý ngay, không chờ hoàn tất khảo sát.
- `urgentBarBtn`: Xem hướng dẫn
- `lockedOptionReasonCloud`: Lựa chọn tạm khóa vì bạn đang chọn Không dùng đám mây ở Phiếu nhận diện.
- `lockedOptionSwitchCloudBtn`: Đổi thành Có dùng đám mây & chọn mục này
- `switchedToCloudNotice`: Đã đổi thành Có dùng đám mây. Hãy trả lời nhanh các câu mới mở rồi tiếp tục.
- `missingField`: Chọn một phương án.
- `editingFromResultsBanner`: Đang chỉnh sửa từ trang kết quả
- `updateAndReturnBtn`: Cập nhật & xem lại kết quả
- `fillNewQuestionsBtn(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `resultsUpdatedNotice`: Đã cập nhật kết quả theo câu trả lời mới.
- `newQuestionsRequiredNotice(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `detourCloudBanner`: Đã mở khóa Dịch vụ đám mây
- `detourCloudFillBtn(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `detourTocBanner`: Đang sửa câu cũ qua Mục lục
- `detourReturnBtn(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `roadmapTitle(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `roadmapHiddenNote(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `roadmapDuration(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `roadmapStartBtn`: Bắt đầu phần chi tiết
- `roadmapChapterCount(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `roadmapTocLabel(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `whisperAdded(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `whisperRemoved(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `clearedOptionMsg`: Đã bỏ 1 lựa chọn ở bước sau để bạn chọn lại cho khớp.
- `outOfScopeTitleN`: Ngoài phạm vi rà soát của công cụ này
- `outOfScopeTitleU`: Chưa rõ phạm vi áp dụng
- `outOfScopeBody`: Công cụ dành cho doanh nghiệp, hộ kinh doanh, nhóm làm việc hoặc cá nhân ngoài khu vực nhà nước tại Việt Nam (đang hoạt động hoặc chuẩn bị ra mắt). Hãy xác định rõ đơn vị vận hành rồi chọn lại "Có" ở câu trên.
- `outOfScopeEditBtn`: Chọn lại "Có" để tiếp tục
- `restartBtn`: Làm khảo sát mới
- `resetConfirmText`: Xóa câu trả lời hiện tại để làm khảo sát mới?
- `resetCancel`: Giữ lại
- `resetConfirmOk`: Xóa và làm mới

## `summary`
- `title`: Xem lại & sửa câu trả lời
- `meta(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `readyStatus`: Sẵn sàng đối chiếu
- `revisitTag`: Nên xem lại
- `onlyUnknownBtn(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `editBtn`: Sửa
- `backBtn`: Quay lại kết quả
- `viewResultsBtn`: Quay lại kết quả

## `results`
- `title`: Kết quả tự rà soát
- `lead`: Phân loại theo 6 trạng thái gắn điều khoản luật. Không chấm điểm phần trăm tuân thủ.
- `opTitle`: Hồ sơ vận hành tự khai (từ Phiếu nhận diện thực tế)
- `opNote`: Tóm tắt ngữ cảnh thực tế đơn vị đã tích chọn — hiển thị tách biệt với các kết luận nghĩa vụ pháp lý Lean 4 bên dưới.
- `opEmpty`: Chưa tích chi tiết ở Phiếu nhận diện
- `editBtn`: Xem lại & sửa câu trả lời
- `heroPdfBtn`: Xuất PDF A4
- `railAria`: Hồ sơ vận hành và lưu báo cáo
- `sidebarAria`: Điều hướng báo cáo
- `navOverview`: Tổng quan
- `navActionable`: Cần xử lý
- `navAll`: Toàn bộ nghĩa vụ
- `navProfile`: Hồ sơ & Luật sư
- `fieldChartHeading`: Tải công việc theo 9 lĩnh vực
- `fieldChartSub`: Chọn một lĩnh vực để lọc danh sách nghĩa vụ bên dưới; nhấn lại để bỏ lọc.
- `fieldChartAllBtn(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `drawerAria`: Chi tiết nghĩa vụ
- `drawerPrevAria`: Nghĩa vụ trước
- `drawerNextAria`: Nghĩa vụ tiếp theo
- `drawerCloseAria`: Đóng bảng đọc
- `drawerQuickRead`: Đọc nhanh
- `drawerEditRelated`: Sửa câu trả lời liên quan
- `drawerRelatedPrefix`: Câu liên quan:
- `drawerShortcuts`: ←/→ chuyển mục · Esc đóng
- `unknownBannerTitle(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `unknownBannerBody`: Bổ sung câu trả lời sẽ chuyển mục này sang kết luận rõ ràng (Cần làm hoặc Đã có).
- `unknownBannerCta`: Xem & bổ sung ngay →
- `scopeLabel`: Phạm vi
- `scopeValue`: Toàn bộ hoạt động số của đơn vị
- `boundaryNotes`:
  - Nếu đơn vị vừa tự quyết định mục đích dữ liệu (bên kiểm soát) vừa nhận xử lý dữ liệu thuê cho đối tác doanh nghiệp khác (bên xử lý B2B / PROC), hãy đối chiếu riêng các điều khoản hợp đồng xử lý thuê theo vai trò từng luồng.
  - Nếu đơn vị vận hành nhiều hệ thống AI với mức độ rủi ro khác nhau, hãy trả lời theo hệ thống có mức rủi ro cao nhất và rà soát tách biệt từng hệ thống khi lập hồ sơ phân loại.
- `countsAria`: Số lượng nghĩa vụ theo 6 trạng thái
- `attentionHeading`: Điểm cần chú ý ngay
- `urgentCardHeading`: Cảnh báo sự cố khẩn cần xử lý ngay
- `urgentCardBtn`: Xem chi tiết mục sự cố
- `unknownHeading(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `unknownAffectedPrefix`: Ảnh hưởng tới:
- `unknownFixBtn`: Sửa câu này
- `emptyNaNote`: Chưa phát sinh nghĩa vụ nào cho lượt này. Hãy kiểm tra lại câu trả lời hoặc làm khảo sát mới.
- `calmOkNote`: Không phát sinh mục Cần làm hoặc Cần xem xét riêng theo tự khai. Hãy tải báo cáo để lưu hồ sơ nội bộ và rà soát lại khi có thay đổi về dữ liệu hoặc quy trình.
- `calloutTitles`:
  - `preBetaSanction`: Đang ẩn mức xử phạt
  - `coreDisclosure`: Phạm vi bản Cơ bản
  - `emptyNa`: Chưa phát sinh nghĩa vụ
  - `calmOk`: Chưa có việc cần làm
- `scopeDetailsSummary`: Hồ sơ đã xét, lưu ý ranh giới & phạm vi chưa đánh giá
- `scopeProfileHeading`: Thông tin đơn vị đã xét
- `scopeBoundaryHeading`: Lưu ý ranh giới khi áp dụng toàn đơn vị
- `scopeExcludedHeading`: Nội dung chưa đánh giá trong công cụ này
- `prioritiesNote`: Thứ tự gợi ý
- `priorityRank(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `priorityOwnerLabel`: Phụ trách:
- `priorityDetailBtn`: Xem chi tiết
- `copyPrioritiesBtn`: Sao chép 3 việc ưu tiên
- `copiedPrioritiesBtn`: Đã sao chép
- `copiedPrioritiesStatus`: Đã sao chép tóm tắt việc ưu tiên (không chứa dữ liệu nhạy cảm).
- `copyFailStatus`: Không tự sao chép được; hãy mở chi tiết hoặc tải PDF.
- `bottomBarHeading`: Bước tiếp theo sau khi đọc báo cáo
- `bottomBarSub(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `bottomPdfBtn`: Tải bản PDF A4
- `bottomNextFlowBtn`: Làm khảo sát mới
- `handoffMailtoBtn(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `handoffCopyBtn`: Sao chép mẫu thư
- `handoffCopiedBtn`: Đã chép mẫu thư
- `handoffCopiedStatus(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `handoffGuardrail`: Chỉ điền sẵn mã mục (ví dụ HS02, XB01) và nhóm đơn vị — tuyệt đối không đính kèm PDF hay dữ liệu thật.
- `detailsHeading`: Chi tiết từng nghĩa vụ
- `filterActionable`: Cần xử lý
- `filterAll`: Tất cả mục
- `subFilterAria`: Thu hẹp trong nhóm Cần xử lý
- `subFilterAllActionable`: Tất cả cần xử lý
- `subFilterGap`: Cần làm
- `subFilterReview`: Cần xem xét riêng
- `subFilterUnknown`: Thiếu thông tin
- `filterTopicLabel`: Lĩnh vực
- `filterStatusLabel`: Trạng thái
- `filterAllOption`: Tất cả
- `searchPlaceholder`: Tìm nghĩa vụ, điều luật…
- `searchAria`: Tìm kiếm nghĩa vụ và điều khoản pháp luật
- `searchClearAria`: Xóa từ khóa tìm kiếm
- `clearSearchBtn`: Xóa từ khóa
- `showAllBtn`: Xem tất cả mục
- `showAllMatchesBtn(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `clearFilterBtn`: Xóa lọc
- `topicsHeading`: 9 lĩnh vực
- `topicsSub`: Chọn một lĩnh vực để xem nghĩa vụ trong ô bên phải.
- `topicTotal(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `topicActionable(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `topicOpenBtn(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `topicOpenEmptyBtn`: Mở danh sách nghĩa vụ
- `topicAllBtn(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `topicEmpty`: Không có nghĩa vụ nào trong lĩnh vực này.
- `topicInspectorAria`: Nghĩa vụ trong lĩnh vực đang xem
- `topicTileAria(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `expandAllBtn`: Mở tất cả
- `collapseAllBtn`: Thu gọn
- `shownCount(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `shownEmpty(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `emptyFilter`: Không có mục nào khớp bộ lọc đang chọn.
- `emptySearch(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `emptySearchInFilter(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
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
- `ruleUnknownPrefix`: Nếu kiểm tra lại thấy còn thiếu, hãy tham khảo hướng dẫn sau. 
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
- `title`: Lưu báo cáo
- `downloadPdf`: Tải PDF
- `pdfLabel`: PDF A4
- `pdfDesc`: In ấn, gửi lãnh đạo & lưu hồ sơ
- `downloadDocx`: Word
- `docxDesc`: Chỉnh sửa, thêm ghi chú nội bộ
- `downloadMd`: Markdown
- `mdDesc`: Dán vào Notion, Docs, kho lưu trữ
- `moreFormatsAria`: Chọn định dạng khác
- `localBadge`: Tạo tại máy
- `openPdf`: Mở tệp PDF
- `printPdf`: In
- `creatingPdf`: Đang tạo tệp PDF trên máy bạn…
- `createdPdf`: Đã tạo PDF A4. Nếu máy không tự tải, bấm "Mở tệp PDF" trong 1 phút.
- `pdfExpired`: Liên kết tạm đã hết hạn. Bấm tải lại bất cứ lúc nào.
- `pdfError`: Chưa tạo được PDF lúc này. Hãy thử lại hoặc chọn "In".
- `pdfPopupError`: Trình duyệt không tự tải. Bấm "Mở tệp PDF" để lưu.
- `retryPdf`: Thử tải lại PDF
- `creatingDocx`: Đang tạo tệp Word (.docx) trên máy bạn…
- `createdDocx(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `docxError`: Chưa tạo được tệp Word. Hãy thử lại.
- `creatingMd`: Đang tạo tệp văn bản…
- `createdMd(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `mdError`: Chưa tạo được tệp văn bản. Hãy thử lại.
- `previewSummary`: Cấu trúc tệp
- `securityNote`: Xóa phiên trên web không xóa tệp đã lưu.

## `scopePage`
- `title`: Phạm vi & Pháp lý
- `lead`: 14 văn bản luật đang áp dụng, 1 văn bản sắp có hiệu lực và cách đọc 6 trạng thái kết quả.
- `lawsHeading`: Văn bản pháp luật đang đối chiếu
- `filterAria`: Lọc nhóm văn bản pháp lý
- `searchPlaceholder`: Tìm tên văn bản, số hiệu, nội dung…
- `searchAria`: Tìm kiếm văn bản pháp luật
- `searchClearAria`: Xóa từ khóa tìm kiếm
- `shownCount(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `emptySearch(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `emptySearchInGroup(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `showAllLawsBtn(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `clearSearchBtn`: Xóa từ khóa
- `colTitle`: Văn bản pháp lý
- `colGroup`: Nhóm
- `colDate`: Hiệu lực
- `colLink`: Văn bản gốc
- `openSource`: Xem văn bản
- `openPdfSource`: Xem bản PDF
- `pendingSource`: Thông tin công bố
- `statusesHeading`: Cách đọc 6 trạng thái kết quả
- `statusDescriptions`:
  - `GAP`: Còn thiếu theo tự khai — cần làm ngay hoặc hoàn thiện trước khi ra mắt.
  - `REVIEW`: Cần người có chuyên môn hoặc luật sư rà lại tình huống thực tế.
  - `UNKNOWN`: Chưa đủ thông tin vì còn câu chọn "Chưa rõ". Bấm sửa ngay trên trang kết quả.
  - `OK`: Ghi nhận tự khai đã có kèm minh chứng nên lưu. Không phải chứng nhận tuân thủ.
  - `EXEMPT`: Thuộc diện miễn trừ hẹp theo quy mô; các nghĩa vụ còn lại vẫn áp dụng.
  - `NA`: Chưa phát sinh với phạm vi hoạt động số đang xét.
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
- `title`: Quyền riêng tư
- `lead`: Câu trả lời và tệp PDF chỉ xử lý trên thiết bị của bạn, không gửi về máy chủ.
- `pillars`:
  - icon: lock · title: Không tài khoản, không dữ liệu thật · body: Không cần đăng nhập; không phải nhập tên công ty, mã số thuế hay danh sách khách hàng.
  - icon: clock · title: Chỉ chạy trên máy bạn, tự xóa khi đóng tab · body: Phiên đang làm được lưu tạm trong sessionStorage của riêng tab (để không mất khi tải lại trang), tự xóa khi đóng tab, bấm xóa phiên hoặc sau 8 giờ. Không dùng localStorage, cookie hay IndexedDB.
  - icon: shield · title: Bạn toàn quyền giữ tệp tải về · body: Báo cáo PDF tạo ngay tại máy. Hệ thống phát trang không bao giờ nhận đáp án khảo sát.
- `tableHeading`: Thông tin nằm ở đâu và khi nào xóa
- `tableHeaders`:
  - Loại thông tin
  - Nơi xử lý
  - Thời điểm xóa & ranh giới
- `lifecycleRows`:
  - 0: Câu trả lời & kết quả · 1: Lưu tạm trong sessionStorage của riêng tab đang mở (hoặc chỉ trong RAM nếu trình duyệt chặn). · 2: Tự xóa khi bấm xóa phiên / làm lại từ đầu, đóng tab hoặc sau 8 giờ. Tải lại trang vẫn giữ phiên trong tab; không lưu khi xem báo cáo mẫu.
  - 0: Tệp PDF, Word, Markdown & bản in · 1: Tạo trực tiếp trên thiết bị của bạn. · 2: Tệp tải về máy hoặc bản in giấy do bạn tự lưu giữ.
  - 0: Lưu lượng tải trang web · 1: Hệ thống phân phối Cloudflare Workers. · 2: Chỉ xử lý kết nối tải trang tĩnh; không thu thập đáp án hay theo dõi hành vi.
  - 0: Liên kết văn bản luật gốc · 1: Chỉ mở khi bạn bấm sang Cổng Chính phủ. · 2: Mở tab mới không kèm dữ liệu phiên.
- `verifyHeading`: Dành cho bộ phận kỹ thuật / IT
- `verifySummaryMeta`: Tự kiểm chứng qua DevTools · CSP · sessionStorage theo tab
- `verifyTableHeading`: Các bước tự kiểm chứng trên trình duyệt
- `verifyTableHeaders`:
  - Mục kiểm tra
  - Thao tác
  - Kết quả mong đợi
- `verifyRows`:
  - label: Lưu lượng mạng · action: Mở DevTools (F12 → Network) trong lúc trả lời khảo sát và xuất PDF. · expected: 0 kết nối gửi dữ liệu ra ngoài; trình duyệt chặn qua chính sách CSP  · code: connect-src 'none'
  - label: Lưu trữ cục bộ · action: Kiểm tra mục Application / Storage trên DevTools. · expected: 0 cookie, 0 localStorage, 0 IndexedDB; chỉ 1 khóa sessionStorage có phiên bản (tuanthuso.session.v1) khi có phiên khảo sát đang làm; không lưu dữ liệu báo cáo mẫu T101/T01. · code: 

## `aboutPage`
- `title`: Giới thiệu & Minh bạch
- `lead`: Công cụ cộng đồng miễn phí do Qoreveil và Công ty TNHH Luật Tân Sơn phát triển, giúp hộ kinh doanh và doanh nghiệp hiểu rõ nghĩa vụ dữ liệu.
- `partnerHeading`: Đơn vị hợp tác & Tác giả
- `partnerTechLabel`: Phát triển công nghệ
- `partnerLegalLabel`: Chuyên môn & phê duyệt pháp lý
- `partnerSourceLabel`: Mã nguồn mở
- `howHeading`: Nguyên tắc vận hành
- `howItems`:
  - icon: shield · title: Miễn phí và độc lập · body: Không thu phí, không quảng cáo, không nhận tài trợ từ nhà cung cấp hạ tầng hay AI.
  - icon: eye · title: Rõ căn cứ, không chấm điểm % · body: Mọi kết luận dẫn thẳng về điều khoản luật và câu đã chọn; không cấp chứng nhận.
  - icon: clock · title: Cập nhật theo mốc luật · body: Khóa ngày đối chiếu rõ ràng và chủ động nâng cấp trước mốc 01/07/2027.
- `techDrawerSummary`: Dành cho bộ phận kỹ thuật
- `techDrawerMeta`: Kiểm chứng logic Lean 4 · Sổ rà 118 dòng · Lịch sử phiên bản
- `techReleaseLabel`: Hiệu lực & phiên
- `techApprovalLabel`: Phê duyệt & cổng Z
- `techIntegrityLabel`: Toàn vẹn dữ liệu
- `techLeanLabel`: Chứng minh logic Lean 4
- `techLeanMeta`: 19 định lý · 81 tổ hợp · 120 tình huống chuẩn · 0 điểm chưa khớp khả dĩ
- `techHistoryLabel`: Lịch sử phiên bản
- `techHistoryItems`:
  - version: vn-2026.12.18 · current: true · summary: Hoàn tất phê duyệt pháp lý và tối ưu trải nghiệm đại chúng.
  - version: Bản 1.3 · current: false · summary: Hộ kinh doanh, cá nhân và giai đoạn chuẩn bị ra mắt.
  - version: Bản 1.2 · current: false · summary: Hợp đồng đám mây, AI định kỳ và nhật ký 12 tháng.
  - version: Bản 1.1 · current: false · summary: Khung doanh nghiệp.
- `techLimitsHeading`: Giới hạn của kiểm chứng kỹ thuật
- `techLimits`:
  - Lean 4 chứng minh tính nhất quán của cây quy tắc (19 định lý L1–L19 trên 81 tổ hợp, 120 tình huống chuẩn, 0 điểm chưa khớp khả dĩ), không thay luật sư thẩm định tình huống thực tế.
  - Công cụ không quét mã nguồn, không kiểm tra cấu hình máy chủ hay đọc hợp đồng giấy.
- `recallHeading`: Xử lý khi phát hiện sai sót trọng yếu
- `recallBody`: Phiên bản ảnh hưởng sẽ tạm ngừng xuất báo cáo mới và công bố rõ danh sách mục cần rà lại.

## `contactPage`
- `title`: Liên hệ & Góp ý
- `lead`: Gửi góp ý câu chữ, nội dung pháp lý hoặc báo lỗi qua ứng dụng email trên máy bạn.
- `topicHeading`: Bạn muốn trao đổi về việc gì?
- `topics`:
  - id: legal · icon: scale · label: Góp ý nội dung pháp lý
  - id: bug · icon: bug · label: Báo lỗi hiển thị hoặc kỹ thuật
  - id: improve · icon: chat · label: Đề xuất cải thiện câu hỏi
  - id: privacy · icon: ACCOUNT · label: Hợp tác hoặc hỏi thêm
- `noteLabel`: Lời nhắn
- `noteOptional`: Không bắt buộc
- `notePlaceholder`: Ví dụ: Mục dữ liệu nhạy cảm ở chuyên đề Bảo vệ dữ liệu cá nhân nên thêm ví dụ cho cửa hàng hoặc phòng khám…
- `guardrail`: Không đính kèm PDF hay dữ liệu thật · Tự xóa khi rời trang.
- `emailBtn`: Mở ứng dụng email để gửi
- `mailtoTriggeredStatus`: Đã gọi ứng dụng email trên máy. Nếu trình duyệt không tự mở, hãy bấm "Sao chép email & mẫu thư" để dán vào Gmail hoặc webmail.
- `copyBtn`: Sao chép email & mẫu thư
- `copiedBtn`: Đã sao chép
- `copiedStatus(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `copyFailStatus(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
- `directHeading`: Gửi trực tiếp qua email
- `directCopyBtn`: Sao chép
- `directCopiedBtn`: Đã chép
- `tipsHeading`: Gợi ý để phản hồi nhanh hơn
- `tips`:
  - Ghi rõ tên nghĩa vụ (hoặc mã đối chiếu ở cuối mục chi tiết, ví dụ CN05, XB01) nếu góp ý về một điều khoản cụ thể.
  - Nêu thiết bị và trình duyệt đang dùng nếu bạn báo lỗi hiển thị hoặc thao tác.
  - Nếu góp ý cập nhật văn bản mới ban hành, hãy kèm số hiệu văn bản để nhóm dễ đối chiếu.

## `footer`
- `homeLink`: Về trang tự rà soát
- `asOfPrefix`: Mốc luật
- `disclaimerLabel`: Tự rà soát nội bộ
- `disclaimerNote`: Không thay thế tư vấn pháp lý.
- `disclaimer`: Tự rà soát nội bộ · Không thay thế tư vấn pháp lý.

## `common`
- `reloadBtn`: Tải lại trang
- `closeLabel`: Đóng

## `sample`
- `startOwnBtn`: Bắt đầu rà soát của bạn
- `startNewBtn`: Bắt đầu rà soát mới
- `eyebrow`: BÁO CÁO MẪU
- `watermark`: BÁO CÁO MẪU — KHÔNG PHẢI KẾT QUẢ CỦA ĐƠN VỊ
- `exportPdf`: Tải báo cáo mẫu (PDF)
- `exportWord`: Tải báo cáo mẫu (Word)
- `exportMarkdown`: Tải báo cáo mẫu (Markdown)
- `exportPrint`: In báo cáo mẫu
- `exportPrintDesc`: Mở hộp thoại in bản mẫu của trình duyệt
- `exportStatus`:
  - `creatingPdf`: Đang tạo báo cáo mẫu PDF trên máy bạn…
  - `createdPdf`: Đã tạo báo cáo mẫu PDF. Nếu máy không tự tải, bấm "Mở tệp PDF" trong 1 phút.
  - `pdfExpired`: Liên kết báo cáo mẫu tạm đã hết hạn. Bấm tải lại bất cứ lúc nào.
  - `pdfError`: Chưa tạo được báo cáo mẫu PDF lúc này. Hãy thử lại hoặc chọn "In báo cáo mẫu".
  - `pdfPopupError`: Trình duyệt không tự tải báo cáo mẫu. Bấm "Mở tệp PDF" để lưu.
  - `retryPdf`: Thử tải lại báo cáo mẫu PDF
  - `creatingDocx`: Đang tạo báo cáo mẫu Word (.docx) trên máy bạn…
  - `createdDocx(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
  - `docxError`: Chưa tạo được báo cáo mẫu Word. Hãy thử lại.
  - `creatingMd`: Đang tạo báo cáo mẫu Markdown…
  - `createdMd(…)`: hàm tạo chuỗi (xem `web/src/ui/copy.ts`)
  - `mdError`: Chưa tạo được báo cáo mẫu Markdown. Hãy thử lại.

---

# Bộ câu hỏi khảo sát (Survey Questions)

Nguồn: `data/catalog.json`

Bản phát hành `vn-2026.12.18` (`schemaVersion=4`, `state=approved`, `asOf=2026-12-18`, hiệu lực đến trước `2027-07-01`). Tổng `74` câu hỏi ở cấu hình `full`; cấu hình `core` dùng `66` câu.

## `statusLabels`
- `GAP`: Cần làm
- `UNKNOWN`: Thiếu thông tin
- `REVIEW`: Cần xem xét riêng
- `OK`: Đã có (theo tự khai)
- `EXEMPT`: Được miễn (theo tự khai)
- `NA`: Không áp dụng

## `questions` (74 câu)

### `S01` (Bước 1 · nhóm S · Bối cảnh đơn vị)
- **Câu hỏi**: Hoạt động này thuộc doanh nghiệp, hộ kinh doanh, nhóm làm việc hoặc cá nhân tại Việt Nam (không phải cơ quan nhà nước), đang hoạt động hoặc đang chuẩn bị ra mắt?
- **help**: Mỗi lượt chỉ nên xét một công việc cụ thể, ví dụ quản lý danh sách khách hàng, lưu hồ sơ nhân viên hoặc gửi yêu cầu qua AI. Nếu mới là ý tưởng, chỉ chạy thử trên máy bằng dữ liệu giả hoặc dùng riêng cá nhân không kinh doanh, chọn Không.
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `S02` (Bước 1 · nhóm S · Bối cảnh đơn vị)
- **Câu hỏi**: Hiện tại, hoạt động này có dấu hiệu rò rỉ dữ liệu, lộ mật khẩu quản trị hoặc sự cố an ninh mạng không?
- **help**: Chỉ chọn tình trạng, không nhập mật khẩu hay dữ liệu thật vào đây. Tính cả việc gửi nhầm danh sách khách ra ngoài, mở công khai thư mục lưu tệp, lộ khóa truy cập hoặc dán dữ liệu khách thật vào công cụ AI công cộng. Nếu đang có sự cố, hãy xử lý ngay mà không cần chờ xong khảo sát.
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `S03` (Bước 1 · nhóm S · Bối cảnh đơn vị)
- **Câu hỏi**: Đơn vị nào trực tiếp đứng tên vận hành hoạt động này tại Việt Nam?
- **help**: Tính theo bên đứng tên hợp đồng, tài khoản phần mềm, tên miền hoặc trực tiếp giao dịch với khách hàng. Nhóm làm chung chưa lập công ty hay hộ kinh doanh thì chọn Cá nhân hoặc nhóm chưa đăng ký kinh doanh.
- **Lựa chọn**:
  - `ORG`: Doanh nghiệp hoặc tổ chức ngoài nhà nước đã thành lập hợp pháp
  - `HOUSEHOLD`: Hộ kinh doanh đã đăng ký tại Việt Nam
  - `INDIV`: Cá nhân hoặc nhóm chưa đăng ký doanh nghiệp, tổ chức hay hộ kinh doanh
  - `U`: Chưa rõ

### `S04` (Bước 1 · nhóm S · Bối cảnh đơn vị)
- **Câu hỏi**: Hoạt động này hiện đang ở giai đoạn nào?
- **help**: Chỉ cần có khách hàng thật, người dùng thử bên ngoài hoặc nhân viên thật phát sinh dữ liệu là tính Đang hoạt động. Nếu đang xây dựng với dữ liệu mẫu để chuẩn bị chạy, chọn Đang chuẩn bị ra mắt và trả lời các câu sau theo những gì đã sẵn sàng trước ngày ra mắt.
- **Lựa chọn**:
  - `LIVE`: Đang hoạt động (đã có khách hàng, người dùng hoặc nhân sự thật)
  - `PRE_BETA`: Đang chuẩn bị ra mắt (sắp khai trương website, mở ứng dụng hoặc chạy thử nghiệm, chưa có dữ liệu khách thật)
  - `U`: Chưa rõ

### `D01` (Bước 2 · nhóm D · Hoạt động đang xét)
- **Câu hỏi**: Đơn vị giữ vai trò gì với nhóm dữ liệu số này?
- **help**: Theo Luật Dữ liệu, cả tổ chức lẫn cá nhân đều có thể là chủ sở hữu (có quyền quyết định với dữ liệu của mình) hoặc chủ quản (xây dựng, quản lý, vận hành dữ liệu theo yêu cầu của chủ sở hữu). Vai trò này tách biệt với vai trò xử lý dữ liệu cá nhân ở Bước 3.
- **Lựa chọn**:
  - `OWNER`: Chủ sở hữu dữ liệu
  - `MANAGER`: Đơn vị quản lý, vận hành (chủ quản)
  - `BOTH`: Cả hai vai trò
  - `NEITHER`: Không thuộc hai vai trò trên
  - `U`: Chưa rõ

### `D02` (Bước 2 · nhóm D · Hoạt động đang xét)
- **Câu hỏi**: Nhóm dữ liệu này đã được phân loại theo mức độ quan trọng chưa?
- **help**: Đối chiếu với Danh mục tại Quyết định 20/2025/QĐ-TTg. Nếu thuộc cả hai nhóm thì chọn cốt lõi. Phần lớn dữ liệu kinh doanh thường ngày của cửa hàng và doanh nghiệp vừa và nhỏ thuộc nhóm dữ liệu thông thường sau khi đối chiếu. Dữ liệu cá nhân nhạy cảm không tự động là dữ liệu cốt lõi.
- **Lựa chọn**:
  - `CORE`: Đã xếp vào nhóm dữ liệu cốt lõi
  - `IMPORTANT`: Đã xếp vào nhóm dữ liệu quan trọng (ngoài nhóm cốt lõi)
  - `OTHER`: Đã đối chiếu và xếp vào nhóm dữ liệu thông thường
  - `UNSET`: Chưa phân loại
  - `U`: Chưa rõ

### `D03` (Bước 2 · nhóm D · Hoạt động đang xét)
- **Câu hỏi**: Đơn vị của tôi đã có quy trình quản lý và kiểm tra chất lượng dữ liệu chưa?
- **help**: Ví dụ: quy định ai được thêm, sửa hoặc xuất danh sách khách hàng và cách xử lý khi phát hiện thông tin nhập sai. Hộ kinh doanh nhỏ có thể dùng quy ước gọn phù hợp thực tế.
- **when**: `["ref","hasDataRole"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `D04` (Bước 2 · nhóm D · Hoạt động đang xét)
- **Câu hỏi**: Đơn vị của tôi đã đánh giá rủi ro và áp dụng biện pháp bảo vệ nhóm dữ liệu này chưa?
- **help**: Ví dụ: đã liệt kê nguy cơ mất hoặc lộ dữ liệu (mất máy, nhân viên nghỉ việc còn giữ tệp, lộ mật khẩu) và đặt các biện pháp bảo vệ tương ứng.
- **when**: `["ref","manages"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `D05` (Bước 2 · nhóm D · Hoạt động đang xét)
- **Câu hỏi**: Đơn vị đã có cách tiếp nhận và xử lý yêu cầu thu hồi, xóa hoặc hủy dữ liệu chưa?
- **help**: Cần có kênh tiếp nhận rõ ràng và bước kiểm tra nghĩa vụ phải lưu giữ theo luật thuế, kế toán trước khi xóa.
- **when**: `["ref","manages"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `P01` (Bước 3 · nhóm P · Hoạt động đang xét)
- **Câu hỏi**: Nhóm dữ liệu này có thể xác định hoặc giúp nhận diện một cá nhân cụ thể không?
- **help**: Gồm mọi thông tin nhận ra được một người thật: họ tên, số điện thoại, địa chỉ, email có tên, số CCCD, mã khách hàng gắn bảng danh bạ, lịch sử truy cập có IP hoặc nội dung khách gửi vào AI. Thay tên bằng mã nhưng vẫn còn bảng đối chiếu vẫn tính là nhận diện được.
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `P02` (Bước 3 · nhóm P · Hoạt động đang xét)
- **Câu hỏi**: Đơn vị giữ vai trò gì khi xử lý nhóm dữ liệu cá nhân này?
- **help**: Cửa hàng, doanh nghiệp tự thu thập và dùng dữ liệu cho khách hàng hay nhân viên của mình thường tự quyết định và trực tiếp xử lý. Nếu chỉ làm gia công hoặc xử lý hộ khách hàng doanh nghiệp theo hợp đồng, chọn Chỉ xử lý thay bên khác.
- **when**: `["ref","personal"]`
- **Lựa chọn**:
  - `CTRL`: Đơn vị tự quyết định mục đích và giao bên khác xử lý
  - `BOTH`: Đơn vị tự quyết định mục đích và trực tiếp xử lý
  - `PROC`: Chỉ xử lý thay cho bên khác theo hợp đồng
  - `THIRD`: Bên thứ ba khác
  - `U`: Chưa rõ

### `P03` (Bước 3 · nhóm P · Hoạt động đang xét)
- **Câu hỏi**: Hoạt động này có chứa dữ liệu cá nhân nhạy cảm không?
- **help**: Ví dụ: hồ sơ sức khỏe, thông tin tài chính/thẻ ngân hàng, sinh trắc học, định vị giao hàng hoặc dữ liệu theo dõi hành vi dùng dịch vụ trên mạng (như công cụ thống kê hành vi gắn trên website). Xem Điều 4 NĐ 356. Lưu ý: nếu trực tiếp xử lý dữ liệu nhạy cảm, hộ kinh doanh và doanh nghiệp nhỏ không còn hưởng miễn trừ Điều 38.
- **when**: `["ref","personal"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `P04` (Bước 3 · nhóm P · Hoạt động đang xét)
- **Câu hỏi**: Đơn vị đã xác định mục đích cụ thể và giới hạn việc xử lý trong đúng phạm vi đó chưa?
- **help**: Đối chiếu từng cột thông tin đang thu thập (kể cả lịch sử truy cập, công cụ đo lường hoặc nội dung gửi AI) để bảo đảm không thu thừa so với mục đích đã thông báo.
- **when**: `["ref","personal"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `P05` (Bước 3 · nhóm P · Hoạt động đang xét)
- **Câu hỏi**: Đơn vị đã giới hạn người được truy cập, quy định cách xử lý và đặt biện pháp bảo mật riêng cho dữ liệu nhạy cảm chưa?
- **help**: Chỉ chọn Có khi đã làm đủ cả ba: giới hạn người xem, có quy trình xử lý và có biện pháp bảo mật.
- **when**: `["ref","sensitive"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `P06` (Bước 3 · nhóm P · Hoạt động đang xét)
- **Câu hỏi**: Đơn vị đã có cách tiếp nhận, người phụ trách và hướng dẫn để cá nhân thực hiện quyền xem, sửa hoặc xóa dữ liệu của họ chưa?
- **help**: Ví dụ: khách hàng biết rõ email hoặc biểu mẫu để yêu cầu chỉnh sửa, xóa thông tin và có người trong đơn vị thực hiện được trên hệ thống cùng bản sao lưu.
- **when**: `["ref","controller"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `P07` (Bước 3 · nhóm P · Hoạt động đang xét)
- **Câu hỏi**: Trong hoạt động này có khâu thu thập dữ liệu cá nhân do đơn vị quyết định không?
- **help**: Tính cả phiếu đăng ký giấy, biểu mẫu website, tin nhắn khách gửi, hoặc việc thuê bên khác và gắn nút đăng nhập bên thứ ba.
- **when**: `["ref","controller"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `P08` (Bước 3 · nhóm P · Hoạt động đang xét)
- **Câu hỏi**: Trước khi thu thập dữ liệu cá nhân, đơn vị dựa trên căn cứ nào?
- **help**: Nếu mỗi mục đích có căn cứ khác nhau thì xét riêng từng lượt. Việc có điều khoản sử dụng chung trên website chưa tự chứng minh thuộc diện miễn xin đồng ý.
- **when**: `["ref","collects"]`
- **Lựa chọn**:
  - `CONSENT`: Đã xin và nhận được sự đồng ý trước khi thu thập
  - `OTHER`: Thuộc trường hợp pháp luật không yêu cầu xin đồng ý
  - `NONE`: Chưa xin đồng ý và chưa xác định căn cứ khác
  - `U`: Chưa rõ

### `P09` (Bước 3 · nhóm P · Hoạt động đang xét)
- **Câu hỏi**: Người dùng có được thông báo rõ loại dữ liệu, mục đích, đơn vị xử lý, quyền nghĩa vụ và tự chọn đồng ý riêng cho từng mục đích không?
- **help**: Chọn Không nếu biểu mẫu có ô đồng ý đánh dấu sẵn, gộp đồng ý nhận quảng cáo vào nút Tiếp tục, ép đồng ý mục đích khác hoặc coi sự im lặng là đồng ý.
- **when**: `["ref","consent"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `P10` (Bước 3 · nhóm P · Hoạt động đang xét)
- **Câu hỏi**: Đơn vị có lưu bằng chứng kiểm chứng được ai đã đồng ý, vào lúc nào và đồng ý nội dung gì không?
- **help**: Ví dụ: phiếu có chữ ký, email xác nhận hoặc bản ghi hệ thống lưu mã người dùng, ngày giờ, phiên bản chính sách và thao tác xác nhận.
- **when**: `["ref","consent"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `P11` (Bước 3 · nhóm P · Hoạt động đang xét)
- **Câu hỏi**: Khi xin đồng ý, đơn vị có thông báo rõ đây là dữ liệu cá nhân nhạy cảm không?
- **help**: Chọn Có nếu thông báo trước khi khách đồng ý nêu rõ dữ liệu thuộc nhóm nhạy cảm. Nếu chưa kiểm tra lại biểu mẫu, chọn Chưa rõ.
- **when**: `["all",["ref","consent"],["ref","sensitive"]]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `P12` (Bước 3 · nhóm P · Hoạt động đang xét)
- **Câu hỏi**: Đơn vị đã ký thỏa thuận xử lý với bên giao dữ liệu trước khi nhận và chỉ xử lý trong phạm vi đó chưa?
- **help**: Nếu đã nhận dữ liệu trước khi có thỏa thuận thì chọn Không, kể cả khi hiện giờ đã ký bổ sung.
- **when**: `["ref","processor"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `P13` (Bước 3 · nhóm P · Hoạt động đang xét)
- **Câu hỏi**: Hoạt động này có chuyển giao dữ liệu cá nhân nhạy cảm cho bên khác theo Điều 7 NĐ 356 không?
- **help**: Tính cả việc chuyển giao trong nước (ngoại trừ trường hợp cung cấp theo từng yêu cầu riêng của chính chủ thể dữ liệu tại khoản 6 Điều 7 NĐ 356). Nếu mới biết có dùng đám mây mà chưa rõ có phải chuyển giao không, chọn Cần rà phạm vi áp dụng.
- **when**: `["ref","sensitive"]`
- **Lựa chọn**:
  - `Y`: Có chuyển giao
  - `N`: Đã xác minh không có chuyển giao
  - `CHECK`: Cần rà phạm vi áp dụng
  - `U`: Chưa rõ

### `P14` (Bước 3 · nhóm P · Hoạt động đang xét)
- **Câu hỏi**: Khi chuyển giao dữ liệu nhạy cảm, đơn vị đã áp dụng đủ bảo mật thiết bị lưu và truyền, mã hóa, ẩn danh và biện pháp bảo mật khác chưa?
- **help**: Chỉ chọn Có khi đã áp dụng đủ các nhóm biện pháp. Biết chắc còn thiếu một nhóm chọn Không; chưa kiểm tra chọn Chưa rõ.
- **when**: `["ref","sensitiveTransfer"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `E01` (Bước 4 · nhóm E · Toàn đơn vị)
- **Câu hỏi**: Doanh nghiệp thuộc nhóm quy mô nào theo hồ sơ pháp lý hiện tại?
- **help**: Các câu từ E01 đến E05 tính trên toàn doanh nghiệp. Không tự đoán theo số nhân viên hay tuổi công ty; đối chiếu hồ sơ xác định doanh nghiệp siêu nhỏ, nhỏ hoặc khởi nghiệp. Nếu chưa kiểm tra, chọn Chưa rõ.
- **when**: `["all",["ref","personal"],["ref","isOrg"]]`
- **Lựa chọn**:
  - `MICRO`: Doanh nghiệp siêu nhỏ
  - `SMALL`: Doanh nghiệp nhỏ hoặc khởi nghiệp đủ điều kiện (ngoài nhóm siêu nhỏ)
  - `OTHER`: Doanh nghiệp vừa, lớn hoặc không thuộc hai nhóm trên
  - `U`: Chưa rõ

### `E02` (Bước 4 · nhóm E · Toàn đơn vị)
- **Câu hỏi**: Đơn vị có kinh doanh dịch vụ xử lý dữ liệu cá nhân thuộc danh mục tại Điều 21 NĐ 356 không?
- **help**: Xét dịch vụ đơn vị bán ra cho khách hàng (ví dụ cung cấp phần mềm tự động xử lý dữ liệu thay khách), không tính việc đơn vị tự mua phần mềm về dùng nội bộ.
- **when**: `["ref","personal"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `E03` (Bước 4 · nhóm E · Toàn đơn vị)
- **Câu hỏi**: Tính trên toàn doanh nghiệp hoặc hộ kinh doanh, đơn vị có trực tiếp xử lý dữ liệu cá nhân nhạy cảm không?
- **help**: Tính cả các công việc khác ngoài lượt đang xét như hồ sơ sức khỏe nhân viên, bệnh án, thông tin tài chính hay công cụ theo dõi hành vi khách trên website. Nếu có, đơn vị không còn diện miễn trừ Điều 38.
- **when**: `["all",["ref","personal"],["ref","smallGroup"]]`
- **skipWhen**: `["ref","flowDirectSensitive"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `E04` (Bước 4 · nhóm E · Toàn đơn vị)
- **Câu hỏi**: Cộng dồn từ khi hoạt động đến nay, đơn vị đã xử lý dữ liệu cá nhân của ít nhất 100.000 người khác nhau chưa?
- **help**: Đếm số người khác nhau trên toàn đơn vị theo kết quả cộng dồn, không đếm số đơn hàng, số lượt truy cập hay chỉ khách hàng hiện tại.
- **when**: `["all",["ref","personal"],["ref","smallGroup"]]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `E05` (Bước 4 · nhóm E · Toàn đơn vị)
- **Câu hỏi**: Trong thời gian được lựa chọn, doanh nghiệp nhỏ hoặc khởi nghiệp có chọn hưởng miễn trừ theo khoản 2 Điều 38 Luật 91 không?
- **help**: Gồm miễn có điều kiện Điều 21, Điều 22 và khoản 2 Điều 33 Luật 91 trong thời hạn luật định. Nếu đơn vị chưa chốt lựa chọn này, chọn Chưa rõ.
- **when**: `["all",["ref","personal"],["ref","isOrg"],["in","E01","SMALL"],["ref","eligible"]]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `E06` (Bước 4 · nhóm E · Toàn đơn vị)
- **Câu hỏi**: Tình trạng hồ sơ đánh giá tác động xử lý dữ liệu cá nhân của đơn vị hiện ra sao?
- **help**: Xét hồ sơ có bao phủ hoạt động đang kiểm tra hay không. Nếu đang chuẩn bị ra mắt và chưa làm hồ sơ, chọn Chưa hoàn tất để nhận danh sách cần chuẩn bị sẵn trước ngày chạy. Đã gửi hồ sơ và được thẩm định đạt là hai bước khác nhau.
- **when**: `["all",["ref","controller"],["not",["ref","isIndiv"]],["not",["ref","relief"]]]`
- **Lựa chọn**:
  - `OLD`: Đã có hồ sơ theo NĐ 13 được tiếp nhận trước 01/01/2026 và bao phủ hoạt động này
  - `SENT`: Đã lập, lưu sẵn và gửi theo quy định từ 01/01/2026
  - `MISSING`: Chưa hoàn tất việc lập, lưu sẵn hoặc gửi
  - `U`: Chưa rõ

### `E07` (Bước 4 · nhóm E · Toàn đơn vị)
- **Câu hỏi**: Đơn vị của tôi đã bố trí người hoặc bộ phận phụ trách bảo vệ dữ liệu cá nhân (hoặc thuê đơn vị dịch vụ đủ điều kiện) chưa?
- **help**: Đối chiếu văn bản phân công, năng lực nhân sự phụ trách hoặc hợp đồng thuê đơn vị bảo vệ dữ liệu cá nhân.
- **when**: `["all",["ref","personal"],["not",["ref","isIndiv"]],["not",["ref","relief"]]]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `C01` (Bước 5 · nhóm C · Hoạt động đang xét)
- **Câu hỏi**: Đơn vị của tôi có dùng dịch vụ đám mây (cloud) để lưu hoặc xử lý dữ liệu cá nhân trong hoạt động này không?
- **help**: Tính cả Google Drive, OneDrive, phần mềm bán hàng/CRM trực tuyến, dịch vụ gửi email, nền tảng BaaS/cloud, cơ sở dữ liệu đám mây và bản sao lưu trực tuyến.
- **when**: `["ref","personal"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `C02` (Bước 5 · nhóm C · Hoạt động đang xét)
- **Câu hỏi**: Dữ liệu cá nhân trên đám mây (kể cả bản sao lưu) có được mã hóa khi lưu trữ không?
- **help**: Kiểm tra cả cơ sở dữ liệu chính, kho tệp đính kèm và các bản sao lưu hoặc tệp xuất ra.
- **when**: `["ref","cloud"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `C03` (Bước 5 · nhóm C · Hoạt động đang xét)
- **Câu hỏi**: Dữ liệu cá nhân có được mã hóa khi truyền qua các kết nối dịch vụ đám mây không?
- **help**: Kiểm tra kết nối HTTPS/TLS ở mọi chặng giữa trình duyệt, ứng dụng, cơ sở dữ liệu và các dịch vụ tích hợp.
- **when**: `["ref","cloud"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `C04` (Bước 5 · nhóm C · Hoạt động đang xét)
- **Câu hỏi**: Đơn vị đã phân quyền chặt chẽ và kiểm soát truy cập trái phép vào dữ liệu trên đám mây chưa?
- **help**: Kiểm tra chỉ người có nhiệm vụ mới mở được dữ liệu, thu hồi tài khoản khi nhân viên nghỉ việc và không để thư mục tệp mở công khai. Với nhóm làm phần mềm/BaaS, rà thêm quyền theo hàng (RLS/security rules) và khóa truy cập phía trình duyệt.
- **when**: `["ref","cloud"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `C05` (Bước 5 · nhóm C · Hoạt động đang xét)
- **Câu hỏi**: Đơn vị có phải bên đứng tên ký hợp đồng (hoặc chấp nhận điều khoản dịch vụ) với nhà cung cấp đám mây không?
- **help**: Tính cả hợp đồng giấy lẫn điều khoản điện tử (ToS/DPA) khi mở tài khoản phần mềm hay đám mây cho đơn vị. Nếu dùng qua trung gian mà chưa rõ ai đứng tên, chọn Chưa rõ.
- **when**: `["ref","cloud"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `C06` (Bước 5 · nhóm C · Hoạt động đang xét)
- **Câu hỏi**: Hợp đồng với nhà cung cấp đám mây có ghi rõ luồng dữ liệu, vai trò trách nhiệm và yêu cầu bảo mật không?
- **help**: Kiểm tra cả bản hợp đồng chính và phụ lục xử lý dữ liệu (DPA) đi kèm.
- **when**: `["ref","cloudSigner"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `C07` (Bước 5 · nhóm C · Hoạt động đang xét)
- **Câu hỏi**: Hợp đồng đám mây có nêu rõ việc chấp hành pháp luật Việt Nam về bảo vệ dữ liệu cá nhân không?
- **help**: Điều khoản mẫu chung của dịch vụ đám mây nước ngoài hoặc tên quốc gia đặt máy chủ chưa tự trả lời câu này. Nếu hợp đồng không nêu, chọn Không; chưa chắc cách hiểu chọn Chưa rõ.
- **when**: `["ref","cloudSigner"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `C08` (Bước 5 · nhóm C · Hoạt động đang xét)
- **Câu hỏi**: Đơn vị đã cung cấp thông tin về người hoặc bộ phận bảo vệ dữ liệu cá nhân liên quan đến hợp đồng đám mây chưa?
- **help**: Kiểm tra hợp đồng, phụ lục, mục đầu mối liên hệ trong trang quản trị tài khoản hoặc email trao đổi có thể đối chiếu.
- **when**: `["ref","cloudSigner"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `C09` (Bước 5 · nhóm C · Hoạt động đang xét)
- **Câu hỏi**: Tình trạng thực hiện thủ tục hành chính về bảo vệ dữ liệu cá nhân gắn với hợp đồng đám mây này ra sao?
- **help**: Nếu chưa phát sinh thủ tục hoặc cần rà phạm vi riêng, chọn Cần rà phạm vi. Nếu chưa có thông tin để kiểm tra, chọn Chưa rõ.
- **when**: `["ref","cloudSigner"]`
- **Lựa chọn**:
  - `DONE`: Đã xác định và làm đủ các thủ tục áp dụng
  - `MISSING`: Đã xác định có thủ tục cần làm nhưng còn thiếu
  - `CHECK`: Cần rà phạm vi hoặc chưa phát sinh thủ tục
  - `U`: Chưa rõ

### `A01` (Bước 5 · nhóm A · Hoạt động đang xét)
- **Câu hỏi**: Hoạt động này có dùng công cụ AI để xử lý dữ liệu khách hàng hoặc nhân sự không?
- **help**: Chọn Có nếu đơn vị dùng AI tóm tắt hồ sơ, trả lời khách, chấm điểm, chạy API AI trên dữ liệu thật hoặc dán dữ liệu khách thật vào AI. Chỉ dùng AI để viết mã nguồn hoặc thử nghiệm bằng dữ liệu giả thì chọn Không.
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `A02` (Bước 5 · nhóm A · Hoạt động đang xét)
- **Câu hỏi**: Đơn vị đã đánh giá rủi ro khi dùng AI xử lý dữ liệu cá nhân để chọn biện pháp bảo vệ chưa?
- **help**: Xét rủi ro lộ lọt hoặc ảnh hưởng trực tiếp tới cá nhân. Việc phân loại rủi ro cả hệ thống AI theo Luật Trí tuệ nhân tạo là bước riêng bên dưới.
- **when**: `["ref","personalAI"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `A03` (Bước 5 · nhóm A · Hoạt động đang xét)
- **Câu hỏi**: AI có tự động xử lý dữ liệu cá nhân trong hoạt động này không?
- **help**: Ví dụ: tự động phân tích tin nhắn, chấm điểm hồ sơ, xếp hạng khách hàng hoặc tạo hồ sơ cá nhân hóa.
- **when**: `["all",["ref","personalAI"],["ref","controller"]]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `A04` (Bước 5 · nhóm A · Hoạt động đang xét)
- **Câu hỏi**: Đơn vị đã thông báo việc AI xử lý tự động, giải thích nguyên tắc ảnh hưởng và cho phép cá nhân từ chối tham gia chưa?
- **help**: Chỉ chọn Có khi đáp ứng đủ cả ba yếu tố: thông báo, giải thích ảnh hưởng và có lựa chọn không tham gia.
- **when**: `["ref","autoAI"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `A13` (Bước 5 · nhóm A · Hoạt động đang xét)
- **Câu hỏi**: Đơn vị đã xác định kỳ đánh giá tuân thủ bảo vệ dữ liệu cá nhân hằng năm cho hoạt động dùng AI này chưa?
- **help**: Câu này chỉ hiện khi hoạt động đã chạy trên dữ liệu thật. Đối chiếu mốc bắt đầu hoạt động AI để biết đã đến hạn kỳ đánh giá 01 năm chưa; nếu thiếu thông tin chọn Chưa rõ.
- **when**: `["all",["ref","personalAI"],["ref","liveStage"]]`
- **Lựa chọn**:
  - `DUE`: Đã đến kỳ cần hoàn thành đánh giá
  - `FIRST`: Đã xác định chưa tới kỳ đầu tiên
  - `CHECK`: Cần xem lại phạm vi hoặc mốc áp dụng
  - `U`: Chưa rõ

### `A14` (Bước 5 · nhóm A · Hoạt động đang xét)
- **Câu hỏi**: Đơn vị đã hoàn thành đánh giá tuân thủ hằng năm cho kỳ cần kiểm tra này chưa?
- **help**: Mới đặt lịch hoặc giao người làm thì chưa tính là hoàn thành. Bước đánh giá rủi ro ở A02 cũng không thay thế kỳ đánh giá tuân thủ hằng năm này.
- **when**: `["ref","aiYearDue"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `A05` (Bước 5 · nhóm A · Hệ thống AI đang xét)
- **Câu hỏi**: Đơn vị giữ vai trò nào đối với hệ thống AI này?
- **help**: Đối chiếu Điều 3 Luật Trí tuệ nhân tạo 134. Đóng gói sản phẩm AI mang tên thương hiệu của mình (dù gọi API bên thứ ba) vẫn là bên cung cấp; đưa hệ thống AI vào kinh doanh hoặc phục vụ công việc chuyên môn là bên triển khai.
- **when**: `["in","A01","Y"]`
- **Lựa chọn**:
  - `VENDOR`: Cung cấp hoặc phát hành dưới tên, thương hiệu của đơn vị (kể cả đóng gói sản phẩm gọi API bên thứ ba)
  - `DEPLOY`: Triển khai hệ thống AI để kinh doanh, cung cấp dịch vụ hoặc phục vụ công việc chuyên môn
  - `BOTH`: Cả hai vai trò
  - `USER`: Chỉ dùng kết quả cuối cùng, không cung cấp hay triển khai
  - `U`: Chưa rõ

### `A06` (Bước 5 · nhóm A · Hệ thống AI đang xét)
- **Câu hỏi**: Hệ thống AI này bắt đầu đưa vào hoạt động từ thời điểm nào?
- **help**: Tính theo mốc của chính hệ thống AI đang xét. Nếu mới nâng cấp lớn mà chưa rõ mốc phiên bản, chọn Chưa rõ.
- **when**: `["ref","aiRegulatedRole"]`
- **Lựa chọn**:
  - `OLD`: Trước ngày 01/03/2026
  - `MID`: Từ 01/03/2026 đến hết 14/08/2026
  - `NEW`: Từ 15/08/2026 đến nay, hoặc đang chuẩn bị ra mắt
  - `U`: Chưa rõ

### `A07` (Bước 5 · nhóm A · Hệ thống AI đang xét)
- **Câu hỏi**: Bên cung cấp đã tự phân loại mức độ rủi ro của hệ thống AI trước khi đưa vào sử dụng chưa?
- **help**: Kiểm tra tài liệu phân loại rủi ro và mốc đưa hệ thống vào sử dụng.
- **when**: `["ref","aiVendor"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `A08` (Bước 5 · nhóm A · Hệ thống AI đang xét)
- **Câu hỏi**: Mức độ rủi ro do bên cung cấp tự phân loại cho hệ thống AI là gì?
- **help**: Đây là mức đơn vị tự khai sau khi đối chiếu Điều 9 và Điều 12 NĐ 142; công cụ không tự chấm mức rủi ro thay.
- **when**: `["ref","aiClassified"]`
- **Lựa chọn**:
  - `HIGH`: Rủi ro cao
  - `MED`: Rủi ro trung bình
  - `LOW`: Rủi ro thấp
  - `U`: Chưa rõ

### `A09` (Bước 5 · nhóm A · Hệ thống AI đang xét)
- **Câu hỏi**: Khi đối chiếu Phụ lục Quyết định 33/2026/QĐ-TTg, hệ thống AI có khớp mô tả nào không?
- **help**: Đối chiếu trực tiếp mục đích và cách hoạt động thực tế của hệ thống AI với danh mục chính thức, không đoán theo tên gọi.
- **when**: `["ref","aiRegulatedRole"]`
- **Lựa chọn**:
  - `MATCH`: Có dấu hiệu khớp danh mục
  - `EXCLUSION`: Có dấu hiệu khớp nhưng có thể thuộc diện loại trừ
  - `NO`: Đã đối chiếu và không khớp mục nào
  - `U`: Chưa rõ

### `A10` (Bước 5 · nhóm A · Hệ thống AI đang xét)
- **Câu hỏi**: Bên cung cấp đã thông báo kết quả phân loại rủi ro tới Bộ Khoa học và Công nghệ trước khi đưa vào sử dụng chưa?
- **help**: Kiểm tra xác nhận tiếp nhận từ kênh chính thức tại thời điểm thực hiện.
- **when**: `["ref","aiNotify"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `A11` (Bước 5 · nhóm A · Hệ thống AI đang xét)
- **Câu hỏi**: Việc chỉnh sửa hoặc tích hợp thêm của đơn vị triển khai có làm phát sinh rủi ro mới hoặc cao hơn công bố ban đầu không?
- **help**: Tính cả trường hợp thay đổi mục đích sử dụng hoặc mở rộng tính năng chính của hệ thống AI.
- **when**: `["ref","aiDeployer"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `A12` (Bước 5 · nhóm A · Hệ thống AI đang xét)
- **Câu hỏi**: Đơn vị đã phối hợp với bên cung cấp để rà soát và phân loại lại rủi ro chưa?
- **help**: Kiểm tra tài liệu trao đổi và kết quả phân loại trước, sau khi thay đổi.
- **when**: `["all",["ref","aiDeployer"],["in","A11","Y"]]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `X01` (Bước 6 · nhóm X · Hoạt động đang xét)
- **Câu hỏi**: Dữ liệu cá nhân của hoạt động này được lưu trữ ở đâu?
- **help**: Kiểm tra nơi đặt máy chủ thực tế của phần mềm, cơ sở dữ liệu, bản sao lưu và nhà cung cấp đám mây. Nếu chỉ biết tên phần mềm mà chưa biết máy chủ đặt ở nước nào, chọn Chưa rõ.
- **when**: `["ref","personal"]`
- **Lựa chọn**:
  - `ABROAD`: Chuyển từ Việt Nam sang lưu tại máy chủ nước ngoài (như Singapore, Mỹ, châu Âu)
  - `FZONE`: Đưa dữ liệu tại Việt Nam lên dịch vụ đám mây của nhà cung cấp nước ngoài (kể cả khi vùng lưu đặt tại Việt Nam) · disallowWhen=`["in","C01","N"]`
  - `NO`: Chỉ lưu hoàn toàn trong nước, đã loại trừ cả hai trường hợp trên
  - `U`: Chưa rõ

### `X02` (Bước 6 · nhóm X · Hoạt động đang xét)
- **Câu hỏi**: Từ Việt Nam, đơn vị có chuyển dữ liệu cá nhân cho tổ chức hoặc cá nhân ở nước ngoài không?
- **help**: Kiểm tra đối tác nước ngoài, dịch vụ gửi email xác thực, đội hỗ trợ kỹ thuật, công cụ đo lường hoặc nhà thầu phụ ở nước ngoài.
- **when**: `["ref","personal"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `X03` (Bước 6 · nhóm X · Hoạt động đang xét)
- **Câu hỏi**: Dữ liệu cá nhân thu thập tại Việt Nam có được đưa lên nền tảng đặt ở nước ngoài để xử lý không?
- **help**: Ví dụ: gọi công cụ AI, phần mềm phân tích hoặc dịch vụ xử lý có máy chủ đặt ngoài Việt Nam, kể cả khi nhà cung cấp nói không lưu dữ liệu lâu dài.
- **when**: `["ref","personal"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `D06` (Bước 6 · nhóm D · Hoạt động đang xét)
- **Câu hỏi**: Nhóm dữ liệu này có được lưu trữ ngoài Việt Nam, chuyển cho bên ở nước ngoài hoặc xử lý trên nền tảng nước ngoài không?
- **help**: Chọn Có nếu nhóm dữ liệu quan trọng/cốt lõi này được lưu ngoài Việt Nam, xử lý trên nền tảng nước ngoài hoặc chuyển cho tổ chức, cá nhân nước ngoài (kể cả bên nhận nước ngoài đang đặt tại Việt Nam theo Điều 23 Luật Dữ liệu). Nếu chưa đủ thông tin để loại trừ, chọn Chưa rõ.
- **when**: `["ref","specialData"]`
- **skipWhen**: `["ref","xBorderSpecialImplied"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `X04` (Bước 6 · nhóm X · Hoạt động đang xét)
- **Câu hỏi**: Toàn bộ việc chuyển dữ liệu này có chỉ để lưu trên đám mây hồ sơ người lao động của chính tổ chức không?
- **help**: Ngoại lệ điểm b khoản 6 Điều 20 Luật 91 chỉ áp dụng cho cơ quan, tổ chức. Chỉ chọn Có nếu toàn bộ luồng chỉ lưu dữ liệu nhân viên có quan hệ lao động, tách riêng khách hàng, ứng viên, nhật ký hay xử lý bằng AI.
- **when**: `["all",["ref","xBorder"],["ref","cloud"],["ref","isOrg"],["in","A01","N"]]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `X05` (Bước 6 · nhóm X · Hoạt động đang xét)
- **Câu hỏi**: Hoạt động chuyển dữ liệu ra nước ngoài này có dấu hiệu thuộc trường hợp miễn trừ khác không?
- **help**: Đối chiếu khoản 6 Điều 20 Luật 91 và khoản 3 Điều 17 NĐ 356 (như cá nhân tự chuyển, công khai theo luật, tình huống khẩn cấp, nhân sự xuyên biên giới theo quy định). Nếu nghi ngờ thuộc diện ngoại lệ, chọn Có để chuyển sang mục xem xét riêng.
- **when**: `["all",["ref","xBorder"],["not",["ref","employeeOnly"]]]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `X06` (Bước 6 · nhóm X · Toàn đơn vị)
- **Câu hỏi**: Tình trạng hồ sơ đánh giá tác động chuyển dữ liệu cá nhân xuyên biên giới của đơn vị hiện ra sao?
- **help**: Hồ sơ này áp dụng cho cả doanh nghiệp, hộ kinh doanh lẫn cá nhân và tách riêng với hồ sơ xử lý ở Bước 4. Nếu đang chuẩn bị ra mắt và chưa lập, chọn Chưa hoàn tất để nhận hướng dẫn chuẩn bị trước ngày chạy.
- **when**: `["all",["ref","xBorder"],["not",["ref","employeeOnly"]],["not",["ref","otherException"]]]`
- **Lựa chọn**:
  - `OLD`: Đã có hồ sơ theo NĐ 13 được tiếp nhận trước 01/01/2026 và bao phủ hoạt động này
  - `SENT`: Đã lập, lưu sẵn và gửi theo quy định từ 01/01/2026
  - `MISSING`: Chưa hoàn tất việc lập, lưu sẵn hoặc gửi
  - `U`: Chưa rõ

### `X07` (Bước 6 · nhóm X · Toàn đơn vị)
- **Câu hỏi**: Nội dung trong các hồ sơ đã gửi có thay đổi hoặc phát sinh sự kiện phải cập nhật không?
- **help**: Ví dụ: đổi nhà cung cấp phần mềm/đám mây/AI, thay người phụ trách bảo vệ dữ liệu, đổi loại dữ liệu hoặc tổ chức lại đơn vị.
- **when**: `["ref","anyFile"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `N01` (Bước 7 · nhóm N · Dịch vụ trực tuyến tại Việt Nam)
- **Câu hỏi**: Đơn vị có cung cấp website, ứng dụng hoặc dịch vụ trực tuyến cho người dùng tại Việt Nam không?
- **help**: Tính cả website bán hàng, ứng dụng di động, phần mềm trực tuyến đang hoạt động hoặc đang chuẩn bị ra mắt cho người dùng tại Việt Nam. Chỉ mua phần mềm về dùng nội bộ chọn Không.
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `N02` (Bước 7 · nhóm N · Dịch vụ trực tuyến tại Việt Nam)
- **Câu hỏi**: Đơn vị của tôi đã có phương án ứng cứu khẩn cấp khi dịch vụ gặp sự cố an ninh mạng chưa?
- **help**: Kiểm tra phương án xử lý thực tế, người phụ trách và kênh liên hệ báo cáo sự cố.
- **when**: `["ref","enterpriseProvider"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `N03` (Bước 7 · nhóm N · Dịch vụ trực tuyến tại Việt Nam)
- **Câu hỏi**: Đơn vị đã cảnh báo người dùng về rủi ro và hướng dẫn cách phòng ngừa an toàn khi dùng dịch vụ chưa?
- **help**: Kiểm tra xem đơn vị có thông báo nhắc khách đề phòng lừa đảo, bảo vệ mật khẩu và cảnh báo rủi ro an ninh mạng hay không.
- **when**: `["ref","enterpriseProvider"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `N04` (Bước 7 · nhóm N · Dịch vụ trực tuyến tại Việt Nam)
- **Câu hỏi**: Dịch vụ đang xử lý nhóm thông tin nào của người dùng tại Việt Nam theo khoản 1 Điều 19 NĐ 333?
- **help**: Đối chiếu danh mục thông tin người dùng như tên tài khoản, thời gian sử dụng, thẻ thanh toán, email, địa chỉ IP đăng nhập gần nhất, số điện thoại đăng ký trên toàn dịch vụ.
- **when**: `["ref","enterpriseProvider"]`
- **Lựa chọn**:
  - `ALL`: Có đầy đủ các nhóm thông tin trong quy định
  - `PART`: Chỉ có một phần danh mục
  - `NONE`: Không có mục nào trong danh mục
  - `REL`: Chỉ có dữ liệu mối quan hệ hoặc trường hợp chưa rõ khớp danh mục
  - `U`: Chưa rõ

### `N05` (Bước 7 · nhóm N · Dịch vụ trực tuyến tại Việt Nam)
- **Câu hỏi**: Các dữ liệu thuộc danh mục nêu trên có được lưu trữ tại Việt Nam và truy xuất kịp thời khi cần không?
- **help**: Kiểm tra trực tiếp vị trí máy chủ lưu trữ và khả năng xuất dữ liệu, không đoán theo trụ sở nhà cung cấp.
- **when**: `["ref","localData"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `N06` (Bước 7 · nhóm N · Dịch vụ trực tuyến tại Việt Nam)
- **Câu hỏi**: Đơn vị đã phối hợp với lực lượng chuyên trách Bộ Công an để xác nhận các loại dữ liệu thực tế đang xử lý chưa?
- **help**: Không cần tự thu thập thêm dữ liệu mới chỉ để khớp đủ danh mục.
- **when**: `["all",["ref","enterpriseProvider"],["in","N04","PART"]]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `N07` (Bước 7 · nhóm N · Dịch vụ trực tuyến tại Việt Nam)
- **Câu hỏi**: Đơn vị đã cài đặt lưu ít nhất 12 tháng cho nhật ký hệ thống phục vụ xác minh, điều tra an ninh mạng chưa?
- **help**: Chỉ áp dụng cho loại nhật ký phục vụ điều tra vi phạm an ninh mạng theo điểm b khoản 2 Điều 25 Luật An ninh mạng, không áp chung cho mọi nhật ký kỹ thuật.
- **when**: `["ref","enterpriseProvider"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `N08` (Bước 7 · nhóm N · Dịch vụ trực tuyến tại Việt Nam)
- **Câu hỏi**: Đơn vị đã kiểm tra lịch sử lưu trữ thực tế của loại nhật ký này chưa?
- **help**: Kiểm tra toàn bộ nơi lưu hợp lệ. Nếu hệ thống mới chạy chưa đủ 12 tháng nhưng đã thấy bị xóa sớm, chọn Đã phát hiện thiếu.
- **when**: `["all",["ref","logPlan"],["ref","liveStage"]]`
- **Lựa chọn**:
  - `Y`: Có bằng chứng lưu đủ ít nhất 12 tháng
  - `N`: Đã phát hiện thiếu hoặc mất trước hạn
  - `EARLY`: Hệ thống mới chạy, chưa đủ 12 tháng để kiểm tra
  - `U`: Chưa rõ

### `H01` (Bước 7 · nhóm H · Hệ thống đặt tại Việt Nam)
- **Câu hỏi**: Đơn vị có hệ thống thông tin đặt tại Việt Nam phục vụ cơ quan nhà nước hoặc cung cấp dịch vụ trực tuyến cho khách hàng không?
- **help**: Nếu toàn bộ website hay ứng dụng chỉ chạy trên máy chủ đám mây đặt ở nước ngoài (không đặt máy chủ hay hệ thống riêng tại Việt Nam), chọn Không. Nếu chưa rõ vị trí máy chủ, chọn Chưa rõ.
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `H02` (Bước 7 · nhóm H · Hệ thống đặt tại Việt Nam)
- **Câu hỏi**: Doanh nghiệp giữ vai trò gì đối với hệ thống thông tin đặt tại Việt Nam này?
- **help**: Đối chiếu quyết định đầu tư, quyền quản lý và thỏa thuận vận hành. Chủ quản hệ thống khác với chủ quản dữ liệu ở Bước 2.
- **when**: `["ref","systemOrg"]`
- **Lựa chọn**:
  - `OWNER`: Chủ quản hệ thống
  - `OP`: Đơn vị vận hành
  - `BOTH`: Cả hai vai trò
  - `OTHER`: Vai trò liên quan khác
  - `U`: Chưa rõ

### `H03` (Bước 7 · nhóm H · Hệ thống đặt tại Việt Nam)
- **Câu hỏi**: Đơn vị của tôi đã bố trí người hoặc bộ phận phụ trách an ninh mạng phù hợp với cấp độ hệ thống chưa?
- **help**: Kiểm tra phân công nhân sự phụ trách. Nếu chưa xác định cấp độ hệ thống để đối chiếu, chọn Chưa rõ.
- **when**: `["ref","systemOwner"]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ

### `H04` (Bước 7 · nhóm H · Hệ thống đặt tại Việt Nam)
- **Câu hỏi**: Việc xác định cấp độ an toàn cho hệ thống đang vận hành thuộc trường hợp nào?
- **help**: Xem xét lịch sử đầu tư, thời điểm phê duyệt cấp độ cũ (nếu có) và thay đổi lớn của hệ thống.
- **when**: `["ref","systemOperator"]`
- **Lựa chọn**:
  - `NORMAL`: Áp dụng thủ tục thông thường theo Điều 20 NĐ 331, không vướng chuyển tiếp
  - `SPECIAL`: Đã có cấp độ theo quy định cũ, cần chuyển tiếp, xác định lại hoặc thuộc thủ tục riêng
  - `U`: Chưa rõ

### `H05` (Bước 7 · nhóm H · Hệ thống đặt tại Việt Nam)
- **Câu hỏi**: Đơn vị đã lập hồ sơ đề xuất cấp độ an toàn cho hệ thống đang vận hành chưa?
- **help**: Câu này chỉ kiểm tra bước lập hồ sơ. Thẩm quyền duyệt, nộp hồ sơ và biện pháp bảo vệ từng cấp độ cần đối chiếu riêng.
- **when**: `["all",["ref","systemOperator"],["in","H04","NORMAL"]]`
- **Lựa chọn**:
  - `Y`: Có
  - `N`: Không
  - `U`: Chưa rõ
