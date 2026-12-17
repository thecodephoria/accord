---
version: 1
slug: "web-index-html"
primary_target: "web/index.html"
related_targets: ["web/src/styles/app.css","web/src/ui/copy.ts","web/src/ui/question-ui.ts","web/src/ui/home.ts","web/src/ui/app.ts","web/src/ui/results.ts","web/src/ui/about-contact.ts","web/src/ui/pages/scope.ts","web/src/ui/pages/privacy.ts"]
---

# Surface Brief: Tuân thủ số · Production Redesign (Carbon White Editorial)

## Scope & Mode
- Primary targets: `web/index.html`, `web/src/styles/app.css`, `web/src/ui/copy.ts`, `web/src/ui/question-ui.ts`, `web/src/ui/{app,dom,home,glossary,results,export,about-contact}.ts`, `web/src/ui/pages/{index,scope,privacy,shared}.ts`, `web/src/report-doc.ts`, `web/src/pdf.ts`
- Mode: **Operate + Read** across the assessment, results, and legal reference surfaces, with a crisp **Persuade** opening on the Homepage inside one unified Carbon White visual world.
- Audience & Job: Non-IT household businesses and SMEs in Vietnam without dedicated IT or legal departments, plus large enterprises and tech teams, completing a 5–10 minute browser-RAM digital compliance self-assessment and exporting a traceable A4 PDF report.
- Constraints: Live production (`full` profile, 49 criteria, 14 enacted laws + tracked Law Z, `state="approved"`, `reviewed=true`, `vn-2026.12.16`, valid until `2027-07-01`), single fixed URL, 100% RAM-only (`connect-src 'none'`, zero storage/cookies, zero `innerHTML`), strict CSP (`style-src 'self'`, `font-src 'self'`), gzipped bundle ≤ 2 MiB, centralized UI copy (`web/src/ui/copy.ts`), 4 unified secondary pages (`Phạm vi & Pháp lý`, `Quyền riêng tư`, `Giới thiệu & Minh bạch`, `Liên hệ`), WCAG 2.2 AA, full `prefers-reduced-motion`.

## Direction contract

- **THESIS:** Own the **Carbon White Legal Instrument** — pairing IBM Carbon's crisp 0px architectural clarity on a pure white `#FFFFFF` ground with Civic Cobalt `#0043CE` primary controls and warm plain Vietnamese prose for non-IT businesses, refusing heavy gray/brown palettes, dark/technical developer workbenches, walls of introductory copy, and compliance percentage scores.
- **OWN-WORLD:** Pure white topbar (`#FFFFFF`) with `1px solid #DDE3EC` cool hairline, pure white page ground (`#FFFFFF`), whisper-light Cool Ice subtle surfaces (`#F6F8FB`) for secondary rails, unselected tiles, chips, and footer, Deep Slate ink (`#0F172A`), and Civic Cobalt primary actions & highlights (`#0043CE`, hover `#00319E`, soft wash `#F0F5FF`, border `#B8CEFA`) cleanly separated from 6 vivid high-contrast status hues (`#C61D23`, `#A14A06`, `#6D28D9`, `#157347`, `#0E7490`, `#475569`), 0px sharp architectural corners, self-hosted `IBM Plex Sans` + `IBM Plex Serif` (pure typographic `Qoreveil × Luật Tân Sơn` lockup), clockwise perimeter border-trace animation on card selection, 3-polarity semantic survey option colors, inline `S02` emergency guidance, CSS `subgrid` priority cards, and synced white-header Cobalt A4 PDF.
- **STORY:** A non-IT shop owner, SME manager, or enterprise legal lead reads the 7/5 opening in 2 seconds on a crisp pure-white canvas, selects one of four everyday data activities, glides through an uncluttered step flow with an ice-tinted sticky progress ruler and selective first-person inline dropdowns ("Đơn vị của tôi / Đơn vị"), and leaves with 3 aligned priority actions and an offline A4 PDF bearing `Qoreveil × Luật Tân Sơn`.
- **FIRST VIEWPORT:** White Carbon header (`Tuân thủ số` | pure serif `Qoreveil × Luật Tân Sơn` | 4 unified nav links | crisp Civic Cobalt CTA); asymmetric 7/5 hero (2-line headline + 1 short subtitle left; 3-row hairline summary right); 2×2 everyday activity selector with circular radio indicators, clockwise Cobalt border-trace animation, and primary Civic Cobalt `Bắt đầu rà soát →` button completely above `y=900` on `1440×900`.
- **FORM:** Carbon White Editorial, `seed: none (pinned)` — user pinned pure white ground (`#FFFFFF`), Civic Cobalt (`#0043CE`) primary controls & palette synced to Web + A4 PDF, preserving the existing Carbon 0px layout, 7/5 hero, clockwise border trace, CSS subgrid priority alignment, pure serif lockup, and 2-tier clean footer.
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
