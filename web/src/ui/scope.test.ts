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
  id: string
  className: string
  classList: { toggle: (cls: string, force?: boolean) => boolean; contains: (cls: string) => boolean }
  textContent: string
  value: string
  hidden: boolean
  title: string
  colSpan: number
  type: string
  autocomplete: string
  placeholder: string
  href: string
  target: string
  rel: string
  dataset: Record<string, string>
  attrs: Record<string, string>
  children: (FakeElement | string)[]
  onclick: (() => unknown) | null
  oninput: (() => unknown) | null
  onkeydown: ((e: unknown) => unknown) | null
  append: (...items: (FakeElement | string)[]) => void
  replaceChildren: (...items: (FakeElement | string)[]) => void
  setAttribute: (k: string, v: string) => void
  getAttribute: (k: string) => string | undefined
}

function makeFakeElement(tag: string, text = ''): FakeElement {
  const node: FakeElement = {
    nodeType: tag ? 1 : 3,
    tagName: tag.toUpperCase(),
    id: '',
    className: '',
    classList: null as unknown as FakeElement['classList'],
    textContent: text,
    value: '',
    hidden: false,
    title: '',
    colSpan: 1,
    type: '',
    autocomplete: '',
    placeholder: '',
    href: '',
    target: '',
    rel: '',
    dataset: {},
    attrs: {},
    children: [],
    onclick: null,
    oninput: null,
    onkeydown: null,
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
  node.classList = {
    contains(cls) {
      return node.className.split(/\s+/).includes(cls)
    },
    toggle(cls, force) {
      const tokens = node.className.split(/\s+/).filter(Boolean)
      const has = tokens.includes(cls)
      const next = force === undefined ? !has : force
      if (next && !has) tokens.push(cls)
      if (!next && has) tokens.splice(tokens.indexOf(cls), 1)
      node.className = tokens.join(' ')
      return next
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
  ;(globalThis as { document: unknown }).document = {
    createElement: (tag: string) => makeFakeElement(tag),
    createElementNS: (_ns: string, tag: string) => makeFakeElement(tag),
    createTextNode: (text: string) => makeFakeElement('', text),
  }
  return () => {
    if (prevDoc === undefined) delete (globalThis as { document?: unknown }).document
    else (globalThis as { document: unknown }).document = prevDoc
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

test('scope page renders all sources, 6 status guide cards, exclusions, and safe external links', () => {
  restore = installFakeDom()
  const root = renderPage('scope', makeCtx()) as unknown as FakeElement
  expect(root).not.toBeNull()

  const h1 = findAll(root, el => el.tagName === 'H1')
  expect(h1).toHaveLength(1)
  expect(collectText(h1[0])).toBe('Phạm vi & Pháp lý')

  const fullText = collectText(root)
  for (const id of profiles[edition].sources) {
    expect(fullText).toContain(policy.sources[id].title)
  }
  for (const excluded of guidance.excludedFromPhase1) {
    expect(fullText).toContain(excluded)
  }
  expect(fullText).toContain(scheduleZ.title)
  for (const label of Object.values(policy.statusLabels)) {
    expect(fullText).toContain(label)
  }

  const statusCards = findAll(root, el => el.className.includes('status-guide-card'))
  expect(statusCards).toHaveLength(6)

  const allLinks = findAll(root, el => el.tagName === 'A')
  const externalLinks = allLinks.filter(link => link.target === '_blank' || link.href.startsWith('https://'))
  expect(externalLinks.length).toBeGreaterThanOrEqual(profiles[edition].sources.length)
  for (const link of externalLinks) {
    expect(link.target).toBe('_blank')
    expect(link.rel).toBe('noopener noreferrer')
    expect(link.href.startsWith('https://')).toBe(true)
    expect(link.onclick).toBeNull()
  }
  const startLink = allLinks.find(link => link.dataset.page === 'home')
  expect(startLink).toBeDefined()
  expect(startLink?.href).toBe('/')
})

test('scope page law filter chips show tabular counts and toggle Z gate banner', () => {
  restore = installFakeDom()
  const root = renderPage('scope', makeCtx()) as unknown as FakeElement
  const chips = findAll(root, el => el.className.includes('filter-chip') && Boolean(el.dataset.filter))
  expect(chips).toHaveLength(7)

  const tbody = findAll(root, el => el.tagName === 'TBODY')[0]
  const zBanner = findAll(root, el => el.className.includes('scope-z-banner'))[0]
  expect(tbody.children).toHaveLength(profiles[edition].sources.length + 1)
  expect(zBanner.hidden).toBe(true)

  const pendingChip = chips.find(c => c.dataset.filter === 'PENDING')!
  pendingChip.onclick?.()
  expect(pendingChip.getAttribute('aria-pressed')).toBe('true')
  expect(zBanner.hidden).toBe(false)
  expect(tbody.children).toHaveLength(1)
  expect(collectText(tbody.children[0] as FakeElement)).toContain(scheduleZ.title)

  const personalChip = chips.find(c => c.dataset.filter === 'PERSONAL')!
  personalChip.onclick?.()
  expect(zBanner.hidden).toBe(true)
  expect(tbody.children).toHaveLength(3)
})

test('scope page instant search filters accent-insensitively without <form> and cleans raw technical note codes', () => {
  restore = installFakeDom()
  const root = renderPage('scope', makeCtx()) as unknown as FakeElement

  expect(findAll(root, el => el.tagName === 'FORM')).toHaveLength(0)

  const fullText = collectText(root)
  expect(fullText).not.toContain('tại G.')
  expect(fullText).not.toContain('Nhánh P1 xét')
  expect(fullText).toContain('tại Nghị định 356/2025/NĐ-CP.')
  expect(fullText).toContain('Áp dụng cho nhóm nghĩa vụ AI: xét')

  const searchInput = findAll(root, el => el.id === 'scope-search')[0]
  expect(searchInput).toBeDefined()
  expect(searchInput.autocomplete).toBe('off')

  const tbody = findAll(root, el => el.tagName === 'TBODY')[0]
  const statusEl = findAll(root, el => el.className.includes('scope-count-status'))[0]
  const totalRows = profiles[edition].sources.length + 1
  expect(statusEl.textContent).toBe(`Hiển thị ${totalRows}/${totalRows} văn bản`)

  searchInput.value = 'luat 91'
  searchInput.oninput?.()
  expect(tbody.children.length).toBeGreaterThan(0)
  expect(tbody.children.length).toBeLessThan(totalRows)
  expect(collectText(tbody)).toContain('91/2025/QH15')
  expect(statusEl.textContent).toBe(`Hiển thị ${tbody.children.length}/${totalRows} văn bản`)

  searchInput.value = ''
  searchInput.oninput?.()
  expect(tbody.children).toHaveLength(totalRows)
})

test('scope page omits redundant bottom action strip in both idle and inSession states', () => {
  restore = installFakeDom()
  for (const inSession of [false, true]) {
    const root = renderPage('scope', makeCtx({ inSession })) as unknown as FakeElement
    expect(findAll(root, el => el.className.includes('info-bottom-actions'))).toHaveLength(0)
    expect(findAll(root, el => el.tagName === 'BUTTON' && el.className.includes('btn-primary'))).toHaveLength(0)
  }
})

test('scope page obeys strict CSP, pure-DOM, and no-hash invariants', () => {
  const files = ['web/src/ui/pages/index.ts', 'web/src/ui/pages/scope.ts']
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
  ]
  for (const rel of files) {
    const src = read(rel)
    for (const pattern of forbidden) {
      expect(pattern.test(src), `${rel} matched forbidden ${pattern}`).toBe(false)
    }
  }
})
