# Graph Report - tuanthuso  (2026-12-14)

## Corpus Check
- 28 files · ~205,257 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 8, .csv 2, .toml 1)

## Summary
- 436 nodes · 786 edges · 16 communities
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d58e9916`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- T01 Report: Personal Data, Cloud & Dossiers
- PRD v1.3: Website Tự đánh giá tuân thủ số
- Product UX, Privacy, Sanctions & Launch Gates
- Vibe Coding Guidance, Variants & QA Suite
- package.json
- T01 Report: Cybersecurity & Systems
- T01 Report: Digital Data Governance
- verify-preview.mjs
- 4. Chi tiết bàn giao từng Task (14 Thẻ giao việc)
- 4. Chi tiết bàn giao từng Task (14 Thẻ giao việc)
- steps
- compilerOptions
- parseJsonRejectDuplicateKeys
- 3. Phần II · Rà soát chuyên sâu toàn bộ mở rộng bản 1.3 (ADR-002)
- LAW01 · Biên bản đối chiếu chuyên sâu cụm chuyển dữ liệu và giao thoa (`XB01`, `DL06`, `DL07`, `AN03`)
- LAW01 · Hồ sơ kiểm chứng đường dẫn và mã băm SHA-256 của 15 văn bản nguồn pháp lý

## God Nodes (most connected - your core abstractions)
1. `G · Nghị định 356/2025/NĐ-CP (01/01/2026)` - 25 edges
2. `PRD v1.3: Website Tự đánh giá tuân thủ số` - 23 edges
3. `P · Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 (01/01/2026)` - 22 edges
4. `v1.3 Subject (S03: ORG/HOUSEHOLD/INDIV/U) & Product Stage (S04: LIVE/PRE_BETA/U) Extension` - 18 edges
5. `Phase 1 P0 Core (v1.2: 11 Sources, 64 Questions, 43 Criteria)` - 17 edges
6. `Appendix A: 15-Source Legal Registry (P, G, M, D, H, Q, N, K, A, R, V, W, I, J, Z)` - 17 edges
7. `compilerOptions` - 15 edges
8. `Source G: Nghị định 356/2025/NĐ-CP (01/01/2026)` - 13 edges
9. `validateCatalogText()` - 12 edges
10. `ADR-001: Legal Scope and Phased Rollout` - 12 edges

## Surprising Connections (you probably didn't know these)
- `Website Operator Pre-Launch Self-Compliance Audit Duties` --references--> `Public Launch Metrics, 15-User Validation, and Release Gate`  [INFERRED]
  SPEC-Tuan-thu-so.md → PRD-Tuan-thu-so.md
- `Source Z: Luật An ninh dữ liệu 39/2026/QH16 (01/07/2027 · Pending)` --references--> `Source Z: Luật An ninh dữ liệu 39/2026/QH16 (Pending 01/07/2027)`  [EXTRACTED]
  SPEC-Tuan-thu-so.md → ADR-001.md
- `Four Phase 1 Compliance Domains and Disclosed Boundaries` --shares_data_with--> `Phase 1 P0 Core (v1.2: 11 Sources, 64 Questions, 43 Criteria)`  [INFERRED]
  PRD-Tuan-thu-so.md → ADR-001.md
- `Appendix A: 15-Source Legal Registry (P, G, M, D, H, Q, N, K, A, R, V, W, I, J, Z)` --implements--> `ADR-001: Legal Scope and Phased Rollout`  [EXTRACTED]
  SPEC-Tuan-thu-so.md → ADR-001.md
- `ADR-Based Scope Change Governance` --references--> `ADR-002: Phase 1 Expansion to Vibe Coding Individuals, Households, and Small Teams`  [EXTRACTED]
  ADR-001.md → ADR-002.md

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

## Communities (16 total, 0 thin omitted)

### Community 0 - "T01 Report: Personal Data, Cloud & Dossiers"
Cohesion: 0.08
Nodes (49): AI01 · Phân loại rủi ro khi xử lý dữ liệu bằng AI, AI02 · Có thông báo và lựa chọn từ chối, AI03 · Chỉ triển khai hệ thống AI, AI04 · Không khai vai trò cung cấp AI, AI05 · Không khai thay đổi tăng rủi ro, AI06 · Không khai tín hiệu danh mục, AI07 · Xác định lộ trình áp dụng cho hệ thống AI, AI08 · Theo dõi kỳ đánh giá tuân thủ hằng năm (+41 more)

### Community 1 - "PRD v1.3: Website Tự đánh giá tuân thủ số"
Cohesion: 0.11
Nodes (27): Source J: Quyết định 33/2026/QĐ-TTg (Effective 15/08/2026), Source I: Nghị định 142/2026/NĐ-CP (Effective 01/05/2026), ADR-001: Legal Scope and Phased Rollout, Source A: Luật Trí tuệ nhân tạo 134/2025/QH15 (Effective 01/03/2026), Source Z: Luật An ninh dữ liệu 39/2026/QH16 (Pending 01/07/2027), Lean 4 Formal Verification and Static Browser Architecture, Phase 1 P1 Full (v1.2: 14 Sources, 72 Questions, 48 Criteria), Phase 1 Effective-Date Readiness (Source Z, 01/07/2027) (+19 more)

### Community 2 - "Product UX, Privacy, Sanctions & Launch Gates"
Cohesion: 0.08
Nodes (47): Source V: Nghị định 330/2026/NĐ-CP (Sanction Lookup, Effective 19/08/2026), Source W: Nghị định 363/2026/NĐ-CP (Sanction Lookup, Effective 11/11/2026), Source P: Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 (Effective 01/01/2026), AN07 Cybersecurity Review Criterion for Individuals and Households, v1.2-to-v1.3 Backward Compatibility, Schema Break, and Verification Gate, Conditional Art. 38(3) Exemption for Household Businesses, Safe REVIEW Routing for Individuals and Unincorporated Teams, S03 Operating Entity Type (ORG, HOUSEHOLD, INDIV) (+39 more)

### Community 3 - "Vibe Coding Guidance, Variants & QA Suite"
Cohesion: 0.13
Nodes (40): Source Q: Quyết định 20/2025/QĐ-TTg (Effective 01/07/2025), Source G: Nghị định 356/2025/NĐ-CP (Effective 01/01/2026), Source H: Nghị định 165/2025/NĐ-CP (Effective 01/07/2025), Source K: Nghị định 333/2026/NĐ-CP (Effective 19/08/2026), Source M: Nghị định 392/2026/NĐ-CP (Effective 15/11/2026), Source R: Nghị định 331/2026/NĐ-CP (Effective 19/08/2026), Source D: Luật Dữ liệu 60/2024/QH15 (Effective 01/07/2025), Source N: Luật An ninh mạng 116/2025/QH15 (Effective 01/07/2026) (+32 more)

### Community 4 - "package.json"
Cohesion: 0.06
Nodes (39): dependencies, pdf-lib@1.17.1, @pdf-lib/fontkit@1.1.1, description, devDependencies, ajv@8.20.0, ajv-formats@3.0.1, @playwright/test@1.66.0 (+31 more)

### Community 5 - "T01 Report: Cybersecurity & Systems"
Cohesion: 0.22
Nodes (13): AN01 · Đã có phương án ứng cứu, AN02 · Đã cảnh báo và hướng dẫn, AN03 · Lưu phần thuộc diện tại Việt Nam, AN04 · Đã phối hợp xác nhận danh mục, AN05 · Kiểm tra được lịch sử 12 tháng, AN06 · Đã nhận diện một phần danh mục, HT01 · Đã bố trí nhân sự chuyên trách, HT02 · Đã lập hồ sơ đề xuất cấp độ (+5 more)

### Community 6 - "T01 Report: Digital Data Governance"
Cohesion: 0.31
Nodes (10): DL01 · Đã xếp vào nhóm dữ liệu khác, DL02 · Đã quản trị và kiểm tra chất lượng, DL03 · Chỉ khai vai trò chủ sở hữu, DL04 · Chưa có vai trò chủ quản dữ liệu, DL05 · Đã xếp nhóm khác sau đối chiếu, DL06 · Không thuộc nhóm dữ liệu đặc thù, DL07 · Không có giao thoa với danh mục, D · Luật Dữ liệu 60/2024/QH15 (01/07/2025) (+2 more)

### Community 7 - "verify-preview.mjs"
Cohesion: 0.06
Nodes (52): APPROVED_SOURCE_URLS, collectLeaves(), walk(), compiledQById, __dirname, evalAst(), evalGraph(), evalNode() (+44 more)

### Community 8 - "4. Chi tiết bàn giao từng Task (14 Thẻ giao việc)"
Cohesion: 0.09
Nodes (26): ADR-0001, RFC-8259, APPROVED_SOURCE_URLS, APPROVED_SUPPLEMENTARY_URLS, buildSyntheticValidCatalog(), CRITERIA_ONLY_DISALLOWED_SOURCES, DEFAULT_CATALOG_PATH, __dirname (+18 more)

### Community 9 - "4. Chi tiết bàn giao từng Task (14 Thẻ giao việc)"
Cohesion: 0.06
Nodes (32): 10 bất biến bắt buộc cho mọi thành viên / Agent nhận task, 1. Hiện trạng kho tại điểm bàn giao, 2. Thứ tự thực hiện tổng thể (6 Wave & Sơ đồ DAG), 3. Báo cáo khả năng làm song song & Ma trận chống xung đột tệp, 4. Chi tiết bàn giao từng Task (14 Thẻ giao việc), 5. Gợi ý đội hình triển khai thực tế, `DATA01` · Sinh gói dữ liệu v3, 120 ca chuẩn, bảng tra mẫu `fixtures` và `qa/verify-preview.mjs` (Chốt mốc `M1`), `DEV01` · Khởi tạo khung kho, khóa toolchain và lược đồ kiểm tra v3 (+24 more)

### Community 10 - "steps"
Cohesion: 0.11
Nodes (20): jobs, lean-policy, node-and-schema, name, runs-on, steps, name, name (+12 more)

### Community 11 - "compilerOptions"
Cohesion: 0.12
Nodes (16): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, isolatedModules, lib, module, moduleResolution, noEmit (+8 more)

### Community 12 - "parseJsonRejectDuplicateKeys"
Cohesion: 0.71
Nodes (8): parseJsonRejectDuplicateKeys(), fail(), parseArray(), parseNumber(), parseObject(), parseString(), parseValue(), skipWs()

### Community 13 - "3. Phần II · Rà soát chuyên sâu toàn bộ mở rộng bản 1.3 (ADR-002)"
Cohesion: 0.10
Nodes (20): 1.1. Kết quả kiểm chứng nguồn gốc, 1.2. Thống kê 118 dòng trong `data/legal-review.csv`, 1. Tóm tắt điều hành và tổng hợp 118 dòng, 2.1. `CN10` · Bảo vệ dữ liệu cá nhân nhạy cảm khi chuyển giao (`G` Điều 7 khoản 1–2, `P` Điều 17), 2.2. `CL04–CL07` · Hợp đồng và bảo vệ dữ liệu trên điện toán đám mây (`G` Điều 12 khoản 1, 2, 4; `P` Điều 30 khoản 3), 2.3. `AI08` · Đánh giá tuân thủ hằng năm khi AI xử lý dữ liệu cá nhân (`G` Điều 10 khoản 5 điểm đ), 2.4. `AN05` · Nhật ký hệ thống phục vụ điều tra, xử lý vi phạm (`N` Điều 25 khoản 2 điểm b, Điều 41 khoản 7; `K` Điều 20 khoản 3), 2. Phần I · Rà soát chuyên sâu các nhánh bổ sung bản 1.2 (+12 more)

### Community 14 - "LAW01 · Biên bản đối chiếu chuyên sâu cụm chuyển dữ liệu và giao thoa (`XB01`, `DL06`, `DL07`, `AN03`)"
Cohesion: 0.20
Nodes (10): 1. Tóm tắt kết luận đối chiếu cụm chuyển dữ liệu, 2.1. `XB01` · Hồ sơ đánh giá tác động chuyển dữ liệu cá nhân xuyên biên giới (6 dòng), 2.2. `DL06` · Chuyển dữ liệu quan trọng hoặc cốt lõi thuần phi cá nhân (3 dòng — đóng `pending_law01`), 2.3. `DL07` · Dữ liệu cá nhân đồng thời thuộc danh mục cốt lõi/quan trọng (4 dòng — đóng `pending_law01`), 2.4. `AN03` · Lưu trữ dữ liệu người dùng tại Việt Nam (2 dòng — đóng `pending_law01`), 2. Đối chiếu chi tiết từng tiêu chí trong cụm, 3. Ma trận giao thoa 4 chiều (`XB01 × DL06 × DL07 × AN03`) và ca đối chứng, 4. Lộ trình theo dõi nguồn chờ hiệu lực `Z` (`Luật An ninh dữ liệu 39/2026/QH16`, `01/07/2027`) (+2 more)

### Community 15 - "LAW01 · Hồ sơ kiểm chứng đường dẫn và mã băm SHA-256 của 15 văn bản nguồn pháp lý"
Cohesion: 0.29
Nodes (7): 1. Tóm tắt kết quả tải thực tế và phân loại tính bất biến của mã băm, 2.1. Mã băm chuẩn bất biến (PDF chính thức của 14 văn bản hiện hành & ảnh chụp HTML của `Z`), 2.2. Chi tiết đường dẫn Phụ lục A, chuỗi chuyển hướng, ảnh chụp HTML và đường dẫn PDF gốc, 2. Bảng mã băm SHA-256 của 15 nguồn chính thức (Phụ lục A), 3. Đường dẫn tra cứu bổ sung tại Phụ lục A (dòng 656, không tăng số lượng 15 nguồn), 4. Quy trình tái kiểm tra nhanh cho đợt rà soát định kỳ và cổng `LAW03`, LAW01 · Hồ sơ kiểm chứng đường dẫn và mã băm SHA-256 của 15 văn bản nguồn pháp lý

## Knowledge Gaps
- **19 isolated node(s):** `ADR-0001`, `RFC-8259`, `CN01 · Đã giới hạn xử lý theo mục đích`, `CN04 · Khai đã có đồng ý trước thu thập`, `CN07 · Chưa kích hoạt điều kiện nhạy cảm` (+14 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 142 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ADR-002: Phase 1 Expansion to Vibe Coding Individuals, Households, and Small Teams` connect `PRD v1.3: Website Tự đánh giá tuân thủ số` to `Product UX, Privacy, Sanctions & Launch Gates`, `Vibe Coding Guidance, Variants & QA Suite`?**
  _High betweenness centrality (0.206) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `P · Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 (01/01/2026)` (e.g. with `G · Nghị định 356/2025/NĐ-CP (01/01/2026)` and `M · Nghị định 392/2026/NĐ-CP (15/11/2026)`) actually correct?**
  _`P · Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 (01/01/2026)` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `ADR-0001`, `RFC-8259`, `CN01 · Đã giới hạn xử lý theo mục đích` to the rest of the system?**
  _19 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `T01 Report: Personal Data, Cloud & Dossiers` be split into smaller, more focused modules?**
  _Cohesion score 0.0815686274509804 - nodes in this community are weakly interconnected._
- **Why does `PRD v1.3: Website Tự đánh giá tuân thủ số` connect `PRD v1.3: Website Tự đánh giá tuân thủ số` to `Product UX, Privacy, Sanctions & Launch Gates`, `Vibe Coding Guidance, Variants & QA Suite`?**
  _High betweenness centrality (0.114) - this node is a cross-community bridge._
- **Should `PRD v1.3: Website Tự đánh giá tuân thủ số` be split into smaller, more focused modules?**
  _Cohesion score 0.11491935483870967 - nodes in this community are weakly interconnected._
- **Why does `HANDOFF · Kế hoạch bàn giao triển khai Tự đánh giá tuân thủ số (Phiên bản 1.3)` connect `4. Chi tiết bàn giao từng Task (14 Thẻ giao việc)` to `PRD v1.3: Website Tự đánh giá tuân thủ số`?**
  _High betweenness centrality (0.098) - this node is a cross-community bridge._