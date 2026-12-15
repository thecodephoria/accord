import { edition, policy, profiles } from '../gate'
import { CONTACT_CONFIG } from './contact-config'
import { button, el, elClass, statusBadge, svgIcon } from './dom'

export interface AboutContactContext {
  inSession: boolean
  returnToSurvey: () => void
  goHome: () => void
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
  return link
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

export function renderAboutContactPage(ctx: AboutContactContext): { element: HTMLElement; cleanup: () => void } {
  const release = policy?.release ?? 'vn-2026.12.14-draft.4'
  const ruleCount = profiles[edition]?.rules.length ?? policy?.rules.length ?? 0
  const sourceCount = profiles[edition]?.sources.length ?? Object.keys(policy?.sources ?? {}).length

  const wrap = elClass('article', 'ac-page')
  const sheet = elClass('div', 'ac-sheet')

  // Section 1: Introduction & Institutional Colophon
  const intro = elClass('section', 'ac-section')
  intro.id = 'sec-intro'
  intro.append(
    elClass('h1', 'ac-h1', 'Giới thiệu về Tuân thủ số'),
    elClass(
      'div',
      'ac-prose-group',
      elClass(
        'p',
        'ac-prose',
        el('strong', 'Tuân thủ số'),
        ' là công cụ tự đánh giá miễn phí giúp cá nhân, nhóm nhỏ làm sản phẩm bằng vibe coding chuẩn bị mở beta (',
        codeSpan('PRE_BETA'),
        ') và doanh nghiệp, hộ kinh doanh đang vận hành (',
        codeSpan('LIVE'),
        ') tự rà soát nghĩa vụ về dữ liệu số, bảo vệ dữ liệu cá nhân, AI và an ninh mạng tại Việt Nam. Mỗi lượt chọn một luồng dữ liệu cụ thể, trả lời cây câu hỏi nhánh động tối đa 7 bước để nhận báo cáo truy vết tới từng điều khoản từ 15 văn bản pháp luật và xuất tệp PDF A4 tại chỗ — không chấm điểm phần trăm tuân thủ hay gắn nhãn “Đã tuân thủ”.',
      ),
      elClass(
        'p',
        'ac-prose',
        'Toàn bộ quá trình đánh giá chạy ',
        el('strong', '100% trong bộ nhớ RAM của trình duyệt'),
        ': không yêu cầu đăng nhập, không cookie, không lưu trữ cục bộ và không truyền bất kỳ câu trả lời nào ra ngoài (bạn có thể mở ',
        codeSpan('F12 → Network'),
        ' trong khi làm khảo sát để tự kiểm chứng 0 kết nối mạng).',
      ),
    ),
    elClass(
      'dl',
      'ac-dl',
      elClass(
        'div',
        'ac-dl-row',
        el('dt', 'Hợp tác phát triển'),
        el(
          'dd',
          el('strong', CONTACT_CONFIG.partners.qoreveilName),
          ' ',
          elClass('span', 'ac-muted', '(kiến trúc 100% RAM & mô hình hóa hình thức) × '),
          externalLink(CONTACT_CONFIG.partners.tanSonName, CONTACT_CONFIG.partners.tanSonUrl),
          ' ',
          elClass(
            'span',
            'ac-muted',
            '(đối chiếu văn bản quy phạm & chuẩn hóa pháp lý · MST ',
            codeSpan(CONTACT_CONFIG.partners.tanSonTaxId),
            ')',
          ),
        ),
      ),
      elClass(
        'div',
        'ac-dl-row',
        el('dt', 'Tác giả'),
        el(
          'dd',
          externalLink(CONTACT_CONFIG.author.name, CONTACT_CONFIG.author.linkedinUrl),
          elClass('span', 'ac-muted', ' — khởi xướng & thiết kế hệ thống'),
        ),
      ),
      elClass(
        'div',
        'ac-dl-row',
        el('dt', 'Phiên bản hiện hành'),
        el(
          'dd',
          codeSpan(release),
          ` · ${ruleCount} tiêu chí (${edition}) · ${sourceCount} nguồn áp dụng · Miễn phí`,
        ),
      ),
    ),
  )

  // Section 2: Role of Lean 4 & Honest Boundaries
  const lean = elClass('section', 'ac-section')
  lean.id = 'sec-lean'
  lean.append(
    elClass('h2', 'ac-h2', 'Vai trò của Lean 4 trong mô hình hóa và thẩm định quy tắc'),
    elClass(
      'p',
      'ac-prose ac-lead-gap',
      'Hệ thống quy định về dữ liệu, an ninh mạng và AI có nhiều điều kiện và ngoại lệ giao nhau — chẳng hạn miễn trừ có điều kiện tại Điều 38 Luật Bảo vệ dữ liệu cá nhân 91/2025 cho hộ kinh doanh sẽ mất hiệu lực khi trực tiếp xử lý dữ liệu nhạy cảm, và hoàn toàn không miễn hồ sơ chuyển dữ liệu xuyên biên giới (',
      codeSpan('XB01'),
      '). Nếu viết bằng nhánh rẽ thủ công hoặc để AI suy diễn tự do, công cụ rất dễ mâu thuẫn ngầm hoặc bỏ sót ngoại lệ. Vì vậy, sau khi đội ngũ pháp lý rà soát từ văn bản gốc, toàn bộ bộ quy tắc được mô hình hóa có kiểu trong ',
      el('strong', 'Lean 4'),
      ' trên logic 3 giá trị (',
      el('strong', 'Có / Không / Chưa rõ'),
      ') và chứng minh toán học ',
      el('strong', '18 nhóm định lý (', codeSpan('L1–L18'), ')'),
      ' trước khi biên dịch thành bảng tra tĩnh chạy trong trình duyệt.',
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
          el(
            'li',
            el('strong', 'Không mâu thuẫn trạng thái (', codeSpan('L1–L3'), '): '),
            'Mọi tổ hợp câu trả lời luôn phân hoạch về duy nhất 1 trong 6 trạng thái kết luận.',
          ),
          el(
            'li',
            el('strong', 'Giữ nguyên nghĩa vụ độc lập (', codeSpan('L5, L6'), '): '),
            'Chuyển dữ liệu xuyên biên giới không bị che khuất bởi miễn trừ quy mô nhỏ.',
          ),
          el(
            'li',
            el('strong', 'Khớp 100% đặc tả – trình duyệt (', codeSpan('L4, L16'), '): '),
            'Bảng tra chạy trên web bảo toàn nguyên vẹn logic đã chứng minh.',
          ),
        ),
      ),
      elClass(
        'div',
        'ac-compare-col',
        statusBadge('REVIEW', 'Giới hạn trung thực'),
        elClass(
          'ul',
          'ac-compare-list',
          el(
            'li',
            el('strong', 'Không thay luật sư tư vấn: '),
            'Lean 4 kiểm chứng tính nhất quán của bảng quy tắc, không thay việc thẩm định hồ sơ cụ thể của bạn.',
          ),
          el(
            'li',
            el('strong', 'Không quét mã nguồn hay hạ tầng: '),
            'Công cụ không đọc code, cấu hình phân quyền BaaS hay hợp đồng DPA thực tế.',
          ),
          el(
            'li',
            el('strong', 'Không cấp chứng nhận tuân thủ: '),
            'Báo cáo PDF chỉ phục vụ tự rà soát nội bộ theo dữ kiện bạn tự khai trong phiên.',
          ),
        ),
      ),
    ),
  )

  // Section 3: Zero-Data mailto: Contact Block (no form element, honors form-action 'none')
  let selectedTopic: TopicId = 'legal'
  let copyResetTimer: number | undefined

  const topicLabelFor = (id: TopicId) =>
    CONTACT_TOPICS.find(t => t.id === id)?.label ?? CONTACT_TOPICS[0].label

  const noteInput = el('textarea')
  noteInput.id = 'contact-note'
  noteInput.rows = 3
  noteInput.autocomplete = 'off'
  noteInput.className = 'ac-textarea'
  noteInput.placeholder = 'Ví dụ: Góp ý cách diễn đạt tiêu chí HS04 hoặc báo lỗi hiển thị trên trình duyệt...'

  const noteLabel = el(
    'label',
    'Ghi chú ngắn (tùy chọn, tự xóa khi đóng tab — vui lòng không dán đáp án khảo sát, tệp PDF kết quả hay dữ liệu nhạy cảm):',
  )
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

  const emailHint = CONTACT_CONFIG.isPlaceholder
    ? elClass('span', 'ac-code ac-email-hint', `${CONTACT_CONFIG.email} (placeholder)`)
    : elClass('span', 'ac-code ac-email-hint', CONTACT_CONFIG.email)

  const contact = elClass('section', 'ac-section')
  contact.id = 'lien-he'
  contact.append(
    elClass('h2', 'ac-h2', 'Liên hệ & Góp ý'),
    elClass(
      'p',
      'ac-prose ac-contact-lead',
      'Bấm gửi sẽ mở trực tiếp ứng dụng Email trên thiết bị của bạn (',
      codeSpan('mailto:'),
      '). Website không thu thập, không lưu trữ và không gửi ngầm dữ liệu về máy chủ.',
    ),
    topicGroup,
    elClass('div', 'ac-field', noteLabel, noteInput),
    elClass('div', 'ac-actions', mailtoLink, copyBtn, emailHint),
    copyStatus,
  )

  const backBar = elClass(
    'div',
    'ac-return-bar',
    ctx.inSession
      ? button('Quay lại khảo sát đang làm', ctx.returnToSurvey, 'btn-sm')
      : button('Về trang bắt đầu', ctx.goHome, 'btn-sm'),
  )

  sheet.append(intro, lean, contact)
  wrap.append(sheet, backBar)

  const cleanup = () => {
    if (typeof window !== 'undefined') window.clearTimeout(copyResetTimer)
    noteInput.value = ''
    copyLabel.textContent = 'Sao chép địa chỉ email'
    copyStatus.textContent = ''
    syncMailto()
  }

  return { element: wrap, cleanup }
}
