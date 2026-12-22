// ============================================================================
// KHẢO SÁT FOCUS CANVAS — HƯỚNG A THUẦN TYPEFORM (ADR-005)
// ----------------------------------------------------------------------------
// 1 quyết định/màn · Briefing mở đầu · 4 Phiếu nhận diện thực tế ánh xạ
// minh bạch vào 74 biến Lean 4 · Smart Auto-advance · zero DOM HTML-string APIs · RAM-only.
// ============================================================================

import { edition, policy } from '../gate'
import {
  CHECKLISTS,
  CLOUD_UNSPECIFIED_SELECTION,
  buildOperationalProfile,
  checklistIdForQuestion,
  hydrateChecklists,
  type ChecklistId,
  type ChecklistSelections,
  type OperationalProfile,
} from '../operational-profile'
import { evaluate } from '../report'
import { changeMany, disallowedOptions, issues, normalize, question, randomize, startClock } from '../session'
import type { FlowKind, Report, Step } from '../types'
import { UI_COPY } from './copy'
import { button, el, elClass, prefersReducedMotion, svgIcon, withViewTransition } from './dom'
import { cancelExport } from './export'
import { annotateText, closeGlossaryPopover } from './glossary'
import type { InfoPageId } from './home'
import {
  SURVEY_CHAPTERS,
  buildSurveySequence,
  chapterOfScreen,
  getOptionTone,
  getQuestionDisplayTitle,
  getQuestionShortLabel,
  type SurveySequence,
} from './question-ui'
import { results, type EditQuestionOptions } from './results'
import { renderSummaryView } from './summary-view'

export type ViewMode = 'HOME' | 'INFO' | 'FORM' | 'SUMMARY' | 'REPORT' | 'BLOCKED'

export interface ActiveSession {
  label: () => string
  returnLabel: () => string
  resume: () => void
  reset: () => void
  hasAnswers: () => boolean
}

export interface SurveyDeps {
  main: HTMLElement
  current: () => boolean
  begin: () => void
  blocked: (reason: string) => void
  resolveBlockedReason: (now: Date, sessionAgeMinutes: number) => string
  renderNotice: (ephemeral?: string) => void
  syncUrgentVisibility: (viewMode: ViewMode, currentStep?: Step) => void
  updateNavActive: (pageId: InfoPageId | null) => void
  updateSessionBar: () => void
  clearFormShortcuts: () => void
  setFormShortcutHandler: (handler: (e: KeyboardEvent) => void) => void
  setBeforeUnload: (enabled: boolean) => void
  clearResetEscape: () => void
  setResetEscapeHandler: (handler: (e: KeyboardEvent) => void) => void
  setActiveSession: (session: ActiveSession | null) => void
  setNavigationState: (opts: { activeHomeView: boolean; activeInfoPage: InfoPageId | null }) => void
  setExpiryTimers: (opts: { age: () => number; onWarning: () => void; onExpire: () => void }) => void
  pauseToHome: () => void
}

type SurveyState = ReturnType<typeof normalize>
const CHECKLIST_IDS: readonly ChecklistId[] = ['CHK_DATA', 'CHK_CLOUD', 'CHK_AI', 'CHK_ONLINE']
const KEYS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']
const SVG_NS = 'http://www.w3.org/2000/svg'

type FormMode = 'briefing' | 'question'
type FocusTarget = 'heading' | 'choice' | 'branch' | 'toc' | 'drawer' | 'explain' | 'scope' | 'start' | 'none'

interface RenderOptions {
  focus?: FocusTarget
  focusChoice?: string | null
  keepScroll?: boolean
}

interface PendingBranchLoss {
  key: string
  patch?: Record<string, string>
  rawNext?: SurveyState
  nextSelections?: { id: ChecklistId; selections: string[] }
  choiceKey?: string | null
  droppedIds: string[]
  droppedChapters: string[]
}

function mkBtn(className: string, ...children: (Node | string)[]): HTMLButtonElement {
  const btn = el('button', ...children) as HTMLButtonElement
  btn.type = 'button'
  if (className) btn.className = className
  return btn
}

function isPointerActivation(e: MouseEvent): boolean {
  return Boolean(e && e.detail > 0 && e.isTrusted !== false)
}

function brandMarkSvg(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg') as SVGSVGElement
  svg.setAttribute('class', 'tf-brand-mark')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('fill', 'none')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('focusable', 'false')
  for (const [d, fillClass] of [
    ['M12 2.42L20.25 7.18L16.5 9.35L12 6.75L7.5 9.35L3.75 7.18Z', 'tf-brand-mark-accent'],
    ['M3.75 9.49L11 13.68V21.58L7.68 19.67V15.59L3.75 13.32Z', 'tf-brand-mark-ink'],
    ['M20.25 9.49L13 13.68V21.58L16.32 19.67V15.59L20.25 13.32Z', 'tf-brand-mark-ink'],
  ]) {
    const path = document.createElementNS(SVG_NS, 'path')
    path.setAttribute('d', d)
    path.setAttribute('class', fillClass)
    svg.append(path)
  }
  return svg
}

function firstSentence(text: string): string {
  if (!text) return ''
  const clean = text.trim()
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i]
    if (ch !== '.' && ch !== '!' && ch !== '?') continue
    if (ch === '.') {
      const prev = clean[i - 1] ?? ''
      const next = clean[i + 1] ?? ''
      if (/\d/.test(prev) && /\d/.test(next)) continue
      if (next && !/\s/.test(next)) continue
      if (/\b(TP|P|Q|NĐ|TTg|QH|TNHH|KS|BS|PGS|TS|ThS)\.$/i.test(clean.slice(0, i + 1))) continue
    }
    return clean.slice(0, i + 1).trim()
  }
  return clean.slice(0, 150)
}

export function runSurveySession(
  flow: FlowKind,
  deps: SurveyDeps,
): void {
  const {
    main,
    current,
    begin,
    pauseToHome,
    blocked,
    resolveBlockedReason,
    renderNotice,
    syncUrgentVisibility,
    updateNavActive,
    updateSessionBar,
    clearFormShortcuts,
    setFormShortcutHandler,
    setBeforeUnload,
    clearResetEscape,
    setResetEscapeHandler,
    setActiveSession,
    setNavigationState,
    setExpiryTimers,
  } = deps

  if (!current()) return
  closeGlossaryPopover()
  clearResetEscape()
  setBeforeUnload(false)
  setNavigationState({ activeHomeView: false, activeInfoPage: null })

  const age = startClock()
  setExpiryTimers({
    age,
    onWarning: () => renderNotice(),
    onExpire: () => blocked('SESSION_EXPIRED'),
  })

  let state: SurveyState = normalize({})
  let checkSelections: ChecklistSelections = hydrateChecklists(state.answers)
  let mode: FormMode = 'briefing'
  let currentKey = ''
  let viewKind: 'FORM' | 'SUMMARY' | 'REPORT' = 'FORM'
  let latestReport: Report | null = null
  let returnToResults = false
  let returnRuleId: string | null = null
  const invalidIds = new Set<string>()
  const revisit = new Set<string>()
  let explainOpen = false
  let drawerOpen = false
  let scopePanelOpen = false
  let pendingScopeCode: 'N' | 'U' | null = null
  let pendingBranchLoss: PendingBranchLoss | null = null
  let animDir: 'next' | 'prev' = 'next'
  let enterDirection: 'next' | 'prev' | 'none' = 'none'
  let autoTimer: number | undefined
  let formKeyboardHandler: ((e: KeyboardEvent) => void) | null = null

  function hasAnyAnswer(): boolean {
    return Object.keys(state.answers).length > 0
  }

  function clearAuto(): void {
    if (autoTimer !== undefined) {
      window.clearTimeout(autoTimer)
      autoTimer = undefined
    }
  }

  function getSequence(): SurveySequence {
    return buildSurveySequence(state.visible, state.answers)
  }

  function activeOperationalProfile(): OperationalProfile {
    return buildOperationalProfile(checkSelections)
  }

  function screenAnswered(key: string): boolean {
    if (key in CHECKLISTS) return (checkSelections[key as ChecklistId] ?? []).length > 0
    return Boolean(state.answers[key])
  }

  function screenUnknown(key: string): boolean {
    if (key in CHECKLISTS) return (checkSelections[key as ChecklistId] ?? []).includes('unsure')
    return state.answers[key] === 'U'
  }

  function reconcileChecklists(): void {
    for (const cid of CHECKLIST_IDS) {
      const def = CHECKLISTS[cid]
      const active = !def.when || def.when({ visible: state.visible, answers: state.answers })
      if (!active) {
        checkSelections[cid] = []
        continue
      }
      const sel = checkSelections[cid] ?? []
      if (sel.length) {
        const derived = def.derive(sel)
        const consistent = Boolean(derived) && Object.entries(derived!).every(([qid, code]) => state.answers[qid] === code)
        if (!consistent) checkSelections[cid] = def.hydrateFromAnswers(state.answers)
      } else if (def.targets.some(qid => state.answers[qid] !== undefined)) {
        checkSelections[cid] = def.hydrateFromAnswers(state.answers)
      }
    }
  }

  function ensureChecklistSelections(): void {
    for (const cid of CHECKLIST_IDS) {
      const def = CHECKLISTS[cid]
      const active = !def.when || def.when({ visible: state.visible, answers: state.answers })
      if (!active) continue
      if (!checkSelections[cid]?.length && def.targets.some(qid => state.answers[qid] !== undefined)) {
        checkSelections[cid] = def.hydrateFromAnswers(state.answers)
      }
    }
  }

  function show(body: HTMLElement, keepPosition = false, afterMount?: () => void): void {
    if (!current()) return
    const enteringFocus = viewKind === 'FORM' && !document.body.classList.contains('survey-focus-mode')
    if (viewKind !== 'FORM') clearFormShortcuts()
    closeGlossaryPopover()
    clearResetEscape()
    setNavigationState({ activeHomeView: false, activeInfoPage: null })
    updateNavActive(null)
    updateSessionBar()
    syncUrgentVisibility(viewKind)
    renderNotice()
    const mount = () => {
      document.body.classList.toggle('survey-focus-mode', viewKind === 'FORM')
      if (!keepPosition && viewKind !== 'FORM') {
        if (enterDirection === 'next') body.classList.add('is-view-enter-next')
        else if (enterDirection === 'prev') body.classList.add('is-view-enter-prev')
        else body.classList.add('is-view-enter')
        enterDirection = 'none'
      }
      main.replaceChildren(body)
      if (!keepPosition) {
        if (viewKind !== 'FORM') main.focus({ preventScroll: true })
        window.scrollTo(0, 0)
      }
      afterMount?.()
    }
    if (enteringFocus) withViewTransition(mount)
    else mount()
  }

  function applyScopeCode(code: 'N' | 'U'): void {
    clearAuto()
    pendingScopeCode = null
    state = normalize({ ...state.answers, S01: code })
    checkSelections = hydrateChecklists(state.answers)
    latestReport = null
    invalidIds.clear()
    revisit.clear()
    pendingBranchLoss = null
    scopePanelOpen = false
    mode = 'briefing'
    setBeforeUnload(hasAnyAnswer())
    renderForm({ keepScroll: true, focus: 'start' })
  }

  function setScopeCode(code: 'N' | 'U'): void {
    const hasProgress = Object.keys(state.answers).some(id => id !== 'S01' && Boolean(state.answers[id]))
    if (hasProgress) {
      clearAuto()
      pendingScopeCode = code
      scopePanelOpen = true
      renderForm({ keepScroll: true, focus: 'scope' })
      return
    }
    applyScopeCode(code)
  }

  function startSurvey(): void {
    clearAuto()
    pendingScopeCode = null
    state = state.answers.S01 === 'Y'
      ? state
      : normalize({ ...state.answers, S01: 'Y' })
    reconcileChecklists()
    const seq = getSequence()
    if (!currentKey || !seq.screens.some(s => s.key === currentKey)) {
      currentKey = seq.screens[0]?.key ?? ''
    }
    if (!currentKey) {
      openReport()
      return
    }
    mode = 'question'
    pendingBranchLoss = null
    explainOpen = false
    drawerOpen = false
    scopePanelOpen = false
    animDir = 'next'
    renderForm({ keepScroll: false, focus: 'heading' })
  }

  function navigateToScreen(key: string, dir: 'next' | 'prev'): void {
    clearAuto()
    const seq = getSequence()
    if (!seq.screens.some(s => s.key === key)) return
    invalidIds.clear()
    pendingBranchLoss = null
    explainOpen = false
    drawerOpen = false
    mode = 'question'
    currentKey = key
    animDir = dir
    renderForm({ keepScroll: false, focus: 'heading' })
  }

  function stepNext(): void {
    clearAuto()
    if (!current()) return
    if (mode === 'briefing') {
      if (state.answers.S01 === 'N' || state.answers.S01 === 'U') return
      startSurvey()
      return
    }
    if (pendingBranchLoss) return
    if (!screenAnswered(currentKey)) return
    const seq = getSequence()
    const idx = seq.screens.findIndex(s => s.key === currentKey)
    if (idx < 0 || idx >= seq.screens.length - 1) {
      openReport()
      return
    }
    navigateToScreen(seq.screens[idx + 1].key, 'next')
  }

  function stepPrev(): void {
    clearAuto()
    if (mode !== 'question') return
    const seq = getSequence()
    const idx = seq.screens.findIndex(s => s.key === currentKey)
    if (idx <= 0) {
      pendingBranchLoss = null
      explainOpen = false
      drawerOpen = false
      mode = 'briefing'
      animDir = 'prev'
      renderForm({ keepScroll: false, focus: 'heading' })
      return
    }
    navigateToScreen(seq.screens[idx - 1].key, 'prev')
  }

  function droppedChaptersFor(ids: readonly string[]): string[] {
    return [...new Set(ids.map(qid => chapterOfScreen(qid)?.title ?? 'Chuyên đề khác'))]
  }

  function applyPatchSafely(
    key: string,
    patch: Record<string, string>,
    nextSelections: { id: ChecklistId; selections: string[] } | null,
    autoAdvance: boolean,
    focusChoice?: string | null,
  ): void {
    clearAuto()
    const after = normalize({ ...state.answers, ...patch })
    const droppedAnswered = state.visible.filter(
      qid => !after.visible.includes(qid) && Boolean(state.answers[qid]) && !(qid in patch),
    )
    if (droppedAnswered.length >= 1) {
      const droppedChapters = droppedChaptersFor(droppedAnswered)
      pendingBranchLoss = {
        key,
        patch,
        nextSelections: nextSelections ?? undefined,
        choiceKey: focusChoice ?? null,
        droppedIds: droppedAnswered,
        droppedChapters,
      }
      explainOpen = false
      renderForm({ keepScroll: true, focus: 'branch' })
      return
    }
    commitPatch(key, patch, nextSelections, autoAdvance, focusChoice)
  }

  function applyClearChecklist(cid: ChecklistId, focusChoice: string | null): void {
    clearAuto()
    const def = CHECKLISTS[cid]
    const raw: Record<string, string> = {}
    for (const [qid, code] of Object.entries(state.answers)) {
      if (typeof code === 'string') raw[qid] = code
    }
    for (const target of def.targets) delete raw[target]
    const after = normalize(raw)
    const targetSet = new Set(def.targets)
    const droppedAnswered = state.visible.filter(
      qid => !targetSet.has(qid) && !after.visible.includes(qid) && Boolean(state.answers[qid]),
    )
    if (droppedAnswered.length >= 1) {
      const droppedChapters = droppedChaptersFor(droppedAnswered)
      pendingBranchLoss = {
        key: cid,
        rawNext: after,
        nextSelections: { id: cid, selections: [] },
        choiceKey: focusChoice,
        droppedIds: droppedAnswered,
        droppedChapters,
      }
      explainOpen = false
      renderForm({ keepScroll: true, focus: 'branch' })
      return
    }
    const dropped = droppedAnswered
    const cleared = after.visible.filter(qid => Boolean(state.answers[qid]) && !after.answers[qid])
    commitTransition(after, cid, { id: cid, selections: [] }, false, focusChoice, dropped, cleared, [], undefined)
  }

  function commitPatch(
    key: string,
    patch: Record<string, string>,
    nextSelections: { id: ChecklistId; selections: string[] } | null,
    autoAdvance: boolean,
    focusChoice?: string | null,
  ): void {
    clearAuto()
    let result: ReturnType<typeof changeMany>
    try {
      result = changeMany(state, patch)
    } catch {
      return
    }
    const { next, dropped, cleared, affected } = result
    commitTransition(next, key, nextSelections, autoAdvance, focusChoice, dropped, cleared, affected, patch)
  }

  function commitTransition(
    next: SurveyState,
    key: string,
    nextSelections: { id: ChecklistId; selections: string[] } | null,
    autoAdvance: boolean,
    focusChoice: string | null | undefined,
    dropped: string[],
    cleared: string[],
    affected: Iterable<string>,
    patch?: Record<string, string>,
  ): void {
    const oldSeq = getSequence()
    const oldIdx = oldSeq.screens.findIndex(s => s.key === currentKey)
    const prevState = state
    const added = next.visible.filter(qid => !prevState.visible.includes(qid))
    state = next
    if (nextSelections) checkSelections[nextSelections.id] = [...nextSelections.selections]
    reconcileChecklists()
    latestReport = null
    pendingBranchLoss = null
    invalidIds.delete(key)
    revisit.delete(key)
    for (const id of [...dropped, ...cleared]) {
      revisit.delete(id)
      invalidIds.delete(id)
    }
    for (const id of affected) revisit.add(id)
    setBeforeUnload(hasAnyAnswer())

    const newSeq = getSequence()
    if (!newSeq.screens.some(s => s.key === currentKey)) {
      const fallbackIdx = Math.max(0, Math.min(oldIdx < 0 ? 0 : oldIdx, newSeq.screens.length - 1))
      currentKey = newSeq.screens[fallbackIdx]?.key ?? ''
    }
    if (!currentKey) {
      openReport()
      return
    }

    const msgs = [
      dropped.length ? UI_COPY.survey.branchDroppedMsg : '',
      cleared.length ? UI_COPY.survey.clearedOptionMsg : '',
      added.length ? UI_COPY.survey.branchAddedMsg(added.length) : '',
    ].filter(Boolean)
    const noticeText = msgs.join(' ')

    renderForm({
      keepScroll: true,
      focus: focusChoice ? 'choice' : 'heading',
      focusChoice: focusChoice ?? null,
    })
    renderNotice(noticeText)

    const pauseForUrgent = key === 'S02' && patch?.S02 === 'Y'
    if (autoAdvance && !pauseForUrgent && added.length === 0 && !(key in CHECKLISTS) && !prefersReducedMotion()) {
      const settledKey = currentKey
      autoTimer = window.setTimeout(() => {
        autoTimer = undefined
        if (!current()) return
        if (pendingBranchLoss || currentKey !== settledKey) return
        stepNext()
        if (noticeText) renderNotice(noticeText)
      }, 650)
    }
  }

  function toggleChecklistItem(cid: ChecklistId, itemId: string): void {
    const def = CHECKLISTS[cid]
    const item = def.items.find(i => i.id === itemId)
    if (!item) return
    const itemIdx = def.items.findIndex(i => i.id === itemId)
    const focusChoice = KEYS[itemIdx] ?? null
    const cur = (checkSelections[cid] ?? []).filter(id => id !== CLOUD_UNSPECIFIED_SELECTION)
    let nextSel: string[]
    if (item.exclusive) {
      nextSel = cur.includes(itemId) ? [] : [itemId]
    } else {
      const exclusiveIds = new Set(def.items.filter(i => i.exclusive).map(i => i.id))
      nextSel = cur.filter(id => !exclusiveIds.has(id))
      if (nextSel.includes(itemId)) nextSel = nextSel.filter(id => id !== itemId)
      else nextSel = [...nextSel, itemId]
    }
    const derived = def.derive(nextSel)
    if (!derived) {
      applyClearChecklist(cid, focusChoice)
      return
    }
    applyPatchSafely(cid, derived, { id: cid, selections: nextSel }, false, focusChoice)
  }

  function unlockCloudAndSelect(id: string, code: string): void {
    clearAuto()
    invalidIds.clear()
    latestReport = null
    pendingBranchLoss = null
    try {
      const { next } = changeMany(state, { C01: 'Y', [id]: code })
      state = next
    } catch {
      return
    }
    checkSelections.CHK_CLOUD = [CLOUD_UNSPECIFIED_SELECTION]
    reconcileChecklists()
    revisit.delete(id)
    setBeforeUnload(hasAnyAnswer())
    mode = 'question'
    currentKey = id
    explainOpen = false
    const optIdx = question(id).options.findIndex(o => o.code === code)
    const focusChoice = KEYS[optIdx] ?? null
    renderForm({ keepScroll: true, focus: 'choice', focusChoice })
    renderNotice(UI_COPY.survey.switchedToCloudNotice)
  }

  function renderExitActions(actionsEl: HTMLElement): void {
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
        checkSelections = hydrateChecklists(state.answers)
        invalidIds.clear()
        revisit.clear()
        latestReport = null
        setBeforeUnload(hasAnyAnswer())
        openReport()
      }, 'btn-sm btn-dev-util')
      randomBtn.id = 'sheet-random-btn'
      nodes.push(randomBtn)
    }
    actionsEl.replaceChildren(...nodes)
  }

  function showResetConfirm(actionsEl: HTMLElement): void {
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

    setResetEscapeHandler((e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return
      e.preventDefault()
      renderExitActions(actionsEl)
      actionsEl.querySelector<HTMLButtonElement>('.btn-reset-flow')?.focus()
    })
  }

  function reset(): void {
    if (!hasAnyAnswer()) {
      begin()
      return
    }
    const actionsEl = main.querySelector<HTMLElement>('.tf-drawer-actions')
    if (actionsEl) showResetConfirm(actionsEl)
    else begin()
  }

  function edit(id: string, opts?: EditQuestionOptions): void {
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
    const mapped = checklistIdForQuestion(id)
    const target = mapped ?? id
    ensureChecklistSelections()
    const seq = getSequence()
    currentKey = seq.screens.some(s => s.key === target) ? target : (seq.screens[0]?.key ?? '')
    mode = 'question'
    pendingBranchLoss = null
    pendingScopeCode = null
    explainOpen = false
    viewKind = 'FORM'
    drawerOpen = false
    invalidIds.clear()
    animDir = 'next'
    renderForm({ keepScroll: false, focus: 'heading' })
  }

  function handleReturnToResults(): void {
    if (!current()) return
    if (state.answers.S01 !== 'Y') {
      returnToResults = false
      returnRuleId = null
      mode = 'briefing'
      renderForm({ keepScroll: false, focus: 'heading' })
      return
    }
    const problem = issues(state)
    if (!problem) {
      enterDirection = 'next'
      openReport(returnRuleId, UI_COPY.survey.resultsUpdatedNotice)
      return
    }
    if (problem.mode === 'INCOMPLETE' && problem.errors.length) {
      for (const id of problem.errors) invalidIds.add(id)
      const first = problem.errors[0]
      const target = checklistIdForQuestion(first) ?? first
      const seq = getSequence()
      if (seq.screens.some(s => s.key === target)) {
        if (target !== currentKey) {
          animDir = 'next'
          currentKey = target
          mode = 'question'
          renderForm({ keepScroll: false, focus: 'heading' })
        } else {
          renderForm({ keepScroll: true, focus: 'heading' })
        }
      }
      renderNotice(UI_COPY.survey.newQuestionsRequiredNotice(problem.errors.length))
    }
  }

  function openReport(targetRuleId?: string | null, noticeText?: string): void {
    const currentAge = age()
    const result = evaluate(state.answers, new Date(), flow, edition, currentAge)
    if (result.mode === 'REPORT') {
      clearAuto()
      returnToResults = false
      returnRuleId = null
      latestReport = result.report
      viewKind = 'REPORT'
      pendingBranchLoss = null
      drawerOpen = false
      const opProfile = activeOperationalProfile()
      show(results(result.report, edit, current, targetRuleId, {
        onStartAnother: reset,
        onOpenSummary: () => summary(),
        operationalProfile: opProfile,
      }))
      if (noticeText) renderNotice(noticeText)
    } else if (result.mode === 'INCOMPLETE' && result.errors.length) {
      for (const id of result.errors) invalidIds.add(id)
      const first = result.errors[0]
      const target = checklistIdForQuestion(first) ?? first
      const seq = getSequence()
      if (seq.screens.some(s => s.key === target)) {
        animDir = 'next'
        currentKey = target
        mode = 'question'
        renderForm({ keepScroll: false, focus: 'heading' })
      }
      renderNotice(UI_COPY.survey.newQuestionsRequiredNotice(result.errors.length))
    } else if (result.mode === 'OUT' || result.mode === 'UNSURE') {
      mode = 'briefing'
      renderForm({ keepScroll: false, focus: 'heading' })
    } else {
      blocked(resolveBlockedReason(new Date(), currentAge))
    }
  }

  function summary(): void {
    const problem = issues(state)
    if (problem?.mode === 'INCOMPLETE') {
      edit(problem.errors[0])
      return
    }
    if (state.answers.S01 !== 'Y') {
      mode = 'briefing'
      renderForm({ keepScroll: false, focus: 'heading' })
      return
    }
    viewKind = 'SUMMARY'
    const backToReport = () => {
      if (latestReport) {
        viewKind = 'REPORT'
        show(results(latestReport, edit, current, null, {
          onStartAnother: reset,
          onOpenSummary: () => summary(),
          operationalProfile: activeOperationalProfile(),
        }))
      } else {
        openReport()
      }
    }
    const body = renderSummaryView({
      flowLabel: UI_COPY.survey.scopeLabel,
      state,
      revisit,
      onEdit: id => edit(id, { fromResults: true }),
      onBack: backToReport,
      onViewResults: backToReport,
    })
    show(body)
  }

  function form(keepPosition = false): void {
    viewKind = 'FORM'
    renderForm({ keepScroll: keepPosition, focus: keepPosition ? 'none' : 'heading' })
  }

  setActiveSession({
    label: () => {
      const flowLabel = UI_COPY.survey.scopeLabel
      if (viewKind === 'REPORT') return `Kết quả · ${flowLabel}`
      if (viewKind === 'SUMMARY') return `Rà soát câu trả lời · ${flowLabel}`
      if (mode === 'briefing') return `Mở đầu · ${flowLabel}`
      const seq = getSequence()
      const idx = seq.screens.findIndex(s => s.key === currentKey)
      const chap = seq.activeChapters.find(c => c.activeItems.includes(currentKey)) ?? seq.activeChapters[0]
      const chapPos = seq.activeChapters.findIndex(c => c.id === chap?.id) + 1
      const pos = idx >= 0 ? idx + 1 : 1
      const total = seq.screens.length
      return `Câu ${pos}/${Math.max(1, total)} (chuyên đề ${Math.max(1, chapPos)}/${Math.max(1, seq.activeChapters.length)}) · ${flowLabel}`
    },
    returnLabel: () => {
      if (viewKind === 'REPORT') return UI_COPY.sessionBar.resumeResultBtn
      if (viewKind === 'SUMMARY') return UI_COPY.sessionBar.resumeSummaryBtn
      return UI_COPY.sessionBar.resumeBtn
    },
    resume: () => {
      if (!current()) return
      if (viewKind === 'REPORT' && latestReport) {
        show(results(latestReport, edit, current, null, {
          onStartAnother: reset,
          onOpenSummary: () => summary(),
          operationalProfile: activeOperationalProfile(),
        }))
      } else if (viewKind === 'SUMMARY') {
        summary()
      } else {
        form()
      }
    },
    reset,
    hasAnswers: hasAnyAnswer,
  })

  function drawerFocusables(drawer: HTMLElement): HTMLElement[] {
    return Array.from(
      drawer.querySelectorAll<HTMLElement>('button:not(:disabled), [href], [tabindex]:not([tabindex="-1"])'),
    ).filter(el => !el.hasAttribute('hidden'))
  }

  function handleKeydown(e: KeyboardEvent): void {
    if (e.metaKey || e.ctrlKey) return
    const activeEl = document.activeElement as HTMLElement | null
    const tag = activeEl?.tagName?.toLowerCase() ?? ''
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || activeEl?.isContentEditable) return

    if (e.key === 'Escape') {
      if (main.querySelector('.reset-confirm-bar')) return
      const glossaryPop = document.getElementById('glossary-popover')
      if (glossaryPop && !glossaryPop.hidden) return
      if (pendingScopeCode) {
        e.preventDefault()
        pendingScopeCode = null
        renderForm({ keepScroll: true, focus: 'scope' })
        return
      }
      if (drawerOpen) {
        e.preventDefault()
        drawerOpen = false
        renderForm({ keepScroll: true, focus: 'toc' })
        return
      }
      if (pendingBranchLoss) {
        e.preventDefault()
        const choice = pendingBranchLoss.choiceKey ?? null
        pendingBranchLoss = null
        renderForm({ keepScroll: true, focus: choice ? 'choice' : 'heading', focusChoice: choice })
        return
      }
      if (explainOpen) {
        e.preventDefault()
        explainOpen = false
        renderForm({ keepScroll: true, focus: 'explain' })
      }
      return
    }
    if (drawerOpen) {
      if (e.key === 'Tab') {
        const drawer = main.querySelector<HTMLElement>('#tf-topic-drawer')
        if (!drawer) return
        const focusables = drawerFocusables(drawer)
        if (!focusables.length) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        const inside = Boolean(activeEl && drawer.contains(activeEl))
        if (!inside) {
          e.preventDefault()
          first.focus()
        } else if (e.shiftKey && activeEl === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && activeEl === last) {
          e.preventDefault()
          first.focus()
        }
      }
      return
    }

    const isCheckedRadio = activeEl?.getAttribute('role') === 'radio' && activeEl.getAttribute('aria-checked') === 'true'
    const isChecklistChoice = Boolean(activeEl?.classList.contains('tf-choice') && activeEl.hasAttribute('aria-pressed'))
    if (e.key === 'Enter' && ((tag !== 'button' && tag !== 'a') || isCheckedRadio || (isChecklistChoice && screenAnswered(currentKey)))) {
      if (mode === 'briefing') {
        if (state.answers.S01 !== 'N' && state.answers.S01 !== 'U') {
          e.preventDefault()
          startSurvey()
        }
      } else if (mode === 'question' && screenAnswered(currentKey) && !pendingBranchLoss) {
        e.preventDefault()
        stepNext()
      }
      return
    }
    if (e.altKey && e.key === 'ArrowLeft') {
      if (mode === 'question') {
        e.preventDefault()
        stepPrev()
      }
      return
    }
    if (e.altKey && e.key === 'ArrowRight') {
      if (mode === 'question' && screenAnswered(currentKey) && !pendingBranchLoss) {
        e.preventDefault()
        stepNext()
      }
      return
    }
    if (mode === 'question' && !e.altKey && !pendingBranchLoss) {
      const allowedTarget = !activeEl || activeEl === document.body ||
        activeEl.id === 'tf-question-title' || Boolean(activeEl.closest?.('.tf-choices'))
      if (!allowedTarget) return
      const upper = e.key.length === 1 ? e.key.toUpperCase() : ''
      let keyIdx = KEYS.indexOf(upper)
      if (keyIdx < 0 && /^[1-8]$/.test(e.key)) keyIdx = Number(e.key) - 1
      if (keyIdx >= 0) {
        const btn = main.querySelector<HTMLButtonElement>(`[data-choice-key="${KEYS[keyIdx]}"]`)
        if (btn && !btn.disabled) {
          e.preventDefault()
          btn.click()
        }
      }
    }
  }

  function renderBriefing(animate: boolean): HTMLElement {
    const supportsVt = typeof (document as Document & { startViewTransition?: unknown }).startViewTransition === 'function'
    const enteringFocus = !document.body.classList.contains('survey-focus-mode')
    const animClass = animate && !(enteringFocus && supportsVt)
      ? (animDir === 'prev' ? ' tf-anim-prev' : ' tf-anim-next')
      : ''
    const col = elClass('div', `tf-column is-briefing${animClass}`)

    const intro = elClass('div', 'tf-brief-intro')
    const h1 = elClass('h1', 'tf-h1 is-cover')
    h1.id = 'tf-briefing-title'
    h1.tabIndex = -1
    h1.textContent = UI_COPY.survey.briefingTitle
    intro.append(h1, elClass('p', 'tf-cover-lead', UI_COPY.survey.briefingLead))

    const outOfScope = state.answers.S01 === 'N' || state.answers.S01 === 'U'
    const hasProgress = Object.keys(state.answers).some(id => id !== 'S01')
    const startBtn = mkBtn(
      'tf-btn tf-btn-primary',
      outOfScope
        ? UI_COPY.survey.outOfScopeEditBtn
        : hasProgress ? UI_COPY.survey.briefingResumeBtn : UI_COPY.survey.briefingStartBtn,
      svgIcon('arrow-right', 'ic ic-sm'),
    )
    startBtn.id = 'tf-start-btn'
    startBtn.disabled = false
    startBtn.onclick = () => {
      if (state.answers.S01 === 'N' || state.answers.S01 === 'U') {
        state = normalize({ ...state.answers, S01: 'Y' })
        reconcileChecklists()
      }
      startSurvey()
    }
    const actionLeft = elClass(
      'div',
      'tf-action-left',
      startBtn,
      elClass('span', 'tf-enter-hint', UI_COPY.survey.enterHint, elClass('span', 'tf-kbd', 'Enter')),
    )
    intro.append(elClass('div', 'tf-action-row tf-brief-actions', actionLeft))

    const scopeAlt = mkBtn('tf-link-btn', UI_COPY.survey.scopeAltBtn)
    scopeAlt.id = 'tf-scope-alt-btn'
    scopeAlt.setAttribute('aria-expanded', String(scopePanelOpen))
    scopeAlt.onclick = () => {
      scopePanelOpen = !scopePanelOpen
      if (!scopePanelOpen) pendingScopeCode = null
      renderForm({ keepScroll: true, focus: 'scope' })
    }
    const scopeLine = elClass(
      'div',
      'tf-scope-line',
      elClass('span', 'tf-scope-note', UI_COPY.survey.briefingScopeNote),
      scopeAlt,
    )
    const scopeBox = elClass('div', 'tf-scope-alt', scopeLine)
    if (scopePanelOpen && !outOfScope) {
      if (pendingScopeCode) {
        const cancelBtn = mkBtn('tf-btn tf-btn-sm', UI_COPY.survey.scopeChangeCancelBtn)
        cancelBtn.id = 'tf-scope-change-cancel-btn'
        cancelBtn.onclick = () => {
          pendingScopeCode = null
          renderForm({ keepScroll: true, focus: 'scope' })
        }
        const confirmBtn = mkBtn('tf-btn tf-btn-sm tf-btn-ink', UI_COPY.survey.scopeChangeConfirmBtn)
        confirmBtn.id = 'tf-scope-change-confirm-btn'
        confirmBtn.onclick = () => {
          if (pendingScopeCode) applyScopeCode(pendingScopeCode)
        }
        const panel = elClass(
          'div',
          'tf-alert is-warning',
          elClass('p', 'tf-alert-head', svgIcon('alert', 'ic ic-sm'), UI_COPY.survey.scopeChangeTitle),
          elClass('p', 'tf-alert-body', UI_COPY.survey.scopeChangeConfirm(pendingScopeCode)),
          elClass('div', 'tf-alert-actions', cancelBtn, confirmBtn),
        )
        panel.setAttribute('role', 'alert')
        scopeBox.append(panel)
      } else {
        const outBtn = mkBtn('tf-btn tf-btn-sm', UI_COPY.survey.scopeOutBtn)
        outBtn.id = 'tf-scope-out-btn'
        outBtn.onclick = () => setScopeCode('N')
        const unsureBtn = mkBtn('tf-btn tf-btn-sm', UI_COPY.survey.scopeUnsureBtn)
        unsureBtn.id = 'tf-scope-unsure-btn'
        unsureBtn.onclick = () => setScopeCode('U')
        const panel = elClass(
          'div',
          'tf-alert',
          elClass('p', 'tf-alert-head', svgIcon('info', 'ic ic-sm'), UI_COPY.survey.scopeAltTitle),
          elClass('p', 'tf-alert-body', UI_COPY.survey.scopeAltBody),
          elClass('div', 'tf-alert-actions', outBtn, unsureBtn),
        )
        panel.setAttribute('role', 'status')
        scopeBox.append(panel)
      }
    }
    if (outOfScope) {
      const guide = elClass(
        'div',
        'tf-alert is-warning',
        elClass(
          'p',
          'tf-alert-head',
          svgIcon('info', 'ic ic-sm'),
          state.answers.S01 === 'N' ? UI_COPY.survey.outOfScopeTitleN : UI_COPY.survey.outOfScopeTitleU,
        ),
        elClass('p', 'tf-alert-body', UI_COPY.survey.outOfScopeBody),
      )
      guide.id = 'S01-scope-guide'
      guide.setAttribute('role', 'status')
      scopeBox.append(guide)
    }
    intro.append(scopeBox)

    intro.append(
      elClass(
        'div',
        'tf-brief-facts',
        elClass('span', 'tf-brief-fact', svgIcon('clock', 'ic ic-sm'), UI_COPY.survey.briefingDuration),
        elClass('span', 'tf-brief-fact', svgIcon('lock', 'ic ic-sm'), UI_COPY.survey.briefingPrivacy),
      ),
    )

    const map = elClass('aside', 'tf-brief-map')
    map.setAttribute('aria-label', UI_COPY.survey.briefingMapAria)
    map.append(
      elClass(
        'div',
        'tf-brief-map-head',
        elClass('span', 'tf-brief-map-title', UI_COPY.survey.briefingMapHeading),
        elClass('span', 'tf-brief-map-sub', UI_COPY.survey.briefingAdaptiveHeading),
      ),
    )
    const list = elClass('ol', 'tf-brief-list')
    SURVEY_CHAPTERS.forEach((c, idx) => {
      const isCore = idx === 0
      const item = elClass(
        'li',
        isCore ? 'tf-brief-item is-core' : 'tf-brief-item',
        elClass('span', 'tf-brief-num', c.num),
        elClass('span', 'tf-brief-name', c.title),
        ...(isCore ? [elClass('span', 'tf-brief-core-tag', UI_COPY.survey.briefingCoreBadge)] : []),
      )
      list.append(item)
    })
    map.append(list)

    col.append(intro, map)
    return col
  }

  function buildReturnContext(): HTMLElement {
    const missingAll = state.visible.filter(id => !state.answers[id]).length
    const label = missingAll
      ? UI_COPY.survey.fillNewQuestionsBtn(missingAll)
      : UI_COPY.survey.updateAndReturnBtn
    const btn = mkBtn('tf-btn tf-btn-sm', label)
    btn.id = 'sheet-return-results-btn'
    btn.onclick = handleReturnToResults
    return elClass(
      'div',
      'tf-return-context',
      elClass('span', 'tf-return-label', svgIcon('info', 'ic ic-xs'), el('span', UI_COPY.survey.editingFromResultsBanner)),
      btn,
    )
  }

  function buildUrgentInlineAlert(): HTMLElement | null {
    if (currentKey !== 'S02' || state.answers.S02 !== 'Y') return null
    const incident = policy.rules.find(r => r.id === 'SC01')
    const body = elClass('p', 'tf-alert-body')
    body.append(annotateText(incident?.action ?? UI_COPY.survey.urgentInlineBody))
    const box = elClass(
      'div',
      'tf-alert is-danger',
      elClass('p', 'tf-alert-head', svgIcon('alert', 'ic ic-sm'), UI_COPY.survey.urgentInlineTitle),
      body,
    )
    box.id = 'S02-urgent'
    box.setAttribute('role', 'alert')
    return box
  }

  function buildPendingBranchAlert(): HTMLElement | null {
    if (!pendingBranchLoss || pendingBranchLoss.key !== currentKey) return null
    const pend = pendingBranchLoss
    const confirm = mkBtn('tf-btn tf-btn-sm tf-btn-ink', UI_COPY.survey.branchLossConfirm(pend.droppedIds.length))
    confirm.id = 'tf-branch-confirm'
    confirm.onclick = () => {
      if (pend.rawNext) {
        const dropped = state.visible.filter(qid => !pend.rawNext!.visible.includes(qid))
        const cleared = pend.rawNext.visible.filter(qid => Boolean(state.answers[qid]) && !pend.rawNext!.answers[qid])
        commitTransition(pend.rawNext, pend.key, pend.nextSelections ?? null, false, null, dropped, cleared, [])
      } else if (pend.patch) {
        commitPatch(pend.key, pend.patch, pend.nextSelections ?? null, false, null)
      }
    }
    const keep = mkBtn('tf-btn tf-btn-sm', UI_COPY.survey.branchLossKeep)
    keep.id = 'tf-branch-keep'
    keep.onclick = () => {
      const choice = pendingBranchLoss?.choiceKey ?? null
      pendingBranchLoss = null
      renderForm({ keepScroll: true, focus: choice ? 'choice' : 'heading', focusChoice: choice })
    }
    const droppedLabels = pend.droppedIds.map(id => getQuestionShortLabel(id, 'câu đã trả lời')).join(', ')
    const box = elClass(
      'div',
      'tf-alert is-warning',
      elClass('p', 'tf-alert-head', svgIcon('alert', 'ic ic-sm'), UI_COPY.survey.branchLossTitle(pend.droppedIds.length)),
      elClass('p', 'tf-alert-body', UI_COPY.survey.branchLossBody(pend.droppedChapters.join(', '), droppedLabels)),
      elClass('div', 'tf-alert-actions', confirm, keep),
    )
    box.setAttribute('role', 'alert')
    box.tabIndex = -1
    return box
  }

  function renderQuestionScreen(idx: number, animate: boolean): HTMLElement {
    const key = currentKey
    const def = key in CHECKLISTS ? CHECKLISTS[key as ChecklistId] : null
    const q = def ? null : question(key)
    const total = getSequence().screens.length
    const pos = idx + 1
    const title = def ? def.title : getQuestionDisplayTitle(key, q!.title)
    const subtitle = def ? def.subtitle : firstSentence(q!.help)
    const canProceed = screenAnswered(key)
    const col = elClass(
      'div',
      `tf-column${animate ? (animDir === 'prev' ? ' tf-anim-prev' : ' tf-anim-next') : ''}`,
    )
    if (returnToResults) col.append(buildReturnContext())

    const wrap = elClass('div', 'tf-q-wrap')
    const numBadge = elClass('span', 'tf-q-num-badge', String(pos))
    numBadge.setAttribute('aria-label', UI_COPY.survey.questionPosAria(pos, total))
    wrap.append(numBadge)

    const h1 = elClass('h1', 'tf-h1')
    h1.id = 'tf-question-title'
    h1.tabIndex = -1
    h1.append(def ? annotateText(title) : annotateText(title, { questionId: key }))
    wrap.append(h1)
    const sub = elClass('p', 'tf-subtitle')
    sub.append(def ? annotateText(subtitle) : annotateText(subtitle, { questionId: key }))
    wrap.append(sub)

    const hasError = invalidIds.has(key) && !canProceed
    let choices: HTMLElement
    let mappingStrip: HTMLElement | null = null
    let unlockAction: HTMLElement | null = null
    const pendingChoice = pendingBranchLoss?.key === key ? pendingBranchLoss.choiceKey : null

    if (def) {
      const sel = checkSelections[def.id] ?? []
      choices = elClass('div', 'tf-choices')
      choices.setAttribute('role', 'group')
      choices.setAttribute('aria-label', def.shortLabel)
      const makeChecklistChoice = (item: (typeof def.items)[number], i: number) => {
        const picked = sel.includes(item.id)
        const letter = KEYS[i] ?? String(i + 1)
        const btn = mkBtn(
          ['tf-choice', picked ? 'is-selected' : '', pendingChoice === letter ? 'is-pending' : ''].filter(Boolean).join(' '),
          elClass('span', 'tf-keycap', letter),
          elClass(
            'span',
            'tf-choice-body',
            elClass('span', 'tf-choice-label', item.label),
            elClass('span', 'tf-choice-hint', item.hint),
          ),
          elClass('span', 'tf-choice-check', svgIcon('check', 'ic ic-sm')),
        )
        btn.setAttribute('aria-pressed', String(picked))
        btn.dataset.choiceKey = letter
        btn.dataset.choiceId = item.id
        btn.onclick = () => toggleChecklistItem(def.id, item.id)
        return btn
      }
      if (def.id === 'CHK_DATA') {
        const groups: { key: string; label: string; kinds: readonly string[] }[] = [
          { key: 'basic', label: UI_COPY.survey.groupDataBasic, kinds: ['personal'] },
          { key: 'sensitive', label: UI_COPY.survey.groupDataSensitive, kinds: ['sensitive'] },
          { key: 'none', label: UI_COPY.survey.groupDataNone, kinds: ['none', 'unsure'] },
        ]
        for (const group of groups) {
          const groupEl = elClass('div', `tf-choice-group is-${group.key}`)
          const headingId = `chk-data-group-${group.key}`
          const heading = elClass('div', 'tf-choice-group-label', group.label)
          heading.id = headingId
          groupEl.setAttribute('role', 'group')
          groupEl.setAttribute('aria-labelledby', headingId)
          groupEl.append(heading)
          def.items.forEach((item, i) => {
            if (group.kinds.includes(item.kind)) groupEl.append(makeChecklistChoice(item, i))
          })
          choices.append(groupEl)
        }
      } else {
        def.items.forEach((item, i) => {
          choices.append(makeChecklistChoice(item, i))
        })
      }
      mappingStrip = elClass(
        'div',
        'tf-mapping-strip',
        elClass('div', 'tf-mapping-lead', svgIcon('shield', 'ic ic-sm'), el('span', def.summary(sel))),
      )
      mappingStrip.setAttribute('role', 'status')
      mappingStrip.setAttribute('aria-live', 'polite')
      mappingStrip.setAttribute('aria-label', UI_COPY.survey.mappingAria)
    } else {
      const currentCode = state.answers[key]
      const locked = disallowedOptions(state.answers, key)
      choices = elClass('div', 'tf-choices')
      choices.setAttribute('role', 'radiogroup')
      choices.setAttribute('aria-label', title)
      const radioBtns: HTMLButtonElement[] = []
      q!.options.forEach((opt, i) => {
        const letter = KEYS[i] ?? String(i + 1)
        const keycap = elClass('span', 'tf-keycap', letter)
        const body = elClass('span', 'tf-choice-body', elClass('span', 'tf-choice-label', opt.label))
        if (locked.has(opt.code)) {
          body.append(elClass('span', 'tf-choice-hint', UI_COPY.survey.lockedOptionReasonCloud))
          const lockedEl = elClass('div', 'tf-choice is-locked', keycap, body)
          lockedEl.setAttribute('role', 'radio')
          lockedEl.setAttribute('aria-checked', 'false')
          lockedEl.setAttribute('aria-disabled', 'true')
          lockedEl.dataset.lockedOption = opt.code
          if (key === 'X01' && opt.code === 'FZONE') {
            const unlock = mkBtn('tf-unlock-btn', UI_COPY.survey.lockedOptionSwitchCloudBtn)
            unlock.dataset.unlockOption = `${key}:${opt.code}`
            unlock.onclick = () => unlockCloudAndSelect(key, opt.code)
            unlockAction = unlock
          }
          choices.append(lockedEl)
          return
        }
        const selected = currentCode === opt.code
        const danger = key === 'S02' && opt.code === 'Y'
        const btn = mkBtn(
          ['tf-choice', selected ? 'is-selected' : '', danger ? 'is-danger' : '', pendingChoice === letter ? 'is-pending' : ''].filter(Boolean).join(' '),
          keycap,
          body,
          elClass('span', 'tf-choice-check', svgIcon('check', 'ic ic-sm')),
        )
        btn.setAttribute('role', 'radio')
        btn.setAttribute('aria-checked', String(selected))
        btn.dataset.choiceKey = letter
        btn.dataset.code = opt.code
        btn.dataset.tone = getOptionTone(key, opt.code)
        btn.onclick = (e: MouseEvent) => applyPatchSafely(key, { [key]: opt.code }, null, isPointerActivation(e), letter)
        choices.append(btn)
        radioBtns.push(btn)
      })
      const checked = radioBtns.find(b => b.getAttribute('aria-checked') === 'true') ?? radioBtns[0]
      for (const b of radioBtns) {
        b.tabIndex = b === checked ? 0 : -1
        b.onkeydown = (e: KeyboardEvent) => {
          if (e.altKey || e.ctrlKey || e.metaKey) return
          const idx = radioBtns.indexOf(b)
          if (idx < 0) return
          let target: HTMLButtonElement | undefined
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') target = radioBtns[(idx + 1) % radioBtns.length]
          else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') target = radioBtns[(idx - 1 + radioBtns.length) % radioBtns.length]
          else if (e.key === 'Home') target = radioBtns[0]
          else if (e.key === 'End') target = radioBtns[radioBtns.length - 1]
          if (!target) return
          e.preventDefault()
          e.stopPropagation()
          target.focus()
          target.click()
        }
      }
    }
    if (hasError) {
      const errEl = elClass('p', 'tf-field-error', svgIcon('alert', 'ic ic-xs'), el('span', UI_COPY.survey.missingField))
      errEl.id = `${key}-err`
      wrap.append(choices, errEl)
      choices.setAttribute('aria-describedby', errEl.id)
    } else {
      wrap.append(choices)
    }
    if (unlockAction) wrap.append(elClass('div', 'tf-unlock-row', unlockAction))
    if (mappingStrip) wrap.append(mappingStrip)
    const urgentInline = buildUrgentInlineAlert()
    if (urgentInline) wrap.append(urgentInline)
    const pendingAlert = buildPendingBranchAlert()
    if (pendingAlert) wrap.append(pendingAlert)

    const explainToggle = mkBtn(
      'tf-explain-toggle',
      svgIcon('info', 'ic ic-sm'),
      explainOpen ? UI_COPY.survey.explainCollapse : UI_COPY.survey.explainToggle,
    )
    explainToggle.id = 'tf-explain-toggle'
    explainToggle.setAttribute('aria-expanded', String(explainOpen))
    if (explainOpen) explainToggle.setAttribute('aria-controls', 'tf-explain-panel')
    explainToggle.onclick = () => {
      clearAuto()
      explainOpen = !explainOpen
      renderForm({ keepScroll: true, focus: 'explain' })
    }
    wrap.append(elClass('div', 'tf-action-row', explainToggle))

    if (explainOpen) {
      const panel = elClass('div', 'tf-explain-panel')
      panel.id = 'tf-explain-panel'
      if (def) {
        const p = el('p')
        p.append(annotateText(def.legalNote))
        panel.append(p, elClass('p', 'tf-explain-cites', def.cites))
      } else {
        const helpText = q!.help.trim()
        const subtitleText = subtitle.trim()
        const remainingHelp = subtitleText && helpText.startsWith(subtitleText)
          ? helpText.slice(subtitleText.length).trim()
          : helpText
        if (remainingHelp === helpText) {
          const p = el('p')
          p.append(annotateText(q!.help, { questionId: key }))
          panel.append(p)
        } else if (remainingHelp) {
          const p = el('p')
          p.append(annotateText(remainingHelp, { questionId: key }))
          panel.append(p)
        }
        const guide = elClass('p', 'tf-explain-cites')
        guide.append(annotateText(UI_COPY.survey.wholeUnitPrinciple))
        panel.append(guide)
        panel.append(elClass('p', 'tf-explain-cites', UI_COPY.survey.explainLeanCite(key)))
      }
      wrap.append(panel)
    }

    col.append(wrap)
    return col
  }

  function renderHeader(seq: SurveySequence, currentIdx: number): HTMLElement {
    const brand = mkBtn(
      'tf-brand',
      brandMarkSvg(),
      elClass('span', 'tf-brand-name', 'Tuân thủ số'),
      elClass('span', 'tf-brand-sep'),
      elClass('span', 'tf-brand-co', 'Qoreveil', elClass('span', 'tf-brand-x', '×'), 'Luật Tân Sơn'),
    )
    brand.setAttribute('aria-label', UI_COPY.survey.brandAria)
    // Brand click aligns with site header: return Home while preserving the paused session.
    brand.onclick = () => {
      clearAuto()
      pauseToHome()
    }

    const right = elClass('div', 'tf-header-right')
    if (mode !== 'briefing') {
      const chap = seq.activeChapters.find(c => c.activeItems.includes(currentKey)) ?? seq.activeChapters[0]
      const total = Math.max(1, seq.screens.length)
      const posLabel = `${Math.max(1, currentIdx + 1)}/${total}`
      const tocLabel = `${UI_COPY.survey.tocBtn} · ${posLabel}`
      const tocBtn = mkBtn('tf-util-btn', svgIcon('menu', 'ic ic-sm'), el('span', tocLabel))
      tocBtn.id = 'tf-toc-btn'
      if (chap) tocBtn.title = `${chap.title} · ${posLabel}`
      tocBtn.setAttribute('aria-label', `${UI_COPY.survey.tocBtn}${chap ? ` — ${chap.title}` : ''} · câu ${posLabel}`)
      tocBtn.setAttribute('aria-expanded', String(drawerOpen))
      tocBtn.setAttribute('aria-controls', 'tf-topic-drawer')
      tocBtn.onclick = () => {
        drawerOpen = !drawerOpen
        renderForm({ keepScroll: true, focus: drawerOpen ? 'drawer' : 'toc' })
      }
      const pauseBtn = mkBtn('tf-util-btn is-ghost', UI_COPY.survey.pauseBtn)
      pauseBtn.id = 'tf-pause-btn'
      pauseBtn.onclick = () => {
        clearAuto()
        pauseToHome()
      }
      right.append(tocBtn, pauseBtn)
    } else {
      const homeBtn = mkBtn(
        'tf-util-btn is-ghost tf-home-back-btn',
        svgIcon('arrow-left', 'ic ic-xs'),
        el('span', UI_COPY.survey.homeBtn),
      )
      homeBtn.id = 'tf-home-btn'
      homeBtn.onclick = () => pauseToHome()
      right.append(homeBtn)
    }
    return elClass('header', 'tf-header', brand, right)
  }

  function renderUrgentTopBar(): HTMLElement | null {
    if (state.answers.S02 !== 'Y') return null
    if (mode === 'briefing') return null
    if (mode === 'question' && currentKey === 'S02') return null
    const btn = mkBtn('tf-btn tf-btn-sm', UI_COPY.survey.urgentBarBtn)
    btn.onclick = () => navigateToScreen('S02', 'prev')
    const bar = elClass(
      'div',
      'tf-urgent-bar',
      elClass('span', 'tf-urgent-bar-lead', svgIcon('alert', 'ic ic-sm'), UI_COPY.survey.urgentBarText),
      btn,
    )
    bar.setAttribute('role', 'status')
    return bar
  }

  function renderFooter(seq: SurveySequence, currentIdx: number): HTMLElement | null {
    if (mode !== 'question') return null
    const isFirst = currentIdx <= 0
    const isLast = currentIdx >= seq.screens.length - 1
    const def = currentKey in CHECKLISTS
    const canNext = screenAnswered(currentKey) && !pendingBranchLoss
    const primaryLabel = isLast
      ? UI_COPY.survey.finishQuestionBtn
      : def ? UI_COPY.survey.checklistConfirmBtn : UI_COPY.survey.continueBtn
    const primaryBtn = mkBtn(
      'tf-btn tf-btn-ink',
      primaryLabel,
      svgIcon('arrow-right', 'ic ic-sm'),
    )
    primaryBtn.id = 'sheet-next-btn'
    primaryBtn.disabled = !canNext
    primaryBtn.onclick = stepNext
    const prevBtn = mkBtn('', svgIcon('chevron-down', 'ic tf-chevron-up'))
    prevBtn.disabled = isFirst
    prevBtn.setAttribute('aria-label', UI_COPY.survey.prevQuestionBtn)
    prevBtn.title = `${UI_COPY.survey.prevQuestionBtn} (Alt+←)`
    prevBtn.onclick = stepPrev
    const nextBtn = mkBtn('', svgIcon('chevron-down', 'ic'))
    nextBtn.disabled = !canNext
    nextBtn.setAttribute('aria-label', UI_COPY.survey.nextQuestionBtn)
    nextBtn.title = `${UI_COPY.survey.nextQuestionBtn} (Alt+→)`
    nextBtn.onclick = stepNext
    const optionCount = def
      ? CHECKLISTS[currentKey as ChecklistId].items.length
      : question(currentKey).options.length
    const keyRange = optionCount > 1 ? `A–${KEYS[Math.min(optionCount, KEYS.length) - 1]}` : 'A'
    const stepper = elClass('div', 'tf-stepper', prevBtn, nextBtn)
    stepper.setAttribute('role', 'group')
    stepper.setAttribute('aria-label', 'Chuyển câu trước hoặc sau')
    const actions = elClass(
      'div',
      'tf-footer-actions',
      elClass('span', 'tf-enter-hint', UI_COPY.survey.enterHint, elClass('span', 'tf-kbd', 'Enter')),
      primaryBtn,
      stepper,
    )
    return elClass(
      'footer',
      'tf-footer',
      elClass('span', 'tf-foot-meta', UI_COPY.survey.keyboardHint(keyRange)),
      actions,
    )
  }

  function buildDrawer(seq: SurveySequence): HTMLElement[] {
    const backdrop = elClass('div', 'tf-drawer-backdrop')
    backdrop.onclick = () => {
      drawerOpen = false
      renderForm({ keepScroll: true, focus: 'toc' })
    }
    const closeBtn = mkBtn('tf-util-btn is-ghost', svgIcon('close', 'ic'))
    closeBtn.id = 'tf-drawer-close'
    closeBtn.setAttribute('aria-label', UI_COPY.survey.drawerCloseAria)
    closeBtn.onclick = () => {
      drawerOpen = false
      renderForm({ keepScroll: true, focus: 'toc' })
    }
    const body = elClass('div', 'tf-drawer-body')
    for (const chap of SURVEY_CHAPTERS) {
      const active = seq.activeChapters.find(c => c.id === chap.id)
      if (!active) {
        body.append(
          elClass(
            'div',
            'tf-drawer-group',
            elClass(
              'div',
              'tf-drawer-chap is-hidden-chap',
              el('span', `${chap.num} · ${chap.title}`),
              el('span', UI_COPY.survey.drawerHiddenLabel),
            ),
          ),
        )
        continue
      }
      const doneCount = active.activeItems.filter(k => screenAnswered(k)).length
      const group = elClass(
        'div',
        'tf-drawer-group',
        elClass(
          'div',
          'tf-drawer-chap',
          el('span', `${chap.num} · ${chap.title}`),
          el('span', `${doneCount}/${active.activeItems.length}`),
        ),
      )
      for (const key of active.activeItems) {
        const isCurrent = mode === 'question' && currentKey === key
        const label = key in CHECKLISTS
          ? `${UI_COPY.survey.checklistPrefix}${CHECKLISTS[key as ChecklistId].shortLabel}`
          : getQuestionShortLabel(key, question(key)?.title ?? key)
        const qBtn = mkBtn(isCurrent ? 'tf-drawer-q is-current' : 'tf-drawer-q')
        qBtn.dataset.screenKey = key
        const status = key === 'S02' && state.answers.S02 === 'Y'
          ? 'danger'
          : screenUnknown(key)
            ? 'unknown'
            : screenAnswered(key) ? 'answered' : 'unanswered'
        const statusLabel = status === 'danger'
          ? UI_COPY.survey.drawerStatusDanger
          : status === 'unknown'
            ? UI_COPY.survey.drawerStatusUnknown
            : status === 'answered'
              ? UI_COPY.survey.drawerStatusAnswered
              : UI_COPY.survey.drawerStatusUnanswered
        const dot = elClass('span', `tf-drawer-dot is-${status}`)
        dot.setAttribute('aria-hidden', 'true')
        if (status === 'danger') dot.append(svgIcon('alert', 'ic'))
        else if (status === 'unknown') dot.append(svgIcon('info', 'ic'))
        else if (status === 'answered') dot.append(svgIcon('check', 'ic'))
        qBtn.append(el('span', label), elClass('span', 'sr-only', ` · ${statusLabel}`), dot)
        qBtn.onclick = () => {
          const currentIdx = seq.screens.findIndex(s => s.key === currentKey)
          const targetIdx = seq.screens.findIndex(s => s.key === key)
          const dir = currentIdx >= 0 && targetIdx < currentIdx ? 'prev' : 'next'
          navigateToScreen(key, dir)
        }
        group.append(qBtn)
      }
      body.append(group)
    }
    const actionsEl = elClass('div', 'tf-drawer-actions')
    renderExitActions(actionsEl)
    const drawer = elClass(
      'aside',
      'tf-drawer',
      elClass(
        'div',
        'tf-drawer-head',
        elClass('h2', 'tf-drawer-title', UI_COPY.survey.drawerTitle),
        closeBtn,
      ),
      body,
      elClass('div', 'tf-drawer-foot', actionsEl),
    )
    drawer.id = 'tf-topic-drawer'
    drawer.setAttribute('role', 'dialog')
    drawer.setAttribute('aria-modal', 'true')
    drawer.setAttribute('aria-label', UI_COPY.survey.drawerAria)
    return [backdrop, drawer]
  }

  function renderForm(opts: RenderOptions = {}): void {
    if (!current()) return
    clearAuto()
    viewKind = 'FORM'
    const seq = getSequence()
    if (mode === 'question' && !seq.screens.some(s => s.key === currentKey)) {
      currentKey = seq.screens[0]?.key ?? ''
    }
    const idx = seq.screens.findIndex(s => s.key === currentKey)
    const ratio = mode === 'briefing'
      ? 0.03
      : seq.screens.length
        ? Math.min(0.98, Math.max(0.05, (idx + 1) / seq.screens.length))
        : 0.03
    const fill = elClass('div', 'tf-top-progress-fill')
    fill.style.transform = `scaleX(${ratio.toFixed(3)})`
    const topProg = elClass('div', 'tf-top-progress', fill)
    topProg.setAttribute('role', 'progressbar')
    topProg.setAttribute('aria-label', 'Tiến độ khảo sát')
    topProg.setAttribute('aria-valuenow', String(Math.round(ratio * 100)))
    topProg.setAttribute('aria-valuemin', '0')
    topProg.setAttribute('aria-valuemax', '100')

    const header = renderHeader(seq, idx)
    const urgentBar = renderUrgentTopBar()
    const animate = !opts.keepScroll
    const bodyNode = mode === 'briefing' ? renderBriefing(animate) : renderQuestionScreen(idx, animate)
    const topAligned = mode === 'question' && (currentKey in CHECKLISTS)
    const mainEl = elClass('div', topAligned ? 'tf-main is-top-aligned' : 'tf-main', bodyNode)
    const footer = renderFooter(seq, idx)
    const shell = elClass('div', 'form-workbench tf-shell', topProg, header)
    const cancelAutoOnInspect = (e: Event) => {
      if ((e.target as HTMLElement | null)?.closest?.('.term-trigger')) clearAuto()
    }
    shell.addEventListener('pointerdown', cancelAutoOnInspect, true)
    shell.addEventListener('click', cancelAutoOnInspect, true)
    shell.dataset.mode = mode
    shell.dataset.screen = mode === 'briefing' ? 'briefing' : currentKey
    if (urgentBar) shell.append(urgentBar)
    shell.append(mainEl)
    if (footer) shell.append(footer)
    if (drawerOpen && mode === 'question') {
      shell.append(...buildDrawer(seq))
      const drawerEl = shell.querySelector<HTMLElement>('#tf-topic-drawer')
      for (const child of Array.from(shell.children) as HTMLElement[]) {
        if (child === drawerEl || child.classList.contains('tf-drawer-backdrop')) continue
        if ('inert' in child) child.inert = true
        child.setAttribute('inert', '')
      }
    }

    const applyFocus = () => {
      if (opts.focus === 'choice' && opts.focusChoice) {
        const choice = shell.querySelector<HTMLElement>(`[data-choice-key="${CSS.escape(opts.focusChoice)}"]`)
        if (choice) choice.focus({ preventScroll: true })
        else shell.querySelector<HTMLElement>('#tf-question-title')?.focus({ preventScroll: true })
      } else if (opts.focus === 'branch') {
        const alert = shell.querySelector<HTMLElement>('.tf-alert.is-warning')
        if (alert) {
          alert.focus({ preventScroll: true })
          if (typeof alert.scrollIntoView === 'function') alert.scrollIntoView({ block: 'nearest' })
        }
      } else if (opts.focus === 'toc') {
        shell.querySelector<HTMLElement>('#tf-toc-btn')?.focus({ preventScroll: true })
      } else if (opts.focus === 'drawer') {
        shell.querySelector<HTMLElement>('#tf-drawer-close')?.focus({ preventScroll: true })
      } else if (opts.focus === 'explain') {
        shell.querySelector<HTMLElement>('#tf-explain-toggle')?.focus({ preventScroll: true })
        if (explainOpen) {
          const panel = shell.querySelector<HTMLElement>('#tf-explain-panel')
          if (panel && typeof panel.scrollIntoView === 'function') {
            panel.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
          }
        }
      } else if (opts.focus === 'scope') {
        shell.querySelector<HTMLElement>('#tf-scope-alt-btn')?.focus({ preventScroll: true })
      } else if (opts.focus === 'start') {
        shell.querySelector<HTMLElement>('#tf-start-btn')?.focus({ preventScroll: true })
      } else if (opts.focus === 'heading') {
        shell.querySelector<HTMLElement>('#tf-question-title, #tf-briefing-title')?.focus({ preventScroll: true })
      }
    }

    clearFormShortcuts()
    show(shell, opts.keepScroll ?? false, applyFocus)
    formKeyboardHandler = handleKeydown
    setFormShortcutHandler(formKeyboardHandler)
  }

  // Initial paint: Briefing (xác nhận phạm vi trước khi vào Focus Canvas).
  renderForm({ focus: 'heading' })
}
