// Security headers of the web panel (CLAUDE.md, "Security rules"): a nonce-based
// Content-Security-Policy, HSTS, no framing, no inline scripts, noindex.
// The proxy sets the CSP per request (it carries a fresh nonce); next.config.ts sets the rest
// on every response, static files included.

interface CspOptions {
  nonce: string;
  /** Development needs 'unsafe-eval' for React's debugging tools; production never does. */
  dev: boolean;
  /** The Supabase project origin, when configured. */
  supabaseUrl?: string;
  /** Cloudflare Turnstile is configured: its challenge frame may load (ui/turnstile.tsx). */
  turnstile?: boolean;
  /** Ask the browser to upgrade http subresources: only when the page itself came over https. */
  upgradeInsecure: boolean;
  /** The panel's own origin: its pages may frame the bundled labs there, and nothing else. */
  labOrigin?: string;
}

const MUX_HOSTS = 'https://*.mux.com';
const MUX_IMAGES = 'https://image.mux.com';

/** A fresh, unguessable nonce for one response. */
export function createNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes));
}

/** Where the web panel serves the bundled lesson labs (features/content `contentPaths.lab`). */
export const LAB_PATH_PREFIX = '/admin/content/labs/';

/**
 * The policy of a lab page (docs/adr/0034). A lab is one self-contained file with inline script
 * and style, written by us and checked in CI, so it cannot carry our nonce: inline code is
 * allowed on this route only, and nothing else is. No request leaves the page (default-src
 * 'none' covers fetch, frames, fonts and media), it opens nothing, and `sandbox allow-scripts`
 * gives it an opaque origin even when opened outside the preview's sandboxed frame, so it never
 * reads the panel's cookies, storage or pages. Only the panel itself may frame it.
 */
export const LAB_CSP = [
  "default-src 'none'",
  "script-src 'unsafe-inline'",
  "style-src 'unsafe-inline'",
  'img-src data:',
  'font-src data:',
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'self'",
  'sandbox allow-scripts',
].join('; ');

export function isLabPath(pathname: string): boolean {
  return pathname.startsWith(LAB_PATH_PREFIX);
}

export const TURNSTILE_ORIGIN = 'https://challenges.cloudflare.com';

export function buildCsp({
  nonce,
  dev,
  supabaseUrl,
  turnstile = false,
  upgradeInsecure,
  labOrigin,
}: CspOptions): string {
  const supabaseOrigin = supabaseUrl ? new URL(supabaseUrl).origin : null;
  // Mux (docs/adr/0011): the lesson editor PUTs a video to its direct upload URL on a subdomain
  // of mux.com, and the preview plays the signed HLS stream of stream.mux.com, whose segments
  // may come from other mux.com hosts. Thumbnails come from image.mux.com.
  const connect = ["'self'", supabaseOrigin, MUX_HOSTS].filter(Boolean).join(' ');
  // Question images are shown through signed Storage links on the Supabase origin.
  const img = ["'self'", 'data:', 'blob:', supabaseOrigin, MUX_IMAGES].filter(Boolean).join(' ');
  // Frames: the lesson preview shows a bundled lab (only that path of our own origin), and the
  // Turnstile challenge when it is configured.
  const frames = [
    labOrigin ? `${new URL(labOrigin).origin}${LAB_PATH_PREFIX}` : null,
    turnstile ? TURNSTILE_ORIGIN : null,
  ].filter(Boolean);
  const directives = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ''}`,
    `style-src 'self' 'nonce-${nonce}'`,
    `img-src ${img}`,
    "font-src 'self'",
    `connect-src ${connect}${dev ? ' ws: wss:' : ''}`,
    `media-src 'self' blob: ${MUX_HOSTS}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    frames.length > 0 ? `frame-src ${frames.join(' ')}` : "frame-src 'none'",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
  ];
  if (upgradeInsecure) directives.push('upgrade-insecure-requests');
  return directives.join('; ');
}

/** For every response but the public pages (next.config.ts). */
export const NOINDEX_HEADER = { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' };

/** Headers for every response. */
export const STATIC_SECURITY_HEADERS: ReadonlyArray<{ key: string; value: string }> = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
  },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
];
