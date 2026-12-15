/-
  Machine-checked properties L1–L18 of the core (P0) and full (P0 + P1 AI) models.

  All proofs are total and complete, relying solely on standard Lean 4 logic.
-/
import Model
import Sources
import Decide
import Law.Data
import Law.Personal
import Law.Cyber
import Law.AI
import Profiles

namespace Policy.Proofs

open Policy
open Policy.Decide
open Policy.Law.Data
open Policy.Law.Personal
open Policy.Law.Cyber
open Policy.Law.AI

/-! ## L1: Totality, Uniqueness, and Exact 81-Row Decision Table Verification -/

/-- Reference 81-row decision matrix matching SPEC Section 4 and `data/decision-81.json`. -/
def referenceDecision81 : Array Result :=
  #[ .na, .na, .na, .na, .na, .na, .na, .na, .na
   , .na, .na, .na, .na, .na, .na, .na, .na, .na
   , .na, .na, .na, .na, .na, .na, .na, .na, .na
   , .gap, .ok, .unknown
   , .review, .review, .review
   , .unknown, .unknown, .unknown
   , .exempt, .exempt, .exempt, .exempt, .exempt, .exempt, .exempt, .exempt, .exempt
   , .unknown, .unknown, .unknown, .unknown, .unknown, .unknown, .unknown, .unknown, .unknown
   , .unknown, .unknown, .unknown, .unknown, .unknown, .unknown, .unknown, .unknown, .unknown
   , .unknown, .unknown, .unknown, .unknown, .unknown, .unknown, .unknown, .unknown, .unknown
   , .unknown, .unknown, .unknown, .unknown, .unknown, .unknown, .unknown, .unknown, .unknown
   ]

/-- L1 (Part 1): Every 4-tuple `(scope, exempt, review, check)` maps to a unique `Result`. -/
theorem L1_unique (s e r c : Tri) :
    ∃ res : Result, Decide.decide s e r c = res ∧ ∀ res', Decide.decide s e r c = res' → res' = res :=
  ⟨Decide.decide s e r c, rfl, fun _ h => h.symm⟩

/-- L1 (Part 2): The generated decision table has exactly 81 entries. -/
theorem L1_table81_size : decideTable81.size = 81 := by decide

/-- L1 (Part 3): Indexing the 81-row table via `27*s + 9*e + 3*r + c` equals `decide s e r c`. -/
theorem L1_table81_matches_decide (s e r c : Tri) :
    decideTable81[27 * s.toNat + 9 * e.toNat + 3 * r.toNat + c.toNat]'(by
      cases s <;> cases e <;> cases r <;> cases c <;> decide) = decide s e r c := by
  cases s <;> cases e <;> cases r <;> cases c <;> rfl

/-- L1 (Part 4): Exact distribution across all 81 combinations matches SPEC Section 4. -/
theorem L1_table81_counts :
    (decideTable81.toList.count .na = 27) ∧
    (decideTable81.toList.count .unknown = 40) ∧
    (decideTable81.toList.count .exempt = 9) ∧
    (decideTable81.toList.count .review = 3) ∧
    (decideTable81.toList.count .gap = 1) ∧
    (decideTable81.toList.count .ok = 1) := by
  decide

/-- L1 (Part 5): Mandatory SPEC Section 5 probe at indices 27, 28, and 29. -/
theorem L1_probe_27_28_29 :
    decideTable81[27]! = .gap ∧
    decideTable81[28]! = .ok ∧
    decideTable81[29]! = .unknown := by
  decide

/-- L1 (Part 6): The generated 81-row table equals the SPEC / `data/decision-81.json` matrix. -/
theorem L1_matches_reference81 : decideTable81 = referenceDecision81 := by decide

/-! ## L2: Exact Necessary and Sufficient Conditions for OK and GAP -/

/-- L2 (Part 1): `decide a e r c = ok ↔ (a = t ∧ e = f ∧ r = f ∧ c = t)`. -/
theorem L2_ok_iff (a e r c : Tri) :
    Decide.decide a e r c = .ok ↔ (a = .t ∧ e = .f ∧ r = .f ∧ c = .t) := by
  cases a <;> cases e <;> cases r <;> cases c <;> simp [Decide.decide]

/-- L2 (Part 2): `decide a e r c = gap ↔ (a = t ∧ e = f ∧ r = f ∧ c = f)`. -/
theorem L2_gap_iff (a e r c : Tri) :
    Decide.decide a e r c = .gap ↔ (a = .t ∧ e = .f ∧ r = .f ∧ c = .f) := by
  cases a <;> cases e <;> cases r <;> cases c <;> simp [Decide.decide]

/-- Companion characterization of `unknown` across the 4-tuple. -/
theorem L2_unknown_iff (a e r c : Tri) :
    Decide.decide a e r c = .unknown ↔
      (a = .u ∨ (a = .t ∧ e = .u) ∨ (a = .t ∧ e = .f ∧ r = .u) ∨ (a = .t ∧ e = .f ∧ r = .f ∧ c = .u)) := by
  cases a <;> cases e <;> cases r <;> cases c <;> simp [Decide.decide]

/-! ## L3: Exact Characterizations of NA, EXEMPT, REVIEW and Outcome Disjointness -/

/-- L3 (Part 1): `decide a e r c = na ↔ a = f`. -/
theorem L3_na_iff (a e r c : Tri) :
    Decide.decide a e r c = .na ↔ a = .f := by
  cases a <;> cases e <;> cases r <;> cases c <;> simp [Decide.decide]

/-- L3 (Part 2): `decide a e r c = exempt ↔ (a = t ∧ e = t)`. -/
theorem L3_exempt_iff (a e r c : Tri) :
    Decide.decide a e r c = .exempt ↔ (a = .t ∧ e = .t) := by
  cases a <;> cases e <;> cases r <;> cases c <;> simp [Decide.decide]

/-- L3 (Part 3): `decide a e r c = review ↔ (a = t ∧ e = f ∧ r = t)`. -/
theorem L3_review_iff (a e r c : Tri) :
    Decide.decide a e r c = .review ↔ (a = .t ∧ e = .f ∧ r = .t) := by
  cases a <;> cases e <;> cases r <;> cases c <;> simp [Decide.decide]

/-- L3 (Part 4): No 4-tuple can receive two distinct results. -/
theorem L3_disjoint (a e r c : Tri) (r₁ r₂ : Result)
    (h₁ : Decide.decide a e r c = r₁) (h₂ : Decide.decide a e r c = r₂) : r₁ = r₂ :=
  h₁.symm.trans h₂

/-- SPEC Section 4 safety property: review-only criteria (`review = true, check = false`) never return OK or GAP. -/
theorem L3_review_only_never_ok_or_gap (a e : Tri) :
    Decide.decide a e .t .f ≠ .ok ∧ Decide.decide a e .t .f ≠ .gap := by
  cases a <;> cases e <;> simp [Decide.decide]

/-! ## L4: Compiler Soundness (`run env (compile expr) = eval env expr`) -/

section L4Proofs

/-- Structural induction principle for nested inductive `Expr`. -/
theorem Expr.ind {P : Expr → Prop}
    (hConst : ∀ b, P (.const b))
    (hInSet : ∀ q xs, P (.inSet q xs))
    (hRef : ∀ p, P (.ref p))
    (hNot : ∀ e, P e → P (.not e))
    (hAll : ∀ es, (∀ e ∈ es, P e) → P (.all es))
    (hAny : ∀ es, (∀ e ∈ es, P e) → P (.any es)) :
    ∀ e, P e
  | .const b => hConst b
  | .inSet q xs => hInSet q xs
  | .ref p => hRef p
  | .not e => hNot e (Expr.ind hConst hInSet hRef hNot hAll hAny e)
  | .all es => hAll es (indList es)
  | .any es => hAny es (indList es)
where
  indList : (es : List Expr) → ∀ e ∈ es, P e
    | [], _, h => nomatch h
    | x :: xs, e, h => by
      cases h with
      | head => exact Expr.ind hConst hInSet hRef hNot hAll hAny x
      | tail _ hmem => exact indList xs e hmem

/-- Reverse-list induction principle in pure Lean 4 core (zero Mathlib dependency). -/
theorem listReverseRec {α : Type u} {P : List α → Prop}
    (hNil : P [])
    (hSnoc : ∀ (xs : List α) (x : α), P xs → P (xs ++ [x])) :
    ∀ (l : List α), P l := by
  intro l
  have hRev : ∀ (r : List α), P r.reverse := by
    intro r
    induction r with
    | nil => exact hNil
    | cons x xs ih =>
      simp only [List.reverse_cons]
      exact hSnoc xs.reverse x ih
  simpa using hRev l.reverse

/-- Reachability relation on a `TableGraph` / multi-root node array. -/
inductive ReachableFrom (nodes : Array Node) (roots : List Nat) : Nat → Prop where
  | root {r : Nat} (hr : r ∈ roots) (hBound : r < nodes.size) :
      ReachableFrom nodes roots r
  | child {i c : Nat} (hi : ReachableFrom nodes roots i) (hBound : i < nodes.size)
      (hc : c ∈ (nodes[i]).children) :
      ReachableFrom nodes roots c

/-- Structural prefix extension between node arrays (`ns₂` appends zero or more nodes to `ns₁`). -/
def NodesExtends (ns₁ ns₂ : Array Node) : Prop :=
  ∃ extra : List Node, ns₂.toList = ns₁.toList ++ extra

theorem NodesExtends.refl (ns : Array Node) : NodesExtends ns ns :=
  ⟨[], by simp⟩

theorem NodesExtends.trans {ns₁ ns₂ ns₃ : Array Node}
    (h₁₂ : NodesExtends ns₁ ns₂) (h₂₃ : NodesExtends ns₂ ns₃) : NodesExtends ns₁ ns₃ := by
  rcases h₁₂ with ⟨e₁, h₁⟩
  rcases h₂₃ with ⟨e₂, h₂⟩
  exact ⟨e₁ ++ e₂, by simp [h₂, h₁, List.append_assoc]⟩

theorem NodesExtends.push (ns : Array Node) (n : Node) : NodesExtends ns (ns.push n) :=
  ⟨[n], by simp⟩

theorem NodesExtends.size_le {ns₁ ns₂ : Array Node} (h : NodesExtends ns₁ ns₂) :
    ns₁.size ≤ ns₂.size := by
  rcases h with ⟨extra, heq⟩
  have := congrArg List.length heq
  simp only [Array.length_toList, List.length_append] at this
  omega

theorem NodesExtends.getElem_eq {ns₁ ns₂ : Array Node} (h : NodesExtends ns₁ ns₂)
    (i : Nat) (hi : i < ns₁.size) :
    ns₂[i]'(Nat.lt_of_lt_of_le hi h.size_le) = ns₁[i] := by
  have hSz : i < ns₂.size := Nat.lt_of_lt_of_le hi h.size_le
  rcases h with ⟨extra, heq⟩
  have h1 : ns₂[i]'hSz = ns₂.toList[i]'(by simpa using hSz) := rfl
  have h2 : ns₁[i]'hi = ns₁.toList[i]'(by simpa using hi) := rfl
  rw [h1, h2]
  simp only [heq]
  exact List.getElem_append_left (by simpa using hi)

/-! ### `evalNodes` Step & Extension Lemmas -/

private theorem foldl_push_size (env : Env) (xs : List Node) (init : Array Tri) :
    (xs.foldl (fun vals n => vals.push (evalNodeStep env vals n)) init).size =
      init.size + xs.length := by
  induction xs generalizing init with
  | nil => simp
  | cons x xs ih =>
    simp only [List.foldl_cons, List.length_cons]
    rw [ih]
    simp only [Array.size_push]
    omega

theorem evalNodes_size (env : Env) (nodes : Array Node) :
    (evalNodes env nodes).size = nodes.size := by
  unfold evalNodes
  rw [← Array.foldl_toList, foldl_push_size]
  simp

theorem evalNodes_push (env : Env) (nodes : Array Node) (n : Node) :
    evalNodes env (nodes.push n) =
      (evalNodes env nodes).push (evalNodeStep env (evalNodes env nodes) n) := by
  unfold evalNodes
  rw [← Array.foldl_toList, Array.toList_push, List.foldl_append]
  simp [Array.foldl_toList]

theorem array_getD_eq_getElem {α : Type u} (a : Array α) (i : Nat) (d : α) (hi : i < a.size) :
    a.getD i d = a[i] := by
  simp [Array.getD, hi]

theorem array_getD_push_lt {α : Type u} (a : Array α) (x d : α) (i : Nat) (hi : i < a.size) :
    (a.push x).getD i d = a.getD i d := by
  rw [array_getD_eq_getElem (a.push x) i d (by simp; omega)]
  rw [array_getD_eq_getElem a i d hi]
  exact Array.getElem_push_lt hi

theorem array_getD_push_eq {α : Type u} (a : Array α) (x d : α) :
    (a.push x).getD a.size d = x := by
  rw [array_getD_eq_getElem (a.push x) a.size d (by simp)]
  exact Array.getElem_push_eq

theorem evalNodes_getD_push_lt (env : Env) (nodes : Array Node) (n : Node) (i : Nat) (hi : i < nodes.size) :
    (evalNodes env (nodes.push n)).getD i .u = (evalNodes env nodes).getD i .u := by
  rw [evalNodes_push]
  exact array_getD_push_lt (evalNodes env nodes) _ .u i (by rw [evalNodes_size]; exact hi)

theorem evalNodes_getD_push_eq (env : Env) (nodes : Array Node) (n : Node) :
    (evalNodes env (nodes.push n)).getD nodes.size .u = evalNodeStep env (evalNodes env nodes) n := by
  rw [evalNodes_push, ← evalNodes_size env nodes]
  exact array_getD_push_eq (evalNodes env nodes) _ .u

theorem evalNodes_getD_extends (env : Env) {ns₁ ns₂ : Array Node}
    (hext : NodesExtends ns₁ ns₂) (i : Nat) (hi : i < ns₁.size) :
    (evalNodes env ns₂).getD i .u = (evalNodes env ns₁).getD i .u := by
  rcases hext with ⟨extra, heq⟩
  induction extra using listReverseRec generalizing ns₂ with
  | hNil =>
    have hEq : ns₂ = ns₁ := Array.ext' (by simpa using heq)
    subst hEq; rfl
  | hSnoc xs x ih =>
    let nsMid : Array Node := (ns₁.toList ++ xs).toArray
    have hPush : ns₂ = nsMid.push x := by
      apply Array.ext'
      simp [nsMid, heq, List.append_assoc]
    have hMidSize : ns₁.size ≤ nsMid.size := by
      simp [nsMid]
    rw [hPush, evalNodes_getD_push_lt env nsMid x i (Nat.lt_of_lt_of_le hi hMidSize)]
    exact ih (ns₂ := nsMid) (by simp [nsMid])

theorem evalNodeStep_congr (env : Env) (vals₁ vals₂ : Array Tri) (n : Node)
    (h : ∀ c ∈ n.children, vals₁.getD c .u = vals₂.getD c .u) :
    evalNodeStep env vals₁ n = evalNodeStep env vals₂ n := by
  cases n with
  | const v => rfl
  | read q byCode => rfl
  | not a =>
    simp only [evalNodeStep]
    rw [h a (by simp [Node.children])]
  | and l r =>
    simp only [evalNodeStep]
    rw [h l (by simp [Node.children]), h r (by simp [Node.children])]
  | or l r =>
    simp only [evalNodeStep]
    rw [h l (by simp [Node.children]), h r (by simp [Node.children])]

theorem wellFormed_push {nodes : Array Node} {n : Node}
    (hwf : WellFormed nodes) (hChildren : ∀ c ∈ n.children, c < nodes.size) :
    WellFormed (nodes.push n) := by
  intro i hi c hc
  by_cases hlt : i < nodes.size
  · rw [Array.getElem_push_lt hlt] at hc
    exact hwf i hlt c hc
  · have heq : i = nodes.size := by simp at hi; omega
    subst heq
    rw [Array.getElem_push_eq] at hc
    exact hChildren c hc

theorem wellFormed_of_push {nodes : Array Node} {n : Node}
    (hwf : WellFormed (nodes.push n)) :
    WellFormed nodes ∧ ∀ c ∈ n.children, c < nodes.size := by
  constructor
  · intro i hi c hc
    have h := hwf i (by simp; omega) c
    rw [Array.getElem_push_lt hi] at h
    exact h hc
  · intro c hc
    have h := hwf nodes.size (by simp) c
    rw [Array.getElem_push_eq] at h
    exact h hc

theorem evalNodes_getD_eq_step (env : Env) (nodes : Array Node) (hwf : WellFormed nodes)
    (i : Nat) (hi : i < nodes.size) :
    (evalNodes env nodes).getD i .u = evalNodeStep env (evalNodes env nodes) (nodes[i]) := by
  have hList : ∀ (l : List Node) (h : WellFormed l.toArray) (j : Nat) (hj : j < l.toArray.size),
      (evalNodes env l.toArray).getD j .u =
        evalNodeStep env (evalNodes env l.toArray) (l.toArray[j]) := by
    intro l
    induction l using listReverseRec with
    | hNil =>
      intro _ j hj
      simp at hj
    | hSnoc xs x ih =>
      intro h j hj
      have hArr : (xs ++ [x]).toArray = xs.toArray.push x := by
        apply Array.ext'; simp
      revert h hj
      rw [hArr]
      intro h hj
      have ⟨hwfPrev, hChildX⟩ := wellFormed_of_push h
      by_cases hlt : j < xs.toArray.size
      · rw [Array.getElem_push_lt hlt]
        rw [evalNodes_getD_push_lt env xs.toArray x j hlt]
        rw [ih hwfPrev j hlt]
        apply evalNodeStep_congr
        intro c hc
        have hclt : c < xs.toArray.size := Nat.lt_trans (hwfPrev j hlt c hc) hlt
        exact (evalNodes_getD_push_lt env xs.toArray x c hclt).symm
      · have heq : j = xs.toArray.size := by
          simp only [Array.size_push] at hj
          omega
        subst heq
        rw [Array.getElem_push_eq, evalNodes_getD_push_eq]
        apply evalNodeStep_congr
        intro c hc
        exact (evalNodes_getD_push_lt env xs.toArray x c (hChildX c hc)).symm
  have hTo : nodes.toList.toArray = nodes := Array.toArray_toList
  have := hList nodes.toList (by simpa [hTo] using hwf) i (by simpa [hTo] using hi)
  simpa [hTo] using this

/-! ### `mkReadNode` Soundness -/

theorem lookup_map_eq_some {α β : Type u} [BEq α] [LawfulBEq α]
    (xs : List α) (f : α → β) (x : α) (hx : x ∈ xs) :
    (xs.map (fun a => (a, f a))).lookup x = some (f x) := by
  induction xs with
  | nil => cases hx
  | cons a as ih =>
    simp only [List.map_cons, List.lookup_cons]
    by_cases hax : x = a
    · subst hax
      simp
    · have hneq : (x == a) = false := beq_false_of_ne hax
      rw [hneq]
      cases hx with
      | head => exact absurd rfl hax
      | tail _ hmem => exact ih hmem

theorem evalNodeStep_mkReadNode (env : Env) (vals : Array Tri)
    (q : FactId) (allowed : NonEmptyList (KnownChoice q)) :
    evalNodeStep env vals (mkReadNode q allowed) = evalInSet env q allowed := by
  simp only [evalNodeStep, mkReadNode, evalInSet]
  cases hq : env q with
  | none => rfl
  | some c =>
    dsimp only
    rw [lookup_map_eq_some (Choice.all q) (evalChoice allowed) c (Choice.mem_all q c)]
    cases c <;> rfl

/-! ### `GraphBuilder.internNode` Soundness -/

theorem findNodeAux_sound (nodes : Array Node) (target : Node) (n idx : Nat)
    (h : GraphBuilder.findNodeAux nodes target n = some idx) :
    ∃ hi : idx < nodes.size, nodes[idx] = target := by
  induction n with
  | zero => simp [GraphBuilder.findNodeAux] at h
  | succ k ih =>
    unfold GraphBuilder.findNodeAux at h
    cases hPrev : GraphBuilder.findNodeAux nodes target k with
    | some j =>
      simp only [hPrev] at h
      cases h
      exact ih hPrev
    | none =>
      simp only [hPrev] at h
      by_cases hk : k < nodes.size
      · simp only [hk, ↓reduceDIte] at h
        by_cases heq : nodes[k] = target
        · simp only [heq, ↓reduceIte] at h
          cases h
          exact ⟨hk, heq⟩
        · simp only [heq, ↓reduceIte] at h
          cases h
      · simp only [hk, ↓reduceDIte] at h
        cases h

theorem internNode_spec (env : Env) (b : GraphBuilder) (n : Node)
    (hwf : WellFormed b.nodes) (hChildren : ∀ c ∈ n.children, c < b.nodes.size) :
    WellFormed (b.internNode n).2.nodes ∧
    NodesExtends b.nodes (b.internNode n).2.nodes ∧
    (b.internNode n).2.predNodes = b.predNodes ∧
    (b.internNode n).1 < (b.internNode n).2.nodes.size ∧
    (evalNodes env (b.internNode n).2.nodes).getD (b.internNode n).1 .u =
      evalNodeStep env (evalNodes env (b.internNode n).2.nodes) n := by
  unfold GraphBuilder.internNode
  cases hFind : GraphBuilder.findNodeAux b.nodes n b.nodes.size with
  | some idx =>
    rcases findNodeAux_sound b.nodes n b.nodes.size idx hFind with ⟨hi, hEq⟩
    refine ⟨hwf, NodesExtends.refl b.nodes, rfl, hi, ?_⟩
    rw [evalNodes_getD_eq_step env b.nodes hwf idx hi, hEq]
  | none =>
    have hwf' := wellFormed_push hwf hChildren
    refine ⟨hwf', NodesExtends.push b.nodes n, rfl, by simp, ?_⟩
    rw [evalNodes_getD_eq_step env (b.nodes.push n) hwf' b.nodes.size (by simp)]
    simp [Array.getElem_push_eq]

/-! ### Rank Monotonicity & Irrelevance for Acyclic `PredEnv` -/

theorem refsBelow_mono (rank : PredId → Nat) {b₁ b₂ : Nat} (hle : b₁ ≤ b₂) (e : Expr)
    (h : refsBelow rank b₁ e = true) : refsBelow rank b₂ e = true := by
  induction e using Expr.ind with
  | hConst _ => rfl
  | hInSet _ _ => rfl
  | hRef p =>
    simp only [refsBelow, decide_eq_true_eq] at h ⊢
    omega
  | hNot e ih => exact ih h
  | hAll es ih =>
    simp only [refsBelow] at h ⊢
    induction es with
    | nil => rfl
    | cons x xs ihs =>
      simp only [refsBelow.refsBelowList, Bool.and_eq_true] at h ⊢
      exact ⟨ih x (List.mem_cons_self ..) h.1,
             ihs (fun y hy => ih y (List.mem_cons_of_mem _ hy)) h.2⟩
  | hAny es ih =>
    simp only [refsBelow] at h ⊢
    induction es with
    | nil => rfl
    | cons x xs ihs =>
      simp only [refsBelow.refsBelowList, Bool.and_eq_true] at h ⊢
      exact ⟨ih x (List.mem_cons_self ..) h.1,
             ihs (fun y hy => ih y (List.mem_cons_of_mem _ hy)) h.2⟩

theorem refsBelow_maxRank_succ (preds : PredEnv) (e : Expr) :
    refsBelow preds.rank (preds.maxRank + 1) e = true := by
  induction e using Expr.ind with
  | hConst _ => rfl
  | hInSet _ _ => rfl
  | hRef p =>
    simp only [refsBelow, decide_eq_true_eq]
    have := preds.hRankBound p
    omega
  | hNot e ih => exact ih
  | hAll es ih =>
    simp only [refsBelow]
    induction es with
    | nil => rfl
    | cons x xs ihs =>
      simp only [refsBelow.refsBelowList, Bool.and_eq_true]
      exact ⟨ih x (List.mem_cons_self ..), ihs (fun y hy => ih y (List.mem_cons_of_mem _ hy))⟩
  | hAny es ih =>
    simp only [refsBelow]
    induction es with
    | nil => rfl
    | cons x xs ihs =>
      simp only [refsBelow.refsBelowList, Bool.and_eq_true]
      exact ⟨ih x (List.mem_cons_self ..), ihs (fun y hy => ih y (List.mem_cons_of_mem _ hy))⟩

theorem evalStep_congr_ref (f g : PredId → Tri) (env : Env) (e : Expr)
    (rank : PredId → Nat) (bound : Nat) (hRef : refsBelow rank bound e = true)
    (hAgree : ∀ p, rank p < bound → f p = g p) :
    evalStep f env e = evalStep g env e := by
  induction e using Expr.ind with
  | hConst _ => rfl
  | hInSet _ _ => rfl
  | hRef p =>
    simp only [refsBelow, decide_eq_true_eq] at hRef
    exact hAgree p hRef
  | hNot e ih =>
    simp only [evalStep]
    rw [ih hRef]
  | hAll es ih =>
    simp only [evalStep]
    have hAll : ∀ (xs : List Expr) (acc : Tri),
        (∀ x ∈ xs, evalStep f env x = evalStep g env x) →
        evalStep.evalAll f env xs acc = evalStep.evalAll g env xs acc := by
      intro xs
      induction xs with
      | nil => intro acc _; rfl
      | cons x xs' ihxs =>
        intro acc hEq
        simp only [evalStep.evalAll]
        rw [hEq x (List.mem_cons_self ..)]
        exact ihxs _ (fun y hy => hEq y (List.mem_cons_of_mem _ hy))
    apply hAll es .t
    intro x hx
    have hSub : refsBelow rank bound x = true := by
      simp only [refsBelow] at hRef
      clear ih hAll
      induction es with
      | nil => cases hx
      | cons a as ihas =>
        simp only [refsBelow.refsBelowList, Bool.and_eq_true] at hRef
        cases hx with
        | head => exact hRef.1
        | tail _ hmem => exact ihas hRef.2 hmem
    exact ih x hx hSub
  | hAny es ih =>
    simp only [evalStep]
    have hAny : ∀ (xs : List Expr) (acc : Tri),
        (∀ x ∈ xs, evalStep f env x = evalStep g env x) →
        evalStep.evalAny f env xs acc = evalStep.evalAny g env xs acc := by
      intro xs
      induction xs with
      | nil => intro acc _; rfl
      | cons x xs' ihxs =>
        intro acc hEq
        simp only [evalStep.evalAny]
        rw [hEq x (List.mem_cons_self ..)]
        exact ihxs _ (fun y hy => hEq y (List.mem_cons_of_mem _ hy))
    apply hAny es .f
    intro x hx
    have hSub : refsBelow rank bound x = true := by
      simp only [refsBelow] at hRef
      clear ih hAny
      induction es with
      | nil => cases hx
      | cons a as ihas =>
        simp only [refsBelow.refsBelowList, Bool.and_eq_true] at hRef
        cases hx with
        | head => exact hRef.1
        | tail _ hmem => exact ihas hRef.2 hmem
    exact ih x hx hSub

theorem evalBounded_irrel (preds : PredEnv) (env : Env) :
    ∀ (b₁ b₂ : Nat) (e : Expr),
      refsBelow preds.rank b₁ e = true →
      b₁ ≤ b₂ →
      evalBounded preds env b₁ e = evalBounded preds env b₂ e := by
  intro b₁
  induction b₁ with
  | zero =>
    intro b₂ e hRef _
    cases b₂ with
    | zero => rfl
    | succ m =>
      simp only [evalBounded]
      exact evalStep_congr_ref _ _ env e preds.rank 0 hRef (fun p hp => by omega)
  | succ k ih =>
    intro b₂ e hRef hle
    cases b₂ with
    | zero => omega
    | succ m =>
      simp only [evalBounded]
      apply evalStep_congr_ref _ _ env e preds.rank (k + 1) hRef
      intro p hp
      have hDefRef : refsBelow preds.rank k (preds.defOf p) = true :=
        refsBelow_mono preds.rank (by omega) (preds.defOf p) (preds.hAcyclic p)
      exact ih m (preds.defOf p) hDefRef (by omega)

theorem evalWith_ref_eq (preds : PredEnv) (env : Env) (p : PredId) (b : Nat)
    (hb : preds.rank p ≤ b) :
    evalBounded preds env b (preds.defOf p) = evalWith preds env (.ref p) := by
  unfold evalWith
  simp only [evalBounded, evalStep]
  have h1 := evalBounded_irrel preds env (preds.rank p) b (preds.defOf p) (preds.hAcyclic p) hb
  have h2 := evalBounded_irrel preds env (preds.rank p) preds.maxRank (preds.defOf p)
    (preds.hAcyclic p) (preds.hRankBound p)
  exact h1.symm.trans h2

/-! ### `compileStep` & `compileBounded` Soundness -/

def PredCacheValid (preds : PredEnv) (env : Env) (b : GraphBuilder) : Prop :=
  ∀ p idx, b.predNodes.lookup p = some idx →
    idx < b.nodes.size ∧ (evalNodes env b.nodes).getD idx .u = evalWith preds env (.ref p)

theorem predCacheValid_of_extends {preds : PredEnv} {env : Env} {b₁ b₂ : GraphBuilder}
    (hValid : PredCacheValid preds env b₁)
    (hext : NodesExtends b₁.nodes b₂.nodes)
    (hPreds : b₂.predNodes = b₁.predNodes) :
    PredCacheValid preds env b₂ := by
  intro p idx hLook
  rw [hPreds] at hLook
  rcases hValid p idx hLook with ⟨hi, hVal⟩
  exact ⟨Nat.lt_of_lt_of_le hi hext.size_le, (evalNodes_getD_extends env hext idx hi).trans hVal⟩

theorem compileStep_sound
    (preds : PredEnv) (env : Env)
    (compileRef : PredId → GraphBuilder → Nat × GraphBuilder)
    (evalRef : PredId → Tri)
    (bound : Nat)
    (hRefSpec : ∀ p b, preds.rank p < bound → WellFormed b.nodes → PredCacheValid preds env b →
      let (idx, b') := compileRef p b
      WellFormed b'.nodes ∧ NodesExtends b.nodes b'.nodes ∧ PredCacheValid preds env b' ∧
      idx < b'.nodes.size ∧ (evalNodes env b'.nodes).getD idx .u = evalRef p) :
    ∀ (e : Expr) (b : GraphBuilder),
      refsBelow preds.rank bound e = true →
      WellFormed b.nodes →
      PredCacheValid preds env b →
      let (idx, b') := compileStep compileRef e b
      WellFormed b'.nodes ∧ NodesExtends b.nodes b'.nodes ∧ PredCacheValid preds env b' ∧
      idx < b'.nodes.size ∧ (evalNodes env b'.nodes).getD idx .u = evalStep evalRef env e := by
  intro e
  induction e using Expr.ind with
  | hConst v =>
    intro b _ hwf hCache
    simp only [compileStep, evalStep]
    have hSpec := internNode_spec env b (.const (Tri.ofBool v)) hwf (by simp [Node.children])
    rcases hSpec with ⟨hwf', hext, hPreds, hi, hVal⟩
    exact ⟨hwf', hext, predCacheValid_of_extends hCache hext hPreds, hi, hVal⟩
  | hInSet q allowed =>
    intro b _ hwf hCache
    simp only [compileStep, evalStep]
    have hSpec := internNode_spec env b (mkReadNode q allowed) hwf (by simp [mkReadNode, Node.children])
    rcases hSpec with ⟨hwf', hext, hPreds, hi, hVal⟩
    refine ⟨hwf', hext, predCacheValid_of_extends hCache hext hPreds, hi, ?_⟩
    rw [hVal, evalNodeStep_mkReadNode]
  | hRef p =>
    intro b hRef hwf hCache
    simp only [refsBelow, decide_eq_true_eq] at hRef
    exact hRefSpec p b hRef hwf hCache
  | hNot e ih =>
    intro b hRef hwf hCache
    simp only [compileStep, evalStep]
    have h1 := ih b hRef hwf hCache
    rcases h1 with ⟨hwf1, hext1, hCache1, hi1, hVal1⟩
    have h2 := internNode_spec env (compileStep compileRef e b).2 (.not (compileStep compileRef e b).1)
      hwf1 (by intro c hc; simp [Node.children] at hc; subst hc; exact hi1)
    rcases h2 with ⟨hwf2, hext2, hPreds2, hi2, hVal2⟩
    refine ⟨hwf2, hext1.trans hext2, predCacheValid_of_extends hCache1 hext2 hPreds2, hi2, ?_⟩
    rw [hVal2]
    simp only [evalNodeStep, lookupNot_eq]
    rw [evalNodes_getD_extends env hext2 _ hi1, hVal1]
  | hAll es ih =>
    intro b hRef hwf hCache
    cases es with
    | nil =>
      simp only [compileStep, evalStep, evalStep.evalAll]
      have hSpec := internNode_spec env b (.const .t) hwf (by simp [Node.children])
      rcases hSpec with ⟨hwf', hext, hPreds, hi, hVal⟩
      exact ⟨hwf', hext, predCacheValid_of_extends hCache hext hPreds, hi, hVal⟩
    | cons first rest =>
      simp only [refsBelow, refsBelow.refsBelowList, Bool.and_eq_true] at hRef
      simp only [compileStep, evalStep, evalStep.evalAll, triAnd_true_left]
      have hFirst := ih first (List.mem_cons_self ..) b hRef.1 hwf hCache
      rcases hFirst with ⟨hwf1, hext1, hCache1, hi1, hVal1⟩
      have hFold : ∀ (xs : List Expr) (acc : Nat) (bCur : GraphBuilder) (accVal : Tri),
          (∀ x ∈ xs, ∀ b0, refsBelow preds.rank bound x = true → WellFormed b0.nodes →
            PredCacheValid preds env b0 →
            let (idx, b') := compileStep compileRef x b0
            WellFormed b'.nodes ∧ NodesExtends b0.nodes b'.nodes ∧ PredCacheValid preds env b' ∧
            idx < b'.nodes.size ∧ (evalNodes env b'.nodes).getD idx .u = evalStep evalRef env x) →
          refsBelow.refsBelowList preds.rank bound xs = true →
          WellFormed bCur.nodes →
          PredCacheValid preds env bCur →
          acc < bCur.nodes.size →
          (evalNodes env bCur.nodes).getD acc .u = accVal →
          let (resIdx, bOut) := compileStep.compileAllFold compileRef xs acc bCur
          WellFormed bOut.nodes ∧ NodesExtends bCur.nodes bOut.nodes ∧ PredCacheValid preds env bOut ∧
          resIdx < bOut.nodes.size ∧
          (evalNodes env bOut.nodes).getD resIdx .u = evalStep.evalAll evalRef env xs accVal := by
        intro xs
        induction xs with
        | nil =>
          intro acc bCur accVal _ _ hwfC hCacheC hiC hValC
          exact ⟨hwfC, NodesExtends.refl _, hCacheC, hiC, hValC⟩
        | cons x xs' ihxs =>
          intro acc bCur accVal hIH hRefList hwfC hCacheC hiC hValC
          simp only [refsBelow.refsBelowList, Bool.and_eq_true] at hRefList
          simp only [compileStep.compileAllFold, evalStep.evalAll]
          have hX := hIH x (List.mem_cons_self ..) bCur hRefList.1 hwfC hCacheC
          rcases hX with ⟨hwfX, hextX, hCacheX, hiX, hValX⟩
          let b1 := (compileStep compileRef x bCur).2
          let rhs := (compileStep compileRef x bCur).1
          have hAccLt1 : acc < b1.nodes.size := Nat.lt_of_lt_of_le hiC hextX.size_le
          have hAnd := internNode_spec env b1 (.and acc rhs) hwfX (by
            intro c hc; simp [Node.children] at hc
            cases hc with
            | inl h => subst h; exact hAccLt1
            | inr h => subst h; exact hiX)
          rcases hAnd with ⟨hwf2, hext2, hPreds2, hi2, hVal2⟩
          let b2 := (b1.internNode (.and acc rhs)).2
          let comb := (b1.internNode (.and acc rhs)).1
          have hCache2 := predCacheValid_of_extends hCacheX hext2 hPreds2
          have hCombVal : (evalNodes env b2.nodes).getD comb .u = triAnd accVal (evalStep evalRef env x) := by
            rw [hVal2]
            simp only [evalNodeStep, lookupAnd_eq]
            rw [evalNodes_getD_extends env hext2 acc hAccLt1,
                evalNodes_getD_extends env hextX acc hiC, hValC,
                evalNodes_getD_extends env hext2 rhs hiX, hValX]
          have hRest := ihxs comb b2 (triAnd accVal (evalStep evalRef env x))
            (fun y hy => hIH y (List.mem_cons_of_mem _ hy))
            hRefList.2 hwf2 hCache2 hi2 hCombVal
          rcases hRest with ⟨hwfF, hextF, hCacheF, hiF, hValF⟩
          exact ⟨hwfF, hextX.trans (hext2.trans hextF), hCacheF, hiF, hValF⟩
      have hFinal := hFold rest (compileStep compileRef first b).1 (compileStep compileRef first b).2
        (evalStep evalRef env first)
        (fun y hy => ih y (List.mem_cons_of_mem _ hy))
        hRef.2 hwf1 hCache1 hi1 hVal1
      rcases hFinal with ⟨hwfF, hextF, hCacheF, hiF, hValF⟩
      exact ⟨hwfF, hext1.trans hextF, hCacheF, hiF, hValF⟩
  | hAny es ih =>
    intro b hRef hwf hCache
    cases es with
    | nil =>
      simp only [compileStep, evalStep, evalStep.evalAny]
      have hSpec := internNode_spec env b (.const .f) hwf (by simp [Node.children])
      rcases hSpec with ⟨hwf', hext, hPreds, hi, hVal⟩
      exact ⟨hwf', hext, predCacheValid_of_extends hCache hext hPreds, hi, hVal⟩
    | cons first rest =>
      simp only [refsBelow, refsBelow.refsBelowList, Bool.and_eq_true] at hRef
      simp only [compileStep, evalStep, evalStep.evalAny, triOr_false_left]
      have hFirst := ih first (List.mem_cons_self ..) b hRef.1 hwf hCache
      rcases hFirst with ⟨hwf1, hext1, hCache1, hi1, hVal1⟩
      have hFold : ∀ (xs : List Expr) (acc : Nat) (bCur : GraphBuilder) (accVal : Tri),
          (∀ x ∈ xs, ∀ b0, refsBelow preds.rank bound x = true → WellFormed b0.nodes →
            PredCacheValid preds env b0 →
            let (idx, b') := compileStep compileRef x b0
            WellFormed b'.nodes ∧ NodesExtends b0.nodes b'.nodes ∧ PredCacheValid preds env b' ∧
            idx < b'.nodes.size ∧ (evalNodes env b'.nodes).getD idx .u = evalStep evalRef env x) →
          refsBelow.refsBelowList preds.rank bound xs = true →
          WellFormed bCur.nodes →
          PredCacheValid preds env bCur →
          acc < bCur.nodes.size →
          (evalNodes env bCur.nodes).getD acc .u = accVal →
          let (resIdx, bOut) := compileStep.compileAnyFold compileRef xs acc bCur
          WellFormed bOut.nodes ∧ NodesExtends bCur.nodes bOut.nodes ∧ PredCacheValid preds env bOut ∧
          resIdx < bOut.nodes.size ∧
          (evalNodes env bOut.nodes).getD resIdx .u = evalStep.evalAny evalRef env xs accVal := by
        intro xs
        induction xs with
        | nil =>
          intro acc bCur accVal _ _ hwfC hCacheC hiC hValC
          exact ⟨hwfC, NodesExtends.refl _, hCacheC, hiC, hValC⟩
        | cons x xs' ihxs =>
          intro acc bCur accVal hIH hRefList hwfC hCacheC hiC hValC
          simp only [refsBelow.refsBelowList, Bool.and_eq_true] at hRefList
          simp only [compileStep.compileAnyFold, evalStep.evalAny]
          have hX := hIH x (List.mem_cons_self ..) bCur hRefList.1 hwfC hCacheC
          rcases hX with ⟨hwfX, hextX, hCacheX, hiX, hValX⟩
          let b1 := (compileStep compileRef x bCur).2
          let rhs := (compileStep compileRef x bCur).1
          have hAccLt1 : acc < b1.nodes.size := Nat.lt_of_lt_of_le hiC hextX.size_le
          have hOr := internNode_spec env b1 (.or acc rhs) hwfX (by
            intro c hc; simp [Node.children] at hc
            cases hc with
            | inl h => subst h; exact hAccLt1
            | inr h => subst h; exact hiX)
          rcases hOr with ⟨hwf2, hext2, hPreds2, hi2, hVal2⟩
          let b2 := (b1.internNode (.or acc rhs)).2
          let comb := (b1.internNode (.or acc rhs)).1
          have hCache2 := predCacheValid_of_extends hCacheX hext2 hPreds2
          have hCombVal : (evalNodes env b2.nodes).getD comb .u = triOr accVal (evalStep evalRef env x) := by
            rw [hVal2]
            simp only [evalNodeStep, lookupOr_eq]
            rw [evalNodes_getD_extends env hext2 acc hAccLt1,
                evalNodes_getD_extends env hextX acc hiC, hValC,
                evalNodes_getD_extends env hext2 rhs hiX, hValX]
          have hRest := ihxs comb b2 (triOr accVal (evalStep evalRef env x))
            (fun y hy => hIH y (List.mem_cons_of_mem _ hy))
            hRefList.2 hwf2 hCache2 hi2 hCombVal
          rcases hRest with ⟨hwfF, hextF, hCacheF, hiF, hValF⟩
          exact ⟨hwfF, hextX.trans (hext2.trans hextF), hCacheF, hiF, hValF⟩
      have hFinal := hFold rest (compileStep compileRef first b).1 (compileStep compileRef first b).2
        (evalStep evalRef env first)
        (fun y hy => ih y (List.mem_cons_of_mem _ hy))
        hRef.2 hwf1 hCache1 hi1 hVal1
      rcases hFinal with ⟨hwfF, hextF, hCacheF, hiF, hValF⟩
      exact ⟨hwfF, hext1.trans hextF, hCacheF, hiF, hValF⟩

theorem compileBounded_sound (preds : PredEnv) (env : Env) :
    ∀ (bound : Nat) (e : Expr) (b : GraphBuilder),
      refsBelow preds.rank bound e = true →
      WellFormed b.nodes →
      PredCacheValid preds env b →
      let (idx, b') := compileBounded preds bound e b
      WellFormed b'.nodes ∧ NodesExtends b.nodes b'.nodes ∧ PredCacheValid preds env b' ∧
      idx < b'.nodes.size ∧ (evalNodes env b'.nodes).getD idx .u = evalBounded preds env bound e := by
  intro bound
  induction bound with
  | zero =>
    intro e b hRef hwf hCache
    simp only [compileBounded, evalBounded]
    apply compileStep_sound preds env _ _ 0 (fun p _ hp => by omega) e b hRef hwf hCache
  | succ k ih =>
    intro e b hRef hwf hCache
    simp only [compileBounded, evalBounded]
    apply compileStep_sound preds env _ _ (k + 1) ?_ e b hRef hwf hCache
    intro p b0 hp hwf0 hCache0
    cases hLook : b0.predNodes.lookup p with
    | some idx =>
      rcases hCache0 p idx hLook with ⟨hi, hVal⟩
      refine ⟨hwf0, NodesExtends.refl _, hCache0, hi, ?_⟩
      rw [hVal, ← evalWith_ref_eq preds env p k (by omega)]
    | none =>
      have hDefRef : refsBelow preds.rank k (preds.defOf p) = true :=
        refsBelow_mono preds.rank (by omega) (preds.defOf p) (preds.hAcyclic p)
      have hSub := ih (preds.defOf p) b0 hDefRef hwf0 hCache0
      rcases hSub with ⟨hwf1, hext1, hCache1, hi1, hVal1⟩
      refine ⟨hwf1, hext1, ?_, hi1, hVal1⟩
      intro p' idx' hLook'
      simp only [List.lookup_cons] at hLook'
      by_cases hpp : p' = p
      · subst hpp
        simp only [beq_self_eq_true] at hLook'
        cases hLook'
        exact ⟨hi1, hVal1.trans (evalWith_ref_eq preds env p' k (by omega))⟩
      · have hneq : (p' == p) = false := beq_false_of_ne hpp
        rw [hneq] at hLook'
        exact hCache1 p' idx' hLook'

/-! ### Dead-Node Pruning (`pruneMulti` / `pruneGraph`) Soundness & Reachability -/

theorem markChildrenList_size (marks : Array Bool) (cs : List Nat) :
    (markChildrenList marks cs).size = marks.size := by
  induction cs generalizing marks with
  | nil => rfl
  | cons c cs ih =>
    simp only [markChildrenList]
    rw [ih]
    split <;> simp

theorem markChildrenList_mono (marks : Array Bool) (cs : List Nat) (j : Nat)
    (hj : marks.getD j false = true) :
    (markChildrenList marks cs).getD j false = true := by
  induction cs generalizing marks with
  | nil => exact hj
  | cons c cs ih =>
    simp only [markChildrenList]
    apply ih
    split
    · rename_i hc
      by_cases hcj : c = j
      · subst hcj
        rw [array_getD_eq_getElem _ c false (by simp; exact hc)]
        simp [Array.setIfInBounds, hc]
      · by_cases hjSz : j < marks.size
        · rw [array_getD_eq_getElem _ j false (by simp; exact hjSz)]
          rw [array_getD_eq_getElem marks j false hjSz] at hj
          simp [Array.setIfInBounds, hc, Array.getElem_set, hcj, hj]
        · simp [Array.getD, hjSz] at hj
    · exact hj

theorem markChildrenList_marks (marks : Array Bool) (cs : List Nat) (c : Nat)
    (hc : c ∈ cs) (hBound : c < marks.size) :
    (markChildrenList marks cs).getD c false = true := by
  induction cs generalizing marks with
  | nil => cases hc
  | cons x xs ih =>
    simp only [markChildrenList]
    cases hc with
    | head =>
      apply markChildrenList_mono
      simp only [hBound, ↓reduceIte]
      rw [array_getD_eq_getElem _ c false (by simp; exact hBound)]
      simp [Array.setIfInBounds, hBound]
    | tail _ hmem =>
      apply ih _ hmem
      split <;> simp [hBound]

theorem markChildrenList_unchanged_of_lt (marks : Array Bool) (cs : List Nat) (j : Nat)
    (hAllLt : ∀ c ∈ cs, c < j) :
    (markChildrenList marks cs).getD j false = marks.getD j false := by
  induction cs generalizing marks with
  | nil => rfl
  | cons x xs ih =>
    simp only [markChildrenList]
    have hxLt : x < j := hAllLt x (List.mem_cons_self ..)
    have hne : x ≠ j := by omega
    rw [ih _ (fun c hc => hAllLt c (List.mem_cons_of_mem _ hc))]
    split
    · rename_i hx
      by_cases hjSz : j < marks.size
      · rw [array_getD_eq_getElem _ j false (by simp; exact hjSz)]
        rw [array_getD_eq_getElem marks j false hjSz]
        simp [Array.setIfInBounds, hx, Array.getElem_set, hne]
      · simp [Array.getD, hjSz]
    · rfl

theorem markChildrenList_only_adds (marks : Array Bool) (cs : List Nat) (j : Nat)
    (hAfter : (markChildrenList marks cs).getD j false = true) :
    marks.getD j false = true ∨ (j ∈ cs ∧ j < marks.size) := by
  induction cs generalizing marks with
  | nil => exact Or.inl hAfter
  | cons x xs ih =>
    simp only [markChildrenList] at hAfter
    rcases ih _ hAfter with hMid | ⟨hMem, hBound⟩
    · split at hMid
      · rename_i hx
        by_cases hxj : x = j
        · subst hxj
          exact Or.inr ⟨List.mem_cons_self .., hx⟩
        · by_cases hjSz : j < marks.size
          · rw [array_getD_eq_getElem _ j false (by simp; exact hjSz)] at hMid
            simp [Array.setIfInBounds, hx, Array.getElem_set, hxj] at hMid
            left
            rw [array_getD_eq_getElem marks j false hjSz]
            exact hMid
          · simp [Array.getD, hjSz] at hMid
      · exact Or.inl hMid
    · right
      refine ⟨List.mem_cons_of_mem _ hMem, ?_⟩
      split at hBound
      · simp at hBound; exact hBound
      · exact hBound

theorem sweepReachable_size (nodes : Array Node) (k : Nat) (marks : Array Bool) :
    (sweepReachable nodes k marks).size = marks.size := by
  induction k generalizing marks with
  | zero => rfl
  | succ m ih =>
    simp only [sweepReachable]
    rw [ih]
    split
    · split
      · exact markChildrenList_size _ _
      · rfl
    · rfl

theorem sweepReachable_mono (nodes : Array Node) (k : Nat) (marks : Array Bool) (j : Nat)
    (hj : marks.getD j false = true) :
    (sweepReachable nodes k marks).getD j false = true := by
  induction k generalizing marks with
  | zero => exact hj
  | succ m ih =>
    simp only [sweepReachable]
    apply ih
    split
    · split
      · exact markChildrenList_mono _ _ j hj
      · exact hj
    · exact hj

theorem sweepReachable_unchanged_ge (nodes : Array Node) (hwf : WellFormed nodes)
    (k : Nat) (marks : Array Bool) (j : Nat) (hge : k ≤ j) :
    (sweepReachable nodes k marks).getD j false = marks.getD j false := by
  induction k generalizing marks with
  | zero => rfl
  | succ m ih =>
    simp only [sweepReachable]
    rw [ih _ (by omega)]
    split
    · split
      · rename_i hm
        exact markChildrenList_unchanged_of_lt marks _ j (fun c hc =>
          Nat.lt_of_lt_of_le (hwf m hm c hc) (by omega))
      · rfl
    · rfl

theorem sweepReachable_closed (nodes : Array Node) (hwf : WellFormed nodes)
    (k : Nat) (marks : Array Bool) (hSz : marks.size = nodes.size) :
    ∀ (i : Nat), i < k → ∀ (hiN : i < nodes.size),
      (sweepReachable nodes k marks).getD i false = true →
      ∀ c ∈ (nodes[i]).children, (sweepReachable nodes k marks).getD c false = true := by
  induction k generalizing marks with
  | zero => intro _ hi; omega
  | succ m ih =>
    intro i _hi hiN hMarked c hc
    simp only [sweepReachable] at hMarked ⊢
    have hStepSz :
        (if marks.getD m false = true then
          if h : m < nodes.size then markChildrenList marks (nodes[m]).children else marks
        else marks).size = nodes.size := by
      by_cases h1 : marks.getD m false = true
      · by_cases h2 : m < nodes.size
        · simp [h1, h2, markChildrenList_size, hSz]
        · simp [h1, h2, hSz]
      · simp [h1, hSz]
    by_cases him : i < m
    · exact ih _ hStepSz i him hiN hMarked c hc
    · have heq : i = m := by omega
      subst heq
      have hUnch := sweepReachable_unchanged_ge nodes hwf i
        (if marks.getD i false = true then
          if h : i < nodes.size then markChildrenList marks (nodes[i]).children else marks
        else marks)
        i (Nat.le_refl i)
      rw [hUnch] at hMarked
      have hMarkI : marks.getD i false = true := by
        by_cases hm : marks.getD i false = true
        · exact hm
        · simp [hm] at hMarked
      simp only [hMarkI, ↓reduceIte, hiN, ↓reduceDIte]
      apply sweepReachable_mono
      exact markChildrenList_marks marks (nodes[i]).children c hc
        (by rw [hSz]; exact Nat.lt_trans (hwf i hiN c hc) hiN)

theorem sweepReachable_sound_reach (nodes : Array Node) (roots : List Nat) (k : Nat) (marks : Array Bool)
    (hSz : marks.size = nodes.size)
    (hInit : ∀ j, marks.getD j false = true → ReachableFrom nodes roots j) :
    ∀ j, (sweepReachable nodes k marks).getD j false = true → ReachableFrom nodes roots j := by
  induction k generalizing marks with
  | zero => exact hInit
  | succ m ih =>
    intro j hj
    simp only [sweepReachable] at hj
    have hStepSz :
        (if marks.getD m false = true then
          if h : m < nodes.size then markChildrenList marks (nodes[m]).children else marks
        else marks).size = nodes.size := by
      by_cases h1 : marks.getD m false = true
      · by_cases h2 : m < nodes.size
        · simp [h1, h2, markChildrenList_size, hSz]
        · simp [h1, h2, hSz]
      · simp [h1, hSz]
    apply ih _ hStepSz ?_ j hj
    intro x hx
    split at hx
    · rename_i hMarkM
      split at hx
      · rename_i hmBound
        rcases markChildrenList_only_adds marks (nodes[m]).children x hx with hOld | ⟨hMem, _⟩
        · exact hInit x hOld
        · exact ReachableFrom.child (hInit m hMarkM) hmBound hMem
      · exact hInit x hx
    · exact hInit x hx

private theorem initMarks_spec (nodes : Array Node) (roots : List Nat) :
    let init := roots.foldl (fun m r => if r < m.size then m.set! r true else m)
      (Array.replicate nodes.size false)
    init.size = nodes.size ∧
    (∀ r ∈ roots, r < nodes.size → init.getD r false = true) ∧
    (∀ j, init.getD j false = true → ReachableFrom nodes roots j) := by
  have hGen : ∀ (rs : List Nat) (acc : Array Bool),
      acc.size = nodes.size →
      (∀ j, acc.getD j false = true → ReachableFrom nodes roots j) →
      (∀ r ∈ rs, r ∈ roots) →
      let out := rs.foldl (fun m r => if r < m.size then m.set! r true else m) acc
      out.size = nodes.size ∧
      (∀ j, acc.getD j false = true → out.getD j false = true) ∧
      (∀ r ∈ rs, r < nodes.size → out.getD r false = true) ∧
      (∀ j, out.getD j false = true → ReachableFrom nodes roots j) := by
    intro rs
    induction rs with
    | nil =>
      intro acc hSz hReach _
      refine ⟨hSz, fun _ h => h, ?_, hReach⟩
      intro _ h _; cases h
    | cons r rs' ih =>
      intro acc hSz hReach hSub
      let acc1 := if r < acc.size then acc.set! r true else acc
      have hSz1 : acc1.size = nodes.size := by
        dsimp [acc1]; split <;> simp [hSz]
      have hMono1 : ∀ j, acc.getD j false = true → acc1.getD j false = true := by
        intro j hj
        dsimp [acc1]
        split
        · rename_i hr
          by_cases hrj : r = j
          · subst hrj
            rw [array_getD_eq_getElem _ r false (by simp; exact hr)]
            simp [Array.setIfInBounds, hr]
          · by_cases hjSz : j < acc.size
            · rw [array_getD_eq_getElem _ j false (by simp; exact hjSz)]
              rw [array_getD_eq_getElem acc j false hjSz] at hj
              simp [Array.setIfInBounds, hr, Array.getElem_set, hrj, hj]
            · simp [Array.getD, hjSz] at hj
        · exact hj
      have hR1 : r < nodes.size → acc1.getD r false = true := by
        intro hr
        have hr' : r < acc.size := by omega
        dsimp [acc1]
        simp only [hr', ↓reduceIte]
        rw [array_getD_eq_getElem _ r false (by simp; exact hr')]
        simp [Array.setIfInBounds, hr']
      have hReach1 : ∀ j, acc1.getD j false = true → ReachableFrom nodes roots j := by
        intro j hj
        dsimp [acc1] at hj
        split at hj
        · rename_i hr
          by_cases hrj : r = j
          · subst hrj
            exact ReachableFrom.root (hSub r (List.mem_cons_self ..)) (by omega)
          · by_cases hjSz : j < acc.size
            · rw [array_getD_eq_getElem _ j false (by simp; exact hjSz)] at hj
              simp [Array.setIfInBounds, hr, Array.getElem_set, hrj] at hj
              apply hReach j
              rw [array_getD_eq_getElem acc j false hjSz]
              exact hj
            · simp [Array.getD, hjSz] at hj
        · exact hReach j hj
      have hNext := ih acc1 hSz1 hReach1 (fun y hy => hSub y (List.mem_cons_of_mem _ hy))
      rcases hNext with ⟨hSzF, hMonoF, hRsF, hReachF⟩
      refine ⟨hSzF, fun j hj => hMonoF j (hMono1 j hj), ?_, hReachF⟩
      intro y hy hyB
      cases hy with
      | head => exact hMonoF r (hR1 hyB)
      | tail _ hmem => exact hRsF y hmem hyB
  have hBase := hGen roots (Array.replicate nodes.size false) (by simp)
    (fun j hj => by
      by_cases hjSz : j < nodes.size
      · rw [array_getD_eq_getElem _ j false (by simp; exact hjSz)] at hj
        simp at hj
      · simp [Array.getD, hjSz] at hj)
    (fun _ h => h)
  rcases hBase with ⟨h1, _, h3, h4⟩
  exact ⟨h1, h3, h4⟩

theorem computeReachable_spec (nodes : Array Node) (hwf : WellFormed nodes) (roots : List Nat) :
    let marks := computeReachable nodes roots
    marks.size = nodes.size ∧
    (∀ r ∈ roots, r < nodes.size → marks.getD r false = true) ∧
    (∀ (i : Nat) (hi : i < nodes.size), marks.getD i false = true →
      ∀ c ∈ (nodes[i]).children, marks.getD c false = true) ∧
    (∀ j, marks.getD j false = true → ReachableFrom nodes roots j) := by
  have ⟨hInitSz, hInitRoots, hInitReach⟩ := initMarks_spec nodes roots
  unfold computeReachable
  refine ⟨?_, ?_, ?_, ?_⟩
  · rw [sweepReachable_size]; exact hInitSz
  · intro r hr hBound
    exact sweepReachable_mono nodes nodes.size _ r (hInitRoots r hr hBound)
  · intro i hi hMarked c hc
    exact sweepReachable_closed nodes hwf nodes.size _ hInitSz i hi hi hMarked c hc
  · exact sweepReachable_sound_reach nodes roots nodes.size _ hInitSz hInitReach

/-! ### `collectKept` & `remapIndex` Order-Preserving Bijection -/

theorem collectKeptAux_spec (marks : Array Bool) (n : Nat) :
    let kept := collectKeptAux marks n
    (∀ (k : Nat) (hk : k < kept.size), kept[k] < n ∧ marks.getD (kept[k]) false = true) ∧
    (∀ (a b : Nat) (ha : a < kept.size) (hb : b < kept.size), a < b → kept[a] < kept[b]) ∧
    (∀ i, i < n → marks.getD i false = true → ∃ k, ∃ hk : k < kept.size, kept[k] = i) := by
  induction n with
  | zero =>
    refine ⟨fun _ hk => by simp [collectKeptAux] at hk,
            fun _ _ ha => by simp [collectKeptAux] at ha,
            fun _ hi => by omega⟩
  | succ m ih =>
    rcases ih with ⟨hBound, hStrict, hComplete⟩
    simp only [collectKeptAux]
    split
    · rename_i hMarkM
      refine ⟨?_, ?_, ?_⟩
      · intro k hk
        by_cases hlt : k < (collectKeptAux marks m).size
        · rw [Array.getElem_push_lt hlt]
          have ⟨h1, h2⟩ := hBound k hlt
          exact ⟨by omega, h2⟩
        · have heq : k = (collectKeptAux marks m).size := by simp at hk; omega
          subst heq
          rw [Array.getElem_push_eq]
          exact ⟨by omega, hMarkM⟩
      · intro a b ha hb hab
        by_cases hblt : b < (collectKeptAux marks m).size
        · have halt : a < (collectKeptAux marks m).size := Nat.lt_trans hab hblt
          rw [Array.getElem_push_lt halt, Array.getElem_push_lt hblt]
          exact hStrict a b halt hblt hab
        · have hbeq : b = (collectKeptAux marks m).size := by simp at hb; omega
          have halt : a < (collectKeptAux marks m).size := by omega
          subst hbeq
          rw [Array.getElem_push_lt halt, Array.getElem_push_eq]
          exact (hBound a halt).1
      · intro i hi hMarkI
        by_cases him : i < m
        · rcases hComplete i him hMarkI with ⟨k, hk, hEq⟩
          exact ⟨k, by simp; omega, by rw [Array.getElem_push_lt hk]; exact hEq⟩
        · have heq : i = m := by omega
          subst heq
          exact ⟨(collectKeptAux marks i).size, by simp, Array.getElem_push_eq⟩
    · rename_i hNotMarkM
      refine ⟨?_, hStrict, ?_⟩
      · intro k hk
        have ⟨h1, h2⟩ := hBound k hk
        exact ⟨by omega, h2⟩
      · intro i hi hMarkI
        by_cases him : i < m
        · exact hComplete i him hMarkI
        · have heq : i = m := by omega
          subst heq
          exact absurd hMarkI hNotMarkM

theorem findKeptIndexAux_eq (kept : Array Nat)
    (hStrict : ∀ (a b : Nat) (ha : a < kept.size) (hb : b < kept.size), a < b → kept[a] < kept[b])
    (n : Nat) (hn : n ≤ kept.size) (k : Nat) (hk : k < n) :
    findKeptIndexAux kept (kept[k]'(Nat.lt_of_lt_of_le hk hn)) n = k := by
  induction n with
  | zero => omega
  | succ m ih =>
    simp only [findKeptIndexAux]
    have hm : m < kept.size := by omega
    rw [array_getD_eq_getElem kept m 0 hm]
    by_cases hkm : k = m
    · subst hkm
      simp
    · have hlt : k < m := by omega
      have hValLt : kept[k]'(Nat.lt_of_lt_of_le hk hn) < kept[m] := hStrict k m _ hm hlt
      have hNe : (kept[m] == kept[k]'(Nat.lt_of_lt_of_le hk hn)) = false := by
        simp [beq_eq_false_iff_ne]; omega
      rw [hNe]
      exact ih (by omega) hlt

theorem remapIndex_kept (kept : Array Nat)
    (hStrict : ∀ (a b : Nat) (ha : a < kept.size) (hb : b < kept.size), a < b → kept[a] < kept[b])
    (k : Nat) (hk : k < kept.size) :
    remapIndex kept (kept[k]) = k :=
  findKeptIndexAux_eq kept hStrict kept.size (Nat.le_refl _) k hk

theorem strict_lt_of_val_lt (kept : Array Nat)
    (hStrict : ∀ (a b : Nat) (ha : a < kept.size) (hb : b < kept.size), a < b → kept[a] < kept[b])
    {a b : Nat} (ha : a < kept.size) (hb : b < kept.size) (hVal : kept[a] < kept[b]) : a < b := by
  match Nat.lt_or_ge a b with
  | Or.inl hlt => exact hlt
  | Or.inr hge =>
    by_cases hEq : a = b
    · subst hEq; omega
    · have hba : b < a := by omega
      have := hStrict b a hb ha hba
      omega

theorem children_mapChildren (f : Nat → Nat) (n : Node) :
    (n.mapChildren f).children = n.children.map f := by
  cases n <;> rfl

theorem pruneMulti_spec (env : Env) (nodes : Array Node) (hwf : WellFormed nodes) (roots : List Nat) :
    let (pruned, remap) := pruneMulti nodes roots
    WellFormed pruned ∧
    (∀ r ∈ roots, r < nodes.size →
      remap r < pruned.size ∧
      (evalNodes env pruned).getD (remap r) .u = (evalNodes env nodes).getD r .u) ∧
    (∀ k < pruned.size, ReachableFrom pruned (roots.map remap) k) := by
  unfold pruneMulti
  let marks := computeReachable nodes roots
  let kept := collectKeptAux marks marks.size
  let remap := remapIndex kept
  let pruned := kept.map fun oldIdx => (nodes.getD oldIdx (.const .u)).mapChildren remap
  change WellFormed pruned ∧
    (∀ r ∈ roots, r < nodes.size →
      remap r < pruned.size ∧
      (evalNodes env pruned).getD (remap r) .u = (evalNodes env nodes).getD r .u) ∧
    (∀ k < pruned.size, ReachableFrom pruned (roots.map remap) k)
  have ⟨hMarkSz, hMarkRoots, hMarkClosed, hMarkReach⟩ := computeReachable_spec nodes hwf roots
  change marks.size = nodes.size at hMarkSz
  have ⟨hKeptBound, hKeptStrict, hKeptComplete⟩ := collectKeptAux_spec marks marks.size
  have hKeptLtNodes : ∀ (k : Nat) (hk : k < kept.size), kept[k] < nodes.size := fun k hk => by
    have h1 : kept[k] < marks.size := (hKeptBound k hk).1
    omega
  have hPrunedSize : pruned.size = kept.size := by simp [pruned]
  have hPrunedGet : ∀ (k : Nat) (hk : k < kept.size),
      pruned[k]'(by rw [hPrunedSize]; exact hk) =
        (nodes[kept[k]]'(hKeptLtNodes k hk)).mapChildren remap := by
    intro k hk
    simp only [pruned, Array.getElem_map]
    rw [array_getD_eq_getElem nodes (kept[k]) (.const .u) (hKeptLtNodes k hk)]
  have hRemapChild : ∀ (k : Nat) (hk : k < kept.size) (c : Nat),
      c ∈ (nodes[kept[k]]'(hKeptLtNodes k hk)).children →
      ∃ k', ∃ hk' : k' < k, kept[k']'(Nat.lt_trans hk' hk) = c ∧ remap c = k' := by
    intro k hk c hc
    have hOldLt : c < kept[k] := hwf (kept[k]) (hKeptLtNodes k hk) c hc
    have hMarkC : marks.getD c false = true :=
      hMarkClosed (kept[k]) (hKeptLtNodes k hk) (hKeptBound k hk).2 c hc
    have hcMark : c < marks.size := by have := hKeptLtNodes k hk; omega
    rcases hKeptComplete c hcMark hMarkC with ⟨k', hk', hEq⟩
    have hk'Lt : k' < k :=
      strict_lt_of_val_lt kept hKeptStrict hk' hk (by rw [hEq]; exact hOldLt)
    refine ⟨k', hk'Lt, hEq, ?_⟩
    rw [← hEq]
    exact remapIndex_kept kept hKeptStrict k' hk'
  have hPrunedWF : WellFormed pruned := by
    intro k hk c hc
    have hkK : k < kept.size := by rw [← hPrunedSize]; exact hk
    rw [hPrunedGet k hkK, children_mapChildren] at hc
    rcases List.mem_map.mp hc with ⟨cOld, hcOld, hRemapEq⟩
    rcases hRemapChild k hkK cOld hcOld with ⟨k', hk'Lt, _, hRemapC⟩
    rw [← hRemapEq, hRemapC]
    exact hk'Lt
  have hEvalEq : ∀ (k : Nat) (hk : k < kept.size),
      (evalNodes env pruned).getD k .u = (evalNodes env nodes).getD (kept[k]) .u := by
    intro k
    induction k using Nat.strongRecOn with
    | ind k ih =>
      intro hk
      have hkP : k < pruned.size := by rw [hPrunedSize]; exact hk
      have hOldBound : kept[k] < nodes.size := hKeptLtNodes k hk
      rw [evalNodes_getD_eq_step env pruned hPrunedWF k hkP]
      rw [evalNodes_getD_eq_step env nodes hwf (kept[k]) hOldBound]
      rw [hPrunedGet k hk]
      generalize hNode : nodes[kept[k]]'hOldBound = nd
      have hChildEq : ∀ c ∈ nd.children,
          (evalNodes env pruned).getD (remap c) .u = (evalNodes env nodes).getD c .u := by
        intro c hc
        have hc' : c ∈ (nodes[kept[k]]'hOldBound).children := by rw [hNode]; exact hc
        rcases hRemapChild k hk c hc' with ⟨k', hk'Lt, hKeptEq, hRemapC⟩
        rw [hRemapC, ih k' hk'Lt (Nat.lt_trans hk'Lt hk), hKeptEq]
      cases nd with
      | const v => rfl
      | read q byCode => rfl
      | not a =>
        simp only [Node.mapChildren, evalNodeStep]
        rw [hChildEq a (by simp [Node.children])]
      | and l r =>
        simp only [Node.mapChildren, evalNodeStep]
        rw [hChildEq l (by simp [Node.children]), hChildEq r (by simp [Node.children])]
      | or l r =>
        simp only [Node.mapChildren, evalNodeStep]
        rw [hChildEq l (by simp [Node.children]), hChildEq r (by simp [Node.children])]
  have hMarkOfReach : ∀ u, ReachableFrom nodes roots u → marks.getD u false = true := by
    intro u hR
    induction hR with
    | root hr hb => exact hMarkRoots _ hr hb
    | child _ hb hc ihR => exact hMarkClosed _ hb ihR _ hc
  have hReachTransfer : ∀ i, ReachableFrom nodes roots i →
      ∀ (k : Nat) (hk : k < kept.size), kept[k] = i →
      ReachableFrom pruned (roots.map remap) k := by
    intro i hReach
    induction hReach with
    | @root r hr hBound =>
      intro k hk hEq
      have hRemapR : remap r = k := by
        rw [← hEq]; exact remapIndex_kept kept hKeptStrict k hk
      have hkP : k < pruned.size := by rw [hPrunedSize]; exact hk
      rw [← hRemapR]
      exact ReachableFrom.root (List.mem_map_of_mem hr) (by rw [hRemapR]; exact hkP)
    | @child iOld cOld hiOld hiBound hcOld ih =>
      intro k hk hEq
      have hMarkI : marks.getD iOld false = true := hMarkOfReach iOld hiOld
      have hiMark : iOld < marks.size := by omega
      rcases hKeptComplete iOld hiMark hMarkI with ⟨ki, hki, hKeptKi⟩
      have hReachKi : ReachableFrom pruned (roots.map remap) ki := ih ki hki hKeptKi
      have hkiP : ki < pruned.size := by rw [hPrunedSize]; exact hki
      apply ReachableFrom.child hReachKi hkiP
      rw [hPrunedGet ki hki, children_mapChildren]
      apply List.mem_map.mpr
      refine ⟨cOld, ?_, ?_⟩
      · have hNodesEq : nodes[kept[ki]]'(hKeptLtNodes ki hki) = nodes[iOld]'hiBound := by
          congr 1
        rw [hNodesEq]
        exact hcOld
      · rw [← hEq]; exact remapIndex_kept kept hKeptStrict k hk
  refine ⟨hPrunedWF, ?_, ?_⟩
  · intro r hr hBound
    have hMarkR : marks.getD r false = true := hMarkRoots r hr hBound
    have hrMark : r < marks.size := by omega
    rcases hKeptComplete r hrMark hMarkR with ⟨k, hk, hEq⟩
    have hRemapR : remap r = k := by rw [← hEq]; exact remapIndex_kept kept hKeptStrict k hk
    rw [hRemapR]
    refine ⟨by rw [hPrunedSize]; exact hk, ?_⟩
    rw [hEvalEq k hk, hEq]
  · intro k hkP
    have hk : k < kept.size := by rw [← hPrunedSize]; exact hkP
    have hReachOld : ReachableFrom nodes roots (kept[k]) :=
      hMarkReach (kept[k]) (hKeptBound k hk).2
    exact hReachTransfer (kept[k]) hReachOld k hk rfl

end L4Proofs

/-- L4 (General): For any acyclic predicate environment, any `env`, and any `expr`,
    `run env (compileWith preds expr) = evalWith preds env expr`. -/
theorem L4_compileWith_sound (preds : PredEnv) (env : Env) (expr : Expr) :
    run env (compileWith preds expr) = evalWith preds env expr := by
  unfold compileWith pruneGraph run evalWith
  have hEmptyWF : WellFormed (#[] : Array Node) := fun _ hi => by simp at hi
  have hEmptyCache : PredCacheValid preds env {} := fun _ _ h => by simp at h
  have hComp := compileBounded_sound preds env (preds.maxRank + 1) expr {}
    (refsBelow_maxRank_succ preds expr) hEmptyWF hEmptyCache
  rcases hComp with ⟨hwf, _, _, hRootLt, hRootVal⟩
  let rawRes := compileBounded preds (preds.maxRank + 1) expr {}
  have hPrune := pruneMulti_spec env rawRes.2.nodes hwf [rawRes.1]
  rcases hPrune with ⟨_, hRootPruned, _⟩
  have ⟨_, hEq⟩ := hRootPruned rawRes.1 (List.mem_cons_self ..) hRootLt
  exact hEq.trans hRootVal

/-- L4 (Canonical): `run env (compile expr) = eval env expr` on the 45 SPEC predicates. -/
theorem L4_compile_sound (env : Env) (expr : Expr) :
    run env (compile expr) = eval env expr :=
  L4_compileWith_sound catalogPredEnv env expr

/-- L4 (Well-formedness & Reachability): `compileWith` always produces an acyclic DAG
    whose nodes are 100% reachable from the root and numbered stably from `0`. -/
theorem L4_compile_wellFormed_and_reachable (preds : PredEnv) (expr : Expr) :
    let g := compileWith preds expr
    WellFormed g.nodes ∧
    g.root < g.nodes.size ∧
    (∀ k < g.nodes.size, ReachableFrom g.nodes [g.root] k) := by
  unfold compileWith pruneGraph
  have hEmptyWF : WellFormed (#[] : Array Node) := fun _ hi => by simp at hi
  have hEmptyCache : PredCacheValid preds Env.empty {} := fun _ _ h => by simp at h
  have hComp := compileBounded_sound preds Env.empty (preds.maxRank + 1) expr {}
    (refsBelow_maxRank_succ preds expr) hEmptyWF hEmptyCache
  rcases hComp with ⟨hwf, _, _, hRootLt, _⟩
  let rawRes := compileBounded preds (preds.maxRank + 1) expr {}
  have hPrune := pruneMulti_spec Env.empty rawRes.2.nodes hwf [rawRes.1]
  rcases hPrune with ⟨hwfP, hRootPruned, hReachP⟩
  have ⟨hRootBound, _⟩ := hRootPruned rawRes.1 (List.mem_cons_self ..) hRootLt
  exact ⟨hwfP, hRootBound, hReachP⟩

/-- L4 (Multi-Root Batch Soundness): Every root exported by `compileBatchWith`
    (questions `when`, conflicts `when`, and criterion columns) evaluates identically to `evalWith`. -/
theorem L4_compileBatchWith_sound (preds : PredEnv) (env : Env) (exprs : List Expr) :
    let res := compileBatchWith preds exprs
    WellFormed res.1 ∧
    res.2.length = exprs.length ∧
    (∀ (i : Nat) (hi : i < exprs.length),
      let r := res.2.getD i 0
      r < res.1.size ∧ (evalNodes env res.1).getD r .u = evalWith preds env (exprs[i])) := by
  have hFold : ∀ (es : List Expr) (accRev : List Nat) (b : GraphBuilder) (prevEs : List Expr),
      WellFormed b.nodes →
      PredCacheValid preds env b →
      accRev.length = prevEs.length →
      (∀ (j : Nat) (hj : j < prevEs.length),
        let r := accRev.reverse.getD j 0
        r < b.nodes.size ∧ (evalNodes env b.nodes).getD r .u = evalWith preds env (prevEs[j])) →
      let out :=
        es.foldl
          (fun (acc, builder) e =>
            let (idx, builder') := compileBounded preds (preds.maxRank + 1) e builder
            (idx :: acc, builder'))
          (accRev, b)
      WellFormed out.2.nodes ∧
      out.1.length = (prevEs ++ es).length ∧
      (∀ (j : Nat) (hj : j < (prevEs ++ es).length),
        let r := out.1.reverse.getD j 0
        r < out.2.nodes.size ∧ (evalNodes env out.2.nodes).getD r .u = evalWith preds env ((prevEs ++ es)[j])) := by
    intro es
    induction es with
    | nil =>
      intro accRev b prevEs hwf hCache hLen hPrev
      simp only [List.foldl_nil, List.append_nil]
      exact ⟨hwf, hLen, hPrev⟩
    | cons e es' ih =>
      intro accRev b prevEs hwf hCache hLen hPrev
      simp only [List.foldl_cons]
      have hComp := compileBounded_sound preds env (preds.maxRank + 1) e b
        (refsBelow_maxRank_succ preds e) hwf hCache
      rcases hComp with ⟨hwf1, hext1, hCache1, hi1, hVal1⟩
      let idx := (compileBounded preds (preds.maxRank + 1) e b).1
      let b1 := (compileBounded preds (preds.maxRank + 1) e b).2
      have hStep := ih (idx :: accRev) b1 (prevEs ++ [e]) hwf1 hCache1
        (by simp [hLen]) ?_
      · simpa [List.append_assoc] using hStep
      · intro j hj
        have hRevLen : accRev.reverse.length = prevEs.length := by simp [hLen]
        by_cases hlt : j < prevEs.length
        · have hPrevJ := hPrev j hlt
          have hRevEq : (idx :: accRev).reverse.getD j 0 = accRev.reverse.getD j 0 := by
            simp only [List.reverse_cons, List.getD_eq_getElem?_getD,
              List.getElem?_append_left (by omega : j < accRev.reverse.length)]
          have hEsEq : (prevEs ++ [e])[j]'hj = prevEs[j]'hlt := List.getElem_append_left hlt
          rw [hRevEq, hEsEq]
          exact ⟨Nat.lt_of_lt_of_le hPrevJ.1 hext1.size_le,
                 (evalNodes_getD_extends env hext1 _ hPrevJ.1).trans hPrevJ.2⟩
        · have hjEq : j = prevEs.length := by simp at hj; omega
          subst hjEq
          have hRevEq : (idx :: accRev).reverse.getD prevEs.length 0 = idx := by
            simp [List.reverse_cons, List.getD_eq_getElem?_getD, hRevLen]
          have hEsEq : (prevEs ++ [e])[prevEs.length]'(by simp) = e := by simp
          rw [hRevEq, hEsEq]
          exact ⟨hi1, hVal1⟩
  unfold compileBatchWith
  have hEmptyWF : WellFormed (#[] : Array Node) := fun _ hi => by simp at hi
  have hEmptyCache : PredCacheValid preds env {} := fun _ _ h => by simp at h
  have hAll := hFold exprs [] {} [] hEmptyWF hEmptyCache rfl (fun _ hj => by simp at hj)
  rcases hAll with ⟨hwfRaw, hLenRaw, hEvalRaw⟩
  let raw :=
    exprs.foldl
      (fun (acc, builder) e =>
        let (idx, builder') := compileBounded preds (preds.maxRank + 1) e builder
        (idx :: acc, builder'))
      ([], ({} : GraphBuilder))
  have hPrune := pruneMulti_spec env raw.2.nodes hwfRaw raw.1.reverse
  rcases hPrune with ⟨hwfP, hRootsP, _⟩
  refine ⟨hwfP, by simp [hLenRaw], ?_⟩
  intro i hi
  have hiRev : i < raw.1.reverse.length := by simp [raw, hLenRaw]; exact hi
  have hRawI :
      raw.1.reverse.getD i 0 < raw.2.nodes.size ∧
      (evalNodes env raw.2.nodes).getD (raw.1.reverse.getD i 0) .u = evalWith preds env exprs[i] := by
    simpa [raw] using hEvalRaw i (by simpa using hi)
  have hGetRaw : raw.1.reverse.getD i 0 = raw.1.reverse[i]'hiRev := by
    rw [List.getD_eq_getElem?_getD, List.getElem?_eq_getElem hiRev]
    rfl
  have hMem : raw.1.reverse[i]'hiRev ∈ raw.1.reverse := List.getElem_mem hiRev
  have hBoundRaw : raw.1.reverse[i]'hiRev < raw.2.nodes.size := by
    rw [← hGetRaw]; exact hRawI.1
  have hValRaw : (evalNodes env raw.2.nodes).getD (raw.1.reverse[i]'hiRev) .u = evalWith preds env exprs[i] := by
    rw [← hGetRaw]; exact hRawI.2
  have ⟨hBoundP, hEqP⟩ := hRootsP (raw.1.reverse[i]'hiRev) hMem hBoundRaw
  have hiMap : i < (raw.1.reverse.map (pruneMulti raw.2.nodes raw.1.reverse).2).length := by
    simpa using hiRev
  have hGetMapped : (raw.1.reverse.map (pruneMulti raw.2.nodes raw.1.reverse).2).getD i 0 =
      (pruneMulti raw.2.nodes raw.1.reverse).2 (raw.1.reverse[i]'hiRev) := by
    rw [List.getD_eq_getElem?_getD, List.getElem?_eq_getElem hiMap, List.getElem_map]
    rfl
  change (raw.1.reverse.map (pruneMulti raw.2.nodes raw.1.reverse).2).getD i 0 <
      (pruneMulti raw.2.nodes raw.1.reverse).1.size ∧
    (evalNodes env (pruneMulti raw.2.nodes raw.1.reverse).1).getD
      ((raw.1.reverse.map (pruneMulti raw.2.nodes raw.1.reverse).2).getD i 0) .u =
      evalWith preds env exprs[i]
  rw [hGetMapped]
  exact ⟨hBoundP, hEqP.trans hValRaw⟩

/-! ## L5: Fact Locality & Independence Theorems -/

section L5Proofs

theorem evalStep_locality (f₁ f₂ : PredId → Tri) (refF : PredId → List FactId)
    (env₁ env₂ : Env) (e : Expr)
    (hRef : ∀ p, (∀ q ∈ refF p, env₁ q = env₂ q) → f₁ p = f₂ p)
    (hFacts : ∀ q ∈ exprFactsStep refF e, env₁ q = env₂ q) :
    evalStep f₁ env₁ e = evalStep f₂ env₂ e := by
  induction e using Expr.ind with
  | hConst _ => rfl
  | hInSet q allowed =>
    simp only [evalStep, evalInSet]
    rw [hFacts q (by simp [exprFactsStep])]
  | hRef p =>
    exact hRef p hFacts
  | hNot e ih =>
    simp only [evalStep]
    rw [ih hFacts]
  | hAll es ih =>
    simp only [evalStep]
    have hAll : ∀ (xs : List Expr) (acc : Tri),
        (∀ x ∈ xs, (∀ q ∈ exprFactsStep refF x, env₁ q = env₂ q) →
          evalStep f₁ env₁ x = evalStep f₂ env₂ x) →
        (∀ q ∈ exprFactsStep.exprFactsList refF xs, env₁ q = env₂ q) →
        evalStep.evalAll f₁ env₁ xs acc = evalStep.evalAll f₂ env₂ xs acc := by
      intro xs
      induction xs with
      | nil => intro acc _ _; rfl
      | cons x xs' ihxs =>
        intro acc hIH hF
        simp only [evalStep.evalAll]
        have hx : evalStep f₁ env₁ x = evalStep f₂ env₂ x :=
          hIH x (List.mem_cons_self ..) (fun q hq => hF q (by simp [exprFactsStep.exprFactsList, hq]))
        rw [hx]
        exact ihxs _ (fun y hy => hIH y (List.mem_cons_of_mem _ hy))
          (fun q hq => hF q (by simp [exprFactsStep.exprFactsList, hq]))
    exact hAll es .t ih hFacts
  | hAny es ih =>
    simp only [evalStep]
    have hAny : ∀ (xs : List Expr) (acc : Tri),
        (∀ x ∈ xs, (∀ q ∈ exprFactsStep refF x, env₁ q = env₂ q) →
          evalStep f₁ env₁ x = evalStep f₂ env₂ x) →
        (∀ q ∈ exprFactsStep.exprFactsList refF xs, env₁ q = env₂ q) →
        evalStep.evalAny f₁ env₁ xs acc = evalStep.evalAny f₂ env₂ xs acc := by
      intro xs
      induction xs with
      | nil => intro acc _ _; rfl
      | cons x xs' ihxs =>
        intro acc hIH hF
        simp only [evalStep.evalAny]
        have hx : evalStep f₁ env₁ x = evalStep f₂ env₂ x :=
          hIH x (List.mem_cons_self ..) (fun q hq => hF q (by simp [exprFactsStep.exprFactsList, hq]))
        rw [hx]
        exact ihxs _ (fun y hy => hIH y (List.mem_cons_of_mem _ hy))
          (fun q hq => hF q (by simp [exprFactsStep.exprFactsList, hq]))
    exact hAny es .f ih hFacts

theorem evalBounded_locality (preds : PredEnv) (env₁ env₂ : Env) :
    ∀ (bound : Nat) (e : Expr),
      (∀ q ∈ exprFactsBounded preds bound e, env₁ q = env₂ q) →
      evalBounded preds env₁ bound e = evalBounded preds env₂ bound e := by
  intro bound
  induction bound with
  | zero =>
    intro e hFacts
    exact evalStep_locality _ _ _ env₁ env₂ e (fun _ _ => rfl) hFacts
  | succ k ih =>
    intro e hFacts
    exact evalStep_locality _ _ _ env₁ env₂ e (fun p hp => ih (preds.defOf p) hp) hFacts

end L5Proofs

/-- L5 (General): If two environments agree on all facts read by `e`, `evalWith` agrees. -/
theorem L5_expr_locality (preds : PredEnv) (e : Expr) (env₁ env₂ : Env)
    (h : ∀ q ∈ exprFactsWith preds e, env₁ q = env₂ q) :
    evalWith preds env₁ e = evalWith preds env₂ e :=
  evalBounded_locality preds env₁ env₂ (preds.maxRank + 1) e h

/-- L5 (Canonical): If two environments agree on all facts read by `e`, `eval` agrees. -/
theorem L5_eval_locality (e : Expr) (env₁ env₂ : Env)
    (h : ∀ q ∈ exprFacts e, env₁ q = env₂ q) :
    eval env₁ e = eval env₂ e :=
  L5_expr_locality catalogPredEnv e env₁ env₂ h

/-- L5 (Criterion): If two environments agree on all facts read by `c`, `evalCriterion` agrees. -/
theorem L5_criterion_locality (c : Criterion) (env₁ env₂ : Env)
    (h : ∀ q ∈ criterionFacts c, env₁ q = env₂ q) :
    evalCriterion env₁ c = evalCriterion env₂ c := by
  have hs : eval env₁ c.scope = eval env₂ c.scope :=
    L5_eval_locality c.scope env₁ env₂ (fun q hq => h q (by simp [criterionFacts, hq]))
  have he : eval env₁ c.exempt = eval env₂ c.exempt :=
    L5_eval_locality c.exempt env₁ env₂ (fun q hq => h q (by simp [criterionFacts, hq]))
  have hr : eval env₁ c.review = eval env₂ c.review :=
    L5_eval_locality c.review env₁ env₂ (fun q hq => h q (by simp [criterionFacts, hq]))
  have hc : eval env₁ c.check = eval env₂ c.check :=
    L5_eval_locality c.check env₁ env₂ (fun q hq => h q (by simp [criterionFacts, hq]))
  change Decide.decide (eval env₁ c.scope) (eval env₁ c.exempt) (eval env₁ c.review) (eval env₁ c.check) =
         Decide.decide (eval env₂ c.scope) (eval env₂ c.exempt) (eval env₂ c.review) (eval env₂ c.check)
  rw [hs, he, hr, hc]

/-! ## Concrete DEV02 Applications of L5 & Cross-Domain Interaction Theorems -/

/-- Exact fact dependencies of `XB01`: does not read E01–E05 (`relief`) or N01–N08 (`AN03`). -/
theorem xb01_no_relief_facts :
    (.E01 ∉ criterionFacts critXB01) ∧
    (.E02 ∉ criterionFacts critXB01) ∧
    (.E03 ∉ criterionFacts critXB01) ∧
    (.E04 ∉ criterionFacts critXB01) ∧
    (.E05 ∉ criterionFacts critXB01) := by
  decide

theorem xb01_no_cyber_facts :
    (.N01 ∉ criterionFacts critXB01) ∧
    (.N02 ∉ criterionFacts critXB01) ∧
    (.N03 ∉ criterionFacts critXB01) ∧
    (.N04 ∉ criterionFacts critXB01) ∧
    (.N05 ∉ criterionFacts critXB01) ∧
    (.N06 ∉ criterionFacts critXB01) ∧
    (.N07 ∉ criterionFacts critXB01) ∧
    (.N08 ∉ criterionFacts critXB01) := by
  decide

/-- L5 applied to `XB01`: changing E01–E05 (SME / household `relief` facts) cannot alter `XB01`. -/
theorem L5_xb01_independent_of_E01_E05 (env₁ env₂ : Env)
    (h : ∀ q, q ≠ .E01 → q ≠ .E02 → q ≠ .E03 → q ≠ .E04 → q ≠ .E05 → env₁ q = env₂ q) :
    evalCriterion env₁ critXB01 = evalCriterion env₂ critXB01 := by
  apply L5_criterion_locality critXB01 env₁ env₂
  intro q hq
  have ⟨h1, h2, h3, h4, h5⟩ := xb01_no_relief_facts
  exact h q (fun he => h1 (he ▸ hq)) (fun he => h2 (he ▸ hq))
    (fun he => h3 (he ▸ hq)) (fun he => h4 (he ▸ hq)) (fun he => h5 (he ▸ hq))

/-- L5 applied to `XB01` vs `AN03`: domestic storage facts `N01–N08` cannot alter `XB01`.
    In particular, achieving `AN03 = OK` never removes `XB01 = GAP`. -/
theorem L5_xb01_independent_of_local_storage (env₁ env₂ : Env)
    (h : ∀ q, q ≠ .N01 → q ≠ .N02 → q ≠ .N03 → q ≠ .N04 →
              q ≠ .N05 → q ≠ .N06 → q ≠ .N07 → q ≠ .N08 → env₁ q = env₂ q) :
    evalCriterion env₁ critXB01 = evalCriterion env₂ critXB01 := by
  apply L5_criterion_locality critXB01 env₁ env₂
  intro q hq
  have ⟨h1, h2, h3, h4, h5, h6, h7, h8⟩ := xb01_no_cyber_facts
  exact h q (fun he => h1 (he ▸ hq)) (fun he => h2 (he ▸ hq))
    (fun he => h3 (he ▸ hq)) (fun he => h4 (he ▸ hq))
    (fun he => h5 (he ▸ hq)) (fun he => h6 (he ▸ hq))
    (fun he => h7 (he ▸ hq)) (fun he => h8 (he ▸ hq))

/-- DEV02 cross-domain check: `employeeOnly` exemption is strictly `F` for `HOUSEHOLD` and `INDIV`,
    and can only be `T` when `S03 = ORG`. -/
theorem DEV02_employeeOnly_requires_org (env : Env) :
    (env .S03 = some (.known .household) → eval env (.ref .employeeOnly) = .f) ∧
    (env .S03 = some (.known .indiv) → eval env (.ref .employeeOnly) = .f) ∧
    (eval env (.ref .employeeOnly) = .t → env .S03 = some (.known .org)) := by
  have hUnfold : eval env (.ref .employeeOnly) =
      triAnd (triAnd (triAnd (evalInSet env .P01 ⟨.y, []⟩) (evalInSet env .C01 ⟨.y, []⟩))
                     (evalInSet env .S03 ⟨.org, []⟩))
             (evalInSet env .X04 ⟨.y, []⟩) := by
    simp [eval, evalWith, evalBounded, evalStep, evalStep.evalAll,
          catalogPredEnv, catalogPredDef, PredId.maxRank, Expr.is, triAnd_true_left]
  refine ⟨?_, ?_, ?_⟩
  · intro hS03
    rw [hUnfold]
    have hS : evalInSet env .S03 ⟨.org, []⟩ = .f := by
      simp [evalInSet, hS03, NonEmptyList.mem]
    rw [hS]
    generalize evalInSet env .P01 ⟨.y, []⟩ = p
    generalize evalInSet env .C01 ⟨.y, []⟩ = c
    generalize evalInSet env .X04 ⟨.y, []⟩ = x
    cases p <;> cases c <;> cases x <;> rfl
  · intro hS03
    rw [hUnfold]
    have hS : evalInSet env .S03 ⟨.org, []⟩ = .f := by
      simp [evalInSet, hS03, NonEmptyList.mem]
    rw [hS]
    generalize evalInSet env .P01 ⟨.y, []⟩ = p
    generalize evalInSet env .C01 ⟨.y, []⟩ = c
    generalize evalInSet env .X04 ⟨.y, []⟩ = x
    cases p <;> cases c <;> cases x <;> rfl
  · intro hT
    rw [hUnfold] at hT
    have hS : evalInSet env .S03 ⟨.org, []⟩ = .t := by
      generalize evalInSet env .P01 ⟨.y, []⟩ = p at hT
      generalize evalInSet env .C01 ⟨.y, []⟩ = c at hT
      generalize evalInSet env .S03 ⟨.org, []⟩ = s at hT ⊢
      generalize evalInSet env .X04 ⟨.y, []⟩ = x at hT
      cases p <;> cases c <;> cases s <;> cases x <;> first | rfl | simp [triAnd] at hT
    cases hEq : env .S03 with
    | none => simp [evalInSet, hEq] at hS
    | some ch =>
      cases ch with
      | u => simp [evalInSet, hEq] at hS
      | known v =>
        cases v with
        | org => rfl
        | household => simp [evalInSet, hEq, NonEmptyList.mem] at hS
        | indiv => simp [evalInSet, hEq, NonEmptyList.mem] at hS

/-- DEV02 cross-domain check: `DL06` (non-personal) and `DL07` (personal overlap) never activate together. -/
theorem DEV02_dl06_dl07_mutually_exclusive (env : Env) :
    (env .P01 = some (.known .y) → evalCriterion env critDL06 = .na) ∧
    (env .P01 = some (.known .n) → evalCriterion env critDL07 = .na) ∧
    ¬ (eval env critDL06.scope = .t ∧ eval env critDL07.scope = .t) := by
  have hScope6 : eval env critDL06.scope =
      triAnd (triAnd (evalInSet env .D02 ⟨.core, [.important]⟩) (evalInSet env .D06 ⟨.y, []⟩))
             (evalInSet env .P01 ⟨.n, []⟩) := by
    simp [critDL06, Criterion.ofPrimaryNorm, normDL06, eval, evalWith, evalBounded, evalStep,
          evalStep.evalAll, catalogPredEnv, catalogPredDef, PredId.maxRank, Expr.is, Expr.inMany,
          triAnd_true_left]
  have hScope7 : eval env critDL07.scope =
      triAnd (triAnd (evalInSet env .D02 ⟨.core, [.important]⟩) (evalInSet env .D06 ⟨.y, []⟩))
             (evalInSet env .P01 ⟨.y, []⟩) := by
    simp [critDL07, Criterion.ofPrimaryNorm, normDL07, eval, evalWith, evalBounded, evalStep,
          evalStep.evalAll, catalogPredEnv, catalogPredDef, PredId.maxRank, Expr.is, Expr.inMany,
          triAnd_true_left]
  refine ⟨?_, ?_, ?_⟩
  · intro hP01
    unfold evalCriterion evalCriterionWith
    rw [L3_na_iff]
    change eval env critDL06.scope = .f
    rw [hScope6]
    have hP : evalInSet env .P01 ⟨.n, []⟩ = .f := by
      simp [evalInSet, hP01, NonEmptyList.mem]
    rw [hP]
    generalize evalInSet env .D02 ⟨.core, [.important]⟩ = d2
    generalize evalInSet env .D06 ⟨.y, []⟩ = d6
    cases d2 <;> cases d6 <;> rfl
  · intro hP01
    unfold evalCriterion evalCriterionWith
    rw [L3_na_iff]
    change eval env critDL07.scope = .f
    rw [hScope7]
    have hP : evalInSet env .P01 ⟨.y, []⟩ = .f := by
      simp [evalInSet, hP01, NonEmptyList.mem]
    rw [hP]
    generalize evalInSet env .D02 ⟨.core, [.important]⟩ = d2
    generalize evalInSet env .D06 ⟨.y, []⟩ = d6
    cases d2 <;> cases d6 <;> rfl
  · rintro ⟨h6, h7⟩
    rw [hScope6] at h6
    rw [hScope7] at h7
    have hPn : evalInSet env .P01 ⟨.n, []⟩ = .t := by
      generalize evalInSet env .D02 ⟨.core, [.important]⟩ = d2 at h6
      generalize evalInSet env .D06 ⟨.y, []⟩ = d6 at h6
      generalize evalInSet env .P01 ⟨.n, []⟩ = p at h6 ⊢
      cases d2 <;> cases d6 <;> cases p <;> first | rfl | simp [triAnd] at h6
    have hPy : evalInSet env .P01 ⟨.y, []⟩ = .t := by
      generalize evalInSet env .D02 ⟨.core, [.important]⟩ = d2 at h7
      generalize evalInSet env .D06 ⟨.y, []⟩ = d6 at h7
      generalize evalInSet env .P01 ⟨.y, []⟩ = p at h7 ⊢
      cases d2 <;> cases d6 <;> cases p <;> first | rfl | simp [triAnd] at h7
    cases hP : env .P01 with
    | none => simp [evalInSet, hP] at hPn
    | some ch =>
      cases ch with
      | u => simp [evalInSet, hP] at hPn
      | known v =>
        cases v with
        | y => simp [evalInSet, hP, NonEmptyList.mem] at hPn
        | n => simp [evalInSet, hP, NonEmptyList.mem] at hPy

/-- Review-only norm `normXB01OtherException` can never evaluate to `ok` or `gap` (SPEC §4). -/
theorem DEV02_xb01_otherException_never_ok_or_gap (env : Env) :
    Decide.decide
      (eval env normXB01OtherException.scope)
      (eval env normXB01OtherException.exempt)
      (eval env normXB01OtherException.review)
      (eval env normXB01OtherException.check) ≠ .ok ∧
    Decide.decide
      (eval env normXB01OtherException.scope)
      (eval env normXB01OtherException.exempt)
      (eval env normXB01OtherException.review)
      (eval env normXB01OtherException.check) ≠ .gap := by
  have hRev : eval env normXB01OtherException.review = .t := rfl
  have hChk : eval env normXB01OtherException.check = .f := rfl
  rw [hRev, hChk]
  exact L3_review_only_never_ok_or_gap _ _

/-- Every expression in the 45 predicates, 74 question `when`s, 4 conflicts, and 9 DEV02 criteria
    satisfies the `catalog.schema.json` arity constraint (`all`/`any` ≥ 2 operands). -/
theorem DEV02_all_exprs_validArity :
    (PredId.all.all (fun p => (catalogPredDef p).validArity)) = true ∧
    (FactId.all.all (fun q => (questionWhen q).validArity)) = true ∧
    (ConflictId.all.all (fun c => (conflictWhen c).validArity)) = true ∧
    ((Law.Data.criteria ++ Law.Personal.criteria ++ Law.Cyber.criteria).all (fun c =>
      c.scope.validArity && c.exempt.validArity && c.review.validArity && c.check.validArity)) = true := by
  decide

/-- Every `(ruleId, pin)` pair referenced by every modeled DEV02 norm (all criteria norms and
    sanction lookup norms) has an explicit `Coverage` record matching both `ruleId` and `pin`,
    and every norm in the DEV02 catalog is linked to a rule. -/
theorem DEV02_all_pins_covered :
    let allCriteria := Law.Data.criteria ++ Law.Personal.criteria ++ Law.Cyber.criteria
    let allNorms := Law.Data.norms ++ Law.Personal.norms ++ Law.Cyber.norms
    let allCovPairs :=
      (Law.Data.coverages ++ Law.Personal.coverages ++ Law.Cyber.coverages).map
        (fun cov => (cov.ruleId, cov.pin))
    let sanctionLinks : List (RuleId × NormId) :=
      [ (.DL01, Law.Data.normIdDL01Sanction)
      , (.XB01, Law.Personal.normIdXB01Sanction) ]
    let ruleNormLinks : List (RuleId × NormId) :=
      (allCriteria.flatMap fun c => c.norms.map fun nid => (c.id, nid)) ++ sanctionLinks
    (allNorms.all fun nm => ruleNormLinks.any fun (_, nid) => nid == nm.id) = true ∧
    (ruleNormLinks.all fun (rid, nid) =>
      match allNorms.find? (fun nm => nm.id == nid) with
      | some nm => nm.primaryPins.all (fun p => allCovPairs.contains (some rid, p))
      | none => false) = true := by
  decide

/-! ## P0 · v1.3 -/

open Sources Core

set_option maxHeartbeats 4000000
set_option maxRecDepth 8192

theorem core_closed : Core.closed = true := by decide +kernel

/- L6. Include visibility ancestors, not just direct reads. E02 is a separate
   service trigger for HS01. Only E06, E07 and X07 can read relief in a guard. -/
def outsideRelief (q : FactId) : Bool :=
  ![FactId.E01, .E03, .E04, .E05, .E06, .E07, .X07].contains q

theorem L6_relief :
    (Core.questions.all fun q => !outsideRelief q || (exprFacts (questionWhen q)).all outsideRelief) = true ∧
    (Core.criteria.all fun c => [RuleId.HS02, .HS03, .HS04, .HS05].contains c.id ||
      (criterionFacts c).all (fun q => outsideRelief q && (q != .E02 || c.id == .HS01))) = true := by
  decide +kernel

theorem L6_unchanged (c : Criterion) (hc : c ∈ Core.criteria)
    (other : c.id ∉ ([.HS02,.HS03,.HS04,.HS05] : List RuleId))
    (a b : Env) (same : ∀ q, outsideRelief q = true → a q = b q) :
    evalCriterion a c = evalCriterion b c := by
  have h := List.all_eq_true.mp L6_relief.2 c hc
  simp only [Bool.or_eq_true, List.contains_iff_mem, List.all_eq_true, Bool.and_eq_true] at h
  exact L5_criterion_locality c a b (fun q hq => same q ((h.resolve_left other) q hq).1)

def coreNorms := Law.Data.norms ++ Law.Personal.norms ++ Law.Cyber.norms ++
  [normSC01, normCN01, normCN02, normCN03, normCN04, normCN05, normCN06, normCN07, normCN08,
   normCN09, normCN10, normHS01, normHS02, normHS03, normHS04, normHS05, normCL01, normCL02,
   normCL03, normCL04, normCL05, normCL06, normCL07, normAI01, normAI02, normAI08,
   normAN01, normAN02, normAN04, normAN05, normAN06, normAN07, normHT01, normHT02, normHT03]

theorem L7_pins (d : IsoDate) (hd : validDay d) :
    (∀ c ∈ Core.criteria, ∀ id ∈ c.norms, id ∈ coreNorms.map Norm.id) ∧
    (∀ n ∈ coreNorms, ∀ pin ∈ n.primaryPins, pin.source ∈ Core.sources ∧
      dateKey pin.effectiveFrom ≤ dateKey d ∧
      ∀ stop ∈ pin.effectiveUntil, dateKey d < dateKey stop) := by
  have links : (Core.criteria.all fun c => c.norms.all fun id =>
      (coreNorms.map Norm.id).contains id) = true := by decide +kernel
  have pins : (coreNorms.all fun n => n.primaryPins.all fun pin =>
      Core.sources.contains pin.source && dateKey pin.effectiveFrom ≤ dateKey startDate &&
      pin.effectiveUntil.all (fun stop => dateKey endDate ≤ dateKey stop)) = true := by decide +kernel
  simp only [List.all_eq_true, List.contains_iff_mem] at links
  simp only [List.all_eq_true, List.contains_iff_mem, Bool.and_eq_true,
    decide_eq_true_eq, Option.all_eq_true] at pins
  refine ⟨links, ?_⟩
  intro n hn p hp
  obtain ⟨⟨src,fromDate⟩,untilDate⟩ := pins n hn p hp
  exact ⟨src,Nat.le_trans fromDate hd.1,fun stop h =>
    Nat.lt_of_lt_of_le hd.2 (untilDate stop h)⟩

theorem L7_effective (d : IsoDate) (hd : validDay d) :
    (∀ s ∈ Core.sources, dateKey (infoOf s).effectiveDate ≤ dateKey d) ∧
    dateKey d < dateKey scheduleZ.cutoffDate ∧ scheduleZ.enableZ = false ∧
    (∀ c ∈ Core.criteria, ∀ cite ∈ c.cites, cite.source ∈ Core.sources) := by
  have h : (Core.sources.all fun s => dateKey (infoOf s).effectiveDate ≤ dateKey startDate) = true := by decide
  have h' : (Core.criteria.all fun c => c.cites.all fun cite => Core.sources.contains cite.source) = true := by
    decide +kernel
  simp only [List.all_eq_true, List.contains_iff_mem, decide_eq_true_eq] at h h'
  exact ⟨fun s hs => Nat.le_trans (h s hs) hd.1,
    Nat.lt_of_lt_of_le hd.2 (by decide), rfl, h'⟩

theorem L9_sanctions (env : Env) (gs : List SanctionGuide) (status : RuleId → Option Result)
    (r : RuleId) : r ∈ computeSanctionRefs env gs status ↔
      env .S04 = some (.known .live) ∧ status r = some .gap ∧ ∃ g ∈ gs, g.rule = r := by
  simp only [computeSanctionRefs, List.mem_filterMap]
  constructor
  · rintro ⟨g,hg,h⟩
    cases e : env .S04 with
    | none => simp [e] at h
    | some v =>
      cases v with
      | u => simp [e] at h
      | known s =>
        simp [e, g.hRequireLive, g.hRequireGap] at h
        obtain ⟨⟨hs,hg'⟩,rfl⟩ := h
        exact ⟨by rw [hs], hg', g, hg, rfl⟩
  · rintro ⟨h,s,g,hg,rfl⟩
    exact ⟨g,hg,by simp [h, s, g.hRequireLive, g.hRequireGap]⟩

theorem L9_not_live (env : Env) (h : env .S04 ≠ some (.known .live))
    (gs : List SanctionGuide) (status : RuleId → Option Result) :
    computeSanctionRefs env gs status = [] := by
  apply List.eq_nil_iff_forall_not_mem.mpr
  intro r hr
  exact h ((L9_sanctions env gs status r).mp hr).1

theorem L9_detach (env : Env) (gs : List SanctionGuide) :
    (assess env Core.criteria gs).1 = (assess env Core.criteria []).1 := rfl

private theorem independent (c : Criterion) (qs : List FactId)
    (disjoint : (criterionFacts c).all (fun q => !qs.contains q) = true)
    (a b : Env) (h : ∀ q, q ∉ qs → a q = b q) : evalCriterion a c = evalCriterion b c := by
  simp only [List.all_eq_true, Bool.not_eq_true', Bool.eq_false_iff] at disjoint
  exact L5_criterion_locality c a b (fun q hq => h q (fun m => disjoint q hq (List.contains_iff_mem.mpr m)))

theorem L10_transfer (env : Env) (h : env .P01 = some (.known .y)) :
    evalCriterion env critDL06 = .na ∧ ¬ (eval env critDL06.scope = .t ∧ eval env critDL07.scope = .t) :=
  ⟨(DEV02_dl06_dl07_mutually_exclusive env).1 h, (DEV02_dl06_dl07_mutually_exclusive env).2.2⟩

theorem L10_ai_role (a b : Env) (h : ∀ q, q ∉ ([.A05,.A06,.A07,.A08,.A09,.A10,.A11,.A12] : List FactId) → a q = b q) :
    evalCriterion a critXB01 = evalCriterion b critXB01 :=
  independent critXB01 [.A05,.A06,.A07,.A08,.A09,.A10,.A11,.A12] (by decide) a b h
theorem L11_independent (a b : Env) (h : ∀ q, q ∉ ([.A02,.A06] : List FactId) → a q = b q) :
    evalCriterion a critAI08 = evalCriterion b critAI08 :=
  independent critAI08 [.A02,.A06] (by decide) a b h
theorem L12_cloud04 (a b : Env) (h : ∀ q, q ∉ ([.C07,.C08,.C09] : List FactId) → a q = b q) :
    evalCriterion a critCL04 = evalCriterion b critCL04 :=
  independent critCL04 [.C07,.C08,.C09] (by decide) a b h
theorem L12_cloud05 (a b : Env) (h : ∀ q, q ∉ ([.C06,.C08,.C09] : List FactId) → a q = b q) :
    evalCriterion a critCL05 = evalCriterion b critCL05 :=
  independent critCL05 [.C06,.C08,.C09] (by decide) a b h
theorem L12_cloud06 (a b : Env) (h : ∀ q, q ∉ ([.C06,.C07,.C09] : List FactId) → a q = b q) :
    evalCriterion a critCL06 = evalCriterion b critCL06 :=
  independent critCL06 [.C06,.C07,.C09] (by decide) a b h
theorem L12_cloud07 (a b : Env) (h : ∀ q, q ∉ ([.C06,.C07,.C08] : List FactId) → a q = b q) :
    evalCriterion a critCL07 = evalCriterion b critCL07 :=
  independent critCL07 [.C06,.C07,.C08] (by decide) a b h
theorem L14_sensitive (a b : Env) (h : ∀ q, q ∉ ([.X04] : List FactId) → a q = b q) :
    evalCriterion a critCN10 = evalCriterion b critCN10 :=
  independent critCN10 [.X04] (by decide) a b h
theorem L14_transfer (a b : Env) (h : ∀ q, q ∉ ([.P13] : List FactId) → a q = b q) :
    evalCriterion a critXB01 = evalCriterion b critXB01 :=
  independent critXB01 [.P13] (by decide) a b h

theorem L15_guidance {α : Type} (env : Env) (guidance empty : α) :
    (assess env Core.criteria allSanctionGuides, guidance).1 =
    (assess env Core.criteria allSanctionGuides, empty).1 := rfl

private theorem and_true (a b : Tri) : triAnd a b = .t ↔ a = .t ∧ b = .t := by
  cases a <;> cases b <;> decide

private theorem triOr_eq_false (a b : Tri) : triOr a b = .f ↔ a = .f ∧ b = .f := by
  cases a <;> cases b <;> decide

private theorem read_true (env : Env) (q : FactId) (v : KnownChoice q) :
    evalInSet env q ⟨v, []⟩ = .t ↔ env q = some (.known v) := by
  unfold evalInSet
  cases h : env q with
  | none => simp
  | some c => cases c <;> simp [NonEmptyList.mem] <;> exact eq_comm

private theorem ai08 (e : Env) : evalCriterion e critAI08 =
    Decide.decide (eval e (.ref .personalAI)) .f
      (triOr (evalInSet e .S04 ⟨.preBeta,[]⟩) (evalInSet e .A13 ⟨.first,[.check]⟩))
      (triAnd (evalInSet e .S04 ⟨.live,[]⟩) (evalInSet e .A14 ⟨.y,[]⟩)) := by
  simp [critAI08, normAI08, Criterion.ofPrimaryNorm, evalCriterion, evalCriterionWith, eval,
    evalWith, evalBounded, evalStep, evalStep.evalAll, evalStep.evalAny, catalogPredEnv,
    catalogPredDef, PredId.maxRank, Expr.is, Expr.inMany, Tri.ofBool]

theorem L11_ai_ok (e : Env) (p : eval e (.ref .personalAI) = .t) :
    evalCriterion e critAI08 = .ok ↔ e .S04 = some (.known .live) ∧
    e .A13 = some (.known .due) ∧ e .A14 = some (.known .y) := by
  have due : evalInSet e .A13 ⟨.first,[.check]⟩ = .f ↔ e .A13 = some (.known .due) := by
    cases ha : e .A13 with
    | none => simp [evalInSet, ha]
    | some a =>
      cases a with
      | u => simp [evalInSet, ha]
      | known v => cases v <;> simp [evalInSet, ha, NonEmptyList.mem] <;> decide
  rw [ai08, p, L2_ok_iff, triOr_eq_false, and_true, due, read_true, read_true]
  exact ⟨fun h => ⟨h.2.2.2.1,h.2.2.1.2,h.2.2.2.2⟩, fun ⟨hs,hd,hy⟩ =>
    ⟨rfl,rfl,⟨by simp [evalInSet, hs, NonEmptyList.mem],hd⟩,hs,hy⟩⟩

theorem L11_ai_review (e : Env) (p : eval e (.ref .personalAI) = .t)
    (h : e .S04 = some (.known .preBeta) ∨ e .A13 = some (.known .first)) :
    evalCriterion e critAI08 = .review := by
  rw [ai08, p, L3_review_iff]
  rcases h with h | h
  · simp [evalInSet, h, NonEmptyList.mem, triOr]
  · cases hs : evalInSet e .S04 ⟨.preBeta,[]⟩ <;> simp [evalInSet, h, NonEmptyList.mem, triOr]

private theorem an05 (e : Env) : evalCriterion e critAN05 =
    Decide.decide (triAnd (evalInSet e .N01 ⟨.y,[]⟩) (evalInSet e .S03 ⟨.org,[]⟩)) .f
      (triAnd (evalInSet e .N07 ⟨.y,[]⟩)
        (triOr (evalInSet e .S04 ⟨.preBeta,[]⟩) (evalInSet e .N08 ⟨.early,[]⟩)))
      (triAnd (triAnd (evalInSet e .N07 ⟨.y,[]⟩) (evalInSet e .S04 ⟨.live,[]⟩))
        (evalInSet e .N08 ⟨.y,[]⟩)) := by
  simp [critAN05, normAN05, Criterion.ofPrimaryNorm, evalCriterion, evalCriterionWith,
    evalWith, evalBounded, evalStep, evalStep.evalAll, evalStep.evalAny, catalogPredEnv,
    catalogPredDef, PredId.maxRank, Expr.is, Tri.ofBool]

theorem L13_log_ok (e : Env) (h : evalCriterion e critAN05 = .ok) :
    e .S03 = some (.known .org) ∧ e .S04 = some (.known .live) ∧
    e .N01 = some (.known .y) ∧ e .N07 = some (.known .y) ∧ e .N08 = some (.known .y) := by
  simp only [an05, L2_ok_iff, and_true] at h
  obtain ⟨⟨a,b⟩,_,_,⟨c,d⟩,f⟩ := h
  exact ⟨(read_true ..).mp b,(read_true ..).mp d,(read_true ..).mp a,(read_true ..).mp c,(read_true ..).mp f⟩

theorem L13_log_review (e : Env) (org : e .S03 = some (.known .org))
    (n : e .N01 = some (.known .y)) (cfg : e .N07 = some (.known .y))
    (h : e .S04 = some (.known .preBeta) ∨ e .N08 = some (.known .early)) :
    evalCriterion e critAN05 = .review := by
  rw [an05, L3_review_iff, and_true, and_true, read_true, read_true, read_true]
  refine ⟨⟨n,org⟩,rfl,cfg,?_⟩
  rcases h with h | h
  · simp [evalInSet, h, NonEmptyList.mem, triOr]
  · cases hs : evalInSet e .S04 ⟨.preBeta,[]⟩ <;> simp [evalInSet, h, NonEmptyList.mem, triOr]

theorem L14_check (e : Env) (p : eval e (.ref .sensitive) = .t)
    (h : e .P13 = some (.known .check)) : evalCriterion e critCN10 = .review := by
  have eq : evalCriterion e critCN10 = Decide.decide
      (triAnd (eval e (.ref .sensitive)) (evalInSet e .P13 ⟨.y,[.check]⟩)) .f
      (evalInSet e .P13 ⟨.check,[]⟩) (evalInSet e .P14 ⟨.y,[]⟩) := by
    simp [critCN10, normCN10, Criterion.ofPrimaryNorm, evalCriterion, evalCriterionWith, eval,
      evalWith, evalBounded, evalStep, evalStep.evalAll, catalogPredEnv,
      catalogPredDef, PredId.maxRank, Expr.is, Expr.inMany, Tri.ofBool]
  rw [eq,p,L3_review_iff]
  simp [evalInSet, h, NonEmptyList.mem]

private theorem and_f (a : Tri) : triAnd a .f = .f := by cases a <;> rfl
private theorem and_t (a : Tri) : triAnd a .t = a := by cases a <;> rfl
private theorem or_t (a : Tri) : triOr a .t = .t := by cases a <;> rfl
private theorem or_f (a : Tri) : triOr a .f = a := by cases a <;> rfl

theorem L17_indiv (e : Env) (i : e .S03 = some (.known .indiv)) :
    eval e (.ref .relief) = .f ∧ eval e (.ref .employeeOnly) = .f ∧
    (eval e (.ref .controller) = .t → evalCriterion e critHS02 = .review) ∧
    (eval e (.ref .personal) = .t → evalCriterion e critHS04 = .review) := by
  have r : eval e (.ref .relief) = .f := by
    simp [eval, evalWith, evalBounded, evalStep, evalStep.evalAll, evalStep.evalAny,
      catalogPredEnv, catalogPredDef, PredId.maxRank, Expr.is, Expr.inMany, evalInSet,
      i, NonEmptyList.mem, triAnd, triOr]
  have yes : eval e (.ref .isIndiv) = .t := (read_true e .S03 .indiv).mpr i
  refine ⟨r,(DEV02_employeeOnly_requires_org e).2.1 i,?_,?_⟩
  · intro c
    exact (L3_review_iff _ _ _ _).mpr ⟨c,r,yes⟩
  · intro p
    exact (L3_review_iff _ _ _ _).mpr ⟨p,r,yes⟩

theorem L17_household (e : Env) (i : e .S03 = some (.known .household)) :
    eval e (.ref .relief) = triNot (eval e (.ref .excluded)) ∧
    eval e (.ref .employeeOnly) = .f ∧ evalCriterion e critXB01 ≠ .exempt := by
  have h := (DEV02_employeeOnly_requires_org e).1 i
  refine ⟨?_,h,?_⟩
  · simp [eval, evalWith, evalBounded, evalStep, evalStep.evalAll, evalStep.evalAny,
      catalogPredEnv, catalogPredDef, PredId.maxRank, Expr.is, Expr.inMany, evalInSet,
      i, NonEmptyList.mem, and_t, show ∀ x, triAnd .f x = .f by intro x; rfl,
      show ∀ x, triOr .t x = .t by intro x; rfl]
  · change Decide.decide _ (eval e (.ref .employeeOnly)) _ _ ≠ .exempt
    rw [h, Ne, L3_exempt_iff]
    simp

theorem L17_nonOrg (e : Env)
    (s : e .S03 = some (.known .household) ∨ e .S03 = some (.known .indiv)) :
    ([critAN01,critAN02,critAN03,critAN04,critAN05,critAN06,critHT01,critHT02].map
      (evalCriterion e) = List.replicate 8 .na) ∧
    (e .N01 = some (.known .y) → evalCriterion e critAN07 = .review) ∧
    (e .H01 = some (.known .y) → evalCriterion e critHT03 = .review) := by
  have org : evalInSet e .S03 ⟨.org,[]⟩ = .f := by
    rcases s with h|h <;> simp [evalInSet,h,NonEmptyList.mem]
  have nonOrg : evalInSet e .S03 ⟨.household,[.indiv]⟩ = .t := by
    rcases s with h|h <;> simp [evalInSet,h,NonEmptyList.mem]
  simp [critAN01,critAN02,critAN03,critAN04,critAN05,critAN06,critHT01,critHT02,critAN07,critHT03,
    normAN01,normAN02,normAN03,normAN04,normAN05,normAN06,normHT01,normHT02,normAN07,normHT03,
    Criterion.ofPrimaryNorm, evalCriterion, evalCriterionWith, evalWith, evalBounded, evalStep,
    evalStep.evalAll, evalStep.evalAny, catalogPredEnv, catalogPredDef, PredId.maxRank,
    Expr.is, Expr.inMany, org, nonOrg, and_f, and_t, Tri.ofBool, L3_review_iff,
    L3_na_iff, List.replicate_succ, show ∀ x, triAnd .f x = .f by intro x; rfl,
    show ∀ x, triOr .t x = .t by intro x; rfl]
  exact ⟨(read_true ..).mpr, (read_true ..).mpr⟩

theorem L18_preBeta (e : Env) (h : e .S04 = some (.known .preBeta)) :
    (assess e Core.criteria allSanctionGuides).2 = [] ∧
    (eval e (.ref .personalAI) = .t → evalCriterion e critAI08 = .review) ∧
    (e .S03 = some (.known .org) → e .N01 = some (.known .y) →
     e .N07 = some (.known .y) → evalCriterion e critAN05 = .review) :=
  ⟨by unfold assess; dsimp only; apply L9_not_live; simp [h],fun p => L11_ai_review e p (.inl h),
   fun org n cfg => L13_log_review e org n cfg (.inl h)⟩

def preLaunch : List Criterion :=
  [critCN01,critCN02,critCN03,critCN04,critCN05,critCN06,critCN07,critCN08,critCN09,critCN10,
   critCL01,critCL02,critCL03,critCL04,critCL05,critCL06,critCL07,critAI01,critAI02,critXB01,
   critDL01,critDL02,critDL03,critDL04]

theorem L18_preserve (a b : Env) (h : ∀ q, q ∉ ([.S04,.A13,.A14,.N08] : List FactId) → a q = b q)
    (c : Criterion) (hc : c ∈ preLaunch) : evalCriterion a c = evalCriterion b c := by
  have dis : (preLaunch.all fun item => (criterionFacts item).all fun q =>
      ![FactId.S04,.A13,.A14,.N08].contains q) = true := by decide +kernel
  exact independent c _ (List.all_eq_true.mp dis c hc) a b h

/- Version 1.2 predates entity and stage. Unchanged clauses are shared.
   Only the comparison model uses the former expressions. -/
def v12Pred : PredId → Expr
  | .smallGroup => Expr.inMany .E01 .micro [.small]
  | .relief => .all [.ref .eligible, .any [Expr.is .E01 .micro, Expr.is .E05 .y]]
  | .employeeOnly => .all [.ref .cloud, Expr.is .X04 .y]
  | .anyFile => .any
    [.all [.ref .controller, .not (.ref .relief), Expr.inMany .E06 .old [.sent]],
     .all [.ref .xBorder, .not (.ref .employeeOnly), .not (.ref .otherException), Expr.inMany .X06 .old [.sent]]]
  | .enterpriseProvider => .ref .provider
  | .systemOrg => .ref .systemVN
  | .logPlan => .all [.ref .provider, Expr.is .N07 .y]
  | .aiYearDue => .all [.ref .personalAI, Expr.is .A13 .due]
  | p => catalogPredDef p

def v12Env : PredEnv := { catalogPredEnv with
  defOf := v12Pred
  hAcyclic := by intro p; cases p <;> decide }

def v12Rule (c : Criterion) : Criterion :=
  match c.id with
  | .HS02 | .HS04 => { c with review := .const false }
  | .AI08 => { c with review := Expr.inMany .A13 .first [.check], check := Expr.is .A14 .y }
  | .AN05 => { c with
      review := .all [Expr.is .N07 .y, Expr.is .N08 .early]
      check := .all [Expr.is .N07 .y, Expr.is .N08 .y] }
  | .HT03 => { c with scope := .all [.ref .systemVN,
      .any [Expr.is .H02 .other, .all [.ref .systemOperator, Expr.is .H04 .special]]] }
  | _ => c

def legacy := Core.criteria.filter (fun c => c.id != .AN07)

theorem L16_status (e : Env) (org : e .S03 = some (.known .org)) (live : e .S04 = some (.known .live))
    : legacy.map (fun c => (c.id, evalCriterion e c)) =
      legacy.map (fun c => (c.id, evalCriterionWith v12Env e (v12Rule c))) := by
  have ho : evalInSet e .S03 ⟨.org,[]⟩ = .t := by simp [evalInSet, org, NonEmptyList.mem]
  have hh : evalInSet e .S03 ⟨.household,[]⟩ = .f := by simp [evalInSet, org, NonEmptyList.mem]
  have hi : evalInSet e .S03 ⟨.indiv,[]⟩ = .f := by simp [evalInSet, org, NonEmptyList.mem]
  have hn : evalInSet e .S03 ⟨.household,[.indiv]⟩ = .f := by simp [evalInSet, org, NonEmptyList.mem]
  have hl : evalInSet e .S04 ⟨.live,[]⟩ = .t := by simp [evalInSet, live, NonEmptyList.mem]
  have hb : evalInSet e .S04 ⟨.preBeta,[]⟩ = .f := by simp [evalInSet, live, NonEmptyList.mem]
  have eq : legacy = [critSC01,critDL01,critDL02,critDL03,critDL04,critDL05,critDL06,critDL07,
    critCN01,critCN02,critCN03,critCN04,critCN05,critCN06,critCN07,critCN08,critCN09,critCN10,
    critHS01,critHS02,critHS03,critHS04,critHS05,critCL01,critCL02,critCL03,critCL04,critCL05,critCL06,critCL07,
    critAI01,critAI02,critAI08,critXB01,critAN01,critAN02,critAN03,critAN04,critAN05,critAN06,
    critHT01,critHT02,critHT03] := rfl
  rw [eq]
  simp only [List.map_cons, List.map_nil, critSC01, critDL01, critDL02, critDL03, critDL04, critDL05,
      critDL06, critDL07, critCN01, critCN02, critCN03, critCN04, critCN05, critCN06, critCN07, critCN08,
      critCN09, critCN10, critHS01, critHS02, critHS03, critHS04, critHS05, critCL01, critCL02, critCL03,
      critCL04, critCL05, critCL06, critCL07, critAI01, critAI02, critAI08, critXB01, critAN01, critAN02,
      critAN03, critAN04, critAN05, critAN06, critHT01, critHT02, critHT03, Criterion.ofPrimaryNorm,
      normSC01, normDL01, normDL02, normDL03, normDL04, normDL05, normDL06, normDL07, normCN01, normCN02,
      normCN03, normCN04, normCN05, normCN06, normCN07, normCN08, normCN09, normCN10, normHS01, normHS02,
      normHS03, normHS04, normHS05, normCL01, normCL02, normCL03, normCL04, normCL05, normCL06, normCL07,
      normAI01, normAI02, normAI08, normXB01Dossier, normAN01, normAN02, normAN03, normAN04, normAN05,
      normAN06, normHT01, normHT02, normHT03,
      v12Rule, evalCriterion, evalCriterionWith, evalWith, evalBounded, evalStep, evalStep.evalAll,
      evalStep.evalAny, v12Env, v12Pred, catalogPredEnv, catalogPredDef, PredId.maxRank,
      Expr.is,Expr.inMany,ho,hh,hi,hn,hl,hb,Tri.ofBool,triAnd_true_left,triOr_false_left,and_t,
      or_f,show triNot .f = .t from rfl]

theorem L16_an07 (e : Env) (org : e .S03 = some (.known .org)) :
    evalCriterion e critAN07 = .na := by
  simp [critAN07,normAN07,Criterion.ofPrimaryNorm,evalCriterion,evalCriterionWith,evalWith,
    evalBounded,evalStep,evalStep.evalAll,catalogPredEnv,catalogPredDef,PredId.maxRank,
    Expr.is,Expr.inMany,L3_na_iff,evalInSet,org,NonEmptyList.mem,and_f]

theorem L16_order_and_refs (e : Env) (org : e .S03 = some (.known .org))
    (live : e .S04 = some (.known .live)) :
    let old := legacy.map fun c => (c.id, evalCriterionWith v12Env e (v12Rule c))
    let current := assess e Core.criteria allSanctionGuides
    (current.1.2.2, current.2) =
      (computeFirstThree legacy (fun r => old.lookup r),
       computeSanctionRefs e allSanctionGuides (fun r => old.lookup r)) := by
  dsimp only [assess, summarize]
  rw [← L16_status e org live]
  have split : Core.criteria = legacy.take 40 ++ critAN07 :: legacy.drop 40 := rfl
  rw [split, List.map_append, List.map_cons, L16_an07 e org]
  rfl

/-! ## P1 AI & Full Profile Proofs (L6–L18 across `core` and `full`, plus L8 Projection & Z Gate) -/

theorem full_closed : Full.closed = true := by decide +kernel

theorem full_all_exprs_validArity :
    (PredId.all.all (fun p => (catalogPredDef p).validArity)) = true ∧
    (FactId.all.all (fun q => (questionWhen q).validArity)) = true ∧
    (ConflictId.all.all (fun c => (conflictWhen c).validArity)) = true ∧
    (Full.criteria.all (fun c =>
      c.scope.validArity && c.exempt.validArity && c.review.validArity && c.check.validArity)) = true := by
  decide +kernel

theorem AI_all_pins_covered :
    let allCovPairs := Law.AI.coverages.map (fun cov => (cov.ruleId, cov.pin))
    let ruleNormLinks := Law.AI.criteria.flatMap fun c => c.norms.map fun nid => (c.id, nid)
    (Law.AI.norms.all fun nm => ruleNormLinks.any fun (_, nid) => nid == nm.id) = true ∧
    (ruleNormLinks.all fun (rid, nid) =>
      match Law.AI.norms.find? (fun nm => nm.id == nid) with
      | some nm => nm.primaryPins.all (fun p => allCovPairs.contains (some rid, p))
      | none => false) = true := by
  decide +kernel

theorem L6_relief_full :
    (Full.questions.all fun q => !outsideRelief q || (exprFacts (questionWhen q)).all outsideRelief) = true ∧
    (Full.criteria.all fun c => [RuleId.HS02, .HS03, .HS04, .HS05].contains c.id ||
      (criterionFacts c).all (fun q => outsideRelief q && (q != .E02 || c.id == .HS01))) = true := by
  decide +kernel

theorem L6_unchanged_full (c : Criterion) (hc : c ∈ Full.criteria)
    (other : c.id ∉ ([.HS02, .HS03, .HS04, .HS05] : List RuleId))
    (a b : Env) (same : ∀ q, outsideRelief q = true → a q = b q) :
    evalCriterion a c = evalCriterion b c := by
  have h := List.all_eq_true.mp L6_relief_full.2 c hc
  simp only [Bool.or_eq_true, List.contains_iff_mem, List.all_eq_true, Bool.and_eq_true] at h
  exact L5_criterion_locality c a b (fun q hq => same q ((h.resolve_left other) q hq).1)

def fullNorms : List Norm := coreNorms ++ Law.AI.norms

theorem L7_pins_full (d : IsoDate) (hd : validDay d) :
    (∀ c ∈ Full.criteria, ∀ id ∈ c.norms, id ∈ fullNorms.map Norm.id) ∧
    (∀ n ∈ fullNorms, ∀ pin ∈ n.primaryPins, pin.source ∈ Full.sources ∧
      dateKey pin.effectiveFrom ≤ dateKey d ∧
      ∀ stop ∈ pin.effectiveUntil, dateKey d < dateKey stop) := by
  have links : (Full.criteria.all fun c => c.norms.all fun id =>
      (fullNorms.map Norm.id).contains id) = true := by decide +kernel
  have pins : (fullNorms.all fun n => n.primaryPins.all fun pin =>
      Full.sources.contains pin.source && dateKey pin.effectiveFrom ≤ dateKey startDate &&
      pin.effectiveUntil.all (fun stop => dateKey endDate ≤ dateKey stop)) = true := by decide +kernel
  simp only [List.all_eq_true, List.contains_iff_mem] at links
  simp only [List.all_eq_true, List.contains_iff_mem, Bool.and_eq_true,
    decide_eq_true_eq, Option.all_eq_true] at pins
  refine ⟨links, ?_⟩
  intro n hn p hp
  obtain ⟨⟨src, fromDate⟩, untilDate⟩ := pins n hn p hp
  exact ⟨src, Nat.le_trans fromDate hd.1, fun stop h =>
    Nat.lt_of_lt_of_le hd.2 (untilDate stop h)⟩

theorem L7_effective_full (d : IsoDate) (hd : validDay d) :
    (∀ s ∈ Full.sources, dateKey (infoOf s).effectiveDate ≤ dateKey d) ∧
    dateKey d < dateKey scheduleZ.cutoffDate ∧ scheduleZ.enableZ = false ∧
    (∀ c ∈ Full.criteria, ∀ cite ∈ c.cites, cite.source ∈ Full.criteriaSources) := by
  have h : (Full.sources.all fun s => dateKey (infoOf s).effectiveDate ≤ dateKey startDate) = true := by decide
  have h' : (Full.criteria.all fun c => c.cites.all fun cite => Full.criteriaSources.contains cite.source) = true := by
    decide +kernel
  simp only [List.all_eq_true, List.contains_iff_mem, decide_eq_true_eq] at h h'
  exact ⟨fun s hs => Nat.le_trans (h s hs) hd.1,
    Nat.lt_of_lt_of_le hd.2 (by decide), rfl, h'⟩

/-- Pending-source `Z` gate states matching SPEC §8 and `data/boundaries.json` (`B12–B17`). -/
inductive ZGateMode where
  | base
  | zActive
  | blockedPrematureZ
  | blockedZRequired
  | blockedZUnreconciled
  deriving DecidableEq, Repr

/-- Pure `Z` gate check: never auto-activates from the device clock (`today`);
    requires explicit `enableZ = true` and `reconciledZ = true` on or after `2027-07-01`. -/
def evalZGate (today : IsoDate) (enableZ reconciledZ : Bool) : ZGateMode :=
  if dateKey today < dateKey scheduleZ.cutoffDate then
    if enableZ then .blockedPrematureZ else .base
  else
    if !enableZ then .blockedZRequired
    else if !reconciledZ then .blockedZUnreconciled
    else .zActive

theorem L7_z_never_auto_activates (today : IsoDate) :
    evalZGate today scheduleZ.enableZ scheduleZ.reconciledZ ≠ .zActive ∧
    (dateKey today < dateKey scheduleZ.cutoffDate →
      evalZGate today scheduleZ.enableZ scheduleZ.reconciledZ = .base) ∧
    (dateKey scheduleZ.cutoffDate ≤ dateKey today →
      evalZGate today scheduleZ.enableZ scheduleZ.reconciledZ = .blockedZRequired) := by
  have hEn : scheduleZ.enableZ = false := rfl
  have hRec : scheduleZ.reconciledZ = false := rfl
  unfold evalZGate
  rw [hEn, hRec]
  by_cases hlt : dateKey today < dateKey scheduleZ.cutoffDate
  · simp [hlt]
  · have hge : dateKey scheduleZ.cutoffDate ≤ dateKey today := Nat.le_of_not_lt hlt
    simp [hlt, hge]

theorem L7_z_boundaries_B12_B17 :
    evalZGate { year := 2027, month := 6, day := 30 } false false = .base ∧
    evalZGate { year := 2027, month := 6, day := 30 } true true = .blockedPrematureZ ∧
    evalZGate { year := 2027, month := 7, day := 1 } false false = .blockedZRequired ∧
    evalZGate { year := 2027, month := 7, day := 1 } false true = .blockedZRequired ∧
    evalZGate { year := 2027, month := 7, day := 1 } true false = .blockedZUnreconciled ∧
    evalZGate { year := 2027, month := 7, day := 1 } true true = .zActive := by
  decide

theorem L7_z_isolated :
    .Z ∉ Core.sources ∧ .Z ∉ Full.sources ∧
    (∀ n ∈ fullNorms, ∀ pin ∈ n.primaryPins, pin.source ≠ .Z) ∧
    (∀ c ∈ Full.criteria, ∀ cite ∈ c.cites, cite.source ≠ .Z) ∧
    scheduleZ.effectiveDate = { year := 2027, month := 7, day := 1 } ∧
    scheduleZ.cutoffDate = { year := 2027, month := 7, day := 1 } ∧
    scheduleZ.checkpoints.length = 4 ∧
    (∀ r ∈ scheduleZ.impactedRules, r ∈ (Core.criteria.map (·.id)) ∧ r ∈ (Full.criteria.map (·.id))) := by
  have hSrc : (!Core.sources.contains .Z && !Full.sources.contains .Z) = true := by decide
  have hNorms : (fullNorms.all fun n => n.primaryPins.all fun pin => pin.source != .Z) = true := by decide +kernel
  have hCites : (Full.criteria.all fun c => c.cites.all fun cite => cite.source != .Z) = true := by decide +kernel
  have hImp : (scheduleZ.impactedRules.all fun r =>
      (Core.criteria.map (·.id)).contains r && (Full.criteria.map (·.id)).contains r) = true := by decide
  simp only [Bool.and_eq_true, Bool.not_eq_true', Bool.eq_false_iff] at hSrc
  simp only [List.all_eq_true, bne_iff_ne, ne_eq] at hNorms hCites
  simp only [List.all_eq_true, Bool.and_eq_true, List.contains_iff_mem] at hImp
  exact ⟨fun h => hSrc.1 (List.contains_iff_mem.mpr h), fun h => hSrc.2 (List.contains_iff_mem.mpr h),
    hNorms, hCites, rfl, rfl, rfl, hImp⟩

/-! ## L8: Full-to-Core Projection Theorem (Preserves All 44 Common Criteria) -/

def isCoreQuestion (q : FactId) : Bool := Core.questions.contains q

def isCoreRule (r : RuleId) : Bool := ![RuleId.AI03, .AI04, .AI05, .AI06, .AI07].contains r

def projectCoreEnv (env : Env) : Env :=
  fun q => if isCoreQuestion q then env q else none

theorem L8_core_criteria_eq_filter :
    Core.criteria = Full.criteria.filter (fun c => isCoreRule c.id) := rfl

theorem L8_core_questions_eq_filter :
    Core.questions = Full.questions.filter isCoreQuestion := by
  decide +kernel +kernel

theorem L8_core_criteria_count : Core.criteria.length = 44 ∧ Full.criteria.length = 49 := by
  decide

theorem L8_core_criterion_facts (c : Criterion) (hc : c ∈ Core.criteria) :
    ∀ q ∈ criterionFacts c, isCoreQuestion q = true := by
  have hClosed : (Core.criteria.all fun cr => (criterionFacts cr).all isCoreQuestion) = true := by
    decide +kernel
  exact List.all_eq_true.mp (List.all_eq_true.mp hClosed c hc)

theorem L8_core_questionWhen_facts (q : FactId) (hq : isCoreQuestion q = true) :
    ∀ dep ∈ exprFacts (questionWhen q), isCoreQuestion dep = true := by
  have hClosed : (Core.questions.all fun q' => (exprFacts (questionWhen q')).all isCoreQuestion) = true := by
    decide +kernel
  exact List.all_eq_true.mp (List.all_eq_true.mp hClosed q (List.contains_iff_mem.mp hq))

theorem L8_criterion_projection (c : Criterion) (hc : c ∈ Core.criteria)
    (envFull envCore : Env) (hAgree : ∀ q, isCoreQuestion q = true → envFull q = envCore q) :
    evalCriterion envFull c = evalCriterion envCore c :=
  L5_criterion_locality c envFull envCore (fun q hq => hAgree q (L8_core_criterion_facts c hc q hq))

private def normStep (raw : Env) (state : List FactId × Env) (q : FactId) : List FactId × Env :=
  if q == .S01 then state
  else if eval state.2 (questionWhen q) == .t then
    (q :: state.1, state.2.set q (raw q))
  else
    state

private theorem normalize_foldl_projection
    (qs : List FactId) (rawFull rawCore : Env)
    (hRaw : ∀ q, isCoreQuestion q = true → rawFull q = rawCore q)
    (visF visC : List FactId) (curF curC : Env)
    (hVis : visC = visF.filter isCoreQuestion)
    (hCur : ∀ q, isCoreQuestion q = true → curF q = curC q) :
    let resF := qs.foldl (normStep rawFull) (visF, curF)
    let resC := (qs.filter isCoreQuestion).foldl (normStep rawCore) (visC, curC)
    resC.1 = resF.1.filter isCoreQuestion ∧
    (∀ q, isCoreQuestion q = true → resF.2 q = resC.2 q) := by
  induction qs generalizing visF visC curF curC with
  | nil => exact ⟨hVis, hCur⟩
  | cons q qs' ih =>
    by_cases hCore : isCoreQuestion q = true
    · simp only [List.foldl_cons, List.filter_cons, hCore, ↓reduceIte]
      by_cases hS01 : q = .S01
      · subst hS01
        simp only [normStep, beq_self_eq_true, ↓reduceIte]
        exact ih visF visC curF curC hVis hCur
      · have hNotS01 : (q == .S01) = false := beq_false_of_ne hS01
        have hEvalEq : eval curF (questionWhen q) = eval curC (questionWhen q) :=
          L5_eval_locality (questionWhen q) curF curC
            (fun dep hdep => hCur dep (L8_core_questionWhen_facts q hCore dep hdep))
        simp only [normStep, hNotS01, Bool.false_eq_true, ↓reduceIte, hEvalEq]
        by_cases hWhen : eval curC (questionWhen q) = .t
        · simp only [hWhen, beq_self_eq_true, ↓reduceIte]
          apply ih (q :: visF) (q :: visC) (curF.set q (rawFull q)) (curC.set q (rawCore q))
          · simp [hCore, hVis]
          · intro q' hq'
            by_cases hqq' : q' = q
            · subst hqq'; simp [hRaw q' hq']
            · simp [hqq', hCur q' hq']
        · have hWhenFalse : (eval curC (questionWhen q) == .t) = false := beq_false_of_ne hWhen
          simp only [hWhenFalse, Bool.false_eq_true, ↓reduceIte]
          exact ih visF visC curF curC hVis hCur
    · have hNotCore : isCoreQuestion q = false := Bool.eq_false_iff.mpr hCore
      simp only [List.foldl_cons, List.filter_cons, hNotCore, Bool.false_eq_true, ↓reduceIte]
      have hNotS01 : (q == .S01) = false := by
        by_cases h : q = .S01
        · subst h; exact absurd (by decide : isCoreQuestion .S01 = true) hCore
        · exact beq_false_of_ne h
      simp only [normStep, hNotS01, Bool.false_eq_true, ↓reduceIte]
      split
      · apply ih (q :: visF) visC (curF.set q (rawFull q)) curC
        · simp [hNotCore, hVis]
        · intro q' hq'
          have hne : q' ≠ q := by intro h; subst h; rw [hq'] at hNotCore; cases hNotCore
          simp [hne, hCur q' hq']
      · exact ih visF visC curF curC hVis hCur

theorem L8_normalize_projection (rawFull rawCore : Env)
    (hAgree : ∀ q, isCoreQuestion q = true → rawFull q = rawCore q) :
    let (visFull, normFull) := normalize Full.questions rawFull
    let (visCore, normCore) := normalize Core.questions rawCore
    visCore = visFull.filter isCoreQuestion ∧
    (∀ q, isCoreQuestion q = true → normFull q = normCore q) := by
  have hS01 : isCoreQuestion .S01 = true := by decide
  have hS01Eq := hAgree .S01 hS01
  unfold normalize
  rw [← hS01Eq]
  cases h : rawFull .S01 with
  | some ch =>
    cases ch with
    | known v =>
      cases v with
      | y =>
        dsimp only
        rw [L8_core_questions_eq_filter]
        have hFold := normalize_foldl_projection Full.questions rawFull rawCore hAgree
          [.S01] [.S01] (Env.empty.set .S01 (some (.known .y))) (Env.empty.set .S01 (some (.known .y)))
          (by decide) (fun q _ => rfl)
        change ((Full.questions.filter isCoreQuestion).foldl (normStep rawCore)
            ([.S01], Env.empty.set .S01 (some (.known .y)))).1.reverse =
          (Full.questions.foldl (normStep rawFull)
            ([.S01], Env.empty.set .S01 (some (.known .y)))).1.reverse.filter isCoreQuestion ∧
          ∀ q, isCoreQuestion q = true →
            (Full.questions.foldl (normStep rawFull)
              ([.S01], Env.empty.set .S01 (some (.known .y)))).2 q =
            ((Full.questions.filter isCoreQuestion).foldl (normStep rawCore)
              ([.S01], Env.empty.set .S01 (some (.known .y)))).2 q
        rw [List.filter_reverse, hFold.1]
        exact ⟨rfl, hFold.2⟩
      | n =>
        refine ⟨by decide, fun q _ => ?_⟩
        by_cases hqS : q = .S01 <;> simp [hqS]
    | u =>
      refine ⟨by decide, fun q _ => ?_⟩
      by_cases hqS : q = .S01 <;> simp [hqS]
  | none =>
    refine ⟨by decide, fun q _ => ?_⟩
    by_cases hqS : q = .S01 <;> simp [hqS]

theorem L8_conflicts_projection (envFull envCore : Env)
    (hAgree : ∀ q, isCoreQuestion q = true → envFull q = envCore q) :
    detectConflicts envFull = detectConflicts envCore := by
  have hConf : (ConflictId.all.all fun cid => (exprFacts (conflictWhen cid)).all isCoreQuestion) = true := by
    decide +kernel
  have hEq : ∀ cid : ConflictId, eval envFull (conflictWhen cid) = eval envCore (conflictWhen cid) := by
    intro cid
    have hFacts := List.all_eq_true.mp (List.all_eq_true.mp hConf cid (by cases cid <;> decide))
    exact L5_eval_locality (conflictWhen cid) envFull envCore (fun q hq => hAgree q (hFacts q hq))
  simp [detectConflicts, ConflictId.all, hEq]

private theorem filter_map_isCoreRule (f : Criterion → Result) (cs : List Criterion) :
    (cs.map fun c => (c.id, f c)).filter (fun (r, _) => isCoreRule r) =
    (cs.filter fun c => isCoreRule c.id).map fun c => (c.id, f c) := by
  induction cs with
  | nil => rfl
  | cons c cs ih =>
    simp only [List.map_cons, List.filter_cons]
    by_cases h : isCoreRule c.id = true <;> simp [h, ih]

private theorem lookup_filter_isCoreRule (f : Criterion → Result) (r : RuleId)
    (hCore : isCoreRule r = true) (cs : List Criterion) :
    ((cs.map fun c => (c.id, f c)).filter (fun (rid, _) => isCoreRule rid)).lookup r =
    (cs.map fun c => (c.id, f c)).lookup r := by
  induction cs with
  | nil => rfl
  | cons hd tl ih =>
    simp only [List.map_cons, List.filter_cons]
    by_cases hHd : isCoreRule hd.id = true
    · simp only [hHd, ↓reduceIte, List.lookup_cons]
      by_cases hEq : r = hd.id
      · subst hEq; simp
      · have hNe : (r == hd.id) = false := beq_false_of_ne hEq
        simp [hNe, ih]
    · have hHdF : isCoreRule hd.id = false := Bool.eq_false_iff.mpr hHd
      have hNeq : r ≠ hd.id := by intro h; subst h; rw [hCore] at hHdF; cases hHdF
      have hNe : (r == hd.id) = false := beq_false_of_ne hNeq
      simp [hHdF, List.lookup_cons, hNe, ih]

private theorem filterMap_congr_left {α β : Type} {f g : α → Option β} :
    ∀ {xs : List α}, (∀ x ∈ xs, f x = g x) → xs.filterMap f = xs.filterMap g
  | [], _ => rfl
  | x :: xs, h => by
    simp only [List.filterMap_cons, h x (List.mem_cons_self ..)]
    cases g x with
    | none => exact filterMap_congr_left (fun y hy => h y (List.mem_cons_of_mem _ hy))
    | some b =>
      dsimp only
      congr 1
      exact filterMap_congr_left (fun y hy => h y (List.mem_cons_of_mem _ hy))

private theorem L8_eval_projection_aux (normFull normCore : Env)
    (hNorm : ∀ q, isCoreQuestion q = true → normFull q = normCore q) :
    detectConflicts normFull = detectConflicts normCore ∧
    (∀ c ∈ Core.criteria, evalCriterion normFull c = evalCriterion normCore c) ∧
    (assess normFull Full.criteria allSanctionGuides).1.1.filter (fun (r, _) => isCoreRule r) =
      (assess normCore Core.criteria allSanctionGuides).1.1 ∧
    (assess normFull Full.criteria allSanctionGuides).2 =
      (assess normCore Core.criteria allSanctionGuides).2 := by
  have hCrit : ∀ c ∈ Core.criteria, evalCriterion normFull c = evalCriterion normCore c :=
    fun c hc => L8_criterion_projection c hc normFull normCore hNorm
  have hFilterMap :
      (Full.criteria.map fun c => (c.id, evalCriterion normFull c)).filter (fun (r, _) => isCoreRule r) =
      Core.criteria.map fun c => (c.id, evalCriterion normCore c) := by
    rw [filter_map_isCoreRule, ← L8_core_criteria_eq_filter]
    apply List.map_congr_left
    intro c hc
    rw [hCrit c hc]
  have hLookup : ∀ r, [RuleId.CN05, .CN06, .HS02, .XB01, .DL01].contains r = true →
      (Full.criteria.map fun c => (c.id, evalCriterion normFull c)).lookup r =
      (Core.criteria.map fun c => (c.id, evalCriterion normCore c)).lookup r := by
    intro r hr
    have hCoreRule : isCoreRule r = true := by revert hr; cases r <;> decide
    rw [← lookup_filter_isCoreRule (evalCriterion normFull) r hCoreRule Full.criteria, hFilterMap]
  have hSanc :
      computeSanctionRefs normFull allSanctionGuides
        (fun id => (Full.criteria.map fun c => (c.id, evalCriterion normFull c)).lookup id) =
      computeSanctionRefs normCore allSanctionGuides
        (fun id => (Core.criteria.map fun c => (c.id, evalCriterion normCore c)).lookup id) := by
    have hS04 : normFull .S04 = normCore .S04 := hNorm .S04 (by decide)
    unfold computeSanctionRefs
    rw [hS04]
    apply filterMap_congr_left
    intro g hg
    have hAll : (allSanctionGuides.all fun g' => [RuleId.CN05, .CN06, .HS02, .XB01, .DL01].contains g'.rule) = true := by
      decide
    have hLk := hLookup g.rule (List.all_eq_true.mp hAll g hg)
    dsimp only
    simp only [hLk]
  exact ⟨L8_conflicts_projection normFull normCore hNorm, hCrit, hFilterMap, hSanc⟩

/-- L8 (Main Projection Theorem): For any raw input `rawFull` and any `rawCore` agreeing
    on the 66 `core` questions (in particular `projectCoreEnv rawFull`), `full -> core`
    preserves `normalize` visibility & answers on all 66 `core` questions, conflict detection,
    the status of all 44 common criteria, and `sanctionRefs` identically.
    (`counts` and `firstThree` are separated because `full` adds 5 AI criteria `AI03–AI07`.) -/
theorem L8_full_to_core_projection (rawFull rawCore : Env)
    (hAgree : ∀ q, isCoreQuestion q = true → rawFull q = rawCore q) :
    let normFull := (normalize Full.questions rawFull).2
    let normCore := (normalize Core.questions rawCore).2
    detectConflicts normFull = detectConflicts normCore ∧
    (∀ c ∈ Core.criteria, evalCriterion normFull c = evalCriterion normCore c) ∧
    (assess normFull Full.criteria allSanctionGuides).1.1.filter (fun (r, _) => isCoreRule r) =
      (assess normCore Core.criteria allSanctionGuides).1.1 ∧
    (assess normFull Full.criteria allSanctionGuides).2 =
      (assess normCore Core.criteria allSanctionGuides).2 :=
  L8_eval_projection_aux (normalize Full.questions rawFull).2 (normalize Core.questions rawCore).2
    (L8_normalize_projection rawFull rawCore hAgree).2

theorem L8_projectCoreEnv (rawFull : Env) :
    let normFull := (normalize Full.questions rawFull).2
    let normCore := (normalize Core.questions (projectCoreEnv rawFull)).2
    (∀ c ∈ Core.criteria, evalCriterion normFull c = evalCriterion normCore c) ∧
    (assess normFull Full.criteria allSanctionGuides).1.1.filter (fun (r, _) => isCoreRule r) =
      (assess normCore Core.criteria allSanctionGuides).1.1 ∧
    (assess normFull Full.criteria allSanctionGuides).2 =
      (assess normCore Core.criteria allSanctionGuides).2 := by
  have h := L8_full_to_core_projection rawFull (projectCoreEnv rawFull) (fun q hq => by
    simp [projectCoreEnv, hq])
  exact ⟨h.2.1, h.2.2.1, h.2.2.2⟩

/-! ## L9–L18 Completion Across Full & AI P1 Rules -/

theorem L9_detach_full (env : Env) (gs : List SanctionGuide) :
    (assess env Full.criteria gs).1 = (assess env Full.criteria []).1 := rfl

private theorem evalCriterion_def (env : Env) (c : Criterion) :
    evalCriterion env c =
      Decide.decide (eval env c.scope) (eval env c.exempt) (eval env c.review) (eval env c.check) :=
  rfl

theorem L10_ai_review_only_safe (env : Env) :
    evalCriterion env critAI06 ≠ .ok ∧ evalCriterion env critAI06 ≠ .gap ∧
    evalCriterion env critAI07 ≠ .ok ∧ evalCriterion env critAI07 ≠ .gap := by
  have h6 : eval env critAI06.review = .t ∧ eval env critAI06.check = .f := ⟨rfl, rfl⟩
  have h7 : eval env critAI07.review = .t ∧ eval env critAI07.check = .f := ⟨rfl, rfl⟩
  rw [evalCriterion_def env critAI06, evalCriterion_def env critAI07, h6.1, h6.2, h7.1, h7.2]
  exact ⟨(L3_review_only_never_ok_or_gap _ _).1, (L3_review_only_never_ok_or_gap _ _).2,
         (L3_review_only_never_ok_or_gap _ _).1, (L3_review_only_never_ok_or_gap _ _).2⟩

theorem L10_ai_transition_triggers_review (env : Env)
    (hRole : eval env (.ref .aiRegulatedRole) = .t)
    (hTrans : env .A06 = some (.known .old) ∨ env .A09 = some (.known .match) ∨ env .A09 = some (.known .exclusion)) :
    eval env (.ref .aiTransition) = .t ∧
    evalCriterion env critAI07 = .review ∧
    (eval env (.ref .aiVendor) = .t → evalCriterion env critAI03 = .review) ∧
    (eval env (.ref .aiNotify) = .t → evalCriterion env critAI04 = .review) := by
  have hT : eval env (.ref .aiTransition) = .t := by
    have hUnf : eval env (.ref .aiTransition) =
        triAnd (eval env (.ref .aiRegulatedRole))
          (triOr (evalInSet env .A06 ⟨.old, []⟩)
            (triAnd (eval env (.ref .aiRegulatedRole)) (evalInSet env .A09 ⟨.match, [.exclusion]⟩))) := by
      simp [eval, evalWith, evalBounded, evalStep, evalStep.evalAll, evalStep.evalAny,
        catalogPredEnv, catalogPredDef, PredId.maxRank, Expr.is, Expr.inMany,
        triAnd_true_left, triOr_false_left]
    rw [hUnf, hRole, triAnd_true_left]
    rcases hTrans with h6 | h9 | h9
    · have hA6 : evalInSet env .A06 ⟨.old, []⟩ = .t := by simp [evalInSet, h6, NonEmptyList.mem]
      rw [hA6]; rfl
    · have hA9 : evalInSet env .A09 ⟨.match, [.exclusion]⟩ = .t := by simp [evalInSet, h9, NonEmptyList.mem]
      rw [hA9, triAnd_true_left]
      cases evalInSet env .A06 ⟨.old, []⟩ <;> rfl
    · have hA9 : evalInSet env .A09 ⟨.match, [.exclusion]⟩ = .t := by simp [evalInSet, h9, NonEmptyList.mem]
      rw [hA9, triAnd_true_left]
      cases evalInSet env .A06 ⟨.old, []⟩ <;> rfl
  refine ⟨hT, ?_, ?_, ?_⟩
  · rw [evalCriterion_def]
    change Decide.decide (eval env (.ref .aiTransition)) .f .t .f = .review
    rw [hT]; rfl
  · intro hv
    rw [evalCriterion_def]
    change Decide.decide (eval env (.ref .aiVendor)) .f (eval env (.ref .aiTransition)) _ = .review
    rw [hv, hT, L3_review_iff]; exact ⟨rfl, rfl, rfl⟩
  · intro hn
    have hRev4 : eval env critAI04.review =
        triOr (eval env (.ref .aiTransition)) (evalInSet env .A08 ⟨.high, []⟩) := by
      simp only [critAI04, normAI04, Criterion.ofPrimaryNorm, eval, evalWith, evalBounded,
        evalStep, evalStep.evalAny, Expr.is, triOr_false_left]
    rw [evalCriterion_def]
    have hScope4 : eval env critAI04.scope = eval env (.ref .aiNotify) := rfl
    have hEx4 : eval env critAI04.exempt = .f := rfl
    rw [hScope4, hEx4, hRev4, hn, hT, L3_review_iff]
    exact ⟨rfl, rfl, by cases evalInSet env .A08 ⟨.high, []⟩ <;> rfl⟩

theorem L15_guidance_full {α : Type} (env : Env) (guidance empty : α) :
    (assess env Full.criteria allSanctionGuides, guidance).1 =
    (assess env Full.criteria allSanctionGuides, empty).1 := rfl

def legacyFull : List Criterion := Full.criteria.filter (fun c => c.id != .AN07)

private def onlyPreds (keep : PredId → Bool) : Expr → Bool
  | .const _ => true
  | .inSet _ _ => true
  | .ref p => keep p
  | .not e => onlyPreds keep e
  | .all es => onlyPredsList keep es
  | .any es => onlyPredsList keep es
where
  onlyPredsList (keep : PredId → Bool) : List Expr → Bool
    | [] => true
    | e :: es => onlyPreds keep e && onlyPredsList keep es

private theorem evalStep_congr_pred (f g : PredId → Tri) (keep : PredId → Bool) (env : Env)
    (hAgree : ∀ p, keep p = true → f p = g p) :
    ∀ e, onlyPreds keep e = true → evalStep f env e = evalStep g env e := by
  intro e he
  induction e using Expr.ind with
  | hConst _ => rfl
  | hInSet _ _ => rfl
  | hRef p => exact hAgree p he
  | hNot e ih => simp only [evalStep]; rw [ih he]
  | hAll es ih =>
    simp only [evalStep]
    have hList : ∀ (xs : List Expr) (acc : Tri),
        (∀ x ∈ xs, onlyPreds keep x = true → evalStep f env x = evalStep g env x) →
        onlyPreds.onlyPredsList keep xs = true →
        evalStep.evalAll f env xs acc = evalStep.evalAll g env xs acc := by
      intro xs
      induction xs with
      | nil => intro acc _ _; rfl
      | cons x xs' ihxs =>
        intro acc hIH hO
        simp only [onlyPreds.onlyPredsList, Bool.and_eq_true] at hO
        simp only [evalStep.evalAll, hIH x (List.mem_cons_self ..) hO.1]
        exact ihxs _ (fun y hy => hIH y (List.mem_cons_of_mem _ hy)) hO.2
    exact hList es .t ih he
  | hAny es ih =>
    simp only [evalStep]
    have hList : ∀ (xs : List Expr) (acc : Tri),
        (∀ x ∈ xs, onlyPreds keep x = true → evalStep f env x = evalStep g env x) →
        onlyPreds.onlyPredsList keep xs = true →
        evalStep.evalAny f env xs acc = evalStep.evalAny g env xs acc := by
      intro xs
      induction xs with
      | nil => intro acc _ _; rfl
      | cons x xs' ihxs =>
        intro acc hIH hO
        simp only [onlyPreds.onlyPredsList, Bool.and_eq_true] at hO
        simp only [evalStep.evalAny, hIH x (List.mem_cons_self ..) hO.1]
        exact ihxs _ (fun y hy => hIH y (List.mem_cons_of_mem _ hy)) hO.2
    exact hList es .f ih he

private theorem evalBounded_congr_pred (p₁ p₂ : PredEnv) (keep : PredId → Bool) (env : Env)
    (hDef : ∀ p, keep p = true → p₁.defOf p = p₂.defOf p ∧ onlyPreds keep (p₁.defOf p) = true) :
    ∀ bound e, onlyPreds keep e = true → evalBounded p₁ env bound e = evalBounded p₂ env bound e := by
  intro bound
  induction bound with
  | zero => intro e he; rfl
  | succ k ih =>
    intro e he
    simp only [evalBounded]
    apply evalStep_congr_pred _ _ keep env ?_ e he
    intro p hp
    have ⟨hEq, hKeep⟩ := hDef p hp
    rw [← hEq]
    exact ih (p₁.defOf p) hKeep

private def isAiP1Pred : PredId → Bool
  | .aiVendor | .aiDeployer | .aiRegulatedRole | .aiListSignal
  | .aiTransition | .aiClassified | .aiNotify => true
  | _ => false

theorem L16_status_full (e : Env) (org : e .S03 = some (.known .org)) (live : e .S04 = some (.known .live)) :
    legacyFull.map (fun c => (c.id, evalCriterion e c)) =
    legacyFull.map (fun c => (c.id, evalCriterionWith v12Env e (v12Rule c))) := by
  have hSplit : legacyFull = legacy.take 33 ++ Law.AI.criteria ++ legacy.drop 33 := rfl
  have hLeg : legacy = legacy.take 33 ++ legacy.drop 33 := rfl
  have hCoreEq := L16_status e org live
  rw [hLeg, List.map_append, List.map_append] at hCoreEq
  have hLen : ((legacy.take 33).map (fun c => (c.id, evalCriterion e c))).length =
      ((legacy.take 33).map (fun c => (c.id, evalCriterionWith v12Env e (v12Rule c)))).length := by simp
  have hTake : (legacy.take 33).map (fun c => (c.id, evalCriterion e c)) =
      (legacy.take 33).map (fun c => (c.id, evalCriterionWith v12Env e (v12Rule c))) :=
    (List.append_inj hCoreEq hLen).1
  have hDrop : (legacy.drop 33).map (fun c => (c.id, evalCriterion e c)) =
      (legacy.drop 33).map (fun c => (c.id, evalCriterionWith v12Env e (v12Rule c))) :=
    (List.append_inj hCoreEq hLen).2
  have hPredKeep : (PredId.all.all fun p =>
      !isAiP1Pred p || (v12Pred p == catalogPredDef p && onlyPreds isAiP1Pred (catalogPredDef p))) = true := by
    decide
  have hRuleKeep : (Law.AI.criteria.all fun c =>
      onlyPreds isAiP1Pred c.scope && onlyPreds isAiP1Pred c.exempt &&
      onlyPreds isAiP1Pred c.review && onlyPreds isAiP1Pred c.check) = true := by
    decide
  have hEvalCongr : ∀ expr, onlyPreds isAiP1Pred expr = true →
      evalWith catalogPredEnv e expr = evalWith v12Env e expr := by
    intro expr hexpr
    apply evalBounded_congr_pred catalogPredEnv v12Env isAiP1Pred e ?_ _ expr hexpr
    intro p hp
    have hP := List.all_eq_true.mp hPredKeep p (by cases p <;> decide)
    simp only [Bool.or_eq_true, Bool.not_eq_true', Bool.and_eq_true, beq_iff_eq] at hP
    rcases hP with hF | ⟨hEq, hO⟩
    · rw [hp] at hF; cases hF
    · exact ⟨hEq.symm, hO⟩
  have hAI : Law.AI.criteria.map (fun c => (c.id, evalCriterion e c)) =
      Law.AI.criteria.map (fun c => (c.id, evalCriterionWith v12Env e (v12Rule c))) := by
    apply List.map_congr_left
    intro c hc
    have hV12 : v12Rule c = c := by
      simp only [Law.AI.criteria, List.mem_cons, List.not_mem_nil, or_false] at hc
      rcases hc with rfl | rfl | rfl | rfl | rfl <;> rfl
    rw [hV12]
    have hK := List.all_eq_true.mp hRuleKeep c hc
    simp only [Bool.and_eq_true] at hK
    unfold evalCriterion evalCriterionWith
    rw [hEvalCongr c.scope hK.1.1.1, hEvalCongr c.exempt hK.1.1.2,
        hEvalCongr c.review hK.1.2, hEvalCongr c.check hK.2]
  rw [hSplit, List.map_append, List.map_append, hTake, hAI, hDrop]
  simp [List.map_append]

theorem L16_order_and_refs_full (e : Env) (org : e .S03 = some (.known .org))
    (live : e .S04 = some (.known .live)) :
    let old := legacyFull.map fun c => (c.id, evalCriterionWith v12Env e (v12Rule c))
    let current := assess e Full.criteria allSanctionGuides
    (current.1.2.2, current.2) =
      (computeFirstThree legacyFull (fun r => old.lookup r),
       computeSanctionRefs e allSanctionGuides (fun r => old.lookup r)) := by
  dsimp only [assess, summarize]
  rw [← L16_status_full e org live]
  have split : Full.criteria = legacyFull.take 45 ++ critAN07 :: legacyFull.drop 45 := rfl
  rw [split, List.map_append, List.map_cons, L16_an07 e org]
  rfl

theorem L17_ai_subject_uniform (a b : Env) (h : ∀ q, q ≠ .S03 → a q = b q)
    (c : Criterion) (hc : c ∈ Law.AI.criteria) :
    evalCriterion a c = evalCriterion b c := by
  have dis : (Law.AI.criteria.all fun cr => (criterionFacts cr).all fun q => q != .S03) = true := by
    decide +kernel
  exact independent c [.S03] (by
    simp only [List.all_eq_true, bne_iff_ne, ne_eq] at dis ⊢
    intro q hq
    simp [dis c hc q hq]) a b (fun q hq => h q (by simpa using hq))

theorem L18_preBeta_full (e : Env) (h : e .S04 = some (.known .preBeta)) :
    (assess e Full.criteria allSanctionGuides).2 = [] ∧
    (eval e (.ref .personalAI) = .t → evalCriterion e critAI08 = .review) ∧
    (e .S03 = some (.known .org) → e .N01 = some (.known .y) →
     e .N07 = some (.known .y) → evalCriterion e critAN05 = .review) :=
  ⟨by unfold assess; dsimp only; apply L9_not_live; simp [h], fun p => L11_ai_review e p (.inl h),
   fun org n cfg => L13_log_review e org n cfg (.inl h)⟩

def preLaunchFull : List Criterion :=
  preLaunch ++ [critAI03, critAI04]

theorem L18_preserve_full (a b : Env)
    (h : ∀ q, q ∉ ([.S04, .A13, .A14, .N08] : List FactId) → a q = b q)
    (c : Criterion) (hc : c ∈ preLaunchFull) : evalCriterion a c = evalCriterion b c := by
  have dis : (preLaunchFull.all fun item => (criterionFacts item).all fun q =>
      ![FactId.S04, .A13, .A14, .N08].contains q) = true := by decide +kernel
  exact independent c _ (List.all_eq_true.mp dis c hc) a b h

end Policy.Proofs
