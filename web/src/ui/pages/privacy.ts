import { policy, sessionMaxAgeMinutes } from '../../gate'
import type { InfoPageContext } from '../app'
import { button, el, elClass, svgIcon } from '../dom'
import { formatVnDate } from './shared'

type InfraMode = 'internal' | 'cloudflare'

interface LifecycleRow {
  data: string
  where: string
  constraintParts: (string | { code: string } | { linkLabel: string; url: string })[]
}

const CLOUDFLARE_POLICY_URL = 'https://www.cloudflare.com/privacypolicy/'
const EXTERNAL_CONFIRM =
  'Mở trang bên ngoài? Trang đó có thể ghi nhận lượt truy cập theo chính sách riêng. Dữ liệu phiên không được gửi đi.'

function codeTag(text: string): HTMLElement {
  return elClass('span', 'pv-code', text)
}

function externalLink(label: string, url: string): HTMLAnchorElement {
  const link = el('a', el('span', label), svgIcon('external', 'icon icon-xs'))
  link.className = 'pv-ext-link'
  link.href = url
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  link.title = 'Mở liên kết ngoài ở tab mới · Không gửi dữ liệu phiên'
  link.onclick = () => confirm(EXTERNAL_CONFIRM)
  return link
}

function buildRows(mode: InfraMode, isDraft: boolean): LifecycleRow[] {
  const commonStart: LifecycleRow[] = [
    {
      data: 'Đáp án & kết quả',
      where: 'Bộ nhớ RAM của tab hiện tại.',
      constraintParts: [
        'Không cookie, bộ nhớ lưu trữ bền trên trình duyệt (Web Storage, IndexedDB), service worker hay tham số URL. Mất khi bấm Xóa phiên, tải lại, rời trang (',
        { code: 'pagehide' },
        `) hoặc hết ${sessionMaxAgeMinutes} phút.`,
      ],
    },
    {
      data: 'Tệp báo cáo PDF A4',
      where: 'Tạo trực tiếp trong RAM bằng pdf-lib và phông nhúng.',
      constraintParts: [
        'Thu hồi Blob URL sau khi tải; nút Xóa phiên không xóa tệp đã lưu trên máy, lịch sử in hay bản đồng bộ OS.',
      ],
    },
    {
      data: 'JS, CSS, quy tắc & phông',
      where: 'Một gói tài nguyên tĩnh chung cho mọi nhánh.',
      constraintParts: [
        'Không tải thêm tệp tùy câu trả lời; không nhúng phông hay script phân tích từ bên ngoài.',
      ],
    },
  ]

  const infraRows: LifecycleRow[] =
    mode === 'internal'
      ? [
          {
            data: 'Nhật ký tải trang',
            where: isDraft ? 'Máy thử nội bộ, chưa bật thống kê.' : 'Máy chủ phân phối gói tĩnh theo cấu hình công bố.',
            constraintParts: [
              isDraft
                ? 'Không gắn beacon hay ghi nhận nội dung khảo sát; khi chạy trên hosting tĩnh thật, máy chủ có thể ghi IP, thời điểm và trình duyệt.'
                : 'Không gắn beacon hay ghi nhận nội dung khảo sát; hạ tầng có thể ghi nhật ký kỹ thuật (IP, thời điểm, trình duyệt) khi cấp tệp tĩnh.',
            ],
          },
        ]
      : [
          {
            data: 'Lưu lượng Cloudflare Pages',
            where: 'Phân phối tệp tĩnh qua Cloudflare Pages (nếu công khai).',
            constraintParts: [
              'Nhà cung cấp có thể xử lý IP, thời điểm, đường dẫn và thông tin trình duyệt để cung cấp và bảo vệ dịch vụ; không nhận đáp án. Xem ',
              { linkLabel: 'chính sách của Cloudflare', url: CLOUDFLARE_POLICY_URL },
              '.',
            ],
          },
          {
            data: 'Thống kê tổng hợp (dự kiến)',
            where: 'Chỉ xem 2 số tổng theo kỳ: lượt xem trang & khách ước tính theo IP.',
            constraintParts: [
              'Không bật Web Analytics JS beacon, không đặt mã định danh theo dõi qua các lần truy cập, không đếm bước hay kết quả.',
            ],
          },
        ]

  const commonEnd: LifecycleRow[] = [
    {
      data: 'Truy cập nguồn luật',
      where: 'Chỉ mở khi bạn tự bấm liên kết văn bản gốc.',
      constraintParts: [
        'Địa chỉ cố định, mở tab mới (',
        { code: 'noopener noreferrer' },
        ') kèm cảnh báo chuyển trang; bên xuất bản nhận IP theo chính sách riêng.',
      ],
    },
  ]

  return [...commonStart, ...infraRows, ...commonEnd]
}

export function renderPrivacyPage(ctx: InfoPageContext): HTMLElement {
  const release = policy?.release ?? 'vn-2026.12.14-draft.4'
  const asOfVn = formatVnDate(policy?.asOf)
  const isDraft = policy?.state !== 'approved' || Boolean(policy?.preview)

  const page = elClass('article', 'pv-page')

  // Masthead + Slim Midnight Obsidian Technical Strip
  const specBar = elClass(
    'div',
    'pv-spec-bar',
    elClass(
      'span',
      isDraft ? 'pv-spec-item is-warn' : 'pv-spec-item',
      'Trạng thái ',
      el('strong', isDraft ? 'Bản thử nội bộ (chưa công khai)' : 'Bản phát hành công khai'),
    ),
    elClass('span', 'pv-spec-sep', '·'),
    elClass('span', 'pv-spec-item', 'Mạng sau tải ', elClass('strong', 'pv-spec-code', "connect-src 'none'")),
    elClass('span', 'pv-spec-sep', '·'),
    elClass('span', 'pv-spec-item', 'Lưu trữ ', el('strong', '0 cookie · 0 Web Storage')),
    elClass('span', 'pv-spec-sep', '·'),
    elClass('span', 'pv-spec-item', 'Thống kê ', el('strong', isDraft ? 'Chưa kích hoạt' : 'Không theo dõi hành vi')),
  )
  specBar.setAttribute('aria-label', 'Thông số kỹ thuật bảo vệ quyền riêng tư')

  page.append(
    elClass(
      'header',
      'pv-head',
      el('h1', 'Quyền riêng tư & Ranh giới dữ liệu'),
      elClass(
        'p',
        'pv-lead',
        `Toàn bộ lựa chọn và báo cáo PDF chỉ chạy trong RAM của tab hiện tại (${release} · ${asOfVn}), công bố rõ dữ liệu đi qua đâu, khi nào mất và phần ngoài kiểm soát.`,
      ),
      specBar,
    ),
  )

  // Block 1: Three Core Boundaries
  const triad = elClass(
    'section',
    'pv-triad',
    elClass(
      'div',
      'pv-bay',
      elClass(
        'div',
        'pv-bay-head',
        el('h2', 'Khi tự đánh giá'),
        elClass('span', 'pv-pill is-ok', svgIcon('shield', 'icon pv-pill-icon'), el('span', '100% RAM')),
      ),
      el('p', 'Không đăng nhập, tên, email, mã nguồn hay khóa API. Hãy dùng tình huống giả khi thử nghiệm.'),
      el('p', 'Đáp án và kết quả chỉ nằm trong RAM của tab đang mở; mất ngay khi bấm Xóa phiên, tải lại, đóng tab hoặc hết hạn.'),
    ),
    elClass(
      'div',
      'pv-bay',
      elClass(
        'div',
        'pv-bay-head',
        el('h2', 'Tải trang & Nguồn luật'),
        elClass('span', 'pv-pill is-ok', svgIcon('check', 'icon pv-pill-icon'), el('span', '0 tracker')),
      ),
      el('p', 'Không gắn mã theo dõi thao tác, ghi lại phiên, quảng cáo hay tự gửi báo lỗi từ xa.'),
      el('p', 'Liên kết văn bản luật dùng địa chỉ cố định (không chứa đáp án) và luôn cảnh báo trước khi mở sang bên xuất bản.'),
    ),
    elClass(
      'div',
      'pv-bay is-tinted',
      elClass(
        'div',
        'pv-bay-head',
        el('h2', 'Ngoài kiểm soát công cụ'),
        elClass('span', 'pv-pill is-warn', svgIcon('alert', 'icon pv-pill-icon'), el('span', 'Cần tự bảo quản')),
      ),
      el('p', 'Nút Xóa phiên không xóa tệp PDF đã tải về máy, bản đồng bộ đám mây của thiết bị hay lịch sử in.'),
      el('p', 'Công cụ không kiểm soát nhật ký kỹ thuật phía máy chủ tĩnh/CDN khi tải trang hoặc website bên xuất bản luật.'),
    ),
  )
  triad.setAttribute('aria-label', 'Ba ranh giới cốt lõi của phiên đánh giá')
  page.append(triad)

  // Block 2: Data Lifecycle Register with Internal / Cloudflare Draft Toggle
  let activeMode: InfraMode = 'internal'
  const modeButtons: { mode: InfraMode; btn: HTMLButtonElement }[] = []

  const modeGroup = elClass('div', 'pv-mode-tabs')
  modeGroup.setAttribute('role', 'group')
  modeGroup.setAttribute('aria-label', 'Chọn bối cảnh hạ tầng để đối chiếu bảng dữ liệu')

  const draftBanner = elClass(
    'div',
    'pv-draft-banner',
    elClass(
      'div',
      'pv-draft-head',
      el('strong', 'Dự thảo cho Cloudflare Pages · Chưa kích hoạt (OPS01)'),
      elClass('span', 'pv-pill is-warn', svgIcon('alert', 'icon pv-pill-icon'), el('span', 'Chưa áp dụng')),
    ),
    el(
      'p',
      'Đoạn dự thảo này chỉ áp dụng sau khi xác nhận hạ tầng thực tế và hoàn tất duyệt pháp lý. Khi phát hành công khai, phần thử nội bộ sẽ được thay bằng tên, địa chỉ, đầu mối tiếp nhận và kỳ lưu log thực tế của đơn vị vận hành.',
    ),
  )
  draftBanner.hidden = true

  const tbody = el('tbody')

  function renderLifecycleRows() {
    draftBanner.hidden = activeMode !== 'cloudflare'
    tbody.replaceChildren()
    for (const row of buildRows(activeMode, isDraft)) {
      const tdData = elClass('td', 'pv-col-data', row.data)
      tdData.dataset.label = 'Dữ liệu nào'

      const tdWhere = elClass('td', 'pv-col-where', row.where)
      tdWhere.dataset.label = 'Xử lý ở đâu & bao lâu'

      const nodes: (Node | string)[] = row.constraintParts.map(part => {
        if (typeof part === 'string') return part
        if ('code' in part) return codeTag(part.code)
        return externalLink(part.linkLabel, part.url)
      })
      const tdConstraint = elClass('td', 'pv-col-constraint', ...nodes)
      tdConstraint.dataset.label = 'Ràng buộc & khi nào biến mất'

      tbody.append(el('tr', tdData, tdWhere, tdConstraint))
    }
  }

  const tabSpecs: { mode: InfraMode; label: string; isDraftTab?: boolean }[] = [
    { mode: 'internal', label: isDraft ? 'Đang áp dụng · Bản thử nội bộ' : 'Đang áp dụng · Công khai' },
    { mode: 'cloudflare', label: 'Dự thảo · Cloudflare Pages (Chưa kích hoạt)', isDraftTab: true },
  ]

  function syncModeSelection() {
    for (const item of modeButtons) {
      const selected = item.mode === activeMode
      item.btn.className = selected
        ? 'pv-tab is-selected'
        : item.mode === 'cloudflare'
          ? 'pv-tab is-draft-tab'
          : 'pv-tab'
      item.btn.setAttribute('aria-pressed', String(selected))
    }
    renderLifecycleRows()
  }

  for (const spec of tabSpecs) {
    const btn = el(
      'button',
      el('span', spec.label),
      svgIcon('check-filled', 'icon pv-tab-check'),
    ) as HTMLButtonElement
    btn.type = 'button'
    btn.dataset.mode = spec.mode
    btn.onclick = () => {
      if (activeMode === spec.mode) return
      activeMode = spec.mode
      syncModeSelection()
    }
    modeButtons.push({ mode: spec.mode, btn })
    modeGroup.append(btn)
  }

  syncModeSelection()

  const table = elClass(
    'table',
    'pv-table',
    el(
      'thead',
      el('tr', el('th', 'Dữ liệu nào'), el('th', 'Xử lý ở đâu & bao lâu'), el('th', 'Ràng buộc & khi nào biến mất')),
    ),
    tbody,
  )

  const lifecyclePanel = elClass(
    'section',
    'pv-panel',
    elClass(
      'div',
      'pv-panel-header',
      el(
        'div',
        el('h2', 'Bảng vòng đời dữ liệu'),
        elClass('p', 'pv-panel-sub', 'Đối chiếu nơi xử lý, ràng buộc và thời điểm xóa theo từng nhóm dữ liệu.'),
      ),
      modeGroup,
    ),
    draftBanner,
    elClass('div', 'pv-table-wrap', table),
  )
  lifecyclePanel.setAttribute('aria-label', 'Bảng vòng đời dữ liệu')
  page.append(lifecyclePanel)

  // Block 3: Self-Verification & Safe Reporting
  const verifyCard = elClass(
    'section',
    'pv-card',
    el('h2', 'Tự kiểm chứng tại chỗ trong trình duyệt'),
    elClass(
      'ul',
      'pv-list',
      el('li', el('strong', 'Kiểm tra mạng: '), 'Mở ', codeTag('F12 → Network'), ' khi trả lời và tạo PDF để kiểm chứng 0 yêu cầu gửi đáp án ra ngoài.'),
      el('li', el('strong', 'Kiểm tra bộ nhớ: '), 'Mở mục ', codeTag('Application / Storage'), ' để xác nhận cookie, Web Storage và cơ sở dữ liệu trình duyệt đều trống.'),
      el('li', el('strong', 'Chính sách CSP & vòng đời: '), 'Áp dụng ', codeTag("connect-src 'none'"), ', ', codeTag("form-action 'none'"), ', ', codeTag('Referrer-Policy: no-referrer'), ', ', codeTag('autocomplete="off"'), ' và xóa sạch DOM khi ', codeTag('pagehide'), '.'),
    ),
  )

  const reportCard = elClass(
    'section',
    'pv-card',
    el('h2', 'Khi báo sai hoặc yêu cầu hỗ trợ'),
    elClass(
      'ul',
      'pv-list',
      el('li', el('strong', 'Chỉ gửi mã tiêu chí và phiên bản: '), 'Ví dụ ', codeTag(`XB01 · ${release}`), ' kèm mô tả tổng quát qua kênh mời thử hoặc mục Liên hệ.'),
      el('li', el('strong', 'Tuyệt đối không gửi: '), 'Câu trả lời khảo sát, tệp PDF kết quả, ảnh chụp màn hình, dữ liệu khách hàng thật, mã nguồn hoặc khóa API.'),
      el('li', el('strong', 'Quyền với dữ liệu liên hệ: '), 'Có thể yêu cầu xem, sửa, xóa hoặc hạn chế xử lý qua chính kênh đã liên hệ; nếu gửi nhầm thông tin nhạy cảm, hãy báo ngay và không gửi lại phần đã lộ.'),
    ),
  )

  page.append(elClass('div', 'pv-bottom-grid', verifyCard, reportCard))

  // Bottom Return & Cross-Navigation Bar
  const primaryAction = ctx.inSession
    ? button('Quay lại khảo sát đang làm', ctx.returnToSurvey, 'primary')
    : button('Về trang đầu & chọn luồng dữ liệu', ctx.goHome, 'primary')

  page.append(
    elClass(
      'div',
      'pv-actions',
      primaryAction,
      button('Phạm vi rà soát', () => ctx.openPage('scope')),
      button('Minh bạch & Phiên bản', () => ctx.openPage('transparency')),
      button('Liên hệ & Góp ý', () => ctx.openPage('contact')),
    ),
  )

  return page
}
