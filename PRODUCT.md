# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Designed first for **non-IT household businesses and SMEs in Vietnam without dedicated IT or legal teams** (shops, clinics, service providers, F&B, agencies, manufacturers, online sellers), while remaining rigorous and complete for **large enterprises** (COOs, legal/compliance leads, CTOs) and **indie/vibe-coding product teams**.

## Product Purpose

**Tuân thủ số** is a free, Vietnamese-language, browser-only self-assessment tool for digital compliance in Vietnam (digital data, personal data protection, cloud/AI, cross-border transfer, cybersecurity, and information systems). In 5 to 10 minutes, a business owner or team evaluates **the entire unit's digital operations** in one unified adaptive triage-first survey (up to 7 steps, auto-hiding irrelevant steps with dynamic consecutive numbering `1/N … N/N`) and goes straight to a clear action plan with legal citations and an offline-generated A4 PDF report.

## Positioning

A calm, approachable, trustworthy public-interest compliance tool co-created by **Qoreveil × Luật Tân Sơn** (Công ty TNHH Luật Tân Sơn). Every rule is mathematically verified in Lean 4 and evaluated 100% locally in the browser (temporary per-tab `sessionStorage` with silent RAM-only fallback) with zero login, zero tracking, and zero data leaving the device — while speaking plain, natural Vietnamese up front and placing deep technical verification (Lean 4 theorems `L1–L19`, SHA-256 integrity, CSP, vibe-coding/BaaS tips) cleanly in an expandable secondary layer.

## Operating Context

- **Production status:** Live public release (`full` profile: 49 criteria, 14 enacted Vietnamese legal texts + 1 tracked upcoming law `Z`, `state="approved"`, `reviewed=true`, valid through `2027-07-01`, hosted on Cloudflare Pages).
- Two operating stages: **Đang hoạt động** (`LIVE`) and **Đang chuẩn bị ra mắt** (`PRE_BETA`).
- Scope: **Toàn bộ hoạt động số của đơn vị** (single unified survey with cautious whole-unit answering guidance; internal `FlowKind` retained only for compatibility with the verified policy engine).
- Consolidated information architecture: **Minimalist Home** (Hero with primary `Bắt đầu rà soát` + `Xem báo cáo mẫu` defaulting to `T103`, plus compact 3-step strip) → **Adaptive Triage-first Survey** (live progress ruler with dynamic `1/N … N/N` numbering, selective first-person inline cloze dropdowns using "Đơn vị của tôi" / "Đơn vị", inline scope guidance for `S01 = N/U`, no `5a/5b` split) → **Results** (action-first 4 sections + A4 PDF + on-demand `Xem lại & sửa câu trả lời` summary view), plus **4 unified secondary pages**: **Phạm vi & Pháp lý**, **Quyền riêng tư**, **Giới thiệu & Minh bạch**, and **Liên hệ**.

## Capabilities and Constraints

- **Strict technical invariants (never break):**
  - Local-only processing, single fixed URL (no query/hash routing), zero network calls after load (`connect-src 'none'`), zero `localStorage`/`IndexedDB`/cookies/service workers. Active survey sessions (answers, current step/question, active screen) persist by default in versioned per-tab `sessionStorage` (`tuanthuso.session.v1`) wrapped in `try/catch` with silent RAM-only fallback on storage error or schema mismatch; sample reports (`T101`/`T01`) are never saved; no `beforeunload` prompt is enabled; reset clears both RAM and `sessionStorage`.
  - Strict CSP (`web/public/_headers`): `default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'none'; form-action 'none'; frame-ancestors 'none'; worker-src 'none'`. No external CDNs, no inline scripts/styles, zero `innerHTML`.
  - Vanilla TypeScript + Vite + static CSS architecture; total gzipped bundle ≤ 2 MiB (including bundled Vietnamese fonts for PDF).
  - Never display compliance percentages, overall scores, or "Đã tuân thủ" labels.
  - Keep all 6 semantic statuses unmistakable with both color and non-color icons/symbols (`GAP`, `REVIEW`, `UNKNOWN`, `OK`, `EXEMPT`, `NA`).
  - Centralize all UI copy strings into a dedicated single file (`web/src/ui/copy.ts`) so the owner can easily revise wording later.
  - Clear all in-memory session DOM on `pagehide` (preserving `sessionStorage` for reloads) and restore cleanly on `pageshow.persisted` (bfcache) when a valid session exists.

## Brand Commitments

- Product name: **Tuân thủ số**.
- Co-brand lockup: **Qoreveil × Luật Tân Sơn** — refined, quiet luxury typographic treatment featured across header/hero, footer, and A4 PDF report; full legal credit **Công ty TNHH Luật Tân Sơn** (MST `0109413968`) and author **Mạnh Nguyễn** in footer and About.
- Complete independent redesign (zero visual carryover from previous design sessions or old `DESIGN.md`).
- Evaluate 3 cohesive design-system directions via interactive previews before final full-site build: **Carbon** (IBM editorial clarity), **DaisyUI** (warm approachable SME clarity), and **Chakra** (spacious modern calm).
- Refined, purposeful editorial motion throughout page transitions, progress ruler, dynamic branch reveal, and interactive controls with full `prefers-reduced-motion` support.

## Accessibility & Inclusion

- Target standard: **WCAG 2.2 AA**.
- Minimum contrast ≥ 4.5:1 for text; never communicate status by color alone.
- Minimum touch targets ≥ 44 × 44 CSS px.
- Full responsive support from `320px` to `1440px+` and 200% zoom without horizontal overflow.
- Full keyboard navigation, screen-reader landmarks/announcements, and complete `@media (prefers-reduced-motion: reduce)` support.
