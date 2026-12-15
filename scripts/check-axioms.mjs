#!/usr/bin/env node
/**
 * Axiom & placeholder scanner for `policy/` (QA01a, SPEC §5 & §10).
 *
 * 1. Scans all `.lean` files under `policy/` (ignoring comments & string literals)
 *    and fails if `sorry`, `admit`, or `axiom` declarations appear.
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
 * Strips Lean 4 comments (`-- ...` and nested `/- ... -/`) and double-quoted
 * string literals while preserving line breaks so line numbers remain intact.
 */
export function stripLeanCommentsAndStrings(source) {
  let out = ''
  let i = 0
  let blockDepth = 0
  const n = source.length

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
        out += ch === '\n' ? '\n' : ' '
        i++
      }
      continue
    }

    // Start of nested block comment
    if (ch === '/' && next === '-') {
      blockDepth = 1
      out += '  '
      i += 2
      continue
    }

    // Start of line comment
    if (ch === '-' && next === '-') {
      while (i < n && source[i] !== '\n') {
        out += ' '
        i++
      }
      continue
    }

    // Double-quoted string literal
    if (ch === '"') {
      out += ' '
      i++
      while (i < n) {
        const sc = source[i]
        if (sc === '\\' && i + 1 < n) {
          out += source[i + 1] === '\n' ? ' \n' : '  '
          i += 2
        } else if (sc === '"') {
          out += ' '
          i++
          break
        } else {
          out += sc === '\n' ? '\n' : ' '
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
  { keyword: 'admit', regex: /(?<![A-Za-z0-9_'])admit(?![A-Za-z0-9_'])/ },
  { keyword: 'axiom', regex: /(?<![A-Za-z0-9_'])axiom(?![A-Za-z0-9_'])/ },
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

  for (const line of lines) {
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

    const thmMatch =
      /^\s*(?:@\[[^\]]*\]\s*)*(?:(private|protected)\s+)?theorem\s+([^\s:({\[⦃]+)/.exec(line)
    if (thmMatch) {
      const visibility = thmMatch[1]
      const rawName = thmMatch[2]
      if (visibility === 'private') continue
      const prefix = activeNamespaceParts().join('.')
      const fullName = prefix ? `${prefix}.${rawName}` : rawName
      if (!seen.has(fullName)) {
        seen.add(fullName)
        theorems.push(fullName)
      }
    }
  }

  return theorems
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
  const proofsSource = fs.readFileSync(proofsPath, 'utf8')
  const theorems = extractExportedTheorems(proofsSource)
  if (theorems.length === 0) {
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
    theoremCount: theorems.length,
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
      `[check-axioms] OK: scanned ${res.fileCount} .lean files (0 sorry/admit/custom axiom); verified ${res.theoremCount} exported theorems in Proofs.lean against {propext, Classical.choice, Quot.sound}.`,
    )
  } catch (err) {
    console.error(`[check-axioms] FAILED: ${err instanceof Error ? err.message : String(err)}`)
    process.exit(1)
  }
}
