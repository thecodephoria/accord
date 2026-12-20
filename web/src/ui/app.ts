import { allowed, dependencies, edition, gate, guidance, localTime, manifest, policy, ready, sessionMaxAgeMinutes } from '../gate'
import { evaluate } from '../report'
import { change, changeMany, disallowedOptions, issues, label, normalize, question, randomize, startClock } from '../session'
import type { FlowKind, Report, Step } from '../types'
import { renderAboutPage, renderContactPage } from './about-contact'
import { UI_COPY } from './copy'
import { button, details, el, elClass, radio, scrollBehavior, svgIcon, prefersReducedMotion, observeReveal, tagReveal, raf, withViewTransition, type IconName } from './dom'
import { cancelExport, docxReady, pdfReady } from './export'
import { annotateText, closeGlossaryPopover } from './glossary'
import { home, type InfoPageId } from './home'
import { factStrong, pageHero } from './pages/shared'
import { CLOZE_TEMPLATES, getOptionTone, getQuestionDisplayTitle, getQuestionShortLabel } from './question-ui'
import { results, type EditQuestionOptions } from './results'

export interface InfoPageContext {
  inSession: boolean
  returnToSurvey: () => void
  openPage: (pageId: InfoPageId) => void
  goHome: () => void
}

interface PagesModule {
  renderPage: (pageId: InfoPageId, ctx: InfoPageContext) => HTMLElement | null
}

// Plug-in hook for web/src/ui/pages/index.ts
const externalPages = import.meta.glob<PagesModule>('./pages/index.ts', { eager: true })
const customRenderPage = Object.values(externalPages)[0]?.renderPage

const main = document.querySelector<HTMLElement>('main')!
const pageShell = document.querySelector<HTMLElement>('.page-shell')
const notice = document.querySelector<HTMLElement>('#notice')!
const urgent = document.querySelector<HTMLElement>('#urgent')!
const sessionBar = document.querySelector<HTMLElement>('#session-bar')!
const sessionBarText = document.querySelector<HTMLElement>('#session-bar-text')!
const sessionReturnBtn = document.querySelector<HTMLButtonElement>('#session-return')!
const brandHomeBtn = document.querySelector<HTMLButtonElement>('#brand-home')!
const footerHomeBtn = document.querySelector<HTMLButtonElement>('#footer-home')
const navButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-page]'))
const siteHeader = document.querySelector<HTMLElement>('.site-header')
const siteNav = document.querySelector<HTMLElement>('.site-nav')
const siteFooter = document.querySelector<HTMLElement>('.site-footer')
const mobileMenuBtn = document.querySelector<HTMLButtonElement>('#mobile-menu-btn')
let navIndicator: HTMLElement | null = null
if (siteNav) {
  navIndicator = elClass('span', 'nav-indicator')
  navIndicator.setAttribute('aria-hidden', 'true')
  siteNav.classList.add('has-indicator')
  siteNav.append(navIndicator)
}

let mobileNavBackdrop: HTMLElement | null = null
let mobileNavHomeBtn: HTMLButtonElement | null = null
if (siteNav && mobileMenuBtn) {
  mobileNavHomeBtn = elClass('button', 'nav-home-mobile', UI_COPY.footer.homeLink) as HTMLButtonElement
  mobileNavHomeBtn.type = 'button'
  mobileNavHomeBtn.hidden = true
  mobileNavHomeBtn.onclick = () => goHomePreservingSession()
  siteNav.prepend(mobileNavHomeBtn)

  mobileNavBackdrop = elClass('div', 'mobile-nav-backdrop')
  mobileNavBackdrop.setAttribute('aria-hidden', 'true')
  mobileNavBackdrop.hidden = true
  siteHeader?.insertAdjacentElement('afterend', mobileNavBackdrop)
  mobileNavBackdrop.onclick = () => setMobileMenuOpen(false)
}

function setMobileMenuOpen(open: boolean, returnFocus = false, focusFirstItem = false) {
  if (!siteNav || !mobileMenuBtn) return
  siteNav.classList.toggle('is-open', open)
  if (mobileNavHomeBtn) {
    mobileNavHomeBtn.hidden = activeHomeView
  }
  if (mobileNavBackdrop) {
    mobileNavBackdrop.hidden = !open
    mobileNavBackdrop.classList.toggle('is-open', open)
  }
  if (pageShell && 'inert' in pageShell) pageShell.inert = open
  else if ('inert' in main) main.inert = open
  if ('inert' in sessionBar) sessionBar.inert = open
  if (siteFooter && 'inert' in siteFooter) siteFooter.inert = open
  mobileMenuBtn.setAttribute('aria-expanded', String(open))
  mobileMenuBtn.setAttribute('aria-label', open ? 'Đóng trình đơn điều hướng' : 'Mở trình đơn điều hướng')
  const lbl = mobileMenuBtn.querySelector<HTMLElement>('.mobile-menu-label')
  if (lbl) lbl.textContent = open ? 'Đóng' : 'Menu'
  if (open && focusFirstItem) {
    const firstBtn = Array.from(siteNav.querySelectorAll<HTMLButtonElement>('button')).find(b => !b.hidden)
    firstBtn?.focus()
  } else if (!open && returnFocus) {
    mobileMenuBtn.focus()
  }
}

if (mobileMenuBtn && siteNav) {
  mobileMenuBtn.onclick = e => {
    e.stopPropagation()
    const willOpen = !siteNav.classList.contains('is-open')
    setMobileMenuOpen(willOpen, false, willOpen && e.detail === 0)
  }
  document.addEventListener('pointerdown', e => {
    if (!siteNav.classList.contains('is-open')) return
    const target = e.target as Node | null
    if (target && siteHeader?.contains(target)) return
    setMobileMenuOpen(false)
  })
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && siteNav.classList.contains('is-open')) {
      e.preventDefault()
      setMobileMenuOpen(false, true)
    }
  })
}

function syncNavIndicator() {
  if (!siteNav || !navIndicator) return
  if (window.innerWidth > 640 && siteNav.classList.contains('is-open')) {
    setMobileMenuOpen(false)
  }
  if (window.innerWidth <= 960) {
    navIndicator.classList.remove('is-visible')
    return
  }
  const activeBtn = siteNav.querySelector<HTMLButtonElement>('button[aria-current="page"]')
  if (!activeBtn || activeBtn.offsetWidth <= 0 || activeBtn.offsetTop > 8) {
    navIndicator.classList.remove('is-visible')
    return
  }
  const wasVisible = navIndicator.classList.contains('is-visible')
  if (!wasVisible || prefersReducedMotion()) {
    navIndicator.classList.add('is-snapping')
    navIndicator.style.transform = `translateX(${activeBtn.offsetLeft}px) scaleX(${activeBtn.offsetWidth})`
    navIndicator.classList.add('is-visible')
    raf(() => navIndicator?.classList.remove('is-snapping'))
  } else {
    navIndicator.style.transform = `translateX(${activeBtn.offsetLeft}px) scaleX(${activeBtn.offsetWidth})`
  }
}

let lastHeaderH = 0
let lastSessionBarH = -1
function syncStickyMetrics() {
  if (siteHeader) {
    const h = Math.round(siteHeader.getBoundingClientRect().height)
    if (h > 0 && h !== lastHeaderH) {
      lastHeaderH = h
      document.documentElement.style.setProperty('--header-h', `${h}px`)
    }
  }
  const barH = sessionBar && !sessionBar.hidden
    ? Math.round(sessionBar.getBoundingClientRect().height)
    : 0
  if (barH !== lastSessionBarH) {
    lastSessionBarH = barH
    document.documentElement.style.setProperty('--session-bar-h', `${barH}px`)
  }
  syncNavIndicator()
}
syncStickyMetrics()
if (typeof ResizeObserver !== 'undefined') {
  const stickyRo = new ResizeObserver(syncStickyMetrics)
  if (siteHeader) stickyRo.observe(siteHeader)
  if (sessionBar) stickyRo.observe(sessionBar)
} else {
  window.addEventListener('resize', syncStickyMetrics, { passive: true })
}

let formScrollHandler: (() => void) | null = null
function setFormScrollSpy(handler: (() => void) | null) {
  if (formScrollHandler) window.removeEventListener('scroll', formScrollHandler)
  if (handler) {
    let scheduled = false
    formScrollHandler = () => {
      if (scheduled) return
      scheduled = true
      raf(() => {
        scheduled = false
        handler()
      })
    }
    window.addEventListener('scroll', formScrollHandler, { passive: true })
  } else {
    formScrollHandler = null
  }
}

// Track currently open custom cloze dropdown so clicking outside or Escape closes it cleanly.
let activeClozeClose: (() => void) | null = null
function closeActiveCloze() {
  if (activeClozeClose) {
    const fn = activeClozeClose
    activeClozeClose = null
    fn()
  }
}

document.addEventListener('pointerdown', e => {
  if (!activeClozeClose) return
  const target = e.target as HTMLElement | null
  if (target?.closest('.cloze-control')) return
  closeActiveCloze()
})

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && activeClozeClose) {
    e.preventDefault()
    closeActiveCloze()
  }
})

const STEPS = UI_COPY.survey.steps

interface ActiveSession {
  label: () => string
  returnLabel: () => string
  resume: () => void
  reset: () => void
  hasAnswers: () => boolean
}

type ViewMode = 'HOME' | 'INFO' | 'FORM' | 'SUMMARY' | 'REPORT' | 'OUT' | 'BLOCKED'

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
let formShortcutHandler: ((e: KeyboardEvent) => void) | null = null

function clearFormShortcuts() {
  if (!formShortcutHandler) return
  document.removeEventListener('keydown', formShortcutHandler)
  formShortcutHandler = null
}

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
    expiryWarned ? UI_COPY.sessionBar.expiryWarn : '',
  ].filter(Boolean)
  const nextText = parts.join(' ')
  if (nextText) {
    const changed = notice.textContent !== nextText
    notice.textContent = nextText
    if (changed && !prefersReducedMotion()) {
      notice.classList.remove('is-entering')
      raf(() => notice.classList.add('is-entering'))
    }
  } else {
    notice.classList.remove('is-entering')
    notice.replaceChildren()
  }
}

/**
 * Top slim urgent reminder bar:
 * - NEVER shown on Step 1 (S02 displays its full alert inline right beneath S02).
 * - Shown ONLY on Steps 2–7 and Summary when S02=Y.
 * - Hidden on Report (Results renders the dedicated Attention card) and Home/Info.
 */
function syncUrgentVisibility(viewMode: ViewMode, currentStep?: Step) {
  const allowUrgent =
    (viewMode === 'FORM' && (currentStep ?? 1) > 1) ||
    viewMode === 'SUMMARY'
  urgent.hidden = !(allowUrgent && urgent.childElementCount > 0)
}

function updateNavActive(pageId: InfoPageId | null) {
  const normalized = pageId === 'transparency' ? 'about' : pageId
  for (const btn of navButtons) {
    const isCurrent = normalized !== null && btn.dataset.page === normalized
    if (isCurrent) btn.setAttribute('aria-current', 'page')
    else btn.removeAttribute('aria-current')
  }
  if (footerHomeBtn) {
    if (activeHomeView && normalized === null) footerHomeBtn.setAttribute('aria-current', 'page')
    else footerHomeBtn.removeAttribute('aria-current')
  }
  syncNavIndicator()
}

function updateSessionBar() {
  if (currentSession && (activeInfoPage !== null || activeHomeView)) {
    const [stagePart, ...restParts] = currentSession.label().split(' · ')
    const flowPart = restParts.join(' · ')
    const sep1 = elClass('span', 'session-bar-sep', ' · ')
    sep1.setAttribute('aria-hidden', 'true')
    const nodes: HTMLElement[] = [
      elClass('span', 'session-bar-state', UI_COPY.sessionBar.pausedPrefix),
      sep1,
      elClass('span', 'session-bar-stage', stagePart),
    ]
    if (flowPart) {
      const sep2 = elClass('span', 'session-bar-sep', ' · ')
      sep2.setAttribute('aria-hidden', 'true')
      nodes.push(sep2, elClass('span', 'session-bar-flow', flowPart))
    }
    sessionBarText.replaceChildren(...nodes)
    const retSpan = sessionReturnBtn.querySelector<HTMLElement>('span')
    if (retSpan) retSpan.textContent = currentSession.returnLabel()
    sessionBar.hidden = false
  } else {
    if (sessionBar.hidden) return
    sessionBar.hidden = true
  }
  syncStickyMetrics()
}

function clear() {
  setFormScrollSpy(null)
  setBeforeUnload(false)
  clearResetEscape()
  closeActiveCloze()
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
  if (Boolean((manifest as { preview?: boolean }).preview) || (manifest.state !== 'approved' && ['core', 'full'].includes(import.meta.env.MODE) && edition === import.meta.env.MODE)) {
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
        body: 'Kiểm tra mã băm SHA-256 hoặc cấu trúc dữ liệu của gói quy định không khớp khi khởi tạo. Tệp ứng dụng có thể tải thiếu hoặc chưa đồng bộ.',
        recovery: 'Hãy tải lại trang để nạp lại bộ quy định nguyên vẹn.',
      }
    case 'SESSION_EXPIRED':
      return {
        title: 'Phiên làm việc đã hết thời hạn',
        body: `Phiên tự rà soát chỉ giữ trong bộ nhớ tạm tối đa ${sessionMaxAgeMinutes} phút (8 giờ) để bảo vệ quyền riêng tư trên thiết bị.`,
        recovery: 'Hãy tải lại trang để bắt đầu phiên mới.',
      }
    case 'INVALID_SESSION_AGE':
      return {
        title: 'Thời gian phiên không hợp lệ',
        body: 'Bộ đếm thời gian phiên ghi nhận sự thay đổi bất thường (ví dụ đồng hồ thiết bị bị chỉnh lùi khi đang làm khảo sát).',
        recovery: 'Hãy kiểm tra lại đồng hồ thiết bị rồi tải lại trang để bắt đầu lại.',
      }
    case 'BEFORE_VALID_FROM':
      return {
        title: 'Chưa tới mốc hiệu lực phát hành',
        body: 'Ngày trên thiết bị hiện sớm hơn ngày bắt đầu hiệu lực của phiên bản này.',
        recovery: 'Hãy kiểm tra lại ngày giờ trên thiết bị hoặc dùng đúng phiên bản phù hợp thời điểm rà soát.',
      }
    case 'EXPIRED':
      return {
        title: 'Phiên bản này đã hết hạn sử dụng',
        body: 'Gói quy định hiện hành đã qua mốc hiệu lực sử dụng và không còn dùng để đánh giá mới.',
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
        title: 'Phiên bản chưa mở phát hành tại địa chỉ này',
        body: 'Bản chưa ký duyệt hoặc đã thu hồi không được mở cho phát hành công khai.',
        recovery: 'Hãy mở bản phát hành chính thức mới nhất.',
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
      'state-shell',
      elClass(
        'div',
        'state-card',
        el('h1', info.title),
        el('p', info.body),
        el('p', info.recovery),
        codeBadge,
        elClass('div', 'actions', button(UI_COPY.common.reloadBtn, () => location.reload(), 'primary')),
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

function startSurveyFromHome(flow: FlowKind) {
  if (currentSession?.hasAnswers()) {
    const foot = main.querySelector<HTMLElement>('.selector-foot')
    if (foot && !foot.querySelector('.reset-confirm-bar')) {
      const dismissBar = (focusStart = false) => {
        clearResetEscape()
        bar.remove()
        if (focusStart) main.querySelector<HTMLButtonElement>('#start')?.focus()
      }
      const resumeBtn = button(UI_COPY.sessionBar.resumeBtn, () => {
        clearResetEscape()
        currentSession?.resume()
      }, 'btn-sm reset-confirm-cancel')
      const overwriteBtn = button('Bắt đầu lượt mới', () => {
        clearResetEscape()
        const checked = main.querySelector<HTMLInputElement>('input[name="flow"]:checked')?.value as FlowKind | undefined
        survey(checked ?? flow)
      }, 'btn-sm btn-danger reset-confirm-ok')
      const bar = elClass(
        'div',
        'reset-confirm-bar is-entering',
        elClass('span', 'reset-confirm-text', 'Đang có phiên khảo sát tạm dừng. Bắt đầu lượt mới sẽ xóa tiến độ hiện tại.'),
        elClass('div', 'reset-confirm-actions', resumeBtn, overwriteBtn),
      )
      bar.setAttribute('role', 'region')
      bar.setAttribute('aria-label', 'Xác nhận bắt đầu lượt khảo sát mới')
      foot.append(bar)
      resumeBtn.focus()

      clearResetEscape()
      resetEscapeHandler = (e: KeyboardEvent) => {
        if (e.key !== 'Escape' || e.defaultPrevented) return
        e.preventDefault()
        dismissBar(true)
      }
      document.addEventListener('keydown', resetEscapeHandler)
      main.querySelector('#flows')?.addEventListener('change', () => dismissBar(false), { once: true })
      return
    }
  }
  survey(flow)
}

function openHome() {
  if (!current()) return
  setFormScrollSpy(null)
  clearFormShortcuts()
  closeActiveCloze()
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
  const homeView = home(startSurveyFromHome, openInfoPage)
  tagReveal(homeView)
  withViewTransition(() => {
    main.replaceChildren(homeView)
    window.scrollTo(0, 0)
  })
  raf(() => observeReveal(homeView))
  main.focus({ preventScroll: true })
}

function openInfoPage(pageId: InfoPageId) {
  if (!current()) return
  setFormScrollSpy(null)
  clearFormShortcuts()
  closeActiveCloze()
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
  const customPage = customRenderPage ? customRenderPage(pageId, ctx) : null
  if (customPage) {
    pageEl = customPage
  } else if (pageId === 'about' || pageId === 'transparency') {
    pageEl = renderAboutPage(ctx, { openTech: pageId === 'transparency' })
  } else if (pageId === 'contact') {
    const rendered = renderContactPage(ctx)
    cleanupInfoPage = rendered.cleanup
    pageEl = rendered.element
  } else {
    pageEl = renderAboutPage(ctx)
  }
  const supportsVt = typeof (document as Document & { startViewTransition?: unknown }).startViewTransition === 'function'
  if (!supportsVt) pageEl.classList.add('is-view-enter')
  tagReveal(pageEl)
  withViewTransition(() => {
    main.replaceChildren(pageEl)
    window.scrollTo(0, 0)
  })
  raf(() => observeReveal(pageEl))
  main.focus({ preventScroll: true })
}

function begin() {
  clear()
  if (!current()) return
  active = true
  activeHomeView = true
  updateNavActive(null)
  const asOfVn = policy.asOf.split('-').reverse().join('/')
  const versionEl = document.querySelector('#version')
  if (versionEl) {
    versionEl.textContent = `${policy.release} · ${UI_COPY.footer.asOfPrefix} ${asOfVn}`
  }
  const homeView = home(survey, openInfoPage)
  tagReveal(homeView)
  main.append(homeView)
  raf(() => observeReveal(homeView))
  main.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}

function survey(flow: FlowKind) {
  if (!current()) return
  closeActiveCloze()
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
  let step5Phase: 'cloud' | 'ai' = 'cloud'
  let maxReachedStep: Step = 1
  let viewKind: 'FORM' | 'OUT' | 'SUMMARY' | 'REPORT' = 'FORM'
  let outCode: string | null = null
  let latestReport: Report | null = null
  let returnToResults = false
  let returnRuleId: string | null = null
  const invalidIds = new Set<string>()
  const revisit = new Set<string>()
  const openHelpIds = new Set<string>()
  const completedSteps = new Set<Step>()
  let newlyAddedIds = new Set<string>()
  let activeQuestionId = 'S01'
  let lastProgressRatio = 0.05
  let pendingRailTick: HTMLElement | null = null
  let railScrollScheduled = false
  let formRefs: {
    workbench: HTMLElement
    ratioBadge: HTMLElement
    deskFill: HTMLElement
    mobFill: HTMLElement
    mobMeta: HTMLElement
    jumpBtn: HTMLButtonElement
    valBanner: HTMLElement
    valText: HTMLElement
    rail: HTMLElement | null
    returnResultsBtn: HTMLButtonElement | null
    topReturnBtn: HTMLButtonElement | null
    stepStat: HTMLElement | null
    currentStepRow: HTMLElement | null
    mobStepStat: HTMLElement | null
    mobStepRow: HTMLElement | null
    cTab: HTMLElement | null
    aTab: HTMLElement | null
    phaseStat: HTMLElement | null
    rowById: Map<string, HTMLElement>
    tickById: Map<string, HTMLElement>
  } | null = null
  const context = guidance.flows.find(f => f.id === flow)
  const flowLabel = context?.label ?? 'Hoạt động đang xét'

  function hasAnyAnswer() {
    return Object.keys(state.answers).length > 0
  }

  function renderExitActions(actionsEl: HTMLElement) {
    clearResetEscape()
    const exitBtn = button(UI_COPY.survey.restartBtn, () => {
      if (!hasAnyAnswer()) {
        begin()
        return
      }
      showResetConfirm(actionsEl)
    }, 'btn-ghost btn-reset-flow')
    const nodes: HTMLElement[] = [exitBtn]
    if (import.meta.env.DEV && viewKind === 'FORM') {
      const randomBtn = button(UI_COPY.survey.randomResultBtn, () => {
        state = randomize(edition)
        invalidIds.clear()
        revisit.clear()
        newlyAddedIds.clear()
        const allSteps = [...new Set(state.visible.map(id => question(id).step))]
        maxReachedStep = allSteps[allSteps.length - 1] ?? 1
        setBeforeUnload(true)
        syncTopUrgentReminder()
        enterDirection = 'next'
        openReport()
      }, 'btn-sm btn-dev-util')
      randomBtn.id = 'sheet-random-btn'
      nodes.push(randomBtn)
    }
    actionsEl.replaceChildren(...nodes)
  }

  function showResetConfirm(actionsEl: HTMLElement) {
    clearResetEscape()
    const cancelBtn = button(UI_COPY.survey.resetCancel, () => {
      renderExitActions(actionsEl)
      actionsEl.querySelector<HTMLButtonElement>('.btn-reset-flow')?.focus()
    }, 'btn-sm reset-confirm-cancel')
    const confirmBtn = button(UI_COPY.survey.resetConfirmOk, () => {
      clearResetEscape()
      begin()
    }, 'btn-sm btn-danger reset-confirm-ok')
    const bar = elClass(
      'div',
      'reset-confirm-bar is-entering',
      elClass('span', 'reset-confirm-text', UI_COPY.survey.resetConfirmText),
      elClass('div', 'reset-confirm-actions', cancelBtn, confirmBtn),
    )
    bar.setAttribute('role', 'region')
    bar.setAttribute('aria-label', UI_COPY.survey.resetConfirmOk)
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
      const ids = renderedStepIds()
      const answered = ids.filter(id => Boolean(state.answers[id])).length
      return `Bước ${stepDisplayCode()}/7 (${answered}/${ids.length} câu) · ${flowLabel}`
    },
    returnLabel: () => {
      if (viewKind === 'REPORT') return UI_COPY.sessionBar.resumeResultBtn
      if (viewKind === 'SUMMARY') return UI_COPY.sessionBar.resumeSummaryBtn
      return UI_COPY.sessionBar.resumeBtn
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
    hasAnswers: hasAnyAnswer,
  }

  let enterDirection: 'next' | 'prev' | 'none' = 'none'

  function show(body: HTMLElement, keepPosition = false) {
    if (!current()) return
    if (viewKind !== 'FORM') {
      setFormScrollSpy(null)
      clearFormShortcuts()
    }
    closeActiveCloze()
    closeGlossaryPopover()
    clearResetEscape()
    activeInfoPage = null
    activeHomeView = false
    updateNavActive(null)
    updateSessionBar()
    syncUrgentVisibility(viewKind, step)
    renderNotice()
    if (!keepPosition) {
      const sheetTarget = viewKind === 'FORM' && enterDirection !== 'none'
        ? body.querySelector<HTMLElement>('.survey-sheet')
        : null
      const animTarget = sheetTarget ?? body
      if (enterDirection === 'next') animTarget.classList.add('is-view-enter-next')
      else if (enterDirection === 'prev') animTarget.classList.add('is-view-enter-prev')
      else animTarget.classList.add('is-view-enter')
      enterDirection = 'none'
    }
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
    if (step === 5 && isStep5Split()) {
      const targetPhase: 'cloud' | 'ai' = id.startsWith('C') ? 'cloud' : 'ai'
      if (targetPhase !== step5Phase) {
        step5Phase = targetPhase
        activeQuestionId = id
        form()
      }
    }
    activeQuestionId = id
    syncLiveStatus()
    const group = document.getElementById(id)
    if (!group) return
    const trigger = group.querySelector<HTMLElement>('.cloze-trigger')
    const field = trigger ?? group.querySelector<HTMLInputElement>('input:checked') ?? group.querySelector('input')
    if (field) field.focus({ preventScroll: true })
    group.scrollIntoView({ block: 'center', behavior: smooth ? scrollBehavior() : 'auto' })
  }

  function edit(id: string, opts?: EditQuestionOptions) {
    if (!current()) return
    cancelExport()
    latestReport = null
    if (opts?.fromResults) {
      returnToResults = true
      returnRuleId = opts.returnRuleId ?? null
    } else if (viewKind !== 'FORM') {
      returnToResults = false
      returnRuleId = null
    }
    step = question(id).step
    if (step === 5) step5Phase = id.startsWith('C') ? 'cloud' : 'ai'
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

  function stepQuestionIds(stepNum: Step) {
    return state.visible.filter(id => question(id).step === stepNum)
  }

  function isStep5Split() {
    if (step !== 5) return false
    const ids = stepQuestionIds(5)
    return ids.some(id => id.startsWith('C')) && ids.some(id => !id.startsWith('C'))
  }

  function stepDisplayCode(): string {
    return step === 5 && isStep5Split() ? (step5Phase === 'cloud' ? '5a' : '5b') : String(step)
  }

  function renderedStepIds() {
    const ids = stepQuestionIds(step)
    if (!isStep5Split()) return ids
    return step5Phase === 'cloud'
      ? ids.filter(id => id.startsWith('C'))
      : ids.filter(id => !id.startsWith('C'))
  }

  function groupStepQuestions(stepNum: Step, ids: string[]) {
    const groups: { key: string; title: string; icon?: IconName; ids: string[] }[] = []
    if (stepNum === 3) {
      const identitySet = new Set(['P01', 'P02', 'P03', 'P04', 'P05', 'P06'])
      const g1 = ids.filter(id => identitySet.has(id))
      const g2 = ids.filter(id => !identitySet.has(id))
      if (g1.length) groups.push({ key: 'step3-identity', title: 'Nhận diện, vai trò và bảo vệ dữ liệu cá nhân', icon: 'ACCOUNT', ids: g1 })
      if (g2.length) groups.push({ key: 'step3-consent', title: 'Thu thập, đồng ý và chuyển giao dữ liệu', icon: 'shield', ids: g2 })
      return groups
    }
    if (stepNum === 5) {
      const aiDataSet = new Set(['A01', 'A02', 'A03', 'A04', 'A13', 'A14'])
      const gCloud = ids.filter(id => id.startsWith('C'))
      const gAiData = ids.filter(id => aiDataSet.has(id))
      const gAiLaw = ids.filter(id => !id.startsWith('C') && !aiDataSet.has(id))
      if (gCloud.length) groups.push({ key: 'step5-cloud', title: 'Dịch vụ đám mây', icon: 'cloud', ids: gCloud })
      if (gAiData.length) groups.push({ key: 'step5-ai-data', title: 'Xử lý dữ liệu cá nhân bằng AI', icon: 'sparkle', ids: gAiData })
      if (gAiLaw.length) groups.push({ key: 'step5-ai-law', title: 'Phân loại và thông báo hệ thống AI', icon: 'scale', ids: gAiLaw })
      return groups
    }
    if (stepNum === 7) {
      const gNet = ids.filter(id => id.startsWith('N'))
      const gSys = ids.filter(id => !id.startsWith('N'))
      if (gNet.length) groups.push({ key: 'step7-network', title: 'Dịch vụ trực tuyến tại Việt Nam', icon: 'globe', ids: gNet })
      if (gSys.length) groups.push({ key: 'step7-system', title: 'Hệ thống thông tin tại Việt Nam', icon: 'server', ids: gSys })
      return groups
    }
    return [{ key: `step${stepNum}-all`, title: '', ids }]
  }

  function computeHierarchy(stepNum: Step, ids: string[]) {
    const posById = new Map(ids.map((id, i) => [id, i]))
    const rows = ids.map(id => {
      const q = question(id)
      const subParents = [...dependencies[q.when]]
        .filter(pid => {
          const pq = question(pid)
          return pq.step === stepNum && !(pid.endsWith('01') && pq.options.length === 3)
        })
        .sort((a, b) => (posById.get(a) ?? 999) - (posById.get(b) ?? 999))
      return { id, isSubBranch: subParents.length > 0 }
    })
    return new Map(rows.map(r => [r.id, r]))
  }

  function pipToneClass(id: string) {
    if (invalidIds.has(id) && !state.answers[id]) return 'is-missing'
    const val = state.answers[id]
    if (!val) return ''
    return `tone-${getOptionTone(id, val)}`
  }

  function createInlineUrgentEl() {
    const incident = policy.rules.find(r => r.id === 'SC01')
    const box = elClass(
      'div',
      'q-inline-urgent is-entering',
      elClass(
        'div',
        'q-inline-urgent-head',
        svgIcon('alert', 'icon'),
        el('strong', UI_COPY.survey.urgentInlineTitle),
      ),
      elClass('p', 'q-inline-urgent-body', UI_COPY.survey.urgentInlineBody),
      ...(incident
        ? [details('Xem chi tiết hướng dẫn xử lý sự cố', el('p', annotateText(incident.action)), el('p', annotateText(incident.note)))]
        : []),
    )
    box.id = 'S02-urgent'
    box.setAttribute('role', 'status')
    return box
  }

  function syncTopUrgentReminder() {
    if (state.answers.S02 === 'Y') {
      if (!urgent.childElementCount) {
        const incident = policy.rules.find(r => r.id === 'SC01')
        const guide = incident
          ? details(UI_COPY.survey.urgentReminderToggle, el('p', annotateText(incident.action)), el('p', annotateText(incident.note)))
          : el('span', '')
        guide.className = 'urgent-reminder-details'
        urgent.append(
          elClass(
            'div',
            'urgent-reminder-bar',
            elClass('span', 'urgent-reminder-lead', svgIcon('alert', 'icon icon-xs'), el('span', UI_COPY.survey.urgentReminderText)),
            guide,
          ),
        )
      }
    } else {
      urgent.replaceChildren()
    }
    syncUrgentVisibility(viewKind, step)
  }

  function syncLiveStatus(overrideRatio?: number) {
    if (viewKind !== 'FORM' || !formRefs) return
    const refs = formRefs

    const ids = stepQuestionIds(step)
    const totalInStep = ids.length
    const missing = ids.filter(id => !state.answers[id])
    const answeredCount = totalInStep - missing.length
    const allDone = answeredCount === totalInStep && totalInStep > 0

    if (!activeQuestionId || !ids.includes(activeQuestionId)) {
      activeQuestionId = missing[0] ?? ids[0] ?? ''
    }

    const computedRatio = Math.min(1, Math.max(0.05, ((step - 1) + (totalInStep ? answeredCount / totalInStep : 0)) / 7))
    const ratio = overrideRatio ?? computedRatio
    lastProgressRatio = ratio

    refs.ratioBadge.textContent = `Bước ${stepDisplayCode()} / 7`
    if (refs.stepStat) refs.stepStat.textContent = `${answeredCount}/${totalInStep}`

    const wasStepDone = completedSteps.has(step)
    if (allDone) completedSteps.add(step)
    else completedSteps.delete(step)
    const justCompletedStep = !wasStepDone && allDone

    if (refs.currentStepRow) {
      refs.currentStepRow.classList.toggle('is-done', allDone)
      if (justCompletedStep && !prefersReducedMotion()) {
        refs.currentStepRow.classList.remove('is-just-completed')
        raf(() => refs.currentStepRow?.classList.add('is-just-completed'))
      } else if (!allDone) {
        refs.currentStepRow.classList.remove('is-just-completed')
      }
    }

    if (refs.mobStepStat) refs.mobStepStat.textContent = `${answeredCount}/${totalInStep}`
    if (refs.mobStepRow) refs.mobStepRow.classList.toggle('is-done', allDone)

    if (step === 5 && (refs.cTab || refs.aTab)) {
      const cIds = ids.filter(id => id.startsWith('C'))
      const aIds = ids.filter(id => !id.startsWith('C'))
      const cDone = cIds.filter(id => Boolean(state.answers[id])).length
      const aDone = aIds.filter(id => Boolean(state.answers[id])).length
      if (refs.cTab) {
        refs.cTab.classList.toggle('is-done', cIds.length > 0 && cDone === cIds.length)
        const st = refs.cTab.querySelector<HTMLElement>('.step5-subtab-stat')
        if (st) st.textContent = `${cDone}/${cIds.length}`
      }
      if (refs.aTab) {
        refs.aTab.classList.toggle('is-done', aIds.length > 0 && aDone === aIds.length)
        const st = refs.aTab.querySelector<HTMLElement>('.step5-subtab-stat')
        if (st) st.textContent = `${aDone}/${aIds.length}`
      }
    }

    refs.deskFill.style.transform = `scaleX(${ratio.toFixed(3)})`
    refs.deskFill.classList.toggle('is-complete', allDone)

    const phaseIds = renderedStepIds()
    const phaseTotal = phaseIds.length
    const phaseAnswered = phaseIds.filter(id => Boolean(state.answers[id])).length
    const phaseAllDone = phaseTotal > 0 && phaseAnswered === phaseTotal

    if (refs.phaseStat) refs.phaseStat.textContent = `${phaseAnswered}/${phaseTotal}`
    refs.mobMeta.textContent = `Bước ${stepDisplayCode()}/7 · ${phaseAnswered}/${phaseTotal} câu`
    refs.mobFill.style.transform = `scaleX(${ratio.toFixed(3)})`
    refs.mobFill.classList.toggle('is-complete', phaseAllDone)

    const rail = refs.rail
    let activeTickToScroll: HTMLElement | null = null
    ids.forEach(id => {
      const isActive = id === activeQuestionId
      const row = refs.rowById.get(id)
      if (row) row.classList.toggle('is-active', isActive)

      const tick = refs.tickById.get(id) ?? null
      if (tick) {
        tick.classList.toggle('is-active', isActive)
        const cls = pipToneClass(id)
        tick.classList.remove('is-missing', 'tone-positive', 'tone-gap', 'tone-danger', 'tone-caution', 'tone-unknown', 'tone-neutral')
        if (cls) tick.classList.add(cls)
        if (isActive && rail) activeTickToScroll = tick
      }
    })
    if (activeTickToScroll && rail) {
      pendingRailTick = activeTickToScroll
      if (!railScrollScheduled) {
        railScrollScheduled = true
        raf(() => {
          railScrollScheduled = false
          const tick = pendingRailTick
          const targetRail = formRefs?.rail
          if (!tick || !targetRail || !targetRail.isConnected) return
          if (targetRail.scrollHeight > targetRail.clientHeight) {
            const tickTop = tick.offsetTop - targetRail.offsetTop
            const tickBottom = tickTop + tick.offsetHeight
            if (tickTop < targetRail.scrollTop) targetRail.scrollTop = Math.max(0, tickTop - 8)
            else if (tickBottom > targetRail.scrollTop + targetRail.clientHeight) targetRail.scrollTop = tickBottom - targetRail.clientHeight + 8
          }
        })
      }
    }

    const jumpBtn = refs.jumpBtn
    const visibleIds = phaseIds
    const visibleMissing = visibleIds.filter(id => !state.answers[id])
    const wasReady = jumpBtn.classList.contains('is-ready')
    const isReadyNow = visibleMissing.length === 0
    jumpBtn.classList.toggle('is-ready', isReadyNow)
    if ((justCompletedStep || (!wasReady && isReadyNow)) && isReadyNow && !prefersReducedMotion()) {
      jumpBtn.classList.remove('is-just-ready')
      raf(() => jumpBtn.classList.add('is-just-ready'))
    } else if (!isReadyNow) {
      jumpBtn.classList.remove('is-just-ready')
    }
    if (visibleMissing.length) {
      const missingPos = visibleIds.indexOf(visibleMissing[0]) + 1
      jumpBtn.textContent = UI_COPY.survey.jumpMissing(missingPos)
      jumpBtn.onclick = () => focusQuestion(visibleMissing[0], true)
    } else if (returnToResults) {
      const missingAll = state.visible.filter(id => !state.answers[id])
      jumpBtn.textContent = missingAll.length
        ? UI_COPY.survey.fillNewQuestionsBtn(missingAll.length)
        : UI_COPY.survey.updateAndReturnBtn
      jumpBtn.onclick = () => {
        refs.returnResultsBtn?.click()
      }
    } else if (isStep5Split() && step5Phase === 'cloud') {
      jumpBtn.textContent = UI_COPY.survey.jumpNextToAi
      jumpBtn.onclick = () => {
        refs.workbench.querySelector<HTMLButtonElement>('#sheet-next-btn')?.click()
      }
    } else {
      jumpBtn.textContent = UI_COPY.survey.jumpReady
      jumpBtn.onclick = () => {
        refs.workbench.querySelector<HTMLButtonElement>('#sheet-next-btn')?.click()
      }
    }

    const remainingInvalid = visibleIds.filter(id => invalidIds.has(id) && !state.answers[id])
    if (remainingInvalid.length) {
      refs.valBanner.classList.add('is-visible')
      refs.valText.textContent = UI_COPY.survey.missingBanner(remainingInvalid.length)
    } else {
      refs.valBanner.classList.remove('is-visible')
      refs.valText.textContent = ''
    }

    if (refs.returnResultsBtn || refs.topReturnBtn) {
      const missingAll = state.visible.filter(id => !state.answers[id])
      const labelText = missingAll.length
        ? UI_COPY.survey.fillNewQuestionsBtn(missingAll.length)
        : UI_COPY.survey.updateAndReturnBtn
      if (refs.returnResultsBtn) refs.returnResultsBtn.textContent = labelText
      if (refs.topReturnBtn) refs.topReturnBtn.textContent = labelText
    }

    updateSessionBar()
  }

  function syncQuestionSelectionInPlace(id: string, code: string) {
    const row = document.getElementById(id)
    if (!row) return false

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
      const slot = row.querySelector<HTMLElement>('.q-urgent-slot')
      const existingUrgent = document.getElementById('S02-urgent')
      if (code === 'Y' && slot && !existingUrgent) {
        slot.append(createInlineUrgentEl())
      } else if (code !== 'Y' && existingUrgent) {
        existingUrgent.remove()
      }
    }

    const clozeSpec = CLOZE_TEMPLATES[id]
    if (clozeSpec) {
      const trigger = row.querySelector<HTMLButtonElement>('.cloze-trigger')
      const menu = row.querySelector<HTMLElement>('.cloze-menu')
      if (!trigger || !menu) return false
      const tone = getOptionTone(id, code)
      trigger.dataset.tone = tone
      trigger.classList.add('is-selected')
      const valSpan = trigger.querySelector<HTMLElement>('.cloze-trigger-val')
      if (valSpan) {
        valSpan.textContent = clozeSpec.labels[code] ?? code
        if (!prefersReducedMotion()) {
          trigger.classList.remove('is-just-picked')
          raf(() => trigger.classList.add('is-just-picked'))
        }
      }
      row.querySelectorAll<HTMLInputElement>(`input[name="${id}"]`).forEach(input => {
        input.checked = input.value === code
      })
      menu.querySelectorAll<HTMLElement>('.cloze-opt').forEach(opt => {
        const selected = opt.dataset.code === code
        opt.classList.toggle('is-selected', selected)
        opt.setAttribute('aria-selected', String(selected))
      })
      return true
    }

    const segGroup = row.querySelector<HTMLElement>('.seg-group')
    if (segGroup) {
      segGroup.querySelectorAll<HTMLElement>('.seg-opt').forEach(lbl => {
        const input = lbl.querySelector<HTMLInputElement>('input')
        if (!input) return
        const selected = input.value === code
        input.checked = selected
        lbl.classList.toggle('is-selected', selected)
      })
      syncSegThumb(segGroup)
      return true
    }

    const optGrid = row.querySelector<HTMLElement>('.opt-grid')
    if (!optGrid) return false
    optGrid.querySelectorAll<HTMLElement>('.opt-card').forEach(lbl => {
      const input = lbl.querySelector<HTMLInputElement>('input')
      if (!input) return
      const selected = input.value === code
      input.checked = selected
      lbl.classList.toggle('is-selected', selected)
    })
    return true
  }

  function renderOutOfScope(code: string) {
    viewKind = 'OUT'
    outCode = code
    const card = elClass(
      'section',
      'state-shell',
      elClass(
        'div',
        'state-card',
        el('h1', code === 'N' ? UI_COPY.survey.outOfScopeTitleN : UI_COPY.survey.outOfScopeTitleU),
        el('p', annotateText(question('S01').help)),
        el('p', UI_COPY.survey.outOfScopeBody),
        elClass(
          'div',
          'actions',
          button(UI_COPY.survey.outOfScopeEditBtn, () => {
            state = normalize({})
            setBeforeUnload(false)
            edit('S01')
          }, 'primary'),
        ),
      ),
    )
    show(card)
  }

  function unlockCloudAndSelect(id: string, code: string) {
    if (!current()) return
    closeActiveCloze()
    invalidIds.clear()
    latestReport = null
    const prevVisible = new Set(state.visible)
    const { next, dropped, affected } = changeMany(state, { C01: 'Y', [id]: code })
    state = next
    setBeforeUnload(hasAnyAnswer())
    revisit.delete('C01')
    revisit.delete(id)
    for (const key of dropped) {
      revisit.delete(key)
      invalidIds.delete(key)
    }
    for (const key of affected) revisit.add(key)

    const addedCloud = next.visible.filter(key => question(key).step === 5 && !prevVisible.has(key) && !next.answers[key])
    const firstCloudMissing = addedCloud[0] ?? next.visible.find(key => question(key).step === 5 && !next.answers[key]) ?? 'C01'
    newlyAddedIds = new Set(addedCloud)
    enterDirection = 'prev'
    step = 5
    activeQuestionId = firstCloudMissing
    viewKind = 'FORM'
    syncTopUrgentReminder()
    syncUrgentVisibility(viewKind, step)
    form()
    focusQuestion(firstCloudMissing, false)
    renderNotice(UI_COPY.survey.switchedToCloudNotice)
  }

  function answer(id: string, code: string) {
    if (!current()) return
    closeActiveCloze()
    const needsAnchor = id === 'S02' || invalidIds.has(id)
    invalidIds.delete(id)
    latestReport = null
    const prevStepIds = renderedStepIds()
    const wasAllVisibleAnswered = state.visible.every(key => Boolean(state.answers[key]))

    const { next, dropped, cleared, affected } = change(state, id, code)
    const added = next.visible.filter(key => !state.visible.includes(key))
    state = next
    setBeforeUnload(hasAnyAnswer())
    revisit.delete(id)
    for (const key of [...dropped, ...cleared]) {
      revisit.delete(key)
      invalidIds.delete(key)
    }
    for (const key of affected) revisit.add(key)

    syncTopUrgentReminder()

    if (id === 'S01' && code !== 'Y') {
      renderOutOfScope(code)
    } else {
      viewKind = 'FORM'
      syncUrgentVisibility(viewKind, step)
      activeQuestionId = id
      const nextStepIds = renderedStepIds()
      const isAllVisibleAnsweredNow = state.visible.every(key => Boolean(state.answers[key]))
      const sameStepShape = prevStepIds.join(',') === nextStepIds.join(',') &&
        wasAllVisibleAnswered === isAllVisibleAnsweredNow &&
        cleared.length === 0

      const prevRowTop = (!sameStepShape || needsAnchor)
        ? (document.getElementById(id)?.getBoundingClientRect().top ?? null)
        : null

      if (sameStepShape && syncQuestionSelectionInPlace(id, code)) {
        syncLiveStatus()
        if (!prefersReducedMotion()) {
          const tickDot = formRefs?.tickById.get(id)?.querySelector<HTMLElement>('.cal-q-dot')
          if (tickDot) {
            tickDot.classList.remove('is-just-answered')
            raf(() => tickDot.classList.add('is-just-answered'))
          }
        }
        if (needsAnchor && prevRowTop !== null) {
          const nextRow = document.getElementById(id)
          if (nextRow) {
            const delta = nextRow.getBoundingClientRect().top - prevRowTop
            if (Math.abs(delta) > 1) window.scrollBy(0, delta)
          }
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
          const focusTarget = nextRow.querySelector<HTMLElement>('.cloze-trigger')
            ?? nextRow.querySelector<HTMLInputElement>('input:checked')
            ?? nextRow.querySelector<HTMLInputElement>('input')
          if (focusTarget) focusTarget.focus({ preventScroll: true })
        }
      }
    }

    const addedInStep = renderedStepIds().filter(key => !prevStepIds.includes(key)).length
    const msgs = [
      dropped.length ? UI_COPY.survey.branchDroppedMsg : '',
      cleared.length ? UI_COPY.survey.clearedOptionMsg : '',
      added.length ? UI_COPY.survey.branchAddedMsg(added.length, addedInStep) : '',
    ].filter(Boolean)
    renderNotice(msgs.join(' '))
  }

  function syncSegThumb(segGroup: HTMLElement) {
    const opts = Array.from(segGroup.querySelectorAll<HTMLElement>('.seg-opt'))
    const idx = opts.findIndex(o => o.classList.contains('is-selected'))
    let thumb = segGroup.querySelector<HTMLElement>('.seg-thumb')
    if (idx < 0 || !opts.length) {
      segGroup.classList.remove('has-thumb')
      thumb?.remove()
      return
    }
    const tone = (opts[idx].dataset.tone as string) || 'neutral'
    const xTransform = `translateX(${idx * 100}%)`
    if (!thumb) {
      thumb = elClass('span', 'seg-thumb')
      thumb.setAttribute('aria-hidden', 'true')
      thumb.dataset.tone = tone
      thumb.style.transform = xTransform
      if (prefersReducedMotion()) thumb.style.transition = 'none'
      segGroup.classList.add('has-thumb')
      segGroup.prepend(thumb)
      return
    }
    segGroup.classList.add('has-thumb')
    thumb.dataset.tone = tone
    thumb.style.transform = xTransform
    if (prefersReducedMotion()) thumb.style.transition = 'none'
  }

  function renderClozeControl(id: string, q: ReturnType<typeof question>, currentCode: string | undefined) {
    const spec = CLOZE_TEMPLATES[id]!
    const orderedCodes = spec.order ?? q.options.map(o => o.code)
    const activeTone = currentCode ? getOptionTone(id, currentCode) : 'empty'
    const menuId = `${id}-menu`

    const sentenceId = `${id}-sentence`
    const triggerVal = elClass('span', 'cloze-trigger-val', currentCode ? (spec.labels[currentCode] ?? currentCode) : spec.placeholder)
    const trigger = elClass(
      'button',
      currentCode ? 'cloze-trigger is-selected' : 'cloze-trigger',
      triggerVal,
      svgIcon('chevron-down', 'icon icon-xs cloze-chevron'),
    ) as HTMLButtonElement
    trigger.type = 'button'
    trigger.dataset.tone = activeTone
    trigger.setAttribute('aria-haspopup', 'listbox')
    trigger.setAttribute('aria-expanded', 'false')
    trigger.setAttribute('aria-controls', menuId)
    trigger.setAttribute('aria-labelledby', sentenceId)

    const menu = elClass('div', 'cloze-menu')
    menu.id = menuId
    menu.setAttribute('role', 'listbox')
    menu.setAttribute('aria-labelledby', sentenceId)
    menu.hidden = true

    const optNodes: { code: string; node: HTMLElement }[] = []
    const hiddenInputs: HTMLInputElement[] = []

    const closeMenu = (returnFocus = false) => {
      menu.hidden = true
      menu.classList.remove('is-upward', 'is-align-right')
      trigger.setAttribute('aria-expanded', 'false')
      trigger.classList.remove('is-open')
      trigger.closest('.q-row')?.classList.remove('has-open-menu')
      if (returnFocus) trigger.focus()
    }

    const openMenu = () => {
      closeActiveCloze()
      menu.hidden = false
      const spaceBelow = window.innerHeight - trigger.getBoundingClientRect().bottom
      menu.classList.toggle('is-upward', spaceBelow < 180)
      const sheetRight = trigger.closest('.survey-sheet')?.getBoundingClientRect().right ?? window.innerWidth - 16
      menu.classList.toggle('is-align-right', menu.getBoundingClientRect().right > sheetRight - 8)
      trigger.setAttribute('aria-expanded', 'true')
      trigger.classList.add('is-open')
      trigger.closest('.q-row')?.classList.add('has-open-menu')
      activeClozeClose = () => closeMenu(false)
    }

    for (const code of orderedCodes) {
      const optDef = q.options.find(o => o.code === code)
      if (!optDef) continue
      const checked = currentCode === code
      const optTone = getOptionTone(id, code)
      const optLabel = spec.labels[code] ?? optDef.label

      // Hidden native radio sibling preserves form semantics and test selectors without violating ARIA option descendants.
      const input = radio(id, code, checked, () => {
        closeMenu(false)
        answer(id, code)
      })
      input.className = 'sr-only'
      input.tabIndex = -1
      input.setAttribute('aria-hidden', 'true')
      hiddenInputs.push(input)

      const checkEl = elClass('span', 'cloze-opt-check', svgIcon('check', 'icon icon-xs'))
      checkEl.setAttribute('aria-hidden', 'true')

      const item = elClass(
        'button',
        checked ? 'cloze-opt is-selected' : 'cloze-opt',
        elClass('span', 'cloze-opt-label', optLabel),
        checkEl,
      ) as HTMLButtonElement
      item.type = 'button'
      item.setAttribute('role', 'option')
      item.setAttribute('aria-selected', String(checked))
      item.dataset.code = code
      item.dataset.tone = optTone
      item.tabIndex = -1

      item.onclick = e => {
        e.stopPropagation()
        input.checked = true
        closeMenu(false)
        answer(id, code)
      }

      item.addEventListener('keydown', e => {
        const idx = optNodes.findIndex(o => o.code === code)
        if (e.key === 'ArrowDown') {
          e.preventDefault()
          optNodes[(idx + 1) % optNodes.length]?.node.focus()
        } else if (e.key === 'ArrowUp') {
          e.preventDefault()
          optNodes[(idx - 1 + optNodes.length) % optNodes.length]?.node.focus()
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          input.checked = true
          closeMenu(true)
          answer(id, code)
        } else if (e.key === 'Home') {
          e.preventDefault()
          optNodes[0]?.node.focus()
        } else if (e.key === 'End') {
          e.preventDefault()
          optNodes[optNodes.length - 1]?.node.focus()
        } else if (e.key === 'Tab') {
          closeMenu(false)
        } else if (e.key === 'Escape') {
          e.preventDefault()
          closeMenu(true)
        }
      })

      optNodes.push({ code, node: item })
      menu.append(item)
    }

    trigger.onclick = e => {
      e.stopPropagation()
      if (menu.hidden) openMenu()
      else closeMenu(false)
    }
    trigger.onkeydown = e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        if (menu.hidden) openMenu()
        const target = optNodes.find(o => o.code === currentCode)?.node ?? optNodes[0]?.node
        target?.focus()
      }
    }

    const control = elClass('span', 'cloze-control', ...hiddenInputs, trigger, menu)
    const sentence = elClass(
      'div',
      'cloze-sentence',
      elClass('span', 'cloze-text', annotateText(spec.before)),
      control,
      elClass('span', 'cloze-text', annotateText(spec.after)),
    )
    sentence.id = sentenceId
    return sentence
  }

  function renderField(id: string, pos: number, total: number, isSubBranch: boolean) {
    const q = question(id)
    const hasError = invalidIds.has(id) && !state.answers[id]
    const currentCode = state.answers[id]
    const hasCloze = Boolean(CLOZE_TEMPLATES[id])
    const shortMode = !hasCloze && isKleeneShort(q)

    const rowClasses = [
      'q-row',
      hasCloze ? 'is-cloze' : shortMode ? 'is-seg' : 'is-multi',
      isSubBranch ? 'is-branch' : '',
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

    const metaRow = elClass('div', 'q-meta', elClass('span', 'q-pos-badge', `Câu ${pos}/${total}`))
    if (isSubBranch) {
      metaRow.append(elClass('span', 'q-branch-tag', UI_COPY.survey.branchTag))
    }

    const displayTitle = getQuestionDisplayTitle(id, q.title)
    const legend = hasCloze
      ? elClass('legend', 'q-legend is-cloze-legend', metaRow, elClass('span', 'sr-only', displayTitle))
      : elClass('legend', 'q-legend', metaRow, elClass('span', 'q-title-text', annotateText(displayTitle)))

    const group = elClass('fieldset', 'q-fieldset', legend)
    const describedBy: string[] = []

    const lockedCodes = disallowedOptions(state.answers, id)

    if (hasCloze) {
      group.append(renderClozeControl(id, q, currentCode))
    } else if (shortMode) {
      const seg = elClass('div', 'seg-group')
      q.options.forEach(({ code, label: optLabel }) => {
        const checked = currentCode === code
        const locked = lockedCodes.has(code)
        const tone = getOptionTone(id, code)
        const input = radio(id, code, checked, () => answer(id, code))
        if (locked) input.disabled = true
        const lbl = elClass(
          'label',
          [checked ? 'seg-opt is-selected' : 'seg-opt', locked ? 'is-locked' : ''].filter(Boolean).join(' '),
          input,
          elClass('span', 'seg-label', optLabel),
        )
        lbl.dataset.tone = tone
        if (locked) lbl.setAttribute('aria-disabled', 'true')
        seg.append(lbl)
      })
      if (currentCode) syncSegThumb(seg)
      group.append(seg)
    } else {
      const hasOddUnsure = q.options.length % 2 === 1 && q.options.some(o => o.code === 'U')
      const grid = elClass('div', hasOddUnsure ? 'opt-grid has-unsure-row' : 'opt-grid')
      q.options.forEach(({ code, label: optLabel }) => {
        const checked = currentCode === code
        const locked = lockedCodes.has(code)
        const tone = getOptionTone(id, code)
        const dot = elClass('span', 'radio-dot')
        dot.setAttribute('aria-hidden', 'true')
        const cardCls = [
          'opt-card',
          checked ? 'is-selected' : '',
          locked ? 'is-locked' : '',
          hasOddUnsure && code === 'U' ? 'is-unsure-row' : '',
        ].filter(Boolean).join(' ')
        if (locked) {
          const unlockNodes: HTMLElement[] = [
            elClass('span', 'opt-text', optLabel),
            elClass('span', 'opt-locked-note', UI_COPY.survey.lockedOptionReasonCloud),
          ]
          if (id === 'X01' && code === 'FZONE') {
            const unlockBtn = button(UI_COPY.survey.lockedOptionSwitchCloudBtn, () => unlockCloudAndSelect(id, code), 'opt-unlock-btn')
            unlockBtn.dataset.unlockOption = `${id}:${code}`
            unlockNodes.push(unlockBtn)
          }
          const lockedCard = elClass(
            'div',
            cardCls,
            dot,
            elClass('div', 'opt-locked-body', ...unlockNodes),
          )
          lockedCard.dataset.tone = tone
          lockedCard.dataset.lockedOption = code
          lockedCard.setAttribute('aria-disabled', 'true')
          grid.append(lockedCard)
        } else {
          const card = elClass(
            'label',
            cardCls,
            radio(id, code, checked, () => answer(id, code)),
            dot,
            elClass('span', 'opt-text', optLabel),
          )
          card.dataset.tone = tone
          grid.append(card)
        }
      })
      group.append(grid)
    }

    if (id === 'S02') {
      const urgentSlot = elClass('div', 'q-urgent-slot')
      if (currentCode === 'Y') {
        const urgentEl = createInlineUrgentEl()
        describedBy.push(urgentEl.id)
        urgentSlot.append(urgentEl)
      }
      group.append(urgentSlot)
    }

    if (hasError) {
      const errEl = elClass('p', 'field-error', svgIcon('alert', 'icon icon-xs'), el('span', UI_COPY.survey.missingField))
      errEl.id = id + '-err'
      describedBy.push(errEl.id)
      group.append(errEl)
    }

    // Single full-width expandable explanation box (matching exact width of answer cards)
    const helpBody = elClass('div', 'q-help-body')
    let helpPopulated = false
    const populateHelp = () => {
      if (helpPopulated) return
      helpPopulated = true
      const hint = context?.focus.includes(id) && context.hints[id as keyof typeof context.hints]
      helpBody.append(el('p', annotateText(q.help)))
      if (hint) {
        helpBody.append(elClass('p', 'q-help-hint', annotateText(hint)))
      }
    }
    const helpDetails = details(
      elClass('span', 'q-help-summary-label', svgIcon('info', 'icon icon-xs q-help-icon'), el('span', UI_COPY.survey.helpToggle)),
      helpBody,
    )
    helpDetails.className = 'q-help'
    if (openHelpIds.has(id)) {
      populateHelp()
      helpDetails.open = true
    }
    helpDetails.addEventListener('toggle', () => {
      if (helpDetails.open) {
        populateHelp()
        openHelpIds.add(id)
      } else {
        openHelpIds.delete(id)
      }
    })
    group.append(helpDetails)

    if (describedBy.length) group.setAttribute('aria-describedby', describedBy.join(' '))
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

    // =========================================================================
    // Left Sticky Progress Ruler (Desktop rail + 1-row collapsible Mobile bar)
    // =========================================================================
    const ruler = elClass('aside', 'progress-ruler')
    ruler.setAttribute('aria-label', UI_COPY.survey.rulerAria)

    const ratioBadge = elClass('span', 'cal-ratio-badge', `Bước ${stepDisplayCode()} / 7`)
    ratioBadge.id = 'cal-ratio-badge'

    const phaseIdsInit = renderedStepIds()
    const phaseTotalInit = phaseIdsInit.length
    const phaseAnsweredInit = phaseIdsInit.filter(id => Boolean(state.answers[id])).length
    const phaseAllDoneInit = phaseTotalInit > 0 && phaseAnsweredInit === phaseTotalInit

    const mobMetaText = elClass('span', 'cal-mobile-meta', `Bước ${stepDisplayCode()}/7 · ${phaseAnsweredInit}/${phaseTotalInit} câu`)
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

    const rulerHead = elClass(
      'div',
      'ruler-head',
      elClass('span', 'ruler-title', UI_COPY.survey.rulerTitle),
      mobStepBtn,
      ratioBadge,
    )

    const targetRatio = Math.min(1, Math.max(0.05, ((step - 1) + (totalInStep ? answeredCount / totalInStep : 0)) / 7))
    const deskTrack = elClass('div', 'ruler-bar-track')
    deskTrack.setAttribute('aria-hidden', 'true')
    const deskFill = elClass('div', allDoneInStep ? 'ruler-bar-fill is-complete' : 'ruler-bar-fill')
    deskFill.id = 'ruler-bar-fill'
    deskFill.style.transform = `scaleX(${lastProgressRatio.toFixed(3)})`
    deskTrack.append(deskFill)

    const mobTrack = elClass('div', 'cal-mobile-track')
    mobTrack.setAttribute('aria-hidden', 'true')
    const mobFill = elClass('div', phaseAllDoneInit ? 'cal-mobile-fill is-complete' : 'cal-mobile-fill')
    mobFill.id = 'cal-mobile-fill'
    mobFill.style.transform = `scaleX(${lastProgressRatio.toFixed(3)})`
    mobTrack.append(mobFill)

    const mobDrawer = elClass('div', 'cal-mobile-drawer')
    mobDrawer.id = 'cal-mobile-drawer'
    mobDrawer.hidden = true
    mobDrawer.setAttribute('role', 'region')
    mobDrawer.setAttribute('aria-label', UI_COPY.survey.mobileDrawerAria)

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

    const stepList = elClass('div', 'ruler-steps')

    for (let sNum = 1; sNum <= 7; sNum++) {
      const s = sNum as Step
      const sIds = stepQuestionIds(s)
      const sAnswered = sIds.filter(id => Boolean(state.answers[id])).length
      const isCurrent = s === step
      const isReachable = sIds.length > 0 && (s <= maxReachedStep || s < step || sAnswered > 0)
      const isSkipped = sIds.length === 0 && (s < step || s < maxReachedStep)
      const isDone = sIds.length > 0 && sAnswered === sIds.length && (isCurrent || isReachable)
      const canJumpStep = !isCurrent && isReachable
      const statText = sIds.length > 0 && (isCurrent || isReachable)
        ? `${sAnswered}/${sIds.length}`
        : isSkipped ? 'Bỏ qua' : '·'

      const rowCls = [
        'cal-step-row',
        isCurrent ? 'is-current' : '',
        isDone ? 'is-done' : '',
        isSkipped ? 'is-skipped' : '',
        canJumpStep ? 'is-clickable' : '',
      ].filter(Boolean).join(' ')

      const stepNode = canJumpStep ? elClass('button', rowCls) : elClass('div', rowCls)
      stepNode.dataset.step = String(s)
      if (isSkipped) stepNode.setAttribute('aria-label', `Bước ${s}: ${STEPS[s - 1]} — Không áp dụng`)
      if (canJumpStep) {
        ;(stepNode as HTMLButtonElement).type = 'button'
        ;(stepNode as HTMLButtonElement).onclick = () => {
          invalidIds.clear()
          newlyAddedIds.clear()
          enterDirection = s > step ? 'next' : 'prev'
          step = s
          if (step === 5) step5Phase = 'cloud'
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
      stepList.append(stepNode)

      const mobItemCls = [
        'cal-mobile-step-item',
        isCurrent ? 'is-current' : '',
        isDone ? 'is-done' : '',
        isSkipped ? 'is-skipped' : '',
        canJumpStep ? 'is-clickable' : '',
      ].filter(Boolean).join(' ')
      const mobStatEl = elClass('span', 'cal-step-stat', statText)
      mobStatEl.dataset.mobileStepStat = String(s)
      const mobItem = elClass(
        'button',
        mobItemCls,
        elClass('span', 'cal-step-num', String(s).padStart(2, '0')),
        elClass('span', 'cal-step-name', STEPS[s - 1]),
        mobStatEl,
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
          enterDirection = s > step ? 'next' : 'prev'
          step = s
          if (step === 5) step5Phase = 'cloud'
          activeQuestionId = sIds[0] ?? ''
          form()
        }
      }
      mobDrawer.append(mobItem)

      if (isCurrent) {
        const qRail = elClass('div', 'cal-q-rail')
        qRail.id = 'cal-q-rail'

        const railIds = renderedStepIds()
        if (step === 5 && isStep5Split()) {
          const phaseLabel = step5Phase === 'cloud' ? UI_COPY.survey.step5CloudLabel : UI_COPY.survey.step5AiLabel
          const phaseDone = railIds.filter(id => Boolean(state.answers[id])).length
          qRail.append(
            elClass(
              'div',
              'cal-q-phase-head',
              el('span', phaseLabel),
              elClass('span', 'cal-q-phase-stat', `${phaseDone}/${railIds.length}`),
            ),
          )
        }
        railIds.forEach((id, qIdx) => {
          const q = question(id)
          const h = hierarchy.get(id)!
          const toneCls = pipToneClass(id)
          const tickBtn = elClass(
            'button',
            [
              'cal-q-btn',
              h.isSubBranch ? 'is-child' : '',
              id === activeQuestionId ? 'is-active' : '',
              toneCls,
            ].filter(Boolean).join(' '),
          ) as HTMLButtonElement
          tickBtn.type = 'button'
          tickBtn.dataset.tick = id
          tickBtn.title = getQuestionDisplayTitle(id, q.title)
          tickBtn.onclick = () => focusQuestion(id, true)

          const pip = elClass('span', 'cal-q-dot')
          pip.setAttribute('aria-hidden', 'true')
          tickBtn.append(
            pip,
            elClass(
              'span',
              'cal-q-label',
              elClass('span', 'cal-q-num', `${qIdx + 1} ·`),
              document.createTextNode(getQuestionShortLabel(id, q.title)),
            ),
          )
          qRail.append(tickBtn)
        })
        stepList.append(qRail)
      }
    }

    const jumpBtn = elClass('button', 'cal-jump-missing') as HTMLButtonElement
    jumpBtn.type = 'button'
    jumpBtn.id = 'cal-jump-btn'
    const shortcutHint = elClass('p', 'ruler-shortcut-hint', UI_COPY.survey.shortcutHint)
    const calFoot = elClass('div', 'cal-foot', jumpBtn, shortcutHint)

    ruler.append(rulerHead, deskTrack, mobTrack, mobDrawer, stepList, calFoot)

    // =========================================================================
    // Right Continuous Carbon Sheet (Flat group dividers, NO nested accordions)
    // =========================================================================
    const sheetHeader = elClass(
      'header',
      'sheet-header',
      elClass('h1', 'step-title', STEPS[step - 1]),
      elClass('span', 'step-flow-pill', svgIcon(flow, 'icon icon-xs'), el('span', flowLabel)),
    )

    const valBanner = elClass('div', 'sheet-validation-banner')
    valBanner.id = 'validation-banner'
    valBanner.setAttribute('role', 'status')
    valBanner.setAttribute('aria-live', 'polite')
    const valText = elClass('span', '')
    valText.id = 'validation-text'
    valBanner.append(valText)

    const handleReturnToResults = () => {
      const problem = issues(state)
      if (!problem) {
        const targetRule = returnRuleId
        enterDirection = 'next'
        openReport(targetRule, UI_COPY.survey.resultsUpdatedNotice)
        return
      }
      if (problem.mode === 'INCOMPLETE' && problem.errors.length) {
        const firstMissing = problem.errors[0]
        const missingStep = question(firstMissing).step
        for (const id of problem.errors) invalidIds.add(id)
        if (missingStep !== step) {
          enterDirection = missingStep > step ? 'next' : 'prev'
          step = missingStep
          if (step === 5) step5Phase = firstMissing.startsWith('C') ? 'cloud' : 'ai'
          activeQuestionId = firstMissing
          form()
        } else {
          form(true)
        }
        focusQuestion(firstMissing, true)
        renderNotice(UI_COPY.survey.newQuestionsRequiredNotice(problem.errors.length))
      }
    }

    const split5 = isStep5Split()
    const visibleSheetIds = renderedStepIds()
    const sheet = elClass('div', 'survey-sheet')
    if (returnToResults) {
      const missingAllCount = state.visible.filter(id => !state.answers[id]).length
      const topReturnBtn = button(
        missingAllCount ? UI_COPY.survey.fillNewQuestionsBtn(missingAllCount) : UI_COPY.survey.updateAndReturnBtn,
        handleReturnToResults,
        'btn-sm sheet-return-context-btn',
      )
      topReturnBtn.id = 'sheet-return-context-btn'
      const returnContext = elClass(
        'div',
        'sheet-return-context',
        elClass('span', 'sheet-return-context-label', svgIcon('info', 'icon icon-xs'), el('span', UI_COPY.survey.editingFromResultsBanner)),
        topReturnBtn,
      )
      sheet.append(returnContext)
    }
    sheet.append(sheetHeader)

    if (split5) {
      const cIds = ids.filter(id => id.startsWith('C'))
      const aIds = ids.filter(id => !id.startsWith('C'))
      const cDone = cIds.filter(id => Boolean(state.answers[id])).length
      const aDone = aIds.filter(id => Boolean(state.answers[id])).length

      const makeSubTab = (phase: 'cloud' | 'ai', icon: IconName, labelText: string, done: number, total: number) => {
        const isActive = step5Phase === phase
        const isDone = total > 0 && done === total
        const phaseIds = phase === 'cloud' ? cIds : aIds
        const hasMissing = phaseIds.some(id => invalidIds.has(id) && !state.answers[id])
        const tab = elClass(
          'button',
          `step5-subtab${isActive ? ' is-active' : ''}${isDone ? ' is-done' : ''}${hasMissing ? ' has-missing' : ''}`,
          svgIcon(icon, 'icon icon-xs'),
          el('span', labelText),
          elClass('span', 'step5-subtab-stat', `${done}/${total}`),
        ) as HTMLButtonElement
        tab.type = 'button'
        tab.dataset.step5Phase = phase
        tab.setAttribute('aria-pressed', String(isActive))
        tab.onclick = () => {
          if (step5Phase === phase) return
          invalidIds.clear()
          newlyAddedIds.clear()
          enterDirection = phase === 'ai' ? 'next' : 'prev'
          step5Phase = phase
          activeQuestionId = (phase === 'cloud' ? cIds : aIds)[0] ?? ''
          form()
        }
        return tab
      }

      const subNav = elClass(
        'div',
        'step5-subnav',
        makeSubTab('cloud', 'cloud', UI_COPY.survey.step5CloudLabel, cDone, cIds.length),
        makeSubTab('ai', 'sparkle', UI_COPY.survey.step5AiLabel, aDone, aIds.length),
      )
      subNav.setAttribute('role', 'group')
      subNav.setAttribute('aria-label', 'Chọn chặng Bước 5')
      sheet.append(subNav)
    }

    sheet.append(valBanner)

    const groups = groupStepQuestions(step, visibleSheetIds)
    const totalRendered = visibleSheetIds.length
    let posCounter = 0
    for (const grp of groups) {
      const skipRedundantStep5Heading = split5 && (
        (step5Phase === 'cloud' && grp.key === 'step5-cloud') ||
        (step5Phase === 'ai' && groups.length === 1 && grp.key === 'step5-ai-data')
      )
      if (grp.title && !skipRedundantStep5Heading) {
        sheet.append(
          grp.icon
            ? elClass('h2', 'step-group-heading has-icon', svgIcon(grp.icon, 'icon icon-xs step-group-icon'), el('span', grp.title))
            : elClass('h2', 'step-group-heading', grp.title),
        )
      }
      for (const id of grp.ids) {
        posCounter++
        const h = hierarchy.get(id)!
        sheet.append(renderField(id, posCounter, totalRendered, h.isSubBranch))
      }
    }

    const index = visibleSteps.indexOf(step)
    const leftGroup = elClass('div', 'sheet-footer-group')
    if (index > 0 || (split5 && step5Phase === 'ai')) {
      const backBtn = button(UI_COPY.survey.backBtn, () => {
        invalidIds.clear()
        newlyAddedIds.clear()
        enterDirection = 'prev'
        if (split5 && step5Phase === 'ai') {
          step5Phase = 'cloud'
          activeQuestionId = renderedStepIds()[0] ?? ''
          form()
          return
        }
        const curSteps = [...new Set(state.visible.map(id => question(id).step))]
        const curIdx = curSteps.indexOf(step)
        step = curSteps[Math.max(0, curIdx - 1)]
        if (step === 5) step5Phase = 'ai'
        activeQuestionId = renderedStepIds()[0] ?? ''
        form()
      })
      backBtn.setAttribute('aria-keyshortcuts', 'Alt+ArrowLeft')
      backBtn.title = `${UI_COPY.survey.backBtn} (Alt + ←)`
      leftGroup.append(backBtn)
    }

    const rightGroup = elClass('div', 'sheet-footer-group')
    if (returnToResults) {
      const missingAllCount = state.visible.filter(id => !state.answers[id]).length
      const returnBtnLabel = missingAllCount
        ? UI_COPY.survey.fillNewQuestionsBtn(missingAllCount)
        : UI_COPY.survey.updateAndReturnBtn
      const returnResultsBtn = button(returnBtnLabel, handleReturnToResults, 'primary')
      returnResultsBtn.id = 'sheet-return-results-btn'
      rightGroup.append(returnResultsBtn)
    } else if (visibleSteps[index + 1] && state.visible.every(id => state.answers[id])) {
      rightGroup.append(button(UI_COPY.survey.reviewBtn, summary))
    }

    const nextLabel = split5 && step5Phase === 'cloud' ? UI_COPY.survey.nextToAiBtn : UI_COPY.survey.nextBtn
    const nextBtn = button(nextLabel, () => {
      const curIds = renderedStepIds()
      const curMissing = curIds.filter(id => !state.answers[id])
      const curSteps = [...new Set(state.visible.map(id => question(id).step))]
      const curIdx = curSteps.indexOf(step)
      if (curMissing.length) {
        for (const id of curMissing) invalidIds.add(id)
        newlyAddedIds.clear()
        activeQuestionId = curMissing[0]
        form(true)
        raf(() => {
          document.getElementById('validation-banner')?.classList.add('sheet-transient-error')
        })
        focusQuestion(curMissing[0], true)
      } else if (isStep5Split() && step5Phase === 'cloud') {
        invalidIds.clear()
        newlyAddedIds.clear()
        step5Phase = 'ai'
        activeQuestionId = renderedStepIds()[0] ?? ''
        enterDirection = 'next'
        form()
      } else if (isStep5Split() && step5Phase === 'ai' && ids.some(id => id.startsWith('C') && !state.answers[id])) {
        const cloudMissing = ids.filter(id => id.startsWith('C') && !state.answers[id])
        for (const id of cloudMissing) invalidIds.add(id)
        newlyAddedIds.clear()
        step5Phase = 'cloud'
        activeQuestionId = cloudMissing[0]
        enterDirection = 'prev'
        form(true)
        raf(() => {
          document.getElementById('validation-banner')?.classList.add('sheet-transient-error')
        })
        focusQuestion(cloudMissing[0], true)
      } else if (curSteps[curIdx + 1]) {
        invalidIds.clear()
        newlyAddedIds.clear()
        step = curSteps[curIdx + 1]
        if (step === 5) step5Phase = 'cloud'
        activeQuestionId = renderedStepIds()[0] ?? ''
        enterDirection = 'next'
        form()
      } else {
        invalidIds.clear()
        newlyAddedIds.clear()
        enterDirection = 'next'
        summary()
      }
    }, returnToResults ? '' : 'primary')
    nextBtn.id = 'sheet-next-btn'
    nextBtn.setAttribute('aria-keyshortcuts', 'Alt+ArrowRight')
    nextBtn.title = `${UI_COPY.survey.nextBtn} (Alt + →)`
    rightGroup.append(nextBtn)

    clearFormShortcuts()
    formShortcutHandler = (e: KeyboardEvent) => {
      if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
        if (e.key === 'ArrowRight') {
          e.preventDefault()
          nextBtn.click()
        } else if (e.key === 'ArrowLeft') {
          const backBtn = leftGroup.querySelector<HTMLButtonElement>('button')
          if (backBtn) {
            e.preventDefault()
            backBtn.click()
          }
        }
        return
      }
      if (viewKind !== 'FORM' || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      if (!/^[1-5]$/.test(e.key)) return
      const activeEl = document.activeElement as HTMLElement | null
      if (activeEl) {
        const tag = activeEl.tagName
        if (tag === 'TEXTAREA' || activeEl.isContentEditable) return
        if (tag === 'INPUT') {
          const inputType = (activeEl as HTMLInputElement).type.toLowerCase()
          if (inputType !== 'radio' && inputType !== 'checkbox') return
        }
      }
      const openClozeRow = activeClozeClose ? document.querySelector<HTMLElement>('.q-row.has-open-menu') : null
      const focusedRow = openClozeRow ?? activeEl?.closest<HTMLElement>('.q-row') ?? null
      const isRowVisible = (row: HTMLElement | null) => {
        if (!row) return false
        const r = row.getBoundingClientRect()
        return r.bottom > 56 && r.top < window.innerHeight - 32
      }
      let targetRow = focusedRow ?? (activeQuestionId ? document.getElementById(activeQuestionId) : null)
      if (!focusedRow && !isRowVisible(targetRow)) {
        const visibleRows = renderedStepIds()
          .map(id => document.getElementById(id))
          .filter((n): n is HTMLElement => isRowVisible(n))
        targetRow = visibleRows[0] ?? null
      }
      if (!targetRow || !targetRow.classList.contains('q-row') || !isRowVisible(targetRow)) return
      if (targetRow.id && targetRow.id !== activeQuestionId) {
        activeQuestionId = targetRow.id
        syncLiveStatus()
      }
      const optIdx = Number(e.key) - 1
      const clozeCtrl = targetRow.querySelector<HTMLElement>('.cloze-control')
      if (clozeCtrl) {
        if (!targetRow.classList.contains('has-open-menu')) return
        const clozeOpt = clozeCtrl.querySelectorAll<HTMLButtonElement>('.cloze-opt')[optIdx]
        if (clozeOpt) {
          e.preventDefault()
          clozeOpt.click()
        }
        return
      }
      const segGroup = targetRow.querySelector<HTMLElement>('.seg-group')
      if (segGroup) {
        const segOpt = segGroup.querySelectorAll<HTMLElement>('.seg-opt')[optIdx]
        if (segOpt && !segOpt.classList.contains('is-locked')) {
          const radioEl = segOpt.querySelector<HTMLInputElement>('input')
          if (radioEl && !radioEl.disabled) {
            e.preventDefault()
            radioEl.click()
          }
        }
        return
      }
      const optGrid = targetRow.querySelector<HTMLElement>('.opt-grid')
      if (optGrid) {
        const optCard = optGrid.querySelectorAll<HTMLElement>('.opt-card')[optIdx]
        if (optCard && !optCard.classList.contains('is-locked')) {
          const radioEl = optCard.querySelector<HTMLInputElement>('input')
          if (radioEl && !radioEl.disabled) {
            e.preventDefault()
            radioEl.click()
          }
        }
      }
    }
    document.addEventListener('keydown', formShortcutHandler)

    sheet.append(elClass('footer', 'sheet-footer', leftGroup, rightGroup))

    const workbench = elClass('section', 'form-workbench', ruler, sheet)
    const rowById = new Map<string, HTMLElement>()
    for (const id of visibleSheetIds) {
      const r = sheet.querySelector<HTMLElement>(`.q-row#${CSS.escape(id)}`)
      if (r) rowById.set(id, r)
    }
    const tickById = new Map<string, HTMLElement>()
    const railEl = stepList.querySelector<HTMLElement>('#cal-q-rail')
    if (railEl) {
      for (const tick of railEl.querySelectorAll<HTMLElement>('[data-tick]')) {
        const tid = tick.dataset.tick
        if (tid) tickById.set(tid, tick)
      }
    }
    formRefs = {
      workbench,
      ratioBadge,
      deskFill,
      mobFill,
      mobMeta: mobMetaText,
      jumpBtn,
      valBanner,
      valText,
      rail: railEl,
      returnResultsBtn: rightGroup.querySelector<HTMLButtonElement>('#sheet-return-results-btn'),
      topReturnBtn: sheet.querySelector<HTMLButtonElement>('#sheet-return-context-btn'),
      stepStat: stepList.querySelector<HTMLElement>(`#cal-step-${step}-stat`),
      currentStepRow: stepList.querySelector<HTMLElement>(`.cal-step-row[data-step="${step}"]`),
      mobStepStat: mobDrawer.querySelector<HTMLElement>(`[data-mobile-step-stat="${step}"]`),
      mobStepRow: mobDrawer.querySelector<HTMLElement>(`.cal-mobile-step-item[data-mobile-step="${step}"]`),
      cTab: sheet.querySelector<HTMLElement>('[data-step5-phase="cloud"]'),
      aTab: sheet.querySelector<HTMLElement>('[data-step5-phase="ai"]'),
      phaseStat: railEl?.querySelector<HTMLElement>('.cal-q-phase-stat') ?? null,
      rowById,
      tickById,
    }
    show(workbench, keepPosition)
    newlyAddedIds.clear()
    syncLiveStatus(lastProgressRatio)

    if (targetRatio !== lastProgressRatio) {
      raf(() => {
        if (viewKind !== 'FORM' || !formRefs) return
        lastProgressRatio = targetRatio
        const scale = `scaleX(${targetRatio.toFixed(3)})`
        formRefs.deskFill.style.transform = scale
        formRefs.mobFill.style.transform = scale
      })
    }

    setFormScrollSpy(() => {
      if (viewKind !== 'FORM') return
      const currentIds = stepQuestionIds(step)
      const anchorY = window.innerHeight * 0.34
      let nearestId = activeQuestionId
      let nearestDist = Infinity
      for (const id of currentIds) {
        const node = document.getElementById(id)
        if (!node) continue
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

  function openReport(targetRuleId?: string | null, noticeText?: string) {
    const currentAge = age()
    const result = evaluate(state.answers, new Date(), flow, edition, currentAge)
    if (result.mode === 'REPORT') {
      returnToResults = false
      returnRuleId = null
      latestReport = result.report
      viewKind = 'REPORT'
      show(results(result.report, edit, current, targetRuleId))
      if (noticeText) renderNotice(noticeText)
    } else {
      blocked(resolveBlockedReason(new Date(), currentAge))
    }
  }

  function summary() {
    const problem = issues(state)
    if (problem?.mode === 'INCOMPLETE') return edit(problem.errors[0])
    viewKind = 'SUMMARY'
    const unknown = state.visible.filter(id => state.answers[id] === 'U')
    const isLongSession = state.visible.length > 25

    const viewBtnTop = button(UI_COPY.summary.viewResultsBtn, () => openReport(), 'primary')
    const body = elClass(
      'section',
      'summary-shell',
      pageHero({
        meta: flowLabel,
        title: UI_COPY.summary.title,
        lead: UI_COPY.summary.lead,
        titleClass: 'page-h1 step-title',
        actions: [viewBtnTop],
        facts: [
          { label: 'Đã trả lời', icon: 'list-checks', value: [factStrong(`${state.visible.length} câu hỏi`), ' khớp hoạt động đã chọn'] },
          { label: 'Chọn Chưa rõ', icon: 'alert', value: [factStrong(`${unknown.length} câu`), unknown.length ? ' đang chọn Chưa rõ' : ' · đã trả lời đủ'] },
          { label: 'Tình trạng', icon: 'check', value: [factStrong(UI_COPY.summary.readyStatus), UI_COPY.summary.readyStatusDetail] },
        ],
      }),
    )

    const summaryGroups: HTMLDetailsElement[] = []
    let allGroupsOpen = false
    let onlyUnknown = false

    function syncToggleAllLabel() {
      const visibleGroups = summaryGroups.filter(g => !g.hidden)
      allGroupsOpen = visibleGroups.length > 0 && visibleGroups.every(g => g.open)
      toggleAllBtn.textContent = allGroupsOpen ? UI_COPY.results.collapseAllBtn : UI_COPY.results.expandAllBtn
    }

    const toggleAllBtn = button(UI_COPY.results.expandAllBtn, () => {
      allGroupsOpen = !allGroupsOpen
      for (const g of summaryGroups) {
        if (!g.hidden) g.open = allGroupsOpen
      }
      toggleAllBtn.textContent = allGroupsOpen ? UI_COPY.results.collapseAllBtn : UI_COPY.results.expandAllBtn
    }, 'btn-sm btn-ghost')

    const summaryToolNodes: HTMLElement[] = []
    if (unknown.length > 0) {
      const unknownFilterBtn = button(UI_COPY.summary.onlyUnknownBtn(unknown.length), () => {
        onlyUnknown = !onlyUnknown
        unknownFilterBtn.setAttribute('aria-pressed', String(onlyUnknown))
        unknownFilterBtn.classList.toggle('is-active', onlyUnknown)
        for (const g of summaryGroups) {
          const rows = Array.from(g.querySelectorAll<HTMLElement>('.summary-row'))
          let hasU = false
          for (const r of rows) {
            const isU = r.dataset.isUnknown === 'true'
            if (isU) hasU = true
            r.hidden = onlyUnknown && !isU
          }
          g.hidden = onlyUnknown && !hasU
          if (onlyUnknown && hasU) g.open = true
        }
        syncToggleAllLabel()
      }, 'btn-sm btn-unknown-filter')
      unknownFilterBtn.setAttribute('aria-pressed', 'false')
      summaryToolNodes.push(unknownFilterBtn)
    }
    summaryToolNodes.push(toggleAllBtn)

    const summaryTools = elClass('div', 'summary-tools', ...summaryToolNodes)
    body.append(summaryTools)

    STEPS.forEach((title, idx) => {
      const ids = state.visible.filter(id => question(id).step === idx + 1)
      if (!ids.length) return
      const stepUnknown = ids.filter(id => state.answers[id] === 'U').length
      const summaryTitleNode = elClass(
        'span',
        'summary-group-title',
        el('span', `Bước ${idx + 1} · ${title} (${ids.length} câu)`),
        ...(stepUnknown > 0 ? [elClass('span', 'summary-unknown-badge', `${stepUnknown} Chưa rõ`)] : []),
      )
      const section = details(summaryTitleNode)
      section.className = 'summary-group'
      for (const id of ids) {
        const isUnknown = state.answers[id] === 'U'
        const row = elClass(
          'div',
          'summary-row',
          elClass('p', 'summary-q', getQuestionDisplayTitle(id, question(id).title)),
          elClass('strong', isUnknown ? 'summary-ans is-unknown' : 'summary-ans', label(state.answers, id)),
          button(UI_COPY.summary.editBtn, () => edit(id), 'link'),
        )
        row.dataset.isUnknown = String(isUnknown)
        if (revisit.has(id)) row.prepend(elClass('span', 'revisit-badge', UI_COPY.summary.revisitTag))
        section.append(row)
      }
      section.open = isLongSession
        ? ids.some(id => revisit.has(id))
        : (ids.some(id => revisit.has(id)) || stepUnknown > 0)
      section.addEventListener('toggle', syncToggleAllLabel)
      summaryGroups.push(section)
      body.append(section)
    })

    syncToggleAllLabel()

    const viewBtn = button(UI_COPY.summary.viewResultsBtn, () => openReport(), 'primary')

    const summaryActionNodes: HTMLElement[] = [button(UI_COPY.summary.backBtn, () => { enterDirection = 'prev'; form() }), viewBtn]
    body.append(elClass('div', 'actions summary-actions', ...summaryActionNodes))
    show(body)
  }

  form()
}

// Wire global SPA navigation, home links & session return bar
for (const btn of navButtons) {
  btn.onclick = () => {
    setMobileMenuOpen(false)
    const id = btn.dataset.page as InfoPageId | undefined
    if (id) openInfoPage(id)
  }
}

sessionReturnBtn.onclick = () => {
  setMobileMenuOpen(false)
  if (!currentSession) return begin()
  activeInfoPage = null
  activeHomeView = false
  updateNavActive(null)
  updateSessionBar()
  currentSession.resume()
}

function goHomePreservingSession() {
  setMobileMenuOpen(false)
  if (currentSession) openHome()
  else begin()
}

brandHomeBtn.onclick = goHomePreservingSession
if (footerHomeBtn) {
  footerHomeBtn.onclick = () => {
    setMobileMenuOpen(false)
    if (activeHomeView) {
      window.scrollTo({ top: 0, behavior: scrollBehavior() })
      return
    }
    goHomePreservingSession()
  }
}

function wireGlobalMotion() {
  const onScroll = () => siteHeader?.classList.toggle('is-scrolled', window.scrollY > 8)
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
}

const boot = Promise.all([ready, pdfReady, docxReady])
let departed = false
function startPage() {
  departed = false
  void boot
    .then(() => { if (!departed) begin() })
    .catch(() => { if (!departed) blocked('UNAVAILABLE') })
}
startPage()
wireGlobalMotion()
window.addEventListener('pagehide', () => { departed = true; clear() })
window.addEventListener('pageshow', e => { if (e.persisted) startPage() })
document.addEventListener('visibilitychange', () => { if (active && !document.hidden) current() })
window.addEventListener('focus', () => { if (active) current() })
