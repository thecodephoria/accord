import fontkit from '@pdf-lib/fontkit'
import { LineCapStyle, PageSizes, PDFDocument, PDFString, rgb, type PDFFont, type PDFPage, type RGB } from 'pdf-lib'
import regular from './assets/fonts/BeVietnamPro-Regular.ttf?inline'
import semibold from './assets/fonts/BeVietnamPro-SemiBold.ttf?inline'
import { policy, ready } from './gate'
import { buildReportDoc, STATUS_ORDER } from './report-doc'
import type { Finding, Report, Status } from './types'

const [width, height] = PageSizes.A4
// Generous Swiss margins >= 15 mm (42.52 pt): 48 pt (~16.9 mm) sides; header text at 44 pt; footer baseline at 44.5 pt.
const margin = 48
const top = 78
const bottom = height - 68
const span = width - 2 * margin

function hex(h: string): RGB {
  const n = parseInt(h.slice(1), 16)
  return rgb((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255)
}

// Carbon White Editorial palette (Pure White #FFFFFF · Deep Slate #0F172A · Crisp Azure Cobalt #0A58E5)
const C = {
  headerBg: hex('#f7fafe'),
  headerRule: hex('#0a58e5'),
  ink: hex('#0f172a'),
  ink2: hex('#334155'),
  muted: hex('#475569'),
  subtleMuted: hex('#58677c'),
  accent: hex('#0a58e5'),
  hairline: hex('#dfe6f0'),
  border: hex('#bac8dc'),
  subtle: hex('#f7fafe'),
  zeroFill: hex('#f7fafe'),
  white: hex('#ffffff'),
}

interface StatusTone {
  ink: RGB
  bg: RGB
  line: RGB
}

const TONE: Record<Status, StatusTone> = {
  GAP: { ink: hex('#c61d23'), bg: hex('#fff1f2'), line: hex('#f7b4b8') },
  REVIEW: { ink: hex('#a14a06'), bg: hex('#fff8eb'), line: hex('#f5c77b') },
  UNKNOWN: { ink: hex('#6d28d9'), bg: hex('#f5f2ff'), line: hex('#d4c2fc') },
  OK: { ink: hex('#157347'), bg: hex('#ecfbf2'), line: hex('#9ce0b9') },
  EXEMPT: { ink: hex('#0e7490'), bg: hex('#ecfafd'), line: hex('#9adae8') },
  NA: { ink: hex('#475569'), bg: hex('#f4f6f9'), line: hex('#cbd5e1') },
}

function cleanText(text: string): string {
  return text.normalize('NFC').replaceAll('∈', ' thuộc ').replaceAll('→', '->')
}

function roundedPath(w: number, h: number, r: number): string {
  const rr = Math.min(r, w / 2, h / 2)
  return `M ${rr} 0 H ${w - rr} Q ${w} 0 ${w} ${rr} V ${h - rr} Q ${w} ${h} ${w - rr} ${h} H ${rr} Q 0 ${h} 0 ${h - rr} V ${rr} Q 0 0 ${rr} 0 Z`
}

export async function makePdf(report: Report): Promise<Uint8Array> {
  if (!await ready || report.release !== policy.release) throw new Error('Không khớp phiên bản báo cáo')
  const doc = await PDFDocument.create({ updateMetadata: false })
  doc.registerFontkit(fontkit)
  const font = await doc.embedFont(regular)
  const bold = await doc.embedFont(semibold)
  const d = buildReportDoc(report)
  const { findings, edition, counts } = report
  const labels = d.labels
  let page!: PDFPage
  let y = top

  // Editorial wrap: glues citations/codes/middle-dots, wraps URLs cleanly at delimiters, prevents 1-word widows.
  function wrap(text: string, size = 10, limit = span, face: PDFFont = font, antiWidow = true): string[] {
    const lines: string[] = []
    const space = face.widthOfTextAtSize(' ', size)
    for (const paragraph of cleanText(text).split(/\r?\n/)) {
      const rawWords = paragraph.trim().split(/\s+/).filter(Boolean)
      if (!rawWords.length) {
        lines.push('')
        continue
      }

      const tokens: string[] = []
      for (let i = 0; i < rawWords.length; i++) {
        const cur = rawWords[i]

        if ((cur === '·' || cur === '—') && tokens.length > 0) {
          const joined = `${tokens[tokens.length - 1]} ${cur}`
          if (face.widthOfTextAtSize(joined, size) <= limit) {
            tokens[tokens.length - 1] = joined
            continue
          }
        }
        if (cur === 'Bộ' && rawWords[i + 1] === 'Công' && rawWords[i + 2]?.startsWith('an')) {
          const joined = `${cur} ${rawWords[i + 1]} ${rawWords[i + 2]}`
          if (face.widthOfTextAtSize(joined, size) <= limit) {
            tokens.push(joined)
            i += 2
            continue
          }
        }
        if (i + 2 < rawWords.length && cur === 'Mẫu' && rawWords[i + 1] === 'số' && rawWords[i + 2].length <= 10) {
          const joined = `${cur} ${rawWords[i + 1]} ${rawWords[i + 2]}`
          if (face.widthOfTextAtSize(joined, size) <= limit) {
            tokens.push(joined)
            i += 2
            continue
          }
        }
        if (i + 2 < rawWords.length && /^[A-Z]$/.test(cur) && rawWords[i + 1] === 'Điều') {
          const joined = `${cur} ${rawWords[i + 1]} ${rawWords[i + 2]}`
          if (face.widthOfTextAtSize(joined, size) <= limit) {
            tokens.push(joined)
            i += 2
            continue
          }
        }
        if (
          i + 1 < rawWords.length &&
          /^(Điều|khoản|điểm|Mẫu|mục|NĐ|Luật|số)$/i.test(cur) &&
          rawWords[i + 1].length <= 14
        ) {
          const joined = `${cur} ${rawWords[i + 1]}`
          if (face.widthOfTextAtSize(joined, size) <= limit) {
            tokens.push(joined)
            i++
            continue
          }
        }
        if (i + 1 < rawWords.length && /^\(?[A-Z]{1,2}\d{2}:$/.test(cur) && rawWords[i + 1].length <= 16) {
          const joined = `${cur} ${rawWords[i + 1]}`
          if (face.widthOfTextAtSize(joined, size) <= limit) {
            tokens.push(joined)
            i++
            continue
          }
        }
        tokens.push(cur)
      }

      const paraLines: string[] = []
      let row = ''
      let used = 0
      for (const word of tokens) {
        const length = face.widthOfTextAtSize(word, size)
        if (row && used + space + length <= limit) {
          row += ' ' + word
          used += space + length
          continue
        }
        if (row) paraLines.push(row)
        if (length <= limit) {
          row = word
          used = length
          continue
        }
        const chunks = word.split(/(?<=[/\-_?&=])/).filter(Boolean)
        row = ''
        used = 0
        for (const chunk of chunks) {
          const cw = face.widthOfTextAtSize(chunk, size)
          if (row && used + cw <= limit) {
            row += chunk
            used += cw
            continue
          }
          if (row) paraLines.push(row)
          if (cw <= limit) {
            row = chunk
            used = cw
            continue
          }
          row = ''
          used = 0
          for (const char of chunk) {
            const adv = face.widthOfTextAtSize(char, size)
            if (used + adv > limit && row) {
              paraLines.push(row)
              row = ''
              used = 0
            }
            row += char
            used += adv
          }
        }
      }
      if (row) paraLines.push(row)

      if (antiWidow && paraLines.length >= 2) {
        const lastIdx = paraLines.length - 1
        const prevWords = paraLines[lastIdx - 1].split(' ')
        const lastWords = paraLines[lastIdx].split(' ')
        if (lastWords.length === 1 && lastWords[0].length <= 11 && prevWords.length >= 4) {
          const moved = prevWords[prevWords.length - 1]
          if (moved !== '·' && moved !== '—') {
            const candLast = `${moved} ${paraLines[lastIdx]}`
            const candPrev = prevWords.slice(0, -1).join(' ')
            if (
              face.widthOfTextAtSize(candLast, size) <= limit &&
              face.widthOfTextAtSize(candPrev, size) >= limit * 0.45
            ) {
              paraLines[lastIdx - 1] = candPrev
              paraLines[lastIdx] = candLast
            }
          }
        }
      }
      lines.push(...paraLines)
    }
    return lines
  }

  function truncateLines(text: string, size: number, limit: number, maxLines: number, face: PDFFont = font): string[] {
    const all = wrap(text, size, limit, face, false)
    if (all.length <= maxLines) return all
    const kept = all.slice(0, maxLines)
    let last = kept[maxLines - 1]
    while (last.length > 1 && face.widthOfTextAtSize(last + '…', size) > limit) {
      const sp = last.lastIndexOf(' ')
      last = sp > 0 ? last.slice(0, sp) : last.slice(0, -1)
    }
    kept[maxLines - 1] = last.replace(/[.,;:\s]+$/, '') + '…'
    return kept
  }

  function draw(text: string, x: number, at: number, size = 10, face: PDFFont = font, color: RGB = C.ink) {
    if (!text) return
    const safe = Math.max(8.5, size)
    page.drawText(cleanText(text), { x, y: height - at - safe, size: safe, font: face, color })
  }

  function caps(text: string, x: number, at: number, size = 8.5, color: RGB = C.muted, face: PDFFont = bold) {
    draw(text.toLocaleUpperCase('vi-VN'), x, at, size, face, color)
  }

  function rule(at: number, color: RGB = C.hairline, x = margin, w = span, thickness = 0.55) {
    page.drawLine({ start: { x, y: height - at }, end: { x: x + w, y: height - at }, thickness, color })
  }

  function surface(x: number, at: number, w: number, h: number, fill: RGB, stroke?: RGB, r = 0) {
    if (r <= 0) {
      page.drawRectangle({
        x,
        y: height - at - h,
        width: w,
        height: h,
        color: fill,
        borderColor: stroke,
        borderWidth: stroke ? 0.55 : 0,
      })
      return
    }
    page.drawSvgPath(roundedPath(w, h, r), {
      x,
      y: height - at,
      color: fill,
      borderColor: stroke,
      borderWidth: stroke ? 0.55 : 0,
    })
  }

  // Native single-weight vector icons matching web/src/ui/dom.ts (no ASCII brackets).
  function drawStatusIcon(status: Status, x: number, at: number, size: number, color: RGB) {
    const s = size / 24
    const strokePt = 2.0 * s
    const svgOpts = {
      x,
      y: height - at,
      scale: s,
      borderColor: color,
      borderWidth: 2.0,
      borderLineCap: LineCapStyle.Round,
    }
    const cx = x + 12 * s
    const cy = height - at - 12 * s
    switch (status) {
      case 'GAP':
        page.drawSvgPath('M 12 3.2 L 21.2 19.6 L 2.8 19.6 Z', svgOpts)
        page.drawSvgPath('M 12 9.4 L 12 13.9', svgOpts)
        page.drawCircle({ x: cx, y: height - at - 16.9 * s, size: 1.0 * s, color })
        break
      case 'REVIEW':
        page.drawCircle({ x: cx, y: cy, size: 9 * s, borderColor: color, borderWidth: strokePt })
        page.drawSvgPath('M 12 7.6 L 12 12.2 L 15.2 14.3', svgOpts)
        break
      case 'UNKNOWN':
        page.drawCircle({ x: cx, y: cy, size: 9 * s, borderColor: color, borderWidth: strokePt })
        page.drawSvgPath(
          'M 9.3 9.5 C 9.3 7.6 10.7 6.8 12.1 6.8 C 13.7 6.8 14.8 7.8 14.8 9.2 C 14.8 10.6 13.5 11.2 12.5 12.0 C 12.1 12.4 12.0 12.9 12.0 13.8',
          svgOpts,
        )
        page.drawCircle({ x: cx, y: height - at - 16.8 * s, size: 1.0 * s, color })
        break
      case 'OK':
        page.drawCircle({ x: cx, y: cy, size: 9 * s, borderColor: color, borderWidth: strokePt })
        page.drawSvgPath('M 8.2 12.4 L 10.8 15.0 L 16.2 9.4', svgOpts)
        break
      case 'EXEMPT':
        page.drawSvgPath(
          'M 12 3.0 L 20.0 6.4 L 20.0 11.6 C 20.0 16.2 16.8 19.4 12.0 21.0 C 7.2 19.4 4.0 16.2 4.0 11.6 L 4.0 6.4 Z',
          svgOpts,
        )
        page.drawSvgPath('M 8.6 12.0 L 15.4 12.0', svgOpts)
        break
      case 'NA':
        page.drawCircle({ x: cx, y: cy, size: 9 * s, borderColor: color, borderWidth: strokePt })
        page.drawSvgPath('M 8.2 12.0 L 15.8 12.0', svgOpts)
        break
    }
  }

  function pillWidth(status: Status, suffix = ''): number {
    return 6 + 8.5 + 4 + bold.widthOfTextAtSize(labels[status] + suffix, 8.5) + 6
  }

  function drawPill(status: Status, x: number, at: number, opts: { right?: boolean; suffix?: string } = {}): number {
    const suffix = opts.suffix ?? ''
    const label = labels[status] + suffix
    const w = pillWidth(status, suffix)
    const h = 16
    const left = opts.right ? x - w : x
    const t = TONE[status]
    surface(left, at, w, h, t.bg, t.line, 0)
    drawStatusIcon(status, left + 5.5, at + 3.8, 8.5, t.ink)
    draw(label, left + 18, at + 3.2, 8.5, bold, t.ink)
    return w
  }

  function print(lines: string[], size = 10, leading = 14.4, face: PDFFont = font, color: RGB = C.ink, x = margin) {
    for (const text of lines) {
      draw(text, x, y, size, face, color)
      y += leading
    }
  }

  function drawBrandMark(x: number, at: number, size: number) {
    const s = size / 24
    const opts = { x, y: height - at, scale: s }
    page.drawSvgPath('M12 2.42L20.25 7.18L16.5 9.35L12 6.75L7.5 9.35L3.75 7.18Z', {
      ...opts,
      color: C.accent,
    })
    page.drawSvgPath('M3.75 9.49L11 13.68V21.58L7.68 19.67V15.59L3.75 13.32Z', {
      ...opts,
      color: C.ink,
    })
    page.drawSvgPath('M20.25 9.49L13 13.68V21.58L16.32 19.67V15.59L20.25 13.32Z', {
      ...opts,
      color: C.ink,
    })
  }

  function next(section: string) {
    page = doc.addPage(PageSizes.A4)
    y = top
    const brand = 'TUÂN THỦ SỐ'
    drawBrandMark(margin, 43.2, 9.5)
    const brandX = margin + 12.5
    draw(brand, brandX, 44, 8.5, bold, C.accent)
    const bw = bold.widthOfTextAtSize(brand, 8.5)
    draw('/', brandX + bw + 8, 44, 8.5, font, C.border)
    draw(section, brandX + bw + 18, 44, 8.5, font, C.muted)
    const meta = `Qoreveil × Luật Tân Sơn  ·  ${report.release}`
    draw(meta, width - margin - font.widthOfTextAtSize(meta, 8.5), 44, 8.5, font, C.muted)
    rule(60, C.hairline, margin, span, 0.6)
  }

  // =========================================================================
  // TRANG 1 — TỔNG QUAN THOÁNG SẠCH (KẾ THỪA TINH THẦN OUT.PDF)
  // =========================================================================
  page = doc.addPage(PageSizes.A4)

  // Clean Carbon White Executive Header — whisper-light ice band + 4pt Civic Cobalt top rule + bottom hairline.
  const heroTitle = wrap(d.flowLabel, 22, span, bold)
  const heroWho = wrap(`${d.entityLabel}  ·  ${d.stageLabel}`, 10.5, span, bold)
  const heroProfile = d.profileSummary ? wrap(d.profileSummary, 8.5, span, font) : []
  const heroH =
    44 + // top air (Spec §6 margin)
    22 + // eyebrow row
    heroTitle.length * 28 +
    18 + // timestamp row
    heroWho.length * 15 +
    (heroProfile.length ? 3 + heroProfile.length * 11.8 : 0) +
    14 // bottom breathing room

  page.drawRectangle({ x: 0, y: height - heroH, width, height: heroH, color: C.headerBg })
  page.drawRectangle({ x: 0, y: height - 4, width, height: 4, color: C.headerRule })
  rule(heroH, C.hairline, 0, width, 0.75)
  y = 44
  drawBrandMark(margin, y - 0.5, 10)
  caps('Tuân thủ số  ·  Qoreveil × Luật Tân Sơn', margin + 13, y, 8.5, C.accent)
  const tag = `${report.release}  ·  ${edition}`
  draw(tag, width - margin - font.widthOfTextAtSize(tag, 8.5), y, 8.5, font, C.muted)
  y += 22
  print(heroTitle, 22, 28, bold, C.ink)
  print(
    [`${d.created} (giờ Việt Nam)   ·   Mốc quy định ${report.asOf}   ·   ${findings.length} tiêu chí`],
    8.5,
    18,
    font,
    C.muted,
  )
  print(heroWho, 10.5, 15, bold, C.ink)
  if (heroProfile.length) {
    y += 3
    print(heroProfile, 8.5, 11.8, font, C.muted)
  }
  y = heroH + 16

  // SC01 Emergency Strip (flat, clean, unboxed-feeling)
  if (d.incident) {
    const t = TONE.GAP
    const scBody = wrap(d.incident.action, 9.5, span - 24, font)
    const scH = 24 + scBody.length * 13 + 8
    surface(margin, y, span, scH, t.bg, t.line, 0)
    const scTop = y
    drawStatusIcon('GAP', margin + 12, scTop + 8.5, 9.5, t.ink)
    caps(`Khẩn  ·  SC01  ·  ${d.incident.title}`, margin + 25, scTop + 9, 8.5, t.ink)
    y = scTop + 23
    print(scBody, 9.5, 13, font, C.ink, margin + 12)
    y = scTop + scH + 16
  }

  // Executive Diagnosis + 6 Calm Equal-Height KPI Tiles (single-line labels + vector icons)
  caps('Tổng quan', margin, y, 8.5, C.muted)
  y += 14
  const diagLines = wrap(d.diagnosis, 12.5, span, bold)
  print(diagLines, 12.5, 17, bold, C.ink)
  y += 8

  const tileGap = 8
  const tileW = (span - 2 * tileGap) / 3
  const tileH = 42
  STATUS_ORDER.forEach((status, i) => {
    const x = margin + (i % 3) * (tileW + tileGap)
    const at = y + Math.floor(i / 3) * (tileH + tileGap)
    const t = TONE[status]
    const active = counts[status] > 0
    surface(x, at, tileW, tileH, active ? t.bg : C.zeroFill, active ? t.line : C.hairline, 0)
    const fg = active ? t.ink : C.subtleMuted
    drawStatusIcon(status, x + 10, at + 7.5, 9, fg)
    draw(labels[status], x + 22.5, at + 7, 8.5, bold, fg)
    draw(String(counts[status]), x + 10, at + 21, 16.5, bold, fg)
  })
  y += 2 * tileH + tileGap + 18

  // Measure Bottom Governance & Disclaimer (borderless Swiss footer block above page footer)
  const noteLines = d.preBetaNote ? wrap(d.preBetaNote, 8.5, span, bold) : []
  const limitsLines = wrap(d.excludedText, 8.5, span, font)
  const discLines = wrap(report.disclaimer, 8.5, span, font)
  const govH =
    10 +
    (noteLines.length ? noteLines.length * 11.2 + 5 : 0) +
    limitsLines.length * 11.2 +
    6 +
    discLines.length * 11.2
  const limitTop = bottom - govH - 6

  // Priority Roadmap — Borderless Airy Swiss List (hairline rules only, ZERO nested cards!)
  if (d.priorities.length) {
    caps('Hướng xử lý', margin, y, 8.5, C.muted)
    y += 14
    draw(d.priorityHeading, margin, y, 13, bold, C.ink)
    y += 18
    draw('Thứ tự gợi ý của công cụ, không ấn định thời hạn pháp luật.', margin, y, 8.5, font, C.muted)
    y += 16

    const col = margin + 38
    const w = span - 38

    type PriorityMode = 'full' | 'twoLine' | 'oneLine' | 'compact'
    const buildPriorities = (mode: PriorityMode) => {
      const bodySize = mode === 'full' ? 9.5 : 9
      const bodyLead = mode === 'full' ? 12.8 : 12
      const padTop = mode === 'full' ? 9 : 7.5
      const padBot = mode === 'full' ? 8 : 6.5
      const items = d.priorities.map(({ num, finding: f, action }) => {
        const pW = pillWidth(f.status)
        const titleLines = wrap(f.title, 10.5, w - pW - 14, bold)
        const bodyLines =
          mode === 'full'
            ? wrap(action, bodySize, w, font)
            : mode === 'twoLine'
              ? truncateLines(action, bodySize, w, 2, font)
              : mode === 'oneLine'
                ? truncateLines(action, bodySize, w, 1, font)
                : []
        const proofLines =
          mode === 'full'
            ? wrap(`Chủ trì: ${f.owner}   ·   Minh chứng: ${f.evidence}`, 8.5, w, font)
            : mode === 'twoLine'
              ? truncateLines(`Chủ trì: ${f.owner}   ·   Minh chứng: ${f.evidence}`, 8.5, w, 1, font)
              : [`Chủ trì: ${f.owner}   ·   Xem chi tiết ở phần sau.`]
        const h =
          padTop +
          13 + // code + pill row
          titleLines.length * 14 +
          (bodyLines.length ? 2 + bodyLines.length * bodyLead : 0) +
          2 +
          proofLines.length * 11.4 +
          padBot
        return { num, f, titleLines, bodyLines, proofLines, h, padTop, bodySize, bodyLead }
      })
      return { items, totalH: items.reduce((s, it) => s + it.h, 0) }
    }

    const availH = limitTop - y
    let layout = buildPriorities('compact')
    for (const m of ['full', 'twoLine', 'oneLine', 'compact'] as PriorityMode[]) {
      const cand = buildPriorities(m)
      if (cand.totalH <= availH) {
        layout = cand
        break
      }
    }

    for (const item of layout.items) {
      if (y + item.h > limitTop + 1) break
      const rowTop = y
      rule(rowTop, C.hairline)
      y = rowTop + item.padTop
      draw(item.num, margin, y - 1, 17, bold, C.accent)
      caps(item.f.id, col, y + 1, 8.5, TONE[item.f.status].ink)
      drawPill(item.f.status, width - margin, y - 2, { right: true })
      y += 14
      print(item.titleLines, 10.5, 14, bold, C.ink, col)
      if (item.bodyLines.length) {
        y += 2
        print(item.bodyLines, item.bodySize, item.bodyLead, font, C.ink2, col)
      }
      y += 2
      print(item.proofLines, 8.5, 11.4, font, C.muted, col)
      y = rowTop + item.h
    }
  } else if (counts.NA === findings.length) {
    print(wrap('Kiểm tra lại câu trả lời phạm vi hoặc thử một hoạt động cụ thể khác.', 10, span), 10, 14.5, font, C.ink2)
  }

  if (y > limitTop + 2) throw new Error('Nội dung tóm tắt vượt quá một trang')

  // Borderless Governance & Disclaimer Footer Block
  y = limitTop
  rule(y, C.border, margin, span, 0.65)
  y += 10
  if (noteLines.length) {
    print(noteLines, 8.5, 11.2, bold, TONE.REVIEW.ink)
    y += 5
  }
  print(limitsLines, 8.5, 11.2, font, C.muted)
  y += 6
  print(discLines, 8.5, 11.2, font, C.ink2)

  // =========================================================================
  // TRANG 2+ — BẢN ĐỒ VẤN ĐỀ HỆ THỐNG & CHI TIẾT CẦN XỬ LÝ
  // =========================================================================
  const detailSection = 'Chi tiết cần xử lý'
  if (d.open.length || d.roleNote) {
    next(detailSection)
    draw('Vấn đề hệ thống & hướng xử lý', margin, y, 16, bold, C.ink)
    y += 22
    const sub = d.open.length
      ? `${d.open.length} tiêu chí đang mở thuộc ${d.domainGroups.length} nhóm lĩnh vực  ·  Sắp xếp theo thứ tự ưu tiên.`
      : 'Không có tiêu chí nào đang mở trong lượt đánh giá này.'
    draw(sub, margin, y, 8.5, font, C.muted)
    y += 22

    // Clean Borderless Swiss Ledger: Domain Problem Map (NO boxes, NO chip noise!)
    if (d.domainGroups.length) {
      caps('Phân bố vấn đề theo lĩnh vực', margin, y, 8.5, C.muted)
      y += 14
      const colDomainW = 122
      const colSummaryW = 152
      const colCodesW = span - colDomainW - colSummaryW - 12
      const codesX = margin + colDomainW + 6

      const drawMapHead = () => {
        surface(margin, y, span, 22, C.subtle, undefined, 0)
        caps('Lĩnh vực', margin + 8, y + 6.5, 8.5, C.muted)
        caps('Tiêu chí đang mở', codesX, y + 6.5, 8.5, C.muted)
        const sLbl = 'TÓM TẮT'
        draw(sLbl, width - margin - 8 - bold.widthOfTextAtSize(sLbl, 8.5), y + 6.5, 8.5, bold, C.muted)
        y += 24
      }

      drawMapHead()
      for (const group of d.domainGroups) {
        // Pure typographic colored code list (wraps cleanly if >7 codes, zero box clutter!)
        const codeRows: { f: Finding; w: number }[][] = [[]]
        let usedW = 0
        for (const f of group.findings) {
          const w = bold.widthOfTextAtSize(f.id, 9)
          if (usedW > 0 && usedW + 9 + w > colCodesW) {
            codeRows.push([{ f, w }])
            usedW = w
          } else {
            codeRows[codeRows.length - 1].push({ f, w })
            usedW = usedW > 0 ? usedW + 9 + w : w
          }
        }
        const sumLines = wrap(group.summary, 8.5, colSummaryW, font)
        const rowH = Math.max(codeRows.length * 14 + 10, sumLines.length * 11.5 + 12, 26)
        if (y + rowH > bottom) {
          next(detailSection)
          drawMapHead()
        }
        const rTop = y
        draw(group.label, margin + 8, rTop + 7.5, 9.5, bold, C.ink)
        codeRows.forEach((cRow, rIdx) => {
          let cx = codesX
          const cy = rTop + 7.5 + rIdx * 14
          for (const item of cRow) {
            draw(item.f.id, cx, cy, 9, bold, TONE[item.f.status].ink)
            cx += item.w + 9
          }
        })
        sumLines.forEach((line, lIdx) => {
          const lw = font.widthOfTextAtSize(line, 8.5)
          draw(line, width - margin - 8 - lw, rTop + 8 + lIdx * 11.5, 8.5, font, C.muted)
        })
        y = rTop + rowH
        rule(y, C.hairline)
      }
      y += 20
    }

    // Calm Tinted Note for UNKNOWN Questions (if any)
    if (d.unknownQuestions.length) {
      const t = TONE.UNKNOWN
      const entries = d.unknownQuestions.map(q => ({
        head: wrap(`${q.id}  ·  ${q.title}`, 9.5, span - 28, bold),
        meta: wrap(`Ảnh hưởng: ${q.affectedIds.join(', ')}`, 8.5, span - 28, bold),
        help: wrap(q.help, 9, span - 28, font),
      }))
      const contentH = entries.reduce(
        (sum, e, i) => sum + e.head.length * 13.5 + e.meta.length * 11.5 + e.help.length * 12.5 + (i > 0 ? 8 : 0),
        0,
      )
      const boxH = 26 + contentH + 8
      if (y > top && y + boxH > bottom) next(detailSection)
      const uTop = y
      surface(margin, uTop, span, boxH, t.bg, t.line, 0)
      drawStatusIcon('UNKNOWN', margin + 12, uTop + 9, 9.5, t.ink)
      caps(`Câu đang chọn “Chưa rõ” cần xác minh (${counts.UNKNOWN} tiêu chí)`, margin + 25, uTop + 9.5, 8.5, t.ink)
      y = uTop + 25
      entries.forEach((e, idx) => {
        if (idx > 0) {
          y += 3
          rule(y, t.line, margin + 12, span - 24, 0.45)
          y += 5
        }
        print(e.head, 9.5, 13.5, bold, C.ink, margin + 12)
        print(e.meta, 8.5, 11.5, bold, t.ink, margin + 12)
        print(e.help, 9, 12.5, font, C.ink2, margin + 12)
      })
      y = uTop + boxH + 18
    }

    // Calm Small-Team Role Note (identical serenity to out.pdf p.2)
    if (d.roleNote) {
      const rTitle = wrap(d.roleNote.title, 10, span - 28, bold)
      const rBody = wrap(d.roleNote.body, 9.5, span - 28, font)
      const rH = 10 + rTitle.length * 14.5 + rBody.length * 13.8 + 8
      if (y > top && y + rH > bottom) next(detailSection)
      const rTop = y
      surface(margin, rTop, span, rH, C.subtle, C.border, 0)
      y = rTop + 10
      print(rTitle, 10, 14.5, bold, C.accent, margin + 14)
      print(rBody, 9.5, 13.8, font, C.ink2, margin + 14)
      y = rTop + rH + 20
    }
  }

  // =========================================================================
  // CHI TIẾT TỪNG TIÊU CHÍ (AIRY BORDERLESS LEDGER — OUT.PDF PAGE 8 SOUL!)
  // =========================================================================
  const labelW = 94
  const valueX = margin + labelW + 10
  const valueW = span - labelW - 10
  const usableH = bottom - top

  interface LedgerBlock {
    labelLines: string[]
    labelColor: RGB
    lines?: { text: string; face: PDFFont; color: RGB; size: number; lead: number; indent?: number; bullet?: boolean }[]
    h: number
  }

  let detailHeadingDrawn = false

  for (const item of d.open) {
    const f = item.finding
    const t = TONE[f.status]

    const heading = wrap(f.title, 12, span - 28, bold)
    const headHeight = 32 + heading.length * 16.5 + 4

    const makeTextBlock = (
      label: string,
      text: string,
      opts: { labelColor?: RGB; boldWhenShort?: boolean; valueColor?: RGB; size?: number } = {},
    ): LedgerBlock => {
      const size = opts.size ?? 10
      const lead = size >= 10 ? 14.2 : 12.6
      const labelLines = wrap(label.toLocaleUpperCase('vi-VN'), 8.5, labelW, bold, false)
      // Highlight short actionable guidance in SemiBold; keep long 4+ line actions airy Regular ink so it never feels heavy.
      const trialLines = wrap(text, size, valueW, font)
      const useBold = Boolean(opts.boldWhenShort && trialLines.length <= 3)
      const face = useBold ? bold : font
      const wrapped = useBold ? wrap(text, size, valueW, bold) : trialLines
      const color = opts.valueColor ?? (useBold ? C.ink : C.ink2)
      const lines = wrapped.map(line => ({ text: line, face, color, size, lead }))
      const h = Math.max(labelLines.length * 11.5, lines.length * lead) + 12
      return { labelLines, labelColor: opts.labelColor ?? C.muted, lines, h }
    }

    const blocks: LedgerBlock[] = [
      makeTextBlock('Vì sao', f.why),
      makeTextBlock(item.actionHeading, item.action, {
        labelColor: f.status === 'GAP' ? C.accent : t.ink,
        boldWhenShort: true,
        valueColor: C.ink,
      }),
      makeTextBlock('Chủ trì', f.owner, { valueColor: C.ink }),
      makeTextBlock('Minh chứng', f.evidence),
      makeTextBlock('Hoàn thành khi', f.completion),
      makeTextBlock('Căn cứ', item.cites, { size: 9, valueColor: C.muted }),
    ]

    // Sanction reference (LIVE only)
    if (item.sanctionRef) {
      const labelLines = wrap('ĐỐI CHIẾU CHẾ TÀI', 8.5, labelW, bold, false)
      const refHead = wrap(`${item.sanctionRef.source} ${item.sanctionRef.pin}`, 9.5, valueW, bold)
      const refBody = wrap(item.sanctionRef.guide, 10, valueW, font)
      const lines = [
        ...refHead.map(text => ({ text, face: bold, color: TONE.REVIEW.ink, size: 9.5, lead: 13.5 })),
        ...refBody.map(text => ({ text, face: font, color: C.ink, size: 10, lead: 14.2 })),
      ]
      const h = Math.max(labelLines.length * 11.5, lines.reduce((s, l) => s + l.lead, 0)) + 12
      blocks.push({ labelLines, labelColor: TONE.REVIEW.ink, lines, h })
    }

    // Dossier checklist — FIXES THE SCREENSHOT OVERLAP 100%!
    // Short clean "HỒ SƠ" label in left column; full dossier title + trigger + hanging-indent bullets in right column!
    if (item.dossier) {
      const labelLines = wrap('HỒ SƠ', 8.5, labelW, bold, false)
      const lines: NonNullable<LedgerBlock['lines']> = []
      for (const text of wrap(item.dossier.kind, 10, valueW, bold)) {
        lines.push({ text, face: bold, color: C.ink, size: 10, lead: 14.2 })
      }
      for (const text of wrap(`${item.dossier.lead} ${item.dossier.trigger}`, 10, valueW, font)) {
        lines.push({ text, face: font, color: C.ink2, size: 10, lead: 14.2 })
      }
      for (const att of item.dossier.attachments) {
        const attLines = wrap(att, 10, valueW - 12, font)
        attLines.forEach((text, idx) => {
          lines.push({ text, face: font, color: C.ink, size: 10, lead: 14.0, indent: 12, bullet: idx === 0 })
        })
      }
      for (const text of wrap(`Căn cứ hồ sơ: ${item.dossier.pins}`, 8.5, valueW, font)) {
        lines.push({ text, face: font, color: C.muted, size: 8.5, lead: 12.2 })
      }
      const h = Math.max(labelLines.length * 11.5, lines.reduce((s, l) => s + l.lead, 0) + 4) + 12
      blocks.push({ labelLines, labelColor: C.accent, lines, h })
    }

    if (f.note) {
      blocks.push(makeTextBlock('Lưu ý', f.note, { size: 9, valueColor: C.muted }))
    }

    const totalCardH = headHeight + 6 + blocks.reduce((s, b) => s + b.h, 0)
    const fitsOnOnePage = totalCardH <= usableH

    // Keep-with-next on section subheading: NEVER orphan "Chi tiết từng tiêu chí" at page bottom!
    if (!detailHeadingDrawn) {
      const headingNeed = 24 + (fitsOnOnePage ? totalCardH : headHeight + 110)
      if (y > top && y + headingNeed > bottom) next(detailSection)
      draw(`Chi tiết từng tiêu chí (${d.open.length})`, margin, y, 13, bold, C.ink)
      y += 22
      detailHeadingDrawn = true
    } else if (fitsOnOnePage && y > top && y + totalCardH > bottom) {
      // Atomic whole-card pagination: NEVER chop a normal card leaving a 1-row "tiếp theo" widow!
      next(detailSection)
    } else if (!fitsOnOnePage && y > top && y + headHeight + 100 > bottom) {
      next(detailSection)
    }

    const drawHeader = (continued: boolean) => {
      if (continued) next(detailSection)
      const hTop = y
      surface(margin, hTop, span, headHeight, t.bg, t.line, 0)
      caps(f.id + (continued ? '  ·  tiếp theo' : ''), margin + 14, hTop + 11, 8.5, t.ink)
      drawPill(f.status, width - margin - 12, hTop + 8.5, { right: true })
      y = hTop + 28
      print(heading, 12, 16.5, bold, C.ink, margin + 14)
      y = hTop + headHeight + 6
    }

    drawHeader(false)

    for (const [bIdx, block] of blocks.entries()) {
      const lines = block.lines ?? []
      const fullPageBody = usableH - headHeight - 16
      if (block.h <= fullPageBody && y + block.h > bottom) {
        drawHeader(true)
      }
      const isLast = bIdx === blocks.length - 1
      if (y + block.h <= bottom) {
        const bTop = y
        y += 6
        const firstSize = lines[0]?.size ?? 10
        const baselineShift = Math.max(0, firstSize - 8.5)
        block.labelLines.forEach((lbl, idx) => draw(lbl, margin + 2, y + baselineShift + idx * 11.5, 8.5, bold, block.labelColor))
        for (const ln of lines) {
          if (ln.bullet) {
            page.drawCircle({ x: valueX + 4, y: height - (y + 6.8), size: 1.5, color: C.accent })
          }
          draw(ln.text, valueX + (ln.indent ?? 0), y, ln.size, ln.face, ln.color)
          y += ln.lead
        }
        y = bTop + block.h
        if (!isLast) rule(y, C.hairline)
      } else {
        // Ultra-long stress-test block (e.g. .repeat(250)): split cleanly line by line!
        let labelDrawn = false
        y += 6
        for (const ln of lines) {
          if (y + ln.lead > bottom - 4) {
            drawHeader(true)
            y += 6
            labelDrawn = false
          }
          if (!labelDrawn) {
            const baselineShift = Math.max(0, ln.size - 8.5)
            block.labelLines.forEach((lbl, idx) => draw(lbl, margin + 2, y + baselineShift + idx * 11.5, 8.5, bold, block.labelColor))
            labelDrawn = true
          }
          if (ln.bullet) {
            page.drawCircle({ x: valueX + 4, y: height - (y + 6.8), size: 1.5, color: C.accent })
          }
          draw(ln.text, valueX + (ln.indent ?? 0), y, ln.size, ln.face, ln.color)
          y += ln.lead
        }
        y += 6
        if (!isLast) rule(y, C.hairline)
      }
    }
    y += 22
  }

  // =========================================================================
  // PHỤ LỤC 1 — CÁC TIÊU CHÍ CÒN LẠI (3 CỘT SÁNG SẠCH, KHÔNG ZEBRA RỐI MẮT)
  // =========================================================================
  if (d.remaining.length) {
    const sec = 'Các tiêu chí còn lại'
    next(sec)
    draw(sec, margin, y, 16, bold, C.ink)
    y += 21
    if (d.remainingSummary) {
      draw(d.remainingSummary + '.', margin, y, 8.5, font, C.muted)
      y += 18
    }

    const colCodeW = 46
    const colStatusW = 148
    const colMainX = margin + colCodeW
    const colMainW = span - colCodeW - colStatusW - 8

    const drawRemHeader = () => {
      surface(margin, y, span, 22, C.subtle, undefined, 2)
      caps('Mã', margin + 8, y + 6.5, 8.5, C.muted)
      caps('Tiêu chí & căn cứ', colMainX, y + 6.5, 8.5, C.muted)
      const stLbl = 'TRẠNG THÁI'
      draw(stLbl, width - margin - 8 - bold.widthOfTextAtSize(stLbl, 8.5), y + 6.5, 8.5, bold, C.muted)
      y += 26
    }

    drawRemHeader()
    for (const item of d.remaining) {
      const f = item.finding
      const t = TONE[f.status]
      const titleLines = wrap(f.title, 10, colMainW, bold)
      const evLines = item.keepEvidence ? wrap(`Giữ minh chứng: ${item.keepEvidence}`, 8.5, colMainW, font) : []
      const dosLines = item.dossierLine ? wrap(`Hồ sơ: ${item.dossierLine}`, 8.5, colMainW, font) : []
      const citeLines = wrap(`Căn cứ: ${item.cites}`, 8.5, colMainW, font)
      const rowH =
        11 +
        titleLines.length * 13.2 +
        (evLines.length ? 2 + evLines.length * 11 : 0) +
        (dosLines.length ? 2 + dosLines.length * 11 : 0) +
        2 +
        citeLines.length * 11
      if (rowH > bottom - top - 28) throw new Error('Dòng bảng quá dài')
      if (y + rowH > bottom) {
        next(sec)
        drawRemHeader()
      }
      const rTop = y
      draw(f.id, margin + 8, rTop + 1, 9.5, bold, t.ink)
      drawPill(f.status, width - margin, rTop - 1, { right: true })
      print(titleLines, 10, 13.2, bold, C.ink, colMainX)
      if (evLines.length) {
        y += 2
        print(evLines, 8.5, 11, font, C.ink2, colMainX)
      }
      if (dosLines.length) {
        y += 2
        print(dosLines, 8.5, 11, font, C.ink2, colMainX)
      }
      y += 2
      print(citeLines, 8.5, 11, font, C.muted, colMainX)
      y = rTop + rowH - 5
      rule(y, C.hairline)
      y += 7
    }
  }

  // =========================================================================
  // PHỤ LỤC 2 — GỢI Ý VẬN HÀNH (2 CỘT THOÁNG — BỎ CỘT LẶP "GỢI Ý")
  // =========================================================================
  if (d.tips.length) {
    const sec = 'Gợi ý vận hành'
    next(sec)
    draw(sec, margin, y, 16, bold, C.ink)
    y += 21
    draw('Khuyến nghị thực hành gắn với các mục đang mở, không phát sinh yêu cầu pháp lý mới.', margin, y, 8.5, font, C.muted)
    y += 18

    const numW = 34
    const bodyX = margin + numW
    const bodyW = span - numW

    const drawTipHeader = () => {
      surface(margin, y, span, 22, C.subtle, undefined, 2)
      caps('#', margin + 8, y + 6.5, 8.5, C.muted)
      caps('Khuyến nghị  ·  Tiêu chí liên quan', bodyX, y + 6.5, 8.5, C.muted)
      y += 28
    }

    drawTipHeader()
    for (const tip of d.tips) {
      const idStr = tip.ids.join(', ')
      const titleLines = wrap(`${tip.title}  ·  ${idStr}`, 10, bodyW, bold)
      const bodyLines = wrap(tip.body, 10, bodyW, font)
      const rowH = titleLines.length * 14 + 3 + bodyLines.length * 14.2 + 16
      if (rowH > bottom - top - 28) throw new Error('Dòng bảng quá dài')
      if (y + rowH > bottom) {
        next(sec)
        drawTipHeader()
      }
      const rTop = y
      draw(tip.num, margin + 8, rTop, 10.5, bold, C.accent)
      print(titleLines, 10, 14, bold, C.ink, bodyX)
      y += 3
      print(bodyLines, 10, 14.2, font, C.ink2, bodyX)
      y = rTop + rowH - 8
      rule(y, C.hairline)
      y += 10
    }
  }

  // =========================================================================
  // PHỤ LỤC 3 — VĂN BẢN ĐỐI CHIẾU (GỌN SẠCH + LIÊN KẾT NGẮT ĐẸP)
  // =========================================================================
  if (d.sources.length) {
    const sec = 'Văn bản đối chiếu'
    next(sec)
    draw(sec, margin, y, 16, bold, C.ink)
    y += 21
    draw('Danh mục văn bản áp dụng cho cấu hình và giai đoạn này  ·  Nhấn đường dẫn để mở trang ngoài.', margin, y, 8.5, font, C.muted)
    y += 18

    const colIdW = 34
    const colSrcX = margin + colIdW
    const colSrcW = span - colIdW

    const drawSrcHeader = () => {
      surface(margin, y, span, 22, C.subtle, undefined, 2)
      caps('Mã', margin + 8, y + 6.5, 8.5, C.muted)
      caps('Tên văn bản  ·  Liên kết mở trang bên ngoài', colSrcX, y + 6.5, 8.5, C.muted)
      y += 28
    }

    drawSrcHeader()
    for (const src of d.sources) {
      const titleLines = wrap(src.title, 10, colSrcW, bold)
      const urlLines = wrap(src.url, 8.5, colSrcW, font, false)
      const rowH = titleLines.length * 14 + 2 + urlLines.length * 11.8 + 14
      if (rowH > bottom - top - 28) throw new Error('Dòng bảng quá dài')
      if (y + rowH > bottom) {
        next(sec)
        drawSrcHeader()
      }
      const rTop = y
      draw(src.id, margin + 8, rTop, 10, bold, C.accent)
      print(titleLines, 10, 14, bold, C.ink, colSrcX)
      y += 2
      const linkTop = y
      page.node.addAnnot(doc.context.register(doc.context.obj({
        Type: 'Annot',
        Subtype: 'Link',
        Border: [0, 0, 0],
        Rect: [colSrcX, height - linkTop - urlLines.length * 11.8, width - margin, height - linkTop],
        A: { Type: 'Action', S: 'URI', URI: PDFString.of(src.url) },
      })))
      print(urlLines, 8.5, 11.8, font, C.accent, colSrcX)
      y = rTop + rowH - 7
      rule(y, C.hairline)
      y += 9
    }
  }

  // =========================================================================
  // CHÂN TRANG ĐỒNG NHẤT
  // =========================================================================
  const pages = doc.getPages()
  pages.forEach((p, i) => {
    page = p
    rule(height - 58, C.border, margin, span, 0.55)
    draw(`Tuân thủ số · Qoreveil × Luật Tân Sơn  ·  ${d.stageLabel}`, margin, height - 53, 8.5, font, C.muted)
    const n = `Trang ${i + 1} / ${pages.length}`
    draw(n, width - margin - bold.widthOfTextAtSize(n, 8.5), height - 53, 8.5, bold, C.ink)
  })

  return doc.save()
}
