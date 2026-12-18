import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, beforeAll, expect, test } from 'vitest'
import { reviewSummary, scheduleZ } from '../../../data/phase1.json'
import { policy, ready, sessionMaxAgeMinutes } from '../gate'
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
  open: boolean
  dataset: Record<string, string>
  attrs: Record<string, string>
  children: (FakeElement | string)[]
  onclick: (() => unknown) | null
  append: (...items: (FakeElement | string)[]) => void
  setAttribute: (k: string, v: string) => void
  getAttribute: (k: string) => string | undefined
}

function makeFakeElement(tag: string, text = ''): FakeElement {
  return {
    nodeType: tag ? 1 : 3,
    tagName: tag.toUpperCase(),
    id: '',
    className: '',
    textContent: text,
    hidden: false,
    open: false,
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
    setAttribute(k, v) {
      this.attrs[k] = v
    },
    getAttribute(k) {
      return this.attrs[k]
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

test('transparency alias opens merged About & Transparency page with technical verification drawer expanded', () => {
  restore = installFakeDom()
  const root = renderPage('transparency', makeCtx()) as unknown as FakeElement
  expect(root).not.toBeNull()

  const h1 = findAll(root, el => el.tagName === 'H1')
  expect(h1).toHaveLength(1)
  expect(collectText(h1[0])).toBe('Giới thiệu & Minh bạch')

  const drawer = findAll(root, el => el.id === 'tech-verification')[0]
  expect(drawer).toBeDefined()
  expect(drawer.open).toBe(true)

  const fullText = collectText(root)
  expect(fullText).toContain(policy.release)
  expect(fullText).toContain('SHA-256')
  expect(fullText).toContain(scheduleZ.title)
  expect(fullText).toContain('01/07/2027')
  expect(fullText).toContain(`${sessionMaxAgeMinutes}`)
  expect(fullText).toContain(`${reviewSummary.totalRows}/${reviewSummary.totalRows}`)
  expect(fullText).toContain('Công ty TNHH Luật Tân Sơn')
  expect(fullText).toContain('L1–L3')
  expect(fullText).toContain('L16–L19')
})

test('transparency page obeys strict CSP, pure-DOM, and no-hash invariants', () => {
  const files = [
    'web/src/ui/pages/index.ts',
    'web/src/ui/pages/shared.ts',
    'web/src/ui/pages/transparency.ts',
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
    /<form\b/i,
  ]
  for (const rel of files) {
    const src = read(rel)
    for (const pattern of forbidden) {
      expect(pattern.test(src), `${rel} matched forbidden ${pattern}`).toBe(false)
    }
  }
})
