// Video coverage (docs/adr/0031): the parts of a lesson video a kid has watched, as sorted,
// merged, half-open ranges of seconds [start, end). The phone keeps them while the video plays and
// sends them with save-progress; the database unions them with what it has (save_watch() in SQL),
// so watching the same part again adds nothing. These helpers are the same arithmetic in
// TypeScript, for the phone and for the test fakes.

/** One watched stretch: [start, end) in seconds, start < end. */
export type WatchRange = readonly [number, number];

/** Most ranges one save-progress may carry. */
export const MAX_WATCH_RANGES = 500;

// The watch allowance: one rule for the player and the server (docs/adr/0031). How fast coverage
// may grow follows from the speeds the player offers and how often it saves, so a faster speed or
// a longer heartbeat moves the server's cap with it.

/** Speeds the player offers, in the order a tap cycles through them. */
export const PLAYBACK_SPEEDS = [1, 1.25, 1.5, 2, 0.75] as const;
/** The fastest speed offered: seconds of video a second of elapsed time may cover. */
export const MAX_PLAYBACK_RATE = Math.max(...PLAYBACK_SPEEDS);
/** The phone saves this often while playing, in seconds (and on pause, at the end, on leaving). */
export const HEARTBEAT_S = 30;
/** Margin for timer and network jitter between two saves, in seconds. */
export const HEARTBEAT_JITTER_S = 15;
/**
 * Seconds of coverage a save may add beyond what the elapsed time explains: one heartbeat at the
 * fastest speed plus the jitter margin. It is also all that a first save may claim. Whole seconds,
 * since save_watch() takes an integer.
 */
export const HEARTBEAT_SLACK_S = Math.ceil(HEARTBEAT_S * MAX_PLAYBACK_RATE) + HEARTBEAT_JITTER_S;

/** The ranges sorted and merged: overlapping or touching ranges become one; empty ones go. */
export function mergeRanges(ranges: readonly WatchRange[]): WatchRange[] {
  const sorted = ranges.filter(([a, b]) => b > a).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  const out: [number, number][] = [];
  for (const [a, b] of sorted) {
    const last = out[out.length - 1];
    if (last && a <= last[1]) last[1] = Math.max(last[1], b);
    else out.push([a, b]);
  }
  return out;
}

/** Seconds covered by merged ranges. */
export function coveredSeconds(ranges: readonly WatchRange[]): number {
  return mergeRanges(ranges).reduce((sum, [a, b]) => sum + (b - a), 0);
}

/** The parts of `incoming` that `have` does not cover, merged. */
export function uncovered(
  have: readonly WatchRange[],
  incoming: readonly WatchRange[],
): WatchRange[] {
  const covered = mergeRanges(have);
  const out: WatchRange[] = [];
  for (const [a, b] of mergeRanges(incoming)) {
    let start = a;
    for (const [c, d] of covered) {
      if (d <= start || c >= b) continue;
      if (c > start) out.push([start, c]);
      start = Math.max(start, d);
    }
    if (start < b) out.push([start, b]);
  }
  return out;
}

/**
 * `have` with the new parts of `incoming` added, earliest first, but no more than `capS` new
 * seconds: the rate limit on how fast coverage may grow.
 */
export function addCapped(
  have: readonly WatchRange[],
  incoming: readonly WatchRange[],
  capS: number,
): WatchRange[] {
  let room = Math.max(0, capS);
  const kept: WatchRange[] = [];
  for (const [a, b] of uncovered(have, incoming)) {
    if (room <= 0) break;
    const end = Math.min(b, a + room);
    kept.push([a, end]);
    room -= end - a;
  }
  return mergeRanges([...have, ...kept]);
}
