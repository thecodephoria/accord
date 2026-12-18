// Run with: npx vitest run --root web src/ui/web01.test.ts
import { beforeAll, expect, test } from 'vitest'
import full from '../../../data/cases.json'
import core from '../../../data/core-cases.json'
import boundaries from '../../../data/boundaries.json'
import decisions from '../../../data/decision-81.json'
import sample from '../../../fixtures/report.T01.json'
import beta from '../../../fixtures/report.T101.json'
import rawPolicy from '../../../fixtures/policy.preview.json?raw'
import rawGuidance from '../../../data/guidance.json?raw'
import { allowed, gate, policy, ready, verifyAssets } from '../gate'
import { lookup, validateGraph } from '../lookup'
import { evaluate } from '../report'
import { change, changeMany, disallowedOptions, issues, normalize, question, randomize } from '../session'
import type { Answers, Tri } from '../types'

const now = new Date(sample.generatedAt)
const original: Answers = full.cases[0].answers
beforeAll(async () => { expect(await ready).toBe(true) })

for (const version of ['full', 'core'] as const) {
  const cases: { id: string, answers: Answers, expected: unknown }[] = version === 'full' ? full.cases : core.cases
  test.each(cases)(version + ' $id', ({ answers, expected }) => {
    const normalized = normalize(answers, version)
    expect(normalized).toEqual({ visible: Object.keys(answers), answers })
    const result = evaluate(answers, now, 'OTHER', version)
    if (result.mode !== 'REPORT') { expect(result).toEqual(expected); return }
    const { entityKind, stage, counts, firstThree, sanctionRefs, findings } = result.report
    const byRule = Object.fromEntries(findings.map(f => [f.id, f.status]))
    expect({ mode: result.mode, entityKind, stage, counts, firstThree, sanctionRefs, byRule }).toEqual(expected)
    for (const f of findings.filter(f => f.status === 'UNKNOWN')) {
      expect(f.trace.missing.length).toBeGreaterThan(0)
      expect(f.trace.missing.every(id => normalized.answers[id] === 'U')).toBe(true)
    }
  })
}
test.each(boundaries.cases)('$id', ({ overrides, expected }) => {
  expect(gate({ ...boundaries.base, ...overrides })).toEqual(expected)
})

test('all 81 table addresses and decisive columns', () => {
  const p = structuredClone(policy)
  const ids = ['S01', 'S02', 'S03', 'S04']
  const rule = { ...p.rules[0], scope: 0, exempt: 1, review: 2, check: 3 }
  for (const row of decisions.rows) {
    const values = [row.scope, row.exempt, row.review, row.check]
    const answers = Object.fromEntries(ids.map((id, i) => [id, values[i] === 'U' ? 'U' : 'Y']))
    p.nodes = ids.map((q, i) => ({ op: 'read', q, byCode: { Y: values[i] as Tri, U: 'U' } }))
    const result = lookup(p, answers)(rule)
    expect(result.status).toBe(row.status)
    expect(result.trace.values).toEqual(values)
    expect(result.trace.decisive.length).toBe(({ NA: 1, EXEMPT: 2, REVIEW: 3, OK: 4, GAP: 4, UNKNOWN: values.indexOf('U') + 1 })[result.status])
  }
})

test('unknown hidden leaf resolves to the visible question controlling its branch', () => {
  const answers = normalize(full.cases[5].answers).answers
  expect(answers.P01).toBe('U')
  expect(answers.C02).toBeUndefined()
  const cloud = policy.rules.find(r => r.id === 'CL01')!
  const result = lookup(policy, answers)({ ...cloud, scope: cloud.check })
  expect(result.trace.missing).toEqual(['P01'])
})

test('complete reports, including trace, guidance and dates', () => {
  for (const [index, report] of [[0, sample], [100, beta]] as const) {
    const outcome = evaluate(full.cases[index].answers, new Date(report.generatedAt), 'CONTENT')
    expect(outcome).toStrictEqual({ mode: 'REPORT', report })
    expect(outcome.mode === 'REPORT' && Object.isFrozen(outcome.report.findings[0].trace.values)).toBe(true)
  }
})

test('invalid assets, graph edges and date limits fail closed', async () => {
  await expect(verifyAssets(rawPolicy + ' ', rawGuidance)).rejects.toThrow()
  await expect(verifyAssets(rawPolicy, rawGuidance + ' ')).rejects.toThrow()
  for (const arg of [-1, 0, 1.5, policy.nodes.length]) {
    const p = structuredClone(policy)
    p.nodes[0] = { op: 'not', arg }
    expect(() => validateGraph(p)).toThrow()
  }
  const p = structuredClone(policy)
  p.tables.decide.pop()
  expect(() => validateGraph(p)).toThrow()
  expect(allowed(new Date('2027-06-30T16:59:59Z'))).toBe(true)
  expect(allowed(new Date('2027-06-30T17:00:00Z'))).toBe(false)
  expect(allowed(now, 480)).toBe(false)
  expect(allowed(now, NaN)).toBe(false)
})

test('discard hidden branches, reject invalid edits, require explicit answers', () => {
  const base = normalize(original)
  const off = change(base, 'C01', 'N').next
  expect(change(off, 'C01', 'Y').next.answers.C02).toBeUndefined()
  expect(off.answers.X04).toBeUndefined()
  expect(() => change(off, 'C02', 'N')).toThrow()
  expect(() => change(base, 'C01', 'NO')).toThrow()
  expect(() => normalize({ junk: 'Y' })).toThrow()
  expect(change(base, 'S01', 'U').next.answers).toEqual({ S01: 'U' })
  const personal = change(base, 'S03', 'INDIV').next.answers
  for (const id of ['E01', 'E06', 'X04', 'N02', 'N08', 'H02', 'H05']) expect(personal[id]).toBeUndefined()
  const live = normalize({ ...original, A13: 'DUE' })
  const pre = change(live, 'S04', 'PRE_BETA').next
  for (const id of ['A13', 'A14', 'N08']) expect(pre.visible).not.toContain(id)
  expect(evaluate({ S01: 'Y' }, now, 'OTHER').mode).toBe('INCOMPLETE')
})

test('QA03 removes the reference and keeps independent statuses', () => {
  const result = evaluate({ ...original, X06: 'U' }, now, 'CONTENT')
  if (result.mode !== 'REPORT') throw new Error(result.mode)
  expect(result.report.sanctionRefs).toEqual([])
  const f = result.report.findings.find(f => f.id === 'XB01')
  expect(f).toMatchObject({ status: 'UNKNOWN', trace: { missing: ['X06'] } })
  expect(f).not.toHaveProperty('reference')
  expect(result.report.findings.find(f => f.id === 'HS05')?.status).toBe('NA')
})

test('v4 ADR-004: eliminates V1-V4 by construction (skipWhen, disallowWhen, D06 at step 6)', () => {
  // V1: direct sensitive flow skips E03 and closes Art. 38 relief even if raw input supplies E03=N
  const v1Raw: Answers = { ...original, E01: 'SMALL', P02: 'BOTH', P03: 'Y', P05: 'Y', P11: 'Y', P13: 'N', E03: 'N', E04: 'N' }
  const v1Norm = normalize(v1Raw)
  expect(v1Norm.visible).not.toContain('E03')
  expect(v1Norm.answers.E03).toBeUndefined()
  expect(v1Norm.visible).not.toContain('E05')

  // V2: D06 lives at Step 6 after X03; skipped when X01=ABROAD or X03=Y, shown when X01=NO & X03=N
  expect(question('D06').step).toBe(6)
  const v2Skipped = normalize({ ...original, D02: 'IMPORTANT', P01: 'Y', X01: 'NO', X03: 'Y', D06: 'N' })
  expect(v2Skipped.visible).not.toContain('D06')
  expect(v2Skipped.answers.D06).toBeUndefined()
  const v2SkippedEval = evaluate(v2Skipped.answers, now, 'CONTENT')
  if (v2SkippedEval.mode !== 'REPORT') throw new Error(v2SkippedEval.mode)
  expect(v2SkippedEval.report.findings.find(r => r.id === 'DL07')?.status).toBe('REVIEW')

  const v2Nationality = normalize({ ...original, D02: 'IMPORTANT', P01: 'Y', X01: 'NO', X02: 'N', X03: 'N', D06: 'Y' })
  expect(v2Nationality.visible).toContain('D06')
  expect(v2Nationality.visible.indexOf('D06')).toBeGreaterThan(v2Nationality.visible.indexOf('X03'))
  const v2NatEval = evaluate(v2Nationality.answers, now, 'CONTENT')
  if (v2NatEval.mode !== 'REPORT') throw new Error(v2NatEval.mode)
  expect(v2NatEval.report.findings.find(r => r.id === 'DL07')?.status).toBe('REVIEW')
  expect(v2NatEval.report.findings.find(r => r.id === 'XB01')?.status).toBe('NA')

  // V3: A01=Y hides X04 and disables employeeOnly exemption even if raw input supplies X04=Y
  const v3Norm = normalize({ ...original, C01: 'Y', A01: 'Y', X01: 'ABROAD', X04: 'Y' })
  expect(v3Norm.visible).not.toContain('X04')
  expect(v3Norm.answers.X04).toBeUndefined()

  // V4: C01=N locks X01.FZONE, clears X01 on back-edit, and 1-tap changeMany restores cloud + FZONE
  const noCloud = normalize({ ...original, C01: 'N', X01: 'FZONE' })
  expect(disallowedOptions(noCloud.answers, 'X01').has('FZONE')).toBe(true)
  expect(noCloud.visible).toContain('X01')
  expect(noCloud.answers.X01).toBeUndefined()
  expect(evaluate({ ...original, C01: 'N', X01: 'FZONE' }, now, 'CONTENT')).toEqual({ mode: 'INCOMPLETE', errors: ['X01'] })

  const withCloudFzone = normalize({ ...original, C01: 'Y', X01: 'FZONE' })
  expect(withCloudFzone.answers.X01).toBe('FZONE')
  const backEdit = change(withCloudFzone, 'C01', 'N')
  expect(backEdit.cleared).toEqual(['X01'])
  expect(backEdit.next.answers.X01).toBeUndefined()

  const unlocked = changeMany(noCloud, { C01: 'Y', X01: 'FZONE' })
  expect(unlocked.next.answers.C01).toBe('Y')
  expect(unlocked.next.answers.X01).toBe('FZONE')
  expect(unlocked.next.visible).toContain('C02')
  expect(unlocked.next.answers.C02).toBeUndefined()
})

test('randomize produces complete valid answers that evaluate to a report', () => {
  for (const seed of [0, 0.25, 0.5, 0.75, 0.99]) {
    const state = randomize('full', () => seed)
    expect(state.answers.S01).toBe('Y')
    expect(issues(state)).toBeUndefined()
    expect(evaluate(state.answers, now, 'CONTENT', 'full').mode).toBe('REPORT')
  }
})
