#!/usr/bin/env node
/**
 * Axiom & placeholder scanner for `policy/` (QA01a, SPEC §5 & §10).
 *
 * 1. Scans all `.lean` files under `policy/` (ignoring comments & string literals)
 *    and fails if `sorry`, `admit`, custom `axiom`, `sorryAx`, `native_decide`,
 *    `initialize`, `@[init]`, `#eval`, or `run_cmd` appear. The last four are a
 *    stopgap so an imported initializer cannot forge `#print axioms` stdout.
 * 2. Extracts all exported (non-`private`) theorems in `policy/Proofs.lean`
 *    and runs `lake env lean` to execute `#print axioms` on every theorem.
 *    Fails non-zero if any theorem fails to elaborate or depends on any axiom
 *    outside `{propext, Classical.choice, Quot.sound}`.
 */

import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const DEFAULT_REPO_ROOT = path.resolve(__dirname, '..')
export const ALLOWED_AXIOMS = new Set(['propext', 'Classical.choice', 'Quot.sound'])

/**
 * Strips Lean 4 comments (`-- ...` and nested `/- ... -/`) and string data
 * while preserving line breaks so line numbers remain intact.
 * A character literal such as `'"'` is not a string. Code inside an
 * interpolated `s!"...{ ... }..."` stays visible to the keyword scan.
 */
function isHexDigit(ch) {
  return typeof ch === 'string' && ch.length === 1 && ((ch >= '0' && ch <= '9') || (ch >= 'a' && ch <= 'f') || (ch >= 'A' && ch <= 'F'))
}

function isIdentChar(ch) {
  return typeof ch === 'string' && ch.length === 1 && ((ch >= 'A' && ch <= 'Z') || (ch >= 'a' && ch <= 'z') || (ch >= '0' && ch <= '9') || ch === '_' || ch === "'")
}

/** Exclusive end of a Lean character literal at `i`, or -1 when `source[i]` is not one. */
function leanCharLiteralEnd(source, i) {
  const n = source.length
  if (source[i] !== "'" || i + 2 >= n) return -1
  let j = i + 1
  if (source[j] === '\\') {
    j += 1
    if (j >= n) return -1
    const e = source[j]
    if (e === 'x') {
      if (j + 2 >= n || !isHexDigit(source[j + 1]) || !isHexDigit(source[j + 2])) return -1
      j += 3
    } else if (e === 'u') {
      if (j + 4 >= n) return -1
      for (let k = 1; k <= 4; k++) if (!isHexDigit(source[j + k])) return -1
      j += 5
    } else if (e === 'n' || e === 't' || e === 'r' || e === '\\' || e === "'" || e === '"' || e === '0') {
      j += 1
    } else {
      return -1
    }
  } else if (source[j] === '\n' || source[j] === '\r' || source[j] === "'") {
    return -1
  } else {
    j += 1
  }
  if (j < n && source[j] === "'") return j + 1
  return -1
}

export function stripLeanCommentsAndStrings(source) {
  let out = ''
  let i = 0
  let blockDepth = 0
  const n = source.length

  const blankChar = (ch) => (ch === '\n' ? '\n' : ' ')

  while (i < n) {
    const ch = source[i]
    const next = source[i + 1]

    if (blockDepth > 0) {
      if (ch === '/' && next === '-') {
        blockDepth++
        out += '  '
        i += 2
      } else if (ch === '-' && next === '/') {
        blockDepth--
        out += '  '
        i += 2
      } else {
        out += blankChar(ch)
        i++
      }
      continue
    }

    if (ch === '/' && next === '-') {
      blockDepth = 1
      out += '  '
      i += 2
      continue
    }

    if (ch === '-' && next === '-') {
      while (i < n && source[i] !== '\n' && source[i] !== '\r') {
        out += ' '
        i++
      }
      continue
    }

    if (ch === "'") {
      const charEnd = leanCharLiteralEnd(source, i)
      if (charEnd > i) {
        while (i < charEnd) {
          out += blankChar(source[i])
          i++
        }
        continue
      }
    }

    if (ch === '"') {
      let hashStart = i - 1
      let hashes = 0
      while (hashStart >= 0 && source[hashStart] === '#') {
        hashes++
        hashStart--
      }
      const marker = hashStart >= 1 && source[hashStart] === '!' && source[hashStart - 1] === 's'
        && (hashStart - 2 < 0 || !isIdentChar(source[hashStart - 2]))
      out += ' '
      i++
      if (marker) {
        let brace = 0
        while (i < n) {
          const sc = source[i]
          if (brace === 0 && sc === '\\' && i + 1 < n) {
            out += source[i + 1] === '\n' ? ' \n' : '  '
            i += 2
            continue
          }
          if (brace === 0 && sc === '"') {
            let ok = true
            for (let h = 0; h < hashes; h++) if (source[i + 1 + h] !== '#') ok = false
            if (ok) {
              out += ' '
              i++
              while (hashes > 0) {
                out += ' '
                i++
                hashes--
              }
              break
            }
          }
          if (sc === '{') {
            brace++
            out += sc
            i++
            continue
          }
          if (sc === '}' && brace > 0) {
            brace--
            out += sc
            i++
            continue
          }
          if (brace > 0) {
            out += sc
            i++
            continue
          }
          out += blankChar(sc)
          i++
        }
        continue
      }

      while (i < n) {
        const sc = source[i]
        if (sc === '\\' && i + 1 < n) {
          out += source[i + 1] === '\n' ? ' \n' : '  '
          i += 2
        } else if (sc === '"') {
          let ok = true
          for (let h = 0; h < hashes; h++) if (source[i + 1 + h] !== '#') ok = false
          if (ok) {
            out += ' '
            i++
            while (hashes > 0) {
              out += ' '
              i++
              hashes--
            }
            break
          }
          out += ' '
          i++
        } else {
          out += blankChar(sc)
          i++
        }
      }
      continue
    }

    out += ch
    i++
  }

  return out
}

function collectLeanFiles(dir) {
  const results = []
  if (!fs.existsSync(dir)) return results
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      results.push(...collectLeanFiles(full))
    } else if (entry.isFile() && entry.name.endsWith('.lean')) {
      results.push(full)
    }
  }
  return results
}

const FORBIDDEN_PATTERNS = [
  { keyword: 'sorry', regex: /(?<![A-Za-z0-9_'])sorry(?![A-Za-z0-9_'])/ },
  { keyword: 'sorryAx', regex: /(?<![A-Za-z0-9_'])sorryAx(?![A-Za-z0-9_'])/ },
  { keyword: 'admit', regex: /(?<![A-Za-z0-9_'])admit(?![A-Za-z0-9_'])/ },
  { keyword: 'axiom', regex: /(?<![A-Za-z0-9_'])axiom(?![A-Za-z0-9_'])/ },
  { keyword: 'native_decide', regex: /(?<![A-Za-z0-9_'])native_decide(?![A-Za-z0-9_'])/ },
  { keyword: 'initialize', regex: /(?<![A-Za-z0-9_'])initialize(?![A-Za-z0-9_'])/ },
  { keyword: '@[init]', regex: /@\[\s*init\b/ },
  { keyword: '#eval', regex: /#eval(?![A-Za-z0-9_'])/ },
  { keyword: 'run_cmd', regex: /(?<![A-Za-z0-9_'])run_cmd(?![A-Za-z0-9_'])/ },
  { keyword: 'ofReduceBool', regex: /(?<![A-Za-z0-9_'])ofReduceBool(?![A-Za-z0-9_'])/ },
  { keyword: 'ofReduceNat', regex: /(?<![A-Za-z0-9_'])ofReduceNat(?![A-Za-z0-9_'])/ },
]

/**
 * Scans all `.lean` files under `policyDir` for forbidden `sorry`, `admit`,
 * and custom `axiom` declarations.
 */
export function scanPolicySources(policyDir) {
  const files = collectLeanFiles(policyDir)
  if (files.length === 0) {
    throw new Error(`No .lean files found under ${policyDir}`)
  }

  const violations = []
  for (const file of files) {
    const raw = fs.readFileSync(file, 'utf8')
    const stripped = stripLeanCommentsAndStrings(raw)
    const lines = stripped.split('\n')
    const rawLines = raw.split('\n')
    for (let idx = 0; idx < lines.length; idx++) {
      const lineText = lines[idx]
      for (const { keyword, regex } of FORBIDDEN_PATTERNS) {
        if (regex.test(lineText)) {
          violations.push({
            file: path.relative(path.dirname(policyDir), file) || file,
            line: idx + 1,
            keyword,
            snippet: (rawLines[idx] ?? '').trim(),
          })
        }
      }
    }
  }

  return { fileCount: files.length, violations }
}

/**
 * Extracts fully qualified names of all exported (non-`private`) theorems
 * declared in `Proofs.lean`, tracking `namespace` / `section` / `end` scopes.
 */
export function extractExportedTheorems(proofsSource) {
  const stripped = stripLeanCommentsAndStrings(proofsSource)
  const lines = stripped.split('\n')
  const scopes = [] // Array<{ kind: 'namespace' | 'section', parts: string[] }>
  const theorems = []
  const seen = new Set()

  const activeNamespaceParts = () =>
    scopes.filter((s) => s.kind === 'namespace').flatMap((s) => s.parts)

  const popScope = (endName) => {
    if (scopes.length === 0) return
    if (!endName) {
      scopes.pop()
      return
    }
    const endParts = endName.split('.')
    const top = scopes[scopes.length - 1]
    if (top.parts.length >= endParts.length) {
      const tail = top.parts.slice(top.parts.length - endParts.length)
      if (tail.join('.') === endParts.join('.')) {
        top.parts.splice(top.parts.length - endParts.length, endParts.length)
        if (top.parts.length === 0) scopes.pop()
        return
      }
    }
    scopes.pop()
  }

  const stripInPrefixes = (line) => {
    let rest = line
    for (;;) {
      const prefixed = /^\s*(?:set_option|variable|open|#guard_msgs|namespace)\s+(?:(?!\bin\b)\S+\s+)*in\s+([\s\S]*)$/.exec(rest)
      if (prefixed) {
        rest = prefixed[1]
        continue
      }
      return rest
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const nsMatch = /^\s*namespace\s+([A-Za-z_][A-Za-z0-9_.']*)\s*$/.exec(line)
    if (nsMatch) {
      scopes.push({ kind: 'namespace', parts: nsMatch[1].split('.') })
      continue
    }

    const secMatch = /^\s*section(?:\s+([A-Za-z_][A-Za-z0-9_.']*))?\s*$/.exec(line)
    if (secMatch) {
      scopes.push({ kind: 'section', parts: secMatch[1] ? secMatch[1].split('.') : [] })
      continue
    }

    const endMatch = /^\s*end(?:\s+([A-Za-z_][A-Za-z0-9_.']*))?\s*$/.exec(line)
    if (endMatch) {
      popScope(endMatch[1])
      continue
    }

    const declLine = stripInPrefixes(line)
    const thmMatch =
      /^\s*(?:@\[[^\]]*\]\s*)*((?:(?:noncomputable|unsafe|partial|private|protected)\s+)*)(theorem|lemma)(?:\s+([^\s:({\[⦃]+))?/.exec(declLine)
    if (!thmMatch) continue
    const mods = thmMatch[1]
    let rawName = thmMatch[3]
    if (!rawName) {
      const next = /^\s*([A-Za-z_][A-Za-z0-9_'.]*)/.exec(lines[i + 1] ?? '')
      rawName = next ? next[1] : ''
    }
    if (!rawName || /\bprivate\b/.test(mods)) continue
    const prefix = activeNamespaceParts().join('.')
    const fullName = prefix ? `${prefix}.${rawName}` : rawName
    if (!seen.has(fullName)) {
      seen.add(fullName)
      theorems.push(fullName)
    }
  }

  return theorems
}

/** Exported theorem names in Proofs.lean, plus exported theorems in every other policy file. */
export function collectPolicyTheorems(policyDir, proofsPath) {
  const proofs = extractExportedTheorems(fs.readFileSync(proofsPath, 'utf8'))
  const seen = new Set(proofs)
  const siblings = []
  for (const file of collectLeanFiles(policyDir)) {
    if (path.resolve(file) === path.resolve(proofsPath)) continue
    for (const name of extractExportedTheorems(fs.readFileSync(file, 'utf8'))) {
      if (!seen.has(name)) {
        seen.add(name)
        siblings.push(name)
      }
    }
  }
  return { proofs, siblings, all: [...proofs, ...siblings] }
}

/**
 * Parses `lake env lean` stdout from `#print axioms` and asserts every theorem
 * reports axioms strictly within `ALLOWED_AXIOMS`.
 */
export function verifyAxiomOutput(theorems, output) {
  const reported = new Map()
  const disallowed = []

  for (const rawLine of output.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line) continue

    const noneMatch = /^'([^']+)' does not depend on any axioms$/.exec(line)
    if (noneMatch) {
      reported.set(noneMatch[1], [])
      continue
    }

    const depsMatch = /^'([^']+)' depends on axioms:\s*\[([^\]]*)\]$/.exec(line)
    if (depsMatch) {
      const thm = depsMatch[1]
      const axioms = depsMatch[2]
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
      reported.set(thm, axioms)
      const bad = axioms.filter((a) => !ALLOWED_AXIOMS.has(a))
      if (bad.length > 0) {
        disallowed.push({ theorem: thm, axioms: bad })
      }
    }
  }

  const missing = theorems.filter((thm) => !reported.has(thm))
  return { reported, disallowed, missing }
}

/**
 * Runs both static scanning of `policy/` and dynamic `#print axioms`
 * verification via `lake env lean`.
 */
export function runCheckAxioms(options = {}) {
  const repoRoot = options.repoRoot ?? DEFAULT_REPO_ROOT
  const policyDir = options.policyDir ?? path.join(repoRoot, 'policy')
  const proofsPath = options.proofsPath ?? path.join(policyDir, 'Proofs.lean')
  const lakeCmd = options.lakeCmd ?? 'lake'

  const scan = scanPolicySources(policyDir)
  if (scan.violations.length > 0) {
    const details = scan.violations
      .map((v) => `  - ${v.file}:${v.line} forbidden '${v.keyword}': ${v.snippet}`)
      .join('\n')
    throw new Error(`Forbidden Lean constructs found in policy/:\n${details}`)
  }

  if (!fs.existsSync(proofsPath)) {
    throw new Error(`Proofs file not found: ${proofsPath}`)
  }
  const collected = collectPolicyTheorems(policyDir, proofsPath)
  const theorems = collected.all
  if (collected.proofs.length === 0) {
    throw new Error(`No exported theorems extracted from ${proofsPath}`)
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tuanthuso-axioms-'))
  const checkFile = path.join(tmpDir, 'CheckAxioms.lean')
  const scriptContent = ['import Proofs', ...theorems.map((t) => `#print axioms ${t}`), ''].join('\n')

  let stdout = ''
  try {
    fs.writeFileSync(checkFile, scriptContent, 'utf8')
    stdout = execFileSync(lakeCmd, ['env', 'lean', checkFile], {
      cwd: repoRoot,
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    })
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  }

  const { reported, disallowed, missing } = verifyAxiomOutput(theorems, stdout)
  if (missing.length > 0) {
    throw new Error(`Missing #print axioms output for theorem(s): ${missing.join(', ')}`)
  }
  if (disallowed.length > 0) {
    const details = disallowed
      .map((d) => `  - ${d.theorem}: [${d.axioms.join(', ')}]`)
      .join('\n')
    throw new Error(`Disallowed axioms detected (allowed: propext, Classical.choice, Quot.sound):\n${details}`)
  }

  return {
    fileCount: scan.fileCount,
    theoremCount: collected.proofs.length,
    siblingCount: collected.siblings.length,
    theorems,
    reportedCount: reported.size,
  }
}

function parseCliArgs(argv) {
  const opts = {}
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--policy-dir' && argv[i + 1]) {
      opts.policyDir = path.resolve(argv[++i])
    } else if (arg === '--proofs' && argv[i + 1]) {
      opts.proofsPath = path.resolve(argv[++i])
    } else if (arg === '--repo-root' && argv[i + 1]) {
      opts.repoRoot = path.resolve(argv[++i])
    } else {
      throw new Error(`Unknown or incomplete argument: ${arg}`)
    }
  }
  return opts
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href

if (isMain) {
  try {
    const opts = parseCliArgs(process.argv.slice(2))
    const res = runCheckAxioms(opts)
    console.log(
      `[check-axioms] OK: scanned ${res.fileCount} .lean files (0 sorry/admit/custom axiom; sorryAx, native_decide, initialize, @[init], #eval, run_cmd, ofReduceBool, and ofReduceNat forbidden); verified ${res.theoremCount} exported theorems in Proofs.lean plus ${res.siblingCount} sibling theorems against {propext, Classical.choice, Quot.sound}.`,
    )
  } catch (err) {
    console.error(`[check-axioms] FAILED: ${err instanceof Error ? err.message : String(err)}`)
    process.exit(1)
  }
}
