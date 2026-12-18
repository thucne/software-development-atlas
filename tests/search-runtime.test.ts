import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (file: string) => readFileSync(path.join(process.cwd(), file), 'utf8');

const searchRoute = read('app/api/search/route.ts');
const searchDialog = read('components/search-dialog.tsx');
const nextConfig = read('next.config.mjs');
const cloudflareBuild = read('scripts/build-cloudflare.mjs');

describe('search runtime', () => {
  it('prerenders a static search index for the static export', () => {
    expect(searchRoute).toMatch(/export const \{\s*staticGET: GET\s*\} = createFromSource\(source,/);
    expect(searchRoute).toMatch(/export const revalidate\s*=\s*false/);
    expect(nextConfig).toContain("output: 'export'");
    // Pure static hosting: no OpenNext/Workers runtime, which would use the Workers quota.
    expect(nextConfig).not.toMatch(/opennext/i);
  });

  it('keeps the index compact: headings only, no body paragraphs', () => {
    // A full-text index was ~50 MB (#60): over Cloudflare Pages' 25 MiB file limit.
    expect(searchRoute).toMatch(/contents: \[\]/);
    expect(cloudflareBuild).toContain('25 * 1024 * 1024');
  });

  it('searches the downloaded index in the browser through the base path and locale', () => {
    expect(searchDialog).toContain('fumadocs-core/search/client/orama-static');
    expect(searchDialog).toMatch(/staticClient\(\{\s*from: withBasePath\('\/api\/search'\),/);
    expect(searchDialog).toMatch(/locale: isVi \? 'vi' : 'en'/);
    expect(searchDialog).not.toContain('search/client/fetch');
  });

  it('serves the extension-less index as cacheable JSON on Cloudflare Pages', () => {
    expect(cloudflareBuild).toContain('/api/search');
    expect(cloudflareBuild).toContain('Content-Type: application/json');
  });

  it('throttles search requests with debounce and skips queries shorter than 2 characters', () => {
    expect(searchDialog).toContain('delayMs: 300');
    expect(searchDialog).toContain('query.trim().length < 2');
    expect(searchDialog).toContain('animate-progress-indeterminate');
  });

  it('tells users the first search is downloading the index after 1.5 seconds', () => {
    expect(searchDialog).toContain('1500');
    expect(searchDialog).toMatch(/isSlowLoading/);
    expect(searchDialog).toContain('The first search downloads the search index');
  });
});
