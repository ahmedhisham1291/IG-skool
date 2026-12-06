// The one place the web panel reads environment variables (CLAUDE.md, "Architecture rules").
// Next.js inlines `process.env.NEXT_PUBLIC_*` into browser code only when each is written out
// in full, so the raw values are listed one by one. Variables without the prefix exist on the
// server only and read as missing in the browser. The service role key never belongs here.
// A missing service turns its feature off (its group is null); a malformed value stops start-up.

import { APP_DEFAULT_NAME, presentValue, serviceConfig } from '@ig-skool/shared';
import { z } from 'zod';

const optionalUrl = z.preprocess(presentValue, z.url({ protocol: /^https?$/ }).optional());
const optionalText = z.preprocess(presentValue, z.string().optional());

const schema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: optionalUrl,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: optionalText,
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: optionalText,
  SENTRY_DSN: optionalUrl,
  APP_NAME: optionalText,
  WEB_GALLERY: optionalText,
});

export type RawEnv = z.input<typeof schema>;

export interface Env {
  /** Supabase project; null means the panel shows its "not configured" state. */
  supabase: { url: string; anonKey: string } | null;
  /** Cloudflare Turnstile; null means no bot check is sent (local development). */
  turnstile: { siteKey: string } | null;
  /** Error monitoring, server side only; null means errors go to the console. */
  sentry: { dsn: string } | null;
  appName: string;
  /** The development gallery at /gallery (every component and screen with mock data). Off in production. */
  gallery: boolean;
}

export function parseEnv(raw: RawEnv): Env {
  const result = schema.safeParse(raw);
  if (!result.success) {
    const names = result.error.issues.map((issue) => issue.path.join('.')).join(', ');
    throw new Error(`Invalid environment variables: ${names}`);
  }
  const vars = result.data;
  return {
    supabase: serviceConfig({
      url: vars.NEXT_PUBLIC_SUPABASE_URL,
      anonKey: vars.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    }),
    turnstile: serviceConfig({ siteKey: vars.NEXT_PUBLIC_TURNSTILE_SITE_KEY }),
    sentry: serviceConfig({ dsn: vars.SENTRY_DSN }),
    appName: vars.APP_NAME ?? APP_DEFAULT_NAME,
    gallery: vars.WEB_GALLERY === 'on',
  };
}

export const env: Env = parseEnv({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
  SENTRY_DSN: process.env.SENTRY_DSN,
  APP_NAME: process.env.APP_NAME,
  WEB_GALLERY: process.env.WEB_GALLERY,
});
