import { guidance, policy, profiles } from '../gate'
import { dossierLabel } from '../guidance'
import { openFindings } from '../report'
import { question } from '../session'
import type { Finding, Report, Status } from '../types'
import { UI_COPY } from './copy'
import { button, details, el, elClass, scrollBehavior, source, statusBadge, svgIcon, animateCount, observeReveal, tagReveal, prefersReducedMotion, raf, type IconName } from './dom'
import { exportControls } from './export'
import { annotateText } from './glossary'
import { factStrong, pageHero } from './pages/shared'

const STATUS_ORDER: Status[] = ['GAP', 'REVIEW', 'UNKNOWN', 'OK', 'EXEMPT', 'NA']
const ACTIONABLE_STATUSES: Status[] = ['GAP', 'REVIEW', 'UNKNOWN']

type DutyChipFilter = 'ACTIONABLE' | 'OK' | 'EXEMPT' | 'NA' | 'ALL' | 'GAP' | 'REVIEW' | 'UNKNOWN'

function splitStatusLabel(fullLabel: string): { main: string; sub: string } {
  const match = /^(.+?)\s*\((.+)\)$/.exec(fullLabel)
  if (match) return { main: match[1].trim(), sub: match[2].trim() }
  return { main: fullLabel, sub: '' }
}

function actionSummaryText(f: Finding) {
  if (f.status === 'OK') return `${UI_COPY.results.ruleKeepEvidencePrefix} ${f.evidence}`
  if (f.status === 'NA' || f.status === 'EXEMPT') return f.why
  return f.status === 'UNKNOWN' ? UI_COPY.results.ruleUnknownPrefix + f.action : f.action
}

function renderActionBlock(f: Finding) {
  const text = f.status === 'UNKNOWN' ? UI_COPY.results.ruleUnknownPrefix + f.action : f.action
  return el(
    'div',
    el('p', annotateText(text)),
    el('p', el('strong', `${UI_COPY.results.ruleOwner} `), f.owner),
    el('p', el('strong', `${UI_COPY.results.ruleEvidence} `), annotateText(f.evidence)),
  )
}

function renderCriterionCard(f: Finding, edit: (id: string) => void, expandedByDefault = false) {
  const summaryTop = elClass(
    'div',
    'rule-summary-top',
    elClass('div', 'rule-badge-col', statusBadge(f.status)),
    elClass(
      'div',
      'rule-text-col',
      elClass('strong', 'rule-title', f.title),
      elClass('span', f.status === 'NA' ? 'rule-preview is-na-preview' : 'rule-preview', actionSummaryText(f)),
    ),
  )

  const summary = elClass(
    'summary',
    'rule-summary',
    summaryTop,
    svgIcon('chevron-down', 'icon chevron'),
  )

  const body = elClass('div', 'rule-body')

  body.append(
    elClass('div', 'rule-section', el('h3', UI_COPY.results.ruleWhy), el('p', annotateText(f.why))),
    elClass('div', 'rule-section', el('h3', UI_COPY.results.ruleCites), el('ul', ...f.cites.map(c => source(c.source, c.pin)))),
  )

  if (f.reference) {
    body.append(
      elClass(
        'div',
        'rule-section',
        el('h3', UI_COPY.results.ruleSanction),
        el('p', annotateText(f.reference.guide)),
        el('ul', source(f.reference.source, f.reference.pin)),
      ),
    )
  }

  if (f.status !== 'NA' && f.status !== 'EXEMPT') {
    const actionHeading = f.status === 'GAP'
      ? UI_COPY.results.ruleActionGap
      : f.status === 'OK'
        ? UI_COPY.results.ruleActionOk
        : UI_COPY.results.ruleActionOther
    body.append(
      elClass(
        'div',
        'rule-section',
        el('h3', actionHeading),
        f.status === 'OK' ? el('p', `${UI_COPY.results.ruleKeepEvidencePrefix} `, annotateText(f.evidence)) : renderActionBlock(f),
      ),
      elClass('div', 'rule-section', el('h3', UI_COPY.results.ruleDoneWhen), el('p', annotateText(f.completion))),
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
      body.append(elClass('div', 'rule-section', el('h3', UI_COPY.results.ruleDossier), dossierBox))
    }

    const tips = guidance.operationalTips.filter(t => f.tipIds.includes(t.id))
    if (tips.length) {
      const tipNodes = tips.map(tip => {
        const d = details(`${tip.label} · ${tip.title}`, el('p', annotateText(tip.body)))
        d.className = 'rule-subdetails'
        return d
      })
      body.append(elClass('div', 'rule-section', el('h3', UI_COPY.results.ruleTips), ...tipNodes))
    }
  }

  if (f.note) {
    body.append(elClass('div', 'rule-section', el('h3', UI_COPY.results.ruleNote), el('p', annotateText(f.note))))
  }

  const ids = f.trace.missing.length ? f.trace.missing : f.trace.decisive
  const editDetails = details(
    UI_COPY.results.ruleEditSummary,
    ...ids.map(id => button(`${id} · ${question(id).title}`, () => edit(id), 'link')),
  )
  editDetails.className = 'rule-subdetails'
  body.append(
    elClass(
      'div',
      'rule-section rule-foot-meta',
      editDetails,
      elClass('span', 'rule-ref-code', `${UI_COPY.results.ruleCodePrefix}: ${f.id}`),
    ),
  )

  const box = elClass('details', 'rule-card', summary, body)
  box.dataset.rule = f.id
  box.dataset.status = f.status
  box.open = expandedByDefault
  return box
}

export function results(report: Report, edit: (id: string) => void, current: () => boolean) {
  const { findings, counts, firstThree, stage } = report
  const flow = guidance.flows.find(f => f.id === report.flowKind)
  const created = new Date(report.generatedAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })

  const byTopic = new Map(policy.rules.map(r => [r.id, r.topic]))
  const open = openFindings(findings)
  const ordered = [...open, ...findings.filter(f => !open.includes(f))]

  const shell = elClass('div', 'results-shell')

  const runCountUp = () => {
    if (prefersReducedMotion()) {
      shell.querySelectorAll<HTMLElement>('.count-card-val').forEach(el => {
        const t = Number(el.dataset.target ?? el.textContent ?? 0)
        if (Number.isFinite(t)) el.textContent = String(t)
      })
      return
    }
    shell.querySelectorAll<HTMLElement>('.count-card-val').forEach((el, i) => {
      const t = Number(el.dataset.target ?? 0)
      if (!Number.isFinite(t)) return
      el.style.transition = 'none'
      window.setTimeout(() => animateCount(el, t), i * 50)
    })
  }

  let activeFilter: DutyChipFilter = open.length > 0 ? 'ACTIONABLE' : 'ALL'
  let activeTopic = ''
  let topicMenuOpen = false
  let allExpanded = false

  const countButtons: HTMLButtonElement[] = []
  const chipButtons: { id: DutyChipFilter; btn: HTMLButtonElement }[] = []
  const cardsContainer = elClass('div', 'criteria-list')
  cardsContainer.dataset.cards = ''
  const countStatus = elClass('p', 'criteria-count-status')
  countStatus.setAttribute('role', 'status')

  // Editorial Topic Dropdown (sibling of survey cloze-menu)
  const topicValSpan = elClass('span', 'ed-select-val', UI_COPY.results.filterAllOption)
  const topicTrigger = elClass(
    'button',
    'ed-select-trigger',
    elClass('span', 'ed-select-prefix', UI_COPY.results.filterTopicLabel),
    topicValSpan,
    svgIcon('chevron-down', 'icon ed-select-chev'),
  ) as HTMLButtonElement
  topicTrigger.type = 'button'
  topicTrigger.setAttribute('aria-haspopup', 'listbox')
  topicTrigger.setAttribute('aria-expanded', 'false')

  const topicMenu = elClass('div', 'ed-select-menu')
  topicMenu.setAttribute('role', 'listbox')
  topicMenu.hidden = true

  const topicDropdown = elClass('div', 'ed-select', topicTrigger, topicMenu)

  function setTopicMenuOpen(next: boolean) {
    topicMenuOpen = next
    topicMenu.hidden = !next
    topicTrigger.classList.toggle('is-open', next)
    topicTrigger.setAttribute('aria-expanded', String(next))
  }

  topicTrigger.onclick = e => {
    e.stopPropagation()
    setTopicMenuOpen(!topicMenuOpen)
  }

  document.addEventListener('click', e => {
    if (topicMenuOpen && !topicDropdown.contains(e.target as Node)) setTopicMenuOpen(false)
  })
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && topicMenuOpen) {
      setTopicMenuOpen(false)
      topicTrigger.focus()
    }
  })

  // Active single-KPI filter pill (when user clicks GAP / REVIEW / UNKNOWN tile)
  const kpiPillLabel = el('span')
  const kpiPillClose = elClass('button', 'pill-close', svgIcon('close', 'icon icon-xs')) as HTMLButtonElement
  kpiPillClose.type = 'button'
  kpiPillClose.setAttribute('aria-label', 'Bỏ lọc trạng thái')
  kpiPillClose.onclick = () => {
    activeFilter = open.length > 0 ? 'ACTIONABLE' : 'ALL'
    renderFilteredList()
  }
  const activeKpiPill = elClass('span', 'active-kpi-pill', kpiPillLabel, kpiPillClose)
  activeKpiPill.hidden = true

  const clearFilterBtn = button(UI_COPY.results.clearFilterBtn, () => {
    activeTopic = ''
    activeFilter = 'ALL'
    setTopicMenuOpen(false)
    renderFilteredList()
  }, 'btn-clear-quiet clear-filters-btn')
  clearFilterBtn.hidden = true

  function matchesStatusOnly(f: Finding): boolean {
    if (activeFilter === 'ACTIONABLE') {
      return f.status === 'GAP' || f.status === 'REVIEW' || f.status === 'UNKNOWN'
    }
    if (activeFilter === 'ALL') return true
    return f.status === activeFilter
  }

  function matchesFilter(f: Finding): boolean {
    if (activeTopic && byTopic.get(f.id) !== activeTopic) return false
    return matchesStatusOnly(f)
  }

  function renderTopicOptions() {
    const entries: [string, string][] = [['', UI_COPY.results.filterAllOption], ...Object.entries(UI_COPY.results.topics)]
    topicMenu.replaceChildren(
      ...entries.map(([id, label]) => {
        const count = ordered.filter(f => matchesStatusOnly(f) && (!id || byTopic.get(f.id) === id)).length
        const isSelected = activeTopic === id
        const opt = elClass(
          'button',
          `ed-select-opt${isSelected ? ' is-selected' : ''}`,
          el('span', label),
          elClass(
            'span',
            'ed-select-opt-right',
            el('span', String(count)),
            ...(isSelected ? [svgIcon('check', 'icon icon-xs')] : []),
          ),
        ) as HTMLButtonElement
        opt.type = 'button'
        opt.setAttribute('role', 'option')
        opt.setAttribute('aria-selected', String(isSelected))
        opt.onclick = e => {
          e.stopPropagation()
          activeTopic = id
          setTopicMenuOpen(false)
          renderFilteredList()
        }
        return opt
      }),
    )
    const selectedLabel = activeTopic ? UI_COPY.results.topics[activeTopic] : UI_COPY.results.filterAllOption
    topicValSpan.textContent = selectedLabel
    topicTrigger.classList.toggle('has-value', Boolean(activeTopic))
  }

  function syncFilterIndicators() {
    for (const btn of countButtons) {
      const isActive = activeFilter === btn.dataset.statusCard
      btn.classList.toggle('is-active', isActive)
      btn.setAttribute('aria-pressed', String(isActive))
      const cue = btn.querySelector('.count-card-cue')
      if (cue) cue.textContent = isActive ? 'Đang lọc' : 'Xem →'
    }
    for (const chip of chipButtons) {
      const isActive = activeFilter === chip.id
      chip.btn.classList.toggle('is-active', isActive)
      chip.btn.setAttribute('aria-selected', String(isActive))
    }
    if (activeFilter === 'GAP' || activeFilter === 'REVIEW' || activeFilter === 'UNKNOWN') {
      activeKpiPill.hidden = false
      activeKpiPill.className = `active-kpi-pill st-${activeFilter}`
      kpiPillLabel.textContent = `Đang lọc: ${splitStatusLabel(policy.statusLabels[activeFilter]).main}`
    } else {
      activeKpiPill.hidden = true
    }
    clearFilterBtn.hidden = !activeTopic && activeFilter === 'ALL'
    renderTopicOptions()
  }

  function renderFilteredList(openRuleId?: string) {
    syncFilterIndicators()
    const shown = ordered.filter(matchesFilter)
    countStatus.textContent = shown.length
      ? UI_COPY.results.shownCount(shown.length, findings.length)
      : UI_COPY.results.emptyFilter
    cardsContainer.replaceChildren(
      ...shown.map(f => renderCriterionCard(f, edit, allExpanded || openRuleId === f.id)),
    )
  }

  function jumpToRule(ruleId: string) {
    let target = cardsContainer.querySelector<HTMLDetailsElement>(`[data-rule="${ruleId}"]`)
    if (!target) {
      activeTopic = ''
      activeFilter = 'ALL'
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
    // Always export/print the full set of findings regardless of active UI filter.
    const snapshot = shell.cloneNode(true) as HTMLElement
    for (const c of snapshot.querySelectorAll('.count-card.is-active')) c.classList.remove('is-active')
    const cards = snapshot.querySelector('[data-cards]')!
    cards.replaceChildren(...ordered.map(f => renderCriterionCard(f, edit, true)))
    for (const d of snapshot.querySelectorAll('details')) d.open = true
    shell.replaceWith(snapshot)
    try { window.print() } finally { snapshot.replaceWith(shell) }
  }

  // =========================================================================
  // 1. UNIFIED PAGE HERO + 6 UNIFORM-BASELINE VIVID KPI TILES + EXPORT DOCK
  // =========================================================================
  const editTopBtn = button(UI_COPY.results.editBtn, () => edit('S01'), 'btn-sm')

  const resultsHero = pageHero({
    eyebrow: `Phát hành ${report.release} · ${created} (giờ Việt Nam)`,
    title: UI_COPY.results.title,
    lead: UI_COPY.results.lead,
    actions: [editTopBtn],
    facts: [
      { label: 'Hoạt động', value: [factStrong(flow?.label ?? 'Hoạt động đang xét')] },
      { label: 'Đơn vị', value: [guidance.entityLabels[report.entityKind], ' · ', factStrong(guidance.stageLabels[stage])] },
      { label: 'Đối chiếu', value: [factStrong(`${findings.length} nghĩa vụ`), ' thuộc 9 nhóm chuyên đề'] },
    ],
  })

  const countsGrid = elClass('div', 'counts-grid')
  countsGrid.setAttribute('aria-label', UI_COPY.results.countsAria)
  const priorityCluster = elClass('div', `kpi-cluster${open.length > 0 ? ' is-priority-zone' : ''}`)
  const calmCluster = elClass('div', 'kpi-cluster')

  for (const st of STATUS_ORDER) {
    const labelText = policy.statusLabels[st]
    const parts = splitStatusLabel(labelText)
    const val = counts[st]
    const isActionable = ACTIONABLE_STATUSES.includes(st)
    const isZero = val === 0
    const hasItems = isActionable && val > 0

    const headLabel = elClass(
      'span',
      'count-card-label',
      elClass('span', 'count-card-main', parts.main),
      ...(parts.sub ? [elClass('span', 'count-card-sub', parts.sub)] : []),
    )
    const btn = elClass(
      'button',
      `count-card ${st}${hasItems ? ' has-items' : ''}${isZero ? ' is-zero' : ''}`,
      elClass('span', 'count-card-head', svgIcon(`status-${st}` as IconName, 'icon status-icon'), headLabel),
      elClass(
        'span',
        'count-card-foot',
        (() => {
          const v = elClass('span', 'count-card-val', '0')
          v.dataset.target = String(val)
          return v
        })(),
        elClass('span', 'count-card-cue', 'Xem →'),
      ),
    ) as HTMLButtonElement
    btn.type = 'button'
    btn.dataset.statusCard = st
    btn.setAttribute('aria-pressed', 'false')
    btn.setAttribute('aria-label', `Lọc danh sách theo ${labelText}: ${val} mục`)
    btn.onclick = () => {
      const wasOnlyThisStatus = activeFilter === st && !activeTopic
      activeTopic = ''
      activeFilter = wasOnlyThisStatus ? 'ALL' : st
      renderFilteredList()
      dutiesSection.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
    }
    countButtons.push(btn)
    ;(isActionable ? priorityCluster : calmCluster).append(btn)
  }
  countsGrid.append(priorityCluster, calmCluster)

  const distBar = elClass('div', 'status-dist-bar')
  distBar.setAttribute('aria-hidden', 'true')
  for (const st of STATUS_ORDER) {
    if (counts[st] <= 0) continue
    const seg = elClass('span', `status-dist-seg ${st}`)
    seg.style.flexGrow = String(counts[st])
    distBar.append(seg)
  }

  const exportDock = exportControls(report, current, printAll)
  const overviewPanel = elClass(
    'section',
    'res-section res-overview',
    resultsHero,
    elClass('div', 'overview-panel', countsGrid, ...(distBar.children.length ? [distBar] : [])),
    exportDock,
    elClass('p', 'overview-disclaimer', report.disclaimer),
  )
  overviewPanel.dataset.section = 'overview'
  shell.append(overviewPanel)

  // =========================================================================
  // 2. ATTENTION SECTION (SC01, UNKNOWN, Context Callouts, Scope Details)
  // =========================================================================
  const attentionItems: HTMLElement[] = []

  const sc01 = findings.find(f => f.id === 'SC01' && (f.status === 'REVIEW' || f.status === 'GAP'))
  if (sc01) {
    attentionItems.push(
      elClass(
        'article',
        'warning-card',
        el('h2', `${UI_COPY.results.urgentCardHeading} (${sc01.id})`),
        el('p', annotateText(sc01.action)),
        el('p', annotateText(sc01.note)),
        button(UI_COPY.results.urgentCardBtn, () => jumpToRule('SC01'), 'btn-sm'),
      ),
    )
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
          el('h3', q.title),
          el('p', annotateText(q.help)),
          elClass('p', 'unknown-affected', el('strong', `${UI_COPY.results.unknownAffectedPrefix} `), affected.map(f => f.id).join(', ')),
          button(UI_COPY.results.unknownFixBtn, () => edit(q.id), 'btn-sm'),
        ),
      )
    }
    attentionItems.push(
      elClass('div', 'unknown-block', el('h3', UI_COPY.results.unknownHeading(counts.UNKNOWN)), unknownGrid),
    )
  }

  const callouts = elClass('div', 'callout-stack')
  if (stage !== 'LIVE') {
    callouts.append(elClass('div', 'context-callout is-caution', el('p', annotateText(guidance.preBetaSanctionNote))))
  }
  const roleNote = guidance.smallTeamRoleNote
  if (roleNote.appliesToEntities.includes(report.entityKind)) {
    callouts.append(elClass('div', 'context-callout', el('p', annotateText(roleNote.body))))
  }
  if (report.edition === 'core') {
    callouts.append(elClass('div', 'context-callout', el('p', profiles.core.disclosure)))
  }
  if (counts.NA === findings.length) {
    callouts.append(elClass('div', 'context-callout is-caution', el('p', UI_COPY.results.emptyNaNote)))
  }
  if (callouts.childElementCount) attentionItems.push(callouts)

  const scopeDetails = details(
    UI_COPY.results.scopeDetailsSummary,
    el('h3', UI_COPY.results.scopeProfileHeading),
    el('ul', ...report.profile.map(s => el('li', s))),
    el('h3', UI_COPY.results.scopeExcludedHeading),
    el('ul', ...guidance.excludedFromPhase1.map(s => el('li', s))),
  )
  scopeDetails.className = 'scope-details-box'
  attentionItems.push(scopeDetails)

  const attentionSection = elClass(
    'section',
    'res-section res-attention',
    ...(attentionItems.length > 1 ? [elClass('h2', 'res-heading', UI_COPY.results.attentionHeading)] : []),
    ...attentionItems,
  )
  attentionSection.dataset.section = 'attention'
  shell.append(attentionSection)

  // =========================================================================
  // 3. TOP 3 PRIORITIES (CSS SUBGRID -> 0.0px ALIGNED "Phụ trách:" HAIRLINES)
  // =========================================================================
  if (firstThree.length) {
    const priorityGrid = elClass('div', 'priority-grid')
    firstThree.forEach((id, idx) => {
      const f = findings.find(item => item.id === id)!
      const pCard = elClass(
        'article',
        'priority-card',
        elClass('div', 'priority-top', elClass('span', 'priority-rank', UI_COPY.results.priorityRank(idx)), statusBadge(f.status)),
        elClass('h3', 'priority-title', f.title),
        elClass('p', 'priority-body', annotateText(f.action)),
        elClass('div', 'priority-owner', el('strong', `${UI_COPY.results.priorityOwnerLabel} `), el('span', f.owner)),
        elClass('div', 'priority-foot', button(UI_COPY.results.priorityDetailBtn, () => jumpToRule(id), 'btn-sm btn-jump-rule')),
      )
      pCard.dataset.priorityRule = id
      priorityGrid.append(pCard)
    })

    const prioritySection = elClass(
      'section',
      'res-section res-priorities',
      elClass('h2', 'res-heading', guidance.priorityHeadings[stage]),
      elClass('p', 'res-sub', UI_COPY.results.prioritiesNote),
      priorityGrid,
    )
    prioritySection.dataset.section = 'priorities'
    shell.append(prioritySection)
  }

  // =========================================================================
  // 4. EXPANDABLE DUTY LIST (DEFAULT ACTIONABLE + RECONCILED FILTER CHIPS)
  // =========================================================================
  const chipSpecs: { id: DutyChipFilter; label: string; count: number }[] = [
    { id: 'ACTIONABLE', label: UI_COPY.results.filterActionable, count: open.length },
    { id: 'OK', label: splitStatusLabel(policy.statusLabels.OK).main, count: counts.OK },
    { id: 'EXEMPT', label: splitStatusLabel(policy.statusLabels.EXEMPT).main, count: counts.EXEMPT },
    { id: 'NA', label: policy.statusLabels.NA, count: counts.NA },
    { id: 'ALL', label: UI_COPY.results.filterAll, count: findings.length },
  ]

  const chipBar = elClass('div', 'duty-tab-rail')
  chipBar.setAttribute('role', 'tablist')
  chipBar.setAttribute('aria-label', UI_COPY.results.filterStatusLabel)

  for (const spec of chipSpecs) {
    const btn = elClass(
      'button',
      `duty-tab${spec.count === 0 ? ' is-empty' : ''}`,
      elClass('span', 'duty-tab-label', spec.label),
      elClass('span', 'duty-tab-count', String(spec.count)),
    ) as HTMLButtonElement
    btn.type = 'button'
    btn.setAttribute('role', 'tab')
    btn.dataset.filterChip = spec.id
    btn.onclick = () => {
      activeFilter = spec.id
      renderFilteredList()
    }
    chipButtons.push({ id: spec.id, btn })
    chipBar.append(btn)
  }

  const toggleExpandLabel = el('span', UI_COPY.results.expandAllBtn)
  const toggleExpandIcon = elClass('span', 'toggle-expand-icon', svgIcon('expand', 'icon icon-xs'))
  const toggleExpandBtn = elClass('button', 'btn-toggle-expand', toggleExpandIcon, toggleExpandLabel) as HTMLButtonElement
  toggleExpandBtn.type = 'button'
  toggleExpandBtn.onclick = () => {
    allExpanded = !allExpanded
    toggleExpandLabel.textContent = allExpanded ? UI_COPY.results.collapseAllBtn : UI_COPY.results.expandAllBtn
    toggleExpandIcon.replaceChildren(svgIcon(allExpanded ? 'collapse' : 'expand', 'icon icon-xs'))
    for (const d of cardsContainer.querySelectorAll<HTMLDetailsElement>('details.rule-card')) d.open = allExpanded
  }

  renderFilteredList()

  const toolbar = elClass(
    'div',
    'criteria-toolbar',
    chipBar,
    elClass(
      'div',
      'criteria-controls-row',
      elClass(
        'div',
        'filter-controls',
        topicDropdown,
        activeKpiPill,
        clearFilterBtn,
      ),
      elClass('div', 'bulk-controls', toggleExpandBtn),
    ),
  )

  const dutiesHeader = elClass(
    'div',
    'duties-header',
    elClass('h2', 'res-heading', UI_COPY.results.detailsHeading),
    countStatus,
  )

  const dutiesSection = elClass(
    'section',
    'res-section res-duties',
    dutiesHeader,
    toolbar,
    cardsContainer,
  )
  dutiesSection.dataset.section = 'duties'
  shell.append(dutiesSection)

  raf(() => {
    tagReveal(shell)
    observeReveal(shell)
    runCountUp()
  })

  return shell
}
