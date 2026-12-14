import { allowed, edition, guidance, policy, ready, sessionMaxAgeMinutes } from '../gate'
import { evaluate } from '../report'
import { change, issues, label, normalize, question, startClock } from '../session'
import type { FlowKind, Step } from '../types'
import { button, details, el, radio } from './dom'
import { home } from './home'
import { cancelExport, pdfReady } from './export'
import { results } from './results'

const main = document.querySelector('main')!
const notice = document.querySelector<HTMLElement>('#notice')!
const urgent = document.querySelector('#urgent')!
const steps = ['Phạm vi', 'Dữ liệu', 'Dữ liệu cá nhân', 'Quy mô và chủ thể', 'Cloud và AI', 'Chuyển dữ liệu', 'Dịch vụ và hệ thống']
let expiry: number | undefined
let age = () => 0
let active = false

function clear() {
  cancelExport()
  active = false
  window.clearTimeout(expiry)
  age = () => 0
  document.querySelector('dialog')!.close()
  urgent.replaceChildren()
  notice.replaceChildren()
  main.replaceChildren()
}

function blocked() {
  clear()
  main.append(el('h1', 'Tạm dừng đánh giá'),
    el('p', 'Phiên đã hết hạn hoặc gói nội dung chưa đủ điều kiện sử dụng. Hãy kiểm tra ngày giờ trên thiết bị và tải lại phiên bản mới.'),
    button('Tải lại trang', () => location.reload(), 'primary'))
  main.focus()
}

function current() {
  if (!allowed(new Date(), age())) {
    blocked()
    return false
  }
  return true
}

function begin() {
  clear()
  if (!current()) return
  active = true
  document.querySelector('#version')!.textContent = `Mốc rà soát ${policy.asOf.split('-').reverse().join('/')} · ${policy.release}`
  main.append(home(survey))
  main.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}

function survey(flow: FlowKind) {
  if (!current()) return
  age = startClock()
  expiry = window.setTimeout(blocked, sessionMaxAgeMinutes * 60_000)
  let state = normalize({})
  let step: Step = 1
  const revisit = new Set<string>()
  const context = guidance.flows.find(f => f.id === flow)
  const flowLabel = context?.label ?? 'Hoạt động đang xét'

  function reset() {
    if (confirm('Xóa toàn bộ câu trả lời và kết quả trong tab để trở về trang đầu?')) begin()
  }

  function show(body: HTMLElement, keepPosition = false) {
    if (!current()) return
    notice.replaceChildren()
    const actions = el('div', button('Xóa phiên', reset), button('Đánh giá hoạt động khác', reset))
    actions.className = 'actions end'
    main.replaceChildren(body, actions)
    if (!keepPosition) {
      main.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
  }

  function focus(id: string) {
    const group = document.getElementById(id)!
    const field = group.querySelector<HTMLInputElement>('input:checked') ?? group.querySelector('input')!
    field.focus({ preventScroll: true })
    group.scrollIntoView({ block: 'nearest' })
  }

  function edit(id: string) {
    if (!current()) return
    cancelExport()
    step = question(id).step
    form()
    focus(id)
  }

  function answer(id: string, code: string) {
    if (!current()) return
    const { next, dropped, affected } = change(state, id, code)
    const added = next.visible.filter(key => !state.visible.includes(key))
    state = next
    revisit.delete(id)
    for (const key of dropped) revisit.delete(key)
    for (const key of affected) revisit.add(key)
    if (state.answers.S02 === 'Y' && !urgent.childElementCount) {
      const incident = policy.rules.find(r => r.id === 'SC01')!
      urgent.append(el('strong', 'Hãy kích hoạt xử lý sự cố, cô lập điểm lộ và báo ngay cho đầu mối an ninh, pháp chế (hoặc người chịu trách nhiệm chính của nhóm) của bạn. Đừng chờ hoàn thành khảo sát.'),
        details('SC01 · ' + incident.title, el('p', incident.action), el('p', incident.note)))
    } else if (state.answers.S02 !== 'Y') urgent.replaceChildren()
    if (id === 'S01' && code !== 'Y') {
      show(el('section', el('h1', code === 'N' ? 'Hoạt động ngoài phạm vi' : 'Chưa rõ phạm vi áp dụng'),
        el('p', question(id).help), el('p', 'Hãy xác định người vận hành, người dùng dự kiến và một luồng dữ liệu trước khi đánh giá lại.'),
        button('Sửa câu trả lời S01', () => { state = normalize({}); edit('S01') }, 'primary')))
    } else {
      form(true)
      focus(id)
    }
    notice.textContent = [dropped.length ? 'Đã bỏ các câu không còn phù hợp và xóa đáp án liên quan.' : '',
      added.length ? 'Đã thêm ' + added.length + ' câu phù hợp với lựa chọn mới.' : ''].join(' ').trim()
    if (id === 'S02' && code === 'Y') window.scrollTo(0, 0)
  }

  function field(id: string) {
    const q = question(id)
    const group = el('fieldset', el('legend', el('span', id), ' ', q.title))
    group.id = id
    const hint = context?.focus.includes(id) && context.hints[id as keyof typeof context.hints]
    group.append(details('Cách xác định', el('p', q.help)))
    if (hint) {
      const text = el('p', hint)
      text.id = id + '-hint'
      group.setAttribute('aria-describedby', text.id)
      group.append(text)
    }
    const options = el('div')
    for (const { code, label } of q.options)
      options.append(el('label', radio(id, code, state.answers[id] === code, () => answer(id, code)), label))
    group.append(options)
    return group
  }

  function form(keepPosition = false) {
    const ids = state.visible.filter(id => question(id).step === step)
    const missing = ids.filter(id => !state.answers[id])
    const progress = el('progress')
    progress.max = 7
    progress.value = step
    progress.setAttribute('aria-label', 'Bước khảo sát')
    const body = el('section', el('small', flowLabel), el('h1', `Bước ${step}/7 · ${steps[step - 1]}`),
      progress, el('p', `Còn ${missing.length} câu chưa trả lời trong bước này.`),
      el('p', 'Chỉ chọn Có khi đủ mọi thành phần, trừ câu ghi “ít nhất một”. Chọn Không nếu chắc chắn thiếu một phần. Chọn Chưa rõ nếu chưa kiểm tra đủ.'))
    for (const [i, id] of ids.entries()) {
      const { scopeLabel } = question(id)
      if (i === 0 || scopeLabel !== question(ids[i - 1]).scopeLabel) body.append(el('h2', scopeLabel))
      body.append(field(id))
    }
    const visibleSteps = [...new Set(state.visible.map(id => question(id).step))]
    const index = visibleSteps.indexOf(step)
    const actions = el('div')
    actions.className = 'actions'
    if (index > 0) actions.append(button('Quay lại', () => { step = visibleSteps[index - 1]; form() }))
    actions.append(button('Tiếp tục', () => {
      if (missing.length) {
        notice.textContent = `Vui lòng trả lời ${missing.length} câu còn trống.`
        focus(missing[0])
      } else if (visibleSteps[index + 1]) {
        step = visibleSteps[index + 1]
        form()
      } else summary()
    }, 'primary'))
    if (visibleSteps[index + 1] && state.visible.every(id => state.answers[id]))
      actions.append(button('Rà soát lại', summary))
    body.append(actions)
    show(body, keepPosition)
  }

  function summary() {
    const problem = issues(state)
    if (problem?.mode === 'INCOMPLETE') return edit(problem.errors[0])
    const unknown = state.visible.filter(id => state.answers[id] === 'U')
    const body = el('section', el('h1', 'Rà soát câu trả lời'), el('p', `${flowLabel} · ${unknown.length} câu “Chưa rõ”`))
    if (problem?.mode === 'CONFLICT') {
      for (const conflict of policy.conflicts.filter(c => problem.errors.includes(c.id))) {
        const warning = el('article', el('h2', conflict.id + ' · ' + conflict.title), el('p', conflict.message))
        warning.className = 'warning'
        for (const id of conflict.questions.filter(id => state.visible.includes(id)))
          warning.append(button('Sửa ' + id, () => edit(id)))
        body.append(warning)
      }
    }
    steps.forEach((title, index) => {
      const ids = state.visible.filter(id => question(id).step === index + 1)
      if (!ids.length) return
      const section = details(`${index + 1} · ${title} (${ids.length})`)
      for (const id of ids) {
        const row = el('div', el('p', id + ' · ' + question(id).title), el('strong', label(state.answers, id)),
          button('Sửa ' + id, () => edit(id), 'link'))
        if (revisit.has(id)) row.prepend(el('strong', 'Kiểm tra lại sau khi sửa câu trước'))
        section.append(row)
      }
      section.open = ids.some(id => revisit.has(id))
      body.append(section)
    })
    const view = button('Xem kết quả', () => {
      const result = evaluate(state.answers, new Date(), flow, edition, age())
      if (result.mode === 'REPORT') show(results(result.report, edit, current))
      else blocked()
    }, 'primary')
    view.disabled = !!problem
    body.append(button('Quay lại', () => form()), view)
    show(body)
  }

  edit('S01')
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
