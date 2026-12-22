import { policy } from '../gate'
import { el, elClass, prefersReducedMotion, sourceLink, svgIcon } from './dom'

export interface AnnotateContext {
  questionId?: string
}

export interface GlossaryEntry {
  id: string
  term: string
  title?: string
  aliases?: string[]
  /** Aliases allowed only when annotating text belonging to specific questionIds (e.g. bare article numbers). */
  contextAliases?: readonly { phrase: string; questionIds: readonly string[] }[]
  summary: string
  sources: { source: string; pin: string }[]
}

export const GLOSSARY_TERMS: readonly GlossaryEntry[] = [
  {
    id: 'sensitive-data',
    term: 'dữ liệu cá nhân nhạy cảm',
    aliases: ['dữ liệu nhạy cảm'],
    summary: 'Nhóm dữ liệu gắn liền với quyền riêng tư mà khi bị xâm phạm sẽ gây ảnh hưởng trực tiếp tới quyền và lợi ích hợp pháp của cá nhân (như sức khỏe, sinh trắc học, tài chính, định vị, theo dõi hành vi dùng dịch vụ trên mạng).',
    sources: [
      { source: 'G', pin: 'Điều 4 NĐ 356' },
      { source: 'P', pin: 'Điều 2 Luật 91' },
    ],
  },
  {
    id: 'behavior-tracking',
    term: 'theo dõi hành vi dùng dịch vụ trên mạng',
    aliases: ['theo dõi hành vi'],
    summary: 'Dữ liệu ghi nhận thói quen, lịch sử thao tác, phiên tương tác trên sản phẩm số (thường phát sinh từ công cụ analytics hoặc session replay). Có thể thuộc dữ liệu cá nhân nhạy cảm và làm mất miễn trừ Điều 38.',
    sources: [{ source: 'G', pin: 'Điểm l khoản 1 Điều 4 NĐ 356' }],
  },
  {
    id: 'cross-border-dpia',
    term: 'hồ sơ đánh giá tác động chuyển dữ liệu cá nhân xuyên biên giới',
    aliases: ['hồ sơ chuyển'],
    summary: 'Hồ sơ riêng (Mẫu 09 kèm Thông báo 01a) phải lập và gửi khi lưu trữ, chuyển hoặc xử lý dữ liệu cá nhân của công dân Việt Nam ra ngoài lãnh thổ Việt Nam; không được miễn theo quy mô nhỏ.',
    sources: [
      { source: 'P', pin: 'Điều 20 Luật 91' },
      { source: 'G', pin: 'Điều 17–18 NĐ 356' },
    ],
  },
  {
    id: 'cross-border',
    term: 'chuyển dữ liệu cá nhân xuyên biên giới',
    aliases: ['xuyên biên giới'],
    summary: 'Gồm lưu trữ dữ liệu trên máy chủ/BaaS ngoài Việt Nam, chuyển cho tổ chức/cá nhân ở nước ngoài, hoặc đưa lên nền tảng/API ngoài Việt Nam để xử lý.',
    sources: [
      { source: 'P', pin: 'Điều 20 Luật 91' },
      { source: 'D', pin: 'Điều 23 Luật 60' },
    ],
  },
  {
    id: 'dpia',
    term: 'hồ sơ đánh giá tác động xử lý dữ liệu cá nhân',
    aliases: ['đánh giá tác động xử lý dữ liệu'],
    summary: 'Hồ sơ (Mẫu 10 kèm Thông báo 02a) đánh giá rủi ro và biện pháp bảo vệ cho toàn hoạt động xử lý dữ liệu cá nhân của chủ thể; hộ kinh doanh và doanh nghiệp siêu nhỏ/nhỏ có chế độ miễn trừ có điều kiện tại Điều 38.',
    sources: [
      { source: 'P', pin: 'Điều 21 Luật 91' },
      { source: 'G', pin: 'Điều 16 NĐ 356' },
    ],
  },
  {
    id: 'data-controller',
    term: 'bên kiểm soát',
    summary: 'Tổ chức, cá nhân quyết định mục đích và phương tiện xử lý dữ liệu cá nhân theo Luật 91.',
    sources: [{ source: 'P', pin: 'Điều 2 Luật 91' }],
  },
  // Cần Luật Tân Sơn rà
  {
    id: 'data-processor',
    term: 'bên xử lý',
    summary: 'Tổ chức, cá nhân chỉ thực hiện việc xử lý dữ liệu cá nhân thay mặt bên kiểm soát theo hợp đồng hoặc thỏa thuận.',
    sources: [{ source: 'P', pin: 'Điều 2 Luật 91' }],
  },
  {
    id: 'art-38-relief',
    term: 'miễn trừ Điều 38',
    aliases: ['Điều 38 Luật 91'],
    summary: 'Chế độ miễn có điều kiện nghĩa vụ lập hồ sơ đánh giá tác động xử lý và chỉ định nhân sự phụ trách dữ liệu cho doanh nghiệp siêu nhỏ, nhỏ, khởi nghiệp và hộ kinh doanh. Quyền miễn trừ này mất hiệu lực ngay khi trực tiếp xử lý dữ liệu nhạy cảm, chạm mốc 100.000 người hoặc kinh doanh dịch vụ xử lý dữ liệu; không miễn hồ sơ chuyển dữ liệu ra nước ngoài (XB01).',
    sources: [
      { source: 'P', pin: 'Điều 38 Luật 91' },
      { source: 'G', pin: 'Điều 41 NĐ 356' },
    ],
  },
  // Cần Luật Tân Sơn rà
  {
    id: 'luat91-art-38-k3',
    term: 'khoản 3 Điều 38 Luật 91',
    aliases: ['khoản 3 Điều 38'],
    summary: 'Quy định miễn trừ có điều kiện dành cho hộ kinh doanh và doanh nghiệp siêu nhỏ (không áp dụng nếu rơi vào các trường hợp loại trừ như xử lý dữ liệu nhạy cảm, chạm mốc 100.000 người hoặc kinh doanh dịch vụ xử lý dữ liệu).',
    sources: [
      { source: 'P', pin: 'Khoản 3 Điều 38 Luật 91' },
      { source: 'G', pin: 'Điều 41 NĐ 356' },
    ],
  },
  {
    id: 'household-business',
    term: 'hộ kinh doanh',
    summary: 'Chủ thể đã đăng ký hộ kinh doanh theo pháp luật Việt Nam. Khác với cá nhân hoặc nhóm làm chung chưa đăng ký pháp nhân/hộ kinh doanh khi xét chế độ miễn trừ Điều 38.',
    sources: [{ source: 'P', pin: 'Khoản 3 Điều 38 Luật 91' }],
  },
  {
    id: 'core-data',
    term: 'dữ liệu cốt lõi',
    summary: 'Nhóm dữ liệu số ảnh hưởng trực tiếp tới quốc phòng, an ninh, đối ngoại, kinh tế vĩ mô hoặc lợi ích công cộng theo Danh mục tại Quyết định 20/2025/QĐ-TTg; khác với dữ liệu cá nhân nhạy cảm và dữ liệu quan trọng.',
    sources: [
      { source: 'D', pin: 'Luật Dữ liệu 60' },
      { source: 'Q', pin: 'QĐ 20/2025/QĐ-TTg' },
    ],
  },
  // Cần Luật Tân Sơn rà
  {
    id: 'important-data',
    term: 'dữ liệu quan trọng',
    summary: 'Nhóm dữ liệu số có mức độ tác động lớn (ngoài nhóm cốt lõi) thuộc Danh mục tại Quyết định 20/2025/QĐ-TTg. Nếu một tập dữ liệu thuộc cả hai nhóm thì xếp vào nhóm cốt lõi.',
    sources: [
      { source: 'D', pin: 'Luật Dữ liệu 60' },
      { source: 'Q', pin: 'QĐ 20/2025/QĐ-TTg' },
    ],
  },
  // Cần Luật Tân Sơn rà
  {
    id: 'data-owner',
    term: 'chủ sở hữu dữ liệu',
    aliases: ['chủ sở hữu'],
    summary: 'Theo Luật Dữ liệu, tổ chức hoặc cá nhân có quyền quyết định đối với dữ liệu của mình. Phân biệt với chủ quản dữ liệu (đơn vị xây dựng, vận hành theo yêu cầu) và vai trò xử lý dữ liệu cá nhân ở chuyên đề Bảo vệ dữ liệu cá nhân.',
    sources: [{ source: 'D', pin: 'Khoản 13–14 Điều 3 Luật 60' }],
  },
  {
    id: 'data-manager',
    term: 'chủ quản dữ liệu',
    summary: 'Theo Luật Dữ liệu, tổ chức hoặc cá nhân xây dựng, vận hành, quản lý, khai thác dữ liệu theo yêu cầu của chủ sở hữu dữ liệu. Khác với chủ quản hệ thống ở chuyên đề An ninh mạng & Hệ thống tại VN.',
    sources: [{ source: 'D', pin: 'Khoản 13–14 Điều 3 Luật 60' }],
  },
  {
    id: 'sensitive-transfer',
    term: 'chuyển giao dữ liệu cá nhân nhạy cảm',
    summary: 'Việc chuyển dữ liệu cá nhân nhạy cảm sang bên khác (kể cả trong nước), đòi hỏi các biện pháp bảo mật vật lý, mã hóa, ẩn danh và bảo vệ theo Điều 7 NĐ 356.',
    sources: [{ source: 'G', pin: 'Điều 7 NĐ 356' }],
  },
  {
    id: 'system-level',
    term: 'hồ sơ đề xuất cấp độ',
    summary: 'Hồ sơ xác định và đề xuất cấp độ an toàn hệ thống thông tin (từ cấp độ 1 đến cấp độ 5) áp dụng cho hệ thống thông tin đặt tại Việt Nam theo NĐ 331.',
    sources: [{ source: 'R', pin: 'Điều 2, 20, 31 NĐ 331' }],
  },
  // Cần Luật Tân Sơn rà
  {
    id: 'system-security-level',
    term: 'cấp độ hệ thống',
    summary: 'Mức phân loại an toàn hệ thống thông tin từ cấp độ 1 đến cấp độ 5 theo NĐ 331, làm căn cứ bố trí nhân sự và biện pháp bảo vệ an ninh mạng tương ứng.',
    sources: [{ source: 'R', pin: 'Điều 2, 20, 31 NĐ 331' }],
  },
  // Cần Luật Tân Sơn rà
  {
    id: 'system-owner',
    term: 'chủ quản hệ thống',
    summary: 'Cơ quan, tổ chức có thẩm quyền quản lý trực tiếp đối với hệ thống thông tin (căn cứ quyết định đầu tư, quyền quản lý và thỏa thuận vận hành). Khác với chủ quản dữ liệu ở chuyên đề Quản trị dữ liệu & Chuyển ra nước ngoài.',
    sources: [{ source: 'R', pin: 'Điều 2, 20, 31 NĐ 331' }],
  },
  {
    id: 'electronic-terms',
    term: 'điều khoản điện tử',
    summary: 'Hợp đồng hoặc điều khoản dịch vụ trực tuyến mà bạn chấp nhận khi mở tài khoản cloud/BaaS (có giá trị như hợp đồng giấy khi xác định bên đứng tên ký).',
    sources: [{ source: 'G', pin: 'Điều 12 NĐ 356' }],
  },
  // Cần Luật Tân Sơn rà
  {
    id: 'dpa',
    term: 'DPA',
    summary: 'Phụ lục xử lý dữ liệu (Data Processing Addendum) đi kèm hợp đồng hoặc điều khoản dịch vụ cloud/BaaS. Cần đối chiếu xem có ghi rõ luồng dữ liệu, trách nhiệm và yêu cầu bảo mật hay chưa.',
    sources: [{ source: 'G', pin: 'Điều 12 NĐ 356' }],
  },
  {
    id: 'rls-security-rules',
    term: 'RLS/security rules',
    summary: 'Quy tắc phân quyền truy cập theo từng hàng/tài liệu dữ liệu (Row-Level Security / Security Rules) trên nền tảng đám mây. Cấu hình sai hoặc để trống dễ gây rò rỉ toàn bộ dữ liệu người dùng.',
    sources: [{ source: 'G', pin: 'Điều 12 NĐ 356' }],
  },
  // Cần Luật Tân Sơn rà
  {
    id: 'baas',
    term: 'BaaS',
    summary: 'Nền tảng Backend-as-a-Service (như Supabase, Firebase) cung cấp sẵn xác thực, cơ sở dữ liệu, lưu trữ tệp. Cần kiểm tra vùng máy chủ, phân quyền truy cập và điều khoản xử lý dữ liệu.',
    sources: [{ source: 'G', pin: 'Điều 12 NĐ 356' }],
  },
  {
    id: 'vibe-coding',
    term: 'vibe coding',
    summary: 'Cách xây dựng sản phẩm nhanh với sự hỗ trợ của công cụ AI viết mã và dịch vụ cloud/BaaS. Dùng AI viết mã trên dữ liệu giả không kích hoạt nghĩa vụ AI; chỉ kích hoạt khi sản phẩm xử lý dữ liệu người dùng thật qua AI.',
    sources: [{ source: 'G', pin: 'Điều 10 NĐ 356' }],
  },
  {
    id: 'ai-system',
    term: 'hệ thống AI',
    summary: 'Hệ thống trí tuệ nhân tạo xử lý dữ liệu người dùng (gọi API LLM, RAG, tự động xếp hạng/chấm điểm). Cần phân biệt giữa đánh giá rủi ro xử lý dữ liệu cá nhân bằng AI (NĐ 356) và phân loại hệ thống AI (Luật 134 ở bản đầy đủ).',
    sources: [
      { source: 'G', pin: 'Điều 10 NĐ 356' },
      { source: 'A', pin: 'Điều 3 Luật 134' },
      { source: 'I', pin: 'Điều 9, 12 NĐ 142' },
    ],
  },
  // Cần Luật Tân Sơn rà
  {
    id: 'ai-risk-classification',
    term: 'phân loại rủi ro',
    summary: 'Quá trình bên cung cấp tự đối chiếu hệ thống AI theo Luật 134 và NĐ 142 để xác định và thông báo mức độ rủi ro (khác với đánh giá tác động xử lý dữ liệu cá nhân theo NĐ 356).',
    sources: [
      { source: 'A', pin: 'Điều 3 Luật 134' },
      { source: 'I', pin: 'Điều 9, 12 NĐ 142' },
    ],
  },
  {
    id: 'transition',
    term: 'chuyển tiếp',
    summary: 'Quy định xử lý các hồ sơ đã tiếp nhận hoặc hệ thống AI đã vận hành trước mốc hiệu lực của văn bản mới; cần rà soát riêng thay vì áp máy móc quy trình lập mới.',
    sources: [
      { source: 'P', pin: 'Luật 91' },
      { source: 'A', pin: 'Luật 134' },
    ],
  },
  // --- Mở rộng Q1–Q14: điều luật (các mục có ghi chú "Cần Luật Tân Sơn rà" cần kiểm chứng trước khi chốt) ---
  {
    id: 'nd356-art-4',
    term: 'Điều 4 NĐ 356',
    summary: 'Quy định danh mục dữ liệu cá nhân nhạy cảm (như hồ sơ sức khỏe, thông tin tài chính/thẻ ngân hàng, sinh trắc học, định vị, theo dõi hành vi dùng dịch vụ trên mạng).',
    sources: [{ source: 'G', pin: 'Điều 4 NĐ 356' }],
  },
  {
    id: 'nd356-art-7',
    term: 'Điều 7 NĐ 356',
    summary: 'Quy định các biện pháp bảo mật khi chuyển giao dữ liệu cá nhân nhạy cảm cho bên khác (kể cả trong nước), gồm bảo mật thiết bị lưu/truyền, mã hóa, ẩn danh và biện pháp bảo vệ khác.',
    sources: [{ source: 'G', pin: 'Điều 7 NĐ 356' }],
  },
  // Cần Luật Tân Sơn rà
  {
    id: 'nd356-art-7-k6',
    term: 'khoản 6 Điều 7 NĐ 356',
    aliases: ['k6Đ7 NĐ 356', 'khoản 6 Điều 7'],
    summary: 'Ngoại lệ của yêu cầu chuyển giao dữ liệu cá nhân nhạy cảm: trường hợp cung cấp theo từng yêu cầu riêng của chính chủ thể dữ liệu.',
    sources: [{ source: 'G', pin: 'Khoản 6 Điều 7 NĐ 356' }],
  },
  {
    id: 'nd356-art-21',
    term: 'Điều 21 NĐ 356',
    aliases: ['Đ21 NĐ 356'],
    summary: 'Danh mục hoạt động kinh doanh dịch vụ xử lý dữ liệu cá nhân. Đơn vị bán dịch vụ thuộc danh mục này không thuộc diện miễn trừ Điều 38.',
    sources: [{ source: 'G', pin: 'Điều 21 NĐ 356' }],
  },
  // Cần Luật Tân Sơn rà
  {
    id: 'nd356-art-17-k3',
    term: 'khoản 3 Điều 17 NĐ 356',
    aliases: ['k3Đ17 NĐ 356', 'khoản 3 Điều 17'],
    summary: 'Các trường hợp loại trừ/ngoại lệ cụ thể hướng dẫn thi hành khoản 6 Điều 20 Luật 91 về hồ sơ chuyển dữ liệu cá nhân xuyên biên giới (cần đối chiếu cùng Luật 91).',
    sources: [{ source: 'G', pin: 'Khoản 3 Điều 17 NĐ 356' }],
  },
  {
    id: 'luat91-art-21',
    term: 'Điều 21 Luật 91',
    contextAliases: [{ phrase: 'Điều 21', questionIds: ['E05'] }],
    summary: 'Nghĩa vụ lập hồ sơ đánh giá tác động xử lý dữ liệu cá nhân. Trong phạm vi câu E05, đây là một trong các nghĩa vụ được xét miễn có điều kiện theo Điều 38 Luật 91.',
    sources: [
      { source: 'P', pin: 'Điều 21 Luật 91' },
      { source: 'G', pin: 'Điều 16 NĐ 356' },
    ],
  },
  {
    id: 'luat91-art-38-k2',
    term: 'khoản 2 Điều 38 Luật 91',
    aliases: ['k2Đ38 Luật 91', 'khoản 2 Điều 38'],
    summary: 'Cho phép doanh nghiệp nhỏ và khởi nghiệp (nếu đủ điều kiện) lựa chọn hưởng miễn có điều kiện nghĩa vụ tại Điều 21, Điều 22 và khoản 2 Điều 33 Luật 91 trong thời hạn luật định.',
    sources: [
      { source: 'P', pin: 'Khoản 2 Điều 38 Luật 91' },
      { source: 'G', pin: 'Điều 41 NĐ 356' },
    ],
  },
  // Cần Luật Tân Sơn rà
  {
    id: 'luat91-art-20-k6',
    term: 'khoản 6 Điều 20 Luật 91',
    aliases: ['k6Đ20 Luật 91', 'khoản 6 Điều 20'],
    summary: 'Các trường hợp ngoại lệ không phải lập hồ sơ đánh giá tác động chuyển dữ liệu cá nhân xuyên biên giới (như cá nhân tự chuyển, công khai theo luật, tình huống khẩn cấp…).',
    sources: [
      { source: 'P', pin: 'Khoản 6 Điều 20 Luật 91' },
      { source: 'G', pin: 'Khoản 3 Điều 17 NĐ 356' },
    ],
  },
  // Cần Luật Tân Sơn rà
  {
    id: 'luat91-art-20-k6-b',
    term: 'điểm b khoản 6 Điều 20 Luật 91',
    aliases: ['điểm b k6Đ20 Luật 91', 'điểm b khoản 6 Điều 20'],
    summary: 'Ngoại lệ chỉ áp dụng cho cơ quan, tổ chức khi lưu trữ trên đám mây hồ sơ người lao động có quan hệ lao động; tách riêng khách hàng, ứng viên, nhật ký hay xử lý bằng AI.',
    sources: [{ source: 'P', pin: 'Điểm b khoản 6 Điều 20 Luật 91' }],
  },
  // Cần Luật Tân Sơn rà
  {
    id: 'nd333-art-19-k1',
    term: 'khoản 1 Điều 19 NĐ 333',
    aliases: ['k1Đ19 NĐ 333', 'khoản 1 Điều 19'],
    summary: 'Các nhóm thông tin của người dùng tại Việt Nam cần rà soát khi xác định phạm vi lưu trữ dữ liệu trong nước đối với dịch vụ trực tuyến.',
    sources: [
      { source: 'K', pin: 'Khoản 1 Điều 19 NĐ 333' },
      { source: 'N', pin: 'Luật An ninh mạng 116' },
    ],
  },
  // Cần Luật Tân Sơn rà
  {
    id: 'luat-anm-art-25-k2-b',
    term: 'điểm b khoản 2 Điều 25 Luật An ninh mạng',
    aliases: ['điểm b k2Đ25 Luật ANM', 'điểm b khoản 2 Điều 25'],
    summary: 'Yêu cầu lưu nhật ký hệ thống (tối thiểu 12 tháng) phục vụ xác minh, điều tra vi phạm an ninh mạng; không áp chung cho mọi nhật ký kỹ thuật.',
    sources: [
      { source: 'N', pin: 'Điểm b khoản 2 Điều 25 Luật ANM' },
      { source: 'K', pin: 'Điều 20 NĐ 333' },
    ],
  },
  // Cần Luật Tân Sơn rà
  {
    id: 'nd331-art-20',
    term: 'Điều 20 NĐ 331',
    aliases: ['Đ20 NĐ 331'],
    summary: 'Thủ tục thông thường về xác định và lập hồ sơ đề xuất cấp độ an toàn hệ thống thông tin đối với hệ thống không vướng điều khoản chuyển tiếp.',
    sources: [{ source: 'R', pin: 'Điều 20 NĐ 331' }],
  },
  // Cần Luật Tân Sơn rà
  {
    id: 'nd142-art-9',
    term: 'Điều 9 NĐ 142',
    aliases: ['Đ9 NĐ 142'],
    contextAliases: [{ phrase: 'Điều 9', questionIds: ['A08'] }],
    summary: 'Quy định tiêu chí đối chiếu khi bên cung cấp tự phân loại mức độ rủi ro của hệ thống AI; công cụ không tự chấm mức rủi ro thay đơn vị.',
    sources: [
      { source: 'I', pin: 'Điều 9 NĐ 142' },
      { source: 'A', pin: 'Luật Trí tuệ nhân tạo 134' },
    ],
  },
  // Cần Luật Tân Sơn rà
  {
    id: 'nd142-art-12',
    term: 'Điều 12 NĐ 142',
    aliases: ['Đ12 NĐ 142'],
    summary: 'Quy định về phân loại, hồ sơ và trách nhiệm liên quan đối với hệ thống AI (gồm cả trường hợp tích hợp API bên thứ ba tại khoản 3 và khoản 7).',
    sources: [
      { source: 'I', pin: 'Điều 12 NĐ 142' },
      { source: 'A', pin: 'Luật Trí tuệ nhân tạo 134' },
    ],
  },
  // Cần Luật Tân Sơn rà
  {
    id: 'qd33-appendix',
    term: 'Phụ lục Quyết định 33/2026/QĐ-TTg',
    aliases: ['Phụ lục QĐ 33/2026', 'Quyết định 33/2026/QĐ-TTg', 'QĐ 33/2026'],
    summary: 'Danh mục mô tả từng nhóm hệ thống AI kèm tiêu chí loại trừ, lộ trình và điều kiện chuyển tiếp để đối chiếu theo mục đích và cách hoạt động thực tế.',
    sources: [
      { source: 'J', pin: 'Điều 1–2, Phụ lục QĐ 33/2026' },
      { source: 'A', pin: 'Luật Trí tuệ nhân tạo 134' },
    ],
  },
  // Cần Luật Tân Sơn rà
  {
    id: 'nd13',
    term: 'NĐ 13',
    aliases: ['Nghị định 13', 'NĐ 13/2023'],
    summary: 'Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân (trước 01/01/2026). Hồ sơ đã được tiếp nhận trước mốc này có thể tiếp tục sử dụng theo chuyển tiếp (Điều 39 Luật 91) nếu còn bao phủ hoạt động.',
    sources: [
      { source: 'P', pin: 'Điều 39 Luật 91' },
      { source: 'G', pin: 'NĐ 356' },
    ],
  },
  // --- Mở rộng Q1–Q14: khái niệm pháp lý (KHÔNG bắt từ đơn "loại trừ") ---
  // Cần Luật Tân Sơn rà
  {
    id: 'ai-exclusion-scope',
    term: 'diện loại trừ',
    summary: 'Trường hợp hệ thống AI có dấu hiệu khớp danh mục tại Phụ lục QĐ 33/2026 nhưng có thể không thuộc phạm vi điều chỉnh do đáp ứng tiêu chí loại trừ đi kèm.',
    sources: [
      { source: 'J', pin: 'Phụ lục QĐ 33/2026' },
      { source: 'I', pin: 'NĐ 142' },
    ],
  },
  // Cần Luật Tân Sơn rà
  {
    id: 'legal-exception',
    term: 'ngoại lệ',
    summary: 'Trường hợp pháp luật cho phép không áp dụng một nghĩa vụ cụ thể (vd khoản 6 Điều 7 NĐ 356 hoặc khoản 6 Điều 20 Luật 91). Cần đối chiếu đúng điều khoản và lưu lý do.',
    sources: [
      { source: 'P', pin: 'Khoản 6 Điều 20 Luật 91' },
      { source: 'G', pin: 'Khoản 6 Điều 7 NĐ 356' },
    ],
  },
  // Cần Luật Tân Sơn rà
  {
    id: 'other-exemption-case',
    term: 'trường hợp miễn trừ khác',
    summary: 'Các căn cứ miễn lập hồ sơ chuyển dữ liệu xuyên biên giới ngoài trường hợp lưu hồ sơ nhân sự trên đám mây, theo khoản 6 Điều 20 Luật 91 và khoản 3 Điều 17 NĐ 356.',
    sources: [
      { source: 'P', pin: 'Khoản 6 Điều 20 Luật 91' },
      { source: 'G', pin: 'Khoản 3 Điều 17 NĐ 356' },
    ],
  },
  // Cần Luật Tân Sơn rà
  {
    id: 'ai-risk-level',
    term: 'mức độ rủi ro',
    aliases: ['mức rủi ro AI', 'mức rủi ro'],
    summary: 'Nhóm phân loại hệ thống AI (cao, trung bình, thấp) do bên cung cấp tự đối chiếu theo Điều 9 và Điều 12 NĐ 142; công cụ không tự chấm điểm hay tự gán mức rủi ro.',
    sources: [
      { source: 'I', pin: 'Điều 9, 12 NĐ 142' },
      { source: 'A', pin: 'Luật Trí tuệ nhân tạo 134' },
    ],
  },
  // --- Mở rộng Q1–Q14: thuật ngữ kỹ thuật ---
  {
    id: 'encryption',
    term: 'mã hóa',
    summary: 'Biện pháp chuyển đổi dữ liệu sang dạng không đọc được nếu thiếu khóa giải mã; áp dụng cả khi lưu trữ (kể cả bản sao lưu) và khi truyền qua kết nối mạng.',
    sources: [{ source: 'G', pin: 'Điều 7 NĐ 356' }],
  },
  {
    id: 'anonymization',
    term: 'ẩn danh',
    summary: 'Kỹ thuật loại bỏ hoặc biến đổi thông tin định danh để không còn nhận diện được cá nhân cụ thể (khác với chỉ che một phần trên giao diện).',
    sources: [
      { source: 'G', pin: 'Điều 7 NĐ 356' },
      { source: 'P', pin: 'Luật 91' },
    ],
  },
  {
    id: 'system-log',
    term: 'nhật ký hệ thống',
    summary: 'Bản ghi hoạt động phục vụ xác minh, điều tra vi phạm an ninh mạng (phân biệt với log gỡ lỗi hoặc log vận hành thông thường).',
    sources: [
      { source: 'N', pin: 'Điểm b khoản 2 Điều 25 Luật ANM' },
      { source: 'K', pin: 'Điều 20 NĐ 333' },
    ],
  },
  // Cần Luật Tân Sơn rà
  {
    id: 'investigation-log',
    term: 'nhật ký phục vụ điều tra',
    summary: 'Loại nhật ký hệ thống ghi nhận sự kiện phục vụ xác minh, điều tra vi phạm an ninh mạng theo điểm b khoản 2 Điều 25 Luật An ninh mạng (không áp mốc 12 tháng cho mọi log kỹ thuật).',
    sources: [
      { source: 'N', pin: 'Điểm b khoản 2 Điều 25 Luật ANM' },
      { source: 'K', pin: 'Điều 20 NĐ 333' },
    ],
  },
  // Cần Luật Tân Sơn rà
  {
    id: 'api',
    term: 'API',
    summary: 'Giao diện lập trình ứng dụng để sản phẩm gọi dịch vụ bên thứ ba (như LLM, thanh toán, cloud). Đóng gói sản phẩm gọi API AI bên thứ ba vẫn cần rà vai trò cung cấp và luồng dữ liệu gửi đi.',
    sources: [
      { source: 'I', pin: 'Khoản 3, 7 Điều 12 NĐ 142' },
      { source: 'G', pin: 'Điều 10 NĐ 356' },
    ],
  },
  {
    id: 'biometric',
    term: 'sinh trắc học',
    summary: 'Dữ liệu nhận dạng gắn với đặc điểm sinh học hoặc hành vi riêng của cá nhân (vân tay, khuôn mặt, mống mắt, giọng nói…). Thuộc nhóm dữ liệu cá nhân nhạy cảm.',
    sources: [
      { source: 'G', pin: 'Điều 4 NĐ 356' },
      { source: 'P', pin: 'Điều 2 Luật 91' },
    ],
  },
  {
    id: 'safety-level',
    term: 'cấp độ an toàn',
    aliases: ['cấp độ an toàn hệ thống thông tin'],
    summary: 'Phân loại từ cấp độ 1 đến cấp độ 5 theo mức độ quan trọng và phạm vi ảnh hưởng của hệ thống thông tin đặt tại Việt Nam theo NĐ 331 (khác với mức rủi ro AI).',
    sources: [{ source: 'R', pin: 'Điều 2, 20, 31 NĐ 331' }],
  },
]

export const DECISION_KEYWORDS: readonly string[] = [
  'chỉ dùng công cụ AI để viết mã nguồn',
  'ô đánh dấu sẵn',
  'đủ mọi thành phần',
  'đủ ba yếu tố',
  'ít nhất 12 tháng',
  '100.000 người',
  'ít nhất một',
  'ngoài Việt Nam',
  'trước khi mở beta',
  'người dùng thật',
  'sắp mở beta',
  'dữ liệu giả',
  '60 ngày',
  'nước ngoài',
  'toàn bộ',
  'cả ba',
]

interface TokenPattern {
  needle: string
  lower: string
  kind: 'term' | 'keyword'
  entry?: GlossaryEntry
  questionIds?: ReadonlySet<string>
}

const PATTERNS: TokenPattern[] = (() => {
  const list: TokenPattern[] = []
  for (const entry of GLOSSARY_TERMS) {
    for (const phrase of [entry.term, ...(entry.aliases ?? [])]) {
      list.push({ needle: phrase, lower: phrase.toLowerCase(), kind: 'term', entry })
    }
    for (const ca of entry.contextAliases ?? []) {
      list.push({
        needle: ca.phrase,
        lower: ca.phrase.toLowerCase(),
        kind: 'term',
        entry,
        questionIds: new Set(ca.questionIds),
      })
    }
  }
  for (const kw of DECISION_KEYWORDS) {
    list.push({ needle: kw, lower: kw.toLowerCase(), kind: 'keyword' })
  }
  // Longest match first so compound legal phrases win over shorter sub-phrases.
  list.sort((a, b) => b.lower.length - a.lower.length)
  return list
})()

const PATTERNS_BY_CHAR = (() => {
  const map = new Map<string, TokenPattern[]>()
  for (const p of PATTERNS) {
    const ch = p.lower[0]
    let bucket = map.get(ch)
    if (!bucket) {
      bucket = []
      map.set(ch, bucket)
    }
    bucket.push(p)
  }
  return map
})()

type AnnotatedSegment =
  | { kind: 'plain'; text: string }
  | { kind: 'term'; text: string; entry: GlossaryEntry }
  | { kind: 'keyword'; text: string }

const SEGMENT_CACHE = new Map<string, readonly AnnotatedSegment[]>()

const WORD_CHAR = /[\p{L}\p{N}_]/u

function isBoundary(text: string, index: number): boolean {
  if (index < 0 || index >= text.length) return true
  return !WORD_CHAR.test(text[index])
}

let popoverEl: HTMLElement | null = null
let activeTrigger: HTMLButtonElement | null = null
let activePinned = false
let openTimer: number | undefined
let closeTimer: number | undefined
let listenersAttached = false

function clearTimers() {
  window.clearTimeout(openTimer)
  window.clearTimeout(closeTimer)
  openTimer = undefined
  closeTimer = undefined
}

function positionPopover(trigger: HTMLElement, pop: HTMLElement) {
  const gutter = 12
  const vw = window.innerWidth || document.documentElement.clientWidth || 320
  const vh = window.innerHeight || document.documentElement.clientHeight || 640
  const maxWidth = Math.max(220, Math.min(352, vw - gutter * 2))
  pop.style.width = `${maxWidth}px`

  const rect = trigger.getBoundingClientRect()
  const legendRect = trigger.closest('.question-legend, .q-head')?.getBoundingClientRect()
  const anchorTop = legendRect ? legendRect.top : rect.top
  const anchorBottom = legendRect ? legendRect.bottom : rect.bottom
  const popRect = pop.getBoundingClientRect()
  const popHeight = popRect.height || 160
  const popWidth = Math.min(popRect.width || maxWidth, vw - gutter * 2)

  let left = rect.left
  if (left + popWidth > vw - gutter) left = vw - gutter - popWidth
  if (left < gutter) left = gutter

  let headerClearance = 76
  if (typeof document.querySelector === 'function') {
    const header = document.querySelector<HTMLElement>('.site-header')
    const bar = document.querySelector<HTMLElement>('#session-bar')
    const headerBottom = header && getComputedStyle(header).position === 'sticky' ? header.getBoundingClientRect().bottom : 0
    const barBottom = bar && !bar.hidden ? bar.getBoundingClientRect().bottom : 0
    const stickyBottom = Math.max(headerBottom, barBottom)
    if (stickyBottom > 0) headerClearance = Math.max(76, Math.round(stickyBottom) + 12)
  }
  let top = anchorBottom + 10
  let placedAbove = false
  if (top + popHeight > vh - gutter && anchorTop - popHeight - 10 >= headerClearance) {
    top = anchorTop - popHeight - 10
    placedAbove = true
  }
  if (top + popHeight > vh - gutter) {
    top = Math.max(headerClearance, vh - gutter - popHeight)
  }

  const originX = Math.max(12, Math.min(popWidth - 12, Math.round(rect.left + rect.width / 2 - left)))
  pop.classList.toggle('is-above', placedAbove)
  pop.style.left = `${Math.round(left)}px`
  pop.style.top = `${Math.round(top)}px`
  pop.style.transformOrigin = `${originX}px ${placedAbove ? '100%' : '0%'}`
}

function ensurePopover(): HTMLElement {
  if (popoverEl && popoverEl.isConnected && document.body.contains(popoverEl)) return popoverEl
  const pop = elClass('div', 'glossary-popover')
  pop.id = 'glossary-popover'
  pop.setAttribute('role', 'dialog')
  pop.setAttribute('aria-modal', 'false')
  pop.tabIndex = -1
  pop.hidden = true

  pop.addEventListener('mouseenter', () => {
    window.clearTimeout(closeTimer)
  })
  pop.addEventListener('mouseleave', () => {
    if (!activePinned) scheduleClose()
  })
  pop.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return
    const focusables = Array.from(
      pop.querySelectorAll<HTMLElement>('button, a[href], [tabindex]:not([tabindex="-1"])'),
    ).filter(node => !node.hasAttribute('disabled') && !node.hidden)
    if (!focusables.length) return
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    if (e.shiftKey) {
      if (document.activeElement === first || !pop.contains(document.activeElement)) {
        e.preventDefault()
        last.focus()
      }
    } else if (document.activeElement === last || !pop.contains(document.activeElement)) {
      e.preventDefault()
      first.focus()
    }
  })

  document.body.append(pop)
  popoverEl = pop

  if (!listenersAttached) {
    listenersAttached = true
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && activeTrigger) {
        const trigger = activeTrigger
        closeGlossaryPopover()
        trigger.focus()
      }
    })
    document.addEventListener('pointerdown', e => {
      const target = e.target as Node | null
      if (!activeTrigger || !popoverEl || popoverEl.hidden) return
      if (popoverEl.contains(target) || activeTrigger.contains(target)) return
      closeGlossaryPopover()
    })
    window.addEventListener('resize', () => {
      if (activeTrigger && popoverEl && !popoverEl.hidden) positionPopover(activeTrigger, popoverEl)
    })
    window.addEventListener('scroll', () => {
      if (activeTrigger && popoverEl && !popoverEl.hidden) positionPopover(activeTrigger, popoverEl)
    }, true)
  }

  return pop
}

let lastClosedAt = 0
let popGen = 0
let clearPopTimer: number | undefined

export function closeGlossaryPopover() {
  clearTimers()
  if (typeof window !== 'undefined') window.clearTimeout(clearPopTimer)
  clearPopTimer = undefined
  if (activeTrigger) {
    activeTrigger.setAttribute('aria-expanded', 'false')
    activeTrigger.removeAttribute('aria-describedby')
    activeTrigger = null
  }
  activePinned = false
  if (popoverEl) {
    if (!popoverEl.hidden) lastClosedAt = Date.now()
    popoverEl.removeAttribute('data-instant')
    popoverEl.hidden = true
    const token = ++popGen
    const pop = popoverEl
    if (prefersReducedMotion() || typeof window === 'undefined') {
      pop.replaceChildren()
    } else {
      clearPopTimer = window.setTimeout(() => {
        if (popGen === token && pop.hidden) pop.replaceChildren()
      }, 150)
    }
  }
}

function scheduleClose() {
  window.clearTimeout(closeTimer)
  closeTimer = window.setTimeout(() => {
    if (!activePinned) closeGlossaryPopover()
  }, 220)
}

function openPopover(trigger: HTMLButtonElement, entry: GlossaryEntry, pin: boolean, moveFocus = false, instant = false) {
  clearTimers()
  if (typeof window !== 'undefined') window.clearTimeout(clearPopTimer)
  clearPopTimer = undefined
  popGen++
  const pop = ensurePopover()
  if (instant) pop.setAttribute('data-instant', '')
  else pop.removeAttribute('data-instant')
  if (activeTrigger && activeTrigger !== trigger) {
    activeTrigger.setAttribute('aria-expanded', 'false')
    activeTrigger.removeAttribute('aria-describedby')
  }

  const closeBtn = elClass('button', 'glossary-pop-close', svgIcon('close', 'icon icon-xs')) as HTMLButtonElement
  closeBtn.type = 'button'
  closeBtn.setAttribute('aria-label', 'Đóng chú giải thuật ngữ')
  closeBtn.onclick = () => {
    closeGlossaryPopover()
    trigger.focus()
  }

  const rawTitle = entry.title ?? entry.term
  const displayTitle = rawTitle.charAt(0).toLocaleUpperCase('vi-VN') + rawTitle.slice(1)
  const titleEl = elClass('strong', 'glossary-pop-title', displayTitle)
  titleEl.id = 'glossary-pop-title'
  const bodyEl = elClass('p', 'glossary-pop-body', entry.summary)
  const nodes: HTMLElement[] = [elClass('div', 'glossary-pop-head', titleEl, closeBtn), bodyEl]

  // Only render sources approved in the active policy edition (never leak P1 AI sources into core).
  const availableSources = policy?.sources
    ? entry.sources.filter(ref => Object.hasOwn(policy.sources, ref.source))
    : []

  if (availableSources.length) {
    const list = elClass('ul', 'glossary-pop-sources')
    for (const ref of availableSources) list.append(el('li', sourceLink(ref.source, ref.pin)))
    nodes.push(list)
  }

  pop.replaceChildren(...nodes)
  pop.setAttribute('aria-labelledby', titleEl.id)
  pop.setAttribute('aria-label', `Giải thích thuật ngữ: ${displayTitle}`)
  pop.hidden = false

  activeTrigger = trigger
  activePinned = pin
  trigger.setAttribute('aria-expanded', 'true')
  trigger.setAttribute('aria-describedby', pop.id)

  positionPopover(trigger, pop)
  if (moveFocus) closeBtn.focus()
}

function wireTermTrigger(btn: HTMLButtonElement, entry: GlossaryEntry) {
  let keyboardTriggered = false
  btn.type = 'button'
  btn.dataset.term = entry.id
  btn.setAttribute('aria-expanded', 'false')
  btn.setAttribute('aria-haspopup', 'dialog')

  btn.addEventListener('mouseenter', () => {
    window.clearTimeout(closeTimer)
    if (activeTrigger === btn && popoverEl && !popoverEl.hidden) return
    window.clearTimeout(openTimer)
    const warm = Boolean(activeTrigger && popoverEl && !popoverEl.hidden) || (Date.now() - lastClosedAt < 300)
    if (warm) {
      openPopover(btn, entry, false, false, true)
    } else {
      openTimer = window.setTimeout(() => openPopover(btn, entry, false, false, false), 140)
    }
  })
  btn.addEventListener('mouseleave', () => {
    window.clearTimeout(openTimer)
    if (!activePinned) scheduleClose()
  })
  btn.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') keyboardTriggered = true
  })
  btn.addEventListener('click', e => {
    if (btn.closest('label')) e.preventDefault()
    e.stopPropagation()
    const fromKeyboard = keyboardTriggered || e.detail === 0
    keyboardTriggered = false
    if (activeTrigger === btn && activePinned) {
      closeGlossaryPopover()
    } else {
      openPopover(btn, entry, true, fromKeyboard)
    }
  })
}

export function createTermChip(entry: GlossaryEntry, labelText = entry.term): HTMLButtonElement {
  const btn = elClass('button', 'term-trigger clause-term-chip', labelText) as HTMLButtonElement
  wireTermTrigger(btn, entry)
  return btn
}

function scanTextTokens(text: string, questionId?: string): AnnotatedSegment[] {
  if (!text) return []
  const segments: AnnotatedSegment[] = []
  const lower = text.toLowerCase()
  const seenTerms = new Set<string>()
  const seenKeywords = new Set<string>()
  let cursor = 0
  let plainStart = 0

  while (cursor < text.length) {
    const candidates = PATTERNS_BY_CHAR.get(lower[cursor])
    let matched: TokenPattern | undefined
    if (candidates) {
      for (const p of candidates) {
        if (p.questionIds && (!questionId || !p.questionIds.has(questionId))) continue
        if (!lower.startsWith(p.lower, cursor)) continue
        if (!isBoundary(text, cursor - 1) || !isBoundary(text, cursor + p.lower.length)) continue
        if (p.kind === 'term' && p.entry && seenTerms.has(p.entry.id)) continue
        if (p.kind === 'keyword' && seenKeywords.has(p.lower)) continue
        matched = p
        break
      }
    }

    if (!matched) {
      cursor++
      continue
    }

    if (cursor > plainStart) segments.push({ kind: 'plain', text: text.slice(plainStart, cursor) })

    const slice = text.slice(cursor, cursor + matched.lower.length)
    if (matched.kind === 'term' && matched.entry) {
      seenTerms.add(matched.entry.id)
      segments.push({ kind: 'term', text: slice, entry: matched.entry })
    } else {
      seenKeywords.add(matched.lower)
      segments.push({ kind: 'keyword', text: slice })
    }

    cursor += matched.lower.length
    plainStart = cursor
  }

  if (plainStart < text.length) segments.push({ kind: 'plain', text: text.slice(plainStart) })
  return segments
}

function getAnnotatedSegments(text: string, questionId?: string): readonly AnnotatedSegment[] {
  if (!text) return []
  const key = questionId ? `${questionId}\0${text}` : text
  let cached = SEGMENT_CACHE.get(key)
  if (!cached) {
    cached = scanTextTokens(text, questionId)
    SEGMENT_CACHE.set(key, cached)
  }
  return cached
}

export function extractGlossaryEntries(text: string, ctx?: AnnotateContext): GlossaryEntry[] {
  const found: GlossaryEntry[] = []
  for (const seg of getAnnotatedSegments(text, ctx?.questionId)) {
    if (seg.kind === 'term') found.push(seg.entry)
  }
  return found
}

export function annotateText(text: string, ctx?: AnnotateContext): DocumentFragment {
  const frag = document.createDocumentFragment()
  for (const seg of getAnnotatedSegments(text, ctx?.questionId)) {
    if (seg.kind === 'plain') {
      frag.append(document.createTextNode(seg.text))
    } else if (seg.kind === 'term') {
      const btn = elClass('button', 'term-trigger', seg.text) as HTMLButtonElement
      wireTermTrigger(btn, seg.entry)
      frag.append(btn)
    } else {
      frag.append(elClass('mark', 'kw-emphasis', seg.text))
    }
  }
  return frag
}
