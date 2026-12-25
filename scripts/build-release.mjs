#!/usr/bin/env node
/**
 * Production release builder and verifier (`npm run build:release -- --profile full|core`).
 * Implements SPEC §7, §8, §10 and QA02 release gates:
 *   1. Validates public assets (`web/public/_headers` strict CSP, zero forbidden files) and public contact config.
 *   2. Validates `policy.json`, `guidance.json`, and `manifest.json` (duplicate-key check, UTF-8 SHA-256,
 *      `state === 'approved'`, `reviewed === true`, no `draft` release tag, non-preview, valid date window, Z gate).
 *   3. Cross-checks `data/phase1.json` and `data/legal-review.csv` (118 rows, active profile rows `approved`,
 *      non-empty `reviewer`/`reviewedDate`, `releaseSha256` matching the approved policy export digest).
 *   4. Builds into an isolated staging directory via Vite, verifies clean static output & <= 2 MiB gzipped budget,
 *      and atomically promotes the verified output to `dist/` (or `--out-dir`).
 */

import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import zlib from 'node:zlib'
import { APPROVED_SOURCE_URLS, parseJsonRejectDuplicateKeys } from '../qa/validate-catalog.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const DEFAULT_REPO_ROOT = path.resolve(__dirname, '..')
export const MAX_GZIP_BYTES = 2 * 1024 * 1024 // 2 MiB
const MAX_RELIEF_WINDOW_DATE = '2030-12-31'
const SEO_SITE_URL = 'https://tuanthuso.qoreveil.com'
const REQUIRED_SCOPE_TITLE = 'Luật An ninh dữ liệu 39/2026/QH16 · Tuân thủ số'
const INDEXABLE_ROUTES = [
  { key: 'home', path: '/', file: 'index.html' },
  { key: 'scope', path: '/scope', file: 'scope.html' },
  { key: 'privacy', path: '/privacy', file: 'privacy.html' },
  { key: 'about', path: '/about', file: 'about.html' },
  { key: 'contact', path: '/contact', file: 'contact.html' },
  { key: 'thuat-ngu', path: '/thuat-ngu', file: 'thuat-ngu.html' },
  { key: 'luat-bao-ve-du-lieu-ca-nhan', path: '/luat-bao-ve-du-lieu-ca-nhan', file: 'luat-bao-ve-du-lieu-ca-nhan.html' },
  { key: 'luat-du-lieu', path: '/luat-du-lieu', file: 'luat-du-lieu.html' },
  { key: 'luat-tri-tue-nhan-tao', path: '/luat-tri-tue-nhan-tao', file: 'luat-tri-tue-nhan-tao.html' },
  { key: 'luat-an-ninh-mang', path: '/luat-an-ninh-mang', file: 'luat-an-ninh-mang.html' },
]
const PRIMARY_NAV_ROUTES = INDEXABLE_ROUTES.slice(0, 5)
const LAW_TOPIC_ROUTES = INDEXABLE_ROUTES.slice(6)

export function renderSitemapXml(lastmod) {
  if (!isValidCalendarDate(lastmod)) fail(`Invalid sitemap lastmod date: ${lastmod}`)
  const entries = INDEXABLE_ROUTES.map((route) => {
    const loc = route.path === '/' ? `${SEO_SITE_URL}/` : `${SEO_SITE_URL}${route.path}`
    return [
      '  <url>',
      `    <loc>${loc}</loc>`,
      `    <lastmod>${lastmod}</lastmod>`,
      '  </url>',
    ].join('\n')
  }).join('\n')
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    entries,
    '</urlset>',
    '',
  ].join('\n')
}

const FORBIDDEN_DIST_NAME_PATTERNS = [
  /abc-34/i,
  /(?:^|\/)(?:core-)?cases\.json$/i,
  /(?:^|\/)boundaries\.json$/i,
  /(?:^|\/)legal-review\.csv$/i,
  /\.preview\.json$/i,
  /(?:^|\/)report\.T\d+\.json$/i,
  /\.test\.[cm]?[jt]sx?$/i,
  /\.spec\.[cm]?[jt]sx?$/i,
  /\.map$/i,
]

const REQUIRED_CSP_TOKENS = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self' data:",
  "connect-src 'none'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
  "worker-src 'none'",
]

export function sha256Utf8(text) {
  return createHash('sha256').update(Buffer.from(text, 'utf8')).digest('hex')
}

export function isValidCalendarDate(str) {
  if (typeof str !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return false
  const [y, m, d] = str.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d
}

export function vietnamToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now)
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]))
  return `${map.year}-${map.month}-${map.day}`
}

export function parseCsv(text) {
  const rows = []
  let row = []
  let field = ''
  let inQuotes = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"'
        i++
      } else if (ch === '"') {
        inQuotes = false
      } else {
        field += ch
      }
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      row.push(field)
      field = ''
    } else if (ch === '\n') {
      row.push(field.replace(/\r$/, ''))
      if (row.some(Boolean)) rows.push(row)
      row = []
      field = ''
    } else {
      field += ch
    }
  }
  if (field || row.length) {
    row.push(field.replace(/\r$/, ''))
    if (row.some(Boolean)) rows.push(row)
  }
  return rows
}

function fail(msg) {
  throw new Error(msg)
}

function readStrictJsonFile(filePath, label) {
  if (!fs.existsSync(filePath)) {
    fail(`Missing required ${label} file: ${filePath}`)
  }
  const raw = fs.readFileSync(filePath, 'utf8')
  const { value, duplicates } = parseJsonRejectDuplicateKeys(raw)
  if (duplicates.length > 0) {
    fail(`Duplicate JSON keys in ${label}: ${duplicates.join(', ')}`)
  }
  return { raw, value, digest: sha256Utf8(raw) }
}

function walkFiles(dir) {
  const out = []
  if (!fs.existsSync(dir)) return out
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walkFiles(full))
    else if (entry.isFile()) out.push(full)
  }
  return out
}

export function validatePublicDir(publicDir) {
  if (!fs.existsSync(publicDir)) {
    fail(`Public directory not found: ${publicDir}`)
  }
  const files = walkFiles(publicDir)
  for (const f of files) {
    const rel = path.relative(publicDir, f).replace(/\\/g, '/')
    if (FORBIDDEN_DIST_NAME_PATTERNS.some((re) => re.test(rel))) {
      fail(`Forbidden non-public file inside public directory: ${rel}`)
    }
  }
  const headersPath = path.join(publicDir, '_headers')
  if (!fs.existsSync(headersPath)) {
    fail(`Missing required security headers file: ${headersPath}`)
  }
  const headersRaw = fs.readFileSync(headersPath, 'utf8')
  const headers = {}
  for (const line of headersRaw.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('/*') || trimmed.startsWith('#')) continue
    const idx = trimmed.indexOf(':')
    if (idx > 0) {
      headers[trimmed.slice(0, idx).trim().toLowerCase()] = trimmed.slice(idx + 1).trim()
    }
  }
  const csp = headers['content-security-policy'] ?? ''
  for (const token of REQUIRED_CSP_TOKENS) {
    if (!csp.includes(token)) {
      fail(`_headers CSP missing required directive '${token}'`)
    }
  }
  if (headers['referrer-policy'] !== 'no-referrer') {
    fail(`_headers Referrer-Policy must be 'no-referrer'`)
  }
  if (headers['x-content-type-options'] !== 'nosniff') {
    fail(`_headers X-Content-Type-Options must be 'nosniff'`)
  }
  if (headers['permissions-policy'] !== 'camera=(), microphone=(), geolocation=()') {
    fail(`_headers Permissions-Policy mismatch`)
  }
}

export function validateContactConfig(contactConfigPath) {
  if (!fs.existsSync(contactConfigPath)) {
    fail(`Missing contact config file: ${contactConfigPath}`)
  }
  const src = fs.readFileSync(contactConfigPath, 'utf8')
  if (/isPlaceholder\s*:\s*true/.test(src)) {
    fail('Public release blocked: contact-config.ts still marks isPlaceholder: true')
  }
  const emailMatch = /email\s*:\s*['"]([^'"]+)['"]/.exec(src)
  if (!emailMatch || !emailMatch[1].includes('@') || /\.example$/i.test(emailMatch[1])) {
    fail('Public release blocked: contact-config.ts does not define a valid public email')
  }
}

function validatePolicyGraph(policy, manifest) {
  const { tables, nodes, questions, rules, sources } = policy
  if (!tables || !Array.isArray(tables.not) || tables.not.length !== 3) fail('Invalid policy.tables.not')
  if (!Array.isArray(tables.and) || tables.and.length !== 9) fail('Invalid policy.tables.and')
  if (!Array.isArray(tables.or) || tables.or.length !== 9) fail('Invalid policy.tables.or')
  if (
    !Array.isArray(tables.decide) ||
    tables.decide.length !== 81 ||
    tables.decide.slice(27, 30).join(',') !== 'GAP,OK,UNKNOWN'
  ) {
    fail('Invalid policy.tables.decide (expected 81 entries with 27..29 = GAP,OK,UNKNOWN)')
  }
  if (!Array.isArray(nodes) || nodes.length === 0) fail('Invalid policy.nodes')
  if (!Array.isArray(questions) || questions.length === 0 || questions[0].id !== 'S01') {
    fail('Invalid policy.questions (S01 must be first)')
  }
  const firstNode = nodes[questions[0].when]
  if (!firstNode || firstNode.op !== 'const' || firstNode.value !== 'T') {
    fail('S01.when must compile to const T')
  }
  const qMap = new Map(questions.map((q) => [q.id, q]))
  if (qMap.size !== questions.length) fail('Duplicate question IDs in policy.json')

  const deps = []
  const getInputs = (idx) => {
    if (!Number.isInteger(idx) || idx < 0 || idx >= deps.length) {
      fail(`Invalid node reference index ${idx}`)
    }
    return deps[idx]
  }
  for (const n of nodes) {
    if (n.op === 'const') {
      deps.push(new Set())
    } else if (n.op === 'read') {
      const q = qMap.get(n.q)
      if (!q || !n.byCode || n.byCode.U !== 'U') fail(`Invalid read node for ${n.q}`)
      for (const opt of q.options) {
        const val = n.byCode[opt.code]
        if (!['F', 'T', 'U'].includes(val) || (opt.code !== 'U' && val === 'U')) {
          fail(`Invalid mapping in read node ${n.q}.${opt.code}=${val}`)
        }
      }
      deps.push(new Set([n.q]))
    } else if (n.op === 'not') {
      deps.push(getInputs(n.arg))
    } else if (n.op === 'and' || n.op === 'or') {
      deps.push(new Set([...getInputs(n.left), ...getInputs(n.right)]))
    } else {
      fail(`Unknown policy graph node op: ${n.op}`)
    }
  }

  const seenQ = new Set()
  for (const q of questions) {
    const opts = new Set(q.options.map((o) => o.code))
    if (!opts.has('U')) fail(`Question ${q.id} missing U option`)
    for (const dep of getInputs(q.when)) {
      if (!seenQ.has(dep)) fail(`Question ${q.id} depends on future/unknown question ${dep}`)
    }
    if (q.skipWhen !== undefined) {
      for (const dep of getInputs(q.skipWhen)) {
        if (!seenQ.has(dep)) fail(`Question ${q.id}.skipWhen depends on future/unknown question ${dep}`)
      }
    }
    for (const o of q.options) {
      if (o.disallowWhen !== undefined) {
        if (o.code === 'U') fail(`Question ${q.id} option U must not have disallowWhen`)
        for (const dep of getInputs(o.disallowWhen)) {
          if (!seenQ.has(dep)) fail(`Question ${q.id}.${o.code}.disallowWhen depends on future/unknown question ${dep}`)
        }
      }
    }
    seenQ.add(q.id)
  }

  if (!sources || typeof sources !== 'object') fail('Invalid policy.sources')
  if (Object.hasOwn(sources, 'Z')) fail('Pending source Z must not be present in release policy.sources')
  for (const sid of manifest.sources) {
    const src = sources[sid]
    if (!src || !src.title || src.url !== APPROVED_SOURCE_URLS[sid]) {
      fail(`Source ${sid} failed URL allowlist verification`)
    }
  }

  for (const r of rules) {
    for (const idx of [r.scope, r.exempt, r.review, r.check]) getInputs(idx)
    if (!Array.isArray(r.cites) || r.cites.length === 0) fail(`Rule ${r.id} missing citations`)
    for (const c of r.cites) {
      if (!manifest.sources.includes(c.source) || ['V', 'W', 'Z'].includes(c.source)) {
        fail(`Rule ${r.id} cites disallowed/inactive source '${c.source}'`)
      }
    }
  }
}

function validateGuidanceBundle(policy, guidance, rawGuidance) {
  if (/\bABC\b/i.test(rawGuidance)) {
    fail('Guidance bundle must not reference internal ABC training checklist')
  }
  const qMap = new Map(policy.questions.map((q) => [q.id, new Set(q.options.map((o) => o.code))]))
  const ruleSet = new Set(policy.rules.map((r) => r.id))

  for (const f of guidance.flows ?? []) {
    for (const id of f.focus ?? []) {
      if (!qMap.has(id) || !Object.hasOwn(f.hints ?? {}, id)) {
        fail(`Guidance flow ${f.id} references invalid question ${id}`)
      }
    }
  }
  const variants = guidance.variants ?? []
  for (let i = 0; i < variants.length; i++) {
    const v = variants[i]
    if (!ruleSet.has(v.rule) || !Object.hasOwn(policy.statusLabels ?? {}, v.status)) {
      fail(`Guidance variant ${v.id} references unknown rule/status`)
    }
    const entries = Object.entries(v.when ?? {})
    if (entries.length === 0) fail(`Guidance variant ${v.id} has empty 'when'`)
    for (const [qId, code] of entries) {
      if (!qMap.get(qId)?.has(code)) fail(`Guidance variant ${v.id} invalid ${qId}=${code}`)
    }
    for (let j = 0; j < i; j++) {
      const other = variants[j]
      if (other.rule !== v.rule || other.status !== v.status) continue
      const disjoint = entries.some(([qId, code]) => other.when[qId] !== undefined && other.when[qId] !== code)
      if (!disjoint) {
        fail(`Guidance variants ${other.id} and ${v.id} overlap`)
      }
    }
  }
  for (const [rId, d] of Object.entries(guidance.dossiers ?? {})) {
    if (!ruleSet.has(rId) || !qMap.has(d.question)) {
      fail(`Guidance dossier ${rId} references unknown rule/question`)
    }
  }
  for (const tip of guidance.operationalTips ?? []) {
    if (!Array.isArray(tip.appliesTo) || tip.appliesTo.length === 0 || tip.appliesTo.some((r) => !ruleSet.has(r))) {
      fail(`Guidance operational tip ${tip.id} references invalid rule`)
    }
  }
}

function approvedFullPolicySha256(repoRoot, manifest) {
  const fullPolicyPath = path.resolve(repoRoot, 'fixtures', 'policy.preview.json')
  const fullManifestPath = path.resolve(repoRoot, 'fixtures', 'manifest.preview.json')
  const fullPolicy = readStrictJsonFile(fullPolicyPath, 'policy.preview.json')
  const fullManifest = readStrictJsonFile(fullManifestPath, 'manifest.preview.json').value
  if (fullManifest.policySha256 !== fullPolicy.digest) {
    fail(`manifest.preview.json policySha256 mismatch: manifest=${fullManifest.policySha256} vs actual=${fullPolicy.digest}`)
  }
  if (fullManifest.preview || fullPolicy.value?.preview) {
    fail('Approved full policy fixture is blocked: preview flag must not be enabled')
  }
  if (
    fullManifest.manifestVersion !== 4 ||
    fullManifest.schemaVersion !== 4 ||
    fullManifest.guidanceVersion !== 2 ||
    fullPolicy.value?.schemaVersion !== 4
  ) {
    fail('Approved full policy fixture version mismatch: expected manifestVersion=4, schemaVersion=4, guidanceVersion=2, policy.schemaVersion=4')
  }
  if (
    fullManifest.edition !== 'full' ||
    fullManifest.state !== 'approved' ||
    fullManifest.reviewed !== true ||
    fullPolicy.value?.state !== 'approved'
  ) {
    fail('Approved full policy fixture is not an approved full release')
  }
  if (
    fullPolicy.value?.release !== manifest.release ||
    fullManifest.release !== manifest.release ||
    fullPolicy.value?.asOf !== manifest.asOf ||
    fullManifest.asOf !== manifest.asOf ||
    fullPolicy.value?.validFrom !== manifest.validFrom ||
    fullManifest.validFrom !== manifest.validFrom ||
    fullPolicy.value?.validUntilExclusive !== manifest.validUntilExclusive ||
    fullManifest.validUntilExclusive !== manifest.validUntilExclusive
  ) {
    fail('Approved full policy fixture release/date window diverges from core manifest')
  }
  return fullPolicy.digest
}

export function validateLegalReviewLedger(csvPath, policy, manifest, phase1, approvedReleaseHashes = [manifest.policySha256]) {
  const allowedReleaseHashes = new Set(approvedReleaseHashes.filter(Boolean))
  if (phase1.reviewSummary?.approvalStatus !== 'approved') {
    fail(`phase1.json reviewSummary.approvalStatus must be 'approved', got '${phase1.reviewSummary?.approvalStatus}'`)
  }
  if (!fs.existsSync(csvPath)) {
    fail(`Missing legal review ledger: ${csvPath}`)
  }
  const rows = parseCsv(fs.readFileSync(csvPath, 'utf8'))
  if (rows.length < 2) fail(`Legal review ledger is empty: ${csvPath}`)
  const header = rows[0]
  const col = Object.fromEntries(header.map((name, idx) => [name, idx]))
  for (const required of ['ruleId', 'linkKind', 'profile', 'source', 'pin', 'approvalStatus', 'reviewer', 'reviewedDate', 'releaseSha256']) {
    if (col[required] === undefined) fail(`Legal review ledger missing column '${required}'`)
  }
  const dataRows = rows.slice(1)
  if (dataRows.length !== 118) {
    fail(`Legal review ledger must contain 118 data rows, got ${dataRows.length}`)
  }

  const activeRules = new Set(manifest.ruleIds)
  const expectedCritKeys = new Set(
    policy.rules.flatMap((r) => r.cites.map((c) => `${r.id}|${c.source}|${c.pin}`)),
  )
  const expectedSancKeys = new Set(
    manifest.sanctions.map((s) => `${s.rule}|${s.source}|${s.pin}`),
  )

  const seenCritKeys = new Set()
  const seenSancKeys = new Set()

  for (let i = 0; i < dataRows.length; i++) {
    const r = dataRows[i]
    const ruleId = r[col.ruleId]
    const kind = r[col.linkKind]
    const source = r[col.source]
    const pin = r[col.pin]
    const approvalStatus = r[col.approvalStatus]
    const reviewer = (r[col.reviewer] ?? '').trim()
    const reviewedDate = (r[col.reviewedDate] ?? '').trim()
    const releaseSha256 = (r[col.releaseSha256] ?? '').trim()

    const isActive =
      (kind === 'criterion' && activeRules.has(ruleId)) ||
      (kind === 'sanction' && activeRules.has(ruleId))

    if (!isActive) continue

    const key = `${ruleId}|${source}|${pin}`
    if (kind === 'criterion') seenCritKeys.add(key)
    else if (kind === 'sanction') seenSancKeys.add(key)

    if (approvalStatus !== 'approved') {
      fail(`Legal review row (${key}) is not approved: approvalStatus='${approvalStatus}'`)
    }
    if (!reviewer) {
      fail(`Legal review row (${key}) missing reviewer signature`)
    }
    if (!isValidCalendarDate(reviewedDate)) {
      fail(`Legal review row (${key}) has invalid reviewedDate '${reviewedDate}'`)
    }
    if (!allowedReleaseHashes.has(releaseSha256)) {
      fail(`Legal review row (${key}) releaseSha256 mismatch: expected ${[...allowedReleaseHashes].join(' or ')}, got '${releaseSha256 || '(empty)'}'`)
    }
  }

  const missingCrit = [...expectedCritKeys].filter((k) => !seenCritKeys.has(k))
  if (missingCrit.length > 0) {
    fail(`Legal review ledger missing active criterion row(s): ${missingCrit.join(', ')}`)
  }
  const missingSanc = [...expectedSancKeys].filter((k) => !seenSancKeys.has(k))
  if (missingSanc.length > 0) {
    fail(`Legal review ledger missing active sanction row(s): ${missingSanc.join(', ')}`)
  }
}

/**
 * Validates all pre-build release gates and returns parsed metadata + digests.
 */
export function validateReleaseInputs({
  repoRoot = DEFAULT_REPO_ROOT,
  profile,
  bundleDir,
  phase1Path,
  legalReviewPath,
  publicDir,
  contactConfigPath,
  today,
}) {
  if (profile !== 'core' && profile !== 'full') {
    fail(`Invalid --profile '${profile}'; expected 'core' or 'full'`)
  }

  const resolvedBundleDir = path.resolve(repoRoot, bundleDir ?? path.join('build', profile))
  const resolvedPhase1 = path.resolve(repoRoot, phase1Path ?? path.join('data', 'phase1.json'))
  const resolvedLegalReview = path.resolve(repoRoot, legalReviewPath ?? path.join('data', 'legal-review.csv'))
  const resolvedPublicDir = path.resolve(repoRoot, publicDir ?? path.join('web', 'public'))
  const resolvedContactConfig = path.resolve(repoRoot, contactConfigPath ?? path.join('web', 'src', 'ui', 'contact-config.ts'))

  validatePublicDir(resolvedPublicDir)
  validateContactConfig(resolvedContactConfig)

  const policyAsset = readStrictJsonFile(path.join(resolvedBundleDir, 'policy.json'), 'policy.json')
  const guidanceAsset = readStrictJsonFile(path.join(resolvedBundleDir, 'guidance.json'), 'guidance.json')
  const manifestAsset = readStrictJsonFile(path.join(resolvedBundleDir, 'manifest.json'), 'manifest.json')
  const phase1Asset = readStrictJsonFile(resolvedPhase1, 'phase1.json')

  const policy = policyAsset.value
  const guidance = guidanceAsset.value
  const manifest = manifestAsset.value
  const phase1 = phase1Asset.value

  // 1. Exact UTF-8 SHA-256 verification
  if (manifest.policySha256 !== policyAsset.digest) {
    fail(`policySha256 mismatch: manifest=${manifest.policySha256} vs actual=${policyAsset.digest}`)
  }
  if (manifest.guidanceSha256 !== guidanceAsset.digest) {
    fail(`guidanceSha256 mismatch: manifest=${manifest.guidanceSha256} vs actual=${guidanceAsset.digest}`)
  }

  // 2. Edition & version contract
  if (manifest.edition !== profile) {
    fail(`Manifest edition '${manifest.edition}' does not match requested profile '${profile}'`)
  }
  if (
    manifest.manifestVersion !== 4 ||
    manifest.schemaVersion !== 4 ||
    manifest.guidanceVersion !== 2 ||
    policy.schemaVersion !== 4 ||
    guidance.guidanceVersion !== 2
  ) {
    fail('Version mismatch: expected manifestVersion=4, schemaVersion=4, guidanceVersion=2')
  }

  // 3. Strict approval & non-draft gates
  if (manifest.state !== 'approved' || policy.state !== 'approved') {
    fail(`Public release blocked: state must be 'approved' (manifest='${manifest.state}', policy='${policy.state}')`)
  }
  if (manifest.reviewed !== true) {
    fail(`Public release blocked: manifest.reviewed must be true (got ${String(manifest.reviewed)})`)
  }
  if (manifest.preview || policy.preview) {
    fail('Public release blocked: preview flag must not be enabled')
  }
  if (!manifest.release || manifest.release !== policy.release || policy.release !== guidance.release) {
    fail(`Release tag mismatch across manifest/policy/guidance`)
  }
  if (/draft/i.test(manifest.release)) {
    fail(`Public release blocked: release tag '${manifest.release}' contains 'draft'`)
  }

  // 4. Timezone, date window, and Z cutoff gate (SPEC §8)
  if (policy.timezone !== 'Asia/Ho_Chi_Minh') {
    fail(`Invalid policy timezone '${policy.timezone}'`)
  }
  if (manifest.asOf !== policy.asOf || policy.asOf !== guidance.asOf || !isValidCalendarDate(policy.asOf)) {
    fail(`Invalid or mismatched asOf date across manifest/policy/guidance`)
  }
  if (
    manifest.validFrom !== policy.validFrom ||
    manifest.validUntilExclusive !== policy.validUntilExclusive ||
    !isValidCalendarDate(manifest.validFrom) ||
    !isValidCalendarDate(manifest.validUntilExclusive)
  ) {
    fail('Invalid or mismatched validFrom/validUntilExclusive dates')
  }
  if (manifest.validFrom >= manifest.validUntilExclusive) {
    fail(`Invalid date window: validFrom (${manifest.validFrom}) >= validUntilExclusive (${manifest.validUntilExclusive})`)
  }
  if (manifest.validUntilExclusive > MAX_RELIEF_WINDOW_DATE) {
    fail(`Date window exceeds SPEC §8 limit ${MAX_RELIEF_WINDOW_DATE}: ${manifest.validUntilExclusive}`)
  }

  const checkToday = today ?? vietnamToday()
  if (!isValidCalendarDate(checkToday)) {
    fail(`Invalid --today calendar date: ${checkToday}`)
  }
  if (checkToday < manifest.validFrom) {
    fail(`Release blocked before validFrom: today=${checkToday} < validFrom=${manifest.validFrom}`)
  }
  if (checkToday >= manifest.validUntilExclusive) {
    fail(`Release expired: today=${checkToday} >= validUntilExclusive=${manifest.validUntilExclusive}`)
  }

  const cutoffZ = phase1.scheduleZ?.cutoffDate ?? '2027-07-01'
  if (checkToday < cutoffZ) {
    if (manifest.enableZ !== false) {
      fail(`Premature Z activation before ${cutoffZ}: enableZ=${String(manifest.enableZ)}`)
    }
  } else {
    if (manifest.enableZ !== true || manifest.reconciledZ !== true) {
      fail(`Z transition required from ${cutoffZ}: enableZ=${String(manifest.enableZ)}, reconciledZ=${String(manifest.reconciledZ)}`)
    }
  }

  // 5. Profile & structural parity against phase1.json
  const profSpec = phase1.profiles?.[profile]
  if (!profSpec) fail(`Missing profile '${profile}' in phase1.json`)
  const canonicalJson = (val) => {
    if (Array.isArray(val)) return `[${val.map(canonicalJson).join(',')}]`
    if (val && typeof val === 'object') {
      const keys = Object.keys(val).sort()
      return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(val[k])}`).join(',')}}`
    }
    return JSON.stringify(val)
  }
  const sameJson = (a, b) => canonicalJson(a) === canonicalJson(b)
  if (!sameJson(manifest.sources, profSpec.sources)) fail(`manifest.sources diverges from phase1.profiles.${profile}.sources`)
  if (!sameJson(manifest.ruleIds, profSpec.rules) || !sameJson(policy.rules.map((r) => r.id), profSpec.rules)) {
    fail(`Rule IDs diverge from phase1.profiles.${profile}.rules`)
  }
  if (!sameJson(manifest.questionIds, profSpec.questions) || !sameJson(policy.questions.map((q) => q.id), profSpec.questions)) {
    fail(`Question IDs diverge from phase1.profiles.${profile}.questions`)
  }
  if (!sameJson(manifest.sanctions, phase1.sanctions)) {
    fail('manifest.sanctions diverges from phase1.json sanctions')
  }
  if (!sameJson(manifest.sanctions.map((s) => s.rule), phase1.sanctionOrder)) {
    fail('manifest.sanctions order diverges from phase1.json sanctionOrder')
  }

  validatePolicyGraph(policy, manifest)
  validateGuidanceBundle(policy, guidance, guidanceAsset.raw)
  // The ledger is signed against the full approved policy export; core is its approved subset.
  // Derive the full-release hash from verified policy bytes, never from a manifest's self-declared hash.
  const approvedReleaseHashes = [manifest.policySha256]
  if (profile === 'core') approvedReleaseHashes.push(approvedFullPolicySha256(repoRoot, manifest))
  validateLegalReviewLedger(resolvedLegalReview, policy, manifest, phase1, approvedReleaseHashes)

  return {
    profile,
    bundleDir: resolvedBundleDir,
    manifest,
    policySha256: policyAsset.digest,
    guidanceSha256: guidanceAsset.digest,
    today: checkToday,
  }
}

function validateBuiltHtml(rel, html) {
  const htmlWithoutJsonLd = html.replace(
    /<script\s+type="application\/ld\+json"\s*>[\s\S]*?<\/script>/gi,
    '',
  )
  if (/<script(?![^>]*\bsrc="\/assets\/)[^>]*>/i.test(htmlWithoutJsonLd) || /<style\b/i.test(html)) {
    fail(`Built ${rel} violates CSP (inline or external script/style detected)`)
  }
  if (/\sstyle\s*=/i.test(html)) {
    fail(`Built ${rel} violates CSP (inline style attribute detected)`)
  }
  if (/https?:\/\/fonts\./i.test(html)) {
    fail(`Built ${rel} references external font provider`)
  }
  if (
    /<link\b[^>]*\brel=["'](?:prefetch|preconnect|dns-prefetch|prerender)["']/i.test(html) ||
    /speculationrules/i.test(html)
  ) {
    fail(`Built ${rel} adds forbidden prefetch/preconnect/speculation hints`)
  }
}

/**
 * Verifies the staged `dist/` directory contains no test/internal leaks, respects CSP HTML rules,
 * prerendered SEO routes, crawlable anchors, JSON-LD and sitemap integrity, and fits within the 2 MiB compressed budget.
 */
export function validateDistDirectory(distDir, { profile, release, policySha256, asOf }) {
  const files = walkFiles(distDir)
  if (files.length === 0) fail(`Built output directory is empty: ${distDir}`)

  const relFiles = files.map((f) => path.relative(distDir, f).replace(/\\/g, '/'))
  if (!relFiles.includes('index.html')) fail('Missing index.html in built output')
  for (const route of INDEXABLE_ROUTES) {
    if (!relFiles.includes(route.file)) fail(`Missing prerendered route HTML: ${route.file}`)
  }
  if (!relFiles.includes('_headers')) fail('Missing _headers in built output')
  if (!relFiles.includes('404.html')) fail('Missing 404.html in built output')
  if (!relFiles.includes('sitemap.xml')) fail('Missing sitemap.xml in built output')
  if (!relFiles.includes('robots.txt')) fail('Missing robots.txt in built output')
  if (!relFiles.includes('llms.txt')) fail('Missing llms.txt in built output')
  if (!relFiles.includes('llms-full.txt')) fail('Missing llms-full.txt in built output')
  if (!relFiles.some((f) => /^assets\/index-.*\.js$/.test(f))) fail('Missing main JS chunk in built output')
  if (!relFiles.some((f) => /^assets\/index-.*\.css$/.test(f))) fail('Missing main CSS chunk in built output')

  let rawBytes = 0
  let gzipBytes = 0
  let jsConcat = ''

  for (const absPath of files) {
    const rel = path.relative(distDir, absPath).replace(/\\/g, '/')
    if (FORBIDDEN_DIST_NAME_PATTERNS.some((re) => re.test(rel))) {
      fail(`Forbidden test/internal artifact leaked into built output: ${rel}`)
    }
    const buf = fs.readFileSync(absPath)
    rawBytes += buf.length
    gzipBytes += zlib.gzipSync(buf, { level: 9 }).length
    if (rel.endsWith('.js')) {
      jsConcat += buf.toString('utf8') + '\n'
    }
  }

  if (gzipBytes > MAX_GZIP_BYTES) {
    fail(`Built bundle exceeds 2 MiB gzipped budget: ${gzipBytes} bytes > ${MAX_GZIP_BYTES} bytes`)
  }

  for (const route of INDEXABLE_ROUTES) {
    const html = fs.readFileSync(path.join(distDir, route.file), 'utf8')
    validateBuiltHtml(route.file, html)

    const titleMatch = /<title>([\s\S]*?)<\/title>/.exec(html)
    if (!titleMatch || !titleMatch[1].trim()) fail(`Missing <title> in ${route.file}`)
    if (route.key === 'scope' && titleMatch[1].trim() !== REQUIRED_SCOPE_TITLE) {
      fail(`Scope title mismatch in ${route.file}: got '${titleMatch[1].trim()}'`)
    }
    if (!/<meta name="description" content="[^"]+">/.test(html)) {
      fail(`Missing meta description in ${route.file}`)
    }

    const expectedUrl = route.path === '/' ? `${SEO_SITE_URL}/` : `${SEO_SITE_URL}${route.path}`
    const canonicalMatch = /<link rel="canonical" href="([^"]*)">/.exec(html)
    if (!canonicalMatch || canonicalMatch[1] !== expectedUrl) {
      fail(`Canonical URL mismatch in ${route.file}`)
    }
    const ogUrlMatch = /<meta property="og:url" content="([^"]*)">/.exec(html)
    if (!ogUrlMatch || ogUrlMatch[1] !== expectedUrl) {
      fail(`og:url mismatch in ${route.file}`)
    }
    for (const nav of PRIMARY_NAV_ROUTES) {
      const href = nav.path
      const escapedHref = href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      if (!new RegExp(`<a\\b[^>]*\\bhref="${escapedHref}"`).test(html)) {
        fail(`Missing crawlable anchor href="${href}" in ${route.file}`)
      }
    }
    if (route.key === 'home' || route.key === 'scope') {
      for (const topic of LAW_TOPIC_ROUTES) {
        const escapedHref = topic.path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        if (!new RegExp(`<a\\b[^>]*\\bhref="${escapedHref}"`).test(html)) {
          fail(`Missing crawlable law topic anchor href="${topic.path}" in ${route.file}`)
        }
      }
    }

    const jsonLdBlocks = [...html.matchAll(/<script\s+type="application\/ld\+json"\s*>([\s\S]*?)<\/script>/gi)]
    if (jsonLdBlocks.length === 0) fail(`Missing JSON-LD in ${route.file}`)
    let hasMatchingUrl = false
    for (const block of jsonLdBlocks) {
      let parsed
      try {
        parsed = JSON.parse(block[1])
      } catch {
        fail(`Invalid JSON-LD in ${route.file}`)
      }
      const nodes = Array.isArray(parsed?.['@graph']) ? parsed['@graph'] : [parsed]
      if (nodes.some((node) => node && node.url === expectedUrl)) hasMatchingUrl = true
    }
    if (!hasMatchingUrl) fail(`JSON-LD URL mismatch in ${route.file}`)
  }

  const sitemap = fs.readFileSync(path.join(distDir, 'sitemap.xml'), 'utf8')
  const expectedLocs = INDEXABLE_ROUTES.map((route) =>
    route.path === '/' ? `${SEO_SITE_URL}/` : `${SEO_SITE_URL}${route.path}`,
  )
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  if (locs.length !== expectedLocs.length || locs.some((loc, idx) => loc !== expectedLocs[idx])) {
    fail('Built sitemap.xml URLs diverge from indexable routes')
  }
  const lastmods = [...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1])
  if (lastmods.length !== expectedLocs.length || lastmods.some((d) => !isValidCalendarDate(d))) {
    fail('Built sitemap.xml has missing or invalid lastmod dates')
  }
  if (asOf && lastmods.some((d) => d !== asOf)) {
    fail(`Built sitemap.xml lastmod diverges from release asOf ${asOf}`)
  }

  const robots = fs.readFileSync(path.join(distDir, 'robots.txt'), 'utf8')
  if (
    !robots.includes('Allow: /') ||
    !robots.includes('OAI-SearchBot') ||
    !robots.includes('GPTBot') ||
    !robots.includes(`Sitemap: ${SEO_SITE_URL}/sitemap.xml`)
  ) {
    fail('Built robots.txt is missing required Allow, AI crawler rules, or sitemap reference')
  }

  const notFoundHtml = fs.readFileSync(path.join(distDir, '404.html'), 'utf8')
  validateBuiltHtml('404.html', notFoundHtml)
  if (!notFoundHtml.includes('<meta name="robots" content="noindex, follow">')) {
    fail('Built 404.html must include <meta name="robots" content="noindex, follow">')
  }
  if (/<link rel="canonical"/.test(notFoundHtml)) {
    fail('Built 404.html must not declare a canonical URL')
  }
  if (!notFoundHtml.includes('href="/"') || !notFoundHtml.includes('href="/scope"')) {
    fail('Built 404.html must link back to / and /scope')
  }

  const llmsTxt = fs.readFileSync(path.join(distDir, 'llms.txt'), 'utf8')
  const llmsFullTxt = fs.readFileSync(path.join(distDir, 'llms-full.txt'), 'utf8')
  if (
    !llmsTxt.includes(`${SEO_SITE_URL}/llms-full.txt`) ||
    !llmsTxt.includes('39/2026/QH16') ||
    !llmsFullTxt.includes('91/2025/QH15') ||
    !llmsFullTxt.includes(`${SEO_SITE_URL}/thuat-ngu`)
  ) {
    fail('Built llms.txt / llms-full.txt missing expected GEO discovery content')
  }
  if (llmsTxt.includes('enableZ=false') || llmsFullTxt.includes('enableZ=false')) {
    fail('Built llms.txt / llms-full.txt leaked internal enableZ flag')
  }

  if (!jsConcat.includes(policySha256) || !jsConcat.includes(release)) {
    fail('Built JS bundle does not contain expected release tag and policySha256')
  }
  if (
    /["']?state["']?\s*:\s*["']draft["']/.test(jsConcat) ||
    /["']?release["']?\s*:\s*["'][^"']*draft[^"']*["']/i.test(jsConcat)
  ) {
    fail('Built JS bundle leaked draft release metadata')
  }
  if (profile === 'core' && jsConcat.includes('"excludedRules":["AI03"')) {
    fail('Core build leaked excludedRules metadata from phase1.json')
  }

  return { fileCount: files.length, rawBytes, gzipBytes, files: relFiles }
}

export function buildRelease(options = {}) {
  const repoRoot = path.resolve(options.repoRoot ?? DEFAULT_REPO_ROOT)
  const outDir = path.resolve(repoRoot, options.outDir ?? 'dist')

  const validated = validateReleaseInputs({ ...options, repoRoot })
  const stagingParent = fs.mkdtempSync(path.join(os.tmpdir(), 'tuanthuso-release-'))
  const stagingDist = path.join(stagingParent, 'dist')

  try {
    const viteBin = path.join(repoRoot, 'node_modules', '.bin', process.platform === 'win32' ? 'vite.cmd' : 'vite')
    if (!fs.existsSync(viteBin)) {
      fail(`Vite CLI binary not found at ${viteBin}; run npm ci first`)
    }

    execFileSync(viteBin, ['build', '--mode', validated.profile, '--outDir', stagingDist], {
      cwd: repoRoot,
      stdio: options.silent ? 'pipe' : 'inherit',
      env: {
        ...process.env,
        TUANTHUSO_BUNDLE_DIR: validated.bundleDir,
      },
    })

    fs.writeFileSync(
      path.join(stagingDist, 'sitemap.xml'),
      renderSitemapXml(validated.manifest.asOf),
      'utf8',
    )

    const distStats = validateDistDirectory(stagingDist, {
      profile: validated.profile,
      release: validated.manifest.release,
      policySha256: validated.policySha256,
      asOf: validated.manifest.asOf,
    })

    fs.rmSync(outDir, { recursive: true, force: true })
    fs.mkdirSync(path.dirname(outDir), { recursive: true })
    fs.cpSync(stagingDist, outDir, { recursive: true })

    return {
      ...validated,
      outDir,
      ...distStats,
    }
  } finally {
    fs.rmSync(stagingParent, { recursive: true, force: true })
  }
}

function parseCliArgs(argv) {
  const opts = {}
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--') continue
    if (arg.startsWith('--profile=')) {
      opts.profile = arg.slice('--profile='.length)
    } else if (arg === '--profile' && argv[i + 1]) {
      opts.profile = argv[++i]
    } else if (arg === '--bundle-dir' && argv[i + 1]) {
      opts.bundleDir = argv[++i]
    } else if (arg === '--out-dir' && argv[i + 1]) {
      opts.outDir = argv[++i]
    } else if (arg === '--phase1' && argv[i + 1]) {
      opts.phase1Path = argv[++i]
    } else if (arg === '--legal-review' && argv[i + 1]) {
      opts.legalReviewPath = argv[++i]
    } else if (arg === '--public-dir' && argv[i + 1]) {
      opts.publicDir = argv[++i]
    } else if (arg === '--contact-config' && argv[i + 1]) {
      opts.contactConfigPath = argv[++i]
    } else if (arg === '--today' && argv[i + 1]) {
      opts.today = argv[++i]
    } else {
      fail(`Unknown or incomplete argument: ${arg}`)
    }
  }
  return opts
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href

if (isMain) {
  try {
    const opts = parseCliArgs(process.argv.slice(2))
    const res = buildRelease(opts)
    console.log(
      `[build:release] OK: profile=${res.profile} release=${res.manifest.release} ` +
      `files=${res.fileCount} raw=${res.rawBytes}B gz=${res.gzipBytes}B (${(res.gzipBytes / 1024).toFixed(1)} KiB <= 2048 KiB) ` +
      `policySha256=${res.policySha256} out=${res.outDir}`,
    )
  } catch (err) {
    console.error(`[build:release] BLOCKED: ${err instanceof Error ? err.message : String(err)}`)
    process.exit(1)
  }
}
