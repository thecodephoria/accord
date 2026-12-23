import {
  AlignmentType,
  Bookmark,
  BorderStyle,
  Document,
  ExternalHyperlink,
  Footer,
  Header,
  HeadingLevel,
  InternalHyperlink,
  LineRuleType,
  Packer,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  UnderlineType,
  VerticalAlign,
  WidthType,
} from 'docx'
import sansRegularUrl from './assets/fonts/IBMPlexSans-Regular.ttf?inline'
import sansBoldUrl from './assets/fonts/IBMPlexSans-Bold.ttf?inline'
import serifMediumUrl from './assets/fonts/IBMPlexSerif-Medium.ttf?inline'
import { policy, ready } from './gate'
import { buildReportDoc, STATUS_ORDER } from './report-doc'
import type { OperationalProfile } from './operational-profile'
import type { Finding, Report, ReportExportOptions, Status } from './types'
import { UI_COPY } from './ui/copy'

const FONT_SANS = 'IBM Plex Sans'
const FONT_SERIF = 'IBM Plex Serif'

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
const COLORS = {
  ink: '0F172A',
  ink2: '334155',
  muted: '475569',
  subtle: '58677C',
  accent: '0A58E5',
  accentStrong: '0849C4',
  accentSoft: 'EEF5FF',
  accentBorder: 'B8D2FD',
  hairline: 'DFE6F0',
  soft: 'F7FAFE',
  white: 'FFFFFF',
}
const TONE: Record<Status, { ink: string; bg: string; line: string; symbol: string }> = {
  GAP: { ink: 'C61D23', bg: 'FFF1F2', line: 'F7B4B8', symbol: '▲' },
  REVIEW: { ink: 'A14A06', bg: 'FFF8EB', line: 'F5C77B', symbol: '◷' },
  UNKNOWN: { ink: '6D28D9', bg: 'F5F2FF', line: 'D4C2FC', symbol: '?' },
  OK: { ink: '157347', bg: 'ECFBF2', line: '9CE0B9', symbol: '✓' },
  EXEMPT: { ink: '0E7490', bg: 'ECFAFD', line: '9ADAE8', symbol: '⊘' },
  NA: { ink: '475569', bg: 'F4F6F9', line: 'CBD5E1', symbol: '–' },
}

const PAGE_W = 11906
const PAGE_H = 16838
// 15.9 mm margins keep every edge safely above the 15 mm floor.
const MARGIN = 900
const CONTENT_W = PAGE_W - 2 * MARGIN

function bookmarkId(id: string): string {
  return 'finding-' + id
}

function border(color = COLORS.hairline, size = 4) {
  return { style: BorderStyle.SINGLE, size, color }
}

const NIL_BORDER = { style: BorderStyle.NIL, size: 0, color: 'auto' as const }

function run(
  text: string,
  opts: { bold?: boolean; italics?: boolean; size?: number; color?: string; font?: string; underline?: boolean; allCaps?: boolean } = {},
): TextRun {
  return new TextRun({
    text,
    font: opts.font ?? FONT_SANS,
    size: opts.size ?? 21,
    color: opts.color ?? COLORS.ink,
    bold: opts.bold,
    italics: opts.italics,
    underline: opts.underline ? { type: UnderlineType.SINGLE } : undefined,
    allCaps: opts.allCaps,
    language: { value: 'vi-VN' },
  })
}

function p(
  children: (TextRun | InternalHyperlink | ExternalHyperlink | Bookmark)[] | string,
  opts: { heading?: (typeof HeadingLevel)[keyof typeof HeadingLevel]; style?: string; spacingBefore?: number; spacingAfter?: number; line?: number; shading?: string; alignment?: (typeof AlignmentType)[keyof typeof AlignmentType]; keepNext?: boolean; indentLeft?: number } = {},
): Paragraph {
  const kids = typeof children === 'string' ? [run(children)] : children
  return new Paragraph({
    children: kids,
    heading: opts.heading,
    style: opts.style,
    alignment: opts.alignment,
    keepNext: opts.keepNext,
    spacing: { before: opts.spacingBefore, after: opts.spacingAfter, line: opts.line ?? 326, lineRule: LineRuleType.AT_LEAST },
    indent: opts.indentLeft ? { left: opts.indentLeft } : undefined,
    shading: opts.shading ? { type: ShadingType.CLEAR, fill: opts.shading, color: 'auto' } : undefined,
  })
}

function cell(
  children: Paragraph[],
  opts: { width: number; fill?: string; color?: string },
): TableCell {
  return new TableCell({
    children,
    width: { size: opts.width, type: WidthType.DXA },
    shading: opts.fill ? { type: ShadingType.CLEAR, fill: opts.fill, color: 'auto' } : undefined,
    margins: { top: 110, bottom: 110, left: 110, right: 110 },
    verticalAlign: VerticalAlign.TOP,
  })
}

function table(rows: TableRow[], widths: number[]): Table {
  return new Table({
    rows,
    width: { size: widths.reduce((sum, w) => sum + w, 0), type: WidthType.DXA },
    columnWidths: widths,
    borders: {
      top: border(),
      bottom: border(),
      left: border(),
      right: border(),
      insideHorizontal: border(),
      insideVertical: border(),
    },
  })
}

function cellText(
  text: string,
  opts: { bold?: boolean; size?: number; color?: string; italics?: boolean } = {},
): Paragraph {
  const line = (opts.size ?? 21) >= 19 ? 280 : 270
  return new Paragraph({
    children: [run(text, opts)],
    spacing: { before: 0, after: 0, line, lineRule: LineRuleType.AT_LEAST },
  })
}

function heading1(text: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    children: [run(text, { font: FONT_SERIF, size: 36, color: COLORS.ink })],
    keepNext: true,
  })
}

function heading2(text: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [run(text, { font: FONT_SERIF, size: 28, color: COLORS.accent })],
    keepNext: true,
  })
}

function heading3(text: string, color: string = COLORS.accentStrong): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    children: [run(text, { font: FONT_SANS, size: 22, bold: true, color })],
    keepNext: true,
  })
}

function body(text: string, opts: { color?: string; size?: number; bold?: boolean; italics?: boolean; before?: number; after?: number; indentLeft?: number } = {}): Paragraph {
  return new Paragraph({
    children: [run(text, { color: opts.color ?? COLORS.ink2, size: opts.size ?? 21, bold: opts.bold, italics: opts.italics })],
    spacing: { before: opts.before ?? 0, after: opts.after ?? 140, line: 326, lineRule: LineRuleType.AT_LEAST },
    indent: opts.indentLeft ? { left: opts.indentLeft, hanging: 180 } : undefined,
  })
}

function statusRun(status: Status, label: string, size = 19): TextRun {
  const t = TONE[status]
  return run(`${t.symbol} ${label}`, { bold: true, size, color: t.ink })
}

function citeRuns(f: Finding, size = 19): TextRun[] {
  const out: TextRun[] = []
  f.cites.forEach((cite, idx) => {
    if (idx > 0) out.push(run(' · ', { size, color: COLORS.subtle }))
    out.push(run(`${cite.source} `, { size, bold: true, color: COLORS.accentStrong }))
    out.push(run(cite.pin, { size, color: COLORS.ink2 }))
  })
  return out
}

export async function makeDocx(report: Report, operationalProfile?: OperationalProfile, opts?: ReportExportOptions): Promise<Blob> {
  if (!await ready || report.release !== policy.release) throw new Error('Không khớp phiên bản báo cáo')
  const isSample = Boolean(opts?.sample)
  const d = buildReportDoc(report, operationalProfile)
  const { findings, counts } = report
  const children: (Paragraph | Table)[] = []

  // ---- Title & document metadata -----------------------------------------
  if (isSample) {
    children.push(p(
      [run(UI_COPY.sample.watermark, { size: 20, bold: true, color: COLORS.accentStrong })],
      { spacingAfter: 140 },
    ))
  }
  children.push(new Paragraph({
    heading: HeadingLevel.TITLE,
    children: [run(`Tuân thủ số · ${d.flowLabel}`, { font: FONT_SERIF, size: 46, color: COLORS.ink })],
    spacing: { before: 0, after: 120, line: 600, lineRule: LineRuleType.AT_LEAST },
  }))
  children.push(p(
    [
      run('Báo cáo tự rà soát (Qoreveil × Luật Tân Sơn)', { size: 19, bold: true, color: COLORS.accentStrong }),
      run(` · ${d.created} (giờ Việt Nam) · Mốc quy định ${report.asOf} · ${report.release} · ${d.editionLabel} · ${findings.length} nghĩa vụ`, { size: 19, color: COLORS.muted }),
    ],
    { spacingAfter: 180 },
  ))

  // ---- Hồ sơ đơn vị (profile table) --------------------------------------
  children.push(p([run('Hồ sơ đơn vị', { bold: true, size: 20, color: COLORS.accentStrong })], { keepNext: true, spacingAfter: 60 }))
  const profileRows: TableRow[] = [
    new TableRow({
      tableHeader: true,
      cantSplit: true,
      children: [
        cell([cellText('THÔNG SỐ ĐÁNH GIÁ', { bold: true, size: 17, color: COLORS.muted })], { width: 2800, fill: COLORS.soft }),
        cell([cellText('GIÁ TRỊ', { bold: true, size: 17, color: COLORS.muted })], { width: CONTENT_W - 2800, fill: COLORS.soft }),
      ],
    }),
    new TableRow({
      cantSplit: true,
      children: [
        cell([cellText('Tư cách chủ thể', { bold: true, size: 19 })], { width: 2800 }),
        cell([cellText(d.entityLabel, { size: 19, color: COLORS.ink2 })], { width: CONTENT_W - 2800 }),
      ],
    }),
    new TableRow({
      cantSplit: true,
      children: [
        cell([cellText('Giai đoạn sản phẩm', { bold: true, size: 19 })], { width: 2800 }),
        cell([cellText(d.stageLabel, { size: 19, color: COLORS.ink2 })], { width: CONTENT_W - 2800 }),
      ],
    }),
    ...d.profileItems.map(item => new TableRow({
      cantSplit: true,
      children: [
        cell([cellText(item.key || 'Phạm vi', { bold: true, size: 19 })], { width: 2800 }),
        cell([cellText(item.value, { size: 19, color: COLORS.ink2 })], { width: CONTENT_W - 2800 }),
      ],
    })),
  ]
  children.push(table(profileRows, [2800, CONTENT_W - 2800]))

  // ---- Hồ sơ vận hành tự khai (tách biệt kết luận pháp lý) ---------------
  if (d.operationalProfile?.groups.length) {
    children.push(heading3('Hồ sơ vận hành tự khai (từ Phiếu nhận diện thực tế)', COLORS.accentStrong))
    children.push(body('Bối cảnh hoạt động thực tế đã tích chọn — hiển thị tách biệt với các kết luận nghĩa vụ pháp lý Lean 4 bên dưới.', { size: 19, color: COLORS.muted, italics: true }))
    for (const group of d.operationalProfile.groups) {
      children.push(new Paragraph({
        children: [run(`${group.label}: `, { size: 19, bold: true, color: COLORS.ink })],
        spacing: { before: 100, after: 30, line: 326, lineRule: LineRuleType.AT_LEAST },
        keepNext: true,
      }))
      for (const item of group.items) {
        children.push(body(`• ${item}`, { size: 19, color: COLORS.ink2, after: 30, indentLeft: 260 }))
      }
    }
  }

  // ---- H1 Tổng quan ------------------------------------------------------
  children.push(heading1('Tổng quan'))

  if (d.incident) {
    children.push(new Paragraph({
      children: [
        statusRun('GAP', `KHẨN · SC01 · ${d.incident.title}`, 20),
      ],
      shading: { type: ShadingType.CLEAR, fill: TONE.GAP.bg, color: 'auto' },
      spacing: { before: 60, after: 40, line: 326, lineRule: LineRuleType.AT_LEAST },
      keepNext: true,
    }))
    children.push(body(d.incident.action, { color: COLORS.ink, after: 140 }))
  }

  children.push(new Paragraph({
    children: [run(d.diagnosis, { size: 24, bold: true, color: COLORS.ink })],
    spacing: { before: 80, after: 160, line: 340, lineRule: LineRuleType.AT_LEAST },
  }))

  children.push(heading3('Sáu trạng thái'))
  const countsRows: TableRow[] = [
    new TableRow({
      tableHeader: true,
      cantSplit: true,
      children: [
        cell([cellText('TRẠNG THÁI', { bold: true, size: 17, color: COLORS.muted })], { width: 5600, fill: COLORS.soft }),
        cell([cellText('MÃ', { bold: true, size: 17, color: COLORS.muted })], { width: 1600, fill: COLORS.soft }),
        cell([cellText('SỐ LƯỢNG', { bold: true, size: 17, color: COLORS.muted })], { width: CONTENT_W - 7200, fill: COLORS.soft }),
      ],
    }),
    ...STATUS_ORDER.map(status => {
      const t = TONE[status]
      return new TableRow({
        cantSplit: true,
        children: [
          cell([cellText(`${t.symbol} ${d.labels[status]}`, { bold: true, size: 19, color: t.ink })], { width: 5600, fill: t.bg }),
          cell([cellText(status, { bold: true, size: 19, color: t.ink })], { width: 1600 }),
          cell([cellText(String(counts[status]), { bold: true, size: 21, color: t.ink })], { width: CONTENT_W - 7200 }),
        ],
      })
    }),
  ]
  children.push(table(countsRows, [5600, 1600, CONTENT_W - 7200]))

  // Governance & scope limits
  if (d.preBetaNote) {
    children.push(new Paragraph({
      children: [run(d.preBetaNote, { size: 19, bold: true, color: TONE.REVIEW.ink })],
      shading: { type: ShadingType.CLEAR, fill: TONE.REVIEW.bg, color: 'auto' },
      spacing: { before: 180, after: 140, line: 326, lineRule: LineRuleType.AT_LEAST },
    }))
  }
  children.push(heading3('Phạm vi chưa xét'))
  for (const item of d.excludedItems) {
    children.push(body(`• ${item}`, { size: 19, color: COLORS.ink2, after: 50, indentLeft: 260 }))
  }

  // ---- H1 Việc nên ưu tiên ----------------------------------------------
  children.push(heading1('Việc nên ưu tiên'))
  children.push(new Paragraph({
    children: [run(d.priorityHeading, { font: FONT_SERIF, size: 28, color: COLORS.ink })],
    spacing: { before: 40, after: 60, line: 364, lineRule: LineRuleType.AT_LEAST },
  }))
  if (d.priorities.length) {
    children.push(body('Thứ tự gợi ý của công cụ, không ấn định thời hạn pháp luật.', { size: 18, color: COLORS.muted, after: 100 }))
    const widths = [560, 850, 2300, 1300, 2200, 1000, CONTENT_W - 8210]
    const prioRows: TableRow[] = [
      new TableRow({
        tableHeader: true,
        cantSplit: true,
        children: ['#', 'MÃ', 'TIÊU CHÍ', 'TRẠNG THÁI', 'HƯỚNG XỬ LÝ', 'CHỦ TRÌ', 'MINH CHỨNG'].map((label, i) =>
          cell([cellText(label, { bold: true, size: 17, color: COLORS.muted })], { width: widths[i], fill: COLORS.soft }),
        ),
      }),
      ...d.priorities.map(item => {
        const f = item.finding
        return new TableRow({
          cantSplit: true,
          children: [
            cell([cellText(item.num, { bold: true, size: 18, color: COLORS.accent })], { width: widths[0] }),
            cell([new Paragraph({
              children: [new InternalHyperlink({
                anchor: bookmarkId(f.id),
                children: [run(f.id, { bold: true, size: 18, color: COLORS.accentStrong, underline: true })],
              })],
              spacing: { after: 0, line: 270, lineRule: LineRuleType.AT_LEAST },
            })], { width: widths[1] }),
            cell([cellText(f.title, { bold: true, size: 18 })], { width: widths[2] }),
            cell([new Paragraph({ children: [statusRun(f.status, d.labels[f.status], 18)], spacing: { after: 0, line: 270, lineRule: LineRuleType.AT_LEAST } })], { width: widths[3] }),
            cell([cellText(item.action, { size: 18, color: COLORS.ink2 })], { width: widths[4] }),
            cell([cellText(f.owner, { size: 18, color: COLORS.ink2 })], { width: widths[5] }),
            cell([cellText(f.evidence, { size: 18, color: COLORS.ink2 })], { width: widths[6] }),
          ],
        })
      }),
    ]
    children.push(table(prioRows, widths))
  } else if (counts.NA === findings.length) {
    children.push(body('Kiểm tra lại câu trả lời phạm vi hoặc thử một hoạt động cụ thể khác.', { color: COLORS.ink2 }))
  } else {
    children.push(body('Không có việc ưu tiên nào trong lượt đánh giá này.', { color: COLORS.muted }))
  }

  // ---- H1 Bản đồ vấn đề -------------------------------------------------
  children.push(heading1('Bản đồ vấn đề'))
  if (d.open.length) {
    children.push(body(`${d.open.length} tiêu chí đang mở thuộc ${d.domainGroups.length} nhóm lĩnh vực, sắp xếp theo thứ tự ưu tiên.`, { color: COLORS.muted, after: 120 }))
  } else {
    children.push(body('Không có tiêu chí nào đang mở trong lượt đánh giá này.', { color: COLORS.ink2 }))
  }
  if (d.domainGroups.length) {
    const widths = [2200, 4000, CONTENT_W - 6200]
    const mapRows: TableRow[] = [
      new TableRow({
        tableHeader: true,
        cantSplit: true,
        children: ['LĨNH VỰC', 'TIÊU CHÍ ĐANG MỞ', 'TÓM TẮT'].map((label, i) =>
          cell([cellText(label, { bold: true, size: 17, color: COLORS.muted })], { width: widths[i], fill: COLORS.soft }),
        ),
      }),
      ...d.domainGroups.map(group => new TableRow({
        cantSplit: true,
        children: [
          cell([cellText(group.label, { bold: true, size: 19 })], { width: widths[0] }),
          cell([new Paragraph({
            children: group.findings.flatMap((f, idx) => {
              const items = []
              if (idx > 0) items.push(run('  ', { size: 18 }))
              items.push(run(TONE[f.status].symbol + ' ', { size: 18, color: TONE[f.status].ink }))
              items.push(new InternalHyperlink({
                anchor: bookmarkId(f.id),
                children: [run(f.id, { bold: true, size: 18, color: TONE[f.status].ink, underline: true })],
              }))
              return items
            }),
            spacing: { after: 0, line: 270, lineRule: LineRuleType.AT_LEAST },
          })], { width: widths[1] }),
          cell([cellText(group.summary, { size: 18, color: COLORS.ink2 })], { width: widths[2] }),
        ],
      })),
    ]
    children.push(table(mapRows, widths))
  }
  if (d.unknownQuestions.length) {
    children.push(heading3('Câu đang chọn “Chưa rõ” cần xác minh'))
    for (const q of d.unknownQuestions) {
      children.push(new Paragraph({
        children: [
          run(`${q.id} · ${q.title}`, { bold: true, size: 20, color: TONE.UNKNOWN.ink }),
          run(` (ảnh hưởng: ${q.affectedIds.join(', ')})`, { size: 18, color: TONE.UNKNOWN.ink }),
        ],
        spacing: { before: 60, after: 20, line: 326, lineRule: LineRuleType.AT_LEAST },
      }))
      children.push(body(q.help, { color: COLORS.ink2, indentLeft: 260 }))
    }
  }
  if (d.roleNote) {
    children.push(new Paragraph({
      children: [run(d.roleNote.title, { bold: true, size: 20, color: COLORS.accentStrong })],
      shading: { type: ShadingType.CLEAR, fill: COLORS.soft, color: 'auto' },
      spacing: { before: 120, after: 40, line: 326, lineRule: LineRuleType.AT_LEAST },
      keepNext: true,
    }))
    children.push(new Paragraph({
      children: [run(d.roleNote.body, { size: 20, color: COLORS.ink2 })],
      shading: { type: ShadingType.CLEAR, fill: COLORS.soft, color: 'auto' },
      spacing: { after: 140, line: 326, lineRule: LineRuleType.AT_LEAST },
    }))
  }

  // ---- H1 Chi tiết tiêu chí ---------------------------------------------
  children.push(heading1('Chi tiết tiêu chí'))
  if (!d.open.length) {
    children.push(body('Không có tiêu chí nào đang mở trong lượt đánh giá này.', { color: COLORS.ink2 }))
  }
  for (const item of d.open) {
    const f = item.finding
    const t = TONE[f.status]
    children.push(new Paragraph({
      heading: HeadingLevel.HEADING_2,
      children: [new Bookmark({
        id: bookmarkId(f.id),
        children: [run(`${f.id} — ${f.title}`, { font: FONT_SERIF, size: 28, color: COLORS.ink })],
      })],
      keepNext: true,
    }))
    const defWidths = [2300, CONTENT_W - 2300]
    const defRows: TableRow[] = [
      new TableRow({ cantSplit: true, children: [
        cell([cellText('Chuyên đề', { bold: true, size: 18, color: COLORS.subtle })], { width: defWidths[0], fill: COLORS.soft }),
        cell([cellText(item.topicLabel, { size: 19, color: COLORS.ink2 })], { width: defWidths[1] }),
      ] }),
      new TableRow({ cantSplit: true, children: [
        cell([cellText('Chủ trì', { bold: true, size: 18, color: COLORS.subtle })], { width: defWidths[0], fill: COLORS.soft }),
        cell([cellText(f.owner, { size: 19, color: COLORS.ink2 })], { width: defWidths[1] }),
      ] }),
      new TableRow({ cantSplit: true, children: [
        cell([cellText('Minh chứng', { bold: true, size: 18, color: COLORS.subtle })], { width: defWidths[0], fill: COLORS.soft }),
        cell([cellText(f.evidence, { size: 19, color: COLORS.ink2 })], { width: defWidths[1] }),
      ] }),
      new TableRow({ cantSplit: true, children: [
        cell([cellText('Trạng thái', { bold: true, size: 18, color: COLORS.subtle })], { width: defWidths[0], fill: COLORS.soft }),
        cell([new Paragraph({ children: [statusRun(f.status, d.labels[f.status], 19)], spacing: { after: 0, line: 280, lineRule: LineRuleType.AT_LEAST } })], { width: defWidths[1], fill: t.bg }),
      ] }),
    ]
    children.push(table(defRows, defWidths))

    children.push(heading3('Vì sao'))
    children.push(body(f.why, { color: COLORS.ink2 }))

    children.push(heading3(item.actionHeading, f.status === 'GAP' ? COLORS.accentStrong : t.ink))
    children.push(body(item.action, { color: COLORS.ink }))

    children.push(heading3('Hoàn thành khi'))
    children.push(new Paragraph({
      children: [run(f.completion, { size: 21, color: COLORS.ink })],
      shading: { type: ShadingType.CLEAR, fill: COLORS.accentSoft, color: 'auto' },
      border: {
        top: border(COLORS.accentBorder, 4),
        bottom: border(COLORS.accentBorder, 4),
        left: border(COLORS.accentBorder, 4),
        right: border(COLORS.accentBorder, 4),
      },
      spacing: { before: 20, after: 140, line: 326, lineRule: LineRuleType.AT_LEAST },
    }))

    children.push(heading3('Căn cứ pháp lý'))
    if (f.cites.length) {
      children.push(new Paragraph({
        children: citeRuns(f, 19),
        spacing: { after: 140, line: 326, lineRule: LineRuleType.AT_LEAST },
      }))
    }

    if (item.sanctionRef) {
      children.push(heading3('Đối chiếu chế tài', TONE.REVIEW.ink))
      children.push(new Paragraph({
        children: [
          run(`${item.sanctionRef.source} ${item.sanctionRef.pin}. `, { bold: true, size: 20, color: TONE.REVIEW.ink }),
          run(item.sanctionRef.guide, { size: 20, color: COLORS.ink }),
        ],
        shading: { type: ShadingType.CLEAR, fill: TONE.REVIEW.bg, color: 'auto' },
        border: {
          top: border(TONE.REVIEW.line, 4),
          bottom: border(TONE.REVIEW.line, 4),
          left: border(TONE.REVIEW.line, 4),
          right: border(TONE.REVIEW.line, 4),
        },
        spacing: { before: 20, after: 140, line: 326, lineRule: LineRuleType.AT_LEAST },
      }))
    }

    if (item.dossier) {
      children.push(heading3('Hồ sơ cần chuẩn bị'))
      children.push(body(item.dossier.kind, { bold: true, color: COLORS.ink }))
      children.push(body(`${item.dossier.lead} ${item.dossier.trigger}`, { size: 20, color: COLORS.ink2 }))
      children.push(new Paragraph({
        children: [run('Thành phần', { bold: true, size: 19, color: COLORS.subtle })],
        spacing: { before: 60, after: 40, line: 326, lineRule: LineRuleType.AT_LEAST },
        keepNext: true,
      }))
      for (const att of item.dossier.attachments) {
        children.push(body(`☐ ${att}`, { size: 20, color: COLORS.ink2, after: 40, indentLeft: 260 }))
      }
      children.push(body(`Căn cứ hồ sơ: ${item.dossier.pins}`, { size: 18, color: COLORS.muted, before: 40 }))
    }

    if (f.note) {
      children.push(heading3('Lưu ý', COLORS.muted))
      children.push(body(f.note, { size: 19, color: COLORS.muted }))
    }
  }

  // ---- H1 Phụ lục & căn cứ ----------------------------------------------
  children.push(heading1('Phụ lục & căn cứ'))

  children.push(heading2('Các tiêu chí còn lại'))
  if (d.remaining.length) {
    if (d.remainingSummary) {
      children.push(body(d.remainingSummary + '.', { size: 18, color: COLORS.muted, after: 80 }))
    }
    const widths = [900, 3600, 1800, CONTENT_W - 6300]
    const remRows: TableRow[] = [
      new TableRow({
        tableHeader: true,
        cantSplit: true,
        children: ['MÃ', 'TIÊU CHÍ', 'TRẠNG THÁI', 'MINH CHỨNG & CĂN CỨ'].map((label, i) =>
          cell([cellText(label, { bold: true, size: 17, color: COLORS.muted })], { width: widths[i], fill: COLORS.soft }),
        ),
      }),
      ...d.remaining.map(item => {
        const f = item.finding
        const details: Paragraph[] = []
        if (item.keepEvidence) details.push(cellText(`Giữ minh chứng: ${item.keepEvidence}`, { size: 17, color: COLORS.ink2 }))
        if (item.dossierLine) details.push(cellText(`Hồ sơ: ${item.dossierLine}`, { size: 17, color: COLORS.ink2 }))
        details.push(cellText(`Căn cứ: ${item.cites}`, { size: 17, color: COLORS.muted }))
        return new TableRow({
          cantSplit: true,
          children: [
            cell([cellText(f.id, { bold: true, size: 18, color: TONE[f.status].ink })], { width: widths[0] }),
            cell([cellText(f.title, { bold: true, size: 18 })], { width: widths[1] }),
            cell([new Paragraph({ children: [statusRun(f.status, d.labels[f.status], 17)], spacing: { after: 0, line: 270, lineRule: LineRuleType.AT_LEAST } })], { width: widths[2] }),
            cell(details.length ? details : [cellText('', { size: 17 })], { width: widths[3] }),
          ],
        })
      }),
    ]
    children.push(table(remRows, widths))
  } else {
    children.push(body('Không có tiêu chí nào ở nhóm còn lại.', { color: COLORS.ink2 }))
  }

  children.push(heading2('Gợi ý vận hành'))
  if (d.tips.length) {
    children.push(body('Khuyến nghị thực hành gắn với các mục đang mở, không phát sinh yêu cầu pháp lý mới.', { size: 18, color: COLORS.muted, after: 80 }))
    const widths = [650, 3100, 1500, CONTENT_W - 5250]
    const tipRows: TableRow[] = [
      new TableRow({
        tableHeader: true,
        cantSplit: true,
        children: ['#', 'KHUYẾN NGHỊ', 'TIÊU CHÍ LIÊN QUAN', 'NỘI DUNG'].map((label, i) =>
          cell([cellText(label, { bold: true, size: 17, color: COLORS.muted })], { width: widths[i], fill: COLORS.soft }),
        ),
      }),
      ...d.tips.map(tip => new TableRow({
        cantSplit: true,
        children: [
          cell([cellText(tip.num, { bold: true, size: 19, color: COLORS.accent })], { width: widths[0] }),
          cell([cellText(tip.title, { bold: true, size: 18 })], { width: widths[1] }),
          cell([cellText(tip.ids.join(', '), { size: 18, color: COLORS.accentStrong })], { width: widths[2] }),
          cell([cellText(tip.body, { size: 18, color: COLORS.ink2 })], { width: widths[3] }),
        ],
      })),
    ]
    children.push(table(tipRows, widths))
  } else {
    children.push(body('Không có gợi ý vận hành nào cho lượt đánh giá này.', { color: COLORS.ink2 }))
  }

  children.push(heading2('Văn bản đối chiếu'))
  if (d.sources.length) {
    children.push(body('Danh mục văn bản áp dụng cho cấu hình và giai đoạn này. Nhấn đường dẫn để mở trang ngoài.', { size: 18, color: COLORS.muted, after: 80 }))
    const widths = [850, 4500, CONTENT_W - 5350]
    const srcRows: TableRow[] = [
      new TableRow({
        tableHeader: true,
        cantSplit: true,
        children: ['MÃ', 'TÊN VĂN BẢN', 'LIÊN KẾT NGOÀI'].map((label, i) =>
          cell([cellText(label, { bold: true, size: 17, color: COLORS.muted })], { width: widths[i], fill: COLORS.soft }),
        ),
      }),
      ...d.sources.map(src => new TableRow({
        cantSplit: true,
        children: [
          cell([cellText(src.id, { bold: true, size: 18, color: COLORS.accent })], { width: widths[0] }),
          cell([cellText(src.title, { bold: true, size: 18 })], { width: widths[1] }),
          cell([new Paragraph({
            children: [new ExternalHyperlink({
              link: src.url,
              children: [new TextRun({
                text: src.url,
                font: FONT_SANS,
                size: 17,
                color: COLORS.accentStrong,
                underline: { type: UnderlineType.SINGLE },
                language: { value: 'vi-VN' },
              })],
            })],
            spacing: { after: 0, line: 270, lineRule: LineRuleType.AT_LEAST },
          })], { width: widths[2] }),
        ],
      })),
    ]
    children.push(table(srcRows, widths))
  } else {
    children.push(body('Không có văn bản đối chiếu nào cho cấu hình và giai đoạn này.', { color: COLORS.ink2 }))
  }

  children.push(heading2('Miễn trừ trách nhiệm'))
  children.push(body(report.disclaimer, { size: 19, color: COLORS.ink2 }))

  // ---- Header / footer with Word page-number fields ----------------------
  const headerLeft = isSample ? UI_COPY.sample.watermark : `Tuân thủ số · ${d.flowLabel}`
  const headerRight = `Mốc quy định ${report.asOf} · ${report.release} · ${d.editionLabel}`
  const header = new Header({
    children: [
      new Table({
        width: { size: CONTENT_W, type: WidthType.DXA },
        columnWidths: [Math.round(CONTENT_W * 0.58), CONTENT_W - Math.round(CONTENT_W * 0.58)],
        borders: {
          top: NIL_BORDER,
          bottom: NIL_BORDER,
          left: NIL_BORDER,
          right: NIL_BORDER,
          insideHorizontal: NIL_BORDER,
          insideVertical: NIL_BORDER,
        },
        rows: [
          new TableRow({
            children: [
              new TableCell({
                children: [new Paragraph({ children: [run(headerLeft, { size: 17, bold: true, color: COLORS.accentStrong })] })],
                width: { size: Math.round(CONTENT_W * 0.58), type: WidthType.DXA },
              }),
              new TableCell({
                children: [new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  children: [run(headerRight, { size: 17, color: COLORS.muted })],
                })],
                width: { size: CONTENT_W - Math.round(CONTENT_W * 0.58), type: WidthType.DXA },
              }),
            ],
          }),
        ],
      }),
    ],
  })
  const footer = new Footer({
    children: [
      new Table({
        width: { size: CONTENT_W, type: WidthType.DXA },
        columnWidths: [Math.round(CONTENT_W * 0.7), CONTENT_W - Math.round(CONTENT_W * 0.7)],
        borders: {
          top: border(),
          bottom: NIL_BORDER,
          left: NIL_BORDER,
          right: NIL_BORDER,
          insideHorizontal: NIL_BORDER,
          insideVertical: NIL_BORDER,
        },
        rows: [
          new TableRow({
            children: [
              new TableCell({
                children: [new Paragraph({ children: [run(`Tuân thủ số · Qoreveil × Luật Tân Sơn · ${d.stageLabel}`, { size: 17, color: COLORS.muted })] })],
                width: { size: Math.round(CONTENT_W * 0.7), type: WidthType.DXA },
              }),
              new TableCell({
                children: [new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  children: [new TextRun({
                    children: ['Trang ', PageNumber.CURRENT, ' / ', PageNumber.TOTAL_PAGES],
                    font: FONT_SANS,
                    size: 17,
                    bold: true,
                    color: COLORS.ink,
                    language: { value: 'vi-VN' },
                  })],
                })],
                width: { size: CONTENT_W - Math.round(CONTENT_W * 0.7), type: WidthType.DXA },
              }),
            ],
          }),
        ],
      }),
    ],
  })

  const doc = new Document({
    creator: 'Tuân thủ số',
    lastModifiedBy: 'Tuân thủ số',
    title: isSample ? 'Báo cáo mẫu rà soát tuân thủ số' : 'Báo cáo rà soát tuân thủ số',
    subject: isSample ? 'Báo cáo mẫu tự rà soát tuân thủ số' : 'Báo cáo tự rà soát tuân thủ số',
    description: 'Báo cáo được tạo trên máy người dùng từ thông tin tự khai.',
    keywords: 'tuân thủ số, tự rà soát',
    revision: 1,
    fonts: [
      {
        name: FONT_SANS,
        data: decodeDataUrl(sansRegularUrl) as unknown as Buffer,
        bold: decodeDataUrl(sansBoldUrl) as unknown as Buffer,
      },
      {
        name: FONT_SERIF,
        data: decodeDataUrl(serifMediumUrl) as unknown as Buffer,
      },
    ],
    styles: {
      default: {
        document: {
          run: {
            font: FONT_SANS,
            size: 21,
            color: COLORS.ink,
            language: { value: 'vi-VN' },
          },
          paragraph: {
            spacing: { after: 140, line: 326, lineRule: LineRuleType.AT_LEAST },
          },
        },
        title: {
          run: { font: FONT_SERIF, size: 46, color: COLORS.ink },
          paragraph: { spacing: { after: 120, line: 600, lineRule: LineRuleType.AT_LEAST } },
        },
        heading1: {
          run: { font: FONT_SERIF, size: 36, color: COLORS.ink },
          paragraph: { spacing: { before: 320, after: 140, line: 468, lineRule: LineRuleType.AT_LEAST }, outlineLevel: 0, keepNext: true },
        },
        heading2: {
          run: { font: FONT_SERIF, size: 28, color: COLORS.accent },
          paragraph: { spacing: { before: 240, after: 100, line: 364, lineRule: LineRuleType.AT_LEAST }, outlineLevel: 1, keepNext: true },
        },
        heading3: {
          run: { font: FONT_SANS, size: 22, bold: true, color: COLORS.accentStrong },
          paragraph: { spacing: { before: 180, after: 60, line: 286, lineRule: LineRuleType.AT_LEAST }, outlineLevel: 2, keepNext: true },
        },
        hyperlink: {
          run: { color: COLORS.accentStrong, underline: { type: UnderlineType.SINGLE } },
        },
      },
    },
    sections: [{
      properties: {
        page: {
          size: { width: PAGE_W, height: PAGE_H },
          margin: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN, header: 425, footer: 425 },
        },
      },
      headers: { default: header },
      footers: { default: footer },
      children,
    }],
  })

  return Packer.toBlob(doc)
}
