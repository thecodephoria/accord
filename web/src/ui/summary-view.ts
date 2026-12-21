import { label, question } from '../session'
import type { Answers } from '../types'
import { UI_COPY } from './copy'
import { button, details, el, elClass } from './dom'
import { factStrong, pageHero } from './pages/shared'
import { getActiveAdaptiveSteps, getQuestionDisplayTitle, getStepQuestionIds } from './question-ui'

export interface SummaryViewParams {
  flowLabel: string
  state: { visible: string[]; answers: Answers }
  revisit: ReadonlySet<string>
  onEdit: (id: string) => void
  onBack: () => void
  onViewResults: () => void
}

export function renderSummaryView({
  flowLabel,
  state,
  revisit,
  onEdit,
  onBack,
  onViewResults,
}: SummaryViewParams): HTMLElement {
  const unknown = state.visible.filter(id => state.answers[id] === 'U')
  const isLongSession = state.visible.length > 25
  const activeSteps = getActiveAdaptiveSteps(state.visible, state.answers)
  const totalSteps = activeSteps.length

  const viewBtnTop = button(UI_COPY.summary.viewResultsBtn, onViewResults, 'primary')
  const body = elClass(
    'section',
    'summary-shell',
    pageHero({
      meta: flowLabel,
      title: UI_COPY.summary.title,
      lead: UI_COPY.summary.lead,
      titleClass: 'page-h1 step-title',
      actions: [viewBtnTop],
      facts: [
        { label: 'Đã trả lời', icon: 'list-checks', value: [factStrong(`${state.visible.length} câu hỏi`), ` thuộc ${totalSteps} bước áp dụng`] },
        { label: 'Chọn Chưa rõ', icon: 'alert', value: [factStrong(`${unknown.length} câu`), unknown.length ? ' đang chọn Chưa rõ' : ' · đã trả lời đủ'] },
        { label: 'Tình trạng', icon: 'check', value: [factStrong(UI_COPY.summary.readyStatus), UI_COPY.summary.readyStatusDetail] },
      ],
    }),
  )

  const summaryGroups: HTMLDetailsElement[] = []
  let allGroupsOpen = false
  let onlyUnknown = false

  function syncToggleAllLabel() {
    const visibleGroups = summaryGroups.filter(g => !g.hidden)
    allGroupsOpen = visibleGroups.length > 0 && visibleGroups.every(g => g.open)
    toggleAllBtn.textContent = allGroupsOpen ? UI_COPY.results.collapseAllBtn : UI_COPY.results.expandAllBtn
  }

  const toggleAllBtn = button(UI_COPY.results.expandAllBtn, () => {
    allGroupsOpen = !allGroupsOpen
    for (const g of summaryGroups) {
      if (!g.hidden) g.open = allGroupsOpen
    }
    toggleAllBtn.textContent = allGroupsOpen ? UI_COPY.results.collapseAllBtn : UI_COPY.results.expandAllBtn
  }, 'btn-sm btn-ghost')

  const summaryToolNodes: HTMLElement[] = []
  if (unknown.length > 0) {
    const unknownFilterBtn = button(UI_COPY.summary.onlyUnknownBtn(unknown.length), () => {
      onlyUnknown = !onlyUnknown
      unknownFilterBtn.setAttribute('aria-pressed', String(onlyUnknown))
      unknownFilterBtn.classList.toggle('is-active', onlyUnknown)
      for (const g of summaryGroups) {
        const rows = Array.from(g.querySelectorAll<HTMLElement>('.summary-row'))
        let hasU = false
        for (const r of rows) {
          const isU = r.dataset.isUnknown === 'true'
          if (isU) hasU = true
          r.hidden = onlyUnknown && !isU
        }
        g.hidden = onlyUnknown && !hasU
        if (onlyUnknown && hasU) g.open = true
      }
      syncToggleAllLabel()
    }, 'btn-sm btn-unknown-filter')
    unknownFilterBtn.setAttribute('aria-pressed', 'false')
    summaryToolNodes.push(unknownFilterBtn)
  }
  summaryToolNodes.push(toggleAllBtn)

  body.append(elClass('div', 'summary-tools', ...summaryToolNodes))

  activeSteps.forEach((stepDef, idx) => {
    const ids = getStepQuestionIds(stepDef, state.visible, state.answers)
    if (!ids.length) return
    const stepUnknown = ids.filter(id => state.answers[id] === 'U').length
    const summaryTitleNode = elClass(
      'span',
      'summary-group-title',
      el('span', `Bước ${idx + 1}/${totalSteps} · ${stepDef.title} (${ids.length} câu)`),
      ...(stepUnknown > 0 ? [elClass('span', 'summary-unknown-badge', `${stepUnknown} Chưa rõ`)] : []),
    )
    const section = details(summaryTitleNode)
    section.className = 'summary-group'
    for (const id of ids) {
      const isUnknown = state.answers[id] === 'U'
      const row = elClass(
        'div',
        'summary-row',
        elClass('p', 'summary-q', getQuestionDisplayTitle(id, question(id).title)),
        elClass('strong', isUnknown ? 'summary-ans is-unknown' : 'summary-ans', label(state.answers, id)),
        button(UI_COPY.summary.editBtn, () => onEdit(id), 'link'),
      )
      row.dataset.isUnknown = String(isUnknown)
      if (revisit.has(id)) row.prepend(elClass('span', 'revisit-badge', UI_COPY.summary.revisitTag))
      section.append(row)
    }
    section.open = isLongSession
      ? ids.some(id => revisit.has(id))
      : (ids.some(id => revisit.has(id)) || stepUnknown > 0)
    section.addEventListener('toggle', syncToggleAllLabel)
    summaryGroups.push(section)
    body.append(section)
  })

  syncToggleAllLabel()

  const viewBtn = button(UI_COPY.summary.viewResultsBtn, onViewResults, 'primary')
  const summaryActionNodes: HTMLElement[] = [button(UI_COPY.summary.backBtn, onBack), viewBtn]
  body.append(elClass('div', 'actions summary-actions', ...summaryActionNodes))

  return body
}
