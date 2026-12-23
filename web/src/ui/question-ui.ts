// ============================================================================
// CẤU HÌNH TRÌNH BÀY CÂU HỎI, CHUYÊN ĐỀ THÍCH ỨNG & HỆ MÀU NGỮ NGHĨA
// ----------------------------------------------------------------------------
// Tách biệt khỏi logic pháp lý trong data/catalog.json và Lean 4.
// ADR-005: Focus Canvas 1 quyết định/màn, 7 chuyên đề thích ứng, 4 Phiếu nhận
// diện thực tế nằm phía trên lõi 74 biến Lean 4. Không còn câu lồng dropdown.
// ============================================================================

import { CHECKLISTS, type ChecklistId } from '../operational-profile'

export type AnswerPolarity = 'neutral' | 'readiness' | 'incident'
export type AnswerTone = 'neutral' | 'positive' | 'gap' | 'danger' | 'caution' | 'unknown'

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

export const QUESTION_DISPLAY_TITLES: Record<string, string> = {
  S01: 'Đơn vị của bạn (doanh nghiệp, hộ kinh doanh, nhóm làm việc hoặc cá nhân ngoài khu vực nhà nước) đang hoạt động hoặc chuẩn bị ra mắt tại Việt Nam?',
  S02: 'Hiện tại, trên toàn đơn vị có dấu hiệu rò rỉ dữ liệu, lộ mật khẩu quản trị hoặc sự cố an ninh mạng nào không?',
  S03: 'Chủ thể nào trực tiếp đứng tên vận hành toàn bộ hoạt động số của đơn vị tại Việt Nam?',
  S04: 'Đơn vị hiện đang ở giai đoạn hoạt động nào?',
  D01: 'Trong toàn bộ hoạt động số, đơn vị giữ vai trò gì đối với dữ liệu số của mình?',
  D02: 'Dữ liệu số của đơn vị đã được phân loại theo mức độ quan trọng chưa?',
  D04: 'Đơn vị của tôi đã đánh giá rủi ro và áp dụng biện pháp bảo vệ các nhóm dữ liệu số chưa?',
  P01: 'Trong toàn bộ hoạt động số, đơn vị có xử lý thông tin giúp nhận diện một cá nhân cụ thể không?',
  P02: 'Trong toàn bộ hoạt động số, đơn vị giữ vai trò gì khi xử lý dữ liệu cá nhân?',
  P03: 'Trong toàn bộ hoạt động số, đơn vị có xử lý dữ liệu cá nhân nhạy cảm không?',
  P07: 'Đơn vị có hoạt động tự quyết định việc thu thập dữ liệu cá nhân không?',
  P13: 'Đơn vị có chuyển giao dữ liệu cá nhân nhạy cảm cho bên khác theo Điều 7 NĐ 356 không?',
  E04: 'Cộng dồn trên toàn đơn vị từ khi hoạt động đến nay, đã xử lý dữ liệu cá nhân của ít nhất 100.000 người khác nhau chưa?',
  C01: 'Đơn vị của tôi có dùng dịch vụ đám mây (cloud) để lưu trữ hoặc xử lý dữ liệu cá nhân không?',
  C06: 'Các hợp đồng đám mây có ghi rõ luồng dữ liệu, vai trò trách nhiệm và yêu cầu bảo mật không?',
  A01: 'Đơn vị của tôi có dùng công cụ AI trong bất kỳ hoạt động nào liên quan tới dữ liệu khách hàng hoặc nhân sự không?',
  A03: 'Trong đơn vị có hệ thống AI tự động xử lý dữ liệu cá nhân không?',
  A13: 'Đơn vị đã xác định kỳ đánh giá tuân thủ bảo vệ dữ liệu cá nhân hằng năm cho việc dùng AI chưa?',
  A05: 'Trong toàn bộ hoạt động số, đơn vị giữ vai trò nào đối với công cụ hoặc hệ thống AI đang sử dụng?',
  A06: 'Hệ thống AI có mức rủi ro cao nhất (hoặc mới nhất) của đơn vị bắt đầu vận hành từ thời điểm nào?',
  X01: 'Dữ liệu cá nhân của toàn đơn vị được lưu trữ ở đâu?',
  D06: 'Đơn vị có dữ liệu quan trọng hoặc cốt lõi được lưu ngoài Việt Nam, chuyển cho bên nước ngoài hoặc xử lý trên nền tảng nước ngoài không?',
  X05: 'Việc chuyển dữ liệu ra nước ngoài của đơn vị có dấu hiệu thuộc trường hợp miễn trừ khác không?',
  N04: 'Dịch vụ trực tuyến của đơn vị đang xử lý nhóm thông tin nào của người dùng tại Việt Nam theo khoản 1 Điều 19 NĐ 333?',
  H02: 'Đơn vị giữ vai trò gì đối với hệ thống thông tin đặt tại Việt Nam?',
}

export function getQuestionDisplayTitle(id: string, fallback: string): string {
  if (id in CHECKLISTS) return CHECKLISTS[id as ChecklistId].title
  return QUESTION_DISPLAY_TITLES[id] ?? fallback
}

export function getQuestionShortLabel(questionId: string, fallback: string): string {
  if (questionId in CHECKLISTS) return CHECKLISTS[questionId as ChecklistId].shortLabel
  return QUESTION_SHORT_LABELS[questionId] ?? fallback
}

export interface SurveyChapterDef {
  id: number
  num: string
  short: string
  title: string
  briefNote: string
  items: readonly string[]
}

export const SURVEY_CHAPTERS: readonly SurveyChapterDef[] = [
  {
    id: 1,
    num: '01',
    short: 'Bối cảnh',
    title: 'Bối cảnh & nhận diện đơn vị',
    briefNote: 'Chủ thể, giai đoạn, sự cố khẩn và 4 phiếu nhận diện dữ liệu, đám mây, AI, dịch vụ trực tuyến.',
    items: ['S03', 'S04', 'S02', 'CHK_DATA', 'CHK_CLOUD', 'CHK_AI', 'CHK_ONLINE', 'H01'],
  },
  {
    id: 2,
    num: '02',
    short: 'Dữ liệu cá nhân',
    title: 'Bảo vệ dữ liệu cá nhân',
    briefNote: 'Vai trò xử lý, mục đích, đồng ý hợp lệ, bằng chứng và chuyển giao nhạy cảm.',
    items: ['P02', 'P04', 'P05', 'P06', 'P07', 'P08', 'P09', 'P10', 'P11', 'P12', 'P13', 'P14'],
  },
  {
    id: 3,
    num: '03',
    short: 'Quy mô & hồ sơ',
    title: 'Quy mô, miễn trừ & đầu mối',
    briefNote: 'Kiểm tra điều kiện miễn trừ hẹp Điều 38, hồ sơ đánh giá tác động và đầu mối phụ trách.',
    items: ['E01', 'E02', 'E03', 'E04', 'E05', 'E06', 'E07'],
  },
  {
    id: 4,
    num: '04',
    short: 'Đám mây',
    title: 'Dịch vụ đám mây',
    briefNote: 'Mã hóa lưu trữ & truyền tải, phân quyền truy cập và điều khoản hợp đồng đám mây.',
    items: ['C02', 'C03', 'C04', 'C05', 'C06', 'C07', 'C08', 'C09'],
  },
  {
    id: 5,
    num: '05',
    short: 'Trí tuệ nhân tạo',
    title: 'Trí tuệ nhân tạo (AI)',
    briefNote: 'Đánh giá rủi ro dữ liệu AI, xử lý tự động, phân loại và thông báo hệ thống AI.',
    items: ['A02', 'A03', 'A04', 'A13', 'A14', 'A05', 'A06', 'A07', 'A08', 'A09', 'A10', 'A11', 'A12'],
  },
  {
    id: 6,
    num: '06',
    short: 'Dữ liệu & Chuyển QG',
    title: 'Quản trị dữ liệu & Chuyển ra nước ngoài',
    briefNote: 'Phân loại dữ liệu số, quản trị chất lượng và hồ sơ chuyển dữ liệu xuyên biên giới.',
    items: ['D01', 'D02', 'D03', 'D04', 'D05', 'X01', 'X02', 'X03', 'D06', 'X04', 'X05', 'X06', 'X07'],
  },
  {
    id: 7,
    num: '07',
    short: 'An ninh mạng',
    title: 'An ninh mạng & Hệ thống tại VN',
    briefNote: 'Ứng cứu sự cố, lưu trữ trong nước, nhật ký 12 tháng và cấp độ an toàn hệ thống.',
    items: ['N02', 'N03', 'N04', 'N05', 'N06', 'N07', 'N08', 'H02', 'H03', 'H04', 'H05'],
  },
]

export interface SurveyScreen {
  key: string
  chapterId: number
}

export interface ActiveSurveyChapter extends SurveyChapterDef {
  activeItems: string[]
}

export interface SurveySequence {
  activeChapters: ActiveSurveyChapter[]
  screens: SurveyScreen[]
}

export function buildSurveySequence(
  visible: readonly string[],
  answers: Record<string, string | undefined>,
): SurveySequence {
  const visSet = new Set(visible)
  const activeChapters: ActiveSurveyChapter[] = []
  const screens: SurveyScreen[] = []
  for (const chap of SURVEY_CHAPTERS) {
    const activeItems: string[] = []
    for (const key of chap.items) {
      if (key in CHECKLISTS) {
        const def = CHECKLISTS[key as ChecklistId]
        if (def.when && !def.when({ visible, answers })) continue
        activeItems.push(key)
      } else if (visSet.has(key)) {
        activeItems.push(key)
      }
    }
    if (!activeItems.length) continue
    activeChapters.push({ ...chap, activeItems })
    for (const key of activeItems) screens.push({ key, chapterId: chap.id })
  }
  return { activeChapters, screens }
}

export function chapterOfScreen(key: string): SurveyChapterDef | undefined {
  if (key in CHECKLISTS) return SURVEY_CHAPTERS.find(c => c.items.includes(key))
  const direct = SURVEY_CHAPTERS.find(c => c.items.includes(key))
  if (direct) return direct
  // Mapped Lean variables (P01/P03/C01/A01/N01) are answered inside Chapter 1 checklists.
  if (['P01', 'P03', 'C01', 'A01', 'N01'].includes(key)) return SURVEY_CHAPTERS[0]
  return undefined
}

export function chapterNumOfScreen(key: string): number {
  return chapterOfScreen(key)?.id ?? 1
}

export const STAGE_1_WEIGHT = 0.30
export const STAGE_2_WEIGHT = 0.70

export interface ProgressTick {
  position: number
  isStageBoundary: boolean
}

export interface SurveyProgressInfo {
  rawRatio: number
  stage: 1 | 2
  chapter: ActiveSurveyChapter | undefined
  chapterPos: number
  chapterTotal: number
  chapterScreenPos: number
  chapterScreenTotal: number
  stage1Screens: SurveyScreen[]
  stage2Screens: SurveyScreen[]
  stage2Chapters: ActiveSurveyChapter[]
  ticks: ProgressTick[]
}

export function computeSurveyProgress(
  seq: SurveySequence,
  mode: 'briefing' | 'question' | 'roadmap',
  currentKey: string,
): SurveyProgressInfo {
  const stage1Screens = seq.screens.filter(s => s.chapterId === 1)
  const stage2Screens = seq.screens.filter(s => s.chapterId !== 1)
  const stage2Chapters = seq.activeChapters.filter(c => c.id !== 1)
  const hasStage2 = stage2Screens.length > 0

  const ticks: ProgressTick[] = []
  if (hasStage2) {
    ticks.push({ position: STAGE_1_WEIGHT, isStageBoundary: true })
    let cum = 0
    for (let i = 0; i < stage2Chapters.length - 1; i++) {
      cum += stage2Chapters[i].activeItems.length
      ticks.push({
        position: STAGE_1_WEIGHT + (cum / stage2Screens.length) * STAGE_2_WEIGHT,
        isStageBoundary: false,
      })
    }
  }

  let rawRatio = 0.03
  let stage: 1 | 2 = 1
  if (mode === 'roadmap') {
    rawRatio = hasStage2 ? STAGE_1_WEIGHT : 0.98
    stage = 2
  } else if (mode === 'question' && seq.screens.length > 0) {
    const s1Idx = stage1Screens.findIndex(s => s.key === currentKey)
    if (s1Idx >= 0) {
      stage = 1
      const weight = hasStage2 ? STAGE_1_WEIGHT : 0.98
      rawRatio = Math.min(weight, Math.max(0.04, ((s1Idx + 1) / stage1Screens.length) * weight))
    } else {
      const s2Idx = stage2Screens.findIndex(s => s.key === currentKey)
      stage = 2
      if (s2Idx >= 0) {
        rawRatio = Math.min(
          0.98,
          STAGE_1_WEIGHT + ((s2Idx + 1) / stage2Screens.length) * STAGE_2_WEIGHT,
        )
      }
    }
  }

  const chapter = mode === 'roadmap'
    ? stage2Chapters[0]
    : seq.activeChapters.find(c => c.activeItems.includes(currentKey)) ?? seq.activeChapters[0]
  const chapterPos = chapter ? Math.max(1, seq.activeChapters.findIndex(c => c.id === chapter.id) + 1) : 1
  const chapterTotal = Math.max(1, seq.activeChapters.length)
  const chapterScreenTotal = chapter ? Math.max(1, chapter.activeItems.length) : 1
  const chapterScreenIdx = chapter ? chapter.activeItems.indexOf(currentKey) : -1
  const chapterScreenPos = mode === 'roadmap' ? 0 : Math.max(1, chapterScreenIdx + 1)

  return {
    rawRatio,
    stage,
    chapter,
    chapterPos,
    chapterTotal,
    chapterScreenPos,
    chapterScreenTotal,
    stage1Screens,
    stage2Screens,
    stage2Chapters,
    ticks,
  }
}
