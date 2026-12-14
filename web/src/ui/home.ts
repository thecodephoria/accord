import { edition, guidance, policy, profiles } from '../gate'
import type { FlowKind } from '../types'
import { el, radio, source } from './dom'

const drawer = document.querySelector('dialog')!
function open(title: string, ...sections: HTMLElement[]) {
  document.querySelector('#drawer-title')!.textContent = title
  document.querySelector('#content')!.replaceChildren(...sections)
  drawer.showModal()
  drawer.scrollTop = 0
}

function privacy() {
  open('Chính sách riêng tư',
    el('p', 'Bản thử chỉ giữ lựa chọn và kết quả trong bộ nhớ của tab. Xóa phiên, tải lại hoặc rời trang sẽ làm mất dữ liệu này. Không nhập dữ liệu thật, thông tin nhận dạng hay bí mật.'),
    el('h3', 'Nhật ký hạ tầng'),
    el('p', 'Bản thử chạy trên máy nội bộ, chưa bật thống kê. Khi tải trang, máy chủ có thể nhận địa chỉ IP, thời điểm và thông tin trình duyệt. Thông báo và thời hạn lưu của hạ tầng công khai chưa được xác nhận.'),
    el('h3', 'Báo sai hoặc yêu cầu hỗ trợ'),
    el('p', 'Liên hệ người phụ trách qua kênh đã mời bạn thử nghiệm. Khi báo sai, chỉ gửi mã tiêu chí và phiên bản. Không gửi đáp án, báo cáo hay tài liệu nội bộ.'),
    el('p', 'Chỉ mở liên kết nguồn khi bạn đồng ý chuyển tới trang của bên xuất bản. Xóa phiên không xóa tệp đã lưu, bản đồng bộ hoặc nhật ký do hệ thống khác quản lý.'))
}

document.querySelector<HTMLButtonElement>('#close')!.onclick = () => drawer.close()
document.querySelector<HTMLButtonElement>('#privacy')!.onclick = privacy
document.querySelector<HTMLButtonElement>('#method')!.onclick = () => {
  const info: HTMLElement[] = [
    el('h3', 'Phương pháp tự đánh giá'),
    el('p', 'Mỗi lượt xét một hoạt động tại Việt Nam. Công cụ đối chiếu câu trả lời với bảng quy tắc, nêu điều khoản và gợi ý việc cần xác minh. Chọn “Chưa rõ” nếu thiếu dữ kiện.'),
    el('h3', 'Lịch sử phiên bản và giới hạn kiểm chứng'),
    el('p', 'Bản 1.2 bổ sung kiểm tra hợp đồng cloud, đánh giá AI hằng năm, chuyển giao dữ liệu nhạy cảm và lịch sử nhật ký.'),
    el('p', 'Bản 1.3 bổ sung hộ kinh doanh, cá nhân và giai đoạn chuẩn bị mở beta. Bảng thử chưa được phê duyệt. Kiểm tra logic không xác nhận cách hiểu luật hoặc tình trạng thực tế.'),
    el('h3', 'Liên hệ báo lỗi'),
    el('p', 'Liên hệ người phụ trách bản thử nội bộ. Chỉ cung cấp mã phiên bản và mã tiêu chí cần kiểm tra. Không gửi câu trả lời hoặc hồ sơ thật.'),
  ]
  if (policy) info.push(el('h3', 'Phạm vi và nguồn đối chiếu'), el('p', profiles[edition].disclosure),
    el('ul', ...profiles[edition].sources.map(id => source(id))), el('h3', 'Nội dung chưa xét'),
    el('ul', ...guidance.excludedFromPhase1.map(s => el('li', s))))
  open('Phạm vi và căn cứ', ...info)
}

const examples: Record<FlowKind, string> = {
  CONTENT: 'Tệp tải lên, câu lệnh gửi tới AI, nội dung nhập',
  ACCOUNT: 'Email đăng nhập, số điện thoại, mã người dùng',
  LOG: 'Địa chỉ IP, mã phiên, sự kiện phân tích, báo lỗi',
  OTHER: 'Email giao dịch, webhook hoặc gỡ lỗi nội bộ',
}

export function home(start: (kind: FlowKind) => void) {
  const page = document.querySelector<HTMLTemplateElement>('#home')!.content.cloneNode(true) as DocumentFragment
  let flow: FlowKind = 'OTHER'
  for (const item of guidance.flows) {
    const id = item.id as FlowKind
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    const use = document.createElementNS(svg.namespaceURI, 'use')
    use.setAttribute('href', '#' + id)
    svg.setAttribute('class', 'icon')
    svg.setAttribute('aria-hidden', 'true')
    svg.append(use)
    page.querySelector('#flows')!.append(el('label', el('span', svg),
      el('div', el('strong', item.label), el('small', examples[id])),
      radio('flow', id, false, () => { flow = id })))
    page.querySelector('#multi')!.append(el('h3', item.label), ...item.examples.map(s => el('p', s)))
  }
  page.querySelector<HTMLButtonElement>('#start')!.onclick = () => start(flow)
  page.querySelector<HTMLButtonElement>('.privacy button')!.onclick = privacy
  return page
}
