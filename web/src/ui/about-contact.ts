import { edition, policy } from '../gate'
import { CONTACT_CONFIG } from './contact-config'
import { button, el, elClass, svgIcon } from './dom'
import type { InfoPageId } from './home'

export interface AboutContactContext {
  inSession: boolean
  returnToSurvey: () => void
  goHome: () => void
  openPage?: (pageId: InfoPageId) => void
}

const CONTACT_TOPICS = [
  { id: 'legal', label: 'Góp ý nội dung pháp lý' },
  { id: 'bug', label: 'Báo lỗi kỹ thuật' },
  { id: 'improve', label: 'Đề xuất cải thiện trải nghiệm' },
  { id: 'privacy', label: 'Hỗ trợ quyền riêng tư' },
] as const

type TopicId = (typeof CONTACT_TOPICS)[number]['id']

function externalLink(label: string, href: string, className = 'editorial-ext-link') {
  const link = el('a', el('span', label), svgIcon('external', 'icon icon-xs'))
  link.className = className
  link.href = href
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  link.title = 'Mở liên kết ngoài ở tab mới · Không gửi dữ liệu phiên'
  link.setAttribute('aria-label', `${label} (mở tab mới, không gửi dữ liệu phiên)`)
  return link
}

export function creditsList(detailed = false) {
  return elClass(
    'dl',
    'editorial-dl',
    elClass(
      'div',
      'editorial-dl-row',
      el('dt', detailed ? 'Sản phẩm & kỹ thuật' : 'Đơn vị xây dựng'),
      detailed
        ? el('dd', el('strong', CONTACT_CONFIG.partners.qoreveilName), elClass('span', 'editorial-muted', ' (mô hình hóa quy tắc và vận hành công cụ)'))
        : el(
            'dd',
            el('strong', CONTACT_CONFIG.partners.qoreveilName),
            ' × ',
            externalLink(CONTACT_CONFIG.partners.tanSonName, CONTACT_CONFIG.partners.tanSonUrl),
            elClass('span', 'editorial-muted ac-nowrap', ` · MST ${CONTACT_CONFIG.partners.tanSonTaxId}`),
          ),
    ),
    ...(detailed
      ? [
          elClass(
            'div',
            'editorial-dl-row',
            el('dt', 'Đối chiếu pháp lý'),
            el(
              'dd',
              externalLink(CONTACT_CONFIG.partners.tanSonName, CONTACT_CONFIG.partners.tanSonUrl),
              elClass('span', 'editorial-muted ac-nowrap', ` · MST ${CONTACT_CONFIG.partners.tanSonTaxId}`),
            ),
          ),
        ]
      : []),
    elClass(
      'div',
      'editorial-dl-row',
      el('dt', 'Khởi xướng'),
      el(
        'dd',
        externalLink(CONTACT_CONFIG.author.name, CONTACT_CONFIG.author.linkedinUrl),
        elClass('span', 'editorial-muted', ' · Thiết kế và phát triển'),
      ),
    ),
  )
}

export function buildMailtoPayload(
  topicLabel: string,
  note: string,
  release: string,
  activeEdition = edition,
  ruleId = '',
): { subject: string; body: string; href: string; copyText: string } {
  const rulePrefix = ruleId ? `[${ruleId}] ` : ''
  const subject = `[Tuân thủ số · ${release} · ${activeEdition}] ${rulePrefix}${topicLabel}`
  const bodyLines = [
    `Chủ đề: ${topicLabel}`,
    `Phiên bản: ${release} (${activeEdition})`,
    ...(ruleId ? [`Mã tiêu chí liên quan: ${ruleId}`] : []),
    '',
    note.trim() || '(Nhập nội dung trao đổi của bạn tại đây)',
    '',
    '---',
    'Lưu ý: Không đính kèm đáp án khảo sát, tệp PDF kết quả hoặc dữ liệu người dùng thật.',
  ]
  const body = bodyLines.join('\n')
  const href = `mailto:${CONTACT_CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  const copyText = `${CONTACT_CONFIG.email}\nTiêu đề: ${subject}\n\n${body}`
  return { subject, body, href, copyText }
}

export function buildMailtoHref(
  topicLabel: string,
  note: string,
  release: string,
  activeEdition = edition,
  ruleId = '',
): string {
  return buildMailtoPayload(topicLabel, note, release, activeEdition, ruleId).href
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

export function renderContactPage(ctx: AboutContactContext): { element: HTMLElement; cleanup: () => void } {
  const release = policy?.release ?? 'vn-2026.12.14-draft.4'
  let selectedTopic: TopicId = 'legal'
  let copyResetTimer: number | undefined

  const topicLabelFor = (id: TopicId) =>
    CONTACT_TOPICS.find(t => t.id === id)?.label ?? CONTACT_TOPICS[0].label

  const ruleSelect = el('select')
  ruleSelect.id = 'contact-rule'
  ruleSelect.autocomplete = 'off'
  ruleSelect.className = 'ac-select'
  const emptyOpt = el('option', 'Không gắn tiêu chí cụ thể')
  emptyOpt.value = ''
  ruleSelect.append(emptyOpt)
  for (const r of policy?.rules ?? []) {
    const opt = el('option', `${r.id} · ${r.title}`)
    opt.value = r.id
    ruleSelect.append(opt)
  }

  const ruleLabel = el('label', 'Tiêu chí liên quan (tùy chọn)')
  ruleLabel.htmlFor = 'contact-rule'
  ruleLabel.className = 'ac-label'

  const noteInput = el('textarea')
  noteInput.id = 'contact-note'
  noteInput.rows = 3
  noteInput.autocomplete = 'off'
  noteInput.className = 'ac-textarea'
  noteInput.placeholder = 'Ví dụ: Cần làm rõ hướng dẫn cho hộ kinh doanh ở mục đồng ý hoặc báo lỗi hiển thị...'

  const noteLabel = el('label', 'Nội dung ngắn (tùy chọn, tự xóa khi rời trang)')
  noteLabel.htmlFor = 'contact-note'
  noteLabel.className = 'ac-label'

  const inlineWarn = elClass(
    'p',
    'ac-inline-warn',
    'Chỉ mô tả tình huống chung. Không dán câu trả lời khảo sát, tệp PDF kết quả hoặc thông tin khách hàng thật vào thư.',
  )

  const mailtoLink = el('a', svgIcon('mail', 'icon'), el('span', 'Mở ứng dụng email để gửi'))
  mailtoLink.className = 'btn btn-primary primary ac-mailto-btn'
  mailtoLink.href = buildMailtoHref(topicLabelFor(selectedTopic), '', release, edition, '')

  const copyLabel = el('span', 'Sao chép địa chỉ & nội dung mẫu')
  const copyBtn = el('button', svgIcon('copy', 'icon'), copyLabel)
  copyBtn.type = 'button'
  copyBtn.className = 'btn ac-copy-btn'

  const copyStatus = elClass('div', 'ac-copy-status')
  copyStatus.setAttribute('role', 'status')
  copyStatus.setAttribute('aria-live', 'polite')

  const syncMailto = () => {
    mailtoLink.href = buildMailtoHref(topicLabelFor(selectedTopic), noteInput.value, release, edition, ruleSelect.value)
  }

  ruleSelect.onchange = syncMailto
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
    const { copyText } = buildMailtoPayload(topicLabelFor(selectedTopic), noteInput.value, release, edition, ruleSelect.value)
    const ok = await copyEmailText(copyText)
    if (ok) {
      copyLabel.textContent = 'Đã sao chép địa chỉ & mẫu'
      copyStatus.textContent = `Đã sao chép địa chỉ ${CONTACT_CONFIG.email} và nội dung mẫu vào bộ nhớ tạm.`
      if (typeof window !== 'undefined') {
        copyResetTimer = window.setTimeout(() => {
          copyLabel.textContent = 'Sao chép địa chỉ & nội dung mẫu'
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
    el('strong', CONTACT_CONFIG.email),
  )

  const page = elClass('article', 'page-shell ac-page')

  const head = elClass(
    'header',
    'page-masthead',
    elClass('h1', 'page-title', 'Liên hệ & góp ý'),
    elClass(
      'p',
      'page-lead',
      'Gửi góp ý pháp lý, báo lỗi kỹ thuật hoặc trao đổi về công cụ qua ứng dụng email trên máy của bạn.',
    ),
  )

  const composerBay = elClass(
    'div',
    'editorial-bay',
    elClass('h2', 'editorial-h2', 'Soạn thư góp ý'),
    elClass('div', 'ac-subblock', elClass('span', 'ac-field-heading', 'Chọn chủ đề'), topicGroup),
    elClass('div', 'ac-field', ruleLabel, ruleSelect),
    elClass('div', 'ac-field', noteLabel, inlineWarn, noteInput),
    elClass('div', 'ac-actions', mailtoLink, copyBtn),
    emailHint,
    copyStatus,
  )

  const guardrail = elClass(
    'div',
    'ac-guardrail',
    elClass('h3', 'ac-guardrail-title', 'Lưu ý trước khi gửi thư'),
    elClass(
      'ul',
      'ac-guardrail-list',
      el('li', 'Nêu rõ tình huống tổng quát hoặc mã tiêu chí nếu bạn đang xem một mục cụ thể.'),
      el('li', 'Không gửi kèm tệp PDF kết quả, ảnh chụp màn hình có thông tin riêng hoặc dữ liệu khách hàng thật.'),
    ),
  )

  const infoBay = elClass(
    'div',
    'editorial-bay is-tinted',
    elClass('h2', 'editorial-h2', 'Đơn vị hợp tác: Qoreveil × Luật Tân Sơn'),
    creditsList(true),
    guardrail,
  )

  const contactPanel = elClass('section', 'page-section ac-panel', elClass('div', 'editorial-split ac-split', composerBay, infoBay))

  const primaryAction = ctx.inSession
    ? button('Quay lại khảo sát đang làm', ctx.returnToSurvey, 'primary')
    : button('Bắt đầu tự rà soát', ctx.goHome, 'primary')

  const ctaBar = elClass('div', 'page-cta-bar ac-bottom-actions', primaryAction)
  if (ctx.openPage) {
    ctaBar.append(
      button('Cách làm & bảo mật', () => ctx.openPage?.('method')),
      button('Phạm vi & văn bản luật', () => ctx.openPage?.('scope')),
    )
  }

  page.append(head, contactPanel, ctaBar)

  const cleanup = () => {
    if (typeof window !== 'undefined') window.clearTimeout(copyResetTimer)
    ruleSelect.value = ''
    noteInput.value = ''
    copyLabel.textContent = 'Sao chép địa chỉ & nội dung mẫu'
    copyStatus.textContent = ''
    syncMailto()
  }

  return { element: page, cleanup }
}
