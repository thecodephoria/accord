import { expect, test } from 'vitest'
import { PDFDict, PDFDocument, PDFName, PDFString } from 'pdf-lib'
import { policy, profiles } from '../web/src/gate'
import sample from '../fixtures/report.T01.json'
import beta from '../fixtures/report.T101.json'
import { makePdf } from '../web/src/pdf'
import type { Report } from '../web/src/types'

test.each([sample, beta, { ...sample, stage: 'UNKNOWN' }])('PDF A4 nội bộ · $stage', async fixture => {
  const report = fixture as Report
  const doc = await PDFDocument.load(await makePdf(report), { updateMetadata: false })
  expect(doc.context.trailerInfo.Info).toBeUndefined()
  expect(doc.catalog.has(PDFName.of('Metadata'))).toBe(false)
  expect(doc.getPageCount()).toBeGreaterThan(2)
  for (const page of doc.getPages()) {
    expect(page.getWidth()).toBeCloseTo(595.28)
    expect(page.getHeight()).toBeCloseTo(841.89)
  }
  const links = doc.getPages().flatMap(page => page.node.Annots()?.asArray() ?? []).map(ref => {
    const action = doc.context.lookup(ref, PDFDict).lookup(PDFName.of('A'), PDFDict)
    return action.lookup(PDFName.of('URI'), PDFString).decodeText()
  })
  const ids = profiles.full.sources.filter(id => report.stage === 'LIVE' || !['V', 'W'].includes(id))
  expect(links).toEqual(ids.map(id => policy.sources[id].url))
})

test('Thẻ dài được ngắt trang, không thay đổi báo cáo gốc', async () => {
  const report = structuredClone(sample) as Report
  const first = report.findings.find(f => f.id === report.firstThree[0])!
  const original = await PDFDocument.load(await makePdf(report))
  first.note = 'Đối chiếu điều kiện thực tế và hồ sơ trước khi kết luận. '.repeat(250)
  const before = structuredClone(report)
  const long = await PDFDocument.load(await makePdf(report))
  expect(long.getPageCount()).toBeGreaterThan(original.getPageCount() + 1)
  expect(report).toEqual(before)
})
