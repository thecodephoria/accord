import { policy, ready } from './gate'
import { buildReportDoc, STATUS_ORDER } from './report-doc'
import type { OperationalProfile } from './operational-profile'
import type { Report, ReportExportOptions, Status } from './types'
import { UI_COPY } from './ui/copy'

const STATUS_MARK: Record<Status, string> = {
  GAP: '🔴',
  REVIEW: '🟠',
  UNKNOWN: '🟣',
  OK: '🟢',
  EXEMPT: '🔵',
  NA: '⚪',
}

function escCell(text: string): string {
  return text.replaceAll('|', '\\|').replace(/\r?\n/g, '<br>')
}

function findingAnchor(id: string): string {
  return 'chi-tiet-' + id.toLocaleLowerCase('vi-VN')
}

export function formatMarkdown(report: Report, operationalProfile?: OperationalProfile, opts?: ReportExportOptions): string {
  if (report.release !== policy.release) throw new Error('Không khớp phiên bản báo cáo')
  const d = buildReportDoc(report, operationalProfile)
  const { counts, findings } = report
  const out: string[] = []

  // Header & Executive Spec Table
  out.push(`# Tuân thủ số · ${d.flowLabel}`)
  out.push('')
  if (opts?.sample) {
    out.push('> [!WARNING]')
    out.push(`> **${UI_COPY.sample.watermark}**`)
    out.push('')
  }
  out.push(`> **Báo cáo tự rà soát (Qoreveil × Luật Tân Sơn)** · ${d.created} (giờ Việt Nam) · Mốc quy định \`${report.asOf}\` · \`${report.release}\` · ${d.editionLabel} · **${findings.length} nghĩa vụ**`)
  out.push('')
  out.push('| Thông số đánh giá | Giá trị |')
  out.push('| :--- | :--- |')
  out.push(`| **Tư cách chủ thể** | ${escCell(d.entityLabel)} |`)
  out.push(`| **Giai đoạn sản phẩm** | ${escCell(d.stageLabel)} |`)
  for (const item of d.profileItems) {
    if (item.key) out.push(`| **${escCell(item.key)}** | ${escCell(item.value)} |`)
    else out.push(`| **Phạm vi** | ${escCell(item.value)} |`)
  }
  out.push('')

  // SC01 Emergency Alert
  if (d.incident) {
    out.push(`> [!CAUTION]`)
    out.push(`> **KHẨN · \`SC01\` · ${d.incident.title}**`)
    out.push(`>`)
    out.push(`> ${d.incident.action}`)
    out.push('')
  }

  // Table of contents with explicit anchors
  out.push('## Mục lục')
  out.push('')
  out.push('- [Tổng quan kết quả](#muc-1)')
  out.push(`- [${d.priorityHeading}](#muc-2)`)
  out.push('- [Vấn đề hệ thống & hướng xử lý](#muc-3)')
  if (d.open.length) {
    out.push(`  - [Chi tiết từng tiêu chí (${d.open.length})](#muc-chi-tiet)`)
    for (const item of d.open) {
      const f = item.finding
      out.push(`    - [\`${f.id}\` · ${escCell(f.title)}](#${findingAnchor(f.id)})`)
    }
  }
  out.push('- [Các tiêu chí còn lại](#muc-4)')
  out.push('- [Gợi ý vận hành](#muc-5)')
  out.push('- [Văn bản đối chiếu](#muc-6)')
  out.push('')

  // Executive Diagnosis & 6 Status Counts
  out.push('<a id="muc-1"></a>')
  out.push('')
  out.push('## 1. Tổng quan kết quả')
  out.push('')
  out.push(`**${d.diagnosis}**`)
  out.push('')
  out.push('| Trạng thái | Mã | Số lượng |')
  out.push('| :--- | :--- | ---: |')
  for (const st of STATUS_ORDER) {
    out.push(`| ${STATUS_MARK[st]} **${escCell(d.labels[st])}** | \`${st}\` | **${counts[st]}** |`)
  }
  out.push('')
  if (d.operationalProfile?.groups.length) {
    out.push('### Hồ sơ vận hành tự khai (từ Phiếu nhận diện thực tế)')
    out.push('')
    out.push('_Bối cảnh hoạt động thực tế đã tích chọn — hiển thị tách biệt với các kết luận nghĩa vụ pháp lý Lean 4 bên dưới._')
    out.push('')
    for (const group of d.operationalProfile.groups) {
      out.push(`- **${escCell(group.label)}:** ${group.items.map(escCell).join(' · ')}`)
    }
    out.push('')
  }

  // Top 3 Priorities
  out.push('<a id="muc-2"></a>')
  out.push('')
  out.push(`## 2. ${d.priorityHeading}`)
  out.push('')
  if (d.priorities.length) {
    out.push('_Thứ tự gợi ý của công cụ, không ấn định thời hạn pháp luật._')
    out.push('')
    out.push('| # | Mã | Tiêu chí | Trạng thái | Hướng xử lý | Chủ trì | Minh chứng |')
    out.push('| :--- | :--- | :--- | :--- | :--- | :--- | :--- |')
    for (const item of d.priorities) {
      const f = item.finding
      out.push(
        `| ${item.num} | \`${f.id}\` | **${escCell(f.title)}** | ${STATUS_MARK[f.status]} ${escCell(d.labels[f.status])} | ${escCell(item.action)} | ${escCell(f.owner)} | ${escCell(f.evidence)} |`,
      )
    }
    out.push('')
  } else {
    out.push('_Không có việc ưu tiên nào trong lượt đánh giá này._')
    out.push('')
  }

  // Governance & Scope Limits
  if (d.preBetaNote) {
    out.push('> [!WARNING]')
    out.push(`> ${d.preBetaNote}`)
    out.push('')
  }
  out.push('<details>')
  out.push('<summary><strong>Phạm vi chưa xét &amp; lưu ý miễn trừ</strong></summary>')
  out.push('')
  out.push('**Nội dung chưa xét:**')
  for (const line of d.excludedItems) {
    out.push(`- ${line}`)
  }
  out.push('')
  out.push(`**Miễn trừ trách nhiệm:** ${report.disclaimer}`)
  out.push('')
  out.push('</details>')
  out.push('')

  // System Problem Map & Open Findings
  out.push('---')
  out.push('')
  out.push('<a id="muc-3"></a>')
  out.push('')
  out.push('## 3. Vấn đề hệ thống & hướng xử lý')
  out.push('')

  if (d.domainGroups.length) {
    out.push(`Tổng cộng **${d.open.length} tiêu chí đang mở** thuộc **${d.domainGroups.length} nhóm lĩnh vực**, sắp xếp theo mức độ ưu tiên:`)
    out.push('')
    out.push('| Lĩnh vực | Tiêu chí đang mở | Tóm tắt |')
    out.push('| :--- | :--- | :--- |')
    for (const group of d.domainGroups) {
      const codes = group.findings
        .map(f => `${STATUS_MARK[f.status]} [\`${f.id}\`](#${findingAnchor(f.id)})`)
        .join(' ')
      out.push(`| **${escCell(group.label)}** | ${codes} | ${escCell(group.summary)} |`)
    }
    out.push('')
  } else if (!d.open.length && !d.roleNote) {
    out.push('_Không có tiêu chí nào đang mở trong lượt đánh giá này._')
    out.push('')
  }

  if (d.unknownQuestions.length) {
    out.push('### Câu đang chọn “Chưa rõ” cần xác minh')
    out.push('')
    for (const q of d.unknownQuestions) {
      out.push(`- **\`${q.id}\` · ${q.title}** (ảnh hưởng: ${q.affectedIds.map(id => `\`${id}\``).join(', ')})`)
      out.push(`  - ${q.help}`)
    }
    out.push('')
  }

  if (d.roleNote) {
    out.push('> [!NOTE]')
    out.push(`> **${d.roleNote.title}**`)
    out.push('>')
    out.push(`> ${d.roleNote.body}`)
    out.push('')
  }

  if (d.open.length) {
    out.push('<a id="muc-chi-tiet"></a>')
    out.push('')
    out.push(`### Chi tiết từng tiêu chí (${d.open.length})`)
    out.push('')
    for (const item of d.open) {
      const f = item.finding
      out.push(`<a id="${findingAnchor(f.id)}"></a>`)
      out.push('')
      out.push(`#### \`${f.id}\` · ${f.title}`)
      out.push('')
      out.push(`**Trạng thái:** ${STATUS_MARK[f.status]} ${d.labels[f.status]} · **Chủ trì:** ${f.owner} · **Lĩnh vực:** ${item.topicLabel}`)
      out.push('')
      out.push(`> **${item.actionHeading}:** ${item.action}`)
      out.push('')
      out.push(`- **Vì sao:** ${f.why}`)
      out.push(`- **Minh chứng:** ${f.evidence}`)
      out.push(`- **Hoàn thành khi:** ${f.completion}`)
      out.push(`- **Căn cứ:** ${item.cites}`)
      if (item.sanctionRef) {
        out.push('')
        out.push('> [!IMPORTANT]')
        out.push(`> **Điều khoản cần đối chiếu thêm · ${item.sanctionRef.source} ${item.sanctionRef.pin}:** ${item.sanctionRef.guide}`)
      }
      if (item.dossier) {
        out.push('')
        out.push(`**Hồ sơ cần đối chiếu: ${item.dossier.kind}**`)
        out.push('')
        out.push(`${item.dossier.lead} ${item.dossier.trigger}`)
        out.push('')
        for (const att of item.dossier.attachments) {
          out.push(`- [ ] ${att}`)
        }
        out.push('')
        out.push(`_Căn cứ hồ sơ: ${item.dossier.pins}_`)
      }
      if (f.note) {
        out.push('')
        out.push(`_Lưu ý: ${f.note}_`)
      }
      out.push('')
    }
  }

  // Remaining Criteria Table
  out.push('---')
  out.push('')
  out.push('<a id="muc-4"></a>')
  out.push('')
  out.push('## 4. Các tiêu chí còn lại')
  out.push('')
  if (d.remaining.length) {
    if (d.remainingSummary) {
      out.push(`_${d.remainingSummary}._`)
      out.push('')
    }
    out.push('| Mã | Tiêu chí | Trạng thái | Minh chứng & Căn cứ |')
    out.push('| :--- | :--- | :--- | :--- |')
    for (const item of d.remaining) {
      const f = item.finding
      const details: string[] = []
      if (item.keepEvidence) details.push(`**Giữ minh chứng:** ${item.keepEvidence}`)
      if (item.dossierLine) details.push(`**Hồ sơ:** ${item.dossierLine}`)
      details.push(`**Căn cứ:** ${item.cites}`)
      out.push(`| \`${f.id}\` | **${escCell(f.title)}** | ${STATUS_MARK[f.status]} ${escCell(d.labels[f.status])} | ${escCell(details.join(' · '))} |`)
    }
    out.push('')
  } else {
    out.push('_Không có tiêu chí nào ở nhóm còn lại._')
    out.push('')
  }

  // Operational Tips
  out.push('---')
  out.push('')
  out.push('<a id="muc-5"></a>')
  out.push('')
  out.push('## 5. Gợi ý vận hành')
  out.push('')
  if (d.tips.length) {
    out.push('_Khuyến nghị thực hành gắn với các mục đang mở, không phát sinh yêu cầu pháp lý mới._')
    out.push('')
    for (const tip of d.tips) {
      out.push(`### ${tip.num} · ${tip.title}`)
      out.push('')
      out.push(`_Liên quan:_ ${tip.ids.map(id => `\`${id}\``).join(', ')}`)
      out.push('')
      out.push(tip.body)
      out.push('')
    }
  } else {
    out.push('_Không có gợi ý vận hành nào cho lượt đánh giá này._')
    out.push('')
  }

  // Legal References
  out.push('---')
  out.push('')
  out.push('<a id="muc-6"></a>')
  out.push('')
  out.push('## 6. Văn bản đối chiếu')
  out.push('')
  if (d.sources.length) {
    out.push('| Mã | Tên văn bản | Liên kết ngoài |')
    out.push('| :--- | :--- | :--- |')
    for (const src of d.sources) {
      out.push(`| \`${src.id}\` | ${escCell(src.title)} | [${src.url}](${src.url}) |`)
    }
    out.push('')
  } else {
    out.push('_Không có văn bản đối chiếu nào cho cấu hình và giai đoạn này._')
    out.push('')
  }

  // Footer
  out.push('---')
  out.push('')
  out.push(`_Tuân thủ số (Qoreveil × Luật Tân Sơn) · ${d.stageLabel} · \`${report.release}\` (${report.edition}) · ${report.disclaimer}_`)
  out.push('')

  return out.join('\n')
}

export async function makeMarkdown(report: Report, operationalProfile?: OperationalProfile, opts?: ReportExportOptions): Promise<string> {
  if (!await ready || report.release !== policy.release) throw new Error('Không khớp phiên bản báo cáo')
  return formatMarkdown(report, operationalProfile, opts)
}
