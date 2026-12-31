// Numbers and dates as the screens show them (docs/DESIGN.md, "Words"): "3:12", "86%",
// "6 Dec", "6 Dec, 18:00". Times are stored in UTC and shown in the device time zone.

import { wholePercent, wholeWatched } from '@ig-skool/shared';
import { strings } from '../strings';

export { wholePercent, wholeWatched };

const pad = (n: number) => String(n).padStart(2, '0');

/** A video time: "3:12", or "1:02:05" past an hour. */
export function formatClock(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

// Percentages follow the one rule in packages/shared (docs/adr/0099), which the panel and the
// functions' texts use too: rounded to nearest, never onto 100% or the video's 90% too early.

/** A whole percentage: "87%". */
export function formatPercent(pct: number): string {
  return `${wholePercent(pct)}%`;
}

/** How much of a video was watched: "89%" at 89.6. */
export function formatWatched(pct: number): string {
  return `${wholeWatched(pct)}%`;
}

/** "6 Dec" in the device time zone. */
export function formatDay(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${strings.dates.months[d.getMonth()]}`;
}

/** "6 December 2026" in the device time zone. */
export function formatFullDay(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${strings.kit.calendar.month(strings.kit.calendar.months[d.getMonth()]!, d.getFullYear())}`;
}

/** "6 Dec, 18:00" in the device time zone. */
export function formatDayTime(iso: string): string {
  const d = new Date(iso);
  return `${formatDay(iso)}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
