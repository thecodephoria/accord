import { scheduleZ } from '../../../../data/phase1.json'
import { edition, guidance, policy, profiles, sanctions } from '../../gate'
import type { InfoPageContext } from '../app'
import { button, el, elClass, svgIcon } from '../dom'
import { formatVnDate } from './shared'

type SourceGroup = 'ALL' | 'P0' | 'P1' | 'SANCTION' | 'PENDING'

interface RichSourceEntry {
  title: string
  url: string
  kind: string
  number?: string
  effectiveDate?: string
  milestone?: string
  note?: string
  supplementaryUrls?: { label: string; url: string }[]
}

interface SourceRowData {
  id: string
  title: string
  note: string
  effectiveDate: string
  group: Exclude<SourceGroup, 'ALL'>
  groupLabel: string
  rulesParts: { lead?: string; code?: string; tail?: string }
  url: string | null
  supplementaryUrls: { label: string; url: string }[]
}

const EXCLUSION_TITLES = [
  'Đăng ký kinh doanh, thuế & thanh toán',
  'Bản quyền mã AI & dữ liệu huấn luyện',
  'Giấy phép & quy định chuyên ngành',
  'Kiểm toán mã nguồn & cấu hình thực tế',
]

function docLink(url: string, text: string, ariaLabel: string, className = 'scope-doc-link'): HTMLAnchorElement {
  const link = el('a', text, svgIcon('external', 'icon icon-xs'))
  link.className = className
  link.href = url
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  link.title = 'Mở liên kết ngoài ở tab mới · Không gửi dữ liệu phiên'
  link.setAttribute('aria-label', `${ariaLabel} · Không gửi dữ liệu phiên`)
  return link
}

function formatCodeRange(ids: string[]): string {
  if (!ids.length) return 'Không áp dụng'
  if (ids.length === 1) return ids[0]
  const parsed = ids.map(id => {
    const m = /^([A-Z]+)(\d+)$/.exec(id)
    return m ? { prefix: m[1], num: Number(m[2]), id } : null
  })
  if (parsed.every(Boolean)) {
    const items = parsed as { prefix: string; num: number; id: string }[]
    const samePrefix = items.every(x => x.prefix === items[0].prefix)
    if (samePrefix) {
      const sorted = [...items].sort((a, b) => a.num - b.num)
      const contiguous = sorted.every((x, i) => i === 0 || x.num === sorted[i - 1].num + 1)
      if (contiguous) return `${sorted[0].id}–${sorted[sorted.length - 1].id}`
    }
  }
  return `${ids[0]}–${ids[ids.length - 1]}`
}

function formatSourceRules(ids: string[], isSanction: boolean): { lead?: string; code?: string; tail?: string } {
  if (!ids.length) return { tail: 'Chưa áp dụng' }
  if (isSanction) return { code: ids.join(', '), tail: ' (khi đang vận hành thật)' }
  if (ids.length <= 6) {
    const parsed = ids.map(id => {
      const m = /^([A-Z]+)(\d+)$/.exec(id)
      return m ? { prefix: m[1], num: Number(m[2]), id } : null
    })
    if (parsed.every(Boolean)) {
      const items = parsed as { prefix: string; num: number; id: string }[]
      const samePrefix = items.every(x => x.prefix === items[0].prefix)
      if (samePrefix && items.length >= 4) {
        const sorted = [...items].sort((a, b) => a.num - b.num)
        if (sorted.every((x, i) => i === 0 || x.num === sorted[i - 1].num + 1)) {
          return { code: `${sorted[0].id}–${sorted[sorted.length - 1].id}`, tail: ` (${ids.length})` }
        }
      }
    }
    return { code: ids.join(', '), tail: ` (${ids.length})` }
  }
  const prefixes = [...new Set(ids.map(id => id.replace(/\d+$/, '')))]
  if (prefixes.length === 1) return { code: formatCodeRange(ids), tail: ` (${ids.length})` }
  return { lead: `${ids.length} tiêu chí (`, code: prefixes.join(', '), tail: ')' }
}

function renderRulesCell(parts: { lead?: string; code?: string; tail?: string }): (Node | string)[] {
  const nodes: (Node | string)[] = []
  if (parts.lead) nodes.push(parts.lead)
  if (parts.code) nodes.push(elClass('span', 'scope-code', parts.code))
  if (parts.tail) nodes.push(parts.tail)
  return nodes
}

function buildDomainEntries(activeRuleIds: string[]) {
  const byPrefix = (prefixes: string[]) => activeRuleIds.filter(id => prefixes.some(p => id.startsWith(p)))
  const specs = [
    { prefixes: ['SC'], title: 'Xử lý sự cố lộ dữ liệu', desc: 'Cảnh báo cô lập điểm lộ dữ liệu và lộ tài khoản ngay ở bước đầu.' },
    { prefixes: ['DL'], title: 'Phân loại & quản trị dữ liệu số', desc: 'Tách nhóm dữ liệu thường, dữ liệu quan trọng và dữ liệu cốt lõi.' },
    { prefixes: ['CN'], title: 'Xin đồng ý & quyền của khách hàng', desc: 'Câu chữ xin phép rõ ràng, quyền rút đồng ý và bảo vệ thông tin cá nhân.' },
    { prefixes: ['HS'], title: 'Hồ sơ đánh giá & miễn trừ quy mô nhỏ', desc: 'Xác định hộ kinh doanh, doanh nghiệp nhỏ có được miễn một phần hồ sơ hay không.' },
    { prefixes: ['CL'], title: 'Phần mềm bên ngoài & lưu trữ đám mây', desc: 'Hợp đồng điện tử với bên bán phần mềm, phân quyền nhân viên và tách môi trường.' },
    {
      prefixes: ['AI'],
      title: edition === 'core' ? 'Dùng AI xử lý dữ liệu khách hàng' : 'Dùng AI & phân loại hệ thống AI',
      desc: edition === 'core'
        ? 'Rà soát khi đưa nội dung thật vào AI; chưa gồm phần tự phân loại và thông báo hệ thống AI.'
        : 'Đánh giá rủi ro khi dùng AI kèm phân loại, thông báo hệ thống trí tuệ nhân tạo.',
    },
    { prefixes: ['XB'], title: 'Đưa dữ liệu ra máy chủ nước ngoài', desc: 'Dùng công cụ AI, phần mềm bán hàng, email hoặc đám mây đặt ở ngoài Việt Nam.' },
    { prefixes: ['AN', 'HT'], title: 'An ninh mạng & hệ thống thông tin', desc: 'Lưu nhật ký phục vụ kiểm tra và nghĩa vụ bảo vệ hệ thống đặt tại Việt Nam.' },
  ]
  return specs
    .map(spec => {
      const matched = byPrefix(spec.prefixes)
      if (!matched.length) return null
      const code = spec.prefixes.length === 1 && matched.length > 3 && spec.prefixes[0] === 'AI' && edition === 'core'
        ? matched.join(', ')
        : formatCodeRange(matched)
      return { title: spec.title, desc: spec.desc, code, count: matched.length }
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
}

function buildSourceRows(activeSourceIds: string[], activeRuleIds: string[]): SourceRowData[] {
  const activeRuleSet = new Set(activeRuleIds)
  const rulesBySource = new Map<string, string[]>()
  for (const r of policy.rules) {
    if (!activeRuleSet.has(r.id)) continue
    for (const src of new Set(r.cites.map(c => c.source))) {
      const list = rulesBySource.get(src) ?? []
      list.push(r.id)
      rulesBySource.set(src, list)
    }
  }
  const sanctionsBySource = new Map<string, string[]>()
  for (const s of sanctions) {
    if (!activeRuleSet.has(s.rule)) continue
    const list = sanctionsBySource.get(s.source) ?? []
    list.push(s.rule)
    sanctionsBySource.set(s.source, list)
  }

  const rows: SourceRowData[] = []
  for (const id of activeSourceIds) {
    const raw = policy.sources[id] as RichSourceEntry | undefined
    if (!raw) continue
    const isSanction = raw.kind === 'sanction'
    const isP1 = !isSanction && raw.milestone === 'P1'
    const group: Exclude<SourceGroup, 'ALL'> = isSanction ? 'SANCTION' : isP1 ? 'P1' : 'P0'
    const groupLabel = isSanction ? 'Tra cứu chế tài' : isP1 ? 'Nhóm AI chuyên sâu' : 'Nhóm nền tảng'
    const ruleIds = isSanction ? (sanctionsBySource.get(id) ?? []) : (rulesBySource.get(id) ?? [])
    rows.push({
      id,
      title: raw.title,
      note: raw.note ?? '',
      effectiveDate: formatVnDate(raw.effectiveDate),
      group,
      groupLabel,
      rulesParts: formatSourceRules(ruleIds, isSanction),
      url: raw.url ?? null,
      supplementaryUrls: Array.isArray(raw.supplementaryUrls) ? raw.supplementaryUrls : [],
    })
  }

  const zRaw = policy.sources[scheduleZ.sourceId] as RichSourceEntry | undefined
  rows.push({
    id: scheduleZ.sourceId,
    title: zRaw?.title ?? scheduleZ.title,
    note: zRaw?.note ?? 'Chưa dùng để kết luận hiện hành; chỉ kích hoạt khi có bản thay thế đã duyệt.',
    effectiveDate: formatVnDate(zRaw?.effectiveDate ?? scheduleZ.effectiveDate),
    group: 'PENDING',
    groupLabel: 'Chờ hiệu lực',
    rulesParts: { lead: 'Dự kiến: ', code: scheduleZ.impactedRules.join(', ') },
    url: zRaw?.url ?? null,
    supplementaryUrls: Array.isArray(zRaw?.supplementaryUrls) ? zRaw.supplementaryUrls : [],
  })

  return rows
}

function groupPillClass(group: Exclude<SourceGroup, 'ALL'>): string {
  if (group === 'P1') return 'scope-group-pill is-p1'
  if (group === 'SANCTION') return 'scope-group-pill is-vw'
  if (group === 'PENDING') return 'scope-group-pill is-z'
  return 'scope-group-pill is-p0'
}

export function renderScopePage(ctx: InfoPageContext): HTMLElement {
  const activeProfile = profiles[edition]
  const activeSourceIds: string[] = activeProfile?.sources ?? Object.keys(policy.sources)
  const activeRuleIds: string[] = activeProfile?.rules ?? policy.rules.map(r => r.id)
  const activeQuestionIds: string[] = activeProfile?.questions ?? policy.questions.map(q => q.id)
  const zCutoffVn = formatVnDate(scheduleZ.cutoffDate)

  const page = elClass('article', 'page-shell scope-page')

  const lead = elClass(
    'p',
    'page-lead',
    `Tóm tắt các mảng được rà soát, phần chưa bao gồm trong Phase 1 và ${activeSourceIds.length} văn bản pháp luật áp dụng cho ${activeRuleIds.length} tiêu chí (${activeQuestionIds.length} câu hỏi), kèm cổng khóa ${scheduleZ.title} chờ hiệu lực.`,
  )
  page.append(elClass('header', 'page-masthead', elClass('h1', 'page-title', 'Phạm vi & văn bản luật đối chiếu'), lead))

  // --- Block 1: In-Scope vs Out-of-Scope ---
  const domainGrid = elClass('div', 'scope-domain-grid')
  for (const item of buildDomainEntries(activeRuleIds)) {
    domainGrid.append(
      elClass(
        'div',
        'scope-domain-item',
        elClass(
          'div',
          'scope-domain-top',
          el('strong', item.title),
          elClass('span', 'scope-domain-code', item.code),
        ),
        el('span', item.desc),
      ),
    )
  }

  const entityNotes = elClass(
    'div',
    'scope-entity-notes',
    elClass(
      'div',
      'scope-entity-row',
      el('strong', 'Doanh nghiệp vừa & nhỏ'),
      el('span', 'Áp dụng cho cả doanh nghiệp công nghệ và ngoài ngành (ưu tiên đơn vị chưa có phòng IT, pháp chế riêng).'),
    ),
    elClass(
      'div',
      'scope-entity-row',
      el('strong', 'Hộ kinh doanh & nhóm nhỏ'),
      el('span', 'Tự động bỏ qua các yêu cầu chỉ dành cho doanh nghiệp lớn, giữ ngoại lệ hẹp Điều 38 cho hộ kinh doanh.'),
    ),
    elClass(
      'div',
      'scope-entity-row',
      el('strong', 'Giai đoạn sắp triển khai'),
      el('span', 'Chưa gắn tra cứu mức xử phạt hành chính nếu hoạt động chưa xử lý dữ liệu khách hàng thật.'),
    ),
  )

  const inChildren: (Node | string)[] = [
    elClass(
      'div',
      'scope-bay-head',
      elClass('h2', 'editorial-h2', 'Nội dung được rà soát'),
      elClass('span', 'scope-pill is-in', 'Trong phạm vi Phase 1'),
    ),
    domainGrid,
    entityNotes,
  ]
  if (edition === 'core' && activeProfile?.disclosure) {
    inChildren.push(elClass('p', 'scope-core-disclosure', activeProfile.disclosure))
  }
  const bayIn = elClass('div', 'editorial-bay', ...inChildren)

  const exclusionList = elClass('div', 'scope-exclusion-list')
  let zExclusionText = `${scheduleZ.title} (mã ${scheduleZ.sourceId}, hiệu lực dự kiến ${zCutoffVn}) đang ở trạng thái chờ hiệu lực và không tính vào kết quả hiện hành.`
  guidance.excludedFromPhase1.forEach((text, index) => {
    if (text.includes('39/2026/QH16') || text.includes('mã Z')) {
      zExclusionText = text
      return
    }
    const title = EXCLUSION_TITLES[index]
    exclusionList.append(
      title
        ? elClass('div', 'scope-exclusion-item', el('strong', title), el('span', text))
        : elClass('div', 'scope-exclusion-item', el('span', text)),
    )
  })

  const zQuietNote = elClass(
    'div',
    'scope-z-note',
    el('strong', `Văn bản chờ hiệu lực (${zCutoffVn}): `),
    zExclusionText,
  )

  const bayOut = elClass(
    'div',
    'editorial-bay is-tinted',
    elClass(
      'div',
      'scope-bay-head',
      elClass('h2', 'editorial-h2', 'Nội dung chưa đánh giá'),
      elClass('span', 'scope-pill is-out', 'Ngoài phạm vi'),
    ),
    exclusionList,
    zQuietNote,
    elClass('div', 'scope-disclaimer-plate', guidance.disclaimer),
  )

  const boundaryPanel = elClass('section', 'page-section scope-panel', elClass('div', 'editorial-split scope-boundary-split', bayIn, bayOut))
  boundaryPanel.setAttribute('aria-label', 'Đối chiếu trong và ngoài phạm vi')
  page.append(boundaryPanel)

  // --- Block 2: Filterable Legal Source Directory ---
  const sourceRows = buildSourceRows(activeSourceIds, activeRuleIds)
  const countByGroup = (group: SourceGroup) =>
    group === 'ALL' ? sourceRows.length : sourceRows.filter(r => r.group === group).length

  const filterSpecs: { id: SourceGroup; label: string; isZ?: boolean }[] = [
    { id: 'ALL', label: 'Tất cả' },
    { id: 'P0', label: 'Nhóm nền tảng' },
    { id: 'P1', label: 'Nhóm AI chuyên sâu' },
    { id: 'SANCTION', label: 'Tra cứu chế tài' },
    { id: 'PENDING', label: `Chờ hiệu lực · ${zCutoffVn}`, isZ: true },
  ]

  let activeFilter: SourceGroup = 'ALL'
  const filterButtons: HTMLButtonElement[] = []
  const filterBar = elClass('div', 'scope-filter-bar')
  filterBar.setAttribute('role', 'group')
  filterBar.setAttribute('aria-label', 'Lọc nhóm văn bản pháp lý')

  const zBanner = elClass(
    'div',
    'scope-z-gate-banner',
    elClass(
      'div',
      'scope-z-gate-head',
      el('strong', `Cổng khóa hiệu lực nguồn ${scheduleZ.sourceId} (${zCutoffVn}) · ${scheduleZ.title}`),
      elClass('span', 'scope-pill is-wait', 'Chưa dùng để kết luận'),
    ),
    el('p', scheduleZ.rule),
    elClass(
      'div',
      'scope-z-chips',
      el('span', 'Tiêu chí cần rà lại khi chuyển tiếp:'),
      ...scheduleZ.impactedRules.map(code => elClass('span', 'scope-z-chip', code)),
      elClass('span', '', `· Ảnh hưởng ${scheduleZ.impactedSources.length} nguồn gốc: `, elClass('span', 'scope-code', scheduleZ.impactedSources.join(', '))),
    ),
  )
  zBanner.hidden = true

  const tbody = el('tbody')

  function renderSourceTable() {
    zBanner.hidden = activeFilter !== 'PENDING'
    const visible = sourceRows.filter(r => activeFilter === 'ALL' || r.group === activeFilter)
    tbody.replaceChildren()

    if (!visible.length) {
      const msg = activeFilter === 'P1' && edition === 'core'
        ? (activeProfile?.disclosure ?? 'Cấu hình hiện tại chưa bật nhóm văn bản AI chuyên sâu.')
        : 'Không có văn bản nào thuộc bộ lọc đang chọn.'
      const emptyCell = elClass('td', 'scope-empty-cell', msg)
      emptyCell.colSpan = 6
      tbody.append(el('tr', emptyCell))
      return
    }

    for (const row of visible) {
      const tr = elClass('tr', row.group === 'PENDING' ? 'is-z-row' : '')

      const idChip = elClass('span', row.group === 'PENDING' ? 'scope-src-id is-z' : 'scope-src-id', row.id)
      const tdId = elClass('td', 'scope-col-id', idChip)
      tdId.dataset.label = 'Mã'

      const titleChildren: (Node | string)[] = [elClass('span', 'scope-src-title', row.title)]
      if (row.note) titleChildren.push(elClass('span', 'scope-src-note', row.note))
      if (row.supplementaryUrls.length) {
        const extra = elClass(
          'div',
          'scope-supp-links',
          ...row.supplementaryUrls.map(item =>
            docLink(item.url, item.label, `${item.label} (mở tab ngoài)`, 'scope-supp-link'),
          ),
        )
        titleChildren.push(extra)
      }
      const tdTitle = elClass('td', 'scope-col-title', ...titleChildren)
      tdTitle.dataset.label = 'Văn bản'

      const tdDate = elClass('td', 'scope-col-date', row.effectiveDate)
      tdDate.dataset.label = 'Hiệu lực'

      const tdGroup = elClass('td', 'scope-col-group', elClass('span', groupPillClass(row.group), row.groupLabel))
      tdGroup.dataset.label = 'Nhóm'

      const tdRules = elClass('td', 'scope-col-rules', ...renderRulesCell(row.rulesParts))
      tdRules.dataset.label = 'Tiêu chí'

      const tdLink = elClass(
        'td',
        'scope-col-link',
        row.url
          ? docLink(
              row.url,
              row.group === 'PENDING' ? 'Nguồn xác nhận' : 'Mở văn bản',
              `Mở ${row.title} ở tab bên ngoài`,
            )
          : elClass('span', 'scope-pending-text', 'Chờ bản chính thức'),
      )
      tdLink.dataset.label = 'Nguồn gốc'

      tr.append(tdId, tdTitle, tdDate, tdGroup, tdRules, tdLink)
      tbody.append(tr)
    }
  }

  for (const spec of filterSpecs) {
    const count = countByGroup(spec.id)
    const btn = elClass(
      'button',
      spec.isZ ? 'scope-filter-tab is-z-tab' : 'scope-filter-tab',
      spec.label,
      elClass('span', 'scope-count-chip', String(count)),
    ) as HTMLButtonElement
    btn.type = 'button'
    btn.dataset.filter = spec.id
    btn.setAttribute('aria-pressed', String(spec.id === activeFilter))
    btn.onclick = () => {
      activeFilter = spec.id
      for (const b of filterButtons) b.setAttribute('aria-pressed', String(b === btn))
      renderSourceTable()
    }
    filterButtons.push(btn)
    filterBar.append(btn)
  }

  renderSourceTable()

  const headRow = el(
    'tr',
    el('th', 'Mã'),
    el('th', 'Văn bản pháp lý & lưu ý đối chiếu'),
    el('th', 'Hiệu lực'),
    el('th', 'Nhóm'),
    el('th', 'Tiêu chí liên quan'),
    el('th', 'Văn bản gốc'),
  )
  const table = elClass('table', 'editorial-table scope-source-table', el('thead', headRow), tbody)
  const sourcesPanel = elClass(
    'section',
    'page-section scope-panel',
    elClass(
      'div',
      'scope-panel-header',
      el(
        'div',
        elClass('h2', 'editorial-h2', 'Danh mục văn bản pháp lý đối chiếu'),
        elClass(
          'p',
          'editorial-prose-sm',
          'Chọn bộ lọc để xem các văn bản nền tảng, nhánh AI chuyên sâu, nghị định chế tài và luật chờ hiệu lực. Liên kết mở tab mới trên trang chính phủ.',
        ),
      ),
      filterBar,
    ),
    zBanner,
    elClass('div', 'editorial-table-wrap', table),
  )
  sourcesPanel.setAttribute('aria-label', 'Danh mục văn bản pháp lý đối chiếu')
  page.append(sourcesPanel)

  const primaryAction = ctx.inSession
    ? button('Quay lại khảo sát đang làm', ctx.returnToSurvey, 'primary')
    : button('Bắt đầu tự rà soát', ctx.goHome, 'primary')

  page.append(
    elClass(
      'div',
      'page-cta-bar',
      primaryAction,
      button('Cách làm & bảo mật', () => ctx.openPage('method')),
      button('Liên hệ & góp ý', () => ctx.openPage('contact')),
    ),
  )

  return page
}
