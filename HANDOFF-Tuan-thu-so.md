# HANDOFF · Kế hoạch bàn giao triển khai Tự đánh giá tuân thủ số (Phiên bản 1.3)

**Ngày lập:** 14/12/2026 · **Commit cơ sở:** `1266e14` (`main`) · **Cập nhật 14/12/2026** · Wave 3 đã kiểm tra nội bộ trên cây làm việc từ `2a7dd1d`.

**Đồng bộ với:** [ADR-001](ADR-001.md) · [ADR-002](ADR-002.md) · [PRD 1.3](PRD-Tuan-thu-so.md) · [SPEC 1.3](SPEC-Tuan-thu-so.md)  
**Gói mục tiêu:** `vn-2026.12.14-draft.4` (`schemaVersion=3`, `manifestVersion=3`, `guidance` v2)

> Tài liệu này dùng để bàn giao trực tiếp cho từng kỹ sư, chuyên gia pháp lý, QA hoặc các AI coding agent chạy trên các nhánh/worktree độc lập. Mỗi task có ranh giới sở hữu tệp riêng để chạy song song không xung đột khi gộp mã, kèm điều kiện nghiệm thu đóng và brief giao việc có thể sao chép ngay.

---

## 1. Hiện trạng kho tại điểm bàn giao

### Đã hoàn thành trong kho (`1266e14`)

| Tệp hiện có | Trạng thái | Vai trò đối với đội nhận bàn giao |
|---|---|---|
| [ADR-001.md](ADR-001.md) | Đã chốt | Khóa danh mục 15 nguồn pháp lý (`D, H, Q, P, G, M, N, K, R, V, W, A, I, J, Z`), kiến trúc trình duyệt tĩnh + Lean 4 và lộ trình 2 giai đoạn. |
| [ADR-002.md](ADR-002.md) | Đã chốt | Mở rộng Phase 1 sang cá nhân, hộ kinh doanh và nhóm nhỏ làm sản phẩm bằng vibe coding (ưu tiên `PRE_BETA` và `LIVE`), bảo toàn tương thích ngược doanh nghiệp (`L16`). |
| [PRD-Tuan-thu-so.md](PRD-Tuan-thu-so.md) | Bản 1.3 (dự thảo pháp lý) | Đặc tả hành trình 7 bước, 5 chân dung người dùng, ca nghiệm thu `T01` và `T101–T104`, tiêu chí `FR01–FR26`, điều kiện mở công khai (thử nghiệm 15 người). |
| [SPEC-Tuan-thu-so.md](SPEC-Tuan-thu-so.md) | Bản 1.3 (dự thảo pháp lý) | Hợp đồng kỹ thuật đầy đủ: 74 câu (`full`) / 66 câu (`core`), 45 điều kiện dùng lại, 4 mâu thuẫn (`V1–V4`), 49 tiêu chí (`full`) / 44 tiêu chí (`core`), 13 biến thể, 8 gợi ý vận hành, 18 định lý Lean 4 (`L1–L18`), 120 ca chuẩn (`T01–T120`), 20 ca biên (`B01–B20`), `QA01–QA35`. |
| [abc-34.csv](abc-34.csv) | Đã đối chiếu | 34 mục bảng kiểm đào tạo đối chiếu với Phụ lục F của SPEC (không phát hành vào ứng dụng web, không tính vào nguồn luật). |
| [Bao-cao-mau.pdf](Bao-cao-mau.pdf) | Đã thay ở Wave 3 | Bản 1.3 có hai mẫu 49 tiêu chí, gồm `T01` và [T101 trước beta](fixtures/Bao-cao-mau-T101.pdf). |
| `graphify-out/` | Đã đồng bộ v1.3 | Đồ thị tri thức ngữ nghĩa (191 nút, 450 cạnh, 8 cụm) để tra cứu nhanh quan hệ giữa điều khoản, tiêu chí và mô-đun. |

### Hiện trạng trên `main` sau khi gộp `WEB03` và `OPS01` nội bộ

- **Đã tích hợp trên `main`:**
  - `DEV01` (gộp tại `95fb20c`): khung toolchain & schema v3, `data/decision-81.json`, `data/abc-34.json`, `qa/validate-catalog.mjs`.
  - `LAW02` (gộp tại `d58e991`): biên bản `docs/legal-notes/v13-review-findings.md` và khung sổ rà 118 dòng.
  - `LAW01` (`0532752`): `docs/legal-notes/sources-sha256.md`, `docs/legal-notes/data-transfer-cluster-review.md`, cập nhật `data/legal-review.csv` (118 dòng, đóng 9/9 `pending_law01`, giữ `approvalStatus=pending` chờ Luật sư duyệt ở `LAW03`).
  - `DATA01` (`f6ce555`, `M1` draft): `data/{catalog,phase1,guidance,cases,core-cases,boundaries}.json`, `fixtures/{policy.preview,manifest.preview,report.T01,report.T101}.json`, `qa/verify-preview.mjs` (`validate:catalog`, `validate:scaffold`, `typecheck`, `verify-preview`, `--random` 10.000 lượt đều xanh).
  - `DEV02` (`584bcb8`): lõi mô hình Lean 4, chứng minh và các lệnh xuất bảng, chạy ca kiểm thử.
  - `WEB01` (`9bd5fbe`, gộp tại `d9fd7fc`): bộ đánh giá TypeScript, khảo sát 7 bước và báo cáo nội bộ dùng gói mẫu v3.
  - `WEB03` (`e094c28`, gộp tại `dbbd12b`) gồm [trình xuất PDF cục bộ](web/src/pdf.ts), phông tiếng Việt nhúng, [CSS in dự phòng](web/src/styles/print.css) và [kiểm thử PDF](tests/pdf.test.ts).
  - `OPS01` (`f12b40f`, gộp tại `dbbd12b`) gồm phiếu tự kiểm toán, dự thảo thông báo riêng tư và cấu hình HTTP cho Cloudflare Pages. Chưa triển khai hoặc bật thống kê.
- **Wave 3 trong cây làm việc** đã hoàn tất `DEV03` và `WEB02` trên gói nội bộ. Xem [biên bản kiểm tra](#wave3-checks). Bước kế tiếp là `QA01a` và `DEV04`. Giữ `state=draft`, `reviewed=false` và `enableZ=false`.

### Trạng thái triển khai 14 Task (Cập nhật 14/12/2026)

| Task | Wave | Nhánh / Hiện trạng | Trạng thái | Ghi chú kiểm chứng & cổng chuyển tiếp |
|---|---:|---|---|---|
| **`DEV01`** | W0 | Đã gộp `main` (`95fb20c`) | **Hoàn thành** | Đạt DoD: `npm ci`, `typecheck`, `validate:scaffold` (81 hàng, `abc-34`, 14 kiểm tra `QA06`), `lake build` đều xanh. |
| **`LAW01`** | W0 | Đã commit `main` (`0532752`) | **Hoàn thành (chờ duyệt `LAW03`)** | Đạt DoD: kiểm chứng HTTP 200 cho 15/15 nguồn Phụ lục A + 6 đường dẫn bổ sung, khóa SHA-256 14/14 PDF gốc + ảnh chụp HTML `Z` tại `docs/legal-notes/sources-sha256.md`; biên bản giao thoa cụm `XB01, DL06, DL07, AN03` (+ `DL03`, `Z`) tại `docs/legal-notes/data-transfer-cluster-review.md` (`LAW01-F01`–`F03`); cập nhật 19 dòng `LAW01` và đóng 9/9 `pending_law01` trong `data/legal-review.csv` (`80` `verified_pass`, `16` `pass_with_note`, `21` `change_requested`, `0` `pending_law01`, `1` `pending_z_text`; `118/118` giữ `approvalStatus=pending`). |
| **`LAW02`** | W1–2 | Đã gộp `main` (`d58e991`) | **Hoàn thành rà (chờ cổng duyệt người)** | Đã rà 14 văn bản gốc và lập 10 phiếu `CR-01`–`CR-10` trong `docs/legal-notes/v13-review-findings.md` (đồng bộ 118 dòng `data/legal-review.csv` cùng `LAW01`). Cần Luật sư / Chủ sản phẩm chốt `CR-01`–`CR-10` và ghi nhận `LAW01-F01`–`F03` trước `DEV03`/`WEB02`/`M5`. |
| **`DATA01`** | W1 | Đã commit `main` (`f6ce555`) | **Hoàn thành (`M1` draft)** | Đạt DoD: đủ 11 tệp đúng phạm vi (`catalog`: 15 nguồn, 45 điều kiện, 74 câu, 4 mâu thuẫn, 49 tiêu chí; `guidance` v2: 4 flows, 13 biến thể, 2 dossiers, 8 tips; 120 ca `full` + `core`: 113 `REPORT` / 5 `CONFLICT` / 1 `OUT` / 1 `UNSURE`; 20 ca biên `B01–B20`; `T01`/`T101`/`T102`/`T108` khớp đặc tả). `npm run validate:catalog`, `npm run validate:scaffold`, `npm run typecheck`, `node qa/verify-preview.mjs` và `--random` (10.000 lượt, seed `14122026`, `49/49` luật) đều thoát `0`. Giữ `state="draft"`, `reviewed=false`; `CR-02` (`Mẫu số 01b`) và ghi chú 24h/6h ở `AN05` đã đưa vào dữ liệu, còn `CR-01`/`CR-03`/`CR-04`/`LAW01-F01`–`F03` chưa áp hết (chốt ở Wave 3 trước `M5`). |
| **`DEV02`** | W2 | Đã commit trên `main` (`584bcb8`) | **Đã tích hợp mã** | Lõi Lean 4, chứng minh và các lệnh xuất bảng, chạy ca kiểm thử đã có trong kho. |
| **`WEB01`** | W2 | Đã gộp `main` (`d9fd7fc`) | **Hoàn thành** | Đạt 120 ca `full`, 120 ca `core`, 20 ca `B01–B20` và 81 hàng quyết định. Báo cáo `T01` và `T101` khớp toàn bộ. Các luồng trình duyệt bắt buộc và `QA03` đã đạt. |
| **`WEB03`** | W2 | Đã gộp `main` (`dbbd12b`) | **Hoàn thành mô-đun** | Đã kiểm tra PDF, phông và CSS in trên bản thử. Đã ghép nút tải, quản lý URL và xuất mẫu ở `WEB02`. |
| **`OPS01`** | W3 | Đã gộp `main` (`dbbd12b`) | **Hoàn thành phạm vi nội bộ** | [Phiếu kiểm kê](docs/website-self-audit.md), [thông báo](docs/privacy-notice-draft.md) và [header](web/public/_headers). Chờ xác nhận domain, log và đầu mối trên Cloudflare Pages trước phát hành. |
| **`WEB02`** | W3 | Cây làm việc `main` | **Hoàn thành nội bộ M3–M4** | Đã ghép guidance v2, xuất và in PDF, hủy phiên, kiểm tra bàn phím và màn hình hẹp. Đã xuất hai mẫu 1.3. |
| **`DEV03`** | W3 | Cây làm việc `main` | **Hoàn thành M2** | Lean xuất 66 câu, 4 mâu thuẫn, 44 tiêu chí, 11 nguồn và 5 ánh xạ. Đạt 120 ca `core` và kiểm tra tiên đề. |
| **`QA01a`–`LAW03`** | W4–5 | Chưa tích hợp | **Theo cổng của từng task** | Có thể bắt đầu `QA01a` và `DEV04`. |

### 10 bất biến bắt buộc cho mọi thành viên / Agent nhận task

1. **Một nguồn sự thật cho logic:** Sau bước khởi tạo từ `data/catalog.json`, mọi quy tắc pháp lý định nghĩa duy nhất trong Lean 4 (`policy/`). Tuyệt đối không viết lại điều kiện luật bằng `if/else` theo mã tiêu chí hay tên nhà cung cấp trong TypeScript (`web/src/lookup.ts`).
2. **Ngôn ngữ biểu thức đóng (6 dạng):** Chỉ dùng `true/false`, `in`, `ref`, `not`, `all`, `any` trên logic 3 giá trị Kleene (`F=0, T=1, U=2`) và bảng quyết định 81 hàng (`27*scope + 9*exempt + 3*review + check`). Không `eval`, không biểu thức tự do.
3. **Thứ tự mảng là thứ tự phụ thuộc (DAG tiến):** Câu hỏi hiển thị đúng theo thứ tự mảng trong `data/catalog.json`, không sắp xếp lại theo chữ cái/số ID (`A13–A14` nằm trước `A05–A12`; `AI08` nằm ngay sau `AI02` để giữ nhánh `core`).
4. **Cắt sạch dữ liệu nhánh ẩn:** Khi `S01 ≠ Y` hoặc khi sửa câu cha (kể cả `S03`, `S04`) làm `when` của câu con không còn là `T`, phải xóa ngay đáp án câu con khỏi trạng thái phiên và hủy báo cáo/Blob PDF cũ.
5. **Tương thích ngược doanh nghiệp (`L16`):** Với mọi đầu vào hợp lệ có `S03=ORG` và `S04=LIVE`, kết quả 48 tiêu chí bản 1.2 (43 ở `core`), `firstThree` và `sanctionRefs` phải giữ nguyên 100%, đồng thời `AN07=NA`.
6. **Ranh giới chủ thể (`L17`):** `S03=INDIV` luôn cho `relief=F`, `employeeOnly=F`, chuyển `HS02` (khi `controller`) và `HS04` (khi `personal`) sang `REVIEW`. `S03=HOUSEHOLD` hưởng `relief` khi và chỉ khi `¬excluded`, nhưng **không bao giờ** miễn `XB01`. Với `S03 ∈ {HOUSEHOLD, INDIV}`, `AN01–AN06=NA`, `HT01–HT02=NA`, `N01=Y → AN07=REVIEW`, `H01=Y → HT03=REVIEW`.
7. **Ranh giới sắp mở beta (`L18` và `L9`)** · Khi `S04=PRE_BETA` hoặc `S04=U`, đặt `sanctionRefs=[]`, ẩn `A13–A14` và `N08`, giữ các `GAP` cần xử lý trước ra mắt. Với `AI08` khi `personalAI=T` và `AN05` khi `S03=ORG, N01=Y, N07=Y`, trả `REVIEW` ở `PRE_BETA` và `UNKNOWN` với câu gốc `S04` ở `U` theo SPEC §4 và `T116`.
8. **Tách trình bày khỏi suy luận (`L15`):** `flowKind`, 13 `variants` và 8 `operationalTips` (gồm 4 mục `TIP_VC_*`) trong `data/guidance.json` không được làm thay đổi bất kỳ trạng thái, số đếm, thứ tự ưu tiên hay liên kết chế tài nào.
9. **100% cục bộ trong RAM trình duyệt:** Không gọi mạng sau khi tải trang (`connect-src 'none'`), không dùng cookie, `localStorage`, `sessionStorage`, `IndexedDB`, service worker, URL query/hash, không `innerHTML`, không nhận văn bản tự do.
10. **Không sửa ca chuẩn để ép test xanh:** Mọi sai khác giữa tài liệu, Lean 4, bảng JSON và TypeScript phải dừng CI và xử lý bằng thay đổi có duyệt, không tự ghi đè `expected` của `T01–T120`.

---

## 2. Thứ tự thực hiện tổng thể (6 Wave & Sơ đồ DAG)

Toàn bộ lộ trình từ kho trống đến mốc phát hành `M6` gồm **14 task** chia vào **6 Wave nối tiếp (`Wave 0` → `Wave 5`)**. Các task nằm trong cùng một Wave có thể giao cho nhiều người hoặc nhiều AI agent chạy **song song hoàn toàn**.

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

    subgraph W3["Wave 3 · Hoàn tất P0 core - M2/M3/M4 (Song song)"]
        DEV03["DEV03 · Đủ 44 quy tắc P0 Lean 4 & L1-L7, L9-L18 (M2)"]
        WEB02["WEB02 · Guidance v2, 13 biến thể, WCAG/CSP & Mẫu PDF (M3-M4)"]
        OPS01["OPS01 · Tự kiểm toán pháp lý chính website & Headers"]
    end

    subgraph W4["Wave 4 · Kiểm chứng P0 & Mở rộng P1 full (Song song)"]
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
    DEV03 --> QA01a
    WEB02 --> QA01a
    DEV03 --> DEV04
    QA01a --> QA02
    DEV04 --> QA02
    WEB02 --> QA02
    QA02 --> LAW03
    LAW02 --> LAW03
    OPS01 --> LAW03
```

### Đường găng dự án (Critical Path)

- **Đường găng kỹ thuật:** `DEV01` → `DATA01` (M1) → `DEV02` / `WEB01` → `DEV03` / `WEB02` (M2–M4) → `DEV04` / `QA01a` (M5) → `QA02` → `LAW03` (M6).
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
| **Wave 3** | `DEV03` ∥ `WEB02` ∥ `OPS01` | `feat/dev03-p0-proofs` ∥ `feat/web02-guidance-a11y` ∥ `docs/ops01-self-audit` | `DEV03`: `policy/*`<br>`WEB02`: `web/*`, `Bao-cao-mau.pdf`<br>`OPS01`: `docs/website-self-audit.md`, `web/public/_headers` | 3 thư mục tách rời hoàn toàn (`policy/` vs `web/src/` vs `docs/`). |
| **Wave 4** | `QA01a` ∥ `DEV04` *(+ tuyển người thử `LAW03`)* | `test/qa01a-p0-parity` ∥ `feat/dev04-p1-ai` | `QA01a`: `tests/*`, `scripts/check-axioms.mjs`<br>`DEV04`: `policy/Law/AI.lean`, `policy/Profiles.lean`, `policy/Proofs.lean` | `QA01a` kiểm thử bản xuất `build/core` đã chốt từ Wave 3 trong khi `DEV04` mở rộng nhánh P1 `full` trong `policy/`. |
| **Wave 5** | `QA02` → `LAW03` *(chuẩn bị kịch bản song song, ký duyệt tuần tự cuối cùng)* | `release/qa02-rc` → `release/m6-approved` | `QA02`: `tests/full-regression.test.ts`, `scripts/build-release.mjs`<br>`LAW03`: `data/legal-review.csv` (`approved`), biên bản thử nghiệm 15 người, tệp phê duyệt băm phát hành | `LAW03` chỉ ký `state=approved` trên đúng mã băm SHA-256 cuối cùng do `QA02` xuất ra. |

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
| **`QA01a`** | W4 | **`high`** | `GPT-5.4 / Codex` · `Claude Sonnet 4.6` · `Gemini Pro` | Xem báo cáo parity | Viết harness đối xứng 3 chiều (Lean ↔ bảng JSON ↔ TS) cho 10.000 lượt fuzzing (`QA13`), quét tiên đề và Playwright E2E trên bản dựng tĩnh. |
| **`DEV04`** | W4 | **`xhigh`** | `GPT-5.4 / Codex` · `Claude Opus 4.6` · `Gemini Pro` | Kiểm `#print axioms` `L1–L18` | Mô hình hóa nhánh P1 AI (`A05–A12`, `AI03–AI07`), chứng minh định lý chiếu `L8` trên 44 mã chung và khóa cổng nguồn chờ hiệu lực `Z`. |
| **`QA02`** | W5 | **`high`** | `GPT-5.4 / Codex` · `Claude Sonnet 4.6` · `Gemini Pro` | Kiểm biên bản SLA & offline | Kiểm thử hồi quy `core` + `full` (`FR01–FR26`, `QA01–QA35`), đo gói nén ≤ 2 MiB / p95 ≤ 100 ms / PDF ≤ 4 s / mất mạng và khóa băm `build:release`. |
| **`LAW03`** | W5 | **`high`** *(trợ lý tổng hợp)* | `Claude Opus 4.6` · `Gemini Pro` · `GPT-5.4` | **100% Con người chủ trì & ký `approved`** | Con người trực tiếp quan sát 15 người thử và ký pháp lý cuối cùng; AI ở mức `high` chỉ hỗ trợ tổng hợp phiếu ẩn danh, soi lỗi hiểu nhầm câu chữ và rà checklist `M6`. |

> **Quy tắc dùng subagent phụ trợ (`low` / Flash / Haiku):** Không giao trọn bất kỳ task chính nào trong 14 task cho mức `low`. Chỉ dùng subagent mức `low` (`Gemini Flash`, `Claude Haiku 4.5`, hoặc `cavecrew-investigator`) cho việc tra cứu nhanh vị trí dòng, kiểm tra định dạng CSV/JSON, soát lỗi chính tả tiếng Việt, kiểm tra liên kết và tóm tắt log CI để giữ gọn ngữ cảnh phiên chính (< 150k token).

---

## 4. Chi tiết bàn giao từng Task (14 Thẻ giao việc)

### WAVE 0 · Khởi động nền tảng & Sổ nguồn

---

#### `DEV01` · Khởi tạo khung kho, khóa toolchain và lược đồ kiểm tra v3

- **Trạng thái (14/12/2026):** **Đã hoàn thành và gộp vào `main` (`95fb20c`)** *(đã chạy xanh `npm ci`, `npm run typecheck`, `npm run validate:scaffold`, `lake build`)*
- **Mốc / Wave:** Tiền đề `M1` · **Wave 0** · **Làm song song với:** `LAW01`
- **Model & Reasoning khuyến cáo:** `Claude Sonnet 4.6` / `GPT-5.4 (Codex)` / `Gemini Pro` · **Reasoning: `medium`** *(dựng khung dự án, JSON Schema v3 và trình kiểm tra đồ thị tĩnh theo đặc tả đã khóa rõ; không cần `xhigh`)*
- **Phụ thuộc:** Không · **Mở khóa:** `DATA01`, `DEV02`, `WEB01`, `WEB03`
- **Đầu vào chỉ đọc:** [SPEC §1–§3](SPEC-Tuan-thu-so.md#L8-L225), [SPEC §10](SPEC-Tuan-thu-so.md#L588-L631), [abc-34.csv](abc-34.csv)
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
  4. Chuyển đổi trung thực [abc-34.csv](abc-34.csv) sang `data/abc-34.json` (34 mục đối chiếu đào tạo, đánh dấu rõ không đóng gói vào `dist/`).
  5. Viết `qa/validate-catalog.mjs` gắn vào lệnh `npm run validate:catalog` thực hiện toàn bộ kiểm tra ngữ nghĩa tại SPEC §3: chặn khóa JSON trùng, ID trùng, mã đáp án ngoài miền câu hỏi, phép so trực tiếp với `"U"`, nguồn không tồn tại, URL ngoài danh sách 15 nguồn đã duyệt, chu trình trong `ref`, điều kiện `when` trỏ tới chính câu đó hoặc câu đứng sau trong mảng, câu ngoài `S01` không ảnh hưởng tới bất kỳ tiêu chí hay mâu thuẫn nào.
- **Cấm vi phạm:** Không thêm backend/server API, không cài analytics/telemetry SDK, không đưa `data/abc-34.*` vào thư mục public của Vite.
- **Điều kiện hoàn thành (DoD):**
  - `npm ci` và `lake build` (trên mô-đun khung rỗng) chạy thoát mã `0`.
  - `data/decision-81.json` đủ 81 hàng, khớp phép thử chỉ số `27 → GAP`, `28 → OK`, `29 → UNKNOWN`.
  - `npm run validate:catalog` bắt lỗi và trả mã khác `0` khi thử đưa vào tệp JSON giả lập có vòng tham chiếu hoặc câu phụ thuộc ngược (`QA06`).
- **Brief giao việc nhanh:**
  > Triển khai `DEV01` theo `SPEC-Tuan-thu-so.md` (mục 1–4, 10): khởi tạo kho Node/Vite/TypeScript strict + Lean 4/Lake đã khóa phiên bản, viết `data/catalog.schema.json` (v3), `data/decision-81.json` (81 tổ hợp mục 4), `data/abc-34.json` từ `abc-34.csv` và trình kiểm tra ngữ nghĩa `qa/validate-catalog.mjs` (`npm run validate:catalog`). Không đụng `data/legal-review.csv`.

---

#### `LAW01` · Khởi tạo sổ rà nguồn `data/legal-review.csv` (118 dòng) và rà cụm chuyển dữ liệu

- **Trạng thái (14/12/2026):** **Đã hoàn thành và commit lên `main` (`0532752`) · Chờ cổng duyệt người `LAW03`** *(đã lập `docs/legal-notes/sources-sha256.md` khóa SHA-256 15 nguồn Phụ lục A + 6 liên kết bổ sung, lập biên bản giao thoa cụm `XB01, DL06, DL07, AN03` tại `docs/legal-notes/data-transfer-cluster-review.md` và đóng 9/9 dòng `pending_law01` trong `data/legal-review.csv`: `80` `verified_pass`, `16` `pass_with_note`, `21` `change_requested`, `1` `pending_z_text`; `118/118` giữ `approvalStatus=pending` chờ Luật sư duyệt ở `LAW03`)*
- **Mốc / Wave:** Tiền đề pháp lý `M1`–`M6` · **Wave 0** · **Làm song song với:** `DEV01`
- **Model & Reasoning khuyến cáo:** `Claude Opus 4.6` / `Gemini Pro` / `GPT-5.4` · **Reasoning: `high`** + **Người rà pháp lý duyệt bản gốc** *(cần đối chiếu chính xác 118 dòng điều/khoản/điểm và quan hệ sửa đổi giữa P, G, M, D, H, Q, N, K)*
- **Phụ thuộc:** Không · **Mở khóa:** `LAW02`, `OPS01`
- **Đầu vào chỉ đọc:** [ADR-001](ADR-001.md), [ADR-002](ADR-002.md), [SPEC §5, §8, Phụ lục A, Phụ lục D](SPEC-Tuan-thu-so.md#L634-L1374)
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
  > Thực hiện `LAW01` theo `SPEC-Tuan-thu-so.md` (mục 1, 5, 8, Phụ lục A & D): lập `data/legal-review.csv` đủ 118 dòng (`pending`) khóa theo `(ruleId, source, pin)`, lưu SHA-256 của 15 văn bản nguồn vào `docs/legal-notes/sources-sha256.md`, và rà soát chi tiết cụm `XB01, DL06, DL07, AN03`.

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
  > Thực hiện `DATA01` (mốc `M1`) theo `SPEC-Tuan-thu-so.md` bản 1.3: tạo trọn bộ `data/{catalog,phase1,guidance,cases,core-cases,boundaries}.json` (v3), `fixtures/{policy.preview,manifest.preview,report.T01,report.T101}.json` và `qa/verify-preview.mjs`. Phải qua `npm run validate:catalog`, 120 ca trên cả `core` và `full`, 81 tổ hợp, 20 ca biên và 10.000 lượt `--random` (hạt giống `14122026`).

---

#### `LAW02` · Rà pháp lý các nhánh mới bản 1.2 & mở rộng chủ thể / giai đoạn bản 1.3

- **Trạng thái (14/12/2026):** **Đã hoàn thành rà và gộp vào `main` (`d58e991`)** *(9 dòng `pending_law01` đã được `LAW01` đối chiếu xong; 118 dòng giữ `approvalStatus=pending` chờ `LAW03`, và 10 phiếu `CR-01`–`CR-10` cùng 3 ghi nhận `LAW01-F01`–`F03` cần Luật sư / Chủ sản phẩm chốt phương án)*
- **Đối chiếu khi nghiệm thu WEB03** · `node qa/verify-preview.mjs` khớp 118 dòng với danh mục. Kiểm tra CSV có 118 nhận xét, 110 dòng mang nhãn rà LAW02, đủ 10 mã CR và không còn `pending_law01`. Không thay đổi phê duyệt.
- **Mốc / Wave:** Rà soát nội dung pháp lý · **Wave 1–2** · **Làm song song với:** `DATA01`, `DEV02`, `WEB01`, `WEB03`
- **Model & Reasoning khuyến cáo:** `Claude Opus 4.6` / `Gemini Pro` / `GPT-5.4` · **Reasoning: `xhigh`** + **Bắt buộc luật sư / chủ nội dung pháp lý ký duyệt** *(phân tích các ranh giới chủ thể tinh vi nhất của bản 1.3 như hộ kinh doanh vs cá nhân chưa đăng ký, dữ liệu hành vi nhạy cảm, vai trò nhà cung cấp AI cá nhân và chế độ `PRE_BETA`)*
- **Phụ thuộc:** `LAW01` · **Mở khóa:** Hiệu chỉnh câu chữ cho `DEV03`/`WEB02` và cổng duyệt `LAW03`
- **Đầu vào chỉ đọc:** [ADR-002](ADR-002.md), [PRD 1.3 §1–§3](PRD-Tuan-thu-so.md), [SPEC 1.3 §4, §6, §8, Phụ lục C–D](SPEC-Tuan-thu-so.md)
- **Tệp sở hữu độc quyền:** `data/legal-review.csv` (cập nhật kết quả rà), `docs/legal-notes/v13-review-findings.md`
- **Chi tiết công việc:**
  1. Rà nhóm tiêu chí bổ sung từ bản 1.2: `CN10` (G Điều 7 khoản 1–2, P Điều 17), `CL04–CL07` (tách điểm a với điểm b, c khoản 2 Điều 12 NĐ 356; công bố rõ các điểm d, đ, e, g chưa đánh giá trọn), `AI08` (G Điều 10 khoản 5 điểm đ), `AN05` (N Điều 25 khoản 2 điểm b, K Điều 20 khoản 3).
  2. Rà toàn bộ diễn giải mở rộng bản 1.3 theo [ADR-002](ADR-002.md):
     - **Hộ kinh doanh (`S03=HOUSEHOLD`):** Đối chiếu nguyên văn khoản 3 Điều 38 Luật 91 và Điều 41 NĐ 356 cho `HS02–HS05`, 3 điều kiện mất miễn trừ (`E02, E03, E04` — đặc biệt dữ liệu theo dõi hành vi dùng dịch vụ trên mạng tại điểm l khoản 1 Điều 4 NĐ 356), xác nhận không miễn Điều 20 (`XB01`) và lý do ẩn `X04` (điểm b khoản 6 Điều 20 chỉ ghi “cơ quan, tổ chức”, chuyển đối chiếu sang `X05=Y`).
     - **Cá nhân / nhóm nhỏ chưa lập pháp nhân (`S03=INDIV`):** Xác nhận việc không tự cấp `EXEMPT` ở `HS02–HS05`, chuyển `HS02`, `HS04` sang `REVIEW`, giữ nguyên đánh giá đầy đủ ở `DL01–DL07`, `CN01–CN10`, `CL01–CL07`, `AI01–AI08`, `XB01`.
     - **An ninh mạng & hệ thống thông tin cho cá nhân/hộ kinh doanh (`AN07`, `HT03`):** Xác nhận căn cứ chuyển rà riêng do Điều 25, 41 Luật 116 và Điều 19–20 NĐ 333 dùng chủ thể “doanh nghiệp”, còn Điều 31 NĐ 331 gắn chủ quản với người đứng đầu cơ quan, tổ chức.
     - **Luật Trí tuệ nhân tạo (`A`, `I`, `J`):** Đối chiếu Điều 3 Luật 134 về tổ chức, cá nhân đóng vai trò `VENDOR` (kể cả khi đóng gói API bên thứ ba dưới tên sản phẩm của mình) và ngoại lệ sử dụng cá nhân phi thương mại của `DEPLOY`.
     - **Giai đoạn `S04=PRE_BETA`:** Duyệt câu chữ của 13 biến thể, nhãn PDF “Chuẩn bị mở beta” và quy tắc tắt `sanctionRefs` (`V`, `W`) khi chưa có hành vi xử lý dữ liệu người dùng thật.
  3. Nếu có điểm cần chỉnh sửa câu hỏi, nhãn hoặc điều kiện, lập danh sách yêu cầu thay đổi rõ mã câu/tiêu chí trong `docs/legal-notes/v13-review-findings.md` để `DEV03` và `WEB02` cập nhật đồng bộ.
- **Điều kiện hoàn thành (DoD):**
  - Toàn bộ dòng liên quan trong `data/legal-review.csv` có nhận xét pháp lý cụ thể (xác nhận đạt hoặc ghi phiếu yêu cầu sửa rõ ràng trước mốc `M5`).
- **Brief giao việc nhanh:**
  > Thực hiện `LAW02` theo `ADR-002.md` và `SPEC-Tuan-thu-so.md` (mục 4, 6, 8, Phụ lục C–D): rà soát văn bản gốc cho `CN10, CL04–CL07, AI08, AN05` cùng toàn bộ nhánh mới bản 1.3 (`S03` hộ kinh doanh/cá nhân, `S04` sắp mở beta, `AN07`, `HT03`, vai trò AI cá nhân, 13 biến thể và tắt chế tài ở `PRE_BETA`), cập nhật `data/legal-review.csv` và ghi nhận hiệu chỉnh vào `docs/legal-notes/v13-review-findings.md`.

---

### WAVE 2 · Dựng lõi 3 mũi kỹ thuật độc lập (Lean 4 ∥ Web App ∥ PDF Engine)

---

#### `DEV02` · Xây dựng lõi mô hình Lean 4, trình biên dịch bảng tra v3 và cụm quy tắc đầu tiên

- **Trạng thái (14/12/2026):** **Mở khóa (sẵn sàng tách worktree từ `f6ce555`)**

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
  > Thực hiện `DEV02` trong thư mục `policy/` theo `SPEC-Tuan-thu-so.md` (mục 4–5): xây dựng kiểu hữu hạn `Model.lean`, `Sources.lean`, hàm đánh giá và biên dịch đồ thị bảng tra v3 trong `Decide.lean`, chứng minh không `sorry` cho `L1–L5` trong `Proofs.lean`, mô hình hóa cụm đầu tiên (`DL01–DL07, XB01, AN03`) và dựng CLI `evalCases` / `exportPolicy` trong `Export.lean`. Không sửa bất kỳ tệp nào ngoài `policy/`.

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
  > Thực hiện `WEB01` trong `web/` (trừ `web/src/pdf.ts` và `web/src/styles/print.css`) theo `SPEC-Tuan-thu-so.md` (mục 2–4, 6–8) và `PRD-Tuan-thu-so.md` (mục 2): cài đặt `types.ts`, `gate.ts` (`B01–B20`), `lookup.ts` (đọc bảng tra v3 + truy vết gốc `U`), `session.ts` (xóa nhánh ẩn khi sửa câu cha/S03/S04, chỉ lưu RAM), `report.ts` và toàn bộ màn hình `BOOT → REPORT` dùng `fixtures/policy.preview.json`.

---

#### `WEB03` · Xây dựng trình xuất PDF cục bộ (`pdf-lib` + phông tiếng Việt nhúng) và CSS in dự phòng

- **Trạng thái (14/12/2026)** · Đã gộp mô-đun `e094c28` vào `main` tại `dbbd12b`. Xuất trực tiếp từ `Report` sau khi kiểm tra gói, nhúng hai phông Be Vietnam Pro rút gọn và tải mô-đun PDF ở BOOT. `WEB02` nạp CSS in độc lập để vẫn in được khi lỗi mô-đun, đồng thời dựng đủ danh sách trước khi in.
- **Kiểm tra** · `npm run typecheck`, `npm test -- tests/pdf.test.ts` (4/4), `npm run build` và bản Vite nội bộ gắn tạm trình xuất bằng Playwright. Bản thử gồm ứng dụng, thư viện và phông đạt 612.645 byte gzip. Chromium 158.0.8127.18 trên macOS, ngoại tuyến sau HOME, 30 lượt tạo T34 kéo dài ghi chú SC01 thêm 500 câu (32 trang), p95 theo lượt thứ 29 khi xếp tăng dần là 466 ms. Chưa đo trên điện thoại.
- **Đọc lại PDF** · PyMuPDF kiểm tra T01, T19, T30, T34, T42, T101, T102, T103, T116, T01 core và bản dài. Đủ 49 hoặc 44 mã, lề, nhãn, giờ Việt Nam, số đếm, điều kiện, URL và tiếng Việt. T101 và T116 không có khối hay liên kết chế tài. Kiểm tra ảnh trang bằng Poppler và bản in dự phòng T01 đủ 49 mã. Số trang của bản thử WEB03 là 10 cho T01 và 14 cho T101. Xem số trang sau tích hợp ở biên bản Wave 3.

- **Mốc / Wave:** Phần xuất báo cáo `M4` · **Wave 2** · **Làm song song với:** `DEV02`, `WEB01`, `LAW02`
- **Model & Reasoning khuyến cáo:** `Claude Sonnet 4.6` / `GPT-5.4 (Codex)` / `Gemini Pro` · **Reasoning: `high`** *(tính toán tọa độ đo dòng, ngắt trang, lặp đầu bảng cho tiếng Việt có dấu bằng `pdf-lib` + `fontkit` mà không chụp DOM)*
- **Phụ thuộc:** `DEV01`, `DATA01` (nhận trực tiếp `fixtures/report.T01.json` và `fixtures/report.T101.json`) · **Mở khóa:** `WEB02`
- **Đầu vào chỉ đọc:** [PRD 1.3 §2–§3](PRD-Tuan-thu-so.md), [SPEC 1.3 §2, §6, §7](SPEC-Tuan-thu-so.md#L440-L491), `fixtures/report.T01.json`, `fixtures/report.T101.json`, [Bao-cao-mau.pdf](Bao-cao-mau.pdf)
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
  > Thực hiện `WEB03` độc lập trên `web/src/pdf.ts`, `web/src/assets/fonts/*` và `web/src/styles/print.css` theo `SPEC-Tuan-thu-so.md` (mục 6 & 7): viết `makePdf(report: Report)` bằng `pdf-lib` + phông tiếng Việt nhúng cục bộ từ `fixtures/report.T01.json` và `fixtures/report.T101.json`, hỗ trợ nhãn `entityKind`/`stage` (`PRE_BETA` vs `LIVE`), ngắt trang đo chiều cao thật, xóa metadata định danh và có CSS in dự phòng.

---

### WAVE 3 · Hoàn tất P0 `core` (`M2`, `M3`, `M4`) & Tự kiểm toán Website

---

<a id="wave3-checks"></a>

#### Biên bản kiểm tra Wave 3 · 14/12/2026

**Phạm vi** · Bản nội bộ `vn-2026.12.14-draft.4`, Lean 4.36.0, Node 24.22.3. Giữ nguyên các tệp `data/`, kỳ vọng và sổ duyệt pháp lý. Chạy các lệnh sau từ gốc kho. Để xem gói P0 trên máy thử, dùng `npm run preview` qua localhost sau bước dựng `core`.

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
| `DEV03` · M2 | `lake build` sạch. [Chứng minh](policy/Proofs.lean) của 17 nhóm L1–L7 và L9–L18, gồm so sánh 43 mã với mô hình 1.2 khi ORG/LIVE, AN07, ưu tiên và liên kết chế tài. `#print axioms` trên 54 định lý chỉ có `propext`, `Classical.choice`, `Quot.sound`. Không dùng `sorry`, `admit`, tiên đề tự thêm hoặc `native_decide`. Log cục bộ có SHA-256 mã Lean tại `build/axioms-core.log`. |
| Gói `core` | Khớp 81 hàng, 120/120 ca gồm 113 báo cáo, 5 mâu thuẫn và 2 ca dừng. So toàn bộ kết quả JSON và kiểm tra `T01` khi `X06=U`. Cấu hình cũ `dev02` cũng đạt. Đã kiểm tra độc lập hai SHA-256 trong `build/core/manifest.json` và tập mã của `phase1.json`. |
| `WEB02` · M3 | TypeScript và 273 kiểm thử Vitest đạt, gồm 120 ca mỗi cấu hình trên bảng mẫu, 20 ca phiên bản, 81 hàng quyết định, sửa nhánh và đối chiếu hai báo cáo. Đổi luồng hoặc bỏ 4 luồng, 13 biến thể, 2 hồ sơ và 8 gợi ý không đổi kết quả. Bản dựng từ chối sai phiên bản, biến thể giao nhau, dẫn ABC và khóa JSON trùng. |
| Kiểm tra ngẫu nhiên | `verify-preview` chạy 10.000 lượt với seed `14122026`, có 9.459 báo cáo, 541 mâu thuẫn và phủ 49/49 mã. Đối chiếu ngẫu nhiên trực tiếp giữa Lean và TypeScript thuộc `QA01a`. |
| Trình duyệt | Playwright trên Chrome tại macOS với header từ bản dựng tĩnh. Đã chạy `T01, T19, T31, T34, T42, T70, T101, T102, T103, T108, T116` trên cả `core` từ Lean và `full` mẫu. Kiểm tra bàn phím qua bước ẩn, sửa vai trò, cây trợ năng, thông báo và vùng chạm. Không tràn ngang tại 320, 360, 390, 768, 1280 CSS px và thử zoom CSS 200%. axe không báo lỗi trên HOME, FORM và REPORT trong phạm vi đã quét. |
| Xuất tệp và phiên · M4 | Tải PDF ngoại tuyến sau HOME. Không phát sinh yêu cầu mạng, ghi kho lưu trữ, URL chứa đáp án hay log ứng dụng. Đã thử bấm lặp, sửa/xóa khi xuất, thu hồi URL, tab mới, tải lại, quay lại và sự kiện bfcache. Đã thử chặn mô-đun, hỏng phông, không tự tải và lỗi Blob. In dự phòng khi lọc GAP vẫn có đủ 44 mã `core`. |
| Cổng thời gian và `OPS01` | Bản production chặn draft. Trên bản mô phỏng duyệt tách riêng, tải được lúc 23:59:59 ngày 13/01/2027, chặn từ 00:00:00 ngày 14/01/2027 giờ Việt Nam cả khi bấm lẫn khi hoàn tất. CSP chặn hai thử nghiệm fetch cùng nguồn và khác nguồn. |
| Đọc lại PDF | Kiểm tra 18 tệp cho `T01, T19, T34, T42, T70, T101, T102, T110, T116` với hai cấu hình bằng pypdf và pdfplumber. Mỗi mã có đúng một mục chi tiết, đủ 44 hoặc 49, đúng nhãn, số đếm, ưu tiên, nguồn, thứ tự liên kết, lề và số trang. T34 dài 25/27 trang. Đã xem ảnh trang bằng Poppler. Mẫu [T01](Bao-cao-mau.pdf) có 11 trang, 7 việc mở. [T101](fixtures/Bao-cao-mau-T101.pdf) có 14 trang, 18 việc mở và không gắn chế tài. |

**Giới hạn nghiệm thu** · Các phép thử trình duyệt, đọc PDF và in tiên đề chạy cục bộ. Chưa chứng nhận WCAG toàn diện, chưa thử trình đọc màn hình và điện thoại thật hoặc toàn bộ ma trận trình duyệt. Chưa triển khai Cloudflare Pages. Giữ nguyên 118 dòng chờ duyệt, các phiếu `CR-01–CR-10` và `LAW01-F01–F03` để người có thẩm quyền chốt. Đối chiếu domain, log, đầu mối thực tế và thông báo trước M6 theo [phiếu OPS01](docs/website-self-audit.md).

#### `DEV03` · Hoàn tất toàn bộ 44 tiêu chí P0 `core` trong Lean 4 và chứng minh `L1–L7, L9–L18` (`M2`)

- **Mốc / Wave:** Chốt mốc **`M2`** · **Wave 3** · **Làm song song với:** `WEB02`, `OPS01`
- **Model & Reasoning khuyến cáo:** `GPT-5.4 (Codex)` / `Claude Opus 4.6` / `Gemini Pro` · **Reasoning: `xhigh`** *(chứng minh 17 nhóm định lý `L1–L7, L9–L18` trên 44 tiêu chí `core`, gồm chứng minh tương thích ngược `L16` và ranh giới `S03`/`S04` `L17–L18`)*
- **Phụ thuộc:** `DEV02` (+ tiếp nhận rà soát từ `LAW01`/`LAW02`) · **Mở khóa:** `QA01a`, `DEV04`
- **Đầu vào chỉ đọc:** [ADR-002](ADR-002.md), [SPEC 1.3 §4–§6, §8, Phụ lục B–E](SPEC-Tuan-thu-so.md), `data/catalog.json`, `data/core-cases.json`, `data/boundaries.json`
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

- **Mốc / Wave:** Chốt mốc **`M3` & `M4`** · **Wave 3** · **Làm song song với:** `DEV03`, `OPS01`
- **Model & Reasoning khuyến cáo:** `Claude Sonnet 4.6` / `Claude Opus 4.6` / `Gemini Pro` · **Reasoning: `high`** *(xử lý race condition thế hệ phiên khi hủy/sửa lúc đang xuất PDF, bfcache `pagehide`/`pageshow`, khớp 13 biến thể và đạt chuẩn WCAG 2.2 AA trên di động)*
- **Phụ thuộc:** `WEB01`, `WEB03` · **Mở khóa:** `QA01a`, `QA02`
- **Đầu vào chỉ đọc:** [PRD 1.3 §2–§4](PRD-Tuan-thu-so.md), [SPEC 1.3 §2, §6, §7, §9](SPEC-Tuan-thu-so.md), `data/guidance.json`
- **Tệp sở hữu độc quyền:** `web/*` (ghép nối toàn bộ `web/src/guidance.ts`, `ui/*`, `pdf.ts`), [Bao-cao-mau.pdf](Bao-cao-mau.pdf) (cập nhật lên bản 1.3) và `fixtures/Bao-cao-mau-T101.pdf`
- **Chi tiết công việc:**
  1. Viết `web/src/guidance.ts` nạp `data/guidance.json` v2 sau khi bảng tra đã chốt kết quả:
     - Áp dụng 4 nhóm ví dụ `flows` ở `HOME` và gợi ý ngữ cảnh `hint` cạnh câu thuộc `focus` trong `FORM` (đảm bảo đổi `flowKind` không làm đổi kết quả — `QA21`).
     - Khớp chính xác 13 `variants` (chặn dựng nếu có ≥ 2 biến thể cùng khớp — `QA28`), gắn 2 `dossiers` đúng điều kiện (`GAP+MISSING` hoặc `OK+SENT`, ẩn lập mới khi `OLD`, không gắn cho `HS02` khi `S03=INDIV` — `QA27`), gắn 8 `operationalTips` (gồm 4 mục `TIP_VC_*`) chỉ cho 3 trạng thái mở, và hiện ghi chú đọc vai trò chủ trì khi `entityKind ∈ {HOUSEHOLD, INDIV}`.
  2. Tích hợp `makePdf` của `WEB03` vào trạng thái `EXPORTING`: chống bấm lặp, kiểm tra lại cổng thời gian/phiên bản ngay trước khi trả tệp (`QA07`), quản lý mã thế hệ phiên (session generation counter) để hủy tác vụ PDF cũ nếu người dùng bấm sửa hoặc xóa phiên khi đang xuất (`QA09`), thu hồi `URL.createObjectURL` kịp thời, hiển thị “Mở PDF để lưu” / “Thử lại” / “In để lưu PDF” khi lỗi (`QA10`).
  3. Bảo vệ riêng tư & vòng đời trang (SPEC §7): đặt `autocomplete="off"`, xóa sạch DOM chứa dữ liệu khi `pagehide`, dựng lại `HOME` rỗng khi `pageshow.persisted` (bfcache), thêm cảnh báo rời trang khi bấm liên kết văn bản nguồn bên ngoài kèm `rel="noopener noreferrer"` (`QA08`, `QA09`).
  4. Hoàn thiện khả năng tiếp cận **WCAG 2.2 AA** & đáp ứng di động (`320px, 360px, 390px, 768px, 1280px`, zoom `200%`): mọi nhóm câu radio dùng `<fieldset>` + `<legend>`, vùng chạm ≥ `44 × 44 CSS px`, độ tương phản ≥ `4,5:1`, điều hướng bàn phím toàn trình không kẹt bước khi một bước ẩn toàn bộ câu (`QA12`), thông báo thay đổi nhánh qua `aria-live`.
  5. Xuất và cập nhật [Bao-cao-mau.pdf](Bao-cao-mau.pdf) theo đúng kết quả `T01` bản 1.3 (49 mã) cùng tệp đối chiếu `fixtures/Bao-cao-mau-T101.pdf` cho ca vibe coding sắp mở beta.
- **Điều kiện hoàn thành (DoD):**
  - Đạt trọn bộ `FR01–FR11`, `FR13`, `FR16–FR26` trên dữ liệu thử và các bài `QA01–QA12`, `QA15–QA16`, `QA21–QA29`, `QA31–QA32`, `QA35`.
  - Xóa thử toàn bộ `guidance.json` (chỉ giữ khung rỗng hợp lệ) không làm đổi bất kỳ trạng thái, số đếm, `firstThree` hay `sanctionRefs` nào (`L15`).
- **Brief giao việc nhanh:**
  > Thực hiện `WEB02` (chốt mốc `M3` & `M4`) trong `web/`: tích hợp `guidance.json` v2 (4 luồng, 13 biến thể, 2 hồ sơ, 8 gợi ý vận hành), nối `pdf.ts` vào máy trạng thái `EXPORTING` có mã thế hệ phiên chống rò tệp cũ, xử lý `pagehide`/`pageshow`, hoàn thiện WCAG 2.2 AA + mobile 320–1280px và sinh lại `Bao-cao-mau.pdf` bản 1.3 cùng `fixtures/Bao-cao-mau-T101.pdf`.

---

#### `OPS01` · Tự kiểm toán nghĩa vụ pháp lý của chính website, thông báo riêng tư thật & cấu hình Security Headers

- **Trạng thái (14/12/2026)** · Đã gộp phần nội bộ `f12b40f` vào `main` tại `dbbd12b`. Máy chủ tĩnh dùng bốn header từ bản dựng. Chromium tải JS, CSS, phông nhúng và chặn cả hai phép thử fetch cùng nguồn, khác nguồn. Không phát sinh yêu cầu mạng khi tạo PDF ngoại tuyến.
- **Giới hạn vận hành** · Chưa triển khai. Chỉ cho phép hai chỉ số tổng hợp ở hạ tầng gồm lượt xem trang và số khách duy nhất ước tính, không gắn beacon hay gửi sự kiện từ ứng dụng. Chủ vận hành đối chiếu [phiếu OPS01](docs/website-self-audit.md) trên Cloudflare Pages và xác nhận log thực tế, căn cứ xử lý, thông báo và đầu mối trước `LAW03`/M6.

- **Mốc / Wave:** Tiền đề bắt buộc cho `M6` · **Wave 3** · **Làm song song với:** `DEV03`, `WEB02`
- **Model & Reasoning khuyến cáo:** `Claude Sonnet 4.6` / `Gemini Pro` / `GPT-5.4` · **Reasoning: `medium` → `high`** + **Chủ vận hành website xác nhận** *(`medium` khi tạo `_headers` CSP và khung biểu mẫu; nâng lên `high` cùng người vận hành khi rà cấu hình log thực tế của hosting/CDN theo Luật 91 & Luật 116)*
- **Phụ thuộc:** `LAW01` · **Mở khóa:** `LAW03` (`M6`)
- **Đầu vào chỉ đọc:** [PRD 1.3 §5](PRD-Tuan-thu-so.md#L191-L201), [SPEC 1.3 §7](SPEC-Tuan-thu-so.md#L448-L480)
- **Tệp sở hữu độc quyền:** `docs/website-self-audit.md`, `docs/privacy-notice-draft.md`, `web/public/_headers`
- **Chi tiết công việc:**
  1. Lập phiếu kiểm kê thực tế của chính website trong `docs/website-self-audit.md` theo đúng SPEC §7 (“Nghĩa vụ của chính website”): liệt kê domain, nhà cung cấp hosting tĩnh, CDN (nếu có), nhật ký kỹ thuật (IP, timestamp, user-agent), kênh email/biểu mẫu tiếp nhận báo lỗi. Mỗi mục ghi đủ chủ thể, trường dữ liệu, mục đích, căn cứ, bên nhận, vị trí xử lý, thời hạn lưu, cơ chế xóa, phân quyền, cách đáp ứng quyền chủ thể và ứng cứu sự cố.
  2. Đối chiếu tư cách của đơn vị vận hành website với Luật 91 (Điều 2, 3, 4, 11, 19–23, 33, 37–39) & NĐ 356 (đặc biệt xác nhận không thu dữ liệu hành vi điểm l khoản 1 Điều 4), Luật 116 (Điều 25, 40–41), NĐ 333 (Điều 19–20) và NĐ 331 (Điều 2, 20, 31, 39).
  3. Soạn nội dung thông báo quyền riêng tư thực tế, thông tin đơn vị vận hành và hướng dẫn báo sai (nhắc người báo lỗi chỉ gửi mã tiêu chí + phiên bản, không đính kèm đáp án hay tài liệu nội bộ) trong `docs/privacy-notice-draft.md`.
  4. Viết tệp cấu hình HTTP headers sản xuất `web/public/_headers` khớp nguyên văn CSP khóa chặt tại SPEC §7 (`default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; worker-src 'none'`, `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`).
- **Điều kiện hoàn thành (DoD):**
  - Phiếu tự kiểm toán không để trống mục hosting/log nào; tệp `_headers` kiểm tra trên bản dựng tĩnh không chặn phông/JS/CSS hợp lệ của chính ứng dụng và chặn 100% kết nối mạng ra ngoài.
- **Brief giao việc nhanh:**
  > Thực hiện `OPS01` theo `SPEC-Tuan-thu-so.md` (mục 7): lập phiếu tự kiểm toán pháp lý cho chính hạ tầng website (`docs/website-self-audit.md`), bản thảo thông báo riêng tư & kênh báo lỗi an toàn (`docs/privacy-notice-draft.md`) và cấu hình CSP/security headers khóa chặt (`web/public/_headers`).

---

### WAVE 4 · Kiểm chứng đối xứng P0 (`QA01a`) & Mở rộng nhánh P1 AI (`DEV04`)

---

#### `QA01a` · Kiểm thử đối xứng Lean 4 ↔ Bảng tra ↔ TypeScript (10.000 lượt) và E2E trình duyệt trên P0 `core`

- **Mốc / Wave:** Cổng nghiệm thu P0 (`M2`–`M4`) · **Wave 4** · **Làm song song với:** `DEV04`
- **Model & Reasoning khuyến cáo:** `GPT-5.4 (Codex)` / `Claude Sonnet 4.6` / `Gemini Pro` · **Reasoning: `high`** *(thiết kế bộ sinh 10.000 lượt theo nhánh có hạt giống cố định, kiểm tra bất biến chuẩn hóa kép, quét `#print axioms` và E2E kiểm soát rò rỉ mạng/bộ nhớ)*
- **Phụ thuộc:** `DEV03`, `WEB02` · **Mở khóa:** `QA02`
- **Đầu vào chỉ đọc:** [SPEC 1.3 §5, §9, §10](SPEC-Tuan-thu-so.md#L544-L631), gói xuất `build/core`, `data/core-cases.json`, `data/boundaries.json`
- **Tệp sở hữu độc quyền:** `tests/parity.test.ts`, `tests/browser-p0.spec.ts`, `scripts/check-axioms.mjs`
- **Chi tiết công việc:**
  1. Viết `scripts/check-axioms.mjs`: quét mã `policy/` cấm từ khóa `sorry`, `admit`, `axiom` tự thêm và chạy Lean in `#print axioms` trên toàn bộ định lý đã công bố, dừng CI nếu xuất hiện tiên đề ngoài `{propext, Classical.choice, Quot.sound}`.
  2. Viết `tests/parity.test.ts` (`npm run test:parity` cho `core`):
     - So sánh 3 đầu ra độc lập: (a) `lake exe evalCases --profile core`, (b) bảng tra `build/core/policy.json` đọc bởi `web/src/lookup.ts` + `report.ts`, và (c) kết quả chuẩn trong `data/core-cases.json` trên đủ 120 ca (kiểm ` QA30` tương thích ngược 100 ca cũ `T01–T100` và `T101–T120`).
     - Thực thi `QA13`: sinh tối thiểu **10.000 lượt ngẫu nhiên theo nhánh** với hạt giống cố định `14122026` (gồm cả `U`), đối chiếu trực tiếp Lean 4 với TypeScript từng lượt; kiểm tra chuẩn hóa hai lần bất biến (`normalize(normalize(a).answers) == normalize(a)`), mọi `UNKNOWN` đều trỏ về ít nhất 1 câu đang hiện có đáp án `U`, không trùng mã tiêu chí, không cấp báo cáo khi có mâu thuẫn `V1–V4`.
     - Thực thi `QA20`: giả lập sửa 1 điều kiện chưa duyệt hoặc bỏ 1 trích dẫn trong bản thử để xác nhận CI bắt sai khác và dừng dựng.
  3. Viết bộ kiểm thử trình duyệt tự động `tests/browser-p0.spec.ts` (`npm run test:browser` trên bản dựng tĩnh thật, không chạy trên dev server): kiểm tra `QA01–QA12`, `QA14–QA17`, `QA21–QA35` (phần `core`), ghi log toàn bộ request mạng sau `HOME` (phải bằng `0`) và kiểm tra mọi kho lưu trữ trình duyệt (phải rỗng).
- **Điều kiện hoàn thành (DoD):**
  - Đủ 44 tiêu chí P0 khớp tuyệt đối giữa Lean 4 và TypeScript trên 120 ca chuẩn + 10.000 lượt ngẫu nhiên; toàn bộ E2E trình duyệt P0 và kiểm tra tiên đề xanh 100%.
- **Brief giao việc nhanh:**
  > Thực hiện `QA01a` trong `tests/` và `scripts/check-axioms.mjs` theo `SPEC-Tuan-thu-so.md` (mục 5, 9, 10): kiểm tra `#print axioms` không `sorry`, viết `test:parity` đối chiếu Lean 4 trực tiếp với TypeScript trên 120 ca `core` + 10.000 lượt ngẫu nhiên (`QA13`, hạt giống `14122026`) và viết E2E Playwright `test:browser` cho `QA01–QA17`, `QA21–QA35` trên bản dựng tĩnh.

---

#### `DEV04` · Mở rộng nhánh P1 `full` (`A05–A12`, `AI03–AI07`), chứng minh đủ `L1–L18` (gồm `L8`) và khóa cổng `Z` (`M5`)

- **Mốc / Wave:** Chốt phần mô hình của mốc **`M5`** · **Wave 4** · **Làm song song với:** `QA01a`
- **Model & Reasoning khuyến cáo:** `GPT-5.4 (Codex)` / `Claude Opus 4.6` / `Gemini Pro` · **Reasoning: `xhigh`** *(mô hình hóa Luật Trí tuệ nhân tạo 134/NĐ 142/QĐ 33, chứng minh định lý chiếu `L8` giữa `full` và `core` trên 44 mã chung và khóa điều kiện nguồn chờ `Z`)*
- **Phụ thuộc:** `DEV03` · **Mở khóa:** `QA02`
- **Đầu vào chỉ đọc:** [ADR-001](ADR-001.md), [ADR-002](ADR-002.md), [SPEC 1.3 §4–§5, §8, Phụ lục A–E](SPEC-Tuan-thu-so.md), `data/cases.json`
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

#### `QA02` · Kiểm thử hồi quy `core` + `full`, hiệu năng / ngoại tuyến / PDF và quy trình dựng bản sản xuất `build:release`

- **Mốc / Wave:** Hoàn tất kỹ thuật mốc **`M5` → RC `M6`** · **Wave 5 (bước 1)**
- **Model & Reasoning khuyến cáo:** `GPT-5.4 (Codex)` / `Claude Sonnet 4.6` / `Gemini Pro` · **Reasoning: `high`** *(tự động hóa hồi quy đa cấu hình `core`/`full`, đo ngân sách dung lượng ≤ 2 MiB / độ trễ p95 / ngoại tuyến và viết cổng khóa băm phát hành `build:release`)*
- **Phụ thuộc:** `QA01a`, `DEV04`, `WEB02` · **Mở khóa:** `LAW03` (`M6`)
- **Đầu vào chỉ đọc:** [PRD 1.3 §4–§5](PRD-Tuan-thu-so.md#L164-L201), [SPEC 1.3 §7–§10](SPEC-Tuan-thu-so.md#L481-L617)
- **Tệp sở hữu độc quyền:** `tests/full-regression.test.ts`, `scripts/build-release.mjs`
- **Chi tiết công việc:**
  1. Mở rộng `npm run test:parity` và `npm run test:browser` chạy song song cho cả `build/core` và `build/full`: xác minh `FR01–FR26`, `QA01–QA18` (đặc biệt `QA18` so hai cấu hình trên `T56–T68, T101, T111–T112`) và `QA20–QA35` (lưu ý `QA19` dành riêng làm cổng trước khi kích hoạt `Z`).
  2. Đo đạc và lập biên bản các chỉ tiêu kỹ thuật tại SPEC §7:
     - Tổng tài nguyên tải ban đầu vào `dist/` ≤ **2 MiB sau nén** (kể cả phông tiếng Việt và bảng tra nhúng).
     - Thời gian tải lạnh trung vị tới khi bấm được nút Bắt đầu ≤ **3 giây** (mô phỏng 10 Mbps, độ trễ 80 ms).
     - Độ trễ p95 cập nhật nhánh & tính kết quả ≤ **100 ms**; p95 tạo PDF dài nhất ≤ **4 giây**.
     - Ngắt mạng hoàn toàn sau khi `HOME` sẵn sàng: vẫn trả lời, sửa nhánh và tải được PDF trong tab đang mở.
     - Tương thích trên Chrome, Edge, Firefox, Safari macOS, Chrome Android và Safari iOS (`320px–1280px`, zoom `200%`).
  3. Viết `scripts/build-release.mjs` (`npm run build:release -- --profile full` hoặc `core`): kiểm tra chéo chữ ký phê duyệt, khoảng hiệu lực ngày, khớp SHA-256 UTF-8 của `policy.json` và `guidance.json`, chặn tuyệt đối nếu phiên bản còn hậu tố `draft` hoặc `state !== 'approved'` khi dựng bản công khai, đóng gói tĩnh sạch vào `dist/` (loại bỏ hoàn toàn ca thử, tệp `abc-34` và thông tin nội bộ).
- **Điều kiện hoàn thành (DoD):**
  - Toàn bộ chuỗi lệnh chuẩn tại SPEC §10 chạy xanh từ đầu đến cuối; bản dựng thử nội bộ chạy sạch và `build:release` chặn đúng khi `state="draft"`.
- **Brief giao việc nhanh:**
  > Thực hiện `QA02` theo `SPEC-Tuan-thu-so.md` (mục 7–10) và `PRD-Tuan-thu-so.md` (mục 4–5): chạy kiểm thử đối xứng và E2E trình duyệt cho cả `core` và `full` (`FR01–FR26`, `QA01–QA18`, `QA20–QA35`), đo ngân sách dung lượng ≤ 2 MiB / phản hồi ≤ 100 ms / PDF ≤ 4 s / chế độ ngắt mạng, và viết `scripts/build-release.mjs` khóa băm SHA-256 trước khi xuất `dist/`.

---

#### `LAW03` · Thử nghiệm quan sát 15 người dùng, duyệt trọn bộ 118 dòng pháp lý và ký phát hành `M6`

- **Mốc / Wave:** Chốt mốc **`M6` (Mở công khai)** · **Wave 5 (bước cuối)** *(khâu chuẩn bị kịch bản & mời 15 người chạy song song từ Wave 3–4)*
- **Model & Reasoning khuyến cáo:** **Con người chủ trì 100%** + trợ lý `Claude Opus 4.6` / `Gemini Pro` / `GPT-5.4` ở **Reasoning: `high`** *(con người trực tiếp quan sát 15 người thử nghiệm và ký phê duyệt pháp lý `state=approved`; AI chỉ hỗ trợ tổng hợp phiếu ẩn danh, phân tích câu hỏi gây hiểu nhầm và rà soát danh mục kiểm tra `M6`)*
- **Phụ thuộc:** `LAW02`, `OPS01`, `QA02` · **Mở khóa:** Phát hành công khai Phase 1 và thu thập đầu vào chọn phạm vi Phase 2
- **Đầu vào chỉ đọc:** [PRD 1.3 §5–§6](PRD-Tuan-thu-so.md#L191-L207), [SPEC 1.3 §8, §10](SPEC-Tuan-thu-so.md#L535-L597)
- **Tệp sở hữu độc quyền:** `data/legal-review.csv` (chuyển trạng thái duyệt), `docs/usability-study-v13.md`, bản ghi phê duyệt phát hành và trang dừng/thu hồi khẩn cấp `web/public/withdrawn.html`
- **Chi tiết công việc:**
  1. Tổ chức thử nghiệm có người quan sát trên bản dựng nội bộ bằng **hồ sơ giả** với **ít nhất 15 người** thuộc đủ hai khối (tối thiểu **6 cá nhân hoặc đại diện nhóm nhỏ làm sản phẩm bằng vibe coding** đang sắp mở beta hoặc đã có người dùng thật + **9 người thuộc ba vai trò doanh nghiệp**: Founder/COO, CTO/kỹ sư dữ liệu, Pháp chế/DPO).
  2. Đo các ngưỡng nghiệm thu bắt buộc tại PRD §5 (ghi bằng phiếu tổng hợp ẩn danh `docs/usability-study-v13.md`, không lưu đáp án thật, không gắn tracker lên web):
     - ≥ **12/15 người** tự hoàn tất kịch bản trong ≤ **10 phút** không cần người hướng dẫn giải thích câu hỏi.
     - ≥ **12/15 người** chỉ đúng điều khoản căn cứ và nêu đúng việc cần làm tiếp theo.
     - **0 người** hiểu nhầm báo cáo là giấy chứng nhận tuân thủ; **0 người** nhầm việc dùng AI viết mã (vibe coding) thành `A01=Y` hoặc suy diễn miễn trừ Điều 38 sang `XB01`. Nếu có người hiểu nhầm, sửa câu chữ và thử lại trước khi duyệt.
  3. Chủ nội dung pháp lý rà lần cuối văn bản mới/sửa đổi tại ngày phát hành, chuyển các dòng đạt trong `data/legal-review.csv` sang `approved`, gắn tên người duyệt, ngày duyệt và mã băm SHA-256 chính xác của gói xuất Lean 4 (bỏ hậu tố `-draft`, đặt `state="approved"`, chốt cửa sổ `[validFrom, validUntilExclusive)`).
  4. Kiểm thử quy trình thu hồi khẩn cấp (thay trang đầu bằng thông báo dừng cấp báo cáo và liệt kê mã bị ảnh hưởng khi phát hiện lỗi quy tắc trọng yếu) và phân công người phụ trách theo dõi nguồn `Z` trước mốc `01/07/2027`.
- **Điều kiện hoàn thành (DoD):**
  - Đạt đủ 3 chữ ký xác nhận (Chủ nội dung pháp lý, Phụ trách kỹ thuật Lean/Web, Chủ vận hành website); `npm run build:release -- --profile full` xuất `dist/` sạch sẵn sàng triển khai tĩnh.
- **Brief giao việc nhanh:**
  > Thực hiện `LAW03` (cổng phát hành `M6`) theo `PRD-Tuan-thu-so.md` (mục 5) và `SPEC-Tuan-thu-so.md` (mục 8, 10): chạy thử nghiệm quan sát 15 người bằng hồ sơ giả (≥6 cá nhân/nhóm vibe coding + ≥9 doanh nghiệp), nghiệm thu ngưỡng 12/15 hoàn tất ≤ 10 phút, ký duyệt 118 dòng `data/legal-review.csv` gắn SHA-256 bản xuất cuối, kiểm thử trang thu hồi khẩn cấp và xuất bản `state=approved`.

---

## 5. Gợi ý đội hình triển khai thực tế

- **Mô hình 1 người + nhiều AI Agent (Worktrees):**
  1. Chạy `DEV01` trước (`medium`, ngắn ~1 phiên), đồng thời bật 1 agent nền làm `LAW01` (`high`, soạn dự thảo 118 dòng `data/legal-review.csv` để người thật duyệt).
  2. Chạy `DATA01` (`xhigh`) để khóa mốc `M1` và có bộ kiểm thử tự động `node qa/verify-preview.mjs`.
  3. Tách **3 git worktree chạy 3 agent song song** ở Wave 2: Worktree A làm `DEV02` (`policy/`, khóa `xhigh`), Worktree B làm `WEB01` (`web/src/`, khóa `high`), Worktree C làm `WEB03` (`web/src/pdf.ts`, khóa `high`).
  4. Gộp Wave 2, tiếp tục chạy song song Worktree A (`DEV03` → `DEV04`, giữ nguyên `xhigh`) với Worktree B (`WEB02` → `QA01a`, giữ `high`) và Worktree C (`OPS01`, `medium` → `high`), cuối cùng hội tụ ở `QA02` (`high`) trước khi đưa cho chuyên gia pháp lý & 15 người dùng nghiệm thu `LAW03`.
  5. **Vệ sinh ngữ cảnh & cache:** Cố định model + mức reasoning ngay từ đầu mỗi worktree (không bật/tắt đổi mức giữa phiên để tránh mất prompt cache); khi phiên chạm ~150k token hoặc xong một mốc lớn (`M1`, `M2`, `M4`), đóng phiên/mở phiên mới sạch theo thẻ task kế tiếp.
- **Mô hình nhóm 3–4 người (1 Pháp chế + 1 Kỹ sư Lean/Data + 1–2 Kỹ sư Frontend/QA):**
  - **Pháp chế:** `LAW01` → `LAW02` → phối hợp `OPS01` → chủ trì `LAW03`.
  - **Kỹ sư Lean/Data:** `DEV01` → `DATA01` → `DEV02` → `DEV03` → `DEV04`.
  - **Kỹ sư Frontend/PDF & QA:** Nhận `fixtures` ngay sau `DATA01` → tách `WEB01` ∥ `WEB03` → `WEB02` → `QA01a` → `QA02`.
