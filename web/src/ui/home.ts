import { edition, guidance, policy, profiles } from '../gate'
import type { FlowKind, Status } from '../types'
import { button, details, el, elClass, radio, statusBadge, svgIcon, type IconName } from './dom'

export type InfoPageId = 'about' | 'scope' | 'privacy' | 'transparency' | 'contact'

interface PreviewContext {
  id: 'PRE_BETA' | 'LIVE'
  tabLabel: string
  tag: string
  title: string
  desc: string
  diffs: { label: string; detail: string }[]
}

const CONTEXTS: PreviewContext[] = [
  {
    id: 'PRE_BETA',
    tabLabel: 'Sắp mở beta',
    tag: 'Trước khi mở beta · Tắt chế tài V/W',
    title: 'Sắp mở beta · Vibe-coding & Nhóm nhỏ',
    desc: 'Rà lỗi đồng ý, phân quyền BaaS, API AI và chuyển xuyên biên giới trước ngày ra mắt.',
    diffs: [
      { label: 'Chế tài', detail: 'Tắt tra cứu mức phạt NĐ 330/363 (V/W), vẫn giữ GAP cần sửa trước ra mắt.' },
      { label: 'Câu hỏi ẩn', detail: 'Bỏ qua câu hậu vận hành A13, A14, N08; AI08 và AN05 chuyển rà riêng.' },
      { label: 'Trọng tâm', detail: 'Đồng ý (CN), phân quyền BaaS (CL), API AI và chuyển xuyên biên giới (XB01).' },
    ],
  },
  {
    id: 'LIVE',
    tabLabel: 'Đang vận hành thật',
    tag: 'Đã có người dùng · 44–49 tiêu chí',
    title: 'Đang vận hành thật · Doanh nghiệp & Hộ KD',
    desc: 'Đối chiếu 11–14 văn bản luật Việt Nam, xếp 3 việc ưu tiên, căn cứ điều khoản và xuất PDF A4.',
    diffs: [
      { label: 'Chế tài', detail: 'Bật tra cứu điều khoản phạt V/W cho các GAP khi sản phẩm đang vận hành.' },
      { label: 'Câu hỏi đủ', detail: 'Xét đủ định kỳ (A13–A14, N08) và cấp độ hệ thống HT01–HT03 nếu là doanh nghiệp.' },
      { label: 'Đầu ra', detail: 'Xếp 3 việc ưu tiên, gắn căn cứ điều khoản và hồ sơ cần lưu giữ.' },
    ],
  },
]

const FLOW_EXAMPLES: Record<FlowKind, string> = {
  CONTENT: 'Tệp tải lên, prompt gửi tới AI, nội dung nhập',
  ACCOUNT: 'Email đăng nhập, số điện thoại, mã người dùng',
  LOG: 'Địa chỉ IP, mã phiên, phân tích hành vi, báo lỗi',
  OTHER: 'Email giao dịch, webhook hoặc gỡ lỗi nội bộ',
}

const STATUS_DESCRIPTIONS: Record<Status, string> = {
  GAP: 'Điểm tự khai còn thiếu hoặc cần xong trước mở beta, kèm bước xử lý và bằng chứng.',
  REVIEW: 'Cần chuyên môn rà riêng do vướng ranh giới chủ thể hoặc ngoài phần kết luận tự động.',
  UNKNOWN: 'Thiếu dữ kiện quyết định. Báo cáo chỉ đích danh câu đang chọn “Chưa rõ” để bạn sửa ngay.',
  OK: 'Ghi nhận bạn tự khai đã đáp ứng điểm được hỏi kèm minh chứng nên lưu — không phải chứng nhận.',
  EXEMPT: 'Đáp ứng miễn trừ hẹp theo tự khai (như Điều 38), luôn nhắc rõ các nghĩa vụ không được miễn.',
  NA: 'Yếu tố pháp lý của tiêu chí chưa phát sinh ở luồng này, không cộng vào số đã thực hiện.',
}

const STATUS_ORDER: Status[] = ['GAP', 'REVIEW', 'UNKNOWN', 'OK', 'EXEMPT', 'NA']

export function home(start: (kind: FlowKind) => void, openPage: (page: InfoPageId) => void): HTMLElement {
  const root = elClass('div', 'home-view')
  let activeCompareId: PreviewContext['id'] = CONTEXTS[0].id
  let selectedFlow: FlowKind = (guidance.flows[0]?.id as FlowKind) ?? 'CONTENT'

  const ruleCount = profiles[edition]?.rules.length ?? policy.rules.length
  const sourceCount = profiles[edition]?.sources.length ?? Object.keys(policy.sources).length

  // Live Spec Ticket value nodes bound strictly to 0B (Luồng xét) + static Bảo mật & Bối cảnh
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
      elClass('div', 'spec-row', elClass('span', 'spec-key', 'Bối cảnh'), elClass('span', 'spec-val', 'Xác nhận tại Bước 1')),
      elClass('div', 'spec-row', elClass('span', 'spec-key', 'Luồng xét'), specFlowVal),
      elClass('div', 'spec-row', elClass('span', 'spec-key', 'Bảo mật'), specSecurityVal),
    ),
  )
  specTicket.setAttribute('aria-label', 'Thông số cấu hình phiên dự kiến')

  root.append(elClass('section', 'home-hero', heroLeft, specTicket))

  // --- Unified Architectural Workbench (40/60) ---
  // 0A · Non-selectable PRE_BETA vs LIVE comparison tabs
  const tabButtons: HTMLButtonElement[] = []
  const tabPanels: HTMLElement[] = []
  const tabList = elClass('div', 'context-tabs')
  tabList.setAttribute('role', 'tablist')
  tabList.setAttribute('aria-label', 'So sánh phạm vi theo bối cảnh')

  function activateCompareTab(id: PreviewContext['id'], moveFocus = false) {
    activeCompareId = id
    tabButtons.forEach((btn, idx) => {
      const active = btn.dataset.context === id
      btn.className = active ? 'context-tab is-active' : 'context-tab'
      btn.setAttribute('aria-selected', String(active))
      btn.tabIndex = active ? 0 : -1
      tabPanels[idx].hidden = !active
      if (active && moveFocus) btn.focus()
    })
  }

  const comparePanelsWrap = elClass('div', 'context-panels')

  for (const [idx, ctx] of CONTEXTS.entries()) {
    const isInitial = ctx.id === activeCompareId
    const slug = ctx.id === 'PRE_BETA' ? 'pre-beta' : 'live'
    const tabId = `ctx-tab-${slug}`
    const panelId = `ctx-panel-${slug}`

    const tab = elClass('button', isInitial ? 'context-tab is-active' : 'context-tab', ctx.tabLabel) as HTMLButtonElement
    tab.type = 'button'
    tab.id = tabId
    tab.dataset.context = ctx.id
    tab.setAttribute('role', 'tab')
    tab.setAttribute('aria-selected', String(isInitial))
    tab.setAttribute('aria-controls', panelId)
    tab.tabIndex = isInitial ? 0 : -1
    tab.onclick = () => activateCompareTab(ctx.id)
    tab.onkeydown = e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault()
        const nextIdx = (idx + (e.key === 'ArrowRight' ? 1 : -1) + CONTEXTS.length) % CONTEXTS.length
        activateCompareTab(CONTEXTS[nextIdx].id, true)
      } else if (e.key === 'Home') {
        e.preventDefault()
        activateCompareTab(CONTEXTS[0].id, true)
      } else if (e.key === 'End') {
        e.preventDefault()
        activateCompareTab(CONTEXTS[CONTEXTS.length - 1].id, true)
      }
    }
    tabButtons.push(tab)
    tabList.append(tab)

    const tagText = ctx.id === 'LIVE'
      ? `Đã có người dùng · ${ruleCount} tiêu chí (${sourceCount} nguồn)`
      : ctx.tag
    const diffItems = ctx.diffs.map(d => el('li', el('strong', `${d.label}: `), d.detail))
    const panel = elClass(
      'div',
      'context-panel',
      elClass(
        'div',
        'context-panel-head',
        elClass('span', 'context-tag', tagText),
        elClass('h3', 'context-panel-title', ctx.title),
      ),
      elClass('p', 'context-panel-desc', ctx.desc),
      elClass('ul', 'context-diff-list', ...diffItems),
    )
    panel.id = panelId
    panel.setAttribute('role', 'tabpanel')
    panel.setAttribute('aria-labelledby', tabId)
    panel.hidden = !isInitial
    tabPanels.push(panel)
    comparePanelsWrap.append(panel)
  }

  const contextCompare = elClass('div', 'context-compare', tabList, comparePanelsWrap)

  const bayContext = elClass(
    'div',
    'wb-bay',
    elClass('span', 'wb-bay-title', '0A · Xem phạm vi theo bối cảnh'),
    contextCompare,
    elClass(
      'p',
      'wb-note',
      'Bạn sẽ xác nhận chính xác ở Bước 1 (tư cách chủ thể S03 và giai đoạn S04). Phần này chỉ đối chiếu phạm vi trước khi bắt đầu.',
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
      el('p', '18 định lý (L1–L18) trên logic Có / Không / Chưa rõ giúp không bỏ sót nhánh, giữ ranh giới chủ thể và truy vết tới điều khoản.'),
      elClass('div', 'pillar-actions', button('Đọc về phương pháp & Lean 4', () => openPage('about'), 'link')),
    ),
    elClass(
      'div',
      'pillar-cell',
      el('h3', `Phạm vi công khai (${ruleCount} tiêu chí · ${sourceCount} nguồn)`),
      el('p', profiles[edition]?.disclosure ?? 'Công bố rõ các văn bản đã mô hình hóa cùng phần nghĩa vụ chuyên ngành, thuế chưa đánh giá.'),
      elClass('div', 'pillar-actions', button('Xem đầy đủ phạm vi & căn cứ', () => openPage('scope'), 'link')),
    ),
    elClass(
      'div',
      'pillar-cell',
      el('h3', '100% cục bộ trong RAM trình duyệt'),
      el('p', 'Tải lại hay đóng tab sẽ xóa sạch phiên. Không cookie, không lưu cục bộ, không đòi tên công ty, mã nguồn hay dữ liệu thật.'),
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
