---
name: Tuân thủ số
description: Stripe Atlas × Swiss Wayfinding visual system for Vietnamese digital compliance self-assessment.
colors:
  pearl-canvas: "#f5f7fa"
  pure-surface: "#ffffff"
  subtle-surface: "#eef2f7"
  midnight-obsidian: "#0b1526"
  obsidian-surface: "#122138"
  rail-hairline: "#e4e9f1"
  border-subtle: "#d5dee9"
  border-strong: "#94a3b8"
  ink-primary: "#0b1526"
  ink-secondary: "#334155"
  ink-muted: "#475569"
  ink-on-dark: "#f8fafc"
  ink-on-dark-muted: "#9eb0c7"
  sovereign-indigo: "#1b3bc8"
  sovereign-indigo-deep: "#142ea3"
  indigo-tint: "#ebf1ff"
  indigo-tint-strong: "#dce6ff"
  surgical-emerald: "#0d7a5f"
  emerald-tint: "#e7f6f1"
  status-gap-ink: "#9a1b1b"
  status-gap-bg: "#fef1f1"
  status-review-ink: "#8a4b08"
  status-review-bg: "#fff7e6"
  status-unknown-ink: "#56328a"
  status-unknown-bg: "#f4effc"
  status-ok-ink: "#0b6b52"
  status-ok-bg: "#eaf7f2"
  status-exempt-ink: "#1e4d78"
  status-exempt-bg: "#edf4fb"
  status-na-ink: "#475569"
  status-na-bg: "#f1f5f9"
typography:
  display:
    fontFamily: "Be Vietnam Pro, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "2.72rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.032em"
  headline:
    fontFamily: "Be Vietnam Pro, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1.65rem"
    fontWeight: 700
    lineHeight: 1.24
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Be Vietnam Pro, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1.04rem"
    fontWeight: 600
    lineHeight: 1.45
    letterSpacing: "0em"
  body:
    fontFamily: "Be Vietnam Pro, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 400
    lineHeight: 1.58
    letterSpacing: "0em"
  label:
    fontFamily: "Be Vietnam Pro, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "0.055em"
    fontFeature: "tnum"
  code:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
    fontSize: "0.76rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "0em"
    fontFeature: "tnum"
rounded:
  xs: "2px"
  sm: "3px"
  md: "4px"
spacing:
  space-1: "4px"
  space-2: "8px"
  space-3: "12px"
  space-4: "16px"
  space-5: "20px"
  space-6: "24px"
  space-8: "32px"
  space-10: "40px"
components:
  button-primary:
    backgroundColor: "{colors.sovereign-indigo}"
    textColor: "{colors.pure-surface}"
    rounded: "{rounded.sm}"
    padding: "11px 22px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.sovereign-indigo-deep}"
    textColor: "{colors.pure-surface}"
  button-secondary:
    backgroundColor: "{colors.pure-surface}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.sm}"
    padding: "10px 17px"
    height: "44px"
  choice-card:
    backgroundColor: "{colors.pure-surface}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.sm}"
    padding: "15px 16px"
  choice-card-selected:
    backgroundColor: "{colors.indigo-tint}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.sm}"
    padding: "14px 15px"
  spec-ticket:
    backgroundColor: "{colors.midnight-obsidian}"
    textColor: "{colors.ink-on-dark}"
    rounded: "{rounded.md}"
    padding: "20px"
  status-badge-gap:
    backgroundColor: "{colors.status-gap-bg}"
    textColor: "{colors.status-gap-ink}"
    rounded: "{rounded.xs}"
    padding: "4px 9px"
---

# Design System: Tuân thủ số

## Overview
**Creative North Star: "The Swiss Compliance Workbench"**

Tuân thủ số treats Vietnamese digital compliance self-assessment like a calibrated institutional instrument rather than a marketing funnel or a bureaucratic form. Drawing from Stripe Atlas's structural precision and Swiss Federal Wayfinding's calm spatial clarity, every screen sits on an aligned pearl-alabaster coordinate field (`#f5f7fa`) crossed by hairline vertical rails (`#e4e9f1`), anchored by pure white modular surfaces (`#ffffff`) and high-authority midnight-obsidian specification plates (`#0b1526`).

Visual authority comes from typographic proportion, strict alignment, and restrained color discipline — never soft card shadows, decorative illustrations, or percentage compliance scores. Every interactive control carries tight architectural corners (`2px–4px`) and unmistakable selection cues so solo builders preparing a beta launch and enterprise legal reviewers auditing live flows share one effortless, high-trust workspace.

**Key Characteristics:**
- Spotless pearl-alabaster ground (`#f5f7fa`) with 1px architectural column rails (`#e4e9f1`) and crisp pure-white working surfaces (`#ffffff`).
- Midnight-obsidian focal plates (`#0b1526`) reserved strictly for live configuration specifications, the floating survey-return bar, and the Results Tier 1 executive header.
- Tight Swiss corner geometry (`2px`, `3px`, `4px`) paired with unmistakable selected-card states (`2px` sovereign-indigo border, `#ebf1ff` wash, solid indigo index chip, `"Đang chọn"` badge, and filled check icon).
- Six distinct WCAG AA semantic compliance status palettes paired with bespoke single-weight SVG icons — never communicating status by color alone.
- Zero external assets: self-hosted Vietnamese `Be Vietnam Pro` typography, pure DOM construction (0 `innerHTML`), and complete `prefers-reduced-motion` compliance.

## Colors
A high-clarity daylight neutral architecture anchored by Midnight Obsidian (`#0b1526`) and punctuated by Sovereign Indigo (`#1b3bc8`) for active navigation and selection, Surgical Emerald (`#0d7a5f`) strictly for the local-RAM signal, and six distinct semantic palettes for legal statuses.

### Primary
- **Sovereign Indigo** (`#1b3bc8`): Primary CTAs (`Bắt đầu bước 1/7`, `Tiếp tục`, `Xem kết quả`), active wayfinding nodes, selected card borders/chips, glossary dotted underlines, and keyboard focus rings.
- **Sovereign Indigo Deep** (`#142ea3`): Hover state for primary buttons and links on light surfaces.
- **Indigo Tint** (`#ebf1ff`) & **Indigo Tint Strong** (`#dce6ff`): Selected card wash, active navigation pill fill, keyword emphasis highlight, and text selection background.

### Secondary
- **Midnight Obsidian** (`#0b1526`) & **Obsidian Surface** (`#122138`): Live Assessment Specification Ticket on Homepage, floating session-return banner, and Results Tier 1 overview header.
- **Surgical Emerald** (`#0d7a5f`): Hardware-grade status indicator strictly for the `100% RAM · 0 kết nối mạng` pill, completed step segments, and privacy shield icon.

### Neutral
- **Pearl Canvas** (`#f5f7fa`): Page backdrop carrying the 1px vertical architectural rails (`#e4e9f1`).
- **Pure Surface** (`#ffffff`): Primary working panels, header, footer, question fieldsets, and criterion accordions.
- **Border Subtle** (`#d5dee9`) & **Border Strong** (`#94a3b8`): Structural 1px borders at rest and elevated hover/popover edges.
- **Ink Primary** (`#0b1526`), **Ink Secondary** (`#334155`), **Ink Muted** (`#475569`): Body and metadata hierarchy guaranteeing ≥ 4.5:1 contrast across light and tinted surfaces.

### Semantic Statuses (6 States)
- **GAP — Cần thực hiện** (`#9a1b1b` ink on `#fef1f1` bg, `#efc0c0` border) + alert triangle icon.
- **REVIEW — Cần rà soát riêng** (`#8a4b08` ink on `#fff7e6` bg, `#edd095` border) + clock/compass icon.
- **UNKNOWN — Chưa đủ thông tin** (`#56328a` ink on `#f4effc` bg, `#d4c3ee` border) + question-circle icon.
- **OK — Đã thực hiện theo tự khai** (`#0b6b52` ink on `#eaf7f2` bg, `#a7dbca` border) + check-circle icon.
- **EXEMPT — Có ngoại lệ theo tự khai** (`#1e4d78` ink on `#edf4fb` bg, `#b8d1ea` border) + shield-minus icon.
- **NA — Không kích hoạt tiêu chí** (`#475569` ink on `#f1f5f9` bg, `#cbd5e1` border) + minus-circle icon.

### Named Rules
- **The Full-Border Selection Rule.** Every selected card, flow tile, and survey option uses a full 2px Sovereign Indigo border (`#1b3bc8`), full Indigo Tint fill (`#ebf1ff`), solid indigo `"Đang chọn"` badge, and filled check icon — never a decorative one-sided bar on a rounded box.
- **The Dual-Signal Status Rule.** Never render any of the six compliance states with color alone; always pair the semantic palette with its dedicated stroke-1.75 SVG glyph and Vietnamese label.
- **The Zero-Score Rule.** Never express compliance as a percentage, progress ring, or "Đã tuân thủ" badge; tabular numerals count exact criteria per status only.

## Typography
**Display, Body & Label Font:** Self-hosted `Be Vietnam Pro` (`Regular` 400 and `SemiBold` 600/700, subset for Vietnamese NFC under `font-src 'self'`) with tabular numerals (`font-variant-numeric: tabular-nums`) on all counters, timestamps, and step indices. **Code Font:** System monospace reserved strictly for short ASCII rule/question IDs (`S01`, `XB01`, `01`–`04`) so Vietnamese diacritics never fall back to mismatched monospace metrics.

### Hierarchy
- **Display** (`700`, `clamp(1.85rem, 3.1vw, 2.72rem)`, line-height `1.15`, tracking `-0.032em`, max-width `22ch`): Homepage main heading.
- **Headline** (`700`, `clamp(1.35rem, 2.4vw, 1.75rem)`, line-height `1.24`, tracking `-0.025em`): Survey step headings, Results tier headings, and section titles.
- **Title** (`600–700`, `0.98rem–1.04rem`, line-height `1.35–1.45`): Question legends, selectable card titles, and criterion rows.
- **Body** (`400`, `0.9rem–0.95rem`, line-height `1.58`, measure `65–75ch`): Legal explanations, guidance notes, and popover definitions.
- **Label** (`700`, `0.73rem–0.76rem`, uppercase, tracking `0.055em`, tabular-nums): Workbench bay headers (`0A`, `0B`), spec ticket header, and rule section subheads.

## Layout
- **Container:** `.wrap` constrained to `min(1200px, calc(100% - 2rem))` on Homepage and Results; `.form-workbench` spans `min(1140px, 100%)` pairing a `224px` frameless floating Swiss Vernier ruler (`.swiss-caliper`) with a continuous Swiss flat sheet (`.swiss-sheet`), while `.work-shell` (`max-width: 52rem`) serves Summary and Out-of-Scope states.
- **Architectural Guide Rails:** `.page-grid` projects four crisp 1px vertical rails aligned to the `1200px` frame (`±600px`, `±200px`).
- **Homepage Asymmetric Grid:** `1.58fr / 1fr` hero splitting the Swiss 3-stage wayfinding rail + display headline from the midnight-obsidian live spec ticket, directly above a unified `0.86fr / 1.14fr` workbench (`0A` stacked context bay + `0B` 2×2 flow grid) and integrated action footer.
- **Breakpoints:** Desktop `1280px–1440px+`, tablet/compact `<= 1024px` (workbench stacks to 1 column; 6 status cards become 3×2), form collapse `<= 860px` (`.swiss-caliper` collapses to a compact sticky strip; `.q-margin-num` yields to inline `Câu k/N` badges; `Có / Không / Chưa rõ` switches stack cleanly; multi-clause grids collapse to 1 column), mobile `<= 720px` (2-row sticky header; 2×2 flow grid becomes 1 column; 6 status cards become 2×3; `scroll-margin-top: 8.5rem`), narrow mobile `<= 390px` down to `320px` with zero horizontal overflow.

## Elevation & Depth
Structural hairline borders do the primary separation work; soft ambient elevation appears only on the unified Homepage workbench and floating glossary popovers — zero colored outer selection glow halos anywhere.

### Shadow Vocabulary
- **Workbench Rest:** `0 1px 2px rgba(11, 21, 38, 0.04), 0 10px 28px rgba(11, 21, 38, 0.04)` — grounds the unified Step-Zero workbench over the vertical rail field.
- **Floating Popover:** `0 12px 32px rgba(11, 21, 38, 0.14), 0 2px 6px rgba(11, 21, 38, 0.08)` — lifts the legal/technical glossary popover cleanly above body text.

## Shapes
- **Tight Swiss Architectural Geometry:** `--radius-xs: 2px` (badges, index chips, inline `<mark>` highlights, overview tags), `--radius-sm: 3px` (buttons, selectable cards, radio rows, wayfinding pills, status legend items), `--radius-md: 4px` (unified workbench container, midnight spec ticket, question cards, Results overview panel, glossary popover).
- **1px Structural Borders:** Consistent `1px solid #d5dee9` at rest, upgrading to `2px solid #1b3bc8` on selected states (with 1px padding compensation to eliminate layout jitter) and `2px solid #9a1b1b` on missing-answer error states.

## Components
- **Primary & Secondary Buttons (`.btn`, `.btn-primary`):** Sharp `3px` corners, minimum `44px` height, `0.6rem 1.05rem` padding. Primary fills Sovereign Indigo (`#1b3bc8`) with white ink, darkening to `#142ea3` on hover; disabled falls back to `#eef2f7` with `#64748b` text.
- **Selectable Context & Flow Cards (`.choice-card`, `.flow-card`):** Tactile white architectural plates (`3px` radius, `1px` subtle border). Selected state activates `2px` Sovereign Indigo border, `#ebf1ff` wash, solid indigo index chip (`01`), solid indigo `"Đang chọn"` badge, and filled indigo checkmark SVG (zero outer halo ring).
- **Midnight Live Spec Ticket (`.spec-ticket`):** Signature dark `#0b1526` readout plate (`4px` radius) with subtle translucent row dividers, `#bfd6ff` uppercase header, and live-updating `Bối cảnh` / `Luồng xét` / `Bảo mật` values.
- **Frameless Swiss Vernier Caliper (`.swiss-caliper`):** Sticky left track etched directly onto `#f5f7fa` (`2px` vertical thermometer spine + 7 step ticks + expanded clickable question ticks with gliding cursor and semantic square pips), collapsing cleanly at `<= 860px`.
- **Swiss Flat Sheet & Flush Kleene Switch (`.swiss-sheet`, `.q-row`, `.kleene-switch`, `.clause-grid`):** Continuous pure-white folio (`2px` radius) divided by 1px hairline rules with a `52px` left numbering column (`.q-margin-num`), contiguous parent-child `L`-branch lines (`.q-branch-elbow`), borderless `<fieldset class="q-fieldset">` + `<legend>` (zero border-straddling bug), inline-right flush 3-cell Kleene switch (`Có` `#0b6b52` / `Không` `#0b1526` / `Chưa rõ` `#8a4b08`) anchored beside `Cách xác định`, and compact 2-column `.clause-grid` options.
- **Glossary Trigger & Popover (`.term-trigger`, `.glossary-popover`):** Dotted Sovereign Indigo underline opening via hover (140ms open / 220ms grace), click/tap, or keyboard (`Tab`/`Enter`/`Esc`), anchored cleanly below multi-line question legends and viewport-clamped for `320px` screens.
- **4-Tier Results & Collapsible Criterion Cards (`.overview-panel`, `.counts-grid`, `.priority-card`, `.rule-card`):** Top `#0b1526` overview + 6 equal-height clickable status cards + export dock → Tier 2 callouts & `UNKNOWN` jump cards → Tier 3 numbered `01–03` priority cards → Tier 4 filterable collapsed criterion rows with bulk Expand/Collapse and full `printAll()` expansion.

## Do's and Don'ts

### Do:
- **Do** keep every corner radius within `2px–4px` (`--radius-xs/sm/md`) to preserve Swiss architectural crispness.
- **Do** show selected card states with full `2px solid #1b3bc8` borders, `#ebf1ff` wash, solid indigo `"Đang chọn"` badges, and filled check icons.
- **Do** keep all interactive touch targets ≥ `44 × 44 CSS px` and contrast ≥ `4.5:1` across both light and `#0b1526` surfaces.
- **Do** render every UI element and SVG icon via pure DOM APIs (`dom.ts`) with zero `innerHTML`, zero external network requests, and full `prefers-reduced-motion` support.
- **Do** anchor glossary popovers below multi-line `.question-legend` containers (flipping above only on bottom overflow) so question prose is never sliced.

### Don't:
- **Don't** add compliance percentages, radial score rings, or "Đã tuân thủ" badges anywhere on Homepage, Results, or Info pages.
- **Don't** add outer selection glow rings (`box-shadow: 0 0 0 ...`) on selected frames or place borders directly on `<fieldset>` where `<legend>` borders can straddle text.
- **Don't** place decorative one-sided accent bars on rounded cards or kickers/eyebrows above headings.
- **Don't** use raw monospace fonts (`Menlo`/`Consolas`) for Vietnamese uppercase prose labels; keep Vietnamese UI text in self-hosted `Be Vietnam Pro` with `tabular-nums`.
- **Don't** pre-fill `S03`/`S04` answers from the Homepage `0A` preview switcher or mutate `policy/*`, `data/*`, or evaluation logic during UI work.
- **Don't** load external web fonts, third-party scripts, or browser persistence APIs (`localStorage`, `sessionStorage`, `IndexedDB`, cookies, URL hash/query).
