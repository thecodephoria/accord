import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, beforeAll, expect, test } from 'vitest'
import fullCases from '../../../data/cases.json'
import sampleReport from '../../../fixtures/report.T01.json'
import { edition, policy, ready } from '../gate'
import { evaluate, openFindings } from '../report'
import { normalize } from '../session'
import { formatPlainNote, formatPlainWhy, formatSourceNote, normalizeSearchText } from './display-text'
import {
  annotateText,
  closeGlossaryPopover,
  createTermChip,
  DECISION_KEYWORDS,
  extractGlossaryEntries,
  GLOSSARY_TERMS,
} from './glossary'
import { buildReviewHandoffPayload } from './about-contact'
import { UI_COPY } from './copy'
import { buildSurveySequence, computeSurveyProgress, getQuestionDisplayTitle, QUESTION_DISPLAY_TITLES, QUESTION_SHORT_LABELS, SURVEY_CHAPTERS } from './question-ui'
import { CHECKLISTS, buildOperationalProfile, hydrateChecklists } from '../operational-profile'
import { buildPriorityBrief, results } from './results'
import { runSurveySession, type PersistedSurveySession } from './survey-view'

const repoRoot = resolve(import.meta.dirname, '../../..')
const read = (rel: string) => readFileSync(resolve(repoRoot, rel), 'utf8')
const readAllCss = () => [
  'web/src/styles/app.css',
  'web/src/styles/partials/tokens-base.css',
  'web/src/styles/partials/motion.css',
  'web/src/styles/partials/home.css',
  'web/src/styles/partials/survey.css',
  'web/src/styles/partials/results.css',
  'web/src/styles/partials/info-pages.css',
  'web/src/styles/partials/responsive.css',
].map(read).join('\n')
const readAppSuite = () => [
  'web/src/ui/app.ts',
  'web/src/ui/survey-view.ts',
  'web/src/ui/summary-view.ts',
].map(read).join('\n')

function functionBody(src: string, name: string): string {
  const start = src.indexOf(`function ${name}(`)
  expect(start, `${name} must exist`).toBeGreaterThanOrEqual(0)
  const rest = src.slice(start)
  const next = rest.slice(1).search(/\n(?:export )?(?:async )?(?:function|interface) /)
  return next === -1 ? rest : rest.slice(0, next + 1)
}

interface FakeClassList {
  add: (...tokens: string[]) => void
  remove: (...tokens: string[]) => void
  toggle: (token: string, force?: boolean) => boolean
  contains: (token: string) => boolean
}

interface FakeNode {
  nodeType: number
  tagName?: string
  id: string
  className: string
  classList: FakeClassList
  textContent: string
  value: string
  type: string
  hidden: boolean
  open: boolean
  disabled: boolean
  tabIndex: number
  isConnected: boolean
  style: Record<string, string>
  dataset: Record<string, string>
  attrs: Record<string, string>
  options: { text: string; value: string }[]
  children: (FakeNode | string)[]
  parentNode: FakeNode | null
  listeners: Record<string, ((e: unknown) => void)[]>
  onclick: ((e?: unknown) => void) | null
  onchange: ((e?: unknown) => void) | null
  append: (...items: (FakeNode | string)[]) => void
  replaceChildren: (...items: (FakeNode | string)[]) => void
  add: (opt: { text: string; value: string }) => void
  setAttribute: (k: string, v: string) => void
  getAttribute: (k: string) => string | null
  hasAttribute: (k: string) => boolean
  removeAttribute: (k: string) => void
  addEventListener: (type: string, fn: (e: unknown) => void) => void
  dispatchEvent: (e: { type: string; [k: string]: unknown }) => boolean
  click: (detail?: number) => void
  focus: () => void
  contains: (other: FakeNode | null) => boolean
  closest: (sel: string) => FakeNode | null
  getBoundingClientRect: () => { top: number; bottom: number; left: number; width: number; height: number }
  scrollIntoView: () => void
  cloneNode: (deep?: boolean) => FakeNode
  replaceWith: (other: FakeNode) => void
  querySelector: (sel: string) => FakeNode | null
  querySelectorAll: (sel: string) => FakeNode[]
}

function matchesSimpleSelector(node: FakeNode, sel: string): boolean {
  if (sel.startsWith('#')) return node.id === sel.slice(1)
  if (sel.startsWith('.')) return node.classList.contains(sel.slice(1))
  if (sel === 'a[href]') {
    return node.tagName === 'A' && Boolean((node as unknown as { href?: string }).href || node.attrs.href)
  }
  if (sel.startsWith('[tabindex]')) return node.tabIndex >= 0 && 'tabindex' in node.attrs
  const attrMatch = sel.match(/^\[([^=\]]+)(?:="([^"]*)")?\]$/)
  if (attrMatch) {
    const [, attr, val] = attrMatch
    if (attr.startsWith('data-')) {
      const key = attr.slice(5).replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())
      return val === undefined ? key in node.dataset : node.dataset[key] === val
    }
    return val === undefined ? attr in node.attrs : node.attrs[attr] === val
  }
  const tagClass = sel.match(/^([a-z]+)\.(.+)$/i)
  if (tagClass) {
    return node.tagName === tagClass[1].toUpperCase() &&
      tagClass[2].split('.').every(cls => node.classList.contains(cls))
  }
  return node.tagName === sel.toUpperCase()
}

function makeClassList(node: FakeNode): FakeClassList {
  const tokens = () => node.className.split(/\s+/).filter(Boolean)
  const write = (list: string[]) => { node.className = list.join(' ') }
  return {
    add(...items) {
      const set = new Set(tokens())
      for (const it of items) if (it) set.add(it)
      write([...set])
    },
    remove(...items) {
      const drop = new Set(items)
      write(tokens().filter(t => !drop.has(t)))
    },
    toggle(token, force) {
      const has = tokens().includes(token)
      const next = force === undefined ? !has : force
      if (next && !has) this.add(token)
      else if (!next && has) this.remove(token)
      return next
    },
    contains(token) {
      return tokens().includes(token)
    },
  }
}

function makeNode(tag?: string, text = '', ownerDoc?: { activeElement: FakeNode | null }): FakeNode {
  const node: FakeNode = {
    nodeType: tag ? 1 : 3,
    tagName: tag?.toUpperCase(),
    id: '',
    className: '',
    classList: null as unknown as FakeClassList,
    textContent: text,
    value: '',
    type: '',
    hidden: false,
    open: false,
    disabled: false,
    tabIndex: 0,
    isConnected: true,
    style: {},
    dataset: {},
    attrs: {},
    options: [],
    children: [],
    parentNode: null,
    listeners: {},
    onclick: null,
    onchange: null,
    append(...items) {
      for (const item of items) {
        if (typeof item !== 'string') {
          if (item.tagName === 'FRAGMENT') {
            this.append(...item.children)
            continue
          }
          item.parentNode = this
        }
        this.children.push(item)
        this.textContent += typeof item === 'string' ? item : item.textContent
      }
    },
    replaceChildren(...items) {
      this.children = []
      this.textContent = ''
      this.append(...items)
    },
    add(opt) {
      this.options.push(opt)
    },
    setAttribute(k, v) {
      this.attrs[k] = v
      if (k === 'id') this.id = v
      if (k === 'class') this.className = v
    },
    getAttribute(k) {
      return this.attrs[k] ?? null
    },
    hasAttribute(k) {
      return k in this.attrs
    },
    removeAttribute(k) {
      delete this.attrs[k]
    },
    addEventListener(type, fn) {
      ;(this.listeners[type] ??= []).push(fn)
    },
    dispatchEvent(e) {
      let defaultPrevented = false
      const evt = {
        ...e,
        get defaultPrevented() { return defaultPrevented },
        preventDefault() { defaultPrevented = true },
        stopPropagation() {},
      }
      if (e.type === 'click' && this.onclick) this.onclick(evt)
      for (const fn of this.listeners[e.type] ?? []) fn(evt)
      return !defaultPrevented
    },
    click(detail = 1) {
      this.dispatchEvent({ type: 'click', detail })
    },
    focus() {
      if (ownerDoc) ownerDoc.activeElement = node
    },
    contains(other) {
      if (!other) return false
      if (other === node) return true
      return node.children.some(c => typeof c !== 'string' && c.contains(other))
    },
    closest(sel) {
      let cur: FakeNode | null = node
      while (cur) {
        if (matchesSimpleSelector(cur, sel)) return cur
        cur = cur.parentNode
      }
      return null
    },
    getBoundingClientRect() {
      return { top: 100, bottom: 124, left: 40, width: 120, height: 24 }
    },
    scrollIntoView() {},
    cloneNode(deep = false) {
      const copy = makeNode(this.tagName?.toLowerCase(), '', ownerDoc)
      copy.id = this.id
      copy.className = this.className
      copy.hidden = this.hidden
      copy.open = this.open
      copy.dataset = { ...this.dataset }
      copy.attrs = { ...this.attrs }
      if (deep) {
        for (const ch of this.children) {
          copy.append(typeof ch === 'string' ? ch : ch.cloneNode(true))
        }
      } else {
        copy.textContent = this.textContent
      }
      return copy
    },
    replaceWith(other) {
      if (!this.parentNode) return
      const idx = this.parentNode.children.indexOf(this)
      if (idx >= 0) {
        this.parentNode.children[idx] = other
        other.parentNode = this.parentNode
      }
    },
    querySelector(sel) {
      return this.querySelectorAll(sel)[0] ?? null
    },
    querySelectorAll(sel) {
      const parts = sel.split(',').map(s => s.trim()).filter(Boolean)
      const out: FakeNode[] = []
      const walk = (cur: FakeNode) => {
        for (const ch of cur.children) {
          if (typeof ch === 'string' || ch.nodeType !== 1) continue
          if (parts.some(p => matchesSimpleSelector(ch, p))) out.push(ch)
          walk(ch)
        }
      }
      walk(node)
      return out
    },
  }
  node.classList = makeClassList(node)
  return node
}

function installFakeDocument() {
  const prevDoc = (globalThis as { document?: unknown }).document
  const prevWin = (globalThis as { window?: unknown }).window
  const prevOpt = (globalThis as { Option?: unknown }).Option
  const docState: { activeElement: FakeNode | null; body: FakeNode; listeners: Record<string, ((e: unknown) => void)[]> } = {
    activeElement: null,
    body: null as unknown as FakeNode,
    listeners: {},
  }
  docState.body = makeNode('body', '', docState)
  const doc = {
    body: docState.body,
    documentElement: { clientWidth: 1280, clientHeight: 800 },
    get activeElement() { return docState.activeElement },
    createDocumentFragment: () => makeNode('FRAGMENT', '', docState),
    createElement: (tag: string) => makeNode(tag, '', docState),
    createElementNS: (_ns: string, tag: string) => makeNode(tag, '', docState),
    createTextNode: (text: string) => makeNode(undefined, text, docState),
    addEventListener: (type: string, fn: (e: unknown) => void) => {
      ;(docState.listeners[type] ??= []).push(fn)
    },
    dispatchEvent: (e: { type: string; [k: string]: unknown }) => {
      let defaultPrevented = false
      const evt = {
        ...e,
        get defaultPrevented() { return defaultPrevented },
        preventDefault() { defaultPrevented = true },
      }
      for (const fn of docState.listeners[e.type] ?? []) fn(evt)
    },
  }
  ;(globalThis as { document: unknown }).document = doc
  ;(globalThis as { window: unknown }).window = {
    innerWidth: 1280,
    innerHeight: 800,
    matchMedia: () => ({ matches: true }),
    setTimeout: globalThis.setTimeout.bind(globalThis),
    clearTimeout: globalThis.clearTimeout.bind(globalThis),
    addEventListener: () => {},
    print: () => {},
    scrollTo: () => {},
  }
  ;(globalThis as { Option: unknown }).Option = function (text = '', value = '') {
    const opt = makeNode('option', text, docState)
    opt.value = value
    return opt
  }
  return () => {
    closeGlossaryPopover()
    if (prevDoc === undefined) delete (globalThis as { document?: unknown }).document
    else (globalThis as { document: unknown }).document = prevDoc
    if (prevWin === undefined) delete (globalThis as { window?: unknown }).window
    else (globalThis as { window: unknown }).window = prevWin
    if (prevOpt === undefined) delete (globalThis as { Option?: unknown }).Option
    else (globalThis as { Option: unknown }).Option = prevOpt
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
    'web/src/ui/survey-view.ts',
    'web/src/operational-profile.ts',
    'web/src/ui/summary-view.ts',
    'web/src/ui/dom.ts',
    'web/src/ui/home.ts',
    'web/src/ui/copy.ts',
    'web/src/ui/display-text.ts',
    'web/src/ui/question-ui.ts',
    'web/src/ui/glossary.ts',
    'web/src/ui/results.ts',
    'web/src/sample-cases.ts',
  ]
  const forbidden = [
    /\binnerHTML\b/,
    /\bouterHTML\b/,
    /\binsertAdjacentHTML\b/,
    /\bdocument\.write\b/,
    /\blocalStorage\b/,
    /\bindexedDB\b/,
    /\bdocument\.cookie\b/,
    /\bfetch\s*\(/,
    /https?:\/\/fonts\./,
  ]

  for (const file of uiFiles) {
    const src = read(file)
    for (const pattern of forbidden) {
      if (file === 'web/src/ui/copy.ts' && (pattern.source === '\\blocalStorage\\b' || pattern.source === '\\bindexedDB\\b')) {
        const apiPattern = new RegExp(`\\b(?:window\\.)?${pattern.source.replace(/\\b/g, '')}\\s*\\.`)
        expect(apiPattern.test(src), `${file} matched forbidden API ${apiPattern}`).toBe(false)
        continue
      }
      expect(pattern.test(src), `${file} matched forbidden ${pattern}`).toBe(false)
    }
    if (file !== 'web/src/ui/app.ts') {
      const apiPattern = file === 'web/src/ui/copy.ts'
        ? /\b(?:window\.)?sessionStorage\s*\./
        : /\bsessionStorage\b/
      expect(apiPattern.test(src), `${file} must not access sessionStorage directly`).toBe(false)
    }
  }
  const appOnlySrc = read('web/src/ui/app.ts')
  expect(appOnlySrc.includes("SESSION_STORAGE_KEY = 'tuanthuso.session.v1'")).toBe(true)
  expect(appOnlySrc.includes('if (activeSampleView) return')).toBe(true)
  expect(appOnlySrc.includes('beforeunload')).toBe(false)
  for (const file of uiFiles) {
    expect(read(file), `${file} must not register beforeunload`).not.toMatch(/\bbeforeunload\b/)
  }

  const html = read('web/index.html')
  expect(html.includes('<dialog')).toBe(false)
  expect(html.includes('id="session-bar"')).toBe(true)
  expect(html.includes('data-page="scope"')).toBe(true)
  expect(html.includes('data-page="privacy"')).toBe(true)
  expect(html.includes('data-page="about"')).toBe(true)
  expect(html.includes('data-page="contact"')).toBe(true)
  expect(html.includes('Qoreveil')).toBe(true)
  expect(html.includes('Luật Tân Sơn')).toBe(true)

  const css = readAllCss()
  for (const token of [
    '--bg: #FFFFFF',
    '--surface: #FFFFFF',
    '--surface-soft: #F1F4F9',
    '--ink: #0F172A',
    '--accent: #0A58E5',
    '--st-gap-ink: #C61D23',
    '--st-review-ink: #A14A06',
    '--st-unknown-ink: #6D28D9',
    '--st-ok-ink: #157347',
    '--st-exempt-ink: #0E7490',
    '--st-na-ink: #475569',
    '@media (prefers-reduced-motion: reduce)',
    'grid-template-rows: subgrid',
    '.form-workbench',
    '.tf-shell',
    '.tf-top-progress',
    '.tf-choices',
    '.tf-mapping-strip',
    '.tf-drawer',
    '.tf-op-profile',
  ]) {
    expect(css.includes(token), `app.css missing ${token}`).toBe(true)
  }

  expect(css.includes('--ease-spring')).toBe(false)

  const resultsSrc = read('web/src/ui/results.ts')
  expect(resultsSrc.includes('exportControls(report, current, printAll, operationalProfile, { sample: isSample })')).toBe(true)
  expect(resultsSrc.includes('dataset.section')).toBe(true)
  const printCss = read('web/src/styles/print.css')
  expect(printCss.includes('.sample-mode-banner')).toBe(false)
  expect(printCss.includes('.sample-mode-resume-btn')).toBe(false)

  const appSrc = readAppSuite()
  expect(appSrc.includes('./pages/index.ts')).toBe(true)
  expect(appSrc.includes('Câu ${pos}/')).toBe(true)
  expect(appSrc.includes('UI_COPY.survey.missingField')).toBe(true)
  expect(appSrc.includes('sample: true')).toBe(true)
  expect(appSrc.includes('resumePausedSession')).toBe(true)
  expect(/\bconfirm\s*\(/.test(appSrc)).toBe(false)
})

test('WEB04 F7 glossary keyboard activation moves focus into #glossary-popover, cycles Tab, and Esc restores trigger focus', () => {
  restoreDoc = installFakeDocument()
  const entries = extractGlossaryEntries('Chỉ chủ sở hữu hoặc hộ kinh doanh sử dụng BaaS.')
  expect(entries.map(e => e.id)).toEqual(['data-owner', 'household-business', 'baas'])

  const chip = createTermChip(entries[0])
  document.body.append(chip as unknown as Node)
  chip.focus()
  expect(document.activeElement).toBe(chip)

  // Keyboard activation (detail=0) moves focus inside #glossary-popover to closeBtn
  chip.dispatchEvent({ type: 'click', detail: 0 } as unknown as Event)
  const pop = document.body.querySelector('#glossary-popover') as unknown as FakeNode | null
  expect(pop).not.toBeNull()
  expect(pop!.hidden).toBe(false)
  const closeBtn = pop!.querySelector('.glossary-pop-close')!
  expect(document.activeElement).toBe(closeBtn)

  // Tab cycling inside popover wraps cleanly between first and last focusable
  const focusables = pop!.querySelectorAll('button, a')
  expect(focusables.length).toBeGreaterThanOrEqual(2)
  focusables[focusables.length - 1].focus()
  pop!.dispatchEvent({ type: 'keydown', key: 'Tab', shiftKey: false })
  expect(document.activeElement).toBe(focusables[0])

  focusables[0].focus()
  pop!.dispatchEvent({ type: 'keydown', key: 'Tab', shiftKey: true })
  expect(document.activeElement).toBe(focusables[focusables.length - 1])

  // Escape closes popover and restores focus back to the trigger chip
  ;(document as unknown as FakeNode).dispatchEvent({ type: 'keydown', key: 'Escape' })
  expect(pop!.hidden).toBe(true)
  expect(document.activeElement).toBe(chip)
})

test('WEB04 F13 results syncs unified 1-1 KPI/tab/subfilter model, resets cleanly on "Xóa lọc", and sets 2-line preview on non-NA rules', () => {
  restoreDoc = installFakeDocument()
  const evaluated = evaluate(fullCases.cases[0].answers, new Date(sampleReport.generatedAt), 'CONTENT', edition)
  expect(evaluated.mode).toBe('REPORT')
  if (evaluated.mode !== 'REPORT') return

  const host = results(evaluated.report, () => {}, () => true) as unknown as FakeNode
  document.body.append(host as unknown as Node)

  const cards = host.querySelectorAll('.count-card')
  expect(cards).toHaveLength(6)
  for (const c of cards) {
    expect(c.classList.contains('is-active')).toBe(false)
    expect(c.getAttribute('aria-pressed')).toBe('false')
  }

  // No detached .active-kpi-pill or legacy subfilter/dropdown rows exist
  expect(host.querySelector('.active-kpi-pill')).toBeNull()
  expect(host.querySelector('.actionable-subfilter')).toBeNull()
  expect(host.querySelector('.criteria-controls-row')).toBeNull()

  const tabs = host.querySelectorAll('.duty-tab')
  expect(tabs).toHaveLength(5)
  const actionableTab = tabs.find(t => t.dataset.filterChip === 'ACTIONABLE')!
  const allTab = tabs.find(t => t.dataset.filterChip === 'ALL')!
  expect(actionableTab.classList.contains('is-active')).toBe(true)
  expect(actionableTab.getAttribute('aria-pressed')).toBe('true')

  // Click GAP card -> KPI isolates GAP, chip appears, only GAP rules render
  const gapCard = cards.find(c => c.dataset.statusCard === 'GAP')!
  gapCard.click()
  expect(gapCard.classList.contains('is-active')).toBe(true)
  expect(gapCard.getAttribute('aria-pressed')).toBe('true')
  expect(actionableTab.classList.contains('is-active')).toBe(false)
  const chipsSlot = host.querySelector('.reg-active-chips')!
  expect(chipsSlot.querySelectorAll('.filter-chip').length).toBe(1)
  expect(host.querySelectorAll('.rule-card').every(c => c.dataset.status === 'GAP')).toBe(true)

  // Click chip remove button -> restores default ACTIONABLE view
  chipsSlot.querySelector('button')!.click()
  expect(gapCard.classList.contains('is-active')).toBe(false)
  expect(gapCard.getAttribute('aria-pressed')).toBe('false')
  expect(actionableTab.classList.contains('is-active')).toBe(true)
  expect(chipsSlot.hidden).toBe(true)
  const expectedOpen = openFindings(evaluated.report.findings).length
  expect(host.querySelectorAll('.rule-card').length).toBe(expectedOpen)

  // Click "Tất cả" tab -> renders all findings including NA with .is-na-preview
  allTab.click()
  expect(allTab.classList.contains('is-active')).toBe(true)
  expect(host.querySelectorAll('.rule-card').length).toBe(evaluated.report.findings.length)
  const naCard = host.querySelectorAll('.rule-card').find(c => c.dataset.status === 'NA')
  if (naCard) expect(naCard.querySelector('.rule-preview')!.classList.contains('is-na-preview')).toBe(true)
})

test('Results instant RAM search matches accent-insensitive Vietnamese text inside closed details and responds to / shortcut', () => {
  restoreDoc = installFakeDocument()
  const evaluated = evaluate(fullCases.cases[0].answers, new Date(sampleReport.generatedAt), 'CONTENT', edition)
  expect(evaluated.mode).toBe('REPORT')
  if (evaluated.mode !== 'REPORT') return

  const host = results(evaluated.report, () => {}, () => true) as unknown as FakeNode
  document.body.append(host as unknown as Node)

  const searchInput = host.querySelector('#results-search')!
  expect(searchInput).not.toBeNull()
  expect(host.querySelectorAll('form')).toHaveLength(0)

  // Switch to ALL so we search across full findings
  const allTab = host.querySelectorAll('.duty-tab').find(t => t.dataset.filterChip === 'ALL')!
  allTab.click()

  // Accent-insensitive search for "nhay cam" matches closed rule cards containing "nhạy cảm"
  searchInput.value = 'nhay cam'
  searchInput.dispatchEvent({ type: 'input' })
  const matched = host.querySelectorAll('.rule-card')
  expect(matched.length).toBeGreaterThan(0)
  expect(matched.length).toBeLessThan(evaluated.report.findings.length)
  expect(matched.every(c => c.open === false)).toBe(true)

  // Search by rule code e.g. "XB01"
  searchInput.value = 'XB01'
  searchInput.dispatchEvent({ type: 'input' })
  expect(host.querySelectorAll('.rule-card').map(c => c.dataset.rule)).toContain('XB01')

  // Non-matching query shows empty state with clear button
  searchInput.value = 'khong-ton-tai-999'
  searchInput.dispatchEvent({ type: 'input' })
  expect(host.querySelectorAll('.rule-card')).toHaveLength(0)
  expect(host.querySelector('.criteria-empty-state')).not.toBeNull()

  // Escape inside search clears query
  searchInput.dispatchEvent({ type: 'keydown', key: 'Escape' })
  expect(searchInput.value).toBe('')
  expect(host.querySelectorAll('.rule-card').length).toBe(evaluated.report.findings.length)

  // Pressing '/' on document focuses #results-search
  ;(document as unknown as FakeNode).dispatchEvent({ type: 'keydown', key: '/' })
  expect(document.activeElement).toBe(searchInput)
})

test('UI display-text layer strips raw question IDs in formatPlainWhy, cleans source notes, and displays H02 with "Đơn vị"', () => {
  expect(normalizeSearchText('Dữ liệu nhạy cảm — Luật 91/2025 (Đơn vị)')).toBe('du lieu nhay cam — luat 91/2025 (don vi)')
  expect(formatSourceNote('Xem Điều 12 và bản sửa khoản 2 Điều 16 tại G.')).toBe('Xem Điều 12 và bản sửa khoản 2 Điều 16 tại Nghị định 356/2025/NĐ-CP.')
  expect(formatSourceNote('Nhánh P1 xét vai trò, phân loại, thông báo và chuyển tiếp.')).toBe('Áp dụng cho nhóm nghĩa vụ AI: xét vai trò, phân loại, thông báo và chuyển tiếp.')
  expect(formatSourceNote('Áp dụng cho văn bản mới (mã Z).')).toBe('Áp dụng cho văn bản mới.')

  const h02Raw = policy.questions.find(q => q.id === 'H02')!.title
  const h02Display = getQuestionDisplayTitle('H02', h02Raw)
  expect(QUESTION_DISPLAY_TITLES.H02).toBe(h02Display)
  expect(h02Display).toContain('Đơn vị')
  expect(h02Display).not.toContain('Doanh nghiệp')

  const evaluated = evaluate(fullCases.cases[0].answers, new Date(sampleReport.generatedAt), 'CONTENT', edition)
  expect(evaluated.mode).toBe('REPORT')
  if (evaluated.mode !== 'REPORT') return
  const qTitle = (id: string) => policy.questions.find(q => q.id === id)?.title ?? id
  for (const f of evaluated.report.findings) {
    const plain = formatPlainWhy(f, qTitle)
    expect(plain, `${f.id} leaked raw fact IDs: ${plain}`).not.toMatch(/\([A-Z]\d{2}:\s/)
    expect(plain, `${f.id} leaked raw trace label: ${plain}`).not.toContain('Dữ kiện đã ghi nhận:')
  }

  for (const r of policy.rules) {
    const note = formatPlainNote(r.note)
    expect(note, `${r.id} note leaked raw predicate: ${note}`).not.toMatch(/[A-Z]\d{2}[=∈]|employeeOnly|chế tài [VW]\b|\bREVIEW\b/)
  }
})

test('WEB04 F3/F5/F6/F7/F8/F10/F11/F12/F17/F18/F19/F20/F23 app.ts structural & behavioral invariants', () => {
  const appSrc = readAppSuite()
  // Inline reset confirm bar & centralized UI_COPY
  expect(appSrc.includes('reset-confirm-bar')).toBe(true)
  expect(appSrc.includes('UI_COPY.survey.resetConfirmOk')).toBe(true)
  expect(appSrc.includes('UI_COPY.survey.restartBtn')).toBe(true)

  // #brand-home preserves active session via openHome()
  expect(appSrc.includes('activeHomeView')).toBe(true)
  expect(appSrc.includes('if (currentSession) openHome()')).toBe(true)

  // ADR-005 Focus Canvas + 4 Phiếu nhận diện thực tế (no Cloze dropdown / 268px sidebar)
  expect(appSrc.includes('CHECKLISTS')).toBe(true)
  expect(appSrc.includes('CHECKLIST_IDS')).toBe(true)
  expect(appSrc.includes('buildSurveySequence')).toBe(true)
  expect(appSrc.includes('tf-top-progress')).toBe(true)
  expect(appSrc.includes('tf-drawer')).toBe(true)
  expect(appSrc.includes('tf-q-nav')).toBe(true)
  expect(appSrc.includes('CLOZE_TEMPLATES')).toBe(false)
  expect(appSrc.includes('progress-ruler')).toBe(false)

  // Lifecycle, fail-closed gates, sessionStorage persistence (no beforeunload), and Step 1 inline-only S02 urgent alert
  expect(appSrc.includes('beforeunload')).toBe(false)
  expect(appSrc.includes('tuanthuso.session.v1')).toBe(true)
  expect(appSrc.includes('savePersistedSession')).toBe(true)
  expect(appSrc.includes('loadPersistedSession')).toBe(true)
  expect(appSrc.includes('clearPersistedSession')).toBe(true)
  expect(appSrc.includes('sessionMaxAgeMinutes - 15')).toBe(true)
  expect(appSrc.includes('INTEGRITY_MISMATCH')).toBe(true)
  expect(appSrc.includes('SESSION_EXPIRED')).toBe(true)
  expect(appSrc.includes('BEFORE_VALID_FROM')).toBe(true)
  expect(appSrc.includes('syncUrgentVisibility')).toBe(true)
  expect(appSrc.includes('(currentStep ?? 1) > 1')).toBe(true)
  expect(appSrc.includes('summary-disabled-note')).toBe(false)
})

test('WEB04 sessionStorage contract: fixed versioned key, RAM-only fallback, expiry clearing, info-route restore, SUMMARY-to-REPORT persist, and no sample writes', () => {
  const appSrc = read('web/src/ui/app.ts')
  const surveySrc = read('web/src/ui/survey-view.ts')
  const copySrc = read('web/src/ui/copy.ts')
  const privacySrc = read('web/src/ui/pages/privacy.ts')

  // 1 fixed key only; every storage operation uses the key constant
  expect(appSrc.match(/tuanthuso\.session\.v1/g) ?? []).toHaveLength(1)
  expect(appSrc).toContain("const SESSION_STORAGE_KEY = 'tuanthuso.session.v1'")
  const storageLines = appSrc.split('\n').filter(line => line.includes('sessionStorage.'))
  expect(storageLines.length).toBeGreaterThanOrEqual(4)
  for (const line of storageLines) expect(line).toContain('SESSION_STORAGE_KEY')
  expect(appSrc).not.toMatch(/sessionStorage\.(?:getItem|setItem|removeItem)\(\s*['"`]/)

  // try/catch silent RAM-only fallback for every storage helper
  for (const fn of ['clearPersistedSession', 'savePersistedSession', 'loadPersistedSession']) {
    const body = functionBody(appSrc, fn)
    expect(body).toContain('try {')
    expect(body).toContain('} catch {')
    expect(body).not.toMatch(/\b(?:console\.|throw\b)/)
  }

  // Empty answers remove the key; sample reports (T101/T01) are never written
  const saveBody = functionBody(appSrc, 'savePersistedSession')
  expect(saveBody).toMatch(/if \(activeSampleView\) return/)
  expect(saveBody.indexOf('if (activeSampleView) return')).toBeLessThan(saveBody.indexOf('sessionStorage.setItem'))
  expect(saveBody).toContain('Object.keys(snapshot.answers).length === 0')
  expect(saveBody).toContain('removeItem(SESSION_STORAGE_KEY)')
  expect(saveBody).toContain('paused: activeHomeView || activeInfoPage !== null')

  // Schema mismatch and expiry clear the stored key on load
  const loadBody = functionBody(appSrc, 'loadPersistedSession')
  expect(loadBody).toContain('rec.version !== SESSION_SCHEMA_VERSION')
  expect(loadBody).toContain("typeof rec.lastSeenAt !== 'number'")
  expect(loadBody).toContain('now < rec.lastSeenAt')
  expect(loadBody).toContain("rec.paused !== undefined && typeof rec.paused !== 'boolean'")
  expect(loadBody).toContain('paused: rec.paused === true')
  expect(loadBody).toMatch(/elapsedMin >= sessionMaxAgeMinutes[\s\S]*clearPersistedSession\(\)[\s\S]*return null/)
  expect(loadBody).toMatch(/catch \{\s*clearPersistedSession\(\)\s*return null/)

  // lastSeenAt is persisted and restored age fails closed on clock rollback
  expect(surveySrc).toContain('lastSeenAt: number')
  expect(surveySrc).toContain('lastSeenAt = Math.max(lastSeenAt, Date.now())')
  expect(surveySrc).toContain('lastSeenAt,')
  expect(surveySrc).toMatch(/now < lastSeenAt[\s\S]*return -1/)
  expect(surveySrc).toMatch(/base < 0\) return -1/)

  // Lifecycle focus/visibility/pagehide persist fresh lastSeenAt to catch rollback
  expect(surveySrc).toContain('persist: persistSession')
  expect(appSrc).toMatch(/function refreshActiveSession\(\)[\s\S]*current\(\)[\s\S]*currentSession\?\.persist\(\)/)
  expect(appSrc).toMatch(/addEventListener\('visibilitychange'[\s\S]*refreshActiveSession\(\)/)
  expect(appSrc).toMatch(/addEventListener\('focus'[\s\S]*refreshActiveSession\(\)/)
  const pagehideBody = appSrc.slice(
    appSrc.indexOf("window.addEventListener('pagehide'"),
    appSrc.indexOf("window.addEventListener('pageshow'"),
  )
  expect(pagehideBody).toContain('currentSession?.persist()')
  expect(pagehideBody.indexOf('currentSession?.persist()')).toBeLessThan(pagehideBody.indexOf('clear()'))

  // Expiry timer and every terminal blocked branch remove the stored key
  expect(surveySrc).toMatch(/onExpire:\s*\(\)\s*=>\s*\{\s*clearSession\?\.\(\)\s*blocked\('SESSION_EXPIRED'\)\s*,?\s*\}/)
  expect(appSrc).toMatch(/expiry = window\.setTimeout\(\(\) => \{\s*clearPersistedSession\(\)\s*onExpire\(\)\s*\}, expireDelayMs\)/)
  expect(functionBody(appSrc, 'blocked')).toMatch(/\{\s*clearPersistedSession\(\)\s*\n\s*const info = describeBlockedReason/)

  // Restore runs on HOME and info routes without replacing the active route with the survey
  const startPageBody = appSrc.slice(appSrc.indexOf('function startPage()'), appSrc.indexOf('\nstartPage()'))
  expect(startPageBody).toContain('const persisted = loadPersistedSession()')
  expect(startPageBody).toMatch(/if \(persisted && allowed\(/)
  expect(startPageBody).toContain("if (initialRoute !== 'home' || persisted.paused)")
  expect(startPageBody).toContain('survey(persisted.flow, persisted, true)')
  expect(startPageBody).toContain('survey(persisted.flow, persisted)')
  expect(startPageBody).toContain('updateSessionBar()')
  expect(startPageBody).not.toContain("openInfoPage(initialRoute, 'none')")
  expect(startPageBody.indexOf('loadPersistedSession')).toBeLessThan(startPageBody.indexOf('updateSessionBar()'))
  expect(surveySrc).toContain('initialPaused')
  expect(surveySrc).toMatch(/if \(initialPaused\) \{\s*persistSession\(\)\s*return\s*\}/)

  // SUMMARY -> REPORT persists the restored/reused report view
  const summaryStart = surveySrc.indexOf('function summary(): void')
  const summaryBody = surveySrc.slice(summaryStart, surveySrc.indexOf('\n  function form(', summaryStart))
  expect(summaryBody).toMatch(/viewKind = 'REPORT'\s*\n\s*persistSession\(\)/)

  // Wording matches behavior: no "không lưu vết" / "trống khi xem mẫu" claims
  expect(copySrc).not.toContain('không lưu vết')
  expect(copySrc).not.toContain('trống khi xem báo cáo mẫu')
  expect(copySrc).not.toContain('trống khi xem mẫu')
  expect(copySrc).toContain('tuanthuso.session.v1')
  expect(copySrc).toContain('T101/T01')
  expect(privacySrc).not.toContain('không lưu vết')
  expect(privacySrc).not.toContain('trống khi xem báo cáo mẫu')
  expect(privacySrc).toContain('sessionStorage')

  // No alternate persistence/network APIs in the persistence path
  for (const src of [appSrc, surveySrc]) {
    expect(src).not.toMatch(/\bbeforeunload\b/)
    expect(src).not.toMatch(/\blocalStorage\b/)
    expect(src).not.toMatch(/\bindexedDB\b/)
    expect(src).not.toMatch(/\bdocument\.cookie\b/)
    expect(src).not.toMatch(/\bfetch\s*\(/)
    expect(src).not.toMatch(/\bXMLHttpRequest\b/)
    expect(src).not.toMatch(/\bsendBeacon\b/)
    expect(src).not.toMatch(/\bWebSocket\b/)
  }
})

test('WEB04 start-new double-click keeps existing reset confirm bar focused and only overwrite calls survey(flow)', () => {
  const appSrc = read('web/src/ui/app.ts')
  const body = functionBody(appSrc, 'startSurveyFromHome')
  const existingIdx = body.indexOf("main.querySelector<HTMLElement>('.reset-confirm-bar')")
  expect(existingIdx).toBeGreaterThanOrEqual(0)
  const heroIdx = body.indexOf('const heroActions')
  expect(heroIdx).toBeGreaterThan(existingIdx)
  const existingBlock = body.slice(existingIdx, heroIdx)
  expect(existingBlock).toMatch(/if \(existingBar\)[\s\S]*focus\(\)[\s\S]*return/)
  const overwriteIdx = body.indexOf('const overwriteBtn')
  const overwriteBlock = body.slice(overwriteIdx, body.indexOf('const closeBtn', overwriteIdx))
  expect(overwriteBlock).toContain('survey(flow)')
  expect(body.slice(0, overwriteIdx)).not.toContain('survey(flow)')
  expect(body.match(/\bsurvey\(flow\)/g) ?? []).toHaveLength(2)
})

test('WEB04 restored session with clock rollback after reload fails closed via lastSeenAt', () => {
  restoreDoc = installFakeDocument()
  const main = (document as unknown as { createElement: (tag: string) => FakeNode }).createElement('main')
  const now = Date.now()
  let ageFn: (() => number) | undefined
  let blockedReason: string | null = null
  runSurveySession('CONTENT', {
    main: main as unknown as HTMLElement,
    current: () => true,
    begin: () => {},
    blocked: reason => { blockedReason = reason },
    resolveBlockedReason: () => 'INVALID_SESSION_AGE',
    renderNotice: () => {},
    syncUrgentVisibility: () => {},
    updateNavActive: () => {},
    updateSessionBar: () => {},
    clearFormShortcuts: () => {},
    setFormShortcutHandler: () => {},
    clearResetEscape: () => {},
    setResetEscapeHandler: () => {},
    setActiveSession: () => {},
    setNavigationState: () => {},
    setExpiryTimers: ({ age }) => { ageFn = age },
    pauseToHome: () => {},
    initialSession: {
      version: 1,
      flow: 'CONTENT',
      answers: { S01: 'Y' },
      viewKind: 'REPORT',
      formMode: 'question',
      currentKey: 'S03',
      roadmapSeen: true,
      startedAt: now - 120_000,
      lastSeenAt: now + 60_000,
    },
  })
  expect(ageFn).toBeDefined()
  expect(ageFn!()).toBe(-1)
  expect(blockedReason).toBe('INVALID_SESSION_AGE')
})

test('WEB04 blocked() always clears persisted session for every terminal reason', () => {
  const appSrc = read('web/src/ui/app.ts')
  const body = functionBody(appSrc, 'blocked')
  expect(body).toMatch(/\{\s*clearPersistedSession\(\)\s*\n\s*const info = describeBlockedReason\(reason\)/)
  expect(body).not.toMatch(/if\s*\([^\n]*clearPersistedSession\(\)/)
  expect(body).not.toContain("reason === 'SESSION_EXPIRED'")
  expect(body).not.toContain("reason === 'INVALID_SESSION_AGE'")
})

test('WEB04 invalid persisted answers reset restored session metadata to defaults and clear session', () => {
  restoreDoc = installFakeDocument()
  const main = (document as unknown as { createElement: (tag: string) => FakeNode }).createElement('main')
  let cleared = 0
  const saved: PersistedSurveySession[] = []
  const oldStartedAt = Date.now() - 60 * 60_000
  const oldLastSeenAt = Date.now() - 30 * 60_000
  const before = Date.now()
  runSurveySession('ACCOUNT', {
    main: main as unknown as HTMLElement,
    current: () => true,
    begin: () => {},
    blocked: () => {},
    resolveBlockedReason: () => 'UNAVAILABLE',
    renderNotice: () => {},
    syncUrgentVisibility: () => {},
    updateNavActive: () => {},
    updateSessionBar: () => {},
    clearFormShortcuts: () => {},
    setFormShortcutHandler: () => {},
    clearResetEscape: () => {},
    setResetEscapeHandler: () => {},
    setActiveSession: () => {},
    setNavigationState: () => {},
    setExpiryTimers: () => {},
    pauseToHome: () => {},
    initialSession: {
      version: 1,
      flow: 'ACCOUNT',
      answers: { S01: 'INVALID_CODE' },
      viewKind: 'REPORT',
      formMode: 'question',
      currentKey: 'H01',
      roadmapSeen: true,
      startedAt: oldStartedAt,
      lastSeenAt: oldLastSeenAt,
    },
    saveSession: snapshot => { saved.push(snapshot) },
    clearSession: () => { cleared++ },
  })
  expect(cleared).toBeGreaterThanOrEqual(1)
  expect(saved.length).toBeGreaterThanOrEqual(1)
  const snapshot = saved[saved.length - 1]
  expect(snapshot).toMatchObject({
    flow: 'ACCOUNT',
    answers: {},
    viewKind: 'FORM',
    formMode: 'briefing',
    currentKey: '',
    roadmapSeen: false,
  })
  expect(snapshot.startedAt).toBeGreaterThanOrEqual(before)
  expect(snapshot.startedAt).toBeLessThanOrEqual(Date.now())
  expect(snapshot.lastSeenAt).toBeGreaterThanOrEqual(snapshot.startedAt)
  expect(snapshot.lastSeenAt).toBeLessThanOrEqual(Date.now())
})

test('WEB04 normalize-dropped persisted answers reset restored metadata to defaults and clear session', () => {
  restoreDoc = installFakeDocument()
  const main = (document as unknown as { createElement: (tag: string) => FakeNode }).createElement('main')
  let cleared = 0
  const saved: PersistedSurveySession[] = []
  const oldStartedAt = Date.now() - 60 * 60_000
  const oldLastSeenAt = Date.now() - 30 * 60_000
  const before = Date.now()
  runSurveySession('ACCOUNT', {
    main: main as unknown as HTMLElement,
    current: () => true,
    begin: () => {},
    blocked: () => {},
    resolveBlockedReason: () => 'UNAVAILABLE',
    renderNotice: () => {},
    syncUrgentVisibility: () => {},
    updateNavActive: () => {},
    updateSessionBar: () => {},
    clearFormShortcuts: () => {},
    setFormShortcutHandler: () => {},
    clearResetEscape: () => {},
    setResetEscapeHandler: () => {},
    setActiveSession: () => {},
    setNavigationState: () => {},
    setExpiryTimers: () => {},
    pauseToHome: () => {},
    initialSession: {
      version: 1,
      flow: 'ACCOUNT',
      answers: { S01: 'N', S03: 'ORG' },
      viewKind: 'REPORT',
      formMode: 'question',
      currentKey: 'H01',
      roadmapSeen: true,
      startedAt: oldStartedAt,
      lastSeenAt: oldLastSeenAt,
    },
    saveSession: snapshot => { saved.push(snapshot) },
    clearSession: () => { cleared++ },
  })
  expect(cleared).toBeGreaterThanOrEqual(1)
  expect(saved.length).toBeGreaterThanOrEqual(1)
  const snapshot = saved[saved.length - 1]
  expect(snapshot).toMatchObject({
    flow: 'ACCOUNT',
    answers: {},
    viewKind: 'FORM',
    formMode: 'briefing',
    currentKey: '',
    roadmapSeen: false,
  })
  expect(snapshot.startedAt).toBeGreaterThanOrEqual(before)
  expect(snapshot.startedAt).toBeLessThanOrEqual(Date.now())
  expect(snapshot.lastSeenAt).toBeGreaterThanOrEqual(snapshot.startedAt)
  expect(snapshot.lastSeenAt).toBeLessThanOrEqual(Date.now())
})

test('WEB04 results renders attention urgent warning card when SC01 is REVIEW', () => {
  restoreDoc = installFakeDocument()
  const evaluated = evaluate(fullCases.cases[29].answers, new Date(sampleReport.generatedAt), 'CONTENT', edition)
  expect(evaluated.mode).toBe('REPORT')
  if (evaluated.mode !== 'REPORT') return
  expect(evaluated.report.findings.find(f => f.id === 'SC01')?.status).toBe('REVIEW')

  const host = results(evaluated.report, () => {}, () => true) as unknown as FakeNode
  const warn = host.querySelector('.warning-card')
  expect(warn).not.toBeNull()
  expect(warn!.textContent).toContain('SC01')
})

test('ADR-005 question-ui chapters + 4 Phiếu nhận diện ánh xạ minh bạch vào 74 biến Lean 4', () => {
  for (const q of policy.questions) {
    const shortLabel = QUESTION_SHORT_LABELS[q.id]
    expect(shortLabel, `Missing short label for ${q.id}`).toBeTruthy()
    expect(shortLabel.length, `Short label too long for ${q.id}: ${shortLabel}`).toBeLessThanOrEqual(32)
    expect(shortLabel.startsWith('Câu ')).toBe(false)
  }
  expect(SURVEY_CHAPTERS).toHaveLength(7)
  expect(Object.keys(CHECKLISTS)).toEqual(['CHK_DATA', 'CHK_CLOUD', 'CHK_AI', 'CHK_ONLINE'])

  // All 74 Lean 4 variables are covered exactly once (S01 in Briefing; 5 mapped via 4 checklists).
  const covered = new Set<string>(['S01'])
  for (const chapter of SURVEY_CHAPTERS) {
    for (const item of chapter.items) {
      if (item in CHECKLISTS) {
        for (const target of CHECKLISTS[item as keyof typeof CHECKLISTS].targets) {
          expect(covered.has(target), `Duplicate variable ${target}`).toBe(false)
          covered.add(target)
        }
      } else {
        expect(covered.has(item), `Duplicate variable ${item}`).toBe(false)
        covered.add(item)
      }
    }
  }
  expect(covered.size).toBe(74)
  for (const q of policy.questions) expect(covered.has(q.id), `Missing variable ${q.id}`).toBe(true)

  const base = { S01: 'Y', S03: 'ORG', S04: 'LIVE', P01: 'Y', P03: 'N', C01: 'Y', A01: 'Y', N01: 'Y', H01: 'N' }
  const seq = buildSurveySequence(normalize(base).visible, base)
  expect(seq.activeChapters).toHaveLength(7)
  expect(seq.screens.map(s => s.key)).toEqual(expect.arrayContaining(['CHK_DATA', 'CHK_CLOUD', 'CHK_AI', 'CHK_ONLINE', 'S03', 'S04', 'S02', 'H01']))
  // Mapped Lean questions are answered inside checklists, never duplicated as raw screens.
  for (const mapped of ['S01', 'P01', 'P03', 'C01', 'A01', 'N01']) {
    expect(seq.screens.some(s => s.key === mapped)).toBe(false)
  }

  expect(CHECKLISTS.CHK_DATA.derive(['basic_contact'])).toEqual({ P01: 'Y', P03: 'N' })
  expect(CHECKLISTS.CHK_DATA.derive(['basic_contact', 'sens_health'])).toEqual({ P01: 'Y', P03: 'Y' })
  expect(CHECKLISTS.CHK_DATA.derive(['none'])).toEqual({ P01: 'N' })
  expect(CHECKLISTS.CHK_DATA.derive(['unsure'])).toEqual({ P01: 'U' })
  expect(CHECKLISTS.CHK_CLOUD.derive(['cloud_infra'])).toEqual({ C01: 'Y' })
  expect(CHECKLISTS.CHK_AI.derive(['ai_build_only'])).toEqual({ A01: 'N' })
  expect(CHECKLISTS.CHK_ONLINE.derive(['web_portal'])).toEqual({ N01: 'Y' })

  const profile = buildOperationalProfile(hydrateChecklists(base))
  expect(profile.groups.length).toBeGreaterThanOrEqual(4)
  expect(profile.itemLabels.join(' ')).toContain('Họ tên')
  expect(profile.itemLabels.join(' ')).toContain('Google Workspace')
  expect(profile.itemLabels.join(' ')).toContain('ChatGPT')
  expect(profile.itemLabels.join(' ')).toContain('Website bán hàng')
})

test('Carbon motion system tokens, exit transitions, directional step fix, warm glossary, and results bar hold', () => {
  const css = readAllCss()
  for (const token of [
    '--dur-fast-01: 70ms',
    '--dur-fast-02: 110ms',
    '--dur-moderate-01: 150ms',
    '--dur-moderate-02: 240ms',
    '--dur-slow-01: 400ms',
    '--ease-productive-entrance',
    '--ease-productive-exit',
    '--ease-expressive-entrance',
    'interpolate-size: allow-keywords',
    'details::details-content',
    '@starting-style',
    'allow-discrete',
    '.home-view .page-hero-main .page-h1',
    'view-transition-name: site-header',
    '.nav-indicator',
    '.ac-copy-icon-stack',
    '.status-dist-bar',
  ]) {
    expect(css.includes(token), `app.css missing ${token}`).toBe(true)
  }
  expect(css.includes('@keyframes radioPop')).toBe(false)
  expect(css.includes('readingDepth')).toBe(false)
  expect(css.includes('animation-timeline: scroll(root block)')).toBe(false)
  expect(css.includes('.criteria-list:not(.is-flipping)')).toBe(false)
  expect(css.includes('.opt-card.is-selected::before')).toBe(false)

  // ADR-005 focus navigation sets direction before rendering the target screen
  const appSrc = readAppSuite()
  expect(appSrc).toContain('animDir = dir')
  expect(appSrc).toContain('withViewTransition')
  expect(appSrc.includes('syncNavIndicator')).toBe(true)

  // Results renders proportional 6-status hairline without scores/percentages and without .is-flipping flash
  restoreDoc = installFakeDocument()
  const evaluated = evaluate(fullCases.cases[0].answers, new Date(sampleReport.generatedAt), 'CONTENT', edition)
  expect(evaluated.mode).toBe('REPORT')
  if (evaluated.mode !== 'REPORT') return

  const host = results(evaluated.report, () => {}, () => true) as unknown as FakeNode
  const distBar = host.querySelector('.status-dist-bar')
  expect(distBar).not.toBeNull()
  expect(distBar!.getAttribute('aria-hidden')).toBe('true')
  const segs = distBar!.querySelectorAll('.status-dist-seg')
  expect(segs.length).toBeGreaterThan(0)
  expect(distBar!.textContent).toBe('')

  const gapCard = host.querySelectorAll('.count-card').find(c => c.dataset.statusCard === 'GAP')!
  gapCard.click()
  const cardsBox = host.querySelector('.criteria-list')!
  expect(cardsBox.classList.contains('is-flipping')).toBe(false)

  // Glossary sets data-instant when switching immediately between two terms while open
  const entries = extractGlossaryEntries('Chỉ chủ sở hữu hoặc hộ kinh doanh sử dụng BaaS.')
  const chip1 = createTermChip(entries[0])
  const chip2 = createTermChip(entries[1])
  document.body.append(chip1 as unknown as Node, chip2 as unknown as Node)
  chip1.dispatchEvent({ type: 'click', detail: 1 } as unknown as Event)
  const pop = document.body.querySelector('#glossary-popover') as unknown as FakeNode
  expect(pop.hidden).toBe(false)
  expect(pop.hasAttribute('data-instant')).toBe(false)
  chip2.dispatchEvent({ type: 'mouseenter' } as unknown as Event)
  expect(pop.hasAttribute('data-instant')).toBe(true)
  closeGlossaryPopover()
})

test('ADR-004 v4 UI: locked option styling + 1-tap cloud unlock, zero CONFLICT wall or internal V1-V4 copy', () => {
  const appSrc = readAppSuite()
  const copySrc = read('web/src/ui/copy.ts')
  const css = readAllCss()

  expect(appSrc).toContain('disallowedOptions')
  expect(appSrc).toContain('unlockCloudAndSelect')
  expect(appSrc).toContain('tf-unlock-btn')
  expect(appSrc).not.toContain("mode === 'CONFLICT'")
  expect(copySrc).not.toContain('mâu thuẫn')
  expect(copySrc).toContain('Lựa chọn tạm khóa')
  expect(css).toContain('.tf-choice.is-locked')
  expect(css).toContain('.tf-unlock-btn')
})

test('Co-brand lockup micro-craft, isometric mark facets, and step/export feedback invariants hold', () => {
  const html = read('web/index.html')
  expect(html).toContain('brand-mark-left')
  expect(html).toContain('brand-mark-right')
  expect(html).toContain('data-partner="left"')
  expect(html).toContain('data-partner="right"')

  const domSrc = read('web/src/ui/dom.ts')
  expect(domSrc).toContain("left.dataset.partner = 'left'")
  expect(domSrc).toContain("right.dataset.partner = 'right'")

  const css = readAllCss()
  for (const selector of [
    '.cobrand:has(.cobrand-left:hover)',
    '.cobrand:has(.cobrand-right:hover)',
    '.cobrand:has(.cobrand-x:hover)',
    '.brand-cluster:has(.brand-btn:hover) .brand-sep',
    '.brand-cluster:has(.brand-btn:hover) .cobrand-x',
    '.about-partner-panel:has(.info-dl-row:nth-child(1):hover)',
    '.about-partner-panel:has(.info-dl-row:nth-child(2):hover)',
    '.cal-step-row.is-just-completed',
    '.export-btn-primary.is-exported',
    '.export-btn-sec.is-exported',
  ]) {
    expect(css.includes(selector), `app.css missing ${selector}`).toBe(true)
  }
  expect(css.includes('.brand-cluster:has(.cobrand-header')).toBe(false)

  // Reduced-motion block must suppress new cobrand and isometric hover transforms
  const reducedIdx = css.indexOf('@media (prefers-reduced-motion: reduce)')
  expect(reducedIdx).toBeGreaterThan(-1)
  const reducedCss = css.slice(reducedIdx)
  expect(reducedCss).toContain('.cobrand:has(.cobrand-left:hover) .cobrand-x')
  expect(reducedCss).toContain('.brand-cluster:has(.brand-btn:hover) .brand-sep')
  expect(reducedCss).toContain('.cal-step-row.is-just-completed .cal-step-stat')
})

test('T3 & T4: buildPriorityBrief, Zero-PII Review Handoff, Bottom Action Bar, and readOnly mode', () => {
  restoreDoc = installFakeDocument()
  const evaluated = evaluate(fullCases.cases[0].answers, new Date(sampleReport.generatedAt), 'CONTENT', edition)
  expect(evaluated.mode).toBe('REPORT')
  if (evaluated.mode !== 'REPORT') return

  const brief = buildPriorityBrief(evaluated.report)
  expect(brief).toContain('Tóm tắt việc ưu tiên')
  expect(brief).toContain('1. [')
  expect(brief).not.toMatch(/\d+%/)

  const handoff = buildReviewHandoffPayload(evaluated.report)
  expect(handoff.reviewRuleIds.length).toBeGreaterThan(0)
  expect(handoff.href.startsWith('mailto:')).toBe(true)
  expect(handoff.subject).toContain(handoff.reviewRuleIds.join(', '))
  expect(handoff.body).toContain('Không đính kèm báo cáo PDF')

  let restarted = false
  const host = results(evaluated.report, () => {}, () => true, null, {
    onStartAnother: () => { restarted = true },
  }) as unknown as FakeNode
  const lawyerCard = host.querySelector('.lawyer-card')!
  expect(lawyerCard).not.toBeNull()
  // Open lawyer drawer via primary button on .lawyer-card
  lawyerCard.querySelector('.btn-primary')!.click()
  const drawer = host.querySelector('.d1-drawer')!
  expect(drawer.querySelector('.res-copy-brief-btn')).not.toBeNull()
  expect(drawer.querySelector('.res-handoff-mailto')).not.toBeNull()
  const copyHandoffBtn = drawer.querySelector('.res-handoff-copy')!
  expect(copyHandoffBtn).not.toBeNull()
  expect(copyHandoffBtn.textContent).toContain('Sao chép mẫu thư')
  const nextBtn = host.querySelector('.reg-new-survey-btn')!
  expect(nextBtn).not.toBeNull()
  nextBtn.click()
  expect(restarted).toBe(true)

  const readOnlyHost = results(evaluated.report, () => {}, () => true, null, { readOnly: true }) as unknown as FakeNode
  expect(readOnlyHost.querySelector('.reg-new-survey-btn')).toBeNull()
  expect(readOnlyHost.querySelector('.rule-edit-link')).toBeNull()
  expect(readOnlyHost.querySelector('.sample-mode-banner')).toBeNull()
  const roUnknownBanner = readOnlyHost.querySelector('.d1-unknown-banner')
  if (roUnknownBanner) {
    roUnknownBanner.querySelector('button')!.click()
    const roDrawer = readOnlyHost.querySelector('.d1-drawer')!
    expect(roDrawer.querySelector('.unknown-card')?.querySelector('.btn-sm') ?? null).toBeNull()
  }
})

test('T4 sample mode: sample banner, sample eyebrow, CTA hierarchy, dynamic resume label, and sample export labels', () => {
  restoreDoc = installFakeDocument()
  const evaluated = evaluate(fullCases.cases[0].answers, new Date(sampleReport.generatedAt), 'CONTENT', edition)
  expect(evaluated.mode).toBe('REPORT')
  if (evaluated.mode !== 'REPORT') return

  let started = 0
  // No paused session: primary is start-own, sample export is secondary.
  const idle = results(evaluated.report, () => {}, () => true, null, {
    readOnly: true,
    sample: true,
    onStartOwn: () => { started++ },
  }) as unknown as FakeNode
  expect(idle.querySelector('.sample-mode-banner')).toBeNull()
  expect(idle.querySelector('.sample-mode-banner-text')).toBeNull()
  expect(idle.querySelector('.sample-mode-resume-btn')).toBeNull()
  expect(idle.querySelector('.hero-eyebrow')?.textContent).toContain(UI_COPY.sample.eyebrow)
  const idleStart = idle.querySelector('.res-hero-start-btn')!
  expect(idleStart.textContent).toContain(UI_COPY.sample.startOwnBtn)
  expect(idleStart.classList.contains('btn-primary')).toBe(true)
  expect(idle.querySelector('.res-hero-resume-btn')).toBeNull()
  const idlePdf = idle.querySelector('.res-hero-pdf-btn')!
  expect(idlePdf.textContent).toContain(UI_COPY.sample.exportPdf)
  expect(idlePdf.classList.contains('btn-primary')).toBe(false)
  expect(idle.classList.contains('is-sample-shell')).toBe(true)
  idleStart.click()
  expect(started).toBe(1)

  // Paused session: session bar owns resume; hero shows quiet start-new + sample export in one row.
  const paused = results(evaluated.report, () => {}, () => true, null, {
    readOnly: true,
    sample: true,
    pausedSession: { returnLabel: () => 'Quay lại kết quả' },
    onStartOwn: () => { started++ },
  }) as unknown as FakeNode
  expect(paused.querySelector('.res-hero-resume-btn')).toBeNull()
  expect(paused.querySelector('.sample-mode-banner')).toBeNull()
  expect(paused.querySelector('.sample-mode-resume-btn')).toBeNull()
  expect(paused.querySelector('.hero-actions-sample')).not.toBeNull()
  const pausedStart = paused.querySelector('.res-hero-start-btn')!
  expect(pausedStart.textContent).toContain(UI_COPY.sample.startNewBtn)
  expect(pausedStart.classList.contains('btn-primary')).toBe(false)
  expect(pausedStart.classList.contains('btn')).toBe(true)
  expect(pausedStart.classList.contains('res-hero-start-secondary')).toBe(true)
  pausedStart.click()
  expect(started).toBe(2)

  const wordItem = paused.querySelector('.res-hero-word-btn')!
  expect(wordItem.textContent).toContain(UI_COPY.sample.exportWord)
  const mdItem = paused.querySelector('.res-hero-md-btn')!
  expect(mdItem.textContent).toContain(UI_COPY.sample.exportMarkdown)
  const printItem = paused.querySelector('.res-hero-print-btn')!
  expect(printItem.textContent).toContain(UI_COPY.sample.exportPrint)
})

test('Q1–Q11 glossary expansion: option labels, context questionId, no standalone "loại trừ", label click guard, and NĐ 13 sources', () => {
  restoreDoc = installFakeDocument()

  // Preserve exact verbatim text on all option labels with questionId context
  for (const q of policy.questions) {
    for (const opt of q.options) {
      const frag = annotateText(opt.label, { questionId: q.id }) as unknown as FakeNode
      expect(frag.textContent).toBe(opt.label)
    }
  }

  // Context disambiguation: E05 bare "Điều 21" = Luật 91 vs E02 "Điều 21 NĐ 356"
  const e05 = policy.questions.find(q => q.id === 'E05')!
  const e02 = policy.questions.find(q => q.id === 'E02')!
  expect(extractGlossaryEntries(e05.help, { questionId: 'E05' }).map(e => e.id)).toContain('luat91-art-21')
  expect(extractGlossaryEntries(e02.title, { questionId: 'E02' }).map(e => e.id)).toContain('nd356-art-21')
  expect(extractGlossaryEntries('Xem Điều 21.').map(e => e.id)).not.toContain('luat91-art-21')

  // Must NOT match standalone "loại trừ" (X01.opt.NO, D06.help), MUST match "diện loại trừ" (A09.opt.EXCLUSION)
  const x01No = policy.questions.find(q => q.id === 'X01')!.options.find(o => o.code === 'NO')!
  const d06Help = policy.questions.find(q => q.id === 'D06')!.help
  const a09Excl = policy.questions.find(q => q.id === 'A09')!.options.find(o => o.code === 'EXCLUSION')!
  expect(extractGlossaryEntries(x01No.label, { questionId: 'X01' }).map(e => e.id)).not.toContain('ai-exclusion-scope')
  expect(extractGlossaryEntries(d06Help, { questionId: 'D06' }).map(e => e.id)).not.toContain('ai-exclusion-scope')
  expect(extractGlossaryEntries(a09Excl.label, { questionId: 'A09' }).map(e => e.id)).toContain('ai-exclusion-scope')

  // Distinct legal concepts & NĐ 13 strictly P+G
  expect(extractGlossaryEntries('diện loại trừ, ngoại lệ, trường hợp miễn trừ khác, miễn trừ Điều 38, khoản 2 Điều 38 Luật 91').map(e => e.id)).toEqual([
    'ai-exclusion-scope',
    'legal-exception',
    'other-exemption-case',
    'art-38-relief',
    'luat91-art-38-k2',
  ])
  const nd13 = GLOSSARY_TERMS.find(e => e.id === 'nd13')!
  expect(nd13.sources.map(s => s.source)).toEqual(['P', 'G'])

  // Clicking .term-trigger inside <label> calls preventDefault() + stopPropagation()
  const label = (document as unknown as { createElement: (t: string) => FakeNode }).createElement('label')
  const frag = annotateText('Dùng mã hóa và ẩn danh.', { questionId: 'P08' }) as unknown as FakeNode
  label.append(frag)
  document.body.append(label as unknown as Node)
  const trigger = label.querySelector('.term-trigger')!
  expect(trigger).not.toBeNull()
  let stopped = false
  let prevented = false
  const evt = {
    type: 'click',
    detail: 1,
    preventDefault() { prevented = true },
    stopPropagation() { stopped = true },
  }
  for (const fn of trigger.listeners.click ?? []) fn(evt)
  expect(prevented).toBe(true)
  expect(stopped).toBe(true)

  // Focus Canvas annotates heading/subtitle/explanation (not nested buttons); summary-view stays plain text
  const surveySrc = read('web/src/ui/survey-view.ts')
  expect(surveySrc).toContain("annotateText(title, { questionId: key })")
  expect(surveySrc).toContain("annotateText(subtitle, { questionId: key })")
  expect(surveySrc).toContain("annotateText(q!.help, { questionId: key })")
  const summarySrc = read('web/src/ui/summary-view.ts')
  expect(summarySrc).not.toContain('annotateText')
})

test('Glossary tooltip regression guard: split concepts never share an entry across distinct options in the same question', () => {
  restoreDoc = installFakeDocument()

  // Within any single question, two distinct options must never link different phrases to the same glossary entry id
  // (legitimate identical term repeats like "hộ kinh doanh" in S03.HOUSEHOLD & S03.INDIV are allowed)
  for (const q of policy.questions) {
    const seen = new Map<string, { code: string; phrase: string }>()
    for (const opt of q.options) {
      const frag = annotateText(opt.label, { questionId: q.id }) as unknown as FakeNode
      for (const trigger of frag.querySelectorAll('.term-trigger')) {
        const id = trigger.dataset.term
        const phrase = trigger.textContent.toLowerCase()
        const prev = seen.get(id)
        if (prev && prev.code !== opt.code) {
          expect(
            phrase,
            `${q.id}: options ${prev.code} ("${prev.phrase}") and ${opt.code} ("${phrase}") share ${id}`,
          ).toBe(prev.phrase)
        }
        seen.set(id, { code: opt.code, phrase })
      }
    }
  }

  // Verify previously merged concepts resolve to distinct entries with matching titles
  const d01Owner = policy.questions.find(q => q.id === 'D01')!.options.find(o => o.code === 'OWNER')!
  const d01Frag = annotateText(d01Owner.label, { questionId: 'D01' }) as unknown as FakeNode
  const d01Trigger = d01Frag.querySelector('.term-trigger')!
  expect(d01Trigger.textContent).toBe('Chủ sở hữu dữ liệu')
  expect(d01Trigger.dataset.term).toBe('data-owner')

  const h02Owner = policy.questions.find(q => q.id === 'H02')!.options.find(o => o.code === 'OWNER')!
  expect(extractGlossaryEntries(h02Owner.label, { questionId: 'H02' }).map(e => e.id)).toEqual(['system-owner'])

  const a10 = policy.questions.find(q => q.id === 'A10')!
  expect(extractGlossaryEntries(a10.title, { questionId: 'A10' }).map(e => e.id)).toEqual(['ai-risk-classification'])

  const a08 = policy.questions.find(q => q.id === 'A08')!
  expect(extractGlossaryEntries(a08.help, { questionId: 'A08' }).map(e => e.id)).toEqual([
    'nd142-art-9',
    'nd142-art-12',
    'ai-risk-level',
  ])
  for (const opt of a08.options) {
    expect(extractGlossaryEntries(opt.label, { questionId: 'A08' })).toEqual([])
  }

  const c05 = policy.questions.find(q => q.id === 'C05')!
  expect(extractGlossaryEntries(c05.help, { questionId: 'C05' }).map(e => e.id)).toEqual(['electronic-terms', 'dpa'])
})

test('ADR-005 Results renders Hồ sơ vận hành tự khai tách biệt 49 nghĩa vụ pháp lý', () => {
  restoreDoc = installFakeDocument()
  const evaluated = evaluate(fullCases.cases[0].answers, new Date(sampleReport.generatedAt), 'CONTENT', edition)
  expect(evaluated.mode).toBe('REPORT')
  if (evaluated.mode !== 'REPORT') return
  const profile = buildOperationalProfile(hydrateChecklists(fullCases.cases[0].answers))
  const host = results(evaluated.report, () => {}, () => true, null, { operationalProfile: profile }) as unknown as FakeNode
  // Open operational profile drawer via secondary button on .lawyer-card
  const openProfileBtn = host.querySelector('.lawyer-card')!.querySelectorAll('button').find(b => b.textContent.includes('Xem hồ sơ vận hành'))!
  openProfileBtn.click()
  const drawer = host.querySelector('.d1-drawer')!
  const card = drawer.querySelector('.tf-op-profile')
  expect(card).not.toBeNull()
  expect(card!.textContent).toContain('Hồ sơ vận hành tự khai')
  expect(card!.textContent).toContain('tách biệt với các kết luận nghĩa vụ pháp lý')
  for (const group of profile.groups) {
    expect(card!.textContent).toContain(group.label)
    for (const item of group.items) expect(card!.textContent).toContain(item)
  }
  // Placeholder path when no checklist details are available.
  const emptyHost = results(evaluated.report, () => {}, () => true) as unknown as FakeNode
  emptyHost.querySelector('.lawyer-card')!.querySelectorAll('button').find(b => b.textContent.includes('Xem hồ sơ vận hành'))!.click()
  expect(emptyHost.querySelector('.d1-drawer')!.querySelector('.tf-op-profile')!.textContent).toContain('Chưa tích chi tiết ở Phiếu nhận diện')
})

test('ADR-005 Focus Canvas review regressions: icons, selected hover, sticky footer, fixed drawer, 44px targets, plain branch copy & anchored notice', () => {
  const surveyCss = read('web/src/styles/partials/survey.css')
  const responsiveCss = read('web/src/styles/partials/responsive.css')
  const appSrc = readAppSuite()
  const copySrc = read('web/src/ui/copy.ts')

  // F1: Focus Canvas icon boxes are explicitly sized (no giant/unstyled SVGs)
  expect(surveyCss).toMatch(/\.ic\s*\{[^}]*width:\s*16px;[^}]*height:\s*16px;[^}]*fill:\s*currentColor;/s)
  expect(surveyCss).toMatch(/\.ic-sm\s*\{[^}]*width:\s*16px;[^}]*height:\s*16px;/s)
  expect(surveyCss).toMatch(/\.ic-xs\s*\{[^}]*width:\s*14px;[^}]*height:\s*14px;/s)
  expect(surveyCss).toContain('.tf-alert-head .ic')

  // F2: selected choice keeps its selected colors on hover and uses zero-shift inset 2px border
  expect(surveyCss).toContain('.tf-choice:hover:not(.is-locked):not(.is-selected)')
  expect(surveyCss).toMatch(/\.tf-choice\.is-selected\s*\{[^}]*border-color:\s*var\(--accent\);[^}]*box-shadow:\s*inset 0 0 0 1px var\(--accent\);/s)
  expect(surveyCss).not.toContain('.is-tri-row')

  // F4: unified in-flow navigation bar pairs explain toggle, prev button, and primary CTA beneath choices
  const questionFn = appSrc.slice(appSrc.indexOf('function renderQuestionScreen'), appSrc.indexOf('function renderHeader'))
  expect(questionFn).toContain("prevBtnEl.id = 'sheet-prev-btn'")
  expect(questionFn).toContain("nextBtnEl.id = 'sheet-next-btn'")
  expect(questionFn).toContain('tf-action-row tf-q-nav')
  expect(surveyCss).toMatch(/\.tf-action-row\.tf-q-nav\s*\{[^}]*border-top:\s*1px solid var\(--line-subtle\);/s)

  // F5: viewport-bound drawer with internal scrolling and background scroll lock
  expect(surveyCss).toMatch(/\.tf-drawer\s*\{[^}]*position:\s*fixed;[^}]*height:\s*100dvh;[^}]*max-height:\s*100dvh;/s)
  expect(surveyCss).toMatch(/\.tf-drawer-body\s*\{[^}]*min-height:\s*0;[^}]*overflow-y:\s*auto;[^}]*overscroll-behavior:\s*contain;/s)
  expect(surveyCss).toContain('body.survey-focus-mode:has(#tf-topic-drawer.is-open)')

  // F7: mobile/coarse-pointer controls meet the 44px floor; inline glossary terms stay inline
  const touchBlock = surveyCss.slice(surveyCss.indexOf('@media (max-width: 960px), (pointer: coarse)'))
  expect(touchBlock).toContain('min-height: 44px')
  expect(touchBlock).toMatch(/\.tf-nav-prev\s*\{[^}]*width:\s*44px;[^}]*height:\s*44px;/s)
  expect(touchBlock).toMatch(/\.tf-drawer-head \.tf-util-btn\s*\{[^}]*min-width:\s*44px;/s)
  expect(touchBlock).toMatch(/body\.survey-focus-mode \.term-trigger\s*\{[^}]*display:\s*inline;/s)
  // PR #8 review: mobile brand, trust link, and reset-confirm callout keep 44px touch targets
  expect(responsiveCss).toMatch(/\.site-header \.brand-btn\s*\{[^}]*min-height:\s*44px;/s)
  expect(responsiveCss).toMatch(/\.d1a-trust-link\s*\{[^}]*min-height:\s*44px;/s)
  expect(surveyCss).toMatch(/\.reset-confirm-close\s*\{[^}]*width:\s*44px;[^}]*height:\s*44px;[^}]*min-width:\s*44px;[^}]*min-height:\s*44px;/s)
  expect(surveyCss).toMatch(/\.reset-confirm-bar\.is-callout \.reset-confirm-actions \.btn\s*\{[^}]*min-height:\s*44px;/s)

  // F8: branch-loss alert uses plain question labels, never raw question IDs
  expect(copySrc).toContain('branchLossBody: (chapters: string, labels: string)')
  expect(appSrc).toContain("getQuestionShortLabel(id, 'câu đã trả lời')")
  const branchBody = UI_COPY.survey.branchLossBody('Bảo vệ dữ liệu cá nhân', 'Vai trò xử lý, Giới hạn mục đích')
  expect(branchBody).toContain('Vai trò xử lý')
  expect(branchBody).not.toMatch(/\b[A-Z]\d{2}\b/)

  // F11: live notice renders as a fixed bottom-left toast below the header so it never sits above the top bar
  const noticeBlock = surveyCss.match(/body\.survey-focus-mode \.live-notice\s*\{[^}]*\}/)?.[0] ?? ''
  expect(noticeBlock).toContain('position: fixed')
  expect(noticeBlock).toContain('bottom:')
})

test('2-stage survey progress math (30%/70%), chapter dividers, and motion contracts', () => {
  const answers = { S01: 'Y', S03: 'ORG', S04: 'LIVE', P01: 'Y', P03: 'N', C01: 'Y', A01: 'Y', N01: 'Y', H01: 'N' }
  const seq = buildSurveySequence(normalize(answers).visible, answers)

  const briefProg = computeSurveyProgress(seq, 'briefing', '')
  expect(briefProg.rawRatio).toBeCloseTo(0.03, 2)

  const firstS1 = computeSurveyProgress(seq, 'question', 'S03')
  expect(firstS1.stage).toBe(1)
  expect(firstS1.chapterScreenPos).toBe(1)
  expect(firstS1.chapterScreenTotal).toBe(firstS1.stage1Screens.length)
  expect(firstS1.ticks.some(t => t.isStageBoundary && Math.abs(t.position - 0.3) < 0.001)).toBe(true)

  const h01Prog = computeSurveyProgress(seq, 'question', 'H01')
  expect(h01Prog.stage).toBe(1)
  expect(h01Prog.rawRatio).toBeCloseTo(0.3, 2)

  const roadProg = computeSurveyProgress(seq, 'roadmap', 'H01')
  expect(roadProg.stage).toBe(2)
  expect(roadProg.rawRatio).toBeCloseTo(0.3, 2)
  expect(roadProg.stage2Chapters.length).toBeGreaterThan(0)

  const lastKey = seq.screens[seq.screens.length - 1].key
  const lastProg = computeSurveyProgress(seq, 'question', lastKey)
  expect(lastProg.stage).toBe(2)
  expect(lastProg.rawRatio).toBeLessThanOrEqual(0.98)
  expect(lastProg.rawRatio).toBeGreaterThan(0.9)

  // Verify overlapping optical focus-pull, loader, calm motion tokens, and no shakeX/keycaps/tri-row remain
  const html = read('web/index.html')
  const tokensCss = read('web/src/styles/partials/tokens-base.css')
  const motionCss = read('web/src/styles/partials/motion.css')
  const homeCss = read('web/src/styles/partials/home.css')
  const surveyCss = read('web/src/styles/partials/survey.css')
  const appSrc = read('web/src/ui/app.ts')
  const surveySrc = read('web/src/ui/survey-view.ts')
  expect(html).toContain('id="app-loader"')
  expect(html).toContain('app-loader-mark')
  expect(html).toContain('app-loader-bar')
  expect(html).toContain('seo-static-fallback')
  expect(tokensCss).toContain('--ease-settle: linear(')
  expect(tokensCss).toContain('rotate(-90deg)')
  expect(tokensCss).toContain('rotate(180deg)')
  expect(tokensCss).not.toContain('opacity: 0.6;')
  expect(homeCss).not.toContain('translateY(-1.5px)')
  expect(motionCss).toContain('loaderSlideIn')
  expect(motionCss).toContain('loaderProgress')
  expect(motionCss).toContain('vtFocusPullIn')
  expect(motionCss).not.toContain('shakeX')
  expect(motionCss).toContain('tfStageExitNext')
  expect(motionCss).toContain('tfStageEnterNext')
  expect(motionCss).toContain('translateY(-16px)')
  expect(motionCss).toContain('translateY(22px)')
  expect(motionCss).toContain('filter: blur(2px)')
  expect(motionCss).toContain('grid-template-rows: 0fr')
  expect(motionCss).toContain('grid-template-rows: 1fr')
  expect(motionCss).toContain('data-stagger="4"')
  expect(surveyCss).toContain('.tf-stage-pane.is-ghost')
  expect(surveyCss).toContain('scale(0.985)')
  expect(appSrc).toContain('LOADER_MIN_MS = 0')
  expect(appSrc).not.toContain('LOADER_MIN_MS = 980')
  expect(appSrc).toContain('dismissLoader')
  expect(surveySrc).not.toContain('is-tri-row')
  expect(surveySrc).not.toContain('tf-keycap')
  expect(surveySrc).toContain('AUTO_ADVANCE_MS = 340')
  expect(surveySrc).toContain('STAGE_OVERLAP_MS = 90')
  expect(surveySrc).toContain('STAGE_EXIT_MS = 260')
  expect(surveySrc).toContain('clearGhost')
  expect(surveySrc).toContain('WHISPER_MS = 1800')
})
