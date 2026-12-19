import { policy } from '../gate'
import { el, elClass, prefersReducedMotion, sourceLink, svgIcon } from './dom'

export interface GlossaryEntry {
  id: string
  term: string
  title?: string
  aliases?: string[]
  summary: string
  sources: { source: string; pin: string }[]
}

export const GLOSSARY_TERMS: readonly GlossaryEntry[] = [
  {
    id: 'sensitive-data',
    term: 'dữ liệu cá nhân nhạy cảm',
    aliases: ['dữ liệu nhạy cảm'],
    summary: 'Nhóm dữ liệu gắn liền với quyền riêng tư mà khi bị xâm phạm sẽ gây ảnh hưởng trực tiếp tới quyền và lợi ích hợp pháp của cá nhân (như sức khỏe, sinh trắc học, tài chính, định vị, theo dõi hành vi dùng dịch vụ trên mạng).',
    sources: [
      { source: 'G', pin: 'Điều 4 NĐ 356' },
      { source: 'P', pin: 'Điều 2 Luật 91' },
    ],
  },
  {
    id: 'behavior-tracking',
    term: 'theo dõi hành vi dùng dịch vụ trên mạng',
    aliases: ['theo dõi hành vi'],
    summary: 'Dữ liệu ghi nhận thói quen, lịch sử thao tác, phiên tương tác trên sản phẩm số (thường phát sinh từ công cụ analytics hoặc session replay). Có thể thuộc dữ liệu cá nhân nhạy cảm và làm mất miễn trừ Điều 38.',
    sources: [{ source: 'G', pin: 'Điểm l khoản 1 Điều 4 NĐ 356' }],
  },
  {
    id: 'cross-border-dpia',
    term: 'hồ sơ đánh giá tác động chuyển dữ liệu cá nhân xuyên biên giới',
    aliases: ['hồ sơ chuyển'],
    summary: 'Hồ sơ riêng (Mẫu 09 kèm Thông báo 01a) phải lập và gửi khi lưu trữ, chuyển hoặc xử lý dữ liệu cá nhân của công dân Việt Nam ra ngoài lãnh thổ Việt Nam; không được miễn theo quy mô nhỏ.',
    sources: [
      { source: 'P', pin: 'Điều 20 Luật 91' },
      { source: 'G', pin: 'Điều 17–18 NĐ 356' },
    ],
  },
  {
    id: 'cross-border',
    term: 'chuyển dữ liệu cá nhân xuyên biên giới',
    aliases: ['xuyên biên giới', 'chuyển xuyên biên giới'],
    summary: 'Gồm lưu trữ dữ liệu trên máy chủ/BaaS ngoài Việt Nam, chuyển cho tổ chức/cá nhân ở nước ngoài, hoặc đưa lên nền tảng/API ngoài Việt Nam để xử lý.',
    sources: [
      { source: 'P', pin: 'Điều 20 Luật 91' },
      { source: 'D', pin: 'Điều 23 Luật 60' },
    ],
  },
  {
    id: 'dpia',
    term: 'hồ sơ đánh giá tác động xử lý dữ liệu cá nhân',
    aliases: ['đánh giá tác động xử lý dữ liệu'],
    summary: 'Hồ sơ (Mẫu 10 kèm Thông báo 02a) đánh giá rủi ro và biện pháp bảo vệ cho toàn hoạt động xử lý dữ liệu cá nhân của chủ thể; hộ kinh doanh và doanh nghiệp siêu nhỏ/nhỏ có chế độ miễn trừ có điều kiện tại Điều 38.',
    sources: [
      { source: 'P', pin: 'Điều 21 Luật 91' },
      { source: 'G', pin: 'Điều 16 NĐ 356' },
    ],
  },
  {
    id: 'controller-processor',
    term: 'bên kiểm soát',
    title: 'Bên kiểm soát & Bên xử lý dữ liệu',
    aliases: ['bên xử lý dữ liệu', 'bên xử lý'],
    summary: 'Bên kiểm soát quyết định mục đích và phương tiện xử lý dữ liệu cá nhân; bên xử lý chỉ thực hiện việc xử lý thay mặt bên kiểm soát theo hợp đồng hoặc thỏa thuận.',
    sources: [{ source: 'P', pin: 'Điều 2 Luật 91' }],
  },
  {
    id: 'art-38-relief',
    term: 'miễn trừ Điều 38',
    aliases: ['khoản 2 Điều 38', 'khoản 3 Điều 38', 'Điều 38 Luật 91'],
    summary: 'Chế độ miễn có điều kiện nghĩa vụ lập hồ sơ đánh giá tác động xử lý và chỉ định nhân sự phụ trách dữ liệu cho doanh nghiệp siêu nhỏ, nhỏ, khởi nghiệp và hộ kinh doanh. Quyền miễn trừ này mất hiệu lực ngay khi trực tiếp xử lý dữ liệu nhạy cảm, chạm mốc 100.000 người hoặc kinh doanh dịch vụ xử lý dữ liệu; không miễn hồ sơ chuyển dữ liệu ra nước ngoài (XB01).',
    sources: [
      { source: 'P', pin: 'Điều 38 Luật 91' },
      { source: 'G', pin: 'Điều 41 NĐ 356' },
    ],
  },
  {
    id: 'household-business',
    term: 'hộ kinh doanh',
    summary: 'Chủ thể đã đăng ký hộ kinh doanh theo pháp luật Việt Nam. Khác với cá nhân hoặc nhóm làm chung chưa đăng ký pháp nhân/hộ kinh doanh khi xét chế độ miễn trừ Điều 38.',
    sources: [{ source: 'P', pin: 'Khoản 3 Điều 38 Luật 91' }],
  },
  {
    id: 'core-important-data',
    term: 'dữ liệu cốt lõi',
    aliases: ['dữ liệu quan trọng'],
    summary: 'Nhóm dữ liệu số ảnh hưởng trực tiếp tới quốc phòng, an ninh, đối ngoại, kinh tế vĩ mô hoặc lợi ích công cộng theo Danh mục tại Quyết định 20/2025/QĐ-TTg; khác với dữ liệu cá nhân nhạy cảm.',
    sources: [
      { source: 'D', pin: 'Luật Dữ liệu 60' },
      { source: 'Q', pin: 'QĐ 20/2025/QĐ-TTg' },
    ],
  },
  {
    id: 'data-owner-manager',
    term: 'chủ quản dữ liệu',
    aliases: ['chủ sở hữu'],
    summary: 'Theo Luật Dữ liệu, chủ sở hữu có quyền quyết định đối với dữ liệu của mình; chủ quản dữ liệu xây dựng, vận hành, quản lý, khai thác dữ liệu theo yêu cầu của chủ sở hữu (áp dụng cho cả tổ chức và cá nhân).',
    sources: [{ source: 'D', pin: 'Khoản 13–14 Điều 3 Luật 60' }],
  },
  {
    id: 'sensitive-transfer',
    term: 'chuyển giao dữ liệu cá nhân nhạy cảm',
    summary: 'Việc chuyển dữ liệu cá nhân nhạy cảm sang bên khác (kể cả trong nước), đòi hỏi các biện pháp bảo mật vật lý, mã hóa, ẩn danh và bảo vệ theo Điều 7 NĐ 356.',
    sources: [{ source: 'G', pin: 'Điều 7 NĐ 356' }],
  },
  {
    id: 'system-level',
    term: 'hồ sơ đề xuất cấp độ',
    aliases: ['cấp độ hệ thống', 'chủ quản hệ thống'],
    summary: 'Cơ chế phân loại cấp độ an toàn hệ thống thông tin (từ cấp độ 1 đến cấp độ 5) áp dụng cho hệ thống thông tin đặt tại Việt Nam phục vụ cơ quan nhà nước hoặc dịch vụ trực tuyến theo NĐ 331.',
    sources: [{ source: 'R', pin: 'Điều 2, 20, 31 NĐ 331' }],
  },
  {
    id: 'dpa-tos',
    term: 'điều khoản điện tử',
    aliases: ['DPA', 'ToS/DPA'],
    summary: 'Hợp đồng hoặc phụ lục xử lý dữ liệu trực tuyến (Data Processing Addendum / Terms of Service) mà bạn chấp nhận khi mở tài khoản cloud/BaaS. Cần đối chiếu xem có nêu rõ trách nhiệm và chấp hành pháp luật Việt Nam hay chưa.',
    sources: [{ source: 'G', pin: 'Điều 12 NĐ 356' }],
  },
  {
    id: 'rls-baas',
    term: 'RLS/security rules',
    aliases: ['BaaS/PaaS/serverless', 'BaaS'],
    summary: 'Nền tảng Backend-as-a-Service (như Supabase, Firebase) và quy tắc phân quyền theo từng hàng dữ liệu (Row-Level Security). Bật sai hoặc để trống RLS dễ gây rò rỉ toàn bộ dữ liệu người dùng.',
    sources: [{ source: 'G', pin: 'Điều 12 NĐ 356' }],
  },
  {
    id: 'vibe-coding',
    term: 'vibe coding',
    summary: 'Cách xây dựng sản phẩm nhanh với sự hỗ trợ của công cụ AI viết mã và dịch vụ cloud/BaaS. Dùng AI viết mã trên dữ liệu giả không kích hoạt nghĩa vụ AI; chỉ kích hoạt khi sản phẩm xử lý dữ liệu người dùng thật qua AI.',
    sources: [{ source: 'G', pin: 'Điều 10 NĐ 356' }],
  },
  {
    id: 'ai-system',
    term: 'hệ thống AI',
    aliases: ['phân loại rủi ro'],
    summary: 'Hệ thống trí tuệ nhân tạo xử lý dữ liệu người dùng (gọi API LLM, RAG, tự động xếp hạng/chấm điểm). Cần phân biệt giữa đánh giá rủi ro xử lý dữ liệu cá nhân bằng AI (NĐ 356) và phân loại hệ thống AI (Luật 134 ở bản đầy đủ).',
    sources: [
      { source: 'G', pin: 'Điều 10 NĐ 356' },
      { source: 'A', pin: 'Điều 3 Luật 134' },
      { source: 'I', pin: 'Điều 9, 12 NĐ 142' },
    ],
  },
  {
    id: 'transition',
    term: 'chuyển tiếp',
    summary: 'Quy định xử lý các hồ sơ đã tiếp nhận hoặc hệ thống AI đã vận hành trước mốc hiệu lực của văn bản mới; cần rà soát riêng thay vì áp máy móc quy trình lập mới.',
    sources: [
      { source: 'P', pin: 'Luật 91' },
      { source: 'A', pin: 'Luật 134' },
    ],
  },
]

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
}

const PATTERNS: TokenPattern[] = (() => {
  const list: TokenPattern[] = []
  for (const entry of GLOSSARY_TERMS) {
    for (const phrase of [entry.term, ...(entry.aliases ?? [])]) {
      list.push({ needle: phrase, lower: phrase.toLowerCase(), kind: 'term', entry })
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

function scanTextTokens(text: string): AnnotatedSegment[] {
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

function getAnnotatedSegments(text: string): readonly AnnotatedSegment[] {
  if (!text) return []
  let cached = SEGMENT_CACHE.get(text)
  if (!cached) {
    cached = scanTextTokens(text)
    SEGMENT_CACHE.set(text, cached)
  }
  return cached
}

export function extractGlossaryEntries(text: string): GlossaryEntry[] {
  const found: GlossaryEntry[] = []
  for (const seg of getAnnotatedSegments(text)) {
    if (seg.kind === 'term') found.push(seg.entry)
  }
  return found
}

export function annotateText(text: string): DocumentFragment {
  const frag = document.createDocumentFragment()
  for (const seg of getAnnotatedSegments(text)) {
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
