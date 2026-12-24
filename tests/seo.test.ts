import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, test } from 'vitest'
import {
  ALL_SEO_PAGES,
  buildRouteJsonLd,
  canonicalUrlFor,
  INDEXABLE_SUBPAGES,
  renderJsonLdScript,
  renderSitemapXml,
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
  rules: { id: string }[]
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

describe('SEO Phase 1 metadata and sitemap', () => {
  test('route metadata is unique and scope uses the approved title', () => {
    expect(SEO_ROUTES.scope.title).toBe('Luật An ninh dữ liệu 39/2026/QH16 · Tuân thủ số')
    expect(ALL_SEO_PAGES).toEqual(['home', ...INDEXABLE_SUBPAGES])
    const titles = ALL_SEO_PAGES.map(key => SEO_ROUTES[key].title)
    const descriptions = ALL_SEO_PAGES.map(key => SEO_ROUTES[key].description)
    expect(new Set(titles).size).toBe(ALL_SEO_PAGES.length)
    expect(new Set(descriptions).size).toBe(ALL_SEO_PAGES.length)
    for (const key of ALL_SEO_PAGES) {
      expect(SEO_ROUTES[key].description.length).toBeGreaterThan(60)
      expect(canonicalUrlFor(key)).toMatch(/^https:\/\/tuanthuso\.qoreveil\.com(?:\/.*)?$/)
    }
  })

  test('sitemap generator matches the checked-in public sitemap and all indexable routes', () => {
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

  test('route JSON-LD is route-specific, valid JSON and serializes safely', () => {
    const home = buildRouteJsonLd('home')
    expect(home['@type']).toBe('WebApplication')
    expect(home.url).toBe(`${SITE_URL}/`)
    expect(home.isAccessibleForFree).toBe(true)
    for (const key of INDEXABLE_SUBPAGES) {
      const data = buildRouteJsonLd(key)
      expect(data['@type']).toBe('WebPage')
      expect(data.url).toBe(canonicalUrlFor(key))
      expect(data.name).toBe(SEO_ROUTES[key].title)
      expect(data.description).toBe(SEO_ROUTES[key].description)
      const script = renderJsonLdScript(key)
      expect(script).toContain('application/ld+json')
      expect(parseJsonLd(script)[0].url).toBe(canonicalUrlFor(key))
    }
    expect(renderJsonLdScript('home')).toContain('\n{')
  })
})

describe('SEO Phase 1 crawlable anchors and prerender', () => {
  test('index.html ships crawlable anchors for home and all info routes without forbidden hints', () => {
    const html = read('web/index.html')
    expect(html).toMatch(/<a id="brand-home"[^>]*href="\/"/)
    expect(html).toMatch(/<a id="footer-home"[^>]*href="\/"/)
    const nav = html.match(/<nav class="site-nav"[\s\S]*?<\/nav>/)?.[0] ?? ''
    for (const key of INDEXABLE_SUBPAGES) {
      expect(nav).toMatch(new RegExp(`<a\\b[^>]*href="/${key}"[^>]*data-page="${key}"`))
      expect(html).toMatch(new RegExp(`<a\\b[^>]*href="/${key}"[^>]*data-page="${key}"`))
    }
    expect(html).not.toMatch(/<button\b[^>]*\bdata-page=/)
    expect(html).not.toMatch(/rel="(?:prefetch|preconnect|dns-prefetch|prerender)"/i)
    expect(html).not.toMatch(/speculationrules/i)
    expect(html).not.toMatch(/\sstyle\s*=/i)
  })

  test('prerendered pages carry route title/description/canonical, JSON-LD, anchors and full scope content', () => {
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
      expect(ld[0].url).toBe(url)
      expect(ld[0]['@type']).toBe(key === 'home' ? 'WebApplication' : 'WebPage')
      expect(html).not.toMatch(/rel="(?:prefetch|preconnect|dns-prefetch|prerender)"/i)
      expect(html).not.toMatch(/speculationrules/i)
      expect(html).not.toMatch(/\sstyle\s*=/i)
      expect(html).toContain('seo-static-fallback')
      for (const navKey of ALL_SEO_PAGES) {
        const href = SEO_ROUTES[navKey].path
        expect(html).toMatch(new RegExp(`<a\\b[^>]*href="${href}"`))
      }
      const withoutJsonLd = html.replace(/<script\s+type="application\/ld\+json"\s*>[\s\S]*?<\/script>/gi, '')
      expect(withoutJsonLd).not.toMatch(/<script(?![^>]*\bsrc=)[^>]*>/i)
      expect(withoutJsonLd).not.toMatch(/<style\b/i)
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
