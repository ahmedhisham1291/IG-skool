import type { NextConfig } from 'next';

import { STATIC_SECURITY_HEADERS } from './src/lib/security-headers';

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  transpilePackages: ['@ig-skool/shared'],
  // Question images are up to 2 MiB (features/questions/model/image.ts) and arrive in a server
  // action with the question; the default limit is 1 MB.
  experimental: { serverActions: { bodySizeLimit: '3mb' } },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  // Security headers on every response, static files included. The Content-Security-Policy
  // carries a per-request nonce, so src/proxy.ts sets it.
  async headers() {
    return [
      { source: '/:path*', headers: [...STATIC_SECURITY_HEADERS] },
      // A bundled lab is framed by the lesson preview (docs/adr/0034); the later entry wins.
      {
        source: '/admin/content/labs/:slug',
        headers: [{ key: 'X-Frame-Options', value: 'SAMEORIGIN' }],
      },
      // The emailed link page carries a one-time token in its address: no Referer at all.
      { source: '/auth/confirm', headers: [{ key: 'Referrer-Policy', value: 'no-referrer' }] },
    ];
  },
};

export default nextConfig;
