import { dependencies, edition, policy, profiles } from './gate'
import { check, reader } from './lookup'
import type { Answers, Edition } from './types'

export function question(id: string) {
  return policy.questions.find(q => q.id === id)!
}

export function label(a: Answers, id: string) {
  return question(id).options.find(o => o.code === a[id])?.label ?? ''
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
    visible.push(q.id)
    if (Object.hasOwn(a, q.id)) answers[q.id] = a[q.id]!
  }
  return { visible, answers }
}

export function change(current: ReturnType<typeof normalize>, id: string, code: string) {
  check(current.visible.includes(id))
  const next = normalize({ ...current.answers, [id]: code })
  const dropped = current.visible.filter(key => !next.visible.includes(key))
  const affected = new Set([id])
  for (const key of next.visible) {
    if (current.answers[key] && [...dependencies[question(key).when]].some(parent => affected.has(parent)))
      affected.add(key)
  }
  affected.delete(id)
  return { next, dropped, affected }
}

export function issues({ visible, answers }: ReturnType<typeof normalize>) {
  if (answers.S01 === 'N') return { mode: 'OUT' } as const
  if (answers.S01 === 'U') return { mode: 'UNSURE' } as const
  const missing = visible.filter(id => !answers[id])
  if (missing.length) return { mode: 'INCOMPLETE', errors: missing } as const
  const value = reader(policy, answers)
  const errors = policy.conflicts.filter(c => value(c.when) === 'T').map(c => c.id)
  if (errors.length) return { mode: 'CONFLICT', errors } as const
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
