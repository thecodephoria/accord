import { guidance, policy, profiles } from '../gate'
import { dossierLabel } from '../guidance'
import { openFindings } from '../report'
import { question } from '../session'
import type { OperationalProfile } from '../operational-profile'
import type { Finding, Report, Status } from '../types'
import { UI_COPY } from './copy'
import { buildReviewHandoffPayload, copyPlainText } from './about-contact'
import { formatPlainAction, formatPlainNote, formatPlainTitle, formatPlainWhy, normalizeSearchText } from './display-text'
import { button, details, el, elClass, scrollBehavior, source, sourceLink, statusBadge, svgIcon, animateCount, observeReveal, tagReveal, prefersReducedMotion, raf, type IconName } from './dom'
import { exportControls, triggerPdfExport } from './export'
import { annotateText } from './glossary'
import { factStrong } from './pages/shared'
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
type SidebarNavKey = 'overview' | 'actionable' | 'all' | 'profile'

const SHORT_CITE_LABELS: Record<string, string> = {
  P: 'Luật 91/2025/QH15',
  G: 'NĐ 356/2025/NĐ-CP',
  M: 'NĐ 392/2026/NĐ-CP',
  N: 'Luật 116/2025/QH15',
  R: 'NĐ 331/2026/NĐ-CP',
}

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
  const card = elClass('details', 'tf-op-profile d1-op-panel')
  card.open = true
  const summary = elClass(
    'summary',
    'tf-op-summary',
    elClass('span', 'tf-op-title', UI_COPY.results.opTitle),
    svgIcon('chevron-down', 'icon chevron'),
  )
  const body = elClass('div', 'tf-op-body', elClass('p', 'tf-op-note', UI_COPY.results.opNote))
  if (!profile?.groups.length) {
    body.append(elClass('div', 'tf-op-tags', elClass('span', 'tf-op-tag', UI_COPY.results.opEmpty)))
  } else {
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
    body.append(groups)
  }
  card.append(summary, body)
  return card
}

function countStatuses(list: Finding[]): Record<Status, number> {
  const out: Record<Status, number> = { GAP: 0, REVIEW: 0, UNKNOWN: 0, OK: 0, EXEMPT: 0, NA: 0 }
  for (const f of list) out[f.status] += 1
  return out
}

function dominantTopicStatus(c: Record<Status, number>): Status {
  if (c.GAP > 0) return 'GAP'
  if (c.REVIEW > 0) return 'REVIEW'
  if (c.UNKNOWN > 0) return 'UNKNOWN'
  if (c.OK > 0) return 'OK'
  if (c.EXEMPT > 0) return 'EXEMPT'
  return 'NA'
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

  const shell = elClass('div', 'results-shell d1-shell')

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
  let activeNav: SidebarNavKey = 'overview'
  let searchQuery = ''
  let topicMenuOpen = false
  let allExpanded = false

  // Topic stats (9 legal domains)
  const topicOrder = Object.keys(UI_COPY.results.topics)
  const findingsByTopic = new Map<string, Finding[]>()
  for (const topic of topicOrder) findingsByTopic.set(topic, [])
  for (const f of findings) {
    const topic = byTopic.get(f.id) ?? f.id.slice(0, 2)
    if (!findingsByTopic.has(topic)) findingsByTopic.set(topic, [])
    findingsByTopic.get(topic)!.push(f)
  }
  const topicStats = topicOrder.map(code => {
    const list = findingsByTopic.get(code) ?? []
    const c = countStatuses(list)
    const work = c.GAP + c.REVIEW + c.UNKNOWN
    return {
      code,
      name: UI_COPY.results.topics[code] ?? code,
      total: list.length,
      work,
      counts: c,
      dotStatus: dominantTopicStatus(c),
    }
  })

  const searchIndex = new Map<string, string>()
  for (const f of findings) {
    const citeText = f.cites.map(c => `${policy.sources[c.source]?.title ?? ''} ${SHORT_CITE_LABELS[c.source] ?? ''} ${c.pin}`).join(' ')
    const plainWhy = formatPlainWhy(f, id => question(id).title)
    searchIndex.set(
      f.id,
      normalizeSearchText([f.id, f.title, f.action, f.why, plainWhy, f.evidence, f.owner, f.note, citeText].filter(Boolean).join(' ')),
    )
  }

  const countButtons: HTMLButtonElement[] = []
  const chipButtons: { id: DutyChipFilter; btn: HTMLButtonElement }[] = []
  const subFilterButtons: { id: DutyChipFilter; btn: HTMLButtonElement }[] = []
  const sidebarNavButtons = new Map<SidebarNavKey, HTMLButtonElement>()
  const mobileTabButtons = new Map<SidebarNavKey, HTMLButtonElement>()
  const sidebarTopicButtons = new Map<string, HTMLButtonElement>()
  const chartTopicButtons = new Map<string, HTMLButtonElement>()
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

  // -------------------------------------------------------------------------
  // SLIDE-OVER READING DRAWER (PURE DOM, KEYBOARD ←/→/Esc)
  // -------------------------------------------------------------------------
  let drawerRuleId: string | null = null
  let drawerList: Finding[] = []
  let drawerOpener: HTMLElement | null = null
  const drawerInertRestore: { el: HTMLElement; hadAttr: boolean; prevProp: boolean }[] = []

  function drawerFocusables(drawer: HTMLElement): HTMLElement[] {
    return Array.from(
      drawer.querySelectorAll<HTMLElement>('button:not(:disabled), [href], [tabindex]:not([tabindex="-1"])'),
    ).filter(node => !node.hasAttribute('hidden') && !node.closest?.('[hidden]'))
  }

  function setDrawerBackgroundInert(open: boolean) {
    if (open) {
      if (drawerInertRestore.length) return
      const targets: (HTMLElement | null)[] = [
        ...Array.from(shell.children) as HTMLElement[],
        document.querySelector<HTMLElement>('.site-header'),
        document.querySelector<HTMLElement>('.site-footer'),
        document.querySelector<HTMLElement>('#session-bar'),
      ]
      const seen = new Set<HTMLElement>()
      for (const node of targets) {
        if (!node || node === drawerScrim || node === drawerPanel || seen.has(node)) continue
        seen.add(node)
        const prevProp = 'inert' in node ? Boolean(node.inert) : false
        drawerInertRestore.push({ el: node, hadAttr: node.hasAttribute('inert'), prevProp })
        if ('inert' in node) node.inert = true
        node.setAttribute('inert', '')
      }
      return
    }
    while (drawerInertRestore.length) {
      const entry = drawerInertRestore.pop()!
      if ('inert' in entry.el) entry.el.inert = entry.prevProp
      if (!entry.hadAttr) entry.el.removeAttribute('inert')
    }
  }

  const drawerScrim = elClass('div', 'd1-scrim')
  drawerScrim.hidden = true

  const drawerPrevBtn = elClass('button', 'btn btn-sm d1-drawer-step-btn', svgIcon('arrow-left', 'icon icon-xs')) as HTMLButtonElement
  drawerPrevBtn.type = 'button'
  drawerPrevBtn.setAttribute('aria-label', UI_COPY.results.drawerPrevAria)
  const drawerNextBtn = elClass('button', 'btn btn-sm d1-drawer-step-btn', svgIcon('arrow-right', 'icon icon-xs')) as HTMLButtonElement
  drawerNextBtn.type = 'button'
  drawerNextBtn.setAttribute('aria-label', UI_COPY.results.drawerNextAria)
  const drawerPosLabel = elClass('span', 'd1-drawer-pos tabular')
  const drawerCodeLabel = elClass('span', 'd1-drawer-code mono-code')
  const drawerCloseBtn = elClass('button', 'btn btn-sm btn-ghost d1-drawer-close', svgIcon('close', 'icon icon-sm')) as HTMLButtonElement
  drawerCloseBtn.type = 'button'
  drawerCloseBtn.setAttribute('aria-label', UI_COPY.results.drawerCloseAria)

  const drawerHead = elClass(
    'div',
    'd1-drawer-head',
    elClass('div', 'd1-drawer-step', drawerPrevBtn, drawerPosLabel, drawerNextBtn, drawerCodeLabel),
    drawerCloseBtn,
  )
  const drawerBody = elClass('div', 'd1-drawer-body')
  const drawerFoot = elClass('div', 'd1-drawer-foot')
  const drawerPanel = elClass('aside', 'd1-drawer', drawerHead, drawerBody, drawerFoot)
  drawerPanel.setAttribute('role', 'dialog')
  drawerPanel.setAttribute('aria-modal', 'true')
  drawerPanel.setAttribute('aria-label', UI_COPY.results.drawerAria)
  drawerPanel.tabIndex = -1
  drawerPanel.hidden = true

  function renderDrawerContent() {
    if (!drawerRuleId) return
    const f = findings.find(item => item.id === drawerRuleId)
    if (!f) {
      closeDrawer()
      return
    }
    const idx = drawerList.findIndex(item => item.id === f.id)
    const topicCode = byTopic.get(f.id) ?? f.id.slice(0, 2)
    const topicName = UI_COPY.results.topics[topicCode] ?? topicCode
    drawerPosLabel.textContent = idx >= 0 ? `${idx + 1} / ${drawerList.length}` : f.id
    drawerCodeLabel.textContent = `${topicName} · ${f.id}`
    const disableStep = drawerList.length <= 1
    drawerPrevBtn.disabled = disableStep
    drawerNextBtn.disabled = disableStep

    const bodyNodes: HTMLElement[] = [
      elClass(
        'div',
        'd1-drawer-heading',
        statusBadge(f.status),
        elClass('h2', 'd1-drawer-title', formatPlainTitle(f.title)),
      ),
    ]

    if (f.status !== 'NA' && f.status !== 'EXEMPT') {
      const plainAction = formatPlainAction(f.action)
      const actionText = f.status === 'UNKNOWN' ? UI_COPY.results.ruleUnknownPrefix + plainAction : plainAction
      const box = elClass(
        'div',
        `d1-action-box is-${f.status}`,
        elClass(
          'div',
          'd1-action-lead',
          elClass('h3', 'd1-sec-label', f.status === 'OK' ? UI_COPY.results.ruleActionOk : UI_COPY.results.ruleActionGap),
          elClass('p', 'd1-prose', f.status === 'OK' ? `${UI_COPY.results.ruleKeepEvidencePrefix} ` : '', annotateText(f.status === 'OK' ? f.evidence : actionText)),
        ),
        elClass(
          'div',
          'd1-kv-grid',
          elClass('div', '', elClass('h4', 'd1-sec-label', UI_COPY.results.ruleOwner.replace(/:$/, '')), elClass('p', 'd1-prose', f.owner)),
          elClass('div', '', elClass('h4', 'd1-sec-label', UI_COPY.results.ruleEvidence.replace(/:$/, '')), elClass('p', 'd1-prose', annotateText(f.evidence))),
        ),
        elClass(
          'div',
          '',
          elClass('h4', 'd1-sec-label', UI_COPY.results.ruleDoneWhen),
          elClass('p', 'd1-prose', annotateText(f.completion)),
        ),
      )
      bodyNodes.push(box)
    }

    bodyNodes.push(
      elClass(
        'div',
        'd1-drawer-sec',
        elClass('h3', 'd1-sec-label', UI_COPY.results.ruleWhy),
        elClass('p', 'd1-prose', annotateText(formatPlainWhy(f, id => question(id).title))),
      ),
      elClass(
        'div',
        'd1-drawer-sec',
        elClass('h3', 'd1-sec-label', `${UI_COPY.results.ruleCites} (${f.cites.length})`),
        elClass(
          'ul',
          'd1-cite-list',
          ...f.cites.map(c =>
            elClass(
              'li',
              'd1-cite-item',
              sourceLink(c.source, c.pin),
              elClass('span', 'mono-code', c.source),
            ),
          ),
        ),
      ),
    )

    if (f.reference) {
      bodyNodes.push(
        elClass(
          'div',
          'd1-drawer-sec',
          elClass('h3', 'd1-sec-label', UI_COPY.results.ruleSanction),
          elClass('p', 'd1-prose', annotateText(f.reference.guide)),
          elClass('ul', 'd1-cite-list', elClass('li', 'd1-cite-item', sourceLink(f.reference.source, f.reference.pin))),
        ),
      )
    }

    if (f.dossier) {
      bodyNodes.push(
        elClass(
          'div',
          'd1-drawer-sec',
          elClass('h3', 'd1-sec-label', `${UI_COPY.results.ruleDossier} · ${f.dossier.kind}`),
          elClass('p', 'd1-prose', dossierLabel(f)),
          elClass('p', 'd1-prose', annotateText(f.dossier.trigger)),
          elClass('ul', 'd1-prose d1-bullet-list', ...f.dossier.attachments.map(s => el('li', s))),
          elClass('p', 'mono-code d1-cite-pins', f.dossier.pins.join(' · ')),
        ),
      )
    }

    const tips = guidance.operationalTips.filter(t => f.tipIds.includes(t.id))
    if (tips.length) {
      bodyNodes.push(
        elClass(
          'div',
          'd1-drawer-sec',
          elClass('h3', 'd1-sec-label', `${UI_COPY.results.ruleTips} (${tips.length})`),
          elClass(
            'div',
            'd1-tip-stack',
            ...tips.map(tip =>
              elClass(
                'div',
                'd1-tip-card',
                elClass('strong', 'd1-tip-title', `${tip.label} · ${tip.title}`),
                elClass('p', 'd1-prose', annotateText(tip.body)),
              ),
            ),
          ),
        ),
      )
    }

    if (f.note) {
      bodyNodes.push(
        elClass(
          'div',
          'd1-drawer-sec',
          elClass('h3', 'd1-sec-label', UI_COPY.results.ruleNote),
          elClass('p', 'd1-prose', annotateText(formatPlainNote(f.note))),
        ),
      )
    }

    drawerBody.replaceChildren(...bodyNodes)
    drawerBody.scrollTop = 0

    const relatedIds = f.trace.missing.length ? f.trace.missing : f.trace.decisive
    const footLeft = elClass('span', 'd1-drawer-hint mono-code', UI_COPY.results.drawerShortcuts)
    if (!readOnly && relatedIds.length) {
      const editWrap = elClass('div', 'd1-drawer-edit-group')
      if (relatedIds.length === 1) {
        const qId = relatedIds[0]
        const btn = button(UI_COPY.results.drawerEditRelated, () => {
          closeDrawer()
          edit(qId, { fromResults: true, returnRuleId: f.id })
        }, 'btn-sm')
        editWrap.append(btn)
      } else {
        const editList = elClass(
          'div',
          'd1-drawer-q-btns',
          ...relatedIds.slice(0, 3).map(qId =>
            button(getQuestionShortLabel(qId, qId), () => {
              closeDrawer()
              edit(qId, { fromResults: true, returnRuleId: f.id })
            }, 'btn-sm'),
          ),
        )
        editWrap.append(elClass('span', 'd1-drawer-q-prefix', UI_COPY.results.drawerRelatedPrefix), editList)
      }
      drawerFoot.replaceChildren(footLeft, editWrap)
    } else {
      drawerFoot.replaceChildren(footLeft, elClass('span', 'mono-code', `${UI_COPY.results.ruleCodePrefix}: ${f.id}`))
    }
  }

  function openDrawer(ruleId: string, sourceList?: Finding[], opener?: HTMLElement | null) {
    drawerRuleId = ruleId
    drawerList = sourceList?.length ? sourceList : ordered
    drawerOpener = opener ?? (document.activeElement as HTMLElement | null)
    renderDrawerContent()
    drawerScrim.hidden = false
    drawerPanel.hidden = false
    drawerScrim.classList.add('is-open')
    drawerPanel.classList.add('is-open')
    setDrawerBackgroundInert(true)
    document.body?.classList?.add('d1-drawer-open')
    raf(() => drawerCloseBtn.focus?.())
  }

  function closeDrawer() {
    if (!drawerRuleId) return
    drawerRuleId = null
    drawerScrim.classList.remove('is-open')
    drawerPanel.classList.remove('is-open')
    drawerScrim.hidden = true
    drawerPanel.hidden = true
    setDrawerBackgroundInert(false)
    document.body?.classList?.remove('d1-drawer-open')
    const opener = drawerOpener
    drawerOpener = null
    opener?.focus?.()
  }

  function stepDrawer(delta: number) {
    if (!drawerRuleId || drawerList.length <= 1) return
    const idx = drawerList.findIndex(f => f.id === drawerRuleId)
    if (idx < 0) return
    const nextIdx = (idx + delta + drawerList.length) % drawerList.length
    drawerRuleId = drawerList[nextIdx].id
    renderDrawerContent()
  }

  drawerPrevBtn.onclick = () => stepDrawer(-1)
  drawerNextBtn.onclick = () => stepDrawer(1)
  drawerCloseBtn.onclick = closeDrawer
  drawerScrim.onclick = closeDrawer

  const docAc = new AbortController()
  docAc.signal.addEventListener('abort', () => {
    setDrawerBackgroundInert(false)
    document.body?.classList?.remove('d1-drawer-open')
  })
  let wasMounted = false
  const checkMounted = () => {
    if (shell.isConnected) {
      wasMounted = true
      return true
    }
    if (wasMounted) docAc.abort()
    return false
  }
  document.addEventListener('click', e => {
    if (!checkMounted()) return
    if (topicMenuOpen && !topicDropdown.contains(e.target as Node)) setTopicMenuOpen(false)
  }, { signal: docAc.signal })
  document.addEventListener('keydown', e => {
    if (!checkMounted()) return
    const activeEl = document.activeElement as HTMLElement | null
    const tag = activeEl?.tagName
    const inField = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || activeEl?.isContentEditable
    if (e.key === 'Escape') {
      if (drawerRuleId) {
        e.preventDefault()
        closeDrawer()
        return
      }
      if (topicMenuOpen) {
        setTopicMenuOpen(false)
        topicTrigger.focus()
        return
      }
    }
    if (e.key === 'Tab' && drawerRuleId) {
      const focusables = drawerFocusables(drawerPanel)
      if (!focusables.length) {
        e.preventDefault()
        drawerPanel.focus?.()
        return
      }
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      const inside = Boolean(activeEl && drawerPanel.contains(activeEl))
      if (!inside) {
        e.preventDefault()
        ;(e.shiftKey ? last : first).focus?.()
      } else if (e.shiftKey && activeEl === first) {
        e.preventDefault()
        last.focus?.()
      } else if (!e.shiftKey && activeEl === last) {
        e.preventDefault()
        first.focus?.()
      }
      return
    }
    if (drawerRuleId && !inField) {
      if (e.key === 'ArrowRight' || e.key === 'j') {
        e.preventDefault()
        stepDrawer(1)
        return
      }
      if (e.key === 'ArrowLeft' || e.key === 'k') {
        e.preventDefault()
        stepDrawer(-1)
        return
      }
    }
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !inField) {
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
      activeNav = 'actionable'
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
    activeNav = 'overview'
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
          if (id) {
            activeFilter = 'ALL'
            activeNav = 'all'
            searchQuery = ''
            if (searchInput.value) searchInput.value = ''
            searchClearBtn.hidden = true
            searchKbd.hidden = false
          }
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

  function syncNavIndicators() {
    for (const [key, btn] of sidebarNavButtons) {
      const isCurrent = !activeTopic && activeNav === key
      btn.classList.toggle('is-active', isCurrent)
      btn.setAttribute('aria-current', isCurrent ? 'true' : 'false')
    }
    for (const [key, btn] of mobileTabButtons) {
      const isCurrent = !activeTopic && activeNav === key
      btn.classList.toggle('is-active', isCurrent)
      btn.setAttribute('aria-pressed', String(isCurrent))
    }
    for (const [code, btn] of sidebarTopicButtons) {
      const isSelected = activeTopic === code
      btn.classList.toggle('is-active', isSelected)
      btn.setAttribute('aria-pressed', String(isSelected))
    }
    for (const [code, btn] of chartTopicButtons) {
      const isSelected = activeTopic === code
      btn.classList.toggle('is-selected', isSelected)
      btn.setAttribute('aria-pressed', String(isSelected))
    }
  }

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
    syncNavIndicators()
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

  function renderDutyRow(f: Finding, shownList: Finding[], expandedByDefault: boolean): HTMLElement {
    const card = renderCriterionCard(f, edit, expandedByDefault, readOnly)
    card.addEventListener('toggle', syncExpandAllState)
    const quickReadBtn = elClass(
      'button',
      'd1-quick-read-btn',
      el('span', UI_COPY.results.drawerQuickRead),
      svgIcon('arrow-right', 'icon icon-xs'),
    ) as HTMLButtonElement
    quickReadBtn.type = 'button'
    quickReadBtn.setAttribute('aria-label', `${UI_COPY.results.drawerQuickRead}: ${formatPlainTitle(f.title)}`)
    quickReadBtn.onclick = () => openDrawer(f.id, shownList, quickReadBtn)
    return elClass('div', 'd1-rule-item', card, quickReadBtn)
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
          activeNav = 'all'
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
          activeNav = 'all'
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
    const rows = shown.map(f => renderDutyRow(f, shown, allExpanded || openRuleId === f.id))
    cardsContainer.replaceChildren(...rows)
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
      activeNav = 'all'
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

  function selectTopic(code: string) {
    activeTopic = code
    activeFilter = 'ALL'
    activeNav = 'all'
    searchQuery = ''
    if (searchInput.value) searchInput.value = ''
    searchClearBtn.hidden = true
    searchKbd.hidden = false
    setTopicMenuOpen(false)
    renderFilteredList()
    dutiesSection.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
  }

  function printAll() {
    // Always export/print the full set of findings regardless of active UI filter.
    settleCounts()
    const snapshot = shell.cloneNode(true) as HTMLElement
    for (const c of snapshot.querySelectorAll('.count-card.is-active')) c.classList.remove('is-active')
    for (const dOpen of snapshot.querySelectorAll('.d1-drawer, .d1-scrim')) {
      dOpen.classList.remove('is-open')
      ;(dOpen as HTMLElement).hidden = true
    }
    const cards = snapshot.querySelector('[data-cards]')!
    cards.replaceChildren(...ordered.map(f => renderCriterionCard(f, edit, true, readOnly)))
    for (const d of snapshot.querySelectorAll('details')) d.open = true
    for (const u of snapshot.querySelectorAll<HTMLElement>('.unknown-card[hidden]')) u.hidden = false
    shell.replaceWith(snapshot)
    try { window.print() } finally { snapshot.replaceWith(shell) }
  }

  // =========================================================================
  // 1. SIDEBAR NAVIGATION + MOBILE TABS (DIRECTION 1 DASHBOARD SHELL)
  // =========================================================================
  const goNav = (key: SidebarNavKey) => {
    activeNav = key
    if (key === 'overview') {
      activeTopic = ''
      activeFilter = defaultFilter
      searchQuery = ''
      if (searchInput.value) searchInput.value = ''
      searchClearBtn.hidden = true
      searchKbd.hidden = false
      setTopicMenuOpen(false)
      renderFilteredList()
      overviewPanel.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
    } else if (key === 'actionable') {
      activeTopic = ''
      activeFilter = 'ACTIONABLE'
      renderFilteredList()
      dutiesSection.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
    } else if (key === 'all') {
      activeTopic = ''
      activeFilter = 'ALL'
      renderFilteredList()
      dutiesSection.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
    } else {
      activeTopic = ''
      syncNavIndicators()
      profileSection.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
    }
  }

  const navSpecs: { key: SidebarNavKey; label: string; icon: IconName; count?: number; isGap?: boolean }[] = [
    { key: 'overview', label: UI_COPY.results.navOverview, icon: 'eye' },
    { key: 'actionable', label: UI_COPY.results.navActionable, icon: 'status-GAP', count: open.length, isGap: open.length > 0 },
    { key: 'all', label: UI_COPY.results.navAll, icon: 'list-checks', count: findings.length },
    { key: 'profile', label: UI_COPY.results.navProfile, icon: 'shield' },
  ]

  const sidebarReportGroup = elClass('div', 'd1-nav-group', elClass('p', 'd1-nav-heading', UI_COPY.results.sidebarGroupReport))
  const mobileTabs = elClass('nav', 'd1-mobile-tabs')
  mobileTabs.setAttribute('aria-label', UI_COPY.results.sidebarAria)

  for (const spec of navSpecs) {
    const badge = spec.count !== undefined
      ? elClass('span', `d1-nav-count${spec.isGap ? ' has-gap' : ''}`, String(spec.count))
      : null
    const btn = elClass(
      'button',
      'd1-nav-btn',
      elClass('span', 'd1-nav-left', svgIcon(spec.icon, 'icon icon-xs'), el('span', spec.label)),
      ...(badge ? [badge] : []),
    ) as HTMLButtonElement
    btn.type = 'button'
    btn.dataset.d1Nav = spec.key
    btn.onclick = () => goNav(spec.key)
    sidebarNavButtons.set(spec.key, btn)
    sidebarReportGroup.append(btn)

    const mLabel = spec.count !== undefined ? `${spec.label} (${spec.count})` : spec.label
    const mBtn = elClass('button', 'd1-mobile-tab', mLabel) as HTMLButtonElement
    mBtn.type = 'button'
    mBtn.onclick = () => goNav(spec.key)
    mobileTabButtons.set(spec.key, mBtn)
    mobileTabs.append(mBtn)
  }

  const sidebarTopicGroup = elClass('div', 'd1-topic-list', elClass('p', 'd1-nav-heading', UI_COPY.results.sidebarGroupTopics))
  for (const t of topicStats) {
    const dot = elClass('span', `d1-topic-dot is-${t.dotStatus}`)
    dot.setAttribute('aria-hidden', 'true')
    const btn = elClass(
      'button',
      'd1-nav-btn',
      elClass('span', 'd1-nav-left', dot, el('span', t.name)),
      elClass('span', `d1-nav-count${t.work > 0 ? ' has-work' : ''}`, String(t.work > 0 ? t.work : t.total)),
    ) as HTMLButtonElement
    btn.type = 'button'
    btn.dataset.sidebarTopic = t.code
    btn.setAttribute('aria-pressed', 'false')
    btn.onclick = () => selectTopic(t.code)
    sidebarTopicButtons.set(t.code, btn)
    sidebarTopicGroup.append(btn)
  }

  const sidebar = elClass('aside', 'd1-sidebar', sidebarReportGroup, sidebarTopicGroup)
  sidebar.setAttribute('aria-label', UI_COPY.results.sidebarAria)

  // =========================================================================
  // 2. STICKY WORKSPACE TOPBAR + OVERVIEW SECTION (6-STATUS KPI STRIP)
  // =========================================================================
  const editTopBtn = button(
    UI_COPY.results.editBtn,
    opts?.onOpenSummary ? opts.onOpenSummary : () => edit('S01', { fromResults: true }),
    'btn-sm',
  )
  const heroPdfBtn = elClass(
    'button',
    'btn btn-primary primary btn-sm res-hero-pdf-btn',
    svgIcon('download', 'icon icon-sm'),
    el('span', UI_COPY.results.heroPdfBtn),
  ) as HTMLButtonElement
  heroPdfBtn.type = 'button'
  heroPdfBtn.onclick = () => {
    if (!triggerPdfExport(exportDock, heroPdfBtn)) {
      exportDock.querySelector<HTMLButtonElement>('.export-btn-primary')?.click()
    }
  }

  const topbar = elClass(
    'header',
    'd1-topbar',
    elClass(
      'div',
      'd1-topbar-left',
      elClass('h1', 'page-h1 d1-page-title', UI_COPY.results.title),
      elClass('p', 'page-hero-meta d1-page-meta', `${guidance.entityLabels[report.entityKind]} · ${guidance.stageLabels[stage]} · Phát hành ${report.release} · ${created}`),
    ),
    elClass(
      'div',
      'd1-topbar-actions',
      searchField,
      ...(readOnly ? [] : [editTopBtn]),
      heroPdfBtn,
    ),
  )

  const pageFacts = elClass(
    'dl',
    'page-facts d1-facts-strip',
    elClass(
      'div',
      'page-fact-row',
      elClass('dt', 'has-icon', svgIcon('shield', 'icon icon-xs fact-icon'), el('span', UI_COPY.results.scopeLabel)),
      el('dd', factStrong(UI_COPY.results.scopeValue)),
    ),
    elClass(
      'div',
      'page-fact-row',
      elClass('dt', 'has-icon', svgIcon('ACCOUNT', 'icon icon-xs fact-icon'), el('span', 'Đơn vị')),
      el('dd', factStrong(guidance.entityLabels[report.entityKind]), ' · ', guidance.stageLabels[stage]),
    ),
    elClass(
      'div',
      'page-fact-row',
      elClass('dt', 'has-icon', svgIcon('scale', 'icon icon-xs fact-icon'), el('span', 'Đối chiếu')),
      el('dd', factStrong(`${findings.length} nghĩa vụ`), ' thuộc 9 chuyên đề'),
    ),
  )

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
      activeNav = isActionable ? 'actionable' : 'all'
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

  const unknownBanner = counts.UNKNOWN > 0
    ? elClass(
        'div',
        'd1-unknown-banner',
        elClass(
          'div',
          'd1-unknown-banner-copy',
          elClass('strong', '', UI_COPY.results.unknownBannerTitle(counts.UNKNOWN)),
          elClass('p', '', UI_COPY.results.unknownBannerBody),
        ),
        button(UI_COPY.results.unknownBannerCta, () => {
          attentionSection.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
        }, 'btn-sm'),
      )
    : null

  const overviewPanel = elClass(
    'section',
    'res-section res-overview',
    pageFacts,
    ...(sc01Card ? [sc01Card] : []),
    elClass('div', 'overview-panel', countsGrid, ...(distBar.children.length ? [distBar] : [])),
    ...(unknownBanner ? [unknownBanner] : []),
  )
  overviewPanel.dataset.section = 'overview'

  // =========================================================================
  // 3. EXECUTIVE 2-COLUMN GRID: 3 PRIORITIES (LEFT) + 9-FIELD CHART (RIGHT)
  // =========================================================================
  let prioritySection: HTMLElement | null = null
  if (firstThree.length) {
    const priorityGrid = elClass('div', 'priority-grid d1-prio-list')
    firstThree.forEach((id, idx) => {
      const f = findings.find(item => item.id === id)!
      const pCard = elClass(
        'article',
        'priority-card d1-prio-row',
        elClass(
          'div',
          'priority-top',
          elClass('span', 'priority-rank d1-prio-num', `0${idx + 1}`),
          elClass('span', 'sr-only', UI_COPY.results.priorityRank(idx)),
          statusBadge(f.status, splitStatusLabel(policy.statusLabels[f.status]).main),
        ),
        elClass('h3', 'priority-title d1-prio-name', formatPlainTitle(f.title)),
        elClass('p', 'priority-body d1-prio-action', annotateText(formatPlainAction(f.action))),
        elClass('div', 'priority-owner d1-prio-meta', el('strong', `${UI_COPY.results.priorityOwnerLabel} `), el('span', f.owner)),
        elClass(
          'div',
          'priority-foot',
          button(UI_COPY.results.priorityDetailBtn, () => {
            openDrawer(id, openForList.length ? openForList : ordered)
          }, 'btn-sm btn-jump-rule'),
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
      'btn btn-sm btn-ghost res-copy-brief-btn',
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

    prioritySection = elClass(
      'section',
      'res-section res-priorities d1-panel',
      elClass(
        'div',
        'priority-head-row d1-panel-head',
        elClass(
          'div',
          'priority-head-copy',
          elClass('h2', 'res-heading d1-panel-title has-icon', svgIcon('list-checks', 'icon res-heading-icon'), el('span', guidance.priorityHeadings[stage])),
          elClass('p', 'res-sub d1-panel-sub', UI_COPY.results.prioritiesNote),
        ),
        elClass('div', 'priority-head-actions', copyBriefBtn, briefStatus),
      ),
      priorityGrid,
    )
    prioritySection.dataset.section = 'priorities'
  }

  // 9-field horizontal bar chart (Direction 1 signature visual)
  const maxTopicTotal = Math.max(1, ...topicStats.map(t => t.total))
  const fieldChart = elClass('div', 'd1-field-chart')
  for (const t of topicStats) {
    const pct = t.total > 0 ? Math.max(10, Math.round((t.total / maxTopicTotal) * 100)) : 0
    const bar = elClass('span', 'd1-field-bar')
    bar.style.width = `${pct}%`
    for (const st of STATUS_ORDER) {
      if (t.counts[st] <= 0) continue
      const seg = elClass('span', `topic-seg ${st}`)
      seg.style.flexGrow = String(t.counts[st])
      bar.append(seg)
    }
    const rowBtn = elClass(
      'button',
      'd1-field-row',
      elClass('span', 'd1-field-name', t.name),
      elClass('span', 'd1-field-track', bar),
      elClass(
        'span',
        `d1-field-stat tabular${t.work > 0 ? ' has-work' : ''}`,
        t.work > 0 ? UI_COPY.results.topicActionable(t.work) : UI_COPY.results.topicTotal(t.total),
      ),
    ) as HTMLButtonElement
    rowBtn.type = 'button'
    rowBtn.dataset.topic = t.code
    rowBtn.setAttribute('aria-pressed', 'false')
    rowBtn.setAttribute('aria-label', UI_COPY.results.topicTileAria(t.name, t.total, t.work))
    rowBtn.onclick = () => selectTopic(t.code)
    chartTopicButtons.set(t.code, rowBtn)
    fieldChart.append(rowBtn)
  }

  const fieldChartAllBtn = button(UI_COPY.results.fieldChartAllBtn(findings.length), () => goNav('all'), 'btn-sm btn-ghost')
  const topicDesk = elClass(
    'section',
    'res-section res-topic-desk d1-panel',
    elClass(
      'div',
      'd1-panel-head',
      elClass(
        'div',
        '',
        elClass('h2', 'res-heading d1-panel-title', UI_COPY.results.fieldChartHeading),
        elClass('p', 'res-sub d1-panel-sub', UI_COPY.results.fieldChartSub),
      ),
      fieldChartAllBtn,
    ),
    fieldChart,
  )
  topicDesk.dataset.section = 'topics'

  const execGrid = elClass(
    'div',
    prioritySection ? 'd1-exec-grid' : 'd1-exec-grid is-single',
    ...(prioritySection ? [prioritySection] : []),
    topicDesk,
  )

  // =========================================================================
  // 4. ATTENTION SECTION (UNKNOWN, Context Callouts, Scope Details)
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
    attentionHeadingNode,
    ...attentionItems,
  )
  attentionSection.dataset.section = 'attention'

  // =========================================================================
  // 5. EXPANDABLE DUTY REGISTER (DEFAULT ACTIONABLE + RECONCILED FILTERS)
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
      if (spec.id === 'ACTIONABLE') activeNav = 'actionable'
      else if (spec.id === 'ALL') activeNav = 'all'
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
        topicDropdown,
        clearFilterBtn,
      ),
      elClass('div', 'bulk-controls', toggleExpandBtn),
    ),
  )

  const dutiesHeader = elClass(
    'div',
    'duties-header',
    elClass('h2', 'res-heading d1-panel-title', UI_COPY.results.detailsHeading),
    countStatus,
  )

  const dutiesSection = elClass(
    'section',
    'res-section res-duties d1-panel',
    dutiesHeader,
    toolbar,
    cardsContainer,
  )
  dutiesSection.dataset.section = 'duties'

  // =========================================================================
  // 6. PROFILE, EXPORT DOCK & BOTTOM HANDOFF BAR
  // =========================================================================
  const exportDock = exportControls(report, current, printAll, operationalProfile)

  const hasNextFlow = Boolean(!readOnly && opts?.onStartAnother)
  const bottomActionsList: HTMLElement[] = []
  if (hasNextFlow && opts?.onStartAnother) {
    const nextFlowBtn = button(UI_COPY.results.bottomNextFlowBtn, opts.onStartAnother, 'res-bottom-next-btn')
    bottomActionsList.push(nextFlowBtn)
  } else {
    // Read-only sample keeps a single bottom CTA; live reports already have the topbar + export dock PDF triggers.
    const bottomPdfBtn = elClass(
      'button',
      'btn btn-primary primary res-bottom-pdf-btn',
      svgIcon('download', 'icon icon-sm'),
      el('span', UI_COPY.results.bottomPdfBtn),
    ) as HTMLButtonElement
    bottomPdfBtn.type = 'button'
    bottomPdfBtn.onclick = () => {
      if (!triggerPdfExport(exportDock, bottomPdfBtn)) {
        exportDock.querySelector<HTMLButtonElement>('.export-btn-primary')?.click()
      }
    }
    bottomActionsList.push(bottomPdfBtn)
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

  const profileSection = elClass(
    'section',
    'res-section d1-profile-section',
    elClass(
      'div',
      'd1-profile-grid',
      renderOperationalProfileCard(operationalProfile),
      exportDock,
    ),
    ...handoffNodes,
    elClass('p', 'overview-disclaimer', report.disclaimer),
  )
  profileSection.id = 'res-profile-section'
  profileSection.setAttribute('aria-label', UI_COPY.results.railAria)

  const bottomBar = elClass(
    'section',
    'res-section res-bottom-bar d1-panel',
    elClass(
      'div',
      'res-bottom-top',
      elClass(
        'div',
        'res-bottom-head',
        elClass('h2', 'res-heading d1-panel-title', UI_COPY.results.bottomBarHeading),
        elClass('p', 'res-sub d1-panel-sub', UI_COPY.results.bottomBarSub(hasNextFlow, false)),
      ),
      elClass('div', 'res-bottom-actions', ...bottomActionsList),
    ),
  )
  bottomBar.dataset.section = 'bottom-actions'

  const mainBody = elClass(
    'div',
    'd1-body',
    overviewPanel,
    execGrid,
    attentionSection,
    dutiesSection,
    profileSection,
    bottomBar,
  )
  const mainCol = elClass('div', 'd1-main', topbar, mainBody)

  shell.append(mobileTabs, sidebar, mainCol, drawerScrim, drawerPanel)
  renderFilteredList(undefined, true)

  raf(() => {
    syncDutyTabIndicator(true)
    tagReveal(shell)
    observeReveal(shell)
    runCountUp()
    if (initialRuleId) jumpToRule(initialRuleId)
  })

  return shell
}
