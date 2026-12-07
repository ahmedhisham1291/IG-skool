// Builds the real dependencies of a function from the validated environment.
import { captchaFromEnv } from './captcha.ts';
import { codeSenderFromEnv } from './code_sender.ts';
import { emailSenderFromEnv } from './email.ts';
import { loadEnv } from './env.ts';
import type { Deps } from './handler.ts';
import { SupabaseLearningStore } from './supabase_learning.ts';
import {
  serviceClient,
  SupabaseAuthAdmin,
  SupabaseStore,
  tokenVerifier,
} from './supabase_ports.ts';

let cached: Deps | null = null;

export function liveDeps(): Deps {
  if (cached) return cached;
  const env = loadEnv();
  const db = serviceClient(env.supabaseUrl, env.serviceRoleKey);
  cached = {
    store: new SupabaseStore(db),
    learning: new SupabaseLearningStore(db),
    auth: new SupabaseAuthAdmin(db),
    verifyToken: tokenVerifier(db),
    codeSender: codeSenderFromEnv(env.twilio),
    captcha: captchaFromEnv(env.turnstile),
    email: emailSenderFromEnv(env.resend),
    codeSecret: env.serviceRoleKey,
    appName: env.appName,
    now: () => new Date(),
    log: console,
  };
  return cached;
}
