import { beforeAll, expect, test } from 'vitest'
import full from '../../../data/cases.json'
import sample from '../../../fixtures/report.T01.json'
import { guidance, policy, ready } from '../gate'
import { validateGuidance } from '../guidance'
import { evaluate } from '../report'
import { change, normalize } from '../session'
import type { Answers, FlowKind, Report } from '../types'

const now = new Date(sample.generatedAt)
const answers = (id: number): Answers => full.cases[id - 1].answers
beforeAll(async () => { expect(await ready).toBe(true) })

test('QA21/27/35 · advice is optional and cannot affect a decision', () => {
  const empty = { ...guidance, flows: [], variants: [], dossiers: {}, operationalTips: [] }
  validateGuidance(policy, empty)
  const seen = new Set<string>()
  const tips = new Set<string>()
  const verdict = (r: Report) => [r.counts, r.firstThree, r.sanctionRefs,
    r.findings.map(f => [f.id, f.status, f.priority, f.trace, f.reference])]
  for (const { answers: a } of full.cases) {
    const base = evaluate(a, now, 'OTHER')
    if (base.mode !== 'REPORT') continue
    const result = evaluate(a, now, 'CONTENT', 'full', 0, empty)
    if (result.mode !== 'REPORT') throw new Error(result.mode)
    expect(verdict(result.report)).toEqual(verdict(base.report))
    expect(result.report.findings.every(f => !f.tipIds.length && !f.dossier)).toBe(true)
    for (const f of base.report.findings) {
      for (const v of guidance.variants.filter(v => v.rule === f.id && v.status === f.status &&
        Object.entries(v.when).every(([key, code]) => (a as Answers)[key] === code))) {
        expect([f.action, f.completion]).toEqual([v.action, v.completion])
        seen.add(v.id)
      }
      if (['EXEMPT', 'NA', 'OK'].includes(f.status)) expect(f.tipIds).toEqual([])
      for (const id of f.tipIds) tips.add(id)
      const d = guidance.dossiers[f.id as keyof typeof guidance.dossiers]
      const expected = d && (((a as Answers)[d.question] === 'MISSING' && f.status === 'GAP') ||
        ((a as Answers)[d.question] === 'SENT' && f.status === 'OK')) ? d : undefined
      expect(f.dossier).toEqual(expected)
    }
  }
  expect(seen.size).toBe(13)
  expect(tips.size).toBe(8)
  for (const flow of guidance.flows) {
    const result = evaluate(answers(1), now, flow.id as FlowKind)
    if (result.mode !== 'REPORT') throw new Error(result.mode)
    expect(verdict(result.report)).toEqual(verdict(sample as Report))
  }
})

test('QA28 · reject invalid references and overlapping conditions before answering', () => {
  for (const mutate of [
    (g: typeof guidance) => { g.release += '-wrong' },
    (g: typeof guidance) => { g.operationalTips[0].body += ' ABC' },
    (g: typeof guidance) => { g.flows[0].focus.push('A99') },
    (g: typeof guidance) => { g.variants.push({ ...g.variants[0], id: 'duplicate' }) },
    (g: typeof guidance) => { g.variants[0].when = { S04: 'LIVE' } },
  ]) {
    const g = structuredClone(guidance)
    mutate(g)
    expect(() => validateGuidance(policy, g)).toThrow()
  }
})

test('QA02/05/15/22–25/31–32 · returning to a branch never restores its old answers', () => {
  for (const [id, key, values, removed] of [
    [1, 'P01', ['N'], ['P02', 'E01', 'C01', 'X01']],
    [1, 'H02', ['OWNER', 'OP'], ['H03', 'H05']],
    [69, 'C05', ['N'], ['C06', 'C07', 'C08', 'C09']],
    [75, 'A13', ['FIRST', 'CHECK', 'U'], ['A14']],
    [82, 'P13', ['CHECK'], ['P14']],
    [88, 'N07', ['N', 'U'], ['N08']],
    [1, 'S03', ['HOUSEHOLD', 'INDIV'], ['E01', 'E06', 'E07', 'N02', 'N07', 'N08', 'H02', 'H05']],
    [19, 'S03', ['HOUSEHOLD', 'INDIV'], ['X04']],
    [19, 'A01', ['Y', 'U'], ['X04']],
    [75, 'S04', ['PRE_BETA', 'U'], ['A13', 'A14']],
    [88, 'S04', ['PRE_BETA', 'U'], ['N08']],
  ] as const) {
    const original = answers(id)
    let state = normalize(original)
    for (const value of [...values, original[key]!]) state = change(state, key, value).next
    for (const q of removed) {
      expect(original[q], q).toBeDefined()
      expect(state.answers[q], q).toBeUndefined()
    }
  }
  const next = normalize({ ...answers(1), X01: 'NO', X02: 'N', X03: 'N' })
  expect(next.visible.filter(id => id.startsWith('X'))).toEqual(['X01', 'X02', 'X03', 'X07'])
  const out = evaluate(next.answers, now, 'LOG')
  if (out.mode !== 'REPORT') throw new Error(out.mode)
  expect(out.report.findings.find(f => f.id === 'XB01')?.status).toBe('NA')
  expect(out.report.findings.find(f => f.id === 'AN03')?.status).toBe(full.cases[0].expected.byRule?.AN03)
})
