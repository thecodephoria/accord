---
version: 1
slug: "web-src-ui-pages-transparency-ts"
primary_target: "web/src/ui/pages/transparency.ts"
related_targets: ["web/src/ui/pages/index.ts","web/src/ui/pages/shared.ts","web/src/styles/pages.css","web/src/ui/app.ts"]
---

# Surface Brief: Transparency & Versioning Page (Minh bạch & Phiên bản — Tuân thủ số)

## Scope & Mode
- Primary target: `web/src/ui/pages/transparency.ts`
- Related targets: `web/src/ui/pages/index.ts`, `web/src/ui/pages/shared.ts`, `web/src/styles/pages.css`, `web/src/ui/app.ts`
- Mode: **Read** (structured verification folio and release changelog with calm sticky section navigation)
- Audience & Job: Solo builders/vibe-coding small teams (`PRE_BETA`/`LIVE`) and enterprise CTO/DPO/legal reviewers (`LIVE`) verifying current release integrity, `draft` vs `approved` gate state, `Z` (`01/07/2027`) cutoff enforcement, `1.1 → 1.2 → 1.3` evolution and `v2`/`v3` separation, the 118-row legal review ledger, Lean 4 (`L1–L18`) verification bounds, and emergency recall commitments.
- Proof & Constraints: Inherit "The Swiss Compliance Workbench" from `DESIGN.md`; distill to calm Read-mode restraint per user steer (strip nested boxes/cards inside the reading sheet); pure DOM APIs (`0 innerHTML`), zero inline styles, zero URL hash mutation (`scrollIntoView`), strict CSP (`style-src 'self'; connect-src 'none'; form-action 'none'`), zero compliance percentage scores, full `--mode core` safety (`profiles.full` stripped; `data/phase1.json` alias-safe), WCAG 2.2 AA (`320px–1440px`, touch ≥ `44px`, contrast ≥ `4.5:1`, `prefers-reduced-motion`).

## Direction contract

- **THESIS:** Frame **Minh bạch & Phiên bản** as a calm Swiss specification folio where a frameless sticky left section rail keeps orientation while one continuous hairline-divided white sheet delivers release gates, `1.1 → 1.3` migration rules, the 118-row ledger, `L1–L18` scope/limits, and recall protocol without nested card clutter.
- **OWN-WORLD:** Inherited pearl-alabaster ground (`#f5f7fa`) with 1px architectural rails (`#e4e9f1`), pure white continuous folio (`#ffffff`), one compact midnight-obsidian release strip (`#0b1526`), sovereign indigo active TOC pill (`#1b3bc8` + `#ebf1ff` + 2px full border), amber `draft`/pending warning treatment (`#8a4b08` / `#fff7e6`), tight `2px–4px` corners, self-hosted `Be Vietnam Pro` with `tabular-nums`, and monospace reserved strictly for release/theorem/rule IDs.
- **STORY:** Visitor immediately checks release ID, `draft`/`reviewed=false` status, `[validFrom, validUntilExclusive)`, `SHA-256` boot check, and `01/07/2027` Z cutoff on the dark strip and Section 01; reads `1.1 → 1.2 → 1.3` compatibility rules (`L16` + `v2`/`v3` separation); verifies the 118-row pending legal ledger (cross-linking to `Phạm vi` for the 15-law directory); inspects `L1–L18` bounds (`Proofs.lean` P0 vs P1 `L8` & preview state) and out-of-proof limits; reviews zero-tracking and emergency recall steps; and returns to survey (preserving RAM) or home.
- **FIRST VIEWPORT:** Existing utility header (`Tuân thủ số`), asymmetric 210px sticky left rail (compact `draft` header + 5 TOC items + `Phạm vi` link) beside `<h1>Minh bạch & Phiên bản</h1>`, 1-sentence lead, slim `#0b1526` release strip, and opening rows of Section 01 (`Phát hành hiện hành & Cổng kiểm tra lúc tải trang`) inside the continuous white folio.
- **FORM:** Refined `transparency-3-folio-rail` (distilled to calm Read-mode folio without nested card grids per user steer), ordered candidate 3/6 (`3, 1, 5` deal), `seed:b413f3713d2a546d`, code-led Read build anchored by `.impeccable/mocks/decision/transparency-3-folio-rail.html`.
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
