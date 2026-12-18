import { el, elClass, svgIcon, type IconName } from '../dom'

export interface PageHeroFact {
  label: string
  icon?: IconName
  value: (string | Node)[]
}

export interface PageHeroOptions {
  eyebrow?: string
  meta?: string
  title: string
  lead?: string
  facts: PageHeroFact[]
  display?: boolean
  titleClass?: string
  actions?: HTMLElement[]
}

export function formatVnDate(iso?: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso ?? '—'
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

export function factStrong(text: string): HTMLElement {
  return elClass('span', 'fact-strong', text)
}

export function pageHero(opts: PageHeroOptions): HTMLElement {
  const isDisplay = Boolean(opts.display)
  const h1Cls = opts.titleClass ?? (isDisplay ? 'page-h1 is-display' : 'page-h1')
  const mainChildren: (string | Node)[] = [elClass('h1', h1Cls, opts.title)]
  if (opts.lead) {
    mainChildren.push(elClass('p', isDisplay ? 'page-lead is-display' : 'page-lead', opts.lead))
  }
  if (opts.meta) {
    mainChildren.push(elClass('p', 'page-hero-meta', opts.meta))
  }
  if (opts.actions?.length) {
    mainChildren.push(elClass('div', 'page-hero-actions', ...opts.actions))
  }

  const factsList = elClass(
    'dl',
    'page-facts',
    ...opts.facts.map(item =>
      elClass(
        'div',
        'page-fact-row',
        item.icon
          ? elClass('dt', 'has-icon', svgIcon(item.icon, 'icon icon-xs fact-icon'), el('span', item.label))
          : el('dt', item.label),
        el('dd', ...item.value),
      ),
    ),
  )

  return elClass(
    'header',
    isDisplay ? 'page-hero is-display' : 'page-hero',
    elClass('div', 'page-hero-main', ...mainChildren),
    factsList,
  )
}
