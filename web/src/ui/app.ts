import { allowed, dependencies, edition, gate, guidance, localTime, manifest, policy, profiles, ready, sessionMaxAgeMinutes } from '../gate'
import { evaluate } from '../report'
import { change, issues, label, normalize, question, startClock } from '../session'
import type { FlowKind, Report, Step } from '../types'
import { button, details, el, elClass, radio, scrollBehavior, source, svgIcon } from './dom'
import { renderAboutPage, renderContactPage } from './about-contact'
import { annotateText, closeGlossaryPopover, createTermChip, extractGlossaryEntries, type GlossaryEntry } from './glossary'
import { home, type InfoPageId } from './home'
import { cancelExport, pdfReady } from './export'
import { results } from './results'

export interface InfoPageContext {
  inSession: boolean
  returnToSurvey: () => void
  openPage: (pageId: InfoPageId) => void
  goHome: () => void
}

interface PagesModule {
  renderPage: (pageId: InfoPageId, ctx: InfoPageContext) => HTMLElement | null
}

// Plug-in hook for WEB05 (web/src/ui/pages/index.ts) without creating conflicting files in WEB04.
const externalPages = import.meta.glob<PagesModule>('./pages/index.ts', { eager: true })
const web05RenderPage = Object.values(externalPages)[0]?.renderPage

const main = document.querySelector<HTMLElement>('main')!
const notice = document.querySelector<HTMLElement>('#notice')!
const urgent = document.querySelector<HTMLElement>('#urgent')!
const sessionBar = document.querySelector<HTMLElement>('#session-bar')!
const sessionBarText = document.querySelector<HTMLElement>('#session-bar-text')!
const sessionReturnBtn = document.querySelector<HTMLButtonElement>('#session-return')!
const brandHomeBtn = document.querySelector<HTMLButtonElement>('#brand-home')!
const navButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-page]'))
const siteHeader = document.querySelector<HTMLElement>('.site-header')

function syncHeaderHeight() {
  if (!siteHeader) return
  const h = Math.round(siteHeader.getBoundingClientRect().height)
  if (h > 0) document.documentElement.style.setProperty('--header-h', `${h}px`)
}
syncHeaderHeight()
if (siteHeader && typeof ResizeObserver !== 'undefined') {
  new ResizeObserver(syncHeaderHeight).observe(siteHeader)
} else {
  window.addEventListener('resize', syncHeaderHeight, { passive: true })
}

let formScrollHandler: (() => void) | null = null
function setFormScrollSpy(handler: (() => void) | null) {
  if (formScrollHandler) window.removeEventListener('scroll', formScrollHandler)
  formScrollHandler = handler
  if (formScrollHandler) window.addEventListener('scroll', formScrollHandler, { passive: true })
}

const STEPS = [
  'Phạm vi',
  'Dữ liệu',
  'Dữ liệu cá nhân',
  'Quy mô và chủ thể',
  'Cloud và AI',
  'Chuyển dữ liệu',
  'Dịch vụ và hệ thống',
] as const

interface ActiveSession {
  label: () => string
  resume: () => void
  reset: () => void
}

let expiry: number | undefined
let expiryWarning: number | undefined
let expiryWarned = false
let age = () => 0
let active = false
let currentSession: ActiveSession | null = null
let activeInfoPage: InfoPageId | null = null
let activeHomeView = false
let cleanupInfoPage: (() => void) | null = null
let beforeUnloadHandler: ((e: BeforeUnloadEvent) => void) | null = null
let resetEscapeHandler: ((e: KeyboardEvent) => void) | null = null

function setBeforeUnload(enabled: boolean) {
  if (enabled && !beforeUnloadHandler) {
    beforeUnloadHandler = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', beforeUnloadHandler)
  } else if (!enabled && beforeUnloadHandler) {
    window.removeEventListener('beforeunload', beforeUnloadHandler)
    beforeUnloadHandler = null
  }
}

function clearResetEscape() {
  if (resetEscapeHandler) {
    document.removeEventListener('keydown', resetEscapeHandler)
    resetEscapeHandler = null
  }
}

function renderNotice(ephemeral = '') {
  const parts = [
    ephemeral,
    expiryWarned
      ? 'Phiên làm việc sẽ tự đóng sau tối đa 15 phút nữa (giới hạn 480 phút trong RAM). Hãy xuất PDF để lưu lại kết quả.'
      : '',
  ].filter(Boolean)
  if (parts.length) notice.textContent = parts.join(' ')
  else notice.replaceChildren()
}

function syncUrgentVisibility(viewMode: 'HOME' | 'INFO' | 'FORM' | 'SUMMARY' | 'REPORT' | 'OUT' | 'BLOCKED') {
  const allowUrgent = viewMode === 'FORM' || viewMode === 'SUMMARY' || viewMode === 'REPORT'
  urgent.hidden = !(allowUrgent && urgent.childElementCount > 0)
}

function updateNavActive(pageId: InfoPageId | null) {
  for (const btn of navButtons) {
    const isCurrent = pageId !== null && btn.dataset.page === pageId
    if (isCurrent) btn.setAttribute('aria-current', 'page')
    else btn.removeAttribute('aria-current')
  }
}

function updateSessionBar() {
  if (currentSession && (activeInfoPage !== null || activeHomeView)) {
    sessionBarText.textContent = `Đang tạm rời khảo sát · ${currentSession.label()}`
    sessionBar.hidden = false
  } else {
    sessionBar.hidden = true
  }
}

function clear() {
  setFormScrollSpy(null)
  setBeforeUnload(false)
  clearResetEscape()
  closeGlossaryPopover()
  cancelExport()
  cleanupInfoPage?.()
  cleanupInfoPage = null
  active = false
  currentSession = null
  activeInfoPage = null
  activeHomeView = false
  window.clearTimeout(expiry)
  window.clearTimeout(expiryWarning)
  expiryWarned = false
  age = () => 0
  urgent.replaceChildren()
  urgent.hidden = true
  notice.replaceChildren()
  main.replaceChildren()
  updateNavActive(null)
  updateSessionBar()
}

function resolveBlockedReason(now: Date, sessionAgeMinutes: number): string {
  if (!policy) return 'INTEGRITY_MISMATCH'
  const g = {
    ...manifest,
    integrity: !!policy,
    from: manifest.validFrom,
    until: manifest.validUntilExclusive,
    today: localTime(now).slice(0, 10),
    sessionAgeMinutes,
  }
  if (manifest.preview || (manifest.state === 'draft' && ['core', 'full'].includes(import.meta.env.MODE) && edition === import.meta.env.MODE)) {
    const res = gate({ ...g, state: 'approved', release: 'verified', reviewed: true })
    if (res.mode === 'BLOCKED') return res.reason
    return 'DRAFT_RELEASE'
  }
  const res = gate(g)
  return res.mode === 'BLOCKED' ? res.reason : 'UNAVAILABLE'
}

function describeBlockedReason(reason: string) {
  switch (reason) {
    case 'INTEGRITY_MISMATCH':
      return {
        title: 'Không xác minh được toàn vẹn nội dung',
        body: 'Kiểm tra hàm băm SHA-256 hoặc cấu trúc dữ liệu của gói chính sách không khớp khi khởi tạo. Tệp ứng dụng có thể tải thiếu hoặc không đồng bộ.',
        recovery: 'Hãy tải lại trang (hoặc làm mới bộ nhớ đệm trình duyệt) để nạp lại gói nội dung nguyên vẹn.',
      }
    case 'SESSION_EXPIRED':
      return {
        title: 'Phiên làm việc đã hết thời hạn',
        body: `Phiên tự đánh giá chỉ giữ trong RAM tối đa ${sessionMaxAgeMinutes} phút (8 giờ) để bảo vệ quyền riêng tư trên thiết bị.`,
        recovery: 'Hãy tải lại trang để bắt đầu phiên đánh giá mới.',
      }
    case 'INVALID_SESSION_AGE':
      return {
        title: 'Thời gian phiên không hợp lệ',
        body: 'Bộ đếm thời gian phiên ghi nhận sự thay đổi bất thường (ví dụ đồng hồ thiết bị bị chỉnh lùi khi đang thực hiện).',
        recovery: 'Hãy kiểm tra lại đồng hồ thiết bị rồi tải lại trang để bắt đầu phiên mới.',
      }
    case 'BEFORE_VALID_FROM':
      return {
        title: 'Chưa tới mốc hiệu lực phát hành',
        body: 'Ngày trên thiết bị hiện sớm hơn ngày bắt đầu hiệu lực của gói nội dung này.',
        recovery: 'Hãy kiểm tra lại ngày giờ trên thiết bị hoặc dùng đúng bản phát hành phù hợp thời điểm rà soát.',
      }
    case 'EXPIRED':
      return {
        title: 'Bản phát hành đã hết hạn sử dụng',
        body: 'Gói nội dung hiện hành đã qua mốc hiệu lực sử dụng và không còn được dùng để đánh giá mới.',
        recovery: 'Hãy tải lại trang hoặc mở phiên bản cập nhật mới hơn.',
      }
    case 'INVALID_DATE':
      return {
        title: 'Ngày hệ thống không hợp lệ',
        body: 'Không đọc được ngày hợp lệ theo múi giờ Việt Nam từ đồng hồ thiết bị.',
        recovery: 'Hãy kiểm tra ngày giờ trên thiết bị và tải lại trang.',
      }
    case 'DRAFT_RELEASE':
    case 'UNAPPROVED_STATE':
    case 'UNREVIEWED':
    case 'WITHDRAWN':
      return {
        title: 'Bản thử nội bộ chưa mở tại địa chỉ này',
        body: 'Bản dự thảo chưa ký duyệt chỉ cho phép chạy trên môi trường xem trước cục bộ (localhost), không mở cho phát hành công khai.',
        recovery: 'Hãy mở bản phát hành chính thức hoặc chạy lại trên máy chủ xem trước nội bộ.',
      }
    default:
      return {
        title: 'Gói nội dung chưa sẵn sàng',
        body: 'Cấu hình phiên bản hoặc điều kiện hiệu lực văn bản trong gói nội dung không đồng bộ.',
        recovery: 'Hãy tải lại trang hoặc kiểm tra bản phát hành mới hơn.',
      }
  }
}

function blocked(reason = resolveBlockedReason(new Date(), age())) {
  const info = describeBlockedReason(reason)
  clear()
  syncUrgentVisibility('BLOCKED')
  const codeBadge = elClass('p', 'blocked-reason-code', `Mã dừng: ${reason}`)
  main.append(
    elClass(
      'section',
      'work-shell',
      elClass(
        'div',
        'info-card',
        el('h1', info.title),
        el('p', info.body),
        el('p', info.recovery),
        codeBadge,
        elClass('div', 'actions', button('Tải lại trang', () => location.reload(), 'primary')),
      ),
    ),
  )
  main.focus()
}

function current() {
  if (!allowed(new Date(), age())) {
    blocked()
    return false
  }
  return true
}

function renderFallbackInfoPage(pageId: InfoPageId, ctx: InfoPageContext): HTMLElement {
  const wrap = elClass('article', 'info-page')
  const backActions = elClass(
    'div',
    'actions',
    ctx.inSession
      ? button('Quay lại khảo sát đang làm', ctx.returnToSurvey, 'primary')
      : button('Về trang bắt đầu', ctx.goHome, 'primary'),
  )

  if (pageId === 'scope') {
    const cards: HTMLElement[] = [
      el('h2', 'Phạm vi và nguồn đối chiếu'),
      el('p', profiles[edition]?.disclosure ?? ''),
    ]
    if (policy) {
      cards.push(
        el('ul', ...profiles[edition].sources.map(id => source(id))),
        el('h2', 'Nội dung chưa đánh giá trong Phase 1'),
        el('ul', ...guidance.excludedFromPhase1.map(s => el('li', s))),
      )
    }
    wrap.append(el('h1', 'Phạm vi rà soát'), elClass('section', 'info-card', ...cards))
  } else if (pageId === 'privacy') {
    wrap.append(
      el('h1', 'Quyền riêng tư'),
      elClass(
        'section',
        'info-card',
        el('h2', 'Xử lý 100% cục bộ trong RAM trình duyệt'),
        el('p', 'Bản thử chỉ giữ lựa chọn và kết quả trong bộ nhớ RAM của tab hiện tại. Không gọi mạng sau khi tải trang, không cookie, không dùng bộ nhớ lưu trữ bền trên trình duyệt và không ghi đáp án vào URL. Xóa phiên, tải lại hoặc rời trang sẽ xóa sạch dữ liệu.'),
        el('h2', 'Nhật ký hạ tầng & phần ngoài kiểm soát'),
        el('p', 'Khi tải trang, máy chủ tĩnh/CDN có thể nhận địa chỉ IP, thời điểm và thông tin trình duyệt. Xóa phiên không xóa tệp PDF bạn đã lưu trên máy, bản đồng bộ đám mây của thiết bị hay lượt truy cập tới website bên xuất bản văn bản luật khi bạn chủ động mở liên kết ngoài.'),
      ),
    )
  } else {
    wrap.append(
      el('h1', 'Minh bạch & Phiên bản'),
      elClass(
        'section',
        'info-card',
        el('h2', 'Thông tin bản phát hành hiện hành'),
        el('p', `Phiên bản: ${policy?.release ?? '—'} · Mốc rà soát: ${policy?.asOf.split('-').reverse().join('/') ?? '—'} · Cấu hình: ${edition} · Trạng thái: bản thử nội bộ chờ duyệt pháp lý.`),
        el('h2', 'Lịch sử thay đổi 1.2 → 1.3'),
        el('p', 'Bản 1.3 bổ sung nhóm hộ kinh doanh, cá nhân/nhóm nhỏ làm sản phẩm bằng vibe coding, giai đoạn chuẩn bị mở beta (tắt tra cứu chế tài khi chưa có người dùng thật) và tiêu chí AN07, đồng thời bảo toàn 100% kết quả doanh nghiệp đang vận hành (L16).'),
      ),
    )
  }

  wrap.append(backActions)
  return wrap
}

function openHome() {
  if (!current()) return
  setFormScrollSpy(null)
  closeGlossaryPopover()
  cancelExport()
  cleanupInfoPage?.()
  cleanupInfoPage = null
  activeInfoPage = null
  activeHomeView = true
  clearResetEscape()
  updateNavActive(null)
  updateSessionBar()
  syncUrgentVisibility('HOME')
  renderNotice()
  main.replaceChildren(home(survey, openInfoPage))
  main.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}

function openInfoPage(pageId: InfoPageId) {
  if (!current()) return
  setFormScrollSpy(null)
  closeGlossaryPopover()
  clearResetEscape()
  activeInfoPage = pageId
  activeHomeView = false
  updateNavActive(pageId)
  updateSessionBar()
  syncUrgentVisibility('INFO')
  renderNotice()

  const ctx: InfoPageContext = {
    inSession: currentSession !== null,
    returnToSurvey: () => {
      if (!currentSession) return begin()
      activeInfoPage = null
      activeHomeView = false
      updateNavActive(null)
      updateSessionBar()
      currentSession.resume()
    },
    openPage: openInfoPage,
    goHome: () => {
      if (currentSession) openHome()
      else begin()
    },
  }

  cleanupInfoPage?.()
  cleanupInfoPage = null

  let pageEl: HTMLElement
  const customPage = web05RenderPage ? web05RenderPage(pageId, ctx) : null
  if (customPage) {
    pageEl = customPage
  } else if (pageId === 'about') {
    pageEl = renderAboutPage(ctx)
  } else if (pageId === 'contact') {
    const rendered = renderContactPage(ctx)
    cleanupInfoPage = rendered.cleanup
    pageEl = rendered.element
  } else {
    pageEl = renderFallbackInfoPage(pageId, ctx)
  }
  main.replaceChildren(pageEl)
  main.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}

function begin() {
  clear()
  if (!current()) return
  active = true
  const versionText = `Mốc rà soát ${policy.asOf.split('-').reverse().join('/')} · ${policy.release}`
  document.querySelector('#version')!.textContent = versionText
  const isDraft = policy.state !== 'approved' || Boolean(manifest.preview)
  const badge = document.querySelector('#brand-badge')
  if (badge) badge.textContent = isDraft ? `Bản thử nội bộ · ${edition}` : `Phase 1 · ${edition}`
  main.append(home(survey, openInfoPage))
  main.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}

function survey(flow: FlowKind) {
  if (!current()) return
  closeGlossaryPopover()
  clearResetEscape()
  setBeforeUnload(false)
  window.clearTimeout(expiry)
  window.clearTimeout(expiryWarning)
  expiryWarned = false
  activeHomeView = false
  activeInfoPage = null
  age = startClock()
  const warningMinutes = Math.max(0, sessionMaxAgeMinutes - 15)
  expiryWarning = window.setTimeout(() => {
    if (!currentSession) return
    expiryWarned = true
    renderNotice()
  }, warningMinutes * 60_000)
  expiry = window.setTimeout(() => blocked('SESSION_EXPIRED'), sessionMaxAgeMinutes * 60_000)
  let state = normalize({})
  let step: Step = 1
  let maxReachedStep: Step = 1
  let viewKind: 'FORM' | 'OUT' | 'SUMMARY' | 'REPORT' = 'FORM'
  let outCode: string | null = null
  let latestReport: Report | null = null
  const invalidIds = new Set<string>()
  const revisit = new Set<string>()
  const openHelpIds = new Set<string>()
  const subgroupOpenState = new Map<string, boolean>()
  let newlyAddedIds = new Set<string>()
  let activeQuestionId = 'S01'
  let lastThermRatio = 0.08
  const context = guidance.flows.find(f => f.id === flow)
  const flowLabel = context?.label ?? 'Hoạt động đang xét'

  function hasAnyAnswer() {
    return Object.keys(state.answers).length > 0
  }

  function renderExitActions(actionsEl: HTMLElement) {
    clearResetEscape()
    const exitBtn = button('Đánh giá luồng khác', () => {
      if (!hasAnyAnswer()) {
        begin()
        return
      }
      showResetConfirm(actionsEl)
    }, 'btn-reset-flow')
    actionsEl.replaceChildren(exitBtn)
  }

  function showResetConfirm(actionsEl: HTMLElement) {
    clearResetEscape()
    const cancelBtn = button('Hủy', () => {
      renderExitActions(actionsEl)
      actionsEl.querySelector<HTMLButtonElement>('.btn-reset-flow')?.focus()
    }, 'btn-sm reset-confirm-cancel')
    const confirmBtn = button('Xác nhận xóa phiên', () => {
      clearResetEscape()
      begin()
    }, 'btn-sm btn-danger reset-confirm-ok')
    const bar = elClass(
      'div',
      'reset-confirm-bar',
      elClass('span', 'reset-confirm-text', 'Xóa toàn bộ câu trả lời và kết quả trong tab để đánh giá luồng khác?'),
      elClass('div', 'reset-confirm-actions', cancelBtn, confirmBtn),
    )
    bar.setAttribute('role', 'region')
    bar.setAttribute('aria-label', 'Xác nhận xóa phiên')
    actionsEl.replaceChildren(bar)
    cancelBtn.focus()

    resetEscapeHandler = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return
      e.preventDefault()
      renderExitActions(actionsEl)
      actionsEl.querySelector<HTMLButtonElement>('.btn-reset-flow')?.focus()
    }
    document.addEventListener('keydown', resetEscapeHandler)
  }

  function reset() {
    if (!hasAnyAnswer()) {
      begin()
      return
    }
    const actionsEl = main.querySelector<HTMLElement>('.actions.end')
    if (actionsEl) showResetConfirm(actionsEl)
    else begin()
  }

  currentSession = {
    label: () => {
      if (viewKind === 'REPORT') return `Kết quả · ${flowLabel}`
      if (viewKind === 'SUMMARY') return `Rà soát câu trả lời · ${flowLabel}`
      if (viewKind === 'OUT') return `Phạm vi áp dụng · ${flowLabel}`
      const ids = state.visible.filter(id => question(id).step === step)
      const answered = ids.filter(id => Boolean(state.answers[id])).length
      return `Bước ${step}/7 (${answered}/${ids.length} câu) · ${flowLabel}`
    },
    resume: () => {
      if (!current()) return
      if (viewKind === 'REPORT' && latestReport) {
        show(results(latestReport, edit, current))
      } else if (viewKind === 'SUMMARY') {
        summary()
      } else if (viewKind === 'OUT' && outCode) {
        renderOutOfScope(outCode)
      } else {
        form()
      }
    },
    reset,
  }

  function show(body: HTMLElement, keepPosition = false) {
    if (!current()) return
    if (viewKind !== 'FORM') setFormScrollSpy(null)
    closeGlossaryPopover()
    clearResetEscape()
    activeInfoPage = null
    activeHomeView = false
    updateNavActive(null)
    updateSessionBar()
    syncUrgentVisibility(viewKind)
    renderNotice()
    const footerClass = viewKind === 'FORM' ? 'actions end form-end' : 'actions end'
    const actions = elClass('div', footerClass)
    renderExitActions(actions)
    main.replaceChildren(body, actions)
    if (!keepPosition) {
      main.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
  }

  function focusQuestion(id: string, smooth = false) {
    activeQuestionId = id
    const group = document.getElementById(id)
    if (group) {
      const acc = group.closest<HTMLDetailsElement>('details.sheet-section-accordion')
      if (acc && !acc.open) {
        acc.open = true
        if (acc.dataset.subgroup) subgroupOpenState.set(acc.dataset.subgroup, true)
      }
    }
    syncLiveStatus()
    if (!group) return
    const field = group.querySelector<HTMLInputElement>('input:checked') ?? group.querySelector('input')
    if (field) field.focus({ preventScroll: true })
    group.scrollIntoView({ block: 'center', behavior: smooth ? scrollBehavior() : 'auto' })
  }

  function edit(id: string) {
    if (!current()) return
    cancelExport()
    latestReport = null
    step = question(id).step
    activeQuestionId = id
    viewKind = 'FORM'
    form()
    focusQuestion(id, false)
  }

  function isKleeneShort(q: ReturnType<typeof question>) {
    return q.options.length === 3 &&
      q.options[0]?.code === 'Y' &&
      q.options[1]?.code === 'N' &&
      q.options[2]?.code === 'U'
  }

  function kleeneGlyph(code: string) {
    if (code === 'Y') return '✓'
    if (code === 'N') return '−'
    return '?'
  }

  function stepQuestionIds(stepNum: Step) {
    return state.visible.filter(id => question(id).step === stepNum)
  }

  function groupStepQuestions(stepNum: Step, ids: string[]) {
    const groups: { key: string; title: string; ids: string[] }[] = []
    if (stepNum === 3) {
      const identitySet = new Set(['P01', 'P02', 'P03', 'P04', 'P05', 'P06'])
      const g1 = ids.filter(id => identitySet.has(id))
      const g2 = ids.filter(id => !identitySet.has(id))
      if (g1.length) groups.push({ key: 'step3-identity', title: 'Nhận diện, vai trò & bảo mật dữ liệu cá nhân', ids: g1 })
      if (g2.length) groups.push({ key: 'step3-consent', title: 'Thu thập, đồng ý & chuyển giao dữ liệu', ids: g2 })
      return groups
    }
    if (stepNum === 5) {
      const aiDataSet = new Set(['A01', 'A02', 'A03', 'A04', 'A13', 'A14'])
      const gCloud = ids.filter(id => id.startsWith('C'))
      const gAiData = ids.filter(id => aiDataSet.has(id))
      const gAiLaw = ids.filter(id => !id.startsWith('C') && !aiDataSet.has(id))
      if (gCloud.length) groups.push({ key: 'step5-cloud', title: 'Điện toán đám mây (Cloud / BaaS)', ids: gCloud })
      if (gAiData.length) groups.push({ key: 'step5-ai-data', title: 'Xử lý dữ liệu cá nhân bằng AI', ids: gAiData })
      if (gAiLaw.length) groups.push({ key: 'step5-ai-law', title: 'Hệ thống AI đang xét (Luật 134)', ids: gAiLaw })
      return groups
    }
    if (stepNum === 7) {
      const gNet = ids.filter(id => id.startsWith('N'))
      const gSys = ids.filter(id => !id.startsWith('N'))
      if (gNet.length) groups.push({ key: 'step7-network', title: 'Dịch vụ đang cung cấp tại Việt Nam', ids: gNet })
      if (gSys.length) groups.push({ key: 'step7-system', title: 'Hệ thống thông tin tại Việt Nam', ids: gSys })
      return groups
    }
    for (const id of ids) {
      const lbl = question(id).scopeLabel
      const last = groups[groups.length - 1]
      if (!last || last.title !== lbl) groups.push({ key: `step${stepNum}-${groups.length}`, title: lbl, ids: [id] })
      else last.ids.push(id)
    }
    return groups
  }

  function pipMeta(id: string) {
    if (invalidIds.has(id) && !state.answers[id]) return { cls: 'is-missing', sym: '!' }
    const val = state.answers[id]
    if (!val) return { cls: '', sym: '·' }
    if (isKleeneShort(question(id))) {
      if (val === 'Y') return { cls: 'ans-Y', sym: '✓' }
      if (val === 'N') return { cls: 'ans-N', sym: '−' }
      return { cls: 'ans-U', sym: '?' }
    }
    return { cls: 'ans-CLAUSE', sym: '✓' }
  }

  function computeHierarchy(stepNum: Step, ids: string[]) {
    const posById = new Map(ids.map((id, i) => [id, i]))
    const rows = ids.map((id, i) => {
      const q = question(id)
      const subParents = [...dependencies[q.when]]
        .filter(pid => {
          const pq = question(pid)
          return pq.step === stepNum && !(pid.endsWith('01') && pq.options.length === 3)
        })
        .sort((a, b) => (posById.get(a) ?? 999) - (posById.get(b) ?? 999))
      const isSubBranch = subParents.length > 0
      const anchorParent = isSubBranch ? subParents[subParents.length - 1] : null
      return { id, i, scopeLabel: q.scopeLabel, subParents, isSubBranch, anchorParent, isContiguous: false, isLastChild: false }
    })

    const subParentsMap = new Map(rows.map(r => [r.id, r.subParents]))
    const contiguousSet = new Set<string>()
    for (let idx = 0; idx < rows.length; idx++) {
      const row = rows[idx]
      if (!row.isSubBranch || idx === 0) continue
      const prev = rows[idx - 1]
      if (prev.scopeLabel !== row.scopeLabel) continue
      const prevParents = subParentsMap.get(prev.id) ?? []
      if (row.subParents.includes(prev.id) || (contiguousSet.has(prev.id) && row.subParents.some(p => prevParents.includes(p)))) {
        row.isContiguous = true
        contiguousSet.add(row.id)
      }
    }
    for (let idx = 0; idx < rows.length; idx++) {
      const row = rows[idx]
      if (!row.isContiguous) continue
      const next = rows[idx + 1]
      if (!next || !next.isContiguous) row.isLastChild = true
    }
    return new Map(rows.map(r => [r.id, r]))
  }

  function syncLiveStatus(overrideRatio?: number) {
    if (viewKind !== 'FORM') return
    const workbench = main.querySelector<HTMLElement>('.form-workbench')
    if (!workbench) return

    const ids = stepQuestionIds(step)
    const totalInStep = ids.length
    const missing = ids.filter(id => !state.answers[id])
    const answeredCount = totalInStep - missing.length
    const allDone = answeredCount === totalInStep && totalInStep > 0

    if (!activeQuestionId || !ids.includes(activeQuestionId)) {
      activeQuestionId = missing[0] ?? ids[ids.length - 1] ?? ''
    }

    const computedRatio = Math.min(1, Math.max(0.06, ((step - 1) + (totalInStep ? answeredCount / totalInStep : 0)) / 7))
    const ratio = overrideRatio ?? computedRatio
    lastThermRatio = ratio

    const ratioBadge = workbench.querySelector<HTMLElement>('#cal-ratio-badge')
    if (ratioBadge) {
      ratioBadge.textContent = `${answeredCount} / ${totalInStep}`
      ratioBadge.classList.toggle('is-complete', allDone)
    }

    const stepStat = workbench.querySelector<HTMLElement>(`#cal-step-${step}-stat`)
    if (stepStat) stepStat.textContent = `${answeredCount}/${totalInStep}`

    const currentStepRow = workbench.querySelector<HTMLElement>(`.cal-step-row[data-step="${step}"]`)
    if (currentStepRow) currentStepRow.classList.toggle('is-done', allDone)

    const thermFill = workbench.querySelector<HTMLElement>('#cal-therm-fill')
    if (thermFill) {
      thermFill.style.transform = `scaleY(${ratio.toFixed(3)})`
      thermFill.classList.toggle('is-step-done', allDone)
    }

    const mobMeta = workbench.querySelector<HTMLElement>('#cal-mobile-meta')
    if (mobMeta) mobMeta.textContent = `Bước ${step}/7 · ${answeredCount}/${totalInStep} câu`
    const mobFill = workbench.querySelector<HTMLElement>('#cal-mobile-fill')
    if (mobFill) {
      const stepRatio = totalInStep ? Math.max(0.04, answeredCount / totalInStep) : 0.04
      mobFill.style.transform = `scaleX(${stepRatio.toFixed(3)})`
      mobFill.classList.toggle('is-step-done', allDone)
    }

    const coord = workbench.querySelector<HTMLElement>('#sheet-coord')
    if (coord) {
      coord.textContent = `BƯỚC ${String(step).padStart(2, '0')} / 07 · ĐÃ TRẢ LỜI ${answeredCount}/${totalInStep} CÂU`
    }

    const rail = workbench.querySelector<HTMLElement>('#cal-q-rail')
    const cursor = workbench.querySelector<HTMLElement>('#cal-vernier-cursor')
    let activeBtn: HTMLElement | null = null

    ids.forEach(id => {
      const isActive = id === activeQuestionId
      const row = document.getElementById(id)
      if (row) row.classList.toggle('is-active', isActive)

      const tick = rail?.querySelector<HTMLElement>(`[data-tick="${id}"]`) ?? null
      if (tick) {
        tick.classList.toggle('is-active', isActive)
        const pip = pipMeta(id)
        tick.classList.remove('is-missing', 'ans-Y', 'ans-N', 'ans-U', 'ans-CLAUSE')
        if (pip.cls) tick.classList.add(pip.cls)
        const pipNode = tick.querySelector<HTMLElement>('.cal-q-pip')
        if (pipNode) pipNode.textContent = pip.sym
        if (isActive) activeBtn = tick
      }
    })

    if (cursor && activeBtn) {
      const offsetTop = (activeBtn as HTMLElement).offsetTop
      cursor.style.transform = `translateY(${offsetTop}px)`
      if (rail && rail.scrollHeight > rail.clientHeight) {
        const top = (activeBtn as HTMLElement).offsetTop
        const bottom = top + (activeBtn as HTMLElement).offsetHeight
        if (top < rail.scrollTop) rail.scrollTop = Math.max(0, top - 6)
        else if (bottom > rail.scrollTop + rail.clientHeight) rail.scrollTop = bottom - rail.clientHeight + 6
      }
    }

    const jumpBtn = workbench.querySelector<HTMLButtonElement>('#cal-jump-btn')
    if (jumpBtn) {
      if (missing.length) {
        jumpBtn.textContent = `Câu ${missing[0]} chưa làm ↓`
        jumpBtn.onclick = () => focusQuestion(missing[0], true)
      } else {
        jumpBtn.textContent = `Đủ ${totalInStep}/${totalInStep} · Tiếp tục ↓`
        jumpBtn.onclick = () => {
          const nextBtn = workbench.querySelector<HTMLButtonElement>('#sheet-next-btn')
          if (nextBtn) {
            nextBtn.focus({ preventScroll: true })
            nextBtn.scrollIntoView({ block: 'center', behavior: scrollBehavior() })
          }
        }
      }
    }

    const valBanner = workbench.querySelector<HTMLElement>('#validation-banner')
    const valText = workbench.querySelector<HTMLElement>('#validation-text')
    if (valBanner && valText) {
      const remainingInvalid = ids.filter(id => invalidIds.has(id) && !state.answers[id])
      if (remainingInvalid.length) {
        valBanner.classList.add('is-visible')
        valText.textContent = `Còn ${remainingInvalid.length} câu chưa trả lời trong bước này. Vui lòng chọn phương án cho câu ${remainingInvalid[0]}.`
      } else {
        valBanner.classList.remove('is-visible')
        valText.textContent = ''
      }
    }

    for (const acc of workbench.querySelectorAll<HTMLElement>('details.sheet-section-accordion')) {
      const badge = acc.querySelector<HTMLElement>('.scope-group-badge')
      if (!badge) continue
      const qRows = Array.from(acc.querySelectorAll<HTMLElement>('.q-row'))
      const qAnswered = qRows.filter(r => Boolean(state.answers[r.id])).length
      badge.textContent = `${qAnswered}/${qRows.length}`
      badge.classList.toggle('is-complete', qRows.length > 0 && qAnswered === qRows.length)
    }

    updateSessionBar()
  }

  function createInlineUrgentEl() {
    const box = elClass(
      'p',
      'q-inline-urgent',
      svgIcon('alert', 'icon icon-xs'),
      el('span', 'Cần kích hoạt xử lý sự cố ngay (SC01): cô lập điểm lộ và báo đầu mối an ninh/pháp chế — không cần chờ xong khảo sát.'),
    )
    box.id = 'S02-urgent'
    box.setAttribute('role', 'status')
    return box
  }

  function syncQuestionSelectionInPlace(id: string, code: string) {
    const row = document.getElementById(id)
    if (!row) return false
    const q = question(id)

    row.classList.remove('is-error')
    const errEl = document.getElementById(id + '-err')
    if (errEl) errEl.remove()
    const fieldset = row.querySelector('fieldset')
    if (fieldset) {
      const desc = (fieldset.getAttribute('aria-describedby') ?? '')
        .split(/\s+/)
        .filter(tok => tok && tok !== id + '-err')
      if (desc.length) fieldset.setAttribute('aria-describedby', desc.join(' '))
      else fieldset.removeAttribute('aria-describedby')
    }

    if (id === 'S02') {
      const sub = row.querySelector<HTMLElement>('.q-sub')
      const existingUrgent = document.getElementById('S02-urgent')
      if (code === 'Y' && sub && !existingUrgent) {
        sub.append(createInlineUrgentEl())
      } else if (code !== 'Y' && existingUrgent) {
        existingUrgent.remove()
      }
    }

    if (isKleeneShort(q)) {
      const track = row.querySelector<HTMLElement>('.kleene-switch')
      if (!track) return false
      const idx = q.options.findIndex(o => o.code === code)
      if (idx >= 0) track.dataset.idx = String(idx)
      track.querySelectorAll<HTMLElement>('.kleene-opt').forEach(lbl => {
        const input = lbl.querySelector('input')
        if (!input) return
        const selected = input.value === code
        input.checked = selected
        lbl.classList.toggle('is-selected', selected)
        let glyph = lbl.querySelector<HTMLElement>('.kleene-glyph')
        if (selected && !glyph) {
          glyph = elClass('span', 'kleene-glyph', kleeneGlyph(input.value))
          glyph.setAttribute('aria-hidden', 'true')
          lbl.insertBefore(glyph, lbl.querySelector('.kleene-label'))
        } else if (!selected && glyph) {
          glyph.remove()
        }
      })
      return true
    }

    const grid = row.querySelector<HTMLElement>('.clause-grid')
    if (!grid) return false
    grid.querySelectorAll<HTMLElement>('.clause-opt').forEach(lbl => {
      const input = lbl.querySelector('input')
      if (!input) return
      const selected = input.value === code
      input.checked = selected
      lbl.classList.toggle('is-selected', selected)
      const box = lbl.querySelector<HTMLElement>('.clause-box')
      if (box) {
        if (selected) box.replaceChildren(svgIcon('check', 'icon icon-xs'))
        else box.replaceChildren()
      }
    })
    return true
  }

  function renderOutOfScope(code: string) {
    viewKind = 'OUT'
    outCode = code
    const card = elClass(
      'section',
      'work-shell',
      elClass(
        'div',
        'info-card',
        el('h1', code === 'N' ? 'Hoạt động ngoài phạm vi' : 'Chưa rõ phạm vi áp dụng'),
        el('p', annotateText(question('S01').help)),
        el('p', 'Hãy xác định người vận hành, người dùng dự kiến và một luồng dữ liệu trước khi đánh giá lại.'),
        elClass('div', 'actions', button('Sửa câu trả lời S01', () => { state = normalize({}); setBeforeUnload(false); edit('S01') }, 'primary')),
      ),
    )
    show(card)
  }

  function answer(id: string, code: string) {
    if (!current()) return
    invalidIds.delete(id)
    latestReport = null
    const prevStepIds = stepQuestionIds(step)
    const wasAllVisibleAnswered = state.visible.every(key => Boolean(state.answers[key]))
    const prevRowTop = document.getElementById(id)?.getBoundingClientRect().top ?? null

    const { next, dropped, affected } = change(state, id, code)
    const added = next.visible.filter(key => !state.visible.includes(key))
    state = next
    setBeforeUnload(hasAnyAnswer())
    revisit.delete(id)
    for (const key of dropped) {
      revisit.delete(key)
      invalidIds.delete(key)
    }
    for (const key of affected) revisit.add(key)

    if (state.answers.S02 === 'Y' && !urgent.childElementCount) {
      const incident = policy.rules.find(r => r.id === 'SC01')!
      urgent.append(
        elClass(
          'div',
          'urgent-head',
          svgIcon('alert', 'icon'),
          el('span', 'Hãy kích hoạt xử lý sự cố, cô lập điểm lộ và báo ngay cho đầu mối an ninh, pháp chế (hoặc người chịu trách nhiệm chính của nhóm) của bạn. Đừng chờ hoàn thành khảo sát.'),
        ),
        details('SC01 · ' + incident.title, el('p', annotateText(incident.action)), el('p', annotateText(incident.note))),
      )
    } else if (state.answers.S02 !== 'Y') {
      urgent.replaceChildren()
    }

    if (id === 'S01' && code !== 'Y') {
      renderOutOfScope(code)
    } else {
      viewKind = 'FORM'
      syncUrgentVisibility(viewKind)
      activeQuestionId = id
      const nextStepIds = stepQuestionIds(step)
      const isAllVisibleAnsweredNow = state.visible.every(key => Boolean(state.answers[key]))
      const sameStepShape = prevStepIds.join(',') === nextStepIds.join(',') &&
        wasAllVisibleAnswered === isAllVisibleAnsweredNow

      if (sameStepShape && syncQuestionSelectionInPlace(id, code)) {
        syncLiveStatus()
        const nextRow = document.getElementById(id)
        if (nextRow && prevRowTop !== null) {
          const delta = nextRow.getBoundingClientRect().top - prevRowTop
          if (Math.abs(delta) > 1) window.scrollBy(0, delta)
        }
      } else {
        const wasFocusedInsideRow = Boolean(document.activeElement && document.getElementById(id)?.contains(document.activeElement))
        newlyAddedIds = new Set(nextStepIds.filter(key => !prevStepIds.includes(key)))
        form(true)
        const nextRow = document.getElementById(id)
        if (nextRow && prevRowTop !== null) {
          const delta = nextRow.getBoundingClientRect().top - prevRowTop
          if (Math.abs(delta) > 1) window.scrollBy(0, delta)
        }
        if (wasFocusedInsideRow && nextRow) {
          const field = nextRow.querySelector<HTMLInputElement>('input:checked') ?? nextRow.querySelector('input')
          if (field) field.focus({ preventScroll: true })
        }
      }
    }

    const msgs = [
      dropped.length ? 'Đã bỏ các câu không còn phù hợp và xóa đáp án liên quan.' : '',
      added.length ? `Đã thêm ${added.length} câu phù hợp với lựa chọn mới.` : '',
    ].filter(Boolean)
    renderNotice(msgs.join(' '))
  }

  function renderField(
    id: string,
    pos: number,
    total: number,
    meta: { anchorParent: string | null; isSubBranch: boolean; isContiguous: boolean; isLastChild: boolean },
  ) {
    const q = question(id)
    const hasError = invalidIds.has(id) && !state.answers[id]
    const shortMode = isKleeneShort(q)
    const currentCode = state.answers[id]

    const rowClasses = [
      'q-row',
      shortMode ? 'is-short' : 'is-multi',
      meta.isSubBranch ? 'is-child' : '',
      meta.isLastChild ? 'is-last-child' : '',
      id === activeQuestionId ? 'is-active' : '',
      hasError ? 'is-error' : '',
      newlyAddedIds.has(id) ? 'is-newly-unlocked' : '',
    ].filter(Boolean).join(' ')

    const row = elClass('article', rowClasses)
    row.id = id
    row.dataset.questionPos = `${pos}/${total}`
    row.addEventListener('click', () => {
      if (activeQuestionId !== id) {
        activeQuestionId = id
        syncLiveStatus()
      }
    })

    const marginNum = elClass('div', 'q-margin-num', String(pos).padStart(2, '0'))
    marginNum.setAttribute('aria-hidden', 'true')
    row.append(marginNum)

    if (meta.isContiguous) {
      const elbow = elClass('span', 'q-branch-elbow')
      elbow.setAttribute('aria-hidden', 'true')
      row.append(elbow)
    }

    const badges = elClass(
      'div',
      'question-badges',
      elClass('span', 'q-pos-badge', `Câu ${pos}/${total}`),
      elClass('span', 'q-id-badge', id),
    )
    if (meta.isSubBranch && meta.anchorParent) {
      badges.append(elClass('span', 'q-branch-badge', `↳ Mở nhánh từ ${meta.anchorParent}`))
    }

    const legend = elClass(
      'legend',
      'question-legend',
      badges,
      elClass('span', 'q-title-text', annotateText(q.title)),
    )

    const group = elClass('fieldset', 'q-fieldset', legend)
    const describedBy: string[] = []

    if (shortMode) {
      const side = elClass('div', 'q-side-control')
      const track = elClass('div', 'kleene-switch')
      const idx = q.options.findIndex(o => o.code === currentCode)
      if (idx >= 0) track.dataset.idx = String(idx)
      const plate = elClass('span', 'kleene-plate')
      plate.setAttribute('aria-hidden', 'true')
      track.append(plate)

      for (const { code, label: optLabel } of q.options) {
        const checked = currentCode === code
        const opt = elClass('label', `kleene-opt val-${code}${checked ? ' is-selected' : ''}`)
        opt.append(radio(id, code, checked, () => answer(id, code)))
        if (checked) {
          const glyph = elClass('span', 'kleene-glyph', kleeneGlyph(code))
          glyph.setAttribute('aria-hidden', 'true')
          opt.append(glyph)
        }
        opt.append(elClass('span', 'kleene-label', optLabel))
        track.append(opt)
      }
      side.append(track)
      group.append(side)
    }

    const sub = elClass('div', 'q-sub')
    const helpDetails = details('Cách xác định', el('p', annotateText(q.help)))
    helpDetails.className = 'question-help'
    helpDetails.open = openHelpIds.has(id)
    helpDetails.addEventListener('toggle', () => {
      if (helpDetails.open) openHelpIds.add(id)
      else openHelpIds.delete(id)
    })
    sub.append(helpDetails)

    const hint = context?.focus.includes(id) && context.hints[id as keyof typeof context.hints]
    if (hint) {
      const hintEl = elClass('p', 'question-hint', annotateText(hint))
      hintEl.id = id + '-hint'
      describedBy.push(hintEl.id)
      sub.append(hintEl)
    }

    if (hasError) {
      const errEl = elClass('p', 'field-error', svgIcon('alert', 'icon icon-xs'), el('span', 'Vui lòng chọn một phương án'))
      errEl.id = id + '-err'
      describedBy.push(errEl.id)
      sub.append(errEl)
    }

    if (id === 'S02' && currentCode === 'Y') {
      const urgentEl = createInlineUrgentEl()
      describedBy.push(urgentEl.id)
      sub.append(urgentEl)
    }

    if (describedBy.length) group.setAttribute('aria-describedby', describedBy.join(' '))
    group.append(sub)

    if (!shortMode) {
      const multiWrap = elClass('div', 'q-multi-control')
      const maxLen = Math.max(...q.options.map(o => o.label.length))
      const hasOddUnsure = q.options.length % 2 === 1 && q.options.some(o => o.code === 'U')
      const gridClass = [
        'clause-grid',
        q.options.length === 4 && maxLen <= 14 ? 'is-compact-quad' : '',
        hasOddUnsure ? 'has-unsure-row' : '',
      ].filter(Boolean).join(' ')
      const grid = elClass('div', gridClass)

      const optionGlossaryMap = new Map<string, GlossaryEntry>()

      for (const { code, label: optLabel } of q.options) {
        const checked = currentCode === code
        const box = elClass('span', 'clause-box')
        box.setAttribute('aria-hidden', 'true')
        if (checked) box.append(svgIcon('check', 'icon icon-xs'))
        const optClasses = [
          'clause-opt',
          checked ? 'is-selected' : '',
          hasOddUnsure && code === 'U' ? 'is-unsure-row' : '',
        ].filter(Boolean).join(' ')
        const rowOpt = elClass(
          'label',
          optClasses,
          radio(id, code, checked, () => answer(id, code)),
          box,
          elClass('span', 'clause-text', optLabel),
        )
        grid.append(rowOpt)
        for (const entry of extractGlossaryEntries(optLabel)) {
          if (!optionGlossaryMap.has(entry.id)) optionGlossaryMap.set(entry.id, entry)
        }
      }
      multiWrap.append(grid)

      if (optionGlossaryMap.size > 0) {
        multiWrap.append(
          elClass(
            'div',
            'clause-glossary-bar',
            elClass('span', 'clause-glossary-label', 'Thuật ngữ liên quan:'),
            ...Array.from(optionGlossaryMap.values()).map(entry => createTermChip(entry)),
          ),
        )
      }
      group.append(multiWrap)
    }

    row.append(group)
    return row
  }

  function form(keepPosition = false) {
    viewKind = 'FORM'
    if (step > maxReachedStep) maxReachedStep = step
    const ids = stepQuestionIds(step)
    const totalInStep = ids.length
    const missing = ids.filter(id => !state.answers[id])
    const answeredCount = totalInStep - missing.length
    const allDoneInStep = answeredCount === totalInStep && totalInStep > 0

    if (!activeQuestionId || !ids.includes(activeQuestionId)) {
      activeQuestionId = missing[0] ?? ids[0] ?? ''
    }

    const hierarchy = computeHierarchy(step, ids)
    const visibleSteps = [...new Set(state.visible.map(id => question(id).step))]

    // Left Floating Frameless Swiss Vernier Ruler (.swiss-caliper)
    const caliper = elClass('aside', 'swiss-caliper')
    caliper.setAttribute('aria-label', 'Thước tiến độ từng bước và từng câu hỏi')

    const ratioBadge = elClass('span', allDoneInStep ? 'cal-ratio-badge is-complete' : 'cal-ratio-badge', `${answeredCount} / ${totalInStep}`)
    ratioBadge.id = 'cal-ratio-badge'

    const mobMetaText = elClass('span', 'cal-mobile-meta', `Bước ${step}/7 · ${answeredCount}/${totalInStep} câu`)
    mobMetaText.id = 'cal-mobile-meta'
    const mobStepBtn = elClass(
      'button',
      'cal-mobile-step-btn',
      mobMetaText,
      svgIcon('chevron-down', 'icon icon-xs cal-mobile-chevron'),
    ) as HTMLButtonElement
    mobStepBtn.type = 'button'
    mobStepBtn.id = 'cal-mobile-step-btn'
    mobStepBtn.setAttribute('aria-expanded', 'false')
    mobStepBtn.setAttribute('aria-controls', 'cal-mobile-drawer')

    const calHead = elClass(
      'div',
      'cal-head',
      elClass('span', 'cal-kicker', 'Thước tiến độ'),
      mobStepBtn,
      ratioBadge,
    )

    const mobTrack = elClass('div', 'cal-mobile-track')
    mobTrack.setAttribute('aria-hidden', 'true')
    const mobFill = elClass('div', allDoneInStep ? 'cal-mobile-fill is-step-done' : 'cal-mobile-fill')
    mobFill.id = 'cal-mobile-fill'
    mobFill.style.transform = `scaleX(${(totalInStep ? Math.max(0.04, answeredCount / totalInStep) : 0.04).toFixed(3)})`
    mobTrack.append(mobFill)

    const mobDrawer = elClass('div', 'cal-mobile-drawer')
    mobDrawer.id = 'cal-mobile-drawer'
    mobDrawer.hidden = true
    mobDrawer.setAttribute('role', 'region')
    mobDrawer.setAttribute('aria-label', 'Chuyển nhanh giữa các bước')

    mobStepBtn.onclick = () => {
      const willOpen = mobDrawer.hidden
      mobDrawer.hidden = !willOpen
      mobStepBtn.setAttribute('aria-expanded', String(willOpen))
    }
    mobDrawer.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        mobDrawer.hidden = true
        mobStepBtn.setAttribute('aria-expanded', 'false')
        mobStepBtn.focus()
      }
    })

    const axisWrap = elClass('div', 'cal-axis-wrap')
    const thermTrack = elClass('div', 'cal-therm-track')
    thermTrack.setAttribute('aria-hidden', 'true')
    const targetRatio = Math.min(1, Math.max(0.06, ((step - 1) + (totalInStep ? answeredCount / totalInStep : 0)) / 7))
    const thermFill = elClass('div', allDoneInStep ? 'cal-therm-fill is-step-done' : 'cal-therm-fill')
    thermFill.id = 'cal-therm-fill'
    thermFill.style.transform = `scaleY(${lastThermRatio.toFixed(3)})`
    thermTrack.append(thermFill)
    axisWrap.append(thermTrack)

    for (let sNum = 1; sNum <= 7; sNum++) {
      const s = sNum as Step
      const sIds = stepQuestionIds(s)
      const sAnswered = sIds.filter(id => Boolean(state.answers[id])).length
      const isCurrent = s === step
      const isReachable = sIds.length > 0 && (s <= maxReachedStep || s < step || sAnswered > 0)
      const isDone = sIds.length > 0 && sAnswered === sIds.length && (isCurrent || isReachable)
      const canJumpStep = !isCurrent && isReachable
      const statText = sIds.length > 0 && (isCurrent || isReachable) ? `${sAnswered}/${sIds.length}` : '—'

      const rowCls = [
        'cal-step-row',
        isCurrent ? 'is-current' : '',
        isDone ? 'is-done' : '',
        canJumpStep ? 'is-clickable' : '',
      ].filter(Boolean).join(' ')

      const stepNode = canJumpStep ? elClass('button', rowCls) : elClass('div', rowCls)
      stepNode.dataset.step = String(s)
      if (canJumpStep) {
        ;(stepNode as HTMLButtonElement).type = 'button'
        ;(stepNode as HTMLButtonElement).onclick = () => {
          invalidIds.clear()
          newlyAddedIds.clear()
          step = s
          activeQuestionId = sIds[0] ?? ''
          form()
        }
      }
      const statEl = elClass('span', 'cal-step-stat', statText)
      statEl.id = `cal-step-${s}-stat`
      stepNode.append(
        elClass('span', 'cal-step-num', String(s).padStart(2, '0')),
        elClass('span', 'cal-step-name', STEPS[s - 1]),
        statEl,
      )
      axisWrap.append(stepNode)

      const mobItemCls = [
        'cal-mobile-step-item',
        isCurrent ? 'is-current' : '',
        isDone ? 'is-done' : '',
        canJumpStep ? 'is-clickable' : '',
      ].filter(Boolean).join(' ')
      const mobItem = elClass(
        'button',
        mobItemCls,
        elClass('span', 'cal-step-num', String(s).padStart(2, '0')),
        elClass('span', 'cal-step-name', STEPS[s - 1]),
        elClass('span', 'cal-step-stat', statText),
      ) as HTMLButtonElement
      mobItem.type = 'button'
      mobItem.dataset.mobileStep = String(s)
      if (isCurrent) mobItem.setAttribute('aria-current', 'step')
      mobItem.disabled = !canJumpStep
      if (canJumpStep) {
        mobItem.onclick = () => {
          mobDrawer.hidden = true
          mobStepBtn.setAttribute('aria-expanded', 'false')
          invalidIds.clear()
          newlyAddedIds.clear()
          step = s
          activeQuestionId = sIds[0] ?? ''
          form()
        }
      }
      mobDrawer.append(mobItem)

      if (isCurrent) {
        const qRail = elClass('div', 'cal-q-rail')
        qRail.id = 'cal-q-rail'
        const cursor = elClass('span', 'cal-vernier-cursor')
        cursor.id = 'cal-vernier-cursor'
        cursor.setAttribute('aria-hidden', 'true')
        qRail.append(cursor)

        for (const id of ids) {
          const q = question(id)
          const h = hierarchy.get(id)!
          const pip = pipMeta(id)
          const tickBtn = elClass(
            'button',
            [
              'cal-q-btn',
              h.isSubBranch ? 'is-child' : '',
              id === activeQuestionId ? 'is-active' : '',
              pip.cls,
            ].filter(Boolean).join(' '),
          ) as HTMLButtonElement
          tickBtn.type = 'button'
          tickBtn.dataset.tick = id
          tickBtn.title = `${id} · ${q.title}`
          tickBtn.onclick = () => focusQuestion(id, true)

          const labelSpan = elClass(
            'span',
            'cal-q-label',
            elClass('span', 'cal-q-code', h.isSubBranch ? `↳ ${id}` : id),
            elClass('span', 'cal-q-short', ` · ${q.title}`),
          )
          const pipSpan = elClass('span', 'cal-q-pip', pip.sym)
          pipSpan.setAttribute('aria-hidden', 'true')
          tickBtn.append(labelSpan, pipSpan)
          qRail.append(tickBtn)
        }
        axisWrap.append(qRail)
      }
    }

    const jumpBtn = elClass('button', 'cal-jump-missing') as HTMLButtonElement
    jumpBtn.type = 'button'
    jumpBtn.id = 'cal-jump-btn'
    const calFoot = elClass('div', 'cal-foot', jumpBtn)

    caliper.append(calHead, mobTrack, mobDrawer, axisWrap, calFoot)

    // Right Continuous Swiss Flat Sheet (.swiss-sheet)
    const coordEl = elClass(
      'span',
      'step-coord',
      `BƯỚC ${String(step).padStart(2, '0')} / 07 · ĐÃ TRẢ LỜI ${answeredCount}/${totalInStep} CÂU`,
    )
    coordEl.id = 'sheet-coord'

    const hasKleeneInStep = ids.some(id => isKleeneShort(question(id)))
    const sheetHeaderNodes: HTMLElement[] = [
      elClass(
        'div',
        'sheet-header-meta',
        elClass('span', 'step-flow-pill', svgIcon(flow, 'icon icon-xs'), el('span', flowLabel)),
        coordEl,
      ),
      elClass('h1', 'step-title', `Bước ${step}/7 · ${STEPS[step - 1]}`),
    ]
    if (hasKleeneInStep) {
      sheetHeaderNodes.push(
        elClass(
          'p',
          'step-rule-note',
          annotateText('Chỉ chọn Có khi đủ mọi thành phần, trừ câu ghi “ít nhất một”. Chọn Không nếu chắc chắn thiếu một phần. Chọn Chưa rõ nếu chưa kiểm tra đủ.'),
        ),
      )
    }
    const sheetHeader = elClass('header', 'sheet-header', ...sheetHeaderNodes)

    const valBanner = elClass('div', 'sheet-validation-banner')
    valBanner.id = 'validation-banner'
    valBanner.setAttribute('role', 'status')
    valBanner.setAttribute('aria-live', 'polite')
    const valText = elClass('span', '')
    valText.id = 'validation-text'
    valBanner.append(valText)

    const sheet = elClass('div', 'swiss-sheet', sheetHeader, valBanner)

    if (totalInStep > 8) {
      const groups = groupStepQuestions(step, ids)
      const firstIncompleteKey = groups.find(g => g.ids.some(id => !state.answers[id]))?.key ?? groups[0]?.key
      let posCounter = 0

      for (const grp of groups) {
        const hasInvalid = grp.ids.some(id => invalidIds.has(id) && !state.answers[id])
        const hasActiveJump = grp.ids.includes(activeQuestionId)
        const hasNewlyAdded = grp.ids.some(id => newlyAddedIds.has(id))
        let isOpen: boolean
        if (hasInvalid || hasActiveJump || hasNewlyAdded) {
          isOpen = true
          subgroupOpenState.set(grp.key, true)
        } else if (subgroupOpenState.has(grp.key)) {
          isOpen = subgroupOpenState.get(grp.key)!
        } else {
          isOpen = grp.key === firstIncompleteKey
          subgroupOpenState.set(grp.key, isOpen)
        }

        const grpAnswered = grp.ids.filter(id => Boolean(state.answers[id])).length
        const grpComplete = grp.ids.length > 0 && grpAnswered === grp.ids.length
        const badge = elClass(
          'span',
          grpComplete ? 'scope-group-badge is-complete' : 'scope-group-badge',
          `${grpAnswered}/${grp.ids.length}`,
        )
        badge.dataset.groupBadge = grp.key

        const summaryEl = elClass(
          'summary',
          'sheet-scope-band sheet-accordion-summary',
          elClass('span', 'sheet-accordion-title', grp.title),
          elClass('span', 'sheet-accordion-meta', badge, svgIcon('chevron-down', 'icon chevron')),
        )

        const bodyEl = elClass('div', 'sheet-accordion-body')
        for (const id of grp.ids) {
          posCounter++
          bodyEl.append(renderField(id, posCounter, totalInStep, hierarchy.get(id)!))
        }

        const acc = elClass('details', 'sheet-section-accordion', summaryEl, bodyEl) as HTMLDetailsElement
        acc.dataset.subgroup = grp.key
        acc.open = isOpen
        acc.addEventListener('toggle', () => {
          subgroupOpenState.set(grp.key, acc.open)
        })
        sheet.append(acc)
      }
    } else {
      ids.forEach((id, i) => {
        const { scopeLabel } = question(id)
        if (i === 0 || scopeLabel !== question(ids[i - 1]).scopeLabel) {
          const band = elClass('h2', 'sheet-scope-band', el('span', scopeLabel))
          if (i === 0) {
            const countTag = elClass('span', 'scope-count-tag', `${totalInStep} CÂU TRONG BƯỚC`)
            countTag.id = 'scope-count-label'
            band.append(countTag)
          }
          sheet.append(band)
        }
        sheet.append(renderField(id, i + 1, totalInStep, hierarchy.get(id)!))
      })
    }

    const index = visibleSteps.indexOf(step)
    const leftGroup = elClass('div', 'sheet-footer-group')
    if (index > 0) {
      leftGroup.append(button('Quay lại', () => {
        const curSteps = [...new Set(state.visible.map(id => question(id).step))]
        const curIdx = curSteps.indexOf(step)
        invalidIds.clear()
        newlyAddedIds.clear()
        step = curSteps[Math.max(0, curIdx - 1)]
        activeQuestionId = stepQuestionIds(step)[0] ?? ''
        form()
      }))
    }

    const rightGroup = elClass('div', 'sheet-footer-group')
    if (visibleSteps[index + 1] && state.visible.every(id => state.answers[id])) {
      rightGroup.append(button('Rà soát lại', summary))
    }

    const nextBtn = button('Tiếp tục', () => {
      const curIds = stepQuestionIds(step)
      const curMissing = curIds.filter(id => !state.answers[id])
      const curSteps = [...new Set(state.visible.map(id => question(id).step))]
      const curIdx = curSteps.indexOf(step)
      if (curMissing.length) {
        for (const id of curMissing) invalidIds.add(id)
        newlyAddedIds.clear()
        activeQuestionId = curMissing[0]
        form(true)
        focusQuestion(curMissing[0], true)
      } else if (curSteps[curIdx + 1]) {
        invalidIds.clear()
        newlyAddedIds.clear()
        step = curSteps[curIdx + 1]
        activeQuestionId = stepQuestionIds(step)[0] ?? ''
        form()
      } else {
        invalidIds.clear()
        newlyAddedIds.clear()
        summary()
      }
    }, 'primary')
    nextBtn.id = 'sheet-next-btn'
    rightGroup.append(nextBtn)

    sheet.append(elClass('footer', 'sheet-footer', leftGroup, rightGroup))

    const workbench = elClass('section', 'form-workbench', caliper, sheet)
    show(workbench, keepPosition)
    newlyAddedIds.clear()
    syncHeaderHeight()
    syncLiveStatus(lastThermRatio)

    requestAnimationFrame(() => {
      syncLiveStatus(targetRatio)
    })

    setFormScrollSpy(() => {
      if (viewKind !== 'FORM') return
      const currentIds = stepQuestionIds(step)
      const anchorY = window.innerHeight * 0.34
      let nearestId = activeQuestionId
      let nearestDist = Infinity
      for (const id of currentIds) {
        const node = document.getElementById(id)
        if (!node || node.closest('details.sheet-section-accordion:not([open])')) continue
        const dist = Math.abs(node.getBoundingClientRect().top - anchorY)
        if (dist < nearestDist) {
          nearestDist = dist
          nearestId = id
        }
      }
      if (nearestId && nearestId !== activeQuestionId) {
        activeQuestionId = nearestId
        syncLiveStatus()
      }
    })
  }

  function summary() {
    const problem = issues(state)
    if (problem?.mode === 'INCOMPLETE') return edit(problem.errors[0])
    viewKind = 'SUMMARY'
    const unknown = state.visible.filter(id => state.answers[id] === 'U')

    const body = elClass(
      'section',
      'work-shell',
      elClass(
        'div',
        'step-header-card',
        elClass('div', 'step-header-top', elClass('span', 'step-flow-pill', svgIcon(flow, 'icon icon-xs'), el('span', flowLabel))),
        elClass('h1', 'step-title', 'Rà soát câu trả lời'),
        el('p', `${state.visible.length} câu đã trả lời · ${unknown.length} câu chọn “Chưa rõ”`),
      ),
    )

    if (problem?.mode === 'CONFLICT') {
      for (const conflict of policy.conflicts.filter(c => problem.errors.includes(c.id))) {
        const warning = elClass(
          'article',
          'warning-card',
          el('h2', `${conflict.id} · ${conflict.title}`),
          el('p', annotateText(conflict.message)),
          elClass(
            'div',
            'actions',
            ...conflict.questions.filter(id => state.visible.includes(id)).map(id => button('Sửa ' + id, () => edit(id), 'btn-sm')),
          ),
        )
        body.append(warning)
      }
    }

    STEPS.forEach((title, idx) => {
      const ids = state.visible.filter(id => question(id).step === idx + 1)
      if (!ids.length) return
      const section = details(`${idx + 1} · ${title} (${ids.length} câu)`)
      section.className = 'summary-group'
      for (const id of ids) {
        const row = elClass(
          'div',
          'summary-row',
          el('p', `${id} · ${question(id).title}`),
          el('strong', label(state.answers, id)),
          button('Sửa ' + id, () => edit(id), 'link'),
        )
        if (revisit.has(id)) row.prepend(elClass('span', 'revisit-badge', 'Kiểm tra lại sau khi sửa câu trước'))
        section.append(row)
      }
      section.open = ids.some(id => revisit.has(id))
      body.append(section)
    })

    const viewBtn = button('Xem kết quả', () => {
      const currentAge = age()
      const result = evaluate(state.answers, new Date(), flow, edition, currentAge)
      if (result.mode === 'REPORT') {
        latestReport = result.report
        viewKind = 'REPORT'
        show(results(result.report, edit, current))
      } else {
        blocked(resolveBlockedReason(new Date(), currentAge))
      }
    }, 'primary')
    viewBtn.disabled = !!problem

    const summaryActionNodes: HTMLElement[] = [button('Quay lại', () => form()), viewBtn]
    if (problem) {
      const disabledNote = elClass(
        'p',
        'summary-disabled-note',
        'Cần xử lý mâu thuẫn câu trả lời ở trên trước khi xem kết quả.',
      )
      disabledNote.id = 'summary-disabled-note'
      viewBtn.setAttribute('aria-describedby', disabledNote.id)
      summaryActionNodes.push(disabledNote)
    }

    body.append(elClass('div', 'actions summary-actions', ...summaryActionNodes))
    show(body)
  }

  edit('S01')
}

// Wire global SPA navigation & session return bar
for (const btn of navButtons) {
  btn.onclick = () => {
    const id = btn.dataset.page as InfoPageId | undefined
    if (id) openInfoPage(id)
  }
}

sessionReturnBtn.onclick = () => {
  if (!currentSession) return begin()
  activeInfoPage = null
  activeHomeView = false
  updateNavActive(null)
  updateSessionBar()
  currentSession.resume()
}

brandHomeBtn.onclick = () => {
  if (currentSession) openHome()
  else begin()
}

const boot = Promise.all([ready, pdfReady])
let departed = false
function startPage() {
  departed = false
  void boot.then(() => { if (!departed) begin() })
}
startPage()
window.addEventListener('pagehide', () => { departed = true; clear() })
window.addEventListener('pageshow', e => { if (e.persisted) startPage() })
document.addEventListener('visibilitychange', () => { if (active && !document.hidden) current() })
window.addEventListener('focus', () => { if (active) current() })
