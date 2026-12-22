import { policy } from '../gate'
import { evaluateSampleCase, type SampleCase, type SampleCaseId } from '../sample-cases'
import type { Finding, FlowKind, Report, Status } from '../types'
import { UI_COPY } from './copy'
import { formatPlainTitle } from './display-text'
import { button, el, elClass, svgIcon, type IconName } from './dom'
import { formatVnDate } from './pages/shared'

export type InfoPageId = 'about' | 'scope' | 'privacy' | 'contact' | 'transparency'

export interface HomeOptions {
  onOpenSample?: (id: SampleCaseId) => void
}

const DEFAULT_FLOW: FlowKind = 'CONTENT'
const DEFAULT_SAMPLE: SampleCaseId = 'T103'
const DIST_ORDER: readonly Status[] = ['GAP', 'REVIEW', 'UNKNOWN', 'OK', 'EXEMPT', 'NA']

function buildFooterNote(report: Report, asOfVn: string): string {
  if (report.counts.EXEMPT > 0) return UI_COPY.home.dossierFootExempt(report.counts.EXEMPT)
  if (report.stage === 'PRE_BETA') return UI_COPY.home.dossierFootPreBeta
  if (report.counts.UNKNOWN > 0) return UI_COPY.home.dossierFootUnknown(report.counts.UNKNOWN)
  return UI_COPY.home.dossierFootDefault(report.findings.length, asOfVn)
}

function buildDossierBody(
  sample: SampleCase,
  report: Report,
  asOfVn: string,
  onOpenSample?: (id: SampleCaseId) => void,
): Node[] {
  const head = elClass(
    'div',
    'd1a-dos-head',
    elClass(
      'div',
      'd1a-dos-bar',
      elClass('p', 'd1a-dos-eyebrow', UI_COPY.home.dossierEyebrow),
      elClass('span', 'd1a-dos-meta', UI_COPY.home.dossierObligationsMeta(report.findings.length)),
    ),
    elClass('h2', 'd1a-dos-title', UI_COPY.home.dossierTitle),
  )

  const distBar = elClass('div', 'd1a-dist-bar')
  distBar.setAttribute('aria-hidden', 'true')
  const distLegend = elClass('ul', 'd1a-dist-legend')
  const total = report.findings.length
  for (const st of DIST_ORDER) {
    const count = report.counts[st]
    if (count <= 0) continue
    const label = UI_COPY.home.statusShort[st] ?? policy.statusLabels[st] ?? st
    const seg = elClass('span', `d1a-dist-seg ${st}`)
    // CSSOM property keeps 0 inline style="" attributes under strict CSP (matches results.ts).
    if (seg.style) seg.style.flexGrow = String(count)
    seg.title = `${label}: ${count}/${total}`
    distBar.append(seg)
    distLegend.append(
      elClass(
        'li',
        `d1a-dist-item ${st}`,
        elClass('span', `d1a-dist-dot ${st}`),
        elClass('span', 'd1a-dist-label', label),
        elClass('span', 'd1a-dist-count', String(count)),
      ),
    )
  }

  const distBlock = elClass('div', 'd1a-dist-block', distBar, distLegend)

  const byId = new Map(report.findings.map(f => [f.id, f]))
  const priorityItems = report.firstThree
    .map(id => byId.get(id))
    .filter((f): f is Finding => Boolean(f))
    .slice(0, 3)
    .map((finding, idx) => {
      const num = elClass('span', 'd1a-prio-num', String(idx + 1).padStart(2, '0'))
      const statusLabel = UI_COPY.home.statusShort[finding.status] ?? policy.statusLabels[finding.status] ?? finding.status
      const statusInline = elClass(
        'span',
        `d1a-st-inline ${finding.status}`,
        svgIcon(`status-${finding.status}` as IconName, 'icon d1a-st-icon'),
        elClass('span', 'd1a-st-label', statusLabel),
      )
      return elClass(
        'li',
        'd1a-prio-item',
        num,
        elClass(
          'div',
          'd1a-prio-content',
          elClass('p', 'd1a-prio-name', formatPlainTitle(finding.title)),
          statusInline,
        ),
      )
    })

  const prioList = elClass('ol', 'd1a-prio-list', ...priorityItems)

  const footChildren: (Node | string)[] = [el('span', buildFooterNote(report, asOfVn))]
  if (onOpenSample) {
    const openFullBtn = button(
      UI_COPY.home.dossierOpenFull,
      () => onOpenSample(sample.id),
      'link link-btn d1a-open-full-btn',
    )
    openFullBtn.dataset.sample = sample.id
    footChildren.push(openFullBtn)
  }

  return [head, distBlock, prioList, elClass('div', 'd1a-dos-foot', ...footChildren)]
}

export function home(start: (kind: FlowKind) => void, openPage?: (page: InfoPageId) => void, opts?: HomeOptions): HTMLElement {
  const supportsVt = typeof (document as Document & { startViewTransition?: unknown }).startViewTransition === 'function'
  const root = elClass('div', supportsVt ? 'home-view d1a-home' : 'home-view d1a-home is-view-enter')

  const sourceCount = Object.keys(policy.sources).length
  const asOfVn = formatVnDate(policy.asOf)

  // Hero 2-column split: Editorial serif value prop + Architectural Dossier Sheet
  const startBtn = elClass(
    'button',
    'btn btn-primary primary home-start-cta',
    el('span', UI_COPY.home.startCta),
    svgIcon('arrow-right', 'icon arrow-cue'),
  ) as HTMLButtonElement
  startBtn.id = 'start'
  startBtn.type = 'button'
  startBtn.onclick = () => start(DEFAULT_FLOW)

  // Keep .page-hero-actions as anchor for .reset-confirm-bar in web/src/ui/app.ts.
  const actionsWrap = elClass(
    'div',
    'd1a-actions page-hero-actions',
    startBtn,
    elClass('span', 'd1a-cta-note', UI_COPY.home.ctaNote),
  )

  const copyCol = elClass(
    'div',
    'd1a-copy page-hero-main',
    elClass('h1', 'd1a-h1 page-h1', UI_COPY.home.headline),
    elClass('p', 'd1a-lead page-lead', UI_COPY.home.subtitle),
    actionsWrap,
  )

  const { sample, report } = evaluateSampleCase(DEFAULT_SAMPLE, new Date())
  const dossierPanel = elClass(
    'div',
    'd1a-dos-body',
    ...buildDossierBody(sample, report, asOfVn, opts?.onOpenSample),
  )
  dossierPanel.id = 'home-dossier-panel'

  const dossier = elClass('aside', 'd1a-dossier', dossierPanel)
  dossier.setAttribute('aria-label', UI_COPY.home.dossierAria)

  root.append(elClass('div', 'd1a-hero', copyCol, dossier))

  // Full-width 4-column hairline trust ledger below the hero.
  // Every claim links to its proof so the strip reads as one consistent interactive band.
  const trustItem = (icon: IconName, label: string, onClick?: () => void): HTMLElement => {
    if (!onClick) {
      return elClass('span', 'd1a-trust-item', svgIcon(icon, 'icon'), el('span', label))
    }
    const btn = elClass(
      'button',
      'd1a-trust-item d1a-trust-link',
      svgIcon(icon, 'icon'),
      el('span', label),
      svgIcon('arrow-right', 'icon arrow-cue'),
    ) as HTMLButtonElement
    btn.type = 'button'
    btn.onclick = onClick
    return btn
  }

  const trustLedger = elClass(
    'div',
    'd1a-trust-ledger',
    trustItem('scale', UI_COPY.home.trustLegalTitle(sourceCount), openPage ? () => openPage('scope') : undefined),
    trustItem('lock', UI_COPY.home.trustLocalTitle, openPage ? () => openPage('privacy') : undefined),
    trustItem('file-text', UI_COPY.home.trustExportTitle, opts?.onOpenSample ? () => opts.onOpenSample!(DEFAULT_SAMPLE) : undefined),
    trustItem('shield', UI_COPY.home.trustNoScoreTitle, openPage ? () => openPage('scope') : undefined),
  )
  root.append(trustLedger)

  return root
}
