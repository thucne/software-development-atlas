#!/usr/bin/env node
/**
 * Serve `dist/` locally the way Cloudflare Pages does, for `pnpm start` and the E2E tests.
 * (`next start` does not support `output: 'export'`.)
 *
 * Covers what this site relies on: clean URLs (`/x` → `x.html`), redirects for trailing
 * slashes and `.html`, `404.html`, and the generated `_redirects` and `_headers` files.
 *
 * Usage: node scripts/serve-dist.mjs [-p <port>]
 */
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize, sep } from 'node:path';

const distDir = join(process.cwd(), 'dist');
const flag = process.argv.findIndex((arg) => arg === '-p' || arg === '--port');
const port = Number(flag > 0 ? process.argv[flag + 1] : process.env.PORT) || 3000;

if (!existsSync(join(distDir, '_redirects'))) {
  console.error('dist/ not found: run `pnpm build:cloudflare` first.');
  process.exit(1);
}

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

const lines = (name) => readFileSync(join(distDir, name), 'utf8').split('\n').filter((line) => line.trim());

const redirects = new Map(
  lines('_redirects').map((line) => {
    const [from, to, status] = line.trim().split(/\s+/);
    return [from, { to, status: Number(status) }];
  }),
);

/** `_headers`: a path line (optional trailing `*`), then indented `Name: value` lines. */
const headerRules = [];
for (const line of lines('_headers')) {
  if (/^\s/.test(line)) {
    const [name, ...value] = line.trim().split(':');
    headerRules.at(-1).headers.push([name, value.join(':').trim()]);
  } else {
    headerRules.push({ path: line.trim(), headers: [] });
  }
}

const matches = (rule, path) => (rule.endsWith('*') ? path.startsWith(rule.slice(0, -1)) : rule === path);
const isFile = (path) => existsSync(path) && statSync(path).isFile();

/** Closest `404.html`, walking up from the requested path, as Pages does. */
function notFoundPage(file) {
  for (let dir = dirname(file); dir.startsWith(distDir); dir = dirname(dir)) {
    if (isFile(join(dir, '404.html'))) return join(dir, '404.html');
  }
  return null;
}

createServer((req, res) => {
  const { pathname, search } = new URL(req.url, 'http://localhost');
  let path;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    res.writeHead(400).end();
    return;
  }

  const redirect = (status, to) => res.writeHead(status, { Location: to + search }).end();
  const rule = redirects.get(path);
  if (rule) return redirect(rule.status, rule.to);
  if (path.length > 1 && path.endsWith('/')) return redirect(308, pathname.replace(/\/+$/, ''));
  if (path.endsWith('.html')) return redirect(308, pathname.replace(/(\/index)?\.html$/, '') || '/');

  const requested = normalize(join(distDir, path));
  let file = null;
  if (requested.startsWith(distDir + sep)) {
    file = [requested, `${requested}.html`, join(requested, 'index.html')].find(isFile) ?? null;
  }

  const status = file ? 200 : 404;
  file ??= notFoundPage(requested.startsWith(distDir) ? requested : join(distDir, 'x'));
  if (!file) {
    res.writeHead(404).end('Not found');
    return;
  }

  res.statusCode = status;
  res.setHeader('Content-Type', TYPES[extname(file)] ?? 'application/octet-stream');
  for (const { path: rulePath, headers } of headerRules) {
    if (matches(rulePath, path)) for (const [name, value] of headers) res.setHeader(name, value);
  }
  if (req.method === 'HEAD') return res.end();
  createReadStream(file).pipe(res);
}).listen(port, () => console.log(`Serving dist/ at http://localhost:${port}/learn/docs`));
