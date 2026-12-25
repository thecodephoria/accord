import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, test } from 'vitest'
import { GLOSSARY_TERMS } from '../web/src/ui/glossary-data'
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
  webPageTypeFor,
} from '../web/src/ui/seo'
import {
  renderLlmsFullTxt,
  renderLlmsTxt,
  renderNotFoundHtml,
  renderPrerenderedHtml,
  renderStaticMainHtml,
} from '../web/src/ui/seo-static'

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

describe('SEO + GEO Phase 2 metadata, redirects, robots, headers and sitemap', () => {
  test('route metadata is unique, scope keeps approved title, and unknown paths return not-found', () => {
    expect(SEO_ROUTES.scope.title).toBe('Luật An ninh dữ liệu 39/2026/QH16 · Tuân thủ số')
    expect(ALL_SEO_PAGES).toEqual(['home', ...INDEXABLE_INFO_PAGES, 'thuat-ngu', ...LAW_TOPIC_PAGES])
    expect(ALL_SEO_PAGES).toHaveLength(10)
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
    expect(resolveRouteFromPath('/duong-dan-khong-ton-tai')).toBe('not-found')
  })

  test('_redirects, robots.txt and _headers enforce privacy CSP, AI crawler policy and route caching', () => {
    const redirects = read('web/public/_redirects')
    expect(redirects).toMatch(/^\/transparency\s+\/about\s+301$/m)

    const robots = read('web/public/robots.txt')
    for (const bot of ['OAI-SearchBot', 'PerplexityBot', 'Claude-SearchBot', 'ChatGPT-User', 'GoogleOther']) {
      expect(robots).toContain(`User-agent: ${bot}\nAllow: /`)
    }
    for (const bot of ['GPTBot', 'ClaudeBot', 'Google-Extended', 'CCBot', 'Bytespider']) {
      expect(robots).toContain(`User-agent: ${bot}\nDisallow: /`)
    }
    expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`)

    const headers = read('web/public/_headers')
    expect(headers).toContain("connect-src 'none'")
    for (const route of ['thuat-ngu', ...LAW_TOPIC_PAGES]) {
      expect(headers).toContain(`\n/${route}\n`)
    }
    expect(headers).toContain('\n/llms.txt\n')
    expect(headers).toContain('\n/llms-full.txt\n')
  })

  test('sitemap generator matches the checked-in public sitemap and all 10 indexable routes', () => {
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

  test('route JSON-LD emits enriched Entity Graph, specialized WebPage types, Legislation, FAQPage and DefinedTermSet', () => {
    const home = buildRouteJsonLd('home')
    const homeGraph = graphOf(home)
    const org = homeGraph.find(n => n['@type'] === 'Organization') as Record<string, unknown> | undefined
    expect(org?.name).toBe('Qoreveil × Công ty TNHH Luật Tân Sơn')
    expect((org?.sameAs as string[])).toContain('https://github.com/thecodephoria/accord')
    expect((org?.contactPoint as Record<string, unknown>)?.email).toBe('contact@qoreveil.com')
    expect((org?.logo as Record<string, unknown>)?.url).toBe(`${SITE_URL}/favicon.svg`)

    expect(homeGraph.find(n => n['@type'] === 'WebSite')?.url).toBe(`${SITE_URL}/`)
    const homeApp = homeGraph.find(n => n['@type'] === 'WebApplication') as Record<string, unknown> | undefined
    expect(homeApp?.url).toBe(`${SITE_URL}/`)
    expect(homeApp?.isAccessibleForFree).toBe(true)
    expect(homeApp?.softwareVersion).toBe(previewPolicy.release)
    expect(Array.isArray(homeApp?.featureList)).toBe(true)
    expect((homeApp?.audience as Record<string, unknown>)?.['@type']).toBe('Audience')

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
      const expectedPageType = webPageTypeFor(key)
      const webPage = graph.find(n => n['@type'] === expectedPageType)
      expect(webPage?.url, key).toBe(canonicalUrlFor(key))
      expect(webPage?.name, key).toBe(SEO_ROUTES[key].title)
      expect(webPage?.description, key).toBe(SEO_ROUTES[key].description)
      expect(webPage?.dateModified, key).toMatch(/^\d{4}-\d{2}-\d{2}$/)

      const isTopic = LAW_TOPIC_PAGES.includes(key as typeof LAW_TOPIC_PAGES[number])
      if (isTopic) {
        const topic = LAW_TOPICS[key as keyof typeof LAW_TOPICS]
        const leg = webPage?.mainEntity as Record<string, unknown> | undefined
        expect(leg?.['@type']).toBe('Legislation')
        expect(leg?.legislationIdentifier).toBe(topic.lawCode)
        expect(leg?.legislationDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
        expect(leg?.url).toBe(topic.primaryUrl)
        expect((leg?.legislationPassedBy as Record<string, unknown>)?.['@type']).toBe('GovernmentOrganization')
        expect((leg?.hasPart as unknown[])).toHaveLength(topic.implementingActs.length)
        const topicFaq = graph.find(n => n['@type'] === 'FAQPage')
        expect(topicFaq?.url).toBe(canonicalUrlFor(key))
        expect((topicFaq?.mainEntity as unknown[])).toHaveLength(topic.faqs.length)
      } else if (key === 'thuat-ngu') {
        const termSet = webPage?.mainEntity as Record<string, unknown> | undefined
        expect(termSet?.['@type']).toBe('DefinedTermSet')
        expect((termSet?.hasDefinedTerm as unknown[])).toHaveLength(GLOSSARY_TERMS.length)
        expect(graph.find(n => n['@type'] === 'FAQPage')).toBeUndefined()
      } else {
        expect(graph.find(n => n['@type'] === 'FAQPage')).toBeUndefined()
      }

      const crumb = graph.find(n => n['@type'] === 'BreadcrumbList')
      const items = crumb?.itemListElement as unknown[]
      expect(items).toHaveLength(isTopic || key === 'thuat-ngu' ? 3 : 2)
      const script = renderJsonLdScript(key)
      expect(script).toContain('application/ld+json')
      expect(graphOf(parseJsonLd(script)[0]).find(n => n['@type'] === expectedPageType)?.url).toBe(canonicalUrlFor(key))
    }
    expect(renderJsonLdScript('home')).toContain('\n{')
  })
})

describe('SEO + GEO prerenders, llms.txt, /thuat-ngu and static 404.html', () => {
  test('index.html ships crawlable anchors for home, info routes, glossary and 4 law topics without forbidden hints', () => {
    const html = read('web/index.html')
    expect(html).toMatch(/<a id="brand-home"[^>]*href="\/"/)
    expect(html).toMatch(/<a id="footer-home"[^>]*href="\/"/)
    const nav = html.match(/<nav class="site-nav"[\s\S]*?<\/nav>/)?.[0] ?? ''
    for (const key of INDEXABLE_INFO_PAGES) {
      expect(nav).toMatch(new RegExp(`<a\\b[^>]*href="/${key}"[^>]*data-page="${key}"`))
      expect(html).toMatch(new RegExp(`<a\\b[^>]*href="/${key}"[^>]*data-page="${key}"`))
    }
    expect(html).toMatch(/<a\b[^>]*href="\/thuat-ngu"[^>]*data-page="thuat-ngu"/)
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

  test('prerendered pages carry route metadata, TL;DR, topic FAQs, glossary terms and crosslinks', () => {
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
      const targetNode = graph.find(n => n['@type'] === (key === 'home' ? 'WebApplication' : webPageTypeFor(key)))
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

    for (const topicKey of LAW_TOPIC_PAGES) {
      const topicHtml = renderPrerenderedHtml(baseHtml, topicKey, staticContext)
      const topic = LAW_TOPICS[topicKey]
      expect(topicHtml).toContain('topic-breadcrumb')
      expect(topicHtml).toContain('topic-tldr-panel')
      expect(topicHtml).toContain(topic.tldr)
      for (const faq of topic.faqs) {
        expect(topicHtml).toContain(faq.question)
      }
      expect(topicHtml).toContain('href="/thuat-ngu"')
      expect(topicHtml).toContain(topic.lawCode)
      expect(topicHtml).toContain(topic.effectiveDate)
      expect(topicHtml).toMatch(/<a class="btn btn-primary scope-start-cta" href="\/" data-page="home">Bắt đầu rà soát<\/a>/)
      for (const sibling of LAW_TOPIC_PAGES.filter(other => other !== topicKey)) {
        expect(topicHtml).toContain(`href="/${sibling}"`)
      }
    }

    const glossaryHtml = renderPrerenderedHtml(baseHtml, 'thuat-ngu', staticContext)
    expect(glossaryHtml).toContain('glossary-page')
    expect(glossaryHtml).toContain('id="term-art-38-relief"')
    expect(glossaryHtml).toContain(`${GLOSSARY_TERMS.length} thuật ngữ`)

    for (const infoKey of ['privacy', 'about', 'contact'] as const) {
      const infoHtml = renderPrerenderedHtml(baseHtml, infoKey, staticContext)
      expect(infoHtml).toContain('topic-crosslinks-panel')
      for (const topic of LAW_TOPIC_PAGES) {
        expect(infoHtml).toContain(`href="/${topic}"`)
      }
    }
  })

  test('renderNotFoundHtml emits noindex static 404 without canonical or app-loader', () => {
    const html = renderNotFoundHtml(read('web/index.html'))
    expect(html).toContain('<meta name="robots" content="noindex, follow">')
    expect(html).not.toContain('<link rel="canonical"')
    expect(html).not.toContain('application/ld+json')
    expect(html).not.toContain('id="app-loader"')
    expect(html).toContain('href="/"')
    expect(html).toContain('href="/scope"')
    expect(html).not.toMatch(/\sstyle\s*=/i)
  })

  test('llms.txt and llms-full.txt include all routes, laws, FAQs, glossary and rules without leaking internal flags', () => {
    const llms = renderLlmsTxt(staticContext)
    expect(llms).toContain('# Tuân thủ số')
    expect(llms).toContain(`${SITE_URL}/llms-full.txt`)
    expect(llms).toContain('39/2026/QH16')
    expect(llms).toContain("connect-src 'none'")
    for (const key of ALL_SEO_PAGES) {
      expect(llms).toContain(canonicalUrlFor(key))
    }
    expect(llms).not.toContain('enableZ=false')

    const llmsFull = renderLlmsFullTxt(staticContext)
    expect(llmsFull).toContain('llms-full.txt')
    for (const topicKey of LAW_TOPIC_PAGES) {
      expect(llmsFull).toContain(LAW_TOPICS[topicKey].tldr)
      expect(llmsFull).toContain(LAW_TOPICS[topicKey].faqs[0].question)
    }
    for (const faq of HOME_FAQS) {
      expect(llmsFull).toContain(faq.question)
    }
    expect(llmsFull).toContain('`XB01`')
    expect(llmsFull).toContain('miễn trừ Điều 38')
    expect(llmsFull).not.toContain('enableZ=false')
  })

  test('generic static main fallback remains available for build tooling', () => {
    for (const key of ALL_SEO_PAGES) {
      const html = renderStaticMainHtml(key)
      expect(html).toContain('seo-static-fallback')
      expect(html).toContain(SEO_ROUTES[key].h1.replace(/&/g, '&amp;'))
    }
  })
})
