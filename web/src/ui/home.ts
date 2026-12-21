import { guidance } from '../gate'
import type { SampleCaseId } from '../sample-cases'
import type { FlowKind } from '../types'
import { UI_COPY } from './copy'
import { button, el, elClass, prefersReducedMotion, raf, radio, scrollBehavior, svgIcon, type IconName } from './dom'
import { pageHero } from './pages/shared'

export type InfoPageId = 'about' | 'scope' | 'privacy' | 'contact' | 'transparency'

export interface HomeOptions {
  onOpenSample?: (id: SampleCaseId) => void
  onImportDraft?: (file: File) => void
}

export function home(start: (kind: FlowKind) => void, _openPage?: (page: InfoPageId) => void, opts?: HomeOptions): HTMLElement {
  const supportsVt = typeof (document as Document & { startViewTransition?: unknown }).startViewTransition === 'function'
  const root = elClass('div', supportsVt ? 'home-view' : 'home-view is-view-enter')
  const flows = guidance.flows.length
    ? guidance.flows
    : [{ id: 'OTHER', label: 'Công việc khác có dùng dữ liệu', examples: ['Rà soát một công việc xử lý dữ liệu cụ thể.'] }]

  let selectedFlow: FlowKind = (flows[0]?.id as FlowKind) ?? 'CONTENT'

  // =========================================================================
  // BEAT 1: Unified 7/5 Carbon Editorial Hero (0 walls of text)
  // =========================================================================
  const hero = pageHero({
    eyebrow: '',
    title: UI_COPY.home.headline,
    lead: UI_COPY.home.subtitle,
    display: true,
    facts: UI_COPY.home.facts.map(item => ({
      label: item.label,
      icon: item.icon,
      value: [item.value],
    })),
  })
  root.append(hero)

  // =========================================================================
  // BEAT 2: 2x2 Everyday Activity Selector + Primary CTA above the fold
  // =========================================================================
  const flowGrid = elClass('div', 'flow-grid')
  flowGrid.id = 'flows'

  const flowCards: { id: FlowKind; card: HTMLElement }[] = []
  const selectedName = elClass('strong', 'selected-flow-name')
  const selectedNote = elClass('p', 'selected-flow', el('span', UI_COPY.home.selectedPrefix), ' ', selectedName)
  selectedNote.setAttribute('aria-live', 'polite')

  function syncFlowSelection(animateReadout = false) {
    for (const item of flowCards) {
      item.card.classList.toggle('is-selected', item.id === selectedFlow)
    }
    selectedName.textContent = flows.find(f => f.id === selectedFlow)?.label ?? ''
    if (animateReadout && !prefersReducedMotion()) {
      selectedName.classList.toggle('is-swapping', false)
      raf(() => selectedName.classList.toggle('is-swapping', true))
    }
  }

  for (const item of flows) {
    const id = item.id as FlowKind
    const checked = id === selectedFlow
    const input = radio('flow', id, checked, () => {
      selectedFlow = id
      syncFlowSelection(true)
    })

    const radioDot = elClass('span', 'radio-dot')
    radioDot.setAttribute('aria-hidden', 'true')

    const card = elClass(
      'label',
      checked ? 'flow-card is-selected' : 'flow-card',
      input,
      elClass(
        'span',
        'flow-card-head',
        elClass('span', 'flow-card-icon', svgIcon(id as IconName, 'icon')),
        radioDot,
      ),
      elClass('span', 'flow-card-title', item.label),
      elClass('span', 'flow-card-desc', (item as { summary?: string }).summary ?? item.examples[0] ?? ''),
    )
    flowCards.push({ id, card })
    flowGrid.append(card)
  }
  syncFlowSelection()

  const flowFieldset = elClass(
    'fieldset',
    'flow-fieldset',
    elClass('legend', 'sr-only', UI_COPY.home.flowGroupAria),
    flowGrid,
  )

  const startBtn = elClass(
    'button',
    'btn btn-primary primary home-start-cta',
    el('span', UI_COPY.home.startCta),
    svgIcon('arrow-right', 'icon'),
  ) as HTMLButtonElement
  startBtn.id = 'start'
  startBtn.type = 'button'
  startBtn.onclick = () => start(selectedFlow)

  const selectorFoot = elClass('div', 'selector-foot', startBtn, selectedNote)

  const utilityNodes: HTMLElement[] = []
  if (opts?.onOpenSample) {
    const onOpenSample = opts.onOpenSample
    const samplePrimaryBtn = elClass(
      'button',
      'btn btn-sm btn-ghost home-sample-btn',
      svgIcon('eye', 'icon icon-xs'),
      el('span', UI_COPY.home.samplePreviewCta),
    ) as HTMLButtonElement
    samplePrimaryBtn.id = 'open-sample-btn'
    samplePrimaryBtn.type = 'button'
    samplePrimaryBtn.dataset.sample = 'T101'
    samplePrimaryBtn.onclick = () => onOpenSample('T101')

    const sampleT01Btn = button(UI_COPY.home.sampleT01Cta, () => onOpenSample('T01'), 'btn-sm btn-ghost home-sample-alt-btn')
    sampleT01Btn.dataset.sample = 'T01'
    utilityNodes.push(samplePrimaryBtn, sampleT01Btn)
  }
  if (opts?.onImportDraft) {
    const onImportDraft = opts.onImportDraft
    const fileInput = el('input') as HTMLInputElement
    fileInput.type = 'file'
    fileInput.accept = '.json,.tuanthuso.json,application/json'
    fileInput.hidden = true
    fileInput.id = 'home-draft-input'
    fileInput.onchange = () => {
      const file = fileInput.files?.[0]
      fileInput.value = ''
      if (file) onImportDraft(file)
    }
    const importBtn = elClass(
      'button',
      'btn btn-sm btn-ghost home-draft-btn',
      svgIcon('download', 'icon icon-xs'),
      el('span', UI_COPY.home.importDraftCta),
    ) as HTMLButtonElement
    importBtn.id = 'load-draft-btn'
    importBtn.type = 'button'
    importBtn.onclick = () => fileInput.click()
    utilityNodes.push(importBtn, fileInput)
  }

  const utilityBar = utilityNodes.length ? elClass('div', 'home-utility-bar', ...utilityNodes) : null

  const selector = elClass(
    'section',
    'home-selector',
    elClass(
      'div',
      'selector-head',
      elClass('h2', 'selector-title', UI_COPY.home.flowHeading),
      elClass('p', 'selector-sub', UI_COPY.home.flowSub),
    ),
    flowFieldset,
    selectorFoot,
    ...(utilityBar ? [utilityBar] : []),
  )
  root.append(selector)

  // =========================================================================
  // BEAT 3: Clean 3-Step Horizontal Carbon Strip
  // =========================================================================
  const journeyFoot = elClass(
    'div',
    'home-journey-foot',
    button(
      UI_COPY.home.backToFlowsCta,
      () => {
        flowGrid.scrollIntoView({ behavior: scrollBehavior(), block: 'center' })
        const checkedInput =
          flowGrid.querySelector<HTMLInputElement>('input[type="radio"]:checked') ??
          flowGrid.querySelector<HTMLInputElement>('input[type="radio"]')
        checkedInput?.focus({ preventScroll: true })
      },
      'btn-sm home-journey-cta',
    ),
  )

  const journey = elClass(
    'section',
    'home-journey',
    elClass('h2', 'sr-only', UI_COPY.home.journeyAria),
    elClass(
      'ol',
      'journey-grid',
      ...UI_COPY.home.journey.map(step =>
        elClass(
          'li',
          'journey-item',
          elClass(
            'div',
            'journey-head',
            elClass('span', 'journey-num', step.num.padStart(2, '0')),
            svgIcon(step.icon, 'icon journey-icon'),
          ),
          elClass('h3', 'journey-title', step.title),
          elClass('p', 'journey-desc', step.desc),
        ),
      ),
    ),
    journeyFoot,
  )
  journey.setAttribute('aria-label', UI_COPY.home.journeyAria)
  root.append(journey)

  return root
}
