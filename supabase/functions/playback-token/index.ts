// playback-token: guard, parse, call, respond (see logic.ts).
import { createHandler } from '../_shared/handler.ts';
import { liveDeps } from '../_shared/live.ts';
import { liveVideoDeps } from '../_shared/video_live.ts';
import { makeSpec } from './logic.ts';

Deno.serve(createHandler(makeSpec(liveVideoDeps), liveDeps));
