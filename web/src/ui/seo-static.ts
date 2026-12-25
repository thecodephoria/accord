import phase1Data from '../../../data/phase1.json' with { type: 'json' }
import { CONTACT_CONFIG } from './contact-config'
import { UI_COPY } from './copy'
import { formatSourceNote } from './display-text'
import { GLOSSARY_TERMS } from './glossary-data'
import {
  ALL_SEO_PAGES,
  canonicalUrlFor,
  escapeAttr,
  escapeHtml,
  HOME_FAQS,
  isLawTopicKey,
  LAW_TOPIC_PAGES,
  LAW_TOPICS,
  renderJsonLdScript,
  SEO_ROUTES,
  SITE_URL,
  TOPIC_SOURCE_FALLBACK,
  type LawTopicKey,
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

interface StaticRule {
  id: string
  title: string
  cites?: readonly { source: string; pin: string }[]
}

export interface SeoStaticContext {
  policy?: {
    asOf?: string
    release?: string
    sources?: Record<string, StaticSource>
    statusLabels?: Record<string, string>
    rules?: readonly StaticRule[]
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
const ARROW_RIGHT_ICON_PATH = 'M224.49,136.49l-72,72a12,12,0,0,1-17-17L187,140H40a12,12,0,0,1,0-24H187L135.51,64.48a12,12,0,0,1,17-17l72,72A12,12,0,0,1,224.49,136.49Z'
const CHEVRON_DOWN_ICON_PATH = 'M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z'
const TOPIC_ICON_PATHS: Record<LawTopicKey, string> = {
  'luat-bao-ve-du-lieu-ca-nhan': 'M208,40H48A16,16,0,0,0,32,56v56c0,52.72,25.52,84.67,46.93,102.19,23.06,18.86,46,25.26,47,25.53a8,8,0,0,0,4.2,0c1-.27,23.91-6.67,47-25.53C198.48,196.67,224,164.72,224,112V56A16,16,0,0,0,208,40Zm0,72c0,37.07-13.66,67.16-40.6,89.42A129.3,129.3,0,0,1,128,223.62a128.25,128.25,0,0,1-38.92-21.81C61.82,179.51,48,149.3,48,112l0-56,160,0ZM82.34,141.66a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32l-56,56a8,8,0,0,1-11.32,0Z',
  'luat-du-lieu': 'M208,40H48A16,16,0,0,0,32,56v48a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V56A16,16,0,0,0,208,40Zm0,64H48V56H208v48Zm0,32H48a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V152A16,16,0,0,0,208,136Zm0,64H48V152H208v48Zm-20-24a12,12,0,1,1-12-12A12,12,0,0,1,188,176Zm0-96a12,12,0,1,1-12-12A12,12,0,0,1,188,80Z',
  'luat-tri-tue-nhan-tao': 'M197.58,129.06,146,110l-19-51.62a15.92,15.92,0,0,0-29.88,0L78,110l-51.62,19a15.92,15.92,0,0,0,0,29.88L78,178l19,51.62a15.92,15.92,0,0,0,29.88,0L146,178l51.62-19a15.92,15.92,0,0,0,0-29.88ZM137,164.22a8,8,0,0,0-4.74,4.74L112,223.85,91.78,169A8,8,0,0,0,87,164.22L32.15,144,87,123.78A8,8,0,0,0,91.78,119L112,64.15,132.22,119a8,8,0,0,0,4.74,4.74L191.85,144ZM144,40a8,8,0,0,1,8-8h16V16a8,8,0,0,1,16,0V32h16a8,8,0,0,1,0,16H184V64a8,8,0,0,1-16,0V48H152A8,8,0,0,1,144,40ZM248,88a8,8,0,0,1-8,8h-8v8a8,8,0,0,1-16,0V96h-8a8,8,0,0,1,0-16h8V72a8,8,0,0,1,16,0v8h8A8,8,0,0,1,248,88Z',
  'luat-an-ninh-mang': 'M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96ZM208,208H48V96H208V208Zm-68-56a12,12,0,1,1-12-12A12,12,0,0,1,140,152Z',
}

function inlineSvg(path: string, className: string): string {
  return `<svg class="${escapeAttr(className)}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" focusable="false"><path d="${path}"></path></svg>`
}

function clockIcon(className: string): string {
  return inlineSvg(CLOCK_ICON_PATH, className)
}

function stripEffectivePrefix(summary: string): string {
  return summary.replace(/^Hiệu lực\s+\d{2}\/\d{2}\/\d{4}\s*·\s*/u, '')
}

function renderTopicCardStatic(key: LawTopicKey, indent = '          '): string {
  const topic = LAW_TOPICS[key]
  return [
    `${indent}<a class="d1a-topic-card" href="${escapeAttr(topic.path)}" data-page="${escapeAttr(topic.key)}">`,
    `${indent}  <div class="d1a-topic-top">`,
    `${indent}    <span class="d1a-topic-code-wrap"><span class="d1a-topic-icon-box" aria-hidden="true">${inlineSvg(TOPIC_ICON_PATHS[key], 'icon icon-sm')}</span><span class="d1a-topic-code">${escapeHtml(topic.lawCode)}</span></span>`,
    `${indent}    <span class="d1a-topic-date">Hiệu lực ${escapeHtml(topic.effectiveDate)}</span>`,
    `${indent}  </div>`,
    `${indent}  <h3 class="d1a-topic-title">${escapeHtml(topic.shortTitle)}</h3>`,
    `${indent}  <p class="d1a-topic-desc">${escapeHtml(stripEffectivePrefix(topic.cardSummary))}</p>`,
    `${indent}  <div class="d1a-topic-foot"><span class="d1a-topic-more">Xem tóm tắt</span><span class="d1a-topic-arrow-box" aria-hidden="true">${inlineSvg(ARROW_RIGHT_ICON_PATH, 'icon icon-xs')}</span></div>`,
    `${indent}</a>`,
  ].join('\n')
}

function renderTopicCrosslinksStatic(heading = 'Chuyên đề pháp lý & Thuật ngữ liên quan'): string {
  const links = [
    ...LAW_TOPIC_PAGES.map(key => {
      const meta = SEO_ROUTES[key]
      return `            <a class="topic-crosslink" href="${escapeAttr(meta.path)}" data-page="${escapeAttr(key)}">${escapeHtml(meta.h1)}</a>`
    }),
    `            <a class="topic-crosslink" href="/thuat-ngu" data-page="thuat-ngu">Thuật ngữ pháp lý (${GLOSSARY_TERMS.length} mục)</a>`,
  ].join('\n')
  return [
    '        <section class="info-panel topic-crosslinks-panel">',
    `          <h2 class="info-h2">${escapeHtml(heading)}</h2>`,
    '          <nav class="topic-crosslinks" aria-label="Liên kết chuyên đề pháp lý">',
    links,
    '          </nav>',
    '        </section>',
  ].join('\n')
}

function externalLink(url: string, label: string, ariaLabel: string, className = 'info-ext-link'): string {
  return `<a class="${escapeAttr(className)}" href="${escapeAttr(url)}" target="_blank" rel="noopener noreferrer" title="Mở liên kết ngoài ở tab mới · Không gửi dữ liệu phiên" aria-label="${escapeAttr(`${ariaLabel} (mở tab mới · không gửi dữ liệu phiên)`)}">${escapeHtml(label)}</a>`
}

function bootStatus(): string {
  return '<p class="boot-status" role="status" aria-live="polite"><span class="boot-spinner" aria-hidden="true"></span><span>Đang chuẩn bị bảng đánh giá…</span></p>'
}

function renderHomeStatic(ctx: SeoStaticContext): string {
  const meta = SEO_ROUTES.home
  const sourceCount = ctx.activeSourceIds?.length ?? Object.keys(ctx.policy?.sources ?? {}).length
  const sourceCountLabel = sourceCount > 0 ? sourceCount : 14
  const items = meta.bullets.map(item => `          <li>${escapeHtml(item)}</li>`).join('\n')
  const topicCards = LAW_TOPIC_PAGES.map(key => renderTopicCardStatic(key, '              ')).join('\n')
  const faqItems = HOME_FAQS.map((item, idx) => [
    `              <details class="d1a-faq-item"${idx === 0 ? ' open' : ''}>`,
    `                <summary class="d1a-faq-q"><span>${escapeHtml(item.question)}</span><span class="d1a-faq-toggle" aria-hidden="true">${inlineSvg(CHEVRON_DOWN_ICON_PATH, 'icon icon-xs')}</span></summary>`,
    `                <p class="d1a-faq-a">${escapeHtml(item.answer)}</p>`,
    '              </details>',
  ].join('\n')).join('\n')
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
    '        <section class="d1a-seo-section" aria-labelledby="home-topics-heading">',
    '          <div class="d1a-seo-block">',
    '            <div class="d1a-seo-head-row">',
    '              <h2 id="home-topics-heading" class="d1a-seo-h2">4 chuyên đề pháp lý chính</h2>',
    `              <a class="d1a-seo-head-link" href="/scope" data-page="scope"><span>Xem đủ ${sourceCountLabel} văn bản</span>${inlineSvg(ARROW_RIGHT_ICON_PATH, 'icon icon-xs')}</a>`,
    '            </div>',
    `            <div class="d1a-topic-grid">\n${topicCards}\n            </div>`,
    '          </div>',
    '          <div class="d1a-faq-split">',
    '            <div class="d1a-faq-rail">',
    '              <h2 id="home-faq-heading" class="d1a-seo-h2">Câu hỏi thường gặp</h2>',
    '              <p class="d1a-faq-lead">Giải đáp nhanh về bảo mật dữ liệu trên trình duyệt, phạm vi đối chiếu và giá trị pháp lý của kết quả.</p>',
    `              <a class="d1a-seo-head-link" href="/contact" data-page="contact"><span>Góp ý hoặc hỏi thêm</span>${inlineSvg(ARROW_RIGHT_ICON_PATH, 'icon icon-xs')}</a>`,
    '            </div>',
    `            <div class="d1a-faq-list">\n${faqItems}\n            </div>`,
    '          </div>',
    '        </section>',
    `        ${bootStatus()}`,
    '      </article>',
  ].join('\n')
}

function renderLawTopicStatic(key: LawTopicKey, ctx: SeoStaticContext): string {
  const meta = SEO_ROUTES[key]
  const topic = LAW_TOPICS[key]
  const sources = ctx.policy?.sources ?? {}
  const asOf = formatVnDate(ctx.policy?.asOf ?? phase1Data.asOf)
  const release = ctx.policy?.release ?? phase1Data.release

  const docRows = topic.sourceIds.map(id => {
    const raw = sources[id] ?? TOPIC_SOURCE_FALLBACK[id]
    if (!raw) return ''
    const note = raw.note ? `<span class="scope-src-note">${escapeHtml(formatSourceNote(raw.note))}</span>` : ''
    const linkCell = raw.url
      ? externalLink(raw.url, UI_COPY.scopePage.openSource, `Mở ${raw.title}`)
      : '<span class="scope-pending-text">Chờ bản chính thức</span>'
    return [
      '            <tr>',
      `              <td class="scope-col-title" data-label="Văn bản pháp lý"><span class="scope-src-title">${escapeHtml(raw.title)}</span>${note}</td>`,
      `              <td class="scope-col-date" data-label="Hiệu lực">${escapeHtml(formatVnDate(raw.effectiveDate))}</td>`,
      `              <td class="scope-col-link" data-label="Văn bản gốc">${linkCell}</td>`,
      '            </tr>',
    ].join('\n')
  }).filter(Boolean).join('\n')

  const wantedIds = new Set(topic.ruleIds)
  const matchedRules = (ctx.policy?.rules ?? []).filter(rule => wantedIds.has(rule.id))
  const ruleRows = matchedRules.map(rule => {
    const cites = (rule.cites ?? [])
      .filter(c => topic.sourceIds.includes(c.source) || key === 'luat-tri-tue-nhan-tao')
      .map(c => {
        const s = sources[c.source] ?? TOPIC_SOURCE_FALLBACK[c.source]
        return s ? `${s.title}: ${c.pin}` : c.pin
      })
      .join('; ')
    return [
      '            <tr>',
      `              <td data-label="Mã"><span class="nowrap-token">${escapeHtml(rule.id)}</span></td>`,
      `              <td data-label="Nghĩa vụ">${escapeHtml(rule.title)}</td>`,
      `              <td data-label="Điều khoản tham chiếu">${escapeHtml(cites || '—')}</td>`,
      '            </tr>',
    ].join('\n')
  }).join('\n')

  const highlights = topic.highlights.map(item => `          <li>${escapeHtml(item)}</li>`).join('\n')
  const topicFaqs = topic.faqs.map((item, idx) => [
    `            <details class="d1a-faq-item"${idx === 0 ? ' open' : ''}>`,
    `              <summary class="d1a-faq-q"><span>${escapeHtml(item.question)}</span><span class="d1a-faq-toggle" aria-hidden="true">${inlineSvg(CHEVRON_DOWN_ICON_PATH, 'icon icon-xs')}</span></summary>`,
    `              <p class="d1a-faq-a">${escapeHtml(item.answer)}</p>`,
    '            </details>',
  ].join('\n')).join('\n')
  const siblings = LAW_TOPIC_PAGES.filter(other => other !== key).map(other => renderTopicCardStatic(other, '            ')).join('\n')

  const rulesSection = matchedRules.length > 0
    ? [
        '        <section class="info-panel">',
        `          <h2 class="info-h2">Nghĩa vụ đối chiếu trong công cụ (${matchedRules.length} mục)</h2>`,
        '          <div class="info-table-wrap">',
        '            <table class="info-table">',
        '              <thead><tr><th>Mã</th><th>Nghĩa vụ</th><th>Điều khoản tham chiếu</th></tr></thead>',
        `              <tbody>\n${ruleRows}\n              </tbody>`,
        '            </table>',
        '          </div>',
        '        </section>',
      ].join('\n')
    : ''

  const noteBlock = topic.note
    ? `        <p class="info-prose">${escapeHtml(topic.note)}</p>`
    : ''

  const sourceCount = ctx.activeSourceIds?.length ?? Object.keys(sources).length
  const sourceCountLabel = sourceCount > 0 ? sourceCount : 14

  return [
    '<article class="seo-static-fallback info-page topic-page">',
    '        <nav class="topic-breadcrumb" aria-label="Đường dẫn">',
    '          <a href="/" data-page="home">Trang chủ</a>',
    '          <span aria-hidden="true">/</span>',
    '          <a href="/scope" data-page="scope">Phạm vi &amp; Pháp lý</a>',
    '          <span aria-hidden="true">/</span>',
    `          <span aria-current="page">${escapeHtml(topic.shortTitle)}</span>`,
    '        </nav>',
    '        <header class="page-hero">',
    '          <div class="page-hero-main">',
    `            <h1 class="page-h1">${escapeHtml(meta.h1)}</h1>`,
    `            <p class="page-lead">${escapeHtml(meta.lead)}</p>`,
    '            <div class="page-hero-actions">',
    '              <a class="btn btn-primary scope-start-cta" href="/" data-page="home">Bắt đầu rà soát</a>',
    `              <a class="btn btn-secondary" href="/scope" data-page="scope">Xem đủ ${sourceCountLabel} văn bản</a>`,
    '            </div>',
    '          </div>',
    `          <dl class="page-facts"><div class="page-fact-row"><dt>Số hiệu</dt><dd><span class="fact-strong">${escapeHtml(topic.lawCode)}</span></dd></div><div class="page-fact-row"><dt>Hiệu lực</dt><dd><span class="fact-strong">${escapeHtml(topic.effectiveDate)}</span></dd></div><div class="page-fact-row"><dt>Mốc đối chiếu</dt><dd><span class="fact-strong">${escapeHtml(asOf)}</span> · bản <span class="nowrap-token">${escapeHtml(release)}</span></dd></div></dl>`,
    '        </header>',
    '        <section class="info-panel topic-tldr-panel" aria-labelledby="topic-tldr-heading">',
    '          <h2 id="topic-tldr-heading" class="info-h2">Tóm tắt nhanh</h2>',
    `          <p class="info-prose topic-tldr-body">${escapeHtml(topic.tldr)}</p>`,
    '        </section>',
    '        <section class="info-panel">',
    '          <h2 class="info-h2">Điểm trọng tâm khi tự rà soát</h2>',
    `          <ul class="info-list">\n${highlights}\n          </ul>`,
    noteBlock,
    '        </section>',
    '        <section class="info-panel">',
    '          <h2 class="info-h2">Văn bản gốc &amp; hướng dẫn</h2>',
    '          <div class="info-table-wrap">',
    '            <table class="info-table scope-table">',
    '              <thead><tr><th>Văn bản pháp lý</th><th>Hiệu lực</th><th>Văn bản gốc</th></tr></thead>',
    `              <tbody>\n${docRows}\n              </tbody>`,
    '            </table>',
    '          </div>',
    '        </section>',
    rulesSection,
    '        <section class="info-panel topic-faq-panel" aria-labelledby="topic-faq-heading">',
    '          <h2 id="topic-faq-heading" class="info-h2">Câu hỏi thường gặp</h2>',
    `          <div class="d1a-faq-list">\n${topicFaqs}\n          </div>`,
    `          <p class="info-prose">Tra cứu thêm khái niệm tại <a class="link" href="/thuat-ngu" data-page="thuat-ngu">Thuật ngữ pháp lý (${GLOSSARY_TERMS.length} mục)</a>.</p>`,
    '        </section>',
    '        <section class="info-section">',
    '          <h2 class="info-h2">Chuyên đề pháp lý khác</h2>',
    `          <div class="d1a-topic-grid is-3col">\n${siblings}\n          </div>`,
    '        </section>',
    `        ${bootStatus()}`,
    '      </article>',
  ].filter(Boolean).join('\n')
}

function renderGlossaryStatic(ctx: SeoStaticContext): string {
  const meta = SEO_ROUTES['thuat-ngu']
  const sources = ctx.policy?.sources ?? {}
  const asOf = formatVnDate(ctx.policy?.asOf ?? phase1Data.asOf)
  const release = ctx.policy?.release ?? phase1Data.release
  const rows = GLOSSARY_TERMS.map(entry => {
    const rawTitle = entry.title ?? entry.term
    const displayTitle = rawTitle.charAt(0).toLocaleUpperCase('vi-VN') + rawTitle.slice(1)
    const cites = entry.sources
      .map(ref => {
        const src = sources[ref.source] ?? TOPIC_SOURCE_FALLBACK[ref.source]
        return src?.url
          ? externalLink(src.url, ref.pin, `${ref.pin} (${src.title})`)
          : escapeHtml(ref.pin)
      })
      .join(' · ')
    return [
      `          <article class="glossary-card" id="term-${escapeAttr(entry.id)}">`,
      `            <h2 class="glossary-card-title">${escapeHtml(displayTitle)}</h2>`,
      `            <p class="glossary-card-body">${escapeHtml(entry.summary)}</p>`,
      `            <p class="glossary-card-cites">${cites}</p>`,
      '          </article>',
    ].join('\n')
  }).join('\n')

  return [
    '<article class="seo-static-fallback info-page glossary-page">',
    '        <nav class="topic-breadcrumb" aria-label="Đường dẫn">',
    '          <a href="/" data-page="home">Trang chủ</a>',
    '          <span aria-hidden="true">/</span>',
    '          <a href="/scope" data-page="scope">Phạm vi &amp; Pháp lý</a>',
    '          <span aria-hidden="true">/</span>',
    `          <span aria-current="page">${escapeHtml(meta.breadcrumbLabel)}</span>`,
    '        </nav>',
    '        <header class="page-hero">',
    '          <div class="page-hero-main">',
    `            <h1 class="page-h1">${escapeHtml(meta.h1)}</h1>`,
    `            <p class="page-lead">${escapeHtml(meta.lead)}</p>`,
    '            <div class="page-hero-actions">',
    '              <a class="btn btn-primary scope-start-cta" href="/" data-page="home">Bắt đầu rà soát</a>',
    '              <a class="btn btn-secondary" href="/scope" data-page="scope">Xem Phạm vi &amp; Pháp lý</a>',
    '            </div>',
    '          </div>',
    `          <dl class="page-facts"><div class="page-fact-row"><dt>Tổng số mục</dt><dd><span class="fact-strong">${GLOSSARY_TERMS.length} thuật ngữ</span> · đã rà soát pháp lý</dd></div><div class="page-fact-row"><dt>Mốc đối chiếu</dt><dd><span class="fact-strong">${escapeHtml(asOf)}</span> · bản <span class="nowrap-token">${escapeHtml(release)}</span></dd></div></dl>`,
    '        </header>',
    '        <section class="glossary-list" aria-label="Danh mục thuật ngữ pháp lý">',
    rows,
    '        </section>',
    renderTopicCrosslinksStatic('4 chuyên đề pháp lý chính'),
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
      `            <td class="scope-col-title" data-label="Văn bản pháp lý"><span class="scope-src-title">${escapeHtml(row.title)}</span>${notes}${supp}</td>`,
      `            <td class="scope-col-group" data-label="Nhóm"><span class="scope-group-tag group-${row.group.toLowerCase()}">${escapeHtml(groupLabel)}</span></td>`,
      `            <td class="scope-col-date" data-label="Hiệu lực">${escapeHtml(row.effectiveDate)}</td>`,
      `            <td class="scope-col-link" data-label="Văn bản gốc">${linkCell}</td>`,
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

  const topicLinksSection = [
    '        <section class="info-section">',
    '          <div class="d1a-seo-head-row">',
    '            <h2 class="info-h2">4 chuyên đề pháp lý chính</h2>',
    `            <a class="d1a-seo-head-link" href="/thuat-ngu" data-page="thuat-ngu"><span>Tra cứu ${GLOSSARY_TERMS.length} thuật ngữ</span>${inlineSvg(ARROW_RIGHT_ICON_PATH, 'icon icon-xs')}</a>`,
    '          </div>',
    '          <div class="d1a-topic-grid">',
    ...LAW_TOPIC_PAGES.map(topicKey => renderTopicCardStatic(topicKey, '            ')),
    '          </div>',
    '        </section>',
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
    topicLinksSection,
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
    `              <td data-label="${escapeAttr(copy.tableHeaders[0])}"><strong>${escapeHtml(row[0])}</strong></td>`,
    `              <td data-label="${escapeAttr(copy.tableHeaders[1])}">${escapeHtml(row[1])}</td>`,
    `              <td data-label="${escapeAttr(copy.tableHeaders[2])}">${escapeHtml(row[2])}</td>`,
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
    renderTopicCrosslinksStatic(),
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
    renderTopicCrosslinksStatic(),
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
    renderTopicCrosslinksStatic(),
    `        ${bootStatus()}`,
    '      </article>',
  ].join('\n')
}

export function renderStaticMainHtml(key: SeoPageKey, ctx: SeoStaticContext = {}): string {
  if (isLawTopicKey(key)) return renderLawTopicStatic(key, ctx)
  switch (key) {
    case 'home':
      return renderHomeStatic(ctx)
    case 'scope':
      return renderScopeStatic(ctx)
    case 'privacy':
      return renderPrivacyStatic()
    case 'about':
      return renderAboutStatic(ctx)
    case 'contact':
      return renderContactStatic()
    case 'thuat-ngu':
      return renderGlossaryStatic(ctx)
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

  const jsonLd = renderJsonLdScript(key, ctx.policy?.asOf, ctx.policy?.release)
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
  } else if (!isLawTopicKey(key)) {
    const re = new RegExp(`(<a\\b[^>]*\\bdata-page="${key}"[^>]*)(>)`, 'g')
    html = html.replace(re, '$1 aria-current="page"$2')
  }
  return html
}

export function renderNotFoundHtml(baseHtml: string): string {
  const title = 'Không tìm thấy trang (404) · Tuân thủ số'
  const description = 'Đường dẫn bạn truy cập không tồn tại trên Tuân thủ số. Quay lại trang tự rà soát hoặc xem Phạm vi & Pháp lý.'
  let html = baseHtml
  html = replaceMeta(html, /<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`)
  html = replaceMeta(
    html,
    /<meta name="description" content="[^"]*">/,
    `<meta name="description" content="${escapeAttr(description)}">`,
  )
  html = replaceMeta(
    html,
    /<meta property="og:description" content="[^"]*">/,
    `<meta property="og:description" content="${escapeAttr(description)}">`,
  )
  html = replaceMeta(
    html,
    /<meta name="robots" content="[^"]*">/,
    '<meta name="robots" content="noindex, follow">',
  )
  html = html.replace(/^\s*<link rel="canonical" href="[^"]*">\r?\n?/m, '')
  html = html.replace(/^\s*<meta property="og:url" content="[^"]*">\r?\n?/m, '')
  html = html.replace(/[ \t]*<script\s+type="application\/ld\+json"\s*>[\s\S]*?<\/script>\r?\n?/gi, '')
  html = html.replace(/[ \t]*<div id="app-loader"[\s\S]*?<\/div>\s*<\/div>\s*<\/div>\r?\n?/i, '')

  const notFoundMain = [
    '<article class="info-page not-found-page">',
    '        <header class="page-hero">',
    '          <div class="page-hero-main">',
    '            <h1 class="page-h1">Không tìm thấy trang (404)</h1>',
    '            <p class="page-lead">Đường dẫn bạn vừa mở không tồn tại hoặc đã được chuyển sang địa chỉ khác trên Tuân thủ số.</p>',
    '            <div class="page-hero-actions">',
    '              <a class="btn btn-primary" href="/" data-page="home">Về trang tự rà soát</a>',
    '              <a class="btn btn-secondary" href="/scope" data-page="scope">Xem Phạm vi &amp; Pháp lý</a>',
    '              <a class="btn btn-secondary" href="/thuat-ngu" data-page="thuat-ngu">Tra cứu thuật ngữ</a>',
    '            </div>',
    '          </div>',
    '        </header>',
    renderTopicCrosslinksStatic('4 chuyên đề pháp lý chính'),
    '      </article>',
  ].join('\n')

  html = html.replace(
    /(<main id="main-content" tabindex="-1">)[\s\S]*?(<\/main>)/,
    (_match, open: string, close: string) => `${open}\n        ${notFoundMain}\n      ${close}`,
  )
  return html
}

export function renderLlmsTxt(ctx: SeoStaticContext = {}): string {
  const asOf = ctx.policy?.asOf ?? phase1Data.asOf
  const release = ctx.policy?.release ?? phase1Data.release
  const rows = sourceRows(ctx)
  const activeCount = rows.filter(r => r.group !== 'PENDING').length || 14
  const ruleCount = ctx.activeRuleIds?.length ?? ctx.policy?.rules?.length ?? 49

  const routeLines = ALL_SEO_PAGES.map(key => {
    const meta = SEO_ROUTES[key]
    return `- [${meta.title}](${canonicalUrlFor(key)}): ${meta.description}`
  })

  return [
    '# Tuân thủ số',
    '',
    `> Công cụ cộng đồng miễn phí do ${CONTACT_CONFIG.partners.qoreveilName} và ${CONTACT_CONFIG.partners.tanSonName} (MST ${CONTACT_CONFIG.partners.tanSonTaxId}) phát triển, giúp hộ kinh doanh, SME, nhóm phát triển sản phẩm công nghệ/AI và doanh nghiệp tại Việt Nam tự rà soát nghĩa vụ pháp lý về dữ liệu số, dữ liệu cá nhân, AI và an ninh mạng trong 10 phút.`,
    '',
    '## Nguyên tắc & Độ tin cậy',
    `- Phiên bản phát hành: ${release} · Mốc pháp lý đối chiếu: ${formatVnDate(asOf)} (${asOf}).`,
    `- Phạm vi hiện hành: ${activeCount} văn bản pháp luật Việt Nam đang áp dụng (${ruleCount} nghĩa vụ đối chiếu, trả về 1 trong 6 trạng thái: GAP, REVIEW, UNKNOWN, OK, EXEMPT, NA).`,
    `- Văn bản sắp hiệu lực (chưa tính vào kết quả hiện tại): ${scheduleZ.title} (dự kiến hiệu lực ${formatVnDate(scheduleZ.effectiveDate)}).`,
    "- Bảo mật & Quyền riêng tư: 100% chạy cục bộ trên trình duyệt với CSP connect-src 'none', không đăng nhập, 0 cookie, 0 localStorage, 0 IndexedDB; chỉ lưu tạm phiên trong sessionStorage theo tab và tự xóa khi đóng tab hoặc sau 8 giờ.",
    '- Kiểm chứng hình thức: cây quy tắc được chứng minh bằng Lean 4 (19 định lý L1–L19) và rà soát sổ pháp lý 118 dòng do Công ty TNHH Luật Tân Sơn xác nhận.',
    '- Giới hạn: công cụ hỗ trợ tự rà soát nội bộ, không chấm điểm phần trăm tuân thủ, không cấp chứng nhận và không thay thế tư vấn pháp lý của luật sư.',
    '',
    '## Các trang chính',
    ...routeLines,
    '',
    '## Tài liệu đầy đủ cho hệ thống AI',
    `- [Bản tổng hợp đầy đủ (llms-full.txt)](${SITE_URL}/llms-full.txt): Tóm tắt 4 chuyên đề luật, danh mục văn bản gốc, câu hỏi thường gặp, thuật ngữ và danh sách nghĩa vụ đối chiếu.`,
    `- [Sơ đồ trang (sitemap.xml)](${SITE_URL}/sitemap.xml)`,
    `- [Mã nguồn mở (GitHub)](${CONTACT_CONFIG.repoUrl})`,
    `- Liên hệ: ${CONTACT_CONFIG.email}`,
    '',
  ].join('\n')
}

export function renderLlmsFullTxt(ctx: SeoStaticContext = {}): string {
  const asOf = ctx.policy?.asOf ?? phase1Data.asOf
  const release = ctx.policy?.release ?? phase1Data.release
  const sources = ctx.policy?.sources ?? {}
  const rows = sourceRows(ctx)
  const activeRows = rows.filter(r => r.group !== 'PENDING')
  const pendingRows = rows.filter(r => r.group === 'PENDING')
  const rules = ctx.policy?.rules ?? []

  const sections: string[] = [
    '# Tuân thủ số — Tài liệu tổng hợp đầy đủ (llms-full.txt)',
    '',
    `> Nguồn chính thức: ${SITE_URL}/ · Đơn vị thực hiện: ${CONTACT_CONFIG.partners.qoreveilName} × ${CONTACT_CONFIG.partners.tanSonName} (MST ${CONTACT_CONFIG.partners.tanSonTaxId}) · Phiên bản: ${release} · Mốc luật: ${formatVnDate(asOf)} (${asOf}).`,
    '',
    '## 1. Giới thiệu & Cam kết vận hành',
    '- Mục đích: Tự rà soát nghĩa vụ pháp lý về dữ liệu số, bảo vệ dữ liệu cá nhân, trí tuệ nhân tạo (AI) và an ninh mạng theo pháp luật Việt Nam.',
    '- Đối tượng phù hợp: Hộ kinh doanh, doanh nghiệp nhỏ và vừa (SME), nhóm phát triển sản phẩm công nghệ/AI, doanh nghiệp lớn và cá nhân ngoài khu vực nhà nước tại Việt Nam.',
    "- Kiến trúc quyền riêng tư: 100% xử lý cục bộ trên trình duyệt, CSP connect-src 'none', 0 cookie, 0 localStorage, 0 IndexedDB, không đăng nhập, không chèn tracker/analytics beacon; xuất PDF A4, Word (.docx), Markdown (.md) ngay trên thiết bị.",
    '- Kiểm chứng logic: 19 định lý Lean 4 (L1–L19) kiểm chứng tính đầy đủ bảng 81 tổ hợp, ranh giới miễn trừ Điều 38 vs XB01, khóa cổng nguồn Z trước 01/07/2027, và 118/118 dòng sổ rà pháp lý do Công ty TNHH Luật Tân Sơn phê duyệt.',
    '- Lưu ý pháp lý: Không chấm điểm %, không cấp chứng nhận tuân thủ và không thay thế tư vấn pháp lý.',
    '',
    '## 2. Danh mục trang trên website',
    ...ALL_SEO_PAGES.map(key => {
      const meta = SEO_ROUTES[key]
      return `- ${meta.h1} (${canonicalUrlFor(key)}): ${meta.description}`
    }),
    '',
    '## 3. Văn bản pháp luật đang áp dụng & Văn bản theo dõi',
    ...activeRows.map(row => `- ${row.title} | Hiệu lực: ${row.effectiveDate}${row.url ? ` | Nguồn: ${row.url}` : ''}${row.note ? ` | Ghi chú: ${row.note}` : ''}`),
    ...pendingRows.map(row => `- [ĐANG THEO DÕI — CHƯA ÁP DỤNG] ${row.title} | Hiệu lực dự kiến: ${row.effectiveDate}${row.url ? ` | Nguồn: ${row.url}` : ''} | ${row.note}`),
    '',
    '## 4. 4 Chuyên đề pháp lý chính',
  ]

  for (const key of LAW_TOPIC_PAGES) {
    const meta = SEO_ROUTES[key]
    const topic = LAW_TOPICS[key]
    sections.push(
      `### ${meta.h1} (${canonicalUrlFor(key)})`,
      `- Số hiệu: ${topic.lawCode} · Hiệu lực: ${topic.effectiveDate} · Văn bản gốc: ${topic.primaryUrl}`,
      `- Tóm tắt nhanh: ${topic.tldr}`,
      '- Văn bản hướng dẫn:',
      ...topic.implementingActs.map(act => `  - ${act.name} (${act.identifier}, hiệu lực ${formatVnDate(act.date)}): ${act.url}`),
      '- Điểm trọng tâm:',
      ...topic.highlights.map(h => `  - ${h}`),
      ...(topic.note ? [`- Lưu ý: ${topic.note}`] : []),
      '- Câu hỏi thường gặp:',
      ...topic.faqs.flatMap(f => [`  - Hỏi: ${f.question}`, `    Đáp: ${f.answer}`]),
      '',
    )
  }

  sections.push('## 5. Câu hỏi thường gặp chung (Trang chủ)')
  for (const faq of HOME_FAQS) {
    sections.push(`- Hỏi: ${faq.question}`, `  Đáp: ${faq.answer}`)
  }
  sections.push('')

  sections.push(`## 6. Thuật ngữ pháp lý (${GLOSSARY_TERMS.length} mục — ${canonicalUrlFor('thuat-ngu')})`)
  for (const entry of GLOSSARY_TERMS) {
    const cites = entry.sources.map(s => s.pin).join('; ')
    sections.push(`- **${entry.title ?? entry.term}**: ${entry.summary} (${cites})`)
  }
  sections.push('')

  if (rules.length > 0) {
    sections.push(`## 7. Danh sách nghĩa vụ đối chiếu trong bộ quy tắc (${rules.length} mục)`)
    for (const rule of rules) {
      const cites = (rule.cites ?? [])
        .map(c => {
          const s = sources[c.source] ?? TOPIC_SOURCE_FALLBACK[c.source]
          return s ? `${s.title}: ${c.pin}` : c.pin
        })
        .join('; ')
      sections.push(`- \`${rule.id}\` — ${rule.title}${cites ? ` (${cites})` : ''}`)
    }
    sections.push('')
  }

  return sections.join('\n')
}
