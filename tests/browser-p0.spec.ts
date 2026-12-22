import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { expect, test, type Page, type Request } from '@playwright/test'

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

async function assertCleanStorageAndUrl(page: Page, expectedBaseUrl: string, expectedPath = '/') {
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
  expect(state.pathname).toBe(expectedPath)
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
  await expect(row).toBeVisible()

  const input = row.locator(`input[name="${qId}"][value="${code}"]`)
  if (!(await input.isChecked())) {
    const trigger = row.locator('.cloze-trigger')
    if (await trigger.count()) {
      await scrollCenterAndClick(trigger)
      await row.locator(`.cloze-opt[data-code="${code}"]`).click()
    } else {
      const label = row.locator(`label:has(input[name="${qId}"][value="${code}"])`)
      const dot = label.locator('.radio-dot')
      await scrollCenterAndClick((await dot.count()) ? dot : label)
    }
  }
  if (!(qId === 'S01' && code !== 'Y')) {
    await expect(input).toBeChecked()
  }
}

async function completeSurvey(
  page: Page,
  answers: Record<string, string>,
  _flow: FlowKind = 'CONTENT',
): Promise<'REPORT' | 'OUT' | 'UNSURE'> {
  await page.locator('#start').click()

  while (true) {
    if (await page.locator('h1', { hasText: 'Kết quả tự rà soát' }).count()) {
      return 'REPORT'
    }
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
            const trigger = row.querySelector<HTMLButtonElement>('.cloze-trigger')
            if (trigger) {
              trigger.click()
              const optBtn = row.querySelector<HTMLElement>(`.cloze-opt[data-code="${code}"]`)
              if (optBtn) {
                optBtn.click()
                clickedAny = true
                if (id === 'S01' && code !== 'Y') {
                  return code === 'N' ? ('OUT' as const) : ('UNSURE' as const)
                }
                break
              }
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

    const summaryHeading = page.locator('h1.step-title', { hasText: 'Xem lại & sửa câu trả lời' })
    if (await summaryHeading.count()) {
      const viewBtn = page.getByRole('button', { name: 'Quay lại kết quả' }).first()
      await expect(viewBtn).toBeEnabled()
      await viewBtn.click()
      await expect(page.locator('h1', { hasText: 'Kết quả tự rà soát' })).toBeVisible()
      return 'REPORT'
    }

    throw new Error('Unexpected view state while completing survey')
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
  await page.getByRole('button', { name: 'Xem lại & sửa câu trả lời' }).click()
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
  await expect(page.locator('#cal-jump-btn')).not.toHaveClass(/is-ready/)
  await page.locator('#sheet-next-btn').click()
  await expect(page.locator('.form-workbench')).toBeVisible()
  await expect(page.locator('#S01-scope-guide')).toContainText('Ngoài phạm vi rà soát của công cụ này')
  await expect(page.locator('.state-card')).toHaveCount(0)
  await page.locator('#cal-jump-btn').click()
  await expect(page.locator('.form-workbench')).toBeVisible()
  await expect(page.locator('.state-card')).toHaveCount(0)

  await gotoHome(page)
  const t04 = getCoreCase('T04')
  expect(await completeSurvey(page, t04.answers)).toBe('UNSURE')
  await expect(page.locator('#S01-scope-guide')).toContainText('Chưa rõ phạm vi áp dụng')
  await expect(page.locator('#cal-jump-btn')).not.toHaveClass(/is-ready/)
  await page.locator('#sheet-next-btn').click()
  await expect(page.locator('.form-workbench')).toBeVisible()
  await expect(page.locator('#S01-scope-guide')).toContainText('Chưa rõ phạm vi áp dụng')
  await expect(page.locator('.state-card')).toHaveCount(0)
  await page.locator('#cal-jump-btn').click()
  await expect(page.locator('.form-workbench')).toBeVisible()
  await expect(page.locator('.state-card')).toHaveCount(0)

  expect(guard.errors).toEqual([])
})

test('core P0 flows T30 (SC01 inline alert on Step 1, slim bar on Step 2+) and T34 (43 UNKNOWN)', async ({ page }) => {
  const guard = attachErrorGuards(page)

  // T30 (S02=Y -> inline alert directly below S02 on Step 1, NEVER top banner on Step 1; slim top reminder on Step 2)
  await gotoHome(page)
  const t30 = getCoreCase('T30')
  await page.locator('#start').click()
  await selectQuestionOption(page, 'S01', 'Y')
  await selectQuestionOption(page, 'S02', 'Y')
  await expect(page.locator('#S02-urgent')).toBeVisible()
  await expect(page.locator('#urgent')).toBeHidden()
  for (const id of ['S03', 'S04', 'P01', 'C01', 'A01', 'N01', 'H01']) {
    await selectQuestionOption(page, id, t30.answers[id])
  }
  await scrollCenterAndClick(page.locator('#sheet-next-btn'))
  await expect(page.locator('#urgent')).toBeVisible()
  await expect(page.locator('#urgent')).toContainText('Đang có dấu hiệu sự cố khẩn ở Bước 1.')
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
  await expect(page.locator('[data-section="attention"] .context-callout.is-caution')).toBeVisible()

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
  const s04UnknownCard = page.locator('[data-section="attention"] .unknown-card', {
    hasText: 'Đơn vị hiện đang ở giai đoạn hoạt động nào?',
  })
  await expect(s04UnknownCard).toContainText('Đánh giá tuân thủ hằng năm khi AI xử lý dữ liệu cá nhân')
  await expect(s04UnknownCard).toContainText('Nhật ký phục vụ điều tra, xử lý vi phạm')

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

  // Stale report is immediately discarded
  await expect(page.locator('h1', { hasText: 'Kết quả tự rà soát' })).toHaveCount(0)
  await expect(page.locator('#X06')).toBeVisible()

  await selectQuestionOption(page, 'X06', 'U')
  await page.locator('#sheet-return-results-btn').click()
  await expect(page.locator('h1', { hasText: 'Kết quả tự rà soát' })).toBeVisible()
  await page.locator('[data-filter-chip="ALL"]').click()

  await expect(page.locator('details.rule-card')).toHaveCount(44)
  await expect(page.locator('details.rule-card[data-rule="XB01"]')).toHaveAttribute('data-status', 'UNKNOWN')
  await expect(page.locator('details.rule-card[data-rule="HS05"]')).toHaveAttribute('data-status', 'NA')
  await expect(page.locator('details.rule-card[data-rule="XB01"] h3', { hasText: 'Điều khoản xử phạt tham khảo' })).toHaveCount(0)
  await expect(page.locator('[data-section="attention"] .unknown-card').first()).toBeVisible()

  expect(guard.errors).toEqual([])
})

test('S03, S04, and parent-branch pruning clears hidden child answers cleanly', async ({ page }) => {
  const guard = attachErrorGuards(page)
  await gotoHome(page)
  await page.locator('#start').click()

  const t01 = getCoreCase('T01')
  // Step 1 (Bức tranh đơn vị: ORG / LIVE + triage switches)
  for (const id of ['S01', 'S02', 'S03', 'S04', 'P01', 'C01', 'A01', 'N01', 'H01']) {
    await selectQuestionOption(page, id, t01.answers[id])
  }
  await page.locator('#sheet-next-btn').click()

  // Step 2 (Dữ liệu cá nhân)
  for (const id of ['P02', 'P03', 'P04', 'P06', 'P07', 'P08', 'P09', 'P10']) {
    await selectQuestionOption(page, id, t01.answers[id])
  }
  await page.locator('#sheet-next-btn').click()

  // Step 3 (Quy mô & miễn trừ)
  for (const id of ['E01', 'E02', 'E06', 'E07']) {
    await selectQuestionOption(page, id, t01.answers[id])
  }
  await page.locator('#sheet-next-btn').click()

  // Step 4 (Dịch vụ đám mây: C02..C09)
  for (const id of ['C02', 'C03', 'C04', 'C05', 'C06', 'C07', 'C08', 'C09']) {
    const code = id === 'C02' ? 'Y' : t01.answers[id]
    await selectQuestionOption(page, id, code)
  }
  await scrollCenterAndClick(page.locator('#sheet-next-btn'))

  // Step 5 (Trí tuệ nhân tạo (AI): A02..A14)
  for (const id of ['A02', 'A03', 'A04', 'A13', 'A14']) {
    const code = id === 'A13' ? 'DUE' : id === 'A14' ? 'Y' : t01.answers[id]
    await selectQuestionOption(page, id, code)
  }

  // Jump back to Step 1: test S04 LIVE -> PRE_BETA -> LIVE pruning (A13, A14)
  await page.locator('.cal-step-row[data-step="1"]').click()
  await selectQuestionOption(page, 'S04', 'PRE_BETA')
  await expect(page.locator('#notice')).toContainText('Đã ẩn các câu không còn phù hợp')

  await page.locator('.cal-step-row[data-step="5"]').click()
  await expect(page.locator('#A13')).toHaveCount(0)
  await expect(page.locator('#A14')).toHaveCount(0)

  // Jump to Step 1: switch S04 back to LIVE -> A13 must be cleared
  await page.locator('.cal-step-row[data-step="1"]').click()
  await selectQuestionOption(page, 'S04', 'LIVE')
  await page.locator('.cal-step-row[data-step="5"]').click()
  await expect(page.locator('#A13 input:checked')).toHaveCount(0)

  // Switch A01=N on Step 1 so X04 unlocks on Step 6, then proceed to Steps 6 & 7
  await page.locator('.cal-step-row[data-step="1"]').click()
  await selectQuestionOption(page, 'A01', 'N')
  await expect(page.locator('.cal-step-row[data-step="5"]')).toHaveCount(0)
  await page.locator('.cal-step-row[data-step="4"]').click()
  await scrollCenterAndClick(page.locator('#sheet-next-btn'))

  // Step 6 (Quản trị dữ liệu & Chuyển ra nước ngoài)
  for (const id of ['D01', 'D02', 'D03']) {
    await selectQuestionOption(page, id, t01.answers[id])
  }
  await selectQuestionOption(page, 'X01', 'ABROAD')
  await selectQuestionOption(page, 'X02', 'N')
  await selectQuestionOption(page, 'X03', 'N')
  await selectQuestionOption(page, 'X04', 'Y')
  await selectQuestionOption(page, 'X07', 'N')
  await scrollCenterAndClick(page.locator('#sheet-next-btn'))

  // Step 7 (An ninh mạng & Hệ thống tại VN)
  for (const id of ['N02', 'N03', 'N04', 'N05', 'N06', 'N07', 'N08', 'H02', 'H03', 'H04', 'H05']) {
    await selectQuestionOption(page, id, t01.answers[id])
  }

  // Test C01=Y -> N -> Y on Step 1 clears C02 on Step 4
  await page.locator('.cal-step-row[data-step="1"]').click()
  await selectQuestionOption(page, 'C01', 'N')
  await expect(page.locator('.cal-step-row[data-step="4"]')).toHaveCount(0)
  await selectQuestionOption(page, 'C01', 'Y')
  await page.locator('.cal-step-row[data-step="4"]').click()
  await expect(page.locator('#C02 input:checked')).toHaveCount(0)

  // Jump to Step 1: switch S03 ORG -> INDIV -> ORG and verify child answers are cleared
  await page.locator('.cal-step-row[data-step="1"]').click()
  await selectQuestionOption(page, 'S03', 'INDIV')
  await selectQuestionOption(page, 'S03', 'ORG')

  await page.locator('.cal-step-row[data-step="3"]').click()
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

  // Visit all 4 unified info pages while preserving session, then return
  for (const pageId of ['scope', 'privacy', 'about', 'contact'] as const) {
    await page.locator(`footer [data-page="${pageId}"]`).click()
    await assertCleanStorageAndUrl(page, expectedBase, `/${pageId}`)
  }
  await page.locator('#session-return').click()
  await expect(page.locator('h1', { hasText: 'Kết quả tự rà soát' })).toBeVisible()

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

  await expect(page.locator('h1.step-title')).toHaveText('Bức tranh đơn vị')
  await expect(page.locator('#sheet-coord')).toHaveCount(0)
  await expect(page.locator('.sheet-header .step-flow-pill')).toBeVisible()
  await expect(page.locator('#cal-ratio-badge')).toHaveText('Bước 1 / 1')
  await expect(page.locator('#cal-step-1-stat')).toHaveText('0/1')
  await expect(page.locator('#cal-q-rail .cal-q-label').first()).toHaveText('Phạm vi áp dụng')
  await expect(page.locator('#S01 .q-pos-badge')).toHaveText('Câu 1/1')

  // Answering S01=Y dynamically unlocks S02..H01 (except C01) -> 1/8 and activates Step 6 -> 1/2
  await selectQuestionOption(page, 'S01', 'Y')
  await expect(page.locator('#cal-ratio-badge')).toHaveText('Bước 1 / 2')
  await expect(page.locator('#cal-step-1-stat')).toHaveText('1/8')
  await expect(page.locator('#S01 .q-pos-badge')).toHaveText('Câu 1/8')
  await expect(page.locator('#H01 .q-pos-badge')).toHaveText('Câu 8/8')

  await selectQuestionOption(page, 'S02', 'N')
  await selectQuestionOption(page, 'S03', 'ORG')
  await selectQuestionOption(page, 'S04', 'LIVE')
  // P01=Y unlocks C01 on Step 1 -> 9 questions
  await selectQuestionOption(page, 'P01', 'Y')
  await expect(page.locator('#cal-step-1-stat')).toHaveText('5/9')

  await selectQuestionOption(page, 'C01', 'Y')
  await selectQuestionOption(page, 'A01', 'Y')
  await selectQuestionOption(page, 'N01', 'Y')
  await selectQuestionOption(page, 'H01', 'Y')
  await expect(page.locator('#cal-ratio-badge')).toHaveText('Bước 1 / 7')
  await expect(page.locator('#cal-step-1-stat')).toHaveText('9/9')
  await scrollCenterAndClick(page.locator('#sheet-next-btn'))
  await expect(page.locator('h1.step-title')).toHaveText('Dữ liệu cá nhân')
  await expect(page.locator('#cal-ratio-badge')).toHaveText('Bước 2 / 7')

  // Narrow back to 2 active steps (1: Bức tranh đơn vị, 6: Quản trị dữ liệu & Chuyển ra nước ngoài) to test D01..D05
  await page.locator('.cal-step-row[data-step="1"]').click()
  await selectQuestionOption(page, 'P01', 'N')
  await selectQuestionOption(page, 'A01', 'N')
  await selectQuestionOption(page, 'N01', 'N')
  await selectQuestionOption(page, 'H01', 'N')
  await expect(page.locator('#cal-ratio-badge')).toHaveText('Bước 1 / 2')
  await expect(page.locator('#cal-step-1-stat')).toHaveText('8/8')
  await scrollCenterAndClick(page.locator('#sheet-next-btn'))

  // Step 6 initially shows 2 questions (D01, D02) when P01=N
  await expect(page.locator('h1.step-title')).toHaveText('Quản trị dữ liệu & Chuyển ra nước ngoài')
  await expect(page.locator('#cal-ratio-badge')).toHaveText('Bước 2 / 2')
  await expect(page.locator('#cal-step-6-stat')).toHaveText('0/2')
  await expect(page.locator('#D02 .q-pos-badge')).toHaveText('Câu 2/2')

  // Selecting D01=BOTH dynamically opens D03, D04, D05 -> 5 questions
  await selectQuestionOption(page, 'D01', 'BOTH')
  await expect(page.locator('#cal-step-6-stat')).toHaveText('1/5')
  await expect(page.locator('#D05 .q-pos-badge')).toHaveText('Câu 5/5')

  // Opening D03 cloze menu elevates row stacking above D04 without overlap
  await page.locator('#D03 .cloze-trigger').click()
  await expect(page.locator('.q-row#D03')).toHaveClass(/has-open-menu/)
  await expect(page.locator('#D03 .cloze-menu')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.q-row#D03')).not.toHaveClass(/has-open-menu/)

  // Selecting D02=CORE opens D06 on Step 6 -> 6 questions total
  await selectQuestionOption(page, 'D02', 'CORE')
  await expect(page.locator('#cal-step-6-stat')).toHaveText('2/6')

  // Clicking Finish with D03..D06 missing stays on Step 6, marks errors, updates aria-live, focuses D03 trigger
  await page.locator('#sheet-next-btn').click()
  await expect(page.locator('h1.step-title')).toHaveText('Quản trị dữ liệu & Chuyển ra nước ngoài')

  const d03 = page.locator('.q-row#D03')
  await expect(d03).toHaveClass(/is-error/)
  await expect(page.locator('#D03-err')).toHaveText('Chọn một phương án.')
  const describedBy = await d03.locator('fieldset').getAttribute('aria-describedby')
  expect(describedBy?.split(/\s+/)).toContain('D03-err')

  const banner = page.locator('#validation-banner')
  await expect(banner).toHaveAttribute('aria-live', 'polite')
  await expect(banner).toContainText('Còn 4 câu chưa chọn bên dưới.')

  const activeInD03 = await page.evaluate(() => {
    const active = document.activeElement
    return Boolean(active && active.closest('#D03'))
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

  // Also check 320px overflow across 4 unified info pages
  await page.setViewportSize({ width: 320, height: 640 })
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

  // Start survey and answer Step 1 + P02 on Step 2
  await page.locator('#start').click()
  const navXForm = Math.round((await page.locator('.site-nav').boundingBox())!.x)
  expect(navXForm).toBe(navXHome)
  for (const [id, code] of [
    ['S01', 'Y'],
    ['S02', 'N'],
    ['S03', 'ORG'],
    ['S04', 'LIVE'],
    ['P01', 'Y'],
    ['C01', 'Y'],
    ['A01', 'Y'],
    ['N01', 'Y'],
    ['H01', 'Y'],
  ] as const) {
    await selectQuestionOption(page, id, code)
  }
  await scrollCenterAndClick(page.locator('#sheet-next-btn'))
  await selectQuestionOption(page, 'P02', 'CTRL')

  const expectedTitles: Record<'scope' | 'privacy' | 'about' | 'contact', string> = {
    scope: 'Phạm vi & Pháp lý',
    privacy: 'Quyền riêng tư',
    about: 'Giới thiệu & Minh bạch',
    contact: 'Liên hệ & Góp ý',
  }

  for (const pageId of ['scope', 'privacy', 'about', 'contact'] as const) {
    await page.locator(`footer [data-page="${pageId}"]`).click()
    await expect(page.locator('h1')).toHaveText(expectedTitles[pageId])
    const navXPaused = Math.round((await page.locator('.site-nav').boundingBox())!.x)
    expect(navXPaused).toBe(navXHome)
    await expect(page.locator('#session-bar')).toBeVisible()
    await expect(page.locator('#session-bar-text')).toContainText('Đang tạm dừng · Bước 2/7')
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

  // Return to survey via context banner and verify RAM answers preserved
  await page.locator('#session-return').click()
  await expect(page.locator('h1.step-title')).toHaveText('Dữ liệu cá nhân')
  await expect(page.locator('#P02 input[name="P02"][value="CTRL"]')).toBeChecked()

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

test('WEB04 + WEB06 4-part Results page, expand/collapse all, printAll (44 core criteria), and offline PDF export', async ({ page }) => {
  const guard = attachErrorGuards(page)
  await gotoHome(page)
  const t01 = getCoreCase('T01')
  expect(await completeSurvey(page, t01.answers)).toBe('REPORT')

  // Verify 4 natural sections exist
  for (const sec of ['overview', 'attention', 'priorities', 'duties']) {
    await expect(page.locator(`[data-section="${sec}"]`)).toBeVisible()
  }

  // Switch to ALL to verify expand/collapse across all 44 criteria
  await page.locator('[data-filter-chip="ALL"]').click()
  await expect(page.locator('details.rule-card')).toHaveCount(44)
  await expect(page.locator('details.rule-card[open]')).toHaveCount(0)

  // Expand all / Collapse all
  await page.getByRole('button', { name: 'Mở tất cả' }).click()
  await expect(page.locator('details.rule-card[open]')).toHaveCount(44)
  await page.getByRole('button', { name: 'Thu gọn' }).click()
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
  await page.locator('.export-card').getByRole('button', { name: 'In', exact: true }).click()
  const printedOpenCount = await page.evaluate(
    () => (window as unknown as { __printedOpenCount?: number }).__printedOpenCount ?? 0,
  )
  expect(printedOpenCount).toBe(44)
  // Filtered view restored after printAll
  await expect(page.locator('details.rule-card')).toHaveCount(4)
  await page.getByRole('button', { name: 'Xóa lọc' }).click()
  await expect(page.locator('[data-filter-chip="ACTIONABLE"]')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('details.rule-card')).toHaveCount(6)

  // Check 320px viewport has no overflow on Results page
  await page.setViewportSize({ width: 320, height: 640 })
  const resOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)
  expect(resOverflow).toBe(true)
  await page.setViewportSize({ width: 1280, height: 800 })

  // Export PDF split-button dock & valid %PDF- / .docx / .md downloads
  const exportCard = page.locator('.export-card')
  await expect(exportCard).toContainText('Lưu báo cáo')
  await expect(exportCard.locator('.export-filename')).toContainText(/^tu-ra-soat-\d{4}-\d{2}-\d{2}$/)
  await exportCard.locator('summary', { hasText: 'Cấu trúc tệp' }).click()
  await expect(exportCard.locator('.export-preview-grid')).toBeVisible()
  await expect(exportCard.locator('.export-preview-grid')).toContainText(/tu-ra-soat-\d{4}-\d{2}-\d{2}\.pdf/)
  await expect(exportCard.locator('.export-preview-grid')).toContainText(/tu-ra-soat-\d{4}-\d{2}-\d{2}\.docx/)
  await expect(exportCard.locator('.export-preview-grid')).toContainText(/tu-ra-soat-\d{4}-\d{2}-\d{2}\.md/)

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    exportCard.getByRole('button', { name: 'Tải PDF' }).click(),
  ])
  expect(download.suggestedFilename()).toMatch(/^tu-ra-soat-\d{4}-\d{2}-\d{2}\.pdf$/)
  const pdfPath = await download.path()
  expect(pdfPath).toBeTruthy()
  const pdfBytes = fs.readFileSync(pdfPath!)
  expect(pdfBytes.subarray(0, 5).toString('ascii')).toBe('%PDF-')
  expect(pdfBytes.length).toBeGreaterThan(10_000)

  await expect(exportCard.locator('.export-open-link')).toBeVisible()
  await expect(exportCard.locator('.export-status')).toContainText('Đã tạo PDF A4')

  const formatToggle = exportCard.getByRole('button', { name: 'Chọn định dạng khác' })
  await formatToggle.focus()
  await page.keyboard.press('ArrowDown')
  await expect(exportCard.getByRole('menu')).toBeVisible()
  await expect(exportCard.getByRole('menuitem', { name: /PDF A4/ })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(exportCard.getByRole('menu')).toBeHidden()
  await expect(formatToggle).toBeFocused()

  await formatToggle.click()
  const [docxDownload] = await Promise.all([
    page.waitForEvent('download'),
    exportCard.getByRole('menuitem', { name: /Word/ }).click(),
  ])
  expect(docxDownload.suggestedFilename()).toMatch(/^tu-ra-soat-\d{4}-\d{2}-\d{2}\.docx$/)
  const docxPath = await docxDownload.path()
  expect(docxPath).toBeTruthy()
  const docxBytes = fs.readFileSync(docxPath!)
  expect(docxBytes.subarray(0, 4).toString('ascii')).toBe('PK\u0003\u0004')
  expect(docxBytes.length).toBeGreaterThan(10_000)
  await expect(exportCard.locator('.export-status')).toContainText(/Đã tạo tệp tu-ra-soat-\d{4}-\d{2}-\d{2}\.docx/)

  await formatToggle.click()
  const [mdDownload] = await Promise.all([
    page.waitForEvent('download'),
    exportCard.getByRole('menuitem', { name: /Markdown/ }).click(),
  ])
  expect(mdDownload.suggestedFilename()).toMatch(/^tu-ra-soat-\d{4}-\d{2}-\d{2}\.md$/)
  const mdBytes = fs.readFileSync((await mdDownload.path())!, 'utf8')
  expect(mdBytes).toContain('## Mục lục')
  expect(mdBytes).toContain('44 nghĩa vụ')

  expect(guard.errors).toEqual([])
})

test('T3: Results Copy 3 priorities, Bottom Action Bar, and Zero-PII Luật Tân Sơn mailto handoff', async ({ page }) => {
  const guard = attachErrorGuards(page)
  await gotoHome(page)
  const t01 = getCoreCase('T01')
  expect(await completeSurvey(page, t01.answers)).toBe('REPORT')

  const copyBriefBtn = page.locator('.res-copy-brief-btn')
  await expect(copyBriefBtn).toBeVisible()

  const bottomBar = page.locator('[data-section="bottom-actions"]')
  await expect(bottomBar).toBeVisible()
  const mailto = bottomBar.locator('.res-handoff-mailto')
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

test('T4: Home 1-click sample preview (T103 default -> T101 -> T01) is read-only, preserves paused survey, and makes 0 network requests', async ({ page, baseURL }) => {
  const guard = attachErrorGuards(page)
  const requestsAfterHome: string[] = []
  let tracking = false
  page.on('request', req => {
    if (tracking && baseURL && !req.url().startsWith('data:') && !req.url().startsWith('blob:')) {
      requestsAfterHome.push(`${req.method()} ${req.url()}`)
    }
  })

  await gotoHome(page)
  // Verify 3-tab live dossier switches cleanly by click and keyboard before starting survey
  await expect(page.locator('#home-tab-T103')).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('#home-dossier-panel')).toHaveAttribute('aria-labelledby', 'home-tab-T103')
  await page.locator('#home-tab-T101').click()
  await expect(page.locator('#home-tab-T101')).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('#home-dossier-panel')).toHaveAttribute('aria-labelledby', 'home-tab-T101')
  await expect(page.locator('.d1a-open-full-btn')).toHaveAttribute('data-sample', 'T101')
  await page.locator('#home-tab-T101').press('ArrowRight')
  await expect(page.locator('#home-tab-T01')).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('#home-tab-T01')).toBeFocused()
  await expect(page.locator('.d1a-open-full-btn')).toHaveAttribute('data-sample', 'T01')

  // Start a real survey and answer Step 1 (S01=Y, S02=N, S03=ORG, S04=LIVE)
  await page.locator('#start').click()
  await selectQuestionOption(page, 'S01', 'Y')
  await selectQuestionOption(page, 'S02', 'N')
  await selectQuestionOption(page, 'S03', 'ORG')
  await selectQuestionOption(page, 'S04', 'LIVE')

  // Return to Home via brand button and start tracking network
  tracking = true
  await page.locator('#brand-home').click()
  await expect(page.locator('#session-bar')).toBeVisible()

  // Open T103 default sample preview
  await page.locator('#open-sample-btn').click()
  await expect(page.locator('.sample-preview-banner')).toBeVisible()
  await expect(page.locator('.sample-preview-banner')).toContainText('Hộ kinh doanh')
  await expect(page.locator('#session-bar')).toBeVisible()
  await expect(page.locator('.rule-edit-link')).toHaveCount(0)

  // Switch to T101 sample
  await page.locator('.sample-switch-btn[data-sample="T101"]').click()
  await expect(page.locator('.sample-preview-banner')).toContainText('vibe coding')

  // Switch to T01 sample
  await page.locator('.sample-switch-btn[data-sample="T01"]').click()
  await expect(page.locator('.sample-preview-banner')).toContainText('SaaS')

  // Return to paused real survey via session bar and verify S03=ORG is intact
  await page.locator('#session-return').click()
  await expect(page.locator('input[name="S03"][value="ORG"]')).toBeChecked()
  expect(requestsAfterHome).toEqual([])
  expect(guard.errors).toEqual([])
})
