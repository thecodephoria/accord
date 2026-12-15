import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, beforeAll, expect, test } from 'vitest'
import { edition, policy, ready } from '../gate'
import { buildMailtoHref, buildMailtoPayload, renderAboutPage, renderContactPage } from './about-contact'
import { CONTACT_CONFIG } from './contact-config'
import { sourceLink } from './dom'
import { home } from './home'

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
  name: string
  checked: boolean
  hidden: boolean
  tabIndex: number
  title: string
  autocomplete: string
  dataset: Record<string, string>
  attrs: Record<string, string>
  children: (FakeNode | string)[]
  focused?: boolean
  onclick?: () => void
  onchange?: () => void
  onkeydown?: (e: { key: string; preventDefault: () => void }) => void
  oninput?: () => void
  focus: () => void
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
    name: '',
    checked: false,
    hidden: false,
    tabIndex: 0,
    title: '',
    autocomplete: '',
    dataset: {},
    attrs: {},
    children: [],
    focus() {
      this.focused = true
    },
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

test('buildMailtoHref encodes Vietnamese topic, release, edition, rule, and optional note cleanly', () => {
  const payload = buildMailtoPayload('Báo lỗi nội dung pháp lý', 'Rà lại tiêu chí HS04 & XB01', policy.release, edition, 'XB01')
  const href = buildMailtoHref('Báo lỗi nội dung pháp lý', 'Rà lại tiêu chí HS04 & XB01', policy.release, edition, 'XB01')
  expect(href).toBe(payload.href)
  expect(href.startsWith(`mailto:${CONTACT_CONFIG.email}?subject=`)).toBe(true)
  const [, query] = href.split('?')
  const params = new URLSearchParams(query)
  expect(params.get('subject')).toBe(`[Tuân thủ số · ${policy.release} · ${edition}] [XB01] Báo lỗi nội dung pháp lý`)
  expect(params.get('body')).toContain('Mã tiêu chí liên quan: XB01')
  expect(params.get('body')).toContain('Rà lại tiêu chí HS04 & XB01')
  expect(params.get('body')).toContain('Không đính kèm đáp án khảo sát')
  expect(payload.copyText).toContain(CONTACT_CONFIG.email)
  expect(payload.copyText).toContain('Tiêu đề:')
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
  expect(root.textContent).toContain('Tầm nhìn & Lộ trình phát triển')
  expect(root.textContent).toContain('39/2026/QH16')
  expect(root.textContent).toContain('01/07/2027')
  expect(root.textContent).toContain('không chấm điểm phần trăm tuân thủ hay gắn nhãn “Đã tuân thủ”')
  expect(root.textContent).not.toMatch(/\d+\s*%\s*tuân thủ|tuân thủ\s*\d+\s*%/i)
  expect(findAll(root, n => n.tagName === 'TEXTAREA')).toHaveLength(0)

  const links = findAll(root, n => n.tagName === 'A')
  const tanSonLink = links.find(a => a.href === CONTACT_CONFIG.partners.tanSonUrl)
  const authorLink = links.find(a => a.href === CONTACT_CONFIG.author.linkedinUrl)
  expect(tanSonLink?.rel).toBe('noopener noreferrer')
  expect(tanSonLink?.target).toBe('_blank')
  expect(tanSonLink?.onclick).toBeUndefined()
  expect(tanSonLink?.title).toContain('Mở liên kết ngoài ở tab mới')
  expect(tanSonLink?.getAttribute('aria-label')).toContain('không gửi dữ liệu phiên')
  expect(authorLink?.rel).toBe('noopener noreferrer')
  expect(authorLink?.target).toBe('_blank')
  expect(authorLink?.onclick).toBeUndefined()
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
  expect(root.textContent).toContain('Công khai')
  expect(root.textContent).not.toContain('Đầu mối thử nghiệm nội bộ')
  expect(root.textContent).not.toContain('Nội bộ (placeholder)')
  expect(root.textContent).toContain('Qoreveil')
  expect(root.textContent).toContain('Công ty TNHH Luật Tân Sơn')
  expect(root.textContent).toContain('Mạnh Nguyễn')
  expect(root.textContent).not.toContain('Điều Lean 4 bảo chứng')
  expect(findAll(root, n => n.tagName === 'FORM')).toHaveLength(0)

  const links = findAll(root, n => n.tagName === 'A')
  const mailtoLink = links.find(a => a.href.startsWith('mailto:'))
  expect(mailtoLink?.href).toContain(encodeURIComponent(policy.release))

  const noteInput = findAll(root, n => n.tagName === 'TEXTAREA')[0]
  const ruleSelect = findAll(root, n => n.tagName === 'SELECT')[0]
  expect(noteInput.autocomplete).toBe('off')
  expect(ruleSelect.autocomplete).toBe('off')
  ruleSelect.value = 'XB01'
  ruleSelect.onchange?.()
  noteInput.value = 'Ghi chú kiểm thử'
  noteInput.oninput?.()
  expect(mailtoLink?.href).toContain(encodeURIComponent('Ghi chú kiểm thử'))
  expect(mailtoLink?.href).toContain(encodeURIComponent('XB01'))

  const bugBtn = findAll(root, n => n.tagName === 'BUTTON' && n.dataset.topic === 'bug')[0]
  bugBtn.onclick?.()
  expect(bugBtn.getAttribute('aria-pressed')).toBe('true')
  expect(mailtoLink?.href).toContain(encodeURIComponent('Báo lỗi kỹ thuật'))

  cleanup()
  expect(noteInput.value).toBe('')
  expect(ruleSelect.value).toBe('')
  expect(mailtoLink?.href).not.toContain(encodeURIComponent('Ghi chú kiểm thử'))
  expect(mailtoLink?.href).not.toContain(encodeURIComponent('XB01'))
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
  expect(html).toContain('<span id="brand-badge" class="brand-badge">Bản thử nội bộ</span>')
  const navMatch = html.match(/<nav class="site-nav"[\s\S]*?<\/nav>/)
  expect(navMatch?.[0]).toContain('data-page="transparency"')
  expect(navMatch?.[0]).toContain('Minh bạch')
  for (const page of ['about', 'scope', 'privacy', 'transparency', 'contact']) {
    expect(html).toContain(`data-page="${page}"`)
  }
})

test('sourceLink uses non-blocking external cue without window.confirm', () => {
  restoreDoc = installFakeDocument()
  const sourceId = Object.keys(policy.sources)[0]
  const link = sourceLink(sourceId, 'Điều 1') as unknown as FakeNode
  expect(link.target).toBe('_blank')
  expect(link.rel).toBe('noopener noreferrer')
  expect(link.onclick).toBeUndefined()
  expect(link.title).toContain('Mở liên kết ngoài ở tab mới')
  expect(link.getAttribute('aria-label')).toContain('không gửi dữ liệu phiên')
})

test('home renders non-selectable 0A comparison tabs and keeps spec-ticket bound to 0B flow only', () => {
  restoreDoc = installFakeDocument()
  const started: string[] = []
  const opened: string[] = []
  const root = home(k => started.push(k), p => opened.push(p)) as unknown as FakeNode

  // 0A has role="tablist" / role="tab" / role="tabpanel" without choice-card or Đang chọn
  const tablists = findAll(root, n => n.getAttribute('role') === 'tablist')
  expect(tablists).toHaveLength(1)
  const tabs = findAll(root, n => n.getAttribute('role') === 'tab')
  const panels = findAll(root, n => n.getAttribute('role') === 'tabpanel')
  expect(tabs).toHaveLength(2)
  expect(panels).toHaveLength(2)
  expect(tabs[0].getAttribute('aria-selected')).toBe('true')
  expect(tabs[1].getAttribute('aria-selected')).toBe('false')
  expect(panels[0].hidden).toBe(false)
  expect(panels[1].hidden).toBe(true)

  const compareWrap = findAll(root, n => n.className.includes('context-compare'))[0]
  expect(findAll(compareWrap, n => n.className.includes('choice-card'))).toHaveLength(0)
  expect(compareWrap.textContent).not.toContain('Đang chọn')
  expect(root.textContent).toContain('Bạn sẽ xác nhận chính xác ở Bước 1')

  // Spec ticket shows static Bối cảnh and updates Luồng xét only on 0B radio change
  const specTicket = findAll(root, n => n.className.includes('spec-ticket'))[0]
  const specVals = findAll(specTicket, n => n.className === 'spec-val')
  expect(specVals[0].textContent).toBe('Xác nhận tại Bước 1')
  const initialFlowSpec = specVals[1].textContent

  tabs[1].onclick?.()
  expect(tabs[1].getAttribute('aria-selected')).toBe('true')
  expect(tabs[0].getAttribute('aria-selected')).toBe('false')
  expect(panels[0].hidden).toBe(true)
  expect(panels[1].hidden).toBe(false)
  expect(specVals[0].textContent).toBe('Xác nhận tại Bước 1')
  expect(specVals[1].textContent).toBe(initialFlowSpec)

  // Keyboard ArrowLeft switches back to tab 0
  let prevented = false
  tabs[1].onkeydown?.({ key: 'ArrowLeft', preventDefault: () => { prevented = true } })
  expect(prevented).toBe(true)
  expect(tabs[0].getAttribute('aria-selected')).toBe('true')
  expect(tabs[0].focused).toBe(true)

  // Changing 0B flow updates spec-ticket Luồng xét
  const flowRadios = findAll(root, n => n.tagName === 'INPUT' && n.type === 'radio')
  expect(flowRadios.length).toBeGreaterThanOrEqual(2)
  flowRadios[1].checked = true
  flowRadios[1].onchange?.()
  expect(specVals[1].textContent).not.toBe(initialFlowSpec)
  expect(specVals[1].textContent).toContain('02 ·')
})
