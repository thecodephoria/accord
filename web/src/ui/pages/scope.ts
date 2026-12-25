import { scheduleZ } from '../../../../data/phase1.json'
import { edition, guidance, policy, profiles } from '../../gate'
import type { Status } from '../../types'
import type { InfoPageContext } from '../app'
import { UI_COPY } from '../copy'
import { formatSourceNote, normalizeSearchText } from '../display-text'
import { button, el, elClass, statusBadge, svgIcon, type IconName } from '../dom'
import { buildTopicCard } from '../home'
import { GLOSSARY_TERMS } from '../glossary-data'
import { LAW_TOPIC_PAGES } from '../seo'
import { factStrong, formatVnDate, pageHero } from './shared'

type LawGroup = 'ALL' | 'PERSONAL' | 'DATA' | 'CYBER' | 'AI' | 'SANCTION' | 'PENDING'

interface RichSourceEntry {
  title: string
  url: string
  kind: string
  effectiveDate?: string
  note?: string
  supplementaryUrls?: { label: string; url: string }[]
}

interface SourceRowData {
  id: string
  title: string
  note: string
  effectiveDate: string
  group: Exclude<LawGroup, 'ALL'>
  groupLabel: string
  url: string | null
  supplementaryUrls: { label: string; url: string }[]
}

const STATUS_ORDER: Status[] = ['GAP', 'REVIEW', 'UNKNOWN', 'OK', 'EXEMPT', 'NA']

const SOURCE_TO_GROUP: Record<string, Exclude<LawGroup, 'ALL'>> = {
  P: 'PERSONAL',
  G: 'PERSONAL',
  M: 'PERSONAL',
  D: 'DATA',
  H: 'DATA',
  Q: 'DATA',
  N: 'CYBER',
  K: 'CYBER',
  R: 'CYBER',
  A: 'AI',
  I: 'AI',
  J: 'AI',
  V: 'SANCTION',
  W: 'SANCTION',
  Z: 'PENDING',
}

function docLink(url: string, text: string, ariaLabel: string, className = 'info-ext-link'): HTMLAnchorElement {
  const parts = text.trim().split(/\s+/)
  const tailWord = parts.pop() ?? text
  const headText = parts.length ? `${parts.join(' ')} ` : ''
  const tail = elClass('span', 'ext-link-tail', tailWord, svgIcon('external', 'icon icon-xs'))
  const link = el('a', ...(headText ? [headText] : []), tail)
  link.className = className
  link.href = url
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  link.title = 'Mở liên kết ngoài ở tab mới · Không gửi dữ liệu phiên'
  link.setAttribute('aria-label', `${ariaLabel} (mở tab mới · không gửi dữ liệu phiên)`)
  return link
}

function buildSourceRows(activeSourceIds: string[]): SourceRowData[] {
  const rows: SourceRowData[] = []
  for (const id of activeSourceIds) {
    const raw = policy.sources[id] as RichSourceEntry | undefined
    if (!raw) continue
    const group = SOURCE_TO_GROUP[id] ?? (raw.kind === 'sanction' ? 'SANCTION' : 'DATA')
    rows.push({
      id,
      title: raw.title,
      note: formatSourceNote(raw.note ?? ''),
      effectiveDate: formatVnDate(raw.effectiveDate),
      group,
      groupLabel: UI_COPY.scopePage.lawGroups[group],
      url: raw.url ?? null,
      supplementaryUrls: Array.isArray(raw.supplementaryUrls) ? raw.supplementaryUrls : [],
    })
  }

  const zRaw = policy.sources[scheduleZ.sourceId] as RichSourceEntry | undefined
  rows.push({
    id: scheduleZ.sourceId,
    title: zRaw?.title ?? scheduleZ.title,
    note: formatSourceNote(zRaw?.note ?? 'Chưa áp dụng để kết luận hiện hành; hệ thống sẽ cập nhật khi đến mốc hiệu lực.'),
    effectiveDate: formatVnDate(zRaw?.effectiveDate ?? scheduleZ.effectiveDate),
    group: 'PENDING',
    groupLabel: UI_COPY.scopePage.lawGroups.PENDING,
    url: zRaw?.url ?? null,
    supplementaryUrls: Array.isArray(zRaw?.supplementaryUrls) ? zRaw.supplementaryUrls : [],
  })

  return rows
}

interface ExcludedMeta {
  icon: IconName
  title: string
  pending?: boolean
}

function classifyExclusion(text: string): ExcludedMeta {
  if (/39\/2026|chưa tính vào kết quả/i.test(text)) {
    return { icon: 'clock', title: 'Văn bản sắp hiệu lực', pending: true }
  }
  if (/đăng ký kinh doanh|thuế/i.test(text)) {
    return { icon: 'scale', title: 'Kinh doanh & thuế' }
  }
  if (/bản quyền|mã nguồn ai/i.test(text)) {
    return { icon: 'sparkle', title: 'Bản quyền AI' }
  }
  if (/chuyên ngành/i.test(text)) {
    return { icon: 'shield', title: 'Giấy phép chuyên ngành' }
  }
  if (/quét lỗ hổng|mã nguồn tự động/i.test(text)) {
    return { icon: 'bug', title: 'Kiểm tra kỹ thuật' }
  }
  return { icon: 'info', title: 'Nội dung khác' }
}

export function renderScopePage(ctx: InfoPageContext): HTMLElement {
  const activeProfile = profiles[edition]
  const activeSourceIds: string[] = activeProfile?.sources ?? Object.keys(policy.sources)
  const activeRuleIds: string[] = activeProfile?.rules ?? policy.rules.map(r => r.id)
  const zCutoffVn = formatVnDate(scheduleZ.cutoffDate)

  const page = elClass('article', 'info-page scope-page')

  const startLink = el('a', UI_COPY.scopePage.startCta)
  startLink.className = 'btn btn-primary scope-start-cta'
  startLink.href = '/'
  startLink.dataset.page = 'home'

  const head = pageHero({
    title: UI_COPY.scopePage.title,
    lead: UI_COPY.scopePage.lead,
    actions: [startLink],
    facts: [
      { label: 'Đối chiếu', icon: 'list-checks', value: [factStrong(`${activeRuleIds.length} nghĩa vụ`), ' · 6 trạng thái kết quả'] },
      { label: 'Văn bản luật', icon: 'scale', value: [factStrong(`${activeSourceIds.length} đang áp dụng`), ' · 1 văn bản sắp hiệu\u00A0lực'] },
      { label: 'Mốc cập nhật', icon: 'clock', value: [factStrong(formatVnDate(policy.asOf)), ' · bản ', elClass('span', 'nowrap-token', policy.release)] },
    ],
  })

  // =========================================================================
  // 1. Legal Source Directory with Refined Filter Chips + Tabular Counts
  // =========================================================================
  const sourceRows = buildSourceRows(activeSourceIds)
  const countByGroup = (group: LawGroup) =>
    group === 'ALL' ? sourceRows.length : sourceRows.filter(r => r.group === group).length

  const groupOrder: LawGroup[] = ['ALL', 'PERSONAL', 'DATA', 'CYBER', 'AI', 'SANCTION', 'PENDING']
  let activeFilter: LawGroup = 'ALL'
  let searchQuery = ''
  const filterButtons: HTMLButtonElement[] = []

  const searchIndex = new Map<string, string>()
  for (const row of sourceRows) {
    const supp = row.supplementaryUrls.map(s => s.label).join(' ')
    searchIndex.set(
      row.id,
      normalizeSearchText([row.title, row.note, row.groupLabel, row.effectiveDate, supp].filter(Boolean).join(' ')),
    )
  }

  const filterBar = elClass('div', 'scope-filter-bar tab-rail')
  filterBar.setAttribute('role', 'group')
  filterBar.setAttribute('aria-label', UI_COPY.scopePage.filterAria)
  filterBar.onkeydown = e => {
    const idx = filterButtons.indexOf(document.activeElement as HTMLButtonElement)
    if (idx < 0) return
    let next = -1
    if (e.key === 'ArrowRight') next = (idx + 1) % filterButtons.length
    else if (e.key === 'ArrowLeft') next = (idx - 1 + filterButtons.length) % filterButtons.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = filterButtons.length - 1
    if (next >= 0) {
      e.preventDefault()
      filterButtons[next].focus()
      filterButtons[next].click()
    }
  }

  const searchInput = el('input') as HTMLInputElement
  searchInput.type = 'search'
  searchInput.id = 'scope-search'
  searchInput.className = 'search-input'
  searchInput.autocomplete = 'off'
  searchInput.placeholder = UI_COPY.scopePage.searchPlaceholder
  searchInput.setAttribute('aria-label', UI_COPY.scopePage.searchAria)

  const searchClearBtn = elClass('button', 'search-clear-btn', svgIcon('close', 'icon icon-xs')) as HTMLButtonElement
  searchClearBtn.type = 'button'
  searchClearBtn.setAttribute('aria-label', UI_COPY.scopePage.searchClearAria)
  searchClearBtn.hidden = true

  const searchKbd = elClass('kbd', 'search-kbd', '/')
  searchKbd.setAttribute('aria-hidden', 'true')

  function setSearchQuery(next: string) {
    searchQuery = next
    if (searchInput.value !== next) searchInput.value = next
    const hasText = Boolean(next.trim())
    searchClearBtn.hidden = !hasText
    searchKbd.hidden = hasText
    renderSourceTable()
  }

  searchInput.oninput = () => {
    setSearchQuery(searchInput.value)
  }
  searchInput.onkeydown = e => {
    if (e.key === 'Escape') {
      if (searchInput.value) {
        e.preventDefault()
        setSearchQuery('')
      } else {
        searchInput.blur?.()
      }
    }
  }
  searchClearBtn.onclick = () => {
    setSearchQuery('')
    searchInput.focus?.()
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

  if (typeof document !== 'undefined' && typeof document.addEventListener === 'function' && typeof AbortController !== 'undefined') {
    const scopeAc = new AbortController()
    document.addEventListener('keydown', e => {
      if (!searchInput.isConnected) {
        scopeAc.abort()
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
    }, { signal: scopeAc.signal })
  }

  const scopeCountStatus = elClass('p', 'scope-count-status')
  scopeCountStatus.setAttribute('role', 'status')

  const zBanner = elClass(
    'div',
    'scope-z-banner',
    el('strong', `${UI_COPY.scopePage.zGateHeading} · Hiệu lực dự kiến ${zCutoffVn}`),
    el('p', scheduleZ.rule),
  )
  zBanner.hidden = true

  const tbody = el('tbody')

  function matchesSearch(row: SourceRowData): boolean {
    const q = normalizeSearchText(searchQuery)
    if (!q) return true
    const hay = searchIndex.get(row.id) ?? ''
    return q.split(/\s+/).every(tok => hay.includes(tok))
  }

  function renderSourceTable() {
    zBanner.hidden = activeFilter !== 'PENDING'
    const visible = sourceRows.filter(r => (activeFilter === 'ALL' || r.group === activeFilter) && matchesSearch(r))
    const trimmed = searchQuery.trim()
    scopeCountStatus.textContent = UI_COPY.scopePage.shownCount(visible.length, sourceRows.length)
    tbody.replaceChildren()

    if (!visible.length) {
      const allMatches = trimmed ? sourceRows.filter(matchesSearch).length : 0
      const hasOtherGroupMatches = Boolean(trimmed && activeFilter !== 'ALL' && allMatches > 0)
      const msg = hasOtherGroupMatches
        ? UI_COPY.scopePage.emptySearchInGroup(trimmed, allMatches)
        : trimmed
          ? UI_COPY.scopePage.emptySearch(trimmed)
          : activeFilter === 'AI' && edition === 'core'
            ? (activeProfile?.disclosure ?? 'Cấu hình hiện tại chưa bật nhóm văn bản hệ thống AI.')
            : 'Không có văn bản nào thuộc nhóm đang chọn.'
      const emptyCell = elClass('td', 'scope-empty-cell', el('span', msg))
      if (hasOtherGroupMatches) {
        emptyCell.append(
          button(UI_COPY.scopePage.showAllLawsBtn(allMatches), () => {
            activeFilter = 'ALL'
            for (const b of filterButtons) {
              const on = b.dataset.filter === 'ALL'
              b.classList.toggle('is-active', on)
              b.setAttribute('aria-pressed', String(on))
            }
            renderSourceTable()
          }, 'btn-sm scope-empty-clear'),
        )
      } else if (trimmed) {
        emptyCell.append(
          button(UI_COPY.scopePage.clearSearchBtn, () => {
            setSearchQuery('')
            searchInput.focus?.()
          }, 'btn-sm scope-empty-clear'),
        )
      }
      emptyCell.colSpan = 4
      tbody.append(el('tr', emptyCell))
      return
    }

    for (const row of visible) {
      const tr = elClass('tr', row.group === 'PENDING' ? 'is-z-row' : '')

      const titleNodes: (Node | string)[] = [elClass('span', 'scope-src-title', row.title)]
      if (row.note) titleNodes.push(elClass('span', 'scope-src-note', row.note))
      if (row.supplementaryUrls.length) {
        titleNodes.push(
          elClass(
            'div',
            'scope-supp-links',
            ...row.supplementaryUrls.map(item => docLink(item.url, item.label, item.label, 'scope-supp-link')),
          ),
        )
      }

      const tdTitle = elClass('td', 'scope-col-title', ...titleNodes)
      tdTitle.dataset.label = UI_COPY.scopePage.colTitle

      const tdGroup = elClass('td', 'scope-col-group', elClass('span', `scope-group-tag group-${row.group.toLowerCase()}`, row.groupLabel))
      tdGroup.dataset.label = UI_COPY.scopePage.colGroup

      const tdDate = elClass('td', 'scope-col-date', row.effectiveDate)
      tdDate.dataset.label = UI_COPY.scopePage.colDate

      const tdLink = elClass(
        'td',
        'scope-col-link',
        row.url
          ? docLink(
              row.url,
              row.group === 'PENDING'
                ? UI_COPY.scopePage.pendingSource
                : row.url.toLowerCase().endsWith('.pdf') && row.supplementaryUrls.length > 0
                  ? UI_COPY.scopePage.openPdfSource
                  : UI_COPY.scopePage.openSource,
              `Mở ${row.title}`,
            )
          : elClass('span', 'scope-pending-text', 'Chờ bản chính thức'),
      )
      tdLink.dataset.label = UI_COPY.scopePage.colLink

      tr.append(tdTitle, tdGroup, tdDate, tdLink)
      tbody.append(tr)
    }
  }

  for (const group of groupOrder) {
    const count = countByGroup(group)
    const btn = elClass(
      'button',
      group === activeFilter ? 'filter-chip tab-btn is-active' : 'filter-chip tab-btn',
      elClass('span', 'filter-chip-label', UI_COPY.scopePage.lawGroups[group]),
      elClass('span', 'cnt', String(count)),
    ) as HTMLButtonElement
    btn.type = 'button'
    btn.dataset.filter = group
    btn.setAttribute('aria-pressed', String(group === activeFilter))
    btn.onclick = () => {
      activeFilter = group
      for (const b of filterButtons) {
        const on = b === btn
        b.classList.toggle('is-active', on)
        b.setAttribute('aria-pressed', String(on))
      }
      renderSourceTable()
    }
    filterButtons.push(btn)
    filterBar.append(btn)
  }

  renderSourceTable()

  const table = elClass(
    'table',
    'info-table scope-table',
    el(
      'thead',
      el(
        'tr',
        el('th', UI_COPY.scopePage.colTitle),
        el('th', UI_COPY.scopePage.colGroup),
        el('th', UI_COPY.scopePage.colDate),
        el('th', UI_COPY.scopePage.colLink),
      ),
    ),
    tbody,
  )

  const lawsPanelHead = elClass(
    'div',
    'scope-panel-head',
    elClass('h2', 'info-h2', UI_COPY.scopePage.lawsHeading),
    scopeCountStatus,
  )

  const scopeToolbar = elClass(
    'div',
    'scope-toolbar',
    filterBar,
    searchField,
  )

  const lawsPanel = elClass(
    'section',
    'info-panel',
    lawsPanelHead,
    scopeToolbar,
    zBanner,
    elClass('div', 'info-table-wrap', table),
  )

  // =========================================================================
  // 2. 6 Vivid Status Guide Cards (1px Semantic Colored Border)
  // =========================================================================
  const statusCards = elClass(
    'div',
    'status-guide-grid',
    ...STATUS_ORDER.map(st =>
      elClass(
        'div',
        `status-guide-card ${st}`,
        statusBadge(st),
        el('p', UI_COPY.scopePage.statusDescriptions[st]),
      ),
    ),
  )

  const statusSection = elClass(
    'section',
    'info-section',
    elClass('h2', 'info-h2', UI_COPY.scopePage.statusesHeading),
    statusCards,
  )

  // =========================================================================
  // 3. Excluded Scope (2-Column Hairline Ledger + Pending Law Z Strip)
  // =========================================================================
  const classifiedExclusions = guidance.excludedFromPhase1.map(text => ({
    text,
    ...classifyExclusion(text),
  }))
  const regularExclusions = classifiedExclusions.filter(item => !item.pending)
  const pendingExclusions = classifiedExclusions.filter(item => item.pending)

  const excludedHead = elClass('h2', 'info-h2 scope-excluded-h2', UI_COPY.scopePage.excludedHeading)

  const excludedGrid = elClass(
    'div',
    'scope-excluded-grid',
    ...regularExclusions.map(item =>
      elClass(
        'div',
        'scope-excluded-item',
        elClass(
          'div',
          'scope-excluded-item-head',
          svgIcon(item.icon, 'icon scope-excluded-icon'),
          elClass('h3', 'scope-excluded-title', item.title),
        ),
        elClass('p', 'scope-excluded-desc', item.text),
      ),
    ),
  )

  const pendingStrips = pendingExclusions.map(item =>
    elClass(
      'div',
      'scope-excluded-pending',
      elClass(
        'div',
        'scope-excluded-pending-head',
        elClass(
          'div',
          'scope-excluded-item-head',
          svgIcon(item.icon, 'icon scope-excluded-icon is-pending'),
          elClass('strong', 'scope-excluded-title', item.title),
        ),
        elClass(
          'span',
          'scope-group-tag group-pending',
          `${UI_COPY.scopePage.lawGroups.PENDING} · ${formatVnDate(scheduleZ.effectiveDate)}`,
        ),
      ),
      elClass('p', 'scope-excluded-pending-desc', item.text),
    ),
  )

  const excludedSection = elClass(
    'section',
    'info-panel scope-excluded-panel',
    excludedHead,
    excludedGrid,
    ...pendingStrips,
  )

  const glossaryLink = elClass(
    'a',
    'd1a-seo-head-link',
    el('span', `Tra cứu ${GLOSSARY_TERMS.length} thuật ngữ`),
    svgIcon('arrow-right', 'icon icon-xs'),
  ) as HTMLAnchorElement
  glossaryLink.href = '/thuat-ngu'
  glossaryLink.dataset.page = 'thuat-ngu'

  const topicLinksSection = elClass(
    'section',
    'info-section',
    elClass('div', 'd1a-seo-head-row', elClass('h2', 'info-h2', '4 chuyên đề pháp lý chính'), glossaryLink),
    elClass('div', 'd1a-topic-grid', ...LAW_TOPIC_PAGES.map(topicKey => buildTopicCard(topicKey, ctx.openPage))),
  )

  page.append(head, lawsPanel, topicLinksSection, statusSection, excludedSection)
  return page
}
