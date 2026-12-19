import { readFileSync } from 'node:fs'
import { hash } from 'node:crypto'
import { validateGuidance } from './web/src/guidance'
import { resolve } from 'node:path'
import { defineConfig } from 'vitest/config'

const repoRoot = resolve(import.meta.dirname)

export default defineConfig(async ({ mode }) => {
  const isProfileMode = mode === 'core' || mode === 'full'
  const core = mode === 'core'
  const bundleDir = isProfileMode && process.env.TUANTHUSO_BUNDLE_DIR
    ? resolve(repoRoot, process.env.TUANTHUSO_BUNDLE_DIR)
    : isProfileMode
      ? resolve(repoRoot, 'build', mode)
      : null
  const asset = (name: string) => bundleDir
    ? resolve(bundleDir, name + '.json')
    : resolve(repoRoot, name === 'guidance' ? 'data/guidance.json' : 'fixtures/' + name + '.preview.json')
  const { parseJsonRejectDuplicateKeys } = await import(resolve(repoRoot, 'qa/validate-catalog.mjs'))
  const load = (name: string) => {
    const raw = readFileSync(asset(name), 'utf8')
    const { value, duplicates } = parseJsonRejectDuplicateKeys(raw)
    if (duplicates.length) throw new Error('Khóa JSON trùng trong ' + name)
    return { value, digest: hash('sha256', raw) }
  }
  const policy = load('policy'), guidance = load('guidance'), manifest = load('manifest').value
  validateGuidance(policy.value, guidance.value)
  if (manifest.policySha256 !== policy.digest || manifest.guidanceSha256 !== guidance.digest ||
      manifest.release !== policy.value.release || manifest.edition !== (core ? 'core' : 'full'))
    throw new Error('Gói bảng tra và hướng dẫn không khớp tệp kê khai')
  return {
    resolve: { alias: {
      '../../fixtures/policy.preview.json?raw': asset('policy') + '?raw',
      '../../fixtures/manifest.preview.json': asset('manifest'),
      '../../data/guidance.json?raw': asset('guidance') + '?raw',
    } },
    plugins: [
      {
        name: 'perf-preload',
        transformIndexHtml(html: string, ctx: { bundle?: Record<string, { type: string; isEntry?: boolean; fileName: string }> }) {
          if (!ctx.bundle) return html
          const tags: Array<{ tag: string; attrs: Record<string, string>; injectTo: 'head' }> = []
          for (const item of Object.values(ctx.bundle)) {
            if (item.type === 'chunk' && !item.isEntry && !html.includes(item.fileName)) {
              tags.push({
                tag: 'link',
                attrs: { rel: 'modulepreload', crossorigin: '', href: '/' + item.fileName },
                injectTo: 'head',
              })
            } else if (
              item.type === 'asset' &&
              /^assets\/ibm-plex-(sans-(vietnamese|latin)-400|serif-(vietnamese|latin)-(500|600))-.+\.woff2$/.test(item.fileName) &&
              !html.includes(item.fileName)
            ) {
              tags.push({
                tag: 'link',
                attrs: { rel: 'preload', as: 'font', type: 'font/woff2', crossorigin: '', href: '/' + item.fileName },
                injectTo: 'head',
              })
            }
          }
          return tags
        },
      },
      ...(core ? [{
        name: 'core-profile',
        enforce: 'pre' as const,
        load(id: string) {
          if (id !== resolve(repoRoot, 'data/phase1.json')) return
          const phase = parseJsonRejectDuplicateKeys(readFileSync(id, 'utf8')).value
          const { sources, criteriaSources, questions, rules, disclosure } = phase.profiles.core
          phase.profiles = { core: { sources, criteriaSources, questions, rules, disclosure } }
          return JSON.stringify(phase)
        },
      }] : []),
    ],
    root: resolve(repoRoot, 'web'),
    publicDir: resolve(repoRoot, 'web/public'),
    build: {
      target: 'es2022',
      outDir: resolve(repoRoot, 'dist'),
      emptyOutDir: true,
    },
    server: {
      fs: {
        allow: [repoRoot],
      },
    },
    test: {
      root: repoRoot,
      include: ['tests/**/*.test.ts', 'web/src/**/*.test.ts'],
    },
  }
})
