import { edition, policy, profiles } from './gate'
import { normalize, question } from './session'
import type { Answers, Edition, FlowKind } from './types'

export const DRAFT_FORMAT = 'tuanthuso-draft'
export const DRAFT_SCHEMA_VERSION = 1
export const DRAFT_MAX_BYTES = 64 * 1024

const VALID_FLOWS: ReadonlySet<FlowKind> = new Set(['CONTENT', 'ACCOUNT', 'LOG', 'OTHER'])
const FORBIDDEN_KEYS: ReadonlySet<string> = new Set(['__proto__', 'constructor', 'prototype'])

export interface DraftPayload {
  format: typeof DRAFT_FORMAT
  schemaVersion: typeof DRAFT_SCHEMA_VERSION
  release: string
  edition: Edition
  flowKind: FlowKind
  savedAt: string
  answers: Answers
}

export type DraftParseResult =
  | {
      ok: true
      flowKind: FlowKind
      answers: Answers
      visible: string[]
      sourceRelease: string
      releaseMismatch: boolean
      droppedKeys: string[]
    }
  | {
      ok: false
      code: 'TOO_LARGE' | 'INVALID_JSON' | 'FORBIDDEN_KEY' | 'DUPLICATE_KEY' | 'INVALID_SCHEMA' | 'INVALID_FLOW'
      message: string
    }

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * Scan raw JSON text to reject duplicate object keys and prototype-pollution keys
 * before reading values from JSON.parse.
 */
function scanJsonKeys(raw: string): 'OK' | 'DUPLICATE_KEY' | 'FORBIDDEN_KEY' | 'INVALID_JSON' {
  let i = 0
  const n = raw.length

  function skipWs() {
    while (i < n && (raw[i] === ' ' || raw[i] === '\t' || raw[i] === '\n' || raw[i] === '\r')) i++
  }

  function readString(): string | null {
    if (raw[i] !== '"') return null
    const start = i
    i++
    while (i < n) {
      const ch = raw[i]
      if (ch === '\\') {
        i += 2
        continue
      }
      if (ch === '"') {
        i++
        try {
          return JSON.parse(raw.slice(start, i)) as string
        } catch {
          return null
        }
      }
      i++
    }
    return null
  }

  function scanValue(): 'OK' | 'DUPLICATE_KEY' | 'FORBIDDEN_KEY' | 'INVALID_JSON' {
    skipWs()
    if (i >= n) return 'INVALID_JSON'
    const ch = raw[i]
    if (ch === '{') {
      i++
      skipWs()
      const seen = new Set<string>()
      if (raw[i] === '}') {
        i++
        return 'OK'
      }
      while (i < n) {
        skipWs()
        const key = readString()
        if (key === null) return 'INVALID_JSON'
        if (FORBIDDEN_KEYS.has(key)) return 'FORBIDDEN_KEY'
        if (seen.has(key)) return 'DUPLICATE_KEY'
        seen.add(key)
        skipWs()
        if (raw[i] !== ':') return 'INVALID_JSON'
        i++
        const res = scanValue()
        if (res !== 'OK') return res
        skipWs()
        if (raw[i] === ',') {
          i++
          continue
        }
        if (raw[i] === '}') {
          i++
          return 'OK'
        }
        return 'INVALID_JSON'
      }
      return 'INVALID_JSON'
    }
    if (ch === '[') {
      i++
      skipWs()
      if (raw[i] === ']') {
        i++
        return 'OK'
      }
      while (i < n) {
        const res = scanValue()
        if (res !== 'OK') return res
        skipWs()
        if (raw[i] === ',') {
          i++
          continue
        }
        if (raw[i] === ']') {
          i++
          return 'OK'
        }
        return 'INVALID_JSON'
      }
      return 'INVALID_JSON'
    }
    if (ch === '"') {
      return readString() === null ? 'INVALID_JSON' : 'OK'
    }
    // primitive (number, true, false, null)
    const start = i
    while (i < n && !' \t\n\r,}]'.includes(raw[i])) i++
    return i > start ? 'OK' : 'INVALID_JSON'
  }

  const res = scanValue()
  if (res !== 'OK') return res
  skipWs()
  return i === n ? 'OK' : 'INVALID_JSON'
}

export function serializeDraft(
  flowKind: FlowKind,
  answers: Answers,
  release = policy.release,
  activeEdition: Edition = edition,
): string {
  const normalized = normalize(answers, activeEdition).answers
  const payload: DraftPayload = {
    format: DRAFT_FORMAT,
    schemaVersion: DRAFT_SCHEMA_VERSION,
    release,
    edition: activeEdition,
    flowKind,
    savedAt: new Date().toISOString(),
    answers: normalized,
  }
  return `${JSON.stringify(payload, null, 2)}\n`
}

export function parseDraftText(
  raw: string,
  currentRelease = policy.release,
  activeEdition: Edition = edition,
): DraftParseResult {
  const byteLength = new TextEncoder().encode(raw).byteLength
  if (byteLength > DRAFT_MAX_BYTES) {
    return {
      ok: false,
      code: 'TOO_LARGE',
      message: 'Tệp bản nháp vượt quá giới hạn 64 KB. Không thể nạp tệp này.',
    }
  }

  const scan = scanJsonKeys(raw)
  if (scan === 'FORBIDDEN_KEY') {
    return {
      ok: false,
      code: 'FORBIDDEN_KEY',
      message: 'Tệp bản nháp chứa khóa không hợp lệ nên đã bị từ chối.',
    }
  }
  if (scan === 'DUPLICATE_KEY') {
    return {
      ok: false,
      code: 'DUPLICATE_KEY',
      message: 'Tệp bản nháp có khóa trùng lặp nên đã bị từ chối.',
    }
  }
  if (scan === 'INVALID_JSON') {
    return {
      ok: false,
      code: 'INVALID_JSON',
      message: 'Tệp không đúng định dạng JSON hợp lệ.',
    }
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return {
      ok: false,
      code: 'INVALID_JSON',
      message: 'Tệp không đúng định dạng JSON hợp lệ.',
    }
  }

  if (!isPlainRecord(parsed)) {
    return {
      ok: false,
      code: 'INVALID_SCHEMA',
      message: 'Cấu trúc tệp bản nháp không hợp lệ.',
    }
  }

  if (parsed.format !== DRAFT_FORMAT || parsed.schemaVersion !== DRAFT_SCHEMA_VERSION) {
    return {
      ok: false,
      code: 'INVALID_SCHEMA',
      message: 'Tệp không khớp định dạng bản nháp Tuân thủ số (schemaVersion 1).',
    }
  }

  const flowKind = parsed.flowKind
  if (typeof flowKind !== 'string' || !VALID_FLOWS.has(flowKind as FlowKind)) {
    return {
      ok: false,
      code: 'INVALID_FLOW',
      message: 'Hoạt động dữ liệu trong bản nháp không hợp lệ.',
    }
  }

  if (!isPlainRecord(parsed.answers)) {
    return {
      ok: false,
      code: 'INVALID_SCHEMA',
      message: 'Danh sách câu trả lời trong bản nháp không hợp lệ.',
    }
  }

  const allowedIds = new Set(profiles[activeEdition].questions)
  const whitelisted: Record<string, string> = {}
  const droppedKeys: string[] = []

  for (const [id, code] of Object.entries(parsed.answers)) {
    if (FORBIDDEN_KEYS.has(id) || !allowedIds.has(id) || typeof code !== 'string') {
      droppedKeys.push(id)
      continue
    }
    const q = question(id)
    if (!q.options.some(o => o.code === code)) {
      droppedKeys.push(id)
      continue
    }
    whitelisted[id] = code
  }

  const normalized = normalize(whitelisted, activeEdition)
  const sourceRelease = typeof parsed.release === 'string' && parsed.release.trim() ? parsed.release.trim() : 'không rõ'
  const releaseMismatch = sourceRelease !== currentRelease

  return {
    ok: true,
    flowKind: flowKind as FlowKind,
    answers: normalized.answers,
    visible: normalized.visible,
    sourceRelease,
    releaseMismatch,
    droppedKeys,
  }
}

export async function readDraftFile(
  file: File,
  currentRelease = policy.release,
  activeEdition: Edition = edition,
): Promise<DraftParseResult> {
  if (file.size > DRAFT_MAX_BYTES) {
    return {
      ok: false,
      code: 'TOO_LARGE',
      message: 'Tệp bản nháp vượt quá giới hạn 64 KB. Không thể nạp tệp này.',
    }
  }
  const text = await file.text()
  return parseDraftText(text, currentRelease, activeEdition)
}
