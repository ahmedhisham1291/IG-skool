// Builds the real dependencies of a function from the validated environment.
import { captchaFromEnv } from './captcha.ts';
import { codeSenderFromEnv, resetCodeSenderFromEnv } from './code_sender.ts';
import { emailSenderFromEnv } from './email.ts';
import { loadEnv } from './env.ts';
import { createLogger, reporterFromEnv } from './monitoring.ts';
import type { Deps, Logger } from './handler.ts';
import { SupabaseLearningStore } from './supabase_learning.ts';
import { SupabaseBillingStore } from './supabase_billing.ts';
import { SupabaseWebBillingStore } from './supabase_web_billing.ts';
import type { WebPaymentEnv } from './env.ts';
import type { WebPayments } from './web_payment.ts';
import { MockWebPaymentProvider } from './web_payment_mock.ts';
import { SupabaseSessionMinter } from './supabase_sessions.ts';
import { importStepKey } from './step_crypto.ts';
import { SupabaseStepStore } from './supabase_steps.ts';
import { serviceClient, SupabaseAuthAdmin, SupabaseStore } from './supabase_ports.ts';
import { tokenVerifier } from './token_verifier.ts';

let cached: Deps | null = null;

/** The web payment provider chosen by WEB_PAYMENT_PROVIDER; null while the route is off. */
export function webPaymentsFromEnv(env: WebPaymentEnv | null): WebPayments | null {
  if (!env) return null;
  return {
    provider: new MockWebPaymentProvider(env.mockSecret, () => new Date()),
    environment: env.environment,
    returnOrigin: env.returnOrigin,
  };
}
let logger: Logger | null = null;

/** The server log, plus Sentry when SENTRY_DSN is set. */
export function liveLogger(): Logger {
  logger ??= createLogger(reporterFromEnv(loadEnv().sentry));
  return logger;
}

export function liveDeps(): Deps {
  if (cached) return cached;
  const env = loadEnv();
  const db = serviceClient(env.supabaseUrl, env.serviceRoleKey);
  const log = liveLogger();
  // Said once per worker: an adult cannot finish signing in while neither method is set up.
  for (const warning of env.warnings) log.error(warning);
  cached = {
    store: new SupabaseStore(db),
    steps: new SupabaseStepStore(db),
    secondStep: {
      key: env.secondStep.key ? importStepKey(env.secondStep.key) : null,
      countryCodes: env.secondStep.countryCodes,
      review: env.secondStep.review,
    },
    learning: new SupabaseLearningStore(db),
    billing: new SupabaseBillingStore(db),
    webBilling: new SupabaseWebBillingStore(db),
    webPayments: webPaymentsFromEnv(env.webPayment),
    auth: new SupabaseAuthAdmin(db),
    verifyToken: tokenVerifier(db),
    sessions: new SupabaseSessionMinter(
      env.supabaseUrl,
      env.serviceRoleKey,
      env.anonKey,
      env.authForwardingKey,
    ),
    codeSender: codeSenderFromEnv(env.twilio, env.secondStep.mockCode),
    resetCodeSender: resetCodeSenderFromEnv(
      env.twilio,
      env.twilioResetServiceSid,
      env.turnstile !== null,
      env.secondStep.mockCode,
    ),
    captcha: captchaFromEnv(env.turnstile),
    email: emailSenderFromEnv(env.resend, env.mailCatcher),
    // The key of the kid code hashes is derived from it (codes.ts); it is never stored.
    codeSecret: env.serviceRoleKey,
    appName: env.appName,
    now: () => new Date(),
    log,
  };
  return cached;
}
