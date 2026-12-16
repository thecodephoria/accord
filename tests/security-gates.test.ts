import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, test } from 'vitest'
import { APPROVED_SUPPLEMENTARY_URLS as catalogSupplementary } from '../qa/validate-catalog.mjs'
import { extractExportedTheorems, scanPolicySources, collectPolicyTheorems } from '../scripts/check-axioms.mjs'
import { validateHeadersFile, legalReviewDigest } from '../scripts/build-release.mjs'
import { APPROVED_SUPPLEMENTARY_URLS as runtimeSupplementary } from '../web/src/approved-supplementary'

const REPO_ROOT = path.resolve(import.meta.dirname, '..')

describe('security gates from the unit review', () => {
  test('proof extractor keeps lemmas, split names, and in-prefixes, and drops private theorems', () => {
    const src = [
      'namespace Policy.Proofs',
      'theorem',
      '  SplitLine : True := by',
      '  trivial',
      'lemma PublicLemma : True := by trivial',
      'private theorem Hidden : True := by trivial',
      'set_option pp.all false in theorem Prefixed : True := by trivial',
      'namespace Hidden in lemma Scoped : True := by trivial',
      'noncomputable theorem Comp : True := by trivial',
      'unsafe theorem UnsafeOk : True := by trivial',
      'variable (b : Bool) in theorem FromVar : True := by trivial',
      '#guard_msgs in theorem Guarded : True := by trivial',
      'end Policy.Proofs',
      '',
    ].join('\n')
    expect(extractExportedTheorems(src)).toEqual([
      'Policy.Proofs.SplitLine',
      'Policy.Proofs.PublicLemma',
      'Policy.Proofs.Prefixed',
      'Policy.Proofs.Scoped',
      'Policy.Proofs.Comp',
      'Policy.Proofs.UnsafeOk',
      'Policy.Proofs.FromVar',
      'Policy.Proofs.Guarded',
    ])
  })

  test('sorryAx, native_decide, and initializer tokens fail the keyword scan', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'axiom-scan-'))
    try {
      fs.writeFileSync(
        path.join(dir, 'Probe.lean'),
        [
          'theorem Evil : False := sorryAx',
          'theorem Other : False := by native_decide',
          'initialize planted : IO Unit := pure ()',
          '@[init] def plantedDef : Unit := ()',
          '#eval plantedDef',
          'run_cmd IO.println "x"',
          'theorem ByBool : Bool := by ofReduceBool',
          'theorem ByNat : Nat := by ofReduceNat',
          '',
        ].join('\n'),
      )
      const scan = scanPolicySources(dir)
      expect(scan.violations.map((v) => v.keyword).sort()).toEqual(
        ['#eval', '@[init]', 'initialize', 'native_decide', 'ofReduceBool', 'ofReduceNat', 'run_cmd', 'sorryAx'],
      )
    } finally {
      fs.rmSync(dir, { recursive: true, force: true })
    }
  })

  test('the real Proofs.lean export set is unchanged and sibling theorems are included', () => {
    const proofs = fs.readFileSync(path.join(REPO_ROOT, 'policy', 'Proofs.lean'), 'utf8')
    expect(extractExportedTheorems(proofs)).toHaveLength(140)
    expect(scanPolicySources(path.join(REPO_ROOT, 'policy')).violations).toEqual([])
    const collected = collectPolicyTheorems(path.join(REPO_ROOT, 'policy'), path.join(REPO_ROOT, 'policy', 'Proofs.lean'))
    expect(collected.proofs).toHaveLength(140)
    expect(collected.siblings).toEqual(expect.arrayContaining([
      'Policy.Sources.allSources_https',
      'Policy.Decide.questionWhen_forward_dag',
      'Policy.Law.Personal.xbScopeExpanded_eq_pred',
    ]))
    expect(collected.all).toHaveLength(collected.proofs.length + collected.siblings.length)
  })

  test('header gate requires /* and HSTS, and rejects a non-covering path', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'headers-'))
    const good = path.join(dir, 'good')
    const bad = path.join(dir, 'bad')
    fs.writeFileSync(good, fs.readFileSync(path.join(REPO_ROOT, 'web', 'public', '_headers')))
    expect(() => validateHeadersFile(good)).not.toThrow()
    fs.writeFileSync(bad, fs.readFileSync(good, 'utf8').replace('/*', '/favicon.ico'))
    expect(() => validateHeadersFile(bad)).toThrow(/\/\*/)
  })

  test('runtime supplementary allowlist matches the catalog allowlist', () => {
    expect([...runtimeSupplementary].sort()).toEqual([...catalogSupplementary].sort())
  })

  test('CI installs a checksummed elan tarball and runs the axiom gate', () => {
    const ci = fs.readFileSync(path.join(REPO_ROOT, '.github/workflows/ci.yml'), 'utf8')
    expect(ci).not.toMatch(/elan-init\.sh/)
    expect(ci).toContain('797beeb1244d07a6887942f85b32b5c03339c5a69adbb24ffa6ca747eb6bd5e4')
    expect(ci).toContain('sha256sum -c')
    expect(ci).toMatch(/node scripts\/check-axioms\.mjs/)
    execFileSync('node', ['--check', 'scripts/check-axioms.mjs'], { cwd: REPO_ROOT })
  })

  test('a new survey clears the previous incident banner', () => {
    const src = fs.readFileSync(path.join(REPO_ROOT, 'web/src/ui/app.ts'), 'utf8')
    const start = src.indexOf('function survey(')
    const body = src.slice(start, src.indexOf('\nfunction ', start + 20))
    expect(body).toContain('urgent.replaceChildren()')
    expect(body).toContain('urgent.hidden = true')
  })

  test('the legal-review digest moves when guidance, sanctions, or the glossary change', () => {
    const base = {
      policySha256: 'ab'.repeat(32),
      guidanceSha256: 'cd'.repeat(32),
      sanctions: [{ rule: 'CN05', source: 'V', pin: 'Điều 1', guide: 'giữ nguyên' }],
      glossarySource: 'thuật ngữ',
    }
    const digest = legalReviewDigest(base)
    expect(digest).not.toBe(base.policySha256)
    expect(legalReviewDigest({ ...base, guidanceSha256: 'ef'.repeat(32) })).not.toBe(digest)
    expect(legalReviewDigest({ ...base, sanctions: [{ ...base.sanctions[0], guide: 'đã đổi' }] })).not.toBe(digest)
    expect(legalReviewDigest({ ...base, sanctions: [{ ...base.sanctions[0], pin: 'Điều 2' }] })).not.toBe(digest)
    expect(legalReviewDigest({ ...base, glossarySource: 'thuật ngữ khác' })).not.toBe(digest)
  })

  test('vite refuses an approved profile bundle unless build:release opened the ledger', () => {
    const vite = fs.readFileSync(path.join(REPO_ROOT, 'vite.config.ts'), 'utf8')
    const release = fs.readFileSync(path.join(REPO_ROOT, 'scripts/build-release.mjs'), 'utf8')
    expect(vite).toContain("process.env.TUANTHUSO_RELEASE_GATE !== '1'")
    expect(vite).toContain('validateLegalReviewLedger')
    expect(release).toContain("TUANTHUSO_RELEASE_GATE: '1'")
    expect(release).toContain('TUANTHUSO_LEGAL_REVIEW: validated.legalReviewPath')
  })
})
