// The one place the web panel reads environment variables (CLAUDE.md, "Architecture rules").
// Next.js inlines `process.env.NEXT_PUBLIC_*` into browser code only when each is written out
// in full, so the raw values are listed one by one. Variables without the prefix exist on the
// server only and read as missing in the browser. The service role key never belongs here.
// A missing service turns its feature off (its group is null); a malformed value stops start-up.

import { APP_DEFAULT_NAME, presentValue, serviceConfig } from '@ig-skool/shared';
import { z } from 'zod';

const optionalUrl = z.preprocess(presentValue, z.url({ protocol: /^https?$/ }).optional());
const optionalText = z.preprocess(presentValue, z.string().optional());

type StoreHost = 'apps.apple.com' | 'play.google.com';

/** Whether an address is https on exactly this host, with no sign-in part and no other port. */
function isOnHost(value: string, host: StoreHost): boolean {
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  return url.protocol === 'https:' && url.host === host && !url.username && !url.password;
}

/** The app's page in one store: https on that store's own host, or start-up stops. */
const storeUrl = (host: StoreHost) =>
  z.preprocess(
    presentValue,
    z
      .string()
      .refine((value) => isOnHost(value, host))
      .optional(),
  );

const schema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: optionalUrl,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: optionalText,
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: optionalText,
  SENTRY_DSN: optionalUrl,
  APP_NAME: optionalText,
  WEB_GALLERY: optionalText,
  PARENT_WEB: optionalText,
  APP_STORE_URL: storeUrl('apps.apple.com'),
  PLAY_STORE_URL: storeUrl('play.google.com'),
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
  /** The public front page, parent accounts and the parent area (docs/adr/0122). Off: staff only. */
  parentWeb: boolean;
  /** The app's store pages; null hides that store's button. */
  stores: { apple: string | null; google: string | null };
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
    parentWeb: vars.PARENT_WEB === 'on',
    stores: { apple: vars.APP_STORE_URL ?? null, google: vars.PLAY_STORE_URL ?? null },
  };
}

export const env: Env = parseEnv({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
  SENTRY_DSN: process.env.SENTRY_DSN,
  APP_NAME: process.env.APP_NAME,
  WEB_GALLERY: process.env.WEB_GALLERY,
  PARENT_WEB: process.env.PARENT_WEB,
  APP_STORE_URL: process.env.APP_STORE_URL,
  PLAY_STORE_URL: process.env.PLAY_STORE_URL,
});
