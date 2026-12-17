import { guidance } from '../gate'
import type { FlowKind } from '../types'
import { UI_COPY } from './copy'
import { details, el, elClass, radio, svgIcon, type IconName } from './dom'

export type InfoPageId = 'about' | 'scope' | 'privacy' | 'contact' | 'transparency'

export function home(start: (kind: FlowKind) => void, _openPage?: (page: InfoPageId) => void): HTMLElement {
  const root = elClass('div', 'home-view is-view-enter')
  const flows = guidance.flows.length
    ? guidance.flows
    : [{ id: 'OTHER', label: 'Công việc khác có dùng dữ liệu', examples: ['Rà soát một công việc xử lý dữ liệu cụ thể.'] }]

  let selectedFlow: FlowKind = (flows[0]?.id as FlowKind) ?? 'CONTENT'

  // =========================================================================
  // BEAT 1: Asymmetric 7/5 Carbon Editorial Hero (0 walls of text)
  // =========================================================================
  const heroLeft = elClass(
    'div',
    'home-hero-main',
    elClass('h1', 'home-title', UI_COPY.home.headline),
    elClass('p', 'home-subtitle', UI_COPY.home.subtitle),
  )

  const factsList = elClass(
    'dl',
    'hero-facts',
    ...UI_COPY.home.facts.map(item =>
      elClass(
        'div',
        'hero-fact-row',
        el('dt', item.label),
        el('dd', item.value),
      ),
    ),
  )

  const hero = elClass('section', 'home-hero', heroLeft, factsList)
  root.append(hero)

  // =========================================================================
  // BEAT 2: 2x2 Everyday Activity Selector + Primary CTA above the fold
  // =========================================================================
  const flowGrid = elClass('div', 'flow-grid')
  flowGrid.id = 'flows'

  const multiBody = elClass('div', 'multi-examples', el('p', UI_COPY.home.multiLead))
  const flowCards: { id: FlowKind; card: HTMLElement }[] = []

  function syncFlowSelection() {
    for (const item of flowCards) {
      item.card.classList.toggle('is-selected', item.id === selectedFlow)
    }
  }

  for (const item of flows) {
    const id = item.id as FlowKind
    const checked = id === selectedFlow
    const input = radio('flow', id, checked, () => {
      selectedFlow = id
      syncFlowSelection()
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

    multiBody.append(el('div', el('h3', item.label), ...item.examples.map(s => el('p', s))))
  }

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

  const multiDetails = details(UI_COPY.home.multiSummary, multiBody)
  multiDetails.id = 'multi'
  multiDetails.className = 'multi-details'

  const selectorFoot = elClass('div', 'selector-foot', startBtn, multiDetails)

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
  )
  root.append(selector)

  // =========================================================================
  // BEAT 3: Clean 3-Step Horizontal Carbon Strip
  // =========================================================================
  const journey = elClass(
    'section',
    'home-journey',
    elClass(
      'ol',
      'journey-grid',
      ...UI_COPY.home.journey.map(step =>
        elClass(
          'li',
          'journey-item',
          elClass('span', 'journey-num', step.num.padStart(2, '0')),
          elClass('h3', 'journey-title', step.title),
          elClass('p', 'journey-desc', step.desc),
        ),
      ),
    ),
  )
  journey.setAttribute('aria-label', UI_COPY.home.journeyAria)
  root.append(journey)

  return root
}
