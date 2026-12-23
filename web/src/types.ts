export type Tri = 'F' | 'T' | 'U'
export type Status = 'GAP' | 'UNKNOWN' | 'REVIEW' | 'OK' | 'EXEMPT' | 'NA'
export type Answers = Readonly<Partial<Record<string, string>>>
export type Step = 1 | 2 | 3 | 4 | 5 | 6 | 7
export interface Trace {
  decisive: string[]          // mã câu có giá trị quyết định
  missing: string[]           // câu hiện có đáp án U cần làm rõ
  values: [Tri, Tri, Tri, Tri] // scope, exempt, review, check
}
export type Edition = 'core' | 'full'
export type EntityKind = 'ORG' | 'HOUSEHOLD' | 'INDIV' | 'UNKNOWN'
export type ProductStage = 'LIVE' | 'PRE_BETA' | 'UNKNOWN'
export interface Reference { source: 'V' | 'W', pin: string, guide: string }
export type FlowKind = 'CONTENT' | 'ACCOUNT' | 'LOG' | 'OTHER'
export interface Dossier {
  kind: string
  question: 'E06' | 'X06'
  trigger: string
  report: '09' | '10'
  notice: '01a' | '02a'
  attachments: string[]
  pins: string[]
}
export interface Finding {
  id: string
  status: Status
  title: string
  trace: Trace
  why: string
  cites: {source: string, pin: string}[]
  owner: string
  action: string
  evidence: string
  completion: string
  tipIds: string[]
  dossier?: Dossier
  note: string
  priority: 0 | 1 | 2 | 3
  reference?: Reference      // chỉ khi có chỉ dẫn tra cứu hợp lệ
}
export interface Report {
  release: string
  asOf: string
  generatedAt: string
  profile: string[]         // nhãn mô tả hoạt động
  edition: Edition
  entityKind: EntityKind
  stage: ProductStage
  flowKind: FlowKind
  sanctionRefs: string[]    // mã tiêu chí, không phải mã nghị định
  counts: Record<Status, number>
  firstThree: string[]
  findings: Finding[]
  disclaimer: string
}
export type Outcome = {mode:'OUT'|'UNSURE'|'BLOCKED'}
  | {mode:'INCOMPLETE', errors:string[]}
  | {mode:'REPORT', report:Report}
export interface ReportExportOptions {
  sample?: boolean
}
export declare function normalize(a:Answers): {visible:string[], answers:Answers}
export declare function evaluate(a:Answers, now:Date, flow:FlowKind): Outcome
export declare function makePdf(report:Report, options?: ReportExportOptions): Promise<Uint8Array>
