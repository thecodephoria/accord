import { policy, sessionMaxAgeMinutes } from '../../gate'
import type { InfoPageContext } from '../app'
import { UI_COPY } from '../copy'
import { details, el, elClass, svgIcon } from '../dom'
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
  const release = policy?.release ?? 'vn-2026.12.16'
  const asOfVn = formatVnDate(policy?.asOf)

  const page = elClass('article', 'info-page privacy-page')

  const head = pageHero({
    eyebrow: UI_COPY.privacyPage.eyebrow,
    title: UI_COPY.privacyPage.title,
    lead: UI_COPY.privacyPage.lead,
    facts: [
      { label: 'Nơi xử lý', value: [factStrong('100% trong RAM'), ' trình duyệt, không gửi máy chủ'] },
      { label: 'Lưu trữ', value: [factStrong('0 cookie'), ' · 0 bộ nhớ cục bộ · 0 mã theo dõi'] },
      { label: 'Tự xóa', value: ['Đóng tab, tải lại hoặc tối đa ', factStrong(`${sessionMaxAgeMinutes} phút`), ` (${release} · ${asOfVn})`] },
    ],
  })

  // 3 Clear Pillars
  const pillars = elClass(
    'section',
    'info-pillars-grid',
    ...UI_COPY.privacyPage.pillars.map(p =>
      elClass('div', 'info-pillar-card', el('h2', p.title), el('p', p.body)),
    ),
  )

  // 4-Row Lifecycle Table (Production Cloudflare Pages — zero draft toggles)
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
  const techVerify = details(
    UI_COPY.privacyPage.verifyHeading,
    elClass(
      'div',
      'tech-drawer-body',
      elClass('ul', 'info-list', ...UI_COPY.privacyPage.verifyItems.map(item => el('li', item))),
    ),
  )
  techVerify.className = 'tech-drawer'

  page.append(head, pillars, tablePanel, techVerify)
  return page
}
