# Design System: Tuân thủ số (`Qoreveil × Luật Tân Sơn`)

**Direction:** Carbon White Editorial (2px Architectural Radii) — pairing Carbon's architectural clarity on a pure white `#FFFFFF` canvas with a subtle uniform `2px` corner radius, crisp Civic Cobalt `#0043CE` primary controls, and warm, plain-Vietnamese legal guidance built first for non-IT household businesses and SMEs while remaining rigorous enough for large enterprises and engineering teams.

---

## 1. Visual Theme & Identity

- **Co-brand Lockup:** Pure editorial `IBM Plex Serif` typography (`Qoreveil × Luật Tân Sơn`) with a crisp Civic Cobalt `#0043CE` multiplication sign (`×`), zero decorative circle-plus badges or gimmicky icons. Full legal credit: `Công ty TNHH Luật Tân Sơn` (MST `0109413968`), author `Mạnh Nguyễn`.
- **Header & Footer:** Pure white Carbon sticky header (`#FFFFFF`, `1px solid #DDE3EC`, deep slate `#0F172A` ink, Cobalt `#0043CE` active indicator) with a permanently locked 2-cluster layout (Brand left, 4 unified nav links right — zero horizontal nav shift across every view and session state; no `#header-cta`). Sole paused-session return control is the sticky `#session-bar` (`#F0F5FF` wash, Cobalt dot, 3-level typographic progress on desktop, compact 1-row `~48px` `top: 0` sticky bar on `<= 640px`, single `← Quay lại khảo sát` CTA). Clean 2-tier 3-column footer grounded on whisper-light Cool Ice (`#F6F8FB`) with `#footer-home` (`Về trang tự rà soát`) + 4 unified nav links, subtle hover-only link underlines, and zero brand duplication.
- **Zero-Score Rule:** Never display compliance percentage scores or `"Đã tuân thủ"` labels. Always show exact counts across the 6 legally traceable statuses with dual signal (vivid color + distinct SVG icon).

---

## 2. Color Palette

| Role | Token | Hex | Usage |
| :--- | :--- | :--- | :--- |
| Ground (Pure White) | `--bg` | `#FFFFFF` | Page canvas (clean white) |
| Primary Surface | `--surface` | `#FFFFFF` | Header, cards, survey sheet, overview panel, tables |
| Subtle Surface (Crisp Ice) | `--surface-soft` | `#F7FAFE` | Unselected tiles, sticky progress rail, help boxes, chips, table headers, footer |
| Hover Surface | `--surface-hover` | `#EAF2FD` | Button & row hover states |
| Primary Ink | `--ink` | `#0F172A` | Primary text, headings, high-contrast labels (`17.85:1` on `#FFFFFF`) |
| Secondary Ink | `--ink-2` | `#334155` | Body prose and explanations (`10.35:1`) |
| Muted Ink | `--muted` | `#475569` | Helper text, metadata, captions (`7.58:1`) |
| Subtle Ink | `--subtle` | `#58677C` | Reference codes, footer headings (`5.76:1` on `#FFFFFF`, `5.50:1` on `#F7FAFE`) |
| Hairline Border | `--line` | `#DFE6F0` | Structural 1px cool dividers |
| Strong Border | `--line-strong` | `#BAC8DC` | Interactive inputs & filter chips |
| Dark Border | `--line-dark` | `#70829A` | Secondary button borders, radio dots, popovers (`3.92:1` UI contrast) |
| Brand Primary (Crisp Azure Cobalt) | `--accent` | `#0A58E5` | Primary CTA buttons, active filter chips, active nav underline, progress bar, border trace, `×` mark (`5.93:1` AA) |
| Primary Hover | `--accent-hover` | `#0744B8` | Primary CTA hover fill (`8.20:1`) |
| Strong Accent | `--accent-strong` | `#0849C4` | Links, section labels, accessible Cobalt ink (`6.93:1` on `#EEF5FF`) |
| Soft Accent Wash | `--accent-soft` | `#EEF5FF` | Selected cards, session return bar, guardrails, text selection |
| Accent Border | `--accent-border` | `#B8D2FD` | Selected card subtle border, session bar bottom rule |

### 6 Vivid Accessible Status Tokens (WCAG AA >= 4.5:1)

| Status | Vietnamese Label | Ink | Background | Border |
| :--- | :--- | :--- | :--- | :--- |
| `GAP` | `Cần làm` | `#C61D23` | `#FFF1F2` | `#F7B4B8` |
| `REVIEW` | `Cần xem xét riêng` | `#A14A06` | `#FFF8EB` | `#F5C77B` |
| `UNKNOWN` | `Thiếu thông tin` | `#6D28D9` | `#F5F2FF` | `#D4C2FC` |
| `OK` | `Đã có (theo tự khai)` | `#157347` | `#ECFBF2` | `#9CE0B9` |
| `EXEMPT` | `Được miễn (theo tự khai)` | `#0E7490` | `#ECFAFD` | `#9ADAE8` |
| `NA` | `Không áp dụng` | `#475569` | `#F4F6F9` | `#CBD5E1` |

### 3-Polarity Survey Answer Tones (`web/src/ui/question-ui.ts`)
- **`incident` (`S02`):** `Y` = danger (`#C61D23` / `#FFF1F2`), `N` = positive (`#157347` / `#ECFBF2`), `U` = caution (`#A14A06` / `#FFF8EB`).
- **`readiness` (compliance readiness checks):** `Y` = positive (`#157347` / `#ECFBF2`), `N` = gap (`#A14A06` / `#FFF8EB`), `U` = unknown (`#6D28D9` / `#F5F2FF`).
- **`neutral` (factual branching questions):** selected = Cobalt neutral (`#0033A0` / `#F0F5FF`), `U` = unknown (`#6D28D9` / `#F5F2FF`).

---

## 3. Typography (100% Self-Hosted WOFF2)

- **UI & Prose (`--font-sans`):** `IBM Plex Sans` (400, 500, 600, 700; Vietnamese + Latin-ext + Latin subsets in `web/src/assets/fonts/`).
- **Co-brand Lockup (`--font-serif`):** `IBM Plex Serif` (500, 600; Vietnamese + Latin-ext + Latin subsets).
- **Technical Codes (`--font-mono`):** `ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace` (used only inside collapsible technical verification drawers and subtle reference codes).
- **Type Scale:** Display H1 `clamp(1.85rem, 3.1vw, 2.55rem)` (`1.15` lh, `text-wrap: balance`), Page H1 `clamp(1.65rem, 2.6vw, 2.1rem)`, Step H1 `1.5rem`, Section H2 `1.125rem–1.25rem`, Body `1rem` (`1.55` lh), Cloze prose `1.08rem` (`1.85` lh), Controls/Labels `0.875rem–0.92rem`, Captions/Meta `0.75rem–0.84rem` with `font-variant-numeric: tabular-nums`.
- **Centralized Copy:** All UI strings live in `web/src/ui/copy.ts` for direct editorial maintenance.

---

## 4. Geometry, Layout & Components

- **Uniform `2px` Architectural Radii (`--radius: 2px`, `--r-xs`/`--r-sm`/`--r-md`):** Subtle, consistent `2px` corners across micro badges/tags, interactive controls/inputs/callouts, and cards/tiles/popovers/sheets (`calc(var(--r-md) - 1px)` inner fit on joined KPI tiles). Circular `50%` radii remain reserved for `.radio-dot`, `.cal-q-dot`, and `.session-bar-dot` indicators, with `999px` pill tracks for slim progress bars and `0px` enforced on `@media print`.
- **Homepage (3 Beats, CTA Above Fold on `1440×900`):**
  1. Asymmetric 7/5 hero (2-line headline + short subtitle left; 3-row architectural hairline facts right).
  2. 2×2 everyday activity selector (`.flow-card` with circular `.radio-dot` + clockwise border-trace animation) and primary `#start` CTA cleanly above `y = 900`.
  3. Clean 3-step horizontal strip below the fold.
- **Survey Workspace:**
  - Sticky `268px` left `.progress-ruler` with smooth `scaleX` progress bar, 7 steps, and clean `…` truncated question jump links; collapses on `<= 960px` into a single-row sticky bar pinned at `top: 0` (header unsticks on mobile) so Question 1 sits above the fold.
  - Flat group dividers (zero nested accordions) and hidden raw question IDs in survey prose.
  - Selective first-person inline cloze dropdowns (`"Đơn vị của tôi"` / `"Đơn vị"`) for natural confirmation items; segmented controls for short 3-choice checks; radio cards for multi-choice items.
  - Emergency alert (`S02 = Y`) expands inline directly beneath `S02` on Step 1 (never jumping to top of page); Steps 2–7 and Summary show only a slim top reminder bar.
  - Single full-width `Xem ví dụ & giải thích` box matching exact answer control width (`0px` diff).
- **Results (4 Natural Parts):**
  1. Overview panel with 6 uniform-baseline vivid KPI tiles (`0px` baseline spread) and offline PDF/Markdown/Print dock.
  2. Attention block (SC01, UNKNOWN questions, context callouts, collapsible scope summary).
  3. 3 Priority cards using CSS `subgrid` (`grid-row: span 5; grid-template-rows: subgrid`) so all `Phụ trách:` divider hairlines and footer rows align `0.0px` horizontally across all 3 columns.
  4. Expandable duty rows with fixed `196px` status badge column (`0px` title rail spread), default `Cần làm & xem xét` filter + reconciled filter chips (`Đã có`, `Được miễn`, `Không áp dụng`, `Tất cả`).
- **4 Unified Info Pages:** `Phạm vi & Pháp lý` (14+1 laws with hairline tabular filter chip counts + 6 status guide cards with `3px` colored top Carbon rules), `Quyền riêng tư` (production Cloudflare Pages lifecycle table), `Giới thiệu & Minh bạch` (editorial co-brand showcase + collapsible Lean 4 / 118-row verification drawer), `Liên hệ` (zero-`<form>` `mailto:` composer). Zero bottom action strips (`.info-bottom-actions` removed) so sticky `#session-bar` is the sole resume CTA when paused and footer `#footer-home` + header brand logo handle idle return.

---

## 5. Motion & Accessibility

- **Curves:** `--ease-productive: cubic-bezier(0.2, 0, 0.38, 0.9)` and `--ease-expressive: cubic-bezier(0.16, 1, 0.3, 1)`. Zero layout-property animations (`width`/`height`/`top`/`left`).
- **Clockwise 4-Edge Perimeter Border Trace:** Pure GPU-composited `clip-path: inset(...)` across `::before` (top L→R + right T→B, `180ms`) and `::after` (bottom R→L + left B→T, `360ms`) on `.flow-card.is-selected` and `.opt-card.is-selected`.
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` instantaneously settles transitions and renders full static borders (`animation: none; clip-path: none;`).
- **Security & Privacy Floor:** Strict CSP (`connect-src 'none'`, `style-src 'self'`, `script-src 'self'`, `font-src 'self'`), zero `innerHTML`, zero Web Storage/cookies, 1 fixed URL (`/`), `pagehide` DOM clear, total gzipped bundle <= 2 MiB (`772.3 KiB`).
