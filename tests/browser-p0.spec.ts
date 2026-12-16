import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { expect, test, type Page, type Request } from '@playwright/test'

type Status = 'GAP' | 'UNKNOWN' | 'REVIEW' | 'OK' | 'EXEMPT' | 'NA'
type FlowKind = 'CONTENT' | 'ACCOUNT' | 'LOG' | 'OTHER'

interface CaseExpected {
  mode: 'REPORT' | 'CONFLICT' | 'OUT' | 'UNSURE'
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
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('/*') || trimmed.startsWith('#')) continue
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
  const onDialog = (dialog: import('@playwright/test').Dialog) => {
    if (dialog.type() === 'beforeunload') {
      void dialog.accept()
    }
  }
  page.on('dialog', onDialog)
  try {
    const response = await page.goto('/')
    expect(response?.status()).toBe(200)
    await expect(page.locator('#start')).toBeVisible()
    return response!
  } finally {
    page.off('dialog', onDialog)
  }
}

async function assertCleanStorageAndUrl(page: Page, expectedBaseUrl: string) {
  const state = await page.evaluate(() => ({
    localLen: window.localStorage.length,
    sessionLen: window.sessionStorage.length,
    cookie: document.cookie,
    href: window.location.href,
    pathname: window.location.pathname,
    search: window.location.search,
    hash: window.location.hash,
  }))
  expect(state.localLen).toBe(0)
  expect(state.sessionLen).toBe(0)
  expect(state.cookie).toBe('')
  expect(state.pathname).toBe('/')
  expect(state.search).toBe('')
  expect(state.hash).toBe('')
  expect(state.href.startsWith(expectedBaseUrl)).toBe(true)
}

async function scrollCenterAndClick(locator: import('@playwright/test').Locator) {
  await locator.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await locator.click()
}

async function selectQuestionOption(page: Page, qId: string, code: string) {
  const row = page.locator(`.q-row#${qId}`)
  await expect(row).toBeAttached()

  const accordion = row.locator('xpath=ancestor::details[contains(@class,"sheet-section-accordion")]')
  if (await accordion.count()) {
    const isOpen = await accordion.evaluate(el => (el as HTMLDetailsElement).open)
    if (!isOpen) {
      await scrollCenterAndClick(accordion.locator('summary.sheet-accordion-summary'))
    }
  }
  await expect(row).toBeVisible()

  const input = row.locator(`input[name="${qId}"][value="${code}"]`)
  if (!(await input.isChecked())) {
    const label = row.locator(`label:has(input[name="${qId}"][value="${code}"])`)
    await scrollCenterAndClick(label)
  }
  if (!(qId === 'S01' && code !== 'Y')) {
    await expect(input).toBeChecked()
  }
}

async function completeSurvey(
  page: Page,
  answers: Record<string, string>,
  flow: FlowKind = 'CONTENT',
): Promise<'REPORT' | 'CONFLICT' | 'OUT' | 'UNSURE'> {
  if (flow !== 'CONTENT') {
    await page.locator(`label.flow-card:has(input[name="flow"][value="${flow}"])`).click()
  }
  await page.locator('#start').click()

  while (true) {
    if (await page.locator('.form-workbench').count()) {
      const earlyExit = await page.evaluate((ans: Record<string, string>) => {
        for (let guard = 0; guard < 200; guard++) {
          if (!document.querySelector('.form-workbench')) break
          const rows = Array.from(document.querySelectorAll<HTMLElement>('.q-row'))
          let clickedAny = false
          for (const row of rows) {
            const id = row.id
            const code = ans[id]
            if (!code) continue
            const input = row.querySelector<HTMLInputElement>(`input[name="${id}"][value="${code}"]`)
            if (!input || input.checked) continue
            const acc = row.closest<HTMLDetailsElement>('details.sheet-section-accordion')
            if (acc && !acc.open) {
              acc.querySelector<HTMLElement>('summary.sheet-accordion-summary')?.click()
            }
            const label = row.querySelector<HTMLLabelElement>(`label:has(input[name="${id}"][value="${code}"])`)
            if (!label) continue
            label.click()
            clickedAny = true
            if (id === 'S01' && code !== 'Y') {
              return code === 'N' ? ('OUT' as const) : ('UNSURE' as const)
            }
            break
          }
          if (!clickedAny) break
        }
        return null
      }, answers)

      if (earlyExit) return earlyExit
      await scrollCenterAndClick(page.locator('#sheet-next-btn'))
      continue
    }

    const summaryHeading = page.locator('h1.step-title', { hasText: 'Rà soát câu trả lời' })
    if (await summaryHeading.count()) {
      const viewBtn = page.getByRole('button', { name: 'Xem kết quả' })
      if (await viewBtn.isDisabled()) {
        return 'CONFLICT'
      }
      await viewBtn.click()
      await expect(page.locator('h1', { hasText: 'Kết quả tự đánh giá' })).toBeVisible()
      return 'REPORT'
    }

    throw new Error('Unexpected view state while completing survey')
  }
}

async function assertReportMatchesCase(page: Page, coreCase: CoreCase) {
  const { expected } = coreCase
  expect(expected.mode).toBe('REPORT')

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
    await expect(priorityCards.nth(i).locator('h3')).toContainText(`${firstThree[i]} ·`)
  }

  const byRule = expected.byRule ?? {}
  for (const [ruleId, expectedStatus] of Object.entries(byRule)) {
    const card = page.locator(`details.rule-card[data-rule="${ruleId}"]`)
    await expect(card).toHaveAttribute('data-status', expectedStatus)
  }

  const sanctionSet = new Set(expected.sanctionRefs ?? [])
  const sanctionRules = await page.locator('details.rule-card').evaluateAll(els =>
    els
      .filter(el => Array.from(el.querySelectorAll('.rule-section h3')).some(h => h.textContent === 'Điều khoản cần đối chiếu thêm'))
      .map(el => (el as HTMLElement).dataset.rule ?? ''),
  )
  expect(new Set(sanctionRules)).toEqual(sanctionSet)
}

test('static dist headers, core edition metadata, CSP connect-src block, and production draft-blocking', async ({ page, browser }) => {
  const guard = attachErrorGuards(page)
  const expectedHeaders = readExpectedHeaders()
  const response = await gotoHome(page)

  const actualHeaders = response.headers()
  for (const [key, val] of Object.entries(expectedHeaders)) {
    expect(actualHeaders[key]).toBe(val)
  }

  await expect(page.locator('#brand-badge')).toHaveText('Bản thử nội bộ · core')
  await expect(page.locator('#brand-home')).toContainText('Qoreveil')
  await expect(page.locator('#brand-home')).toContainText('Luật Tân Sơn')
  await expect(page.locator('.home-view')).toContainText('44 tiêu chí')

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

  // Verify production build (without --mode core) blocks draft release
  const tmpOutDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tuanthuso-prod-'))
  let prodServer: http.Server | null = null
  try {
    execFileSync('npx', ['vite', 'build', '--outDir', tmpOutDir], {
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
    await expect(prodPage.locator('h1')).toHaveText('Bản thử nội bộ chưa mở tại địa chỉ này')
    await expect(prodPage.locator('.blocked-reason-code')).toHaveText('Mã dừng: DRAFT_RELEASE')
    await expect(prodPage.locator('#start')).toHaveCount(0)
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

  // Verify A05-A12 never appear in Step 5 when A01=Y
  await page.getByRole('button', { name: 'Sửa câu trả lời' }).click()
  await page.locator('.cal-step-row[data-step="5"]').click()
  await expect(page.locator('#A01')).toBeVisible()
  for (const hiddenQ of ['A05', 'A06', 'A07', 'A08', 'A09', 'A10', 'A11', 'A12']) {
    await expect(page.locator(`#${hiddenQ}`)).toHaveCount(0)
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
  expect(await completeSurvey(page, t31.answers)).toBe('CONFLICT')
  await expect(page.locator('.warning-card h2')).toContainText('V1')
  await expect(page.getByRole('button', { name: 'Xem kết quả' })).toBeDisabled()
  await expect(page.locator('#summary-disabled-note')).toBeVisible()

  await gotoHome(page)
  const t03 = getCoreCase('T03')
  expect(await completeSurvey(page, t03.answers)).toBe('OUT')
  await expect(page.locator('h1')).toHaveText('Hoạt động ngoài phạm vi')

  await gotoHome(page)
  const t04 = getCoreCase('T04')
  expect(await completeSurvey(page, t04.answers)).toBe('UNSURE')
  await expect(page.locator('h1')).toHaveText('Chưa rõ phạm vi áp dụng')

  expect(guard.errors).toEqual([])
})

test('core P0 flows T30 (SC01 urgent alert) and T34 (43 UNKNOWN)', async ({ page }) => {
  const guard = attachErrorGuards(page)

  // T30 (S02=Y -> SC01 urgent alert banner + Tier 2 warning card)
  await gotoHome(page)
  const t30 = getCoreCase('T30')
  await page.locator('#start').click()
  await selectQuestionOption(page, 'S01', 'Y')
  await selectQuestionOption(page, 'S02', 'Y')
  await expect(page.locator('#S02-urgent')).toBeVisible()
  await expect(page.locator('#urgent')).toBeVisible()
  await expect(page.locator('#urgent')).toContainText('SC01')
  await gotoHome(page)
  expect(await completeSurvey(page, t30.answers)).toBe('REPORT')
  await assertReportMatchesCase(page, t30)
  await expect(page.locator('[data-tier="2"] .warning-card h2')).toContainText('Cảnh báo khẩn · SC01')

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
  await expect(page.locator('.overview-chips')).toContainText('Chuẩn bị mở beta')
  await expect(page.locator('[data-tier="2"] .context-callout.is-caution')).toBeVisible()

  await gotoHome(page)
  const t102 = getCoreCase('T102')
  expect(await completeSurvey(page, t102.answers, 'CONTENT')).toBe('REPORT')
  await assertReportMatchesCase(page, t102)
  await expect(page.locator('.overview-chips')).toContainText('Đã có người dùng thật')

  expect(guard.errors).toEqual([])
})

test('core P0 1.3 cases T108 (V1 conflict) and T116 (S04=U trace)', async ({ page }) => {
  const guard = attachErrorGuards(page)

  await gotoHome(page)
  const t108 = getCoreCase('T108')
  expect(await completeSurvey(page, t108.answers)).toBe('CONFLICT')
  await expect(page.locator('.warning-card h2')).toContainText('V1')
  await expect(page.getByRole('button', { name: 'Xem kết quả' })).toBeDisabled()

  await gotoHome(page)
  const t116 = getCoreCase('T116')
  expect(await completeSurvey(page, t116.answers)).toBe('REPORT')
  await assertReportMatchesCase(page, t116)
  const s04UnknownCard = page.locator('[data-tier="2"] .unknown-card', { hasText: 'S04 ·' })
  await expect(s04UnknownCard).toContainText('AI08')
  await expect(s04UnknownCard).toContainText('AN05')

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
  await xb01Card.locator('summary', { hasText: 'Sửa câu trả lời liên quan' }).click()
  await xb01Card.getByRole('button', { name: /^X06 ·/ }).click()

  // Stale report is immediately discarded
  await expect(page.locator('h1', { hasText: 'Kết quả tự đánh giá' })).toHaveCount(0)
  await expect(page.locator('#X06')).toBeVisible()

  await selectQuestionOption(page, 'X06', 'U')
  await page.getByRole('button', { name: 'Rà soát lại' }).click()
  await page.getByRole('button', { name: 'Xem kết quả' }).click()
  await expect(page.locator('h1', { hasText: 'Kết quả tự đánh giá' })).toBeVisible()

  await expect(page.locator('details.rule-card')).toHaveCount(44)
  await expect(page.locator('details.rule-card[data-rule="XB01"]')).toHaveAttribute('data-status', 'UNKNOWN')
  await expect(page.locator('details.rule-card[data-rule="HS05"]')).toHaveAttribute('data-status', 'NA')
  await expect(page.locator('details.rule-card[data-rule="XB01"] h3', { hasText: 'Điều khoản cần đối chiếu thêm' })).toHaveCount(0)
  await expect(page.locator('[data-tier="2"] .unknown-card', { hasText: 'X06 ·' })).toContainText('XB01')

  expect(guard.errors).toEqual([])
})

test('S03, S04, and parent-branch pruning clears hidden child answers cleanly', async ({ page }) => {
  const guard = attachErrorGuards(page)
  await gotoHome(page)
  await page.locator('#start').click()

  const t01 = getCoreCase('T01')
  // Step 1 (ORG / LIVE)
  for (const id of ['S01', 'S02', 'S03', 'S04']) {
    await selectQuestionOption(page, id, t01.answers[id])
  }
  await page.locator('#sheet-next-btn').click()

  // Step 2
  for (const id of ['D01', 'D02', 'D03']) {
    await selectQuestionOption(page, id, t01.answers[id])
  }
  await page.locator('#sheet-next-btn').click()

  // Step 3
  for (const id of ['P01', 'P02', 'P03', 'P04', 'P06', 'P07', 'P08', 'P09', 'P10']) {
    await selectQuestionOption(page, id, t01.answers[id])
  }
  await page.locator('#sheet-next-btn').click()

  // Step 4
  for (const id of ['E01', 'E02', 'E06', 'E07']) {
    await selectQuestionOption(page, id, t01.answers[id])
  }
  await page.locator('#sheet-next-btn').click()

  // Step 5 (C01=Y, C02=Y, A01=Y, A13=DUE, A14=Y)
  for (const id of ['C01', 'C02', 'C03', 'C04', 'C05', 'C06', 'C07', 'C08', 'C09', 'A01', 'A02', 'A03', 'A04', 'A13', 'A14']) {
    const code = id === 'C02' ? 'Y' : id === 'A13' ? 'DUE' : id === 'A14' ? 'Y' : t01.answers[id]
    await selectQuestionOption(page, id, code)
  }
  await scrollCenterAndClick(page.locator('#sheet-next-btn'))

  // Step 6 (X01=ABROAD, X04=Y)
  await selectQuestionOption(page, 'X01', 'ABROAD')
  await selectQuestionOption(page, 'X02', 'N')
  await selectQuestionOption(page, 'X03', 'N')
  await selectQuestionOption(page, 'X04', 'Y')
  await selectQuestionOption(page, 'X07', 'N')
  await scrollCenterAndClick(page.locator('#sheet-next-btn'))

  // Step 7 (N01=Y..N08=Y, H01=Y, H02=BOTH, H03=Y, H05=Y)
  for (const id of ['N01', 'N02', 'N03', 'N04', 'N05', 'N06', 'N07', 'N08', 'H01', 'H02', 'H03', 'H04', 'H05']) {
    await selectQuestionOption(page, id, t01.answers[id])
  }

  // Jump back to Step 1: test S04 LIVE -> PRE_BETA -> LIVE pruning (A13, A14, N08)
  await page.locator('.cal-step-row[data-step="1"]').click()
  await selectQuestionOption(page, 'S04', 'PRE_BETA')
  await expect(page.locator('#notice')).toContainText('Đã bỏ các câu không còn phù hợp')

  await page.locator('.cal-step-row[data-step="5"]').click()
  await expect(page.locator('#A13')).toHaveCount(0)
  await expect(page.locator('#A14')).toHaveCount(0)

  // Test C01=Y -> N -> Y clears C02
  await selectQuestionOption(page, 'C01', 'N')
  await expect(page.locator('#C02')).toHaveCount(0)
  await selectQuestionOption(page, 'C01', 'Y')
  await expect(page.locator('#C02 input:checked')).toHaveCount(0)

  // Jump to Step 1 and switch S04 back to LIVE -> A13 must be cleared
  await page.locator('.cal-step-row[data-step="1"]').click()
  await selectQuestionOption(page, 'S04', 'LIVE')
  await page.locator('.cal-step-row[data-step="5"]').click()
  await expect(page.locator('#A13 input:checked')).toHaveCount(0)

  // Jump to Step 1: switch S03 ORG -> INDIV -> ORG and verify child answers are cleared
  await page.locator('.cal-step-row[data-step="1"]').click()
  await selectQuestionOption(page, 'S03', 'INDIV')
  await selectQuestionOption(page, 'S03', 'ORG')

  await page.locator('.cal-step-row[data-step="4"]').click()
  for (const id of ['E01', 'E06', 'E07']) {
    await expect(page.locator(`#${id} input:checked`)).toHaveCount(0)
  }

  await page.locator('.cal-step-row[data-step="6"]').click()
  await expect(page.locator('#X04 input:checked')).toHaveCount(0)

  await page.locator('.cal-step-row[data-step="7"]').click()
  for (const id of ['N02', 'N07', 'H02', 'H05']) {
    await expect(page.locator(`#${id} input:checked`)).toHaveCount(0)
  }

  expect(guard.errors).toEqual([])
})

test('zero network requests after HOME, empty Web Storage/cookie/URL, and pagehide/pageshow reset', async ({ page, baseURL }) => {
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
  await assertCleanStorageAndUrl(page, expectedBase)

  // Visit consolidated info pages while preserving session, then return
  for (const pageId of ['scope', 'method', 'transparency', 'contact'] as const) {
    await page.locator(`footer [data-page="${pageId}"]`).click()
    await assertCleanStorageAndUrl(page, expectedBase)
  }
  await page.locator('#session-return').click()
  await expect(page.locator('h1', { hasText: 'Kết quả tự đánh giá' })).toBeVisible()

  // Export PDF offline
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Tải PDF' }).click(),
  ])
  const dlPath = await download.path()
  expect(dlPath).toBeTruthy()
  await assertCleanStorageAndUrl(page, expectedBase)
  expect(requestsAfterHome).toEqual([])

  // Simulate pagehide + bfcache pageshow (persisted=true)
  await page.evaluate(() => {
    window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }))
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))
  })
  await expect(page.locator('#start')).toBeVisible()
  await expect(page.locator('#session-bar')).toBeHidden()
  await assertCleanStorageAndUrl(page, expectedBase)

  // Verify starting a fresh survey has no preserved answers
  await page.locator('#start').click()
  await expect(page.locator('#S01 input:checked')).toHaveCount(0)

  page.off('request', onRequest)
  expect(guard.errors).toEqual([])
})

test('WEB04 progress indicator (Bước X/7 · Câu k/N) and missing-answer validation', async ({ page }) => {
  const guard = attachErrorGuards(page)
  await gotoHome(page)
  await page.locator('#start').click()

  await expect(page.locator('h1.step-title')).toHaveText('Bước 1/7 · Phạm vi')
  await expect(page.locator('#sheet-coord')).toHaveText('Đã trả lời 0/1 câu')
  await expect(page.locator('#cal-ratio-badge')).toHaveText('0 / 1')
  await expect(page.locator('#S01 .q-pos-badge')).toHaveText('Câu 1/1')

  // Answering S01=Y dynamically unlocks S02..S04 -> 1/4
  await selectQuestionOption(page, 'S01', 'Y')
  await expect(page.locator('#sheet-coord')).toHaveText('Đã trả lời 1/4 câu')
  await expect(page.locator('#cal-ratio-badge')).toHaveText('1 / 4')
  await expect(page.locator('#S01 .q-pos-badge')).toHaveText('Câu 1/4')
  await expect(page.locator('#S04 .q-pos-badge')).toHaveText('Câu 4/4')

  await selectQuestionOption(page, 'S02', 'N')
  await selectQuestionOption(page, 'S03', 'ORG')
  await selectQuestionOption(page, 'S04', 'LIVE')
  await expect(page.locator('#cal-ratio-badge')).toHaveText('4 / 4')
  await scrollCenterAndClick(page.locator('#sheet-next-btn'))

  // Step 2 initially shows 2 questions (D01, D02)
  await expect(page.locator('h1.step-title')).toHaveText('Bước 2/7 · Dữ liệu')
  await expect(page.locator('#cal-ratio-badge')).toHaveText('0 / 2')
  await expect(page.locator('#D02 .q-pos-badge')).toHaveText('Câu 2/2')

  // Selecting D01=BOTH dynamically opens D03, D04, D05 -> 5 questions
  await selectQuestionOption(page, 'D01', 'BOTH')
  await expect(page.locator('#cal-ratio-badge')).toHaveText('1 / 5')
  await expect(page.locator('#D05 .q-pos-badge')).toHaveText('Câu 5/5')

  // Selecting D02=CORE dynamically opens D06 -> 6 questions
  await selectQuestionOption(page, 'D02', 'CORE')
  await expect(page.locator('#cal-ratio-badge')).toHaveText('2 / 6')
  await expect(page.locator('#D06 .q-pos-badge')).toHaveText('Câu 6/6')

  // Clicking Continue with D03..D06 missing stays on Step 2, marks errors, updates aria-live, focuses D03
  await page.locator('#sheet-next-btn').click()
  await expect(page.locator('h1.step-title')).toHaveText('Bước 2/7 · Dữ liệu')

  const d03 = page.locator('.q-row#D03')
  await expect(d03).toHaveClass(/is-error/)
  await expect(page.locator('#D03-err')).toHaveText('Vui lòng chọn một phương án')
  const describedBy = await d03.locator('fieldset').getAttribute('aria-describedby')
  expect(describedBy?.split(/\s+/)).toContain('D03-err')

  const banner = page.locator('#validation-banner')
  await expect(banner).toHaveAttribute('aria-live', 'polite')
  await expect(banner).toContainText('Còn 4 câu chưa trả lời')
  await expect(banner).toContainText('D03')

  const activeInD03 = await page.evaluate(() => {
    const active = document.activeElement
    return Boolean(active && active.tagName === 'INPUT' && active.closest('#D03'))
  })
  expect(activeInD03).toBe(true)

  // Answering D03 clears its error immediately
  await selectQuestionOption(page, 'D03', 'Y')
  await expect(d03).not.toHaveClass(/is-error/)
  await expect(page.locator('#D03-err')).toHaveCount(0)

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
  const trigger = page.locator('#S01 .term-trigger').first()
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
  await page.locator('h1.step-title').hover()
  await expect(pop).toBeHidden()

  // Also check 320px overflow across info pages and results
  await page.setViewportSize({ width: 320, height: 640 })
  for (const pId of ['scope', 'method', 'transparency', 'contact'] as const) {
    await page.locator(`footer [data-page="${pId}"]`).click()
    const ok = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)
    expect(ok, `overflow on info page ${pId}`).toBe(true)
  }

  expect(guard.errors).toEqual([])
})

test('WEB05 consolidated info pages preserve URL & RAM survey, contact mailto composer + copy + pagehide reset', async ({ page, context, baseURL }) => {
  const guard = attachErrorGuards(page)
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await gotoHome(page)
  const expectedBase = baseURL ?? 'http://127.0.0.1:4179'

  // Start survey and answer Step 1 + D01 on Step 2
  await page.locator('#start').click()
  await selectQuestionOption(page, 'S01', 'Y')
  await selectQuestionOption(page, 'S02', 'N')
  await selectQuestionOption(page, 'S03', 'ORG')
  await selectQuestionOption(page, 'S04', 'LIVE')
  await page.locator('#sheet-next-btn').click()
  await selectQuestionOption(page, 'D01', 'OWNER')

  const expectedTitles: Record<'scope' | 'method' | 'transparency' | 'contact', string> = {
    scope: 'Phạm vi & văn bản luật đối chiếu',
    method: 'Cách làm & bảo mật dữ liệu',
    transparency: 'Cách làm & bảo mật dữ liệu',
    contact: 'Liên hệ & góp ý',
  }

  for (const pageId of ['scope', 'method', 'transparency', 'contact'] as const) {
    await page.locator(`footer [data-page="${pageId}"]`).click()
    await expect(page.locator('h1')).toHaveText(expectedTitles[pageId])
    if (pageId === 'transparency') {
      await expect(page.locator('#audit-release')).toHaveAttribute('open', '')
    }
    await expect(page.locator('#session-bar')).toBeVisible()
    await expect(page.locator('#session-bar-text')).toContainText('Đang tạm rời khảo sát · Bước 2/7')
    await expect(page.locator('#session-return')).toHaveText('Quay lại khảo sát đang làm')
    expect(page.url()).toBe(`${expectedBase}/`)
  }

  // Verify Contact page mailto composer (no <form>, valid mailto:, copy works, clears on pagehide)
  await expect(page.locator('form')).toHaveCount(0)
  await page.locator('button.ac-pill[data-topic="bug"]').click()
  await page.locator('#contact-rule').selectOption('XB01')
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
  await expect(page.locator('.ac-copy-status')).toContainText('Đã sao chép địa chỉ')
  const clipText = await page.evaluate(() => navigator.clipboard.readText())
  expect(clipText).toContain('XB01')
  expect(clipText).toContain('Kiem tra loi hien thi muc XB01')

  // Return to survey via context banner and verify RAM answers preserved
  await page.locator('#session-return').click()
  await expect(page.locator('h1.step-title')).toHaveText('Bước 2/7 · Dữ liệu')
  await expect(page.locator('#D01 input[name="D01"][value="OWNER"]')).toBeChecked()

  // Re-open contact page and fire pagehide -> note clears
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
  const durationSec = await page.locator('.btn').first().evaluate(el => {
    const raw = getComputedStyle(el).transitionDuration
    return Number.parseFloat(raw)
  })
  expect(durationSec).toBeLessThanOrEqual(0.001)

  // Trigger validation & glossary popover cleanly under reduced motion
  await page.locator('#sheet-next-btn').click()
  await expect(page.locator('#S01')).toHaveClass(/is-error/)
  await page.locator('#S01 .term-trigger').first().click()
  await expect(page.locator('#glossary-popover')).toBeVisible()

  expect(guard.errors).toEqual([])
})

test('WEB04 + WEB06 4-tier Results page, expand/collapse all, printAll (44 core criteria), and offline PDF export', async ({ page }) => {
  const guard = attachErrorGuards(page)
  await gotoHome(page)
  const t01 = getCoreCase('T01')
  expect(await completeSurvey(page, t01.answers)).toBe('REPORT')

  // Verify 4 tiers exist
  for (const tier of ['1', '2', '3', '4']) {
    await expect(page.locator(`[data-tier="${tier}"]`)).toBeVisible()
  }

  // Detail cards collapsed by default
  await expect(page.locator('details.rule-card')).toHaveCount(44)
  await expect(page.locator('details.rule-card[open]')).toHaveCount(0)

  // Expand all / Collapse all
  await page.getByRole('button', { name: 'Mở rộng tất cả' }).click()
  await expect(page.locator('details.rule-card[open]')).toHaveCount(44)
  await page.getByRole('button', { name: 'Thu gọn tất cả' }).click()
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
  await page.getByRole('button', { name: 'In để lưu PDF' }).click()
  const printedOpenCount = await page.evaluate(
    () => (window as unknown as { __printedOpenCount?: number }).__printedOpenCount ?? 0,
  )
  expect(printedOpenCount).toBe(44)
  // Filtered view restored after printAll
  await expect(page.locator('details.rule-card')).toHaveCount(4)
  await page.getByRole('button', { name: 'Xóa bộ lọc' }).click()
  await expect(page.locator('details.rule-card')).toHaveCount(44)

  // Check 320px viewport has no overflow on Results page
  await page.setViewportSize({ width: 320, height: 640 })
  const resOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)
  expect(resOverflow).toBe(true)
  await page.setViewportSize({ width: 1280, height: 800 })

  // Export PDF card & valid %PDF- download
  const exportCard = page.locator('.export-card')
  await expect(exportCard).toContainText('Xuất báo cáo PDF')
  await expect(exportCard.locator('.export-filename')).toContainText(/^tu-danh-gia-\d{4}-\d{2}-\d{2}\.pdf$/)
  await exportCard.locator('summary', { hasText: 'Xem trước cấu trúc tệp PDF (44 tiêu chí)' }).click()
  await expect(exportCard.locator('.export-preview-grid')).toBeVisible()

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    exportCard.getByRole('button', { name: 'Tải PDF' }).click(),
  ])
  expect(download.suggestedFilename()).toMatch(/^tu-danh-gia-\d{4}-\d{2}-\d{2}\.pdf$/)
  const pdfPath = await download.path()
  expect(pdfPath).toBeTruthy()
  const pdfBytes = fs.readFileSync(pdfPath!)
  expect(pdfBytes.subarray(0, 5).toString('ascii')).toBe('%PDF-')
  expect(pdfBytes.length).toBeGreaterThan(10_000)

  await expect(exportCard.locator('.export-open-link')).toBeVisible()
  await expect(exportCard.locator('.export-status')).toContainText('Đã tạo PDF')

  expect(guard.errors).toEqual([])
})
