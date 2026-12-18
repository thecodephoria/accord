import Law.Data
import Law.Personal
import Law.Cyber
import Law.AI
import Law.References
import Law.Schedule

namespace Policy.Core

open Decide Sources Law.Personal Law.Cyber

def questions := FactId.all.filter fun q =>
  ![FactId.A05, .A06, .A07, .A08, .A09, .A10, .A11, .A12].contains q

def criteria := [critSC01] ++ Law.Data.criteria ++
  [critCN01, critCN02, critCN03, critCN04, critCN05, critCN06, critCN07, critCN08, critCN09, critCN10,
   critHS01, critHS02, critHS03, critHS04, critHS05,
   critCL01, critCL02, critCL03, critCL04, critCL05, critCL06, critCL07,
   critAI01, critAI02, critAI08, critXB01,
   critAN01, critAN02, critAN03, critAN04, critAN05, critAN06, critAN07, critHT01, critHT02, critHT03]

def sources := p0CriteriaSources ++ p0SanctionSources

def startDate : IsoDate := { year := 2026, month := 12, day := 18 }
def endDate : IsoDate := { year := 2027, month := 7, day := 1 }

def dateKey (d : IsoDate) := d.year * 10000 + d.month * 100 + d.day

def validDay (day : IsoDate) : Prop :=
  dateKey startDate ≤ dateKey day ∧ dateKey day < dateKey endDate

def closed : Bool :=
  let ids := criteria.map (·.id)
  let known := fun q => questions.contains q
  questions.length == 66 && ids.length == 44 && ids.eraseDups == ids &&
  sources.length == 11 && !sources.contains .Z &&
  questions.all (fun q => (exprFacts (questionWhen q)).all known) &&
  questions.all (fun q => match questionSkipWhen q with | none => true | some s => (exprFacts s).all known) &&
  questions.all (fun q => (Choice.all q).all fun c =>
    match optionDisallowWhen q c with | none => true | some e => (exprFacts e).all known) &&
  allSanctionGuides.map (·.rule) == [.CN05, .CN06, .HS02, .XB01, .DL01] &&
  allSanctionGuides.all (fun g => ids.contains g.rule && p0SanctionSources.contains g.source) &&
  criteria.all fun c =>
    ![RuleId.AI03, .AI04, .AI05, .AI06, .AI07].contains c.id &&
    (criterionFacts c).all known && c.cites.all (fun cite => p0CriteriaSources.contains cite.source) &&
    c.scope.validArity && c.exempt.validArity && c.review.validArity && c.check.validArity &&
  questions.all (fun q => match questionSkipWhen q with | none => true | some s => s.validArity) &&
  questions.all (fun q => (Choice.all q).all fun c =>
    match optionDisallowWhen q c with | none => true | some e => e.validArity)

end Policy.Core

namespace Policy.Full

open Decide Sources Law.Personal Law.Cyber Law.AI

def questions := FactId.all

def criteria := [critSC01] ++ Law.Data.criteria ++
  [critCN01, critCN02, critCN03, critCN04, critCN05, critCN06, critCN07, critCN08, critCN09, critCN10,
   critHS01, critHS02, critHS03, critHS04, critHS05,
   critCL01, critCL02, critCL03, critCL04, critCL05, critCL06, critCL07,
   critAI01, critAI02, critAI08, critAI03, critAI04, critAI05, critAI06, critAI07, critXB01,
   critAN01, critAN02, critAN03, critAN04, critAN05, critAN06, critAN07, critHT01, critHT02, critHT03]

def criteriaSources := p0CriteriaSources ++ p1CriteriaSources

def sources := p0CriteriaSources ++ p0SanctionSources ++ p1CriteriaSources

def startDate : IsoDate := Policy.Core.startDate
def endDate : IsoDate := Policy.Core.endDate

def closed : Bool :=
  let ids := criteria.map (·.id)
  let known := fun q => questions.contains q
  questions.length == 74 && ids.length == 49 && ids.eraseDups == ids &&
  sources.length == 14 && !sources.contains .Z &&
  questions.all (fun q => (exprFacts (questionWhen q)).all known) &&
  questions.all (fun q => match questionSkipWhen q with | none => true | some s => (exprFacts s).all known) &&
  questions.all (fun q => (Choice.all q).all fun c =>
    match optionDisallowWhen q c with | none => true | some e => (exprFacts e).all known) &&
  allSanctionGuides.map (·.rule) == [.CN05, .CN06, .HS02, .XB01, .DL01] &&
  allSanctionGuides.all (fun g => ids.contains g.rule && p0SanctionSources.contains g.source) &&
  criteria.all fun c =>
    (criterionFacts c).all known && c.cites.all (fun cite => criteriaSources.contains cite.source) &&
    c.scope.validArity && c.exempt.validArity && c.review.validArity && c.check.validArity &&
  questions.all (fun q => match questionSkipWhen q with | none => true | some s => s.validArity) &&
  questions.all (fun q => (Choice.all q).all fun c =>
    match optionDisallowWhen q c with | none => true | some e => e.validArity)

end Policy.Full

namespace Policy.Decide

def countResults (results : List (RuleId × Result)) : List (String × Nat) :=
  Result.all.map fun res =>
    (res.toCode, results.foldl (fun acc (_, r) => if r == res then acc + 1 else acc) 0)

def summarize (criteria : List Criterion) (results : List (RuleId × Result)) :=
  (results, countResults results, computeFirstThree criteria (fun id => results.lookup id))

def assess (env : Env) (criteria : List Criterion) (guides : List SanctionGuide) :=
  let results := criteria.map fun c => (c.id, evalCriterion env c)
  (summarize criteria results, computeSanctionRefs env guides (fun id => results.lookup id))

end Policy.Decide
