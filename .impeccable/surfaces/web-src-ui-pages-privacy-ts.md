---
version: 1
slug: "web-src-ui-pages-privacy-ts"
primary_target: "web/src/ui/pages/privacy.ts"
related_targets: ["web/src/ui/pages/index.ts","web/src/styles/pages.css","web/src/ui/scope.test.ts"]
---

# Surface Brief: Privacy Page (Quyền riêng tư — Tuân thủ số)

## Scope & Mode
- Primary target: `web/src/ui/pages/privacy.ts`
- Related targets: `web/src/ui/pages/index.ts`, `web/src/styles/pages.css`, `web/src/ui/scope.test.ts`
- Mode: **Read** (privacy verification and data-boundary reference page with one lightweight Internal Draft / Cloudflare Pages Draft toggle)
- Audience & Job: Vietnamese solo builders/vibe-coding small teams (`PRE_BETA`/`LIVE`), household businesses, and enterprise CTO/legal/DPO reviewers (`LIVE`) verifying zero-network RAM-only execution, data lifecycle ("what data · where processed · when discarded"), external/out-of-control boundaries, safe error reporting (`Mã tiêu chí · Phiên bản`), and the clear separation between active internal draft rules and unactivated Cloudflare Pages draft plans.
- Proof & Constraints: Inherit "The Swiss Compliance Workbench" from `DESIGN.md` (`#f5f7fa` ground, `#ffffff` surfaces, `#0b1526` midnight obsidian, `#1b3bc8` sovereign indigo, `#0d7a5f` surgical emerald, `#8a4b08` / `#fff7e6` amber draft notice, `2px–4px` radii, self-hosted `Be Vietnam Pro` with `tabular-nums`, monospace strictly for ASCII codes/headers). Pure DOM APIs (`0 innerHTML`), zero inline styles, zero URL hash/query mutation, strict CSP (`connect-src 'none'`, `form-action 'none'`), zero fake security badges or compliance scores, WCAG 2.2 AA (`320px–1440px`, touch ≥ `44px`, contrast ≥ `4.5:1`, `prefers-reduced-motion`). Keep code and UX lean (per user steer: avoid overengineering a Read page).

## Direction contract

- **THESIS:** Prove "privacy by architecture, not slogan" on one calm, fast-scanning Read ledger — anchoring the reader immediately in 3 core boundaries, a 3-column data lifecycle table (`Dữ liệu nào · Xử lý ở đâu · Khi nào biến mất`), and an explicit split between active internal testing and unactivated Cloudflare Pages infrastructure, while refusing generic security seals, long legal prose walls, and bloated interactive widgets.
- **OWN-WORLD:** Pearl-alabaster architectural guide field (`#f5f7fa` + `#e4e9f1` rails), crisp white modular sheets (`#ffffff`) with 1px `#d5dee9` borders, slim `#0b1526` technical verification strip (`connect-src 'none'`, `0 cookie/storage`, `pagehide`), emerald `100% RAM` / amber `Chưa kích hoạt` semantic pills, Sovereign Indigo (`#1b3bc8` + `#ebf1ff` wash + `2px` full border) active mode pill, and `Be Vietnam Pro` with `tabular-nums`.
- **STORY:** Visitor scans the dark technical strip and 3 equal boundary bays (`Khi tự đánh giá`, `Tải trang & Nguồn luật`, `Ngoài kiểm soát công cụ`) in 5 seconds, reads the 3-column data lifecycle table (and optionally switches between `Đang áp dụng · Bản thử nội bộ` and `Dự thảo · Cloudflare Pages (Chưa kích hoạt)` to inspect the OPS01 gap), verifies with `F12 → Network` and the safe `Mã tiêu chí · Phiên bản` reporting rule, and returns to their survey (RAM intact) or homepage.
- **FIRST VIEWPORT:** Existing utility header (`Quyền riêng tư` active, emerald RAM pill), compact masthead (`<h1>Quyền riêng tư & Ranh giới dữ liệu</h1>`, single lead sentence, slim `#0b1526` verification strip), 3-column horizontal boundary triad, and the top of the 3-column data lifecycle panel with the `Đang áp dụng · Bản thử nội bộ` / `Dự thảo · Cloudflare Pages (Chưa kích hoạt)` switcher.
- **FORM:** Stepped verification register (`privacy-tabbed-ledger`, candidate 6 from 7 grounded structures, dealt third in roll 3/5/6 and selected by user), `seed:5d81af4e77601b82`, approved HTML sketch `.impeccable/mocks/decision/privacy-tabbed-ledger.html` with user steer ("keep it simple, avoid overengineering a single Read page").
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
