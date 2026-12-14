/-
  Executable entrypoint for `lake exe exportPolicy` (configured in `lakefile.toml`).
-/
import Export

def main (args : List String) : IO UInt32 :=
  Policy.Export.exportPolicyMain args
