import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { beforeAll, describe, expect, test, vi } from 'vitest'
import catalogJson from '../data/catalog.json'
import coreCases from '../data/core-cases.json'
import decision81 from '../data/decision-81.json'
import type { Policy } from '../web/src/lookup'
import type { Answers, Edition, FlowKind, Outcome, Report, Status, Tri } from '../web/src/types'

const REPO_ROOT = path.resolve(import.meta.dirname, '..')
const BUILD_CORE_DIR = path.join(REPO_ROOT, 'build', 'core')
const NOW = new Date('2026-12-14T10:00:00+07:00')
const SEED = 14122026
const RANDOM_RUNS = 10_000

interface LeanCaseOutput {
  id: string
  mode: 'REPORT' | 'CONFLICT' | 'INCOMPLETE' | 'OUT' | 'UNSURE'
  entityKind?: string
  stage?: string
  byRule?: Record<string, Status>
  counts?: Record<Status, number>
  firstThree?: string[]
  sanctionRefs?: string[]
  errors?: string[]
}

interface CoreManifest {
  manifestVersion: number
  schemaVersion: number
  guidanceVersion: number
  release: string
  edition: Edition
  asOf: string
  validFrom: string
  validUntilExclusive: string
  state: string
  reviewed: boolean
  enableZ: boolean
  reconciledZ: boolean
  sources: string[]
  ruleIds: string[]
  questionIds: string[]
  sanctions: Array<{
    rule: string
    source: string
    pin: string
    guide: string
    requireStatus: string
    requireStage: string
  }>
  policySha256: string
  guidanceSha256: string
}

type GateModule = typeof import('../web/src/gate')
type SessionModule = typeof import('../web/src/session')
type LookupModule = typeof import('../web/src/lookup')
type ReportModule = typeof import('../web/src/report')

let corePolicy: Policy
let corePolicyRaw: string
let coreGuidanceRaw: string
let coreManifest: CoreManifest
let gateMod: GateModule
let sessionMod: SessionModule
let lookupMod: LookupModule
let reportMod: ReportModule

function ensureCoreBundle(): void {
  const required = ['policy.json', 'guidance.json', 'manifest.json'].map((f) =>
    path.join(BUILD_CORE_DIR, f),
  )
  if (required.every((p) => fs.existsSync(p))) return
  execFileSync(
    'lake',
    ['exe', 'exportPolicy', '--profile', 'core', '--out', 'build/core'],
    { cwd: REPO_ROOT, encoding: 'utf8', stdio: 'pipe' },
  )
}

function makeRng(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function outcomeToComparable(id: string, outcome: Outcome): LeanCaseOutput {
  if (outcome.mode === 'REPORT') {
    const r: Report = outcome.report
    const byRule = Object.fromEntries(r.findings.map((f) => [f.id, f.status]))
    return {
      id,
      mode: 'REPORT',
      entityKind: r.entityKind,
      stage: r.stage,
      byRule,
      counts: { ...r.counts },
      firstThree: [...r.firstThree],
      sanctionRefs: [...r.sanctionRefs],
    }
  }
  if (outcome.mode === 'CONFLICT' || outcome.mode === 'INCOMPLETE') {
    return { id, mode: outcome.mode, errors: [...outcome.errors] }
  }
  if (outcome.mode === 'OUT' || outcome.mode === 'UNSURE') {
    return { id, mode: outcome.mode }
  }
  throw new Error(`Unexpected BLOCKED outcome for ${id}`)
}

function runLeanEvalCases(
  inputPath: string,
  outputPath: string,
  extraArgs: string[] = [],
): LeanCaseOutput[] {
  const args = ['exe', 'evalCases', '--profile', 'core', ...extraArgs, inputPath, outputPath]
  execFileSync('lake', args, {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  })
  return JSON.parse(fs.readFileSync(outputPath, 'utf8')) as LeanCaseOutput[]
}

beforeAll(async () => {
  ensureCoreBundle()
  corePolicyRaw = fs.readFileSync(path.join(BUILD_CORE_DIR, 'policy.json'), 'utf8')
  coreGuidanceRaw = fs.readFileSync(path.join(BUILD_CORE_DIR, 'guidance.json'), 'utf8')
  const coreManifestRaw = fs.readFileSync(path.join(BUILD_CORE_DIR, 'manifest.json'), 'utf8')
  corePolicy = JSON.parse(corePolicyRaw) as Policy
  coreManifest = JSON.parse(coreManifestRaw) as CoreManifest

  vi.resetModules()
  vi.doMock('../fixtures/policy.preview.json?raw', () => ({ default: corePolicyRaw }))
  vi.doMock('../data/guidance.json?raw', () => ({ default: coreGuidanceRaw }))
  vi.doMock('../fixtures/manifest.preview.json', () => ({ default: coreManifest }))
  vi.doMock('../web/src/gate', async (importOriginal) => {
    const actual = await importOriginal<GateModule>()
    await actual.ready
    return {
      ...actual,
      allowed: (now: Date, sessionAgeMinutes = 0): boolean => {
        const g = {
          ...coreManifest,
          state: 'approved',
          release: 'vn-2026.12.14',
          reviewed: true,
          integrity: !!actual.policy,
          from: coreManifest.validFrom,
          until: coreManifest.validUntilExclusive,
          today: actual.localTime(now).slice(0, 10),
          sessionAgeMinutes,
        }
        return (
          coreManifest.state === 'draft' &&
          /draft/.test(coreManifest.release) &&
          coreManifest.reviewed === false &&
          actual.gate(g).mode === 'BASE'
        )
      },
    }
  })

  gateMod = await import('../web/src/gate')
  expect(await gateMod.ready).toBe(true)
  expect(gateMod.edition).toBe('core')
  expect(gateMod.policy.rules).toHaveLength(44)
  expect(gateMod.policy.questions).toHaveLength(66)

  sessionMod = await import('../web/src/session')
  lookupMod = await import('../web/src/lookup')
  reportMod = await import('../web/src/report')
}, 120_000)

describe('QA01a core parity & negative gates', () => {
  test('81-row decision table parity across policy.json, decision-81.json, and TS lookup', () => {
    const tris: Tri[] = ['F', 'T', 'U']
    const expectedNot: Tri[] = ['T', 'F', 'U']
    const expectedAnd: Tri[] = ['F', 'F', 'F', 'F', 'T', 'U', 'F', 'U', 'U']
    const expectedOr: Tri[] = ['F', 'T', 'U', 'T', 'T', 'T', 'U', 'T', 'U']

    expect(corePolicy.tables.not).toEqual(expectedNot)
    expect(corePolicy.tables.and).toEqual(expectedAnd)
    expect(corePolicy.tables.or).toEqual(expectedOr)
    expect(corePolicy.tables.decide).toHaveLength(81)
    expect(decision81.table).toHaveLength(81)
    expect(corePolicy.tables.decide).toEqual(decision81.table)
    expect(corePolicy.tables.decide.slice(27, 30)).toEqual(['GAP', 'OK', 'UNKNOWN'])

    const cloned = structuredClone(corePolicy)
    const ids = ['S01', 'S02', 'S03', 'S04']
    const probeRule = { ...cloned.rules[0], scope: 0, exempt: 1, review: 2, check: 3 }
    const decisiveCountByStatus: Record<Status, number> = {
      NA: 1,
      EXEMPT: 2,
      REVIEW: 3,
      OK: 4,
      GAP: 4,
      UNKNOWN: 0,
    }
    const statusTotals: Record<Status, number> = {
      NA: 0,
      UNKNOWN: 0,
      EXEMPT: 0,
      REVIEW: 0,
      GAP: 0,
      OK: 0,
    }

    for (const row of decision81.rows) {
      const vals = [row.scope, row.exempt, row.review, row.check] as Tri[]
      const idx =
        27 * tris.indexOf(vals[0]) +
        9 * tris.indexOf(vals[1]) +
        3 * tris.indexOf(vals[2]) +
        tris.indexOf(vals[3])
      expect(idx).toBe(row.index)
      expect(corePolicy.tables.decide[idx]).toBe(row.status)

      cloned.nodes = ids.map((q, i) => ({
        op: 'read' as const,
        q,
        byCode: { Y: vals[i], U: 'U' as const },
      }))
      const answers: Answers = Object.fromEntries(
        ids.map((id, i) => [id, vals[i] === 'U' ? 'U' : 'Y']),
      )
      const res = lookupMod.lookup(cloned, answers)(probeRule)
      expect(res.status).toBe(row.status)
      expect(res.trace.values).toEqual(vals)
      const expectedDecisiveCount =
        res.status === 'UNKNOWN' ? vals.indexOf('U') + 1 : decisiveCountByStatus[res.status]
      expect(res.trace.decisive).toHaveLength(expectedDecisiveCount)
      statusTotals[res.status]++
    }

    expect(statusTotals).toEqual(decision81.counts)
  })

  test(
    '3-way parity on 120 core cases (T01-T100 QA30 compat + T101-T120) across Lean, build/core TS, and expected',
    () => {
      const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tuanthuso-core120-'))
      const leanOutPath = path.join(tmpDir, 'core-results.json')
      let leanResults: LeanCaseOutput[]
      try {
        leanResults = runLeanEvalCases('data/core-cases.json', leanOutPath)
      } finally {
        fs.rmSync(tmpDir, { recursive: true, force: true })
      }

      expect(leanResults).toHaveLength(120)
      expect(coreCases.cases).toHaveLength(120)

      for (let i = 0; i < coreCases.cases.length; i++) {
        const c = coreCases.cases[i]
        const lean = leanResults[i]
        expect(lean.id).toBe(c.id)

        const answers = c.answers as Answers
        const normalized = sessionMod.normalize(answers, 'core')
        expect(normalized.visible).toEqual(Object.keys(answers))
        expect(normalized.answers).toEqual(answers)

        const tsOutcome = reportMod.evaluate(answers, NOW, 'OTHER' satisfies FlowKind, 'core')
        const ts = outcomeToComparable(c.id, tsOutcome)
        const expectedWithId = { id: c.id, ...c.expected }

        // 3-way parity: Lean == expected, TS == expected, Lean == TS
        expect(lean, `Lean vs expected (${c.id})`).toEqual(expectedWithId)
        expect(ts, `TS vs expected (${c.id})`).toEqual(expectedWithId)
        expect(ts, `TS vs Lean (${c.id})`).toEqual(lean)

        // Direct lookup parity on build/core/policy.json
        if (tsOutcome.mode === 'REPORT') {
          const decide = lookupMod.lookup(corePolicy, normalized.answers)
          expect(tsOutcome.report.findings).toHaveLength(44)
          for (const rule of corePolicy.rules) {
            const direct = decide(rule)
            const f = tsOutcome.report.findings.find((item) => item.id === rule.id)
            expect(f?.status).toBe(direct.status)
            expect(f?.trace).toEqual(direct.trace)
            if (direct.status === 'UNKNOWN') {
              expect(direct.trace.missing.length).toBeGreaterThan(0)
              expect(direct.trace.missing.every((q) => normalized.answers[q] === 'U')).toBe(true)
            }
          }
          // QA30 backward compatibility on T01-T100
          if (i < 100) {
            expect(answers.S03).toBe('ORG')
            expect(answers.S04).toBe('LIVE')
            expect(ts.byRule?.AN07).toBe('NA')
          }
        }
      }

      // Spot-check key Wave 4 core cases
      expect(leanResults[100]).toMatchObject({
        id: 'T101',
        entityKind: 'INDIV',
        stage: 'PRE_BETA',
        sanctionRefs: [],
      })
      expect(leanResults[101]).toMatchObject({
        id: 'T102',
        stage: 'LIVE',
        sanctionRefs: ['CN05', 'CN06', 'XB01', 'DL01'],
      })
      expect(leanResults[107]).toEqual({ id: 'T108', mode: 'CONFLICT', errors: ['V1'] })
      expect(leanResults[115]).toMatchObject({
        id: 'T116',
        stage: 'UNKNOWN',
        sanctionRefs: [],
      })
    },
    120_000,
  )

  test(
    'QA13: 10,000+ turn random parity (seed 14122026) directly between Lean 4 and TypeScript',
    () => {
      const rng = makeRng(SEED)
      const generated: Array<{ id: string; answers: Record<string, string>; expectPruned: boolean }> = []

      for (let i = 0; i < RANDOM_RUNS; i++) {
        const raw: Record<string, string> = { S01: 'Y' }
        for (const q of corePolicy.questions) {
          if (q.id === 'S01') continue
          const val = lookupMod.reader(corePolicy, raw)(q.when)
          if (val === 'T') {
            const pick = q.options[Math.floor(rng() * q.options.length)]
            raw[q.id] = pick.code
          }
        }
        generated.push({ id: `R${String(i + 1).padStart(5, '0')}`, answers: raw, expectPruned: false })
      }

      // Add explicit branch-pruning and S01=N/U turns on top of the 10,000 random turns
      const baseT01: Record<string, string> = Object.fromEntries(
        Object.entries(coreCases.cases[0].answers).filter(
          (entry): entry is [string, string] => typeof entry[1] === 'string',
        ),
      )
      const pruningVariants: Array<Record<string, string>> = [
        { S01: 'N', S02: 'N', P01: 'Y', C01: 'Y', C02: 'Y' },
        { S01: 'U', S02: 'Y', D01: 'OWNER' },
        { ...baseT01, C01: 'N' }, // leaves C02..C09 & X04 stale in input -> must be pruned
        { ...baseT01, P01: 'N' }, // leaves P02..P14, E*, C*, X* stale
        { ...baseT01, S03: 'HOUSEHOLD' }, // leaves E01, E05, X04, N02..N08, H02..H05 stale
        { ...baseT01, S03: 'INDIV' }, // leaves E01, E03..E07, X04, N02..N08, H02..H05 stale
        { ...baseT01, S03: 'U' },
        { ...baseT01, S04: 'PRE_BETA', A13: 'DUE', A14: 'Y' }, // leaves A13, A14, N08 stale
        { ...baseT01, S04: 'U', A13: 'DUE', A14: 'Y' },
        { ...baseT01, X01: 'NO', X02: 'N', X03: 'N' }, // leaves X04..X06 stale
      ]
      pruningVariants.forEach((answers, idx) => {
        generated.push({
          id: `PRUNE${String(idx + 1).padStart(2, '0')}`,
          answers,
          expectPruned: true,
        })
      })

      const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tuanthuso-qa13-'))
      const inputPath = path.join(tmpDir, 'random-10k.json')
      const outputPath = path.join(tmpDir, 'random-10k-lean.json')
      let leanOutputs: LeanCaseOutput[]
      try {
        fs.writeFileSync(
          inputPath,
          JSON.stringify(generated.map(({ id, answers }) => ({ id, answers }))),
          'utf8',
        )
        leanOutputs = runLeanEvalCases(inputPath, outputPath, ['--eval-only'])
      } finally {
        fs.rmSync(tmpDir, { recursive: true, force: true })
      }

      expect(leanOutputs).toHaveLength(generated.length)

      const coveredRules = new Set<string>()
      const seenS03 = new Set<string>()
      const seenS04 = new Set<string>()
      let reportCount = 0
      let conflictCount = 0
      let prunedCount = 0

      for (let i = 0; i < generated.length; i++) {
        const { id, answers, expectPruned } = generated[i]
        const lean = leanOutputs[i]
        expect(lean.id).toBe(id)

        // 1. Double-normalization idempotence
        const norm1 = sessionMod.normalize(answers, 'core')
        const norm2 = sessionMod.normalize(norm1.answers, 'core')
        expect(norm2).toEqual(norm1)

        if (expectPruned) {
          expect(Object.keys(norm1.answers).length).toBeLessThan(Object.keys(answers).length)
          prunedCount++
        }

        // 2. Evaluate in TS and compare every single turn directly against Lean
        const tsOutcome = reportMod.evaluate(answers, NOW, 'CONTENT', 'core')
        const ts = outcomeToComparable(id, tsOutcome)
        expect(ts, `Turn ${id} TS vs Lean mismatch`).toEqual(lean)

        if (tsOutcome.mode === 'CONFLICT') {
          conflictCount++
          // Must never emit a report when V1-V4 conflicts fire
          expect('report' in tsOutcome).toBe(false)
          expect(tsOutcome.errors.length).toBeGreaterThan(0)
          expect(tsOutcome.errors.every((e) => ['V1', 'V2', 'V3', 'V4'].includes(e))).toBe(true)
          continue
        }

        if (tsOutcome.mode !== 'REPORT') continue
        reportCount++

        const report = tsOutcome.report
        seenS03.add(report.entityKind)
        seenS04.add(report.stage)

        // 3. No duplicate rule IDs in any report
        const findingIds = report.findings.map((f) => f.id)
        expect(new Set(findingIds).size).toBe(44)
        expect(findingIds).toHaveLength(44)

        // 4. Every UNKNOWN criterion points to >= 1 active question currently answered "U"
        const visibleSet = new Set(norm1.visible)
        for (const f of report.findings) {
          if (f.status === 'UNKNOWN') {
            expect(f.trace.missing.length).toBeGreaterThan(0)
            for (const qId of f.trace.missing) {
              expect(visibleSet.has(qId)).toBe(true)
              expect(norm1.answers[qId]).toBe('U')
            }
          } else if (f.status !== 'NA') {
            coveredRules.add(f.id)
          }
        }
      }

      expect(prunedCount).toBe(pruningVariants.length)
      expect(reportCount).toBeGreaterThan(9_000)
      expect(conflictCount).toBeGreaterThan(0)
      expect(coveredRules.size).toBe(44)
      expect(seenS03).toEqual(new Set(['ORG', 'HOUSEHOLD', 'INDIV', 'UNKNOWN']))
      expect(seenS04).toEqual(new Set(['LIVE', 'PRE_BETA', 'UNKNOWN']))
    },
    300_000,
  )

  test('QA20: negative gate rejects mutated conditions, missing citations, broken manifest SHA-256, and sorry/axiom', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tuanthuso-qa20-'))
    try {
      // 1. validate:catalog rejects mutated condition (direct 'U' comparison) and missing citation
      const badCondCatalog = structuredClone(catalogJson)
      badCondCatalog.rules[0].scope = ['in', 'P01', 'U'] as unknown as typeof badCondCatalog.rules[0]['scope']
      const badCondPath = path.join(tmpDir, 'bad-cond-catalog.json')
      fs.writeFileSync(badCondPath, JSON.stringify(badCondCatalog), 'utf8')
      expect(() =>
        execFileSync('node', ['qa/validate-catalog.mjs', badCondPath], {
          cwd: REPO_ROOT,
          stdio: 'pipe',
        }),
      ).toThrow()

      const missingCiteCatalog = structuredClone(catalogJson)
      missingCiteCatalog.rules[0].cites = []
      const missingCitePath = path.join(tmpDir, 'missing-cite-catalog.json')
      fs.writeFileSync(missingCitePath, JSON.stringify(missingCiteCatalog), 'utf8')
      expect(() =>
        execFileSync('node', ['qa/validate-catalog.mjs', missingCitePath], {
          cwd: REPO_ROOT,
          stdio: 'pipe',
        }),
      ).toThrow()

      // 2. Bundle / manifest hash check (`verifyAssets` + `gate`) rejects tampered bytes or draft state
      await expect(gateMod.verifyAssets(corePolicyRaw + ' ', coreGuidanceRaw)).rejects.toThrow()
      await expect(gateMod.verifyAssets(corePolicyRaw, coreGuidanceRaw + ' ')).rejects.toThrow()
      expect(
        gateMod.gate({
          ...coreManifest,
          integrity: true,
          from: coreManifest.validFrom,
          until: coreManifest.validUntilExclusive,
          today: '2026-12-14',
          sessionAgeMinutes: 0,
        }),
      ).toEqual({ mode: 'BLOCKED', reason: 'UNAPPROVED_STATE' })

      // 3. check-axioms.mjs rejects `sorry` and custom `axiom` in a temp policy copy
      const tmpPolicySorry = path.join(tmpDir, 'policy-sorry')
      fs.cpSync(path.join(REPO_ROOT, 'policy'), tmpPolicySorry, { recursive: true })
      fs.appendFileSync(
        path.join(tmpPolicySorry, 'Proofs.lean'),
        '\ntheorem QA20_sorry_probe : False := by sorry\n',
        'utf8',
      )
      expect(() =>
        execFileSync(
          'node',
          [
            'scripts/check-axioms.mjs',
            '--policy-dir',
            tmpPolicySorry,
            '--proofs',
            path.join(tmpPolicySorry, 'Proofs.lean'),
          ],
          { cwd: REPO_ROOT, stdio: 'pipe' },
        ),
      ).toThrow()

      const tmpPolicyAxiom = path.join(tmpDir, 'policy-axiom')
      fs.cpSync(path.join(REPO_ROOT, 'policy'), tmpPolicyAxiom, { recursive: true })
      fs.appendFileSync(
        path.join(tmpPolicyAxiom, 'Model.lean'),
        '\naxiom qa20CustomAxiom : False\n',
        'utf8',
      )
      expect(() =>
        execFileSync(
          'node',
          [
            'scripts/check-axioms.mjs',
            '--policy-dir',
            tmpPolicyAxiom,
            '--proofs',
            path.join(tmpPolicyAxiom, 'Proofs.lean'),
          ],
          { cwd: REPO_ROOT, stdio: 'pipe' },
        ),
      ).toThrow()
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true })
    }
  })
})
