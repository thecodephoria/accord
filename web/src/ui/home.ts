import type { SampleCaseId } from '../sample-cases'
import type { FlowKind } from '../types'
import { UI_COPY } from './copy'
import { button, el, elClass, svgIcon } from './dom'
import { pageHero } from './pages/shared'

export type InfoPageId = 'about' | 'scope' | 'privacy' | 'contact' | 'transparency'

export interface HomeOptions {
  onOpenSample?: (id: SampleCaseId) => void
}

const DEFAULT_FLOW: FlowKind = 'CONTENT'

export function home(start: (kind: FlowKind) => void, _openPage?: (page: InfoPageId) => void, opts?: HomeOptions): HTMLElement {
  const supportsVt = typeof (document as Document & { startViewTransition?: unknown }).startViewTransition === 'function'
  const root = elClass('div', supportsVt ? 'home-view' : 'home-view is-view-enter')

  // =========================================================================
  // BEAT 1: Unified 7/5 Carbon Editorial Hero with direct primary CTAs
  // =========================================================================
  const startBtn = elClass(
    'button',
    'btn btn-primary primary home-start-cta',
    el('span', UI_COPY.home.startCta),
    svgIcon('arrow-right', 'icon'),
  ) as HTMLButtonElement
  startBtn.id = 'start'
  startBtn.type = 'button'
  startBtn.onclick = () => start(DEFAULT_FLOW)

  const heroActions: HTMLElement[] = [startBtn]
  if (opts?.onOpenSample) {
    const onOpenSample = opts.onOpenSample
    const sampleBtn = button(
      UI_COPY.home.samplePreviewCta,
      () => onOpenSample('T103'),
      'link home-sample-cta',
    )
    sampleBtn.id = 'open-sample-btn'
    sampleBtn.dataset.sample = 'T103'
    heroActions.push(sampleBtn)
  }

  const hero = pageHero({
    eyebrow: '',
    title: UI_COPY.home.headline,
    lead: UI_COPY.home.subtitle,
    display: true,
    actions: heroActions,
    facts: UI_COPY.home.facts.map(item => ({
      label: item.label,
      icon: item.icon,
      value: [item.value],
    })),
  })
  root.append(hero)

  // =========================================================================
  // BEAT 2: Compact 3-Step Horizontal Carbon Strip
  // =========================================================================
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
  )
  journey.setAttribute('aria-label', UI_COPY.home.journeyAria)
  root.append(journey)

  return root
}
