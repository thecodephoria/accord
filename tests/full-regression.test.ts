import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import zlib from 'node:zlib'
import { chromium, devices, expect as pwExpect, firefox, webkit, type Browser, type Locator, type Page, type Request } from '@playwright/test'
import { PDFDocument, PDFDict, PDFName, PDFString } from 'pdf-lib'
import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest'
import boundaries from '../data/boundaries.json'
import fullCases from '../data/cases.json'
import coreCases from '../data/core-cases.json'
import decision81 from '../data/decision-81.json'
import phase1Json from '../data/phase1.json'
import reportT01Fixture from '../fixtures/report.T01.json'
import reportT101Fixture from '../fixtures/report.T101.json'
import type { Policy } from '../web/src/lookup'
import type { Answers, Edition, FlowKind, Outcome, Report, Status, Tri } from '../web/src/types'
import { readZip, xmlText, zipText } from './zip-helper'

const REPO_ROOT = path.resolve(import.meta.dirname, '..')
const BUILD_CORE_DIR = path.join(REPO_ROOT, 'build', 'core')
const BUILD_FULL_DIR = path.join(REPO_ROOT, 'build', 'full')
const NOW = new Date('2026-12-18T10:00:00+07:00')
const SEED = 14122026
const RANDOM_RUNS = 10_000
const MAX_GZIP_BYTES = 2 * 1024 * 1024 // 2 MiB
const STATUSES: readonly Status[] = ['GAP', 'REVIEW', 'UNKNOWN', 'OK', 'EXEMPT', 'NA']

interface LeanCaseOutput {
  id: string
  mode: 'REPORT' | 'INCOMPLETE' | 'OUT' | 'UNSURE'
  entityKind?: string
  stage?: string
  byRule?: Record<string, Status>
  counts?: Record<Status, number>
  firstThree?: string[]
  sanctionRefs?: string[]
  errors?: string[]
}

interface BundleManifest {
  manifestVersion: number
  schemaVersion: number
  guidanceVersion: number
  release: string
  edition: Edition
  asOf: string
  validFrom: string
  validUntilExclusive: string
  state: string
  reviewed: boolean
  enableZ: boolean
  reconciledZ: boolean
  sources: string[]
  ruleIds: string[]
  questionIds: string[]
  sanctions: Array<{
    rule: string
    source: string
    pin: string
    guide: string
    requireStatus: string
    requireStage: string
  }>
  policySha256: string
  guidanceSha256: string
}

interface BuildReleaseApi {
  validateReleaseInputs: (opts: Record<string, unknown>) => {
    profile: Edition
    bundleDir: string
    manifest: BundleManifest
    policySha256: string
    guidanceSha256: string
    today: string
  }
  validateDistDirectory: (
    distDir: string,
    info: { profile: Edition; release: string; policySha256: string },
  ) => { fileCount: number; rawBytes: number; gzipBytes: number; files: string[] }
  buildRelease: (opts: Record<string, unknown>) => {
    outDir: string
    fileCount: number
    rawBytes: number
    gzipBytes: number
    policySha256: string
  }
  sha256Utf8: (text: string) => string
}

type GateModule = typeof import('../web/src/gate')
type GuidanceModule = typeof import('../web/src/guidance')
type SessionModule = typeof import('../web/src/session')
type LookupModule = typeof import('../web/src/lookup')
type ReportModule = typeof import('../web/src/report')

interface LoadedBundle {
  policyRaw: string
  guidanceRaw: string
  manifestRaw: string
  policy: Policy
  manifest: BundleManifest
  gate: GateModule
  guidance: GuidanceModule
  session: SessionModule
  lookup: LookupModule
  report: ReportModule
}

interface StaticServerHandle {
  url: string
  distDir: string
  rawBytes: number
  gzipBytes: number
  files: string[]
  close: () => Promise<void>
}

function sha256Hex(raw: string): string {
  return createHash('sha256').update(Buffer.from(raw, 'utf8')).digest('hex')
}

function makeRng(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function percentile(values: number[], p: number): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)
  return sorted[Math.max(0, idx)]
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid]
}

function ensureProfileBundle(profile: Edition): string {
  const dir = profile === 'core' ? BUILD_CORE_DIR : BUILD_FULL_DIR
  const required = ['policy.json', 'guidance.json', 'manifest.json'].map((f) => path.join(dir, f))
  if (!required.every((p) => fs.existsSync(p))) {
    execFileSync('lake', ['exe', 'exportPolicy', '--profile', profile, '--out', `build/${profile}`], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      stdio: 'pipe',
    })
  }
  return dir
}

async function loadBundleRuntime(profile: Edition): Promise<LoadedBundle> {
  const dir = ensureProfileBundle(profile)
  const policyRaw = fs.readFileSync(path.join(dir, 'policy.json'), 'utf8')
  const guidanceRaw = fs.readFileSync(path.join(dir, 'guidance.json'), 'utf8')
  const manifestRaw = fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8')
  const policy = JSON.parse(policyRaw) as Policy
  const manifest = JSON.parse(manifestRaw) as BundleManifest

  vi.resetModules()
  vi.doMock('../fixtures/policy.preview.json?raw', () => ({ default: policyRaw }))
  vi.doMock('../data/guidance.json?raw', () => ({ default: guidanceRaw }))
  vi.doMock('../fixtures/manifest.preview.json', () => ({ default: manifest }))
  vi.doMock('../web/src/gate', async (importOriginal) => {
    const actual = await importOriginal<GateModule>()
    await actual.ready
    return {
      ...actual,
      allowed: (now: Date, sessionAgeMinutes = 0): boolean => actual.allowed(now, sessionAgeMinutes),
    }
  })

  const gate = await import('../web/src/gate')
  expect(await gate.ready).toBe(true)
  expect(gate.edition).toBe(profile)

  const guidance = await import('../web/src/guidance')
  const session = await import('../web/src/session')
  const lookup = await import('../web/src/lookup')
  const report = await import('../web/src/report')

  return { policyRaw, guidanceRaw, manifestRaw, policy, manifest, gate, guidance, session, lookup, report }
}

function outcomeToComparable(id: string, outcome: Outcome): LeanCaseOutput {
  if (outcome.mode === 'REPORT') {
    const r: Report = outcome.report
    const byRule = Object.fromEntries(r.findings.map((f) => [f.id, f.status]))
    return {
      id,
      mode: 'REPORT',
      entityKind: r.entityKind,
      stage: r.stage,
      byRule,
      counts: { ...r.counts },
      firstThree: [...r.firstThree],
      sanctionRefs: [...r.sanctionRefs],
    }
  }
  if (outcome.mode === 'INCOMPLETE') {
    return { id, mode: outcome.mode, errors: [...outcome.errors] }
  }
  if (outcome.mode === 'OUT' || outcome.mode === 'UNSURE') {
    return { id, mode: outcome.mode }
  }
  throw new Error(`Unexpected BLOCKED outcome for ${id}`)
}

function runLeanEvalCases(
  profile: Edition,
  inputPath: string,
  outputPath: string,
  extraArgs: string[] = [],
): LeanCaseOutput[] {
  const args = ['exe', 'evalCases', '--profile', profile, ...extraArgs, inputPath, outputPath]
  execFileSync('lake', args, {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    maxBuffer: 48 * 1024 * 1024,
  })
  return JSON.parse(fs.readFileSync(outputPath, 'utf8')) as LeanCaseOutput[]
}

function projectAnswersToCore(answers: Record<string, unknown>): Answers {
  const excluded = new Set(phase1Json.profiles.core.excludedQuestions)
  return Object.fromEntries(
    Object.entries(answers).filter(([k, v]) => !excluded.has(k) && typeof v === 'string'),
  ) as Answers
}

function readSecurityHeaders(): Record<string, string> {
  const raw = fs.readFileSync(path.join(REPO_ROOT, 'web', 'public', '_headers'), 'utf8')
  const out: Record<string, string> = {}
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('/*') || trimmed.startsWith('#')) continue
    const idx = trimmed.indexOf(':')
    if (idx > 0) out[trimmed.slice(0, idx).trim()] = trimmed.slice(idx + 1).trim()
  }
  return out
}

function walkFiles(dir: string): string[] {
  const out: string[] = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walkFiles(full))
    else if (entry.isFile()) out.push(full)
  }
  return out.sort()
}

function measureDirSize(dir: string): { rawBytes: number; gzipBytes: number; files: string[] } {
  let rawBytes = 0
  let gzipBytes = 0
  const files: string[] = []
  for (const absPath of walkFiles(dir)) {
    const rel = path.relative(dir, absPath).replace(/\\/g, '/')
    files.push(rel)
    const buf = fs.readFileSync(absPath)
    rawBytes += buf.length
    gzipBytes += zlib.gzipSync(buf, { level: 9 }).length
  }
  return { rawBytes, gzipBytes, files }
}

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
}

async function buildAndServeDist(
  mode: Edition,
  outDir: string,
  bundleDirOverride?: string,
): Promise<StaticServerHandle> {
  const viteBin = path.join(REPO_ROOT, 'node_modules', '.bin', process.platform === 'win32' ? 'vite.cmd' : 'vite')
  execFileSync(viteBin, ['build', '--mode', mode, '--outDir', outDir], {
    cwd: REPO_ROOT,
    stdio: 'pipe',
    env: bundleDirOverride ? { ...process.env, TUANTHUSO_BUNDLE_DIR: bundleDirOverride } : process.env,
  })

  const stats = measureDirSize(outDir)
  const securityHeaders = readSecurityHeaders()

  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent((req.url || '/').split('?')[0])
    const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '')
    const target = path.resolve(outDir, rel)
    if (target !== outDir && !target.startsWith(outDir + path.sep)) {
      res.writeHead(403, securityHeaders)
      res.end('Forbidden')
      return
    }
    if (!fs.existsSync(target) || fs.statSync(target).isDirectory()) {
      res.writeHead(404, securityHeaders)
      res.end('Not found')
      return
    }
    const ext = path.extname(target).toLowerCase()
    res.writeHead(200, {
      ...securityHeaders,
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    })
    fs.createReadStream(target).pipe(res)
  })

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()))
  const addr = server.address()
  if (!addr || typeof addr === 'string') throw new Error('Failed to bind static server')

  return {
    url: `http://127.0.0.1:${addr.port}`,
    distDir: outDir,
    ...stats,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  }
}

function resolveChromiumExecutable(): string | undefined {
  const defaultPath = chromium.executablePath()
  if (fs.existsSync(defaultPath)) return undefined
  const cacheDir = process.env.PLAYWRIGHT_BROWSERS_PATH || path.join(os.homedir(), 'Library', 'Caches', 'ms-playwright')
  if (!fs.existsSync(cacheDir)) return undefined
  const dirs = fs.readdirSync(cacheDir).sort().reverse()
  for (const dir of dirs) {
    if (!dir.startsWith('chromium_headless_shell-')) continue
    for (const arch of ['chrome-headless-shell-mac-arm64', 'chrome-headless-shell-mac-x64', 'chrome-headless-shell-linux']) {
      const candidate = path.join(cacheDir, dir, arch, 'chrome-headless-shell')
      if (fs.existsSync(candidate)) return candidate
    }
  }
  for (const dir of dirs) {
    if (!dir.startsWith('chromium-')) continue
    for (const arch of ['chrome-mac-arm64', 'chrome-mac-x64']) {
      const candidate = path.join(
        cacheDir,
        dir,
        arch,
        'Google Chrome for Testing.app',
        'Contents',
        'MacOS',
        'Google Chrome for Testing',
      )
      if (fs.existsSync(candidate)) return candidate
    }
  }
  return undefined
}

async function launchBrowserEngine(
  kind: 'chromium' | 'chrome' | 'msedge' | 'firefox' | 'webkit',
): Promise<{ browser: Browser | null; version: string; skipReason?: string }> {
  try {
    if (kind === 'chromium') {
      const executablePath = resolveChromiumExecutable()
      const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) })
      return { browser, version: browser.version() }
    }
    if (kind === 'chrome' || kind === 'msedge') {
      const browser = await chromium.launch({ channel: kind, headless: true })
      return { browser, version: browser.version() }
    }
    if (kind === 'firefox') {
      if (!fs.existsSync(firefox.executablePath())) {
        return { browser: null, version: '', skipReason: 'Playwright firefox binary not installed in local cache' }
      }
      const browser = await firefox.launch({ headless: true })
      return { browser, version: browser.version() }
    }
    if (!fs.existsSync(webkit.executablePath())) {
      return { browser: null, version: '', skipReason: 'Playwright webkit binary not installed in local cache' }
    }
    const browser = await webkit.launch({ headless: true })
    return { browser, version: browser.version() }
  } catch (err) {
    return {
      browser: null,
      version: '',
      skipReason: err instanceof Error ? err.message.split('\n')[0] : String(err),
    }
  }
}

function attachErrorGuards(page: Page): { errors: string[] } {
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`)
  })
  return { errors }
}

async function gotoHome(page: Page, baseUrl: string): Promise<void> {
  if (page.url().startsWith(baseUrl)) {
    // Leave the app first so its pagehide persist cannot refill the cleared session.
    await page.goto(`${baseUrl}/favicon.svg`)
    await page.evaluate(() => window.sessionStorage.clear())
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const res = await page.goto(`${baseUrl}/`)
  expect(res?.status()).toBe(200)
  await pwExpect(page.locator('#start')).toBeVisible()
}

async function scrollCenterAndClick(locator: Locator): Promise<void> {
  await locator.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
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
  if (screen === 'CHK_CLOUD') return answers.C01 === 'N' ? ['none'] : answers.C01 === 'U' ? ['unsure'] : ['cloud_office']
  if (screen === 'CHK_AI') return answers.A01 === 'N' ? ['none'] : answers.A01 === 'U' ? ['unsure'] : ['ai_paste']
  if (screen === 'CHK_ONLINE') return answers.N01 === 'N' ? ['none'] : answers.N01 === 'U' ? ['unsure'] : ['web_portal']
  return []
}

async function ensureSurveyStarted(page: Page): Promise<void> {
  const shell = page.locator('.tf-shell')
  if ((await shell.count()) === 0) {
    await page.locator('#start').click()
    await shell.waitFor({ state: 'visible' })
  }
  if ((await shell.getAttribute('data-mode')) === 'briefing') {
    const startBtn = page.locator('#tf-start-btn')
    await pwExpect(startBtn).toBeEnabled()
    await startBtn.click()
    await pwExpect(shell).toHaveAttribute('data-mode', 'question')
  }
}

async function gotoSurveyScreen(page: Page, target: string): Promise<void> {
  await ensureSurveyStarted(page)
  const shell = page.locator('.tf-shell')
  if ((await shell.getAttribute('data-screen')) === target) return
  const toc = page.locator('#tf-toc-btn')
  if ((await toc.getAttribute('aria-expanded')) !== 'true') await toc.click()
  const btn = page.locator(`.tf-drawer-q[data-screen-key="${target}"]`)
  await pwExpect(btn).toHaveCount(1)
  await btn.click()
  await pwExpect(shell).toHaveAttribute('data-screen', target)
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
    await pwExpect(next).toBeEnabled()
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
    { timeout: 1200 },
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
      await page.locator('.tf-brand').click()
      await pwExpect(shell).toHaveAttribute('data-mode', 'briefing')
    }
    if (code === 'Y') {
      await page.locator('#tf-start-btn').click()
      await pwExpect(shell).toHaveAttribute('data-mode', 'question')
    } else {
      await page.locator('#tf-scope-alt-btn').click()
      await page.locator(code === 'N' ? '#tf-scope-out-btn' : '#tf-scope-unsure-btn').click()
      await pwExpect(page.locator('#S01-scope-guide')).toBeVisible()
    }
    return
  }

  await ensureSurveyStarted(page)
  if (qId in CHECKLIST_TARGET) {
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
      } else if (code === 'Y') {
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
  const prev = (await page.locator('.tf-shell').getAttribute('data-screen')) ?? ''
  const btn = page.locator(`.tf-choices .tf-choice[data-code="${code}"]`)
  await pwExpect(btn).toBeVisible()
  await scrollCenterAndClick(btn)
  if (qId === 'S02' && code === 'Y') return
  if (await page.locator('#tf-branch-confirm').count()) return
  await waitAutoAdvanceOrPaused(page, prev)
}

async function completeSurvey(
  page: Page,
  answers: Answers,
  _flow: FlowKind = 'CONTENT',
): Promise<'REPORT' | 'OUT' | 'UNSURE'> {
  await page.locator('#start').click()
  await page.locator('.tf-shell').waitFor({ state: 'visible' })
  const ans = answers as Record<string, string | undefined>

  while (true) {
    if (await page.locator('h1', { hasText: 'Kết quả tự rà soát' }).count()) {
      return 'REPORT'
    }
    if (await page.locator('h1.step-title', { hasText: 'Xem lại & sửa câu trả lời' }).count()) {
      const viewBtn = page.getByRole('button', { name: 'Quay lại kết quả' }).first()
      await pwExpect(viewBtn).toBeEnabled()
      await viewBtn.click()
      await pwExpect(page.locator('h1', { hasText: 'Kết quả tự rà soát' })).toBeVisible()
      return 'REPORT'
    }
    const shell = page.locator('.tf-shell')
    await shell.waitFor({ state: 'visible' })
    if ((await shell.getAttribute('data-mode')) === 'briefing') {
      if (ans.S01 === 'N') {
        await page.locator('#tf-scope-alt-btn').click()
        await page.locator('#tf-scope-out-btn').click()
        await pwExpect(page.locator('#S01-scope-guide')).toContainText('Ngoài phạm vi')
        return 'OUT'
      }
      if (ans.S01 === 'U') {
        await page.locator('#tf-scope-alt-btn').click()
        await page.locator('#tf-scope-unsure-btn').click()
        await pwExpect(page.locator('#S01-scope-guide')).toContainText('Chưa rõ phạm vi')
        return 'UNSURE'
      }
      await page.locator('#tf-start-btn').click()
      await pwExpect(shell).toHaveAttribute('data-mode', 'question')
      continue
    }
    if ((await shell.getAttribute('data-mode')) === 'roadmap') {
      await page.locator('#sheet-next-btn').click()
      await pwExpect(shell).toHaveAttribute('data-mode', 'question')
      continue
    }
    const screen = await shell.getAttribute('data-screen')
    if (!screen) throw new Error('Missing survey screen key')
    if (screen.startsWith('CHK_')) {
      await setChecklistItems(page, desiredChecklistItems(screen, ans), true)
      continue
    }
    const code = ans[screen]
    if (!code) {
      const next = page.locator('#sheet-next-btn')
      if (await next.isEnabled()) await next.click()
      else {
        await page.locator('#tf-toc-btn').click()
        const items = page.locator('.tf-drawer-q')
        const n = await items.count()
        const curIdx = await items.evaluateAll((els, key) => els.findIndex(e => (e as HTMLElement).dataset.screenKey === key), screen)
        if (curIdx >= 0 && curIdx + 1 < n) await items.nth(curIdx + 1).click()
        else throw new Error(`No answer for visible question ${screen}`)
      }
      continue
    }
    const btn = page.locator(`.tf-choices .tf-choice[data-code="${code}"]`)
    if (!(await btn.count())) {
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
      await pwExpect(next).toBeEnabled()
      await next.click()
      continue
    }
    await waitAutoAdvanceOrPaused(page, screen)
    const stillHere = (await page.locator('.tf-shell').count()) > 0
      && (await page.locator('.tf-shell').getAttribute('data-screen')) === screen
    if (stillHere) {
      const next = page.locator('#sheet-next-btn')
      await pwExpect(next).toBeEnabled()
      await next.click()
    }
  }
}

async function assertReportMatchesExpected(
  page: Page,
  expected: {
    mode: string
    counts?: Record<Status, number>
    firstThree?: string[]
    byRule?: Record<string, Status>
    sanctionRefs?: string[]
  },
  expectedCount: number,
): Promise<void> {
  expect(expected.mode).toBe('REPORT')
  await page.locator('[data-filter-chip="ALL"]').click()
  const cards = page.locator('details.rule-card')
  await pwExpect(cards).toHaveCount(expectedCount)

  for (const st of STATUSES) {
    await pwExpect(page.locator(`.count-card.${st} .count-card-val`)).toHaveText(String(expected.counts?.[st] ?? 0))
  }

  const firstThree = expected.firstThree ?? []
  const priorityCards = page.locator('.priority-card')
  await pwExpect(priorityCards).toHaveCount(firstThree.length)
  for (let i = 0; i < firstThree.length; i++) {
    await pwExpect(priorityCards.nth(i)).toHaveAttribute('data-priority-rule', firstThree[i])
  }

  for (const [ruleId, status] of Object.entries(expected.byRule ?? {})) {
    await pwExpect(page.locator(`details.rule-card[data-rule="${ruleId}"]`)).toHaveAttribute('data-status', status)
  }

  const sanctionSet = new Set(expected.sanctionRefs ?? [])
  const actualSanctionRules = await page.locator('details.rule-card').evaluateAll((els) =>
    els
      .filter((el) =>
        Array.from(el.querySelectorAll('.rule-section h3')).some(
          (h) => h.textContent === 'Điều khoản xử phạt tham khảo',
        ),
      )
      .map((el) => (el as HTMLElement).dataset.rule ?? ''),
  )
  expect(new Set(actualSanctionRules)).toEqual(sanctionSet)
}

async function assertCleanStorageAndUrl(
  page: Page,
  expectedBaseUrl: string,
  expectedPath = '/',
  opts?: { allowSession?: boolean },
): Promise<void> {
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

function extractPdfLinks(doc: PDFDocument): string[] {
  return doc.getPages().flatMap((page) =>
    (page.node.Annots()?.asArray() ?? []).flatMap((ref) => {
      const annot = doc.context.lookup(ref, PDFDict)
      const action = annot.lookup(PDFName.of('A'), PDFDict)
      if (!action) return []
      if (action.lookup(PDFName.of('S'))?.toString() !== '/URI') return []
      const uri = action.lookup(PDFName.of('URI'))
      return uri instanceof PDFString ? [uri.decodeText()] : []
    }),
  )
}

function extractPdfGoToCount(doc: PDFDocument): number {
  return doc.getPages().flatMap((page) =>
    (page.node.Annots()?.asArray() ?? []).filter((ref) => {
      const action = doc.context.lookup(ref, PDFDict).lookup(PDFName.of('A'), PDFDict)
      return action?.lookup(PDFName.of('S'))?.toString() === '/GoTo'
    }),
  ).length
}

// =====================================================================
// Suite 1: Full-profile Lean 4 ↔ build/full ↔ TS parity, QA18 & QA13
// =====================================================================
describe('QA02 Full & Cross-Profile Parity (Lean 4 ↔ build/full ↔ TS ↔ QA18 ↔ QA13)', () => {
  let fullBundle: LoadedBundle
  let coreBundle: LoadedBundle

  beforeAll(async () => {
    fullBundle = await loadBundleRuntime('full')
    coreBundle = await loadBundleRuntime('core')
  }, 120_000)

  test('bundle manifests, SHA-256 digests, and Lean axiom gate (145 theorems)', () => {
    for (const [profile, b] of [
      ['core', coreBundle],
      ['full', fullBundle],
    ] as const) {
      const spec = phase1Json.profiles[profile]
      expect(sha256Hex(b.policyRaw)).toBe(b.manifest.policySha256)
      expect(sha256Hex(b.guidanceRaw)).toBe(b.manifest.guidanceSha256)
      expect(b.manifest.edition).toBe(profile)
      expect(b.manifest.schemaVersion).toBe(4)
      expect(b.manifest.manifestVersion).toBe(4)
      expect(b.manifest.guidanceVersion).toBe(2)
      expect(b.manifest.enableZ).toBe(false)
      expect(b.manifest.reconciledZ).toBe(false)
      expect(b.manifest.sources).toEqual(spec.sources)
      expect(b.manifest.ruleIds).toEqual(spec.rules)
      expect(b.manifest.questionIds).toEqual(spec.questions)
      expect(Object.hasOwn(b.policy.sources, 'Z')).toBe(false)
    }

    const axiomOut = execFileSync('node', ['scripts/check-axioms.mjs'], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
    })
    expect(axiomOut).toContain('0 sorry/admit/custom axiom')
    expect(axiomOut).toContain('145 exported theorems')
  }, 60_000)

  test('81-row decision table parity across build/full/policy.json, decision-81.json, and TS lookup', () => {
    const tris: Tri[] = ['F', 'T', 'U']
    expect(fullBundle.policy.tables.decide).toEqual(decision81.table)
    const cloned = structuredClone(fullBundle.policy)
    const ids = ['S01', 'S02', 'S03', 'S04']
    const probeRule = { ...cloned.rules[0], scope: 0, exempt: 1, review: 2, check: 3 }

    for (const row of decision81.rows) {
      const vals = [row.scope, row.exempt, row.review, row.check] as Tri[]
      const idx = 27 * tris.indexOf(vals[0]) + 9 * tris.indexOf(vals[1]) + 3 * tris.indexOf(vals[2]) + tris.indexOf(vals[3])
      expect(idx).toBe(row.index)
      cloned.nodes = ids.map((q, i) => ({ op: 'read' as const, q, byCode: { Y: vals[i], U: 'U' as const } }))
      const answers: Answers = Object.fromEntries(ids.map((id, i) => [id, vals[i] === 'U' ? 'U' : 'Y']))
      const res = fullBundle.lookup.lookup(cloned, answers)(probeRule)
      expect(res.status).toBe(row.status)
      expect(res.trace.values).toEqual(vals)
    }
  })

  test(
    '3-way parity on all 120 full cases (T01-T120, QA26, QA30) + QA18 & L8 core/full projection',
    () => {
      const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tuanthuso-full120-'))
      const leanFullOut = path.join(tmpDir, 'full-results.json')
      const leanCoreOut = path.join(tmpDir, 'core-results.json')
      let leanFull: LeanCaseOutput[]
      let leanCore: LeanCaseOutput[]
      try {
        leanFull = runLeanEvalCases('full', 'data/cases.json', leanFullOut)
        leanCore = runLeanEvalCases('core', 'data/core-cases.json', leanCoreOut)
      } finally {
        fs.rmSync(tmpDir, { recursive: true, force: true })
      }

      expect(leanFull).toHaveLength(120)
      expect(leanCore).toHaveLength(120)
      expect(fullCases.cases).toHaveLength(120)

      const excludedQ = new Set(phase1Json.profiles.core.excludedQuestions)
      const excludedRules = new Set(phase1Json.profiles.core.excludedRules)
      const coreRuleIds = phase1Json.profiles.core.rules

      for (let i = 0; i < fullCases.cases.length; i++) {
        const fc = fullCases.cases[i]
        const cc = coreCases.cases[i]
        const lf = leanFull[i]
        const lc = leanCore[i]
        expect(lf.id).toBe(fc.id)
        expect(lc.id).toBe(fc.id)

        const answersFull = fc.answers as Answers
        const normFull = fullBundle.session.normalize(answersFull, 'full')
        expect(normFull.visible).toEqual(Object.keys(answersFull))
        expect(normFull.answers).toEqual(answersFull)

        const tsFullOutcome = fullBundle.report.evaluate(answersFull, NOW, 'OTHER', 'full')
        const tsFull = outcomeToComparable(fc.id, tsFullOutcome)
        const expectedFull = { id: fc.id, ...fc.expected }

        // 3-way parity on full
        expect(lf, `Lean full vs expected (${fc.id})`).toEqual(expectedFull)
        expect(tsFull, `TS full vs expected (${fc.id})`).toEqual(expectedFull)
        expect(tsFull, `TS full vs Lean full (${fc.id})`).toEqual(lf)

        // QA18 & L8 projection: project full answers -> core
        const projectedCore = projectAnswersToCore(fc.answers)
        const normCore = coreBundle.session.normalize(projectedCore, 'core')
        expect(normCore.visible.some((q) => excludedQ.has(q))).toBe(false)
        expect(normCore.answers).toEqual(cc.answers)

        const tsCoreOutcome = coreBundle.report.evaluate(projectedCore, NOW, 'OTHER', 'core')
        const tsCore = outcomeToComparable(fc.id, tsCoreOutcome)
        expect(tsCore, `TS projected core vs Lean core (${fc.id})`).toEqual(lc)

        if (tsFullOutcome.mode === 'REPORT' && tsCoreOutcome.mode === 'REPORT') {
          expect(tsFullOutcome.report.findings).toHaveLength(49)
          expect(tsCoreOutcome.report.findings).toHaveLength(44)
          for (const exR of excludedRules) {
            expect(tsCoreOutcome.report.findings.some((f) => f.id === exR)).toBe(false)
            expect(tsFullOutcome.report.findings.some((f) => f.id === exR)).toBe(true)
          }
          // L8: all 44 common criteria statuses and sanctionRefs match identically
          for (const rid of coreRuleIds) {
            expect(tsCore.byRule?.[rid], `L8 mismatch on ${fc.id}.${rid}`).toBe(tsFull.byRule?.[rid])
          }
          expect(tsCore.sanctionRefs).toEqual(tsFull.sanctionRefs)
        }

        // QA30: T01-T100 (S03=ORG, S04=LIVE) keep AN07=NA
        if (i < 100 && tsFull.mode === 'REPORT') {
          expect(answersFull.S03).toBe('ORG')
          expect(answersFull.S04).toBe('LIVE')
          expect(tsFull.byRule?.AN07).toBe('NA')
        }
      }

      // QA18 explicit assertions on T56-T68, T101, T111-T112
      expect(leanFull[59].byRule).toMatchObject({ AI06: 'REVIEW', AI07: 'REVIEW' }) // T60
      expect(leanFull[62].byRule).toMatchObject({ AI01: 'GAP', AI03: 'NA', AI05: 'NA', AI07: 'NA' }) // T63
      expect(leanCore[62].byRule?.AI01).toBe('GAP')
      expect(leanFull[100]).toMatchObject({
        id: 'T101',
        entityKind: 'INDIV',
        stage: 'PRE_BETA',
        firstThree: ['AI01', 'AI02', 'AI03'],
        sanctionRefs: [],
      })
      expect(leanCore[100]).toMatchObject({
        id: 'T101',
        firstThree: ['AI01', 'AI02', 'CL01'],
        sanctionRefs: [],
      })

      // QA26: full Report object parity against fixtures/report.T01.json and fixtures/report.T101.json
      const t01Rep = fullBundle.report.evaluate(
        fullCases.cases[0].answers as Answers,
        new Date(reportT01Fixture.generatedAt),
        'CONTENT',
        'full',
      )
      expect(t01Rep).toStrictEqual({ mode: 'REPORT', report: reportT01Fixture })
      const t101Rep = fullBundle.report.evaluate(
        fullCases.cases[100].answers as Answers,
        new Date(reportT101Fixture.generatedAt),
        'CONTENT',
        'full',
      )
      expect(t101Rep).toStrictEqual({ mode: 'REPORT', report: reportT101Fixture })
    },
    180_000,
  )

  test('QA14-QA17, QA21-QA35, and B01-B20 gate boundaries on full profile', () => {
    // QA17 / B01-B20 boundary checks on gate()
    for (const c of boundaries.cases) {
      expect(fullBundle.gate.gate({ ...boundaries.base, ...c.overrides } as never), c.id).toEqual(c.expected)
    }
    // Midnight VN transition check (QA07 / QA17)
    expect(fullBundle.gate.localTime(new Date('2027-01-13T16:59:59Z')).slice(0, 10)).toBe('2027-01-13')
    expect(fullBundle.gate.localTime(new Date('2027-01-13T17:00:00Z')).slice(0, 10)).toBe('2027-01-14')

    // QA14: E04 boundary (N vs Y), N07/N08 (EARLY vs CHECK/Y), OLD vs SENT
    const t01Ans = fullCases.cases[0].answers as Answers
    const t103Ans = fullCases.cases[102].answers as Answers
    const hhUnder100k = fullBundle.report.evaluate(t103Ans, NOW, 'CONTENT', 'full')
    const hhAt100k = fullBundle.report.evaluate({ ...t103Ans, E04: 'Y', E06: 'MISSING', E07: 'N' }, NOW, 'CONTENT', 'full')
    expect(hhUnder100k.mode === 'REPORT' && hhUnder100k.report.findings.find((f) => f.id === 'HS02')?.status).toBe('EXEMPT')
    expect(hhAt100k.mode === 'REPORT' && hhAt100k.report.findings.find((f) => f.id === 'HS02')?.status).toBe('GAP')

    const n07No = fullBundle.report.evaluate({ ...t01Ans, N07: 'N' }, NOW, 'LOG', 'full')
    expect(n07No.mode === 'REPORT' && n07No.report.findings.find((f) => f.id === 'AN05')?.status).toBe('GAP')
    const n08Early = fullBundle.report.evaluate({ ...t01Ans, N07: 'Y', N08: 'EARLY' }, NOW, 'LOG', 'full')
    expect(n08Early.mode === 'REPORT' && n08Early.report.findings.find((f) => f.id === 'AN05')?.status).toBe('REVIEW')

    // QA15: T51-T55 & H02 BOTH -> OWNER -> OP prunes H04/H05 then H03 cleanly
    let hState = fullBundle.session.normalize(t01Ans, 'full')
    hState = fullBundle.session.change(hState, 'H02', 'OWNER').next
    expect(hState.answers.H03).toBe('Y')
    expect(hState.answers.H04).toBeUndefined()
    expect(hState.answers.H05).toBeUndefined()
    hState = fullBundle.session.change(hState, 'H02', 'OP').next
    expect(hState.answers.H03).toBeUndefined()
    const hOpEval = fullBundle.report.evaluate({ ...hState.answers, H04: 'SPECIAL' }, NOW, 'OTHER', 'full')
    expect(hOpEval.mode === 'REPORT' && hOpEval.report.findings.find((f) => f.id === 'HT03')?.status).toBe('REVIEW')

    // QA16: sanctionRefs strictly on LIVE + GAP across T01, T11, T12, T13, T27, T35, T48, T101, T102, T116
    for (const idx of [0, 10, 11, 12, 26, 34, 47, 100, 101, 115]) {
      const c = fullCases.cases[idx]
      const res = fullBundle.report.evaluate(c.answers as Answers, NOW, 'CONTENT', 'full')
      expect(res.mode).toBe('REPORT')
      if (res.mode === 'REPORT') {
        expect(res.report.sanctionRefs).toEqual(c.expected.sanctionRefs)
        for (const f of res.report.findings) {
          if (f.reference) {
            expect(f.status).toBe('GAP')
            expect(res.report.stage).toBe('LIVE')
          }
        }
      }
    }

    // QA35: deleting all variants/tips/dossiers does not change status/counts/firstThree/sanctionRefs (L15)
    const strippedGuidance = { ...fullBundle.gate.guidance, flows: [], variants: [], dossiers: {}, operationalTips: [] }
    fullBundle.guidance.validateGuidance(fullBundle.policy, strippedGuidance)
    for (const c of fullCases.cases) {
      const a = c.answers as Answers
      const base = fullBundle.report.evaluate(a, NOW, 'OTHER', 'full')
      if (base.mode !== 'REPORT') continue
      const emptyOut = fullBundle.report.evaluate(a, NOW, 'CONTENT', 'full', 0, strippedGuidance)
      expect(emptyOut.mode).toBe('REPORT')
      if (emptyOut.mode !== 'REPORT') continue
      expect(emptyOut.report.counts).toEqual(base.report.counts)
      expect(emptyOut.report.firstThree).toEqual(base.report.firstThree)
      expect(emptyOut.report.sanctionRefs).toEqual(base.report.sanctionRefs)
      expect(emptyOut.report.findings.map((f) => [f.id, f.status, f.priority])).toEqual(
        base.report.findings.map((f) => [f.id, f.status, f.priority]),
      )
    }
  })

  test(
    'QA13: 10,000+ turn random parity (seed 14122026) on full profile directly between Lean 4 and TypeScript',
    () => {
      const rng = makeRng(SEED)
      const generated: Array<{ id: string; answers: Record<string, string>; expectPruned: boolean }> = []

      for (let i = 0; i < RANDOM_RUNS; i++) {
        const raw: Record<string, string> = { S01: 'Y' }
        for (const q of fullBundle.policy.questions) {
          if (q.id === 'S01') continue
          const read = fullBundle.lookup.reader(fullBundle.policy, raw)
          const shown = read(q.when) === 'T' && (q.skipWhen === undefined || read(q.skipWhen) !== 'T')
          if (shown) {
            const allowedOpts = q.options.filter((o) => o.disallowWhen === undefined || read(o.disallowWhen) !== 'T')
            const pick = allowedOpts[Math.floor(rng() * allowedOpts.length)]
            raw[q.id] = pick.code
          }
        }
        generated.push({ id: `F${String(i + 1).padStart(5, '0')}`, answers: raw, expectPruned: false })
      }

      const baseT01: Record<string, string> = Object.fromEntries(
        Object.entries(fullCases.cases[0].answers).filter((e): e is [string, string] => typeof e[1] === 'string'),
      )
      const baseT56: Record<string, string> = Object.fromEntries(
        Object.entries(fullCases.cases[55].answers).filter((e): e is [string, string] => typeof e[1] === 'string'),
      )
      const pruningVariants: Array<Record<string, string>> = [
        { S01: 'N', S02: 'N', P01: 'Y', A01: 'Y', A05: 'VENDOR' },
        { S01: 'U', S02: 'Y', D01: 'OWNER' },
        { ...baseT01, C01: 'N' },
        { ...baseT01, P01: 'N' },
        { ...baseT56, A01: 'N' },
        { ...baseT56, A05: 'USER' },
        { ...baseT56, A07: 'N' },
        { ...baseT01, S03: 'HOUSEHOLD' },
        { ...baseT01, S03: 'INDIV' },
        { ...baseT01, S03: 'U' },
        { ...baseT01, S04: 'PRE_BETA', A13: 'DUE', A14: 'Y' },
        { ...baseT01, X01: 'NO', X02: 'N', X03: 'N' },
      ]
      pruningVariants.forEach((answers, idx) => {
        generated.push({ id: `FPRUNE${String(idx + 1).padStart(2, '0')}`, answers, expectPruned: true })
      })

      const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tuanthuso-full-qa13-'))
      const inputPath = path.join(tmpDir, 'full-random-10k.json')
      const outputPath = path.join(tmpDir, 'full-random-10k-lean.json')
      let leanOutputs: LeanCaseOutput[]
      try {
        fs.writeFileSync(inputPath, JSON.stringify(generated.map(({ id, answers }) => ({ id, answers }))), 'utf8')
        leanOutputs = runLeanEvalCases('full', inputPath, outputPath, ['--eval-only'])
      } finally {
        fs.rmSync(tmpDir, { recursive: true, force: true })
      }

      expect(leanOutputs).toHaveLength(generated.length)

      const coveredRules = new Set<string>()
      const seenS03 = new Set<string>()
      const seenS04 = new Set<string>()
      let reportCount = 0
      let prunedCount = 0

      for (let i = 0; i < generated.length; i++) {
        const { id, answers, expectPruned } = generated[i]
        const lean = leanOutputs[i]
        expect(lean.id).toBe(id)

        const norm1 = fullBundle.session.normalize(answers, 'full')
        const norm2 = fullBundle.session.normalize(norm1.answers, 'full')
        expect(norm2).toEqual(norm1)

        if (expectPruned) {
          expect(Object.keys(norm1.answers).length).toBeLessThan(Object.keys(answers).length)
          prunedCount++
        }

        const tsOutcome = fullBundle.report.evaluate(answers, NOW, 'CONTENT', 'full')
        const ts = outcomeToComparable(id, tsOutcome)
        expect(ts, `Turn ${id} TS vs Lean mismatch`).toEqual(lean)

        if (!expectPruned) {
          expect(tsOutcome.mode).toBe('REPORT')
        }
        if (tsOutcome.mode !== 'REPORT') continue
        reportCount++

        const report = tsOutcome.report
        seenS03.add(report.entityKind)
        seenS04.add(report.stage)

        const findingIds = report.findings.map((f) => f.id)
        expect(new Set(findingIds).size).toBe(49)
        expect(findingIds).toHaveLength(49)

        const visibleSet = new Set(norm1.visible)
        for (const f of report.findings) {
          if (f.status === 'UNKNOWN') {
            expect(f.trace.missing.length).toBeGreaterThan(0)
            for (const qId of f.trace.missing) {
              expect(visibleSet.has(qId)).toBe(true)
              expect(norm1.answers[qId]).toBe('U')
            }
          } else if (f.status !== 'NA') {
            coveredRules.add(f.id)
          }
        }
      }

      expect(prunedCount).toBe(pruningVariants.length)
      expect(reportCount).toBeGreaterThanOrEqual(RANDOM_RUNS)
      expect(coveredRules.size).toBe(49)
      expect(seenS03).toEqual(new Set(['ORG', 'HOUSEHOLD', 'INDIV', 'UNKNOWN']))
      expect(seenS04).toEqual(new Set(['LIVE', 'PRE_BETA', 'UNKNOWN']))
    },
    420_000,
  )
})

// =========================================================================
// Suite 2: Browser E2E (core + full), QA18, SLA, Offline, Multi-browser & Release Gates
// =========================================================================
describe('QA02 Browser Regression (core + full), SLA Benchmarks, Offline, Multi-Browser & build:release', () => {
  let tmpRoot: string
  let coreSrv: StaticServerHandle
  let fullSrv: StaticServerHandle
  let chromiumBrowser: Browser

  beforeAll(async () => {
    ensureProfileBundle('core')
    ensureProfileBundle('full')
    tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'tuanthuso-qa02-'))
    const coreDir = path.join(tmpRoot, 'dist-core')
    const fullDir = path.join(tmpRoot, 'dist-full')
    coreSrv = await buildAndServeDist('core', coreDir)
    fullSrv = await buildAndServeDist('full', fullDir)

    const launched = await launchBrowserEngine('chromium')
    if (!launched.browser) {
      throw new Error(`Chromium is required for QA02 browser suite: ${launched.skipReason}`)
    }
    chromiumBrowser = launched.browser
  }, 180_000)

  afterAll(async () => {
    await chromiumBrowser?.close().catch(() => {})
    await coreSrv?.close().catch(() => {})
    await fullSrv?.close().catch(() => {})
    if (tmpRoot) fs.rmSync(tmpRoot, { recursive: true, force: true })
  })

  test('bundle size <= 2 MiB gzipped and zero test/abc-34 leaks in both core and full dist', () => {
    for (const [label, srv] of [
      ['core', coreSrv],
      ['full', fullSrv],
    ] as const) {
      expect(srv.gzipBytes, `${label} dist gzip exceeded 2 MiB`).toBeLessThanOrEqual(MAX_GZIP_BYTES)
      expect(srv.files).toContain('index.html')
      expect(srv.files).toContain('_headers')
      for (const rel of srv.files) {
        expect(rel).not.toMatch(/abc-34|cases\.json|boundaries\.json|legal-review\.csv|preview|\.map$/i)
      }
      const jsConcat = srv.files
        .filter((f) => f.endsWith('.js'))
        .map((f) => fs.readFileSync(path.join(srv.distDir, f), 'utf8'))
        .join('\n')
      expect(jsConcat).not.toContain('ABC-01')
      if (label === 'core') {
        expect(jsConcat).not.toContain('"excludedRules":["AI03"')
      }
      console.log(
        `[QA02 bundle ${label}] files=${srv.files.length} raw=${srv.rawBytes}B gz=${srv.gzipBytes}B (${(srv.gzipBytes / 1024).toFixed(1)} KiB)`,
      )
    }
  })

  test('QA18 & full-profile E2E: T60/T63 core vs full, T101/T102/T111/T30/T108/QA03, glossary, 5 pages, printAll(49), MD & PDF', async () => {
    const coreCtx = await chromiumBrowser.newContext({ viewport: { width: 1280, height: 800 } })
    const fullCtx = await chromiumBrowser.newContext({ viewport: { width: 1280, height: 800 }, acceptDownloads: true })
    await fullCtx.grantPermissions(['clipboard-read', 'clipboard-write'])

    const corePage = await coreCtx.newPage()
    const fullPage = await fullCtx.newPage()
    const coreGuard = attachErrorGuards(corePage)
    const fullGuard = attachErrorGuards(fullPage)

    try {
      // 1. Metadata & scope differences on HOME & Scope
      await gotoHome(corePage, coreSrv.url)
      await pwExpect(corePage.locator('.cobrand-header')).toContainText('Qoreveil')
      await pwExpect(corePage.locator('#version')).toContainText('vn-2026.12.18')

      await gotoHome(fullPage, fullSrv.url)
      await pwExpect(fullPage.locator('.cobrand-header')).toContainText('Luật Tân Sơn')
      await pwExpect(fullPage.locator('#version')).toContainText('vn-2026.12.18')

      // 2. QA18 in real browser on T60 & T63 across core and full
      const t60Full = fullCases.cases[59]
      const t60Core = coreCases.cases[59]
      await gotoHome(corePage, coreSrv.url)
      expect(await completeSurvey(corePage, t60Core.answers as Answers, 'CONTENT')).toBe('REPORT')
      await assertReportMatchesExpected(corePage, t60Core.expected as never, 44)

      await gotoHome(fullPage, fullSrv.url)
      expect(await completeSurvey(fullPage, t60Full.answers as Answers, 'CONTENT')).toBe('REPORT')
      await assertReportMatchesExpected(fullPage, t60Full.expected as never, 49)

      // Verify P1 AI questions visible in T60 appear in Step 5 on full (no 5a/5b split)
      await fullPage.getByRole('button', { name: 'Sửa câu trả lời' }).click()
      const aiGroup = fullPage.locator('details.summary-group').filter({ has: fullPage.locator('.summary-group-title', { hasText: 'Trí tuệ nhân tạo (AI)' }) })
      if (!(await aiGroup.evaluate((el) => (el as HTMLDetailsElement).open))) {
        await aiGroup.locator('summary').click()
      }
      await aiGroup.locator('.summary-row button.link').first().click()
      await pwExpect(fullPage.locator('.tf-shell')).toHaveAttribute('data-mode', 'question')
      await pwExpect(fullPage.locator('[data-step5-phase]')).toHaveCount(0)
      await fullPage.locator('#tf-toc-btn').click()
      await pwExpect(fullPage.locator('.tf-drawer-q[data-screen-key^="A"]').first()).toBeVisible()
      for (const qId of ['A05', 'A06', 'A07', 'A08', 'A09']) {
        await pwExpect(fullPage.locator(`.tf-drawer-q[data-screen-key="${qId}"]`)).toHaveCount(1)
      }
      await fullPage.locator('#tf-drawer-close').click()

      // QA18 T63 across core & full
      const t63Full = fullCases.cases[62]
      const t63Core = coreCases.cases[62]
      await gotoHome(corePage, coreSrv.url)
      expect(await completeSurvey(corePage, t63Core.answers as Answers, 'CONTENT')).toBe('REPORT')
      await assertReportMatchesExpected(corePage, t63Core.expected as never, 44)

      await gotoHome(fullPage, fullSrv.url)
      expect(await completeSurvey(fullPage, t63Full.answers as Answers, 'CONTENT')).toBe('REPORT')
      await assertReportMatchesExpected(fullPage, t63Full.expected as never, 49)

      // 3. Full 1.3 cases: T101 (PRE_BETA, 49 rules, AI01/AI02/AI03, no V/W), T102 (LIVE + 4 sanctions), T111, T108 (V1)
      await gotoHome(fullPage, fullSrv.url)
      const t101 = fullCases.cases[100]
      expect(await completeSurvey(fullPage, t101.answers as Answers, 'CONTENT')).toBe('REPORT')
      await assertReportMatchesExpected(fullPage, t101.expected as never, 49)

      // Verify printAll opens all 49 criteria, MD download, and PDF download (no V/W URLs on PRE_BETA)
      await fullPage.evaluate(() => {
        const w = window as unknown as { __printedOpenCount?: number; print: () => void }
        w.print = () => {
          w.__printedOpenCount = document.querySelectorAll('details.rule-card[open]').length
        }
      })
      const fullExportMoreBtn = fullPage.getByRole('button', { name: 'Chọn định dạng khác' })
      await fullExportMoreBtn.click()
      await fullPage.getByRole('menuitem', { name: 'In báo cáo A4' }).click()
      const printed49 = await fullPage.evaluate(
        () => (window as unknown as { __printedOpenCount?: number }).__printedOpenCount ?? 0,
      )
      expect(printed49).toBe(49)

      await fullExportMoreBtn.click()
      const [mdDownload] = await Promise.all([
        fullPage.waitForEvent('download'),
        fullPage.getByRole('menuitem', { name: 'Xuất Markdown (.md)' }).click(),
      ])
      const mdText = fs.readFileSync((await mdDownload.path())!, 'utf8')
      expect(mdText).toContain('49 nghĩa vụ')
      expect(mdText).not.toContain('Điều khoản cần đối chiếu thêm')

      const [t101PdfDl] = await Promise.all([
        fullPage.waitForEvent('download'),
        fullPage.getByRole('button', { name: 'Xuất PDF A4' }).click(),
      ])
      const t101PdfBytes = fs.readFileSync((await t101PdfDl.path())!)
      expect(t101PdfBytes.subarray(0, 5).toString('ascii')).toBe('%PDF-')
      const t101PdfDoc = await PDFDocument.load(t101PdfBytes, { updateMetadata: false })
      const t101Links = extractPdfLinks(t101PdfDoc)
      expect(t101Links).toHaveLength(12)
      expect(t101Links).not.toContain('https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-330-2026-nd-cp-470339.htm')
      expect(extractPdfGoToCount(t101PdfDoc)).toBeGreaterThan(t101PdfDoc.getPageCount() * 5)
      expect(t101PdfDoc.catalog.has(PDFName.of('Outlines'))).toBe(true)

      await fullExportMoreBtn.click()
      const [t101DocxDl] = await Promise.all([
        fullPage.waitForEvent('download'),
        fullPage.getByRole('menuitem', { name: 'Xuất Word (.docx)' }).click(),
      ])
      expect(t101DocxDl.suggestedFilename()).toMatch(/^tu-ra-soat-\d{4}-\d{2}-\d{2}\.docx$/)
      const t101DocxBytes = new Uint8Array(fs.readFileSync((await t101DocxDl.path())!))
      expect(String.fromCharCode(...t101DocxBytes.subarray(0, 4))).toBe('PK\u0003\u0004')
      const t101DocxEntries = readZip(t101DocxBytes)
      const t101DocXml = zipText(t101DocxEntries, 'word/document.xml')
      const t101DocText = xmlText(t101DocXml)
      expect(t101DocText).toContain('AI01')
      expect(t101DocText).toContain('Tổng quan')
      expect(t101DocXml).not.toContain('Mục lục')
      const t101Rels = zipText(t101DocxEntries, 'word/_rels/document.xml.rels')
      expect(t101Rels).not.toContain('nghi-dinh-so-330-2026-nd-cp-470339')
      expect(t101Rels).not.toContain('470550-1790818796')

      // Check 4 unified info pages on full (Scope 14+Z, Privacy, About+Tech, Contact mailto) while preserving RAM session
      for (const pageId of ['scope', 'privacy', 'about', 'contact'] as const) {
        await fullPage.locator(`footer [data-page="${pageId}"]`).click()
        await pwExpect(fullPage.locator('#session-bar')).toBeVisible()
        if (pageId === 'scope') {
          await pwExpect(fullPage.locator('.scope-page .page-hero .page-facts')).toContainText('49 nghĩa vụ')
          await pwExpect(fullPage.locator('.scope-page .page-hero .page-facts')).toContainText('14 đang áp dụng')
        }
        if (pageId === 'about') {
          await pwExpect(fullPage.locator('.about-partner-panel')).toContainText('Qoreveil')
          await pwExpect(fullPage.locator('.about-partner-panel')).toContainText('Luật Tân Sơn')
          await pwExpect(fullPage.locator('#tech-verification')).toContainText('118/118')
        }
      }
      await fullPage.locator('#session-return').click()
      await pwExpect(fullPage.locator('h1', { hasText: 'Kết quả tự rà soát' })).toBeVisible()

      // T102 (LIVE + 4 sanctions), T111, T108 (V1), and QA03 on T01 full
      for (const idx of [101, 110]) {
        const c = fullCases.cases[idx]
        await gotoHome(fullPage, fullSrv.url)
        expect(await completeSurvey(fullPage, c.answers as Answers, 'CONTENT')).toBe('REPORT')
        await assertReportMatchesExpected(fullPage, c.expected as never, 49)
      }

      await gotoHome(fullPage, fullSrv.url)
      expect(await completeSurvey(fullPage, fullCases.cases[107].answers as Answers, 'CONTENT')).toBe(
        'REPORT',
      )
      await assertReportMatchesExpected(fullPage, fullCases.cases[107].expected as never, 49)

      // QA03 on full T01: changing X06 to U invalidates report & removes XB01 sanction ref
      await gotoHome(fullPage, fullSrv.url)
      const t01 = fullCases.cases[0]
      expect(await completeSurvey(fullPage, t01.answers as Answers, 'CONTENT')).toBe('REPORT')
      await assertReportMatchesExpected(fullPage, t01.expected as never, 49)

      const xb01 = fullPage.locator('details.rule-card[data-rule="XB01"]')
      await xb01.locator('summary.rule-summary').click()
      await xb01.locator('summary', { hasText: 'Chỉnh câu trả lời liên quan' }).click()
      await xb01.locator('button[data-question-id="X06"]').click()
      await pwExpect(fullPage.locator('h1', { hasText: 'Kết quả tự rà soát' })).toHaveCount(0)
      await selectQuestionOption(fullPage, 'X06', 'U')
      await fullPage.locator('#sheet-return-results-btn').click()
      await fullPage.locator('[data-filter-chip="ALL"]').click()
      await pwExpect(fullPage.locator('details.rule-card[data-rule="XB01"]')).toHaveAttribute('data-status', 'UNKNOWN')
      await pwExpect(
        fullPage.locator('details.rule-card[data-rule="XB01"] h3', { hasText: 'Điều khoản xử phạt tham khảo' }),
      ).toHaveCount(0)

      expect(coreGuard.errors).toEqual([])
      expect(fullGuard.errors).toEqual([])
    } finally {
      await coreCtx.close()
      await fullCtx.close()
    }
  }, 120_000)

  test('offline survival after HOME ready on both core and full (0 network, 5 pages, edit, PDF + DOCX + MD export)', async () => {
    for (const [profile, srv, expectedRules] of [
      ['core', coreSrv, 44],
      ['full', fullSrv, 49],
    ] as const) {
      const context = await chromiumBrowser.newContext({ viewport: { width: 1280, height: 800 }, acceptDownloads: true })
      const page = await context.newPage()
      const guard = attachErrorGuards(page)
      const requestsAfterHome: string[] = []
      const onRequest = (req: Request) => {
        const u = req.url()
        if (!u.startsWith('blob:') && !u.startsWith('data:')) requestsAfterHome.push(`${req.method()} ${u}`)
      }

      try {
        await gotoHome(page, srv.url)
        await assertCleanStorageAndUrl(page, srv.url)
        page.on('request', onRequest)

        // Cut network completely after HOME is ready
        await context.setOffline(true)

        for (const pId of ['scope', 'privacy', 'about', 'contact'] as const) {
          await page.locator(`footer [data-page="${pId}"]`).click()
          await assertCleanStorageAndUrl(page, srv.url, `/${pId}`)
        }
        await page.locator('#brand-home').click()

        const c = profile === 'core' ? coreCases.cases[100] : fullCases.cases[100] // T101
        expect(await completeSurvey(page, c.answers as Answers, 'CONTENT')).toBe('REPORT')
        await assertReportMatchesExpected(page, c.expected as never, expectedRules)

        // Edit S04 -> LIVE offline and verify recalculation works
        await page.getByRole('button', { name: 'Sửa câu trả lời' }).click()
        const step1Group = page.locator('details.summary-group').filter({ has: page.locator('.summary-group-title', { hasText: 'Bối cảnh & nhận diện đơn vị' }) })
        if (!(await step1Group.evaluate((el) => (el as HTMLDetailsElement).open))) {
          await step1Group.locator('summary').click()
        }
        await step1Group
          .locator('.summary-row', { hasText: 'Đơn vị hiện đang ở giai đoạn hoạt động nào?' })
          .locator('button.link')
          .click()
        await selectQuestionOption(page, 'S04', 'LIVE')
        await page.locator('#sheet-return-results-btn').click() // jumps to newly missing A13 on Step 5
        await selectQuestionOption(page, 'A13', 'FIRST')
        await page.locator('#sheet-return-results-btn').click()
        await pwExpect(page.locator('.res-overview .page-facts')).toContainText('Đang hoạt động')

        const [pdfDl] = await Promise.all([
          page.waitForEvent('download'),
          page.getByRole('button', { name: 'Xuất PDF A4' }).click(),
        ])
        const pdfBytes = fs.readFileSync((await pdfDl.path())!)
        expect(pdfBytes.subarray(0, 5).toString('ascii')).toBe('%PDF-')

        const exportMoreBtn = page.getByRole('button', { name: 'Chọn định dạng khác' })
        await exportMoreBtn.click()
        const [mdDl] = await Promise.all([
          page.waitForEvent('download'),
          page.getByRole('menuitem', { name: 'Xuất Markdown (.md)' }).click(),
        ])
        const mdText = fs.readFileSync((await mdDl.path())!, 'utf8')
        expect(mdText).toContain(`${expectedRules} nghĩa vụ`)
        expect(mdText).toContain('## Mục lục')

        await exportMoreBtn.click()
        const [docxDl] = await Promise.all([
          page.waitForEvent('download'),
          page.getByRole('menuitem', { name: 'Xuất Word (.docx)' }).click(),
        ])
        expect(docxDl.suggestedFilename()).toMatch(/^tu-ra-soat-\d{4}-\d{2}-\d{2}\.docx$/)
        const docxBytes = new Uint8Array(fs.readFileSync((await docxDl.path())!))
        expect(String.fromCharCode(...docxBytes.subarray(0, 4))).toBe('PK\u0003\u0004')
        const docxEntries = readZip(docxBytes)
        const docxText = xmlText(zipText(docxEntries, 'word/document.xml'))
        expect(docxText).toContain(`${expectedRules} nghĩa vụ`)
        expect(docxText).toContain('Tổng quan')
        expect(docxText).not.toContain('Mục lục')

        expect(requestsAfterHome).toEqual([])
        await assertCleanStorageAndUrl(page, srv.url, '/', { allowSession: true })
        expect(guard.errors).toEqual([])
      } finally {
        page.off('request', onRequest)
        await context.close()
      }
    }
  }, 120_000)

  test('SLA measurements: 10x cold load @ 10Mbps/80ms <= 3s median, 30+ turns p95 <= 100ms, longest T34 PDF p95 <= 4s', async () => {
    // 1. Cold load SLA (10 runs each on core and full under 10 Mbps / 80 ms RTT)
    const bps10Mbps = (10 * 1000 * 1000) / 8
    for (const [profile, srv] of [
      ['core', coreSrv],
      ['full', fullSrv],
    ] as const) {
      const samplesMs: number[] = []
      for (let i = 0; i < 10; i++) {
        const ctx = await chromiumBrowser.newContext({ viewport: { width: 1280, height: 800 } })
        const page = await ctx.newPage()
        const cdp = await ctx.newCDPSession(page)
        await cdp.send('Network.enable')
        await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
        await cdp.send('Network.emulateNetworkConditions', {
          offline: false,
          latency: 80,
          downloadThroughput: bps10Mbps,
          uploadThroughput: bps10Mbps,
        })
        const t0 = performance.now()
        await page.goto(`${srv.url}/`)
        await page.locator('#start').waitFor({ state: 'visible' })
        await pwExpect(page.locator('#start')).toBeEnabled()
        samplesMs.push(performance.now() - t0)
        await ctx.close()
      }
      const med = median(samplesMs)
      const p95 = percentile(samplesMs, 95)
      console.log(
        `[QA02 SLA cold-load ${profile} 10Mbps/80ms] n=10 median=${med.toFixed(1)}ms p95=${p95.toFixed(1)}ms max=${Math.max(...samplesMs).toFixed(1)}ms`,
      )
      expect(med).toBeLessThanOrEqual(3000)
    }

    // 2. Branch-update & evaluation SLA (30+ interactive turns on worst-case full 74q/49r) + T34 PDF SLA
    const ctx = await chromiumBrowser.newContext({ viewport: { width: 1280, height: 800 }, acceptDownloads: true })
    const page = await ctx.newPage()
    const guard = attachErrorGuards(page)
    try {
      await gotoHome(page, fullSrv.url)
      await page.locator('#start').click()
      await page.locator('#tf-start-btn').click()
      await pwExpect(page.locator('.tf-shell')).toHaveAttribute('data-mode', 'question')

      const t01 = fullCases.cases[0].answers as Answers
      const turnLatenciesMs: number[] = []

      const measureDomPaintClick = (target: Locator) =>
        target.evaluate(
          (el) =>
            new Promise<number>((resolve) => {
              const t0 = performance.now()
              ;(el as HTMLElement).click()
              requestAnimationFrame(() => resolve(performance.now() - t0))
            }),
        )

      const waitAdvance = async (prev: string) => {
        const reduced = await page.evaluate(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
        if (reduced) return
        await page.waitForFunction(
          (p) => {
            const s = document.querySelector('.tf-shell')
            return !s || s.getAttribute('data-screen') !== p
          },
          prev,
          { timeout: 1000 },
        ).catch(() => {})
      }

      // Walk through the actual Focus Canvas flow (all visible questions + 4 Phiếu nhận diện)
      let guardTurns = 0
      while (guardTurns++ < 200 && (await page.locator('.tf-shell').count())) {
        const shell = page.locator('.tf-shell')
        const screen = await shell.getAttribute('data-screen')
        if (!screen) break
        if (screen.startsWith('CHK_')) {
          const desired = desiredChecklistItems(screen, t01 as Record<string, string | undefined>)
          const buttons = page.locator('.tf-choices .tf-choice[data-choice-id]')
          const count = await buttons.count()
          for (let i = 0; i < count; i++) {
            const b = buttons.nth(i)
            const id = await b.getAttribute('data-choice-id')
            const pressed = (await b.getAttribute('aria-pressed')) === 'true'
            if (pressed !== desired.includes(id ?? '')) {
              await b.scrollIntoViewIfNeeded()
              turnLatenciesMs.push(await measureDomPaintClick(b))
              if (await page.locator('#tf-branch-confirm').count()) await page.locator('#tf-branch-confirm').click()
            }
          }
          const next = page.locator('#sheet-next-btn')
          await pwExpect(next).toBeEnabled()
          turnLatenciesMs.push(await measureDomPaintClick(next))
          continue
        }
        const code = (t01 as Record<string, string | undefined>)[screen]
        if (!code) {
          const next = page.locator('#sheet-next-btn')
          if (await next.isEnabled()) await next.click()
          else break
          continue
        }
        const btn = page.locator(`.tf-choices .tf-choice[data-code="${code}"]`)
        if (!(await btn.count())) {
          const unlock = page.locator(`[data-unlock-option="${screen}:${code}"]`)
          if (await unlock.count()) {
            turnLatenciesMs.push(await measureDomPaintClick(unlock))
          } else {
            break
          }
        } else {
          await btn.scrollIntoViewIfNeeded()
          turnLatenciesMs.push(await measureDomPaintClick(btn))
        }
        if (await page.locator('#tf-branch-confirm').count()) {
          await page.locator('#tf-branch-confirm').click()
        }
        if (screen === 'S02' && code === 'Y') {
          const next = page.locator('#sheet-next-btn')
          await pwExpect(next).toBeEnabled()
          turnLatenciesMs.push(await measureDomPaintClick(next))
          continue
        }
        if (await page.locator('.tf-shell').count() && (await page.locator('.tf-shell').getAttribute('data-screen')) === screen) {
          await waitAdvance(screen)
          if (await page.locator('.tf-shell').count() && (await page.locator('.tf-shell').getAttribute('data-screen')) === screen) {
            const next = page.locator('#sheet-next-btn')
            await pwExpect(next).toBeEnabled()
            turnLatenciesMs.push(await measureDomPaintClick(next))
          }
        }
      }
      await pwExpect(page.locator('h1', { hasText: 'Kết quả tự rà soát' })).toBeVisible()

      expect(turnLatenciesMs.length).toBeGreaterThanOrEqual(30)
      const turnP95 = percentile(turnLatenciesMs, 95)
      console.log(
        `[QA02 SLA branch/eval full] n=${turnLatenciesMs.length} median=${median(turnLatenciesMs).toFixed(1)}ms p95=${turnP95.toFixed(1)}ms max=${Math.max(...turnLatenciesMs).toFixed(1)}ms`,
      )
      expect(turnP95).toBeLessThanOrEqual(100)

      // 3. Longest PDF SLA (T34 on full: 49 criteria, 48 UNKNOWN items) measured across 10 runs in real browser
      await gotoHome(page, fullSrv.url)
      const t34 = fullCases.cases[33]
      expect(await completeSurvey(page, t34.answers as Answers, 'CONTENT')).toBe('REPORT')
      await assertReportMatchesExpected(page, t34.expected as never, 49)

      const pdfLatenciesMs: number[] = []
      for (let run = 0; run < 10; run++) {
        const t0 = performance.now()
        const [dl] = await Promise.all([
          page.waitForEvent('download'),
          page.getByRole('button', { name: 'Xuất PDF A4' }).click(),
        ])
        pdfLatenciesMs.push(performance.now() - t0)
        if (run === 0) {
          const bytes = fs.readFileSync((await dl.path())!)
          expect(bytes.subarray(0, 5).toString('ascii')).toBe('%PDF-')
        }
        await pwExpect(page.locator('#notice')).toContainText('Đã tạo PDF A4')
      }
      const pdfP95 = percentile(pdfLatenciesMs, 95)
      console.log(
        `[QA02 SLA T34 PDF full] n=10 median=${median(pdfLatenciesMs).toFixed(1)}ms p95=${pdfP95.toFixed(1)}ms max=${Math.max(...pdfLatenciesMs).toFixed(1)}ms`,
      )
      expect(pdfP95).toBeLessThanOrEqual(4000)
      expect(guard.errors).toEqual([])
    } finally {
      await ctx.close()
    }
  }, 180_000)

  test('multi-browser compatibility & responsive matrix (320px-1280px, 200% zoom, mobile profiles, Chrome/Edge/Chromium)', async () => {
    // 1. Responsive & 200% zoom viewport checks across HOME, FORM, 5 info pages, and REPORT on full
    const viewports = [
      { label: '320px-narrow', width: 320, height: 640, isMobile: true, hasTouch: true },
      { label: '360px-android', width: 360, height: 800, isMobile: true, hasTouch: true },
      { label: '390px-ios', width: 390, height: 844, isMobile: true, hasTouch: true },
      { label: '640px-1280@200%-zoom', width: 640, height: 400, isMobile: false, hasTouch: false },
      { label: '768px-tablet', width: 768, height: 1024, isMobile: false, hasTouch: true },
      { label: '1280px-desktop', width: 1280, height: 800, isMobile: false, hasTouch: false },
    ]
    const vpCtx = await chromiumBrowser.newContext({ viewport: { width: 1280, height: 800 } })
    const vpPage = await vpCtx.newPage()
    const vpGuard = attachErrorGuards(vpPage)
    try {
      await gotoHome(vpPage, fullSrv.url)
      const t101 = fullCases.cases[100].answers as Answers
      expect(await completeSurvey(vpPage, t101, 'CONTENT')).toBe('REPORT')

      for (const vp of viewports) {
        await vpPage.setViewportSize({ width: vp.width, height: vp.height })
        const resOverflow = await vpPage.evaluate(
          () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        )
        expect(resOverflow, `REPORT horizontal overflow at ${vp.label}`).toBe(true)

        for (const pId of ['scope', 'privacy', 'about', 'contact'] as const) {
          await vpPage.locator(`footer [data-page="${pId}"]`).click()
          const pageOverflow = await vpPage.evaluate(
            () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
          )
          expect(pageOverflow, `Page ${pId} horizontal overflow at ${vp.label}`).toBe(true)
        }
        await vpPage.locator('#session-return').click()
      }
      expect(vpGuard.errors).toEqual([])
    } finally {
      await vpCtx.close()
    }

    // 2. Mobile device emulation (Chrome Android Pixel 5 & Safari iOS iPhone 13 viewport/touch)
    for (const [label, dev] of [
      ['Android-Pixel5', devices['Pixel 5']],
      ['iOS-iPhone13-layout', devices['iPhone 13']],
    ] as const) {
      const mCtx = await chromiumBrowser.newContext({ ...dev, acceptDownloads: true })
      const mPage = await mCtx.newPage()
      const mGuard = attachErrorGuards(mPage)
      try {
        await gotoHome(mPage, fullSrv.url)
        const overflowHome = await mPage.evaluate(
          () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        )
        expect(overflowHome, `${label} HOME overflow`).toBe(true)
        expect(await completeSurvey(mPage, fullCases.cases[100].answers as Answers, 'CONTENT')).toBe(
          'REPORT',
        )
        const [dl] = await Promise.all([
          mPage.waitForEvent('download'),
          mPage.getByRole('button', { name: 'Xuất PDF A4' }).click(),
        ])
        expect(fs.readFileSync((await dl.path())!).subarray(0, 5).toString('ascii')).toBe('%PDF-')
        expect(mGuard.errors).toEqual([])
      } finally {
        await mCtx.close()
      }
    }

    // 3. Multi-browser engine matrix across Chromium, Google Chrome, Microsoft Edge (+ Firefox/WebKit when installed)
    const matrixReport: Array<{ engine: string; status: string; version?: string; reason?: string }> = []
    for (const engine of ['chromium', 'chrome', 'msedge', 'firefox', 'webkit'] as const) {
      const launched = engine === 'chromium'
        ? { browser: chromiumBrowser, version: chromiumBrowser.version() }
        : await launchBrowserEngine(engine)

      if (!launched.browser) {
        matrixReport.push({ engine, status: 'skipped', reason: launched.skipReason })
        continue
      }

      try {
        for (const [_profile, srv, expectedRules, caseData] of [
          ['core', coreSrv, 44, coreCases.cases[0]],
          ['full', fullSrv, 49, fullCases.cases[100]],
        ] as const) {
          const ctx = await launched.browser.newContext({ viewport: { width: 1280, height: 800 }, acceptDownloads: true })
          const page = await ctx.newPage()
          const guard = attachErrorGuards(page)
          try {
            await gotoHome(page, srv.url)
            await pwExpect(page.locator('.cobrand-header')).toContainText('Qoreveil')
            expect(await completeSurvey(page, caseData.answers as Answers, 'CONTENT')).toBe('REPORT')
            await assertReportMatchesExpected(page, caseData.expected as never, expectedRules)
            const [dl] = await Promise.all([
              page.waitForEvent('download'),
              page.getByRole('button', { name: 'Xuất PDF A4' }).click(),
            ])
            const pdfBytes = fs.readFileSync((await dl.path())!)
            expect(pdfBytes.subarray(0, 5).toString('ascii')).toBe('%PDF-')
            expect(guard.errors).toEqual([])
          } finally {
            await ctx.close()
          }
        }
        matrixReport.push({ engine, status: 'passed', version: launched.version })
      } finally {
        if (engine !== 'chromium') await launched.browser.close()
      }
    }

    expect(matrixReport.some((r) => r.engine === 'chromium' && r.status === 'passed')).toBe(true)
    console.log('[QA02 multi-browser matrix]', JSON.stringify(matrixReport))
  }, 180_000)

  test('scripts/build-release.mjs blocks draft/tampered/unsigned inputs and produces valid public dist on approved bundle', async () => {
    const buildRelUrl = pathToFileURL(path.join(REPO_ROOT, 'scripts', 'build-release.mjs')).href
    const buildRel = (await import(/* @vite-ignore */ buildRelUrl)) as BuildReleaseApi

    const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), 'tuanthuso-rel-gate-'))
    try {
      const approvedBundle = path.join(sandbox, 'bundle-full')
      fs.mkdirSync(approvedBundle, { recursive: true })

      const fullPolicy = JSON.parse(fs.readFileSync(path.join(BUILD_FULL_DIR, 'policy.json'), 'utf8'))
      const fullGuidance = JSON.parse(fs.readFileSync(path.join(BUILD_FULL_DIR, 'guidance.json'), 'utf8'))
      const fullManifest = JSON.parse(fs.readFileSync(path.join(BUILD_FULL_DIR, 'manifest.json'), 'utf8'))

      // Draft export is promoted only inside this temporary release-gate fixture.
      const approvedRelease = 'vn-2026.12.18'
      fullPolicy.state = 'approved'
      fullPolicy.release = approvedRelease
      fullGuidance.release = approvedRelease
      fullManifest.state = 'approved'
      fullManifest.reviewed = true
      fullManifest.release = approvedRelease

      const policyRaw = JSON.stringify(fullPolicy, null, 2) + '\n'
      const guidanceRaw = JSON.stringify(fullGuidance, null, 2) + '\n'
      const policySha256 = buildRel.sha256Utf8(policyRaw)
      const guidanceSha256 = buildRel.sha256Utf8(guidanceRaw)

      fullManifest.policySha256 = policySha256
      fullManifest.guidanceSha256 = guidanceSha256
      const manifestRaw = JSON.stringify(fullManifest, null, 2) + '\n'

      fs.writeFileSync(path.join(approvedBundle, 'policy.json'), policyRaw, 'utf8')
      fs.writeFileSync(path.join(approvedBundle, 'guidance.json'), guidanceRaw, 'utf8')
      fs.writeFileSync(path.join(approvedBundle, 'manifest.json'), manifestRaw, 'utf8')

      // Sign temp legal-review.csv with matching sandbox policySha256 + build an unsigned copy for negative probe
      const rawCsvLines = fs.readFileSync(path.join(REPO_ROOT, 'data', 'legal-review.csv'), 'utf8').trimEnd().split(/\r?\n/)
      const signedCsvLines = [rawCsvLines[0]]
      const unsignedCsvLines = [rawCsvLines[0]]
      for (const line of rawCsvLines.slice(1)) {
        signedCsvLines.push(line.replace(/,[0-9a-f]{64}$/, `,${policySha256}`))
        unsignedCsvLines.push(line.replace(/,[^,]+,(\d{4}-\d{2}-\d{2}),[0-9a-f]{64}$/, `,,$1,`))
      }
      const signedCsvPath = path.join(sandbox, 'legal-review-signed.csv')
      const unsignedCsvPath = path.join(sandbox, 'legal-review-unsigned.csv')
      fs.writeFileSync(signedCsvPath, signedCsvLines.join('\n') + '\n', 'utf8')
      fs.writeFileSync(unsignedCsvPath, unsignedCsvLines.join('\n') + '\n', 'utf8')

      const approvedPhase1 = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'data', 'phase1.json'), 'utf8'))
      approvedPhase1.release = approvedRelease
      approvedPhase1.state = 'approved'
      approvedPhase1.reviewed = true
      approvedPhase1.reviewSummary.approvalStatus = 'approved'
      const phase1Path = path.join(sandbox, 'phase1-approved.json')
      fs.writeFileSync(phase1Path, JSON.stringify(approvedPhase1, null, 2) + '\n', 'utf8')

      // Negative gate probes: tampered sha256, draft release tag, withdrawn, unreviewed, expired date, premature Z, unsigned CSV
      const badDir = path.join(sandbox, 'bad-bundle')
      fs.cpSync(approvedBundle, badDir, { recursive: true })
      const mutateManifest = (patch: Record<string, unknown>) => {
        fs.writeFileSync(path.join(badDir, 'manifest.json'), JSON.stringify({ ...fullManifest, ...patch }, null, 2), 'utf8')
      }

      mutateManifest({ policySha256: '0'.repeat(64) })
      expect(() =>
        buildRel.validateReleaseInputs({ profile: 'full', bundleDir: badDir, phase1Path, legalReviewPath: signedCsvPath, today: '2026-12-18' }),
      ).toThrow(/policySha256/)

      mutateManifest({ release: 'vn-2026.12.16-draft.5' })
      expect(() =>
        buildRel.validateReleaseInputs({ profile: 'full', bundleDir: badDir, phase1Path, legalReviewPath: signedCsvPath, today: '2026-12-18' }),
      ).toThrow(/Release tag mismatch|draft/)

      mutateManifest({ state: 'withdrawn' })
      expect(() =>
        buildRel.validateReleaseInputs({ profile: 'full', bundleDir: badDir, phase1Path, legalReviewPath: signedCsvPath, today: '2026-12-18' }),
      ).toThrow(/state/)

      mutateManifest({ reviewed: false })
      expect(() =>
        buildRel.validateReleaseInputs({ profile: 'full', bundleDir: badDir, phase1Path, legalReviewPath: signedCsvPath, today: '2026-12-18' }),
      ).toThrow(/reviewed/)

      mutateManifest({ enableZ: true })
      expect(() =>
        buildRel.validateReleaseInputs({ profile: 'full', bundleDir: badDir, phase1Path, legalReviewPath: signedCsvPath, today: '2026-12-18' }),
      ).toThrow(/Premature Z/)

      // Restore valid manifest, verify expired date (>= 2027-07-01) & unsigned CSV are blocked
      fs.writeFileSync(path.join(badDir, 'manifest.json'), manifestRaw, 'utf8')
      expect(() =>
        buildRel.validateReleaseInputs({ profile: 'full', bundleDir: badDir, phase1Path, legalReviewPath: signedCsvPath, today: '2027-07-01' }),
      ).toThrow(/expired/i)
      expect(() =>
        buildRel.validateReleaseInputs({ profile: 'full', bundleDir: badDir, phase1Path, legalReviewPath: unsignedCsvPath, today: '2026-12-18' }),
      ).toThrow(/reviewer|releaseSha256/)

      // Positive end-to-end build:release into isolated outDir
      const approvedDist = path.join(sandbox, 'dist-approved')
      execFileSync(
        'node',
        [
          'scripts/build-release.mjs',
          '--profile',
          'full',
          '--bundle-dir',
          approvedBundle,
          '--out-dir',
          approvedDist,
          '--phase1',
          phase1Path,
          '--legal-review',
          signedCsvPath,
          '--today',
          '2026-12-18',
        ],
        { cwd: REPO_ROOT, stdio: 'pipe' },
      )

      const distStats = buildRel.validateDistDirectory(approvedDist, {
        profile: 'full',
        release: fullManifest.release,
        policySha256,
      })
      expect(distStats.gzipBytes).toBeLessThanOrEqual(MAX_GZIP_BYTES)

      // Serve approved build on a simulated public HTTPS origin (non-localhost) and verify allowed() + T101 + PDF
      const publicCtx = await chromiumBrowser.newContext({
        viewport: { width: 1280, height: 800 },
        acceptDownloads: true,
        ignoreHTTPSErrors: true,
      })
      const publicPage = await publicCtx.newPage()
      const publicGuard = attachErrorGuards(publicPage)
      const secHeaders = readSecurityHeaders()

      await publicCtx.route('https://tuanthuso.example/**', async (route) => {
        const u = new URL(route.request().url())
        const rel = u.pathname === '/' ? 'index.html' : u.pathname.replace(/^\/+/, '')
        const target = path.resolve(approvedDist, rel)
        if (!fs.existsSync(target) || fs.statSync(target).isDirectory()) {
          await route.fulfill({ status: 404, headers: secHeaders, body: 'Not found' })
          return
        }
        const ext = path.extname(target).toLowerCase()
        await route.fulfill({
          status: 200,
          headers: { ...secHeaders, 'Content-Type': MIME[ext] || 'application/octet-stream' },
          body: fs.readFileSync(target),
        })
      })

      try {
        await publicPage.goto('https://tuanthuso.example/')
        await pwExpect(publicPage.locator('#start')).toBeVisible()
        await pwExpect(publicPage.locator('.cobrand-header')).toContainText('Qoreveil')

        expect(
          await completeSurvey(publicPage, fullCases.cases[100].answers as Answers, 'CONTENT'),
        ).toBe('REPORT')
        await assertReportMatchesExpected(publicPage, fullCases.cases[100].expected as never, 49)

        const [dl] = await Promise.all([
          publicPage.waitForEvent('download'),
          publicPage.getByRole('button', { name: 'Xuất PDF A4' }).click(),
        ])
        expect(fs.readFileSync((await dl.path())!).subarray(0, 5).toString('ascii')).toBe('%PDF-')
        expect(publicGuard.errors).toEqual([])
      } finally {
        await publicCtx.close()
      }
    } finally {
      fs.rmSync(sandbox, { recursive: true, force: true })
    }
  }, 120_000)
})
