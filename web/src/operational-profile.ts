// ============================================================================
// PHIẾU NHẬN DIỆN THỰC TẾ (ADR-005)
// ----------------------------------------------------------------------------
// 4 phiếu chọn nhiều mục đời thường ánh xạ minh bạch sang các biến Lean 4
// (P01/P03, C01, A01, N01) mà không thay đổi lõi policy schemaVersion=4.
// RAM-only, pure data — zero DOM / zero storage / zero network.
// ============================================================================

export type ChecklistId = 'CHK_DATA' | 'CHK_CLOUD' | 'CHK_AI' | 'CHK_ONLINE'

export const CLOUD_UNSPECIFIED_SELECTION = 'cloud_unspecified'

export interface ChecklistItem {
  id: string
  label: string
  hint: string
  kind: string
  exclusive?: boolean
}

export interface ChecklistNormView {
  visible: readonly string[]
  answers: Record<string, string | undefined>
}

export interface ChecklistDef {
  id: ChecklistId
  chapterId: number
  shortLabel: string
  title: string
  subtitle: string
  legalNote: string
  cites: string
  targets: readonly string[]
  when?: (norm: ChecklistNormView) => boolean
  items: readonly ChecklistItem[]
  derive(selected: readonly string[]): Record<string, string> | null
  summary(selected: readonly string[]): string
  hydrateFromAnswers(a: Record<string, string | undefined>): string[]
}

export type ChecklistSelections = Record<ChecklistId, string[]>

export interface OperationalProfileGroup {
  id: ChecklistId
  label: string
  summary: string
  items: string[]
}

export interface OperationalProfile {
  groups: OperationalProfileGroup[]
  itemLabels: string[]
}

export const CHECKLISTS: Record<ChecklistId, ChecklistDef> = {
  CHK_DATA: {
    id: 'CHK_DATA',
    chapterId: 1,
    shortLabel: 'Nhóm dữ liệu đang lưu',
    title: 'Đơn vị đang lưu hoặc xử lý những nhóm thông tin nào của khách hàng, người dùng hay nhân sự?',
    subtitle: 'Chọn tất cả các mục đang phát sinh trong thực tế. Hệ thống tự xác định phạm vi dữ liệu cá nhân cơ bản và nhạy cảm (Luật 91 & Điều 4 NĐ 356).',
    legalNote: 'Chỉ cần có thông tin giúp nhận diện một cá nhân cụ thể là kích hoạt nhánh Dữ liệu cá nhân (P01). Nhóm sức khỏe, tài chính, vị trí GPS hoặc theo dõi hành vi trên mạng thuộc Dữ liệu cá nhân nhạy cảm (P03), yêu cầu bảo mật chặt hơn và có thể làm mất miễn trừ quy mô nhỏ theo Điều 38.',
    cites: 'Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 (Điều 2, Điều 38) · Nghị định 356/2025/NĐ-CP (Điều 4)',
    targets: ['P01', 'P03'],
    items: [
      { id: 'basic_contact', label: 'Họ tên, số điện thoại, email, địa chỉ liên hệ', hint: 'Sổ khách hàng, đơn hàng, danh bạ nhân sự', kind: 'personal' },
      { id: 'basic_id', label: 'Số CCCD / hộ chiếu, tài khoản đăng nhập, lịch sử mua hàng', hint: 'Hồ sơ lao động, thành viên website hoặc app', kind: 'personal' },
      { id: 'sens_health', label: 'Hồ sơ sức khỏe, khám chữa bệnh, đơn thuốc hoặc sinh trắc học', hint: 'Phòng khám, spa trị liệu, chấm công khuôn mặt/vân tay', kind: 'sensitive' },
      { id: 'sens_finance', label: 'Thông tin tài chính, số thẻ / tài khoản ngân hàng, giao dịch thanh toán', hint: 'Lưu thông tin tài khoản khách hoặc đối soát thanh toán', kind: 'sensitive' },
      { id: 'sens_location', label: 'Vị trí địa lý thực tế (GPS giao hàng, chấm công định vị)', hint: 'Theo dõi tọa độ thiết bị của khách hàng hoặc nhân viên', kind: 'sensitive' },
      { id: 'sens_behavior', label: 'Theo dõi hành vi dùng website/app (Analytics, Pixel, ghi lại phiên)', hint: 'Theo Điều 4 NĐ 356 — thường có sẵn trong mẫu website', kind: 'sensitive' },
      { id: 'none', label: 'Không lưu bất kỳ thông tin nào nhận diện được cá nhân', hint: 'Chỉ xử lý số liệu sản phẩm, kho hàng hoặc dữ liệu kỹ thuật ẩn danh hoàn toàn', exclusive: true, kind: 'none' },
      { id: 'unsure', label: 'Chưa rõ đơn vị đang lưu những nhóm thông tin nào', hint: 'Ghi nhận Chưa rõ để nhắc kiểm tra lại trên báo cáo', exclusive: true, kind: 'unsure' },
    ],
    derive(selected): Record<string, string> | null {
      if (!selected.length) return null
      if (selected.includes('none')) return { P01: 'N' }
      if (selected.includes('unsure')) return { P01: 'U' }
      const hasSensitive = selected.some(id => id.startsWith('sens_'))
      return { P01: 'Y', P03: hasSensitive ? 'Y' : 'N' }
    },
    summary(selected) {
      if (!selected.length) return 'Chọn ít nhất 1 mục thực tế bên trên để xác định nhóm dữ liệu phù hợp.'
      if (selected.includes('none')) return 'Ghi nhận tự khai: Không xử lý dữ liệu cá nhân — tự động ẩn toàn bộ chương Dữ liệu cá nhân & Đám mây cá nhân.'
      if (selected.includes('unsure')) return 'Ghi nhận tự khai: Chưa rõ phạm vi dữ liệu cá nhân — sẽ nhắc kiểm tra trên trang Kết quả.'
      const hasSens = selected.some(id => id.startsWith('sens_'))
      return hasSens
        ? 'Ghi nhận tự khai: Có dữ liệu cá nhân và có dữ liệu nhạy cảm — bật nhóm kiểm soát bảo mật riêng.'
        : 'Ghi nhận tự khai: Có dữ liệu cá nhân cơ bản, chưa ghi nhận dữ liệu nhạy cảm.'
    },
    hydrateFromAnswers(a) {
      if (a.P01 === 'N') return ['none']
      if (a.P01 === 'U') return ['unsure']
      if (a.P01 === 'Y') {
        if (a.P03 === 'Y') return ['basic_contact', 'sens_behavior']
        return ['basic_contact', 'basic_id']
      }
      return []
    },
  },

  CHK_CLOUD: {
    id: 'CHK_CLOUD',
    chapterId: 1,
    shortLabel: 'Hạ tầng đám mây & lưu trữ',
    title: 'Đơn vị đang lưu dữ liệu khách hàng hoặc nhân sự trên những công cụ, hạ tầng nào?',
    subtitle: 'Chọn tất cả công cụ đang sử dụng (kể cả bản miễn phí hoặc sao lưu tự động). Nếu không dùng đám mây, chọn mục tương ứng bên dưới.',
    legalNote: 'Dịch vụ đám mây theo Điều 12 NĐ 356 bao gồm Google Drive/Workspace, phần mềm bán hàng/CRM trực tuyến, dịch vụ gửi email và nền tảng cloud/BaaS (AWS, Supabase, Vercel...). Việc chọn đúng giúp mở hoặc ẩn 8 câu kiểm tra mã hóa, phân quyền và hợp đồng đám mây.',
    cites: 'Nghị định 356/2025/NĐ-CP (Điều 12) · Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 (Điều 30)',
    targets: ['C01'],
    when(norm) {
      return norm.visible.includes('C01')
    },
    items: [
      { id: 'cloud_office', label: 'Google Workspace / Google Drive / OneDrive / Dropbox', hint: 'Lưu file danh sách khách, bảng lương, chứng từ trực tuyến', kind: 'cloud' },
      { id: 'cloud_saas', label: 'Phần mềm bán hàng, CRM, kế toán trực tuyến', hint: 'KiotViet, Sapo, Haravan, MISA online, HubSpot, Notion…', kind: 'cloud' },
      { id: 'cloud_infra', label: 'Nền tảng cloud / BaaS nước ngoài (AWS, GCP, Supabase, Vercel, Firebase…)', hint: 'Thường kéo theo nghĩa vụ đánh giá chuyển dữ liệu xuyên biên giới', kind: 'cloud' },
      { id: 'vn_vps', label: 'Máy chủ / VPS thuê riêng hoặc đặt tại Việt Nam (Viettel, VNPT, FPT…)', hint: 'Có thể liên quan nhóm Hệ thống thông tin tại Việt Nam', kind: 'cloud' },
      { id: 'none', label: 'Chỉ lưu trên máy tính nội bộ hoặc sổ giấy — không dùng đám mây', hint: 'Tự động ẩn toàn bộ chuyên đề Dịch vụ đám mây', exclusive: true, kind: 'none' },
      { id: 'unsure', label: 'Chưa rõ phần mềm đang lưu dữ liệu trên đám mây hay máy cục bộ', hint: 'Ghi nhận Chưa rõ để rà lại cùng đơn vị cung cấp phần mềm', exclusive: true, kind: 'unsure' },
    ],
    derive(selected): Record<string, string> | null {
      if (!selected.length) return null
      if (selected.includes('cloud_unspecified')) return { C01: 'Y' }
      if (selected.includes('none')) return { C01: 'N' }
      if (selected.includes('unsure')) return { C01: 'U' }
      return { C01: 'Y' }
    },
    summary(selected) {
      if (!selected.length) return 'Chọn hạ tầng đang dùng để mở đúng chuyên đề Đám mây.'
      if (selected.includes('cloud_unspecified')) return 'Ghi nhận tự khai: Có dùng dịch vụ đám mây (chưa xác định nhà cung cấp cụ thể).'
      if (selected.includes('none')) return 'Ghi nhận tự khai: Không dùng dịch vụ đám mây — ẩn toàn bộ 8 câu Đám mây.'
      if (selected.includes('unsure')) return 'Ghi nhận tự khai: Chưa rõ việc dùng đám mây.'
      const hasForeign = selected.includes('cloud_office') || selected.includes('cloud_infra')
      return hasForeign
        ? 'Ghi nhận tự khai: Có dùng dịch vụ đám mây — lưu ý hạ tầng nước ngoài sẽ được đối chiếu tiếp ở chuyên đề Chuyển ra nước ngoài.'
        : 'Ghi nhận tự khai: Có dùng dịch vụ đám mây — sẽ mở chuyên đề Dịch vụ đám mây.'
    },
    hydrateFromAnswers(a) {
      if (a.C01 === 'N') return ['none']
      if (a.C01 === 'U') return ['unsure']
      if (a.C01 === 'Y') {
        if (a.H01 === 'Y') return ['cloud_office', 'cloud_infra', 'vn_vps']
        return ['cloud_office', 'cloud_infra']
      }
      return []
    },
  },

  CHK_AI: {
    id: 'CHK_AI',
    chapterId: 1,
    shortLabel: 'Cách sử dụng công cụ AI',
    title: 'Đơn vị có đang sử dụng công cụ AI theo cách nào dưới đây không?',
    subtitle: 'Tách bạch rõ việc dùng AI hỗ trợ viết mã / soạn nháp (không kích hoạt nhánh AI) với việc đưa dữ liệu thật của khách hàng, nhân sự vào AI.',
    legalNote: 'Chỉ dùng AI để viết mã (vibe coding) trên dữ liệu giả hoặc dịch văn bản chung không kích hoạt nghĩa vụ AI xử lý dữ liệu cá nhân. Dán danh sách khách thật vào ChatGPT/Claude, gọi API AI trên dữ liệu thật, hoặc phát hành tính năng AI dưới tên đơn vị sẽ mở chuyên đề Trí tuệ nhân tạo (A01 = Có).',
    cites: 'Nghị định 356/2025/NĐ-CP (Điều 10) · Luật Trí tuệ nhân tạo 134/2025/QH15 (Điều 3, Điều 10)',
    targets: ['A01'],
    items: [
      { id: 'ai_paste', label: 'Dán thông tin khách hàng / nhân sự vào ChatGPT, Claude, Gemini…', hint: 'Tóm tắt hồ sơ, soạn phản hồi khách, phân tích bảng dữ liệu thật', kind: 'runtime' },
      { id: 'ai_api', label: 'Gọi API AI (OpenAI, Anthropic, Gemini…) xử lý dữ liệu thật trong quy trình/app', hint: 'Chatbot CSKH, gợi ý tự động, trích xuất hóa đơn/hồ sơ', kind: 'runtime' },
      { id: 'ai_vendor', label: 'Đóng gói hoặc cung cấp tính năng / sản phẩm AI dưới thương hiệu của đơn vị', hint: 'Kể cả khi phía sau gọi API bên thứ ba (Điều 3 Luật 134)', kind: 'runtime' },
      { id: 'ai_build_only', label: 'Chỉ dùng AI để viết mã (coding) hoặc soạn thảo trên dữ liệu giả', hint: 'Không đưa dữ liệu khách thật vào AI — KHÔNG kích hoạt nhánh AI', exclusive: true, kind: 'none' },
      { id: 'none', label: 'Không sử dụng công cụ AI nào trong hoạt động đơn vị', hint: 'Tự động ẩn toàn bộ chuyên đề Trí tuệ nhân tạo (AI)', exclusive: true, kind: 'none' },
      { id: 'unsure', label: 'Chưa rõ nhân sự có đưa dữ liệu thật vào công cụ AI hay không', hint: 'Ghi nhận Chưa rõ để rà lại quy chế nội bộ', exclusive: true, kind: 'unsure' },
    ],
    derive(selected): Record<string, string> | null {
      if (!selected.length) return null
      if (selected.includes('none') || selected.includes('ai_build_only')) return { A01: 'N' }
      if (selected.includes('unsure')) return { A01: 'U' }
      return { A01: 'Y' }
    },
    summary(selected) {
      if (!selected.length) return 'Chọn tình huống đúng nhất với cách đơn vị đang dùng AI.'
      if (selected.includes('ai_build_only')) return 'Ghi nhận tự khai: Chỉ dùng AI hỗ trợ viết mã/soạn nháp trên dữ liệu giả — ẩn chuyên đề AI. Lưu ý không dán dữ liệu khách thật vào công cụ coding AI.'
      if (selected.includes('none')) return 'Ghi nhận tự khai: Không dùng AI — tự động ẩn toàn bộ chuyên đề Trí tuệ nhân tạo.'
      if (selected.includes('unsure')) return 'Ghi nhận tự khai: Chưa rõ mức độ dùng AI.'
      return 'Ghi nhận tự khai: Có dùng AI xử lý dữ liệu thật — mở chuyên đề Trí tuệ nhân tạo (AI).'
    },
    hydrateFromAnswers(a) {
      if (a.A01 === 'N') return ['none']
      if (a.A01 === 'U') return ['unsure']
      if (a.A01 === 'Y') {
        if (a.A05 === 'VENDOR' || a.A05 === 'BOTH') return ['ai_api', 'ai_vendor']
        return ['ai_paste', 'ai_api']
      }
      return []
    },
  },

  CHK_ONLINE: {
    id: 'CHK_ONLINE',
    chapterId: 1,
    shortLabel: 'Kênh dịch vụ trực tuyến',
    title: 'Đơn vị có vận hành website, ứng dụng hoặc dịch vụ trực tuyến nào cho người dùng tại Việt Nam không?',
    subtitle: 'Tính cả website bán hàng, đặt lịch, ứng dụng di động hoặc phần mềm trực tuyến đang hoạt động hay sắp ra mắt.',
    legalNote: 'Phục vụ sàng lọc nghĩa vụ an ninh mạng theo Luật 116/2025/QH15 và Nghị định 333/2026/NĐ-CP (ứng cứu sự cố, lưu trữ dữ liệu tại Việt Nam và nhật ký 12 tháng đối với doanh nghiệp; rà soát riêng đối với hộ kinh doanh và cá nhân).',
    cites: 'Luật An ninh mạng 116/2025/QH15 (Điều 25, Điều 41) · Nghị định 333/2026/NĐ-CP (Điều 19–20)',
    targets: ['N01'],
    items: [
      { id: 'web_portal', label: 'Website bán hàng, giới thiệu có biểu mẫu hoặc tài khoản khách', hint: 'Bao gồm trang đặt lịch, nhận tư vấn hoặc đăng ký dịch vụ', kind: 'online' },
      { id: 'app_saas', label: 'Ứng dụng di động, phần mềm SaaS hoặc cổng dịch vụ trực tuyến', hint: 'Người dùng tại Việt Nam đăng nhập và sử dụng trực tiếp', kind: 'online' },
      { id: 'commerce_log', label: 'Hệ thống có lưu lịch sử giao dịch, thanh toán hoặc địa chỉ IP người dùng', hint: 'Liên quan danh mục lưu trữ khoản 1 Điều 19 NĐ 333', kind: 'online' },
      { id: 'none', label: 'Không tự vận hành website/app — chỉ giao dịch trực tiếp hoặc qua kênh mạng xã hội sẵn có', hint: 'Không kích hoạt nhóm Dịch vụ trực tuyến', exclusive: true, kind: 'none' },
      { id: 'unsure', label: 'Chưa rõ kênh hiện tại có tính là dịch vụ trực tuyến không', hint: 'Ghi nhận Chưa rõ để đối chiếu sau', exclusive: true, kind: 'unsure' },
    ],
    derive(selected): Record<string, string> | null {
      if (!selected.length) return null
      if (selected.includes('none')) return { N01: 'N' }
      if (selected.includes('unsure')) return { N01: 'U' }
      return { N01: 'Y' }
    },
    summary(selected) {
      if (!selected.length) return 'Chọn kênh trực tuyến đơn vị đang trực tiếp vận hành.'
      if (selected.includes('none')) return 'Ghi nhận tự khai: Không vận hành dịch vụ trực tuyến riêng.'
      if (selected.includes('unsure')) return 'Ghi nhận tự khai: Chưa rõ phạm vi dịch vụ trực tuyến.'
      return 'Ghi nhận tự khai: Có cung cấp dịch vụ trực tuyến tại Việt Nam.'
    },
    hydrateFromAnswers(a) {
      if (a.N01 === 'N') return ['none']
      if (a.N01 === 'U') return ['unsure']
      if (a.N01 === 'Y') return a.N04 ? ['web_portal', 'app_saas', 'commerce_log'] : ['web_portal']
      return []
    },
  },
}

export const CHECKLIST_FOR_QUESTION: Record<string, ChecklistId> = {
  P01: 'CHK_DATA',
  P03: 'CHK_DATA',
  C01: 'CHK_CLOUD',
  A01: 'CHK_AI',
  N01: 'CHK_ONLINE',
}

export function checklistIdForQuestion(id: string): ChecklistId | null {
  return CHECKLIST_FOR_QUESTION[id] ?? null
}

export function hydrateChecklists(answers: Record<string, string | undefined>): ChecklistSelections {
  return {
    CHK_DATA: CHECKLISTS.CHK_DATA.hydrateFromAnswers(answers),
    CHK_CLOUD: CHECKLISTS.CHK_CLOUD.hydrateFromAnswers(answers),
    CHK_AI: CHECKLISTS.CHK_AI.hydrateFromAnswers(answers),
    CHK_ONLINE: CHECKLISTS.CHK_ONLINE.hydrateFromAnswers(answers),
  }
}

export function deriveChecklistPatch(id: ChecklistId, selected: readonly string[]): Record<string, string> | null {
  return CHECKLISTS[id].derive(selected)
}

export function buildOperationalProfile(selections: ChecklistSelections): OperationalProfile {
  const groups: OperationalProfileGroup[] = []
  const itemLabels: string[] = []
  for (const def of Object.values(CHECKLISTS)) {
    const selected = selections[def.id] ?? []
    if (!selected.length) continue
    const items: string[] = []
    for (const itemId of selected) {
      const item = def.items.find(i => i.id === itemId)
      if (item) items.push(item.label)
    }
    if (!items.length) continue
    groups.push({ id: def.id, label: def.shortLabel, summary: def.summary(selected), items })
    itemLabels.push(...items)
  }
  return { groups, itemLabels }
}
