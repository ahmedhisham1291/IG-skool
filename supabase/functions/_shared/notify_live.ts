// Builds the real dependencies of the scheduled functions from the validated environment.
import { emailSenderFromEnv } from './email.ts';
import { loadEnv } from './env.ts';
import { liveLogger } from './live.ts';
import { pushSenderFromEnv } from './push.ts';
import type { ScheduledDeps } from './scheduled.ts';
import { SupabaseNotifyStore } from './supabase_notify.ts';
import { serviceClient } from './supabase_ports.ts';

let cached: ScheduledDeps | null = null;

export function liveScheduledDeps(): ScheduledDeps {
  if (cached) return cached;
  const env = loadEnv();
  cached = {
    notify: new SupabaseNotifyStore(
      serviceClient(env.supabaseUrl, env.serviceRoleKey, { tier: 'job' }),
    ),
    push: pushSenderFromEnv(env.expoPush),
    email: emailSenderFromEnv(env.resend),
    cronSecret: env.cronSecret,
    appName: env.appName,
    now: () => new Date(),
    sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    log: liveLogger(),
  };
  return cached;
}
