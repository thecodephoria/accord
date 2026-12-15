import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, beforeAll, expect, test } from 'vitest'
import { policy, ready } from '../gate'
import { buildMailtoHref, renderAboutPage, renderContactPage } from './about-contact'
import { CONTACT_CONFIG } from './contact-config'

const repoRoot = resolve(import.meta.dirname, '../../..')
const read = (rel: string) => readFileSync(resolve(repoRoot, rel), 'utf8')

interface FakeNode {
  nodeType: number
  tagName?: string
  className: string
  textContent: string
  id: string
  href: string
  target: string
  rel: string
  value: string
  type: string
  autocomplete: string
  dataset: Record<string, string>
  attrs: Record<string, string>
  children: (FakeNode | string)[]
  onclick?: () => void
  oninput?: () => void
  append: (...items: (FakeNode | string)[]) => void
  setAttribute: (k: string, v: string) => void
  getAttribute: (k: string) => string | undefined
}

function makeNode(tag?: string, text = ''): FakeNode {
  return {
    nodeType: tag ? 1 : 3,
    tagName: tag?.toUpperCase(),
    className: '',
    textContent: text,
    id: '',
    href: '',
    target: '',
    rel: '',
    value: '',
    type: '',
    autocomplete: '',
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
    getAttribute(k) {
      return this.attrs[k]
    },
  }
}

function findAll(node: FakeNode, pred: (n: FakeNode) => boolean, out: FakeNode[] = []): FakeNode[] {
  if (pred(node)) out.push(node)
  for (const child of node.children) {
    if (typeof child !== 'string') findAll(child, pred, out)
  }
  return out
}

function installFakeDocument() {
  const prev = (globalThis as { document?: unknown }).document
  ;(globalThis as { document: unknown }).document = {
    createElement: (tag: string) => makeNode(tag),
    createElementNS: (_ns: string, tag: string) => makeNode(tag),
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

test('buildMailtoHref encodes Vietnamese topic, release, and optional note cleanly', () => {
  const href = buildMailtoHref('Góp ý pháp lý', 'Rà lại tiêu chí HS04 & XB01', policy.release)
  expect(href.startsWith(`mailto:${CONTACT_CONFIG.email}?subject=`)).toBe(true)
  const [, query] = href.split('?')
  const params = new URLSearchParams(query)
  expect(params.get('subject')).toBe(`[Tuân thủ số · ${policy.release}] Góp ý pháp lý`)
  expect(params.get('body')).toContain('Rà lại tiêu chí HS04 & XB01')
  expect(params.get('body')).toContain('Không đính kèm đáp án khảo sát')
})

test('renderAboutPage presents concise hierarchy, credits, and Lean 4 bounds without contact composer', () => {
  restoreDoc = installFakeDocument()
  const root = renderAboutPage({
    inSession: false,
    returnToSurvey: () => {},
    goHome: () => {},
  }) as unknown as FakeNode

  expect(root.textContent).toContain('Giới thiệu về Tuân thủ số')
  expect(root.textContent).toContain('Qoreveil')
  expect(root.textContent).toContain('Công ty TNHH Luật Tân Sơn')
  expect(root.textContent).toContain('0109413968')
  expect(root.textContent).toContain('Mạnh Nguyễn')
  expect(root.textContent).toContain('Lean 4')
  expect(root.textContent).toContain('L1–L18')
  expect(root.textContent).toContain('Điều Lean 4 bảo chứng')
  expect(root.textContent).toContain('Giới hạn trung thực')
  expect(root.textContent).toContain('không chấm điểm phần trăm tuân thủ hay gắn nhãn “Đã tuân thủ”')
  expect(root.textContent).not.toMatch(/\d+\s*%\s*tuân thủ|tuân thủ\s*\d+\s*%/i)
  expect(findAll(root, n => n.tagName === 'TEXTAREA')).toHaveLength(0)

  const links = findAll(root, n => n.tagName === 'A')
  const tanSonLink = links.find(a => a.href === CONTACT_CONFIG.partners.tanSonUrl)
  const authorLink = links.find(a => a.href === CONTACT_CONFIG.author.linkedinUrl)
  expect(tanSonLink?.rel).toBe('noopener noreferrer')
  expect(tanSonLink?.target).toBe('_blank')
  expect(authorLink?.rel).toBe('noopener noreferrer')
  expect(authorLink?.target).toBe('_blank')
})

test('renderContactPage opens as standalone page with zero-data mailto composer and cleans up state', () => {
  restoreDoc = installFakeDocument()
  const { element, cleanup } = renderContactPage({
    inSession: false,
    returnToSurvey: () => {},
    goHome: () => {},
  })
  const root = element as unknown as FakeNode

  expect(root.textContent).toContain('Liên hệ & Góp ý')
  expect(root.textContent).toContain('Qoreveil')
  expect(root.textContent).toContain('Công ty TNHH Luật Tân Sơn')
  expect(root.textContent).toContain('Mạnh Nguyễn')
  expect(root.textContent).not.toContain('Điều Lean 4 bảo chứng')
  expect(findAll(root, n => n.tagName === 'FORM')).toHaveLength(0)

  const links = findAll(root, n => n.tagName === 'A')
  const mailtoLink = links.find(a => a.href.startsWith('mailto:'))
  expect(mailtoLink?.href).toContain(encodeURIComponent(policy.release))

  const noteInput = findAll(root, n => n.tagName === 'TEXTAREA')[0]
  expect(noteInput.autocomplete).toBe('off')
  noteInput.value = 'Ghi chú kiểm thử'
  noteInput.oninput?.()
  expect(mailtoLink?.href).toContain(encodeURIComponent('Ghi chú kiểm thử'))

  const bugBtn = findAll(root, n => n.tagName === 'BUTTON' && n.dataset.topic === 'bug')[0]
  bugBtn.onclick?.()
  expect(bugBtn.getAttribute('aria-pressed')).toBe('true')
  expect(mailtoLink?.href).toContain(encodeURIComponent('Báo lỗi kỹ thuật'))

  cleanup()
  expect(noteInput.value).toBe('')
  expect(mailtoLink?.href).not.toContain(encodeURIComponent('Ghi chú kiểm thử'))
})

test('about-contact modules, app scroll routing, and footer satisfy CSP, pure-DOM, and credit invariants', () => {
  const files = ['web/src/ui/about-contact.ts', 'web/src/ui/contact-config.ts']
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
    /<form\b/i,
    /https?:\/\/fonts\./,
    /\.style\./,
  ]
  for (const file of files) {
    const src = read(file)
    for (const pattern of forbidden) {
      expect(pattern.test(src), `${file} matched forbidden ${pattern}`).toBe(false)
    }
  }

  const appSrc = read('web/src/ui/app.ts')
  expect(appSrc).not.toContain('#lien-he')
  expect(appSrc).toContain('renderAboutPage(ctx)')
  expect(appSrc).toContain('renderContactPage(ctx)')

  const html = read('web/index.html')
  expect(html).toContain('Qoreveil')
  expect(html).toContain(CONTACT_CONFIG.partners.tanSonUrl)
  expect(html).toContain(CONTACT_CONFIG.author.linkedinUrl)
  expect(html).toContain('rel="noopener noreferrer"')
  for (const page of ['about', 'scope', 'privacy', 'transparency', 'contact']) {
    expect(html).toContain(`data-page="${page}"`)
  }
})
