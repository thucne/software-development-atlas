import { createMDX } from 'fumadocs-mdx/next';

/** Must match `basePath` in `lib/base-path.ts`. */
const basePath = '/learn';

/**
 * Fully static export, served by Cloudflare Pages (no server, no Functions).
 * `rewrites()` / `headers()` do not run in a static export: the `.md` aliases and cache
 * headers they set are produced by `scripts/build-cloudflare.mjs` (`_redirects`, `_headers`).
 *
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  allowedDevOrigins: ['127.0.0.1', 'localhost'],
  reactStrictMode: true,
  output: 'export',
  basePath,
  images: { unoptimized: true },
};

const withMDX = createMDX();

export default withMDX(nextConfig);

import('@opennextjs/cloudflare').then(m => m.initOpenNextCloudflareForDev());
