import { guidance, policy, profiles } from '../gate'
import { dossierLabel } from '../guidance'
import { openFindings } from '../report'
import { question } from '../session'
import type { OperationalProfile } from '../operational-profile'
import type { Finding, Report, Status } from '../types'
import { UI_COPY } from './copy'
import { buildReviewHandoffPayload, copyPlainText } from './about-contact'
import { formatPlainAction, formatPlainNote, formatPlainTitle, formatPlainWhy, normalizeSearchText } from './display-text'
import { button, details, el, elClass, scrollBehavior, source, statusBadge, svgIcon, animateCount, observeReveal, tagReveal, prefersReducedMotion, raf, type IconName } from './dom'
import { exportControls } from './export'
import { annotateText } from './glossary'
import { factStrong, pageHero } from './pages/shared'
import { getQuestionDisplayTitle, getQuestionShortLabel } from './question-ui'

export interface EditQuestionOptions {
  fromResults?: boolean
  returnRuleId?: string
}

export interface ResultsOptions {
  readOnly?: boolean
  onStartAnother?: () => void
  onOpenSummary?: () => void
  operationalProfile?: OperationalProfile
}

export function buildPriorityBrief(report: Report): string {
  const entityLabel = guidance.entityLabels[report.entityKind]
  const stageLabel = guidance.stageLabels[report.stage]
  const lines = [
    `[Tuân thủ số · ${report.release}] Tóm tắt việc ưu tiên`,
    `${UI_COPY.results.scopeLabel}: ${UI_COPY.results.scopeValue} · ${entityLabel} · ${stageLabel}`,
    '',
  ]
  report.firstThree.forEach((id, idx) => {
    const f = report.findings.find(item => item.id === id)
    if (!f) return
    lines.push(`${idx + 1}. [${f.id}] ${formatPlainTitle(f.title)}`)
    lines.push(`   Việc cần làm: ${formatPlainAction(f.action)}`)
    lines.push(`   Phụ trách: ${f.owner}`)
  })
  lines.push('')
  lines.push('Lưu ý: Tự rà soát nội bộ (không chấm điểm %, không thay thế tư vấn pháp lý).')
  return lines.join('\n')
}

const STATUS_ORDER: Status[] = ['GAP', 'REVIEW', 'UNKNOWN', 'OK', 'EXEMPT', 'NA']
const ACTIONABLE_STATUSES: Status[] = ['GAP', 'REVIEW', 'UNKNOWN']

type DutyChipFilter = 'ACTIONABLE' | 'OK' | 'EXEMPT' | 'NA' | 'ALL' | 'GAP' | 'REVIEW' | 'UNKNOWN'

function splitStatusLabel(fullLabel: string): { main: string; sub: string } {
  const match = /^(.+?)\s*\((.+)\)$/.exec(fullLabel)
  if (match) return { main: match[1].trim(), sub: match[2].trim() }
  return { main: fullLabel, sub: '' }
}

function actionSummaryText(f: Finding) {
  let text: string
  if (f.status === 'OK') text = `${UI_COPY.results.ruleKeepEvidencePrefix} ${f.evidence}`
  else if (f.status === 'NA' || f.status === 'EXEMPT') text = formatPlainWhy(f, id => question(id).title)
  else if (f.status === 'UNKNOWN') {
    const missingShort = f.trace.missing.map(id => getQuestionShortLabel(id, question(id).title)).filter(Boolean)
    text = missingShort.length ? `Còn câu chưa rõ: ${missingShort.join(', ')}` : formatPlainAction(f.action)
  } else {
    text = formatPlainAction(f.action)
  }
  return text.replace(/\.+$/, '')
}

function renderActionBlock(f: Finding) {
  const plainAction = formatPlainAction(f.action)
  const text = f.status === 'UNKNOWN' ? UI_COPY.results.ruleUnknownPrefix + plainAction : plainAction
  return el(
    'div',
    el('p', annotateText(text)),
    el('p', el('strong', `${UI_COPY.results.ruleOwner} `), f.owner),
    el('p', el('strong', `${UI_COPY.results.ruleEvidence} `), annotateText(f.evidence)),
  )
}

function renderCriterionCard(
  f: Finding,
  edit: (id: string, opts?: EditQuestionOptions) => void,
  expandedByDefault = false,
  readOnly = false,
) {
  const summaryTop = elClass(
    'div',
    'rule-summary-top',
    elClass('div', 'rule-badge-col', statusBadge(f.status)),
    elClass(
      'div',
      'rule-text-col',
      elClass('strong', 'rule-title', formatPlainTitle(f.title)),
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
    elClass('div', 'rule-section', el('h3', UI_COPY.results.ruleWhy), el('p', annotateText(formatPlainWhy(f, id => question(id).title)))),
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
    body.append(elClass('div', 'rule-section', el('h3', UI_COPY.results.ruleNote), el('p', annotateText(formatPlainNote(f.note)))))
  }

  const ids = f.trace.missing.length ? f.trace.missing : f.trace.decisive
  const footNodes: HTMLElement[] = []
  if (!readOnly) {
    const editDetails = details(
      UI_COPY.results.ruleEditSummary,
      ...ids.map(id => {
        const btn = elClass(
          'button',
          'link rule-edit-link',
          elClass('span', 'rule-edit-q', getQuestionDisplayTitle(id, question(id).title)),
          elClass('span', 'rule-edit-cta', UI_COPY.summary.editBtn),
        ) as HTMLButtonElement
        btn.type = 'button'
        btn.dataset.questionId = id
        btn.onclick = () => edit(id, { fromResults: true, returnRuleId: f.id })
        return btn
      }),
    )
    editDetails.className = 'rule-subdetails'
    footNodes.push(editDetails)
  }
  footNodes.push(elClass('span', 'rule-ref-code', `${UI_COPY.results.ruleCodePrefix}: ${f.id}`))
  body.append(elClass('div', 'rule-section rule-foot-meta', ...footNodes))

  const box = elClass('details', 'rule-card', summary, body)
  box.dataset.rule = f.id
  box.dataset.status = f.status
  box.open = expandedByDefault
  return box
}

function renderOperationalProfileCard(profile?: OperationalProfile): HTMLElement {
  const card = elClass('section', 'tf-op-profile')
  card.setAttribute('aria-label', UI_COPY.results.opTitle)
  card.append(
    elClass('h2', 'tf-op-title', UI_COPY.results.opTitle),
    elClass('p', 'tf-op-note', UI_COPY.results.opNote),
  )
  if (!profile?.groups.length) {
    card.append(elClass('div', 'tf-op-tags', elClass('span', 'tf-op-tag', UI_COPY.results.opEmpty)))
    return card
  }
  const groups = elClass('div', 'tf-op-groups')
  for (const group of profile.groups) {
    groups.append(
      elClass(
        'div',
        'tf-op-group',
        elClass('span', 'tf-op-group-label', group.label),
        elClass(
          'div',
          'tf-op-tags',
          ...group.items.map(item => elClass('span', 'tf-op-tag', item)),
        ),
      ),
    )
  }
  card.append(groups)
  return card
}

export function results(
  report: Report,
  edit: (id: string, opts?: EditQuestionOptions) => void,
  current: () => boolean,
  initialRuleId?: string | null,
  opts?: ResultsOptions,
) {
  const readOnly = Boolean(opts?.readOnly)
  const operationalProfile = opts?.operationalProfile
  const { findings, counts, firstThree, stage } = report
  const created = new Date(report.generatedAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })

  const byTopic = new Map(policy.rules.map(r => [r.id, r.topic]))
  const open = openFindings(findings)
  // Present confirmed GAP and REVIEW rows before UNKNOWN so SME users see concrete gaps immediately.
  const openForList = [...open].sort((a, b) =>
    ACTIONABLE_STATUSES.indexOf(a.status) - ACTIONABLE_STATUSES.indexOf(b.status) ||
    a.priority - b.priority ||
    (a.id < b.id ? -1 : 1),
  )
  const ordered = [...openForList, ...findings.filter(f => !open.includes(f))]

  const shell = elClass('div', 'results-shell')

  const countUpTimers: number[] = []
  const countUpCancels: (() => void)[] = []
  const settleCounts = () => {
    while (countUpTimers.length) window.clearTimeout(countUpTimers.pop())
    while (countUpCancels.length) countUpCancels.pop()?.()
    shell.querySelectorAll<HTMLElement>('.count-card-val').forEach(node => {
      const t = Number(node.dataset.target ?? node.textContent ?? 0)
      if (Number.isFinite(t)) node.textContent = String(t)
    })
  }

  const runCountUp = () => {
    const isPrint = typeof window.matchMedia === 'function' && window.matchMedia('print').matches
    if (prefersReducedMotion() || isPrint) {
      settleCounts()
      return
    }
    shell.querySelectorAll<HTMLElement>('.count-card-val').forEach((node, i) => {
      const t = Number(node.dataset.target ?? 0)
      if (!Number.isFinite(t)) return
      node.style.transition = 'none'
      const tid = window.setTimeout(() => {
        countUpCancels.push(animateCount(node, t))
      }, i * 40)
      countUpTimers.push(tid)
    })
  }

  const defaultFilter: DutyChipFilter = open.length > 0 ? 'ACTIONABLE' : 'ALL'
  const populatedActionableKinds = ACTIONABLE_STATUSES.filter(st => counts[st] > 0).length
  let activeFilter: DutyChipFilter = defaultFilter
  let activeTopic = ''
  let searchQuery = ''
  let topicMenuOpen = false
  let allExpanded = false

  const searchIndex = new Map<string, string>()
  for (const f of findings) {
    const citeText = f.cites.map(c => `${policy.sources[c.source]?.title ?? ''} ${c.pin}`).join(' ')
    const plainWhy = formatPlainWhy(f, id => question(id).title)
    searchIndex.set(
      f.id,
      normalizeSearchText([f.id, f.title, f.action, f.why, plainWhy, f.evidence, f.owner, f.note, citeText].filter(Boolean).join(' ')),
    )
  }

  const countButtons: HTMLButtonElement[] = []
  const chipButtons: { id: DutyChipFilter; btn: HTMLButtonElement }[] = []
  const subFilterButtons: { id: DutyChipFilter; btn: HTMLButtonElement }[] = []
  const cardsContainer = elClass('div', 'criteria-list')
  cardsContainer.dataset.cards = ''
  const countStatus = elClass('p', 'criteria-count-status')
  countStatus.setAttribute('role', 'status')

  // Instant 100% RAM Search (no <form> tag)
  const searchInput = el('input') as HTMLInputElement
  searchInput.type = 'search'
  searchInput.id = 'results-search'
  searchInput.className = 'search-input'
  searchInput.autocomplete = 'off'
  searchInput.placeholder = UI_COPY.results.searchPlaceholder
  searchInput.setAttribute('aria-label', UI_COPY.results.searchAria)

  const searchClearBtn = elClass('button', 'search-clear-btn', svgIcon('close', 'icon icon-xs')) as HTMLButtonElement
  searchClearBtn.type = 'button'
  searchClearBtn.setAttribute('aria-label', UI_COPY.results.searchClearAria)
  searchClearBtn.hidden = true

  const searchKbd = elClass('kbd', 'search-kbd', '/')
  searchKbd.setAttribute('aria-hidden', 'true')

  function setSearchQuery(next: string) {
    searchQuery = next
    if (searchInput.value !== next) searchInput.value = next
    const hasText = Boolean(next.trim())
    searchClearBtn.hidden = !hasText
    searchKbd.hidden = hasText
    renderFilteredList(undefined, true)
  }

  searchInput.addEventListener('input', () => {
    setSearchQuery(searchInput.value)
  })
  searchInput.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (searchInput.value) {
        e.preventDefault()
        setSearchQuery('')
      } else {
        searchInput.blur?.()
      }
    }
  })
  searchClearBtn.onclick = () => {
    setSearchQuery('')
    searchInput.focus()
  }

  const searchField = elClass(
    'div',
    'search-field',
    svgIcon('search', 'icon icon-xs search-field-icon'),
    searchInput,
    searchKbd,
    searchClearBtn,
  )
  searchField.setAttribute('role', 'search')

  // Editorial Topic Dropdown
  const topicValSpan = elClass('span', 'ed-select-val', UI_COPY.results.filterAllOption)
  const topicTrigger = elClass(
    'button',
    'ed-select-trigger',
    elClass('span', 'ed-select-prefix', UI_COPY.results.filterTopicLabel),
    topicValSpan,
    svgIcon('chevron-down', 'icon ed-select-chev'),
  ) as HTMLButtonElement
  topicTrigger.id = 'results-topic-trigger'
  topicTrigger.type = 'button'
  topicTrigger.setAttribute('aria-haspopup', 'listbox')
  topicTrigger.setAttribute('aria-expanded', 'false')

  const topicMenu = elClass('div', 'ed-select-menu')
  topicMenu.id = 'results-topic-menu'
  topicMenu.setAttribute('role', 'listbox')
  topicMenu.setAttribute('aria-labelledby', topicTrigger.id)
  topicMenu.hidden = true
  topicTrigger.setAttribute('aria-controls', topicMenu.id)

  const topicDropdown = elClass('div', 'ed-select', topicTrigger, topicMenu)

  function setTopicMenuOpen(next: boolean) {
    topicMenuOpen = next
    topicMenu.hidden = !next
    if (next) {
      const rect = topicTrigger.getBoundingClientRect()
      const spaceBelow = window.innerHeight - rect.bottom
      const spaceAbove = rect.top
      const upward = spaceBelow < 260 && spaceAbove > spaceBelow
      topicMenu.classList.toggle('is-upward', upward)
      const avail = (upward ? spaceAbove : spaceBelow) - 18
      topicMenu.style.maxHeight = `${Math.max(180, Math.min(360, Math.floor(avail)))}px`
    } else {
      topicMenu.classList.remove('is-upward')
      topicMenu.style.maxHeight = ''
    }
    topicTrigger.classList.toggle('is-open', next)
    topicTrigger.setAttribute('aria-expanded', String(next))
  }

  topicTrigger.onclick = e => {
    e.stopPropagation()
    setTopicMenuOpen(!topicMenuOpen)
  }

  topicTrigger.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!topicMenuOpen) setTopicMenuOpen(true)
      const opts = [...topicMenu.querySelectorAll<HTMLButtonElement>('[role="option"]')]
      if (!opts.length) return
      const target = e.key === 'ArrowDown' ? opts[0] : opts[opts.length - 1]
      target.focus()
    }
  })

  topicMenu.addEventListener('keydown', e => {
    const opts = [...topicMenu.querySelectorAll<HTMLButtonElement>('[role="option"]')]
    if (!opts.length) return
    const idx = opts.indexOf(document.activeElement as HTMLButtonElement)
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      opts[(idx + 1) % opts.length].focus()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      opts[(idx - 1 + opts.length) % opts.length].focus()
    } else if (e.key === 'Home') {
      e.preventDefault()
      opts[0].focus()
    } else if (e.key === 'End') {
      e.preventDefault()
      opts[opts.length - 1].focus()
    } else if (e.key === 'Tab') {
      setTopicMenuOpen(false)
    }
  })

  const docAc = new AbortController()
  document.addEventListener('click', e => {
    if (!topicDropdown.isConnected) {
      docAc.abort()
      return
    }
    if (topicMenuOpen && !topicDropdown.contains(e.target as Node)) setTopicMenuOpen(false)
  }, { signal: docAc.signal })
  document.addEventListener('keydown', e => {
    if (!topicDropdown.isConnected) {
      docAc.abort()
      return
    }
    if (e.key === 'Escape' && topicMenuOpen) {
      setTopicMenuOpen(false)
      topicTrigger.focus()
      return
    }
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const activeEl = document.activeElement as HTMLElement | null
      const tag = activeEl?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || activeEl?.isContentEditable) return
      e.preventDefault()
      searchInput.focus()
      searchInput.select?.()
    }
  }, { signal: docAc.signal })

  const printState: { closedDetails: HTMLDetailsElement[]; hiddenUnknowns: HTMLElement[] } = {
    closedDetails: [],
    hiddenUnknowns: [],
  }
  window.addEventListener('beforeprint', () => {
    if (!shell.isConnected) {
      docAc.abort()
      return
    }
    settleCounts()
    printState.closedDetails = []
    printState.hiddenUnknowns = []
    for (const d of shell.querySelectorAll<HTMLDetailsElement>('details')) {
      if (!d.open) {
        printState.closedDetails.push(d)
        d.open = true
      }
    }
    for (const u of shell.querySelectorAll<HTMLElement>('.unknown-card[hidden]')) {
      printState.hiddenUnknowns.push(u)
      u.hidden = false
    }
  }, { signal: docAc.signal })
  window.addEventListener('afterprint', () => {
    for (const d of printState.closedDetails) d.open = false
    for (const u of printState.hiddenUnknowns) u.hidden = true
    printState.closedDetails = []
    printState.hiddenUnknowns = []
  }, { signal: docAc.signal })

  const subFilterBar = elClass('div', 'actionable-subfilter')
  subFilterBar.setAttribute('role', 'group')
  subFilterBar.setAttribute('aria-label', UI_COPY.results.subFilterAria)
  subFilterBar.hidden = true

  const subFilterSpecs: { id: DutyChipFilter; label: string; count: number; statusClass: string }[] = [
    { id: 'ACTIONABLE', label: UI_COPY.results.subFilterAllActionable, count: open.length, statusClass: 'st-ALL' },
    { id: 'GAP', label: UI_COPY.results.subFilterGap, count: counts.GAP, statusClass: 'st-GAP' },
    { id: 'REVIEW', label: UI_COPY.results.subFilterReview, count: counts.REVIEW, statusClass: 'st-REVIEW' },
    { id: 'UNKNOWN', label: UI_COPY.results.subFilterUnknown, count: counts.UNKNOWN, statusClass: 'st-UNKNOWN' },
  ]

  for (const spec of subFilterSpecs) {
    if (spec.id !== 'ACTIONABLE' && spec.count === 0) continue
    const btn = elClass(
      'button',
      `actionable-sub-btn ${spec.statusClass}`,
      elClass('span', 'actionable-sub-label', spec.label),
      elClass('span', 'actionable-sub-count', String(spec.count)),
    ) as HTMLButtonElement
    btn.type = 'button'
    btn.dataset.subFilter = spec.id
    btn.setAttribute('aria-pressed', 'false')
    btn.onclick = () => {
      activeFilter = spec.id
      renderFilteredList()
    }
    subFilterButtons.push({ id: spec.id, btn })
    subFilterBar.append(btn)
  }

  const clearFilterBtn = button(UI_COPY.results.clearFilterBtn, () => {
    activeTopic = ''
    searchQuery = ''
    searchInput.value = ''
    searchClearBtn.hidden = true
    searchKbd.hidden = false
    activeFilter = defaultFilter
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

  function matchesSearchOnly(f: Finding): boolean {
    const q = normalizeSearchText(searchQuery)
    if (!q) return true
    const hay = searchIndex.get(f.id) ?? ''
    return q.split(/\s+/).every(tok => hay.includes(tok))
  }

  function matchesFilter(f: Finding): boolean {
    if (activeTopic && byTopic.get(f.id) !== activeTopic) return false
    if (!matchesSearchOnly(f)) return false
    return matchesStatusOnly(f)
  }

  function renderTopicOptions() {
    const entries: [string, string][] = [['', UI_COPY.results.filterAllOption], ...Object.entries(UI_COPY.results.topics)]
    topicMenu.replaceChildren(
      ...entries.map(([id, label]) => {
        const count = ordered.filter(f => matchesStatusOnly(f) && matchesSearchOnly(f) && (!id || byTopic.get(f.id) === id)).length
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

  let syncDutyTabIndicator = (_snap = false) => {}

  function syncFilterIndicators() {
    const isActionableActive = activeFilter === 'ACTIONABLE' || activeFilter === 'GAP' || activeFilter === 'REVIEW' || activeFilter === 'UNKNOWN'
    for (const btn of countButtons) {
      const isActive = activeFilter === btn.dataset.statusCard
      btn.classList.toggle('is-active', isActive)
      btn.setAttribute('aria-pressed', String(isActive))
      const cue = btn.querySelector<HTMLElement>('.count-card-cue')
      if (cue) {
        if (isActive) cue.replaceChildren(el('span', 'Đang lọc'))
        else cue.replaceChildren(svgIcon('arrow-right', 'icon icon-xs'))
      }
    }
    for (const chip of chipButtons) {
      const isActive = chip.id === 'ACTIONABLE' ? isActionableActive : activeFilter === chip.id
      chip.btn.classList.toggle('is-active', isActive)
      chip.btn.setAttribute('aria-pressed', String(isActive))
    }
    syncDutyTabIndicator()
    subFilterBar.hidden = !(isActionableActive && (populatedActionableKinds >= 2 || activeFilter !== 'ACTIONABLE'))
    for (const sub of subFilterButtons) {
      const isActive = activeFilter === sub.id
      sub.btn.classList.toggle('is-active', isActive)
      sub.btn.setAttribute('aria-pressed', String(isActive))
    }
    clearFilterBtn.hidden = !activeTopic && !searchQuery.trim() && activeFilter === defaultFilter
    renderTopicOptions()
  }

  let toggleExpandBtn: HTMLButtonElement | null = null
  let toggleExpandLabel: HTMLElement | null = null

  function syncExpandAllState() {
    if (!toggleExpandBtn || !toggleExpandLabel) return
    const cards = [...cardsContainer.querySelectorAll<HTMLDetailsElement>('details.rule-card')]
    if (!cards.length) {
      allExpanded = false
      toggleExpandBtn.disabled = true
      toggleExpandBtn.classList.remove('is-expanded')
      toggleExpandLabel.textContent = UI_COPY.results.expandAllBtn
      return
    }
    toggleExpandBtn.disabled = false
    allExpanded = cards.every(d => d.open)
    toggleExpandBtn.classList.toggle('is-expanded', allExpanded)
    toggleExpandLabel.textContent = allExpanded ? UI_COPY.results.collapseAllBtn : UI_COPY.results.expandAllBtn
  }

  function renderFilteredList(openRuleId?: string, instant = false) {
    syncFilterIndicators()
    cardsContainer.classList.toggle('is-instant-filter', instant)
    if (!instant && !prefersReducedMotion()) {
      cardsContainer.classList.remove('is-list-settling')
      raf(() => cardsContainer.classList.add('is-list-settling'))
    } else {
      cardsContainer.classList.remove('is-list-settling')
    }
    const shown = ordered.filter(matchesFilter)
    if (toggleExpandBtn) toggleExpandBtn.disabled = shown.length === 0
    const trimmedQuery = searchQuery.trim()
    const allSearchMatches = trimmedQuery ? ordered.filter(matchesSearchOnly).length : 0
    const hasOtherMatches = Boolean(trimmedQuery && !shown.length && allSearchMatches > 0 && (activeFilter !== 'ALL' || activeTopic))
    const emptyMsg = hasOtherMatches
      ? UI_COPY.results.emptySearchInFilter(trimmedQuery, allSearchMatches)
      : trimmedQuery ? UI_COPY.results.emptySearch(trimmedQuery) : UI_COPY.results.emptyFilter

    countStatus.textContent = shown.length
      ? UI_COPY.results.shownCount(shown.length, findings.length)
      : UI_COPY.results.shownEmpty(findings.length)
    if (!shown.length) {
      const actions: HTMLElement[] = []
      if (hasOtherMatches) {
        actions.push(button(UI_COPY.results.showAllMatchesBtn(allSearchMatches), () => {
          activeTopic = ''
          activeFilter = 'ALL'
          renderFilteredList()
        }, 'btn-sm primary'))
      } else if (trimmedQuery) {
        actions.push(button(UI_COPY.results.clearSearchBtn, () => {
          setSearchQuery('')
          searchInput.focus()
        }, 'btn-sm'))
      }
      if (!hasOtherMatches && (activeFilter !== 'ALL' || activeTopic)) {
        actions.push(button(UI_COPY.results.showAllBtn, () => {
          activeTopic = ''
          activeFilter = 'ALL'
          searchQuery = ''
          searchInput.value = ''
          searchClearBtn.hidden = true
          searchKbd.hidden = false
          renderFilteredList()
        }, 'btn-sm btn-ghost'))
      }
      cardsContainer.replaceChildren(
        elClass(
          'div',
          'criteria-empty-state',
          el('p', emptyMsg),
          ...(actions.length ? [elClass('div', 'criteria-empty-actions', ...actions)] : []),
        ),
      )
      syncExpandAllState()
      return
    }
    const cards = shown.map(f => {
      const card = renderCriterionCard(f, edit, allExpanded || openRuleId === f.id, readOnly)
      card.addEventListener('toggle', syncExpandAllState)
      return card
    })
    cardsContainer.replaceChildren(...cards)
    syncExpandAllState()
  }

  function jumpToRule(ruleId: string) {
    let target = cardsContainer.querySelector<HTMLDetailsElement>(`[data-rule="${ruleId}"]`)
    if (!target) {
      activeTopic = ''
      searchQuery = ''
      searchInput.value = ''
      searchClearBtn.hidden = true
      searchKbd.hidden = false
      activeFilter = 'ALL'
      renderFilteredList(ruleId)
      target = cardsContainer.querySelector<HTMLDetailsElement>(`[data-rule="${ruleId}"]`)
    }
    if (!target) return
    target.open = true
    target.classList.remove('is-highlighted')
    raf(() => target?.classList.add('is-highlighted'))
    target.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
    const summaryEl = target.querySelector('summary')
    summaryEl?.focus({ preventScroll: true })
    window.setTimeout(() => target?.classList.remove('is-highlighted'), 1600)
  }

  function printAll() {
    // Always export/print the full set of findings regardless of active UI filter.
    settleCounts()
    const snapshot = shell.cloneNode(true) as HTMLElement
    for (const c of snapshot.querySelectorAll('.count-card.is-active')) c.classList.remove('is-active')
    const cards = snapshot.querySelector('[data-cards]')!
    cards.replaceChildren(...ordered.map(f => renderCriterionCard(f, edit, true, readOnly)))
    for (const d of snapshot.querySelectorAll('details')) d.open = true
    for (const u of snapshot.querySelectorAll<HTMLElement>('.unknown-card[hidden]')) u.hidden = false
    shell.replaceWith(snapshot)
    try { window.print() } finally { snapshot.replaceWith(shell) }
  }

  // =========================================================================
  // 1. UNIFIED PAGE HERO + 6 UNIFORM-BASELINE VIVID KPI TILES + EXPORT DOCK
  // =========================================================================
  const editTopBtn = button(
    UI_COPY.results.editBtn,
    opts?.onOpenSummary ? opts.onOpenSummary : () => edit('S01', { fromResults: true }),
    'btn-sm',
  )

  const resultsHero = pageHero({
    meta: `Phát hành ${report.release} · ${created} (giờ Việt\u00A0Nam)`,
    title: UI_COPY.results.title,
    lead: UI_COPY.results.lead,
    actions: readOnly ? [] : [editTopBtn],
    facts: [
      { label: UI_COPY.results.scopeLabel, icon: 'shield', value: [factStrong(UI_COPY.results.scopeValue)] },
      { label: 'Đơn vị', icon: 'ACCOUNT', value: [factStrong(guidance.entityLabels[report.entityKind]), ' · ', guidance.stageLabels[stage]] },
      { label: 'Đối chiếu', icon: 'scale', value: [factStrong(`${findings.length} nghĩa vụ`), ' thuộc 9 chuyên đề'] },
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
      `count-card ${st}${hasItems ? ' has-items' : ''}${isZero ? ' is-zero' : ' has-count'}`,
      elClass('span', 'count-card-head', svgIcon(`status-${st}` as IconName, 'icon status-icon'), headLabel),
      elClass(
        'span',
        'count-card-foot',
        (() => {
          const v = elClass('span', 'count-card-val', String(val))
          v.dataset.target = String(val)
          return v
        })(),
        elClass('span', 'count-card-cue', svgIcon('arrow-right', 'icon icon-xs')),
      ),
    ) as HTMLButtonElement
    btn.type = 'button'
    btn.disabled = isZero
    btn.dataset.statusCard = st
    btn.setAttribute('aria-pressed', 'false')
    btn.setAttribute('aria-label', isZero ? `${labelText}: 0 mục` : `Lọc danh sách theo ${labelText}: ${val} mục`)
    btn.onclick = () => {
      if (isZero) return
      const wasOnlyThisStatus = activeFilter === st && !activeTopic && !searchQuery.trim()
      activeTopic = ''
      activeFilter = wasOnlyThisStatus ? defaultFilter : st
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

  const sc01 = findings.find(f => f.id === 'SC01' && (f.status === 'REVIEW' || f.status === 'GAP'))
  const sc01Card = sc01
    ? elClass(
        'article',
        'warning-card',
        el('h2', UI_COPY.results.urgentCardHeading),
        el('p', annotateText(sc01.action)),
        elClass('p', 'warning-card-note', annotateText(formatPlainNote(sc01.note))),
        elClass(
          'div',
          'warning-card-foot',
          button(UI_COPY.results.urgentCardBtn, () => jumpToRule('SC01'), 'btn-sm'),
          elClass('span', 'rule-ref-code', `${UI_COPY.results.ruleCodePrefix}: ${sc01.id}`),
        ),
      )
    : null

  const exportDock = exportControls(report, current, printAll, operationalProfile)
  const overviewPanel = elClass(
    'section',
    'res-section res-overview',
    resultsHero,
    renderOperationalProfileCard(operationalProfile),
    ...(sc01Card ? [sc01Card] : []),
    elClass('div', 'overview-panel', countsGrid, ...(distBar.children.length ? [distBar] : [])),
    exportDock,
    elClass('p', 'overview-disclaimer', report.disclaimer),
  )
  overviewPanel.dataset.section = 'overview'
  shell.append(overviewPanel)

  // =========================================================================
  // 2. ATTENTION SECTION (UNKNOWN, Context Callouts, Scope Details)
  // =========================================================================
  const attentionItems: HTMLElement[] = []

  if (counts.UNKNOWN > 0) {
    const unknownGrid = elClass('div', 'unknown-grid')
    const unknownCards: HTMLElement[] = []
    for (const q of policy.questions) {
      const affected = findings.filter(f => f.trace.missing.includes(q.id))
      if (!affected.length) continue
      const inlineCap = affected.length <= 4 ? affected.length : 3
      const previewAffected = affected.slice(0, inlineCap)
      const extraAffected = affected.slice(inlineCap)
      const affectedList = elClass(
        'ul',
        'unknown-affected-list',
        ...previewAffected.map(f => el('li', button(formatPlainTitle(f.title), () => jumpToRule(f.id), 'link unknown-duty-link'))),
      )
      const affectedBox = elClass(
        'div',
        'unknown-affected',
        elClass('p', 'unknown-affected-summary', el('strong', `${UI_COPY.results.unknownAffectedPrefix} `), `${affected.length} nghĩa vụ`),
        affectedList,
      )
      if (extraAffected.length) {
        const moreDetails = details(
          `Xem thêm ${extraAffected.length} nghĩa vụ khác`,
          elClass(
            'ul',
            'unknown-affected-list',
            ...extraAffected.map(f => el('li', button(formatPlainTitle(f.title), () => jumpToRule(f.id), 'link unknown-duty-link'))),
          ),
        )
        moreDetails.className = 'unknown-affected-more'
        affectedBox.append(moreDetails)
      }
      const card = elClass(
        'article',
        'unknown-card',
        el('h4', getQuestionDisplayTitle(q.id, q.title)),
        el('p', annotateText(q.help)),
        affectedBox,
        ...(readOnly ? [] : [button(UI_COPY.results.unknownFixBtn, () => edit(q.id, { fromResults: true, returnRuleId: affected[0]?.id }), 'btn-sm')]),
      )
      unknownCards.push(card)
      unknownGrid.append(card)
    }
    const visibleCardCap = unknownCards.length <= 5 ? unknownCards.length : 4
    for (let i = visibleCardCap; i < unknownCards.length; i++) unknownCards[i].hidden = true
    const unknownBlock = elClass('div', 'unknown-block', el('h3', UI_COPY.results.unknownHeading(unknownCards.length, counts.UNKNOWN)), unknownGrid)
    if (unknownCards.length > visibleCardCap) {
      let expanded = false
      const extraCount = unknownCards.length - visibleCardCap
      const moreBtn = button(`Xem thêm ${extraCount} câu chưa rõ`, () => {
        expanded = !expanded
        for (let i = visibleCardCap; i < unknownCards.length; i++) unknownCards[i].hidden = !expanded
        moreBtn.textContent = expanded ? 'Thu gọn danh sách câu chưa rõ' : `Xem thêm ${extraCount} câu chưa rõ`
        moreBtn.setAttribute('aria-expanded', String(expanded))
      }, 'btn-sm btn-ghost unknown-more-btn')
      moreBtn.setAttribute('aria-expanded', 'false')
      unknownBlock.append(moreBtn)
    }
    attentionItems.push(unknownBlock)
  }

  const callouts = elClass('div', 'callout-stack')
  const addCallout = (
    title: string,
    body: string | ReturnType<typeof annotateText>,
    tone?: 'caution' | 'ok',
  ) => {
    const cls = tone ? `context-callout is-${tone}` : 'context-callout'
    callouts.append(
      elClass('div', cls, elClass('h3', 'context-callout-title', title), el('p', body)),
    )
  }
  if (stage !== 'LIVE') {
    addCallout(UI_COPY.results.calloutTitles.preBetaSanction, annotateText(guidance.preBetaSanctionNote), 'caution')
  }
  const roleNote = guidance.smallTeamRoleNote
  if (roleNote.appliesToEntities.includes(report.entityKind)) {
    addCallout(roleNote.title, annotateText(roleNote.body))
  }
  if (report.edition === 'core') {
    addCallout(UI_COPY.results.calloutTitles.coreDisclosure, profiles.core.disclosure)
  }
  if (counts.NA === findings.length) {
    addCallout(UI_COPY.results.calloutTitles.emptyNa, UI_COPY.results.emptyNaNote, 'caution')
  } else if (open.length === 0) {
    addCallout(UI_COPY.results.calloutTitles.calmOk, UI_COPY.results.calmOkNote, 'ok')
  }
  if (callouts.childElementCount) attentionItems.push(callouts)

  const scopeDetails = details(
    UI_COPY.results.scopeDetailsSummary,
    el('h3', UI_COPY.results.scopeProfileHeading),
    el('ul', ...report.profile.map(s => el('li', s))),
    el('h3', UI_COPY.results.scopeBoundaryHeading),
    el('ul', ...UI_COPY.results.boundaryNotes.map(s => el('li', s))),
    el('h3', UI_COPY.results.scopeExcludedHeading),
    el('ul', ...guidance.excludedFromPhase1.map(s => el('li', s))),
  )
  scopeDetails.className = 'scope-details-box'
  attentionItems.push(scopeDetails)

  const hasOnlyScopeBox = attentionItems.length === 1 && attentionItems[0] === scopeDetails
  const attentionHeadingNode = hasOnlyScopeBox
    ? elClass('h2', 'sr-only', UI_COPY.results.attentionHeading)
    : elClass('h2', 'res-heading has-icon', svgIcon('alert', 'icon res-heading-icon is-attention-icon'), el('span', UI_COPY.results.attentionHeading))

  const attentionSection = elClass(
    'section',
    'res-section res-attention',
    ...(attentionHeadingNode ? [attentionHeadingNode] : []),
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
        elClass('h3', 'priority-title', formatPlainTitle(f.title)),
        elClass('p', 'priority-body', annotateText(formatPlainAction(f.action))),
        elClass('div', 'priority-owner', el('strong', `${UI_COPY.results.priorityOwnerLabel} `), el('span', f.owner)),
        elClass(
          'div',
          'priority-foot',
          button(UI_COPY.results.priorityDetailBtn, () => jumpToRule(id), 'btn-sm btn-jump-rule'),
          ...(!readOnly && f.status === 'UNKNOWN' && f.trace.missing.length
            ? [button('Trả lời câu còn thiếu', () => edit(f.trace.missing[0], { fromResults: true, returnRuleId: id }), 'btn-sm btn-unknown-fix')]
            : []),
        ),
      )
      pCard.dataset.priorityRule = id
      priorityGrid.append(pCard)
    })

    const briefStatus = elClass('span', 'res-brief-status')
    briefStatus.setAttribute('role', 'status')
    briefStatus.setAttribute('aria-live', 'polite')
    const copyBriefBtn = elClass(
      'button',
      'btn btn-sm res-copy-brief-btn',
      svgIcon('copy', 'icon icon-xs'),
      el('span', UI_COPY.results.copyPrioritiesBtn),
    ) as HTMLButtonElement
    copyBriefBtn.type = 'button'
    copyBriefBtn.onclick = async () => {
      const ok = await copyPlainText(buildPriorityBrief(report))
      briefStatus.textContent = ok ? UI_COPY.results.copiedPrioritiesStatus : UI_COPY.results.copyFailStatus
      copyBriefBtn.classList.toggle('is-copied', ok)
      if (ok) {
        const labelEl = copyBriefBtn.querySelector('span')
        if (labelEl) labelEl.textContent = UI_COPY.results.copiedPrioritiesBtn
        window.setTimeout(() => {
          copyBriefBtn.classList.remove('is-copied')
          if (labelEl) labelEl.textContent = UI_COPY.results.copyPrioritiesBtn
        }, 2500)
      }
    }

    const prioritySection = elClass(
      'section',
      'res-section res-priorities',
      elClass(
        'div',
        'priority-head-row',
        elClass(
          'div',
          'priority-head-copy',
          elClass('h2', 'res-heading has-icon', svgIcon('list-checks', 'icon res-heading-icon'), el('span', guidance.priorityHeadings[stage])),
          elClass('p', 'res-sub', UI_COPY.results.prioritiesNote),
        ),
        elClass('div', 'priority-head-actions', copyBriefBtn, briefStatus),
      ),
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

  const chipBar = elClass('div', 'duty-tab-rail has-indicator')
  chipBar.setAttribute('role', 'group')
  chipBar.setAttribute('aria-label', UI_COPY.results.filterStatusLabel)
  const dutyTabIndicator = elClass('span', 'duty-tab-indicator')
  dutyTabIndicator.setAttribute('aria-hidden', 'true')

  for (const spec of chipSpecs) {
    const isDisabled = spec.count === 0 && spec.id !== 'ALL'
    const btn = elClass(
      'button',
      `duty-tab${spec.count === 0 ? ' is-empty' : ''}`,
      elClass('span', 'duty-tab-label', spec.label),
      elClass('span', 'duty-tab-count', String(spec.count)),
    ) as HTMLButtonElement
    btn.type = 'button'
    btn.disabled = isDisabled
    btn.setAttribute('aria-pressed', 'false')
    btn.dataset.filterChip = spec.id
    btn.onclick = () => {
      if (isDisabled) return
      activeFilter = spec.id
      renderFilteredList()
    }
    chipButtons.push({ id: spec.id, btn })
    chipBar.append(btn)
  }
  chipBar.append(dutyTabIndicator)

  let dutyIndicatorMounted = false
  syncDutyTabIndicator = (snap = false) => {
    if (typeof window !== 'undefined' && window.innerWidth <= 640) {
      dutyTabIndicator.classList.remove('is-visible')
      return
    }
    const activeChip = chipButtons.find(c => c.btn.classList.contains('is-active'))?.btn
    const w = activeChip ? (activeChip.offsetWidth ?? 0) : 0
    if (!activeChip || w <= 0) {
      dutyTabIndicator.classList.remove('is-visible')
      return
    }
    const shouldSnap = snap || !dutyIndicatorMounted || prefersReducedMotion()
    if (shouldSnap) dutyTabIndicator.classList.add('is-snapping')
    dutyTabIndicator.style.transform = `translateX(${activeChip.offsetLeft ?? 0}px) scaleX(${w})`
    dutyTabIndicator.classList.add('is-visible')
    if (shouldSnap) {
      dutyIndicatorMounted = true
      raf(() => dutyTabIndicator.classList.remove('is-snapping'))
    }
  }

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => {
      if (!chipBar.isConnected) {
        ro.disconnect()
        return
      }
      syncDutyTabIndicator(true)
    })
    ro.observe(chipBar)
  }

  chipBar.addEventListener('keydown', e => {
    const tabs = chipButtons.map(c => c.btn).filter(b => !b.disabled)
    if (!tabs.length) return
    const idx = tabs.indexOf(document.activeElement as HTMLButtonElement)
    if (idx < 0) return
    let nextIdx = -1
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length
    else if (e.key === 'Home') nextIdx = 0
    else if (e.key === 'End') nextIdx = tabs.length - 1
    if (nextIdx >= 0) {
      e.preventDefault()
      tabs[nextIdx].focus()
      tabs[nextIdx].click()
    }
  })

  toggleExpandLabel = el('span', UI_COPY.results.expandAllBtn)
  const toggleExpandIcon = elClass(
    'span',
    'toggle-expand-icon',
    svgIcon('expand', 'icon icon-xs toggle-ic-expand'),
    svgIcon('collapse', 'icon icon-xs toggle-ic-collapse'),
  )
  toggleExpandBtn = elClass('button', 'btn-toggle-expand', toggleExpandIcon, toggleExpandLabel) as HTMLButtonElement
  toggleExpandBtn.type = 'button'
  toggleExpandBtn.onclick = () => {
    allExpanded = !allExpanded
    toggleExpandBtn?.classList.toggle('is-expanded', allExpanded)
    if (toggleExpandLabel) toggleExpandLabel.textContent = allExpanded ? UI_COPY.results.collapseAllBtn : UI_COPY.results.expandAllBtn
    for (const d of cardsContainer.querySelectorAll<HTMLDetailsElement>('details.rule-card')) d.open = allExpanded
  }

  renderFilteredList(undefined, true)

  const toolbar = elClass(
    'div',
    'criteria-toolbar',
    chipBar,
    subFilterBar,
    elClass(
      'div',
      'criteria-controls-row',
      elClass(
        'div',
        'filter-controls',
        searchField,
        topicDropdown,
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

  const bottomPdfBtn = elClass(
    'button',
    'btn btn-primary primary res-bottom-pdf-btn',
    svgIcon('download', 'icon icon-sm'),
    el('span', UI_COPY.results.bottomPdfBtn),
  ) as HTMLButtonElement
  bottomPdfBtn.type = 'button'
  bottomPdfBtn.onclick = () => {
    exportDock.querySelector<HTMLButtonElement>('.export-btn-primary')?.click()
  }

  const hasNextFlow = Boolean(!readOnly && opts?.onStartAnother)
  const bottomActionsList: HTMLElement[] = [bottomPdfBtn]
  if (hasNextFlow && opts?.onStartAnother) {
    const nextFlowBtn = button(UI_COPY.results.bottomNextFlowBtn, opts.onStartAnother, 'res-bottom-next-btn')
    bottomActionsList.push(nextFlowBtn)
  }

  const reviewFindings = findings.filter(f => f.status === 'REVIEW')
  const hasHandoff = reviewFindings.length > 0
  const handoffNodes: HTMLElement[] = []
  if (hasHandoff) {
    const handoff = buildReviewHandoffPayload(report)
    const handoffStatus = elClass('span', 'res-handoff-status')
    handoffStatus.setAttribute('role', 'status')
    handoffStatus.setAttribute('aria-live', 'polite')

    const mailtoBtn = el('a', svgIcon('mail', 'icon icon-sm'), el('span', UI_COPY.results.handoffMailtoBtn(reviewFindings.length)))
    mailtoBtn.className = 'btn res-handoff-mailto'
    mailtoBtn.href = handoff.href

    const copyHandoffBtn = elClass(
      'button',
      'btn btn-ghost res-handoff-copy',
      svgIcon('copy', 'icon icon-xs'),
      el('span', UI_COPY.results.handoffCopyBtn),
    ) as HTMLButtonElement
    copyHandoffBtn.type = 'button'
    copyHandoffBtn.onclick = async () => {
      const ok = await copyPlainText(handoff.copyText)
      handoffStatus.textContent = ok
        ? UI_COPY.results.handoffCopiedStatus(handoff.copyText.split('\n')[0] ?? '')
        : UI_COPY.results.copyFailStatus
      copyHandoffBtn.classList.toggle('is-copied', ok)
      if (ok) {
        const labelEl = copyHandoffBtn.querySelector('span')
        if (labelEl) labelEl.textContent = UI_COPY.results.handoffCopiedBtn
        window.setTimeout(() => {
          copyHandoffBtn.classList.remove('is-copied')
          if (labelEl) labelEl.textContent = UI_COPY.results.handoffCopyBtn
        }, 2500)
      }
    }

    handoffNodes.push(
      elClass(
        'div',
        'res-handoff-box',
        elClass('p', 'res-handoff-note', svgIcon('shield', 'icon icon-xs'), el('span', UI_COPY.results.handoffGuardrail)),
        elClass('div', 'res-handoff-actions', mailtoBtn, copyHandoffBtn, handoffStatus),
      ),
    )
  }

  const bottomBar = elClass(
    'section',
    'res-section res-bottom-bar',
    elClass(
      'div',
      'res-bottom-top',
      elClass(
        'div',
        'res-bottom-head',
        elClass('h2', 'res-heading', UI_COPY.results.bottomBarHeading),
        elClass('p', 'res-sub', UI_COPY.results.bottomBarSub(hasNextFlow, hasHandoff)),
      ),
      elClass('div', 'res-bottom-actions', ...bottomActionsList),
    ),
    ...handoffNodes,
  )
  bottomBar.dataset.section = 'bottom-actions'
  shell.append(bottomBar)

  raf(() => {
    syncDutyTabIndicator(true)
    tagReveal(shell)
    observeReveal(shell)
    runCountUp()
    if (initialRuleId) jumpToRule(initialRuleId)
  })

  return shell
}
