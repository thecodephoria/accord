# Graph Report - tuanthuso  (2026-12-25)

## Corpus Check
- 102 files · ~361,238 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 53 file(s) not represented in the graph (top: .lean 15, (none) 12, .woff2 9)
- WARNING: 53 of 163 files seen (33%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1418 nodes · 3574 edges · 74 communities (72 shown, 2 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 74 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `702af81e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- scope.test.ts
- app.ts
- PRD · Website tự đánh giá tuân thủ số cho sản phẩm công nghệ tại Việt Nam
- SPEC · Đặc tả triển khai website tự đánh giá tuân thủ số
- build-release.mjs
- ADR-005 · Khảo sát từng quyết định tối giản kiểu Typeform và lớp Phiếu nhận diện thực tế
- Phụ lục C · Nội dung câu hỏi và điều kiện hiện
- verify-preview.mjs
- runSurveySession
- Phụ lục D · Ma trận quy tắc và hành động
- steps
- compilerOptions
- 6. Giải thích, xếp việc và PDF
- 3. Phần II · Rà soát chuyên sâu toàn bộ mở rộng bản 1.3 (ADR-002)
- 4. Chi tiết bàn giao từng Task (17 Thẻ giao việc)
- Tuân thủ số
- 1. Bắt đầu từ một ca chạy được
- 3. Kiểu dữ liệu, nhánh và kiểm tra hợp lệ
- 5. Kiểm chứng bằng Lean 4
- SPEC-Tuan-thu-so.md
- 7. Quyền riêng tư, an toàn và khả năng tiếp cận
- 8. Pháp lý, phiên bản và quản trị thay đổi
- Phụ lục E · Ca chuẩn và trạng thái kiểm tra
- elClass
- gate.ts
- Product
- method.ts
- Surface Brief: Transparency & Versioning Page (Minh bạch & Phiên bản — Tuân thủ số)
- Surface Brief: Scope Page (Phạm vi rà soát — Tuân thủ số)
- full-regression.test.ts
- Surface Brief: Privacy Page (Quyền riêng tư — Tuân thủ số)
- `questions` (74 câu)
- Văn bản giao diện (UI Text) — Tuân thủ số
- pdf.test.ts
- seo.ts
- browser-p0.spec.ts
- glossary.ts
- results
- el
- docx.ts
- parity.test.ts
- docx.test.ts
- package.json
- operational-profile.ts
- seo-static.ts
- makePdf
- survey-view.ts
- 2. Ranh giới mô-đun và trạng thái
- report.ts
- question-ui.ts
- LAW01 · Biên bản đối chiếu chuyên sâu cụm chuyển dữ liệu và giao thoa (`XB01`, `DL06`, `DL07`, `AN03`)
- ADR-002 · Mở rộng Phase 1 sang cá nhân, hộ kinh doanh và nhóm nhỏ làm sản phẩm bằng vibe coding
- LAW01 · Hồ sơ kiểm chứng đường dẫn và mã băm SHA-256 của 15 văn bản nguồn pháp lý
- Surface Brief: Kết quả tự rà soát — Topic Desk Dashboard
- ADR-001 · Phạm vi pháp lý và cách triển khai theo giai đoạn
- ADR-004 · Triệt tiêu 4/4 điểm chưa khớp bằng thiết kế câu hỏi trong Lean 4 (Hợp đồng v4)
- privacy-notice-draft.md
- OPS01 · Phiếu tự kiểm toán website Tuân thủ số
- ADR-003.md
- about-contact.ts
- scope.ts
- report-doc.ts
- seo.test.ts
- docx.ts
- export.ts
- transparency.test.ts
- web04.test.ts
- Kiến trúc & Sơ đồ hệ thống
- elClass
- vite.config.ts
- privacy.test.ts
- README.en.md
- Bộ câu hỏi khảo sát (Survey Questions)

## God Nodes (most connected - your core abstractions)
1. `runSurveySession()` - 93 edges
2. ``questions` (74 câu)` - 75 edges
3. `elClass()` - 72 edges
4. `el()` - 61 edges
5. `results()` - 60 edges
6. `svgIcon()` - 48 edges
7. `makePdf()` - 38 edges
8. `renderForm()` - 38 edges
9. `evaluate()` - 26 edges
10. `Report` - 25 edges

## Surprising Connections (you probably didn't know these)
- `Danh sách giao việc đầu tiên` --references--> `Tri`  [INFERRED]
  docs/SPEC-Tuan-thu-so.md → web/src/types.ts
- `Hợp đồng xuất báo cáo` --references--> `Report`  [INFERRED]
  docs/SPEC-Tuan-thu-so.md → web/src/types.ts
- `Capabilities and Constraints` --references--> `Report`  [INFERRED]
  PRODUCT.md → web/src/types.ts
- ``WEB02` · Hoàn thiện `guidance` v2, ghép nối PDF, bảo vệ bộ nhớ phiên, WCAG 2.2 AA & sinh mẫu PDF v1.3 (`M3` + `M4`)` --references--> `makePdf()`  [INFERRED]
  docs/HANDOFF-Tuan-thu-so.md → web/src/pdf.ts
- ``WEB01` · Dựng Engine trình duyệt (`gate`, `lookup`, `session`, `report`) và luồng giao diện `BOOT → REPORT`` --references--> `Edition`  [INFERRED]
  docs/HANDOFF-Tuan-thu-so.md → web/src/types.ts

## Import Cycles
- None detected.

## Communities (74 total, 2 thin omitted)

### Community 0 - "scope.test.ts"
Cohesion: 0.12
Nodes (13): vitest, edition, evaluateSampleCase(), SAMPLE_CASES, SampleCase, FlowKind, state, FakeElement (+5 more)

### Community 1 - "app.ts"
Cohesion: 0.06
Nodes (77): 1. Visual Theme & Identity, 2. Color Palette, 3-Polarity Survey Answer Tones (`web/src/ui/question-ui.ts`), 3. Typography (100% Self-Hosted WOFF2), 4. Geometry, Layout & Components, 4-Tone Status Bars (`.export-status` & `.ac-copy-status`), 5. Motion & Accessibility, 6 Vivid Accessible Status Tokens (WCAG AA >= 4.5:1) (+69 more)

### Community 2 - "PRD · Website tự đánh giá tuân thủ số cho sản phẩm công nghệ tại Việt Nam"
Cohesion: 0.11
Nodes (19): 1. Quyết định sản phẩm, 2. Hành trình và nội dung giao diện, 3. Ví dụ nghiệm thu xuyên suốt, 4. Tiêu chí nghiệm thu sản phẩm, 5. Mục tiêu đo được và điều kiện mở công khai, 6. Điều kiện chuyển sang Phase 2, 7. Tài liệu đi kèm, Ai sẽ dùng và để quyết định việc gì? (+11 more)

### Community 3 - "SPEC · Đặc tả triển khai website tự đánh giá tuân thủ số"
Cohesion: 0.18
Nodes (11): 10. Thứ tự thực hiện và điều kiện bàn giao, 4. Hợp đồng quyết định, 9. Kế hoạch kiểm thử, Danh sách giao việc đầu tiên, Dùng các phần còn lại của tài liệu, Hợp đồng mở rộng chủ thể và giai đoạn ở bản 1.3, Hợp đồng năm tiêu chí mới và một tiêu chí sửa, Phụ lục A · Sổ nguồn chính (+3 more)

### Community 4 - "build-release.mjs"
Cohesion: 0.06
Nodes (59): ADR-0001, RFC-8259, APPROVED_SOURCE_URLS, APPROVED_SUPPLEMENTARY_URLS, buildSyntheticValidCatalog(), CRITERIA_ONLY_DISALLOWED_SOURCES, DEFAULT_CATALOG_PATH, __dirname (+51 more)

### Community 5 - "ADR-005 · Khảo sát từng quyết định tối giản kiểu Typeform và lớp Phiếu nhận diện thực tế"
Cohesion: 0.40
Nodes (5): ADR-005 · Khảo sát từng quyết định tối giản kiểu Typeform và lớp Phiếu nhận diện thực tế, Hệ quả, Lý do và đánh đổi, Quyết định kiến trúc, Trạng thái triển khai (đồng bộ 24/12/2026)

### Community 6 - "Phụ lục C · Nội dung câu hỏi và điều kiện hiện"
Cohesion: 0.20
Nodes (10): A · Trí tuệ nhân tạo, C · Cloud, D · Quản trị dữ liệu số, E · Quy mô và chủ thể, H · Vai trò đối với hệ thống, N · Cấp dịch vụ mạng, P · Dữ liệu cá nhân, Phụ lục C · Nội dung câu hỏi và điều kiện hiện (+2 more)

### Community 7 - "verify-preview.mjs"
Cohesion: 0.06
Nodes (52): APPROVED_SOURCE_URLS, collectLeaves(), walk(), compiledQById, __dirname, evalAst(), evalGraph(), evalNode() (+44 more)

### Community 8 - "runSurveySession"
Cohesion: 0.09
Nodes (74): reader(), value(), checklistIdForQuestion(), changeMany(), disallowedOptions(), issues(), normalize(), optionIsDisallowed() (+66 more)

### Community 9 - "Phụ lục D · Ma trận quy tắc và hành động"
Cohesion: 0.20
Nodes (10): AI · Trí tuệ nhân tạo, AN · An ninh mạng, CL · Điện toán đám mây, CN · Dữ liệu cá nhân, DL · Dữ liệu số, HS · Hồ sơ và tổ chức, HT · Chủ quản và đơn vị vận hành hệ thống, Phụ lục D · Ma trận quy tắc và hành động (+2 more)

### Community 10 - "steps"
Cohesion: 0.11
Nodes (20): jobs, lean-policy, node-and-schema, name, runs-on, steps, name, name (+12 more)

### Community 11 - "compilerOptions"
Cohesion: 0.12
Nodes (16): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, isolatedModules, lib, module, moduleResolution, noEmit (+8 more)

### Community 12 - "6. Giải thích, xếp việc và PDF"
Cohesion: 0.33
Nodes (6): 6. Giải thích, xếp việc và PDF, Chỉ dẫn tra cứu chế tài, Hai bộ hồ sơ, Hợp đồng hướng dẫn thực hiện, Hợp đồng xuất báo cáo, Tạo dấu vết

### Community 13 - "3. Phần II · Rà soát chuyên sâu toàn bộ mở rộng bản 1.3 (ADR-002)"
Cohesion: 0.10
Nodes (20): 1.1. Kết quả kiểm chứng nguồn gốc, 1.2. Thống kê 118 dòng trong `data/legal-review.csv`, 1. Tóm tắt điều hành và tổng hợp 118 dòng, 2.1. `CN10` · Bảo vệ dữ liệu cá nhân nhạy cảm khi chuyển giao (`G` Điều 7 khoản 1–2, `P` Điều 17), 2.2. `CL04–CL07` · Hợp đồng và bảo vệ dữ liệu trên điện toán đám mây (`G` Điều 12 khoản 1, 2, 4; `P` Điều 30 khoản 3), 2.3. `AI08` · Đánh giá tuân thủ hằng năm khi AI xử lý dữ liệu cá nhân (`G` Điều 10 khoản 5 điểm đ), 2.4. `AN05` · Nhật ký hệ thống phục vụ điều tra, xử lý vi phạm (`N` Điều 25 khoản 2 điểm b, Điều 41 khoản 7; `K` Điều 20 khoản 3), 2. Phần I · Rà soát chuyên sâu các nhánh bổ sung bản 1.2 (+12 more)

### Community 14 - "4. Chi tiết bàn giao từng Task (17 Thẻ giao việc)"
Cohesion: 0.07
Nodes (31): 10 bất biến bắt buộc cho mọi thành viên / Agent nhận task, 1. Hiện trạng kho tại điểm bàn giao, 2. Thứ tự thực hiện tổng thể (7 chặng: Wave 0–3 → Wave 3.5 → Wave 4–5 & Sơ đồ DAG), 3. Báo cáo khả năng làm song song & Ma trận chống xung đột tệp, 4. Chi tiết bàn giao từng Task (17 Thẻ giao việc), 5. Gợi ý đội hình triển khai thực tế, Biên bản kiểm tra Wave 3 · 14/12/2026 (Đã gộp `main` tại `bf58017`), Biên bản kiểm tra Wave 3.5 & Wave 4 · 15/12/2026 (Đã gộp `main` tại `af466ea`) (+23 more)

### Community 15 - "Tuân thủ số"
Cohesion: 0.29
Nodes (6): Chủ thể và ngôi xưng khảo sát, Phạm vi khảo sát hợp nhất, Thương hiệu và phát hành, Trạng thái kết quả, Trải nghiệm khảo sát và tính nhất quán, Tuân thủ số

### Community 17 - "1. Bắt đầu từ một ca chạy được"
Cohesion: 0.33
Nodes (6): 1. Bắt đầu từ một ca chạy được, Ca khởi đầu, Chuyển từ 1.2 sang 1.3, Chuyển từ 1.3 sang 1.4 (Hợp đồng v4 theo ADR-004), Kiến trúc được chọn, Quyết định triển khai theo ADR-001 và ADR-002

### Community 18 - "3. Kiểu dữ liệu, nhánh và kiểm tra hợp lệ"
Cohesion: 0.50
Nodes (4): 3. Kiểu dữ liệu, nhánh và kiểm tra hợp lệ, Cấu trúc đầu vào, Ngôn ngữ biểu thức giới hạn, Thuật toán cập nhật một lượt

### Community 19 - "5. Kiểm chứng bằng Lean 4"
Cohesion: 0.50
Nodes (4): 5. Kiểm chứng bằng Lean 4, Biểu diễn và biên dịch, Các mệnh đề phải có chứng minh trước khi ra mắt, Mô hình hóa quy định trong Lean

### Community 20 - "SPEC-Tuan-thu-so.md"
Cohesion: 0.34
Nodes (6): Chạy cục bộ & Kiểm tra, Cấu trúc thư mục, Phù hợp với ai?, Tài liệu tham khảo, Điểm nổi bật, Đóng góp & Giấy phép

### Community 21 - "7. Quyền riêng tư, an toàn và khả năng tiếp cận"
Cohesion: 0.50
Nodes (4): 7. Quyền riêng tư, an toàn và khả năng tiếp cận, Chỉ tiêu kỹ thuật đề xuất, Giới hạn dữ liệu, Nghĩa vụ của chính website

### Community 22 - "8. Pháp lý, phiên bản và quản trị thay đổi"
Cohesion: 0.50
Nodes (4): 8. Pháp lý, phiên bản và quản trị thay đổi, Duyệt và phát hành, Mốc kiểm tra, Quy tắc chuyển tiếp và cổng phiên bản

### Community 23 - "Phụ lục E · Ca chuẩn và trạng thái kiểm tra"
Cohesion: 0.50
Nodes (4): Ca mẫu mở rộng T101 (Cá nhân làm sản phẩm bằng vibe coding sắp mở beta), Danh sách kiểm thử có thể giao cho QA, Phụ lục E · Ca chuẩn và trạng thái kiểm tra, Đã kiểm tra trong bộ tài liệu

### Community 24 - "elClass"
Cohesion: 0.21
Nodes (19): `WEB05` · Xây dựng bộ 5 trang Thông tin, Giới thiệu dự án (Lean 4), Minh bạch & Liên hệ (`mailto:`), AboutContactContext, renderAboutPage(), InfoPageContext, PagesModule, details(), svgIcon(), InfoPageId (+11 more)

### Community 25 - "gate.ts"
Cohesion: 0.11
Nodes (19): allowed(), blocked(), calendar(), checkWindow(), clock, gate(), GateInput, localTime() (+11 more)

### Community 26 - "Product"
Cohesion: 0.20
Nodes (9): Accessibility & Inclusion, Brand Commitments, Capabilities and Constraints, Operating Context, Platform, Positioning, Product, Product Purpose (+1 more)

### Community 27 - "method.ts"
Cohesion: 0.50
Nodes (3): Direction contract, Scope & Mode, Surface Brief: Tuân thủ số · Production Redesign (Carbon White Editorial)

### Community 28 - "Surface Brief: Transparency & Versioning Page (Minh bạch & Phiên bản — Tuân thủ số)"
Cohesion: 0.50
Nodes (3): Direction contract, Scope & Mode, Surface Brief: Transparency & Versioning Page (Minh bạch & Phiên bản — Tuân thủ số)

### Community 29 - "Surface Brief: Scope Page (Phạm vi rà soát — Tuân thủ số)"
Cohesion: 0.50
Nodes (3): Direction contract, Scope & Mode, Surface Brief: Scope Page (Phạm vi rà soát — Tuân thủ số)

### Community 30 - "full-regression.test.ts"
Cohesion: 0.06
Nodes (29): BUILD_CORE_DIR, BUILD_FULL_DIR, buildAndServeDist(), CHECKLIST_TARGET, completeSurvey(), desiredChecklistItems(), ensureSurveyStarted(), GateModule (+21 more)

### Community 31 - "Surface Brief: Privacy Page (Quyền riêng tư — Tuân thủ số)"
Cohesion: 0.50
Nodes (3): Direction contract, Scope & Mode, Surface Brief: Privacy Page (Quyền riêng tư — Tuân thủ số)

### Community 32 - "`questions` (74 câu)"
Cohesion: 0.03
Nodes (75): `A01` (Bước 5 · nhóm A · Hoạt động đang xét), `A02` (Bước 5 · nhóm A · Hoạt động đang xét), `A03` (Bước 5 · nhóm A · Hoạt động đang xét), `A04` (Bước 5 · nhóm A · Hoạt động đang xét), `A05` (Bước 5 · nhóm A · Hệ thống AI đang xét), `A06` (Bước 5 · nhóm A · Hệ thống AI đang xét), `A07` (Bước 5 · nhóm A · Hệ thống AI đang xét), `A08` (Bước 5 · nhóm A · Hệ thống AI đang xét) (+67 more)

### Community 33 - "Văn bản giao diện (UI Text) — Tuân thủ số"
Cohesion: 0.12
Nodes (16): `aboutPage`, `brand`, `common`, `contactPage`, `export`, `footer`, Giao diện người dùng, `home` (+8 more)

### Community 34 - "pdf.test.ts"
Cohesion: 0.15
Nodes (15): asDict(), assertInternalLinksAndOutlines(), assertSpec6Geometry(), assertValidDest(), decodeCMap(), extractAnnotations(), extractLinks(), extractOutlines() (+7 more)

### Community 35 - "seo.ts"
Cohesion: 0.10
Nodes (25): buildBreadcrumbItems(), buildRouteJsonLd(), canonicalUrlFor(), GlossaryRouteKey, HomeFaqItem, ImplementingActMeta, InfoRouteKey, isLawTopicKey() (+17 more)

### Community 36 - "browser-p0.spec.ts"
Cohesion: 0.07
Nodes (29): ALLOWED_AXIOMS, collectLeanFiles(), DEFAULT_REPO_ROOT, __dirname, extractExportedTheorems(), FORBIDDEN_PATTERNS, runCheckAxioms(), scanPolicySources() (+21 more)

### Community 37 - "glossary.ts"
Cohesion: 0.18
Nodes (18): AnnotateContext, AnnotatedSegment, clearTimers(), createTermChip(), GlossaryEntry, ensurePopover(), extractGlossaryEntries(), getAnnotatedSegments() (+10 more)

### Community 38 - "results"
Cohesion: 0.09
Nodes (50): dossierLabel(), extractFactSummary(), formatPlainAction(), formatPlainNote(), formatPlainTitle(), formatPlainWhy(), normalizeSearchText(), stripParenthesizedFacts() (+42 more)

### Community 39 - "el"
Cohesion: 0.27
Nodes (14): el(), exportControls(), closeMenu(), flashExported(), makeMenuItem(), makePreviewFormat(), save(), saveMarkdown() (+6 more)

### Community 40 - "docx.ts"
Cohesion: 0.11
Nodes (16): C, dateFormatter, decodeDataUrl(), decodedFonts, FaceKey, moduleWidthCache, OutlineSpec, PageInfo (+8 more)

### Community 41 - "parity.test.ts"
Cohesion: 0.10
Nodes (15): BuildReleaseApi, BundleManifest, BUILD_CORE_DIR, CoreManifest, GateModule, LookupModule, NOW, REPO_ROOT (+7 more)

### Community 42 - "docx.test.ts"
Cohesion: 0.23
Nodes (8): decodeEntities(), docxParts(), externalTargets(), paragraphEntries(), readZip(), xmlText(), zipText(), now

### Community 43 - "package.json"
Cohesion: 0.06
Nodes (40): dependencies, docx@9.18.0, pdf-lib@1.17.1, @pdf-lib/fontkit@1.1.1, description, devDependencies, ajv@8.20.0, ajv-formats@3.0.1 (+32 more)

### Community 44 - "operational-profile.ts"
Cohesion: 0.14
Nodes (9): CHECKLIST_FOR_QUESTION, ChecklistDef, ChecklistItem, ChecklistNormView, CHECKLISTS, ChecklistSelections, CLOUD_UNSPECIFIED_SELECTION, OperationalProfileGroup (+1 more)

### Community 45 - "seo-static.ts"
Cohesion: 0.19
Nodes (28): escapeAttr(), escapeHtml(), LawTopicKey, bootStatus(), clockIcon(), externalLink(), inlineSvg(), LawGroup (+20 more)

### Community 46 - "makePdf"
Cohesion: 0.19
Nodes (32): cleanText(), makePdf(), addGoToLink(), addPage(), breakPage(), caps(), checkbox(), creditActive() (+24 more)

### Community 47 - "survey-view.ts"
Cohesion: 0.11
Nodes (19): ChecklistId, Step, EditQuestionOptions, ActiveSession, brandMarkSvg(), CHECKLIST_IDS, DetourState, firstSentence() (+11 more)

### Community 48 - "2. Ranh giới mô-đun và trạng thái"
Cohesion: 0.67
Nodes (3): 2. Ranh giới mô-đun và trạng thái, Chữ ký giao tiếp trong trình duyệt, Máy trạng thái

### Community 49 - "report.ts"
Cohesion: 0.11
Nodes (33): `DEV02` · Xây dựng lõi mô hình Lean 4, trình biên dịch bảng tra v3 và cụm quy tắc đầu tiên, WAVE 2 · Dựng lõi 3 mũi kỹ thuật độc lập (Lean 4 ∥ Web App ∥ PDF Engine), `WEB01` · Dựng Engine trình duyệt (`gate`, `lookup`, `session`, `report`) và luồng giao diện `BOOT → REPORT`, `WEB03` · Xây dựng trình xuất PDF cục bộ (`pdf-lib` + phông tiếng Việt nhúng) và CSS in dự phòng, ensureProfileBundle(), loadBundleRuntime(), freeze(), attachGuidance() (+25 more)

### Community 50 - "question-ui.ts"
Cohesion: 0.12
Nodes (18): ActiveSurveyChapter, AnswerPolarity, AnswerTone, buildSurveySequence(), chapterNumOfScreen(), chapterOfScreen(), getOptionTone(), getQuestionPolarity() (+10 more)

### Community 51 - "LAW01 · Biên bản đối chiếu chuyên sâu cụm chuyển dữ liệu và giao thoa (`XB01`, `DL06`, `DL07`, `AN03`)"
Cohesion: 0.20
Nodes (10): 1. Tóm tắt kết luận đối chiếu cụm chuyển dữ liệu, 2.1. `XB01` · Hồ sơ đánh giá tác động chuyển dữ liệu cá nhân xuyên biên giới (6 dòng), 2.2. `DL06` · Chuyển dữ liệu quan trọng hoặc cốt lõi thuần phi cá nhân (3 dòng — đóng `pending_law01`), 2.3. `DL07` · Dữ liệu cá nhân đồng thời thuộc danh mục cốt lõi/quan trọng (4 dòng — đóng `pending_law01`), 2.4. `AN03` · Lưu trữ dữ liệu người dùng tại Việt Nam (2 dòng — đóng `pending_law01`), 2. Đối chiếu chi tiết từng tiêu chí trong cụm, 3. Ma trận giao thoa 4 chiều (`XB01 × DL06 × DL07 × AN03`) và ca đối chứng, 4. Lộ trình theo dõi nguồn chờ hiệu lực `Z` (`Luật An ninh dữ liệu 39/2026/QH16`, `01/07/2027`) (+2 more)

### Community 52 - "ADR-002 · Mở rộng Phase 1 sang cá nhân, hộ kinh doanh và nhóm nhỏ làm sản phẩm bằng vibe coding"
Cohesion: 0.29
Nodes (7): ADR-002 · Mở rộng Phase 1 sang cá nhân, hộ kinh doanh và nhóm nhỏ làm sản phẩm bằng vibe coding, Nhóm người dùng mở rộng và thứ tự ưu tiên, Phần đã bao phủ và phần loại trừ, Quyết định, Tình huống thực của nhóm làm sản phẩm bằng vibe coding, Văn bản pháp lý và cách đọc theo tư cách chủ thể, Ảnh hưởng tới người đang dùng và hợp đồng triển khai

### Community 53 - "LAW01 · Hồ sơ kiểm chứng đường dẫn và mã băm SHA-256 của 15 văn bản nguồn pháp lý"
Cohesion: 0.29
Nodes (7): 1. Tóm tắt kết quả tải thực tế và phân loại tính bất biến của mã băm, 2.1. Mã băm chuẩn bất biến (PDF chính thức của 14 văn bản hiện hành & ảnh chụp HTML của `Z`), 2.2. Chi tiết đường dẫn Phụ lục A, chuỗi chuyển hướng, ảnh chụp HTML và đường dẫn PDF gốc, 2. Bảng mã băm SHA-256 của 15 nguồn chính thức (Phụ lục A), 3. Đường dẫn tra cứu bổ sung tại Phụ lục A (dòng 656, không tăng số lượng 15 nguồn), 4. Quy trình tái kiểm tra nhanh cho đợt rà soát định kỳ và cổng `LAW03`, LAW01 · Hồ sơ kiểm chứng đường dẫn và mã băm SHA-256 của 15 văn bản nguồn pháp lý

### Community 54 - "Surface Brief: Kết quả tự rà soát — Topic Desk Dashboard"
Cohesion: 0.50
Nodes (3): Direction contract, Scope & Mode, Surface Brief: Kết quả tự rà soát — Topic Desk Dashboard

### Community 55 - "ADR-001 · Phạm vi pháp lý và cách triển khai theo giai đoạn"
Cohesion: 0.33
Nodes (6): ADR-001 · Phạm vi pháp lý và cách triển khai theo giai đoạn, Danh mục đã chốt, Ghi nhận thay đổi ở bản 1.2, Lý do và hệ quả, Quyết định, Thay đổi phạm vi

### Community 56 - "ADR-004 · Triệt tiêu 4/4 điểm chưa khớp bằng thiết kế câu hỏi trong Lean 4 (Hợp đồng v4)"
Cohesion: 0.40
Nodes (5): ADR-004 · Triệt tiêu 4/4 điểm chưa khớp bằng thiết kế câu hỏi trong Lean 4 (Hợp đồng v4), Hệ quả và điểm cần Luật Tân Sơn xác nhận trước phát hành v4, Lý do và đánh đổi, Quyết định mô hình v4 (4 thay đổi cốt lõi trong Lean 4), Trạng thái phê duyệt (đồng bộ 24/12/2026)

### Community 57 - "privacy-notice-draft.md"
Cohesion: 0.33
Nodes (5): Khi báo sai, góp ý hoặc yêu cầu hỗ trợ, Khi bạn tự đánh giá, Khi tải trang và mở nguồn luật, Quyền riêng tư khi dùng Tuân thủ số, Tự kiểm chứng kỹ thuật

### Community 58 - "OPS01 · Phiếu tự kiểm toán website Tuân thủ số"
Cohesion: 0.29
Nodes (7): 1. Kiểm kê theo từng luồng, 2. Giới hạn thống kê trên Cloudflare Workers, 3. Rà nghĩa vụ theo vai trò, 4. Bằng chứng và quyết định phát hành, 5. Checklist kiểm chứng triển khai Cloudflare Workers, 6. Phiếu thử nghiệm 15 người dùng (PRD §5), OPS01 · Phiếu tự kiểm toán website Tuân thủ số

### Community 59 - "ADR-003.md"
Cohesion: 0.67
Nodes (3): ADR-003 · Định vị đại chúng ngoài ngành IT, phát hành Production và tinh gọn kiến trúc giao diện, Hệ quả, Lý do và đánh đổi

### Community 60 - "about-contact.ts"
Cohesion: 0.17
Nodes (16): buildMailtoHref(), buildMailtoPayload(), buildReviewHandoffPayload(), codeSpan(), copyPlainText(), externalLink(), renderContactPage(), FakeNode (+8 more)

### Community 61 - "scope.ts"
Cohesion: 0.13
Nodes (16): guidance, UI_COPY, coBrandLockup(), ICON_PATHS, IconName, radio(), svgEl(), ViewTransitionLike (+8 more)

### Community 62 - "report-doc.ts"
Cohesion: 0.14
Nodes (20): LeanCaseOutput, LeanCaseOutput, OperationalProfile, actionText(), buildReportDoc(), citesText(), DomainGroup, OpenItem (+12 more)

### Community 63 - "seo.test.ts"
Cohesion: 0.13
Nodes (13): guidance, previewPolicy, repoRoot, staticContext, GLOSSARY_TERMS, HOME_FAQS, INDEXABLE_INFO_PAGES, INDEXABLE_SUBPAGES (+5 more)

### Community 64 - "docx.ts"
Cohesion: 0.17
Nodes (20): body(), bookmarkId(), border(), cell(), cellText(), citeRuns(), COLORS, decodeDataUrl() (+12 more)

### Community 65 - "export.ts"
Cohesion: 0.22
Nodes (11): ready, escCell(), findingAnchor(), formatMarkdown(), makeMarkdown(), STATUS_MARK, Report, ReportExportOptions (+3 more)

### Community 66 - "transparency.test.ts"
Cohesion: 0.12
Nodes (8): encodedBootstrap, executablePath, PORT, FakeElement, findAll(), installFakeDom(), makeFakeElement(), repoRoot

### Community 67 - "web04.test.ts"
Cohesion: 0.14
Nodes (13): DECISION_KEYWORDS, QUESTION_DISPLAY_TITLES, SURVEY_CHAPTERS, FakeClassList, FakeNode, installFakeDocument(), makeClassList(), makeNode() (+5 more)

### Community 68 - "Kiến trúc & Sơ đồ hệ thống"
Cohesion: 0.67
Nodes (3): 1. Từ luật Việt Nam đến ứng dụng chạy 100% trên trình duyệt, 2. Hành trình rà soát trong trình duyệt (ADR-005), Kiến trúc & Sơ đồ hệ thống

### Community 69 - "elClass"
Cohesion: 0.24
Nodes (17): SampleCaseId, formatSourceNote(), elClass(), buildDossierBody(), buildSpaLink(), buildTopicCard(), buildTopicCrosslinks(), DIST_ORDER (+9 more)

### Community 70 - "vite.config.ts"
Cohesion: 0.26
Nodes (8): closeBundle(), repoRoot, ALL_SEO_PAGES, renderSitemapXml(), formatVnDate(), renderLlmsFullTxt(), renderLlmsTxt(), sourceRows()

### Community 72 - "privacy.test.ts"
Cohesion: 0.20
Nodes (6): policy, FakeElement, findAll(), installFakeDom(), makeFakeElement(), repoRoot

### Community 75 - "README.en.md"
Cohesion: 0.17
Nodes (10): Văn bản giao diện (UI Text) — Tuân thủ số, 1. From Vietnamese law to a 100% browser-based app, 2. Review journey in the browser (ADR-005), Architecture & system diagrams, Contributing & License, Documentation, Highlights, Repository layout (+2 more)

## Knowledge Gaps
- **8 isolated node(s):** `ADR-0005`, `ADR-0001`, `RFC-8259`, `dependencies`, `ADR-0005` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 621 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Report` connect `export.ts` to `docx.ts`, `scope.test.ts`, `pdf.test.ts`, `elClass`, `results`, `docx.ts`, `parity.test.ts`, `docx.test.ts`, `6. Giải thích, xếp việc và PDF`, `4. Chi tiết bàn giao từng Task (17 Thẻ giao việc)`, `survey-view.ts`, `2. Ranh giới mô-đun và trạng thái`, `report.ts`, `report-doc.ts`, `Product`, `about-contact.ts`, `full-regression.test.ts`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `runSurveySession()` (e.g. with `edit()` and `hasAnyAnswer()`) actually correct?**
  _`runSurveySession()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **What connects `ADR-0005`, `ADR-0001`, `RFC-8259` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `scope.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12380952380952381 - nodes in this community are weakly interconnected._
- **Why does `SPEC · Đặc tả triển khai website tự đánh giá tuân thủ số` connect `SPEC · Đặc tả triển khai website tự đánh giá tuân thủ số` to `Phụ lục C · Nội dung câu hỏi và điều kiện hiện`, `Phụ lục D · Ma trận quy tắc và hành động`, `6. Giải thích, xếp việc và PDF`, `2. Ranh giới mô-đun và trạng thái`, `1. Bắt đầu từ một ca chạy được`, `3. Kiểu dữ liệu, nhánh và kiểm tra hợp lệ`, `5. Kiểm chứng bằng Lean 4`, `SPEC-Tuan-thu-so.md`, `7. Quyền riêng tư, an toàn và khả năng tiếp cận`, `8. Pháp lý, phiên bản và quản trị thay đổi`, `Phụ lục E · Ca chuẩn và trạng thái kiểm tra`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `results()` (e.g. with `printAll()` and `triggerMdExport()`) actually correct?**
  _`results()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `app.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06473953628425173 - nodes in this community are weakly interconnected._