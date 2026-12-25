import { reviewSummary, scheduleZ } from '../../../data/phase1.json'
import { edition, guidance, policy, sessionMaxAgeMinutes } from '../gate'
import type { Report } from '../types'
import { CONTACT_CONFIG } from './contact-config'
import { UI_COPY } from './copy'
import { coBrandLockup, details, el, elClass, raf, svgIcon } from './dom'
import { buildTopicCrosslinks, type InfoPageId } from './home'
import { factStrong, formatVnDate, pageHero } from './pages/shared'

export interface AboutContactContext {
  inSession: boolean
  returnToSurvey: () => void
  goHome: () => void
  openPage?: (pageId: InfoPageId) => void
}

type TopicId = (typeof UI_COPY.contactPage.topics)[number]['id']

const THEOREM_GROUPS: { range: string; title: string; summary: string }[] = [
  {
    range: 'L1–L3',
    title: 'Tính đầy đủ và phân hoạch 6 trạng thái',
    summary: 'Mọi bộ 4 giá trị Có / Không / Chưa rõ trên bảng 81 tổ hợp luôn quy về đúng 1 trong 6 trạng thái.',
  },
  {
    range: 'L4–L7',
    title: 'Khớp biên dịch, cục bộ hóa và khóa ngày',
    summary: 'Bảng tra trình duyệt khớp 100% logic gốc; miễn trừ quy mô nhỏ không che khuất nghĩa vụ chuyển ra nước ngoài (XB01); nguồn Z bị khóa trước 01/07/2027.',
  },
  {
    range: 'L8–L11',
    title: 'Chiếu cấu hình, tham khảo xử phạt và AI định kỳ',
    summary: 'Thu gọn cấu hình giữ nguyên 44 mục chung (L8); tự động ẩn khung xử phạt khi chưa hoạt động thật; tách rõ nhóm AI và dữ liệu số.',
  },
  {
    range: 'L12–L15',
    title: 'Hợp đồng đám mây, nhật ký và lớp hiển thị',
    summary: 'Tách riêng 4 mục hợp đồng đám mây CL04–CL07 và nhật ký 12 tháng AN05; thay đổi câu chữ gợi ý không làm lệch kết luận pháp lý (L15).',
  },
  {
    range: 'L16–L19',
    title: 'Tương thích ngược, phân tách chủ thể và chống mâu thuẫn',
    summary: 'Bảo toàn kết quả cho doanh nghiệp đang hoạt động (L16); giữ đúng ranh giới hộ kinh doanh, cá nhân (L17), giai đoạn chuẩn bị ra mắt (L18) và loại bỏ mọi mâu thuẫn nội tại sau chuẩn hóa (L19).',
  },
]

function codeSpan(text: string) {
  return elClass('span', 'info-code', text)
}

function externalLink(label: string, href: string, className = 'info-ext-link') {
  const link = el('a', el('span', label), svgIcon('external', 'icon icon-xs'))
  link.className = className
  link.href = href
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  link.title = 'Mở liên kết ngoài ở tab mới · Không gửi dữ liệu phiên'
  link.setAttribute('aria-label', `${label} (mở tab mới · không gửi dữ liệu phiên)`)
  return link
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
    ...(ruleId ? [`Mã mục liên quan: ${ruleId}`] : []),
    '',
    note.trim() || '(Nhập nội dung góp ý của bạn tại đây)',
    '',
    '---',
    'Lưu ý: Không đính kèm báo cáo PDF kết quả hay dữ liệu khách hàng thật của đơn vị.',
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

export function buildReviewHandoffPayload(report: Report): {
  subject: string
  body: string
  href: string
  copyText: string
  reviewRuleIds: string[]
} {
  const reviewRuleIds = report.findings.filter(f => f.status === 'REVIEW').map(f => f.id)
  const entityLabel = guidance.entityLabels[report.entityKind]
  const stageLabel = guidance.stageLabels[report.stage]
  const noteLines = [
    'Phạm vi: Toàn bộ hoạt động số của đơn vị',
    `Đơn vị & giai đoạn: ${entityLabel} · ${stageLabel}`,
    `Số mục Cần xem xét riêng: ${reviewRuleIds.length}`,
    '',
    '(Mô tả ngắn tình huống của bạn tại đây — không đính kèm PDF hay dữ liệu khách hàng thật.)',
  ]
  const payload = buildMailtoPayload(
    'Đề nghị Luật Tân Sơn rà soát các mục Cần xem xét riêng',
    noteLines.join('\n'),
    report.release,
    report.edition,
    reviewRuleIds.join(', '),
  )
  return { ...payload, reviewRuleIds }
}

export async function copyPlainText(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Fall through to legacy textarea copy when Clipboard API is unavailable.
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

export function renderAboutPage(_ctx: AboutContactContext, opts: { openTech?: boolean } = {}): HTMLElement {
  const release = policy?.release ?? 'vn-2026.12.18'
  const asOfVn = formatVnDate(policy?.asOf)
  const validFromVn = formatVnDate(policy?.validFrom)
  const validUntilVn = formatVnDate(policy?.validUntilExclusive)
  const zCutoffVn = formatVnDate(scheduleZ.cutoffDate)

  const page = elClass('article', 'info-page about-page')

  const head = pageHero({
    title: UI_COPY.aboutPage.title,
    lead: UI_COPY.aboutPage.lead,
    facts: [
      { label: 'Phiên bản', icon: 'file-text', value: [factStrong(release), ` · mốc luật ${asOfVn}`] },
      { label: 'Thẩm định', icon: 'scale', value: [factStrong('100% quy tắc'), ` do ${CONTACT_CONFIG.partners.tanSonName} rà soát`] },
      { label: 'Cập nhật', icon: 'clock', value: ['Chủ động nâng cấp trước mốc ', factStrong(zCutoffVn)] },
    ],
  })

  // Editorial Partner & Author Showcase (Pure Serif Lockup, NO duplicate numbers)
  const partnerCard = elClass(
    'section',
    'info-panel about-partner-panel',
    elClass(
      'div',
      'about-cobrand-showcase',
      coBrandLockup('showcase'),
    ),
    elClass(
      'dl',
      'info-dl',
      elClass(
        'div',
        'info-dl-row',
        el('dt', UI_COPY.aboutPage.partnerTechLabel),
        el(
          'dd',
          externalLink(CONTACT_CONFIG.partners.qoreveilName, CONTACT_CONFIG.partners.qoreveilUrl),
          ' (',
          externalLink(CONTACT_CONFIG.author.name, CONTACT_CONFIG.author.linkedinUrl),
          ') · Chạy trực tiếp trên thiết bị, lưu tạm theo tab',
        ),
      ),
      elClass(
        'div',
        'info-dl-row',
        el('dt', UI_COPY.aboutPage.partnerLegalLabel),
        el(
          'dd',
          externalLink(CONTACT_CONFIG.partners.tanSonName, CONTACT_CONFIG.partners.tanSonUrl),
          ' · MST ',
          codeSpan(CONTACT_CONFIG.partners.tanSonTaxId),
        ),
      ),
      elClass(
        'div',
        'info-dl-row',
        el('dt', UI_COPY.aboutPage.partnerSourceLabel),
        el('dd', externalLink('github.com/thecodephoria/accord', CONTACT_CONFIG.repoUrl)),
      ),
    ),
  )

  // 3 Operating Principles
  const principles = elClass(
    'section',
    'info-pillars-grid',
    ...UI_COPY.aboutPage.howItems.map(item =>
      elClass(
        'div',
        'info-pillar-card',
        elClass('div', 'info-pillar-head', svgIcon(item.icon, 'icon pillar-icon'), el('h2', item.title)),
        el('p', item.body),
      ),
    ),
  )

  // Expandable Secondary Layer: Technical Verification, Lean 4, 118-Row Ledger & Version History
  const techFacts = elClass(
    'dl',
    'tech-facts',
    elClass(
      'div',
      'tech-fact-cell',
      el('dt', 'Bản phát hành'),
      el('dd', elClass('span', 'tech-fact-val is-mono', release), elClass('span', 'tech-fact-sub', `Từ ${validFromVn} đến trước ${validUntilVn}`)),
    ),
    elClass(
      'div',
      'tech-fact-cell',
      el('dt', 'Sổ rà pháp lý'),
      el(
        'dd',
        elClass('span', 'tech-fact-val is-ok', `${reviewSummary.totalRows}/${reviewSummary.totalRows} dòng`),
        elClass('span', 'tech-fact-sub', `${reviewSummary.criterionRows} tiêu chí · ${reviewSummary.sanctionRows} xử phạt · ${reviewSummary.scheduledRows} lịch trình`),
      ),
    ),
    elClass(
      'div',
      'tech-fact-cell',
      el('dt', 'Chứng minh Lean 4'),
      el('dd', elClass('span', 'tech-fact-val', '19 định lý (L1–L19)'), elClass('span', 'tech-fact-sub', '81 tổ hợp · 120 tình huống chuẩn')),
    ),
    elClass(
      'div',
      'tech-fact-cell',
      el('dt', 'Toàn vẹn dữ liệu'),
      el('dd', elClass('span', 'tech-fact-val is-mono', 'SHA-256'), elClass('span', 'tech-fact-sub', 'Đối chiếu trong RAM khi mở')),
    ),
  )

  const theoremHeaders = ['Nhóm', 'Nội dung chứng minh', 'Ý nghĩa đảm bảo']
  const theoremRows = THEOREM_GROUPS.map(g => {
    const tdRange = elClass('td', 'tech-col-range', elClass('span', 'tech-range-tag', g.range))
    tdRange.dataset.label = theoremHeaders[0]
    const tdTitle = elClass('td', 'tech-col-title', el('strong', g.title))
    tdTitle.dataset.label = theoremHeaders[1]
    const tdSummary = elClass('td', 'tech-col-summary', g.summary)
    tdSummary.dataset.label = theoremHeaders[2]
    return el('tr', tdRange, tdTitle, tdSummary)
  })
  const theoremTable = elClass(
    'table',
    'info-table tech-theorem-table',
    el('thead', el('tr', ...theoremHeaders.map(h => el('th', h)))),
    el('tbody', ...theoremRows),
  )

  const timelineList = elClass(
    'ol',
    'tech-timeline',
    ...UI_COPY.aboutPage.techHistoryItems.map(item =>
      elClass(
        'li',
        item.current ? 'tech-timeline-item is-current' : 'tech-timeline-item',
        elClass(
          'div',
          'tech-timeline-ver',
          codeSpan(item.version),
          ...(item.current ? [elClass('span', 'tech-current-tag', 'Hiện hành')] : []),
        ),
        elClass('p', 'tech-timeline-desc', item.summary),
      ),
    ),
  )

  const techBody = elClass(
    'div',
    'tech-drawer-body',
    elClass('h2', 'sr-only', 'Chi tiết kiểm chứng kỹ thuật'),
    techFacts,
    elClass(
      'dl',
      'info-dl tech-dl',
      elClass(
        'div',
        'info-dl-row',
        el('dt', UI_COPY.aboutPage.techReleaseLabel),
        el('dd', codeSpan(release), ` · hiệu lực ${validFromVn} đến trước ${validUntilVn} · múi giờ ${policy?.timezone ?? 'Asia/Ho_Chi_Minh'} · phiên tối đa ${sessionMaxAgeMinutes} phút.`),
      ),
      elClass(
        'div',
        'info-dl-row',
        el('dt', UI_COPY.aboutPage.techApprovalLabel),
        el(
          'dd',
          `Đã phê duyệt (${reviewSummary.totalRows}/${reviewSummary.totalRows} dòng trong sổ rà `,
          codeSpan(reviewSummary.ledgerFile),
          ` do ${CONTACT_CONFIG.partners.tanSonName} ký xác nhận). Cổng nguồn ${scheduleZ.sourceId} (${scheduleZ.title}) khóa trước ${zCutoffVn}.`,
        ),
      ),
      elClass(
        'div',
        'info-dl-row',
        el('dt', UI_COPY.aboutPage.techIntegrityLabel),
        el('dd', 'Trình duyệt tự đối chiếu mã băm ', codeSpan('SHA-256'), ' của bộ quy tắc và hướng dẫn ngay trong RAM khi mở trang; chặn chạy nếu có sai khác (', codeSpan('INTEGRITY_MISMATCH'), ').'),
      ),
    ),
    elClass(
      'section',
      'tech-section',
      elClass(
        'div',
        'tech-section-head',
        elClass('h3', 'tech-section-title', UI_COPY.aboutPage.techLeanLabel),
        elClass('span', 'tech-section-meta', UI_COPY.aboutPage.techLeanMeta),
      ),
      elClass('div', 'info-table-wrap', theoremTable),
    ),
    elClass(
      'section',
      'tech-section',
      elClass(
        'div',
        'tech-section-head',
        elClass('h3', 'tech-section-title', UI_COPY.aboutPage.techHistoryLabel),
        elClass('span', 'tech-section-meta', 'Mới nhất ở trên'),
      ),
      timelineList,
    ),
    elClass(
      'section',
      'tech-section tech-notes-grid',
      elClass(
        'div',
        'tech-note-col',
        elClass('h3', 'tech-section-title', UI_COPY.aboutPage.techLimitsHeading),
        elClass('ul', 'info-list', ...UI_COPY.aboutPage.techLimits.map(item => el('li', item))),
      ),
      elClass(
        'div',
        'tech-note-col',
        elClass('h3', 'tech-section-title', UI_COPY.aboutPage.recallHeading),
        elClass('p', 'info-prose', UI_COPY.aboutPage.recallBody),
      ),
    ),
  )

  const techSummaryNode = elClass(
    'span',
    'tech-summary-text',
    elClass('span', 'tech-summary-title', UI_COPY.aboutPage.techDrawerSummary),
    elClass('span', 'tech-summary-meta', UI_COPY.aboutPage.techDrawerMeta),
  )
  const techDrawer = details(techSummaryNode, techBody)
  techDrawer.id = 'tech-verification'
  techDrawer.className = 'tech-drawer'
  techDrawer.open = Boolean(opts.openTech)

  page.append(head, principles, partnerCard, techDrawer, buildTopicCrosslinks(undefined, _ctx.openPage))
  return page
}

export function renderContactPage(_ctx: AboutContactContext): { element: HTMLElement; cleanup: () => void } {
  const release = policy?.release ?? 'vn-2026.12.18'
  let selectedTopic: TopicId = UI_COPY.contactPage.topics[0].id
  let copyResetTimer: number | undefined
  let addrResetTimer: number | undefined

  const topicLabelFor = (id: TopicId) =>
    UI_COPY.contactPage.topics.find(t => t.id === id)?.label ?? UI_COPY.contactPage.topics[0].label

  const topicHeading = elClass('span', 'ac-label', UI_COPY.contactPage.topicHeading)
  topicHeading.id = 'contact-topic-heading'

  const noteInput = el('textarea')
  noteInput.id = 'contact-note'
  noteInput.rows = 5
  noteInput.autocomplete = 'off'
  noteInput.className = 'ac-textarea'
  noteInput.placeholder = UI_COPY.contactPage.notePlaceholder

  const noteLabel = el('label', UI_COPY.contactPage.noteLabel)
  noteLabel.htmlFor = 'contact-note'
  noteLabel.className = 'ac-label'

  const guardrailNote = elClass(
    'p',
    'ac-guardrail',
    svgIcon('info', 'icon icon-xs'),
    el('span', UI_COPY.contactPage.guardrail),
  )

  type ContactStatusTone = 'pending' | 'success' | 'warning' | 'error'

  const announceCopyStatus = (msg: string, tone: ContactStatusTone = 'success') => {
    const iconName = tone === 'success' ? 'check' : tone === 'error' ? 'alert' : 'info'
    copyStatus.replaceChildren(svgIcon(iconName, 'icon icon-xs ac-status-icon'), el('span', msg))
    copyStatus.classList.toggle('is-pending', tone === 'pending')
    copyStatus.classList.toggle('is-success', tone === 'success')
    copyStatus.classList.toggle('is-warning', tone === 'warning')
    copyStatus.classList.toggle('is-error', tone === 'error')
    copyStatus.classList.toggle('is-entering', false)
    raf(() => copyStatus.classList.toggle('is-entering', true))
  }

  const mailtoLink = el('a', svgIcon('mail', 'icon'), el('span', UI_COPY.contactPage.emailBtn))
  mailtoLink.className = 'btn btn-primary primary ac-mailto-btn'
  mailtoLink.onclick = () => {
    announceCopyStatus(UI_COPY.contactPage.mailtoTriggeredStatus, 'pending')
  }
  mailtoLink.href = buildMailtoHref(topicLabelFor(selectedTopic), '', release, edition)

  const copyLabelIdle = elClass('span', 'swap-label-idle', UI_COPY.contactPage.copyBtn)
  const copyLabelDone = elClass('span', 'swap-label-done', UI_COPY.contactPage.copiedBtn)
  copyLabelDone.setAttribute('aria-hidden', 'true')
  const copyLabelStack = elClass('span', 'swap-label-stack', copyLabelIdle, copyLabelDone)
  const copyIconStack = elClass(
    'span',
    'ac-copy-icon-stack',
    svgIcon('copy', 'icon ac-ic-copy'),
    svgIcon('check', 'icon ac-ic-check'),
  )
  const copyBtn = el('button', copyIconStack, copyLabelStack)
  copyBtn.type = 'button'
  copyBtn.className = 'btn ac-copy-btn'

  const copyStatus = elClass('div', 'ac-copy-status')
  copyStatus.setAttribute('role', 'status')
  copyStatus.setAttribute('aria-live', 'polite')

  const syncMailto = () => {
    mailtoLink.href = buildMailtoHref(topicLabelFor(selectedTopic), noteInput.value, release, edition)
  }

  noteInput.oninput = syncMailto

  const topicControls: { id: TopicId; btn: HTMLButtonElement }[] = []
  const topicGroup = elClass('div', 'ac-pills')
  topicGroup.setAttribute('role', 'radiogroup')
  topicGroup.setAttribute('aria-labelledby', topicHeading.id)

  const updateTopicSelection = () => {
    for (const ctrl of topicControls) {
      const isSelected = ctrl.id === selectedTopic
      ctrl.btn.className = isSelected ? 'ac-pill is-selected' : 'ac-pill'
      ctrl.btn.setAttribute('aria-checked', String(isSelected))
      ctrl.btn.tabIndex = isSelected ? 0 : -1
    }
    syncMailto()
  }

  for (const topic of UI_COPY.contactPage.topics) {
    const isSelected = topic.id === selectedTopic
    const dot = elClass('span', 'radio-dot')
    dot.setAttribute('aria-hidden', 'true')
    const btn = el(
      'button',
      dot,
      svgIcon(topic.icon, 'icon icon-sm ac-pill-icon'),
      el('span', topic.label),
    ) as HTMLButtonElement
    btn.type = 'button'
    btn.dataset.topic = topic.id
    btn.className = isSelected ? 'ac-pill is-selected' : 'ac-pill'
    btn.setAttribute('role', 'radio')
    btn.setAttribute('aria-checked', String(isSelected))
    btn.tabIndex = isSelected ? 0 : -1
    btn.onclick = () => {
      selectedTopic = topic.id
      updateTopicSelection()
    }
    btn.onkeydown = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      const idx = topicControls.findIndex(c => c.id === topic.id)
      if (idx < 0) return
      const len = topicControls.length
      let next = -1
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (idx + 1) % len
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (idx - 1 + len) % len
      else if (e.key === 'Home') next = 0
      else if (e.key === 'End') next = len - 1
      if (next < 0) return
      e.preventDefault()
      const target = topicControls[next]
      selectedTopic = target.id
      updateTopicSelection()
      target.btn.focus?.()
    }
    topicControls.push({ id: topic.id, btn })
    topicGroup.append(btn)
  }

  copyBtn.onclick = async () => {
    if (typeof window !== 'undefined') window.clearTimeout(copyResetTimer)
    const { copyText } = buildMailtoPayload(topicLabelFor(selectedTopic), noteInput.value, release, edition)
    const ok = await copyPlainText(copyText)
    if (ok) {
      copyBtn.classList.toggle('is-copied', true)
      copyLabelIdle.setAttribute('aria-hidden', 'true')
      copyLabelDone.removeAttribute?.('aria-hidden')
      announceCopyStatus(UI_COPY.contactPage.copiedStatus(CONTACT_CONFIG.email), 'success')
      if (typeof window !== 'undefined') {
        copyResetTimer = window.setTimeout(() => {
          copyBtn.classList.toggle('is-copied', false)
          copyLabelIdle.removeAttribute?.('aria-hidden')
          copyLabelDone.setAttribute('aria-hidden', 'true')
        }, 3000)
      }
    } else {
      announceCopyStatus(UI_COPY.contactPage.copyFailStatus(CONTACT_CONFIG.email), 'error')
    }
  }

  const directEmailLink = el('a', CONTACT_CONFIG.email)
  directEmailLink.className = 'ac-email-link'
  directEmailLink.href = `mailto:${CONTACT_CONFIG.email}`

  const directIconStack = elClass(
    'span',
    'ac-copy-icon-stack ac-mini-icon-stack',
    svgIcon('copy', 'icon icon-xs ac-ic-copy'),
    svgIcon('check', 'icon icon-xs ac-ic-check'),
  )
  const directLabelIdle = elClass('span', 'swap-label-idle', UI_COPY.contactPage.directCopyBtn)
  const directLabelDone = elClass('span', 'swap-label-done', UI_COPY.contactPage.directCopiedBtn)
  directLabelDone.setAttribute('aria-hidden', 'true')
  const directCopyBtn = el(
    'button',
    directIconStack,
    elClass('span', 'swap-label-stack', directLabelIdle, directLabelDone),
  ) as HTMLButtonElement
  directCopyBtn.type = 'button'
  directCopyBtn.className = 'ac-mini-copy'
  directCopyBtn.setAttribute('aria-label', `Sao chép địa chỉ email ${CONTACT_CONFIG.email}`)
  directCopyBtn.onclick = async () => {
    if (typeof window !== 'undefined') window.clearTimeout(addrResetTimer)
    const ok = await copyPlainText(CONTACT_CONFIG.email)
    if (ok) {
      directCopyBtn.classList.toggle('is-done', true)
      directLabelIdle.setAttribute('aria-hidden', 'true')
      directLabelDone.removeAttribute?.('aria-hidden')
      announceCopyStatus(`Đã sao chép địa chỉ email ${CONTACT_CONFIG.email}.`, 'success')
      if (typeof window !== 'undefined') {
        addrResetTimer = window.setTimeout(() => {
          directCopyBtn.classList.toggle('is-done', false)
          directLabelIdle.removeAttribute?.('aria-hidden')
          directLabelDone.setAttribute('aria-hidden', 'true')
        }, 2500)
      }
    } else {
      announceCopyStatus(UI_COPY.contactPage.copyFailStatus(CONTACT_CONFIG.email), 'error')
    }
  }

  const page = elClass('article', 'info-page contact-page')

  const head = pageHero({
    title: UI_COPY.contactPage.title,
    lead: UI_COPY.contactPage.lead,
    facts: [
      { label: 'Cách gửi', icon: 'mail', value: ['Mở trực tiếp ', factStrong('ứng dụng email trên máy'), ' · không qua máy chủ'] },
      { label: 'Phạm vi', icon: 'chat', value: ['Câu chữ, nội dung pháp lý, lỗi hiển thị hoặc hợp tác'] },
      { label: 'An toàn', icon: 'shield', value: ['Chỉ mô tả chung, ', factStrong('không đính kèm PDF'), ' hay dữ liệu thật'] },
    ],
  })

  const composer = elClass(
    'div',
    'contact-main',
    elClass(
      'div',
      'ac-fields-stack',
      elClass('div', 'ac-field', elClass('div', 'ac-field-head', topicHeading), topicGroup),
      elClass(
        'div',
        'ac-field',
        elClass('div', 'ac-field-head', noteLabel, elClass('span', 'ac-meta-hint', UI_COPY.contactPage.noteOptional)),
        noteInput,
        guardrailNote,
      ),
    ),
    elClass('div', 'ac-footer', elClass('div', 'ac-actions', mailtoLink, copyBtn), copyStatus),
  )

  const sidebar = elClass(
    'aside',
    'contact-side',
    elClass(
      'div',
      'ac-direct-block',
      elClass('h2', 'ac-rail-title', UI_COPY.contactPage.directHeading),
      elClass('div', 'ac-email-card', directEmailLink, directCopyBtn),
    ),
    elClass(
      'div',
      'ac-tips',
      elClass('h2', 'ac-rail-title', UI_COPY.contactPage.tipsHeading),
      elClass('ul', 'ac-tips-list', ...UI_COPY.contactPage.tips.map(t => el('li', t))),
    ),
    elClass(
      'p',
      'ac-side-credit',
      UI_COPY.brand.partnerLeft,
      ' × ',
      externalLink(CONTACT_CONFIG.partners.tanSonName, CONTACT_CONFIG.partners.tanSonUrl),
      ' · ',
      externalLink(CONTACT_CONFIG.author.name, CONTACT_CONFIG.author.linkedinUrl),
    ),
  )
  sidebar.setAttribute('aria-label', 'Thông tin tiếp nhận và đơn vị đồng hành')

  const sheet = elClass('section', 'contact-sheet', composer, sidebar)
  sheet.setAttribute('aria-label', 'Soạn thư góp ý')
  page.append(head, sheet, buildTopicCrosslinks(undefined, _ctx.openPage))

  const cleanup = () => {
    if (typeof window !== 'undefined') {
      window.clearTimeout(copyResetTimer)
      window.clearTimeout(addrResetTimer)
    }
    noteInput.value = ''
    copyBtn.classList.toggle('is-copied', false)
    copyLabelIdle.removeAttribute?.('aria-hidden')
    copyLabelDone.setAttribute('aria-hidden', 'true')
    copyStatus.textContent = ''
    directCopyBtn.classList.toggle('is-done', false)
    directLabelIdle.removeAttribute?.('aria-hidden')
    directLabelDone.setAttribute('aria-hidden', 'true')
    syncMailto()
  }

  return { element: page, cleanup }
}
