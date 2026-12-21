import { beforeAll, expect, test } from 'vitest'
import { ready } from './gate'
import { evaluateSampleCase, SAMPLE_CASES } from './sample-cases'

beforeAll(async () => {
  expect(await ready).toBe(true)
})

test('SAMPLE_CASES T103, T101 and T01 evaluate cleanly to REPORT with expected metadata', () => {
  const t103 = evaluateSampleCase('T103', new Date('2026-12-20T00:00:00Z'))
  expect(t103.sample).toBe(SAMPLE_CASES.T103)
  expect(t103.report.entityKind).toBe('HOUSEHOLD')
  expect(t103.report.stage).toBe('LIVE')
  expect(t103.report.counts).toEqual({
    GAP: 1,
    UNKNOWN: 0,
    REVIEW: 2,
    OK: 16,
    EXEMPT: 2,
    NA: 28,
  })

  const t101 = evaluateSampleCase('T101', new Date('2026-12-20T00:00:00Z'))
  expect(t101.sample).toBe(SAMPLE_CASES.T101)
  expect(t101.report.entityKind).toBe('INDIV')
  expect(t101.report.stage).toBe('PRE_BETA')
  expect(t101.report.findings.some(f => f.status === 'REVIEW')).toBe(true)

  const t01 = evaluateSampleCase('T01', new Date('2026-12-20T00:00:00Z'))
  expect(t01.sample).toBe(SAMPLE_CASES.T01)
  expect(t01.report.entityKind).toBe('ORG')
  expect(t01.report.stage).toBe('LIVE')
  expect(t01.report.findings.some(f => f.status === 'REVIEW')).toBe(true)
})
