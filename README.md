# Tự đánh giá tuân thủ số (`tuanthuso`)

Công cụ web tĩnh tiếng Việt giúp doanh nghiệp công nghệ, hộ kinh doanh, cá nhân và nhóm nhỏ làm sản phẩm số tại Việt Nam tự đối chiếu nghĩa vụ về dữ liệu số, dữ liệu cá nhân, an ninh mạng và AI (Phase 1, `schemaVersion=4`).

- **Xử lý cục bộ trong trình duyệt:** không đăng nhập, không gọi API đánh giá, không lưu đáp án bền, xuất báo cáo PDF trực tiếp trên thiết bị.
- **Kiểm chứng bằng Lean 4:** quy tắc quyết định và các tính chất cấu trúc (`L1–L19`) được mô hình hóa và chứng minh trong `policy/` trước khi xuất bảng tra cho trình duyệt.
- **Trạng thái hiện tại:** Gói dữ liệu và mô hình Lean 4 đã hoàn tất cả hai cấu hình `core` và `full`, chuyển sang bản phát hành chính thức `vn-2026.12.18` (`state=approved`, `reviewed=true`, `enableZ=false`); sổ rà `data/legal-review.csv` (`118/118`) đã ký duyệt với `releaseSha256` khớp gói xuất và cấu hình đầu mối công khai `contact@qoreveil.com`.

## Cấu trúc thư mục

| Thư mục | Vai trò |
|---|---|
| `docs/` | Tài liệu đặc tả sản phẩm, đặc tả kỹ thuật, kế hoạch bàn giao, ADR, ghi chú pháp lý và tự kiểm toán website. |
| `data/` | Danh mục câu hỏi/tiêu chí (`catalog.json`), cấu hình giai đoạn (`phase1.json`), hướng dẫn (`guidance.json`), 120 ca chuẩn (`cases.json`, `core-cases.json`), 20 ca biên (`boundaries.json`), sổ rà pháp lý (`legal-review.csv`) và bảng đối chiếu nội bộ (`abc-34.csv`, `abc-34.json` — không phát hành ra `dist/`). |
| `fixtures/` | Bảng tra và kê khai xem trước (`policy.preview.json`, `manifest.preview.json`), kết quả mẫu (`report.T01.json`, `report.T101.json`) và PDF mẫu (`Bao-cao-mau.pdf`, `Bao-cao-mau-T101.pdf`). |
| `policy/` | Mã nguồn Lean 4 (`Model.lean`, `Sources.lean`, `Law/*`, `Decide.lean`, `Profiles.lean`, `Proofs.lean`, `Export.lean`). |
| `web/` | Ứng dụng trình duyệt TypeScript + Vite (`src/`, `public/_headers`, phông tiếng Việt nhúng; PDF A4 "Hồ sơ tư vấn", DOCX và Markdown dựng cục bộ trong `web/src/{pdf,docx,markdown}.ts`; hỗ trợ `--mode core`, `--mode full` và bản xem trước `fixtures`). |
| `scripts/` | Kiểm tra tiên đề Lean 4 (`check-axioms.mjs`) và đóng gói phát hành sản xuất (`build-release.mjs` xác minh chữ ký/SHA-256/hiệu lực/CSP/`≤ 2 MiB` trước khi xuất `dist/`). |
| `qa/`, `tests/` | Kiểm tra danh mục/mẫu (`qa/validate-catalog.mjs`, `qa/verify-preview.mjs`), đối xứng Lean ↔ TS (`tests/parity.test.ts`, `tests/full-regression.test.ts`), xuất PDF/DOCX/Markdown (`tests/pdf.test.ts`, `tests/docx.test.ts`, `tests/markdown.test.ts`), E2E Playwright (`tests/browser-p0.spec.ts`) và kiểm thử đơn vị UI (`web/src/ui/*.test.ts`). |
| `graphify-out/` | Đồ thị tri thức dự án phục vụ tra cứu nhanh kiến trúc và liên kết tài liệu. |

## Danh mục tài liệu

| Tài liệu | Nội dung chính |
|---|---|
| [docs/PRD-Tuan-thu-so.md](docs/PRD-Tuan-thu-so.md) | Yêu cầu sản phẩm bản 1.3: hành trình 7 bước, 5 chân dung người dùng, tiêu chí nghiệm thu `FR01–FR26` và điều kiện mở công khai. |
| [docs/SPEC-Tuan-thu-so.md](docs/SPEC-Tuan-thu-so.md) | Đặc tả kỹ thuật bản 1.4 (hợp đồng v4): 74/66 câu, 49/44 tiêu chí, 47 điều kiện, phòng ngừa cấu trúc `skipWhen`/`disallowWhen` thay cho 4 chặn hậu kiểm `V1–V4`, Lean 4 (`L1–L19`), 120 ca chuẩn, `QA01–QA35` và Phụ lục A–F. |
| [docs/HANDOFF-Tuan-thu-so.md](docs/HANDOFF-Tuan-thu-so.md) | Kế hoạch bàn giao triển khai theo từng Wave (`Wave 0` → `Wave 5`), ranh giới tệp song song và tiến độ các task. |
| [docs/adr/ADR-001.md](docs/adr/ADR-001.md) | Quyết định chốt 15 nguồn pháp lý (`D, H, Q, P, G, M, N, K, R, V, W, A, I, J, Z`), kiến trúc tĩnh + Lean 4 và lộ trình 2 giai đoạn. |
| [docs/adr/ADR-002.md](docs/adr/ADR-002.md) | Mở rộng Phase 1 bản 1.3 cho cá nhân, hộ kinh doanh và nhóm nhỏ làm sản phẩm bằng vibe coding (`PRE_BETA` và `LIVE`). |
| [docs/legal-notes/sources-sha256.md](docs/legal-notes/sources-sha256.md) | Hồ sơ kiểm chứng URL và mã băm SHA-256 của 15 nguồn pháp lý chính thức cùng 6 liên kết tra cứu bổ sung. |
| [docs/legal-notes/data-transfer-cluster-review.md](docs/legal-notes/data-transfer-cluster-review.md) | Đối chiếu nguyên văn cụm chuyển dữ liệu và giao thoa (`XB01`, `DL06`, `DL07`, `AN03`, `DL03`, lộ trình `Z`). |
| [docs/legal-notes/v13-review-findings.md](docs/legal-notes/v13-review-findings.md) | Biên bản rà soát pháp lý bản 1.2/1.3 (`LAW02`) và 10 phiếu yêu cầu hiệu chỉnh (`CR-01`–`CR-10`). |
| [docs/ops/website-self-audit.md](docs/ops/website-self-audit.md) | Phiếu tự kiểm toán pháp lý cho chính website (`OPS01`) và đối chiếu cấu hình Cloudflare Pages. |
| [docs/ops/privacy-notice-draft.md](docs/ops/privacy-notice-draft.md) | Dự thảo thông báo quyền riêng tư cho bản thử nội bộ và hạ tầng tĩnh dự kiến. |

## Kiểm tra nhanh

```sh
npm ci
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
