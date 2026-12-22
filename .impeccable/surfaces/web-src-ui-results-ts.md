---
version: 1
slug: "web-src-ui-results-ts"
primary_target: "web/src/ui/results.ts"
related_targets: ["web/src/ui/copy.ts","web/src/styles/partials/results.css"]
---

# Surface Brief: Kết quả tự rà soát — Topic Desk Dashboard

## Scope & Mode
- Primary target: `web/src/ui/results.ts`; related: `web/src/ui/copy.ts`, `web/src/styles/partials/results.css`, `web/src/styles/app.css`.
- Mode: **Operate + Read** — triage and next actions first, legal detail on demand.
- Audience & Job: a non-IT household business owner, SME manager, or enterprise legal lead lands on a 44–49 obligation report and needs to know what to do first, which of 9 fields carries the load, and how to save or hand off the report without scrolling a wall of text.
- Constraints: keep all four `data-section` values and existing test hooks (`.count-card`, `.duty-tab`, `.rule-card`, `.priority-card`, `.export-card`, `.tf-op-profile`, `.unknown-card`, `.res-bottom-bar`); 100% RAM-only, zero `innerHTML`, centralized `UI_COPY`, self-hosted IBM Plex, WCAG 2.2 AA, no percentage scores. Visual world stays Carbon White Editorial.
- Direction source: surface roll `63b66d692ed573c4f66ac0d27dde724a` dealt 4/6/1; the user locked `topic-desk` (`topic-desk.html`) on the decision page.

## Direction contract

- **THESIS:** Own the **Topic Desk** — turn the report into one scannable control surface: six calm status counts, three ranked action rows, nine field tiles, and one inspector that answers “what is inside this field?” without scrolling. Refuse the long-form policy document and the six-tile hero-metric template.
- **OWN-WORLD:** Carbon White Editorial continued: pure white ground, cool `#E0E3E7` hairlines, `#F6F8FB` quiet surfaces, Civic Cobalt `#0A58E5` selection and primary controls, IBM Plex Sans UI with the serif co-brand lockup, 2px architectural corners, six semantic status tones with icons, and no heavy card shadows or decorative gradients.
- **STORY:** The reader sees the verdict shape in the six-status band, reads three prioritized actions in plain Vietnamese, understands the nine fields as small status maps, opens one field in the inspector, then drills into the full obligation list, exports the A4 PDF, or sends the 6 review items to Luật Tân Sơn.
- **FIRST VIEWPORT:** White Carbon header; compact report masthead with title, release/meta, visible scope/unit/44-obligation facts and edit + PDF actions; full-width six-cell KPI band with proportional status hairline; left column of three hairline priority rows followed by the 3×3 topic map; right sticky rail with the selected-topic inspector, collapsible operational profile, export dock, and disclaimer.
- **FORM:** Carbon White Editorial — Topic Desk, `seed:a4cb4e4171a0a6db` (surface round dealt 4/6/1; user locked `topic-desk`).
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
