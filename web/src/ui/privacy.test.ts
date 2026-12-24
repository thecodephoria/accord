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

test('privacy page renders production Cloudflare Workers boundaries, 4-row lifecycle table, and technical verification drawer', () => {
  restore = installFakeDom()
  const root = renderPage('privacy', makeCtx()) as unknown as FakeElement
  expect(root).not.toBeNull()

  const h1 = findAll(root, el => el.tagName === 'H1')
  expect(h1).toHaveLength(1)
  expect(collectText(h1[0])).toBe('Quyền riêng tư')

  const fullText = collectText(root)
  expect(fullText).toContain(policy.release)
  expect(fullText).toContain("connect-src 'none'")
  expect(fullText).toContain(`${sessionMaxAgeMinutes} phút`)
  expect(fullText).toContain('Cloudflare Workers')
  expect(fullText).toContain('F12 → Network')
  expect(fullText).not.toContain('Bản thử nội bộ')
  expect(fullText).not.toContain('Dự thảo · Cloudflare Pages')
  expect(fullText).not.toContain('không lưu vết')
  expect(fullText).not.toContain('trống khi xem báo cáo mẫu')
  expect(fullText).toContain('tuanthuso.session.v1')
  expect(fullText).toContain('T101/T01')
  expect(fullText).toContain('sessionStorage')
  const multiTabSentence = 'Mỗi tab là một phiên độc lập: tab mới trống, còn bản nhân bản tab có thể giữ snapshot trình duyệt lúc mở (kèm hạn 8 giờ) rồi tách hoàn toàn; sửa, tải lại, xóa hoặc xuất ở một tab không ảnh hưởng tab khác.'
  expect(fullText).toContain(multiTabSentence)
  expect(fullText.split(multiTabSentence)).toHaveLength(2)

  const tbody = findAll(root, el => el.tagName === 'TBODY')[0]
  expect(tbody.children).toHaveLength(4)

  const cfLinks = findAll(tbody, el => el.tagName === 'A')
  expect(cfLinks).toHaveLength(1)
  expect(cfLinks[0].href).toBe('https://www.cloudflare.com/privacypolicy/')
  expect(cfLinks[0].target).toBe('_blank')
  expect(cfLinks[0].rel).toBe('noopener noreferrer')
})

test('privacy page omits redundant bottom action strip in both idle and inSession states', () => {
  restore = installFakeDom()
  for (const inSession of [false, true]) {
    const root = renderPage('privacy', makeCtx({ inSession })) as unknown as FakeElement
    expect(findAll(root, el => el.className.includes('info-bottom-actions'))).toHaveLength(0)
    expect(findAll(root, el => el.tagName === 'BUTTON')).toHaveLength(0)
  }
})

test('multi-tab contract forbids cross-tab coordination APIs and session IDs in session code', () => {
  const files = ['web/src/ui/app.ts', 'web/src/ui/survey-view.ts', 'web/src/session.ts']
  const forbidden = [
    /\blocalStorage\b/,
    /\bBroadcastChannel\b/,
    /\bnavigator\.locks\b/,
    /\blocks\s*\.\s*(?:request|query)\b/,
    /\brandomUUID\b/,
    /\bsessionId\b/,
    /\bsessionID\b/,
    /\baddEventListener\(\s*['"]storage['"]/,
  ]
  for (const rel of files) {
    const src = read(rel)
    for (const pattern of forbidden) {
      expect(pattern.test(src), `${rel} matched forbidden ${pattern}`).toBe(false)
    }
  }
})

test('privacy page obeys strict CSP, pure-DOM, and no-hash invariants', () => {
  const files = ['web/src/ui/pages/index.ts', 'web/src/ui/pages/privacy.ts']
  const forbidden = [
    /\binnerHTML\b/,
    /\bouterHTML\b/,
    /\binsertAdjacentHTML\b/,
    /\bdocument\.write\b/,
    /\b(?:window\.)?localStorage\s*\./,
    /\b(?:window\.)?sessionStorage\s*\./,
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
