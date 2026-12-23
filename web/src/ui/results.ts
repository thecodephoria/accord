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
import { getQuestionDisplayTitle, getQuestionShortLabel } from './question-ui'

export interface EditQuestionOptions {
  fromResults?: boolean
  returnRuleId?: string
}

export interface ResultsOptions {
  readOnly?: boolean
  sample?: boolean
  pausedSession?: { returnLabel: () => string } | null
  onStartAnother?: () => void
  onStartOwn?: () => void
  onOpenSummary?: () => void
  operationalProfile?: OperationalProfile
}

export function parseProfileEntry(raw: string): { label: string; value: string; note: string } {
  const text = raw.trim()
  const colonIdx = text.indexOf(':')
  const label = colonIdx === -1 ? '' : text.slice(0, colonIdx).trim()
  const rest = (colonIdx === -1 ? text : text.slice(colonIdx + 1)).trim()
  if (rest.endsWith(')')) {
    let depth = 0
    for (let i = rest.length - 1; i >= 0; i--) {
      if (rest[i] === ')') depth++
      else if (rest[i] === '(') {
        depth--
        if (depth === 0) {
          const main = rest.slice(0, i).trim()
          const note = rest.slice(i + 1, -1).trim()
          if (main && note) return { label, value: main, note }
          break
        }
      }
    }
  }
  return { label, value: rest, note: '' }
}

export function splitNoteLeadIn(raw: string): { lead: string; rest: string } {
  const text = raw.trim()
  const maxIdx = Math.min(text.length, 72)
  const colonIdx = text.indexOf(': ')
  if (colonIdx >= 6 && colonIdx < maxIdx) {
    return { lead: text.slice(0, colonIdx + 1), rest: text.slice(colonIdx + 1) }
  }
  const candidates: number[] = []
  const commaIdx = text.indexOf(', ')
  if (commaIdx >= 8 && commaIdx < maxIdx) candidates.push(commaIdx)
  const parenIdx = text.indexOf(' (')
  if (parenIdx >= 8 && parenIdx < maxIdx) candidates.push(parenIdx)
  if (candidates.length > 0) {
    const idx = Math.min(...candidates)
    return { lead: text.slice(0, idx), rest: text.slice(idx) }
  }
  const words = text.split(/\s+/)
  if (words.length <= 6) return { lead: text, rest: '' }
  const lead = words.slice(0, 6).join(' ')
  return { lead, rest: text.slice(lead.length) }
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

type RegisterTab = 'ACTIONABLE' | 'OK' | 'EXEMPT' | 'NA' | 'ALL'
type DrawerMode = 'finding' | 'unknowns' | 'lawyer' | 'profile'

const KPI_SHORT_LABELS: Record<Status, string> = {
  GAP: 'Cần làm',
  REVIEW: 'Cần xem xét',
  UNKNOWN: 'Thiếu thông tin',
  OK: 'Đã có',
  EXEMPT: 'Được miễn',
  NA: 'Không áp dụng',
}

const KPI_HINTS: Record<Status, string> = {
  GAP: 'Ưu tiên',
  REVIEW: 'Soát bối cảnh',
  UNKNOWN: 'Cần xác minh',
  OK: 'Lưu minh chứng',
  EXEMPT: 'Theo quy mô',
  NA: 'Ngoài phạm vi',
}

const SHORT_CITE_LABELS: Record<string, string> = {
  P: 'Luật 91/2025/QH15',
  G: 'NĐ 356/2025/NĐ-CP',
  M: 'NĐ 392/2026/NĐ-CP',
  N: 'Luật 116/2025/QH15',
  R: 'NĐ 331/2026/NĐ-CP',
}

function actionSummaryText(f: Finding): string {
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

function countStatuses(list: Finding[]): Record<Status, number> {
  const out: Record<Status, number> = { GAP: 0, REVIEW: 0, UNKNOWN: 0, OK: 0, EXEMPT: 0, NA: 0 }
  for (const f of list) out[f.status] += 1
  return out
}

function renderOperationalProfileCard(profile?: OperationalProfile): HTMLElement {
  const card = elClass('div', 'tf-op-profile d1-op-panel')
  const head = elClass('div', 'tf-op-summary', elClass('span', 'tf-op-title', UI_COPY.results.opTitle))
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
          elClass('div', 'tf-op-tags', ...group.items.map(item => elClass('span', 'tf-op-tag', item))),
        ),
      )
    }
    body.append(groups)
  }
  card.append(head, body)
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
  const isSample = Boolean(opts?.sample)
  const pausedSession = isSample ? opts?.pausedSession ?? null : null
  const operationalProfile = opts?.operationalProfile
  const { findings, counts, firstThree, stage } = report
  const created = new Date(report.generatedAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })

  const byTopic = new Map(policy.rules.map(r => [r.id, r.topic]))
  const open = openFindings(findings)
  const openForList = [...open].sort((a, b) =>
    ACTIONABLE_STATUSES.indexOf(a.status) - ACTIONABLE_STATUSES.indexOf(b.status) ||
    a.priority - b.priority ||
    (a.id < b.id ? -1 : 1),
  )
  const ordered = [...openForList, ...findings.filter(f => !open.includes(f))]
  const reviewFindings = findings.filter(f => f.status === 'REVIEW')
  const sourceCount = new Set(findings.flatMap(f => f.cites.map(c => c.source))).size

  const shell = elClass('div', 'results-shell d1-shell')
  if (isSample) shell.classList.add('is-sample-shell')

  // Count-up animation lifecycle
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

  // Register state (R1 model: tab + isolatedStatus + domain + RAM search)
  const defaultTab: RegisterTab = open.length > 0 ? 'ACTIONABLE' : 'ALL'
  let activeTab: RegisterTab = defaultTab
  let isolatedStatus: Status | null = null
  let activeTopic = ''
  let searchQuery = ''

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
    return {
      code,
      name: UI_COPY.results.topics[code] ?? code,
      total: list.length,
      work: c.GAP + c.REVIEW + c.UNKNOWN,
      counts: c,
    }
  })

  const topicStatsMap = new Map(topicStats.map(t => [t.code, t]))
  const topicFilterPillSlot = elClass('div', 'v3-domain-filter-pill')
  topicFilterPillSlot.hidden = true

  // Accent-insensitive RAM search index
  const searchIndex = new Map<string, string>()
  for (const f of findings) {
    const topicCode = byTopic.get(f.id) ?? f.id.slice(0, 2)
    const topicName = UI_COPY.results.topics[topicCode] ?? topicCode
    const citeText = f.cites.map(c => `${policy.sources[c.source]?.title ?? ''} ${SHORT_CITE_LABELS[c.source] ?? ''} ${c.pin}`).join(' ')
    const plainWhy = formatPlainWhy(f, id => question(id).title)
    searchIndex.set(
      f.id,
      normalizeSearchText([f.id, f.title, f.action, f.why, plainWhy, f.evidence, f.owner, f.note, topicName, citeText].filter(Boolean).join(' ')),
    )
  }

  const countButtons: HTMLButtonElement[] = []
  const tabButtons: { id: RegisterTab; btn: HTMLButtonElement }[] = []
  const domainButtons = new Map<string, HTMLButtonElement>()
  const activeChipsSlot = elClass('div', 'reg-active-chips')
  activeChipsSlot.hidden = true
  const listContainer = elClass('div', 'criteria-list')
  listContainer.dataset.cards = ''

  // Headless export controller (keeps single source of truth for PDF/DOCX/MD/Print without mounting duplicate dock)
  let drawerMode: DrawerMode | null = null
  let drawerRuleId: string | null = null
  let drawerList: Finding[] = []
  let drawerOpener: HTMLElement | null = null
  const drawerInertRestore: { el: HTMLElement; hadAttr: boolean; prevProp: boolean }[] = []

  const exportDock = exportControls(report, current, printAll, operationalProfile, { sample: isSample })
  if (typeof MutationObserver !== 'undefined') {
    const dockStatus = exportDock.querySelector('.export-status')
    if (dockStatus) {
      const mo = new MutationObserver(() => {
        if (typeof document === 'undefined') return
        const liveNotice = document.getElementById('notice')
        const msg = dockStatus.textContent?.trim() ?? ''
        if (liveNotice && msg && liveNotice.textContent !== msg) {
          liveNotice.textContent = msg
        }
      })
      mo.observe(dockStatus, { childList: true, characterData: true, subtree: true })
    }
  }

  function triggerWordExport() {
    const wordBtn = Array.from(exportDock.querySelectorAll<HTMLButtonElement>('.export-split-item'))
      .find(item => Boolean(item.querySelector('.is-doc')))
    wordBtn?.click()
  }

  function triggerMdExport() {
    const mdBtn = Array.from(exportDock.querySelectorAll<HTMLButtonElement>('.export-split-item'))
      .find(item => Boolean(item.querySelector('.is-md')))
    mdBtn?.click()
  }

  // RAM search input (no <form>)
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
    renderRegister()
  }
  searchInput.addEventListener('input', () => setSearchQuery(searchInput.value))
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

  // -------------------------------------------------------------------------
  // SHARED SLIDE-OVER DRAWER (4 modes: finding | unknowns | lawyer | profile)
  // -------------------------------------------------------------------------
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

  const drawerStepWrap = elClass('div', 'd1-drawer-step', drawerPrevBtn, drawerPosLabel, drawerNextBtn, drawerCodeLabel)
  const drawerHead = elClass('div', 'd1-drawer-head', drawerStepWrap, drawerCloseBtn)
  const drawerBody = elClass('div', 'd1-drawer-body')
  const drawerFoot = elClass('div', 'd1-drawer-foot')
  const drawerPanel = elClass('aside', 'd1-drawer', drawerHead, drawerBody, drawerFoot)
  drawerPanel.setAttribute('role', 'dialog')
  drawerPanel.setAttribute('aria-modal', 'true')
  drawerPanel.setAttribute('aria-label', UI_COPY.results.drawerAria)
  drawerPanel.tabIndex = -1
  drawerPanel.hidden = true

  function drawerFocusables(): HTMLElement[] {
    return Array.from(
      drawerPanel.querySelectorAll<HTMLElement>('button:not(:disabled), [href], [tabindex]:not([tabindex="-1"])'),
    ).filter(node => !node.hasAttribute('hidden') && !node.closest?.('[hidden]'))
  }

  function setDrawerBackgroundInert(openState: boolean) {
    if (openState) {
      if (drawerInertRestore.length) return
      const targets: (HTMLElement | null)[] = [
        ...Array.from(shell.children) as HTMLElement[],
        document.querySelector?.<HTMLElement>('.site-header') ?? null,
        document.querySelector?.<HTMLElement>('.site-footer') ?? null,
        document.querySelector?.<HTMLElement>('#session-bar') ?? null,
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

  function showDrawer(mode: DrawerMode, opener?: HTMLElement | null) {
    drawerMode = mode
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

  function openFindingDrawer(ruleId: string, sourceList?: Finding[], opener?: HTMLElement | null) {
    drawerRuleId = ruleId
    drawerList = sourceList?.length ? sourceList : ordered
    showDrawer('finding', opener)
  }

  function closeDrawer() {
    if (!drawerMode) return
    drawerMode = null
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
    if (drawerMode !== 'finding' || !drawerRuleId || drawerList.length <= 1) return
    const idx = drawerList.findIndex(f => f.id === drawerRuleId)
    if (idx < 0) return
    const nextIdx = (idx + delta + drawerList.length) % drawerList.length
    drawerRuleId = drawerList[nextIdx].id
    renderDrawerContent()
  }

  function renderFindingDrawer() {
    const f = findings.find(item => item.id === drawerRuleId)
    if (!f) {
      closeDrawer()
      return
    }
    const idx = drawerList.findIndex(item => item.id === f.id)
    const topicCode = byTopic.get(f.id) ?? f.id.slice(0, 2)
    const topicName = UI_COPY.results.topics[topicCode] ?? topicCode
    drawerPrevBtn.hidden = false
    drawerNextBtn.hidden = false
    drawerPosLabel.hidden = false
    drawerPosLabel.textContent = idx >= 0 ? `${idx + 1} / ${drawerList.length}` : f.id
    drawerCodeLabel.textContent = `${topicName} · ${f.id}`
    const disableStep = drawerList.length <= 1
    drawerPrevBtn.disabled = disableStep
    drawerNextBtn.disabled = disableStep
    drawerPanel.setAttribute('aria-label', UI_COPY.results.drawerAria)

    const bodyNodes: HTMLElement[] = [
      elClass(
        'div',
        'd1-drawer-heading',
        statusBadge(f.status, KPI_SHORT_LABELS[f.status]),
        elClass('h2', 'd1-drawer-title', formatPlainTitle(f.title)),
      ),
    ]

    if (f.status !== 'NA' && f.status !== 'EXEMPT') {
      const plainAction = formatPlainAction(f.action)
      const actionText = f.status === 'UNKNOWN' ? UI_COPY.results.ruleUnknownPrefix + plainAction : plainAction
      bodyNodes.push(
        elClass(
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
        ),
      )
    }

    bodyNodes.push(
      elClass('div', 'd1-drawer-sec', elClass('h3', 'd1-sec-label', UI_COPY.results.ruleWhy), elClass('p', 'd1-prose', annotateText(formatPlainWhy(f, id => question(id).title)))),
      elClass(
        'div',
        'd1-drawer-sec',
        elClass('h3', 'd1-sec-label', `${UI_COPY.results.ruleCites} (${f.cites.length})`),
        elClass(
          'ul',
          'd1-cite-list',
          ...f.cites.map(c => elClass('li', 'd1-cite-item', sourceLink(c.source, c.pin), elClass('span', 'mono-code', c.source))),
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
            ...tips.map(tip => elClass('div', 'd1-tip-card', elClass('strong', 'd1-tip-title', `${tip.label} · ${tip.title}`), elClass('p', 'd1-prose', annotateText(tip.body)))),
          ),
        ),
      )
    }

    if (f.note) {
      bodyNodes.push(
        elClass('div', 'd1-drawer-sec', elClass('h3', 'd1-sec-label', UI_COPY.results.ruleNote), elClass('p', 'd1-prose', annotateText(formatPlainNote(f.note)))),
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
        editWrap.append(button(UI_COPY.results.drawerEditRelated, () => {
          closeDrawer()
          edit(qId, { fromResults: true, returnRuleId: f.id })
        }, 'btn-sm'))
      } else {
        editWrap.append(
          elClass('span', 'd1-drawer-q-prefix', UI_COPY.results.drawerRelatedPrefix),
          elClass(
            'div',
            'd1-drawer-q-btns',
            ...relatedIds.slice(0, 3).map(qId =>
              button(getQuestionShortLabel(qId, qId), () => {
                closeDrawer()
                edit(qId, { fromResults: true, returnRuleId: f.id })
              }, 'btn-sm'),
            ),
          ),
        )
      }
      drawerFoot.replaceChildren(footLeft, editWrap)
    } else {
      drawerFoot.replaceChildren(footLeft, elClass('span', 'mono-code', `${UI_COPY.results.ruleCodePrefix}: ${f.id}`))
    }
  }

  function renderUnknownsDrawer() {
    drawerPrevBtn.hidden = true
    drawerNextBtn.hidden = true
    drawerPosLabel.hidden = true
    drawerCodeLabel.textContent = 'Bổ sung câu chưa rõ'
    drawerPanel.setAttribute('aria-label', 'Bổ sung câu chưa rõ')

    const cards: HTMLElement[] = []
    for (const q of policy.questions) {
      const affected = findings.filter(f => f.trace.missing.includes(q.id))
      if (!affected.length) continue
      const affectedList = elClass(
        'ul',
        'unknown-affected-list',
        ...affected.map(f => el('li', button(formatPlainTitle(f.title), () => {
          closeDrawer()
          jumpToRule(f.id)
        }, 'link unknown-duty-link'))),
      )
      cards.push(
        elClass(
          'article',
          'unknown-card',
          el('h4', getQuestionDisplayTitle(q.id, q.title)),
          el('p', annotateText(q.help)),
          elClass(
            'div',
            'unknown-affected',
            elClass('p', 'unknown-affected-summary', el('strong', `${UI_COPY.results.unknownAffectedPrefix} `), `${affected.length} nghĩa vụ`),
            affectedList,
          ),
          ...(readOnly ? [] : [button(UI_COPY.results.unknownFixBtn, () => {
            closeDrawer()
            edit(q.id, { fromResults: true, returnRuleId: affected[0]?.id })
          }, 'btn-sm')]),
        ),
      )
    }
    drawerBody.replaceChildren(
      elClass(
        'div',
        'd1-drawer-heading',
        elClass('h2', 'd1-drawer-title', UI_COPY.results.unknownHeading(cards.length, counts.UNKNOWN)),
        elClass('p', 'd1-prose', UI_COPY.results.unknownBannerBody),
      ),
      elClass('div', 'unknown-grid is-drawer', ...cards),
    )
    drawerBody.scrollTop = 0
    drawerFoot.replaceChildren(elClass('span', 'd1-drawer-hint mono-code', 'Esc đóng'), el('span', `${counts.UNKNOWN} mục bị ảnh hưởng`))
  }

  function renderLawyerDrawer() {
    drawerPrevBtn.hidden = true
    drawerNextBtn.hidden = true
    drawerPosLabel.hidden = true
    drawerCodeLabel.textContent = 'Tham vấn Luật Tân Sơn'
    drawerPanel.setAttribute('aria-label', 'Tóm tắt gửi Luật Tân Sơn')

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
    }

    const bodyNodes: HTMLElement[] = [
      elClass(
        'div',
        'd1-drawer-heading',
        elClass('h2', 'd1-drawer-title', 'Tóm tắt gửi Luật Tân Sơn'),
        elClass('p', 'd1-prose', 'Bản tóm tắt chỉ gồm mã nghĩa vụ, nhóm đơn vị và việc ưu tiên — tuyệt đối không chứa dữ liệu cá nhân hay đính kèm PDF.'),
      ),
      elClass(
        'div',
        'd1-drawer-sec',
        elClass('h3', 'd1-sec-label', '3 ưu tiên xử lý trước'),
        elClass('pre', 'drawer-brief-pre', buildPriorityBrief(report)),
        elClass('div', 'lawyer-card-actions', copyBriefBtn, briefStatus),
      ),
    ]

    if (reviewFindings.length > 0) {
      const handoff = buildReviewHandoffPayload(report)
      const handoffStatus = elClass('span', 'res-handoff-status')
      handoffStatus.setAttribute('role', 'status')
      handoffStatus.setAttribute('aria-live', 'polite')
      const mailtoBtn = el('a', svgIcon('mail', 'icon icon-sm'), el('span', UI_COPY.results.handoffMailtoBtn(reviewFindings.length)))
      mailtoBtn.className = 'btn btn-primary primary res-handoff-mailto'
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
      }

      bodyNodes.push(
        elClass(
          'div',
          'res-handoff-box',
          elClass('p', 'res-handoff-note', svgIcon('shield', 'icon icon-xs'), el('span', UI_COPY.results.handoffGuardrail)),
          elClass('div', 'res-handoff-actions', mailtoBtn, copyHandoffBtn, handoffStatus),
        ),
      )
    }

    drawerBody.replaceChildren(...bodyNodes)
    drawerBody.scrollTop = 0
    drawerFoot.replaceChildren(elClass('span', 'd1-drawer-hint mono-code', 'Esc đóng'), el('span', 'Zero-PII handoff'))
  }

  function renderProfileDrawer() {
    drawerPrevBtn.hidden = true
    drawerNextBtn.hidden = true
    drawerPosLabel.hidden = true
    drawerCodeLabel.textContent = 'Hồ sơ & phạm vi'
    drawerPanel.setAttribute('aria-label', 'Hồ sơ vận hành và lưu ý phạm vi')

    const callouts = elClass('div', 'callout-stack')
    const addCallout = (title: string, body: string | ReturnType<typeof annotateText>, tone?: 'caution' | 'ok') => {
      callouts.append(elClass('div', tone ? `context-callout is-${tone}` : 'context-callout', elClass('h3', 'context-callout-title', title), el('p', body)))
    }
    if (stage !== 'LIVE') addCallout(UI_COPY.results.calloutTitles.preBetaSanction, annotateText(guidance.preBetaSanctionNote), 'caution')
    const roleNote = guidance.smallTeamRoleNote
    if (roleNote.appliesToEntities.includes(report.entityKind)) addCallout(roleNote.title, annotateText(roleNote.body))
    if (report.edition === 'core') addCallout(UI_COPY.results.calloutTitles.coreDisclosure, profiles.core.disclosure)
    if (counts.NA === findings.length) addCallout(UI_COPY.results.calloutTitles.emptyNa, UI_COPY.results.emptyNaNote, 'caution')
    else if (open.length === 0) addCallout(UI_COPY.results.calloutTitles.calmOk, UI_COPY.results.calmOkNote, 'ok')

    const profileCard = elClass(
      'section',
      'scope-profile-card',
      elClass('h3', 'scope-profile-card-title', UI_COPY.results.scopeProfileHeading),
      elClass(
        'dl',
        'scope-kv-list',
        ...report.profile.map(entry => {
          const { label, value, note } = parseProfileEntry(entry)
          return elClass(
            'div',
            'scope-kv-row',
            elClass('dt', 'scope-kv-label', label || 'Thông tin'),
            elClass(
              'dd',
              'scope-kv-val',
              elClass('span', 'scope-kv-main', value),
              ...(note ? [elClass('span', 'scope-kv-note', note)] : []),
            ),
          )
        }),
      ),
    )

    const buildNoteAccordion = (heading: string, items: readonly string[]) => {
      const badge = elClass('span', 'scope-count-badge', String(items.length))
      badge.setAttribute('aria-label', `${items.length} mục`)
      const summaryTitle = elClass('span', 'scope-accordion-title', el('span', heading), badge)
      const list = elClass(
        'ul',
        'scope-note-list',
        ...items.map(s => {
          const { lead, rest } = splitNoteLeadIn(s)
          return elClass(
            'li',
            'scope-note-item',
            elClass('strong', 'scope-note-lead', lead),
            ...(rest ? [rest] : []),
          )
        }),
      )
      const accordion = details(summaryTitle, list)
      accordion.className = 'scope-accordion'
      return accordion
    }

    const scopeSection = elClass(
      'div',
      'scope-profile-section',
      profileCard,
      buildNoteAccordion(UI_COPY.results.scopeBoundaryHeading, UI_COPY.results.boundaryNotes),
      buildNoteAccordion(UI_COPY.results.scopeExcludedHeading, guidance.excludedFromPhase1),
    )

    drawerBody.replaceChildren(
      elClass('div', 'd1-drawer-heading', elClass('h2', 'd1-drawer-title', 'Hồ sơ vận hành & Phạm vi')),
      renderOperationalProfileCard(operationalProfile),
      ...(callouts.childElementCount ? [callouts] : []),
      scopeSection,
    )
    drawerBody.scrollTop = 0
    drawerFoot.replaceChildren(elClass('span', 'd1-drawer-hint mono-code', 'Esc đóng'), el('span', `Phát hành ${report.release}`))
  }

  function renderDrawerContent() {
    if (drawerMode === 'finding') renderFindingDrawer()
    else if (drawerMode === 'unknowns') renderUnknownsDrawer()
    else if (drawerMode === 'lawyer') renderLawyerDrawer()
    else if (drawerMode === 'profile') renderProfileDrawer()
  }

  drawerPrevBtn.onclick = () => stepDrawer(-1)
  drawerNextBtn.onclick = () => stepDrawer(1)
  drawerCloseBtn.onclick = closeDrawer
  drawerScrim.onclick = closeDrawer

  // Document listeners with automatic cleanup when unmounted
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

  function renderRow(f: Finding, shownList: Finding[], expandedByDefault = false): HTMLElement {
    const topicCode = byTopic.get(f.id) ?? f.id.slice(0, 2)
    const topicName = UI_COPY.results.topics[topicCode] ?? topicCode

    const summary = elClass(
      'summary',
      'reg-summary rule-summary',
      elClass('div', 'reg-badge-cell', statusBadge(f.status, KPI_SHORT_LABELS[f.status])),
      elClass(
        'div',
        'reg-main-cell',
        elClass('div', 'reg-title', formatPlainTitle(f.title)),
        elClass('div', f.status === 'NA' ? 'reg-sub rule-preview is-na-preview' : 'reg-sub rule-preview', actionSummaryText(f)),
      ),
      elClass('div', 'reg-meta', el('span', topicName), elClass('span', 'mono', f.id)),
    )

    const leftCol = elClass(
      'div',
      'reg-detail-col',
      elClass('div', 'rule-section', el('h3', UI_COPY.results.ruleWhy), el('p', annotateText(formatPlainWhy(f, id => question(id).title)))),
      elClass('div', 'rule-section', el('h3', UI_COPY.results.ruleCites), el('ul', ...f.cites.map(c => source(c.source, c.pin)))),
    )
    if (f.reference) {
      leftCol.append(
        elClass('div', 'rule-section', el('h3', UI_COPY.results.ruleSanction), el('p', annotateText(f.reference.guide)), el('ul', source(f.reference.source, f.reference.pin))),
      )
    }

    const rightCol = elClass('div', 'reg-detail-col')
    if (f.status !== 'NA' && f.status !== 'EXEMPT') {
      const actionHeading = f.status === 'GAP'
        ? UI_COPY.results.ruleActionGap
        : f.status === 'OK'
          ? UI_COPY.results.ruleActionOk
          : UI_COPY.results.ruleActionOther
      rightCol.append(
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
        rightCol.append(elClass('div', 'rule-section', el('h3', UI_COPY.results.ruleDossier), dossierBox))
      }
      const tips = guidance.operationalTips.filter(t => f.tipIds.includes(t.id))
      if (tips.length) {
        rightCol.append(
          elClass(
            'div',
            'rule-section',
            el('h3', UI_COPY.results.ruleTips),
            ...tips.map(tip => {
              const d = details(`${tip.label} · ${tip.title}`, el('p', annotateText(tip.body)))
              d.className = 'rule-subdetails'
              return d
            }),
          ),
        )
      }
    }
    if (f.note) {
      rightCol.append(elClass('div', 'rule-section', el('h3', UI_COPY.results.ruleNote), el('p', annotateText(formatPlainNote(f.note)))))
    }

    const bodyFootLeft = elClass('div', 'reg-body-actions')
    const drawerBtn = button('Mở bảng đọc chi tiết →', () => openFindingDrawer(f.id, shownList, drawerBtn), 'link-cta reg-open-drawer-btn')
    bodyFootLeft.append(drawerBtn)

    if (!readOnly) {
      const ids = f.trace.missing.length ? f.trace.missing : f.trace.decisive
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
      editDetails.className = 'rule-subdetails reg-edit-details'
      bodyFootLeft.append(editDetails)
    }

    const body = elClass(
      'div',
      'reg-body rule-body',
      elClass('div', 'reg-grid', leftCol, rightCol),
      elClass('div', 'reg-body-foot', bodyFootLeft, elClass('span', 'rule-ref-code', `${UI_COPY.results.ruleCodePrefix}: ${f.id}`)),
    )

    const box = elClass('details', 'reg-item rule-card', summary, body)
    box.dataset.rule = f.id
    box.dataset.status = f.status
    box.open = expandedByDefault
    return box
  }

  function matchesSearch(f: Finding): boolean {
    const q = normalizeSearchText(searchQuery)
    if (!q) return true
    const hay = searchIndex.get(f.id) ?? ''
    return q.split(/\s+/).every(tok => hay.includes(tok))
  }

  function matchesRow(f: Finding): boolean {
    if (activeTopic && byTopic.get(f.id) !== activeTopic) return false
    if (!matchesSearch(f)) return false
    if (isolatedStatus) return f.status === isolatedStatus
    if (activeTab === 'ALL') return true
    if (activeTab === 'ACTIONABLE') return ACTIONABLE_STATUSES.includes(f.status)
    return f.status === activeTab
  }

  function syncIndicators() {
    for (const btn of countButtons) {
      const active = isolatedStatus === btn.dataset.statusCard
      btn.classList.toggle('is-active', active)
      btn.setAttribute('aria-pressed', String(active))
    }
    for (const t of tabButtons) {
      const active = !isolatedStatus && activeTab === t.id
      t.btn.classList.toggle('is-active', active)
      t.btn.setAttribute('aria-pressed', String(active))
    }
    for (const [code, btn] of domainButtons) {
      const active = activeTopic === code
      btn.classList.toggle('is-active', active)
      btn.setAttribute('aria-pressed', String(active))
      const stat = topicStatsMap.get(code)
      const cntEl = btn.querySelector<HTMLElement>('.v3-domain-cnt')
      if (stat && cntEl) {
        if (isolatedStatus) {
          const stCount = stat.counts[isolatedStatus]
          cntEl.textContent = `${stCount}/${stat.total}`
          btn.classList.toggle('is-dimmed', stCount === 0)
        } else {
          cntEl.textContent = `${stat.work}/${stat.total}`
          btn.classList.remove('is-dimmed')
        }
      }
    }
    if (isolatedStatus) fieldChart.dataset.activeStatus = isolatedStatus
    else delete fieldChart.dataset.activeStatus

    if (isolatedStatus) {
      const label = KPI_SHORT_LABELS[isolatedStatus]
      const rm = el('button', '×') as HTMLButtonElement
      rm.type = 'button'
      rm.setAttribute('aria-label', `Bỏ lọc trạng thái ${label}`)
      rm.onclick = () => {
        isolatedStatus = null
        activeTab = defaultTab
        renderRegister()
      }
      topicFilterPillSlot.replaceChildren(elClass('span', 'filter-chip', `Đang lọc: ${label} `, rm))
      topicFilterPillSlot.hidden = false
    } else {
      topicFilterPillSlot.replaceChildren()
      topicFilterPillSlot.hidden = true
    }

    const chips: HTMLElement[] = []
    if (activeTopic) {
      const name = UI_COPY.results.topics[activeTopic] ?? activeTopic
      const rm = el('button', '×') as HTMLButtonElement
      rm.type = 'button'
      rm.setAttribute('aria-label', `Bỏ lọc lĩnh vực ${name}`)
      rm.onclick = () => {
        activeTopic = ''
        renderRegister()
      }
      chips.push(elClass('span', 'filter-chip', `Lĩnh vực: ${name} `, rm))
    }
    if (isolatedStatus) {
      const label = KPI_SHORT_LABELS[isolatedStatus]
      const rm = el('button', '×') as HTMLButtonElement
      rm.type = 'button'
      rm.setAttribute('aria-label', `Bỏ lọc trạng thái ${label}`)
      rm.onclick = () => {
        isolatedStatus = null
        activeTab = defaultTab
        renderRegister()
      }
      chips.push(elClass('span', 'filter-chip', `Đang lọc: ${label} `, rm))
    }
    activeChipsSlot.replaceChildren(...chips)
    activeChipsSlot.hidden = chips.length === 0
  }

  function renderRegister(openRuleId?: string) {
    syncIndicators()
    const shown = ordered.filter(matchesRow)
    if (!shown.length) {
      const trimmed = searchQuery.trim()
      const msg = trimmed ? UI_COPY.results.emptySearch(trimmed) : UI_COPY.results.emptyFilter
      const resetBtn = button(UI_COPY.results.showAllBtn, () => {
        activeTopic = ''
        isolatedStatus = null
        activeTab = 'ALL'
        searchQuery = ''
        searchInput.value = ''
        searchClearBtn.hidden = true
        searchKbd.hidden = false
        renderRegister()
      }, 'btn-sm')
      listContainer.replaceChildren(elClass('div', 'criteria-empty-state', el('p', msg), elClass('div', 'criteria-empty-actions', resetBtn)))
      return
    }
    listContainer.replaceChildren(...shown.map(f => renderRow(f, shown, openRuleId === f.id)))
  }

  function jumpToRule(ruleId: string) {
    let target = listContainer.querySelector<HTMLDetailsElement>(`[data-rule="${ruleId}"]`)
    if (!target) {
      activeTopic = ''
      isolatedStatus = null
      activeTab = 'ALL'
      searchQuery = ''
      searchInput.value = ''
      searchClearBtn.hidden = true
      searchKbd.hidden = false
      renderRegister(ruleId)
      target = listContainer.querySelector<HTMLDetailsElement>(`[data-rule="${ruleId}"]`)
    }
    if (!target) return
    target.open = true
    target.classList.remove('is-highlighted')
    raf(() => target?.classList.add('is-highlighted'))
    target.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
    target.querySelector('summary')?.focus({ preventScroll: true })
    window.setTimeout(() => target?.classList.remove('is-highlighted'), 1600)
  }

  function toggleDomain(code: string) {
    activeTopic = activeTopic === code ? '' : code
    if (activeTopic) activeTab = 'ALL'
    renderRegister()
    if (activeTopic) dutiesSection.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
  }

  function printAll() {
    settleCounts()
    const snapshot = shell.cloneNode(true) as HTMLElement
    for (const c of snapshot.querySelectorAll('.count-card.is-active')) c.classList.remove('is-active')
    for (const dOpen of snapshot.querySelectorAll('.d1-drawer, .d1-scrim')) {
      dOpen.classList.remove('is-open')
      ;(dOpen as HTMLElement).hidden = true
    }
    const cards = snapshot.querySelector('[data-cards]')!
    cards.replaceChildren(...ordered.map(f => renderRow(f, ordered, true)))
    for (const d of snapshot.querySelectorAll('details')) d.open = true
    shell.replaceWith(snapshot)
    try { window.print() } finally { snapshot.replaceWith(shell) }
  }

  // =========================================================================
  // BLOCK 1: HERO BAND (2-COL 1fr auto) + UNIFIED SPLIT EXPORT CONTROL
  // =========================================================================
  const editTopBtn = elClass(
    'button',
    'btn-ghost-link res-hero-edit-btn',
    svgIcon('arrow-left', 'icon icon-xs'),
    el('span', 'Sửa câu trả lời'),
  ) as HTMLButtonElement
  editTopBtn.type = 'button'
  editTopBtn.setAttribute('aria-label', 'Sửa câu trả lời')
  editTopBtn.onclick = opts?.onOpenSummary ? opts.onOpenSummary : () => edit('S01', { fromResults: true })

  const startOwnTopBtn = elClass(
    'button',
    isSample
      ? (pausedSession
          ? 'btn res-hero-start-btn res-hero-start-secondary'
          : 'btn btn-primary primary res-hero-start-btn res-hero-start-primary')
      : 'btn-ghost-link res-hero-start-btn',
    el('span', pausedSession ? UI_COPY.sample.startNewBtn : UI_COPY.sample.startOwnBtn),
    svgIcon('arrow-right', 'icon icon-xs'),
  ) as HTMLButtonElement
  startOwnTopBtn.type = 'button'
  startOwnTopBtn.onclick = () => opts?.onStartOwn?.()

  const heroPdfBtn = elClass(
    'button',
    isSample
      ? 'btn export-btn-primary export-split-main res-hero-pdf-btn res-hero-pdf-btn--secondary'
      : 'btn btn-primary primary export-btn-primary export-split-main res-hero-pdf-btn',
    svgIcon('download', 'icon icon-sm'),
    el('span', isSample ? UI_COPY.sample.exportPdf : UI_COPY.results.heroPdfBtn),
  ) as HTMLButtonElement
  heroPdfBtn.type = 'button'
  heroPdfBtn.onclick = () => {
    if (!triggerPdfExport(exportDock, heroPdfBtn)) {
      exportDock.querySelector<HTMLButtonElement>('.export-btn-primary')?.click()
    }
  }

  const heroMenuId = 'hero-export-format-menu'
  const heroExportMenu = elClass('div', 'export-split-menu hero-export-menu')
  heroExportMenu.id = heroMenuId
  heroExportMenu.setAttribute('role', 'menu')
  heroExportMenu.hidden = true

  const closeExportMenu = (returnFocus = false) => {
    if (heroExportMenu.hidden) return
    heroExportMenu.hidden = true
    heroMoreBtn.setAttribute('aria-expanded', 'false')
    if (returnFocus) heroMoreBtn.focus?.()
  }

  const heroMoreBtn = elClass(
    'button',
    isSample
      ? 'btn export-split-toggle res-hero-more-btn res-hero-more-btn--secondary'
      : 'btn btn-primary primary export-split-toggle res-hero-more-btn',
    svgIcon('chevron-down', 'icon icon-xs export-split-chev'),
  ) as HTMLButtonElement
  heroMoreBtn.type = 'button'
  heroMoreBtn.setAttribute('aria-label', UI_COPY.export.moreFormatsAria)
  heroMoreBtn.setAttribute('aria-haspopup', 'menu')
  heroMoreBtn.setAttribute('aria-expanded', 'false')
  heroMoreBtn.setAttribute('aria-controls', heroMenuId)

  const makeHeroExportItem = (
    cls: string,
    lead: Node,
    label: string,
    desc: string,
    ext: string,
    ariaLabel: string,
    onSelect: () => void,
  ) => {
    const btn = elClass(
      'button',
      `export-split-item hero-export-item ${cls}`,
      lead,
      elClass('span', 'export-split-text', el('strong', label), el('span', desc)),
      elClass('span', 'export-split-ext-dot export-mono', ext),
    ) as HTMLButtonElement
    btn.type = 'button'
    btn.setAttribute('role', 'menuitem')
    btn.setAttribute('aria-label', ariaLabel)
    btn.onclick = () => {
      closeExportMenu()
      onSelect()
    }
    return btn
  }

  const heroWordBtn = makeHeroExportItem(
    'res-hero-word-btn',
    elClass('span', 'export-split-ext is-doc', 'DOC'),
    isSample ? UI_COPY.sample.exportWord : UI_COPY.export.downloadDocx,
    UI_COPY.export.docxDesc,
    '.docx',
    isSample ? UI_COPY.sample.exportWord : 'Xuất Word (.docx)',
    triggerWordExport,
  )

  const heroMdBtn = makeHeroExportItem(
    'res-hero-md-btn',
    elClass('span', 'export-split-ext is-md', 'MD'),
    isSample ? UI_COPY.sample.exportMarkdown : UI_COPY.export.downloadMd,
    UI_COPY.export.mdDesc,
    '.md',
    isSample ? UI_COPY.sample.exportMarkdown : 'Xuất Markdown (.md)',
    triggerMdExport,
  )

  const heroMenuDivider = elClass('div', 'export-split-divider')
  heroMenuDivider.setAttribute('role', 'separator')

  const heroPrintLabel = isSample ? UI_COPY.sample.exportPrint : 'In báo cáo A4'
  const heroPrintBtn = makeHeroExportItem(
    'res-hero-print-btn',
    elClass('span', 'export-split-ext is-print', svgIcon('printer', 'icon icon-xs')),
    heroPrintLabel,
    isSample ? UI_COPY.sample.exportPrintDesc : 'Mở hộp thoại in của trình duyệt',
    '',
    heroPrintLabel,
    () => { if (current()) printAll() },
  )

  const heroMenuItems = [heroWordBtn, heroMdBtn, heroPrintBtn]
  heroExportMenu.append(heroWordBtn, heroMdBtn, heroMenuDivider, heroPrintBtn)

  const openExportMenu = (focusTarget?: 'first' | 'last') => {
    if (!heroExportMenu.hidden) return
    heroExportMenu.hidden = false
    heroMoreBtn.setAttribute('aria-expanded', 'true')
    if (focusTarget === 'first') heroMenuItems[0].focus?.()
    else if (focusTarget === 'last') heroMenuItems[heroMenuItems.length - 1].focus?.()
  }

  heroMoreBtn.onclick = e => {
    e.stopPropagation()
    if (heroExportMenu.hidden) openExportMenu()
    else closeExportMenu()
  }

  heroMoreBtn.onkeydown = e => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      openExportMenu('first')
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      openExportMenu('last')
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (heroExportMenu.hidden) openExportMenu('first')
      else closeExportMenu()
    }
  }

  heroExportMenu.onkeydown = e => {
    const idx = heroMenuItems.indexOf(document.activeElement as HTMLButtonElement)
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      heroMenuItems[(idx + 1 + heroMenuItems.length) % heroMenuItems.length].focus?.()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      heroMenuItems[(idx - 1 + heroMenuItems.length) % heroMenuItems.length].focus?.()
    } else if (e.key === 'Home') {
      e.preventDefault()
      heroMenuItems[0].focus?.()
    } else if (e.key === 'End') {
      e.preventDefault()
      heroMenuItems[heroMenuItems.length - 1].focus?.()
    } else if (e.key === 'Tab') {
      closeExportMenu()
    }
  }

  const heroExportGroup = elClass(
    'div',
    `export-split-wrap hero-export-group${isSample ? ' is-sample-export' : ''}`,
    heroPdfBtn,
    heroMoreBtn,
    heroExportMenu,
  )

  document.addEventListener('click', e => {
    if (!checkMounted()) return
    if (!heroExportMenu.hidden && !heroExportGroup.contains(e.target as Node)) {
      closeExportMenu()
    }
  }, { signal: docAc.signal })

  const heroFacts = elClass(
    'div',
    'hero-facts page-facts',
    el('span', el('strong', guidance.entityLabels[report.entityKind])),
    elClass('span', 'sep', '·'),
    el('span', guidance.stageLabels[stage]),
    elClass('span', 'sep', '·'),
    elClass('span', 'tnum', `${findings.length} nghĩa vụ`),
    elClass('span', 'sep', '·'),
    elClass('span', 'tnum', `${sourceCount} văn bản luật VN`),
  )

  const heroReleaseMeta = elClass(
    'div',
    'hero-release-meta tnum',
    elClass('span', 'hero-release-tag', report.release),
    elClass('span', 'hero-release-time', created),
  )

  const heroActionsChildren: HTMLElement[] = []
  if (isSample) {
    if (opts?.onStartOwn) heroActionsChildren.push(startOwnTopBtn)
    heroActionsChildren.push(heroExportGroup)
  } else {
    heroActionsChildren.push(heroExportGroup)
    heroActionsChildren.push(elClass('div', 'hero-actions-sub', editTopBtn))
  }

  const heroBand = elClass(
    'header',
    'r1-hero-band hero-band',
    elClass(
      'div',
      'hero-grid',
      elClass(
        'div',
        'hero-copy',
        elClass(
          'div',
          'hero-eyebrow',
          el('span', isSample ? UI_COPY.sample.eyebrow : 'Báo cáo tự rà soát pháp lý'),
        ),
        elClass('h1', 'hero-h1', UI_COPY.results.title),
        elClass('div', 'hero-meta-line', heroFacts, heroReleaseMeta),
      ),
      elClass(
        'div',
        `hero-actions${isSample ? ' hero-actions-sample' : ''}`,
        ...heroActionsChildren,
      ),
    ),
  )

  // =========================================================================
  // BLOCK 2: FULL-WIDTH 1180px 6-CELL KPI LEDGER + 3px DIST-BAR
  // =========================================================================
  const countsGrid = elClass('div', 'kpi-grid-6 counts-grid')
  countsGrid.setAttribute('aria-label', UI_COPY.results.countsAria)

  for (const st of STATUS_ORDER) {
    const fullLabel = policy.statusLabels[st]
    const val = counts[st]
    const isZero = val === 0
    const numEl = elClass('span', 'count-card-val kpi-tile-num', String(val))
    numEl.dataset.target = String(val)

    const btn = elClass(
      'button',
      `kpi-tile count-card ${st}${st === 'NA' ? ' is-na' : ''}${ACTIONABLE_STATUSES.includes(st) && val > 0 ? ' has-items' : ''}${isZero ? ' is-zero' : ' has-count'}`,
      elClass(
        'div',
        'kpi-tile-head',
        elClass('span', `kpi-tile-ic st-ic-${st}`, svgIcon(`status-${st}` as IconName, 'icon status-icon')),
        el('span', KPI_SHORT_LABELS[st]),
      ),
      elClass('div', 'kpi-tile-body', numEl, elClass('span', 'kpi-tile-hint', KPI_HINTS[st])),
    ) as HTMLButtonElement
    btn.type = 'button'
    btn.disabled = isZero
    btn.dataset.statusCard = st
    btn.setAttribute('aria-pressed', 'false')
    btn.setAttribute('aria-label', isZero ? `${fullLabel}: 0 mục` : `Lọc danh sách theo ${fullLabel}: ${val} mục`)
    btn.onclick = () => {
      if (isZero) return
      isolatedStatus = isolatedStatus === st ? null : st
      if (isolatedStatus) activeTab = 'ALL'
      renderRegister()
    }
    countButtons.push(btn)
    countsGrid.append(btn)
  }

  const distBar = elClass('div', 'dist-bar status-dist-bar')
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

  const unknownBannerBtn = button(UI_COPY.results.unknownBannerCta, () => {
    showDrawer('unknowns', unknownBannerBtn)
  }, 'btn-sm')
  const unknownBanner = counts.UNKNOWN > 0
    ? elClass(
        'div',
        'd1-unknown-banner',
        elClass(
          'div',
          'd1-unknown-banner-copy',
          elClass('strong', '', UI_COPY.results.unknownBannerTitle(counts.UNKNOWN)),
        ),
        unknownBannerBtn,
      )
    : null

  const overviewPanel = elClass(
    'section',
    'res-section res-overview',
    heroBand,
    elClass('div', 'kpi-band-card overview-panel', countsGrid, ...(distBar.children.length ? [distBar] : [])),
    ...(sc01Card ? [sc01Card] : []),
    ...(unknownBanner ? [unknownBanner] : []),
  )
  overviewPanel.dataset.section = 'overview'

  // =========================================================================
  // BLOCK 3: 1.32fr / 1fr EXEC SPLIT (ALIGN-ITEMS: STRETCH, FLUSH BOTTOM)
  // =========================================================================
  let prioritySection: HTMLElement | null = null
  if (firstThree.length) {
    const priorityGrid = elClass('div', 'priority-grid prio-list')
    firstThree.forEach((id, idx) => {
      const f = findings.find(item => item.id === id)!
      const rowTone = f.status === 'REVIEW' ? ' is-review' : f.status === 'UNKNOWN' ? ' is-unknown' : ''
      const primaryCite = f.cites[0]
      const citeLabel = primaryCite ? `${SHORT_CITE_LABELS[primaryCite.source] ?? primaryCite.source}${primaryCite.pin ? ` · ${primaryCite.pin}` : ''}` : ''

      const detailBtn = elClass(
        'button',
        'link-cta btn-jump-rule',
        el('span', UI_COPY.results.priorityDetailBtn),
        svgIcon('arrow-right', 'icon icon-xs prio-cta-arrow'),
      ) as HTMLButtonElement
      detailBtn.type = 'button'
      detailBtn.onclick = () => {
        openFindingDrawer(id, openForList.length ? openForList : ordered, detailBtn)
      }

      const pCard = elClass(
        'article',
        `priority-card prio-row${rowTone}`,
        elClass(
          'div',
          'prio-top',
          elClass(
            'div',
            'prio-top-left',
            elClass('span', 'priority-rank prio-num', `0${idx + 1}`),
            elClass('span', 'sr-only', UI_COPY.results.priorityRank(idx)),
            statusBadge(f.status, KPI_SHORT_LABELS[f.status]),
          ),
          detailBtn,
        ),
        elClass('h3', 'priority-title prio-title', formatPlainTitle(f.title)),
        elClass('p', 'priority-body prio-act', annotateText(formatPlainAction(f.action))),
        elClass(
          'div',
          'priority-owner prio-meta',
          elClass('span', 'prio-meta-owner', `${UI_COPY.results.priorityOwnerLabel} `, el('strong', f.owner)),
          ...(citeLabel ? [elClass('span', 'prio-meta-cite', citeLabel)] : []),
          ...(!readOnly && f.status === 'UNKNOWN' && f.trace.missing.length
            ? [button('Trả lời câu còn thiếu', () => edit(f.trace.missing[0], { fromResults: true, returnRuleId: id }), 'link-cta btn-unknown-fix')]
            : []),
        ),
      )
      pCard.dataset.priorityRule = id
      priorityGrid.append(pCard)
    })

    const remainingOpen = Math.max(0, open.length - firstThree.length)
    const footText = remainingOpen > 0
      ? el('span', 'Còn ', elClass('strong', 'tnum prio-foot-num', String(remainingOpen)), ' mục cần xử lý khác')
      : el('span', 'Toàn bộ nghĩa vụ cần xử lý đã hiển thị ở trên')
    const jumpRegisterBtn = button('Xem danh mục ↓', () => {
      dutiesSection.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
    }, 'link-cta')

    prioritySection = elClass(
      'section',
      'res-section res-priorities panel exec-left',
      elClass(
        'div',
        'panel-head',
        elClass('h2', 'panel-title', guidance.priorityHeadings[stage]),
        elClass('span', 'panel-sub', UI_COPY.results.prioritiesNote),
      ),
      priorityGrid,
      elClass('div', 'panel-foot', footText, jumpRegisterBtn),
    )
    prioritySection.dataset.section = 'priorities'
  }

  const fieldChart = elClass('div', 'd1-field-chart v3-domain-list')
  for (const t of topicStats) {
    const bar = elClass('span', 'v3-domain-bar')
    for (const st of STATUS_ORDER) {
      if (t.counts[st] <= 0) continue
      const seg = elClass('span', `topic-seg ${st}`)
      seg.style.flexGrow = String(t.counts[st])
      bar.append(seg)
    }
    const nameEl = elClass('span', 'v3-domain-name', t.name)
    nameEl.title = t.name
    const rowBtn = elClass(
      'button',
      'v3-domain-row',
      nameEl,
      bar,
      elClass('span', 'v3-domain-cnt tnum', `${t.work}/${t.total}`),
    ) as HTMLButtonElement
    rowBtn.type = 'button'
    rowBtn.dataset.topic = t.code
    rowBtn.setAttribute('aria-pressed', 'false')
    rowBtn.setAttribute('aria-label', UI_COPY.results.topicTileAria(t.name, t.total, t.work))
    rowBtn.onclick = () => toggleDomain(t.code)
    domainButtons.set(t.code, rowBtn)
    fieldChart.append(rowBtn)
  }

  const domainLegend = elClass('div', 'v3-domain-legend')
  domainLegend.setAttribute('aria-label', 'Chú giải màu trạng thái')
  for (const st of STATUS_ORDER) {
    if (counts[st] <= 0) continue
    domainLegend.append(
      elClass(
        'span',
        'v3-domain-legend-item',
        elClass('span', `v3-domain-legend-dot topic-seg ${st}`),
        el('span', KPI_SHORT_LABELS[st]),
      ),
    )
  }

  const topicDesk = elClass(
    'section',
    'res-section res-topic-desk panel',
    elClass(
      'div',
      'panel-head v3-domain-head',
      elClass(
        'div',
        'v3-domain-head-copy',
        elClass('h2', 'panel-title', 'Phân bổ theo 9 lĩnh vực pháp lý'),
      ),
      topicFilterPillSlot,
    ),
    fieldChart,
    ...(domainLegend.children.length ? [domainLegend] : []),
  )
  topicDesk.dataset.section = 'topics'

  const lawyerBtn = button('Chuẩn bị tóm tắt gửi Luật sư →', () => showDrawer('lawyer', lawyerBtn), 'btn-sm btn-primary primary')
  const profileBtn = button('Xem hồ sơ vận hành', () => showDrawer('profile', profileBtn), 'btn-sm')
  const lawyerCard = elClass(
    'aside',
    'lawyer-card',
    el('h3', 'Hồ sơ vận hành & Tham vấn Luật Tân Sơn'),
    el('p', 'Liên hệ luật sư để tư vấn.'),
    elClass('div', 'lawyer-card-actions', lawyerBtn, profileBtn),
  )

  const execGrid = elClass(
    'div',
    prioritySection ? 'd1-exec-grid exec-grid' : 'd1-exec-grid exec-grid is-single',
    ...(prioritySection ? [prioritySection] : []),
    elClass('div', 'exec-right', topicDesk, lawyerCard),
  )

  // =========================================================================
  // BLOCK 4: FULL-WIDTH OBLIGATION REGISTER (1 TOOLBAR ROW + 3-COL ROWS)
  // =========================================================================
  const tabSpecs: { id: RegisterTab; label: string; count: number }[] = [
    { id: 'ACTIONABLE', label: 'Cần xử lý', count: open.length },
    { id: 'OK', label: 'Đã có', count: counts.OK },
    { id: 'EXEMPT', label: 'Được miễn', count: counts.EXEMPT },
    { id: 'NA', label: 'Không áp dụng', count: counts.NA },
    { id: 'ALL', label: 'Tất cả', count: findings.length },
  ]

  const tabRail = elClass('div', 'duty-tab-rail tab-rail')
  tabRail.setAttribute('role', 'group')
  tabRail.setAttribute('aria-label', UI_COPY.results.filterStatusLabel)
  for (const spec of tabSpecs) {
    const btn = elClass(
      'button',
      'duty-tab tab-btn',
      el('span', spec.label),
      elClass('span', 'cnt duty-tab-count', String(spec.count)),
    ) as HTMLButtonElement
    btn.type = 'button'
    btn.dataset.filterChip = spec.id
    btn.setAttribute('aria-pressed', 'false')
    btn.onclick = () => {
      activeTab = spec.id
      isolatedStatus = null
      renderRegister()
    }
    tabButtons.push({ id: spec.id, btn })
    tabRail.append(btn)
  }

  tabRail.addEventListener('keydown', e => {
    const tabs = tabButtons.map(t => t.btn)
    const idx = tabs.indexOf(document.activeElement as HTMLButtonElement)
    if (idx < 0) return
    let next = -1
    if (e.key === 'ArrowRight') next = (idx + 1) % tabs.length
    else if (e.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = tabs.length - 1
    if (next >= 0) {
      e.preventDefault()
      tabs[next].focus()
      tabs[next].click()
    }
  })

  const regToolbar = elClass(
    'div',
    'reg-toolbar',
    elClass('div', 'reg-toolbar-left', tabRail, activeChipsSlot),
    searchField,
  )

  const dutiesSection = elClass('section', 'res-section res-duties reg-card', regToolbar, listContainer)
  dutiesSection.dataset.section = 'duties'

  // Thin 1-line footnote below Register
  const footnote = elClass(
    'footer',
    'reg-footnote',
    elClass('p', 'reg-footnote-disclaimer', report.disclaimer),
    ...(!readOnly && opts?.onStartAnother
      ? [button(UI_COPY.results.bottomNextFlowBtn, opts.onStartAnother, 'link-cta reg-new-survey-btn')]
      : []),
  )

  // Keyboard & print listeners
  document.addEventListener('keydown', e => {
    if (!checkMounted()) return
    const activeEl = document.activeElement as HTMLElement | null
    const tag = activeEl?.tagName
    const inField = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || activeEl?.isContentEditable
    if (e.key === 'Escape') {
      if (!heroExportMenu.hidden) {
        e.preventDefault()
        closeExportMenu(true)
        return
      }
      if (drawerMode) {
        e.preventDefault()
        closeDrawer()
        return
      }
    }
    if (e.key === 'Tab' && drawerMode) {
      const focusables = drawerFocusables()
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
    if (drawerMode === 'finding' && !inField) {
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

  const printState: HTMLDetailsElement[] = []
  window.addEventListener('beforeprint', () => {
    if (!shell.isConnected) {
      docAc.abort()
      return
    }
    settleCounts()
    printState.length = 0
    for (const d of shell.querySelectorAll<HTMLDetailsElement>('details')) {
      if (!d.open) {
        printState.push(d)
        d.open = true
      }
    }
  }, { signal: docAc.signal })
  window.addEventListener('afterprint', () => {
    for (const d of printState) d.open = false
    printState.length = 0
  }, { signal: docAc.signal })

  const mainCol = elClass(
    'div',
    'd1-main d1-body',
    overviewPanel,
    execGrid,
    dutiesSection,
    footnote,
  )
  shell.append(mainCol, drawerScrim, drawerPanel)
  renderRegister()

  raf(() => {
    tagReveal(shell)
    observeReveal(shell)
    runCountUp()
    if (initialRuleId) jumpToRule(initialRuleId)
  })

  return shell
}
