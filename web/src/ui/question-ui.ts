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
 * Nhãn chủ đề ngắn (2–4 từ) cho 74 câu hỏi trong thanh tiến độ bên trái,
 * giúp hiển thị trọn vẹn không bị cắt cụt bằng dấu "...".
 */
export const QUESTION_SHORT_LABELS: Record<string, string> = {
  // Bước 1: Bối cảnh đơn vị
  S01: 'Phạm vi áp dụng',
  S02: 'Sự cố an ninh mạng',
  S03: 'Chủ thể vận hành',
  S04: 'Giai đoạn hoạt động',

  // Bước 2: Quản lý dữ liệu
  D01: 'Vai trò với dữ liệu',
  D02: 'Phân loại dữ liệu',
  D03: 'Kiểm tra chất lượng',
  D04: 'Đánh giá rủi ro dữ liệu',
  D05: 'Yêu cầu thu hồi & xóa',

  // Bước 3: Dữ liệu cá nhân
  P01: 'Nhận diện cá nhân',
  P02: 'Vai trò xử lý',
  P03: 'Dữ liệu nhạy cảm',
  P04: 'Giới hạn mục đích',
  P05: 'Bảo mật dữ liệu nhạy cảm',
  P06: 'Quyền xem, sửa, xóa',
  P07: 'Khâu thu thập dữ liệu',
  P08: 'Căn cứ thu thập',
  P09: 'Thông báo & đồng ý',
  P10: 'Lưu bằng chứng đồng ý',
  P11: 'Báo rõ dữ liệu nhạy cảm',
  P12: 'Thỏa thuận bên giao',
  P13: 'Chuyển giao nhạy cảm',
  P14: 'Bảo mật khi chuyển giao',

  // Bước 4: Quy mô & miễn trừ
  E01: 'Quy mô doanh nghiệp',
  E02: 'Dịch vụ xử lý dữ liệu',
  E03: 'Xử lý nhạy cảm toàn đơn vị',
  E04: 'Mốc 100.000 cá nhân',
  E05: 'Chọn miễn trừ Luật 91',
  E06: 'Hồ sơ đánh giá tác động',
  E07: 'Người phụ trách dữ liệu',

  // Bước 5: Đám mây & AI
  C01: 'Dùng dịch vụ đám mây',
  C02: 'Mã hóa khi lưu trữ',
  C03: 'Mã hóa khi truyền tải',
  C04: 'Phân quyền đám mây',
  C05: 'Hợp đồng đám mây',
  C06: 'Bảo mật đám mây',
  C07: 'Chấp hành luật Việt Nam',
  C08: 'Phụ trách dữ liệu',
  C09: 'Thủ tục đám mây',
  A01: 'Dùng công cụ AI',
  A02: 'Đánh giá rủi ro AI',
  A03: 'AI xử lý tự động',
  A04: 'Thông báo & quyền từ chối',
  A13: 'Kỳ đánh giá hằng năm',
  A14: 'Hoàn thành đánh giá năm',
  A05: 'Vai trò với hệ thống AI',
  A06: 'Thời điểm vận hành AI',
  A07: 'Phân loại rủi ro AI',
  A08: 'Mức độ rủi ro AI',
  A09: 'Đối chiếu QĐ 33/2026',
  A10: 'Thông báo Bộ KH&CN',
  A11: 'Phát sinh rủi ro mới',
  A12: 'Phối hợp phân loại lại',

  // Bước 6: Chuyển ra nước ngoài
  X01: 'Nơi lưu trữ dữ liệu',
  X02: 'Chuyển cho bên nước ngoài',
  X03: 'Đưa lên nền tảng ngoại',
  D06: 'Chuyển dữ liệu quan trọng',
  X04: 'Chỉ lưu hồ sơ nhân sự',
  X05: 'Trường hợp miễn trừ khác',
  X06: 'Hồ sơ chuyển xuyên biên giới',
  X07: 'Thay đổi cần cập nhật',

  // Bước 7: An ninh mạng & Hệ thống thông tin
  N01: 'Cung cấp dịch vụ trực tuyến',
  N02: 'Phương án ứng cứu sự cố',
  N03: 'Cảnh báo rủi ro người dùng',
  N04: 'Nhóm thông tin NĐ 333',
  N05: 'Lưu trữ tại Việt Nam',
  N06: 'Phối hợp Bộ Công an',
  N07: 'Lưu nhật ký 12 tháng',
  N08: 'Kiểm tra lịch sử nhật ký',
  H01: 'Hệ thống thông tin tại VN',
  H02: 'Vai trò với hệ thống',
  H03: 'Phụ trách an ninh mạng',
  H04: 'Xác định cấp độ an toàn',
  H05: 'Hồ sơ đề xuất cấp độ',
}

export interface AdaptiveStepDef {
  id: number
  title: string
  questionIds: readonly string[]
  /** Optional gate condition on answers — step hidden if predicate returns false. */
  isEnabled?: (answers: Record<string, string | undefined>) => boolean
}

export const ADAPTIVE_STEPS: readonly AdaptiveStepDef[] = [
  {
    id: 1,
    title: 'Bức tranh đơn vị',
    questionIds: ['S01', 'S02', 'S03', 'S04', 'P01', 'C01', 'A01', 'N01', 'H01'],
  },
  {
    id: 2,
    title: 'Dữ liệu cá nhân',
    questionIds: ['P02', 'P03', 'P04', 'P05', 'P06', 'P07', 'P08', 'P09', 'P10', 'P11', 'P12', 'P13', 'P14'],
    isEnabled: a => a.P01 === 'Y',
  },
  {
    id: 3,
    title: 'Quy mô & miễn trừ',
    questionIds: ['E01', 'E02', 'E03', 'E04', 'E05', 'E06', 'E07'],
  },
  {
    id: 4,
    title: 'Dịch vụ đám mây',
    questionIds: ['C02', 'C03', 'C04', 'C05', 'C06', 'C07', 'C08', 'C09'],
    isEnabled: a => a.C01 === 'Y',
  },
  {
    id: 5,
    title: 'Trí tuệ nhân tạo (AI)',
    questionIds: ['A02', 'A03', 'A04', 'A13', 'A14', 'A05', 'A06', 'A07', 'A08', 'A09', 'A10', 'A11', 'A12'],
    isEnabled: a => a.A01 === 'Y',
  },
  {
    id: 6,
    title: 'Quản trị dữ liệu & Chuyển ra nước ngoài',
    questionIds: ['D01', 'D02', 'D03', 'D04', 'D05', 'X01', 'X02', 'X03', 'D06', 'X04', 'X05', 'X06', 'X07'],
  },
  {
    id: 7,
    title: 'An ninh mạng & Hệ thống tại VN',
    questionIds: ['N02', 'N03', 'N04', 'N05', 'N06', 'N07', 'N08', 'H02', 'H03', 'H04', 'H05'],
  },
]

export function getStepQuestionIds(
  stepDef: AdaptiveStepDef,
  visible: readonly string[],
  answers: Record<string, string | undefined>,
): string[] {
  if (stepDef.isEnabled && !stepDef.isEnabled(answers)) return []
  const visibleSet = new Set(visible)
  return stepDef.questionIds.filter(id => visibleSet.has(id))
}

export function getActiveAdaptiveSteps(
  visible: readonly string[],
  answers: Record<string, string | undefined>,
): AdaptiveStepDef[] {
  return ADAPTIVE_STEPS.filter(s => getStepQuestionIds(s, visible, answers).length > 0)
}

export function getAdaptiveStepForQuestion(questionId: string): number {
  const found = ADAPTIVE_STEPS.find(s => s.questionIds.includes(questionId))
  return found?.id ?? 1
}

export const QUESTION_DISPLAY_TITLES: Record<string, string> = {
  S01: 'Đơn vị của bạn (doanh nghiệp, hộ kinh doanh, nhóm làm việc hoặc cá nhân ngoài khu vực nhà nước) đang hoạt động hoặc chuẩn bị ra mắt tại Việt Nam?',
  S02: 'Hiện tại, trên toàn đơn vị có dấu hiệu rò rỉ dữ liệu, lộ mật khẩu quản trị hoặc sự cố an ninh mạng nào không?',
  S03: 'Chủ thể nào trực tiếp đứng tên vận hành toàn bộ hoạt động số của đơn vị tại Việt Nam?',
  S04: 'Đơn vị hiện đang ở giai đoạn hoạt động nào?',
  D02: 'Dữ liệu số của đơn vị đã được phân loại theo mức độ quan trọng chưa?',
  D04: 'Đơn vị của tôi đã đánh giá rủi ro và áp dụng biện pháp bảo vệ các nhóm dữ liệu số chưa?',
  P01: 'Trong toàn bộ hoạt động số, đơn vị có xử lý thông tin giúp nhận diện một cá nhân cụ thể không?',
  P03: 'Trong toàn bộ hoạt động số, đơn vị có xử lý dữ liệu cá nhân nhạy cảm không?',
  P07: 'Đơn vị có hoạt động tự quyết định việc thu thập dữ liệu cá nhân không?',
  P13: 'Đơn vị có chuyển giao dữ liệu cá nhân nhạy cảm cho bên khác theo Điều 7 NĐ 356 không?',
  E04: 'Cộng dồn trên toàn đơn vị từ khi hoạt động đến nay, đã xử lý dữ liệu cá nhân của ít nhất 100.000 người khác nhau chưa?',
  C01: 'Đơn vị của tôi có dùng dịch vụ đám mây (cloud) để lưu trữ hoặc xử lý dữ liệu cá nhân không?',
  C06: 'Các hợp đồng đám mây có ghi rõ luồng dữ liệu, vai trò trách nhiệm và yêu cầu bảo mật không?',
  A01: 'Đơn vị của tôi có dùng công cụ AI trong bất kỳ hoạt động nào liên quan tới dữ liệu khách hàng hoặc nhân sự không?',
  A03: 'Trong đơn vị có hệ thống AI tự động xử lý dữ liệu cá nhân không?',
  A13: 'Đơn vị đã xác định kỳ đánh giá tuân thủ bảo vệ dữ liệu cá nhân hằng năm cho việc dùng AI chưa?',
  A06: 'Hệ thống AI có mức rủi ro cao nhất (hoặc mới nhất) của đơn vị bắt đầu vận hành từ thời điểm nào?',
  X01: 'Dữ liệu cá nhân của toàn đơn vị được lưu trữ ở đâu?',
  D06: 'Đơn vị có dữ liệu quan trọng hoặc cốt lõi được lưu ngoài Việt Nam, chuyển cho bên nước ngoài hoặc xử lý trên nền tảng nước ngoài không?',
  X05: 'Việc chuyển dữ liệu ra nước ngoài của đơn vị có dấu hiệu thuộc trường hợp miễn trừ khác không?',
  H02: 'Đơn vị giữ vai trò gì đối với hệ thống thông tin đặt tại Việt Nam?',
}

export function getQuestionDisplayTitle(id: string, fallback: string): string {
  return QUESTION_DISPLAY_TITLES[id] ?? fallback
}

export function getQuestionShortLabel(questionId: string, fallback: string): string {
  return QUESTION_SHORT_LABELS[questionId] ?? fallback
}

/**
 * Các câu xác nhận ngắn tự nhiên được trình bày theo mạch câu khẳng định lồng dropdown.
 * Ngôi xưng thống nhất: "Đơn vị của tôi" hoặc "Đơn vị" (không dùng "đơn vị của bạn").
 */
export const CLOZE_TEMPLATES: Record<string, ClozeSpec> = {
  S02: {
    before: 'Hiện tại, trên toàn đơn vị ',
    after: ' dấu hiệu rò rỉ dữ liệu, lộ mật khẩu quản trị hoặc sự cố an ninh mạng nào.',
    placeholder: 'chọn tình trạng',
    order: ['N', 'Y', 'U'],
    labels: { N: 'không có', Y: 'đang có', U: 'chưa rõ có hay không' },
  },
  D03: {
    before: 'Đơn vị của tôi ',
    after: ' quy trình quản lý và kiểm tra chất lượng dữ liệu.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'đã có', N: 'chưa có', U: 'chưa rõ đã có chưa' },
  },
  D04: {
    before: 'Đơn vị của tôi ',
    after: ' đánh giá rủi ro và áp dụng biện pháp bảo vệ các nhóm dữ liệu số.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'đã thực hiện', N: 'chưa thực hiện', U: 'chưa rõ đã thực hiện chưa' },
  },
  D05: {
    before: 'Đơn vị ',
    after: ' cách tiếp nhận và xử lý yêu cầu thu hồi, xóa hoặc hủy dữ liệu.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'đã có', N: 'chưa có', U: 'chưa rõ đã có chưa' },
  },
  D06: {
    before: 'Dữ liệu quan trọng hoặc cốt lõi của đơn vị ',
    after: ' được lưu ngoài Việt Nam, xử lý trên nền tảng nước ngoài hoặc chuyển cho tổ chức, cá nhân nước ngoài (kể cả đang ở Việt Nam).',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có', N: 'không', U: 'chưa rõ có' },
  },
  P01: {
    before: 'Trong toàn bộ hoạt động số, đơn vị ',
    after: ' thông tin giúp nhận diện một cá nhân cụ thể (như họ tên, số điện thoại, email).',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có xử lý', N: 'không xử lý', U: 'chưa rõ có xử lý không' },
  },
  P03: {
    before: 'Trong toàn bộ hoạt động số, đơn vị ',
    after: ' dữ liệu cá nhân nhạy cảm (như sức khỏe, tài chính, vị trí hoặc hành vi trực tuyến).',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có xử lý', N: 'không xử lý', U: 'chưa rõ có xử lý không' },
  },
  P04: {
    before: 'Đơn vị của tôi ',
    after: ' mục đích cụ thể và giới hạn xử lý dữ liệu trong đúng phạm vi đó.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'đã xác định', N: 'chưa xác định', U: 'chưa rõ đã xác định chưa' },
  },
  P07: {
    before: 'Trên toàn đơn vị, chúng tôi ',
    after: ' hoạt động tự quyết định thu thập dữ liệu cá nhân.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có', N: 'không có', U: 'chưa rõ có hay không' },
  },
  P10: {
    before: 'Đơn vị ',
    after: ' bằng chứng kiểm chứng được ai đồng ý, khi nào và đồng ý nội dung gì.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có lưu', N: 'chưa lưu', U: 'chưa rõ có lưu không' },
  },
  P11: {
    before: 'Khi xin đồng ý, đơn vị ',
    after: ' rõ đây là dữ liệu cá nhân nhạy cảm.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có thông báo', N: 'chưa thông báo', U: 'chưa rõ đã thông báo chưa' },
  },
  E02: {
    before: 'Đơn vị của tôi ',
    after: ' kinh doanh dịch vụ xử lý dữ liệu cá nhân thuộc Điều 21 NĐ 356.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có', N: 'không', U: 'chưa rõ có' },
  },
  E03: {
    before: 'Trên toàn đơn vị, chúng tôi ',
    after: ' trực tiếp xử lý dữ liệu cá nhân nhạy cảm.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có', N: 'không', U: 'chưa rõ có' },
  },
  E04: {
    before: 'Cộng dồn trên toàn đơn vị từ khi hoạt động đến nay, chúng tôi ',
    after: ' mốc 100.000 người khác nhau.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'đã đạt từ', N: 'chưa đạt', U: 'chưa rõ đã đạt chưa' },
  },
  E07: {
    before: 'Đơn vị của tôi ',
    after: ' người hoặc bộ phận phụ trách bảo vệ dữ liệu cá nhân (hoặc thuê đơn vị dịch vụ).',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'đã bố trí', N: 'chưa bố trí', U: 'chưa rõ đã bố trí chưa' },
  },
  C01: {
    before: 'Đơn vị của tôi ',
    after: ' dịch vụ đám mây (cloud) để lưu trữ hoặc xử lý dữ liệu cá nhân.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có dùng', N: 'không dùng', U: 'chưa rõ có dùng không' },
  },
  C02: {
    before: 'Dữ liệu cá nhân trên đám mây ',
    after: ' khi lưu trữ, kể cả các bản sao lưu.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'được mã hóa', N: 'chưa mã hóa', U: 'chưa rõ đã mã hóa chưa' },
  },
  C03: {
    before: 'Dữ liệu cá nhân ',
    after: ' khi truyền qua các kết nối dịch vụ đám mây.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'được mã hóa', N: 'chưa mã hóa', U: 'chưa rõ đã mã hóa chưa' },
  },
  C04: {
    before: 'Đơn vị ',
    after: ' chặt chẽ và kiểm soát truy cập trái phép vào dữ liệu trên đám mây.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'đã phân quyền', N: 'chưa phân quyền', U: 'chưa rõ đã phân quyền chưa' },
  },
  C05: {
    before: 'Đơn vị ',
    after: ' bên đứng tên ký hợp đồng (hoặc chấp nhận điều khoản dịch vụ) với nhà cung cấp đám mây.',
    placeholder: 'chọn vai trò',
    labels: { Y: 'là', N: 'không phải', U: 'chưa rõ có phải' },
  },
  C07: {
    before: 'Hợp đồng đám mây ',
    after: ' việc chấp hành pháp luật Việt Nam về bảo vệ dữ liệu cá nhân.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có nêu rõ', N: 'chưa nêu', U: 'chưa rõ có nêu không' },
  },
  C08: {
    before: 'Đơn vị ',
    after: ' thông tin người hoặc bộ phận bảo vệ dữ liệu cá nhân liên quan đến hợp đồng đám mây.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'đã cung cấp', N: 'chưa cung cấp', U: 'chưa rõ đã cung cấp chưa' },
  },
  A01: {
    before: 'Trong toàn bộ hoạt động số, đơn vị ',
    after: ' công cụ AI để xử lý dữ liệu khách hàng hoặc nhân sự.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có dùng', N: 'không dùng', U: 'chưa rõ có dùng không' },
  },
  A02: {
    before: 'Đơn vị ',
    after: ' rủi ro khi dùng AI xử lý dữ liệu cá nhân để chọn biện pháp bảo vệ.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'đã đánh giá', N: 'chưa đánh giá', U: 'chưa rõ đã đánh giá chưa' },
  },
  A03: {
    before: 'Trong đơn vị ',
    after: ' hệ thống AI tự động xử lý dữ liệu cá nhân.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có', N: 'không có', U: 'chưa rõ có hay không' },
  },
  A07: {
    before: 'Bên cung cấp ',
    after: ' mức độ rủi ro của hệ thống AI trước khi đưa vào sử dụng.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'đã tự phân loại', N: 'chưa phân loại', U: 'chưa rõ đã phân loại chưa' },
  },
  A10: {
    before: 'Bên cung cấp ',
    after: ' kết quả phân loại rủi ro tới Bộ Khoa học và Công nghệ trước khi đưa vào sử dụng.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'đã thông báo', N: 'chưa thông báo', U: 'chưa rõ đã thông báo chưa' },
  },
  A11: {
    before: 'Việc chỉnh sửa hoặc tích hợp thêm của đơn vị triển khai ',
    after: ' rủi ro mới hoặc cao hơn công bố ban đầu.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có làm phát sinh', N: 'không phát sinh', U: 'chưa rõ có phát sinh không' },
  },
  A12: {
    before: 'Đơn vị ',
    after: ' với bên cung cấp để rà soát và phân loại lại rủi ro.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'đã phối hợp', N: 'chưa phối hợp', U: 'chưa rõ đã phối hợp chưa' },
  },
  A14: {
    before: 'Đơn vị ',
    after: ' đánh giá tuân thủ hằng năm cho kỳ cần kiểm tra này.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'đã hoàn thành', N: 'chưa hoàn thành', U: 'chưa rõ đã hoàn thành chưa' },
  },
  X02: {
    before: 'Từ Việt Nam, đơn vị ',
    after: ' dữ liệu cá nhân cho tổ chức hoặc cá nhân ở nước ngoài.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có chuyển', N: 'không chuyển', U: 'chưa rõ có chuyển không' },
  },
  X03: {
    before: 'Dữ liệu cá nhân thu thập tại Việt Nam ',
    after: ' nền tảng ngoài Việt Nam để xử lý.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có đưa lên', N: 'không đưa lên', U: 'chưa rõ có đưa lên không' },
  },
  X04: {
    before: 'Toàn bộ việc chuyển dữ liệu này ',
    after: ' để lưu trên đám mây hồ sơ người lao động của chính tổ chức.',
    placeholder: 'chọn phạm vi',
    labels: { Y: 'chỉ dùng', N: 'không chỉ dùng', U: 'chưa rõ có chỉ dùng' },
  },
  X05: {
    before: 'Việc chuyển dữ liệu ra nước ngoài của đơn vị ',
    after: ' dấu hiệu thuộc trường hợp miễn trừ khác.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có', N: 'không có', U: 'chưa rõ có hay không' },
  },
  X07: {
    before: 'Nội dung trong các hồ sơ đã gửi ',
    after: ' thay đổi hoặc phát sinh sự kiện phải cập nhật.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có', N: 'không có', U: 'chưa rõ có hay không' },
  },
  N01: {
    before: 'Đơn vị của tôi ',
    after: ' website, ứng dụng hoặc dịch vụ trực tuyến cho người dùng tại Việt Nam.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có cung cấp', N: 'không cung cấp', U: 'chưa rõ có cung cấp không' },
  },
  N02: {
    before: 'Đơn vị của tôi ',
    after: ' phương án ứng cứu khẩn cấp khi dịch vụ gặp sự cố an ninh mạng.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'đã có', N: 'chưa có', U: 'chưa rõ đã có chưa' },
  },
  N03: {
    before: 'Đơn vị ',
    after: ' người dùng về rủi ro và hướng dẫn phòng ngừa an toàn khi dùng dịch vụ.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'đã cảnh báo', N: 'chưa cảnh báo', U: 'chưa rõ đã cảnh báo chưa' },
  },
  N05: {
    before: 'Các dữ liệu thuộc danh mục nêu trên ',
    after: ' tại Việt Nam và truy xuất kịp thời khi cần.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'được lưu trữ', N: 'chưa lưu trữ', U: 'chưa rõ đã lưu trữ chưa' },
  },
  N06: {
    before: 'Đơn vị ',
    after: ' với lực lượng chuyên trách Bộ Công an để xác nhận các loại dữ liệu thực tế đang xử lý.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'đã phối hợp', N: 'chưa phối hợp', U: 'chưa rõ đã phối hợp chưa' },
  },
  N07: {
    before: 'Đơn vị ',
    after: ' lưu ít nhất 12 tháng cho nhật ký hệ thống phục vụ xác minh, điều tra an ninh mạng.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'đã cài đặt', N: 'chưa cài đặt', U: 'chưa rõ đã cài đặt chưa' },
  },
  H01: {
    before: 'Đơn vị ',
    after: ' hệ thống thông tin đặt tại Việt Nam phục vụ cơ quan nhà nước hoặc cung cấp dịch vụ trực tuyến cho khách hàng.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'có', N: 'không có', U: 'chưa rõ có hay không' },
  },
  H03: {
    before: 'Đơn vị của tôi ',
    after: ' người hoặc bộ phận phụ trách an ninh mạng phù hợp với cấp độ hệ thống.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'đã bố trí', N: 'chưa bố trí', U: 'chưa rõ đã bố trí chưa' },
  },
  H05: {
    before: 'Đơn vị ',
    after: ' hồ sơ đề xuất cấp độ an toàn cho hệ thống đang vận hành.',
    placeholder: 'chọn tình trạng',
    labels: { Y: 'đã lập', N: 'chưa lập', U: 'chưa rõ đã lập chưa' },
  },
}
