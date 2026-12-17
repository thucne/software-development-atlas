/**
 * Static export writes one file per route. An optional catch-all would need both a `docs`
 * file and a `docs/` directory, so the Markdown routes emit `<slug>.md` file names instead
 * (the docs root becomes `index.md`). `scripts/build-cloudflare.mjs` copies them to the
 * public `.md` URLs (`/learn/docs/<slug>.md`, `/learn/docs.md`).
 */
const ROOT_FILE = 'index.md';

export function toMarkdownParams(slugs: string[]): { slug: string[] } {
  if (slugs.length === 0) return { slug: [ROOT_FILE] };
  return { slug: [...slugs.slice(0, -1), `${slugs[slugs.length - 1]}.md`] };
}

export function fromMarkdownParams(slug: string[]): string[] | undefined {
  if (slug.length === 1 && slug[0] === ROOT_FILE) return [];
  const last = slug[slug.length - 1];
  if (!last?.endsWith('.md')) return undefined;
  return [...slug.slice(0, -1), last.slice(0, -'.md'.length)];
}
