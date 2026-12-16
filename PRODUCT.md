# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary audience in Vietnam (prioritizing organizations without internal IT or legal departments):
- **Small and medium enterprises (both non-tech and tech SMEs)** and **household businesses** operating everyday digital workflows (customer lists, sales/CRM software, ads analytics, cloud drives, AI tools) or preparing to launch digital channels without dedicated IT, security, or legal staff.
- **Solo builders and small vibe-coding teams (2–5 people)** preparing to launch beta (`PRE_BETA`) or running live products (`LIVE`) on BaaS, cloud, and AI APIs.

Enterprises that already have dedicated IT/security and legal departments are not the primary UX target, though they may use the tool and its technical verification dossier as a reference.

## Product Purpose

**Tuân thủ số** (a collaboration by **Qoreveil × Công ty TNHH Luật Tân Sơn**, initiated by Mạnh Nguyễn) is a free, Vietnamese-language, browser-only self-assessment tool for digital compliance in Vietnam (digital data, personal data protection, cloud/AI, cross-border transfer, cybersecurity, and information systems). In a single session covering one everyday data activity, a user answers only the branch-relevant questions across up to 7 steps and receives a structured, actionable report split across practical owners plus a locally generated A4 PDF.

Success means an SME owner, household business operator, or product builder finishes a realistic scenario within 10 minutes without legal or IT jargon barriers, understands the top 3 priorities and who handles each item, distinguishes build-time AI coding from runtime AI data processing, and never mistakes the report for official certification or legal advice.

## Positioning

Every legal rule is formally modeled and mathematically proven in **Lean 4** (18 theorems `L1–L18`, compiled into a deterministic lookup table with 3-value Kleene logic `F/T/U` and an 81-row decision matrix), then evaluated **100% locally in browser RAM** with zero network calls after load, zero login, zero storage, and zero free-text inputs. Every conclusion traces directly back to exact user answers, legal articles/clauses, and modeled boundaries — never black-box AI advice, never a compliance percentage score, and never a "Compliant" badge.

## Operating Context

- Used before launching a beta product (`PRE_BETA`) or while auditing an active digital service (`LIVE`) in Vietnam.
- Each assessment covers one homogeneous data flow (`CONTENT`, `ACCOUNT`, `LOG`, or `OTHER`); users with multiple flows export a PDF for one flow, then clear the session and assess the next.
- Accompanying artifacts include an offline-generated A4 PDF report (`pdf-lib`), official Vietnamese legal source links (11–14 enacted laws/decrees plus 1 tracked upcoming law `Z`), and 3 consolidated information pages (`Phạm vi & văn bản luật`, `Cách làm & bảo mật` with a collapsible specialist technical dossier, and `Liên hệ` via local `mailto:`).
- Currently in internal draft release (`vn-2026.12.14-draft.4`, `state=draft`, `reviewed=false`) awaiting legal review sign-off before public launch.

## Capabilities and Constraints

- **Warm Editorial Advisory UI redesign (ADR-003):** Clean, warm-paper (`#f8f8f6`) editorial design prioritizing plain Vietnamese business copy on the surface while preserving a collapsible specialist verification dossier (`Lean 4 L1–L18`, `SHA-256`, lifecycle register, 118-row review ledger); unified single-URL SPA navigation across `Tự rà soát`, `Phạm vi & văn bản luật`, `Cách làm & bảo mật`, and `Liên hệ` preserving RAM state; clean 7-step progress sidebar (`Câu k/N`) with plain-language inline helpers and DOM glossary popovers; executive Results page without technical tier badges or `%` scores, including universal 3-owner guidance and PDF/print primary export actions.
- **Strict technical invariants (never break):**
  - Do not modify `policy/*`, `data/*`, `fixtures/*.json`, `web/public/_headers`, or evaluation logic in `web/src/{gate,lookup,session,report,guidance}.ts`.
  - 100% RAM-only, 1 fixed URL (no query/hash routing), zero network after boot (`connect-src 'none'`), zero `localStorage`/`sessionStorage`/`IndexedDB`/cookies/service workers.
  - Strict CSP: `default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'none'; form-action 'none'; frame-ancestors 'none'; worker-src 'none'`. No external CDNs, no inline scripts/styles, zero `innerHTML`.
  - Total gzipped bundle ≤ 2 MiB (already includes bundled Vietnamese fonts for PDF).
  - Never display compliance percentages, overall scores, or "Đã tuân thủ" labels.
  - Keep all 6 semantic compliance statuses unmistakable with both color and non-color icons/symbols (`GAP`, `REVIEW`, `UNKNOWN`, `OK`, `EXEMPT`, `NA`).
  - Maintain cross-task contracts with `WEB05` (`renderPage(pageId, ctx)` + shared `:root` CSS custom properties) and `WEB06` (`exportControls(report, current, printAll)` + `cancelExport()`).
  - Clear all session DOM on `pagehide` and reset cleanly on `pageshow.persisted` (bfcache).

## Brand Commitments

- Product name: **Tuân thủ số** · **Qoreveil × Luật Tân Sơn** (with quiet draft status badge `#brand-badge` in footer while in draft).
- Tone & aesthetic constraint from user brief: **friendly, clean, refined, and trustworthy** (*thân thiện, cao cấp và sạch sẽ*) under a *Warm Editorial Advisory* aesthetic (`#f8f8f6` paper ground, `#ffffff` cards, `#1b3bc8` indigo accent).
- Homepage focuses immediately on selecting one everyday data activity (with parallel examples for non-tech SMEs/household businesses and product builders), without non-selectable comparison tabs or dark technical spec tickets.

## Evidence on Hand

- Full Vietnamese product & technical specifications: `docs/PRD-Tuan-thu-so.md`, `docs/SPEC-Tuan-thu-so.md`, `docs/HANDOFF-Tuan-thu-so.md`, `docs/adr/ADR-001.md`, `docs/adr/ADR-002.md`.
- Real structured compliance catalog, 4 data flows, 74/66 questions, 49/44 criteria, 15 legal source references, 13 guidance variants, 8 operational tips, and 120 test cases (`T01–T120`) in `data/` and `fixtures/`.
- Existing working web application in `web/` and bundled Vietnamese font assets (`BeVietnamPro-Regular.ttf`, `BeVietnamPro-SemiBold.ttf`) in `web/src/assets/fonts/`.
- No user testimonials, public adoption metrics, customer logos, or legal sign-off approvals exist yet — never fabricate them.

## Product Principles

1. **Verifiable precision over reassurance:** Show exact legal basis, traceable inputs, and modeled boundaries; never flatten compliance into a comforting score or vague advice.
2. **Privacy by architecture, not promise:** Zero tracking, zero uploads, zero persistence — the interface makes local RAM-only execution immediately legible and verifiable.
3. **Right-sized guidance for two realities:** Respect both a solo builder shipping a Friday beta and a corporate CTO/legal lead auditing a live system without forcing one into the other's jargon.
4. **Calm clarity under regulatory weight:** Legal complexity feels structured, scannable, and actionable — never intimidating, noisy, or bureaucratic.

## Accessibility & Inclusion

- Target standard: **WCAG 2.2 AA**.
- Minimum contrast ≥ 4.5:1 for text; never communicate status by color alone (pair with distinct SVG icons/symbols).
- Minimum touch targets ≥ 44 × 44 CSS px.
- Full responsive support from `320px` to `1280px+` and 200% zoom without horizontal overflow.
- Full keyboard navigation (`Tab`, `Enter`/`Space`, `Esc`, visible focus rings, `aria-live` announcements, `<fieldset>`/`<legend>` semantics) and complete `@media (prefers-reduced-motion: reduce)` support.
