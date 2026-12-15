import '../styles/print.css'
import { guidance } from '../gate'
import { openFindings } from '../report'
import type { Report } from '../types'
import { button, details, el, elClass, svgIcon } from './dom'

// Load once during BOOT so a missing PDF module still leaves local printing available.
export const pdfReady = import('../pdf').then(module => module.makePdf, () => undefined)

let generation = 0
let url: string | undefined
let expiry: number | undefined

export function cancelExport() {
  generation++
  window.clearTimeout(expiry)
  if (url) URL.revokeObjectURL(url)
  url = undefined
}

export function exportControls(report: Report, current: () => boolean, printAll: () => void) {
  const filename = 'tu-danh-gia-' + report.generatedAt.slice(0, 10) + '.pdf'
  const openCount = openFindings(report.findings).length
  const priorityCount = report.firstThree.length
  const flowLabel = guidance.flows.find(f => f.id === report.flowKind)?.label ?? 'Hoạt động đang xét'
  const entityLabel = guidance.entityLabels[report.entityKind]
  const stageLabel = guidance.stageLabels[report.stage]
  const sc01Active = report.findings.some(f => f.id === 'SC01' && (f.status === 'REVIEW' || f.status === 'GAP'))

  const status = elClass('p', 'export-status')
  status.setAttribute('role', 'status')
  status.setAttribute('aria-live', 'polite')

  const download = button('Tải PDF', save, 'primary')
  const open = el('a', svgIcon('external', 'icon icon-xs'), el('span', 'Mở PDF để lưu'))
  open.className = 'btn export-open-link'
  open.target = '_blank'
  open.rel = 'noopener noreferrer'
  open.hidden = true
  open.onclick = () => current()
  const print = button('In để lưu PDF', () => { if (current()) printAll() })
  const actions = elClass('div', 'actions export-actions', download, open, print)

  async function save() {
    if (download.disabled || !current()) return
    cancelExport()
    const token = generation
    download.disabled = true
    open.hidden = true
    open.removeAttribute('href')
    status.textContent = 'Đang tạo PDF trong tab này…'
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
        status.textContent = 'Liên kết tạm đã hết hạn. Bạn có thể tạo lại PDF.'
      }, 60_000)
      const link = el('a')
      link.href = url
      link.download = filename
      link.click()
      status.textContent = 'Đã tạo PDF. Nếu tệp chưa tải về, hãy mở PDF để lưu trong vòng một phút.'
      download.textContent = 'Tải PDF'
    } catch {
      if (generation !== token || !current()) return
      status.textContent = open.hidden ? 'Không tạo được PDF. Hãy thử lại hoặc in để lưu kết quả.'
        : 'Trình duyệt không tự tải tệp. Hãy mở PDF để lưu.'
      download.textContent = 'Thử lại'
    } finally {
      if (generation === token) download.disabled = false
    }
  }

  const head = elClass(
    'div',
    'export-card-head',
    elClass(
      'div',
      'export-card-title-row',
      elClass('h2', 'export-card-title', 'Xuất báo cáo PDF'),
      elClass('span', 'export-filename', filename),
    ),
    elClass(
      'p',
      'export-card-summary',
      `${entityLabel} · ${stageLabel} · ${openCount} việc mở · ${priorityCount} việc ưu tiên`,
    ),
  )

  const previewList = elClass(
    'dl',
    'export-preview-grid',
    elClass('div', 'export-preview-row', el('dt', 'Tệp A4 tạo cục bộ'), el('dd', elClass('span', 'export-mono', filename))),
    elClass('div', 'export-preview-row', el('dt', 'Hồ sơ áp dụng'), el('dd', `${flowLabel} · ${entityLabel} · ${stageLabel} (${report.edition})`)),
    elClass('div', 'export-preview-row', el('dt', 'Nội dung chính'), el('dd', `Trang 1 tổng quan (${sc01Active ? 'kèm cảnh báo SC01, ' : ''}6 số liệu, ${priorityCount} việc ưu tiên) · ${openCount} thẻ việc mở · Bảng tiêu chí còn lại, gợi ý vận hành & văn bản đối chiếu`)),
    elClass(
      'div',
      'export-preview-row',
      el('dt', 'Phạm vi chế tài'),
      el('dd', report.stage === 'LIVE' ? 'Hiển thị điều khoản chế tài tham khảo (nếu phát sinh).' : 'Tự động ẩn khối và nguồn chế tài (V, W) do chưa ở giai đoạn vận hành thật.'),
    ),
  )

  const preview = details(`Xem trước cấu trúc tệp PDF (${report.findings.length} tiêu chí)`, previewList)
  preview.className = 'export-preview-box'

  const card = elClass(
    'section',
    'export-card',
    head,
    actions,
    status,
    preview,
    elClass(
      'p',
      'export-security-note',
      'Hãy lưu báo cáo trước khi chuyển luồng. Xóa phiên không xóa tệp đã lưu hoặc bản đồng bộ trên thiết bị.',
    ),
  )
  card.setAttribute('aria-label', 'Xuất báo cáo PDF')
  return card
}
