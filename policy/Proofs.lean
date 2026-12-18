/-
  Machine-checked properties L1–L19 of the core (P0) and full (P0 + P1 AI) models.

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

private theorem evalWith_eq_evalStep (preds : PredEnv) (env : Env) (e : Expr) :
    evalWith preds env e = evalStep (fun p => evalWith preds env (.ref p)) env e := by
  have hL : evalWith preds env e =
      evalStep (fun p => evalBounded preds env preds.maxRank (preds.defOf p)) env e := rfl
  have hFun : (fun p => evalBounded preds env preds.maxRank (preds.defOf p)) =
      (fun p => evalWith preds env (.ref p)) := by
    funext p
    exact evalWith_ref_eq preds env p preds.maxRank (preds.hRankBound p)
  rw [hL, hFun]

private theorem eval_ref_unfold (preds : PredEnv) (env : Env) (p : PredId) :
    evalWith preds env (.ref p) =
      evalStep (fun q => evalWith preds env (.ref q)) env (preds.defOf p) := by
  have h1 : evalWith preds env (.ref p) = evalWith preds env (preds.defOf p) := by
    rw [← evalWith_ref_eq preds env p preds.maxRank (preds.hRankBound p)]
    unfold evalWith
    exact evalBounded_irrel preds env preds.maxRank (preds.maxRank + 1) (preds.defOf p)
      (refsBelow_mono preds.rank (preds.hRankBound p) (preds.defOf p) (preds.hAcyclic p))
      (Nat.le_succ _)
  rw [h1, evalWith_eq_evalStep]

/-- DEV02 cross-domain check: `employeeOnly` exemption is strictly `F` for `HOUSEHOLD` and `INDIV`,
    and can only be `T` when `S03 = ORG`. -/
theorem DEV02_employeeOnly_requires_org (env : Env) :
    (env .S03 = some (.known .household) → eval env (.ref .employeeOnly) = .f) ∧
    (env .S03 = some (.known .indiv) → eval env (.ref .employeeOnly) = .f) ∧
    (eval env (.ref .employeeOnly) = .t → env .S03 = some (.known .org)) := by
  have hPers : eval env (.ref .personal) = evalInSet env .P01 ⟨.y, []⟩ := by
    change evalInSet env .P01 ⟨.y, []⟩ = evalInSet env .P01 ⟨.y, []⟩
    rfl
  have hIsOrg : eval env (.ref .isOrg) = evalInSet env .S03 ⟨.org, []⟩ := by
    change evalInSet env .S03 ⟨.org, []⟩ = evalInSet env .S03 ⟨.org, []⟩
    rfl
  have hCloud : eval env (.ref .cloud) =
      triAnd (evalInSet env .P01 ⟨.y, []⟩) (evalInSet env .C01 ⟨.y, []⟩) := by
    unfold eval; rw [eval_ref_unfold]
    simp only [catalogPredEnv, catalogPredDef, evalStep, evalStep.evalAll, Expr.is, triAnd_true_left]
    exact congrArg (triAnd · _) hPers
  have hUnfold : eval env (.ref .employeeOnly) =
      triAnd (triAnd (triAnd (triAnd (evalInSet env .P01 ⟨.y, []⟩) (evalInSet env .C01 ⟨.y, []⟩))
                             (evalInSet env .S03 ⟨.org, []⟩))
                     (evalInSet env .A01 ⟨.n, []⟩))
             (evalInSet env .X04 ⟨.y, []⟩) := by
    unfold eval; rw [eval_ref_unfold]
    simp only [catalogPredEnv, catalogPredDef, evalStep, evalStep.evalAll, Expr.is, triAnd_true_left]
    change triAnd (triAnd (triAnd (eval env (.ref .cloud)) (eval env (.ref .isOrg)))
                          (evalInSet env .A01 ⟨.n, []⟩))
                  (evalInSet env .X04 ⟨.y, []⟩) = _
    rw [hCloud, hIsOrg]
  have hAndF : ∀ y, triAnd .f y = .f := fun y => by cases y <;> rfl
  refine ⟨?_, ?_, ?_⟩
  · intro hS03
    rw [hUnfold]
    have hS : evalInSet env .S03 ⟨.org, []⟩ = .f := by
      simp [evalInSet, hS03, NonEmptyList.mem]
    rw [hS]
    have hLeft : triAnd (triAnd (evalInSet env .P01 ⟨.y, []⟩) (evalInSet env .C01 ⟨.y, []⟩)) .f = .f := by
      generalize evalInSet env .P01 ⟨.y, []⟩ = p
      generalize evalInSet env .C01 ⟨.y, []⟩ = c
      cases p <;> cases c <;> rfl
    rw [hLeft, hAndF, hAndF]
  · intro hS03
    rw [hUnfold]
    have hS : evalInSet env .S03 ⟨.org, []⟩ = .f := by
      simp [evalInSet, hS03, NonEmptyList.mem]
    rw [hS]
    have hLeft : triAnd (triAnd (evalInSet env .P01 ⟨.y, []⟩) (evalInSet env .C01 ⟨.y, []⟩)) .f = .f := by
      generalize evalInSet env .P01 ⟨.y, []⟩ = p
      generalize evalInSet env .C01 ⟨.y, []⟩ = c
      cases p <;> cases c <;> rfl
    rw [hLeft, hAndF, hAndF]
  · intro hT
    rw [hUnfold] at hT
    have hSplit : ∀ u v, triAnd u v = .t → u = .t ∧ v = .t := fun u v => by
      cases u <;> cases v <;> decide
    have hS : evalInSet env .S03 ⟨.org, []⟩ = .t :=
      ((hSplit _ _ ((hSplit _ _ ((hSplit _ _ hT).1)).1)).2)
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
  have hSpec : eval env (.ref .specialData) = evalInSet env .D02 ⟨.core, [.important]⟩ := by
    change evalInSet env .D02 ⟨.core, [.important]⟩ = evalInSet env .D02 ⟨.core, [.important]⟩
    rfl
  have hPers : eval env (.ref .personal) = evalInSet env .P01 ⟨.y, []⟩ := by
    change evalInSet env .P01 ⟨.y, []⟩ = evalInSet env .P01 ⟨.y, []⟩
    rfl
  have hScope6 : eval env critDL06.scope =
      triAnd (triAnd (evalInSet env .D02 ⟨.core, [.important]⟩) (evalInSet env .D06 ⟨.y, []⟩))
             (evalInSet env .P01 ⟨.n, []⟩) := by
    unfold eval; rw [evalWith_eq_evalStep]
    simp only [critDL06, Criterion.ofPrimaryNorm, normDL06, evalStep, evalStep.evalAll,
          Expr.is, triAnd_true_left]
    change triAnd (triAnd (eval env (.ref .specialData)) (evalInSet env .D06 ⟨.y, []⟩))
                  (evalInSet env .P01 ⟨.n, []⟩) = _
    rw [hSpec]
  have hScope7 : eval env critDL07.scope =
      triAnd (triAnd (evalInSet env .D02 ⟨.core, [.important]⟩) (evalInSet env .P01 ⟨.y, []⟩))
             (triOr (triOr (evalInSet env .X01 ⟨.abroad, []⟩) (evalInSet env .X03 ⟨.y, []⟩))
                    (evalInSet env .D06 ⟨.y, []⟩)) := by
    unfold eval; rw [evalWith_eq_evalStep]
    simp only [critDL07, Criterion.ofPrimaryNorm, normDL07, evalStep, evalStep.evalAll,
          evalStep.evalAny, Expr.is, triAnd_true_left, triOr_false_left]
    change triAnd (triAnd (eval env (.ref .specialData)) (eval env (.ref .personal))) _ = _
    rw [hSpec, hPers]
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
    generalize triOr (triOr (evalInSet env .X01 ⟨.abroad, []⟩) (evalInSet env .X03 ⟨.y, []⟩))
      (evalInSet env .D06 ⟨.y, []⟩) = xb
    cases d2 <;> cases xb <;> rfl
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
      generalize evalInSet env .P01 ⟨.y, []⟩ = p at h7 ⊢
      generalize triOr (triOr (evalInSet env .X01 ⟨.abroad, []⟩) (evalInSet env .X03 ⟨.y, []⟩))
        (evalInSet env .D06 ⟨.y, []⟩) = xb at h7
      cases d2 <;> cases p <;> cases xb <;> first | rfl | simp [triAnd] at h7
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

/-- Every expression in the 47 predicates, 74 question `when`/`skipWhen`/`disallowWhen`, and 9 DEV02 criteria
    satisfies the `catalog.schema.json` arity constraint (`all`/`any` ≥ 2 operands). -/
theorem DEV02_all_exprs_validArity :
    (PredId.all.all (fun p => (catalogPredDef p).validArity)) = true ∧
    (FactId.all.all (fun q => (questionWhen q).validArity)) = true ∧
    (FactId.all.all (fun q => match questionSkipWhen q with | none => true | some s => s.validArity)) = true ∧
    (FactId.all.all (fun q => (Choice.all q).all fun c =>
      match optionDisallowWhen q c with | none => true | some e => e.validArity)) = true ∧
    ((Law.Data.criteria ++ Law.Personal.criteria ++ Law.Cyber.criteria).all (fun c =>
      c.scope.validArity && c.exempt.validArity && c.review.validArity && c.check.validArity)) = true := by
  decide +kernel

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
  have hPre : eval e (.ref .preBeta) = evalInSet e .S04 ⟨.preBeta, []⟩ := by
    change evalInSet e .S04 ⟨.preBeta, []⟩ = evalInSet e .S04 ⟨.preBeta, []⟩
    rfl
  have hLive : eval e (.ref .liveStage) = evalInSet e .S04 ⟨.live, []⟩ := by
    change evalInSet e .S04 ⟨.live, []⟩ = evalInSet e .S04 ⟨.live, []⟩
    rfl
  have hRev : eval e critAI08.review =
      triOr (evalInSet e .S04 ⟨.preBeta,[]⟩) (evalInSet e .A13 ⟨.first,[.check]⟩) := by
    unfold eval; rw [evalWith_eq_evalStep]
    simp only [critAI08, normAI08, Criterion.ofPrimaryNorm, evalStep, evalStep.evalAny, Expr.inMany, triOr_false_left]
    exact congrArg (triOr · _) hPre
  have hChk : eval e critAI08.check =
      triAnd (evalInSet e .S04 ⟨.live,[]⟩) (evalInSet e .A14 ⟨.y,[]⟩) := by
    unfold eval; rw [evalWith_eq_evalStep]
    simp only [critAI08, normAI08, Criterion.ofPrimaryNorm, evalStep, evalStep.evalAll, Expr.is, triAnd_true_left]
    exact congrArg (triAnd · _) hLive
  unfold evalCriterion evalCriterionWith
  change Decide.decide (eval e critAI08.scope) (eval e critAI08.exempt) (eval e critAI08.review) (eval e critAI08.check) = _
  have hEx : eval e critAI08.exempt = .f := rfl
  rw [hEx, hRev, hChk]
  rfl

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
  have hProv : eval e (.ref .provider) = evalInSet e .N01 ⟨.y, []⟩ := by
    change evalInSet e .N01 ⟨.y, []⟩ = evalInSet e .N01 ⟨.y, []⟩
    rfl
  have hOrg : eval e (.ref .isOrg) = evalInSet e .S03 ⟨.org, []⟩ := by
    change evalInSet e .S03 ⟨.org, []⟩ = evalInSet e .S03 ⟨.org, []⟩
    rfl
  have hPre : eval e (.ref .preBeta) = evalInSet e .S04 ⟨.preBeta, []⟩ := by
    change evalInSet e .S04 ⟨.preBeta, []⟩ = evalInSet e .S04 ⟨.preBeta, []⟩
    rfl
  have hLive : eval e (.ref .liveStage) = evalInSet e .S04 ⟨.live, []⟩ := by
    change evalInSet e .S04 ⟨.live, []⟩ = evalInSet e .S04 ⟨.live, []⟩
    rfl
  have hScope : eval e critAN05.scope =
      triAnd (evalInSet e .N01 ⟨.y,[]⟩) (evalInSet e .S03 ⟨.org,[]⟩) := by
    change eval e (.ref .enterpriseProvider) = _
    unfold eval; rw [eval_ref_unfold]
    simp only [catalogPredEnv, catalogPredDef, evalStep, evalStep.evalAll, triAnd_true_left]
    change triAnd (eval e (.ref .provider)) (eval e (.ref .isOrg)) = _
    rw [hProv, hOrg]
  have hRev : eval e critAN05.review =
      triAnd (evalInSet e .N07 ⟨.y,[]⟩)
        (triOr (evalInSet e .S04 ⟨.preBeta,[]⟩) (evalInSet e .N08 ⟨.early,[]⟩)) := by
    unfold eval; rw [evalWith_eq_evalStep]
    simp only [critAN05, normAN05, Criterion.ofPrimaryNorm, evalStep, evalStep.evalAll,
      evalStep.evalAny, Expr.is, triAnd_true_left, triOr_false_left]
    change triAnd (evalInSet e .N07 ⟨.y, []⟩) (triOr (eval e (.ref .preBeta)) (evalInSet e .N08 ⟨.early, []⟩)) = _
    rw [hPre]
  have hChk : eval e critAN05.check =
      triAnd (triAnd (evalInSet e .N07 ⟨.y,[]⟩) (evalInSet e .S04 ⟨.live,[]⟩))
        (evalInSet e .N08 ⟨.y,[]⟩) := by
    unfold eval; rw [evalWith_eq_evalStep]
    simp only [critAN05, normAN05, Criterion.ofPrimaryNorm, evalStep, evalStep.evalAll, Expr.is, triAnd_true_left]
    change triAnd (triAnd (evalInSet e .N07 ⟨.y, []⟩) (eval e (.ref .liveStage))) (evalInSet e .N08 ⟨.y, []⟩) = _
    rw [hLive]
  unfold evalCriterion evalCriterionWith
  change Decide.decide (eval e critAN05.scope) (eval e critAN05.exempt) (eval e critAN05.review) (eval e critAN05.check) = _
  have hEx : eval e critAN05.exempt = .f := rfl
  rw [hScope, hEx, hRev, hChk]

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
  have hSc : eval e critCN10.scope =
      triAnd (eval e (.ref .sensitive)) (evalInSet e .P13 ⟨.y,[.check]⟩) := by
    unfold eval; rw [evalWith_eq_evalStep]
    simp only [critCN10, normCN10, Criterion.ofPrimaryNorm, evalStep, evalStep.evalAll, Expr.inMany, triAnd_true_left]
  have eq : evalCriterion e critCN10 = Decide.decide
      (triAnd (eval e (.ref .sensitive)) (evalInSet e .P13 ⟨.y,[.check]⟩)) .f
      (evalInSet e .P13 ⟨.check,[]⟩) (evalInSet e .P14 ⟨.y,[]⟩) := by
    unfold evalCriterion evalCriterionWith
    change Decide.decide (eval e critCN10.scope) .f (evalInSet e .P13 ⟨.check,[]⟩) (evalInSet e .P14 ⟨.y,[]⟩) = _
    rw [hSc]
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
  have hOrg : eval e (.ref .isOrg) = .f := by
    unfold eval; rw [eval_ref_unfold]; simp [catalogPredEnv, catalogPredDef, evalStep, Expr.is, evalInSet, i, NonEmptyList.mem]
  have hHH : eval e (.ref .isHousehold) = .f := by
    unfold eval; rw [eval_ref_unfold]; simp [catalogPredEnv, catalogPredDef, evalStep, Expr.is, evalInSet, i, NonEmptyList.mem]
  have hSmall : eval e (.ref .smallGroup) = .f := by
    unfold eval; rw [eval_ref_unfold]
    simp only [catalogPredEnv, catalogPredDef, evalStep, evalStep.evalAll, evalStep.evalAny,
      Expr.inMany, triAnd_true_left, triOr_false_left]
    change triOr (triAnd (eval e (.ref .isOrg)) (evalInSet e .E01 ⟨.micro, [.small]⟩)) (eval e (.ref .isHousehold)) = .f
    rw [hOrg, hHH]; rfl
  have hElig : eval e (.ref .eligible) = .f := by
    unfold eval; rw [eval_ref_unfold]
    simp only [catalogPredEnv, catalogPredDef, evalStep, evalStep.evalAll, triAnd_true_left]
    change triAnd (eval e (.ref .smallGroup)) (triNot (eval e (.ref .excluded))) = .f
    rw [hSmall]; rfl
  have r : eval e (.ref .relief) = .f := by
    unfold eval; rw [eval_ref_unfold]
    simp only [catalogPredEnv, catalogPredDef, evalStep, evalStep.evalAll, triAnd_true_left]
    change triAnd (eval e (.ref .eligible)) _ = .f
    rw [hElig]; rfl
  have yes : eval e (.ref .isIndiv) = .t := by
    unfold eval; rw [eval_ref_unfold]; exact (read_true e .S03 .indiv).mpr i
  refine ⟨r,(DEV02_employeeOnly_requires_org e).2.1 i,?_,?_⟩
  · intro c
    unfold evalCriterion evalCriterionWith
    exact (L3_review_iff _ _ _ _).mpr ⟨c,r,yes⟩
  · intro p
    unfold evalCriterion evalCriterionWith
    exact (L3_review_iff _ _ _ _).mpr ⟨p,r,yes⟩

theorem L17_household (e : Env) (i : e .S03 = some (.known .household)) :
    eval e (.ref .relief) = triNot (eval e (.ref .excluded)) ∧
    eval e (.ref .employeeOnly) = .f ∧ evalCriterion e critXB01 ≠ .exempt := by
  have h := (DEV02_employeeOnly_requires_org e).1 i
  have hHH : eval e (.ref .isHousehold) = .t := by
    unfold eval; rw [eval_ref_unfold]; simp [catalogPredEnv, catalogPredDef, evalStep, Expr.is, evalInSet, i, NonEmptyList.mem]
  have hSmall : eval e (.ref .smallGroup) = .t := by
    unfold eval; rw [eval_ref_unfold]
    simp only [catalogPredEnv, catalogPredDef, evalStep, evalStep.evalAll, evalStep.evalAny,
      Expr.inMany, triAnd_true_left, triOr_false_left]
    change triOr (triAnd (eval e (.ref .isOrg)) (evalInSet e .E01 ⟨.micro, [.small]⟩)) (eval e (.ref .isHousehold)) = .t
    rw [hHH, or_t]
  have hElig : eval e (.ref .eligible) = triNot (eval e (.ref .excluded)) := by
    unfold eval; rw [eval_ref_unfold]
    simp only [catalogPredEnv, catalogPredDef, evalStep, evalStep.evalAll, triAnd_true_left]
    change triAnd (eval e (.ref .smallGroup)) (triNot (eval e (.ref .excluded))) = _
    rw [hSmall, triAnd_true_left]; rfl
  refine ⟨?_,h,?_⟩
  · unfold eval; rw [eval_ref_unfold]
    simp only [catalogPredEnv, catalogPredDef, evalStep, evalStep.evalAll, evalStep.evalAny,
      Expr.is, triAnd_true_left, triOr_false_left]
    change triAnd (eval e (.ref .eligible))
      (triOr (triOr (eval e (.ref .isHousehold))
                    (triAnd (eval e (.ref .isOrg)) (evalInSet e .E01 ⟨.micro, []⟩)))
             (evalInSet e .E05 ⟨.y, []⟩)) = _
    rw [hElig, hHH]
    have hOrT : ∀ x, triOr .t x = .t := fun _ => rfl
    rw [hOrT, hOrT, and_t]; rfl
  · change Decide.decide _ (eval e (.ref .employeeOnly)) _ _ ≠ .exempt
    rw [h, Ne, L3_exempt_iff]
    simp

theorem L17_nonOrg (e : Env)
    (s : e .S03 = some (.known .household) ∨ e .S03 = some (.known .indiv)) :
    ([critAN01,critAN02,critAN03,critAN04,critAN05,critAN06,critHT01,critHT02].map
      (evalCriterion e) = List.replicate 8 .na) ∧
    (e .N01 = some (.known .y) → evalCriterion e critAN07 = .review) ∧
    (e .H01 = some (.known .y) → evalCriterion e critHT03 = .review) := by
  have hAndF : ∀ x, triAnd .f x = .f := fun _ => rfl
  have hOrT : ∀ x, triOr .t x = .t := fun _ => rfl
  have org : evalInSet e .S03 ⟨.org,[]⟩ = .f := by
    rcases s with h|h <;> simp [evalInSet,h,NonEmptyList.mem]
  have nonOrg : evalInSet e .S03 ⟨.household,[.indiv]⟩ = .t := by
    rcases s with h|h <;> simp [evalInSet,h,NonEmptyList.mem]
  have hIsOrg : eval e (.ref .isOrg) = .f := by
    unfold eval; rw [eval_ref_unfold]; simp [catalogPredEnv, catalogPredDef, evalStep, Expr.is, org]
  have hNonOrg : eval e (.ref .nonOrg) = .t := by
    unfold eval; rw [eval_ref_unfold]; simp [catalogPredEnv, catalogPredDef, evalStep, Expr.inMany, nonOrg]
  have hEnt : eval e (.ref .enterpriseProvider) = .f := by
    unfold eval; rw [eval_ref_unfold]
    simp only [catalogPredEnv, catalogPredDef, evalStep, evalStep.evalAll, triAnd_true_left]
    change triAnd (eval e (.ref .provider)) (eval e (.ref .isOrg)) = .f
    rw [hIsOrg, and_f]
  have hLocal : eval e (.ref .localData) = .f := by
    unfold eval; rw [eval_ref_unfold]
    simp only [catalogPredEnv, catalogPredDef, evalStep, evalStep.evalAll, triAnd_true_left]
    change triAnd (eval e (.ref .enterpriseProvider)) _ = .f
    rw [hEnt, hAndF]
  have hSysOrg : eval e (.ref .systemOrg) = .f := by
    unfold eval; rw [eval_ref_unfold]
    simp only [catalogPredEnv, catalogPredDef, evalStep, evalStep.evalAll, triAnd_true_left]
    change triAnd (eval e (.ref .systemVN)) (eval e (.ref .isOrg)) = .f
    rw [hIsOrg, and_f]
  have hSysOwn : eval e (.ref .systemOwner) = .f := by
    unfold eval; rw [eval_ref_unfold]
    simp only [catalogPredEnv, catalogPredDef, evalStep, evalStep.evalAll, triAnd_true_left]
    change triAnd (eval e (.ref .systemOrg)) _ = .f
    rw [hSysOrg, hAndF]
  have hSysOp : eval e (.ref .systemOperator) = .f := by
    unfold eval; rw [eval_ref_unfold]
    simp only [catalogPredEnv, catalogPredDef, evalStep, evalStep.evalAll, triAnd_true_left]
    change triAnd (eval e (.ref .systemOrg)) _ = .f
    rw [hSysOrg, hAndF]
  have hProv : eval e (.ref .provider) = evalInSet e .N01 ⟨.y, []⟩ := by
    change evalInSet e .N01 ⟨.y, []⟩ = evalInSet e .N01 ⟨.y, []⟩
    rfl
  have hNonOrgProv : eval e (.ref .nonOrgProvider) = evalInSet e .N01 ⟨.y, []⟩ := by
    unfold eval; rw [eval_ref_unfold]
    simp only [catalogPredEnv, catalogPredDef, evalStep, evalStep.evalAll, triAnd_true_left]
    change triAnd (eval e (.ref .provider)) (eval e (.ref .nonOrg)) = _
    rw [hProv, hNonOrg, and_t]
  have hSysVN : eval e (.ref .systemVN) = evalInSet e .H01 ⟨.y, []⟩ := by
    change evalInSet e .H01 ⟨.y, []⟩ = evalInSet e .H01 ⟨.y, []⟩
    rfl
  have hAN01 : evalCriterion e critAN01 = .na := by
    unfold evalCriterion evalCriterionWith; rw [L3_na_iff]; exact hEnt
  have hAN02 : evalCriterion e critAN02 = .na := by
    unfold evalCriterion evalCriterionWith; rw [L3_na_iff]; exact hEnt
  have hAN03 : evalCriterion e critAN03 = .na := by
    unfold evalCriterion evalCriterionWith; rw [L3_na_iff]; exact hLocal
  have hAN04 : evalCriterion e critAN04 = .na := by
    unfold evalCriterion evalCriterionWith; rw [L3_na_iff]
    change evalWith catalogPredEnv e (.all [.ref .enterpriseProvider, Expr.is .N04 .part]) = .f
    rw [evalWith_eq_evalStep]; simp only [evalStep, evalStep.evalAll, triAnd_true_left]
    change triAnd (eval e (.ref .enterpriseProvider)) _ = .f; rw [hEnt, hAndF]
  have hAN05 : evalCriterion e critAN05 = .na := by
    unfold evalCriterion evalCriterionWith; rw [L3_na_iff]; exact hEnt
  have hAN06 : evalCriterion e critAN06 = .na := by
    unfold evalCriterion evalCriterionWith; rw [L3_na_iff]
    change evalWith catalogPredEnv e critAN06.scope = .f
    rw [evalWith_eq_evalStep]
    simp only [critAN06, normAN06, Criterion.ofPrimaryNorm, evalStep, evalStep.evalAll, triAnd_true_left]
    change triAnd (eval e (.ref .enterpriseProvider)) _ = .f; rw [hEnt, hAndF]
  have hHT01 : evalCriterion e critHT01 = .na := by
    unfold evalCriterion evalCriterionWith; rw [L3_na_iff]; exact hSysOwn
  have hHT02 : evalCriterion e critHT02 = .na := by
    unfold evalCriterion evalCriterionWith; rw [L3_na_iff]
    change evalWith catalogPredEnv e (.all [.ref .systemOperator, Expr.is .H04 .normal]) = .f
    rw [evalWith_eq_evalStep]; simp only [evalStep, evalStep.evalAll, triAnd_true_left]
    change triAnd (eval e (.ref .systemOperator)) _ = .f; rw [hSysOp, hAndF]
  refine ⟨?_, ?_, ?_⟩
  · simp [hAN01, hAN02, hAN03, hAN04, hAN05, hAN06, hHT01, hHT02, List.replicate_succ]
  · intro hn1
    unfold evalCriterion evalCriterionWith; rw [L3_review_iff]
    refine ⟨?_, rfl, rfl⟩
    change eval e (.ref .nonOrgProvider) = .t
    rw [hNonOrgProv]; exact (read_true e .N01 .y).mpr hn1
  · intro hh1
    unfold evalCriterion evalCriterionWith; rw [L3_review_iff]
    refine ⟨?_, rfl, rfl⟩
    change evalWith catalogPredEnv e critHT03.scope = .t
    rw [evalWith_eq_evalStep]
    simp only [critHT03, normHT03, Criterion.ofPrimaryNorm, evalStep, evalStep.evalAll,
      evalStep.evalAny, triAnd_true_left, triOr_false_left]
    change triAnd (eval e (.ref .systemVN)) (triOr (eval e (.ref .nonOrg)) _) = .t
    rw [hSysVN, hNonOrg, hOrT, and_t]
    exact (read_true e .H01 .y).mpr hh1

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
  | .excluded => .any [Expr.is .E02 .y, Expr.is .E03 .y, Expr.is .E04 .y]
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
  hAcyclic := by intro p; cases p <;> rfl }

def v12Rule (c : Criterion) : Criterion :=
  if c.id == .DL07 then { c with scope := .all [.ref .specialData, Expr.is .D06 .y, .ref .personal] }
  else if c.id == .HS02 || c.id == .HS04 then { c with review := .const false }
  else if c.id == .AI08 then { c with review := Expr.inMany .A13 .first [.check], check := Expr.is .A14 .y }
  else if c.id == .AN05 then { c with
      review := .all [Expr.is .N07 .y, Expr.is .N08 .early]
      check := .all [Expr.is .N07 .y, Expr.is .N08 .y] }
  else if c.id == .HT03 then { c with scope := .all [.ref .systemVN,
      .any [Expr.is .H02 .other, .all [.ref .systemOperator, Expr.is .H04 .special]]] }
  else c

def legacy := Core.criteria.filter (fun c => c.id != .AN07)

def ConsistentV12 (e : Env) : Prop :=
  eval e (.ref .excluded) = evalWith v12Env e (.ref .excluded) ∧
  eval e (.ref .employeeOnly) = evalWith v12Env e (.ref .employeeOnly) ∧
  eval e critDL07.scope = evalWith v12Env e (v12Rule critDL07).scope

def ConsistentV12Facts (e : Env) : Prop :=
  (e .P01 = some (.known .n) ∨ e .P03 = some (.known .n) ∨
   e .P02 = some (.known .ctrl) ∨ e .P02 = some (.known .third) ∨
   e .E02 = some (.known .y) ∨ e .E03 = some (.known .y) ∨ e .E04 = some (.known .y)) ∧
  (e .A01 = some (.known .n) ∨ e .X04 = some (.known .n) ∨
   e .P01 = some (.known .n) ∨ e .C01 = some (.known .n)) ∧
  (e .D06 = some (.known .y) ∨
   ((e .X01 = some (.known .fzone) ∨ e .X01 = some (.known .no)) ∧ e .X03 = some (.known .n)) ∨
   e .D02 = some (.known .other) ∨ e .D02 = some (.known .unset) ∨ e .P01 = some (.known .n))

private theorem triAnd_f_left (a : Tri) : triAnd .f a = .f := by cases a <;> rfl
private theorem triOr_t_left (a : Tri) : triOr .t a = .t := by cases a <;> rfl
private theorem triOr_comm (a b : Tri) : triOr a b = triOr b a := by cases a <;> cases b <;> rfl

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

private theorem evalStep_congr_pred_bounded (f g : PredId → Tri) (keep : PredId → Bool)
    (rank : PredId → Nat) (b : Nat) (env : Env)
    (hAgree : ∀ p, keep p = true → rank p < b → f p = g p) :
    ∀ e, onlyPreds keep e = true → refsBelow rank b e = true →
      evalStep f env e = evalStep g env e := by
  intro e he hb
  induction e using Expr.ind with
  | hConst _ => rfl
  | hInSet _ _ => rfl
  | hRef p =>
    simp only [refsBelow, decide_eq_true_eq] at hb
    exact hAgree p he hb
  | hNot e ih =>
    simp only [onlyPreds] at he
    simp only [refsBelow] at hb
    simp only [evalStep]
    rw [ih he hb]
  | hAll es ih =>
    simp only [evalStep]
    have hList : ∀ (xs : List Expr) (acc : Tri),
        (∀ x ∈ xs, onlyPreds keep x = true → refsBelow rank b x = true →
          evalStep f env x = evalStep g env x) →
        onlyPreds.onlyPredsList keep xs = true →
        refsBelow.refsBelowList rank b xs = true →
        evalStep.evalAll f env xs acc = evalStep.evalAll g env xs acc := by
      intro xs
      induction xs with
      | nil => intro acc _ _ _; rfl
      | cons x xs' ihxs =>
        intro acc hIH hO hR
        simp only [onlyPreds.onlyPredsList, Bool.and_eq_true] at hO
        simp only [refsBelow.refsBelowList, Bool.and_eq_true] at hR
        simp only [evalStep.evalAll, hIH x (List.mem_cons_self ..) hO.1 hR.1]
        exact ihxs _ (fun y hy => hIH y (List.mem_cons_of_mem _ hy)) hO.2 hR.2
    exact hList es .t ih he hb
  | hAny es ih =>
    simp only [evalStep]
    have hList : ∀ (xs : List Expr) (acc : Tri),
        (∀ x ∈ xs, onlyPreds keep x = true → refsBelow rank b x = true →
          evalStep f env x = evalStep g env x) →
        onlyPreds.onlyPredsList keep xs = true →
        refsBelow.refsBelowList rank b xs = true →
        evalStep.evalAny f env xs acc = evalStep.evalAny g env xs acc := by
      intro xs
      induction xs with
      | nil => intro acc _ _ _; rfl
      | cons x xs' ihxs =>
        intro acc hIH hO hR
        simp only [onlyPreds.onlyPredsList, Bool.and_eq_true] at hO
        simp only [refsBelow.refsBelowList, Bool.and_eq_true] at hR
        simp only [evalStep.evalAny, hIH x (List.mem_cons_self ..) hO.1 hR.1]
        exact ihxs _ (fun y hy => hIH y (List.mem_cons_of_mem _ hy)) hO.2 hR.2
    exact hList es .f ih he hb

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

private theorem evalWith_congr_pred (p₁ p₂ : PredEnv) (keep : PredId → Bool) (env : Env)
    (hAgree : ∀ p, keep p = true → evalWith p₁ env (.ref p) = evalWith p₂ env (.ref p))
    (e : Expr) (he : onlyPreds keep e = true) :
    evalWith p₁ env e = evalWith p₂ env e := by
  rw [evalWith_eq_evalStep, evalWith_eq_evalStep]
  exact evalStep_congr_pred _ _ keep env hAgree e he

theorem L16_consistent_of_facts (e : Env) (org : e .S03 = some (.known .org))
    (h : ConsistentV12Facts e) : ConsistentV12 e := by
  have ho : evalInSet e .S03 ⟨.org, []⟩ = .t := by simp [evalInSet, org, NonEmptyList.mem]
  have hPers : eval e (.ref .personal) = evalInSet e .P01 ⟨.y, []⟩ := by
    change evalInSet e .P01 ⟨.y, []⟩ = evalInSet e .P01 ⟨.y, []⟩
    rfl
  have hExEq : eval e (.ref .excluded) = evalWith v12Env e (.ref .excluded) := by
    have hSens : eval e (.ref .sensitive) =
        triAnd (evalInSet e .P01 ⟨.y, []⟩) (evalInSet e .P03 ⟨.y, []⟩) := by
      unfold eval; rw [eval_ref_unfold]
      simp only [catalogPredEnv, catalogPredDef, evalStep, evalStep.evalAll, Expr.is, triAnd_true_left]
      exact congrArg (triAnd · _) hPers
    have hFlow : eval e (.ref .flowDirectSensitive) =
        triAnd (triAnd (evalInSet e .P01 ⟨.y, []⟩) (evalInSet e .P03 ⟨.y, []⟩))
               (evalInSet e .P02 ⟨.both, [.proc]⟩) := by
      unfold eval; rw [eval_ref_unfold]
      simp only [catalogPredEnv, catalogPredDef, evalStep, evalStep.evalAll, Expr.inMany, triAnd_true_left]
      exact congrArg (triAnd · _) hSens
    have hL : eval e (.ref .excluded) =
        triOr (triOr (triOr (evalInSet e .E02 ⟨.y, []⟩)
                            (triAnd (triAnd (evalInSet e .P01 ⟨.y, []⟩) (evalInSet e .P03 ⟨.y, []⟩))
                                    (evalInSet e .P02 ⟨.both, [.proc]⟩)))
                     (evalInSet e .E03 ⟨.y, []⟩))
              (evalInSet e .E04 ⟨.y, []⟩) := by
      unfold eval; rw [eval_ref_unfold]
      simp only [catalogPredEnv, catalogPredDef, evalStep, evalStep.evalAny, Expr.is, triOr_false_left]
      change triOr (triOr (triOr (evalInSet e .E02 ⟨.y, []⟩) (eval e (.ref .flowDirectSensitive)))
                          (evalInSet e .E03 ⟨.y, []⟩))
                   (evalInSet e .E04 ⟨.y, []⟩) = _
      rw [hFlow]
    have hR : evalWith v12Env e (.ref .excluded) =
        triOr (triOr (evalInSet e .E02 ⟨.y, []⟩) (evalInSet e .E03 ⟨.y, []⟩))
              (evalInSet e .E04 ⟨.y, []⟩) := by
      rw [eval_ref_unfold]
      simp only [v12Env, v12Pred, evalStep, evalStep.evalAny, Expr.is, triOr_false_left]
    rw [hL, hR]
    rcases h.1 with hp1 | hp3 | hp2 | hp2 | he2 | he3 | he4
    · have hf : evalInSet e .P01 ⟨.y, []⟩ = .f := by simp [evalInSet, hp1, NonEmptyList.mem]
      rw [hf, triAnd_f_left, triAnd_f_left, or_f]
    · have hf : evalInSet e .P03 ⟨.y, []⟩ = .f := by simp [evalInSet, hp3, NonEmptyList.mem]
      rw [hf, and_f, triAnd_f_left, or_f]
    · have hf : evalInSet e .P02 ⟨.both, [.proc]⟩ = .f := by simp [evalInSet, hp2, NonEmptyList.mem]
      rw [hf, and_f, or_f]
    · have hf : evalInSet e .P02 ⟨.both, [.proc]⟩ = .f := by simp [evalInSet, hp2, NonEmptyList.mem]
      rw [hf, and_f, or_f]
    · have ht : evalInSet e .E02 ⟨.y, []⟩ = .t := by simp [evalInSet, he2, NonEmptyList.mem]
      simp only [ht, triOr_t_left]
    · have ht : evalInSet e .E03 ⟨.y, []⟩ = .t := by simp [evalInSet, he3, NonEmptyList.mem]
      simp only [ht, or_t, triOr_t_left]
    · have ht : evalInSet e .E04 ⟨.y, []⟩ = .t := by simp [evalInSet, he4, NonEmptyList.mem]
      simp only [ht, or_t]
  have hEmpEq : eval e (.ref .employeeOnly) = evalWith v12Env e (.ref .employeeOnly) := by
    have hCloud : eval e (.ref .cloud) =
        triAnd (evalInSet e .P01 ⟨.y, []⟩) (evalInSet e .C01 ⟨.y, []⟩) := by
      unfold eval; rw [eval_ref_unfold]
      simp only [catalogPredEnv, catalogPredDef, evalStep, evalStep.evalAll, Expr.is, triAnd_true_left]
      exact congrArg (triAnd · _) hPers
    have hL : eval e (.ref .employeeOnly) =
        triAnd (triAnd (triAnd (triAnd (evalInSet e .P01 ⟨.y, []⟩) (evalInSet e .C01 ⟨.y, []⟩))
                               Tri.t)
                       (evalInSet e .A01 ⟨.n, []⟩))
               (evalInSet e .X04 ⟨.y, []⟩) := by
      unfold eval; rw [eval_ref_unfold]
      simp only [catalogPredEnv, catalogPredDef, evalStep, evalStep.evalAll, Expr.is, triAnd_true_left]
      change triAnd (triAnd (triAnd (eval e (.ref .cloud)) (evalInSet e .S03 ⟨.org, []⟩))
                            (evalInSet e .A01 ⟨.n, []⟩))
                    (evalInSet e .X04 ⟨.y, []⟩) = _
      rw [hCloud, ho]
    have hR : evalWith v12Env e (.ref .employeeOnly) =
        triAnd (triAnd (evalInSet e .P01 ⟨.y, []⟩) (evalInSet e .C01 ⟨.y, []⟩))
               (evalInSet e .X04 ⟨.y, []⟩) := by
      have hPersR : evalWith v12Env e (.ref .personal) = evalInSet e .P01 ⟨.y, []⟩ := by
        change evalInSet e .P01 ⟨.y, []⟩ = evalInSet e .P01 ⟨.y, []⟩
        rfl
      have hCloudR : evalWith v12Env e (.ref .cloud) =
          triAnd (evalInSet e .P01 ⟨.y, []⟩) (evalInSet e .C01 ⟨.y, []⟩) := by
        rw [eval_ref_unfold]
        simp only [v12Env, v12Pred, catalogPredDef, evalStep, evalStep.evalAll, Expr.is, triAnd_true_left]
        exact congrArg (triAnd · _) hPersR
      rw [eval_ref_unfold]
      simp only [v12Env, v12Pred, evalStep, evalStep.evalAll, Expr.is, triAnd_true_left]
      exact congrArg (triAnd · _) hCloudR
    rw [hL, hR]
    rcases h.2.1 with ha1 | hx4 | hp1 | hc1
    · have ht : evalInSet e .A01 ⟨.n, []⟩ = .t := by simp [evalInSet, ha1, NonEmptyList.mem]
      rw [ht, and_t, and_t]
    · have hf : evalInSet e .X04 ⟨.y, []⟩ = .f := by simp [evalInSet, hx4, NonEmptyList.mem]
      simp only [hf, and_f]
    · have hf : evalInSet e .P01 ⟨.y, []⟩ = .f := by simp [evalInSet, hp1, NonEmptyList.mem]
      simp only [hf, triAnd_f_left]
    · have hf : evalInSet e .C01 ⟨.y, []⟩ = .f := by simp [evalInSet, hc1, NonEmptyList.mem]
      simp only [hf, and_f, triAnd_f_left]
  have hDl07Eq : eval e critDL07.scope = evalWith v12Env e (v12Rule critDL07).scope := by
    have hSpec : eval e (.ref .specialData) = evalInSet e .D02 ⟨.core, [.important]⟩ := by
      change evalInSet e .D02 ⟨.core, [.important]⟩ = evalInSet e .D02 ⟨.core, [.important]⟩
      rfl
    have hSpecR : evalWith v12Env e (.ref .specialData) = evalInSet e .D02 ⟨.core, [.important]⟩ := by
      change evalInSet e .D02 ⟨.core, [.important]⟩ = evalInSet e .D02 ⟨.core, [.important]⟩
      rfl
    have hPersR : evalWith v12Env e (.ref .personal) = evalInSet e .P01 ⟨.y, []⟩ := by
      change evalInSet e .P01 ⟨.y, []⟩ = evalInSet e .P01 ⟨.y, []⟩
      rfl
    have hL : eval e critDL07.scope =
        triAnd (triAnd (evalInSet e .D02 ⟨.core, [.important]⟩) (evalInSet e .P01 ⟨.y, []⟩))
               (triOr (triOr (evalInSet e .X01 ⟨.abroad, []⟩) (evalInSet e .X03 ⟨.y, []⟩))
                      (evalInSet e .D06 ⟨.y, []⟩)) := by
      unfold eval; rw [evalWith_eq_evalStep]
      simp only [critDL07, Criterion.ofPrimaryNorm, normDL07, evalStep, evalStep.evalAll, evalStep.evalAny,
        Expr.is, triAnd_true_left, triOr_false_left]
      change triAnd (triAnd (eval e (.ref .specialData)) (eval e (.ref .personal))) _ = _
      rw [hSpec, hPers]
    have hR : evalWith v12Env e (v12Rule critDL07).scope =
        triAnd (triAnd (evalInSet e .D02 ⟨.core, [.important]⟩) (evalInSet e .D06 ⟨.y, []⟩))
               (evalInSet e .P01 ⟨.y, []⟩) := by
      have hSc7 : (v12Rule critDL07).scope = .all [.ref .specialData, Expr.is .D06 .y, .ref .personal] := rfl
      rw [hSc7, evalWith_eq_evalStep]
      simp only [evalStep, evalStep.evalAll, Expr.is, triAnd_true_left]
      rw [hSpecR, hPersR]
    rw [hL, hR]
    rcases h.2.2 with hd6 | ⟨hx1, hx3⟩ | hd2 | hd2 | hp1
    · have ht : evalInSet e .D06 ⟨.y, []⟩ = .t := by simp [evalInSet, hd6, NonEmptyList.mem]
      rw [ht, or_t, and_t, and_t]
    · have hf1 : evalInSet e .X01 ⟨.abroad, []⟩ = .f := by
        rcases hx1 with h | h <;> simp [evalInSet, h, NonEmptyList.mem]
      have hf3 : evalInSet e .X03 ⟨.y, []⟩ = .f := by simp [evalInSet, hx3, NonEmptyList.mem]
      rw [hf1, hf3, or_f, triOr_false_left]
      generalize evalInSet e .D02 ⟨.core, [.important]⟩ = d2
      generalize evalInSet e .P01 ⟨.y, []⟩ = p1
      generalize evalInSet e .D06 ⟨.y, []⟩ = d6
      cases d2 <;> cases p1 <;> cases d6 <;> rfl
    · have hf : evalInSet e .D02 ⟨.core, [.important]⟩ = .f := by simp [evalInSet, hd2, NonEmptyList.mem]
      simp only [hf, triAnd_f_left]
    · have hf : evalInSet e .D02 ⟨.core, [.important]⟩ = .f := by simp [evalInSet, hd2, NonEmptyList.mem]
      simp only [hf, triAnd_f_left]
    · have hf : evalInSet e .P01 ⟨.y, []⟩ = .f := by simp [evalInSet, hp1, NonEmptyList.mem]
      simp only [hf, and_f, triAnd_f_left]
  exact ⟨hExEq, hEmpEq, hDl07Eq⟩

private theorem onlyPreds_true : ∀ e : Expr, onlyPreds (fun _ => true) e = true := by
  intro e
  induction e using Expr.ind with
  | hConst _ => rfl
  | hInSet _ _ => rfl
  | hRef _ => rfl
  | hNot e ih => exact ih
  | hAll es ih =>
    have hL : ∀ xs, (∀ x ∈ xs, onlyPreds (fun _ => true) x = true) →
        onlyPreds.onlyPredsList (fun _ => true) xs = true := by
      intro xs
      induction xs with
      | nil => intro _; rfl
      | cons x xs' ihxs =>
        intro h
        simp only [onlyPreds.onlyPredsList, Bool.and_eq_true]
        exact ⟨h x (List.mem_cons_self ..), ihxs (fun y hy => h y (List.mem_cons_of_mem _ hy))⟩
    exact hL es ih
  | hAny es ih =>
    have hL : ∀ xs, (∀ x ∈ xs, onlyPreds (fun _ => true) x = true) →
        onlyPreds.onlyPredsList (fun _ => true) xs = true := by
      intro xs
      induction xs with
      | nil => intro _; rfl
      | cons x xs' ihxs =>
        intro h
        simp only [onlyPreds.onlyPredsList, Bool.and_eq_true]
        exact ⟨h x (List.mem_cons_self ..), ihxs (fun y hy => h y (List.mem_cons_of_mem _ hy))⟩
    exact hL es ih

private def isV12SameDef : PredId → Bool
  | .smallGroup | .excluded | .relief | .employeeOnly | .anyFile
  | .enterpriseProvider | .systemOrg | .logPlan | .aiYearDue => false
  | _ => true

private theorem v12Pred_eq_of_sameDef (p : PredId) (h : isV12SameDef p = true) :
    v12Pred p = catalogPredDef p := by
  cases p <;> first | rfl | cases h

private theorem map_cons_eq {α β : Type} {f g : α → β} {x : α} {xs : List α}
    (hx : f x = g x) (hxs : xs.map f = xs.map g) :
    (x :: xs).map f = (x :: xs).map g := by
  rw [List.map_cons, List.map_cons, hx, hxs]

private theorem L16_eval_eq (e : Env) (org : e .S03 = some (.known .org))
    (live : e .S04 = some (.known .live)) (hCon : ConsistentV12Facts e) :
    ∀ expr : Expr, eval e expr = evalWith v12Env e expr := by
  have hC := L16_consistent_of_facts e org hCon
  have ho : evalInSet e .S03 ⟨.org, []⟩ = .t := by simp [evalInSet, org, NonEmptyList.mem]
  have hh : evalInSet e .S03 ⟨.household, []⟩ = .f := by simp [evalInSet, org, NonEmptyList.mem]
  have hi : evalInSet e .S03 ⟨.indiv, []⟩ = .f := by simp [evalInSet, org, NonEmptyList.mem]
  have hl : evalInSet e .S04 ⟨.live, []⟩ = .t := by simp [evalInSet, live, NonEmptyList.mem]
  have hIsOrg : eval e (.ref .isOrg) = .t := by
    unfold eval; rw [eval_ref_unfold]; simp [catalogPredEnv, catalogPredDef, evalStep, Expr.is, ho]
  have hIsHousehold : eval e (.ref .isHousehold) = .f := by
    unfold eval; rw [eval_ref_unfold]; simp [catalogPredEnv, catalogPredDef, evalStep, Expr.is, hh]
  have hIsIndiv : eval e (.ref .isIndiv) = .f := by
    unfold eval; rw [eval_ref_unfold]; simp [catalogPredEnv, catalogPredDef, evalStep, Expr.is, hi]
  have hLive : eval e (.ref .liveStage) = .t := by
    unfold eval; rw [eval_ref_unfold]; simp [catalogPredEnv, catalogPredDef, evalStep, Expr.is, hl]
  have hPers : eval e (.ref .personal) = evalWith v12Env e (.ref .personal) := by
    change evalInSet e .P01 ⟨.y, []⟩ = evalInSet e .P01 ⟨.y, []⟩
    rfl
  have hCtrl : eval e (.ref .controller) = evalWith v12Env e (.ref .controller) := by
    unfold eval; rw [eval_ref_unfold, eval_ref_unfold v12Env]
    simp only [catalogPredEnv, v12Env, v12Pred, catalogPredDef, evalStep, Expr.inMany, evalStep.evalAll, triAnd_true_left]
    change triAnd (eval e (.ref .personal)) _ = triAnd (evalWith v12Env e (.ref .personal)) _
    rw [hPers]
  have hSmall : eval e (.ref .smallGroup) = evalWith v12Env e (.ref .smallGroup) := by
    unfold eval; rw [eval_ref_unfold, eval_ref_unfold v12Env]
    simp only [catalogPredEnv, v12Env, v12Pred, catalogPredDef, evalStep, Expr.inMany, evalStep.evalAll,
      evalStep.evalAny, triAnd_true_left, triOr_false_left]
    change triOr (triAnd (eval e (.ref .isOrg)) (evalInSet e .E01 ⟨.micro, [.small]⟩))
        (eval e (.ref .isHousehold)) =
      evalInSet e .E01 ⟨.micro, [.small]⟩
    rw [hIsOrg, hIsHousehold, triAnd_true_left, or_f]
  have hElig : eval e (.ref .eligible) = evalWith v12Env e (.ref .eligible) := by
    unfold eval; rw [eval_ref_unfold, eval_ref_unfold v12Env]
    simp only [catalogPredEnv, v12Env, v12Pred, catalogPredDef, evalStep, Expr.inMany, evalStep.evalAll, triAnd_true_left]
    change triAnd (eval e (.ref .smallGroup)) (triNot (eval e (.ref .excluded))) =
      triAnd (evalWith v12Env e (.ref .smallGroup)) (triNot (evalWith v12Env e (.ref .excluded)))
    rw [hSmall, hC.1]
  have hRelief : eval e (.ref .relief) = evalWith v12Env e (.ref .relief) := by
    unfold eval; rw [eval_ref_unfold, eval_ref_unfold v12Env]
    simp only [catalogPredEnv, v12Env, v12Pred, catalogPredDef, evalStep, Expr.inMany, evalStep.evalAll,
      evalStep.evalAny, Expr.is, triAnd_true_left, triOr_false_left]
    change triAnd (eval e (.ref .eligible))
        (triOr (triOr (eval e (.ref .isHousehold))
                      (triAnd (eval e (.ref .isOrg)) (evalInSet e .E01 ⟨.micro, []⟩)))
               (evalInSet e .E05 ⟨.y, []⟩)) =
      triAnd (evalWith v12Env e (.ref .eligible))
        (triOr (evalInSet e .E01 ⟨.micro, []⟩) (evalInSet e .E05 ⟨.y, []⟩))
    rw [hElig, hIsHousehold, hIsOrg, triAnd_true_left, triOr_false_left]
  have hXBorder : eval e (.ref .xBorder) = evalWith v12Env e (.ref .xBorder) := by
    unfold eval; rw [eval_ref_unfold, eval_ref_unfold v12Env]
    simp only [catalogPredEnv, v12Env, v12Pred, catalogPredDef, evalStep, evalStep.evalAll,
      evalStep.evalAny, Expr.is, Expr.inMany, triAnd_true_left, triOr_false_left]
    change triAnd (eval e (.ref .personal))
        (triOr (triOr (evalInSet e .X01 ⟨.abroad, [.fzone]⟩) (evalInSet e .X02 ⟨.y, []⟩))
               (evalInSet e .X03 ⟨.y, []⟩)) =
      triAnd (evalWith v12Env e (.ref .personal))
        (triOr (triOr (evalInSet e .X01 ⟨.abroad, [.fzone]⟩) (evalInSet e .X02 ⟨.y, []⟩))
               (evalInSet e .X03 ⟨.y, []⟩))
    rw [hPers]
  have hOtherEx : eval e (.ref .otherException) = evalWith v12Env e (.ref .otherException) := by
    change evalInSet e .X05 ⟨.y, []⟩ = evalInSet e .X05 ⟨.y, []⟩
    rfl
  have hAnyFile : eval e (.ref .anyFile) = evalWith v12Env e (.ref .anyFile) := by
    unfold eval; rw [eval_ref_unfold, eval_ref_unfold v12Env]
    simp only [catalogPredEnv, v12Env, v12Pred, catalogPredDef, evalStep, Expr.inMany, evalStep.evalAll,
      evalStep.evalAny, triAnd_true_left, triOr_false_left]
    change triOr
        (triAnd (triAnd (triAnd (eval e (.ref .controller)) (triNot (eval e (.ref .isIndiv))))
                        (triNot (eval e (.ref .relief))))
                (evalInSet e .E06 ⟨.old, [.sent]⟩))
        (triAnd (triAnd (triAnd (eval e (.ref .xBorder)) (triNot (eval e (.ref .employeeOnly))))
                        (triNot (eval e (.ref .otherException))))
                (evalInSet e .X06 ⟨.old, [.sent]⟩)) =
      triOr
        (triAnd (triAnd (evalWith v12Env e (.ref .controller))
                        (triNot (evalWith v12Env e (.ref .relief))))
                (evalInSet e .E06 ⟨.old, [.sent]⟩))
        (triAnd (triAnd (triAnd (evalWith v12Env e (.ref .xBorder)) (triNot (evalWith v12Env e (.ref .employeeOnly))))
                        (triNot (evalWith v12Env e (.ref .otherException))))
                (evalInSet e .X06 ⟨.old, [.sent]⟩))
    rw [hCtrl, hIsIndiv, show triNot .f = .t from rfl, and_t, hRelief, hXBorder, hC.2.1, hOtherEx]
  have hProv : eval e (.ref .provider) = evalWith v12Env e (.ref .provider) := by
    change evalInSet e .N01 ⟨.y, []⟩ = evalInSet e .N01 ⟨.y, []⟩
    rfl
  have hEnt : eval e (.ref .enterpriseProvider) = evalWith v12Env e (.ref .enterpriseProvider) := by
    unfold eval; rw [eval_ref_unfold, eval_ref_unfold v12Env]
    simp only [catalogPredEnv, catalogPredDef, v12Env, v12Pred, evalStep, Expr.inMany, evalStep.evalAll, triAnd_true_left]
    change triAnd (eval e (.ref .provider)) (eval e (.ref .isOrg)) = evalWith v12Env e (.ref .provider)
    rw [hIsOrg, and_t, hProv]
  have hSysVn : eval e (.ref .systemVN) = evalWith v12Env e (.ref .systemVN) := by
    change evalInSet e .H01 ⟨.y, []⟩ = evalInSet e .H01 ⟨.y, []⟩
    rfl
  have hSysOrg : eval e (.ref .systemOrg) = evalWith v12Env e (.ref .systemOrg) := by
    unfold eval; rw [eval_ref_unfold, eval_ref_unfold v12Env]
    simp only [catalogPredEnv, catalogPredDef, v12Env, v12Pred, evalStep, Expr.inMany, evalStep.evalAll, triAnd_true_left]
    change triAnd (eval e (.ref .systemVN)) (eval e (.ref .isOrg)) = evalWith v12Env e (.ref .systemVN)
    rw [hIsOrg, and_t, hSysVn]
  have hLogPlan : eval e (.ref .logPlan) = evalWith v12Env e (.ref .logPlan) := by
    have hEntR : evalWith v12Env e (.ref .enterpriseProvider) = evalWith v12Env e (.ref .provider) := by
      change evalInSet e .N01 ⟨.y, []⟩ = evalInSet e .N01 ⟨.y, []⟩
      rfl
    unfold eval; rw [eval_ref_unfold, eval_ref_unfold v12Env]
    simp only [catalogPredEnv, catalogPredDef, v12Env, v12Pred, evalStep, Expr.inMany, evalStep.evalAll,
      Expr.is, triAnd_true_left]
    change triAnd (eval e (.ref .enterpriseProvider)) (evalInSet e .N07 ⟨.y, []⟩) =
      triAnd (evalWith v12Env e (.ref .provider)) (evalInSet e .N07 ⟨.y, []⟩)
    rw [hEnt, hEntR]
  have hPersAi : eval e (.ref .personalAI) = evalWith v12Env e (.ref .personalAI) := by
    unfold eval; rw [eval_ref_unfold, eval_ref_unfold v12Env]
    simp only [catalogPredEnv, catalogPredDef, v12Env, v12Pred, evalStep, Expr.inMany, evalStep.evalAll,
      Expr.is, triAnd_true_left]
    change triAnd (eval e (.ref .personal)) (evalInSet e .A01 ⟨.y, []⟩) =
      triAnd (evalWith v12Env e (.ref .personal)) (evalInSet e .A01 ⟨.y, []⟩)
    rw [hPers]
  have hAiYearDue : eval e (.ref .aiYearDue) = evalWith v12Env e (.ref .aiYearDue) := by
    unfold eval; rw [eval_ref_unfold, eval_ref_unfold v12Env]
    simp only [catalogPredEnv, catalogPredDef, v12Env, v12Pred, evalStep, Expr.inMany, evalStep.evalAll,
      Expr.is, triAnd_true_left]
    change triAnd (triAnd (eval e (.ref .personalAI)) (eval e (.ref .liveStage))) (evalInSet e .A13 ⟨.due, []⟩) =
      triAnd (evalWith v12Env e (.ref .personalAI)) (evalInSet e .A13 ⟨.due, []⟩)
    rw [hPersAi, hLive, and_t]
  have hAllPredAux : ∀ bound p, catalogPredEnv.rank p < bound →
      eval e (.ref p) = evalWith v12Env e (.ref p) := by
    intro bound
    induction bound with
    | zero => intro p hlt; omega
    | succ k ih =>
      intro p hlt
      by_cases hSame : isV12SameDef p = true
      · have hEq : v12Pred p = catalogPredDef p := v12Pred_eq_of_sameDef p hSame
        unfold eval; rw [eval_ref_unfold, eval_ref_unfold v12Env]
        change evalStep (fun q => eval e (.ref q)) e (catalogPredDef p) =
          evalStep (fun q => evalWith v12Env e (.ref q)) e (v12Pred p)
        rw [hEq]
        have hRefs : refsBelow catalogPredEnv.rank k (catalogPredDef p) = true :=
          refsBelow_mono catalogPredEnv.rank (by omega) (catalogPredDef p) (catalogPredEnv.hAcyclic p)
        exact evalStep_congr_pred_bounded _ _ (fun _ => true) catalogPredEnv.rank k e
          (fun q _ hqk => ih q hqk) (catalogPredDef p) (onlyPreds_true _) hRefs
      · cases p with
        | smallGroup => exact hSmall
        | excluded => exact hC.1
        | relief => exact hRelief
        | employeeOnly => exact hC.2.1
        | anyFile => exact hAnyFile
        | enterpriseProvider => exact hEnt
        | systemOrg => exact hSysOrg
        | logPlan => exact hLogPlan
        | aiYearDue => exact hAiYearDue
        | _ => exact absurd rfl hSame
  have hAllPred : ∀ p : PredId, eval e (.ref p) = evalWith v12Env e (.ref p) :=
    fun p => hAllPredAux (catalogPredEnv.maxRank + 1) p
      (Nat.lt_succ_of_le (catalogPredEnv.hRankBound p))
  intro expr
  unfold eval
  exact evalWith_congr_pred catalogPredEnv v12Env (fun _ => true) e
    (fun p _ => hAllPred p) expr (onlyPreds_true expr)

private theorem L16_same_crit (e : Env)
    (hAllExpr : ∀ expr : Expr, eval e expr = evalWith v12Env e expr)
    (c : Criterion) (hV : v12Rule c = c) :
    (c.id, evalCriterion e c) = (c.id, evalCriterionWith v12Env e (v12Rule c)) := by
  rw [hV]
  apply congrArg (c.id, ·)
  unfold evalCriterion evalCriterionWith
  change Decide.decide (eval e c.scope) (eval e c.exempt) (eval e c.review) (eval e c.check) = _
  rw [hAllExpr c.scope, hAllExpr c.exempt, hAllExpr c.review, hAllExpr c.check]

theorem L16_status (e : Env) (org : e .S03 = some (.known .org)) (live : e .S04 = some (.known .live))
    (hCon : ConsistentV12Facts e) :
    legacy.map (fun c => (c.id, evalCriterion e c)) =
      legacy.map (fun c => (c.id, evalCriterionWith v12Env e (v12Rule c))) := by
  have hC := L16_consistent_of_facts e org hCon
  have hAllExpr := L16_eval_eq e org live hCon
  have ho : evalInSet e .S03 ⟨.org, []⟩ = .t := by simp [evalInSet, org, NonEmptyList.mem]
  have hi : evalInSet e .S03 ⟨.indiv, []⟩ = .f := by simp [evalInSet, org, NonEmptyList.mem]
  have hn : evalInSet e .S03 ⟨.household, [.indiv]⟩ = .f := by simp [evalInSet, org, NonEmptyList.mem]
  have hl : evalInSet e .S04 ⟨.live, []⟩ = .t := by simp [evalInSet, live, NonEmptyList.mem]
  have hb : evalInSet e .S04 ⟨.preBeta, []⟩ = .f := by simp [evalInSet, live, NonEmptyList.mem]
  have hIsOrg : eval e (.ref .isOrg) = .t := by
    unfold eval; rw [eval_ref_unfold]; simp [catalogPredEnv, catalogPredDef, evalStep, Expr.is, ho]
  have hIsIndiv : eval e (.ref .isIndiv) = .f := by
    unfold eval; rw [eval_ref_unfold]; simp [catalogPredEnv, catalogPredDef, evalStep, Expr.is, hi]
  have hNonOrg : eval e (.ref .nonOrg) = .f := by
    unfold eval; rw [eval_ref_unfold]; simp [catalogPredEnv, catalogPredDef, evalStep, Expr.inMany, hn]
  have hLive : eval e (.ref .liveStage) = .t := by
    unfold eval; rw [eval_ref_unfold]; simp [catalogPredEnv, catalogPredDef, evalStep, Expr.is, hl]
  have hPreBeta : eval e (.ref .preBeta) = .f := by
    unfold eval; rw [eval_ref_unfold]; simp [catalogPredEnv, catalogPredDef, evalStep, Expr.is, hb]
  have hFalseV12 : evalWith v12Env e (.const false) = .f := by
    rw [evalWith_eq_evalStep]; rfl
  have hDL07 : (critDL07.id, evalCriterion e critDL07) =
      (critDL07.id, evalCriterionWith v12Env e (v12Rule critDL07)) := by
    apply congrArg (critDL07.id, ·)
    have hF : (v12Rule critDL07).exempt = critDL07.exempt ∧
        (v12Rule critDL07).review = critDL07.review ∧
        (v12Rule critDL07).check = critDL07.check := ⟨rfl, rfl, rfl⟩
    unfold evalCriterion evalCriterionWith
    rw [hF.1, hF.2.1, hF.2.2]
    change Decide.decide (eval e critDL07.scope) (eval e critDL07.exempt)
      (eval e critDL07.review) (eval e critDL07.check) = _
    rw [hC.2.2, hAllExpr critDL07.exempt, hAllExpr critDL07.review, hAllExpr critDL07.check]
  have hHS02 : (critHS02.id, evalCriterion e critHS02) =
      (critHS02.id, evalCriterionWith v12Env e (v12Rule critHS02)) := by
    apply congrArg (critHS02.id, ·)
    have hF : (v12Rule critHS02).scope = critHS02.scope ∧
        (v12Rule critHS02).exempt = critHS02.exempt ∧
        (v12Rule critHS02).review = .const false ∧
        (v12Rule critHS02).check = critHS02.check ∧
        critHS02.review = .ref .isIndiv := ⟨rfl, rfl, rfl, rfl, rfl⟩
    unfold evalCriterion evalCriterionWith
    rw [hF.1, hF.2.1, hF.2.2.1, hF.2.2.2.1]
    change Decide.decide (eval e critHS02.scope) (eval e critHS02.exempt)
      (eval e critHS02.review) (eval e critHS02.check) = _
    rw [hF.2.2.2.2, hIsIndiv, hFalseV12, hAllExpr critHS02.scope,
      hAllExpr critHS02.exempt, hAllExpr critHS02.check]
  have hHS04 : (critHS04.id, evalCriterion e critHS04) =
      (critHS04.id, evalCriterionWith v12Env e (v12Rule critHS04)) := by
    apply congrArg (critHS04.id, ·)
    have hF : (v12Rule critHS04).scope = critHS04.scope ∧
        (v12Rule critHS04).exempt = critHS04.exempt ∧
        (v12Rule critHS04).review = .const false ∧
        (v12Rule critHS04).check = critHS04.check ∧
        critHS04.review = .ref .isIndiv := ⟨rfl, rfl, rfl, rfl, rfl⟩
    unfold evalCriterion evalCriterionWith
    rw [hF.1, hF.2.1, hF.2.2.1, hF.2.2.2.1]
    change Decide.decide (eval e critHS04.scope) (eval e critHS04.exempt)
      (eval e critHS04.review) (eval e critHS04.check) = _
    rw [hF.2.2.2.2, hIsIndiv, hFalseV12, hAllExpr critHS04.scope,
      hAllExpr critHS04.exempt, hAllExpr critHS04.check]
  have hAI08 : (critAI08.id, evalCriterion e critAI08) =
      (critAI08.id, evalCriterionWith v12Env e (v12Rule critAI08)) := by
    apply congrArg (critAI08.id, ·)
    have hF : (v12Rule critAI08).scope = critAI08.scope ∧
        (v12Rule critAI08).exempt = critAI08.exempt ∧
        (v12Rule critAI08).review = Expr.inMany .A13 .first [.check] ∧
        (v12Rule critAI08).check = Expr.is .A14 .y ∧
        critAI08.review = .any [.ref .preBeta, Expr.inMany .A13 .first [.check]] ∧
        critAI08.check = .all [.ref .liveStage, Expr.is .A14 .y] := ⟨rfl, rfl, rfl, rfl, rfl, rfl⟩
    have hRev : eval e critAI08.review = evalWith v12Env e (v12Rule critAI08).review := by
      rw [hF.2.2.2.2.1, hF.2.2.1, ← hAllExpr (Expr.inMany .A13 .first [.check])]
      unfold eval; rw [evalWith_eq_evalStep, evalWith_eq_evalStep]
      simp only [evalStep, evalStep.evalAny, Expr.inMany, triOr_false_left]
      change triOr (eval e (.ref .preBeta)) (evalInSet e .A13 ⟨.first, [.check]⟩) = _
      rw [hPreBeta, triOr_false_left]
    have hChk : eval e critAI08.check = evalWith v12Env e (v12Rule critAI08).check := by
      rw [hF.2.2.2.2.2, hF.2.2.2.1, ← hAllExpr (Expr.is .A14 .y)]
      unfold eval; rw [evalWith_eq_evalStep, evalWith_eq_evalStep]
      simp only [evalStep, evalStep.evalAll, Expr.is, triAnd_true_left]
      change triAnd (eval e (.ref .liveStage)) (evalInSet e .A14 ⟨.y, []⟩) = _
      rw [hLive, triAnd_true_left]
    unfold evalCriterion evalCriterionWith
    rw [hF.1, hF.2.1]
    change Decide.decide (eval e critAI08.scope) (eval e critAI08.exempt)
      (eval e critAI08.review) (eval e critAI08.check) = _
    rw [hAllExpr critAI08.scope, hAllExpr critAI08.exempt, hRev, hChk]
  have hAN05 : (critAN05.id, evalCriterion e critAN05) =
      (critAN05.id, evalCriterionWith v12Env e (v12Rule critAN05)) := by
    apply congrArg (critAN05.id, ·)
    have hF : (v12Rule critAN05).scope = critAN05.scope ∧
        (v12Rule critAN05).exempt = critAN05.exempt ∧
        (v12Rule critAN05).review = .all [Expr.is .N07 .y, Expr.is .N08 .early] ∧
        (v12Rule critAN05).check = .all [Expr.is .N07 .y, Expr.is .N08 .y] ∧
        critAN05.review = .all [Expr.is .N07 .y, .any [.ref .preBeta, Expr.is .N08 .early]] ∧
        critAN05.check = .all [Expr.is .N07 .y, .ref .liveStage, Expr.is .N08 .y] := ⟨rfl, rfl, rfl, rfl, rfl, rfl⟩
    have hRev : eval e critAN05.review = evalWith v12Env e (v12Rule critAN05).review := by
      rw [hF.2.2.2.2.1, hF.2.2.1, ← hAllExpr (.all [Expr.is .N07 .y, Expr.is .N08 .early])]
      unfold eval; rw [evalWith_eq_evalStep, evalWith_eq_evalStep]
      simp only [evalStep, evalStep.evalAll, evalStep.evalAny, Expr.is, triAnd_true_left, triOr_false_left]
      change triAnd (evalInSet e .N07 ⟨.y, []⟩)
        (triOr (eval e (.ref .preBeta)) (evalInSet e .N08 ⟨.early, []⟩)) = _
      rw [hPreBeta, triOr_false_left]
    have hChk : eval e critAN05.check = evalWith v12Env e (v12Rule critAN05).check := by
      rw [hF.2.2.2.2.2, hF.2.2.2.1, ← hAllExpr (.all [Expr.is .N07 .y, Expr.is .N08 .y])]
      unfold eval; rw [evalWith_eq_evalStep, evalWith_eq_evalStep]
      simp only [evalStep, evalStep.evalAll, Expr.is, triAnd_true_left]
      change triAnd (triAnd (evalInSet e .N07 ⟨.y, []⟩) (eval e (.ref .liveStage)))
        (evalInSet e .N08 ⟨.y, []⟩) = _
      rw [hLive, and_t]
    unfold evalCriterion evalCriterionWith
    rw [hF.1, hF.2.1]
    change Decide.decide (eval e critAN05.scope) (eval e critAN05.exempt)
      (eval e critAN05.review) (eval e critAN05.check) = _
    rw [hAllExpr critAN05.scope, hAllExpr critAN05.exempt, hRev, hChk]
  have hHT03 : (critHT03.id, evalCriterion e critHT03) =
      (critHT03.id, evalCriterionWith v12Env e (v12Rule critHT03)) := by
    apply congrArg (critHT03.id, ·)
    have hF : (v12Rule critHT03).scope = .all [.ref .systemVN,
          .any [Expr.is .H02 .other, .all [.ref .systemOperator, Expr.is .H04 .special]]] ∧
        (v12Rule critHT03).exempt = critHT03.exempt ∧
        (v12Rule critHT03).review = critHT03.review ∧
        (v12Rule critHT03).check = critHT03.check ∧
        critHT03.scope = .all [.ref .systemVN, .any [.ref .nonOrg,
          .all [.ref .isOrg, .any [Expr.is .H02 .other, .all [.ref .systemOperator, Expr.is .H04 .special]]]]] :=
      ⟨rfl, rfl, rfl, rfl, rfl⟩
    have hSc : eval e critHT03.scope = evalWith v12Env e (v12Rule critHT03).scope := by
      rw [hF.2.2.2.2, hF.1, ← hAllExpr (.all [.ref .systemVN,
        .any [Expr.is .H02 .other, .all [.ref .systemOperator, Expr.is .H04 .special]]])]
      unfold eval; rw [evalWith_eq_evalStep, evalWith_eq_evalStep]
      simp only [evalStep, evalStep.evalAll, evalStep.evalAny, Expr.is, triAnd_true_left, triOr_false_left]
      change triAnd (eval e (.ref .systemVN))
        (triOr (eval e (.ref .nonOrg))
          (triAnd (eval e (.ref .isOrg))
            (triOr (evalInSet e .H02 ⟨.other, []⟩)
              (triAnd (eval e (.ref .systemOperator)) (evalInSet e .H04 ⟨.special, []⟩))))) =
        triAnd (eval e (.ref .systemVN))
          (triOr (evalInSet e .H02 ⟨.other, []⟩)
            (triAnd (eval e (.ref .systemOperator)) (evalInSet e .H04 ⟨.special, []⟩)))
      rw [hNonOrg, hIsOrg, triAnd_true_left, triOr_false_left]
    unfold evalCriterion evalCriterionWith
    rw [hF.2.1, hF.2.2.1, hF.2.2.2.1]
    change Decide.decide (eval e critHT03.scope) (eval e critHT03.exempt)
      (eval e critHT03.review) (eval e critHT03.check) = _
    rw [hSc, hAllExpr critHT03.exempt, hAllExpr critHT03.review, hAllExpr critHT03.check]
  have eq : legacy = [critSC01, critDL01, critDL02, critDL03, critDL04, critDL05, critDL06, critDL07,
    critCN01, critCN02, critCN03, critCN04, critCN05, critCN06, critCN07, critCN08, critCN09, critCN10,
    critHS01, critHS02, critHS03, critHS04, critHS05, critCL01, critCL02, critCL03, critCL04, critCL05,
    critCL06, critCL07, critAI01, critAI02, critAI08, critXB01, critAN01, critAN02, critAN03, critAN04,
    critAN05, critAN06, critHT01, critHT02, critHT03] := rfl
  rw [eq]
  apply List.map_congr_left
  intro c hc
  simp only [List.mem_cons, List.not_mem_nil, or_false] at hc
  rcases hc with rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl
  · exact L16_same_crit e hAllExpr critSC01 rfl
  · exact L16_same_crit e hAllExpr critDL01 rfl
  · exact L16_same_crit e hAllExpr critDL02 rfl
  · exact L16_same_crit e hAllExpr critDL03 rfl
  · exact L16_same_crit e hAllExpr critDL04 rfl
  · exact L16_same_crit e hAllExpr critDL05 rfl
  · exact L16_same_crit e hAllExpr critDL06 rfl
  · exact hDL07
  · exact L16_same_crit e hAllExpr critCN01 rfl
  · exact L16_same_crit e hAllExpr critCN02 rfl
  · exact L16_same_crit e hAllExpr critCN03 rfl
  · exact L16_same_crit e hAllExpr critCN04 rfl
  · exact L16_same_crit e hAllExpr critCN05 rfl
  · exact L16_same_crit e hAllExpr critCN06 rfl
  · exact L16_same_crit e hAllExpr critCN07 rfl
  · exact L16_same_crit e hAllExpr critCN08 rfl
  · exact L16_same_crit e hAllExpr critCN09 rfl
  · exact L16_same_crit e hAllExpr critCN10 rfl
  · exact L16_same_crit e hAllExpr critHS01 rfl
  · exact hHS02
  · exact L16_same_crit e hAllExpr critHS03 rfl
  · exact hHS04
  · exact L16_same_crit e hAllExpr critHS05 rfl
  · exact L16_same_crit e hAllExpr critCL01 rfl
  · exact L16_same_crit e hAllExpr critCL02 rfl
  · exact L16_same_crit e hAllExpr critCL03 rfl
  · exact L16_same_crit e hAllExpr critCL04 rfl
  · exact L16_same_crit e hAllExpr critCL05 rfl
  · exact L16_same_crit e hAllExpr critCL06 rfl
  · exact L16_same_crit e hAllExpr critCL07 rfl
  · exact L16_same_crit e hAllExpr critAI01 rfl
  · exact L16_same_crit e hAllExpr critAI02 rfl
  · exact hAI08
  · exact L16_same_crit e hAllExpr critXB01 rfl
  · exact L16_same_crit e hAllExpr critAN01 rfl
  · exact L16_same_crit e hAllExpr critAN02 rfl
  · exact L16_same_crit e hAllExpr critAN03 rfl
  · exact L16_same_crit e hAllExpr critAN04 rfl
  · exact hAN05
  · exact L16_same_crit e hAllExpr critAN06 rfl
  · exact L16_same_crit e hAllExpr critHT01 rfl
  · exact L16_same_crit e hAllExpr critHT02 rfl
  · exact hHT03

theorem L16_an07 (e : Env) (org : e .S03 = some (.known .org)) :
    evalCriterion e critAN07 = .na := by
  have hNonOrg : eval e (.ref .nonOrg) = .f := by
    unfold eval; rw [eval_ref_unfold]
    simp [catalogPredEnv, catalogPredDef, evalStep, Expr.inMany, evalInSet, org, NonEmptyList.mem]
  unfold evalCriterion evalCriterionWith; rw [L3_na_iff]
  change eval e (.ref .nonOrgProvider) = .f
  unfold eval; rw [eval_ref_unfold]
  simp only [catalogPredEnv, catalogPredDef, evalStep, evalStep.evalAll, triAnd_true_left]
  change triAnd (eval e (.ref .provider)) (eval e (.ref .nonOrg)) = .f
  rw [hNonOrg, and_f]

theorem L16_order_and_refs (e : Env) (org : e .S03 = some (.known .org))
    (live : e .S04 = some (.known .live)) (hCon : ConsistentV12Facts e) :
    let old := legacy.map fun c => (c.id, evalCriterionWith v12Env e (v12Rule c))
    let current := assess e Core.criteria allSanctionGuides
    (current.1.2.2, current.2) =
      (computeFirstThree legacy (fun r => old.lookup r),
       computeSanctionRefs e allSanctionGuides (fun r => old.lookup r)) := by
  dsimp only [assess, summarize]
  rw [← L16_status e org live hCon]
  have split : Core.criteria = legacy.take 40 ++ critAN07 :: legacy.drop 40 := rfl
  rw [split, List.map_append, List.map_cons, L16_an07 e org]
  rfl

/-! ## P1 AI & Full Profile Proofs (L6–L18 across `core` and `full`, plus L8 Projection & Z Gate) -/

theorem full_closed : Full.closed = true := by decide +kernel

theorem full_all_exprs_validArity :
    (PredId.all.all (fun p => (catalogPredDef p).validArity)) = true ∧
    (FactId.all.all (fun q => (questionWhen q).validArity)) = true ∧
    (FactId.all.all (fun q => match questionSkipWhen q with | none => true | some s => s.validArity)) = true ∧
    (FactId.all.all (fun q => (Choice.all q).all fun c =>
      match optionDisallowWhen q c with | none => true | some e => e.validArity)) = true ∧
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
  decide +kernel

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

theorem L8_core_questionSkip_facts (q : FactId) (hq : isCoreQuestion q = true)
    (s : Expr) (hs : questionSkipWhen q = some s) :
    ∀ dep ∈ exprFacts s, isCoreQuestion dep = true := by
  have hClosed : (Core.questions.all fun q' =>
      match questionSkipWhen q' with
      | none => true
      | some e => (exprFacts e).all isCoreQuestion) = true := by
    decide +kernel
  have hq' := List.all_eq_true.mp hClosed q (List.contains_iff_mem.mp hq)
  rw [hs] at hq'
  exact List.all_eq_true.mp hq'

theorem L8_core_optionDisallow_facts (q : FactId) (hq : isCoreQuestion q = true)
    (c : Choice q) (e : Expr) (he : optionDisallowWhen q c = some e) :
    ∀ dep ∈ exprFacts e, isCoreQuestion dep = true := by
  have hClosed : (Core.questions.all fun q' =>
      (Choice.all q').all fun ch =>
        match optionDisallowWhen q' ch with
        | none => true
        | some expr => (exprFacts expr).all isCoreQuestion) = true := by
    decide +kernel
  have hq' := List.all_eq_true.mp hClosed q (List.contains_iff_mem.mp hq)
  have hc' := List.all_eq_true.mp hq' c (Choice.mem_all q c)
  rw [he] at hc'
  exact List.all_eq_true.mp hc'

theorem L8_criterion_projection (c : Criterion) (hc : c ∈ Core.criteria)
    (envFull envCore : Env) (hAgree : ∀ q, isCoreQuestion q = true → envFull q = envCore q) :
    evalCriterion envFull c = evalCriterion envCore c :=
  L5_criterion_locality c envFull envCore (fun q hq => hAgree q (L8_core_criterion_facts c hc q hq))

private def normStep (raw : Env) (state : List FactId × Env) (q : FactId) : List FactId × Env :=
  if q == .S01 then state
  else if questionShouldShow state.2 q then
    (q :: state.1, state.2.set q (sanitizeChoice state.2 q (raw q)))
  else
    state

private theorem questionShouldShow_congr (q : FactId) (hq : isCoreQuestion q = true)
    (curF curC : Env) (hCur : ∀ dep, isCoreQuestion dep = true → curF dep = curC dep) :
    questionShouldShow curF q = questionShouldShow curC q := by
  unfold questionShouldShow
  have hWhen : eval curF (questionWhen q) = eval curC (questionWhen q) :=
    L5_eval_locality (questionWhen q) curF curC
      (fun dep hdep => hCur dep (L8_core_questionWhen_facts q hq dep hdep))
  rw [hWhen]
  cases hSkip : questionSkipWhen q with
  | none => rfl
  | some s =>
    have hS : eval curF s = eval curC s :=
      L5_eval_locality s curF curC
        (fun dep hdep => hCur dep (L8_core_questionSkip_facts q hq s hSkip dep hdep))
    dsimp only
    rw [hS]

private theorem sanitizeChoice_congr (q : FactId) (hq : isCoreQuestion q = true)
    (curF curC : Env) (hCur : ∀ dep, isCoreQuestion dep = true → curF dep = curC dep)
    (v : Option (Choice q)) :
    sanitizeChoice curF q v = sanitizeChoice curC q v := by
  cases v with
  | none => rfl
  | some c =>
    unfold sanitizeChoice
    dsimp only
    have hD : optionDisallowed curF q c = optionDisallowed curC q c := by
      unfold optionDisallowed
      split
      · rfl
      · rename_i e hDis
        have hE : eval curF e = eval curC e :=
          L5_eval_locality e curF curC
            (fun dep hdep => hCur dep (L8_core_optionDisallow_facts q hq c e hDis dep hdep))
        rw [hE]
    rw [hD]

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
        have hShowEq : questionShouldShow curF q = questionShouldShow curC q :=
          questionShouldShow_congr q hCore curF curC hCur
        simp only [normStep, hNotS01, Bool.false_eq_true, ↓reduceIte, hShowEq]
        by_cases hShow : questionShouldShow curC q = true
        · simp only [hShow, ↓reduceIte]
          apply ih (q :: visF) (q :: visC)
            (curF.set q (sanitizeChoice curF q (rawFull q)))
            (curC.set q (sanitizeChoice curC q (rawCore q)))
          · simp [hCore, hVis]
          · intro q' hq'
            by_cases hqq' : q' = q
            · subst hqq'
              simp only [Env.set_same]
              rw [hRaw q' hq']
              exact sanitizeChoice_congr q' hq' curF curC hCur (rawCore q')
            · simp [hqq', hCur q' hq']
        · have hShowF : questionShouldShow curC q = false := Bool.eq_false_iff.mpr hShow
          simp only [hShowF, Bool.false_eq_true, ↓reduceIte]
          exact ih visF visC curF curC hVis hCur
    · have hNotCore : isCoreQuestion q = false := Bool.eq_false_iff.mpr hCore
      simp only [List.foldl_cons, List.filter_cons, hNotCore, Bool.false_eq_true, ↓reduceIte]
      have hNotS01 : (q == .S01) = false := by
        by_cases h : q = .S01
        · subst h; exact absurd (by decide : isCoreQuestion .S01 = true) hCore
        · exact beq_false_of_ne h
      simp only [normStep, hNotS01, Bool.false_eq_true, ↓reduceIte]
      split
      · apply ih (q :: visF) visC (curF.set q (sanitizeChoice curF q (rawFull q))) curC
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
  exact ⟨hCrit, hFilterMap, hSanc⟩

/-- L8 (Main Projection Theorem): For any raw input `rawFull` and any `rawCore` agreeing
    on the 66 `core` questions (in particular `projectCoreEnv rawFull`), `full -> core`
    preserves `normalize` visibility & answers on all 66 `core` questions,
    the status of all 44 common criteria, and `sanctionRefs` identically.
    (`counts` and `firstThree` are separated because `full` adds 5 AI criteria `AI03–AI07`.) -/
theorem L8_full_to_core_projection (rawFull rawCore : Env)
    (hAgree : ∀ q, isCoreQuestion q = true → rawFull q = rawCore q) :
    let normFull := (normalize Full.questions rawFull).2
    let normCore := (normalize Core.questions rawCore).2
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
      (assess normCore Core.criteria allSanctionGuides).2 :=
  L8_full_to_core_projection rawFull (projectCoreEnv rawFull) (fun q hq => by
    simp [projectCoreEnv, hq])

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
    have hList : eval env (.ref .aiListSignal) =
        triAnd (eval env (.ref .aiRegulatedRole)) (evalInSet env .A09 ⟨.match, [.exclusion]⟩) := by
      unfold eval; rw [eval_ref_unfold]
      simp only [catalogPredEnv, catalogPredDef, evalStep, evalStep.evalAll, Expr.inMany, triAnd_true_left]
    have hUnf : eval env (.ref .aiTransition) =
        triAnd (eval env (.ref .aiRegulatedRole))
          (triOr (evalInSet env .A06 ⟨.old, []⟩)
            (triAnd (eval env (.ref .aiRegulatedRole)) (evalInSet env .A09 ⟨.match, [.exclusion]⟩))) := by
      unfold eval; rw [eval_ref_unfold]
      simp only [catalogPredEnv, catalogPredDef, evalStep, evalStep.evalAll, evalStep.evalAny,
        Expr.is, triAnd_true_left, triOr_false_left]
      change triAnd (eval env (.ref .aiRegulatedRole))
        (triOr (evalInSet env .A06 ⟨.old, []⟩) (eval env (.ref .aiListSignal))) = _
      rw [hList]
      rfl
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
      unfold eval; rw [evalWith_eq_evalStep]
      simp only [critAI04, normAI04, Criterion.ofPrimaryNorm, evalStep, evalStep.evalAny, Expr.is, triOr_false_left]
    rw [evalCriterion_def]
    have hScope4 : eval env critAI04.scope = eval env (.ref .aiNotify) := rfl
    have hEx4 : eval env critAI04.exempt = .f := rfl
    rw [hScope4, hEx4, hRev4, hn, hT, L3_review_iff]
    exact ⟨rfl, rfl, by cases evalInSet env .A08 ⟨.high, []⟩ <;> rfl⟩

theorem L15_guidance_full {α : Type} (env : Env) (guidance empty : α) :
    (assess env Full.criteria allSanctionGuides, guidance).1 =
    (assess env Full.criteria allSanctionGuides, empty).1 := rfl

def legacyFull : List Criterion := Full.criteria.filter (fun c => c.id != .AN07)

theorem L16_status_full (e : Env) (org : e .S03 = some (.known .org)) (live : e .S04 = some (.known .live))
    (hCon : ConsistentV12Facts e) :
    legacyFull.map (fun c => (c.id, evalCriterion e c)) =
    legacyFull.map (fun c => (c.id, evalCriterionWith v12Env e (v12Rule c))) := by
  have hAllExpr := L16_eval_eq e org live hCon
  have hSplit : legacyFull = legacy.take 33 ++ Law.AI.criteria ++ legacy.drop 33 := rfl
  have hLeg : legacy = legacy.take 33 ++ legacy.drop 33 := rfl
  have hCoreEq := L16_status e org live hCon
  rw [hLeg, List.map_append, List.map_append] at hCoreEq
  have hLen : ((legacy.take 33).map (fun c => (c.id, evalCriterion e c))).length =
      ((legacy.take 33).map (fun c => (c.id, evalCriterionWith v12Env e (v12Rule c)))).length := by
    simp only [List.length_map]
  have hTake : (legacy.take 33).map (fun c => (c.id, evalCriterion e c)) =
      (legacy.take 33).map (fun c => (c.id, evalCriterionWith v12Env e (v12Rule c))) :=
    (List.append_inj hCoreEq hLen).1
  have hDrop : (legacy.drop 33).map (fun c => (c.id, evalCriterion e c)) =
      (legacy.drop 33).map (fun c => (c.id, evalCriterionWith v12Env e (v12Rule c))) :=
    (List.append_inj hCoreEq hLen).2
  have hAiEq : Law.AI.criteria = [critAI03, critAI04, critAI05, critAI06, critAI07] := rfl
  have hAI : Law.AI.criteria.map (fun c => (c.id, evalCriterion e c)) =
      Law.AI.criteria.map (fun c => (c.id, evalCriterionWith v12Env e (v12Rule c))) := by
    rw [hAiEq]
    apply List.map_congr_left
    intro c hc
    simp only [List.mem_cons, List.not_mem_nil, or_false] at hc
    rcases hc with rfl | rfl | rfl | rfl | rfl
    · exact L16_same_crit e hAllExpr critAI03 rfl
    · exact L16_same_crit e hAllExpr critAI04 rfl
    · exact L16_same_crit e hAllExpr critAI05 rfl
    · exact L16_same_crit e hAllExpr critAI06 rfl
    · exact L16_same_crit e hAllExpr critAI07 rfl
  rw [hSplit, List.map_append, List.map_append, hTake, hAI, hDrop]
  simp only [List.map_append]

theorem L16_order_and_refs_full (e : Env) (org : e .S03 = some (.known .org))
    (live : e .S04 = some (.known .live)) (hCon : ConsistentV12Facts e) :
    let old := legacyFull.map fun c => (c.id, evalCriterionWith v12Env e (v12Rule c))
    let current := assess e Full.criteria allSanctionGuides
    (current.1.2.2, current.2) =
      (computeFirstThree legacyFull (fun r => old.lookup r),
       computeSanctionRefs e allSanctionGuides (fun r => old.lookup r)) := by
  dsimp only [assess, summarize]
  rw [← L16_status_full e org live hCon]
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

/-! ## L19: Structural Elimination of All 4 Legacy Contradictions (V1–V4) -/

inductive LegacyConflictId where
  | V1 | V2 | V3 | V4
  deriving DecidableEq, Repr

def legacyConflictWhen : LegacyConflictId → Expr
  | .V1 => .all [Expr.is .P03 .y, Expr.inMany .P02 .both [.proc], Expr.is .E03 .n]
  | .V2 => .all [Expr.is .D06 .n, .any [Expr.is .X01 .abroad, Expr.is .X03 .y]]
  | .V3 => .all [Expr.is .X04 .y, Expr.is .A01 .y]
  | .V4 => .all [Expr.is .C01 .n, Expr.is .X01 .fzone]

private theorem foldl_normStep_preserves_not_mem (raw : Env) (qs : List FactId)
    (q : FactId) (hq : q ∉ qs) (vis : List FactId) (cur : Env) :
    (qs.foldl (normStep raw) (vis, cur)).2 q = cur q := by
  induction qs generalizing vis cur with
  | nil => rfl
  | cons x xs ih =>
    have hne : q ≠ x := fun h => hq (h ▸ List.mem_cons_self ..)
    have hnot : q ∉ xs := fun h => hq (List.mem_cons_of_mem _ h)
    simp only [List.foldl_cons]
    rw [ih hnot]
    unfold normStep
    split
    · rfl
    · split
      · simp [Env.set_other, hne]
      · rfl

/-! Proof of structural impossibility of all legacy contradictions after normalization. -/
private theorem foldl_normStep_char (raw : Env) :
    ∀ (qs : List FactId), qs.Pairwise (fun a b => a.index < b.index) →
    ∀ (vis : List FactId) (cur : Env),
      (∀ q ∈ qs, q ≠ .S01 → cur q = none) →
      let final := (qs.foldl (normStep raw) (vis, cur)).2
      (∀ q ∉ qs, final q = cur q) ∧
      (∀ q ∈ qs, q ≠ .S01 →
        final q = if questionShouldShow final q then sanitizeChoice final q (raw q) else none) := by
  intro qs
  induction qs with
  | nil =>
    intro _ vis cur _
    exact ⟨fun _ _ => rfl, fun _ h => nomatch h⟩
  | cons x xs ih =>
    intro hSorted vis cur hNone
    simp only [List.pairwise_cons] at hSorted
    have hxNotInXs : x ∉ xs := fun h => Nat.lt_irrefl _ (hSorted.1 x h)
    have hNextNone : ∀ q ∈ xs, q ≠ .S01 → (normStep raw (vis, cur) x).2 q = none := by
      intro q hq hneS01
      have hneX : q ≠ x := fun h => hxNotInXs (h ▸ hq)
      have hOrig := hNone q (List.mem_cons_of_mem _ hq) hneS01
      unfold normStep
      split
      · exact hOrig
      · split
        · simp [Env.set_other, hneX, hOrig]
        · exact hOrig
    have hIH := ih hSorted.2 (normStep raw (vis, cur) x).1 (normStep raw (vis, cur) x).2 hNextNone
    dsimp only at hIH ⊢
    refine ⟨?_, ?_⟩
    · intro q hqNot
      have hneX : q ≠ x := fun h => hqNot (h ▸ List.mem_cons_self ..)
      have hnotXs : q ∉ xs := fun h => hqNot (List.mem_cons_of_mem _ h)
      simp only [List.foldl_cons]
      rw [hIH.1 q hnotXs]
      unfold normStep
      split
      · rfl
      · split
        · simp [Env.set_other, hneX]
        · rfl
    · intro q hqMem hqNotS01
      simp only [List.foldl_cons]
      rcases List.mem_cons.mp hqMem with hEqx | hqXs
      · subst q
        rw [hIH.1 x hxNotInXs]
        have hLtAgree : ∀ d : FactId, d.index < x.index →
            ((x :: xs).foldl (normStep raw) (vis, cur)).2 d = cur d := by
          intro d hd
          apply foldl_normStep_preserves_not_mem raw (x :: xs) d
          intro hMemD
          rcases List.mem_cons.mp hMemD with rfl | hInXs
          · exact Nat.lt_irrefl _ hd
          · exact Nat.lt_asymm hd (hSorted.1 d hInXs)
        have hShowEq : questionShouldShow cur x =
            questionShouldShow ((x :: xs).foldl (normStep raw) (vis, cur)).2 x := by
          unfold questionShouldShow
          have hW : eval cur (questionWhen x) =
              eval ((x :: xs).foldl (normStep raw) (vis, cur)).2 (questionWhen x) := by
            apply L5_eval_locality
            intro d hd
            have hIdx := List.all_eq_true.mp (questionWhen_forward_dag x) d hd
            simp only [decide_eq_true_eq] at hIdx
            exact (hLtAgree d hIdx).symm
          rw [hW]
          cases hSk : questionSkipWhen x with
          | none => rfl
          | some s =>
            have hS : eval cur s =
                eval ((x :: xs).foldl (normStep raw) (vis, cur)).2 s := by
              apply L5_eval_locality
              intro d hd
              have hSkDag := questionSkipWhen_forward_dag x
              rw [hSk] at hSkDag
              have hIdx := List.all_eq_true.mp hSkDag d hd
              simp only [decide_eq_true_eq] at hIdx
              exact (hLtAgree d hIdx).symm
            dsimp only
            rw [hS]
        have hSanEq : sanitizeChoice cur x (raw x) =
            sanitizeChoice ((x :: xs).foldl (normStep raw) (vis, cur)).2 x (raw x) := by
          cases hRaw : raw x with
          | none => rfl
          | some ch =>
            unfold sanitizeChoice
            dsimp only
            have hD : optionDisallowed cur x ch =
                optionDisallowed ((x :: xs).foldl (normStep raw) (vis, cur)).2 x ch := by
              unfold optionDisallowed
              split
              · rfl
              · rename_i e hDis
                have hE : eval cur e =
                    eval ((x :: xs).foldl (normStep raw) (vis, cur)).2 e := by
                  apply L5_eval_locality
                  intro d hd
                  have hDisDag := optionDisallowWhen_forward_dag x ch
                  rw [hDis] at hDisDag
                  have hIdx := List.all_eq_true.mp hDisDag d hd
                  simp only [decide_eq_true_eq] at hIdx
                  exact (hLtAgree d hIdx).symm
                rw [hE]
            rw [hD]
        simp only [List.foldl_cons] at hShowEq hSanEq
        have hNotS01B : (x == .S01) = false := beq_false_of_ne hqNotS01
        have hStep : (normStep raw (vis, cur) x).2 x =
            if questionShouldShow cur x = true then sanitizeChoice cur x (raw x) else cur x := by
          unfold normStep
          simp only [hNotS01B, Bool.false_eq_true, ↓reduceIte]
          by_cases hShow : questionShouldShow cur x = true <;> simp [hShow, Env.set_same]
        rw [hStep]
        by_cases hShow : questionShouldShow cur x = true
        · have hShowFin : questionShouldShow (List.foldl (normStep raw) (normStep raw (vis, cur) x) xs).2 x = true := by
            rw [← hShowEq]; exact hShow
          simp only [hShow, hShowFin, ↓reduceIte, hSanEq]
        · have hShowF : questionShouldShow cur x = false := Bool.eq_false_iff.mpr hShow
          have hShowFin : questionShouldShow (List.foldl (normStep raw) (normStep raw (vis, cur) x) xs).2 x = false := by
            rw [← hShowEq]; exact hShowF
          simp only [hShowF, hShowFin, Bool.false_eq_true, ↓reduceIte,
            hNone x (List.mem_cons_self ..) hqNotS01]
      · exact hIH.2 q hqXs hqNotS01

private theorem normalize_some_spec (questions : List FactId)
    (hSorted : questions.Pairwise (fun a b => a.index < b.index))
    (raw : Env) (q : FactId) (hq : q ≠ .S01) (c : Choice q)
    (hNorm : (normalize questions raw).2 q = some c) :
    questionShouldShow (normalize questions raw).2 q = true ∧
    optionDisallowed (normalize questions raw).2 q c = false := by
  unfold normalize at hNorm ⊢
  cases hS01 : raw .S01 with
  | none => simp [hS01, Env.set_other _ _ _ _ hq, Env.empty] at hNorm
  | some ch =>
    cases ch with
    | u => simp [hS01, Env.set_other _ _ _ _ hq, Env.empty] at hNorm
    | known v =>
      cases v with
      | n => simp [hS01, Env.set_other _ _ _ _ hq, Env.empty] at hNorm
      | y =>
        simp only [hS01] at hNorm ⊢
        have hInitNone : ∀ q' ∈ questions, q' ≠ .S01 →
            (Env.empty.set .S01 (some (.known .y))) q' = none := by
          intro q' _ hne
          simp [Env.set_other, hne, Env.empty]
        have hChar := foldl_normStep_char raw questions hSorted [.S01]
          (Env.empty.set .S01 (some (.known .y))) hInitNone
        change (questions.foldl (normStep raw) ([.S01], Env.empty.set .S01 (some (.known .y)))).2 q = some c at hNorm
        by_cases hIn : q ∈ questions
        · have hQ := hChar.2 q hIn hq
          rw [hNorm] at hQ
          by_cases hShow : questionShouldShow
              (questions.foldl (normStep raw) ([.S01], Env.empty.set .S01 (some (.known .y)))).2 q = true
          · rw [if_pos hShow] at hQ
            cases hRawQ : raw q with
            | none => simp [hRawQ, sanitizeChoice] at hQ
            | some c0 =>
              simp only [hRawQ, sanitizeChoice] at hQ
              by_cases hDis : optionDisallowed
                  (questions.foldl (normStep raw) ([.S01], Env.empty.set .S01 (some (.known .y)))).2 q c0 = true
              · simp [hDis] at hQ
              · simp only [hDis, Bool.false_eq_true, ↓reduceIte] at hQ
                injection hQ with hcEq
                subst hcEq
                exact ⟨hShow, Bool.eq_false_iff.mpr hDis⟩
          · simp [hShow] at hQ
        · have hOut := hChar.1 q hIn
          rw [hNorm, Env.set_other _ _ _ _ hq] at hOut
          simp [Env.empty] at hOut

private theorem eval_all3_eq_t (env : Env) (e1 e2 e3 : Expr) :
    eval env (.all [e1, e2, e3]) = .t →
    eval env e1 = .t ∧ eval env e2 = .t ∧ eval env e3 = .t := by
  intro h
  have hU : eval env (.all [e1, e2, e3]) = triAnd (triAnd (eval env e1) (eval env e2)) (eval env e3) := by
    unfold eval; rw [evalWith_eq_evalStep]
    simp only [evalStep, evalStep.evalAll, triAnd_true_left]
    simp only [← evalWith_eq_evalStep]
  rw [hU] at h
  generalize eval env e1 = v1 at h
  generalize eval env e2 = v2 at h
  generalize eval env e3 = v3 at h
  cases v1 <;> cases v2 <;> cases v3 <;> first | exact ⟨rfl, rfl, rfl⟩ | simp [triAnd] at h

private theorem eval_all2_eq_t (env : Env) (e1 e2 : Expr) :
    eval env (.all [e1, e2]) = .t → eval env e1 = .t ∧ eval env e2 = .t := by
  intro h
  have hU : eval env (.all [e1, e2]) = triAnd (eval env e1) (eval env e2) := by
    unfold eval; rw [evalWith_eq_evalStep]
    simp only [evalStep, evalStep.evalAll, triAnd_true_left]
    simp only [← evalWith_eq_evalStep]
  rw [hU] at h
  generalize eval env e1 = v1 at h
  generalize eval env e2 = v2 at h
  cases v1 <;> cases v2 <;> first | exact ⟨rfl, rfl⟩ | simp [triAnd] at h

private theorem eval_any2_eq_t (env : Env) (e1 e2 : Expr) :
    eval env (.any [e1, e2]) = .t → eval env e1 = .t ∨ eval env e2 = .t := by
  intro h
  have hU : eval env (.any [e1, e2]) = triOr (eval env e1) (eval env e2) := by
    unfold eval; rw [evalWith_eq_evalStep]
    simp only [evalStep, evalStep.evalAny, triOr_false_left]
    simp only [← evalWith_eq_evalStep]
  rw [hU] at h
  generalize eval env e1 = v1 at h
  generalize eval env e2 = v2 at h
  cases v1 <;> cases v2 <;> first | exact Or.inl rfl | exact Or.inr rfl | simp [triOr] at h

private theorem eval_all4_last_is (env : Env) (e1 e2 e3 : Expr) (q : FactId) (v : KnownChoice q) :
    eval env (.all [e1, e2, e3, Expr.is q v]) = .t → evalInSet env q ⟨v, []⟩ = .t := by
  intro h
  have hU : eval env (.all [e1, e2, e3, Expr.is q v]) =
      triAnd (triAnd (triAnd (eval env e1) (eval env e2)) (eval env e3)) (evalInSet env q ⟨v, []⟩) := by
    unfold eval; rw [evalWith_eq_evalStep]
    simp only [evalStep, evalStep.evalAll, Expr.is, triAnd_true_left]
    simp only [← evalWith_eq_evalStep]
  rw [hU] at h
  generalize eval env e1 = v1 at h
  generalize eval env e2 = v2 at h
  generalize eval env e3 = v3 at h
  generalize evalInSet env q ⟨v, []⟩ = v4 at h ⊢
  cases v1 <;> cases v2 <;> cases v3 <;> cases v4 <;> first | rfl | simp [triAnd] at h

/-- L19: After `normalize` on any sorted question list (`Full.questions` or `Core.questions`),
    all four legacy contradiction conditions V1–V4 are structurally impossible (`≠ .t`) for EVERY raw input. -/
theorem L19_zero_contradictions (questions : List FactId)
    (hSorted : questions.Pairwise (fun a b => a.index < b.index))
    (raw : Env) (cid : LegacyConflictId) :
    eval (normalize questions raw).2 (legacyConflictWhen cid) ≠ .t := by
  intro hT
  let norm := (normalize questions raw).2
  change eval norm (legacyConflictWhen cid) = .t at hT
  cases cid with
  | V1 =>
    have ⟨hp3, hp2, he3⟩ := eval_all3_eq_t norm _ _ _ hT
    have hP03 : norm .P03 = some (.known .y) := (read_true norm .P03 .y).mp hp3
    have hE03 : norm .E03 = some (.known .n) := (read_true norm .E03 .n).mp he3
    have hShowP03 := (normalize_some_spec questions hSorted raw .P03 (by decide) (.known .y) hP03).1
    have hShowE03 := (normalize_some_spec questions hSorted raw .E03 (by decide) (.known .n) hE03).1
    simp only [questionShouldShow, questionSkipWhen, Bool.and_eq_true, beq_iff_eq] at hShowP03 hShowE03
    have hPers : eval norm (.ref .personal) = .t := hShowP03.1
    have hNotSkip : eval norm (.ref .flowDirectSensitive) ≠ .t := by
      simpa using hShowE03.2
    have hFlow : eval norm (.ref .flowDirectSensitive) = .t := by
      unfold eval; rw [eval_ref_unfold]
      simp only [catalogPredEnv, catalogPredDef, evalStep, evalStep.evalAll, Expr.is, Expr.inMany,
        triAnd_true_left]
      change triAnd (eval norm (.ref .sensitive)) (eval norm (Expr.inMany .P02 .both [.proc])) = .t
      have hSens : eval norm (.ref .sensitive) = .t := by
        unfold eval; rw [eval_ref_unfold]
        simp only [catalogPredEnv, catalogPredDef, evalStep, evalStep.evalAll, Expr.is, triAnd_true_left]
        change triAnd (eval norm (.ref .personal)) (eval norm (Expr.is .P03 .y)) = .t
        rw [hPers, hp3]; rfl
      rw [hSens, hp2]; rfl
    exact hNotSkip hFlow
  | V2 =>
    have ⟨hd6, hxb⟩ := eval_all2_eq_t norm _ _ hT
    have hD06 : norm .D06 = some (.known .n) := (read_true norm .D06 .n).mp hd6
    have hShowD06 := (normalize_some_spec questions hSorted raw .D06 (by decide) (.known .n) hD06).1
    simp only [questionShouldShow, questionSkipWhen, Bool.and_eq_true, beq_iff_eq] at hShowD06
    have hNotSkip : eval norm (.ref .xBorderSpecialImplied) ≠ .t := by
      simpa using hShowD06.2
    have hXbOr := eval_any2_eq_t norm _ _ hxb
    have hPers : eval norm (.ref .personal) = .t := by
      rcases hXbOr with hx1 | hx3
      · have hX01 : norm .X01 = some (.known .abroad) := (read_true norm .X01 .abroad).mp hx1
        have hShow := (normalize_some_spec questions hSorted raw .X01 (by decide) (.known .abroad) hX01).1
        unfold questionShouldShow at hShow
        exact ((Bool.and_eq_true _ _).mp hShow).1 |> beq_iff_eq.mp
      · have hX03 : norm .X03 = some (.known .y) := (read_true norm .X03 .y).mp hx3
        have hShow := (normalize_some_spec questions hSorted raw .X03 (by decide) (.known .y) hX03).1
        unfold questionShouldShow at hShow
        exact ((Bool.and_eq_true _ _).mp hShow).1 |> beq_iff_eq.mp
    have hImplied : eval norm (.ref .xBorderSpecialImplied) = .t := by
      unfold eval; rw [eval_ref_unfold]
      simp only [catalogPredEnv, catalogPredDef, evalStep, evalStep.evalAll, evalStep.evalAny,
        Expr.is, triAnd_true_left, triOr_false_left]
      change triAnd (eval norm (.ref .personal))
          (triOr (eval norm (Expr.is .X01 .abroad)) (eval norm (Expr.is .X03 .y))) = .t
      rw [hPers]
      rcases hXbOr with hx1 | hx3
      · rw [hx1]; cases eval norm (Expr.is .X03 .y) <;> rfl
      · rw [hx3]; cases eval norm (Expr.is .X01 .abroad) <;> rfl
    exact hNotSkip hImplied
  | V3 =>
    have ⟨hx4, ha1⟩ := eval_all2_eq_t norm _ _ hT
    have hX04 : norm .X04 = some (.known .y) := (read_true norm .X04 .y).mp hx4
    have hA01 : norm .A01 = some (.known .y) := (read_true norm .A01 .y).mp ha1
    have hShowX04 := (normalize_some_spec questions hSorted raw .X04 (by decide) (.known .y) hX04).1
    unfold questionShouldShow at hShowX04
    have hWhenX04 : eval norm (questionWhen .X04) = .t :=
      beq_iff_eq.mp ((Bool.and_eq_true _ _).mp hShowX04).1
    have hA01N_tri : evalInSet norm .A01 ⟨.n, []⟩ = .t :=
      eval_all4_last_is norm (.ref .xBorder) (.ref .cloud) (.ref .isOrg) .A01 .n hWhenX04
    have hA01N : norm .A01 = some (.known .n) := (read_true norm .A01 .n).mp hA01N_tri
    rw [hA01] at hA01N
    cases hA01N
  | V4 =>
    have ⟨hc1, hx1⟩ := eval_all2_eq_t norm _ _ hT
    have hX01 : norm .X01 = some (.known .fzone) := (read_true norm .X01 .fzone).mp hx1
    have hNotDis := (normalize_some_spec questions hSorted raw .X01 (by decide) (.known .fzone) hX01).2
    have hFact : optionDisallowWhen .X01 (.known .fzone) = some (Expr.is .C01 .n) := rfl
    unfold optionDisallowed at hNotDis
    rw [hFact] at hNotDis
    dsimp only at hNotDis
    have hEqTrue : (eval norm (Expr.is .C01 .n) == .t) = true := by
      rw [hc1]; rfl
    rw [hEqTrue] at hNotDis
    cases hNotDis

private def isIndexSorted : List FactId → Bool
  | [] => true
  | [_] => true
  | a :: b :: rest => Decidable.decide (a.index < b.index) && isIndexSorted (b :: rest)

private theorem isIndexSorted_head_lt :
    ∀ (x : FactId) (xs : List FactId),
      isIndexSorted (x :: xs) = true → ∀ y ∈ xs, x.index < y.index
  | _, [], _, _, hy => nomatch hy
  | x, z :: zs, h, y, hy => by
    simp only [isIndexSorted, Bool.and_eq_true, decide_eq_true_eq] at h
    rcases List.mem_cons.mp hy with rfl | hy'
    · exact h.1
    · exact Nat.lt_trans h.1 (isIndexSorted_head_lt z zs h.2 y hy')

private theorem isIndexSorted_pairwise :
    ∀ xs : List FactId, isIndexSorted xs = true → xs.Pairwise (fun a b => a.index < b.index)
  | [], _ => .nil
  | [_], _ => List.pairwise_singleton _ _
  | x :: z :: zs, h => by
    have hHead : ∀ y ∈ z :: zs, x.index < y.index := isIndexSorted_head_lt x (z :: zs) h
    simp only [isIndexSorted, Bool.and_eq_true] at h
    exact List.Pairwise.cons hHead (isIndexSorted_pairwise (z :: zs) h.2)

theorem L19_full_zero_contradictions (raw : Env) (cid : LegacyConflictId) :
    eval (normalize Full.questions raw).2 (legacyConflictWhen cid) ≠ .t :=
  L19_zero_contradictions Full.questions (isIndexSorted_pairwise _ (by decide)) raw cid

theorem L19_core_zero_contradictions (raw : Env) (cid : LegacyConflictId) :
    eval (normalize Core.questions raw).2 (legacyConflictWhen cid) ≠ .t :=
  L19_zero_contradictions Core.questions (isIndexSorted_pairwise _ (by decide)) raw cid

end Policy.Proofs
