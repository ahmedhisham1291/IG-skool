// Builds the real dependencies of a function from the validated environment.
import { captchaFromEnv } from './captcha.ts';
import { codeSenderFromEnv } from './code_sender.ts';
import { emailSenderFromEnv } from './email.ts';
import { loadEnv } from './env.ts';
import { createLogger, reporterFromEnv } from './monitoring.ts';
import type { Deps, Logger } from './handler.ts';
import { SupabaseLearningStore } from './supabase_learning.ts';
import { SupabaseSessionMinter } from './supabase_sessions.ts';
import {
  serviceClient,
  SupabaseAuthAdmin,
  SupabaseStore,
  tokenVerifier,
} from './supabase_ports.ts';

let cached: Deps | null = null;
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
  cached = {
    store: new SupabaseStore(db),
    learning: new SupabaseLearningStore(db),
    auth: new SupabaseAuthAdmin(db),
    verifyToken: tokenVerifier(db),
    sessions: new SupabaseSessionMinter(db, env.supabaseUrl, env.anonKey),
    codeSender: codeSenderFromEnv(env.twilio),
    captcha: captchaFromEnv(env.turnstile),
    email: emailSenderFromEnv(env.resend),
    // The key of the kid code hashes is derived from it (codes.ts); it is never stored.
    codeSecret: env.serviceRoleKey,
    appName: env.appName,
    now: () => new Date(),
    log: liveLogger(),
  };
  return cached;
}
