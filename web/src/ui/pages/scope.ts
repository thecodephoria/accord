import { scheduleZ } from '../../../../data/phase1.json'
import { edition, guidance, policy, profiles, sanctions } from '../../gate'
import type { Status } from '../../types'
import type { InfoPageContext } from '../app'
import { button, el, elClass, statusBadge, svgIcon } from '../dom'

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

const EXTERNAL_CONFIRM =
  'Mở văn bản ở trang bên ngoài? Trang đó có thể ghi nhận lượt truy cập. Câu trả lời không được gửi đi.'

const STATUS_ORDER: Status[] = ['GAP', 'REVIEW', 'UNKNOWN', 'OK', 'EXEMPT', 'NA']

const STATUS_GUIDE: Record<Status, string> = {
  GAP: 'Điểm tự khai còn thiếu (hoặc cần hoàn tất trước mở beta). Kèm bước xử lý và bằng chứng kiểm tra.',
  REVIEW: 'Có dấu hiệu cần chuyên môn đánh giá, vướng ranh giới chủ thể hoặc nằm ngoài phần kết luận tự động.',
  UNKNOWN: 'Thiếu dữ kiện quyết định. Báo cáo chỉ đích danh câu gốc đang chọn “Chưa rõ” để sửa ngay.',
  OK: 'Ghi nhận bạn tự khai đã đáp ứng điểm được hỏi kèm minh chứng nên lưu — không phải chứng nhận.',
  EXEMPT: 'Đáp ứng điều kiện miễn trừ hẹp (như Điều 38), luôn nhắc các nghĩa vụ không được miễn đi kèm.',
  NA: 'Yếu tố pháp lý của tiêu chí chưa xuất hiện trong luồng đang xét; không cộng vào số đã thực hiện.',
}

const EXCLUSION_TITLES = [
  'Đăng ký kinh doanh, thuế & thanh toán',
  'Bản quyền mã AI & dữ liệu huấn luyện',
  'Giấy phép & quy định chuyên ngành',
  'Kiểm toán mã nguồn & cấu hình thực tế',
]

function formatVnDate(iso?: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso ?? '—'
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

function docLink(url: string, text: string, ariaLabel: string, className = 'scope-doc-link'): HTMLAnchorElement {
  const link = el('a', text, svgIcon('external', 'icon icon-xs'))
  link.className = className
  link.href = url
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  link.setAttribute('aria-label', ariaLabel)
  link.onclick = () => confirm(EXTERNAL_CONFIRM)
  return link
}

function formatCodeRange(ids: string[]): string {
  if (!ids.length) return '—'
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
  if (!ids.length) return { tail: '—' }
  if (isSanction) return { code: ids.join(', '), tail: ' (khi LIVE + GAP)' }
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
    { prefixes: ['SC'], title: 'Sự cố khẩn cấp', desc: 'Cảnh báo cô lập điểm lộ dữ liệu ngay tại Bước 1.' },
    { prefixes: ['DL'], title: 'Dữ liệu số', desc: 'Phân loại, chia sẻ và dữ liệu cốt lõi / quan trọng.' },
    { prefixes: ['CN'], title: 'Đồng ý & Quyền cá nhân', desc: 'Cơ chế đồng ý, rút đồng ý và bảo vệ chủ thể dữ liệu.' },
    { prefixes: ['HS'], title: 'Hồ sơ DPIA & BVDLCN', desc: 'Đánh giá tác động và bộ phận phụ trách bảo vệ dữ liệu.' },
    { prefixes: ['CL'], title: 'Cloud, BaaS & Phân quyền', desc: 'Hợp đồng xử lý, kiểm soát truy cập hàng (RLS) & tách môi trường.' },
    {
      prefixes: ['AI'],
      title: edition === 'core' ? 'Hệ thống AI (cơ bản)' : 'Hệ thống AI (nhánh P1)',
      desc: edition === 'core'
        ? 'Bản lõi chưa gồm phân loại và thông báo AI03–AI07.'
        : 'Vai trò, phân loại và thông báo hệ thống trí tuệ nhân tạo.',
    },
    { prefixes: ['XB'], title: 'Chuyển xuyên biên giới', desc: 'Gửi dữ liệu qua API AI hoặc hạ tầng BaaS ngoài Việt Nam.' },
    { prefixes: ['AN', 'HT'], title: 'An ninh mạng & Cấp độ', desc: 'Ứng cứu sự cố, nhật ký 12 tháng và hồ sơ cấp độ hệ thống.' },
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
    const groupLabel = isSanction ? 'Tra cứu chế tài' : isP1 ? 'Nhánh AI P1' : 'Tiêu chí P0'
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
    groupLabel: 'Chờ hiệu lực Z',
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
  const editionShort = edition === 'core' ? 'Phase 1 · P0 (core)' : 'Phase 1 · P1 (full)'
  const zCutoffVn = formatVnDate(scheduleZ.cutoffDate)

  const page = elClass('article', 'scope-page')

  // --- 1-Beat Masthead + Inline Midnight Obsidian Spec Strip ---
  const specStrip = elClass(
    'div',
    'scope-spec-strip',
    elClass('span', 'scope-spec-item', 'Phiên bản ', elClass('strong', 'scope-code', policy.release)),
    elClass('span', 'scope-spec-sep', '·'),
    elClass('span', 'scope-spec-item', 'Cấu hình ', el('strong', editionShort)),
    elClass('span', 'scope-spec-sep', '·'),
    elClass(
      'span',
      'scope-spec-item',
      'Quy mô ',
      el('strong', `${activeRuleIds.length} tiêu chí · ${activeQuestionIds.length} câu · ${activeSourceIds.length} nguồn`),
    ),
    elClass('span', 'scope-spec-sep', '·'),
    elClass('span', 'scope-spec-item', 'Khóa nguồn Z ', el('strong', zCutoffVn)),
  )
  specStrip.setAttribute('aria-label', 'Thông số cấu hình hiện hành')

  const lead = elClass(
    'p',
    'scope-lead',
    `Tóm tắt nhanh nhóm nghĩa vụ được đánh giá, phần nằm ngoài Phase 1, ${activeSourceIds.length} văn bản đối chiếu hiện hành và cổng khóa ${scheduleZ.title} chờ hiệu lực.`,
  )
  page.append(elClass('header', 'scope-head', el('h1', 'Phạm vi rà soát & căn cứ pháp lý'), lead, specStrip))

  // --- Block 1: Static 5-Second Boundary Scan (In-Scope vs. Out-of-Scope) ---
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
      el('strong', 'Doanh nghiệp (ORG)'),
      el('span', 'Xét đầy đủ nghĩa vụ dữ liệu, hồ sơ quy mô, an ninh mạng và cấp độ hệ thống (HT01–HT03).'),
    ),
    elClass(
      'div',
      'scope-entity-row',
      el('strong', 'Hộ KD & Cá nhân / Nhóm nhỏ'),
      el('span', 'Không áp HT01–HT03; tách câu quy mô doanh nghiệp, giữ ngoại lệ hẹp Điều 38 và rà riêng AN07.'),
    ),
    elClass(
      'div',
      'scope-entity-row',
      el('strong', 'Giai đoạn mở beta'),
      el('span', 'Chuẩn bị mở beta tự tắt chỉ dẫn chế tài NĐ 330/363 và ẩn câu kỳ đầu (A13, A14, N08).'),
    ),
  )

  const inChildren: (Node | string)[] = [
    elClass(
      'div',
      'scope-bay-head',
      el('h2', 'Nội dung được đánh giá'),
      elClass('span', 'scope-pill is-in', 'Trong phạm vi Phase 1'),
    ),
    domainGrid,
    entityNotes,
  ]
  if (edition === 'core' && activeProfile?.disclosure) {
    inChildren.push(elClass('p', 'scope-core-disclosure', activeProfile.disclosure))
  }
  const bayIn = elClass('div', 'scope-boundary-bay', ...inChildren)

  const exclusionList = elClass('div', 'scope-exclusion-list')
  let zExclusionText = `${scheduleZ.title} (mã ${scheduleZ.sourceId}, hiệu lực dự kiến ${zCutoffVn}) — đang ở trạng thái chờ hiệu lực và không tính vào kết quả hiện hành.`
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
    el('strong', `Nguồn chờ hiệu lực (mã ${scheduleZ.sourceId} · ${zCutoffVn}): `),
    zExclusionText,
    ' Lọc tab ',
    el('strong', 'Chờ hiệu lực'),
    ' bên dưới để xem quy tắc cổng khóa.',
  )

  const bayOut = elClass(
    'div',
    'scope-boundary-bay is-tinted',
    elClass(
      'div',
      'scope-bay-head',
      el('h2', 'Chưa đánh giá trong Phase 1'),
      elClass('span', 'scope-pill is-out', 'Ngoài phạm vi'),
    ),
    exclusionList,
    zQuietNote,
  )

  const boundaryPanel = elClass('section', 'scope-panel', elClass('div', 'scope-boundary-split', bayIn, bayOut))
  boundaryPanel.setAttribute('aria-label', 'Đối chiếu Trong và Ngoài phạm vi')
  page.append(boundaryPanel)

  // --- Block 2: Single Interactive Centerpiece — Legal Source Directory ---
  const sourceRows = buildSourceRows(activeSourceIds, activeRuleIds)
  const countByGroup = (group: SourceGroup) =>
    group === 'ALL' ? sourceRows.length : sourceRows.filter(r => r.group === group).length

  const filterSpecs: { id: SourceGroup; label: string; isZ?: boolean }[] = [
    { id: 'ALL', label: 'Tất cả' },
    { id: 'P0', label: 'Tiêu chí nền P0' },
    { id: 'P1', label: 'Nhánh AI P1' },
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
        ? (activeProfile?.disclosure ?? 'Bản lõi (core) chưa bật nhóm văn bản nhánh AI P1.')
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
    el('th', 'Văn bản pháp lý & Lưu ý đối chiếu'),
    el('th', 'Hiệu lực'),
    el('th', 'Nhóm'),
    el('th', 'Tiêu chí liên quan'),
    el('th', 'Nguồn gốc'),
  )
  const table = elClass('table', 'scope-source-table', el('thead', headRow), tbody)
  const sourcesPanel = elClass(
    'section',
    'scope-panel',
    elClass(
      'div',
      'scope-panel-header',
      el(
        'div',
        el('h2', 'Danh mục văn bản pháp lý đối chiếu'),
        elClass(
          'p',
          'scope-panel-sub',
          `Bộ lọc duy nhất của trang để tra nhanh nguồn tiêu chí P0, nhánh AI P1, nghị định chế tài và nguồn chờ hiệu lực ${scheduleZ.sourceId}.`,
        ),
      ),
      filterBar,
    ),
    zBanner,
    elClass('div', 'scope-table-wrap', table),
  )
  sourcesPanel.setAttribute('aria-label', 'Danh mục văn bản pháp lý đối chiếu')
  page.append(sourcesPanel)

  // --- Block 3: Quiet Closing Reference (6 Statuses + Interpretation Limits) ---
  const statusList = elClass('div', 'scope-lower-body')
  for (const status of STATUS_ORDER) {
    statusList.append(
      elClass(
        'div',
        'scope-status-row',
        statusBadge(status),
        el('p', STATUS_GUIDE[status]),
      ),
    )
  }

  const statusesPanel = elClass(
    'section',
    'scope-panel',
    elClass(
      'div',
      'scope-panel-header',
      el(
        'div',
        el('h2', 'Cách đọc 6 trạng thái kết quả (0% điểm số)'),
        elClass('p', 'scope-panel-sub', 'Mỗi tiêu chí trả về đúng 1 trong 6 trạng thái dựa trên logic 3 giá trị Có / Không / Chưa rõ.'),
      ),
    ),
    statusList,
  )

  const primaryAction = ctx.inSession
    ? button('Quay lại khảo sát đang làm', ctx.returnToSurvey, 'primary')
    : button('Về trang đầu & chọn luồng dữ liệu', ctx.goHome, 'primary')

  const limitsPanel = elClass(
    'section',
    'scope-panel',
    elClass(
      'div',
      'scope-panel-header',
      el(
        'div',
        el('h2', 'Giới hạn khi diễn giải kết quả'),
        elClass('p', 'scope-panel-sub', 'Ranh giới giữa tự đánh giá logic và thẩm định thực tế.'),
      ),
    ),
    elClass(
      'div',
      'scope-lower-body',
      elClass(
        'div',
        'scope-limit-item',
        el('strong', 'Không thay chứng nhận tuân thủ hay tư vấn pháp lý'),
        el('span', '18 nhóm định lý Lean 4 kiểm chứng tính nhất quán quy tắc, không thay luật sư xác nhận cách hiểu luật.'),
      ),
      elClass(
        'div',
        'scope-limit-item',
        el('strong', 'Mỗi lượt chỉ xét một luồng dữ liệu cụ thể'),
        el('span', 'Sản phẩm có nhiều luồng (đăng nhập, prompt AI, log hành vi) cần đánh giá và lưu PDF riêng từng lượt.'),
      ),
      elClass(
        'div',
        'scope-limit-item',
        el('strong', 'Không kiểm tra mã nguồn, BaaS hay hồ sơ thật'),
        el('span', 'Mọi kết luận chỉ phản ánh đáp án bạn tự khai và lưu trong bộ nhớ RAM của tab hiện tại.'),
      ),
      elClass('div', 'scope-disclaimer-plate', guidance.disclaimer),
      elClass(
        'div',
        'scope-bottom-actions',
        primaryAction,
        button('Giới thiệu & Lean 4', () => ctx.openPage('about')),
        button('Minh bạch & Phiên bản', () => ctx.openPage('transparency')),
      ),
    ),
  )

  page.append(elClass('div', 'scope-lower-grid', statusesPanel, limitsPanel))
  return page
}
