import { reviewSummary, scheduleZ } from '../../../../data/phase1.json'
import { edition, guidance, policy, profiles, sessionMaxAgeMinutes } from '../../gate'
import type { Status } from '../../types'
import { creditsList } from '../about-contact'
import type { InfoPageContext } from '../app'
import { button, details, el, elClass, statusBadge } from '../dom'
import { formatVnDate } from './shared'

type MethodFocusTarget = 'overview' | 'privacy' | 'audit'

interface TheoremItem {
  id: string
  scope: string
  statement: string
}

const STATUS_ORDER: readonly Status[] = ['GAP', 'REVIEW', 'UNKNOWN', 'OK', 'EXEMPT', 'NA']

const STATUS_GUIDE: Record<Status, string> = {
  GAP: 'Việc còn thiếu theo thông tin bạn tự khai (hoặc cần làm xong trước khi triển khai thật), kèm hướng dẫn xử lý và giấy tờ nên lưu.',
  REVIEW: 'Có dấu hiệu cần người có chuyên môn rà riêng vì vướng ranh giới loại hình đơn vị hoặc vượt ngoài phần máy có thể kết luận tự động.',
  UNKNOWN: 'Thiếu dữ kiện để kết luận. Báo cáo chỉ đích danh câu bạn đang chọn "Chưa rõ" để kiểm tra lại và cập nhật.',
  OK: 'Ghi nhận bạn tự khai đã đáp ứng điểm được hỏi kèm minh chứng nên lưu giữ (không phải chứng nhận tuân thủ).',
  EXEMPT: 'Thuộc diện được miễn một phần có điều kiện theo tự khai (như Điều 38), luôn nhắc kèm các nghĩa vụ không được miễn.',
  NA: 'Tình huống của tiêu chí chưa phát sinh trong hoạt động này, không cộng vào số việc đã thực hiện.',
}

const THEOREM_GROUPS: readonly { range: string; title: string; summary: string }[] = [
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
    summary: 'Chiếu full xuống core giữ nguyên 44 mã chung (L8); tắt chế tài khi S04 != LIVE; tách DL06/DL07 và AI08.',
  },
  {
    range: 'L12–L15',
    title: 'Tách cloud, nhật ký & lớp hiển thị',
    summary: 'Tách CL04–CL07, cấu hình/lịch sử AN05, chuyển giao CN10; đổi gợi ý trình bày không làm sai lệch kết quả (L15).',
  },
  {
    range: 'L16–L18',
    title: 'Tương thích ngược 1.2 & mở rộng 1.3',
    summary: 'ORG + LIVE bảo toàn 100% 48 mã bản 1.2 (L16); giữ ranh giới HOUSEHOLD/INDIV (L17) và PRE_BETA (L18).',
  },
]

const THEOREM_DETAILS: readonly TheoremItem[] = [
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
  { id: 'L15', scope: 'Ngoài Lean · Hiển thị', statement: 'Thay đổi lớp trình bày và gợi ý vận hành không làm sai lệch trạng thái, số đếm hay ưu tiên.' },
  { id: 'L16', scope: '1.2 -> 1.3 · Tương thích', statement: 'Với ORG và LIVE, toàn bộ 48 tiêu chí bản 1.2 (43 ở core), thứ tự ưu tiên và chế tài giữ nguyên; AN07=NA.' },
  { id: 'L17', scope: '1.3 · Chủ thể', statement: 'Cá nhân không tự hưởng miễn trừ Điều 38; hộ kinh doanh không miễn XB01; phi-ORG định tuyến AN07/HT03 sang REVIEW.' },
  { id: 'L18', scope: '1.3 · PRE_BETA', statement: 'Trước mở beta: tắt toàn bộ sanctionRefs, chuyển AI08/AN05 sang REVIEW nhưng giữ nguyên GAP cần sửa trước ra mắt.' },
]

const LEDGER_PARTITION: readonly { label: string; count: string; note: string }[] = [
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
    note: '8 phiếu CR-01 đến CR-08 đã rà soát phương án diễn giải, biểu mẫu và ánh xạ chế tài.',
  },
  {
    label: 'Chờ toàn văn luật mới (pending_z_text)',
    count: '1 dòng',
    note: 'Nguồn Z (Luật An ninh dữ liệu 39/2026/QH16), khóa cổng hiệu lực trước 01/07/2027.',
  },
]

interface LifecycleRow {
  data: string
  where: string
  constraintParts: (string | { code: string })[]
}

function codeTag(text: string): HTMLElement {
  return elClass('span', 'tr-code', text)
}

function dlRow(term: string, ...content: (Node | string)[]): HTMLElement {
  return elClass('div', 'editorial-dl-row', el('dt', term), el('dd', ...content))
}

function buildLifecycleRows(isDraft: boolean): LifecycleRow[] {
  return [
    {
      data: 'Đáp án & kết quả',
      where: 'Bộ nhớ RAM của tab hiện tại.',
      constraintParts: [
        'Không cookie, không lưu bền trên trình duyệt (Web Storage, IndexedDB), không service worker và không ghi vào URL. Mất ngay khi bấm làm lại, tải lại, rời trang (',
        { code: 'pagehide' },
        `) hoặc hết ${sessionMaxAgeMinutes} phút.`,
      ],
    },
    {
      data: 'Tệp báo cáo PDF A4',
      where: 'Tạo trực tiếp trong trình duyệt bằng pdf-lib và phông chữ nhúng sẵn.',
      constraintParts: [
        'Thu hồi liên kết tạm sau khi tải; nút làm lại không xóa được tệp đã tải về máy hay bản đồng bộ thiết bị.',
      ],
    },
    {
      data: 'Mã giao diện, quy tắc & phông chữ',
      where: 'Một gói tài nguyên tĩnh chung cho mọi nhánh.',
      constraintParts: [
        'Không tải thêm tệp tùy câu trả lời; không nhúng phông hay mã đo lường từ bên ngoài.',
      ],
    },
    {
      data: 'Nhật ký tải trang',
      where: isDraft ? 'Máy thử nội bộ, chưa bật thống kê.' : 'Máy chủ phân phối tệp tĩnh theo cấu hình công bố.',
      constraintParts: [
        'Không gắn beacon theo dõi thao tác hay ghi nhận nội dung khảo sát; hạ tầng tĩnh chỉ cấp tệp HTML/JS/CSS.',
      ],
    },
    {
      data: 'Truy cập văn bản luật gốc',
      where: 'Chỉ mở khi bạn tự bấm liên kết văn bản gốc.',
      constraintParts: [
        'Địa chỉ cố định, mở tab mới (',
        { code: 'noopener noreferrer' },
        ') và không gửi kèm dữ liệu phiên; website cơ quan xuất bản áp dụng chính sách riêng của họ.',
      ],
    },
  ]
}

export function renderMethodPage(ctx: InfoPageContext, focusTarget: MethodFocusTarget = 'overview'): HTMLElement {
  const activeProfile = profiles[edition]
  const activeSourceIds: string[] = activeProfile?.sources ?? Object.keys(policy.sources)
  const activeRuleIds: string[] = activeProfile?.rules ?? policy.rules.map(r => r.id)
  const activeQuestionIds: string[] = activeProfile?.questions ?? policy.questions.map(q => q.id)
  const isDraft = policy.state !== 'approved' || Boolean(policy.preview)
  const isPreview = Boolean(policy.preview)
  const editionLabel = edition === 'core' ? 'Phase 1 · P0 (core)' : 'Phase 1 · P1 (full)'
  const zCutoffVn = formatVnDate(scheduleZ.cutoffDate)
  const validFromVn = formatVnDate(policy.validFrom)
  const validUntilVn = formatVnDate(policy.validUntilExclusive)
  const asOfVn = formatVnDate(policy.asOf)
  const openAudit = focusTarget === 'audit'

  const page = elClass('article', 'page-shell method-page')

  const head = elClass(
    'header',
    'page-masthead',
    elClass('h1', 'page-title', 'Cách làm & bảo mật dữ liệu'),
    elClass(
      'p',
      'page-lead',
      'Giải thích cách công cụ đối chiếu quy định pháp luật, cơ chế giữ kín câu trả lời ngay trên thiết bị của bạn và hồ sơ kiểm chứng phiên bản.',
    ),
  )

  // --- Layer 1, Block 1: Overview + Status meanings + Co-brand credits ---
  const statusRows = STATUS_ORDER.map(st =>
    elClass('div', 'method-status-row', statusBadge(st), el('p', STATUS_GUIDE[st])),
  )

  const overviewBay = elClass(
    'div',
    'editorial-bay',
    elClass('h2', 'editorial-h2', 'Công cụ hoạt động như thế nào'),
    elClass(
      'p',
      'editorial-prose',
      'Công cụ giúp doanh nghiệp vừa và nhỏ chưa có phòng IT hay pháp chế riêng, hộ kinh doanh và nhóm làm sản phẩm tự rà soát nghĩa vụ dữ liệu, an ninh mạng và AI theo pháp luật Việt Nam. Bạn chọn một hoạt động đang làm hoặc sắp triển khai, trả lời tối đa 7 bước câu hỏi chọn nhanh để nhận báo cáo chia sẵn cho 3 đầu mối xử lý và tải PDF tại chỗ.',
    ),
    elClass('h3', 'editorial-h3', 'Cách đọc 6 kết quả trên báo cáo (không chấm điểm %)'),
    elClass(
      'p',
      'editorial-prose-sm',
      'Mỗi tiêu chí trả về đúng một trong 6 trạng thái bên dưới kèm căn cứ điều khoản. Công cụ không quy đổi thành điểm phần trăm hay gắn nhãn "Đã tuân thủ".',
    ),
    elClass('div', 'method-status-list', ...statusRows),
  )

  const partnerBay = elClass(
    'div',
    'editorial-bay is-tinted',
    elClass('h2', 'editorial-h2', 'Đơn vị xây dựng: Qoreveil × Luật Tân Sơn'),
    elClass(
      'p',
      'editorial-prose-sm',
      'Sản phẩm phi thương mại kết hợp giữa mô hình quy tắc kiểm chứng của Qoreveil và rà soát đối chiếu pháp lý của Công ty TNHH Luật Tân Sơn, nhằm giúp các đơn vị nhỏ tự rà sớm rủi ro trước khi làm việc sâu với tư vấn chuyên môn.',
    ),
    creditsList(true),
  )

  const secOverview = elClass(
    'section',
    'page-section',
    elClass('div', 'editorial-split', overviewBay, partnerBay),
  )
  secOverview.id = 'method-overview'

  // --- Layer 1, Block 2: 3 Plain-language Privacy Commitments ---
  const privacyPillars = elClass(
    'div',
    'privacy-pillars',
    elClass(
      'div',
      'privacy-pillar',
      el('h3', 'Không tài khoản, không gửi dữ liệu đi đâu'),
      el('p', 'Không yêu cầu đăng nhập, tên đơn vị hay dữ liệu khách hàng thật. Mọi câu trả lời và tệp PDF đều xử lý ngay trên trình duyệt của bạn.'),
    ),
    elClass(
      'div',
      'privacy-pillar',
      el('h3', 'Tự xóa sạch khi đóng trang'),
      el('p', `Không dùng cookie hay bộ nhớ lưu trữ ngầm. Đóng tab, tải lại trang hoặc chuyển sang rà soát việc khác sẽ xóa toàn bộ câu trả lời (phiên mở quá ${sessionMaxAgeMinutes} phút cũng tự đóng).`),
    ),
    elClass(
      'div',
      'privacy-pillar',
      el('h3', 'Phần bạn cần tự bảo quản'),
      el('p', 'Nút làm lại không xóa tệp PDF đã tải về máy tính hoặc bản đồng bộ trên thiết bị của bạn. Khi bạn tự bấm mở liên kết văn bản luật, website cơ quan xuất bản hoạt động theo chính sách riêng của họ.'),
    ),
  )

  const secPrivacy = elClass(
    'section',
    'page-section padded-section',
    elClass('h2', 'editorial-h2', 'Ba nguyên tắc giữ kín thông tin của bạn'),
    privacyPillars,
  )
  secPrivacy.id = 'method-privacy'

  // --- Layer 1, Block 3: Honest Usage Boundaries ---
  const secLimits = elClass(
    'section',
    'page-section padded-section',
    elClass('h2', 'editorial-h2', 'Ranh giới sử dụng báo cáo'),
    elClass(
      'ul',
      'editorial-list',
      el('li', 'Báo cáo phản ánh thông tin bạn tự khai tại thời điểm kiểm tra, giúp sắp xếp thứ tự đầu việc nội bộ trước khi triển khai hoặc mở rộng.'),
      el('li', 'Công cụ không quét phần mềm, không truy cập máy chủ hay đọc nội dung hợp đồng, chính sách bảo mật thực tế của đơn vị.'),
      el('li', 'Kết quả không phải chứng nhận đã tuân thủ và không thay thế tư vấn pháp lý chính thức khi cần thẩm định hồ sơ riêng.'),
    ),
  )
  secLimits.id = 'method-limits'

  // --- Layer 2: Collapsible Specialist Technical Verification Dossier ---
  const lifecycleBodyRows = buildLifecycleRows(isDraft).map(row => {
    const tdData = elClass('td', 'editorial-col-strong', row.data)
    tdData.dataset.label = 'Dữ liệu nào'
    const tdWhere = el('td', row.where)
    tdWhere.dataset.label = 'Xử lý ở đâu'
    const parts: (Node | string)[] = row.constraintParts.map(p => (typeof p === 'string' ? p : codeTag(p.code)))
    const tdConstraint = el('td', ...parts)
    tdConstraint.dataset.label = 'Ràng buộc & khi nào mất'
    return el('tr', tdData, tdWhere, tdConstraint)
  })

  const lifecycleTable = elClass(
    'table',
    'editorial-table',
    el('thead', el('tr', el('th', 'Dữ liệu nào'), el('th', 'Xử lý ở đâu'), el('th', 'Ràng buộc & khi nào mất'))),
    el('tbody', ...lifecycleBodyRows),
  )

  const drawerLifecycle = details(
    '1. Bảng vòng đời dữ liệu kỹ thuật & cách tự kiểm tra trên trình duyệt',
    elClass('div', 'editorial-table-wrap', lifecycleTable),
    elClass(
      'ul',
      'editorial-list audit-sublist',
      el('li', 'Kiểm tra mạng: mở ', codeTag('F12 -> Network'), ' khi trả lời và xuất PDF để xác nhận 0 yêu cầu gửi đáp án ra ngoài.'),
      el('li', 'Kiểm tra bộ nhớ: mở mục ', codeTag('Application / Storage'), ' để xác nhận cookie, Web Storage và IndexedDB đều trống.'),
      el('li', 'Chính sách trình duyệt: áp dụng ', codeTag("connect-src 'none'"), ', ', codeTag("form-action 'none'"), ', ', codeTag('Referrer-Policy: no-referrer'), ', ', codeTag('autocomplete="off"'), ' và xóa DOM khi ', codeTag('pagehide'), '.'),
      el('li', 'Khi báo lỗi, chỉ gửi mã tiêu chí và phiên bản (ví dụ ', codeTag(`XB01 · ${policy.release}`), '), tuyệt đối không gửi tệp PDF hoặc dữ liệu thật.'),
    ),
  )
  drawerLifecycle.id = 'audit-lifecycle'
  drawerLifecycle.className = 'audit-drawer'
  drawerLifecycle.open = openAudit

  const groupRows = THEOREM_GROUPS.map(g => {
    const tdRange = el('td', codeTag(g.range))
    tdRange.dataset.label = 'Nhóm'
    const tdTitle = el('td', el('strong', g.title))
    tdTitle.dataset.label = 'Phạm vi'
    const tdSum = el('td', g.summary)
    tdSum.dataset.label = 'Tính chất'
    return el('tr', tdRange, tdTitle, tdSum)
  })

  const groupTable = elClass(
    'table',
    'editorial-table',
    el('thead', el('tr', el('th', 'Nhóm'), el('th', 'Phạm vi kiểm chứng'), el('th', 'Nội dung tính chất'))),
    el('tbody', ...groupRows),
  )

  const detailRows = THEOREM_DETAILS.map(item => {
    const tdId = el('td', codeTag(item.id))
    tdId.dataset.label = 'Mã'
    const tdScope = el('td', item.scope)
    tdScope.dataset.label = 'Phạm vi'
    const tdStmt = el('td', item.statement)
    tdStmt.dataset.label = 'Phát biểu'
    return el('tr', tdId, tdScope, tdStmt)
  })

  const detailTable = elClass(
    'table',
    'editorial-table is-compact',
    el('thead', el('tr', el('th', 'Mã'), el('th', 'Phạm vi'), el('th', 'Phát biểu hình thức'))),
    el('tbody', ...detailRows),
  )

  const allTheoremsDetails = details(
    'Xem danh mục đầy đủ 18 định lý (L1–L18)',
    elClass('div', 'editorial-table-wrap', detailTable),
  )
  allTheoremsDetails.className = 'audit-nested-details'

  const drawerLean = details(
    '2. Kiểm chứng tính nhất quán quy tắc bằng Lean 4 (L1–L18)',
    elClass(
      'p',
      'editorial-prose-sm',
      'Tệp ',
      codeTag('policy/Proofs.lean'),
      ' chứng minh ',
      codeTag('L1–L7'),
      ', ',
      codeTag('L8'),
      ' (chiếu ',
      codeTag('full -> core'),
      ') và ',
      codeTag('L9–L18'),
      ' trên logic 3 giá trị Có / Không / Chưa rõ, bảo đảm các ngoại lệ giao nhau không tự mâu thuẫn.',
    ),
    elClass('div', 'editorial-table-wrap', groupTable),
    allTheoremsDetails,
    elClass(
      'ul',
      'editorial-list audit-sublist',
      el('li', 'Lean 4 chứng minh tính nhất quán của cây logic đã mã hóa, không thay thế việc rà soát câu chữ luật trong ', codeTag('data/legal-review.csv'), '.'),
      el('li', 'Phần trình bày giao diện, xuất PDF và đồng hồ thiết bị được kiểm tra bằng kiểm thử tự động độc lập.'),
    ),
  )
  drawerLean.id = 'audit-lean'
  drawerLean.className = 'audit-drawer'
  drawerLean.open = openAudit

  const ledgerRows = LEDGER_PARTITION.map(item => {
    const tdLabel = el('td', item.label)
    tdLabel.dataset.label = 'Trạng thái rà'
    const tdCount = elClass('td', 'editorial-col-num', el('strong', item.count))
    tdCount.dataset.label = 'Số lượng'
    const tdNote = el('td', item.note)
    tdNote.dataset.label = 'Ý nghĩa'
    return el('tr', tdLabel, tdCount, tdNote)
  })

  const ledgerApproved = reviewSummary.approvalStatus === 'approved'
  const tfLabel = el('td', el('strong', `Tổng cộng (${reviewSummary.approvalStatus})`))
  tfLabel.dataset.label = 'Tổng hợp'
  const tfCount = elClass(
    'td',
    'editorial-col-num',
    el('strong', ledgerApproved ? `${reviewSummary.totalRows} / ${reviewSummary.totalRows} đã approved` : `0 / ${reviewSummary.totalRows} đã ký`),
  )
  tfCount.dataset.label = 'Số lượng'
  const tfNote = el(
    'td',
    ledgerApproved
      ? `Đã chuyển ${reviewSummary.totalRows}/${reviewSummary.totalRows} dòng (80 + 16 + 21 + 1) sang approved ngày 15/12/2026; để trống reviewer và releaseSha256 chờ ký phát hành công khai.`
      : `Toàn bộ ${reviewSummary.totalRows}/${reviewSummary.totalRows} dòng giữ trạng thái chờ tới bước ký gắn SHA-256 phát hành.`,
  )
  tfNote.dataset.label = 'Ý nghĩa'

  const ledgerTable = elClass(
    'table',
    'editorial-table',
    el('thead', el('tr', el('th', 'Trạng thái trong sổ rà'), el('th', 'Số lượng'), el('th', 'Ghi chú kiểm chứng'))),
    el('tbody', ...ledgerRows),
    el('tfoot', elClass('tr', 'editorial-tfoot-row', tfLabel, tfCount, tfNote)),
  )

  const openScopeBtn = button('Mở danh mục văn bản luật tại Phạm vi', () => ctx.openPage('scope'))
  openScopeBtn.className = 'btn tr-scope-btn'

  const releaseStatusContent: Node | string = isPreview
    ? el('span', 'Bản nạp từ gói mẫu xem trước (', codeTag('preview=true'), '), chỉ chạy cục bộ trên máy thử.')
    : isDraft
      ? el('span', 'Bản nạp trực tiếp từ bảng xuất nội bộ (', codeTag(`build/${edition}`), ', ', codeTag(`state=${policy.state}`), '), bị chặn trên địa chỉ công khai tới khi hoàn tất ký duyệt phát hành.')
      : 'Bản đã phê duyệt pháp lý, khóa mã băm phát hành công khai.'

  const drawerRelease = details(
    `3. Thông tin phiên bản (${policy.release}), sổ rà ${reviewSummary.totalRows} dòng & quy trình thu hồi`,
    elClass(
      'dl',
      'editorial-dl audit-dl',
      dlRow(
        'Mã bản dựng',
        codeTag(policy.release),
        ' · ',
        codeTag(`schemaVersion=${policy.schemaVersion}`),
        ' · ',
        codeTag(`guidanceVersion=${guidance.guidanceVersion}`),
        ` · ${editionLabel} (${activeRuleIds.length} tiêu chí · ${activeQuestionIds.length} câu · ${activeSourceIds.length} nguồn).`,
      ),
      dlRow('Trạng thái phát hành', releaseStatusContent),
      dlRow(
        'Toàn vẹn SHA-256',
        'Khi mở trang, ',
        codeTag('gate.ts'),
        ' dùng Web Crypto tính lại ',
        codeTag('SHA-256'),
        ' trong bộ nhớ RAM và chặn khởi chạy nếu sai lệch (',
        codeTag('INTEGRITY_MISMATCH'),
        ').',
      ),
      dlRow(
        'Hiệu lực & cổng Z',
        `Cửa sổ [${validFromVn}, ${validUntilVn}) theo `,
        codeTag(policy.timezone),
        ` · Khóa nguồn Z (${scheduleZ.title}) trước mốc ${zCutoffVn} (`,
        codeTag(`enableZ=${String(scheduleZ.enableZ)}`),
        ', ',
        codeTag(`reconciledZ=${String(scheduleZ.reconciledZ)}`),
        '; tác động dự kiến: ',
        codeTag(scheduleZ.impactedRules.join(', ')),
        ').',
      ),
      dlRow(
        'Lịch sử 1.1 -> 1.3',
        'Bản 1.1 lập khung Phase 1; Bản 1.2 bổ sung CN10, CL05–CL07, AI08, AN05; Bản 1.3 bổ sung hộ kinh doanh, nhóm nhỏ (S03/S04, AN07) và giao diện phổ thông cho SME không có IT riêng.',
      ),
    ),
    elClass('h3', 'editorial-h3', `Sổ rà soát pháp lý (${reviewSummary.totalRows} dòng · ${reviewSummary.ledgerFile})`),
    elClass('div', 'editorial-table-wrap', ledgerTable),
    elClass('div', 'audit-crosslink', openScopeBtn),
    elClass('h3', 'editorial-h3', 'Quy trình dừng và thu hồi khẩn cấp'),
    elClass(
      'ol',
      'editorial-ol',
      el('li', 'Thay trang đầu bằng thông báo dừng cấp báo cáo ngay khi xác nhận sai sót làm lệch kết luận.'),
      el('li', 'Đánh dấu thu hồi (', codeTag("state='withdrawn'"), ') để cổng khởi chạy tự động chặn các bản bị ảnh hưởng.'),
      el('li', 'Công bố danh sách tiêu chí chịu tác động để người dùng tự rà soát lại trên bản đã duyệt.'),
    ),
  )
  drawerRelease.id = 'audit-release'
  drawerRelease.className = 'audit-drawer'
  drawerRelease.open = openAudit

  const secDossier = elClass(
    'section',
    'page-section padded-section is-audit-dossier',
    elClass('h2', 'editorial-h2', 'Hồ sơ kiểm chứng kỹ thuật & phiên bản'),
    elClass(
      'p',
      'editorial-prose-sm',
      `Phiên bản ${policy.release} (mốc ${asOfVn}). Dành cho bộ phận IT, an toàn thông tin hoặc pháp chế muốn đối chiếu chi tiết vòng đời dữ liệu, chứng minh Lean 4 và sổ rà soát.`,
    ),
    elClass('div', 'audit-drawers', drawerLifecycle, drawerLean, drawerRelease),
  )
  secDossier.id = 'audit-dossier'

  const primaryAction = ctx.inSession
    ? button('Quay lại khảo sát đang làm', ctx.returnToSurvey, 'primary')
    : button('Bắt đầu tự rà soát', ctx.goHome, 'primary')

  const ctaBar = elClass(
    'div',
    'page-cta-bar',
    primaryAction,
    button('Phạm vi & văn bản luật', () => ctx.openPage('scope')),
    button('Liên hệ & góp ý', () => ctx.openPage('contact')),
  )

  page.append(head, secOverview, secPrivacy, secLimits, secDossier, ctaBar)
  return page
}
