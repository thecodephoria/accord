import { dossierLabel } from './guidance'
import fontkit from '@pdf-lib/fontkit'
import { PageSizes, PDFDocument, PDFString, rgb, type PDFPage, type RGB } from 'pdf-lib'
import regular from './assets/fonts/BeVietnamPro-Regular.ttf?inline'
import semibold from './assets/fonts/BeVietnamPro-SemiBold.ttf?inline'
import { guidance, policy, profiles, ready } from './gate'
import { openFindings } from './report'
import type { Finding, Report, Status } from './types'

const [width, height] = PageSizes.A4
// Margins >= 15 mm (42.52 pt): top/side 45 pt (~15.9 mm), bottom footer baseline at 48 pt (~16.9 mm).
const margin = 45
const top = 76
const bottom = height - 74
const span = width - 2 * margin

const ink = rgb(0.043, 0.082, 0.149)
const inkSecondary = rgb(0.2, 0.255, 0.333)
const muted = rgb(0.278, 0.333, 0.412)
const indigo = rgb(0.106, 0.231, 0.784)
const canvasTint = rgb(0.961, 0.969, 0.98)
const white = rgb(1, 1, 1)
const line = rgb(0.835, 0.871, 0.914)

interface StatusPalette {
  ink: RGB
  bg: RGB
  border: RGB
  symbol: string
}

const STATUS_STYLE: Record<Status, StatusPalette> = {
  GAP: {
    ink: rgb(0.604, 0.106, 0.106),
    bg: rgb(0.996, 0.945, 0.945),
    border: rgb(0.937, 0.753, 0.753),
    symbol: '[!]',
  },
  REVIEW: {
    ink: rgb(0.541, 0.294, 0.031),
    bg: rgb(1, 0.969, 0.902),
    border: rgb(0.929, 0.816, 0.584),
    symbol: '[~]',
  },
  UNKNOWN: {
    ink: rgb(0.337, 0.196, 0.541),
    bg: rgb(0.957, 0.937, 0.988),
    border: rgb(0.831, 0.765, 0.933),
    symbol: '[?]',
  },
  OK: {
    ink: rgb(0.043, 0.42, 0.322),
    bg: rgb(0.918, 0.969, 0.949),
    border: rgb(0.655, 0.859, 0.792),
    symbol: '[+]',
  },
  EXEMPT: {
    ink: rgb(0.118, 0.302, 0.471),
    bg: rgb(0.929, 0.957, 0.984),
    border: rgb(0.722, 0.82, 0.918),
    symbol: '[-]',
  },
  NA: {
    ink: rgb(0.278, 0.333, 0.412),
    bg: rgb(0.945, 0.961, 0.976),
    border: rgb(0.796, 0.835, 0.882),
    symbol: '[·]',
  },
}

function cleanText(text: string): string {
  return text.normalize('NFC').replaceAll('∈', ' thuộc ').replaceAll('→', '->')
}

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
  let page!: PDFPage
  let y = top

  function wrap(text: string, size = 10, limit = span, face = font, firstLineOffset = 0): string[] {
    const lines: string[] = []
    const space = face.widthOfTextAtSize(' ', size)
    for (const [pIdx, paragraph] of cleanText(text).split(/\r?\n/).entries()) {
      let row = ''
      let used = 0
      const lineLimit = () => (pIdx === 0 && lines.length === 0 ? Math.max(40, limit - firstLineOffset) : limit)
      for (const word of paragraph.trim().split(/\s+/)) {
        if (!word) continue
        const length = face.widthOfTextAtSize(word, size)
        const maxW = lineLimit()
        if (row && used + space + length <= maxW) {
          row += ' ' + word
          used += space + length
          continue
        }
        if (row) lines.push(row)
        const nextMax = lineLimit()
        if (length <= nextMax) {
          row = word
          used = length
          continue
        }
        // Long URLs can span lines without changing the link target.
        row = ''
        used = 0
        for (const char of word) {
          const advance = face.widthOfTextAtSize(char, size)
          const charMax = lineLimit()
          if (used + advance > charMax && row) {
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
    if (!text) return
    page.drawText(cleanText(text), { x, y: height - at - size, size, font: face, color })
  }

  function rule(at: number, color = line, thickness = 0.7) {
    page.drawLine({
      start: { x: margin, y: height - at },
      end: { x: width - margin, y: height - at },
      thickness,
      color,
    })
  }

  function box(x: number, at: number, w: number, h: number, fill?: RGB, border?: RGB, leftAccent?: RGB) {
    page.drawRectangle({
      x,
      y: height - at - h,
      width: w,
      height: h,
      color: fill,
      borderColor: border,
      borderWidth: border ? 0.75 : 0,
    })
    if (leftAccent) {
      page.drawRectangle({
        x,
        y: height - at - h,
        width: 3.5,
        height: h,
        color: leftAccent,
      })
    }
  }

  function next(section: string) {
    page = doc.addPage(PageSizes.A4)
    y = top
    draw('TUÂN THỦ SỐ   /   ' + section, margin, margin, 9.5, bold, indigo)
    const label = report.release + '   ·   ' + edition
    draw(label, width - margin - font.widthOfTextAtSize(label, 8.5), margin + 0.5, 8.5, font, muted)
    rule(64)
  }

  function print(lines: string[], size = 10, leading = 14, face = font, color = ink, x = margin) {
    for (const text of lines) {
      draw(text, x, y, size, face, color)
      y += leading
    }
  }

  // =========================================================
  // TRANG 1 — Tổng quan quyết định
  // =========================================================
  next('Tự đánh giá')
  const created = new Date(report.generatedAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })
  const editionLabel = edition === 'core' ? 'Cấu hình lõi (core)' : 'Cấu hình đầy đủ (full)'

  draw('BÁO CÁO TỰ ĐÁNH GIÁ', margin, y, 8.5, bold, indigo)
  y += 14

  const flowHeading = wrap(
    guidance.flows.find(flow => flow.id === report.flowKind)?.label ?? 'Hoạt động đang xét',
    18,
    span,
    bold,
  )
  print(flowHeading, 18, 24, bold, ink)
  y += 2

  print(
    [created + ' (giờ Việt Nam)   ·   Mốc ' + report.asOf + '   ·   ' + editionLabel + ' · ' + findings.length + ' tiêu chí'],
    8.5,
    14,
    font,
    muted,
  )
  y += 4

  const contextBanner = `${guidance.entityLabels[entityKind]}   ·   ${guidance.stageLabels[stage]}`
  const contextLines = wrap(contextBanner, 10, span - 18, bold)
  const contextH = contextLines.length * 14 + 10
  box(margin, y, span, contextH, canvasTint, line, indigo)
  y += 5
  print(contextLines, 10, 14, bold, ink, margin + 10)
  y += 9

  const profileDetail = report.profile.filter(s => !/^(Tư cách chủ thể|Giai đoạn sản phẩm):/.test(s)).join('   ·   ')
  if (profileDetail) {
    print(wrap(profileDetail, 10, span, font), 10, 14, font, inkSecondary)
    y += 8
  }

  const incident = findings.find(f => f.id === 'SC01' && (f.status === 'REVIEW' || f.status === 'GAP'))
  if (incident) {
    const scTitle = `[!] KHẨN · SC01 · ${incident.title}`
    const scTitleLines = wrap(scTitle, 10.5, span - 20, bold)
    const scBodyLines = wrap(incident.action, 10, span - 20, font)
    const scH = scTitleLines.length * 14 + scBodyLines.length * 13.5 + 14
    const gapPal = STATUS_STYLE.GAP
    box(margin, y, span, scH, gapPal.bg, gapPal.border, gapPal.ink)
    y += 7
    print(scTitleLines, 10.5, 14, bold, gapPal.ink, margin + 11)
    print(scBodyLines, 10, 13.5, font, ink, margin + 11)
    y += 14
  }

  // 6 ô số liệu phân màu theo mức độ + ký hiệu + nhãn
  const statuses: Status[] = ['GAP', 'REVIEW', 'UNKNOWN', 'OK', 'EXEMPT', 'NA']
  const colGap = 7
  const rowGap = 7
  const cardW = (span - colGap * 2) / 3
  const cardH = 44
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const status = statuses[row * 3 + col]
      const pal = STATUS_STYLE[status]
      const cx = margin + col * (cardW + colGap)
      const cy = y + row * (cardH + rowGap)
      box(cx, cy, cardW, cardH, pal.bg, pal.border)
      draw(String(counts[status]), cx + 9, cy + 6, 14, bold, pal.ink)
      const symW = bold.widthOfTextAtSize(pal.symbol, 8.5)
      draw(pal.symbol, cx + cardW - 9 - symW, cy + 8, 8.5, bold, pal.ink)
      const labelLines = wrap(labels[status], 8.5, cardW - 18, bold)
      draw(labelLines[0] ?? labels[status], cx + 9, cy + 26, 8.5, bold, pal.ink)
    }
  }
  y += cardH * 2 + rowGap + 14

  // Khối chân trang 1 (PRE_BETA note + phạm vi chưa xét + miễn trừ trách nhiệm)
  const limits = wrap(
    'Chưa xét · ' + guidance.excludedFromPhase1.join(' ') + (edition === 'core' ? ' ' + profiles.core.disclosure : ''),
    8.5,
    span - 16,
  )
  const disclaimer = wrap(report.disclaimer, 8.5, span - 16)
  const note = stage === 'LIVE' ? [] : wrap(guidance.preBetaSanctionNote, 8.5, span - 16, bold)
  const footerBoxH = (note.length + limits.length + disclaimer.length) * 11.5 + (note.length ? 22 : 16)
  const limitTop = bottom - footerBoxH - 4

  // Khối 3 việc ưu tiên (firstThree)
  const priorities = report.firstThree.slice(0, 3).map(id => findings.find(f => f.id === id)!)
  if (priorities.length) {
    draw(guidance.priorityHeadings[stage], margin, y, 12.5, bold, ink)
    y += 17
    draw('Thứ tự gợi ý của công cụ, không ấn định thời hạn pháp luật.', margin, y, 8.5, font, muted)
    y += 14

    const fullItems = priorities.map((f, idx) => {
      const pal = STATUS_STYLE[f.status]
      const num = String(idx + 1).padStart(2, '0')
      const badge = `${pal.symbol} ${labels[f.status]}`
      const badgeW = bold.widthOfTextAtSize(badge, 8.5)
      const title = wrap(`${num} · ${f.id} · ${f.title}`, 10, span - 24 - badgeW, bold)
      const body = wrap(action(f), 10, span - 20, font)
      const proof = wrap(`Chủ trì: ${f.owner}  ·  Minh chứng: ${f.evidence}`, 8.5, span - 20, font)
      const h = title.length * 13.5 + body.length * 13.5 + proof.length * 11.5 + 14
      return { f, pal, badge, badgeW, title, body, proof, h }
    })

    const fullTotal = fullItems.reduce((sum, item) => sum + item.h + 7, y)
    const useFull = fullTotal <= limitTop

    const compactItems = priorities.map((f, idx) => {
      const pal = STATUS_STYLE[f.status]
      const num = String(idx + 1).padStart(2, '0')
      const badge = `${pal.symbol} ${labels[f.status]}`
      const badgeW = bold.widthOfTextAtSize(badge, 8.5)
      const title = wrap(`${num} · ${f.id} · ${f.title}`, 10, span - 24 - badgeW, bold)
      const summaryLine = wrap(action(f), 10, span - 20, font).slice(0, 1)
      const proof = wrap(`Chủ trì: ${f.owner}  ·  Xem chi tiết hướng xử lý ở trang sau.`, 8.5, span - 20, font)
      const h = title.length * 13 + summaryLine.length * 13 + proof.length * 11 + 10
      return { f, pal, badge, badgeW, title, body: summaryLine, proof, h }
    })

    const chosen = useFull ? fullItems : compactItems
    const lineLead = useFull ? 13.5 : 13
    const proofLead = useFull ? 11.5 : 11

    for (const item of chosen) {
      if (y + item.h > limitTop) {
        // Ultra-compact fallback when SC01 + long titles fill Page 1
        const miniH = item.title.length * 13 + 18
        if (y + miniH > limitTop) break
        box(margin, y, span, miniH, white, line, item.pal.ink)
        const cardTop = y
        draw(item.badge, width - margin - 8 - item.badgeW, cardTop + 6, 8.5, bold, item.pal.ink)
        y += 5
        print(item.title, 10, 13, bold, ink, margin + 10)
        draw(`Chủ trì: ${item.f.owner}`, margin + 10, y, 8.5, font, muted)
        y = cardTop + miniH + 5
        continue
      }
      box(margin, y, span, item.h, white, line, item.pal.ink)
      const cardTop = y
      draw(item.badge, width - margin - 8 - item.badgeW, cardTop + 6, 8.5, bold, item.pal.ink)
      y += 6
      print(item.title, 10, lineLead, bold, ink, margin + 10)
      print(item.body, 10, lineLead, font, inkSecondary, margin + 10)
      print(item.proof, 8.5, proofLead, font, muted, margin + 10)
      y = cardTop + item.h + (useFull ? 7 : 5)
    }
  } else if (counts.NA === findings.length) {
    print(wrap('Lượt này chưa xác định được tiêu chí phù hợp. Hãy kiểm tra lại phạm vi hoặc thử một hoạt động khác.', 10, span))
  }

  if (y > limitTop) throw new Error('Nội dung tóm tắt vượt quá một trang')
  y = limitTop
  box(margin, y, span, footerBoxH, canvasTint, line)
  y += 7
  if (note.length) {
    print(note, 8.5, 11.5, bold, STATUS_STYLE.REVIEW.ink, margin + 8)
    y += 4
  }
  print(limits, 8.5, 11.5, font, muted, margin + 8)
  y += 3
  print(disclaimer, 8.5, 11.5, font, ink, margin + 8)

  // =========================================================
  // TRANG CHI TIẾT VIỆC MỞ (GAP, REVIEW, UNKNOWN)
  // =========================================================
  const open = openFindings(findings)
  const role = guidance.smallTeamRoleNote
  if (open.length || role.appliesToEntities.includes(entityKind)) next('Chi tiết đánh giá')
  if (role.appliesToEntities.includes(entityKind)) {
    const roleTitleLines = wrap(role.title, 10.5, span - 20, bold)
    const roleBodyLines = wrap(role.body, 10, span - 20, font)
    const roleH = roleTitleLines.length * 14 + roleBodyLines.length * 13.5 + 14
    box(margin, y, span, roleH, canvasTint, line, indigo)
    y += 7
    print(roleTitleLines, 10.5, 14, bold, indigo, margin + 11)
    print(roleBodyLines, 10, 13.5, font, inkSecondary, margin + 11)
    y += 14
  }

  interface DetailSegment {
    label: string
    labelWidth: number
    lines: string[]
    color?: RGB
  }

  for (const f of open) {
    const pal = STATUS_STYLE[f.status]
    const rawSections: { label: string; text: string; color?: RGB }[] = [
      { label: 'Vì sao: ', text: f.why },
      { label: 'Hướng xử lý: ', text: action(f) },
      { label: 'Chủ trì & Minh chứng: ', text: `${f.owner} — ${f.evidence}` },
      { label: 'Hoàn thành khi: ', text: f.completion },
      { label: 'Căn cứ: ', text: cites(f) },
    ]
    const ref = f.reference
    if (stage === 'LIVE' && ref && report.sanctionRefs.includes(f.id)) {
      rawSections.push({
        label: 'Đối chiếu chế tài: ',
        text: `${ref.source} ${ref.pin} · ${ref.guide}`,
        color: STATUS_STYLE.GAP.ink,
      })
    }
    const d = f.dossier
    if (d) {
      rawSections.push({
        label: `${d.kind}: `,
        text: [`${dossierLabel(f)} ${d.trigger}`, ...d.attachments.map(a => `• ${a}`), d.pins.join(' · ')].join('\n'),
      })
    }
    if (f.note) {
      rawSections.push({ label: 'Lưu ý: ', text: f.note })
    }

    const innerSpan = span - 18
    const segments: DetailSegment[] = rawSections.map(s => {
      const labelW = bold.widthOfTextAtSize(s.label, 10)
      return {
        label: s.label,
        labelWidth: labelW,
        lines: wrap(s.text, 10, innerSpan, font, labelW),
        color: s.color,
      }
    })

    const statusBadgeText = `${pal.symbol} ${labels[f.status]}`
    const continuedBadgeText = `${pal.symbol} ${labels[f.status]}  ·  tiếp theo`
    const badgeMaxW = bold.widthOfTextAtSize(continuedBadgeText, 9)
    const heading = wrap(`${f.id}  ·  ${f.title}`, 11.5, span - 24 - badgeMaxW, bold)
    const headHeight = Math.max(34, heading.length * 15.5 + 14)
    const bodyHeight = segments.reduce((h, seg) => h + seg.lines.length * 14 + 5, 0) + 8
    const cardHeight = headHeight + bodyHeight

    if (y > top && y + cardHeight > bottom) next('Chi tiết đánh giá')

    function drawCardHeader(continued: boolean) {
      if (continued) next('Chi tiết đánh giá')
      box(margin, y, span, headHeight, pal.bg, pal.border, pal.ink)
      const tag = continued ? continuedBadgeText : statusBadgeText
      const tagW = bold.widthOfTextAtSize(tag, 9)
      draw(tag, width - margin - 9 - tagW, y + 8, 9, bold, pal.ink)
      const headTop = y
      y += 7
      print(heading, 11.5, 15.5, bold, ink, margin + 11)
      y = headTop + headHeight + 6
    }

    drawCardHeader(false)
    const capacity = Math.floor((bottom - top - headHeight - 8) / 14)

    for (const seg of segments) {
      if (seg.lines.length <= capacity && y + seg.lines.length * 14 > bottom) drawCardHeader(true)
      for (const [idx, text] of seg.lines.entries()) {
        if (y + 14 > bottom) drawCardHeader(true)
        const textX = margin + 10
        if (idx === 0) {
          draw(seg.label, textX, y, 10, bold, seg.color ?? ink)
          draw(text, textX + seg.labelWidth, y, 10, font, seg.color ?? inkSecondary)
        } else {
          draw(text, textX, y, 10, font, seg.color ?? inkSecondary)
        }
        y += 14
      }
      y += 5
    }
    rule(y + 1)
    y += 13
  }

  // =========================================================
  // BẢNG GỌN (OK, EXEMPT, NA), GỢI Ý VẬN HÀNH & VĂN BẢN ĐỐI CHIẾU
  // =========================================================
  function table(
    section: string,
    column: string,
    rows: { id: string; title: string; detail: string; url?: string; idColor?: RGB }[],
  ) {
    if (!rows.length) return
    next(section)
    const col = margin + 62
    const cellW = span - 66
    function header() {
      box(margin, y, span, 22, canvasTint, line)
      draw('Mã', margin + 8, y + 6, 9.5, bold, indigo)
      draw(column, col, y + 6, 9.5, bold, indigo)
      y += 24
    }
    header()
    for (const [idx, row] of rows.entries()) {
      const titleLines = wrap(row.title, 10, cellW, bold)
      const detailLines = wrap(row.detail, 8.5, cellW, font)
      const rowHeight = titleLines.length * 14 + detailLines.length * 11.5 + 12
      if (rowHeight > bottom - top - 24) throw new Error('Dòng bảng quá dài')
      if (y + rowHeight > bottom) {
        next(section)
        header()
      }
      if (idx % 2 === 1) {
        box(margin, y, span, rowHeight, canvasTint)
      }
      const rowTop = y
      y += 6
      draw(row.id, margin + 8, y, 10, bold, row.idColor ?? indigo)
      print(titleLines, 10, 14, bold, ink, col)
      if (row.url) {
        page.node.addAnnot(doc.context.register(doc.context.obj({
          Type: 'Annot',
          Subtype: 'Link',
          Border: [0, 0, 0],
          Rect: [col, height - y - detailLines.length * 11.5, width - margin - 4, height - y],
          A: { Type: 'Action', S: 'URI', URI: PDFString.of(row.url) },
        })))
      }
      print(detailLines, 8.5, 11.5, font, row.url ? indigo : muted, col)
      y = rowTop + rowHeight
      rule(y)
    }
  }

  table(
    'Các tiêu chí còn lại',
    'Tiêu chí, trạng thái   /   Căn cứ',
    findings.filter(f => !open.includes(f)).map(f => {
      const pal = STATUS_STYLE[f.status]
      return {
        id: f.id,
        idColor: pal.ink,
        title: `${f.title}  ·  ${pal.symbol} ${labels[f.status]}`,
        detail:
          (f.dossier
            ? [dossierLabel(f), f.dossier.kind, f.dossier.trigger, ...f.dossier.attachments, ...f.dossier.pins].join(' · ') + '   /   '
            : '') +
          (f.status === 'OK' ? 'Giữ minh chứng: ' + f.evidence + '   /   ' : '') +
          cites(f),
      }
    }),
  )

  table(
    'Gợi ý vận hành',
    'Các tiêu chí liên quan',
    guidance.operationalTips.flatMap(tip => {
      const ids = open.filter(f => f.tipIds.includes(tip.id)).map(f => f.id)
      return ids.length ? [{ id: 'Gợi ý', title: tip.title + ' · ' + ids.join(', '), detail: tip.body }] : []
    }),
  )

  const profile = profiles[edition]
  const sources = stage === 'LIVE' ? profile.sources : profile.criteriaSources
  table(
    'Văn bản đối chiếu',
    'Tên văn bản   /   Liên kết mở trang bên ngoài',
    sources.map(id => {
      const { title, url } = policy.sources[id]
      return { id, title, url, detail: url }
    }),
  )

  const pages = doc.getPages()
  pages.forEach((p, i) => {
    page = p
    rule(height - 62)
    draw('Báo cáo tự đánh giá   ·   ' + guidance.stageLabels[stage], margin, height - 56, 9, font, muted)
    const pgText = 'Trang ' + (i + 1) + ' / ' + pages.length
    draw(pgText, width - margin - bold.widthOfTextAtSize(pgText, 9), height - 56, 9, bold, indigo)
  })
  return doc.save()
}
