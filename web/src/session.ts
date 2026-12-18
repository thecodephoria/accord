import { dependencies, edition, policy, profiles } from './gate'
import { check, reader, type Question } from './lookup'
import type { Answers, Edition } from './types'

export function question(id: string) {
  return policy.questions.find(q => q.id === id)!
}

export function label(a: Answers, id: string) {
  return question(id).options.find(o => o.code === a[id])?.label ?? ''
}

function optionIsDisallowed(q: Question, code: string, value: ReturnType<typeof reader>) {
  const opt = q.options.find(o => o.code === code)
  return opt?.disallowWhen !== undefined && value(opt.disallowWhen) === 'T'
}

export function disallowedOptions(a: Answers, id: string): Set<string> {
  const q = question(id)
  const value = reader(policy, a)
  const locked = new Set<string>()
  for (const opt of q.options) {
    if (opt.disallowWhen !== undefined && value(opt.disallowWhen) === 'T') locked.add(opt.code)
  }
  return locked
}

export function normalize(a: Answers, version: Edition = edition): {visible: string[], answers: Answers} {
  const ids = profiles[version].questions
  for (const [id, code] of Object.entries(a))
    check(ids.includes(id) && question(id).options.some(o => o.code === code))
  const answers: Record<string, string> = {}
  const visible: string[] = []
  const value = reader(policy, answers)
  for (const q of policy.questions) {
    if (q.id !== 'S01' && answers.S01 !== 'Y') break
    if (!ids.includes(q.id) || value(q.when) !== 'T') continue
    if (q.skipWhen !== undefined && value(q.skipWhen) === 'T') continue
    visible.push(q.id)
    if (Object.hasOwn(a, q.id)) {
      const chosen = a[q.id]!
      if (!optionIsDisallowed(q, chosen, value)) answers[q.id] = chosen
    }
  }
  return { visible, answers }
}

function questionDependencyIds(q: Question): string[] {
  const out = new Set<string>(dependencies[q.when])
  if (q.skipWhen !== undefined) {
    for (const dep of dependencies[q.skipWhen]) out.add(dep)
  }
  for (const opt of q.options) {
    if (opt.disallowWhen !== undefined) {
      for (const dep of dependencies[opt.disallowWhen]) out.add(dep)
    }
  }
  return [...out]
}

export function changeMany(current: ReturnType<typeof normalize>, patch: Record<string, string>) {
  const next = normalize({ ...current.answers, ...patch })
  const dropped = current.visible.filter(key => !next.visible.includes(key))
  const cleared = next.visible.filter(key => Boolean(current.answers[key]) && !next.answers[key])
  const affected = new Set(Object.keys(patch))
  for (const key of next.visible) {
    if (current.answers[key] && next.answers[key] && questionDependencyIds(question(key)).some(parent => affected.has(parent)))
      affected.add(key)
  }
  for (const key of Object.keys(patch)) affected.delete(key)
  return { next, dropped, cleared, affected }
}

export function change(current: ReturnType<typeof normalize>, id: string, code: string) {
  check(current.visible.includes(id))
  return changeMany(current, { [id]: code })
}

export function issues({ visible, answers }: ReturnType<typeof normalize>) {
  if (answers.S01 === 'N') return { mode: 'OUT' } as const
  if (answers.S01 === 'U') return { mode: 'UNSURE' } as const
  const missing = visible.filter(id => !answers[id])
  if (missing.length) return { mode: 'INCOMPLETE', errors: missing } as const
}

export function randomize(version: Edition = edition, rng: () => number = Math.random) {
  const ids = profiles[version].questions
  const answers: Record<string, string> = { S01: 'Y' }
  const value = reader(policy, answers)
  for (const q of policy.questions) {
    if (q.id === 'S01') continue
    if (!ids.includes(q.id) || value(q.when) !== 'T') continue
    if (q.skipWhen !== undefined && value(q.skipWhen) === 'T') continue
    const allowed = q.options.filter(o => !optionIsDisallowed(q, o.code, value))
    const picked = allowed[Math.floor(rng() * allowed.length)]
    if (picked) answers[q.id] = picked.code
  }
  return normalize(answers, version)
}

export function startClock() {
  const wall = Date.now()
  const mono = performance.now()
  return () => {
    const elapsed = Date.now() - wall
    const duration = performance.now() - mono
    return (elapsed < 0 || duration < 0 ? -1 : Math.max(elapsed, duration)) / 60000
  }
}
