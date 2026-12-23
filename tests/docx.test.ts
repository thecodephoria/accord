import { expect, test } from 'vitest'
import coreCases from '../data/core-cases.json'
import fullCases from '../data/cases.json'
import sample from '../fixtures/report.T01.json'
import beta from '../fixtures/report.T101.json'
import { policy, ready } from '../web/src/gate'
import { makeDocx } from '../web/src/docx'
import { buildReportDoc } from '../web/src/report-doc'
import { evaluate } from '../web/src/report'
import { buildOperationalProfile, hydrateChecklists } from '../web/src/operational-profile'
import type { Answers, Report } from '../web/src/types'
import { readZip, xmlText, zipText } from './zip-helper'

function decodeEntities(text: string): string {
  return text
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&apos;', "'")
}

function paragraphEntries(documentXml: string): { style?: string; text: string }[] {
  return [...documentXml.matchAll(/<w:p\b[\s\S]*?<\/w:p>/g)].map(match => {
    const xml = match[0]
    const style = xml.match(/<w:pStyle w:val="([^"]+)"\/>/)?.[1]
    return { style, text: xmlText(xml) }
  })
}

function externalTargets(relsXml: string): string[] {
  return [...relsXml.matchAll(/<Relationship\b[^>]*Target="([^"]+)"[^>]*TargetMode="External"[^>]*\/>/g)].map(m =>
    decodeEntities(m[1]),
  )
}

async function docxParts(report: Report) {
  const blob = await makeDocx(report)
  expect(blob.type).toContain('wordprocessingml')
  const bytes = new Uint8Array(await blob.arrayBuffer())
  expect(String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3])).toBe('PK\u0003\u0004')
  const zip = readZip(bytes)
  expect(zip.has('[Content_Types].xml')).toBe(true)
  const documentXml = zipText(zip, 'word/document.xml')
  const stylesXml = zipText(zip, 'word/styles.xml')
  const relsXml = zipText(zip, 'word/_rels/document.xml.rels')
  const coreXml = zipText(zip, 'docProps/core.xml')
  const footerXml = zipText(zip, 'word/footer1.xml')
  const headerXml = zipText(zip, 'word/header1.xml')
  const fontTableXml = zipText(zip, 'word/fontTable.xml')
  return { zip, bytes, documentXml, stylesXml, relsXml, coreXml, footerXml, headerXml, fontTableXml }
}

test('DOCX báo cáo mẫu có watermark trong header1 (lặp mọi trang) và thân văn bản, báo cáo thật không có', async () => {
  expect(await ready).toBe(true)
  const report = sample as unknown as Report
  const blob = await makeDocx(report, undefined, { sample: true })
  const bytes = new Uint8Array(await blob.arrayBuffer())
  const zip = readZip(bytes)
  const headerXml = zipText(zip, 'word/header1.xml')
  const documentXml = zipText(zip, 'word/document.xml')
  const coreXml = zipText(zip, 'docProps/core.xml')
  const marker = 'BÁO CÁO MẪU — KHÔNG PHẢI KẾT QUẢ CỦA ĐƠN VỊ'
  expect(decodeEntities(xmlText(headerXml))).toContain(marker)
  expect(decodeEntities(xmlText(documentXml))).toContain(marker)
  expect(coreXml).toContain('Báo cáo mẫu')

  const live = await docxParts(report)
  expect(decodeEntities(xmlText(live.headerXml))).not.toContain(marker)
  expect(decodeEntities(xmlText(live.documentXml))).not.toContain(marker)
})

test('DOCX là ZIP hợp lệ, A4 lề >= 15 mm, ngôn ngữ vi-VN và Heading 1/2/3 đúng outline level', async () => {
  expect(await ready).toBe(true)
  const report = sample as unknown as Report
  const before = structuredClone(report)
  const { zip, documentXml, stylesXml, fontTableXml } = await docxParts(report)
  expect(report).toEqual(before)

  const pgSz = documentXml.match(/<w:pgSz\b([^>]*)\/>/)?.[1] ?? ''
  expect(pgSz).toMatch(/w:w="11906"/)
  expect(pgSz).toMatch(/w:h="16838"/)
  const pgMar = documentXml.match(/<w:pgMar\b([^>]*)\/>/)?.[1] ?? ''
  for (const side of ['top', 'right', 'bottom', 'left']) {
    const value = Number(pgMar.match(new RegExp(`w:${side}="(\\d+)"`))?.[1])
    expect(value, `margin ${side}`).toBeGreaterThanOrEqual(851)
  }

  expect(stylesXml).toContain('w:lang w:val="vi-VN"')
  expect(stylesXml).toContain('IBM Plex Sans')
  expect(stylesXml).toContain('IBM Plex Serif')
  expect(stylesXml).toContain('w:lineRule="atLeast"')
  expect(stylesXml).toContain('w:line="326"')
  expect(stylesXml).toContain('w:after="140"')
  expect(documentXml).toContain('w:lang w:val="vi-VN"')
  expect(documentXml).toContain('w:lineRule="atLeast"')
  expect(documentXml).toContain('w:top w:type="dxa" w:w="110"')
  expect(documentXml).toContain('w:bottom w:type="dxa" w:w="110"')
  expect(documentXml).toContain('w:line="270"')
  expect(documentXml).toContain('w:line="280"')
  expect(documentXml).toContain('<w:cantSplit/>')
  expect(documentXml).not.toContain('<w:i/>')

  expect(fontTableXml).toContain('w:name="IBM Plex Sans"')
  expect(fontTableXml).toContain('w:name="IBM Plex Serif"')
  expect(fontTableXml).toContain('<w:embedRegular')
  expect(fontTableXml).toContain('<w:embedBold')
  expect(fontTableXml).not.toContain('SemiBold')
  for (const fontPath of ['word/fonts/font1.odttf', 'word/fonts/font2.odttf', 'word/fonts/font3.odttf']) {
    const entry = zip.get(fontPath)
    expect(entry, fontPath).toBeDefined()
    expect(entry!.byteLength, fontPath).toBeGreaterThan(10_000)
  }

  for (const [name, level] of [['Heading1', '0'], ['Heading2', '1'], ['Heading3', '2']] as const) {
    const styleMatch = stylesXml.match(new RegExp(`<w:style\\b[^>]*w:styleId="${name}"[\\s\\S]*?</w:style>`))
    expect(styleMatch, `style ${name}`).toBeTruthy()
    expect(styleMatch![0]).toContain(`<w:outlineLvl w:val="${level}"/>`)
    expect(styleMatch![0]).toContain('<w:name w:val="Heading ')
  }

  const paragraphs = paragraphEntries(documentXml)
  const h1 = paragraphs.filter(p => p.style === 'Heading1').map(p => p.text)
  expect(h1).toEqual(['Tổng quan', 'Việc nên ưu tiên', 'Bản đồ vấn đề', 'Chi tiết tiêu chí', 'Phụ lục & căn cứ'])
  const h2 = paragraphs.filter(p => p.style === 'Heading2').map(p => p.text)
  const h3 = paragraphs.filter(p => p.style === 'Heading3').map(p => p.text)
  const d = buildReportDoc(report)
  for (const item of d.open) {
    expect(h2.some(t => t.startsWith(`${item.finding.id} — `))).toBe(true)
  }
  expect(h2).toContain('Các tiêu chí còn lại')
  expect(h3.length).toBeGreaterThan(0)
  expect(h3).toContain('Vì sao')
  expect(h3).toContain('Hoàn thành khi')
})

test('DOCX không có TOC field/khối mục lục, đủ nội dung 49 mã, bookmark + link nội bộ + link nguồn + checklist', async () => {
  expect(await ready).toBe(true)
  const report = sample as unknown as Report
  const d = buildReportDoc(report)
  const { documentXml, relsXml, headerXml, footerXml, coreXml } = await docxParts(report)

  // No TOC field or visible table of contents.
  expect(documentXml).not.toMatch(/instrText[^>]*>[^<]*\bTOC\b/)
  expect(documentXml).not.toContain('Mục lục')
  expect(documentXml).not.toContain('TOC \\')
  expect(paragraphEntries(documentXml)[0].style).toBe('Title')

  const text = xmlText(documentXml)
  const flat = decodeEntities(text)
  // Core content.
  expect(flat).toContain(d.flowLabel)
  expect(flat).toContain(d.entityLabel)
  expect(flat).toContain(d.stageLabel)
  expect(flat).toContain(report.asOf)
  expect(flat).toContain(report.release)
  expect(flat).toContain(d.editionLabel)
  expect(flat).toContain(d.diagnosis)
  for (const item of d.profileItems) expect(flat).toContain(item.key)
  for (const item of d.profileItems) expect(flat).toContain(item.value)
  for (const status of ['GAP', 'REVIEW', 'UNKNOWN', 'OK', 'EXEMPT', 'NA']) expect(flat).toContain(status)
  for (const item of d.priorities) {
    expect(flat).toContain(item.finding.id)
    expect(flat).toContain(item.finding.title)
    expect(flat).toContain(item.action)
    expect(flat).toContain(item.finding.owner)
    expect(flat).toContain(item.finding.evidence)
  }
  for (const group of d.domainGroups) {
    expect(flat).toContain(group.label)
    expect(flat).toContain(group.summary)
  }
  for (const q of d.unknownQuestions) {
    expect(flat).toContain(q.id)
    expect(flat).toContain(q.title)
    expect(flat).toContain(q.help)
  }
  for (const item of d.open) {
    const f = item.finding
    expect(flat).toContain(`${f.id} — ${f.title}`)
    expect(flat).toContain(f.why)
    expect(flat).toContain(item.action)
    expect(flat).toContain(f.evidence)
    expect(flat).toContain(f.completion)
    expect(flat).toContain(item.cites)
    if (item.dossier) {
      expect(flat).toContain(item.dossier.kind)
      expect(flat).toContain(`${item.dossier.lead} ${item.dossier.trigger}`)
      for (const att of item.dossier.attachments) expect(flat).toContain(`☐ ${att}`)
      expect(flat).toContain(`Căn cứ hồ sơ: ${item.dossier.pins}`)
    }
    if (item.sanctionRef) {
      expect(flat).toContain('Đối chiếu chế tài')
      expect(flat).toContain(`${item.sanctionRef.source} ${item.sanctionRef.pin}`)
      expect(flat).toContain(item.sanctionRef.guide)
    }
    if (f.note) expect(flat).toContain(f.note)
  }
  for (const item of d.remaining) {
    expect(flat).toContain(item.finding.id)
    expect(flat).toContain(item.finding.title)
  }
  for (const tip of d.tips) {
    expect(flat).toContain(tip.title)
    expect(flat).toContain(tip.body)
  }
  for (const src of d.sources) {
    expect(flat).toContain(src.title)
  }
  expect(flat).toContain(report.disclaimer)
  for (const f of report.findings) expect(flat).toContain(f.id)
  expect(flat).toContain('Chuyển xuyên biên giới')
  expect(flat).not.toContain('\uFFFD')

  // Bookmark + internal hyperlink consistency.
  const bookmarkNames = [...documentXml.matchAll(/<w:bookmarkStart\b[^>]*w:name="([^"]+)"/g)].map(m => m[1])
  const bookmarkIds = [...documentXml.matchAll(/<w:bookmarkStart\b[^>]*w:id="(\d+)"/g)].map(m => m[1])
  const bookmarkEndIds = [...documentXml.matchAll(/<w:bookmarkEnd\b[^>]*w:id="(\d+)"/g)].map(m => m[1])
  expect(new Set(bookmarkNames).size).toBe(bookmarkNames.length)
  expect(bookmarkEndIds.sort()).toEqual(bookmarkIds.sort())
  const anchors = [...documentXml.matchAll(/w:anchor="([^"]+)"/g)].map(m => m[1])
  expect(anchors.length).toBeGreaterThanOrEqual(d.open.length + d.priorities.length)
  for (const anchor of anchors) expect(bookmarkNames).toContain(anchor)
  for (const item of d.open) expect(bookmarkNames).toContain(`finding-${item.finding.id}`)

  // External source links match buildReportDoc and use External relationships.
  const targets = externalTargets(relsXml)
  expect(targets.sort()).toEqual(d.sources.map(s => s.url).sort())
  expect(documentXml).toContain('r:id="rId')
  expect(relsXml).toContain('TargetMode="External"')

  // Header/footer with Word page number fields.
  expect(headerXml).toContain(d.flowLabel)
  expect([...footerXml.matchAll(/<w:instrText[^>]*>([^<]*)<\/w:instrText>/g)].map(m => m[1].trim())).toEqual(
    expect.arrayContaining(['PAGE', 'NUMPAGES']),
  )
  expect(xmlText(footerXml)).toContain('Tuân thủ số')

  // Neutral core properties, no personal author identity.
  expect(coreXml).toContain('<dc:creator>Tuân thủ số</dc:creator>')
  expect(coreXml).toContain('<cp:lastModifiedBy>Tuân thủ số</cp:lastModifiedBy>')
  expect(coreXml).not.toMatch(/Mạnh Nguyễn|manhnv|@[^<]+\.[a-z]{2,}/i)
})

test('DOCX ẩn chế tài V/W và hiển thị role note cho ca non-LIVE, vẫn đủ 49 mã', async () => {
  expect(await ready).toBe(true)
  const report = beta as unknown as Report
  const d = buildReportDoc(report)
  expect(d.roleNote).toBeTruthy()
  const { documentXml, relsXml } = await docxParts(report)
  const flat = decodeEntities(xmlText(documentXml))
  expect(flat).not.toContain('Đối chiếu chế tài')
  expect(flat).not.toContain('Điều khoản cần đối chiếu thêm')
  const targets = externalTargets(relsXml)
  expect(targets).not.toContain(policy.sources.V.url)
  expect(targets).not.toContain(policy.sources.W.url)
  expect(flat).toContain(d.roleNote!.title)
  expect(flat).toContain(d.roleNote!.body)
  for (const f of report.findings) expect(flat).toContain(f.id)
  expect(flat).not.toContain('\uFFFD')
})

test('DOCX tôn trọng cấu hình core 44 mã, full 49 mã và không mutate report', async () => {
  expect(await ready).toBe(true)
  const now = new Date((sample as unknown as Report).generatedAt)
  for (const edition of ['full', 'core'] as const) {
    const cases = edition === 'full' ? fullCases.cases : coreCases.cases
    const res = evaluate(cases[0].answers as Answers, now, 'CONTENT', edition)
    expect(res.mode).toBe('REPORT')
    if (res.mode !== 'REPORT') continue
    expect(res.report.findings.length).toBe(edition === 'full' ? 49 : 44)
    const before = structuredClone(res.report)
    const { documentXml } = await docxParts(res.report)
    expect(res.report).toEqual(before)
    const flat = decodeEntities(xmlText(documentXml))
    for (const f of res.report.findings) expect(flat).toContain(f.id)
    for (const item of buildReportDoc(res.report).open) expect(item.action)
  }
})

test('ADR-005 DOCX xuất Hồ sơ vận hành tự khai từ 4 Phiếu nhận diện, không sửa report', async () => {
  expect(await ready).toBe(true)
  const now = new Date(sample.generatedAt)
  const res = evaluate(fullCases.cases[0].answers as Answers, now, 'CONTENT', 'full')
  expect(res.mode).toBe('REPORT')
  if (res.mode !== 'REPORT') return
  const profile = buildOperationalProfile(hydrateChecklists(fullCases.cases[0].answers as Answers))
  const before = structuredClone(res.report)
  const blob = await makeDocx(res.report, profile)
  expect(res.report).toEqual(before)
  const bytes = new Uint8Array(await blob.arrayBuffer())
  const zip = readZip(bytes)
  const documentXml = zipText(zip, 'word/document.xml')
  const flat = decodeEntities(xmlText(documentXml))
  expect(flat).toContain('Hồ sơ vận hành tự khai (từ Phiếu nhận diện thực tế)')
  for (const group of profile.groups) {
    expect(flat).toContain(group.label)
    for (const item of group.items) expect(flat).toContain(item)
  }
  for (const f of res.report.findings) expect(flat).toContain(f.id)
})
