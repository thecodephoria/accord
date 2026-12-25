import { policy } from '../gate'
import { evaluateSampleCase, type SampleCase, type SampleCaseId } from '../sample-cases'
import type { Finding, FlowKind, Report, Status } from '../types'
import { UI_COPY } from './copy'
import { formatPlainTitle, formatSourceNote, normalizeSearchText } from './display-text'
import { button, el, elClass, svgIcon, type IconName } from './dom'
import { GLOSSARY_TERMS } from './glossary-data'
import { HOME_FAQS, LAW_TOPIC_PAGES, LAW_TOPICS, SEO_ROUTES, TOPIC_SOURCE_FALLBACK, type LawTopicKey } from './seo'

export type InfoPageId = 'about' | 'scope' | 'privacy' | 'contact' | 'transparency' | 'thuat-ngu' | LawTopicKey

export interface HomeOptions {
  onOpenSample?: (id: SampleCaseId) => void
}

const DEFAULT_FLOW: FlowKind = 'CONTENT'
const DEFAULT_SAMPLE: SampleCaseId = 'T103'
const DIST_ORDER: readonly Status[] = ['GAP', 'REVIEW', 'UNKNOWN', 'OK', 'EXEMPT', 'NA']
const TOPIC_ICONS: Record<LawTopicKey, IconName> = {
  'luat-bao-ve-du-lieu-ca-nhan': 'shield',
  'luat-du-lieu': 'server',
  'luat-tri-tue-nhan-tao': 'sparkle',
  'luat-an-ninh-mang': 'lock',
}

function stripEffectivePrefix(summary: string): string {
  return summary.replace(/^Hiệu lực\s+\d{2}\/\d{2}\/\d{4}\s*·\s*/u, '')
}

function buildSpaLink(
  href: string,
  page: InfoPageId,
  label: string,
  className: string,
  openPage?: (page: InfoPageId) => void,
): HTMLAnchorElement {
  const link = elClass('a', className, el('span', label), svgIcon('arrow-right', 'icon icon-xs')) as HTMLAnchorElement
  link.href = href
  link.dataset.page = page
  if (openPage) {
    link.onclick = (e: MouseEvent) => {
      if (e && (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return
      e?.preventDefault?.()
      openPage(page)
    }
  }
  return link
}

function buildDossierBody(
  sample: SampleCase,
  report: Report,
  onOpenSample?: (id: SampleCaseId) => void,
): Node[] {
  const head = elClass(
    'div',
    'd1a-dos-head',
    elClass(
      'div',
      'd1a-dos-bar',
      elClass('p', 'd1a-dos-eyebrow', UI_COPY.home.dossierEyebrow),
      elClass('span', 'd1a-dos-meta', UI_COPY.home.dossierObligationsMeta(report.findings.length)),
    ),
    elClass('h2', 'd1a-dos-title', UI_COPY.home.dossierTitle),
  )

  const distBar = elClass('div', 'd1a-dist-bar')
  distBar.setAttribute('aria-hidden', 'true')
  const distLegend = elClass('ul', 'd1a-dist-legend')
  const total = report.findings.length
  let legendCount = 0
  for (const st of DIST_ORDER) {
    const count = report.counts[st]
    if (count <= 0) continue
    const label = UI_COPY.home.statusShort[st] ?? policy.statusLabels[st] ?? st
    const seg = elClass('span', `d1a-dist-seg ${st}`)
    // CSSOM property keeps 0 inline style="" attributes under strict CSP (matches results.ts).
    if (seg.style) seg.style.flexGrow = String(count)
    seg.title = `${label}: ${count}/${total}`
    distBar.append(seg)
    if (legendCount < 3) {
      legendCount += 1
      distLegend.append(
        elClass(
          'li',
          `d1a-dist-item ${st}`,
          elClass('span', `d1a-dist-dot ${st}`),
          elClass('span', 'd1a-dist-label', label),
          elClass('span', 'd1a-dist-count', String(count)),
        ),
      )
    }
  }

  const distBlock = elClass('div', 'd1a-dist-block', distBar, distLegend)

  const byId = new Map(report.findings.map(f => [f.id, f]))
  const priorityItems = report.firstThree
    .map(id => byId.get(id))
    .filter((f): f is Finding => Boolean(f))
    .slice(0, 3)
    .map((finding, idx) => {
      const num = elClass('span', 'd1a-prio-num', String(idx + 1).padStart(2, '0'))
      const statusLabel = UI_COPY.home.statusShort[finding.status] ?? policy.statusLabels[finding.status] ?? finding.status
      const statusDot = elClass('span', `d1a-st-dot ${finding.status}`)
      statusDot.setAttribute('aria-hidden', 'true')
      const statusInline = elClass(
        'span',
        `d1a-st-inline ${finding.status}`,
        statusDot,
        elClass('span', 'd1a-st-label', statusLabel),
      )
      return elClass(
        'li',
        'd1a-prio-item',
        num,
        elClass(
          'div',
          'd1a-prio-content',
          elClass('p', 'd1a-prio-name', formatPlainTitle(finding.title)),
          statusInline,
        ),
      )
    })

  const prioList = elClass('ol', 'd1a-prio-list', ...priorityItems)

  const nodes: Node[] = [head, distBlock, prioList]
  if (onOpenSample) {
    const openFullBtn = button(
      UI_COPY.home.dossierOpenFull,
      () => onOpenSample(sample.id),
      'link link-btn d1a-open-full-btn',
    )
    openFullBtn.dataset.sample = sample.id
    nodes.push(elClass('div', 'd1a-dos-foot', openFullBtn))
  }

  return nodes
}

export function home(start: (kind: FlowKind) => void, openPage?: (page: InfoPageId) => void, opts?: HomeOptions): HTMLElement {
  const supportsVt = typeof (document as Document & { startViewTransition?: unknown }).startViewTransition === 'function'
  const root = elClass('div', supportsVt ? 'home-view d1a-home' : 'home-view d1a-home is-view-enter')

  const sourceCount = Object.keys(policy.sources).length

  // Hero 2-column split: Editorial serif value prop + Architectural Dossier Sheet
  const startBtn = elClass(
    'button',
    'btn btn-primary primary home-start-cta',
    el('span', UI_COPY.home.startCta),
    svgIcon('arrow-right', 'icon arrow-cue'),
  ) as HTMLButtonElement
  startBtn.id = 'start'
  startBtn.type = 'button'
  startBtn.onclick = () => start(DEFAULT_FLOW)

  // Keep .page-hero-actions as anchor for .reset-confirm-bar in web/src/ui/app.ts.
  const actionsWrap = elClass(
    'div',
    'd1a-actions page-hero-actions',
    startBtn,
    elClass('span', 'd1a-cta-note', UI_COPY.home.ctaNote),
  )

  const copyCol = elClass(
    'div',
    'd1a-copy page-hero-main',
    elClass('h1', 'd1a-h1 page-h1', UI_COPY.home.headline),
    elClass('p', 'd1a-lead page-lead', UI_COPY.home.subtitle),
    actionsWrap,
  )

  const { sample, report } = evaluateSampleCase(DEFAULT_SAMPLE, new Date())
  const dossierPanel = elClass(
    'div',
    'd1a-dos-body',
    ...buildDossierBody(sample, report, opts?.onOpenSample),
  )
  dossierPanel.id = 'home-dossier-panel'

  const dossier = elClass('aside', 'd1a-dossier', dossierPanel)
  dossier.setAttribute('aria-label', UI_COPY.home.dossierAria)

  root.append(elClass('div', 'd1a-hero', copyCol, dossier))

  // Full-width quiet editorial proof strip below the hero.
  const trustItem = (
    icon: IconName,
    label: string,
    action?: { href: string; page: InfoPageId } | (() => void),
  ): HTMLElement => {
    if (!action) {
      return elClass('span', 'd1a-trust-item', svgIcon(icon, 'icon'), el('span', label))
    }
    if (typeof action === 'function') {
      const btn = elClass(
        'button',
        'd1a-trust-item d1a-trust-link',
        svgIcon(icon, 'icon'),
        el('span', label),
      ) as HTMLButtonElement
      btn.type = 'button'
      btn.onclick = action
      return btn
    }
    const link = elClass(
      'a',
      'd1a-trust-item d1a-trust-link',
      svgIcon(icon, 'icon'),
      el('span', label),
    ) as HTMLAnchorElement
    link.href = action.href
    link.dataset.page = action.page
    if (openPage) {
      link.onclick = (e: MouseEvent) => {
        if (e && (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return
        e?.preventDefault?.()
        openPage(action.page)
      }
    }
    return link
  }

  const trustLedger = elClass(
    'div',
    'd1a-trust-ledger',
    trustItem('scale', UI_COPY.home.trustLegalTitle(sourceCount), openPage ? { href: '/scope', page: 'scope' } : undefined),
    trustItem('lock', UI_COPY.home.trustLocalTitle, openPage ? { href: '/privacy', page: 'privacy' } : undefined),
    trustItem('file-text', UI_COPY.home.trustExportTitle, opts?.onOpenSample ? () => opts.onOpenSample!(DEFAULT_SAMPLE) : undefined),
    trustItem('shield', UI_COPY.home.trustNoScoreTitle, openPage ? { href: '/scope', page: 'scope' } : undefined),
  )
  root.append(trustLedger)

  // Below-the-fold editorial SEO section: Direction A (Editorial Dossier).
  const topicsHeading = elClass('h2', 'd1a-seo-h2', '4 chuyên đề pháp lý chính')
  topicsHeading.id = 'home-topics-heading'
  const topicsHeadRow = elClass(
    'div',
    'd1a-seo-head-row',
    topicsHeading,
    buildSpaLink('/scope', 'scope', `Xem đủ ${sourceCount} văn bản`, 'd1a-seo-head-link', openPage),
  )
  const topicCards = LAW_TOPIC_PAGES.map(key => buildTopicCard(key, openPage))
  const topicsBlock = elClass(
    'div',
    'd1a-seo-block',
    topicsHeadRow,
    elClass('div', 'd1a-topic-grid', ...topicCards),
  )

  const faqHeading = elClass('h2', 'd1a-seo-h2', 'Câu hỏi thường gặp')
  faqHeading.id = 'home-faq-heading'
  const faqRail = elClass(
    'div',
    'd1a-faq-rail',
    faqHeading,
    elClass(
      'p',
      'd1a-faq-lead',
      'Giải đáp nhanh về bảo mật dữ liệu trên trình duyệt, phạm vi đối chiếu và giá trị pháp lý của kết quả.',
    ),
    buildSpaLink('/contact', 'contact', 'Góp ý hoặc hỏi thêm', 'd1a-seo-head-link', openPage),
  )
  const faqItems = HOME_FAQS.map((item, idx) => {
    const toggleBox = elClass('span', 'd1a-faq-toggle', svgIcon('chevron-down', 'icon icon-xs'))
    toggleBox.setAttribute('aria-hidden', 'true')
    const det = elClass(
      'details',
      'd1a-faq-item',
      elClass('summary', 'd1a-faq-q', el('span', item.question), toggleBox),
      elClass('p', 'd1a-faq-a', item.answer),
    ) as HTMLDetailsElement
    if (idx === 0) det.open = true
    return det
  })
  const faqBlock = elClass('div', 'd1a-faq-split', faqRail, elClass('div', 'd1a-faq-list', ...faqItems))
  const seoSection = elClass('section', 'd1a-seo-section reveal', topicsBlock, faqBlock)
  seoSection.setAttribute('aria-labelledby', 'home-topics-heading')
  root.append(seoSection)

  return root
}

export function buildTopicCard(key: LawTopicKey, openPage?: (page: InfoPageId) => void): HTMLAnchorElement {
  const topic = LAW_TOPICS[key]
  const iconBox = elClass('span', 'd1a-topic-icon-box', svgIcon(TOPIC_ICONS[key], 'icon icon-sm'))
  iconBox.setAttribute('aria-hidden', 'true')
  const arrowBox = elClass('span', 'd1a-topic-arrow-box', svgIcon('arrow-right', 'icon icon-xs'))
  arrowBox.setAttribute('aria-hidden', 'true')
  const card = elClass(
    'a',
    'd1a-topic-card',
    elClass(
      'div',
      'd1a-topic-top',
      elClass('span', 'd1a-topic-code-wrap', iconBox, elClass('span', 'd1a-topic-code', topic.lawCode)),
      elClass('span', 'd1a-topic-date', `Hiệu lực ${topic.effectiveDate}`),
    ),
    elClass('h3', 'd1a-topic-title', topic.shortTitle),
    elClass('p', 'd1a-topic-desc', stripEffectivePrefix(topic.cardSummary)),
    elClass('div', 'd1a-topic-foot', elClass('span', 'd1a-topic-more', 'Xem tóm tắt'), arrowBox),
  ) as HTMLAnchorElement
  card.href = topic.path
  card.dataset.page = topic.key
  if (openPage) {
    card.onclick = (e: MouseEvent) => {
      if (e && (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return
      e?.preventDefault?.()
      openPage(topic.key)
    }
  }
  return card
}

function formatIsoVn(iso?: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso ?? '—'
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

export function renderLawTopicPage(
  key: LawTopicKey,
  ctx: { openPage: (page: InfoPageId) => void; goHome: () => void },
): HTMLElement {
  const topic = LAW_TOPICS[key]
  const page = elClass('article', 'info-page topic-page')

  const crumbHome = el('a', 'Trang chủ') as HTMLAnchorElement
  crumbHome.href = '/'
  crumbHome.dataset.page = 'home'
  const crumbScope = el('a', 'Phạm vi & Pháp lý') as HTMLAnchorElement
  crumbScope.href = '/scope'
  crumbScope.dataset.page = 'scope'
  const crumbCurrent = el('span', topic.shortTitle)
  crumbCurrent.setAttribute('aria-current', 'page')
  const sep1 = el('span', '/')
  sep1.setAttribute('aria-hidden', 'true')
  const sep2 = el('span', '/')
  sep2.setAttribute('aria-hidden', 'true')
  const breadcrumb = elClass('nav', 'topic-breadcrumb', crumbHome, sep1, crumbScope, sep2, crumbCurrent)
  breadcrumb.setAttribute('aria-label', 'Đường dẫn')

  const startLink = el('a', UI_COPY.scopePage.startCta) as HTMLAnchorElement
  startLink.className = 'btn btn-primary scope-start-cta'
  startLink.href = '/'
  startLink.dataset.page = 'home'

  const meta = SEO_ROUTES[key]
  const sourceCount = Object.keys(policy.sources).length
  const scopeLink = el('a', `Xem đủ ${sourceCount} văn bản`) as HTMLAnchorElement
  scopeLink.className = 'btn btn-secondary'
  scopeLink.href = '/scope'
  scopeLink.dataset.page = 'scope'

  const facts = elClass(
    'dl',
    'page-facts',
    elClass('div', 'page-fact-row', el('dt', 'Số hiệu'), el('dd', elClass('span', 'fact-strong', topic.lawCode))),
    elClass('div', 'page-fact-row', el('dt', 'Hiệu lực'), el('dd', elClass('span', 'fact-strong', topic.effectiveDate))),
    elClass(
      'div',
      'page-fact-row',
      el('dt', 'Mốc đối chiếu'),
      el('dd', elClass('span', 'fact-strong', formatIsoVn(policy.asOf)), ' · bản ', elClass('span', 'nowrap-token', policy.release)),
    ),
  )

  const hero = elClass(
    'header',
    'page-hero',
    elClass(
      'div',
      'page-hero-main',
      elClass('h1', 'page-h1', meta.h1),
      elClass('p', 'page-lead', meta.lead),
      elClass('div', 'page-hero-actions', startLink, scopeLink),
    ),
    facts,
  )

  const tldrHeading = elClass('h2', 'info-h2', 'Tóm tắt nhanh')
  tldrHeading.id = 'topic-tldr-heading'
  const tldrPanel = elClass(
    'section',
    'info-panel topic-tldr-panel',
    tldrHeading,
    elClass('p', 'info-prose topic-tldr-body', topic.tldr),
  )
  tldrPanel.setAttribute('aria-labelledby', tldrHeading.id)

  const highlightNodes: Node[] = [
    elClass('h2', 'info-h2', 'Điểm trọng tâm khi tự rà soát'),
    elClass('ul', 'info-list', ...topic.highlights.map(item => el('li', item))),
  ]
  if (topic.note) highlightNodes.push(elClass('p', 'info-prose', topic.note))
  const highlightsPanel = elClass('section', 'info-panel', ...highlightNodes)

  page.append(breadcrumb, hero, tldrPanel, highlightsPanel)

  const sources = policy.sources as Record<string, { title: string; url?: string; note?: string; effectiveDate?: string }>
  const docTrs: HTMLElement[] = []
  for (const id of topic.sourceIds) {
    const raw = sources[id] ?? TOPIC_SOURCE_FALLBACK[id]
    if (!raw) continue
    const titleChildren: (Node | string)[] = [elClass('span', 'scope-src-title', raw.title)]
    if (raw.note) titleChildren.push(elClass('span', 'scope-src-note', formatSourceNote(raw.note)))
    let linkNode: Node
    if (raw.url) {
      const a = el('a', UI_COPY.scopePage.openSource) as HTMLAnchorElement
      a.className = 'info-ext-link'
      a.href = raw.url
      a.target = '_blank'
      a.rel = 'noopener noreferrer'
      a.title = 'Mở liên kết ngoài ở tab mới · Không gửi dữ liệu phiên'
      a.setAttribute('aria-label', `Mở ${raw.title} (mở tab mới · không gửi dữ liệu phiên)`)
      linkNode = a
    } else {
      linkNode = elClass('span', 'scope-pending-text', 'Chờ bản chính thức')
    }
    const tdTitle = elClass('td', 'scope-col-title', ...titleChildren)
    tdTitle.dataset.label = UI_COPY.scopePage.colTitle
    const tdDate = elClass('td', 'scope-col-date', formatIsoVn(raw.effectiveDate))
    tdDate.dataset.label = UI_COPY.scopePage.colDate
    const tdLink = elClass('td', 'scope-col-link', linkNode)
    tdLink.dataset.label = UI_COPY.scopePage.colLink
    docTrs.push(el('tr', tdTitle, tdDate, tdLink))
  }

  if (docTrs.length > 0) {
    page.append(
      elClass(
        'section',
        'info-panel',
        elClass('h2', 'info-h2', 'Văn bản gốc & hướng dẫn'),
        elClass(
          'div',
          'info-table-wrap',
          elClass(
            'table',
            'info-table scope-table',
            el('thead', el('tr', el('th', 'Văn bản pháp lý'), el('th', 'Hiệu lực'), el('th', 'Văn bản gốc'))),
            el('tbody', ...docTrs),
          ),
        ),
      ),
    )
  }

  const wantedIds = new Set(topic.ruleIds)
  const matchedRules = policy.rules.filter(r => wantedIds.has(r.id))
  if (matchedRules.length > 0) {
    const ruleTrs = matchedRules.map(rule => {
      const cites = rule.cites
        .filter(c => topic.sourceIds.includes(c.source) || key === 'luat-tri-tue-nhan-tao')
        .map(c => {
          const s = sources[c.source] ?? TOPIC_SOURCE_FALLBACK[c.source]
          return s ? `${s.title}: ${c.pin}` : c.pin
        })
        .join('; ')
      const tdCode = el('td', elClass('span', 'nowrap-token', rule.id))
      tdCode.dataset.label = 'Mã'
      const tdRule = el('td', rule.title)
      tdRule.dataset.label = 'Nghĩa vụ'
      const tdCites = el('td', cites || '—')
      tdCites.dataset.label = 'Điều khoản tham chiếu'
      return el('tr', tdCode, tdRule, tdCites)
    })
    page.append(
      elClass(
        'section',
        'info-panel',
        elClass('h2', 'info-h2', `Nghĩa vụ đối chiếu trong công cụ (${matchedRules.length} mục)`),
        elClass(
          'div',
          'info-table-wrap',
          elClass(
            'table',
            'info-table',
            el('thead', el('tr', el('th', 'Mã'), el('th', 'Nghĩa vụ'), el('th', 'Điều khoản tham chiếu'))),
            el('tbody', ...ruleTrs),
          ),
        ),
      ),
    )
  }

  const topicFaqHeading = elClass('h2', 'info-h2', 'Câu hỏi thường gặp')
  topicFaqHeading.id = 'topic-faq-heading'
  const topicFaqItems = topic.faqs.map((item, idx) => {
    const toggleBox = elClass('span', 'd1a-faq-toggle', svgIcon('chevron-down', 'icon icon-xs'))
    toggleBox.setAttribute('aria-hidden', 'true')
    const det = elClass(
      'details',
      'd1a-faq-item',
      elClass('summary', 'd1a-faq-q', el('span', item.question), toggleBox),
      elClass('p', 'd1a-faq-a', item.answer),
    ) as HTMLDetailsElement
    if (idx === 0) det.open = true
    return det
  })
  const glossaryCta = el('a', `Thuật ngữ pháp lý (${GLOSSARY_TERMS.length} mục)`) as HTMLAnchorElement
  glossaryCta.className = 'link'
  glossaryCta.href = '/thuat-ngu'
  glossaryCta.dataset.page = 'thuat-ngu'
  const topicFaqPanel = elClass(
    'section',
    'info-panel topic-faq-panel',
    topicFaqHeading,
    elClass('div', 'd1a-faq-list', ...topicFaqItems),
    elClass('p', 'info-prose', 'Tra cứu thêm khái niệm tại ', glossaryCta, '.'),
  )
  topicFaqPanel.setAttribute('aria-labelledby', topicFaqHeading.id)
  page.append(topicFaqPanel)

  const siblings = LAW_TOPIC_PAGES.filter(other => other !== key).map(other => buildTopicCard(other, ctx.openPage))
  page.append(
    elClass(
      'section',
      'info-section',
      elClass('h2', 'info-h2', 'Chuyên đề pháp lý khác'),
      elClass('div', 'd1a-topic-grid is-3col', ...siblings),
    ),
  )

  return page
}

export function buildTopicCrosslinks(
  heading = 'Chuyên đề pháp lý & Thuật ngữ liên quan',
  openPage?: (page: InfoPageId) => void,
): HTMLElement {
  const links: HTMLAnchorElement[] = [
    ...LAW_TOPIC_PAGES.map(key => {
      const meta = SEO_ROUTES[key]
      const a = elClass('a', 'topic-crosslink', meta.h1) as HTMLAnchorElement
      a.href = meta.path
      a.dataset.page = key
      if (openPage) {
        a.onclick = (e: MouseEvent) => {
          if (e && (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return
          e?.preventDefault?.()
          openPage(key)
        }
      }
      return a
    }),
    (() => {
      const a = elClass('a', 'topic-crosslink', `Thuật ngữ pháp lý (${GLOSSARY_TERMS.length} mục)`) as HTMLAnchorElement
      a.href = '/thuat-ngu'
      a.dataset.page = 'thuat-ngu'
      if (openPage) {
        a.onclick = (e: MouseEvent) => {
          if (e && (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return
          e?.preventDefault?.()
          openPage('thuat-ngu')
        }
      }
      return a
    })(),
  ]
  const nav = elClass('nav', 'topic-crosslinks', ...links)
  nav.setAttribute('aria-label', 'Liên kết chuyên đề pháp lý')
  return elClass('section', 'info-panel topic-crosslinks-panel', elClass('h2', 'info-h2', heading), nav)
}

export function renderGlossaryPage(ctx: { openPage: (page: InfoPageId) => void; goHome: () => void }): HTMLElement {
  const meta = SEO_ROUTES['thuat-ngu']
  const page = elClass('article', 'info-page glossary-page')

  const crumbHome = el('a', 'Trang chủ') as HTMLAnchorElement
  crumbHome.href = '/'
  crumbHome.dataset.page = 'home'
  const crumbScope = el('a', 'Phạm vi & Pháp lý') as HTMLAnchorElement
  crumbScope.href = '/scope'
  crumbScope.dataset.page = 'scope'
  const crumbCurrent = el('span', meta.breadcrumbLabel)
  crumbCurrent.setAttribute('aria-current', 'page')
  const sep1 = el('span', '/')
  sep1.setAttribute('aria-hidden', 'true')
  const sep2 = el('span', '/')
  sep2.setAttribute('aria-hidden', 'true')
  const breadcrumb = elClass('nav', 'topic-breadcrumb', crumbHome, sep1, crumbScope, sep2, crumbCurrent)
  breadcrumb.setAttribute('aria-label', 'Đường dẫn')

  const startLink = el('a', UI_COPY.scopePage.startCta) as HTMLAnchorElement
  startLink.className = 'btn btn-primary scope-start-cta'
  startLink.href = '/'
  startLink.dataset.page = 'home'

  const scopeLink = el('a', 'Xem Phạm vi & Pháp lý') as HTMLAnchorElement
  scopeLink.className = 'btn btn-secondary'
  scopeLink.href = '/scope'
  scopeLink.dataset.page = 'scope'

  const facts = elClass(
    'dl',
    'page-facts',
    elClass('div', 'page-fact-row', el('dt', 'Tổng số mục'), el('dd', elClass('span', 'fact-strong', `${GLOSSARY_TERMS.length} thuật ngữ`), ' · đã rà soát pháp lý')),
    elClass('div', 'page-fact-row', el('dt', 'Mốc đối chiếu'), el('dd', elClass('span', 'fact-strong', formatIsoVn(policy.asOf)), ' · bản ', elClass('span', 'nowrap-token', policy.release))),
  )

  const hero = elClass(
    'header',
    'page-hero',
    elClass(
      'div',
      'page-hero-main',
      elClass('h1', 'page-h1', meta.h1),
      elClass('p', 'page-lead', meta.lead),
      elClass('div', 'page-hero-actions', startLink, scopeLink),
    ),
    facts,
  )

  const searchInput = el('input') as HTMLInputElement
  searchInput.type = 'search'
  searchInput.id = 'glossary-search'
  searchInput.className = 'search-input'
  searchInput.autocomplete = 'off'
  searchInput.placeholder = 'Tìm thuật ngữ, điều luật (vd: Điều 38, DPIA, AN05, API)...'
  searchInput.setAttribute('aria-label', 'Tìm thuật ngữ pháp lý')

  const countStatus = elClass('p', 'scope-count-status', `Hiển thị ${GLOSSARY_TERMS.length}/${GLOSSARY_TERMS.length} thuật ngữ`)
  countStatus.setAttribute('role', 'status')

  const toolbar = elClass(
    'div',
    'glossary-toolbar',
    elClass('div', 'search-field', svgIcon('search', 'icon icon-xs search-field-icon'), searchInput),
    countStatus,
  )

  const sources = policy.sources as Record<string, { title: string; url?: string }>
  const listEl = elClass('section', 'glossary-list')
  listEl.setAttribute('aria-label', 'Danh mục thuật ngữ pháp lý')

  const cardRows = GLOSSARY_TERMS.map(entry => {
    const rawTitle = entry.title ?? entry.term
    const displayTitle = rawTitle.charAt(0).toLocaleUpperCase('vi-VN') + rawTitle.slice(1)
    const citeNodes: (Node | string)[] = []
    entry.sources.forEach((ref, idx) => {
      if (idx > 0) citeNodes.push(' · ')
      const src = sources[ref.source] ?? TOPIC_SOURCE_FALLBACK[ref.source]
      if (src?.url) {
        const a = el('a', ref.pin) as HTMLAnchorElement
        a.className = 'info-ext-link'
        a.href = src.url
        a.target = '_blank'
        a.rel = 'noopener noreferrer'
        a.title = 'Mở liên kết ngoài ở tab mới · Không gửi dữ liệu phiên'
        a.setAttribute('aria-label', `${ref.pin} (${src.title}) (mở tab mới · không gửi dữ liệu phiên)`)
        citeNodes.push(a)
      } else {
        citeNodes.push(ref.pin)
      }
    })
    const card = elClass(
      'article',
      'glossary-card',
      elClass('h2', 'glossary-card-title', displayTitle),
      elClass('p', 'glossary-card-body', entry.summary),
      elClass('p', 'glossary-card-cites', ...citeNodes),
    )
    card.id = `term-${entry.id}`
    const searchText = normalizeSearchText(
      [displayTitle, ...(entry.aliases ?? []), entry.summary, ...entry.sources.map(s => s.pin)].join(' '),
    )
    return { card, searchText }
  })

  for (const row of cardRows) listEl.append(row.card)

  searchInput.oninput = () => {
    const q = normalizeSearchText(searchInput.value)
    const tokens = q ? q.split(/\s+/) : []
    let shown = 0
    for (const row of cardRows) {
      const match = tokens.length === 0 || tokens.every(tok => row.searchText.includes(tok))
      row.card.hidden = !match
      if (match) shown += 1
    }
    countStatus.textContent = `Hiển thị ${shown}/${GLOSSARY_TERMS.length} thuật ngữ`
  }

  page.append(breadcrumb, hero, toolbar, listEl, buildTopicCrosslinks('4 chuyên đề pháp lý chính', ctx.openPage))
  return page
}

export function renderNotFoundPage(openPage?: (page: InfoPageId) => void): HTMLElement {
  const homeLink = el('a', 'Về trang tự rà soát') as HTMLAnchorElement
  homeLink.className = 'btn btn-primary'
  homeLink.href = '/'
  homeLink.dataset.page = 'home'

  const scopeLink = el('a', 'Xem Phạm vi & Pháp lý') as HTMLAnchorElement
  scopeLink.className = 'btn btn-secondary'
  scopeLink.href = '/scope'
  scopeLink.dataset.page = 'scope'

  const glossaryLink = el('a', 'Tra cứu thuật ngữ') as HTMLAnchorElement
  glossaryLink.className = 'btn btn-secondary'
  glossaryLink.href = '/thuat-ngu'
  glossaryLink.dataset.page = 'thuat-ngu'

  const hero = elClass(
    'header',
    'page-hero',
    elClass(
      'div',
      'page-hero-main',
      elClass('h1', 'page-h1', 'Không tìm thấy trang (404)'),
      elClass('p', 'page-lead', 'Đường dẫn bạn vừa mở không tồn tại hoặc đã được chuyển sang địa chỉ khác trên Tuân thủ số.'),
      elClass('div', 'page-hero-actions', homeLink, scopeLink, glossaryLink),
    ),
  )
  return elClass('article', 'info-page not-found-page', hero, buildTopicCrosslinks('4 chuyên đề pháp lý chính', openPage))
}
