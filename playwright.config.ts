import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { chromium, defineConfig, devices } from '@playwright/test'

function resolveChromiumExecutable(): string | undefined {
  const defaultPath = chromium.executablePath()
  if (fs.existsSync(defaultPath)) return undefined
  const cacheDir = process.env.PLAYWRIGHT_BROWSERS_PATH || path.join(os.homedir(), 'Library', 'Caches', 'ms-playwright')
  if (!fs.existsSync(cacheDir)) return undefined
  const dirs = fs.readdirSync(cacheDir).sort().reverse()
  for (const dir of dirs) {
    if (!dir.startsWith('chromium_headless_shell-')) continue
    for (const arch of ['chrome-headless-shell-mac-arm64', 'chrome-headless-shell-mac-x64', 'chrome-headless-shell-linux']) {
      const candidate = path.join(cacheDir, dir, arch, 'chrome-headless-shell')
      if (fs.existsSync(candidate)) return candidate
    }
  }
  for (const dir of dirs) {
    if (!dir.startsWith('chromium-')) continue
    const macApp = path.join(cacheDir, dir, 'chrome-mac-arm64', 'Google Chrome for Testing.app', 'Contents', 'MacOS', 'Google Chrome for Testing')
    if (fs.existsSync(macApp)) return macApp
    const macX64 = path.join(cacheDir, dir, 'chrome-mac-x64', 'Google Chrome for Testing.app', 'Contents', 'MacOS', 'Google Chrome for Testing')
    if (fs.existsSync(macX64)) return macX64
  }
  return undefined
}

const executablePath = resolveChromiumExecutable()

const PORT = Number(process.env.PW_PORT ?? 4179)
const BASE_URL = `http://127.0.0.1:${PORT}`

/**
 * Self-contained startup script executed by Playwright's webServer:
 * 1. Ensures `build/core` artifacts exist (running `lake exe exportPolicy` if missing).
 * 2. Builds the static production bundle into `dist/` with `--mode core`.
 * 3. Serves `dist/` over HTTP on 127.0.0.1 with the exact security headers from `web/public/_headers`.
 */
const serverBootstrap = `
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { execFileSync } = require('node:child_process');

const root = process.cwd();
const coreFiles = ['policy.json', 'guidance.json', 'manifest.json'].map(
  (f) => path.join(root, 'build', 'core', f)
);

if (coreFiles.some((f) => !fs.existsSync(f))) {
  execFileSync('lake', ['exe', 'exportPolicy', '--profile', 'core', '--out', 'build/core'], {
    cwd: root,
    stdio: 'inherit',
  });
}

execFileSync('npm', ['run', 'build', '--', '--mode', 'core'], {
  cwd: root,
  stdio: 'inherit',
});

const distDir = path.join(root, 'dist');
const headersPath = path.join(root, 'web', 'public', '_headers');
const rawHeaders = fs.readFileSync(headersPath, 'utf8');
const securityHeaders = {};
for (const line of rawHeaders.split(/\\r?\\n/)) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('/*') || trimmed.startsWith('#')) continue;
  const idx = trimmed.indexOf(':');
  if (idx > 0) {
    securityHeaders[trimmed.slice(0, idx).trim()] = trimmed.slice(idx + 1).trim();
  }
}

for (const key of ['Content-Security-Policy', 'Referrer-Policy', 'X-Content-Type-Options', 'Permissions-Policy']) {
  if (!securityHeaders[key]) {
    throw new Error('Missing required header in web/public/_headers: ' + key);
  }
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\\/+/, '');
  let target = path.resolve(distDir, rel);
  if (target !== distDir && !target.startsWith(distDir + path.sep)) {
    res.writeHead(403, securityHeaders);
    res.end('Forbidden');
    return;
  }
  if (!fs.existsSync(target) || fs.statSync(target).isDirectory()) {
    const htmlTarget = path.resolve(distDir, rel + '.html');
    if (htmlTarget !== distDir && htmlTarget.startsWith(distDir + path.sep) && fs.existsSync(htmlTarget)) {
      target = htmlTarget;
    } else {
      const notFoundPath = path.resolve(distDir, '404.html');
      if (fs.existsSync(notFoundPath)) {
        res.writeHead(404, { ...securityHeaders, 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
        fs.createReadStream(notFoundPath).pipe(res);
      } else {
        res.writeHead(404, securityHeaders);
        res.end('Not found');
      }
      return;
    }
  }
  const ext = path.extname(target).toLowerCase();
  const headers = {
    ...securityHeaders,
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': ext === '.html' ? 'no-store' : 'public, max-age=3600',
  };
  res.writeHead(200, headers);
  fs.createReadStream(target).pipe(res);
});

server.listen(${PORT}, '127.0.0.1', () => {
  console.log('Serving static dist/ at ${BASE_URL}');
});

const shutdown = () => {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 2000).unref();
};
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
`

const encodedBootstrap = Buffer.from(serverBootstrap, 'utf8').toString('base64')

export default defineConfig({
  testDir: './tests',
  testMatch: /.*\.spec\.ts/,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 120_000,
  expect: {
    timeout: 10_000,
  },
  reporter: [['list']],
  use: {
    baseURL: BASE_URL,
    headless: true,
    acceptDownloads: true,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: executablePath ? { executablePath } : {},
      },
    },
  ],
  webServer: {
    command: `node -e "new Function('require', Buffer.from('${encodedBootstrap}','base64').toString('utf8'))(require)"`,
    url: `${BASE_URL}/`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
})
