# Graph Report - tuanthuso  (2026-12-14)

## Corpus Check
- Corpus is ~38,334 words - fits in a single context window. You may not need a graph.

## Summary
- 144 nodes · 269 edges · 12 communities
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 23 edges (avg confidence: 0.82)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- P0 Legal Sources & Rules
- Lean 4 & Web Architecture
- T01 Personal Data & Cloud
- P1 AI Scope & Journey
- T01 Cybersecurity & Hosting
- Boundaries & Sanction Policy
- T01 Digital Data Governance
- T01 AI System Criteria
- T01 Dossiers & Cross-Border
- T01 Report & Gap Findings
- T01 SaaS & Vendor Context
- T01 Model & Sanction Refs

## God Nodes (most connected - your core abstractions)
1. `G · Nghị định 356/2025/NĐ-CP (01/01/2026)` - 25 edges
2. `P · Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 (01/01/2026)` - 22 edges
3. `Phase 1 P0 Core Scope (11 sources, 64 questions, 43 criteria)` - 16 edges
4. `Source G: Nghị định 356/2025/NĐ-CP` - 11 edges
5. `Source P: Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15` - 10 edges
6. `Báo cáo tự đánh giá T01: Dùng AI để hỗ trợ khách hàng` - 10 edges
7. `N · Luật An ninh mạng 116/2025/QH15 (01/07/2026)` - 10 edges
8. `Lean 4 Policy Modules (Model, Sources, Law/*, Profiles, Decide, Proofs, Export)` - 9 edges
9. `Web Static Runtime Modules (session.ts, lookup.ts, report.ts, ui/, pdf.ts)` - 9 edges
10. `D · Luật Dữ liệu 60/2024/QH15 (01/07/2025)` - 9 edges

## Surprising Connections (you probably didn't know these)
- `Website Operator Statutory Audit Duties` --semantically_similar_to--> `Seven-Step Assessment Flow (S, D, P, E, C/A, X, N/H)`  [INFERRED] [semantically similar]
  SPEC-Tuan-thu-so.md → PRD-Tuan-thu-so.md
- `Lean 4 Policy Modules (Model, Sources, Law/*, Profiles, Decide, Proofs, Export)` --implements--> `Lean 4 Verified Static Browser Architecture`  [EXTRACTED]
  SPEC-Tuan-thu-so.md → ADR-001.md
- `Website Operator Statutory Audit Duties` --references--> `Public Launch & Phase 2 Transition Gates`  [INFERRED]
  SPEC-Tuan-thu-so.md → PRD-Tuan-thu-so.md
- `T01 End-to-End SaaS Reference Scenario` --references--> `Phase 1 P0 Core Scope (11 sources, 64 questions, 43 criteria)`  [EXTRACTED]
  PRD-Tuan-thu-so.md → ADR-001.md
- `Appendix F: ABC 34-Item Training Checklist Alignment` --references--> `ABC Training Dossier (Excluded from Legal Catalog)`  [EXTRACTED]
  SPEC-Tuan-thu-so.md → ADR-001.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Phase 1 Specification Document Triad (ADR-001, PRD v1.2, SPEC v1.2)** — adr_001_adr_001, prd_tuan_thu_so_prd, spec_tuan_thu_so_spec [EXTRACTED 1.00]
- **Four-Layer Independent Verification Chain** — spec_tuan_thu_so_legal_review_csv, spec_tuan_thu_so_formal_proofs_l1_l15, spec_tuan_thu_so_lean_policy_modules, spec_tuan_thu_so_web_runtime_modules, spec_tuan_thu_so_qa_plan_and_milestones [EXTRACTED 1.00]
- **v1.2 ABC-Aligned Criteria Additions & Updates** — spec_tuan_thu_so_appendix_f_abc_mapping, spec_tuan_thu_so_rule_group_cn, spec_tuan_thu_so_rule_group_cl, spec_tuan_thu_so_rule_group_ai_personal, spec_tuan_thu_so_rule_group_an [EXTRACTED 1.00]
- **Luồng dữ liệu hỗ trợ khách hàng AI xuyên biên giới T01** — bao_cao_mau_cong_ty_saas_viet_nam, bao_cao_mau_cloud_trong_nuoc, bao_cao_mau_dich_vu_ai_singapore, bao_cao_mau_bo_cong_an [EXTRACTED 1.00]
- **Ba việc nên làm trước (AI01, XB01, CL01)** — bao_cao_mau_ai01, bao_cao_mau_xb01, bao_cao_mau_cl01 [EXTRACTED 1.00]
- **Cụm kiểm soát hợp đồng và kỹ thuật cloud (CL01–CL07)** — bao_cao_mau_cloud_trong_nuoc, bao_cao_mau_hop_dong_cloud, bao_cao_mau_cl01, bao_cao_mau_cl02, bao_cao_mau_cl03, bao_cao_mau_cl04, bao_cao_mau_cl05, bao_cao_mau_cl06, bao_cao_mau_cl07 [INFERRED 0.85]

## Communities (12 total, 0 thin omitted)

### Community 0 - "P0 Legal Sources & Rules"
Cohesion: 0.17
Nodes (28): ABC Training Dossier (Excluded from Legal Catalog), 15-Source Legal Catalog (vn-2026.12.13-draft.3), Phase 1 P0 Core Scope (11 sources, 64 questions, 43 criteria), Phase 1 Z Readiness (Pending Data Security Law 39/2026/QH16), Source D: Luật Dữ liệu 60/2024/QH15 (Consolidated 42/VBHN-VPQH), Source G: Nghị định 356/2025/NĐ-CP, Source H: Nghị định 165/2025/NĐ-CP, Source K: Nghị định 333/2026/NĐ-CP (+20 more)

### Community 1 - "Lean 4 & Web Architecture"
Cohesion: 0.14
Nodes (18): WCAG 2.2 AA & Latency/Bundle Budgets, data/catalog.json & data/catalog.schema.json (v2), Contradiction Gate Rules (V1–V4), Four-Input 81-Row Decision Matrix (decide), Mandatory Lean 4 Theorems (L1–L15), data/guidance.json (v1 Presentation Contract), Lean 4 Policy Modules (Model, Sources, Law/*, Profiles, Decide, Proofs, Export), Local pdf-lib PDF Export Contract (+10 more)

### Community 2 - "T01 Personal Data & Cloud"
Cohesion: 0.19
Nodes (17): AI02 · Có thông báo và lựa chọn từ chối, CL01 · Xác minh mã hóa dữ liệu khi lưu, CL02 · Mã hóa khi truyền qua cloud, CL03 · Kiểm soát quyền truy cập cloud, CL06 · Cung cấp thông tin đầu mối cloud, CN01 · Đã giới hạn xử lý theo mục đích, CN02 · Không khai có dữ liệu nhạy cảm, CN03 · Có quy trình thực hiện quyền (+9 more)

### Community 3 - "P1 AI Scope & Journey"
Cohesion: 0.21
Nodes (12): Phase 1 P1 Full Scope (14 sources, 72 questions, 48 criteria), Phase 2 Expansion Scope, Source A: Luật Trí tuệ nhân tạo 134/2025/QH15, Source I: Nghị định 142/2026/NĐ-CP, Source J: Quyết định 33/2026/QĐ-TTg, Product Acceptance Criteria (FR01–FR22), Public Launch & Phase 2 Transition Gates, Seven-Step Assessment Flow (S, D, P, E, C/A, X, N/H) (+4 more)

### Community 4 - "T01 Cybersecurity & Hosting"
Cohesion: 0.22
Nodes (13): AN01 · Đã có phương án ứng cứu, AN02 · Đã cảnh báo và hướng dẫn, AN03 · Lưu phần thuộc diện tại Việt Nam, AN04 · Đã phối hợp xác nhận danh mục, AN05 · Kiểm tra được lịch sử 12 tháng, AN06 · Đã nhận diện một phần danh mục, HT01 · Đã bố trí nhân sự chuyên trách, HT02 · Đã lập hồ sơ đề xuất cấp độ (+5 more)

### Community 5 - "Boundaries & Sanction Policy"
Cohesion: 0.27
Nodes (6): ADR-001: Phạm vi pháp lý và cách triển khai theo giai đoạn, Source V: Nghị định 330/2026/NĐ-CP, Source W: Nghị định 363/2026/NĐ-CP, PRD v1.2: Tự đánh giá tuân thủ số, Five Sanction Lookup Mappings (CN05, CN06, HS02, XB01, DL01), SPEC v1.2: Technical Implementation Specification

### Community 6 - "T01 Digital Data Governance"
Cohesion: 0.31
Nodes (10): DL01 · Đã xếp vào nhóm dữ liệu khác, DL02 · Đã quản trị và kiểm tra chất lượng, DL03 · Chỉ khai vai trò chủ sở hữu, DL04 · Chưa có vai trò chủ quản dữ liệu, DL05 · Đã xếp nhóm khác sau đối chiếu, DL06 · Không thuộc nhóm dữ liệu đặc thù, DL07 · Không có giao thoa với danh mục, D · Luật Dữ liệu 60/2024/QH15 (01/07/2025) (+2 more)

### Community 7 - "T01 AI System Criteria"
Cohesion: 0.61
Nodes (8): AI03 · Chỉ triển khai hệ thống AI, AI04 · Không khai vai trò cung cấp AI, AI05 · Không khai thay đổi tăng rủi ro, AI06 · Không khai tín hiệu danh mục, AI07 · Xác định lộ trình áp dụng cho hệ thống AI, A · Luật Trí tuệ nhân tạo 134/2025/QH15 (01/03/2026), I · Nghị định 142/2026/NĐ-CP (01/05/2026), J · Quyết định 33/2026/QĐ-TTg (15/08/2026)

### Community 8 - "T01 Dossiers & Cross-Border"
Cohesion: 0.29
Nodes (8): Hồ sơ chuyển: Báo cáo 09 và thông báo 01a, Hồ sơ xử lý: Báo cáo 10 và thông báo 02a, Cơ quan chuyên trách thuộc Bộ Công an, HS01 · Không khai bán dịch vụ thuộc danh mục, HS02 · Hồ sơ xử lý (Đã lập, giữ và gửi), HS05 · Chưa ghi nhận thay đổi ở hồ sơ đã gửi, M · Nghị định 392/2026/NĐ-CP (15/11/2026), XB01 · Hồ sơ chuyển dữ liệu cá nhân xuyên biên giới

### Community 9 - "T01 Report & Gap Findings"
Cohesion: 0.47
Nodes (6): AI01 · Phân loại rủi ro khi xử lý dữ liệu bằng AI, AI08 · Theo dõi kỳ đánh giá tuân thủ hằng năm, CL04 · Bổ sung mô tả luồng và trách nhiệm các bên, CL05 · Kiểm tra cam kết trong hợp đồng cloud, CL07 · Đã làm các thủ tục xác định có áp dụng, Báo cáo tự đánh giá T01: Dùng AI để hỗ trợ khách hàng

### Community 10 - "T01 SaaS & Vendor Context"
Cohesion: 0.47
Nodes (6): Hạ tầng cloud trong nước, CN08 · Tự quyết định và trực tiếp xử lý (P02), Công ty SaaS Việt Nam, Dịch vụ AI tại Singapore, Hợp đồng dịch vụ cloud, HS03 · Tự quyết định và trực tiếp xử lý (P02)

### Community 11 - "T01 Model & Sanction Refs"
Cohesion: 0.40
Nodes (4): Bản triển khai Lean 4, Z · Luật An ninh dữ liệu 39/2026/QH16 (01/07/2027), V · Nghị định 330/2026/NĐ-CP (19/08/2026), W · Nghị định 363/2026/NĐ-CP (11/11/2026)

## Knowledge Gaps
- **23 isolated node(s):** `Target User Personas (Founder/COO, CTO/Data Engineer, Legal/DPO)`, `data/catalog.json & data/catalog.schema.json (v2)`, `data/phase1.json`, `data/guidance.json (v1 Presentation Contract)`, `Report, Finding, Trace, Dossier & Outcome TypeScript Contracts` (+18 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 26 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `G · Nghị định 356/2025/NĐ-CP (01/01/2026)` connect `T01 Personal Data & Cloud` to `T01 Dossiers & Cross-Border`, `T01 Report & Gap Findings`, `T01 SaaS & Vendor Context`, `T01 Digital Data Governance`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `P · Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 (01/01/2026)` (e.g. with `G · Nghị định 356/2025/NĐ-CP (01/01/2026)` and `M · Nghị định 392/2026/NĐ-CP (15/11/2026)`) actually correct?**
  _`P · Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 (01/01/2026)` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Target User Personas (Founder/COO, CTO/Data Engineer, Legal/DPO)`, `data/catalog.json & data/catalog.schema.json (v2)`, `data/phase1.json` to the rest of the system?**
  _23 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Lean 4 & Web Architecture` be split into smaller, more focused modules?**
  _Cohesion score 0.14035087719298245 - nodes in this community are weakly interconnected._
- **Why does `Phase 1 P0 Core Scope (11 sources, 64 questions, 43 criteria)` connect `P0 Legal Sources & Rules` to `P1 AI Scope & Journey`, `Boundaries & Sanction Policy`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Why does `P · Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 (01/01/2026)` connect `T01 Personal Data & Cloud` to `T01 Cybersecurity & Hosting`, `T01 Digital Data Governance`, `T01 Dossiers & Cross-Border`, `T01 Report & Gap Findings`, `T01 SaaS & Vendor Context`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._