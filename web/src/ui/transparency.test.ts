import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, beforeAll, expect, test } from 'vitest'
import { reviewSummary, scheduleZ } from '../../../data/phase1.json'
import { edition, policy, profiles, ready, sessionMaxAgeMinutes } from '../gate'
import { renderPage, type InfoPageContext } from './pages'

const repoRoot = resolve(import.meta.dirname, '../../..')
const read = (rel: string) => readFileSync(resolve(repoRoot, rel), 'utf8')

interface FakeElement {
  nodeType: number
  tagName: string
  id: string
  className: string
  textContent: string
  hidden: boolean
  dataset: Record<string, string>
  attrs: Record<string, string>
  children: (FakeElement | string)[]
  onclick: (() => unknown) | null
  scrollIntoView?: (opts?: unknown) => void
  append: (...items: (FakeElement | string)[]) => void
  setAttribute: (k: string, v: string) => void
  getAttribute: (k: string) => string | undefined
  removeAttribute: (k: string) => void
}

function makeFakeElement(tag: string, text = ''): FakeElement {
  return {
    nodeType: tag ? 1 : 3,
    tagName: tag.toUpperCase(),
    id: '',
    className: '',
    textContent: text,
    hidden: false,
    dataset: {},
    attrs: {},
    children: [],
    onclick: null,
    scrollIntoView: () => {},
    append(...items) {
      for (const item of items) {
        this.children.push(item)
        this.textContent += typeof item === 'string' ? item : item.textContent
      }
    },
    setAttribute(k, v) {
      this.attrs[k] = v
    },
    getAttribute(k) {
      return this.attrs[k]
    },
    removeAttribute(k) {
      delete this.attrs[k]
    },
  }
}

function findAll(root: FakeElement, pred: (el: FakeElement) => boolean, out: FakeElement[] = []): FakeElement[] {
  if (pred(root)) out.push(root)
  for (const child of root.children) {
    if (typeof child !== 'string') findAll(child, pred, out)
  }
  return out
}

function collectText(node: FakeElement | string): string {
  if (typeof node === 'string') return node
  return node.children.map(collectText).join('')
}

function installFakeDom() {
  const prevDoc = (globalThis as { document?: unknown }).document
  const prevMatchMedia = (globalThis as { matchMedia?: unknown }).matchMedia
  ;(globalThis as { document: unknown }).document = {
    createElement: (tag: string) => makeFakeElement(tag),
    createElementNS: (_ns: string, tag: string) => makeFakeElement(tag),
    createTextNode: (text: string) => makeFakeElement('', text),
  }
  ;(globalThis as { matchMedia: unknown }).matchMedia = () => ({ matches: false })
  return () => {
    if (prevDoc === undefined) delete (globalThis as { document?: unknown }).document
    else (globalThis as { document: unknown }).document = prevDoc
    if (prevMatchMedia === undefined) delete (globalThis as { matchMedia?: unknown }).matchMedia
    else (globalThis as { matchMedia: unknown }).matchMedia = prevMatchMedia
  }
}

function makeCtx(overrides: Partial<InfoPageContext> = {}): InfoPageContext {
  return {
    inSession: false,
    returnToSurvey: () => {},
    openPage: () => {},
    goHome: () => {},
    ...overrides,
  }
}

let restore: (() => void) | undefined
beforeAll(async () => { expect(await ready).toBe(true) })
afterEach(() => {
  restore?.()
  restore = undefined
})

test('transparency page renders release info, draft honesty, 1.1-1.3 history, 118-row ledger, L1-L18 bounds, and recall steps', () => {
  restore = installFakeDom()
  const root = renderPage('transparency', makeCtx()) as unknown as FakeElement
  expect(root).not.toBeNull()

  const h1 = findAll(root, el => el.tagName === 'H1')
  expect(h1).toHaveLength(1)
  expect(collectText(h1[0])).toBe('Minh bạch & Phiên bản')

  const fullText = collectText(root)
  expect(fullText).toContain(policy.release)
  expect(fullText).toContain('reviewed=false')

  const specStrip = findAll(root, el => el.className.includes('tr-spec-strip'))[0]
  const stripText = collectText(specStrip)
  expect(stripText).toContain('Dự thảo · Chờ ký duyệt')
  expect(stripText).toContain('Cổng Z đang khóa')
  expect(stripText.indexOf('Dự thảo · Chờ ký duyệt')).toBeLessThan(stripText.indexOf('state=draft'))
  expect(stripText.indexOf('Cổng Z đang khóa')).toBeLessThan(stripText.indexOf('enableZ=false'))
  expect(fullText).toContain('SHA-256')
  expect(fullText).toContain(scheduleZ.title)
  expect(fullText).toContain('01/07/2027')
  expect(fullText).toContain(`${sessionMaxAgeMinutes}`)
  expect(fullText).toContain('Bản 1.3')
  expect(fullText).toContain('Bản 1.2')
  expect(fullText).toContain('Bản 1.1')
  expect(fullText).toContain(`${reviewSummary.totalRows}`)
  expect(fullText).toContain('80 dòng')
  expect(fullText).toContain('16 dòng')
  expect(fullText).toContain('21 dòng')
  expect(fullText).toContain('118 / 118 đã approved')
  expect(fullText).toContain('L1–L7')
  expect(fullText).toContain('L9–L18')
  expect(fullText).toContain('L8')
  expect(fullText).toContain("state='withdrawn'")
  expect(fullText).not.toMatch(/\b0\s*%|\d+\s*%\s*tuân thủ|tuân thủ\s*\d+\s*%/i)

  const codeSpans = findAll(root, el => el.className.includes('tr-code'))
  for (const span of codeSpans) {
    expect(/[\u00C0-\u024F\u1E00-\u1EFF]/.test(collectText(span))).toBe(false)
  }

  const activeSources = profiles[edition].sources.join(', ')
  expect(fullText).toContain(activeSources)
})

test('transparency TOC buttons update active state and jump smoothly without mutating URL hash', () => {
  restore = installFakeDom()
  const root = renderPage('transparency', makeCtx()) as unknown as FakeElement
  const tocBtns = findAll(root, el => el.className.includes('tr-toc-btn'))
  expect(tocBtns).toHaveLength(5)
  expect(tocBtns[0].getAttribute('aria-current')).toBe('location')

  let scrolled = 0
  const sections = findAll(root, el => el.tagName === 'SECTION')
  for (const sec of sections) {
    sec.scrollIntoView = () => { scrolled++ }
  }

  tocBtns[2].onclick?.()
  expect(tocBtns[2].getAttribute('aria-current')).toBe('location')
  expect(tocBtns[2].className).toContain('is-active')
  expect(tocBtns[0].getAttribute('aria-current')).toBeUndefined()
  expect(scrolled).toBe(1)
})

test('transparency page routes primary CTA by inSession state and cross-links to scope/about/contact', () => {
  restore = installFakeDom()
  const opened: string[] = []
  let returned = 0
  let wentHome = 0

  const inSessionRoot = renderPage('transparency', makeCtx({
    inSession: true,
    returnToSurvey: () => { returned++ },
    openPage: p => { opened.push(p) },
    goHome: () => { wentHome++ },
  })) as unknown as FakeElement

  const resumeBtn = findAll(inSessionRoot, el => el.tagName === 'BUTTON' && el.className.includes('btn-primary'))[0]
  expect(collectText(resumeBtn)).toBe('Quay lại khảo sát đang làm')
  resumeBtn.onclick?.()
  expect(returned).toBe(1)

  const idleRoot = renderPage('transparency', makeCtx({
    inSession: false,
    openPage: p => { opened.push(p) },
    goHome: () => { wentHome++ },
  })) as unknown as FakeElement

  const homeBtn = findAll(idleRoot, el => el.tagName === 'BUTTON' && el.className.includes('btn-primary'))[0]
  expect(collectText(homeBtn)).toBe('Về trang đầu & chọn luồng dữ liệu')
  homeBtn.onclick?.()
  expect(wentHome).toBe(1)

  const scopeBtn = findAll(idleRoot, el => el.tagName === 'BUTTON' && el.className.includes('tr-scope-btn'))[0]
  scopeBtn.onclick?.()
  expect(opened).toContain('scope')
})

test('transparency page obeys strict CSP, pure-DOM, no-hash, and Swiss surface invariants', () => {
  const files = [
    'web/src/ui/pages/index.ts',
    'web/src/ui/pages/shared.ts',
    'web/src/ui/pages/transparency.ts',
    'web/src/styles/pages.css',
  ]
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
    /https?:\/\/fonts\./,
    /href\s*=\s*["']#/,
    /\.style\./,
    /0 0 0 [23]px/,
    /<form\b/i,
  ]
  for (const rel of files) {
    const src = read(rel)
    for (const pattern of forbidden) {
      expect(pattern.test(src), `${rel} matched forbidden ${pattern}`).toBe(false)
    }
  }
})
