import { exportControls } from './export'
import { dossierLabel } from '../guidance'
import { guidance, policy, profiles } from '../gate'
import { openFindings } from '../report'
import { question } from '../session'
import type { Finding, Report } from '../types'
import { button, details, el, source } from './dom'

const topics: Record<string, string> = {
  SC: 'Sự cố', DL: 'Dữ liệu số', CN: 'Dữ liệu cá nhân', HS: 'Hồ sơ và tổ chức',
  CL: 'Điện toán đám mây', AI: 'Trí tuệ nhân tạo', XB: 'Chuyển xuyên biên giới',
  AN: 'An ninh mạng', HT: 'Hệ thống thông tin',
}

function select(title: string, options: Record<string, string>) {
  const field = el('select', new Option('Tất cả', ''))
  field.autocomplete = 'off'
  field.setAttribute('aria-label', title)
  for (const [id, text] of Object.entries(options)) field.add(new Option(text, id))
  return field
}

function action(f: Finding) {
  return el('div', el('p', f.status === 'UNKNOWN' ? 'Nếu xác minh còn thiếu, hãy đối chiếu hướng dẫn sau. ' + f.action : f.action),
    el('p', el('strong', 'Chủ trì · '), f.owner), el('p', el('strong', 'Minh chứng · '), f.evidence))
}

function card(f: Finding, edit: (id: string) => void) {
  const status = el('small', policy.statusLabels[f.status])
  status.className = f.status
  const title = el('summary', status, el('strong', f.id + ' · ' + f.title))
  const box = el('details', title, el('h3', 'Vì sao?'), el('p', f.why),
    el('h3', 'Căn cứ'), el('ul', ...f.cites.map(c => source(c.source, c.pin))))
  box.dataset.rule = f.id
  box.dataset.status = f.status
  box.open = !['NA', 'EXEMPT', 'OK'].includes(f.status)
  if (f.reference) box.append(el('h3', 'Điều khoản cần đối chiếu thêm'), el('p', f.reference.guide),
    el('ul', source(f.reference.source, f.reference.pin)))
  if (f.status !== 'NA' && f.status !== 'EXEMPT') {
    box.append(el('h3', f.status === 'GAP' ? 'Việc cần làm' : f.status === 'OK' ? 'Minh chứng' : 'Việc cần xác minh'), f.status === 'OK' ? el('p', 'Giữ minh chứng · ' + f.evidence) : action(f),
      el('h3', 'Khi nào coi là xong?'), el('p', f.completion))
    if (f.dossier) box.append(details(f.dossier.kind, el('p', dossierLabel(f)), el('p', f.dossier.trigger),
      el('ul', ...f.dossier.attachments.map(s => el('li', s))), el('p', f.dossier.pins.join(' · '))))
    for (const tip of guidance.operationalTips.filter(t => f.tipIds.includes(t.id)))
      box.append(details(tip.label + ' · ' + tip.title, el('p', tip.body)))
  }
  box.append(el('p', f.note))
  const ids = f.trace.missing.length ? f.trace.missing : f.trace.decisive
  box.append(details('Sửa câu trả lời', ...ids.map(id => button(id + ' · ' + question(id).title, () => edit(id), 'link'))))
  return box
}

export function results(report: Report, edit: (id: string) => void, current: () => boolean) {
  const { findings, counts, firstThree, stage } = report
  const flow = guidance.flows.find(f => f.id === report.flowKind)
  const created = new Date(report.generatedAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })
  const body = el('section', el('small', report.release + ' · ' + created + ' (giờ Việt Nam)'),
    el('h1', 'Kết quả tự đánh giá'), el('h2', 'Phạm vi đã xét'),
    el('p', el('strong', flow?.label ?? 'Hoạt động đang xét'), ' · ', guidance.entityLabels[report.entityKind], ' · ', guidance.stageLabels[stage]),
    details('Chi tiết phạm vi', el('ul', ...report.profile.map(s => el('li', s))),
      el('h3', 'Chưa xét'), el('ul', ...guidance.excludedFromPhase1.map(s => el('li', s)))))
  if (report.edition === 'core') body.append(el('p', profiles.core.disclosure))
  if (stage !== 'LIVE') body.append(el('p', guidance.preBetaSanctionNote))
  const role = guidance.smallTeamRoleNote
  if (role.appliesToEntities.includes(report.entityKind)) body.append(el('p', role.body))
  function printAll() {
    // Print the complete snapshot even when a filter or a collapsed card is active.
    const snapshot = body.cloneNode(true) as HTMLElement
    const cards = snapshot.querySelector('[data-cards]')!
    cards.replaceChildren(...ordered.map(f => card(f, edit)))
    for (const d of snapshot.querySelectorAll('details')) d.open = true
    body.replaceWith(snapshot)
    try { window.print() } finally { snapshot.replaceWith(body) }
  }
  body.append(el('p', report.disclaimer), exportControls(report, current, printAll), button('Sửa câu trả lời', () => edit('S01')))
  if (firstThree.length) {
    body.append(el('h2', guidance.priorityHeadings[stage]), el('p', 'Thứ tự gợi ý của công cụ, không ấn định thời hạn pháp luật.'))
    for (const id of firstThree) {
      const f = findings.find(item => item.id === id)!
      body.append(el('article', el('h3', id + ' · ' + f.title), action(f)))
    }
  }
  if (counts.UNKNOWN) {
    body.append(el('h2', 'Câu cần xác minh'))
    for (const q of policy.questions) {
      const affected = findings.filter(f => f.trace.missing.includes(q.id))
      if (affected.length) body.append(el('article', el('h3', q.id + ' · ' + q.title), el('p', q.help),
        el('p', 'Tiêu chí liên quan · ' + affected.map(f => f.id).join(', ')), button('Sửa ' + q.id, () => edit(q.id))))
    }
  }
  if (counts.NA === findings.length)
    body.append(el('p', 'Lượt này chưa xác định được tiêu chí phù hợp. Hãy kiểm tra lại phạm vi hoặc thử một hoạt động khác.'))
  const totals = el('dl')
  for (const [status, count] of Object.entries(counts))
    totals.append(el('div', el('dt', policy.statusLabels[status as keyof typeof counts]), el('dd', String(count))))
  const topic = select('Chủ đề', topics)
  const status = select('Trạng thái', policy.statusLabels)
  const list = el('div')
  list.dataset.cards = ''
  const message = el('p')
  message.setAttribute('role', 'status')
  const byTopic = new Map(policy.rules.map(r => [r.id, r.topic]))
  const open = openFindings(findings)
  const ordered = [...open, ...findings.filter(f => !open.includes(f))]
  function filter() {
    const shown = ordered.filter(f => (!topic.value || byTopic.get(f.id) === topic.value) &&
      (!status.value || f.status === status.value))
    message.textContent = shown.length ? `Hiển thị ${shown.length} trong ${findings.length} tiêu chí` : 'Không có tiêu chí khớp bộ lọc.'
    list.replaceChildren(...shown.map(f => card(f, edit)))
  }
  topic.onchange = status.onchange = filter
  filter()
  const filters = el('div', el('label', 'Chủ đề ', topic), el('label', 'Trạng thái ', status))
  filters.className = 'actions'
  body.append(el('h2', 'Các tiêu chí'), totals, filters, message, list,
    button('Sửa câu trả lời', () => edit('S01')))
  return body
}
