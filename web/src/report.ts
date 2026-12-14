import { allowed, edition, freeze, guidance, localTime, policy, profiles, sanctions } from './gate'
import { check, lookup, type Rule } from './lookup'
import { issues, label, normalize, question } from './session'
import type { Answers, Dossier, Edition, EntityKind, Finding, FlowKind, Outcome, ProductStage, Reference, Report, Status, Trace } from './types'

function profile(a: Answers, entity: EntityKind, stage: ProductStage, transfer: string) {
  const detail = (id: string) => a[id] ? ` (${label(a, id)})` : ''
  const items = [`Tư cách chủ thể: ${guidance.entityLabels[entity]}`, `Giai đoạn sản phẩm: ${guidance.stageLabels[stage]}`,
    `Vai trò dữ liệu số: ${label(a, 'D01')}`]
  if (a.D02) items.push(`Phân loại dữ liệu số: ${label(a, 'D02')}`)
  items.push(`Dữ liệu cá nhân: ${label(a, 'P01')}${detail('P02')}`)
  if (a.C01) items.push(`Điện toán đám mây: ${a.C01 === 'Y' ? 'Có sử dụng dịch vụ cloud' : label(a, 'C01')}`)
  items.push(`Trí tuệ nhân tạo: ${a.A01 === 'Y' ? 'Có xử lý dữ liệu bằng AI' : label(a, 'A01')}${detail('A05')}`)
  if (transfer === 'T') items.push('Chuyển xuyên biên giới: Có yếu tố lưu trữ, chuyển giao hoặc xử lý ngoài Việt Nam')
  if (transfer === 'U') items.push('Chuyển xuyên biên giới: Chưa rõ')
  if (a.N01 === 'Y') items.push('Dịch vụ mạng: Có cung cấp dịch vụ trực tuyến cho người dùng tại Việt Nam')
  if (a.N01 === 'U') items.push('Dịch vụ mạng: Chưa rõ')
  if (a.H01 === 'Y') items.push('Hệ thống thông tin: Có hệ thống đặt tại Việt Nam thuộc diện xem xét')
  if (a.H01 === 'U') items.push('Hệ thống thông tin: Chưa rõ')
  return items
}

function explain(a: Answers, status: Status, trace: Trace) {
  const facts = trace.decisive.map(id => `${id}: ${label(a, id)}`).join('; ')
  switch (status) {
    case 'GAP': return `Tiêu chí được kích hoạt và khai báo cho thấy còn thiếu yêu cầu cần thực hiện (${facts}).`
    case 'REVIEW': return `Tiêu chí có dấu hiệu cần rà soát riêng với người phụ trách hoặc tư vấn pháp lý (${facts}).`
    case 'OK': return `Người dùng tự khai đã thực hiện nội dung được hỏi (${facts}). Công cụ không xác minh tài liệu hoặc cấu hình thực tế.`
    case 'EXEMPT': return `Có ngoại lệ theo tự khai (${facts}). Chỉ áp dụng trong phạm vi tiêu chí này. Các nghĩa vụ khác vẫn được xét riêng.`
    case 'NA': return `Tiêu chí không kích hoạt trong lượt đánh giá này (${facts}). Xem lại nếu thay đổi vai trò, luồng dữ liệu hoặc phạm vi dịch vụ.`
    case 'UNKNOWN': {
      const roots = trace.missing.map(id => `${id} (${question(id).title})`).join(', ')
      return `Chưa đủ thông tin để kết luận do còn dữ kiện chưa xác minh tại: ${roots}. Dữ kiện đã ghi nhận: ${facts}.`
    }
  }
}

const open: Status[] = ['GAP', 'REVIEW', 'UNKNOWN']

export function openFindings(findings: Finding[]) {
  return findings.filter(f => open.includes(f.status))
    .sort((a, b) => a.priority - b.priority || open.indexOf(a.status) - open.indexOf(b.status) || (a.id < b.id ? -1 : 1))
}

function describe(rule: Rule, status: Status, trace: Trace, a: Answers): Finding {
  const { id, title, cites, owner, action, evidence, completion, priority, note } = rule
  const variants = guidance.variants.filter(v => v.rule === id && v.status === status &&
    Object.entries(v.when).every(([key, code]) => a[key] === code))
  check(variants.length <= 1)
  const variant = variants[0]
  const tipIds = open.includes(status) ? guidance.operationalTips.filter(t => t.appliesTo.includes(id)).map(t => t.id) : []
  const finding: Finding = { id, title, status, trace, why: explain(a, status, trace), cites, owner,
    action: variant?.action ?? action, evidence, completion: variant?.completion ?? completion, priority, note, tipIds }
  const dossier = (guidance.dossiers as Record<string, Dossier>)[id]
  if (dossier && ((status === 'GAP' && a[dossier.question] === 'MISSING') || (status === 'OK' && a[dossier.question] === 'SENT')))
    finding.dossier = dossier
  return finding
}

export function evaluate(a: Answers, now: Date, flow: FlowKind, version: Edition = edition, age = 0): Outcome {
  if (!allowed(now, age)) return { mode: 'BLOCKED' }
  try {
    check(guidance.flows.some(f => f.id === flow))
    const session = normalize(a, version)
    const problem = issues(session)
    if (problem) return problem
    const { answers } = session
    const entityKind = (answers.S03 === 'U' ? 'UNKNOWN' : answers.S03) as EntityKind
    const stage = (answers.S04 === 'U' ? 'UNKNOWN' : answers.S04) as ProductStage
    const decide = lookup(policy, answers)
    const counts: Report['counts'] = { GAP: 0, UNKNOWN: 0, REVIEW: 0, OK: 0, EXEMPT: 0, NA: 0 }
    const ids = profiles[version].rules
    const findings = policy.rules.filter(r => ids.includes(r.id)).map(rule => {
      const { status, trace } = decide(rule)
      counts[status]++
      return describe(rule, status, trace, answers)
    })
    const byId = new Map(findings.map(f => [f.id, f]))
    check(byId.size === ids.length && ids.length === (version === 'core' ? 44 : 49) &&
      Object.values(counts).reduce((sum, count) => sum + count, 0) === ids.length)
    const firstThree = openFindings(findings).slice(0, 3).map(f => f.id)
    const sanctionRefs: string[] = []
    for (const { rule, source, pin, guide, requireStage, requireStatus } of sanctions) {
      const f = byId.get(rule)
      if (stage === requireStage && f && f.status === requireStatus) {
        f.reference = { source, pin, guide } as Reference
        sanctionRefs.push(rule)
      }
    }
    const report: Report = { release: policy.release, asOf: policy.asOf, generatedAt: localTime(now),
      profile: profile(answers, entityKind, stage, byId.get('XB01')!.trace.values[0]),
      edition: version, entityKind, stage, flowKind: flow, counts, firstThree, sanctionRefs, findings, disclaimer: guidance.disclaimer }
    return { mode: 'REPORT', report: freeze(report) }
  } catch {
    return { mode: 'BLOCKED' }
  }
}
