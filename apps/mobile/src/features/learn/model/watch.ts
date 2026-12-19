// What the save-progress heartbeat sends (docs/adr/0031). Only forward playback counts, and it
// counts as the parts of the video covered, not as time: a seek is a jump, not watching, and
// watching a part again covers nothing new. The server unions the ranges with what it has.

import {
  HEARTBEAT_S,
  MAX_PLAYBACK_RATE,
  MAX_VIDEO_SECONDS,
  MAX_WATCH_RANGES,
  mergeRanges,
  type SaveProgressRequest,
  type WatchRange,
} from '@ig-skool/shared';

/** Save every heartbeat while playing, and on pause, on leaving and at the end. */
export const HEARTBEAT_MS = HEARTBEAT_S * 1000;
/** Time updates arrive about once a second; allow a little jitter between them. */
const TICK_SLACK_S = 1;

export interface WatchState {
  /** The parts watched since the lesson opened, merged, in seconds of the video. */
  ranges: WatchRange[];
  lastPositionS: number | null;
  lastAtMs: number | null;
}

export function startWatch(): WatchState {
  return { ranges: [], lastPositionS: null, lastAtMs: null };
}

/** One time update from the player. Adds the forward step when it is plausible playback. */
export function tick(
  state: WatchState,
  positionS: number,
  atMs: number,
  playing: boolean,
): WatchState {
  let ranges = state.ranges;
  if (playing && state.lastPositionS !== null && state.lastAtMs !== null) {
    const step = positionS - state.lastPositionS;
    const wallS = Math.max(0, (atMs - state.lastAtMs) / 1000);
    if (step > 0 && step <= wallS * MAX_PLAYBACK_RATE + TICK_SLACK_S)
      ranges = mergeRanges([...ranges, [state.lastPositionS, positionS]]);
  }
  return { ranges, lastPositionS: positionS, lastAtMs: atMs };
}

const toSeconds = (n: number, cap: number) => Math.min(cap, Math.max(0, Math.round(n)));

/** The save-progress body for this moment, in whole seconds within the video. */
export function heartbeatBody(
  lessonId: string,
  state: WatchState,
  positionS: number,
  durationS: number | null,
): SaveProgressRequest {
  const cap = Math.min(MAX_VIDEO_SECONDS, durationS ?? MAX_VIDEO_SECONDS);
  const whole = state.ranges.map(([a, b]) => [toSeconds(a, cap), toSeconds(b, cap)] as const);
  return {
    lesson_id: lessonId,
    position_s: toSeconds(Math.floor(positionS), cap),
    ranges: mergeRanges(whole)
      .slice(-MAX_WATCH_RANGES)
      .map(([a, b]) => [a, b]),
  };
}

/** Whether a save would tell the server anything new. */
export function changedSince(last: SaveProgressRequest | null, next: SaveProgressRequest): boolean {
  if (!last) return next.ranges.length > 0 || next.position_s > 0;
  return (
    last.position_s !== next.position_s ||
    JSON.stringify(last.ranges) !== JSON.stringify(next.ranges)
  );
}
