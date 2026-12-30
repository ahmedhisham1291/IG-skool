// When a parent is asked to rate the app (docs/adr/0167): after a good exam result of their child, and
// seldom. Apple and Google decide on top of this whether the system's sheet shows at all.
import type { AttemptSummary } from '@ig-skool/shared';

export const GOOD_PCT = 80;
/** Not again for this long, whatever the parent did with the sheet: we are not told. */
export const PAUSE_MS = 120 * 24 * 60 * 60_000;

export function isGoodResult(attempt: AttemptSummary): boolean {
  return (
    attempt.kind === 'exam' && attempt.status === 'submitted' && (attempt.percent ?? 0) >= GOOD_PCT
  );
}

/** `lastAsked` is what the phone kept, or null; a time in the future counts as just asked. */
export function mayAsk(lastAsked: number | null, now: number): boolean {
  return lastAsked === null || now - lastAsked >= PAUSE_MS;
}
