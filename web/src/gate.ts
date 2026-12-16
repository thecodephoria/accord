/// <reference types="vite/client" />
import policyText from '../../fixtures/policy.preview.json?raw'
import guidanceText from '../../data/guidance.json?raw'
import manifest from '../../fixtures/manifest.preview.json'
import { profiles, sanctionOrder, sanctions, scheduleZ, sessionMaxAgeMinutes } from '../../data/phase1.json'
import { check, validateGraph, type Policy } from './lookup'
import { validateGuidance } from './guidance'
import { APPROVED_SUPPLEMENTARY_URLS } from './approved-supplementary'
import type { Edition } from './types'

interface GateInput {
  manifestVersion: number, schemaVersion: number, guidanceVersion: number
  release: string, state: string, reviewed: boolean, integrity: boolean
  from: string, until: string, today: string, sessionAgeMinutes: number | null
  enableZ: boolean, reconciledZ: boolean
}

const clock = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit',
  hourCycle: 'h23', hour: '2-digit', minute: '2-digit', second: '2-digit',
})

export function localTime(now: Date) {
  if (!Number.isFinite(now.getTime())) return ''
  const t = Object.fromEntries(clock.formatToParts(now).map(part => [part.type, part.value]))
  return `${t.year}-${t.month}-${t.day}T${t.hour}:${t.minute}:${t.second}+07:00`
}

function calendar(s: string) {
  return /^\d{4}-\d\d-\d\d$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().startsWith(s)
}

function blocked(reason: string) {
  return { mode: 'BLOCKED', reason } as const
}

function checkWindow(g: GateInput) {
  if (g.integrity !== true) return blocked('INTEGRITY_MISMATCH')
  if (g.manifestVersion !== 3 || g.schemaVersion !== 3 || g.guidanceVersion !== 2) return blocked('VERSION_MISMATCH')
  if (![g.from, g.until, g.today].every(calendar) || g.from >= g.until) return blocked('INVALID_DATE')
  if (g.today < g.from) return blocked('BEFORE_VALID_FROM')
  if (g.today >= g.until) return blocked('EXPIRED')
  const age = g.sessionAgeMinutes
  if (age === null || !Number.isFinite(age) || age < 0) return blocked('INVALID_SESSION_AGE')
  if (age >= sessionMaxAgeMinutes) return blocked('SESSION_EXPIRED')
  if (g.today < scheduleZ.cutoffDate)
    return g.enableZ === false ? { mode: 'BASE' } as const : blocked('PREMATURE_Z')
  if (g.enableZ !== true) return blocked('Z_REQUIRED')
  return g.reconciledZ === true ? { mode: 'Z_ACTIVE' } as const : blocked('Z_UNRECONCILED')
}

export function gate(g: GateInput) {
  if (g.state === 'withdrawn') return blocked('WITHDRAWN')
  if (g.state !== 'approved') return blocked('UNAPPROVED_STATE')
  if (!g.release || /draft/i.test(g.release)) return blocked('DRAFT_RELEASE')
  if (g.reviewed !== true) return blocked('UNREVIEWED')
  return checkWindow(g)
}

async function sha256(text: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('')
}

export function freeze<T>(object: T): T {
  if (object && typeof object === 'object' && !Object.isFrozen(object)) {
    for (const child of Object.values(object)) freeze(child)
    Object.freeze(object)
  }
  return object
}

export let policy: Policy
export let guidance: typeof import('../../data/guidance.json')
export let dependencies: Set<string>[]
export const edition = manifest.edition as Edition
export { manifest, profiles, sanctions, sessionMaxAgeMinutes }

export async function verifyAssets(rawPolicy: string, rawGuidance: string) {
  check(await sha256(rawPolicy) === manifest.policySha256 && await sha256(rawGuidance) === manifest.guidanceSha256)
  const p: Policy = JSON.parse(rawPolicy)
  const g: typeof guidance = JSON.parse(rawGuidance)
  for (const key of ['schemaVersion', 'release', 'asOf'] as const)
    check(manifest[key] === p[key] && p[key] === g[key])
  for (const key of ['validFrom', 'validUntilExclusive', 'state', 'preview'] as const)
    check(manifest[key] === p[key])
  check(calendar(p.asOf) && p.timezone === 'Asia/Ho_Chi_Minh' && g.guidanceVersion === manifest.guidanceVersion)
  validateGuidance(p, g)
  const profile = profiles[edition]
  const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
  check(equal(p.questions.map(q => q.id), manifest.questionIds) && equal(profile.questions, manifest.questionIds))
  check(equal(p.rules.map(r => r.id), manifest.ruleIds) && equal(profile.rules, manifest.ruleIds))
  check(equal(profile.sources, manifest.sources))
  // The preview catalog also carries Z as an inactive checkpoint.
  check(Object.keys(p.sources).every(id => manifest.sources.includes(id) ||
    (p.preview && id === 'Z' && p.sources.Z.kind === 'pending')))
  check(sanctions.length === manifest.sanctions.length && sanctions.every((s, i) => {
    const entry = manifest.sanctions[i]
    return Object.keys(entry).length === Object.keys(s).length &&
      Object.entries(s).every(([k, v]) => entry[k as keyof typeof s] === v)
  }))
  check(equal(sanctions.map(s => s.rule), sanctionOrder) && sanctions.every(s => s.requireStage === 'LIVE' &&
    s.requireStatus === 'GAP' && ['V', 'W'].includes(s.source) && manifest.ruleIds.includes(s.rule)))
  for (const id of manifest.sources) {
    const source = p.sources[id]
    check(source.title && new URL(source.url).protocol === 'https:')
    if (source.supplementaryUrls !== undefined) {
      check(Array.isArray(source.supplementaryUrls))
      for (const item of source.supplementaryUrls) {
        check(item && typeof item.url === 'string' &&
          (APPROVED_SUPPLEMENTARY_URLS as readonly string[]).includes(item.url))
      }
    }
  }
  check(p.rules.every(r => r.cites.every(c => manifest.sources.includes(c.source))))
  const deps = validateGraph(p)
  return { p, g, deps }
}

// A draft is usable only in the explicitly local preview, never in a public build.
const internal = (import.meta.env.SSR && import.meta.env.MODE === 'test') || ((import.meta.env.DEV || ['internal', 'core', 'full'].includes(import.meta.env.MODE)) &&
  ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname))

export const ready = verifyAssets(policyText, guidanceText).then(({ p, g, deps }) => {
  policy = freeze(p)
  guidance = freeze(g)
  dependencies = deps
  return true
}).catch(() => false)

export function allowed(now: Date, sessionAgeMinutes = 0) {
  const g = { ...manifest, integrity: !!policy, from: manifest.validFrom, until: manifest.validUntilExclusive,
    today: localTime(now).slice(0, 10), sessionAgeMinutes }
  if (manifest.preview || (manifest.state === 'draft' && ['core', 'full'].includes(import.meta.env.MODE) && edition === import.meta.env.MODE)) {
    return internal && manifest.state === 'draft' && /draft/.test(manifest.release) && manifest.reviewed === false &&
      checkWindow(g).mode === 'BASE'
  }
  return gate(g).mode === 'BASE'
}
