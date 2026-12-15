// Numbers and dates as the screens show them (docs/DESIGN.md, "Words"): "3:12", "86%",
// "6 Dec", "6 Dec, 18:00". Times are stored in UTC and shown in the device time zone.

import { COMPLETION_WATCHED_PCT } from '@ig-skool/shared';
import { strings } from '../strings';

const pad = (n: number) => String(n).padStart(2, '0');

/** A video time: "3:12", or "1:02:05" past an hour. */
export function formatClock(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

// The one rule for a percentage shown to people on the phone. It lives here and not in
// packages/shared because the panel rounds inline in several screens; the panel rounds to
// nearest too, so a grade reads the same number there, except between 99.5 and 100.

/** A whole number, rounded to nearest, that never rounds up onto a mark the value has not reached. */
function wholeBelow(pct: number, marks: readonly number[]): number {
  const whole = Math.round(pct);
  const passed = marks.find((mark) => pct < mark && whole >= mark);
  return passed === undefined ? whole : passed - 1;
}

/** A percentage as a whole number: 86.5 is 87; 99.6 is 99, never full marks before they are reached. */
export function wholePercent(pct: number): number {
  return wholeBelow(pct, [100]);
}

/** A watched share as a whole number: as wholePercent, and 89.6 is 89, not the 90 that completes it. */
export function wholeWatched(pct: number): number {
  return wholeBelow(pct, [COMPLETION_WATCHED_PCT, 100]);
}

/** A whole percentage: "87%". */
export function formatPercent(pct: number): string {
  return `${wholePercent(pct)}%`;
}

/** How much of a video was watched: "89%" at 89.6. */
export function formatWatched(pct: number): string {
  return `${wholeWatched(pct)}%`;
}

/** A length in minutes for time limits: "20 min". */
export function formatMinutes(seconds: number): string {
  return strings.dates.minutes(Math.max(1, Math.round(seconds / 60)));
}

/** "6 Dec" in the device time zone. */
export function formatDay(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${strings.dates.months[d.getMonth()]}`;
}

/** "6 Dec, 18:00" in the device time zone. */
export function formatDayTime(iso: string): string {
  const d = new Date(iso);
  return `${formatDay(iso)}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
