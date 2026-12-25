import { policy, sessionMaxAgeMinutes } from '../../gate'
import type { InfoPageContext } from '../app'
import { UI_COPY } from '../copy'
import { details, el, elClass, svgIcon } from '../dom'
import { buildTopicCrosslinks } from '../home'
import { factStrong, formatVnDate, pageHero } from './shared'

const CLOUDFLARE_POLICY_URL = 'https://www.cloudflare.com/privacypolicy/'

function externalLink(label: string, url: string): HTMLAnchorElement {
  const link = el('a', el('span', label), svgIcon('external', 'icon icon-xs'))
  link.className = 'info-ext-link'
  link.href = url
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  link.title = 'Mở liên kết ngoài ở tab mới · Không gửi dữ liệu phiên'
  link.setAttribute('aria-label', `${label} (mở tab mới · không gửi dữ liệu phiên)`)
  return link
}

export function renderPrivacyPage(_ctx: InfoPageContext): HTMLElement {
  const release = policy?.release ?? 'vn-2026.12.18'
  const asOfVn = formatVnDate(policy?.asOf)

  const page = elClass('article', 'info-page privacy-page')

  const sessionHours = Math.round(sessionMaxAgeMinutes / 60)
  const head = pageHero({
    meta: `Phiên bản ${release} · Mốc luật ${asOfVn}`,
    title: UI_COPY.privacyPage.title,
    lead: UI_COPY.privacyPage.lead,
    facts: [
      { label: 'Nơi xử lý', icon: 'lock', value: [factStrong('Ngay trên máy bạn'), ' · không gửi máy chủ'] },
      { label: 'Theo dõi', icon: 'shield', value: [factStrong('Không tài khoản'), ' · không theo dõi · không quảng cáo'] },
      { label: 'Tự xóa', icon: 'clock', value: ['Khi đóng tab, xóa phiên hoặc sau ', factStrong(`${sessionHours} giờ`)] },
    ],
  })

  // 3 Clear Pillars
  const pillars = elClass(
    'section',
    'info-pillars-grid',
    ...UI_COPY.privacyPage.pillars.map(p =>
      elClass(
        'div',
        'info-pillar-card',
        elClass('div', 'info-pillar-head', svgIcon(p.icon, 'icon pillar-icon'), el('h2', p.title)),
        el('p', p.body),
      ),
    ),
  )

  // 4-Row Lifecycle Table (Production Cloudflare Workers — zero draft toggles)
  const tbody = el('tbody')
  for (const [idx, row] of UI_COPY.privacyPage.lifecycleRows.entries()) {
    const td1 = elClass('td', 'pv-col-data', el('strong', row[0]))
    td1.dataset.label = UI_COPY.privacyPage.tableHeaders[0]

    const td2 = elClass('td', 'pv-col-where', row[1])
    td2.dataset.label = UI_COPY.privacyPage.tableHeaders[1]

    const td3 = elClass('td', 'pv-col-limit', row[2])
    if (idx === 2) {
      td3.append(' Xem ', externalLink('chính sách của Cloudflare', CLOUDFLARE_POLICY_URL), '.')
    }
    td3.dataset.label = UI_COPY.privacyPage.tableHeaders[2]

    tbody.append(el('tr', td1, td2, td3))
  }

  const table = elClass(
    'table',
    'info-table',
    el('thead', el('tr', ...UI_COPY.privacyPage.tableHeaders.map(h => el('th', h)))),
    tbody,
  )

  const tablePanel = elClass(
    'section',
    'info-panel',
    elClass('h2', 'info-h2', UI_COPY.privacyPage.tableHeading),
    elClass('div', 'info-table-wrap', table),
  )

  // Collapsible Technical Verification Details
  const verifyFacts = elClass(
    'dl',
    'tech-facts is-3col',
    elClass(
      'div',
      'tech-fact-cell',
      el('dt', 'Kết nối mạng'),
      el('dd', elClass('span', 'tech-fact-val is-ok', '0 kết nối gửi đi'), elClass('span', 'tech-fact-sub', "CSP connect-src 'none'")),
    ),
    elClass(
      'div',
      'tech-fact-cell',
      el('dt', 'Lưu trữ trình duyệt'),
      el('dd', elClass('span', 'tech-fact-val is-ok', '0 cookie · 0 localStorage'), elClass('span', 'tech-fact-sub', 'Chỉ sessionStorage theo tab (0 IndexedDB)')),
    ),
    elClass(
      'div',
      'tech-fact-cell',
      el('dt', 'Thời hạn phiên'),
      el('dd', elClass('span', 'tech-fact-val', `Tối đa ${sessionMaxAgeMinutes} phút`), elClass('span', 'tech-fact-sub', `${sessionHours} giờ · cấu hình ${release}`)),
    ),
  )

  const verifyHeaders = UI_COPY.privacyPage.verifyTableHeaders
  const verifyTbody = el('tbody')
  for (const row of UI_COPY.privacyPage.verifyRows) {
    const tdLabel = elClass('td', 'tech-verify-label', el('strong', row.label))
    tdLabel.dataset.label = verifyHeaders[0]
    const tdAction = elClass('td', 'tech-verify-action', row.action)
    tdAction.dataset.label = verifyHeaders[1]
    const tdExpected = elClass('td', 'tech-verify-expected', row.expected)
    if (row.code) {
      tdExpected.append(elClass('span', 'info-code', row.code), '.')
    }
    tdExpected.dataset.label = verifyHeaders[2]
    verifyTbody.append(el('tr', tdLabel, tdAction, tdExpected))
  }
  const tdTtlLabel = elClass('td', 'tech-verify-label', el('strong', 'Thời hạn tự xóa'))
  tdTtlLabel.dataset.label = verifyHeaders[0]
  const tdTtlAction = elClass('td', 'tech-verify-action', 'Đóng tab, bấm xóa phiên / làm lại từ đầu hoặc để yên quá thời hạn.')
  tdTtlAction.dataset.label = verifyHeaders[1]
  const tdTtlExpected = elClass(
    'td',
    'tech-verify-expected',
    `Bộ nhớ tạm tự xóa tối đa ${sessionMaxAgeMinutes} phút (${sessionHours} giờ) theo cấu hình phiên bản `,
    elClass('span', 'info-code', release),
    '.',
  )
  tdTtlExpected.dataset.label = verifyHeaders[2]
  verifyTbody.append(el('tr', tdTtlLabel, tdTtlAction, tdTtlExpected))

  const verifyTable = elClass(
    'table',
    'info-table tech-verify-table',
    el('thead', el('tr', ...verifyHeaders.map(h => el('th', h)))),
    verifyTbody,
  )

  const verifySummaryNode = elClass(
    'span',
    'tech-summary-text',
    elClass('span', 'tech-summary-title', UI_COPY.privacyPage.verifyHeading),
    elClass('span', 'tech-summary-meta', UI_COPY.privacyPage.verifySummaryMeta),
  )
  const techVerify = details(
    verifySummaryNode,
    elClass(
      'div',
      'tech-drawer-body',
      verifyFacts,
      elClass(
        'section',
        'tech-section',
        elClass('h3', 'tech-section-title', UI_COPY.privacyPage.verifyTableHeading),
        elClass('div', 'info-table-wrap', verifyTable),
      ),
    ),
  )
  techVerify.className = 'tech-drawer'

  page.append(head, pillars, tablePanel, techVerify, buildTopicCrosslinks(undefined, _ctx.openPage))
  return page
}
