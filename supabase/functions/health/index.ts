// health: guard (method, no input), probe, respond (see logic.ts). Deployed without the JWT
// check (config.jsonc) so an uptime monitor can call it.
import { liveDeps, liveLogger } from '../_shared/live.ts';
import { createHealthHandler } from './logic.ts';

Deno.serve(
  createHealthHandler(() => {
    const deps = liveDeps();
    return {
      rateLimit: (key, max, windowS) => deps.store.rateLimit(key, max, windowS),
      now: () => new Date(),
      log: liveLogger(),
    };
  }),
);
