import { label, question } from '../session'
import type { Answers } from '../types'
import { CHECKLISTS, hydrateChecklists, type ChecklistId } from '../operational-profile'
import { UI_COPY } from './copy'
import { button, details, el, elClass } from './dom'
import { factStrong, pageHero } from './pages/shared'
import { buildSurveySequence, getQuestionDisplayTitle } from './question-ui'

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
  const seq = buildSurveySequence(state.visible, state.answers)
  const checkSelections = hydrateChecklists(state.answers)
  const screens = seq.screens.map(s => s.key)
  const totalSteps = seq.activeChapters.length
  const unknownScreens = screens.filter(key => {
    if (key in CHECKLISTS) {
      const def = CHECKLISTS[key as ChecklistId]
      const sel = checkSelections[def.id]
      return sel.includes('unsure') || Object.values(def.derive(sel) ?? {}).includes('U')
    }
    return state.answers[key] === 'U'
  })
  const unknownCount = Math.max(
    unknownScreens.length,
    state.visible.filter(id => state.answers[id] === 'U').length,
  )
  const answeredScreens = screens.filter(key => {
    if (key in CHECKLISTS) return (checkSelections[key as ChecklistId] ?? []).length > 0
    return Boolean(state.answers[key])
  }).length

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
        { label: 'Đã trả lời', icon: 'list-checks', value: [factStrong(`${answeredScreens}/${screens.length} mục`), ` thuộc ${totalSteps} chuyên đề áp dụng`] },
        { label: 'Chọn Chưa rõ', icon: 'alert', value: [factStrong(`${unknownCount} mục`), unknownCount ? ' đang chọn Chưa rõ' : ' · đã trả lời đủ'] },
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
  if (unknownCount > 0) {
    const unknownFilterBtn = button(UI_COPY.summary.onlyUnknownBtn(unknownCount), () => {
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

  seq.activeChapters.forEach((chapter, idx) => {
    const ids = chapter.activeItems
    if (!ids.length) return
    const chapterUnknown = ids.filter(key => {
      if (key in CHECKLISTS) {
        const def = CHECKLISTS[key as ChecklistId]
        return checkSelections[def.id].includes('unsure')
      }
      return state.answers[key] === 'U'
    }).length
    const summaryTitleNode = elClass(
      'span',
      'summary-group-title',
      el('span', `Chuyên đề ${idx + 1}/${totalSteps} · ${chapter.title} (${ids.length} mục)`),
      ...(chapterUnknown > 0 ? [elClass('span', 'summary-unknown-badge', `${chapterUnknown} Chưa rõ`)] : []),
    )
    const section = details(summaryTitleNode)
    section.className = 'summary-group'
    for (const id of ids) {
      let isUnknown: boolean
      let answerText: string
      let revisitItem: boolean
      if (id in CHECKLISTS) {
        const def = CHECKLISTS[id as ChecklistId]
        const sel = checkSelections[def.id]
        isUnknown = sel.includes('unsure') || Object.values(def.derive(sel) ?? {}).includes('U')
        answerText = sel.length ? def.summary(sel) : 'Chưa chọn'
        revisitItem = def.targets.some(qid => revisit.has(qid)) || revisit.has(def.id)
      } else {
        isUnknown = state.answers[id] === 'U'
        answerText = label(state.answers, id)
        revisitItem = revisit.has(id)
      }
      const row = elClass(
        'div',
        'summary-row',
        elClass('p', 'summary-q', getQuestionDisplayTitle(id, question(id)?.title ?? id)),
        elClass('strong', isUnknown ? 'summary-ans is-unknown' : 'summary-ans', answerText),
        button(UI_COPY.summary.editBtn, () => onEdit(id), 'link'),
      )
      row.dataset.isUnknown = String(isUnknown)
      if (revisitItem) row.prepend(elClass('span', 'revisit-badge', UI_COPY.summary.revisitTag))
      section.append(row)
    }
    section.open = screens.length > 25
      ? ids.some(id => revisit.has(id))
      : (ids.some(id => revisit.has(id)) || chapterUnknown > 0)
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
