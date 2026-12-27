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

/** REVIEW_ACCOUNT_EMAIL and REVIEW_ACCOUNT_CODE: one demo parent passes WhatsApp with a fixed code. */
export interface ReviewAccountEnv {
  email: string;
  code: string;
}

export interface SecondStepEnv {
  /** SECOND_STEP_KEY, base64 of 32 bytes. Null: the authenticator app is not offered. */
  key: string | null;
  /** WHATSAPP_COUNTRY_CODES: calling codes accepted for a number; null accepts every country. */
  countryCodes: string[] | null;
  /** Null unless both review variables are set and the code is 6 digits. */
  review: ReviewAccountEnv | null;
  /** WHATSAPP_MOCK_CODE: the local stack's fixed code; null on a hosted project. */
  mockCode: string | null;
}

export interface FunctionsEnv {
  supabaseUrl: string;
  anonKey: string;
  serviceRoleKey: string;
  /**
   * AUTH_FORWARDING_KEY, or else the `default` key of the platform's SUPABASE_SECRET_KEYS: a
   * secret API key (sb_secret_...) with which kid sign-ins pass the kid's address to Auth.
   * Null while missing or not a secret key.
   */
  authForwardingKey: string | null;
  /** Null while any Twilio variable is missing: WhatsApp codes are then not offered. */
  twilio: TwilioEnv | null;
  /** The Verify service of reset codes; null: resets share the one of the sign-in codes. */
  twilioResetServiceSid: string | null;
  /** Null while the Resend key or sender is missing: emails are then not sent. */
  resend: ResendEnv | null;
  /** EMAIL_MOCK_URL: the mail catcher of the local stack; null on a hosted project. */
  mailCatcher: string | null;
  /** Null while TURNSTILE_SECRET_KEY is missing: code requests are then not bot-checked. */
  turnstile: TurnstileEnv | null;
  /** Null while EXPO_ACCESS_TOKEN is missing: pushes are then not sent (inbox rows still are). */
  expoPush: ExpoPushEnv | null;
  /** Null while CRON_SECRET is missing: the scheduled functions then refuse every call. */
  cronSecret: string | null;
  appName: string;
  /** Null while any Mux variable is missing: uploads and playback then answer not_configured. */
  mux: MuxEnv | null;
  /**
   * MUX_WEBHOOK_SECRET on its own: mux-webhook checks signatures with it even without the Mux API
   * keys, so the e2e job proves the check without reaching Mux (docs/adr/0089). Null: the webhook
   * answers not_configured.
   */
  muxWebhookSecret: string | null;
  /** Null while SENTRY_DSN is missing: errors then go to the server log only. */
  sentry: SentryEnv | null;
  /** Origin allowed to PUT to Mux direct uploads: the web panel. Default `*`. */
  muxUploadCorsOrigin: string;
  secondStep: SecondStepEnv;
  /**
   * The web payment route (adr 0085): WEB_PAYMENT_PROVIDER with its variables. Null while unset
   * or incomplete: billing-intent (web), web-checkout, web-change-plan, web-cancel and
   * web-billing-webhook then answer not_configured.
   */
  webPayment: WebPaymentEnv | null;
  /** Problems to log at start-up by event name (never values). */
  warnings: string[];
}

/** Only the mock provider exists until the Paymob adapter is built (stage P3). */
export interface WebPaymentEnv {
  provider: 'mock';
  /** WEB_PAYMENT_MOCK_SECRET: the key the mock signs its webhooks with. */
  mockSecret: string;
  /** WEB_PAYMENT_RETURN_ORIGIN: the web panel, the only place a checkout returns to. */
  returnOrigin: string;
  environment: 'sandbox';
}

/** The local stack and CI reach Auth through Kong or the loopback address, never over https. */
function isLocalStack(url: string): boolean {
  const { protocol, hostname } = new URL(url);
  return (
    protocol === 'http:' &&
    ['kong', 'localhost', '127.0.0.1', 'host.docker.internal'].includes(hostname)
  );
}

function mailCatcher(
  raw: Record<string, string | undefined>,
  supabaseUrl: string,
  warnings: string[],
): string | null {
  const url = presentValue(raw.EMAIL_MOCK_URL) ?? null;
  if (url === null || isLocalStack(supabaseUrl)) return url;
  warnings.push('env.email_mock_refused_on_hosted');
  return null;
}

function isKey32(base64: string): boolean {
  try {
    return atob(base64).length === 32;
  } catch {
    return false;
  }
}

function parseSecondStep(
  raw: Record<string, string | undefined>,
  supabaseUrl: string,
  twilio: boolean,
  warnings: string[],
): SecondStepEnv {
  const codes = presentValue(raw.WHATSAPP_COUNTRY_CODES);
  let countryCodes: string[] | null = null;
  if (codes) {
    countryCodes = codes.split(',').map((c) => c.trim().replace(/^\+/, ''));
    if (countryCodes.some((c) => !/^[1-9]\d{0,2}$/.test(c))) {
      warnings.push('env.whatsapp_country_codes_invalid');
      countryCodes = [];
    }
  }
  const reviewEmail = presentValue(raw.REVIEW_ACCOUNT_EMAIL);
  const reviewCode = presentValue(raw.REVIEW_ACCOUNT_CODE);
  let review: ReviewAccountEnv | null = null;
  if (reviewEmail && reviewCode) {
    if (/^\d{6}$/.test(reviewCode))
      review = { email: reviewEmail.trim().toLowerCase(), code: reviewCode };
    else warnings.push('env.review_account_code_invalid');
  }
  let mockCode = presentValue(raw.WHATSAPP_MOCK_CODE) ?? null;
  if (mockCode && (!/^\d{6}$/.test(mockCode) || !isLocalStack(supabaseUrl) || twilio)) {
    warnings.push('env.whatsapp_mock_refused');
    mockCode = null;
  }
  let key = presentValue(raw.SECOND_STEP_KEY)?.trim() ?? null;
  if (key && !isKey32(key)) {
    warnings.push('env.second_step_key_invalid');
    key = null;
  }
  if (!key && !twilio && !mockCode) warnings.push('env.no_second_step_available');
  return { key, countryCodes, review, mockCode };
}

function originOf(value: string | undefined): string | null {
  const raw = presentValue(value)?.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.origin : null;
  } catch {
    return null;
  }
}

/**
 * WEB_PAYMENT_PROVIDER: `mock` on the local stack only, never on a hosted project; `paymob` is
 * refused until its adapter exists. Anything missing turns the web route off.
 */
function webPaymentEnv(
  raw: Record<string, string | undefined>,
  supabaseUrl: string,
  warnings: string[],
): WebPaymentEnv | null {
  const provider = presentValue(raw.WEB_PAYMENT_PROVIDER)?.trim();
  if (!provider) return null;
  if (provider !== 'mock') {
    warnings.push('env.web_payment_provider_unavailable');
    return null;
  }
  const mockSecret = presentValue(raw.WEB_PAYMENT_MOCK_SECRET);
  const returnOrigin = originOf(raw.WEB_PAYMENT_RETURN_ORIGIN);
  if (!isLocalStack(supabaseUrl) || !mockSecret || !returnOrigin) {
    warnings.push('env.web_payment_mock_refused');
    return null;
  }
  return { provider: 'mock', mockSecret, returnOrigin, environment: 'sandbox' };
}

/** The `default` key of SUPABASE_SECRET_KEYS, the JSON object of secret keys Supabase provides. */
function platformSecretKey(value: string | undefined): string | undefined {
  const raw = presentValue(value);
  if (!raw) return undefined;
  try {
    const keys: unknown = JSON.parse(raw);
    if (typeof keys !== 'object' || keys === null) return undefined;
    const key: unknown = (keys as Record<string, unknown>)['default'];
    return typeof key === 'string' ? presentValue(key) : undefined;
  } catch {
    return undefined;
  }
}

/**
 * AUTH_FORWARDING_KEY (a name the owner can set: Supabase refuses secrets named SUPABASE_*), or
 * else the platform's default secret key, when it is a secret API key; Auth refuses forwarding
 * with any other key. Without one every sign-in our functions make counts under one address at
 * Auth (30 in 5 minutes for all kids together), so a hosted project says so at start-up.
 */
function forwardingKey(
  raw: Record<string, string | undefined>,
  supabaseUrl: string,
  warnings: string[],
): string | null {
  const key = presentValue(raw.AUTH_FORWARDING_KEY) ?? platformSecretKey(raw.SUPABASE_SECRET_KEYS);
  if (!key) {
    if (!isLocalStack(supabaseUrl)) warnings.push('env.no_auth_forwarding_key');
    return null;
  }
  if (key.startsWith('sb_secret_')) return key;
  warnings.push('env.secret_key_not_a_secret_key');
  return null;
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
  const warnings: string[] = [];
  const turnstile = serviceConfig({ secretKey: raw.TURNSTILE_SECRET_KEY });
  const twilioResetServiceSid = presentValue(raw.TWILIO_VERIFY_RESET_SERVICE_SID) ?? null;
  if (twilio && !turnstile) warnings.push('env.whatsapp_reset_off_without_turnstile');
  const shared =
    twilioResetServiceSid === null || twilioResetServiceSid === twilio?.verifyServiceSid;
  if (twilio && shared) warnings.push('env.whatsapp_reset_shares_verify_service');
  const secondStep = parseSecondStep(raw, result.data.SUPABASE_URL, twilio !== null, warnings);
  return {
    secondStep,
    webPayment: webPaymentEnv(raw, result.data.SUPABASE_URL, warnings),
    warnings,
    supabaseUrl: result.data.SUPABASE_URL,
    anonKey: result.data.SUPABASE_ANON_KEY,
    serviceRoleKey: result.data.SUPABASE_SERVICE_ROLE_KEY,
    authForwardingKey: forwardingKey(raw, result.data.SUPABASE_URL, warnings),
    twilio,
    twilioResetServiceSid,
    resend,
    mailCatcher: mailCatcher(raw, result.data.SUPABASE_URL, warnings),
    turnstile,
    expoPush: serviceConfig({ accessToken: raw.EXPO_ACCESS_TOKEN }),
    cronSecret: presentValue(raw.CRON_SECRET) ?? null,
    appName: presentValue(raw.APP_NAME) ?? 'IG-Skool',
    mux: serviceConfig({
      tokenId: raw.MUX_TOKEN_ID,
      tokenSecret: raw.MUX_TOKEN_SECRET,
      signingKeyId: raw.MUX_SIGNING_KEY_ID,
      signingPrivateKey: raw.MUX_SIGNING_PRIVATE_KEY,
      webhookSecret: raw.MUX_WEBHOOK_SECRET,
    }),
    muxWebhookSecret: presentValue(raw.MUX_WEBHOOK_SECRET) ?? null,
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
