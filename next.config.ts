import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Static export to `out/` for Firebase Hosting (see DEPLOY.md). The app runs entirely in the browser.
  // `/` → `/owner/welcome` is handled by src/app/page.tsx and by a redirect in firebase.json,
  // because `redirects()` is not supported with `output: 'export'`.
  output: 'export',
  // The default image optimizer needs a server; files in public/ are already sized for the app.
  images: { unoptimized: true },
};

export default nextConfig;
