import { allowed, edition, gate, localTime, manifest, policy, ready, sessionMaxAgeMinutes } from '../gate'
import { evaluateSampleCase, type SampleCaseId } from '../sample-cases'
import type { FlowKind, Step } from '../types'
import { renderAboutPage, renderContactPage } from './about-contact'
import { hydrateChecklists, buildOperationalProfile } from '../operational-profile'
import { UI_COPY } from './copy'
import { button, el, elClass, scrollBehavior, prefersReducedMotion, observeReveal, tagReveal, raf, svgIcon, withViewTransition } from './dom'
import { cancelExport, warmExportLibs } from './export'
import { closeGlossaryPopover } from './glossary'
import { home, renderGlossaryPage, renderLawTopicPage, renderNotFoundPage, type InfoPageId } from './home'
import { results } from './results'
import { isLawTopicKey, resolveRouteFromPath, SEO_ROUTES, seoKeyFor, syncDocumentSeo, syncNotFoundSeo, type ResolvedRoute } from './seo'
import { runSurveySession, type ActiveSession, type PersistedSurveySession, type ViewMode } from './survey-view'

const SESSION_STORAGE_KEY = 'tuanthuso.session.v1'
const SESSION_SCHEMA_VERSION = 1
const VALID_FLOWS = new Set<FlowKind>(['ACCOUNT', 'LOG', 'CONTENT', 'OTHER'])
const VALID_VIEW_KINDS = new Set<PersistedSurveySession['viewKind']>(['FORM', 'SUMMARY', 'REPORT'])
const VALID_FORM_MODES = new Set<PersistedSurveySession['formMode']>(['briefing', 'question', 'roadmap'])
let persistedSessionRollback = false

function clearPersistedSession() {
  try {
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY)
  } catch {
    // Fallback silently to RAM-only when storage is unavailable
  }
}

function savePersistedSession(snapshot: PersistedSurveySession) {
  if (activeSampleView) return
  try {
    if (Object.keys(snapshot.answers).length === 0) {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY)
      return
    }
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({
      ...snapshot,
      paused: activeHomeView || activeInfoPage !== null,
      version: SESSION_SCHEMA_VERSION,
    }))
  } catch {
    // Fallback silently to RAM-only when storage is blocked or quota exceeded
  }
}

function loadPersistedSession(): PersistedSurveySession | null {
  persistedSessionRollback = false
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      clearPersistedSession()
      return null
    }
    const rec = parsed as Record<string, unknown>
    if (
      rec.version !== SESSION_SCHEMA_VERSION ||
      typeof rec.flow !== 'string' || !VALID_FLOWS.has(rec.flow as FlowKind) ||
      typeof rec.viewKind !== 'string' || !VALID_VIEW_KINDS.has(rec.viewKind as PersistedSurveySession['viewKind']) ||
      typeof rec.formMode !== 'string' || !VALID_FORM_MODES.has(rec.formMode as PersistedSurveySession['formMode']) ||
      typeof rec.currentKey !== 'string' ||
      typeof rec.roadmapSeen !== 'boolean' ||
      typeof rec.startedAt !== 'number' || !Number.isFinite(rec.startedAt) ||
      typeof rec.lastSeenAt !== 'number' || !Number.isFinite(rec.lastSeenAt) || rec.lastSeenAt < rec.startedAt ||
      (rec.paused !== undefined && typeof rec.paused !== 'boolean') ||
      !rec.answers || typeof rec.answers !== 'object' || Array.isArray(rec.answers)
    ) {
      clearPersistedSession()
      return null
    }
    const now = Date.now()
    const elapsedMin = (now - rec.startedAt) / 60_000
    const rolledBack = now < rec.lastSeenAt
    if (elapsedMin < 0 || rolledBack || elapsedMin >= sessionMaxAgeMinutes) {
      clearPersistedSession()
      persistedSessionRollback = rolledBack
      return null
    }
    const answers: Record<string, string> = {}
    for (const [k, v] of Object.entries(rec.answers as Record<string, unknown>)) {
      if (typeof v !== 'string') {
        clearPersistedSession()
        return null
      }
      answers[k] = v
    }
    if (Object.keys(answers).length === 0) {
      clearPersistedSession()
      return null
    }
    return {
      version: SESSION_SCHEMA_VERSION,
      flow: rec.flow as FlowKind,
      answers,
      viewKind: rec.viewKind as PersistedSurveySession['viewKind'],
      formMode: rec.formMode as PersistedSurveySession['formMode'],
      currentKey: rec.currentKey,
      roadmapSeen: rec.roadmapSeen,
      startedAt: rec.startedAt,
      lastSeenAt: rec.lastSeenAt,
      paused: rec.paused === true,
    }
  } catch {
    clearPersistedSession()
    return null
  }
}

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
const brandHomeBtn = document.querySelector<HTMLAnchorElement>('#brand-home')!
const footerHomeBtn = document.querySelector<HTMLAnchorElement>('#footer-home')
const navButtons = Array.from(document.querySelectorAll<HTMLElement>('[data-page]'))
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
let mobileNavHomeBtn: HTMLAnchorElement | null = null
if (siteNav && mobileMenuBtn) {
  mobileNavHomeBtn = elClass('a', 'nav-home-mobile', UI_COPY.footer.homeLink) as HTMLAnchorElement
  mobileNavHomeBtn.href = '/'
  mobileNavHomeBtn.dataset.page = 'home'
  mobileNavHomeBtn.hidden = true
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
  mobileMenuBtn.setAttribute('aria-label', open ? 'Đóng trình đơn điều hướng' : 'Menu – mở trình đơn điều hướng')
  const lbl = mobileMenuBtn.querySelector<HTMLElement>('.mobile-menu-label')
  if (lbl) lbl.textContent = open ? 'Đóng' : 'Menu'
  if (open && focusFirstItem) {
    const firstLink = Array.from(siteNav.querySelectorAll<HTMLElement>('a, button')).find(el => !el.hidden)
    firstLink?.focus()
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
  const activeLink = siteNav.querySelector<HTMLAnchorElement>('a[aria-current="page"]')
  if (!activeLink || activeLink.offsetWidth <= 0 || activeLink.offsetTop > 8) {
    navIndicator.classList.remove('is-visible')
    return
  }
  const wasVisible = navIndicator.classList.contains('is-visible')
  if (!wasVisible || prefersReducedMotion()) {
    navIndicator.classList.add('is-snapping')
    navIndicator.style.transform = `translateX(${activeLink.offsetLeft}px) scaleX(${activeLink.offsetWidth})`
    navIndicator.classList.add('is-visible')
    raf(() => navIndicator?.classList.remove('is-snapping'))
  } else {
    navIndicator.style.transform = `translateX(${activeLink.offsetLeft}px) scaleX(${activeLink.offsetWidth})`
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

let expiry: number | undefined
let expiryWarning: number | undefined
let noticeTimer: number | undefined
let expiryWarned = false
let age = () => 0
let active = false
let currentSession: ActiveSession | null = null
let activeInfoPage: InfoPageId | null = null
let activeHomeView = false
let activeSampleView = false
let cleanupInfoPage: (() => void) | null = null
let resetEscapeHandler: ((e: KeyboardEvent) => void) | null = null
let formShortcutHandler: ((e: KeyboardEvent) => void) | null = null

function clearFormShortcuts() {
  if (!formShortcutHandler) return
  document.removeEventListener('keydown', formShortcutHandler)
  formShortcutHandler = null
}

function clearResetEscape() {
  if (resetEscapeHandler) {
    document.removeEventListener('keydown', resetEscapeHandler)
    resetEscapeHandler = null
  }
}

function renderNotice(ephemeral = '') {
  window.clearTimeout(noticeTimer)
  noticeTimer = undefined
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
    if (ephemeral) {
      noticeTimer = window.setTimeout(() => {
        noticeTimer = undefined
        if (expiryWarned) {
          notice.textContent = UI_COPY.sessionBar.expiryWarn
        } else {
          notice.classList.remove('is-entering')
          notice.replaceChildren()
        }
      }, 3500)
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
  if (currentSession && currentSession.hasAnswers() && (activeInfoPage !== null || activeHomeView || activeSampleView)) {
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
  document.body.classList.remove('survey-focus-mode')
  clearFormShortcuts()
  clearResetEscape()
  closeGlossaryPopover()
  cancelExport()
  cleanupInfoPage?.()
  cleanupInfoPage = null
  active = false
  currentSession = null
  activeInfoPage = null
  activeHomeView = false
  activeSampleView = false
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
  clearPersistedSession()
  const info = describeBlockedReason(reason)
  clear()
  syncUrgentVisibility('BLOCKED')
  const codeBadge = elClass('p', 'blocked-reason-code', `Mã tham chiếu kỹ thuật: ${reason}`)
  const techDetails = elClass(
    'details',
    'blocked-tech-details',
    el('summary', 'Chi tiết kỹ thuật'),
    codeBadge,
  )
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
        techDetails,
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

function startSurveyFromHome(flow: FlowKind, anchor?: HTMLElement | null) {
  if (currentSession?.hasAnswers()) {
    const existingBar = main.querySelector<HTMLElement>('.reset-confirm-bar')
    if (existingBar) {
      const focusTarget = existingBar.querySelector<HTMLButtonElement>('.reset-confirm-cancel') ??
        existingBar.querySelector<HTMLButtonElement>('button')
      focusTarget?.focus()
      return
    }
    const heroActions =
      anchor ??
      main.querySelector<HTMLElement>('.page-hero-actions') ??
      main.querySelector<HTMLElement>('.r1-hero-band') ??
      main.querySelector<HTMLElement>('.home-view')
    if (!heroActions) return
    const dismissBar = (focusStart = false) => {
      clearResetEscape()
      bar.remove()
      if (focusStart) {
        (main.querySelector<HTMLButtonElement>('#start') ??
          main.querySelector<HTMLButtonElement>('.res-hero-start-btn'))?.focus()
      }
    }
    const resumeBtn = button(UI_COPY.sessionBar.resumeBtn, () => {
      clearResetEscape()
      currentSession?.resume()
    }, 'btn-sm reset-confirm-cancel')
    const overwriteBtn = button('Bắt đầu lượt mới', () => {
      clearResetEscape()
      survey(flow)
    }, 'btn-sm btn-danger reset-confirm-ok')
    const closeBtn = elClass('button', 'btn btn-ghost reset-confirm-close', svgIcon('close', 'icon icon-xs')) as HTMLButtonElement
    closeBtn.type = 'button'
    closeBtn.setAttribute('aria-label', UI_COPY.common.closeLabel)
    closeBtn.title = `${UI_COPY.common.closeLabel} (Esc)`
    closeBtn.onclick = () => dismissBar(true)
    const bar = elClass(
      'div',
      'reset-confirm-bar is-callout is-entering',
      svgIcon('alert', 'icon reset-confirm-icon'),
      elClass(
        'div',
        'reset-confirm-body',
        elClass('p', 'reset-confirm-title', 'Đang có phiên khảo sát tạm dừng'),
        elClass('p', 'reset-confirm-text', 'Bắt đầu lượt mới sẽ xóa tiến độ hiện tại.'),
      ),
      closeBtn,
      elClass('div', 'reset-confirm-actions', resumeBtn, overwriteBtn),
    )
    bar.setAttribute('role', 'region')
    bar.setAttribute('aria-label', 'Xác nhận bắt đầu lượt khảo sát mới')
    heroActions.insertAdjacentElement('afterend', bar)
    resumeBtn.focus()

    clearResetEscape()
    resetEscapeHandler = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return
      e.preventDefault()
      dismissBar(true)
    }
    document.addEventListener('keydown', resetEscapeHandler)
    return
  }
  survey(flow)
}

type HistorySyncMode = 'push' | 'replace' | 'none'

function syncRoute(route: 'home' | InfoPageId, historyMode: HistorySyncMode = 'push') {
  syncDocumentSeo(route, policy.asOf, policy.release)
  if (historyMode === 'none' || typeof window === 'undefined' || typeof window.history === 'undefined') return
  const targetPath = SEO_ROUTES[seoKeyFor(route)].path
  if (window.location.pathname === targetPath && !window.location.search && !window.location.hash) return
  if (historyMode === 'replace') window.history.replaceState(null, '', targetPath)
  else window.history.pushState(null, '', targetPath)
}

function openHome(historyMode: HistorySyncMode = 'push') {
  if (!current()) return
  document.body.classList.remove('survey-focus-mode')
  clearFormShortcuts()
  closeGlossaryPopover()
  cancelExport()
  cleanupInfoPage?.()
  cleanupInfoPage = null
  activeInfoPage = null
  activeHomeView = true
  activeSampleView = false
  clearResetEscape()
  syncRoute('home', historyMode)
  updateNavActive(null)
  updateSessionBar()
  currentSession?.persist()
  syncUrgentVisibility('HOME')
  renderNotice()
  const homeView = home(startSurveyFromHome, openInfoPage, {
    onOpenSample: openSampleReport,
  })
  tagReveal(homeView)
  withViewTransition(() => {
    main.replaceChildren(homeView)
    window.scrollTo(0, 0)
  })
  raf(() => observeReveal(homeView))
  main.focus({ preventScroll: true })
}

function openInfoPage(pageId: InfoPageId, historyMode: HistorySyncMode = 'push') {
  if (!current()) return
  document.body.classList.remove('survey-focus-mode')
  clearFormShortcuts()
  closeGlossaryPopover()
  clearResetEscape()
  activeInfoPage = pageId
  activeHomeView = false
  activeSampleView = false
  syncRoute(pageId, historyMode)
  updateNavActive(pageId)
  updateSessionBar()
  currentSession?.persist()
  syncUrgentVisibility('INFO')
  renderNotice()

  const ctx: InfoPageContext = {
    inSession: currentSession !== null,
    returnToSurvey: () => {
      if (!currentSession) return begin()
      activeInfoPage = null
      activeHomeView = false
      syncRoute('home', 'replace')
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
  const customPage = isLawTopicKey(pageId)
    ? renderLawTopicPage(pageId, ctx)
    : pageId === 'thuat-ngu'
      ? renderGlossaryPage(ctx)
      : customRenderPage ? customRenderPage(pageId, ctx) : null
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

function openNotFoundPage() {
  if (!current()) return
  document.body.classList.remove('survey-focus-mode')
  clearFormShortcuts()
  closeGlossaryPopover()
  clearResetEscape()
  cleanupInfoPage?.()
  cleanupInfoPage = null
  activeInfoPage = null
  activeHomeView = false
  activeSampleView = false
  syncNotFoundSeo()
  updateNavActive(null)
  updateSessionBar()
  syncUrgentVisibility('INFO')
  renderNotice()
  const pageEl = renderNotFoundPage(openInfoPage)
  main.replaceChildren(pageEl)
  main.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}

function begin(initialRoute: ResolvedRoute = 'home', historyMode: HistorySyncMode = 'push') {
  clear()
  if (!current()) return
  active = true
  const asOfVn = policy.asOf.split('-').reverse().join('/')
  const versionEl = document.querySelector('#version')
  if (versionEl) {
    const asOfSpan = el('span', `${UI_COPY.footer.asOfPrefix} `)
    asOfSpan.append(el('strong', asOfVn))
    const pipe = elClass('span', 'footer-pipe')
    pipe.setAttribute('aria-hidden', 'true')
    const code = elClass('code', 'v-code', policy.release)
    versionEl.replaceChildren(asOfSpan, pipe, code)
  }
  if (initialRoute === 'not-found') {
    openNotFoundPage()
    return
  }
  if (initialRoute !== 'home') {
    openInfoPage(initialRoute, historyMode)
    return
  }
  activeHomeView = true
  activeSampleView = false
  syncRoute('home', historyMode)
  updateNavActive(null)
  const homeView = home(survey, openInfoPage, {
    onOpenSample: openSampleReport,
  })
  tagReveal(homeView)
  main.replaceChildren(homeView)
  raf(() => observeReveal(homeView))
  main.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}

function openSampleReport(sampleId: SampleCaseId) {
  if (!current()) return
  document.body.classList.remove('survey-focus-mode')
  clearFormShortcuts()
  closeGlossaryPopover()
  cancelExport()
  cleanupInfoPage?.()
  cleanupInfoPage = null
  activeInfoPage = null
  activeHomeView = false
  activeSampleView = true
  clearResetEscape()
  updateNavActive(null)
  updateSessionBar()
  syncUrgentVisibility('INFO')
  renderNotice()

  const { sample, report } = evaluateSampleCase(sampleId, new Date())
  if (typeof document !== 'undefined') document.title = `Báo cáo mẫu ${sampleId} · Tuân thủ số`
  const sampleProfile = buildOperationalProfile(hydrateChecklists(sample.answers))
  const pausedSession = currentSession && currentSession.hasAnswers()
    ? {
        returnLabel: () => (currentSession ? currentSession.returnLabel() : UI_COPY.sessionBar.resumeBtn),
      }
    : null
  const reportEl = results(report, () => {}, current, null, {
    readOnly: true,
    sample: true,
    pausedSession,
    operationalProfile: sampleProfile,
    onStartOwn: () => startSurveyFromHome(sample.flowKind, main.querySelector<HTMLElement>('.r1-hero-band')),
  })
  tagReveal(reportEl)
  withViewTransition(() => {
    main.replaceChildren(reportEl)
    window.scrollTo(0, 0)
  })
  raf(() => observeReveal(reportEl))
  main.focus({ preventScroll: true })
}

function survey(flow: FlowKind, restore?: PersistedSurveySession | null, paused = false) {
  if (!restore) clearPersistedSession()
  runSurveySession(flow, {
    main,
    current,
    begin: () => {
      clearPersistedSession()
      begin()
    },
    pauseToHome: () => { openHome() },
    blocked,
    resolveBlockedReason,
    renderNotice,
    syncUrgentVisibility,
    updateNavActive,
    updateSessionBar,
    clearFormShortcuts,
    setFormShortcutHandler: handler => {
      formShortcutHandler = handler
      document.addEventListener('keydown', handler)
    },
    clearResetEscape,
    setResetEscapeHandler: handler => {
      resetEscapeHandler = handler
      document.addEventListener('keydown', handler)
    },
    setActiveSession: session => { currentSession = session },
    setNavigationState: ({ activeHomeView: homeFlag, activeInfoPage: infoPage }) => {
      activeHomeView = homeFlag
      activeInfoPage = infoPage
      activeSampleView = false
    },
    setExpiryTimers: ({ age: nextAge, onWarning, onExpire }) => {
      window.clearTimeout(expiry)
      window.clearTimeout(expiryWarning)
      expiryWarned = false
      age = nextAge
      const elapsedMs = Math.max(0, nextAge() * 60_000)
      const warningDelayMs = Math.max(0, Math.max(0, sessionMaxAgeMinutes - 15) * 60_000 - elapsedMs)
      const expireDelayMs = Math.max(0, sessionMaxAgeMinutes * 60_000 - elapsedMs)
      expiryWarning = window.setTimeout(() => {
        if (!currentSession) return
        expiryWarned = true
        onWarning()
      }, warningDelayMs)
      expiry = window.setTimeout(() => {
        clearPersistedSession()
        onExpire()
      }, expireDelayMs)
    },
    initialSession: restore ?? null,
    initialPaused: paused,
    saveSession: savePersistedSession,
    clearSession: clearPersistedSession,
  })
}

function isPlainPrimaryClick(e: MouseEvent): boolean {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey
}

// Wire crawlable anchors for SPA navigation while preserving native new-tab/modified clicks.
document.addEventListener('click', e => {
  if (e.defaultPrevented || !isPlainPrimaryClick(e)) return
  const target = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[data-page]') : null
  if (!target || target.target || target.hasAttribute('download')) return
  const href = target.getAttribute('href')
  if (!href || !href.startsWith('/') || href.startsWith('//')) return
  e.preventDefault()
  setMobileMenuOpen(false)
  const page = target.dataset.page
  if (page === 'home') {
    goHomePreservingSession()
    return
  }
  if (
    page === 'scope' ||
    page === 'privacy' ||
    page === 'about' ||
    page === 'contact' ||
    page === 'transparency' ||
    page === 'thuat-ngu' ||
    (page && isLawTopicKey(page))
  ) {
    openInfoPage(page)
  }
})

function resumePausedSession() {
  setMobileMenuOpen(false)
  if (!currentSession) return begin()
  activeInfoPage = null
  activeHomeView = false
  activeSampleView = false
  syncRoute('home', 'replace')
  updateNavActive(null)
  updateSessionBar()
  currentSession.resume()
}

sessionReturnBtn.onclick = () => {
  resumePausedSession()
}

function goHomePreservingSession(historyMode: HistorySyncMode = 'push') {
  setMobileMenuOpen(false)
  if (currentSession) openHome(historyMode)
  else begin('home', historyMode)
}

brandHomeBtn.onclick = e => {
  if (!isPlainPrimaryClick(e)) return
  e.preventDefault()
  goHomePreservingSession()
}
if (footerHomeBtn) {
  footerHomeBtn.onclick = e => {
    if (!isPlainPrimaryClick(e)) return
    e.preventDefault()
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

const LOADER_MIN_MS = 0
const LOADER_EXIT_MS = 340
const appLoader = document.getElementById('app-loader')
const nowMs = () => (typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now())
const loaderStart = nowMs()
let loaderDismissed = false
let loaderWaitTimer: number | undefined
let loaderRemoveTimer: number | undefined

if (appLoader && !prefersReducedMotion()) {
  document.body.classList.add('is-loading')
} else {
  appLoader?.remove()
  document.body.classList.add('app-ready')
}

function revealApp() {
  document.body.classList.remove('is-loading')
  document.body.classList.add('app-ready')
}

function exitLoader() {
  revealApp()
  if (!appLoader || !appLoader.isConnected) return
  appLoader.setAttribute('aria-hidden', 'true')
  appLoader.classList.add('is-exiting')
  loaderRemoveTimer = window.setTimeout(() => {
    loaderRemoveTimer = undefined
    appLoader?.remove()
  }, LOADER_EXIT_MS)
}

function dismissLoader() {
  if (loaderDismissed) return
  loaderDismissed = true
  if (!appLoader || !appLoader.isConnected || prefersReducedMotion()) {
    appLoader?.remove()
    revealApp()
    return
  }
  const wait = Math.max(0, LOADER_MIN_MS - (nowMs() - loaderStart))
  if (wait > 0) {
    loaderWaitTimer = window.setTimeout(() => {
      loaderWaitTimer = undefined
      if (departed) return
      exitLoader()
    }, wait)
    return
  }
  exitLoader()
}

type LcpEntry = PerformanceEntry & { element?: Element | null }

function warmExportAfterHomePaint() {
  // Warm export chunks after the home LCP paint so they don't compete for bandwidth/main thread.
  // Reduced motion paints immediately, so warming can start right away there.
  const start = () => {
    if (!departed) void warmExportLibs()
  }
  if (prefersReducedMotion() || typeof PerformanceObserver === 'undefined') {
    start()
    return
  }
  let observer: PerformanceObserver | undefined
  let fallback = 0
  let done = false
  const finish = () => {
    if (done) return
    done = true
    observer?.disconnect()
    window.clearTimeout(fallback)
    start()
  }
  try {
    observer = new PerformanceObserver(list => {
      for (const entry of list.getEntries() as LcpEntry[]) {
        if (entry.element && main.contains(entry.element)) {
          finish()
          return
        }
      }
    })
    observer.observe({ type: 'largest-contentful-paint', buffered: false })
    fallback = window.setTimeout(finish, LOADER_EXIT_MS + 800)
  } catch {
    finish()
  }
}

const boot = ready
let departed = false
function startPage() {
  departed = false
  const initialRoute = resolveRouteFromPath(window.location.pathname)
  void boot
    .then(() => {
      if (departed) return
      begin(initialRoute, 'replace')
      const persisted = loadPersistedSession()
      if (persistedSessionRollback) {
        persistedSessionRollback = false
        blocked('INVALID_SESSION_AGE')
      } else if (persisted && allowed(new Date(), Math.max(0, (Date.now() - persisted.startedAt) / 60_000))) {
        if (initialRoute !== 'home' || persisted.paused) {
          survey(persisted.flow, persisted, true)
          updateSessionBar()
        } else {
          survey(persisted.flow, persisted)
        }
      }
      dismissLoader()
      if (initialRoute === 'home') warmExportAfterHomePaint()
    })
    .catch(() => {
      if (departed) return
      blocked('UNAVAILABLE')
      dismissLoader()
    })
}
startPage()
wireGlobalMotion()
window.addEventListener('popstate', () => {
  if (!active) return
  setMobileMenuOpen(false)
  const route = resolveRouteFromPath(window.location.pathname)
  if (route === 'not-found') openNotFoundPage()
  else if (route === 'home') goHomePreservingSession('none')
  else openInfoPage(route, 'none')
})
window.addEventListener('pagehide', () => {
  currentSession?.persist()
  departed = true
  window.clearTimeout(loaderWaitTimer)
  window.clearTimeout(loaderRemoveTimer)
  loaderWaitTimer = undefined
  loaderRemoveTimer = undefined
  loaderDismissed = false
  appLoader?.classList.remove('is-exiting')
  appLoader?.removeAttribute('aria-hidden')
  appLoader?.remove()
  revealApp()
  clear()
})
window.addEventListener('pageshow', e => { if (e.persisted) startPage() })
function refreshActiveSession() {
  if (!active) return
  if (current()) currentSession?.persist()
}
document.addEventListener('visibilitychange', () => { refreshActiveSession() })
window.addEventListener('focus', () => { refreshActiveSession() })
