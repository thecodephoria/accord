import { policy } from '../gate'
import { el, elClass, prefersReducedMotion, sourceLink, svgIcon } from './dom'
import { GLOSSARY_TERMS, type GlossaryEntry } from './glossary-data'

export { GLOSSARY_TERMS, type GlossaryEntry }

export interface AnnotateContext {
  questionId?: string
}

export const DECISION_KEYWORDS: readonly string[] = [
  'chỉ dùng công cụ AI để viết mã nguồn',
  'ô đánh dấu sẵn',
  'đủ mọi thành phần',
  'đủ ba yếu tố',
  'ít nhất 12 tháng',
  '100.000 người',
  'ít nhất một',
  'ngoài Việt Nam',
  'trước khi mở beta',
  'người dùng thật',
  'sắp mở beta',
  'dữ liệu giả',
  '60 ngày',
  'nước ngoài',
  'toàn bộ',
  'cả ba',
]

interface TokenPattern {
  needle: string
  lower: string
  kind: 'term' | 'keyword'
  entry?: GlossaryEntry
  questionIds?: ReadonlySet<string>
}

const PATTERNS: TokenPattern[] = (() => {
  const list: TokenPattern[] = []
  for (const entry of GLOSSARY_TERMS) {
    for (const phrase of [entry.term, ...(entry.aliases ?? [])]) {
      list.push({ needle: phrase, lower: phrase.toLowerCase(), kind: 'term', entry })
    }
    for (const ca of entry.contextAliases ?? []) {
      list.push({
        needle: ca.phrase,
        lower: ca.phrase.toLowerCase(),
        kind: 'term',
        entry,
        questionIds: new Set(ca.questionIds),
      })
    }
  }
  for (const kw of DECISION_KEYWORDS) {
    list.push({ needle: kw, lower: kw.toLowerCase(), kind: 'keyword' })
  }
  // Longest match first so compound legal phrases win over shorter sub-phrases.
  list.sort((a, b) => b.lower.length - a.lower.length)
  return list
})()

const PATTERNS_BY_CHAR = (() => {
  const map = new Map<string, TokenPattern[]>()
  for (const p of PATTERNS) {
    const ch = p.lower[0]
    let bucket = map.get(ch)
    if (!bucket) {
      bucket = []
      map.set(ch, bucket)
    }
    bucket.push(p)
  }
  return map
})()

type AnnotatedSegment =
  | { kind: 'plain'; text: string }
  | { kind: 'term'; text: string; entry: GlossaryEntry }
  | { kind: 'keyword'; text: string }

const SEGMENT_CACHE = new Map<string, readonly AnnotatedSegment[]>()

const WORD_CHAR = /[\p{L}\p{N}_]/u

function isBoundary(text: string, index: number): boolean {
  if (index < 0 || index >= text.length) return true
  return !WORD_CHAR.test(text[index])
}

let popoverEl: HTMLElement | null = null
let activeTrigger: HTMLButtonElement | null = null
let activePinned = false
let openTimer: number | undefined
let closeTimer: number | undefined
let listenersAttached = false

function clearTimers() {
  window.clearTimeout(openTimer)
  window.clearTimeout(closeTimer)
  openTimer = undefined
  closeTimer = undefined
}

function positionPopover(trigger: HTMLElement, pop: HTMLElement) {
  const gutter = 12
  const vw = window.innerWidth || document.documentElement.clientWidth || 320
  const vh = window.innerHeight || document.documentElement.clientHeight || 640
  const maxWidth = Math.max(220, Math.min(352, vw - gutter * 2))
  pop.style.width = `${maxWidth}px`

  const rect = trigger.getBoundingClientRect()
  const legendRect = trigger.closest('.question-legend, .q-head')?.getBoundingClientRect()
  const anchorTop = legendRect ? legendRect.top : rect.top
  const anchorBottom = legendRect ? legendRect.bottom : rect.bottom
  const popRect = pop.getBoundingClientRect()
  const popHeight = popRect.height || 160
  const popWidth = Math.min(popRect.width || maxWidth, vw - gutter * 2)

  let left = rect.left
  if (left + popWidth > vw - gutter) left = vw - gutter - popWidth
  if (left < gutter) left = gutter

  let headerClearance = 76
  if (typeof document.querySelector === 'function') {
    const header = document.querySelector<HTMLElement>('.site-header')
    const bar = document.querySelector<HTMLElement>('#session-bar')
    const headerBottom = header && getComputedStyle(header).position === 'sticky' ? header.getBoundingClientRect().bottom : 0
    const barBottom = bar && !bar.hidden ? bar.getBoundingClientRect().bottom : 0
    const stickyBottom = Math.max(headerBottom, barBottom)
    if (stickyBottom > 0) headerClearance = Math.max(76, Math.round(stickyBottom) + 12)
  }
  let top = anchorBottom + 10
  let placedAbove = false
  if (top + popHeight > vh - gutter && anchorTop - popHeight - 10 >= headerClearance) {
    top = anchorTop - popHeight - 10
    placedAbove = true
  }
  if (top + popHeight > vh - gutter) {
    top = Math.max(headerClearance, vh - gutter - popHeight)
  }

  const originX = Math.max(12, Math.min(popWidth - 12, Math.round(rect.left + rect.width / 2 - left)))
  pop.classList.toggle('is-above', placedAbove)
  pop.style.left = `${Math.round(left)}px`
  pop.style.top = `${Math.round(top)}px`
  pop.style.transformOrigin = `${originX}px ${placedAbove ? '100%' : '0%'}`
}

function ensurePopover(): HTMLElement {
  if (popoverEl && popoverEl.isConnected && document.body.contains(popoverEl)) return popoverEl
  const pop = elClass('div', 'glossary-popover')
  pop.id = 'glossary-popover'
  pop.setAttribute('role', 'dialog')
  pop.setAttribute('aria-modal', 'false')
  pop.tabIndex = -1
  pop.hidden = true

  pop.addEventListener('mouseenter', () => {
    window.clearTimeout(closeTimer)
  })
  pop.addEventListener('mouseleave', () => {
    if (!activePinned) scheduleClose()
  })
  pop.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return
    const focusables = Array.from(
      pop.querySelectorAll<HTMLElement>('button, a[href], [tabindex]:not([tabindex="-1"])'),
    ).filter(node => !node.hasAttribute('disabled') && !node.hidden)
    if (!focusables.length) return
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    if (e.shiftKey) {
      if (document.activeElement === first || !pop.contains(document.activeElement)) {
        e.preventDefault()
        last.focus()
      }
    } else if (document.activeElement === last || !pop.contains(document.activeElement)) {
      e.preventDefault()
      first.focus()
    }
  })

  document.body.append(pop)
  popoverEl = pop

  if (!listenersAttached) {
    listenersAttached = true
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && activeTrigger) {
        const trigger = activeTrigger
        closeGlossaryPopover()
        trigger.focus()
      }
    })
    document.addEventListener('pointerdown', e => {
      const target = e.target as Node | null
      if (!activeTrigger || !popoverEl || popoverEl.hidden) return
      if (popoverEl.contains(target) || activeTrigger.contains(target)) return
      closeGlossaryPopover()
    })
    window.addEventListener('resize', () => {
      if (activeTrigger && popoverEl && !popoverEl.hidden) positionPopover(activeTrigger, popoverEl)
    })
    window.addEventListener('scroll', () => {
      if (activeTrigger && popoverEl && !popoverEl.hidden) positionPopover(activeTrigger, popoverEl)
    }, true)
  }

  return pop
}

let lastClosedAt = 0
let popGen = 0
let clearPopTimer: number | undefined

export function closeGlossaryPopover() {
  clearTimers()
  if (typeof window !== 'undefined') window.clearTimeout(clearPopTimer)
  clearPopTimer = undefined
  if (activeTrigger) {
    activeTrigger.setAttribute('aria-expanded', 'false')
    activeTrigger.removeAttribute('aria-describedby')
    activeTrigger = null
  }
  activePinned = false
  if (popoverEl) {
    if (!popoverEl.hidden) lastClosedAt = Date.now()
    popoverEl.removeAttribute('data-instant')
    popoverEl.hidden = true
    const token = ++popGen
    const pop = popoverEl
    if (prefersReducedMotion() || typeof window === 'undefined') {
      pop.replaceChildren()
    } else {
      clearPopTimer = window.setTimeout(() => {
        if (popGen === token && pop.hidden) pop.replaceChildren()
      }, 150)
    }
  }
}

function scheduleClose() {
  window.clearTimeout(closeTimer)
  closeTimer = window.setTimeout(() => {
    if (!activePinned) closeGlossaryPopover()
  }, 220)
}

function openPopover(trigger: HTMLButtonElement, entry: GlossaryEntry, pin: boolean, moveFocus = false, instant = false) {
  clearTimers()
  if (typeof window !== 'undefined') window.clearTimeout(clearPopTimer)
  clearPopTimer = undefined
  popGen++
  const pop = ensurePopover()
  if (instant) pop.setAttribute('data-instant', '')
  else pop.removeAttribute('data-instant')
  if (activeTrigger && activeTrigger !== trigger) {
    activeTrigger.setAttribute('aria-expanded', 'false')
    activeTrigger.removeAttribute('aria-describedby')
  }

  const closeBtn = elClass('button', 'glossary-pop-close', svgIcon('close', 'icon icon-xs')) as HTMLButtonElement
  closeBtn.type = 'button'
  closeBtn.setAttribute('aria-label', 'Đóng chú giải thuật ngữ')
  closeBtn.onclick = () => {
    closeGlossaryPopover()
    trigger.focus()
  }

  const rawTitle = entry.title ?? entry.term
  const displayTitle = rawTitle.charAt(0).toLocaleUpperCase('vi-VN') + rawTitle.slice(1)
  const titleEl = elClass('strong', 'glossary-pop-title', displayTitle)
  titleEl.id = 'glossary-pop-title'
  const bodyEl = elClass('p', 'glossary-pop-body', entry.summary)
  const nodes: HTMLElement[] = [elClass('div', 'glossary-pop-head', titleEl, closeBtn), bodyEl]

  // Only render sources approved in the active policy edition (never leak P1 AI sources into core).
  const availableSources = policy?.sources
    ? entry.sources.filter(ref => Object.hasOwn(policy.sources, ref.source))
    : []

  if (availableSources.length) {
    const list = elClass('ul', 'glossary-pop-sources')
    for (const ref of availableSources) list.append(el('li', sourceLink(ref.source, ref.pin)))
    nodes.push(list)
  }

  pop.replaceChildren(...nodes)
  pop.setAttribute('aria-labelledby', titleEl.id)
  pop.setAttribute('aria-label', `Giải thích thuật ngữ: ${displayTitle}`)
  pop.hidden = false

  activeTrigger = trigger
  activePinned = pin
  trigger.setAttribute('aria-expanded', 'true')
  trigger.setAttribute('aria-describedby', pop.id)

  positionPopover(trigger, pop)
  if (moveFocus) closeBtn.focus()
}

function wireTermTrigger(btn: HTMLButtonElement, entry: GlossaryEntry) {
  let keyboardTriggered = false
  btn.type = 'button'
  btn.dataset.term = entry.id
  btn.setAttribute('aria-expanded', 'false')
  btn.setAttribute('aria-haspopup', 'dialog')

  btn.addEventListener('mouseenter', () => {
    window.clearTimeout(closeTimer)
    if (activeTrigger === btn && popoverEl && !popoverEl.hidden) return
    window.clearTimeout(openTimer)
    const warm = Boolean(activeTrigger && popoverEl && !popoverEl.hidden) || (Date.now() - lastClosedAt < 300)
    if (warm) {
      openPopover(btn, entry, false, false, true)
    } else {
      openTimer = window.setTimeout(() => openPopover(btn, entry, false, false, false), 140)
    }
  })
  btn.addEventListener('mouseleave', () => {
    window.clearTimeout(openTimer)
    if (!activePinned) scheduleClose()
  })
  btn.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') keyboardTriggered = true
  })
  btn.addEventListener('click', e => {
    if (btn.closest('label')) e.preventDefault()
    e.stopPropagation()
    const fromKeyboard = keyboardTriggered || e.detail === 0
    keyboardTriggered = false
    if (activeTrigger === btn && activePinned) {
      closeGlossaryPopover()
    } else {
      openPopover(btn, entry, true, fromKeyboard)
    }
  })
}

export function createTermChip(entry: GlossaryEntry, labelText = entry.term): HTMLButtonElement {
  const btn = elClass('button', 'term-trigger clause-term-chip', labelText) as HTMLButtonElement
  wireTermTrigger(btn, entry)
  return btn
}

function scanTextTokens(text: string, questionId?: string): AnnotatedSegment[] {
  if (!text) return []
  const segments: AnnotatedSegment[] = []
  const lower = text.toLowerCase()
  const seenTerms = new Set<string>()
  const seenKeywords = new Set<string>()
  let cursor = 0
  let plainStart = 0

  while (cursor < text.length) {
    const candidates = PATTERNS_BY_CHAR.get(lower[cursor])
    let matched: TokenPattern | undefined
    if (candidates) {
      for (const p of candidates) {
        if (p.questionIds && (!questionId || !p.questionIds.has(questionId))) continue
        if (!lower.startsWith(p.lower, cursor)) continue
        if (!isBoundary(text, cursor - 1) || !isBoundary(text, cursor + p.lower.length)) continue
        if (p.kind === 'term' && p.entry && seenTerms.has(p.entry.id)) continue
        if (p.kind === 'keyword' && seenKeywords.has(p.lower)) continue
        matched = p
        break
      }
    }

    if (!matched) {
      cursor++
      continue
    }

    if (cursor > plainStart) segments.push({ kind: 'plain', text: text.slice(plainStart, cursor) })

    const slice = text.slice(cursor, cursor + matched.lower.length)
    if (matched.kind === 'term' && matched.entry) {
      seenTerms.add(matched.entry.id)
      segments.push({ kind: 'term', text: slice, entry: matched.entry })
    } else {
      seenKeywords.add(matched.lower)
      segments.push({ kind: 'keyword', text: slice })
    }

    cursor += matched.lower.length
    plainStart = cursor
  }

  if (plainStart < text.length) segments.push({ kind: 'plain', text: text.slice(plainStart) })
  return segments
}

function getAnnotatedSegments(text: string, questionId?: string): readonly AnnotatedSegment[] {
  if (!text) return []
  const key = questionId ? `${questionId}\0${text}` : text
  let cached = SEGMENT_CACHE.get(key)
  if (!cached) {
    cached = scanTextTokens(text, questionId)
    SEGMENT_CACHE.set(key, cached)
  }
  return cached
}

export function extractGlossaryEntries(text: string, ctx?: AnnotateContext): GlossaryEntry[] {
  const found: GlossaryEntry[] = []
  for (const seg of getAnnotatedSegments(text, ctx?.questionId)) {
    if (seg.kind === 'term') found.push(seg.entry)
  }
  return found
}

export function annotateText(text: string, ctx?: AnnotateContext): DocumentFragment {
  const frag = document.createDocumentFragment()
  for (const seg of getAnnotatedSegments(text, ctx?.questionId)) {
    if (seg.kind === 'plain') {
      frag.append(document.createTextNode(seg.text))
    } else if (seg.kind === 'term') {
      const btn = elClass('button', 'term-trigger', seg.text) as HTMLButtonElement
      wireTermTrigger(btn, seg.entry)
      frag.append(btn)
    } else {
      frag.append(elClass('mark', 'kw-emphasis', seg.text))
    }
  }
  return frag
}
