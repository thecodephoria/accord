---
version: 1
slug: "web-src-ui-pages-scope-ts"
primary_target: "web/src/ui/pages/scope.ts"
related_targets: ["web/src/ui/pages/index.ts","web/src/styles/pages.css","web/src/ui/app.ts"]
---

# Surface Brief: Scope Page (Phạm vi rà soát — Tuân thủ số)

## Scope & Mode
- Primary target: `web/src/ui/pages/scope.ts`
- Related targets: `web/src/ui/pages/index.ts`, `web/src/styles/pages.css`, `web/src/ui/app.ts`
- Mode: **Read** (reference lookup surface with a single interactive legal-source filter)
- Audience & Job: Both solo builders/vibe-coding small teams/household businesses (`PRE_BETA`/`LIVE`) and enterprise legal/CTO/DPO reviewers (`LIVE`) scanning Phase 1 boundaries, active criteria groups, 11–14 modeled legal sources, the pending Law 39/2026/QH16 (`Z`, `01/07/2027`) gate, the 6 status definitions, and interpretation limits in under 15 seconds.
- Proof & Constraints: Inherit "The Swiss Compliance Workbench" from `DESIGN.md`; pure DOM APIs (`0 innerHTML`), zero inline styles, zero URL hash mutation, strict CSP (`style-src 'self'; connect-src 'none'; form-action 'none'`), zero compliance percentage scores, full `--mode core` safety (`profiles.full` stripped; `A/I/J/Z` absent from `core` `policy.sources`), WCAG 2.2 AA (`320px–1440px`, touch ≥ `44px`, contrast ≥ `4.5:1`, `prefers-reduced-motion`). Preserve fallback rendering for the remaining 4 info pages (`about`, `privacy`, `transparency`, `contact`).

## Direction contract

- **THESIS:** Distill **Phạm vi rà soát** into a calm Swiss reference sheet where Phase 1 In/Out boundaries scan statically in 5 seconds and a single interactive legal-source register (with dedicated `Chờ hiệu lực · 01/07/2027` gate inspection) carries all lookup weight — refusing stacked dual-toggle matrices, duplicated spec boxes, and compliance percentage scores.
- **OWN-WORLD:** Inherited pearl-alabaster architectural guide-grid (`#f5f7fa` + 1px `#e4e9f1` rails), crisp pure-white modular sheets (`#ffffff`), compact midnight-obsidian spec strip (`#0b1526`), sovereign indigo active filter focus (`#1b3bc8` + `#ebf1ff` wash with full 2px border), amber scheduled-Z pending treatment (`#8a4b08` / `#fff7e6`), tight `2px–4px` radii, self-hosted `Be Vietnam Pro` with `tabular-nums`, monospace reserved strictly for short ASCII codes, and 6 dual-signal status badges with stroke-1.75 SVG icons.
- **STORY:** Visitor immediately reads release/edition/scale/Z-cutoff on a single dark bar, scans the 8 active rule clusters + 3 entity/stage boundaries against the 4 Phase 1 exclusions, optionally filters the 11–14 legal sources (and inspects the fail-closed `Z` gate rule + 6 impacted rules on `Chờ hiệu lực · 01/07/2027`), reviews the 6 statuses and 4 interpretation limits, and returns directly to the survey (preserving RAM) or homepage.
- **FIRST VIEWPORT:** Existing white utility header (`Phạm vi` active, emerald RAM pill), compact 1-beat masthead (`<h1>Phạm vi rà soát & căn cứ pháp lý</h1>`, single lead sentence, slim `#0b1526` inline spec strip), leading directly into the static 2-column `Nội dung được đánh giá` / `Chưa đánh giá trong Phase 1` architectural sheet with the filterable legal source directory visible immediately below.
- **FORM:** Distilled hybrid of Hướng 3 (`scope-2-matrix`, boundary + 6-status/limits framing without the interactive 3×2 toggle grid) and Hướng 1 (`scope-1-workbench`, filterable legal source table with `Chờ hiệu lực · 01/07/2027` spotlight), ordered candidate 5/3/6 distilled on user steer, `seed:a7ee1d4b298f140e`, approved interactive HTML preview `.impeccable/mocks/preview-scope-combined.html`.
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
