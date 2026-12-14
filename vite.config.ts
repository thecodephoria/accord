import { resolve } from 'node:path'
import { defineConfig } from 'vitest/config'

const repoRoot = resolve(import.meta.dirname)

export default defineConfig({
  root: resolve(repoRoot, 'web'),
  publicDir: resolve(repoRoot, 'web/public'),
  build: {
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
    include: ['tests/**/*.test.ts'],
  },
})
