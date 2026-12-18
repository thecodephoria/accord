import type { Answers, Finding, Status, Step, Trace, Tri } from './types'

type Node = { op: 'const', value: Tri } | { op: 'read', q: string, byCode: Record<string, Tri> }
  | { op: 'not', arg: number } | { op: 'and' | 'or', left: number, right: number }
type Preview = typeof import('../../fixtures/policy.preview.json')
export type QuestionOption = { code: string, label: string, disallowWhen?: number }
export type Question = Omit<Preview['questions'][number], 'step' | 'options'> & {
  step: Step
  skipWhen?: number
  options: QuestionOption[]
}
export type Rule = Preview['rules'][number] & Pick<Finding, 'priority'>
export type Policy = Omit<Preview, 'nodes' | 'tables' | 'questions' | 'rules' | 'sources' | 'conflicts'> & {
  preview?: boolean
  nodes: Node[]
  questions: Question[]
  rules: Rule[]
  tables: { not: Tri[], and: Tri[], or: Tri[], decide: Status[] }
  sources: Record<string, { title: string, url: string, kind: string }>
}

const code = { F: 0, T: 1, U: 2 }
const tri = (v: Tri) => typeof v === 'string' && Object.hasOwn(code, v)
export function check(ok: unknown): asserts ok {
  if (!ok) throw new Error('Gói nội dung không hợp lệ')
}

export function validateGraph(p: Policy) {
  const { not, and, or, decide } = p.tables
  check(not.length === 3 && and.length === 9 && or.length === 9 && [...not, ...and, ...or].every(tri))
  const statuses = ['GAP', 'OK', 'UNKNOWN', 'REVIEW', 'EXEMPT', 'NA']
  check(statuses.every(s => p.statusLabels[s as Status]) && decide.length === 81 &&
    decide.every(s => statuses.includes(s)) && decide.slice(27, 30).join() === 'GAP,OK,UNKNOWN')

  const questions = new Map(p.questions.map(q => [q.id, q]))
  check(questions.size === p.questions.length && p.questions[0].id === 'S01')
  const deps: Set<string>[] = []
  function inputs(i: number) {
    check(Number.isInteger(i) && i >= 0 && i < deps.length)
    return deps[i]
  }
  // Only previous nodes may be inputs. Keep their leaves for checking question order.
  for (const n of p.nodes) {
    switch (n.op) {
      case 'const':
        check(tri(n.value))
        deps.push(new Set())
        break
      case 'read': {
        const q = questions.get(n.q)
        check(q && q.options.length === Object.keys(n.byCode).length && n.byCode.U === 'U')
        check(q.options.every(o => tri(n.byCode[o.code]) && (o.code === 'U' || n.byCode[o.code] !== 'U')))
        deps.push(new Set([n.q]))
        break
      }
      case 'not': deps.push(inputs(n.arg)); break
      case 'and':
      case 'or': deps.push(new Set([...inputs(n.left), ...inputs(n.right)])); break
      default: throw new Error('Nút không hợp lệ')
    }
  }

  const seen = new Set<string>()
  const first = p.nodes[p.questions[0].when]
  check(first.op === 'const' && first.value === 'T')
  for (const q of p.questions) {
    check(/^[A-Z]\d{2}$/.test(q.id) && Number.isInteger(q.step) && q.step >= 1 && q.step <= 7 && q.title && q.help)
    const options = new Set(q.options.map(o => o.code))
    check(options.has('U') && options.size === q.options.length && q.options.every(o => /^[A-Z0-9_]+$/.test(o.code) && o.label))
    for (const id of inputs(q.when)) check(seen.has(id))
    if (q.skipWhen !== undefined) {
      for (const id of inputs(q.skipWhen)) check(seen.has(id))
    }
    for (const o of q.options) {
      if (o.disallowWhen !== undefined) {
        check(o.code !== 'U')
        for (const id of inputs(o.disallowWhen)) check(seen.has(id))
      }
    }
    seen.add(q.id)
  }
  check(new Set(p.rules.map(r => r.id)).size === p.rules.length)
  for (const r of p.rules) {
    for (const i of [r.scope, r.exempt, r.review, r.check]) inputs(i)
    check(/^[A-Z]{2}\d{2}$/.test(r.id) && [0, 1, 2, 3].includes(r.priority) && r.title && r.action && r.owner && r.completion && r.evidence)
    check(r.cites.length && r.cites.every(c => c.pin && p.sources[c.source]?.title))
  }
  return deps
}

// One cache per pass. A question's visibility reads only already-normalized answers.
export function reader(p: Policy, answers: Answers) {
  const cache: Tri[] = []
  function value(i: number): Tri {
    if (cache[i] !== undefined) return cache[i]
    const n = p.nodes[i]
    switch (n.op) {
      case 'const': return cache[i] = n.value
      case 'read': return cache[i] = n.byCode[answers[n.q] ?? 'U']
      case 'not': return cache[i] = p.tables.not[code[value(n.arg)]]
      default: return cache[i] = p.tables[n.op][3 * code[value(n.left)] + code[value(n.right)]]
    }
  }
  return value
}

export function lookup(p: Policy, answers: Answers) {
  const value = reader(p, answers)
  const visible = Object.keys(answers)
  const when = new Map(p.questions.map(q => [q.id, q.when]))
  return (r: Rule) => {
    const columns = [r.scope, r.exempt, r.review, r.check]
    const values: Trace['values'] = [value(r.scope), value(r.exempt), value(r.review), value(r.check)]
    const status = p.tables.decide[values.reduce((i, v) => 3 * i + code[v], 0)]
    const last = values[0] !== 'T' ? 0 : values[1] !== 'F' ? 1 : values[2] !== 'F' ? 2 : 3
    const decisive = new Set<string>()
    const missing = new Set<string>()

    function trace(i: number, rootsOnly = false) {
      const n = p.nodes[i]
      if (n.op === 'const') return
      if (n.op === 'read') {
        if (answers[n.q] === undefined) {
          const parent = when.get(n.q)!
          if (value(parent) === 'U') trace(parent, true)
        } else {
          decisive.add(n.q)
          if (answers[n.q] === 'U' && status === 'UNKNOWN') missing.add(n.q)
        }
        return
      }
      if (n.op === 'not') return trace(n.arg, rootsOnly)
      const controlling = n.op === 'and' ? 'F' : 'T'
      for (const child of [n.left, n.right]) {
        if (rootsOnly ? value(child) === 'U' : value(i) !== controlling || value(child) === controlling)
          trace(child, rootsOnly)
      }
    }
    for (const i of columns.slice(0, last + 1)) trace(i)
    check(status !== 'UNKNOWN' || missing.size)
    return { status, trace: { values, decisive: visible.filter(id => decisive.has(id)), missing: visible.filter(id => missing.has(id)) } }
  }
}
