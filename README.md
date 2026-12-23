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
  <a href="https://tuanthuso.qoreveil.com">
    <img src="docs/assets/readme-showcase.gif" alt="Tuân thủ số — slideshow: Trang chủ, câu hỏi khảo sát và kết quả mẫu (Qoreveil × Luật Tân Sơn)" width="100%">
  </a>
</p>

- **Trang web:** [tuanthuso.qoreveil.com](https://tuanthuso.qoreveil.com)
- **Thực hiện:** [Qoreveil](https://qoreveil.com) × [Công ty TNHH Luật Tân Sơn](https://thuvienphapluat.vn/ma-so-thue/cong-ty-tnhh-luat-tan-son-mst-0109413968.html) (MST: `0109413968`)
- **Liên hệ:** `contact@qoreveil.com`

---

## Điểm nổi bật

- **100% chạy cục bộ trong trình duyệt:** không đăng nhập, không gọi API đánh giá, không lưu câu trả lời bền trên máy chủ.
- **Quy tắc kiểm chứng hình thức bằng Lean 4:** toàn bộ logic quyết định và các tính chất cấu trúc (`L1–L19`) được mô hình hóa và chứng minh trong `policy/` trước khi xuất bảng tra cho trình duyệt.
- **Bao phủ 15 nguồn pháp lý Việt Nam:** 11 nguồn cốt lõi P0 (9 nguồn tiêu chí + 2 nguồn tra cứu chế tài), 3 nguồn chuyên về AI (P1) và 1 nguồn chờ hiệu lực (`Z`, chưa bật trong bản phát hành hiện hành).
- **Hỗ trợ đa đối tượng & giai đoạn:** phân biệt rõ doanh nghiệp, hộ kinh doanh và cá nhân/nhóm nhỏ (kể cả sản phẩm làm bằng *vibe coding*) ở giai đoạn **chuẩn bị mở beta (`PRE_BETA`)** và **đã có người dùng thật (`LIVE`)**.
- **Xuất báo cáo ngay trên thiết bị:** tải báo cáo PDF A4 ("Hồ sơ tư vấn"), DOCX và Markdown kèm căn cứ pháp lý, dữ kiện quyết định và bằng chứng cần kiểm tra.
- **Trạng thái hiện tại:** gói dữ liệu và mô hình Lean 4 đã hoàn tất cả hai cấu hình `core` (`66` câu / `44` tiêu chí) và `full` (`74` câu / `49` tiêu chí) ở bản phát hành `vn-2026.12.18` (`state=approved`, `reviewed=true`, `enableZ=false`); sổ rà `data/legal-review.csv` (`118/118`) đã ký duyệt với `releaseSha256` khớp gói xuất.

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
    L["15 văn bản pháp luật\n(P0 · P1 · Z chờ hiệu lực)"]
    R["data/legal-review.csv\n118/118 mục đã ký duyệt"]
    C["data/cases.json\n120 ca chuẩn · 20 ca biên"]
  end

  subgraph LEAN["Kiểm chứng hình thức (Lean 4)"]
    P["policy/\nDecide.lean · Proofs.lean\nChứng minh L1–L19"]
    AX["check-axioms.mjs\nKhông sorry / axiom thừa"]
  end

  subgraph BUILD["Đóng gói an toàn"]
    BR["scripts/build-release.mjs\nSHA-256 · CSP · ≤ 2 MiB"]
    TAB["Bảng tra tĩnh + Manifest\n(core & full)"]
  end

  subgraph CLIENT["Trình duyệt người dùng (Zero Backend)"]
    WEB["web/ (TypeScript + Vite)\nChạy hoàn toàn cục bộ"]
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

- **Formal Policy Engine:** Lean 4 (`policy/`) → xuất bảng tra quyết định tĩnh & manifest có kiểm chứng SHA-256.
- **Frontend:** TypeScript + Vite (`web/`), không cần backend hay cơ sở dữ liệu — câu trả lời chỉ sống trong tab hiện tại.
- **Xuất báo cáo:** `pdf-lib` + `@pdf-lib/fontkit` (PDF A4 nhúng phông tiếng Việt), `docx` (Word), và Markdown thuần.
- **Kiểm thử & Đảm bảo chất lượng:** Vitest (đối xứng Lean ↔ TS, xuất tài liệu, UI unit tests), Playwright (E2E trình duyệt), Ajv (JSON Schema catalog).
- **Hạ tầng triển khai:** Cloudflare Workers (static assets) kèm header bảo mật CSP nghiêm ngặt.

### 2. Hành trình đánh giá 7 bước trong trình duyệt

```mermaid
flowchart TD
  START(["Bắt đầu lượt mới\n(Chọn 1 luồng dữ liệu)"]) --> S1["Bước 1 · Phạm vi (S01–S04)\nTư cách: Cá nhân / Hộ KD / DN\nGiai đoạn: PRE_BETA / LIVE"]
  S1 -->|"S01 = N\n(Dữ liệu giả / thử cục bộ)"| STOP(["Dừng sớm +\nHướng dẫn chuẩn bị"])
  S1 -->|"S02 = Y\n(Có sự cố / lộ dữ liệu)"| INC["Cảnh báo khẩn SC01\nƯu tiên xử lý ngay"]
  S1 -->|"Đúng phạm vi"| S2["Bước 2 · Dữ liệu số\n(D01–D06)"]
  INC --> S2
  S2 --> S3["Bước 3 · Dữ liệu cá nhân\n(P01–P14)"]
  S3 --> S4["Bước 4 · Quy mô & Chủ thể\n(E01–E07 · Miễn trừ Điều 38)"]
  S4 --> S5["Bước 5 · Cloud & AI\n(C01–C09 · A01–A14)"]
  S5 --> S6["Bước 6 · Chuyển xuyên biên giới\n(X01–X07)"]
  S6 --> S7["Bước 7 · Dịch vụ & Hệ thống\n(N01–N08 · H01–H05)"]
  S7 --> REV["Rà soát câu 'Chưa rõ' & mâu thuẫn"]
  REV --> RES(["Kết quả & Hồ sơ\n• Tối đa 3 việc ưu tiên\n• 6 trạng thái tiêu chí\n• Tải PDF / DOCX / MD"])

  style START fill:#0A58E5,stroke:#0A58E5,color:#ffffff
  style RES fill:#0F172A,stroke:#0F172A,color:#ffffff
  style INC fill:#fef2f2,stroke:#dc2626,color:#991b1b
  style STOP fill:#f1f5f9,stroke:#64748b,color:#334155
```

> Mỗi nhánh câu hỏi tự ẩn/hiện theo tư cách chủ thể (`S03`) và giai đoạn (`S04`). Khi đổi câu cha làm mất nhánh, dữ liệu nhánh cũ bị xóa ngay để tránh giữ kết quả sai.

## Cấu trúc thư mục

| Thư mục | Vai trò |
|---|---|
| `docs/` | Tài liệu sản phẩm, đặc tả kỹ thuật, kế hoạch bàn giao, ADR, ghi chú pháp lý và tự kiểm toán website. |
| `data/` | Danh mục câu hỏi/tiêu chí (`catalog.json`), cấu hình giai đoạn (`phase1.json`), hướng dẫn (`guidance.json`), 120 ca chuẩn (`cases.json`, `core-cases.json`), 20 ca biên (`boundaries.json`), sổ rà pháp lý (`legal-review.csv`) và bảng đối chiếu nội bộ (`abc-34.csv`, `abc-34.json` — không phát hành ra `dist/`). |
| `fixtures/` | Bảng tra và kê khai xem trước (`policy.preview.json`, `manifest.preview.json`), kết quả mẫu và PDF mẫu. |
| `policy/` | Mã nguồn Lean 4 (`Model.lean`, `Sources.lean`, `Law/*`, `Decide.lean`, `Profiles.lean`, `Proofs.lean`, `Export.lean`). |
| `web/` | Ứng dụng trình duyệt TypeScript + Vite (`src/`, `public/_headers`, phông tiếng Việt nhúng, bộ dựng PDF/DOCX/Markdown). |
| `scripts/` | Kiểm tra tiên đề Lean 4 (`check-axioms.mjs`) và đóng gói phát hành (`build-release.mjs` xác minh chữ ký/SHA-256/hiệu lực/CSP/`≤ 2 MiB` trước khi xuất `dist/`). |
| `qa/`, `tests/` | Kiểm tra danh mục (`qa/validate-catalog.mjs`, `qa/verify-preview.mjs`), đối xứng Lean ↔ TS, kiểm thử PDF/DOCX/Markdown và E2E Playwright. |
| `graphify-out/` | Đồ thị tri thức dự án phục vụ tra cứu kiến trúc và liên kết tài liệu. |

## Chạy cục bộ & Kiểm tra

Yêu cầu: **Node.js `>=24.22.3 <25.0.0`** (và Lean 4 / `lake` nếu biên dịch lại phần chứng minh trong `policy/`).

```sh
npm ci
npm run dev                  # chạy môi trường phát triển cục bộ
```

Kiểm tra toàn bộ trước khi phát hành:

```sh
npm run validate:scaffold
npm run validate:catalog
node qa/verify-preview.mjs
npm run typecheck
lake build
node scripts/check-axioms.mjs
npm test
npm run test:browser
npm run build -- --mode core
npm run build -- --mode full
npm run build:release -- --profile full   # chặn thoát khác 0 nếu chưa duyệt approved + đủ chữ ký
```

## Tài liệu tham khảo

| Tài liệu | Nội dung chính |
|---|---|
| [docs/PRD-Tuan-thu-so.md](docs/PRD-Tuan-thu-so.md) | Yêu cầu sản phẩm bản 1.3: hành trình 7 bước, 5 chân dung người dùng và tiêu chí nghiệm thu `FR01–FR26`. |
| [docs/SPEC-Tuan-thu-so.md](docs/SPEC-Tuan-thu-so.md) | Đặc tả kỹ thuật bản 1.4 (hợp đồng v4): 74/66 câu, 49/44 tiêu chí, 47 điều kiện, Lean 4 (`L1–L19`), 120 ca chuẩn và `QA01–QA35`. |
| [docs/HANDOFF-Tuan-thu-so.md](docs/HANDOFF-Tuan-thu-so.md) | Kế hoạch bàn giao triển khai theo từng Wave (`Wave 0` → `Wave 5`). |
| [docs/adr/ADR-001.md](docs/adr/ADR-001.md) | Quyết định chốt 15 nguồn pháp lý (`D, H, Q, P, G, M, N, K, R, V, W, A, I, J, Z`), kiến trúc tĩnh + Lean 4. |
| [docs/adr/ADR-002.md](docs/adr/ADR-002.md) | Mở rộng Phase 1 cho cá nhân, hộ kinh doanh và nhóm nhỏ làm sản phẩm bằng vibe coding (`PRE_BETA` và `LIVE`). |
| [docs/legal-notes/sources-sha256.md](docs/legal-notes/sources-sha256.md) | Hồ sơ kiểm chứng URL và mã băm SHA-256 của 15 nguồn pháp lý chính thức. |
| [docs/legal-notes/data-transfer-cluster-review.md](docs/legal-notes/data-transfer-cluster-review.md) | Đối chiếu nguyên văn cụm chuyển dữ liệu và giao thoa (`XB01`, `DL06`, `DL07`, `AN03`, `DL03`, lộ trình `Z`). |
| [docs/legal-notes/v13-review-findings.md](docs/legal-notes/v13-review-findings.md) | Biên bản rà soát pháp lý bản 1.2/1.3 (`LAW02`) và 10 phiếu yêu cầu hiệu chỉnh (`CR-01`–`CR-10`). |
| [docs/ops/website-self-audit.md](docs/ops/website-self-audit.md) | Phiếu tự kiểm toán pháp lý cho chính website (`OPS01`) và cấu hình Cloudflare Workers. |
| [docs/ops/privacy-notice-draft.md](docs/ops/privacy-notice-draft.md) | Dự thảo thông báo quyền riêng tư cho bản thử nội bộ và hạ tầng tĩnh dự kiến. |

## Đóng góp & Giấy phép

- **Tác giả:** [Mạnh Nguyễn](https://www.linkedin.com/in/manhnv/)
- **Mã nguồn:** [github.com/thecodephoria/accord](https://github.com/thecodephoria/accord)
- **Liên hệ góp ý / rà soát pháp lý:** `contact@qoreveil.com`
- **Giấy phép:** Phát hành theo [MIT License](LICENSE). Bộ phông chữ nhúng trong `web/src/assets/fonts/` giữ nguyên giấy phép riêng tại [`OFL.txt`](web/src/assets/fonts/OFL.txt).
