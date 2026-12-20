import '../styles/print.css'
import { guidance } from '../gate'
import { makeMarkdown } from '../markdown'
import { openFindings } from '../report'
import type { Report } from '../types'
import { UI_COPY } from './copy'
import { details, el, elClass, raf, svgIcon } from './dom'

// Load once during BOOT so a missing PDF/DOCX module still leaves local printing available.
export const pdfReady = import('../pdf').then(module => module.makePdf, () => undefined)
export const docxReady = import('../docx').then(module => module.makeDocx, () => undefined)

let generation = 0
let url: string | undefined
let docxUrl: string | undefined
let mdUrl: string | undefined
let expiry: number | undefined
let exportedTimer: number | undefined

export function cancelExport() {
  generation++
  window.clearTimeout(expiry)
  window.clearTimeout(exportedTimer)
  exportedTimer = undefined
  if (url) URL.revokeObjectURL(url)
  if (docxUrl) URL.revokeObjectURL(docxUrl)
  if (mdUrl) URL.revokeObjectURL(mdUrl)
  url = undefined
  docxUrl = undefined
  mdUrl = undefined
}

export function exportControls(report: Report, current: () => boolean, printAll: () => void) {
  const dateStamp = report.generatedAt.slice(0, 10)
  const filename = 'tu-ra-soat-' + dateStamp + '.pdf'
  const docxFilename = 'tu-ra-soat-' + dateStamp + '.docx'
  const mdFilename = 'tu-ra-soat-' + dateStamp + '.md'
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
  }

  const downloadLabel = el('span', UI_COPY.export.downloadPdf)
  const download = elClass('button', 'btn primary export-btn-primary', svgIcon('download', 'icon icon-sm'), downloadLabel) as HTMLButtonElement
  download.type = 'button'
  download.onclick = save

  const downloadWord = elClass('button', 'btn export-btn-sec', svgIcon('file-text', 'icon icon-sm'), el('span', UI_COPY.export.downloadDocx)) as HTMLButtonElement
  downloadWord.type = 'button'
  downloadWord.onclick = saveWord

  const downloadMd = elClass('button', 'btn export-btn-sec', svgIcon('file-text', 'icon icon-sm'), el('span', UI_COPY.export.downloadMd)) as HTMLButtonElement
  downloadMd.type = 'button'
  downloadMd.onclick = saveMarkdown

  const open = el('a', svgIcon('external', 'icon icon-xs'), el('span', UI_COPY.export.openPdf))
  open.className = 'btn export-open-link export-btn-sec'
  open.target = '_blank'
  open.rel = 'noopener noreferrer'
  open.hidden = true
  open.onclick = () => current()

  const print = elClass('button', 'btn export-btn-sec', svgIcon('printer', 'icon icon-sm'), el('span', UI_COPY.export.printPdf)) as HTMLButtonElement
  print.type = 'button'
  print.onclick = () => { if (current()) printAll() }

  const secondaryGroup = elClass('div', 'export-secondary-group', downloadWord, downloadMd, print, open)
  const actions = elClass('div', 'actions export-actions', download, secondaryGroup)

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

  function flashExported(btn: HTMLButtonElement) {
    window.clearTimeout(exportedTimer)
    for (const b of [download, downloadWord, downloadMd]) b.classList.remove('is-exported')
    raf(() => btn.classList.add('is-exported'))
    exportedTimer = window.setTimeout(() => {
      btn.classList.remove('is-exported')
    }, 1800)
  }

  async function saveMarkdown() {
    if (downloadMd.disabled || !current()) return
    const token = generation
    downloadMd.disabled = true
    setBtnLoading(downloadMd, true)
    setStatus(UI_COPY.export.creatingMd, 'pending')
    try {
      const text = await makeMarkdown(report)
      if (generation !== token || !current()) return
      if (mdUrl) URL.revokeObjectURL(mdUrl)
      mdUrl = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' }))
      const link = el('a')
      link.href = mdUrl
      link.download = mdFilename
      link.click()
      setStatus(UI_COPY.export.createdMd(mdFilename), 'success')
      flashExported(downloadMd)
    } catch {
      if (generation !== token || !current()) return
      setStatus(UI_COPY.export.mdError, 'error')
    } finally {
      setBtnLoading(downloadMd, false)
      if (generation === token) downloadMd.disabled = false
    }
  }

  async function saveWord() {
    if (downloadWord.disabled || !current()) return
    const token = generation
    downloadWord.disabled = true
    setBtnLoading(downloadWord, true)
    setStatus(UI_COPY.export.creatingDocx, 'pending')
    try {
      const makeDocx = await docxReady
      if (generation !== token) return
      if (!makeDocx) throw new Error('Không tải được thư viện Word')
      const blob = await makeDocx(report)
      if (generation !== token || !current()) return
      if (docxUrl) URL.revokeObjectURL(docxUrl)
      docxUrl = URL.createObjectURL(blob)
      const link = el('a')
      link.href = docxUrl
      link.download = docxFilename
      link.click()
      setStatus(UI_COPY.export.createdDocx(docxFilename), 'success')
      flashExported(downloadWord)
    } catch {
      if (generation !== token || !current()) return
      setStatus(UI_COPY.export.docxError, 'error')
    } finally {
      setBtnLoading(downloadWord, false)
      if (generation === token) downloadWord.disabled = false
    }
  }

  async function save() {
    if (download.disabled || !current()) return
    cancelExport()
    const token = generation
    download.disabled = true
    setBtnLoading(download, true)
    open.hidden = true
    open.removeAttribute('href')
    setStatus(UI_COPY.export.creatingPdf, 'pending')
    try {
      const makePdf = await pdfReady
      if (generation !== token) return
      if (!makePdf) throw new Error('Không tải được thư viện PDF')
      const bytes = await makePdf(report)
      if (generation !== token || !current()) return
      url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }))
      open.href = url
      open.hidden = false
      expiry = window.setTimeout(() => {
        cancelExport()
        open.hidden = true
        open.removeAttribute('href')
        setStatus(UI_COPY.export.pdfExpired, 'warning')
      }, 60_000)
      const link = el('a')
      link.href = url
      link.download = filename
      link.click()
      setStatus(UI_COPY.export.createdPdf, 'success')
      flashExported(download)
      downloadLabel.textContent = UI_COPY.export.downloadPdf
    } catch {
      if (generation !== token || !current()) return
      setStatus(open.hidden ? UI_COPY.export.pdfError : UI_COPY.export.pdfPopupError, 'error')
      downloadLabel.textContent = UI_COPY.export.retryPdf
    } finally {
      setBtnLoading(download, false)
      if (generation === token) download.disabled = false
    }
  }

  const kickerDot = elClass('span', 'export-kicker-dot', '·')
  kickerDot.setAttribute('aria-hidden', 'true')

  const head = elClass(
    'div',
    'export-card-head',
    elClass(
      'div',
      'export-kicker',
      elClass('span', 'export-filename', svgIcon('file-text', 'icon icon-xs'), el('span', filename)),
      kickerDot,
      el('span', 'Tạo trực tiếp trên máy bạn'),
    ),
    elClass('h2', 'export-card-title', UI_COPY.export.title),
    elClass(
      'p',
      'export-card-summary',
      `${entityLabel} · ${stageLabel} · `,
      el('strong', `${openCount}\u00A0mục\u00A0cần\u00A0xử\u00A0lý`),
      ...(priorityCount ? [' · ', el('strong', `${priorityCount}\u00A0việc\u00A0ưu\u00A0tiên`)] : []),
    ),
  )

  const mainRow = elClass('div', 'export-banner-main', head, actions)

  const previewList = elClass(
    'dl',
    'export-preview-grid',
    elClass('div', 'export-preview-row', el('dt', 'Tệp A4 tạo tại máy'), el('dd', elClass('span', 'export-mono', filename))),
    elClass('div', 'export-preview-row', el('dt', 'Bản Word (.docx)'), el('dd', elClass('span', 'export-mono', docxFilename))),
    elClass('div', 'export-preview-row', el('dt', 'Bản văn bản (.md)'), el('dd', elClass('span', 'export-mono', mdFilename))),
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

  const preview = details(UI_COPY.export.previewSummary(report.findings.length), previewList)
  preview.className = 'export-preview-box'

  const metaBlock = elClass(
    'div',
    'export-meta-block',
    elClass(
      'div',
      'export-utility-row',
      preview,
      elClass('div', 'export-utility-right', status, elClass('p', 'export-security-note', UI_COPY.export.securityNote)),
    ),
  )

  const card = elClass(
    'section',
    'export-card',
    mainRow,
    metaBlock,
  )
  card.setAttribute('aria-label', UI_COPY.export.title)
  return card
}
