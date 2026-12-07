// Numbers and dates as the screens show them (docs/DESIGN.md, "Words"): "3:12", "86%",
// "6 Dec", "6 Dec, 18:00". Times are stored in UTC and shown in the device time zone.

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

/** A whole percentage: 86.5 reads "87%". */
export function formatPercent(pct: number): string {
  return `${Math.round(pct)}%`;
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
