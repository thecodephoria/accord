import '../styles/print.css'
import { guidance } from '../gate'
import { makeMarkdown } from '../markdown'
import { openFindings } from '../report'
import type { OperationalProfile } from '../operational-profile'
import type { Report, ReportExportOptions } from '../types'
import { UI_COPY } from './copy'
import { details, el, elClass, raf, svgIcon } from './dom'

// Load on first export so PDF/DOCX libraries stay out of the initial page bundle.
let pdfReady: Promise<typeof import('../pdf').makePdf | undefined> | undefined
let docxReady: Promise<typeof import('../docx').makeDocx | undefined> | undefined
function loadPdf() {
  pdfReady ??= import('../pdf')
    .then(module => module.makePdf)
    .catch(() => {
      pdfReady = undefined
      return undefined
    })
  return pdfReady
}
function loadDocx() {
  docxReady ??= import('../docx')
    .then(module => module.makeDocx)
    .catch(() => {
      docxReady = undefined
      return undefined
    })
  return docxReady
}
export function warmExportLibs() {
  return Promise.all([loadPdf(), loadDocx()])
}

let generation = 0
let url: string | undefined
let docxUrl: string | undefined
let mdUrl: string | undefined
let expiry: number | undefined
let exportedTimer: number | undefined
let menuCleanup: (() => void) | undefined
let menuSeq = 0
const pdfTriggers = new WeakMap<HTMLElement, (trigger?: HTMLButtonElement) => void>()

export function triggerPdfExport(card: HTMLElement, trigger?: HTMLButtonElement): boolean {
  const fn = pdfTriggers.get(card)
  if (!fn) return false
  fn(trigger)
  return true
}

export function cancelExport() {
  generation++
  window.clearTimeout(expiry)
  window.clearTimeout(exportedTimer)
  exportedTimer = undefined
  menuCleanup?.()
  menuCleanup = undefined
  if (url) URL.revokeObjectURL(url)
  if (docxUrl) URL.revokeObjectURL(docxUrl)
  if (mdUrl) URL.revokeObjectURL(mdUrl)
  url = undefined
  docxUrl = undefined
  mdUrl = undefined
}

export function exportControls(report: Report, current: () => boolean, printAll: () => void, operationalProfile?: OperationalProfile, opts?: ReportExportOptions) {
  const isSample = Boolean(opts?.sample)
  const dateStamp = report.generatedAt.slice(0, 10)
  const baseName = (isSample ? 'bao-cao-mau-' : 'tu-ra-soat-') + dateStamp
  const filename = baseName + '.pdf'
  const docxFilename = baseName + '.docx'
  const mdFilename = baseName + '.md'
  const statusCopy = isSample ? UI_COPY.sample.exportStatus : UI_COPY.export
  const exportCopy = isSample
    ? {
        primary: UI_COPY.sample.exportPdf,
        pdf: UI_COPY.sample.exportPdf,
        word: UI_COPY.sample.exportWord,
        markdown: UI_COPY.sample.exportMarkdown,
        print: UI_COPY.sample.exportPrint,
      }
    : {
        primary: UI_COPY.export.downloadPdf,
        pdf: UI_COPY.export.pdfLabel,
        word: UI_COPY.export.downloadDocx,
        markdown: UI_COPY.export.downloadMd,
        print: UI_COPY.export.printPdf,
      }
  const openCount = openFindings(report.findings).length
  const priorityCount = report.firstThree.length
  const flowLabel = guidance.flows.find(f => f.id === report.flowKind)?.label ?? 'Hoạt động đang xét'
  const entityLabel = guidance.entityLabels[report.entityKind]
  const stageLabel = guidance.stageLabels[report.stage]
  const sc01Active = report.findings.some(f => f.id === 'SC01' && (f.status === 'REVIEW' || f.status === 'GAP'))

  const status = elClass('p', 'export-status')
  status.setAttribute('role', 'status')
  status.setAttribute('aria-live', 'polite')

  type StatusTone = 'pending' | 'success' | 'warning' | 'error'
  let mirrorToNotice = false
  const flashedButtons = new Set<HTMLButtonElement>()

  function setStatus(message: string, tone: StatusTone = 'pending') {
    status.classList.remove('is-pending', 'is-success', 'is-warning', 'is-error')
    if (tone === 'success') {
      status.replaceChildren(svgIcon('check', 'icon icon-xs export-status-icon export-status-check'), el('span', message))
      raf(() => status.classList.add('is-success'))
    } else if (tone === 'error') {
      status.replaceChildren(svgIcon('alert', 'icon icon-xs export-status-icon'), el('span', message))
      status.classList.add('is-error')
    } else if (tone === 'warning') {
      status.replaceChildren(svgIcon('info', 'icon icon-xs export-status-icon'), el('span', message))
      status.classList.add('is-warning')
    } else {
      status.replaceChildren(el('span', message))
      status.classList.add('is-pending')
    }
    if (mirrorToNotice && typeof document !== 'undefined') {
      const liveNotice = document.getElementById('notice')
      if (liveNotice) {
        const changed = liveNotice.textContent !== message
        liveNotice.textContent = message
        if (changed) {
          liveNotice.classList.remove('is-entering')
          raf(() => liveNotice.classList.add('is-entering'))
        }
      }
    }
  }

  function makeMenuItem(badgeText: string, badgeTone: string, label: string, desc: string, ext: string, onClick: () => void) {
    const item = elClass(
      'button',
      'export-split-item export-btn-sec',
      elClass('span', `export-split-ext ${badgeTone}`, badgeText),
      elClass('span', 'export-split-text', el('strong', label), el('span', desc)),
      elClass('span', 'export-split-ext-dot export-mono', ext),
    ) as HTMLButtonElement
    item.type = 'button'
    item.setAttribute('role', 'menuitem')
    item.onclick = () => {
      closeMenu()
      onClick()
    }
    return item
  }

  const downloadLabel = el('span', exportCopy.primary)
  const download = elClass('button', 'btn primary export-btn-primary export-split-main', svgIcon('download', 'icon icon-sm'), downloadLabel) as HTMLButtonElement
  download.type = 'button'
  download.onclick = () => { void save() }

  const menuId = `export-format-menu-${++menuSeq}`
  const splitToggle = elClass('button', 'btn primary export-split-toggle', svgIcon('chevron-down', 'icon icon-xs export-split-chev')) as HTMLButtonElement
  splitToggle.type = 'button'
  splitToggle.setAttribute('aria-label', UI_COPY.export.moreFormatsAria)
  splitToggle.setAttribute('aria-haspopup', 'menu')
  splitToggle.setAttribute('aria-expanded', 'false')
  splitToggle.setAttribute('aria-controls', menuId)

  const menuPdf = makeMenuItem('PDF', 'is-pdf', exportCopy.pdf, UI_COPY.export.pdfDesc, '.pdf', () => { void save() })
  const menuWord = makeMenuItem('DOC', 'is-doc', exportCopy.word, UI_COPY.export.docxDesc, '.docx', saveWord)
  const menuMd = makeMenuItem('MD', 'is-md', exportCopy.markdown, UI_COPY.export.mdDesc, '.md', saveMarkdown)
  const menuItems = [menuPdf, menuWord, menuMd]

  const splitMenu = elClass('div', 'export-split-menu', ...menuItems)
  splitMenu.id = menuId
  splitMenu.setAttribute('role', 'menu')
  splitMenu.hidden = true

  let docBound = false
  const onDocClick = (event: Event) => {
    const target = event.target as Node | null
    if (target && (splitWrap.contains?.(target))) return
    closeMenu()
  }
  const onDocKey = (event: KeyboardEvent) => {
    if (splitMenu.hidden) return
    if (event.key === 'Escape') {
      event.preventDefault()
      closeMenu()
      splitToggle.focus?.()
    }
  }

  function closeMenu() {
    if (splitMenu.hidden) return
    splitMenu.hidden = true
    splitToggle.setAttribute('aria-expanded', 'false')
    if (docBound && typeof document.removeEventListener === 'function') {
      document.removeEventListener('click', onDocClick)
      document.removeEventListener('keydown', onDocKey)
      docBound = false
    }
  }

  function openMenu(focusFirst = false) {
    if (!splitMenu.hidden) return
    menuCleanup?.()
    menuCleanup = closeMenu
    splitMenu.hidden = false
    splitToggle.setAttribute('aria-expanded', 'true')
    if (!docBound && typeof document.addEventListener === 'function') {
      document.addEventListener('click', onDocClick)
      document.addEventListener('keydown', onDocKey)
      docBound = true
    }
    if (focusFirst) menuItems[0].focus?.()
  }

  splitToggle.onclick = (event) => {
    event?.stopPropagation?.()
    if (splitMenu.hidden) openMenu(false)
    else closeMenu()
  }

  splitToggle.onkeydown = (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      openMenu(false)
      const target = event.key === 'ArrowDown' ? menuItems[0] : menuItems[menuItems.length - 1]
      target.focus?.()
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (splitMenu.hidden) openMenu(true)
      else closeMenu()
    }
  }

  splitMenu.onkeydown = (event) => {
    const active = typeof document !== 'undefined' ? document.activeElement : null
    const idx = menuItems.indexOf(active as HTMLButtonElement)
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      menuItems[(idx + 1 + menuItems.length) % menuItems.length].focus?.()
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      menuItems[(idx - 1 + menuItems.length) % menuItems.length].focus?.()
    } else if (event.key === 'Home') {
      event.preventDefault()
      menuItems[0].focus?.()
    } else if (event.key === 'End') {
      event.preventDefault()
      menuItems[menuItems.length - 1].focus?.()
    } else if (event.key === 'Tab') {
      closeMenu()
    }
  }

  const splitWrap = elClass('div', 'export-split-wrap', download, splitToggle, splitMenu)

  const print = elClass('button', 'btn export-btn-sec export-btn-print', svgIcon('printer', 'icon icon-sm'), el('span', exportCopy.print)) as HTMLButtonElement
  print.type = 'button'
  print.onclick = () => { if (current()) printAll() }

  const open = el('a', svgIcon('external', 'icon icon-xs'), el('span', UI_COPY.export.openPdf))
  open.className = 'btn export-open-link export-btn-sec export-btn-print'
  open.target = '_blank'
  open.rel = 'noopener noreferrer'
  open.hidden = true
  open.onclick = () => current()

  const actions = elClass('div', 'actions export-actions', splitWrap, print, open)

  function setBtnLoading(btn: HTMLButtonElement, loading: boolean) {
    btn.classList.toggle('is-loading', loading)
    if (loading) {
      btn.setAttribute('aria-busy', 'true')
      if (!btn.querySelector('.btn-spinner')) {
        const spin = elClass('span', 'btn-spinner')
        spin.setAttribute('aria-hidden', 'true')
        btn.prepend(spin)
      }
    } else {
      btn.removeAttribute('aria-busy')
      btn.querySelector('.btn-spinner')?.remove()
    }
  }

  function flashExported(...btns: HTMLButtonElement[]) {
    window.clearTimeout(exportedTimer)
    for (const b of [download, menuWord, menuMd, ...flashedButtons]) b.classList.remove('is-exported')
    flashedButtons.clear()
    for (const b of btns) flashedButtons.add(b)
    raf(() => {
      for (const b of btns) b.classList.add('is-exported')
    })
    exportedTimer = window.setTimeout(() => {
      for (const b of btns) b.classList.remove('is-exported')
    }, 1800)
  }

  async function saveMarkdown() {
    if (menuMd.disabled || !current()) return
    const token = generation
    menuMd.disabled = true
    setStatus(statusCopy.creatingMd, 'pending')
    try {
      const text = await makeMarkdown(report, operationalProfile, { sample: isSample })
      if (generation !== token || !current()) return
      if (mdUrl) URL.revokeObjectURL(mdUrl)
      mdUrl = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' }))
      const link = el('a')
      link.href = mdUrl
      link.download = mdFilename
      link.click()
      setStatus(statusCopy.createdMd(mdFilename), 'success')
      flashExported(menuMd)
    } catch {
      if (generation !== token || !current()) return
      setStatus(statusCopy.mdError, 'error')
    } finally {
      menuMd.disabled = false
    }
  }

  async function saveWord() {
    if (menuWord.disabled || !current()) return
    const token = generation
    menuWord.disabled = true
    setStatus(statusCopy.creatingDocx, 'pending')
    try {
      const makeDocx = await loadDocx()
      if (generation !== token) return
      if (!makeDocx) throw new Error('Không tải được thư viện Word')
      const blob = await makeDocx(report, operationalProfile, { sample: isSample })
      if (generation !== token || !current()) return
      if (docxUrl) URL.revokeObjectURL(docxUrl)
      docxUrl = URL.createObjectURL(blob)
      const link = el('a')
      link.href = docxUrl
      link.download = docxFilename
      link.click()
      setStatus(statusCopy.createdDocx(docxFilename), 'success')
      flashExported(menuWord)
    } catch {
      if (generation !== token || !current()) return
      setStatus(statusCopy.docxError, 'error')
    } finally {
      menuWord.disabled = false
    }
  }

  async function save(trigger?: HTMLButtonElement) {
    if (download.disabled || !current()) return
    cancelExport()
    const token = generation
    const extTrigger = trigger && trigger !== download ? trigger : undefined
    mirrorToNotice = Boolean(extTrigger)
    download.disabled = true
    menuPdf.disabled = true
    setBtnLoading(download, true)
    if (extTrigger) {
      extTrigger.disabled = true
      setBtnLoading(extTrigger, true)
    }
    open.hidden = true
    open.removeAttribute('href')
    setStatus(statusCopy.creatingPdf, 'pending')
    try {
      const makePdf = await loadPdf()
      if (generation !== token) return
      if (!makePdf) throw new Error('Không tải được thư viện PDF')
      const bytes = await makePdf(report, operationalProfile, { sample: isSample })
      if (generation !== token || !current()) return
      url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }))
      open.href = url
      open.hidden = false
      expiry = window.setTimeout(() => {
        cancelExport()
        open.hidden = true
        open.removeAttribute('href')
        setStatus(statusCopy.pdfExpired, 'warning')
      }, 60_000)
      const link = el('a')
      link.href = url
      link.download = filename
      link.click()
      setStatus(statusCopy.createdPdf, 'success')
      if (extTrigger) flashExported(download, extTrigger)
      else flashExported(download)
      downloadLabel.textContent = exportCopy.primary
    } catch {
      if (generation !== token || !current()) return
      setStatus(open.hidden ? statusCopy.pdfError : statusCopy.pdfPopupError, 'error')
      downloadLabel.textContent = statusCopy.retryPdf
    } finally {
      setBtnLoading(download, false)
      download.disabled = false
      menuPdf.disabled = false
      if (extTrigger) {
        setBtnLoading(extTrigger, false)
        extTrigger.disabled = false
      }
    }
  }

  const head = elClass(
    'div',
    'export-card-head',
    elClass('h2', 'export-card-title', UI_COPY.export.title),
    elClass(
      'div',
      'export-meta-items',
      elClass('span', 'export-meta-item export-filename', baseName),
      elClass('span', 'export-meta-item', `${report.findings.length}\u00A0nghĩa\u00A0vụ`),
      elClass('span', 'export-meta-item export-local-chip', svgIcon('shield', 'icon icon-xs'), el('span', UI_COPY.export.localBadge)),
    ),
  )

  const mainRow = elClass('div', 'export-banner-main', head, actions)

  function makePreviewFormat(badgeText: string, badgeTone: string, label: string, name: string) {
    return elClass(
      'div',
      'export-preview-format',
      elClass('span', `export-split-ext ${badgeTone}`, badgeText),
      elClass(
        'div',
        'export-preview-format-info',
        elClass('span', 'export-preview-format-label', label),
        elClass('span', 'export-mono export-preview-format-name', name),
      ),
    )
  }

  const previewFormats = elClass(
    'div',
    'export-preview-formats',
    makePreviewFormat('PDF', 'is-pdf', UI_COPY.export.pdfLabel, filename),
    makePreviewFormat('DOC', 'is-doc', `${UI_COPY.export.downloadDocx} (.docx)`, docxFilename),
    makePreviewFormat('MD', 'is-md', `${UI_COPY.export.downloadMd} (.md)`, mdFilename),
  )

  const previewMeta = elClass(
    'dl',
    'export-preview-meta',
    elClass('div', 'export-preview-row', el('dt', 'Hồ sơ rà soát'), el('dd', `${flowLabel} · ${entityLabel} · ${stageLabel}`)),
    elClass(
      'div',
      'export-preview-row',
      el('dt', 'Nội dung chính'),
      el('dd', `Tổng quan (${sc01Active ? 'cảnh báo sự cố khẩn, ' : ''}6 nhóm trạng thái, ${priorityCount} việc ưu tiên) · ${openCount} mục cần chú ý · Đầy đủ ${report.findings.length} nghĩa vụ & văn bản luật`),
    ),
    elClass(
      'div',
      'export-preview-row',
      el('dt', 'Tham khảo xử phạt'),
      el('dd', report.stage === 'LIVE' ? 'Có hiển thị điều khoản xử phạt tham khảo khi phát sinh mục Cần làm.' : 'Tự động ẩn khung xử phạt vì hoạt động đang ở giai đoạn chuẩn bị ra mắt.'),
    ),
  )

  const previewList = elClass('div', 'export-preview-grid', previewFormats, previewMeta)

  const preview = details(UI_COPY.export.previewSummary, previewList)
  preview.className = 'export-preview-box'

  const securityNote = elClass(
    'p',
    'export-security-note',
    svgIcon('info', 'icon icon-xs'),
    el('span', UI_COPY.export.securityNote),
  )

  const metaBlock = elClass(
    'div',
    'export-meta-block',
    elClass(
      'div',
      'export-utility-row',
      preview,
      elClass('div', 'export-utility-right', status, securityNote),
    ),
  )

  const card = elClass(
    'section',
    'export-card',
    mainRow,
    metaBlock,
  )
  card.setAttribute('aria-label', UI_COPY.export.title)
  pdfTriggers.set(card, trigger => { void save(trigger) })
  return card
}
