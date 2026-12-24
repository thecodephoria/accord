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

- **Production status:** Live public release `vn-2026.12.18` (`full` profile: 74 questions / 49 criteria, 14 enacted Vietnamese legal texts + 1 tracked upcoming law `Z`, `schemaVersion=4` / `manifestVersion=4`, `state="approved"`, `reviewed=true`, valid `2026-12-18` through before `2027-07-01`, `enableZ=false`, hosted as static assets on Cloudflare Workers).
- Two operating stages: **Đang hoạt động** (`LIVE`) and **Đang chuẩn bị ra mắt** (`PRE_BETA`).
- Scope: **Toàn bộ hoạt động số của đơn vị** (single unified survey with cautious whole-unit answering guidance; internal `FlowKind` retained only for compatibility with the verified policy engine).
- Consolidated information architecture (ADR-005 Focus Canvas): **Minimalist Home** (Hero with primary `Bắt đầu rà soát` + Serene Architectural Dossier sample report `T103` + quiet 4-claim trust ledger) → **Opening Briefing** (7-chapter adaptive index, `Vào câu hỏi đầu tiên`, inline `S01` scope confirmation with `N/U` exit guidance) → **Focus Canvas Survey** (one decision per screen, persistent header/progress/drawer, 4 **Phiếu nhận diện thực tế** multi-select checklists `CHK_DATA`/`CHK_CLOUD`/`CHK_AI`/`CHK_ONLINE` mapping transparently to Lean 4 variables, followed by active adaptive question screens across 7 chapters, smart auto-advance, inline legal explanation drawer, on-demand TOC drawer, branch-loss confirmation) → **Results Workspace Dashboard** (sidebar report nav `Tổng quan` / `Cần xử lý` / `Toàn bộ nghĩa vụ` / `Hồ sơ & Luật sư`, 9-domain chart, 6 status counts, up to 3 priorities, slide-over reading drawer, `Hồ sơ vận hành tự khai`, on-demand `Xem lại & sửa câu trả lời` summary view, PDF A4 / Word / Markdown export, and read-only sample reports `T103`/`T101`/`T01`), plus **4 unified secondary pages** with prerendered routes: `/scope` **Phạm vi & Pháp lý**, `/privacy` **Quyền riêng tư**, `/about` **Giới thiệu & Minh bạch**, `/contact` **Liên hệ** (plus `/transparency` alias opening the About technical drawer).

## Capabilities and Constraints

- **Strict technical invariants (never break):**
  - Local-only processing, zero network calls after load (`connect-src 'none'`), zero `localStorage`/`IndexedDB`/cookies/service workers. Survey answers never appear in URL/query/hash/history; only the 4 info routes use clean pathname navigation (`/scope`, `/privacy`, `/about`, `/contact`). Active survey sessions (answers, current screen/question, active screen/view) persist by default in versioned per-tab `sessionStorage` (`tuanthuso.session.v1`) wrapped in `try/catch` with silent RAM-only fallback on storage error or schema mismatch, expire after `480` minutes and fail closed on clock rollback; sample reports (`T103`/`T101`/`T01`) are never saved; no `beforeunload` prompt is enabled; reset clears both RAM and `sessionStorage`.
  - Strict CSP (`web/public/_headers`): `default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; worker-src 'none'`. No external CDNs, no inline scripts/styles, zero `innerHTML`.
  - Vanilla TypeScript + Vite + static CSS architecture; total gzipped bundle ≤ 2 MiB including bundled Vietnamese fonts for PDF/DOCX; export libraries lazy-loaded after Home paint.
  - Never display compliance percentages, overall scores, or "Đã tuân thủ" labels.
  - Keep all 6 semantic statuses unmistakable with both color and non-color icons/symbols (`GAP`, `REVIEW`, `UNKNOWN`, `OK`, `EXEMPT`, `NA`); statuses label as `Cần làm`, `Cần xem xét riêng`, `Thiếu thông tin`, `Đã có (theo tự khai)`, `Được miễn (theo tự khai)`, `Không áp dụng`.
  - Centralize all UI copy strings into a dedicated single file (`web/src/ui/copy.ts`) so the owner can easily revise wording later; keep `docs/ui-text.md` synced from `copy.ts` and `data/catalog.json`.
  - Clear all in-memory session DOM on `pagehide` (persisting fresh `sessionStorage` for reloads) and restore cleanly on `pageshow.persisted` (bfcache) when a valid session exists; preserve paused session route/view across reloads.
  - Export reports locally as PDF A4, DOCX and Markdown (plus print fallback) from the same `Report` object, never from DOM screenshots; sample exports carry a visible watermark.

## Brand Commitments

- Product name: **Tuân thủ số**.
- Co-brand lockup: **Qoreveil × Luật Tân Sơn** — refined, quiet luxury typographic treatment featured across header/hero, footer, and A4 PDF report; full legal credit **Công ty TNHH Luật Tân Sơn** (MST `0109413968`) and author **Mạnh Nguyễn** in footer and About.
- Complete independent redesign (zero visual carryover from previous design sessions or old `DESIGN.md`).
- Evaluate 3 cohesive design-system directions via interactive previews before final full-site build: **Carbon** (IBM editorial clarity), **DaisyUI** (warm approachable SME clarity), and **Chakra** (spacious modern calm); final shipped direction is **Carbon White Editorial** with `2px` radii, crisp Azure Cobalt `#0A58E5` accent and IBM Plex Sans/Serif self-hosted fonts.
- Refined, purposeful editorial motion throughout page transitions, progress ruler, dynamic branch reveal, and interactive controls with full `prefers-reduced-motion` support.

## Accessibility & Inclusion

- Target standard: **WCAG 2.2 AA**.
- Minimum contrast ≥ 4.5:1 for text; never communicate status by color alone.
- Minimum touch targets ≥ 44 × 44 CSS px.
- Full responsive support from `320px` to `1440px+` and 200% zoom without horizontal overflow.
- Full keyboard navigation, screen-reader landmarks/announcements, and complete `@media (prefers-reduced-motion: reduce)` support.
