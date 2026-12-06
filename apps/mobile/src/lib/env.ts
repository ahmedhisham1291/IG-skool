// The one place the phone app reads environment variables (CLAUDE.md, "Architecture rules").
// Expo inlines `process.env.EXPO_PUBLIC_*` at build time only when each is written out in full,
// so the raw values are listed one by one. Only publishable values may be EXPO_PUBLIC_.
// A missing service turns its feature off (its group is null); a malformed value is a build
// mistake and stops the app at start.

import { presentValue, serviceConfig } from '@ig-skool/shared';
import { z } from 'zod';

const optionalUrl = z.preprocess(presentValue, z.url({ protocol: /^https?$/ }).optional());
const optionalText = z.preprocess(presentValue, z.string().optional());

const schema = z.object({
  EXPO_PUBLIC_SUPABASE_URL: optionalUrl,
  EXPO_PUBLIC_SUPABASE_ANON_KEY: optionalText,
  EXPO_PUBLIC_TURNSTILE_SITE_KEY: optionalText,
  EXPO_PUBLIC_WEB_URL: optionalUrl,
  EXPO_PUBLIC_GALLERY: optionalText,
});

export type RawEnv = z.input<typeof schema>;

export interface Env {
  /** Supabase project; null means the app shows its "not configured" state. */
  supabase: { url: string; anonKey: string } | null;
  /** Cloudflare Turnstile; null means no bot check is sent (local development). */
  turnstile: { siteKey: string } | null;
  /** The web panel, for links such as the privacy page; null hides those links. */
  webUrl: string | null;
  /** The development gallery: on in development builds and in the screenshots export. */
  gallery: boolean;
}

export function parseEnv(raw: RawEnv, isDev = false): Env {
  const result = schema.safeParse(raw);
  if (!result.success) {
    const names = result.error.issues.map((issue) => issue.path.join('.')).join(', ');
    throw new Error(`Invalid environment variables: ${names}`);
  }
  const vars = result.data;
  const supabase = serviceConfig({
    url: vars.EXPO_PUBLIC_SUPABASE_URL,
    anonKey: vars.EXPO_PUBLIC_SUPABASE_ANON_KEY,
  });
  const turnstile = serviceConfig({ siteKey: vars.EXPO_PUBLIC_TURNSTILE_SITE_KEY });
  const gallery = isDev || vars.EXPO_PUBLIC_GALLERY === '1';
  return { supabase, turnstile, webUrl: vars.EXPO_PUBLIC_WEB_URL ?? null, gallery };
}

export const env: Env = parseEnv(
  {
    EXPO_PUBLIC_SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL,
    EXPO_PUBLIC_SUPABASE_ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
    EXPO_PUBLIC_TURNSTILE_SITE_KEY: process.env.EXPO_PUBLIC_TURNSTILE_SITE_KEY,
    EXPO_PUBLIC_WEB_URL: process.env.EXPO_PUBLIC_WEB_URL,
    EXPO_PUBLIC_GALLERY: process.env.EXPO_PUBLIC_GALLERY,
  },
  __DEV__,
);
