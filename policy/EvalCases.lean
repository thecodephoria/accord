/-
  Executable entrypoint for `lake exe evalCases` (configured in `lakefile.toml`).
-/
import Export

def main (args : List String) : IO UInt32 :=
  Policy.Export.evalCasesMain args
