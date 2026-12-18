/-
  Pure Kleene 3-valued evaluator, 81-row decision function, acyclic predicate
  environment (47 named predicates), DAG table-graph compiler with
  deduplication + dead-node pruning + 0-based renumbering, and single-pass
  question normalization (`when`, `skipWhen`, `optionDisallowWhen`) (SPEC Sections 3–5).
-/
import Model

namespace Policy.Decide

open Policy

/-! ## Kleene 3-Valued Logic & 81-Row Decision Table -/

def triNot : Tri → Tri
  | .f => .t
  | .t => .f
  | .u => .u

def triAnd : Tri → Tri → Tri
  | .f, _ => .f
  | _, .f => .f
  | .t, .t => .t
  | _, _ => .u

def triOr : Tri → Tri → Tri
  | .t, _ => .t
  | _, .t => .t
  | .f, .f => .f
  | _, _ => .u

/-- SPEC Section 4 decision function over `(scope, exempt, review, check)`. -/
def decide (scope exempt review check : Tri) : Result :=
  match scope with
  | .f => .na
  | .u => .unknown
  | .t =>
    match exempt with
    | .u => .unknown
    | .t => .exempt
    | .f =>
      match review with
      | .u => .unknown
      | .t => .review
      | .f =>
        match check with
        | .u => .unknown
        | .f => .gap
        | .t => .ok

/-- Exported operator lookup tables (encoding F = 0, T = 1, U = 2). -/
def notTable : Array Tri :=
  Tri.all.map triNot |>.toArray

def andTable : Array Tri :=
  (Tri.all.flatMap fun a => Tri.all.map fun b => triAnd a b).toArray

def orTable : Array Tri :=
  (Tri.all.flatMap fun a => Tri.all.map fun b => triOr a b).toArray

/-- Exported 81-row decision table indexed by `27*scope + 9*exempt + 3*review + check`. -/
def decideTable81 : Array Result :=
  (Tri.all.flatMap fun s =>
    Tri.all.flatMap fun e =>
      Tri.all.flatMap fun r =>
        Tri.all.map fun c => decide s e r c).toArray

def lookupNot (a : Tri) : Tri :=
  notTable.getD a.toNat .u

def lookupAnd (a b : Tri) : Tri :=
  andTable.getD (3 * a.toNat + b.toNat) .u

def lookupOr (a b : Tri) : Tri :=
  orTable.getD (3 * a.toNat + b.toNat) .u

def lookupDecide (s e r c : Tri) : Result :=
  decideTable81.getD (27 * s.toNat + 9 * e.toNat + 3 * r.toNat + c.toNat) .unknown

@[simp] theorem lookupNot_eq (a : Tri) : lookupNot a = triNot a := by
  cases a <;> rfl

@[simp] theorem lookupAnd_eq (a b : Tri) : lookupAnd a b = triAnd a b := by
  cases a <;> cases b <;> rfl

@[simp] theorem lookupOr_eq (a b : Tri) : lookupOr a b = triOr a b := by
  cases a <;> cases b <;> rfl

@[simp] theorem lookupDecide_eq (s e r c : Tri) : lookupDecide s e r c = decide s e r c := by
  cases s <;> cases e <;> cases r <;> cases c <;> rfl

@[simp] theorem triAnd_true_left (x : Tri) : triAnd .t x = x := by
  cases x <;> rfl

@[simp] theorem triOr_false_left (x : Tri) : triOr .f x = x := by
  cases x <;> rfl

theorem triAnd_assoc (a b c : Tri) : triAnd (triAnd a b) c = triAnd a (triAnd b c) := by
  cases a <;> cases b <;> cases c <;> rfl

theorem triOr_assoc (a b c : Tri) : triOr (triOr a b) c = triOr a (triOr b c) := by
  cases a <;> cases b <;> cases c <;> rfl

/-! ## Acyclic Predicate Environment & SPEC Appendix B Predicates -/

/-- Checks that every `.ref p` in `e` has `rank p < bound`. -/
def refsBelow (rank : PredId → Nat) (bound : Nat) : Expr → Bool
  | .const _ => true
  | .inSet _ _ => true
  | .ref p => Decidable.decide (rank p < bound)
  | .not e => refsBelow rank bound e
  | .all es => refsBelowList rank bound es
  | .any es => refsBelowList rank bound es
where
  refsBelowList (rank : PredId → Nat) (bound : Nat) : List Expr → Bool
    | [] => true
    | e :: es => refsBelow rank bound e && refsBelowList rank bound es

/-- Verified acyclic named-predicate definitions. -/
structure PredEnv where
  defOf : PredId → Expr
  rank : PredId → Nat
  maxRank : Nat
  hRankBound : ∀ p, rank p ≤ maxRank
  hAcyclic : ∀ p, refsBelow rank (rank p) (defOf p) = true

/-- Canonical 47 named predicates matching SPEC Appendix B and `data/catalog.json` v4. -/
def catalogPredDef : PredId → Expr
  | .isOrg => Expr.is .S03 .org
  | .isHousehold => Expr.is .S03 .household
  | .isIndiv => Expr.is .S03 .indiv
  | .nonOrg => Expr.inMany .S03 .household [.indiv]
  | .liveStage => Expr.is .S04 .live
  | .preBeta => Expr.is .S04 .preBeta
  | .hasDataRole => Expr.inMany .D01 .owner [.manager, .both]
  | .manages => Expr.inMany .D01 .manager [.both]
  | .specialData => Expr.inMany .D02 .core [.important]
  | .personal => Expr.is .P01 .y
  | .controller => .all [.ref .personal, Expr.inMany .P02 .ctrl [.both]]
  | .processor => .all [.ref .personal, Expr.is .P02 .proc]
  | .sensitive => .all [.ref .personal, Expr.is .P03 .y]
  | .collects => .all [.ref .controller, Expr.is .P07 .y]
  | .consent => .all [.ref .collects, Expr.is .P08 .consent]
  | .smallGroup => .any [.all [.ref .isOrg, Expr.inMany .E01 .micro [.small]], .ref .isHousehold]
  | .flowDirectSensitive => .all [.ref .sensitive, Expr.inMany .P02 .both [.proc]]
  | .xBorderSpecialImplied => .all [.ref .personal, .any [Expr.is .X01 .abroad, Expr.is .X03 .y]]
  | .excluded => .any [Expr.is .E02 .y, .ref .flowDirectSensitive, Expr.is .E03 .y, Expr.is .E04 .y]
  | .eligible => .all [.ref .smallGroup, .not (.ref .excluded)]
  | .relief =>
      .all [.ref .eligible,
        .any [.ref .isHousehold, .all [.ref .isOrg, Expr.is .E01 .micro], Expr.is .E05 .y]]
  | .cloud => .all [.ref .personal, Expr.is .C01 .y]
  | .personalAI => .all [.ref .personal, Expr.is .A01 .y]
  | .autoAI => .all [.ref .personalAI, .ref .controller, Expr.is .A03 .y]
  | .xBorder =>
      .all [.ref .personal,
        .any [Expr.inMany .X01 .abroad [.fzone], Expr.is .X02 .y, Expr.is .X03 .y]]
  | .employeeOnly => .all [.ref .cloud, .ref .isOrg, Expr.is .A01 .n, Expr.is .X04 .y]
  | .otherException => Expr.is .X05 .y
  | .anyFile =>
      .any
        [ .all [.ref .controller, .not (.ref .isIndiv), .not (.ref .relief), Expr.inMany .E06 .old [.sent]]
        , .all [.ref .xBorder, .not (.ref .employeeOnly), .not (.ref .otherException), Expr.inMany .X06 .old [.sent]]
        ]
  | .provider => Expr.is .N01 .y
  | .enterpriseProvider => .all [.ref .provider, .ref .isOrg]
  | .nonOrgProvider => .all [.ref .provider, .ref .nonOrg]
  | .localData => .all [.ref .enterpriseProvider, Expr.inMany .N04 LocalDataScopeOpt.all [.part]]
  | .systemVN => Expr.is .H01 .y
  | .systemOrg => .all [.ref .systemVN, .ref .isOrg]
  | .systemOwner => .all [.ref .systemOrg, Expr.inMany .H02 .owner [.both]]
  | .systemOperator => .all [.ref .systemOrg, Expr.inMany .H02 .op [.both]]
  | .aiVendor => .all [Expr.is .A01 .y, Expr.inMany .A05 .vendor [.both]]
  | .aiDeployer => .all [Expr.is .A01 .y, Expr.inMany .A05 .deploy [.both]]
  | .aiRegulatedRole => .any [.ref .aiVendor, .ref .aiDeployer]
  | .aiListSignal => .all [.ref .aiRegulatedRole, Expr.inMany .A09 .match [.exclusion]]
  | .aiTransition => .all [.ref .aiRegulatedRole, .any [Expr.is .A06 .old, .ref .aiListSignal]]
  | .aiClassified => .all [.ref .aiVendor, Expr.is .A07 .y]
  | .aiNotify => .all [.ref .aiClassified, Expr.inMany .A08 .med [.high]]
  | .cloudSigner => .all [.ref .cloud, Expr.is .C05 .y]
  | .aiYearDue => .all [.ref .personalAI, .ref .liveStage, Expr.is .A13 .due]
  | .sensitiveTransfer => .all [.ref .sensitive, Expr.is .P13 .y]
  | .logPlan => .all [.ref .enterpriseProvider, Expr.is .N07 .y]

def catalogPredEnv : PredEnv where
  defOf := catalogPredDef
  rank := PredId.rank
  maxRank := PredId.maxRank
  hRankBound := PredId.rank_le_maxRank
  hAcyclic := by
    intro p
    cases p <;> decide

/-! ## Pure Structural Expression Evaluator -/

def evalInSet (env : Env) (q : FactId) (allowed : NonEmptyList (KnownChoice q)) : Tri :=
  match env q with
  | none => .u
  | some .u => .u
  | some (.known v) => if allowed.mem v then .t else .f

def evalStep (evalRef : PredId → Tri) (env : Env) : Expr → Tri
  | .const b => Tri.ofBool b
  | .inSet q allowed => evalInSet env q allowed
  | .ref p => evalRef p
  | .not e => triNot (evalStep evalRef env e)
  | .all es => evalAll evalRef env es .t
  | .any es => evalAny evalRef env es .f
where
  evalAll (evalRef : PredId → Tri) (env : Env) : List Expr → Tri → Tri
    | [], acc => acc
    | e :: es, acc => evalAll evalRef env es (triAnd acc (evalStep evalRef env e))
  evalAny (evalRef : PredId → Tri) (env : Env) : List Expr → Tri → Tri
    | [], acc => acc
    | e :: es, acc => evalAny evalRef env es (triOr acc (evalStep evalRef env e))

def evalBounded (preds : PredEnv) (env : Env) : Nat → Expr → Tri
  | 0, e => evalStep (fun _ => .u) env e
  | bound + 1, e => evalStep (fun p => evalBounded preds env bound (preds.defOf p)) env e

/-- Evaluates an expression under any acyclic predicate environment. -/
def evalWith (preds : PredEnv) (env : Env) (e : Expr) : Tri :=
  evalBounded preds env (preds.maxRank + 1) e

/-- Evaluates an expression under the canonical 47 SPEC predicates. -/
def eval (env : Env) (e : Expr) : Tri :=
  evalWith catalogPredEnv env e

def evalCriterionWith (preds : PredEnv) (env : Env) (c : Criterion) : Result :=
  decide
    (evalWith preds env c.scope)
    (evalWith preds env c.exempt)
    (evalWith preds env c.review)
    (evalWith preds env c.check)

def evalCriterion (env : Env) (c : Criterion) : Result :=
  evalCriterionWith catalogPredEnv env c

def evalNorm (env : Env) (n : Norm) : Result :=
  decide (eval env n.scope) (eval env n.exempt) (eval env n.review) (eval env n.check)

/-- Checks catalog schema arity constraint: every `all` / `any` has at least two operands. -/
def validArity : Expr → Bool
  | .const _ => true
  | .inSet _ _ => true
  | .ref _ => true
  | .not e => validArity e
  | .all es => Decidable.decide (es.length ≥ 2) && validArityList es
  | .any es => Decidable.decide (es.length ≥ 2) && validArityList es
where
  validArityList : List Expr → Bool
    | [] => true
    | e :: es => validArity e && validArityList es

/-! ## Fact Dependency Extraction (for L5 Locality & Forward-DAG Checks) -/

def exprFactsStep (refFacts : PredId → List FactId) : Expr → List FactId
  | .const _ => []
  | .inSet q _ => [q]
  | .ref p => refFacts p
  | .not e => exprFactsStep refFacts e
  | .all es => exprFactsList refFacts es
  | .any es => exprFactsList refFacts es
where
  exprFactsList (refFacts : PredId → List FactId) : List Expr → List FactId
    | [] => []
    | e :: es => exprFactsStep refFacts e ++ exprFactsList refFacts es

def exprFactsBounded (preds : PredEnv) : Nat → Expr → List FactId
  | 0, e => exprFactsStep (fun _ => []) e
  | bound + 1, e => exprFactsStep (fun p => exprFactsBounded preds bound (preds.defOf p)) e

def exprFactsWith (preds : PredEnv) (e : Expr) : List FactId :=
  exprFactsBounded preds (preds.maxRank + 1) e

def exprFacts (e : Expr) : List FactId :=
  exprFactsWith catalogPredEnv e

def criterionFacts (c : Criterion) : List FactId :=
  exprFacts c.scope ++ exprFacts c.exempt ++ exprFacts c.review ++ exprFacts c.check

/-! ## Compact DAG TableGraph Representation, Compiler, Pruning, and Runner -/

/-- Compiled table-graph node matching SPEC Section 5 JSON contract (`const`, `read`, `not`, `and`, `or`). -/
inductive Node where
  | const (value : Tri)
  | read (q : FactId) (byCode : List (Choice q × Tri))
  | not (arg : Nat)
  | and (left : Nat) (right : Nat)
  | or (left : Nat) (right : Nat)

namespace Node

def decEq : (a b : Node) → Decidable (a = b)
  | .const a, .const b =>
    if h : a = b then isTrue (by subst h; rfl) else isFalse (fun hEq => h (Node.const.inj hEq))
  | .read q₁ m₁, .read q₂ m₂ =>
    if hq : q₁ = q₂ then by
      subst hq
      if hm : m₁ = m₂ then
        exact isTrue (by subst hm; rfl)
      else
        exact isFalse (fun hEq => by cases hEq; exact hm rfl)
    else
      isFalse (fun hEq => by cases hEq; exact hq rfl)
  | .not a, .not b =>
    if h : a = b then isTrue (by subst h; rfl) else isFalse (fun hEq => h (Node.not.inj hEq))
  | .and l₁ r₁, .and l₂ r₂ =>
    if hl : l₁ = l₂ then
      if hr : r₁ = r₂ then isTrue (by subst hl; subst hr; rfl)
      else isFalse (fun hEq => hr (Node.and.inj hEq).2)
    else isFalse (fun hEq => hl (Node.and.inj hEq).1)
  | .or l₁ r₁, .or l₂ r₂ =>
    if hl : l₁ = l₂ then
      if hr : r₁ = r₂ then isTrue (by subst hl; subst hr; rfl)
      else isFalse (fun hEq => hr (Node.or.inj hEq).2)
    else isFalse (fun hEq => hl (Node.or.inj hEq).1)
  | .const _, .read _ _ | .const _, .not _ | .const _, .and _ _ | .const _, .or _ _
  | .read _ _, .const _ | .read _ _, .not _ | .read _ _, .and _ _ | .read _ _, .or _ _
  | .not _, .const _ | .not _, .read _ _ | .not _, .and _ _ | .not _, .or _ _
  | .and _ _, .const _ | .and _ _, .read _ _ | .and _ _, .not _ | .and _ _, .or _ _
  | .or _ _, .const _ | .or _ _, .read _ _ | .or _ _, .not _ | .or _ _, .and _ _ =>
    isFalse (fun h => by cases h)

instance : DecidableEq Node := Node.decEq

instance : BEq Node where
  beq a b := Decidable.decide (a = b)

instance : LawfulBEq Node where
  eq_of_beq h := of_decide_eq_true h
  rfl := decide_eq_true rfl

def children : Node → List Nat
  | .const _ => []
  | .read _ _ => []
  | .not a => [a]
  | .and l r => [l, r]
  | .or l r => [l, r]

def mapChildren (f : Nat → Nat) : Node → Node
  | .const v => .const v
  | .read q byCode => .read q byCode
  | .not a => .not (f a)
  | .and l r => .and (f l) (f r)
  | .or l r => .or (f l) (f r)

end Node

def evalChoice {q : FactId} (allowed : NonEmptyList (KnownChoice q)) : Choice q → Tri
  | .u => .u
  | .known v => if allowed.mem v then .t else .f

/-- Constructs a total `read` node covering every choice in `Choice q` (including `U ↦ U`). -/
def mkReadNode (q : FactId) (allowed : NonEmptyList (KnownChoice q)) : Node :=
  .read q ((Choice.all q).map fun c => (c, evalChoice allowed c))

/-- Compiled DAG with a single output root node. -/
structure TableGraph where
  nodes : Array Node
  root : Nat
  deriving DecidableEq

/-- Topological well-formedness: every node only references strictly earlier node indices. -/
def WellFormed (nodes : Array Node) : Prop :=
  ∀ (i : Nat) (hi : i < nodes.size), ∀ c ∈ (nodes[i]).children, c < i

/-- Evaluates one node given the already-computed values of earlier nodes, via the exported lookup tables. -/
def evalNodeStep (env : Env) (vals : Array Tri) (n : Node) : Tri :=
  match n with
  | .const v => v
  | .read q byCode =>
    match env q with
    | none => .u
    | some c => (byCode.lookup c).getD .u
  | .not arg => lookupNot (vals.getD arg .u)
  | .and l r => lookupAnd (vals.getD l .u) (vals.getD r .u)
  | .or l r => lookupOr (vals.getD l .u) (vals.getD r .u)

/-- Evaluates all nodes in topological order `0, 1, ..., nodes.size - 1`. -/
def evalNodes (env : Env) (nodes : Array Node) : Array Tri :=
  nodes.foldl (fun vals n => vals.push (evalNodeStep env vals n)) #[]

/-- Evaluates a compiled `TableGraph` on environment `env`. -/
def run (env : Env) (g : TableGraph) : Tri :=
  (evalNodes env g.nodes).getD g.root .u

/-- Deduplicating DAG builder preserving topological order and reusing named-predicate nodes. -/
structure GraphBuilder where
  nodes : Array Node := #[]
  predNodes : List (PredId × Nat) := []

namespace GraphBuilder

def findNodeAux (nodes : Array Node) (target : Node) : Nat → Option Nat
  | 0 => none
  | n + 1 =>
    match findNodeAux nodes target n with
    | some idx => some idx
    | none =>
      if h : n < nodes.size then
        if nodes[n] = target then some n else none
      else none

def internNode (b : GraphBuilder) (n : Node) : Nat × GraphBuilder :=
  match findNodeAux b.nodes n b.nodes.size with
  | some idx => (idx, b)
  | none => (b.nodes.size, { b with nodes := b.nodes.push n })

end GraphBuilder

def compileStep (compileRef : PredId → GraphBuilder → Nat × GraphBuilder) :
    Expr → GraphBuilder → Nat × GraphBuilder
  | .const v, b => b.internNode (.const (Tri.ofBool v))
  | .inSet q allowed, b => b.internNode (mkReadNode q allowed)
  | .ref p, b => compileRef p b
  | .not e, b =>
    let (arg, b1) := compileStep compileRef e b
    b1.internNode (.not arg)
  | .all [], b => b.internNode (.const .t)
  | .all (e :: es), b =>
    let (first, b1) := compileStep compileRef e b
    compileAllFold compileRef es first b1
  | .any [], b => b.internNode (.const .f)
  | .any (e :: es), b =>
    let (first, b1) := compileStep compileRef e b
    compileAnyFold compileRef es first b1
where
  compileAllFold (compileRef : PredId → GraphBuilder → Nat × GraphBuilder) :
      List Expr → Nat → GraphBuilder → Nat × GraphBuilder
    | [], acc, b => (acc, b)
    | e :: es, acc, b =>
      let (rhs, b1) := compileStep compileRef e b
      let (comb, b2) := b1.internNode (.and acc rhs)
      compileAllFold compileRef es comb b2
  compileAnyFold (compileRef : PredId → GraphBuilder → Nat × GraphBuilder) :
      List Expr → Nat → GraphBuilder → Nat × GraphBuilder
    | [], acc, b => (acc, b)
    | e :: es, acc, b =>
      let (rhs, b1) := compileStep compileRef e b
      let (comb, b2) := b1.internNode (.or acc rhs)
      compileAnyFold compileRef es comb b2

def compileBounded (preds : PredEnv) : Nat → Expr → GraphBuilder → Nat × GraphBuilder
  | 0, e, b =>
    compileStep (fun _ b' => b'.internNode (.const .u)) e b
  | bound + 1, e, b =>
    compileStep
      (fun p b' =>
        match b'.predNodes.lookup p with
        | some idx => (idx, b')
        | none =>
          let (idx, b1) := compileBounded preds bound (preds.defOf p) b'
          (idx, { b1 with predNodes := (p, idx) :: b1.predNodes }))
      e b

/-! ## Dead-Node Pruning & Stable 0-Based Renumbering -/

/-- Marks all nodes reachable from `roots` via a single reverse topological sweep. -/
def markChildrenList (marks : Array Bool) : List Nat → Array Bool
  | [] => marks
  | c :: cs =>
    let marks' := if c < marks.size then marks.set! c true else marks
    markChildrenList marks' cs

def sweepReachable (nodes : Array Node) : Nat → Array Bool → Array Bool
  | 0, marks => marks
  | i + 1, marks =>
    let marks' :=
      if marks.getD i false then
        if h : i < nodes.size then
          markChildrenList marks (nodes[i]).children
        else marks
      else marks
    sweepReachable nodes i marks'

def computeReachable (nodes : Array Node) (roots : List Nat) : Array Bool :=
  let init := roots.foldl (fun m r => if r < m.size then m.set! r true else m)
    (Array.replicate nodes.size false)
  sweepReachable nodes nodes.size init

/-- Collects marked indices in ascending order `0 .. n-1` (strictly increasing). -/
def collectKeptAux (marks : Array Bool) : Nat → Array Nat
  | 0 => #[]
  | n + 1 =>
    let prev := collectKeptAux marks n
    if marks.getD n false then prev.push n else prev

def collectKept (marks : Array Bool) : Array Nat :=
  collectKeptAux marks marks.size

/-- Maps an old node index to its compact 0-based position in `kept`. -/
def findKeptIndexAux (kept : Array Nat) (oldIdx : Nat) : Nat → Nat
  | 0 => 0
  | k + 1 =>
    if kept.getD k 0 == oldIdx then k else findKeptIndexAux kept oldIdx k

def remapIndex (kept : Array Nat) (oldIdx : Nat) : Nat :=
  findKeptIndexAux kept oldIdx kept.size

/-- Prunes unreachable nodes and renumbers surviving nodes stably from `0`. -/
def pruneMulti (nodes : Array Node) (roots : List Nat) : Array Node × (Nat → Nat) :=
  let marks := computeReachable nodes roots
  let kept := collectKept marks
  let remap := remapIndex kept
  let pruned := kept.map fun oldIdx =>
    (nodes.getD oldIdx (.const .u)).mapChildren remap
  (pruned, remap)

def pruneGraph (g : TableGraph) : TableGraph :=
  let (nodes', remap) := pruneMulti g.nodes [g.root]
  { nodes := nodes', root := remap g.root }

/-- Compiles an expression under an arbitrary acyclic predicate environment into a pruned `TableGraph`. -/
def compileWith (preds : PredEnv) (expr : Expr) : TableGraph :=
  let (root, b) := compileBounded preds (preds.maxRank + 1) expr {}
  pruneGraph { nodes := b.nodes, root := root }

/-- Compiles an expression under the canonical 47 SPEC predicates. -/
def compile (expr : Expr) : TableGraph :=
  compileWith catalogPredEnv expr

/-- Compiles a batch of expressions into one shared, deduplicated, pruned DAG numbered from `0`. -/
def compileBatchWith (preds : PredEnv) (exprs : List Expr) : Array Node × List Nat :=
  let (rawRootsRev, b) :=
    exprs.foldl
      (fun (acc, builder) e =>
        let (idx, builder') := compileBounded preds (preds.maxRank + 1) e builder
        (idx :: acc, builder'))
      ([], {})
  let rawRoots := rawRootsRev.reverse
  let (pruned, remap) := pruneMulti b.nodes rawRoots
  (pruned, rawRoots.map remap)

def compileBatch (exprs : List Expr) : Array Node × List Nat :=
  compileBatchWith catalogPredEnv exprs

/-! ## 74 Question `when` / `skipWhen` / `optionDisallowWhen` Expressions and Single-Pass Normalization -/

/-- Visibility condition (`when`) for every question in SPEC Appendix C / `data/catalog.json`. -/
def questionWhen : FactId → Expr
  | .S01 => .const true
  | .S02 => .const true
  | .S03 => .const true
  | .S04 => .const true
  | .D01 => .const true
  | .D02 => .const true
  | .D03 => .ref .hasDataRole
  | .D04 => .ref .manages
  | .D05 => .ref .manages
  | .D06 => .ref .specialData
  | .P01 => .const true
  | .P02 => .ref .personal
  | .P03 => .ref .personal
  | .P04 => .ref .personal
  | .P05 => .ref .sensitive
  | .P06 => .ref .controller
  | .P07 => .ref .controller
  | .P08 => .ref .collects
  | .P09 => .ref .consent
  | .P10 => .ref .consent
  | .P11 => .all [.ref .consent, .ref .sensitive]
  | .P12 => .ref .processor
  | .P13 => .ref .sensitive
  | .P14 => .ref .sensitiveTransfer
  | .E01 => .all [.ref .personal, .ref .isOrg]
  | .E02 => .ref .personal
  | .E03 => .all [.ref .personal, .ref .smallGroup]
  | .E04 => .all [.ref .personal, .ref .smallGroup]
  | .E05 => .all [.ref .personal, .ref .isOrg, Expr.is .E01 .small, .ref .eligible]
  | .E06 => .all [.ref .controller, .not (.ref .isIndiv), .not (.ref .relief)]
  | .E07 => .all [.ref .personal, .not (.ref .isIndiv), .not (.ref .relief)]
  | .C01 => .ref .personal
  | .C02 => .ref .cloud
  | .C03 => .ref .cloud
  | .C04 => .ref .cloud
  | .C05 => .ref .cloud
  | .C06 => .ref .cloudSigner
  | .C07 => .ref .cloudSigner
  | .C08 => .ref .cloudSigner
  | .C09 => .ref .cloudSigner
  | .A01 => .const true
  | .A02 => .ref .personalAI
  | .A03 => .all [.ref .personalAI, .ref .controller]
  | .A04 => .ref .autoAI
  | .A13 => .all [.ref .personalAI, .ref .liveStage]
  | .A14 => .ref .aiYearDue
  | .A05 => Expr.is .A01 .y
  | .A06 => .ref .aiRegulatedRole
  | .A07 => .ref .aiVendor
  | .A08 => .ref .aiClassified
  | .A09 => .ref .aiRegulatedRole
  | .A10 => .ref .aiNotify
  | .A11 => .ref .aiDeployer
  | .A12 => .all [.ref .aiDeployer, Expr.is .A11 .y]
  | .X01 => .ref .personal
  | .X02 => .ref .personal
  | .X03 => .ref .personal
  | .X04 => .all [.ref .xBorder, .ref .cloud, .ref .isOrg, Expr.is .A01 .n]
  | .X05 => .all [.ref .xBorder, .not (.ref .employeeOnly)]
  | .X06 => .all [.ref .xBorder, .not (.ref .employeeOnly), .not (.ref .otherException)]
  | .X07 => .ref .anyFile
  | .N01 => .const true
  | .N02 => .ref .enterpriseProvider
  | .N03 => .ref .enterpriseProvider
  | .N04 => .ref .enterpriseProvider
  | .N05 => .ref .localData
  | .N06 => .all [.ref .enterpriseProvider, Expr.is .N04 .part]
  | .N07 => .ref .enterpriseProvider
  | .N08 => .all [.ref .logPlan, .ref .liveStage]
  | .H01 => .const true
  | .H02 => .ref .systemOrg
  | .H03 => .ref .systemOwner
  | .H04 => .ref .systemOperator
  | .H05 => .all [.ref .systemOperator, Expr.is .H04 .normal]

/-- Verified strict forward-DAG invariant: every question `when` only reads strictly earlier questions. -/
theorem questionWhen_forward_dag (q : FactId) :
    (exprFacts (questionWhen q)).all (fun dep => Decidable.decide (dep.index < q.index)) = true := by
  cases q <;> decide

/-- Optional skip condition (`skipWhen`) hiding redundant questions already implied by earlier answers. -/
def questionSkipWhen : FactId → Option Expr
  | .E03 => some (.ref .flowDirectSensitive)
  | .D06 => some (.ref .xBorderSpecialImplied)
  | _ => none

/-- Verified strict forward-DAG invariant for `questionSkipWhen`. -/
theorem questionSkipWhen_forward_dag (q : FactId) :
    (match questionSkipWhen q with
     | none => true
     | some e => (exprFacts e).all (fun dep => Decidable.decide (dep.index < q.index))) = true := by
  cases q <;> decide

/-- Per-option disallow condition (`disallowWhen`), preventing contradictory selections at the source.
    `U` is never disallowed. -/
def optionDisallowWhen : (q : FactId) → Choice q → Option Expr
  | .X01, .known .fzone => some (Expr.is .C01 .n)
  | _, _ => none

def optionDisallowed (env : Env) (q : FactId) (c : Choice q) : Bool :=
  match optionDisallowWhen q c with
  | none => false
  | some e => eval env e == .t

theorem optionDisallowWhen_u_none (q : FactId) :
    optionDisallowWhen q .u = none := by
  cases q <;> rfl

theorem optionDisallowWhen_forward_dag (q : FactId) (c : Choice q) :
    (match optionDisallowWhen q c with
     | none => true
     | some e => (exprFacts e).all (fun dep => Decidable.decide (dep.index < q.index))) = true := by
  cases q with
  | X01 =>
    cases c with
    | u => decide
    | known v => cases v <;> decide
  | _ =>
    cases c <;> rfl

def questionShouldShow (env : Env) (q : FactId) : Bool :=
  eval env (questionWhen q) == .t &&
    match questionSkipWhen q with
    | none => true
    | some s => eval env s != .t

def sanitizeChoice (env : Env) (q : FactId) : Option (Choice q) → Option (Choice q)
  | none => none
  | some c => if optionDisallowed env q c then none else some c

/-- Single-pass normalization per SPEC Section 3 & v4: drops hidden branches (`S01 ≠ Y`, `when ≠ T`,
    or `skipWhen = T`) and clears choices disallowed by earlier answers. -/
def normalize (questions : List FactId) (raw : Env) : List FactId × Env :=
  let env0 : Env := Env.empty.set .S01 (raw .S01)
  match raw .S01 with
  | some (.known .y) =>
    let (visRev, finalEnv) :=
      questions.foldl
        (fun (vis, cur) q =>
          if q == .S01 then (vis, cur)
          else if questionShouldShow cur q then
            (q :: vis, cur.set q (sanitizeChoice cur q (raw q)))
          else
            (vis, cur))
        ([.S01], env0)
    (visRev.reverse, finalEnv)
  | _ => ([.S01], env0)

/-- Computes active sanction reference rule IDs in canonical order, checking both
    each guide's `requireStage` and `requireStatus` against the normalized environment. -/
def computeSanctionRefs (env : Env) (guides : List SanctionGuide) (statusOf : RuleId → Option Result) :
    List RuleId :=
  guides.filterMap fun g =>
    match env .S04 with
    | some (.known stage) =>
      if stage == g.requireStage && statusOf g.rule == some g.requireStatus then
        some g.rule
      else
        none
    | _ => none

/-- Open-item priority rank per SPEC Section 6 (`GAP < REVIEW < UNKNOWN`). -/
def openStatusRank : Result → Option Nat
  | .gap => some 0
  | .review => some 1
  | .unknown => some 2
  | _ => none

/-- Sorts open criteria by `(priority ↑, GAP < REVIEW < UNKNOWN, id ASCII ↑)` and returns up to 3 IDs. -/
def computeFirstThree (criteria : List Criterion) (statusOf : RuleId → Option Result) : List RuleId :=
  let openItems : List (Nat × Nat × String × RuleId) :=
    criteria.filterMap fun c =>
      match statusOf c.id >>= openStatusRank with
      | some rk => some (c.priority, rk, c.id.toCode, c.id)
      | none => none
  let sorted := openItems.toArray.qsort fun a b =>
    if a.1 != b.1 then a.1 < b.1
    else if a.2.1 != b.2.1 then a.2.1 < b.2.1
    else a.2.2.1 < b.2.2.1
  (sorted.toList.take 3).map fun item => item.2.2.2

end Policy.Decide
