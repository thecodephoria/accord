import { expect, test, vi } from 'vitest'

const state = vi.hoisted(() => ({ pdfAttempts: 0, docxAttempts: 0 }))
vi.mock('../pdf', () => {
  state.pdfAttempts++
  if (state.pdfAttempts === 1) throw new Error('offline')
  return { makePdf: async () => new Uint8Array([1]) }
})
vi.mock('../docx', () => {
  state.docxAttempts++
  if (state.docxAttempts === 1) throw new Error('offline')
  return { makeDocx: async () => new Blob(['docx']) }
})

test('export libs retry after failed dynamic import, then cache success', async () => {
  const { warmExportLibs } = await import('./export')
  expect(await warmExportLibs()).toEqual([undefined, undefined])
  expect([state.pdfAttempts, state.docxAttempts]).toEqual([1, 1])

  const recovered = await warmExportLibs()
  expect(typeof recovered[0]).toBe('function')
  expect(typeof recovered[1]).toBe('function')
  expect([state.pdfAttempts, state.docxAttempts]).toEqual([2, 2])

  await warmExportLibs()
  expect([state.pdfAttempts, state.docxAttempts]).toEqual([2, 2])
})
