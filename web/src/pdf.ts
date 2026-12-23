import fontkit from '@pdf-lib/fontkit'
import {
  LineCapStyle,
  PageSizes,
  PDFDocument,
  PDFHexString,
  PDFName,
  PDFString,
  rgb,
  type PDFFont,
  type PDFPage,
  type PDFRef,
  type RGB,
} from 'pdf-lib'
import sansRegular from './assets/fonts/IBMPlexSans-Regular.ttf?inline'
import sansSemiBold from './assets/fonts/IBMPlexSans-SemiBold.ttf?inline'
import sansBold from './assets/fonts/IBMPlexSans-Bold.ttf?inline'
import serifMedium from './assets/fonts/IBMPlexSerif-Medium.ttf?inline'
import { policy, ready } from './gate'
import { buildReportDoc, STATUS_ORDER, type OpenItem } from './report-doc'
import type { OperationalProfile } from './operational-profile'
import type { Report, ReportExportOptions, Status } from './types'
import { UI_COPY } from './ui/copy'

const [width, height] = PageSizes.A4
const mm = 72 / 25.4

// "Hồ sơ tư vấn" geometry: 48 mm rail left, ~133 mm content column, right margin >= 15 mm.
const railWidth = 48 * mm
const railPadL = 5.5 * mm
const railPadR = 4 * mm
const railInnerW = railWidth - railPadL - railPadR
const railTop = 14 * mm
const railBottom = 11 * mm
const mainX = railWidth + 13 * mm
const rightMargin = 15 * mm
const contentRight = width - rightMargin
const span = contentRight - mainX
const top = 48
const bottom = height - 68
const usableH = bottom - top
const footerRuleAt = height - 58
const footerTextAt = height - 53

function hex(h: string): RGB {
  const n = parseInt(h.slice(1), 16)
  return rgb((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255)
}

// Carbon White Editorial palette (DESIGN.md tokens).
const C = {
  soft: hex('#f7fafe'),
  white: hex('#ffffff'),
  ink: hex('#0f172a'),
  ink2: hex('#334155'),
  muted: hex('#475569'),
  subtle: hex('#58677c'),
  accent: hex('#0a58e5'),
  accentHover: hex('#0744b8'),
  accentStrong: hex('#0849c4'),
  accentSoft: hex('#eef5ff'),
  accentBorder: hex('#b8d2fd'),
  hairline: hex('#dfe6f0'),
  lineStrong: hex('#bac8dc'),
  darkLine: hex('#70829a'),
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

type SectionId = 'overview' | 'priorities' | 'map' | 'details' | 'appendix'

const SECTIONS: readonly { id: SectionId; num: string; label: string }[] = [
  { id: 'overview', num: '01', label: 'Tổng quan' },
  { id: 'priorities', num: '02', label: 'Việc nên ưu tiên' },
  { id: 'map', num: '03', label: 'Bản đồ vấn đề' },
  { id: 'details', num: '04', label: 'Chi tiết tiêu chí' },
  { id: 'appendix', num: '05', label: 'Phụ lục & căn cứ' },
]

interface PageInfo {
  page: PDFPage
  section: SectionId
  findingAreas: Map<string, number>
}

interface PendingFindingLink {
  pageIndex: number
  rect: [number, number, number, number]
  findingId: string
}

interface OutlineSpec {
  title: string
  pageIndex: number
  destY: number
  children?: OutlineSpec[]
}

interface StyledLine {
  text: string
  size: number
  lead: number
  face: PDFFont
  color: RGB
}

function cleanText(text: string): string {
  return text.normalize('NFC').replaceAll('∈', ' thuộc ').replaceAll('→', '->')
}

function roundedPath(w: number, h: number, r: number): string {
  const rr = Math.min(r, w / 2, h / 2)
  return `M ${rr} 0 H ${w - rr} Q ${w} 0 ${w} ${rr} V ${h - rr} Q ${w} ${h} ${w - rr} ${h} H ${rr} Q 0 ${h} 0 ${h - rr} V ${rr} Q 0 0 ${rr} 0 Z`
}

const decodedFonts = new Map<string, Uint8Array>()
function decodeDataUrl(url: string): Uint8Array {
  const cached = decodedFonts.get(url)
  if (cached) return cached
  const b64 = url.slice(url.indexOf(',') + 1)
  const bin = atob(b64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  decodedFonts.set(url, bytes)
  return bytes
}

const timeFormatter = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

const dateFormatter = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

type FaceKey = 'regular' | 'semi' | 'bold' | 'serif'
const moduleWidthCache: Record<FaceKey, Map<string, number>> = {
  regular: new Map(),
  semi: new Map(),
  bold: new Map(),
  serif: new Map(),
}

export async function makePdf(report: Report, operationalProfile?: OperationalProfile, opts?: ReportExportOptions): Promise<Uint8Array> {
  if (!await ready || report.release !== policy.release) throw new Error('Không khớp phiên bản báo cáo')
  const isSample = Boolean(opts?.sample)
  const doc = await PDFDocument.create({ updateMetadata: false })
  doc.registerFontkit(fontkit)
  const [font, semi, bold, serif] = await Promise.all([
    doc.embedFont(decodeDataUrl(sansRegular)),
    doc.embedFont(decodeDataUrl(sansSemiBold)),
    doc.embedFont(decodeDataUrl(sansBold)),
    doc.embedFont(decodeDataUrl(serifMedium)),
  ])
  const faceKey = new Map<PDFFont, FaceKey>([
    [font, 'regular'],
    [semi, 'semi'],
    [bold, 'bold'],
    [serif, 'serif'],
  ])
  const d = buildReportDoc(report, operationalProfile)
  const { findings, counts } = report
  const labels = d.labels

  const generated = new Date(report.generatedAt)
  const timeLabel = timeFormatter.format(generated)
  const dateLabel = dateFormatter.format(generated)
  const dottedDate = dateLabel.replaceAll('/', '.')

  const priorityNumById = new Map(d.priorities.map(p => [p.finding.id, p.num]))

  // ---- document/page state -------------------------------------------------
  const pages: PageInfo[] = []
  const sectionMap = new Map<SectionId, { pageIndex: number; yTop: number }>()
  const findingMap = new Map<string, { pageIndex: number; yTop: number }>()
  const outlineFindings: OutlineSpec[] = []
  const pendingFindingLinks: PendingFindingLink[] = []
  let page!: PDFPage
  let pageIndex = -1
  let currentSection: SectionId = 'overview'
  let y = top
  let activeFinding: OpenItem | null = null

  function addPage(section: SectionId): number {
    page = doc.addPage(PageSizes.A4)
    pageIndex = pages.length
    currentSection = section
    pages.push({ page, section, findingAreas: new Map() })
    y = top
    return pageIndex
  }

  function creditArea(id: string, amount: number) {
    const info = pages[pageIndex]
    info.findingAreas.set(id, (info.findingAreas.get(id) ?? 0) + amount)
  }

  // ---- typography / drawing primitives ------------------------------------
  // Fontkit layout is expensive; cache unit widths at 1000pt across calls by face key.
  function measure(face: PDFFont, text: string, size: number): number {
    const fk = faceKey.get(face)
    if (!fk) return face.widthOfTextAtSize(text, size)
    const cache = moduleWidthCache[fk]
    let unitWidth = cache.get(text)
    if (unitWidth === undefined) {
      unitWidth = face.widthOfTextAtSize(text, 1000)
      cache.set(text, unitWidth)
    }
    return unitWidth * (size / 1000)
  }

  // Editorial wrap: glues citations/codes/middle-dots, wraps URLs cleanly, prevents 1-word widows.
  function wrap(text: string, size = 10, limit = span, face: PDFFont = font, antiWidow = true): string[] {
    const lines: string[] = []
    const space = measure(face, ' ', size)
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
          if (measure(face, joined, size) <= limit) {
            tokens[tokens.length - 1] = joined
            continue
          }
        }
        if (cur === 'Bộ' && rawWords[i + 1] === 'Công' && rawWords[i + 2]?.startsWith('an')) {
          const joined = `${cur} ${rawWords[i + 1]} ${rawWords[i + 2]}`
          if (measure(face, joined, size) <= limit) {
            tokens.push(joined)
            i += 2
            continue
          }
        }
        if (i + 2 < rawWords.length && cur === 'Mẫu' && rawWords[i + 1] === 'số' && rawWords[i + 2].length <= 10) {
          const joined = `${cur} ${rawWords[i + 1]} ${rawWords[i + 2]}`
          if (measure(face, joined, size) <= limit) {
            tokens.push(joined)
            i += 2
            continue
          }
        }
        if (i + 2 < rawWords.length && /^[A-Z]$/.test(cur) && rawWords[i + 1] === 'Điều') {
          const joined = `${cur} ${rawWords[i + 1]} ${rawWords[i + 2]}`
          if (measure(face, joined, size) <= limit) {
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
          if (measure(face, joined, size) <= limit) {
            tokens.push(joined)
            i++
            continue
          }
        }
        if (i + 1 < rawWords.length && /^\(?[A-Z]{1,2}\d{2}:$/.test(cur) && rawWords[i + 1].length <= 16) {
          const joined = `${cur} ${rawWords[i + 1]}`
          if (measure(face, joined, size) <= limit) {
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
        const length = measure(face, word, size)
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
          const cw = measure(face, chunk, size)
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
            const adv = measure(face, char, size)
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
              measure(face, candLast, size) <= limit &&
              measure(face, candPrev, size) >= limit * 0.45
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

  const pageFace = new WeakMap<PDFPage, PDFFont>()
  function draw(text: string, x: number, at: number, size = 10, face: PDFFont = font, color: RGB = C.ink) {
    if (!text) return
    const safe = Math.max(8.5, size)
    // pdf-lib registers a new font resource key whenever `font` is passed to drawText.
    // Reuse the page's active font and only switch when the face really changes.
    if (pageFace.get(page) !== face) {
      page.setFont(face)
      pageFace.set(page, face)
    }
    page.drawText(cleanText(text), { x, y: height - at - safe, size: safe, color })
  }

  function drawRight(text: string, at: number, size: number, face: PDFFont, color: RGB, rightX = contentRight) {
    draw(text, rightX - measure(face, cleanText(text), size), at, size, face, color)
  }

  function caps(text: string, x: number, at: number, size = 8.5, color: RGB = C.muted, face: PDFFont = semi) {
    draw(text.toLocaleUpperCase('vi-VN'), x, at, size, face, color)
  }

  function rule(at: number, color: RGB = C.hairline, x = mainX, w = span, thickness = 0.55) {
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
    return 6 + 8.5 + 4 + measure(semi, labels[status] + suffix, 8.5) + 6
  }

  function drawPill(status: Status, x: number, at: number, opts: { right?: boolean; suffix?: string } = {}): number {
    const suffix = opts.suffix ?? ''
    const label = labels[status] + suffix
    const w = pillWidth(status, suffix)
    const h = 16
    const left = opts.right ? x - w : x
    const t = TONE[status]
    surface(left, at, w, h, t.bg, t.line, 2)
    drawStatusIcon(status, left + 5.5, at + 3.8, 8.5, t.ink)
    draw(label, left + 18, at + 3.2, 8.5, semi, t.ink)
    return w
  }

  function drawBrandMark(x: number, at: number, size: number) {
    const s = size / 24
    const opts = { x, y: height - at, scale: s }
    page.drawSvgPath('M12 2.42L20.25 7.18L16.5 9.35L12 6.75L7.5 9.35L3.75 7.18Z', { ...opts, color: C.accent })
    page.drawSvgPath('M3.75 9.49L11 13.68V21.58L7.68 19.67V15.59L3.75 13.32Z', { ...opts, color: C.ink })
    page.drawSvgPath('M20.25 9.49L13 13.68V21.58L16.32 19.67V15.59L20.25 13.32Z', { ...opts, color: C.ink })
  }

  function checkbox(x: number, at: number, size = 6, color: RGB = C.accent) {
    page.drawRectangle({
      x,
      y: height - at - size,
      width: size,
      height: size,
      color: C.white,
      borderColor: color,
      borderWidth: 0.8,
    })
  }

  // ---- flow / pagination helpers ------------------------------------------
  function breakPage() {
    addPage(currentSection)
    if (currentSection === 'details' && activeFinding) {
      drawFindingHeader(activeFinding, true)
    }
  }

  function creditActive(amount: number) {
    if (activeFinding) creditArea(activeFinding.finding.id, amount)
  }

  function flowLines(
    lines: string[],
    size: number,
    lead: number,
    face: PDFFont,
    color: RGB,
    x = mainX,
    credit = true,
  ) {
    for (const text of lines) {
      if (y + lead > bottom) breakPage()
      draw(text, x, y, size, face, color)
      y += lead
      if (credit) creditActive(lead)
    }
  }

  function drawLabel(text: string, nextH = 14, color: RGB = C.accentStrong, lineColor: RGB = C.accent) {
    if (y + 18 + nextH > bottom) breakPage()
    page.drawLine({
      start: { x: mainX, y: height - (y + 4.5) },
      end: { x: mainX + 10, y: height - (y + 4.5) },
      thickness: 1.2,
      color: lineColor,
    })
    draw(text.toLocaleUpperCase('vi-VN'), mainX + 15, y, 8.5, semi, color)
    y += 15
    creditActive(15)
  }

  function drawLabelPara(
    label: string,
    text: string,
    opts: { size?: number; lead?: number; face?: PDFFont; color?: RGB; labelColor?: RGB; nextLead?: number } = {},
  ) {
    const size = opts.size ?? 10
    const lead = opts.lead ?? 15.5
    const face = opts.face ?? font
    const color = opts.color ?? C.ink2
    const lines = wrap(text, size, span, face)
    drawLabel(label, Math.max(lead, opts.nextLead ?? 0), opts.labelColor ?? C.accentStrong)
    flowLines(lines, size, lead, face, color)
    y += 11
  }

  function drawBoxed(label: string, body: StyledLine[], bg: RGB, border: RGB, labelColor: RGB = C.accentStrong) {
    if (!body.length) return
    const padX = 10
    const padT = 9
    const padB = 10
    const labelH = 15
    let idx = 0
    while (idx < body.length) {
      if (y + padT + labelH + body[idx].lead + padB > bottom) breakPage()
      const boxTop = y
      const avail = bottom - boxTop - padT - labelH - padB
      const chunk: StyledLine[] = []
      let used = 0
      while (idx < body.length && used + body[idx].lead <= avail) {
        chunk.push(body[idx])
        used += body[idx].lead
        idx++
      }
      if (!chunk.length) {
        chunk.push(body[idx])
        used += body[idx].lead
        idx++
      }
      const boxH = padT + labelH + used + padB
      surface(mainX, boxTop, span, boxH, bg, border, 2)
      caps(label, mainX + padX, boxTop + padT, 8.5, labelColor, semi)
      let lineY = boxTop + padT + labelH
      for (const ln of chunk) {
        draw(ln.text, mainX + padX, lineY, ln.size, ln.face, ln.color)
        lineY += ln.lead
      }
      y = boxTop + boxH + 14
      creditActive(boxH + 14)
    }
  }

  function styledLines(
    text: string,
    size: number,
    lead: number,
    face: PDFFont,
    color: RGB,
    limit = span - 20,
  ): StyledLine[] {
    return wrap(text, size, limit, face).map(line => ({ text: line, size, lead, face, color }))
  }

  // ---- section chrome ------------------------------------------------------
  function drawSectionStart(id: SectionId, note?: string) {
    const meta = SECTIONS.find(s => s.id === id)!
    if (!sectionMap.has(id)) {
      sectionMap.set(id, { pageIndex, yTop: height - y })
    }
    draw(meta.num, mainX, y, 10.5, serif, C.accent)
    caps(meta.label, mainX + 24, y + 1.5, 8.5, C.ink, bold)
    if (note) drawRight(note, y + 1, 8.5, font, C.subtle)
    y += 15
    rule(y, C.hairline)
    y += 18
  }

  // ---- finding detail header/body -----------------------------------------
  function measureFindingHeader(item: OpenItem, continued: boolean): number {
    if (continued) {
      const lines = wrap(item.finding.title, 12.5, span, serif)
      return 20 + lines.length * 16.5 + 6
    }
    const lines = wrap(item.finding.title, 18, span - 94, serif)
    return 22 + lines.length * 23.5 + 4
  }

  function drawFindingHeader(item: OpenItem, continued: boolean) {
    const f = item.finding
    const t = TONE[f.status]
    const headerTop = y
    if (continued) {
      const pw = drawPill(f.status, mainX, headerTop)
      caps(`${f.id}  ·  tiếp theo`, mainX + pw + 9, headerTop + 3.5, 8.5, t.ink, semi)
      const lines = wrap(f.title, 12.5, span, serif)
      let cy = headerTop + 21
      for (const line of lines) {
        draw(line, mainX, cy, 12.5, serif, C.ink)
        cy += 16.5
      }
      const used = cy - headerTop + 4
      y = headerTop + used
      creditArea(f.id, used)
      return
    }

    const pw = drawPill(f.status, mainX, headerTop)
    const tag = item.topicLabel.toLocaleUpperCase('vi-VN')
    const tagW = measure(semi, tag, 8.5) + 12
    surface(mainX + pw + 6, headerTop, tagW, 16, C.white, C.hairline, 2)
    draw(tag, mainX + pw + 12, headerTop + 3.2, 8.5, semi, C.muted)

    const codeW = measure(serif, f.id, 22)
    draw(f.id, contentRight - codeW, headerTop - 1, 22, serif, C.accent)
    const prio = priorityNumById.get(f.id)
    if (prio) {
      const prioText = `ƯU TIÊN ${prio}`
      drawRight(prioText, headerTop + 27, 8.5, semi, C.muted)
    }

    const titleLines = wrap(f.title, 18, span - 94, serif)
    let cy = headerTop + 22
    for (const line of titleLines) {
      draw(line, mainX, cy, 18, serif, C.ink)
      cy += 23.5
    }
    const used = cy - headerTop + 4
    y = headerTop + used
    creditArea(f.id, used)
  }

  function drawDefinitions(item: OpenItem) {
    const f = item.finding
    const labelW = 74
    const gap = 10
    const valueW = span - labelW - gap
    const rows = [
      { label: 'Chuyên đề', value: item.topicLabel },
      { label: 'Chủ trì', value: f.owner },
      { label: 'Minh chứng', value: f.evidence },
    ]
    for (const row of rows) {
      const labelLines = wrap(row.label.toLocaleUpperCase('vi-VN'), 8.5, labelW, semi, false)
      const valueLines = wrap(row.value, 9.5, valueW, font)
      const rowH = Math.max(labelLines.length * 11.5, valueLines.length * 14) + 10
      if (y + rowH > bottom) breakPage()
      const rTop = y
      rule(rTop, C.hairline)
      labelLines.forEach((line, i) => draw(line, mainX, rTop + 7 + i * 11.5, 8.5, semi, C.subtle))
      valueLines.forEach((line, i) => draw(line, mainX + labelW + gap, rTop + 6 + i * 14, 9.5, font, C.ink2))
      y = rTop + rowH
      creditArea(f.id, rowH)
    }
    rule(y, C.hairline)
    y += 18
    creditArea(f.id, 18)
  }

  function drawCites(item: OpenItem) {
    const f = item.finding
    const cites = f.cites
    if (!cites.length) return
    const colGap = 12
    const colW = (span - colGap) / 2
    const entries = cites.map(c => ({
      source: c.source,
      lines: wrap(c.pin, 9, colW - 19, font),
    }))
    const rowHeight = (a?: (typeof entries)[number], b?: (typeof entries)[number]) =>
      Math.max((a?.lines.length ?? 0) * 13.3, (b?.lines.length ?? 0) * 13.3, 14) + 6
    const rows: ((typeof entries)[number] | undefined)[][] = []
    for (let i = 0; i < entries.length; i += 2) rows.push([entries[i], entries[i + 1]])

    if (y + 15 + rowHeight(rows[0][0], rows[0][1]) > bottom) breakPage()
    drawLabel('Căn cứ pháp lý', 0)
    rows.forEach(row => {
      const rh = rowHeight(row[0], row[1])
      if (y + rh > bottom) {
        breakPage()
        drawLabel('Căn cứ pháp lý', 0)
      }
      const rTop = y
      row.forEach((entry, col) => {
        if (!entry) return
        const x = mainX + col * (colW + colGap)
        surface(x, rTop + 0.5, 13, 13, C.white, C.lineStrong, 2)
        const sw = measure(semi, entry.source, 8.5)
        draw(entry.source, x + (13 - sw) / 2, rTop + 2.2, 8.5, semi, C.accentStrong)
        entry.lines.forEach((line, li) => draw(line, x + 18, rTop + li * 13.3, 9, font, C.ink2))
      })
      y = rTop + rh
      creditArea(f.id, rh)
    })
    y += 2
    y += 12
    creditArea(f.id, 12)
  }

  function drawDossier(item: OpenItem) {
    const dossier = item.dossier
    if (!dossier) return
    const f = item.finding
    const leftW = 164
    const gap = 14
    const rightX = mainX + leftW + gap
    const rightW = span - leftW - gap
    const kindLines = wrap(dossier.kind, 10, leftW, semi)
    const triggerLines = wrap(`${dossier.lead} ${dossier.trigger}`, 9, leftW - 16, font)
    const triggerBoxH = triggerLines.length * 13.3 + 12
    const leftH = kindLines.length * 14.8 + 6 + triggerBoxH
    const attachments = dossier.attachments.map(att => wrap(att, 9, rightW - 12, font))
    const rightH = 15 + attachments.reduce((sum, lines) => sum + lines.length * 13.3 + 4, 0)
    const pinsLines = wrap(`Căn cứ hồ sơ: ${dossier.pins}`, 9, span, font)
    const pinsH = pinsLines.length * 13.3
    const totalH = Math.max(leftH, rightH) + 8 + pinsH

    if (15 + totalH <= usableH) {
      if (y + 15 + totalH + 14 > bottom) breakPage()
      drawLabel('Hồ sơ cần chuẩn bị', 0)
      const topY = y
      let ly = topY
      kindLines.forEach((line, i) => draw(line, mainX, ly + i * 14.8, 10, semi, C.ink))
      ly += kindLines.length * 14.8 + 6
      surface(mainX, ly, leftW, triggerBoxH, C.soft, C.hairline, 2)
      triggerLines.forEach((line, i) => draw(line, mainX + 8, ly + 6 + i * 13.3, 9, font, C.muted))
      let ry = topY
      caps('Thành phần', rightX, ry, 8.5, C.subtle, semi)
      ry += 15
      attachments.forEach(lines => {
        checkbox(rightX, ry + 2.5, 6)
        lines.forEach((line, i) => draw(line, rightX + 12, ry + i * 13.3, 9, font, C.ink2))
        ry += lines.length * 13.3 + 4
      })
      let by = topY + Math.max(leftH, rightH) + 8
      pinsLines.forEach((line, i) => draw(line, mainX, by + i * 13.3, 9, font, C.muted))
      by += pinsH
      y = by + 14
      creditArea(f.id, y - topY + 15)
      return
    }

    // Very long dossiers flow full-width instead of clipping.
    drawLabel('Hồ sơ cần chuẩn bị', 13)
    flowLines(kindLines, 10, 14.8, semi, C.ink)
    y += 4
    drawLabelPara('Mốc & điều kiện', `${dossier.lead} ${dossier.trigger}`, { size: 9, lead: 13.3, color: C.muted })
    caps('Thành phần', mainX, y, 8.5, C.subtle, semi)
    y += 15
    creditActive(15)
    for (const lines of attachments) {
      if (y + 13.3 > bottom) breakPage()
      checkbox(mainX, y + 2, 6)
      flowLines(lines, 9, 13.3, font, C.ink2, mainX + 12)
      y += 4
    }
    y += 4
    flowLines(pinsLines, 9, 13.3, font, C.muted)
    y += 14
  }

  // ---- rail / footer / links / outlines -----------------------------------
  function rectFromTop(x: number, atTop: number, w: number, h: number): [number, number, number, number] {
    return [x, height - atTop - h, x + w, height - atTop]
  }

  function addUriLink(targetPage: PDFPage, rect: [number, number, number, number], url: string) {
    targetPage.node.addAnnot(doc.context.register(doc.context.obj({
      Type: 'Annot',
      Subtype: 'Link',
      Border: [0, 0, 0],
      Rect: rect,
      A: { Type: 'Action', S: 'URI', URI: PDFString.of(url) },
    })))
  }

  function addGoToLink(targetPage: PDFPage, rect: [number, number, number, number], destPage: PDFPage, destY: number) {
    const dest = doc.context.obj([destPage.ref, PDFName.of('FitH'), Math.max(0, Math.min(height, destY))])
    targetPage.node.addAnnot(doc.context.register(doc.context.obj({
      Type: 'Annot',
      Subtype: 'Link',
      Border: [0, 0, 0],
      Rect: rect,
      A: doc.context.obj({ Type: 'Action', S: 'GoTo', D: dest }),
    })))
  }

  const railStatic = {
    editionLines: wrap(d.editionLabel, 8.5, railInnerW, font),
    tocInactive: SECTIONS.map(section => wrap(section.label, 8.5, railInnerW - 18, font)),
    tocActive: SECTIONS.map(section => wrap(section.label, 8.5, railInnerW - 18, semi)),
    badgeLines: Object.fromEntries(
      STATUS_ORDER.map(status => [status, wrap(labels[status], 8.5, railInnerW - 36, semi)]),
    ) as Record<Status, string[]>,
    cobrand: (() => {
      const q = 'Qoreveil'
      const xMark = '×'
      const l = 'Luật Tân Sơn'
      const raw = measure(serif, q, 9.5) + 8 + measure(font, xMark, 9.5) + 8 + measure(serif, l, 9.5)
      const size = Math.max(8.5, Math.min(9.5, (9.5 * railInnerW) / raw))
      return { q, xMark, l, size, qW: measure(serif, q, size), xW: measure(font, xMark, size) }
    })(),
  }

  function drawRailForPage(info: PageInfo, index: number, total: number) {
    const railPage = info.page
    const previous = page
    page = railPage
    const x = railPadL
    page.drawRectangle({ x: 0, y: 0, width: railWidth, height, color: C.soft })
    page.drawLine({
      start: { x: railWidth, y: 0 },
      end: { x: railWidth, y: height },
      thickness: 0.65,
      color: C.hairline,
    })

    // Brand + co-brand (single line fitted between 8.5 pt and 9.5 pt; never below 8.5 pt)
    drawBrandMark(x, railTop - 1, 10.5)
    draw('Tuân thủ số', x + 16, railTop + 0.5, 9.5, bold, C.ink)
    const cobrandY = railTop + 22
    const { q, xMark, l, size: cobrandSize, qW, xW } = railStatic.cobrand
    draw(q, x, cobrandY, cobrandSize, serif, C.ink)
    draw(xMark, x + qW + 4, cobrandY, cobrandSize, font, C.accent)
    draw(l, x + qW + 4 + xW + 4, cobrandY, cobrandSize, serif, C.ink)

    rule(railTop + 43, C.hairline, x, railInnerW, 0.55)
    caps('Hồ sơ rà soát', x, railTop + 58, 8.5, C.accentStrong, bold)
    draw(dottedDate, x, railTop + 74, 9, semi, C.ink2)
    let editionY = railTop + 89
    for (const line of railStatic.editionLines) {
      draw(line, x, editionY, 8.5, font, C.subtle)
      editionY += 11
    }
    draw(report.release, x, editionY, 8.5, font, C.subtle)

    // TOC
    const tocTop = editionY + 28
    caps('Mục lục', x, tocTop, 8.5, C.subtle, semi)
    let tocY = tocTop + 18
    SECTIONS.forEach((section, sectionIdx) => {
      const active = section.id === info.section
      const labelLines = active ? railStatic.tocActive[sectionIdx] : railStatic.tocInactive[sectionIdx]
      const rowH = Math.max(labelLines.length * 11.5, 11) + 11
      if (active) {
        page.drawRectangle({
          x: 0,
          y: height - (tocY + rowH - 2),
          width: 2,
          height: rowH - 4,
          color: C.accent,
        })
      }
      draw(section.num, x, tocY + 1, 9, serif, active ? C.accent : C.subtle)
      labelLines.forEach((line, i) => draw(line, x + 18, tocY + 1 + i * 11.5, 8.5, active ? semi : font, active ? C.ink : C.muted))
      const dest = sectionMap.get(section.id)
      if (dest) {
        const destPage = pages[dest.pageIndex].page
        addGoToLink(railPage, rectFromTop(x, tocY - 1, railInnerW, rowH), destPage, dest.yTop + 12)
      }
      tocY += rowH
    })

    // "Đang xem" block
    if (info.section === 'details') {
      let majorId: string | undefined
      let majorArea = 0
      for (const [id, area] of info.findingAreas) {
        if (area > majorArea) {
          majorId = id
          majorArea = area
        }
      }
      const viewItem = majorId ? d.open.find(item => item.finding.id === majorId) : undefined
      if (viewItem) {
        const f = viewItem.finding
        const t = TONE[f.status]
        const boxX = x
        const boxW = railInnerW
        const boxTop = tocY + 12
        const innerX = boxX + 8
        const innerW = boxW - 16
        const topicLines = wrap(viewItem.topicLabel, 8.5, innerW, semi)
        const badgeLines = railStatic.badgeLines[f.status]
        const badgeH = Math.max(16, badgeLines.length * 10.5 + 7)
        const boxH = 10 + 11 + 22 + topicLines.length * 11 + 6 + badgeH + 9
        surface(boxX, boxTop, boxW, boxH, C.white, C.accentBorder, 2)
        caps('Đang xem', innerX, boxTop + 9, 8.5, C.subtle, semi)
        draw(f.id, innerX, boxTop + 22, 18, serif, C.accent)
        let ty = boxTop + 45
        topicLines.forEach(line => {
          draw(line, innerX, ty, 8.5, semi, C.ink)
          ty += 11
        })
        ty += 6
        surface(innerX, ty, innerW, badgeH, t.bg, t.line, 2)
        drawStatusIcon(f.status, innerX + 4, ty + 4, 8, t.ink)
        badgeLines.forEach((line, i) => draw(line, innerX + 15, ty + (badgeLines.length > 1 ? 4 + i * 10.5 : 3.2), 8.5, semi, t.ink))
      }
    }

    // Rail bottom
    const bottomRule = height - railBottom - 46
    rule(bottomRule, C.hairline, x, railInnerW, 0.55)
    draw(`${findings.length} tiêu chí`, x, bottomRule + 9, 8.5, font, C.subtle)
    draw('Thông tin tự khai', x, bottomRule + 22, 8.5, font, C.subtle)
    draw(`Trang ${index + 1}`, x, height - railBottom - 10, 8.5, semi, C.ink)
    const totalLabel = `/ ${total}`
    draw(totalLabel, railWidth - railPadR - measure(semi, totalLabel, 8.5), height - railBottom - 10, 8.5, semi, C.muted)

    // Content footer
    rule(footerRuleAt, C.hairline, mainX, span, 0.55)
    if (isSample) {
      draw(UI_COPY.sample.watermark, mainX, footerTextAt, 8.5, semi, C.accentStrong)
    } else {
      draw(`Tuân thủ số · Qoreveil × Luật Tân Sơn  ·  ${d.stageLabel}`, mainX, footerTextAt, 8.5, font, C.muted)
    }
    const pageLabel = `Trang ${index + 1} / ${total}`
    drawRight(pageLabel, footerTextAt, 8.5, semi, C.ink)

    page = previous
  }

  function buildOutlines(specs: OutlineSpec[]) {
    if (!specs.length) return
    const outlinesRef = doc.context.nextRef()
    const makeLevel = (items: OutlineSpec[], parentRef: PDFRef): { first: PDFRef; last: PDFRef; count: number } => {
      const refs = items.map(() => doc.context.nextRef())
      const childStats = items.map((item, idx) => {
        if (!item.children?.length) return undefined
        return makeLevel(item.children, refs[idx])
      })
      items.forEach((item, idx) => {
        const ref = refs[idx]
        const dest = doc.context.obj([pages[item.pageIndex].page.ref, PDFName.of('FitH'), item.destY])
        const dict: Record<string, unknown> = {
          Title: PDFHexString.fromText(item.title),
          Parent: parentRef,
          Dest: dest,
        }
        if (idx > 0) dict.Prev = refs[idx - 1]
        if (idx < items.length - 1) dict.Next = refs[idx + 1]
        const kids = childStats[idx]
        if (kids) {
          dict.First = kids.first
          dict.Last = kids.last
          dict.Count = kids.count
        }
        doc.context.assign(ref, doc.context.obj(dict as Parameters<typeof doc.context.obj>[0]))
      })
      const count = items.length + childStats.reduce((sum, kids) => sum + (kids?.count ?? 0), 0)
      return { first: refs[0], last: refs[refs.length - 1], count }
    }
    const root = makeLevel(specs, outlinesRef)
    doc.context.assign(
      outlinesRef,
      doc.context.obj({
        Type: 'Outlines',
        First: root.first,
        Last: root.last,
        Count: root.count,
      }),
    )
    doc.catalog.set(PDFName.of('Outlines'), outlinesRef)
    doc.catalog.set(PDFName.of('PageMode'), PDFName.of('UseOutlines'))
  }

  // =========================================================================
  // TRANG 1 — TỔNG QUAN (HỒ SƠ TƯ VẤN)
  // =========================================================================
  addPage('overview')

  caps('Báo cáo rà soát tuân thủ số', mainX, top, 8.5, C.subtle, semi)
  drawRight(`TẠO LÚC ${timeLabel} · ${dateLabel}`, top, 8.5, font, C.subtle, contentRight)

  y = top + 34
  page.drawLine({
    start: { x: mainX, y: height - (y + 6) },
    end: { x: mainX + 17, y: height - (y + 6) },
    thickness: 1.4,
    color: C.accent,
  })
  caps('Rà soát tuân thủ số', mainX + 24, y, 8.5, C.accentStrong, bold)
  y += 22

  const coverTitle = wrap(d.flowLabel, 23, span, serif)
  coverTitle.forEach((line, i) => draw(line, mainX, y + i * 29, 23, serif, C.ink))
  y += coverTitle.length * 29 + 8

  const entityW = measure(semi, d.entityLabel, 9.5)
  const stageW = measure(font, d.stageLabel, 9.5)
  if (entityW + 8 + stageW <= span) {
    draw(d.entityLabel, mainX, y, 9.5, semi, C.ink)
    draw(`· ${d.stageLabel}`, mainX + entityW + 6, y, 9.5, font, C.muted)
    y += 18
  } else {
    const entityLines = wrap(d.entityLabel, 9.5, span, semi)
    entityLines.forEach(line => {
      draw(line, mainX, y, 9.5, semi, C.ink)
      y += 13
    })
    draw(d.stageLabel, mainX, y, 9.5, font, C.muted)
    y += 16
  }

  rule(y, C.hairline)
  y += 9
  const metaText = `Mốc quy định: ${report.asOf}   ·   Phạm vi: ${findings.length} tiêu chí   ·   Bản: ${d.editionLabel}   ·   Mã: ${report.release}`
  flowLines(wrap(metaText, 9, span, font), 9, 13.3, font, C.muted)
  y += 8
  rule(y, C.hairline)
  y += 24

  drawSectionStart('overview')

  // Hồ sơ đơn vị — definition table
  caps('Hồ sơ đơn vị', mainX, y, 8.5, C.accentStrong, bold)
  y += 17
  const profileRows = [
    { key: 'Tư cách chủ thể', value: d.entityLabel },
    { key: 'Giai đoạn sản phẩm', value: d.stageLabel },
    ...d.profileItems.map(item => ({ key: item.key || 'Phạm vi', value: item.value })),
  ]
  {
    const labelW = 92
    const gap = 10
    const valueW = span - labelW - gap
    for (const row of profileRows) {
      const labelLines = wrap(row.key.toLocaleUpperCase('vi-VN'), 8.5, labelW, semi, false)
      const valueLines = wrap(row.value, 9.5, valueW, font)
      const rowH = Math.max(labelLines.length * 11.5, valueLines.length * 14) + 10
      if (y + rowH > bottom) breakPage()
      const rTop = y
      rule(rTop, C.hairline)
      labelLines.forEach((line, i) => draw(line, mainX, rTop + 7 + i * 11.5, 8.5, semi, C.subtle))
      valueLines.forEach((line, i) => draw(line, mainX + labelW + gap, rTop + 6 + i * 14, 9.5, font, C.ink2))
      y = rTop + rowH
    }
    rule(y, C.hairline)
    y += 20
  }

  // Hồ sơ vận hành tự khai (tách biệt 49 kết luận pháp lý)
  if (d.operationalProfile?.groups.length) {
    drawLabel('Hồ sơ vận hành tự khai', 13, C.accentStrong, C.accent)
    flowLines(
      wrap('Bối cảnh hoạt động thực tế đã tích chọn — hiển thị tách biệt với các kết luận nghĩa vụ pháp lý Lean 4 bên dưới.', 9, span, font),
      9,
      13.3,
      font,
      C.muted,
    )
    y += 6
    for (const group of d.operationalProfile.groups) {
      const labelLines = wrap(group.label, 9.5, span, semi)
      if (y + labelLines.length * 14 + 8 > bottom) breakPage()
      flowLines(labelLines, 9.5, 14, semi, C.ink)
      for (const item of group.items) {
        flowLines(wrap(`• ${item}`, 9, span - 10, font), 9, 13.3, font, C.ink2, mainX + 8)
      }
      y += 6
    }
    rule(y, C.hairline)
    y += 18
  }

  // SC01 emergency strip
  if (d.incident) {
    const scLines = wrap(d.incident.action, 9.5, span - 24, font)
    const scH = 24 + scLines.length * 14 + 8
    if (y + scH + 16 > bottom) breakPage()
    surface(mainX, y, span, scH, TONE.GAP.bg, TONE.GAP.line, 2)
    const scTop = y
    drawStatusIcon('GAP', mainX + 10, scTop + 8, 9.5, TONE.GAP.ink)
    caps(`Khẩn · SC01 · ${d.incident.title}`, mainX + 24, scTop + 9, 8.5, TONE.GAP.ink, bold)
    scLines.forEach((line, i) => draw(line, mainX + 12, scTop + 24 + i * 14, 9.5, font, C.ink))
    y = scTop + scH + 16
  }

  // Diagnosis statement + 6-status ledger
  const diagLines = wrap(d.diagnosis, 12.5, span, serif)
  flowLines(diagLines, 12.5, 17.5, serif, C.ink)
  y += 14

  {
    const tileGap = 7
    const tileW = (span - 2 * tileGap) / 3
    const tileH = 54
    const ledgerH = tileH * 2 + tileGap
    if (y + ledgerH + 16 > bottom) breakPage()
    STATUS_ORDER.forEach((status, i) => {
      const x = mainX + (i % 3) * (tileW + tileGap)
      const at = y + Math.floor(i / 3) * (tileH + tileGap)
      const t = TONE[status]
      surface(x, at, tileW, tileH, C.white, C.hairline, 0)
      page.drawRectangle({ x, y: height - at - tileH, width: 2.5, height: tileH, color: t.ink })
      drawStatusIcon(status, x + 9, at + 8, 9, t.ink)
      const labelLines = wrap(labels[status], 8.5, tileW - 24, semi)
      labelLines.forEach((line, li) => draw(line, x + 22, at + 8 + li * 10.5, 8.5, semi, C.ink2))
      draw(String(counts[status]), x + 9, at + 29, 20, semi, t.ink)
    })
    y += ledgerH + 20
  }

  // Governance, scope limits, disclaimer
  rule(y, C.hairline)
  y += 12
  if (d.preBetaNote) {
    const noteLines = wrap(d.preBetaNote, 9.5, span, semi)
    flowLines(noteLines, 9.5, 14, semi, TONE.REVIEW.ink)
    y += 8
  }
  if (y + 15 + (d.excludedItems.length ? 13.3 : 0) > bottom) breakPage()
  caps('Phạm vi chưa xét', mainX, y, 8.5, C.subtle, semi)
  y += 15
  for (const item of d.excludedItems) {
    const lines = wrap(`• ${item}`, 9, span - 8, font)
    flowLines(lines, 9, 13.3, font, C.ink2, mainX + 6)
  }
  y += 8
  caps('Miễn trừ trách nhiệm', mainX, y, 8.5, C.subtle, semi)
  y += 15
  flowLines(wrap(report.disclaimer, 9, span, font), 9, 13.3, font, C.ink2)

  // =========================================================================
  // SECTION 02 — VIỆC NÊN ƯU TIÊN
  // =========================================================================
  addPage('priorities')
  drawSectionStart('priorities')
  {
    const headingLines = wrap(d.priorityHeading, 18, span, serif)
    headingLines.forEach((line, i) => draw(line, mainX, y + i * 23.5, 18, serif, C.ink))
    y += headingLines.length * 23.5 + 6
    flowLines(wrap('Thứ tự gợi ý của công cụ, không ấn định thời hạn pháp luật.', 9, span, font), 9, 13.3, font, C.muted)
    y += 14

    if (d.priorities.length) {
      for (const item of d.priorities) {
        const f = item.finding
        const leftW = 38
        const contentX = mainX + leftW
        const contentW = span - leftW
        const pw = pillWidth(f.status)
        const titleLines = wrap(f.title, 12.5, contentW - pw - 8, serif)
        const actionLines = wrap(item.action, 10, contentW, font)
        const metaLines = wrap(`Chủ trì: ${f.owner}  ·  Minh chứng: ${f.evidence}`, 9, contentW, font)
        const contentH = titleLines.length * 16.5 + 5 + actionLines.length * 15.5 + 5 + metaLines.length * 13.3
        const itemH = 12 + contentH + 12
        if (itemH <= usableH && y + itemH > bottom) breakPage()
        const itemTop = y
        rule(itemTop, C.hairline)
        if (itemH > usableH) {
          // Extremely long action: flow without clipping.
          draw(item.num, mainX, itemTop + 10, 17, serif, C.accent)
          caps(f.id, mainX, itemTop + 30, 9, TONE[f.status].ink, semi)
          drawPill(f.status, contentRight, itemTop + 10, { right: true })
          y = itemTop + 44
          flowLines(titleLines, 12.5, 16.5, serif, C.ink, contentX)
          y += 5
          flowLines(actionLines, 10, 15.5, font, C.ink2, contentX)
          y += 5
          flowLines(metaLines, 9, 13.3, font, C.muted, contentX)
          y += 12
          continue
        }
        draw(item.num, mainX, itemTop + 9, 17, serif, C.accent)
        caps(f.id, mainX, itemTop + 29, 9, TONE[f.status].ink, semi)
        const codeW = measure(semi, f.id, 9)
        pendingFindingLinks.push({
          pageIndex,
          rect: rectFromTop(mainX - 1, itemTop + 27, codeW + 2, 11),
          findingId: f.id,
        })
        drawPill(f.status, contentRight, itemTop + 9, { right: true })
        let cy = itemTop + 10
        titleLines.forEach(line => {
          draw(line, contentX, cy, 12.5, serif, C.ink)
          cy += 16.5
        })
        cy += 5
        actionLines.forEach(line => {
          draw(line, contentX, cy, 10, font, C.ink2)
          cy += 15.5
        })
        cy += 5
        metaLines.forEach(line => {
          draw(line, contentX, cy, 9, font, C.muted)
          cy += 13.3
        })
        y = itemTop + itemH
      }
    } else if (counts.NA === findings.length) {
      flowLines(wrap('Kiểm tra lại câu trả lời phạm vi hoặc thử một hoạt động cụ thể khác.', 10, span, font), 10, 15.5, font, C.ink2)
    }
    y += 10
  }

  // =========================================================================
  // SECTION 03 — BẢN ĐỒ VẤN ĐỀ
  // =========================================================================
  addPage('map')
  drawSectionStart('map')
  {
    const head = wrap('Vấn đề hệ thống & hướng xử lý', 16, span, serif)
    head.forEach((line, i) => draw(line, mainX, y + i * 21, 16, serif, C.ink))
    y += head.length * 21 + 5
    const sub = d.open.length
      ? `${d.open.length} tiêu chí đang mở thuộc ${d.domainGroups.length} nhóm lĩnh vực  ·  Sắp xếp theo thứ tự ưu tiên.`
      : 'Không có tiêu chí nào đang mở trong lượt đánh giá này.'
    flowLines(wrap(sub, 9.5, span, font), 9.5, 14, font, C.muted)
    y += 16

    if (d.domainGroups.length) {
      caps('Phân bố vấn đề theo lĩnh vực', mainX, y, 8.5, C.subtle, semi)
      y += 17
      const domainW = 92
      const summaryW = 104
      const gap = 8
      const codesX = mainX + domainW + 4
      const summaryX = contentRight - summaryW
      const codesMaxW = summaryX - gap - codesX
      const drawMapHead = () => {
        surface(mainX, y, span, 20, C.soft, undefined, 2)
        caps('Lĩnh vực', mainX + 6, y + 6, 8.5, C.muted, semi)
        caps('Tiêu chí đang mở', codesX, y + 6, 8.5, C.muted, semi)
        caps('Tóm tắt', summaryX, y + 6, 8.5, C.muted, semi)
        y += 24
      }
      drawMapHead()
      for (const group of d.domainGroups) {
        const domainLines = wrap(group.label, 9.5, domainW, semi)
        const sumLines = wrap(group.summary, 9, summaryW, font)
        const codeRows: { f: (typeof group.findings)[number]; w: number }[][] = [[]]
        let usedW = 0
        for (const f of group.findings) {
          const w = measure(semi, f.id, 9)
          if (usedW > 0 && usedW + 8 + w > codesMaxW) {
            codeRows.push([{ f, w }])
            usedW = w
          } else {
            codeRows[codeRows.length - 1].push({ f, w })
            usedW = usedW > 0 ? usedW + 8 + w : w
          }
        }
        const rowH = Math.max(codeRows.length * 13.5 + 10, sumLines.length * 13.3 + 10, domainLines.length * 14 + 10, 24)
        if (y + rowH > bottom) {
          breakPage()
          drawMapHead()
        }
        const rTop = y
        domainLines.forEach((line, i) => draw(line, mainX + 6, rTop + 8 + i * 14, 9.5, semi, C.ink))
        codeRows.forEach((cRow, rIdx) => {
          let cx = codesX
          const cy = rTop + 8 + rIdx * 13.5
          for (const item of cRow) {
            const color = TONE[item.f.status].ink
            draw(item.f.id, cx, cy, 9, semi, color)
            pendingFindingLinks.push({
              pageIndex,
              rect: rectFromTop(cx - 1, cy - 1, item.w + 2, 11),
              findingId: item.f.id,
            })
            cx += item.w + 8
          }
        })
        sumLines.forEach((line, i) => draw(line, summaryX, rTop + 8 + i * 13.3, 9, font, C.muted))
        y = rTop + rowH
        rule(y, C.hairline)
      }
      y += 20
    }

    if (d.unknownQuestions.length) {
      const t = TONE.UNKNOWN
      const innerW = span - 28
      const entries = d.unknownQuestions.map(q => ({
        head: wrap(`${q.id}  ·  ${q.title}`, 9.5, innerW, semi),
        meta: wrap(`Ảnh hưởng: ${q.affectedIds.join(', ')}`, 9, innerW, semi),
        help: wrap(q.help, 9.5, innerW, font),
      }))
      const entryH = (e: (typeof entries)[number]) =>
        e.head.length * 14 + e.meta.length * 13.3 + e.help.length * 14 + 2
      let idx = 0
      while (idx < entries.length) {
        if (y + 58 > bottom) breakPage()
        const boxTop = y
        const avail = bottom - boxTop - 30 - 10
        const chosen: typeof entries = []
        let used = 0
        while (idx < entries.length) {
          const h = entryH(entries[idx]) + (chosen.length ? 8 : 0)
          if (used + h > avail && chosen.length) break
          chosen.push(entries[idx])
          used += h
          idx++
        }
        const boxH = 30 + used + 10
        surface(mainX, boxTop, span, boxH, t.bg, t.line, 2)
        drawStatusIcon('UNKNOWN', mainX + 10, boxTop + 8, 9.5, t.ink)
        caps(`Câu đang chọn “Chưa rõ” cần xác minh (${counts.UNKNOWN} tiêu chí)`, mainX + 24, boxTop + 9, 8.5, t.ink, semi)
        let ey = boxTop + 28
        chosen.forEach((entry, ci) => {
          if (ci > 0) {
            ey += 3
            rule(ey, t.line, mainX + 10, span - 20, 0.4)
            ey += 5
          }
          entry.head.forEach(line => {
            draw(line, mainX + 10, ey, 9.5, semi, C.ink)
            ey += 14
          })
          entry.meta.forEach(line => {
            draw(line, mainX + 10, ey, 9, semi, t.ink)
            ey += 13.3
          })
          entry.help.forEach(line => {
            draw(line, mainX + 10, ey, 9.5, font, C.ink2)
            ey += 14
          })
          ey += 2
        })
        y = boxTop + boxH + 16
      }
    }

    if (d.roleNote) {
      const rTitleLines = wrap(d.roleNote.title, 10, span - 24, semi)
      const rBodyLines = wrap(d.roleNote.body, 9.5, span - 24, font)
      const rH = 10 + rTitleLines.length * 14.8 + rBodyLines.length * 14 + 8
      if (y + rH > bottom) breakPage()
      const rTop = y
      surface(mainX, rTop, span, rH, C.soft, C.lineStrong, 2)
      let ry = rTop + 10
      rTitleLines.forEach(line => {
        draw(line, mainX + 12, ry, 10, semi, C.accentStrong)
        ry += 14.8
      })
      rBodyLines.forEach(line => {
        draw(line, mainX + 12, ry, 9.5, font, C.ink2)
        ry += 14
      })
      y = rTop + rH + 16
    }
  }

  // =========================================================================
  // SECTION 04 — CHI TIẾT TIÊU CHÍ
  // =========================================================================
  addPage('details')
  drawSectionStart('details')
  {
    const heading = `Chi tiết từng tiêu chí (${d.open.length})`
    draw(heading, mainX, y, 16, serif, C.ink)
    y += 24

    if (!d.open.length) {
      flowLines(wrap('Không có tiêu chí nào đang mở trong lượt đánh giá này.', 10, span, font), 10, 15.5, font, C.ink2)
    }

    for (const item of d.open) {
      activeFinding = null
      const f = item.finding
      const headerH = measureFindingHeader(item, false)
      if (y + headerH + 120 > bottom && y > top + 12) {
        addPage('details')
      }
      const startPage = pageIndex
      const startTop = y
      if (!findingMap.has(f.id)) {
        findingMap.set(f.id, { pageIndex: startPage, yTop: height - startTop })
        outlineFindings.push({
          title: `${f.id} — ${f.title}`,
          pageIndex: startPage,
          destY: Math.min(height, height - startTop + 12),
        })
      }
      activeFinding = item
      drawFindingHeader(item, false)
      drawDefinitions(item)

      // Vì sao
      drawLabelPara('Vì sao', f.why, { size: 10, lead: 15.5, color: C.ink2 })

      // Hướng xử lý / Việc cần xác minh
      drawLabelPara(item.actionHeading, item.action, {
        size: 10,
        lead: 15.5,
        color: C.ink,
        labelColor: f.status === 'GAP' ? C.accentStrong : TONE[f.status].ink,
      })

      // Hoàn thành khi — tinted guide box
      drawBoxed(
        'Hoàn thành khi',
        styledLines(f.completion, 10, 15.5, font, C.ink, span - 20),
        C.accentSoft,
        C.accentBorder,
        C.accentStrong,
      )

      // Căn cứ pháp lý — 2 columns
      drawCites(item)

      // Đối chiếu chế tài (LIVE only, gated by report-doc)
      if (item.sanctionRef) {
        const ref = item.sanctionRef
        const refLines: StyledLine[] = [
          ...wrap(`${ref.source} ${ref.pin}`, 9.5, span - 20, semi).map(text => ({
            text,
            size: 9.5,
            lead: 14,
            face: semi,
            color: TONE.REVIEW.ink,
          })),
          ...wrap(ref.guide, 10, span - 20, font).map(text => ({
            text,
            size: 10,
            lead: 15.5,
            face: font,
            color: C.ink,
          })),
        ]
        drawBoxed('Đối chiếu chế tài', refLines, TONE.REVIEW.bg, TONE.REVIEW.line, TONE.REVIEW.ink)
      }

      // Hồ sơ cần chuẩn bị
      if (item.dossier) drawDossier(item)

      // Lưu ý
      if (f.note) {
        drawLabelPara('Lưu ý', f.note, { size: 9.5, lead: 14, color: C.muted, labelColor: C.muted })
      }

      y += 12
      creditArea(f.id, 12)
      activeFinding = null
    }
  }

  // =========================================================================
  // SECTION 05 — PHỤ LỤC & CĂN CỨ
  // =========================================================================
  addPage('appendix')
  drawSectionStart('appendix')
  {
    if (d.remaining.length) {
      draw('Các tiêu chí còn lại', mainX, y, 15, serif, C.ink)
      y += 20
      if (d.remainingSummary) {
        flowLines(wrap(`${d.remainingSummary}.`, 9, span, font), 9, 13.3, font, C.muted)
        y += 8
      }
      const colCodeW = 36
      const colStatusW = Math.max(...STATUS_ORDER.map(s => pillWidth(s)))
      const colMainX = mainX + colCodeW
      const colMainW = span - colCodeW - colStatusW - 10
      const drawRemHeader = () => {
        surface(mainX, y, span, 20, C.soft, undefined, 2)
        caps('Mã', mainX + 6, y + 6, 8.5, C.muted, semi)
        caps('Tiêu chí & căn cứ', colMainX, y + 6, 8.5, C.muted, semi)
        drawRight('Trạng thái', y + 6, 8.5, semi, C.muted, contentRight - 4)
        y += 24
      }
      drawRemHeader()
      for (const item of d.remaining) {
        const f = item.finding
        const t = TONE[f.status]
        const titleLines = wrap(f.title, 10, colMainW, semi)
        const evLines = item.keepEvidence ? wrap(`Giữ minh chứng: ${item.keepEvidence}`, 9, colMainW, font) : []
        const dosLines = item.dossierLine ? wrap(`Hồ sơ: ${item.dossierLine}`, 9, colMainW, font) : []
        const citeLines = wrap(`Căn cứ: ${item.cites}`, 9, colMainW, font)
        const rowH =
          9 +
          titleLines.length * 14.8 +
          (evLines.length ? 2 + evLines.length * 13.3 : 0) +
          (dosLines.length ? 2 + dosLines.length * 13.3 : 0) +
          2 +
          citeLines.length * 13.3 +
          7
        if (y + rowH > bottom) {
          breakPage()
          drawRemHeader()
        }
        const rTop = y
        draw(f.id, mainX + 2, rTop + 2, 9, semi, t.ink)
        drawPill(f.status, contentRight, rTop - 1, { right: true })
        let cy = rTop
        titleLines.forEach(line => {
          draw(line, colMainX, cy, 10, semi, C.ink)
          cy += 14.8
        })
        if (evLines.length) {
          cy += 2
          evLines.forEach(line => {
            draw(line, colMainX, cy, 9, font, C.ink2)
            cy += 13.3
          })
        }
        if (dosLines.length) {
          cy += 2
          dosLines.forEach(line => {
            draw(line, colMainX, cy, 9, font, C.ink2)
            cy += 13.3
          })
        }
        cy += 2
        citeLines.forEach(line => {
          draw(line, colMainX, cy, 9, font, C.muted)
          cy += 13.3
        })
        y = rTop + rowH - 5
        rule(y, C.hairline)
        y += 7
      }
      y += 22
    }

    if (d.tips.length) {
      draw('Gợi ý vận hành', mainX, y, 15, serif, C.ink)
      y += 20
      flowLines(
        wrap('Khuyến nghị thực hành gắn với các mục đang mở, không phát sinh yêu cầu pháp lý mới.', 9, span, font),
        9,
        13.3,
        font,
        C.muted,
      )
      y += 10
      const numW = 28
      const bodyX = mainX + numW
      const bodyW = span - numW
      const drawTipHeader = () => {
        surface(mainX, y, span, 20, C.soft, undefined, 2)
        caps('#', mainX + 6, y + 6, 8.5, C.muted, semi)
        caps('Khuyến nghị · Tiêu chí liên quan', bodyX, y + 6, 8.5, C.muted, semi)
        y += 26
      }
      drawTipHeader()
      for (const tip of d.tips) {
        const titleLines = wrap(`${tip.title}  ·  ${tip.ids.join(', ')}`, 10, bodyW, semi)
        const bodyLines = wrap(tip.body, 10, bodyW, font)
        const rowH = titleLines.length * 14.8 + 3 + bodyLines.length * 15.5 + 10
        if (y + rowH > bottom) {
          breakPage()
          drawTipHeader()
        }
        const rTop = y
        draw(tip.num, mainX + 4, rTop, 10.5, semi, C.accent)
        let cy = rTop
        titleLines.forEach(line => {
          draw(line, bodyX, cy, 10, semi, C.ink)
          cy += 14.8
        })
        cy += 3
        bodyLines.forEach(line => {
          draw(line, bodyX, cy, 10, font, C.ink2)
          cy += 15.5
        })
        y = rTop + rowH - 5
        rule(y, C.hairline)
        y += 9
      }
      y += 20
    }

    if (d.sources.length) {
      draw('Văn bản đối chiếu', mainX, y, 15, serif, C.ink)
      y += 20
      flowLines(
        wrap('Danh mục văn bản áp dụng cho cấu hình và giai đoạn này  ·  Nhấn đường dẫn để mở trang ngoài.', 9, span, font),
        9,
        13.3,
        font,
        C.muted,
      )
      y += 10
      const colIdW = 30
      const bodyX = mainX + colIdW
      const bodyW = span - colIdW
      const drawSrcHeader = () => {
        surface(mainX, y, span, 20, C.soft, undefined, 2)
        caps('Mã', mainX + 6, y + 6, 8.5, C.muted, semi)
        caps('Tên văn bản · Liên kết mở trang ngoài', bodyX, y + 6, 8.5, C.muted, semi)
        y += 26
      }
      drawSrcHeader()
      for (const src of d.sources) {
        const titleLines = wrap(src.title, 10, bodyW, semi)
        const urlLines = wrap(src.url, 9, bodyW, font, false)
        const rowH = titleLines.length * 14.8 + 2 + urlLines.length * 13.3 + 10
        if (y + rowH > bottom) {
          breakPage()
          drawSrcHeader()
        }
        const rTop = y
        draw(src.id, mainX + 4, rTop, 9, semi, C.accent)
        let cy = rTop
        titleLines.forEach(line => {
          draw(line, bodyX, cy, 10, semi, C.ink)
          cy += 14.8
        })
        cy += 2
        const linkTop = cy
        urlLines.forEach((line, i) => draw(line, bodyX, cy + i * 13.3, 9, font, C.accent))
        addUriLink(page, rectFromTop(bodyX, linkTop - 1, bodyW, urlLines.length * 13.3 + 1), src.url)
        y = rTop + rowH - 5
        rule(y, C.hairline)
        y += 8
      }
      y += 22
    }

    // Closing disclaimer
    if (y + 45 > bottom) breakPage()
    rule(y, C.hairline)
    y += 12
    caps('Miễn trừ trách nhiệm', mainX, y, 8.5, C.subtle, semi)
    y += 15
    flowLines(wrap(report.disclaimer, 9, span, font), 9, 13.3, font, C.ink2)
  }

  // ---- resolve pending internal links, rail/footer, outlines --------------
  for (const link of pendingFindingLinks) {
    const target = findingMap.get(link.findingId)
    if (!target) continue
    const sourcePage = pages[link.pageIndex].page
    const destPage = pages[target.pageIndex].page
    addGoToLink(sourcePage, link.rect, destPage, target.yTop + 12)
  }

  const totalPages = pages.length
  pages.forEach((info, i) => drawRailForPage(info, i, totalPages))

  const outlines: OutlineSpec[] = SECTIONS.map(section => {
    const loc = sectionMap.get(section.id) ?? sectionMap.get('overview')!
    return {
      title: `${section.num} ${section.label}`,
      pageIndex: loc.pageIndex,
      destY: Math.min(height, loc.yTop + 12),
      children: section.id === 'details' && outlineFindings.length ? outlineFindings : undefined,
    }
  })
  buildOutlines(outlines)

  return doc.save()
}
