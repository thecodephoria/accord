<p align="center">
  <img src="web/public/favicon.svg" alt="Tuân thủ số logo" width="44" height="44">
</p>

<h1 align="center">Tuân thủ số (<code>tuanthuso</code>)</h1>

<p align="center">
  <strong>Tự kiểm tra nghĩa vụ pháp lý về dữ liệu số, dữ liệu cá nhân, AI và an ninh mạng theo luật Việt Nam trong ~10 phút.</strong><br>
  Miễn phí · 100% chạy trên trình duyệt · Quy tắc kiểm chứng hình thức bằng Lean 4
</p>

<p align="center">
  <a href="https://tuanthuso.qoreveil.com"><img src="https://img.shields.io/badge/Live-tuanthuso.qoreveil.com-0A58E5?style=flat-square" alt="Live Site"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-0F172A?style=flat-square" alt="License: MIT"></a>
  <img src="https://img.shields.io/badge/Release-vn--2026.12.18-16A34A?style=flat-square" alt="Release vn-2026.12.18">
  <img src="https://img.shields.io/badge/Verified-Lean%204-2563EB?style=flat-square" alt="Verified with Lean 4">
  <img src="https://img.shields.io/badge/Privacy-100%25%20Client--Side-475569?style=flat-square" alt="100% Client-Side">
</p>

<p align="center">
  <strong>Tiếng Việt</strong> · <a href="README.en.md">English</a>
</p>

<p align="center">
  <a href="https://tuanthuso.qoreveil.com">
    <img src="docs/assets/readme-showcase.gif" alt="Tuân thủ số — slideshow: Trang chủ, phiếu nhận diện, câu hỏi khảo sát và kết quả mẫu (Qoreveil × Luật Tân Sơn)" width="100%">
  </a>
</p>

- **Trang web:** [tuanthuso.qoreveil.com](https://tuanthuso.qoreveil.com)
- **Thực hiện:** [Qoreveil](https://qoreveil.com) × [Công ty TNHH Luật Tân Sơn](https://thuvienphapluat.vn/ma-so-thue/cong-ty-tnhh-luat-tan-son-mst-0109413968.html) (MST: `0109413968`)
- **Liên hệ:** `contact@qoreveil.com`
- **Mã nguồn:** [github.com/thecodephoria/accord](https://github.com/thecodephoria/accord)

---

## Điểm nổi bật

- **100% chạy cục bộ trên trình duyệt:** không đăng nhập, không gọi API đánh giá, không có backend hay cơ sở dữ liệu. Sau khi tải trang, ứng dụng không phát sinh kết nối mạng (`connect-src 'none'`); đáp án và kết quả chỉ sống trong RAM và một khóa `sessionStorage` theo tab (`tuanthuso.session.v1`, tự xóa khi đóng tab, xóa phiên hoặc sau 8 giờ; fallback RAM-only nếu trình duyệt chặn lưu trữ).
- **Quy tắc kiểm chứng hình thức bằng Lean 4:** toàn bộ logic quyết định và 19 nhóm tính chất (`L1–L19`) được mô hình hóa, chứng minh trong `policy/` (145 định lý công khai, không `sorry`/`admit`/tiên đề tự thêm) rồi xuất bảng tra tĩnh cho trình duyệt. Hợp đồng `schemaVersion=4` / `manifestVersion=4` đã triệt tiêu 4/4 mâu thuẫn hậu kiểm cũ bằng thiết kế (`L19`).
- **Bao phủ 15 nguồn pháp lý Việt Nam:** 14 văn bản đang áp dụng — 11 nguồn P0 (9 nguồn tiêu chí + 2 nguồn tra cứu chế tài `V`, `W`) và 3 nguồn chuyên về AI (`A`, `I`, `J`) — cùng 1 nguồn chờ hiệu lực (`Z`, Luật An ninh dữ liệu 39/2026/QH16, khóa cứng trước `01/07/2027`, chưa bật).
- **Hỗ trợ đa đối tượng & giai đoạn:** phân biệt rõ doanh nghiệp (`ORG`), hộ kinh doanh (`HOUSEHOLD`) và cá nhân/nhóm nhỏ (`INDIV`, kể cả sản phẩm làm bằng *vibe coding*) ở giai đoạn **đang hoạt động (`LIVE`)** và **đang chuẩn bị ra mắt (`PRE_BETA`)** trên phạm vi **toàn bộ hoạt động số của đơn vị**.
- **Khảo sát thích ứng một quyết định/màn (ADR-005):** Home → Briefing 7 chuyên đề → 4 **Phiếu nhận diện thực tế** (`CHK_DATA`, `CHK_CLOUD`, `CHK_AI`, `CHK_ONLINE`) ánh xạ tường minh sang biến Lean 4 → các câu hỏi thích ứng (tự ẩn/hiện theo nhánh, khóa lựa chọn mâu thuẫn bằng `disallowWhen`) → **Bảng kết quả** dạng dashboard. Không chấm điểm phần trăm hay nhãn “Đã tuân thủ”.
- **Xuất báo cáo ngay trên thiết bị:** tải **PDF A4** (“Hồ sơ tư vấn”), **Word (`.docx`)** và **Markdown** kèm căn cứ pháp lý, dữ kiện quyết định, hồ sơ vận hành tự khai và bằng chứng cần kiểm tra; báo cáo mẫu `T103`/`T101`/`T01` được đóng dấu `BÁO CÁO MẪU`.
- **Trạng thái phát hành hiện tại:** gói dữ liệu và mô hình Lean 4 hoàn tất cả hai cấu hình `core` (`66` câu / `44` tiêu chí) và `full` (`74` câu / `49` tiêu chí) ở bản `vn-2026.12.18` (`state="approved"`, `reviewed=true`, hiệu lực `2026-12-18` đến trước `2027-07-01`, `enableZ=false`); sổ rà `data/legal-review.csv` (`118/118`) đã được Công ty TNHH Luật Tân Sơn ký duyệt ngày `2026-12-16` với `releaseSha256` khớp gói xuất.

## Phù hợp với ai?

| Đối tượng | Giá trị nhận được |
|---|---|
| Cá nhân / solo builder (vibe coding) | Biết việc cần sửa gấp trước khi mở beta (`PRE_BETA`), tách rõ lỗi kỹ thuật tự sửa được với mục pháp lý cần rà riêng. |
| Nhóm nhỏ / hộ kinh doanh | Hiểu rõ phần được miễn có điều kiện (Điều 38), điều kiện làm mất miễn trừ và các nghĩa vụ vẫn áp dụng (chuyển dữ liệu, đồng ý, cloud, AI). |
| Nhà sáng lập / CTO / kỹ sư dữ liệu | Tách rõ vị trí lưu trữ, bên nhận, mã hóa, phân quyền, điều khoản cloud và luồng AI để giao việc ngay. |
| Pháp chế / DPO | Truy vết từng kết luận về điều khoản, câu trả lời quyết định, ngoại lệ và phiên bản bộ quy tắc. |

> **Lưu ý:** Kết quả chỉ mang tính **tự đánh giá sơ bộ**, không hiển thị điểm phần trăm hay nhãn “Đã tuân thủ”, và không thay thế tư vấn pháp lý chính thức cho các tình huống chuyên ngành hoặc phức tạp.

## Kiến trúc & Sơ đồ hệ thống

### 1. Từ luật Việt Nam đến ứng dụng chạy 100% trên trình duyệt

```mermaid
flowchart LR
  subgraph SRC["Nguồn & Rà soát pháp lý"]
    L["15 văn bản pháp luật\n14 hiện hành + Z chờ hiệu lực"]
    R["data/legal-review.csv\n118/118 đã ký duyệt"]
    C["data/cases.json · core-cases.json\n120 ca chuẩn · 20 ca biên"]
  end

  subgraph LEAN["Kiểm chứng hình thức (Lean 4)"]
    P["policy/\nModel · Law/* · Decide\nProofs: L1–L19 · 145 định lý"]
    AX["scripts/check-axioms.mjs\n0 sorry / 0 tiên đề thừa"]
  end

  subgraph BUILD["Đóng gói an toàn"]
    BR["scripts/build-release.mjs\nSHA-256 · CSP · ≤ 2 MiB"]
    TAB["Bảng tra tĩnh v4 + Manifest\ncore (66/44) & full (74/49)"]
  end

  subgraph CLIENT["Trình duyệt người dùng (Zero Backend)"]
    WEB["web/ (TypeScript + Vite)\nFocus Canvas · Dashboard"]
    OUT["Xuất tệp offline\nPDF A4 · DOCX · Markdown"]
  end

  L --> R --> P
  C --> P
  P --> AX --> TAB
  TAB --> BR --> WEB
  WEB --> OUT

  style SRC fill:#f8fafc,stroke:#94a3b8,color:#0f172a
  style LEAN fill:#eff6ff,stroke:#2563eb,color:#0f172a
  style BUILD fill:#f0fdf4,stroke:#16a34a,color:#0f172a
  style CLIENT fill:#fffbeb,stroke:#d97706,color:#0f172a
```

- **Formal Policy Engine:** Lean 4 v4.36.0 (`policy/`) → `lake exe exportPolicy` xuất bảng tra quyết định tĩnh, `guidance.json` và `manifest.json` có kiểm chứng SHA-256; 81 tổ hợp quyết định, 120 ca chuẩn (`T01–T120`) và 10.000 lượt đối chiếu ngẫu nhiên khớp Lean ↔ TypeScript.
- **Frontend:** TypeScript + Vite (`web/`), Vanilla DOM + CSS thuần, không cần backend hay cơ sở dữ liệu. Bốn trang thông tin `/scope`, `/privacy`, `/about`, `/contact` được prerender tĩnh cho SEO, đồng thời chạy như SPA không tải lại.
- **Xuất báo cáo:** `pdf-lib` + `@pdf-lib/fontkit` (PDF A4 nhúng phông tiếng Việt), `docx` (Word), và Markdown thuần; thư viện xuất được tải lười sau khi Home sẵn sàng.
- **Kiểm thử & Đảm bảo chất lượng:** Vitest (đối xứng Lean ↔ TS, PDF/DOCX/Markdown, UI unit tests), Playwright (E2E trên bản dựng tĩnh `dist/` cho cả `core` và `full`), Ajv (JSON Schema catalog).
- **Hạ tầng triển khai:** Cloudflare Workers (static assets) kèm header bảo mật CSP nghiêm ngặt từ `web/public/_headers`; không cookie, không `localStorage`, không `IndexedDB`, không service worker, không theo dõi.

### 2. Hành trình rà soát trong trình duyệt (ADR-005)

```mermaid
flowchart TD
  START(["Trang chủ\nBáo cáo mẫu T103 + Bắt đầu rà soát"]) --> BRIEF["Briefing 7 chuyên đề\nXác nhận phạm vi S01"]
  BRIEF -->|"S01 = N / U"| STOP(["Ngoài phạm vi / Chưa rõ\nHướng dẫn chuẩn bị"])
  BRIEF -->|"S01 = Y"| CHK["4 Phiếu nhận diện thực tế\nCHK_DATA · CHK_CLOUD · CHK_AI · CHK_ONLINE"]
  CHK --> Q["Câu hỏi thích ứng\nBối cảnh → DLCN → Quy mô/miễn trừ → Cloud → AI → Dữ liệu & Chuyển QG → An ninh mạng & Hệ thống"]
  Q -->|"S02 = Y"| INC["Cảnh báo sự cố khẩn SC01\nƯu tiên xử lý ngay"]
  INC --> Q
  Q --> REV["Xem lại & sửa câu trả lời\nTheo yêu cầu · lọc câu Chưa rõ"]
  REV --> RES(["Kết quả dạng dashboard\n• Tối đa 3 việc ưu tiên\n• 6 trạng thái · 9 lĩnh vực\n• Hồ sơ vận hành tự khai\n• Xuất PDF / DOCX / MD"])
  RES -->|"Sửa câu trả lời"| Q

  style START fill:#0A58E5,stroke:#0A58E5,color:#ffffff
  style RES fill:#0F172A,stroke:#0F172A,color:#ffffff
  style INC fill:#fef2f2,stroke:#dc2626,color:#991b1b
  style STOP fill:#f1f5f9,stroke:#64748b,color:#334155
```

> Mỗi nhánh câu hỏi tự ẩn/hiện theo tư cách chủ thể (`S03`), giai đoạn (`S04`) và dữ kiện đã khai. Khi đổi câu cha làm mất nhánh, dữ liệu nhánh cũ bị xóa ngay; lựa chọn không hợp lệ bị khóa mềm (`disallowWhen`) thay vì chặn ở cuối bài.

## Cấu trúc thư mục

| Thư mục | Vai trò |
|---|---|
| `docs/` | PRD, đặc tả kỹ thuật, kế hoạch bàn giao, ADR (`ADR-001`–`ADR-005`), ghi chú pháp lý, tài liệu vận hành và `ui-text.md`. |
| `data/` | Danh mục câu hỏi/tiêu chí (`catalog.json`, `catalog.schema.json`), cấu hình hồ sơ & duyệt (`phase1.json`), hướng dẫn (`guidance.json`), 120 ca chuẩn (`cases.json`, `core-cases.json`), 20 ca biên (`boundaries.json`), sổ rà pháp lý (`legal-review.csv`), bảng đối chiếu nội bộ (`abc-34.*`, không phát hành ra `dist/`) và `decision-81.json`. |
| `fixtures/` | Bảng tra và kê khai xem trước (`policy.preview.json`, `manifest.preview.json`), báo cáo mẫu `report.T01.json`, `report.T101.json` và PDF mẫu. |
| `policy/` | Mã nguồn Lean 4 (`Model.lean`, `Sources.lean`, `Law/*`, `Decide.lean`, `Profiles.lean`, `Proofs.lean`, `Export.lean`, `EvalCases.lean`, `ExportPolicy.lean`). |
| `web/` | Ứng dụng trình duyệt TypeScript + Vite (`src/ui/` Focus Canvas & dashboard, `src/{docx,markdown,pdf,report-doc,operational-profile,session}.ts`, `public/_headers`, phông tiếng Việt nhúng). |
| `scripts/` | Kiểm tra tiên đề Lean 4 (`check-axioms.mjs`) và đóng gói phát hành (`build-release.mjs` xác minh phê duyệt/SHA-256/hiệu lực/CSP/`≤ 2 MiB` trước khi xuất `dist/`). |
| `qa/`, `tests/` | Kiểm tra danh mục (`qa/validate-catalog.mjs`, `qa/verify-preview.mjs`), đối xứng Lean ↔ TS, kiểm thử PDF/DOCX/Markdown và E2E Playwright. |
| `build/` | Sản phẩm xuất Lean cho từng cấu hình (`build/core/*`, `build/full/*`) — sinh lại bằng `lake exe exportPolicy`, không commit. |
| `graphify-out/` | Đồ thị tri thức dự án phục vụ tra cứu kiến trúc và liên kết tài liệu. |

## Chạy cục bộ & Kiểm tra

Yêu cầu: **Node.js `>=24.22.3 <25.0.0`** (khóa trong `.nvmrc`) và **Lean 4 `v4.36.0` / `lake`** (nếu biên dịch lại phần chứng minh trong `policy/`).

```sh
npm ci
npm run dev                  # chạy môi trường phát triển cục bộ
```

Xuất gói Lean 4 và dựng bản tĩnh:

```sh
lake build
lake exe exportPolicy --profile core --out build/core
lake exe exportPolicy --profile full --out build/full
npm run build -- --mode core
npm run build -- --mode full
```

Kiểm tra toàn bộ trước khi phát hành:

```sh
npm run validate:scaffold
npm run validate:catalog
node qa/verify-preview.mjs
npm run typecheck
node scripts/check-axioms.mjs
npm test
npm run test:browser
npm run build:release -- --profile full   # thoát khác 0 nếu chưa approved, thiếu chữ ký hoặc sai SHA-256
```

## Tài liệu tham khảo

| Tài liệu | Nội dung chính |
|---|---|
| [docs/PRD-Tuan-thu-so.md](docs/PRD-Tuan-thu-so.md) | Yêu cầu sản phẩm bản 1.3: hành trình 7 bước, 5 chân dung người dùng và tiêu chí nghiệm thu `FR01–FR26`. |
| [docs/SPEC-Tuan-thu-so.md](docs/SPEC-Tuan-thu-so.md) | Đặc tả kỹ thuật bản 1.4 (hợp đồng v4): 74/66 câu, 49/44 tiêu chí, 47 điều kiện, Lean 4 (`L1–L19`), 120 ca chuẩn và `QA01–QA35`. |
| [docs/HANDOFF-Tuan-thu-so.md](docs/HANDOFF-Tuan-thu-so.md) | Kế hoạch bàn giao triển khai theo từng Wave (`Wave 0` → `Wave 5`). |
| [docs/adr/ADR-001.md](docs/adr/ADR-001.md) | Quyết định chốt 15 nguồn pháp lý (`D, H, Q, P, G, M, N, K, R, V, W, A, I, J, Z`), kiến trúc tĩnh + Lean 4. |
| [docs/adr/ADR-002.md](docs/adr/ADR-002.md) | Mở rộng Phase 1 cho cá nhân, hộ kinh doanh và nhóm nhỏ làm sản phẩm bằng vibe coding (`PRE_BETA` và `LIVE`). |
| [docs/adr/ADR-003.md](docs/adr/ADR-003.md) | Định vị đại chúng ngoài ngành IT, phát hành production và tinh gọn kiến trúc giao diện. |
| [docs/adr/ADR-004.md](docs/adr/ADR-004.md) | Triệt tiêu 4/4 điểm chưa khớp bằng thiết kế câu hỏi trong Lean 4 (hợp đồng v4, `L19`). |
| [docs/adr/ADR-005.md](docs/adr/ADR-005.md) | Khảo sát Focus Canvas một quyết định/màn và lớp Phiếu nhận diện thực tế. |
| [docs/ui-text.md](docs/ui-text.md) | Toàn bộ văn bản giao diện và ngân hàng câu hỏi hiện hành (sinh từ `copy.ts` + `catalog.json`). |
| [docs/legal-notes/sources-sha256.md](docs/legal-notes/sources-sha256.md) | Hồ sơ kiểm chứng URL và mã băm SHA-256 của 15 nguồn pháp lý chính thức. |
| [docs/legal-notes/data-transfer-cluster-review.md](docs/legal-notes/data-transfer-cluster-review.md) | Đối chiếu nguyên văn cụm chuyển dữ liệu và giao thoa (`XB01`, `DL06`, `DL07`, `AN03`, `DL03`, lộ trình `Z`). |
| [docs/legal-notes/v13-review-findings.md](docs/legal-notes/v13-review-findings.md) | Biên bản rà soát pháp lý bản 1.2/1.3 (`LAW02`) và 10 phiếu yêu cầu hiệu chỉnh (`CR-01`–`CR-10`). |
| [docs/ops/website-self-audit.md](docs/ops/website-self-audit.md) | Phiếu tự kiểm toán pháp lý cho chính website (`OPS01`) và cấu hình Cloudflare Workers. |
| [docs/ops/privacy-notice-draft.md](docs/ops/privacy-notice-draft.md) | Thông báo quyền riêng tư đồng bộ với trang `/privacy` cho bản phát hành `vn-2026.12.18`. |

## Đóng góp & Giấy phép

- **Tác giả:** [Mạnh Nguyễn](https://www.linkedin.com/in/manhnv/)
- **Mã nguồn:** [github.com/thecodephoria/accord](https://github.com/thecodephoria/accord)
- **Liên hệ góp ý / rà soát pháp lý:** `contact@qoreveil.com`
- **Giấy phép:** Phát hành theo [MIT License](LICENSE). Bộ phông chữ nhúng trong `web/src/assets/fonts/` giữ nguyên giấy phép riêng tại [`OFL.txt`](web/src/assets/fonts/OFL.txt).
