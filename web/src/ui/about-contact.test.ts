import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, beforeAll, expect, test } from 'vitest'
import { edition, policy, ready } from '../gate'
import { buildMailtoHref, buildMailtoPayload, renderAboutPage, renderContactPage } from './about-contact'
import { CONTACT_CONFIG } from './contact-config'
import { sourceLink } from './dom'
import { home } from './home'

const repoRoot = resolve(import.meta.dirname, '../../..')
const read = (rel: string) => readFileSync(resolve(repoRoot, rel), 'utf8')

interface FakeNode {
  nodeType: number
  tagName?: string
  className: string
  classList: { toggle: (cls: string, force?: boolean) => boolean; contains: (cls: string) => boolean }
  textContent: string
  id: string
  href: string
  target: string
  rel: string
  value: string
  type: string
  name: string
  checked: boolean
  hidden: boolean
  open: boolean
  tabIndex: number
  title: string
  autocomplete: string
  dataset: Record<string, string>
  attrs: Record<string, string>
  children: (FakeNode | string)[]
  focused?: boolean
  onclick?: () => void
  onchange?: () => void
  onkeydown?: (e: { key: string; preventDefault: () => void }) => void
  oninput?: () => void
  focus: () => void
  append: (...items: (FakeNode | string)[]) => void
  replaceChildren: (...items: (FakeNode | string)[]) => void
  setAttribute: (k: string, v: string) => void
  getAttribute: (k: string) => string | undefined
  removeAttribute: (k: string) => void
}

function makeNode(tag?: string, text = ''): FakeNode {
  const node: FakeNode = {
    nodeType: tag ? 1 : 3,
    tagName: tag?.toUpperCase(),
    className: '',
    classList: null as unknown as FakeNode['classList'],
    textContent: text,
    id: '',
    href: '',
    target: '',
    rel: '',
    value: '',
    type: '',
    name: '',
    checked: false,
    hidden: false,
    open: false,
    tabIndex: 0,
    title: '',
    autocomplete: '',
    dataset: {},
    attrs: {},
    children: [],
    focus() {
      this.focused = true
    },
    append(...items) {
      for (const item of items) {
        this.children.push(item)
        this.textContent += typeof item === 'string' ? item : item.textContent
      }
    },
    replaceChildren(...items) {
      this.children = []
      this.textContent = ''
      this.append(...items)
    },
    setAttribute(k, v) {
      this.attrs[k] = v
      if (k === 'class') this.className = v
    },
    getAttribute(k) {
      return this.attrs[k]
    },
    removeAttribute(k) {
      delete this.attrs[k]
    },
  }
  node.classList = {
    contains(cls) {
      return node.className.split(/\s+/).includes(cls)
    },
    toggle(cls, force) {
      const tokens = node.className.split(/\s+/).filter(Boolean)
      const has = tokens.includes(cls)
      const next = force === undefined ? !has : force
      if (next && !has) tokens.push(cls)
      if (!next && has) tokens.splice(tokens.indexOf(cls), 1)
      node.className = tokens.join(' ')
      return next
    },
  }
  return node
}

function findAll(node: FakeNode, pred: (n: FakeNode) => boolean, out: FakeNode[] = []): FakeNode[] {
  if (pred(node)) out.push(node)
  for (const child of node.children) {
    if (typeof child !== 'string') findAll(child, pred, out)
  }
  return out
}

function installFakeDocument() {
  const prev = (globalThis as { document?: unknown }).document
  ;(globalThis as { document: unknown }).document = {
    createElement: (tag: string) => makeNode(tag),
    createElementNS: (_ns: string, tag: string) => makeNode(tag),
    createTextNode: (text: string) => makeNode(undefined, text),
  }
  return () => {
    if (prev === undefined) delete (globalThis as { document?: unknown }).document
    else (globalThis as { document: unknown }).document = prev
  }
}

let restoreDoc: (() => void) | undefined
beforeAll(async () => { expect(await ready).toBe(true) })
afterEach(() => {
  restoreDoc?.()
  restoreDoc = undefined
})

test('buildMailtoHref encodes Vietnamese topic, release, edition, rule, and optional note cleanly', () => {
  const payload = buildMailtoPayload('Góp ý nội dung pháp lý', 'Rà lại mục HS04 & XB01', policy.release, edition, 'XB01')
  const href = buildMailtoHref('Góp ý nội dung pháp lý', 'Rà lại mục HS04 & XB01', policy.release, edition, 'XB01')
  expect(href).toBe(payload.href)
  expect(href.startsWith(`mailto:${CONTACT_CONFIG.email}?subject=`)).toBe(true)
  const [, query] = href.split('?')
  const params = new URLSearchParams(query)
  expect(params.get('subject')).toBe(`[Tuân thủ số · ${policy.release} · ${edition}] [XB01] Góp ý nội dung pháp lý`)
  expect(params.get('body')).toContain('Mã mục liên quan: XB01')
  expect(params.get('body')).toContain('Rà lại mục HS04 & XB01')
  expect(params.get('body')).toContain('Không đính kèm báo cáo PDF')
  expect(payload.copyText).toContain(CONTACT_CONFIG.email)
  expect(payload.copyText).toContain('Tiêu đề:')
})

test('renderAboutPage presents merged About + Transparency with pure serif Qoreveil × Luật Tân Sơn and collapsible tech drawer', () => {
  restoreDoc = installFakeDocument()
  const root = renderAboutPage({
    inSession: false,
    returnToSurvey: () => {},
    goHome: () => {},
  }) as unknown as FakeNode

  expect(root.textContent).toContain('Giới thiệu & Minh bạch')
  expect(root.textContent).toContain('Qoreveil')
  expect(root.textContent).toContain('Công ty TNHH Luật Tân Sơn')
  expect(root.textContent).toContain('0109413968')
  expect(root.textContent).toContain('Mạnh Nguyễn')
  expect(root.textContent).toContain('Lean 4')
  expect(root.textContent).toContain('L1–L19')
  expect(root.textContent).toContain('39/2026/QH16')
  expect(root.textContent).toContain('01/07/2027')
  expect(root.textContent).toContain('118/118')
  expect(root.textContent).not.toMatch(/\d+\s*%\s*tuân thủ|tuân thủ\s*\d+\s*%/i)
  expect(findAll(root, n => n.tagName === 'TEXTAREA')).toHaveLength(0)

  const drawer = findAll(root, n => n.id === 'tech-verification')[0]
  expect(drawer).toBeDefined()
  expect(drawer.open).toBe(false)

  const links = findAll(root, n => n.tagName === 'A')
  const qoreveilLink = links.find(a => a.href === CONTACT_CONFIG.partners.qoreveilUrl)
  const tanSonLink = links.find(a => a.href === CONTACT_CONFIG.partners.tanSonUrl)
  const authorLink = links.find(a => a.href === CONTACT_CONFIG.author.linkedinUrl)
  const repoLink = links.find(a => a.href === CONTACT_CONFIG.repoUrl)
  expect(qoreveilLink?.rel).toBe('noopener noreferrer')
  expect(qoreveilLink?.target).toBe('_blank')
  expect(tanSonLink?.rel).toBe('noopener noreferrer')
  expect(tanSonLink?.target).toBe('_blank')
  expect(tanSonLink?.onclick).toBeUndefined()
  expect(authorLink?.rel).toBe('noopener noreferrer')
  expect(authorLink?.target).toBe('_blank')
  expect(repoLink?.rel).toBe('noopener noreferrer')
  expect(repoLink?.target).toBe('_blank')
  expect(findAll(root, n => n.className.includes('info-bottom-actions'))).toHaveLength(0)
})

test('renderContactPage opens as standalone page with zero-data mailto composer and cleans up state', () => {
  restoreDoc = installFakeDocument()
  const { element, cleanup } = renderContactPage({
    inSession: false,
    returnToSurvey: () => {},
    goHome: () => {},
  })
  const root = element as unknown as FakeNode

  expect(root.textContent).toContain('Liên hệ & Góp ý')
  expect(root.textContent).toContain('Qoreveil')
  expect(root.textContent).toContain('Công ty TNHH Luật Tân Sơn')
  expect(root.textContent).toContain('Mạnh Nguyễn')
  expect(findAll(root, n => n.tagName === 'FORM')).toHaveLength(0)

  const links = findAll(root, n => n.tagName === 'A')
  const mailtoLink = links.find(a => a.href.startsWith('mailto:'))
  expect(mailtoLink?.href).toContain(encodeURIComponent(policy.release))

  const noteInput = findAll(root, n => n.tagName === 'TEXTAREA')[0]
  expect(findAll(root, n => n.tagName === 'SELECT')).toHaveLength(0)
  expect(noteInput.autocomplete).toBe('off')
  noteInput.value = 'Ghi chú kiểm thử XB01'
  noteInput.oninput?.()
  expect(mailtoLink?.href).toContain(encodeURIComponent('Ghi chú kiểm thử XB01'))

  const bugBtn = findAll(root, n => n.tagName === 'BUTTON' && n.dataset.topic === 'bug')[0]
  bugBtn.onclick?.()
  expect(bugBtn.getAttribute('aria-checked')).toBe('true')
  expect(mailtoLink?.href).toContain(encodeURIComponent('Báo lỗi hiển thị hoặc kỹ thuật'))

  const directCopyBtn = findAll(root, n => n.tagName === 'BUTTON' && n.className.includes('ac-mini-copy'))[0]
  expect(directCopyBtn).toBeDefined()

  const copyStatus = findAll(root, n => n.className.includes('ac-copy-status'))[0]
  expect(copyStatus).toBeDefined()
  mailtoLink?.onclick?.()
  expect(copyStatus.classList.contains('is-pending')).toBe(true)
  expect(copyStatus.classList.contains('is-success')).toBe(false)

  cleanup()
  expect(noteInput.value).toBe('')
  expect(mailtoLink?.href).not.toContain(encodeURIComponent('Ghi chú kiểm thử XB01'))
  expect(findAll(root, n => n.className.includes('info-bottom-actions'))).toHaveLength(0)
})

test('about and contact pages omit redundant bottom action strip even during an active session', () => {
  restoreDoc = installFakeDocument()

  const aboutRoot = renderAboutPage({
    inSession: true,
    returnToSurvey: () => {},
    goHome: () => {},
  }) as unknown as FakeNode
  expect(findAll(aboutRoot, n => n.className.includes('info-bottom-actions'))).toHaveLength(0)

  const { element: contactEl } = renderContactPage({
    inSession: true,
    returnToSurvey: () => {},
    goHome: () => {},
  })
  const contactRoot = contactEl as unknown as FakeNode
  expect(findAll(contactRoot, n => n.className.includes('info-bottom-actions'))).toHaveLength(0)
})

test('about-contact modules, app routing, and header/footer satisfy CSP, pure-DOM, and 4-page IA invariants', () => {
  const files = ['web/src/ui/about-contact.ts', 'web/src/ui/contact-config.ts']
  const forbidden = [
    /\binnerHTML\b/,
    /\bouterHTML\b/,
    /\binsertAdjacentHTML\b/,
    /\bdocument\.write\b/,
    /\blocalStorage\b/,
    /\bsessionStorage\b/,
    /\bindexedDB\b/,
    /\bdocument\.cookie\b/,
    /\bfetch\s*\(/,
    /<form\b/i,
    /https?:\/\/fonts\./,
    /\.style\./,
  ]
  for (const file of files) {
    const src = read(file)
    for (const pattern of forbidden) {
      expect(pattern.test(src), `${file} matched forbidden ${pattern}`).toBe(false)
    }
  }

  const html = read('web/index.html')
  expect(html).toContain('Qoreveil')
  expect(html).toContain('Luật Tân Sơn')
  const htmlWithoutJsonLd = html.replace(/<script\s+type="application\/ld\+json"\s*>[\s\S]*?<\/script>/gi, '')
  expect(htmlWithoutJsonLd).not.toContain(CONTACT_CONFIG.partners.tanSonUrl)
  expect(html).not.toContain(CONTACT_CONFIG.author.linkedinUrl)
  expect(html).not.toContain('Bản thử nội bộ')
  const navMatch = html.match(/<nav class="site-nav"[\s\S]*?<\/nav>/)
  for (const page of ['scope', 'privacy', 'about', 'contact']) {
    expect(navMatch?.[0]).toContain(`data-page="${page}"`)
  }
  expect(html).not.toContain('id="header-cta"')
  expect(html).toContain('id="footer-home"')
  expect(html).toContain('Về trang tự rà soát')
  expect(html).toContain('property="og:title"')
  expect(html).toContain(`rel="canonical" href="${CONTACT_CONFIG.siteUrl}/"`)
  expect(html).toContain(`property="og:url" content="${CONTACT_CONFIG.siteUrl}/"`)
  expect(html).toContain(`property="og:image" content="${CONTACT_CONFIG.siteUrl}/og-image.png"`)
  expect(html).toContain('name="twitter:card" content="summary_large_image"')
  expect(html).toContain(`name="twitter:image" content="${CONTACT_CONFIG.siteUrl}/og-image.png"`)
  const ldMatch = html.match(/<script\s+type="application\/ld\+json"\s*>([\s\S]*?)<\/script>/i)
  expect(ldMatch).toBeTruthy()
  const ldJson = JSON.parse(ldMatch![1]) as { '@graph': Record<string, unknown>[] }
  const graph = ldJson['@graph']
  expect(Array.isArray(graph)).toBe(true)
  const webApp = graph.find(node => node['@type'] === 'WebApplication')
  const org = graph.find(node => node['@type'] === 'Organization')
  expect(webApp?.url).toBe(`${CONTACT_CONFIG.siteUrl}/`)
  expect(webApp?.isAccessibleForFree).toBe(true)
  expect(org?.url).toBe('https://qoreveil.com')
  expect(readFileSync(resolve(repoRoot, 'web/public/og-image.png')).byteLength).toBeGreaterThan(1000)
  const robots = read('web/public/robots.txt')
  expect(robots).toContain('Allow: /')
  expect(robots).toContain(`Sitemap: ${CONTACT_CONFIG.siteUrl}/sitemap.xml`)
  const sitemap = read('web/public/sitemap.xml')
  for (const path of ['/', '/scope', '/privacy', '/about', '/contact']) {
    expect(sitemap).toContain(`<loc>${CONTACT_CONFIG.siteUrl}${path}</loc>`)
  }
})

test('sourceLink uses non-blocking external cue without window.confirm', () => {
  restoreDoc = installFakeDocument()
  const sourceId = Object.keys(policy.sources)[0]
  const link = sourceLink(sourceId, 'Điều 1') as unknown as FakeNode
  expect(link.target).toBe('_blank')
  expect(link.rel).toBe('noopener noreferrer')
  expect(link.onclick).toBeUndefined()
  expect(link.title).toContain('Mở liên kết ngoài ở tab mới')
  expect(link.getAttribute('aria-label')).toContain('không gửi dữ liệu phiên')
})

test('home renders 1-screen editorial hero, Architectural Dossier Sheet without outer codes, and 4-column hairline trust ledger', () => {
  restoreDoc = installFakeDocument()
  const started: string[] = []
  const samples: string[] = []
  const pages: string[] = []
  const root = home(k => started.push(k), p => pages.push(p), { onOpenSample: id => samples.push(id) }) as unknown as FakeNode

  const flowRadios = findAll(root, n => n.tagName === 'INPUT' && n.type === 'radio')
  expect(flowRadios).toHaveLength(0)

  const startBtn = findAll(root, n => n.id === 'start')[0]
  expect(startBtn).toBeDefined()
  startBtn.onclick?.()
  expect(started).toEqual(['CONTENT'])

  // 1-screen layout: Beat 2 (3-step strip) and old chips/badges/codes removed
  expect(findAll(root, n => n.id === 'open-sample-btn')).toHaveLength(0)
  expect(findAll(root, n => n.className === 'd1a-adaptive-band')).toHaveLength(0)
  expect(findAll(root, n => n.className === 'd1a-fs-col')).toHaveLength(0)
  expect(findAll(root, n => n.className === 'd1a-dos-tab')).toHaveLength(0)
  expect(findAll(root, n => n.className === 'd1a-dos-code')).toHaveLength(0)
  expect(findAll(root, n => n.className.includes('d1a-st-badge'))).toHaveLength(0)
  expect(findAll(root, n => n.className === 'd1a-mono')).toHaveLength(0)
  expect(findAll(root, n => n.className.includes('d1a-trust-chip'))).toHaveLength(0)

  // Keep .page-hero-actions anchor + subtle CTA note
  expect(findAll(root, n => n.className.includes('page-hero-actions'))).toHaveLength(1)
  const ctaNote = findAll(root, n => n.className.includes('d1a-cta-note'))[0]
  expect(ctaNote?.textContent).toBe('Miễn phí · Không cần đăng nhập')

  // 4-column hairline trust ledger; legal item links to scope
  const trustItems = findAll(root, n => n.className.includes('d1a-trust-item'))
  expect(trustItems).toHaveLength(4)
  const legalBtn = findAll(root, n => n.className.includes('d1a-trust-link'))[0]
  expect(legalBtn).toBeDefined()
  legalBtn.onclick?.()
  expect(pages).toEqual(['scope'])

  // Architectural Dossier Sheet: no T103/item codes on outer surface, real counts without %, opens T103 sample
  const panel = findAll(root, n => n.id === 'home-dossier-panel')[0]
  expect(panel).toBeDefined()
  expect(panel.textContent).toContain('BÁO CÁO MẪU')
  expect(panel.textContent).toContain('Hộ kinh doanh dùng đám mây & AI')
  expect(panel.textContent).not.toContain('T103')
  expect(panel.textContent).not.toContain('%')
  expect(findAll(panel, n => n.className.includes('d1a-dist-legend'))).toHaveLength(1)
  expect(findAll(panel, n => n.className.includes('d1a-prio-num')).map(n => n.textContent)).toEqual(['01', '02', '03'])
  expect(findAll(panel, n => n.className.includes('d1a-st-dot'))).toHaveLength(3)
  expect(findAll(panel, n => n.className.includes('d1a-st-icon'))).toHaveLength(0)

  const openFull = findAll(panel, n => n.className.includes('d1a-open-full-btn'))[0]
  expect(openFull?.textContent).toBe('Xem báo cáo mẫu →')
  expect(openFull?.dataset.sample).toBe('T103')
  openFull?.onclick?.()
  expect(samples).toEqual(['T103'])
})
