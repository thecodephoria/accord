/-
  Policy bundle exporter (`exportPolicy`) and case evaluator (`evalCases`)
  for dev02 and core (SPEC Section 5 & Section 10, schemaVersion=3, manifestVersion=3).

  Includes a pure, zero-dependency FIPS 180-4 SHA-256 implementation over UTF-8
  bytes so `policySha256` and `guidanceSha256` are computed deterministically
  inside Lean 4 without shelling out to external tools.
-/
import Lean.Data.Json
import Model
import Sources
import Decide
import Law.Data
import Law.Personal
import Law.Cyber
import Law.AI
import Proofs

namespace Policy.Export

open Lean
open Policy
open Policy.Sources
open Policy.Decide

/-! ## Pure FIPS 180-4 SHA-256 Implementation (Zero External Dependencies) -/

namespace Sha256

private def K : Array UInt32 :=
  #[ 0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5
   , 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174
   , 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da
   , 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967
   , 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85
   , 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070
   , 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3
   , 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
   ]

private def rotr (x : UInt32) (n : UInt32) : UInt32 :=
  (x >>> n) ||| (x <<< (32 - n))

private def pad (msg : ByteArray) : ByteArray := Id.run do
  let bitLen : UInt64 := (msg.size.toUInt64) * 8
  let mut out := msg.push 0x80
  while out.size % 64 != 56 do
    out := out.push 0x00
  for i in [0:8] do
    let shift : UInt64 := (7 - i).toUInt64 * 8
    out := out.push ((bitLen >>> shift) &&& 0xff).toUInt8
  return out

private def readBE32 (bs : ByteArray) (off : Nat) : UInt32 :=
  let b0 := (bs.get! off).toUInt32 <<< 24
  let b1 := (bs.get! (off + 1)).toUInt32 <<< 16
  let b2 := (bs.get! (off + 2)).toUInt32 <<< 8
  let b3 := (bs.get! (off + 3)).toUInt32
  b0 ||| b1 ||| b2 ||| b3

private def hexDigit (n : UInt32) : Char :=
  let d := (n &&& 0x0f).toNat
  if d < 10 then Char.ofNat ('0'.toNat + d)
  else Char.ofNat ('a'.toNat + (d - 10))

private def wordToHex (w : UInt32) : String := Id.run do
  let mut chars : List Char := []
  for i in [0:8] do
    let shift : UInt32 := (7 - i).toUInt32 * 4
    chars := chars ++ [hexDigit (w >>> shift)]
  return String.ofList chars

/-- Computes lowercase 64-character hexadecimal SHA-256 digest of `msg`. -/
def digestHex (msg : ByteArray) : String := Id.run do
  let padded := pad msg
  let mut h0 : UInt32 := 0x6a09e667
  let mut h1 : UInt32 := 0xbb67ae85
  let mut h2 : UInt32 := 0x3c6ef372
  let mut h3 : UInt32 := 0xa54ff53a
  let mut h4 : UInt32 := 0x510e527f
  let mut h5 : UInt32 := 0x9b05688c
  let mut h6 : UInt32 := 0x1f83d9ab
  let mut h7 : UInt32 := 0x5be0cd19
  let blocks := padded.size / 64
  for blk in [0:blocks] do
    let base := blk * 64
    let mut w : Array UInt32 := Array.replicate 64 0
    for i in [0:16] do
      w := w.set! i (readBE32 padded (base + i * 4))
    for i in [16:64] do
      let wm15 := w[i - 15]!
      let wm2 := w[i - 2]!
      let s0 := (rotr wm15 7) ^^^ (rotr wm15 18) ^^^ (wm15 >>> 3)
      let s1 := (rotr wm2 17) ^^^ (rotr wm2 19) ^^^ (wm2 >>> 10)
      w := w.set! i (w[i - 16]! + s0 + w[i - 7]! + s1)
    let mut a := h0
    let mut b := h1
    let mut c := h2
    let mut d := h3
    let mut e := h4
    let mut f := h5
    let mut g := h6
    let mut h := h7
    for i in [0:64] do
      let s1 := (rotr e 6) ^^^ (rotr e 11) ^^^ (rotr e 25)
      let ch := (e &&& f) ^^^ ((~~~e) &&& g)
      let temp1 := h + s1 + ch + K[i]! + w[i]!
      let s0 := (rotr a 2) ^^^ (rotr a 13) ^^^ (rotr a 22)
      let maj := (a &&& b) ^^^ (a &&& c) ^^^ (b &&& c)
      let temp2 := s0 + maj
      h := g
      g := f
      f := e
      e := d + temp1
      d := c
      c := b
      b := a
      a := temp1 + temp2
    h0 := h0 + a
    h1 := h1 + b
    h2 := h2 + c
    h3 := h3 + d
    h4 := h4 + e
    h5 := h5 + f
    h6 := h6 + g
    h7 := h7 + h
  return wordToHex h0 ++ wordToHex h1 ++ wordToHex h2 ++ wordToHex h3 ++
         wordToHex h4 ++ wordToHex h5 ++ wordToHex h6 ++ wordToHex h7

def digestUtf8Hex (s : String) : String :=
  digestHex s.toUTF8

end Sha256

/-! ## DEV02 Policy Bundle Metadata & Cluster Definition -/

structure BundleMeta where
  schemaVersion : Nat := 3
  manifestVersion : Nat := 3
  guidanceVersion : Nat := 2
  release : String := "vn-2026.12.14-draft.4"
  edition : String := "dev02"
  asOf : String := "2026-12-14"
  validFrom : String := "2026-12-14"
  validUntilExclusive : String := "2027-01-14"
  state : String := "draft"
  reviewed : Bool := false
  enableZ : Bool := false
  reconciledZ : Bool := false
  timezone : String := "Asia/Ho_Chi_Minh"

def dev02Meta : BundleMeta := {}

/-- First modeled cluster in DEV02: DL01–DL07, XB01, AN03. -/
def dev02Criteria : List Criterion :=
  Law.Data.criteria ++ Law.Personal.criteria ++ Law.Cyber.criteria

/-- Active sources referenced by the DEV02 cluster criteria and sanctions (never includes pending Z). -/
def dev02Sources : List SourceId :=
  [.D, .H, .Q, .P, .G, .M, .N, .K, .V, .W]

def dev02Questions : List FactId :=
  FactId.all

def dev02Sanctions : List SanctionGuide :=
  let ruleIds := dev02Criteria.map (·.id)
  allSanctionGuides.filter fun g => ruleIds.contains g.rule

private def profileData (name : String) :
    IO (BundleMeta × List SourceId × List FactId × List Criterion × List SanctionGuide) := do
  match name with
  | "dev02" => return (dev02Meta, dev02Sources, dev02Questions, dev02Criteria, dev02Sanctions)
  | "core" =>
    unless Core.closed do throw <| IO.userError "Invalid core dependencies"
    let bundle := { dev02Meta with
      edition := name
      validFrom := Core.startDate.toString
      validUntilExclusive := Core.endDate.toString
      enableZ := scheduleZ.enableZ
      reconciledZ := scheduleZ.reconciledZ }
    return (bundle, Core.sources, Core.questions, Core.criteria, allSanctionGuides)
  | "full" =>
    unless Full.closed do throw <| IO.userError "Invalid full dependencies"
    let bundle := { dev02Meta with
      edition := name
      validFrom := Full.startDate.toString
      validUntilExclusive := Full.endDate.toString
      enableZ := scheduleZ.enableZ
      reconciledZ := scheduleZ.reconciledZ }
    return (bundle, Full.sources, Full.questions, Full.criteria, allSanctionGuides)
  | _ => throw <| IO.userError s!"Unsupported profile '{name}'"

/-- Mandatory DoD cases that must be verified in DEV02 fixture verification mode. -/
def mandatoryDev02Cases : List String :=
  ["T01", "T12", "T19", "T20", "T26", "T27", "T101", "T103", "T119"]

def statusLabelsJson : Json :=
  Json.mkObj
    [ ("GAP", Json.str "Cần thực hiện")
    , ("UNKNOWN", Json.str "Chưa đủ thông tin")
    , ("REVIEW", Json.str "Cần rà soát riêng")
    , ("OK", Json.str "Đã thực hiện theo tự khai")
    , ("EXEMPT", Json.str "Có ngoại lệ theo tự khai")
    , ("NA", Json.str "Không kích hoạt tiêu chí")
    ]

/-! ## Path Safety & Argument Validation Helpers -/

private def isFlagToken (s : String) : Bool :=
  s.startsWith "-"

private def splitPathSegments (s : String) : List String :=
  ((s.replace "\\" "/").splitOn "/").filter fun seg => !seg.isEmpty

private def collapseDotSegments (segs : List String) : List String :=
  let rec go : List String → List String → List String
    | [], acc => acc.reverse
    | "." :: xs, acc => go xs acc
    | ".." :: xs, [] => go xs []
    | ".." :: xs, _ :: accTail => go xs accTail
    | seg :: xs, acc => go xs (seg :: acc)
  go segs []

private def joinAbsSegments (segs : List String) : System.FilePath :=
  ⟨"/" ++ String.intercalate "/" segs⟩

private def mkAbsLexical (p : System.FilePath) : IO System.FilePath := do
  let absPath ←
    if p.isAbsolute then pure p
    else pure ((← IO.currentDir) / p)
  pure (joinAbsSegments (collapseDotSegments (splitPathSegments absPath.toString)))

/-- Canonicalizes a path even when its leaf or intermediate directories do not yet exist:
    first collapses `.` / `..` lexically against `IO.currentDir`, then resolves the deepest
    existing ancestor via `IO.FS.realPath` and re-appends any non-existent suffix segments. -/
private def resolveDeepestRealPath (p : System.FilePath) : IO System.FilePath := do
  let lex ← mkAbsLexical p
  let segs := splitPathSegments lex.toString
  let rec walk : List String → List String → IO System.FilePath
    | [], suffix =>
      pure (joinAbsSegments (collapseDotSegments suffix))
    | prefixRev, suffix => do
      let candidate := joinAbsSegments prefixRev.reverse
      if ← candidate.pathExists then
        let canon ← IO.FS.realPath candidate
        let combined := collapseDotSegments (splitPathSegments canon.toString ++ suffix)
        pure (joinAbsSegments combined)
      else
        match prefixRev with
        | [] => pure lex
        | last :: rest => walk rest (last :: suffix)
  walk segs.reverse []

/-- Returns lowercased canonical identity keys for safe collision checks on both
    case-sensitive (Linux) and case-insensitive (macOS/Windows) filesystems, covering
    both direct OS `realPath` (when existing) and lexical+deepest-ancestor canonicalization. -/
private def pathIdentityKeys (p : System.FilePath) : IO (List String) := do
  let deep ← resolveDeepestRealPath p
  let k1 := deep.toString.toLower
  if ← p.pathExists then
    let direct ← IO.FS.realPath p
    let k2 := direct.toString.toLower
    if k2 == k1 then pure [k1] else pure [k1, k2]
  else
    pure [k1]

private def protectedRepoDirKeys : IO (List String) := do
  let cwd ← IO.currentDir
  let mut keys : List String := []
  for name in ["data", "fixtures", "policy"] do
    let dirKeys ← pathIdentityKeys (cwd / name)
    for k in dirKeys do
      if !keys.contains k then
        keys := keys ++ [k]
  pure keys

private def isUnderDirKey (pathKey dirKey : String) : Bool :=
  pathKey == dirKey || pathKey.startsWith (dirKey ++ "/")

private def ensureNotProtectedOrAliased
    (target : System.FilePath) (inputs : List System.FilePath) (actionLabel : String) : IO Unit := do
  let targetKeys ← pathIdentityKeys target
  let protectedDirs ← protectedRepoDirKeys
  for tk in targetKeys do
    if protectedDirs.any (fun dk => isUnderDirKey tk dk) then
      throw <| IO.userError
        s!"Refusing to {actionLabel} protected repository directory ('data/', 'fixtures/', 'policy/'): {target}"
  for inp in inputs do
    let inpKeys ← pathIdentityKeys inp
    if targetKeys.any (fun tk => inpKeys.contains tk) then
      throw <| IO.userError s!"Refusing to overwrite input path (aliased): {target}"

private def ensureSafeOutputPath (outPath : System.FilePath) (inputs : List System.FilePath) : IO System.FilePath := do
  if isFlagToken outPath.toString || outPath.toString.isEmpty then
    throw <| IO.userError s!"Refusing invalid output path '{outPath}'"
  let resolved ← resolveDeepestRealPath outPath
  if (← outPath.isDir) || (← resolved.isDir) then
    throw <| IO.userError s!"Refusing to overwrite existing directory as output file: {outPath}"
  ensureNotProtectedOrAliased outPath inputs "write inside"
  pure resolved

private def ensureSafeOutputDir (outDir : System.FilePath) (inputs : List System.FilePath) : IO System.FilePath := do
  if isFlagToken outDir.toString || outDir.toString.isEmpty then
    throw <| IO.userError s!"Refusing invalid output directory '{outDir}'"
  let resolvedDir ← resolveDeepestRealPath outDir
  if ((← outDir.pathExists) && !(← outDir.isDir)) || ((← resolvedDir.pathExists) && !(← resolvedDir.isDir)) then
    throw <| IO.userError s!"Refusing to use existing file as output directory: {outDir}"
  ensureNotProtectedOrAliased outDir inputs "export into"
  let targets := [resolvedDir / "policy.json", resolvedDir / "guidance.json", resolvedDir / "manifest.json"]
  for t in targets do
    let _ ← ensureSafeOutputPath t inputs
  pure resolvedDir

/-! ## JSON Serialization Helpers (SPEC Section 5 Policy v3 & Manifest v3) -/

def sourceInfoToJson (s : SourceInfo) : Json :=
  let base : List (String × Json) :=
    [ ("title", Json.str s.title)
    , ("number", Json.str s.number)
    , ("url", Json.str s.url)
    , ("effectiveDate", Json.str s.effectiveDate.toString)
    , ("milestone", Json.str s.milestone.toCode)
    , ("kind", Json.str s.kind.toCode)
    , ("note", Json.str s.note)
    ]
  let withSupp :=
    if s.supplementaryUrls.isEmpty then base
    else
      let suppJson := Json.arr <| (s.supplementaryUrls.map fun u =>
        Json.mkObj [("label", Json.str u.label), ("url", Json.str u.url)]).toArray
      base ++ [("supplementaryUrls", suppJson)]
  Json.mkObj withSupp

def nodeToJson : Node → Json
  | .const v =>
    Json.mkObj [("op", Json.str "const"), ("value", Json.str v.toCode)]
  | .read q byCode =>
    let pairs := byCode.map fun (c, v) => (Choice.toCode q c, Json.str v.toCode)
    Json.mkObj
      [ ("op", Json.str "read")
      , ("q", Json.str q.toCode)
      , ("byCode", Json.mkObj pairs)
      ]
  | .not arg =>
    Json.mkObj [("op", Json.str "not"), ("arg", Json.num arg)]
  | .and l r =>
    Json.mkObj [("op", Json.str "and"), ("left", Json.num l), ("right", Json.num r)]
  | .or l r =>
    Json.mkObj [("op", Json.str "or"), ("left", Json.num l), ("right", Json.num r)]

def tablesToJson : Json :=
  Json.mkObj
    [ ("not", Json.arr (notTable.map (fun v => Json.str v.toCode)))
    , ("and", Json.arr (andTable.map (fun v => Json.str v.toCode)))
    , ("or", Json.arr (orTable.map (fun v => Json.str v.toCode)))
    , ("decide", Json.arr (decideTable81.map (fun r => Json.str r.toCode)))
    ]

def sanctionToJson (s : SanctionGuide) : Json :=
  Json.mkObj
    [ ("rule", Json.str s.rule.toCode)
    , ("source", Json.str s.source.toCode)
    , ("pin", Json.str s.pin)
    , ("guide", Json.str s.guide)
    , ("requireStatus", Json.str s.requireStatus.toCode)
    , ("requireStage", Json.str (KnownChoice.toCode .S04 s.requireStage))
    ]

def criterionToJson (c : Criterion) (scopeId exemptId reviewId checkId : Nat) : Json :=
  let citesJson := Json.arr <| (c.cites.map fun ci =>
    Json.mkObj [("source", Json.str ci.source.toCode), ("pin", Json.str ci.pin)]).toArray
  Json.mkObj
    [ ("id", Json.str c.id.toCode)
    , ("topic", Json.str c.topic.toCode)
    , ("title", Json.str c.title)
    , ("scope", Json.num scopeId)
    , ("exempt", Json.num exemptId)
    , ("review", Json.num reviewId)
    , ("check", Json.num checkId)
    , ("cites", citesJson)
    , ("owner", Json.str c.owner)
    , ("action", Json.str c.action)
    , ("evidence", Json.str c.evidence)
    , ("completion", Json.str c.completion)
    , ("priority", Json.num c.priority)
    , ("note", Json.str c.note)
    ]

/-! ## Catalog & Guidance Consistency Loader (Separating Display Copy from Lean Logic) -/

private def getObjField? (j : Json) (k : String) : Except String Json :=
  match j.getObjVal? k with
  | .ok v => .ok v
  | .error e => .error s!"Missing JSON field '{k}': {e}"

private def getStrField? (j : Json) (k : String) : Except String String := do
  let v ← getObjField? j k
  v.getStr?

private def getNatField? (j : Json) (k : String) : Except String Nat := do
  let v ← getObjField? j k
  v.getNat?

structure QuestionText where
  step : Nat
  group : String
  scopeLabel : String
  title : String
  options : List (String × String)
  help : String

structure ConflictText where
  title : String
  message : String

private def supplementaryPairs (j : Json) : Except String (List (String × String)) := do
  match j.getObjVal? "supplementaryUrls" with
  | .error _ => pure []
  | .ok v =>
    let arr ← v.getArr?
    arr.toList.mapM fun item => do
      let label ← getStrField? item "label"
      let url ← getStrField? item "url"
      pure (label, url)

private def loadValidatedCatalogTexts
    (catalogPath : System.FilePath)
    (bundleMeta : BundleMeta)
    (criteria : List Criterion) :
    IO (List (FactId × QuestionText) × List (ConflictId × ConflictText)) := do
  let raw ← IO.FS.readFile catalogPath
  let j ← IO.ofExcept (Json.parse raw)
  -- Validate catalog release & schema metadata
  let schemaV ← IO.ofExcept (getNatField? j "schemaVersion")
  let release ← IO.ofExcept (getStrField? j "release")
  let asOf ← IO.ofExcept (getStrField? j "asOf")
  let validFrom ← IO.ofExcept (getStrField? j "validFrom")
  let validUntil ← IO.ofExcept (getStrField? j "validUntilExclusive")
  let state ← IO.ofExcept (getStrField? j "state")
  let tz ← IO.ofExcept (getStrField? j "timezone")
  if schemaV != bundleMeta.schemaVersion || release != bundleMeta.release ||
     asOf != bundleMeta.asOf || validFrom != bundleMeta.validFrom ||
     validUntil != bundleMeta.validUntilExclusive || state != bundleMeta.state ||
     tz != bundleMeta.timezone then
    throw <| IO.userError
      s!"Catalog metadata mismatch against Lean BundleMeta (release={release}, schemaVersion={schemaV}, state={state})"
  -- Validate all 15 locked sources match Sources.infoOf
  let srcsObj ← IO.ofExcept (getObjField? j "sources")
  for sid in SourceId.all do
    let sj ← IO.ofExcept (getObjField? srcsObj sid.toCode)
    let info := infoOf sid
    let sTitle ← IO.ofExcept (getStrField? sj "title")
    let sNum ← IO.ofExcept (getStrField? sj "number")
    let sUrl ← IO.ofExcept (getStrField? sj "url")
    let sEff ← IO.ofExcept (getStrField? sj "effectiveDate")
    let sMile ← IO.ofExcept (getStrField? sj "milestone")
    let sKind ← IO.ofExcept (getStrField? sj "kind")
    let sNote ← IO.ofExcept (getStrField? sj "note")
    let catalogSupp ← IO.ofExcept (supplementaryPairs sj)
    let leanSupp := info.supplementaryUrls.map fun u => (u.label, u.url)
    if sTitle != info.title || sNum != info.number || sUrl != info.url ||
       sEff != info.effectiveDate.toString || sMile != info.milestone.toCode ||
       sKind != info.kind.toCode || sNote != info.note || catalogSupp != leanSupp then
      throw <| IO.userError s!"Catalog source '{sid.toCode}' diverges from Lean Sources.infoOf"
  -- Validate questions: exact count 74, unique IDs, exact FactId.all order, exact Choice domain
  let qsJson ← IO.ofExcept (getObjField? j "questions" >>= Json.getArr?)
  if qsJson.size != FactId.all.length then
    throw <| IO.userError s!"Catalog must contain exactly {FactId.all.length} questions, got {qsJson.size}"
  let mut qTexts : List (FactId × QuestionText) := []
  let mut seenQ : List FactId := []
  for (qj, expectedQ) in qsJson.toList.zip FactId.all do
    let idStr ← IO.ofExcept (getStrField? qj "id")
    let some qid := FactId.ofCode? idStr
      | throw <| IO.userError s!"Unknown question id in catalog: {idStr}"
    if seenQ.contains qid then
      throw <| IO.userError s!"Duplicate question id in catalog: {idStr}"
    if qid != expectedQ then
      throw <| IO.userError s!"Catalog question order mismatch: got '{idStr}', expected '{expectedQ.toCode}'"
    seenQ := seenQ ++ [qid]
    let step ← IO.ofExcept (getNatField? qj "step")
    let group ← IO.ofExcept (getStrField? qj "group")
    let scopeLabel ← IO.ofExcept (getStrField? qj "scopeLabel")
    let title ← IO.ofExcept (getStrField? qj "title")
    let help ← IO.ofExcept (getStrField? qj "help")
    if title.isEmpty || help.isEmpty || scopeLabel.isEmpty then
      throw <| IO.userError s!"Empty question metadata in catalog for {idStr}"
    let optsArr ← IO.ofExcept (getObjField? qj "options" >>= Json.getArr?)
    let mut opts : List (String × String) := []
    for oj in optsArr do
      let code ← IO.ofExcept (getStrField? oj "code")
      let label ← IO.ofExcept (getStrField? oj "label")
      if label.isEmpty then
        throw <| IO.userError s!"Empty option label for {idStr}.{code}"
      opts := opts ++ [(code, label)]
    let expectedCodes := (Choice.all qid).map (Choice.toCode qid)
    let actualCodes := opts.map Prod.fst
    if actualCodes != expectedCodes then
      throw <| IO.userError
        s!"Option domain mismatch for {idStr}: catalog={actualCodes} vs Lean={expectedCodes}"
    qTexts := qTexts ++ [(qid, QuestionText.mk step group scopeLabel title opts help)]
  -- Validate conflicts: exact count 4, exact order V1..V4, exact question lists
  let csJson ← IO.ofExcept (getObjField? j "conflicts" >>= Json.getArr?)
  if csJson.size != ConflictId.all.length then
    throw <| IO.userError s!"Catalog must contain exactly {ConflictId.all.length} conflicts, got {csJson.size}"
  let mut cTexts : List (ConflictId × ConflictText) := []
  for (cj, expectedC) in csJson.toList.zip ConflictId.all do
    let idStr ← IO.ofExcept (getStrField? cj "id")
    if idStr != expectedC.toCode then
      throw <| IO.userError s!"Catalog conflict order mismatch: got '{idStr}', expected '{expectedC.toCode}'"
    let title ← IO.ofExcept (getStrField? cj "title")
    let message ← IO.ofExcept (getStrField? cj "message")
    let qsArr ← IO.ofExcept (getObjField? cj "questions" >>= Json.getArr?)
    let mut cQs : List String := []
    for qv in qsArr do
      cQs := cQs ++ [← IO.ofExcept qv.getStr?]
    if cQs != (conflictQuestions expectedC).map FactId.toCode then
      throw <| IO.userError s!"Conflict '{idStr}' questions mismatch against Lean conflictQuestions"
    cTexts := cTexts ++ [(expectedC, ConflictText.mk title message)]
  -- Validate every modeled Criterion's text/cites/priority match catalog.json
  let rulesArr ← IO.ofExcept (getObjField? j "rules" >>= Json.getArr?)
  let mut catRulesById : List (String × Json) := []
  for rj in rulesArr do
    let rid ← IO.ofExcept (getStrField? rj "id")
    if (catRulesById.lookup rid).isSome then
      throw <| IO.userError s!"Duplicate rule id '{rid}' in catalog.json"
    catRulesById := catRulesById ++ [(rid, rj)]
  for c in criteria do
    let some rj := catRulesById.lookup c.id.toCode
      | throw <| IO.userError s!"Modeled criterion '{c.id.toCode}' missing in catalog.json"
    let rTopic ← IO.ofExcept (getStrField? rj "topic")
    let rTitle ← IO.ofExcept (getStrField? rj "title")
    let rOwner ← IO.ofExcept (getStrField? rj "owner")
    let rAction ← IO.ofExcept (getStrField? rj "action")
    let rEv ← IO.ofExcept (getStrField? rj "evidence")
    let rComp ← IO.ofExcept (getStrField? rj "completion")
    let rPrio ← IO.ofExcept (getNatField? rj "priority")
    let rNote ← IO.ofExcept (getStrField? rj "note")
    let rCitesArr ← IO.ofExcept (getObjField? rj "cites" >>= Json.getArr?)
    let mut rCites : List (String × String) := []
    for cj in rCitesArr do
      rCites := rCites ++ [(← IO.ofExcept (getStrField? cj "source"), ← IO.ofExcept (getStrField? cj "pin"))]
    let leanCites := c.cites.map fun ci => (ci.source.toCode, ci.pin)
    if rTopic != c.topic.toCode || rTitle != c.title || rOwner != c.owner ||
       rAction != c.action || rEv != c.evidence || rComp != c.completion ||
       rPrio != c.priority || rNote != c.note || rCites != leanCites then
      throw <| IO.userError s!"Modeled criterion '{c.id.toCode}' diverges from catalog.json"
  return (qTexts, cTexts)

private def loadValidatedGuidance
    (guidancePath : System.FilePath)
    (bundleMeta : BundleMeta) : IO (ByteArray × String) := do
  let guidanceBytes ← IO.FS.readBinFile guidancePath
  let rawStr ← IO.ofExcept (match String.fromUTF8? guidanceBytes with
    | some s => .ok s
    | none => .error s!"Guidance file is not valid UTF-8: {guidancePath}")
  let gj ← IO.ofExcept (Json.parse rawStr)
  let gv ← IO.ofExcept (getNatField? gj "guidanceVersion")
  let gr ← IO.ofExcept (getStrField? gj "release")
  if gv != bundleMeta.guidanceVersion then
    throw <| IO.userError
      s!"Guidance version mismatch: got {gv}, expected {bundleMeta.guidanceVersion}"
  if gr != bundleMeta.release then
    throw <| IO.userError
      s!"Guidance release mismatch: got '{gr}', expected '{bundleMeta.release}'"
  return (guidanceBytes, Sha256.digestHex guidanceBytes)

/-! ## Compiled Policy Bundle Export (`exportPolicy`) -/

def buildPolicyAndManifest
    (bundleMeta : BundleMeta)
    (sources : List SourceId)
    (questions : List FactId)
    (criteria : List Criterion)
    (sanctions : List SanctionGuide)
    (qTexts : List (FactId × QuestionText))
    (cTexts : List (ConflictId × ConflictText))
    (guidanceSha256 : String) :
    IO (String × String) := do
  -- Validate uniqueness and non-pending sources before compiling
  if sources.contains .Z then
    throw <| IO.userError "Pending source Z cannot be exported in active policy sources"
  let qExprs := questions.map questionWhen
  let cExprs := ConflictId.all.map conflictWhen
  let rExprs := criteria.flatMap fun c => [c.scope, c.exempt, c.review, c.check]
  let allExprs := qExprs ++ cExprs ++ rExprs
  let (compiledNodes, roots) := compileBatch allExprs
  let rootsArr := roots.toArray
  let qCount := questions.length
  let cCount := ConflictId.all.length
  let mut qJsons : Array Json := #[]
  for idx in [0:qCount] do
    let qid := questions[idx]!
    let whenId := rootsArr[idx]!
    let some qt := qTexts.lookup qid
      | throw <| IO.userError s!"Missing Vietnamese text for question {qid.toCode}"
    let optsJson := Json.arr <| (qt.options.map fun (code, label) =>
      Json.mkObj [("code", Json.str code), ("label", Json.str label)]).toArray
    qJsons := qJsons.push <| Json.mkObj
      [ ("id", Json.str qid.toCode)
      , ("step", Json.num qt.step)
      , ("group", Json.str qt.group)
      , ("scopeLabel", Json.str qt.scopeLabel)
      , ("title", Json.str qt.title)
      , ("when", Json.num whenId)
      , ("options", optsJson)
      , ("help", Json.str qt.help)
      ]
  let mut cJsons : Array Json := #[]
  for idx in [0:cCount] do
    let cid := ConflictId.all[idx]!
    let whenId := rootsArr[qCount + idx]!
    let some ct := cTexts.lookup cid
      | throw <| IO.userError s!"Missing Vietnamese text for conflict {cid.toCode}"
    cJsons := cJsons.push <| Json.mkObj
      [ ("id", Json.str cid.toCode)
      , ("title", Json.str ct.title)
      , ("when", Json.num whenId)
      , ("message", Json.str ct.message)
      , ("questions", Json.arr <| ((conflictQuestions cid).map (fun q => Json.str q.toCode)).toArray)
      ]
  let mut rJsons : Array Json := #[]
  let rBase := qCount + cCount
  for (c, idx) in criteria.zipIdx do
    let base := rBase + 4 * idx
    rJsons := rJsons.push <| criterionToJson c
      rootsArr[base]! rootsArr[base + 1]! rootsArr[base + 2]! rootsArr[base + 3]!
  let sourcesObj := Json.mkObj <| sources.map fun sid => (sid.toCode, sourceInfoToJson (infoOf sid))
  let policyJson := Json.mkObj
    [ ("schemaVersion", Json.num bundleMeta.schemaVersion)
    , ("release", Json.str bundleMeta.release)
    , ("asOf", Json.str bundleMeta.asOf)
    , ("validFrom", Json.str bundleMeta.validFrom)
    , ("validUntilExclusive", Json.str bundleMeta.validUntilExclusive)
    , ("state", Json.str bundleMeta.state)
    , ("timezone", Json.str bundleMeta.timezone)
    , ("sources", sourcesObj)
    , ("statusLabels", statusLabelsJson)
    , ("tables", tablesToJson)
    , ("nodes", Json.arr (compiledNodes.map nodeToJson))
    , ("questions", Json.arr qJsons)
    , ("conflicts", Json.arr cJsons)
    , ("rules", Json.arr rJsons)
    ]
  let policyStr := policyJson.pretty ++ "\n"
  let policySha := Sha256.digestUtf8Hex policyStr
  let manifestJson := Json.mkObj
    [ ("manifestVersion", Json.num bundleMeta.manifestVersion)
    , ("schemaVersion", Json.num bundleMeta.schemaVersion)
    , ("guidanceVersion", Json.num bundleMeta.guidanceVersion)
    , ("release", Json.str bundleMeta.release)
    , ("edition", Json.str bundleMeta.edition)
    , ("asOf", Json.str bundleMeta.asOf)
    , ("validFrom", Json.str bundleMeta.validFrom)
    , ("validUntilExclusive", Json.str bundleMeta.validUntilExclusive)
    , ("state", Json.str bundleMeta.state)
    , ("reviewed", Json.bool bundleMeta.reviewed)
    , ("enableZ", Json.bool bundleMeta.enableZ)
    , ("reconciledZ", Json.bool bundleMeta.reconciledZ)
    , ("sources", Json.arr <| (sources.map (fun s => Json.str s.toCode)).toArray)
    , ("ruleIds", Json.arr <| (criteria.map (fun c => Json.str c.id.toCode)).toArray)
    , ("questionIds", Json.arr <| (questions.map (fun q => Json.str q.toCode)).toArray)
    , ("sanctions", Json.arr <| (sanctions.map sanctionToJson).toArray)
    , ("policySha256", Json.str policySha)
    , ("guidanceSha256", Json.str guidanceSha256)
    ]
  let manifestStr := manifestJson.pretty ++ "\n"
  return (policyStr, manifestStr)

private structure ExportOpts where
  profile : Option String := none
  outDir : Option System.FilePath := none
  catalogPath : Option System.FilePath := none
  guidancePath : Option System.FilePath := none

private def parseExportArgs : List String → ExportOpts → IO ExportOpts
  | [], opts => pure opts
  | "--profile" :: p :: rest, opts => do
    if opts.profile.isSome then throw <| IO.userError "Duplicate --profile flag"
    if isFlagToken p then throw <| IO.userError s!"Missing value for --profile (got '{p}')"
    parseExportArgs rest { opts with profile := some p }
  | ["--profile"], _ => throw <| IO.userError "Missing value for --profile"
  | "--out" :: d :: rest, opts => do
    if opts.outDir.isSome then throw <| IO.userError "Duplicate --out flag"
    if isFlagToken d then throw <| IO.userError s!"Missing value for --out (got '{d}')"
    parseExportArgs rest { opts with outDir := some d }
  | ["--out"], _ => throw <| IO.userError "Missing value for --out"
  | "--catalog" :: c :: rest, opts => do
    if opts.catalogPath.isSome then throw <| IO.userError "Duplicate --catalog flag"
    if isFlagToken c then throw <| IO.userError s!"Missing value for --catalog (got '{c}')"
    parseExportArgs rest { opts with catalogPath := some c }
  | ["--catalog"], _ => throw <| IO.userError "Missing value for --catalog"
  | "--guidance" :: g :: rest, opts => do
    if opts.guidancePath.isSome then throw <| IO.userError "Duplicate --guidance flag"
    if isFlagToken g then throw <| IO.userError s!"Missing value for --guidance (got '{g}')"
    parseExportArgs rest { opts with guidancePath := some g }
  | ["--guidance"], _ => throw <| IO.userError "Missing value for --guidance"
  | arg :: _, _ =>
    throw <| IO.userError s!"Unknown or unexpected argument for exportPolicy: {arg}"

/-- CLI entrypoint for `lake exe exportPolicy`.
    Emits `policy.json`, `guidance.json`, and `manifest.json` per SPEC Section 10. -/
def exportPolicyMain (args : List String) : IO UInt32 := do
  let opts ← parseExportArgs args {}
  let prof := opts.profile.getD "dev02"
  let out := opts.outDir.getD ("build" / (prof : System.FilePath))
  let catP := opts.catalogPath.getD "data/catalog.json"
  let guidP := opts.guidancePath.getD "data/guidance.json"
  let (bundle, sources, questions, criteria, sanctions) ← profileData prof
  let safeOut ← ensureSafeOutputDir out [catP, guidP]
  let (qTexts, cTexts) ← loadValidatedCatalogTexts catP bundle criteria
  let (guidanceBytes, guidanceSha) ← loadValidatedGuidance guidP bundle
  let (policyStr, manifestStr) ←
    buildPolicyAndManifest bundle sources questions criteria sanctions
      qTexts cTexts guidanceSha
  IO.FS.createDirAll safeOut
  let policyFile := safeOut / "policy.json"
  let guidanceFile := safeOut / "guidance.json"
  let manifestFile := safeOut / "manifest.json"
  IO.FS.writeFile policyFile policyStr
  IO.FS.writeBinFile guidanceFile guidanceBytes
  IO.FS.writeFile manifestFile manifestStr
  let policySha := Sha256.digestUtf8Hex policyStr
  IO.println s!"[exportPolicy] profile={prof} rules={criteria.length} questions={questions.length}"
  IO.println s!"[exportPolicy] wrote {policyFile} (sha256={policySha})"
  IO.println s!"[exportPolicy] wrote {guidanceFile} (sha256={guidanceSha})"
  IO.println s!"[exportPolicy] wrote {manifestFile}"
  return 0

/-! ## Case Evaluator CLI (`evalCases`) -/

private def parseAnswersEnv (answersJson : Json) : Except String (List FactId × Env) := do
  let obj ← answersJson.getObj?
  let mut env : Env := Env.empty
  let mut keys : List FactId := []
  for (k, v) in obj.toList do
    let some q := FactId.ofCode? k
      | throw s!"Unknown question ID in case answers: {k}"
    let code ← v.getStr?
    let some ch := Choice.ofCode? q code
      | throw s!"Invalid answer code '{code}' for question {k}"
    env := env.set q (some ch)
    keys := keys ++ [q]
  return (keys, env)

private def entityKindStr (env : Env) : String :=
  match env .S03 with
  | some (.known v) => KnownChoice.toCode .S03 v
  | _ => "UNKNOWN"

private def stageStr (env : Env) : String :=
  match env .S04 with
  | some (.known v) => KnownChoice.toCode .S04 v
  | _ => "UNKNOWN"

private def evaluateCase
    (questions : List FactId)
    (criteria : List Criterion)
    (sanctions : List SanctionGuide)
    (rawEnv : Env) :
    IO (List FactId × String × List String × String × String × List (RuleId × Result) × List (String × Nat) × List RuleId × List RuleId) := do
  let (visible, env) := normalize questions rawEnv
  let (visible2, env2) := normalize questions env
  if visible != visible2 then
    throw <| IO.userError "Normalization idempotency violation on visible questions"
  for q in questions do
    if env q != env2 q then
      throw <| IO.userError s!"Normalization idempotency violation on {q.toCode}"
  match env .S01 with
  | some (.known .n) => return (visible, "OUT", [], "UNKNOWN", "UNKNOWN", [], [], [], [])
  | some .u => return (visible, "UNSURE", [], "UNKNOWN", "UNKNOWN", [], [], [], [])
  | some (.known .y) =>
    let missing := visible.filter fun q => (env q).isNone
    if !missing.isEmpty then
      return (visible, "INCOMPLETE", missing.map FactId.toCode, entityKindStr env, stageStr env, [], [], [], [])
    let conflicts := detectConflicts env
    if !conflicts.isEmpty then
      return (visible, "CONFLICT", conflicts.map ConflictId.toCode, entityKindStr env, stageStr env, [], [], [], [])
    let allExprs := criteria.flatMap fun c => [c.scope, c.exempt, c.review, c.check]
    let (nodes, roots) := compileBatch allExprs
    let vals := evalNodes env nodes
    let rootsArr := roots.toArray
    let ((results, counts, firstThree), sRefs) := assess env criteria sanctions
    for ((rid, direct), idx) in results.zipIdx do
      let base := 4 * idx
      let value := fun i => vals.getD rootsArr[base + i]! .u
      let viaGraph := lookupDecide (value 0) (value 1) (value 2) (value 3)
      if direct != viaGraph then
        throw <| IO.userError
          s!"Graph/direct parity mismatch on {rid.toCode}: direct={direct.toCode} vs graph={viaGraph.toCode}"
    return (visible, "REPORT", [], entityKindStr env, stageStr env, results, counts, firstThree, sRefs)
  | none =>
    return (visible, "INCOMPLETE", ["S01"], "UNKNOWN", "UNKNOWN", [], [], [], [])

private def verifyDecision81File (path : System.FilePath) : IO Unit := do
  let raw ← IO.FS.readFile path
  let j ← IO.ofExcept (Json.parse raw)
  let sv ← IO.ofExcept (getNatField? j "schemaVersion")
  if sv != 3 then
    throw <| IO.userError s!"decision-81 schemaVersion={sv}, expected 3"
  let formula ← IO.ofExcept (getStrField? j "indexFormula")
  if formula != "27*scope + 9*exempt + 3*review + check" then
    throw <| IO.userError s!"decision-81 indexFormula mismatch: {formula}"
  let encObj ← IO.ofExcept (getObjField? j "encoding")
  for tv in Tri.all do
    let encVal ← IO.ofExcept (getNatField? encObj tv.toCode)
    if encVal != tv.toNat then
      throw <| IO.userError s!"decision-81 encoding mismatch for '{tv.toCode}': {encVal} != {tv.toNat}"
  let countsObj ← IO.ofExcept (getObjField? j "counts")
  for res in Result.all do
    let fileCnt ← IO.ofExcept (getNatField? countsObj res.toCode)
    let leanCnt := decideTable81.toList.count res
    if fileCnt != leanCnt then
      throw <| IO.userError s!"decision-81 count mismatch for '{res.toCode}': {fileCnt} != {leanCnt}"
  let arr ← IO.ofExcept (getObjField? j "table" >>= Json.getArr?)
  if arr.size != 81 then
    throw <| IO.userError s!"decision-81.json table length is {arr.size}, expected 81"
  for i in [0:81] do
    let code ← IO.ofExcept arr[i]!.getStr?
    let expected := decideTable81[i]!.toCode
    if code != expected then
      throw <| IO.userError s!"decision-81 mismatch at index {i}: file={code} vs Lean={expected}"
  let rowsArr ← IO.ofExcept (getObjField? j "rows" >>= Json.getArr?)
  if rowsArr.size != 81 then
    throw <| IO.userError s!"decision-81.json rows length is {rowsArr.size}, expected 81"
  for s in Tri.all do
    for e in Tri.all do
      for r in Tri.all do
        for c in Tri.all do
          let idx := 27 * s.toNat + 9 * e.toNat + 3 * r.toNat + c.toNat
          let row := rowsArr[idx]!
          let rIdx ← IO.ofExcept (getNatField? row "index")
          let rS ← IO.ofExcept (getStrField? row "scope")
          let rE ← IO.ofExcept (getStrField? row "exempt")
          let rR ← IO.ofExcept (getStrField? row "review")
          let rC ← IO.ofExcept (getStrField? row "check")
          let rStatus ← IO.ofExcept (getStrField? row "status")
          let expStatus := (Decide.decide s e r c).toCode
          if rIdx != idx || rS != s.toCode || rE != e.toCode ||
             rR != r.toCode || rC != c.toCode || rStatus != expStatus then
            throw <| IO.userError
              s!"decision-81 row {idx} mismatch: got ({rIdx},{rS},{rE},{rR},{rC}->{rStatus}), expected {expStatus}"

private inductive VerifyMode where
  | auto
  | strictVerify
  | evalOnly
  deriving DecidableEq

private structure EvalOpts where
  profile : Option String := none
  decision81Path : Option System.FilePath := none
  verifyMode : VerifyMode := .auto
  positional : List System.FilePath := []

private def parseEvalArgs : List String → EvalOpts → IO EvalOpts
  | [], opts => pure opts
  | "--profile" :: p :: rest, opts => do
    if opts.profile.isSome then throw <| IO.userError "Duplicate --profile flag"
    if isFlagToken p then throw <| IO.userError s!"Missing value for --profile (got '{p}')"
    parseEvalArgs rest { opts with profile := some p }
  | ["--profile"], _ => throw <| IO.userError "Missing value for --profile"
  | "--decision81" :: d :: rest, opts => do
    if opts.decision81Path.isSome then throw <| IO.userError "Duplicate --decision81 flag"
    if isFlagToken d then throw <| IO.userError s!"Missing value for --decision81 (got '{d}')"
    parseEvalArgs rest { opts with decision81Path := some d }
  | ["--decision81"], _ => throw <| IO.userError "Missing value for --decision81"
  | "--verify" :: rest, opts => do
    if opts.verifyMode != .auto then throw <| IO.userError "Conflicting --verify / --eval-only flags"
    parseEvalArgs rest { opts with verifyMode := .strictVerify }
  | "--eval-only" :: rest, opts => do
    if opts.verifyMode != .auto then throw <| IO.userError "Conflicting --verify / --eval-only flags"
    parseEvalArgs rest { opts with verifyMode := .evalOnly }
  | a :: rest, opts => do
    if isFlagToken a then
      throw <| IO.userError s!"Unknown flag for evalCases: {a}"
    if opts.positional.length >= 2 then
      throw <| IO.userError s!"Too many positional arguments for evalCases: unexpected '{a}'"
    parseEvalArgs rest { opts with positional := opts.positional ++ [⟨a⟩] }

private def caseOutputToJson
    (caseId mode ek st : String)
    (errs : List String)
    (byRule : List (RuleId × Result))
    (counts : List (String × Nat))
    (firstThree sRefs : List RuleId) : Json :=
  if mode == "REPORT" then
    let byRuleJson := Json.mkObj <| byRule.map fun (rid, res) => (rid.toCode, Json.str res.toCode)
    let countsJson := Json.mkObj <| counts.map fun (k, n) => (k, Json.num n)
    Json.mkObj
      [ ("id", Json.str caseId)
      , ("mode", Json.str mode)
      , ("entityKind", Json.str ek)
      , ("stage", Json.str st)
      , ("byRule", byRuleJson)
      , ("counts", countsJson)
      , ("firstThree", Json.arr <| (firstThree.map (fun r => Json.str r.toCode)).toArray)
      , ("sanctionRefs", Json.arr <| (sRefs.map (fun r => Json.str r.toCode)).toArray)
      ]
  else if mode == "CONFLICT" || mode == "INCOMPLETE" then
    Json.mkObj
      [ ("id", Json.str caseId)
      , ("mode", Json.str mode)
      , ("errors", Json.arr <| (errs.map Json.str).toArray)
      ]
  else
    Json.mkObj
      [ ("id", Json.str caseId)
      , ("mode", Json.str mode)
      ]

/-- CLI entrypoint for `lake exe evalCases`.
    Supports both `{ "cases": [...] }` golden suites (strict verify by default)
    and SPEC §10 top-level case arrays `[...]` (returning an ordered JSON array). -/
def evalCasesMain (args : List String) : IO UInt32 := do
  let opts ← parseEvalArgs args {}
  let prof := opts.profile.getD "dev02"
  let (_, _, questions, criteria, sanctions) ← profileData prof
  let strictVerify := opts.verifyMode != .evalOnly
  let casesPath : System.FilePath := opts.positional.headD (if prof == "core" then "data/core-cases.json" else "data/cases.json")
  let outPath : Option System.FilePath := opts.positional.tail.head?
  let safeOutPath : Option System.FilePath ← match outPath with
    | some out =>
      let mut protectedInputs := [casesPath]
      if let some d81 := opts.decision81Path then
        protectedInputs := d81 :: protectedInputs
      else if strictVerify then
        protectedInputs := (⟨"data/decision-81.json"⟩ : System.FilePath) :: protectedInputs
      some <$> ensureSafeOutputPath out protectedInputs
    | none => pure none
  let raw ← IO.FS.readFile casesPath
  let j ← IO.ofExcept (Json.parse raw)
  let casesArr ← match j with
    | .arr arr => pure arr
    | .obj _ => IO.ofExcept (getObjField? j "cases" >>= Json.getArr?)
    | _ => throw <| IO.userError s!"Cases input must be a JSON array or object with 'cases': {casesPath}"
  if casesArr.isEmpty then
    throw <| IO.userError s!"Cases input cannot be empty: {casesPath}"
  if let some d81 := opts.decision81Path then
    verifyDecision81File d81
    IO.println s!"[evalCases] decision-81 verified 81/81 table+rows against {d81}"
  else if strictVerify then
    let defaultD81 : System.FilePath := "data/decision-81.json"
    verifyDecision81File defaultD81
    IO.println s!"[evalCases] decision-81 verified 81/81 table+rows against {defaultD81}"
  let mut outCases : Array Json := #[]
  let mut seenCaseIds : List String := []
  let mut checkedT01X06U := false
  for cj in casesArr do
    let caseId ← IO.ofExcept (getStrField? cj "id")
    if caseId.isEmpty then
      throw <| IO.userError "Case entry has empty id"
    if seenCaseIds.contains caseId then
      throw <| IO.userError s!"Duplicate case id '{caseId}' in {casesPath}"
    seenCaseIds := seenCaseIds ++ [caseId]
    let answersJson ← IO.ofExcept (getObjField? cj "answers")
    let (answerKeys, rawEnv) ← IO.ofExcept (parseAnswersEnv answersJson)
    let (visible, mode, errs, ek, st, byRule, counts, firstThree, sRefs) ←
      evaluateCase questions criteria sanctions rawEnv
    if strictVerify then
      let answerSetOk :=
        answerKeys.length == visible.length &&
        visible.all (fun q => answerKeys.contains q) &&
        answerKeys.all (fun q => visible.contains q)
      if !answerSetOk then
        throw <| IO.userError
          s!"Case {caseId}: answer keys {answerKeys.map FactId.toCode} != normalized visible {visible.map FactId.toCode}"
      let expJson ← IO.ofExcept (getObjField? cj "expected")
      let expMode ← IO.ofExcept (getStrField? expJson "mode")
      if mode != expMode then
        throw <| IO.userError s!"Case {caseId}: mode={mode} != expected={expMode}"
      if prof == "core" || prof == "full" then
        let actual := caseOutputToJson caseId mode ek st errs byRule counts firstThree sRefs
        if actual != expJson.setObjVal! "id" (Json.str caseId) then
          throw <| IO.userError s!"Case {caseId} differs from {prof} expectation: {actual.compress}"
      else if mode == "CONFLICT" then
        let expErrsArr ← IO.ofExcept (getObjField? expJson "errors" >>= Json.getArr?)
        let mut expErrs : List String := []
        for ej in expErrsArr do
          expErrs := expErrs ++ [← IO.ofExcept ej.getStr?]
        if errs != expErrs then
          throw <| IO.userError s!"Case {caseId}: conflicts={errs} != expected={expErrs}"
      else if mode == "REPORT" then
        let expEk ← IO.ofExcept (getStrField? expJson "entityKind")
        let expSt ← IO.ofExcept (getStrField? expJson "stage")
        if ek != expEk || st != expSt then
          throw <| IO.userError
            s!"Case {caseId}: (entityKind={ek}, stage={st}) != expected ({expEk}, {expSt})"
        let expByRule ← IO.ofExcept (getObjField? expJson "byRule")
        for (rid, res) in byRule do
          let expCode ← IO.ofExcept (getStrField? expByRule rid.toCode)
          if res.toCode != expCode then
            throw <| IO.userError
              s!"Case {caseId} rule {rid.toCode}: Lean={res.toCode} != expected={expCode}"
        let expSancArr ← IO.ofExcept (getObjField? expJson "sanctionRefs" >>= Json.getArr?)
        let mut expSancFiltered : List String := []
        let dev02RuleCodes := dev02Criteria.map (·.id.toCode)
        for sj in expSancArr do
          let sc ← IO.ofExcept sj.getStr?
          if dev02RuleCodes.contains sc then
            expSancFiltered := expSancFiltered ++ [sc]
        let actualSancCodes := sRefs.map RuleId.toCode
        if actualSancCodes != expSancFiltered then
          throw <| IO.userError
            s!"Case {caseId}: sanctionRefs(dev02)={actualSancCodes} != expected={expSancFiltered}"
      if caseId == "T01" then
        let envX06U := rawEnv.set .X06 (some .u)
        let (_, m2, _, _, _, r2, _, _, s2) ←
          evaluateCase questions criteria sanctions envX06U
        if m2 != "REPORT" then
          throw <| IO.userError s!"T01(X06=U) expected mode=REPORT, got {m2}"
        let xbStatus := (r2.lookup .XB01).map Result.toCode
        if xbStatus != some "UNKNOWN" then
          throw <| IO.userError s!"T01(X06=U) expected XB01=UNKNOWN, got {xbStatus}"
        if s2.contains .XB01 then
          throw <| IO.userError s!"T01(X06=U) must drop XB01 from sanctionRefs, got {s2.map RuleId.toCode}"
        checkedT01X06U := true
    outCases := outCases.push (caseOutputToJson caseId mode ek st errs byRule counts firstThree sRefs)
  if strictVerify then
    let required := if prof == "core" || prof == "full" then (List.range 120).map fun i =>
        (if i < 9 then "T0" else "T") ++ toString (i+1)
      else mandatoryDev02Cases
    for reqId in required do
      if !seenCaseIds.contains reqId then
        throw <| IO.userError s!"Missing mandatory {prof} DoD case '{reqId}' in {casesPath}"
    if !checkedT01X06U then
      throw <| IO.userError "Mandatory mutation test T01(X06=U) did not execute"
  if let some out := safeOutPath then
    if let some parent := out.parent then
      IO.FS.createDirAll parent
    IO.FS.writeFile out (Json.arr outCases |>.pretty |>.append "\n")
  IO.println s!"[evalCases] profile={prof} strictVerify={strictVerify} processed={seenCaseIds.length} cases ({criteria.length} rules + graph parity + T01(X06=U)={checkedT01X06U})"
  return 0

end Policy.Export
