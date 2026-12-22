import { dossierLabel } from './guidance'
import { guidance, policy, profiles } from './gate'
import { openFindings } from './report'
import type { OperationalProfile } from './operational-profile'
import type { Finding, Reference, Report, Status } from './types'

export const TOPIC_LABELS: Record<string, string> = {
  SC: 'Sự cố',
  DL: 'Dữ liệu số',
  CN: 'Dữ liệu cá nhân',
  HS: 'Hồ sơ và tổ chức',
  CL: 'Điện toán đám mây',
  AI: 'Trí tuệ nhân tạo',
  XB: 'Chuyển xuyên biên giới',
  AN: 'An ninh mạng',
  HT: 'Hệ thống thông tin',
}

export const STATUS_ORDER: Status[] = ['GAP', 'REVIEW', 'UNKNOWN', 'OK', 'EXEMPT', 'NA']
const REMAINING_ORDER: Status[] = ['OK', 'EXEMPT', 'NA']

export function actionText(f: Finding): string {
  return f.status === 'UNKNOWN'
    ? 'Nếu xác minh còn thiếu, hãy đối chiếu hướng dẫn sau. ' + f.action
    : f.action
}

export function citesText(f: Finding): string {
  return f.cites.map(c => `${c.source} ${c.pin}`).join(' · ')
}

export interface ProfileItem {
  key: string
  value: string
}

export interface PriorityItem {
  num: string
  finding: Finding
  action: string
}

export interface OpenItem {
  finding: Finding
  topicCode: string
  topicLabel: string
  actionHeading: string
  action: string
  cites: string
  sanctionRef?: Reference
  dossier?: {
    kind: string
    lead: string
    trigger: string
    attachments: string[]
    pins: string
  }
}

export interface DomainGroup {
  code: string
  label: string
  findings: Finding[]
  summary: string
}

export interface UnknownQuestion {
  id: string
  title: string
  help: string
  affectedIds: string[]
}

export interface RemainingItem {
  finding: Finding
  keepEvidence?: string
  dossierLine?: string
  cites: string
}

export interface TipItem {
  num: string
  title: string
  ids: string[]
  body: string
}

export interface SourceItem {
  id: string
  title: string
  url: string
}

export interface ReportDoc {
  report: Report
  labels: Record<Status, string>
  flowLabel: string
  created: string
  editionLabel: string
  entityLabel: string
  stageLabel: string
  profileItems: ProfileItem[]
  profileSummary: string
  operationalProfile?: OperationalProfile
  incident?: Finding
  pendingCount: number
  diagnosis: string
  priorityHeading: string
  priorities: PriorityItem[]
  preBetaNote: string
  excludedItems: string[]
  coreDisclosure: string
  excludedText: string
  open: OpenItem[]
  domainGroups: DomainGroup[]
  unknownQuestions: UnknownQuestion[]
  roleNote?: { title: string; body: string }
  remaining: RemainingItem[]
  remainingSummary: string
  tips: TipItem[]
  sources: SourceItem[]
}

export function buildReportDoc(report: Report, operationalProfile?: OperationalProfile): ReportDoc {
  const { findings, stage, entityKind, edition, counts } = report
  const labels = policy.statusLabels
  const byTopic = new Map(policy.rules.map(r => [r.id, r.topic]))

  const flowLabel = 'Toàn bộ hoạt động số của đơn vị'
  const created = new Date(report.generatedAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })
  const editionLabel = edition === 'core' ? 'Cấu hình lõi (core)' : 'Cấu hình đầy đủ (full)'
  const entityLabel = guidance.entityLabels[entityKind]
  const stageLabel = guidance.stageLabels[stage]

  const rawProfile = report.profile.filter(s => !/^(Tư cách chủ thể|Giai đoạn sản phẩm):/.test(s))
  const profileItems: ProfileItem[] = rawProfile.map(line => {
    const idx = line.indexOf(':')
    return idx > 0
      ? { key: line.slice(0, idx).trim(), value: line.slice(idx + 1).trim() }
      : { key: '', value: line.trim() }
  })
  const profileSummary = rawProfile.join(' · ')

  const incident = findings.find(f => f.id === 'SC01' && (f.status === 'REVIEW' || f.status === 'GAP'))
  const pendingCount = counts.GAP + counts.REVIEW + counts.UNKNOWN
  let diagnosis: string
  if (pendingCount > 0) {
    const parts = (['GAP', 'REVIEW', 'UNKNOWN'] as const)
      .filter(s => counts[s] > 0)
      .map(s => `${counts[s]} ${labels[s].toLocaleLowerCase('vi-VN')}`)
    diagnosis = `${pendingCount} tiêu chí cần xử lý: ${parts.join(', ')}.`
  } else if (counts.NA === findings.length) {
    diagnosis = 'Lượt này chưa xác định được tiêu chí phù hợp. Hãy kiểm tra lại câu trả lời phạm vi hoặc rà soát lại các chuyên đề áp dụng.'
  } else {
    diagnosis = 'Không có tiêu chí nào đang mở theo thông tin bạn tự khai.'
  }

  const priorities: PriorityItem[] = report.firstThree.slice(0, 3).flatMap((id, idx) => {
    const finding = findings.find(f => f.id === id)
    if (!finding) return []
    return [{ num: String(idx + 1).padStart(2, '0'), finding, action: actionText(finding) }]
  })

  const openList = openFindings(findings)
  const openSet = new Set(openList)

  const open: OpenItem[] = openList.map(f => {
    const topicCode = byTopic.get(f.id) ?? f.id.slice(0, 2)
    const topicLabel = TOPIC_LABELS[topicCode] ?? topicCode
    const actionHeading = f.status === 'GAP' ? 'Hướng xử lý' : 'Việc cần xác minh'
    const sanctionRef = stage === 'LIVE' && f.reference && report.sanctionRefs.includes(f.id)
      ? f.reference
      : undefined
    const dossier = f.dossier
      ? {
          kind: f.dossier.kind,
          lead: dossierLabel(f),
          trigger: f.dossier.trigger,
          attachments: f.dossier.attachments,
          pins: f.dossier.pins.join(' · '),
        }
      : undefined
    return {
      finding: f,
      topicCode,
      topicLabel,
      actionHeading,
      action: actionText(f),
      cites: citesText(f),
      sanctionRef,
      dossier,
    }
  })

  const topicMap = new Map<string, Finding[]>()
  for (const item of open) {
    const bucket = topicMap.get(item.topicCode) ?? []
    bucket.push(item.finding)
    topicMap.set(item.topicCode, bucket)
  }
  const domainGroups: DomainGroup[] = [...topicMap.entries()]
    .map(([code, list]) => {
      const countsByOpen = (['GAP', 'REVIEW', 'UNKNOWN'] as const)
        .map(s => ({ status: s, n: list.filter(f => f.status === s).length }))
        .filter(x => x.n > 0)
        .map(x => `${x.n} ${labels[x.status].toLocaleLowerCase('vi-VN')}`)
      return {
        code,
        label: TOPIC_LABELS[code] ?? code,
        findings: list,
        summary: countsByOpen.join(' · '),
        minPriority: Math.min(...list.map(f => f.priority)),
        gapCount: list.filter(f => f.status === 'GAP').length,
      }
    })
    .sort((a, b) => a.minPriority - b.minPriority || b.gapCount - a.gapCount || b.findings.length - a.findings.length)
    .map(({ code, label, findings: list, summary }) => ({ code, label, findings: list, summary }))

  const unknownQuestions: UnknownQuestion[] = counts.UNKNOWN > 0
    ? policy.questions.flatMap(q => {
        const affected = findings.filter(f => f.trace.missing.includes(q.id)).map(f => f.id)
        return affected.length ? [{ id: q.id, title: q.title, help: q.help, affectedIds: affected }] : []
      })
    : []

  const role = guidance.smallTeamRoleNote
  const roleNote = role.appliesToEntities.includes(entityKind)
    ? { title: role.title, body: role.body }
    : undefined

  const remainingRaw = findings
    .filter(f => !openSet.has(f))
    .sort((a, b) => REMAINING_ORDER.indexOf(a.status) - REMAINING_ORDER.indexOf(b.status))

  const remaining: RemainingItem[] = remainingRaw.map(f => ({
    finding: f,
    keepEvidence: f.status === 'OK' ? f.evidence : undefined,
    dossierLine: f.dossier
      ? `${f.dossier.kind}: ${dossierLabel(f)} Thành phần: ${f.dossier.attachments.join('; ')}.`
      : undefined,
    cites: citesText(f),
  }))

  const remainingSummary = REMAINING_ORDER
    .filter(s => counts[s] > 0)
    .map(s => `${counts[s]} ${labels[s].toLocaleLowerCase('vi-VN')}`)
    .join(' · ')

  let tipSeq = 0
  const tips: TipItem[] = guidance.operationalTips.flatMap(tip => {
    const ids = openList.filter(f => f.tipIds.includes(tip.id)).map(f => f.id)
    if (!ids.length) return []
    tipSeq++
    return [{ num: String(tipSeq).padStart(2, '0'), title: tip.title, ids, body: tip.body }]
  })

  const profile = profiles[edition]
  const sourceIds = stage === 'LIVE' ? profile.sources : profile.criteriaSources
  const sources: SourceItem[] = sourceIds.map(id => {
    const { title, url } = policy.sources[id]
    return { id, title, url }
  })

  const preBetaNote = stage === 'LIVE' ? '' : guidance.preBetaSanctionNote
  const coreDisclosure = edition === 'core' ? profiles.core.disclosure : ''
  const boundaryNotes = [
    'Nếu đơn vị vừa tự quyết định mục đích dữ liệu (bên kiểm soát) vừa nhận xử lý dữ liệu thuê cho đối tác doanh nghiệp khác (bên xử lý B2B / PROC), hãy đối chiếu riêng các điều khoản hợp đồng xử lý thuê theo vai trò từng luồng.',
    'Nếu đơn vị vận hành nhiều hệ thống AI với mức độ rủi ro khác nhau, hãy trả lời theo hệ thống có mức rủi ro cao nhất và rà soát tách biệt từng hệ thống khi lập hồ sơ phân loại.',
  ]
  const excludedItems = [
    ...guidance.excludedFromPhase1,
    ...boundaryNotes,
    ...(coreDisclosure ? [coreDisclosure] : []),
  ]
  const excludedText = 'Chưa xét · ' + excludedItems.join(' ')

  return {
    report,
    labels,
    flowLabel,
    created,
    editionLabel,
    entityLabel,
    stageLabel,
    profileItems,
    profileSummary,
    operationalProfile,
    incident,
    pendingCount,
    diagnosis,
    priorityHeading: guidance.priorityHeadings[stage],
    priorities,
    preBetaNote,
    excludedItems,
    coreDisclosure,
    excludedText,
    open,
    domainGroups,
    unknownQuestions,
    roleNote,
    remaining,
    remainingSummary,
    tips,
    sources,
  }
}
