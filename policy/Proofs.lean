/-
  Foundational machine-checked proofs for DEV02 (L1–L5) and cross-domain
  interaction properties on the first modeled cluster (DL01–DL07, XB01, AN03).

  All proofs are total and complete, relying solely on standard Lean 4 logic.
-/
import Model
import Sources
import Decide
import Law.Data
import Law.Personal
import Law.Cyber

namespace Policy.Proofs

open Policy
open Policy.Decide
open Policy.Law.Data
open Policy.Law.Personal
open Policy.Law.Cyber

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

end Policy.Proofs
