import { beforeAll, describe, expect, it } from 'vitest'
import { guidance, ready } from '../gate'
import { UI_COPY } from './copy'
import { parseProfileEntry, splitNoteLeadIn } from './results'

beforeAll(async () => { expect(await ready).toBe(true) })

describe('parseProfileEntry', () => {
  it('splits label, main value, and trailing parenthetical note', () => {
    expect(parseProfileEntry('Dữ liệu cá nhân: Có (Đơn vị tự quyết định mục đích và trực tiếp xử lý)')).toEqual({
      label: 'Dữ liệu cá nhân',
      value: 'Có',
      note: 'Đơn vị tự quyết định mục đích và trực tiếp xử lý',
    })
  })

  it('handles entries without parenthetical note', () => {
    expect(parseProfileEntry('Tư cách chủ thể: Doanh nghiệp / Tổ chức ngoài nhà nước')).toEqual({
      label: 'Tư cách chủ thể',
      value: 'Doanh nghiệp / Tổ chức ngoài nhà nước',
      note: '',
    })
  })

  it('handles nested parentheses inside the trailing note', () => {
    expect(parseProfileEntry('AI: Có (Dùng mô hình ngoài (API) phục vụ khách hàng)')).toEqual({
      label: 'AI',
      value: 'Có',
      note: 'Dùng mô hình ngoài (API) phục vụ khách hàng',
    })
  })

  it('handles entries without a colon', () => {
    expect(parseProfileEntry('Ghi chú tự do (chi tiết)')).toEqual({
      label: '',
      value: 'Ghi chú tự do',
      note: 'chi tiết',
    })
  })
})

describe('splitNoteLeadIn', () => {
  it('preserves every boundary note verbatim when concatenated', () => {
    for (const note of UI_COPY.results.boundaryNotes) {
      const { lead, rest } = splitNoteLeadIn(note)
      expect(lead.length).toBeGreaterThan(0)
      expect(lead + rest).toBe(note.trim())
    }
  })

  it('preserves every excluded scope item verbatim when concatenated', () => {
    for (const item of guidance.excludedFromPhase1) {
      const { lead, rest } = splitNoteLeadIn(item)
      expect(lead.length).toBeGreaterThan(0)
      expect(lead + rest).toBe(item.trim())
    }
  })

  it('handles short sentences without splitting awkwardly', () => {
    expect(splitNoteLeadIn('Ngắn gọn năm chữ thôi.')).toEqual({
      lead: 'Ngắn gọn năm chữ thôi.',
      rest: '',
    })
  })
})
