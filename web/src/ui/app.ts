import { allowed, edition, guidance, policy, profiles, ready, sessionMaxAgeMinutes } from '../gate'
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
  renderPage: (pageId: InfoPageId, ctx: InfoPageContext) => HTMLElement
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

  const pageEl = web05RenderPage ? web05RenderPage(pageId, ctx) : renderFallbackInfoPage(pageId, ctx)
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
    closeGlossaryPopover()
    activeInfoPage = null
    updateNavActive(null)
    updateSessionBar()
    notice.replaceChildren()
    const actions = elClass('div', 'actions end', button('Xóa phiên', reset), button('Đánh giá hoạt động khác', reset))
    main.replaceChildren(body, actions)
    if (!keepPosition) {
      main.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
  }

  function focusQuestion(id: string, smooth = false) {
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
    viewKind = 'FORM'
    form()
    focusQuestion(id, false)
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
      form(true)
      focusQuestion(id, false)
    }

    const msgs = [
      dropped.length ? 'Đã bỏ các câu không còn phù hợp và xóa đáp án liên quan.' : '',
      added.length ? `Đã thêm ${added.length} câu phù hợp với lựa chọn mới.` : '',
    ].filter(Boolean)
    if (msgs.length) notice.textContent = msgs.join(' ')
    if (id === 'S02' && code === 'Y') window.scrollTo(0, 0)
  }

  function renderField(id: string, pos: number, total: number) {
    const q = question(id)
    const hasError = invalidIds.has(id) && !state.answers[id]

    const legend = elClass(
      'legend',
      'question-legend',
      elClass(
        'span',
        'question-badges',
        elClass('span', 'q-pos-badge', `Câu ${pos}/${total}`),
        elClass('span', 'q-id-badge', id),
      ),
      elClass('span', 'q-title-text', annotateText(q.title)),
    )

    const group = elClass('fieldset', hasError ? 'question-card is-error' : 'question-card', legend)
    group.id = id
    group.dataset.questionPos = `${pos}/${total}`

    const describedBy: string[] = []
    const helpDetails = details('Cách xác định', el('p', annotateText(q.help)))
    helpDetails.className = 'question-help'
    group.append(helpDetails)

    const hint = context?.focus.includes(id) && context.hints[id as keyof typeof context.hints]
    if (hint) {
      const hintEl = elClass('p', 'question-hint', annotateText(hint))
      hintEl.id = id + '-hint'
      describedBy.push(hintEl.id)
      group.append(hintEl)
    }

    if (hasError) {
      const errEl = elClass('p', 'field-error', svgIcon('alert', 'icon icon-xs'), el('span', 'Vui lòng chọn một phương án'))
      errEl.id = id + '-err'
      describedBy.push(errEl.id)
      group.append(errEl)
    }

    if (describedBy.length) group.setAttribute('aria-describedby', describedBy.join(' '))

    const options = elClass('div', 'option-list')
    for (const { code, label: optLabel } of q.options) {
      const checked = state.answers[id] === code
      const row = elClass(
        'label',
        'option-row',
        radio(id, code, checked, () => answer(id, code)),
        elClass('span', 'option-row-text', annotateText(optLabel)),
        elClass('span', 'option-selected-mark', svgIcon('check', 'icon icon-xs'), el('span', 'Đang chọn')),
      )
      options.append(row)
    }
    group.append(options)
    return group
  }

  function form(keepPosition = false) {
    viewKind = 'FORM'
    const ids = state.visible.filter(id => question(id).step === step)
    const totalInStep = ids.length
    const missing = ids.filter(id => !state.answers[id])
    const answeredCount = totalInStep - missing.length
    const firstMissingIndex = ids.findIndex(id => !state.answers[id])
    const activeIndex = firstMissingIndex === -1 ? totalInStep : firstMissingIndex + 1

    const segments = elClass('div', 'step-segments')
    segments.setAttribute('aria-hidden', 'true')
    for (let s = 1; s <= 7; s++) {
      const cls = s < step ? 'step-seg is-done' : s === step ? 'step-seg is-current' : 'step-seg'
      segments.append(elClass('span', cls))
    }

    const headerCard = elClass(
      'header',
      'step-header-card',
      elClass(
        'div',
        'step-header-top',
        elClass('span', 'step-flow-pill', svgIcon(flow, 'icon icon-xs'), el('span', flowLabel)),
        elClass('span', 'step-counter-pill', `Bước ${step}/7 · Câu ${activeIndex}/${totalInStep}`),
      ),
      elClass('h1', 'step-title', `Bước ${step}/7 · ${STEPS[step - 1]}`),
      elClass(
        'div',
        'step-bars',
        segments,
        elClass(
          'div',
          'step-progress-meta',
          el('span', `Đã trả lời ${answeredCount}/${totalInStep} câu trong bước này`),
          el('span', missing.length ? `Còn ${missing.length} câu chưa trả lời` : 'Đã đủ câu trong bước này'),
        ),
      ),
      elClass(
        'p',
        'step-rule-note',
        annotateText('Chỉ chọn Có khi đủ mọi thành phần, trừ câu ghi “ít nhất một”. Chọn Không nếu chắc chắn thiếu một phần. Chọn Chưa rõ nếu chưa kiểm tra đủ.'),
      ),
    )

    const body = elClass('section', 'work-shell', headerCard)
    ids.forEach((id, i) => {
      const { scopeLabel } = question(id)
      if (i === 0 || scopeLabel !== question(ids[i - 1]).scopeLabel) {
        body.append(elClass('h2', 'scope-group-heading', scopeLabel))
      }
      body.append(renderField(id, i + 1, totalInStep))
    })

    const visibleSteps = [...new Set(state.visible.map(id => question(id).step))]
    const index = visibleSteps.indexOf(step)
    const actions = elClass('div', 'actions')
    if (index > 0) {
      actions.append(button('Quay lại', () => {
        invalidIds.clear()
        step = visibleSteps[index - 1]
        form()
      }))
    }

    actions.append(
      button('Tiếp tục', () => {
        if (missing.length) {
          for (const id of missing) invalidIds.add(id)
          form(true)
          notice.textContent = `Còn ${missing.length} câu chưa trả lời trong bước này. Vui lòng chọn phương án cho câu ${missing[0]}.`
          focusQuestion(missing[0], true)
        } else if (visibleSteps[index + 1]) {
          invalidIds.clear()
          step = visibleSteps[index + 1]
          form()
        } else {
          invalidIds.clear()
          summary()
        }
      }, 'primary'),
    )

    if (visibleSteps[index + 1] && state.visible.every(id => state.answers[id])) {
      actions.append(button('Rà soát lại', summary))
    }

    body.append(actions)
    show(body, keepPosition)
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
