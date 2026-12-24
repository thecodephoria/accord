import phase1Data from '../../../data/phase1.json'
import { CONTACT_CONFIG } from './contact-config'
import { UI_COPY } from './copy'
import { formatSourceNote } from './display-text'
import {
  canonicalUrlFor,
  escapeAttr,
  escapeHtml,
  renderJsonLdScript,
  SEO_ROUTES,
  type SeoPageKey,
} from './seo'

type LawGroup = 'PERSONAL' | 'DATA' | 'CYBER' | 'AI' | 'SANCTION' | 'PENDING'

interface StaticSource {
  title: string
  url?: string
  note?: string
  effectiveDate?: string
  kind?: string
  supplementaryUrls?: { label: string; url: string }[]
}

export interface SeoStaticContext {
  policy?: {
    asOf?: string
    release?: string
    sources?: Record<string, StaticSource>
    statusLabels?: Record<string, string>
  }
  guidance?: {
    excludedFromPhase1?: readonly string[]
  }
  activeSourceIds?: readonly string[]
  activeRuleIds?: readonly string[]
}

interface StaticSourceRow {
  id: string
  title: string
  note: string
  effectiveDate: string
  group: LawGroup
  url: string | null
  supplementaryUrls: { label: string; url: string }[]
}

const STATUS_ORDER = ['GAP', 'REVIEW', 'UNKNOWN', 'OK', 'EXEMPT', 'NA'] as const
const SOURCE_TO_GROUP: Record<string, LawGroup> = {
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

const scheduleZ = phase1Data.scheduleZ

function formatVnDate(iso?: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso ?? '—'
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

function sourceRows(ctx: SeoStaticContext): StaticSourceRow[] {
  const sources = ctx.policy?.sources ?? {}
  const activeIds = ctx.activeSourceIds ?? Object.keys(sources)
  const rows: StaticSourceRow[] = []
  for (const id of activeIds) {
    const raw = sources[id]
    if (!raw) continue
    rows.push({
      id,
      title: raw.title,
      note: formatSourceNote(raw.note ?? ''),
      effectiveDate: formatVnDate(raw.effectiveDate),
      group: SOURCE_TO_GROUP[id] ?? (raw.kind === 'sanction' ? 'SANCTION' : 'DATA'),
      url: raw.url ?? null,
      supplementaryUrls: Array.isArray(raw.supplementaryUrls) ? raw.supplementaryUrls : [],
    })
  }
  const zSource = sources[scheduleZ.sourceId]
  if (!rows.some(row => row.id === scheduleZ.sourceId)) {
    rows.push({
      id: scheduleZ.sourceId,
      title: zSource?.title ?? scheduleZ.title,
      note: formatSourceNote(zSource?.note ?? 'Chưa áp dụng để kết luận hiện hành; hệ thống sẽ cập nhật khi đến mốc hiệu lực.'),
      effectiveDate: formatVnDate(zSource?.effectiveDate ?? scheduleZ.effectiveDate),
      group: 'PENDING',
      url: zSource?.url ?? null,
      supplementaryUrls: Array.isArray(zSource?.supplementaryUrls) ? zSource.supplementaryUrls : [],
    })
  }
  return rows
}

const CLOCK_ICON_PATH = 'M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm64-88a8,8,0,0,1-8,8H128a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v48h48A8,8,0,0,1,192,128Z'

function clockIcon(className: string): string {
  return `<svg class="${escapeAttr(className)}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" focusable="false"><path d="${CLOCK_ICON_PATH}"></path></svg>`
}

function externalLink(url: string, label: string, ariaLabel: string, className = 'info-ext-link'): string {
  return `<a class="${escapeAttr(className)}" href="${escapeAttr(url)}" target="_blank" rel="noopener noreferrer" title="Mở liên kết ngoài ở tab mới · Không gửi dữ liệu phiên" aria-label="${escapeAttr(`${ariaLabel} (mở tab mới · không gửi dữ liệu phiên)`)}">${escapeHtml(label)}</a>`
}

function bootStatus(): string {
  return '<p class="boot-status" role="status" aria-live="polite"><span class="boot-spinner" aria-hidden="true"></span><span>Đang chuẩn bị bảng đánh giá…</span></p>'
}

function renderHomeStatic(): string {
  const meta = SEO_ROUTES.home
  const items = meta.bullets.map(item => `          <li>${escapeHtml(item)}</li>`).join('\n')
  return [
    '<article class="seo-static-fallback">',
    '        <header class="page-hero is-display">',
    '          <div class="page-hero-main">',
    `            <h1 class="page-h1 is-display">${escapeHtml(meta.h1)}</h1>`,
    `            <p class="page-lead is-display">${escapeHtml(meta.lead)}</p>`,
    '          </div>',
    '        </header>',
    '        <ul class="info-list">',
    items,
    '        </ul>',
    `        ${bootStatus()}`,
    '      </article>',
  ].join('\n')
}

function renderScopeStatic(ctx: SeoStaticContext): string {
  const meta = SEO_ROUTES.scope
  const rows = sourceRows(ctx)
  const activeCount = rows.filter(row => row.group !== 'PENDING').length
  const ruleCount = ctx.activeRuleIds?.length
  const asOf = formatVnDate(ctx.policy?.asOf ?? phase1Data.asOf)
  const release = ctx.policy?.release ?? phase1Data.release
  const fallbackBullets = activeCount === 0
    ? `<ul class="info-list">
${meta.bullets.map(item => `          <li>${escapeHtml(item)}</li>`).join('\n')}
        </ul>`
    : ''
  const facts = [
    `<div class="page-fact-row"><dt>Đối chiếu</dt><dd><span class="fact-strong">${ruleCount ?? 49} nghĩa vụ</span> · 6 trạng thái kết quả</dd></div>`,
    `<div class="page-fact-row"><dt>Văn bản luật</dt><dd><span class="fact-strong">${activeCount} đang áp dụng</span> · 1 văn bản sắp hiệu\u00A0lực</dd></div>`,
    `<div class="page-fact-row"><dt>Mốc cập nhật</dt><dd><span class="fact-strong">${escapeHtml(asOf)}</span> · bản <span class="nowrap-token">${escapeHtml(release)}</span></dd></div>`,
  ].join('')

  const tableRows = rows.map(row => {
    const notes = row.note ? `<span class="scope-src-note">${escapeHtml(row.note)}</span>` : ''
    const supp = row.supplementaryUrls.length
      ? `<div class="scope-supp-links">${row.supplementaryUrls.map(item => externalLink(item.url, item.label, item.label, 'scope-supp-link')).join(' ')}</div>`
      : ''
    const groupLabel = row.group === 'PENDING'
      ? `${UI_COPY.scopePage.lawGroups.PENDING}`
      : UI_COPY.scopePage.lawGroups[row.group]
    const linkCell = row.url
      ? externalLink(
          row.url,
          row.group === 'PENDING'
            ? UI_COPY.scopePage.pendingSource
            : row.url.toLowerCase().endsWith('.pdf') && row.supplementaryUrls.length > 0
              ? UI_COPY.scopePage.openPdfSource
              : UI_COPY.scopePage.openSource,
          `Mở ${row.title}`,
        )
      : `<span class="scope-pending-text">Chờ bản chính thức</span>`
    return [
      `          <tr${row.group === 'PENDING' ? ' class="is-z-row"' : ''}>`,
      `            <td class="scope-col-title"><span class="scope-src-title">${escapeHtml(row.title)}</span>${notes}${supp}</td>`,
      `            <td class="scope-col-group"><span class="scope-group-tag group-${row.group.toLowerCase()}">${escapeHtml(groupLabel)}</span></td>`,
      `            <td class="scope-col-date">${escapeHtml(row.effectiveDate)}</td>`,
      `            <td class="scope-col-link">${linkCell}</td>`,
      '          </tr>',
    ].join('\n')
  }).join('\n')

  const statusCards = STATUS_ORDER.map(st => {
    const label = ctx.policy?.statusLabels?.[st] ?? UI_COPY.home.statusShort[st] ?? st
    return [
      `          <div class="status-guide-card ${st}">`,
      `            <span class="status-badge ${st}"><span>${escapeHtml(label)}</span></span>`,
      `            <p>${escapeHtml(UI_COPY.scopePage.statusDescriptions[st])}</p>`,
      '          </div>',
    ].join('\n')
  }).join('\n')

  const excludedItems = ctx.guidance?.excludedFromPhase1 ?? []
  const isPendingExclusion = (item: string) => /39\/2026|chưa tính vào kết quả/i.test(item)
  const pendingExclusion = excludedItems.find(isPendingExclusion)
  const excluded = excludedItems.filter(item => !isPendingExclusion(item)).map(item =>
    `          <div class="scope-excluded-item"><p class="scope-excluded-desc">${escapeHtml(item)}</p></div>`,
  ).join('\n')
  const pendingDescription = pendingExclusion
    ?? `${scheduleZ.title} đang ở trạng thái theo dõi, chưa tính vào kết quả hiện tại; hệ thống sẽ cập nhật khi đến mốc hiệu lực.`

  const pendingStrip = [
    '        <div class="scope-excluded-pending">',
    '          <div class="scope-excluded-pending-head">',
    '            <div class="scope-excluded-item-head">',
    `              ${clockIcon('icon scope-excluded-icon is-pending')}`,
    '              <strong class="scope-excluded-title">Văn bản sắp hiệu lực</strong>',
    '            </div>',
    `            <span class="scope-group-tag group-pending">${escapeHtml(UI_COPY.scopePage.lawGroups.PENDING)} · ${escapeHtml(formatVnDate(scheduleZ.effectiveDate))}</span>`,
    '          </div>',
    `          <p class="scope-excluded-pending-desc">${escapeHtml(pendingDescription)}</p>`,
    '        </div>',
  ].join('\n')

  return [
    '<article class="seo-static-fallback info-page scope-page">',
    '        <header class="page-hero">',
    '          <div class="page-hero-main">',
    `            <h1 class="page-h1">${escapeHtml(meta.h1)}</h1>`,
    `            <p class="page-lead">${escapeHtml(meta.lead)}</p>`,
    `            <div class="page-hero-actions"><a class="btn btn-primary scope-start-cta" href="/" data-page="home">${escapeHtml(UI_COPY.scopePage.startCta)}</a></div>`,
    '          </div>',
    `          <dl class="page-facts">${facts}</dl>`,
    '        </header>',
    fallbackBullets,
    '        <section class="info-panel">',
    '          <div class="scope-panel-head">',
    `            <h2 class="info-h2">${escapeHtml(UI_COPY.scopePage.lawsHeading)}</h2>`,
    `            <p class="scope-count-status" role="status">${escapeHtml(UI_COPY.scopePage.shownCount(rows.length, rows.length))}</p>`,
    '          </div>',
    '          <div class="info-table-wrap">',
    '            <table class="info-table scope-table">',
    '              <thead><tr><th>Văn bản pháp lý</th><th>Nhóm</th><th>Hiệu lực</th><th>Văn bản gốc</th></tr></thead>',
    `              <tbody>\n${tableRows}\n              </tbody>`,
    '            </table>',
    '          </div>',
    '        </section>',
    '        <section class="info-section">',
    `          <h2 class="info-h2">${escapeHtml(UI_COPY.scopePage.statusesHeading)}</h2>`,
    `          <div class="status-guide-grid">\n${statusCards}\n          </div>`,
    '        </section>',
    '        <section class="info-panel scope-excluded-panel">',
    `          <h2 class="info-h2 scope-excluded-h2">${escapeHtml(UI_COPY.scopePage.excludedHeading)}</h2>`,
    `          <div class="scope-excluded-grid">\n${excluded}\n          </div>`,
    pendingStrip,
    '        </section>',
    `        ${bootStatus()}`,
    '      </article>',
  ].join('\n')
}

function renderPrivacyStatic(): string {
  const meta = SEO_ROUTES.privacy
  const copy = UI_COPY.privacyPage
  const pillars = copy.pillars.map(p => [
    '          <div class="info-pillar-card">',
    `            <h2 class="info-h3">${escapeHtml(p.title)}</h2>`,
    `            <p>${escapeHtml(p.body)}</p>`,
    '          </div>',
  ].join('\n')).join('\n')
  const rows = copy.lifecycleRows.map(row => [
    '            <tr>',
    `              <td><strong>${escapeHtml(row[0])}</strong></td>`,
    `              <td>${escapeHtml(row[1])}</td>`,
    `              <td>${escapeHtml(row[2])}</td>`,
    '            </tr>',
  ].join('\n')).join('\n')
  const bullets = meta.bullets.map(item => `          <li>${escapeHtml(item)}</li>`).join('\n')
  return [
    '<article class="seo-static-fallback info-page privacy-page">',
    '        <header class="page-hero">',
    '          <div class="page-hero-main">',
    `            <h1 class="page-h1">${escapeHtml(meta.h1)}</h1>`,
    `            <p class="page-lead">${escapeHtml(meta.lead)}</p>`,
    '          </div>',
    '        </header>',
    '        <section class="info-pillars-grid">',
    pillars,
    '        </section>',
    '        <section class="info-panel">',
    `          <h2 class="info-h2">${escapeHtml(copy.tableHeading)}</h2>`,
    '          <div class="info-table-wrap">',
    '            <table class="info-table">',
    `              <thead><tr>${copy.tableHeaders.map(h => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>`,
    `              <tbody>\n${rows}\n              </tbody>`,
    '            </table>',
    '          </div>',
    '        </section>',
    '        <section class="info-panel">',
    '          <ul class="info-list">',
    bullets,
    '          </ul>',
    '        </section>',
    `        ${bootStatus()}`,
    '      </article>',
  ].join('\n')
}

function renderAboutStatic(ctx: SeoStaticContext): string {
  const meta = SEO_ROUTES.about
  const copy = UI_COPY.aboutPage
  const asOf = formatVnDate(ctx.policy?.asOf ?? phase1Data.asOf)
  const release = ctx.policy?.release ?? phase1Data.release
  const items = copy.howItems.map(item => [
    '          <div class="info-pillar-card">',
    `            <h2 class="info-h3">${escapeHtml(item.title)}</h2>`,
    `            <p>${escapeHtml(item.body)}</p>`,
    '          </div>',
  ].join('\n')).join('\n')
  const bullets = meta.bullets.map(item => `          <li>${escapeHtml(item)}</li>`).join('\n')
  return [
    '<article class="seo-static-fallback info-page about-page">',
    '        <header class="page-hero">',
    '          <div class="page-hero-main">',
    `            <h1 class="page-h1">${escapeHtml(meta.h1)}</h1>`,
    `            <p class="page-lead">${escapeHtml(meta.lead)}</p>`,
    '          </div>',
    `          <dl class="page-facts"><div class="page-fact-row"><dt>Phiên bản</dt><dd><span class="fact-strong">${escapeHtml(release)}</span> · mốc luật ${escapeHtml(asOf)}</dd></div><div class="page-fact-row"><dt>Thẩm định</dt><dd><span class="fact-strong">100% quy tắc</span> do ${escapeHtml(CONTACT_CONFIG.partners.tanSonName)} rà soát</dd></div></dl>`,
    '        </header>',
    `        <section class="info-panel"><h2 class="info-h2">${escapeHtml(copy.howHeading)}</h2><div class="info-pillars-grid">\n${items}\n        </div></section>`,
    '        <section class="info-panel">',
    '          <ul class="info-list">',
    bullets,
    '          </ul>',
    '        </section>',
    `        ${bootStatus()}`,
    '      </article>',
  ].join('\n')
}

function renderContactStatic(): string {
  const meta = SEO_ROUTES.contact
  const copy = UI_COPY.contactPage
  const topics = copy.topics.map(topic => `<li>${escapeHtml(topic.label)}</li>`).join('')
  const bullets = meta.bullets.map(item => `          <li>${escapeHtml(item)}</li>`).join('\n')
  return [
    '<article class="seo-static-fallback info-page contact-page">',
    '        <header class="page-hero">',
    '          <div class="page-hero-main">',
    `            <h1 class="page-h1">${escapeHtml(meta.h1)}</h1>`,
    `            <p class="page-lead">${escapeHtml(meta.lead)}</p>`,
    '          </div>',
    '        </header>',
    '        <section class="info-panel">',
    `          <h2 class="info-h2">${escapeHtml(copy.topicHeading)}</h2>`,
    `          <ul class="info-list">${topics}</ul>`,
    `          <p class="info-prose">${escapeHtml(copy.directHeading)}: <a class="link" href="mailto:${escapeAttr(CONTACT_CONFIG.email)}">${escapeHtml(CONTACT_CONFIG.email)}</a></p>`,
    '        </section>',
    '        <section class="info-panel">',
    '          <ul class="info-list">',
    bullets,
    '          </ul>',
    '        </section>',
    `        ${bootStatus()}`,
    '      </article>',
  ].join('\n')
}

export function renderStaticMainHtml(key: SeoPageKey, ctx: SeoStaticContext = {}): string {
  switch (key) {
    case 'home':
      return renderHomeStatic()
    case 'scope':
      return renderScopeStatic(ctx)
    case 'privacy':
      return renderPrivacyStatic()
    case 'about':
      return renderAboutStatic(ctx)
    case 'contact':
      return renderContactStatic()
  }
}

function replaceMeta(html: string, pattern: RegExp, replacement: string): string {
  return pattern.test(html) ? html.replace(pattern, () => replacement) : html.replace('</head>', `  ${replacement}\n</head>`)
}

export function renderPrerenderedHtml(baseHtml: string, key: SeoPageKey, ctx: SeoStaticContext = {}): string {
  const meta = SEO_ROUTES[key]
  const url = canonicalUrlFor(key)
  let html = baseHtml
  html = replaceMeta(html, /<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(meta.title)}</title>`)
  html = replaceMeta(
    html,
    /<meta name="description" content="[^"]*">/,
    `<meta name="description" content="${escapeAttr(meta.description)}">`,
  )
  html = replaceMeta(
    html,
    /<link rel="canonical" href="[^"]*">/,
    `<link rel="canonical" href="${escapeAttr(url)}">`,
  )
  html = replaceMeta(
    html,
    /<meta property="og:url" content="[^"]*">/,
    `<meta property="og:url" content="${escapeAttr(url)}">`,
  )
  html = replaceMeta(
    html,
    /<meta property="og:title" content="[^"]*">/,
    `<meta property="og:title" content="${escapeAttr(meta.title)}">`,
  )
  html = replaceMeta(
    html,
    /<meta property="og:description" content="[^"]*">/,
    `<meta property="og:description" content="${escapeAttr(meta.description)}">`,
  )
  html = replaceMeta(
    html,
    /<meta name="twitter:title" content="[^"]*">/,
    `<meta name="twitter:title" content="${escapeAttr(meta.title)}">`,
  )
  html = replaceMeta(
    html,
    /<meta name="twitter:description" content="[^"]*">/,
    `<meta name="twitter:description" content="${escapeAttr(meta.description)}">`,
  )

  const jsonLd = renderJsonLdScript(key)
  if (/<script\s+type="application\/ld\+json"\s*>[\s\S]*?<\/script>/i.test(html)) {
    html = html.replace(/<script\s+type="application\/ld\+json"\s*>[\s\S]*?<\/script>/i, () => jsonLd)
  } else {
    html = html.replace('</head>', `  ${jsonLd}\n</head>`)
  }

  const mainHtml = renderStaticMainHtml(key, ctx)
  html = html.replace(
    /(<main id="main-content" tabindex="-1">)[\s\S]*?(<\/main>)/,
    (_match, open: string, close: string) => `${open}\n        ${mainHtml}\n      ${close}`,
  )

  if (key === 'home') {
    html = html.replace(/(<a\b[^>]*\bid="footer-home"[^>]*)(>)/, '$1 aria-current="page"$2')
  } else {
    const re = new RegExp(`(<a\\b[^>]*\\bdata-page="${key}"[^>]*)(>)`, 'g')
    html = html.replace(re, '$1 aria-current="page"$2')
  }
  return html
}
