import { edition, profiles } from './gate'
import { evaluate } from './report'
import type { Answers, FlowKind, Report } from './types'

export type SampleCaseId = 'T101' | 'T01'

export interface SampleCase {
  id: SampleCaseId
  title: string
  badge: string
  flowKind: FlowKind
  answers: Answers
}

export const SAMPLE_CASES: Record<SampleCaseId, SampleCase> = {
  T101: {
    id: 'T101',
    title: 'Sản phẩm AI / vibe coding sắp mở beta',
    badge: 'T101 · Cá nhân · Chuẩn bị ra mắt',
    flowKind: 'CONTENT',
    answers: {
      S01: 'Y',
      S02: 'N',
      S03: 'INDIV',
      S04: 'PRE_BETA',
      D01: 'BOTH',
      D02: 'UNSET',
      D03: 'Y',
      D04: 'Y',
      D05: 'Y',
      P01: 'Y',
      P02: 'BOTH',
      P03: 'N',
      P04: 'Y',
      P06: 'Y',
      P07: 'Y',
      P08: 'CONSENT',
      P09: 'N',
      P10: 'N',
      E02: 'N',
      C01: 'Y',
      C02: 'N',
      C03: 'Y',
      C04: 'N',
      C05: 'Y',
      C06: 'N',
      C07: 'N',
      C08: 'N',
      C09: 'CHECK',
      A01: 'Y',
      A02: 'N',
      A03: 'Y',
      A04: 'N',
      A05: 'VENDOR',
      A06: 'NEW',
      A07: 'N',
      A09: 'NO',
      X01: 'ABROAD',
      X02: 'N',
      X03: 'Y',
      X05: 'N',
      X06: 'MISSING',
      N01: 'Y',
      H01: 'N',
    },
  },
  T01: {
    id: 'T01',
    title: 'Doanh nghiệp SaaS đang vận hành',
    badge: 'T01 · Doanh nghiệp · Đang vận hành',
    flowKind: 'CONTENT',
    answers: {
      S01: 'Y',
      S02: 'N',
      S03: 'ORG',
      S04: 'LIVE',
      D01: 'OWNER',
      D02: 'OTHER',
      D03: 'Y',
      P01: 'Y',
      P02: 'BOTH',
      P03: 'N',
      P04: 'Y',
      P06: 'Y',
      P07: 'Y',
      P08: 'CONSENT',
      P09: 'Y',
      P10: 'Y',
      E01: 'OTHER',
      E02: 'N',
      E06: 'SENT',
      E07: 'Y',
      C01: 'Y',
      C02: 'U',
      C03: 'Y',
      C04: 'Y',
      C05: 'Y',
      C06: 'N',
      C07: 'N',
      C08: 'Y',
      C09: 'DONE',
      A01: 'Y',
      A02: 'N',
      A03: 'Y',
      A04: 'Y',
      A13: 'FIRST',
      A05: 'DEPLOY',
      A06: 'OLD',
      A09: 'NO',
      A11: 'N',
      X01: 'NO',
      X02: 'Y',
      X03: 'Y',
      X05: 'N',
      X06: 'MISSING',
      X07: 'N',
      N01: 'Y',
      N02: 'Y',
      N03: 'Y',
      N04: 'PART',
      N05: 'Y',
      N06: 'Y',
      N07: 'Y',
      N08: 'Y',
      H01: 'Y',
      H02: 'BOTH',
      H03: 'Y',
      H04: 'NORMAL',
      H05: 'Y',
    },
  },
}

export function evaluateSampleCase(id: SampleCaseId, now = new Date()): { sample: SampleCase; report: Report } {
  const sample = SAMPLE_CASES[id]
  const allowedIds = new Set(profiles[edition].questions)
  const scopedAnswers = Object.fromEntries(
    Object.entries(sample.answers).filter(([qId]) => allowedIds.has(qId)),
  ) as Answers
  const outcome = evaluate(scopedAnswers, now, sample.flowKind, edition)
  if (outcome.mode !== 'REPORT') {
    throw new Error(`Sample case ${id} did not evaluate to REPORT (got ${outcome.mode})`)
  }
  return { sample, report: outcome.report }
}
