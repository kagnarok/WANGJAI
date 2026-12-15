import type { NextConfig } from 'next';

// `npm run build:static` sets STATIC_EXPORT=1 and writes a static site to `out/` for Firebase Hosting.
const staticExport = process.env.STATIC_EXPORT === '1';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  ...(staticExport ? { output: 'export', images: { unoptimized: true } } : {}),
};

export default nextConfig;
