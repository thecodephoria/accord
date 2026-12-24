# Design System: Tuân thủ số (`Qoreveil × Luật Tân Sơn`)

**Direction:** Carbon White Editorial (`2px` Architectural Radii) — pairing Carbon's architectural clarity on a pure white `#FFFFFF` canvas with a uniform `2px` corner radius, crisp Azure Cobalt `#0A58E5` primary controls, flat Carbon surfaces, and plain-Vietnamese legal guidance built first for non-IT household businesses and SMEs while remaining rigorous enough for large enterprises and engineering teams.

---

## 1. Visual Theme & Identity

- **Isometric Brand Mark & Co-brand Lockup:** Three-facet isometric geometric mark (`.brand-mark`: Cobalt `#0A58E5` top cap + ink `#0F172A` left/right facets) paired with pure editorial `IBM Plex Serif` co-brand typography (`Qoreveil × Luật Tân Sơn`) and a Cobalt `#0A58E5` multiplication sign (`×`), zero decorative circle-plus badges. Full legal credit: `Công ty TNHH Luật Tân Sơn` (`MST 0109413968`), author `Mạnh Nguyễn`.
- **Co-brand Micro-Craft Scope:** Bidirectional partner hover highlighting (`:has(...)`) is scoped strictly to the About Showcase (`.about-partner-panel .cobrand-showcase`) and clickable `.brand-btn` in the header; `.cobrand-header` and the footer credit line remain static.
- **Header & Footer:**
  - Pure white Carbon sticky header (`#FFFFFF`, `1px solid #DCE3EE`, ink `#0F172A`, Cobalt `#0A58E5` active indicator) with a permanently locked 2-cluster layout (Brand left, 4 unified nav links right — zero horizontal nav shift across views; no `#header-cta`; mobile `<= 640px` uses clean CSS Grid on `.site-header .brand-cluster` with `>= 0.75rem` / `12px` `.cobrand-header` and zero negative-margin hacks).
  - Sole paused-session return control is the sticky `#session-bar` (`#EDF3FF` wash, Cobalt dot, 3-level typographic progress on desktop, compact 1-row sticky bar on `<= 640px`, single `← Quay lại khảo sát` CTA).
  - Clean 2-tier editorial footer grounded on Cool Ice Slate (`#F1F4F9`, slate `#BDC7D8` pipe dividers, white-framed `.fa-chip` pill with `#BDC7D8` border and `#0849C4` ink) with zero brand-lockup duplication: Tier 1 displays static editorial credit `Qoreveil × Công ty TNHH Luật Tân Sơn (MST 0109413968)` left + release/law date (`#version`) right; Tier 2 keeps all 5 navigation links (`#footer-home` `Về trang tự rà soát` with `aria-current="page"` and smooth scroll-to-top when at Home + 4 unified info links) and `.footer-disclaimer`.
- **Zero-Score Rule:** Never display compliance percentage scores or `"Đã tuân thủ"` labels. Always show exact counts across the 6 legally traceable statuses with dual signal (vivid color + distinct SVG icon).

---

## 2. Color Palette

All colors outside `:root` in `web/src/styles/app.css` reference semantic CSS custom properties (flat Carbon surfaces; zero gradient washes on `.flow-card.is-selected` or KPI `.count-card` tiles).

| Role | Token | Hex | Usage |
| :--- | :--- | :--- | :--- |
| Ground (Pure White) | `--bg` | `#FFFFFF` | Page canvas (clean white) |
| Primary Surface | `--surface` | `#FFFFFF` | Header, cards, survey sheet, overview panel, tables |
| Subtle Surface | `--surface-subtle` | `#F7F9FC` | Segmented tracks, radio cards, export dock, `NA` KPI tile |
| Soft Surface (Cool Ice Slate) | `--surface-soft` | `#F1F4F9` | Sticky progress rail, help boxes, chips, table headers, footer |
| Muted Surface | `--surface-muted` | `#E7ECF4` | Neutral cloze fill, tab count badges, secondary co-brand wash |
| Hover Surface | `--surface-hover` | `#DCE4F0` | Button & row hover states |
| Primary Ink | `--ink` | `#0F172A` | Primary text, headings, high-contrast labels (`17.85:1` on `#FFFFFF`) |
| Secondary Ink | `--ink-2` | `#293548` | Body prose and explanations (`12.1:1`) |
| Muted Ink | `--muted` | `#475569` | Helper text, metadata, captions (`7.58:1`) |
| Subtle Ink | `--subtle` | `#57657A` | Reference codes, footer metadata (`5.98:1` on `#FFFFFF`, `5.44:1` on `#F1F4F9`) |
| Inverse / On-Accent Ink | `--on-accent` | `#FFFFFF` | Primary & danger button labels, active filter chips |
| Hairline Border | `--line` | `#DCE3EE` | Structural 1px cool-slate dividers |
| Subtle Border | `--line-subtle` | `#E8EDF5` | Recessed zero-count KPI top rule |
| Strong Border | `--line-strong` | `#BDC7D8` | Interactive inputs, filter chips, footer pipes & `scrollbar-color` thumb |
| Dark Border | `--line-dark` | `#64748B` | Secondary button borders, radio dots (`4.76:1` UI contrast) |
| Popover Border | `--border-popover` | `#CBD5E1` | Cloze menu, `.ed-select-menu`, glossary popover |
| Brand Primary (Crisp Azure Cobalt) | `--accent` | `#0A58E5` | Primary CTA buttons, active filter chips, active nav underline, progress bar, border trace, `×` mark (`5.93:1` AA) |
| Primary Hover | `--accent-hover` | `#0744B8` | Primary CTA hover fill (`8.20:1`) |
| Strong Accent | `--accent-strong` | `#0849C4` | Links, section labels, dossier eyebrow, footer `.fa-chip` ink (`6.8:1` on `#EDF3FF`) |
| Soft Cobalt Wash | `--accent-soft` | `#EDF3FF` | Empty cloze fill, session return bar, guardrails, text selection |
| Soft Cobalt Border | `--accent-border` | `#B4CCF8` | Empty cloze border, session bar bottom rule, branch divider, link underlines |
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

- **Uniform `2px` Architectural Radii (`--radius: 2px`, `--r-xs`/`--r-sm`/`--r-md`):** Consistent `2px` corners across badges, controls, inputs, callouts, popovers, and cards (`calc(var(--r-md) - 1px)` inner fit on joined KPI tiles). Circular `50%` radii remain reserved for `.radio-dot`, `.cal-q-dot`, `.d1a-st-dot`, `.session-bar-dot`, and spinners; `999px` pill tracks for slim progress bars; `0px` enforced on `@media print`.
- **Homepage (Synced 1060px Editorial Split + Quiet Proof Strip):**
  1. Mirrors the Opening Briefing's `max-width: 1060px` container (`padding-top: clamp(64px, 11vh, 112px)`, `gap: clamp(56px, 8vh, 84px)`), `1.12fr / 0.88fr` (`gap: 80px`, `gap: 48px` at `<= 1024px`, `align-items: center` on desktop, stacking at `<= 860px` inside `max-width: 600px`) 2-column Carbon Editorial grid so transitioning Home → Briefing keeps balanced horizontal rhythm. Left column uses `IBM Plex Serif` (`600`) display H1 (`clamp(2rem, 3.1vw, 2.55rem)`, `1.14` lh), concise `var(--ink-2)` subtitle (`1.02rem`, `1.62` lh, `44ch`), primary `#start` CTA (`Bắt đầu rà soát →`, `46px` tall; full-width at `<= 640px`), and subtle note (`Miễn phí · Không cần đăng nhập`).
  2. Right column **Serene Architectural Dossier Sheet** (`.d1a-dossier`): pure white `#FFFFFF` surface (`border: 1px solid var(--line-subtle)`, `border-top: 2px solid var(--accent)`, generous `28px` horizontal padding; `18px` at `<= 640px`), zero tinted header or footer washes, and ultra-light paper shadow. No internal case/item codes (`T103`, `HS02`, etc.) on the outer surface. Transparent top header pairs `BÁO CÁO MẪU` left + obligation count right above full-width title `Hộ kinh doanh dùng đám mây & AI`, followed by a `4px` proportional distribution bar + up to 3 numeric legend items (Zero-Score Rule, no `%`), 3 monospace tabular priorities (`01`/`02`/`03`) with `6px` semantic dot (`.d1a-st-dot`) + inline status label (no row SVG icons), and a left-aligned transparent footer (`Xem báo cáo mẫu →` opening sample report `T103`, no metadata note).
  3. Full-width `1060px` quiet editorial proof strip (`.d1a-trust-ledger`) directly beneath the Hero (`border-top: 1px solid var(--line)` only; zero bottom border, zero column vertical dividers, zero grey chip boxes; `gap: 12px 24px`, 2-col at `<= 1024px`, 1-col at `<= 640px`). All four left-aligned claims are muted interactive proof links without trailing arrows (hovering turns text `--ink` and icon `--accent`): `14 văn bản luật VN` → Scope · `100% chạy tại máy` → Privacy · `Xuất PDF A4 & Word` → sample report · `Không chấm điểm %` → Scope.
- **Survey Workspace (ADR-005 Focus Canvas):**
  - Full-viewport one-decision-per-screen canvas on Carbon White with fixed `3px` Cobalt `.tf-top-progress`, sticky `.tf-header` (`top: 3px`, `min-height: 60px`, `border-bottom: 1px solid var(--line)`, `view-transition-name: site-header`, and horizontal inset aligned to `--wrap-max` so brand lockup stays pixel-locked across Home ↔ Briefing), and fixed `.tf-footer` carrying the primary CTA + stepper; compact `660px` leading question column, `2px` radii, and plain-Vietnamese copy without raw Lean variable IDs in primary UI.
  - Opening Briefing uses the locked `1060px` `1.12fr / 0.88fr` (`gap: 80px`, `52px` at `<= 1024px`, `align-items: center`, stacking at `<= 860px` inside `max-width: 600px`) 2-column Carbon Editorial grid with `Vào câu hỏi đầu tiên →` (`46px` tall; full-width at `<= 640px`, avoiding duplicate Home CTA wording), non-redundant operating-rule lead (`1.02rem`, `1.62` lh, `44ch`) + duration/tab-auto-clear facts (`border-top: 1px solid var(--line-subtle)`) + S01 scope disclosure on the left, and a borderless 7-chapter adaptive index (`.tf-brief-map`: transparent surface, zero card box or top accent border, single `border-left: 1px solid var(--line-subtle)` with `padding-left: 40px` / `28px` at `<= 1024px`, switching to `border-top` at `<= 860px`; core chapters highlight numeral in `--accent-strong` and label in semibold `--ink`) on the right; enters smoothly via `withViewTransition`. Then enters the adaptive sequence of 4 reality checklists (`CHK_DATA` sub-grouped Basic / Sensitive — Điều 38 / None-Unsure, `CHK_CLOUD`, `CHK_AI`, `CHK_ONLINE`) plus active question screens.
  - On-demand `.tf-drawer` (`aria-modal="true"`, inert background, focus trap, internal scroll, locked body scroll) lists active chapters, color+icon+`sr-only` status dots, and restart/reset actions with a dedicated reset confirmation (`Escape` cancels reset first).
  - Keyboard: `A–H` / `1–8` select when focus is on the question canvas (not utility buttons), `Enter` advances, `Alt+←/→` moves between screens, and arrow keys follow native WAI-ARIA `radiogroup` roving focus plus page scrolling. Pointer auto-advance waits `650ms` (manual for keyboard/reduced motion) and preserves notices. The exclusive `Chưa rõ` fallback option renders below a hairline separator (`.tf-choice.is-fallback`) so concrete answers and uncertainty never blur together; the Focus Canvas header mirrors the site's 2-row co-brand lockup at `421–720px` and keeps the single-row brand on narrower phones.
  - Glossary `.term-trigger` stays `display: inline` on touch (no wrapping break) with popover focus management; `.live-notice` anchors fixed above the footer without shifting the canvas; urgent reminder bar is compact single-row.
  - Semantic surface tokens include `--overlay-scrim` and `--shadow-drawer` so `survey.css` carries zero raw hex/rgba values. Question controls align with the Cobalt-Slate scheme: `#sheet-next-btn` uses `.tf-btn-primary` (`--accent`), `.tf-q-num-badge` uses soft Cobalt (`--accent-soft` / `--accent-border` / `--accent-strong`), and destructive warning confirmations (`#tf-scope-change-confirm-btn`, `#tf-branch-confirm`) use `.tf-btn-warning` (`--st-review-ink` / `--st-review-ink-strong`).
- **Results — Executive Dashboard Workspace (Direction 1 from `design-previews/results-redesign-v2/`):**
  1. Persistent left `.d1-sidebar` (`248px`, sticky below site header; collapses to horizontal scrollable `.d1-mobile-tabs` at `<= 980px`) with report navigation (`Tổng quan`, `Cần xử lý`, `Toàn bộ nghĩa vụ`, `Hồ sơ & Luật sư`) and 9 legal-domain shortcuts with status dots and tabular counts.
  2. Sticky `.d1-topbar` (`h1`, entity/stage/release meta, instant RAM `#results-search` with `/` shortcut, `Xem lại & sửa câu trả lời`, `Xuất PDF A4`) over calm `--surface-subtle` canvas with pure `#FFFFFF` `.d1-panel` cards.
  3. `[data-section="overview"]`: compact hairline `.page-facts` strip, optional `SC01` `.warning-card`, 6-cell `.counts-grid` KPI band (Zero-Score Rule, no `%`, no `"Đã tuân thủ"`) + proportional `.status-dist-bar`, and optional `.d1-unknown-banner` when `UNKNOWN > 0`.
  4. 2-column `.d1-exec-grid`: `[data-section="priorities"]` hairline priority rows (`01`/`02`/`03`, status badge, title, action, owner, `Xem chi tiết` opens Slide-Over Drawer) alongside `.res-topic-desk` 9-field horizontal stacked bar chart (`.d1-field-chart`, clicking filters duties by domain).
  5. `[data-section="attention"]`, `[data-section="duties"]` (5-tab `.duty-tab-rail` + subfilters + `.ed-select` topic dropdown + `Mở tất cả` / `Thu gọn` + `<details class="rule-card">` register rows paired with sibling `.d1-quick-read-btn`), `#res-profile-section` 2-column `.d1-profile-grid` (`.tf-op-profile` open + `.export-card`), and `[data-section="bottom-actions"]` next-step bar (live reports: `Làm khảo sát mới`; read-only sample: single PDF CTA). On `<= 640px` `.d1-mobile-tabs` becomes a 2×2 grid so all four destinations stay visible.
  6. Sample mode (`results(..., { sample: true })`): hero eyebrow `BÁO CÁO MẪU` carries the sample identity; there is no banner above the results canvas. Hero actions (`.hero-actions-sample`) form one clean horizontal row: idle → primary `Bắt đầu rà soát của bạn` + secondary sample export; paused survey session → matching-height outlined secondary `Bắt đầu rà soát mới` (overwrite confirmation) + secondary sample export in the same action cluster, vertically centered with the hero copy, with the single resume action owned by the top `.session-bar` (`#session-return`, dynamic `currentSession.returnLabel()` label) rather than duplicated in the hero. Sample export controls live only in the hero group, use `Tải báo cáo mẫu (PDF/Word/Markdown)` / `In báo cáo mẫu` labels and `bao-cao-mau-YYYY-MM-DD.*` filenames, and stamp `BÁO CÁO MẪU — KHÔNG PHẢI KẾT QUẢ CỦA ĐƠN VỊ` on every PDF/DOCX page, at the top of Markdown output, and in print. Sample viewing never mutates a paused survey session (no sample switcher).
  7. Pure-DOM **620px Slide-Over Reading Drawer** (`.d1-drawer` + `.d1-scrim`) with `←/→` (`j/k`) stepping, `Esc` close with focus restore, body scroll lock, clickable `sourceLink()` citations, dossier/tips/notes, and direct edit-question actions. Print (`@media print`) hides sidebar/tabs/topbar/chart/drawer/export and keeps all 44/49 open `<details class="rule-card">` criteria for A4 portrait.
- **4 Unified Info Pages & Print:** `Phạm vi & Pháp lý` (`/scope`: 14+1 laws with tabular filter counts + 6 semantic-bordered status guide cards), `Quyền riêng tư` (`/privacy`: 3-col hairline `.info-pillars-grid` + Cloudflare Workers lifecycle table + technical verification drawer), `Giới thiệu & Minh bạch` (`/about`, with `/transparency` alias: `.info-pillars-grid` + co-brand showcase + collapsible Lean 4 / 145-theorem / 118-row verification drawer with unbroken `h1 → h2 → h3` headings), `Liên hệ` (`/contact`: zero-`<form>` `mailto:` composer + 4-tone `.ac-copy-status`). Vite prerenders lightweight static HTML for these routes for SEO; the SPA hydrates them on load. Print (`web/src/styles/print.css`) formats `.page-hero` for A4 portrait and hides `.page-hero-actions` and `.home-journey-cta`.

---

## 5. Motion & Accessibility

- **Curves & Durations:** Unified physical curves `--ease-out: cubic-bezier(0.22, 1, 0.36, 1)`, `--ease-glide: cubic-bezier(0.32, 0.72, 0, 1)`, `--ease-exit: cubic-bezier(0.4, 0, 1, 1)` paired with IBM Carbon durations (`70ms`–`700ms`). Zero layout-property animations (`width`/`height`/`top`/`left`).
- **Homepage Motion:** Entrance-only settle (`riseIn`, `180ms`, `transform`/`opacity` only) across hero copy and the Dossier Sheet (`40ms` delay); disabled (`animation: none; opacity: 1; transform: none;`) under `@media (prefers-reduced-motion: reduce)`.
- **Progressive Web Platform & Micro-Interactions:** View Transitions (`withViewTransition`), `interpolate-size: allow-keywords` + `@starting-style` for drawers/popovers, and `@media (hover: hover) and (pointer: fine)` gating on interactive hover transforms (zero hover lift/shadow/icon-scale on static cards).
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` instantaneously settles transitions and renders full static borders (`animation: none; clip-path: none;`).
- **Accessibility & Touch Floor:**
  - `>= 44px` touch targets on `@media (max-width: 960px), (pointer: coarse)` including `.opt-unlock-btn`, `.rule-edit-link`, `.summary-row .link`, `.unknown-duty-link`, and `.rule-section ul li .source-link`.
  - WAI-ARIA `role="radiogroup"` on single-choice Focus Canvas screens and Contact topic pills (`.ac-pills`) with roving `tabIndex` and arrow-key navigation; `Alt+←/→` advances/returns without hijacking page scroll.
  - Mobile drawer sets `inert` on `.page-shell`, `#session-bar`, and `.site-footer`; Focus Canvas drawer sets `aria-modal="true"`, `inert` on background siblings, and traps `Tab` within the dialog.
  - Unbroken `h1 → h2 → h3 → h4` heading hierarchy across Results and About; boot `.catch(() => blocked('UNAVAILABLE'))` error card + `role="status"` `.boot-spinner`; `scrollbar-color: var(--line-strong) transparent` and `:visited` link contrast.
- **Security & Privacy Floor:** Strict CSP (`default-src 'none'`, `connect-src 'none'`, `style-src 'self'`, `script-src 'self'`, `font-src 'self'`, `form-action 'none'`, `worker-src 'none'`), zero `innerHTML`, zero cookies/`localStorage`/`IndexedDB`/service worker. Only one versioned per-tab `sessionStorage` key (`tuanthuso.session.v1`, try/catch with silent RAM-only fallback, max 480 minutes, never written for sample reports). Survey answers never enter URL/query/hash; info routes use clean pathname navigation (`/scope`, `/privacy`, `/about`, `/contact`). `pagehide` clears in-memory DOM while preserving session restore; total gzipped `dist/` bundle <= 2 MiB (enforced by `build:release`).
