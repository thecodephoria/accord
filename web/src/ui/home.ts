import { policy } from '../gate'
import { evaluateSampleCase, type SampleCase, type SampleCaseId } from '../sample-cases'
import type { Finding, FlowKind, Report, Status } from '../types'
import { UI_COPY } from './copy'
import { formatPlainTitle } from './display-text'
import { button, el, elClass, svgIcon } from './dom'
import { formatVnDate } from './pages/shared'

export type InfoPageId = 'about' | 'scope' | 'privacy' | 'contact' | 'transparency'

export interface HomeOptions {
  onOpenSample?: (id: SampleCaseId) => void
}

const DEFAULT_FLOW: FlowKind = 'CONTENT'
const DIST_ORDER: readonly Status[] = ['GAP', 'REVIEW', 'UNKNOWN', 'OK', 'EXEMPT', 'NA']
const CHIP_ORDER: readonly Status[] = ['GAP', 'REVIEW', 'UNKNOWN', 'OK', 'EXEMPT']

function formatCites(finding: Finding): string {
  const parts = finding.cites.map(c => {
    const title = policy.sources[c.source]?.title ?? c.source
    return [title, c.pin].filter(Boolean).join(' ')
  })
  return parts.join(' · ')
}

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
      '',
      elClass('h2', 'd1a-dos-title', sample.title),
      elClass('p', 'd1a-dos-sub', `${sample.badge} · ${UI_COPY.home.dossierObligationsMeta(report.findings.length)}`),
    ),
    elClass('span', 'd1a-dos-code', UI_COPY.home.dossierCodeLabel(sample.id)),
  )

  const distBar = elClass('div', 'd1a-dist-bar')
  distBar.setAttribute('role', 'img')
  distBar.setAttribute('aria-label', UI_COPY.home.dossierDistAria)
  const total = report.findings.length
  for (const st of DIST_ORDER) {
    const count = report.counts[st]
    if (count <= 0) continue
    const seg = elClass('span', `d1a-dist-seg ${st}`)
    // CSSOM property keeps 0 inline style="" attributes under strict CSP (matches results.ts).
    if (seg.style) seg.style.flexGrow = String(count)
    seg.title = `${UI_COPY.home.statusShort[st] ?? policy.statusLabels[st] ?? st}: ${count}/${total}`
    distBar.append(seg)
  }

  const chipNodes = CHIP_ORDER
    .filter(st => report.counts[st] > 0)
    .map(st =>
      elClass(
        'span',
        'd1a-dc',
        elClass('span', `d1a-st-dot ${st}`),
        el('strong', String(report.counts[st])),
        ` ${UI_COPY.home.statusShort[st] ?? policy.statusLabels[st] ?? st}`,
      ),
    )
  chipNodes.forEach(chip => {
    const dot = chip.firstChild as HTMLElement | null
    if (dot && typeof dot.setAttribute === 'function') dot.setAttribute('aria-hidden', 'true')
  })

  const distBlock = elClass(
    'div',
    '',
    distBar,
    elClass('div', 'd1a-dist-counts', ...chipNodes),
  )

  const byId = new Map(report.findings.map(f => [f.id, f]))
  const priorityItems = report.firstThree
    .map(id => byId.get(id))
    .filter((f): f is Finding => Boolean(f))
    .slice(0, 3)
    .map((finding, idx) => {
      const rank = elClass(
        'span',
        'd1a-prio-rank',
        `${UI_COPY.results.priorityRank(idx)} · `,
        elClass('span', 'd1a-mono', finding.id),
      )
      const badge = elClass('span', `d1a-st-badge ${finding.status}`, policy.statusLabels[finding.status] ?? finding.status)
      return elClass(
        'li',
        'd1a-prio-item',
        elClass('div', 'd1a-prio-top', rank, badge),
        elClass('p', 'd1a-prio-name', formatPlainTitle(finding.title)),
        elClass('p', 'd1a-prio-cite', formatCites(finding)),
      )
    })

  const prioList = elClass('ol', 'd1a-prio-list', ...priorityItems)

  const footChildren: (Node | string)[] = [el('span', buildFooterNote(report, asOfVn))]
  if (onOpenSample) {
    const openFullBtn = button(
      UI_COPY.home.dossierOpenFull(sample.id),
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
  const ruleCount = policy.rules.length
  const asOfVn = formatVnDate(policy.asOf)

  // =========================================================================
  // BEAT 1: Editorial Split 6.2/5.8 — Value Prop + Live 3-Case Dossier
  // =========================================================================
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
  const actionsWrap = elClass('div', 'd1a-actions page-hero-actions', startBtn)
  if (opts?.onOpenSample) {
    const onOpenSample = opts.onOpenSample
    const sampleBtn = button(
      UI_COPY.home.samplePreviewCta,
      () => onOpenSample('T103'),
      'btn-secondary home-sample-cta',
    )
    sampleBtn.id = 'open-sample-btn'
    sampleBtn.dataset.sample = 'T103'
    actionsWrap.append(sampleBtn)
  }

  const trustLedger = elClass(
    'dl',
    'd1a-trust-ledger',
    elClass(
      'div',
      'd1a-trust-item',
      el('dt', svgIcon('lock', 'icon'), UI_COPY.home.trustLocalTitle),
      el('dd', UI_COPY.home.trustLocalDesc),
    ),
    elClass(
      'div',
      'd1a-trust-item',
      el('dt', svgIcon('scale', 'icon'), UI_COPY.home.trustLegalTitle(sourceCount)),
      el('dd', UI_COPY.home.trustLegalDesc(asOfVn, ruleCount)),
    ),
    elClass(
      'div',
      'd1a-trust-item',
      el('dt', svgIcon('file-text', 'icon'), UI_COPY.home.trustNoScoreTitle),
      el('dd', UI_COPY.home.trustNoScoreDesc),
    ),
  )

  const copyCol = elClass(
    'div',
    'd1a-copy page-hero-main',
    elClass('h1', 'd1a-h1 page-h1', UI_COPY.home.headline),
    elClass('p', 'd1a-lead page-lead', UI_COPY.home.subtitle),
    actionsWrap,
    trustLedger,
  )

  // Evaluate real sample cases once per mount so tab switching is instantaneous.
  const now = new Date()
  const evaluatedCache = new Map<SampleCaseId, { sample: SampleCase; report: Report }>()
  for (const tab of UI_COPY.home.dossierTabs) {
    evaluatedCache.set(tab.id, evaluateSampleCase(tab.id, now))
  }

  const dossierPanel = elClass('div', 'd1a-dos-body')
  dossierPanel.id = 'home-dossier-panel'
  dossierPanel.setAttribute('role', 'tabpanel')

  const tabButtons: HTMLButtonElement[] = []
  const activateTab = (targetId: SampleCaseId, focusTab = false) => {
    const entry = evaluatedCache.get(targetId)
    if (!entry) return
    for (const btn of tabButtons) {
      const selected = btn.dataset.sample === targetId
      btn.setAttribute('aria-selected', String(selected))
      btn.tabIndex = selected ? 0 : -1
      if (selected && focusTab) btn.focus()
    }
    dossierPanel.setAttribute('aria-labelledby', `home-tab-${targetId}`)
    dossierPanel.replaceChildren(...buildDossierBody(entry.sample, entry.report, asOfVn, opts?.onOpenSample))
  }

  UI_COPY.home.dossierTabs.forEach((tab, idx) => {
    const btn = el('button', tab.label)
    btn.type = 'button'
    btn.id = `home-tab-${tab.id}`
    btn.className = 'd1a-dos-tab'
    btn.dataset.sample = tab.id
    btn.setAttribute('role', 'tab')
    btn.setAttribute('aria-controls', 'home-dossier-panel')
    btn.setAttribute('aria-selected', String(idx === 0))
    btn.tabIndex = idx === 0 ? 0 : -1
    btn.onclick = () => activateTab(tab.id)
    btn.onkeydown = (e: KeyboardEvent) => {
      const count = UI_COPY.home.dossierTabs.length
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        activateTab(UI_COPY.home.dossierTabs[(idx + 1) % count].id, true)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        activateTab(UI_COPY.home.dossierTabs[(idx - 1 + count) % count].id, true)
      } else if (e.key === 'Home') {
        e.preventDefault()
        activateTab(UI_COPY.home.dossierTabs[0].id, true)
      } else if (e.key === 'End') {
        e.preventDefault()
        activateTab(UI_COPY.home.dossierTabs[count - 1].id, true)
      }
    }
    tabButtons.push(btn)
  })

  const tablist = elClass('div', 'd1a-dos-tabs', ...tabButtons)
  tablist.setAttribute('role', 'tablist')
  tablist.setAttribute('aria-label', UI_COPY.home.dossierTablistAria)

  const dossier = elClass('aside', 'd1a-dossier', tablist, dossierPanel)
  dossier.setAttribute('aria-label', UI_COPY.home.dossierAria)

  activateTab('T103')

  root.append(elClass('div', 'd1a-hero', copyCol, dossier))

  // =========================================================================
  // BEAT 2: Adaptive Flow Band (Q1–Q14)
  // =========================================================================
  const flowCols = UI_COPY.home.bandSteps.map(item => {
    const children: (Node | string)[] = [
      elClass('span', 'd1a-fs-step', item.step),
      elClass('p', 'd1a-fs-title', item.title),
      el('p', item.desc),
    ]
    if ('metaLabel' in item && item.metaLabel) {
      children.push(elClass('p', 'd1a-fs-meta', el('strong', item.metaLabel), item.metaValue))
    }
    return elClass('div', 'd1a-fs-col', ...children)
  })

  const audienceRight: (Node | string)[] = []
  if (openPage) {
    audienceRight.push(
      button(UI_COPY.home.viewLawsCta(sourceCount), () => openPage('scope'), 'link link-btn'),
    )
  }

  const adaptiveBand = elClass(
    'section',
    'd1a-adaptive-band',
    elClass(
      'div',
      'd1a-band-head',
      elClass('h2', 'd1a-band-title', UI_COPY.home.bandTitle),
      el('p', UI_COPY.home.bandSubBefore, el('code', UI_COPY.home.bandSubCode), UI_COPY.home.bandSubAfter),
    ),
    elClass('div', 'd1a-flow-strip', ...flowCols),
    elClass(
      'div',
      'd1a-audience-row',
      el('span', el('strong', UI_COPY.home.audienceLabel), UI_COPY.home.audienceValue),
      ...(audienceRight.length ? [el('span', ...audienceRight)] : []),
    ),
  )
  adaptiveBand.setAttribute('aria-label', UI_COPY.home.bandAria)
  root.append(adaptiveBand)

  return root
}
