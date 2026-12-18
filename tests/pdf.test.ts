import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { inflateSync } from 'node:zlib'
import { expect, test } from 'vitest'
import { PDFArray, PDFDict, PDFDocument, PDFName, PDFRawStream, PDFRef, PDFString } from 'pdf-lib'
import fullCases from '../data/cases.json'
import { policy, profiles, ready } from '../web/src/gate'
import sample from '../fixtures/report.T01.json'
import beta from '../fixtures/report.T101.json'
import { makeMarkdown } from '../web/src/markdown'
import { makePdf } from '../web/src/pdf'
import { evaluate } from '../web/src/report'
import type { Answers, Report } from '../web/src/types'
import { cancelExport, exportControls } from '../web/src/ui/export'

const MIN_MARGIN_PT = (15 * 72) / 25.4 // 42.5197 pt (15 mm)
const A4_W = 595.28
const A4_H = 841.89

function extractPageStreams(doc: PDFDocument) {
  return doc.getPages().map(page => {
    const contents = page.node.get(PDFName.of('Contents'))
    const refs: PDFRef[] = []
    if (contents instanceof PDFRef) refs.push(contents)
    else if (contents instanceof PDFArray) {
      for (const item of contents.asArray()) {
        if (item instanceof PDFRef) refs.push(item)
      }
    }
    return refs
      .map(ref => {
        const obj = doc.context.lookup(ref)
        if (obj instanceof PDFRawStream) {
          return inflateSync(obj.contents).toString('latin1')
        }
        return ''
      })
      .join('\n')
  })
}

function extractLinks(doc: PDFDocument) {
  return doc.getPages().flatMap(page => page.node.Annots()?.asArray() ?? []).map(ref => {
    const action = doc.context.lookup(ref, PDFDict).lookup(PDFName.of('A'), PDFDict)
    return action.lookup(PDFName.of('URI'), PDFString).decodeText()
  })
}

function assertSpec6Geometry(doc: PDFDocument) {
  expect(doc.context.trailerInfo.Info).toBeUndefined()
  expect(doc.catalog.has(PDFName.of('Metadata'))).toBe(false)
  for (const page of doc.getPages()) {
    expect(page.getWidth()).toBeCloseTo(A4_W)
    expect(page.getHeight()).toBeCloseTo(A4_H)
  }
  const streams = extractPageStreams(doc)
  for (const stream of streams) {
    const fontSizes = [...stream.matchAll(/\/[^\s]+\s+([\d.]+)\s+Tf/g)].map(m => Number(m[1]))
    expect(fontSizes.length).toBeGreaterThan(0)
    for (const size of fontSizes) {
      expect(size).toBeGreaterThanOrEqual(8.5)
    }
    const coords = [...stream.matchAll(/1\s+0\s+0\s+1\s+([\d.-]+)\s+([\d.-]+)\s+Tm/g)]
    expect(coords.length).toBeGreaterThan(0)
    for (const [, xs, ys] of coords) {
      const x = Number(xs)
      const y = Number(ys)
      expect(x).toBeGreaterThanOrEqual(MIN_MARGIN_PT - 0.5)
      expect(x).toBeLessThanOrEqual(A4_W - MIN_MARGIN_PT + 0.5)
      expect(y).toBeGreaterThanOrEqual(MIN_MARGIN_PT - 0.5)
      expect(y).toBeLessThanOrEqual(A4_H - MIN_MARGIN_PT + 0.5)
    }
  }
}

test.each([sample, beta, { ...sample, stage: 'UNKNOWN' }])('PDF A4 nội bộ · $stage', async fixture => {
  const report = fixture as Report
  const doc = await PDFDocument.load(await makePdf(report), { updateMetadata: false })
  assertSpec6Geometry(doc)
  expect(doc.getPageCount()).toBeGreaterThan(2)
  const links = extractLinks(doc)
  const ids = profiles.full.sources.filter(id => report.stage === 'LIVE' || !['V', 'W'].includes(id))
  expect(links).toEqual(ids.map(id => policy.sources[id].url))
})

test('T101 và T116 không in khối hay nguồn chế tài V, W khi stage !== LIVE', async () => {
  expect(await ready).toBe(true)
  const now = new Date(sample.generatedAt)
  for (const idx of [100, 115]) {
    const res = evaluate(fullCases.cases[idx].answers as Answers, now, 'CONTENT', 'full')
    expect(res.mode).toBe('REPORT')
    if (res.mode !== 'REPORT') continue
    expect(res.report.sanctionRefs).toEqual([])
    const doc = await PDFDocument.load(await makePdf(res.report), { updateMetadata: false })
    assertSpec6Geometry(doc)
    const links = extractLinks(doc)
    expect(links).not.toContain(policy.sources.V.url)
    expect(links).not.toContain(policy.sources.W.url)
  }
})

test('Đủ 49 mã (full) và 44 mã (core), kèm thẻ khẩn SC01 khi REVIEW', async () => {
  expect(await ready).toBe(true)
  const now = new Date(sample.generatedAt)
  for (const ed of ['full', 'core'] as const) {
    const res = evaluate(fullCases.cases[29].answers as Answers, now, 'CONTENT', ed)
    expect(res.mode).toBe('REPORT')
    if (res.mode !== 'REPORT') continue
    expect(res.report.findings.length).toBe(ed === 'full' ? 49 : 44)
    expect(res.report.findings.find(f => f.id === 'SC01')?.status).toBe('REVIEW')
    const doc = await PDFDocument.load(await makePdf(res.report), { updateMetadata: false })
    assertSpec6Geometry(doc)
  }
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

test('Hiệu năng tạo PDF dài nhất (T34 mở rộng) <= 4 giây', async () => {
  expect(await ready).toBe(true)
  const now = new Date(sample.generatedAt)
  const res = evaluate(fullCases.cases[33].answers as Answers, now, 'CONTENT', 'full')
  expect(res.mode).toBe('REPORT')
  if (res.mode !== 'REPORT') return
  const t34 = structuredClone(res.report)
  for (const f of t34.findings.slice(0, 5)) {
    f.note += ' ' + 'Ghi chú kiểm tra mở rộng cho trường hợp nhiều tiêu chí mở. '.repeat(6)
  }
  const t0 = performance.now()
  const bytes = await makePdf(t34)
  const elapsed = performance.now() - t0
  expect(bytes.byteLength).toBeGreaterThan(10_000)
  expect(elapsed).toBeLessThan(4000)
})

test('exportControls giữ nguyên hợp đồng WEB06, preview cấu trúc PDF và FR08 1 chạm', () => {
  const prevDoc = (globalThis as { document?: unknown }).document
  const prevWin = (globalThis as { window?: unknown }).window
  interface NodeStub {
    nodeType: number
    tagName: string
    className: string
    textContent: string
    hidden: boolean
    disabled: boolean
    target: string
    rel: string
    type: string
    attrs: Record<string, string>
    children: (NodeStub | string)[]
    onclick?: () => void
    append: (...items: (NodeStub | string)[]) => void
    setAttribute: (k: string, v: string) => void
    removeAttribute: (k: string) => void
  }
  const mk = (tag: string): NodeStub => ({
    nodeType: 1,
    tagName: tag.toUpperCase(),
    className: '',
    textContent: '',
    hidden: false,
    disabled: false,
    target: '',
    rel: '',
    type: '',
    attrs: {},
    children: [],
    append(...items) {
      for (const it of items) {
        this.children.push(it)
        this.textContent += typeof it === 'string' ? it : it.textContent
      }
    },
    setAttribute(k, v) { this.attrs[k] = v },
    removeAttribute(k) { delete this.attrs[k] },
  })
  ;(globalThis as { document: unknown }).document = {
    createElement: (tag: string) => mk(tag),
    createElementNS: (_ns: string, tag: string) => mk(tag),
  }
  ;(globalThis as { window: unknown }).window = {
    clearTimeout: globalThis.clearTimeout.bind(globalThis),
    setTimeout: globalThis.setTimeout.bind(globalThis),
  }
  try {
    let printed = false
    const card = exportControls(sample as Report, () => true, () => { printed = true }) as unknown as NodeStub
    expect(card.textContent).toContain('Lưu báo cáo kết quả')
    expect(card.textContent).toContain('tu-ra-soat-2026-12-18.pdf')
    expect(card.textContent).toContain('Xem trước nội dung tệp PDF')
    expect(card.textContent).toContain('Tải báo cáo PDF A4')
    expect(card.textContent).toContain('Tải bản văn bản (.md)')
    expect(card.textContent).toContain('tu-ra-soat-2026-12-18.md')
    expect(card.textContent).toContain('In báo cáo')
    expect(card.textContent).toContain('Xóa phiên trên web không xóa tệp đã lưu')
    const walk = (n: NodeStub, out: NodeStub[] = []): NodeStub[] => {
      out.push(n)
      for (const c of n.children) if (typeof c !== 'string') walk(c, out)
      return out
    }
    const nodes = walk(card)
    const statusEl = nodes.find(n => n.attrs.role === 'status')
    expect(statusEl).toBeDefined()
    const printBtn = nodes.find(n => n.tagName === 'BUTTON' && n.textContent === 'In báo cáo')
    printBtn?.onclick?.()
    expect(printed).toBe(true)
    cancelExport()
  } finally {
    if (prevDoc === undefined) delete (globalThis as { document?: unknown }).document
    else (globalThis as { document: unknown }).document = prevDoc
    if (prevWin === undefined) delete (globalThis as { window?: unknown }).window
    else (globalThis as { window: unknown }).window = prevWin
  }
})

test('Hai mẫu PDF v1.3 trong fixtures/ hợp lệ A4 và không chứa metadata định danh', async () => {
  const root = resolve(import.meta.dirname, '..')
  const t01Doc = await PDFDocument.load(readFileSync(resolve(root, 'fixtures/Bao-cao-mau.pdf')), { updateMetadata: false })
  const t101Doc = await PDFDocument.load(readFileSync(resolve(root, 'fixtures/Bao-cao-mau-T101.pdf')), { updateMetadata: false })
  assertSpec6Geometry(t01Doc)
  assertSpec6Geometry(t101Doc)
  expect(extractLinks(t01Doc)).toContain(policy.sources.V.url)
  expect(extractLinks(t101Doc)).not.toContain(policy.sources.V.url)
  expect(extractLinks(t101Doc)).not.toContain(policy.sources.W.url)
})

test('makeMarkdown xuất đầy đủ cấu trúc đồng bộ PDF, ẩn chế tài khi stage !== LIVE và không làm biến đổi report', async () => {
  expect(await ready).toBe(true)
  const before = structuredClone(sample)
  const liveMd = await makeMarkdown(sample as Report)
  expect(sample).toEqual(before)
  expect(liveMd).toContain('# Tuân thủ số · Tin nhắn, hồ sơ và tài liệu trao đổi')
  expect(liveMd).toContain('## 1. Tổng quan kết quả')
  expect(liveMd).toContain('## 2. 3 việc nên ưu tiên làm trước')
  expect(liveMd).toContain('## 3. Vấn đề hệ thống & hướng xử lý')
  expect(liveMd).toContain('### Câu đang chọn “Chưa rõ” cần xác minh')
  expect(liveMd).toContain('Điều khoản cần đối chiếu thêm · V ')
  expect(liveMd).toContain(policy.sources.V.url)
  expect(liveMd).toContain('- [ ] Báo cáo đánh giá tác động chuyển dữ liệu cá nhân xuyên biên giới (Mẫu số 09)')
  expect(liveMd).toContain('## 4. Các tiêu chí còn lại')
  expect(liveMd).toContain('## 5. Gợi ý vận hành')
  expect(liveMd).toContain('## 6. Văn bản đối chiếu')

  const preBetaMd = await makeMarkdown(beta as unknown as Report)
  expect(preBetaMd).toContain('## 2. Việc nên hoàn thiện trước ngày ra mắt')
  expect(preBetaMd).not.toContain('Điều khoản cần đối chiếu thêm')
  expect(preBetaMd).not.toContain(policy.sources.V.url)
  expect(preBetaMd).not.toContain(policy.sources.W.url)

  const scRes = evaluate(fullCases.cases[29].answers as Answers, new Date(sample.generatedAt), 'CONTENT', 'core')
  expect(scRes.mode).toBe('REPORT')
  if (scRes.mode === 'REPORT') {
    const scMd = await makeMarkdown(scRes.report)
    expect(scMd).toContain('> [!CAUTION]')
    expect(scMd).toContain('KHẨN · `SC01`')
  }
})
