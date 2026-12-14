import { check, type Policy } from './lookup'
import type { Answers, Dossier, Finding } from './types'

type Content = typeof import('../../data/guidance.json')
export type Guidance = Omit<Content, 'dossiers'> & { dossiers: Partial<Content['dossiers']> }

export function validateGuidance(p: Policy, g: Guidance) {
  check(g.guidanceVersion === 2 && g.schemaVersion === p.schemaVersion && g.release === p.release &&
    g.asOf === p.asOf && !/\bABC\b/i.test(JSON.stringify(g)))
  const question = (id: string) => p.questions.find(q => q.id === id)
  const rule = (id: string) => p.rules.some(r => r.id === id)
  for (const f of g.flows)
    check(f.focus.every(id => question(id) && Object.hasOwn(f.hints, id)) &&
      Object.keys(f.hints).every(id => f.focus.includes(id)))
  for (const [i, v] of g.variants.entries()) {
    const terms = Object.entries(v.when)
    check(rule(v.rule) && Object.hasOwn(p.statusLabels, v.status) && terms.length &&
      terms.every(([id, code]) => question(id)?.options.some(o => o.code === code)))
    // Two conjunctions overlap unless they disagree on a shared question.
    for (const other of g.variants.slice(0, i)) {
      if (other.rule !== v.rule || other.status !== v.status) continue
      const when: Record<string, string | undefined> = other.when
      check(terms.some(([id, code]) => when[id] !== undefined && when[id] !== code))
    }
  }
  for (const [id, d] of Object.entries(g.dossiers))
    check(d && rule(id) && question(d.question) && d.pins.every(pin => Object.hasOwn(p.sources, pin.split(' ')[0])))
  for (const tip of g.operationalTips) check(tip.appliesTo.length && tip.appliesTo.every(rule))
  for (const group of [g.flows, g.operationalTips, g.variants])
    check(new Set(group.map(item => item.id)).size === group.length)
}

export function attachGuidance(f: Finding, answers: Answers, g: Guidance) {
  const variants = g.variants.filter(v => v.rule === f.id && v.status === f.status &&
    Object.entries(v.when).every(([id, code]) => answers[id] === code))
  check(variants.length <= 1)
  if (variants.length) {
    f.action = variants[0].action
    f.completion = variants[0].completion
  }
  if (['GAP', 'REVIEW', 'UNKNOWN'].includes(f.status))
    f.tipIds = g.operationalTips.filter(t => t.appliesTo.includes(f.id)).map(t => t.id)
  const dossier = (g.dossiers as Record<string, Dossier>)[f.id]
  if (dossier && ((f.status === 'GAP' && answers[dossier.question] === 'MISSING') ||
      (f.status === 'OK' && answers[dossier.question] === 'SENT'))) f.dossier = dossier
}

export function dossierLabel(f: Finding) {
  return f.status === 'OK' ? 'Đối chiếu hồ sơ đã gửi và giữ biên nhận. Đã gửi chưa có nghĩa là đã được chấp thuận.'
    : 'Kiểm tra phần còn thiếu trong hồ sơ.'
}
