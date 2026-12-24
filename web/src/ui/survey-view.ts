// ============================================================================
// KHẢO SÁT FOCUS CANVAS — PERSISTENT SHELL & MOTION (ADR-005)
// ----------------------------------------------------------------------------
// 1 quyết định/màn · Persistent Shell (Header/progress/drawer sống xuyên suốt) ·
// Chuyển câu 2 pha trục Y · Smart Auto-advance 300ms kèm khóa input ·
// Mô hình 2 chặng (1 màn Roadmap sau H01) · Checklist draft-commit · Guided Detour ·
// Zero DOM HTML-string APIs · RAM-only.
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
import { changeMany, disallowedOptions, issues, normalize, question, startClock } from '../session'
import type { FlowKind, Report, Step } from '../types'
import { UI_COPY } from './copy'
import { button, el, elClass, prefersReducedMotion, raf, svgIcon, withViewTransition } from './dom'
import { cancelExport } from './export'
import { annotateText, closeGlossaryPopover } from './glossary'
import type { InfoPageId } from './home'
import {
  SURVEY_CHAPTERS,
  buildSurveySequence,
  chapterOfScreen,
  computeSurveyProgress,
  getOptionTone,
  getQuestionDisplayTitle,
  getQuestionShortLabel,
  type SurveyProgressInfo,
  type SurveySequence,
} from './question-ui'
import { results, type EditQuestionOptions } from './results'
import { renderSummaryView } from './summary-view'

export type ViewMode = 'HOME' | 'INFO' | 'FORM' | 'SUMMARY' | 'REPORT' | 'BLOCKED'
export type PersistedViewKind = 'FORM' | 'SUMMARY' | 'REPORT'
export type PersistedFormMode = 'briefing' | 'question' | 'roadmap'

export interface PersistedSurveySession {
  version: number
  flow: FlowKind
  answers: Record<string, string>
  viewKind: PersistedViewKind
  formMode: PersistedFormMode
  currentKey: string
  roadmapSeen: boolean
  startedAt: number
  lastSeenAt: number
  paused?: boolean
}

export interface ActiveSession {
  label: () => string
  returnLabel: () => string
  resume: () => void
  reset: () => void
  hasAnswers: () => boolean
  persist: () => void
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
  clearResetEscape: () => void
  setResetEscapeHandler: (handler: (e: KeyboardEvent) => void) => void
  setActiveSession: (session: ActiveSession | null) => void
  setNavigationState: (opts: { activeHomeView: boolean; activeInfoPage: InfoPageId | null }) => void
  setExpiryTimers: (opts: { age: () => number; onWarning: () => void; onExpire: () => void }) => void
  pauseToHome: () => void
  initialSession?: PersistedSurveySession | null
  initialPaused?: boolean
  saveSession?: (snapshot: PersistedSurveySession) => void
  clearSession?: () => void
}

type SurveyState = ReturnType<typeof normalize>
const CHECKLIST_IDS: readonly ChecklistId[] = ['CHK_DATA', 'CHK_CLOUD', 'CHK_AI', 'CHK_ONLINE']
const KEYS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']
const SVG_NS = 'http://www.w3.org/2000/svg'
const AUTO_ADVANCE_MS = 340
const STAGE_OVERLAP_MS = 90
const STAGE_EXIT_MS = 260
const EXPAND_EXIT_MS = 240
const DRAWER_EXIT_MS = 240
const WHISPER_MS = 1800

type FormMode = 'briefing' | 'question' | 'roadmap'
type FocusTarget = 'heading' | 'choice' | 'branch' | 'toc' | 'drawer' | 'explain' | 'scope' | 'start' | 'none'

interface RenderOptions {
  focus?: FocusTarget
  focusChoice?: string | null
  keepScroll?: boolean
  explicitBack?: boolean
}

interface PendingBranchLoss {
  key: string
  patch?: Record<string, string>
  rawNext?: SurveyState
  nextSelections?: { id: ChecklistId; selections: string[] }
  choiceKey?: string | null
  droppedIds: string[]
  droppedChapters: string[]
  advanceOnCommit?: boolean
}

type DetourState =
  | { kind: 'results'; returnRuleId: string | null }
  | { kind: 'unlock_cloud'; returnKey: string }
  | { kind: 'toc_edit'; returnKey: string }

function mkBtn(className: string, ...children: (Node | string)[]): HTMLButtonElement {
  const btn = el('button', ...children) as HTMLButtonElement
  btn.type = 'button'
  if (className) btn.className = className
  return btn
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

function createExpandSlot(id: string): {
  root: HTMLElement
  inner: HTMLElement
  setOpen: (open: boolean, content: HTMLElement | null, immediate?: boolean) => void
} {
  const inner = elClass('div', 'tf-expand-inner')
  const root = elClass('div', 'tf-expand', inner)
  root.id = id
  root.setAttribute('aria-hidden', 'true')
  let closeTimer: number | undefined
  let isOpen = false

  const setOpen = (open: boolean, content: HTMLElement | null, immediate = false) => {
    window.clearTimeout(closeTimer)
    closeTimer = undefined
    if (open && content) {
      inner.replaceChildren(content)
      root.removeAttribute('aria-hidden')
      if (immediate || prefersReducedMotion()) {
        root.classList.add('is-open')
      } else if (!isOpen) {
        root.classList.remove('is-open')
        raf(() => {
          if (inner.childElementCount > 0) root.classList.add('is-open')
        })
      }
      isOpen = true
    } else {
      if (!isOpen && inner.childElementCount === 0) return
      root.classList.remove('is-open')
      root.setAttribute('aria-hidden', 'true')
      isOpen = false
      if (immediate || prefersReducedMotion()) {
        inner.replaceChildren()
      } else {
        closeTimer = window.setTimeout(() => {
          closeTimer = undefined
          if (!isOpen) inner.replaceChildren()
        }, EXPAND_EXIT_MS)
      }
    }
  }

  return { root, inner, setOpen }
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
    clearResetEscape,
    setResetEscapeHandler,
    setActiveSession,
    setNavigationState,
    setExpiryTimers,
    initialSession,
    initialPaused,
    saveSession,
    clearSession,
  } = deps

  if (!current()) return
  closeGlossaryPopover()
  clearResetEscape()
  if (!initialPaused) setNavigationState({ activeHomeView: false, activeInfoPage: null })

  let restoredSession: PersistedSurveySession | null = null
  let restoredState: SurveyState
  try {
    if (initialSession) {
      restoredState = normalize(initialSession.answers)
      const dropped = Object.entries(initialSession.answers).some(
        ([key, code]) => restoredState.answers[key] !== code,
      )
      if (dropped) {
        clearSession?.()
        restoredState = normalize({})
      } else {
        restoredSession = initialSession
      }
    } else {
      restoredState = normalize({})
    }
  } catch {
    clearSession?.()
    restoredState = normalize({})
  }

  const sessionStartedAt = restoredSession?.startedAt ?? Date.now()
  let lastSeenAt = restoredSession?.lastSeenAt ?? sessionStartedAt
  const baseAge = startClock()
  const age = restoredSession
    ? () => {
        const now = Date.now()
        const base = baseAge()
        if (now < sessionStartedAt || now < lastSeenAt || base < 0) return -1
        lastSeenAt = now
        return Math.max((now - sessionStartedAt) / 60_000, base)
      }
    : baseAge
  setExpiryTimers({
    age,
    onWarning: () => renderNotice(),
    onExpire: () => {
      clearSession?.()
      blocked('SESSION_EXPIRED')
    },
  })

  let state: SurveyState = restoredState
  let checkSelections: ChecklistSelections = hydrateChecklists(state.answers)
  let draftChecklist: { id: ChecklistId; selections: string[] } | null = null
  let mode: FormMode = restoredSession ? restoredSession.formMode : 'briefing'
  let currentKey = restoredSession ? restoredSession.currentKey : ''
  let viewKind: 'FORM' | 'SUMMARY' | 'REPORT' = restoredSession ? restoredSession.viewKind : 'FORM'
  let latestReport: Report | null = null
  let detour: DetourState | null = null
  const invalidIds = new Set<string>()
  const revisit = new Set<string>()
  let explainOpen = false
  let drawerOpen = false
  let scopePanelOpen = false
  let pendingScopeCode: 'N' | 'U' | null = null
  let pendingBranchLoss: PendingBranchLoss | null = null
  let roadmapSeen = restoredSession ? restoredSession.roadmapSeen : false
  let highWaterRatio = 0
  let animDir: 'next' | 'prev' = 'next'
  let enterDirection: 'next' | 'prev' | 'none' = 'none'
  let autoTimer: number | undefined
  let inputLocked = false
  let stageEnterTimer: number | undefined
  let ghostCleanupTimer: number | undefined
  let ghostPane: HTMLElement | null = null
  let stageSeq = 0
  let renderedStageId = ''
  let drawerCloseTimer: number | undefined
  let whisperTimer: number | undefined
  let lastTicksSig = ''
  let formKeyboardHandler: ((e: KeyboardEvent) => void) | null = null
  let lastBranchContentKey = ''

  // Persistent shell DOM refs (kept alive across the entire FORM session)
  let shell: HTMLElement | null = null
  let headerEl: HTMLElement | null = null
  let headerRightEl: HTMLElement | null = null
  let topProgEl: HTMLElement | null = null
  let topProgFillEl: HTMLElement | null = null
  let topProgDividersEl: HTMLElement | null = null
  let whisperEl: HTMLElement | null = null
  let urgentSlot: ReturnType<typeof createExpandSlot> | null = null
  let mainEl: HTMLElement | null = null
  let stageEl: HTMLElement | null = null
  let drawerHostEl: HTMLElement | null = null
  let activePane: HTMLElement | null = null
  let explainSlot: ReturnType<typeof createExpandSlot> | null = null
  let urgentInlineSlot: ReturnType<typeof createExpandSlot> | null = null
  let branchSlot: ReturnType<typeof createExpandSlot> | null = null
  let scopeSlot: ReturnType<typeof createExpandSlot> | null = null
  let returnContextHost: HTMLElement | null = null
  let choicesHost: HTMLElement | null = null
  let mappingStripEl: HTMLElement | null = null
  let explainToggleBtn: HTMLButtonElement | null = null
  let nextBtnEl: HTMLButtonElement | null = null
  let prevBtnEl: HTMLButtonElement | null = null
  let fieldErrSlot: HTMLElement | null = null

  function hasAnyAnswer(): boolean {
    return Object.keys(state.answers).length > 0
  }

  function persistSession(): void {
    const cleanAnswers: Record<string, string> = {}
    for (const [k, v] of Object.entries(state.answers)) {
      if (typeof v === 'string') cleanAnswers[k] = v
    }
    lastSeenAt = Math.max(lastSeenAt, Date.now())
    saveSession?.({
      version: 1,
      flow,
      answers: cleanAnswers,
      viewKind,
      formMode: mode,
      currentKey,
      roadmapSeen,
      startedAt: sessionStartedAt,
      lastSeenAt,
    })
  }

  function setInputLocked(locked: boolean): void {
    inputLocked = locked
    if (shell) {
      if (locked) shell.dataset.locked = 'true'
      else delete shell.dataset.locked
    }
  }

  function clearAuto(): void {
    if (autoTimer !== undefined) {
      window.clearTimeout(autoTimer)
      autoTimer = undefined
    }
    setInputLocked(false)
  }

  function clearGhost(): void {
    if (ghostCleanupTimer !== undefined) {
      window.clearTimeout(ghostCleanupTimer)
      ghostCleanupTimer = undefined
    }
    if (ghostPane) {
      ghostPane.remove()
      ghostPane = null
    }
  }

  function clearStageTimer(): void {
    stageSeq++
    if (stageEnterTimer !== undefined) {
      window.clearTimeout(stageEnterTimer)
      stageEnterTimer = undefined
    }
    clearGhost()
  }

  function showWhisper(delta: number): void {
    if (!delta || !whisperEl) return
    window.clearTimeout(whisperTimer)
    whisperTimer = undefined
    whisperEl.textContent = delta > 0
      ? UI_COPY.survey.whisperAdded(delta)
      : UI_COPY.survey.whisperRemoved(Math.abs(delta))
    whisperEl.classList.add('is-visible')
    whisperTimer = window.setTimeout(() => {
      whisperTimer = undefined
      whisperEl?.classList.remove('is-visible')
    }, WHISPER_MS)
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

  function currentChecklistSelection(cid: ChecklistId): string[] {
    if (draftChecklist?.id === cid) return draftChecklist.selections
    return checkSelections[cid] ?? []
  }

  function ensureDraftFor(cid: ChecklistId): string[] {
    if (draftChecklist?.id !== cid) {
      draftChecklist = { id: cid, selections: [...(checkSelections[cid] ?? [])] }
    }
    return draftChecklist.selections
  }

  function sameStringArray(a: readonly string[], b: readonly string[]): boolean {
    if (a.length !== b.length) return false
    const setB = new Set(b)
    return a.every(v => setB.has(v))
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
        if (draftChecklist?.id === cid) draftChecklist = null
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
    const wantFocusMode = viewKind === 'FORM' && mode !== 'briefing'
    const enteringFocus = wantFocusMode && !document.body.classList.contains('survey-focus-mode')
    const alreadyMounted = viewKind === 'FORM' && shell !== null && body === shell && main.contains(shell)
    if (viewKind !== 'FORM') clearFormShortcuts()
    closeGlossaryPopover()
    clearResetEscape()
    setNavigationState({ activeHomeView: false, activeInfoPage: null })
    updateNavActive(null)
    updateSessionBar()
    syncUrgentVisibility(viewKind)
    renderNotice()

    if (alreadyMounted) {
      const toggleFocus = () => {
        document.body.classList.toggle('survey-focus-mode', wantFocusMode)
        afterMount?.()
      }
      if (document.body.classList.contains('survey-focus-mode') !== wantFocusMode) {
        withViewTransition(toggleFocus)
      } else {
        toggleFocus()
      }
      return
    }

    const enteringBriefing = !keepPosition && viewKind === 'FORM' && mode === 'briefing'
    const hasNativeVT = typeof (document as Document & { startViewTransition?: unknown }).startViewTransition === 'function'
    const mount = () => {
      document.body.classList.toggle('survey-focus-mode', wantFocusMode)
      if (!keepPosition && viewKind !== 'FORM') {
        if (enterDirection === 'next') body.classList.add('is-view-enter-next')
        else if (enterDirection === 'prev') body.classList.add('is-view-enter-prev')
        else body.classList.add('is-view-enter')
        enterDirection = 'none'
      } else if (viewKind === 'FORM') {
        body.classList.toggle('is-view-enter', enteringBriefing && !hasNativeVT && !prefersReducedMotion())
      }
      main.replaceChildren(body)
      if (!keepPosition) {
        if (viewKind !== 'FORM') main.focus({ preventScroll: true })
        window.scrollTo(0, 0)
      }
      afterMount?.()
    }
    if (enteringFocus || enteringBriefing) withViewTransition(mount)
    else mount()
  }

  function applyScopeCode(code: 'N' | 'U'): void {
    clearAuto()
    pendingScopeCode = null
    state = normalize({ ...state.answers, S01: code })
    checkSelections = hydrateChecklists(state.answers)
    draftChecklist = null
    latestReport = null
    detour = null
    roadmapSeen = false
    highWaterRatio = 0
    invalidIds.clear()
    revisit.clear()
    pendingBranchLoss = null
    scopePanelOpen = false
    mode = 'briefing'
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
    draftChecklist = null
    pendingBranchLoss = null
    explainOpen = false
    drawerOpen = false
    scopePanelOpen = false
    animDir = 'next'
    renderForm({ keepScroll: false, focus: 'heading' })
  }

  function syncDetourAfterNav(seq: SurveySequence): void {
    const d = detour
    if (!d || d.kind === 'results') return
    if (!seq.screens.some(s => s.key === d.returnKey)) {
      detour = null
      return
    }
    if (mode === 'question' && currentKey === d.returnKey && d.kind === 'toc_edit') {
      detour = null
    }
  }

  function navigateToScreen(key: string, dir: 'next' | 'prev', opts?: { explicitBack?: boolean; fromToc?: boolean }): void {
    clearAuto()
    const seq = getSequence()
    if (!seq.screens.some(s => s.key === key)) return
    if (opts?.fromToc) {
      const currentIdx = mode === 'question' ? seq.screens.findIndex(s => s.key === currentKey) : -1
      const targetIdx = seq.screens.findIndex(s => s.key === key)
      const targetChap = seq.screens[targetIdx]?.chapterId ?? 1
      if (targetChap !== 1) roadmapSeen = true
      if (mode === 'question' && currentIdx >= 0 && targetIdx >= 0 && targetIdx < currentIdx && !detour && currentKey !== key) {
        detour = { kind: 'toc_edit', returnKey: currentKey }
      } else if (detour && detour.kind !== 'results' && detour.returnKey === key) {
        detour = null
      }
    }
    invalidIds.clear()
    pendingBranchLoss = null
    explainOpen = false
    drawerOpen = false
    draftChecklist = null
    mode = 'question'
    currentKey = key
    syncDetourAfterNav(seq)
    animDir = dir
    renderForm({ keepScroll: false, focus: 'heading', explicitBack: opts?.explicitBack ?? dir === 'prev' })
  }

  function advanceFromCurrentScreen(seq: SurveySequence): void {
    const idx = seq.screens.findIndex(s => s.key === currentKey)
    if (idx < 0 || idx >= seq.screens.length - 1) {
      openReport()
      return
    }
    const curScreen = seq.screens[idx]
    const nextScreen = seq.screens[idx + 1]
    if (curScreen.chapterId === 1 && nextScreen.chapterId !== 1 && !roadmapSeen) {
      invalidIds.clear()
      pendingBranchLoss = null
      explainOpen = false
      drawerOpen = false
      draftChecklist = null
      mode = 'roadmap'
      animDir = 'next'
      renderForm({ keepScroll: false, focus: 'heading' })
      return
    }
    navigateToScreen(nextScreen.key, 'next', { explicitBack: false })
  }

  function commitChecklistDraftAndAdvance(cid: ChecklistId): void {
    const def = CHECKLISTS[cid]
    const sel = currentChecklistSelection(cid)
    if (!sel.length) return
    const derived = def.derive(sel)
    if (!derived) return
    const committedSel = checkSelections[cid] ?? []
    const derivedMatches = Object.entries(derived).every(([qid, code]) => state.answers[qid] === code)
    if (derivedMatches && sameStringArray(sel, committedSel)) {
      draftChecklist = null
      advanceFromCurrentScreen(getSequence())
      return
    }
    applyPatchSafely(cid, derived, { id: cid, selections: [...sel] }, false, null, true)
  }

  function stepNext(): void {
    clearAuto()
    if (!current()) return
    if (mode === 'briefing') {
      if (state.answers.S01 === 'N' || state.answers.S01 === 'U') return
      startSurvey()
      return
    }
    if (mode === 'roadmap') {
      const seq = getSequence()
      const firstStage2 = seq.screens.find(s => s.chapterId !== 1)
      roadmapSeen = true
      if (!firstStage2) {
        openReport()
        return
      }
      navigateToScreen(firstStage2.key, 'next', { explicitBack: false })
      return
    }
    if (pendingBranchLoss) return
    if (currentKey in CHECKLISTS) {
      commitChecklistDraftAndAdvance(currentKey as ChecklistId)
      return
    }
    if (!screenAnswered(currentKey)) return
    advanceFromCurrentScreen(getSequence())
  }

  function stepPrev(): void {
    clearAuto()
    if (mode === 'briefing') return
    if (mode === 'roadmap') {
      const seq = getSequence()
      const stage1 = seq.screens.filter(s => s.chapterId === 1)
      const target = stage1[stage1.length - 1]?.key
      if (target) navigateToScreen(target, 'prev', { explicitBack: true })
      else {
        mode = 'briefing'
        animDir = 'prev'
        renderForm({ keepScroll: false, focus: 'heading', explicitBack: true })
      }
      return
    }
    const seq = getSequence()
    const idx = seq.screens.findIndex(s => s.key === currentKey)
    if (idx <= 0) {
      pendingBranchLoss = null
      explainOpen = false
      drawerOpen = false
      draftChecklist = null
      mode = 'briefing'
      animDir = 'prev'
      renderForm({ keepScroll: false, focus: 'heading', explicitBack: true })
      return
    }
    navigateToScreen(seq.screens[idx - 1].key, 'prev', { explicitBack: true })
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
    advanceOnCommit = false,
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
        advanceOnCommit,
      }
      explainOpen = false
      renderForm({ keepScroll: true, focus: 'branch' })
      return
    }
    commitPatch(key, patch, nextSelections, autoAdvance, focusChoice, advanceOnCommit)
  }

  function commitPatch(
    key: string,
    patch: Record<string, string>,
    nextSelections: { id: ChecklistId; selections: string[] } | null,
    autoAdvance: boolean,
    focusChoice?: string | null,
    advanceOnCommit = false,
  ): void {
    clearAuto()
    let result: ReturnType<typeof changeMany>
    try {
      result = changeMany(state, patch)
    } catch {
      return
    }
    const { next, dropped, cleared, affected } = result
    commitTransition(next, key, nextSelections, autoAdvance, focusChoice, dropped, cleared, affected, patch, advanceOnCommit)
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
    advanceOnCommit = false,
  ): void {
    const oldSeq = getSequence()
    const oldIdx = oldSeq.screens.findIndex(s => s.key === currentKey)
    const wasAlreadyAnswered = key in CHECKLISTS
      ? (checkSelections[key as ChecklistId] ?? []).length > 0
      : Boolean(state.answers[key])
    state = next
    if (nextSelections) {
      checkSelections[nextSelections.id] = [...nextSelections.selections]
      if (draftChecklist?.id === nextSelections.id) draftChecklist = null
    }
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

    const newSeq = getSequence()
    syncDetourAfterNav(newSeq)
    const delta = newSeq.screens.length - oldSeq.screens.length
    if (delta !== 0) showWhisper(delta)

    if (!newSeq.screens.some(s => s.key === currentKey)) {
      const fallbackIdx = Math.max(0, Math.min(oldIdx < 0 ? 0 : oldIdx, newSeq.screens.length - 1))
      currentKey = newSeq.screens[fallbackIdx]?.key ?? ''
    }
    if (!currentKey) {
      openReport()
      return
    }

    const noticeText = cleared.length ? UI_COPY.survey.clearedOptionMsg : ''

    if (advanceOnCommit) {
      advanceFromCurrentScreen(newSeq)
      if (noticeText) renderNotice(noticeText)
      return
    }

    renderForm({
      keepScroll: true,
      focus: focusChoice ? 'choice' : 'heading',
      focusChoice: focusChoice ?? null,
    })
    if (noticeText) renderNotice(noticeText)

    const pauseForUrgent = key === 'S02' && patch?.S02 === 'Y'
    const shouldAuto = autoAdvance
      && !wasAlreadyAnswered
      && !pauseForUrgent
      && !(key in CHECKLISTS)
      && detour?.kind !== 'unlock_cloud'
      && !prefersReducedMotion()
    if (shouldAuto) {
      const settledKey = currentKey
      setInputLocked(true)
      autoTimer = window.setTimeout(() => {
        autoTimer = undefined
        setInputLocked(false)
        if (!current()) return
        if (pendingBranchLoss || currentKey !== settledKey) return
        stepNext()
        if (noticeText) renderNotice(noticeText)
      }, AUTO_ADVANCE_MS)
    }
  }

  function toggleChecklistDraft(cid: ChecklistId, itemId: string): void {
    const def = CHECKLISTS[cid]
    const item = def.items.find(i => i.id === itemId)
    if (!item) return
    const itemIdx = def.items.findIndex(i => i.id === itemId)
    const focusChoice = KEYS[itemIdx] ?? null
    const cur = ensureDraftFor(cid).filter(id => id !== CLOUD_UNSPECIFIED_SELECTION)
    let nextSel: string[]
    if (item.exclusive) {
      nextSel = cur.includes(itemId) ? [] : [itemId]
    } else {
      const exclusiveIds = new Set(def.items.filter(i => i.exclusive).map(i => i.id))
      nextSel = cur.filter(id => !exclusiveIds.has(id))
      if (nextSel.includes(itemId)) nextSel = nextSel.filter(id => id !== itemId)
      else nextSel = [...nextSel, itemId]
    }
    draftChecklist = { id: cid, selections: nextSel }
    pendingBranchLoss = null
    renderForm({ keepScroll: true, focus: 'choice', focusChoice })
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
    detour = { kind: 'unlock_cloud', returnKey: id }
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
        clearSession?.()
        begin()
        return
      }
      showResetConfirm(actionsEl)
    }, 'btn-ghost btn-reset-flow')
    actionsEl.replaceChildren(exitBtn)
  }

  function showResetConfirm(actionsEl: HTMLElement): void {
    clearResetEscape()
    const cancelBtn = button(UI_COPY.survey.resetCancel, () => {
      renderExitActions(actionsEl)
      actionsEl.querySelector<HTMLButtonElement>('.btn-reset-flow')?.focus()
    }, 'btn-sm reset-confirm-cancel')
    const confirmBtn = button(UI_COPY.survey.resetConfirmOk, () => {
      clearResetEscape()
      clearSession?.()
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
      clearSession?.()
      begin()
      return
    }
    const actionsEl = main.querySelector<HTMLElement>('.tf-drawer-actions')
    if (actionsEl) showResetConfirm(actionsEl)
    else {
      clearSession?.()
      begin()
    }
  }

  function edit(id: string, opts?: EditQuestionOptions): void {
    if (!current()) return
    cancelExport()
    latestReport = null
    if (opts?.fromResults) {
      detour = { kind: 'results', returnRuleId: opts.returnRuleId ?? null }
    } else if (viewKind !== 'FORM') {
      detour = null
    }
    const mapped = checklistIdForQuestion(id)
    const target = mapped ?? id
    ensureChecklistSelections()
    const seq = getSequence()
    currentKey = seq.screens.some(s => s.key === target) ? target : (seq.screens[0]?.key ?? '')
    const targetChap = seq.screens.find(s => s.key === currentKey)?.chapterId ?? 1
    if (targetChap !== 1) roadmapSeen = true
    draftChecklist = null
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
      detour = null
      mode = 'briefing'
      renderForm({ keepScroll: false, focus: 'heading' })
      return
    }
    const returnRuleId = detour?.kind === 'results' ? detour.returnRuleId : null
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
          draftChecklist = null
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
      clearStageTimer()
      detour = null
      draftChecklist = null
      latestReport = result.report
      viewKind = 'REPORT'
      pendingBranchLoss = null
      drawerOpen = false
      renderedStageId = ''
      persistSession()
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
        draftChecklist = null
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
    clearStageTimer()
    renderedStageId = ''
    viewKind = 'SUMMARY'
    persistSession()
    const backToReport = () => {
      if (latestReport) {
        viewKind = 'REPORT'
        persistSession()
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
    renderedStageId = ''
    renderForm({ keepScroll: keepPosition, focus: keepPosition ? 'none' : 'heading' })
  }

  setActiveSession({
    label: () => {
      const flowLabel = UI_COPY.survey.scopeLabel
      if (viewKind === 'REPORT') return `Kết quả · ${flowLabel}`
      if (viewKind === 'SUMMARY') return `Rà soát câu trả lời · ${flowLabel}`
      if (mode === 'briefing') return `Mở đầu · ${flowLabel}`
      if (mode === 'roadmap') return `Lộ trình Chặng 2 · ${flowLabel}`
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
      setNavigationState({ activeHomeView: false, activeInfoPage: null })
      persistSession()
      if (viewKind === 'REPORT') {
        if (latestReport) {
          show(results(latestReport, edit, current, null, {
            onStartAnother: reset,
            onOpenSummary: () => summary(),
            operationalProfile: activeOperationalProfile(),
          }))
        } else {
          openReport()
        }
      } else if (viewKind === 'SUMMARY') {
        summary()
      } else {
        form()
      }
    },
    reset,
    hasAnswers: hasAnyAnswer,
    persist: persistSession,
  })

  function drawerFocusables(drawer: HTMLElement): HTMLElement[] {
    return Array.from(
      drawer.querySelectorAll<HTMLElement>('button:not(:disabled), [href], [tabindex]:not([tabindex="-1"])'),
    ).filter(el => !el.hasAttribute('hidden'))
  }

  function handleKeydown(e: KeyboardEvent): void {
    if (e.metaKey || e.ctrlKey || e.altKey) return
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
        const drawer = drawerHostEl?.querySelector<HTMLElement>('#tf-topic-drawer')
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
    if (inputLocked) return
    if (main.querySelector('.reset-confirm-bar')) return
    const glossaryPop = document.getElementById('glossary-popover')
    if (glossaryPop && !glossaryPop.hidden) return

    const isCheckedRadio = activeEl?.getAttribute('role') === 'radio' && activeEl.getAttribute('aria-checked') === 'true'
    const isChecklistChoice = Boolean(activeEl?.classList.contains('tf-choice') && activeEl.hasAttribute('aria-pressed'))
    const checklistHasSelection = currentKey in CHECKLISTS && currentChecklistSelection(currentKey as ChecklistId).length > 0

    if (e.key === 'Enter' && ((tag !== 'button' && tag !== 'a') || isCheckedRadio || (isChecklistChoice && checklistHasSelection))) {
      if (mode === 'briefing') {
        if (state.answers.S01 !== 'N' && state.answers.S01 !== 'U') {
          e.preventDefault()
          startSurvey()
        }
      } else if (mode === 'roadmap') {
        e.preventDefault()
        stepNext()
      } else if (mode === 'question' && !pendingBranchLoss && (checklistHasSelection || (!(currentKey in CHECKLISTS) && screenAnswered(currentKey)))) {
        e.preventDefault()
        stepNext()
      }
      return
    }

    if ((e.key === 'Backspace' || (e.key === 'ArrowLeft' && !activeEl?.closest('[role="radiogroup"]'))) && (mode === 'question' || mode === 'roadmap') && !pendingBranchLoss) {
      e.preventDefault()
      stepPrev()
      return
    }

    if (mode === 'question' && !pendingBranchLoss) {
      let letter = ''
      if (/^[1-8]$/.test(e.key)) letter = KEYS[Number(e.key) - 1] ?? ''
      else if (/^[a-hA-H]$/.test(e.key)) letter = e.key.toUpperCase()
      if (letter) {
        const choiceBtn = stageEl?.querySelector<HTMLButtonElement>(`button.tf-choice[data-choice-key="${letter}"]:not(:disabled)`)
        if (choiceBtn) {
          e.preventDefault()
          choiceBtn.click()
        }
      }
    }
  }

  function buildScopePanelContent(): HTMLElement | null {
    const outOfScope = state.answers.S01 === 'N' || state.answers.S01 === 'U'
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
      return guide
    }
    if (!scopePanelOpen) return null
    if (pendingScopeCode) {
      const cancelBtn = mkBtn('tf-btn tf-btn-sm', UI_COPY.survey.scopeChangeCancelBtn)
      cancelBtn.id = 'tf-scope-change-cancel-btn'
      cancelBtn.onclick = () => {
        pendingScopeCode = null
        renderForm({ keepScroll: true, focus: 'scope' })
      }
      const confirmBtn = mkBtn('tf-btn tf-btn-sm tf-btn-warning', UI_COPY.survey.scopeChangeConfirmBtn)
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
      return panel
    }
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
    return panel
  }

  function buildBriefingPane(): HTMLElement {
    const col = elClass('div', 'tf-column is-briefing')
    const intro = elClass('div', 'tf-brief-intro')
    const h1 = elClass('h1', 'tf-h1 is-cover')
    h1.id = 'tf-briefing-title'
    h1.tabIndex = -1
    h1.textContent = UI_COPY.survey.briefingTitle
    intro.append(h1, elClass('p', 'tf-cover-lead', UI_COPY.survey.briefingLead))

    const startBtn = mkBtn('tf-btn tf-btn-primary', '', svgIcon('arrow-right', 'ic ic-sm'))
    startBtn.id = 'tf-start-btn'
    startBtn.onclick = () => {
      if (state.answers.S01 === 'N' || state.answers.S01 === 'U') {
        state = normalize({ ...state.answers, S01: 'Y' })
        reconcileChecklists()
      }
      startSurvey()
    }
    intro.append(elClass('div', 'tf-action-row tf-brief-actions', elClass('div', 'tf-action-left', startBtn)))

    const scopeAlt = mkBtn('tf-link-btn', UI_COPY.survey.scopeAltBtn)
    scopeAlt.id = 'tf-scope-alt-btn'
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
    scopeSlot = createExpandSlot('tf-scope-panel-wrap')
    const scopeBox = elClass('div', 'tf-scope-alt', scopeLine, scopeSlot.root)
    intro.append(scopeBox)

    const facts = elClass(
      'div',
      'tf-brief-facts',
      elClass('span', 'tf-brief-fact', svgIcon('clock', 'ic ic-sm'), UI_COPY.survey.briefingDuration),
      elClass('span', 'tf-brief-fact', svgIcon('lock', 'ic ic-sm'), UI_COPY.survey.briefingPrivacy),
    )

    const map = elClass('aside', 'tf-brief-map')
    map.setAttribute('aria-label', UI_COPY.survey.briefingMapAria)
    map.append(
      elClass(
        'div',
        'tf-brief-map-head',
        elClass('span', 'tf-brief-map-title', UI_COPY.survey.briefingMapHeading),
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
    col.append(intro, map, facts)
    return elClass('div', 'tf-stage-pane', col)
  }

  function syncBriefingInPlace(immediate = false): void {
    if (!activePane) return
    const outOfScope = state.answers.S01 === 'N' || state.answers.S01 === 'U'
    const hasProgress = Object.keys(state.answers).some(id => id !== 'S01')
    const startBtn = activePane.querySelector<HTMLButtonElement>('#tf-start-btn')
    if (startBtn) {
      const label = outOfScope
        ? UI_COPY.survey.outOfScopeEditBtn
        : hasProgress ? UI_COPY.survey.briefingResumeBtn : UI_COPY.survey.briefingStartBtn
      startBtn.replaceChildren(label, svgIcon('arrow-right', 'ic ic-sm'))
    }
    const scopeAlt = activePane.querySelector<HTMLButtonElement>('#tf-scope-alt-btn')
    if (scopeAlt) scopeAlt.setAttribute('aria-expanded', String(scopePanelOpen))
    const panel = buildScopePanelContent()
    scopeSlot?.setOpen(Boolean(panel), panel, immediate)
  }

  function buildRoadmapPane(seq: SurveySequence): HTMLElement {
    const prog = computeSurveyProgress(seq, 'roadmap', currentKey)
    const stage2Count = prog.stage2Screens.length
    const stage2Chaps = prog.stage2Chapters
    const hiddenChaps = SURVEY_CHAPTERS.filter(c => c.id !== 1 && !stage2Chaps.some(a => a.id === c.id))
    const col = elClass('div', 'tf-column')
    const head = elClass('div', 'tf-stage-head')
    head.dataset.stagger = '0'

    const h1 = elClass('h1', 'tf-h1', UI_COPY.survey.roadmapTitle(stage2Count))
    h1.id = 'tf-question-title'
    h1.tabIndex = -1
    const mins = Math.max(1, Math.round(stage2Count * 0.2))
    const meta = elClass('p', 'tf-roadmap-meta', svgIcon('clock', 'ic ic-sm'), el('span', UI_COPY.survey.roadmapDuration(mins)))
    head.append(h1, meta)

    const list = elClass('ol', 'tf-roadmap-list')
    stage2Chaps.forEach((chap, idx) => {
      const li = elClass(
        'li',
        'tf-roadmap-item',
        elClass('span', 'tf-roadmap-num', chap.num),
        elClass('span', 'tf-roadmap-name', chap.title),
        elClass('span', 'tf-roadmap-count', UI_COPY.survey.roadmapChapterCount(chap.activeItems.length)),
      )
      li.dataset.stagger = String(Math.min(4, idx))
      list.append(li)
    })

    const nodes: HTMLElement[] = [head, list]
    if (hiddenChaps.length) {
      nodes.push(elClass('p', 'tf-roadmap-hidden', UI_COPY.survey.roadmapHiddenNote(hiddenChaps.map(c => c.title).join(', '))))
    }

    const prevBtn = mkBtn('tf-btn tf-nav-prev', svgIcon('arrow-left', 'ic ic-sm'))
    prevBtn.id = 'sheet-prev-btn'
    prevBtn.setAttribute('aria-label', UI_COPY.survey.prevQuestionBtn)
    prevBtn.title = UI_COPY.survey.prevQuestionBtn
    prevBtn.onclick = stepPrev

    const startBtn = mkBtn('tf-btn tf-btn-primary', UI_COPY.survey.roadmapStartBtn, svgIcon('arrow-right', 'ic ic-sm'))
    startBtn.id = 'sheet-next-btn'
    startBtn.onclick = stepNext

    const nav = elClass('div', 'tf-action-row tf-q-nav tf-stage-nav', elClass('div', 'tf-nav-group', prevBtn, startBtn))
    nodes.push(nav)

    col.append(...nodes)
    return elClass('div', 'tf-stage-pane', col)
  }

  function buildReturnContext(seq: SurveySequence): HTMLElement | null {
    if (!detour) return null
    if (detour.kind === 'results') {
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
    if (detour.kind === 'unlock_cloud') {
      const cloudChap = seq.activeChapters.find(c => c.id === 4)
      const missingCloud = cloudChap ? cloudChap.activeItems.filter(k => !screenAnswered(k)) : []
      const returnKey = detour.returnKey
      const returnLabel = getQuestionShortLabel(returnKey, 'câu trước')
      const btn = mkBtn(
        'tf-btn tf-btn-sm',
        missingCloud.length
          ? UI_COPY.survey.detourCloudFillBtn(missingCloud.length)
          : UI_COPY.survey.detourReturnBtn(returnLabel),
      )
      btn.id = 'sheet-return-detour-btn'
      btn.onclick = () => {
        if (missingCloud.length) {
          navigateToScreen(missingCloud[0], 'next', { explicitBack: false })
        } else {
          detour = null
          navigateToScreen(returnKey, 'next', { explicitBack: false })
        }
      }
      return elClass(
        'div',
        'tf-return-context',
        elClass('span', 'tf-return-label', svgIcon('cloud', 'ic ic-xs'), el('span', UI_COPY.survey.detourCloudBanner)),
        btn,
      )
    }
    // toc_edit
    const returnKey = detour.returnKey
    const retIdx = seq.screens.findIndex(s => s.key === returnKey)
    if (retIdx < 0) return null
    const missingBefore = seq.screens.slice(0, retIdx).filter(s => !screenAnswered(s.key))
    const returnLabel = getQuestionShortLabel(returnKey, 'câu đang làm')
    const btn = mkBtn(
      'tf-btn tf-btn-sm',
      missingBefore.length
        ? UI_COPY.survey.fillNewQuestionsBtn(missingBefore.length)
        : UI_COPY.survey.detourReturnBtn(returnLabel),
    )
    btn.id = 'sheet-return-detour-btn'
    btn.onclick = () => {
      if (missingBefore.length) {
        navigateToScreen(missingBefore[0].key, 'next', { explicitBack: false })
      } else {
        detour = null
        navigateToScreen(returnKey, 'next', { explicitBack: false })
      }
    }
    return elClass(
      'div',
      'tf-return-context',
      elClass('span', 'tf-return-label', svgIcon('info', 'ic ic-xs'), el('span', UI_COPY.survey.detourTocBanner)),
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
    const confirm = mkBtn('tf-btn tf-btn-sm tf-btn-warning', UI_COPY.survey.branchLossConfirm(pend.droppedIds.length))
    confirm.id = 'tf-branch-confirm'
    confirm.onclick = () => {
      if (pend.rawNext) {
        const dropped = state.visible.filter(qid => !pend.rawNext!.visible.includes(qid))
        const cleared = pend.rawNext.visible.filter(qid => Boolean(state.answers[qid]) && !pend.rawNext!.answers[qid])
        commitTransition(pend.rawNext, pend.key, pend.nextSelections ?? null, false, null, dropped, cleared, [], undefined, pend.advanceOnCommit)
      } else if (pend.patch) {
        commitPatch(pend.key, pend.patch, pend.nextSelections ?? null, false, null, pend.advanceOnCommit)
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

  function buildExplainPanelContent(key: string, subtitle: string): HTMLElement {
    const def = key in CHECKLISTS ? CHECKLISTS[key as ChecklistId] : null
    const q = def ? null : question(key)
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
    return panel
  }

  function buildChoicesNode(key: string): { choices: HTMLElement; unlockAction: HTMLElement | null } {
    const def = key in CHECKLISTS ? CHECKLISTS[key as ChecklistId] : null
    const q = def ? null : question(key)
    const title = def ? def.title : getQuestionDisplayTitle(key, q!.title)
    const pendingChoice = pendingBranchLoss?.key === key ? pendingBranchLoss.choiceKey : null
    let unlockAction: HTMLElement | null = null

    if (def) {
      const sel = currentChecklistSelection(def.id)
      const choices = elClass('div', 'tf-choices')
      choices.setAttribute('role', 'group')
      choices.setAttribute('aria-label', def.shortLabel)
      const makeChecklistChoice = (item: (typeof def.items)[number], i: number) => {
        const picked = sel.includes(item.id)
        const letter = KEYS[i] ?? String(i + 1)
        const btn = mkBtn(
          ['tf-choice', picked ? 'is-selected' : '', pendingChoice === letter ? 'is-pending' : ''].filter(Boolean).join(' '),
          elClass('span', 'tf-checkbox', svgIcon('check', 'ic ic-xs')),
          elClass(
            'span',
            'tf-choice-body',
            elClass('span', 'tf-choice-label', item.label),
            elClass('span', 'tf-choice-hint', item.hint),
          ),
        )
        btn.setAttribute('aria-pressed', String(picked))
        btn.dataset.choiceKey = letter
        btn.dataset.choiceId = item.id
        btn.dataset.stagger = String(Math.min(4, i))
        btn.onclick = () => {
          if (inputLocked) return
          toggleChecklistDraft(def.id, item.id)
        }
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
      return { choices, unlockAction: null }
    }

    const currentCode = state.answers[key]
    const locked = disallowedOptions(state.answers, key)
    const choices = elClass('div', 'tf-choices')
    choices.setAttribute('role', 'radiogroup')
    choices.setAttribute('aria-label', title)
    const radioBtns: HTMLButtonElement[] = []
    let suppressAutoOnce = false
    q!.options.forEach((opt, i) => {
      const letter = KEYS[i] ?? String(i + 1)
      const body = elClass('span', 'tf-choice-body', elClass('span', 'tf-choice-label', opt.label))
      if (locked.has(opt.code)) {
        body.append(elClass('span', 'tf-choice-hint', UI_COPY.survey.lockedOptionReasonCloud))
        const lockedEl = elClass('div', 'tf-choice is-locked', body)
        lockedEl.setAttribute('role', 'radio')
        lockedEl.setAttribute('aria-checked', 'false')
        lockedEl.setAttribute('aria-disabled', 'true')
        lockedEl.dataset.lockedOption = opt.code
        lockedEl.dataset.stagger = String(Math.min(4, i))
        if (key === 'X01' && opt.code === 'FZONE') {
          const unlock = mkBtn('tf-unlock-btn', UI_COPY.survey.lockedOptionSwitchCloudBtn)
          unlock.dataset.unlockOption = `${key}:${opt.code}`
          unlock.onclick = () => {
            if (inputLocked) return
            unlockCloudAndSelect(key, opt.code)
          }
          unlockAction = unlock
        }
        choices.append(lockedEl)
        return
      }
      const selected = currentCode === opt.code
      const danger = key === 'S02' && opt.code === 'Y'
      const btn = mkBtn(
        ['tf-choice', selected ? 'is-selected' : '', danger ? 'is-danger' : '', pendingChoice === letter ? 'is-pending' : ''].filter(Boolean).join(' '),
        body,
        elClass('span', 'tf-choice-check', svgIcon('check', 'ic ic-sm')),
      )
      btn.setAttribute('role', 'radio')
      btn.setAttribute('aria-checked', String(selected))
      btn.dataset.choiceKey = letter
      btn.dataset.code = opt.code
      btn.dataset.tone = getOptionTone(key, opt.code)
      btn.dataset.stagger = String(Math.min(4, i))
      btn.onclick = () => {
        if (inputLocked) return
        const auto = !suppressAutoOnce
        suppressAutoOnce = false
        applyPatchSafely(key, { [key]: opt.code }, null, auto, letter)
      }
      choices.append(btn)
      radioBtns.push(btn)
    })
    const checked = radioBtns.find(b => b.getAttribute('aria-checked') === 'true') ?? radioBtns[0]
    for (const b of radioBtns) {
      b.tabIndex = b === checked ? 0 : -1
      b.onkeydown = (e: KeyboardEvent) => {
        if (e.altKey || e.ctrlKey || e.metaKey || inputLocked) return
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
        suppressAutoOnce = true
        target.click()
      }
    }
    return { choices, unlockAction }
  }

  function renderQuestionScreen(seq: SurveySequence, idx: number): HTMLElement {
    const key = currentKey
    const def = key in CHECKLISTS ? CHECKLISTS[key as ChecklistId] : null
    const q = def ? null : question(key)
    const total = seq.screens.length
    const pos = idx + 1
    const title = def ? def.title : getQuestionDisplayTitle(key, q!.title)
    const subtitle = def ? def.subtitle : firstSentence(q!.help)
    if (def) ensureDraftFor(def.id)

    const col = elClass('div', 'tf-column')
    returnContextHost = elClass('div', 'tf-return-host')
    col.append(returnContextHost)

    const wrap = elClass('div', 'tf-q-wrap')
    const head = elClass('div', 'tf-stage-head')
    head.dataset.stagger = '0'

    const numBadge = elClass('span', 'tf-q-num-badge', String(pos))
    numBadge.setAttribute('aria-label', UI_COPY.survey.questionPosAria(pos, total))

    const h1 = elClass('h1', 'tf-h1')
    h1.id = 'tf-question-title'
    h1.tabIndex = -1
    h1.append(numBadge, def ? annotateText(title) : annotateText(title, { questionId: key }))
    head.append(h1)

    const sub = elClass('p', 'tf-subtitle')
    sub.append(def ? annotateText(subtitle) : annotateText(subtitle, { questionId: key }))
    head.append(sub)
    wrap.append(head)

    choicesHost = elClass('div', 'tf-choices-host')
    const { choices, unlockAction } = buildChoicesNode(key)
    choicesHost.append(choices)
    wrap.append(choicesHost)

    fieldErrSlot = elClass('div', 'tf-field-err-host')
    wrap.append(fieldErrSlot)

    if (unlockAction) wrap.append(elClass('div', 'tf-unlock-row', unlockAction))

    if (def) {
      mappingStripEl = elClass(
        'div',
        'tf-mapping-strip',
        elClass('div', 'tf-mapping-lead', svgIcon('shield', 'ic ic-sm'), el('span', def.summary(currentChecklistSelection(def.id)))),
      )
      mappingStripEl.setAttribute('role', 'status')
      mappingStripEl.setAttribute('aria-live', 'polite')
      mappingStripEl.setAttribute('aria-label', UI_COPY.survey.mappingAria)
      wrap.append(mappingStripEl)
    } else {
      mappingStripEl = null
    }

    urgentInlineSlot = createExpandSlot('tf-urgent-inline-wrap')
    branchSlot = createExpandSlot('tf-branch-wrap')
    wrap.append(urgentInlineSlot.root, branchSlot.root)

    prevBtnEl = mkBtn('tf-btn tf-nav-prev', svgIcon('arrow-left', 'ic ic-sm'))
    prevBtnEl.id = 'sheet-prev-btn'
    prevBtnEl.setAttribute('aria-label', UI_COPY.survey.prevQuestionBtn)
    prevBtnEl.title = UI_COPY.survey.prevQuestionBtn
    prevBtnEl.onclick = stepPrev

    nextBtnEl = mkBtn('tf-btn tf-btn-primary', '', svgIcon('arrow-right', 'ic ic-sm'))
    nextBtnEl.id = 'sheet-next-btn'
    nextBtnEl.onclick = stepNext

    explainToggleBtn = mkBtn('tf-explain-toggle', svgIcon('info', 'ic ic-sm'), UI_COPY.survey.explainToggle)
    explainToggleBtn.id = 'tf-explain-toggle'
    explainToggleBtn.setAttribute('aria-expanded', 'false')
    explainToggleBtn.onclick = () => {
      clearAuto()
      explainOpen = !explainOpen
      renderForm({ keepScroll: true, focus: 'explain' })
    }
    const navGroup = elClass('div', 'tf-nav-group', prevBtnEl, nextBtnEl)
    wrap.append(elClass('div', 'tf-action-row tf-q-nav tf-stage-nav', explainToggleBtn, navGroup))

    explainSlot = createExpandSlot('tf-explain-wrap')
    explainSlot.inner.append(buildExplainPanelContent(key, subtitle))
    wrap.append(explainSlot.root)

    col.append(wrap)
    return elClass('div', 'tf-stage-pane', col)
  }

  function syncQuestionInPlace(seq: SurveySequence, idx: number, immediate = false): void {
    const key = currentKey
    const def = key in CHECKLISTS ? CHECKLISTS[key as ChecklistId] : null
    const canProceed = def
      ? currentChecklistSelection(def.id).length > 0
      : screenAnswered(key)
    const isFirst = idx <= 0
    const isLast = idx >= seq.screens.length - 1
    const canNext = canProceed && !pendingBranchLoss

    if (returnContextHost) {
      const bar = buildReturnContext(seq)
      if (bar) returnContextHost.replaceChildren(bar)
      else returnContextHost.replaceChildren()
    }

    const numBadge = activePane?.querySelector<HTMLElement>('.tf-q-num-badge')
    if (numBadge) {
      numBadge.textContent = String(idx + 1)
      numBadge.setAttribute('aria-label', UI_COPY.survey.questionPosAria(idx + 1, seq.screens.length))
    }

    // Update choice button classes/aria in-place so inset border transitions smoothly
    if (def && choicesHost) {
      const sel = currentChecklistSelection(def.id)
      const pendingChoice = pendingBranchLoss?.key === key ? pendingBranchLoss.choiceKey : null
      for (const btn of Array.from(choicesHost.querySelectorAll<HTMLButtonElement>('button.tf-choice[data-choice-id]'))) {
        const picked = sel.includes(btn.dataset.choiceId ?? '')
        btn.classList.toggle('is-selected', picked)
        btn.classList.toggle('is-pending', pendingChoice === btn.dataset.choiceKey && !picked)
        btn.setAttribute('aria-pressed', String(picked))
      }
      if (mappingStripEl) {
        const span = mappingStripEl.querySelector('.tf-mapping-lead > span')
        if (span) span.textContent = def.summary(sel)
      }
    } else if (choicesHost) {
      const currentCode = state.answers[key]
      const pendingChoice = pendingBranchLoss?.key === key ? pendingBranchLoss.choiceKey : null
      for (const btn of Array.from(choicesHost.querySelectorAll<HTMLButtonElement>('button.tf-choice[data-code]'))) {
        const selected = currentCode === btn.dataset.code
        btn.classList.toggle('is-selected', selected)
        btn.classList.toggle('is-pending', pendingChoice === btn.dataset.choiceKey && !selected)
        btn.setAttribute('aria-checked', String(selected))
      }
    }

    const hasError = invalidIds.has(key) && !canProceed
    if (fieldErrSlot) {
      if (hasError) {
        const errEl = elClass('p', 'tf-field-error', svgIcon('alert', 'ic ic-xs'), el('span', UI_COPY.survey.missingField))
        errEl.id = `${key}-err`
        fieldErrSlot.replaceChildren(errEl)
        choicesHost?.firstElementChild?.setAttribute('aria-describedby', errEl.id)
      } else {
        fieldErrSlot.replaceChildren()
        choicesHost?.firstElementChild?.removeAttribute('aria-describedby')
      }
    }

    const urgentInline = buildUrgentInlineAlert()
    urgentInlineSlot?.setOpen(Boolean(urgentInline), urgentInline, immediate)

    const branchAlert = buildPendingBranchAlert()
    const nextBranchKey = pendingBranchLoss && pendingBranchLoss.key === key
      ? `${key}:${pendingBranchLoss.droppedIds.join(',')}:${pendingBranchLoss.choiceKey ?? ''}`
      : ''
    if (nextBranchKey !== lastBranchContentKey || (!branchAlert && branchSlot?.root.classList.contains('is-open'))) {
      lastBranchContentKey = nextBranchKey
      branchSlot?.setOpen(Boolean(branchAlert), branchAlert, immediate)
    }

    if (prevBtnEl) prevBtnEl.disabled = isFirst
    if (nextBtnEl) {
      const primaryLabel = isLast
        ? UI_COPY.survey.finishQuestionBtn
        : def ? UI_COPY.survey.checklistConfirmBtn : UI_COPY.survey.continueBtn
      nextBtnEl.replaceChildren(primaryLabel, svgIcon('arrow-right', 'ic ic-sm'))
      nextBtnEl.disabled = !canNext
    }

    if (explainToggleBtn) {
      explainToggleBtn.replaceChildren(
        svgIcon('info', 'ic ic-sm'),
        explainOpen ? UI_COPY.survey.explainCollapse : UI_COPY.survey.explainToggle,
      )
      explainToggleBtn.setAttribute('aria-expanded', String(explainOpen))
      if (explainOpen) explainToggleBtn.setAttribute('aria-controls', 'tf-explain-panel')
      else explainToggleBtn.removeAttribute('aria-controls')
    }
    if (explainSlot) {
      const existingPanel = explainSlot.inner.querySelector<HTMLElement>('#tf-explain-panel')
      explainSlot.root.classList.toggle('is-open', explainOpen)
      if (explainOpen) {
        explainSlot.root.removeAttribute('aria-hidden')
        existingPanel?.removeAttribute('inert')
      } else {
        explainSlot.root.setAttribute('aria-hidden', 'true')
        existingPanel?.setAttribute('inert', '')
      }
    }
  }

  function renderHeader(prog: SurveyProgressInfo): void {
    if (headerEl) headerEl.hidden = mode === 'briefing'
    if (!headerRightEl) return
    if (mode !== 'briefing') {
      const chap = prog.chapter
      const countText = mode === 'roadmap'
        ? UI_COPY.survey.roadmapTocLabel(prog.stage2Chapters.length)
        : `${prog.chapterScreenPos}/${prog.chapterScreenTotal}`
      const chapShort = mode === 'roadmap'
        ? UI_COPY.survey.tocBtn
        : chap?.short ?? UI_COPY.survey.tocBtn
      const tocBtn = mkBtn(
        'tf-util-btn is-ghost tf-toc-btn',
        svgIcon('menu', 'ic ic-sm'),
        elClass('span', 'tf-toc-chap', chapShort),
        elClass('span', 'tf-toc-count', countText),
      )
      tocBtn.id = 'tf-toc-btn'
      if (chap) tocBtn.title = `${chap.title} · ${countText}`
      tocBtn.setAttribute(
        'aria-label',
        mode === 'roadmap'
          ? `${UI_COPY.survey.tocBtn} — ${countText}`
          : `${UI_COPY.survey.tocBtn}${chap ? ` — ${chap.title}` : ''} · câu ${countText}`,
      )
      tocBtn.setAttribute('aria-expanded', String(drawerOpen))
      tocBtn.setAttribute('aria-controls', 'tf-topic-drawer')
      tocBtn.onclick = () => {
        if (inputLocked) return
        drawerOpen = !drawerOpen
        renderForm({ keepScroll: true, focus: drawerOpen ? 'drawer' : 'toc' })
      }
      const sep = elClass('span', 'tf-header-sep')
      sep.setAttribute('aria-hidden', 'true')
      const pauseBtn = mkBtn(
        'tf-util-btn is-ghost',
        svgIcon('close', 'ic ic-xs'),
        el('span', UI_COPY.survey.pauseBtn),
      )
      pauseBtn.id = 'tf-pause-btn'
      pauseBtn.onclick = () => {
        clearAuto()
        pauseToHome()
      }
      headerRightEl.replaceChildren(tocBtn, sep, pauseBtn)
    } else {
      headerRightEl.replaceChildren()
    }
  }

  function updateProgressBar(prog: SurveyProgressInfo, explicitBack: boolean): void {
    if (!topProgEl || !topProgFillEl || !topProgDividersEl) return
    let displayRatio: number
    if (explicitBack) {
      displayRatio = prog.rawRatio
    } else {
      highWaterRatio = Math.max(highWaterRatio, prog.rawRatio)
      displayRatio = highWaterRatio
    }
    topProgFillEl.style.transform = `scaleX(${displayRatio.toFixed(3)})`
    topProgEl.setAttribute('aria-valuenow', String(Math.round(displayRatio * 100)))

    const ticksSig = prog.ticks.map(t => `${t.isStageBoundary ? 'S' : 'C'}${t.position.toFixed(3)}`).join('|')
    if (ticksSig !== lastTicksSig) {
      lastTicksSig = ticksSig
      const tickNodes = prog.ticks.map(t => {
        const tick = elClass('span', t.isStageBoundary ? 'tf-top-progress-tick is-stage' : 'tf-top-progress-tick')
        tick.style.left = `${(t.position * 100).toFixed(2)}%`
        return tick
      })
      topProgDividersEl.replaceChildren(...tickNodes)
    }
  }

  function renderUrgentTopBarNode(): HTMLElement | null {
    if (state.answers.S02 !== 'Y') return null
    if (mode === 'briefing') return null
    if (mode === 'question' && currentKey === 'S02') return null
    const btn = mkBtn('tf-btn tf-btn-sm', UI_COPY.survey.urgentBarBtn)
    btn.onclick = () => navigateToScreen('S02', 'prev', { explicitBack: true })
    const bar = elClass(
      'div',
      'tf-urgent-bar',
      elClass('span', 'tf-urgent-bar-lead', svgIcon('alert', 'ic ic-sm'), UI_COPY.survey.urgentBarText),
      btn,
    )
    bar.setAttribute('role', 'status')
    return bar
  }

  function buildDrawerNodes(seq: SurveySequence): [HTMLElement, HTMLElement] {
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
          navigateToScreen(key, dir, { explicitBack: dir === 'prev', fromToc: true })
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

  function syncDrawer(seq: SurveySequence): void {
    if (!shell || !drawerHostEl) return
    window.clearTimeout(drawerCloseTimer)
    drawerCloseTimer = undefined

    const siblings = Array.from(shell.children) as HTMLElement[]
    if (drawerOpen && mode !== 'briefing') {
      const [backdrop, drawer] = buildDrawerNodes(seq)
      drawerHostEl.replaceChildren(backdrop, drawer)
      for (const child of siblings) {
        if (child === drawerHostEl) continue
        if ('inert' in child) child.inert = true
        child.setAttribute('inert', '')
      }
      if (prefersReducedMotion()) {
        backdrop.classList.add('is-open')
        drawer.classList.add('is-open')
      } else {
        raf(() => {
          if (drawerOpen) {
            backdrop.classList.add('is-open')
            drawer.classList.add('is-open')
          }
        })
      }
    } else {
      for (const child of siblings) {
        if ('inert' in child) child.inert = false
        child.removeAttribute('inert')
      }
      const existingDrawer = drawerHostEl.querySelector<HTMLElement>('#tf-topic-drawer')
      const existingBackdrop = drawerHostEl.querySelector<HTMLElement>('.tf-drawer-backdrop')
      if (!existingDrawer) {
        drawerHostEl.replaceChildren()
        return
      }
      existingDrawer.classList.remove('is-open')
      existingBackdrop?.classList.remove('is-open')
      if (prefersReducedMotion()) {
        drawerHostEl.replaceChildren()
      } else {
        drawerCloseTimer = window.setTimeout(() => {
          drawerCloseTimer = undefined
          if (!drawerOpen) drawerHostEl?.replaceChildren()
        }, DRAWER_EXIT_MS)
      }
    }
  }

  function ensurePersistentShell(): void {
    if (shell) return
    const brand = mkBtn(
      'tf-brand',
      brandMarkSvg(),
      elClass('span', 'tf-brand-name', 'Tuân thủ số'),
      elClass('span', 'tf-brand-sep'),
      elClass('span', 'tf-brand-co', 'Qoreveil', elClass('span', 'tf-brand-x', '×'), 'Luật Tân Sơn'),
    )
    brand.setAttribute('aria-label', UI_COPY.survey.brandAria)
    brand.onclick = () => {
      clearAuto()
      pauseToHome()
    }
    headerRightEl = elClass('div', 'tf-header-right')
    topProgFillEl = elClass('div', 'tf-top-progress-fill')
    topProgDividersEl = elClass('div', 'tf-top-progress-dividers')
    topProgEl = elClass('div', 'tf-top-progress', topProgFillEl, topProgDividersEl)
    topProgEl.setAttribute('role', 'progressbar')
    topProgEl.setAttribute('aria-label', 'Tiến độ khảo sát')
    topProgEl.setAttribute('aria-valuemin', '0')
    topProgEl.setAttribute('aria-valuemax', '100')

    headerEl = elClass('header', 'tf-header', brand, headerRightEl, topProgEl)

    whisperEl = elClass('div', 'tf-whisper-pill')
    whisperEl.setAttribute('role', 'status')
    whisperEl.setAttribute('aria-live', 'polite')

    urgentSlot = createExpandSlot('tf-urgent-bar-wrap')
    const urgentContainer = elClass('div', 'tf-urgent-slot', urgentSlot.root)

    stageEl = elClass('div', 'tf-stage')
    mainEl = elClass('div', 'tf-main', stageEl)
    drawerHostEl = elClass('div', 'tf-drawer-host')

    shell = elClass('div', 'form-workbench tf-shell', headerEl, whisperEl, urgentContainer, mainEl, drawerHostEl)
    const cancelAutoOnInspect = (e: Event) => {
      if ((e.target as HTMLElement | null)?.closest?.('.term-trigger')) clearAuto()
    }
    shell.addEventListener('pointerdown', cancelAutoOnInspect, true)
    shell.addEventListener('click', cancelAutoOnInspect, true)
  }

  function applyFocusToStage(opts: RenderOptions): void {
    if (!shell) return
    if (opts.focus === 'choice' && opts.focusChoice) {
      const choice = stageEl?.querySelector<HTMLElement>(`[data-choice-key="${CSS.escape(opts.focusChoice)}"]`)
      if (choice) choice.focus({ preventScroll: true })
      else stageEl?.querySelector<HTMLElement>('#tf-question-title')?.focus({ preventScroll: true })
    } else if (opts.focus === 'branch') {
      const alert = stageEl?.querySelector<HTMLElement>('.tf-alert.is-warning')
      if (alert) {
        alert.focus({ preventScroll: true })
        if (typeof alert.scrollIntoView === 'function') alert.scrollIntoView({ block: 'nearest' })
      }
    } else if (opts.focus === 'toc') {
      shell.querySelector<HTMLElement>('#tf-toc-btn')?.focus({ preventScroll: true })
    } else if (opts.focus === 'drawer') {
      drawerHostEl?.querySelector<HTMLElement>('#tf-drawer-close')?.focus({ preventScroll: true })
    } else if (opts.focus === 'explain') {
      stageEl?.querySelector<HTMLElement>('#tf-explain-toggle')?.focus({ preventScroll: true })
      if (explainOpen) {
        const panel = stageEl?.querySelector<HTMLElement>('#tf-explain-panel')
        if (panel && typeof panel.scrollIntoView === 'function') {
          panel.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
        }
      }
    } else if (opts.focus === 'scope') {
      stageEl?.querySelector<HTMLElement>('#tf-scope-alt-btn')?.focus({ preventScroll: true })
    } else if (opts.focus === 'start') {
      stageEl?.querySelector<HTMLElement>('#tf-start-btn')?.focus({ preventScroll: true })
    } else if (opts.focus === 'heading') {
      stageEl?.querySelector<HTMLElement>('#tf-question-title, #tf-briefing-title')?.focus({ preventScroll: true })
    }
  }

  function renderForm(opts: RenderOptions = {}): void {
    if (!current()) return
    clearAuto()
    viewKind = 'FORM'
    ensurePersistentShell()
    const seq = getSequence()
    if (mode === 'question' && !seq.screens.some(s => s.key === currentKey)) {
      currentKey = seq.screens[0]?.key ?? ''
    }
    const idx = seq.screens.findIndex(s => s.key === currentKey)
    const prog = computeSurveyProgress(seq, mode, currentKey)
    const nextStageId = mode === 'briefing' ? 'briefing' : mode === 'roadmap' ? 'roadmap' : currentKey

    const buildPane = () => {
      lastBranchContentKey = ''
      if (mode === 'briefing') return buildBriefingPane()
      if (mode === 'roadmap') return buildRoadmapPane(seq)
      return renderQuestionScreen(seq, idx)
    }

    const syncActivePane = (immediate: boolean) => {
      if (mode === 'briefing') syncBriefingInPlace(immediate)
      else if (mode === 'question') syncQuestionInPlace(seq, idx, immediate)
    }

    const isSameStage =
      nextStageId === renderedStageId && activePane !== null && activePane !== ghostPane && stageEl!.contains(activePane)
    const wantFocusMode = viewKind === 'FORM' && mode !== 'briefing'
    const focusModeChanged = document.body.classList.contains('survey-focus-mode') !== wantFocusMode
    const skipGhost = renderedStageId === 'briefing' || nextStageId === 'briefing' || focusModeChanged
    const hasNativeVT = typeof (document as Document & { startViewTransition?: unknown }).startViewTransition === 'function'
    const afterShellMount = () => {
      renderHeader(prog)
      updateProgressBar(prog, Boolean(opts.explicitBack))
      const urgentBar = renderUrgentTopBarNode()
      urgentSlot!.setOpen(Boolean(urgentBar), urgentBar, !renderedStageId)

      if (isSameStage) {
        shell!.dataset.mode = mode
        shell!.dataset.screen = nextStageId
        mainEl!.classList.toggle('is-briefing', mode === 'briefing')
        mainEl!.classList.toggle('is-top-aligned', mode !== 'briefing')
        syncActivePane(false)
        syncDrawer(seq)
        applyFocusToStage(opts)
        return
      }

      clearStageTimer()
      const mySeq = stageSeq
      const dir = animDir

      const mountNextPane = (animateEnter: boolean, overlapGhost: boolean) => {
        if (mySeq !== stageSeq || !current()) return
        renderedStageId = nextStageId
        shell!.dataset.mode = mode
        shell!.dataset.screen = nextStageId
        mainEl!.classList.toggle('is-briefing', mode === 'briefing')
        mainEl!.classList.toggle('is-top-aligned', mode !== 'briefing')
        activePane = buildPane()
        if (overlapGhost && ghostPane && stageEl!.contains(ghostPane)) stageEl!.append(activePane)
        else stageEl!.replaceChildren(activePane)
        syncActivePane(true)
        if (!opts.keepScroll) window.scrollTo(0, 0)
        if (animateEnter && !prefersReducedMotion()) {
          activePane.classList.add(dir === 'prev' ? 'is-entering-prev' : 'is-entering-next')
        }
        syncDrawer(seq)
        applyFocusToStage(opts)
      }

      if (!renderedStageId || !activePane || !stageEl!.contains(activePane) || skipGhost || prefersReducedMotion() || opts.keepScroll) {
        const fallbackEnter = Boolean(renderedStageId) && skipGhost && !hasNativeVT && !opts.keepScroll
        mountNextPane(fallbackEnter, false)
      } else {
        if (!drawerOpen) syncDrawer(seq)
        const outgoing = activePane
        // Strip IDs and interactive data attrs from exiting ghost so overlap never collides
        outgoing.removeAttribute('id')
        for (const node of outgoing.querySelectorAll('[id], [data-choice-id], [data-choice-key], [data-code], [data-locked-option]')) {
          node.removeAttribute('id')
          node.removeAttribute('data-choice-id')
          node.removeAttribute('data-choice-key')
          node.removeAttribute('data-code')
          node.removeAttribute('data-locked-option')
        }
        outgoing.classList.remove('is-entering-next', 'is-entering-prev')
        outgoing.classList.add('is-ghost', dir === 'prev' ? 'is-exiting-prev' : 'is-exiting-next')
        outgoing.setAttribute('aria-hidden', 'true')
        if ('inert' in outgoing) outgoing.inert = true
        outgoing.setAttribute('inert', '')
        ghostPane = outgoing
        ghostCleanupTimer = window.setTimeout(() => {
          ghostCleanupTimer = undefined
          if (ghostPane === outgoing) {
            outgoing.remove()
            ghostPane = null
          }
        }, STAGE_EXIT_MS)
        stageEnterTimer = window.setTimeout(() => {
          stageEnterTimer = undefined
          mountNextPane(true, true)
        }, STAGE_OVERLAP_MS)
      }
    }

    clearFormShortcuts()
    show(shell!, opts.keepScroll ?? false, afterShellMount)
    formKeyboardHandler = handleKeydown
    setFormShortcutHandler(formKeyboardHandler)
    persistSession()
  }

  if (initialPaused) {
    persistSession()
    return
  }
  if (restoredSession && hasAnyAnswer()) {
    if (restoredSession.viewKind === 'REPORT') {
      openReport()
      return
    }
    if (restoredSession.viewKind === 'SUMMARY') {
      summary()
      return
    }
  }
  // Initial paint: Briefing (xác nhận phạm vi trước khi vào Focus Canvas).
  renderForm({ focus: 'heading' })
}
