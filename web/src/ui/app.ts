import { allowed, dependencies, edition, guidance, policy, profiles, ready, sessionMaxAgeMinutes } from '../gate'
import { evaluate } from '../report'
import { change, issues, label, normalize, question, startClock } from '../session'
import type { FlowKind, Report, Step } from '../types'
import { button, details, el, elClass, radio, scrollBehavior, source, svgIcon } from './dom'
import { annotateText, closeGlossaryPopover } from './glossary'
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
let age = () => 0
let active = false
let currentSession: ActiveSession | null = null
let activeInfoPage: InfoPageId | null = null

function updateNavActive(pageId: InfoPageId | null) {
  for (const btn of navButtons) {
    const isCurrent = pageId !== null && btn.dataset.page === pageId
    if (isCurrent) btn.setAttribute('aria-current', 'page')
    else btn.removeAttribute('aria-current')
  }
}

function updateSessionBar() {
  if (currentSession && activeInfoPage) {
    sessionBarText.textContent = `Đang tạm rời khảo sát · ${currentSession.label()}`
    sessionBar.hidden = false
  } else {
    sessionBar.hidden = true
  }
}

function clear() {
  setFormScrollSpy(null)
  closeGlossaryPopover()
  cancelExport()
  active = false
  currentSession = null
  activeInfoPage = null
  window.clearTimeout(expiry)
  age = () => 0
  urgent.replaceChildren()
  notice.replaceChildren()
  main.replaceChildren()
  updateNavActive(null)
  updateSessionBar()
}

function blocked() {
  clear()
  main.append(
    elClass(
      'section',
      'work-shell',
      elClass(
        'div',
        'info-card',
        el('h1', 'Tạm dừng đánh giá'),
        el('p', 'Phiên đã hết hạn hoặc gói nội dung chưa đủ điều kiện sử dụng. Hãy kiểm tra ngày giờ trên thiết bị và tải lại phiên bản mới.'),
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

  if (pageId === 'about') {
    wrap.append(
      el('h1', 'Giới thiệu & Tầm nhìn'),
      elClass(
        'section',
        'info-card',
        el('h2', 'Mục tiêu dự án'),
        el('p', 'Tuân thủ số là công cụ tự đánh giá miễn phí giúp doanh nghiệp, hộ kinh doanh, cá nhân và nhóm nhỏ làm sản phẩm tại Việt Nam rà sớm các nghĩa vụ pháp lý về dữ liệu, an ninh mạng và AI theo từng luồng dữ liệu cụ thể.'),
        el('h2', 'Vai trò thực chất của Lean 4'),
        el('p', 'Các quy tắc đối chiếu được mô hình hóa có kiểu trong Lean 4 và chứng minh 18 nhóm định lý (L1–L18) trên logic 3 giá trị Có / Không / Chưa rõ nhằm giảm lỗi logic âm thầm trong bảng quy tắc phức tạp. Lean 4 không thay luật sư xác nhận cách hiểu luật và không kiểm tra mã nguồn hay hạ tầng thực tế của bạn.'),
      ),
    )
  } else if (pageId === 'scope') {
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
  } else if (pageId === 'transparency') {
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
  } else {
    wrap.append(
      el('h1', 'Liên hệ & Báo lỗi'),
      elClass(
        'section',
        'info-card',
        el('h2', 'Nguyên tắc báo lỗi an toàn'),
        el('p', 'Liên hệ người phụ trách bản thử nội bộ qua kênh đã mời thử nghiệm. Chỉ gửi mã phiên bản, mã tiêu chí và mô tả tổng quát. Không dán câu trả lời khảo sát, tệp PDF kết quả, dữ liệu người dùng thật, mã nguồn hay khóa API.'),
      ),
    )
  }

  wrap.append(backActions)
  return wrap
}

function openInfoPage(pageId: InfoPageId) {
  if (!current()) return
  setFormScrollSpy(null)
  closeGlossaryPopover()
  activeInfoPage = pageId
  updateNavActive(pageId)
  updateSessionBar()
  notice.replaceChildren()

  const ctx: InfoPageContext = {
    inSession: currentSession !== null,
    returnToSurvey: () => {
      if (!currentSession) return begin()
      activeInfoPage = null
      updateNavActive(null)
      updateSessionBar()
      currentSession.resume()
    },
    openPage: openInfoPage,
    goHome: () => {
      if (currentSession) currentSession.reset()
      else begin()
    },
  }

  const pageEl = (web05RenderPage && web05RenderPage(pageId, ctx)) || renderFallbackInfoPage(pageId, ctx)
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
  const badge = document.querySelector('#brand-badge')
  if (badge) badge.textContent = `Bản thử nội bộ · ${edition}`
  main.append(home(survey, openInfoPage))
  main.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}

function survey(flow: FlowKind) {
  if (!current()) return
  closeGlossaryPopover()
  age = startClock()
  expiry = window.setTimeout(blocked, sessionMaxAgeMinutes * 60_000)
  let state = normalize({})
  let step: Step = 1
  let viewKind: 'FORM' | 'OUT' | 'SUMMARY' | 'REPORT' = 'FORM'
  let outCode: string | null = null
  let latestReport: Report | null = null
  const invalidIds = new Set<string>()
  const revisit = new Set<string>()
  const openHelpIds = new Set<string>()
  let newlyAddedIds = new Set<string>()
  let activeQuestionId = 'S01'
  let lastThermRatio = 0.08
  const context = guidance.flows.find(f => f.id === flow)
  const flowLabel = context?.label ?? 'Hoạt động đang xét'

  function reset() {
    if (confirm('Xóa toàn bộ câu trả lời và kết quả trong tab để trở về trang đầu?')) begin()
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
    activeInfoPage = null
    updateNavActive(null)
    updateSessionBar()
    notice.replaceChildren()
    const footerClass = viewKind === 'FORM' ? 'actions end form-end' : 'actions end'
    const actions = elClass('div', footerClass, button('Xóa phiên', reset), button('Đánh giá hoạt động khác', reset))
    main.replaceChildren(body, actions)
    if (!keepPosition) {
      main.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
  }

  function focusQuestion(id: string, smooth = false) {
    activeQuestionId = id
    syncLiveStatus()
    const group = document.getElementById(id)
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

    updateSessionBar()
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
        elClass('div', 'actions', button('Sửa câu trả lời S01', () => { state = normalize({}); edit('S01') }, 'primary')),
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
      activeQuestionId = id
      const nextStepIds = stepQuestionIds(step)
      const isAllVisibleAnsweredNow = state.visible.every(key => Boolean(state.answers[key]))
      const sameStepShape = prevStepIds.join(',') === nextStepIds.join(',') &&
        wasAllVisibleAnswered === isAllVisibleAnsweredNow

      if (sameStepShape && syncQuestionSelectionInPlace(id, code)) {
        syncLiveStatus()
      } else {
        const wasFocusedInsideRow = Boolean(document.activeElement && document.getElementById(id)?.contains(document.activeElement))
        newlyAddedIds = new Set(nextStepIds.filter(key => !prevStepIds.includes(key)))
        form(true)
        const nextRow = document.getElementById(id)
        if (nextRow && prevRowTop !== null && !(id === 'S02' && code === 'Y')) {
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
    if (msgs.length) notice.textContent = msgs.join(' ')
    if (id === 'S02' && code === 'Y') window.scrollTo(0, 0)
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
      meta.isContiguous ? 'is-child' : '',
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

    if (describedBy.length) group.setAttribute('aria-describedby', describedBy.join(' '))
    group.append(sub)

    if (!shortMode) {
      const multiWrap = elClass('div', 'q-multi-control')
      const maxLen = Math.max(...q.options.map(o => o.label.length))
      const gridClass = q.options.length === 4 && maxLen <= 14 ? 'clause-grid is-compact-quad' : 'clause-grid'
      const grid = elClass('div', gridClass)

      for (const { code, label: optLabel } of q.options) {
        const checked = currentCode === code
        const box = elClass('span', 'clause-box')
        box.setAttribute('aria-hidden', 'true')
        if (checked) box.append(svgIcon('check', 'icon icon-xs'))
        const rowOpt = elClass(
          'label',
          checked ? 'clause-opt is-selected' : 'clause-opt',
          radio(id, code, checked, () => answer(id, code)),
          box,
          elClass('span', 'clause-text', annotateText(optLabel)),
        )
        grid.append(rowOpt)
      }
      multiWrap.append(grid)
      group.append(multiWrap)
    }

    row.append(group)
    return row
  }

  function form(keepPosition = false) {
    viewKind = 'FORM'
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

    const calHead = elClass(
      'div',
      'cal-head',
      elClass('span', 'cal-kicker', 'Thước tiến độ'),
      elClass('span', 'cal-mobile-meta', `Bước ${step}/7 · ${answeredCount}/${totalInStep} câu`),
      ratioBadge,
    )
    const mobMeta = calHead.querySelector<HTMLElement>('.cal-mobile-meta')
    if (mobMeta) mobMeta.id = 'cal-mobile-meta'

    const mobTrack = elClass('div', 'cal-mobile-track')
    mobTrack.setAttribute('aria-hidden', 'true')
    const mobFill = elClass('div', allDoneInStep ? 'cal-mobile-fill is-step-done' : 'cal-mobile-fill')
    mobFill.id = 'cal-mobile-fill'
    mobFill.style.transform = `scaleX(${(totalInStep ? Math.max(0.04, answeredCount / totalInStep) : 0.04).toFixed(3)})`
    mobTrack.append(mobFill)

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
      const isDone = sIds.length > 0 && sAnswered === sIds.length && (isCurrent || s < step || sAnswered > 0)
      const canJumpStep = !isCurrent && sIds.length > 0 && (s < step || sAnswered > 0)
      const statText = sIds.length > 0 && (isCurrent || s < step || sAnswered > 0) ? `${sAnswered}/${sIds.length}` : '—'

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

    caliper.append(calHead, mobTrack, axisWrap, calFoot)

    // Right Continuous Swiss Flat Sheet (.swiss-sheet)
    const coordEl = elClass(
      'span',
      'step-coord',
      `BƯỚC ${String(step).padStart(2, '0')} / 07 · ĐÃ TRẢ LỜI ${answeredCount}/${totalInStep} CÂU`,
    )
    coordEl.id = 'sheet-coord'

    const sheetHeader = elClass(
      'header',
      'sheet-header',
      elClass(
        'div',
        'sheet-header-meta',
        elClass('span', 'step-flow-pill', svgIcon(flow, 'icon icon-xs'), el('span', flowLabel)),
        coordEl,
      ),
      elClass('h1', 'step-title', `Bước ${step}/7 · ${STEPS[step - 1]}`),
      elClass(
        'p',
        'step-rule-note',
        annotateText('Chỉ chọn Có khi đủ mọi thành phần, trừ câu ghi “ít nhất một”. Chọn Không nếu chắc chắn thiếu một phần. Chọn Chưa rõ nếu chưa kiểm tra đủ.'),
      ),
    )

    const valBanner = elClass('div', 'sheet-validation-banner')
    valBanner.id = 'validation-banner'
    valBanner.setAttribute('role', 'status')
    valBanner.setAttribute('aria-live', 'polite')
    const valText = elClass('span', '')
    valText.id = 'validation-text'
    valBanner.append(valText)

    const sheet = elClass('div', 'swiss-sheet', sheetHeader, valBanner)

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
      const result = evaluate(state.answers, new Date(), flow, edition, age())
      if (result.mode === 'REPORT') {
        latestReport = result.report
        viewKind = 'REPORT'
        show(results(result.report, edit, current))
      } else {
        blocked()
      }
    }, 'primary')
    viewBtn.disabled = !!problem

    body.append(elClass('div', 'actions', button('Quay lại', () => form()), viewBtn))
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
  updateNavActive(null)
  updateSessionBar()
  currentSession.resume()
}

brandHomeBtn.onclick = () => {
  if (activeInfoPage && !currentSession) return begin()
  if (currentSession) currentSession.reset()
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
