import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, beforeAll, expect, test } from 'vitest'
import { policy, ready } from '../gate'
import { annotateText, DECISION_KEYWORDS, GLOSSARY_TERMS } from './glossary'

const repoRoot = resolve(import.meta.dirname, '../../..')
const read = (rel: string) => readFileSync(resolve(repoRoot, rel), 'utf8')

interface FakeNode {
  nodeType: number
  tagName?: string
  className: string
  textContent: string
  dataset: Record<string, string>
  attrs: Record<string, string>
  children: (FakeNode | string)[]
  append: (...items: (FakeNode | string)[]) => void
  setAttribute: (k: string, v: string) => void
  addEventListener: () => void
}

function makeNode(tag?: string, text = ''): FakeNode {
  const node: FakeNode = {
    nodeType: tag ? 1 : 3,
    tagName: tag?.toUpperCase(),
    className: '',
    textContent: text,
    dataset: {},
    attrs: {},
    children: [],
    append(...items) {
      for (const item of items) {
        this.children.push(item)
        this.textContent += typeof item === 'string' ? item : item.textContent
      }
    },
    setAttribute(k, v) {
      this.attrs[k] = v
    },
    addEventListener() {},
  }
  return node
}

function installFakeDocument() {
  const prev = (globalThis as { document?: unknown }).document
  ;(globalThis as { document: unknown }).document = {
    createDocumentFragment: () => makeNode('FRAGMENT'),
    createElement: (tag: string) => makeNode(tag),
    createTextNode: (text: string) => makeNode(undefined, text),
  }
  return () => {
    if (prev === undefined) delete (globalThis as { document?: unknown }).document
    else (globalThis as { document: unknown }).document = prev
  }
}

let restoreDoc: (() => void) | undefined
beforeAll(async () => { expect(await ready).toBe(true) })
afterEach(() => {
  restoreDoc?.()
  restoreDoc = undefined
})

test('WEB04 glossary terms reference only approved policy sources and avoid ABC/scores', () => {
  const ids = new Set<string>()
  for (const entry of GLOSSARY_TERMS) {
    expect(ids.has(entry.id)).toBe(false)
    ids.add(entry.id)
    expect(entry.term.trim().length).toBeGreaterThan(1)
    expect(entry.summary.trim().length).toBeGreaterThan(20)
    expect(/\bABC\b/i.test(entry.summary)).toBe(false)
    expect(entry.sources.length).toBeGreaterThan(0)
    for (const ref of entry.sources) {
      expect(Object.hasOwn(policy.sources, ref.source), `${entry.id} -> ${ref.source}`).toBe(true)
    }
  }
  expect(DECISION_KEYWORDS.length).toBeGreaterThanOrEqual(10)
})

test('WEB04 annotateText preserves exact verbatim text across all 74 questions and 49 rules', () => {
  restoreDoc = installFakeDocument()
  let totalTerms = 0
  let totalKeywords = 0

  for (const q of policy.questions) {
    for (const text of [q.title, q.help]) {
      const frag = annotateText(text) as unknown as FakeNode
      expect(frag.textContent).toBe(text)
      for (const child of frag.children) {
        if (typeof child === 'string') continue
        if (child.tagName === 'BUTTON' && child.className.includes('term-trigger')) {
          expect(child.attrs['aria-expanded']).toBe('false')
          expect(child.attrs['aria-haspopup']).toBe('dialog')
          totalTerms++
        }
        if (child.tagName === 'MARK' && child.className.includes('kw-emphasis')) {
          totalKeywords++
        }
      }
    }
  }

  for (const r of policy.rules) {
    for (const text of [r.title, r.action, r.evidence, r.completion, r.note]) {
      const frag = annotateText(text) as unknown as FakeNode
      expect(frag.textContent).toBe(text)
    }
  }

  expect(totalTerms).toBeGreaterThan(20)
  expect(totalKeywords).toBeGreaterThan(15)
})

test('WEB04 annotateText prefers longest compound legal term and respects word boundaries', () => {
  restoreDoc = installFakeDocument()
  const compound = 'Kiểm tra hồ sơ đánh giá tác động chuyển dữ liệu cá nhân xuyên biên giới trước khi mở beta.'
  const frag = annotateText(compound) as unknown as FakeNode
  expect(frag.textContent).toBe(compound)

  const termNodes = frag.children.filter(
    (c): c is FakeNode => typeof c !== 'string' && c.tagName === 'BUTTON',
  )
  expect(termNodes).toHaveLength(1)
  expect(termNodes[0].dataset.term).toBe('cross-border-dpia')

  const kwNodes = frag.children.filter(
    (c): c is FakeNode => typeof c !== 'string' && c.tagName === 'MARK',
  )
  expect(kwNodes.map(n => n.textContent)).toContain('trước khi mở beta')
})

test('WEB04 security, CSP, pure-DOM, and WEB05/WEB06 contract invariants hold', () => {
  const uiFiles = [
    'web/src/ui/app.ts',
    'web/src/ui/dom.ts',
    'web/src/ui/home.ts',
    'web/src/ui/glossary.ts',
    'web/src/ui/results.ts',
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
  ]

  for (const file of uiFiles) {
    const src = read(file)
    for (const pattern of forbidden) {
      expect(pattern.test(src), `${file} matched forbidden ${pattern}`).toBe(false)
    }
  }

  const html = read('web/index.html')
  expect(html.includes('<dialog')).toBe(false)
  expect(html.includes('id="session-bar"')).toBe(true)
  expect(html.includes('data-page="about"')).toBe(true)
  expect(html.includes('data-page="scope"')).toBe(true)
  expect(html.includes('data-page="privacy"')).toBe(true)
  expect(html.includes('data-page="transparency"')).toBe(true)
  expect(html.includes('data-page="contact"')).toBe(true)

  const css = read('web/src/styles/app.css')
  for (const token of [
    '--bg-canvas',
    '--bg-surface',
    '--bg-obsidian',
    '--accent',
    '--status-gap-ink',
    '--status-review-ink',
    '--status-unknown-ink',
    '--status-ok-ink',
    '--status-exempt-ink',
    '--status-na-ink',
    '--radius-sm',
    '--dur-fast',
    '@media (prefers-reduced-motion: reduce)',
    '.form-workbench',
    '.swiss-caliper',
    '.swiss-sheet',
    '.kleene-switch',
    '.clause-grid',
    '.q-fieldset',
  ]) {
    expect(css.includes(token), `app.css missing ${token}`).toBe(true)
  }

  expect(css.includes('0 0 0 2px var(--accent-ring)')).toBe(false)
  expect(css.includes('0 0 0 3px var(--accent-ring)')).toBe(false)
  expect(css.includes('border: 0;')).toBe(true)

  const resultsSrc = read('web/src/ui/results.ts')
  expect(resultsSrc.includes('exportControls(report, current, printAll)')).toBe(true)
  expect(resultsSrc.includes('dataset.tier')).toBe(true)

  const appSrc = read('web/src/ui/app.ts')
  expect(appSrc.includes('./pages/index.ts')).toBe(true)
  expect(appSrc.includes('Câu ${pos}/${total}')).toBe(true)
  expect(appSrc.includes('Vui lòng chọn một phương án')).toBe(true)
})
