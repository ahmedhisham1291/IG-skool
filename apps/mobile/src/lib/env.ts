// The one place the phone app reads environment variables (CLAUDE.md, "Architecture rules").
// Expo inlines `process.env.EXPO_PUBLIC_*` at build time only when each is written out in full,
// so the raw values are listed one by one. Only publishable values may be EXPO_PUBLIC_.
// A missing service turns its feature off (its group is null); a malformed value is a build
// mistake and stops the app at start. What the build itself carries (app.config.ts `extra` and
// the EAS config, through expo-constants) is read here too, as `build`.

import Constants from 'expo-constants';
import { parseSentryDsn, presentValue, serviceConfig } from '@ig-skool/shared';
import { z } from 'zod';

const optionalUrl = z.preprocess(presentValue, z.url({ protocol: /^https?$/ }).optional());
const optionalText = z.preprocess(presentValue, z.string().optional());
const optionalDsn = z.preprocess(
  presentValue,
  z
    .string()
    .refine((value) => parseSentryDsn(value) !== null)
    .optional(),
);

/** Sign-in providers of another company; a name not listed here is a build mistake. */
export type SignInProvider = 'apple' | 'google';
const providerList = z.preprocess(
  (value) =>
    typeof value === 'string' && value.trim() ? value.split(',').map((name) => name.trim()) : [],
  z.array(z.enum(['apple', 'google'])).optional(),
);

const schema = z.object({
  EXPO_PUBLIC_SUPABASE_URL: optionalUrl,
  EXPO_PUBLIC_SUPABASE_ANON_KEY: optionalText,
  EXPO_PUBLIC_TURNSTILE_SITE_KEY: optionalText,
  EXPO_PUBLIC_WEB_URL: optionalUrl,
  EXPO_PUBLIC_GALLERY: optionalText,
  EXPO_PUBLIC_SENTRY_DSN: optionalDsn,
  EXPO_PUBLIC_SIGN_IN_PROVIDERS: providerList,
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
  /** Sentry, as a sink of the logger; null means errors stay on the device (docs/adr/0024). */
  sentry: { dsn: string } | null;
  /** Apple and Google sign-in, once their keys are set up in Supabase; empty hides the buttons. */
  signInProviders: readonly SignInProvider[];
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
  return {
    supabase,
    turnstile,
    webUrl: vars.EXPO_PUBLIC_WEB_URL ?? null,
    gallery,
    sentry: serviceConfig({ dsn: vars.EXPO_PUBLIC_SENTRY_DSN }),
    signInProviders: vars.EXPO_PUBLIC_SIGN_IN_PROVIDERS ?? [],
  };
}

export const env: Env = parseEnv(
  {
    EXPO_PUBLIC_SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL,
    EXPO_PUBLIC_SUPABASE_ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
    EXPO_PUBLIC_TURNSTILE_SITE_KEY: process.env.EXPO_PUBLIC_TURNSTILE_SITE_KEY,
    EXPO_PUBLIC_WEB_URL: process.env.EXPO_PUBLIC_WEB_URL,
    EXPO_PUBLIC_GALLERY: process.env.EXPO_PUBLIC_GALLERY,
    EXPO_PUBLIC_SENTRY_DSN: process.env.EXPO_PUBLIC_SENTRY_DSN,
    EXPO_PUBLIC_SIGN_IN_PROVIDERS: process.env.EXPO_PUBLIC_SIGN_IN_PROVIDERS,
  },
  __DEV__,
);

/** What the build carries rather than the environment: the EAS link and the Observe switch. */
export interface Build {
  /** The EAS project id; null turns push (and Observe) off. */
  easProjectId: string | null;
  /** Expo Observe, on only in a build made with APP_OBSERVE=on (docs/adr/0105). */
  observe: boolean;
}

/** `extra` as app.config.ts writes it, and the EAS config's project id, both unchecked. */
export function parseBuild(extra: unknown, easConfigProjectId: unknown): Build {
  const fields = (extra ?? {}) as { observe?: unknown; eas?: { projectId?: unknown } };
  const id = fields.eas?.projectId ?? easConfigProjectId;
  return {
    easProjectId: typeof id === 'string' && id.length > 0 ? id : null,
    observe: fields.observe === true,
  };
}

export const build: Build = parseBuild(Constants.expoConfig?.extra, Constants.easConfig?.projectId);
