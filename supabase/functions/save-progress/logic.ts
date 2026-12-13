// save-progress: the video heartbeat of a kid (every 30 s while playing, and on pause and exit).
// The phone sends the parts it has watched; save_watch() in SQL unions them with the stored
// coverage in one round trip, so watching a part again adds nothing (docs/adr/0031). Coverage may
// grow at most as fast as the video can play since the last save (MAX_PLAYBACK_RATE, plus
// HEARTBEAT_SLACK_S), so a client cannot claim the whole video at once. Reaching
// COMPLETION_WATCHED_PCT completes the lesson when its exam has been submitted.
import type { z } from 'zod';
import { AppError, COMPLETION_WATCHED_PCT } from '@ig-skool/shared';
import { completeIfDone } from '../_shared/attempts.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import { input, type output } from './schema.ts';

/** Fastest playback speed the player offers. */
export const MAX_PLAYBACK_RATE = 2;
/**
 * Seconds of coverage a save may add beyond what the elapsed time explains: one 30-second
 * heartbeat at the fastest speed (60 s), plus 15 s for timer and network jitter. It is also all
 * that a first save may claim.
 */
export const HEARTBEAT_SLACK_S = 75;

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'save-progress',
  guard: { roles: ['kid'] },
  input,
  // A save every 30 s is 2 a minute and 120 an hour; pauses, seeks and exits add a few.
  rateLimit: [
    { max: 12, windowS: 60 },
    { max: 400, windowS: 3600 },
  ],
  async run(ctx, body) {
    const { learning, caller } = ctx;
    const saved = await learning.saveWatch({
      kid_id: caller.id,
      lesson_id: body.lesson_id,
      ranges: body.ranges,
      position_s: body.position_s,
      rate: MAX_PLAYBACK_RATE,
      slack_s: HEARTBEAT_SLACK_S,
    });
    if (saved.outcome !== 'ok')
      throw saved.outcome === 'forbidden'
        ? new AppError('forbidden', 'No access to this lesson.')
        : new AppError('conflict', 'The lesson has no ready video.');
    let row = saved.progress;
    if (!row.completed_at && row.watched_pct >= COMPLETION_WATCHED_PCT) {
      await completeIfDone(learning, caller.id, body.lesson_id, ctx.now());
      row = (await learning.getProgress(caller.id, body.lesson_id)) ?? row;
    }
    return {
      watched_s: row.watched_s,
      watched_pct: row.watched_pct,
      last_position_s: row.last_position_s,
      completed_at: row.completed_at,
    };
  },
};
