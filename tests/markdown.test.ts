import { expect, test } from 'vitest'
import fullCases from '../data/cases.json'
import coreCases from '../data/core-cases.json'
import sample from '../fixtures/report.T01.json'
import beta from '../fixtures/report.T101.json'
import { policy, ready } from '../web/src/gate'
import { makeMarkdown } from '../web/src/markdown'
import { buildReportDoc } from '../web/src/report-doc'
import { evaluate } from '../web/src/report'
import { buildOperationalProfile, hydrateChecklists } from '../web/src/operational-profile'
import type { Answers, Report } from '../web/src/types'

test('Markdown báo cáo mẫu có khối cảnh báo mẫu ở đầu, báo cáo thật không có', async () => {
  expect(await ready).toBe(true)
  const report = sample as unknown as Report
  const sampleMd = await makeMarkdown(report, undefined, { sample: true })
  expect(sampleMd).toContain('> [!WARNING]')
  expect(sampleMd).toContain('BÁO CÁO MẪU — KHÔNG PHẢI KẾT QUẢ CỦA ĐƠN VỊ')
  expect(sampleMd.indexOf('BÁO CÁO MẪU — KHÔNG PHẢI KẾT QUẢ CỦA ĐƠN VỊ')).toBeLessThan(sampleMd.indexOf('## Mục lục'))

  const liveMd = await makeMarkdown(report)
  expect(liveMd).not.toContain('BÁO CÁO MẪU — KHÔNG PHẢI KẾT QUẢ CỦA ĐƠN VỊ')
})

test('Markdown có mục lục anchor hợp lệ, phân cấp rõ và giữ toàn bộ nội dung theo report-doc', async () => {
  expect(await ready).toBe(true)
  const report = sample as unknown as Report
  const before = structuredClone(report)
  const md = await makeMarkdown(report)
  expect(report).toEqual(before)

  // TOC anchors exist at top and every link resolves to an explicit anchor.
  expect(md).toContain('## Mục lục')
  expect(md.indexOf('## Mục lục')).toBeLessThan(md.indexOf('## 1. Tổng quan kết quả'))
  for (const id of ['muc-1', 'muc-2', 'muc-3', 'muc-4', 'muc-5', 'muc-6']) {
    expect(md).toContain(`<a id="${id}"></a>`)
    expect(md).toContain(`](#${id})`)
  }
  const tocBlock = md.slice(md.indexOf('## Mục lục'), md.indexOf('## 1. Tổng quan kết quả'))
  const links = [...tocBlock.matchAll(/\]\(#([^)]+)\)/g)].map(m => m[1])
  expect(links.length).toBeGreaterThanOrEqual(6)
  for (const target of links) {
    expect(md).toContain(`<a id="${target}"></a>`)
  }

  const d = buildReportDoc(report)
  // Header, profile, diagnosis and 6 status counts table.
  expect(md).toContain(`# Tuân thủ số · ${d.flowLabel}`)
  expect(md).toContain(d.entityLabel)
  expect(md).toContain(d.stageLabel)
  expect(md).toContain(d.diagnosis)
  expect(md).toContain('| Trạng thái | Mã | Số lượng |')
  for (const status of ['GAP', 'REVIEW', 'UNKNOWN', 'OK', 'EXEMPT', 'NA']) {
    expect(md).toContain(`\`${status}\``)
  }
  for (const item of d.profileItems) {
    expect(md).toContain(item.value)
  }

  // Priorities table includes full action, owner and evidence (no truncation).
  expect(md).toContain(`## 2. ${d.priorityHeading}`)
  expect(md).toContain('| # | Mã | Tiêu chí | Trạng thái | Hướng xử lý | Chủ trì | Minh chứng |')
  for (const item of d.priorities) {
    expect(md).toContain(`\`${item.finding.id}\``)
    expect(md).toContain(item.action)
    expect(md).toContain(item.finding.owner)
    expect(md).toContain(item.finding.evidence)
  }

  // Problem map, unknown questions, role note (when present), all open findings.
  expect(md).toContain(`## 3. Vấn đề hệ thống & hướng xử lý`)
  for (const group of d.domainGroups) {
    expect(md).toContain(group.label)
    expect(md).toContain(group.summary)
  }
  for (const q of d.unknownQuestions) {
    expect(md).toContain(q.id)
    expect(md).toContain(q.title)
    expect(md).toContain(q.help)
  }
  if (d.roleNote) {
    expect(md).toContain(d.roleNote.title)
    expect(md).toContain(d.roleNote.body)
  }
  expect(md).toContain(`### Chi tiết từng tiêu chí (${d.open.length})`)
  for (const item of d.open) {
    const f = item.finding
    expect(md).toContain(`#### \`${f.id}\` · ${f.title}`)
    expect(md).toContain(f.why)
    expect(md).toContain(f.completion)
    expect(md).toContain(item.action)
    expect(md).toContain(item.cites)
    if (item.dossier) {
      for (const att of item.dossier.attachments) {
        expect(md).toContain(`- [ ] ${att}`)
      }
    }
    if (item.sanctionRef) {
      expect(md).toContain(`Điều khoản cần đối chiếu thêm · ${item.sanctionRef.source} ${item.sanctionRef.pin}`)
      expect(md).toContain(item.sanctionRef.guide)
    }
    if (f.note) expect(md).toContain(f.note)
  }

  // Remaining table, tips, sources and disclaimer.
  expect(md).toContain('## 4. Các tiêu chí còn lại')
  expect(md).toContain('| Mã | Tiêu chí | Trạng thái | Minh chứng & Căn cứ |')
  expect(md).toContain('## 5. Gợi ý vận hành')
  for (const tip of d.tips) {
    expect(md).toContain(tip.title)
    expect(md).toContain(tip.body)
  }
  expect(md).toContain('## 6. Văn bản đối chiếu')
  for (const src of d.sources) {
    expect(md).toContain(src.title)
    expect(md).toContain(`[${src.url}](${src.url})`)
  }
  expect(md).toContain(report.disclaimer)

  // All 49 criteria codes present, Vietnamese diacritics intact, no replacement glyphs.
  for (const f of report.findings) expect(md).toContain(f.id)
  expect(md).toContain('Chuyển xuyên biên giới')
  expect(md).toContain('Điều')
  expect(md).not.toContain('\uFFFD')
})

test('Markdown ẩn chế tài và nguồn V/W khi stage !== LIVE, giữ đủ 49/44 mã', async () => {
  expect(await ready).toBe(true)
  const md = await makeMarkdown(beta as unknown as Report)
  expect(md).not.toContain('Điều khoản cần đối chiếu thêm')
  expect(md).not.toContain(policy.sources.V.url)
  expect(md).not.toContain(policy.sources.W.url)
  for (const f of (beta as unknown as Report).findings) expect(md).toContain(f.id)

  const now = new Date((sample as unknown as Report).generatedAt)
  for (const edition of ['full', 'core'] as const) {
    const cases = edition === 'full' ? fullCases.cases : coreCases.cases
    const res = evaluate(cases[0].answers as Answers, now, 'CONTENT', edition)
    expect(res.mode).toBe('REPORT')
    if (res.mode !== 'REPORT') continue
    const doc = buildReportDoc(res.report)
    const out = await makeMarkdown(res.report)
    expect(res.report.findings.length).toBe(edition === 'full' ? 49 : 44)
    expect(out).toContain(doc.diagnosis)
    for (const f of res.report.findings) expect(out).toContain(f.id)
    // Priority external sanction & source policy follows buildReportDoc.
    for (const item of doc.open) {
      if (!item.sanctionRef && res.report.stage !== 'LIVE') {
        expect(out).not.toContain(policy.sources.V.url)
        expect(out).not.toContain(policy.sources.W.url)
      }
    }
  }
})

test('Markdown SC01 caution và checklist hồ sơ cho ca có sự cố', async () => {
  expect(await ready).toBe(true)
  const now = new Date((sample as unknown as Report).generatedAt)
  const res = evaluate(fullCases.cases[29].answers as Answers, now, 'CONTENT', 'core')
  expect(res.mode).toBe('REPORT')
  if (res.mode !== 'REPORT') return
  const md = await makeMarkdown(res.report)
  expect(md).toContain('> [!CAUTION]')
  expect(md).toContain('KHẨN · `SC01`')
  expect(md).toContain('## Mục lục')
})

test('ADR-005 Markdown xuất Hồ sơ vận hành tự khai tách biệt 49 nghĩa vụ khi có Phiếu nhận diện', async () => {
  expect(await ready).toBe(true)
  const answers = fullCases.cases[0].answers as Answers
  const res = evaluate(answers, new Date(sample.generatedAt), 'CONTENT', 'full')
  expect(res.mode).toBe('REPORT')
  if (res.mode !== 'REPORT') return
  const profile = buildOperationalProfile(hydrateChecklists(answers))
  const before = structuredClone(res.report)
  const md = await makeMarkdown(res.report, profile)
  expect(res.report).toEqual(before)
  expect(md).toContain('### Hồ sơ vận hành tự khai (từ Phiếu nhận diện thực tế)')
  for (const group of profile.groups) {
    expect(md).toContain(group.label)
    for (const item of group.items) expect(md).toContain(item)
  }
  // Existing legal conclusions remain intact and separate.
  for (const f of res.report.findings) expect(md).toContain(f.id)
  const noProfileMd = await makeMarkdown(res.report)
  expect(noProfileMd).not.toContain('Hồ sơ vận hành tự khai')
})
