import { policy } from '../gate'
import { el, elClass, sourceLink, svgIcon } from './dom'

export interface GlossaryEntry {
  id: string
  term: string
  aliases?: string[]
  summary: string
  sources: { source: string; pin: string }[]
}

export const GLOSSARY_TERMS: readonly GlossaryEntry[] = [
  {
    id: 'sensitive-data',
    term: 'dữ liệu cá nhân nhạy cảm',
    aliases: ['dữ liệu nhạy cảm'],
    summary: 'Thông tin gắn liền với đời tư cá nhân mà nếu lộ ra sẽ ảnh hưởng trực tiếp tới người đó, như sức khỏe, tài chính, vị trí, sinh trắc học hoặc lịch sử theo dõi hành vi trên mạng.',
    sources: [
      { source: 'G', pin: 'Điều 4 NĐ 356' },
      { source: 'P', pin: 'Điều 2 Luật 91' },
    ],
  },
  {
    id: 'behavior-tracking',
    term: 'theo dõi hành vi dùng dịch vụ trên mạng',
    aliases: ['theo dõi hành vi'],
    summary: 'Dữ liệu ghi lại thói quen bấm, xem trang và phiên truy cập của khách trên web hoặc ứng dụng, thường đến từ mã đo lường quảng cáo, analytics hoặc session replay. Nhóm này có thể bị xếp là dữ liệu nhạy cảm và làm mất miễn trừ Điều 38.',
    sources: [{ source: 'G', pin: 'Điểm l khoản 1 Điều 4 NĐ 356' }],
  },
  {
    id: 'cross-border-dpia',
    term: 'hồ sơ đánh giá tác động chuyển dữ liệu cá nhân xuyên biên giới',
    aliases: ['hồ sơ chuyển'],
    summary: 'Hồ sơ riêng (Mẫu 09 kèm Thông báo 01a) cần lập và gửi khi lưu trữ hoặc đưa dữ liệu cá nhân của công dân Việt Nam ra máy chủ, phần mềm đặt ở nước ngoài. Nghĩa vụ này không được miễn theo quy mô nhỏ.',
    sources: [
      { source: 'P', pin: 'Điều 20 Luật 91' },
      { source: 'G', pin: 'Điều 17–18 NĐ 356' },
    ],
  },
  {
    id: 'cross-border',
    term: 'chuyển dữ liệu cá nhân xuyên biên giới',
    aliases: ['xuyên biên giới', 'chuyển xuyên biên giới'],
    summary: 'Bao gồm việc lưu danh sách khách trên máy chủ đặt ngoài Việt Nam, gửi sang đối tác nước ngoài hoặc đưa lên công cụ đám mây và API AI đặt tại nước ngoài.',
    sources: [
      { source: 'P', pin: 'Điều 20 Luật 91' },
      { source: 'D', pin: 'Điều 23 Luật 60' },
    ],
  },
  {
    id: 'dpia',
    term: 'hồ sơ đánh giá tác động xử lý dữ liệu cá nhân',
    aliases: ['đánh giá tác động xử lý dữ liệu'],
    summary: 'Hồ sơ (Mẫu 10 kèm Thông báo 02a) mô tả rủi ro và cách bảo vệ cho toàn bộ hoạt động xử lý dữ liệu cá nhân. Hộ kinh doanh và doanh nghiệp siêu nhỏ hoặc nhỏ có thể được miễn có điều kiện theo Điều 38.',
    sources: [
      { source: 'P', pin: 'Điều 21 Luật 91' },
      { source: 'G', pin: 'Điều 16 NĐ 356' },
    ],
  },
  {
    id: 'controller-processor',
    term: 'bên kiểm soát',
    aliases: ['bên xử lý dữ liệu', 'bên xử lý'],
    summary: 'Bên kiểm soát là đơn vị tự quyết định thu thập thông tin khách hàng để làm gì và dùng công cụ nào. Bên xử lý chỉ làm thay công việc kỹ thuật trên dữ liệu đó theo hợp đồng với bên kiểm soát.',
    sources: [{ source: 'P', pin: 'Điều 2 Luật 91' }],
  },
  {
    id: 'art-38-relief',
    term: 'miễn trừ Điều 38',
    aliases: ['khoản 2 Điều 38', 'khoản 3 Điều 38', 'Điều 38 Luật 91'],
    summary: 'Chế độ cho phép hộ kinh doanh, doanh nghiệp siêu nhỏ, nhỏ và khởi nghiệp tạm miễn lập hồ sơ đánh giá tác động xử lý và cử người phụ trách bảo vệ dữ liệu. Miễn trừ này mất ngay nếu có dữ liệu nhạy cảm, chạm 100.000 người hoặc kinh doanh dịch vụ xử lý dữ liệu, và không miễn hồ sơ chuyển ra nước ngoài.',
    sources: [
      { source: 'P', pin: 'Điều 38 Luật 91' },
      { source: 'G', pin: 'Điều 41 NĐ 356' },
    ],
  },
  {
    id: 'household-business',
    term: 'hộ kinh doanh',
    summary: 'Đơn vị đã đăng ký hộ kinh doanh hợp pháp tại Việt Nam. Pháp luật tách riêng hộ kinh doanh khỏi cá nhân tự làm chưa đăng ký khi xét miễn trừ Điều 38.',
    sources: [{ source: 'P', pin: 'Khoản 3 Điều 38 Luật 91' }],
  },
  {
    id: 'core-important-data',
    term: 'dữ liệu cốt lõi',
    aliases: ['dữ liệu quan trọng'],
    summary: 'Nhóm dữ liệu số ảnh hưởng trực tiếp tới quốc phòng, an ninh, đối ngoại, kinh tế vĩ mô hoặc lợi ích công cộng theo Danh mục của Thủ tướng (khác với dữ liệu cá nhân nhạy cảm).',
    sources: [
      { source: 'D', pin: 'Luật Dữ liệu 60' },
      { source: 'Q', pin: 'QĐ 20/2025/QĐ-TTg' },
    ],
  },
  {
    id: 'data-owner-manager',
    term: 'chủ quản dữ liệu',
    aliases: ['chủ sở hữu'],
    summary: 'Theo Luật Dữ liệu, chủ sở hữu là tổ chức hoặc cá nhân có quyền quyết định đối với dữ liệu của mình; chủ quản dữ liệu là bên xây dựng, vận hành và khai thác dữ liệu theo yêu cầu của chủ sở hữu.',
    sources: [{ source: 'D', pin: 'Khoản 13–14 Điều 3 Luật 60' }],
  },
  {
    id: 'sensitive-transfer',
    term: 'chuyển giao dữ liệu cá nhân nhạy cảm',
    summary: 'Việc gửi dữ liệu cá nhân nhạy cảm sang bên khác (kể cả trong nước), đòi hỏi các biện pháp bảo vệ như mã hóa, ẩn danh và kiểm soát truy cập theo Nghị định 356.',
    sources: [{ source: 'G', pin: 'Điều 7 NĐ 356' }],
  },
  {
    id: 'system-level',
    term: 'hồ sơ đề xuất cấp độ',
    aliases: ['cấp độ hệ thống', 'chủ quản hệ thống'],
    summary: 'Thủ tục xếp cấp độ an toàn từ 1 đến 5 cho hệ thống máy chủ đặt tại Việt Nam phục vụ cơ quan nhà nước hoặc dịch vụ trực tuyến của doanh nghiệp theo Nghị định 331.',
    sources: [{ source: 'R', pin: 'Điều 2, 20, 31 NĐ 331' }],
  },
  {
    id: 'dpa-tos',
    term: 'điều khoản điện tử',
    aliases: ['DPA', 'ToS/DPA'],
    summary: 'Điều khoản sử dụng hoặc phụ lục xử lý dữ liệu trực tuyến bạn bấm đồng ý khi mua phần mềm bán hàng, lưu trữ đám mây hoặc dịch vụ cloud. Cần kiểm tra xem hợp đồng đó có nêu rõ trách nhiệm bảo vệ dữ liệu theo luật Việt Nam chưa.',
    sources: [{ source: 'G', pin: 'Điều 12 NĐ 356' }],
  },
  {
    id: 'rls-baas',
    term: 'RLS/security rules',
    aliases: ['BaaS/PaaS/serverless', 'BaaS'],
    summary: 'Dịch vụ máy chủ tạo sẵn (như Supabase, Firebase) và quy tắc phân quyền tới từng dòng dữ liệu. Nếu quên bật phân quyền, người dùng này có thể xem được dữ liệu của người khác.',
    sources: [{ source: 'G', pin: 'Điều 12 NĐ 356' }],
  },
  {
    id: 'vibe-coding',
    term: 'vibe coding',
    summary: 'Cách tạo ứng dụng nhanh bằng công cụ AI viết code và phần mềm đám mây có sẵn. Chỉ dùng AI viết code với dữ liệu giả không kích hoạt nghĩa vụ AI; nghĩa vụ phát sinh khi đưa dữ liệu người dùng thật qua AI.',
    sources: [{ source: 'G', pin: 'Điều 10 NĐ 356' }],
  },
  {
    id: 'ai-system',
    term: 'hệ thống AI',
    aliases: ['phân loại rủi ro'],
    summary: 'Công cụ trí tuệ nhân tạo xử lý dữ liệu thật của khách hàng hoặc người dùng (gọi API ChatGPT, Claude, chatbot tự động, chấm điểm tự động). Cần tách bạch đánh giá rủi ro dữ liệu cá nhân bằng AI với phân loại chính hệ thống AI.',
    sources: [
      { source: 'G', pin: 'Điều 10 NĐ 356' },
      { source: 'A', pin: 'Điều 3 Luật 134' },
      { source: 'I', pin: 'Điều 9, 12 NĐ 142' },
    ],
  },
  {
    id: 'transition',
    term: 'chuyển tiếp',
    summary: 'Quy định xử lý riêng cho các hồ sơ hoặc hệ thống đã chạy từ trước ngày văn bản luật mới có hiệu lực, cần đối chiếu kỹ thay vì áp quy trình lập mới.',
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
  const legendRect = trigger.closest('.question-legend')?.getBoundingClientRect()
  const anchorTop = legendRect ? legendRect.top : rect.top
  const anchorBottom = legendRect ? legendRect.bottom : rect.bottom
  const popRect = pop.getBoundingClientRect()
  const popHeight = popRect.height || 160
  const popWidth = Math.min(popRect.width || maxWidth, vw - gutter * 2)

  let left = rect.left
  if (left + popWidth > vw - gutter) left = vw - gutter - popWidth
  if (left < gutter) left = gutter

  const headerClearance = 76
  let top = anchorBottom + 10
  if (top + popHeight > vh - gutter && anchorTop - popHeight - 10 >= headerClearance) {
    top = anchorTop - popHeight - 10
  }
  if (top + popHeight > vh - gutter) {
    top = Math.max(headerClearance, vh - gutter - popHeight)
  }

  pop.style.left = `${Math.round(left)}px`
  pop.style.top = `${Math.round(top)}px`
}

function ensurePopover(): HTMLElement {
  if (popoverEl && popoverEl.isConnected) return popoverEl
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

export function closeGlossaryPopover() {
  clearTimers()
  if (activeTrigger) {
    activeTrigger.setAttribute('aria-expanded', 'false')
    activeTrigger.removeAttribute('aria-describedby')
    activeTrigger = null
  }
  activePinned = false
  if (popoverEl) {
    popoverEl.hidden = true
    popoverEl.replaceChildren()
  }
}

function scheduleClose() {
  window.clearTimeout(closeTimer)
  closeTimer = window.setTimeout(() => {
    if (!activePinned) closeGlossaryPopover()
  }, 220)
}

function openPopover(trigger: HTMLButtonElement, entry: GlossaryEntry, pin: boolean, moveFocus = false) {
  clearTimers()
  const pop = ensurePopover()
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

  const titleEl = elClass('strong', 'glossary-pop-title', entry.term)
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
  pop.setAttribute('aria-label', `Giải thích thuật ngữ: ${entry.term}`)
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
    if (activeTrigger === btn && activePinned) return
    window.clearTimeout(openTimer)
    openTimer = window.setTimeout(() => openPopover(btn, entry, false), 140)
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

function scanTextTokens(
  text: string,
  onPlain: (slice: string) => void,
  onMatch: (slice: string, pattern: TokenPattern) => void,
) {
  if (!text) return
  const lower = text.toLowerCase()
  const seenTerms = new Set<string>()
  const seenKeywords = new Set<string>()
  let cursor = 0
  let plainStart = 0

  while (cursor < text.length) {
    let matched: TokenPattern | undefined
    for (const p of PATTERNS) {
      if (!lower.startsWith(p.lower, cursor)) continue
      if (!isBoundary(text, cursor - 1) || !isBoundary(text, cursor + p.lower.length)) continue
      if (p.kind === 'term' && p.entry && seenTerms.has(p.entry.id)) continue
      if (p.kind === 'keyword' && seenKeywords.has(p.lower)) continue
      matched = p
      break
    }

    if (!matched) {
      cursor++
      continue
    }

    if (cursor > plainStart) onPlain(text.slice(plainStart, cursor))

    const slice = text.slice(cursor, cursor + matched.lower.length)
    if (matched.kind === 'term' && matched.entry) seenTerms.add(matched.entry.id)
    else seenKeywords.add(matched.lower)

    onMatch(slice, matched)
    cursor += matched.lower.length
    plainStart = cursor
  }

  if (plainStart < text.length) onPlain(text.slice(plainStart))
}

export function extractGlossaryEntries(text: string): GlossaryEntry[] {
  const found: GlossaryEntry[] = []
  scanTextTokens(
    text,
    () => {},
    (_slice, pattern) => {
      if (pattern.kind === 'term' && pattern.entry) found.push(pattern.entry)
    },
  )
  return found
}

export function annotateText(text: string): DocumentFragment {
  const frag = document.createDocumentFragment()
  scanTextTokens(
    text,
    slice => frag.append(document.createTextNode(slice)),
    (slice, matched) => {
      if (matched.kind === 'term' && matched.entry) {
        const btn = elClass('button', 'term-trigger', slice) as HTMLButtonElement
        wireTermTrigger(btn, matched.entry)
        frag.append(btn)
      } else {
        frag.append(elClass('mark', 'kw-emphasis', slice))
      }
    },
  )
  return frag
}
