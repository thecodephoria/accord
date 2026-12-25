import phase1Data from '../../../data/phase1.json' with { type: 'json' }
import { CONTACT_CONFIG } from './contact-config'
import { GLOSSARY_TERMS } from './glossary-data'

export const SITE_URL = CONTACT_CONFIG.siteUrl
export const PUBLISHER_URL = CONTACT_CONFIG.partners.qoreveilUrl
export const TAN_SON_TAX_ID = CONTACT_CONFIG.partners.tanSonTaxId
export const OG_IMAGE_URL = `${SITE_URL}/og-image.png`
export const LOGO_URL = `${SITE_URL}/favicon.svg`

export type LawTopicKey =
  | 'luat-bao-ve-du-lieu-ca-nhan'
  | 'luat-du-lieu'
  | 'luat-tri-tue-nhan-tao'
  | 'luat-an-ninh-mang'

export type InfoRouteKey = 'scope' | 'privacy' | 'about' | 'contact'
export type GlossaryRouteKey = 'thuat-ngu'
export type SeoPageKey = 'home' | InfoRouteKey | GlossaryRouteKey | LawTopicKey
export type RoutePathKey = SeoPageKey | 'transparency'
export type ResolvedRoute = RoutePathKey | 'not-found'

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

export interface ImplementingActMeta {
  name: string
  identifier: string
  date: string
  url: string
}

export interface LawTopicMeta {
  key: LawTopicKey
  path: string
  lawCode: string
  shortTitle: string
  effectiveDate: string
  cardSummary: string
  tldr: string
  primaryUrl: string
  implementingActs: readonly ImplementingActMeta[]
  sourceIds: readonly string[]
  ruleIds: readonly string[]
  highlights: readonly string[]
  faqs: readonly HomeFaqItem[]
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
    tldr: 'Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 có hiệu lực từ 01/01/2026, hướng dẫn bởi Nghị định 356/2025/NĐ-CP và Nghị định 392/2026/NĐ-CP. Văn bản điều chỉnh việc thu thập, bảo vệ dữ liệu nhạy cảm, dịch vụ đám mây, hồ sơ đánh giá tác động xử lý (DPIA) và chuyển xuyên biên giới (TIA). Miễn trừ quy mô nhỏ Điều 38 không miễn nghĩa vụ chuyển ra nước ngoài (XB01).',
    primaryUrl: 'https://congbao.chinhphu.vn/tai-ve-van-ban-so-91-2025-qh15-45578-57730?format=pdf',
    implementingActs: [
      {
        name: 'Nghị định 356/2025/NĐ-CP',
        identifier: '356/2025/NĐ-CP',
        date: '2026-01-01',
        url: 'https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/01/356-nd.signed.pdf',
      },
      {
        name: 'Nghị định 392/2026/NĐ-CP',
        identifier: '392/2026/NĐ-CP',
        date: '2026-11-15',
        url: 'https://congbaocdn.chinhphu.vn/180507251028987904/2026/10/30/470847-1793260356_v1_1793322377_signed.pdf',
      },
    ],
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
    faqs: [
      {
        question: 'Hộ kinh doanh và doanh nghiệp nhỏ được miễn nghĩa vụ nào theo Điều 38 Luật 91/2025/QH15?',
        answer:
          'Theo Điều 38 Luật 91/2025/QH15 và Điều 41 Nghị định 356/2025/NĐ-CP, hộ kinh doanh, doanh nghiệp siêu nhỏ, nhỏ và khởi nghiệp có thể hưởng miễn có điều kiện nghĩa vụ lập hồ sơ đánh giá tác động xử lý (DPIA) và chỉ định nhân sự phụ trách. Quyền miễn trừ này mất hiệu lực ngay khi trực tiếp xử lý dữ liệu cá nhân nhạy cảm, chạm mốc 100.000 người hoặc kinh doanh dịch vụ xử lý dữ liệu; và không miễn hồ sơ chuyển dữ liệu ra nước ngoài (XB01).',
      },
      {
        question: 'Hồ sơ đã nộp theo Nghị định 13/2023/NĐ-CP trước 01/01/2026 có phải làm lại ngay không?',
        answer:
          'Theo Điều 39 Luật 91/2025/QH15, hồ sơ đánh giá tác động đã được cơ quan có thẩm quyền tiếp nhận trước mốc 01/01/2026 có thể tiếp tục sử dụng theo cơ chế chuyển tiếp nếu vẫn bao phủ đúng hoạt động xử lý thực tế. Khi có thay đổi về luồng dữ liệu, mục đích hoặc bên nhận, đơn vị cần rà soát và cập nhật hồ sơ.',
      },
      {
        question: 'Dùng cloud hoặc BaaS đặt máy chủ ngoài Việt Nam có phải lập hồ sơ chuyển dữ liệu xuyên biên giới (XB01) không?',
        answer:
          'Có. Theo Điều 20 Luật 91/2025/QH15 và Điều 17–18 Nghị định 356/2025/NĐ-CP, việc lưu trữ dữ liệu cá nhân công dân Việt Nam trên máy chủ/BaaS ngoài Việt Nam hoặc gửi qua API nước ngoài thuộc diện chuyển dữ liệu xuyên biên giới (XB01). Chỉ được miễn nếu rơi đúng ngoại lệ tại khoản 6 Điều 20 Luật 91 và khoản 3 Điều 17 Nghị định 356 (như lưu trữ đám mây hồ sơ người lao động có quan hệ lao động tại điểm b).',
      },
    ],
  },
  'luat-du-lieu': {
    key: 'luat-du-lieu',
    path: '/luat-du-lieu',
    lawCode: '60/2024/QH15',
    shortTitle: 'Luật Dữ liệu',
    effectiveDate: '01/07/2025',
    cardSummary: 'Hiệu lực 01/07/2025 · Phân loại dữ liệu số, quản trị rủi ro và dữ liệu quan trọng, cốt lõi.',
    tldr: 'Luật Dữ liệu 60/2024/QH15 có hiệu lực từ 01/07/2025 (đọc kèm bản hợp nhất 42/VBHN-VPQH từ 01/07/2026), cùng Nghị định 165/2025/NĐ-CP và Quyết định 20/2025/QĐ-TTg. Luật quy định phân loại dữ liệu số, trách nhiệm chủ sở hữu và chủ quản dữ liệu, quản trị rủi ro và kiểm soát dữ liệu quan trọng, dữ liệu cốt lõi.',
    primaryUrl: 'https://congbao.cdnchinhphu.vn/180507251028987904/2026/4/1/469127-1774920126_v1_1775005605_signed.pdf',
    implementingActs: [
      {
        name: 'Nghị định 165/2025/NĐ-CP',
        identifier: '165/2025/NĐ-CP',
        date: '2025-07-01',
        url: 'https://congbao.chinhphu.vn/tai-ve-van-ban-so-165-2025-nd-cp-45395-57375',
      },
      {
        name: 'Quyết định 20/2025/QĐ-TTg',
        identifier: '20/2025/QĐ-TTg',
        date: '2025-07-01',
        url: 'https://congbao.chinhphu.vn/tai-ve-van-ban-so-20-2025-qd-ttg-45396-57377?format=pdf',
      },
    ],
    sourceIds: ['D', 'H', 'Q'],
    ruleIds: ['DL01', 'DL02', 'DL03', 'DL04', 'DL05', 'DL06', 'DL07'],
    highlights: [
      'Phân loại dữ liệu số, vận hành quy trình quản trị và tiếp nhận yêu cầu thu hồi, xóa, hủy dữ liệu (DL01–DL04).',
      'Đối chiếu danh mục dữ liệu quan trọng, dữ liệu cốt lõi theo Quyết định 20/2025/QĐ-TTg (DL05–DL07).',
      'Khi đọc Luật 60/2024/QH15, dùng bản hợp nhất 42/VBHN-VPQH cho phần sửa đổi bởi Luật 116/2025/QH15 từ 01/07/2026.',
    ],
    faqs: [
      {
        question: 'Dữ liệu cốt lõi và dữ liệu quan trọng khác gì dữ liệu cá nhân nhạy cảm?',
        answer:
          'Dữ liệu cốt lõi và dữ liệu quan trọng là nhóm dữ liệu số theo Danh mục tại Quyết định 20/2025/QĐ-TTg có tác động tới quốc phòng, an ninh, đối ngoại, kinh tế vĩ mô hoặc lợi ích công cộng (nếu thuộc cả hai nhóm thì xếp vào dữ liệu cốt lõi). Nhóm này tách biệt với dữ liệu cá nhân nhạy cảm điều chỉnh bởi Luật 91/2025/QH15 và Nghị định 356/2025/NĐ-CP.',
      },
      {
        question: 'Chủ sở hữu dữ liệu và chủ quản dữ liệu theo Luật 60/2024/QH15 khác nhau thế nào?',
        answer:
          'Theo khoản 13–14 Điều 3 Luật 60/2024/QH15, chủ sở hữu dữ liệu là tổ chức, cá nhân có quyền quyết định đối với dữ liệu của mình; còn chủ quản dữ liệu là bên xây dựng, vận hành, quản lý, khai thác dữ liệu theo yêu cầu của chủ sở hữu. Cần phân biệt với khái niệm chủ quản hệ thống tại Nghị định 331/2026/NĐ-CP.',
      },
      {
        question: 'Luật An ninh dữ liệu 39/2026/QH16 đã tính vào nhóm Luật Dữ liệu chưa?',
        answer:
          'Chưa. Luật An ninh dữ liệu 39/2026/QH16 (dự kiến hiệu lực 01/07/2027) đang ở trạng thái theo dõi và chưa tính vào kết quả đối chiếu hiện hành. Hệ thống sẽ cập nhật khi có bản thay thế được phê duyệt trước mốc hiệu lực.',
      },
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
    tldr: 'Luật Trí tuệ nhân tạo 134/2025/QH15 có hiệu lực từ 01/03/2026, hướng dẫn bởi Nghị định 142/2026/NĐ-CP và Quyết định 33/2026/QĐ-TTg. Doanh nghiệp cần tách bạch nghĩa vụ khi AI xử lý dữ liệu cá nhân (Điều 10 Nghị định 356/2025/NĐ-CP) với nghĩa vụ tự phân loại rủi ro, thông báo và rà soát danh mục AI rủi ro cao theo Luật 134.',
    primaryUrl: 'https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/12/134-luat-qh.pdf',
    implementingActs: [
      {
        name: 'Nghị định 142/2026/NĐ-CP',
        identifier: '142/2026/NĐ-CP',
        date: '2026-05-01',
        url: 'https://vanban.chinhphu.vn/?classid=0&docid=218029&pageid=27160',
      },
      {
        name: 'Quyết định 33/2026/QĐ-TTg',
        identifier: '33/2026/QĐ-TTg',
        date: '2026-08-15',
        url: 'https://congbao.chinhphu.vn/van-ban/quyet-dinh-so-33-2026-qd-ttg-469951.htm',
      },
    ],
    sourceIds: ['A', 'I', 'J'],
    ruleIds: ['AI01', 'AI02', 'AI08', 'AI03', 'AI04', 'AI05', 'AI06', 'AI07'],
    highlights: [
      'Xét nghĩa vụ khi AI xử lý dữ liệu cá nhân: đánh giá rủi ro, thông báo xử lý tự động và đánh giá tuân thủ hằng năm (AI01, AI02, AI08).',
      'Đối chiếu trách nhiệm phân loại, thông báo, phân loại lại hệ thống AI và danh mục AI rủi ro cao theo Luật 134/2025/QH15, Nghị định 142/2026/NĐ-CP và Quyết định 33/2026/QĐ-TTg (AI03–AI07).',
      'Công cụ không tự cấp mức rủi ro và không xét bản quyền mã nguồn hay dữ liệu huấn luyện của AI lập trình.',
    ],
    faqs: [
      {
        question: 'Nghĩa vụ AI xử lý dữ liệu cá nhân khác gì với phân loại rủi ro hệ thống AI?',
        answer:
          'Nhóm AI xử lý dữ liệu cá nhân (AI01, AI02, AI08 theo Điều 10 Nghị định 356/2025/NĐ-CP) yêu cầu đánh giá rủi ro, thông báo xử lý tự động và đánh giá tuân thủ hằng năm. Trong khi đó, nhóm phân loại hệ thống AI (AI03–AI07 theo Luật 134/2025/QH15, Điều 9 và Điều 12 Nghị định 142/2026/NĐ-CP, Phụ lục Quyết định 33/2026/QĐ-TTg) xét vai trò cung cấp, tự phân loại mức rủi ro và thông báo hệ thống AI.',
      },
      {
        question: 'Chỉ dùng công cụ AI để viết mã nguồn (vibe coding) trên dữ liệu giả có kích hoạt nghĩa vụ AI không?',
        answer:
          'Không. Dùng AI lập trình trên dữ liệu giả lập không kích hoạt nghĩa vụ AI trong công cụ tự rà soát. Nghĩa vụ chỉ phát sinh khi sản phẩm thực tế xử lý dữ liệu người dùng thật qua hệ thống AI hoặc cung cấp hệ thống AI thuộc phạm vi điều chỉnh; công cụ cũng không xét bản quyền mã nguồn hay dữ liệu huấn luyện.',
      },
      {
        question: 'Sản phẩm chỉ gọi API LLM bên thứ ba có cần rà soát theo Luật 134/2025/QH15 không?',
        answer:
          'Có. Theo khoản 3 và khoản 7 Điều 12 Nghị định 142/2026/NĐ-CP, đơn vị đóng gói sản phẩm tích hợp API AI bên thứ ba vẫn cần rà vai trò cung cấp, tiêu chí phân loại mức rủi ro, cũng như nghĩa vụ chuyển dữ liệu cá nhân xuyên biên giới nếu máy chủ API đặt ngoài Việt Nam.',
      },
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
    tldr: 'Luật An ninh mạng 116/2025/QH15 có hiệu lực từ 01/07/2026, hướng dẫn bởi Nghị định 333/2026/NĐ-CP và Nghị định 331/2026/NĐ-CP. Văn bản quy định ứng cứu sự cố, lưu trữ dữ liệu tại Việt Nam, lưu nhật ký phục vụ điều tra tối thiểu 12 tháng (AN05) và hồ sơ cấp độ hệ thống thông tin (HT01–HT03).',
    primaryUrl: 'https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/01/luat116-2025.pdf',
    implementingActs: [
      {
        name: 'Nghị định 333/2026/NĐ-CP',
        identifier: '333/2026/NĐ-CP',
        date: '2026-08-19',
        url: 'https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-333-2026-nd-cp-470335.htm',
      },
      {
        name: 'Nghị định 331/2026/NĐ-CP',
        identifier: '331/2026/NĐ-CP',
        date: '2026-08-19',
        url: 'https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-331-2026-nd-cp-470334.htm',
      },
    ],
    sourceIds: ['N', 'K', 'R'],
    ruleIds: ['SC01', 'AN01', 'AN02', 'AN03', 'AN04', 'AN05', 'AN06', 'AN07', 'HT01', 'HT02', 'HT03'],
    highlights: [
      'Xét phương án ứng cứu khẩn cấp, cảnh báo người dùng và lưu trữ dữ liệu tại Việt Nam (SC01, AN01–AN04, AN06–AN07).',
      'Kiểm tra yêu cầu lưu nhật ký phục vụ điều tra, xử lý vi phạm theo Nghị định 333/2026/NĐ-CP (AN05).',
      'Đối chiếu nhân sự an ninh mạng và hồ sơ đề xuất cấp độ hệ thống thông tin theo Nghị định 331/2026/NĐ-CP (HT01–HT03).',
    ],
    faqs: [
      {
        question: 'Yêu cầu lưu nhật ký tối thiểu 12 tháng (AN05) có áp dụng cho mọi log kỹ thuật không?',
        answer:
          'Không. Điểm b khoản 2 Điều 25 Luật An ninh mạng 116/2025/QH15 và Điều 20 Nghị định 333/2026/NĐ-CP yêu cầu lưu tối thiểu 12 tháng đối với nhật ký hệ thống phục vụ xác minh, điều tra vi phạm an ninh mạng, không áp chung một kỳ lưu cho mọi log gỡ lỗi hay log vận hành thông thường.',
      },
      {
        question: 'Khi nào phải lập hồ sơ đề xuất cấp độ hệ thống thông tin (HT01–HT03)?',
        answer:
          'Nghĩa vụ áp dụng cho hệ thống thông tin đặt tại Việt Nam thuộc phạm vi Nghị định 331/2026/NĐ-CP, phân loại từ cấp độ 1 đến cấp độ 5 để bố trí nhân sự và biện pháp bảo vệ an ninh mạng tương ứng. Với hệ thống đã đầu tư trước mốc hiệu lực, cần đối chiếu thêm điều khoản chuyển tiếp.',
      },
      {
        question: 'Luật An ninh mạng 116/2025/QH15 thay đổi căn cứ pháp lý cũ như thế nào?',
        answer:
          'Theo Điều 44–45 Luật 116/2025/QH15, từ 01/07/2026 doanh nghiệp đối chiếu trực tiếp Luật 116/2025/QH15 cùng Nghị định 333/2026/NĐ-CP và Nghị định 331/2026/NĐ-CP, không dùng mặc định hai luật cũ làm căn cứ hiện hành.',
      },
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
  'thuat-ngu': {
    key: 'thuat-ngu',
    path: '/thuat-ngu',
    title: 'Thuật ngữ pháp lý dữ liệu, AI & an ninh mạng · Tuân thủ số',
    description:
      'Giải thích 53 thuật ngữ pháp lý về bảo vệ dữ liệu cá nhân (91/2025), Luật Dữ liệu (60/2024), AI (134/2025) và an ninh mạng (116/2025) kèm điều khoản gốc.',
    h1: 'Thuật ngữ pháp lý dữ liệu, AI & an ninh mạng',
    lead: 'Giải thích ngắn gọn các khái niệm, điều khoản và thuật ngữ kỹ thuật dùng trong quy trình tự rà soát, dẫn thẳng về văn bản gốc.',
    bullets: [
      'Bao gồm các khái niệm cốt lõi như dữ liệu cá nhân nhạy cảm, miễn trừ Điều 38, hồ sơ DPIA/TIA, dữ liệu cốt lõi, nhật ký điều tra 12 tháng và phân loại rủi ro AI.',
      'Mỗi thuật ngữ đi kèm điều khoản dẫn chiếu theo 14 văn bản pháp luật Việt Nam hiện hành.',
      'Hỗ trợ tìm nhanh ngay trên trình duyệt, không gửi truy vấn tìm kiếm về máy chủ.',
    ],
    breadcrumbLabel: 'Thuật ngữ',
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
  'thuat-ngu',
  ...LAW_TOPIC_PAGES,
]

export const ALL_SEO_PAGES: readonly SeoPageKey[] = ['home', ...INDEXABLE_SUBPAGES]

export function isLawTopicKey(key: string): key is LawTopicKey {
  return (LAW_TOPIC_PAGES as readonly string[]).includes(key)
}

export function webPageTypeFor(key: SeoPageKey): 'AboutPage' | 'ContactPage' | 'CollectionPage' | 'WebPage' {
  if (key === 'about') return 'AboutPage'
  if (key === 'contact') return 'ContactPage'
  if (key === 'scope' || key === 'thuat-ngu') return 'CollectionPage'
  return 'WebPage'
}

const PUBLISHER_NAME = `${CONTACT_CONFIG.partners.qoreveilName} × ${CONTACT_CONFIG.partners.tanSonName}`
const WEBAPP_DESCRIPTION =
  'Công cụ tự kiểm tra nghĩa vụ pháp lý về dữ liệu số, dữ liệu cá nhân, AI và an ninh mạng theo pháp luật Việt Nam trong 10 phút. Miễn phí, 100% chạy cục bộ trên trình duyệt.'
const WEBAPP_FEATURES = [
  'Tự rà soát 14 văn bản pháp luật Việt Nam về dữ liệu số, dữ liệu cá nhân, AI và an ninh mạng',
  "Chạy 100% cục bộ trên trình duyệt với CSP connect-src 'none', không đăng nhập, 0 cookie, 0 localStorage",
  'Trả về 6 trạng thái kết quả (GAP, REVIEW, UNKNOWN, OK, EXEMPT, NA) kèm điều khoản luật gốc',
  'Xuất báo cáo PDF A4, Word (.docx) và Markdown (.md) ngay trên thiết bị',
] as const
const WEBAPP_AUDIENCE =
  'Hộ kinh doanh, doanh nghiệp nhỏ và vừa (SME), nhóm phát triển sản phẩm công nghệ/AI, doanh nghiệp lớn và cá nhân tại Việt Nam'
const LEGISLATURE_VN = {
  '@type': 'GovernmentOrganization',
  name: 'Quốc hội nước Cộng hòa xã hội chủ nghĩa Việt Nam',
} as const

export function canonicalUrlFor(key: SeoPageKey): string {
  const path = SEO_ROUTES[key].path
  return path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`
}

export function resolveRouteFromPath(pathname: string): ResolvedRoute {
  const clean = pathname.replace(/\/+$/, '') || '/'
  if (clean === '/' || clean === '/index.html') return 'home'
  if (clean === '/scope') return 'scope'
  if (clean === '/privacy') return 'privacy'
  if (clean === '/about') return 'about'
  if (clean === '/transparency') return 'transparency'
  if (clean === '/contact') return 'contact'
  if (clean === '/thuat-ngu') return 'thuat-ngu'
  for (const topic of LAW_TOPIC_PAGES) {
    if (clean === `/${topic}`) return topic
  }
  return 'not-found'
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
  if (isLawTopicKey(key) || key === 'thuat-ngu') {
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

export function buildRouteJsonLd(
  key: SeoPageKey,
  asOf: string = phase1Data.asOf,
  release: string = phase1Data.release,
): Record<string, unknown> {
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
    logo: {
      '@type': 'ImageObject',
      url: LOGO_URL,
    },
    sameAs: [
      CONTACT_CONFIG.repoUrl,
      CONTACT_CONFIG.partners.qoreveilUrl,
      CONTACT_CONFIG.partners.tanSonUrl,
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      email: CONTACT_CONFIG.email,
      contactType: 'customer support',
      availableLanguage: 'vi',
      url: canonicalUrlFor('contact'),
    },
    subOrganization: [
      {
        '@type': 'Organization',
        name: CONTACT_CONFIG.partners.qoreveilName,
        url: CONTACT_CONFIG.partners.qoreveilUrl,
      },
      {
        '@type': 'Organization',
        name: CONTACT_CONFIG.partners.tanSonName,
        url: CONTACT_CONFIG.partners.tanSonUrl,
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
    ...(release ? { softwareVersion: release } : {}),
    featureList: [...WEBAPP_FEATURES],
    audience: {
      '@type': 'Audience',
      audienceType: WEBAPP_AUDIENCE,
    },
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
    '@type': webPageTypeFor(key),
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
      url: topic.primaryUrl,
      sameAs: topic.primaryUrl,
      legislationPassedBy: LEGISLATURE_VN,
      legislationJurisdiction: {
        '@type': 'Country',
        name: 'Việt Nam',
      },
      hasPart: topic.implementingActs.map(act => ({
        '@type': 'Legislation',
        name: act.name,
        legislationIdentifier: act.identifier,
        legislationDate: act.date,
        inLanguage: 'vi',
        url: act.url,
      })),
    }
  } else if (key === 'thuat-ngu') {
    webPage.mainEntity = {
      '@type': 'DefinedTermSet',
      '@id': `${url}#terms`,
      name: meta.h1,
      description: meta.description,
      inLanguage: 'vi',
      url,
      hasDefinedTerm: GLOSSARY_TERMS.map(entry => ({
        '@type': 'DefinedTerm',
        '@id': `${url}#term-${entry.id}`,
        name: entry.title ?? entry.term,
        description: entry.summary,
        inDefinedTermSet: `${url}#terms`,
      })),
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
  } else if (isLawTopicKey(key)) {
    const topic = LAW_TOPICS[key]
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      url,
      inLanguage: 'vi',
      isPartOf: { '@id': websiteId },
      mainEntity: topic.faqs.map(item => ({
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

export function renderJsonLdScript(key: SeoPageKey, asOf?: string, release?: string): string {
  return `<script type="application/ld+json">\n${serializeJsonLd(buildRouteJsonLd(key, asOf, release))}\n  </script>`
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

export function syncDocumentSeo(route: RoutePathKey, asOf?: string, release?: string): void {
  if (typeof document === 'undefined') return
  const meta = SEO_ROUTES[seoKeyFor(route)]
  const url = canonicalUrlFor(meta.key)
  document.title = meta.title
  document.querySelector('meta[name="robots"]')?.remove()
  document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description)
  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!canonical) {
    canonical = document.createElement('link')
    canonical.rel = 'canonical'
    document.head.append(canonical)
  }
  canonical.setAttribute('href', url)
  let ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]')
  if (!ogUrl) {
    ogUrl = document.createElement('meta')
    ogUrl.setAttribute('property', 'og:url')
    document.head.append(ogUrl)
  }
  ogUrl.setAttribute('content', url)
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', meta.title)
  document.querySelector('meta[property="og:description"]')?.setAttribute('content', meta.description)
  document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', meta.title)
  document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', meta.description)
  let jsonLd = document.querySelector<HTMLScriptElement>('script[type="application/ld+json"]')
  if (!jsonLd) {
    jsonLd = document.createElement('script')
    jsonLd.type = 'application/ld+json'
    document.head.append(jsonLd)
  }
  jsonLd.textContent = serializeJsonLd(buildRouteJsonLd(meta.key, asOf, release))
}

export function syncNotFoundSeo(): void {
  if (typeof document === 'undefined') return
  const description =
    'Đường dẫn bạn truy cập không tồn tại trên Tuân thủ số. Quay lại trang tự rà soát hoặc xem Phạm vi & Pháp lý.'
  document.title = 'Không tìm thấy trang (404) · Tuân thủ số'
  document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  document.querySelector('meta[property="og:description"]')?.setAttribute('content', description)
  let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]')
  if (!robots) {
    robots = document.createElement('meta')
    robots.name = 'robots'
    document.head.append(robots)
  }
  robots.content = 'noindex, follow'
  document.querySelector('link[rel="canonical"]')?.remove()
  document.querySelector('meta[property="og:url"]')?.remove()
  document.querySelector('script[type="application/ld+json"]')?.remove()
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
