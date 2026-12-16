import { exportControls } from './export'
import { dossierLabel } from '../guidance'
import { guidance, policy, profiles } from '../gate'
import { openFindings } from '../report'
import { question } from '../session'
import type { Finding, Report, Status } from '../types'
import { button, details, el, elClass, scrollBehavior, source, statusBadge, svgIcon, type IconName } from './dom'
import { friendlyFlowTitle, friendlyStageChip, PRACTICAL_ROLE_GROUPS } from './friendly-copy'
import { annotateText } from './glossary'

const TOPICS: Record<string, string> = {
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

const STATUS_ORDER: Status[] = ['GAP', 'REVIEW', 'UNKNOWN', 'OK', 'EXEMPT', 'NA']

function selectField(title: string, options: Record<string, string>) {
  const field = el('select', new Option('Tất cả', ''))
  field.autocomplete = 'off'
  field.setAttribute('aria-label', title)
  for (const [id, text] of Object.entries(options)) field.add(new Option(text, id))
  return field
}

function actionSummaryText(f: Finding) {
  if (f.status === 'OK') return 'Giữ minh chứng: ' + f.evidence
  if (f.status === 'NA' || f.status === 'EXEMPT') return f.why
  return f.status === 'UNKNOWN'
    ? 'Nếu xác minh còn thiếu, hãy đối chiếu hướng dẫn sau. ' + f.action
    : f.action
}

function renderActionBlock(f: Finding) {
  const text = f.status === 'UNKNOWN'
    ? 'Nếu xác minh còn thiếu, hãy đối chiếu hướng dẫn sau. ' + f.action
    : f.action
  return el(
    'div',
    el('p', annotateText(text)),
    el('p', el('strong', 'Chủ trì: '), f.owner),
    el('p', el('strong', 'Minh chứng: '), annotateText(f.evidence)),
  )
}

function renderCriterionCard(f: Finding, edit: (id: string) => void, expandedByDefault = false) {
  const summaryTop = elClass(
    'div',
    'rule-summary-top',
    statusBadge(f.status),
    elClass('span', 'rule-code', f.id),
    elClass('strong', 'rule-title', f.title),
  )
  const previewClass = f.status === 'NA' ? 'rule-preview is-na-preview' : 'rule-preview is-two-line'
  const preview = elClass('span', previewClass, actionSummaryText(f))
  const summary = elClass(
    'summary',
    'rule-summary',
    elClass('div', 'rule-summary-main', summaryTop, preview),
    svgIcon('chevron-down', 'icon chevron'),
  )

  const body = elClass('div', 'rule-body')

  body.append(
    elClass('div', 'rule-section', el('h3', 'Vì sao?'), el('p', annotateText(f.why))),
    elClass('div', 'rule-section', el('h3', 'Căn cứ pháp lý'), el('ul', ...f.cites.map(c => source(c.source, c.pin)))),
  )

  if (f.reference) {
    body.append(
      elClass(
        'div',
        'rule-section',
        el('h3', 'Điều khoản cần đối chiếu thêm'),
        el('p', annotateText(f.reference.guide)),
        el('ul', source(f.reference.source, f.reference.pin)),
      ),
    )
  }

  if (f.status !== 'NA' && f.status !== 'EXEMPT') {
    const actionHeading = f.status === 'GAP'
      ? 'Hướng xử lý & Minh chứng'
      : f.status === 'OK'
        ? 'Minh chứng cần lưu'
        : 'Việc cần xác minh & Minh chứng'
    body.append(
      elClass(
        'div',
        'rule-section',
        el('h3', actionHeading),
        f.status === 'OK' ? el('p', 'Giữ minh chứng: ', annotateText(f.evidence)) : renderActionBlock(f),
      ),
      elClass('div', 'rule-section', el('h3', 'Khi nào coi là xong?'), el('p', annotateText(f.completion))),
    )

    if (f.dossier) {
      const dossierBox = details(
        f.dossier.kind,
        el('p', dossierLabel(f)),
        el('p', annotateText(f.dossier.trigger)),
        el('ul', ...f.dossier.attachments.map(s => el('li', s))),
        el('p', f.dossier.pins.join(' · ')),
      )
      dossierBox.className = 'rule-subdetails'
      body.append(elClass('div', 'rule-section', el('h3', 'Hồ sơ cần đối chiếu'), dossierBox))
    }

    const tips = guidance.operationalTips.filter(t => f.tipIds.includes(t.id))
    if (tips.length) {
      const tipNodes = tips.map(tip => {
        const d = details(`${tip.label} · ${tip.title}`, el('p', annotateText(tip.body)))
        d.className = 'rule-subdetails'
        return d
      })
      body.append(elClass('div', 'rule-section', el('h3', 'Gợi ý vận hành'), ...tipNodes))
    }
  }

  if (f.note) {
    body.append(elClass('div', 'rule-section', el('h3', 'Lưu ý'), el('p', annotateText(f.note))))
  }

  const ids = f.trace.missing.length ? f.trace.missing : f.trace.decisive
  const editDetails = details(
    'Sửa câu trả lời liên quan',
    ...ids.map(id => button(`${id} · ${question(id).title}`, () => edit(id), 'link')),
  )
  editDetails.className = 'rule-subdetails'
  body.append(elClass('div', 'rule-section', editDetails))

  const box = elClass('details', 'rule-card', summary, body)
  box.dataset.rule = f.id
  box.dataset.status = f.status
  box.open = expandedByDefault
  return box
}

function overviewExecSummary(counts: Record<Status, number>): string {
  const attention = counts.GAP + counts.REVIEW + counts.UNKNOWN
  if (!attention) {
    return 'Không có mục nào đang thiếu hoặc cần rà thêm theo thông tin bạn đã khai. Bấm vào từng thẻ số bên dưới để xem chi tiết.'
  }
  const parts: string[] = []
  if (counts.GAP > 0) parts.push(`${counts.GAP} việc cần xử lý`)
  if (counts.REVIEW > 0) parts.push(`${counts.REVIEW} mục cần hỏi thêm chuyên môn`)
  if (counts.UNKNOWN > 0) parts.push(`${counts.UNKNOWN} mục còn thiếu thông tin`)
  return `Ghi nhận ${parts.join(', ')}. Bấm vào từng thẻ số bên dưới để lọc nhanh danh sách.`
}

function renderPracticalRoleGuide(): HTMLElement {
  const grid = elClass(
    'div',
    'role-guide-grid',
    ...PRACTICAL_ROLE_GROUPS.map(group =>
      elClass(
        'div',
        'role-guide-col',
        el('h4', group.title),
        elClass('p', 'role-guide-maps', `Ứng với vai trò: ${group.mapsTo}`),
        el('p', group.detail),
      ),
    ),
  )
  return elClass(
    'section',
    'role-guide-card',
    elClass(
      'div',
      'role-guide-head',
      el('h3', 'Cách chia việc nếu đơn vị không có phòng IT hay pháp chế riêng'),
      el('p', 'Các tên gọi vai trò trong từng tiêu chí được gom về 3 đầu mối xử lý thực tế:'),
    ),
    grid,
  )
}

export function results(report: Report, edit: (id: string) => void, current: () => boolean) {
  const { findings, counts, firstThree, stage } = report
  const created = new Date(report.generatedAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })
  const editionLabel = report.edition === 'core' ? 'Danh mục cơ bản' : 'Danh mục mở rộng AI'

  const byTopic = new Map(policy.rules.map(r => [r.id, r.topic]))
  const open = openFindings(findings)
  const ordered = [...open, ...findings.filter(f => !open.includes(f))]

  const shell = elClass('div', 'results-shell')

  const topicSelect = selectField('Chủ đề', TOPICS)
  const statusSelect = selectField('Trạng thái', policy.statusLabels)
  const countButtons: HTMLButtonElement[] = []
  const cardsContainer = elClass('div', 'criteria-list')
  cardsContainer.dataset.cards = ''
  const countStatus = elClass('p', 'criteria-count-status')
  countStatus.setAttribute('role', 'status')
  const clearFilterBtn = button('Xóa bộ lọc', () => {
    topicSelect.value = ''
    statusSelect.value = ''
    renderFilteredList()
  }, 'btn-sm btn-ghost clear-filters-btn')
  clearFilterBtn.hidden = true

  function syncFilterIndicators() {
    for (const btn of countButtons) {
      const isActive = statusSelect.value !== '' && statusSelect.value === btn.dataset.statusCard
      btn.classList.toggle('is-active', isActive)
      btn.setAttribute('aria-pressed', String(isActive))
    }
    clearFilterBtn.hidden = !topicSelect.value && !statusSelect.value
  }

  function renderFilteredList(openRuleId?: string) {
    syncFilterIndicators()
    const shown = ordered.filter(f =>
      (!topicSelect.value || byTopic.get(f.id) === topicSelect.value) &&
      (!statusSelect.value || f.status === statusSelect.value))
    countStatus.textContent = shown.length
      ? `Hiển thị ${shown.length} trong ${findings.length} tiêu chí`
      : 'Không có tiêu chí khớp bộ lọc.'
    cardsContainer.replaceChildren(
      ...shown.map(f => renderCriterionCard(f, edit, openRuleId === f.id)),
    )
  }

  function jumpToRule(ruleId: string) {
    let target = cardsContainer.querySelector<HTMLDetailsElement>(`[data-rule="${ruleId}"]`)
    if (!target) {
      topicSelect.value = ''
      statusSelect.value = ''
      renderFilteredList(ruleId)
      target = cardsContainer.querySelector<HTMLDetailsElement>(`[data-rule="${ruleId}"]`)
    }
    if (!target) return
    target.open = true
    target.classList.add('is-highlighted')
    target.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
    const summaryEl = target.querySelector('summary')
    summaryEl?.focus({ preventScroll: true })
    window.setTimeout(() => target?.classList.remove('is-highlighted'), 1600)
  }

  function printAll() {
    const snapshot = shell.cloneNode(true) as HTMLElement
    for (const c of snapshot.querySelectorAll('.count-card.is-active')) c.classList.remove('is-active')
    const cards = snapshot.querySelector('[data-cards]')!
    cards.replaceChildren(...ordered.map(f => renderCriterionCard(f, edit, true)))
    for (const d of snapshot.querySelectorAll('details')) d.open = true
    shell.replaceWith(snapshot)
    try { window.print() } finally { snapshot.replaceWith(shell) }
  }

  // Overview + 6 Status Cards + Export & Edit
  const overviewTop = elClass(
    'div',
    'overview-top',
    elClass('div', 'overview-meta', `${created} (giờ Việt Nam) · ${report.release}`),
    el('h1', 'Kết quả tự đánh giá'),
    elClass('p', 'overview-exec-summary', overviewExecSummary(counts)),
    elClass(
      'div',
      'overview-chips',
      elClass('span', 'overview-chip', friendlyFlowTitle(report.flowKind)),
      elClass('span', 'overview-chip', guidance.entityLabels[report.entityKind]),
      elClass('span', 'overview-chip', friendlyStageChip(stage)),
      elClass('span', 'overview-chip', `${editionLabel} · ${findings.length} tiêu chí`),
    ),
  )

  const countsGrid = elClass('div', 'counts-grid')
  countsGrid.setAttribute('aria-label', 'Số lượng tiêu chí theo 6 trạng thái')
  for (const st of STATUS_ORDER) {
    const labelText = policy.statusLabels[st]
    const btn = elClass(
      'button',
      `count-card ${st}`,
      elClass('span', 'count-card-head', svgIcon(`status-${st}` as IconName, 'icon status-icon'), el('span', labelText)),
      elClass('span', 'count-card-val', String(counts[st])),
    ) as HTMLButtonElement
    btn.type = 'button'
    btn.dataset.statusCard = st
    btn.setAttribute('aria-pressed', 'false')
    btn.setAttribute('aria-label', `Lọc danh sách theo ${labelText}: ${counts[st]} tiêu chí`)
    btn.onclick = () => {
      const wasOnlyThisStatus = statusSelect.value === st && !topicSelect.value
      topicSelect.value = ''
      statusSelect.value = wasOnlyThisStatus ? '' : st
      renderFilteredList()
      tier4.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
    }
    countButtons.push(btn)
    countsGrid.append(btn)
  }

  const editTopBtn = button('Sửa câu trả lời', () => edit('S01'))
  const exportDock = exportControls(report, current, printAll)
  const overviewActions = elClass(
    'div',
    'overview-actions',
    elClass('div', 'overview-actions-row', exportDock, editTopBtn),
    elClass('p', 'overview-disclaimer', report.disclaimer),
  )

  const tier1 = elClass(
    'section',
    'tier-block',
    elClass('div', 'overview-panel', overviewTop, countsGrid, overviewActions),
  )
  tier1.dataset.tier = '1'
  shell.append(tier1)

  // Notices, Unknowns, Practical Role Guide & Scope Details
  const tier2 = elClass(
    'section',
    'tier-block',
    elClass('h2', 'tier-heading', 'Lưu ý quan trọng & cách phân việc'),
  )
  tier2.dataset.tier = '2'

  const sc01 = findings.find(f => f.id === 'SC01' && (f.status === 'REVIEW' || f.status === 'GAP'))
  if (sc01) {
    const scBox = elClass(
      'article',
      'warning-card',
      el('h2', 'Cảnh báo khẩn · SC01 · ' + sc01.title),
      el('p', annotateText(sc01.action)),
      el('p', annotateText(sc01.note)),
      button('Xem chi tiết SC01', () => jumpToRule('SC01')),
    )
    tier2.append(scBox)
  }

  if (counts.UNKNOWN > 0) {
    const unknownGrid = elClass('div', 'unknown-grid')
    for (const q of policy.questions) {
      const affected = findings.filter(f => f.trace.missing.includes(q.id))
      if (!affected.length) continue
      unknownGrid.append(
        elClass(
          'article',
          'unknown-card',
          el('h3', `${q.id} · ${q.title}`),
          el('p', annotateText(q.help)),
          el('p', el('strong', 'Tiêu chí liên quan: '), affected.map(f => f.id).join(', ')),
          button(`Bổ sung ${q.id}`, () => edit(q.id), 'btn-sm'),
        ),
      )
    }
    tier2.append(el('h3', `Câu đang chọn "Chưa rõ" (${counts.UNKNOWN} tiêu chí thiếu dữ kiện)`), unknownGrid)
  }

  tier2.append(renderPracticalRoleGuide())

  const callouts = elClass('div', 'callout-stack')
  if (stage !== 'LIVE') {
    callouts.append(elClass('div', 'context-callout is-caution', el('p', annotateText(guidance.preBetaSanctionNote))))
  }
  if (report.edition === 'core') {
    callouts.append(elClass('div', 'context-callout', el('p', profiles.core.disclosure)))
  }
  if (counts.NA === findings.length) {
    callouts.append(
      elClass(
        'div',
        'context-callout is-caution',
        el('p', 'Lượt này chưa xác định được tiêu chí phù hợp. Hãy kiểm tra lại phạm vi hoặc thử một hoạt động khác.'),
      ),
    )
  }
  if (callouts.childElementCount) tier2.append(callouts)

  const scopeDetails = details(
    'Chi tiết phạm vi đã xét & phần chưa đánh giá',
    el('h3', 'Hồ sơ hoạt động đã xét'),
    el('ul', ...report.profile.map(s => el('li', s))),
    el('h3', 'Nội dung chưa xét trong Phase 1'),
    el('ul', ...guidance.excludedFromPhase1.map(s => el('li', s))),
  )
  scopeDetails.className = 'scope-details-box'
  tier2.append(scopeDetails)
  shell.append(tier2)

  // Top 3 Priorities
  if (firstThree.length) {
    const priorityGrid = elClass('div', 'priority-grid')
    firstThree.forEach((id, idx) => {
      const f = findings.find(item => item.id === id)!
      const num = String(idx + 1).padStart(2, '0')
      priorityGrid.append(
        elClass(
          'article',
          'priority-card',
          elClass('div', 'priority-top', elClass('span', 'priority-num', num), statusBadge(f.status)),
          el('h3', `${id} · ${f.title}`),
          elClass('p', 'priority-body', annotateText(f.action)),
          elClass('p', 'priority-owner', el('strong', 'Chủ trì: '), f.owner),
          button('Xem chi tiết tiêu chí', () => jumpToRule(id), 'btn-sm btn-jump-rule'),
        ),
      )
    })

    const priorityTitle = stage === 'PRE_BETA'
      ? '3 việc nên hoàn tất trước khi triển khai'
      : '3 việc nên ưu tiên xử lý trước'
    const tier3 = elClass(
      'section',
      'tier-block',
      elClass('h2', 'tier-heading', priorityTitle),
      el('p', 'Thứ tự gợi ý của công cụ, không ấn định thời hạn pháp luật.'),
      priorityGrid,
    )
    tier3.dataset.tier = '3'
    shell.append(tier3)
  }

  // Filterable Criteria Accordion List
  const expandAllBtn = button('Mở rộng tất cả', () => {
    for (const d of cardsContainer.querySelectorAll<HTMLDetailsElement>('details.rule-card')) d.open = true
  }, 'btn-sm')
  const collapseAllBtn = button('Thu gọn tất cả', () => {
    for (const d of cardsContainer.querySelectorAll<HTMLDetailsElement>('details.rule-card')) d.open = false
  }, 'btn-sm')

  topicSelect.onchange = () => renderFilteredList()
  statusSelect.onchange = () => renderFilteredList()
  renderFilteredList()

  const toolbar = elClass(
    'div',
    'criteria-toolbar',
    elClass(
      'div',
      'filter-controls',
      elClass('label', 'filter-field', el('span', 'Chủ đề'), topicSelect),
      elClass('label', 'filter-field', el('span', 'Trạng thái'), statusSelect),
      clearFilterBtn,
    ),
    elClass('div', 'bulk-controls', expandAllBtn, collapseAllBtn),
  )

  const tier4 = elClass(
    'section',
    'tier-block',
    elClass('h2', 'tier-heading', 'Chi tiết toàn bộ tiêu chí đối chiếu'),
    toolbar,
    countStatus,
    cardsContainer,
  )
  tier4.dataset.tier = '4'
  shell.append(tier4)

  return shell
}
