import { expect, test, type Page, type Request } from '@playwright/test'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { ALL_SEO_PAGES, canonicalUrlFor, SEO_ROUTES } from '../web/src/ui/seo'

function parseJsonLd(html: string): Record<string, unknown> {
  const match = /<script\s+type="application\/ld\+json"\s*>([\s\S]*?)<\/script>/i.exec(html)
  expect(match).toBeTruthy()
  return JSON.parse(match![1]) as Record<string, unknown>
}

function attachErrorGuards(page: Page): { errors: string[] } {
  const errors: string[] = []
  page.on('pageerror', err => errors.push(`pageerror: ${err.message}`))
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`)
  })
  return { errors }
}

test('SEO: prerendered HTML for /scope and all indexable routes is crawlable before JS boots', async ({ request }) => {
  const scopeRes = await request.get('/scope')
  expect(scopeRes.status()).toBe(200)
  const scopeHtml = await scopeRes.text()
  expect(scopeHtml).toContain('<title>Luật An ninh dữ liệu 39/2026/QH16 · Tuân thủ số</title>')
  expect(scopeHtml).toContain(`<link rel="canonical" href="${canonicalUrlFor('scope')}">`)
  expect(scopeHtml).toContain(`<meta name="description" content="${SEO_ROUTES.scope.description.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}">`)
  const scopeLd = parseJsonLd(scopeHtml)
  expect(scopeLd['@type']).toBe('WebPage')
  expect(scopeLd.url).toBe(canonicalUrlFor('scope'))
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
    const ld = parseJsonLd(html)
    expect(ld.url, key).toBe(canonicalUrlFor(key))
    expect(ld['@type'], key).toBe(key === 'home' ? 'WebApplication' : 'WebPage')
    expect(html).toContain('seo-static-fallback')
    for (const navKey of ALL_SEO_PAGES) {
      expect(html, `${key} links ${navKey}`).toMatch(
        new RegExp(`<a\\b[^>]*href="${SEO_ROUTES[navKey].path}"`),
      )
    }
  }

  const sitemapRes = await request.get('/sitemap.xml')
  expect(sitemapRes.status()).toBe(200)
  const sitemap = await sitemapRes.text()
  for (const key of ALL_SEO_PAGES) {
    expect(sitemap).toContain(`<loc>${canonicalUrlFor(key)}</loc>`)
  }
})

test('SEO: /scope direct load hydrates, navigates via crawlable anchors with 0 network after boot and 0 cookies', async ({ page, context }) => {
  const guard = attachErrorGuards(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const response = await page.goto('/scope')
  expect(response?.status()).toBe(200)
  await expect(page.locator('h1')).toHaveText('Phạm vi & Pháp lý')
  await expect(page.locator('.info-page.scope-page')).toBeVisible()
  await expect(page.locator('a.scope-start-cta')).toHaveAttribute('href', '/')
  await expect(page).toHaveTitle('Luật An ninh dữ liệu 39/2026/QH16 · Tuân thủ số')
  await page.evaluate(async () => { await document.fonts.ready })

  const headerLinks = page.locator('.site-nav a[data-page]:not(.nav-home-mobile)')
  await expect(headerLinks).toHaveCount(4)
  for (const key of ['scope', 'privacy', 'about', 'contact'] as const) {
    await expect(page.locator(`.site-nav a[href="/${key}"]`)).toHaveAttribute('data-page', key)
    await expect(page.locator(`.footer-links a[href="/${key}"]`)).toHaveAttribute('data-page', key)
  }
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

  for (const key of ['privacy', 'about', 'contact', 'scope'] as const) {
    await page.locator(`footer [data-page="${key}"]`).click()
    await expect(page).toHaveTitle(SEO_ROUTES[key].title)
    await expect(page.locator('h1')).toHaveText(SEO_ROUTES[key].h1)
    const ld = parseJsonLd(await page.content())
    expect(ld.url).toBe(canonicalUrlFor(key))
    await cleanState(`/${key}`)
  }

  // Crawlable scope CTA navigates home without a full document load.
  await page.locator('a.scope-start-cta').click()
  await expect(page).toHaveTitle(SEO_ROUTES.home.title)
  await expect(page.locator('#start')).toBeVisible()
  const homeLd = parseJsonLd(await page.content())
  expect(homeLd['@type']).toBe('WebApplication')
  expect(homeLd.url).toBe(canonicalUrlFor('home'))
  await cleanState('/')
  expect(requestsAfterBoot).toEqual([])
  expect(guard.errors).toEqual([])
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
