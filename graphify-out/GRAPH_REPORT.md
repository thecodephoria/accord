# Graph Report - tuanthuso  (2026-12-14)

## Corpus Check
- 14 files · ~66,820 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 8, .csv 1, .toml 1)

## Summary
- 341 nodes · 644 edges · 13 communities
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 27 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1266e140`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- T01 Report: Personal Data, Cloud & Dossiers
- Phase 1 Legal Catalog & Lean 4 Core
- Product UX, Privacy, Sanctions & Launch Gates
- Vibe Coding Guidance, Variants & QA Suite
- package.json
- T01 Report: Cybersecurity & Systems
- T01 Report: Digital Data Governance
- T01 Report: AI System Criteria
- validate-catalog.mjs
- 4. Chi tiết bàn giao từng Task (14 Thẻ giao việc)
- steps
- compilerOptions
- parseJsonRejectDuplicateKeys

## God Nodes (most connected - your core abstractions)
1. `G · Nghị định 356/2025/NĐ-CP (01/01/2026)` - 25 edges
2. `PRD v1.3: Website Tự đánh giá tuân thủ số` - 22 edges
3. `P · Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 (01/01/2026)` - 22 edges
4. `v1.3 Subject (S03: ORG/HOUSEHOLD/INDIV/U) & Product Stage (S04: LIVE/PRE_BETA/U) Extension` - 18 edges
5. `Phase 1 P0 Core (v1.2: 11 Sources, 64 Questions, 43 Criteria)` - 17 edges
6. `Appendix A: 15-Source Legal Registry (P, G, M, D, H, Q, N, K, A, R, V, W, I, J, Z)` - 17 edges
7. `compilerOptions` - 15 edges
8. `Source G: Nghị định 356/2025/NĐ-CP (01/01/2026)` - 13 edges
9. `validateCatalogText()` - 12 edges
10. `ADR-001: Legal Scope and Phased Rollout` - 12 edges

## Surprising Connections (you probably didn't know these)
- `3. Báo cáo khả năng làm song song & Ma trận chống xung đột tệp` --references--> `main()`  [INFERRED]
  HANDOFF-Tuan-thu-so.md → qa/validate-catalog.mjs
- `Source M: Nghị định 392/2026/NĐ-CP (15/11/2026)` --references--> `Source M: Nghị định 392/2026/NĐ-CP (Effective 15/11/2026)`  [EXTRACTED]
  SPEC-Tuan-thu-so.md → ADR-001.md
- `Source Z: Luật An ninh dữ liệu 39/2026/QH16 (01/07/2027 · Pending)` --references--> `Source Z: Luật An ninh dữ liệu 39/2026/QH16 (Pending 01/07/2027)`  [EXTRACTED]
  SPEC-Tuan-thu-so.md → ADR-001.md
- `Public Launch Metrics, 15-User Validation, and Release Gate` --conceptually_related_to--> `v1.2-to-v1.3 Backward Compatibility, Schema Break, and Verification Gate`  [INFERRED]
  PRD-Tuan-thu-so.md → ADR-002.md
- `Website Operator Pre-Launch Self-Compliance Audit Duties` --references--> `Public Launch Metrics, 15-User Validation, and Release Gate`  [INFERRED]
  SPEC-Tuan-thu-so.md → PRD-Tuan-thu-so.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Luồng dữ liệu hỗ trợ khách hàng AI xuyên biên giới T01** — bao_cao_mau_cong_ty_saas_viet_nam, bao_cao_mau_cloud_trong_nuoc, bao_cao_mau_dich_vu_ai_singapore, bao_cao_mau_bo_cong_an [EXTRACTED 1.00]
- **Ba việc nên làm trước (AI01, XB01, CL01)** — bao_cao_mau_ai01, bao_cao_mau_xb01, bao_cao_mau_cl01 [EXTRACTED 1.00]
- **Household Art. 38(3) Exemption and Behavioral-Tracking Revocation (T103 to T104)** — adr_001_law_p_91_2025, adr_001_decree_g_356_2025, adr_002_household_exemption_rule, prd_tuan_thu_so_t103_t104_household_cases, prd_tuan_thu_so_fr24_household_exemption [EXTRACTED 1.00]
- **PRE_BETA to LIVE Stage Transition and Sanction Gating (T101 to T102)** — adr_002_s04_product_stage, adr_001_decree_v_330_2026, adr_001_decree_w_363_2026, prd_tuan_thu_so_t101_t102_vibe_cases, prd_tuan_thu_so_fr25_stage_differentiation [EXTRACTED 1.00]
- **Four-Layer Independent Verification Chain (Legal Review, Lean L1–L18 Proofs, Lean-to-Table-to-TS Parity, Browser/PDF QA01–QA35)** — spec_tuan_thu_so_legal_review_csv, spec_tuan_thu_so_formal_proofs_l1_l18, spec_tuan_thu_so_lean_policy_modules, spec_tuan_thu_so_web_runtime_modules, spec_tuan_thu_so_qa_plan_and_milestones [EXTRACTED 1.00]
- **v1.3 Subject (S03) & Product Stage (S04) Extension Architecture (AN07, HS/HT/Sanction Gating, L16–L18, T101–T120)** — spec_tuan_thu_so_v1_3_subject_stage_extension, spec_tuan_thu_so_criterion_an07, spec_tuan_thu_so_rule_group_hs, spec_tuan_thu_so_rule_group_ht, spec_tuan_thu_so_sanction_refs_5, spec_tuan_thu_so_formal_proofs_l1_l18, spec_tuan_thu_so_vibe_coding_suite_t101_t120 [EXTRACTED 1.00]
- **v3 Compiled Release Bundle & Presentation Pipeline (Catalog v3, Table Graph/Manifest v3, Guidance v2, 13 Variants, 8 Tips)** — spec_tuan_thu_so_catalog_v3, spec_tuan_thu_so_table_graph_v3_manifest, spec_tuan_thu_so_guidance_v2, spec_tuan_thu_so_advice_variants_13, spec_tuan_thu_so_operational_tips_8 [EXTRACTED 1.00]
- **v1.3 Vibe Coding Phase 1 Expansion Contract (ADR-002 to PRD 1.3)** — adr_002_phase1_v13_contract, adr_002_s03_entity_type, adr_002_s04_product_stage, adr_002_an07_criterion, prd_tuan_thu_so_fr23_entity_support, prd_tuan_thu_so_fr24_household_exemption, prd_tuan_thu_so_fr25_stage_differentiation, prd_tuan_thu_so_fr26_cyber_ai_boundaries [EXTRACTED 1.00]
- **Cụm kiểm soát hợp đồng và kỹ thuật cloud (CL01–CL07)** — bao_cao_mau_cloud_trong_nuoc, bao_cao_mau_hop_dong_cloud, bao_cao_mau_cl01, bao_cao_mau_cl02, bao_cao_mau_cl03, bao_cao_mau_cl04, bao_cao_mau_cl05, bao_cao_mau_cl06, bao_cao_mau_cl07 [INFERRED 0.85]

## Communities (13 total, 0 thin omitted)

### Community 0 - "T01 Report: Personal Data, Cloud & Dossiers"
Cohesion: 0.09
Nodes (41): AI01 · Phân loại rủi ro khi xử lý dữ liệu bằng AI, AI02 · Có thông báo và lựa chọn từ chối, AI08 · Theo dõi kỳ đánh giá tuân thủ hằng năm, Hồ sơ chuyển: Báo cáo 09 và thông báo 01a, Hồ sơ xử lý: Báo cáo 10 và thông báo 02a, Cơ quan chuyên trách thuộc Bộ Công an, CL01 · Xác minh mã hóa dữ liệu khi lưu, CL02 · Mã hóa khi truyền qua cloud (+33 more)

### Community 1 - "Phase 1 Legal Catalog & Lean 4 Core"
Cohesion: 0.10
Nodes (44): Source Q: Quyết định 20/2025/QĐ-TTg (Effective 01/07/2025), Source G: Nghị định 356/2025/NĐ-CP (Effective 01/01/2026), Source H: Nghị định 165/2025/NĐ-CP (Effective 01/07/2025), Source K: Nghị định 333/2026/NĐ-CP (Effective 19/08/2026), Source M: Nghị định 392/2026/NĐ-CP (Effective 15/11/2026), Source R: Nghị định 331/2026/NĐ-CP (Effective 19/08/2026), ADR-001: Legal Scope and Phased Rollout, Source D: Luật Dữ liệu 60/2024/QH15 (Effective 01/07/2025) (+36 more)

### Community 2 - "Product UX, Privacy, Sanctions & Launch Gates"
Cohesion: 0.10
Nodes (30): Source V: Nghị định 330/2026/NĐ-CP (Sanction Lookup, Effective 19/08/2026), Source W: Nghị định 363/2026/NĐ-CP (Sanction Lookup, Effective 11/11/2026), Acceptance Criteria FR01-FR22 (Core Product and v1.2 Foundation), Public Launch Metrics, 15-User Validation, and Release Gate, Six Criterion Statuses and Browser-Local PDF Report, Single Processing Activity Unit and Four Flow Presets, WCAG 2.2 AA Accessibility, Mobile Viewport & Performance SLAs, data/catalog.json & data/catalog.schema.json (v3 · 74Q, 45 Predicates, 4 Conflicts, 49 Criteria, 15 Sources) (+22 more)

### Community 3 - "Vibe Coding Guidance, Variants & QA Suite"
Cohesion: 0.12
Nodes (40): Source J: Quyết định 33/2026/QĐ-TTg (Effective 15/08/2026), Source I: Nghị định 142/2026/NĐ-CP (Effective 01/05/2026), Source A: Luật Trí tuệ nhân tạo 134/2025/QH15 (Effective 01/03/2026), v1.2 Update: ABC Alignment (CN10, CL05-CL07, AI08, AN05), Six Vibe Coding Scenarios and Decoupled Operational Guidance (data/guidance.json), ABC 34-Item Internal Checklist Alignment, FR26: AN07/HT03 Boundaries, Build-Time vs Runtime AI, and Neutral Tips, Thirteen Mutually Exclusive Advice Variants (AI08, AN05, HS02, HS04, XB01, HT03, CN10, CL07) (+32 more)

### Community 4 - "package.json"
Cohesion: 0.06
Nodes (39): dependencies, pdf-lib@1.17.1, @pdf-lib/fontkit@1.1.1, description, devDependencies, ajv@8.20.0, ajv-formats@3.0.1, @playwright/test@1.66.0 (+31 more)

### Community 5 - "T01 Report: Cybersecurity & Systems"
Cohesion: 0.22
Nodes (13): AN01 · Đã có phương án ứng cứu, AN02 · Đã cảnh báo và hướng dẫn, AN03 · Lưu phần thuộc diện tại Việt Nam, AN04 · Đã phối hợp xác nhận danh mục, AN05 · Kiểm tra được lịch sử 12 tháng, AN06 · Đã nhận diện một phần danh mục, HT01 · Đã bố trí nhân sự chuyên trách, HT02 · Đã lập hồ sơ đề xuất cấp độ (+5 more)

### Community 6 - "T01 Report: Digital Data Governance"
Cohesion: 0.31
Nodes (10): DL01 · Đã xếp vào nhóm dữ liệu khác, DL02 · Đã quản trị và kiểm tra chất lượng, DL03 · Chỉ khai vai trò chủ sở hữu, DL04 · Chưa có vai trò chủ quản dữ liệu, DL05 · Đã xếp nhóm khác sau đối chiếu, DL06 · Không thuộc nhóm dữ liệu đặc thù, DL07 · Không có giao thoa với danh mục, D · Luật Dữ liệu 60/2024/QH15 (01/07/2025) (+2 more)

### Community 7 - "T01 Report: AI System Criteria"
Cohesion: 0.61
Nodes (8): AI03 · Chỉ triển khai hệ thống AI, AI04 · Không khai vai trò cung cấp AI, AI05 · Không khai thay đổi tăng rủi ro, AI06 · Không khai tín hiệu danh mục, AI07 · Xác định lộ trình áp dụng cho hệ thống AI, A · Luật Trí tuệ nhân tạo 134/2025/QH15 (01/03/2026), I · Nghị định 142/2026/NĐ-CP (01/05/2026), J · Quyết định 33/2026/QĐ-TTg (15/08/2026)

### Community 8 - "validate-catalog.mjs"
Cohesion: 0.09
Nodes (28): ADR-0001, RFC-8259, 3. Báo cáo khả năng làm song song & Ma trận chống xung đột tệp, Ma trận Model & Reasoning Effort khuyến cáo theo từng Task, APPROVED_SOURCE_URLS, APPROVED_SUPPLEMENTARY_URLS, buildSyntheticValidCatalog(), CRITERIA_ONLY_DISALLOWED_SOURCES (+20 more)

### Community 9 - "4. Chi tiết bàn giao từng Task (14 Thẻ giao việc)"
Cohesion: 0.07
Nodes (29): 10 bất biến bắt buộc cho mọi thành viên / Agent nhận task, 1. Hiện trạng kho tại điểm bàn giao, 2. Thứ tự thực hiện tổng thể (6 Wave & Sơ đồ DAG), 4. Chi tiết bàn giao từng Task (14 Thẻ giao việc), 5. Gợi ý đội hình triển khai thực tế, Chưa có trong kho (phạm vi phải xây dựng), `DATA01` · Sinh gói dữ liệu v3, 120 ca chuẩn, bảng tra mẫu `fixtures` và `qa/verify-preview.mjs` (Chốt mốc `M1`), `DEV01` · Khởi tạo khung kho, khóa toolchain và lược đồ kiểm tra v3 (+21 more)

### Community 10 - "steps"
Cohesion: 0.11
Nodes (20): jobs, lean-policy, node-and-schema, name, runs-on, steps, name, name (+12 more)

### Community 11 - "compilerOptions"
Cohesion: 0.12
Nodes (16): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, isolatedModules, lib, module, moduleResolution, noEmit (+8 more)

### Community 12 - "parseJsonRejectDuplicateKeys"
Cohesion: 0.71
Nodes (8): parseJsonRejectDuplicateKeys(), fail(), parseArray(), parseNumber(), parseObject(), parseString(), parseValue(), skipWs()

## Knowledge Gaps
- **19 isolated node(s):** `RFC-8259`, `ADR-0001`, `CN01 · Đã giới hạn xử lý theo mục đích`, `CN04 · Khai đã có đồng ý trước thu thập`, `CN07 · Chưa kích hoạt điều kiện nhạy cảm` (+14 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 92 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `HANDOFF · Kế hoạch bàn giao triển khai Tự đánh giá tuân thủ số (Phiên bản 1.3)` connect `4. Chi tiết bàn giao từng Task (14 Thẻ giao việc)` to `validate-catalog.mjs`, `Phase 1 Legal Catalog & Lean 4 Core`?**
  _High betweenness centrality (0.268) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `P · Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 (01/01/2026)` (e.g. with `G · Nghị định 356/2025/NĐ-CP (01/01/2026)` and `M · Nghị định 392/2026/NĐ-CP (15/11/2026)`) actually correct?**
  _`P · Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 (01/01/2026)` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-8259`, `ADR-0001`, `CN01 · Đã giới hạn xử lý theo mục đích` to the rest of the system?**
  _19 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `T01 Report: Personal Data, Cloud & Dossiers` be split into smaller, more focused modules?**
  _Cohesion score 0.09191583610188261 - nodes in this community are weakly interconnected._
- **Why does `3. Báo cáo khả năng làm song song & Ma trận chống xung đột tệp` connect `validate-catalog.mjs` to `4. Chi tiết bàn giao từng Task (14 Thẻ giao việc)`?**
  _High betweenness centrality (0.208) - this node is a cross-community bridge._
- **Should `Phase 1 Legal Catalog & Lean 4 Core` be split into smaller, more focused modules?**
  _Cohesion score 0.10048309178743961 - nodes in this community are weakly interconnected._
- **Should `Product UX, Privacy, Sanctions & Launch Gates` be split into smaller, more focused modules?**
  _Cohesion score 0.09879032258064516 - nodes in this community are weakly interconnected._