import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { inflateSync } from 'node:zlib'
import { expect, test } from 'vitest'
import {
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFHexString,
  PDFName,
  PDFNumber,
  PDFRawStream,
  PDFRef,
  PDFString,
} from 'pdf-lib'
import fullCases from '../data/cases.json'
import { policy, profiles, ready } from '../web/src/gate'
import sample from '../fixtures/report.T01.json'
import beta from '../fixtures/report.T101.json'
import { makeMarkdown } from '../web/src/markdown'
import { makePdf } from '../web/src/pdf'
import { buildReportDoc } from '../web/src/report-doc'
import { evaluate } from '../web/src/report'
import { buildOperationalProfile, hydrateChecklists } from '../web/src/operational-profile'
import type { Answers, Report } from '../web/src/types'
import { cancelExport, exportControls } from '../web/src/ui/export'

const MIN_MARGIN_PT = (15 * 72) / 25.4 // 42.5197 pt (15 mm)
const A4_W = 595.28
const A4_H = 841.89
const RAIL_WIDTH_PT = (48 * 72) / 25.4 // 136.06 pt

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

function asDict(doc: PDFDocument, obj: unknown): PDFDict | undefined {
  if (!obj) return undefined
  const resolved = obj instanceof PDFRef ? doc.context.lookup(obj) : obj
  return resolved instanceof PDFDict ? resolved : undefined
}

interface ParsedDest {
  pageIndex: number
  kind: string
  y: number
}

function parseDest(doc: PDFDocument, obj: unknown): ParsedDest | undefined {
  const resolved = obj instanceof PDFRef ? doc.context.lookup(obj) : obj
  if (!(resolved instanceof PDFArray)) return undefined
  const items = resolved.asArray()
  const pageRef = items[0]
  if (!(pageRef instanceof PDFRef)) return undefined
  const pageIndex = doc.getPages().findIndex(page => page.ref.toString() === pageRef.toString())
  if (pageIndex < 0) return undefined
  const kind = items[1]?.toString() ?? ''
  let y = 0
  if (kind === '/FitH' && items[2] instanceof PDFNumber) y = items[2].asNumber()
  else if (kind === '/XYZ' && items[3] instanceof PDFNumber) y = items[3].asNumber()
  else return undefined
  return { pageIndex, kind, y }
}

interface PdfAnnotation {
  pageIndex: number
  rect: number[]
  kind: 'uri' | 'goto' | 'other'
  uri?: string
  dest?: ParsedDest
}

function extractAnnotations(doc: PDFDocument): PdfAnnotation[] {
  return doc.getPages().flatMap((page, pageIndex) =>
    (page.node.Annots()?.asArray() ?? []).flatMap<PdfAnnotation>(ref => {
      const annot = doc.context.lookup(ref, PDFDict)
      const subtype = annot.get(PDFName.of('Subtype'))?.toString()
      if (subtype !== '/Link') return []
      const rectObj = annot.get(PDFName.of('Rect'))
      const rect = rectObj instanceof PDFArray
        ? rectObj.asArray().map(v => (v instanceof PDFNumber ? v.asNumber() : Number.NaN))
        : []
      const action = asDict(doc, annot.get(PDFName.of('A')))
      if (!action) return [{ pageIndex, rect, kind: 'other' as const }]
      const actionType = action.get(PDFName.of('S'))?.toString()
      if (actionType === '/URI') {
        const uriObj = action.get(PDFName.of('URI'))
        const uri = uriObj instanceof PDFString || uriObj instanceof PDFHexString ? uriObj.decodeText() : undefined
        return [{ pageIndex, rect, kind: 'uri' as const, uri }]
      }
      if (actionType === '/GoTo') {
        return [{ pageIndex, rect, kind: 'goto' as const, dest: parseDest(doc, action.get(PDFName.of('D'))) }]
      }
      return [{ pageIndex, rect, kind: 'other' as const }]
    }),
  )
}

function extractLinks(doc: PDFDocument): string[] {
  return extractAnnotations(doc)
    .filter(a => a.kind === 'uri' && a.uri)
    .map(a => a.uri!)
}

interface OutlineNode {
  title: string
  dest?: ParsedDest
  children: OutlineNode[]
}

function extractOutlines(doc: PDFDocument): OutlineNode[] {
  const root = asDict(doc, doc.catalog.get(PDFName.of('Outlines')))
  if (!root) return []
  const readSiblings = (first: unknown): OutlineNode[] => {
    const out: OutlineNode[] = []
    let cur: unknown = first
    let guard = 0
    while (cur && guard++ < 500) {
      const dict = asDict(doc, cur)
      if (!dict) break
      const titleObj = dict.get(PDFName.of('Title'))
      const title = titleObj instanceof PDFHexString || titleObj instanceof PDFString ? titleObj.decodeText() : ''
      out.push({
        title,
        dest: parseDest(doc, dict.get(PDFName.of('Dest'))),
        children: readSiblings(dict.get(PDFName.of('First'))),
      })
      cur = dict.get(PDFName.of('Next'))
    }
    return out
  }
  return readSiblings(root.get(PDFName.of('First')))
}

function assertValidDest(doc: PDFDocument, dest: ParsedDest | undefined, label: string) {
  expect(dest, label).toBeDefined()
  if (!dest) return
  expect(dest.pageIndex, label).toBeGreaterThanOrEqual(0)
  expect(dest.pageIndex, label).toBeLessThan(doc.getPageCount())
  expect(dest.kind === '/FitH' || dest.kind === '/XYZ', label).toBe(true)
  expect(dest.y, label).toBeGreaterThanOrEqual(0)
  expect(dest.y, label).toBeLessThanOrEqual(A4_H)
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
    let contentCoords = 0
    for (const [, xs, ys] of coords) {
      const x = Number(xs)
      const y = Number(ys)
      if (x < RAIL_WIDTH_PT - 0.5) {
        // Rail chrome is allowed outside the 15 mm content margin, but stays on the page.
        expect(x).toBeGreaterThanOrEqual(0)
        expect(y).toBeGreaterThanOrEqual(0)
        expect(y).toBeLessThanOrEqual(A4_H)
        continue
      }
      contentCoords++
      expect(x).toBeGreaterThanOrEqual(MIN_MARGIN_PT - 0.5)
      expect(x).toBeLessThanOrEqual(A4_W - MIN_MARGIN_PT + 0.5)
      expect(y).toBeGreaterThanOrEqual(MIN_MARGIN_PT - 0.5)
      expect(y).toBeLessThanOrEqual(A4_H - MIN_MARGIN_PT + 0.5)
    }
    expect(contentCoords, 'content text present on every page').toBeGreaterThan(0)
  }
}

function assertInternalLinksAndOutlines(doc: PDFDocument, report: Report) {
  const annotations = extractAnnotations(doc)
  const goTo = annotations.filter(a => a.kind === 'goto')
  const railLinks = goTo.filter(a => a.rect[0] < RAIL_WIDTH_PT)
  const contentLinks = goTo.filter(a => a.rect[0] >= RAIL_WIDTH_PT)
  const d = buildReportDoc(report)

  // Every page carries 5 clickable TOC rows, all destinations valid.
  expect(railLinks.length).toBe(doc.getPageCount() * 5)
  for (const link of goTo) {
    expect(link.rect.length).toBe(4)
    expect(link.rect.every(Number.isFinite)).toBe(true)
    assertValidDest(doc, link.dest, 'GoTo destination')
  }
  for (let p = 0; p < doc.getPageCount(); p++) {
    const onPage = railLinks.filter(l => l.pageIndex === p)
    expect(onPage.length).toBe(5)
    const pageDests = onPage.map(l => l.dest!.pageIndex)
    for (let i = 1; i < pageDests.length; i++) {
      expect(pageDests[i]).toBeGreaterThanOrEqual(pageDests[i - 1])
    }
  }
  // Priority cards + problem map codes link to finding details.
  expect(contentLinks.length).toBe(d.priorities.length + d.open.length)
  for (const link of contentLinks) {
    assertValidDest(doc, link.dest, 'finding cross link')
    expect(link.dest!.pageIndex).toBeGreaterThanOrEqual(railLinks[3].dest!.pageIndex)
  }

  const outlines = extractOutlines(doc)
  expect(outlines.map(o => o.title)).toEqual([
    '01 Tổng quan',
    '02 Việc nên ưu tiên',
    '03 Bản đồ vấn đề',
    '04 Chi tiết tiêu chí',
    '05 Phụ lục & căn cứ',
  ])
  for (const item of outlines) {
    assertValidDest(doc, item.dest, `outline ${item.title}`)
  }
  const details = outlines.find(o => o.title === '04 Chi tiết tiêu chí')!
  expect(details.children.map(c => c.title)).toEqual(d.open.map(o => `${o.finding.id} — ${o.finding.title}`))
  for (const child of details.children) {
    assertValidDest(doc, child.dest, `outline finding ${child.title}`)
    expect(child.dest!.pageIndex).toBeGreaterThanOrEqual(details.dest!.pageIndex)
  }
  expect(outlines.filter(o => o.title !== '04 Chi tiết tiêu chí').every(o => o.children.length === 0)).toBe(true)
}

function assertEmbeddedVietnameseFonts(doc: PDFDocument) {
  const fonts: string[] = []
  let toUnicode = 0
  for (const [, obj] of doc.context.enumerateIndirectObjects()) {
    if (!(obj instanceof PDFDict)) continue
    if (obj.get(PDFName.of('Type'))?.toString() !== '/Font') continue
    const base = obj.get(PDFName.of('BaseFont'))?.toString()
    if (base) fonts.push(base)
    if (obj.get(PDFName.of('ToUnicode'))) toUnicode++
  }
  expect(fonts.some(f => f.includes('IBMPlexSans'))).toBe(true)
  expect(fonts.some(f => f.includes('IBMPlexSerif'))).toBe(true)
  expect(fonts.some(f => f.includes('BeVietnam'))).toBe(false)
  expect(toUnicode).toBeGreaterThanOrEqual(4)
}

test.each([sample, beta, { ...sample, stage: 'UNKNOWN' }])('PDF A4 nội bộ · $stage', async fixture => {
  const report = fixture as Report
  const doc = await PDFDocument.load(await makePdf(report), { updateMetadata: false })
  assertSpec6Geometry(doc)
  assertEmbeddedVietnameseFonts(doc)
  expect(doc.getPageCount()).toBeGreaterThan(2)
  const links = extractLinks(doc)
  const ids = profiles.full.sources.filter(id => report.stage === 'LIVE' || !['V', 'W'].includes(id))
  expect(links).toEqual(ids.map(id => policy.sources[id].url))
  assertInternalLinksAndOutlines(doc, report)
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
    assertEmbeddedVietnameseFonts(doc)
    assertInternalLinksAndOutlines(doc, res.report)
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
    assertInternalLinksAndOutlines(doc, res.report)
  }
})

test('Thẻ dài được ngắt trang, không thay đổi báo cáo gốc', async () => {
  const report = structuredClone(sample) as Report
  const first = report.findings.find(f => f.id === report.firstThree[0])!
  const original = await PDFDocument.load(await makePdf(report), { updateMetadata: false })
  first.note = 'Đối chiếu điều kiện thực tế và hồ sơ trước khi kết luận. '.repeat(250)
  const before = structuredClone(report)
  const long = await PDFDocument.load(await makePdf(report), { updateMetadata: false })
  expect(long.getPageCount()).toBeGreaterThan(original.getPageCount() + 1)
  expect(report).toEqual(before)
  assertSpec6Geometry(long)
  expect(extractAnnotations(long).filter(a => a.kind === 'goto').length).toBe(long.getPageCount() * 5 + buildReportDoc(report).priorities.length + buildReportDoc(report).open.length)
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
  const doc = await PDFDocument.load(bytes, { updateMetadata: false })
  assertSpec6Geometry(doc)
  assertInternalLinksAndOutlines(doc, t34)
})

test('PDF báo cáo mẫu có watermark trên mọi trang, báo cáo thật không có', async () => {
  expect(await ready).toBe(true)
  const report = sample as unknown as Report
  const marker = 'BÁO CÁO MẪU — KHÔNG PHẢI KẾT QUẢ CỦA ĐƠN VỊ'

  function decodeCMap(raw: string): Map<string, string> {
    const map = new Map<string, string>()
    for (const match of raw.matchAll(/<([0-9A-Fa-f]{4})>\s*<([0-9A-Fa-f]{4})>/g)) {
      const code = match[1].toUpperCase()
      const unit = parseInt(match[2], 16)
      map.set(code, String.fromCharCode(unit))
    }
    return map
  }

  function extractTexts(doc: PDFDocument): string[] {
    return doc.getPages().map(page => {
      const fontDict = page.node.Resources()?.lookup(PDFName.of('Font'), PDFDict)
      const fontMaps = new Map<string, Map<string, string>>()
      if (fontDict instanceof PDFDict) {
        for (const [name, ref] of fontDict.entries()) {
          const resolved = ref instanceof PDFRef ? doc.context.lookup(ref) : ref
          if (!(resolved instanceof PDFDict)) continue
          const toUnicode = resolved.get(PDFName.of('ToUnicode'))
          const obj = toUnicode instanceof PDFRef ? doc.context.lookup(toUnicode) : toUnicode
          if (!(obj instanceof PDFRawStream)) continue
          let raw = ''
          try { raw = inflateSync(obj.contents).toString('latin1') } catch { raw = Buffer.from(obj.contents).toString('latin1') }
          fontMaps.set(name.toString(), decodeCMap(raw))
        }
      }
      const contents = page.node.get(PDFName.of('Contents'))
      const refs: PDFRef[] = []
      if (contents instanceof PDFRef) refs.push(contents)
      else if (contents instanceof PDFArray) {
        for (const item of contents.asArray()) if (item instanceof PDFRef) refs.push(item)
      }
      const stream = refs.map(ref => {
        const obj = doc.context.lookup(ref)
        return obj instanceof PDFRawStream ? inflateSync(obj.contents).toString('latin1') : ''
      }).join('\n')
      let current = new Map<string, string>()
      let text = ''
      const tokenRe = /\/([^\s]+)\s+[\d.]+\s+Tf|<([0-9A-Fa-f]+)>\s*Tj/g
      for (const m of stream.matchAll(tokenRe)) {
        if (m[1]) current = fontMaps.get('/' + m[1]) ?? current
        else if (m[2]) {
          const hex = m[2].toUpperCase()
          for (let i = 0; i < hex.length; i += 4) text += current.get(hex.slice(i, i + 4)) ?? ''
        }
      }
      return text
    })
  }

  const sampleDoc = await PDFDocument.load(await makePdf(report, undefined, { sample: true }), { updateMetadata: false })
  const sampleTexts = extractTexts(sampleDoc)
  expect(sampleTexts.length).toBe(sampleDoc.getPageCount())
  for (const text of sampleTexts) expect(text).toContain(marker)

  const liveDoc = await PDFDocument.load(await makePdf(report), { updateMetadata: false })
  for (const text of extractTexts(liveDoc)) expect(text).not.toContain(marker)
})

test('exportControls giữ hợp đồng WEB06, thêm Word theo thứ tự PDF → Word → Markdown → In, preview cấu trúc và FR08 1 chạm', () => {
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
    expect(card.textContent).toContain('Lưu báo cáo')
    expect(card.textContent).toContain('tu-ra-soat-2026-12-18')
    expect(card.textContent).toContain('tu-ra-soat-2026-12-18.pdf')
    expect(card.textContent).toContain('tu-ra-soat-2026-12-18.docx')
    expect(card.textContent).toContain('tu-ra-soat-2026-12-18.md')
    expect(card.textContent).toContain('Cấu trúc tệp')
    expect(card.textContent).toContain('Tạo tại máy')
    expect(card.textContent).toContain('Xóa phiên trên web không xóa tệp đã lưu')
    const walk = (n: NodeStub, out: NodeStub[] = []): NodeStub[] => {
      out.push(n)
      for (const c of n.children) if (typeof c !== 'string') walk(c, out)
      return out
    }
    const nodes = walk(card)
    const statusEl = nodes.find(n => n.attrs.role === 'status')
    expect(statusEl).toBeDefined()
    const buttons = nodes.filter(n => n.tagName === 'BUTTON').map(n => n.textContent)
    expect(buttons).toEqual([
      'Tải PDF',
      '',
      'PDFPDF A4In ấn, gửi lãnh đạo & lưu hồ sơ.pdf',
      'DOCWordChỉnh sửa, thêm ghi chú nội bộ.docx',
      'MDMarkdownDán vào Notion, Docs, kho lưu trữ.md',
      'In',
    ])
    const toggleBtn = nodes.find(n => n.tagName === 'BUTTON' && n.attrs['aria-haspopup'] === 'menu')
    const menuEl = nodes.find(n => n.attrs.role === 'menu')
    expect(toggleBtn).toBeDefined()
    expect(menuEl?.hidden).toBe(true)
    const printBtn = nodes.find(n => n.tagName === 'BUTTON' && n.textContent === 'In')
    printBtn?.onclick?.()
    expect(printed).toBe(true)

    // Sample-mode export controls: sample filenames, labels, watermark wording.
    const sampleCard = exportControls(sample as Report, () => true, () => {}, undefined, { sample: true }) as unknown as NodeStub
    expect(sampleCard.textContent).toContain('bao-cao-mau-2026-12-18.pdf')
    expect(sampleCard.textContent).toContain('bao-cao-mau-2026-12-18.docx')
    expect(sampleCard.textContent).toContain('bao-cao-mau-2026-12-18.md')
    expect(sampleCard.textContent).toContain('Tải báo cáo mẫu (PDF)')
    expect(sampleCard.textContent).toContain('Tải báo cáo mẫu (Word)')
    expect(sampleCard.textContent).toContain('Tải báo cáo mẫu (Markdown)')
    expect(sampleCard.textContent).toContain('In báo cáo mẫu')
    expect(sampleCard.textContent).not.toContain('tu-ra-soat-2026-12-18')
    cancelExport()
  } finally {
    if (prevDoc === undefined) delete (globalThis as { document?: unknown }).document
    else (globalThis as { document: unknown }).document = prevDoc
    if (prevWin === undefined) delete (globalThis as { window?: unknown }).window
    else (globalThis as { window: unknown }).window = prevWin
  }
})

test('Hai mẫu PDF trong fixtures/ hợp lệ A4, có rail/link nội bộ và không chứa metadata định danh', async () => {
  const root = resolve(import.meta.dirname, '..')
  const t01Doc = await PDFDocument.load(readFileSync(resolve(root, 'fixtures/Bao-cao-mau.pdf')), { updateMetadata: false })
  const t101Doc = await PDFDocument.load(readFileSync(resolve(root, 'fixtures/Bao-cao-mau-T101.pdf')), { updateMetadata: false })
  assertSpec6Geometry(t01Doc)
  assertSpec6Geometry(t101Doc)
  assertEmbeddedVietnameseFonts(t01Doc)
  assertEmbeddedVietnameseFonts(t101Doc)
  assertInternalLinksAndOutlines(t01Doc, sample as unknown as Report)
  assertInternalLinksAndOutlines(t101Doc, beta as unknown as Report)
  expect(extractLinks(t01Doc)).toContain(policy.sources.V.url)
  expect(extractLinks(t101Doc)).not.toContain(policy.sources.V.url)
  expect(extractLinks(t101Doc)).not.toContain(policy.sources.W.url)
})

test('makeMarkdown xuất đầy đủ cấu trúc đồng bộ PDF, ẩn chế tài khi stage !== LIVE và không làm biến đổi report', async () => {
  expect(await ready).toBe(true)
  const before = structuredClone(sample)
  const liveMd = await makeMarkdown(sample as Report)
  expect(sample).toEqual(before)
  expect(liveMd).toContain('# Tuân thủ số · Toàn bộ hoạt động số của đơn vị')
  expect(liveMd).toContain('## Mục lục')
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

test('ADR-005 PDF xuất Hồ sơ vận hành tự khai hợp lệ A4, bảo toàn liên kết nội bộ và không sửa report', async () => {
  expect(await ready).toBe(true)
  const now = new Date(sample.generatedAt)
  const res = evaluate(fullCases.cases[0].answers as Answers, now, 'CONTENT', 'full')
  expect(res.mode).toBe('REPORT')
  if (res.mode !== 'REPORT') return
  const profile = buildOperationalProfile(hydrateChecklists(fullCases.cases[0].answers as Answers))
  expect(profile.groups.length).toBeGreaterThan(0)
  const before = structuredClone(res.report)
  const bytes = await makePdf(res.report, profile)
  expect(res.report).toEqual(before)
  expect(String.fromCharCode(...bytes.subarray(0, 5))).toBe('%PDF-')
  const doc = await PDFDocument.load(bytes, { updateMetadata: false })
  assertSpec6Geometry(doc)
  assertEmbeddedVietnameseFonts(doc)
  assertInternalLinksAndOutlines(doc, res.report)
})
