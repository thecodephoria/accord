import { dossierLabel } from './guidance'
import fontkit from '@pdf-lib/fontkit'
import { PageSizes, PDFDocument, PDFString, rgb, type PDFPage } from 'pdf-lib'
import regular from './assets/fonts/BeVietnamPro-Regular.ttf?inline'
import semibold from './assets/fonts/BeVietnamPro-SemiBold.ttf?inline'
import { guidance, policy, profiles, ready } from './gate'
import { openFindings } from './report'
import type { Finding, Report, Status } from './types'

const [width, height] = PageSizes.A4
const margin = 45, top = 77, bottom = height - 77, span = width - 2 * margin
const ink = rgb(.08, .18, .22), muted = rgb(.26, .35, .39), green = rgb(0, .38, .33)
const mint = rgb(.90, .96, .94), line = rgb(.78, .85, .83), red = rgb(.62, .2, .08)

function action(f: Finding) {
  return f.status === 'UNKNOWN' ? 'Nếu xác minh còn thiếu, hãy đối chiếu hướng dẫn sau. ' + f.action : f.action
}

function cites(f: Finding) {
  return f.cites.map(c => c.source + ' ' + c.pin).join(' · ')
}

export async function makePdf(report: Report): Promise<Uint8Array> {
  if (!await ready || report.release !== policy.release) throw new Error('Không khớp phiên bản báo cáo')
  const doc = await PDFDocument.create({ updateMetadata: false })
  doc.registerFontkit(fontkit)
  const font = await doc.embedFont(regular)
  const bold = await doc.embedFont(semibold)
  const { findings, stage, entityKind, edition, counts } = report
  const labels = policy.statusLabels
  let page!: PDFPage, y = top

  function wrap(text: string, size = 10, limit = span, face = font) {
    const lines: string[] = []
    const space = face.widthOfTextAtSize(' ', size)
    for (const paragraph of text.normalize('NFC').replaceAll('∈', ' thuộc ').split(/\r?\n/)) {
      let row = ''
      let used = 0
      for (const word of paragraph.trim().split(/\s+/)) {
        const length = face.widthOfTextAtSize(word, size)
        if (row && used + space + length <= limit) {
          row += ' ' + word
          used += space + length
          continue
        }
        if (row) lines.push(row)
        if (length <= limit) {
          row = word
          used = length
          continue
        }
        // Long URLs can span lines without changing the link target.
        row = ''
        used = 0
        for (const char of word) {
          const advance = face.widthOfTextAtSize(char, size)
          if (used + advance > limit) {
            lines.push(row)
            row = ''
            used = 0
          }
          row += char
          used += advance
        }
      }
      lines.push(row)
    }
    return lines
  }

  function draw(text: string, x: number, at: number, size = 10, face = font, color = ink) {
    page.drawText(text, { x, y: height - at - size, size, font: face, color })
  }

  function rule(at: number) {
    page.drawLine({ start: { x: margin, y: height - at }, end: { x: width - margin, y: height - at }, thickness: .7, color: line })
  }

  function next(section: string) {
    page = doc.addPage(PageSizes.A4)
    y = top
    draw('TUÂN THỦ SỐ    /    ' + section, margin, margin, 10, bold, green)
    const label = report.release + '    /    ' + edition
    draw(label, width - margin - font.widthOfTextAtSize(label, 9), margin, 9, font, muted)
    rule(65)
  }

  function print(lines: string[], size = 10, leading = 14, face = font, color = ink, x = margin) {
    for (const text of lines) {
      draw(text, x, y, size, face, color)
      y += leading
    }
  }

  next('Tự đánh giá')
  const created = new Date(report.generatedAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })
  print([guidance.flows.find(flow => flow.id === report.flowKind)?.label ?? 'Hoạt động đang xét'], 20, 31, bold)
  print([created + ' (giờ Việt Nam)    ·    Mốc quy định ' + report.asOf + '    ·    ' + findings.length + ' tiêu chí'], 9, 21, font, muted)
  const incident = findings.find(f => f.id === 'SC01' && f.status === 'REVIEW')
  if (incident) {
    print(wrap('Khẩn · SC01 · ' + incident.action, 10, span, bold), 10, 14, bold, red)
    y += 6
  }
  print(wrap(guidance.entityLabels[entityKind] + '    /    ' + guidance.stageLabels[stage], 11, span, bold), 11, 18, bold, green)
  print(wrap(report.profile.filter(s => !/^(Tư cách chủ thể|Giai đoạn sản phẩm):/.test(s)).join('   ·   ')))
  y += 12
  page.drawRectangle({ x: margin, y: height - y - 64, width: span, height: 64, color: mint })
  const statuses: Status[] = ['GAP', 'UNKNOWN', 'REVIEW', 'OK', 'EXEMPT', 'NA']
  statuses.forEach((status, i) => {
    const x = margin + 10 + i % 3 * span / 3, at = y + 6 + Math.floor(i / 3) * 28
    draw(String(counts[status]), x, at, 15, bold, green)
    draw(labels[status], x + 25, at + 4, 10)
  })
  y += 78

  const limits = wrap('Chưa xét · ' + guidance.excludedFromPhase1.join(' ') +
    (edition === 'core' ? ' ' + profiles.core.disclosure : ''), 9)
  const disclaimer = wrap(report.disclaimer, 9)
  const note = stage === 'LIVE' ? [] : wrap(guidance.preBetaSanctionNote, 9)
  const limitTop = bottom - (limits.length + disclaimer.length + note.length) * 12 - 18
  const priorities = report.firstThree.slice(0, 3).map(id => findings.find(f => f.id === id)!)
  if (priorities.length) {
    print([guidance.priorityHeadings[stage]], 14, 21, bold)
    print(['Thứ tự gợi ý của công cụ, không ấn định thời hạn pháp luật.'], 9, 18, font, muted)
    const items = priorities.map(f => ({
      owner: f.owner,
      title: wrap(f.id + '  ·  ' + f.title, 10, span, bold),
      body: wrap(action(f)),
      proof: wrap('Chủ trì · ' + f.owner + '     /     Minh chứng · ' + f.evidence, 9),
    }))
    const full = items.reduce((h, i) => h + (i.title.length + i.body.length) * 14 + i.proof.length * 12 + 8, y) <= limitTop
    for (const item of items) {
      print(item.title, 10, 14, bold, green)
      if (full) print(item.body)
      print(full ? item.proof : ['Chủ trì · ' + item.owner + ' / Xem hướng dẫn và minh chứng ở phần chi tiết.'], 9, 12, font, muted)
      y += 8
    }
  } else if (counts.NA === findings.length) {
    print(wrap('Lượt này chưa xác định được tiêu chí phù hợp. Hãy kiểm tra lại phạm vi hoặc thử một hoạt động khác.'))
  }
  if (y > limitTop) throw new Error('Nội dung tóm tắt vượt quá một trang')
  y = limitTop
  rule(y)
  y += 8
  print(note, 9, 12, font, green)
  print(limits, 9, 12, font, muted)
  y += 8
  print(disclaimer, 9, 12)

  const open = openFindings(findings)
  const role = guidance.smallTeamRoleNote
  if (open.length || role.appliesToEntities.includes(entityKind)) next('Chi tiết đánh giá')
  if (role.appliesToEntities.includes(entityKind)) {
    print([role.title], 11, 19, bold, green)
    print(wrap(role.body))
    y += 16
  }
  for (const f of open) {
    const paragraphs = ['Vì sao · ' + f.why, 'Việc tiếp theo · ' + action(f), 'Chủ trì · ' + f.owner,
      'Minh chứng · ' + f.evidence, 'Hoàn thành khi · ' + f.completion, 'Căn cứ · ' + cites(f)]
    const ref = f.reference
    if (stage === 'LIVE' && ref && report.sanctionRefs.includes(f.id))
      paragraphs.push('Điều khoản cần đối chiếu thêm · ' + ref.source + ' ' + ref.pin + ' · ' + ref.guide)
    const d = f.dossier
    if (d) paragraphs.push(d.kind + ' · ' + dossierLabel(f) + ' ' + d.trigger, ...d.attachments.map(a => '• ' + a), d.pins.join(' · '))
    paragraphs.push('Lưu ý · ' + f.note)
    const blocks = paragraphs.map(p => wrap(p))
    const heading = wrap(f.id + '  /  ' + f.title, 12, span - 20, bold)
    const headHeight = heading.length * 17 + 32
    const cardHeight = blocks.reduce((h, b) => h + b.length * 14 + 5, headHeight)
    if (y > top && y + cardHeight > bottom) next('Chi tiết đánh giá')
    function title(continued: boolean) {
      if (continued) next('Chi tiết đánh giá')
      page.drawRectangle({ x: margin, y: height - y - headHeight + 7, width: span, height: headHeight - 7, color: mint })
      y += 5
      print(heading, 12, 17, bold, ink, margin + 10)
      print([labels[f.status] + (continued ? '  /  tiếp theo' : '')], 10, 21, bold, green, margin + 10)
      y += 6
    }
    title(false)
    const capacity = Math.floor((bottom - top - headHeight) / 14)
    for (const block of blocks) {
      if (block.length <= capacity && y + block.length * 14 > bottom) title(true)
      for (const text of block) {
        if (y + 14 > bottom) title(true)
        draw(text, margin, y)
        y += 14
      }
      y += 5
    }
    y += 12
  }

  function table(section: string, column: string, rows: { id: string, title: string, detail: string, url?: string }[]) {
    if (!rows.length) return
    next(section)
    const col = margin + 58
    function header() {
      draw('Mã', margin, y, 10, bold, green)
      draw(column, col, y, 10, bold, green)
      rule(y + 18)
      y += 24
    }
    header()
    for (const row of rows) {
      const title = wrap(row.title, 10, span - 58, bold)
      const detail = wrap(row.detail, 9, span - 58)
      const rowHeight = title.length * 14 + detail.length * 12 + 12
      if (rowHeight > bottom - top - 24) throw new Error('Dòng bảng quá dài')
      if (y + rowHeight > bottom) {
        next(section)
        header()
      }
      draw(row.id, margin, y, 10, bold, green)
      print(title, 10, 14, bold, ink, col)
      if (row.url) {
        page.node.addAnnot(doc.context.register(doc.context.obj({
          Type: 'Annot', Subtype: 'Link', Border: [0, 0, 0],
          Rect: [col, height - y - detail.length * 12, width - margin, height - y],
          A: { Type: 'Action', S: 'URI', URI: PDFString.of(row.url) },
        })))
      }
      print(detail, 9, 12, font, row.url ? green : muted, col)
      rule(y + 3)
      y += 12
    }
  }

  table('Các tiêu chí còn lại', 'Tiêu chí và trạng thái    /    Căn cứ', findings.filter(f => !open.includes(f)).map(f => ({
    id: f.id, title: f.title + '  ·  ' + labels[f.status],
    detail: (f.dossier ? [dossierLabel(f), f.dossier.kind, f.dossier.trigger,
      ...f.dossier.attachments, ...f.dossier.pins].join(' · ') + '   /   ' : '') +
      (f.status === 'OK' ? 'Giữ minh chứng · ' + f.evidence + '   /   ' : '') + cites(f),
  })))
  table('Gợi ý vận hành', 'Các tiêu chí liên quan', guidance.operationalTips.flatMap(tip => {
    const ids = open.filter(f => f.tipIds.includes(tip.id)).map(f => f.id)
    return ids.length ? [{ id: 'Gợi ý', title: tip.title + ' · ' + ids.join(', '), detail: tip.body }] : []
  }))
  const profile = profiles[edition]
  const sources = stage === 'LIVE' ? profile.sources : profile.criteriaSources
  table('Văn bản đối chiếu', 'Tên văn bản    /    Liên kết mở trang bên ngoài', sources.map(id => {
    const { title, url } = policy.sources[id]
    return { id, title, url, detail: url }
  }))

  const pages = doc.getPages()
  pages.forEach((p, i) => {
    page = p
    rule(height - 65)
    draw('Tự đánh giá    /    ' + guidance.stageLabels[stage], margin, height - 60, 9, font, muted)
    draw('Trang ' + (i + 1) + ' / ' + pages.length, width - margin - 70, height - 60, 9, bold, green)
  })
  return doc.save()
}
