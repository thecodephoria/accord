import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, beforeAll, expect, test } from 'vitest'
import { scheduleZ } from '../../../data/phase1.json'
import { edition, guidance, policy, profiles, ready } from '../gate'
import { renderPage, type InfoPageContext } from './pages'

const repoRoot = resolve(import.meta.dirname, '../../..')
const read = (rel: string) => readFileSync(resolve(repoRoot, rel), 'utf8')

interface FakeElement {
  nodeType: number
  tagName: string
  className: string
  textContent: string
  hidden: boolean
  title: string
  colSpan: number
  type: string
  href: string
  target: string
  rel: string
  dataset: Record<string, string>
  attrs: Record<string, string>
  children: (FakeElement | string)[]
  onclick: (() => unknown) | null
  append: (...items: (FakeElement | string)[]) => void
  replaceChildren: (...items: (FakeElement | string)[]) => void
  setAttribute: (k: string, v: string) => void
  getAttribute: (k: string) => string | undefined
}

function makeFakeElement(tag: string, text = ''): FakeElement {
  const node: FakeElement = {
    nodeType: tag ? 1 : 3,
    tagName: tag.toUpperCase(),
    className: '',
    textContent: text,
    hidden: false,
    title: '',
    colSpan: 1,
    type: '',
    href: '',
    target: '',
    rel: '',
    dataset: {},
    attrs: {},
    children: [],
    onclick: null,
    append(...items) {
      for (const item of items) {
        this.children.push(item)
        this.textContent += typeof item === 'string' ? item : item.textContent
      }
    },
    replaceChildren(...items) {
      this.children = []
      this.textContent = ''
      this.append(...items)
    },
    setAttribute(k, v) {
      this.attrs[k] = v
    },
    getAttribute(k) {
      return this.attrs[k]
    },
  }
  return node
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
  const prevConfirm = (globalThis as { confirm?: unknown }).confirm
  ;(globalThis as { document: unknown }).document = {
    createElement: (tag: string) => makeFakeElement(tag),
    createElementNS: (_ns: string, tag: string) => makeFakeElement(tag),
    createTextNode: (text: string) => makeFakeElement('', text),
  }
  ;(globalThis as { confirm: unknown }).confirm = () => false
  return () => {
    if (prevDoc === undefined) delete (globalThis as { document?: unknown }).document
    else (globalThis as { document: unknown }).document = prevDoc
    if (prevConfirm === undefined) delete (globalThis as { confirm?: unknown }).confirm
    else (globalThis as { confirm: unknown }).confirm = prevConfirm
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

test('scope page renders all required content blocks, sources, exclusions, and disclaimer without status-legend duplication', () => {
  restore = installFakeDom()
  const root = renderPage('scope', makeCtx()) as unknown as FakeElement
  expect(root).not.toBeNull()

  const h1 = findAll(root, el => el.tagName === 'H1')
  expect(h1).toHaveLength(1)
  expect(collectText(h1[0])).toBe('Phạm vi & văn bản luật đối chiếu')

  const fullText = collectText(root)
  expect(findAll(root, el => el.className.includes('scope-spec-strip'))).toHaveLength(0)
  for (const id of profiles[edition].sources) {
    expect(fullText).toContain(policy.sources[id].title)
  }
  for (const excluded of guidance.excludedFromPhase1) {
    expect(fullText).toContain(excluded)
  }
  expect(fullText).toContain(scheduleZ.title)
  expect(fullText).toContain(guidance.disclaimer)
  expect(fullText).not.toContain('Cách đọc 6 trạng thái kết quả')

  const externalLinks = findAll(root, el => el.tagName === 'A')
  expect(externalLinks.length).toBeGreaterThanOrEqual(profiles[edition].sources.length)
  for (const link of externalLinks) {
    expect(link.target).toBe('_blank')
    expect(link.rel).toBe('noopener noreferrer')
    expect(link.href.startsWith('https://')).toBe(true)
    expect(link.onclick).toBeNull()
    expect(link.title).toContain('Mở liên kết ngoài ở tab mới')
    expect(link.getAttribute('aria-label')).toContain('Không gửi dữ liệu phiên')
  }
})

test('scope page source filter tabs update aria-pressed, rows, and Z gate banner', () => {
  restore = installFakeDom()
  const root = renderPage('scope', makeCtx()) as unknown as FakeElement
  const tabs = findAll(root, el => el.className.includes('scope-filter-tab'))
  expect(tabs).toHaveLength(5)

  const tbody = findAll(root, el => el.tagName === 'TBODY')[0]
  const zBanner = findAll(root, el => el.className.includes('scope-z-gate-banner'))[0]
  expect(tbody.children).toHaveLength(profiles[edition].sources.length + 1)
  expect(zBanner.hidden).toBe(true)

  const pendingTab = tabs.find(t => t.dataset.filter === 'PENDING')!
  pendingTab.onclick?.()
  expect(pendingTab.getAttribute('aria-pressed')).toBe('true')
  expect(tabs.find(t => t.dataset.filter === 'ALL')!.getAttribute('aria-pressed')).toBe('false')
  expect(zBanner.hidden).toBe(false)
  expect(tbody.children).toHaveLength(1)
  expect(collectText(tbody.children[0] as FakeElement)).toContain(scheduleZ.title)

  const p0Tab = tabs.find(t => t.dataset.filter === 'P0')!
  p0Tab.onclick?.()
  expect(zBanner.hidden).toBe(true)
  expect(tbody.children).toHaveLength(9)
})

test('scope page routes primary CTA by inSession state and keeps other pages on fallback', () => {
  restore = installFakeDom()
  let returned = 0
  let wentHome = 0

  const inSessionRoot = renderPage('scope', makeCtx({
    inSession: true,
    returnToSurvey: () => { returned++ },
    goHome: () => { wentHome++ },
  })) as unknown as FakeElement
  const resumeBtn = findAll(inSessionRoot, el => el.tagName === 'BUTTON' && el.className.includes('btn-primary'))[0]
  expect(collectText(resumeBtn)).toBe('Quay lại khảo sát đang làm')
  resumeBtn.onclick?.()
  expect(returned).toBe(1)
  expect(wentHome).toBe(0)

  const idleRoot = renderPage('scope', makeCtx({
    inSession: false,
    returnToSurvey: () => { returned++ },
    goHome: () => { wentHome++ },
  })) as unknown as FakeElement
  const homeBtn = findAll(idleRoot, el => el.tagName === 'BUTTON' && el.className.includes('btn-primary'))[0]
  expect(collectText(homeBtn)).toBe('Bắt đầu tự rà soát')
  homeBtn.onclick?.()
  expect(wentHome).toBe(1)

  expect(renderPage('contact', makeCtx())).toBeNull()
  expect(renderPage('method', makeCtx())).not.toBeNull()
})

test('scope page obeys strict CSP, pure-DOM, no-hash, and Swiss surface invariants', () => {
  const files = [
    'web/src/ui/pages/index.ts',
    'web/src/ui/pages/scope.ts',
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
  ]
  for (const rel of files) {
    const src = read(rel)
    for (const pattern of forbidden) {
      expect(pattern.test(src), `${rel} matched forbidden ${pattern}`).toBe(false)
    }
  }
})
