// Counting watched time for the save-progress heartbeat (docs/adr/0007). Only forward playback
// counts: a seek is a jump, not watching. The server keeps the highest total and caps how fast it
// may grow, so the count starts from the saved total and only ever adds.

import { MAX_VIDEO_SECONDS, type SaveProgressRequest } from '@ig-skool/shared';
import { MAX_SPEED } from './playback';

/** Save every 10 seconds while playing, and on pause and exit. */
export const HEARTBEAT_MS = 10_000;
/** Time updates arrive about once a second; allow a little jitter between them. */
const TICK_SLACK_S = 1;

export interface WatchState {
  watchedS: number;
  lastPositionS: number | null;
  lastAtMs: number | null;
}

export function startWatch(savedWatchedS: number): WatchState {
  return { watchedS: Math.max(0, savedWatchedS), lastPositionS: null, lastAtMs: null };
}

/** One time update from the player. Adds the forward step when it is plausible playback. */
export function tick(
  state: WatchState,
  positionS: number,
  atMs: number,
  playing: boolean,
): WatchState {
  let watchedS = state.watchedS;
  if (playing && state.lastPositionS !== null && state.lastAtMs !== null) {
    const step = positionS - state.lastPositionS;
    const wallS = Math.max(0, (atMs - state.lastAtMs) / 1000);
    if (step > 0 && step <= wallS * MAX_SPEED + TICK_SLACK_S) watchedS += step;
  }
  return { watchedS, lastPositionS: positionS, lastAtMs: atMs };
}

const toSeconds = (n: number) => Math.min(MAX_VIDEO_SECONDS, Math.max(0, Math.floor(n)));

/** The save-progress body for this moment, in whole seconds within the video. */
export function heartbeatBody(
  lessonId: string,
  state: WatchState,
  positionS: number,
  durationS: number | null,
): SaveProgressRequest {
  const cap = durationS ?? MAX_VIDEO_SECONDS;
  return {
    lesson_id: lessonId,
    watched_s: toSeconds(Math.min(state.watchedS, cap)),
    position_s: toSeconds(Math.min(positionS, cap)),
  };
}

/** Whether a save would tell the server anything new. */
export function changedSince(last: SaveProgressRequest | null, next: SaveProgressRequest): boolean {
  if (!last) return next.watched_s > 0 || next.position_s > 0;
  return last.watched_s !== next.watched_s || last.position_s !== next.position_s;
}
