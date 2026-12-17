import { policy } from '../gate'
import type { Status } from '../types'
import { UI_COPY } from './copy'

const SVG_NS = 'http://www.w3.org/2000/svg'

export type IconName =
  | 'CONTENT'
  | 'ACCOUNT'
  | 'LOG'
  | 'OTHER'
  | 'arrow-right'
  | 'arrow-left'
  | 'check'
  | 'check-filled'
  | 'close'
  | 'chevron-down'
  | 'alert'
  | 'info'
  | 'shield'
  | 'external'
  | 'expand'
  | 'collapse'
  | 'mail'
  | 'copy'
  | 'download'
  | 'file-text'
  | 'printer'
  | 'status-GAP'
  | 'status-REVIEW'
  | 'status-UNKNOWN'
  | 'status-OK'
  | 'status-EXEMPT'
  | 'status-NA'

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, ...children: (Node | string)[]) {
  const node = document.createElement(tag)
  node.append(...children)
  return node
}

export function elClass<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  ...children: (Node | string)[]
) {
  const node = el(tag, ...children)
  if (className) node.className = className
  return node
}

function svgEl(tag: string, attrs: Record<string, string>) {
  const node = document.createElementNS(SVG_NS, tag)
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v)
  return node
}

export function svgIcon(name: IconName, className = 'icon'): SVGSVGElement {
  const svg = svgEl('svg', {
    class: className,
    viewBox: '0 0 24 24',
    'aria-hidden': 'true',
    focusable: 'false',
  }) as SVGSVGElement

  const paths: Record<IconName, () => SVGElement[]> = {
    CONTENT: () => [
      svgEl('path', { d: 'M6 3h9l4 4v14H6Z' }),
      svgEl('path', { d: 'M15 3v4h4M9 12h6M9 16h4' }),
    ],
    ACCOUNT: () => [
      svgEl('circle', { cx: '12', cy: '8', r: '3.5' }),
      svgEl('path', { d: 'M5 20v-1.5a7 7 0 0 1 14 0V20' }),
    ],
    LOG: () => [
      svgEl('path', { d: 'M2.5 12h4.5l2.8-7.5 4.4 15 2.8-7.5h4.5' }),
    ],
    OTHER: () => [
      svgEl('rect', { x: '3.5', y: '3.5', width: '6.5', height: '6.5' }),
      svgEl('rect', { x: '14', y: '3.5', width: '6.5', height: '6.5' }),
      svgEl('rect', { x: '3.5', y: '14', width: '6.5', height: '6.5' }),
      svgEl('path', { d: 'M14 17.25h6.5M17.25 14v6.5' }),
    ],
    'arrow-right': () => [
      svgEl('path', { d: 'M4 12h16M13 6l7 6-7 6' }),
    ],
    'arrow-left': () => [
      svgEl('path', { d: 'M20 12H4M11 6l-7 6 7 6' }),
    ],
    check: () => [
      svgEl('path', { d: 'M5 12.5 9.5 17 19 7.5' }),
    ],
    'check-filled': () => [
      svgEl('circle', { cx: '12', cy: '12', r: '10', fill: 'currentColor', stroke: 'none' }),
      svgEl('path', { d: 'M7.8 12.3 10.6 15.1 16.4 9.2', stroke: '#ffffff', 'stroke-width': '2.2' }),
    ],
    close: () => [
      svgEl('path', { d: 'M6 6 18 18M18 6 6 18' }),
    ],
    'chevron-down': () => [
      svgEl('path', { d: 'M6 9l6 6 6-6' }),
    ],
    alert: () => [
      svgEl('path', { d: 'M12 3.5 21 19.5H3Z' }),
      svgEl('path', { d: 'M12 9.5v4.5M12 17h.01' }),
    ],
    info: () => [
      svgEl('circle', { cx: '12', cy: '12', r: '9' }),
      svgEl('path', { d: 'M12 11v5M12 8h.01' }),
    ],
    shield: () => [
      svgEl('path', { d: 'M12 3 20 6.5v5.2c0 4.6-3.2 7.8-8 9.3-4.8-1.5-8-4.7-8-9.3V6.5Z' }),
      svgEl('path', { d: 'M8.8 12.2 11 14.4 15.5 9.8' }),
    ],
    external: () => [
      svgEl('path', { d: 'M14 4h6v6M10 14 20 4M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5' }),
    ],
    expand: () => [
      svgEl('path', { d: 'M7 10l5-5 5 5M7 14l5 5 5-5' }),
    ],
    collapse: () => [
      svgEl('path', { d: 'M7 5l5 5 5-5M7 19l5-5 5 5' }),
    ],
    mail: () => [
      svgEl('rect', { x: '3', y: '5', width: '18', height: '14' }),
      svgEl('path', { d: 'm3 7 9 6 9-6' }),
    ],
    copy: () => [
      svgEl('rect', { x: '9', y: '9', width: '11', height: '11' }),
      svgEl('path', { d: 'M5 15H4a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 4 3h9A1.5 1.5 0 0 1 14.5 4.5V6' }),
    ],
    'status-GAP': () => [
      svgEl('path', { d: 'M12 3.5 21 19.5H3Z' }),
      svgEl('path', { d: 'M12 9.5v4.5M12 17h.01' }),
    ],
    'status-REVIEW': () => [
      svgEl('circle', { cx: '12', cy: '12', r: '9' }),
      svgEl('path', { d: 'M12 8v4l2.8 2' }),
    ],
    'status-UNKNOWN': () => [
      svgEl('circle', { cx: '12', cy: '12', r: '9' }),
      svgEl('path', { d: 'M9.4 9.5a2.7 2.7 0 0 1 5.1.9c0 1.8-2.5 2.2-2.5 3.6M12 17.2h.01' }),
    ],
    'status-OK': () => [
      svgEl('circle', { cx: '12', cy: '12', r: '9' }),
      svgEl('path', { d: 'M8.2 12.3 10.8 14.9 16 9.5' }),
    ],
    'status-EXEMPT': () => [
      svgEl('path', { d: 'M12 3 20 6.5v5.2c0 4.6-3.2 7.8-8 9.3-4.8-1.5-8-4.7-8-9.3V6.5Z' }),
      svgEl('path', { d: 'M8.5 12h7' }),
    ],
    'status-NA': () => [
      svgEl('circle', { cx: '12', cy: '12', r: '9' }),
      svgEl('path', { d: 'M8 12h8' }),
    ],
    download: () => [
      svgEl('path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }),
      svgEl('path', { d: 'M7 10l5 5 5-5M12 15V3' }),
    ],
    'file-text': () => [
      svgEl('path', { d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' }),
      svgEl('path', { d: 'M14 2v6h6M16 13H8M16 17H8' }),
    ],
    printer: () => [
      svgEl('path', { d: 'M6 9V2h12v7' }),
      svgEl('path', { d: 'M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2' }),
      svgEl('rect', { x: '6', y: '14', width: '12', height: '8' }),
    ],
  }

  svg.append(...paths[name]())
  return svg
}

export function coBrandLockup(variant: 'header' | 'footer' | 'showcase' = 'showcase'): HTMLElement {
  const x = elClass('span', 'cobrand-x', '×')
  x.setAttribute('aria-hidden', 'true')
  const wrap = elClass(
    'span',
    `cobrand cobrand-${variant}`,
    elClass('span', 'cobrand-left', UI_COPY.brand.partnerLeft),
    x,
    elClass('span', 'cobrand-right', UI_COPY.brand.partnerRight),
  )
  wrap.setAttribute('aria-label', UI_COPY.brand.partnerAria)
  return wrap
}

export function statusBadge(status: Status, labelText?: string) {
  const text = labelText ?? policy?.statusLabels?.[status] ?? status
  return elClass(
    'span',
    `status-badge ${status}`,
    svgIcon(`status-${status}` as IconName, 'icon status-icon'),
    el('span', text),
  )
}

export function button(text: string, click: () => void, style = '') {
  const b = el('button', text)
  b.type = 'button'
  b.className = style === 'primary' ? 'btn btn-primary primary'
    : style === 'link' ? 'link'
    : style ? `btn ${style}` : 'btn'
  b.onclick = click
  return b
}

export function details(title: string | Node, ...body: (Node | string)[]) {
  const summary = el('summary', title, svgIcon('chevron-down', 'icon chevron'))
  return el('details', summary, ...body)
}

export function radio(name: string, code: string, checked: boolean, onChange: () => void) {
  const field = el('input')
  field.type = 'radio'
  field.autocomplete = 'off'
  field.name = name
  field.value = code
  field.checked = checked
  field.onchange = onChange
  return field
}

export function sourceLink(id: string, pin = '') {
  const entry = policy.sources[id]
  const label = [entry?.title ?? id, pin].filter(Boolean).join(' · ')
  const link = el('a', label, svgIcon('external', 'icon icon-xs'))
  link.className = 'source-link'
  link.href = entry?.url ?? '#'
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  link.title = 'Mở liên kết ngoài ở tab mới · Không gửi dữ liệu phiên'
  link.setAttribute('aria-label', `${label} (mở tab mới · không gửi dữ liệu phiên)`)
  return link
}

export function source(id: string, pin = '') {
  return el('li', sourceLink(id, pin))
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function scrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? 'auto' : 'smooth'
}

// ---- Premium motion helpers (CSS-only animations need one trigger) ----

export function raf(cb: (t: number) => void): void {
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(cb)
  else cb(0)
}

function nowMs(): number {
  return typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now()
}

export function animateCount(el: HTMLElement, target: number, durationMs = 600): void {
  if (!el || !Number.isFinite(target)) return
  const final = Math.max(0, Math.floor(target))
  const reduced = prefersReducedMotion()
  if (reduced || final <= 0) { el.textContent = String(final); return }
  const start = nowMs()
  const tick = (at: number) => {
    const t = Math.min(1, (at - start) / durationMs)
    const eased = 1 - Math.pow(1 - t, 3)
    el.textContent = String(Math.round(final * eased))
    if (t < 1) raf(tick)
    else el.textContent = String(final)
  }
  raf(tick)
}

let revealObserver: IntersectionObserver | null = null
export function observeReveal(root: ParentNode): void {
  if (prefersReducedMotion()) {
    root.querySelectorAll<HTMLElement>('.reveal').forEach(el => el.classList.add('is-revealed'))
    return
  }
  if (typeof IntersectionObserver === 'undefined') {
    root.querySelectorAll<HTMLElement>('.reveal').forEach(el => el.classList.add('is-revealed'))
    return
  }
  revealObserver ??= new IntersectionObserver(entries => {
    for (const e of entries) {
      if (e.isIntersecting) {
        ;(e.target as HTMLElement).classList.add('is-revealed')
        revealObserver?.unobserve(e.target)
      }
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 })
  root.querySelectorAll('.reveal').forEach(el => revealObserver!.observe(el))
}

export function tagReveal(root: ParentNode): void {
  const selectors = ['.journey-item', '.priority-card', '.info-pillar-card', '.unknown-card', '.status-guide-card']
  for (const sel of selectors) root.querySelectorAll(sel).forEach(el => el.classList.add('reveal'))
}

export function withViewTransition(update: () => void): void {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown }
  if (prefersReducedMotion() || typeof doc.startViewTransition !== 'function') {
    update()
    return
  }
  doc.startViewTransition(update)
}

