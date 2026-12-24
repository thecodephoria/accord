# HANDOFF · Kế hoạch bàn giao triển khai Tự đánh giá tuân thủ số (Phiên bản 1.3)

**Ngày lập:** 14/12/2026 · **Cập nhật đồng bộ cuối:** 24/12/2026 · **Gói hiện hành:** `vn-2026.12.18` (`schemaVersion=4`, `manifestVersion=4`, `guidance` v2, `state=approved`, `reviewed=true`, hiệu lực `2026-12-18` → trước `2027-07-01`, `enableZ=false`)

> **Trạng thái cuối (đồng bộ 24/12/2026):** Toàn bộ 17 task của kế hoạch bàn giao, gồm cả `LAW03`/`M6`, đã hoàn tất và phát hành công khai tại [tuanthuso.qoreveil.com](https://tuanthuso.qoreveil.com). Sổ rà `data/legal-review.csv` đạt `118/118` `approved` (người duyệt `Công ty TNHH Luật Tân Sơn`, ngày `2026-12-16`, `releaseSha256` khớp gói xuất), mô hình Lean 4 có 145 định lý công khai `L1–L19` (0 `sorry`/tiên đề tự thêm), và lớp giao diện/phiên hiện hành theo [ADR-003](adr/ADR-003.md), [ADR-004](adr/ADR-004.md), [ADR-005](adr/ADR-005.md) (Focus Canvas, 4 Phiếu nhận diện thực tế, dashboard kết quả, xuất PDF A4/DOCX/Markdown, `sessionStorage` theo tab `tuanthuso.session.v1`). Các chi tiết gói `vn-2026.12.14-draft.4` (`schemaVersion=3`), “5 trang”, “RAM-only”, “Cloudflare Pages”, `V1–V4`/`CONFLICT` và trạng thái `pending` trong các thẻ task bên dưới là bản ghi lịch sử tại thời điểm lập task; trạng thái hiện hành theo [SPEC 1.4](SPEC-Tuan-thu-so.md) và [README](../README.md).

**Đồng bộ với:** [ADR-001](adr/ADR-001.md) · [ADR-002](adr/ADR-002.md) · [ADR-003](adr/ADR-003.md) · [ADR-004](adr/ADR-004.md) · [ADR-005](adr/ADR-005.md) · [PRD 1.3](PRD-Tuan-thu-so.md) · [SPEC 1.4](SPEC-Tuan-thu-so.md)  
**Gói mục tiêu ban đầu (lịch sử):** `vn-2026.12.14-draft.4` (`schemaVersion=3`, `manifestVersion=3`, `guidance` v2)

> Tài liệu này dùng để bàn giao trực tiếp cho từng kỹ sư, chuyên gia pháp lý, QA hoặc các AI coding agent chạy trên các nhánh/worktree độc lập. Mỗi task có ranh giới sở hữu tệp riêng để chạy song song không xung đột khi gộp mã, kèm điều kiện nghiệm thu đóng và brief giao việc có thể sao chép ngay. Đọc kèm trạng thái cuối ở trên khi đối chiếu các thẻ task lịch sử.

---

## 1. Hiện trạng kho tại điểm bàn giao

### Đã hoàn thành trong kho (`1266e14`)

| Tệp hiện có | Trạng thái | Vai trò đối với đội nhận bàn giao |
|---|---|---|
| [docs/adr/ADR-001.md](adr/ADR-001.md) | Đã chốt | Khóa danh mục 15 nguồn pháp lý (`D, H, Q, P, G, M, N, K, R, V, W, A, I, J, Z`), kiến trúc trình duyệt tĩnh + Lean 4 và lộ trình 2 giai đoạn. |
| [docs/adr/ADR-002.md](adr/ADR-002.md) | Đã chốt | Mở rộng Phase 1 sang cá nhân, hộ kinh doanh và nhóm nhỏ làm sản phẩm bằng vibe coding (ưu tiên `PRE_BETA` và `LIVE`), bảo toàn tương thích ngược doanh nghiệp (`L16`). |
| [docs/PRD-Tuan-thu-so.md](PRD-Tuan-thu-so.md) | Bản 1.3 (đã phát hành `vn-2026.12.18`) | Đặc tả hành trình 7 bước, 5 chân dung người dùng, ca nghiệm thu `T01` và `T101–T104`, tiêu chí `FR01–FR26`, điều kiện mở công khai (thử nghiệm 15 người). |
| [docs/SPEC-Tuan-thu-so.md](SPEC-Tuan-thu-so.md) | Bản 1.4 (hợp đồng v4, đã phát hành) | Hợp đồng kỹ thuật đầy đủ: 74 câu (`full`) / 66 câu (`core`), 47 điều kiện dùng lại, 49 tiêu chí (`full`) / 44 tiêu chí (`core`), 13 biến thể, 8 gợi ý vận hành, 19 nhóm định lý Lean 4 (`L1–L19`, 145 định lý công khai), 120 ca chuẩn (`T01–T120`), 20 ca biên (`B01–B20`), `QA01–QA35`. `V1–V4`/`CONFLICT` đã bị triệt tiêu cấu trúc bằng `skipWhen`/`disallowWhen` + `L19`. |
| [data/abc-34.csv](../data/abc-34.csv) | Đã đối chiếu | 34 mục bảng kiểm đào tạo đối chiếu với Phụ lục F của SPEC (không phát hành vào ứng dụng web, không tính vào nguồn luật). |
| [fixtures/Bao-cao-mau.pdf](../fixtures/Bao-cao-mau.pdf) | Đã cập nhật | Gồm `T01` và [T101 trước beta](../fixtures/Bao-cao-mau-T101.pdf); ứng dụng hiện hành còn xuất PDF A4, DOCX, Markdown và mẫu `T103` cho hộ kinh doanh. |
| `graphify-out/` | Đồng bộ sau Wave 5 (`QA02`) | Đồ thị tri thức ngữ nghĩa phục vụ tra cứu nhanh kiến trúc, quy tắc, tài liệu và phụ thuộc giữa các mô-đun (`graphify update .`). |

### Hiện trạng trên `main` sau khi gộp Wave 3.5 & Wave 4 (`af466ea`)

- **Đã tích hợp trên `main`:**
  - `DEV01` (gộp tại `95fb20c`): khung toolchain & schema v3, `data/decision-81.json`, `data/abc-34.json`, `qa/validate-catalog.mjs`.
  - `LAW02` (gộp tại `d58e991`): biên bản `docs/legal-notes/v13-review-findings.md` và khung sổ rà 118 dòng.
  - `LAW01` (`0532752`): `docs/legal-notes/sources-sha256.md`, `docs/legal-notes/data-transfer-cluster-review.md`, cập nhật `data/legal-review.csv` (118 dòng, đóng 9/9 `pending_law01`, giữ `approvalStatus=pending` chờ Luật sư duyệt ở `LAW03`).
  - `DATA01` (`f6ce555`, `M1` draft): `data/{catalog,phase1,guidance,cases,core-cases,boundaries}.json`, `fixtures/{policy.preview,manifest.preview,report.T01,report.T101}.json`, `qa/verify-preview.mjs` (`validate:catalog`, `validate:scaffold`, `typecheck`, `verify-preview`, `--random` 10.000 lượt đều xanh).
  - `DEV02` (`584bcb8`): lõi mô hình Lean 4, chứng minh và các lệnh xuất bảng, chạy ca kiểm thử.
  - `WEB01` (`9bd5fbe`, gộp tại `d9fd7fc`): bộ đánh giá TypeScript, khảo sát 7 bước và báo cáo nội bộ dùng gói mẫu v3.
  - `WEB03` (`e094c28`, gộp tại `dbbd12b`) gồm [trình xuất PDF cục bộ](../web/src/pdf.ts), phông tiếng Việt nhúng, [CSS in dự phòng](../web/src/styles/print.css) và [kiểm thử PDF](../tests/pdf.test.ts).
  - `OPS01` (`f12b40f`, gộp tại `dbbd12b`) gồm phiếu tự kiểm toán, dự thảo thông báo riêng tư và cấu hình HTTP cho Cloudflare Workers. Chưa triển khai hoặc bật thống kê.
  - **Wave 3 (`e09c41e`, gộp tại `bf58017`)** hoàn tất `DEV03` (`M2` gói `build/core/*`) và `WEB02` (`M3–M4`).
  - **Wave 3.5 (`WEB04` · `WEB05` · `WEB06`, chốt tại `67c7621`, gộp `main` tại `af466ea`)**: hoàn thiện giao diện sáng sủa + thanh định vị bước khảo sát + tiến độ `Câu k/N`, lớp từ khóa/thuật ngữ (`web/src/ui/glossary.ts`), trang Kết quả 4 tầng mặc định thu gọn (`web/src/ui/results.ts`), bộ 5 trang thông tin toàn màn hình (`web/src/ui/about-contact.ts`, `web/src/ui/pages/{scope,privacy,transparency}.ts`), trình soạn `mailto:` an toàn (`web/src/ui/contact-config.ts`, đã cập nhật email công khai `contact@qoreveil.com`), thẻ xem trước & xuất PDF (`web/src/ui/export.ts`), bố cục PDF A4 mới (`web/src/pdf.ts`, `web/src/styles/print.css`) và sinh lại 2 mẫu PDF v1.3. Đồng thời bổ sung `DESIGN.md`, `PRODUCT.md` và `README.md`.
  - **Wave 4 (`DEV04` `1da7dd1` & `QA01a` `da277b1`/`b5a1ef6`/`4239ead`, gộp `main` tại `af466ea`)**: hoàn tất nhánh P1 AI (`policy/Law/AI.lean`), cấu hình `full` (14 nguồn, 74 câu, 49 tiêu chí), bộ định lý `L1–L18` gồm định lý chiếu `L8` và cổng `Z` (`policy/Proofs.lean`), kiểm chứng 140 định lý sạch tiên đề (`scripts/check-axioms.mjs`), đối xứng 3 chiều 120 ca `core` + 10.000 lượt ngẫu nhiên (`tests/parity.test.ts`), và 14 kịch bản Playwright E2E trên bản dựng tĩnh (`tests/browser-p0.spec.ts`).
  - **Bổ sung sau `af466ea` (`ea5e56a`, `de9f2ac`)**: tái thiết kế mẫu PDF A4 theo phong cách lưới Thụy Sĩ & bổ sung xuất báo cáo Markdown (`web/src/{report-doc,markdown,pdf}.ts`, `fixtures/Bao-cao-mau*.pdf`, `tests/pdf.test.ts` lên 10 bài), cập nhật `data/legal-review.csv` (`118/118` `approved`, `reviewedDate=2026-12-15`, chờ `reviewer` & `releaseSha256`) và đặt email công khai `contact@qoreveil.com` (`web/src/ui/contact-config.ts`).
  - **Wave 5 · `QA02`**: bổ sung đường dựng `--mode full` + `TUANTHUSO_BUNDLE_DIR` trong `vite.config.ts`, thống nhất `manifest` dùng chung từ `web/src/gate.ts` sang `web/src/ui/app.ts` & sửa điều kiện `draft`/`approved`, cập nhật trang `web/src/ui/pages/transparency.ts`, viết `scripts/build-release.mjs` (`build:release`) và hoàn tất `tests/full-regression.test.ts` (11/11 test: parity `core`↔`full` + `QA18`/`L8` + `QA13` 10.012 lượt `full`, E2E + ngoại tuyến `core`/`full`, SLA, ma trận trình duyệt Chromium/Chrome/Edge, cổng `build:release`).
- **Trạng thái cuối sau `QA02`:** `LAW03` đã hoàn tất: `data/legal-review.csv` đạt `118/118` `approved` với `reviewer` là Công ty TNHH Luật Tân Sơn, `reviewedDate=2026-12-16` và `releaseSha256` khớp gói xuất; gói `vn-2026.12.18` đã chuyển `state="approved"`, `reviewed=true`, `enableZ=false`. Tiếp theo là các đợt cập nhật theo mốc luật (`01/03/2027`, `01/07/2027` với nguồn `Z`) và đồng bộ lại theo [ADR-003](adr/ADR-003.md)–[ADR-005](adr/ADR-005.md), [SPEC 1.4](SPEC-Tuan-thu-so.md), [README](../README.md). Xem [biên bản Wave 3.5 & Wave 4](#wave4-checks) và [biên bản Wave 5 (`QA02`)](#wave5-qa02-checks).

### Trạng thái triển khai 17 Task (Cập nhật 24/12/2026 — trạng thái cuối; chi tiết ngày tháng trong từng dòng là bản ghi lịch sử)

| Task | Wave | Nhánh / Hiện trạng | Trạng thái | Ghi chú kiểm chứng & cổng chuyển tiếp |
|---|---:|---|---|---|
| **`DEV01`** | W0 | Đã gộp `main` (`95fb20c`) | **Hoàn thành** | Đạt DoD: `npm ci`, `typecheck`, `validate:scaffold` (81 hàng, `abc-34`, 14 kiểm tra `QA06`), `lake build` đều xanh. |
| **`LAW01`** | W0 | Đã commit `main` (`0532752`) | **Hoàn thành (đã duyệt ở `LAW03`)** | Đạt DoD: kiểm chứng HTTP 200 cho 15/15 nguồn Phụ lục A + 6 đường dẫn bổ sung, khóa SHA-256 14/14 PDF gốc + ảnh chụp HTML `Z` tại `docs/legal-notes/sources-sha256.md`; biên bản giao thoa cụm `XB01, DL06, DL07, AN03` (+ `DL03`, `Z`) tại `docs/legal-notes/data-transfer-cluster-review.md` (`LAW01-F01`–`F03`); cập nhật 19 dòng `LAW01` và đóng 9/9 `pending_law01` trong `data/legal-review.csv` (`80` `verified_pass`, `16` `pass_with_note`, `21` `change_requested`, `0` `pending_law01`, `1` `pending_z_text`; `118/118` giữ `approvalStatus=pending`). |
| **`LAW02`** | W1–2 | Đã gộp `main` (`d58e991`) | **Hoàn thành (đã duyệt ở `LAW03`)** | Đã rà 14 văn bản gốc và lập 10 phiếu `CR-01`–`CR-10` trong `docs/legal-notes/v13-review-findings.md` (đồng bộ 118 dòng `data/legal-review.csv` cùng `LAW01`). Cần Luật sư / Chủ sản phẩm chốt `CR-01`–`CR-10` và ghi nhận `LAW01-F01`–`F03` trước phát hành `M6` (`LAW03`). |
| **`DATA01`** | W1 | Đã commit `main` (`f6ce555`) | **Hoàn thành (`M1`; nâng lên v4/approved tại `vn-2026.12.18`)** | Đạt DoD: đủ 11 tệp đúng phạm vi (`catalog`: 15 nguồn, 45 điều kiện, 74 câu, 4 mâu thuẫn, 49 tiêu chí; `guidance` v2: 4 flows, 13 biến thể, 2 dossiers, 8 tips; 120 ca `full` + `core`: 113 `REPORT` / 5 `CONFLICT` / 1 `OUT` / 1 `UNSURE`; 20 ca biên `B01–B20`; `T01`/`T101`/`T102`/`T108` khớp đặc tả). `npm run validate:catalog`, `npm run validate:scaffold`, `npm run typecheck`, `node qa/verify-preview.mjs` và `--random` (10.000 lượt, seed `14122026`, `49/49` luật) đều thoát `0`. Giữ `state="draft"`, `reviewed=false`; `CR-02` (`Mẫu số 01b`) và ghi chú 24h/6h ở `AN05` đã đưa vào dữ liệu, còn `CR-01`/`CR-03`/`CR-04`/`LAW01-F01`–`F03` chờ chốt trước `M5`. |
| **`DEV02`** | W2 | Đã gộp `main` (`584bcb8`) | **Hoàn thành** | Lõi Lean 4, chứng minh `L1–L5` và các lệnh xuất bảng, chạy ca kiểm thử đã tích hợp trong kho. |
| **`WEB01`** | W2 | Đã gộp `main` (`d9fd7fc`) | **Hoàn thành** | Đạt 120 ca `full`, 120 ca `core`, 20 ca `B01–B20` và 81 hàng quyết định. Báo cáo `T01` và `T101` khớp toàn bộ. Các luồng trình duyệt bắt buộc và `QA03` đã đạt. |
| **`WEB03`** | W2 | Đã gộp `main` (`dbbd12b`) | **Hoàn thành mô-đun** | Đã kiểm tra PDF, phông và CSS in trên bản thử. Đã ghép nút tải, quản lý URL và xuất mẫu ở `WEB02`. |
| **`OPS01`** | W3 | Đã gộp `main` (`dbbd12b`) | **Hoàn thành phạm vi nội bộ (Cloudflare Workers)** | [Phiếu kiểm kê](ops/website-self-audit.md), [thông báo](ops/privacy-notice-draft.md) và [header](../web/public/_headers). Chờ xác nhận domain, log và đầu mối trên Cloudflare Workers trước phát hành. |
| **`WEB02`** | W3 | Đã gộp `main` (`bf58017`) | **Hoàn thành nội bộ (`M3`–`M4`)** | Đã ghép guidance v2, xuất và in PDF, hủy phiên, kiểm tra bàn phím và màn hình hẹp. Đã xuất hai mẫu 1.3; xác minh lại `typecheck` & 273/273 Vitest xanh trên `main`. |
| **`DEV03`** | W3 | Đã gộp `main` (`bf58017`) | **Hoàn thành (`M2`)** | Lean xuất 66 câu, 4 mâu thuẫn, 44 tiêu chí, 11 nguồn và 5 ánh xạ (`build/core/*`). Đạt 120 ca `core` và kiểm tra 54 định lý sạch tiên đề. |
| **`WEB04`** | W3.5 | Đã gộp `main` (`af466ea`) | **Hoàn thành** | Giao diện bảng liên tục + thanh định vị, tiến độ `Câu k/N` & cuộn báo lỗi, từ khóa/thuật ngữ (`glossary.ts`, 0 `innerHTML`), trang Kết quả 4 tầng + `printAll()`, `prefers-reduced-motion`. Xanh `typecheck`, `web04.test.ts` (8/8) và Playwright (Tests 10, 11, 13, 14). |
| **`WEB05`** | W3.5 | Đã gộp `main` (`af466ea`) | **Hoàn thành (đã cập nhật email công khai)** | Đủ 5 trang toàn màn hình giữ 1 URL cố định + RAM khảo sát: `pages/{scope,privacy,transparency}.ts` + `about-contact.ts` + `contact-config.ts` (`email: 'contact@qoreveil.com'`, `isPlaceholder: false`, trình soạn `mailto:` không dùng `<form>`). Xanh 18/18 Vitest + Playwright Test 12. |
| **`WEB06`** | W3.5 | Đã gộp `main` (`af466ea`) | **Hoàn thành** | Nâng cấp thẻ Xuất PDF (`export.ts`), thiết kế lại PDF A4 (`pdf.ts`, `print.css`) và sinh lại `Bao-cao-mau.pdf` + `Bao-cao-mau-T101.pdf` v1.3. Xanh `tests/pdf.test.ts` (9/9, T34 ~467 ms < 4 s) và Playwright Test 14. |
| **`DEV04`** | W4 | Đã gộp `main` (`af466ea`) | **Hoàn thành (`M5` model & proofs)** | Đủ nhánh AI P1 (`Law/AI.lean`), cấu hình `full` (74 câu, 49 tiêu chí, 14 nguồn), trọn bộ `L1–L18` gồm `L8` & khóa `Z`. `lake build` sạch (28 jobs), 140 định lý sạch tiên đề, `evalCases --profile full` khớp 120/120 ca; giữ `state=draft`, `enableZ=false`. |
| **`QA01a`** | W4 | Đã gộp `main` (`af466ea`) | **Hoàn thành** | `check-axioms.mjs` (140 định lý), `tests/parity.test.ts` (81 hàng, 120 ca `core`, 10.000 lượt ngẫu nhiên + 10 ca cắt nhánh, `QA20`) và `tests/browser-p0.spec.ts` (14/14 Playwright E2E trên `dist/` `--mode core`, gói nén ~688,1 KiB ≤ 2 MiB) đều xanh. |
| **`QA02`** | W5 | Đã triển khai trên nhánh `QA02` | **Hoàn thành** | Đủ `--mode full` (`vite.config.ts`), sửa nạp `manifest` dùng chung từ `gate.ts`, `scripts/build-release.mjs` (chặn `draft`/tamper/thiếu chữ ký) và `tests/full-regression.test.ts` (11/11 test đạt: 81 hàng, 120 ca `full` + `QA18`/`L8`, `QA13` 10.012 lượt `full`, E2E + ngoại tuyến, SLA 10 Mbps/p95/PDF, Chromium/Chrome/Edge; Firefox/WebKit và thiết bị di động thật giữ làm ngoại lệ ngoài máy thử cục bộ). |
| **`LAW03`** | W5 | Hoàn tất — phát hành `vn-2026.12.18` | **Hoàn thành** | `118/118` dòng `approved` (`reviewer="Công ty TNHH Luật Tân Sơn"`, `reviewedDate=2026-12-16`, `releaseSha256` khớp `manifest.policySha256`), `state=approved`, `reviewed=true`, `enableZ=false`; email công khai `contact@qoreveil.com`; hạ tầng tĩnh Cloudflare Workers kèm CSP nghiêm ngặt. |

### 10 bất biến bắt buộc cho mọi thành viên / Agent nhận task

1. **Một nguồn sự thật cho logic:** Sau bước khởi tạo từ `data/catalog.json`, mọi quy tắc pháp lý định nghĩa duy nhất trong Lean 4 (`policy/`). Tuyệt đối không viết lại điều kiện luật bằng `if/else` theo mã tiêu chí hay tên nhà cung cấp trong TypeScript (`web/src/lookup.ts`).
2. **Ngôn ngữ biểu thức đóng (6 dạng):** Chỉ dùng `true/false`, `in`, `ref`, `not`, `all`, `any` trên logic 3 giá trị Kleene (`F=0, T=1, U=2`) và bảng quyết định 81 hàng (`27*scope + 9*exempt + 3*review + check`). Không `eval`, không biểu thức tự do.
3. **Thứ tự mảng là thứ tự phụ thuộc (DAG tiến):** Câu hỏi hiển thị đúng theo thứ tự mảng trong `data/catalog.json`, không sắp xếp lại theo chữ cái/số ID (`A13–A14` nằm trước `A05–A12`; `AI08` nằm ngay sau `AI02` để giữ nhánh `core`).
4. **Cắt sạch dữ liệu nhánh ẩn:** Khi `S01 ≠ Y` hoặc khi sửa câu cha (kể cả `S03`, `S04`) làm `when` của câu con không còn là `T`, phải xóa ngay đáp án câu con khỏi trạng thái phiên và hủy báo cáo/Blob PDF cũ.
5. **Tương thích ngược doanh nghiệp (`L16`):** Với mọi đầu vào hợp lệ có `S03=ORG` và `S04=LIVE`, kết quả 48 tiêu chí bản 1.2 (43 ở `core`), `firstThree` và `sanctionRefs` phải giữ nguyên 100%, đồng thời `AN07=NA`.
6. **Ranh giới chủ thể (`L17`):** `S03=INDIV` luôn cho `relief=F`, `employeeOnly=F`, chuyển `HS02` (khi `controller`) và `HS04` (khi `personal`) sang `REVIEW`. `S03=HOUSEHOLD` hưởng `relief` khi và chỉ khi `¬excluded`, nhưng **không bao giờ** miễn `XB01`. Với `S03 ∈ {HOUSEHOLD, INDIV}`, `AN01–AN06=NA`, `HT01–HT02=NA`, `N01=Y → AN07=REVIEW`, `H01=Y → HT03=REVIEW`.
7. **Ranh giới sắp mở beta (`L18` và `L9`)** · Khi `S04=PRE_BETA` hoặc `S04=U`, đặt `sanctionRefs=[]`, ẩn `A13–A14` và `N08`, giữ các `GAP` cần xử lý trước ra mắt. Với `AI08` khi `personalAI=T` và `AN05` khi `S03=ORG, N01=Y, N07=Y`, trả `REVIEW` ở `PRE_BETA` và `UNKNOWN` với câu gốc `S04` ở `U` theo SPEC §4 và `T116`.
8. **Tách trình bày khỏi suy luận (`L15`):** `flowKind`, 13 `variants` và 8 `operationalTips` (gồm 4 mục `TIP_VC_*`) trong `data/guidance.json` không được làm thay đổi bất kỳ trạng thái, số đếm, thứ tự ưu tiên hay liên kết chế tài nào.
9. **100% cục bộ trên trình duyệt:** Không gọi mạng sau khi tải trang (`connect-src 'none'`), không dùng cookie, `localStorage`, `IndexedDB`, service worker; không ghi đáp án vào URL query/hash/history; không `innerHTML`; giữ nguyên `form-action 'none'`. Chỉ cho phép đúng một khóa `sessionStorage` theo tab có phiên bản (`tuanthuso.session.v1`, bọc `try/catch`, fallback RAM-only, tối đa 480 phút, không lưu báo cáo mẫu `T103`/`T101`/`T01`, không bật `beforeunload`). Không nhận văn bản tự do trong luồng khảo sát (ô mô tả ngắn tùy chọn trên trang Liên hệ chỉ dựng liên kết `mailto:` cục bộ trong RAM với `autocomplete="off"`, xóa sạch khi `pagehide` và cảnh báo không dán dữ liệu nhạy cảm).
10. **Không sửa ca chuẩn để ép test xanh:** Mọi sai khác giữa tài liệu, Lean 4, bảng JSON và TypeScript phải dừng CI và xử lý bằng thay đổi có duyệt, không tự ghi đè `expected` của `T01–T120`.

---

## 2. Thứ tự thực hiện tổng thể (7 chặng: Wave 0–3 → Wave 3.5 → Wave 4–5 & Sơ đồ DAG)

Toàn bộ lộ trình từ kho trống đến mốc phát hành `M6` gồm **17 task** chia vào **7 chặng (`Wave 0` → `Wave 3` → `Wave 3.5` → `Wave 4` → `Wave 5`)**. Các task nằm trong cùng một Wave có thể giao cho nhiều người hoặc nhiều AI agent chạy **song song hoàn toàn**; riêng **Wave 3.5 (Polish UI)** chạy độc lập trong `web/` nên có thể triển khai **song song ngay với `DEV04`** (Wave 4 nhánh `policy/`).

```mermaid
flowchart TD
    subgraph W0["Wave 0 · Khởi động ngay (Song song)"]
        DEV01["DEV01 · Khung kho, Toolchain & Schema v3"]
        LAW01["LAW01 · Sổ rà nguồn 118 dòng & Cụm chuyển dữ liệu"]
    end

    subgraph W1["Wave 1 · Chốt mốc M1 & Rà nhánh 1.3 (Song song)"]
        DATA01["DATA01 · Gói dữ liệu v3, 120 ca, Fixtures & verify-preview (M1)"]
        LAW02["LAW02 · Rà pháp lý nhánh 1.2 & Vibe coding 1.3"]
    end

    subgraph W2["Wave 2 · Dựng lõi 3 mũi độc lập (Song song)"]
        DEV02["DEV02 · Lõi Lean 4, Trình xuất bảng & L1-L5"]
        WEB01["WEB01 · Engine Web (gate/lookup/session/report) & UI"]
        WEB03["WEB03 · Xuất PDF cục bộ (pdf-lib) & CSS in"]
    end

    subgraph W3["Wave 3 · Hoàn tất P0 core - M2/M3/M4 (Đã gộp main)"]
        DEV03["DEV03 · Đủ 44 quy tắc P0 Lean 4 & L1-L7, L9-L18 (M2)"]
        WEB02["WEB02 · Guidance v2, 13 biến thể, WCAG/CSP & Mẫu PDF (M3-M4)"]
        OPS01["OPS01 · Tự kiểm toán pháp lý chính website & Headers"]
    end

    subgraph W35["Wave 3.5 · Polish UI, Minh bạch & PDF (Đã gộp main)"]
        WEB04["WEB04 · UI/Motion, Tiến độ Câu k/N, Từ khóa/Thuật ngữ & Trang Kết quả"]
        WEB05["WEB05 · 5 Trang Thông tin, Giới thiệu Lean 4, Minh bạch & Liên hệ"]
        WEB06["WEB06 · Trang Xuất PDF, Bố cục PDF A4 & 2 Mẫu PDF v1.3"]
    end

    subgraph W4["Wave 4 · Kiểm chứng P0 & Mở rộng P1 full (Đã gộp main)"]
        QA01a["QA01a · Parity Lean-TS 10k lượt & Browser E2E P0"]
        DEV04["DEV04 · Nhánh P1 AI (A05-A12, AI03-AI07), L8 & Cổng Z (M5)"]
    end

    subgraph W5["Wave 5 · Hội tụ Full & Cổng phát hành M6"]
        QA02["QA02 · Hồi quy Full, Hiệu năng/Offline & build:release"]
        LAW03["LAW03 · Thử nghiệm 15 người dùng & Ký duyệt state=approved (M6)"]
    end

    DEV01 --> DATA01
    LAW01 --> LAW02
    LAW01 --> OPS01
    DATA01 --> DEV02
    DATA01 --> WEB01
    DATA01 --> WEB03
    DEV02 --> DEV03
    LAW02 -. "hiệu chỉnh diễn giải (nếu có)" .-> DEV03
    LAW02 -. "hiệu chỉnh câu chữ (nếu có)" .-> WEB02
    WEB01 --> WEB02
    WEB03 --> WEB02
    WEB02 --> WEB04
    WEB02 --> WEB05
    WEB02 --> WEB06
    OPS01 -. "thông báo riêng tư & đầu mối" .-> WEB05
    DEV03 --> QA01a
    WEB04 --> QA01a
    WEB05 --> QA01a
    WEB06 --> QA01a
    DEV03 --> DEV04
    QA01a --> QA02
    DEV04 --> QA02
    WEB04 --> QA02
    WEB05 --> QA02
    WEB06 --> QA02
    QA02 --> LAW03
    LAW02 --> LAW03
    OPS01 --> LAW03
```

### Đường găng dự án (Critical Path)

- **Đường găng kỹ thuật:** `DEV01` → `DATA01` (M1) → `DEV02` / `WEB01` → `DEV03` / `WEB02` (M2–M4) → **Wave 3.5 (`WEB04` ∥ `WEB05` ∥ `WEB06`) ∥ `DEV04` (M5)** → `QA01a` → `QA02` → `LAW03` (M6).
- **Điểm mở khóa lớn nhất là `DATA01` (Mốc M1):** Ngay khi `DATA01` sinh xong `fixtures/policy.preview.json`, `fixtures/report.T01.json` và `fixtures/report.T101.json`, đội Frontend (`WEB01`, `WEB03`, `WEB02`) chạy độc lập từ đầu tới cuối mà không bị chặn bởi tốc độ chứng minh định lý Lean 4 (`DEV02`, `DEV03`, `DEV04`).
- **Đường găng pháp lý:** `LAW01` → `LAW02` → `LAW03`. Luồng này chạy song song xuyên suốt từ ngày đầu. Nếu chưa xong `LAW02`/`LAW03`, kỹ thuật vẫn hoàn tất được toàn bộ bản dựng nội bộ (`state=draft`), nhưng cổng `build:release` sẽ chặn phát hành công khai.

---

## 3. Báo cáo khả năng làm song song & Ma trận chống xung đột tệp

Khi phân công nhiều kỹ sư hoặc chạy nhiều AI worktree cùng lúc, tuân thủ bảng phân vùng dưới đây để **không có hai task song song nào sửa cùng một tệp**:

| Wave | Các task chạy song song cùng lúc | Nhánh / Worktree gợi ý | Vùng tệp ghi độc quyền (Exclusive Write Scope) | Lưu ý phối hợp |
|---|---|---|---|---|
| **Wave 0** | `DEV01` ∥ `LAW01` | `feat/dev01-scaffold` ∥ `docs/law01-sources` | `DEV01`: cấu hình gốc, `data/catalog.schema.json`, `data/decision-81.json`, `data/abc-34.json`, `qa/validate-catalog.mjs`<br>`LAW01`: `data/legal-review.csv`, `docs/legal-notes/*` | Khác tệp 100%; gộp vào `main` theo thứ tự bất kỳ. |
| **Wave 1** | `DATA01` ∥ `LAW02` | `feat/data01-v3-pack` ∥ `docs/law02-v13-review` | `DATA01`: `data/catalog.json`, `data/phase1.json`, `data/guidance.json`, `data/cases.json`, `data/core-cases.json`, `data/boundaries.json`, `fixtures/*`, `qa/verify-preview.mjs`<br>`LAW02`: chỉ sửa `data/legal-review.csv` | Không đụng tệp. Nếu `LAW02` phát hiện cần đổi câu chữ tiếng Việt, ghi nhận phiếu sửa cho Wave 3. |
| **Wave 2** | `DEV02` ∥ `WEB01` ∥ `WEB03` *(+ `LAW02` / `OPS01`)* | `feat/dev02-lean-core` ∥ `feat/web01-app` ∥ `feat/web03-pdf` | `DEV02`: `policy/*`<br>`WEB01`: `web/index.html`, `web/src/{types,gate,lookup,session,report}.ts`, `web/src/ui/*`, `web/src/styles/app.css`<br>`WEB03`: `web/src/pdf.ts`, `web/src/assets/fonts/*`, `web/src/styles/print.css` | **Đỉnh song song (3–5 người/agent).** `WEB01` và `WEB03` giao tiếp duy nhất qua kiểu `Report` đã cố định tại SPEC §2 (chép chung `web/src/types.ts` từ đầu Wave 2 hoặc để `WEB01` chốt `types.ts` trong 15 phút đầu). |
| **Wave 3** | `DEV03` ∥ `WEB02` ∥ `OPS01` | `feat/dev03-p0-proofs` ∥ `feat/web02-guidance-a11y` ∥ `docs/ops01-self-audit` | `DEV03`: `policy/*`<br>`WEB02`: `web/*`, `fixtures/Bao-cao-mau.pdf`<br>`OPS01`: `docs/ops/website-self-audit.md`, `web/public/_headers` | 3 thư mục tách rời hoàn toàn (`policy/` vs `web/src/` vs `docs/`). Đã gộp `main` (`bf58017`). |
| **Wave 3.5** | `WEB04` ∥ `WEB05` ∥ `WEB06` *(+ `DEV04` của W4 chạy song song)* | Đã gộp `main` (`af466ea`) | `WEB04`: `web/index.html`, `web/src/styles/app.css`, `web/src/ui/{app,dom,home,glossary,results}.ts`, `web/src/ui/web04.test.ts`<br>`WEB05`: `web/src/ui/pages/*`, `web/src/ui/{about-contact,contact-config}.ts`, `web/src/styles/pages.css`, `web/src/ui/{about-contact,privacy,scope,transparency}.test.ts`<br>`WEB06`: `web/src/ui/export.ts`, `web/src/pdf.ts`, `web/src/styles/print.css`, `tests/pdf.test.ts`, `fixtures/Bao-cao-mau.pdf`, `fixtures/Bao-cao-mau-T101.pdf` | **Đã gộp `main` (`af466ea`), bảo toàn 100% `data/*`, `fixtures/*.json`, `policy/*`, `web/public/_headers` và `gate/lookup/session/report/guidance.ts`.** `WEB05` tách `about`/`contact` vào `web/src/ui/about-contact.ts` + `web/src/ui/contact-config.ts` và dùng `renderPage(pageId, ctx)` trong `web/src/ui/pages/index.ts` cho `scope`, `privacy`, `transparency`. |
| **Wave 4** | `QA01a` ∥ `DEV04` | Đã gộp `main` (`af466ea`) | `QA01a`: `tests/parity.test.ts`, `tests/browser-p0.spec.ts`, `playwright.config.ts`, `scripts/check-axioms.mjs`<br>`DEV04`: `policy/Law/AI.lean`, `policy/Policy.lean`, `policy/Profiles.lean`, `policy/Proofs.lean`, `policy/Export.lean` | **Đã gộp `main` (`af466ea`).** `DEV04` đã xuất cục bộ `build/core/*` & `build/full/*` (`state=draft`, `enableZ=false`); `QA01a` đã khóa parity 10k lượt `core` và 14 kịch bản Playwright E2E trên `dist/`. |
| **Wave 5** | `QA02` *(đã xong kỹ thuật)* → `LAW03` *(cổng người cuối cùng)* | `feat/qa02-full-regression` → `release/m6-approved` | `QA02`: `vite.config.ts`, `web/src/gate.ts`, `web/src/ui/app.ts`, `web/src/ui/pages/transparency.ts`, `tests/full-regression.test.ts`, `scripts/build-release.mjs`<br>`LAW03`: `data/legal-review.csv` (`reviewer`, `releaseSha256`), `docs/usability-study-v13.md`, `web/public/withdrawn.html`, tệp kê khai phát hành đã ký | `QA02` đã khóa `--mode full` và `build:release`; `LAW03` ký `reviewer`/`releaseSha256` trên đúng mã băm SHA-256 của gói `approved` cuối cùng. |

### Ma trận Model & Reasoning Effort khuyến cáo theo từng Task

Chọn đúng tầng model và mức suy luận (`reasoning effort`) ngay từ lúc mở phiên/worktree giúp tránh kẹt chứng minh Lean 4, tránh bỏ sót điều kiện biên 3 giá trị (`F/T/U`), tiết kiệm quota và **không bị mất prompt cache do đổi model/effort giữa chừng**:

| Task | Wave | Reasoning khuyến cáo | Model ưu tiên (theo hệ sinh thái Agent) | Vai trò Con người (Human Gate) | Lý do chọn cấu hình |
|---|---:|---|---|---|---|
| **`DEV01`** | W0 | **`medium`** | `Claude Sonnet 4.6` · `GPT-5.4 / Codex` · `Gemini Pro` | Kiểm tra nhanh cấu hình kho | Dựng khung dự án, JSON Schema v3, bảng 81 hàng và script kiểm tra tĩnh theo hợp đồng đã khóa cứng; không cần tốn quota `xhigh`. |
| **`LAW01`** | W0 | **`high`** | `Claude Opus 4.6` · `Gemini Pro` · `GPT-5.4` | **Bắt buộc duyệt bản gốc** | Đối chiếu 118 dòng trích dẫn điều/khoản/điểm và cụm giao thoa `XB01, DL06, DL07, AN03`; cần độ chính xác văn bản cao. |
| **`DATA01`** | W1 | **`xhigh`** | `GPT-5.4 / Codex` · `Claude Opus 4.6` · `Gemini Pro` | Soát mẫu `T01` & `T101` | Tổng hợp 74 câu, 45 điều kiện, 49 tiêu chí, 13 biến thể không chồng lặp và 120 ca chuẩn (`core` + `full`); sai 1 bit ở đây làm lệch cả Lean lẫn Web. |
| **`LAW02`** | W1–2 | **`xhigh`** | `Claude Opus 4.6` · `Gemini Pro` · `GPT-5.4` | **Bắt buộc luật sư ký nhận xét** | Rà ranh giới pháp lý phức tạp nhất bản 1.3 (`HOUSEHOLD` vs `INDIV`, điểm l khoản 1 Điều 4 NĐ 356, điểm b khoản 6 Điều 20, `AN07`, `HT03`, Điều 3 Luật 134, `PRE_BETA`). |
| **`DEV02`** | W2 | **`xhigh`** | `GPT-5.4 / Codex` · `Claude Opus 4.6` · `Gemini Pro` | Duyệt thiết kế kiểu `Model.lean` | Thiết kế kiểu hữu hạn Lean 4, thuật toán biên dịch đồ thị bảng nhỏ `compile` và chứng minh quy nạp cấu trúc `L1–L5` không `sorry`. |
| **`WEB01`** | W2 | **`high`** | `Claude Sonnet 4.6` · `GPT-5.4 / Codex` · `Gemini Pro` | Kiểm thử luồng UI 7 bước | Máy trạng thái `BOOT → REPORT`, cổng ngày/băm `B01–B20`, truy ngược câu gốc `U`, xóa nhánh ẩn trong RAM và HTML/CSS ngữ nghĩa. |
| **`WEB03`** | W2 | **`high`** | `Claude Sonnet 4.6` · `GPT-5.4 / Codex` · `Gemini Pro` | Kiểm mắt bố cục PDF A4 | Đo độ rộng phông Unicode tiếng Việt, tính chiều cao ngắt trang/lặp đầu bảng bằng `pdf-lib` + `fontkit` và tối ưu dung lượng phông. |
| **`DEV03`** | W3 | **`xhigh`** | `GPT-5.4 / Codex` · `Claude Opus 4.6` · `Gemini Pro` | Kiểm `#print axioms` | Mô hình hóa đủ 44 tiêu chí P0 và chứng minh `L6–L7, L9–L18` (đặc biệt `L16` tương thích ngược v1.2 và `L17–L18` chủ thể/giai đoạn). |
| **`WEB02`** | W3 | **`high`** | `Claude Sonnet 4.6` · `Claude Opus 4.6` · `Gemini Pro` | Rà WCAG 2.2 AA & di động | Ghép 13 biến thể + 8 gợi ý vận hành, chống race condition thế hệ phiên khi xuất PDF, xóa DOM qua `pagehide`/`pageshow` và a11y bàn phím. |
| **`OPS01`** | W3 | **`medium` → `high`** | `Claude Sonnet 4.6` · `Gemini Pro` · `GPT-5.4` | **Chủ vận hành xác nhận log thật** | `medium` đủ để sinh `_headers` CSP khóa chặt và khung tài liệu; bật `high` cùng người vận hành khi đối chiếu log IP/CDN thực tế của hosting. |
| **`WEB04`** | W3.5 | **`high`** | `Claude Opus 4.6` · `Claude Sonnet 4.6` · `Gemini Pro` | Rà motion, popover & trang Kết quả trên di động | Thiết kế hệ màu trạng thái + hiệu ứng CSS thuần (`prefers-reduced-motion`), bộ đếm tiến độ động `Câu k/N`, lớp chú giải thuật ngữ đa tương tác (chuột/chạm/bàn phím không `innerHTML`) và phân tầng lại trang Kết quả 4 tầng. |
| **`WEB05`** | W3.5 | **`high`** | `Claude Opus 4.6` · `Gemini Pro` · `Claude Sonnet 4.6` | Soát giọng văn pháp lý, Lean 4 & đầu mối | Soạn và thiết kế 5 trang toàn màn hình mạch lạc (giải thích Lean 4 thực chất không khoe kỹ thuật, minh bạch nguồn/định lý/giới hạn, trình soạn `mailto:` giữ nguyên CSP `form-action 'none'`). |
| **`WEB06`** | W3.5 | **`high`** | `Claude Sonnet 4.6` · `GPT-5.4 / Codex` · `Gemini Pro` | Kiểm mắt trực tiếp 2 mẫu PDF A4 & trang xuất | Thiết kế đồng bộ chế độ xem Xuất PDF trên web (`export.ts`) và bố cục thị giác PDF A4 bằng tọa độ thực (`pdf.ts`, `print.css`) đạt `SPEC §6`, tương phản/ký hiệu không chỉ dựa vào màu và p95 ≤ 4 s. |
| **`QA01a`** | W4 | **`high`** | `GPT-5.4 / Codex` · `Claude Sonnet 4.6` · `Gemini Pro` | Xem báo cáo parity | Viết harness đối xứng 3 chiều (Lean ↔ bảng JSON ↔ TS) cho 10.000 lượt fuzzing (`QA13`), quét tiên đề và Playwright E2E trên bản dựng tĩnh (gồm toàn bộ hành vi UI Wave 3.5). |
| **`DEV04`** | W4 | **`xhigh`** | `GPT-5.4 / Codex` · `Claude Opus 4.6` · `Gemini Pro` | Kiểm `#print axioms` `L1–L18` | Mô hình hóa nhánh P1 AI (`A05–A12`, `AI03–AI07`), chứng minh định lý chiếu `L8` trên 44 mã chung và khóa cổng nguồn chờ hiệu lực `Z`. |
| **`QA02`** | W5 | **`high`** | `GPT-5.4 / Codex` · `Claude Sonnet 4.6` · `Gemini Pro` | Kiểm biên bản SLA & offline | Kiểm thử hồi quy `core` + `full` (`FR01–FR26`, `QA01–QA35`), đo gói nén ≤ 2 MiB / p95 ≤ 100 ms / PDF ≤ 4 s / mất mạng và khóa băm `build:release`. |
| **`LAW03`** | W5 | **`high`** *(trợ lý tổng hợp)* | `Claude Opus 4.6` · `Gemini Pro` · `GPT-5.4` | **100% Con người chủ trì & ký `approved`** | Con người trực tiếp quan sát 15 người thử và ký pháp lý cuối cùng; AI ở mức `high` chỉ hỗ trợ tổng hợp phiếu ẩn danh, soi lỗi hiểu nhầm câu chữ và rà checklist `M6`. |

> **Quy tắc dùng subagent phụ trợ (`low` / Flash / Haiku):** Không giao trọn bất kỳ task chính nào trong 17 task cho mức `low`. Chỉ dùng subagent mức `low` (`Gemini Flash`, `Claude Haiku 4.5`, hoặc `cavecrew-investigator`) cho việc tra cứu nhanh vị trí dòng, kiểm tra định dạng CSV/JSON, soát lỗi chính tả tiếng Việt, kiểm tra liên kết và tóm tắt log CI để giữ gọn ngữ cảnh phiên chính (< 150k token).

---

## 4. Chi tiết bàn giao từng Task (17 Thẻ giao việc)

### WAVE 0 · Khởi động nền tảng & Sổ nguồn

---

#### `DEV01` · Khởi tạo khung kho, khóa toolchain và lược đồ kiểm tra v3

- **Trạng thái (14/12/2026):** **Đã hoàn thành và gộp vào `main` (`95fb20c`)** *(đã chạy xanh `npm ci`, `npm run typecheck`, `npm run validate:scaffold`, `lake build`)*
- **Mốc / Wave:** Tiền đề `M1` · **Wave 0** · **Làm song song với:** `LAW01`
- **Model & Reasoning khuyến cáo:** `Claude Sonnet 4.6` / `GPT-5.4 (Codex)` / `Gemini Pro` · **Reasoning: `medium`** *(dựng khung dự án, JSON Schema v3 và trình kiểm tra đồ thị tĩnh theo đặc tả đã khóa rõ; không cần `xhigh`)*
- **Phụ thuộc:** Không · **Mở khóa:** `DATA01`, `DEV02`, `WEB01`, `WEB03`
- **Đầu vào chỉ đọc:** [SPEC §1–§3](SPEC-Tuan-thu-so.md#L8-L226), [SPEC §10](SPEC-Tuan-thu-so.md#L588-L633), [data/abc-34.csv](../data/abc-34.csv)
- **Tệp sở hữu độc quyền:**
  - `package.json`, `package-lock.json`, `.nvmrc`, `tsconfig.json`, `vite.config.ts`
  - `lean-toolchain`, `lakefile.lean` (hoặc `lakefile.toml`)
  - `data/catalog.schema.json`, `data/decision-81.json`, `data/abc-34.json`
  - `qa/validate-catalog.mjs`, `.github/workflows/ci.yml` (khung CI chạy cục bộ/kho)
  - Khởi tạo thư mục rỗng có cấu trúc: `data/`, `policy/Law/`, `web/src/ui/`, `fixtures/`, `qa/`, `tests/`
- **Chi tiết công việc:**
  1. Khóa phiên bản Node.js LTS, TypeScript (`strict: true`), Vite, `pdf-lib`, `@pdf-lib/fontkit`, Playwright/Vitest cho kiểm thử và phiên bản Lean 4 ổn định trong `lean-toolchain` (không dùng thư viện ngoài cho bộ suy luận).
  2. Viết `data/catalog.schema.json` (JSON Schema 2020-12) cho `schemaVersion=3`: kiểm tra cấu trúc 15 nguồn, 45 điều kiện dùng lại, 74 câu hỏi, 4 kiểm tra mâu thuẫn (`V1–V4`), 49 tiêu chí và 6 dạng biểu thức giới hạn (`true/false`, `in`, `ref`, `not`, `all`, `any`).
  3. Sinh `data/decision-81.json` chứa đủ 81 tổ hợp `(scope, exempt, review, check)` ánh xạ sang `NA | UNKNOWN | EXEMPT | REVIEW | GAP | OK` đúng bảng tại SPEC §4.
  4. Chuyển đổi trung thực [data/abc-34.csv](../data/abc-34.csv) sang `data/abc-34.json` (34 mục đối chiếu đào tạo, đánh dấu rõ không đóng gói vào `dist/`).
  5. Viết `qa/validate-catalog.mjs` gắn vào lệnh `npm run validate:catalog` thực hiện toàn bộ kiểm tra ngữ nghĩa tại SPEC §3: chặn khóa JSON trùng, ID trùng, mã đáp án ngoài miền câu hỏi, phép so trực tiếp với `"U"`, nguồn không tồn tại, URL ngoài danh sách 15 nguồn đã duyệt, chu trình trong `ref`, điều kiện `when` trỏ tới chính câu đó hoặc câu đứng sau trong mảng, câu ngoài `S01` không ảnh hưởng tới bất kỳ tiêu chí hay mâu thuẫn nào.
- **Cấm vi phạm:** Không thêm backend/server API, không cài analytics/telemetry SDK, không đưa `data/abc-34.*` vào thư mục public của Vite.
- **Điều kiện hoàn thành (DoD):**
  - `npm ci` và `lake build` (trên mô-đun khung rỗng) chạy thoát mã `0`.
  - `data/decision-81.json` đủ 81 hàng, khớp phép thử chỉ số `27 → GAP`, `28 → OK`, `29 → UNKNOWN`.
  - `npm run validate:catalog` bắt lỗi và trả mã khác `0` khi thử đưa vào tệp JSON giả lập có vòng tham chiếu hoặc câu phụ thuộc ngược (`QA06`).
- **Brief giao việc nhanh:**
  > Triển khai `DEV01` theo `docs/SPEC-Tuan-thu-so.md` (mục 1–4, 10): khởi tạo kho Node/Vite/TypeScript strict + Lean 4/Lake đã khóa phiên bản, viết `data/catalog.schema.json` (v3), `data/decision-81.json` (81 tổ hợp mục 4), `data/abc-34.json` từ `data/abc-34.csv` và trình kiểm tra ngữ nghĩa `qa/validate-catalog.mjs` (`npm run validate:catalog`). Không đụng `data/legal-review.csv`.

---

#### `LAW01` · Khởi tạo sổ rà nguồn `data/legal-review.csv` (118 dòng) và rà cụm chuyển dữ liệu

- **Trạng thái (14/12/2026):** **Đã hoàn thành và commit lên `main` (`0532752`) · Chờ cổng duyệt người `LAW03`** *(đã lập `docs/legal-notes/sources-sha256.md` khóa SHA-256 15 nguồn Phụ lục A + 6 liên kết bổ sung, lập biên bản giao thoa cụm `XB01, DL06, DL07, AN03` tại `docs/legal-notes/data-transfer-cluster-review.md` và đóng 9/9 dòng `pending_law01` trong `data/legal-review.csv`: `80` `verified_pass`, `16` `pass_with_note`, `21` `change_requested`, `1` `pending_z_text`; `118/118` giữ `approvalStatus=pending` chờ Luật sư duyệt ở `LAW03`)*
- **Mốc / Wave:** Tiền đề pháp lý `M1`–`M6` · **Wave 0** · **Làm song song với:** `DEV01`
- **Model & Reasoning khuyến cáo:** `Claude Opus 4.6` / `Gemini Pro` / `GPT-5.4` · **Reasoning: `high`** + **Người rà pháp lý duyệt bản gốc** *(cần đối chiếu chính xác 118 dòng điều/khoản/điểm và quan hệ sửa đổi giữa P, G, M, D, H, Q, N, K)*
- **Phụ thuộc:** Không · **Mở khóa:** `LAW02`, `OPS01`
- **Đầu vào chỉ đọc:** [ADR-001](adr/ADR-001.md), [ADR-002](adr/ADR-002.md), [SPEC §5, §8, Phụ lục A, Phụ lục D](SPEC-Tuan-thu-so.md#L634-L1374)
- **Tệp sở hữu độc quyền:** `data/legal-review.csv`, `docs/legal-notes/sources-sha256.md`
- **Chi tiết công việc:**
  1. Tạo `data/legal-review.csv` đúng 118 dòng khóa theo bộ `(ruleId, source, pin)` thay vì số thứ tự dòng:
     - **112 dòng** liên kết giữa 49 tiêu chí (`SC01`, `DL01–DL07`, `CN01–CN10`, `HS01–HS05`, `CL01–CL07`, `AI01–AI08`, `XB01`, `AN01–AN07`, `HT01–HT03`) với các điều/khoản/điểm cụ thể tại Phụ lục D.
     - **5 dòng** chỉ dẫn tra cứu chế tài (`CN05→V`, `CN06→V`, `HS02→V`, `XB01→V`, `DL01→W`) tại SPEC §6.
     - **1 dòng** theo dõi nguồn chờ hiệu lực `Z` (`Luật An ninh dữ liệu 39/2026/QH16`, hiệu lực `01/07/2027`, đối chiếu dự kiến Điều 26–28).
     - Đặt trạng thái khởi tạo tất cả các dòng là `pending`.
  2. Kiểm tra khả năng tải thực tế của cả 15 đường dẫn văn bản tại Phụ lục A, ghi lại mã băm SHA-256 của các bản PDF/HTML gốc tải được vào `docs/legal-notes/sources-sha256.md`.
  3. Rà soát chuyên sâu cụm đầu tiên (`XB01`, `DL06`, `DL07`, `AN03`): đối chiếu P Điều 20, 39; G Điều 17, 18, 42 khoản 3; M Điều 43, 48, 49 khoản 3; D Điều 23 (bản hợp nhất 42/VBHN-VPQH); H Điều 12, 16 khoản 2; Q Phụ lục I–II; N Điều 25 khoản 3; K Điều 19–20. Ghi rõ phạm vi đã mô hình hóa, phần loại trừ và ca phản ví dụ vào cột ghi chú rà soát.
- **Cấm vi phạm:** Không thêm tài liệu đào tạo ABC hay 4 gợi ý vibe coding làm nguồn pháp lý; không đánh dấu `approved` cho dòng chưa đối chiếu văn bản gốc.
- **Điều kiện hoàn thành (DoD):**
  - `data/legal-review.csv` có đúng 118 dòng dữ liệu, khớp 100% mã tiêu chí và mã nguồn `A–Z` trong Phụ lục A & D; cụm `XB01, DL06, DL07, AN03` có đầy đủ biên bản đối chiếu điều khoản và ví dụ ngược.
- **Brief giao việc nhanh:**
  > Thực hiện `LAW01` theo `docs/SPEC-Tuan-thu-so.md` (mục 1, 5, 8, Phụ lục A & D): lập `data/legal-review.csv` đủ 118 dòng (`pending`) khóa theo `(ruleId, source, pin)`, lưu SHA-256 của 15 văn bản nguồn vào `docs/legal-notes/sources-sha256.md`, và rà soát chi tiết cụm `XB01, DL06, DL07, AN03`.

---

### WAVE 1 · Chốt gói dữ liệu mẫu M1 & Rà pháp lý mở rộng 1.3

---

#### `DATA01` · Sinh gói dữ liệu v3, 120 ca chuẩn, bảng tra mẫu `fixtures` và `qa/verify-preview.mjs` (Chốt mốc `M1`)

- **Trạng thái (14/12/2026):** **Đã hoàn thành (`M1` draft) và commit lên `main` (`f6ce555`)** *(đã tạo đủ 11 tệp đúng phạm vi và vượt `validate:catalog`, `validate:scaffold`, `typecheck`, `verify-preview`, `verify-preview --random` 10.000 lượt seed `14122026`; giữ `state="draft"`, `reviewed=false`. Đã phản ánh `CR-02` (`Mẫu số 01b`) và ghi chú 24h/6h ở `AN05`; cần Luật sư / PO chốt dứt điểm `CR-01`–`CR-10` và `LAW01-F01`–`F03` để áp tiếp ở `DEV03`/`WEB02` trước `M5`)*
- **Mốc / Wave:** Chốt mốc **`M1`** · **Wave 1** · **Làm song song với:** `LAW02`
- **Model & Reasoning khuyến cáo:** `GPT-5.4 (Codex)` / `Claude Opus 4.6` / `Gemini Pro` · **Reasoning: `xhigh`** *(tổng hợp 120 ca chuẩn 3 giá trị Kleene, bảng tra mẫu v3 và 13 biến thể đôi một loại trừ; yêu cầu suy luận tổ hợp tuyệt đối chính xác để làm chuẩn đối chiếu cho cả Lean và Web)*
- **Phụ thuộc:** `DEV01` · **Mở khóa:** `DEV02`, `WEB01`, `WEB03`
- **Đầu vào chỉ đọc:** [PRD 1.3 §1–§4](PRD-Tuan-thu-so.md), [SPEC 1.3 §1–§6, §8–§9, Phụ lục A–E](SPEC-Tuan-thu-so.md)
- **Tệp sở hữu độc quyền:**
  - `data/catalog.json`, `data/phase1.json`, `data/guidance.json`
  - `data/cases.json`, `data/core-cases.json`, `data/boundaries.json`
  - `fixtures/policy.preview.json`, `fixtures/manifest.preview.json`, `fixtures/report.T01.json`, `fixtures/report.T101.json`
  - `qa/verify-preview.mjs`
- **Chi tiết công việc:**
  1. Biên tập `data/catalog.json` (`schemaVersion=3`, release `vn-2026.12.14-draft.4`, `asOf="2026-12-14"`, `validFrom="2026-12-14"`, `validUntilExclusive="2027-01-14"`, `state="draft"`, `timezone="Asia/Ho_Chi_Minh"`): nhập nguyên văn 15 nguồn (Phụ lục A), 45 điều kiện dùng lại (Phụ lục B), 74 câu hỏi đúng thứ tự mảng (Phụ lục C), 4 mâu thuẫn `V1–V4` (SPEC §3) và 49 tiêu chí (Phụ lục D).
  2. Biên tập `data/phase1.json`: tách danh sách mã cho phép của `core` (66 câu, 44 tiêu chí — bỏ `A05–A12` và `AI03–AI07`, giữ `S03–S04` và `AN07`) và `full` (74 câu, 49 tiêu chí), 5 ánh xạ chế tài (`CN05, CN06, HS02, XB01, DL01` kèm điều kiện `S04=LIVE`) và mốc chặn `Z` (`01/07/2027`).
  3. Biên tập `data/guidance.json` (phiên bản cấu trúc `2`):
     - 4 nhóm `flows` (`CONTENT`, `ACCOUNT`, `LOG`, `OTHER`) có cả ví dụ doanh nghiệp và stack vibe coding.
     - 13 `variants` đôi một loại trừ nhau (3 cho `AI08`, 2 cho `AN05`, 2 cho `HS02`, 1 cho `HS04`, 1 cho `XB01`, 2 cho `HT03`, 1 cho `CN10`, 1 cho `CL07` theo đúng SPEC §6).
     - 2 `dossiers` (`HS02` Mẫu 10/02a; `XB01` Mẫu 09/01a).
     - 8 `operationalTips` (4 mục bản 1.2 + 4 mục vibe coding `TIP_VC_PROMPT`, `TIP_VC_DEFAULTS`, `TIP_VC_TRACKING`, `TIP_VC_OWNERSHIP`) và ghi chú đọc vai trò chủ trì cho `HOUSEHOLD`/`INDIV`.
  4. Biên tập đủ **120 tình huống chuẩn** trong `data/cases.json` (`full`) và chiếu sang `data/core-cases.json` (`core`):
     - `T01–T100` kế thừa bản 1.2 với `S03="ORG"`, `S04="LIVE"` (đảm bảo `T01` khớp bảng Phụ lục E: `full` 4/1/2/21/0/21 = 49, `core` 4/1/1/21/0/17 = 44, `firstThree=["AI01","XB01","CL01"]`, `sanctionRefs=["XB01"]`).
     - `T101–T120` bao phủ đầy đủ cá nhân/nhóm vibe coding, hộ kinh doanh, `PRE_BETA`, `LIVE`, `S03=U`, `S04=U` (đảm bảo `T101` khớp bảng Phụ lục E: `full` 12/0/6/7/0/24 = 49, `core` 11/0/6/7/0/20 = 44, `sanctionRefs=[]`; `T102` bật `["CN05","CN06","XB01","DL01"]`; `T108` chặn `V1`).
     - Tổng phân bố 120 ca: 113 `REPORT`, 5 `CONFLICT` (`T31–T33, T49, T108`), 2 dừng cổng phạm vi (`T03` `OUT`, `T04` `UNSURE`).
  5. Biên tập `data/boundaries.json` gồm 20 ca `B01–B20` kiểm tra trạng thái duyệt, mã băm, khoảng ngày `[2026-12-14, 2027-01-14)`, tuổi phiên 480 phút và cổng chặn `Z` trước/sau `01/07/2027`.
  6. Sinh bảng tra mẫu `fixtures/policy.preview.json` (định dạng đồ thị nút `const/read/not/and/or` + bảng 81 hàng theo SPEC §5), `fixtures/manifest.preview.json`, cùng hai đối tượng báo cáo đầy đủ `fixtures/report.T01.json` và `fixtures/report.T101.json`.
  7. Viết `qa/verify-preview.mjs` (chỉ dùng thư viện chuẩn Node.js): đối chiếu `validate:catalog`, 81 tổ hợp, 120 ca `core`, 120 ca `full`, 20 ca `B01–B20`, kiểm tra 13 biến thể không chồng lặp, kiểm tra mọi tiêu chí có ít nhất một ca khác `NA`/`UNKNOWN`, và hỗ trợ cờ `--random` chạy 10.000 lượt ngẫu nhiên với hạt giống `14122026`.
- **Cấm vi phạm:** Không đưa `policy.preview.json` làm đầu ra chính thức thay Lean 4; không để hai biến thể trong `guidance.json` cùng khớp trên một bộ đáp án.
- **Điều kiện hoàn thành (DoD):**
  - `npm run validate:catalog` đạt 100%.
  - `node qa/verify-preview.mjs` và `node qa/verify-preview.mjs --random` chạy sạch với mã thoát `0` không cần cài gói ngoài hay mạng.
- **Brief giao việc nhanh:**
  > Thực hiện `DATA01` (mốc `M1`) theo `docs/SPEC-Tuan-thu-so.md` bản 1.3: tạo trọn bộ `data/{catalog,phase1,guidance,cases,core-cases,boundaries}.json` (v3), `fixtures/{policy.preview,manifest.preview,report.T01,report.T101}.json` và `qa/verify-preview.mjs`. Phải qua `npm run validate:catalog`, 120 ca trên cả `core` và `full`, 81 tổ hợp, 20 ca biên và 10.000 lượt `--random` (hạt giống `14122026`).

---

#### `LAW02` · Rà pháp lý các nhánh mới bản 1.2 & mở rộng chủ thể / giai đoạn bản 1.3

- **Trạng thái (14/12/2026):** **Đã hoàn thành rà và gộp vào `main` (`d58e991`)** *(9 dòng `pending_law01` đã được `LAW01` đối chiếu xong; 118 dòng giữ `approvalStatus=pending` chờ `LAW03`, và 10 phiếu `CR-01`–`CR-10` cùng 3 ghi nhận `LAW01-F01`–`F03` cần Luật sư / Chủ sản phẩm chốt phương án)*
- **Đối chiếu khi nghiệm thu WEB03** · `node qa/verify-preview.mjs` khớp 118 dòng với danh mục. Kiểm tra CSV có 118 nhận xét, 110 dòng mang nhãn rà LAW02, đủ 10 mã CR và không còn `pending_law01`. Không thay đổi phê duyệt.
- **Mốc / Wave:** Rà soát nội dung pháp lý · **Wave 1–2** · **Làm song song với:** `DATA01`, `DEV02`, `WEB01`, `WEB03`
- **Model & Reasoning khuyến cáo:** `Claude Opus 4.6` / `Gemini Pro` / `GPT-5.4` · **Reasoning: `xhigh`** + **Bắt buộc luật sư / chủ nội dung pháp lý ký duyệt** *(phân tích các ranh giới chủ thể tinh vi nhất của bản 1.3 như hộ kinh doanh vs cá nhân chưa đăng ký, dữ liệu hành vi nhạy cảm, vai trò nhà cung cấp AI cá nhân và chế độ `PRE_BETA`)*
- **Phụ thuộc:** `LAW01` · **Mở khóa:** Hiệu chỉnh câu chữ cho `DEV03`/`WEB02` và cổng duyệt `LAW03`
- **Đầu vào chỉ đọc:** [ADR-002](adr/ADR-002.md), [PRD 1.3 §1–§3](PRD-Tuan-thu-so.md), [SPEC 1.3 §4, §6, §8, Phụ lục C–D](SPEC-Tuan-thu-so.md)
- **Tệp sở hữu độc quyền:** `data/legal-review.csv` (cập nhật kết quả rà), `docs/legal-notes/v13-review-findings.md`
- **Chi tiết công việc:**
  1. Rà nhóm tiêu chí bổ sung từ bản 1.2: `CN10` (G Điều 7 khoản 1–2, P Điều 17), `CL04–CL07` (tách điểm a với điểm b, c khoản 2 Điều 12 NĐ 356; công bố rõ các điểm d, đ, e, g chưa đánh giá trọn), `AI08` (G Điều 10 khoản 5 điểm đ), `AN05` (N Điều 25 khoản 2 điểm b, K Điều 20 khoản 3).
  2. Rà toàn bộ diễn giải mở rộng bản 1.3 theo [ADR-002](adr/ADR-002.md):
     - **Hộ kinh doanh (`S03=HOUSEHOLD`):** Đối chiếu nguyên văn khoản 3 Điều 38 Luật 91 và Điều 41 NĐ 356 cho `HS02–HS05`, 3 điều kiện mất miễn trừ (`E02, E03, E04` — đặc biệt dữ liệu theo dõi hành vi dùng dịch vụ trên mạng tại điểm l khoản 1 Điều 4 NĐ 356), xác nhận không miễn Điều 20 (`XB01`) và lý do ẩn `X04` (điểm b khoản 6 Điều 20 chỉ ghi “cơ quan, tổ chức”, chuyển đối chiếu sang `X05=Y`).
     - **Cá nhân / nhóm nhỏ chưa lập pháp nhân (`S03=INDIV`):** Xác nhận việc không tự cấp `EXEMPT` ở `HS02–HS05`, chuyển `HS02`, `HS04` sang `REVIEW`, giữ nguyên đánh giá đầy đủ ở `DL01–DL07`, `CN01–CN10`, `CL01–CL07`, `AI01–AI08`, `XB01`.
     - **An ninh mạng & hệ thống thông tin cho cá nhân/hộ kinh doanh (`AN07`, `HT03`):** Xác nhận căn cứ chuyển rà riêng do Điều 25, 41 Luật 116 và Điều 19–20 NĐ 333 dùng chủ thể “doanh nghiệp”, còn Điều 31 NĐ 331 gắn chủ quản với người đứng đầu cơ quan, tổ chức.
     - **Luật Trí tuệ nhân tạo (`A`, `I`, `J`):** Đối chiếu Điều 3 Luật 134 về tổ chức, cá nhân đóng vai trò `VENDOR` (kể cả khi đóng gói API bên thứ ba dưới tên sản phẩm của mình) và ngoại lệ sử dụng cá nhân phi thương mại của `DEPLOY`.
     - **Giai đoạn `S04=PRE_BETA`:** Duyệt câu chữ của 13 biến thể, nhãn PDF “Chuẩn bị mở beta” và quy tắc tắt `sanctionRefs` (`V`, `W`) khi chưa có hành vi xử lý dữ liệu người dùng thật.
  3. Nếu có điểm cần chỉnh sửa câu hỏi, nhãn hoặc điều kiện, lập danh sách yêu cầu thay đổi rõ mã câu/tiêu chí trong `docs/legal-notes/v13-review-findings.md` để `DEV03` và `WEB02` cập nhật đồng bộ.
- **Điều kiện hoàn thành (DoD):**
  - Toàn bộ dòng liên quan trong `data/legal-review.csv` có nhận xét pháp lý cụ thể (xác nhận đạt hoặc ghi phiếu yêu cầu sửa rõ ràng trước mốc `M5`).
- **Brief giao việc nhanh:**
  > Thực hiện `LAW02` theo `docs/adr/ADR-002.md` và `docs/SPEC-Tuan-thu-so.md` (mục 4, 6, 8, Phụ lục C–D): rà soát văn bản gốc cho `CN10, CL04–CL07, AI08, AN05` cùng toàn bộ nhánh mới bản 1.3 (`S03` hộ kinh doanh/cá nhân, `S04` sắp mở beta, `AN07`, `HT03`, vai trò AI cá nhân, 13 biến thể và tắt chế tài ở `PRE_BETA`), cập nhật `data/legal-review.csv` và ghi nhận hiệu chỉnh vào `docs/legal-notes/v13-review-findings.md`.

---

### WAVE 2 · Dựng lõi 3 mũi kỹ thuật độc lập (Lean 4 ∥ Web App ∥ PDF Engine)

---

#### `DEV02` · Xây dựng lõi mô hình Lean 4, trình biên dịch bảng tra v3 và cụm quy tắc đầu tiên

- **Trạng thái (14/12/2026):** **Đã hoàn thành và tích hợp vào `main` (`584bcb8`)**

- **Mốc / Wave:** Khởi đầu `M2` · **Wave 2** · **Làm song song với:** `WEB01`, `WEB03`, `LAW02`
- **Model & Reasoning khuyến cáo:** `GPT-5.4 (Codex)` / `Claude Opus 4.6` / `Gemini Pro` · **Reasoning: `xhigh`** *(thiết kế hệ kiểu hữu hạn trong Lean 4, trình biên dịch đồ thị bảng tra và chứng minh quy nạp cấu trúc `L1–L5` không `sorry`)*
- **Phụ thuộc:** `DEV01`, `DATA01` · **Mở khóa:** `DEV03`
- **Đầu vào chỉ đọc:** [SPEC §4–§5, Phụ lục A–E](SPEC-Tuan-thu-so.md), `data/catalog.json`, `data/decision-81.json`, `data/cases.json`
- **Tệp sở hữu độc quyền:**
  - `policy/Model.lean`, `policy/Sources.lean`, `policy/Decide.lean`, `policy/Export.lean`
  - `policy/Law/Data.lean` (`DL01–DL07`), `policy/Law/Personal.lean` (khởi đầu với `XB01`), `policy/Law/Cyber.lean` (khởi đầu với `AN03`)
  - `policy/Proofs.lean` (các định lý nền `L1–L5`)
- **Chi tiết công việc:**
  1. Định nghĩa các kiểu hữu hạn có kiểm tra kiểu chặt trong `policy/Model.lean` theo bảng tại SPEC §5: `Tri` (`f | t | u`), `Result` (`na | unknown | exempt | review | gap | ok`), `SourceId`, `Pin`, `FactId`, `Choice q` (miền đáp án riêng theo từng câu trong 74 câu, không dùng chung enum cho các câu trùng mã `OLD`), `Env`, `Expr`, `Subject`, `NormId`, `Norm`, `Relation`, `Criterion`, `Coverage`.
  2. Cài đặt hàm thuần `eval : Env → Expr → Tri`, `decide : Tri → Tri → Tri → Tri → Result`, bộ biên dịch đồ thị bảng nhỏ `compile : Expr → TableGraph` (nút `const`, `read`, `not`, `and`, `or`, loại bỏ nút không truy cập được và đánh số ổn định từ `0`) và trình chạy `run : Env → TableGraph → Tri` trong `policy/Decide.lean`.
  3. Chứng minh hoàn chỉnh **`L1`, `L2`, `L3`, `L4`, `L5`** trong `policy/Proofs.lean` (cấm tuyệt đối `sorry`, `admit` hoặc thêm `axiom`).
  4. Mô hình hóa đầy đủ `DL01–DL07`, `XB01` và `AN03` để kiểm tra tương tác xuyên miền (lưu trong nước `AN03=OK` không xóa nghĩa vụ `XB01=GAP`, ngoại lệ `employeeOnly` chỉ bật khi `S03=ORG`).
  5. Viết khung hai lệnh CLI trong `policy/Export.lean`: `lake exe evalCases` và `lake exe exportPolicy` (sinh `policy.json` v3 và `manifest.json` `manifestVersion=3` có tính `policySha256` chuẩn).
- **Điều kiện hoàn thành (DoD):**
  - `lake build` thành công, `#print axioms` cho `L1–L5` sạch.
  - Bảng quyết định 81 hàng sinh từ Lean khớp 100% `data/decision-81.json`.
  - Kết quả của `XB01`, `DL01–DL07`, `AN03` trên `T01, T12, T19, T20, T26, T27, T101, T103, T119` và phép đổi `X06=U` khớp 100% `data/cases.json`.
- **Brief giao việc nhanh:**
  > Thực hiện `DEV02` trong thư mục `policy/` theo `docs/SPEC-Tuan-thu-so.md` (mục 4–5): xây dựng kiểu hữu hạn `Model.lean`, `Sources.lean`, hàm đánh giá và biên dịch đồ thị bảng tra v3 trong `Decide.lean`, chứng minh không `sorry` cho `L1–L5` trong `Proofs.lean`, mô hình hóa cụm đầu tiên (`DL01–DL07, XB01, AN03`) và dựng CLI `evalCases` / `exportPolicy` trong `Export.lean`. Không sửa bất kỳ tệp nào ngoài `policy/`.

---

#### `WEB01` · Dựng Engine trình duyệt (`gate`, `lookup`, `session`, `report`) và luồng giao diện `BOOT → REPORT`

- **Trạng thái (14/12/2026):** **Hoàn thành**. Commit triển khai `9bd5fbe` đã gộp vào `main` tại `d9fd7fc`.
- **Kết quả nghiệm thu**
  - `npm run typecheck`, `npm run validate:scaffold`, `npm run validate:catalog` và `node qa/verify-preview.mjs` đều đạt.
  - `npx vitest run --root web src/ui/web01.test.ts` đạt 266/266 kiểm thử, gồm 240 ca chuẩn, 20 ca biên, đối chiếu 81 hàng quyết định và toàn bộ hai báo cáo mẫu.
  - Playwright trên Chrome xác minh `T01`, `T101`, `T31`, `T03`, `T04`, `T34` và `QA03`. Đổi `X06` sang “Chưa rõ” vô hiệu hóa báo cáo cũ và bỏ chỉ dẫn chế tài của `XB01` khi tính lại.
  - Bản dựng mặc định chặn gói chưa duyệt. Bản thử nội bộ trên loopback được dựng bằng `npm run build -- --mode internal` và phục vụ bằng `npm run preview -- --host 127.0.0.1`.
- **Phần việc chuyển tiếp** · `WEB03` đã cung cấp trình xuất PDF. `WEB02` tiếp nhận phần tích hợp giao diện và nghiệm thu WCAG.

- **Mốc / Wave:** Phần cốt lõi `M3` · **Wave 2** · **Làm song song với:** `DEV02`, `WEB03`, `LAW02`
- **Model & Reasoning khuyến cáo:** `Claude Sonnet 4.6` / `GPT-5.4 (Codex)` / `Gemini Pro` · **Reasoning: `high`** *(máy trạng thái nhiều nhánh xóa dữ liệu ẩn, cổng thời gian/SHA-256 `B01–B20`, truy vết câu gốc `U` và giao diện HTML/CSS ngữ nghĩa không lưu trữ bền)*
- **Phụ thuộc:** `DEV01`, `DATA01` (dùng `fixtures/policy.preview.json` — **không chờ Lean 4**) · **Mở khóa:** `WEB02`
- **Đầu vào chỉ đọc:** [PRD 1.3 §2–§4](PRD-Tuan-thu-so.md), [SPEC 1.3 §2–§4, §6–§8](SPEC-Tuan-thu-so.md), `fixtures/policy.preview.json`, `fixtures/manifest.preview.json`, `fixtures/report.T01.json`, `fixtures/report.T101.json`, `data/boundaries.json`
- **Tệp sở hữu độc quyền:**
  - `web/index.html`, `web/src/types.ts`, `web/src/gate.ts`, `web/src/lookup.ts`, `web/src/session.ts`, `web/src/report.ts`
  - `web/src/ui/*` (màn hình `HOME`, `FORM` 7 bước, `OUT`/`UNSURE`, `SUMMARY`/`CONFLICT`, `REPORT`, ngăn kéo Phương pháp & Chính sách riêng tư nội bộ), `web/src/styles/app.css`
- **Chi tiết công việc:**
  1. Chốt `web/src/types.ts` khớp nguyên văn chữ ký TypeScript tại SPEC §2 (`Tri`, `Status`, `Answers`, `Step`, `Trace`, `Edition`, `EntityKind`, `ProductStage`, `Reference`, `FlowKind`, `Dossier`, `Finding`, `Report`, `Outcome`, `normalize`, `evaluate`, `makePdf`).
  2. Cài đặt `web/src/gate.ts`: kiểm tra cấu trúc bảng v3, khớp `manifestVersion=3`, kiểm tra thực tế `policySha256`/`guidanceSha256`, kiểm tra `state`/`reviewed`, ngày địa phương Việt Nam qua `Intl.DateTimeFormat` (`Asia/Ho_Chi_Minh`, `formatToParts`), khoảng `[validFrom, validUntilExclusive)`, tuổi phiên đơn điệu ≤ 480 phút và quy tắc chặn `Z` từ `01/07/2027` — vượt qua toàn bộ 20 ca `B01–B20`.
  3. Cài đặt `web/src/lookup.ts`: chỉ đọc đồ thị nút và bảng 81 hàng, từ chối chỉ số âm/ngoài miền/đồ thị vòng, không ép kiểu truthy/falsy cho chuỗi `"F"`, sinh dấu vết `Trace` (`decisive`, `missing`, `values`) và lần ngược `when` tìm câu cha đang hiện có giá trị `U` cho mọi `UNKNOWN` (SPEC §6).
  4. Cài đặt `web/src/session.ts`: thuật toán chuẩn hóa một lượt 6 bước (SPEC §3), cổng `S01`, xóa sạch đáp án nhánh bị ẩn (kể cả khi đổi `S03` hoặc `S04`) kèm thông báo vùng live, kiểm tra câu trống và 4 mâu thuẫn `V1–V4`, giữ nguyên URL cố định (không ghi đáp án/luồng vào URL, `history` hay bất kỳ Web Storage nào).
  5. Cài đặt `web/src/report.ts`: gom 6 trạng thái (kiểm tổng đúng 44 hoặc 49), sắp xếp việc mở theo `(priority ↑, GAP < REVIEW < UNKNOWN, id ASCII ↑)`, lấy `firstThree`, chỉ lọc `sanctionRefs` theo thứ tự `CN05, CN06, HS02, XB01, DL01` khi **`S04=LIVE` và `status=GAP`**, tạo đối tượng `Report` bất biến duy nhất.
  6. Dựng giao diện ngữ nghĩa HTML + CSS thuần trong `web/src/ui/*` theo máy trạng thái `BOOT → HOME → FORM → SUMMARY/CONFLICT → REPORT` (cảnh báo khẩn `SC01` ngay đầu màn hình khi `S02=Y`, lọc thẻ theo chủ đề/trạng thái, thu gọn `EXEMPT` và `NA`, nút “Sửa câu trả lời” hủy báo cáo cũ ngay, xác nhận xóa phiên trước khi đổi hoạt động).
- **Cấm vi phạm:** Cấm dùng `innerHTML`, inline script/style, Web Storage/cookie, hay gọi mạng; không có phần trăm tuân thủ hoặc nhãn “Đã tuân thủ”.
- **Điều kiện hoàn thành (DoD):**
  - Chạy đơn vị trên `fixtures/policy.preview.json` khớp 100% 120 ca `full`, 120 ca `core`, 20 ca `B01–B20`, `fixtures/report.T01.json` và `fixtures/report.T101.json`.
  - Thao tác trên trình duyệt đi trọn luồng `T01`, `T101`, `T31` (`V1`), `T03` (`OUT`), sửa `X06=U` gỡ chế tài ngay (`QA03`).
- **Brief giao việc nhanh:**
  > Thực hiện `WEB01` trong `web/` (trừ `web/src/pdf.ts` và `web/src/styles/print.css`) theo `docs/SPEC-Tuan-thu-so.md` (mục 2–4, 6–8) và `docs/PRD-Tuan-thu-so.md` (mục 2): cài đặt `types.ts`, `gate.ts` (`B01–B20`), `lookup.ts` (đọc bảng tra v3 + truy vết gốc `U`), `session.ts` (xóa nhánh ẩn khi sửa câu cha/S03/S04, chỉ lưu RAM), `report.ts` và toàn bộ màn hình `BOOT → REPORT` dùng `fixtures/policy.preview.json`.

---

#### `WEB03` · Xây dựng trình xuất PDF cục bộ (`pdf-lib` + phông tiếng Việt nhúng) và CSS in dự phòng

- **Trạng thái (14/12/2026)** · Đã gộp mô-đun `e094c28` vào `main` tại `dbbd12b`. Xuất trực tiếp từ `Report` sau khi kiểm tra gói, nhúng hai phông Be Vietnam Pro rút gọn và tải mô-đun PDF ở BOOT. `WEB02` nạp CSS in độc lập để vẫn in được khi lỗi mô-đun, đồng thời dựng đủ danh sách trước khi in.
- **Kiểm tra** · `npm run typecheck`, `npm test -- tests/pdf.test.ts` (4/4), `npm run build` và bản Vite nội bộ gắn tạm trình xuất bằng Playwright. Bản thử gồm ứng dụng, thư viện và phông đạt 612.645 byte gzip. Chromium 158.0.8127.18 trên macOS, ngoại tuyến sau HOME, 30 lượt tạo T34 kéo dài ghi chú SC01 thêm 500 câu (32 trang), p95 theo lượt thứ 29 khi xếp tăng dần là 466 ms. Chưa đo trên điện thoại.
- **Đọc lại PDF** · PyMuPDF kiểm tra T01, T19, T30, T34, T42, T101, T102, T103, T116, T01 core và bản dài. Đủ 49 hoặc 44 mã, lề, nhãn, giờ Việt Nam, số đếm, điều kiện, URL và tiếng Việt. T101 và T116 không có khối hay liên kết chế tài. Kiểm tra ảnh trang bằng Poppler và bản in dự phòng T01 đủ 49 mã. Số trang của bản thử WEB03 là 10 cho T01 và 14 cho T101. Xem số trang sau tích hợp ở biên bản Wave 3.

- **Mốc / Wave:** Phần xuất báo cáo `M4` · **Wave 2** · **Làm song song với:** `DEV02`, `WEB01`, `LAW02`
- **Model & Reasoning khuyến cáo:** `Claude Sonnet 4.6` / `GPT-5.4 (Codex)` / `Gemini Pro` · **Reasoning: `high`** *(tính toán tọa độ đo dòng, ngắt trang, lặp đầu bảng cho tiếng Việt có dấu bằng `pdf-lib` + `fontkit` mà không chụp DOM)*
- **Phụ thuộc:** `DEV01`, `DATA01` (nhận trực tiếp `fixtures/report.T01.json` và `fixtures/report.T101.json`) · **Mở khóa:** `WEB02`
- **Đầu vào chỉ đọc:** [PRD 1.3 §2–§3](PRD-Tuan-thu-so.md), [SPEC 1.3 §2, §6, §7](SPEC-Tuan-thu-so.md#L440-L491), `fixtures/report.T01.json`, `fixtures/report.T101.json`, [fixtures/Bao-cao-mau.pdf](../fixtures/Bao-cao-mau.pdf)
- **Tệp sở hữu độc quyền:**
  - `web/src/pdf.ts`, `web/src/assets/fonts/*` (phông Unicode tiếng Việt giấy phép mở đã subset/tối ưu dung lượng), `web/src/styles/print.css`
- **Chi tiết công việc:**
  1. Cài đặt `makePdf(report: Report): Promise<Uint8Array>` bằng `pdf-lib` + `@pdf-lib/fontkit` với phông tiếng Việt đóng gói tĩnh (không tải phông qua mạng khi bấm nút; giữ tổng gói tải ban đầu của cả ứng dụng ≤ 2 MiB sau nén).
  2. Tuân thủ chặt bố cục SPEC §6: khổ A4 dọc, lề ≥ 15 mm, chữ nội dung ≥ 10 pt, chú thích ≥ 8,5 pt, văn bản sao chép/tìm kiếm được đầy đủ dấu tiếng Việt, đánh số trang, ngày giờ Việt Nam, mã phiên bản, cấu hình (`core`/`full`), nhãn tư cách chủ thể (`entityKind`), nhãn giai đoạn (`Chuẩn bị mở beta` hoặc `Đã có người dùng thật`) và nhãn “Tự đánh giá”.
  3. Trang đầu: hồ sơ tóm tắt, cảnh báo khẩn `SC01` (nếu có), 6 số đếm, tối đa 3 việc đầu (đổi tiêu đề thành “Việc nên hoàn tất trước khi mở beta” khi `stage === 'PRE_BETA'`), câu miễn trừ trách nhiệm bắt buộc và giới hạn phạm vi. **Tuyệt đối không in khối tra cứu chế tài khi `stage !== 'LIVE'`**.
  4. Các trang sau: chi tiết đầy đủ các việc mở (`GAP`, `REVIEW`, `UNKNOWN`), bảng gọn cho `OK`, `EXEMPT`, `NA` (mỗi mã trong 44 hoặc 49 tiêu chí xuất hiện đúng 1 lần), bảng giải nghĩa mã nguồn kèm URL cố định, không in câu trả lời thô, xóa sạch metadata định danh trong PDF.
  5. Đo chiều rộng chữ và chiều cao thẻ thực tế trước khi vẽ: sang trang nếu thẻ không vừa; nếu một thẻ dài hơn 1 trang thì ngắt theo đoạn và in lặp lại mã + tiêu đề; lặp tiêu đề bảng khi sang trang, không cắt đôi dòng bảng (`QA11`).
  6. Viết `web/src/styles/print.css` làm đường dự phòng “In để lưu PDF” khi trình duyệt hoặc phông gặp sự cố (`QA10`).
- **Cấm vi phạm:** Không chụp ảnh DOM/canvas để làm PDF; không gọi lại `evaluate()` bên trong `pdf.ts`.
- **Điều kiện hoàn thành (DoD):**
  - Sinh PDF từ `fixtures/report.T01.json`, `fixtures/report.T101.json` và một fixture giả lập có văn bản dài nhất: trích xuất lại text từ PDF kiểm tra đủ 49 mã, không lỗi dấu tiếng Việt, p95 thời gian tạo ≤ 4 giây, `T101` không có mục chế tài.
- **Brief giao việc nhanh:**
  > Thực hiện `WEB03` độc lập trên `web/src/pdf.ts`, `web/src/assets/fonts/*` và `web/src/styles/print.css` theo `docs/SPEC-Tuan-thu-so.md` (mục 6 & 7): viết `makePdf(report: Report)` bằng `pdf-lib` + phông tiếng Việt nhúng cục bộ từ `fixtures/report.T01.json` và `fixtures/report.T101.json`, hỗ trợ nhãn `entityKind`/`stage` (`PRE_BETA` vs `LIVE`), ngắt trang đo chiều cao thật, xóa metadata định danh và có CSS in dự phòng.

---

### WAVE 3 · Hoàn tất P0 `core` (`M2`, `M3`, `M4`) & Tự kiểm toán Website

---

<a id="wave3-checks"></a>

#### Biên bản kiểm tra Wave 3 · 14/12/2026 (Đã gộp `main` tại `bf58017`)

**Phạm vi** · Bản nội bộ `vn-2026.12.14-draft.4`, Lean 4.36.0, Node 24.22.3. Đã gộp `DEV03` và `WEB02` vào `main` (`e09c41e` → `bf58017`) và xác minh lại trên `main` (`typecheck`, 273/273 Vitest, `validate:catalog`, `verify-preview` đều xanh). Giữ nguyên các tệp `data/`, kỳ vọng và sổ duyệt pháp lý. Chạy các lệnh sau từ gốc kho. Để xem gói P0 trên máy thử, dùng `npm run preview` qua localhost sau bước dựng `core`.

```sh
lake build
lake exe evalCases --profile core data/core-cases.json build/core-results.json
lake exe exportPolicy --profile core --out build/core
npm run typecheck
npm test
node qa/verify-preview.mjs --random
npm run build -- --mode core
```

| Phạm vi | Kết quả kiểm tra tại máy |
|---|---|
| `DEV03` · M2 | `lake build` sạch. [Chứng minh](../policy/Proofs.lean) của 17 nhóm L1–L7 và L9–L18, gồm so sánh 43 mã với mô hình 1.2 khi ORG/LIVE, AN07, ưu tiên và liên kết chế tài. `#print axioms` trên 54 định lý chỉ có `propext`, `Classical.choice`, `Quot.sound`. Không dùng `sorry`, `admit`, tiên đề tự thêm hoặc `native_decide`. Log cục bộ có SHA-256 mã Lean tại `build/axioms-core.log`. |
| Gói `core` | Khớp 81 hàng, 120/120 ca gồm 113 báo cáo, 5 mâu thuẫn và 2 ca dừng. So toàn bộ kết quả JSON và kiểm tra `T01` khi `X06=U`. Cấu hình cũ `dev02` cũng đạt. Đã kiểm tra độc lập hai SHA-256 trong `build/core/manifest.json` và tập mã của `phase1.json`. |
| `WEB02` · M3 | TypeScript và 273 kiểm thử Vitest đạt, gồm 120 ca mỗi cấu hình trên bảng mẫu, 20 ca phiên bản, 81 hàng quyết định, sửa nhánh và đối chiếu hai báo cáo. Đổi luồng hoặc bỏ 4 luồng, 13 biến thể, 2 hồ sơ và 8 gợi ý không đổi kết quả. Bản dựng từ chối sai phiên bản, biến thể giao nhau, dẫn ABC và khóa JSON trùng. |
| Kiểm tra ngẫu nhiên | `verify-preview` chạy 10.000 lượt với seed `14122026`, có 9.459 báo cáo, 541 mâu thuẫn và phủ 49/49 mã. Đối chiếu ngẫu nhiên trực tiếp giữa Lean và TypeScript thuộc `QA01a`. |
| Trình duyệt | Playwright trên Chrome tại macOS với header từ bản dựng tĩnh. Đã chạy `T01, T19, T31, T34, T42, T70, T101, T102, T103, T108, T116` trên cả `core` từ Lean và `full` mẫu. Kiểm tra bàn phím qua bước ẩn, sửa vai trò, cây trợ năng, thông báo và vùng chạm. Không tràn ngang tại 320, 360, 390, 768, 1280 CSS px và thử zoom CSS 200%. axe không báo lỗi trên HOME, FORM và REPORT trong phạm vi đã quét. |
| Xuất tệp và phiên · M4 | Tải PDF ngoại tuyến sau HOME. Không phát sinh yêu cầu mạng, ghi kho lưu trữ, URL chứa đáp án hay log ứng dụng. Đã thử bấm lặp, sửa/xóa khi xuất, thu hồi URL, tab mới, tải lại, quay lại và sự kiện bfcache. Đã thử chặn mô-đun, hỏng phông, không tự tải và lỗi Blob. In dự phòng khi lọc GAP vẫn có đủ 44 mã `core`. |
| Cổng thời gian và `OPS01` | Bản production chặn draft. Trên bản mô phỏng duyệt tách riêng, tải được lúc 23:59:59 ngày 13/01/2027, chặn từ 00:00:00 ngày 14/01/2027 giờ Việt Nam cả khi bấm lẫn khi hoàn tất. CSP chặn hai thử nghiệm fetch cùng nguồn và khác nguồn. |
| Đọc lại PDF | Kiểm tra 18 tệp cho `T01, T19, T34, T42, T70, T101, T102, T110, T116` với hai cấu hình bằng pypdf và pdfplumber. Mỗi mã có đúng một mục chi tiết, đủ 44 hoặc 49, đúng nhãn, số đếm, ưu tiên, nguồn, thứ tự liên kết, lề và số trang. T34 dài 25/27 trang. Đã xem ảnh trang bằng Poppler. Mẫu [T01](../fixtures/Bao-cao-mau.pdf) có 11 trang, 7 việc mở. [T101](../fixtures/Bao-cao-mau-T101.pdf) có 14 trang, 18 việc mở và không gắn chế tài. |

**Giới hạn nghiệm thu** · Các phép thử trình duyệt, đọc PDF và in tiên đề chạy cục bộ. Chưa chứng nhận WCAG toàn diện, chưa thử trình đọc màn hình và điện thoại thật hoặc toàn bộ ma trận trình duyệt. Chưa triển khai Cloudflare Workers. Giữ nguyên 118 dòng chờ duyệt, các phiếu `CR-01–CR-10` và `LAW01-F01–F03` để người có thẩm quyền chốt. Đối chiếu domain, log, đầu mối thực tế và thông báo trước M6 theo [phiếu OPS01](ops/website-self-audit.md).

#### `DEV03` · Hoàn tất toàn bộ 44 tiêu chí P0 `core` trong Lean 4 và chứng minh `L1–L7, L9–L18` (`M2`)

- **Trạng thái (14/12/2026):** **Đã hoàn thành (`M2`) và gộp vào `main` (`bf58017`)** *(xem [biên bản kiểm tra Wave 3](#wave3-checks))*
- **Mốc / Wave:** Chốt mốc **`M2`** · **Wave 3** · **Làm song song với:** `WEB02`, `OPS01`
- **Model & Reasoning khuyến cáo:** `GPT-5.4 (Codex)` / `Claude Opus 4.6` / `Gemini Pro` · **Reasoning: `xhigh`** *(chứng minh 17 nhóm định lý `L1–L7, L9–L18` trên 44 tiêu chí `core`, gồm chứng minh tương thích ngược `L16` và ranh giới `S03`/`S04` `L17–L18`)*
- **Phụ thuộc:** `DEV02` (+ tiếp nhận rà soát từ `LAW01`/`LAW02`) · **Mở khóa:** `QA01a`, `DEV04`
- **Đầu vào chỉ đọc:** [ADR-002](adr/ADR-002.md), [SPEC 1.3 §4–§6, §8, Phụ lục B–E](SPEC-Tuan-thu-so.md), `data/catalog.json`, `data/core-cases.json`, `data/boundaries.json`
- **Tệp sở hữu độc quyền:** Toàn bộ `policy/*` (`Law/Data.lean`, `Law/Personal.lean`, `Law/Cyber.lean`, `Law/References.lean`, `Law/Schedule.lean`, `Profiles.lean`, `Proofs.lean`, `Export.lean`)
- **Chi tiết công việc:**
  1. Mô hình hóa đầy đủ 66 câu hỏi, 4 mâu thuẫn `V1–V4` và **44 tiêu chí cấu hình `core`** trong `policy/Law/*`: `SC01`, `DL01–DL07`, `CN01–CN10`, `HS01–HS05`, `CL01–CL07`, `AI01, AI02, AI08`, `XB01`, `AN01–AN07`, `HT01–HT03`, cùng 5 ánh xạ chế tài (`References.lean`) và lịch theo dõi `Z` (`Schedule.lean`).
  2. Lắp cấu hình `core` trong `policy/Profiles.lean`, kiểm tra tự động mọi tham chiếu đều nằm trong tập 11 nguồn P0 và không rò bất kỳ câu nào của `A05–A12` hay tiêu chí `AI03–AI07`.
  3. Chứng minh hoàn chỉnh các định lý áp dụng cho `core` trong `policy/Proofs.lean`: **`L1–L7`** và **`L9–L18`** (bao gồm `L16` tương thích ngược `S03=ORG ∧ S04=LIVE`, `L17` ranh giới `INDIV`/`HOUSEHOLD`/`AN07`/`HT03`, `L18` ranh giới `PRE_BETA` và `L9` tắt chế tài khi `S04 ≠ LIVE`).
  4. Hoàn thiện `lake exe evalCases --profile core` và `lake exe exportPolicy --profile core --out build/core` (sinh `policy.json`, `guidance.json`, `manifest.json` kèm SHA-256).
- **Điều kiện hoàn thành (DoD):**
  - `lake build` sạch 100%, kiểm tra `#print axioms` chỉ dùng tập con của `{propext, Classical.choice, Quot.sound}`, 0 `sorry`/`admit`.
  - `lake exe evalCases --profile core data/core-cases.json build/core-results.json` khớp 100% cả **120 ca `core`** (`T01–T120`).
- **Brief giao việc nhanh:**
  > Thực hiện `DEV03` (chốt mốc `M2`) trong `policy/`: hoàn tất mô hình Lean 4 cho toàn bộ 66 câu và 44 tiêu chí P0 (`core`), chứng minh đầy đủ `L1–L7` và `L9–L18` không `sorry`, chạy `evalCases --profile core` khớp 120 ca `data/core-cases.json` và xuất gói `build/core` bằng `exportPolicy`.

---

#### `WEB02` · Hoàn thiện `guidance` v2, ghép nối PDF, bảo vệ bộ nhớ phiên, WCAG 2.2 AA & sinh mẫu PDF v1.3 (`M3` + `M4`)

- **Trạng thái (14/12/2026):** **Đã hoàn thành nội bộ (`M3`–`M4`) và gộp vào `main` (`bf58017`)** *(xem [biên bản kiểm tra Wave 3](#wave3-checks))*
- **Mốc / Wave:** Chốt mốc **`M3` & `M4`** · **Wave 3** · **Làm song song với:** `DEV03`, `OPS01`
- **Model & Reasoning khuyến cáo:** `Claude Sonnet 4.6` / `Claude Opus 4.6` / `Gemini Pro` · **Reasoning: `high`** *(xử lý race condition thế hệ phiên khi hủy/sửa lúc đang xuất PDF, bfcache `pagehide`/`pageshow`, khớp 13 biến thể và đạt chuẩn WCAG 2.2 AA trên di động)*
- **Phụ thuộc:** `WEB01`, `WEB03` · **Mở khóa:** `QA01a`, `QA02`
- **Đầu vào chỉ đọc:** [PRD 1.3 §2–§4](PRD-Tuan-thu-so.md), [SPEC 1.3 §2, §6, §7, §9](SPEC-Tuan-thu-so.md), `data/guidance.json`
- **Tệp sở hữu độc quyền:** `web/*` (ghép nối toàn bộ `web/src/guidance.ts`, `ui/*`, `pdf.ts`), [fixtures/Bao-cao-mau.pdf](../fixtures/Bao-cao-mau.pdf) (cập nhật lên bản 1.3) và `fixtures/Bao-cao-mau-T101.pdf`
- **Chi tiết công việc:**
  1. Viết `web/src/guidance.ts` nạp `data/guidance.json` v2 sau khi bảng tra đã chốt kết quả:
     - Áp dụng 4 nhóm ví dụ `flows` ở `HOME` và gợi ý ngữ cảnh `hint` cạnh câu thuộc `focus` trong `FORM` (đảm bảo đổi `flowKind` không làm đổi kết quả — `QA21`).
     - Khớp chính xác 13 `variants` (chặn dựng nếu có ≥ 2 biến thể cùng khớp — `QA28`), gắn 2 `dossiers` đúng điều kiện (`GAP+MISSING` hoặc `OK+SENT`, ẩn lập mới khi `OLD`, không gắn cho `HS02` khi `S03=INDIV` — `QA27`), gắn 8 `operationalTips` (gồm 4 mục `TIP_VC_*`) chỉ cho 3 trạng thái mở, và hiện ghi chú đọc vai trò chủ trì khi `entityKind ∈ {HOUSEHOLD, INDIV}`.
  2. Tích hợp `makePdf` của `WEB03` vào trạng thái `EXPORTING`: chống bấm lặp, kiểm tra lại cổng thời gian/phiên bản ngay trước khi trả tệp (`QA07`), quản lý mã thế hệ phiên (session generation counter) để hủy tác vụ PDF cũ nếu người dùng bấm sửa hoặc xóa phiên khi đang xuất (`QA09`), thu hồi `URL.createObjectURL` kịp thời, hiển thị “Mở PDF để lưu” / “Thử lại” / “In để lưu PDF” khi lỗi (`QA10`).
  3. Bảo vệ riêng tư & vòng đời trang (SPEC §7): đặt `autocomplete="off"`, xóa sạch DOM chứa dữ liệu khi `pagehide`, dựng lại `HOME` rỗng khi `pageshow.persisted` (bfcache), thêm cảnh báo rời trang khi bấm liên kết văn bản nguồn bên ngoài kèm `rel="noopener noreferrer"` (`QA08`, `QA09`).
  4. Hoàn thiện khả năng tiếp cận **WCAG 2.2 AA** & đáp ứng di động (`320px, 360px, 390px, 768px, 1280px`, zoom `200%`): mọi nhóm câu radio dùng `<fieldset>` + `<legend>`, vùng chạm ≥ `44 × 44 CSS px`, độ tương phản ≥ `4,5:1`, điều hướng bàn phím toàn trình không kẹt bước khi một bước ẩn toàn bộ câu (`QA12`), thông báo thay đổi nhánh qua `aria-live`.
  5. Xuất và cập nhật [fixtures/Bao-cao-mau.pdf](../fixtures/Bao-cao-mau.pdf) theo đúng kết quả `T01` bản 1.3 (49 mã) cùng tệp đối chiếu `fixtures/Bao-cao-mau-T101.pdf` cho ca vibe coding sắp mở beta.
- **Điều kiện hoàn thành (DoD):**
  - Đạt trọn bộ `FR01–FR11`, `FR13`, `FR16–FR26` trên dữ liệu thử và các bài `QA01–QA12`, `QA15–QA16`, `QA21–QA29`, `QA31–QA32`, `QA35`.
  - Xóa thử toàn bộ `guidance.json` (chỉ giữ khung rỗng hợp lệ) không làm đổi bất kỳ trạng thái, số đếm, `firstThree` hay `sanctionRefs` nào (`L15`).
- **Brief giao việc nhanh:**
  > Thực hiện `WEB02` (chốt mốc `M3` & `M4`) trong `web/`: tích hợp `guidance.json` v2 (4 luồng, 13 biến thể, 2 hồ sơ, 8 gợi ý vận hành), nối `pdf.ts` vào máy trạng thái `EXPORTING` có mã thế hệ phiên chống rò tệp cũ, xử lý `pagehide`/`pageshow`, hoàn thiện WCAG 2.2 AA + mobile 320–1280px và sinh lại `fixtures/Bao-cao-mau.pdf` bản 1.3 cùng `fixtures/Bao-cao-mau-T101.pdf`.

---

#### `OPS01` · Tự kiểm toán nghĩa vụ pháp lý của chính website, thông báo riêng tư thật & cấu hình Security Headers

- **Trạng thái (14/12/2026)** · Đã gộp phần nội bộ `f12b40f` vào `main` tại `dbbd12b`. Máy chủ tĩnh dùng bốn header từ bản dựng. Chromium tải JS, CSS, phông nhúng và chặn cả hai phép thử fetch cùng nguồn, khác nguồn. Không phát sinh yêu cầu mạng khi tạo PDF ngoại tuyến.
- **Giới hạn vận hành** · Chưa triển khai. Chỉ cho phép hai chỉ số tổng hợp ở hạ tầng gồm lượt xem trang và số khách duy nhất ước tính, không gắn beacon hay gửi sự kiện từ ứng dụng. Chủ vận hành đối chiếu [phiếu OPS01](ops/website-self-audit.md) trên Cloudflare Workers và xác nhận log thực tế, căn cứ xử lý, thông báo và đầu mối trước `LAW03`/M6.

- **Mốc / Wave:** Tiền đề bắt buộc cho `M6` · **Wave 3** · **Làm song song với:** `DEV03`, `WEB02`
- **Model & Reasoning khuyến cáo:** `Claude Sonnet 4.6` / `Gemini Pro` / `GPT-5.4` · **Reasoning: `medium` → `high`** + **Chủ vận hành website xác nhận** *(`medium` khi tạo `_headers` CSP và khung biểu mẫu; nâng lên `high` cùng người vận hành khi rà cấu hình log thực tế của hosting/CDN theo Luật 91 & Luật 116)*
- **Phụ thuộc:** `LAW01` · **Mở khóa:** `LAW03` (`M6`)
- **Đầu vào chỉ đọc:** [PRD 1.3 §5](PRD-Tuan-thu-so.md#L217-L227), [SPEC 1.3 §7](SPEC-Tuan-thu-so.md#L448-L480)
- **Tệp sở hữu độc quyền:** `docs/ops/website-self-audit.md`, `docs/ops/privacy-notice-draft.md`, `web/public/_headers`
- **Chi tiết công việc:**
  1. Lập phiếu kiểm kê thực tế của chính website trong `docs/ops/website-self-audit.md` theo đúng SPEC §7 (“Nghĩa vụ của chính website”): liệt kê domain, nhà cung cấp hosting tĩnh, CDN (nếu có), nhật ký kỹ thuật (IP, timestamp, user-agent), kênh email/biểu mẫu tiếp nhận báo lỗi. Mỗi mục ghi đủ chủ thể, trường dữ liệu, mục đích, căn cứ, bên nhận, vị trí xử lý, thời hạn lưu, cơ chế xóa, phân quyền, cách đáp ứng quyền chủ thể và ứng cứu sự cố.
  2. Đối chiếu tư cách của đơn vị vận hành website với Luật 91 (Điều 2, 3, 4, 11, 19–23, 33, 37–39) & NĐ 356 (đặc biệt xác nhận không thu dữ liệu hành vi điểm l khoản 1 Điều 4), Luật 116 (Điều 25, 40–41), NĐ 333 (Điều 19–20) và NĐ 331 (Điều 2, 20, 31, 39).
  3. Soạn nội dung thông báo quyền riêng tư thực tế, thông tin đơn vị vận hành và hướng dẫn báo sai (nhắc người báo lỗi chỉ gửi mã tiêu chí + phiên bản, không đính kèm đáp án hay tài liệu nội bộ) trong `docs/ops/privacy-notice-draft.md`.
  4. Viết tệp cấu hình HTTP headers sản xuất `web/public/_headers` khớp nguyên văn CSP khóa chặt tại SPEC §7 (`default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; worker-src 'none'`, `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`).
- **Điều kiện hoàn thành (DoD):**
  - Phiếu tự kiểm toán không để trống mục hosting/log nào; tệp `_headers` kiểm tra trên bản dựng tĩnh không chặn phông/JS/CSS hợp lệ của chính ứng dụng và chặn 100% kết nối mạng ra ngoài.
- **Brief giao việc nhanh:**
  > Thực hiện `OPS01` theo `docs/SPEC-Tuan-thu-so.md` (mục 7): lập phiếu tự kiểm toán pháp lý cho chính hạ tầng website (`docs/ops/website-self-audit.md`), bản thảo thông báo riêng tư & kênh báo lỗi an toàn (`docs/ops/privacy-notice-draft.md`) và cấu hình CSP/security headers khóa chặt (`web/public/_headers`).

---

### WAVE 3.5 · Polish UI, Hệ trang Minh bạch & Bố cục PDF (Thuần trình bày)

> **Ranh giới bắt buộc của toàn Wave 3.5:** Wave này **thuần túy nâng cấp giao diện, trải nghiệm đọc, trang thông tin/minh bạch và bố cục xuất PDF** trong `web/` (+ 2 mẫu PDF). Tuyệt đối **không sửa** `policy/*`, `data/catalog.json`, `data/guidance.json`, `data/phase1.json`, `fixtures/*.json`, `web/public/_headers` hay logic đánh giá trong `web/src/{gate,lookup,session,report,guidance}.ts`. Mọi kết quả đánh giá, SHA-256 gói bảng tra và 10 bất biến (`L15`, `L16–L18`, 1 URL cố định, 0 mạng, 0 lưu trữ bền) giữ nguyên 100%. Wave 3.5 có thể chạy **song song ngay với `DEV04`** (Wave 4 nhánh `policy/`).

---

#### `WEB04` · Hệ thống thiết kế & chuyển động nhẹ, tiến độ câu hỏi `Câu k/N`, nhấn mạnh từ khóa/thuật ngữ và trang Kết quả 4 tầng

- **Trạng thái (15/12/2026):** **Đã hoàn thành và gộp vào `main` (`af466ea`)** *(xem [biên bản kiểm tra Wave 3.5 & Wave 4](#wave4-checks))*

- **Mốc / Wave:** Polish trải nghiệm lõi `M3+` · **Wave 3.5** · **Làm song song với:** `WEB05`, `WEB06`, `DEV04`
- **Model & Reasoning khuyến cáo:** `Claude Opus 4.6` / `Claude Sonnet 4.6` / `Gemini Pro` · **Reasoning: `high`** *(thiết kế hệ thống CSS thuần + hiệu ứng mượt có kiểm soát, popover thuật ngữ tiếp cận 3 phương thức không `innerHTML`, điều hướng SPA giữ RAM và tái cấu trúc trang Kết quả 4 tầng)*
- **Phụ thuộc:** `WEB02` (đã gộp `bf58017`) · **Mở khóa:** `QA01a`, `QA02`
- **Đầu vào chỉ đọc:** [SPEC §2, §6, §7](SPEC-Tuan-thu-so.md), [PRD §2–§4](PRD-Tuan-thu-so.md), `data/catalog.json`, `data/guidance.json`, `web/src/{gate,report,session,types}.ts`
- **Tệp sở hữu độc quyền:**
  - `web/index.html`, `web/src/styles/app.css`
  - `web/src/ui/app.ts`, `web/src/ui/dom.ts`, `web/src/ui/home.ts`, `web/src/ui/results.ts`, `web/src/ui/glossary.ts`
  - `web/src/ui/web04.test.ts`
- **Hợp đồng giao tiếp liên task (chốt ngay đầu Wave 3.5):**
  - Với `WEB05`: `web/src/styles/app.css` công bố bộ CSS custom properties (`:root` cho màu chữ, nền, viền, xanh ngọc chủ đạo, 6 màu trạng thái, khoảng cách, bán kính, thời lượng/easing chuyển động) để `web/src/styles/pages.css` tái sử dụng; `app.ts` gọi 1 điểm nối `renderPage(pageId: InfoPageId, ctx: InfoPageContext): HTMLElement` từ `web/src/ui/pages/index.ts` (khi chưa gộp `WEB05`, dùng khung stub tối giản).
  - Với `WEB06`: `results.ts` giữ nguyên chữ ký gọi `exportControls(report, current, printAll)` (hoặc `exportPanel`) từ `web/src/ui/export.ts` và cơ chế `cancelExport()` khi sửa/xóa phiên.
- **Chi tiết công việc:**
  1. **Thiết kế lại hệ thống thị giác & hiệu ứng chuyển động nhẹ (`app.css`, `dom.ts`):**
     - Kế thừa và nâng cấp bảng màu giấy sáng (`#f6f9f7`) – xanh ngọc chủ đạo (`#006e60`) – chữ đậm (`#142f38`); bổ sung bộ màu trạng thái ngữ nghĩa đi kèm **biểu tượng SVG/ký hiệu** để không truyền đạt chỉ bằng màu (`GAP`, `REVIEW`, `UNKNOWN`, `OK`, `EXEMPT`, `NA`), đảm bảo tương phản ≥ `4,5:1` và vùng chạm ≥ `44 × 44 CSS px`.
     - Bổ sung hiệu ứng CSS thuần nhẹ **150–240 ms** với easing tự nhiên khi: chuyển bước khảo sát, mở/đóng khối giải thích & accordion chi tiết, xuất hiện popover thuật ngữ, hiển thị thẻ kết quả và phản hồi tô sáng câu chưa trả lời. Bắt buộc hỗ trợ `@media (prefers-reduced-motion: reduce)` tắt hoàn toàn chuyển động trượt/phóng và dùng `behavior: 'auto'` khi cuộn.
  2. **Khung điều hướng SPA toàn trang giữ 1 URL cố định (`index.html`, `app.ts`, `home.ts`):**
     - Bỏ ngăn kéo `<dialog>` chật hẹp cho các trang thông tin; chuyển sang cơ chế hiển thị **trang toàn màn hình nội bộ** trong `<main>` trên đúng 1 URL cố định (`SPEC §2`).
     - Header giữ gọn **3–4 mục chính** (ví dụ: *Giới thiệu*, *Phạm vi*, *Quyền riêng tư*, *Liên hệ*) để không vỡ hàng trên `320px–390px`; Footer liệt kê đầy đủ cả **5 trang** (gồm *Minh bạch & Phiên bản*).
     - Khi người dùng mở bất kỳ trang thông tin nào lúc đang ở `FORM`, `SUMMARY` hoặc `REPORT`, **bảo toàn 100% trạng thái phiên trong RAM** và hiển thị thanh nổi rõ ở đầu trang *"Đang tạm rời khảo sát · Quay lại khảo sát đang làm"* để quay về đúng bước/kết quả đang dở mà không mất câu trả lời.
  3. **Làm rõ tiến độ trong từng bước & dẫn thẳng tới câu cần xử lý (`app.ts`):**
     - Giữ bố cục hiển thị các câu đang mở của cùng một bước trên một màn hình (để câu con vừa mở nhánh hiện ngay bên dưới câu cha).
     - Thiết kế thanh tiến độ đầu bước thể hiện đồng thời **bước hiện tại và tiến độ câu trong bước** (ví dụ `Bước 2/7 · Câu 3/8` cùng số câu đã trả lời trong bước), gắn huy hiệu `Câu k/N` trên từng thẻ `<fieldset>` câu hỏi — tự cập nhật tức thì khi đổi đáp án làm thêm/bớt câu con.
     - Khi bấm *Tiếp tục* mà còn câu chưa trả lời: không chuyển bước, đánh dấu trực quan các câu còn trống (viền cảnh báo + nhãn lỗi nội tuyến *"Vui lòng chọn một phương án"* gắn `aria-describedby`), cuộn mượt (`smooth`, tắt nếu `prefers-reduced-motion`) tới đúng câu thiếu đầu tiên, đưa focus vào lựa chọn đầu của câu đó và thông báo số câu cần xử lý qua `aria-live`. Xóa trạng thái lỗi ngay khi người dùng chọn đáp án.
  4. **Nhấn mạnh từ khóa quyết định & giải thích thuật ngữ đa tương tác (`glossary.ts`, `app.ts`, `results.ts`):**
     - Xây dựng lớp trình bày thuần UI trong `web/src/ui/glossary.ts` (không sửa `data/catalog.json` hay `data/guidance.json`, giữ nguyên SHA-256 và `L15`):
       - **Nhấn mạnh từ khóa ảnh hưởng trực tiếp tới cách trả lời** (ví dụ: *"ít nhất một"*, *"đủ mọi thành phần"*, *"ngoài Việt Nam"*, *"nhạy cảm"*, *"người dùng thật"*, *"trước khi mở beta"*, *"dữ liệu giả"*, *"tối thiểu 12 tháng"*, *"60 ngày"*) bằng `<mark>`/kiểu chữ nhấn dịu mắt không gây nhiễu.
       - **Gạch chân nét chấm/mềm các thuật ngữ pháp lý – kỹ thuật khó** (ví dụ: *dữ liệu cá nhân nhạy cảm*, *chuyển dữ liệu xuyên biên giới*, *bên kiểm soát / bên xử lý dữ liệu*, *đánh giá tác động xử lý dữ liệu*, *cấp độ an toàn hệ thống thông tin*, *chủ quản hệ thống*, *dữ liệu cốt lõi / dữ liệu quan trọng*, *hệ thống AI rủi ro cao*, *hộ kinh doanh*, *RLS / BaaS*, *chuyển tiếp*...) gắn với **giải thích ngắn dễ hiểu** và **nguồn tham chiếu trực tiếp từ `policy.sources` đã duyệt** (tái dùng cảnh báo rời trang của `dom.ts` khi bấm link nguồn ngoài).
       - Kết xuất 100% bằng DOM API (tạo text node + element, tuyệt đối **0 `innerHTML`**).
       - Popover/tooltip thuật ngữ hoạt động nhất quán trên cả 3 phương thức: **rê chuột (hover với độ trễ/vùng đệm để di chuột vào đọc nguồn)**, **chạm (tap/click trên di động)** và **bàn phím (`Tab` tới nút thuật ngữ, `Enter`/`Space` mở, `Esc` hoặc bấm ra ngoài để đóng, `aria-expanded` + `aria-describedby`)**; tự căn vị trí trong khung nhìn để không tràn ngang ở `320px`.
  5. **Thiết kế lại trang Kết quả tự đánh giá 4 tầng (`results.ts`):**
     - Sắp xếp lại từ trên xuống đúng thứ tự đọc quyết định:
       1. **Tầng 1 — Tổng quan kết quả:** Tóm tắt hồ sơ đã xét (luồng, tư cách chủ thể, giai đoạn, cấu hình `core`/`full`, thời điểm giờ Việt Nam), lưới **6 thẻ số đếm trạng thái** phân màu + biểu tượng (tuyệt đối không có % tuân thủ hay nhãn "Đã tuân thủ"), và khu vực **Xuất báo cáo PDF / In / Sửa câu trả lời** dễ thấy ngay đầu trang.
       2. **Tầng 2 — Các vấn đề cần lưu ý:** Khung cảnh báo khẩn `SC01` (nếu có), danh sách câu `Chưa rõ` kèm nút nhảy sửa từng câu, các lưu ý ngữ cảnh quan trọng (`PRE_BETA` tắt chế tài, ghi chú vai trò nhóm nhỏ, phạm vi `core`, chi tiết phạm vi & phần chưa xét thu gọn).
       3. **Tầng 3 — Những việc nên ưu tiên (`firstThree`):** Tối đa 3 thẻ nổi bật đánh số `1–2–3` hiển thị tóm tắt hành động, chủ trì và nút cuộn nhanh xuống đúng thẻ chi tiết tương ứng.
       4. **Tầng 4 — Danh sách tiêu chí chi tiết dễ đọc:** Bộ lọc chủ đề/trạng thái + nút **"Mở rộng tất cả / Thu gọn tất cả"**. Các thẻ tiêu chí **mặc định thu gọn** thành hàng tóm tắt gọn gàng (huy hiệu trạng thái có ký hiệu + mã + tiêu đề + 1 dòng tóm tắt hướng xử lý); bấm mở rộng mượt mà hiển thị các khối phân tách rõ ràng (*Vì sao?*, *Căn cứ pháp lý*, *Hướng xử lý & Minh chứng*, *Khi nào coi là xong?*, *Hồ sơ/Gợi ý vận hành*, *Sửa câu trả lời*). Giữ nguyên hành vi `printAll()` bung đầy đủ toàn bộ 44/49 tiêu chí khi in dự phòng.
- **Cấm vi phạm:** Cấm sửa `data/*`, `fixtures/*`, `policy/*`, `web/public/_headers` hoặc logic tính toán; cấm `innerHTML`, inline script/style, Web Storage, URL query/hash, thư viện JS/CSS ngoài; không làm rò bất kỳ dữ liệu nào khi `pagehide`/`pageshow`.
- **Điều kiện hoàn thành (DoD):**
  - `npm run typecheck`, `npm test` (gồm `web01.test.ts`, `web02.test.ts` và `web04.test.ts` mới), `npm run build` và `npm run build -- --mode core` đều xanh; tổng gói nén vẫn ≤ 2 MiB.
  - Kiểm thử đơn vị và trình duyệt xác nhận: `Câu k/N` cập nhật đúng khi ẩn/hiện nhánh; bấm *Tiếp tục* khi thiếu câu cuộn & tô lỗi đúng câu thiếu đầu; popover thuật ngữ mở/đóng được bằng hover, click/tap và `Tab`/`Enter`/`Esc` không tràn ở `320px`; chuyển sang trang thông tin khi đang giữa khảo sát không mất đáp án RAM; trang Kết quả mặc định thu gọn thẻ nhưng `printAll()` vẫn bung đủ 44/49 mã; `prefers-reduced-motion: reduce` tắt hiệu ứng.
- **Brief giao việc nhanh:**
  > Thực hiện `WEB04` (Wave 3.5) trong `web/index.html`, `web/src/styles/app.css` và `web/src/ui/{app,dom,home,glossary,results}.ts`: nâng cấp hệ thống giao diện sáng sủa + màu/biểu tượng trạng thái + hiệu ứng CSS nhẹ (`prefers-reduced-motion`), dựng khung SPA toàn trang giữ 1 URL cố định (không mất RAM khi tạm xem trang thông tin), bổ sung tiến độ `Bước X/7 · Câu k/N` + cuộn & tô lỗi tới câu thiếu, viết lớp thuần trình bày `glossary.ts` (0 `innerHTML`, chỉ dẫn `policy.sources`, mở bằng chuột/chạm/bàn phím) và thiết kế lại trang Kết quả 4 tầng thu gọn mặc định (giữ `printAll()` đủ 44/49 mã). Không sửa `data/*`, `policy/*` hay logic trong `gate/lookup/session/report.ts`.

---

#### `WEB05` · Xây dựng bộ 5 trang Thông tin, Giới thiệu dự án (Lean 4), Minh bạch & Liên hệ (`mailto:`)

- **Trạng thái (15/12/2026):** **Đã hoàn thành và gộp vào `main` (`af466ea`) · Đã cập nhật email công khai (`contact@qoreveil.com`)** *(triển khai `scope`, `privacy`, `transparency` qua `web/src/ui/pages/{index,scope,privacy,transparency,shared}.ts` + `web/src/styles/pages.css` và tách `about`/`contact` sang `web/src/ui/about-contact.ts` + `web/src/ui/contact-config.ts` với `email: 'contact@qoreveil.com'`, `isPlaceholder: false`; kiểm thử tách thành 4 tệp `about-contact.test.ts`, `privacy.test.ts`, `scope.test.ts`, `transparency.test.ts`)*

- **Mốc / Wave:** Minh bạch sản phẩm & thông tin người dùng · **Wave 3.5** · **Làm song song với:** `WEB04`, `WEB06`, `DEV04`
- **Model & Reasoning khuyến cáo:** `Claude Opus 4.6` / `Gemini Pro` / `Claude Sonnet 4.6` · **Reasoning: `high`** *(diễn đạt rõ ràng, trung thực và dễ tiếp cận về phạm vi pháp lý, quyền riêng tư, vai trò thực chất của Lean 4 không khoe kỹ thuật và cơ chế `mailto:` an toàn không nới CSP)*
- **Phụ thuộc:** `WEB02`, `OPS01` (đã gộp `bf58017` / `dbbd12b`) · **Mở khóa:** `QA01a`, `QA02`, `LAW03`
- **Đầu vào chỉ đọc:** [ADR-001](adr/ADR-001.md), [ADR-002](adr/ADR-002.md), [PRD 1.3](PRD-Tuan-thu-so.md), [SPEC 1.3 §5, §7, §8](SPEC-Tuan-thu-so.md), [docs/ops/privacy-notice-draft.md](ops/privacy-notice-draft.md), [docs/ops/website-self-audit.md](ops/website-self-audit.md), `web/public/_headers`
- **Tệp sở hữu độc quyền:**
  - `web/src/ui/pages/index.ts` (xuất `InfoPageId`, `InfoPageContext`, `renderPage`)
  - `web/src/ui/pages/about.ts`, `web/src/ui/pages/scope.ts`, `web/src/ui/pages/privacy.ts`, `web/src/ui/pages/transparency.ts`, `web/src/ui/pages/contact.ts`, `web/src/ui/pages/contact-config.ts`
  - `web/src/styles/pages.css`
  - `web/src/ui/web05.test.ts`
- **Chi tiết công việc:**
  1. **Kiến trúc bộ 5 trang toàn màn hình (`pages/index.ts`, `styles/pages.css`):**
     - Kết xuất toàn bộ bằng DOM thuần (`dom.ts` / `document.createElement`, **0 `innerHTML`**), dùng biến `:root` từ `app.css`, có cấu trúc tiêu đề rõ, thẻ tóm tắt đầu trang (*Tóm lược nhanh*), mục lục neo nội bộ mượt (không thay đổi URL hash — dùng `scrollIntoView`), đạt WCAG 2.2 AA và không tràn ngang ở `320px–1280px`.
     - Hiển thị rõ thanh ngữ cảnh khi người dùng mở trang từ giữa khảo sát (nhận `inSession` + callback `returnToSurvey` từ `InfoPageContext`).
  2. **Trang 1 — Giới thiệu & Tầm nhìn (`pages/about.ts`):**
     - Trình bày mạch lạc bằng ngôn ngữ đời thường cho cả doanh nghiệp lẫn cá nhân/nhóm nhỏ làm sản phẩm: **Mục tiêu dự án** (giúp tự rà sớm nghĩa vụ dữ liệu, an ninh mạng, AI theo văn bản hiện hành, miễn phí và tôn trọng quyền riêng tư), **Phương pháp đánh giá** (cây câu hỏi 7 bước theo từng luồng dữ liệu, logic 3 giá trị `Có / Không / Chưa rõ`, truy vết tới điều/khoản/điểm cụ thể, không gán điểm % tuân thủ giả tạo).
     - **Mục riêng giải thích trung thực về Lean 4:** Nêu rõ Lean 4 giúp kiểm chứng điều gì trên bộ quy tắc (18 tính chất cấu trúc `L1–L18`: không mâu thuẫn trạng thái, không bỏ sót nhánh, bảo toàn tương thích ngược doanh nghiệp, giữ ranh giới hộ kinh doanh/cá nhân/`PRE_BETA`, khớp 100% giữa đặc tả và bảng tra chạy trong trình duyệt) và **lý do chọn Lean 4 là để giảm lỗi logic âm thầm trong bảng quy tắc phức tạp — hoàn toàn không phải để khoe mẽ kỹ thuật**. Nêu rõ ngang hàng những gì **Lean 4 KHÔNG chứng minh** (không thay luật sư xác nhận cách hiểu luật, không kiểm tra mã nguồn/hạ tầng thực tế của người dùng).
     - **Tầm nhìn & Lộ trình:** Phase 1 hiện hành (`core` 44 tiêu chí → `full` 49 tiêu chí), mốc theo dõi Luật An ninh dữ liệu 39/2026/QH16 (`Z`, hiệu lực dự kiến 01/07/2027), định hướng mở rộng Phase 2 và nguyên tắc xây dựng công cụ công ích dài hạn.
  3. **Trang 2 — Phạm vi rà soát (`pages/scope.ts`):**
     - Thiết kế lại rõ ràng theo 4 khối trực quan (bảng/thẻ đối chiếu): (a) **Nội dung được đánh giá** (chủ thể `ORG`/`HOUSEHOLD`/`INDIV`, giai đoạn `PRE_BETA`/`LIVE`, danh mục lĩnh vực và 11/14 văn bản nguồn theo cấu hình `edition` lấy động từ `policy.sources` + `profiles[edition]`), (b) **Nội dung nằm ngoài phạm vi Phase 1** (lấy trực tiếp từ `guidance.excludedFromPhase1`, gồm đăng ký kinh doanh/thuế, bản quyền mã AI, giấy phép chuyên ngành, SAST/DAST và nguồn chờ `Z`), (c) **Cách đọc 6 trạng thái kết quả** (`GAP`, `REVIEW`, `UNKNOWN`, `OK`, `EXEMPT`, `NA`), và (d) **Giới hạn khi diễn giải kết quả** (không phải chứng nhận tuân thủ, không thay tư vấn pháp lý, mỗi lượt chỉ xét 1 luồng dữ liệu).
  4. **Trang 3 — Quyền riêng tư (`pages/privacy.ts`):**
     - Thiết kế lại theo ngôn ngữ dễ quét mắt (bảng 3 cột *"Dữ liệu nào · Xử lý ở đâu · Khi nào biến mất"* + thẻ cảnh báo ngắn), đồng bộ 100% với [docs/ops/privacy-notice-draft.md](ops/privacy-notice-draft.md) và [docs/ops/website-self-audit.md](ops/website-self-audit.md):
       - Xử lý 100% trong RAM của tab trình duyệt; không gọi mạng (`connect-src 'none'`), không cookie/Web Storage/URL; xóa phiên/tải lại/rời trang sẽ bỏ dữ liệu phiên.
       - Nêu trung thực những gì công cụ **không thể kiểm soát** (tệp PDF người dùng đã lưu trên máy, đồng bộ đám mây của hệ điều hành, lịch sử in, nhật ký hạ tầng hosting tĩnh/CDN khi tải trang và website của bên xuất bản văn bản luật khi người dùng bấm mở).
       - Phân biệt rõ trạng thái **bản thử nội bộ** hiện tại với phần hạ tầng công khai dự kiến (chưa bật thống kê/chờ chốt ở `OPS01`/`LAW03`).
  5. **Trang 4 — Minh bạch & Phiên bản (`pages/transparency.ts`):**
     - Công khai trực quan: mã phiên bản (`policy.release`), ngày mốc rà soát (`policy.asOf`), trạng thái duyệt (`draft` nội bộ vs `approved`), cấu hình đang chạy (`core`/`full`), danh sách đầy đủ nguồn văn bản pháp lý gốc kèm liên kết ngoài có cảnh báo chuyển trang (`dom.ts`), tóm tắt trạng thái sổ rà 118 dòng pháp lý và 18 nhóm định lý kiểm chứng Lean 4 (`L1–L18`), lịch sử thay đổi từ bản 1.2 → 1.3, và **Cam kết minh bạch vận hành** (miễn phí, không quảng cáo, không tracker hành vi, không bán dữ liệu, công khai quy trình dừng/thu hồi khẩn cấp khi phát hiện sai sót quy tắc).
  6. **Trang 5 — Liên hệ (`pages/contact.ts`, `pages/contact-config.ts`):**
     - Hiển thị rõ đầu mối tiếp nhận và 4 mục đích liên hệ (Báo lỗi nội dung pháp lý · Báo lỗi kỹ thuật · Góp ý cải thiện · Yêu cầu quyền riêng tư / hỗ trợ).
     - Xây dựng **trình soạn mẫu mở ứng dụng email (`mailto:`) không dùng `<form>` submit** (giữ nguyên 100% CSP `form-action 'none'` và `connect-src 'none'`):
       - Chọn loại liên hệ, tự động gắn mã phiên bản (`policy.release`) & cấu hình (`edition`), tùy chọn chọn nhanh mã tiêu chí (danh sách từ `policy.rules`), và ô nhập mô tả ngắn tùy chọn (`autocomplete="off"`, xóa sạch nội dung khi `pagehide` hoặc bấm xóa).
       - Đặt khung nhắc nổi bật ngay trên ô mô tả: **“Chỉ gửi mã tiêu chí, phiên bản và mô tả tổng quát. Không dán câu trả lời khảo sát, tệp PDF kết quả, dữ liệu người dùng thật, mã nguồn hay khóa API.”**
       - Nút chính: liên kết `<a href="mailto:...">` được cập nhật động (**"Mở ứng dụng email để gửi"**), kèm nút dự phòng **"Sao chép địa chỉ & nội dung mẫu"** (sử dụng Clipboard API cục bộ với phản hồi trạng thái `aria-live`, phòng trường hợp người dùng dùng webmail chưa gắn ứng dụng email mặc định).
       - Tách địa chỉ email và tên đầu mối vào `web/src/ui/pages/contact-config.ts` với ghi chú rõ trạng thái **đầu mối nội bộ / placeholder** để `OPS01`/`LAW03` thay bằng địa chỉ công khai thật trước `M6` (và hiện rõ ghi chú trạng thái nội bộ khi bản dựng là `draft`).
- **Cấm vi phạm:** Không sửa `web/public/_headers` (tuyệt đối không nới `form-action 'none'` hay `connect-src 'none'`); không dùng `<form action="mailto:...">` khiến CSP chặn; không gửi bất kỳ yêu cầu mạng nào; không đưa thông tin bịa đặt về hạ tầng, thời hạn lưu log hay chứng nhận tuân thủ chưa được `OPS01`/`LAW03` duyệt; không dùng `innerHTML`.
- **Điều kiện hoàn thành (DoD):**
  - Đủ 5 trang hoạt động sạch trong SPA giữ 1 URL cố định, không làm mất phiên khảo sát trong RAM, hoạt động 100% khi ngắt mạng sau `HOME`.
  - `web/src/ui/web05.test.ts` kiểm tra đủ: cả 5 trang render đầy đủ mục bắt buộc không lỗi; trang Liên hệ tạo đúng liên kết `mailto:` chứa mã phiên bản + loại liên hệ + mã tiêu chí (encode chuẩn RFC), không dùng `<form>` submit, xóa ô nhập khi `pagehide`, nút sao chép mẫu hoạt động; mọi liên kết nguồn luật có `rel="noopener noreferrer"` và cảnh báo chuyển trang.
- **Brief giao việc nhanh:**
  > Thực hiện `WEB05` (Wave 3.5) trong `web/src/ui/pages/*` và `web/src/styles/pages.css`: xây dựng bộ 5 trang toàn màn hình (Giới thiệu & Tầm nhìn gồm giải thích thực chất về Lean 4 không khoe kỹ thuật, Phạm vi rà soát, Quyền riêng tư đồng bộ `docs/ops/privacy-notice-draft.md`, Minh bạch & Phiên bản, và Liên hệ dùng trình soạn `mailto:` qua `<a>` kèm nút sao chép mẫu giữ nguyên CSP `form-action 'none'`). Chỉ dùng DOM thuần (0 `innerHTML`), tách đầu mối placeholder vào `contact-config.ts` và viết kiểm thử `web/src/ui/web05.test.ts`.

---

#### `WEB06` · Thiết kế lại trang Xuất báo cáo PDF (`export.ts`) và bố cục thị giác tệp PDF A4 (`pdf.ts`, `print.css`)

- **Trạng thái (15/12/2026):** **Đã hoàn thành và gộp vào `main` (`af466ea`)** *(nâng cấp `web/src/ui/export.ts`, bố cục PDF A4 mới trong `web/src/pdf.ts`, đồng bộ `web/src/styles/print.css`, sinh lại `fixtures/Bao-cao-mau.pdf` 81.124 byte & `fixtures/Bao-cao-mau-T101.pdf` 92.973 byte; `tests/pdf.test.ts` 9/9 xanh với PDF T34 mở rộng ~467 ms < 4 s)*

- **Mốc / Wave:** Polish xuất báo cáo `M4+` · **Wave 3.5** · **Làm song song với:** `WEB04`, `WEB05`, `DEV04`
- **Model & Reasoning khuyến cáo:** `Claude Sonnet 4.6` / `GPT-5.4 (Codex)` / `Gemini Pro` · **Reasoning: `high`** *(thiết kế bố cục PDF bằng tọa độ đo chữ thực tế tiếng Việt với `pdf-lib`, phân cấp thị giác rõ cho người bận rộn, giữ đúng hợp đồng `SPEC §6` và đồng bộ đường in dự phòng)*
- **Phụ thuộc:** `WEB02`, `WEB03` (đã gộp `bf58017` / `dbbd12b`) · **Mở khóa:** `QA01a`, `QA02`
- **Đầu vào chỉ đọc:** [SPEC 1.3 §6–§7](SPEC-Tuan-thu-so.md#L440-L491), [PRD 1.3 §2–§4](PRD-Tuan-thu-so.md), `fixtures/report.T01.json`, `fixtures/report.T101.json`, `web/src/types.ts`
- **Tệp sở hữu độc quyền:**
  - `web/src/ui/export.ts`
  - `web/src/pdf.ts`, `web/src/styles/print.css`
  - `tests/pdf.test.ts`
  - [fixtures/Bao-cao-mau.pdf](../fixtures/Bao-cao-mau.pdf), `fixtures/Bao-cao-mau-T101.pdf`
- **Chi tiết công việc:**
  1. **Thiết kế khối / chế độ xem "Xuất báo cáo PDF" trực quan trên web (`web/src/ui/export.ts`):**
     - Nâng cấp cụm nút xuất đơn sơ hiện tại thành thẻ/khối **Xuất báo cáo PDF** rõ ràng, có thể mở xem nhanh tóm tắt cấu trúc báo cáo PDF sắp tải (tên tệp `tu-danh-gia-YYYY-MM-DD.pdf`, hồ sơ chủ thể & giai đoạn, số lượng việc mở/ưu tiên, các phần chính sẽ có trong tệp PDF, lưu ý bảo mật tệp cục bộ sau khi tải) mà **vẫn giữ khả năng bấm 1 lần tải ngay PDF** theo `FR08`.
     - Bảo toàn tuyệt đối mã thế hệ phiên (`generation` counter), kiểm tra cổng thời gian `current()` trước và sau khi dựng tệp, chống bấm lặp, thu hồi `URL.createObjectURL` kịp thời, đường dự phòng *"Mở PDF để lưu"* / *"Thử lại"* / *"In để lưu PDF"* và thông báo trạng thái `role="status"`.
  2. **Thiết kế lại bố cục thị giác tệp PDF A4 (`web/src/pdf.ts`) để dễ đọc và nổi bật điểm quan trọng:**
     - **Trang 1 (Trang tổng quan quyết định):**
       - Tiêu đề rõ phân cấp (nhãn *Báo cáo tự đánh giá*, tên luồng dữ liệu, thanh siêu dữ liệu gọn gồm ngày giờ Việt Nam, mốc quy định, cấu hình `core`/`full`, tư cách chủ thể & giai đoạn).
       - **Khối cảnh báo khẩn `SC01`** (khi có): khung nền đỏ nhạt có thanh viền trái đậm + tiêu đề nổi bật ngay trên cùng để không thể bỏ sót.
       - **Lưới 6 ô số liệu phân màu theo mức độ + nhãn/ký hiệu** (không chỉ dùng màu): tách biệt trực quan `GAP` (đỏ đất), `REVIEW` & `UNKNOWN` (vàng hổ phách), `OK` (xanh ngọc), `EXEMPT` & `NA` (xám trung tính).
       - **Khối 3 việc nên ưu tiên (`firstThree`)**: thẻ đánh số `01`, `02`, `03` với thanh nhấn trái, tóm tắt hành động, chủ trì và minh chứng cốt lõi; tự động điều chỉnh gọn nếu trang 1 gần chạm khối chân trang (`limitTop`) để luôn vừa khít 1 trang.
       - Khối chân trang 1 tách khung tinh gọn cho lưu ý `PRE_BETA` (khi không phải `LIVE`), phạm vi chưa xét và câu miễn trừ trách nhiệm bắt buộc.
     - **Các trang chi tiết việc mở (`GAP`, `REVIEW`, `UNKNOWN`):**
       - Thiết kế thẻ tiêu chí có **thanh màu trạng thái dọc/nhãn trạng thái có ký hiệu** ở tiêu đề thẻ, phân tách rõ các nhãn con in đậm (**Vì sao** · **Hướng xử lý** · **Chủ trì & Minh chứng** · **Hoàn thành khi** · **Căn cứ** · **Hồ sơ/Lưu ý**) với khoảng trắng hợp lý để người đọc quét mắt trong 3 giây thấy ngay việc cần làm.
       - Giữ chặt thuật toán đo độ rộng chữ thực và ngắt trang: không cắt ngang thẻ ngắn; thẻ dài hơn 1 trang ngắt theo đoạn và lặp lại mã + tiêu đề + nhãn *"tiếp theo"*.
     - **Bảng gọn (`OK`, `EXEMPT`, `NA`), Gợi ý vận hành & Bảng văn bản đối chiếu:**
       - Làm sạch khoảng cách cột, nền xen kẽ dịu mắt (zebra nhẹ, tiết kiệm mực khi in trắng đen), giữ lặp tiêu đề bảng khi sang trang, không tách đôi dòng bảng (`QA11`), giữ liên kết URL bấm được trong PDF và tuyệt đối **không in khối hay nguồn chế tài (`V`, `W`) khi `stage !== 'LIVE'`**.
  3. **Đồng bộ hóa CSS in dự phòng (`web/src/styles/print.css`):**
     - Cập nhật kiểu in cho tương xứng với cấu trúc 4 tầng mới của trang Kết quả (`WEB04`) và phong cách bảng/thẻ rõ nét của PDF, đảm bảo khi in trình duyệt vẫn hiện đầy đủ 44/49 tiêu chí, ẩn điều hướng/form không liên quan và hiển thị URL nguồn rõ ràng.
  4. **Cập nhật kiểm thử & sinh lại 2 mẫu PDF v1.3 (`tests/pdf.test.ts`, `fixtures/Bao-cao-mau.pdf`, `fixtures/Bao-cao-mau-T101.pdf`):**
     - Kiểm tra đầy đủ `SPEC §6`: khổ A4 dọc, lề ≥ 15 mm, chữ ≥ 10 pt / chú thích ≥ 8,5 pt, văn bản sao chép/tìm kiếm được đủ dấu tiếng Việt, đủ 44/49 mã đúng 1 lần, xóa sạch metadata định danh, `T101`/`T116` không có chế tài, p95 tạo PDF dài nhất (`T34` kéo dài) ≤ 4 giây, tổng dung lượng gói ứng dụng nén ≤ 2 MiB.
     - Sinh lại [fixtures/Bao-cao-mau.pdf](../fixtures/Bao-cao-mau.pdf) (`T01` full 49 tiêu chí) và `fixtures/Bao-cao-mau-T101.pdf` (`T101` `PRE_BETA` 49 tiêu chí) bằng bố cục mới và kiểm tra trực quan từng trang bằng trình đọc PDF / Poppler.
- **Cấm vi phạm:** Không chụp DOM/canvas làm PDF; không gọi lại `evaluate()` trong `pdf.ts`; không thêm phông ngoài làm vượt ngân sách ≤ 2 MiB; không làm rò khối chế tài khi `stage !== 'LIVE'`; không sửa `data/*` hay `fixtures/*.json`.
- **Điều kiện hoàn thành (DoD):**
  - `npm run typecheck`, `npm test -- tests/pdf.test.ts` và toàn bộ `npm test` xanh; đọc lại text & kiểm tra ảnh từng trang của `fixtures/Bao-cao-mau.pdf` và `fixtures/Bao-cao-mau-T101.pdf` xác nhận rõ ràng, không đè chữ, không vỡ trang, đủ 49 mã và đúng `SPEC §6`.
- **Brief giao việc nhanh:**
  > Thực hiện `WEB06` (Wave 3.5) trong `web/src/ui/export.ts`, `web/src/pdf.ts`, `web/src/styles/print.css` và `tests/pdf.test.ts`: thiết kế khối/chế độ xem Xuất báo cáo PDF trực quan trên web (giữ tải 1 thao tác `FR08` và mã thế hệ phiên), thiết kế lại bố cục thị giác các trang A4 trong `pdf.ts` (khung `SC01`, 6 ô số liệu phân màu + ký hiệu, thẻ 3 việc ưu tiên đánh số, thẻ chi tiết tách mục dễ quét) tuân thủ chặt `SPEC §6`, đồng bộ `print.css` và sinh lại `fixtures/Bao-cao-mau.pdf` + `fixtures/Bao-cao-mau-T101.pdf`.

---

### WAVE 4 · Kiểm chứng đối xứng P0 (`QA01a`) & Mở rộng nhánh P1 AI (`DEV04`)

<a id="wave4-checks"></a>

#### Biên bản kiểm tra Wave 3.5 & Wave 4 · 15/12/2026 (Đã gộp `main` tại `af466ea`)

**Phạm vi** · Xác minh lại trực tiếp trên `main` (`af466ea`) cho gói `vn-2026.12.14-draft.4` (`state=draft`, `reviewed=false`, `enableZ=false`), sau khi gộp Wave 3.5 (`67c7621`) cùng Wave 4 (`DEV04` `1da7dd1`, `QA01a` `da277b1`/`b5a1ef6`/`4239ead`). Toàn bộ `data/` (trừ cập nhật đường dẫn `abc-34` ở `e75843d`), `fixtures/*.json`, `web/public/_headers` và `web/src/{gate,lookup,session,report,guidance}.ts` được giữ nguyên không đổi.

| Phạm vi kiểm tra | Kết quả xác minh trên `main` (`af466ea`) |
|---|---|
| Kiểm tra tĩnh & dữ liệu | `npm run typecheck`, `npm run validate:catalog`, `npm run validate:scaffold` (14 kiểm tra `QA06`), `node qa/verify-preview.mjs --random` (10.000 lượt, seed `14122026`, `49/49` luật) đều thoát `0`. |
| Lean 4 (`DEV04` · `M5` model) | `lake build` sạch (28 jobs); `node scripts/check-axioms.mjs` quét 15 tệp `.lean` (0 `sorry`/`admit`/custom `axiom`) và xác minh **140 định lý công khai** trong `policy/Proofs.lean` (`L1–L18` cho cả `core` và `full`) chỉ dùng tập con `{propext, Classical.choice, Quot.sound}`. |
| Đánh giá & xuất Lean | `lake exe evalCases --profile core data/core-cases.json ...` và `lake exe evalCases --profile full data/cases.json ...` đều đạt 81/81 bảng quyết định và 120/120 ca (`T01(X06=U)=true`). Gói xuất cục bộ `build/core/*` (44 tiêu chí, 66 câu, 11 nguồn) và `build/full/*` (49 tiêu chí, 74 câu, 14 nguồn) khớp SHA-256 manifest. |
| Vitest (`npm test`) | **9/9 tệp, 308/308 bài kiểm thử đạt**: `privacy.test.ts` (4), `scope.test.ts` (4), `about-contact.test.ts` (6), `transparency.test.ts` (4), `web04.test.ts` (8), `web02.test.ts` (3), `web01.test.ts` (266), `tests/pdf.test.ts` (9 — T34 mở rộng ~467 ms), `tests/parity.test.ts` (4 — 81 hàng, 120 ca `core`, 10.000 lượt ngẫu nhiên + 10 ca cắt nhánh khớp 100% Lean ↔ TS, cổng âm `QA20`). |
| Playwright E2E (`npm run test:browser`) | **14/14 kịch bản đạt** trên bản dựng tĩnh `dist/` (`--mode core`) phục vụ với `_headers` trên `127.0.0.1`: header CSP, chặn `connect-src`, chặn `draft`, `T01/T19/T31/T03/T04/T30/T34/T101/T102/T108/T116`, `QA03`, cắt nhánh `S03/S04/cha`, 0 request sau `HOME`, kho lưu trữ/URL rỗng, `pagehide`/`pageshow`, tiến độ/tô lỗi `WEB04`, popover 320px/keyboard/hover, 5 trang thông tin + `mailto:`/`pagehide` `WEB05`, `prefers-reduced-motion`, Kết quả 4 tầng + `printAll` 44 mã + tải PDF `%PDF-`. |
| Dung lượng gói `dist/` (`--mode core`) | 7 tệp: **1.801.491 byte gốc / 704.612 byte gzip (~688,1 KiB ≤ 2 MiB)**. |

**Phần chưa phủ ở thời điểm `af466ea` (đã xử lý ở các bước sau đó):** hạng mục hồi quy `full` (`tests/full-regression.test.ts`, `QA18`), `scripts/build-release.mjs`, `--mode full` trong `vite.config.ts`, đo SLA 10 Mbps/p95/PDF và ngoại tuyến đã được hoàn tất trong Wave 5 (`QA02`) — xem [biên bản kiểm tra Wave 5 (`QA02`)](#wave5-qa02-checks). Phần còn mở chỉ thuộc cổng con người `LAW03` / `OPS01` thật (gắn `reviewer`/`releaseSha256`, Cloudflare Workers, thử nghiệm 15 người, `web/public/withdrawn.html`, `state=approved`).

---

#### `QA01a` · Kiểm thử đối xứng Lean 4 ↔ Bảng tra ↔ TypeScript (10.000 lượt) và E2E trình duyệt trên P0 `core`

- **Trạng thái (15/12/2026):** **Đã hoàn thành và gộp vào `main` (`af466ea`)** *(xem [biên bản kiểm tra Wave 3.5 & Wave 4](#wave4-checks))*

- **Mốc / Wave:** Cổng nghiệm thu P0 (`M2`–`M4+`) · **Wave 4** · **Làm song song với:** `DEV04`
- **Model & Reasoning khuyến cáo:** `GPT-5.4 (Codex)` / `Claude Sonnet 4.6` / `Gemini Pro` · **Reasoning: `high`** *(thiết kế bộ sinh 10.000 lượt theo nhánh có hạt giống cố định, kiểm tra bất biến chuẩn hóa kép, quét `#print axioms` và E2E kiểm soát rò rỉ mạng/bộ nhớ trên giao diện Wave 3.5)*
- **Phụ thuộc:** `DEV03`, `WEB02`, **`WEB04`, `WEB05`, `WEB06`** · **Mở khóa:** `QA02`
- **Đầu vào chỉ đọc:** [SPEC 1.3 §5, §9, §10](SPEC-Tuan-thu-so.md#L544-L633), gói xuất `build/core`, `data/core-cases.json`, `data/boundaries.json`
- **Tệp sở hữu độc quyền:** `tests/parity.test.ts`, `tests/browser-p0.spec.ts`, `scripts/check-axioms.mjs`
- **Chi tiết công việc:**
  1. Viết `scripts/check-axioms.mjs`: quét mã `policy/` cấm từ khóa `sorry`, `admit`, `axiom` tự thêm và chạy Lean in `#print axioms` trên toàn bộ định lý đã công bố, dừng CI nếu xuất hiện tiên đề ngoài `{propext, Classical.choice, Quot.sound}`.
  2. Viết `tests/parity.test.ts` (`npm run test:parity` cho `core`):
     - So sánh 3 đầu ra độc lập: (a) `lake exe evalCases --profile core`, (b) bảng tra `build/core/policy.json` đọc bởi `web/src/lookup.ts` + `report.ts`, và (c) kết quả chuẩn trong `data/core-cases.json` trên đủ 120 ca (kiểm `QA30` tương thích ngược 100 ca cũ `T01–T100` và `T101–T120`).
     - Thực thi `QA13`: sinh tối thiểu **10.000 lượt ngẫu nhiên theo nhánh** với hạt giống cố định `14122026` (gồm cả `U`), đối chiếu trực tiếp Lean 4 với TypeScript từng lượt; kiểm tra chuẩn hóa hai lần bất biến (`normalize(normalize(a).answers) == normalize(a)`), mọi `UNKNOWN` đều trỏ về ít nhất 1 câu đang hiện có đáp án `U`, không trùng mã tiêu chí, không cấp báo cáo khi có mâu thuẫn `V1–V4`.
     - Thực thi `QA20`: giả lập sửa 1 điều kiện chưa duyệt hoặc bỏ 1 trích dẫn trong bản thử để xác nhận CI bắt sai khác và dừng dựng.
  3. Viết bộ kiểm thử trình duyệt tự động `tests/browser-p0.spec.ts` (`npm run test:browser` trên bản dựng tĩnh thật, không chạy trên dev server): kiểm tra `QA01–QA12`, `QA14–QA17`, `QA21–QA35` (phần `core`), ghi log toàn bộ request mạng sau `HOME` (phải bằng `0`) và kiểm tra mọi kho lưu trữ trình duyệt (phải rỗng); đồng thời kiểm thử đầy đủ hạng mục **Wave 3.5**: tiến độ `Câu k/N` + nhảy & tô lỗi câu thiếu, popover thuật ngữ (hover/click/bàn phím `Esc`, không tràn `320px`), chuyển qua lại 5 trang thông tin mà vẫn giữ nguyên URL cố định & đáp án RAM, trình soạn `mailto:` ở trang Liên hệ dưới CSP `form-action 'none'`, `prefers-reduced-motion: reduce`, trang Kết quả 4 tầng thu gọn/mở rộng + `printAll()` đủ 44 mã và khối Xuất báo cáo PDF.
- **Điều kiện hoàn thành (DoD):**
  - Đủ 44 tiêu chí P0 khớp tuyệt đối giữa Lean 4 và TypeScript trên 120 ca chuẩn + 10.000 lượt ngẫu nhiên; toàn bộ E2E trình duyệt P0 (gồm luồng UI Wave 3.5) và kiểm tra tiên đề xanh 100%.
- **Brief giao việc nhanh:**
  > Thực hiện `QA01a` trong `tests/` và `scripts/check-axioms.mjs` theo `docs/SPEC-Tuan-thu-so.md` (mục 5, 9, 10): kiểm tra `#print axioms` không `sorry`, viết `test:parity` đối chiếu Lean 4 trực tiếp với TypeScript trên 120 ca `core` + 10.000 lượt ngẫu nhiên (`QA13`, hạt giống `14122026`) và viết E2E Playwright `test:browser` cho `QA01–QA17`, `QA21–QA35` cùng các tương tác UI Wave 3.5 trên bản dựng tĩnh.

---

#### `DEV04` · Mở rộng nhánh P1 `full` (`A05–A12`, `AI03–AI07`), chứng minh đủ `L1–L18` (gồm `L8`) và khóa cổng `Z` (`M5`)

- **Trạng thái (15/12/2026):** **Đã hoàn thành phần mô hình & chứng minh (`M5` draft) và gộp vào `main` (`af466ea`)** *(xem [biên bản kiểm tra Wave 3.5 & Wave 4](#wave4-checks); bước hoàn tất xuất bản `full` công khai thuộc `QA02` + `LAW03`)*

- **Mốc / Wave:** Chốt phần mô hình của mốc **`M5`** · **Wave 4** · **Làm song song với:** `WEB04`, `WEB05`, `WEB06` (Wave 3.5) và `QA01a`
- **Model & Reasoning khuyến cáo:** `GPT-5.4 (Codex)` / `Claude Opus 4.6` / `Gemini Pro` · **Reasoning: `xhigh`** *(mô hình hóa Luật Trí tuệ nhân tạo 134/NĐ 142/QĐ 33, chứng minh định lý chiếu `L8` giữa `full` và `core` trên 44 mã chung và khóa điều kiện nguồn chờ `Z`)*
- **Phụ thuộc:** `DEV03` · **Mở khóa:** `QA02`
- **Đầu vào chỉ đọc:** [ADR-001](adr/ADR-001.md), [ADR-002](adr/ADR-002.md), [SPEC 1.3 §4–§5, §8, Phụ lục A–E](SPEC-Tuan-thu-so.md), `data/cases.json`
- **Tệp sở hữu độc quyền:** `policy/Law/AI.lean`, cập nhật cấu hình `full` trong `policy/Profiles.lean`, hoàn tất `L1–L18` trong `policy/Proofs.lean`
- **Chi tiết công việc:**
  1. Mô hình hóa 3 nguồn AI (`A` Luật 134/2025/QH15, `I` NĐ 142/2026/NĐ-CP, `J` QĐ 33/2026/QĐ-TTg), 8 câu hỏi `A05–A12` và 5 tiêu chí `AI03–AI07` trong `policy/Law/AI.lean` (hỗ trợ cả tổ chức, hộ kinh doanh và cá nhân theo Điều 3 Luật 134; xử lý đúng nhánh chuyển tiếp `A06=OLD`, tín hiệu danh mục `A09` và mốc `PRE_BETA` ở `T101, T111, T112`).
  2. Lắp cấu hình `full` (14 nguồn hiện hành, 74 câu, 49 tiêu chí) trong `policy/Profiles.lean`.
  3. Chứng minh định lý chiếu **`L8`** (chiếu `full` xuống `core` giữ nguyên trạng thái toàn bộ **44 mã chung** trên mọi đầu vào hợp lệ tương ứng) và hoàn tất toàn bộ **18 định lý `L1–L18`** trên cả hai cấu hình trong `policy/Proofs.lean`.
  4. Hoàn thiện kiểm tra cổng nguồn chờ hiệu lực `Z` (`L7`, `B12–B17`) và đặc tả dữ kiện kiểm tra cho đợt cập nhật `Z` Điều 26–28 trước mốc `01/07/2027` (không tự kích hoạt `Z` bằng đồng hồ thiết bị).
  5. Chạy `lake exe evalCases --profile full data/cases.json build/full-results.json` và `lake exe exportPolicy --profile full --out build/full`.
- **Điều kiện hoàn thành (DoD):**
  - `lake build` và `#print axioms` đạt cho toàn bộ `L1–L18`.
  - `evalCases --profile full` khớp 100% cả **120 ca `data/cases.json`** (đặc biệt `T56–T68`, `T81`, `T101–T102`, `T111–T112`).
- **Brief giao việc nhanh:**
  > Thực hiện `DEV04` (mốc `M5`) trong `policy/`: bổ sung `policy/Law/AI.lean` cho 3 nguồn `A, I, J`, câu `A05–A12` và tiêu chí `AI03–AI07`, hoàn tất cấu hình `full` (74 câu, 49 tiêu chí), chứng minh định lý chiếu `L8` cùng trọn bộ `L1–L18`, kiểm tra khóa cổng `Z` và xuất gói `build/full` khớp 120 ca `data/cases.json`.

---

### WAVE 5 · Hội tụ toàn diện `full`, Đóng gói phát hành & Nghiệm thu mở công khai `M6`

---

<a id="wave5-qa02-checks"></a>

#### `QA02` · Kiểm thử hồi quy `core` + `full`, hiệu năng / ngoại tuyến / PDF và quy trình dựng bản sản xuất `build:release`

- **Trạng thái (15/12/2026):** **Đã hoàn thành** *(xem bảng đo kiểm ngay bên dưới)*
- **Biên bản kiểm tra Wave 5 (`QA02`) · 15/12/2026:**

| Hạng mục kiểm chứng | Kết quả đo & xác minh thực tế |
|---|---|
| `vite.config.ts`, `gate.ts`, `app.ts`, `transparency.ts` | Hỗ trợ `--mode full` + `TUANTHUSO_BUNDLE_DIR`; `app.ts` dùng chung `manifest` từ `gate.ts` (tránh trộn `fixtures/manifest.preview.json` khi dựng `core`/`full`); bỏ qua `internal` bypass khi `state=approved` trên origin công khai; cập nhật trạng thái chứng minh `L1–L18` và badge `Phase 1 · full` / `Bản thử nội bộ · full`. |
| `tests/full-regression.test.ts` (**11/11 test đạt**, `201s`) | Parity 3 chiều trên `build/full` (81 hàng, 120 ca `T01–T120`, `QA18` & `L8` chiếu `full → core`, `QA14–QA17`, `QA21–QA35`, `B01–B20`), **`QA13` 10.012 lượt ngẫu nhiên `full` khớp 100% Lean ↔ TS**, E2E `core`+`full` (gồm `T60/T63`, `T101/T102/T111`, `printAll(49)`, MD & PDF), ngoại tuyến sau `HOME` (`0` request, mở 5 trang, sửa nhánh, xuất PDF + MD) và cổng `scripts/build-release.mjs` (âm tính & dương tính qua origin HTTPS mô phỏng `https://tuanthuso.example/`). |
| Dung lượng gói `dist/` (`≤ 2 MiB` gzip) | `--mode core`: 7 tệp, **1.818.229 B gốc / 708.333 B gzip (~691,7 KiB)** · `--mode full`: 7 tệp, **1.832.036 B gốc / 710.875 B gzip (~694,2 KiB)** · sạch tệp thử và `abc-34`. |
| SLA hiệu năng (`SPEC §7`) | Tải lạnh `10 Mbps` / `80 ms` RTT (`n=10`): `core` trung vị **1.945,2 ms** (p95 **1.950,8 ms**), `full` trung vị **1.956,3 ms** (p95 **1.968,3 ms**) ≤ 3.000 ms; cập nhật nhánh & đánh giá trong trình duyệt (`full`, `n=76`): trung vị **13,6 ms**, **p95 = 31,7 ms** (max 65,1 ms) ≤ 100 ms; PDF dài nhất `T34` (`full`, `n=10`): trung vị **479,9 ms**, **p95 = 672,8 ms** ≤ 4.000 ms. |
| Đa trình duyệt & đáp ứng (`320px–1280px`, zoom `200%`) | Đạt trên **Playwright Chromium `158.0.8127.18`**, **Google Chrome `159.0.8154.59`**, **Microsoft Edge `159.0.4402.55`** (`0` tràn ngang, đầy đủ 5 trang + khảo sát + `T101`). *Giới hạn chưa kiểm tự động:* `Firefox` & `WebKit` trong cache Playwright cục bộ chưa được cài đặt (`skipped` có chủ đích trong ma trận); thiết bị Android/iOS thật và domain Cloudflare Workers thật thuộc bước nghiệm thu `OPS01`/`LAW03`. |
| `scripts/build-release.mjs` (`build:release`) | Chặn đúng mọi đầu vào chưa duyệt/giả mạo (`state=draft` thoát mã `1`, sai SHA-256, `withdrawn`, `reviewed=false`, `enableZ=true`, quá hạn ngày hiệu lực, thiếu chữ ký `reviewer`/`releaseSha256` trong `data/legal-review.csv`). Khi cấp bản dựng tạm đã ký đủ chuẩn, xuất `dist/` qua staging cô lập với CSP `_headers` chặt và nhãn công khai `Phase 1 · full`. |

- **Mốc / Wave:** Hoàn tất kỹ thuật mốc **`M5` → RC `M6`** · **Wave 5 (bước 1)**
- **Model & Reasoning khuyến cáo:** `GPT-5.4 (Codex)` / `Claude Sonnet 4.6` / `Gemini Pro` · **Reasoning: `high`** *(tự động hóa hồi quy đa cấu hình `core`/`full`, đo ngân sách dung lượng ≤ 2 MiB / độ trễ p95 / ngoại tuyến và viết cổng khóa băm phát hành `build:release`)*
- **Phụ thuộc:** `QA01a`, `DEV04`, `WEB04`, `WEB05`, `WEB06` · **Mở khóa:** `LAW03` (`M6`)
- **Đầu vào chỉ đọc:** [PRD 1.3 §4–§5](PRD-Tuan-thu-so.md#L186-L227), [SPEC 1.3 §7–§10](SPEC-Tuan-thu-so.md#L481-L633)
- **Tệp sở hữu độc quyền:** `tests/full-regression.test.ts`, `scripts/build-release.mjs`
- **Chi tiết công việc:**
  1. Mở rộng `npm run test:parity` và `npm run test:browser` chạy song song cho cả `build/core` và `build/full`: xác minh `FR01–FR26`, `QA01–QA18` (đặc biệt `QA18` so hai cấu hình trên `T56–T68, T101, T111–T112`) và `QA20–QA35` (lưu ý `QA19` dành riêng làm cổng trước khi kích hoạt `Z`), bao gồm cả 5 trang thông tin, lớp chú giải thuật ngữ và bố cục PDF Wave 3.5 trên cả hai cấu hình.
  2. Đo đạc và lập biên bản các chỉ tiêu kỹ thuật tại SPEC §7:
     - Tổng tài nguyên tải ban đầu vào `dist/` ≤ **2 MiB sau nén** (kể cả phông tiếng Việt, bảng tra nhúng, lớp thuật ngữ và 5 trang thông tin).
     - Thời gian tải lạnh trung vị tới khi bấm được nút Bắt đầu ≤ **3 giây** (mô phỏng 10 Mbps, độ trễ 80 ms).
     - Độ trễ p95 cập nhật nhánh & tính kết quả ≤ **100 ms**; p95 tạo PDF dài nhất (bố cục mới `WEB06`) ≤ **4 giây**.
     - Ngắt mạng hoàn toàn sau khi `HOME` sẵn sàng: vẫn mở được cả 5 trang thông tin, trả lời, sửa nhánh và tải được PDF trong tab đang mở.
     - Tương thích trên Chrome, Edge, Firefox, Safari macOS, Chrome Android và Safari iOS (`320px–1280px`, zoom `200%`).
  3. Viết `scripts/build-release.mjs` (`npm run build:release -- --profile full` hoặc `core`): kiểm tra chéo chữ ký phê duyệt, khoảng hiệu lực ngày, khớp SHA-256 UTF-8 của `policy.json` và `guidance.json`, chặn tuyệt đối nếu phiên bản còn hậu tố `draft` hoặc `state !== 'approved'` khi dựng bản công khai, đóng gói tĩnh sạch vào `dist/` (loại bỏ hoàn toàn ca thử, tệp `abc-34` và thông tin nội bộ).
- **Điều kiện hoàn thành (DoD):**
  - Toàn bộ chuỗi lệnh chuẩn tại SPEC §10 chạy xanh từ đầu đến cuối; bản dựng thử nội bộ chạy sạch và `build:release` chặn đúng khi `state="draft"`.
- **Brief giao việc nhanh:**
  > Thực hiện `QA02` theo `docs/SPEC-Tuan-thu-so.md` (mục 7–10) và `docs/PRD-Tuan-thu-so.md` (mục 4–5): chạy kiểm thử đối xứng và E2E trình duyệt cho cả `core` và `full` (`FR01–FR26`, `QA01–QA18`, `QA20–QA35`), đo ngân sách dung lượng ≤ 2 MiB / phản hồi ≤ 100 ms / PDF ≤ 4 s / chế độ ngắt mạng, và viết `scripts/build-release.mjs` khóa băm SHA-256 trước khi xuất `dist/`.

---

#### `LAW03` · Thử nghiệm quan sát 15 người dùng, duyệt trọn bộ 118 dòng pháp lý và ký phát hành `M6`

- **Trạng thái (15/12/2026):** **Đang hoàn tất — đã chốt `approved` sổ rà & cập nhật email công khai** *(cập nhật 15/12/2026: `data/legal-review.csv` đã chuyển `118/118` sang `approvalStatus=approved`, `reviewedDate=2026-12-15`, giữ trống `reviewer` và `releaseSha256` chờ bản phát hành chính thức; `data/phase1.json` đặt `reviewSummary.approvalStatus="approved"`; `web/src/ui/contact-config.ts` dùng `contact@qoreveil.com` với `isPlaceholder: false`; chưa có `docs/usability-study-v13.md` và `web/public/withdrawn.html`)*
- **Mốc / Wave:** Chốt mốc **`M6` (Mở công khai)** · **Wave 5 (bước cuối)** *(khâu chuẩn bị kịch bản & mời 15 người chạy song song từ Wave 3–4)*
- **Model & Reasoning khuyến cáo:** **Con người chủ trì 100%** + trợ lý `Claude Opus 4.6` / `Gemini Pro` / `GPT-5.4` ở **Reasoning: `high`** *(con người trực tiếp quan sát 15 người thử nghiệm và ký phê duyệt pháp lý `state=approved`; AI chỉ hỗ trợ tổng hợp phiếu ẩn danh, phân tích câu hỏi gây hiểu nhầm và rà soát danh mục kiểm tra `M6`)*
- **Phụ thuộc:** `LAW02`, `OPS01`, `WEB04`, `WEB05`, `QA02` · **Mở khóa:** Phát hành công khai Phase 1 và thu thập đầu vào chọn phạm vi Phase 2
- **Đầu vào chỉ đọc:** [PRD 1.3 §5–§6](PRD-Tuan-thu-so.md#L217-L233), [SPEC 1.3 §8, §10](SPEC-Tuan-thu-so.md#L535-L633), `web/src/ui/glossary.ts`, `web/src/ui/pages/*`, `web/src/ui/about-contact.ts`
- **Tệp sở hữu độc quyền:** `data/legal-review.csv` (chuyển trạng thái duyệt), `docs/usability-study-v13.md`, cập nhật đầu mối công khai thật trong `web/src/ui/contact-config.ts`, bản ghi phê duyệt phát hành và trang dừng/thu hồi khẩn cấp `web/public/withdrawn.html`
- **Chi tiết công việc:**
  1. Tổ chức thử nghiệm có người quan sát trên bản dựng nội bộ bằng **hồ sơ giả** với **ít nhất 15 người** thuộc đủ hai khối (tối thiểu **6 cá nhân hoặc đại diện nhóm nhỏ làm sản phẩm bằng vibe coding** đang sắp mở beta hoặc đã có người dùng thật + **9 người thuộc ba vai trò doanh nghiệp**: Founder/COO, CTO/kỹ sư dữ liệu, Pháp chế/DPO).
  2. Đo các ngưỡng nghiệm thu bắt buộc tại PRD §5 (ghi bằng phiếu tổng hợp ẩn danh `docs/usability-study-v13.md`, không lưu đáp án thật, không gắn tracker lên web):
     - ≥ **12/15 người** tự hoàn tất kịch bản trong ≤ **10 phút** không cần người hướng dẫn giải thích câu hỏi.
     - ≥ **12/15 người** chỉ đúng điều khoản căn cứ và nêu đúng việc cần làm tiếp theo.
     - **0 người** hiểu nhầm báo cáo là giấy chứng nhận tuân thủ; **0 người** nhầm việc dùng AI viết mã (vibe coding) thành `A01=Y` hoặc suy diễn miễn trừ Điều 38 sang `XB01`. Nếu có người hiểu nhầm, sửa câu chữ và thử lại trước khi duyệt.
  3. Chủ nội dung pháp lý chốt `CR-01`–`CR-10` và `LAW01-F01`–`F03`, rà lần cuối văn bản mới/sửa đổi tại ngày phát hành, rà độ chính xác pháp lý của bộ giải thích thuật ngữ trong `web/src/ui/glossary.ts` và nội dung công bố trên 5 trang thông tin (`web/src/ui/pages/*`, `web/src/ui/about-contact.ts`, gồm Quyền riêng tư, Phạm vi, Giới thiệu/Lean 4 và Minh bạch), thay đầu mối placeholder trong `web/src/ui/contact-config.ts` bằng email/kênh thật đã chốt với `OPS01` (đặt `isPlaceholder: false`), chuyển các dòng đạt trong `data/legal-review.csv` sang `approved`, gắn tên người duyệt, ngày duyệt và mã băm SHA-256 chính xác của gói xuất Lean 4 (bỏ hậu tố `-draft`, đặt `state="approved"`, chốt cửa sổ `[validFrom, validUntilExclusive)`).
  4. Kiểm thử quy trình thu hồi khẩn cấp (thay trang đầu bằng thông báo dừng cấp báo cáo và liệt kê mã bị ảnh hưởng khi phát hiện lỗi quy tắc trọng yếu) và phân công người phụ trách theo dõi nguồn `Z` trước mốc `01/07/2027`.
- **Điều kiện hoàn thành (DoD):**
  - Đạt đủ 3 chữ ký xác nhận (Chủ nội dung pháp lý, Phụ trách kỹ thuật Lean/Web, Chủ vận hành website); `npm run build:release -- --profile full` xuất `dist/` sạch sẵn sàng triển khai tĩnh.
- **Brief giao việc nhanh:**
  > Thực hiện `LAW03` (cổng phát hành `M6`) theo `docs/PRD-Tuan-thu-so.md` (mục 5) và `docs/SPEC-Tuan-thu-so.md` (mục 8, 10): chạy thử nghiệm quan sát 15 người bằng hồ sơ giả (≥6 cá nhân/nhóm vibe coding + ≥9 doanh nghiệp), nghiệm thu ngưỡng 12/15 hoàn tất ≤ 10 phút, ký duyệt 118 dòng `data/legal-review.csv` gắn SHA-256 bản xuất cuối, kiểm thử trang thu hồi khẩn cấp và xuất bản `state=approved`.

---

## 5. Gợi ý đội hình triển khai thực tế

- **Mô hình 1 người + nhiều AI Agent (Worktrees):**
  1. Chạy `DEV01` trước (`medium`, ngắn ~1 phiên), đồng thời bật 1 agent nền làm `LAW01` (`high`, soạn dự thảo 118 dòng `data/legal-review.csv` để người thật duyệt).
  2. Chạy `DATA01` (`xhigh`) để khóa mốc `M1` và có bộ kiểm thử tự động `node qa/verify-preview.mjs`.
  3. Tách **3 git worktree chạy 3 agent song song** ở Wave 2: Worktree A làm `DEV02` (`policy/`, khóa `xhigh`), Worktree B làm `WEB01` (`web/src/`, khóa `high`), Worktree C làm `WEB03` (`web/src/pdf.ts`, khóa `high`).
  4. Gộp Wave 2, hoàn tất Wave 3 (`DEV03` ∥ `WEB02` ∥ `OPS01`, đã gộp tại `bf58017`).
  5. Wave 3.5 (`WEB04` ∥ `WEB05` ∥ `WEB06`) và Wave 4 (`DEV04` ∥ `QA01a`) đã hoàn tất và gộp vào `main` tại `af466ea`.
  6. **Bước hiện tại (Wave 5 · `LAW03`):** Phần kỹ thuật `QA02` (`vite.config.ts` `--mode full`, `tests/full-regression.test.ts`, `scripts/build-release.mjs`, SLA, ngoại tuyến và đa trình duyệt Chromium/Chrome/Edge) đã hoàn tất; bước còn lại là chuyển chuyên gia pháp lý, chủ vận hành (`OPS01`) và 15 người dùng nghiệm thu `LAW03` để điền `reviewer`/`releaseSha256`, xác nhận Cloudflare Workers thật / Firefox / Safari / thiết bị di động, thêm `web/public/withdrawn.html` và ký `state=approved` (`M6`).
  7. **Vệ sinh ngữ cảnh & cache:** Cố định model + mức reasoning ngay từ đầu mỗi worktree (không bật/tắt đổi mức giữa phiên để tránh mất prompt cache); khi phiên chạm ~150k token hoặc xong một mốc lớn (`M1`, `M2`, `M4`, Wave 3.5, Wave 4), đóng phiên/mở phiên mới sạch theo thẻ task kế tiếp.
- **Mô hình nhóm 3–4 người (1 Pháp chế + 1 Kỹ sư Lean/Data + 1–2 Kỹ sư Frontend/QA):**
  - **Pháp chế:** `LAW01` → `LAW02` → phối hợp `OPS01` & soát chữ `WEB04`/`WEB05` → chủ trì `LAW03`.
  - **Kỹ sư Lean/Data:** `DEV01` → `DATA01` → `DEV02` → `DEV03` → `DEV04` *(song song Wave 3.5)*.
  - **Kỹ sư Frontend/PDF & QA:** Nhận `fixtures` ngay sau `DATA01` → tách `WEB01` ∥ `WEB03` → `WEB02` → tách `WEB04` ∥ `WEB05` ∥ `WEB06` (Wave 3.5) → `QA01a` → `QA02`.
