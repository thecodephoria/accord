// ============================================================================
// CẤU HÌNH TRÌNH BÀY CÂU HỎI: CÂU LỒNG DROPDOWN CHỌN LỌC & HỆ MÀU NGỮ NGHĨA
// ----------------------------------------------------------------------------
// Tách biệt khỏi logic pháp lý trong data/catalog.json và Lean 4.
// - Chỉ những câu xác nhận ngắn đọc lên trôi chảy mới dùng câu lồng dropdown.
// - 3 nhóm màu ngữ nghĩa theo Q16:
//   1. 'incident': S02 (đang có = đỏ cảnh báo, không có = xanh lá, chưa rõ = cam)
//   2. 'readiness': câu kiểm tra mức độ sẵn sàng (đã có = xanh lá, chưa có = cam dịu, chưa rõ = tím khói)
//   3. 'neutral': câu dữ kiện trung tính mở nhánh (đã chọn = mực/đồng trung tính, chưa rõ = tím khói)
// ============================================================================

export type AnswerPolarity = 'neutral' | 'readiness' | 'incident'
export type AnswerTone = 'neutral' | 'positive' | 'gap' | 'danger' | 'caution' | 'unknown'

export interface ClozeSpec {
  before: string
  after: string
  placeholder: string
  /** Nhãn ngắn hiển thị trong dropdown theo từng mã lựa chọn (Y / N / U). */
  labels: Record<string, string>
  /** Thứ tự hiển thị lựa chọn trong dropdown (mặc định giữ thứ tự catalog). */
  order?: readonly string[]
}

export const QUESTION_POLARITY: Record<string, AnswerPolarity> = {
  // Nhóm 3: Sự cố khẩn duy nhất
  S02: 'incident',

  // Nhóm 2: Câu kiểm tra sẵn sàng / đã thực hiện nghĩa vụ
  D03: 'readiness',
  D04: 'readiness',
  D05: 'readiness',
  P04: 'readiness',
  P05: 'readiness',
  P06: 'readiness',
  P09: 'readiness',
  P10: 'readiness',
  P11: 'readiness',
  P12: 'readiness',
  P14: 'readiness',
  E07: 'readiness',
  C02: 'readiness',
  C03: 'readiness',
  C04: 'readiness',
  C06: 'readiness',
  C07: 'readiness',
  C08: 'readiness',
  A02: 'readiness',
  A04: 'readiness',
  A07: 'readiness',
  A10: 'readiness',
  A12: 'readiness',
  A14: 'readiness',
  N02: 'readiness',
  N03: 'readiness',
  N05: 'readiness',
  N06: 'readiness',
  N07: 'readiness',
  H03: 'readiness',
  H05: 'readiness',
}

export function getQuestionPolarity(questionId: string): AnswerPolarity {
  return QUESTION_POLARITY[questionId] ?? 'neutral'
}

export function getOptionTone(questionId: string, code: string): AnswerTone {
  const polarity = getQuestionPolarity(questionId)
  if (polarity === 'incident') {
    if (code === 'Y') return 'danger'
    if (code === 'N') return 'positive'
    return 'caution'
  }
  if (polarity === 'readiness') {
    if (code === 'Y') return 'positive'
    if (code === 'N') return 'gap'
    return 'unknown'
  }
  if (code === 'U') return 'unknown'
  return 'neutral'
}

/**
 * Các câu xác nhận ngắn tự nhiên được trình bày theo mạch câu khẳng định lồng dropdown.
 * Ngôi xưng thống nhất: "Đơn vị của tôi" hoặc "Đơn vị" (không dùng "đơn vị của bạn").
 */
export const CLOZE_TEMPLATES: Record<string, ClozeSpec> = {
  S02: {
    before: 'Hiện tại, hoạt động này ',
    after: ' dấu hiệu rò rỉ dữ liệu, lộ mật khẩu quản trị hoặc sự cố an ninh mạng.',
    placeholder: 'chọn tình trạng',
    order: ['N', 'Y', 'U'],
    labels: { N: 'không có', Y: 'đang có', U: 'chưa rõ' },
  },
  D03: {
    before: 'Đơn vị của tôi ',
    after: ' quy trình quản lý và kiểm tra chất lượng dữ liệu.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'đã có', N: 'chưa có', U: 'chưa rõ' },
  },
  D04: {
    before: 'Đơn vị của tôi ',
    after: ' đánh giá rủi ro và áp dụng biện pháp bảo vệ nhóm dữ liệu này.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'đã thực hiện', N: 'chưa thực hiện', U: 'chưa rõ' },
  },
  D05: {
    before: 'Đơn vị ',
    after: ' cách tiếp nhận và xử lý yêu cầu thu hồi, xóa hoặc hủy dữ liệu.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'đã có', N: 'chưa có', U: 'chưa rõ' },
  },
  D06: {
    before: 'Nhóm dữ liệu này ',
    after: ' được lưu ngoài Việt Nam, chuyển cho bên nước ngoài hoặc xử lý trên nền tảng nước ngoài.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có', N: 'không', U: 'chưa rõ' },
  },
  P01: {
    before: 'Nhóm dữ liệu này ',
    after: ' giúp nhận diện một cá nhân cụ thể (như họ tên, số điện thoại, email).',
    placeholder: 'chọn khả năng',
    labels: { Y: 'có thể', N: 'không thể', U: 'chưa rõ' },
  },
  P03: {
    before: 'Hoạt động này ',
    after: ' dữ liệu cá nhân nhạy cảm (như sức khỏe, tài chính, vị trí hoặc hành vi trực tuyến).',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có chứa', N: 'không chứa', U: 'chưa rõ' },
  },
  P04: {
    before: 'Đơn vị của tôi ',
    after: ' mục đích cụ thể và giới hạn xử lý dữ liệu trong đúng phạm vi đó.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'đã xác định', N: 'chưa xác định', U: 'chưa rõ' },
  },
  P07: {
    before: 'Hoạt động này ',
    after: ' khâu thu thập dữ liệu cá nhân do đơn vị quyết định.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có', N: 'không', U: 'chưa rõ' },
  },
  P10: {
    before: 'Đơn vị ',
    after: ' bằng chứng kiểm chứng được ai đồng ý, khi nào và đồng ý nội dung gì.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có lưu', N: 'chưa lưu', U: 'chưa rõ' },
  },
  P11: {
    before: 'Khi xin đồng ý, đơn vị ',
    after: ' rõ đây là dữ liệu cá nhân nhạy cảm.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có thông báo', N: 'chưa thông báo', U: 'chưa rõ' },
  },
  E02: {
    before: 'Đơn vị của tôi ',
    after: ' kinh doanh dịch vụ xử lý dữ liệu cá nhân thuộc Điều 21 NĐ 356.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có', N: 'không', U: 'chưa rõ' },
  },
  E03: {
    before: 'Trên toàn đơn vị, chúng tôi ',
    after: ' trực tiếp xử lý dữ liệu cá nhân nhạy cảm.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có', N: 'không', U: 'chưa rõ' },
  },
  E04: {
    before: 'Cộng dồn từ khi hoạt động đến nay, đơn vị ',
    after: ' mốc 100.000 người khác nhau.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'đã đạt từ', N: 'chưa đạt', U: 'chưa rõ' },
  },
  E07: {
    before: 'Đơn vị của tôi ',
    after: ' người hoặc bộ phận phụ trách bảo vệ dữ liệu cá nhân (hoặc thuê đơn vị dịch vụ).',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'đã bố trí', N: 'chưa bố trí', U: 'chưa rõ' },
  },
  C01: {
    before: 'Đơn vị của tôi ',
    after: ' dịch vụ đám mây (cloud) để lưu trữ hoặc xử lý dữ liệu cá nhân này.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có dùng', N: 'không dùng', U: 'chưa rõ' },
  },
  C02: {
    before: 'Dữ liệu cá nhân trên đám mây ',
    after: ' khi lưu trữ, kể cả các bản sao lưu.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'được mã hóa', N: 'chưa mã hóa', U: 'chưa rõ' },
  },
  C03: {
    before: 'Dữ liệu cá nhân ',
    after: ' khi truyền qua các kết nối dịch vụ đám mây.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'được mã hóa', N: 'chưa mã hóa', U: 'chưa rõ' },
  },
  C04: {
    before: 'Đơn vị ',
    after: ' chặt chẽ và kiểm soát truy cập trái phép vào dữ liệu trên đám mây.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'đã phân quyền', N: 'chưa phân quyền', U: 'chưa rõ' },
  },
  C07: {
    before: 'Hợp đồng đám mây ',
    after: ' việc chấp hành pháp luật Việt Nam về bảo vệ dữ liệu cá nhân.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có nêu rõ', N: 'chưa nêu', U: 'chưa rõ' },
  },
  A01: {
    before: 'Hoạt động này ',
    after: ' công cụ AI để xử lý dữ liệu khách hàng hoặc nhân sự.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có dùng', N: 'không dùng', U: 'chưa rõ' },
  },
  A03: {
    before: 'Hệ thống AI ',
    after: ' tự động xử lý dữ liệu cá nhân trong hoạt động này.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có', N: 'không', U: 'chưa rõ' },
  },
  X02: {
    before: 'Từ Việt Nam, đơn vị ',
    after: ' dữ liệu cá nhân cho tổ chức hoặc cá nhân ở nước ngoài.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có chuyển', N: 'không chuyển', U: 'chưa rõ' },
  },
  X03: {
    before: 'Dữ liệu cá nhân thu thập tại Việt Nam ',
    after: ' nền tảng ngoài Việt Nam để xử lý.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có đưa lên', N: 'không đưa lên', U: 'chưa rõ' },
  },
  N01: {
    before: 'Đơn vị của tôi ',
    after: ' website, ứng dụng hoặc dịch vụ trực tuyến cho người dùng tại Việt Nam.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có cung cấp', N: 'không cung cấp', U: 'chưa rõ' },
  },
  N02: {
    before: 'Đơn vị của tôi ',
    after: ' phương án ứng cứu khẩn cấp khi dịch vụ gặp sự cố an ninh mạng.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'đã có', N: 'chưa có', U: 'chưa rõ' },
  },
  N03: {
    before: 'Đơn vị ',
    after: ' người dùng về rủi ro và hướng dẫn phòng ngừa an toàn khi dùng dịch vụ.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'đã cảnh báo', N: 'chưa cảnh báo', U: 'chưa rõ' },
  },
  H03: {
    before: 'Đơn vị của tôi ',
    after: ' người hoặc bộ phận phụ trách an ninh mạng phù hợp với cấp độ hệ thống.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'đã bố trí', N: 'chưa bố trí', U: 'chưa rõ' },
  },
  H05: {
    before: 'Đơn vị ',
    after: ' hồ sơ đề xuất cấp độ an toàn cho hệ thống đang vận hành.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'đã lập', N: 'chưa lập', U: 'chưa rõ' },
  },
}
