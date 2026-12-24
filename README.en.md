<p align="center">
  <img src="web/public/favicon.svg" alt="Tuân thủ số logo" width="44" height="44">
</p>

<h1 align="center">Tuân thủ số (<code>tuanthuso</code>)</h1>

<p align="center">
  <strong>Self-assess your legal obligations for digital data, personal data, AI and cybersecurity under Vietnamese law in ~10 minutes.</strong><br>
  Free · 100% browser-based · Rules formally verified in Lean 4
</p>

<p align="center">
  <a href="https://tuanthuso.qoreveil.com"><img src="https://img.shields.io/badge/Live-tuanthuso.qoreveil.com-0A58E5?style=flat-square" alt="Live Site"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-0F172A?style=flat-square" alt="License: MIT"></a>
  <img src="https://img.shields.io/badge/Release-vn--2026.12.18-16A34A?style=flat-square" alt="Release vn-2026.12.18">
  <img src="https://img.shields.io/badge/Verified-Lean%204-2563EB?style=flat-square" alt="Verified with Lean 4">
  <img src="https://img.shields.io/badge/Privacy-100%25%20Client--Side-475569?style=flat-square" alt="100% Client-Side">
</p>

<p align="center">
  <a href="README.md">Tiếng Việt</a> · <strong>English</strong>
</p>

<p align="center">
  <a href="https://tuanthuso.qoreveil.com">
    <img src="docs/assets/readme-showcase.gif" alt="Tuân thủ số — slideshow: home page, reality checklists, survey questions and sample results (Qoreveil × Luật Tân Sơn)" width="100%">
  </a>
</p>

- **Website:** [tuanthuso.qoreveil.com](https://tuanthuso.qoreveil.com)
- **Built by:** [Qoreveil](https://qoreveil.com) × [Công ty TNHH Luật Tân Sơn](https://thuvienphapluat.vn/ma-so-thue/cong-ty-tnhh-luat-tan-son-mst-0109413968.html) (tax ID: `0109413968`)
- **Contact:** `contact@qoreveil.com`
- **Source:** [github.com/thecodephoria/accord](https://github.com/thecodephoria/accord)

---

## Highlights

- **100% local in the browser:** no login, no scoring API, no backend or database. After page load the app makes zero network requests (`connect-src 'none'`); answers and results live only in RAM plus a single per-tab `sessionStorage` key (`tuanthuso.session.v1`, cleared when the tab closes, on reset, or after 8 hours; silent RAM-only fallback when storage is blocked).
- **Formally verified rules in Lean 4:** the full decision logic and 19 families of structural properties (`L1–L19`) are modelled and proved in `policy/` (145 exported theorems, no `sorry`/`admit`/custom axioms), then compiled into a static lookup table for the browser. Contract `schemaVersion=4` / `manifestVersion=4` removes all 4 legacy post-hoc conflicts by construction (`L19`).
- **Covers 15 Vietnamese legal sources:** 14 enacted texts — 11 P0 sources (9 criteria sources + 2 sanction-lookup sources `V`, `W`) and 3 AI sources (`A`, `I`, `J`) — plus 1 pending source (`Z`, Law on Data Security 39/2026/QH16, hard-locked before `2027-07-01`, not enabled).
- **Multiple entity types & stages:** distinguishes companies (`ORG`), household businesses (`HOUSEHOLD`) and individuals/small teams (`INDIV`, including *vibe-coded* products) at **live (`LIVE`)** and **pre-launch (`PRE_BETA`)** stages, scoped to **the whole digital operation of the unit**.
- **Adaptive one-decision-per-screen survey (ADR-005):** Home → 7-chapter Briefing → 4 **Reality checklists** (`CHK_DATA`, `CHK_CLOUD`, `CHK_AI`, `CHK_ONLINE`) mapping transparently to Lean 4 variables → adaptive question screens (branches auto-hide/reveal, invalid options soft-locked via `disallowWhen`) → **Results dashboard**. No percentage score or “Compliant” label.
- **On-device report export:** download **A4 PDF** (“Consulting dossier”), **Word (`.docx`)** and **Markdown** with legal citations, decisive facts, the self-declared operational profile and suggested evidence; sample reports `T103`/`T101`/`T01` are stamped `BÁO CÁO MẪU`.
- **Current release status:** data pack and Lean 4 model complete both profiles `core` (`66` questions / `44` criteria) and `full` (`74` questions / `49` criteria) in release `vn-2026.12.18` (`state="approved"`, `reviewed=true`, valid `2026-12-18` through before `2027-07-01`, `enableZ=false`); the review ledger `data/legal-review.csv` (`118/118`) was signed off by Công ty TNHH Luật Tân Sơn on `2026-12-16`, with `releaseSha256` matching the exported bundle.

## Who is it for?

| Audience | Value |
|---|---|
| Individuals / solo builders (vibe coding) | See what must be fixed before opening beta (`PRE_BETA`) and separate fixable technical issues from items needing legal review. |
| Small teams / household businesses | Understand conditional exemptions (Article 38), what removes the exemption, and which obligations still apply (data transfer, consent, cloud, AI). |
| Founders / CTOs / data engineers | Clarify storage locations, recipients, encryption, access control, cloud terms and AI flows so work can be assigned immediately. |
| Legal / DPO | Trace every conclusion back to the clause, decisive answers, exceptions and rule-set version. |

> **Note:** Results are a **preliminary self-assessment** only. They never show a percentage score or “Compliant” label and do not replace formal legal advice for specialised or complex situations.

## Architecture & system diagrams

### 1. From Vietnamese law to a 100% browser-based app

```mermaid
flowchart LR
  subgraph SRC["Legal sources & review"]
    L["15 Vietnamese legal texts\n14 enacted + pending Z"]
    R["data/legal-review.csv\n118/118 signed off"]
    C["data/cases.json · core-cases.json\n120 canonical cases · 20 boundaries"]
  end

  subgraph LEAN["Formal verification (Lean 4)"]
    P["policy/\nModel · Law/* · Decide\nProofs: L1–L19 · 145 theorems"]
    AX["scripts/check-axioms.mjs\n0 sorry / 0 extra axioms"]
  end

  subgraph BUILD["Safe packaging"]
    BR["scripts/build-release.mjs\nSHA-256 · CSP · ≤ 2 MiB"]
    TAB["Static v4 lookup tables + manifest\ncore (66/44) & full (74/49)"]
  end

  subgraph CLIENT["User browser (Zero Backend)"]
    WEB["web/ (TypeScript + Vite)\nFocus Canvas · Dashboard"]
    OUT["Offline export\nPDF A4 · DOCX · Markdown"]
  end

  L --> R --> P
  C --> P
  P --> AX --> TAB
  TAB --> BR --> WEB
  WEB --> OUT

  style SRC fill:#f8fafc,stroke:#94a3b8,color:#0f172a
  style LEAN fill:#eff6ff,stroke:#2563eb,color:#0f172a
  style BUILD fill:#f0fdf4,stroke:#16a34a,color:#0f172a
  style CLIENT fill:#fffbeb,stroke:#d97706,color:#0f172a
```

- **Formal Policy Engine:** Lean 4 v4.36.0 (`policy/`) → `lake exe exportPolicy` emits the static decision tables, `guidance.json` and SHA-256-verified `manifest.json`; the 81-row decision table, 120 canonical cases (`T01–T120`) and 10,000 random parity runs match between Lean and TypeScript.
- **Frontend:** TypeScript + Vite (`web/`), Vanilla DOM + plain CSS, no backend or database. Four info pages `/scope`, `/privacy`, `/about`, `/contact` are statically prerendered for SEO while behaving as a no-reload SPA.
- **Report export:** `pdf-lib` + `@pdf-lib/fontkit` (A4 PDF with embedded Vietnamese fonts), `docx` (Word), and plain Markdown; export libraries are lazy-loaded after Home is ready.
- **Testing & QA:** Vitest (Lean ↔ TS parity, PDF/DOCX/Markdown, UI unit tests), Playwright (E2E against static `dist/` for both `core` and `full`), Ajv (catalog JSON Schema).
- **Deployment:** Cloudflare Workers static assets with strict security headers from `web/public/_headers`; zero cookies, zero `localStorage`, zero `IndexedDB`, zero service workers, zero tracking.

### 2. Review journey in the browser (ADR-005)

```mermaid
flowchart TD
  START(["Home\nSample report T103 + Start review"]) --> BRIEF["7-chapter Briefing\nConfirm scope S01"]
  BRIEF -->|"S01 = N / U"| STOP(["Out of scope / Unsure\nPreparation guidance"])
  BRIEF -->|"S01 = Y"| CHK["4 Reality checklists\nCHK_DATA · CHK_CLOUD · CHK_AI · CHK_ONLINE"]
  CHK --> Q["Adaptive questions\nContext → Personal data → Size/exemptions → Cloud → AI → Data & cross-border → Cybersecurity & systems"]
  Q -->|"S02 = Y"| INC["Urgent incident banner SC01\nHandle immediately"]
  INC --> Q
  Q --> REV["Review & edit answers\nOn demand · filter “Unsure” answers"]
  REV --> RES(["Results dashboard\n• Up to 3 priorities\n• 6 statuses · 9 domains\n• Self-declared operational profile\n• Export PDF / DOCX / MD"])
  RES -->|"Edit answers"| Q

  style START fill:#0A58E5,stroke:#0A58E5,color:#ffffff
  style RES fill:#0F172A,stroke:#0F172A,color:#ffffff
  style INC fill:#fef2f2,stroke:#dc2626,color:#991b1b
  style STOP fill:#f1f5f9,stroke:#64748b,color:#334155
```

> Each question branch auto-hides/reveals based on entity type (`S03`), stage (`S04`) and declared facts. When a parent answer change removes a branch, stale child answers are cleared immediately; invalid options are soft-locked (`disallowWhen`) instead of being blocked at the end.

## Repository layout

| Directory | Role |
|---|---|
| `docs/` | PRD, technical spec, implementation handoff, ADRs (`ADR-001`–`ADR-005`), legal notes, operations docs and `ui-text.md`. |
| `data/` | Question/criteria catalog (`catalog.json`, `catalog.schema.json`), phase/profile config (`phase1.json`), guidance (`guidance.json`), 120 cases (`cases.json`, `core-cases.json`), 20 boundary cases (`boundaries.json`), legal review ledger (`legal-review.csv`), internal cross-check (`abc-34.*`, never shipped to `dist/`) and `decision-81.json`. |
| `fixtures/` | Preview lookup tables & manifest (`policy.preview.json`, `manifest.preview.json`), sample reports `report.T01.json`, `report.T101.json` and sample PDFs. |
| `policy/` | Lean 4 sources (`Model.lean`, `Sources.lean`, `Law/*`, `Decide.lean`, `Profiles.lean`, `Proofs.lean`, `Export.lean`, `EvalCases.lean`, `ExportPolicy.lean`). |
| `web/` | Browser app, TypeScript + Vite (`src/ui/` Focus Canvas & dashboard, `src/{docx,markdown,pdf,report-doc,operational-profile,session}.ts`, `public/_headers`, embedded Vietnamese fonts). |
| `scripts/` | Lean 4 axiom checker (`check-axioms.mjs`) and release builder (`build-release.mjs` verifying approval/SHA-256/validity/CSP/`≤ 2 MiB` before emitting `dist/`). |
| `qa/`, `tests/` | Catalog validation (`qa/validate-catalog.mjs`, `qa/verify-preview.mjs`), Lean ↔ TS parity, PDF/DOCX/Markdown tests and Playwright E2E. |
| `build/` | Lean export artifacts per profile (`build/core/*`, `build/full/*`) — regenerate with `lake exe exportPolicy`; not committed. |
| `graphify-out/` | Project knowledge graph for architecture and documentation lookups. |

## Run locally & verify

Requirements: **Node.js `>=24.22.3 <25.0.0`** (pinned in `.nvmrc`) and **Lean 4 `v4.36.0` / `lake`** (only needed to rebuild the proofs in `policy/`).

```sh
npm ci
npm run dev                  # start local dev server
```

Export Lean 4 bundles and build static output:

```sh
lake build
lake exe exportPolicy --profile core --out build/core
lake exe exportPolicy --profile full --out build/full
npm run build -- --mode core
npm run build -- --mode full
```

Full pre-release verification:

```sh
npm run validate:scaffold
npm run validate:catalog
node qa/verify-preview.mjs
npm run typecheck
node scripts/check-axioms.mjs
npm test
npm run test:browser
npm run build:release -- --profile full   # exits non-zero unless approved, signed and SHA-256 matched
```

## Documentation

| Document | Contents |
|---|---|
| [docs/PRD-Tuan-thu-so.md](docs/PRD-Tuan-thu-so.md) | Product requirements v1.3 (Vietnamese): 7-step journey, 5 user personas and acceptance criteria `FR01–FR26`. |
| [docs/SPEC-Tuan-thu-so.md](docs/SPEC-Tuan-thu-so.md) | Technical specification v1.4 (v4 contract, Vietnamese): 74/66 questions, 49/44 criteria, 47 predicates, Lean 4 (`L1–L19`), 120 cases and `QA01–QA35`. |
| [docs/HANDOFF-Tuan-thu-so.md](docs/HANDOFF-Tuan-thu-so.md) | Implementation handoff plan by Wave (`Wave 0` → `Wave 5`, Vietnamese). |
| [docs/adr/ADR-001.md](docs/adr/ADR-001.md) | Fixed catalog of 15 legal sources (`D, H, Q, P, G, M, N, K, R, V, W, A, I, J, Z`) and static + Lean 4 architecture. |
| [docs/adr/ADR-002.md](docs/adr/ADR-002.md) | Phase 1 extension to individuals, household businesses and vibe-coding teams (`PRE_BETA` and `LIVE`). |
| [docs/adr/ADR-003.md](docs/adr/ADR-003.md) | Mainstream positioning beyond IT, production release and simplified information architecture. |
| [docs/adr/ADR-004.md](docs/adr/ADR-004.md) | Eliminating all 4 legacy conflicts by question design in Lean 4 (v4 contract, `L19`). |
| [docs/adr/ADR-005.md](docs/adr/ADR-005.md) | One-decision-per-screen Focus Canvas survey and the Reality checklists layer. |
| [docs/ui-text.md](docs/ui-text.md) | Current UI copy and question bank (generated from `copy.ts` + `catalog.json`, Vietnamese). |
| [docs/legal-notes/sources-sha256.md](docs/legal-notes/sources-sha256.md) | URL verification and SHA-256 hashes of the 15 official legal sources. |
| [docs/legal-notes/data-transfer-cluster-review.md](docs/legal-notes/data-transfer-cluster-review.md) | Clause-level review of the data-transfer cluster (`XB01`, `DL06`, `DL07`, `AN03`, `DL03`, `Z` roadmap). |
| [docs/legal-notes/v13-review-findings.md](docs/legal-notes/v13-review-findings.md) | Legal review record for v1.2/1.3 (`LAW02`) and 10 change requests (`CR-01`–`CR-10`). |
| [docs/ops/website-self-audit.md](docs/ops/website-self-audit.md) | Legal self-audit of the website itself (`OPS01`) and Cloudflare Workers configuration. |
| [docs/ops/privacy-notice-draft.md](docs/ops/privacy-notice-draft.md) | Privacy notice synced with the `/privacy` page for release `vn-2026.12.18`. |

## Contributing & License

- **Author:** [Mạnh Nguyễn](https://www.linkedin.com/in/manhnv/)
- **Source:** [github.com/thecodephoria/accord](https://github.com/thecodephoria/accord)
- **Feedback / legal review contact:** `contact@qoreveil.com`
- **License:** Released under the [MIT License](LICENSE). Bundled fonts in `web/src/assets/fonts/` retain their own license in [`OFL.txt`](web/src/assets/fonts/OFL.txt).
