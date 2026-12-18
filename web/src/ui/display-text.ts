import type { Finding } from '../types'
import { getQuestionDisplayTitle, getQuestionShortLabel } from './question-ui'

export function normalizeSearchText(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().trim()
}

function extractFactSummary(text: string): string {
  const match = /\((?=[A-Z]\d{2}:\s)([^)]+)\)/.exec(text)
  if (!match) return ''
  const parts = match[1]
    .split(/;\s*/)
    .map(seg => {
      const m = /^([A-Z]\d{2}):\s*(.+)$/.exec(seg.trim())
      if (!m) return ''
      const shortTitle = getQuestionShortLabel(m[1], m[1])
      return `${shortTitle}: ${m[2].trim()}`
    })
    .filter(Boolean)
  return parts.length ? ` Căn cứ theo tự khai: ${parts.join('; ')}.` : ''
}

function stripParenthesizedFacts(text: string): string {
  let out = text
  while (true) {
    const match = /\s*\((?=[A-Z]\d{2}:\s)/.exec(out)
    if (!match) break
    const start = match.index
    const openIdx = out.indexOf('(', start)
    let depth = 0
    let closeIdx = -1
    for (let i = openIdx; i < out.length; i++) {
      if (out[i] === '(') depth++
      else if (out[i] === ')') {
        depth--
        if (depth === 0) {
          closeIdx = i
          break
        }
      }
    }
    if (closeIdx < 0) break
    out = `${out.slice(0, start)}${out.slice(closeIdx + 1)}`
  }
  const cleaned = out
    .replace(/\s*Dữ kiện đã ghi nhận:[^.]*\.?/g, '')
    .replace(/\s+([.,;:])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim()
  if (!cleaned) return text
  return /[.!?]$/.test(cleaned) ? cleaned : `${cleaned}.`
}

export function formatPlainWhy(f: Finding, getRawQuestionTitle: (id: string) => string): string {
  if (f.status === 'UNKNOWN') {
    const missingTitles = f.trace.missing
      .map(id => getQuestionDisplayTitle(id, getRawQuestionTitle(id)).replace(/[?.]+$/, '').trim())
      .filter(Boolean)
    if (missingTitles.length) {
      return `Chưa đủ thông tin để kết luận vì còn câu hỏi chưa rõ: ${missingTitles.join('; ')}.`
    }
    return 'Chưa đủ thông tin để kết luận vì còn câu hỏi đang chọn "Chưa rõ".'
  }
  const base = stripParenthesizedFacts(f.why)
  if (f.status === 'GAP' || f.status === 'REVIEW') {
    return `${base}${extractFactSummary(f.why)}`
  }
  return base
}

export function formatSourceNote(note: string): string {
  if (!note) return ''
  return note
    .replace(/^Dùng bản hợp nhất (42\/VBHN-VPQH) để đọc/, 'Bản hợp nhất mới nhất ($1) dùng để đọc')
    .replace(/tại G\./g, 'tại Nghị định 356/2025/NĐ-CP.')
    .replace(/\bNhánh P1 xét\b/g, 'Áp dụng cho nhóm nghĩa vụ AI: xét')
    .replace(/\s*\(mã\s+Z\)/gi, '')
    .replace(/\bmã\s+Z\b/gi, 'Luật An ninh dữ liệu 39/2026/QH16')
    .trim()
}

export function formatPlainTitle(title: string): string {
  if (!title) return ''
  return title
    .replace(/^Dữ liệu cá nhân đồng thời thuộc danh mục$/, 'Dữ liệu cá nhân thuộc danh mục dữ liệu quan trọng')
    .replace(/\bcloud\b/gi, 'đám mây')
}

export function formatPlainAction(action: string): string {
  if (!action) return ''
  return action
    .replace(/khoản 2 Điều 16 đã sửa/g, 'quy định giao thoa giữa Luật Dữ liệu và Luật Bảo vệ dữ liệu cá nhân')
    .replace(/\bTách phần phi cá nhân\./g, 'Tách riêng phần dữ liệu không gắn với cá nhân.')
    .replace(/\bcloud\b/gi, 'đám mây')
}

export function formatPlainNote(note: string): string {
  if (!note) return ''
  return note
    .replace(/\s*\((?:[A-Z]\d{2}[=∈][^)]*|employeeOnly)\)/g, '')
    .replace(/chỉ dẫn tra cứu chế tài V chỉ hiển thị khi S04=LIVE/g, 'chỉ dẫn tra cứu chế tài chỉ hiển thị khi hoạt động đang vận hành chính thức')
    .replace(/Khi S04=PRE_BETA,/g, 'Khi đang chuẩn bị ra mắt,')
    .replace(/khi S03 thuộc HOUSEHOLD hoặc INDIV và N01=Y,/g, 'với hộ kinh doanh, cá nhân hoặc nhóm nhỏ có cung cấp dịch vụ trực tuyến,')
    .replace(/chuyển REVIEW để/g, 'chuyển sang Cần xem xét riêng để')
    .replace(/Trạng thái REVIEW yêu cầu/g, 'Trạng thái Cần xem xét riêng yêu cầu')
    .replace(/\s+([.,;:])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim()
}
