import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { expect, test, type Locator, type Page, type Request } from '@playwright/test'

type Status = 'GAP' | 'UNKNOWN' | 'REVIEW' | 'OK' | 'EXEMPT' | 'NA'
type FlowKind = 'CONTENT' | 'ACCOUNT' | 'LOG' | 'OTHER'

interface CaseExpected {
  mode: 'REPORT' | 'OUT' | 'UNSURE'
  entityKind?: string
  stage?: string
  byRule?: Record<string, Status>
  counts?: Record<Status, number>
  firstThree?: string[]
  sanctionRefs?: string[]
  errors?: string[]
}

interface CoreCase {
  id: string
  answers: Record<string, string>
  expected: CaseExpected
}

const REPO_ROOT = process.cwd()
const STATUSES: readonly Status[] = ['GAP', 'REVIEW', 'UNKNOWN', 'OK', 'EXEMPT', 'NA']

const CORE_CASES: CoreCase[] = (() => {
  const raw = fs.readFileSync(path.join(REPO_ROOT, 'data', 'core-cases.json'), 'utf8')
  const parsed = JSON.parse(raw) as { cases: CoreCase[] }
  return parsed.cases
})()

function getCoreCase(id: string): CoreCase {
  const found = CORE_CASES.find(c => c.id === id)
  if (!found) throw new Error(`Missing case ${id} in data/core-cases.json`)
  return found
}

function readExpectedHeaders(): Record<string, string> {
  const raw = fs.readFileSync(path.join(REPO_ROOT, 'web', 'public', '_headers'), 'utf8')
  const out: Record<string, string> = {}
  let inRootBlock = false
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    if (trimmed.startsWith('/')) {
      inRootBlock = trimmed === '/*'
      continue
    }
    if (!inRootBlock) continue
    const idx = trimmed.indexOf(':')
    if (idx > 0) {
      out[trimmed.slice(0, idx).toLowerCase()] = trimmed.slice(idx + 1).trim()
    }
  }
  return out
}

function attachErrorGuards(page: Page): { errors: string[] } {
  const errors: string[] = []
  page.on('pageerror', err => {
    errors.push(`pageerror: ${err.message}`)
  })
  page.on('console', msg => {
    if (msg.type() === 'error') {
      errors.push(`console.error: ${msg.text()}`)
    }
  })
  return { errors }
}

async function gotoHome(page: Page) {
  const base = page.url().match(/^https?:\/\/[^/]+/)?.[0]
  if (base) {
    // Leave the app first so its pagehide persist cannot refill the cleared session.
    await page.goto(`${base}/favicon.svg`)
    await page.evaluate(() => window.sessionStorage.clear())
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const response = await page.goto('/')
  expect(response?.status()).toBe(200)
  await expect(page.locator('#start')).toBeVisible()
  return response!
}

interface PersistedSessionSnapshot {
  version: number
  flow: string
  answers: Record<string, string>
  startedAt: number
  lastSeenAt: number
  viewKind: string
  paused?: boolean
}

async function readPersistedSession(page: Page): Promise<PersistedSessionSnapshot | null> {
  return page.evaluate(() => {
    const raw = window.sessionStorage.getItem('tuanthuso.session.v1')
    return raw ? JSON.parse(raw) as PersistedSessionSnapshot : null
  })
}

async function assertCleanStorageAndUrl(
  page: Page,
  expectedBaseUrl: string,
  expectedPath = '/',
  opts?: { allowSession?: boolean },
) {
  const state = await page.evaluate(() => ({
    localLen: window.localStorage.length,
    sessionLen: window.sessionStorage.length,
    sessionKeys: Object.keys(window.sessionStorage),
    cookie: document.cookie,
    href: window.location.href,
    pathname: window.location.pathname,
    search: window.location.search,
    hash: window.location.hash,
  }))
  expect(state.localLen).toBe(0)
  if (opts?.allowSession) {
    expect(state.sessionKeys.every(k => k === 'tuanthuso.session.v1')).toBe(true)
    expect(state.sessionLen).toBeLessThanOrEqual(1)
  } else {
    expect(state.sessionLen).toBe(0)
  }
  expect(state.cookie).toBe('')
  expect(state.pathname).toBe(expectedPath)
  expect(state.search).toBe('')
  expect(state.hash).toBe('')
  expect(state.href.startsWith(expectedBaseUrl)).toBe(true)
}

async function scrollCenterAndClick(locator: import('@playwright/test').Locator) {
  await locator.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await locator.click()
}

const CHECKLIST_TARGET: Record<string, string> = {
  P01: 'CHK_DATA',
  P03: 'CHK_DATA',
  C01: 'CHK_CLOUD',
  A01: 'CHK_AI',
  N01: 'CHK_ONLINE',
}

function desiredChecklistItems(screen: string, answers: Record<string, string | undefined>): string[] {
  if (screen === 'CHK_DATA') {
    if (answers.P01 === 'N') return ['none']
    if (answers.P01 === 'U') return ['unsure']
    if (answers.P03 === 'Y') return ['basic_contact', 'sens_health']
    return ['basic_contact']
  }
  if (screen === 'CHK_CLOUD') {
    if (answers.C01 === 'N') return ['none']
    if (answers.C01 === 'U') return ['unsure']
    return ['cloud_office']
  }
  if (screen === 'CHK_AI') {
    if (answers.A01 === 'N') return ['none']
    if (answers.A01 === 'U') return ['unsure']
    return ['ai_paste']
  }
  if (screen === 'CHK_ONLINE') {
    if (answers.N01 === 'N') return ['none']
    if (answers.N01 === 'U') return ['unsure']
    return ['web_portal']
  }
  return []
}

async function currentScreen(page: Page): Promise<string> {
  const shell = page.locator('.tf-shell')
  await shell.waitFor({ state: 'visible' })
  return (await shell.getAttribute('data-screen')) ?? ''
}

async function ensureSurveyStarted(page: Page): Promise<void> {
  const shell = page.locator('.tf-shell')
  if ((await shell.count()) === 0) {
    await page.locator('#start').click()
    await shell.waitFor({ state: 'visible' })
  }
  if ((await shell.getAttribute('data-mode')) === 'briefing') {
    const startBtn = page.locator('#tf-start-btn')
    await expect(startBtn).toBeEnabled()
    await startBtn.click()
    await expect(shell).toHaveAttribute('data-mode', 'question')
  }
}

async function gotoSurveyScreen(page: Page, target: string): Promise<void> {
  await ensureSurveyStarted(page)
  const shell = page.locator('.tf-shell')
  if ((await shell.getAttribute('data-screen')) === target) return
  const toc = page.locator('#tf-toc-btn')
  if ((await toc.getAttribute('aria-expanded')) !== 'true') await toc.click()
  const btn = page.locator(`.tf-drawer-q[data-screen-key="${target}"]`)
  await expect(btn).toHaveCount(1)
  await btn.click()
  await expect(shell).toHaveAttribute('data-screen', target)
}

async function setChecklistItems(page: Page, desired: string[], commit = false): Promise<void> {
  const buttons = page.locator('.tf-choices .tf-choice[data-choice-id]')
  const count = await buttons.count()
  for (let i = 0; i < count; i++) {
    const btn = buttons.nth(i)
    const id = await btn.getAttribute('data-choice-id')
    const pressed = (await btn.getAttribute('aria-pressed')) === 'true'
    const want = desired.includes(id ?? '')
    if (pressed !== want) await btn.click()
  }
  if (commit) {
    const prevScreen = await page.locator('.tf-shell').getAttribute('data-screen')
    const next = page.locator('#sheet-next-btn')
    await expect(next).toBeEnabled()
    await next.click()
    if (await page.locator('#tf-branch-confirm').count()) await page.locator('#tf-branch-confirm').click()
    if (prevScreen) {
      await page.waitForFunction(
        (prev) => {
          const s = document.querySelector('.tf-shell')
          return !s || s.getAttribute('data-screen') !== prev
        },
        prevScreen,
        { timeout: 5000 },
      )
    }
  }
}

async function waitAutoAdvanceOrPaused(page: Page, prevScreen: string): Promise<void> {
  if (await page.locator('#tf-branch-confirm').count()) return
  const reduced = await page.evaluate(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  if (reduced) return
  await page.waitForFunction(
    (prev) => {
      const s = document.querySelector('.tf-shell')
      return !s || s.getAttribute('data-screen') !== prev
    },
    prevScreen,
    { timeout: 900 },
  ).catch(() => {})
}

async function selectQuestionOption(page: Page, qId: string, code: string): Promise<void> {
  if (qId === 'S01') {
    if ((await page.locator('.tf-shell').count()) === 0) {
      await page.locator('#start').click()
      await page.locator('.tf-shell').waitFor({ state: 'visible' })
    }
    const shell = page.locator('.tf-shell')
    if ((await shell.getAttribute('data-mode')) !== 'briefing') {
      const toc = page.locator('#tf-toc-btn')
      if ((await toc.getAttribute('aria-expanded')) !== 'true') await toc.click()
      const firstQ = page.locator('.tf-drawer-q').first()
      const firstKey = await firstQ.getAttribute('data-screen-key')
      await firstQ.click()
      if (firstKey) await expect(shell).toHaveAttribute('data-screen', firstKey)
      await page.keyboard.press('Backspace')
      await expect(shell).toHaveAttribute('data-mode', 'briefing')
    }
    if (code === 'Y') {
      await page.locator('#tf-start-btn').click()
      await expect(shell).toHaveAttribute('data-mode', 'question')
    } else {
      await page.locator('#tf-scope-alt-btn').click()
      const target = code === 'N' ? '#tf-scope-out-btn' : '#tf-scope-unsure-btn'
      await page.locator(target).click()
      await expect(page.locator('#S01-scope-guide')).toBeVisible()
    }
    return
  }

  await ensureSurveyStarted(page)
  const targetMap: Record<string, string> = {
    P01: 'P01', P03: 'P03', C01: 'C01', A01: 'A01', N01: 'N01',
  }
  if (qId in targetMap) {
    const screen = CHECKLIST_TARGET[qId]
    await gotoSurveyScreen(page, screen)
    if (screen === 'CHK_DATA') {
      if (qId === 'P01') {
        if (code === 'N') await setChecklistItems(page, ['none'], true)
        else if (code === 'U') await setChecklistItems(page, ['unsure'], true)
        else {
          const cur = await page.locator('.tf-choices .tf-choice[aria-pressed="true"]').evaluateAll(els =>
            els.map(e => (e as HTMLElement).dataset.choiceId ?? ''),
          )
          const sens = cur.filter(id => id.startsWith('sens_'))
          await setChecklistItems(page, ['basic_contact', ...sens], true)
        }
      } else {
        if (code === 'Y') {
          const cur = await page.locator('.tf-choices .tf-choice[aria-pressed="true"]').evaluateAll(els =>
            els.map(e => (e as HTMLElement).dataset.choiceId ?? ''),
          )
          const basics = cur.filter(id => id.startsWith('basic_'))
          await setChecklistItems(page, [...(basics.length ? basics : ['basic_contact']), 'sens_health'], true)
        } else {
          const cur = await page.locator('.tf-choices .tf-choice[aria-pressed="true"]').evaluateAll(els =>
            els.map(e => (e as HTMLElement).dataset.choiceId ?? ''),
          )
          const basics = cur.filter(id => id.startsWith('basic_'))
          await setChecklistItems(page, basics.length ? basics : ['basic_contact'], true)
        }
      }
    } else if (screen === 'CHK_CLOUD') {
      await setChecklistItems(page, code === 'Y' ? ['cloud_office'] : code === 'N' ? ['none'] : ['unsure'], true)
    } else if (screen === 'CHK_AI') {
      await setChecklistItems(page, code === 'Y' ? ['ai_paste'] : code === 'N' ? ['none'] : ['unsure'], true)
    } else {
      await setChecklistItems(page, code === 'Y' ? ['web_portal'] : code === 'N' ? ['none'] : ['unsure'], true)
    }
    return
  }

  await gotoSurveyScreen(page, qId)
  const prev = await currentScreen(page)
  const btn = page.locator(`.tf-choices .tf-choice[data-code="${code}"]`)
  await expect(btn).toBeVisible()
  await scrollCenterAndClick(btn)
  if (qId === 'S02' && code === 'Y') return
  if (await page.locator('#tf-branch-confirm').count()) return
  await waitAutoAdvanceOrPaused(page, prev)
}

async function completeSurvey(
  page: Page,
  answers: Record<string, string>,
  _flow: FlowKind = 'CONTENT',
): Promise<'REPORT' | 'OUT' | 'UNSURE'> {
  await page.locator('#start').click()
  await page.locator('.tf-shell').waitFor({ state: 'visible' })

  while (true) {
    if (await page.locator('h1', { hasText: 'Kết quả tự rà soát' }).count()) {
      return 'REPORT'
    }
    if (await page.locator('h1.step-title', { hasText: 'Xem lại & sửa câu trả lời' }).count()) {
      const viewBtn = page.getByRole('button', { name: 'Quay lại kết quả' }).first()
      await expect(viewBtn).toBeEnabled()
      await viewBtn.click()
      await expect(page.locator('h1', { hasText: 'Kết quả tự rà soát' })).toBeVisible()
      return 'REPORT'
    }
    const shell = page.locator('.tf-shell')
    await shell.waitFor({ state: 'visible' })
    const mode = await shell.getAttribute('data-mode')
    if (mode === 'briefing') {
      if (answers.S01 === 'N') {
        await page.locator('#tf-scope-alt-btn').click()
        await page.locator('#tf-scope-out-btn').click()
        await expect(page.locator('#S01-scope-guide')).toContainText('Ngoài phạm vi')
        return 'OUT'
      }
      if (answers.S01 === 'U') {
        await page.locator('#tf-scope-alt-btn').click()
        await page.locator('#tf-scope-unsure-btn').click()
        await expect(page.locator('#S01-scope-guide')).toContainText('Chưa rõ phạm vi')
        return 'UNSURE'
      }
      await page.locator('#tf-start-btn').click()
      await expect(shell).toHaveAttribute('data-mode', 'question')
      continue
    }
    if (mode === 'roadmap') {
      await page.locator('#sheet-next-btn').click()
      await expect(shell).toHaveAttribute('data-mode', 'question')
      continue
    }
    const screen = await shell.getAttribute('data-screen')
    if (!screen) throw new Error('Missing survey screen key')
    if (screen.startsWith('CHK_')) {
      await setChecklistItems(page, desiredChecklistItems(screen, answers), true)
      continue
    }
    const code = answers[screen]
    if (!code) {
      // Not part of this case's applicable answers: advance without selecting.
      const next = page.locator('#sheet-next-btn')
      if (await next.isEnabled()) await next.click()
      else {
        // Navigate to next visible screen via TOC to avoid deadlock.
        await page.locator('#tf-toc-btn').click()
        const logos = page.locator('.tf-drawer-q')
        const n = await logos.count()
        const curIdx = await logos.evaluateAll((els, key) => els.findIndex(e => (e as HTMLElement).dataset.screenKey === key), screen)
        if (curIdx >= 0 && curIdx + 1 < n) await logos.nth(curIdx + 1).click()
        else throw new Error(`No answer for visible question ${screen}`)
      }
      continue
    }
    const btn = page.locator(`.tf-choices .tf-choice[data-code="${code}"]`)
    if (!(await btn.count())) {
      // Locked/unavailable option path: use unlock if present.
      const unlock = page.locator(`[data-unlock-option="${screen}:${code}"]`)
      if (await unlock.count()) await unlock.click()
      else throw new Error(`Option ${screen}=${code} unavailable`)
    } else {
      await btn.click()
    }
    if (await page.locator('#tf-branch-confirm').count()) {
      await page.locator('#tf-branch-confirm').click()
    }
    if (screen === 'S02' && code === 'Y') {
      const next = page.locator('#sheet-next-btn')
      await expect(next).toBeEnabled()
      await next.click()
      continue
    }
    await waitAutoAdvanceOrPaused(page, screen)
    const stillHere = (await page.locator('.tf-shell').count()) > 0
      && (await page.locator('.tf-shell').getAttribute('data-screen')) === screen
    if (stillHere) {
      const next = page.locator('#sheet-next-btn')
      await expect(next).toBeEnabled()
      await next.click()
    }
  }
}

async function assertReportMatchesCase(page: Page, coreCase: CoreCase) {
  const { expected } = coreCase
  expect(expected.mode).toBe('REPORT')

  await page.locator('[data-filter-chip="ALL"]').click()

  const cards = page.locator('details.rule-card')
  await expect(cards).toHaveCount(44)

  for (const hiddenAi of ['AI03', 'AI04', 'AI05', 'AI06', 'AI07']) {
    await expect(page.locator(`details.rule-card[data-rule="${hiddenAi}"]`)).toHaveCount(0)
  }

  for (const st of STATUSES) {
    const expectedCount = expected.counts?.[st] ?? 0
    await expect(page.locator(`.count-card.${st} .count-card-val`)).toHaveText(String(expectedCount))
  }

  const firstThree = expected.firstThree ?? []
  const priorityCards = page.locator('.priority-card')
  await expect(priorityCards).toHaveCount(firstThree.length)
  for (let i = 0; i < firstThree.length; i++) {
    await expect(priorityCards.nth(i)).toHaveAttribute('data-priority-rule', firstThree[i])
  }

  const byRule = expected.byRule ?? {}
  for (const [ruleId, expectedStatus] of Object.entries(byRule)) {
    const card = page.locator(`details.rule-card[data-rule="${ruleId}"]`)
    await expect(card).toHaveAttribute('data-status', expectedStatus)
  }

  const sanctionSet = new Set(expected.sanctionRefs ?? [])
  const sanctionRules = await page.locator('details.rule-card').evaluateAll(els =>
    els
      .filter(el => Array.from(el.querySelectorAll('.rule-section h3')).some(h => h.textContent === 'Điều khoản xử phạt tham khảo'))
      .map(el => (el as HTMLElement).dataset.rule ?? ''),
  )
  expect(new Set(sanctionRules)).toEqual(sanctionSet)
}

test('static dist headers, production metadata, CSP connect-src block, and production build boot', async ({ page, browser }) => {
  const guard = attachErrorGuards(page)
  const expectedHeaders = readExpectedHeaders()
  const response = await gotoHome(page)

  const actualHeaders = response.headers()
  for (const [key, val] of Object.entries(expectedHeaders)) {
    expect(actualHeaders[key]).toBe(val)
  }

  await expect(page.locator('.cobrand-header')).toContainText('Qoreveil')
  await expect(page.locator('.cobrand-header')).toContainText('Luật Tân Sơn')
  await expect(page.locator('#version')).toContainText('vn-2026.12.18')
  await expect(page.locator('header.site-header')).not.toContainText('Bản thử nội bộ')

  // Verify CSP connect-src 'none' blocks same-origin and cross-origin fetch()
  const cspProbe = await page.evaluate(async () => {
    const violations: string[] = []
    const onViolation = (e: SecurityPolicyViolationEvent) => {
      violations.push(e.violatedDirective || e.effectiveDirective)
    }
    document.addEventListener('securitypolicyviolation', onViolation)

    const results: boolean[] = []
    for (const url of ['/index.html', 'https://example.com/ping']) {
      try {
        await fetch(url)
        results.push(false)
      } catch {
        results.push(true)
      }
    }
    await new Promise(r => setTimeout(r, 50))
    document.removeEventListener('securitypolicyviolation', onViolation)
    return { results, violations }
  })
  expect(cspProbe.results).toEqual([true, true])
  expect(cspProbe.violations.some(v => v.startsWith('connect-src'))).toBe(true)

  // Clear intentional console error from CSP probe before checking production build
  guard.errors.length = 0

  // Verify approved default production build boots cleanly with strict CSP
  const tmpOutDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tuanthuso-prod-'))
  let prodServer: http.Server | null = null
  try {
    execFileSync('npx', ['vite', 'build', '--mode', 'core', '--outDir', tmpOutDir], {
      cwd: REPO_ROOT,
      stdio: 'pipe',
    })

    prodServer = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0])
      const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '')
      const target = path.resolve(tmpOutDir, rel)
      if (!fs.existsSync(target) || fs.statSync(target).isDirectory()) {
        res.writeHead(404)
        res.end('Not found')
        return
      }
      const ext = path.extname(target).toLowerCase()
      const mime = ext === '.html'
        ? 'text/html; charset=utf-8'
        : ext === '.js'
          ? 'application/javascript; charset=utf-8'
          : ext === '.css'
            ? 'text/css; charset=utf-8'
            : ext === '.woff2'
              ? 'font/woff2'
              : 'application/octet-stream'
      res.writeHead(200, {
        'Content-Type': mime,
        'Content-Security-Policy': expectedHeaders['content-security-policy'],
      })
      fs.createReadStream(target).pipe(res)
    })

    await new Promise<void>(resolve => {
      prodServer!.listen(0, '127.0.0.1', () => resolve())
    })
    const addr = prodServer.address()
    if (!addr || typeof addr === 'string') throw new Error('Failed to bind temp prod server')
    const prodUrl = `http://127.0.0.1:${addr.port}/`

    const prodPage = await browser.newPage()
    const prodGuard = attachErrorGuards(prodPage)
    await prodPage.goto(prodUrl)
    await expect(prodPage.locator('#start')).toBeVisible()
    await expect(prodPage.locator('.cobrand-header')).toContainText('Qoreveil')
    expect(prodGuard.errors).toEqual([])
    await prodPage.close()
  } finally {
    if (prodServer) {
      await new Promise<void>(resolve => prodServer!.close(() => resolve()))
    }
    fs.rmSync(tmpOutDir, { recursive: true, force: true })
  }
})

test('core P0 flow T01 (ORG / LIVE, 44 criteria, A05-A12 hidden)', async ({ page }) => {
  const guard = attachErrorGuards(page)
  await gotoHome(page)
  const t01 = getCoreCase('T01')
  expect(await completeSurvey(page, t01.answers, 'CONTENT')).toBe('REPORT')
  await assertReportMatchesCase(page, t01)

  // Verify A05-A12 never appear when A01=Y (core profile)
  await page.getByRole('button', { name: 'Sửa câu trả lời' }).click()
  await expect(page.locator('h1.step-title')).toHaveText('Xem lại & sửa câu trả lời')
  for (const hiddenQ of ['A05', 'A06', 'A07', 'A08', 'A09', 'A10', 'A11', 'A12']) {
    await expect(page.locator(`.summary-q`, { hasText: hiddenQ })).toHaveCount(0)
  }
  expect(guard.errors).toEqual([])
})

test('core P0 flows T19, T31 (V1 conflict), T03 (OUT), T04 (UNSURE)', async ({ page }) => {
  const guard = attachErrorGuards(page)

  await gotoHome(page)
  const t19 = getCoreCase('T19')
  expect(await completeSurvey(page, t19.answers, 'OTHER')).toBe('REPORT')
  await assertReportMatchesCase(page, t19)

  await gotoHome(page)
  const t31 = getCoreCase('T31')
  expect(await completeSurvey(page, t31.answers)).toBe('REPORT')
  await assertReportMatchesCase(page, t31)

  await gotoHome(page)
  const t03 = getCoreCase('T03')
  expect(await completeSurvey(page, t03.answers)).toBe('OUT')
  await expect(page.locator('#S01-scope-guide')).toContainText('Ngoài phạm vi rà soát của công cụ này')
  await expect(page.locator('.state-card')).toHaveCount(0)
  await expect(page.locator('#tf-start-btn')).toBeEnabled()
  await expect(page.locator('#tf-start-btn')).toHaveText('Chọn lại "Có" để tiếp tục')
  await page.locator('#tf-start-btn').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-mode', 'question')
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-screen', 'S03')

  await gotoHome(page)
  const t04 = getCoreCase('T04')
  expect(await completeSurvey(page, t04.answers)).toBe('UNSURE')
  await expect(page.locator('#S01-scope-guide')).toContainText('Chưa rõ phạm vi áp dụng')
  await expect(page.locator('.state-card')).toHaveCount(0)
  await expect(page.locator('#tf-start-btn')).toBeEnabled()

  expect(guard.errors).toEqual([])
})

test('core P0 flows T30 (SC01 inline alert on S02, slim urgent bar on other screens) and T34 (43 UNKNOWN)', async ({ page }) => {
  const guard = attachErrorGuards(page)

  await gotoHome(page)
  const t30 = getCoreCase('T30')
  await page.locator('#start').click()
  await selectQuestionOption(page, 'S01', 'Y')
  await selectQuestionOption(page, 'S02', 'Y')
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-screen', 'S02')
  await expect(page.locator('#S02-urgent')).toBeVisible()
  await expect(page.locator('.tf-urgent-bar')).toHaveCount(0)
  await expect(page.locator('#urgent')).toBeHidden()

  // Moving off S02 shows the slim urgent reminder bar inside Focus Canvas
  await selectQuestionOption(page, 'S03', 'ORG')
  await expect(page.locator('.tf-urgent-bar')).toBeVisible()
  await expect(page.locator('.tf-urgent-bar')).toContainText('Sự cố khẩn: xử lý ngay, không chờ hoàn tất khảo sát.')
  await page.locator('.tf-urgent-bar button').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-screen', 'S02')

  await gotoHome(page)
  expect(await completeSurvey(page, t30.answers)).toBe('REPORT')
  await assertReportMatchesCase(page, t30)
  await expect(page.locator('[data-section="overview"] .warning-card h2')).toContainText('Cảnh báo sự cố khẩn cần xử lý ngay')
  await expect(page.locator('[data-section="overview"] .warning-card .rule-ref-code')).toContainText('SC01')

  // T34 (43 UNKNOWN, firstThree SC01, AI01, AI02)
  await gotoHome(page)
  const t34 = getCoreCase('T34')
  expect(await completeSurvey(page, t34.answers)).toBe('REPORT')
  await assertReportMatchesCase(page, t34)

  expect(guard.errors).toEqual([])
})

test('core P0 1.3 cases T101 (PRE_BETA) and T102 (LIVE with sanctions)', async ({ page }) => {
  const guard = attachErrorGuards(page)

  await gotoHome(page)
  const t101 = getCoreCase('T101')
  expect(await completeSurvey(page, t101.answers, 'CONTENT')).toBe('REPORT')
  await assertReportMatchesCase(page, t101)
  await expect(page.locator('.res-overview .page-facts')).toContainText('Đang chuẩn bị ra mắt')
  await page.locator('.lawyer-card').getByRole('button', { name: 'Xem hồ sơ vận hành' }).click()
  await expect(page.locator('.d1-drawer .context-callout.is-caution')).toBeVisible()
  await page.keyboard.press('Escape')

  await gotoHome(page)
  const t102 = getCoreCase('T102')
  expect(await completeSurvey(page, t102.answers, 'CONTENT')).toBe('REPORT')
  await assertReportMatchesCase(page, t102)
  await expect(page.locator('.res-overview .page-facts')).toContainText('Đang hoạt động')

  expect(guard.errors).toEqual([])
})

test('core P0 1.4 cases T108 (V1 eliminated -> REPORT) and T116 (S04=U trace)', async ({ page }) => {
  const guard = attachErrorGuards(page)

  await gotoHome(page)
  const t108 = getCoreCase('T108')
  expect(await completeSurvey(page, t108.answers)).toBe('REPORT')
  await assertReportMatchesCase(page, t108)

  await gotoHome(page)
  const t116 = getCoreCase('T116')
  expect(await completeSurvey(page, t116.answers)).toBe('REPORT')
  await assertReportMatchesCase(page, t116)
  await page.locator('.d1-unknown-banner button').click()
  const s04UnknownCard = page.locator('.d1-drawer .unknown-card', {
    hasText: 'Đơn vị hiện đang ở giai đoạn hoạt động nào?',
  })
  await expect(s04UnknownCard).toContainText('Đánh giá tuân thủ hằng năm khi AI xử lý dữ liệu cá nhân')
  await expect(s04UnknownCard).toContainText('Nhật ký phục vụ điều tra, xử lý vi phạm')
  await page.keyboard.press('Escape')

  expect(guard.errors).toEqual([])
})

test('QA03: changing X06 to U invalidates stale report and removes XB01 sanction ref', async ({ page }) => {
  const guard = attachErrorGuards(page)
  await gotoHome(page)
  const t01 = getCoreCase('T01')
  expect(await completeSurvey(page, t01.answers)).toBe('REPORT')
  await assertReportMatchesCase(page, t01)

  const xb01Card = page.locator('details.rule-card[data-rule="XB01"]')
  await expect(xb01Card).toHaveAttribute('data-status', 'GAP')
  await xb01Card.locator('summary.rule-summary').click()
  await xb01Card.locator('summary', { hasText: 'Chỉnh câu trả lời liên quan' }).click()
  await xb01Card.locator('button[data-question-id="X06"]').click()

  // Stale report is immediately discarded and Focus Canvas opens X06 with return context
  await expect(page.locator('h1', { hasText: 'Kết quả tự rà soát' })).toHaveCount(0)
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-screen', 'X06')
  await expect(page.locator('#sheet-return-results-btn')).toBeVisible()

  await selectQuestionOption(page, 'X06', 'U')
  await page.locator('#sheet-return-results-btn').click()
  await expect(page.locator('h1', { hasText: 'Kết quả tự rà soát' })).toBeVisible()
  await page.locator('[data-filter-chip="ALL"]').click()

  await expect(page.locator('details.rule-card')).toHaveCount(44)
  await expect(page.locator('details.rule-card[data-rule="XB01"]')).toHaveAttribute('data-status', 'UNKNOWN')
  await expect(page.locator('details.rule-card[data-rule="HS05"]')).toHaveAttribute('data-status', 'NA')
  await expect(page.locator('details.rule-card[data-rule="XB01"] h3', { hasText: 'Điều khoản xử phạt tham khảo' })).toHaveCount(0)
  await expect(page.locator('.d1-unknown-banner')).toBeVisible()
  await page.locator('.d1-unknown-banner button').click()
  await expect(page.locator('.d1-drawer .unknown-card').first()).toBeVisible()
  await page.keyboard.press('Escape')

  expect(guard.errors).toEqual([])
})

test('S03, S04, and parent-branch pruning clears hidden child answers cleanly', async ({ page }) => {
  const guard = attachErrorGuards(page)
  await gotoHome(page)
  await page.locator('#start').click()
  const t01 = getCoreCase('T01')
  await selectQuestionOption(page, 'S01', 'Y')

  // Establish branch answers across steps
  await selectQuestionOption(page, 'S03', t01.answers.S03!)
  await selectQuestionOption(page, 'S04', 'LIVE')
  await selectQuestionOption(page, 'S02', 'N')
  await selectQuestionOption(page, 'P01', 'Y')
  await selectQuestionOption(page, 'C01', 'Y')
  await selectQuestionOption(page, 'A01', 'Y')
  await selectQuestionOption(page, 'N01', 'Y')
  await selectQuestionOption(page, 'H01', 'Y')

  // Answer A13 + A14 so switching S04 LIVE -> PRE_BETA drops 2 answered screens (confirmation required)
  await selectQuestionOption(page, 'A13', 'DUE')
  await selectQuestionOption(page, 'A14', 'Y')
  await selectQuestionOption(page, 'C02', 'Y')
  await selectQuestionOption(page, 'E01', t01.answers.E01!)
  await selectQuestionOption(page, 'N02', 'Y')

  await selectQuestionOption(page, 'S04', 'PRE_BETA')
  await expect(page.locator('#tf-branch-confirm')).toBeVisible()
  await expect(page.locator('#tf-branch-confirm')).toContainText('Xác nhận bỏ 2 câu')
  const branchAlertText = await page.locator('.tf-alert.is-warning').innerText()
  expect(branchAlertText).toContain('Kỳ đánh giá hằng năm')
  expect(branchAlertText).toContain('Hoàn thành đánh giá năm')
  expect(branchAlertText).not.toMatch(/\b[A-Z]\d{2}\b/)
  await page.locator('#tf-branch-confirm').click()
  await expect(page.locator('#tf-branch-confirm')).toHaveCount(0)
  await expect(page.locator('#notice')).toBeEmpty()

  // AI chapter hidden with A01=N; cloud hidden with C01=N
  await selectQuestionOption(page, 'A01', 'N')
  await selectQuestionOption(page, 'C01', 'N')

  // Drawer shows hidden chapters and no A13/A14/C02 screens
  await page.locator('#tf-toc-btn').click()
  await expect(page.locator('.tf-drawer-chap.is-hidden-chap', { hasText: 'Trí tuệ nhân tạo' })).toBeVisible()
  await expect(page.locator('.tf-drawer-chap.is-hidden-chap', { hasText: 'Dịch vụ đám mây' })).toBeVisible()
  for (const hidden of ['A02', 'A13', 'A14', 'C02', 'C09']) {
    await expect(page.locator(`.tf-drawer-q[data-screen-key="${hidden}"]`)).toHaveCount(0)
  }
  await page.locator('#tf-drawer-close').click()

  // Re-enable branches: answers were cleared (no selected choices)
  await selectQuestionOption(page, 'C01', 'Y')
  await selectQuestionOption(page, 'A01', 'Y')
  await selectQuestionOption(page, 'S04', 'LIVE')
  await gotoSurveyScreen(page, 'C02')
  await expect(page.locator('.tf-choices .tf-choice.is-selected')).toHaveCount(0)
  await gotoSurveyScreen(page, 'A13')
  await expect(page.locator('.tf-choices .tf-choice.is-selected')).toHaveCount(0)

  // S03 ORG -> INDIV clears establishment-dependent answers (E01, N02)
  await selectQuestionOption(page, 'S03', 'ORG')
  await selectQuestionOption(page, 'S03', 'INDIV')
  if (await page.locator('#tf-branch-confirm').count()) await page.locator('#tf-branch-confirm').click()
  await selectQuestionOption(page, 'S03', 'ORG')
  await gotoSurveyScreen(page, 'E01')
  await expect(page.locator('.tf-choices .tf-choice.is-selected')).toHaveCount(0)
  await gotoSurveyScreen(page, 'N02')
  await expect(page.locator('.tf-choices .tf-choice.is-selected')).toHaveCount(0)

  expect(guard.errors).toEqual([])
})

test('zero network requests after HOME, scoped sessionStorage persistence, restore on pagehide/pageshow, and full reset', async ({ page, baseURL }) => {
  const guard = attachErrorGuards(page)
  await gotoHome(page)
  const expectedBase = baseURL ?? 'http://127.0.0.1:4179'
  await assertCleanStorageAndUrl(page, expectedBase)

  const requestsAfterHome: string[] = []
  const onRequest = (req: Request) => {
    const url = req.url()
    if (!url.startsWith('blob:') && !url.startsWith('data:')) {
      requestsAfterHome.push(`${req.method()} ${url}`)
    }
  }
  page.on('request', onRequest)

  const t01 = getCoreCase('T01')
  expect(await completeSurvey(page, t01.answers)).toBe('REPORT')
  await assertCleanStorageAndUrl(page, expectedBase, '/', { allowSession: true })
  const persistedReport = await page.evaluate(() => {
    const raw = window.sessionStorage.getItem('tuanthuso.session.v1')
    return raw ? JSON.parse(raw) as Record<string, unknown> : null
  })
  expect(persistedReport).toMatchObject({ version: 1, viewKind: 'REPORT' })
  expect(typeof persistedReport?.startedAt).toBe('number')
  expect(Object.keys((persistedReport?.answers ?? {}) as Record<string, unknown>).length).toBeGreaterThan(0)

  // Visit all 4 unified info pages while preserving session, then return
  for (const pageId of ['scope', 'privacy', 'about', 'contact'] as const) {
    await page.locator(`footer [data-page="${pageId}"]`).click()
    await assertCleanStorageAndUrl(page, expectedBase, `/${pageId}`, { allowSession: true })
  }
  // bfcache restore on an info route keeps the info page and paused session bar
  await page.evaluate(() => {
    window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }))
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))
  })
  await expect(page.locator('h1', { hasText: 'Liên hệ & Góp ý' })).toBeVisible()
  await expect(page.locator('#session-bar')).toBeVisible()
  await expect(page.locator('#session-return')).toContainText('Quay lại kết quả')
  await page.locator('#session-return').click()
  await expect(page.locator('h1', { hasText: 'Kết quả tự rà soát' })).toBeVisible()

  // Export PDF offline
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Xuất PDF A4' }).click(),
  ])
  const dlPath = await download.path()
  expect(dlPath).toBeTruthy()
  await assertCleanStorageAndUrl(page, expectedBase, '/', { allowSession: true })
  expect(requestsAfterHome).toEqual([])

  // Simulate pagehide + bfcache pageshow (persisted=true): sessionStorage restores report
  await page.evaluate(() => {
    window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }))
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))
  })
  await expect(page.locator('h1', { hasText: 'Kết quả tự rà soát' })).toBeVisible()
  await assertCleanStorageAndUrl(page, expectedBase, '/', { allowSession: true })

  // Explicit reset clears both RAM and sessionStorage
  await page.getByRole('button', { name: 'Làm khảo sát mới' }).first().click()
  await expect(page.locator('#start')).toBeVisible()
  await expect(page.locator('#session-bar')).toBeHidden()
  await assertCleanStorageAndUrl(page, expectedBase)

  // Verify starting a fresh survey opens Briefing with zero preserved answers
  await page.locator('#start').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-mode', 'briefing')
  await page.locator('#tf-start-btn').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-screen', 'S03')
  await expect(page.locator('.tf-choices .tf-choice.is-selected')).toHaveCount(0)

  page.off('request', onRequest)
  expect(guard.errors).toEqual([])
})

test('sessionStorage double-click start-new keeps reset confirm bar and preserves paused session', async ({ page }) => {
  const guard = attachErrorGuards(page)
  await gotoHome(page)
  await page.locator('#start').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-mode', 'briefing')
  await page.locator('#tf-start-btn').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-mode', 'question')
  await page.locator('.tf-choices .tf-choice[data-code="ORG"]').click()
  await expect(page.locator('.tf-choice[data-code="ORG"]')).toHaveAttribute('aria-checked', 'true')
  await page.locator('#tf-pause-btn').click()
  await expect(page.locator('#start')).toBeVisible()

  const before = await page.evaluate(() => {
    const raw = window.sessionStorage.getItem('tuanthuso.session.v1')
    return raw ? JSON.parse(raw) as { startedAt: number; answers: Record<string, string> } : null
  })
  expect(before?.answers.S03).toBe('ORG')

  await page.locator('#start').dblclick()
  const bar = page.locator('.reset-confirm-bar')
  await expect(bar).toHaveCount(1)
  await expect(page.locator('.tf-shell')).toHaveCount(0)
  await page.locator('#start').click()
  await expect(bar).toHaveCount(1)
  await expect(bar.locator('.reset-confirm-cancel')).toBeFocused()
  await expect(page.locator('.tf-shell')).toHaveCount(0)

  const after = await page.evaluate(() => {
    const raw = window.sessionStorage.getItem('tuanthuso.session.v1')
    return raw ? JSON.parse(raw) as { startedAt: number; answers: Record<string, string> } : null
  })
  expect(after?.startedAt).toBe(before?.startedAt)
  expect(after?.answers.S03).toBe('ORG')

  await bar.locator('.reset-confirm-ok').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-mode', 'briefing')
  await expect.poll(() => page.evaluate(() => window.sessionStorage.getItem('tuanthuso.session.v1'))).toBeNull()
  expect(guard.errors).toEqual([])
})

test('sessionStorage clock rollback after reload fails closed and clears storage', async ({ page }) => {
  const guard = attachErrorGuards(page)
  await gotoHome(page)
  await page.locator('#start').click()
  await page.locator('#tf-start-btn').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-mode', 'question')
  await page.locator('.tf-choices .tf-choice[data-code="ORG"]').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-screen', 'S03')

  await page.reload()
  await expect(page.locator('.tf-shell')).toBeVisible()
  await expect(page.locator('.tf-choice[data-code="ORG"]')).toHaveAttribute('aria-checked', 'true')

  await page.evaluate(() => {
    const realNow = Date.now.bind(Date)
    Date.now = () => realNow() - 10 * 60_000
    window.dispatchEvent(new Event('focus'))
  })
  await expect(page.locator('h1', { hasText: 'Thời gian phiên không hợp lệ' })).toBeVisible()
  expect(await page.evaluate(() => window.sessionStorage.getItem('tuanthuso.session.v1'))).toBeNull()
  await expect(page.locator('#session-bar')).toBeHidden()
  expect(guard.errors).toEqual([])
})

test('sessionStorage clock rollback before reload fails closed and clears storage', async ({ page }) => {
  const guard = attachErrorGuards(page)
  await gotoHome(page)
  await page.locator('#start').click()
  await page.locator('#tf-start-btn').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-mode', 'question')
  await page.locator('.tf-choices .tf-choice[data-code="ORG"]').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-screen', 'S03')

  const rolledBackOffsetMs = await page.evaluate(() => {
    const key = 'tuanthuso.session.v1'
    const raw = window.sessionStorage.getItem(key)
    if (!raw) throw new Error('Missing persisted session')
    const rec = JSON.parse(raw) as { startedAt: number; lastSeenAt: number }
    const now = Date.now()
    rec.startedAt = now - 120_000
    rec.lastSeenAt = now - 30_000
    window.sessionStorage.setItem(key, JSON.stringify(rec))
    return 60_000
  })
  await page.addInitScript(({ offsetMs }) => {
    const realNow = Date.now.bind(Date)
    Date.now = () => realNow() - offsetMs
  }, { offsetMs: rolledBackOffsetMs })
  await page.reload()

  await expect(page.locator('h1', { hasText: 'Thời gian phiên không hợp lệ' })).toBeVisible()
  expect(await page.evaluate(() => window.sessionStorage.getItem('tuanthuso.session.v1'))).toBeNull()
  await expect(page.locator('#session-bar')).toBeHidden()
  expect(guard.errors).toEqual([])
})

test('sessionStorage lastSeenAt persists on focus, visibilitychange, and pagehide to block rollback', async ({ page }) => {
  const guard = attachErrorGuards(page)
  await gotoHome(page)
  await page.locator('#start').click()
  await page.locator('#tf-start-btn').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-mode', 'question')
  await page.locator('.tf-choices .tf-choice[data-code="ORG"]').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-screen', 'S03')

  const readLastSeenAt = () => page.evaluate(() => {
    const raw = window.sessionStorage.getItem('tuanthuso.session.v1')
    return raw ? (JSON.parse(raw) as { lastSeenAt: number }).lastSeenAt : null
  })
  const base = await readLastSeenAt()
  expect(typeof base).toBe('number')
  const persistAt = async (targetNow: number, target: 'focus' | 'visibility' | 'pagehide') => {
    await page.evaluate(({ targetNow, target }) => {
      const realNow = Date.now.bind(Date)
      Date.now = () => targetNow
      try {
        if (target === 'focus') {
          window.dispatchEvent(new Event('focus'))
        } else if (target === 'visibility') {
          document.dispatchEvent(new Event('visibilitychange'))
        } else {
          window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }))
        }
      } finally {
        Date.now = realNow
      }
    }, { targetNow, target })
    return readLastSeenAt()
  }

  const focusedAt = base! + 5 * 60_000
  expect(await persistAt(focusedAt, 'focus')).toBeGreaterThanOrEqual(focusedAt)
  const visibleAt = base! + 6 * 60_000
  expect(await persistAt(visibleAt, 'visibility')).toBeGreaterThanOrEqual(visibleAt)
  const hiddenAt = base! + 7 * 60_000
  expect(await persistAt(hiddenAt, 'pagehide')).toBeGreaterThanOrEqual(hiddenAt)

  // Roll the wall clock back between the initial and last persisted timestamps.
  await page.addInitScript(({ now }) => {
    Date.now = () => now
  }, { now: base! + 60_000 })
  await page.reload()
  await expect(page.locator('h1', { hasText: 'Thời gian phiên không hợp lệ' })).toBeVisible()
  expect(await page.evaluate(() => window.sessionStorage.getItem('tuanthuso.session.v1'))).toBeNull()
  await expect(page.locator('#session-bar')).toBeHidden()
  expect(guard.errors).toEqual([])
})

test('refresh while paused keeps the current home/info page and restores the paused session', async ({ page, baseURL }) => {
  const guard = attachErrorGuards(page)
  const base = baseURL ?? 'http://127.0.0.1:4179'
  await gotoHome(page)
  await page.locator('#start').click()
  await page.locator('#tf-start-btn').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-mode', 'question')
  await page.locator('.tf-choices .tf-choice[data-code="ORG"]').click()
  await expect(page.locator('.tf-choice[data-code="ORG"]')).toHaveAttribute('aria-checked', 'true')
  await page.locator('#tf-pause-btn').click()
  await expect(page.locator('#start')).toBeVisible()
  expect(await page.evaluate(() => {
    const raw = window.sessionStorage.getItem('tuanthuso.session.v1')
    return raw ? JSON.parse(raw) as Record<string, unknown> : null
  })).toMatchObject({ version: 1, paused: true })

  // Refresh on HOME stays on HOME with the paused session bar.
  await page.reload()
  await expect(page.locator('#start')).toBeVisible()
  await expect(page.locator('.tf-shell')).toHaveCount(0)
  await expect(page.locator('body')).not.toHaveClass(/survey-focus-mode/)
  await expect(page.locator('#session-bar')).toBeVisible()
  await expect(page.locator('#session-return')).toContainText('Quay lại khảo sát')

  // Refresh on ABOUT stays on ABOUT with header/footer and paused session bar.
  await page.locator('header [data-page="about"]').click()
  await expect(page.locator('h1')).toHaveText('Giới thiệu & Minh bạch')
  expect(page.url()).toBe(`${base}/about`)
  await page.reload()
  await expect(page.locator('h1')).toHaveText('Giới thiệu & Minh bạch')
  await expect(page.locator('.tf-shell')).toHaveCount(0)
  await expect(page.locator('body')).not.toHaveClass(/survey-focus-mode/)
  await expect(page.locator('.site-header')).toBeVisible()
  await expect(page.locator('#session-bar')).toBeVisible()
  await expect(page.locator('#session-return')).toContainText('Quay lại khảo sát')

  // Refresh on PRIVACY also stays on PRIVACY with the paused session bar.
  await page.locator('header [data-page="privacy"]').click()
  await expect(page.locator('h1')).toHaveText('Quyền riêng tư')
  expect(page.url()).toBe(`${base}/privacy`)
  await page.reload()
  await expect(page.locator('h1')).toHaveText('Quyền riêng tư')
  await expect(page.locator('.tf-shell')).toHaveCount(0)
  await expect(page.locator('body')).not.toHaveClass(/survey-focus-mode/)
  await expect(page.locator('#session-bar')).toBeVisible()
  await expect(page.locator('#session-return')).toContainText('Quay lại khảo sát')

  // Resume from the session bar returns to survey with the saved answer intact.
  await page.locator('#session-return').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-mode', 'question')
  await gotoSurveyScreen(page, 'S03')
  await expect(page.locator('.tf-choice[data-code="ORG"]')).toHaveAttribute('aria-checked', 'true')
  expect(guard.errors).toEqual([])
})

test('overlapping ViewTransitions during rapid paused navigation do not raise page errors', async ({ page }) => {
  const guard = attachErrorGuards(page)
  await page.goto('/')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(page.locator('#start')).toBeVisible()
  await page.locator('#start').click()
  await page.locator('#tf-start-btn').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-mode', 'question')
  await page.locator('.tf-choices .tf-choice[data-code="ORG"]').click()
  await expect(page.locator('.tf-choice[data-code="ORG"]')).toHaveAttribute('aria-checked', 'true')

  // Start pause + two route transitions in the same task so transitions overlap.
  await page.evaluate(() => {
    document.querySelector<HTMLButtonElement>('#tf-pause-btn')!.click()
    document.querySelector<HTMLButtonElement>('header [data-page="about"]')!.click()
    document.querySelector<HTMLButtonElement>('header [data-page="privacy"]')!.click()
  })
  await expect(page.locator('h1')).toHaveText('Quyền riêng tư')
  await expect(page.locator('#session-bar')).toBeVisible()
  await page.waitForTimeout(400)
  expect(guard.errors).toEqual([])
})

test('Loader has no fixed 980ms hold and stays dismissed across bfcache restore', async ({ page }) => {
  const guard = attachErrorGuards(page)
  await page.addInitScript(() => {
    const state = window as unknown as {
      __loaderTimes: { loading?: number; ready?: number }
      __bfcacheCycle?: boolean
    }
    state.__loaderTimes = {}
    new MutationObserver(() => {
      const body = document.body
      if (!body) return
      if (state.__loaderTimes.loading === undefined && body.classList.contains('is-loading')) {
        state.__loaderTimes.loading = performance.now()
      }
      if (state.__loaderTimes.ready === undefined && body.classList.contains('app-ready')) {
        state.__loaderTimes.ready = performance.now()
        if (!state.__bfcacheCycle) {
          state.__bfcacheCycle = true
          window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }))
          window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))
        }
      }
    }).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] })
  })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await expect(page.locator('#start')).toBeVisible()
  await expect(page.locator('body')).toHaveClass(/app-ready/)
  await expect(page.locator('#app-loader')).toHaveCount(0)
  await expect(page.locator('body')).not.toHaveClass(/is-loading/)
  const times = await page.evaluate(() => {
    return (window as unknown as { __loaderTimes: { loading?: number; ready?: number } }).__loaderTimes
  })
  expect(times.loading).toBeGreaterThan(0)
  expect(times.ready).toBeGreaterThan(0)
  expect(times.ready! - times.loading!).toBeLessThan(700)
  expect(guard.errors).toEqual([])
})

test('PR #8 mobile touch targets: brand, trust link, and reset-confirm callout stay 44px', async ({ page }) => {
  const guard = attachErrorGuards(page)
  await page.setViewportSize({ width: 390, height: 844 })
  await gotoHome(page)

  const assertTarget = async (locator: Locator, label: string) => {
    const box = await locator.boundingBox()
    expect(box, label).not.toBeNull()
    expect(box!.width, `${label} width`).toBeGreaterThanOrEqual(44)
    expect(box!.height, `${label} height`).toBeGreaterThanOrEqual(44)
  }

  await assertTarget(page.locator('#brand-home'), 'brand home')
  await assertTarget(page.locator('.d1a-trust-link').first(), 'trust link')

  await page.locator('#start').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-mode', 'briefing')
  await page.locator('#tf-start-btn').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-screen', 'S03')
  await page.locator('.tf-choice[data-code="ORG"]').click()
  await expect(page.locator('.tf-choice[data-code="ORG"]')).toHaveAttribute('aria-checked', 'true')
  await page.locator('#tf-pause-btn').click()
  await expect(page.locator('#start')).toBeVisible()
  await page.locator('#start').click()

  const bar = page.locator('.reset-confirm-bar')
  await expect(bar).toBeVisible()
  await assertTarget(bar.locator('.reset-confirm-close'), 'reset close')
  await assertTarget(bar.locator('.reset-confirm-cancel'), 'reset cancel')
  await assertTarget(bar.locator('.reset-confirm-ok'), 'reset overwrite')
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
  expect(guard.errors).toEqual([])
})

test('ADR-005 Focus Canvas: Briefing, 4 Phiếu nhận diện mapping, smart auto-advance & TOC drawer', async ({ page }) => {
  const guard = attachErrorGuards(page)
  await gotoHome(page)
  await page.locator('#start').click()

  // Briefing replaces lone "Bước 1/1" state with 7-chapter map + duration + S01 confirmation
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-mode', 'briefing')
  await expect(page.locator('.tf-brief-item')).toHaveCount(7)
  await expect(page.locator('.tf-brief-facts')).toContainText('5–10 phút')
  await expect(page.locator('.tf-shell')).not.toContainText('Bước 1/1')
  await expect(page.locator('.form-workbench')).toBeVisible()
  await expect(page.locator('.progress-ruler')).toHaveCount(0)
  await expect(page.locator('.cloze-trigger')).toHaveCount(0)

  await page.locator('#tf-start-btn').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-mode', 'question')
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-screen', 'S03')
  await expect(page.locator('.tf-top-progress')).toHaveAttribute('role', 'progressbar')
  await expect(page.locator('#tf-question-title')).toContainText('Chủ thể nào')

  // Clean Focus Canvas: no keycaps, no Enter hint, no shortcut footer text; ARIA keyboard selection + Enter still advances
  await expect(page.locator('.tf-keycap')).toHaveCount(0)
  await expect(page.locator('.tf-enter-hint')).toHaveCount(0)
  await expect(page.locator('.tf-foot-meta')).toHaveCount(0)
  const firstOpt = page.locator('.tf-choice[data-choice-key="A"]')
  await firstOpt.focus()
  await page.keyboard.press('Space')
  await expect(firstOpt).toHaveAttribute('aria-checked', 'true')
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-screen', 'S03')
  await page.keyboard.press('Enter')
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-screen', 'S04')
  await expect(page.locator('.tf-choices .tf-choice[data-code="ORG"]')).toHaveCount(0)

  // Pointer click auto-advances uniformly after ~300ms (+100ms exit) when reduced motion is not preferred
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  // Track persistent header DOM identity across screen transitions
  await page.evaluate(() => {
    const w = window as unknown as { __tfHdr?: Element | null; __tfProg?: Element | null }
    w.__tfHdr = document.querySelector('.tf-header')
    w.__tfProg = document.querySelector('.tf-top-progress')
  })
  const h1TopBefore = await page.locator('#tf-question-title').evaluate(el => Math.round(el.getBoundingClientRect().top))
  await expect(page.locator('.tf-choices.is-tri-row')).toHaveCount(0)
  await expect(page.locator('.tf-top-progress-tick.is-stage')).toHaveCount(1)
  await expect(page.locator('#tf-toc-btn .tf-toc-chap')).toContainText('Bối cảnh')
  await expect(page.locator('#tf-toc-btn .tf-toc-count')).toContainText('2/')

  await selectQuestionOption(page, 'S04', 'LIVE')
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-screen', 'S02')
  // Persistent header & progress bar remain the exact same DOM nodes
  const persisted = await page.evaluate(() => {
    const w = window as unknown as { __tfHdr?: Element | null; __tfProg?: Element | null }
    return {
      hdr: w.__tfHdr === document.querySelector('.tf-header'),
      prog: w.__tfProg === document.querySelector('.tf-top-progress'),
    }
  })
  expect(persisted).toEqual({ hdr: true, prog: true })

  await page.locator('.tf-choices .tf-choice[data-code="N"]').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-screen', 'CHK_DATA')
  await expect(page.locator('.tf-q-num-badge')).toBeVisible()
  // Top-anchored horizon remains stable between short 3-option and tall 8-option checklist
  const h1TopChecklist = await page.locator('#tf-question-title').evaluate(el => Math.round(el.getBoundingClientRect().top))
  expect(Math.abs(h1TopChecklist - h1TopBefore)).toBeLessThanOrEqual(2)

  // Phiếu nhận diện thực tế highlights long-form choices and summarizes in plain Vietnamese
  await expect(page.locator('.tf-stage-pane:not(.is-ghost) .tf-mapping-strip')).toContainText('Chọn ít nhất 1 mục')
  await page.locator('.tf-choice[data-choice-id="basic_contact"]').click()
  await expect(page.locator('.tf-choice[data-choice-id="basic_contact"]')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.tf-stage-pane:not(.is-ghost) .tf-mapping-strip')).toContainText('Ghi nhận tự khai: Có dữ liệu cá nhân cơ bản, chưa ghi nhận dữ liệu nhạy cảm.')
  await expect(page.locator('#sheet-next-btn')).toBeEnabled()

  // Deselecting all items clears the derived Lean answers and disables confirmation
  await page.locator('.tf-choice[data-choice-id="basic_contact"]').click()
  await expect(page.locator('.tf-stage-pane:not(.is-ghost) .tf-mapping-strip')).toContainText('Chọn ít nhất 1 mục')
  await expect(page.locator('#sheet-next-btn')).toBeDisabled()
  await page.locator('.tf-choice[data-choice-id="basic_contact"]').click()
  await expect(page.locator('#sheet-next-btn')).toBeEnabled()

  await page.locator('#sheet-next-btn').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-screen', 'CHK_CLOUD')
  await page.locator('.tf-choice[data-choice-id="cloud_office"]').click()
  await expect(page.locator('.tf-stage-pane:not(.is-ghost) .tf-mapping-strip')).toContainText('Ghi nhận tự khai: Có dùng dịch vụ đám mây')
  await page.locator('#sheet-next-btn').click()

  await expect(page.locator('.tf-shell')).toHaveAttribute('data-screen', 'CHK_AI')
  await page.locator('.tf-choice[data-choice-id="ai_paste"]').click()
  await expect(page.locator('.tf-stage-pane:not(.is-ghost) .tf-mapping-strip')).toContainText('Ghi nhận tự khai: Có dùng AI xử lý dữ liệu thật')
  await page.locator('#sheet-next-btn').click()

  await expect(page.locator('.tf-shell')).toHaveAttribute('data-screen', 'CHK_ONLINE')
  await page.locator('.tf-choice[data-choice-id="web_portal"]').click()
  await expect(page.locator('.tf-stage-pane:not(.is-ghost) .tf-mapping-strip')).toContainText('Ghi nhận tự khai: Có cung cấp dịch vụ trực tuyến tại Việt Nam.')
  await page.locator('#sheet-next-btn').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-screen', 'H01')
  // Completing H01 (last Stage 1 screen) enters single Roadmap screen with no eyebrow
  await page.locator('.tf-choices .tf-choice[data-code="N"]').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-mode', 'roadmap')
  await expect(page.locator('.tf-eyebrow')).toHaveCount(0)
  await expect(page.locator('.tf-roadmap-item').first()).toBeVisible()
  await page.locator('#sheet-next-btn').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-mode', 'question')

  // TOC drawer opens on demand, shows all 7 active chapters and creates Guided Detour when jumping back
  const beforeJumpScreen = await page.locator('.tf-shell').getAttribute('data-screen')
  await page.locator('#tf-toc-btn').click()
  await expect(page.locator('#tf-topic-drawer')).toBeVisible()
  await expect(page.locator('.tf-drawer-chap.is-hidden-chap')).toHaveCount(0)
  await expect(page.locator('#tf-drawer-close')).toBeFocused()
  await page.locator('.tf-drawer-q[data-screen-key="CHK_DATA"]').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-screen', 'CHK_DATA')
  await expect(page.locator('.tf-choice[data-choice-id="basic_contact"]')).toHaveAttribute('aria-pressed', 'true')
  // Guided Detour context bar offers direct return to the previous active screen
  await expect(page.locator('#sheet-return-detour-btn')).toBeVisible()
  await page.locator('#sheet-return-detour-btn').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-screen', beforeJumpScreen!)

  // Jump back to CHK_DATA to verify explain panel opens in place with grid 0fr->1fr and legal basis
  await page.locator('#tf-toc-btn').click()
  await page.locator('.tf-drawer-q[data-screen-key="CHK_DATA"]').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-screen', 'CHK_DATA')
  await page.locator('#tf-explain-toggle').click()
  await expect(page.locator('#tf-explain-wrap')).toHaveClass(/is-open/)
  await expect(page.locator('#tf-explain-panel')).toContainText('Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15')

  expect(guard.errors).toEqual([])
})

test('ADR-005 Focus Canvas review fixes: icons, selected hover, sticky footer, fixed drawer, 44px targets & in-flow notice', async ({ page }) => {
  const guard = attachErrorGuards(page)
  await page.setViewportSize({ width: 390, height: 844 })
  await gotoHome(page)
  await page.locator('#start').click()
  await expect(page.locator('.tf-brief-item')).toHaveCount(7)

  const assertIconSizes = async (label: string) => {
    const sizes = await page.locator('.ic').evaluateAll(els => els.map(el => {
      const r = el.getBoundingClientRect()
      return { w: r.width, h: r.height }
    }))
    expect(sizes.length, label).toBeGreaterThan(0)
    for (const s of sizes) {
      expect(s.w, `${label} icon width`).toBeGreaterThanOrEqual(12)
      expect(s.w, `${label} icon width`).toBeLessThanOrEqual(20)
      expect(s.h, `${label} icon height`).toBeGreaterThanOrEqual(12)
      expect(s.h, `${label} icon height`).toBeLessThanOrEqual(20)
    }
  }

  const assertTouchTargets = async (label: string) => {
    const small = await page.evaluate(() => {
      const els = document.querySelectorAll('.tf-shell button, .tf-shell a, #tf-topic-drawer button, #tf-topic-drawer a')
      return [...els]
        .filter(el => {
          // Inline glossary triggers inside explain prose are exempt from the 44px floor (WCAG 2.5.8; asserted inline in web04.test.ts)
          if (el.classList.contains('term-trigger')) return false
          const r = el.getBoundingClientRect()
          return r.width > 0 && r.height > 0 && (r.width < 44 || r.height < 44) && !el.classList.contains('skip-link')
        })
        .map(el => ({
          text: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30),
          w: Math.round(el.getBoundingClientRect().width),
          h: Math.round(el.getBoundingClientRect().height),
          cls: el.className,
        }))
    })
    expect(small, `${label} controls below 44px`).toEqual([])
  }

  await assertIconSizes('briefing')
  await assertTouchTargets('briefing')

  await page.locator('#tf-start-btn').click()
  const shell = page.locator('.tf-shell')
  await expect(shell).toHaveAttribute('data-screen', 'S03')
  await assertIconSizes('question')

  // F7 includes annotated inline glossary terms inside the Focus Canvas
  await page.locator('#tf-explain-toggle').click()
  await expect(page.locator('#tf-explain-panel .term-trigger').first()).toBeVisible()
  await assertTouchTargets('question with explain panel')
  await page.locator('#tf-explain-toggle').click()

  // Reach CHK_DATA (8 options, no auto-advance) via the real flow (manual advance under reduced motion)
  await page.locator('.tf-choice[data-choice-key="B"]').click()
  await page.locator('#sheet-next-btn').click()
  await expect(shell).toHaveAttribute('data-screen', 'S04')
  await page.locator('.tf-choice[data-choice-key="A"]').click()
  await page.locator('#sheet-next-btn').click()
  await expect(shell).toHaveAttribute('data-screen', 'S02')
  await page.locator('.tf-choice[data-choice-key="B"]').click()
  await page.locator('#sheet-next-btn').click()
  await expect(shell).toHaveAttribute('data-screen', 'CHK_DATA')

  // F4: unified in-flow action bar pairs explain toggle, prev button, and primary CTA beneath choices without overlap
  const qNav = page.locator('.tf-q-nav')
  await expect(qNav).toBeVisible()
  await expect(page.locator('#sheet-prev-btn')).toBeVisible()
  await expect(page.locator('#sheet-next-btn')).toBeVisible()
  const navOverlapsChoices = await page.evaluate(() => {
    const overlaps = (a: DOMRect, b: DOMRect) =>
      !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom)
    const nav = (document.querySelector('.tf-q-nav') as HTMLElement).getBoundingClientRect()
    const choices = [...document.querySelectorAll('.tf-choice')].map(el => el.getBoundingClientRect())
    return choices.some(c => overlaps(nav, c))
  })
  expect(navOverlapsChoices).toBe(false)

  // F2: selected checklist option keeps its selected border/fill on hover and check icon is visible
  const selected = page.locator('.tf-choice[data-choice-id="basic_contact"]')
  await selected.click()
  await expect(selected).toHaveClass(/is-selected/)
  await expect(selected).toHaveCSS('border-color', 'rgb(10, 88, 229)')
  await expect(selected).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  const selectedStyle = await selected.evaluate(el => {
    const c = getComputedStyle(el)
    const icon = el.querySelector('.tf-checkbox .ic')
    return {
      bg: c.backgroundColor,
      border: c.borderColor,
      checkW: icon ? icon.getBoundingClientRect().width : 0,
      checkH: icon ? icon.getBoundingClientRect().height : 0,
    }
  })
  expect(selectedStyle.checkW).toBeGreaterThanOrEqual(12)
  expect(selectedStyle.checkH).toBeGreaterThanOrEqual(12)
  await selected.hover()
  const hoveredStyle = await selected.evaluate(el => {
    const c = getComputedStyle(el)
    return { bg: c.backgroundColor, border: c.borderColor }
  })
  expect(hoveredStyle).toEqual({ bg: selectedStyle.bg, border: selectedStyle.border })

  // F7: mobile touch targets on checklist + fixed footer
  await assertTouchTargets('chkdata')

  // F9: notice renders as a fixed bottom toast below header and never overlaps footer actions
  await page.evaluate(() => {
    const notice = document.querySelector('#notice')
    if (notice) notice.textContent = 'Đã ẩn các câu không còn phù hợp.'
  })
  await expect(page.locator('#notice')).toContainText('Đã ẩn các câu không còn phù hợp.')
  expect(await page.locator('#notice').evaluate(el => getComputedStyle(el).position)).toBe('fixed')
  const noticeLayout = await page.evaluate(() => {
    const n = (document.querySelector('#notice') as HTMLElement).getBoundingClientRect()
    const h = (document.querySelector('.tf-header') as HTMLElement).getBoundingClientRect()
    return { belowHeader: n.top >= h.bottom, inViewport: n.bottom <= window.innerHeight + 1 }
  })
  expect(noticeLayout).toEqual({ belowHeader: true, inViewport: true })

  // F5: drawer is viewport-bound, scrolls internally, locks background scroll, and keeps footer actions reachable
  await page.locator('#tf-toc-btn').click()
  await expect(page.locator('#tf-topic-drawer')).toBeVisible()
  expect(await page.locator('#tf-topic-drawer').evaluate(el => getComputedStyle(el).position)).toBe('fixed')
  const drawerBox = await page.locator('#tf-topic-drawer').evaluate(el => {
    const r = el.getBoundingClientRect()
    return { top: r.top, bottom: r.bottom }
  })
  expect(drawerBox.top).toBeGreaterThanOrEqual(0)
  expect(drawerBox.bottom).toBeLessThanOrEqual(844 + 1)
  expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).toBe('hidden')
  expect(await page.locator('#tf-drawer-close').isVisible()).toBe(true)
  const drawerActionBox = await page.locator('.tf-drawer-actions button').first().boundingBox()
  expect(drawerActionBox).not.toBeNull()
  expect(drawerActionBox!.y + drawerActionBox!.height).toBeLessThanOrEqual(844 + 1)
  const drawerBody = await page.locator('.tf-drawer-body').evaluate(el => ({
    overflow: getComputedStyle(el).overflowY,
    clientH: el.clientHeight,
    scrollH: el.scrollHeight,
  }))
  expect(drawerBody.overflow).toBe('auto')
  expect(drawerBody.clientH).toBeGreaterThan(0)
  await assertTouchTargets('drawer')
  await page.locator('#tf-drawer-close').click()
  await expect(page.locator('#tf-topic-drawer')).toHaveCount(0)
  expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).not.toBe('hidden')

  // 320px: header/footer fit with zero horizontal overflow and 44px targets
  await page.setViewportSize({ width: 320, height: 700 })
  await expect(shell).toHaveAttribute('data-screen', 'CHK_DATA')
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
  const prev320 = await page.locator('#sheet-prev-btn').boundingBox()
  expect(prev320).not.toBeNull()
  expect(prev320!.x + prev320!.width).toBeLessThanOrEqual(320 + 1)
  const cta320 = await page.locator('#sheet-next-btn').boundingBox()
  expect(cta320).not.toBeNull()
  expect(cta320!.x + cta320!.width).toBeLessThanOrEqual(320 + 1)
  await assertTouchTargets('chkdata 320')

  expect(guard.errors).toEqual([])
})

test('WEB04 glossary popovers via hover, click, keyboard (Enter/Esc) and 320px zero horizontal overflow', async ({ page }) => {
  const guard = attachErrorGuards(page)
  await gotoHome(page)

  // Check 320px viewport has no horizontal overflow on HOME
  await page.setViewportSize({ width: 320, height: 640 })
  const homeOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)
  expect(homeOverflow).toBe(true)

  await page.locator('#start').click()
  await page.locator('#tf-start-btn').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-screen', 'S03')
  await page.locator('#tf-explain-toggle').click()
  const trigger = page.locator('#tf-explain-panel .term-trigger').first()
  await expect(trigger).toBeVisible()
  const pop = page.locator('#glossary-popover')

  // 1. Click/tap open & close
  await trigger.click()
  await expect(pop).toBeVisible()
  await expect(trigger).toHaveAttribute('aria-expanded', 'true')
  await expect(trigger).toHaveAttribute('aria-describedby', 'glossary-popover')

  // Assert no horizontal overflow at 320px even while popover is open
  const formPopOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)
  expect(formPopOverflow).toBe(true)

  await page.locator('.glossary-pop-close').click()
  await expect(pop).toBeHidden()
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')

  // 2. Keyboard Enter / Space open, Tab inside popover, & Escape close
  await trigger.focus()
  await page.keyboard.press('Enter')
  await expect(pop).toBeVisible()
  await page.keyboard.press('Tab')
  const focusInsidePop = await pop.evaluate(el => el.contains(document.activeElement))
  expect(focusInsidePop).toBe(true)
  await page.keyboard.press('Escape')
  await expect(pop).toBeHidden()
  const focusedBackOnTrigger = await trigger.evaluate(el => document.activeElement === el)
  expect(focusedBackOnTrigger).toBe(true)

  await page.keyboard.press('Space')
  await expect(pop).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(pop).toBeHidden()

  // 3. Hover open & mouseleave close (desktop viewport)
  await page.setViewportSize({ width: 1280, height: 800 })
  await trigger.hover()
  await expect(pop).toBeVisible()
  await page.locator('#tf-question-title').hover()
  await expect(pop).toBeHidden()

  // Also check 320px overflow across 4 unified info pages (pause to reveal site footer)
  await page.setViewportSize({ width: 320, height: 640 })
  await page.locator('#tf-pause-btn').click()
  await expect(page.locator('.site-footer')).toBeVisible()
  for (const pId of ['scope', 'privacy', 'about', 'contact'] as const) {
    await page.locator(`footer [data-page="${pId}"]`).click()
    const ok = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)
    expect(ok, `overflow on info page ${pId}`).toBe(true)
  }

  expect(guard.errors).toEqual([])
})

test('WEB05 4 unified info pages preserve URL & RAM survey, contact mailto composer + copy + pagehide reset', async ({ page, context, baseURL }) => {
  const guard = attachErrorGuards(page)
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await gotoHome(page)
  const expectedBase = baseURL ?? 'http://127.0.0.1:4179'

  // Idle state: fixed 2-cluster header (no #header-cta), zero nav shift, footer home link returns to Home
  await expect(page.locator('#header-cta')).toHaveCount(0)
  const navXHome = Math.round((await page.locator('.site-nav').boundingBox())!.x)
  await page.locator('header [data-page="scope"]').click()
  const navXIdleInfo = Math.round((await page.locator('.site-nav').boundingBox())!.x)
  expect(navXIdleInfo).toBe(navXHome)
  await expect(page.locator('#session-bar')).toBeHidden()
  await expect(page.locator('.info-bottom-actions')).toHaveCount(0)
  await page.locator('#footer-home').click()
  await expect(page.locator('#start')).toBeVisible()

  // Briefing shows standard site header/footer; Focus Canvas hides them once in question/roadmap
  await page.locator('#start').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-mode', 'briefing')
  await expect(page.locator('.site-header')).toBeVisible()
  await expect(page.locator('.site-footer')).toBeVisible()
  await expect(page.locator('.tf-header')).toBeHidden()
  await expect(page.locator('#tf-home-btn')).toHaveCount(0)
  await page.locator('#tf-start-btn').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-mode', 'question')
  await expect(page.locator('.site-header')).toBeHidden()
  await expect(page.locator('.site-footer')).toBeHidden()
  await expect(page.locator('.tf-header')).toBeVisible()

  for (const [id, code] of [
    ['S03', 'ORG'],
    ['S04', 'LIVE'],
    ['S02', 'N'],
    ['P01', 'Y'],
    ['C01', 'Y'],
    ['A01', 'Y'],
    ['N01', 'Y'],
    ['H01', 'N'],
    ['P02', 'CTRL'],
  ] as const) {
    await selectQuestionOption(page, id, code)
  }

  // Pause returns Home with the sticky session bar preserving in-RAM progress
  await page.locator('#tf-pause-btn').click()
  await expect(page.locator('#start')).toBeVisible()
  await expect(page.locator('#session-bar')).toBeVisible()
  await expect(page.locator('#session-bar-text')).toContainText('Đang tạm dừng · Câu ')
  const navXPaused = Math.round((await page.locator('.site-nav').boundingBox())!.x)
  expect(navXPaused).toBe(navXHome)

  const expectedTitles: Record<'scope' | 'privacy' | 'about' | 'contact', string> = {
    scope: 'Phạm vi & Pháp lý',
    privacy: 'Quyền riêng tư',
    about: 'Giới thiệu & Minh bạch',
    contact: 'Liên hệ & Góp ý',
  }

  for (const pageId of ['scope', 'privacy', 'about', 'contact'] as const) {
    await page.locator(`footer [data-page="${pageId}"]`).click()
    await expect(page.locator('h1')).toHaveText(expectedTitles[pageId])
    const navX = Math.round((await page.locator('.site-nav').boundingBox())!.x)
    expect(navX).toBe(navXHome)
    await expect(page.locator('#session-bar')).toBeVisible()
    await expect(page.locator('#session-bar-text')).toContainText('Đang tạm dừng · Câu ')
    await expect(page.locator('#session-return')).toHaveText('Quay lại khảo sát')
    await expect(page.locator('.info-bottom-actions')).toHaveCount(0)
    expect(page.url()).toBe(`${expectedBase}/${pageId}`)
  }

  // Verify Contact page mailto composer (no <form>, no rule dropdown, valid mailto:, copy works, clears on pagehide)
  await expect(page.locator('form')).toHaveCount(0)
  await expect(page.locator('#contact-rule')).toHaveCount(0)
  await page.locator('button.ac-pill[data-topic="bug"]').click()
  const noteInput = page.locator('#contact-note')
  await expect(noteInput).toHaveAttribute('autocomplete', 'off')
  await noteInput.fill('Kiem tra loi hien thi muc XB01')

  const mailtoHref = await page.locator('a.ac-mailto-btn').getAttribute('href')
  expect(mailtoHref).toBeTruthy()
  expect(mailtoHref!.startsWith('mailto:')).toBe(true)
  expect(mailtoHref).toContain('core')
  expect(mailtoHref).toContain('XB01')
  expect(decodeURIComponent(mailtoHref!)).toContain('Kiem tra loi hien thi muc XB01')

  await page.locator('button.ac-copy-btn').click()
  await expect(page.locator('.ac-copy-status')).toContainText('Đã sao chép')
  const clipText = await page.evaluate(() => navigator.clipboard.readText())
  expect(clipText).toContain('XB01')
  expect(clipText).toContain('Kiem tra loi hien thi muc XB01')

  await page.locator('button.ac-mini-copy').click()
  await expect(page.locator('button.ac-mini-copy')).toHaveClass(/is-done/)
  await expect(page.locator('button.ac-mini-copy .swap-label-done')).toHaveText('Đã chép')
  const emailClip = await page.evaluate(() => navigator.clipboard.readText())
  expect(emailClip).toBe('contact@qoreveil.com')

  // Return to survey via session bar and verify RAM answers preserved (P02=CTRL)
  await page.locator('#session-return').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-mode', 'question')
  await gotoSurveyScreen(page, 'P02')
  await expect(page.locator('.tf-choice[data-code="CTRL"]')).toHaveClass(/is-selected/)

  // Re-open contact page and fire pagehide -> note clears
  await page.locator('#tf-pause-btn').click()
  await page.locator('header [data-page="contact"]').click()
  await page.locator('#contact-note').fill('Tam thoi')
  await page.evaluate(() => {
    window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: false }))
  })
  await expect(page.locator('#contact-note')).toHaveCount(0)

  expect(guard.errors).toEqual([])
})

test('WEB04 prefers-reduced-motion: reduce disables transitions cleanly', async ({ page }) => {
  const guard = attachErrorGuards(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await gotoHome(page)

  const reducedMatches = await page.evaluate(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  expect(reducedMatches).toBe(true)

  await page.locator('#start').click()
  const durationSec = await page.locator('#tf-start-btn').evaluate(el => {
    const raw = getComputedStyle(el).transitionDuration
    return Number.parseFloat(raw)
  })
  expect(durationSec).toBeLessThanOrEqual(0.001)

  await page.locator('#tf-start-btn').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-screen', 'S03')
  // Explain + glossary popover still work cleanly under reduced motion
  await page.locator('#tf-explain-toggle').click()
  const trigger = page.locator('#tf-explain-panel .term-trigger').first()
  await trigger.click()
  await expect(page.locator('#glossary-popover')).toBeVisible()

  expect(guard.errors).toEqual([])
})

test('WEB04 + WEB06 4-part Results page, expand/collapse all, printAll (44 core criteria), and offline PDF export', async ({ page }) => {
  const guard = attachErrorGuards(page)
  await gotoHome(page)
  const t01 = getCoreCase('T01')
  expect(await completeSurvey(page, t01.answers)).toBe('REPORT')

  // Verify Results v3 sections exist (attention card is conditional on SC01 REVIEW/GAP)
  for (const sec of ['overview', 'priorities', 'duties']) {
    await expect(page.locator(`[data-section="${sec}"]`)).toBeVisible()
  }

  // ADR-005 operational profile is shown separately inside the Profile slide-over drawer
  await page.getByRole('button', { name: 'Xem hồ sơ vận hành' }).click()
  const opProfile = page.locator('.d1-drawer .tf-op-profile')
  await expect(opProfile).toBeVisible()
  await expect(opProfile).toContainText('Hồ sơ vận hành tự khai')
  await expect(opProfile).toContainText('Họ tên, số điện thoại')
  await page.keyboard.press('Escape')
  await expect(opProfile).toBeHidden()

  // Switch to ALL to verify all 44 criteria render collapsed and toggle cleanly
  await page.locator('[data-filter-chip="ALL"]').click()
  await expect(page.locator('details.rule-card')).toHaveCount(44)
  await expect(page.locator('details.rule-card[open]')).toHaveCount(0)

  const firstSummary = page.locator('details.rule-card > summary').first()
  await firstSummary.click()
  await expect(page.locator('details.rule-card[open]')).toHaveCount(1)
  await firstSummary.click()
  await expect(page.locator('details.rule-card[open]')).toHaveCount(0)

  // Filter to GAP (4 items), then test printAll renders all 44 open criteria during window.print()
  await page.locator('.count-card.GAP').click()
  await expect(page.locator('details.rule-card')).toHaveCount(4)

  await page.evaluate(() => {
    const w = window as unknown as { __printedOpenCount?: number; print: () => void }
    w.print = () => {
      w.__printedOpenCount = document.querySelectorAll('details.rule-card[open]').length
    }
  })
  const exportMoreBtn = page.getByRole('button', { name: 'Chọn định dạng khác' })
  const exportMenu = page.locator('#hero-export-format-menu')
  await exportMoreBtn.click()
  await expect(exportMenu).toBeVisible()
  await page.getByRole('menuitem', { name: 'In báo cáo A4' }).click()
  await expect(exportMenu).toBeHidden()
  const printedOpenCount = await page.evaluate(
    () => (window as unknown as { __printedOpenCount?: number }).__printedOpenCount ?? 0,
  )
  expect(printedOpenCount).toBe(44)
  // Filtered view restored after printAll
  await expect(page.locator('details.rule-card')).toHaveCount(4)
  await page.locator('.reg-active-chips .filter-chip button').click()
  await expect(page.locator('[data-filter-chip="ACTIONABLE"]')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('details.rule-card')).toHaveCount(6)

  // Check split export menu fits cleanly on tablet (768px) and closes on Escape
  await page.setViewportSize({ width: 768, height: 1024 })
  await exportMoreBtn.click()
  await expect(exportMenu).toBeVisible()
  const tabletMenuBox = await exportMenu.boundingBox()
  expect(tabletMenuBox).toBeTruthy()
  expect(tabletMenuBox!.x).toBeGreaterThanOrEqual(0)
  expect(tabletMenuBox!.x + tabletMenuBox!.width).toBeLessThanOrEqual(768)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
  await page.keyboard.press('Escape')
  await expect(exportMenu).toBeHidden()

  // Check 320px viewport has no overflow on Results page
  await page.setViewportSize({ width: 320, height: 640 })
  const resOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)
  expect(resOverflow).toBe(true)
  await page.setViewportSize({ width: 1280, height: 800 })

  // Hero export controls: PDF A4, Word, Markdown via split menu (check desktop bounds)
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Xuất PDF A4' }).click(),
  ])
  expect(download.suggestedFilename()).toMatch(/^tu-ra-soat-\d{4}-\d{2}-\d{2}\.pdf$/)
  const pdfPath = await download.path()
  expect(pdfPath).toBeTruthy()
  const pdfBytes = fs.readFileSync(pdfPath!)
  expect(pdfBytes.subarray(0, 5).toString('ascii')).toBe('%PDF-')
  expect(pdfBytes.length).toBeGreaterThan(10_000)
  await expect(page.locator('#notice')).toContainText('Đã tạo PDF A4')

  await exportMoreBtn.click()
  await expect(exportMenu).toBeVisible()
  const desktopMenuBox = await exportMenu.boundingBox()
  expect(desktopMenuBox).toBeTruthy()
  expect(desktopMenuBox!.x).toBeGreaterThanOrEqual(0)
  expect(desktopMenuBox!.x + desktopMenuBox!.width).toBeLessThanOrEqual(1280)
  const [docxDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('menuitem', { name: 'Xuất Word (.docx)' }).click(),
  ])
  expect(docxDownload.suggestedFilename()).toMatch(/^tu-ra-soat-\d{4}-\d{2}-\d{2}\.docx$/)
  const docxPath = await docxDownload.path()
  expect(docxPath).toBeTruthy()
  const docxBytes = fs.readFileSync(docxPath!)
  expect(docxBytes.subarray(0, 4).toString('ascii')).toBe('PK\u0003\u0004')
  expect(docxBytes.length).toBeGreaterThan(10_000)
  await expect(page.locator('#notice')).toContainText(/Đã tạo tệp tu-ra-soat-\d{4}-\d{2}-\d{2}\.docx/)

  await exportMoreBtn.click()
  await expect(exportMenu).toBeVisible()
  const [mdDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('menuitem', { name: 'Xuất Markdown (.md)' }).click(),
  ])
  expect(mdDownload.suggestedFilename()).toMatch(/^tu-ra-soat-\d{4}-\d{2}-\d{2}\.md$/)
  const mdBytes = fs.readFileSync((await mdDownload.path())!, 'utf8')
  expect(mdBytes).toContain('## Mục lục')
  expect(mdBytes).toContain('44 nghĩa vụ')
  expect(mdBytes).toContain('Hồ sơ vận hành tự khai (từ Phiếu nhận diện thực tế)')

  expect(guard.errors).toEqual([])
})

test('T3: Results Copy 3 priorities, Bottom Action Bar, and Zero-PII Luật Tân Sơn mailto handoff', async ({ page }) => {
  const guard = attachErrorGuards(page)
  await gotoHome(page)
  const t01 = getCoreCase('T01')
  expect(await completeSurvey(page, t01.answers)).toBe('REPORT')

  const lawyerTrigger = page.locator('.lawyer-card .btn-primary')
  await lawyerTrigger.click()
  await expect(page.locator('.d1-drawer .res-copy-brief-btn')).toBeVisible()
  const mailto = page.locator('.d1-drawer .res-handoff-mailto')
  await expect(mailto).toBeVisible()
  const href = await mailto.getAttribute('href')
  expect(href).toBeTruthy()
  expect(href!.startsWith('mailto:')).toBe(true)
  const decodedHref = decodeURIComponent(href!)
  expect(decodedHref).toContain('AI08')
  expect(decodedHref).toContain('Không đính kèm báo cáo PDF')
  // Zero-PII: never leak question/answer maps into mailto
  expect(decodedHref).not.toContain('CONSENT')
  expect(decodedHref).not.toContain('MISSING')

  expect(guard.errors).toEqual([])
})

test('T4: Home single T103 dossier opens read-only sample preview (T103 -> T101 -> T01), preserves paused survey, and makes 0 network requests', async ({ page, baseURL }) => {
  const guard = attachErrorGuards(page)
  const requestsAfterHome: string[] = []
  let tracking = false
  page.on('request', req => {
    if (tracking && baseURL && !req.url().startsWith('data:') && !req.url().startsWith('blob:')) {
      requestsAfterHome.push(`${req.method()} ${req.url()}`)
    }
  })

  await gotoHome(page)
  // Verify 1-screen homepage: no Beat 2 strip, no T103/item codes on outer dossier, 4-col hairline trust ledger
  await expect(page.locator('#open-sample-btn')).toHaveCount(0)
  await expect(page.locator('.d1a-adaptive-band')).toHaveCount(0)
  await expect(page.locator('.d1a-fs-col')).toHaveCount(0)
  await expect(page.locator('.d1a-dos-tab')).toHaveCount(0)
  await expect(page.locator('.d1a-dos-code')).toHaveCount(0)
  await expect(page.locator('.d1a-st-badge')).toHaveCount(0)
  await expect(page.locator('.d1a-trust-chip')).toHaveCount(0)
  await expect(page.locator('.page-hero-actions')).toBeVisible()
  await expect(page.locator('.d1a-cta-note')).toHaveText('Miễn phí · Không cần đăng nhập')
  await expect(page.locator('.d1a-trust-item')).toHaveCount(4)
  await expect(page.locator('.d1a-dist-legend')).toBeVisible()
  await expect(page.locator('.d1a-prio-num')).toHaveCount(3)
  await expect(page.locator('#home-dossier-panel')).not.toContainText('T103')
  await expect(page.locator('#home-dossier-panel')).not.toContainText('%')
  await expect(page.locator('.d1a-open-full-btn')).toHaveText('Xem báo cáo mẫu →')
  await expect(page.locator('.d1a-open-full-btn')).toHaveAttribute('data-sample', 'T103')

  // Verify legal item navigates to Scope page
  await page.locator('.d1a-trust-link').first().click()
  await expect(page.locator('.page-h1')).toContainText('Phạm vi')
  await page.locator('.brand-btn, [aria-label*="Về trang chủ"]').first().click()
  await expect(page.locator('#start')).toBeVisible()

  // Start a real survey and answer Step 1 (S01=Y, S02=N, S03=ORG, S04=LIVE)
  await page.locator('#start').click()
  await selectQuestionOption(page, 'S01', 'Y')
  await selectQuestionOption(page, 'S02', 'N')
  await selectQuestionOption(page, 'S03', 'ORG')
  await selectQuestionOption(page, 'S04', 'LIVE')

  // Pause back to Home via Focus Canvas control and start tracking network
  tracking = true
  await page.locator('#tf-pause-btn').click()
  await expect(page.locator('#session-bar')).toBeVisible()

  // Open T103 sample preview from single dossier footer action: read-only preview, no redundant banner
  await page.locator('.d1a-open-full-btn').click()
  await expect(page.locator('.sample-mode-banner')).toHaveCount(0)
  await expect(page.locator('.sample-switch-btn')).toHaveCount(0)
  await expect(page.locator('.hero-eyebrow')).toContainText('BÁO CÁO MẪU')
  await expect(page.locator('.res-overview .page-facts')).toContainText('Hộ kinh doanh')
  await expect(page.locator('#session-bar')).toBeVisible()
  await expect(page.locator('.rule-edit-link')).toHaveCount(0)

  // Paused session: top session bar owns the single resume action; hero shows quiet start-new + sample export in one row.
  await expect(page.locator('#session-return')).toContainText('Quay lại khảo sát')
  await expect(page.locator('.res-hero-resume-btn')).toHaveCount(0)
  await expect(page.locator('.sample-mode-resume-btn')).toHaveCount(0)
  await expect(page.locator('.hero-actions-sample')).toBeVisible()
  await expect(page.locator('.res-hero-start-btn')).toContainText('Bắt đầu rà soát mới')
  await expect(page.locator('.res-hero-pdf-btn')).toContainText('Tải báo cáo mẫu (PDF)')

  // Session-bar resume returns to the exact paused step without losing answers.
  await page.locator('#session-return').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-mode', 'question')
  await gotoSurveyScreen(page, 'S03')
  await expect(page.locator('.tf-choice[data-code="ORG"]')).toHaveClass(/is-selected/)

  // Pause and reopen the sample report to verify the overwrite confirm on start-new.
  await page.locator('#tf-pause-btn').click()
  await expect(page.locator('.d1a-open-full-btn')).toBeVisible()
  await page.locator('.d1a-open-full-btn').click()
  await expect(page.locator('.sample-mode-banner')).toHaveCount(0)

  // F1: Sample start-new secondary CTA must confirm before overwriting paused survey session
  const startOwnBtn = page.locator('.res-hero-start-btn')
  await startOwnBtn.click()
  const confirmBar = page.locator('.reset-confirm-bar')
  await expect(confirmBar).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(confirmBar).toHaveCount(0)
  await expect(startOwnBtn).toBeFocused()
  await startOwnBtn.click()
  await expect(confirmBar).toBeVisible()
  await confirmBar.locator('.reset-confirm-cancel').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-mode', 'question')
  await gotoSurveyScreen(page, 'S03')
  await expect(page.locator('.tf-choice[data-code="ORG"]')).toHaveClass(/is-selected/)
  expect(requestsAfterHome).toEqual([])
  expect(guard.errors).toEqual([])
})

test('Critique fixes: F19 mobile nav collapsed, F20 unique view-transition-name, F4 checklist Enter, F3 Results drawer trap + inert, F2 topbar PDF feedback', async ({ page }) => {
  const guard = attachErrorGuards(page)

  // F19: Collapsed mobile nav must not render or bleed over #session-bar / h1 at 390x844
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.locator('#start')).toBeVisible()
  const mobileNav = page.locator('.site-nav')
  expect(await mobileNav.boundingBox()).toBeNull()
  await expect(mobileNav).toHaveCSS('visibility', 'hidden')
  await page.locator('#mobile-menu-btn').click()
  await expect(mobileNav).toHaveClass(/is-open/)
  await expect(mobileNav).toBeVisible()
  await page.locator('#mobile-menu-btn').click()
  await expect(mobileNav).not.toHaveClass(/is-open/)
  expect(await mobileNav.boundingBox()).toBeNull()

  // F20: Exactly one element carries view-transition-name: site-header on Home and Survey
  await page.setViewportSize({ width: 1280, height: 800 })
  const countVtHeaders = () => page.evaluate(() => {
    const els = Array.from(document.querySelectorAll('.site-header, .tf-header'))
    return els.filter(el => getComputedStyle(el).viewTransitionName === 'site-header').length
  })
  expect(await countVtHeaders()).toBe(1)

  // F4: Checklist Enter advances instead of untoggling when screen is answered
  await page.locator('#start').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-mode', 'briefing')
  expect(await countVtHeaders()).toBe(1)
  await selectQuestionOption(page, 'S01', 'Y')
  await selectQuestionOption(page, 'S02', 'N')
  await selectQuestionOption(page, 'S03', 'ORG')
  await selectQuestionOption(page, 'S04', 'LIVE')
  await gotoSurveyScreen(page, 'CHK_DATA')
  const firstChoice = page.locator('.tf-choice[aria-pressed]').first()
  await firstChoice.focus()
  await page.keyboard.press('Space')
  await expect(firstChoice).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('Enter')
  await expect(page.locator('.tf-shell')).not.toHaveAttribute('data-screen', 'CHK_DATA')
  // Silent Backspace returns cleanly to CHK_DATA
  await page.keyboard.press('Backspace')
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-screen', 'CHK_DATA')

  // Return home cleanly (also checks F20 Survey -> Home transition)
  await page.locator('#tf-pause-btn').click()
  await expect(page.locator('#start')).toBeVisible()
  expect(await countVtHeaders()).toBe(1)

  // Open T103 sample report to verify F3 (drawer focus trap + inert) & F2 (topbar PDF feedback)
  await page.locator('.d1a-open-full-btn').click()
  await expect(page.locator('.sample-mode-banner')).toHaveCount(0)
  await expect(page.locator('#session-return')).toBeVisible()
  await expect(page.locator('.res-hero-resume-btn')).toHaveCount(0)
  await expect(page.locator('.res-hero-start-btn')).toBeVisible()
  await expect(page.locator('.res-hero-start-btn')).toContainText('Bắt đầu rà soát mới')

  const opener = page.locator('.priority-card .btn-jump-rule').first()
  await opener.click()
  const drawer = page.locator('.d1-drawer')
  await expect(drawer).toBeVisible()
  await expect(page.locator('.d1-main')).toHaveAttribute('inert', '')
  await expect(page.locator('.site-header')).toHaveAttribute('inert', '')
  await expect(page.locator('.site-footer')).toHaveAttribute('inert', '')
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab')
    const inside = await page.evaluate(() => Boolean(document.activeElement?.closest('.d1-drawer')))
    expect(inside).toBe(true)
  }
  await page.keyboard.press('Escape')
  await expect(drawer).toBeHidden()
  await expect(page.locator('.d1-main')).not.toHaveAttribute('inert')
  await expect(page.locator('.site-header')).not.toHaveAttribute('inert')
  await expect(opener).toBeFocused()

  // F2: Hero PDF trigger mirrors status to #notice and completes download
  const [pdfDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('.res-hero-pdf-btn').click(),
  ])
  expect(pdfDownload.suggestedFilename()).toMatch(/^bao-cao-mau-\d{4}-\d{2}-\d{2}\.pdf$/)
  await expect(page.locator('#notice')).toContainText(/Đã tạo báo cáo mẫu PDF/)

  // F5: tablet 768x1024 touch targets >= 44px on Results controls
  await page.setViewportSize({ width: 768, height: 1024 })
  for (const sel of ['.kpi-tile', '.res-hero-pdf-btn', '.res-hero-more-btn']) {
    const h = await page.locator(sel).first().evaluate(el => el.getBoundingClientRect().height)
    expect(h).toBeGreaterThanOrEqual(44)
  }
  await page.locator('.res-hero-more-btn').click()
  for (const sel of ['.res-hero-word-btn', '.res-hero-md-btn', '.res-hero-print-btn']) {
    const h = await page.locator(sel).first().evaluate(el => el.getBoundingClientRect().height)
    expect(h).toBeGreaterThanOrEqual(44)
  }
  await page.keyboard.press('Escape')
  await page.locator('.priority-card .btn-jump-rule').first().click()
  await expect(page.locator('.d1-drawer')).toBeVisible()
  for (const sel of ['.d1-drawer-close', '.d1-drawer-step-btn']) {
    const rect = await page.locator(sel).first().evaluate(el => {
      const r = el.getBoundingClientRect()
      return { w: r.width, h: r.height }
    })
    expect(rect.w).toBeGreaterThanOrEqual(44)
    expect(rect.h).toBeGreaterThanOrEqual(44)
  }
  await page.keyboard.press('Escape')
  await expect(page.locator('.d1-drawer')).toBeHidden()

  // F8: UNKNOWN banner opens unknowns drawer without mutating duties filter
  await page.setViewportSize({ width: 1280, height: 800 })
  if (await page.locator('.d1-unknown-banner').count()) {
    await page.locator('.d1-unknown-banner button').click()
    await expect(page.locator('.d1-drawer .unknown-card').first()).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('[data-filter-chip="ACTIONABLE"]')).toHaveAttribute('aria-pressed', 'true')
  }
  expect(guard.errors).toEqual([])
})

test('multi-tab contract: fresh new tab is empty; sibling sessions diverge, survive reload, and reset independently', async ({ page, context, baseURL }) => {
  const guardA = attachErrorGuards(page)
  const expectedBase = baseURL ?? 'http://127.0.0.1:4179'
  await gotoHome(page)

  // Tab A opens a session with its own answers.
  await page.locator('#start').click()
  await selectQuestionOption(page, 'S01', 'Y')
  await selectQuestionOption(page, 'S03', 'ORG')
  await selectQuestionOption(page, 'S04', 'LIVE')
  await selectQuestionOption(page, 'S02', 'N')
  const stateAStart = await readPersistedSession(page)
  expect(stateAStart).toMatchObject({ version: 1, answers: { S03: 'ORG', S04: 'LIVE', S02: 'N' } })
  expect(typeof stateAStart?.startedAt).toBe('number')

  // Fresh new tab in the same browser context starts empty, not from tab A's session.
  const tabB = await context.newPage()
  const guardB = attachErrorGuards(tabB)
  await tabB.emulateMedia({ reducedMotion: 'reduce' })
  const responseB = await tabB.goto('/')
  expect(responseB?.status()).toBe(200)
  await expect(tabB.locator('#start')).toBeVisible()
  await expect(tabB.locator('#session-return')).toBeHidden()
  await expect(tabB.locator('.tf-shell')).toHaveCount(0)
  await assertCleanStorageAndUrl(tabB, expectedBase)

  // Tab B starts a separate session with different answers; tab A is unchanged.
  await tabB.locator('#start').click()
  await selectQuestionOption(tabB, 'S01', 'Y')
  await selectQuestionOption(tabB, 'S03', 'INDIV')
  await selectQuestionOption(tabB, 'S04', 'PRE_BETA')
  await selectQuestionOption(tabB, 'S02', 'N')
  const stateBStart = await readPersistedSession(tabB)
  expect(stateBStart).toMatchObject({ version: 1, answers: { S03: 'INDIV', S04: 'PRE_BETA', S02: 'N' } })
  expect(typeof stateBStart?.startedAt).toBe('number')
  expect(await readPersistedSession(page)).toMatchObject({ answers: { S03: 'ORG', S04: 'LIVE', S02: 'N' } })

  // Reloading tab A restores A's own answers and start time; tab B is untouched.
  await page.reload()
  await expect(page.locator('.tf-shell')).toBeVisible()
  const stateAReload = await readPersistedSession(page)
  expect(stateAReload).toMatchObject({ answers: { S03: 'ORG', S04: 'LIVE', S02: 'N' } })
  expect(stateAReload?.startedAt).toBe(stateAStart?.startedAt)
  expect(await readPersistedSession(tabB)).toMatchObject({
    answers: { S03: 'INDIV', S04: 'PRE_BETA', S02: 'N' },
    startedAt: stateBStart?.startedAt,
  })

  // Divergence: changing an answer in tab A does not alter tab B.
  await gotoSurveyScreen(page, 'S02')
  await selectQuestionOption(page, 'S02', 'Y')
  await expect(page.locator('.tf-choice[data-code="Y"]')).toHaveAttribute('aria-checked', 'true')
  expect((await readPersistedSession(page))?.answers.S02).toBe('Y')
  expect((await readPersistedSession(tabB))?.answers.S02).toBe('N')

  // Reset in tab A clears only tab A; tab B keeps its session and restores on reload.
  await page.locator('#tf-pause-btn').click()
  await expect(page.locator('#start')).toBeVisible()
  await page.locator('#start').click()
  const resetBar = page.locator('.reset-confirm-bar')
  await expect(resetBar).toBeVisible()
  await resetBar.locator('.reset-confirm-ok').click()
  await expect(page.locator('.tf-shell')).toHaveAttribute('data-mode', 'briefing')
  expect(await readPersistedSession(page)).toBeNull()
  expect(await readPersistedSession(tabB)).toMatchObject({
    answers: { S03: 'INDIV', S04: 'PRE_BETA', S02: 'N' },
    startedAt: stateBStart?.startedAt,
  })
  await tabB.reload()
  await expect(tabB.locator('.tf-shell')).toBeVisible()
  expect(await readPersistedSession(tabB)).toMatchObject({
    answers: { S03: 'INDIV', S04: 'PRE_BETA', S02: 'N' },
    startedAt: stateBStart?.startedAt,
  })
  expect(guardA.errors).toEqual([])
  expect(guardB.errors).toEqual([])
})

test('multi-tab contract: opener snapshot keeps startedAt/8h, then splits completely and exports each tab own report', async ({ page, context }) => {
  const guardA = attachErrorGuards(page)
  await gotoHome(page)
  const t01 = getCoreCase('T01')
  expect(await completeSurvey(page, t01.answers)).toBe('REPORT')
  const snapshotA = await readPersistedSession(page)
  expect(snapshotA).toMatchObject({ version: 1, viewKind: 'REPORT' })
  expect(snapshotA?.answers.X06).toBe('MISSING')
  expect(typeof snapshotA?.startedAt).toBe('number')

  // Opening with an opener makes Chromium copy the opener's sessionStorage snapshot into the new tab.
  const popupPromise = context.waitForEvent('page')
  await page.evaluate(() => { window.open('/', '_blank') })
  const tabB = await popupPromise
  const guardB = attachErrorGuards(tabB)
  await tabB.waitForLoadState()
  await expect(tabB.locator('h1', { hasText: 'Kết quả tự rà soát' })).toBeVisible()
  const clonedB = await readPersistedSession(tabB)
  expect(clonedB?.startedAt).toBe(snapshotA?.startedAt)
  expect(clonedB?.answers).toEqual(snapshotA?.answers)
  expect(snapshotA!.startedAt + 480 * 60_000).toBe(clonedB!.startedAt + 480 * 60_000)
  await expect(tabB.locator('details.rule-card[data-rule="XB01"]')).toHaveAttribute('data-status', 'GAP')

  // Diverge in the copied tab: change X06 to U so XB01 becomes UNKNOWN and loses its sanction ref.
  const xb01B = tabB.locator('details.rule-card[data-rule="XB01"]')
  await xb01B.locator('summary.rule-summary').click()
  await xb01B.locator('summary', { hasText: 'Chỉnh câu trả lời liên quan' }).click()
  await xb01B.locator('button[data-question-id="X06"]').click()
  await expect(tabB.locator('.tf-shell')).toHaveAttribute('data-screen', 'X06')
  await selectQuestionOption(tabB, 'X06', 'U')
  await tabB.locator('#sheet-return-results-btn').click()
  await expect(tabB.locator('h1', { hasText: 'Kết quả tự rà soát' })).toBeVisible()
  await tabB.locator('[data-filter-chip="ALL"]').click()
  await expect(tabB.locator('details.rule-card[data-rule="XB01"]')).toHaveAttribute('data-status', 'UNKNOWN')
  expect((await readPersistedSession(tabB))?.answers.X06).toBe('U')
  expect((await readPersistedSession(page))?.answers.X06).toBe('MISSING')
  await page.locator('[data-filter-chip="ALL"]').click()
  await expect(page.locator('details.rule-card[data-rule="XB01"]')).toHaveAttribute('data-status', 'GAP')

  // Each tab reloads its own state; startedAt remains the original snapshot deadline on both.
  await tabB.reload()
  await expect(tabB.locator('h1', { hasText: 'Kết quả tự rà soát' })).toBeVisible()
  await tabB.locator('[data-filter-chip="ALL"]').click()
  await expect(tabB.locator('details.rule-card[data-rule="XB01"]')).toHaveAttribute('data-status', 'UNKNOWN')
  expect((await readPersistedSession(tabB))?.startedAt).toBe(snapshotA?.startedAt)
  await page.reload()
  await expect(page.locator('h1', { hasText: 'Kết quả tự rà soát' })).toBeVisible()
  await page.locator('[data-filter-chip="ALL"]').click()
  await expect(page.locator('details.rule-card[data-rule="XB01"]')).toHaveAttribute('data-status', 'GAP')
  expect((await readPersistedSession(page))?.startedAt).toBe(snapshotA?.startedAt)

  const exportMarkdown = async (target: Page): Promise<string> => {
    await target.getByRole('button', { name: 'Chọn định dạng khác' }).click()
    const [download] = await Promise.all([
      target.waitForEvent('download'),
      target.getByRole('menuitem', { name: 'Xuất Markdown (.md)' }).click(),
    ])
    const filePath = await download.path()
    expect(filePath).toBeTruthy()
    return fs.readFileSync(filePath!, 'utf8')
  }

  // Correct export: each download reflects that tab's own report state.
  const stateABeforeExport = await readPersistedSession(page)
  const mdA = await exportMarkdown(page)
  const mdB = await exportMarkdown(tabB)
  expect(mdA).toContain('44 nghĩa vụ')
  expect(mdB).toContain('44 nghĩa vụ')
  expect(mdA).toContain('X06: Chưa hoàn tất việc lập, lưu sẵn hoặc gửi')
  expect(mdB).not.toContain('X06: Chưa hoàn tất việc lập, lưu sẵn hoặc gửi')
  expect(mdA).not.toContain('- **`X06` ·')
  expect(mdB).toContain('- **`X06` ·')
  expect(mdA).toContain('V Điều 56 khoản 1 điểm a, b, đ')
  expect(mdB).not.toContain('V Điều 56 khoản 1 điểm a, b, đ')

  // Exporting in tab B left tab A's session intact and its export still uses A's original answers.
  const stateAAfterExport = await readPersistedSession(page)
  expect(stateAAfterExport?.answers).toEqual(stateABeforeExport?.answers)
  expect(stateAAfterExport?.startedAt).toBe(stateABeforeExport?.startedAt)
  const mdAAgain = await exportMarkdown(page)
  expect(mdAAgain).toContain('X06: Chưa hoàn tất việc lập, lưu sẵn hoặc gửi')
  expect(mdAAgain).not.toContain('- **`X06` ·')
  expect(guardA.errors).toEqual([])
  expect(guardB.errors).toEqual([])
})
