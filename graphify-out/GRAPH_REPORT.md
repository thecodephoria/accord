# Graph Report - tuanthuso  (2026-12-16)

## Corpus Check
- 79 files · ~282,022 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 33 file(s) not represented in the graph (top: .lean 15, (none) 10, .css 3)
- WARNING: 33 of 116 files seen (28%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 886 nodes · 1978 edges · 44 communities (43 shown, 1 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 51 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7d106b52`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- HANDOFF · Kế hoạch bàn giao triển khai Tự đánh giá tuân thủ số (Phiên bản 1.3)
- gate.ts
- PRD · Website tự đánh giá tuân thủ số cho sản phẩm công nghệ tại Việt Nam
- SPEC · Đặc tả triển khai website tự đánh giá tuân thủ số
- package.json
- app.ts
- Phụ lục C · Nội dung câu hỏi và điều kiện hiện
- verify-preview.mjs
- 4. Chi tiết bàn giao từng Task (14 Thẻ giao việc)
- Phụ lục D · Ma trận quy tắc và hành động
- steps
- compilerOptions
- 6. Giải thích, xếp việc và PDF
- 3. Phần II · Rà soát chuyên sâu toàn bộ mở rộng bản 1.3 (ADR-002)
- Colors
- 1. Hiện trạng kho tại điểm bàn giao
- 1. Bắt đầu từ một ca chạy được
- 3. Kiểu dữ liệu, nhánh và kiểm tra hợp lệ
- 5. Kiểm chứng bằng Lean 4
- HANDOFF-Tuan-thu-so.md
- 7. Quyền riêng tư, an toàn và khả năng tiếp cận
- 8. Pháp lý, phiên bản và quản trị thay đổi
- Phụ lục E · Ca chuẩn và trạng thái kiểm tra
- 4. Hợp đồng quyết định
- Design System: Tuân thủ số
- Product
- WAVE 3 · Hoàn tất P0 `core` (`M2`, `M3`, `M4`) & Tự kiểm toán Website
- Surface Brief: Transparency & Versioning Page (Minh bạch & Phiên bản — Tuân thủ số)
- Surface Brief: Scope Page (Phạm vi rà soát — Tuân thủ số)
- full-regression.test.ts
- Surface Brief: Privacy Page (Quyền riêng tư — Tuân thủ số)
- build-release.mjs
- el
- report-doc.ts
- Tuân thủ số
- printAll
- types.ts
- report.ts
- 4. Chi tiết bàn giao từng Task (17 Thẻ giao việc)
- parity.test.ts
- pdf.test.ts
- scope.ts
- lookup.ts

## God Nodes (most connected - your core abstractions)
1. `survey()` - 49 edges
2. `el()` - 43 edges
3. `elClass()` - 40 edges
4. `svgIcon()` - 27 edges
5. `results()` - 24 edges
6. `button()` - 24 edges
7. `form()` - 22 edges
8. `evaluate()` - 22 edges
9. `policy` - 21 edges
10. `summary()` - 19 edges

## Surprising Connections (you probably didn't know these)
- `Trạng thái triển khai 17 Task (Cập nhật 15/12/2026)` --references--> `printAll()`  [INFERRED]
  docs/HANDOFF-Tuan-thu-so.md → web/src/ui/results.ts
- `Hợp đồng xuất báo cáo` --references--> `Report`  [INFERRED]
  docs/SPEC-Tuan-thu-so.md → web/src/types.ts
- `Danh sách giao việc đầu tiên` --references--> `Tri`  [INFERRED]
  docs/SPEC-Tuan-thu-so.md → web/src/types.ts
- ``WEB02` · Hoàn thiện `guidance` v2, ghép nối PDF, bảo vệ bộ nhớ phiên, WCAG 2.2 AA & sinh mẫu PDF v1.3 (`M3` + `M4`)` --references--> `makePdf()`  [INFERRED]
  docs/HANDOFF-Tuan-thu-so.md → web/src/pdf.ts
- ``WEB06` · Thiết kế lại trang Xuất báo cáo PDF (`export.ts`) và bố cục thị giác tệp PDF A4 (`pdf.ts`, `print.css`)` --references--> `current()`  [INFERRED]
  docs/HANDOFF-Tuan-thu-so.md → web/src/ui/app.ts

## Import Cycles
- None detected.

## Communities (44 total, 1 thin omitted)

### Community 0 - "HANDOFF · Kế hoạch bàn giao triển khai Tự đánh giá tuân thủ số (Phiên bản 1.3)"
Cohesion: 0.33
Nodes (6): 2. Thứ tự thực hiện tổng thể (7 chặng: Wave 0–3 → Wave 3.5 → Wave 4–5 & Sơ đồ DAG), 3. Báo cáo khả năng làm song song & Ma trận chống xung đột tệp, 5. Gợi ý đội hình triển khai thực tế, HANDOFF · Kế hoạch bàn giao triển khai Tự đánh giá tuân thủ số (Phiên bản 1.3), Ma trận Model & Reasoning Effort khuyến cáo theo từng Task, Đường găng dự án (Critical Path)

### Community 1 - "gate.ts"
Cohesion: 0.13
Nodes (13): allowed(), blocked(), calendar(), checkWindow(), clock, gate(), GateInput, localTime() (+5 more)

### Community 2 - "PRD · Website tự đánh giá tuân thủ số cho sản phẩm công nghệ tại Việt Nam"
Cohesion: 0.11
Nodes (19): 1. Quyết định sản phẩm, 2. Hành trình và nội dung giao diện, 3. Ví dụ nghiệm thu xuyên suốt, 4. Tiêu chí nghiệm thu sản phẩm, 5. Mục tiêu đo được và điều kiện mở công khai, 6. Điều kiện chuyển sang Phase 2, 7. Tài liệu đi kèm, Ai sẽ dùng và để quyết định việc gì? (+11 more)

### Community 3 - "SPEC · Đặc tả triển khai website tự đánh giá tuân thủ số"
Cohesion: 0.18
Nodes (11): 10. Thứ tự thực hiện và điều kiện bàn giao, 2. Ranh giới mô-đun và trạng thái, 9. Kế hoạch kiểm thử, Chữ ký giao tiếp trong trình duyệt, Danh sách giao việc đầu tiên, Dùng các phần còn lại của tài liệu, Máy trạng thái, Phụ lục A · Sổ nguồn chính (+3 more)

### Community 4 - "package.json"
Cohesion: 0.06
Nodes (38): dependencies, pdf-lib@1.17.1, @pdf-lib/fontkit@1.1.1, description, devDependencies, ajv@8.20.0, ajv-formats@3.0.1, @playwright/test@1.66.0 (+30 more)

### Community 5 - "app.ts"
Cohesion: 0.07
Nodes (83): Direction contract, Scope & Mode, Surface Brief: Homepage & WEB04 App Shell (Tuân thủ số), Capabilities and Constraints, dependencies, explain(), label(), question() (+75 more)

### Community 6 - "Phụ lục C · Nội dung câu hỏi và điều kiện hiện"
Cohesion: 0.20
Nodes (10): A · Trí tuệ nhân tạo, C · Cloud, D · Quản trị dữ liệu số, E · Quy mô và chủ thể, H · Vai trò đối với hệ thống, N · Cấp dịch vụ mạng, P · Dữ liệu cá nhân, Phụ lục C · Nội dung câu hỏi và điều kiện hiện (+2 more)

### Community 7 - "verify-preview.mjs"
Cohesion: 0.06
Nodes (52): APPROVED_SOURCE_URLS, collectLeaves(), walk(), compiledQById, __dirname, evalAst(), evalGraph(), evalNode() (+44 more)

### Community 8 - "4. Chi tiết bàn giao từng Task (14 Thẻ giao việc)"
Cohesion: 0.10
Nodes (34): ADR-0001, RFC-8259, APPROVED_SOURCE_URLS, APPROVED_SUPPLEMENTARY_URLS, buildSyntheticValidCatalog(), CRITERIA_ONLY_DISALLOWED_SOURCES, DEFAULT_CATALOG_PATH, __dirname (+26 more)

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

### Community 14 - "Colors"
Cohesion: 0.33
Nodes (6): Colors, Named Rules, Neutral, Primary, Secondary, Semantic Statuses (6 States)

### Community 15 - "1. Hiện trạng kho tại điểm bàn giao"
Cohesion: 0.40
Nodes (5): 10 bất biến bắt buộc cho mọi thành viên / Agent nhận task, 1. Hiện trạng kho tại điểm bàn giao, Hiện trạng trên `main` sau khi gộp Wave 3.5 & Wave 4 (`af466ea`), Trạng thái triển khai 17 Task (Cập nhật 15/12/2026), Đã hoàn thành trong kho (`1266e14`)

### Community 17 - "1. Bắt đầu từ một ca chạy được"
Cohesion: 0.40
Nodes (5): 1. Bắt đầu từ một ca chạy được, Ca khởi đầu, Chuyển từ 1.2 sang 1.3, Kiến trúc được chọn, Quyết định triển khai theo ADR-001 và ADR-002

### Community 18 - "3. Kiểu dữ liệu, nhánh và kiểm tra hợp lệ"
Cohesion: 0.50
Nodes (4): 3. Kiểu dữ liệu, nhánh và kiểm tra hợp lệ, Cấu trúc đầu vào, Ngôn ngữ biểu thức giới hạn, Thuật toán cập nhật một lượt

### Community 19 - "5. Kiểm chứng bằng Lean 4"
Cohesion: 0.50
Nodes (4): 5. Kiểm chứng bằng Lean 4, Biểu diễn và biên dịch, Các mệnh đề phải có chứng minh trước khi ra mắt, Mô hình hóa quy định trong Lean

### Community 20 - "HANDOFF-Tuan-thu-so.md"
Cohesion: 0.05
Nodes (47): ADR-001 · Phạm vi pháp lý và cách triển khai theo giai đoạn, Danh mục đã chốt, Ghi nhận thay đổi ở bản 1.2, Lý do và hệ quả, Quyết định, Thay đổi phạm vi, ADR-002 · Mở rộng Phase 1 sang cá nhân, hộ kinh doanh và nhóm nhỏ làm sản phẩm bằng vibe coding, Nhóm người dùng mở rộng và thứ tự ưu tiên (+39 more)

### Community 21 - "7. Quyền riêng tư, an toàn và khả năng tiếp cận"
Cohesion: 0.50
Nodes (4): 7. Quyền riêng tư, an toàn và khả năng tiếp cận, Chỉ tiêu kỹ thuật đề xuất, Giới hạn dữ liệu, Nghĩa vụ của chính website

### Community 22 - "8. Pháp lý, phiên bản và quản trị thay đổi"
Cohesion: 0.50
Nodes (4): 8. Pháp lý, phiên bản và quản trị thay đổi, Duyệt và phát hành, Mốc kiểm tra, Quy tắc chuyển tiếp và cổng phiên bản

### Community 23 - "Phụ lục E · Ca chuẩn và trạng thái kiểm tra"
Cohesion: 0.50
Nodes (4): Ca mẫu mở rộng T101 (Cá nhân làm sản phẩm bằng vibe coding sắp mở beta), Danh sách kiểm thử có thể giao cho QA, Phụ lục E · Ca chuẩn và trạng thái kiểm tra, Đã kiểm tra trong bộ tài liệu

### Community 24 - "4. Hợp đồng quyết định"
Cohesion: 0.67
Nodes (3): 4. Hợp đồng quyết định, Hợp đồng mở rộng chủ thể và giai đoạn ở bản 1.3, Hợp đồng năm tiêu chí mới và một tiêu chí sửa

### Community 25 - "Design System: Tuân thủ số"
Cohesion: 0.17
Nodes (11): Design System: Tuân thủ số, Do:, Do's and Don'ts, Don't:, Elevation & Depth, Hierarchy, Layout, Overview (+3 more)

### Community 26 - "Product"
Cohesion: 0.18
Nodes (10): Accessibility & Inclusion, Brand Commitments, Evidence on Hand, Operating Context, Platform, Positioning, Product, Product Principles (+2 more)

### Community 27 - "WAVE 3 · Hoàn tất P0 `core` (`M2`, `M3`, `M4`) & Tự kiểm toán Website"
Cohesion: 0.40
Nodes (5): Biên bản kiểm tra Wave 3 · 14/12/2026 (Đã gộp `main` tại `bf58017`), `DEV03` · Hoàn tất toàn bộ 44 tiêu chí P0 `core` trong Lean 4 và chứng minh `L1–L7, L9–L18` (`M2`), `OPS01` · Tự kiểm toán nghĩa vụ pháp lý của chính website, thông báo riêng tư thật & cấu hình Security Headers, WAVE 3 · Hoàn tất P0 `core` (`M2`, `M3`, `M4`) & Tự kiểm toán Website, `WEB02` · Hoàn thiện `guidance` v2, ghép nối PDF, bảo vệ bộ nhớ phiên, WCAG 2.2 AA & sinh mẫu PDF v1.3 (`M3` + `M4`)

### Community 28 - "Surface Brief: Transparency & Versioning Page (Minh bạch & Phiên bản — Tuân thủ số)"
Cohesion: 0.50
Nodes (3): Direction contract, Scope & Mode, Surface Brief: Transparency & Versioning Page (Minh bạch & Phiên bản — Tuân thủ số)

### Community 29 - "Surface Brief: Scope Page (Phạm vi rà soát — Tuân thủ số)"
Cohesion: 0.50
Nodes (3): Direction contract, Scope & Mode, Surface Brief: Scope Page (Phạm vi rà soát — Tuân thủ số)

### Community 30 - "full-regression.test.ts"
Cohesion: 0.07
Nodes (23): BUILD_CORE_DIR, BUILD_FULL_DIR, buildAndServeDist(), completeSurvey(), GateModule, GuidanceModule, launchBrowserEngine(), LoadedBundle (+15 more)

### Community 31 - "Surface Brief: Privacy Page (Quyền riêng tư — Tuân thủ số)"
Cohesion: 0.50
Nodes (3): Direction contract, Scope & Mode, Surface Brief: Privacy Page (Quyền riêng tư — Tuân thủ số)

### Community 32 - "build-release.mjs"
Cohesion: 0.05
Nodes (45): encodedBootstrap, executablePath, PORT, buildRelease(), DEFAULT_REPO_ROOT, __dirname, fail(), FORBIDDEN_DIST_NAME_PATTERNS (+37 more)

### Community 33 - "el"
Cohesion: 0.07
Nodes (65): edition, guidance, policy, openFindings(), Report, buildMailtoHref(), buildMailtoPayload(), CONTACT_TOPICS (+57 more)

### Community 34 - "report-doc.ts"
Cohesion: 0.07
Nodes (42): LeanCaseOutput, LeanCaseOutput, dossierLabel(), escCell(), formatMarkdown(), makeMarkdown(), STATUS_MARK, C (+34 more)

### Community 35 - "Tuân thủ số"
Cohesion: 0.40
Nodes (4): Chủ thể và người dùng, Hành trình tự rà soát, Kết quả và phân việc, Tuân thủ số

### Community 36 - "printAll"
Cohesion: 0.25
Nodes (9): Components, Biên bản kiểm tra Wave 3.5 & Wave 4 · 15/12/2026 (Đã gộp `main` tại `af466ea`), `DEV04` · Mở rộng nhánh P1 `full` (`A05–A12`, `AI03–AI07`), chứng minh đủ `L1–L18` (gồm `L8`) và khóa cổng `Z` (`M5`), `QA01a` · Kiểm thử đối xứng Lean 4 ↔ Bảng tra ↔ TypeScript (10.000 lượt) và E2E trình duyệt trên P0 `core`, WAVE 3.5 · Polish UI, Hệ trang Minh bạch & Bố cục PDF (Thuần trình bày), WAVE 4 · Kiểm chứng đối xứng P0 (`QA01a`) & Mở rộng nhánh P1 AI (`DEV04`), `WEB04` · Hệ thống thiết kế & chuyển động nhẹ, tiến độ câu hỏi `Câu k/N`, nhấn mạnh từ khóa/thuật ngữ và trang Kết quả 4 tầng, `WEB06` · Thiết kế lại trang Xuất báo cáo PDF (`export.ts`) và bố cục thị giác tệp PDF A4 (`pdf.ts`, `print.css`) (+1 more)

### Community 37 - "types.ts"
Cohesion: 0.24
Nodes (13): `DEV02` · Xây dựng lõi mô hình Lean 4, trình biên dịch bảng tra v3 và cụm quy tắc đầu tiên, WAVE 2 · Dựng lõi 3 mũi kỹ thuật độc lập (Lean 4 ∥ Web App ∥ PDF Engine), `WEB01` · Dựng Engine trình duyệt (`gate`, `lookup`, `session`, `report`) và luồng giao diện `BOOT → REPORT`, `WEB03` · Xây dựng trình xuất PDF cục bộ (`pdf-lib` + phông tiếng Việt nhúng) và CSS in dự phòng, Answers, Dossier, EntityKind, Outcome (+5 more)

### Community 38 - "report.ts"
Cohesion: 0.22
Nodes (18): ensureProfileBundle(), loadBundleRuntime(), freeze(), attachGuidance(), Content, Guidance, check(), lookup() (+10 more)

### Community 40 - "4. Chi tiết bàn giao từng Task (17 Thẻ giao việc)"
Cohesion: 0.20
Nodes (10): 4. Chi tiết bàn giao từng Task (17 Thẻ giao việc), `DATA01` · Sinh gói dữ liệu v3, 120 ca chuẩn, bảng tra mẫu `fixtures` và `qa/verify-preview.mjs` (Chốt mốc `M1`), `DEV01` · Khởi tạo khung kho, khóa toolchain và lược đồ kiểm tra v3, `LAW01` · Khởi tạo sổ rà nguồn `data/legal-review.csv` (118 dòng) và rà cụm chuyển dữ liệu, `LAW02` · Rà pháp lý các nhánh mới bản 1.2 & mở rộng chủ thể / giai đoạn bản 1.3, `LAW03` · Thử nghiệm quan sát 15 người dùng, duyệt trọn bộ 118 dòng pháp lý và ký phát hành `M6`, `QA02` · Kiểm thử hồi quy `core` + `full`, hiệu năng / ngoại tuyến / PDF và quy trình dựng bản sản xuất `build:release`, WAVE 0 · Khởi động nền tảng & Sổ nguồn (+2 more)

### Community 41 - "parity.test.ts"
Cohesion: 0.12
Nodes (11): BuildReleaseApi, BundleManifest, BUILD_CORE_DIR, CoreManifest, GateModule, LookupModule, NOW, REPO_ROOT (+3 more)

### Community 42 - "pdf.test.ts"
Cohesion: 0.14
Nodes (6): assertSpec6Geometry(), extractPageStreams(), NodeStub, ready, FlowKind, now

### Community 43 - "scope.ts"
Cohesion: 0.06
Nodes (34): `WEB05` · Xây dựng bộ 5 trang Thông tin, Giới thiệu dự án (Lean 4), Minh bạch & Liên hệ (`mailto:`), AboutContactContext, InfoPageContext, PagesModule, InfoPageId, renderPage(), buildDomainEntries(), buildSourceRows() (+26 more)

### Community 45 - "lookup.ts"
Cohesion: 0.25
Nodes (8): code, Node, Preview, Question, Rule, tri(), validateGraph(), inputs()

## Knowledge Gaps
- **2 isolated node(s):** `ADR-0001`, `RFC-8259`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 394 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `SPEC · Đặc tả triển khai website tự đánh giá tuân thủ số` connect `SPEC · Đặc tả triển khai website tự đánh giá tuân thủ số` to `Phụ lục C · Nội dung câu hỏi và điều kiện hiện`, `Phụ lục D · Ma trận quy tắc và hành động`, `6. Giải thích, xếp việc và PDF`, `1. Bắt đầu từ một ca chạy được`, `3. Kiểu dữ liệu, nhánh và kiểm tra hợp lệ`, `5. Kiểm chứng bằng Lean 4`, `HANDOFF-Tuan-thu-so.md`, `7. Quyền riêng tư, an toàn và khả năng tiếp cận`, `8. Pháp lý, phiên bản và quản trị thay đổi`, `Phụ lục E · Ca chuẩn và trạng thái kiểm tra`, `4. Hợp đồng quyết định`?**
  _High betweenness centrality (0.117) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `survey()` (e.g. with `begin()` and `openHome()`) actually correct?**
  _`survey()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **What connects `ADR-0001`, `RFC-8259` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `gate.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `Report` connect `el` to `HANDOFF · Kế hoạch bàn giao triển khai Tự đánh giá tuân thủ số (Phiên bản 1.3)`, `report-doc.ts`, `types.ts`, `report.ts`, `app.ts`, `parity.test.ts`, `pdf.test.ts`, `6. Giải thích, xếp việc và PDF`, `full-regression.test.ts`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Should `PRD · Website tự đánh giá tuân thủ số cho sản phẩm công nghệ tại Việt Nam` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._
- **Why does `printAll()` connect `printAll` to `el`, `app.ts`, `1. Hiện trạng kho tại điểm bàn giao`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._