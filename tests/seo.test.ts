import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, test } from 'vitest'
import {
  ALL_SEO_PAGES,
  buildRouteJsonLd,
  canonicalUrlFor,
  HOME_FAQS,
  INDEXABLE_INFO_PAGES,
  INDEXABLE_SUBPAGES,
  LAW_TOPIC_PAGES,
  LAW_TOPICS,
  renderJsonLdScript,
  renderSitemapXml,
  resolveRouteFromPath,
  SEO_ROUTES,
  SITE_URL,
} from '../web/src/ui/seo'
import { renderPrerenderedHtml, renderStaticMainHtml } from '../web/src/ui/seo-static'

const repoRoot = resolve(import.meta.dirname, '..')
const read = (rel: string) => readFileSync(resolve(repoRoot, rel), 'utf8')
const previewPolicy = JSON.parse(read('fixtures/policy.preview.json')) as {
  asOf: string
  release: string
  sources: Record<string, { title: string; url?: string; note?: string; effectiveDate?: string; kind?: string }>
  statusLabels: Record<string, string>
  rules: { id: string; title: string; cites?: { source: string; pin: string }[] }[]
}
const guidance = JSON.parse(read('data/guidance.json')) as { excludedFromPhase1: string[] }
const staticContext = {
  policy: previewPolicy,
  guidance,
  activeSourceIds: Object.keys(previewPolicy.sources),
  activeRuleIds: previewPolicy.rules.map(rule => rule.id),
}

function parseJsonLd(html: string): Record<string, unknown>[] {
  return [...html.matchAll(/<script\s+type="application\/ld\+json"\s*>([\s\S]*?)<\/script>/gi)]
    .map(match => JSON.parse(match[1]) as Record<string, unknown>)
}

function graphOf(doc: Record<string, unknown>): Record<string, unknown>[] {
  expect(Array.isArray(doc['@graph'])).toBe(true)
  return doc['@graph'] as Record<string, unknown>[]
}

describe('SEO A1+A2+A3 metadata, redirects, headers and sitemap', () => {
  test('route metadata is unique and scope uses the approved title', () => {
    expect(SEO_ROUTES.scope.title).toBe('Luật An ninh dữ liệu 39/2026/QH16 · Tuân thủ số')
    expect(ALL_SEO_PAGES).toEqual(['home', ...INDEXABLE_INFO_PAGES, ...LAW_TOPIC_PAGES])
    expect(ALL_SEO_PAGES).toHaveLength(9)
    const titles = ALL_SEO_PAGES.map(key => SEO_ROUTES[key].title)
    const descriptions = ALL_SEO_PAGES.map(key => SEO_ROUTES[key].description)
    expect(new Set(titles).size).toBe(ALL_SEO_PAGES.length)
    expect(new Set(descriptions).size).toBe(ALL_SEO_PAGES.length)
    for (const key of ALL_SEO_PAGES) {
      expect(SEO_ROUTES[key].description.length).toBeGreaterThan(60)
      expect(SEO_ROUTES[key].description.length).toBeLessThanOrEqual(160)
      expect(canonicalUrlFor(key)).toMatch(/^https:\/\/tuanthuso\.qoreveil\.com(?:\/.*)?$/)
      expect(resolveRouteFromPath(SEO_ROUTES[key].path)).toBe(key)
    }
    expect(resolveRouteFromPath('/transparency')).toBe('transparency')
  })

  test('_redirects configures 301 /transparency -> /about and _headers covers all 4 law topic routes', () => {
    const redirects = read('web/public/_redirects')
    expect(redirects).toMatch(/^\/transparency\s+\/about\s+301$/m)
    const headers = read('web/public/_headers')
    expect(headers).toContain("connect-src 'none'")
    for (const topic of LAW_TOPIC_PAGES) {
      expect(headers).toContain(`\n/${topic}\n`)
    }
  })

  test('sitemap generator matches the checked-in public sitemap and all 9 indexable routes', () => {
    const generated = renderSitemapXml('2026-12-18')
    expect(generated).toBe(read('web/public/sitemap.xml'))
    for (const key of ALL_SEO_PAGES) {
      expect(generated).toContain(`<loc>${canonicalUrlFor(key)}</loc>`)
    }
    expect(generated).not.toContain('/transparency')
  })

  test('build-release sitemap generator matches the SEO route manifest', async () => {
    const { pathToFileURL } = await import('node:url')
    const buildRelease = await import(pathToFileURL(resolve(repoRoot, 'scripts/build-release.mjs')).href) as {
      renderSitemapXml: (lastmod: string) => string
    }
    expect(buildRelease.renderSitemapXml('2026-12-18')).toBe(renderSitemapXml('2026-12-18'))
    expect(() => buildRelease.renderSitemapXml('not-a-date')).toThrow(/Invalid sitemap lastmod/)
  })

  test('route JSON-LD emits valid @graph with Organization, WebSite, WebApplication and BreadcrumbList', () => {
    const home = buildRouteJsonLd('home')
    const homeGraph = graphOf(home)
    expect(homeGraph.find(n => n['@type'] === 'Organization')?.name).toBe('Qoreveil × Công ty TNHH Luật Tân Sơn')
    expect(homeGraph.find(n => n['@type'] === 'WebSite')?.url).toBe(`${SITE_URL}/`)
    const homeApp = homeGraph.find(n => n['@type'] === 'WebApplication')
    expect(homeApp?.url).toBe(`${SITE_URL}/`)
    expect(homeApp?.isAccessibleForFree).toBe(true)
    const homeCrumb = homeGraph.find(n => n['@type'] === 'BreadcrumbList')
    expect((homeCrumb?.itemListElement as unknown[])).toHaveLength(1)
    const homePage = homeGraph.find(n => n['@type'] === 'WebPage')
    expect(homePage?.url).toBe(`${SITE_URL}/`)
    expect(homePage?.dateModified).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    const homeFaq = homeGraph.find(n => n['@type'] === 'FAQPage')
    expect(homeFaq?.url).toBe(`${SITE_URL}/`)
    expect(homeFaq?.mainEntity as unknown[]).toHaveLength(HOME_FAQS.length)

    for (const key of INDEXABLE_SUBPAGES) {
      const data = buildRouteJsonLd(key)
      const graph = graphOf(data)
      expect(graph.find(n => n['@type'] === 'Organization')).toBeTruthy()
      expect(graph.find(n => n['@type'] === 'WebSite')).toBeTruthy()
      expect(graph.find(n => n['@type'] === 'WebApplication')).toBeTruthy()
      expect(graph.find(n => n['@type'] === 'FAQPage')).toBeUndefined()
      const webPage = graph.find(n => n['@type'] === 'WebPage')
      expect(webPage?.url).toBe(canonicalUrlFor(key))
      expect(webPage?.name).toBe(SEO_ROUTES[key].title)
      expect(webPage?.description).toBe(SEO_ROUTES[key].description)
      expect(webPage?.dateModified).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      if (LAW_TOPIC_PAGES.includes(key as typeof LAW_TOPIC_PAGES[number])) {
        const leg = webPage?.mainEntity as Record<string, unknown> | undefined
        expect(leg?.['@type']).toBe('Legislation')
        expect(leg?.legislationIdentifier).toBe(LAW_TOPICS[key as keyof typeof LAW_TOPICS].lawCode)
        expect(leg?.legislationDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      }
      const crumb = graph.find(n => n['@type'] === 'BreadcrumbList')
      const items = crumb?.itemListElement as unknown[]
      expect(items).toHaveLength(LAW_TOPIC_PAGES.includes(key as typeof LAW_TOPIC_PAGES[number]) ? 3 : 2)
      const script = renderJsonLdScript(key)
      expect(script).toContain('application/ld+json')
      expect(graphOf(parseJsonLd(script)[0]).find(n => n['@type'] === 'WebPage')?.url).toBe(canonicalUrlFor(key))
    }
    expect(renderJsonLdScript('home')).toContain('\n{')
  })
})

describe('SEO crawlable anchors, law topic prerenders and home below-fold section', () => {
  test('index.html ships crawlable anchors for home, info routes and 4 law topics without forbidden hints', () => {
    const html = read('web/index.html')
    expect(html).toMatch(/<a id="brand-home"[^>]*href="\/"/)
    expect(html).toMatch(/<a id="footer-home"[^>]*href="\/"/)
    const nav = html.match(/<nav class="site-nav"[\s\S]*?<\/nav>/)?.[0] ?? ''
    for (const key of INDEXABLE_INFO_PAGES) {
      expect(nav).toMatch(new RegExp(`<a\\b[^>]*href="/${key}"[^>]*data-page="${key}"`))
      expect(html).toMatch(new RegExp(`<a\\b[^>]*href="/${key}"[^>]*data-page="${key}"`))
    }
    for (const topic of LAW_TOPIC_PAGES) {
      expect(html).toMatch(new RegExp(`<a\\b[^>]*href="/${topic}"[^>]*data-page="${topic}"`))
    }
    expect(html).toContain('d1a-faq-item')
    expect(graphOf(parseJsonLd(html)[0]).find(n => n['@type'] === 'FAQPage')).toBeTruthy()
    expect(html).not.toMatch(/<button\b[^>]*\bdata-page=/)
    expect(html).not.toMatch(/rel="(?:prefetch|preconnect|dns-prefetch|prerender)"/i)
    expect(html).not.toMatch(/speculationrules/i)
    expect(html).not.toMatch(/\sstyle\s*=/i)
  })

  test('prerendered pages carry route title/description/canonical, @graph JSON-LD, anchors and full topic content', () => {
    const baseHtml = read('web/index.html')
    for (const key of ALL_SEO_PAGES) {
      const html = renderPrerenderedHtml(baseHtml, key, staticContext)
      const meta = SEO_ROUTES[key]
      const url = canonicalUrlFor(key)
      expect(html).toContain(`<title>${meta.title.replace(/&/g, '&amp;')}</title>`)
      expect(html).toMatch(new RegExp(`<link rel="canonical" href="${url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}">`))
      expect(html).toContain(`<meta property="og:url" content="${url}">`)
      const ld = parseJsonLd(html)
      expect(ld).toHaveLength(1)
      const graph = graphOf(ld[0])
      const targetNode = graph.find(n => n['@type'] === (key === 'home' ? 'WebApplication' : 'WebPage'))
      expect(targetNode?.url).toBe(url)
      expect(html).not.toMatch(/rel="(?:prefetch|preconnect|dns-prefetch|prerender)"/i)
      expect(html).not.toMatch(/speculationrules/i)
      expect(html).not.toMatch(/\sstyle\s*=/i)
      expect(html).toContain('seo-static-fallback')
      for (const navKey of ['home', ...INDEXABLE_INFO_PAGES] as const) {
        const href = SEO_ROUTES[navKey].path
        expect(html).toMatch(new RegExp(`<a\\b[^>]*href="${href}"`))
      }
      const withoutJsonLd = html.replace(/<script\s+type="application\/ld\+json"\s*>[\s\S]*?<\/script>/gi, '')
      expect(withoutJsonLd).not.toMatch(/<script(?![^>]*\bsrc=)[^>]*>/i)
      expect(withoutJsonLd).not.toMatch(/<style\b/i)
    }

    const homeHtml = renderPrerenderedHtml(baseHtml, 'home', staticContext)
    expect(homeHtml).toContain('d1a-seo-section')
    for (const topic of LAW_TOPIC_PAGES) {
      expect(homeHtml).toContain(`href="/${topic}"`)
    }
    for (const faq of HOME_FAQS) {
      expect(homeHtml).toContain(faq.question)
    }

    for (const topicKey of LAW_TOPIC_PAGES) {
      const topicHtml = renderPrerenderedHtml(baseHtml, topicKey, staticContext)
      const topic = LAW_TOPICS[topicKey]
      expect(topicHtml).toContain('topic-breadcrumb')
      expect(topicHtml).toContain(topic.lawCode)
      expect(topicHtml).toContain(topic.effectiveDate)
      expect(topicHtml).toMatch(/<a class="btn btn-primary scope-start-cta" href="\/" data-page="home">Bắt đầu rà soát<\/a>/)
      for (const sibling of LAW_TOPIC_PAGES.filter(other => other !== topicKey)) {
        expect(topicHtml).toContain(`href="/${sibling}"`)
      }
    }

    const scopeHtml = renderPrerenderedHtml(baseHtml, 'scope', staticContext)
    expect(scopeHtml).toContain('<title>Luật An ninh dữ liệu 39/2026/QH16 · Tuân thủ số</title>')
    expect(scopeHtml).toMatch(/<a class="btn btn-primary scope-start-cta" href="\/" data-page="home">Bắt đầu rà soát<\/a>/)
    expect(scopeHtml).toContain(previewPolicy.sources.P.title)
    expect(scopeHtml).toContain(previewPolicy.sources.D.title)
    expect(scopeHtml).toContain('Luật An ninh dữ liệu 39/2026/QH16')
    expect(scopeHtml).toContain('Chờ bản chính thức')
    expect(scopeHtml).toMatch(/<a\b[^>]*target="_blank"[^>]*rel="noopener noreferrer"/)
    expect(scopeHtml).toMatch(/<a\b[^>]*data-page="scope"[^>]*aria-current="page"/)
    expect(scopeHtml).not.toContain('enableZ=false')
  })

  test('generic static main fallback remains available for build tooling', () => {
    for (const key of ALL_SEO_PAGES) {
      const html = renderStaticMainHtml(key)
      expect(html).toContain('seo-static-fallback')
      expect(html).toContain(SEO_ROUTES[key].h1.replace(/&/g, '&amp;'))
    }
  })
})
