// storage-cleanup: scheduled by pg_cron; checks the cron secret, parses, runs (see logic.ts).
import { SupabaseFileCleanup } from '../_shared/file_cleanup.ts';
import { loadEnv } from '../_shared/env.ts';
import { createScheduledHandler } from '../_shared/scheduled.ts';
import { serviceClient } from '../_shared/supabase_ports.ts';
import { type CleanupDeps, spec } from './logic.ts';

let cached: CleanupDeps | null = null;

function deps(): CleanupDeps {
  if (cached) return cached;
  const env = loadEnv();
  cached = {
    files: new SupabaseFileCleanup(serviceClient(env.supabaseUrl, env.serviceRoleKey)),
    cronSecret: env.cronSecret,
    log: console,
  };
  return cached;
}

Deno.serve(createScheduledHandler(spec, deps));
