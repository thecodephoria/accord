import { expect, test, type Page, type Request } from '@playwright/test'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { GLOSSARY_TERMS } from '../web/src/ui/glossary-data'
import {
  ALL_SEO_PAGES,
  canonicalUrlFor,
  HOME_FAQS,
  INDEXABLE_INFO_PAGES,
  LAW_TOPIC_PAGES,
  LAW_TOPICS,
  SEO_ROUTES,
  SITE_URL,
  webPageTypeFor,
} from '../web/src/ui/seo'

function parseJsonLd(html: string): Record<string, unknown> {
  const match = /<script\s+type="application\/ld\+json"\s*>([\s\S]*?)<\/script>/i.exec(html)
  expect(match).toBeTruthy()
  return JSON.parse(match![1]) as Record<string, unknown>
}

function graphOf(doc: Record<string, unknown>): Record<string, unknown>[] {
  expect(Array.isArray(doc['@graph'])).toBe(true)
  return doc['@graph'] as Record<string, unknown>[]
}

function attachErrorGuards(page: Page): { errors: string[] } {
  const errors: string[] = []
  page.on('pageerror', err => errors.push(`pageerror: ${err.message}`))
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`)
  })
  return { errors }
}

test('SEO + GEO: prerendered HTML, llms.txt, robots.txt and static 404.html are crawlable before JS boots', async ({ request }) => {
  const scopeRes = await request.get('/scope')
  expect(scopeRes.status()).toBe(200)
  const scopeHtml = await scopeRes.text()
  expect(scopeHtml).toContain('<title>Luật An ninh dữ liệu 39/2026/QH16 · Tuân thủ số</title>')
  expect(scopeHtml).toContain(`<link rel="canonical" href="${canonicalUrlFor('scope')}">`)
  expect(scopeHtml).toContain(`<meta name="description" content="${SEO_ROUTES.scope.description.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}">`)
  const scopeGraph = graphOf(parseJsonLd(scopeHtml))
  expect(scopeGraph.find(n => n['@type'] === 'CollectionPage')?.url).toBe(canonicalUrlFor('scope'))
  expect(scopeHtml).toContain('seo-static-fallback info-page scope-page')
  expect(scopeHtml).toContain('scope-start-cta')
  expect(scopeHtml).toMatch(/<a\b[^>]*href="\/"[^>]*data-page="home"/)
  expect(scopeHtml).toMatch(/<a\b[^>]*href="\/scope"[^>]*data-page="scope"/)
  expect(scopeHtml).not.toMatch(/rel="(?:prefetch|preconnect|dns-prefetch|prerender)"/i)
  expect(scopeHtml).not.toMatch(/speculationrules/i)
  expect(scopeHtml).not.toMatch(/\sstyle\s*=/i)
  expect(scopeHtml).not.toMatch(/<button\b[^>]*\bdata-page=/)
  const withoutJsonLd = scopeHtml.replace(/<script\s+type="application\/ld\+json"\s*>[\s\S]*?<\/script>/gi, '')
  expect(withoutJsonLd).not.toMatch(/<script(?![^>]*\bsrc="\/assets\/)[^>]*>/i)
  expect(withoutJsonLd).not.toMatch(/<style\b/i)

  // Pending Z renders once in the excluded warning strip, not duplicated in the regular exclusion grid.
  const excludedGridStart = scopeHtml.indexOf('<div class="scope-excluded-grid">')
  const pendingStripStart = scopeHtml.indexOf('<div class="scope-excluded-pending">')
  expect(excludedGridStart).toBeGreaterThan(-1)
  expect(pendingStripStart).toBeGreaterThan(excludedGridStart)
  const excludedGridHtml = scopeHtml.slice(excludedGridStart, pendingStripStart)
  expect(excludedGridHtml.match(/class="scope-excluded-item"/g)).toHaveLength(4)
  expect(excludedGridHtml).not.toContain('39/2026')
  expect(scopeHtml.match(/class="scope-excluded-pending"/g)).toHaveLength(1)
  expect(scopeHtml.match(/class="scope-excluded-pending-desc"/g)).toHaveLength(1)

  for (const key of ALL_SEO_PAGES) {
    const res = await request.get(SEO_ROUTES[key].path)
    expect(res.status(), key).toBe(200)
    const html = await res.text()
    expect(html).toContain(`<title>${SEO_ROUTES[key].title.replace(/&/g, '&amp;')}</title>`)
    expect(html).toContain(`<link rel="canonical" href="${canonicalUrlFor(key)}">`)
    const graph = graphOf(parseJsonLd(html))
    expect(graph.find(n => n['@type'] === 'Organization'), `${key} org`).toBeTruthy()
    expect(graph.find(n => n['@type'] === 'WebSite'), `${key} website`).toBeTruthy()
    expect(graph.find(n => n['@type'] === 'WebApplication'), `${key} webapp`).toBeTruthy()
    expect(graph.find(n => n['@type'] === 'BreadcrumbList'), `${key} breadcrumb`).toBeTruthy()
    const targetType = key === 'home' ? 'WebApplication' : webPageTypeFor(key)
    const targetNode = graph.find(n => n['@type'] === targetType)
    expect(targetNode?.url, key).toBe(canonicalUrlFor(key))
    expect(html).toContain('seo-static-fallback')
    for (const navKey of ['home', ...INDEXABLE_INFO_PAGES] as const) {
      expect(html, `${key} links ${navKey}`).toMatch(
        new RegExp(`<a\\b[^>]*href="${SEO_ROUTES[navKey].path}"`),
      )
    }
  }

  for (const topicKey of LAW_TOPIC_PAGES) {
    const res = await request.get(LAW_TOPICS[topicKey].path)
    expect(res.status(), topicKey).toBe(200)
    const html = await res.text()
    expect(html).toContain('topic-breadcrumb')
    expect(html).toContain('topic-tldr-panel')
    expect(html).toContain(LAW_TOPICS[topicKey].lawCode)
    expect(html).toContain(LAW_TOPICS[topicKey].effectiveDate)
    const graph = graphOf(parseJsonLd(html))
    expect(graph.find(n => n['@type'] === 'FAQPage')).toBeTruthy()
  }

  const llmsRes = await request.get('/llms.txt')
  expect(llmsRes.status()).toBe(200)
  expect(await llmsRes.text()).toContain(`${SITE_URL}/llms-full.txt`)

  const llmsFullRes = await request.get('/llms-full.txt')
  expect(llmsFullRes.status()).toBe(200)
  expect(await llmsFullRes.text()).toContain('91/2025/QH15')

  const robotsRes = await request.get('/robots.txt')
  expect(robotsRes.status()).toBe(200)
  const robotsTxt = await robotsRes.text()
  expect(robotsTxt).toContain('OAI-SearchBot')
  expect(robotsTxt).toContain('GPTBot')

  const notFoundRes = await request.get('/khong-ton-tai-404')
  expect(notFoundRes.status()).toBe(404)
  const notFoundHtml = await notFoundRes.text()
  expect(notFoundHtml).toContain('<meta name="robots" content="noindex, follow">')
  expect(notFoundHtml).not.toContain('<link rel="canonical"')

  const sitemapRes = await request.get('/sitemap.xml')
  expect(sitemapRes.status()).toBe(200)
  const sitemap = await sitemapRes.text()
  for (const key of ALL_SEO_PAGES) {
    expect(sitemap).toContain(`<loc>${canonicalUrlFor(key)}</loc>`)
  }
  expect(fs.existsSync(path.join(process.cwd(), 'dist', '_redirects'))).toBe(true)
  expect(fs.readFileSync(path.join(process.cwd(), 'dist', '_redirects'), 'utf8')).toMatch(/^\/transparency\s+\/about\s+301$/m)
})

test('SEO + GEO: /scope hydrates, navigates to topics & /thuat-ngu offline with 0 network after boot and 0 cookies', async ({ page, context }) => {
  const guard = attachErrorGuards(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const response = await page.goto('/scope')
  expect(response?.status()).toBe(200)
  await expect(page.locator('h1')).toHaveText('Phạm vi & Pháp lý')
  await expect(page.locator('.info-page.scope-page')).toBeVisible()
  await expect(page.locator('.scope-page .d1a-topic-card')).toHaveCount(4)
  await expect(page.locator('a.scope-start-cta')).toHaveAttribute('href', '/')
  await expect(page).toHaveTitle('Luật An ninh dữ liệu 39/2026/QH16 · Tuân thủ số')
  await page.evaluate(async () => { await document.fonts.ready })

  const headerLinks = page.locator('.site-nav a[data-page]:not(.nav-home-mobile)')
  await expect(headerLinks).toHaveCount(4)
  for (const key of INDEXABLE_INFO_PAGES) {
    await expect(page.locator(`.site-nav a[href="/${key}"]`)).toHaveAttribute('data-page', key)
    await expect(page.locator(`.footer-links a[href="/${key}"]`)).toHaveAttribute('data-page', key)
  }
  await expect(page.locator('.footer-links a[href="/thuat-ngu"]')).toHaveAttribute('data-page', 'thuat-ngu')
  await expect(page.locator('#brand-home')).toHaveAttribute('href', '/')
  await expect(page.locator('#footer-home')).toHaveAttribute('href', '/')

  const requestsAfterBoot: string[] = []
  const onRequest = (req: Request) => {
    const url = req.url()
    if (!url.startsWith('blob:') && !url.startsWith('data:')) requestsAfterBoot.push(`${req.method()} ${url}`)
  }
  page.on('request', onRequest)
  await context.setOffline(true)

  const cleanState = async (expectedPath: string) => {
    const state = await page.evaluate(() => ({
      localLen: window.localStorage.length,
      sessionLen: window.sessionStorage.length,
      cookie: document.cookie,
      pathname: window.location.pathname,
    }))
    expect(state.localLen).toBe(0)
    expect(state.sessionLen).toBe(0)
    expect(state.cookie).toBe('')
    expect(state.pathname).toBe(expectedPath)
  }
  await cleanState('/scope')

  for (const key of ['privacy', 'about', 'contact', 'thuat-ngu', 'scope'] as const) {
    await page.locator(`footer [data-page="${key}"]`).click()
    await expect(page).toHaveTitle(SEO_ROUTES[key].title)
    await expect(page.locator('h1')).toHaveText(SEO_ROUTES[key].h1)
    const graph = graphOf(parseJsonLd(await page.content()))
    expect(graph.find(n => n['@type'] === webPageTypeFor(key))?.url).toBe(canonicalUrlFor(key))
    if (key === 'thuat-ngu') {
      await expect(page.locator('.glossary-card')).toHaveCount(GLOSSARY_TERMS.length)
      await page.locator('#glossary-search').fill('Điều 38')
      const visibleCards = await page.locator('.glossary-card:visible').count()
      expect(visibleCards).toBeGreaterThan(0)
      expect(visibleCards).toBeLessThan(GLOSSARY_TERMS.length)
    }
    await cleanState(`/${key}`)
  }

  await page.locator('a.scope-start-cta').click()
  await expect(page).toHaveTitle(SEO_ROUTES.home.title)
  await expect(page.locator('#start')).toBeVisible()
  await expect(page.locator('a.d1a-trust-link[href="/scope"]')).toHaveCount(2)
  await expect(page.locator('a.d1a-trust-link[href="/privacy"]')).toHaveCount(1)
  await expect(page.locator('.d1a-seo-section .d1a-topic-card')).toHaveCount(4)
  await expect(page.locator('.d1a-seo-section .d1a-faq-item')).toHaveCount(HOME_FAQS.length)
  const homeGraph = graphOf(parseJsonLd(await page.content()))
  expect(homeGraph.find(n => n['@type'] === 'WebApplication')?.url).toBe(canonicalUrlFor('home'))
  expect(homeGraph.find(n => n['@type'] === 'FAQPage')?.url).toBe(canonicalUrlFor('home'))
  await cleanState('/')

  await page.locator('.d1a-topic-card[href="/luat-bao-ve-du-lieu-ca-nhan"]').click()
  await expect(page).toHaveTitle(SEO_ROUTES['luat-bao-ve-du-lieu-ca-nhan'].title)
  await expect(page.locator('.topic-breadcrumb')).toBeVisible()
  await expect(page.locator('.topic-tldr-panel')).toBeVisible()
  await expect(page.locator('.topic-faq-panel .d1a-faq-item')).toHaveCount(LAW_TOPICS['luat-bao-ve-du-lieu-ca-nhan'].faqs.length)
  await expect(page.locator('h1')).toContainText('91/2025/QH15')
  await expect(page.locator('.page-lead')).toHaveText(SEO_ROUTES['luat-bao-ve-du-lieu-ca-nhan'].lead)
  const topicGraph = graphOf(parseJsonLd(await page.content()))
  const topicPageNode = topicGraph.find(n => n['@type'] === 'WebPage')
  expect((topicPageNode?.mainEntity as Record<string, unknown> | undefined)?.['@type']).toBe('Legislation')
  expect(topicGraph.find(n => n['@type'] === 'FAQPage')?.url).toBe(canonicalUrlFor('luat-bao-ve-du-lieu-ca-nhan'))
  await cleanState('/luat-bao-ve-du-lieu-ca-nhan')

  await page.locator('.d1a-topic-card[href="/luat-tri-tue-nhan-tao"]').click()
  await expect(page).toHaveTitle(SEO_ROUTES['luat-tri-tue-nhan-tao'].title)
  await expect(page.locator('.topic-page a.info-ext-link')).toHaveCount(3)
  await expect(page.locator('.topic-page td.scope-col-date[data-label="Hiệu lực"]')).toHaveCount(3)
  await cleanState('/luat-tri-tue-nhan-tao')

  expect(requestsAfterBoot).toEqual([])
  expect(guard.errors).toEqual([])
})

test('SEO: unknown route renders 404 with noindex instead of soft-404 home fallback', async ({ page }) => {
  const guard = attachErrorGuards(page)
  const response = await page.goto('/duong-dan-la-404')
  expect(response?.status()).toBe(404)
  await expect(page.locator('h1')).toContainText('404')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow')
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0)
  await expect(page.locator('.not-found-page a[href="/"]')).toBeVisible()
  await expect(page.locator('.not-found-page a[href="/scope"]')).toBeVisible()
  expect(page.url()).toContain('/duong-dan-la-404')
  expect(guard.errors.filter(e => !e.includes('status of 404'))).toEqual([])
})

test('SEO: navigating from 404 to /scope recreates canonical and JSON-LD', async ({ page }) => {
  const guard = attachErrorGuards(page)
  const response = await page.goto('/khong-ton-tai')
  expect(response?.status()).toBe(404)
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0)
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0)

  await page.locator('.not-found-page a[href="/scope"]').click()
  await expect(page).toHaveURL(/\/scope$/)
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0)
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', canonicalUrlFor('scope'))
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', canonicalUrlFor('scope'))
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1)
  const policy = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'build', 'core', 'policy.json'), 'utf8'),
  ) as { asOf: string }
  const graph = graphOf(parseJsonLd(await page.content()))
  const scopeNode = graph.find(n => n['@type'] === 'CollectionPage')
  expect(scopeNode?.url).toBe(canonicalUrlFor('scope'))
  expect(scopeNode?.dateModified).toBe(policy.asOf)
  expect(guard.errors.filter(e => !e.includes('status of 404'))).toEqual([])
})

test('SEO: desktop nav indicator tracks the active crawlable anchor', async ({ page }) => {
  const guard = attachErrorGuards(page)
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const response = await page.goto('/scope')
  expect(response?.status()).toBe(200)
  await expect(page.locator('.site-nav a[data-page="scope"]')).toHaveAttribute('aria-current', 'page')
  const indicator = page.locator('.nav-indicator')
  await expect(indicator).toHaveClass(/is-visible/)
  const transform = await indicator.evaluate(el => (el as HTMLElement).style.transform)
  expect(transform).toMatch(/^translateX\([^)]+\) scaleX\([^)]+\)$/)
  await expect(page.locator('.site-nav a[data-page="scope"]')).toHaveAttribute('href', '/scope')
  expect(guard.errors).toEqual([])
})

test('SEO: build-release core derives ledger trust from verified full policy bytes, not manifest claim', async () => {
  const repoRoot = process.cwd()
  const buildRelease = await import(pathToFileURL(path.join(repoRoot, 'scripts', 'build-release.mjs')).href) as {
    validateReleaseInputs: (options: Record<string, unknown>) => { profile: string; policySha256: string }
  }
  const approvedCore = buildRelease.validateReleaseInputs({
    profile: 'core',
    today: '2026-12-18',
  })
  expect(approvedCore.profile).toBe('core')

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tuanthuso-seo-core-ledger-'))
  try {
    const fixturesDir = path.join(tmp, 'fixtures')
    fs.mkdirSync(fixturesDir, { recursive: true })
    fs.copyFileSync(
      path.join(repoRoot, 'fixtures', 'policy.preview.json'),
      path.join(fixturesDir, 'policy.preview.json'),
    )
    const previewManifest = JSON.parse(
      fs.readFileSync(path.join(repoRoot, 'fixtures', 'manifest.preview.json'), 'utf8'),
    ) as Record<string, unknown>
    const forgedHash = 'a'.repeat(64)
    previewManifest.policySha256 = forgedHash
    fs.writeFileSync(path.join(fixturesDir, 'manifest.preview.json'), JSON.stringify(previewManifest, null, 2) + '\n')

    const csvLines = fs.readFileSync(path.join(repoRoot, 'data', 'legal-review.csv'), 'utf8')
      .trimEnd()
      .split(/\r?\n/)
    const forgedCsvPath = path.join(tmp, 'legal-review-forged.csv')
    fs.writeFileSync(
      forgedCsvPath,
      [
        csvLines[0],
        ...csvLines.slice(1).map(line => line.replace(/,[0-9a-f]{64}$/, `,${forgedHash}`)),
      ].join('\n') + '\n',
    )

    expect(() => buildRelease.validateReleaseInputs({
      repoRoot: tmp,
      profile: 'core',
      bundleDir: path.join(repoRoot, 'build', 'core'),
      phase1Path: path.join(repoRoot, 'data', 'phase1.json'),
      legalReviewPath: forgedCsvPath,
      publicDir: path.join(repoRoot, 'web', 'public'),
      contactConfigPath: path.join(repoRoot, 'web', 'src', 'ui', 'contact-config.ts'),
      today: '2026-12-18',
    })).toThrow(/manifest\.preview\.json policySha256 mismatch/)
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})
