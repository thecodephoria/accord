#!/usr/bin/env node
/**
 * Semantic & JSON Schema 2020-12 validator for data/catalog.json (schemaVersion=3).
 * Implements all structural and semantic checks in SPEC §3, §4, §8 and QA06.
 *
 * Usage:
 *   node qa/validate-catalog.mjs [path/to/catalog.json]
 *   node qa/validate-catalog.mjs --self-test
 */

import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import Ajv2020 from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = path.resolve(__dirname, '..')
const SCHEMA_PATH = path.join(REPO_ROOT, 'data', 'catalog.schema.json')
const DEFAULT_CATALOG_PATH = path.join(REPO_ROOT, 'data', 'catalog.json')

export const APPROVED_SOURCE_URLS = Object.freeze({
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

export const APPROVED_SUPPLEMENTARY_URLS = new Set([
  'https://vanban.chinhphu.vn/?docid=214590&pageid=27160',
  'https://vanban.chinhphu.vn/?docid=216387&pageid=27160',
  'https://vanban.chinhphu.vn/?classid=0&docid=220055&pageid=27160',
  'https://vanban.chinhphu.vn/?docid=212488&pageid=27160',
  'https://vanban.chinhphu.vn/?classid=1&docid=216499&pageid=27160',
  'https://vanban.chinhphu.vn/?docid=219244&pageid=27160&typegroupid=4',
])

const CRITERIA_ONLY_DISALLOWED_SOURCES = new Set(['V', 'W', 'Z'])
const EXPECTED_CONFLICT_ORDER = ['V1', 'V2', 'V3', 'V4']
const MAX_RELIEF_WINDOW_DATE = '2030-12-31'

/**
 * Exact RFC 8259 parser to detect duplicate object keys anywhere in JSON text,
 * because JSON.parse silently keeps only the last value for duplicate keys.
 */
export function parseJsonRejectDuplicateKeys(rawText) {
  const text = rawText.replace(/^\uFEFF/, '')
  let pos = 0
  const duplicates = []

  function skipWs() {
    while (pos < text.length) {
      const ch = text.charCodeAt(pos)
      if (ch === 0x20 || ch === 0x09 || ch === 0x0a || ch === 0x0d) pos++
      else break
    }
  }

  function fail(msg) {
    throw new SyntaxError(`${msg} at offset ${pos}`)
  }

  function parseString() {
    if (text[pos] !== '"') fail('Expected string')
    const start = pos
    pos++
    while (pos < text.length) {
      const ch = text[pos]
      if (ch === '"') {
        pos++
        return JSON.parse(text.slice(start, pos))
      }
      if (ch === '\\') {
        pos += 2
      } else if (text.charCodeAt(pos) < 0x20) {
        fail('Unescaped control character in string')
      } else {
        pos++
      }
    }
    fail('Unterminated string')
  }

  function parseNumber() {
    const start = pos
    if (text[pos] === '-') pos++
    if (text[pos] === '0') {
      pos++
    } else if (text[pos] >= '1' && text[pos] <= '9') {
      while (text[pos] >= '0' && text[pos] <= '9') pos++
    } else {
      fail('Invalid number')
    }
    if (text[pos] === '.') {
      pos++
      if (!(text[pos] >= '0' && text[pos] <= '9')) fail('Invalid fractional number')
      while (text[pos] >= '0' && text[pos] <= '9') pos++
    }
    if (text[pos] === 'e' || text[pos] === 'E') {
      pos++
      if (text[pos] === '+' || text[pos] === '-') pos++
      if (!(text[pos] >= '0' && text[pos] <= '9')) fail('Invalid exponent')
      while (text[pos] >= '0' && text[pos] <= '9') pos++
    }
    return JSON.parse(text.slice(start, pos))
  }

  function parseValue(jsonPath) {
    skipWs()
    const ch = text[pos]
    if (ch === '{') return parseObject(jsonPath)
    if (ch === '[') return parseArray(jsonPath)
    if (ch === '"') return parseString()
    if (ch === '-' || (ch >= '0' && ch <= '9')) return parseNumber()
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
    fail(`Unexpected token '${ch ?? 'EOF'}'`)
  }

  function parseArray(jsonPath) {
    pos++ // '['
    const arr = []
    skipWs()
    if (text[pos] === ']') {
      pos++
      return arr
    }
    let idx = 0
    while (true) {
      arr.push(parseValue(`${jsonPath}[${idx}]`))
      idx++
      skipWs()
      if (text[pos] === ',') {
        pos++
      } else if (text[pos] === ']') {
        pos++
        return arr
      } else {
        fail("Expected ',' or ']' in array")
      }
    }
  }

  function parseObject(jsonPath) {
    pos++ // '{'
    const obj = {}
    const seen = new Set()
    skipWs()
    if (text[pos] === '}') {
      pos++
      return obj
    }
    while (true) {
      skipWs()
      const key = parseString()
      const childPath = `${jsonPath}.${key}`
      if (seen.has(key)) {
        duplicates.push(childPath)
      } else {
        seen.add(key)
      }
      skipWs()
      if (text[pos] !== ':') fail("Expected ':' after object key")
      pos++
      obj[key] = parseValue(childPath)
      skipWs()
      if (text[pos] === ',') {
        pos++
      } else if (text[pos] === '}') {
        pos++
        return obj
      } else {
        fail("Expected ',' or '}' in object")
      }
    }
  }

  const value = parseValue('$')
  skipWs()
  if (pos !== text.length) fail('Trailing characters after JSON root')
  return { value, duplicates }
}

function isValidCalendarDate(str) {
  if (typeof str !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return false
  const [y, m, d] = str.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d
}

let cachedSchemaValidator = null
function getSchemaValidator() {
  if (cachedSchemaValidator) return cachedSchemaValidator
  const schema = JSON.parse(fs.readFileSync(SCHEMA_PATH, 'utf8'))
  const ajv = new Ajv2020({ allErrors: true, strict: true, strictTuples: false })
  addFormats(ajv)
  cachedSchemaValidator = ajv.compile(schema)
  return cachedSchemaValidator
}

function kleeneNot(v) {
  if (v === 'T') return 'F'
  if (v === 'F') return 'T'
  return 'U'
}

function evalExpr(expr, env, predicates) {
  if (expr === true) return 'T'
  if (expr === false) return 'F'
  const op = expr[0]
  if (op === 'in') {
    const val = env[expr[1]]
    if (val === undefined || val === 'U') return 'U'
    for (let i = 2; i < expr.length; i++) {
      if (expr[i] === val) return 'T'
    }
    return 'F'
  }
  if (op === 'ref') {
    return evalExpr(predicates[expr[1]], env, predicates)
  }
  if (op === 'not') {
    return kleeneNot(evalExpr(expr[1], env, predicates))
  }
  if (op === 'all') {
    let hasU = false
    for (let i = 1; i < expr.length; i++) {
      const r = evalExpr(expr[i], env, predicates)
      if (r === 'F') return 'F'
      if (r === 'U') hasU = true
    }
    return hasU ? 'U' : 'T'
  }
  if (op === 'any') {
    let hasU = false
    for (let i = 1; i < expr.length; i++) {
      const r = evalExpr(expr[i], env, predicates)
      if (r === 'T') return 'T'
      if (r === 'U') hasU = true
    }
    return hasU ? 'U' : 'F'
  }
  return 'U'
}

/**
 * Validate raw JSON string of a catalog v3 document.
 * Returns { ok: boolean, errors: Array<{ code: string, path: string, message: string }> }.
 */
export function validateCatalogText(rawText) {
  const errors = []
  const addError = (code, errPath, message) => errors.push({ code, path: errPath, message })

  let parsed
  try {
    const res = parseJsonRejectDuplicateKeys(rawText)
    for (const dupPath of res.duplicates) {
      addError('DUPLICATE_JSON_KEY', dupPath, `Duplicate JSON key at ${dupPath}`)
    }
    parsed = res.value
  } catch (err) {
    addError('JSON_SYNTAX', '$', err.message)
    return { ok: false, errors }
  }

  const schemaValidate = getSchemaValidator()
  if (!schemaValidate(parsed)) {
    for (const e of schemaValidate.errors ?? []) {
      addError('SCHEMA', e.instancePath || '$', `${e.keyword}: ${e.message}`)
    }
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, errors }
  }

  // 1. Dates & release state checks (SPEC §8)
  for (const field of ['asOf', 'validFrom', 'validUntilExclusive']) {
    if (typeof parsed[field] === 'string' && !isValidCalendarDate(parsed[field])) {
      addError('INVALID_DATE', `$.${field}`, `Invalid calendar date: ${parsed[field]}`)
    }
  }
  if (
    isValidCalendarDate(parsed.validFrom) &&
    isValidCalendarDate(parsed.validUntilExclusive)
  ) {
    if (parsed.validFrom >= parsed.validUntilExclusive) {
      addError(
        'INVALID_DATE_WINDOW',
        '$.validUntilExclusive',
        `validFrom (${parsed.validFrom}) must be strictly before validUntilExclusive (${parsed.validUntilExclusive})`,
      )
    }
    if (parsed.validUntilExclusive > MAX_RELIEF_WINDOW_DATE) {
      addError(
        'RELIEF_WINDOW_EXCEEDED',
        '$.validUntilExclusive',
        `validUntilExclusive (${parsed.validUntilExclusive}) exceeds ${MAX_RELIEF_WINDOW_DATE} (SPEC §8)`,
      )
    }
  }
  if (
    parsed.state === 'approved' &&
    typeof parsed.release === 'string' &&
    parsed.release.includes('draft')
  ) {
    addError(
      'APPROVED_DRAFT_RELEASE',
      '$.release',
      `Approved catalog must not carry draft release tag: ${parsed.release}`,
    )
  }

  // 2. Sources & approved URL allowlist (ADR-001, SPEC §3 & Appendix A)
  const sourcesObj =
    parsed.sources && typeof parsed.sources === 'object' && !Array.isArray(parsed.sources)
      ? parsed.sources
      : {}
  const approvedSourceIds = Object.keys(APPROVED_SOURCE_URLS)

  for (const [sid, entry] of Object.entries(sourcesObj)) {
    if (!Object.prototype.hasOwnProperty.call(APPROVED_SOURCE_URLS, sid)) {
      addError('UNAPPROVED_SOURCE', `$.sources.${sid}`, `Source '${sid}' is not in the 15 approved ADR-001 sources`)
      continue
    }
    if (!entry || typeof entry !== 'object') continue
    if (entry.url !== APPROVED_SOURCE_URLS[sid]) {
      addError(
        'UNAPPROVED_URL',
        `$.sources.${sid}.url`,
        `URL for source '${sid}' does not match approved Appendix A URL`,
      )
    }
    if (typeof entry.effectiveDate === 'string' && !isValidCalendarDate(entry.effectiveDate)) {
      addError(
        'INVALID_DATE',
        `$.sources.${sid}.effectiveDate`,
        `Invalid effectiveDate for source '${sid}': ${entry.effectiveDate}`,
      )
    }
    if (Array.isArray(entry.supplementaryUrls)) {
      entry.supplementaryUrls.forEach((sup, idx) => {
        if (sup && typeof sup.url === 'string' && !APPROVED_SUPPLEMENTARY_URLS.has(sup.url)) {
          addError(
            'UNAPPROVED_URL',
            `$.sources.${sid}.supplementaryUrls[${idx}].url`,
            `Supplementary URL is outside approved Appendix A list: ${sup.url}`,
          )
        }
      })
    }
  }
  for (const sid of approvedSourceIds) {
    if (!Object.prototype.hasOwnProperty.call(sourcesObj, sid)) {
      addError('MISSING_SOURCE', `$.sources.${sid}`, `Missing required source '${sid}'`)
    }
  }

  // 3. Questions map, unique IDs, unique option codes, mandatory 'U' option, S01 first
  const questions = Array.isArray(parsed.questions) ? parsed.questions : []
  const questionIndex = new Map()
  const questionOptions = new Map()

  questions.forEach((q, idx) => {
    if (!q || typeof q !== 'object') return
    const qPath = `$.questions[${idx}]`
    if (typeof q.id !== 'string') return
    if (questionIndex.has(q.id)) {
      addError('DUPLICATE_ID', `${qPath}.id`, `Duplicate question ID '${q.id}'`)
    } else {
      questionIndex.set(q.id, idx)
    }
    const opts = new Set()
    if (Array.isArray(q.options)) {
      q.options.forEach((opt, optIdx) => {
        if (!opt || typeof opt !== 'object' || typeof opt.code !== 'string') return
        if (opts.has(opt.code)) {
          addError(
            'DUPLICATE_OPTION_CODE',
            `${qPath}.options[${optIdx}].code`,
            `Duplicate option code '${opt.code}' in question '${q.id}'`,
          )
        } else {
          opts.add(opt.code)
        }
      })
      if (!opts.has('U')) {
        addError('MISSING_UNKNOWN_OPTION', `${qPath}.options`, `Question '${q.id}' must include option 'U'`)
      }
    }
    questionOptions.set(q.id, opts)
  })

  if (questions.length > 0 && questions[0]) {
    if (questions[0].id !== 'S01') {
      addError('FIRST_QUESTION_NOT_S01', '$.questions[0].id', `First question must be 'S01', got '${questions[0].id}'`)
    }
    if (questions[0].when !== true) {
      addError('S01_WHEN_NOT_TRUE', '$.questions[0].when', `Gate question 'S01' must have when === true`)
    }
  }

  // 4. Predicates & closed 6-form expression validation
  const predicatesObj =
    parsed.predicates && typeof parsed.predicates === 'object' && !Array.isArray(parsed.predicates)
      ? parsed.predicates
      : {}
  const predicateNames = new Set(Object.keys(predicatesObj))

  let exprSyntaxValid = true
  function validateExpr(expr, exprPath, directPredRefs, directQRefs) {
    if (typeof expr === 'boolean') return
    if (!Array.isArray(expr) || expr.length === 0 || typeof expr[0] !== 'string') {
      exprSyntaxValid = false
      addError('INVALID_EXPR', exprPath, 'Expression must be boolean or one of [in, ref, not, all, any]')
      return
    }
    const op = expr[0]
    if (op === 'in') {
      if (expr.length < 3 || typeof expr[1] !== 'string') {
        exprSyntaxValid = false
        addError('INVALID_EXPR', exprPath, `'in' requires [in, questionId, code1, ...]`)
        return
      }
      const qId = expr[1]
      if (!questionIndex.has(qId)) {
        addError('UNKNOWN_QUESTION_REF', exprPath, `Expression references nonexistent question '${qId}'`)
      } else {
        directQRefs.add(qId)
        const allowed = questionOptions.get(qId)
        const seenCodes = new Set()
        for (let i = 2; i < expr.length; i++) {
          const code = expr[i]
          if (typeof code !== 'string') {
            exprSyntaxValid = false
            addError('INVALID_EXPR', `${exprPath}[${i}]`, `Option code must be string`)
            continue
          }
          if (code === 'U') {
            addError('DIRECT_U_COMPARISON', `${exprPath}[${i}]`, `Direct comparison with 'U' is forbidden (question '${qId}')`)
          } else if (!allowed.has(code)) {
            addError(
              'INVALID_OPTION_CODE',
              `${exprPath}[${i}]`,
              `Code '${code}' is outside option domain of question '${qId}'`,
            )
          }
          if (seenCodes.has(code)) {
            addError('DUPLICATE_IN_CODE', `${exprPath}[${i}]`, `Duplicate code '${code}' in 'in' expression for '${qId}'`)
          }
          seenCodes.add(code)
        }
      }
      return
    }
    if (op === 'ref') {
      if (expr.length !== 2 || typeof expr[1] !== 'string') {
        exprSyntaxValid = false
        addError('INVALID_EXPR', exprPath, `'ref' requires [ref, predicateName]`)
        return
      }
      const name = expr[1]
      if (!predicateNames.has(name)) {
        addError('UNKNOWN_PREDICATE_REF', exprPath, `Expression references nonexistent predicate '${name}'`)
      } else {
        directPredRefs.add(name)
      }
      return
    }
    if (op === 'not') {
      if (expr.length !== 2) {
        exprSyntaxValid = false
        addError('INVALID_EXPR', exprPath, `'not' requires exactly 1 operand`)
        return
      }
      validateExpr(expr[1], `${exprPath}[1]`, directPredRefs, directQRefs)
      return
    }
    if (op === 'all' || op === 'any') {
      if (expr.length < 3) {
        exprSyntaxValid = false
        addError('INVALID_EXPR', exprPath, `'${op}' requires at least 2 operands`)
        return
      }
      for (let i = 1; i < expr.length; i++) {
        validateExpr(expr[i], `${exprPath}[${i}]`, directPredRefs, directQRefs)
      }
      return
    }
    exprSyntaxValid = false
    addError('INVALID_EXPR', exprPath, `Unsupported operator '${op}'; only boolean/in/ref/not/all/any allowed`)
  }

  const predDirectPredRefs = new Map()
  const predDirectQRefs = new Map()
  for (const [name, expr] of Object.entries(predicatesObj)) {
    const pRefs = new Set()
    const qRefs = new Set()
    validateExpr(expr, `$.predicates.${name}`, pRefs, qRefs)
    predDirectPredRefs.set(name, pRefs)
    predDirectQRefs.set(name, qRefs)
  }

  // 5. Cycle detection in predicate `ref` graph (3-color DFS)
  const color = new Map() // 0/undefined=unvisited, 1=visiting, 2=visited
  const stack = []
  const reportedCycles = new Set()
  let hasRefCycle = false

  function dfsPred(name) {
    color.set(name, 1)
    stack.push(name)
    for (const next of predDirectPredRefs.get(name) ?? []) {
      const state = color.get(next) ?? 0
      if (state === 1) {
        hasRefCycle = true
        const startIdx = stack.indexOf(next)
        const cycle = [...stack.slice(startIdx), next].join(' -> ')
        if (!reportedCycles.has(cycle)) {
          reportedCycles.add(cycle)
          addError('REF_CYCLE', `$.predicates.${name}`, `Cycle detected in predicate ref graph: ${cycle}`)
        }
      } else if (state === 0) {
        dfsPred(next)
      }
    }
    stack.pop()
    color.set(name, 2)
  }
  for (const name of predicateNames) {
    if ((color.get(name) ?? 0) === 0) dfsPred(name)
  }

  // Expand transitive question dependencies for every predicate (when acyclic)
  const predExpandedQRefs = new Map()
  function getPredExpandedQRefs(name) {
    if (predExpandedQRefs.has(name)) return predExpandedQRefs.get(name)
    const result = new Set(predDirectQRefs.get(name) ?? [])
    if (!hasRefCycle) {
      for (const dep of predDirectPredRefs.get(name) ?? []) {
        for (const qId of getPredExpandedQRefs(dep)) result.add(qId)
      }
    }
    predExpandedQRefs.set(name, result)
    return result
  }

  function expandDeps(pRefs, qRefs) {
    const out = new Set(qRefs)
    for (const pName of pRefs) {
      for (const qId of getPredExpandedQRefs(pName)) out.add(qId)
    }
    return out
  }

  // 6. Validate question `when` expressions & enforce strict forward-DAG order
  const questionWhenDeps = new Map()
  questions.forEach((q, idx) => {
    if (!q || typeof q !== 'object') return
    const qPath = `$.questions[${idx}]`
    const pRefs = new Set()
    const qRefs = new Set()
    validateExpr(q.when, `${qPath}.when`, pRefs, qRefs)
    const allDeps = expandDeps(pRefs, qRefs)
    questionWhenDeps.set(q.id, allDeps)
    for (const depQ of allDeps) {
      const depIdx = questionIndex.get(depQ)
      if (depIdx === undefined) continue
      if (depIdx === idx) {
        addError(
          'WHEN_SELF_DEP',
          `${qPath}.when`,
          `Question '${q.id}' (index ${idx}) cannot depend on itself in 'when'`,
        )
      } else if (depIdx > idx) {
        addError(
          'WHEN_FORWARD_DEP',
          `${qPath}.when`,
          `Question '${q.id}' (index ${idx}) depends on later question '${depQ}' (index ${depIdx})`,
        )
      }
    }
  })

  // 7. Validate conflicts V1–V4 & collect referenced questions
  const conflicts = Array.isArray(parsed.conflicts) ? parsed.conflicts : []
  const seenConflictIds = new Set()
  const influencedQuestions = new Set()

  conflicts.forEach((c, idx) => {
    if (!c || typeof c !== 'object') return
    const cPath = `$.conflicts[${idx}]`
    if (typeof c.id === 'string') {
      if (seenConflictIds.has(c.id)) {
        addError('DUPLICATE_ID', `${cPath}.id`, `Duplicate conflict ID '${c.id}'`)
      } else {
        seenConflictIds.add(c.id)
      }
      if (idx < EXPECTED_CONFLICT_ORDER.length && c.id !== EXPECTED_CONFLICT_ORDER[idx]) {
        addError(
          'CONFLICT_ORDER',
          `${cPath}.id`,
          `Conflict at index ${idx} must be '${EXPECTED_CONFLICT_ORDER[idx]}', got '${c.id}'`,
        )
      }
    }
    const pRefs = new Set()
    const qRefs = new Set()
    validateExpr(c.when, `${cPath}.when`, pRefs, qRefs)
    for (const qId of expandDeps(pRefs, qRefs)) influencedQuestions.add(qId)
    if (Array.isArray(c.questions)) {
      c.questions.forEach((qId, qIdx) => {
        if (!questionIndex.has(qId)) {
          addError('UNKNOWN_QUESTION_REF', `${cPath}.questions[${qIdx}]`, `Conflict '${c.id}' lists nonexistent question '${qId}'`)
        }
      })
    }
  })

  // 8. Validate rules, unique IDs, cites, expressions, and collect referenced questions
  const rules = Array.isArray(parsed.rules) ? parsed.rules : []
  const seenRuleIds = new Set()
  const ruleScopeDeps = new Map()

  rules.forEach((r, idx) => {
    if (!r || typeof r !== 'object') return
    const rPath = `$.rules[${idx}]`
    if (typeof r.id === 'string') {
      if (seenRuleIds.has(r.id)) {
        addError('DUPLICATE_ID', `${rPath}.id`, `Duplicate rule ID '${r.id}'`)
      } else {
        seenRuleIds.add(r.id)
      }
    }

    for (const col of ['scope', 'exempt', 'review', 'check']) {
      const pRefs = new Set()
      const qRefs = new Set()
      validateExpr(r[col], `${rPath}.${col}`, pRefs, qRefs)
      const expanded = expandDeps(pRefs, qRefs)
      if (col === 'scope') ruleScopeDeps.set(r.id, expanded)
      for (const qId of expanded) influencedQuestions.add(qId)
    }

    if (Array.isArray(r.cites)) {
      r.cites.forEach((cite, citeIdx) => {
        if (!cite || typeof cite !== 'object') return
        const citePath = `${rPath}.cites[${citeIdx}]`
        if (!Object.prototype.hasOwnProperty.call(sourcesObj, cite.source)) {
          addError('UNKNOWN_SOURCE_CITE', `${citePath}.source`, `Rule '${r.id}' cites nonexistent source '${cite.source}'`)
        } else if (CRITERIA_ONLY_DISALLOWED_SOURCES.has(cite.source)) {
          addError(
            'DISALLOWED_RULE_SOURCE',
            `${citePath}.source`,
            `Rule '${r.id}' must not cite sanction/pending source '${cite.source}'`,
          )
        }
      })
    }
  })

  // 9. Every question outside S01 must affect at least one rule or conflict (SPEC §3)
  for (const q of questions) {
    if (!q || typeof q !== 'object' || typeof q.id !== 'string' || q.id === 'S01') continue
    if (!influencedQuestions.has(q.id)) {
      addError(
        'UNUSED_QUESTION',
        `$.questions[${questionIndex.get(q.id)}].id`,
        `Question '${q.id}' does not affect any rule or conflict`,
      )
    }
  }

  // 10. Every rule must be triggerable by at least one valid, visible, conflict-free assignment (SPEC §3)
  const canCheckTriggerable =
    exprSyntaxValid &&
    !hasRefCycle &&
    errors.every(
      (e) =>
        e.code !== 'UNKNOWN_QUESTION_REF' &&
        e.code !== 'UNKNOWN_PREDICATE_REF' &&
        e.code !== 'WHEN_SELF_DEP' &&
        e.code !== 'WHEN_FORWARD_DEP' &&
        e.code !== 'FIRST_QUESTION_NOT_S01',
    )

  if (canCheckTriggerable && questions.length > 0 && rules.length > 0) {
    const questionById = new Map(questions.map((q) => [q.id, q]))
    const conflictExprs = conflicts.map((c) => c.when)

    function closureInOrder(initialQIds) {
      const visited = new Set()
      const queue = [...initialQIds]
      while (queue.length > 0) {
        const qId = queue.pop()
        if (visited.has(qId) || qId === 'S01') continue
        visited.add(qId)
        for (const dep of questionWhenDeps.get(qId) ?? []) {
          if (!visited.has(dep)) queue.push(dep)
        }
      }
      return [...visited].sort((a, b) => questionIndex.get(a) - questionIndex.get(b))
    }

    function isRuleTriggerable(rule) {
      if (rule.scope === false) return false
      const vars = closureInOrder(ruleScopeDeps.get(rule.id) ?? [])
      const env = { S01: 'Y' }
      let steps = 0
      const MAX_STEPS = 50000

      function conflictTriggered() {
        for (const cExpr of conflictExprs) {
          if (evalExpr(cExpr, env, predicatesObj) === 'T') return true
        }
        return false
      }

      function search(k) {
        if (++steps > MAX_STEPS) return false // unproven: fail closed so a rule that never reaches scope T cannot ship
        if (conflictTriggered()) return false
        const scopeVal = evalExpr(rule.scope, env, predicatesObj)
        if (scopeVal === 'F') return false
        if (scopeVal === 'T') return true
        if (k >= vars.length) return false

        const q = questionById.get(vars[k])
        const w = evalExpr(q.when, env, predicatesObj)
        if (w !== 'T') {
          return search(k + 1)
        }

        // Try concrete options first, then 'U'
        const codes = q.options.map((o) => o.code).filter((c) => c !== 'U')
        codes.push('U')
        for (const code of codes) {
          env[q.id] = code
          if (search(k + 1)) return true
        }
        delete env[q.id]
        return false
      }

      return search(0)
    }

    rules.forEach((r, idx) => {
      if (!isRuleTriggerable(r)) {
        addError(
          'UNTRIGGERABLE_RULE',
          `$.rules[${idx}].scope`,
          `Rule '${r.id}' cannot be activated (scope=T) by any valid conflict-free assignment`,
        )
      }
    })
  }

  return { ok: errors.length === 0, errors }
}

/**
 * Build a minimal but schema-complete v3 synthetic catalog (15 sources, 45 predicates,
 * 74 questions, 4 conflicts, 49 rules) for automated self-testing of QA06 error classes.
 */
function buildSyntheticValidCatalog() {
  const sources = {}
  const milestones = {
    D: 'P0', H: 'P0', Q: 'P0', P: 'P0', G: 'P0', M: 'P0', N: 'P0', K: 'P0', R: 'P0',
    V: 'P0', W: 'P0', A: 'P1', I: 'P1', J: 'P1', Z: 'PENDING',
  }
  const kinds = {
    D: 'criteria', H: 'criteria', Q: 'criteria', P: 'criteria', G: 'criteria', M: 'criteria',
    N: 'criteria', K: 'criteria', R: 'criteria', A: 'criteria', I: 'criteria', J: 'criteria',
    V: 'sanction', W: 'sanction', Z: 'pending',
  }
  for (const [id, url] of Object.entries(APPROVED_SOURCE_URLS)) {
    sources[id] = {
      title: `Văn bản nguồn ${id}`,
      url,
      effectiveDate: id === 'Z' ? '2027-07-01' : '2026-01-01',
      milestone: milestones[id],
      kind: kinds[id],
      note: `Ghi chú kiểm thử cho nguồn ${id}`,
    }
  }

  const questionIds = [
    'S01', 'S02', 'S03', 'S04',
    'D01', 'D02', 'D03', 'D04', 'D05', 'D06',
    'P01', 'P02', 'P03', 'P04', 'P05', 'P06', 'P07', 'P08', 'P09', 'P10', 'P11', 'P12', 'P13', 'P14',
    'E01', 'E02', 'E03', 'E04', 'E05', 'E06', 'E07',
    'C01', 'C02', 'C03', 'C04', 'C05', 'C06', 'C07', 'C08', 'C09',
    'A01', 'A02', 'A03', 'A04', 'A13', 'A14', 'A05', 'A06', 'A07', 'A08', 'A09', 'A10', 'A11', 'A12',
    'X01', 'X02', 'X03', 'X04', 'X05', 'X06', 'X07',
    'N01', 'N02', 'N03', 'N04', 'N05', 'N06', 'N07', 'N08',
    'H01', 'H02', 'H03', 'H04', 'H05',
  ]
  const questions = questionIds.map((id, idx) => ({
    id,
    title: `Câu hỏi ${id}`,
    when: idx === 0 ? true : idx === 1 ? true : ['ref', 'p01'],
    options: [
      { code: 'Y', label: 'Có' },
      { code: 'N', label: 'Không' },
      { code: 'U', label: 'Chưa rõ' },
    ],
    help: `Gợi ý cho ${id}`,
  }))

  const predicates = { p01: ['in', 'S02', 'Y'] }
  for (let i = 2; i <= 45; i++) {
    const pad = String(i).padStart(2, '0')
    predicates[`p${pad}`] = ['in', questionIds[i], 'Y']
  }

  const conflicts = EXPECTED_CONFLICT_ORDER.map((id, idx) => ({
    id,
    when: ['all', ['in', questionIds[idx + 2], 'Y'], ['in', questionIds[idx + 2], 'N']],
    message: `Mâu thuẫn ${id}`,
    questions: [questionIds[idx + 2]],
  }))

  const ruleIds = [
    'SC01',
    'DL01', 'DL02', 'DL03', 'DL04', 'DL05', 'DL06', 'DL07',
    'CN01', 'CN02', 'CN03', 'CN04', 'CN05', 'CN06', 'CN07', 'CN08', 'CN09', 'CN10',
    'HS01', 'HS02', 'HS03', 'HS04', 'HS05',
    'CL01', 'CL02', 'CL03', 'CL04', 'CL05', 'CL06', 'CL07',
    'AI01', 'AI02', 'AI08', 'AI03', 'AI04', 'AI05', 'AI06', 'AI07',
    'XB01',
    'AN01', 'AN02', 'AN03', 'AN04', 'AN05', 'AN06', 'AN07',
    'HT01', 'HT02', 'HT03',
  ]
  // Ensure every question outside S01 is referenced by at least one rule
  const rules = ruleIds.map((id, idx) => {
    const scope = idx === 0 ? ['in', 'S02', 'Y'] : ['in', questionIds[idx + 1], 'Y']
    const checkQ = questionIds[Math.min(idx + 25, questionIds.length - 1)]
    return {
      id,
      title: `Tiêu chí ${id}`,
      scope,
      exempt: false,
      review: false,
      check: ['in', checkQ, 'Y'],
      cites: [{ source: 'P', pin: 'Điều 1' }],
      owner: 'Phụ trách tuân thủ',
      action: 'Thực hiện kiểm tra',
      evidence: 'Biên bản rà soát',
      completion: 'Đã xác nhận hoàn tất',
      priority: idx === 0 ? 0 : 1,
      note: '',
    }
  })

  return {
    schemaVersion: 3,
    release: 'vn-2026.12.14-draft.4',
    asOf: '2026-12-14',
    validFrom: '2026-12-14',
    validUntilExclusive: '2027-01-14',
    state: 'draft',
    timezone: 'Asia/Ho_Chi_Minh',
    statusLabels: {
      GAP: 'Cần thực hiện',
      UNKNOWN: 'Chưa đủ thông tin',
      REVIEW: 'Cần rà soát riêng',
      OK: 'Đã thực hiện theo tự khai',
      EXEMPT: 'Có ngoại lệ theo tự khai',
      NA: 'Không kích hoạt tiêu chí',
    },
    sources,
    predicates,
    questions,
    conflicts,
    rules,
  }
}

function runSelfTest() {
  // 1. Verify data/decision-81.json
  const decisionPath = path.join(REPO_ROOT, 'data', 'decision-81.json')
  const d81 = JSON.parse(fs.readFileSync(decisionPath, 'utf8'))
  assert.equal(d81.rows.length, 81, 'decision-81 must have 81 rows')
  assert.equal(d81.table.length, 81, 'decision-81 must have 81 table entries')
  assert.equal(d81.table[27], 'GAP', 'index 27 must be GAP')
  assert.equal(d81.table[28], 'OK', 'index 28 must be OK')
  assert.equal(d81.table[29], 'UNKNOWN', 'index 29 must be UNKNOWN')
  for (let i = 0; i < 81; i++) {
    const row = d81.rows[i]
    assert.equal(row.index, i)
    assert.equal(row.status, d81.table[i])
  }

  // 2. Verify data/abc-34.json matches data/abc-34.csv and is marked internal-only
  const abcPath = path.join(REPO_ROOT, 'data', 'abc-34.json')
  const abc = JSON.parse(fs.readFileSync(abcPath, 'utf8'))
  assert.equal(abc.internalOnly, true)
  assert.equal(abc.publishToDist, false)
  assert.equal(abc.isLegalSource, false)
  assert.equal(abc.items.length, 34)

  // 3. Verify valid synthetic catalog passes 100%
  const base = buildSyntheticValidCatalog()
  const okRes = validateCatalogText(JSON.stringify(base))
  assert.equal(okRes.ok, true, `Valid synthetic catalog failed: ${JSON.stringify(okRes.errors)}`)

  const clone = () => structuredClone(base)
  const expectFailCode = (label, rawText, expectedCode) => {
    const res = validateCatalogText(rawText)
    assert.equal(res.ok, false, `${label}: expected failure`)
    assert.ok(
      res.errors.some((e) => e.code === expectedCode),
      `${label}: expected code ${expectedCode}, got ${JSON.stringify(res.errors)}`,
    )
  }

  // 4. QA06 negative cases
  // Duplicate JSON key
  const dupText = JSON.stringify(base).replace('"schemaVersion":3', '"schemaVersion":3,"schemaVersion":3')
  expectFailCode('duplicate JSON key', dupText, 'DUPLICATE_JSON_KEY')

  // Duplicate question ID
  const dupId = clone()
  dupId.questions[3].id = 'S03'
  expectFailCode('duplicate question ID', JSON.stringify(dupId), 'DUPLICATE_ID')

  // Out-of-domain option code
  const badOpt = clone()
  badOpt.predicates.p01 = ['in', 'S02', 'INVALID_CODE']
  expectFailCode('out-of-domain option code', JSON.stringify(badOpt), 'INVALID_OPTION_CODE')

  // Direct comparison with U
  const cmpU = clone()
  cmpU.predicates.p01 = ['in', 'S02', 'U']
  expectFailCode('direct U comparison', JSON.stringify(cmpU), 'DIRECT_U_COMPARISON')

  // Nonexistent source in rule cites
  const badSrc = clone()
  badSrc.rules[0].cites = [{ source: 'B', pin: 'Điều 1' }]
  expectFailCode('nonexistent source', JSON.stringify(badSrc), 'UNKNOWN_SOURCE_CITE')

  // Disallowed sanction/pending source in rule cites
  const pendingSrc = clone()
  pendingSrc.rules[0].cites = [{ source: 'Z', pin: 'Điều 26' }]
  expectFailCode('disallowed Z source on rule', JSON.stringify(pendingSrc), 'DISALLOWED_RULE_SOURCE')

  // Unapproved URL outside 15 approved sources
  const badUrl = clone()
  badUrl.sources.P.url = 'https://example.com/unapproved.pdf'
  expectFailCode('unapproved URL', JSON.stringify(badUrl), 'UNAPPROVED_URL')

  // Direct ref cycle (p02 -> p03 -> p02)
  const refCycle = clone()
  refCycle.predicates.p02 = ['ref', 'p03']
  refCycle.predicates.p03 = ['ref', 'p02']
  expectFailCode('predicate ref cycle', JSON.stringify(refCycle), 'REF_CYCLE')

  // Self dependency in question.when
  const selfWhen = clone()
  selfWhen.questions[5].when = ['in', selfWhen.questions[5].id, 'Y']
  expectFailCode('when self dependency', JSON.stringify(selfWhen), 'WHEN_SELF_DEP')

  // Direct forward dependency in question.when
  const fwdWhen = clone()
  fwdWhen.questions[2].when = ['in', fwdWhen.questions[10].id, 'Y']
  expectFailCode('when direct forward dependency', JSON.stringify(fwdWhen), 'WHEN_FORWARD_DEP')

  // Indirect forward dependency via ref
  const indirectFwd = clone()
  indirectFwd.questions[2].when = ['ref', 'p20']
  expectFailCode('when indirect forward dependency via ref', JSON.stringify(indirectFwd), 'WHEN_FORWARD_DEP')

  // Unused question outside S01
  const unusedQ = clone()
  unusedQ.rules[48].check = ['in', 'S02', 'Y'] // H05 (index 73) no longer referenced anywhere
  expectFailCode('unused question outside S01', JSON.stringify(unusedQ), 'UNUSED_QUESTION')

  // Untriggerable rule (scope statically false or contradictory)
  const deadRule = clone()
  deadRule.rules[1].scope = ['all', ['in', 'S03', 'Y'], ['not', ['in', 'S03', 'Y']]]
  expectFailCode('untriggerable rule', JSON.stringify(deadRule), 'UNTRIGGERABLE_RULE')

  // Step budget must fail closed. Twelve always-visible questions, each with
  // Y/N/U, exceed 50000 steps before a contradictory scope can be proven T.
  const fanout = clone()
  const fanQuestions = fanout.questions.slice(2, 14)
  for (const q of fanQuestions) q.when = true
  const fanIds = fanQuestions.map((q) => q.id)
  const lastId = fanIds[fanIds.length - 1]
  fanout.rules[1].scope = [
    'all',
    ['in', lastId, 'Y'],
    ['not', ['in', lastId, 'Y']],
    ...fanIds.map((id) => ['in', id, 'Y']),
  ]
  expectFailCode('untriggerable rule past step budget', JSON.stringify(fanout), 'UNTRIGGERABLE_RULE')

  // Relief window past 2030-12-31
  const badWindow = clone()
  badWindow.validUntilExclusive = '2031-01-01'
  expectFailCode('validUntilExclusive > 2030-12-31', JSON.stringify(badWindow), 'RELIEF_WINDOW_EXCEEDED')

  console.log('validate-catalog self-test passed (decision-81, abc-34, schema v3, and QA06 checks).')
}

function main() {
  const args = process.argv.slice(2)
  if (args.includes('--self-test')) {
    runSelfTest()
    return
  }

  const targetPath = args[0] ? path.resolve(process.cwd(), args[0]) : DEFAULT_CATALOG_PATH
  if (!fs.existsSync(targetPath)) {
    console.error(`ERROR: Catalog file not found: ${targetPath}`)
    process.exit(1)
  }

  const rawText = fs.readFileSync(targetPath, 'utf8')
  const res = validateCatalogText(rawText)
  if (!res.ok) {
    console.error(`Catalog validation failed (${res.errors.length} error(s)) for ${targetPath}:`)
    for (const err of res.errors) {
      console.error(`  [${err.code}] ${err.path}: ${err.message}`)
    }
    process.exit(1)
  }

  console.log(`OK: Catalog validated cleanly against schema v3 and all SPEC §3 semantic rules (${targetPath}).`)
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main()
}
