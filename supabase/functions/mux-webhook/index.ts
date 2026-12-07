// mux-webhook: verify, parse, apply, respond (see logic.ts and events.ts). Deployed without the
// JWT check (config.jsonc), because Mux signs its requests instead.
import { liveLogger } from '../_shared/live.ts';
import { liveVideoDeps } from '../_shared/video_live.ts';
import { createWebhookHandler } from './logic.ts';

Deno.serve(
  createWebhookHandler(() => ({
    video: liveVideoDeps(),
    now: () => new Date(),
    log: liveLogger(),
  })),
);
