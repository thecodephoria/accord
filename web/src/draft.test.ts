import { beforeAll, expect, test } from 'vitest'
import { DRAFT_FORMAT, DRAFT_MAX_BYTES, DRAFT_SCHEMA_VERSION, parseDraftText, readDraftFile, serializeDraft } from './draft'
import { edition, policy, ready } from './gate'

beforeAll(async () => {
  expect(await ready).toBe(true)
})

test('serializeDraft & parseDraftText round-trip valid answers and prune hidden branch answers', () => {
  const raw = serializeDraft('ACCOUNT', { S01: 'Y', S02: 'N', S03: 'INDIV', S04: 'PRE_BETA', E01: 'OTHER' })
  const parsed = parseDraftText(raw, policy.release, edition)
  expect(parsed.ok).toBe(true)
  if (!parsed.ok) return
  expect(parsed.flowKind).toBe('ACCOUNT')
  expect(parsed.answers.S01).toBe('Y')
  expect(parsed.answers.S03).toBe('INDIV')
  // E01 is not visible for S03=INDIV, so normalize() prunes it cleanly
  expect(parsed.answers.E01).toBeUndefined()
  expect(parsed.releaseMismatch).toBe(false)
})

test('parseDraftText rejects files over 64 KB, corrupt JSON, duplicate keys, and prototype pollution keys', async () => {
  const oversized = 'x'.repeat(DRAFT_MAX_BYTES + 1)
  const overRes = parseDraftText(oversized)
  expect(overRes.ok).toBe(false)
  if (!overRes.ok) expect(overRes.code).toBe('TOO_LARGE')

  const bigFile = new File([oversized], 'big.tuanthuso.json', { type: 'application/json' })
  const bigFileRes = await readDraftFile(bigFile)
  expect(bigFileRes.ok).toBe(false)
  if (!bigFileRes.ok) expect(bigFileRes.code).toBe('TOO_LARGE')

  const corrupt = parseDraftText('{not-json')
  expect(corrupt.ok).toBe(false)
  if (!corrupt.ok) expect(corrupt.code).toBe('INVALID_JSON')

  const dup = parseDraftText(
    `{"format":"${DRAFT_FORMAT}","schemaVersion":${DRAFT_SCHEMA_VERSION},"flowKind":"CONTENT","answers":{"S01":"Y","S01":"N"}}`,
  )
  expect(dup.ok).toBe(false)
  if (!dup.ok) expect(dup.code).toBe('DUPLICATE_KEY')

  for (const badKey of ['__proto__', 'constructor', 'prototype']) {
    const polluted = parseDraftText(
      `{"format":"${DRAFT_FORMAT}","schemaVersion":${DRAFT_SCHEMA_VERSION},"flowKind":"CONTENT","answers":{"${badKey}":"evil","S01":"Y"}}`,
    )
    expect(polluted.ok).toBe(false)
    if (!polluted.ok) expect(polluted.code).toBe('FORBIDDEN_KEY')
  }
})

test('parseDraftText rejects invalid schema/flow, whitelists valid question/option codes, and flags releaseMismatch', () => {
  const badSchema = parseDraftText(JSON.stringify({ format: 'other', schemaVersion: 99, flowKind: 'CONTENT', answers: {} }))
  expect(badSchema.ok).toBe(false)
  if (!badSchema.ok) expect(badSchema.code).toBe('INVALID_SCHEMA')

  const badFlow = parseDraftText(JSON.stringify({ format: DRAFT_FORMAT, schemaVersion: DRAFT_SCHEMA_VERSION, flowKind: 'UNKNOWN_FLOW', answers: {} }))
  expect(badFlow.ok).toBe(false)
  if (!badFlow.ok) expect(badFlow.code).toBe('INVALID_FLOW')

  const mixed = parseDraftText(JSON.stringify({
    format: DRAFT_FORMAT,
    schemaVersion: DRAFT_SCHEMA_VERSION,
    release: 'vn-2026.10.01',
    flowKind: 'LOG',
    answers: {
      S01: 'Y',
      S02: 'N',
      BOGUS_Q: 'Y',
      S03: 'INVALID_OPTION',
    },
  }), policy.release, edition)
  expect(mixed.ok).toBe(true)
  if (!mixed.ok) return
  expect(mixed.flowKind).toBe('LOG')
  expect(mixed.answers).toEqual({ S01: 'Y', S02: 'N' })
  expect(mixed.droppedKeys).toEqual(['BOGUS_Q', 'S03'])
  expect(mixed.releaseMismatch).toBe(true)
  expect(mixed.sourceRelease).toBe('vn-2026.10.01')
})
