import { source } from '@/lib/source';
import type { StructuredData } from 'fumadocs-core/mdx-plugins';
import { createFromSource } from 'fumadocs-core/search/server';

// Static export: the whole index is written at build time and searched in the browser
// (no server, so Cloudflare Pages serves it as a plain file).
export const revalidate = false;

/**
 * The browser downloads this index, so it covers page titles, descriptions and section
 * headings, not body paragraphs. Indexing every paragraph produced ~29k documents and a
 * ~50 MB file (over Cloudflare Pages' 25 MiB per-file limit and far too large to download).
 */
export const { staticGET: GET } = createFromSource(source, {
  async buildIndex(page) {
    const data = page.data.structuredData as
      | StructuredData
      | (() => StructuredData | Promise<StructuredData>);
    const structuredData = typeof data === 'function' ? await data() : data;
    return {
      id: page.url,
      url: page.url,
      title: page.data.title,
      description: page.data.description,
      structuredData: { headings: structuredData.headings, contents: [] },
    };
  },
});
