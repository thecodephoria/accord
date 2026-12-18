#!/usr/bin/env node
/**
 * Preview verifier for DATA01 (M1) — Node.js built-ins only, zero external deps, zero network.
 *
 * Usage:
 *   node qa/verify-preview.mjs
 *   node qa/verify-preview.mjs --random [--seed=14122026] [--runs=10000]
 */

import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const REPO = path.resolve(__dirname, '..')

const TRI_CODE = Object.freeze({ F: 0, T: 1, U: 2 })
const STATUS_RANK = Object.freeze({ GAP: 0, REVIEW: 1, UNKNOWN: 2 })
const VALID_STATUSES = new Set(['GAP', 'UNKNOWN', 'REVIEW', 'OK', 'EXEMPT', 'NA'])
const VALID_TRIS = new Set(['F', 'T', 'U'])
const CUTOFF_Z = '2027-07-01'
const MAX_RELIEF_WINDOW_DATE = '2030-12-31'
const MAX_SESSION_AGE_MINUTES = 480

const APPROVED_SOURCE_URLS = Object.freeze({
  D: 'https://congbao.cdnchinhphu.vn/180507251028987904/2026/4/1/469127-1774920126_v1_1775005605_signed.pdf',
  H: 'https://congbao.chinhphu.vn/tai-ve-van-ban-so-165-2025-nd-cp-45395-57375',
  Q: 'https://congbao.chinhphu.vn/tai-ve-van-ban-so-20-2025-qd-ttg-45396-57377?format=pdf',
  P: 'https://congbao.chinhphu.vn/tai-ve-van-ban-so-91-2025-qh15-45578-57730?format=pdf',
  G: 'https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/01/356-nd.signed.pdf',
  M: 'https://congbaocdn.chinhphu.vn/180507251028987904/2026/10/30/470847-1793260356_v1_1793322377_signed.pdf',
  N: 'https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/01/luat116-2025.pdf',
  K: 'https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-333-2026-nd-cp-470335.htm',
  R: 'https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-331-2026-nd-cp-470334.htm',
  V: 'https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-330-2026-nd-cp-470339.htm',
  W: 'https://congbaocdn.chinhphu.vn/180507251028987904/2026/10/2/470550-1790818796_v1_1790903052_signed.pdf',
  A: 'https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/12/134-luat-qh.pdf',
  I: 'https://vanban.chinhphu.vn/?classid=0&docid=218029&pageid=27160',
  J: 'https://congbao.chinhphu.vn/van-ban/quyet-dinh-so-33-2026-qd-ttg-469951.htm',
  Z: 'https://mps.gov.vn/chinh-sach-phap-luat/bai-viet/quoc-hoi-thong-qua-luat-an-ninh-du-lieu-1795173003',
})

// ---------- Utilities ----------
function readJsonStrict(relPath) {
  const full = path.join(REPO, relPath)
  const raw = fs.readFileSync(full, 'utf8')
  const { value, duplicates } = parseJsonNoDuplicates(raw)
  assert.deepEqual(duplicates, [], `Duplicate JSON key(s) in ${relPath}: ${duplicates.join(', ')}`)
  return { raw, value, bytes: Buffer.from(raw, 'utf8') }
}

function parseJsonNoDuplicates(rawText) {
  const text = rawText.replace(/^\uFEFF/, '')
  let pos = 0
  const duplicates = []
  const skipWs = () => {
    while (pos < text.length && (text[pos] === ' ' || text[pos] === '\t' || text[pos] === '\n' || text[pos] === '\r')) pos++
  }
  const parseStr = () => {
    const start = pos++
    while (pos < text.length) {
      if (text[pos] === '"') return JSON.parse(text.slice(start, ++pos))
      pos += text[pos] === '\\' ? 2 : 1
    }
    throw new SyntaxError('Unterminated string')
  }
  const parseNum = () => {
    const start = pos
    if (text[pos] === '-') pos++
    while (pos < text.length && /[0-9.eE+-]/.test(text[pos])) pos++
    return JSON.parse(text.slice(start, pos))
  }
  const parseVal = (p) => {
    skipWs()
    const ch = text[pos]
    if (ch === '{') {
      pos++
      const obj = {}
      const seen = new Set()
      skipWs()
      if (text[pos] === '}') {
        pos++
        return obj
      }
      while (true) {
        skipWs()
        const k = parseStr()
        const cp = `${p}.${k}`
        if (seen.has(k)) duplicates.push(cp)
        else seen.add(k)
        skipWs()
        if (text[pos++] !== ':') throw new SyntaxError(`Expected ':' at ${pos}`)
        obj[k] = parseVal(cp)
        skipWs()
        if (text[pos] === ',') pos++
        else if (text[pos] === '}') {
          pos++
          return obj
        } else throw new SyntaxError(`Expected ',' or '}' at ${pos}`)
      }
    }
    if (ch === '[') {
      pos++
      const arr = []
      skipWs()
      if (text[pos] === ']') {
        pos++
        return arr
      }
      let i = 0
      while (true) {
        arr.push(parseVal(`${p}[${i++}]`))
        skipWs()
        if (text[pos] === ',') pos++
        else if (text[pos] === ']') {
          pos++
          return arr
        } else throw new SyntaxError(`Expected ',' or ']' at ${pos}`)
      }
    }
    if (ch === '"') return parseStr()
    if (ch === '-' || (ch >= '0' && ch <= '9')) return parseNum()
    if (text.startsWith('true', pos)) {
      pos += 4
      return true
    }
    if (text.startsWith('false', pos)) {
      pos += 5
      return false
    }
    if (text.startsWith('null', pos)) {
      pos += 4
      return null
    }
    throw new SyntaxError(`Unexpected token at ${pos}`)
  }
  const value = parseVal('$')
  skipWs()
  if (pos !== text.length) throw new SyntaxError('Trailing characters after JSON root')
  return { value, duplicates }
}

function isValidCalendarDate(str) {
  if (typeof str !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return false
  const [y, m, d] = str.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d
}

function parseCsv(text) {
  const rows = []
  let row = []
  let field = ''
  let inQ = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (inQ) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"'
        i++
      } else if (c === '"') {
        inQ = false
      } else {
        field += c
      }
    } else {
      if (c === '"') inQ = true
      else if (c === ',') {
        row.push(field)
        field = ''
      } else if (c === '\n') {
        row.push(field.replace(/\r$/, ''))
        if (row.some(Boolean)) rows.push(row)
        row = []
        field = ''
      } else {
        field += c
      }
    }
  }
  if (field || row.length) {
    row.push(field.replace(/\r$/, ''))
    rows.push(row)
  }
  return rows
}

// ---------- Reference Kleene & Decision Functions ----------
function refNot(a) {
  return a === 'T' ? 'F' : a === 'F' ? 'T' : 'U'
}
function refAnd(a, b) {
  if (a === 'F' || b === 'F') return 'F'
  if (a === 'T' && b === 'T') return 'T'
  return 'U'
}
function refOr(a, b) {
  if (a === 'T' || b === 'T') return 'T'
  if (a === 'F' && b === 'F') return 'F'
  return 'U'
}
function refDecide(scope, exempt, review, check) {
  if (scope === 'F') return 'NA'
  if (scope === 'U') return 'UNKNOWN'
  if (exempt === 'U') return 'UNKNOWN'
  if (exempt === 'T') return 'EXEMPT'
  if (review === 'U') return 'UNKNOWN'
  if (review === 'T') return 'REVIEW'
  if (check === 'U') return 'UNKNOWN'
  if (check === 'F') return 'GAP'
  return 'OK'
}

// ---------- Gate Checker (SPEC §8, B01-B20) ----------
function evaluateGate(cfg) {
  if (cfg.schemaVersion !== 4 || cfg.manifestVersion !== 4 || cfg.guidanceVersion !== 2) {
    return { mode: 'BLOCKED', reason: 'VERSION_MISMATCH' }
  }
  if (cfg.state === 'withdrawn') return { mode: 'BLOCKED', reason: 'WITHDRAWN' }
  if (cfg.state !== 'approved') return { mode: 'BLOCKED', reason: 'UNAPPROVED_STATE' }
  if (typeof cfg.release !== 'string' || cfg.release.includes('draft')) {
    return { mode: 'BLOCKED', reason: 'DRAFT_RELEASE' }
  }
  if (cfg.reviewed !== true) return { mode: 'BLOCKED', reason: 'UNREVIEWED' }
  if (cfg.integrity !== true) return { mode: 'BLOCKED', reason: 'INTEGRITY_MISMATCH' }

  if (!isValidCalendarDate(cfg.from) || !isValidCalendarDate(cfg.until) || !isValidCalendarDate(cfg.today)) {
    return { mode: 'BLOCKED', reason: 'INVALID_DATE' }
  }
  if (cfg.from >= cfg.until) return { mode: 'BLOCKED', reason: 'INVALID_DATE_WINDOW' }
  if (cfg.until > MAX_RELIEF_WINDOW_DATE) return { mode: 'BLOCKED', reason: 'RELIEF_WINDOW_EXCEEDED' }
  if (cfg.today < cfg.from) return { mode: 'BLOCKED', reason: 'BEFORE_VALID_FROM' }
  if (cfg.today >= cfg.until) return { mode: 'BLOCKED', reason: 'EXPIRED' }

  if (typeof cfg.sessionAgeMinutes !== 'number' || !Number.isFinite(cfg.sessionAgeMinutes) || cfg.sessionAgeMinutes < 0) {
    return { mode: 'BLOCKED', reason: 'INVALID_SESSION_AGE' }
  }
  if (cfg.sessionAgeMinutes >= MAX_SESSION_AGE_MINUTES) {
    return { mode: 'BLOCKED', reason: 'SESSION_EXPIRED' }
  }

  if (cfg.today < CUTOFF_Z) {
    if (cfg.enableZ === true) return { mode: 'BLOCKED', reason: 'PREMATURE_Z' }
    return { mode: 'BASE' }
  }
  // today >= 2027-07-01
  if (cfg.enableZ !== true) return { mode: 'BLOCKED', reason: 'Z_REQUIRED' }
  if (cfg.reconciledZ !== true) return { mode: 'BLOCKED', reason: 'Z_UNRECONCILED' }
  return { mode: 'Z_ACTIVE' }
}

// ---------- Load All DATA01 Artifacts ----------
const { value: catalog } = readJsonStrict('data/catalog.json')
const { value: decision81 } = readJsonStrict('data/decision-81.json')
const { value: phase1 } = readJsonStrict('data/phase1.json')
const { value: guidance, bytes: guidanceBytes } = readJsonStrict('data/guidance.json')
const { value: casesFull } = readJsonStrict('data/cases.json')
const { value: casesCore } = readJsonStrict('data/core-cases.json')
const { value: boundaries } = readJsonStrict('data/boundaries.json')
const { value: policy, bytes: policyBytes } = readJsonStrict('fixtures/policy.preview.json')
const { value: manifest } = readJsonStrict('fixtures/manifest.preview.json')
const { value: reportT01 } = readJsonStrict('fixtures/report.T01.json')
const { value: reportT101 } = readJsonStrict('fixtures/report.T101.json')

const questionById = new Map(catalog.questions.map((q) => [q.id, q]))
const questionIndex = new Map(catalog.questions.map((q, i) => [q.id, i]))
const ruleById = new Map(catalog.rules.map((r) => [r.id, r]))
const sanctionByRule = new Map(phase1.sanctions.map((s) => [s.rule, s]))

// ---------- Direct AST Evaluator ----------
function evalAst(expr, env) {
  if (expr === true) return 'T'
  if (expr === false) return 'F'
  const op = expr[0]
  if (op === 'in') {
    const val = env[expr[1]]
    if (val === undefined || val === 'U') return 'U'
    for (let i = 2; i < expr.length; i++) if (expr[i] === val) return 'T'
    return 'F'
  }
  if (op === 'ref') return evalAst(catalog.predicates[expr[1]], env)
  if (op === 'not') return refNot(evalAst(expr[1], env))
  if (op === 'all') {
    let acc = 'T'
    for (let i = 1; i < expr.length; i++) {
      acc = refAnd(acc, evalAst(expr[i], env))
      if (acc === 'F') return 'F'
    }
    return acc
  }
  if (op === 'any') {
    let acc = 'F'
    for (let i = 1; i < expr.length; i++) {
      acc = refOr(acc, evalAst(expr[i], env))
      if (acc === 'T') return 'T'
    }
    return acc
  }
  throw new Error(`Unsupported AST operator: ${op}`)
}

// ---------- Preview TableGraph Evaluator + Trace ----------
function evalGraph(env) {
  const { nodes, tables } = policy
  const vals = new Array(nodes.length)
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i]
    if (n.op === 'const') vals[i] = n.value
    else if (n.op === 'read') {
      const code = env[n.q]
      if (code === undefined) vals[i] = 'U'
      else {
        assert.ok(Object.prototype.hasOwnProperty.call(n.byCode, code), `Code '${code}' outside domain of '${n.q}'`)
        vals[i] = n.byCode[code]
      }
    } else if (n.op === 'not') vals[i] = tables.not[TRI_CODE[vals[n.arg]]]
    else if (n.op === 'and') vals[i] = tables.and[3 * TRI_CODE[vals[n.left]] + TRI_CODE[vals[n.right]]]
    else if (n.op === 'or') vals[i] = tables.or[3 * TRI_CODE[vals[n.left]] + TRI_CODE[vals[n.right]]]
    else throw new Error(`Unknown graph node op: ${n.op}`)
  }
  return vals
}

function collectLeaves(nodeId, vals, mode) {
  const out = new Set()
  const seen = new Set()
  function walk(id) {
    if (seen.has(id)) return
    seen.add(id)
    const n = policy.nodes[id]
    const v = vals[id]
    if (n.op === 'const') return
    if (n.op === 'read') {
      if (mode !== 'unknown' || v === 'U') out.add(n.q)
      return
    }
    if (n.op === 'not') {
      walk(n.arg)
      return
    }
    if (n.op === 'and') {
      const lv = vals[n.left]
      const rv = vals[n.right]
      if (v === 'F') {
        if (lv === 'F') walk(n.left)
        if (rv === 'F') walk(n.right)
      } else if (v === 'U' && mode === 'unknown') {
        if (lv === 'U') walk(n.left)
        if (rv === 'U') walk(n.right)
      } else {
        walk(n.left)
        walk(n.right)
      }
      return
    }
    if (n.op === 'or') {
      const lv = vals[n.left]
      const rv = vals[n.right]
      if (v === 'T') {
        if (lv === 'T') walk(n.left)
        if (rv === 'T') walk(n.right)
      } else if (v === 'U' && mode === 'unknown') {
        if (lv === 'U') walk(n.left)
        if (rv === 'U') walk(n.right)
      } else {
        walk(n.left)
        walk(n.right)
      }
    }
  }
  walk(nodeId)
  return out
}

const compiledQById = new Map(policy.questions.map((q) => [q.id, q]))

function resolveMissingRoots(rawLeaves, visibleSet, env, vals) {
  const roots = new Set()
  const seen = new Set()
  function resolve(qId) {
    if (seen.has(qId)) return
    seen.add(qId)
    if (visibleSet.has(qId)) {
      if (env[qId] === 'U') roots.add(qId)
      return
    }
    const q = compiledQById.get(qId)
    if (q && vals[q.when] === 'U') {
      for (const p of collectLeaves(q.when, vals, 'unknown')) resolve(p)
    }
  }
  for (const qId of rawLeaves) resolve(qId)
  return [...roots].sort((a, b) => questionIndex.get(a) - questionIndex.get(b))
}

function evalNode(nodeId, env, cache) {
  if (cache && cache[nodeId] !== undefined) return cache[nodeId]
  const n = policy.nodes[nodeId]
  let v
  if (n.op === 'const') v = n.value
  else if (n.op === 'read') {
    const code = env[n.q]
    if (code === undefined) v = 'U'
    else {
      assert.ok(Object.prototype.hasOwnProperty.call(n.byCode, code), `Code '${code}' outside domain of '${n.q}'`)
      v = n.byCode[code]
    }
  } else if (n.op === 'not') {
    v = policy.tables.not[TRI_CODE[evalNode(n.arg, env, cache)]]
  } else if (n.op === 'and') {
    const l = evalNode(n.left, env, cache)
    const r = evalNode(n.right, env, cache)
    v = policy.tables.and[3 * TRI_CODE[l] + TRI_CODE[r]]
  } else if (n.op === 'or') {
    const l = evalNode(n.left, env, cache)
    const r = evalNode(n.right, env, cache)
    v = policy.tables.or[3 * TRI_CODE[l] + TRI_CODE[r]]
  } else {
    throw new Error(`Unknown graph node op: ${n.op}`)
  }
  if (cache) cache[nodeId] = v
  return v
}

function normalizeGraph(rawAnswers, edition) {
  const allowedQ = new Set(phase1.profiles[edition].questions)
  const visible = ['S01']
  const out = {}
  if (rawAnswers.S01 !== undefined) out.S01 = rawAnswers.S01
  if (out.S01 !== 'Y') return { visible, answers: out }

  // Single pass using graph evaluation (strict forward DAG: when, skipWhen, option disallowWhen)
  for (const q of policy.questions) {
    if (q.id === 'S01' || !allowedQ.has(q.id)) continue
    const shown = evalNode(q.when, out, null) === 'T' &&
      (q.skipWhen === undefined || evalNode(q.skipWhen, out, null) !== 'T')
    if (shown) {
      visible.push(q.id)
      if (rawAnswers[q.id] !== undefined) {
        const opt = q.options.find((o) => o.code === rawAnswers[q.id])
        const disallowed = opt?.disallowWhen !== undefined && evalNode(opt.disallowWhen, out, null) === 'T'
        if (!disallowed) out[q.id] = rawAnswers[q.id]
      }
    }
  }
  return { visible, answers: out }
}

function normalizeAst(rawAnswers, edition) {
  const allowedQ = new Set(phase1.profiles[edition].questions)
  const visible = ['S01']
  const out = {}
  if (rawAnswers.S01 !== undefined) out.S01 = rawAnswers.S01
  if (out.S01 !== 'Y') return { visible, answers: out }

  for (const q of catalog.questions) {
    if (q.id === 'S01' || !allowedQ.has(q.id)) continue
    const shown = evalAst(q.when, out) === 'T' &&
      (q.skipWhen === undefined || evalAst(q.skipWhen, out) !== 'T')
    if (shown) {
      visible.push(q.id)
      if (rawAnswers[q.id] !== undefined) {
        const opt = q.options.find((o) => o.code === rawAnswers[q.id])
        const disallowed = opt?.disallowWhen !== undefined && evalAst(opt.disallowWhen, out) === 'T'
        if (!disallowed) out[q.id] = rawAnswers[q.id]
      }
    }
  }
  return { visible, answers: out }
}

function evaluateBoth(rawAnswers, edition, includeGuidance = true) {
  const normG = normalizeGraph(rawAnswers, edition)
  const normA = normalizeAst(rawAnswers, edition)
  assert.deepEqual(normG.visible, normA.visible, `Visible mismatch (${edition})`)
  assert.deepEqual(normG.answers, normA.answers, `Normalized answers mismatch (${edition})`)

  // Double normalization idempotency (QA13)
  const normG2 = normalizeGraph(normG.answers, edition)
  assert.deepEqual(normG2, normG, `Double normalize not idempotent (${edition})`)

  const { visible, answers } = normG
  if (answers.S01 === 'N') return { mode: 'OUT', visible, answers }
  if (answers.S01 === 'U') return { mode: 'UNSURE', visible, answers }

  const missingVis = visible.filter((q) => answers[q] === undefined)
  if (missingVis.length > 0) return { mode: 'INCOMPLETE', errors: missingVis, visible, answers }

  const vals = evalGraph(answers)

  const allowedRules = new Set(phase1.profiles[edition].rules)
  const visibleSet = new Set(visible)
  const byRule = {}
  const counts = { GAP: 0, UNKNOWN: 0, REVIEW: 0, OK: 0, EXEMPT: 0, NA: 0 }
  const openItems = []
  const traceByRule = {}
  const seenRuleIds = new Set()

  for (const r of policy.rules) {
    if (!allowedRules.has(r.id)) continue
    assert.ok(!seenRuleIds.has(r.id), `Duplicate rule ${r.id}`)
    seenRuleIds.add(r.id)

    const s = vals[r.scope]
    const e = vals[r.exempt]
    const rev = vals[r.review]
    const c = vals[r.check]
    const gStatus = policy.tables.decide[27 * TRI_CODE[s] + 9 * TRI_CODE[e] + 3 * TRI_CODE[rev] + TRI_CODE[c]]

    const astRule = ruleById.get(r.id)
    const aStatus = refDecide(
      evalAst(astRule.scope, answers),
      evalAst(astRule.exempt, answers),
      evalAst(astRule.review, answers),
      evalAst(astRule.check, answers),
    )
    assert.equal(gStatus, aStatus, `Rule ${r.id} (${edition}): graph=${gStatus} vs ast=${aStatus}`)

    const decisiveCols = []
    const unknownCols = []
    if (s === 'F') decisiveCols.push(r.scope)
    else if (s === 'U') {
      decisiveCols.push(r.scope)
      unknownCols.push(r.scope)
    } else {
      decisiveCols.push(r.scope)
      if (e === 'U') {
        decisiveCols.push(r.exempt)
        unknownCols.push(r.exempt)
      } else if (e === 'T') decisiveCols.push(r.exempt)
      else {
        decisiveCols.push(r.exempt)
        if (rev === 'U') {
          decisiveCols.push(r.review)
          unknownCols.push(r.review)
        } else if (rev === 'T') decisiveCols.push(r.review)
        else {
          decisiveCols.push(r.review, r.check)
          if (c === 'U') unknownCols.push(r.check)
        }
      }
    }

    const decSet = new Set()
    for (const colNode of decisiveCols) {
      for (const qId of collectLeaves(colNode, vals, 'decisive')) {
        if (visibleSet.has(qId)) decSet.add(qId)
        else for (const root of resolveMissingRoots([qId], visibleSet, answers, vals)) decSet.add(root)
      }
    }
    const rawMissing = new Set()
    for (const colNode of unknownCols) {
      for (const qId of collectLeaves(colNode, vals, 'unknown')) rawMissing.add(qId)
    }
    const missing = gStatus === 'UNKNOWN' ? resolveMissingRoots(rawMissing, visibleSet, answers, vals) : []
    for (const m of missing) decSet.add(m)

    if (gStatus === 'UNKNOWN') {
      assert.ok(missing.length > 0, `UNKNOWN rule ${r.id} has no visible U root`)
      for (const m of missing) {
        assert.ok(visibleSet.has(m), `Root ${m} of ${r.id} is not visible`)
        assert.equal(answers[m], 'U', `Root ${m} of ${r.id} is '${answers[m]}', expected 'U'`)
      }
    }

    const decisive = [...decSet].sort((a, b) => questionIndex.get(a) - questionIndex.get(b))
    byRule[r.id] = gStatus
    traceByRule[r.id] = { decisive, missing, values: [s, e, rev, c] }
    counts[gStatus]++
    if (gStatus === 'GAP' || gStatus === 'REVIEW' || gStatus === 'UNKNOWN') {
      openItems.push({ id: r.id, priority: r.priority, status: gStatus })
    }

    if (includeGuidance) {
      const matchedVars = guidance.variants.filter(
        (v) => v.rule === r.id && v.status === gStatus && Object.entries(v.when).every(([q, code]) => answers[q] === code),
      )
      assert.ok(matchedVars.length <= 1, `Variant collision on ${r.id}: ${matchedVars.map((v) => v.id).join(', ')}`)
    }
  }

  assert.equal(
    Object.values(counts).reduce((a, b) => a + b, 0),
    phase1.profiles[edition].rules.length,
    `Rule count total mismatch (${edition})`,
  )

  openItems.sort((a, b) => {
    if (a.priority !== b.priority) return a.priority - b.priority
    if (STATUS_RANK[a.status] !== STATUS_RANK[b.status]) return STATUS_RANK[a.status] - STATUS_RANK[b.status]
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0
  })

  const firstThree = openItems.slice(0, 3).map((x) => x.id)
  const entityKind = answers.S03 === 'U' ? 'UNKNOWN' : answers.S03
  const stage = answers.S04 === 'U' ? 'UNKNOWN' : answers.S04
  const sanctionRefs =
    stage === 'LIVE'
      ? phase1.sanctionOrder.filter((rid) => allowedRules.has(rid) && byRule[rid] === 'GAP')
      : []

  return { mode: 'REPORT', visible, answers, entityKind, stage, byRule, counts, firstThree, sanctionRefs, traceByRule }
}

// ---------- 1. Structural & Semantic Checks ----------
function verifyStaticArtifacts() {
  // Catalog basics
  assert.equal(catalog.schemaVersion, 4)
  assert.equal(catalog.release, 'vn-2026.12.18')
  assert.equal(catalog.timezone, 'Asia/Ho_Chi_Minh')
  assert.ok(isValidCalendarDate(catalog.asOf) && isValidCalendarDate(catalog.validFrom) && isValidCalendarDate(catalog.validUntilExclusive))
  assert.ok(catalog.validFrom < catalog.validUntilExclusive && catalog.validUntilExclusive <= MAX_RELIEF_WINDOW_DATE)
  assert.equal(Object.keys(catalog.sources).length, 15)
  for (const [sid, url] of Object.entries(APPROVED_SOURCE_URLS)) {
    assert.equal(catalog.sources[sid]?.url, url, `Source ${sid} URL mismatch`)
  }
  assert.equal(Object.keys(catalog.predicates).length, 47)
  assert.equal(catalog.questions.length, 74)
  assert.equal(catalog.conflicts, undefined)
  assert.equal(catalog.rules.length, 49)
  assert.equal(catalog.questions[0].id, 'S01')
  assert.equal(catalog.questions[0].when, true)

  // Verify predicate DAG, forward-DAG question order, valid codes, no direct U comparison, all Q outside S01 used
  const predNames = new Set(Object.keys(catalog.predicates))
  const qOpts = new Map(catalog.questions.map((q) => [q.id, new Set(q.options.map((o) => o.code))]))
  for (const q of catalog.questions) assert.ok(qOpts.get(q.id).has('U'), `Question ${q.id} missing U`)

  const predDeps = new Map()
  const predQDeps = new Map()
  function scanExpr(expr, pSet, qSet) {
    if (typeof expr === 'boolean') return
    assert.ok(Array.isArray(expr) && expr.length >= 2)
    const op = expr[0]
    if (op === 'in') {
      assert.ok(questionIndex.has(expr[1]), `Unknown question ${expr[1]}`)
      qSet.add(expr[1])
      for (let i = 2; i < expr.length; i++) {
        assert.notEqual(expr[i], 'U', `Forbidden direct U comparison on ${expr[1]}`)
        assert.ok(qOpts.get(expr[1]).has(expr[i]), `Invalid option ${expr[i]} for ${expr[1]}`)
      }
    } else if (op === 'ref') {
      assert.ok(predNames.has(expr[1]), `Unknown predicate ${expr[1]}`)
      pSet.add(expr[1])
    } else if (op === 'not') {
      assert.equal(expr.length, 2)
      scanExpr(expr[1], pSet, qSet)
    } else if (op === 'all' || op === 'any') {
      assert.ok(expr.length >= 3)
      for (let i = 1; i < expr.length; i++) scanExpr(expr[i], pSet, qSet)
    } else {
      assert.fail(`Unsupported expr op: ${op}`)
    }
  }
  for (const [name, expr] of Object.entries(catalog.predicates)) {
    const ps = new Set()
    const qs = new Set()
    scanExpr(expr, ps, qs)
    predDeps.set(name, ps)
    predQDeps.set(name, qs)
  }
  const color = new Map()
  function checkAcyclic(name) {
    color.set(name, 1)
    for (const next of predDeps.get(name)) {
      assert.notEqual(color.get(next), 1, `Predicate ref cycle at ${name} -> ${next}`)
      if (!color.get(next)) checkAcyclic(next)
    }
    color.set(name, 2)
  }
  for (const name of predNames) if (!color.get(name)) checkAcyclic(name)

  const expandQ = (expr) => {
    const ps = new Set()
    const qs = new Set()
    scanExpr(expr, ps, qs)
    const seen = new Set()
    const stack = [...ps]
    while (stack.length) {
      const cur = stack.pop()
      if (seen.has(cur)) continue
      seen.add(cur)
      for (const q of predQDeps.get(cur)) qs.add(q)
      for (const p of predDeps.get(cur)) stack.push(p)
    }
    return qs
  }

  const influenced = new Set()
  catalog.questions.forEach((q, idx) => {
    for (const dep of expandQ(q.when)) {
      assert.ok(questionIndex.get(dep) < idx, `Forward/self dep: ${q.id} depends on ${dep}`)
    }
    if (q.skipWhen !== undefined) {
      for (const dep of expandQ(q.skipWhen)) {
        assert.ok(questionIndex.get(dep) < idx, `Forward/self skipWhen dep: ${q.id} depends on ${dep}`)
        influenced.add(dep)
      }
    }
    for (const opt of q.options) {
      if (opt.disallowWhen !== undefined) {
        assert.notEqual(opt.code, 'U', `Option U on ${q.id} cannot have disallowWhen`)
        for (const dep of expandQ(opt.disallowWhen)) {
          assert.ok(questionIndex.get(dep) < idx, `Forward/self disallowWhen dep: ${q.id}.${opt.code} depends on ${dep}`)
          influenced.add(dep)
        }
      }
    }
  })
  for (const r of catalog.rules) {
    for (const col of ['scope', 'exempt', 'review', 'check']) {
      for (const q of expandQ(r[col])) influenced.add(q)
    }
    for (const cite of r.cites) {
      assert.ok(Object.prototype.hasOwnProperty.call(catalog.sources, cite.source))
      assert.ok(!['V', 'W', 'Z'].includes(cite.source), `Rule ${r.id} must not cite ${cite.source}`)
    }
  }
  for (const q of catalog.questions) {
    if (q.id !== 'S01') assert.ok(influenced.has(q.id), `Unused question ${q.id}`)
  }

  // Verify phase1.json & core closure (SPEC §1 item 3)
  assert.equal(phase1.profiles.core.questions.length, 66)
  assert.equal(phase1.profiles.core.rules.length, 44)
  assert.equal(phase1.profiles.core.sources.length, 11)
  assert.equal(phase1.profiles.full.questions.length, 74)
  assert.equal(phase1.profiles.full.rules.length, 49)
  assert.equal(phase1.profiles.full.sources.length, 14)
  assert.deepEqual(phase1.sanctionOrder, ['CN05', 'CN06', 'HS02', 'XB01', 'DL01'])

  const coreQSet = new Set(phase1.profiles.core.questions)
  const coreSrcSet = new Set(phase1.profiles.core.sources)
  for (const qId of phase1.profiles.core.questions) {
    for (const dep of expandQ(questionById.get(qId).when)) {
      assert.ok(coreQSet.has(dep), `Core question ${qId} leaks dependency ${dep}`)
    }
  }
  for (const rId of phase1.profiles.core.rules) {
    const r = ruleById.get(rId)
    for (const col of ['scope', 'exempt', 'review', 'check']) {
      for (const dep of expandQ(r[col])) assert.ok(coreQSet.has(dep), `Core rule ${rId}.${col} leaks ${dep}`)
    }
    for (const cite of r.cites) assert.ok(coreSrcSet.has(cite.source), `Core rule ${rId} leaks source ${cite.source}`)
  }

  // Cross-check 118 rows of data/legal-review.csv (if present)
  const csvPath = path.join(REPO, 'data', 'legal-review.csv')
  if (fs.existsSync(csvPath)) {
    const rows = parseCsv(fs.readFileSync(csvPath, 'utf8')).slice(1)
    assert.equal(rows.length, 118, 'legal-review.csv must have 118 data rows')
    const csvCrit = new Set(rows.filter((r) => r[1] === 'criterion').map((r) => `${r[0]}|${r[3]}|${r[4]}`))
    const catCrit = new Set(catalog.rules.flatMap((r) => r.cites.map((c) => `${r.id}|${c.source}|${c.pin}`)))
    assert.deepEqual([...catCrit].sort(), [...csvCrit].sort(), 'Criterion cites mismatch with legal-review.csv')
    const csvSanc = new Set(rows.filter((r) => r[1] === 'sanction').map((r) => `${r[0]}|${r[3]}|${r[4]}`))
    const p1Sanc = new Set(phase1.sanctions.map((s) => `${s.rule}|${s.source}|${s.pin}`))
    assert.deepEqual([...p1Sanc].sort(), [...csvSanc].sort(), 'Sanctions mismatch with legal-review.csv')
  }

  // Verify guidance.json v2 (4 flows, 13 mutually exclusive variants, 2 dossiers, 8 tips)
  assert.equal(guidance.guidanceVersion, 2)
  assert.equal(guidance.release, catalog.release)
  assert.deepEqual(guidance.flows.map((f) => f.id), ['CONTENT', 'ACCOUNT', 'LOG', 'OTHER'])
  for (const f of guidance.flows) {
    for (const qId of [...f.focus, ...Object.keys(f.hints)]) {
      assert.ok(questionIndex.has(qId), `Guidance flow ${f.id} references unknown question ${qId}`)
    }
  }
  assert.equal(guidance.variants.length, 13)
  // Static pairwise mutual exclusivity check on all 13 variants (QA28, QA35)
  for (let i = 0; i < guidance.variants.length; i++) {
    const a = guidance.variants[i]
    assert.ok(ruleById.has(a.rule), `Variant ${a.id} unknown rule ${a.rule}`)
    assert.ok(VALID_STATUSES.has(a.status), `Variant ${a.id} invalid status ${a.status}`)
    for (const [q, code] of Object.entries(a.when)) {
      assert.ok(qOpts.get(q)?.has(code), `Variant ${a.id} invalid ${q}=${code}`)
    }
    for (let j = i + 1; j < guidance.variants.length; j++) {
      const b = guidance.variants[j]
      if (a.rule !== b.rule || a.status !== b.status) continue
      const contradicts = Object.keys(a.when).some(
        (k) => Object.prototype.hasOwnProperty.call(b.when, k) && a.when[k] !== b.when[k],
      )
      assert.ok(contradicts, `Variants ${a.id} and ${b.id} can overlap!`)
    }
  }
  assert.deepEqual(Object.keys(guidance.dossiers).sort(), ['HS02', 'XB01'])
  assert.equal(guidance.operationalTips.length, 8)
  for (const id of ['TIP_VC_PROMPT', 'TIP_VC_DEFAULTS', 'TIP_VC_TRACKING', 'TIP_VC_OWNERSHIP']) {
    assert.ok(guidance.operationalTips.some((t) => t.id === id), `Missing vibe-coding tip ${id}`)
  }
  for (const tip of guidance.operationalTips) {
    assert.ok(['Gợi ý thực hành', 'Gợi ý cho nhóm công nghệ'].includes(tip.label))
    assert.ok(!/\bABC\b/.test(tip.body) && !/\bABC\b/.test(tip.title), `Tip ${tip.id} must not reference ABC`)
    for (const rId of tip.appliesTo) assert.ok(ruleById.has(rId), `Tip ${tip.id} unknown rule ${rId}`)
  }
}

// ---------- 2. 81-Row Decision Table & Graph Structure ----------
function verifyTablesAndGraph() {
  const tris = ['F', 'T', 'U']
  // Check tables.not, and, or
  assert.equal(policy.tables.not.length, 3)
  for (let i = 0; i < 3; i++) assert.equal(policy.tables.not[i], refNot(tris[i]))
  assert.equal(policy.tables.and.length, 9)
  assert.equal(policy.tables.or.length, 9)
  for (let l = 0; l < 3; l++) {
    for (let r = 0; r < 3; r++) {
      assert.equal(policy.tables.and[3 * l + r], refAnd(tris[l], tris[r]))
      assert.equal(policy.tables.or[3 * l + r], refOr(tris[l], tris[r]))
    }
  }

  // Check all 81 combinations
  assert.equal(decision81.table.length, 81)
  assert.equal(policy.tables.decide.length, 81)
  assert.equal(policy.tables.decide[27], 'GAP')
  assert.equal(policy.tables.decide[28], 'OK')
  assert.equal(policy.tables.decide[29], 'UNKNOWN')

  for (let s = 0; s < 3; s++) {
    for (let e = 0; e < 3; e++) {
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const idx = 27 * s + 9 * e + 3 * r + c
          const exp = refDecide(tris[s], tris[e], tris[r], tris[c])
          assert.equal(decision81.table[idx], exp, `decision-81 mismatch at ${idx}`)
          assert.equal(policy.tables.decide[idx], exp, `policy.tables.decide mismatch at ${idx}`)
        }
      }
    }
  }

  // Verify graph integrity (SPEC §5: no negative indices, no cycles, full domain read nodes)
  policy.nodes.forEach((n, idx) => {
    if (n.op === 'const') {
      assert.ok(VALID_TRIS.has(n.value))
    } else if (n.op === 'read') {
      const q = questionById.get(n.q)
      assert.ok(q, `Node ${idx} reads unknown question ${n.q}`)
      const expCodes = q.options.map((o) => o.code).sort()
      assert.deepEqual(Object.keys(n.byCode).sort(), expCodes, `Node ${idx} byCode domain mismatch for ${n.q}`)
      assert.equal(n.byCode.U, 'U', `Node ${idx} must map U -> U`)
    } else if (n.op === 'not') {
      assert.ok(Number.isInteger(n.arg) && n.arg >= 0 && n.arg < idx, `Node ${idx} invalid arg ${n.arg}`)
    } else if (n.op === 'and' || n.op === 'or') {
      assert.ok(Number.isInteger(n.left) && n.left >= 0 && n.left < idx, `Node ${idx} invalid left ${n.left}`)
      assert.ok(Number.isInteger(n.right) && n.right >= 0 && n.right < idx, `Node ${idx} invalid right ${n.right}`)
    } else {
      assert.fail(`Unknown node op at ${idx}: ${n.op}`)
    }
  })

  // Verify manifest & SHA-256
  assert.equal(manifest.manifestVersion, 4)
  assert.equal(manifest.release, policy.release)
  assert.equal(manifest.asOf, policy.asOf)
  assert.equal(manifest.validFrom, policy.validFrom)
  assert.equal(manifest.validUntilExclusive, policy.validUntilExclusive)
  assert.equal(manifest.state, policy.state)
  assert.deepEqual(manifest.sources, phase1.profiles.full.sources)
  assert.deepEqual(manifest.ruleIds, phase1.profiles.full.rules)
  assert.deepEqual(manifest.questionIds, phase1.profiles.full.questions)
  assert.deepEqual(manifest.sanctions, phase1.sanctions)
  const actualPolicySha = crypto.createHash('sha256').update(policyBytes).digest('hex')
  const actualGuidanceSha = crypto.createHash('sha256').update(guidanceBytes).digest('hex')
  assert.equal(manifest.policySha256, actualPolicySha, 'manifest.policySha256 mismatch')
  assert.equal(manifest.guidanceSha256, actualGuidanceSha, 'manifest.guidanceSha256 mismatch')
}

// ---------- 3. Verify 120 Full + 120 Core Cases ----------
function verify120Cases() {
  assert.equal(casesFull.cases.length, 120)
  assert.equal(casesCore.cases.length, 120)

  const modeCounts = { REPORT: 0, INCOMPLETE: 0, OUT: 0, UNSURE: 0 }
  const coveredRules = new Set()
  const hitVariants = new Set()

  for (let i = 0; i < 120; i++) {
    const cf = casesFull.cases[i]
    const cc = casesCore.cases[i]
    assert.equal(cf.id, `T${String(i + 1).padStart(2, '0')}`)
    assert.equal(cc.id, cf.id)

    const rf = evaluateBoth(cf.answers, 'full', true)
    const rc = evaluateBoth(cc.answers, 'core', true)
    // Also verify L15 (guidance-free run produces identical core verdict)
    const rfNoGuid = evaluateBoth(cf.answers, 'full', false)
    assert.deepEqual(rfNoGuid.byRule, rf.byRule)
    assert.deepEqual(rfNoGuid.counts, rf.counts)
    assert.deepEqual(rfNoGuid.firstThree, rf.firstThree)
    assert.deepEqual(rfNoGuid.sanctionRefs, rf.sanctionRefs)

    // Visible keys must match answers keys in exact catalog order when REPORT/OUT/UNSURE (SPEC §9)
    if (rf.mode !== 'INCOMPLETE') {
      assert.deepEqual(Object.keys(cf.answers), rf.visible, `${cf.id} full answers keys != visible`)
      assert.deepEqual(Object.keys(cc.answers), rc.visible, `${cc.id} core answers keys != visible`)
    }

    modeCounts[rf.mode]++
    assert.equal(rf.mode, cf.expected.mode, `${cf.id} full mode mismatch`)
    assert.equal(rc.mode, cc.expected.mode, `${cc.id} core mode mismatch`)

    if (rf.mode === 'INCOMPLETE') {
      assert.deepEqual(rf.errors, cf.expected.errors, `${cf.id} full incomplete mismatch`)
      assert.deepEqual(rc.errors, cc.expected.errors, `${cc.id} core incomplete mismatch`)
    } else if (rf.mode === 'REPORT') {
      assert.equal(rf.entityKind, cf.expected.entityKind)
      assert.equal(rf.stage, cf.expected.stage)
      assert.deepEqual(rf.byRule, cf.expected.byRule, `${cf.id} full byRule mismatch`)
      assert.deepEqual(rf.counts, cf.expected.counts, `${cf.id} full counts mismatch`)
      assert.deepEqual(rf.firstThree, cf.expected.firstThree, `${cf.id} full firstThree mismatch`)
      assert.deepEqual(rf.sanctionRefs, cf.expected.sanctionRefs, `${cf.id} full sanctionRefs mismatch`)

      assert.equal(rc.entityKind, cc.expected.entityKind)
      assert.equal(rc.stage, cc.expected.stage)
      assert.deepEqual(rc.byRule, cc.expected.byRule, `${cc.id} core byRule mismatch`)
      assert.deepEqual(rc.counts, cc.expected.counts, `${cc.id} core counts mismatch`)
      assert.deepEqual(rc.firstThree, cc.expected.firstThree, `${cc.id} core firstThree mismatch`)
      assert.deepEqual(rc.sanctionRefs, cc.expected.sanctionRefs, `${cc.id} core sanctionRefs mismatch`)

      // L8 projection
      for (const rid of phase1.profiles.core.rules) {
        assert.equal(rc.byRule[rid], rf.byRule[rid], `${cf.id}: L8 projection mismatch on ${rid}`)
      }
      // L16 legacy compatibility on T01-T100
      if (i + 1 <= 100) {
        assert.equal(cf.answers.S03, 'ORG', `${cf.id} must have S03=ORG`)
        assert.equal(cf.answers.S04, 'LIVE', `${cf.id} must have S04=LIVE`)
        assert.equal(rf.byRule.AN07, 'NA', `${cf.id}: L16 requires AN07=NA`)
      }
      // Track coverage & variants
      for (const [rid, st] of Object.entries(rf.byRule)) {
        if (st !== 'NA' && st !== 'UNKNOWN') coveredRules.add(rid)
        for (const v of guidance.variants) {
          if (v.rule === rid && v.status === st && Object.entries(v.when).every(([q, code]) => cf.answers[q] === code)) {
            hitVariants.add(v.id)
          }
        }
      }
    }
  }

  assert.deepEqual(modeCounts, { REPORT: 118, INCOMPLETE: 0, OUT: 1, UNSURE: 1 })
  assert.equal(coveredRules.size, 49, 'Every rule must have >= 1 active result outside NA/UNKNOWN')
  assert.equal(hitVariants.size, 13, 'All 13 guidance variants should trigger across the 120 cases')
}

// ---------- 4. Verify 20 Boundary Cases B01-B20 ----------
function verifyBoundaries() {
  assert.equal(boundaries.cases.length, 20)
  for (let i = 0; i < 20; i++) {
    const b = boundaries.cases[i]
    assert.equal(b.id, `B${String(i + 1).padStart(2, '0')}`)
    const merged = { ...boundaries.base, ...b.overrides }
    const actual = evaluateGate(merged)
    assert.deepEqual(actual, b.expected, `${b.id} mismatch: got ${JSON.stringify(actual)}`)
  }
  // Extra programmatic gate checks for JS NaN / Infinity and > 2030-12-31
  assert.equal(evaluateGate({ ...boundaries.base, sessionAgeMinutes: Number.NaN }).mode, 'BLOCKED')
  assert.equal(evaluateGate({ ...boundaries.base, sessionAgeMinutes: Number.POSITIVE_INFINITY }).mode, 'BLOCKED')
  assert.equal(
    evaluateGate({
      ...boundaries.base,
      from: '2030-12-01',
      until: '2031-01-01',
      today: '2030-12-15',
      enableZ: true,
      reconciledZ: true,
    }).reason,
    'RELIEF_WINDOW_EXCEEDED',
  )
}

// ---------- 5. Verify Report Fixtures & Interactive Mutations (QA03, QA31, QA32) ----------
function verifyReportsAndMutations() {
  for (const [label, caseObj, rep] of [
    ['T01', casesFull.cases[0], reportT01],
    ['T101', casesFull.cases[100], reportT101],
  ]) {
    const res = evaluateBoth(caseObj.answers, 'full', true)
    assert.equal(rep.release, catalog.release)
    assert.equal(rep.asOf, catalog.asOf)
    assert.equal(rep.edition, 'full')
    assert.equal(rep.entityKind, res.entityKind)
    assert.equal(rep.stage, res.stage)
    assert.deepEqual(rep.counts, res.counts)
    assert.deepEqual(rep.firstThree, res.firstThree)
    assert.deepEqual(rep.sanctionRefs, res.sanctionRefs)
    assert.equal(rep.findings.length, 49)
    assert.equal(rep.disclaimer, guidance.disclaimer)

    const sanctionSet = new Set(res.sanctionRefs)
    for (const f of rep.findings) {
      assert.equal(f.status, res.byRule[f.id], `${label}/${f.id} status mismatch`)
      assert.deepEqual(f.trace, res.traceByRule[f.id], `${label}/${f.id} trace mismatch`)
      assert.ok(f.why && !/(?<!\p{L})[UTF](?!\p{L})/u.test(f.why), `${label}/${f.id} why must not leak raw U/T/F: ${f.why}`)
      const isOpen = f.status === 'GAP' || f.status === 'REVIEW' || f.status === 'UNKNOWN'
      const expTips = isOpen
        ? guidance.operationalTips.filter((t) => t.appliesTo.includes(f.id)).map((t) => t.id)
        : []
      assert.deepEqual(f.tipIds, expTips, `${label}/${f.id} tipIds mismatch`)

      const matched = guidance.variants.filter(
        (v) => v.rule === f.id && v.status === f.status && Object.entries(v.when).every(([q, code]) => caseObj.answers[q] === code),
      )
      assert.ok(matched.length <= 1)
      const baseRule = ruleById.get(f.id)
      assert.equal(f.action, matched[0] ? matched[0].action : baseRule.action)
      assert.equal(f.completion, matched[0] ? matched[0].completion : baseRule.completion)

      const dDef = guidance.dossiers[f.id]
      const expectDossier =
        dDef && ((f.status === 'GAP' && caseObj.answers[dDef.question] === 'MISSING') || (f.status === 'OK' && caseObj.answers[dDef.question] === 'SENT'))
      if (expectDossier) assert.deepEqual(f.dossier, dDef, `${label}/${f.id} dossier mismatch`)
      else assert.equal(f.dossier, undefined, `${label}/${f.id} must not attach dossier`)

      if (sanctionSet.has(f.id)) {
        const s = sanctionByRule.get(f.id)
        assert.deepEqual(f.reference, { source: s.source, pin: s.pin, guide: s.guide })
      } else {
        assert.equal(f.reference, undefined, `${label}/${f.id} must not attach sanction reference`)
      }
    }
  }

  // QA01: T01 C01=N clears C02-C09 and X04
  const qa01 = normalizeGraph({ ...casesFull.cases[0].answers, C01: 'N' }, 'full')
  for (const hidden of ['C02', 'C03', 'C04', 'C05', 'C06', 'C07', 'C08', 'C09', 'X04']) {
    assert.equal(qa01.answers[hidden], undefined, `QA01 should drop ${hidden}`)
  }

  // QA02: T01 P01=N clears P02-P14, E, C, X while keeping A01, A05, A06, A09, A11, N, H
  const qa02 = normalizeGraph({ ...casesFull.cases[0].answers, P01: 'N' }, 'full')
  assert.equal(qa02.answers.P02, undefined)
  assert.equal(qa02.answers.E06, undefined)
  assert.equal(qa02.answers.C01, undefined)
  assert.equal(qa02.answers.X01, undefined)
  assert.equal(qa02.answers.A01, 'Y')
  assert.equal(qa02.answers.A05, 'DEPLOY')
  assert.equal(qa02.answers.N01, 'Y')
  assert.equal(qa02.answers.H01, 'Y')

  // QA03: T01 with X06=U removes XB01 sanctionRef while HS05 stays NA
  const qa03 = evaluateBoth({ ...casesFull.cases[0].answers, X06: 'U' }, 'full', true)
  assert.equal(qa03.byRule.XB01, 'UNKNOWN')
  assert.deepEqual(qa03.traceByRule.XB01.missing, ['X06'])
  assert.equal(qa03.byRule.HS05, 'NA')
  assert.deepEqual(qa03.sanctionRefs, [])

  // QA05: T01 removing all cross-border channels drops X04-X06, keeps X07 (via E06=SENT) and AN03=OK
  const qa05 = evaluateBoth({ ...casesFull.cases[0].answers, X01: 'NO', X02: 'N', X03: 'N' }, 'full', true)
  assert.equal(qa05.answers.X04, undefined)
  assert.equal(qa05.answers.X05, undefined)
  assert.equal(qa05.answers.X06, undefined)
  assert.equal(qa05.answers.X07, 'N')
  assert.equal(qa05.byRule.XB01, 'NA')
  assert.equal(qa05.byRule.AN03, 'OK')

  // QA31: Switching S03 ORG -> HOUSEHOLD -> INDIV clears hidden keys
  const hhNorm = normalizeGraph({ ...casesFull.cases[0].answers, S03: 'HOUSEHOLD' }, 'full')
  for (const hidden of ['E01', 'E05', 'X04', 'N02', 'N03', 'N04', 'N05', 'N06', 'N07', 'N08', 'H02', 'H03', 'H04', 'H05']) {
    assert.equal(hhNorm.answers[hidden], undefined, `QA31 HOUSEHOLD should drop ${hidden}`)
  }
  const indivNorm = normalizeGraph({ ...casesFull.cases[0].answers, S03: 'INDIV' }, 'full')
  for (const hidden of ['E01', 'E03', 'E04', 'E05', 'E06', 'E07', 'X04', 'N02', 'H02']) {
    assert.equal(indivNorm.answers[hidden], undefined, `QA31 INDIV should drop ${hidden}`)
  }

  // QA32: Switching S04 LIVE -> PRE_BETA drops A13, A14, N08 and clears sanctionRefs
  const preBetaRes = evaluateBoth({ ...casesFull.cases[0].answers, S04: 'PRE_BETA' }, 'full', true)
  assert.equal(preBetaRes.answers.A13, undefined)
  assert.equal(preBetaRes.answers.A14, undefined)
  assert.equal(preBetaRes.answers.N08, undefined)
  assert.equal(preBetaRes.byRule.AI08, 'REVIEW')
  assert.equal(preBetaRes.byRule.AN05, 'REVIEW')
  assert.deepEqual(preBetaRes.sanctionRefs, [])
}

// ---------- 6. Random Branch-Guided Fuzzing (--random, seed 14122026) ----------
function makeRng(seed) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function runRandomSuite(seed, runs) {
  const t0 = Date.now()
  const rng = makeRng(seed)
  let reports = 0
  let conflicts = 0
  let orgLiveRuns = 0
  let preBetaRuns = 0
  let indivRuns = 0
  let householdRuns = 0
  const coveredRules = new Set()

  for (let i = 0; i < runs; i++) {
    const raw = { S01: 'Y' }
    for (const q of catalog.questions) {
      if (q.id === 'S01') continue
      const shown = evalAst(q.when, raw) === 'T' &&
        (q.skipWhen === undefined || evalAst(q.skipWhen, raw) !== 'T')
      if (shown) {
        const allowedOpts = q.options.filter(
          (o) => o.disallowWhen === undefined || evalAst(o.disallowWhen, raw) !== 'T',
        )
        const idx = Math.floor(rng() * allowedOpts.length)
        raw[q.id] = allowedOpts[idx].code
      }
    }

    const rf = evaluateBoth(raw, 'full', true)
    const rc = evaluateBoth(raw, 'core', true)
    assert.equal(rc.mode, rf.mode, `Random #${i}: core/full mode mismatch`)
    assert.equal(rf.mode, 'REPORT', `Random #${i}: expected REPORT (0 conflicts in v4), got ${rf.mode}`)
    reports++

    // L8: 44 shared rules identical between full and core
    for (const rid of phase1.profiles.core.rules) {
      assert.equal(rc.byRule[rid], rf.byRule[rid], `Random #${i}: L8 mismatch on ${rid}`)
    }

    // L9: sanctionRefs only when S04=LIVE and GAP in fixed order
    if (rf.stage !== 'LIVE') {
      assert.deepEqual(rf.sanctionRefs, [], `Random #${i}: L9 violated when stage=${rf.stage}`)
    } else {
      for (const sid of rf.sanctionRefs) assert.equal(rf.byRule[sid], 'GAP')
    }

    // L10: When personal=T, DL06 cannot co-activate with DL07 (DL06=NA)
    if (raw.P01 === 'Y') assert.equal(rf.byRule.DL06, 'NA', `Random #${i}: L10 violated`)

    // L11: With personalAI=T, AI08=OK iff LIVE && A13=DUE && A14=Y; PRE_BETA or A13=FIRST -> REVIEW
    if (evalAst(['ref', 'personalAI'], raw) === 'T') {
      assert.equal(rf.byRule.AI08 === 'OK', raw.S04 === 'LIVE' && raw.A13 === 'DUE' && raw.A14 === 'Y', `Random #${i}: L11 OK iff violated`)
      if (raw.S04 === 'PRE_BETA' || (raw.S04 === 'LIVE' && raw.A13 === 'FIRST')) {
        assert.equal(rf.byRule.AI08, 'REVIEW', `Random #${i}: L11 REVIEW violated`)
      }
    }

    // L13: AN05=OK implies ORG && LIVE && N01=Y && N07=Y && N08=Y
    if (rf.byRule.AN05 === 'OK') {
      assert.ok(raw.S03 === 'ORG' && raw.S04 === 'LIVE' && raw.N01 === 'Y' && raw.N07 === 'Y' && raw.N08 === 'Y', `Random #${i}: L13 violated`)
    }

    // L14: sensitive=T && P13=CHECK -> CN10=REVIEW
    if (evalAst(['ref', 'sensitive'], raw) === 'T' && raw.P13 === 'CHECK') {
      assert.equal(rf.byRule.CN10, 'REVIEW', `Random #${i}: L14 violated`)
    }

    // L16: S03=ORG && S04=LIVE -> AN07=NA
    if (raw.S03 === 'ORG' && raw.S04 === 'LIVE') {
      orgLiveRuns++
      assert.equal(rf.byRule.AN07, 'NA', `Random #${i}: L16 violated`)
    }

    // L17: INDIV & HOUSEHOLD boundaries
    if (raw.S03 === 'INDIV') {
      indivRuns++
      assert.equal(evalAst(['ref', 'relief'], raw), 'F')
      assert.equal(evalAst(['ref', 'employeeOnly'], raw), 'F')
      for (const r of ['AN01', 'AN02', 'AN03', 'AN04', 'AN05', 'AN06', 'HT01', 'HT02']) {
        assert.equal(rf.byRule[r], 'NA', `Random #${i}: L17 INDIV ${r} must be NA`)
      }
      if (raw.N01 === 'Y') assert.equal(rf.byRule.AN07, 'REVIEW')
      if (raw.H01 === 'Y') assert.equal(rf.byRule.HT03, 'REVIEW')
      if (evalAst(['ref', 'controller'], raw) === 'T') assert.equal(rf.byRule.HS02, 'REVIEW')
      if (evalAst(['ref', 'personal'], raw) === 'T') assert.equal(rf.byRule.HS04, 'REVIEW')
    } else if (raw.S03 === 'HOUSEHOLD') {
      householdRuns++
      const excl = evalAst(['ref', 'excluded'], raw)
      const rel = evalAst(['ref', 'relief'], raw)
      assert.equal(rel === 'T', excl === 'F', `Random #${i}: L17 HOUSEHOLD relief <-> !excluded violated`)
      for (const r of ['AN01', 'AN02', 'AN03', 'AN04', 'AN05', 'AN06', 'HT01', 'HT02']) {
        assert.equal(rf.byRule[r], 'NA', `Random #${i}: L17 HOUSEHOLD ${r} must be NA`)
      }
      if (raw.N01 === 'Y') assert.equal(rf.byRule.AN07, 'REVIEW')
      if (raw.H01 === 'Y') assert.equal(rf.byRule.HT03, 'REVIEW')
      assert.equal(evalAst(['ref', 'employeeOnly'], raw), 'F')
    }

    // L18: PRE_BETA boundaries
    if (raw.S04 === 'PRE_BETA') {
      preBetaRuns++
      assert.deepEqual(rf.sanctionRefs, [])
      if (evalAst(['ref', 'personalAI'], raw) === 'T') assert.equal(rf.byRule.AI08, 'REVIEW')
      if (raw.S03 === 'ORG' && raw.N01 === 'Y' && raw.N07 === 'Y') assert.equal(rf.byRule.AN05, 'REVIEW')
    }

    for (const [rid, st] of Object.entries(rf.byRule)) {
      if (st !== 'NA' && st !== 'UNKNOWN') coveredRules.add(rid)
    }
  }

  assert.equal(coveredRules.size, 49, `Random suite covered only ${coveredRules.size}/49 rules`)
  const elapsed = Date.now() - t0
  console.log(
    `OK: Random suite (${runs} runs, seed=${seed}) passed in ${elapsed}ms — ${reports} reports, ${conflicts} conflicts, ORG+LIVE=${orgLiveRuns}, HOUSEHOLD=${householdRuns}, INDIV=${indivRuns}, PRE_BETA=${preBetaRuns}, rulesCovered=${coveredRules.size}/49.`,
  )
}

function main() {
  const args = process.argv.slice(2)
  const doRandom = args.includes('--random')
  const seedArg = args.find((a) => a.startsWith('--seed='))
  const runsArg = args.find((a) => a.startsWith('--runs='))
  const seed = seedArg ? Number(seedArg.split('=')[1]) : 14122026
  const runs = runsArg ? Number(runsArg.split('=')[1]) : 10000

  verifyStaticArtifacts()
  verifyTablesAndGraph()
  verify120Cases()
  verifyBoundaries()
  verifyReportsAndMutations()

  console.log(
    `OK: Preview verification passed (catalog v4, phase1 core/full, 118-row CSV join, guidance v2 with 13 non-overlapping variants, 81-row table, manifest SHA-256, 120 full + 120 core cases, 20 boundaries B01-B20, T01/T101 reports & QA03/QA31/QA32).`,
  )

  if (doRandom) {
    runRandomSuite(seed, runs)
  }
}

main()
