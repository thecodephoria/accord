import '../styles/print.css'
import { guidance } from '../gate'
import { makeMarkdown } from '../markdown'
import { openFindings } from '../report'
import type { Report } from '../types'
import { UI_COPY } from './copy'
import { details, el, elClass, raf, svgIcon } from './dom'

// Load once during BOOT so a missing PDF module still leaves local printing available.
export const pdfReady = import('../pdf').then(module => module.makePdf, () => undefined)

let generation = 0
let url: string | undefined
let mdUrl: string | undefined
let expiry: number | undefined

export function cancelExport() {
  generation++
  window.clearTimeout(expiry)
  if (url) URL.revokeObjectURL(url)
  if (mdUrl) URL.revokeObjectURL(mdUrl)
  url = undefined
  mdUrl = undefined
}

export function exportControls(report: Report, current: () => boolean, printAll: () => void) {
  const dateStamp = report.generatedAt.slice(0, 10)
  const filename = 'tu-ra-soat-' + dateStamp + '.pdf'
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

  function setStatus(message: string, success = false) {
    status.classList.remove('is-success')
    if (success) {
      status.replaceChildren(svgIcon('check', 'icon icon-xs export-status-check'), el('span', message))
      raf(() => status.classList.add('is-success'))
    } else {
      status.textContent = message
    }
  }

  const downloadLabel = el('span', UI_COPY.export.downloadPdf)
  const download = elClass('button', 'btn primary export-btn-primary', svgIcon('download', 'icon icon-sm'), downloadLabel) as HTMLButtonElement
  download.type = 'button'
  download.onclick = save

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

  const secondaryGroup = elClass('div', 'export-secondary-group', downloadMd, open, print)
  const actions = elClass('div', 'actions export-actions', download, secondaryGroup)

  async function saveMarkdown() {
    if (downloadMd.disabled || !current()) return
    const token = generation
    downloadMd.disabled = true
    setStatus(UI_COPY.export.creatingMd)
    try {
      const text = await makeMarkdown(report)
      if (generation !== token || !current()) return
      if (mdUrl) URL.revokeObjectURL(mdUrl)
      mdUrl = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' }))
      const link = el('a')
      link.href = mdUrl
      link.download = mdFilename
      link.click()
      setStatus(UI_COPY.export.createdMd(mdFilename), true)
    } catch {
      if (generation !== token || !current()) return
      setStatus(UI_COPY.export.mdError)
    } finally {
      if (generation === token) downloadMd.disabled = false
    }
  }

  async function save() {
    if (download.disabled || !current()) return
    cancelExport()
    const token = generation
    download.disabled = true
    open.hidden = true
    open.removeAttribute('href')
    setStatus(UI_COPY.export.creatingPdf)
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
        setStatus(UI_COPY.export.pdfExpired)
      }, 60_000)
      const link = el('a')
      link.href = url
      link.download = filename
      link.click()
      setStatus(UI_COPY.export.createdPdf, true)
      downloadLabel.textContent = UI_COPY.export.downloadPdf
    } catch {
      if (generation !== token || !current()) return
      setStatus(open.hidden ? UI_COPY.export.pdfError : UI_COPY.export.pdfPopupError)
      downloadLabel.textContent = UI_COPY.export.retryPdf
    } finally {
      if (generation === token) download.disabled = false
    }
  }

  const head = elClass(
    'div',
    'export-card-head',
    elClass(
      'div',
      'export-kicker',
      elClass('span', 'export-filename', svgIcon('file-text', 'icon icon-xs'), el('span', filename)),
      elClass('span', 'export-kicker-dot', '·'),
      el('span', 'Tạo cục bộ trên trình duyệt'),
    ),
    elClass('h2', 'export-card-title', UI_COPY.export.title),
    elClass(
      'p',
      'export-card-summary',
      `${entityLabel} · ${stageLabel} · `,
      el('strong', `${openCount} việc cần làm hoặc xem xét`),
      ...(priorityCount ? [' · ', el('strong', `${priorityCount} việc ưu tiên`)] : []),
    ),
  )

  const mainRow = elClass('div', 'export-banner-main', head, actions)

  const previewList = elClass(
    'dl',
    'export-preview-grid',
    elClass('div', 'export-preview-row', el('dt', 'Tệp A4 tạo tại máy'), el('dd', elClass('span', 'export-mono', filename))),
    elClass('div', 'export-preview-row', el('dt', 'Bản văn bản Markdown'), el('dd', elClass('span', 'export-mono', mdFilename))),
    elClass('div', 'export-preview-row', el('dt', 'Hồ sơ rà soát'), el('dd', `${flowLabel} · ${entityLabel} · ${stageLabel}`)),
    elClass(
      'div',
      'export-preview-row',
      el('dt', 'Nội dung chính'),
      el('dd', `Trang 1 tổng quan (${sc01Active ? 'kèm cảnh báo SC01, ' : ''}6 số liệu, ${priorityCount} việc ưu tiên) · Chi tiết ${openCount} mục cần chú ý · Bảng đầy đủ ${report.findings.length} nghĩa vụ & danh mục văn bản luật`),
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
