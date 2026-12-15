import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, beforeAll, expect, test } from 'vitest'
import { policy, ready, sessionMaxAgeMinutes } from '../gate'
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
  href: string
  target: string
  rel: string
  type: string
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
  return {
    nodeType: tag ? 1 : 3,
    tagName: tag.toUpperCase(),
    className: '',
    textContent: text,
    hidden: false,
    title: '',
    href: '',
    target: '',
    rel: '',
    type: '',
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

test('privacy page renders RAM boundaries, lifecycle table, out-of-control items, and safe reporting rules', () => {
  restore = installFakeDom()
  const root = renderPage('privacy', makeCtx()) as unknown as FakeElement
  expect(root).not.toBeNull()

  const h1 = findAll(root, el => el.tagName === 'H1')
  expect(h1).toHaveLength(1)
  expect(collectText(h1[0])).toBe('Quyền riêng tư & Ranh giới dữ liệu')

  const fullText = collectText(root)
  expect(fullText).toContain(policy.release)
  expect(fullText).toContain("connect-src 'none'")
  expect(fullText).toContain(`${sessionMaxAgeMinutes} phút`)
  expect(fullText).toContain('Xóa phiên không xóa tệp PDF đã tải về máy')
  expect(fullText).toContain('F12 → Network')
  expect(fullText).toContain(`XB01 · ${policy.release}`)
  expect(fullText).not.toMatch(/\d+\s*%\s*tuân thủ|tuân thủ\s*\d+\s*%/i)
})

test('privacy page toggles cleanly between active internal state and unactivated Cloudflare Pages draft', () => {
  restore = installFakeDom()
  const root = renderPage('privacy', makeCtx()) as unknown as FakeElement

  const tabs = findAll(root, el => el.tagName === 'BUTTON' && el.className.includes('pv-tab'))
  expect(tabs).toHaveLength(2)
  expect(tabs[0].getAttribute('aria-pressed')).toBe('true')
  expect(tabs[1].getAttribute('aria-pressed')).toBe('false')

  const banner = findAll(root, el => el.className.includes('pv-draft-banner'))[0]
  const tbody = findAll(root, el => el.tagName === 'TBODY')[0]
  expect(banner.hidden).toBe(true)
  expect(tbody.children).toHaveLength(5)
  expect(collectText(tbody)).toContain('Nhật ký tải trang')

  tabs[1].onclick?.()
  expect(tabs[1].getAttribute('aria-pressed')).toBe('true')
  expect(tabs[1].className).toContain('is-selected')
  expect(tabs[0].getAttribute('aria-pressed')).toBe('false')
  expect(banner.hidden).toBe(false)
  expect(tbody.children).toHaveLength(6)
  expect(collectText(tbody)).toContain('Lưu lượng Cloudflare Pages')
  expect(collectText(tbody)).toContain('Thống kê tổng hợp (dự kiến)')

  const cfLinks = findAll(tbody, el => el.tagName === 'A')
  expect(cfLinks).toHaveLength(1)
  expect(cfLinks[0].target).toBe('_blank')
  expect(cfLinks[0].rel).toBe('noopener noreferrer')
  expect(cfLinks[0].href).toBe('https://www.cloudflare.com/privacypolicy/')
  expect(cfLinks[0].onclick).toBeNull()
  expect(cfLinks[0].title).toContain('Mở liên kết ngoài ở tab mới')
  expect(cfLinks[0].getAttribute('aria-label')).toContain('không gửi dữ liệu phiên')
})

test('privacy page routes primary CTA by inSession state and cross-links info pages', () => {
  restore = installFakeDom()
  const opened: string[] = []
  let returned = 0
  let wentHome = 0

  const inSessionRoot = renderPage('privacy', makeCtx({
    inSession: true,
    returnToSurvey: () => { returned++ },
    openPage: p => { opened.push(p) },
    goHome: () => { wentHome++ },
  })) as unknown as FakeElement

  const resumeBtn = findAll(inSessionRoot, el => el.tagName === 'BUTTON' && el.className.includes('btn-primary'))[0]
  expect(collectText(resumeBtn)).toBe('Quay lại khảo sát đang làm')
  resumeBtn.onclick?.()
  expect(returned).toBe(1)

  const idleRoot = renderPage('privacy', makeCtx({
    inSession: false,
    openPage: p => { opened.push(p) },
    goHome: () => { wentHome++ },
  })) as unknown as FakeElement

  const homeBtn = findAll(idleRoot, el => el.tagName === 'BUTTON' && el.className.includes('btn-primary'))[0]
  expect(collectText(homeBtn)).toBe('Về trang đầu & chọn luồng dữ liệu')
  homeBtn.onclick?.()
  expect(wentHome).toBe(1)

  const navBtns = findAll(idleRoot, el => el.tagName === 'BUTTON' && collectText(el) === 'Liên hệ & Góp ý')
  navBtns[0].onclick?.()
  expect(opened).toContain('contact')
})

test('privacy page obeys strict CSP, pure-DOM, no-hash, and Swiss surface invariants', () => {
  const files = [
    'web/src/ui/pages/index.ts',
    'web/src/ui/pages/privacy.ts',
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
