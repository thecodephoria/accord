# Design System: Tuân thủ số (`Qoreveil × Luật Tân Sơn`)

**Direction:** Carbon White Editorial (`2px` Architectural Radii) — pairing Carbon's architectural clarity on a pure white `#FFFFFF` canvas with a uniform `2px` corner radius, crisp Azure Cobalt `#0A58E5` primary controls, flat Carbon surfaces, and plain-Vietnamese legal guidance built first for non-IT household businesses and SMEs while remaining rigorous enough for large enterprises and engineering teams.

---

## 1. Visual Theme & Identity

- **Isometric Brand Mark & Co-brand Lockup:** Three-facet isometric geometric mark (`.brand-mark`: Cobalt `#0A58E5` top cap + carbon `#141414` left/right facets) paired with pure editorial `IBM Plex Serif` co-brand typography (`Qoreveil × Luật Tân Sơn`) and a Cobalt `#0A58E5` multiplication sign (`×`), zero decorative circle-plus badges. Full legal credit: `Công ty TNHH Luật Tân Sơn` (`MST 0109413968`), author `Mạnh Nguyễn`.
- **Co-brand Micro-Craft Scope:** Bidirectional partner hover highlighting (`:has(...)`) is scoped strictly to the About Showcase (`.about-partner-panel .cobrand-showcase`) and clickable `.brand-btn` in the header; `.cobrand-header` and the footer credit line remain static.
- **Header & Footer:**
  - Pure white Carbon sticky header (`#FFFFFF`, `1px solid #E0E3E7`, carbon `#141414` ink, Cobalt `#0A58E5` active indicator) with a permanently locked 2-cluster layout (Brand left, 4 unified nav links right — zero horizontal nav shift across views; no `#header-cta`; mobile `<= 640px` uses clean CSS Grid on `.site-header .brand-cluster` with `>= 0.75rem` / `12px` `.cobrand-header` and zero negative-margin hacks).
  - Sole paused-session return control is the sticky `#session-bar` (`#F2F3F5` wash, Cobalt dot, 3-level typographic progress on desktop, compact 1-row sticky bar on `<= 640px`, single `← Quay lại khảo sát` CTA).
  - Clean 2-tier editorial footer grounded on Silver Neutral Gray (`#F4F5F6`, neutral `#C4CAD2` pipe dividers, white-framed `.fa-chip` pill with `#C4CAD2` border and `#0849C4` ink) with zero brand-lockup duplication: Tier 1 displays static editorial credit `Qoreveil × Công ty TNHH Luật Tân Sơn (MST 0109413968)` left + release/law date (`#version`) right; Tier 2 keeps all 5 navigation links (`#footer-home` `Về trang tự rà soát` with `aria-current="page"` and smooth scroll-to-top when at Home + 4 unified info links) and `.footer-disclaimer`.
- **Zero-Score Rule:** Never display compliance percentage scores or `"Đã tuân thủ"` labels. Always show exact counts across the 6 legally traceable statuses with dual signal (vivid color + distinct SVG icon).

---

## 2. Color Palette

All colors outside `:root` in `web/src/styles/app.css` reference semantic CSS custom properties (flat Carbon surfaces; zero gradient washes on `.flow-card.is-selected` or KPI `.count-card` tiles).

| Role | Token | Hex | Usage |
| :--- | :--- | :--- | :--- |
| Ground (Pure White) | `--bg` | `#FFFFFF` | Page canvas (clean white) |
| Primary Surface | `--surface` | `#FFFFFF` | Header, cards, survey sheet, overview panel, tables |
| Subtle Surface | `--surface-subtle` | `#F8F9FA` | Segmented tracks, radio cards, export dock, `NA` KPI tile |
| Soft Surface (Silver Neutral Gray) | `--surface-soft` | `#F4F5F6` | Sticky progress rail, help boxes, chips, table headers, footer |
| Muted Surface | `--surface-muted` | `#ECEEF1` | Neutral cloze fill, tab count badges, secondary co-brand wash |
| Hover Surface | `--surface-hover` | `#E5E8EC` | Button & row hover states |
| Primary Ink | `--ink` | `#141414` | Primary text, headings, high-contrast labels (`18.42:1` on `#FFFFFF`) |
| Secondary Ink | `--ink-2` | `#333333` | Body prose and explanations (`12.63:1`) |
| Muted Ink | `--muted` | `#4A4A4A` | Helper text, metadata, captions (`8.86:1`) |
| Subtle Ink | `--subtle` | `#595959` | Reference codes, footer metadata (`7.00:1` on `#FFFFFF`, `6.43:1` on `#F4F5F6`) |
| Inverse / On-Accent Ink | `--on-accent` | `#FFFFFF` | Primary & danger button labels, active filter chips |
| Hairline Border | `--line` | `#E0E3E7` | Structural 1px neutral dividers |
| Subtle Border | `--line-subtle` | `#EAECEF` | Recessed zero-count KPI top rule |
| Strong Border | `--line-strong` | `#C4CAD2` | Interactive inputs, filter chips, footer pipes & `scrollbar-color` thumb |
| Dark Border | `--line-dark` | `#767676` | Secondary button borders, radio dots (`4.54:1` UI contrast) |
| Popover Border | `--border-popover` | `#DCDCDC` | Cloze menu, `.ed-select-menu`, glossary popover |
| Brand Primary (Crisp Azure Cobalt) | `--accent` | `#0A58E5` | Primary CTA buttons, active filter chips, active nav underline, progress bar, border trace, `×` mark (`5.93:1` AA) |
| Primary Hover | `--accent-hover` | `#0744B8` | Primary CTA hover fill (`8.20:1`) |
| Strong Accent | `--accent-strong` | `#0849C4` | Links, section labels, footer `.fa-chip` ink, accessible Cobalt ink (`6.76:1` on `#F2F3F5`) |
| Soft Neutral Wash | `--accent-soft` | `#F2F3F5` | Empty cloze fill, session return bar, guardrails, text selection |
| Soft Neutral Border | `--accent-border` | `#C4CAD2` | Empty cloze border, session bar bottom rule, branch divider |
| Visited External Link | `--link-visited` | `#4F35A6` | `:visited` state on `.source-link`, `.info-ext-link`, `.scope-supp-link` (WCAG AA `>= 5.5:1` on `#FFFFFF`) |

### 6 Vivid Accessible Status Tokens (WCAG AA >= 4.5:1)

| Status | Vietnamese Label | Ink | Strong Ink | Background | Hover | Border |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GAP` | `Cần làm` | `#C61D23` | `#9F1218` | `#FFF1F2` | `#FFE6E8` | `#F7B4B8` |
| `REVIEW` | `Cần xem xét riêng` | `#A14A06` | `#7C3604` | `#FFF8EB` | `#FEEFD1` | `#F5C77B` |
| `UNKNOWN` | `Thiếu thông tin` | `#6D28D9` | `#5B21B6` | `#F5F2FF` | `#EAE2FF` | `#D4C2FC` |
| `OK` | `Đã có (theo tự khai)` | `#157347` | — | `#ECFBF2` | `#E9F9F0` | `#9CE0B9` |
| `EXEMPT` | `Được miễn (theo tự khai)` | `#0E7490` | — | `#ECFAFD` | `#E7F7FA` | `#9ADAE8` |
| `NA` | `Không áp dụng` | `#475569` | `#64748B` | `#F4F6F9` | `#EDF3FB` | `#CBD5E1` |

### 4-Tone Status Bars (`.export-status` & `.ac-copy-status`)
- **`is-pending`:** `--accent-soft` / `--accent-strong` / `--accent-border` (with `info` icon on Contact).
- **`is-success`:** `--st-ok-bg` / `--st-ok-ink` / `--st-ok-bd` (with `check` icon).
- **`is-warning`:** `--st-review-bg` / `--st-review-ink` / `--st-review-bd` (with `info` icon).
- **`is-error`:** `--st-gap-bg` / `--st-gap-ink` / `--st-gap-bd` (with `alert` icon).

### 3-Polarity Survey Answer Tones (`web/src/ui/question-ui.ts`)
- **`incident` (`S02`):** `Y` = danger (`#C61D23` / `#FFF1F2`), `N` = positive (`#157347` / `#ECFBF2`), `U` = caution (`#A14A06` / `#FFF8EB`).
- **`readiness` (compliance readiness checks):** `Y` = positive (`#157347` / `#ECFBF2`), `N` = gap (`#A14A06` / `#FFF8EB`), `U` = unknown (`#6D28D9` / `#F5F2FF`).
- **`neutral` (factual branching questions):** selected = pure `#FFFFFF` surface + `2px` Cobalt `#0A58E5` border / `#0849C4` ink, `U` = unknown (`#6D28D9` on `#FFFFFF` with `2px` border).

---

## 3. Typography (100% Self-Hosted WOFF2)

- **UI & Prose (`--font-sans`):** `IBM Plex Sans` Variable WOFF2 (`font-weight: 400 700`; 3 subset files: `vietnamese`, `latin-ext`, `latin` in `web/src/assets/fonts/`).
- **Co-brand Lockup (`--font-serif`):** `IBM Plex Serif` static (`500`, `600`; Vietnamese + Latin-ext + Latin subsets).
- **Technical Codes (`--font-mono`):** `ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace` (used inside collapsible technical verification drawers, reference codes, and export filenames).
- **Type Scale:** Display H1 `clamp(1.85rem, 3.1vw, 2.55rem)` (`1.15` lh, `text-wrap: balance`), Page H1 `clamp(1.65rem, 2.5vw, 2.125rem)`, Step H1 `1.5rem`, Section H2 `1.125rem–1.25rem`, Body `1rem` (`1.55` lh), Cloze prose `1.06rem` (`2.0` lh), Controls/Labels `0.875rem–0.92rem`, Captions/Meta `0.75rem–0.84rem` with `font-variant-numeric: tabular-nums` and mobile legibility floor `>= 0.75rem` (`12px`).
- **Centralized Copy:** All active UI strings live in `web/src/ui/copy.ts`.

---

## 4. Geometry, Layout & Components

- **Uniform `2px` Architectural Radii (`--radius: 2px`, `--r-xs`/`--r-sm`/`--r-md`):** Consistent `2px` corners across badges, controls, inputs, callouts, popovers, and cards (`calc(var(--r-md) - 1px)` inner fit on joined KPI tiles). Circular `50%` radii remain reserved for `.radio-dot`, `.cal-q-dot`, `.session-bar-dot`, and spinners; `999px` pill tracks for slim progress bars; `0px` enforced on `@media print`.
- **Homepage (3 Beats, CTA Above Fold):**
  1. Asymmetric 7/5 hero (2-line headline + short subtitle left; 3-row architectural hairline facts right).
  2. 2×2 everyday activity selector (`.flow-card` unselected on `--surface-soft` `#F4F5F6`; selected inverted to `#FFFFFF` with full `2px` Cobalt `#0A58E5` border, bold `700` title, circular `.radio-dot` + clockwise border-trace animation; compacted on `<= 640px` so `#start` stays near the fold) and primary `#start` CTA.
  3. Clean 3-step Carbon hairline strip (`.journey-grid` with `1px solid var(--line)` top/bottom/column dividers, zero card boxes) + closing `Chọn hoạt động ở trên ↑` secondary button scrolling smoothly to `#flows` and focusing the selected radio option.
- **Survey Workspace:**
  - Sticky `268px` left `.progress-ruler` with smooth `scaleX` progress bar, 7 steps, `74` short jump labels (`…` truncated), and honest shortcut hint (`Phím tắt: ↑/↓ chọn · Alt+←/→ đổi bước`; `1–5` numeric selection gated on `.has-open-menu` when a cloze dropdown is present); collapses on `<= 960px` into a single-row sticky bar pinned at `top: 0` so Question 1 sits above the fold.
  - Step 5 splits into `5a · Dịch vụ đám mây` and `5b · Trí tuệ nhân tạo` subtabs; free switching between `5a`/`5b`, while clicking `Tiếp tục` from `5b` with incomplete `5a` returns to `5a`, marks `.step5-subtab.has-missing`, and focuses the first missing `5a` item.
  - Flat group dividers (zero nested accordions) and hidden raw question IDs in survey prose.
  - Selective first-person inline cloze dropdowns (`"Đơn vị của tôi"` / `"Đơn vị"`): `.cloze-trigger[data-tone="empty"]` uses `--accent-soft` (`#F2F3F5`) with `1px solid var(--accent-border)` (`#C4CAD2`) and `2px solid var(--accent)` bottom border; selected triggers invert to `#FFFFFF` with `1px` border and `2px` underline (Cobalt `#0A58E5` for `neutral`, distinct from dashed glossary `.term-trigger`).
  - Emergency alert (`S02 = Y`) expands inline directly beneath `S02` on Step 1; Steps 2–7 and Summary show a slim top reminder bar.
  - Single full-width `Ví dụ & giải thích` box matching exact answer control width.
- **Results (4 Natural Parts):**
  1. Overview panel with `resultsHero`, promoted `SC01` `.warning-card` directly below `resultsHero` when active, 2-zone 6-tile KPI `.counts-grid` (flat Carbon surfaces; collapses from 3-col clusters to 1-col horizontal rows at `<= 520px` with `>= 12px` labels), proportional `.status-dist-bar`, and offline **PDF / Word (`.docx`) / Markdown / Print** Export Dock with 4-tone `.export-status`.
  2. Attention block (`UNKNOWN` cards, context callouts including Zero-Score `.context-callout.is-ok` when `open.length === 0 && counts.NA < findings.length`, collapsible scope summary).
  3. 3 Priority cards using CSS `subgrid` (`grid-row: span 5; grid-template-rows: subgrid`) so all `Phụ trách:` hairlines and footers align `0.0px` horizontally.
  4. Expandable duty rows with fixed `196px` status badge column, underline `.duty-tab-rail` + subfilters, `/` search, `.ed-select` topic dropdown, and `syncExpandAllState()` keeping `Mở tất cả` / `Thu gọn` synced on manual toggles and filter changes.
- **4 Unified Info Pages & Print:** `Phạm vi & Pháp lý` (14+1 laws with tabular filter counts + 6 semantic-bordered status guide cards), `Quyền riêng tư` (3-col hairline `.info-pillars-grid` + Cloudflare Pages lifecycle table), `Giới thiệu & Minh bạch` (`.info-pillars-grid` + co-brand showcase + collapsible Lean 4 / 118-row verification drawer with unbroken `h1 → h2 → h3` headings), `Liên hệ` (zero-`<form>` `mailto:` composer + 4-tone `.ac-copy-status`). Print (`web/src/styles/print.css`) formats `.page-hero` for A4 portrait and hides `.page-hero-actions` and `.home-journey-cta`.

---

## 5. Motion & Accessibility

- **Curves & Durations:** Unified physical curves `--ease-out: cubic-bezier(0.22, 1, 0.36, 1)`, `--ease-glide: cubic-bezier(0.32, 0.72, 0, 1)`, `--ease-exit: cubic-bezier(0.4, 0, 1, 1)` paired with IBM Carbon durations (`70ms`–`700ms`). Zero layout-property animations (`width`/`height`/`top`/`left`).
- **Progressive Web Platform & Micro-Interactions:** Clockwise 4-edge `clip-path: inset(...)` border trace (`150ms`/`300ms`) on `.flow-card.is-selected`, View Transitions (`withViewTransition`), `interpolate-size: allow-keywords` + `@starting-style` for drawers/popovers, reading-depth hairline, and `@media (hover: hover) and (pointer: fine)` gating on interactive hover transforms (zero hover lift/shadow/icon-scale on static cards).
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` instantaneously settles transitions and renders full static borders (`animation: none; clip-path: none;`).
- **Accessibility & Touch Floor:**
  - `>= 44px` touch targets on `@media (max-width: 960px), (pointer: coarse)` including `.opt-unlock-btn`, `.rule-edit-link`, `.summary-row .link`, `.unknown-duty-link`, and `.rule-section ul li .source-link`.
  - WAI-ARIA `role="listbox"` with `aria-labelledby`, `ArrowUp`/`ArrowDown`/`Home`/`End`, and `Tab`-close on both `.cloze-menu` and `.ed-select-menu`.
  - Mobile drawer sets `inert` on `.page-shell`, `#session-bar`, and `.site-footer`.
  - Unbroken `h1 → h2 → h3 → h4` heading hierarchy across Results and About; boot `.catch(() => blocked('UNAVAILABLE'))` error card + `role="status"` `.boot-spinner`; `scrollbar-color: var(--line-strong) transparent` and `:visited` link contrast.
- **Security & Privacy Floor:** Strict CSP (`connect-src 'none'`, `style-src 'self'`, `script-src 'self'`, `font-src 'self'`), zero `innerHTML`, zero Web Storage/cookies, 1 fixed URL (`/`), `pagehide` DOM clear, total gzipped `dist/` bundle <= 2 MiB (`974.9 KiB` / `0.95 MiB` across 17 files; initial shell `118.8 kB` gzip).
