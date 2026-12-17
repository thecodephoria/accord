import { scheduleZ } from '../../../../data/phase1.json'
import { edition, guidance, policy, profiles } from '../../gate'
import type { Status } from '../../types'
import type { InfoPageContext } from '../app'
import { UI_COPY } from '../copy'
import { button, el, elClass, statusBadge, svgIcon } from '../dom'
import { formatVnDate } from './shared'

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
  const link = el('a', el('span', text), svgIcon('external', 'icon icon-xs'))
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
      note: raw.note ?? '',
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
    note: zRaw?.note ?? 'Chưa áp dụng để kết luận hiện hành; hệ thống sẽ cập nhật khi đến mốc hiệu lực.',
    effectiveDate: formatVnDate(zRaw?.effectiveDate ?? scheduleZ.effectiveDate),
    group: 'PENDING',
    groupLabel: UI_COPY.scopePage.lawGroups.PENDING,
    url: zRaw?.url ?? null,
    supplementaryUrls: Array.isArray(zRaw?.supplementaryUrls) ? zRaw.supplementaryUrls : [],
  })

  return rows
}

export function renderScopePage(ctx: InfoPageContext): HTMLElement {
  const activeProfile = profiles[edition]
  const activeSourceIds: string[] = activeProfile?.sources ?? Object.keys(policy.sources)
  const activeRuleIds: string[] = activeProfile?.rules ?? policy.rules.map(r => r.id)
  const zCutoffVn = formatVnDate(scheduleZ.cutoffDate)

  const page = elClass('article', 'info-page scope-page')

  const head = elClass(
    'header',
    'info-head',
    elClass('h1', 'info-h1', UI_COPY.scopePage.title),
    elClass('p', 'info-lead', UI_COPY.scopePage.lead),
    elClass(
      'div',
      'info-meta-strip',
      elClass('span', 'info-meta-item', `${activeRuleIds.length} nghĩa vụ đối chiếu`),
      elClass('span', 'info-meta-sep', '·'),
      elClass('span', 'info-meta-item', `${activeSourceIds.length} văn bản đang áp dụng`),
      elClass('span', 'info-meta-sep', '·'),
      elClass('span', 'info-meta-item', `Mốc cập nhật ${formatVnDate(policy.asOf)}`),
    ),
  )

  // =========================================================================
  // 1. Legal Source Directory with Refined Filter Chips + Tabular Counts
  // =========================================================================
  const sourceRows = buildSourceRows(activeSourceIds)
  const countByGroup = (group: LawGroup) =>
    group === 'ALL' ? sourceRows.length : sourceRows.filter(r => r.group === group).length

  const groupOrder: LawGroup[] = ['ALL', 'PERSONAL', 'DATA', 'CYBER', 'AI', 'SANCTION', 'PENDING']
  let activeFilter: LawGroup = 'ALL'
  const filterButtons: HTMLButtonElement[] = []

  const filterBar = elClass('div', 'scope-filter-bar')
  filterBar.setAttribute('role', 'group')
  filterBar.setAttribute('aria-label', UI_COPY.scopePage.filterAria)

  const zBanner = elClass(
    'div',
    'scope-z-banner',
    el('strong', `${UI_COPY.scopePage.zGateHeading} · Hiệu lực dự kiến ${zCutoffVn}`),
    el('p', scheduleZ.rule),
  )
  zBanner.hidden = true

  const tbody = el('tbody')

  function renderSourceTable() {
    zBanner.hidden = activeFilter !== 'PENDING'
    const visible = sourceRows.filter(r => activeFilter === 'ALL' || r.group === activeFilter)
    tbody.replaceChildren()

    if (!visible.length) {
      const msg = activeFilter === 'AI' && edition === 'core'
        ? (activeProfile?.disclosure ?? 'Cấu hình hiện tại chưa bật nhóm văn bản hệ thống AI.')
        : 'Không có văn bản nào thuộc nhóm đang chọn.'
      const emptyCell = elClass('td', 'scope-empty-cell', msg)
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
              row.group === 'PENDING' ? UI_COPY.scopePage.pendingSource : UI_COPY.scopePage.openSource,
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
      group === activeFilter ? 'filter-chip is-active' : 'filter-chip',
      elClass('span', 'filter-chip-label', UI_COPY.scopePage.lawGroups[group]),
      elClass('span', 'filter-chip-count', String(count)),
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

  const lawsPanel = elClass(
    'section',
    'info-panel',
    elClass('h2', 'info-h2', UI_COPY.scopePage.lawsHeading),
    filterBar,
    zBanner,
    elClass('div', 'info-table-wrap', table),
  )

  // =========================================================================
  // 2. 6 Vivid Status Guide Cards (Crisp 3px Colored Top Carbon Rule)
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
    elClass('p', 'info-section-lead', UI_COPY.scopePage.statusesLead),
    statusCards,
  )

  // =========================================================================
  // 3. Excluded Scope + Bottom Navigation
  // =========================================================================
  const excludedSection = elClass(
    'section',
    'info-panel',
    elClass('h2', 'info-h2', UI_COPY.scopePage.excludedHeading),
    elClass('ul', 'info-list', ...guidance.excludedFromPhase1.map(item => el('li', item))),
  )

  const primaryAction = ctx.inSession
    ? button(UI_COPY.common.backToSurvey, ctx.returnToSurvey, 'primary')
    : button(UI_COPY.common.backHome, ctx.goHome, 'primary')

  const actions = elClass(
    'div',
    'info-bottom-actions',
    primaryAction,
    button(UI_COPY.nav.items[1].label, () => ctx.openPage('privacy')),
    button(UI_COPY.nav.items[2].label, () => ctx.openPage('about')),
  )

  page.append(head, lawsPanel, statusSection, excludedSection, actions)
  return page
}
