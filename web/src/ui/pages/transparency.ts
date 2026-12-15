import { reviewSummary, scheduleZ } from '../../../../data/phase1.json'
import { edition, guidance, policy, profiles, sessionMaxAgeMinutes } from '../../gate'
import type { InfoPageContext } from '../app'
import { button, details, el, elClass, scrollBehavior, statusBadge, svgIcon } from '../dom'
import { formatVnDate } from './shared'

interface TheoremItem {
  id: string
  scope: string
  statement: string
}

const THEOREM_GROUPS: { range: string; title: string; summary: string }[] = [
  {
    range: 'L1–L3',
    title: 'Tính đầy đủ & phân hoạch 6 trạng thái',
    summary: 'Mọi bộ 4 giá trị Có / Không / Chưa rõ trên bảng 81 tổ hợp luôn ánh xạ về duy nhất 1 trong 6 trạng thái.',
  },
  {
    range: 'L4–L7',
    title: 'Khớp biên dịch, cục bộ hóa & khóa ngày',
    summary: 'Bảng tra JSON khớp biểu thức gốc; miễn trừ không che khuất XB01; nguồn Z bị khóa trước 01/07/2027.',
  },
  {
    range: 'L8–L11',
    title: 'Chiếu core/full, chế tài & AI định kỳ',
    summary: 'Chiếu full xuống core giữ nguyên 44 mã chung (L8); tắt chế tài khi S04 ≠ LIVE; tách DL06/DL07 và AI08.',
  },
  {
    range: 'L12–L15',
    title: 'Tách cloud, nhật ký & lớp hiển thị',
    summary: 'Tách CL04–CL07, cấu hình/lịch sử AN05, chuyển giao CN10; xóa gợi ý trình bày không đổi kết quả (L15).',
  },
  {
    range: 'L16–L18',
    title: 'Tương thích ngược 1.2 & mở rộng 1.3',
    summary: 'ORG + LIVE bảo toàn 100% 48 mã bản 1.2 (L16); giữ ranh giới HOUSEHOLD/INDIV (L17) và PRE_BETA (L18).',
  },
]

const THEOREM_DETAILS: TheoremItem[] = [
  { id: 'L1', scope: 'P0 · Bảng 81', statement: 'Mỗi bộ 4 giá trị nhận đúng 1 kết quả; bảng 81 tổ hợp khớp ma trận tham chiếu.' },
  { id: 'L2', scope: 'P0 · Quyết định', statement: 'Điều kiện cần và đủ cho OK và GAP trên 4 biến ba ngôi (scope, exempt, review, check).' },
  { id: 'L3', scope: 'P0 · Phân hoạch', statement: 'NA, EXEMPT và REVIEW tách rời hoàn toàn; một đầu vào không bao giờ sinh hai trạng thái.' },
  { id: 'L4', scope: 'P0 · Biên dịch', statement: 'Biểu thức biên dịch sang đồ thị nút chạy khớp 100% với hàm đánh giá trực tiếp trong Lean.' },
  { id: 'L5', scope: 'P0 · Cục bộ', statement: 'Hai bộ đáp án trùng nhau trên tập câu mà tiêu chí đọc luôn cho kết quả giống nhau (XB01 độc lập E01–E05).' },
  { id: 'L6', scope: 'P0 · Ngoại lệ', statement: 'Ngoại lệ Điều 38 chỉ tác động HS02–HS05; lưu trong nước không tự xóa nghĩa vụ XB01.' },
  { id: 'L7', scope: 'P0 · Hiệu lực', statement: 'Mọi tiêu chí chỉ dùng nguồn hợp lệ theo cấu hình và cửa sổ ngày; nguồn Z bị chặn trước mốc hiệu lực.' },
  { id: 'L8', scope: 'P1 · Chiếu cấu hình', statement: 'Thu gọn full xuống core giữ nguyên trạng thái 44 tiêu chí chung trên đầu vào hợp lệ tương ứng.' },
  { id: 'L9', scope: 'P0 · Chế tài', statement: 'Chỉ gắn tra cứu V/W cho GAP khi S04=LIVE; gỡ hoặc tắt liên kết không làm thay đổi trạng thái tiêu chí.' },
  { id: 'L10', scope: 'P0 · Dữ liệu & AI', statement: 'Trên dữ liệu cá nhân, DL06 không kích hoạt đồng thời với DL07; đổi vai trò AI không miễn XB01.' },
  { id: 'L11', scope: 'P0 · AI08', statement: 'Với AI xử lý DLCN, AI08 chỉ OK khi LIVE, đến kỳ và đã đánh giá; PRE_BETA hoặc kỳ đầu luôn trả REVIEW.' },
  { id: 'L12', scope: 'P0 · Cloud', statement: 'Bốn tiêu chí hợp đồng cloud CL04–CL07 độc lập nhau; đáp ứng bảo mật CL04 không thay thế CL05–CL07.' },
  { id: 'L13', scope: 'P0 · Nhật ký', statement: 'AN05 chỉ OK khi ORG, LIVE, có lưu 12 tháng và đã kiểm lịch sử; PRE_BETA hoặc mới cấu hình trả REVIEW.' },
  { id: 'L14', scope: 'P0 · Nhạy cảm', statement: 'Chuyển giao dữ liệu nhạy cảm CN10 độc lập với X04; tình trạng chuyển giao không tự quyết định XB01.' },
  { id: 'L15', scope: 'Ngoài Lean · Hiển thị', statement: 'Thay đổi hoặc xóa 4 nhóm luồng, 13 biến thể và 8 gợi ý vận hành không làm sai lệch trạng thái, số đếm hay ưu tiên.' },
  { id: 'L16', scope: '1.2 → 1.3 · Tương thích', statement: 'Với ORG và LIVE, toàn bộ 48 tiêu chí bản 1.2 (43 ở core), thứ tự ưu tiên và chế tài giữ nguyên; AN07=NA.' },
  { id: 'L17', scope: '1.3 · Chủ thể', statement: 'Cá nhân không tự hưởng miễn trừ Điều 38; hộ kinh doanh không miễn XB01; phi-ORG định tuyến AN07/HT03 sang REVIEW.' },
  { id: 'L18', scope: '1.3 · PRE_BETA', statement: 'Trước mở beta: tắt toàn bộ sanctionRefs, chuyển AI08/AN05 sang REVIEW nhưng giữ nguyên GAP cần sửa trước ra mắt.' },
]

const LEDGER_PARTITION: { label: string; count: string; note: string }[] = [
  {
    label: 'Khớp nguyên văn (verified_pass)',
    count: '80 dòng',
    note: 'Đối chiếu trực tiếp với văn bản Công báo và Cổng TTĐT Chính phủ, khớp câu chữ điều khoản.',
  },
  {
    label: 'Đạt kèm lưu ý phạm vi (pass_with_note)',
    count: '16 dòng',
    note: 'Logic cốt lõi phù hợp; ghi rõ ngoại lệ hoặc phần nghĩa vụ chưa mô hình hóa tự động.',
  },
  {
    label: 'Yêu cầu hiệu chỉnh (change_requested)',
    count: '21 dòng',
    note: '8 phiếu CR-01 đến CR-08 chờ Luật sư chốt phương án diễn giải, biểu mẫu và ánh xạ chế tài trước khi duyệt.',
  },
  {
    label: 'Chờ toàn văn luật mới (pending_z_text)',
    count: '1 dòng',
    note: 'Nguồn Z (Luật An ninh dữ liệu 39/2026/QH16), khóa cổng hiệu lực trước 01/07/2027.',
  },
]

function codeTag(text: string): HTMLElement {
  return elClass('span', 'tr-code', text)
}

function dlRow(term: string, ...content: (Node | string)[]): HTMLElement {
  return elClass('div', 'tr-dl-row', el('dt', term), el('dd', ...content))
}

export function renderTransparencyPage(ctx: InfoPageContext): HTMLElement {
  const activeProfile = profiles[edition]
  const activeSourceIds: string[] = activeProfile?.sources ?? Object.keys(policy.sources)
  const activeRuleIds: string[] = activeProfile?.rules ?? policy.rules.map(r => r.id)
  const activeQuestionIds: string[] = activeProfile?.questions ?? policy.questions.map(q => q.id)
  const isDraft = policy.state !== 'approved' || Boolean(policy.preview)
  const editionLabel = edition === 'core' ? 'Phase 1 · P0 (core)' : 'Phase 1 · P1 (full)'
  const zCutoffVn = formatVnDate(scheduleZ.cutoffDate)
  const validFromVn = formatVnDate(policy.validFrom)
  const validUntilVn = formatVnDate(policy.validUntilExclusive)
  const asOfVn = formatVnDate(policy.asOf)
  const sourceScopeSummary = `${activeSourceIds.length} nguồn + ${scheduleZ.sourceId}`

  const tocSpecs = [
    { id: 'tr-sec-release', label: 'Phát hành & Cổng khóa' },
    { id: 'tr-sec-changelog', label: 'Lịch sử 1.1 → 1.3' },
    { id: 'tr-sec-ledger', label: `Sổ rà ${reviewSummary.totalRows} dòng` },
    { id: 'tr-sec-lean', label: 'Lean 4 (L1–L18) & Giới hạn' },
    { id: 'tr-sec-governance', label: 'Cam kết & Thu hồi' },
  ] as const

  const sectionEls = new Map<string, HTMLElement>()
  const tocButtons: HTMLButtonElement[] = []

  function setActiveToc(activeId: string) {
    for (const btn of tocButtons) {
      const isCurrent = btn.dataset.target === activeId
      btn.className = isCurrent ? 'tr-toc-btn is-active' : 'tr-toc-btn'
      if (isCurrent) btn.setAttribute('aria-current', 'location')
      else btn.removeAttribute('aria-current')
    }
  }

  const tocList = elClass('div', 'tr-toc-list')
  for (const spec of tocSpecs) {
    const btn = elClass('button', spec.id === tocSpecs[0].id ? 'tr-toc-btn is-active' : 'tr-toc-btn', spec.label) as HTMLButtonElement
    btn.type = 'button'
    btn.dataset.target = spec.id
    if (spec.id === tocSpecs[0].id) btn.setAttribute('aria-current', 'location')
    btn.onclick = () => {
      setActiveToc(spec.id)
      const target = sectionEls.get(spec.id)
      if (target && typeof target.scrollIntoView === 'function') {
        target.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
      }
    }
    tocButtons.push(btn)
    tocList.append(btn)
  }

  const railScopeBtn = el('button', el('span', `Xem ${sourceScopeSummary} ở Phạm vi`), svgIcon('arrow-right', 'icon icon-xs')) as HTMLButtonElement
  railScopeBtn.type = 'button'
  railScopeBtn.className = 'tr-rail-link'
  railScopeBtn.onclick = () => ctx.openPage('scope')

  const railStatusBadge = isDraft
    ? statusBadge('REVIEW', 'Bản thử nội bộ · Dự thảo')
    : statusBadge('OK', 'Bản đã phê duyệt')

  const rail = elClass(
    'aside',
    'tr-rail',
    elClass(
      'div',
      'tr-rail-status',
      railStatusBadge,
      elClass('div', 'tr-rail-release', policy.release),
      elClass(
        'p',
        'tr-rail-note',
        isDraft
          ? `Sổ rà ${reviewSummary.totalRows}/${reviewSummary.totalRows} dòng đã ${reviewSummary.approvalStatus}; gói phát hành vẫn chờ chốt state=approved (reviewed=false).`
          : `Mốc đối chiếu ${asOfVn} · Cấu hình ${edition}.`,
      ),
    ),
    elClass('nav', 'tr-toc-nav', tocList),
    elClass('div', 'tr-rail-foot', railScopeBtn),
  )
  rail.setAttribute('aria-label', 'Mục lục trang Minh bạch và Phiên bản')

  const specStrip = elClass(
    'div',
    'tr-spec-strip',
    elClass('span', 'tr-spec-item', 'Phiên bản ', elClass('strong', 'tr-spec-code', policy.release)),
    elClass(
      'span',
      isDraft ? 'tr-spec-item is-warn' : 'tr-spec-item',
      'Trạng thái ',
      el('strong', isDraft ? 'Dự thảo · Chờ ký duyệt' : 'Đã phê duyệt'),
      ...(isDraft ? [elClass('span', 'tr-spec-code tr-spec-token', `(state=${policy.state} · reviewed=false)`)] : []),
    ),
    elClass('span', 'tr-spec-item', 'Hiệu lực ', el('strong', `${validFromVn} → ${validUntilVn}`)),
    elClass(
      'span',
      scheduleZ.enableZ ? 'tr-spec-item' : 'tr-spec-item is-warn',
      el('strong', scheduleZ.enableZ ? 'Cổng Z đã mở' : 'Cổng Z đang khóa'),
      el('span', scheduleZ.enableZ ? `từ ${zCutoffVn}` : `trước ${zCutoffVn}`),
      elClass('span', 'tr-spec-code tr-spec-token', `(enableZ=${String(scheduleZ.enableZ)})`),
    ),
  )
  specStrip.setAttribute('aria-label', 'Thông số phát hành hiện hành')

  const head = elClass(
    'header',
    'tr-head',
    elClass('h1', 'tr-h1', 'Minh bạch & Phiên bản'),
    elClass(
      'p',
      'tr-lead',
      'Công khai trạng thái phát hành hiện hành, cơ chế kiểm tra toàn vẹn trong RAM khi mở trang, lịch sử thay đổi từ 1.1 đến 1.3, tiến độ sổ rà pháp lý và giới hạn kiểm chứng Lean 4.',
    ),
    specStrip,
  )

  // Section 1: Current Release & Boot Gates
  const secRelease = elClass(
    'section',
    'tr-sec',
    elClass(
      'div',
      'tr-sec-head',
      elClass('h2', 'tr-h2', 'Phát hành hiện hành & Cổng kiểm tra lúc tải trang'),
      elClass(
        'span',
        isDraft ? 'tr-tag is-warn' : 'tr-tag is-ok',
        isDraft ? 'Chỉ chạy bản thử nội bộ' : 'Sẵn sàng phát hành',
      ),
    ),
    elClass(
      'p',
      'tr-prose',
      'Trước khi mở khảo sát, quay lại từ trang thông tin hoặc xuất tệp PDF, ứng dụng đều chạy lại bộ cổng kiểm tra trong RAM để ngăn dùng nhầm bản cũ, bản chưa duyệt hoặc bản sai băm dữ liệu.',
    ),
    elClass(
      'dl',
      'tr-dl',
      dlRow(
        'Mã bản dựng & cấu trúc',
        codeTag(policy.release),
        ' · ',
        codeTag(`schemaVersion=${policy.schemaVersion}`),
        ' · ',
        codeTag(`guidanceVersion=${guidance.guidanceVersion}`),
        ` · ${editionLabel} (${activeRuleIds.length} tiêu chí · ${activeQuestionIds.length} câu · ${activeSourceIds.length} nguồn).`,
      ),
      dlRow(
        'Trạng thái phê duyệt',
        isDraft
          ? el(
              'span',
              el('strong', 'Bản thử nội bộ ('),
              codeTag(`state=${policy.state}`),
              ', ',
              codeTag('reviewed=false'),
              ', ',
              codeTag(`preview=${String(Boolean(policy.preview))}`),
              el('strong', ')'),
              ' — bị chặn khỏi bản phát hành công khai cho tới khi Luật sư ký duyệt đủ toàn bộ sổ nguồn.',
            )
          : 'Bản đã được rà soát pháp lý, khớp chữ ký băm phát hành và mở phục vụ công khai.',
      ),
      dlRow(
        'Toàn vẹn SHA-256 lúc nạp',
        'Khi trình duyệt tải trang, mô-đun ',
        codeTag('gate.ts'),
        ' dùng Web Crypto tính lại ',
        codeTag('SHA-256'),
        ' trên chuỗi byte UTF-8 của bảng quy tắc và hướng dẫn ngay trong RAM; nếu không khớp tệp kê khai sẽ chặn đánh giá (',
        codeTag('INTEGRITY_MISMATCH'),
        ').',
      ),
      dlRow(
        'Cửa sổ hiệu lực & phiên',
        `Hoạt động trong khoảng [${validFromVn}, ${validUntilVn}) theo ngày địa phương múi giờ `,
        codeTag(policy.timezone),
        ' (không tự gia hạn; đây là lịch rà soát định kỳ của sản phẩm, không phải ngày văn bản luật hết hiệu lực). Phiên tự hết hạn sau ',
        codeTag(`${sessionMaxAgeMinutes}`),
        ' phút (8 giờ).',
      ),
      dlRow(
        `Cổng nguồn ${scheduleZ.sourceId} (${scheduleZ.title})`,
        el(
          'span',
          'Đang khóa ở trạng thái ',
          codeTag(`enableZ=${String(scheduleZ.enableZ)}`),
          ', ',
          codeTag(`reconciledZ=${String(scheduleZ.reconciledZ)}`),
          `. Từ mốc ${zCutoffVn}, mọi bản Phase 1 cũ tự động dừng và chỉ bản thay thế đã duyệt mới được chạy (tác động dự kiến: `,
          codeTag(scheduleZ.impactedRules.join(', ')),
          ').',
        ),
      ),
    ),
  )
  secRelease.id = 'tr-sec-release'
  sectionEls.set(secRelease.id, secRelease)

  // Section 2: Version Evolution & Compatibility
  const secChangelog = elClass(
    'section',
    'tr-sec',
    elClass(
      'div',
      'tr-sec-head',
      elClass('h2', 'tr-h2', 'Lịch sử thay đổi (1.1 → 1.2 → 1.3) & Tương thích ngược'),
      elClass('span', 'tr-tag', 'Tách sạch dữ liệu v2 / v3'),
    ),
    elClass(
      'div',
      'tr-changelog',
      elClass(
        'div',
        'tr-ver-row is-current',
        elClass('div', 'tr-ver-meta', elClass('strong', 'tr-ver-id', 'Bản 1.3'), codeTag('schema v3'), el('span', asOfVn)),
        elClass(
          'div',
          'tr-ver-body',
          el('h3', 'Mở rộng hộ kinh doanh, cá nhân vibe coding & giai đoạn trước mở beta'),
          el(
            'p',
            'Bổ sung câu hỏi tư cách chủ thể (',
            codeTag('S03'),
            ') và giai đoạn sản phẩm (',
            codeTag('S04'),
            ': ',
            codeTag('LIVE'),
            ' / ',
            codeTag('PRE_BETA'),
            '), thêm tiêu chí ',
            codeTag('AN07'),
            ', 13 biến thể lời khuyên và 4 gợi ý vận hành vibe coding. Khi ở ',
            codeTag('PRE_BETA'),
            ', giữ các ',
            codeTag('GAP'),
            ' cần hoàn tất trước ra mắt, ẩn câu hậu vận hành (',
            codeTag('A13–A14, N08'),
            ') và tắt tra cứu chế tài ',
            codeTag('V/W'),
            '. Bảo toàn 100% kết quả doanh nghiệp đang vận hành bản 1.2 (',
            codeTag('ORG + LIVE'),
            ', định lý ',
            codeTag('L16'),
            ').',
          ),
        ),
      ),
      elClass(
        'div',
        'tr-ver-row',
        elClass('div', 'tr-ver-meta', elClass('strong', 'tr-ver-id', 'Bản 1.2'), codeTag('schema v2'), el('span', 'Tiền nhiệm')),
        elClass(
          'div',
          'tr-ver-body',
          el('h3', 'Chi tiết hóa chuyển giao nhạy cảm, hợp đồng cloud, AI định kỳ & nhật ký'),
          el(
            'p',
            'Bổ sung ',
            codeTag('P13–P14'),
            ' (',
            codeTag('CN10'),
            '), tách 3 vế điểm a hợp đồng cloud thành ',
            codeTag('CL05–CL07'),
            ' qua ',
            codeTag('C07–C09'),
            ', thêm đánh giá AI hằng năm ',
            codeTag('AI08'),
            ' (',
            codeTag('A13–A14'),
            ') và tách cấu hình lưu với lịch sử nhật ký 12 tháng ',
            codeTag('AN05'),
            ' (',
            codeTag('N08'),
            ').',
          ),
        ),
      ),
      elClass(
        'div',
        'tr-ver-row',
        elClass('div', 'tr-ver-meta', elClass('strong', 'tr-ver-id', 'Bản 1.1'), codeTag('schema v1'), el('span', 'Khởi tạo')),
        elClass(
          'div',
          'tr-ver-body',
          el('h3', 'Khung nền Phase 1 cho doanh nghiệp trong nước'),
          el(
            'p',
            'Thiết lập cây câu hỏi tối đa 7 bước theo từng luồng dữ liệu, logic 3 giá trị Có / Không / Chưa rõ, 6 trạng thái kết luận (không quy đổi điểm số) và danh mục văn bản đóng của Phase 1.',
          ),
        ),
      ),
    ),
    elClass(
      'div',
      'tr-note',
      el('strong', 'Quy tắc chuyển tiếp phiên bản: '),
      'Mỗi bản phát hành dùng trọn gói quy tắc và hướng dẫn mới; không trộn câu trả lời, bảng kê khai hoặc tệp kiểm tra của ',
      codeTag('schemaVersion=2'),
      ' vào ',
      codeTag('schemaVersion=3'),
      ', không tự điền sẵn đáp án cho câu mới (',
      codeTag('S03/S04'),
      `) và không kéo dài hiệu lực bản cũ qua mốc ${zCutoffVn}.`,
    ),
  )
  secChangelog.id = 'tr-sec-changelog'
  sectionEls.set(secChangelog.id, secChangelog)

  // Section 3: 118-Row Legal Review Ledger & Source Cross-Link
  const ledgerRows = LEDGER_PARTITION.map(item => {
    const tdLabel = el('td', item.label)
    tdLabel.dataset.label = 'Trạng thái rà'
    const tdCount = elClass('td', 'tr-col-num', el('strong', item.count))
    tdCount.dataset.label = 'Số lượng'
    const tdNote = el('td', item.note)
    tdNote.dataset.label = 'Ý nghĩa'
    return el('tr', tdLabel, tdCount, tdNote)
  })

  const ledgerApproved = reviewSummary.approvalStatus === 'approved'
  const tfLabel = el('td', el('strong', `Tổng cộng & Ký duyệt (${reviewSummary.approvalStatus})`))
  tfLabel.dataset.label = 'Tổng hợp'
  const tfCount = elClass(
    'td',
    'tr-col-num',
    el('strong', ledgerApproved ? `${reviewSummary.totalRows} / ${reviewSummary.totalRows} đã approved` : `0 / ${reviewSummary.totalRows} đã ký`),
  )
  tfCount.dataset.label = 'Số lượng'
  const tfNote = el(
    'td',
    ledgerApproved
      ? `Đã chuyển ${reviewSummary.totalRows}/${reviewSummary.totalRows} dòng (80 + 16 + 21 + 1) sang approved ngày 15/12/2026; để trống reviewer và releaseSha256 chờ bản phát hành chính thức.`
      : `Toàn bộ ${reviewSummary.totalRows}/${reviewSummary.totalRows} dòng (80 + 16 + 21 + 1) giữ trạng thái chờ tới bước ký gắn SHA-256 phát hành.`,
  )
  tfNote.dataset.label = 'Ý nghĩa'

  const ledgerTable = elClass(
    'table',
    'tr-table',
    el(
      'thead',
      el('tr', el('th', 'Trạng thái trong sổ rà'), el('th', 'Số lượng'), el('th', 'Ghi chú kiểm chứng')),
    ),
    el('tbody', ...ledgerRows),
    el('tfoot', elClass('tr', 'tr-tfoot-row', tfLabel, tfCount, tfNote)),
  )

  const openScopeBtn = button(`Mở bảng tra ${sourceScopeSummary} tại Phạm vi`, () => ctx.openPage('scope'))
  openScopeBtn.className = 'btn tr-scope-btn'

  const secLedger = elClass(
    'section',
    'tr-sec',
    elClass(
      'div',
      'tr-sec-head',
      elClass('h2', 'tr-h2', `Sổ rà ${reviewSummary.totalRows} dòng pháp lý & Văn bản nguồn`),
      elClass(
        'span',
        ledgerApproved ? 'tr-tag is-ok' : 'tr-tag is-warn',
        ledgerApproved
          ? `${reviewSummary.totalRows} / ${reviewSummary.totalRows} đã approved (${reviewSummary.approvalStatus})`
          : `0 / ${reviewSummary.totalRows} đã ký duyệt (${reviewSummary.approvalStatus})`,
      ),
    ),
    elClass(
      'p',
      'tr-prose',
      'Tệp ',
      codeTag(reviewSummary.ledgerFile),
      ` theo dõi từng liên kết điều khoản ở mức (tiêu chí, nguồn, điều/khoản): tổng `,
      el('strong', `${reviewSummary.totalRows} dòng`),
      ` gồm ${reviewSummary.criterionRows} liên kết tiêu chí, ${reviewSummary.sanctionRows} liên kết chế tài `,
      codeTag('V/W'),
      ` và ${reviewSummary.scheduledRows} dòng chờ nguồn `,
      codeTag(scheduleZ.sourceId),
      ' (phân theo cấu hình: 102 ',
      codeTag('core'),
      ' · 15 ',
      codeTag('full'),
      ' · 1 ',
      codeTag('scheduled'),
      ').',
    ),
    elClass('div', 'tr-table-wrap', ledgerTable),
    elClass(
      'div',
      'tr-crosslink',
      elClass(
        'p',
        'tr-crosslink-copy',
        'Mã nguồn đang kích hoạt ở cấu hình ',
        codeTag(edition),
        ': ',
        codeTag(activeSourceIds.join(', ')),
        ` (kèm nguồn ${scheduleZ.sourceId} chờ hiệu lực ${zCutoffVn}). Tài liệu đối chiếu đào tạo `,
        codeTag('data/abc-34.csv'),
        ' và 4 gợi ý vibe coding không được tính là nguồn pháp lý.',
      ),
      openScopeBtn,
    ),
  )
  secLedger.id = 'tr-sec-ledger'
  sectionEls.set(secLedger.id, secLedger)

  // Section 4: Lean 4 (L1–L18) & Out-of-Proof Limits
  const groupRows = THEOREM_GROUPS.map(g => {
    const tdRange = elClass('td', 'tr-col-code', elClass('span', 'tr-id-chip', g.range))
    tdRange.dataset.label = 'Nhóm'
    const tdTitle = el('td', el('strong', g.title))
    tdTitle.dataset.label = 'Phạm vi'
    const tdSum = el('td', g.summary)
    tdSum.dataset.label = 'Tính chất bảo chứng'
    return el('tr', tdRange, tdTitle, tdSum)
  })

  const groupTable = elClass(
    'table',
    'tr-table',
    el('thead', el('tr', el('th', 'Nhóm'), el('th', 'Phạm vi kiểm chứng'), el('th', 'Nội dung tính chất'))),
    el('tbody', ...groupRows),
  )

  const detailRows = THEOREM_DETAILS.map(item => {
    const tdId = elClass('td', 'tr-col-code', elClass('span', 'tr-id-chip', item.id))
    tdId.dataset.label = 'Mã'
    const tdScope = el('td', item.scope)
    tdScope.dataset.label = 'Phạm vi'
    const tdStmt = el('td', item.statement)
    tdStmt.dataset.label = 'Phát biểu'
    return el('tr', tdId, tdScope, tdStmt)
  })

  const detailTable = elClass(
    'table',
    'tr-table is-compact',
    el('thead', el('tr', el('th', 'Mã'), el('th', 'Phạm vi'), el('th', 'Phát biểu hình thức'))),
    el('tbody', ...detailRows),
  )

  const theoremDetails = details(
    'Xem danh mục đầy đủ 18 định lý (L1–L18)',
    elClass('div', 'tr-table-wrap is-inside-details', detailTable),
  )
  theoremDetails.className = 'tr-details'

  const isPreview = Boolean(policy.preview)
  const secLean = elClass(
    'section',
    'tr-sec',
    elClass(
      'div',
      'tr-sec-head',
      elClass('h2', 'tr-h2', 'Kiểm chứng Lean 4 (L1–L18) & Giới hạn ngoài chứng minh'),
      elClass('span', 'tr-tag', isPreview ? 'Proofs.lean · Mẫu preview' : `Proofs.lean · ${edition}`),
    ),
    elClass(
      'div',
      'tr-note is-warn',
      el('strong', 'Trạng thái thực tế trong kho mã: '),
      'Tệp ',
      codeTag('policy/Proofs.lean'),
      ' đã chứng minh trọn bộ ',
      codeTag('L1–L7'),
      ', ',
      codeTag('L8'),
      ' (chiếu ',
      codeTag('full → core'),
      ' cho nhánh AI ',
      codeTag('AI03–AI07'),
      ') và ',
      codeTag('L9–L18'),
      ' cho cả hai cấu hình ',
      codeTag('core'),
      ' / ',
      codeTag('full'),
      '. ',
      isPreview
        ? el('span', 'Bản web hiện tại đang nạp bảng mẫu xem trước (', codeTag('preview=true'), ').')
        : isDraft
          ? el('span', 'Bản web hiện tại nạp trực tiếp bảng xuất Lean 4 nội bộ (', codeTag(`build/${edition}`), ', ', codeTag(`state=${policy.state}`), ') chờ ký duyệt phát hành công khai.')
          : el('span', 'Bản web này dùng bảng xuất Lean 4 đã phê duyệt và khóa mã băm SHA-256 trên ', codeTag('T01–T120'), ', 81 tổ hợp và ', codeTag('B01–B20'), '.'),
    ),
    elClass('div', 'tr-table-wrap', groupTable),
    theoremDetails,
    elClass('h3', 'tr-subhead', 'Điều nằm ngoài phạm vi chứng minh của Lean 4'),
    elClass(
      'ul',
      'tr-list',
      el('li', el('strong', 'Cách hiểu và dịch câu chữ luật: '), 'Lean 4 kiểm tra tính nhất quán của cây logic đã mã hóa, không tự xác nhận cách diễn giải điều khoản trong ', codeTag('data/legal-review.csv'), '.'),
      el('li', el('strong', 'Tư cách pháp lý và đáp án tự khai: '), 'Việc chọn đúng chủ thể (', codeTag('S03'), '), giai đoạn (', codeTag('S04'), ') và các câu hỏi bước 1–7 phụ thuộc hoàn toàn vào người sử dụng.'),
      el('li', el('strong', 'Trình đọc JSON, xuất PDF & đồng hồ thiết bị: '), 'Mã TypeScript, trình duyệt và bộ tạo tệp PDF vẫn dựa vào kiểm thử tự động độc lập chứ không nằm trong chứng minh Lean 4; máy chạy ngoại tuyến cũng có thể lệch đồng hồ thiết bị.'),
      el('li', el('strong', 'Hạ tầng, mã nguồn và hợp đồng thực tế: '), 'Công cụ không đọc code, không kiểm tra cấu hình BaaS/cloud/RLS hay thẩm định nội dung hợp đồng DPA thật của bạn.'),
    ),
  )
  secLean.id = 'tr-sec-lean'
  sectionEls.set(secLean.id, secLean)

  // Section 5: Operational Transparency & Emergency Recall Protocol
  const primaryAction = ctx.inSession
    ? button('Quay lại khảo sát đang làm', ctx.returnToSurvey, 'primary')
    : button('Về trang đầu & chọn luồng dữ liệu', ctx.goHome, 'primary')

  const secGovernance = elClass(
    'section',
    'tr-sec',
    elClass(
      'div',
      'tr-sec-head',
      elClass('h2', 'tr-h2', 'Cam kết minh bạch vận hành & Quy trình dừng / thu hồi khẩn cấp'),
      elClass('span', 'tr-tag', 'Không theo dõi · Không điểm số'),
    ),
    elClass(
      'ul',
      'tr-list',
      el('li', el('strong', 'Miễn phí & không chấm điểm tuân thủ: '), 'Không thu phí, không gắn quảng cáo, không bán dữ liệu và tuyệt đối không quy đổi kết quả sang tỷ lệ phần trăm hay nhãn “Đã tuân thủ”.'),
      el('li', el('strong', 'Không theo dõi hành vi (CSP connect-src \'none\'): '), 'Không gửi đáp án ra máy chủ, không cookie và không gắn công cụ đo lường hành vi trong ứng dụng.'),
      el('li', el('strong', 'Độc lập thương mại: '), 'Thứ tự ưu tiên và kết quả không phụ thuộc bất kỳ nhà cung cấp hạ tầng, dịch vụ luật hay công cụ AI nào.'),
    ),
    elClass('h3', 'tr-subhead', 'Quy trình xử lý khi phát hiện sai sót quy tắc trọng yếu'),
    elClass(
      'ol',
      'tr-steps',
      el('li', 'Thay trang đầu bằng thông báo dừng cấp báo cáo ngay khi xác nhận sai khác làm lệch kết luận tiêu chí.'),
      el('li', 'Đánh dấu thu hồi (', codeTag("state='withdrawn'"), ') trong bản kê khai phát hành để cổng khởi chạy tự động chặn các bản bị ảnh hưởng.'),
      el('li', 'Công bố danh sách mã tiêu chí chịu tác động, hướng dẫn người dùng tự đánh giá lại và chỉ quay về bản đã duyệt trước đó nếu còn hiệu lực.'),
    ),
    elClass(
      'p',
      'tr-prose tr-limit-note',
      'Giới hạn thu hồi khi ngoại tuyến: vì ứng dụng chạy hoàn toàn cục bộ không gửi yêu cầu ngầm, một tab đã mở sẵn trước thời điểm thu hồi sẽ không nhận được lệnh dừng tức thì từ máy chủ, mà chỉ bị chặn ở lần kiểm tra lại cổng phiên, khi tải lại trang hoặc khi hết hạn ',
      codeTag(`${sessionMaxAgeMinutes}`),
      ' phút.',
    ),
    elClass(
      'div',
      'tr-actions',
      primaryAction,
      button(`Phạm vi (${sourceScopeSummary})`, () => ctx.openPage('scope')),
      button('Giới thiệu & Lean 4', () => ctx.openPage('about')),
      button('Liên hệ / Báo lỗi', () => ctx.openPage('contact')),
    ),
  )
  secGovernance.id = 'tr-sec-governance'
  sectionEls.set(secGovernance.id, secGovernance)

  if (typeof IntersectionObserver !== 'undefined') {
    const visibleIds = new Set<string>()
    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) visibleIds.add(entry.target.id)
          else visibleIds.delete(entry.target.id)
        }
        for (const spec of tocSpecs) {
          if (visibleIds.has(spec.id)) {
            setActiveToc(spec.id)
            break
          }
        }
      },
      { rootMargin: '-18% 0px -68% 0px', threshold: 0 },
    )
    for (const sec of sectionEls.values()) observer.observe(sec)
  }

  const sheet = elClass('div', 'tr-sheet', secRelease, secChangelog, secLedger, secLean, secGovernance)
  return elClass('article', 'tr-page', elClass('div', 'tr-layout', head, rail, sheet))
}
