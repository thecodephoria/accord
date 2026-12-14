import '../styles/print.css'
import type { Report } from '../types'
import { button, el } from './dom'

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
  const status = el('p')
  status.setAttribute('role', 'status')
  const download = button('Tải PDF', save, 'primary')
  const open = el('a', 'Mở PDF để lưu')
  open.target = '_blank'
  open.rel = 'noopener noreferrer'
  open.hidden = true
  open.onclick = () => current()
  const print = button('In để lưu PDF', () => { if (current()) printAll() })
  const actions = el('div', download, open, print)
  actions.className = 'actions'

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
      link.download = 'tu-danh-gia-' + report.generatedAt.slice(0, 10) + '.pdf'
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
  return el('div', actions, status,
    el('p', 'Hãy lưu báo cáo trước khi chuyển luồng. Xóa phiên không xóa tệp đã lưu hoặc bản đồng bộ trên thiết bị.'))
}
