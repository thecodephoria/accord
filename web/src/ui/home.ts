import { edition, guidance, policy, profiles } from '../gate'
import type { FlowKind } from '../types'
import { button, details, el, elClass, radio, svgIcon, type IconName } from './dom'
import { FRIENDLY_FLOWS } from './friendly-copy'

export type InfoPageId = 'scope' | 'method' | 'contact' | 'about' | 'privacy' | 'transparency'

export function home(start: (kind: FlowKind) => void, openPage: (page: InfoPageId) => void): HTMLElement {
  const root = elClass('div', 'home-view')
  let selectedFlow: FlowKind = (guidance.flows[0]?.id as FlowKind) ?? 'CONTENT'

  const ruleCount = profiles[edition]?.rules.length ?? policy.rules.length
  const sourceCount = profiles[edition]?.sources.length ?? Object.keys(policy.sources).length

  const hero = elClass(
    'section',
    'home-hero',
    elClass('h1', 'home-title', 'Tự rà soát nghĩa vụ dữ liệu, an ninh mạng và AI cho hoạt động kinh doanh tại Việt Nam.'),
    elClass(
      'p',
      'home-lead',
      'Dành cho doanh nghiệp vừa và nhỏ chưa có phòng IT hay pháp chế riêng, hộ kinh doanh và nhóm làm sản phẩm số. Chọn một việc bạn đang làm với dữ liệu để biết mục nào cần xử lý trước, căn cứ vào đâu và tải báo cáo PDF ngay trên máy.',
    ),
    elClass(
      'div',
      'home-meta-pills',
      elClass('span', 'home-meta-pill', 'Hộ kinh doanh · Doanh nghiệp vừa & nhỏ · Nhóm làm sản phẩm'),
      elClass('span', 'home-meta-pill', 'Sắp triển khai hoặc đang vận hành'),
      elClass('span', 'home-meta-pill', `Đối chiếu ${ruleCount} tiêu chí · ${sourceCount} nguồn văn bản luật`),
    ),
  )

  const flowGrid = elClass('div', 'flow-grid')
  flowGrid.id = 'flows'
  const multiBody = elClass('div', 'multi-examples')
  multiBody.append(
    el('p', 'Chọn một hoạt động để kiểm tra trước. Sau khi tải báo cáo PDF, bạn có thể bấm rà soát hoạt động khác để làm tiếp phần còn lại, tách riêng từng mục đích và nơi lưu dữ liệu.'),
  )

  const flows = guidance.flows.length
    ? guidance.flows
    : [{ id: 'OTHER', label: 'Hoạt động khác', examples: ['Đánh giá một hoạt động xử lý dữ liệu cụ thể.'] }]

  for (const item of flows) {
    const id = item.id as FlowKind
    const copy = FRIENDLY_FLOWS[id]
    const title = copy?.title ?? item.label
    const shortDesc = copy?.shortDesc ?? item.examples[0] ?? ''
    const checked = id === selectedFlow
    const input = radio('flow', id, checked, () => {
      selectedFlow = id
    })

    const card = elClass(
      'label',
      'choice-card flow-card',
      input,
      elClass(
        'span',
        'choice-card-top',
        elClass('span', 'flow-icon-wrap', svgIcon(id as IconName, 'icon')),
        elClass(
          'span',
          'choice-card-status',
          elClass('span', 'selected-pill', 'Đang chọn'),
          svgIcon('check-filled', 'icon choice-check'),
        ),
      ),
      elClass('span', 'choice-title', title),
      elClass('span', 'choice-desc', shortDesc),
    )
    flowGrid.append(card)

    const exampleLines = copy?.examples ?? item.examples
    multiBody.append(el('div', el('h3', title), ...exampleLines.map(s => el('p', s))))
  }

  const multiDetails = details('Đơn vị tôi có nhiều hoạt động dữ liệu khác nhau thì làm thế nào?', multiBody)
  multiDetails.id = 'multi'
  multiDetails.className = 'multi-details'

  const flowLegend = elClass('legend', 'sr-only', 'Chọn một hoạt động sử dụng dữ liệu')
  const flowFieldset = elClass('fieldset', 'flow-fieldset', flowLegend, flowGrid)

  const privacyLink = button('Xem cách bảo mật', () => openPage('privacy'), 'link')
  const assurance = elClass(
    'div',
    'workbench-assurance',
    svgIcon('shield', 'icon'),
    el('span', 'Miễn phí · Không cần tài khoản · Tự xóa khi đóng trang.'),
    privacyLink,
  )

  const startBtn = elClass(
    'button',
    'btn btn-primary primary workbench-cta',
    el('span', 'Bắt đầu rà soát'),
    svgIcon('arrow-right', 'icon'),
  ) as HTMLButtonElement
  startBtn.id = 'start'
  startBtn.type = 'button'
  startBtn.onclick = () => start(selectedFlow)

  const selectorPanel = elClass(
    'section',
    'home-selector-panel',
    elClass(
      'div',
      'selector-head',
      elClass('h2', 'selector-heading', 'Bạn muốn kiểm tra hoạt động nào trước?'),
      elClass(
        'p',
        'selector-sub',
        'Mỗi lượt chỉ xét gọn một hoạt động để báo cáo không bị trộn lẫn. Ở bước đầu tiên, bạn sẽ chọn tiếp loại hình đơn vị và trạng thái đang vận hành hay sắp triển khai.',
      ),
    ),
    flowFieldset,
    multiDetails,
    elClass('div', 'selector-footer', assurance, startBtn),
  )
  selectorPanel.setAttribute('aria-label', 'Chọn hoạt động cần rà soát')

  const trustStrip = elClass(
    'section',
    'home-trust-strip',
    elClass(
      'div',
      'trust-col',
      el('h3', 'Qoreveil × Luật Tân Sơn'),
      el('p', 'Xây dựng bởi Qoreveil cùng Công ty TNHH Luật Tân Sơn. Mỗi kết luận đều chỉ rõ điều khoản áp dụng và phần cần hỏi luật sư riêng.'),
      elClass('div', 'trust-actions', button('Xem cách làm & bảo mật', () => openPage('method'), 'link')),
    ),
    elClass(
      'div',
      'trust-col',
      el('h3', 'Phạm vi minh bạch'),
      el('p', 'Bao phủ dữ liệu số, dữ liệu cá nhân, đám mây, AI và an ninh mạng. Nêu rõ các mảng chưa xét như thuế hay giấy phép chuyên ngành.'),
      elClass('div', 'trust-actions', button('Xem phạm vi & văn bản luật', () => openPage('scope'), 'link')),
    ),
    elClass(
      'div',
      'trust-col',
      el('h3', 'Hướng dẫn thực tế, không chấm điểm %'),
      el('p', 'Chia sẵn đầu việc cho người quản lý, bên làm phần mềm hoặc web và luật sư; không quy đổi phần trăm hay gắn nhãn Đã tuân thủ.'),
    ),
  )
  trustStrip.setAttribute('aria-label', 'Cam kết và phạm vi công cụ')

  root.append(hero, selectorPanel, trustStrip)
  return root
}
