// The one place the functions read environment variables (docs/ARCHITECTURE.md). Each outside
// service is one serviceConfig group: null while any of its variables is missing, which turns
// that feature off here and nowhere else.
import { presentValue, serviceConfig } from '@ig-skool/shared';
import { z } from 'zod';

const required = z.object({
  SUPABASE_URL: z.url(),
  SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
});

export interface TwilioEnv {
  accountSid: string;
  authToken: string;
  verifyServiceSid: string;
}

export interface ResendEnv {
  apiKey: string;
  from: string;
}

export interface MuxEnv {
  tokenId: string;
  tokenSecret: string;
  signingKeyId: string;
  /** Base64 of the PEM private key, as Mux gives it. */
  signingPrivateKey: string;
  webhookSecret: string;
}

export interface TurnstileEnv {
  secretKey: string;
}

export interface ExpoPushEnv {
  accessToken: string;
}

export interface SentryEnv {
  dsn: string;
  /** SENTRY_ENVIRONMENT, default `production`. */
  environment: string;
}

export interface FunctionsEnv {
  supabaseUrl: string;
  anonKey: string;
  serviceRoleKey: string;
  /** Null while any Twilio variable is missing: WhatsApp codes are then not offered. */
  twilio: TwilioEnv | null;
  /** Null while the Resend key or sender is missing: emails are then not sent. */
  resend: ResendEnv | null;
  /** Null while TURNSTILE_SECRET_KEY is missing: code requests are then not bot-checked. */
  turnstile: TurnstileEnv | null;
  /** Null while EXPO_ACCESS_TOKEN is missing: pushes are then not sent (inbox rows still are). */
  expoPush: ExpoPushEnv | null;
  /** Null while CRON_SECRET is missing: the scheduled functions then refuse every call. */
  cronSecret: string | null;
  appName: string;
  /** Null while any Mux variable is missing: uploads and playback then answer not_configured. */
  mux: MuxEnv | null;
  /** Null while SENTRY_DSN is missing: errors then go to the server log only. */
  sentry: SentryEnv | null;
  /** Origin allowed to PUT to Mux direct uploads: the web panel. Default `*`. */
  muxUploadCorsOrigin: string;
}

/** Validates the variables. Throws with the names (never the values) of bad required ones. */
export function parseEnv(raw: Record<string, string | undefined>): FunctionsEnv {
  const result = required.safeParse({
    SUPABASE_URL: presentValue(raw.SUPABASE_URL),
    SUPABASE_ANON_KEY: presentValue(raw.SUPABASE_ANON_KEY),
    SUPABASE_SERVICE_ROLE_KEY: presentValue(raw.SUPABASE_SERVICE_ROLE_KEY),
  });
  if (!result.success) {
    const names = [...new Set(result.error.issues.map((i) => String(i.path[0])))].join(', ');
    throw new Error(`Missing or invalid environment variables: ${names}`);
  }
  const twilio = serviceConfig({
    accountSid: raw.TWILIO_ACCOUNT_SID,
    authToken: raw.TWILIO_AUTH_TOKEN,
    verifyServiceSid: raw.TWILIO_VERIFY_SERVICE_SID,
  });
  const resend = serviceConfig({ apiKey: raw.RESEND_API_KEY, from: raw.EMAIL_FROM });
  return {
    supabaseUrl: result.data.SUPABASE_URL,
    anonKey: result.data.SUPABASE_ANON_KEY,
    serviceRoleKey: result.data.SUPABASE_SERVICE_ROLE_KEY,
    twilio,
    resend,
    turnstile: serviceConfig({ secretKey: raw.TURNSTILE_SECRET_KEY }),
    expoPush: serviceConfig({ accessToken: raw.EXPO_ACCESS_TOKEN }),
    cronSecret: presentValue(raw.CRON_SECRET) ?? null,
    appName: presentValue(raw.APP_NAME) ?? 'IG Skool',
    mux: serviceConfig({
      tokenId: raw.MUX_TOKEN_ID,
      tokenSecret: raw.MUX_TOKEN_SECRET,
      signingKeyId: raw.MUX_SIGNING_KEY_ID,
      signingPrivateKey: raw.MUX_SIGNING_PRIVATE_KEY,
      webhookSecret: raw.MUX_WEBHOOK_SECRET,
    }),
    muxUploadCorsOrigin: presentValue(raw.MUX_UPLOAD_CORS_ORIGIN) ?? '*',
    sentry: serviceConfig({
      dsn: raw.SENTRY_DSN,
      environment: presentValue(raw.SENTRY_ENVIRONMENT) ?? 'production',
    }),
  };
}

let cached: FunctionsEnv | null = null;

export function loadEnv(): FunctionsEnv {
  cached ??= parseEnv(Deno.env.toObject());
  return cached;
}
