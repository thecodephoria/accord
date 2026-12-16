import type { FlowKind, Report } from '../types'

export interface FriendlyFlowCopy {
  title: string
  shortDesc: string
  examples: readonly [string, string]
}

export const FRIENDLY_FLOWS: Record<FlowKind, FriendlyFlowCopy> = {
  CONTENT: {
    title: 'Tài liệu, tin nhắn và nội dung đưa vào AI',
    shortDesc:
      'Gửi tệp, đơn hàng, tin nhắn khách lên ChatGPT, Google Drive, phần mềm chat; hoặc tính năng tải tệp, hỏi đáp AI trong ứng dụng.',
    examples: [
      'Kinh doanh & dịch vụ: Nhân viên gửi hợp đồng, tin nhắn hoặc hồ sơ khách hàng vào ChatGPT để tóm tắt, hoặc lưu chung trên Google Drive.',
      'Sản phẩm số & ứng dụng: Người dùng nhập nội dung, tải tệp lên web/app có kết nối API AI hoặc dịch vụ đám mây nước ngoài (tách khỏi bước chỉ dùng AI viết code bằng dữ liệu giả).',
    ],
  },
  ACCOUNT: {
    title: 'Danh sách khách hàng, nhân sự và tài khoản',
    shortDesc:
      'Lưu họ tên, số điện thoại, email trên phần mềm bán hàng, Zalo, bảng tính; hoặc mục đăng ký, đăng nhập trên web và ứng dụng.',
    examples: [
      'Kinh doanh & dịch vụ: Quản lý tên, số điện thoại, lịch sử mua hàng của khách trên phần mềm bán hàng, CRM, Zalo hoặc bảng tính.',
      'Sản phẩm số & ứng dụng: Chức năng đăng ký tài khoản bằng email, số điện thoại, Google và bảng hồ sơ người dùng.',
    ],
  },
  LOG: {
    title: 'Đo lường quảng cáo, truy cập web và nhật ký hệ thống',
    shortDesc:
      'Gắn mã theo dõi quảng cáo, xem hành vi khách trên website; hoặc lưu nhật ký lỗi và lịch sử truy cập của hệ thống.',
    examples: [
      'Kinh doanh & dịch vụ: Gắn mã đo lường quảng cáo (Facebook, Google), công cụ xem lượt truy cập và thao tác khách trên website bán hàng.',
      'Sản phẩm số & ứng dụng: Ghi nhận địa chỉ IP, nhật ký lỗi, công cụ phân tích hành vi (analytics, session replay) trên web/app.',
    ],
  },
  OTHER: {
    title: 'Gửi email tự động và kết nối giữa các phần mềm',
    shortDesc:
      'Gửi email thông báo, hóa đơn, đồng bộ dữ liệu sang đối tác vận hành; hoặc nối tự động (webhook) giữa các công cụ.',
    examples: [
      'Kinh doanh & dịch vụ: Tự động gửi email xác nhận đơn hàng, hóa đơn hoặc chuyển thông tin giao nhận sang đơn vị vận chuyển, kế toán.',
      'Sản phẩm số & ứng dụng: Đồng bộ dữ liệu tự động qua webhook sang nền tảng khác hoặc xử lý bản ghi gỡ lỗi nội bộ.',
    ],
  },
}

export function friendlyFlowTitle(kind: FlowKind): string {
  return FRIENDLY_FLOWS[kind]?.title ?? 'Hoạt động khác'
}

export function friendlyStageChip(stage: Report['stage']): string {
  if (stage === 'LIVE') return 'Đang vận hành (Đã có người dùng thật)'
  if (stage === 'PRE_BETA') return 'Sắp triển khai (Chuẩn bị mở beta)'
  return 'Chưa xác định giai đoạn vận hành'
}

export const PLAIN_QUESTION_NOTES: Partial<Record<string, string>> = {
  S01: 'Gợi ý: Nếu đơn vị đang dùng hoặc sắp đưa vào dùng một phần mềm, biểu mẫu, kênh bán hay sản phẩm có xử lý dữ liệu thật tại Việt Nam thì chọn Có.',
  S03: 'Gợi ý: Chọn theo đơn vị thực tế đứng tên kinh doanh, ký hợp đồng phần mềm hoặc chịu trách nhiệm trực tiếp với khách hàng.',
  S04: 'Gợi ý: Chọn "Đã có người dùng thật" nếu đã lưu thông tin khách hàng, nhân viên thật. Chọn "Sắp mở beta" nếu mới chuẩn bị quy trình, công cụ và chưa đưa dữ liệu thật vào.',
  D01: 'Gợi ý: Nếu đây là dữ liệu khách hàng, vận hành do đơn vị bạn tự thu thập và quyết định cách dùng thì chọn "Cả hai"; nếu chỉ nhận quản lý hộ cho bên khác thì chọn "Chỉ chủ quản".',
  P02: 'Gợi ý: Tự thu thập thông tin khách hàng, nhân viên cho công việc của mình là "Bên kiểm soát và xử lý"; chỉ gia công dữ liệu thuê theo yêu cầu đối tác là "Chỉ bên xử lý".',
  P03: 'Gợi ý: Ngoài sức khỏe, tài chính, vị trí, pháp luật còn xếp dữ liệu theo dõi hành vi khách dùng dịch vụ trên mạng (từ mã quảng cáo, analytics) vào nhóm nhạy cảm.',
  C01: 'Gợi ý: Tính cả phần mềm bán hàng online, Google Drive, Google Sheets, CRM, hosting website hoặc nền tảng đám mây như AWS, Supabase, Firebase.',
  C04: 'Gợi ý: Nghĩa là tài khoản của nhân viên hoặc khách nào chỉ mở xem được đúng phần dữ liệu được phân quyền, không xem chéo được dữ liệu của người khác.',
  C05: 'Gợi ý: Tính cả việc bấm đồng ý điều khoản trực tuyến khi đăng ký tài khoản phần mềm, dịch vụ lưu trữ đám mây.',
  A01: 'Gợi ý: Chọn Có nếu bạn đưa nội dung, tệp của khách hàng thật vào ChatGPT, Gemini, Claude hoặc gắn AI vào sản phẩm. Chỉ dùng AI hỏi ý tưởng hay viết code bằng dữ liệu giả thì chọn Không.',
  X01: 'Gợi ý: Nhiều dịch vụ phổ biến như ChatGPT, Google Drive, nền tảng gửi email hay máy chủ cloud quốc tế đặt nơi lưu trữ và xử lý ở ngoài Việt Nam.',
  N01: 'Gợi ý: Chọn Có nếu bạn có website, ứng dụng, gian hàng hoặc kênh trực tuyến phục vụ khách hàng, người dùng tại Việt Nam.',
  H01: 'Gợi ý: Chọn Có nếu đơn vị có máy chủ riêng hoặc thuê hosting, máy chủ đặt tại Việt Nam. Chỉ dùng phần mềm đám mây đặt ở nước ngoài thì chọn Không.',
}

export interface PracticalRoleGroup {
  title: string
  mapsTo: string
  detail: string
}

export const PRACTICAL_ROLE_GROUPS: readonly PracticalRoleGroup[] = [
  {
    title: 'Tự làm ngay trong nội bộ',
    mapsTo: 'Chủ doanh nghiệp, Chủ hộ KD, Quản lý vận hành',
    detail: 'Rà lại quy trình thu thập, sửa câu chữ xin phép khách hàng và quy định rõ ai trong đơn vị được mở xem dữ liệu.',
  },
  {
    title: 'Nhờ bên phần mềm hoặc người làm web',
    mapsTo: 'Kỹ thuật, Hạ tầng, Phát triển',
    detail: 'Giao người làm web, bên bán phần mềm hoặc thành viên kỹ thuật bật phân quyền tài khoản, tắt mã theo dõi thừa và kiểm tra nơi đặt máy chủ.',
  },
  {
    title: 'Gom lại hỏi luật sư một lần',
    mapsTo: 'Pháp chế, Phụ trách bảo vệ dữ liệu',
    detail: 'Các hồ sơ nộp cơ quan nhà nước và mục Cần rà soát riêng nên lưu chung vào báo cáo PDF để hỏi người có chuyên môn trong một buổi.',
  },
]
