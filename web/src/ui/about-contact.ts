import { edition, policy, profiles } from '../gate'
import { CONTACT_CONFIG } from './contact-config'
import { button, el, elClass, statusBadge, svgIcon } from './dom'
import type { InfoPageId } from './home'

export interface AboutContactContext {
  inSession: boolean
  returnToSurvey: () => void
  goHome: () => void
  openPage?: (pageId: InfoPageId) => void
}

const CONTACT_TOPICS = [
  { id: 'legal', label: 'Góp ý pháp lý' },
  { id: 'bug', label: 'Báo lỗi kỹ thuật' },
  { id: 'collab', label: 'Hợp tác chuyên môn' },
  { id: 'other', label: 'Khác' },
] as const

type TopicId = (typeof CONTACT_TOPICS)[number]['id']

function codeSpan(text: string) {
  return elClass('span', 'ac-code', text)
}

function externalLink(label: string, href: string, className = 'ac-ext-link') {
  const link = el('a', el('span', label), svgIcon('external', 'icon icon-xs'))
  link.className = className
  link.href = href
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  link.title = 'Mở liên kết ngoài ở tab mới · Không gửi dữ liệu phiên'
  link.setAttribute('aria-label', `${label} (mở tab mới · không gửi dữ liệu phiên)`)
  return link
}

function specStrip(items: { key: string; value: string; code?: boolean }[]) {
  const strip = elClass('div', 'ac-spec-strip')
  items.forEach((item, idx) => {
    if (idx > 0) strip.append(elClass('span', 'ac-spec-sep', '·'))
    const valNode = item.code ? elClass('strong', 'ac-spec-code', item.value) : el('strong', item.value)
    strip.append(elClass('span', 'ac-spec-item', `${item.key} `, valNode))
  })
  return strip
}

function creditsList(detailed = false) {
  return elClass(
    'dl',
    'ac-dl',
    elClass(
      'div',
      'ac-dl-row',
      el('dt', detailed ? 'Kiến trúc' : 'Phát triển'),
      detailed
        ? el('dd', el('strong', CONTACT_CONFIG.partners.qoreveilName), elClass('span', 'ac-muted', ' · 100% RAM & Lean 4'))
        : el(
            'dd',
            el('strong', CONTACT_CONFIG.partners.qoreveilName),
            ' × ',
            externalLink(CONTACT_CONFIG.partners.tanSonName, CONTACT_CONFIG.partners.tanSonUrl),
            ' ',
            elClass('span', 'ac-muted ac-nowrap', '· MST ', codeSpan(CONTACT_CONFIG.partners.tanSonTaxId)),
          ),
    ),
    ...(detailed
      ? [
          elClass(
            'div',
            'ac-dl-row',
            el('dt', 'Pháp lý'),
            el(
              'dd',
              externalLink(CONTACT_CONFIG.partners.tanSonName, CONTACT_CONFIG.partners.tanSonUrl),
              ' ',
              elClass('span', 'ac-muted ac-nowrap', '· MST ', codeSpan(CONTACT_CONFIG.partners.tanSonTaxId)),
            ),
          ),
        ]
      : []),
    elClass(
      'div',
      'ac-dl-row',
      el('dt', 'Tác giả'),
      el(
        'dd',
        externalLink(CONTACT_CONFIG.author.name, CONTACT_CONFIG.author.linkedinUrl),
        elClass('span', 'ac-muted', ' · Khởi xướng & thiết kế'),
      ),
    ),
  )
}

function bottomActions(ctx: AboutContactContext, currentPage: 'about' | 'contact') {
  const primaryAction = ctx.inSession
    ? button('Quay lại khảo sát đang làm', ctx.returnToSurvey, 'primary')
    : button('Về trang đầu & chọn luồng dữ liệu', ctx.goHome, 'primary')
  const row = elClass('div', 'ac-bottom-actions', primaryAction)
  if (ctx.openPage) {
    if (currentPage === 'about') {
      row.append(
        button('Phạm vi & văn bản luật', () => ctx.openPage?.('scope')),
        button('Liên hệ & Góp ý', () => ctx.openPage?.('contact')),
      )
    } else {
      row.append(
        button('Giới thiệu & Lean 4', () => ctx.openPage?.('about')),
        button('Phạm vi & văn bản luật', () => ctx.openPage?.('scope')),
      )
    }
  }
  return row
}

export function buildMailtoHref(topicLabel: string, note: string, release: string): string {
  const subject = `[Tuân thủ số · ${release}] ${topicLabel}`
  const bodyLines = [
    `Chủ đề: ${topicLabel}`,
    `Phiên bản: ${release}`,
    '',
    note.trim() || '(Nhập nội dung trao đổi của bạn tại đây)',
    '',
    '---',
    'Lưu ý: Không đính kèm đáp án khảo sát, tệp PDF kết quả hoặc dữ liệu người dùng thật.',
  ]
  return `mailto:${CONTACT_CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`
}

async function copyEmailText(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Fall through to legacy selection copy when Clipboard API is restricted.
  }
  if (typeof document === 'undefined' || !document.body) return false
  const ta = document.createElement('textarea')
  ta.value = text
  ta.setAttribute('readonly', '')
  ta.className = 'ac-clipboard-proxy'
  document.body.append(ta)
  ta.select()
  let ok = false
  try {
    ok = typeof document.execCommand === 'function' && document.execCommand('copy')
  } catch {
    ok = false
  }
  ta.remove()
  return ok
}

export function renderAboutPage(ctx: AboutContactContext): HTMLElement {
  const release = policy?.release ?? 'vn-2026.12.14-draft.4'
  const ruleCount = profiles[edition]?.rules.length ?? policy?.rules.length ?? 0
  const sourceCount = profiles[edition]?.sources.length ?? Object.keys(policy?.sources ?? {}).length

  const page = elClass('article', 'ac-page')

  const head = elClass(
    'header',
    'ac-head',
    elClass('h1', 'ac-h1', 'Giới thiệu về Tuân thủ số'),
    elClass(
      'p',
      'ac-lead',
      'Công cụ tự đánh giá nghĩa vụ dữ liệu, AI và an ninh mạng tại Việt Nam — miễn phí, chạy 100% trong RAM trình duyệt.',
    ),
    specStrip([
      { key: 'Phiên bản', value: release, code: true },
      { key: 'Quy mô', value: `${ruleCount} tiêu chí (${edition}) · ${sourceCount} nguồn` },
      { key: 'Kiểm chứng', value: 'Lean 4 (L1–L18)' },
      { key: 'Điểm %', value: 'Không dùng' },
    ]),
  )

  const overviewBay = elClass(
    'div',
    'ac-bay',
    elClass('h2', 'ac-h2', 'Cách công cụ vận hành'),
    elClass(
      'p',
      'ac-prose',
      'Phục vụ cá nhân, nhóm nhỏ vibe coding sắp mở beta (',
      codeSpan('PRE_BETA'),
      ') và doanh nghiệp, hộ kinh doanh đang vận hành (',
      codeSpan('LIVE'),
      '). Chọn một luồng dữ liệu, trả lời tối đa 7 bước để nhận báo cáo truy vết và xuất PDF A4 tại chỗ.',
    ),
    elClass(
      'dl',
      'ac-dl',
      elClass(
        'div',
        'ac-dl-row',
        el('dt', 'Kết luận'),
        el(
          'dd',
          `6 trạng thái từ ${sourceCount} văn bản áp dụng — không chấm điểm phần trăm tuân thủ hay gắn nhãn “Đã tuân thủ”.`,
        ),
      ),
      elClass(
        'div',
        'ac-dl-row',
        el('dt', '100% RAM'),
        el(
          'dd',
          'Không đăng nhập, không cookie hay lưu cục bộ. Kiểm chứng 0 kết nối mạng qua ',
          codeSpan('F12 → Network'),
          '.',
        ),
      ),
      elClass('div', 'ac-dl-row', el('dt', 'Chi phí'), el('dd', 'Miễn phí, không quảng cáo, không thu thập dữ liệu.')),
    ),
  )

  const partnerBay = elClass(
    'div',
    'ac-bay is-tinted',
    elClass('h2', 'ac-h2', 'Đơn vị hợp tác & Tác giả'),
    creditsList(true),
  )

  const overviewPanel = elClass('section', 'ac-panel', elClass('div', 'ac-split', overviewBay, partnerBay))

  const leanPanel = elClass(
    'section',
    'ac-panel',
    elClass(
      'div',
      'ac-panel-header',
      el('h2', 'Vì sao dùng Lean 4 (L1–L18) thay vì suy diễn tự do?'),
      elClass(
        'p',
        'ac-panel-sub',
        'Ngăn mâu thuẫn ngầm giữa các ngoại lệ giao nhau (như Điều 38 với dữ liệu nhạy cảm hay ',
        codeSpan('XB01'),
        ') bằng 18 nhóm định lý trên logic 3 giá trị Có / Không / Chưa rõ.',
      ),
    ),
    elClass(
      'div',
      'ac-compare',
      elClass(
        'div',
        'ac-compare-col',
        statusBadge('OK', 'Điều Lean 4 bảo chứng'),
        elClass(
          'ul',
          'ac-compare-list',
          el('li', el('strong', 'Không mâu thuẫn (', codeSpan('L1–L3'), '): '), 'Mọi tổ hợp đáp án về duy nhất 1 trong 6 trạng thái.'),
          el('li', el('strong', 'Giữ nghĩa vụ độc lập (', codeSpan('L5, L6'), '): '), 'Miễn trừ quy mô nhỏ không che khuất ', codeSpan('XB01'), '.'),
          el('li', el('strong', 'Khớp 100% đặc tả (', codeSpan('L4, L16'), '): '), 'Bảng tra trình duyệt bảo toàn đúng logic đã chứng minh.'),
        ),
      ),
      elClass(
        'div',
        'ac-compare-col',
        statusBadge('REVIEW', 'Giới hạn trung thực'),
        elClass(
          'ul',
          'ac-compare-list',
          el('li', el('strong', 'Không thay luật sư: '), 'Chỉ kiểm chứng logic quy tắc, không thẩm định hồ sơ riêng.'),
          el('li', el('strong', 'Không quét hạ tầng: '), 'Không đọc mã nguồn, cấu hình BaaS hay hợp đồng DPA thực tế.'),
          el('li', el('strong', 'Không cấp chứng nhận: '), 'PDF chỉ phục vụ tự rà soát nội bộ theo dữ kiện tự khai.'),
        ),
      ),
    ),
  )

  page.append(head, overviewPanel, leanPanel, bottomActions(ctx, 'about'))
  return page
}

export function renderContactPage(ctx: AboutContactContext): { element: HTMLElement; cleanup: () => void } {
  const release = policy?.release ?? 'vn-2026.12.14-draft.4'
  let selectedTopic: TopicId = 'legal'
  let copyResetTimer: number | undefined

  const topicLabelFor = (id: TopicId) =>
    CONTACT_TOPICS.find(t => t.id === id)?.label ?? CONTACT_TOPICS[0].label

  const noteInput = el('textarea')
  noteInput.id = 'contact-note'
  noteInput.rows = 3
  noteInput.autocomplete = 'off'
  noteInput.className = 'ac-textarea'
  noteInput.placeholder = 'Ví dụ: Góp ý tiêu chí HS04 hoặc báo lỗi hiển thị trên trình duyệt...'

  const noteLabel = el('label', 'Ghi chú ngắn (tùy chọn — tự xóa khi rời trang)')
  noteLabel.htmlFor = 'contact-note'
  noteLabel.className = 'ac-label'

  const mailtoLink = el('a', svgIcon('mail', 'icon'), el('span', 'Mở ứng dụng Email'))
  mailtoLink.className = 'btn btn-primary primary ac-mailto-btn'
  mailtoLink.href = buildMailtoHref(topicLabelFor(selectedTopic), '', release)

  const copyLabel = el('span', 'Sao chép địa chỉ email')
  const copyBtn = el('button', svgIcon('copy', 'icon'), copyLabel)
  copyBtn.type = 'button'
  copyBtn.className = 'btn ac-copy-btn'

  const copyStatus = elClass('div', 'ac-copy-status')
  copyStatus.setAttribute('role', 'status')
  copyStatus.setAttribute('aria-live', 'polite')

  const syncMailto = () => {
    mailtoLink.href = buildMailtoHref(topicLabelFor(selectedTopic), noteInput.value, release)
  }

  noteInput.oninput = syncMailto

  const topicControls: { id: TopicId; btn: HTMLButtonElement }[] = []
  const topicGroup = elClass('div', 'ac-pills')
  topicGroup.setAttribute('role', 'group')
  topicGroup.setAttribute('aria-label', 'Chọn chủ đề liên hệ')

  const updateTopicSelection = () => {
    for (const ctrl of topicControls) {
      const isSelected = ctrl.id === selectedTopic
      ctrl.btn.className = isSelected ? 'ac-pill is-selected' : 'ac-pill'
      ctrl.btn.setAttribute('aria-pressed', String(isSelected))
    }
    syncMailto()
  }

  for (const topic of CONTACT_TOPICS) {
    const isSelected = topic.id === selectedTopic
    const checkIcon = svgIcon('check-filled', 'icon ac-pill-check')
    const btn = el('button', el('span', topic.label), checkIcon)
    btn.type = 'button'
    btn.dataset.topic = topic.id
    btn.className = isSelected ? 'ac-pill is-selected' : 'ac-pill'
    btn.setAttribute('aria-pressed', String(isSelected))
    btn.onclick = () => {
      selectedTopic = topic.id
      updateTopicSelection()
    }
    topicControls.push({ id: topic.id, btn })
    topicGroup.append(btn)
  }

  copyBtn.onclick = async () => {
    if (typeof window !== 'undefined') window.clearTimeout(copyResetTimer)
    const ok = await copyEmailText(CONTACT_CONFIG.email)
    if (ok) {
      copyLabel.textContent = 'Đã sao chép địa chỉ email'
      copyStatus.textContent = `Đã sao chép ${CONTACT_CONFIG.email} vào bộ nhớ tạm.`
      if (typeof window !== 'undefined') {
        copyResetTimer = window.setTimeout(() => {
          copyLabel.textContent = 'Sao chép địa chỉ email'
        }, 3000)
      }
    } else {
      copyStatus.textContent = `Không thể tự sao chép; vui lòng chọn trực tiếp ${CONTACT_CONFIG.email}.`
    }
  }

  const emailHint = elClass(
    'p',
    'ac-email-hint',
    'Địa chỉ nhận: ',
    codeSpan(CONTACT_CONFIG.email),
    ...(CONTACT_CONFIG.isPlaceholder ? [elClass('span', 'ac-muted', ' (đầu mối thử nghiệm nội bộ)')] : []),
  )

  const page = elClass('article', 'ac-page')

  const head = elClass(
    'header',
    'ac-head',
    elClass('h1', 'ac-h1', 'Liên hệ & Góp ý'),
    elClass(
      'p',
      'ac-lead',
      'Gửi góp ý pháp lý, báo lỗi kỹ thuật hoặc đề xuất hợp tác qua ứng dụng email trên máy.',
    ),
    specStrip([
      { key: 'Kênh gửi', value: 'mailto: cục bộ' },
      { key: 'Phiên bản', value: release, code: true },
      { key: 'Đầu mối', value: CONTACT_CONFIG.isPlaceholder ? 'Đầu mối thử nghiệm nội bộ' : 'Công khai' },
      { key: 'Thu thập dữ liệu', value: 'Không gửi biểu mẫu' },
    ]),
  )

  const composerBay = elClass(
    'div',
    'ac-bay',
    elClass('h2', 'ac-h2', 'Soạn nội dung gửi'),
    elClass('div', 'ac-subblock', elClass('span', 'ac-field-heading', 'Chọn chủ đề'), topicGroup),
    elClass('div', 'ac-field', noteLabel, noteInput),
    elClass('div', 'ac-actions', mailtoLink, copyBtn),
    emailHint,
    copyStatus,
  )

  const guardrail = elClass(
    'div',
    'ac-guardrail',
    elClass('h3', 'ac-guardrail-title', 'Chỉ gửi mã tiêu chí & phiên bản'),
    elClass(
      'ul',
      'ac-guardrail-list',
      el('li', el('strong', 'Nên kèm: '), 'Mã tiêu chí (VD ', codeSpan('XB01'), '), số phiên bản và mô tả ngắn.'),
      el('li', el('strong', 'Không gửi: '), 'Đáp án khảo sát, tệp PDF kết quả hoặc dữ liệu người dùng thật.'),
    ),
  )

  const infoBay = elClass(
    'div',
    'ac-bay is-tinted',
    elClass('h2', 'ac-h2', 'Lưu ý & Đơn vị phụ trách'),
    guardrail,
    creditsList(),
  )

  const contactPanel = elClass('section', 'ac-panel', elClass('div', 'ac-split', composerBay, infoBay))

  page.append(head, contactPanel, bottomActions(ctx, 'contact'))

  const cleanup = () => {
    if (typeof window !== 'undefined') window.clearTimeout(copyResetTimer)
    noteInput.value = ''
    copyLabel.textContent = 'Sao chép địa chỉ email'
    copyStatus.textContent = ''
    syncMailto()
  }

  return { element: page, cleanup }
}
