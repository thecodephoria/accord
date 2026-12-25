import phase1Data from '../../../data/phase1.json' with { type: 'json' }

export const SITE_URL = 'https://tuanthuso.qoreveil.com'
export const PUBLISHER_URL = 'https://qoreveil.com'
export const TAN_SON_TAX_ID = '0109413968'
export const OG_IMAGE_URL = `${SITE_URL}/og-image.png`

export type LawTopicKey =
  | 'luat-bao-ve-du-lieu-ca-nhan'
  | 'luat-du-lieu'
  | 'luat-tri-tue-nhan-tao'
  | 'luat-an-ninh-mang'

export type InfoRouteKey = 'scope' | 'privacy' | 'about' | 'contact'
export type SeoPageKey = 'home' | InfoRouteKey | LawTopicKey
export type RoutePathKey = SeoPageKey | 'transparency'

export interface SeoRouteMeta {
  key: SeoPageKey
  path: string
  title: string
  description: string
  h1: string
  lead: string
  bullets: readonly string[]
  breadcrumbLabel: string
}

export interface LawTopicMeta {
  key: LawTopicKey
  path: string
  lawCode: string
  shortTitle: string
  effectiveDate: string
  cardSummary: string
  sourceIds: readonly string[]
  ruleIds: readonly string[]
  highlights: readonly string[]
  note?: string
}

export interface HomeFaqItem {
  question: string
  answer: string
}

export const LAW_TOPIC_PAGES: readonly LawTopicKey[] = [
  'luat-bao-ve-du-lieu-ca-nhan',
  'luat-du-lieu',
  'luat-tri-tue-nhan-tao',
  'luat-an-ninh-mang',
]

export const LAW_TOPICS: Record<LawTopicKey, LawTopicMeta> = {
  'luat-bao-ve-du-lieu-ca-nhan': {
    key: 'luat-bao-ve-du-lieu-ca-nhan',
    path: '/luat-bao-ve-du-lieu-ca-nhan',
    lawCode: '91/2025/QH15',
    shortTitle: 'Bảo vệ dữ liệu cá nhân',
    effectiveDate: '01/01/2026',
    cardSummary: 'Hiệu lực 01/01/2026 · Dữ liệu cá nhân, nhạy cảm, hồ sơ DPIA/TIA, chuyển xuyên biên giới & cloud.',
    sourceIds: ['P', 'G', 'M'],
    ruleIds: [
      'SC01', 'DL07',
      'CN01', 'CN02', 'CN03', 'CN04', 'CN05', 'CN06', 'CN07', 'CN08', 'CN09', 'CN10',
      'HS01', 'HS02', 'HS03', 'HS04', 'HS05',
      'CL01', 'CL02', 'CL03', 'CL04', 'CL05', 'CL06', 'CL07',
      'AI01', 'AI02', 'AI08',
      'XB01',
    ],
    highlights: [
      'Xác định mục đích, căn cứ pháp lý, sự đồng ý và bảo vệ dữ liệu nhạy cảm (CN01–CN10).',
      'Đối chiếu hồ sơ đánh giá tác động xử lý (DPIA), chuyển dữ liệu xuyên biên giới (TIA) và đầu mối bảo vệ dữ liệu cá nhân (HS01–HS05, XB01).',
      'Rà soát yêu cầu mã hóa, phân quyền và điều khoản hợp đồng dịch vụ đám mây (CL01–CL07).',
      'Đọc kèm Điều 38 và Điều 39 của Luật 91/2025/QH15 về lựa chọn, loại trừ quy mô nhỏ và chuyển tiếp.',
    ],
  },
  'luat-du-lieu': {
    key: 'luat-du-lieu',
    path: '/luat-du-lieu',
    lawCode: '60/2024/QH15',
    shortTitle: 'Luật Dữ liệu',
    effectiveDate: '01/07/2025',
    cardSummary: 'Hiệu lực 01/07/2025 · Phân loại dữ liệu số, quản trị rủi ro và dữ liệu quan trọng, cốt lõi.',
    sourceIds: ['D', 'H', 'Q'],
    ruleIds: ['DL01', 'DL02', 'DL03', 'DL04', 'DL05', 'DL06', 'DL07'],
    highlights: [
      'Phân loại dữ liệu số, vận hành quy trình quản trị và tiếp nhận yêu cầu thu hồi, xóa, hủy dữ liệu (DL01–DL04).',
      'Đối chiếu danh mục dữ liệu quan trọng, dữ liệu cốt lõi theo Quyết định 20/2025/QĐ-TTg (DL05–DL07).',
      'Khi đọc Luật 60/2024/QH15, dùng bản hợp nhất 42/VBHN-VPQH cho phần sửa đổi bởi Luật 116/2025/QH15 từ 01/07/2026.',
    ],
    note: 'Luật An ninh dữ liệu 39/2026/QH16 (dự kiến hiệu lực 01/07/2027) đang ở trạng thái theo dõi và chưa tính vào kết quả hiện tại.',
  },
  'luat-tri-tue-nhan-tao': {
    key: 'luat-tri-tue-nhan-tao',
    path: '/luat-tri-tue-nhan-tao',
    lawCode: '134/2025/QH15',
    shortTitle: 'Trí tuệ nhân tạo (AI)',
    effectiveDate: '01/03/2026',
    cardSummary: 'Hiệu lực 01/03/2026 · Phân loại rủi ro hệ thống AI, thông báo và xử lý dữ liệu cá nhân bằng AI.',
    sourceIds: ['A', 'I', 'J'],
    ruleIds: ['AI01', 'AI02', 'AI08', 'AI03', 'AI04', 'AI05', 'AI06', 'AI07'],
    highlights: [
      'Xét nghĩa vụ khi AI xử lý dữ liệu cá nhân: đánh giá rủi ro, thông báo xử lý tự động và đánh giá tuân thủ hằng năm (AI01, AI02, AI08).',
      'Đối chiếu trách nhiệm phân loại, thông báo, phân loại lại hệ thống AI và danh mục AI rủi ro cao theo Luật 134/2025/QH15, Nghị định 142/2026/NĐ-CP và Quyết định 33/2026/QĐ-TTg (AI03–AI07).',
      'Công cụ không tự cấp mức rủi ro và không xét bản quyền mã nguồn hay dữ liệu huấn luyện của AI lập trình.',
    ],
    note: 'Bản Cơ bản (core) bao phủ nhóm AI xử lý dữ liệu cá nhân (AI01, AI02, AI08); bản Đầy đủ (full) bổ sung nhóm phân loại hệ thống AI (AI03–AI07).',
  },
  'luat-an-ninh-mang': {
    key: 'luat-an-ninh-mang',
    path: '/luat-an-ninh-mang',
    lawCode: '116/2025/QH15',
    shortTitle: 'An ninh mạng',
    effectiveDate: '01/07/2026',
    cardSummary: 'Hiệu lực 01/07/2026 · Lưu trữ tại Việt Nam, nhật ký điều tra, ứng cứu sự cố & cấp độ hệ thống.',
    sourceIds: ['N', 'K', 'R'],
    ruleIds: ['SC01', 'AN01', 'AN02', 'AN03', 'AN04', 'AN05', 'AN06', 'AN07', 'HT01', 'HT02', 'HT03'],
    highlights: [
      'Xét phương án ứng cứu khẩn cấp, cảnh báo người dùng và lưu trữ dữ liệu tại Việt Nam (SC01, AN01–AN04, AN06–AN07).',
      'Kiểm tra yêu cầu lưu nhật ký phục vụ điều tra, xử lý vi phạm theo Nghị định 333/2026/NĐ-CP (AN05).',
      'Đối chiếu nhân sự an ninh mạng và hồ sơ đề xuất cấp độ hệ thống thông tin theo Nghị định 331/2026/NĐ-CP (HT01–HT03).',
    ],
    note: 'Theo Điều 44–45 Luật 116/2025/QH15, không dùng mặc định hai luật cũ làm căn cứ hiện hành.',
  },
}

export interface TopicSourceFallback {
  title: string
  effectiveDate: string
  url: string
  note: string
}

export const TOPIC_SOURCE_FALLBACK: Record<string, TopicSourceFallback> = {
  A: {
    title: 'Luật Trí tuệ nhân tạo 134/2025/QH15',
    effectiveDate: '2026-03-01',
    url: 'https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/12/134-luat-qh.pdf',
    note: 'Nhánh P1 xét vai trò, phân loại, thông báo và chuyển tiếp. Không tự cấp mức rủi ro.',
  },
  I: {
    title: 'Nghị định 142/2026/NĐ-CP',
    effectiveDate: '2026-05-01',
    url: 'https://vanban.chinhphu.vn/?classid=0&docid=218029&pageid=27160',
    note: 'Phân loại, thông báo và rà soát khi thay đổi chức năng hệ thống AI.',
  },
  J: {
    title: 'Quyết định 33/2026/QĐ-TTg',
    effectiveDate: '2026-08-15',
    url: 'https://congbao.chinhphu.vn/van-ban/quyet-dinh-so-33-2026-qd-ttg-469951.htm',
    note: 'Đối chiếu mô tả từng mục, tiêu chí loại trừ, lộ trình và điều kiện chuyển tiếp.',
  },
}

export const HOME_FAQS: readonly HomeFaqItem[] = [
  {
    question: 'Tuân thủ số có miễn phí và bảo mật không?',
    answer:
      "Có. Công cụ miễn phí, không yêu cầu đăng nhập, 0 cookie, 0 localStorage và chạy với chính sách CSP connect-src 'none'. Câu trả lời cùng báo cáo PDF, Word, Markdown được xử lý ngay trên trình duyệt; phiên đang làm chỉ lưu tạm trong sessionStorage của riêng tab và tự xóa khi đóng tab hoặc sau 8 giờ.",
  },
  {
    question: 'Kết quả có phải chứng nhận hay tư vấn pháp lý không?',
    answer:
      'Không. Công cụ hỗ trợ tự rà soát nội bộ dựa trên thông tin tự khai và dẫn thẳng về điều khoản luật gốc. Kết quả không chấm điểm phần trăm tuân thủ, không cấp chứng nhận và không thay thế ý kiến tư vấn pháp lý của luật sư.',
  },
  {
    question: 'Ai nên sử dụng Tuân thủ số?',
    answer:
      'Hộ kinh doanh, doanh nghiệp nhỏ và vừa (SME), nhóm phát triển sản phẩm công nghệ/AI, doanh nghiệp lớn và cá nhân ngoài khu vực nhà nước đang hoạt động hoặc chuẩn bị ra mắt tại Việt Nam.',
  },
  {
    question: 'Luật An ninh dữ liệu 39/2026/QH16 đã tính vào kết quả chưa?',
    answer:
      'Chưa. Luật An ninh dữ liệu 39/2026/QH16 (dự kiến hiệu lực 01/07/2027) đang ở trạng thái theo dõi và chưa tính vào kết quả hiện hành. Hệ thống khóa mốc ngày đối chiếu và sẽ cập nhật khi có bản thay thế được phê duyệt.',
  },
]

export const SEO_ROUTES: Record<SeoPageKey, SeoRouteMeta> = {
  home: {
    key: 'home',
    path: '/',
    title: 'Tuân thủ số — Tự kiểm tra tuân thủ dữ liệu, AI & an ninh mạng',
    description:
      'Tự kiểm tra nghĩa vụ bảo vệ dữ liệu cá nhân (91/2025), Luật Dữ liệu (60/2024), AI (134/2025) & an ninh mạng (116/2025) trong 10 phút. Miễn phí, chạy tại máy.',
    h1: 'Tự kiểm tra nghĩa vụ pháp lý về dữ liệu trong 10 phút.',
    lead: 'Rà soát dữ liệu số, dữ liệu cá nhân, AI và an ninh mạng theo luật Việt Nam. Miễn phí, không đăng nhập, 100% chạy trên máy bạn.',
    bullets: [
      'Phù hợp hộ kinh doanh, SME, nhóm sản phẩm công nghệ/AI và doanh nghiệp lớn.',
      'Sàng lọc một lần cho toàn bộ hoạt động số, trả lời đúng chuyên đề áp dụng và nhận 3 việc ưu tiên kèm điều khoản luật.',
      'Xuất báo cáo PDF A4, Word hoặc Markdown ngay trên trình duyệt — tự xóa khi đóng tab.',
    ],
    breadcrumbLabel: 'Trang chủ',
  },
  scope: {
    key: 'scope',
    path: '/scope',
    title: 'Luật An ninh dữ liệu 39/2026/QH16 · Tuân thủ số',
    description:
      'Luật An ninh dữ liệu 39/2026/QH16 (dự kiến hiệu lực 01/07/2027), 14 văn bản luật đang áp dụng và cách đọc 6 trạng thái kết quả tự rà soát.',
    h1: 'Phạm vi & Pháp lý',
    lead: '14 văn bản luật đang áp dụng, 1 văn bản sắp có hiệu lực và cách đọc 6 trạng thái kết quả.',
    bullets: [
      'Đối chiếu các nhóm: dữ liệu cá nhân, dữ liệu số, an ninh mạng, trí tuệ nhân tạo và tra cứu xử phạt.',
      'Mỗi nghĩa vụ trả về 1 trong 6 trạng thái (GAP, REVIEW, UNKNOWN, OK, EXEMPT, NA) kèm điều khoản luật gốc.',
      'Không chấm điểm %, không cấp nhãn chứng nhận tuân thủ và không thay thế tư vấn pháp lý.',
    ],
    breadcrumbLabel: 'Phạm vi & Pháp lý',
  },
  privacy: {
    key: 'privacy',
    path: '/privacy',
    title: 'Quyền riêng tư — 100% chạy tại máy, không cookie · Tuân thủ số',
    description:
      'Câu trả lời và tệp PDF chỉ xử lý cục bộ trên thiết bị của bạn, không gửi về máy chủ. Không tài khoản, không cookie, không theo dõi.',
    h1: 'Quyền riêng tư',
    lead: 'Câu trả lời và tệp PDF chỉ xử lý trên thiết bị của bạn, không gửi về máy chủ.',
    bullets: [
      'Không tài khoản, không yêu cầu nhập tên công ty, mã số thuế hay dữ liệu khách hàng thật.',
      "Chính sách CSP connect-src 'none', 0 cookie, 0 localStorage, 0 IndexedDB; chỉ lưu tạm phiên trong sessionStorage của tab (không lưu mẫu T101/T01), tự xóa khi đóng tab hoặc sau 8 giờ.",
      'Báo cáo PDF, Word và Markdown được tạo trực tiếp trên trình duyệt của bạn.',
    ],
    breadcrumbLabel: 'Quyền riêng tư',
  },
  about: {
    key: 'about',
    path: '/about',
    title: 'Giới thiệu & Minh bạch — Qoreveil × Luật Tân Sơn · Tuân thủ số',
    description:
      'Công cụ cộng đồng miễn phí do Qoreveil và Công ty TNHH Luật Tân Sơn phát triển, minh bạch phương pháp đối chiếu và kiểm chứng logic Lean 4.',
    h1: 'Giới thiệu & Minh bạch',
    lead: 'Công cụ cộng đồng miễn phí do Qoreveil và Công ty TNHH Luật Tân Sơn phát triển, giúp hộ kinh doanh và doanh nghiệp hiểu rõ nghĩa vụ dữ liệu.',
    bullets: [
      'Miễn phí, độc lập, không quảng cáo và không nhận tài trợ từ nhà cung cấp hạ tầng hay AI.',
      'Mọi kết luận dẫn thẳng về điều khoản luật và câu đã chọn; khóa ngày đối chiếu rõ ràng.',
      'Cây quy tắc được kiểm chứng hình thức bằng Lean 4 (19 định lý L1–L19) và rà soát sổ 118 dòng.',
    ],
    breadcrumbLabel: 'Giới thiệu & Minh bạch',
  },
  contact: {
    key: 'contact',
    path: '/contact',
    title: 'Liên hệ & Góp ý — Qoreveil × Luật Tân Sơn · Tuân thủ số',
    description:
      'Gửi góp ý câu chữ, nội dung pháp lý hoặc báo lỗi kỹ thuật cho Tuân thủ số (Qoreveil × Luật Tân Sơn) qua email.',
    h1: 'Liên hệ & Góp ý',
    lead: 'Gửi góp ý câu chữ, nội dung pháp lý hoặc báo lỗi qua ứng dụng email trên máy bạn.',
    bullets: [
      'Hỗ trợ các chủ đề: góp ý nội dung pháp lý, báo lỗi kỹ thuật, đề xuất cải thiện câu hỏi hoặc hợp tác.',
      'Chỉ mô tả chung — không đính kèm PDF kết quả hay dữ liệu khách hàng thật của đơn vị.',
      'Mở ứng dụng email trực tiếp hoặc sao chép địa chỉ và mẫu thư; không gửi biểu mẫu qua máy chủ.',
    ],
    breadcrumbLabel: 'Liên hệ',
  },
  'luat-bao-ve-du-lieu-ca-nhan': {
    key: 'luat-bao-ve-du-lieu-ca-nhan',
    path: '/luat-bao-ve-du-lieu-ca-nhan',
    title: 'Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 · Tuân thủ số',
    description:
      'Tóm tắt Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 (hiệu lực 01/01/2026), NĐ 356/2025, NĐ 392/2026 và các nhóm nghĩa vụ DPIA/TIA. Tự rà soát miễn phí tại máy.',
    h1: 'Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15',
    lead: 'Tổng hợp văn bản hướng dẫn và các nghĩa vụ tự rà soát về dữ liệu cá nhân, nhạy cảm, hồ sơ DPIA/TIA, chuyển xuyên biên giới và dịch vụ đám mây.',
    bullets: LAW_TOPICS['luat-bao-ve-du-lieu-ca-nhan'].highlights,
    breadcrumbLabel: 'Bảo vệ dữ liệu cá nhân',
  },
  'luat-du-lieu': {
    key: 'luat-du-lieu',
    path: '/luat-du-lieu',
    title: 'Luật Dữ liệu 60/2024/QH15 · Tuân thủ số',
    description:
      'Tóm tắt Luật Dữ liệu 60/2024/QH15 (hiệu lực 01/07/2025), NĐ 165/2025, QĐ 20/2025 và 7 nghĩa vụ phân loại, quản trị, chuyển dữ liệu quan trọng, cốt lõi.',
    h1: 'Luật Dữ liệu 60/2024/QH15',
    lead: 'Tổng hợp văn bản hướng dẫn và 7 nghĩa vụ phân loại dữ liệu số, quản trị rủi ro và dữ liệu quan trọng, cốt lõi.',
    bullets: LAW_TOPICS['luat-du-lieu'].highlights,
    breadcrumbLabel: 'Luật Dữ liệu',
  },
  'luat-tri-tue-nhan-tao': {
    key: 'luat-tri-tue-nhan-tao',
    path: '/luat-tri-tue-nhan-tao',
    title: 'Luật Trí tuệ nhân tạo 134/2025/QH15 · Tuân thủ số',
    description:
      'Tổng quan Luật Trí tuệ nhân tạo 134/2025/QH15 (hiệu lực 01/03/2026), NĐ 142/2026, QĐ 33/2026 và nghĩa vụ AI xử lý dữ liệu cá nhân. Tự rà soát miễn phí.',
    h1: 'Luật Trí tuệ nhân tạo 134/2025/QH15',
    lead: 'Tổng hợp văn bản hướng dẫn và các nghĩa vụ rà soát khi sử dụng, phát triển hoặc cung cấp hệ thống AI.',
    bullets: LAW_TOPICS['luat-tri-tue-nhan-tao'].highlights,
    breadcrumbLabel: 'Trí tuệ nhân tạo (AI)',
  },
  'luat-an-ninh-mang': {
    key: 'luat-an-ninh-mang',
    path: '/luat-an-ninh-mang',
    title: 'Luật An ninh mạng 116/2025/QH15 · Tuân thủ số',
    description:
      'Tổng quan Luật An ninh mạng 116/2025/QH15 (hiệu lực 01/07/2026), NĐ 333/2026, NĐ 331/2026 về lưu trữ tại VN, nhật ký điều tra, ứng cứu sự cố & cấp độ hệ thống.',
    h1: 'Luật An ninh mạng 116/2025/QH15',
    lead: 'Tổng hợp văn bản hướng dẫn và các nghĩa vụ ứng cứu sự cố, lưu trữ tại Việt Nam, nhật ký điều tra và cấp độ hệ thống thông tin.',
    bullets: LAW_TOPICS['luat-an-ninh-mang'].highlights,
    breadcrumbLabel: 'An ninh mạng',
  },
}

export const INDEXABLE_INFO_PAGES: readonly InfoRouteKey[] = [
  'scope',
  'privacy',
  'about',
  'contact',
]

export const INDEXABLE_SUBPAGES: readonly Exclude<SeoPageKey, 'home'>[] = [
  ...INDEXABLE_INFO_PAGES,
  ...LAW_TOPIC_PAGES,
]

export const ALL_SEO_PAGES: readonly SeoPageKey[] = ['home', ...INDEXABLE_SUBPAGES]

export function isLawTopicKey(key: string): key is LawTopicKey {
  return (LAW_TOPIC_PAGES as readonly string[]).includes(key)
}

const PUBLISHER_NAME = 'Qoreveil × Công ty TNHH Luật Tân Sơn'
const WEBAPP_DESCRIPTION =
  'Công cụ tự kiểm tra nghĩa vụ pháp lý về dữ liệu số, dữ liệu cá nhân, AI và an ninh mạng theo pháp luật Việt Nam trong 10 phút. Miễn phí, 100% chạy cục bộ trên trình duyệt.'

export function canonicalUrlFor(key: SeoPageKey): string {
  const path = SEO_ROUTES[key].path
  return path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`
}

export function resolveRouteFromPath(pathname: string): RoutePathKey {
  const clean = pathname.replace(/\/+$/, '') || '/'
  if (clean === '/scope') return 'scope'
  if (clean === '/privacy') return 'privacy'
  if (clean === '/about') return 'about'
  if (clean === '/transparency') return 'transparency'
  if (clean === '/contact') return 'contact'
  for (const topic of LAW_TOPIC_PAGES) {
    if (clean === `/${topic}`) return topic
  }
  return 'home'
}

export function seoKeyFor(route: RoutePathKey): SeoPageKey {
  return route === 'transparency' ? 'about' : route
}

function buildBreadcrumbItems(key: SeoPageKey): Record<string, unknown>[] {
  const items: Record<string, unknown>[] = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Trang chủ',
      item: `${SITE_URL}/`,
    },
  ]
  if (key === 'home') return items
  if (isLawTopicKey(key)) {
    items.push(
      {
        '@type': 'ListItem',
        position: 2,
        name: SEO_ROUTES.scope.breadcrumbLabel,
        item: canonicalUrlFor('scope'),
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: SEO_ROUTES[key].breadcrumbLabel,
        item: canonicalUrlFor(key),
      },
    )
    return items
  }
  items.push({
    '@type': 'ListItem',
    position: 2,
    name: SEO_ROUTES[key].breadcrumbLabel,
    item: canonicalUrlFor(key),
  })
  return items
}

export function buildRouteJsonLd(key: SeoPageKey, asOf: string = phase1Data.asOf): Record<string, unknown> {
  const meta = SEO_ROUTES[key]
  const url = canonicalUrlFor(key)
  const orgId = `${SITE_URL}/#organization`
  const websiteId = `${SITE_URL}/#website`
  const appId = `${SITE_URL}/#app`
  const breadcrumbId = `${url}#breadcrumb`

  const organization: Record<string, unknown> = {
    '@type': 'Organization',
    '@id': orgId,
    name: PUBLISHER_NAME,
    url: PUBLISHER_URL,
    subOrganization: [
      {
        '@type': 'Organization',
        name: 'Qoreveil',
        url: PUBLISHER_URL,
      },
      {
        '@type': 'Organization',
        name: 'Công ty TNHH Luật Tân Sơn',
        taxID: TAN_SON_TAX_ID,
      },
    ],
  }

  const website: Record<string, unknown> = {
    '@type': 'WebSite',
    '@id': websiteId,
    url: `${SITE_URL}/`,
    name: 'Tuân thủ số',
    inLanguage: 'vi',
    publisher: { '@id': orgId },
  }

  const webApp: Record<string, unknown> = {
    '@type': 'WebApplication',
    '@id': appId,
    name: 'Tuân thủ số',
    url: `${SITE_URL}/`,
    alternateName: 'Qoreveil × Luật Tân Sơn',
    description: WEBAPP_DESCRIPTION,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    inLanguage: 'vi',
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'VND',
    },
    publisher: { '@id': orgId },
  }

  const breadcrumb: Record<string, unknown> = {
    '@type': 'BreadcrumbList',
    '@id': breadcrumbId,
    itemListElement: buildBreadcrumbItems(key),
  }

  const webPage: Record<string, unknown> = {
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: meta.title,
    description: meta.description,
    inLanguage: 'vi',
    isPartOf: { '@id': websiteId },
    about: { '@id': appId },
    breadcrumb: { '@id': breadcrumbId },
    publisher: { '@id': orgId },
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: OG_IMAGE_URL,
    },
    ...(asOf ? { dateModified: asOf } : {}),
  }

  if (isLawTopicKey(key)) {
    const topic = LAW_TOPICS[key]
    const [d, m, y] = topic.effectiveDate.split('/')
    const legislationDate = y && m && d ? `${y}-${m}-${d}` : undefined
    webPage.mainEntity = {
      '@type': 'Legislation',
      name: meta.h1,
      legislationIdentifier: topic.lawCode,
      ...(legislationDate ? { legislationDate } : {}),
      inLanguage: 'vi',
      legislationJurisdiction: {
        '@type': 'Country',
        name: 'Việt Nam',
      },
    }
  }

  const graph: Record<string, unknown>[] = [organization, website, webApp, breadcrumb, webPage]

  if (key === 'home') {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${SITE_URL}/#faq`,
      url: `${SITE_URL}/`,
      inLanguage: 'vi',
      isPartOf: { '@id': websiteId },
      mainEntity: HOME_FAQS.map(item => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    })
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  }
}

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value, null, 2).replace(/</g, '\\u003c')
}

export function renderJsonLdScript(key: SeoPageKey, asOf?: string): string {
  return `<script type="application/ld+json">\n${serializeJsonLd(buildRouteJsonLd(key, asOf))}\n  </script>`
}

export function renderSitemapXml(lastmod: string): string {
  const entries = ALL_SEO_PAGES.map(key => {
    const url = canonicalUrlFor(key)
    return [
      '  <url>',
      `    <loc>${url}</loc>`,
      `    <lastmod>${lastmod}</lastmod>`,
      '  </url>',
    ].join('\n')
  }).join('\n')
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    entries,
    '</urlset>',
    '',
  ].join('\n')
}

export function syncDocumentSeo(route: RoutePathKey): void {
  if (typeof document === 'undefined') return
  const meta = SEO_ROUTES[seoKeyFor(route)]
  const url = canonicalUrlFor(meta.key)
  document.title = meta.title
  document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description)
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', url)
  document.querySelector('meta[property="og:url"]')?.setAttribute('content', url)
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', meta.title)
  document.querySelector('meta[property="og:description"]')?.setAttribute('content', meta.description)
  document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', meta.title)
  document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', meta.description)
  const jsonLd = document.querySelector('script[type="application/ld+json"]')
  if (jsonLd) jsonLd.textContent = serializeJsonLd(buildRouteJsonLd(meta.key))
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function escapeAttr(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export function renderStaticMainHtml(key: SeoPageKey): string {
  const meta = SEO_ROUTES[key]
  const items = meta.bullets.map(item => `        <li>${escapeHtml(item)}</li>`).join('\n')
  return [
    `<article class="seo-static-fallback">`,
    `        <header class="page-hero${key === 'home' ? ' is-display' : ''}">`,
    `          <div class="page-hero-main">`,
    `            <h1 class="page-h1${key === 'home' ? ' is-display' : ''}">${escapeHtml(meta.h1)}</h1>`,
    `            <p class="page-lead${key === 'home' ? ' is-display' : ''}">${escapeHtml(meta.lead)}</p>`,
    `          </div>`,
    `        </header>`,
    `        <ul class="info-list">`,
    items,
    `        </ul>`,
    `        <p class="boot-status" role="status" aria-live="polite"><span class="boot-spinner" aria-hidden="true"></span><span>Đang chuẩn bị bảng đánh giá…</span></p>`,
    `      </article>`,
  ].join('\n')
}
