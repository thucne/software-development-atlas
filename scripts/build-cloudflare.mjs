#!/usr/bin/env node
/**
 * Turn the Next.js static export (`out/`) into a Cloudflare Pages site (`dist/`).
 *
 * - `basePath` is `/learn`, but `next build` writes files at the root of `out/`.
 *   Pages serves `dist/` as the site root, so everything moves under `dist/learn/`.
 * - The Markdown routes emit `<slug>.md` files under `llms.mdx/` (see `lib/markdown-export.ts`).
 *   They are copied to the public URLs `/learn/docs/<slug>.md` and `/learn/vi/docs/<slug>.md`,
 *   which replaced the old `next.config` rewrites.
 * - `_redirects` and `_headers` stand in for what a Next server used to do.
 *
 * Only static files come out of this: no Pages Functions, so requests never count against
 * the account's Workers quota.
 */
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

const BASE_PATH = '/learn';
const root = process.cwd();
const outDir = join(root, 'out');
const distDir = join(root, 'dist');
const siteDir = join(distDir, BASE_PATH.slice(1));

if (!existsSync(outDir)) {
  console.error('out/ not found: run `next build` first.');
  process.exit(1);
}

rmSync(distDir, { recursive: true, force: true });
mkdirSync(siteDir, { recursive: true });
cpSync(outDir, siteDir, { recursive: true });

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

let markdownFiles = 0;
for (const [from, to] of [
  ['llms.mdx/docs', 'docs'],
  ['llms.mdx/vi/docs', 'vi/docs'],
]) {
  const sourceDir = join(siteDir, from);
  if (!existsSync(sourceDir)) {
    console.error(`${from} missing from the export.`);
    process.exit(1);
  }
  for (const file of walk(sourceDir)) {
    const rel = relative(sourceDir, file);
    // The docs root is exported as `index.md`; its public URL is `/learn/docs.md`.
    const target = rel === 'index.md' ? join(siteDir, `${to}.md`) : join(siteDir, to, rel);
    mkdirSync(dirname(target), { recursive: true });
    cpSync(file, target);
    markdownFiles += 1;
  }
}

writeFileSync(
  join(distDir, '_redirects'),
  [
    `/ ${BASE_PATH}/docs 301`,
    `${BASE_PATH} ${BASE_PATH}/docs 301`,
    `${BASE_PATH}/ ${BASE_PATH}/docs 301`,
    '',
  ].join('\n'),
);

writeFileSync(
  join(distDir, '_headers'),
  [
    // Extension-less files written by route handlers.
    `${BASE_PATH}/api/search`,
    '  Content-Type: application/json; charset=utf-8',
    '  Cache-Control: public, max-age=3600, stale-while-revalidate=86400',
    `${BASE_PATH}/og/software-development-atlas`,
    '  Content-Type: image/png',
    '  Cache-Control: public, max-age=86400',
    `${BASE_PATH}/llms.mdx/*`,
    '  Content-Type: text/markdown; charset=utf-8',
    `${BASE_PATH}/_next/static/*`,
    '  Cache-Control: public, max-age=31536000, immutable',
    '',
  ].join('\n'),
);

const files = walk(distDir);
const fileCount = files.length;
const MAX_FILE_BYTES = 25 * 1024 * 1024;
const oversized = files.filter((file) => statSync(file).size > MAX_FILE_BYTES);
if (oversized.length > 0) {
  console.error('Cloudflare Pages allows at most 25 MiB per file:');
  for (const file of oversized) console.error(`  ${relative(distDir, file)}`);
  process.exit(1);
}
console.log(`Cloudflare build: ${fileCount} files in dist/ (${markdownFiles} Markdown copies).`);
if (fileCount > 20000) {
  console.error('Cloudflare Pages (Free) allows at most 20,000 files per deployment.');
  process.exit(1);
}
