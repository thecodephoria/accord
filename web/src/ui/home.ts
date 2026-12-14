import { edition, guidance, policy, profiles } from '../gate'
import type { FlowKind, Status } from '../types'
import { button, details, el, elClass, radio, statusBadge, svgIcon, type IconName } from './dom'

export type InfoPageId = 'about' | 'scope' | 'privacy' | 'transparency' | 'contact'

interface PreviewContext {
  id: 'PRE_BETA' | 'LIVE'
  tag: string
  title: string
  desc: string
  specLabel: string
}

const CONTEXTS: PreviewContext[] = [
  {
    id: 'PRE_BETA',
    tag: 'Trước khi mở beta · Tắt chế tài',
    title: 'Sắp mở beta · Vibe-coding & Nhóm nhỏ',
    desc: 'Rà lỗi đồng ý, phân quyền BaaS, API AI và chuyển xuyên biên giới trước ngày ra mắt.',
    specLabel: 'Sắp mở beta · Tắt chế tài',
  },
  {
    id: 'LIVE',
    tag: 'Đã có người dùng · 44–49 tiêu chí',
    title: 'Đang vận hành thật · Doanh nghiệp & Hộ kinh doanh',
    desc: 'Đối chiếu 11–14 văn bản luật Việt Nam, xếp 3 việc ưu tiên, căn cứ điều khoản và xuất PDF A4.',
    specLabel: 'Đang vận hành thật · Đầy đủ',
  },
]

const FLOW_EXAMPLES: Record<FlowKind, string> = {
  CONTENT: 'Tệp tải lên, prompt gửi tới AI, nội dung nhập',
  ACCOUNT: 'Email đăng nhập, số điện thoại, mã người dùng',
  LOG: 'Địa chỉ IP, mã phiên, phân tích hành vi, báo lỗi',
  OTHER: 'Email giao dịch, webhook hoặc gỡ lỗi nội bộ',
}

const STATUS_DESCRIPTIONS: Record<Status, string> = {
  GAP: 'Điểm tự khai còn thiếu (hoặc cần hoàn tất trước mở beta). Kèm bước xử lý và bằng chứng kiểm tra.',
  REVIEW: 'Có dấu hiệu cần rà riêng chuyên môn, vướng ranh giới tư cách chủ thể hoặc nằm ngoài phần kết luận tự động.',
  UNKNOWN: 'Thiếu dữ kiện quyết định. Công cụ chỉ đích danh câu gốc đang chọn “Chưa rõ” để bạn hỏi lại và sửa ngay.',
  OK: 'Xác nhận bạn đã tự khai thực hiện điểm được hỏi kèm minh chứng nên lưu giữ — không phải chứng nhận tuân thủ.',
  EXEMPT: 'Đáp ứng điều kiện miễn trừ hẹp theo tự khai (như Điều 38), luôn nhắc các nghĩa vụ không được miễn đi kèm.',
  NA: 'Yếu tố pháp lý của tiêu chí chưa xuất hiện trong luồng này; không cộng vào số đã thực hiện.',
}

const STATUS_ORDER: Status[] = ['GAP', 'REVIEW', 'UNKNOWN', 'OK', 'EXEMPT', 'NA']

export function home(start: (kind: FlowKind) => void, openPage: (page: InfoPageId) => void): HTMLElement {
  const root = elClass('div', 'home-view')
  let selectedContext: PreviewContext = CONTEXTS[0]
  let selectedFlow: FlowKind = (guidance.flows[0]?.id as FlowKind) ?? 'CONTENT'

  const ruleCount = profiles[edition]?.rules.length ?? policy.rules.length
  const sourceCount = profiles[edition]?.sources.length ?? Object.keys(policy.sources).length

  // Live Spec Ticket value nodes updated synchronously on 0A / 0B selection
  const specContextVal = elClass('span', 'spec-val', selectedContext.specLabel)
  const specFlowVal = elClass('span', 'spec-val', `01 · ${guidance.flows[0]?.label ?? 'Nội dung gửi và nhận'}`)
  const specSecurityVal = elClass('span', 'spec-val', 'Chỉ RAM trình duyệt · Không lưu')

  // --- Hero (Asymmetric 64/36) ---
  const conn1 = elClass('li', 'journey-connector')
  conn1.setAttribute('aria-hidden', 'true')
  const conn2 = elClass('li', 'journey-connector')
  conn2.setAttribute('aria-hidden', 'true')
  const rail = elClass(
    'ol',
    'journey-rail',
    elClass('li', 'journey-node is-active', elClass('span', 'journey-node-num', '01'), el('span', 'Khởi tạo')),
    conn1,
    elClass('li', 'journey-node', elClass('span', 'journey-node-num', '02'), el('span', '7 bước nhánh động')),
    conn2,
    elClass('li', 'journey-node', elClass('span', 'journey-node-num', '03'), el('span', 'Báo cáo 4 tầng & PDF A4')),
  )
  rail.setAttribute('aria-label', 'Lộ trình đánh giá 3 chặng')

  const heroLeft = elClass(
    'div',
    'home-hero-copy',
    rail,
    elClass('h1', 'home-title', 'Tự đánh giá tuân thủ dữ liệu và an ninh mạng tại Việt Nam.'),
  )

  const specTicket = elClass(
    'aside',
    'spec-ticket',
    elClass('div', 'spec-ticket-head', `Cấu hình phiên dự kiến · Lean 4 (L1–L18)`),
    elClass(
      'div',
      'spec-rows',
      elClass('div', 'spec-row', elClass('span', 'spec-key', 'Bối cảnh'), specContextVal),
      elClass('div', 'spec-row', elClass('span', 'spec-key', 'Luồng xét'), specFlowVal),
      elClass('div', 'spec-row', elClass('span', 'spec-key', 'Bảo mật'), specSecurityVal),
    ),
  )
  specTicket.setAttribute('aria-label', 'Thông số cấu hình phiên dự kiến')

  root.append(elClass('section', 'home-hero', heroLeft, specTicket))

  // --- Unified Architectural Workbench (40/60) ---
  const contextButtons: HTMLButtonElement[] = []
  const contextList = elClass('div', 'context-list')

  function selectContext(ctx: PreviewContext) {
    selectedContext = ctx
    specContextVal.textContent = ctx.id === 'LIVE'
      ? `Đang vận hành thật · ${ruleCount} tiêu chí`
      : ctx.specLabel
    for (const btn of contextButtons) {
      const active = btn.dataset.context === ctx.id
      btn.classList.toggle('is-selected', active)
      btn.setAttribute('aria-pressed', String(active))
    }
  }

  for (const ctx of CONTEXTS) {
    const isFirst = ctx.id === selectedContext.id
    const tagText = ctx.id === 'LIVE'
      ? `Đã có người dùng · ${ruleCount} tiêu chí (${sourceCount} nguồn)`
      : ctx.tag
    const btn = elClass(
      'button',
      isFirst ? 'choice-card is-selected' : 'choice-card',
      elClass(
        'span',
        'choice-card-top',
        elClass('span', 'choice-card-meta', elClass('span', 'context-tag', tagText)),
        elClass(
          'span',
          'choice-card-status',
          elClass('span', 'selected-pill', 'Đang chọn'),
          svgIcon('check-filled', 'icon choice-check'),
        ),
      ),
      elClass('span', 'choice-title', ctx.title),
      elClass('span', 'choice-desc', ctx.desc),
    ) as HTMLButtonElement
    btn.type = 'button'
    btn.dataset.context = ctx.id
    btn.setAttribute('aria-pressed', String(isFirst))
    btn.onclick = () => selectContext(ctx)
    contextButtons.push(btn)
    contextList.append(btn)
  }

  const bayContext = elClass(
    'div',
    'wb-bay',
    elClass('span', 'wb-bay-title', '0A · Xem phạm vi theo bối cảnh'),
    contextList,
    elClass(
      'p',
      'wb-note',
      'Dùng để xem nhanh phạm vi áp dụng; bạn vẫn tự xác nhận tư cách chủ thể và giai đoạn tại Bước 1.',
    ),
  )

  // 0B · Data Flow 2x2 Selector
  const flowGrid = elClass('div', 'flow-grid')
  flowGrid.id = 'flows'
  const multiBody = elClass('div', 'multi-examples')
  multiBody.append(
    el('p', 'Chọn một luồng trước. Sau khi lưu báo cáo PDF, xóa phiên rồi đánh giá luồng còn lại. Tách riêng từng mục đích, vai trò và đường đi của dữ liệu.'),
  )

  const flows = guidance.flows.length
    ? guidance.flows
    : [{ id: 'OTHER', label: 'Hoạt động khác', examples: ['Đánh giá một hoạt động xử lý dữ liệu cụ thể.'] }]

  for (const [idx, item] of flows.entries()) {
    const id = item.id as FlowKind
    const num = String(idx + 1).padStart(2, '0')
    const checked = id === selectedFlow
    const input = radio('flow', id, checked, () => {
      selectedFlow = id
      specFlowVal.textContent = `${num} · ${item.label}`
    })

    const card = elClass(
      'label',
      'choice-card flow-card',
      input,
      elClass(
        'span',
        'choice-card-top',
        elClass(
          'span',
          'choice-card-meta',
          elClass('span', 'flow-index', num),
          elClass('span', 'flow-icon-wrap', svgIcon(id as IconName, 'icon')),
        ),
        elClass(
          'span',
          'choice-card-status',
          elClass('span', 'selected-pill', 'Đang chọn'),
          svgIcon('check-filled', 'icon choice-check'),
        ),
      ),
      elClass('span', 'choice-title', item.label),
      elClass('span', 'choice-desc', FLOW_EXAMPLES[id] ?? item.examples[0] ?? ''),
    )
    flowGrid.append(card)

    const block = el('div', el('h3', item.label), ...item.examples.map(s => el('p', s)))
    multiBody.append(block)
  }

  const multiDetails = details('Tôi có nhiều luồng dữ liệu?', multiBody)
  multiDetails.id = 'multi'
  multiDetails.className = 'multi-details'

  const flowFieldset = elClass(
    'fieldset',
    'flow-fieldset',
    elClass('legend', 'wb-bay-title', '0B · Chọn một luồng dữ liệu để bắt đầu'),
    flowGrid,
  )

  const bayFlows = elClass('div', 'wb-bay', flowFieldset, multiDetails)

  // Integrated Workbench Action Footer
  const privacyLink = button('Chính sách riêng tư', () => openPage('privacy'), 'link')
  const assurance = elClass(
    'div',
    'workbench-assurance',
    svgIcon('shield', 'icon'),
    el('span', 'Miễn phí · Không đăng nhập · Không chấm điểm % hay nhãn “Đã tuân thủ”.'),
    privacyLink,
  )

  const startBtn = elClass(
    'button',
    'btn btn-primary primary workbench-cta',
    el('span', 'Bắt đầu bước 1/7'),
    svgIcon('arrow-right', 'icon'),
  ) as HTMLButtonElement
  startBtn.id = 'start'
  startBtn.type = 'button'
  startBtn.onclick = () => start(selectedFlow)

  const workbench = elClass(
    'section',
    'workbench',
    elClass('div', 'workbench-grid', bayContext, bayFlows),
    elClass('div', 'workbench-footer', assurance, startBtn),
  )
  workbench.setAttribute('aria-label', 'Bàn chọn bối cảnh và luồng dữ liệu')

  root.append(workbench)

  // --- Below the Fold: Transparency & 6 Statuses ---
  const statusGrid = elClass('div', 'status-legend-grid')
  for (const status of STATUS_ORDER) {
    statusGrid.append(
      elClass(
        'div',
        'status-legend-item',
        statusBadge(status),
        el('p', STATUS_DESCRIPTIONS[status]),
      ),
    )
  }

  const pillars = elClass(
    'div',
    'pillars-strip',
    elClass(
      'div',
      'pillar-cell',
      el('h3', 'Quy tắc chứng minh bằng Lean 4'),
      el('p', '18 định lý cấu trúc (L1–L18) trên logic 3 giá trị Có / Không / Chưa rõ đảm bảo không bỏ sót nhánh, bảo toàn ranh giới chủ thể và truy vết thẳng tới điều khoản.'),
      elClass('div', 'pillar-actions', button('Đọc về phương pháp & Lean 4', () => openPage('about'), 'link')),
    ),
    elClass(
      'div',
      'pillar-cell',
      el('h3', `Phạm vi công khai (${ruleCount} tiêu chí · ${sourceCount} nguồn)`),
      el('p', profiles[edition]?.disclosure ?? 'Công bố rõ các văn bản đã mô hình hóa và những nghĩa vụ chuyên ngành, đăng ký kinh doanh, thuế chưa đánh giá.'),
      elClass('div', 'pillar-actions', button('Xem đầy đủ phạm vi & căn cứ', () => openPage('scope'), 'link')),
    ),
    elClass(
      'div',
      'pillar-cell',
      el('h3', '100% cục bộ trong RAM trình duyệt'),
      el('p', 'Tải lại hoặc đóng tab sẽ xóa sạch phiên. Không cookie, không lưu trữ cục bộ, không yêu cầu tên công ty, mã nguồn, khóa API hay dữ liệu người dùng thật.'),
      elClass('div', 'pillar-actions', button('Xem Minh bạch & Phiên bản', () => openPage('transparency'), 'link')),
    ),
  )

  const transparency = elClass(
    'section',
    'home-transparency',
    elClass('h2', 'section-heading', 'Minh bạch phương pháp · 6 trạng thái kết quả & căn cứ pháp lý'),
    elClass(
      'p',
      'section-lead',
      'Mỗi tiêu chí trả về đúng một trong 6 trạng thái kèm điều khoản, câu trả lời quyết định và minh chứng gợi ý — tuyệt đối không quy đổi sang điểm phần trăm tuân thủ.',
    ),
    statusGrid,
    pillars,
  )

  root.append(transparency)
  return root
}
