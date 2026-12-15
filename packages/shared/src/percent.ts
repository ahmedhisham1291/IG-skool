// The one rule for a percentage that people read (docs/adr/0099): the phone, the panel and the
// texts the functions write all show a grade, a score or a watched share through it, so one
// value reads the same number everywhere. Rounded to nearest, except that nothing shows a mark
// it has not reached: 99.5 is 99, never full marks; a watched 89.6 is 89, never the 90 that
// completes a lesson. Values outside 0 to 100 are rounded as they are; null stays null.
import { COMPLETION_WATCHED_PCT } from './api/attempts.ts';

const FULL_MARKS = [100] as const;
const WATCHED_MARKS = [COMPLETION_WATCHED_PCT, 100] as const;

/** A whole number, rounded to nearest, that never rounds up onto a mark the value has not reached. */
function wholeBelow(pct: number, marks: readonly number[]): number {
  const whole = Math.round(pct);
  const passed = marks.find((mark) => pct < mark && whole >= mark);
  // `+ 0` turns the -0 of Math.round(-0.4) into 0.
  return (passed === undefined ? whole : passed - 1) + 0;
}

/** A percentage as a whole number: 86.5 is 87; 99.5 is 99, never full marks before they are reached. */
export function wholePercent(pct: number): number;
export function wholePercent(pct: number | null): number | null;
export function wholePercent(pct: number | null): number | null {
  return pct === null ? null : wholeBelow(pct, FULL_MARKS);
}

/** A watched share as a whole number: as wholePercent, and 89.6 is 89, not the 90 that completes it. */
export function wholeWatched(pct: number): number;
export function wholeWatched(pct: number | null): number | null;
export function wholeWatched(pct: number | null): number | null {
  return pct === null ? null : wholeBelow(pct, WATCHED_MARKS);
}
