/-
  Core finite domain model for the Vietnamese Digital Compliance Self-Assessment
  (docs/SPEC-Tuan-thu-so.md v1.3, Section 5).

  All types in this module are pure, finite, and strictly typed:
  - `Tri` (Kleene 3-valued logic: f = 0, t = 1, u = 2)
  - `Result` (6 statuses: na, unknown, exempt, review, gap, ok)
  - `SourceId`, `IsoDate`, `Pin`, `Cite`
  - `FactId` (74 questions in strict forward-DAG catalog order)
  - `KnownChoice q` and `Choice q` (per-question finite domains; distinct types for
    distinct semantics such as E06.OLD, X06.OLD, A06.OLD; `in` cannot target `U`)
  - `Env`, `PredId` (45 named predicates), `Expr` (closed 6-form expression language)
  - `Subject`, `NormId`, `Norm`, `Relation`, `RuleId`, `TopicId`, `Criterion`, `Coverage`
-/

namespace Policy

/-- Non-empty list ensuring `in` membership tests always specify at least one option. -/
structure NonEmptyList (α : Type u) where
  head : α
  tail : List α := []
  deriving DecidableEq, Repr

namespace NonEmptyList

def toList {α : Type u} (xs : NonEmptyList α) : List α :=
  xs.head :: xs.tail

def mem {α : Type u} [BEq α] (xs : NonEmptyList α) (a : α) : Bool :=
  (xs.head == a) || xs.tail.any (· == a)

instance {α : Type u} [DecidableEq α] : BEq (NonEmptyList α) where
  beq a b := decide (a = b)

instance {α : Type u} [DecidableEq α] : LawfulBEq (NonEmptyList α) where
  eq_of_beq h := of_decide_eq_true h
  rfl := decide_eq_true rfl

end NonEmptyList

/-- Kleene 3-valued truth domain with table encoding F = 0, T = 1, U = 2. -/
inductive Tri where
  | f
  | t
  | u
  deriving DecidableEq, Repr, Inhabited

namespace Tri

def toNat : Tri → Nat
  | .f => 0
  | .t => 1
  | .u => 2

def ofNat? : Nat → Option Tri
  | 0 => some .f
  | 1 => some .t
  | 2 => some .u
  | _ => none

def toCode : Tri → String
  | .f => "F"
  | .t => "T"
  | .u => "U"

def ofBool : Bool → Tri
  | false => .f
  | true => .t

def all : List Tri := [.f, .t, .u]

instance : BEq Tri where
  beq a b := decide (a = b)

instance : LawfulBEq Tri where
  eq_of_beq h := of_decide_eq_true h
  rfl := decide_eq_true rfl

end Tri

/-- Six compliance evaluation outcomes per SPEC Section 4. -/
inductive Result where
  | na
  | unknown
  | exempt
  | review
  | gap
  | ok
  deriving DecidableEq, Repr, Inhabited

namespace Result

def toCode : Result → String
  | .na => "NA"
  | .unknown => "UNKNOWN"
  | .exempt => "EXEMPT"
  | .review => "REVIEW"
  | .gap => "GAP"
  | .ok => "OK"

def ofCode? : String → Option Result
  | "NA" => some .na
  | "UNKNOWN" => some .unknown
  | "EXEMPT" => some .exempt
  | "REVIEW" => some .review
  | "GAP" => some .gap
  | "OK" => some .ok
  | _ => none

def all : List Result := [.na, .unknown, .exempt, .review, .gap, .ok]

instance : BEq Result where
  beq a b := decide (a = b)

instance : LawfulBEq Result where
  eq_of_beq h := of_decide_eq_true h
  rfl := decide_eq_true rfl

end Result

/-- Gregorian calendar month length helper for compile-time valid `IsoDate` checks. -/
def daysInMonth (year month : Nat) : Nat :=
  match month with
  | 1 | 3 | 5 | 7 | 8 | 10 | 12 => 31
  | 4 | 6 | 9 | 11 => 30
  | 2 =>
    if (year % 4 == 0 && year % 100 != 0) || (year % 400 == 0) then 29 else 28
  | _ => 0

/-- Calendar date in ISO 8601 `YYYY-MM-DD` form with exact calendar day validation. -/
structure IsoDate where
  year : Nat
  month : Nat
  day : Nat
  hMonth : 1 ≤ month ∧ month ≤ 12 := by decide
  hDay : 1 ≤ day ∧ day ≤ daysInMonth year month := by decide
  deriving DecidableEq, Repr

namespace IsoDate

private def padNat (width n : Nat) : String :=
  let s := toString n
  if s.length >= width then s
  else String.ofList (List.replicate (width - s.length) '0') ++ s

def toString (d : IsoDate) : String :=
  s!"{padNat 4 d.year}-{padNat 2 d.month}-{padNat 2 d.day}"

def cmp (a b : IsoDate) : Ordering :=
  match compare a.year b.year with
  | .eq =>
    match compare a.month b.month with
    | .eq => compare a.day b.day
    | o => o
  | o => o

instance : Ord IsoDate := ⟨IsoDate.cmp⟩
instance : ToString IsoDate := ⟨IsoDate.toString⟩

instance : BEq IsoDate where
  beq a b := decide (a = b)

end IsoDate

/-- Finite identifiers of the 15 locked legal sources in ADR-001 / SPEC Appendix A. -/
inductive SourceId where
  | D | H | Q | P | G | M | N | K | R | V | W | A | I | J | Z
  deriving DecidableEq, Repr, Inhabited

namespace SourceId

def toCode : SourceId → String
  | .D => "D" | .H => "H" | .Q => "Q" | .P => "P" | .G => "G"
  | .M => "M" | .N => "N" | .K => "K" | .R => "R" | .V => "V"
  | .W => "W" | .A => "A" | .I => "I" | .J => "J" | .Z => "Z"

def all : List SourceId :=
  [.D, .H, .Q, .P, .G, .M, .N, .K, .R, .V, .W, .A, .I, .J, .Z]

def isCriteria : SourceId → Bool
  | .D | .H | .Q | .P | .G | .M | .N | .K | .R | .A | .I | .J => true
  | .V | .W | .Z => false

def isSanction : SourceId → Bool
  | .V | .W => true
  | _ => false

def isPending : SourceId → Bool
  | .Z => true
  | _ => false

instance : BEq SourceId where
  beq a b := decide (a = b)

instance : LawfulBEq SourceId where
  eq_of_beq h := of_decide_eq_true h
  rfl := decide_eq_true rfl

end SourceId

inductive Milestone where
  | p0
  | p1
  | pending
  deriving DecidableEq, Repr, Inhabited

namespace Milestone

def toCode : Milestone → String
  | .p0 => "P0"
  | .p1 => "P1"
  | .pending => "PENDING"

end Milestone

inductive SourceKind where
  | criteria
  | sanction
  | pending
  deriving DecidableEq, Repr, Inhabited

namespace SourceKind

def toCode : SourceKind → String
  | .criteria => "criteria"
  | .sanction => "sanction"
  | .pending => "pending"

end SourceKind

structure SupplementaryUrl where
  label : String
  url : String
  hLabelNonEmpty : label ≠ "" := by simp
  hUrlNonEmpty : url ≠ "" := by simp
  deriving DecidableEq, Repr

structure SourceInfo where
  id : SourceId
  title : String
  number : String
  url : String
  effectiveDate : IsoDate
  milestone : Milestone
  kind : SourceKind
  note : String
  supplementaryUrls : List SupplementaryUrl := []
  hTitleNonEmpty : title ≠ "" := by simp
  hNumberNonEmpty : number ≠ "" := by simp
  hUrlNonEmpty : url ≠ "" := by simp
  hNoteNonEmpty : note ≠ "" := by simp
  deriving DecidableEq, Repr

/-- Helper verifying an optional locator string is either `none` or non-empty. -/
def optNonEmpty : Option String → Bool
  | none => true
  | some s => !s.isEmpty

/-- Atomic legal pin (source, document version, single locator, validity dates). -/
structure Pin where
  source : SourceId
  documentVersion : String
  article : Option String := none
  clause : Option String := none
  point : Option String := none
  appendix : Option String := none
  effectiveFrom : IsoDate
  effectiveUntil : Option IsoDate := none
  hVersionNonEmpty : documentVersion ≠ "" := by simp
  hHasLocator : (article.isSome || clause.isSome || point.isSome || appendix.isSome) = true := by decide
  hLocatorsNonEmpty : (optNonEmpty article && optNonEmpty clause && optNonEmpty point && optNonEmpty appendix) = true := by
    simp [optNonEmpty]
  hDateOrder : (match effectiveUntil with | none => true | some u => IsoDate.cmp effectiveFrom u != .gt) = true := by decide
  deriving DecidableEq, Repr

/-- Display citation pair `{source, pin}` exported into `policy.json`. Pending source `Z` is forbidden. -/
structure Cite where
  source : SourceId
  pin : String
  hNotPending : source ≠ .Z := by decide
  hPinNonEmpty : pin ≠ "" := by simp
  deriving DecidableEq, Repr

/-! ## Finite Question Identifiers and Per-Question Answer Domains -/

/-- All 74 fact/question IDs in exact forward-DAG catalog order (A13–A14 precede A05–A12). -/
inductive FactId where
  | S01 | S02 | S03 | S04
  | D01 | D02 | D03 | D04 | D05 | D06
  | P01 | P02 | P03 | P04 | P05 | P06 | P07 | P08 | P09 | P10 | P11 | P12 | P13 | P14
  | E01 | E02 | E03 | E04 | E05 | E06 | E07
  | C01 | C02 | C03 | C04 | C05 | C06 | C07 | C08 | C09
  | A01 | A02 | A03 | A04 | A13 | A14 | A05 | A06 | A07 | A08 | A09 | A10 | A11 | A12
  | X01 | X02 | X03 | X04 | X05 | X06 | X07
  | N01 | N02 | N03 | N04 | N05 | N06 | N07 | N08
  | H01 | H02 | H03 | H04 | H05
  deriving DecidableEq, Repr, Inhabited

namespace FactId

instance : BEq FactId where
  beq a b := decide (a = b)

instance : LawfulBEq FactId where
  eq_of_beq h := of_decide_eq_true h
  rfl := decide_eq_true rfl

def all : List FactId :=
  [ .S01, .S02, .S03, .S04
  , .D01, .D02, .D03, .D04, .D05, .D06
  , .P01, .P02, .P03, .P04, .P05, .P06, .P07, .P08, .P09, .P10, .P11, .P12, .P13, .P14
  , .E01, .E02, .E03, .E04, .E05, .E06, .E07
  , .C01, .C02, .C03, .C04, .C05, .C06, .C07, .C08, .C09
  , .A01, .A02, .A03, .A04, .A13, .A14, .A05, .A06, .A07, .A08, .A09, .A10, .A11, .A12
  , .X01, .X02, .X03, .X04, .X05, .X06, .X07
  , .N01, .N02, .N03, .N04, .N05, .N06, .N07, .N08
  , .H01, .H02, .H03, .H04, .H05
  ]

def toCode : FactId → String
  | .S01 => "S01" | .S02 => "S02" | .S03 => "S03" | .S04 => "S04"
  | .D01 => "D01" | .D02 => "D02" | .D03 => "D03" | .D04 => "D04" | .D05 => "D05" | .D06 => "D06"
  | .P01 => "P01" | .P02 => "P02" | .P03 => "P03" | .P04 => "P04" | .P05 => "P05"
  | .P06 => "P06" | .P07 => "P07" | .P08 => "P08" | .P09 => "P09" | .P10 => "P10"
  | .P11 => "P11" | .P12 => "P12" | .P13 => "P13" | .P14 => "P14"
  | .E01 => "E01" | .E02 => "E02" | .E03 => "E03" | .E04 => "E04" | .E05 => "E05"
  | .E06 => "E06" | .E07 => "E07"
  | .C01 => "C01" | .C02 => "C02" | .C03 => "C03" | .C04 => "C04" | .C05 => "C05"
  | .C06 => "C06" | .C07 => "C07" | .C08 => "C08" | .C09 => "C09"
  | .A01 => "A01" | .A02 => "A02" | .A03 => "A03" | .A04 => "A04" | .A13 => "A13" | .A14 => "A14"
  | .A05 => "A05" | .A06 => "A06" | .A07 => "A07" | .A08 => "A08" | .A09 => "A09"
  | .A10 => "A10" | .A11 => "A11" | .A12 => "A12"
  | .X01 => "X01" | .X02 => "X02" | .X03 => "X03" | .X04 => "X04" | .X05 => "X05"
  | .X06 => "X06" | .X07 => "X07"
  | .N01 => "N01" | .N02 => "N02" | .N03 => "N03" | .N04 => "N04" | .N05 => "N05"
  | .N06 => "N06" | .N07 => "N07" | .N08 => "N08"
  | .H01 => "H01" | .H02 => "H02" | .H03 => "H03" | .H04 => "H04" | .H05 => "H05"

def ofCode? (s : String) : Option FactId :=
  all.find? (fun q => q.toCode == s)

def index (q : FactId) : Nat :=
  q.ctorIdx

end FactId

/-!
  Distinct per-question non-unknown option types.
  Notice that E06 (`ImpactFileOpt`), X06 (`TransferFileOpt`), and A06 (`AiLaunchEraOpt`)
  have completely distinct inductive types even though all three contain code `"OLD"`.
  Similarly, X01 (`TransferLocationOpt`) and A09 (`AiListOpt`) are separate types despite `"NO"`,
  and D01 (`DataRoleOpt`) and H02 (`SystemRoleOpt`) are separate types despite `"OWNER"`/`"BOTH"`.
-/

inductive YesNoOpt where | y | n deriving DecidableEq, Repr, Inhabited
inductive EntityKindOpt where | org | household | indiv deriving DecidableEq, Repr, Inhabited
inductive StageOpt where | live | preBeta deriving DecidableEq, Repr, Inhabited
inductive DataRoleOpt where | owner | manager | both | neither deriving DecidableEq, Repr, Inhabited
inductive DataClassOpt where | core | important | other | unset deriving DecidableEq, Repr, Inhabited
inductive PersonalRoleOpt where | ctrl | both | proc | third deriving DecidableEq, Repr, Inhabited
inductive LegalBasisOpt where | consent | other | none deriving DecidableEq, Repr, Inhabited
inductive SensitiveTransferOpt where | y | n | check deriving DecidableEq, Repr, Inhabited
inductive OrgSizeOpt where | micro | small | other deriving DecidableEq, Repr, Inhabited
/-- E06: personal data processing impact assessment dossier status (distinct from X06 and A06). -/
inductive ImpactFileOpt where | old | sent | missing deriving DecidableEq, Repr, Inhabited
inductive CloudProcedureOpt where | done | missing | check deriving DecidableEq, Repr, Inhabited
inductive AiReviewCycleOpt where | due | first | check deriving DecidableEq, Repr, Inhabited
inductive AiRoleOpt where | vendor | deploy | both | user deriving DecidableEq, Repr, Inhabited
/-- A06: AI system deployment era before/after 01/03/2026 (distinct from E06 and X06). -/
inductive AiLaunchEraOpt where | old | mid | new deriving DecidableEq, Repr, Inhabited
inductive AiRiskOpt where | high | med | low deriving DecidableEq, Repr, Inhabited
inductive AiListOpt where | match | exclusion | no deriving DecidableEq, Repr, Inhabited
inductive TransferLocationOpt where | abroad | fzone | no deriving DecidableEq, Repr, Inhabited
/-- X06: cross-border transfer impact dossier status (distinct from E06 and A06). -/
inductive TransferFileOpt where | old | sent | missing deriving DecidableEq, Repr, Inhabited
inductive LocalDataScopeOpt where | all | part | none | rel deriving DecidableEq, Repr, Inhabited
inductive LogRetentionOpt where | y | n | early deriving DecidableEq, Repr, Inhabited
inductive SystemRoleOpt where | owner | op | both | other deriving DecidableEq, Repr, Inhabited
inductive SystemClassOpt where | normal | special deriving DecidableEq, Repr, Inhabited

/-- Non-unknown answer domain indexed by `FactId`. `U` is excluded by type from `in` tests. -/
abbrev KnownChoice : FactId → Type
  | .S03 => EntityKindOpt
  | .S04 => StageOpt
  | .D01 => DataRoleOpt
  | .D02 => DataClassOpt
  | .P02 => PersonalRoleOpt
  | .P08 => LegalBasisOpt
  | .P13 => SensitiveTransferOpt
  | .E01 => OrgSizeOpt
  | .E06 => ImpactFileOpt
  | .C09 => CloudProcedureOpt
  | .A13 => AiReviewCycleOpt
  | .A05 => AiRoleOpt
  | .A06 => AiLaunchEraOpt
  | .A08 => AiRiskOpt
  | .A09 => AiListOpt
  | .X01 => TransferLocationOpt
  | .X06 => TransferFileOpt
  | .N04 => LocalDataScopeOpt
  | .N08 => LogRetentionOpt
  | .H02 => SystemRoleOpt
  | .H04 => SystemClassOpt
  | _ => YesNoOpt

namespace KnownChoice

instance instDecidableEq (q : FactId) : DecidableEq (KnownChoice q) := by
  cases q <;> infer_instance

instance instRepr (q : FactId) : Repr (KnownChoice q) := by
  cases q <;> infer_instance

instance instBEq (q : FactId) : BEq (KnownChoice q) where
  beq a b := decide (a = b)

instance instLawfulBEq (q : FactId) : LawfulBEq (KnownChoice q) where
  eq_of_beq h := of_decide_eq_true h
  rfl := decide_eq_true rfl

def all : (q : FactId) → List (KnownChoice q)
  | .S03 => [.org, .household, .indiv]
  | .S04 => [.live, .preBeta]
  | .D01 => [.owner, .manager, .both, .neither]
  | .D02 => [.core, .important, .other, .unset]
  | .P02 => [.ctrl, .both, .proc, .third]
  | .P08 => [.consent, .other, .none]
  | .P13 => [.y, .n, .check]
  | .E01 => [.micro, .small, .other]
  | .E06 => [.old, .sent, .missing]
  | .C09 => [.done, .missing, .check]
  | .A13 => [.due, .first, .check]
  | .A05 => [.vendor, .deploy, .both, .user]
  | .A06 => [.old, .mid, .new]
  | .A08 => [.high, .med, .low]
  | .A09 => [.match, .exclusion, .no]
  | .X01 => [.abroad, .fzone, .no]
  | .X06 => [.old, .sent, .missing]
  | .N04 => [LocalDataScopeOpt.all, .part, .none, .rel]
  | .N08 => [.y, .n, .early]
  | .H02 => [.owner, .op, .both, .other]
  | .H04 => [.normal, .special]
  | .S01 | .S02
  | .D03 | .D04 | .D05 | .D06
  | .P01 | .P03 | .P04 | .P05 | .P06 | .P07 | .P09 | .P10 | .P11 | .P12 | .P14
  | .E02 | .E03 | .E04 | .E05 | .E07
  | .C01 | .C02 | .C03 | .C04 | .C05 | .C06 | .C07 | .C08
  | .A01 | .A02 | .A03 | .A04 | .A14 | .A07 | .A10 | .A11 | .A12
  | .X02 | .X03 | .X04 | .X05 | .X07
  | .N01 | .N02 | .N03 | .N05 | .N06 | .N07
  | .H01 | .H03 | .H05 => [.y, .n]

def toCode : (q : FactId) → KnownChoice q → String
  | .S03, .org => "ORG" | .S03, .household => "HOUSEHOLD" | .S03, .indiv => "INDIV"
  | .S04, .live => "LIVE" | .S04, .preBeta => "PRE_BETA"
  | .D01, .owner => "OWNER" | .D01, .manager => "MANAGER" | .D01, .both => "BOTH" | .D01, .neither => "NEITHER"
  | .D02, .core => "CORE" | .D02, .important => "IMPORTANT" | .D02, .other => "OTHER" | .D02, .unset => "UNSET"
  | .P02, .ctrl => "CTRL" | .P02, .both => "BOTH" | .P02, .proc => "PROC" | .P02, .third => "THIRD"
  | .P08, .consent => "CONSENT" | .P08, .other => "OTHER" | .P08, .none => "NONE"
  | .P13, .y => "Y" | .P13, .n => "N" | .P13, .check => "CHECK"
  | .E01, .micro => "MICRO" | .E01, .small => "SMALL" | .E01, .other => "OTHER"
  | .E06, .old => "OLD" | .E06, .sent => "SENT" | .E06, .missing => "MISSING"
  | .C09, .done => "DONE" | .C09, .missing => "MISSING" | .C09, .check => "CHECK"
  | .A13, .due => "DUE" | .A13, .first => "FIRST" | .A13, .check => "CHECK"
  | .A05, .vendor => "VENDOR" | .A05, .deploy => "DEPLOY" | .A05, .both => "BOTH" | .A05, .user => "USER"
  | .A06, .old => "OLD" | .A06, .mid => "MID" | .A06, .new => "NEW"
  | .A08, .high => "HIGH" | .A08, .med => "MED" | .A08, .low => "LOW"
  | .A09, .match => "MATCH" | .A09, .exclusion => "EXCLUSION" | .A09, .no => "NO"
  | .X01, .abroad => "ABROAD" | .X01, .fzone => "FZONE" | .X01, .no => "NO"
  | .X06, .old => "OLD" | .X06, .sent => "SENT" | .X06, .missing => "MISSING"
  | .N04, LocalDataScopeOpt.all => "ALL" | .N04, .part => "PART" | .N04, .none => "NONE" | .N04, .rel => "REL"
  | .N08, .y => "Y" | .N08, .n => "N" | .N08, .early => "EARLY"
  | .H02, .owner => "OWNER" | .H02, .op => "OP" | .H02, .both => "BOTH" | .H02, .other => "OTHER"
  | .H04, .normal => "NORMAL" | .H04, .special => "SPECIAL"
  | .S01, .y | .S02, .y
  | .D03, .y | .D04, .y | .D05, .y | .D06, .y
  | .P01, .y | .P03, .y | .P04, .y | .P05, .y | .P06, .y | .P07, .y | .P09, .y | .P10, .y | .P11, .y | .P12, .y | .P14, .y
  | .E02, .y | .E03, .y | .E04, .y | .E05, .y | .E07, .y
  | .C01, .y | .C02, .y | .C03, .y | .C04, .y | .C05, .y | .C06, .y | .C07, .y | .C08, .y
  | .A01, .y | .A02, .y | .A03, .y | .A04, .y | .A14, .y | .A07, .y | .A10, .y | .A11, .y | .A12, .y
  | .X02, .y | .X03, .y | .X04, .y | .X05, .y | .X07, .y
  | .N01, .y | .N02, .y | .N03, .y | .N05, .y | .N06, .y | .N07, .y
  | .H01, .y | .H03, .y | .H05, .y => "Y"
  | .S01, .n | .S02, .n
  | .D03, .n | .D04, .n | .D05, .n | .D06, .n
  | .P01, .n | .P03, .n | .P04, .n | .P05, .n | .P06, .n | .P07, .n | .P09, .n | .P10, .n | .P11, .n | .P12, .n | .P14, .n
  | .E02, .n | .E03, .n | .E04, .n | .E05, .n | .E07, .n
  | .C01, .n | .C02, .n | .C03, .n | .C04, .n | .C05, .n | .C06, .n | .C07, .n | .C08, .n
  | .A01, .n | .A02, .n | .A03, .n | .A04, .n | .A14, .n | .A07, .n | .A10, .n | .A11, .n | .A12, .n
  | .X02, .n | .X03, .n | .X04, .n | .X05, .n | .X07, .n
  | .N01, .n | .N02, .n | .N03, .n | .N05, .n | .N06, .n | .N07, .n
  | .H01, .n | .H03, .n | .H05, .n => "N"

def ofCode? (q : FactId) (s : String) : Option (KnownChoice q) :=
  (all q).find? (fun c => toCode q c == s)

theorem mem_all (q : FactId) (v : KnownChoice q) : v ∈ all q := by
  cases q <;> cases v <;> decide

theorem all_nodup (q : FactId) : (all q).Nodup := by
  cases q <;> decide

theorem ofCode_toCode (q : FactId) (v : KnownChoice q) :
    ofCode? q (toCode q v) = some v := by
  cases q <;> cases v <;> decide

end KnownChoice

/-- Complete answer domain for question `q`, always including explicit `U` ("Chưa rõ"). -/
inductive Choice (q : FactId) where
  | known (val : KnownChoice q)
  | u

namespace Choice

instance instDecidableEq (q : FactId) : DecidableEq (Choice q) := fun a b =>
  match a, b with
  | .known x, .known y =>
    if h : x = y then isTrue (by subst h; rfl)
    else isFalse (fun hEq => h (Choice.known.inj hEq))
  | .u, .u => isTrue rfl
  | .known _, .u => isFalse (fun h => by cases h)
  | .u, .known _ => isFalse (fun h => by cases h)

instance instRepr (q : FactId) : Repr (Choice q) where
  reprPrec c _ :=
    match c with
    | .known v => s!"Choice.known ({KnownChoice.toCode q v})"
    | .u => "Choice.u"

instance instBEq (q : FactId) : BEq (Choice q) where
  beq a b := decide (a = b)

instance instLawfulBEq (q : FactId) : LawfulBEq (Choice q) where
  eq_of_beq h := of_decide_eq_true h
  rfl := decide_eq_true rfl

def all (q : FactId) : List (Choice q) :=
  (KnownChoice.all q).map Choice.known ++ [.u]

def toCode (q : FactId) : Choice q → String
  | .known v => KnownChoice.toCode q v
  | .u => "U"

def ofCode? (q : FactId) (s : String) : Option (Choice q) :=
  if s == "U" then some .u
  else (KnownChoice.ofCode? q s).map Choice.known

theorem mem_all (q : FactId) (c : Choice q) : c ∈ all q := by
  cases c with
  | u => simp [all]
  | known v => simp [all, KnownChoice.mem_all]

theorem all_nodup (q : FactId) : (all q).Nodup := by
  cases q <;> decide

theorem ofCode_toCode (q : FactId) (c : Choice q) :
    ofCode? q (toCode q c) = some c := by
  cases q <;> cases c with
  | u => decide
  | known v => cases v <;> decide

end Choice

/-- Typed user-answer environment: `none` = absent/hidden, `some .u` = explicit U, `some (.known v)` = known code. -/
abbrev Env := (q : FactId) → Option (Choice q)

namespace Env

def empty : Env := fun _ => none

def set (env : Env) (q : FactId) (v : Option (Choice q)) : Env :=
  fun q' =>
    if h : q' = q then h ▸ v else env q'

@[simp] theorem set_same (env : Env) (q : FactId) (v : Option (Choice q)) :
    env.set q v q = v := by
  simp [set]

@[simp] theorem set_other (env : Env) (q q' : FactId) (v : Option (Choice q)) (h : q' ≠ q) :
    env.set q v q' = env q' := by
  simp [set, h]

end Env

/-! ## Named Predicates and Closed 6-Form Expression Language -/

/-- All 45 reusable named predicates from SPEC Appendix B in strict topological order. -/
inductive PredId where
  | isOrg
  | isHousehold
  | isIndiv
  | nonOrg
  | liveStage
  | preBeta
  | hasDataRole
  | manages
  | specialData
  | personal
  | controller
  | processor
  | sensitive
  | collects
  | consent
  | smallGroup
  | excluded
  | eligible
  | relief
  | cloud
  | personalAI
  | autoAI
  | xBorder
  | employeeOnly
  | otherException
  | anyFile
  | provider
  | enterpriseProvider
  | nonOrgProvider
  | localData
  | systemVN
  | systemOrg
  | systemOwner
  | systemOperator
  | aiVendor
  | aiDeployer
  | aiRegulatedRole
  | aiListSignal
  | aiTransition
  | aiClassified
  | aiNotify
  | cloudSigner
  | aiYearDue
  | sensitiveTransfer
  | logPlan
  deriving DecidableEq, Repr, Inhabited

namespace PredId

instance : BEq PredId where
  beq a b := decide (a = b)

instance : LawfulBEq PredId where
  eq_of_beq h := of_decide_eq_true h
  rfl := decide_eq_true rfl

def rank (p : PredId) : Nat := p.ctorIdx

def all : List PredId :=
  [ .isOrg, .isHousehold, .isIndiv, .nonOrg, .liveStage, .preBeta
  , .hasDataRole, .manages, .specialData, .personal, .controller, .processor
  , .sensitive, .collects, .consent, .smallGroup, .excluded, .eligible, .relief
  , .cloud, .personalAI, .autoAI, .xBorder, .employeeOnly, .otherException
  , .anyFile, .provider, .enterpriseProvider, .nonOrgProvider, .localData
  , .systemVN, .systemOrg, .systemOwner, .systemOperator
  , .aiVendor, .aiDeployer, .aiRegulatedRole, .aiListSignal, .aiTransition
  , .aiClassified, .aiNotify, .cloudSigner, .aiYearDue, .sensitiveTransfer, .logPlan
  ]

def maxRank : Nat := 44

theorem rank_le_maxRank (p : PredId) : p.rank ≤ maxRank := by
  cases p <;> decide

end PredId

/-- Closed 6-form expression language per SPEC Section 3 (`const`, `inSet`, `ref`, `not`, `all`, `any`). -/
inductive Expr where
  | const (value : Bool)
  | inSet (q : FactId) (allowed : NonEmptyList (KnownChoice q))
  | ref (p : PredId)
  | not (e : Expr)
  | all (es : List Expr)
  | any (es : List Expr)

namespace Expr

/-- Shorthand for `["in", q, v]`. -/
def is (q : FactId) (v : KnownChoice q) : Expr :=
  .inSet q ⟨v, []⟩

/-- Shorthand for `["in", q, v1, v2, ...]`. -/
def inMany (q : FactId) (head : KnownChoice q) (tail : List (KnownChoice q)) : Expr :=
  .inSet q ⟨head, tail⟩

def decEq : (a b : Expr) → Decidable (a = b)
  | .const a, .const b =>
    if h : a = b then isTrue (by subst h; rfl) else isFalse (fun hEq => h (Expr.const.inj hEq))
  | .inSet q₁ xs₁, .inSet q₂ xs₂ =>
    if hq : q₁ = q₂ then by
      subst hq
      if hxs : xs₁ = xs₂ then
        exact isTrue (by subst hxs; rfl)
      else
        exact isFalse (fun hEq => by cases hEq; exact hxs rfl)
    else
      isFalse (fun hEq => by cases hEq; exact hq rfl)
  | .ref p₁, .ref p₂ =>
    if h : p₁ = p₂ then isTrue (by subst h; rfl) else isFalse (fun hEq => h (Expr.ref.inj hEq))
  | .not e₁, .not e₂ =>
    match decEq e₁ e₂ with
    | isTrue h => isTrue (by subst h; rfl)
    | isFalse h => isFalse (fun hEq => h (Expr.not.inj hEq))
  | .all xs₁, .all xs₂ =>
    match decEqList xs₁ xs₂ with
    | isTrue h => isTrue (by subst h; rfl)
    | isFalse h => isFalse (fun hEq => h (Expr.all.inj hEq))
  | .any xs₁, .any xs₂ =>
    match decEqList xs₁ xs₂ with
    | isTrue h => isTrue (by subst h; rfl)
    | isFalse h => isFalse (fun hEq => h (Expr.any.inj hEq))
  | .const _, .inSet _ _ | .const _, .ref _ | .const _, .not _ | .const _, .all _ | .const _, .any _
  | .inSet _ _, .const _ | .inSet _ _, .ref _ | .inSet _ _, .not _ | .inSet _ _, .all _ | .inSet _ _, .any _
  | .ref _, .const _ | .ref _, .inSet _ _ | .ref _, .not _ | .ref _, .all _ | .ref _, .any _
  | .not _, .const _ | .not _, .inSet _ _ | .not _, .ref _ | .not _, .all _ | .not _, .any _
  | .all _, .const _ | .all _, .inSet _ _ | .all _, .ref _ | .all _, .not _ | .all _, .any _
  | .any _, .const _ | .any _, .inSet _ _ | .any _, .ref _ | .any _, .not _ | .any _, .all _ =>
    isFalse (fun h => by cases h)
where
  decEqList : (a b : List Expr) → Decidable (a = b)
    | [], [] => isTrue rfl
    | [], _ :: _ => isFalse (fun h => by cases h)
    | _ :: _, [] => isFalse (fun h => by cases h)
    | x :: xs, y :: ys =>
      match decEq x y, decEqList xs ys with
      | isTrue hx, isTrue hxs => isTrue (by subst hx; subst hxs; rfl)
      | isFalse hx, _ => isFalse (fun h => by cases h; exact hx rfl)
      | _, isFalse hxs => isFalse (fun h => by cases h; exact hxs rfl)

instance : DecidableEq Expr := Expr.decEq

instance : BEq Expr where
  beq a b := decide (a = b)

instance : LawfulBEq Expr where
  eq_of_beq h := of_decide_eq_true h
  rfl := decide_eq_true rfl

def reprAux : Expr → String
  | .const true => "true"
  | .const false => "false"
  | .inSet q xs =>
    let codes := (xs.toList.map (KnownChoice.toCode q)).intersperse ", " |> String.join
    s!"in({q.toCode}, [{codes}])"
  | .ref p => s!"ref({reprStr p})"
  | .not e => s!"not({reprAux e})"
  | .all es => s!"all([{String.intercalate ", " (es.map reprAux)}])"
  | .any es => s!"any([{String.intercalate ", " (es.map reprAux)}])"

instance : Repr Expr where
  reprPrec e _ := reprAux e

/-- Checks SPEC Section 3 / `catalog.schema.json` arity constraint (`all`/`any` have ≥ 2 operands). -/
def validArity : Expr → Bool
  | .const _ => true
  | .inSet _ _ => true
  | .ref _ => true
  | .not e => e.validArity
  | .all es => es.length ≥ 2 && validArityList es
  | .any es => es.length ≥ 2 && validArityList es
where
  validArityList : List Expr → Bool
    | [] => true
    | e :: es => e.validArity && validArityList es

end Expr

/-! ## Legal Modeling Types: Subject, NormId, Norm, Relation, Criterion, Coverage -/

/-- Legal role across Vietnamese digital compliance regimes; an activity may hold multiple roles. -/
inductive Subject where
  | dataOwner
  | dataManager
  | systemOwner
  | systemOperator
  | controller
  | processor
  | controllerProcessor
  | transferor
  | cloudUser
  | cyberServiceProvider
  | nonOrgServiceProvider
  | aiProvider
  | aiDeployer
  | operatorAny
  deriving DecidableEq, Repr, Inhabited

/-- Stable internal legal-norm identifier with explicit model version. -/
structure NormId where
  code : String
  version : String
  hCodeNonEmpty : code ≠ "" := by simp
  hVersionNonEmpty : version ≠ "" := by simp
  deriving DecidableEq, Repr

/-- Strict separation of direct obligations, mandatory manual reviews, and sanction guides. -/
inductive NormKind where
  | obligation
  | manualReview
  | sanctionGuide
  deriving DecidableEq, Repr, Inhabited

/-- Deadline guidance stored with its trigger event; never computes overdue dates from missing dates. -/
structure DeadlineSpec where
  triggerEvent : String
  timingGuide : String
  hTriggerNonEmpty : triggerEvent ≠ "" := by simp
  hTimingNonEmpty : timingGuide ≠ "" := by simp
  deriving DecidableEq, Repr

/-- Typed legal norm tied to at least one non-pending legal pin and explicit subjects.
    Review-only norms (`kind = .manualReview`) must satisfy `review = true` and `check = false` (SPEC §4). -/
structure Norm where
  id : NormId
  subjects : List Subject
  primaryPins : List Pin
  kind : NormKind
  event : String
  deadline : Option DeadlineSpec := none
  scope : Expr
  exempt : Expr
  review : Expr
  check : Expr
  actionCode : String
  evidenceCode : String
  hSubjectsNonEmpty : subjects ≠ [] := by decide
  hPinsNonEmpty : primaryPins ≠ [] := by decide
  hNoPendingPin : primaryPins.all (fun p => p.source != .Z) = true := by decide
  hManualReviewShape : (kind != .manualReview || (review == .const true && check == .const false)) = true := by decide
  hEventNonEmpty : event ≠ "" := by simp
  hActionNonEmpty : actionCode ≠ "" := by simp
  hEvidenceNonEmpty : evidenceCode ≠ "" := by simp
  deriving DecidableEq, Repr

inductive RelationKind where
  | amends
  | replaces
  | limitsException
  | transition
  | crossRef
  deriving DecidableEq, Repr, Inhabited

inductive RelationTarget where
  | pin (target : Pin)
  | norm (target : NormId)
  deriving DecidableEq, Repr

inductive ConflictResolution where
  | resolved
  | escalateManualReview
  | blockCriterionRelease
  deriving DecidableEq, Repr, Inhabited

/-- Normative relation between active legal provisions or norms (pending `Z` is forbidden). -/
structure Relation where
  id : String
  kind : RelationKind
  fromPin : Pin
  target : RelationTarget
  approvedScope : String
  conflictResolution : ConflictResolution := .resolved
  note : String
  hIdNonEmpty : id ≠ "" := by simp
  hScopeNonEmpty : approvedScope ≠ "" := by simp
  hNoteNonEmpty : note ≠ "" := by simp
  hFromNotPending : fromPin.source ≠ .Z := by decide
  hTargetNotPending : (match target with | .pin p => p.source != .Z | .norm _ => true) = true := by decide
  deriving DecidableEq, Repr

inductive TopicId where
  | SC | DL | CN | HS | CL | AI | XB | AN | HT
  deriving DecidableEq, Repr, Inhabited

namespace TopicId

def toCode : TopicId → String
  | .SC => "SC" | .DL => "DL" | .CN => "CN" | .HS => "HS"
  | .CL => "CL" | .AI => "AI" | .XB => "XB" | .AN => "AN" | .HT => "HT"

end TopicId

/-- All 49 compliance criterion IDs in exact SPEC v1.3 catalog order (AI08 precedes AI03–AI07). -/
inductive RuleId where
  | SC01
  | DL01 | DL02 | DL03 | DL04 | DL05 | DL06 | DL07
  | CN01 | CN02 | CN03 | CN04 | CN05 | CN06 | CN07 | CN08 | CN09 | CN10
  | HS01 | HS02 | HS03 | HS04 | HS05
  | CL01 | CL02 | CL03 | CL04 | CL05 | CL06 | CL07
  | AI01 | AI02 | AI08 | AI03 | AI04 | AI05 | AI06 | AI07
  | XB01
  | AN01 | AN02 | AN03 | AN04 | AN05 | AN06 | AN07
  | HT01 | HT02 | HT03
  deriving DecidableEq, Repr, Inhabited

namespace RuleId

instance : BEq RuleId where
  beq a b := decide (a = b)

instance : LawfulBEq RuleId where
  eq_of_beq h := of_decide_eq_true h
  rfl := decide_eq_true rfl

def toCode : RuleId → String
  | .SC01 => "SC01"
  | .DL01 => "DL01" | .DL02 => "DL02" | .DL03 => "DL03" | .DL04 => "DL04"
  | .DL05 => "DL05" | .DL06 => "DL06" | .DL07 => "DL07"
  | .CN01 => "CN01" | .CN02 => "CN02" | .CN03 => "CN03" | .CN04 => "CN04" | .CN05 => "CN05"
  | .CN06 => "CN06" | .CN07 => "CN07" | .CN08 => "CN08" | .CN09 => "CN09" | .CN10 => "CN10"
  | .HS01 => "HS01" | .HS02 => "HS02" | .HS03 => "HS03" | .HS04 => "HS04" | .HS05 => "HS05"
  | .CL01 => "CL01" | .CL02 => "CL02" | .CL03 => "CL03" | .CL04 => "CL04"
  | .CL05 => "CL05" | .CL06 => "CL06" | .CL07 => "CL07"
  | .AI01 => "AI01" | .AI02 => "AI02" | .AI08 => "AI08" | .AI03 => "AI03"
  | .AI04 => "AI04" | .AI05 => "AI05" | .AI06 => "AI06" | .AI07 => "AI07"
  | .XB01 => "XB01"
  | .AN01 => "AN01" | .AN02 => "AN02" | .AN03 => "AN03" | .AN04 => "AN04"
  | .AN05 => "AN05" | .AN06 => "AN06" | .AN07 => "AN07"
  | .HT01 => "HT01" | .HT02 => "HT02" | .HT03 => "HT03"

end RuleId

/-- Output criterion linking modeled norms to the 4 decision expressions and display guidance. -/
structure Criterion where
  id : RuleId
  topic : TopicId
  title : String
  norms : List NormId
  scope : Expr
  exempt : Expr
  review : Expr
  check : Expr
  cites : List Cite
  owner : String
  action : String
  evidence : String
  completion : String
  priority : Nat
  note : String
  hTitleNonEmpty : title ≠ "" := by simp
  hOwnerNonEmpty : owner ≠ "" := by simp
  hActionNonEmpty : action ≠ "" := by simp
  hEvidenceNonEmpty : evidence ≠ "" := by simp
  hCompletionNonEmpty : completion ≠ "" := by simp
  hPriorityBound : priority ≤ 3 := by decide
  hNormsNonEmpty : norms ≠ [] := by decide
  hCitesNonEmpty : cites ≠ [] := by decide
  hCriteriaSources : cites.all (fun c => c.source.isCriteria) = true := by decide
  deriving DecidableEq, Repr

/-- Derives a `Criterion` directly from its primary `Norm` (single source of truth for decision logic). -/
def Criterion.ofPrimaryNorm
    (id : RuleId) (topic : TopicId) (title : String) (primary : Norm)
    (extraNorms : List NormId := []) (cites : List Cite)
    (owner action evidence completion : String) (priority : Nat) (note : String)
    (hTitleNonEmpty : title ≠ "" := by simp)
    (hOwnerNonEmpty : owner ≠ "" := by simp)
    (hActionNonEmpty : action ≠ "" := by simp)
    (hEvidenceNonEmpty : evidence ≠ "" := by simp)
    (hCompletionNonEmpty : completion ≠ "" := by simp)
    (hPriorityBound : priority ≤ 3 := by decide)
    (hCitesNonEmpty : cites ≠ [] := by decide)
    (hCriteriaSources : cites.all (fun c => c.source.isCriteria) = true := by decide) :
    Criterion :=
  { id
  , topic
  , title
  , norms := primary.id :: extraNorms
  , scope := primary.scope
  , exempt := primary.exempt
  , review := primary.review
  , check := primary.check
  , cites
  , owner
  , action
  , evidence
  , completion
  , priority
  , note
  , hTitleNonEmpty
  , hOwnerNonEmpty
  , hActionNonEmpty
  , hEvidenceNonEmpty
  , hCompletionNonEmpty
  , hPriorityBound
  , hNormsNonEmpty := List.cons_ne_nil _ _
  , hCitesNonEmpty
  , hCriteriaSources
  }

/-- Modeling status of a legal pin, strictly separated from human legal approval status. -/
inductive ModelCoverageStatus where
  | modeled
  | manualReview
  | outOfScope
  | pending
  deriving DecidableEq, Repr, Inhabited

instance : BEq ModelCoverageStatus where
  beq a b := decide (a = b)

inductive ApprovalStatus where
  | pending
  | approved
  | changeRequested
  deriving DecidableEq, Repr, Inhabited

/-- Legal coverage record per atomic pin (never computes percentage by document count).
    Pending source `Z` may only be tracked with `modelStatus = .pending`. -/
structure Coverage where
  ruleId : Option RuleId
  pin : Pin
  modelStatus : ModelCoverageStatus
  approvalStatus : ApprovalStatus := .pending
  interpretedScope : String
  limitation : String
  reviewer : Option String := none
  counterexampleCases : List String := []
  hInterpretedNonEmpty : interpretedScope ≠ "" := by simp
  hLimitationNonEmpty : limitation ≠ "" := by simp
  hZOnlyPending : (pin.source != .Z || modelStatus == .pending) = true := by decide
  deriving DecidableEq, Repr

/-- Helper constructing an active (non-Z) pin coverage record without duplicating boilerplate. -/
def Coverage.active
    (ruleId : RuleId) (pin : Pin) (modelStatus : ModelCoverageStatus)
    (interpretedScope limitation : String) (counterexampleCases : List String)
    (h1 : interpretedScope ≠ "" := by simp)
    (h2 : limitation ≠ "" := by simp)
    (hZ : pin.source ≠ .Z := by decide) : Coverage :=
  { ruleId := some ruleId
  , pin
  , modelStatus
  , approvalStatus := .pending
  , interpretedScope
  , limitation
  , counterexampleCases
  , hInterpretedNonEmpty := h1
  , hLimitationNonEmpty := h2
  , hZOnlyPending := by simp [hZ]
  }

inductive ConflictId where
  | V1 | V2 | V3 | V4
  deriving DecidableEq, Repr, Inhabited

namespace ConflictId

def toCode : ConflictId → String
  | .V1 => "V1"
  | .V2 => "V2"
  | .V3 => "V3"
  | .V4 => "V4"

def all : List ConflictId := [.V1, .V2, .V3, .V4]

end ConflictId

structure SanctionGuide where
  rule : RuleId
  source : SourceId
  pin : String
  guide : String
  requireStatus : Result := .gap
  requireStage : StageOpt := .live
  hIsSanctionSource : source.isSanction = true := by decide
  hRequireGap : requireStatus = .gap := by decide
  hRequireLive : requireStage = .live := by decide
  hPinNonEmpty : pin ≠ "" := by simp
  hGuideNonEmpty : guide ≠ "" := by simp
  deriving DecidableEq, Repr

structure PendingCheckpoint where
  pin : String
  summary : String
  hPinNonEmpty : pin ≠ "" := by simp
  hSummaryNonEmpty : summary ≠ "" := by simp
  deriving DecidableEq, Repr

structure PendingScheduleEntry where
  source : SourceId
  title : String
  effectiveDate : IsoDate
  cutoffDate : IsoDate
  enableZ : Bool
  reconciledZ : Bool
  rule : String
  impactedSources : List SourceId
  impactedRules : List RuleId
  checkpoints : List PendingCheckpoint
  hPendingSource : source.isPending = true := by decide
  hRuleNonEmpty : rule ≠ "" := by simp
  deriving DecidableEq, Repr

end Policy
