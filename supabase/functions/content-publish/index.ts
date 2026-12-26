// content-publish: the run key, parse, call, respond (see logic.ts and _shared/pipeline.ts).
import { loadEnv } from '../_shared/env.ts';
import { liveLogger } from '../_shared/live.ts';
import { createPipelineHandler } from '../_shared/pipeline.ts';
import { SupabaseContentStore } from '../_shared/supabase_content.ts';
import { serviceClient, SupabaseStore } from '../_shared/supabase_ports.ts';
import { SupabaseUnitTestStore } from '../_shared/supabase_unit_tests.ts';
import { liveVideoDeps } from '../_shared/video_live.ts';
import type { PublishDeps } from './deps.ts';
import { spec } from './logic.ts';

let cached: PublishDeps | null = null;

function deps(): PublishDeps {
  if (cached) return cached;
  const env = loadEnv();
  const db = serviceClient(env.supabaseUrl, env.serviceRoleKey, { tier: 'job' });
  const content = new SupabaseContentStore(db);
  const store = new SupabaseStore(db);
  cached = {
    content,
    unitTests: new SupabaseUnitTestStore(db),
    video: liveVideoDeps(),
    store,
    publishTokenLive: (hash) => content.publishTokenLive(hash),
    rateLimit: (key, max, windowS) => store.rateLimit(key, max, windowS),
    now: () => new Date(),
    log: liveLogger(),
  };
  return cached;
}

Deno.serve(createPipelineHandler(spec, deps));
