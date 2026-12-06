// save-progress: the video heartbeat of a kid. Progress never goes down. The watched time may
// grow at most as fast as the video can play since the last save (MAX_PLAYBACK_RATE, plus
// HEARTBEAT_SLACK_S), so a client cannot claim the whole video at once. Reaching
// COMPLETION_WATCHED_PCT completes the lesson when its exam has been submitted.
import type { z } from 'zod';
import { AppError, COMPLETION_WATCHED_PCT } from '@ig-skool/shared';
import { completeIfDone } from '../_shared/attempts.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import type { Progress } from '../_shared/learning_ports.ts';
import { input, type output } from './schema.ts';

/** Fastest playback speed the player offers. */
export const MAX_PLAYBACK_RATE = 2;
/** Seconds of watched time a save may add beyond what the elapsed time explains. */
export const HEARTBEAT_SLACK_S = 30;

/** The most watched time this save may claim. */
export function watchedCap(prev: Progress | null, now: Date): number {
  if (!prev) return HEARTBEAT_SLACK_S;
  const elapsedS = Math.max(0, (now.getTime() - new Date(prev.updated_at).getTime()) / 1000);
  return prev.watched_s + Math.ceil(elapsedS * MAX_PLAYBACK_RATE) + HEARTBEAT_SLACK_S;
}

export function watchedPct(watchedS: number, durationS: number): number {
  return Math.min(100, Math.floor((10_000 * watchedS) / durationS) / 100);
}

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'save-progress',
  guard: { roles: ['kid'] },
  input,
  rateLimit: [
    { max: 30, windowS: 60 },
    { max: 1200, windowS: 3600 },
  ],
  async run(ctx, body) {
    const { learning, caller } = ctx;
    const now = ctx.now();
    if (!(await learning.canAccessLesson(caller.id, body.lesson_id)))
      throw new AppError('forbidden', 'No access to this lesson.');
    const video = await learning.getVideo(body.lesson_id);
    const duration = Math.ceil(video?.duration_s ?? 0);
    if (video?.status !== 'ready' || duration <= 0)
      throw new AppError('conflict', 'The lesson has no ready video.');

    const prev = await learning.getProgress(caller.id, body.lesson_id);
    const watched = Math.min(body.watched_s, watchedCap(prev, now), duration);
    let row = await learning.recordProgress({
      kid_id: caller.id,
      lesson_id: body.lesson_id,
      watched_s: watched,
      watched_pct: watchedPct(watched, duration),
      position_s: Math.min(body.position_s, duration),
    });
    if (!row.completed_at && row.watched_pct >= COMPLETION_WATCHED_PCT) {
      await completeIfDone(learning, caller.id, body.lesson_id, now);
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
